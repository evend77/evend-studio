// CHEMIN : routes/liens_evend.js
// e-Vend Studio — GESTIONNAIRE : lier son compte e-Vend pour obtenir le rabais e-Vend.
// Monté sur : /api/liens-evend
//   GET    /mon-lien        → réglages (pourcentage, minimum d'annonces…) + état du lien
//   POST   /demander-code   → { courriel }         e-Vend envoie un code à 6 chiffres à ce courriel (réponse toujours neutre)
//   POST   /verifier-code   → { courriel, code }   prouve la possession du compte, crée le lien
//   POST   /reverifier      → revérifie maintenant (ex. après avoir publié une annonce sur e-Vend)
//   DELETE /                → délie le compte e-Vend (le rabais e-Vend est retiré)
'use strict';
const express = require('express');
const { authenticateToken } = require('../middleware/auth');
const liens = require('../services/liens_evend');

const router = express.Router();

function gestionnaireSeulement(req, res, next) {
  if (!req.user || req.user.role !== 'gestionnaire') return res.status(403).json({ success: false, code: 'ACCES_REFUSE', message: 'Accès réservé aux gestionnaires.' });
  next();
}
const garde = [authenticateToken, gestionnaireSeulement];

function repondreErreur(res, e, contexte) {
  if (e instanceof liens.Refus) return res.status(e.status).json({ success: false, code: e.code, message: e.message });
  console.error(`❌ ${contexte} :`, e.message);
  return res.status(500).json({ success: false, code: 'ERREUR_SERVEUR', message: 'Erreur serveur.' });
}

router.get('/mon-lien', ...garde, async (req, res) => {
  try { res.json({ success: true, ...(await liens.lireLien(req.user.id)) }); }
  catch (e) { repondreErreur(res, e, 'GET liens-evend/mon-lien'); }
});

router.post('/demander-code', ...garde, async (req, res) => {
  try { res.json({ success: true, ...(await liens.demanderCode(req.user.id, req.body && req.body.courriel)) }); }
  catch (e) { repondreErreur(res, e, 'POST liens-evend/demander-code'); }
});

router.post('/verifier-code', ...garde, async (req, res) => {
  try {
    const b = req.body || {};
    res.json({ success: true, ...(await liens.verifierCodeEtLier(req.user.id, b.courriel, b.code)) });
  } catch (e) { repondreErreur(res, e, 'POST liens-evend/verifier-code'); }
});

router.post('/reverifier', ...garde, async (req, res) => {
  try {
    const resultat = await liens.verifierLien(req.user.id, { manuel: true });
    res.json({ success: true, evenement: resultat.evenement, ...(await liens.lireLien(req.user.id)) });
  } catch (e) { repondreErreur(res, e, 'POST liens-evend/reverifier'); }
});

router.delete('/', ...garde, async (req, res) => {
  try {
    await liens.delier(req.user.id);
    res.json({ success: true, ...(await liens.lireLien(req.user.id)) });
  } catch (e) { repondreErreur(res, e, 'DELETE liens-evend'); }
});

module.exports = router;