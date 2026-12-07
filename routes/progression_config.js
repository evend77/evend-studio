// CHEMIN : routes/progression_config.js
// e-Vend Studio — Progression de configuration (côté gestionnaire). Monté sur : /api/gestionnaire/progression-config
//   GET    /                    → progression complète (voir services/progression.js)
//   POST   /etapes/:id/fait     → coche une étape « manuelle »
//   DELETE /etapes/:id/fait     → décoche une étape « manuelle »
//   POST   /merci-vu            → le message de félicitations ne sera plus affiché
'use strict';

const express = require('express');
const { authenticateToken } = require('../middleware/auth');
const P = require('../services/progression');

const router = express.Router();
router.use(authenticateToken);
router.use((req, res, next) => {
  const id = parseInt(req.user && req.user.id, 10);
  if (!req.user || req.user.role !== 'gestionnaire' || !Number.isInteger(id)) return res.status(403).json({ error: 'Accès réservé aux gestionnaires.' });
  req.gid = id;
  res.set('Cache-Control', 'no-store');
  next();
});

const erreur = (res, ou, e) => { console.error(`❌ ${ou} :`, e.message); res.status(500).json({ error: 'Erreur serveur.' }); };

router.get('/', async (req, res) => {
  try { res.json(await P.calculer(req.gid)); } catch (e) { erreur(res, 'GET progression-config', e); }
});

router.post('/etapes/:id/fait', async (req, res) => {
  try {
    if (!(await P.marquerFait(req.gid, req.params.id, true))) return res.status(400).json({ error: 'Cette étape ne peut pas être cochée manuellement.' });
    res.json(await P.calculer(req.gid));
  } catch (e) { erreur(res, 'POST progression-config fait', e); }
});

router.delete('/etapes/:id/fait', async (req, res) => {
  try {
    if (!(await P.marquerFait(req.gid, req.params.id, false))) return res.status(400).json({ error: 'Cette étape ne peut pas être décochée.' });
    res.json(await P.calculer(req.gid));
  } catch (e) { erreur(res, 'DELETE progression-config fait', e); }
});

router.post('/merci-vu', async (req, res) => {
  try { await P.marquerMerciVu(req.gid); res.json({ success: true }); } catch (e) { erreur(res, 'POST progression-config merci-vu', e); }
});

module.exports = router;