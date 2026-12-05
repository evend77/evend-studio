// CHEMIN : services/courriels_abonnement.js
// e-Vend Studio — Courriels de l'abonnement des gestionnaires (essai, grâce, suspension, annulation, facture…).
//   envoyerCourrielAbonnement(id, destinataire, variables) → true si le courriel est parti
// Le texte vient de la table email_templates (page admin « Modèles de courriel ») ; si le modèle n'y a jamais été enregistré,
// le texte PAR DÉFAUT ci-dessous est utilisé (même texte que dans la page admin). Un modèle désactivé (ou « notification interne ») n'envoie rien.
// Toutes les valeurs insérées sont échappées (aucun HTML venant d'un nom ou d'un lien ne passe dans le courriel).
//   25 facture · 64 paiement refusé · 66 essai J-1 · 67 fin d'essai · 68 dernier jour · 69 gratuité terminée · 70 site suspendu
//   75 avis de suppression · 76 gratuité bientôt terminée · 77 abonnement annulé · 78 abonnement réactivé

'use strict';

const pool = require('../db');

const FRONTEND_URL = process.env.FRONTEND_URL || 'https://e-vendstudio.ca';
const FROM_EMAIL   = process.env.FROM_EMAIL   || 'contact@e-vendstudio.ca';

// Mise en page partagée (identique à la page admin des modèles)
const baseHTML = (sujet, corps, couleur = '#2d6a9f') => `<!DOCTYPE html>
<html lang="fr"><head><meta charset="UTF-8">
<style>
* { margin:0; padding:0; box-sizing:border-box; }
body { background:#f0f2f5; font-family:'Segoe UI',Arial,sans-serif; padding:32px 16px; }
.wrap { max-width:600px; margin:0 auto; }
.hdr { background:${couleur}; border-radius:12px 12px 0 0; padding:24px 32px; display:flex; justify-content:space-between; align-items:center; }
.logo { font-size:20px; font-weight:900; color:white; }
.logo em { color:#fbbf24; font-style:normal; }
.hdr-sub { color:rgba(255,255,255,0.8); font-size:11px; font-weight:700; text-align:right; text-transform:uppercase; }
.body { background:white; padding:32px; border:1px solid #e1e4e8; border-top:none; }
.greeting { font-size:15px; font-weight:700; color:#1a2332; margin-bottom:16px; }
.content { font-size:13px; color:#374151; line-height:1.8; }
.content p { margin-bottom:12px; }
.btn { display:inline-block; background:${couleur}; color:white !important; padding:12px 24px; border-radius:8px; font-weight:800; font-size:13px; text-decoration:none; margin:16px 0; }
.box { background:#f8fafc; border-left:4px solid ${couleur}; border-radius:0 8px 8px 0; padding:14px 18px; margin:16px 0; }
.row { display:flex; justify-content:space-between; padding:7px 0; border-bottom:1px solid #f3f4f6; font-size:12px; }
.row:last-child { border-bottom:none; }
.row .lbl { color:#6b7280; } .row .val { font-weight:700; color:#1a2332; }
.hr { height:1px; background:#e1e4e8; margin:20px 0; }
.otp { background:#1a2332; border-radius:12px; padding:24px; text-align:center; margin:20px 0; }
.otp-code { font-size:40px; font-weight:900; letter-spacing:8px; color:#fbbf24; font-family:monospace; }
.otp-note { font-size:11px; color:#9ca3af; margin-top:8px; }
.badge-ok  { background:#dcfce7; color:#16a34a; padding:3px 10px; border-radius:20px; font-size:11px; font-weight:700; }
.badge-warn{ background:#fef3c7; color:#d97706; padding:3px 10px; border-radius:20px; font-size:11px; font-weight:700; }
.badge-err { background:#fee2e2; color:#dc2626; padding:3px 10px; border-radius:20px; font-size:11px; font-weight:700; }
.ftr { background:#f8fafc; border-radius:0 0 12px 12px; border:1px solid #e1e4e8; border-top:none; padding:18px 32px; text-align:center; }
.ftr p { font-size:10px; color:#9ca3af; line-height:1.6; }
.photo-produit { text-align:center; margin:0 0 20px 0; }
.photo-produit a { text-decoration:none; display:inline-block; }
.photo-produit img { width:180px; height:180px; object-fit:cover; border-radius:12px; border:2px solid #e1e4e8; display:block; }
.photo-produit .photo-titre { font-size:12px; font-weight:700; color:#1a2332; margin-top:8px; }
.photo-produit .photo-variante { display:inline-block; background:rgba(0,0,0,0.7); color:white; font-size:10px; font-weight:700; padding:2px 8px; border-radius:10px; margin-top:4px; }
.felicitations { background:linear-gradient(135deg,#f0fdf4,#dcfce7); border:2px solid #86efac; border-radius:12px; padding:20px 24px; margin:0 0 20px 0; text-align:center; }
.felicitations .f-icon { font-size:40px; margin-bottom:8px; }
.felicitations .f-titre { font-size:17px; font-weight:900; color:#15803d; margin-bottom:4px; }
.felicitations .f-sous { font-size:12px; color:#16a34a; }
.code-promo-bloc { background:white; border:2px dashed #16a34a; border-radius:10px; padding:16px 20px; margin:16px 0; text-align:center; }
.code-promo-label { font-size:11px; font-weight:700; color:#6b7280; text-transform:uppercase; letter-spacing:0.5px; margin-bottom:8px; }
.code-promo-value { font-size:28px; font-weight:900; color:#15803d; letter-spacing:4px; font-family:monospace; }
.code-promo-note { font-size:11px; color:#6b7280; margin-top:6px; }
.alerte-expiration { background:#fffbeb; border:1px solid #fcd34d; border-radius:8px; padding:10px 14px; margin-top:12px; font-size:12px; color:#92400e; }
.steps { margin:16px 0; }
.step { display:flex; align-items:flex-start; gap:12px; padding:10px 0; border-bottom:1px solid #f3f4f6; }
.step:last-child { border-bottom:none; }
.step-num { width:28px; height:28px; border-radius:50%; background:${couleur}; color:white; font-size:12px; font-weight:900; display:flex; align-items:center; justify-content:center; flex-shrink:0; }
.step-txt { font-size:12px; color:#374151; padding-top:4px; }
</style></head>
<body><div class="wrap">
<div class="hdr"><div class="logo">e<em>-</em>Vend<span style="color:rgba(255,255,255,0.4);font-size:12px;"> Studio</span></div><div class="hdr-sub">${sujet}</div></div>
<div class="body">${corps}</div>
<div class="ftr"><p><strong>e-Vend Studio</strong> · Créez votre boutique en ligne<br>© 2026 e-Vend Studio — Tous droits réservés · {$date}</p></div>
</div></body></html>`;

const DEFAUTS = {
  25: { nom: "Facture abonnement — gestionnaire", sujet: "🧾 Votre facture e-Vend Studio {$numero_facture}", html: baseHTML("🧾 Votre facture e-Vend Studio {$numero_facture}", "<p class='greeting'>Bonjour {$nom_gestionnaire},</p><div class='content'><p>Merci ! Votre paiement mensuel e-Vend Studio a bien été reçu.</p><div class='box'><div class='row'><span class='lbl'>N° de facture</span><span class='val'>{$numero_facture}</span></div><div class='row'><span class='lbl'>Date</span><span class='val'>{$date_facture}</span></div><div class='row'><span class='lbl'>Période</span><span class='val'>{$periode_debut} → {$periode_fin}</span></div><div class='row'><span class='lbl'>Montant avant taxes</span><span class='val'>{$montant_ht}</span></div><div class='row'><span class='lbl'>TPS</span><span class='val'>{$tps}</span></div><div class='row'><span class='lbl'>TVQ</span><span class='val'>{$tvq}</span></div><div class='row'><span class='lbl'>Total payé</span><span class='val'><strong>{$total_ttc}</strong></span></div></div><a href='{$lien_facture}' class='btn'>📄 Voir ma facture →</a><p style='margin-top:16px; font-size:12px; color:#6b7280;'>Toutes vos factures sont dans votre tableau de bord, section Profil → Factures.</p></div>", "#a16207") },
  64: { nom: "Paiement plan échoué", sujet: "❌ Échec du paiement de votre abonnement e-Vend Studio", html: baseHTML("❌ Échec du paiement de votre abonnement e-Vend Studio", "<p class='greeting'>Bonjour {$nom_gestionnaire},</p><div class='content'><p>⚠️ Le paiement de votre abonnement e-Vend Studio a été refusé.</p><div class='box'><div class='row'><span class='lbl'>Montant dû</span><span class='val'><span class='badge-err'>{$montant_du}</span></span></div></div><p>Mettez votre carte à jour pour garder votre site en ligne. Le paiement sera retenté automatiquement.</p><a href='{$lien_paiement}' class='btn'>Mettre à jour ma carte →</a></div>", "#b91c1c") },
  66: { nom: "Essai — rappel J-1", sujet: "⏰ Votre période d'essai e-Vend Studio se termine demain", html: baseHTML("⏰ Votre période d'essai e-Vend Studio se termine demain", "<p class='greeting'>Bonjour {$nom_gestionnaire},</p><div class='content'><p>⏰ Votre période d'essai gratuite <strong>e-Vend Studio</strong> se termine <strong>demain</strong> (le {$date_fin_essai}).</p><p>Ajoutez votre carte dès maintenant pour que votre site reste en ligne sans interruption.</p><a href='{$lien_paiement}' class='btn'>Ajouter ma carte →</a><p style='margin-top:16px; font-size:12px; color:#6b7280;'>Sans carte, votre site reste actif 7 jours de plus, puis il est suspendu (il n'est plus visible du public). Vos données sont conservées.</p></div>", "#f59e0b") },
  67: { nom: "Essai — fin d'essai (début de la grâce)", sujet: "🔔 Votre essai est terminé — votre site reste actif jusqu'au {$date_grace_fin}", html: baseHTML("🔔 Votre essai est terminé — votre site reste actif jusqu'au {$date_grace_fin}", "<p class='greeting'>Bonjour {$nom_gestionnaire},</p><div class='content'><p>🔔 Votre période d'essai gratuite <strong>e-Vend Studio</strong> est terminée (le {$date_fin_essai}).</p><p>Votre site <strong>reste actif jusqu'au {$date_grace_fin}</strong>. Ajoutez votre carte avant cette date pour le conserver sans interruption.</p><a href='{$lien_paiement}' class='btn'>Ajouter ma carte →</a><p style='margin-top:16px; font-size:12px; color:#6b7280;'>Sans carte à cette date, votre site est suspendu : il n'est plus visible du public et les achats sont bloqués. Vous gardez l'accès à votre tableau de bord pour le réactiver. Un compte qui n'a jamais été payé est supprimé définitivement vers le {$date_suppression} s'il n'est pas réactivé.</p></div>", "#ea580c") },
  68: { nom: "Dernier jour avant la suspension", sujet: "🚨 Dernier jour avant la suspension de votre site", html: baseHTML("🚨 Dernier jour avant la suspension de votre site", "<p class='greeting'>Bonjour {$nom_gestionnaire},</p><div class='content'><p>🚨 <strong>Dernier avis.</strong> Votre site e-Vend Studio sera suspendu le {$date_grace_fin} si aucune carte n'est ajoutée.</p><p>Une fois suspendu, il n'est plus visible du public et les achats sont bloqués. Vos données sont conservées et vous pouvez le réactiver en tout temps depuis votre tableau de bord.</p><a href='{$lien_paiement}' class='btn' style='background:#dc2626;'>Ajouter ma carte maintenant →</a></div>", "#dc2626") },
  69: { nom: "Période gratuite terminée (début de la grâce)", sujet: "🔔 Votre période gratuite est terminée — votre site reste actif jusqu'au {$date_grace_fin}", html: baseHTML("🔔 Votre période gratuite est terminée — votre site reste actif jusqu'au {$date_grace_fin}", "<p class='greeting'>Bonjour {$nom_gestionnaire},</p><div class='content'><p>🔔 Votre période gratuite sur <strong>e-Vend Studio</strong> est terminée.</p><p>Votre site <strong>reste actif jusqu'au {$date_grace_fin}</strong> pour vous laisser le temps d'ajouter votre carte.</p><a href='{$lien_paiement}' class='btn'>Ajouter ma carte →</a><p style='margin-top:16px; font-size:12px; color:#6b7280;'>Sans carte à cette date, votre site sera suspendu (non visible du public). Vos données sont conservées.</p></div>", "#ea580c") },
  70: { nom: "Site suspendu", sujet: "🔒 Votre site e-Vend Studio est suspendu", html: baseHTML("🔒 Votre site e-Vend Studio est suspendu", "<p class='greeting'>Bonjour {$nom_gestionnaire},</p><div class='content'><p>🔒 <strong>Votre site est suspendu.</strong> {$motif}</p><div class='box'><div class='row'><span class='lbl'>Visible du public</span><span class='val'><span class='badge-err'>Non</span></span></div><div class='row'><span class='lbl'>Achats</span><span class='val'><span class='badge-err'>Bloqués</span></span></div><div class='row'><span class='lbl'>Tableau de bord</span><span class='val'><span class='badge-ok'>Accessible</span></span></div><div class='row'><span class='lbl'>Vos données</span><span class='val'><span class='badge-ok'>Conservées</span></span></div></div><p>Réactivez votre abonnement pour retrouver votre site tel quel.</p><a href='{$lien_paiement}' class='btn'>Réactiver mon abonnement →</a><p style='margin-top:16px; font-size:12px; color:#6b7280;'>{$note_suppression}</p></div>", "#dc2626") },
  75: { nom: "Dernier avis avant la suppression du compte", sujet: "🚨 Dernier avis avant la suppression de votre compte", html: baseHTML("🚨 Dernier avis avant la suppression de votre compte", "<p class='greeting'>Bonjour {$nom_gestionnaire},</p><div class='content'><p>🚨 Votre site e-Vend Studio est suspendu et n'a jamais été payé. Votre compte et toutes ses données seront <strong>supprimés définitivement le {$date_suppression}</strong>.</p><p>Pour le conserver, réactivez votre abonnement avant cette date.</p><a href='{$lien_paiement}' class='btn' style='background:#b91c1c;'>Réactiver mon abonnement →</a><p style='margin-top:16px; font-size:12px; color:#6b7280;'>Cette suppression est irréversible.</p></div>", "#b91c1c") },
  76: { nom: "Période gratuite — se termine bientôt", sujet: "🎁 Votre période gratuite se termine dans {$delai}", html: baseHTML("🎁 Votre période gratuite se termine dans {$delai}", "<p class='greeting'>Bonjour {$nom_gestionnaire},</p><div class='content'><p>🎁 Votre période gratuite sur <strong>e-Vend Studio</strong> se termine le <strong>{$date_fin_gratuite}</strong> (dans {$delai}).</p><p>{$suite}</p><a href='{$lien_paiement}' class='btn'>Ouvrir mon tableau de bord →</a></div>", "#2563eb") },
  77: { nom: "Abonnement annulé — confirmation", sujet: "Votre abonnement e-Vend Studio est annulé — site actif jusqu'au {$date_fin_acces}", html: baseHTML("Votre abonnement e-Vend Studio est annulé — site actif jusqu'au {$date_fin_acces}", "<p class='greeting'>Bonjour {$nom_gestionnaire},</p><div class='content'><p>Votre abonnement <strong>e-Vend Studio</strong> est annulé.</p><div class='box'><div class='row'><span class='lbl'>Votre site reste actif jusqu'au</span><span class='val'>{$date_fin_acces}</span></div></div><p>Après cette date, votre site sera suspendu (non visible du public). Vos données sont conservées.</p><p>Vous avez changé d'avis ? Vous pouvez réactiver votre abonnement en tout temps depuis le bandeau de votre tableau de bord.</p><a href='{$lien_paiement}' class='btn'>Réactiver mon abonnement →</a></div>", "#d97706") },
  78: { nom: "Abonnement réactivé", sujet: "✅ Votre abonnement e-Vend Studio est réactivé", html: baseHTML("✅ Votre abonnement e-Vend Studio est réactivé", "<p class='greeting'>Bonjour {$nom_gestionnaire},</p><div class='content'><p>✅ Votre abonnement <strong>e-Vend Studio</strong> est réactivé.</p><p>{$detail}</p><a href='{$lien_paiement}' class='btn'>Ouvrir mon tableau de bord →</a></div>", "#16a34a") },
};

const ECH = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const echapper = (v) => String(v === null || v === undefined ? '' : v).replace(/[&<>"']/g, (c) => ECH[c]);
const ligneSimple = (v) => String(v === null || v === undefined ? '' : v).replace(/[\u0000-\u001f\u007f]+/g, ' ').trim();

/** Remplace les {$variables} ; les variables inconnues disparaissent. echappe = HTML (corps) ou texte simple (sujet). */
function remplacer(texte, vars, echappe) {
  let t = String(texte);
  Object.keys(vars).forEach((k) => { t = t.split('{$' + k + '}').join(echappe ? echapper(vars[k]) : ligneSimple(vars[k])); });
  return t.replace(/\{\$[a-z_0-9]+\}/g, '');
}

async function envoyerSES(destinataire, sujet, html) {
  const { SESClient, SendEmailCommand } = require('@aws-sdk/client-ses');
  const ses = new SESClient({
    region: process.env.AWS_REGION || 'us-east-2',
    credentials: { accessKeyId: process.env.AWS_ACCESS_KEY_ID, secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY },
  });
  await ses.send(new SendEmailCommand({
    Destination: { ToAddresses: [destinataire] },
    Message: { Subject: { Data: sujet, Charset: 'UTF-8' }, Body: { Html: { Data: html, Charset: 'UTF-8' } } },
    Source: FROM_EMAIL,
  }));
}

/** Modèle à utiliser : celui de l'admin (table), sinon le texte par défaut. null = ne rien envoyer. */
async function chargerModele(id, db) {
  let ligne = null;
  try {
    const r = await (db || pool).query('SELECT actif, canal, sujet, html FROM email_templates WHERE id = $1 LIMIT 1', [id]);
    ligne = r.rows[0] || null;
  } catch (e) { console.error('   ⚠️  email_templates illisible, texte par défaut utilisé :', e.message); }
  if (ligne) {
    if (ligne.actif === false || ligne.canal === 'interne') return null;   // désactivé par l'admin
    if (ligne.sujet && ligne.html) return { sujet: ligne.sujet, html: ligne.html };
  }
  const d = DEFAUTS[id];
  return d ? { sujet: d.sujet, html: d.html } : null;
}

async function envoyerCourrielAbonnement(id, destinataire, variables, options) {
  options = options || {};
  try {
    if (typeof destinataire !== 'string' || !/^[^\s@<>"',;:()\[\]\\]+@[^\s@<>"',;:()\[\]\\]+\.[^\s@<>"',;:()\[\]\\]{2,}$/.test(destinataire)) return false;
    const modele = await chargerModele(id, options.db);
    if (!modele) { console.log('   ⏭️  Courriel #' + id + ' désactivé ou inconnu'); return false; }
    const vars = Object.assign({
      date: new Date().toLocaleDateString('fr-CA', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'America/Toronto' }),
      nom_boutique: 'e-Vend Studio',
      lien_dashboard: FRONTEND_URL + '/dashboard',
    }, variables || {});
    const sujet = remplacer(modele.sujet, vars, false);
    const html = remplacer(modele.html, vars, true);
    await (options.envoyer || envoyerSES)(destinataire, sujet, html);
    console.log('   📧 Courriel #' + id + ' → ' + destinataire);
    return true;
  } catch (err) {
    console.error('   ❌ Courriel #' + id + ' :', err.message);
    return false;
  }
}

module.exports = { envoyerCourrielAbonnement, chargerModele, remplacer, DEFAUTS, FRONTEND_URL };