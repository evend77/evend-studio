// CHEMIN : routes/paypal_plateforme_admin.js
// e-Vend Studio — ADMIN : PayPal de la plateforme (abonnements). Monté sur /api/admin/paypal-plateforme
//   GET   /        → état (jamais le Secret)
//   PUT   /        → { sandbox, client_id, secret? }   (secret vide = on garde l'ancien)
//   POST  /tester  → vérifie les identifiants + la permission « Subscriptions »
//   POST  /webhook → enregistre le webhook chez PayPal (sert à recevoir les paiements) et prépare le produit + le plan
'use strict';
const express = require('express');
const pool = require('../db');
const { authenticateToken, isAdmin } = require('../middleware/auth');
const paypal = require('../services/paypal_plateforme');
const abonnement = require('../services/paypal_abonnement');

const router = express.Router();

router.get('/', authenticateToken, isAdmin, async (req, res) => {
  try { res.json({ success: true, config: await paypal.lire() }); }
  catch (e) { console.error('❌ GET admin/paypal-plateforme :', e.message); res.status(500).json({ success: false, message: 'Erreur serveur.' }); }
});

router.put('/', authenticateToken, isAdmin, async (req, res) => {
  try {
    const b = req.body || {};
    const cfg = await paypal.ecrire({ sandbox: b.sandbox, client_id: b.client_id, secret: b.secret });
    try {
      await pool.query('INSERT INTO audit_logs (action, utilisateur, details, niveau, date) VALUES ($1,$2,$3::jsonb,$4,NOW())',
        ['PAYPAL_PLATEFORME_CONFIG', `admin_${req.user && req.user.id !== undefined ? req.user.id : 'inconnu'}`,
          JSON.stringify({ sandbox: cfg.sandbox, client_id_defini: Boolean(cfg.client_id), secret_modifie: Boolean(b.secret && String(b.secret).trim()) }), 'info']);
    } catch (e) { /* le journal est facultatif */ }
    res.json({ success: true, config: cfg });
  } catch (e) {
    if (/invalide/.test(e.message)) return res.status(400).json({ success: false, message: e.message });
    console.error('❌ PUT admin/paypal-plateforme :', e.message);
    res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
});

router.post('/tester', authenticateToken, isAdmin, async (req, res) => {
  try {
    const r = await paypal.tester();
    res.json({ success: true, resultat: r, config: await paypal.lire() });
  } catch (e) {
    console.error('❌ POST admin/paypal-plateforme/tester :', e.message);
    res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
});

router.post('/webhook', authenticateToken, isAdmin, async (req, res) => {
  try {
    const w = await abonnement.enregistrerWebhook();
    await abonnement.assurerPlan();
    res.json({ success: true, webhook: { url: w.url }, config: await paypal.lire() });
  } catch (e) {
    if (e && e.code === 'PAYPAL_INDISPONIBLE') return res.status(400).json({ success: false, message: e.message });
    console.error('❌ POST admin/paypal-plateforme/webhook :', e.message);
    res.status(500).json({ success: false, message: 'PayPal a refusé l\'enregistrement du webhook. Consulte le journal du serveur.' });
  }
});

module.exports = router;