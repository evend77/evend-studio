// CHEMIN : services/paypal_abonnement.js
// ============================================================
// e-Vend Studio — Abonnements des gestionnaires payés par PayPal (compte PayPal de la PLATEFORME).
// Parallèle de Stripe : un abonnement PayPal par gestionnaire, au montant EXACT calculé par calculerAbonnement (taxes comprises).
//   demarrer(gid, opts)           crée l'abonnement chez PayPal → { url } (le gestionnaire l'approuve chez PayPal)
//   confirmer(gid, subscriptionId) à son retour de PayPal : vérifie chez PayPal puis active
//   traiterEvenement(event)       événements du webhook (activation, paiement, refus, annulation, suspension)
//   synchroniserPrixPaypal(gid)   prix recalculé → « révision » chez PayPal (le gestionnaire doit parfois réapprouver)
//   annuler(abo)                  annulation chez PayPal (PayPal n'a pas de « fin de période » : l'accès est gardé par periode_fin chez nous)
//   enregistrerWebhook()          crée le webhook chez PayPal et garde son id (sert à vérifier les signatures)
// Aucun courriel écrit ici : tout passe par les modèles de l'admin (services/courriels_abonnement).
// ============================================================
'use strict';

const pool = require('../db');
const pp = require('./paypal_plateforme');
const { calculerAbonnement, consommerRabaisUnique } = require('./abonnement_calcul');
const { envoyerCourrielAbonnement, FRONTEND_URL } = require('./courriels_abonnement');

const ID_COURRIEL_APPROBATION = 85;   // « Approbation PayPal requise (nouveau montant) »
const ID_COURRIEL_FACTURE = 25;       // même modèle que Stripe
const ID_COURRIEL_REFUSE = 64;        // même modèle que Stripe
const ID_COURRIEL_ANNULE = 77;        // même modèle que Stripe
const JOUR_MS = 24 * 60 * 60 * 1000;

const EVENEMENTS = [
  'BILLING.SUBSCRIPTION.ACTIVATED', 'BILLING.SUBSCRIPTION.CANCELLED', 'BILLING.SUBSCRIPTION.SUSPENDED',
  'BILLING.SUBSCRIPTION.EXPIRED', 'BILLING.SUBSCRIPTION.UPDATED', 'BILLING.SUBSCRIPTION.PAYMENT.FAILED', 'PAYMENT.SALE.COMPLETED',
];

// Colonnes et table ajoutées automatiquement (aucune commande SQL à lancer)
const prete = (async () => {
  await pp.prete;
  await pool.query(`ALTER TABLE abonnements_studio
      ADD COLUMN IF NOT EXISTS paypal_subscription_id TEXT,
      ADD COLUMN IF NOT EXISTS paypal_statut VARCHAR(30),
      ADD COLUMN IF NOT EXISTS paypal_en_service BOOLEAN NOT NULL DEFAULT FALSE,
      ADD COLUMN IF NOT EXISTS paypal_montant NUMERIC(10,2),
      ADD COLUMN IF NOT EXISTS paypal_montant_attente NUMERIC(10,2),
      ADD COLUMN IF NOT EXISTS paypal_approbation_url TEXT,
      ADD COLUMN IF NOT EXISTS paypal_attente_depuis TIMESTAMPTZ,
      ADD COLUMN IF NOT EXISTS paypal_courriel_payeur TEXT`);
  await pool.query('CREATE UNIQUE INDEX IF NOT EXISTS ux_abo_paypal_sub ON abonnements_studio (paypal_subscription_id) WHERE paypal_subscription_id IS NOT NULL');
  await pool.query('CREATE TABLE IF NOT EXISTS paypal_evenements (event_id TEXT PRIMARY KEY, type TEXT, recu_le TIMESTAMPTZ NOT NULL DEFAULT NOW())');
})().catch((e) => { console.error('❌ Migration PayPal abonnements :', e.message); });

const arrondi = (n) => Math.round(Number(n) * 100) / 100;
const argent = (n) => Number(n || 0).toLocaleString('fr-CA', { style: 'currency', currency: 'CAD' });
const dateCourte = (d) => new Date(d).toLocaleDateString('fr-CA', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'America/Toronto' });
const iso = (d) => new Date(d).toISOString().replace(/\.\d{3}Z$/, 'Z');
const err = (code, message) => { const e = new Error(message); e.code = code; return e; };

// Une erreur PayPal est journalisée sans aucun secret (nom, message, détails de validation)
function erreurPaypal(contexte, r) {
  const d = (r && r.data) || {};
  const det = Array.isArray(d.details) ? d.details.map((x) => `${x.field || ''} ${x.issue || ''}`.trim()).join('; ') : '';
  console.error(`❌ PayPal ${contexte} (${r && r.status}) : ${d.name || ''} ${d.message || ''} ${det}`.trim());
  return new Error(`PayPal : ${contexte} impossible pour le moment.`);
}

// ─────────────────────────────────────────────────────────────
// Produit + plan « de base » (créés une seule fois par environnement).
// Le prix de chaque abonnement est fixé à sa création (plan.billing_cycles) : le prix du plan lui-même n'est jamais facturé.
// ─────────────────────────────────────────────────────────────
let _planEnCours = null;
async function assurerPlan() {
  await prete;
  const ids = await pp.lireIds();
  if (ids.plan_id) return ids.plan_id;
  if (_planEnCours) return _planEnCours;
  _planEnCours = (async () => {
    let produit = ids.produit_id;
    if (!produit) {
      const rp = await pp.appel('POST', '/v1/catalogs/products', { name: 'Abonnement e-Vend Studio', description: 'Abonnement mensuel à la plateforme e-Vend Studio', type: 'SERVICE', category: 'SOFTWARE' });
      if (!rp.ok || !rp.data.id) throw erreurPaypal('création du produit', rp);
      produit = rp.data.id;
      await pp.ecrireIds({ produit_id: produit });
    }
    const rl = await pp.appel('POST', '/v1/billing/plans', {
      product_id: produit,
      name: 'Abonnement mensuel e-Vend Studio',
      description: 'Le montant réel est fixé pour chaque abonnement.',
      status: 'ACTIVE',
      billing_cycles: [{ frequency: { interval_unit: 'MONTH', interval_count: 1 }, tenure_type: 'REGULAR', sequence: 1, total_cycles: 0,
        pricing_scheme: { fixed_price: { value: '1.00', currency_code: 'CAD' } } }],
      payment_preferences: { auto_bill_outstanding: true, setup_fee_failure_action: 'CANCEL', payment_failure_threshold: 3 },
    });
    if (!rl.ok || !rl.data.id) throw erreurPaypal('création du plan', rl);
    await pp.ecrireIds({ plan_id: rl.data.id });
    return rl.data.id;
  })();
  try { return await _planEnCours; } finally { _planEnCours = null; }
}

const cycleSurMesure = (montant) => ({ billing_cycles: [{ sequence: 1, total_cycles: 0, pricing_scheme: { fixed_price: { value: arrondi(montant).toFixed(2), currency_code: 'CAD' } } }] });

async function dernierAbo(gid, db) {
  const r = await (db || pool).query(`SELECT * FROM abonnements_studio WHERE gestionnaire_id = $1 AND statut != 'a_supprimer' ORDER BY created_at DESC, id DESC LIMIT 1`, [gid]);
  return r.rows[0] || null;
}

// ─────────────────────────────────────────────────────────────
// Démarrer : crée l'abonnement chez PayPal (en attente d'approbation) et renvoie l'adresse d'approbation
//   opts.debutLe : le premier prélèvement n'a pas lieu avant cette date (réactivation d'une période déjà payée)
// ─────────────────────────────────────────────────────────────
async function demarrer(gid, opts) {
  opts = opts || {};
  await prete;
  if (!(await pp.disponible())) throw err('PAYPAL_INDISPONIBLE', 'Le paiement par PayPal n\'est pas disponible pour le moment.');
  const g = (await pool.query('SELECT id, email FROM gestionnaires WHERE id = $1', [gid])).rows[0];
  if (!g) throw err('GESTIONNAIRE_INTROUVABLE', 'Gestionnaire introuvable.');
  const abo = await dernierAbo(gid);
  if (!abo) throw err('ABONNEMENT_INTROUVABLE', 'Aucun abonnement trouvé.');
  if (abo.paypal_en_service) throw err('DEJA_ACTIF', 'Un abonnement PayPal est déjà actif.');
  if (abo.statut === 'actif' && abo.stripe_subscription_id) throw err('DEJA_ACTIF', 'Un paiement par carte est déjà actif.');

  const calcul = await calculerAbonnement(gid);
  if (calcul.sans_abonnement) throw err('SANS_ABONNEMENT', 'Votre type de site n\'a pas d\'abonnement mensuel.');
  if (calcul.gratuite || (calcul.total_ht <= 0 && !calcul.avertissements.length)) throw err('GRATUIT', 'Aucun paiement requis : votre abonnement est gratuit.');
  if (calcul.total_ht <= 0) throw err('MONTANT_NUL', 'Montant de l\'abonnement est 0 — aucun plan payant sélectionné.');
  const montant = arrondi(calcul.total_ttc);
  if (!(montant > 0)) throw err('MONTANT_NUL', 'Montant invalide.');

  const plan = await assurerPlan();
  const maintenant = Date.now();
  let debut = null;
  if (opts.debutLe && new Date(opts.debutLe).getTime() > maintenant + 3600 * 1000) debut = new Date(opts.debutLe);                       // période déjà payée
  else if (abo.statut === 'essai' && abo.essai_fin && new Date(abo.essai_fin).getTime() > maintenant + 49 * 3600 * 1000) debut = new Date(abo.essai_fin);   // essai en cours : 1er prélèvement à la fin

  const corps = {
    plan_id: plan,
    custom_id: `abo:${abo.id}:g:${gid}`,
    subscriber: { email_address: g.email },
    plan: cycleSurMesure(montant),
    application_context: {
      locale: 'fr-CA', shipping_preference: 'NO_SHIPPING', user_action: 'SUBSCRIBE_NOW',
      payment_method: { payer_selected: 'PAYPAL', payee_preferred: 'IMMEDIATE_PAYMENT_REQUIRED' },
      return_url: `${FRONTEND_URL}/dashboard?paypal=succes`, cancel_url: `${FRONTEND_URL}/dashboard?paypal=annule`,
    },
  };
  if (debut) corps.start_time = iso(debut);
  const r = await pp.appel('POST', '/v1/billing/subscriptions', corps);
  if (!r.ok || !r.data.id) throw erreurPaypal('création de l\'abonnement', r);
  const lien = (r.data.links || []).find((l) => l.rel === 'approve');
  if (!lien || !lien.href) throw erreurPaypal('adresse d\'approbation', r);

  await pool.query(
    `UPDATE abonnements_studio SET paypal_subscription_id = $1, paypal_statut = 'APPROVAL_PENDING', paypal_en_service = FALSE, paypal_montant = $2,
            paypal_montant_attente = NULL, paypal_approbation_url = NULL, paypal_attente_depuis = NULL, updated_at = NOW() WHERE id = $3`,
    [r.data.id, montant, abo.id]);
  return { url: lien.href, subscription_id: r.data.id, montant };
}

// ─────────────────────────────────────────────────────────────
// Lecture chez PayPal + activation (partagées par le retour du gestionnaire et le webhook)
// ─────────────────────────────────────────────────────────────
async function lireChezPaypal(subId) {
  const r = await pp.appel('GET', `/v1/billing/subscriptions/${encodeURIComponent(subId)}?fields=plan`);
  if (!r.ok) throw erreurPaypal('lecture de l\'abonnement', r);
  return r.data;
}

// Prix réellement appliqué, SEULEMENT si PayPal indique que le plan de cet abonnement a été personnalisé
function prixPersonnalise(sub) {
  if (!sub || sub.plan_overridden !== true || !sub.plan) return null;
  const c = (sub.plan.billing_cycles || []).find((x) => x.tenure_type === 'REGULAR') || (sub.plan.billing_cycles || [])[0];
  const v = c && c.pricing_scheme && c.pricing_scheme.fixed_price && c.pricing_scheme.fixed_price.value;
  return v === undefined ? null : arrondi(v);
}

async function activerDepuis(abo, sub) {
  const courriel = (sub.subscriber && sub.subscriber.email_address) || null;
  const prochain = sub.billing_info && sub.billing_info.next_billing_time ? new Date(sub.billing_info.next_billing_time) : new Date(Date.now() + 30 * JOUR_MS);
  await pool.query(
    `UPDATE abonnements_studio SET statut = 'actif', paypal_statut = 'ACTIVE', paypal_en_service = TRUE, paypal_courriel_payeur = COALESCE($1, paypal_courriel_payeur),
            periode_debut = COALESCE(periode_debut, NOW()), periode_fin = $2, grace_fin = NULL, suspendu_le = NULL,
            rappel_grace_envoye = FALSE, rappel_suppression_90j_envoye = FALSE, updated_at = NOW() WHERE id = $3`,
    [courriel, prochain, abo.id]);
  await pool.query(`UPDATE gestionnaires SET statut_abo = 'actif' WHERE id = $1`, [abo.gestionnaire_id]);
}

// Retour du gestionnaire depuis PayPal (ou rafraîchissement) : on croit PayPal, jamais le navigateur
async function confirmer(gid, subscriptionId) {
  await prete;
  const id = String(subscriptionId || '').trim();
  if (!/^I-[A-Za-z0-9]{6,40}$/.test(id)) throw err('INVALIDE', 'Abonnement PayPal invalide.');
  const r = await pool.query('SELECT * FROM abonnements_studio WHERE paypal_subscription_id = $1 AND gestionnaire_id = $2', [id, gid]);
  const abo = r.rows[0];
  if (!abo) throw err('INTROUVABLE', 'Cet abonnement PayPal n\'est pas associé à votre compte.');
  const sub = await lireChezPaypal(id);
  if (sub.status === 'ACTIVE') {
    await activerDepuis(abo, sub);
    await verifierVersements(abo.gestionnaire_id);
    return { actif: true, statut: 'ACTIVE' };
  }
  await pool.query('UPDATE abonnements_studio SET paypal_statut = $1, updated_at = NOW() WHERE id = $2', [sub.status || null, abo.id]);
  return { actif: false, statut: sub.status || null };
}

async function verifierVersements(gid) {
  try { await require('../src/utils/versementsGestionnaires').verifierEtPayerGestionnaire(gid); }
  catch (e) { console.error('⚠️ Versement pub non vérifié :', e.message); }
}

async function courriel(gid, modele, variables) {
  try {
    const g = (await pool.query('SELECT email, nom, nom_boutique FROM gestionnaires WHERE id = $1', [gid])).rows[0];
    if (!g) return false;
    return await envoyerCourrielAbonnement(modele, g.email, Object.assign({ nom_gestionnaire: g.nom || g.nom_boutique || g.email, lien_dashboard: `${FRONTEND_URL}/dashboard`, lien_paiement: `${FRONTEND_URL}/dashboard` }, variables));
  } catch (e) { console.error('⚠️ Courriel PayPal non envoyé :', e.message); return false; }
}

// ─────────────────────────────────────────────────────────────
// Annulation : PayPal arrête les prélèvements tout de suite ; le site reste actif jusqu'à periode_fin (déjà payée), comme avec Stripe.
// ─────────────────────────────────────────────────────────────
async function annuler(abo, raison) {
  if (!abo || !abo.paypal_subscription_id) return false;
  const r = await pp.appel('POST', `/v1/billing/subscriptions/${encodeURIComponent(abo.paypal_subscription_id)}/cancel`, { reason: String(raison || 'Annulation').slice(0, 128) });
  // 422 = déjà annulé ou terminé chez PayPal : le résultat voulu est atteint
  if (!r.ok && r.status !== 422) throw erreurPaypal('annulation', r);
  await pool.query(`UPDATE abonnements_studio SET paypal_statut = 'CANCELLED', paypal_en_service = FALSE, paypal_montant_attente = NULL, paypal_approbation_url = NULL, paypal_attente_depuis = NULL, updated_at = NOW() WHERE id = $1`, [abo.id]);
  return true;
}

// ─────────────────────────────────────────────────────────────
// Prix : même rôle que synchroniserPrixStripe (qui m'appelle quand le gestionnaire paie par PayPal).
//   • montant à 0 $ (gratuité) : l'abonnement PayPal est annulé, le compte reste actif sans moyen de paiement (comme un compte gratuit)
//   • autre montant : « révision » chez PayPal. Solde PayPal = le gestionnaire doit réapprouver (lien envoyé par courriel, ancien prix facturé d'ici là).
//     Carte payée via PayPal = changement direct, sans approbation.
// ─────────────────────────────────────────────────────────────
async function synchroniserPrixPaypal(gestionnaireId, options) {
  options = options || {};
  await prete;
  const gid = parseInt(gestionnaireId, 10);
  if (!Number.isInteger(gid) || gid <= 0) throw new Error('Gestionnaire invalide.');
  const abo = (await pool.query(
    `SELECT * FROM abonnements_studio WHERE gestionnaire_id = $1 AND paypal_en_service = TRUE ORDER BY created_at DESC, id DESC LIMIT 1`, [gid])).rows[0];
  if (!abo) return { change: false, raison: 'aucun abonnement PayPal' };
  if (!['actif', 'impaye'].includes(abo.statut)) return { change: false, raison: `statut ${abo.statut}` };

  const calcul = options.calcul || (await calculerAbonnement(gid));
  if (calcul.sans_abonnement) return { change: false, raison: 'sans abonnement' };
  if (calcul.total_ht <= 0 && !calcul.gratuite && calcul.avertissements.length) return { change: false, raison: 'montant à 0 $ avec avertissement' };

  const voulu = arrondi(calcul.total_ttc);
  const actuel = abo.paypal_montant === null || abo.paypal_montant === undefined ? null : arrondi(abo.paypal_montant);
  const attente = abo.paypal_montant_attente === null || abo.paypal_montant_attente === undefined ? null : arrondi(abo.paypal_montant_attente);

  if (voulu <= 0) {
    await annuler(abo, 'Abonnement gratuit');
    return { change: true, ancien_cents: actuel === null ? null : Math.round(actuel * 100), nouveau_cents: 0, raison: 'gratuité : abonnement PayPal annulé' };
  }
  if (actuel !== null && actuel === voulu) {
    if (attente !== null) await pool.query('UPDATE abonnements_studio SET paypal_montant_attente = NULL, paypal_approbation_url = NULL, paypal_attente_depuis = NULL WHERE id = $1', [abo.id]);
    return { change: false, raison: 'déjà à jour', nouveau_cents: Math.round(voulu * 100) };
  }
  if (attente !== null && attente === voulu) return { change: false, raison: 'approbation PayPal en attente', nouveau_cents: Math.round(voulu * 100) };

  const url = await reviser(abo, voulu);
  const resultat = { change: true, ancien_cents: actuel === null ? null : Math.round(actuel * 100), nouveau_cents: Math.round(voulu * 100), approbation: Boolean(url) };
  if (url) {
    await courriel(gid, ID_COURRIEL_APPROBATION, { ancien_montant: argent(actuel), nouveau_montant: argent(voulu), lien_approbation: url });
  }
  return resultat;
}

// Demande la révision du prix chez PayPal. Retourne l'adresse d'approbation si PayPal exige l'accord du gestionnaire, sinon null (changement direct).
async function reviser(abo, montant) {
  const plan = await assurerPlan();
  const r = await pp.appel('POST', `/v1/billing/subscriptions/${encodeURIComponent(abo.paypal_subscription_id)}/revise`, {
    plan_id: plan,
    plan: cycleSurMesure(montant),
    application_context: { locale: 'fr-CA', shipping_preference: 'NO_SHIPPING', return_url: `${FRONTEND_URL}/dashboard?paypal=revision`, cancel_url: `${FRONTEND_URL}/dashboard?paypal=annule` },
  });
  if (!r.ok) throw erreurPaypal('révision du prix', r);
  const lien = (r.data.links || []).find((l) => l.rel === 'approve');
  if (lien && lien.href) {
    await pool.query('UPDATE abonnements_studio SET paypal_montant_attente = $1, paypal_approbation_url = $2, paypal_attente_depuis = COALESCE(paypal_attente_depuis, NOW()), updated_at = NOW() WHERE id = $3', [montant, lien.href, abo.id]);
    return lien.href;
  }
  await pool.query('UPDATE abonnements_studio SET paypal_montant = $1, paypal_montant_attente = NULL, paypal_approbation_url = NULL, paypal_attente_depuis = NULL, updated_at = NOW() WHERE id = $2', [montant, abo.id]);
  return null;
}

// Bouton « Approuver » : nouveau lien frais (les liens d'approbation expirent)
async function nouvelleApprobation(gid) {
  await prete;
  const abo = (await pool.query(`SELECT * FROM abonnements_studio WHERE gestionnaire_id = $1 AND paypal_en_service = TRUE AND paypal_montant_attente IS NOT NULL ORDER BY created_at DESC, id DESC LIMIT 1`, [gid])).rows[0];
  if (!abo) throw err('RIEN_A_APPROUVER', 'Aucun changement de montant à approuver.');
  const voulu = arrondi((await calculerAbonnement(gid)).total_ttc);
  if (!(voulu > 0)) throw err('RIEN_A_APPROUVER', 'Aucun changement de montant à approuver.');
  const url = await reviser(abo, voulu);
  if (!url) throw err('RIEN_A_APPROUVER', 'Aucun changement de montant à approuver.');
  return { url };
}

// ─────────────────────────────────────────────────────────────
// Webhook : signature vérifiée par PayPal lui-même (jamais crue sur parole)
// ─────────────────────────────────────────────────────────────
async function verifierSignature(entetes, evenement) {
  const ids = await pp.lireIds();
  if (!ids.webhook_id) return false;
  const h = (n) => entetes[n];
  if (!h('paypal-transmission-id') || !h('paypal-transmission-sig') || !h('paypal-transmission-time') || !h('paypal-cert-url') || !h('paypal-auth-algo')) return false;
  const r = await pp.appel('POST', '/v1/notifications/verify-webhook-signature', {
    auth_algo: h('paypal-auth-algo'), cert_url: h('paypal-cert-url'), transmission_id: h('paypal-transmission-id'),
    transmission_sig: h('paypal-transmission-sig'), transmission_time: h('paypal-transmission-time'), webhook_id: ids.webhook_id, webhook_event: evenement,
  });
  return r.ok && r.data && r.data.verification_status === 'SUCCESS';
}

async function aboParSub(subId) {
  if (!subId) return null;
  return (await pool.query('SELECT * FROM abonnements_studio WHERE paypal_subscription_id = $1 LIMIT 1', [subId])).rows[0] || null;
}

async function genererNumeroFacture() {
  const annee = new Date().getFullYear();
  const r = await pool.query('SELECT COUNT(*) + 1 AS next FROM abonnements_paiements WHERE EXTRACT(YEAR FROM created_at) = $1', [annee]);
  return `ABO-${annee}-${String(r.rows[0].next).padStart(5, '0')}`;
}

async function traiterEvenement(evenement) {
  await prete;
  const type = evenement && evenement.event_type;
  const res = (evenement && evenement.resource) || {};
  const dejaVu = (await pool.query('SELECT 1 FROM paypal_evenements WHERE event_id = $1', [evenement.id])).rows.length > 0;
  if (dejaVu) return { ignore: 'doublon' };

  let resultat = { type };
  switch (type) {
    case 'BILLING.SUBSCRIPTION.ACTIVATED': {
      const abo = await aboParSub(res.id);
      if (!abo) { resultat.ignore = 'abonnement inconnu'; break; }
      await activerDepuis(abo, await lireChezPaypal(res.id));
      await verifierVersements(abo.gestionnaire_id);
      break;
    }
    case 'PAYMENT.SALE.COMPLETED': {
      const abo = await aboParSub(res.billing_agreement_id);
      if (!abo) { resultat.ignore = 'abonnement inconnu'; break; }
      await paiementRecu(abo, res);
      break;
    }
    case 'BILLING.SUBSCRIPTION.PAYMENT.FAILED': {
      const abo = await aboParSub(res.id);
      if (!abo) { resultat.ignore = 'abonnement inconnu'; break; }
      await paiementRefuse(abo, res);
      break;
    }
    case 'BILLING.SUBSCRIPTION.CANCELLED': {
      const abo = await aboParSub(res.id);
      if (!abo) { resultat.ignore = 'abonnement inconnu'; break; }
      await annuleChezPaypal(abo);
      break;
    }
    case 'BILLING.SUBSCRIPTION.SUSPENDED':
    case 'BILLING.SUBSCRIPTION.EXPIRED': {
      const abo = await aboParSub(res.id);
      if (!abo) { resultat.ignore = 'abonnement inconnu'; break; }
      await termineChezPaypal(abo, type === 'BILLING.SUBSCRIPTION.EXPIRED' ? 'EXPIRED' : 'SUSPENDED');
      break;
    }
    case 'BILLING.SUBSCRIPTION.UPDATED': {
      const abo = await aboParSub(res.id);
      if (!abo) { resultat.ignore = 'abonnement inconnu'; break; }
      await miseAJour(abo);
      break;
    }
    default: resultat.ignore = 'événement non géré';
  }
  await pool.query('INSERT INTO paypal_evenements (event_id, type) VALUES ($1, $2) ON CONFLICT DO NOTHING', [evenement.id, type]);
  return resultat;
}

// PAYMENT.SALE.COMPLETED : un prélèvement a réussi (le premier comme les renouvellements)
async function paiementRecu(abo, vente) {
  const total = arrondi(vente.amount && (vente.amount.total !== undefined ? vente.amount.total : vente.amount.value));
  const devise = (vente.amount && (vente.amount.currency || vente.amount.currency_code)) || 'CAD';
  if (devise !== 'CAD') console.error(`⚠️ PayPal : paiement en ${devise} (attendu CAD) — abonnement ${abo.id}`);

  const sub = await lireChezPaypal(abo.paypal_subscription_id);
  const prochain = sub.billing_info && sub.billing_info.next_billing_time ? new Date(sub.billing_info.next_billing_time) : new Date(Date.now() + 30 * JOUR_MS);
  const debut = vente.create_time ? new Date(vente.create_time) : new Date();
  await pool.query(
    `UPDATE abonnements_studio SET statut = 'actif', paypal_statut = 'ACTIVE', paypal_en_service = TRUE, periode_debut = $1, periode_fin = $2,
            paypal_courriel_payeur = COALESCE($3, paypal_courriel_payeur), grace_fin = NULL, suspendu_le = NULL, updated_at = NOW() WHERE id = $4`,
    [debut, prochain, (sub.subscriber && sub.subscriber.email_address) || null, abo.id]);
  await pool.query(`UPDATE gestionnaires SET statut_abo = 'actif' WHERE id = $1`, [abo.gestionnaire_id]);

  // Vérité du terrain : le montant réellement prélevé devient le montant courant (et clôt l'approbation en attente s'il correspond)
  if (total > 0) {
    await pool.query(
      `UPDATE abonnements_studio SET paypal_montant = $1,
              paypal_montant_attente = CASE WHEN paypal_montant_attente = $1 THEN NULL ELSE paypal_montant_attente END,
              paypal_approbation_url = CASE WHEN paypal_montant_attente = $1 THEN NULL ELSE paypal_approbation_url END,
              paypal_attente_depuis = CASE WHEN paypal_montant_attente = $1 THEN NULL ELSE paypal_attente_depuis END WHERE id = $2`, [total, abo.id]);
  }
  if (!(total > 0)) return;

  const { getTauxTaxes } = require('../src/utils/monetisationPub');
  const taux = await getTauxTaxes();
  const ht = arrondi(total / (1 + taux.tps + taux.tvq));
  const tps = arrondi(ht * taux.tps);
  const tvq = arrondi(total - ht - tps);

  let detail = null; let sousTotal = null; let rabaisHT = null; let rabaisDesc = null; let uniques = [];
  try {
    const calc = await calculerAbonnement(abo.gestionnaire_id);
    if (Math.abs(calc.total_ht - ht) <= 0.02) {
      detail = JSON.stringify(calc.lignes); sousTotal = calc.sous_total_ht;
      rabaisHT = calc.rabais ? calc.rabais.montant_ht : 0; rabaisDesc = calc.rabais ? calc.rabais.description : null;
      uniques = (calc.rabais_liste || []).filter((x) => x.application === 'unique').map((x) => x.id);
    }
  } catch (e) { console.error('   ⚠️  Détail de facture non calculé :', e.message); }

  const numero = await genererNumeroFacture();
  // L'identifiant unique de la vente PayPal (préfixé) joue le rôle de l'identifiant de facture Stripe : un événement reçu deux fois ne crée qu'une facture
  const ins = await pool.query(
    `INSERT INTO abonnements_paiements
       (abonnement_id, gestionnaire_id, stripe_invoice_id, numero_facture, montant_ht, tps, tvq, montant_total, statut, periode_debut, periode_fin,
        detail_lignes, sous_total_ht, rabais_ht, rabais_description)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,'paye',$9,$10,$11::jsonb,$12,$13,$14)
     ON CONFLICT (stripe_invoice_id) DO NOTHING RETURNING id`,
    [abo.id, abo.gestionnaire_id, `paypal:${vente.id}`, numero, ht, tps, tvq, total, debut, prochain, detail, sousTotal, rabaisHT, rabaisDesc]);
  if (ins.rows.length) {
    for (const id of uniques) await consommerRabaisUnique(id);
    await courriel(abo.gestionnaire_id, ID_COURRIEL_FACTURE, {
      numero_facture: numero, date_facture: dateCourte(new Date()), periode_debut: dateCourte(debut), periode_fin: dateCourte(prochain),
      montant_ht: argent(ht), tps: argent(tps), tvq: argent(tvq), total_ttc: argent(total), lien_facture: `${FRONTEND_URL}/dashboard`,
    });
  }
  await verifierVersements(abo.gestionnaire_id);
}

// BILLING.SUBSCRIPTION.PAYMENT.FAILED : prélèvement refusé (PayPal réessaie ; après 3 échecs il suspend l'abonnement)
async function paiementRefuse(abo, sub) {
  await pool.query(`UPDATE abonnements_studio SET statut = 'impaye', updated_at = NOW() WHERE id = $1`, [abo.id]);
  await pool.query(`UPDATE gestionnaires SET statut_abo = 'impaye' WHERE id = $1`, [abo.gestionnaire_id]);
  const dernier = sub.billing_info && sub.billing_info.last_failed_payment;
  const montant = dernier && dernier.amount ? arrondi(dernier.amount.value) : arrondi(abo.paypal_montant || 0);
  const cle = `paypal:echec:${abo.paypal_subscription_id}:${(dernier && dernier.time) || (sub.billing_info && sub.billing_info.failed_payments_count) || Date.now()}`;
  const ins = await pool.query(
    `INSERT INTO abonnements_paiements (abonnement_id, gestionnaire_id, stripe_invoice_id, montant_total, statut) VALUES ($1,$2,$3,$4,'echoue')
     ON CONFLICT (stripe_invoice_id) DO NOTHING RETURNING id`, [abo.id, abo.gestionnaire_id, cle, montant]);
  if (ins.rows.length) await courriel(abo.gestionnaire_id, ID_COURRIEL_REFUSE, { montant_du: argent(montant) });
}

// BILLING.SUBSCRIPTION.CANCELLED : annulé chez PayPal. Si c'est nous (route /annuler), rien à refaire. Sinon (le gestionnaire l'a annulé dans son compte PayPal) → même effet que /annuler.
async function annuleChezPaypal(abo) {
  if (abo.paypal_statut === 'CANCELLED') return;
  await pool.query(`UPDATE abonnements_studio SET paypal_statut = 'CANCELLED', paypal_en_service = FALSE, paypal_montant_attente = NULL, paypal_approbation_url = NULL, paypal_attente_depuis = NULL, updated_at = NOW() WHERE id = $1`, [abo.id]);
  if (!['actif', 'impaye'].includes(abo.statut)) return;
  const maj = await pool.query(`UPDATE abonnements_studio SET statut = 'annule', periode_fin = COALESCE(periode_fin, NOW()), updated_at = NOW() WHERE id = $1 RETURNING periode_fin`, [abo.id]);
  await pool.query(`UPDATE gestionnaires SET statut_abo = 'annule' WHERE id = $1`, [abo.gestionnaire_id]);
  await courriel(abo.gestionnaire_id, ID_COURRIEL_ANNULE, { date_fin_acces: dateCourte(maj.rows[0].periode_fin) });
}

// SUSPENDED (échecs répétés) ou EXPIRED : l'abonnement est terminé, même effet que « abonnement supprimé » de Stripe
async function termineChezPaypal(abo, statutPaypal) {
  await pool.query(`UPDATE abonnements_studio SET paypal_statut = $1, paypal_en_service = FALSE, paypal_montant_attente = NULL, paypal_approbation_url = NULL, paypal_attente_depuis = NULL, updated_at = NOW() WHERE id = $2`, [statutPaypal, abo.id]);
  if (['annule', 'expire', 'a_supprimer'].includes(abo.statut)) return;
  await pool.query(`UPDATE abonnements_studio SET statut = 'expire', suspendu_le = COALESCE(suspendu_le, NOW()), updated_at = NOW() WHERE id = $1`, [abo.id]);
  await pool.query(`UPDATE gestionnaires SET statut_abo = 'expire' WHERE id = $1`, [abo.gestionnaire_id]);
}

// UPDATED : courriel du payeur, et approbation du nouveau montant si PayPal confirme que le plan personnalisé a le montant attendu
async function miseAJour(abo) {
  const sub = await lireChezPaypal(abo.paypal_subscription_id);
  const courrielPayeur = (sub.subscriber && sub.subscriber.email_address) || null;
  const prix = prixPersonnalise(sub);
  await pool.query('UPDATE abonnements_studio SET paypal_courriel_payeur = COALESCE($1, paypal_courriel_payeur), updated_at = NOW() WHERE id = $2', [courrielPayeur, abo.id]);
  if (prix !== null && abo.paypal_montant_attente !== null && arrondi(abo.paypal_montant_attente) === prix) {
    await pool.query('UPDATE abonnements_studio SET paypal_montant = $1, paypal_montant_attente = NULL, paypal_approbation_url = NULL, paypal_attente_depuis = NULL WHERE id = $2', [prix, abo.id]);
  }
}

// ─────────────────────────────────────────────────────────────
// Webhook : enregistrement chez PayPal (bouton de l'admin)
// ─────────────────────────────────────────────────────────────
async function enregistrerWebhook() {
  await prete;
  if (!(await pp.testee())) throw err('PAYPAL_INDISPONIBLE', 'Teste d\'abord la connexion PayPal (elle doit réussir).');
  const url = `${FRONTEND_URL}/api/webhooks-studio-paypal`;
  const r = await pp.appel('POST', '/v1/notifications/webhooks', { url, event_types: EVENEMENTS.map((name) => ({ name })) });
  let id = r.ok && r.data ? r.data.id : null;
  if (!id && r.status === 400 && r.data && r.data.name === 'WEBHOOK_URL_ALREADY_EXISTS') {
    const l = await pp.appel('GET', '/v1/notifications/webhooks');
    const trouve = l.ok && Array.isArray(l.data.webhooks) ? l.data.webhooks.find((w) => w.url === url) : null;
    id = trouve ? trouve.id : null;
  }
  if (!id) throw erreurPaypal('enregistrement du webhook', r);
  await pp.ecrireIds({ webhook_id: id, webhook_url: url });
  return { webhook_id: id, url };
}

module.exports = {
  prete, demarrer, confirmer, annuler, synchroniserPrixPaypal, nouvelleApprobation,
  verifierSignature, traiterEvenement, enregistrerWebhook, assurerPlan, EVENEMENTS,
  // exposés pour les tests
  _interne: { prixPersonnalise, cycleSurMesure, reviser },
};