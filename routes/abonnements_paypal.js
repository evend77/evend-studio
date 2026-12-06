// CHEMIN : routes/abonnements_paypal.js
// e-Vend Studio — GESTIONNAIRE : payer son abonnement Studio par PayPal. Monté sur /api/abonnements-paypal
//   GET  /disponible   → { disponible }                     (PayPal offert ? = identifiants de la plateforme testés avec succès)
//   POST /demarrer     → { url }                            (adresse d'approbation PayPal)
//   POST /confirmer    { subscription_id } → { actif }      (au retour de PayPal : PayPal est interrogé, le navigateur n'est jamais cru)
//   POST /approbation  → { url }                            (nouveau montant à réapprouver chez PayPal)
'use strict';
const express = require('express');
const { authenticateToken } = require('../middleware/auth');
const pp = require('../services/paypal_plateforme');
const abo = require('../services/paypal_abonnement');

const router = express.Router();
const gestionnaire = (req, res, next) => {
  if (!req.user || req.user.role !== 'gestionnaire') return res.status(403).json({ error: 'Accès réservé aux gestionnaires.' });
  next();
};
const garde = [authenticateToken, gestionnaire];

// Limite simple par gestionnaire : 10 appels / 15 min sur les routes qui parlent à PayPal
const compteurs = new Map();
function limite(req, res, next) {
  const cle = `${req.user.id}`; const maintenant = Date.now();
  const l = (compteurs.get(cle) || []).filter((t) => maintenant - t < 15 * 60 * 1000);
  if (l.length >= 10) return res.status(429).json({ error: 'Trop de tentatives. Réessayez dans quelques minutes.' });
  l.push(maintenant); compteurs.set(cle, l); next();
}

const CODES_400 = ['GRATUIT', 'SANS_ABONNEMENT', 'MONTANT_NUL', 'PAYPAL_INDISPONIBLE', 'RIEN_A_APPROUVER', 'INVALIDE'];
function repondreErreur(res, e, contexte) {
  if (e && e.code === 'DEJA_ACTIF') return res.status(409).json({ error: e.message, code: e.code });
  if (e && ['GESTIONNAIRE_INTROUVABLE', 'ABONNEMENT_INTROUVABLE', 'INTROUVABLE'].includes(e.code)) return res.status(404).json({ error: e.message, code: e.code });
  if (e && CODES_400.includes(e.code)) return res.status(400).json({ error: e.message, code: e.code });
  console.error(`❌ ${contexte} :`, e && e.message);
  return res.status(500).json({ error: 'Le paiement par PayPal est momentanément indisponible. Réessayez dans un moment.' });
}

router.get('/disponible', ...garde, async (req, res) => {
  try { res.json({ success: true, disponible: await pp.disponible() }); }
  catch (e) { res.json({ success: true, disponible: false }); }
});

router.post('/demarrer', ...garde, limite, async (req, res) => {
  try { const r = await abo.demarrer(req.user.id); res.json({ success: true, url: r.url }); }
  catch (e) { repondreErreur(res, e, 'POST abonnements-paypal/demarrer'); }
});

router.post('/confirmer', ...garde, limite, async (req, res) => {
  try { const r = await abo.confirmer(req.user.id, req.body && req.body.subscription_id); res.json({ success: true, ...r }); }
  catch (e) { repondreErreur(res, e, 'POST abonnements-paypal/confirmer'); }
});

router.post('/approbation', ...garde, limite, async (req, res) => {
  try { const r = await abo.nouvelleApprobation(req.user.id); res.json({ success: true, url: r.url }); }
  catch (e) { repondreErreur(res, e, 'POST abonnements-paypal/approbation'); }
});

router._limites = compteurs;   // remise à zéro possible (tests)
module.exports = router;