// CHEMIN : routes/cron_abonnements_studio.js
// ============================================================
// Cron QUOTIDIEN (3 h, heure de Montréal) — cycle de vie des abonnements e-Vend Studio
// ============================================================
// Remplace l'ancien cron horaire. Une seule passe par jour ; verrou en BD (table cron_abonnements_executions) : jamais deux fois le même jour.
//
//  ESSAI (14 jours, sans carte)   J-1 → courriel #66 · fin d'essai → courriel #67 + 7 JOURS DE GRÂCE (le site reste actif)
//  GRÂCE (7 jours)                la veille de la fin → courriel #68 · fin de la grâce, toujours sans carte → SUSPENSION (jamais de suppression ici)
//  GRATUITÉ TEMPORAIRE            rappels 14 jours et 7 jours avant la fin ; à la fin, sans carte → mêmes 7 jours de grâce
//  CLIENT AVEC CARTE (Stripe)     les périodes qui se terminent dans les 3 jours : le prix Stripe est recalculé (calculerAbonnement)
//  ANNULATION                     le site reste actif jusqu'à periode_fin ; ensuite suspension
//  SUSPENDU (statut « expire »)   courriel final 7 jours avant le jour 90 ; suppression définitive au jour 90 SEULEMENT si le compte n'a JAMAIS payé
//  À 0 $ (gratuité, rabais 100 %, prix à 0 $) : jamais suspendu. Cagnotte : aucun abonnement, jamais touché.
// Un compte qui a déjà payé n'est JAMAIS supprimé automatiquement (suspendu seulement) : la suppression reste une action manuelle de l'admin.
// ============================================================

const express = require('express');
const router  = express.Router();
const pool    = require('../db');
const { SESClient, SendEmailCommand } = require('@aws-sdk/client-ses');
const { authenticateToken, isAdmin } = require('../middleware/auth');
const { calculerAbonnement } = require('../services/abonnement_calcul');
const { synchroniserPrixStripe } = require('../services/abonnement_stripe');

const FRONTEND_URL = process.env.FRONTEND_URL || 'https://e-vendstudio.ca';
const FROM_EMAIL   = process.env.FROM_EMAIL   || 'contact@e-vendstudio.ca';

const JOURS_GRACE        = 7;    // après la fin de l'essai ou de la gratuité, sans carte : le site reste actif
const JOURS_AVANT_SUPPR  = 90;   // suspension → suppression définitive
const JOURS_RAPPEL_SUPPR = 7;    // courriel final : 7 jours avant la suppression
const JOURS_SYNC_STRIPE  = 3;    // on recalcule le prix Stripe quand la période se termine dans ce délai
const JOUR_MS = 24 * 60 * 60 * 1000;

// ─────────────────────────────────────────────────────────────
// Courriels (SES)
// ─────────────────────────────────────────────────────────────
async function sendEmail(destinataire, sujet, html) {
  try {
    const ses = new SESClient({
      region: process.env.AWS_REGION || 'us-east-2',
      credentials: { accessKeyId: process.env.AWS_ACCESS_KEY_ID, secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY },
    });
    await ses.send(new SendEmailCommand({
      Destination: { ToAddresses: [destinataire] },
      Message: { Subject: { Data: sujet, Charset: 'UTF-8' }, Body: { Html: { Data: html, Charset: 'UTF-8' } } },
      Source: FROM_EMAIL,
    }));
    return true;
  } catch (err) {
    console.error(`   ❌ Erreur email SES → ${destinataire}:`, err.message);
    return false;
  }
}

async function sendEmailSiActif(templateId, destinataire, variables = {}) {
  try {
    const r = await pool.query('SELECT actif, sujet, html FROM email_templates WHERE id = $1 LIMIT 1', [templateId]);
    if (!r.rows.length) { console.log(`   ⚠️  Template #${templateId} non trouvé`); return false; }
    const tpl = r.rows[0];
    if (!tpl.actif) { console.log(`   ⏭️  Template #${templateId} désactivé`); return false; }
    const dateStr = new Date().toLocaleDateString('fr-CA', { year: 'numeric', month: 'long', day: 'numeric' });
    let html = tpl.html, sujet = tpl.sujet;
    const vars = { date: dateStr, nom_boutique: 'e-Vend Studio', lien_dashboard: `${FRONTEND_URL}/dashboard`, ...variables };
    for (const [k, v] of Object.entries(vars)) {
      html  = html.split(`{$${k}}`).join(String(v ?? ''));
      sujet = sujet.split(`{$${k}}`).join(String(v ?? ''));
    }
    const ok = await sendEmail(destinataire, sujet, html);
    if (ok) console.log(`   📧 Template #${templateId} → ${destinataire}`);
    return ok;
  } catch (err) {
    console.error(`   ❌ Erreur template #${templateId}:`, err.message);
    return false;
  }
}

const echapper = (s) => String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Courriel simple pour les messages qui n'ont pas encore leur modèle dans « Modèles de courriel » (étape « modèles » à venir)
async function courrielSimple(destinataire, sujet, nom, paragraphes, boutonTexte, boutonLien) {
  const corps = paragraphes.map((p) => `<p style="margin:0 0 14px;font-size:15px;line-height:1.6;color:#1f2937">${echapper(p)}</p>`).join('');
  const bouton = boutonTexte && boutonLien
    ? `<p style="margin:22px 0"><a href="${echapper(boutonLien)}" style="background:#2d6a9f;color:#fff;padding:12px 22px;border-radius:8px;text-decoration:none;font-weight:700">${echapper(boutonTexte)}</a></p>` : '';
  const html = `<div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;margin:0 auto;padding:24px"><h2 style="color:#1a2436;margin:0 0 16px">${echapper(sujet)}</h2><p style="margin:0 0 14px;font-size:15px;color:#1f2937">Bonjour ${echapper(nom)},</p>${corps}${bouton}<p style="margin:24px 0 0;font-size:12px;color:#6b7280">e-Vend Studio</p></div>`;
  return sendEmail(destinataire, sujet, html);
}

function formaterDate(date) {
  return new Date(date).toLocaleDateString('fr-CA', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'America/Toronto' });
}

// ─────────────────────────────────────────────────────────────
// Heure de Montréal (sans librairie)
// ─────────────────────────────────────────────────────────────
function maintenantToronto(d) {
  const p = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Toronto', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hour12: false }).formatToParts(d || new Date());
  const v = {}; p.forEach((x) => { v[x.type] = x.value; });
  return { jour: `${v.year}-${v.month}-${v.day}`, heure: parseInt(v.hour, 10) % 24 };
}

const joursEntre = (a, b) => Math.round((Date.UTC(+b.slice(0, 4), +b.slice(5, 7) - 1, +b.slice(8, 10)) - Date.UTC(+a.slice(0, 4), +a.slice(5, 7) - 1, +a.slice(8, 10))) / JOUR_MS);

// ─────────────────────────────────────────────────────────────
// DÉCISION (fonction pure : aucune BD, aucun courriel — testée à part)
//   a : ligne abonnements_studio (+ a_deja_paye)    c : { sansAbonnement, totalHT, famille, gratuite, avertissements }    now : Date
//   Retourne la liste des actions à exécuter pour CE gestionnaire.
// ─────────────────────────────────────────────────────────────
function decider(a, c, now) {
  const actions = [];
  if (c.sansAbonnement) return actions;                                  // cagnotte : jamais d'abonnement
  const apres = (d) => !!d && new Date(d).getTime() <= now.getTime();
  const dans = (d, ms) => !!d && new Date(d).getTime() - now.getTime() <= ms;
  const aStripe = !!a.stripe_subscription_id;
  // « libre » = vraiment rien à payer (gratuité accordée, ou prix à 0 $ sans aucun avertissement)
  const libre = !!c.gratuite || (c.totalHT <= 0 && c.avertissements === 0 && c.famille !== null && c.famille !== 'inconnue');
  // À payer mais impossible de facturer proprement (template inconnu, prix non réglé) : on n'agit pas, on alerte
  const aVerifier = !libre && c.totalHT <= 0 && c.famille !== null;
  const doitPayer = !libre && !aVerifier;                                // montant > 0, ou aucun site choisi après l'essai

  const grace = () => {
    if (!a.grace_fin) { actions.push({ type: 'grace_debut', grace_fin: new Date(now.getTime() + JOURS_GRACE * JOUR_MS) }); return; }
    if (apres(a.grace_fin)) { actions.push({ type: 'suspendre' }); return; }
    if (dans(a.grace_fin, JOUR_MS) && !a.rappel_grace_envoye) actions.push({ type: 'mail_grace_veille' });
  };

  switch (a.statut) {
    case 'a_supprimer':                                                  // ancien système : on le convertit en suspension (délai de 90 jours)
      actions.push({ type: 'migrer_a_supprimer' }); break;

    case 'essai':
      if (!apres(a.essai_fin)) {
        if (a.essai_fin && dans(a.essai_fin, JOUR_MS) && !a.rappel_j1_envoye) actions.push({ type: 'mail_j1' });
        break;
      }
      if (libre) actions.push({ type: 'activer_libre' });
      else if (aVerifier) actions.push({ type: 'alerte', raison: 'montant à 0 $ avec avertissement après la fin de l\'essai' });
      else grace();
      break;

    case 'actif':
      if (aStripe) {
        if (a.grace_fin) actions.push({ type: 'effacer_grace' });
        if (!a.periode_fin || dans(a.periode_fin, JOURS_SYNC_STRIPE * JOUR_MS)) actions.push({ type: 'sync_stripe' });
      } else if (libre) {
        if (a.grace_fin) actions.push({ type: 'effacer_grace' });
      } else if (aVerifier) actions.push({ type: 'alerte', raison: 'montant à 0 $ avec avertissement' });
      else grace();
      break;

    case 'annule':
      if (apres(a.periode_fin)) actions.push({ type: 'terminer_annule' });   // le site est resté actif jusqu'ici, comme demandé
      break;

    case 'expire':
      if (!a.suspendu_le) { actions.push({ type: 'marquer_suspendu' }); break; }
      if (libre) { actions.push({ type: 'activer_libre' }); break; }
      if (!a.a_deja_paye) {
        const suspendu = new Date(a.suspendu_le).getTime();
        if (now.getTime() >= suspendu + JOURS_AVANT_SUPPR * JOUR_MS && a.rappel_suppression_90j_envoye) actions.push({ type: 'supprimer' });
        else if (now.getTime() >= suspendu + (JOURS_AVANT_SUPPR - JOURS_RAPPEL_SUPPR) * JOUR_MS && !a.rappel_suppression_90j_envoye) actions.push({ type: 'mail_suppression' });
      }
      break;

    default: break;                                                      // impaye : Stripe relance la carte ; son événement « supprimé » nous fera passer à expire
  }
  return actions;
}

// Rappels de fin de gratuité temporaire. r.jours = jours restants. Retourne 14, 7 ou null.
function rappelGratuite(r) {
  if (r.jours < 0) return null;
  if (r.jours <= 7 && !r.rappel_7j_envoye) return 7;
  if (r.jours <= 14 && r.jours > 7 && !r.rappel_14j_envoye) return 14;
  return null;
}

// ─────────────────────────────────────────────────────────────
// EXÉCUTION
// ─────────────────────────────────────────────────────────────
const SQL_ABO = `SELECT DISTINCT ON (a.gestionnaire_id) a.*, g.email, g.nom, g.nom_boutique,
         EXISTS (SELECT 1 FROM abonnements_paiements p WHERE p.gestionnaire_id = a.gestionnaire_id AND p.statut = 'paye' AND COALESCE(p.montant_total, 0) > 0)
         OR EXISTS (SELECT 1 FROM abonnements_studio s2 WHERE s2.gestionnaire_id = a.gestionnaire_id AND s2.stripe_subscription_id IS NOT NULL) AS a_deja_paye
    FROM abonnements_studio a JOIN gestionnaires g ON g.id = a.gestionnaire_id`;
const SQL_ORDRE = ' ORDER BY a.gestionnaire_id, a.created_at DESC, a.id DESC';

async function executer(action, a, calcul) {
  const nom = a.nom || a.nom_boutique || a.email;
  const label = `${a.email} (gestionnaire ${a.gestionnaire_id})`;
  const lienPaiement = `${FRONTEND_URL}/dashboard?configurer-paiement=1`;
  const gid = a.gestionnaire_id;
  switch (action.type) {
    case 'mail_j1':
      console.log(`   📢 J-1 essai → ${label}`);
      await sendEmailSiActif(66, a.email, { nom_gestionnaire: nom, date_fin_essai: formaterDate(a.essai_fin), lien_paiement: lienPaiement });
      await pool.query('UPDATE abonnements_studio SET rappel_j1_envoye = TRUE WHERE id = $1', [a.id]);
      break;

    case 'grace_debut': {
      console.log(`   ⏳ Début de la grâce (7 jours) → ${label}`);
      const fin = action.grace_fin;
      await pool.query(`UPDATE abonnements_studio SET grace_fin = $2, rappel_grace_envoye = FALSE,
                           rappel_fin_essai_envoye = CASE WHEN statut = 'essai' THEN TRUE ELSE rappel_fin_essai_envoye END, updated_at = NOW() WHERE id = $1`, [a.id, fin]);
      if (a.statut === 'essai') {
        await sendEmailSiActif(67, a.email, { nom_gestionnaire: nom, date_fin_essai: formaterDate(a.essai_fin), date_grace_fin: formaterDate(fin),
          date_suppression: formaterDate(new Date(fin.getTime() + JOURS_AVANT_SUPPR * JOUR_MS)), lien_paiement: lienPaiement });
      } else {
        await courrielSimple(a.email, 'Votre période gratuite est terminée', nom, [
          `Votre période gratuite sur e-Vend Studio est terminée. Votre site reste actif jusqu'au ${formaterDate(fin)} pour vous laisser le temps d'ajouter votre carte.`,
          'Sans carte à cette date, votre site sera suspendu (vos données sont conservées).'], 'Ajouter ma carte', lienPaiement);
      }
      break;
    }

    case 'mail_grace_veille':
      console.log(`   🚨 Dernière chance avant suspension → ${label}`);
      await sendEmailSiActif(68, a.email, { nom_gestionnaire: nom, date_grace_fin: formaterDate(a.grace_fin), lien_paiement: lienPaiement });
      await pool.query('UPDATE abonnements_studio SET rappel_grace_envoye = TRUE WHERE id = $1', [a.id]);
      break;

    case 'suspendre':
    case 'terminer_annule':
    case 'migrer_a_supprimer': {
      console.log(`   🔒 Suspension (${action.type}) → ${label}`);
      await pool.query(`UPDATE abonnements_studio SET statut = 'expire', suspendu_le = NOW(), rappel_suppression_90j_envoye = FALSE, updated_at = NOW() WHERE id = $1`, [a.id]);
      await pool.query(`UPDATE gestionnaires SET statut_abo = 'expire' WHERE id = $1`, [gid]);
      if (action.type !== 'migrer_a_supprimer') {
        const dateSuppr = formaterDate(new Date(Date.now() + JOURS_AVANT_SUPPR * JOUR_MS));
        await courrielSimple(a.email, 'Votre site e-Vend Studio est suspendu', nom, [
          action.type === 'terminer_annule' ? 'Votre abonnement est terminé : votre site est maintenant suspendu.' : 'Votre site est suspendu faute de moyen de paiement.',
          `Vos données sont conservées. Réactivez votre abonnement avant le ${dateSuppr} pour retrouver votre site tel quel ; après cette date, un compte qui n'a jamais été payé est supprimé définitivement.`], 'Réactiver mon abonnement', lienPaiement);
      }
      break;
    }

    case 'marquer_suspendu':
      await pool.query('UPDATE abonnements_studio SET suspendu_le = COALESCE(suspendu_le, NOW()) WHERE id = $1', [a.id]);
      break;

    case 'activer_libre':
      console.log(`   🎁 Compte à 0 $ : actif sans carte → ${label}`);
      await pool.query(`UPDATE abonnements_studio SET statut = 'actif', suspendu_le = NULL, grace_fin = NULL, stripe_subscription_id = NULL,
                           rappel_grace_envoye = FALSE, rappel_suppression_90j_envoye = FALSE, updated_at = NOW() WHERE id = $1`, [a.id]);
      await pool.query(`UPDATE gestionnaires SET statut_abo = 'actif' WHERE id = $1`, [gid]);
      break;

    case 'effacer_grace':
      await pool.query('UPDATE abonnements_studio SET grace_fin = NULL, rappel_grace_envoye = FALSE WHERE id = $1', [a.id]);
      break;

    case 'sync_stripe': {
      const r = await synchroniserPrixStripe(gid, { calcul });
      if (r.change) console.log(`   💲 Prix Stripe mis à jour (${r.ancien_cents} → ${r.nouveau_cents} ¢) → ${label}`);
      break;
    }

    case 'mail_suppression': {
      console.log(`   📨 Courriel final avant suppression → ${label}`);
      const quand = formaterDate(new Date(new Date(a.suspendu_le).getTime() + JOURS_AVANT_SUPPR * JOUR_MS));
      const ok = await courrielSimple(a.email, 'Dernier avis avant la suppression de votre compte', nom, [
        `Votre site e-Vend Studio est suspendu et n'a jamais été payé. Votre compte et toutes ses données seront supprimés définitivement le ${quand}.`,
        'Pour le conserver, réactivez votre abonnement avant cette date.'], 'Réactiver mon abonnement', lienPaiement);
      // Pas de courriel envoyé = pas de suppression (la suppression exige que l'avis ait été envoyé)
      if (ok) await pool.query('UPDATE abonnements_studio SET rappel_suppression_90j_envoye = TRUE WHERE id = $1', [a.id]);
      break;
    }

    case 'supprimer': {
      // Revérification juste avant d'effacer : suspendu depuis 90 jours, avis envoyé, et JAMAIS payé
      const v = await pool.query(
        `SELECT 1 FROM abonnements_studio a
          WHERE a.id = $1 AND a.statut = 'expire' AND a.rappel_suppression_90j_envoye = TRUE AND a.suspendu_le <= NOW() - INTERVAL '${JOURS_AVANT_SUPPR} days'
            AND NOT EXISTS (SELECT 1 FROM abonnements_paiements p WHERE p.gestionnaire_id = a.gestionnaire_id AND p.statut = 'paye' AND COALESCE(p.montant_total, 0) > 0)
            AND NOT EXISTS (SELECT 1 FROM abonnements_studio s2 WHERE s2.gestionnaire_id = a.gestionnaire_id AND s2.stripe_subscription_id IS NOT NULL)`, [a.id]);
      if (!v.rows.length) { console.log(`   ⛔ Suppression annulée (conditions non remplies) → ${label}`); break; }
      await pool.query('DELETE FROM gestionnaires WHERE id = $1', [gid]);   // le ON DELETE CASCADE s'occupe des données liées
      console.log(`   🗑️  Compte supprimé définitivement : ${label}`);
      break;
    }

    case 'alerte':
      console.log(`   ⚠️  À vérifier par l'admin : ${label} — ${action.raison}`);
      break;

    default: break;
  }
}

async function traiterLigne(a, now) {
  const calc = await calculerAbonnement(a.gestionnaire_id);
  const c = { sansAbonnement: calc.sans_abonnement, totalHT: calc.total_ht, famille: calc.famille, gratuite: !!calc.gratuite, avertissements: calc.avertissements.length };
  const actions = decider(a, c, now);
  for (const action of actions) await executer(action, a, calc);
  return actions;
}

/** Traite UN gestionnaire (appelé par l'admin juste après un rabais ou une gratuité : effet immédiat, sans attendre 3 h). */
async function traiterGestionnaire(gestionnaireId) {
  const gid = parseInt(gestionnaireId, 10);
  if (!Number.isInteger(gid) || gid <= 0) return [];
  const r = await pool.query(`${SQL_ABO} WHERE a.gestionnaire_id = $1${SQL_ORDRE}`, [gid]);
  if (!r.rows.length) return [];
  return traiterLigne(r.rows[0], new Date());
}

async function rappelsGratuite() {
  const { jour } = maintenantToronto();
  const r = await pool.query(
    `SELECT gr.id, gr.gestionnaire_id, to_char(gr.date_fin, 'YYYY-MM-DD') AS date_fin_txt, gr.rappel_14j_envoye, gr.rappel_7j_envoye,
            g.email, g.nom, g.nom_boutique,
            EXISTS (SELECT 1 FROM abonnements_studio s WHERE s.gestionnaire_id = gr.gestionnaire_id AND s.stripe_subscription_id IS NOT NULL AND s.statut IN ('actif','impaye')) AS a_carte
       FROM abonnements_gratuite gr JOIN gestionnaires g ON g.id = gr.gestionnaire_id
      WHERE gr.actif = TRUE AND gr.type_gratuite = 'temporaire' AND gr.date_fin IS NOT NULL
        AND gr.date_fin >= $1::date AND gr.date_fin <= $1::date + 14`, [jour]);
  let n = 0;
  for (const g of r.rows) {
    try {
      const jours = joursEntre(jour, g.date_fin_txt);
      const quel = rappelGratuite({ jours, rappel_14j_envoye: g.rappel_14j_envoye, rappel_7j_envoye: g.rappel_7j_envoye });
      if (!quel) continue;
      const nom = g.nom || g.nom_boutique || g.email;
      const quand = formaterDate(g.date_fin_txt + 'T12:00:00');
      const suite = g.a_carte
        ? "Après cette date, votre abonnement mensuel reprend automatiquement avec la carte que vous avez déjà enregistrée."
        : "Après cette date, vous aurez 7 jours pour ajouter votre carte ; sans carte, votre site sera suspendu (vos données sont conservées).";
      const ok = await courrielSimple(g.email, `Votre période gratuite se termine dans ${jours} jour${jours > 1 ? 's' : ''}`, nom,
        [`Votre période gratuite sur e-Vend Studio se termine le ${quand}.`, suite], g.a_carte ? null : 'Ajouter ma carte', g.a_carte ? null : `${FRONTEND_URL}/dashboard?configurer-paiement=1`);
      if (ok) {
        await pool.query(`UPDATE abonnements_gratuite SET rappel_7j_envoye = rappel_7j_envoye OR $2::boolean, rappel_14j_envoye = TRUE WHERE id = $1`, [g.id, quel === 7]);
        n++;
      }
    } catch (err) { console.error(`   ❌ Rappel gratuité ${g.gestionnaire_id}:`, err.message); }
  }
  return n;
}

async function executerQuotidien() {
  console.log('\n⏰ Cron abonnements Studio — passe quotidienne...');
  const now = new Date();
  let total = 0, actions = 0, erreurs = 0;
  try {
    const r = await pool.query(`${SQL_ABO}${SQL_ORDRE}`);
    for (const a of r.rows) {
      total++;
      try { actions += (await traiterLigne(a, now)).length; }
      catch (err) { erreurs++; console.error(`   ❌ Gestionnaire ${a.gestionnaire_id}:`, err.message); }
    }
    const rappels = await rappelsGratuite();
    console.log(`   ✅ Passe terminée : ${total} compte(s), ${actions} action(s), ${rappels} rappel(s) de gratuité, ${erreurs} erreur(s)`);
  } catch (err) {
    console.error('❌ Erreur passe quotidienne:', err.message);
  }
}

// ─────────────────────────────────────────────────────────────
// DÉMARRER — appelé depuis server.js. Vérifie toutes les 15 minutes ; s'exécute UNE fois par jour, après 3 h (Montréal).
// ─────────────────────────────────────────────────────────────
let _pret = null;
function pret() {
  if (!_pret) {
    _pret = pool.query(`CREATE TABLE IF NOT EXISTS cron_abonnements_executions (jour DATE PRIMARY KEY, demarre_le TIMESTAMPTZ NOT NULL DEFAULT NOW())`)
      .catch((e) => { _pret = null; throw e; });
  }
  return _pret;
}

async function lancerSiDu() {
  try {
    const { jour, heure } = maintenantToronto();
    if (heure < 3) return;
    await pret();
    const v = await pool.query('INSERT INTO cron_abonnements_executions (jour) VALUES ($1) ON CONFLICT DO NOTHING RETURNING jour', [jour]);
    if (!v.rows.length) return;                       // déjà exécuté aujourd'hui
    await executerQuotidien();
  } catch (err) { console.error('❌ Cron quotidien:', err.message); }
}

function demarrer() {
  console.log('⏰ Cron abonnements Studio démarré (une passe par jour, après 3 h heure de Montréal)');
  setTimeout(lancerSiDu, 2 * 60 * 1000);
  setInterval(lancerSiDu, 15 * 60 * 1000);
}

// ─────────────────────────────────────────────────────────────
// ENDPOINTS ADMIN — déclencher manuellement
// ─────────────────────────────────────────────────────────────
const lancerManuel = (req, res) => {
  executerQuotidien().catch((err) => console.error('❌ Run manuel:', err.message));
  res.json({ success: true, message: 'Passe lancée en arrière-plan — vérifiez les logs.' });
};
router.post('/lancer-quotidien',   authenticateToken, isAdmin, lancerManuel);
router.post('/lancer-rappels',     authenticateToken, isAdmin, lancerManuel);     // anciens noms conservés
router.post('/lancer-suppression', authenticateToken, isAdmin, lancerManuel);

router.get('/statut-essais', authenticateToken, isAdmin, async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT a.statut, a.essai_fin, a.grace_fin, a.suspendu_le, a.rappel_j1_envoye, a.rappel_fin_essai_envoye,
              a.rappel_grace_envoye, a.rappel_suppression_90j_envoye, g.email, g.nom_boutique
         FROM abonnements_studio a JOIN gestionnaires g ON g.id = a.gestionnaire_id
        WHERE a.statut IN ('essai','expire','a_supprimer') OR a.grace_fin IS NOT NULL
        ORDER BY a.essai_fin ASC NULLS LAST LIMIT 50`);
    res.json({ essais: rows });
  } catch (err) {
    console.error('❌ GET statut-essais:', err.message);
    res.status(500).json({ error: 'Erreur serveur.' });
  }
});

module.exports = router;
module.exports.demarrer = demarrer;
module.exports.traiterGestionnaire = traiterGestionnaire;
module.exports.executerQuotidien = executerQuotidien;
module.exports.__test = { decider, rappelGratuite, maintenantToronto, joursEntre };