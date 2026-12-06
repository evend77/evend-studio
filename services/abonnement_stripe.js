// CHEMIN : services/abonnement_stripe.js
// e-Vend Studio — Synchronise le prix de l'abonnement Stripe d'un gestionnaire avec calculerAbonnement (source unique du montant).
//   synchroniserPrixStripe(gid) → { change, ancien_cents, nouveau_cents } | { change:false, raison }
// Stripe ne reçoit que le montant FINAL (taxes comprises) : rabais, gratuité et add-ons sont calculés chez nous ; le détail reste dans nos tables.
// Si le gestionnaire paie par PayPal (et non par Stripe), la synchronisation est déléguée à synchroniserPrixPaypal : tous les appelants (cron, admin, rabais e-Vend) fonctionnent sans changement.
// Appelé par le cron quotidien (périodes qui se terminent dans les 3 jours) et par l'admin (juste après un rabais ou une gratuité).
// Aucun prorata : le nouveau prix s'applique au prochain renouvellement. Une gratuité = un prix à 0 $ (aucune carte débitée).

'use strict';

const pool = require('../db');
const { calculerAbonnement } = require('./abonnement_calcul');

let _stripe = null;
const stripeParDefaut = () => { if (!_stripe) _stripe = require('stripe')(process.env.STRIPE_SECRET_KEY); return _stripe; };

async function synchroniserPrixStripe(gestionnaireId, options) {
  options = options || {};
  const db = options.db || pool;
  const stripe = options.stripe || stripeParDefaut();
  const gid = parseInt(gestionnaireId, 10);
  if (!Number.isInteger(gid) || gid <= 0) throw new Error('Gestionnaire invalide.');

  const r = await db.query(
    `SELECT id, statut, stripe_subscription_id FROM abonnements_studio
      WHERE gestionnaire_id = $1 AND stripe_subscription_id IS NOT NULL
      ORDER BY created_at DESC, id DESC LIMIT 1`, [gid]);
  const abo = r.rows[0];
  // Gestionnaire qui paie par PayPal : même rôle, autre fournisseur (services/paypal_abonnement.js)
  if (!abo) return require('./paypal_abonnement').synchroniserPrixPaypal(gid, { calcul: options.calcul });
  if (!['actif', 'impaye'].includes(abo.statut)) return { change: false, raison: `statut ${abo.statut}` };   // annulé / expiré : rien à synchroniser

  const calcul = options.calcul || (await calculerAbonnement(gid, { db }));
  if (calcul.sans_abonnement) return { change: false, raison: 'sans abonnement' };
  // Un montant à 0 $ avec avertissement (template inconnu, prix non réglé) n'est PAS une vraie gratuité : on ne touche pas au prix Stripe.
  if (calcul.total_ht <= 0 && !calcul.gratuite && calcul.avertissements.length) return { change: false, raison: 'montant à 0 $ avec avertissement' };

  const voulu = Math.round(calcul.total_ttc * 100);
  const sub = await stripe.subscriptions.retrieve(abo.stripe_subscription_id);
  const item = sub && sub.items && sub.items.data && sub.items.data[0];
  if (!item) return { change: false, raison: 'abonnement Stripe sans ligne' };
  if (sub.cancel_at_period_end) return { change: false, raison: 'annulation en cours' };
  const actuel = item.price && typeof item.price.unit_amount === 'number' ? item.price.unit_amount : null;
  if (actuel === voulu) return { change: false, raison: 'déjà à jour', nouveau_cents: voulu };

  const produit = item.price && item.price.product;
  const prix = await stripe.prices.create({
    product: typeof produit === 'string' ? produit : (produit && produit.id),
    currency: 'cad', unit_amount: voulu, recurring: { interval: 'month' },
    metadata: { abonnement_id: String(abo.id), evend_studio: 'true' },
  });
  await stripe.subscriptions.update(abo.stripe_subscription_id, { items: [{ id: item.id, price: prix.id }], proration_behavior: 'none' });
  await db.query('UPDATE abonnements_studio SET stripe_price_id = $1, updated_at = NOW() WHERE id = $2', [prix.id, abo.id]);
  return { change: true, ancien_cents: actuel, nouveau_cents: voulu };
}

module.exports = { synchroniserPrixStripe };