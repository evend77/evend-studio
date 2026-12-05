// CHEMIN : routes/webhooks_studio_stripe.js
// routes/webhooks_studio_stripe.js
// ============================================================
// Webhooks Stripe — Abonnements e-Vend Studio
// ============================================================
// Événements gérés :
//   - checkout.session.completed     → activer l'abonnement après paiement
//   - invoice.payment_succeeded      → enregistrer le paiement reçu + numéro de facture
//   - invoice.payment_failed         → marquer comme impayé
//   - customer.subscription.deleted  → abonnement terminé (annulé ou impayé)
//   - customer.subscription.updated  → changement de statut Stripe
// ============================================================

const express = require('express');
const router  = express.Router();
const pool    = require('../db');
const stripe  = require('stripe')(process.env.STRIPE_SECRET_KEY);
const { verifierEtPayerGestionnaire } = require('../src/utils/versementsGestionnaires');
const { getTauxTaxes } = require('../src/utils/monetisationPub');
const { calculerAbonnement, consommerRabaisUnique } = require('../services/abonnement_calcul');
const { envoyerCourrielAbonnement, FRONTEND_URL } = require('../services/courriels_abonnement');   // modèles de l'admin, sinon texte par défaut

const argent = (n) => Number(n || 0).toLocaleString('fr-CA', { style: 'currency', currency: 'CAD' });
const dateCourte = (d) => new Date(d).toLocaleDateString('fr-CA', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'America/Toronto' });
async function destinataireDe(gestionnaireId) {
  const r = await pool.query('SELECT email, nom, nom_boutique FROM gestionnaires WHERE id = $1', [gestionnaireId]);
  const g = r.rows[0];
  return g ? { email: g.email, nom: g.nom || g.nom_boutique || g.email } : null;
}
// ⚠️ TAUX_TPS/TAUX_TVQ codés en dur retirés — les taux viennent maintenant de
// configuration_monetisation_pub (configurable dans l'admin, page Monétisation).

// ─────────────────────────────────────────────────────────────
// HELPER — Générer un numéro de facture unique ABO-AAAA-NNNNN
// (compteur par année, basé sur le nombre de factures déjà émises)
// ─────────────────────────────────────────────────────────────
async function genererNumeroFactureAbonnement() {
  const annee = new Date().getFullYear();
  const result = await pool.query(
    `SELECT COUNT(*) + 1 AS next FROM abonnements_paiements
     WHERE EXTRACT(YEAR FROM created_at) = $1`,
    [annee]
  );
  const compteur = String(result.rows[0].next).padStart(5, '0');
  return `ABO-${annee}-${compteur}`;
}

// ─────────────────────────────────────────────────────────────
// POST /api/webhooks-studio
// Point d'entrée unique — Stripe envoie ici tous les événements
// ─────────────────────────────────────────────────────────────
router.post('/', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig    = req.headers['stripe-signature'];
  const secret = process.env.STRIPE_WEBHOOK_SECRET_STUDIO;

  let event;
  try {
    event = stripe.webhooks.constructEvent(req.body, sig, secret);
  } catch (err) {
    console.error('❌ Webhook signature invalide:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  console.log(`\n🔔 Webhook Studio: ${event.type}`);

  try {
    switch (event.type) {
      case 'checkout.session.completed':
        await handleCheckoutCompleted(event.data.object); break;
      case 'invoice.payment_succeeded':
        await handlePaiementReussi(event.data.object); break;
      case 'invoice.payment_failed':
        await handlePaiementEchoue(event.data.object); break;
      case 'customer.subscription.deleted':
        await handleAbonnementSupprime(event.data.object); break;
      case 'customer.subscription.updated':
        await handleAbonnementMisAJour(event.data.object); break;
      default:
        console.log(`   ⏭️  Événement non géré : ${event.type}`);
    }
  } catch (err) {
    console.error(`❌ Erreur traitement ${event.type}:`, err.message);
    // On répond 200 quand même pour éviter les retries Stripe sur une erreur
    // de notre côté (ex: doublon de webhook traité deux fois)
  }

  res.json({ received: true });
});

// ─────────────────────────────────────────────────────────────
// HANDLER : checkout.session.completed
// Le gestionnaire a configuré sa carte — activer l'abonnement
// ─────────────────────────────────────────────────────────────
async function handleCheckoutCompleted(session) {
  const gestionnaireId  = session.metadata?.gestionnaire_id;
  const abonnementId    = session.metadata?.abonnement_id;
  const subscriptionId  = session.subscription;

  if (!gestionnaireId || !abonnementId || !subscriptionId) {
    console.log('   ⚠️  Metadata manquants dans checkout.session.completed — skip');
    return;
  }

  // Récupérer les détails de la subscription Stripe pour les dates
  const sub = await stripe.subscriptions.retrieve(subscriptionId);
  const periodeDebut = new Date(sub.current_period_start * 1000);
  const periodeFin   = new Date(sub.current_period_end   * 1000);

  await pool.query(
    `UPDATE abonnements_studio
     SET statut                 = 'actif',
         stripe_subscription_id = $1,
         periode_debut           = $2,
         periode_fin             = $3,
         grace_fin               = NULL,
         suspendu_le             = NULL,
         rappel_grace_envoye     = FALSE,
         rappel_suppression_90j_envoye = FALSE,
         updated_at              = NOW()
     WHERE id = $4`,
    [subscriptionId, periodeDebut, periodeFin, abonnementId]
  );

  await pool.query(
    `UPDATE gestionnaires SET statut_abo = 'actif' WHERE id = $1`,
    [gestionnaireId]
  );

  console.log(`   ✅ Abonnement ${abonnementId} activé (gestionnaire ${gestionnaireId})`);

  // Vérifie si un versement pub est dû, maintenant que le premier cycle de facturation démarre
  await verifierEtPayerGestionnaire(gestionnaireId);
}

// ─────────────────────────────────────────────────────────────
// HANDLER : invoice.payment_succeeded
// Renouvellement mensuel réussi — mettre à jour les dates,
// générer un numéro de facture et enregistrer le paiement
// ─────────────────────────────────────────────────────────────
async function handlePaiementReussi(invoice) {
  const subscriptionId = invoice.subscription;
  if (!subscriptionId) return;
  const premier = invoice.billing_reason === 'subscription_create';

  let aboRes = await pool.query(
    `SELECT * FROM abonnements_studio WHERE stripe_subscription_id = $1 LIMIT 1`,
    [subscriptionId]
  );
  // Premier paiement : l'événement peut arriver AVANT checkout.session.completed (l'id d'abonnement n'est pas encore enregistré) → on retrouve par le client Stripe
  if (!aboRes.rows.length && premier && invoice.customer) {
    aboRes = await pool.query(
      `SELECT * FROM abonnements_studio WHERE stripe_customer_id = $1 ORDER BY created_at DESC, id DESC LIMIT 1`,
      [invoice.customer]
    );
  }
  if (!aboRes.rows.length) {
    console.log(`   ⚠️  Abonnement introuvable pour subscription ${subscriptionId}`);
    return;
  }
  const abo = aboRes.rows[0];

  // Dates de période (Stripe)
  const sub          = await stripe.subscriptions.retrieve(subscriptionId);
  const periodeDebut = new Date(sub.current_period_start * 1000);
  const periodeFin   = new Date(sub.current_period_end   * 1000);

  // Le premier paiement : le statut est géré par checkout.session.completed ; on n'enregistre que la facture
  if (!premier) {
    await pool.query(
      `UPDATE abonnements_studio
       SET statut = 'actif', periode_debut = $1, periode_fin = $2, grace_fin = NULL, suspendu_le = NULL, updated_at = NOW()
       WHERE id = $3`,
      [periodeDebut, periodeFin, abo.id]
    );
    await pool.query(`UPDATE gestionnaires SET statut_abo = 'actif' WHERE id = $1`, [abo.gestionnaire_id]);
  }

  const montantTotal = (invoice.amount_paid || 0) / 100;
  if (montantTotal <= 0) {
    // Période gratuite (prix à 0 $) : rien n'a été débité → pas de facture numérotée
    console.log(`   🎁 Renouvellement à 0 $ (gratuité) — gestionnaire ${abo.gestionnaire_id}`);
    return;
  }

  // HT et taxes à partir du total payé, avec les VRAIS taux de l'admin (jamais de taux écrits dans le code)
  const taux = await getTauxTaxes();
  const montantHT = Math.round(montantTotal / (1 + taux.tps + taux.tvq) * 100) / 100;
  const tps = Math.round(montantHT * taux.tps * 100) / 100;
  const tvq = Math.round((montantTotal - montantHT - tps) * 100) / 100;

  // Détail (lignes, rabais) : seulement s'il correspond au montant réellement payé
  let detail = null, sousTotal = null, rabaisHT = null, rabaisDesc = null, rabaisUniques = [];
  try {
    const calc = await calculerAbonnement(abo.gestionnaire_id);
    if (Math.abs(calc.total_ht - montantHT) <= 0.02) {
      detail = JSON.stringify(calc.lignes);
      sousTotal = calc.sous_total_ht;
      rabaisHT = calc.rabais ? calc.rabais.montant_ht : 0;
      rabaisDesc = calc.rabais ? calc.rabais.description : null;
      rabaisUniques = (calc.rabais_liste || []).filter((x) => x.application === 'unique').map((x) => x.id);
    }
  } catch (e) { console.error('   ⚠️  Détail de facture non calculé :', e.message); }

  const numeroFacture = await genererNumeroFactureAbonnement();
  const ins = await pool.query(
    `INSERT INTO abonnements_paiements
       (abonnement_id, gestionnaire_id, stripe_invoice_id, stripe_payment_intent,
        numero_facture, montant_ht, tps, tvq, montant_total, statut, periode_debut, periode_fin,
        detail_lignes, sous_total_ht, rabais_ht, rabais_description)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,'paye',$10,$11,$12::jsonb,$13,$14,$15)
     ON CONFLICT (stripe_invoice_id) DO NOTHING
     RETURNING id`,
    [abo.id, abo.gestionnaire_id, invoice.id, invoice.payment_intent,
     numeroFacture, montantHT, tps, tvq, montantTotal, periodeDebut, periodeFin,
     detail, sousTotal, rabaisHT, rabaisDesc]
  );

  // Un rabais « une seule facture » est consommé UNE fois (si Stripe renvoie l'événement, la facture existe déjà : rien n'est refait)
  if (ins.rows.length) for (const id of rabaisUniques) await consommerRabaisUnique(id);

  console.log(`   ✅ Paiement enregistré (${numeroFacture}) — gestionnaire ${abo.gestionnaire_id} | ${montantTotal}$ CAD`);

  // Courriel de facture (courriel #25) : une seule fois par facture (si Stripe renvoie l'événement, la facture existait déjà)
  if (ins.rows.length) {
    try {
      const g = await destinataireDe(abo.gestionnaire_id);
      if (g) {
        await envoyerCourrielAbonnement(25, g.email, {
          nom_gestionnaire: g.nom, numero_facture: numeroFacture, date_facture: dateCourte(new Date()),
          periode_debut: dateCourte(periodeDebut), periode_fin: dateCourte(periodeFin),
          montant_ht: argent(montantHT), tps: argent(tps), tvq: argent(tvq), total_ttc: argent(montantTotal),
          lien_facture: `${FRONTEND_URL}/dashboard`,
        });
      }
    } catch (e) { console.error('   ⚠️  Courriel de facture non envoyé :', e.message); }
  }

  // Vérifie si le solde de revenus pub de ce gestionnaire atteint le seuil de versement
  await verifierEtPayerGestionnaire(abo.gestionnaire_id);
}

// ─────────────────────────────────────────────────────────────
// HANDLER : invoice.payment_failed
// Paiement échoué — marquer comme impayé
// ─────────────────────────────────────────────────────────────
async function handlePaiementEchoue(invoice) {
  const subscriptionId = invoice.subscription;
  if (!subscriptionId) return;

  const aboRes = await pool.query(
    `SELECT * FROM abonnements_studio WHERE stripe_subscription_id = $1 LIMIT 1`,
    [subscriptionId]
  );
  if (!aboRes.rows.length) return;
  const abo = aboRes.rows[0];

  await pool.query(
    `UPDATE abonnements_studio SET statut = 'impaye', updated_at = NOW() WHERE id = $1`,
    [abo.id]
  );
  await pool.query(
    `UPDATE gestionnaires SET statut_abo = 'impaye' WHERE id = $1`,
    [abo.gestionnaire_id]
  );

  // Enregistrer l'échec dans l'historique (pas de numéro de facture pour un échec)
  const echec = await pool.query(
    `INSERT INTO abonnements_paiements
       (abonnement_id, gestionnaire_id, stripe_invoice_id, montant_total, statut)
     VALUES ($1,$2,$3,$4,'echoue')
     ON CONFLICT (stripe_invoice_id) DO NOTHING
     RETURNING id`,
    [abo.id, abo.gestionnaire_id, invoice.id, (invoice.amount_due || 0) / 100]
  );

  // Courriel « paiement refusé » (courriel #64) : une seule fois par facture
  if (echec.rows.length) {
    try {
      const g = await destinataireDe(abo.gestionnaire_id);
      if (g) await envoyerCourrielAbonnement(64, g.email, { nom_gestionnaire: g.nom, montant_du: argent((invoice.amount_due || 0) / 100), lien_paiement: `${FRONTEND_URL}/dashboard` });
    } catch (e) { console.error('   ⚠️  Courriel de paiement refusé non envoyé :', e.message); }
  }

  console.log(`   ❌ Paiement échoué — gestionnaire ${abo.gestionnaire_id}`);
}

// ─────────────────────────────────────────────────────────────
// HANDLER : customer.subscription.deleted
// Abonnement définitivement terminé (annulé + période expirée)
// ─────────────────────────────────────────────────────────────
async function handleAbonnementSupprime(subscription) {
  const aboRes = await pool.query(
    `SELECT * FROM abonnements_studio WHERE stripe_subscription_id = $1 LIMIT 1`,
    [subscription.id]
  );
  if (!aboRes.rows.length) return;
  const abo = aboRes.rows[0];

  await pool.query(
    `UPDATE abonnements_studio
     SET statut = 'expire', suspendu_le = COALESCE(suspendu_le, NOW()), updated_at = NOW()
     WHERE id = $1`,
    [abo.id]
  );
  await pool.query(
    `UPDATE gestionnaires SET statut_abo = 'expire' WHERE id = $1`,
    [abo.gestionnaire_id]
  );

  console.log(`   🚫 Abonnement terminé — gestionnaire ${abo.gestionnaire_id}`);
}

// ─────────────────────────────────────────────────────────────
// HANDLER : customer.subscription.updated
// Mise à jour Stripe (ex: cancel_at_period_end activé)
// ─────────────────────────────────────────────────────────────
async function handleAbonnementMisAJour(subscription) {
  const aboRes = await pool.query(
    `SELECT * FROM abonnements_studio WHERE stripe_subscription_id = $1 LIMIT 1`,
    [subscription.id]
  );
  if (!aboRes.rows.length) return;
  const abo = aboRes.rows[0];

  const periodeDebut = new Date(subscription.current_period_start * 1000);
  const periodeFin   = new Date(subscription.current_period_end   * 1000);

  // Si annulé en attente de fin, le statut reste 'annule' dans notre BD
  // (déjà mis à jour par la route /annuler) — on met juste les dates à jour
  await pool.query(
    `UPDATE abonnements_studio
     SET periode_debut = $1, periode_fin = $2, updated_at = NOW()
     WHERE id = $3`,
    [periodeDebut, periodeFin, abo.id]
  );

  console.log(`   🔄 Abonnement mis à jour — gestionnaire ${abo.gestionnaire_id}`);
}

module.exports = router;