// CHEMIN : routes/admin_abonnement_gestionnaire.js
// e-Vend Studio — ADMIN : abonnement d'UN gestionnaire (menu ⋮ de la liste des gestionnaires → « Abonnement »).
// Monté sur : /api/admin/gestionnaires   (routes en /:id/abonnement…)
//   GET    /:id/abonnement                 → montant calculé (calculerAbonnement) + rabais + gratuité + historique
//   POST   /:id/abonnement/rabais          → crée un rabais (remplace le rabais ADMIN actif ; le rabais e-Vend est indépendant et se CUMULE avec lui)
//   DELETE /:id/abonnement/rabais/:rid     → retire un rabais
//   POST   /:id/abonnement/gratuite        → accorde une période gratuite (permanente ou temporaire ; remplace la gratuité active)
//   DELETE /:id/abonnement/gratuite        → retire la gratuité
// Tout est validé côté serveur (jamais confiance au navigateur) ; requêtes paramétrées uniquement.

'use strict';

const express = require('express');
const pool = require('../db');
const auth = require('../middleware/auth');
const { nettoyerTexte } = require('../utils/sanitize');
const { calculerAbonnement } = require('../services/abonnement_calcul');
const { synchroniserPrixStripe } = require('../services/abonnement_stripe');

const router = express.Router();
const garde = [auth.authenticateToken, auth.isAdmin];
if (typeof auth.verifierPermission === 'function') garde.push(auth.verifierPermission('forfaits'));
// La garde est posée route par route (jamais router.use) : ce routeur partage le préfixe /api/admin/gestionnaires avec d'autres routeurs.

class Refus extends Error { constructor(m, s) { super(m); this.status = s || 400; } }

const idValide = (v) => { const n = Number(v); return Number.isInteger(n) && n > 0 && n < 2147483647 ? n : null; };
const dateValide = (v) => {
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return null;
  const d = new Date(v + 'T00:00:00Z');
  return !isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v ? v : null;
};
const aujourdhui = () => new Date().toISOString().slice(0, 10);
const auteur = (req) => (req.user && req.user.id !== undefined && req.user.id !== null ? String(req.user.id).slice(0, 60) : null);

async function verifierGestionnaire(gid) {
  const r = await pool.query('SELECT id FROM gestionnaires WHERE id = $1', [gid]);
  if (!r.rows.length) throw new Refus('Gestionnaire introuvable.', 404);
}

async function journal(req, action, gid, details) {
  try {
    await pool.query('INSERT INTO audit_logs (action, utilisateur, details, niveau, date) VALUES ($1,$2,$3::jsonb,$4,NOW())',
      [action, `admin_${auteur(req) || 'inconnu'}`, JSON.stringify(Object.assign({ gestionnaire_id: gid }, details)), 'info']);
  } catch (e) { /* le journal est facultatif : il ne bloque jamais l'action */ }
}

// Après un rabais ou une gratuité : effet IMMÉDIAT (prix Stripe ou PayPal + état du compte), sans attendre le cron de 3 h. Ne bloque jamais la réponse.
async function appliquerMaintenant(gid) {
  try { await synchroniserPrixStripe(gid); } catch (e) { console.error('⚠️  Synchro Stripe (admin) :', e.message); }
  try { await require('./cron_abonnements_studio').traiterGestionnaire(gid); } catch (e) { console.error('⚠️  Mise à jour du compte (admin) :', e.message); }
}

function repondreErreur(res, e, contexte) {
  if (e instanceof Refus) return res.status(e.status).json({ message: e.message });
  console.error(`❌ ${contexte} :`, e.message);
  return res.status(500).json({ message: 'Erreur serveur.' });
}

router.get('/:id/abonnement', ...garde, async (req, res) => {
  try {
    const gid = idValide(req.params.id);
    if (!gid) throw new Refus('Identifiant invalide.');
    await verifierGestionnaire(gid);
    const [calcul, rabais, gratuites] = await Promise.all([
      calculerAbonnement(gid),
      pool.query(`SELECT id, type_rabais, valeur, application, date_debut, date_fin, nb_fois_restant, actif, source, note_admin, created_at
                    FROM abonnements_rabais WHERE gestionnaire_id = $1 ORDER BY created_at DESC, id DESC LIMIT 20`, [gid]),
      pool.query(`SELECT id, type_gratuite, date_fin, actif, note_admin, created_at, retiree_le
                    FROM abonnements_gratuite WHERE gestionnaire_id = $1 ORDER BY created_at DESC, id DESC LIMIT 20`, [gid]),
    ]);
    // Moyen de paiement en service (carte Stripe ou PayPal) — lecture seule, pour l'admin
    let paiement = { moyen: null };
    try {
      const a = (await pool.query(`SELECT stripe_subscription_id, paypal_subscription_id, paypal_statut, paypal_en_service, paypal_courriel_payeur, paypal_montant, paypal_montant_attente
                                    FROM abonnements_studio WHERE gestionnaire_id = $1 ORDER BY created_at DESC, id DESC LIMIT 1`, [gid])).rows[0];
      if (a) {
        if (a.paypal_en_service) paiement = { moyen: 'paypal', paypal_courriel: a.paypal_courriel_payeur || null, montant: a.paypal_montant === null ? null : Number(a.paypal_montant), montant_attente: a.paypal_montant_attente === null ? null : Number(a.paypal_montant_attente) };
        else if (a.stripe_subscription_id) paiement = { moyen: 'stripe' };
      }
    } catch (e) { /* colonnes PayPal pas encore créées : on n'affiche rien */ }
    res.json({ success: true, calcul, rabais: rabais.rows, gratuites: gratuites.rows, paiement });
  } catch (e) { repondreErreur(res, e, 'GET abonnement gestionnaire'); }
});

router.post('/:id/abonnement/rabais', ...garde, async (req, res) => {
  const client = await pool.connect();
  try {
    const gid = idValide(req.params.id);
    if (!gid) throw new Refus('Identifiant invalide.');
    const b = req.body || {};
    const type = String(b.type_rabais || '');
    const application = String(b.application || '');
    if (!['pourcentage', 'montant_fixe'].includes(type)) throw new Refus('Type de rabais invalide.');
    if (!['unique', 'permanent', 'plage'].includes(application)) throw new Refus('Application du rabais invalide.');
    const valeur = Number(String(b.valeur === undefined || b.valeur === null ? '' : b.valeur).replace(',', '.'));
    if (!Number.isFinite(valeur) || valeur <= 0) throw new Refus('La valeur du rabais doit être plus grande que 0.');
    if (type === 'pourcentage' && valeur > 100) throw new Refus('Le pourcentage doit être entre 1 et 100.');
    if (type === 'montant_fixe' && valeur > 5000) throw new Refus('Le montant fixe doit être entre 0,01 $ et 5000 $.');
    let debut = null; let fin = null;
    if (application === 'plage') {
      debut = dateValide(b.date_debut); fin = dateValide(b.date_fin);
      if (!debut || !fin) throw new Refus('Dates de début et de fin requises pour une plage (AAAA-MM-JJ).');
      if (fin < debut) throw new Refus('La date de fin doit être après la date de début.');
    }
    const note = nettoyerTexte(String(b.note_admin || ''), 300).trim() || null;
    await verifierGestionnaire(gid);

    await client.query('BEGIN');
    // Le nouveau rabais remplace l'ancien rabais de l'admin, mais JAMAIS le rabais e-Vend (géré par le lien e-Vend)
    await client.query("UPDATE abonnements_rabais SET actif = false WHERE gestionnaire_id = $1 AND actif = true AND source <> 'evend'", [gid]);
    const r = await client.query(
      `INSERT INTO abonnements_rabais (gestionnaire_id, type_rabais, valeur, application, date_debut, date_fin, nb_fois_restant, actif, source, note_admin, created_by)
       VALUES ($1,$2,$3,$4,$5,$6,$7,true,'admin',$8,$9) RETURNING id`,
      [gid, type, Math.round(valeur * 100) / 100, application, debut, fin, application === 'unique' ? 1 : null, note, auteur(req)]);
    await client.query('COMMIT');
    await journal(req, 'ABONNEMENT_RABAIS_CREE', gid, { type, valeur, application });
    await appliquerMaintenant(gid);
    res.json({ success: true, id: r.rows[0].id });
  } catch (e) {
    try { await client.query('ROLLBACK'); } catch (x) { /* rien */ }
    repondreErreur(res, e, 'POST rabais abonnement');
  } finally { client.release(); }
});

router.delete('/:id/abonnement/rabais/:rid', ...garde, async (req, res) => {
  try {
    const gid = idValide(req.params.id); const rid = idValide(req.params.rid);
    if (!gid || !rid) throw new Refus('Identifiant invalide.');
    const r = await pool.query("UPDATE abonnements_rabais SET actif = false WHERE id = $1 AND gestionnaire_id = $2 AND actif = true AND source <> 'evend' RETURNING id", [rid, gid]);
    if (!r.rows.length) throw new Refus('Rabais actif introuvable (le rabais e-Vend se retire en déliant le compte e-Vend, pas ici).', 404);
    await journal(req, 'ABONNEMENT_RABAIS_RETIRE', gid, { rabais_id: rid });
    await appliquerMaintenant(gid);
    res.json({ success: true });
  } catch (e) { repondreErreur(res, e, 'DELETE rabais abonnement'); }
});

router.post('/:id/abonnement/gratuite', ...garde, async (req, res) => {
  const client = await pool.connect();
  try {
    const gid = idValide(req.params.id);
    if (!gid) throw new Refus('Identifiant invalide.');
    const b = req.body || {};
    const type = String(b.type_gratuite || '');
    if (!['permanente', 'temporaire'].includes(type)) throw new Refus('Type de gratuité invalide.');
    let fin = null;
    if (type === 'temporaire') {
      fin = dateValide(b.date_fin);
      if (!fin) throw new Refus('Date de fin requise pour une gratuité temporaire (AAAA-MM-JJ).');
      if (fin < aujourdhui()) throw new Refus('La date de fin doit être aujourd\'hui ou plus tard.');
    }
    const note = nettoyerTexte(String(b.note_admin || ''), 300).trim() || null;
    await verifierGestionnaire(gid);

    await client.query('BEGIN');
    await client.query('UPDATE abonnements_gratuite SET actif = false, retiree_le = NOW() WHERE gestionnaire_id = $1 AND actif = true', [gid]);
    const r = await client.query(
      `INSERT INTO abonnements_gratuite (gestionnaire_id, type_gratuite, date_fin, actif, note_admin, created_by)
       VALUES ($1,$2,$3,true,$4,$5) RETURNING id`, [gid, type, fin, note, auteur(req)]);
    await client.query('COMMIT');
    await journal(req, 'ABONNEMENT_GRATUITE_ACCORDEE', gid, { type, date_fin: fin });
    await appliquerMaintenant(gid);
    res.json({ success: true, id: r.rows[0].id });
  } catch (e) {
    try { await client.query('ROLLBACK'); } catch (x) { /* rien */ }
    repondreErreur(res, e, 'POST gratuité abonnement');
  } finally { client.release(); }
});

router.delete('/:id/abonnement/gratuite', ...garde, async (req, res) => {
  try {
    const gid = idValide(req.params.id);
    if (!gid) throw new Refus('Identifiant invalide.');
    const r = await pool.query('UPDATE abonnements_gratuite SET actif = false, retiree_le = NOW() WHERE gestionnaire_id = $1 AND actif = true RETURNING id', [gid]);
    if (!r.rows.length) throw new Refus('Aucune gratuité active.', 404);
    await journal(req, 'ABONNEMENT_GRATUITE_RETIREE', gid, {});
    await appliquerMaintenant(gid);
    res.json({ success: true });
  } catch (e) { repondreErreur(res, e, 'DELETE gratuité abonnement'); }
});

module.exports = router;