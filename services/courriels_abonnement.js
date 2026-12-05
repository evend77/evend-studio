// CHEMIN : services/courriels_abonnement.js
// e-Vend Studio — Courriels de l'abonnement des gestionnaires (essai, grâce, suspension, annulation, facture…).
//   envoyerCourrielAbonnement(id, destinataire, variables) → true si le courriel est parti
// Le texte vient UNIQUEMENT de la table email_templates (page admin « Modèles de courriel »). Aucun texte n'est écrit dans le code :
// un modèle non enregistré dans l'admin, désactivé, ou en « notification interne » n'envoie rien (message dans les journaux).
// Toutes les valeurs insérées sont échappées (aucun HTML venant d'un nom ou d'un lien ne passe dans le courriel).
//   25 facture · 64 paiement refusé · 66 essai J-1 · 67 fin d'essai · 68 dernier jour · 69 gratuité terminée · 70 site suspendu
//   75 avis de suppression · 76 gratuité bientôt terminée · 77 abonnement annulé · 78 abonnement réactivé
//   81 lien e-Vend accepté · 82 lien e-Vend refusé · 83 rabais e-Vend en danger · 84 rabais e-Vend retiré

'use strict';

const pool = require('../db');

const FRONTEND_URL = process.env.FRONTEND_URL || 'https://e-vendstudio.ca';
const FROM_EMAIL   = process.env.FROM_EMAIL   || 'contact@e-vendstudio.ca';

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

/** Modèle à utiliser : celui enregistré dans l'admin. null = ne rien envoyer (absent, désactivé, ou notification interne). */
async function chargerModele(id, db) {
  let ligne = null;
  try {
    const r = await (db || pool).query('SELECT actif, canal, sujet, html FROM email_templates WHERE id = $1 LIMIT 1', [id]);
    ligne = r.rows[0] || null;
  } catch (e) { console.error('   ⚠️  email_templates illisible :', e.message); return null; }
  if (!ligne) { console.error('   ⚠️  Courriel #' + id + " : modèle non enregistré dans l'admin (Modèles de courriel → Sauvegarder) — rien n'a été envoyé"); return null; }
  if (ligne.actif === false || ligne.canal === 'interne') return null;   // désactivé par l'admin
  if (!ligne.sujet || !ligne.html) return null;
  return { sujet: ligne.sujet, html: ligne.html };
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

module.exports = { envoyerCourrielAbonnement, chargerModele, remplacer, FRONTEND_URL };