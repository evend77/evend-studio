// CHEMIN : routes/webhooks_studio_paypal.js
// e-Vend Studio — Webhook PayPal des abonnements de la plateforme. Monté sur /api/webhooks-studio-paypal (AVANT express.json : corps brut).
// Chaque événement est vérifié par PayPal (verify-webhook-signature) avant d'être traité ; un événement reçu deux fois n'est traité qu'une fois.
'use strict';
const express = require('express');
const abo = require('../services/paypal_abonnement');

const router = express.Router();

router.post('/', express.raw({ type: '*/*', limit: '1mb' }), async (req, res) => {
  let evenement;
  try { evenement = JSON.parse(Buffer.isBuffer(req.body) ? req.body.toString('utf8') : String(req.body || '')); }
  catch (e) { return res.status(400).json({ received: false }); }
  if (!evenement || typeof evenement !== 'object' || !evenement.id || !evenement.event_type) return res.status(400).json({ received: false });

  try {
    await abo.prete;
    if (!(await abo.verifierSignature(req.headers, evenement))) {
      console.error('❌ Webhook PayPal : signature refusée');
      return res.status(400).json({ received: false });
    }
    const r = await abo.traiterEvenement(evenement);
    console.log(`🔔 Webhook PayPal ${evenement.event_type}${r && r.ignore ? ` (ignoré : ${r.ignore})` : ''}`);
    res.json({ received: true });
  } catch (e) {
    // 500 : PayPal réessaie plus tard (le traitement est sans danger si répété)
    console.error(`❌ Webhook PayPal ${evenement.event_type} :`, e.message);
    res.status(500).json({ received: false });
  }
});

module.exports = router;