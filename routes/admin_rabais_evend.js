// CHEMIN : routes/admin_rabais_evend.js
// e-Vend Studio — ADMIN : réglages du rabais e-Vend (Configuration générale → Généralité → « Rabais e-Vend »).
// Monté sur : /api/admin/rabais-evend
//   GET  /   → réglages + compteurs + liste des liens
//   PUT  /   → enregistre { actif, pourcentage, min_annonces, jours_grace }  (les prix de tous les gestionnaires liés suivent aussitôt)
'use strict';
const express = require('express');
const pool = require('../db');
const auth = require('../middleware/auth');
const reglages = require('../services/rabais_evend_config');
const liens = require('../services/liens_evend');

const router = express.Router();
const garde = [auth.authenticateToken, auth.isAdmin];
if (typeof auth.verifierPermission === 'function') garde.push(auth.verifierPermission('forfaits'));

router.get('/', ...garde, async (req, res) => {
  try {
    await liens.prete;
    const [cfg, compteurs, liste] = await Promise.all([
      reglages.lire(),
      pool.query(`SELECT statut, COUNT(*)::int AS n FROM liens_evend GROUP BY statut`),
      pool.query(`SELECT l.gestionnaire_id, g.nom, g.email, l.statut, l.motif, l.nb_annonces, l.derniere_verification, l.grace_fin
                    FROM liens_evend l JOIN gestionnaires g ON g.id = l.gestionnaire_id
                   ORDER BY CASE l.statut WHEN 'en_danger' THEN 0 WHEN 'refuse' THEN 1 WHEN 'actif' THEN 2 ELSE 3 END, l.updated_at DESC LIMIT 200`),
    ]);
    const stats = { actif: 0, en_danger: 0, refuse: 0, retire: 0 };
    compteurs.rows.forEach((r) => { if (r.statut in stats) stats[r.statut] = r.n; });
    res.json({ success: true, config: cfg, stats, liens: liste.rows,
      serveur_configure: Boolean(process.env.EVEND_API_URL && process.env.EVEND_STUDIO_SECRET && process.env.EVEND_STUDIO_SECRET.length >= 32) });
  } catch (e) {
    console.error('❌ GET admin/rabais-evend :', e.message);
    res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
});

router.put('/', ...garde, async (req, res) => {
  try {
    const b = req.body || {};
    const cfg = await reglages.ecrire({ actif: b.actif === true, pourcentage: b.pourcentage, min_annonces: b.min_annonces, jours_grace: b.jours_grace });
    try {
      await pool.query('INSERT INTO audit_logs (action, utilisateur, details, niveau, date) VALUES ($1,$2,$3::jsonb,$4,NOW())',
        ['RABAIS_EVEND_REGLAGES', `admin_${req.user && req.user.id !== undefined ? req.user.id : 'inconnu'}`, JSON.stringify(cfg), 'info']);
    } catch (e) { /* le journal est facultatif */ }
    // Le pourcentage change le prix de tous les gestionnaires liés : on remet leur prix Stripe à jour sans bloquer la réponse
    setImmediate(async () => {
      try {
        const r = await pool.query(`SELECT gestionnaire_id FROM liens_evend WHERE statut IN ('actif','en_danger')`);
        const { synchroniserPrixStripe } = require('../services/abonnement_stripe');
        for (const row of r.rows) { try { await synchroniserPrixStripe(row.gestionnaire_id); } catch (e) { console.error('⚠️  Synchro Stripe (réglages e-Vend) :', e.message); } }
      } catch (e) { console.error('⚠️  Synchro Stripe (réglages e-Vend) :', e.message); }
    });
    res.json({ success: true, config: cfg });
  } catch (e) {
    if (/entre|minimum|grâce/.test(e.message)) return res.status(400).json({ success: false, message: e.message });
    console.error('❌ PUT admin/rabais-evend :', e.message);
    res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
});

module.exports = router;