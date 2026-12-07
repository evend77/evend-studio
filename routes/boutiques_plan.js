// CHEMIN : routes/boutiques_plan.js
// e-Vend Studio — Boutiques (solo) : choix du palier dans la fenêtre « Choisir un template ». Monté sur : /api/boutiques/plan
//   PUT / { limite, template_id } → enregistre gestionnaires.plan = « <famille>-<limite> » pour ce template (refusé si trop de produits actifs)
// Les paliers viennent de la grille de l'admin (Templates → Boutiques (tarifs)) ou, si elle est vide, des « Prix Template ».

'use strict';

const express = require('express');
const { authenticateToken } = require('../middleware/auth');
const BL = require('../services/boutique_limites');
const { synchroniserPrixStripe } = require('../services/abonnement_stripe');   // recalcule le montant mensuel (délègue à PayPal si le gestionnaire paie par PayPal)

const router = express.Router();
router.use(authenticateToken);

router.put('/', async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'gestionnaire') return res.status(403).json({ message: 'Accès réservé aux gestionnaires.' });
    const limite = parseInt((req.body || {}).limite, 10);
    const tid = typeof (req.body || {}).template_id === 'string' ? req.body.template_id.slice(0, 80) : '';
    if (!Number.isInteger(limite) || limite < 1 || !tid.startsWith('boutique-')) return res.status(400).json({ message: 'Palier invalide.' });
    const r = await BL.changerPalier(req.user.id, limite, tid);
    // Le palier est déjà enregistré : un échec de synchronisation ne doit pas le défaire (le renouvellement relira le bon prix).
    let synchro;
    try { synchro = await synchroniserPrixStripe(req.user.id); }
    catch (e) { console.error('⚠️ Synchro prix après changement de palier :', e.message); synchro = { change: false, raison: 'erreur de synchronisation' }; }
    res.json({ success: true, ...r, synchro });
  } catch (e) {
    if (e instanceof BL.ErreurBoutique) return res.status(e.status).json(Object.assign({ message: e.message }, e.extra || {}));
    console.error('❌ PUT boutiques/plan :', e.message);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
});

module.exports = router;