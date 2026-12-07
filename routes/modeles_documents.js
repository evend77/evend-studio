// CHEMIN : routes/modeles_documents.js
// e-Vend Studio — Serveur de la page admin « Modèles de documents » (facture d'abonnement, etc.).
// À monter dans server.js :  app.use('/api/admin/modeles-documents', require('./routes/modeles_documents'));
//
//   GET  /api/admin/modeles-documents        → { <id_du_document>: "<html>", ... } (seulement ceux déjà sauvegardés)
//   POST /api/admin/modeles-documents/:id    → body { html } : enregistre le modèle de ce document
//
// Stockage : table `parametres` (cle = 'modele_<id>'). C'est la clé lue par services/facture_abonnement.js
// (modele_abonnement_gestionnaire). Table créée automatiquement au chargement (aucune migration à lancer).
'use strict';

const express = require('express');
const pool = require('../db');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Documents gérés par la page admin (mêmes identifiants que ModelesDocument.tsx)
const DOCUMENTS = new Set([
  'facture_acheteur', 'commission_vendeur', 'abonnement_gestionnaire', 'facture_domaine',
  'packing_slip', 'sommaire_vendeur', 'sommaire_acheteur',
]);
const TAILLE_MIN = 51;          // facture_abonnement.js refuse un modèle de 50 caractères ou moins
const TAILLE_MAX = 400 * 1024;  // 400 Ko : largement assez pour un modèle HTML

const prete = pool.query(`CREATE TABLE IF NOT EXISTS parametres (
  cle        TEXT PRIMARY KEY,
  valeur     TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
)`).catch((e) => console.error('❌ modeles_documents : création de la table parametres :', e.message));

const estAdmin = (u) => !!u && (u.role === 'admin' || u.role === 'administration');
const garde = [authenticateToken, (req, res, next) => (estAdmin(req.user) ? next() : res.status(403).json({ error: 'Accès refusé.' }))];

router.get('/', ...garde, async (req, res) => {
  try {
    await prete;
    const r = await pool.query(`SELECT cle, valeur FROM parametres WHERE cle LIKE 'modele\\_%'`);
    const out = {};
    for (const row of r.rows) {
      const id = row.cle.slice('modele_'.length);
      if (DOCUMENTS.has(id) && row.valeur && row.valeur.trim()) out[id] = row.valeur;
    }
    res.set('Cache-Control', 'no-store');
    res.json(out);
  } catch (e) {
    console.error('❌ GET /admin/modeles-documents :', e.message);
    res.status(500).json({ error: 'Erreur serveur.' });
  }
});

router.post('/:id', ...garde, async (req, res) => {
  const id = String(req.params.id || '');
  if (!DOCUMENTS.has(id)) return res.status(400).json({ error: 'Document inconnu.' });
  const html = req.body && req.body.html;
  if (typeof html !== 'string' || html.trim().length < TAILLE_MIN) return res.status(400).json({ error: 'Modèle vide ou trop court.' });
  if (Buffer.byteLength(html, 'utf8') > TAILLE_MAX) return res.status(413).json({ error: 'Modèle trop volumineux (400 Ko maximum).' });
  try {
    await prete;
    await pool.query(
      `INSERT INTO parametres (cle, valeur, updated_at) VALUES ($1, $2, NOW())
       ON CONFLICT (cle) DO UPDATE SET valeur = EXCLUDED.valeur, updated_at = NOW()`,
      ['modele_' + id, html]);
    res.json({ success: true });
  } catch (e) {
    console.error('❌ POST /admin/modeles-documents/' + id + ' :', e.message);
    res.status(500).json({ error: 'Erreur serveur.' });
  }
});

module.exports = router;