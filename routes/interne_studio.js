// CHEMIN : routes/interne_studio.js
// ============================================================
// e-Vend ← e-Vend Studio : routes INTERNES (jamais appelées par un navigateur).
// Montées sur /api/interne/studio, AVANT express.json() (la signature porte sur le corps brut — même raison que Shopify/Square).
//
//   POST /demander-code   { courriel }              envoie un code à 6 chiffres à ce courriel SI un compte vendeur existe (réponse toujours { ok:true })
//   POST /verifier-code   { courriel, code }        → { valide:true, vendeur_id, existe, actif, nb_annonces } | { valide:false, raison }
//   POST /verifier-compte { vendeur_id }            → { existe, actif, nb_annonces }
//
// SÉCURITÉ
//   • Variable d'environnement EVEND_STUDIO_SECRET (≥ 32 caractères), la MÊME que dans le .env de Studio. Absente ou trop courte : tout est refusé (503).
//   • Chaque requête doit porter X-Studio-Timestamp (± 5 min), X-Studio-Nonce (jamais déjà vu) et X-Studio-Signature
//     = HMAC-SHA256(secret, `${timestamp}.${nonce}.${METHODE}.${chemin}.${corps brut}`). Sinon : 401 sans détail.
//   • Aucune donnée personnelle ne sort : seulement existe / actif / nombre d'annonces / identifiant du compte.
//   • Les codes sont stockés hachés (HMAC), valides 10 minutes, 5 essais maximum, 3 demandes par compte par 15 minutes.
//   • Le courriel du code utilise le modèle e-Vend n° ID_MODELE_CODE_LIEN (page admin « Modèles de courriel ») : aucun texte écrit dans le code.
//     Variables du modèle : {$nom_vendeur} et {$code}. Modèle absent ou désactivé : aucun courriel n'est envoyé (journalisé dans email_logs).
// ============================================================
'use strict';
const express = require('express');
const crypto = require('crypto');
const pool = require('../db');
const { sendEmailSiActif } = require('../utils/email');

const ID_MODELE_CODE_LIEN = 110;      // à ajuster si ce numéro est déjà pris dans email_templates
const DUREE_CODE_MIN = 10;
const ESSAIS_MAX = 5;
const DEMANDES_MAX = 3;               // par compte vendeur
const FENETRE_DEMANDES_MIN = 15;
const FENETRE_TEMPS_MS = 5 * 60 * 1000;

const router = express.Router();

// ── Tables (créées toutes seules) ───────────────────────────
const prete = (async () => {
  await pool.query(`CREATE TABLE IF NOT EXISTS studio_nonces (nonce VARCHAR(64) PRIMARY KEY, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`);
  await pool.query(`CREATE TABLE IF NOT EXISTS studio_liens_codes (
    id BIGSERIAL PRIMARY KEY, vendeur_id INTEGER NOT NULL, code_hash VARCHAR(64) NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL, essais INTEGER NOT NULL DEFAULT 0, used BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`);
  await pool.query(`CREATE INDEX IF NOT EXISTS idx_studio_liens_codes_vendeur ON studio_liens_codes (vendeur_id, created_at)`);
})().catch((e) => { console.error('❌ Tables studio_nonces / studio_liens_codes non créées :', e.message); throw e; });
prete.catch(() => {});

const secret = () => {
  const s = process.env.EVEND_STUDIO_SECRET;
  return typeof s === 'string' && s.length >= 32 ? s : null;
};
const hacherCode = (vendeurId, code) => crypto.createHmac('sha256', secret()).update(`code:${vendeurId}:${code}`).digest('hex');
const refuser = (res) => res.status(401).json({ ok: false });

// ── Vérification de la signature (corps brut) ───────────────
router.use(express.raw({ type: '*/*', limit: '16kb' }));
router.use(async (req, res, next) => {
  try {
    const s = secret();
    if (!s) { console.error('❌ interne/studio : EVEND_STUDIO_SECRET absent ou trop court (32 caractères minimum) — requêtes refusées'); return res.status(503).json({ ok: false }); }
    const ts = req.get('x-studio-timestamp'), nonce = req.get('x-studio-nonce'), sig = req.get('x-studio-signature');
    if (!ts || !nonce || !sig || !/^\d{10,16}$/.test(ts) || !/^[0-9a-f]{32}$/.test(nonce) || !/^[0-9a-f]{64}$/.test(sig)) return refuser(res);
    if (Math.abs(Date.now() - Number(ts)) > FENETRE_TEMPS_MS) return refuser(res);
    if (req.method !== 'POST' || req.originalUrl.includes('?')) return refuser(res);
    const corps = Buffer.isBuffer(req.body) ? req.body.toString('utf8') : '';
    const attendu = crypto.createHmac('sha256', s).update(`${ts}.${nonce}.${req.method}.${req.originalUrl}.${corps}`).digest('hex');
    if (!crypto.timingSafeEqual(Buffer.from(sig, 'hex'), Buffer.from(attendu, 'hex'))) return refuser(res);
    // Rejeu : un nonce ne sert qu'une fois (enregistré seulement APRÈS une signature valide)
    await prete;
    const r = await pool.query('INSERT INTO studio_nonces (nonce) VALUES ($1) ON CONFLICT DO NOTHING RETURNING nonce', [nonce]);
    if (r.rows.length === 0) return refuser(res);
    if (Math.random() < 0.02) pool.query(`DELETE FROM studio_nonces WHERE created_at < NOW() - INTERVAL '1 hour'`).catch(() => {});
    try { req.donnees = corps ? JSON.parse(corps) : {}; } catch (e) { return res.status(400).json({ ok: false }); }
    if (!req.donnees || typeof req.donnees !== 'object' || Array.isArray(req.donnees)) return res.status(400).json({ ok: false });
    next();
  } catch (e) {
    console.error('❌ interne/studio (vérification) :', e.message);
    res.status(500).json({ ok: false });
  }
});

const REGEX_COURRIEL = /^[^\s@<>"',;:()\[\]\\]+@[^\s@<>"',;:()\[\]\\]+\.[^\s@<>"',;:()\[\]\\]{2,}$/;
const normaliser = (v) => { const c = String(v === undefined || v === null ? '' : v).trim(); return c.length > 0 && c.length <= 254 && REGEX_COURRIEL.test(c) ? c : null; };

async function trouverVendeur(courriel) {
  const r = await pool.query(
    `SELECT id, nom, email, statut FROM vendeurs WHERE lower(email) = lower($1) ORDER BY (email = $1) DESC, id ASC LIMIT 1`, [courriel]);
  return r.rows[0] || null;
}
async function compterAnnonces(vendeurId) {
  const r = await pool.query(`SELECT COUNT(*)::int AS n FROM produits WHERE vendeur_id = $1 AND statut = 'actif' AND boutique_en_ligne = true`, [vendeurId]);
  return r.rows[0].n;
}

// ── 1. Envoyer un code ──────────────────────────────────────
router.post('/demander-code', async (req, res) => {
  try {
    await prete;
    const courriel = normaliser(req.donnees.courriel);
    if (courriel) {
      const v = await trouverVendeur(courriel);
      if (v) {
        const recents = await pool.query(
          `SELECT COUNT(*)::int AS n FROM studio_liens_codes WHERE vendeur_id = $1 AND created_at > NOW() - ($2 || ' minutes')::interval`, [v.id, String(FENETRE_DEMANDES_MIN)]);
        if (recents.rows[0].n < DEMANDES_MAX) {
          const code = crypto.randomInt(100000, 1000000).toString();
          await pool.query('UPDATE studio_liens_codes SET used = true WHERE vendeur_id = $1 AND used = false', [v.id]);
          await pool.query(`INSERT INTO studio_liens_codes (vendeur_id, code_hash, expires_at) VALUES ($1, $2, NOW() + ($3 || ' minutes')::interval)`, [v.id, hacherCode(v.id, code), String(DUREE_CODE_MIN)]);
          // Envoi sans attendre : le temps de réponse ne révèle pas si le compte existe
          sendEmailSiActif(ID_MODELE_CODE_LIEN, v.email, { nom_vendeur: v.nom || '', code }).catch((e) => console.error('⚠️ interne/studio (courriel) :', e.message));
        }
      }
    }
    res.json({ ok: true });   // toujours la même réponse
  } catch (e) {
    console.error('❌ interne/studio demander-code :', e.message);
    res.status(500).json({ ok: false });
  }
});

// ── 2. Vérifier le code ─────────────────────────────────────
router.post('/verifier-code', async (req, res) => {
  try {
    await prete;
    const courriel = normaliser(req.donnees.courriel);
    const code = String(req.donnees.code === undefined || req.donnees.code === null ? '' : req.donnees.code).trim();
    const invalide = { valide: false, raison: 'CODE_INVALIDE' };   // même réponse pour compte inconnu, code faux ou expiré
    if (!courriel || !/^\d{6}$/.test(code)) return res.json(invalide);
    const v = await trouverVendeur(courriel);
    if (!v) return res.json(invalide);
    const ligne = (await pool.query(
      `SELECT id, code_hash FROM studio_liens_codes WHERE vendeur_id = $1 AND used = false AND expires_at > NOW() ORDER BY id DESC LIMIT 1`, [v.id])).rows[0];
    if (!ligne) return res.json(invalide);
    const maj = await pool.query('UPDATE studio_liens_codes SET essais = essais + 1 WHERE id = $1 AND used = false RETURNING essais', [ligne.id]);
    if (!maj.rows.length) return res.json(invalide);
    if (maj.rows[0].essais > ESSAIS_MAX) {
      await pool.query('UPDATE studio_liens_codes SET used = true WHERE id = $1', [ligne.id]);
      return res.json({ valide: false, raison: 'TROP_ESSAIS' });
    }
    const a = Buffer.from(hacherCode(v.id, code), 'hex'), b = Buffer.from(ligne.code_hash, 'hex');
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return res.json(invalide);
    // Le code ne sert qu'une fois (UPDATE conditionnel : deux requêtes simultanées ne passent pas toutes les deux)
    const utilise = await pool.query('UPDATE studio_liens_codes SET used = true WHERE id = $1 AND used = false RETURNING id', [ligne.id]);
    if (!utilise.rows.length) return res.json(invalide);
    res.json({ valide: true, vendeur_id: v.id, existe: true, actif: v.statut === 'actif', nb_annonces: await compterAnnonces(v.id) });
  } catch (e) {
    console.error('❌ interne/studio verifier-code :', e.message);
    res.status(500).json({ ok: false });
  }
});

// ── 3. Vérifier un compte déjà lié (vérification mensuelle) ─
router.post('/verifier-compte', async (req, res) => {
  try {
    const id = parseInt(req.donnees.vendeur_id, 10);
    if (!Number.isInteger(id) || id <= 0) return res.json({ existe: false, actif: false, nb_annonces: 0 });
    const r = await pool.query('SELECT statut FROM vendeurs WHERE id = $1', [id]);
    if (!r.rows.length) return res.json({ existe: false, actif: false, nb_annonces: 0 });
    res.json({ existe: true, actif: r.rows[0].statut === 'actif', nb_annonces: await compterAnnonces(id) });
  } catch (e) {
    console.error('❌ interne/studio verifier-compte :', e.message);
    res.status(500).json({ ok: false });
  }
});

module.exports = router;
module.exports.ID_MODELE_CODE_LIEN = ID_MODELE_CODE_LIEN;