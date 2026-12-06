// CHEMIN : routes/abonnements_studio.js
// routes/abonnements_studio.js
// ============================================================
// Système d'abonnements e-Vend Studio
// ============================================================
// - Essai gratuit 14 jours (aucune carte demandée)
// - Un seul abonnement Stripe par gestionnaire (composite)
// - Cycle glissant à partir de la date de fin d'essai
// - Options dynamiques (catalogue options_studio)
// - Annulation en tout temps (accès conservé jusqu'à période_fin)
// ============================================================

const express  = require('express');
const router   = express.Router();
const pool     = require('../db');
const stripe   = require('stripe')(process.env.STRIPE_SECRET_KEY);
const { authenticateToken, isAdmin } = require('../middleware/auth');
const { calculerTaxes, getTauxTaxes } = require('../src/utils/monetisationPub');
const { calculerAbonnement } = require('../services/abonnement_calcul');       // SOURCE UNIQUE du montant (famille, add-ons, rabais, gratuité, taxes)
const { synchroniserPrixStripe } = require('../services/abonnement_stripe');
const paypal = require('../services/paypal_abonnement');                 // PayPal de la plateforme (abonnements payés par PayPal)
const paypalConfig = require('../services/paypal_plateforme');
const { envoyerCourrielAbonnement } = require('../services/courriels_abonnement');   // modèles de l'admin, sinon texte par défaut (#77 annulé, #78 réactivé)

// Courriel à un gestionnaire, sans jamais faire échouer l'action en cours
async function courrielAbo(gestionnaireId, modeleId, variables) {
  try {
    const r = await pool.query('SELECT email, nom, nom_boutique FROM gestionnaires WHERE id = $1', [gestionnaireId]);
    const g = r.rows[0];
    if (!g) return;
    await envoyerCourrielAbonnement(modeleId, g.email, Object.assign({ nom_gestionnaire: g.nom || g.nom_boutique || g.email, lien_paiement: `${FRONTEND_URL}/dashboard` }, variables));
  } catch (e) { console.error('⚠️ Courriel abonnement non envoyé :', e.message); }
}
const dateLongue = (d) => new Date(d).toLocaleDateString('fr-CA', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'America/Toronto' });

const FRONTEND_URL    = process.env.FRONTEND_URL || 'https://e-vendstudio.ca';
const FROM_EMAIL      = process.env.FROM_EMAIL   || 'contact@e-vendstudio.ca';
const JOURS_ESSAI     = 14;
// ⚠️ TAUX_TPS/TAUX_TVQ et calculerTaxes() codés en dur retirés — les taux
// viennent maintenant de configuration_monetisation_pub (configurable dans
// l'admin, page Monétisation), via le helper partagé importé ci-dessus.

// ─────────────────────────────────────────────────────────────
// HELPER — Récupérer ou créer le Customer Stripe
// ─────────────────────────────────────────────────────────────
async function getOrCreateCustomer(gestionnaire, abonnement) {
  if (abonnement.stripe_customer_id) {
    return abonnement.stripe_customer_id;
  }
  const customer = await stripe.customers.create({
    email:    gestionnaire.email,
    name:     gestionnaire.nom || gestionnaire.nom_boutique || gestionnaire.email,
    metadata: { gestionnaire_id: String(gestionnaire.id), evend_studio: 'true' },
  });
  await pool.query(
    `UPDATE abonnements_studio SET stripe_customer_id = $1 WHERE id = $2`,
    [customer.id, abonnement.id]
  );
  return customer.id;
}

// ─────────────────────────────────────────────────────────────
// HELPER — Créer le Price Stripe du montant FINAL (taxes comprises) calculé par calculerAbonnement
// Stripe ne reçoit que ce total : rabais, gratuité et add-ons restent calculés chez nous.
// ─────────────────────────────────────────────────────────────
async function creerPrixStripe(abonnement, totalTtc) {
  const cents = Math.round(Number(totalTtc) * 100);
  if (!Number.isInteger(cents) || cents <= 0) throw new Error('Montant invalide.');

  let produitId = null;
  if (abonnement.stripe_price_id) {
    try {
      const ancien = await stripe.prices.retrieve(abonnement.stripe_price_id);
      produitId = typeof ancien.product === 'string' ? ancien.product : (ancien.product && ancien.product.id);
    } catch (e) { /* ancien prix introuvable : on recrée le produit */ }
  }
  if (!produitId) {
    const produit = await stripe.products.create({ name: 'Abonnement e-Vend Studio', metadata: { evend_studio: 'true' } });
    produitId = produit.id;
  }

  const price = await stripe.prices.create({
    product:     produitId,
    currency:    'cad',
    unit_amount: cents,
    recurring:   { interval: 'month' },
    metadata:    { abonnement_id: String(abonnement.id), evend_studio: 'true' },
  });
  await pool.query(`UPDATE abonnements_studio SET stripe_price_id = $1 WHERE id = $2`, [price.id, abonnement.id]);
  return price.id;
}

// ─────────────────────────────────────────────────────────────
// GET /api/abonnements-studio/mon-abonnement
// Retourne l'abonnement + lignes + montant du gestionnaire connecté
// ─────────────────────────────────────────────────────────────
router.get('/mon-abonnement', authenticateToken, async (req, res) => {
  try {
    const gestionnaireId = req.user.id;

    const aboRes = await pool.query(
      `SELECT a.*, f.nom AS forfait_nom, f.description AS forfait_description
       FROM abonnements_studio a
       LEFT JOIN forfaits_studio f ON f.id = a.forfait_id
       WHERE a.gestionnaire_id = $1
       ORDER BY a.created_at DESC LIMIT 1`,
      [gestionnaireId]
    );

    if (!aboRes.rows.length) {
      return res.json({ abonnement: null, lignes: [], totaux: null });
    }

    const abo = aboRes.rows[0];

    const lignesRes = await pool.query(
      `SELECT * FROM abonnements_lignes WHERE abonnement_id = $1 AND actif = TRUE ORDER BY type, id`,
      [abo.id]
    );

    const montantHT = lignesRes.rows.reduce((sum, l) => sum + parseFloat(l.prix_ht || 0), 0);
    const taxes = await calculerTaxes(montantHT);

    const joursEssaiRestants = abo.statut === 'essai' && abo.essai_fin
      ? Math.max(0, Math.ceil((new Date(abo.essai_fin) - new Date()) / (1000 * 60 * 60 * 24)))
      : null;

    res.json({
      abonnement: { ...abo, jours_essai_restants: joursEssaiRestants },
      lignes: lignesRes.rows,
      totaux: { montant_ht: montantHT, tps: taxes.tps, tvq: taxes.tvq, total: taxes.total },
    });
  } catch (err) {
    console.error('❌ GET /mon-abonnement:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// ─────────────────────────────────────────────────────────────
// GET /api/abonnements-studio/options-disponibles
// Liste le catalogue des options activables
// ─────────────────────────────────────────────────────────────
router.get('/options-disponibles', authenticateToken, async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT * FROM options_studio WHERE actif = TRUE ORDER BY ordre, id`
    );

    // Pour chaque option, vérifier si le gestionnaire l'a déjà activée
    const aboRes = await pool.query(
      `SELECT id FROM abonnements_studio WHERE gestionnaire_id = $1 AND statut NOT IN ('expire','a_supprimer') LIMIT 1`,
      [req.user.id]
    );

    let optionsActivees = new Set();
    if (aboRes.rows.length) {
      const lignesRes = await pool.query(
        `SELECT code FROM abonnements_lignes WHERE abonnement_id = $1 AND actif = TRUE AND type = 'option'`,
        [aboRes.rows[0].id]
      );
      optionsActivees = new Set(lignesRes.rows.map(r => r.code));
    }

    const taux = await getTauxTaxes();
    const calculerTaxesSync = (montantHT) => {
      const tps = Math.round(montantHT * taux.tps * 100) / 100;
      const tvq = Math.round(montantHT * taux.tvq * 100) / 100;
      return { tps, tvq, total: Math.round((montantHT + tps + tvq) * 100) / 100 };
    };

    const optionsAvecStatut = rows.map(o => ({
      ...o,
      activee: optionsActivees.has(o.code),
      taxes: calculerTaxesSync(parseFloat(o.prix_ht)),
    }));

    res.json(optionsAvecStatut);
  } catch (err) {
    console.error('❌ GET /options-disponibles:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// ─────────────────────────────────────────────────────────────
// FONCTION RÉUTILISABLE — Démarrer l'essai pour un gestionnaire
// Utilisée par la route POST /demarrer-essai ci-dessous ET par
// routes/gestionnaires.js juste après la création d'un compte.
// Lève une erreur (err.code = 'ABONNEMENT_EXISTANT') si un abonnement
// existe déjà — à catcher par l'appelant.
// ─────────────────────────────────────────────────────────────
async function demarrerEssaiPourGestionnaire(gestionnaireId, forfaitId = null) {
  // Vérifier qu'il n'a pas déjà un abonnement actif
  const existant = await pool.query(
    `SELECT id FROM abonnements_studio WHERE gestionnaire_id = $1 LIMIT 1`,
    [gestionnaireId]
  );
  if (existant.rows.length) {
    const err = new Error('Un abonnement ou essai existe déjà pour ce compte.');
    err.code = 'ABONNEMENT_EXISTANT';
    throw err;
  }

  const essaiDebut = new Date();
  const essaiFin  = new Date(essaiDebut.getTime() + JOURS_ESSAI * 24 * 60 * 60 * 1000);

  // Créer l'abonnement en statut 'essai'
  const aboRes = await pool.query(
    `INSERT INTO abonnements_studio
       (gestionnaire_id, forfait_id, statut, essai_debut, essai_fin)
     VALUES ($1, $2, 'essai', $3, $4)
     RETURNING *`,
    [gestionnaireId, forfaitId || null, essaiDebut, essaiFin]
  );
  const abo = aboRes.rows[0];

  // Si un forfait est sélectionné, créer la ligne de base
  if (forfaitId) {
    const forfait = await pool.query(`SELECT * FROM forfaits_studio WHERE id = $1`, [forfaitId]);
    if (forfait.rows.length) {
      const f = forfait.rows[0];
      await pool.query(
        `INSERT INTO abonnements_lignes (abonnement_id, type, reference_id, code, nom, prix_ht)
         VALUES ($1, 'forfait', $2, $3, $4, $5)`,
        [abo.id, f.id, `forfait_${f.id}`, f.nom, f.prix_ht]
      );
    }
  }

  // Mettre à jour gestionnaires.statut_abo / essai_fin
  await pool.query(
    `UPDATE gestionnaires SET statut_abo = 'essai', essai_debut = $1, essai_fin = $2 WHERE id = $3`,
    [essaiDebut, essaiFin, gestionnaireId]
  );

  return { essai_fin: essaiFin, abonnement: abo };
}

// ─────────────────────────────────────────────────────────────
// POST /api/abonnements-studio/demarrer-essai
// Crée l'essai gratuit de 14 jours pour un nouveau gestionnaire.
// Peut aussi être déclenché automatiquement à la création de compte
// via demarrerEssaiPourGestionnaire() (voir gestionnaires.js).
// ─────────────────────────────────────────────────────────────
router.post('/demarrer-essai', authenticateToken, async (req, res) => {
  try {
    const gestionnaireId = req.user.id;
    const { forfait_id } = req.body;

    const resultat = await demarrerEssaiPourGestionnaire(gestionnaireId, forfait_id);

    res.json({ success: true, essai_fin: resultat.essai_fin, abonnement: resultat.abonnement });
  } catch (err) {
    if (err.code === 'ABONNEMENT_EXISTANT') {
      return res.status(409).json({ error: err.message });
    }
    console.error('❌ POST /demarrer-essai:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// ─────────────────────────────────────────────────────────────
// FONCTION RÉUTILISABLE — Générer un lien de paiement Stripe Checkout
// pour un gestionnaire donné. Utilisée par la route ci-dessous ET
// par routes/authStudio.js quand un compte 'expire' tente de se
// connecter (aucun token émis dans ce cas — juste le lien Stripe).
// ─────────────────────────────────────────────────────────────
async function genererLienPaiementPourGestionnaire(gestionnaireId) {
  const gRes = await pool.query(`SELECT * FROM gestionnaires WHERE id = $1`, [gestionnaireId]);
  if (!gRes.rows.length) {
    const err = new Error('Gestionnaire introuvable.');
    err.code = 'GESTIONNAIRE_INTROUVABLE';
    throw err;
  }
  const gestionnaire = gRes.rows[0];

  // Inclut volontairement 'expire' : un compte suspendu doit pouvoir relancer son paiement pour redevenir actif.
  // Seul 'a_supprimer' (ancien système de suppression) est exclu.
  const aboRes = await pool.query(
    `SELECT * FROM abonnements_studio WHERE gestionnaire_id = $1 AND statut != 'a_supprimer'
     ORDER BY created_at DESC LIMIT 1`,
    [gestionnaireId]
  );
  if (!aboRes.rows.length) {
    const err = new Error('Aucun abonnement trouvé.');
    err.code = 'ABONNEMENT_INTROUVABLE';
    throw err;
  }
  const abo = aboRes.rows[0];

  // Le montant vient de calculerAbonnement (forfait/palier du template, add-ons, rabais, gratuité, taxes)
  const calcul = await calculerAbonnement(gestionnaireId);
  if (calcul.sans_abonnement) {
    const err = new Error('Votre type de site n\'a pas d\'abonnement mensuel.');
    err.code = 'SANS_ABONNEMENT';
    throw err;
  }
  if (calcul.gratuite || (calcul.total_ht <= 0 && !calcul.avertissements.length)) {
    const err = new Error('Aucun paiement requis : votre abonnement est gratuit.');
    err.code = 'GRATUIT';
    throw err;
  }
  if (calcul.total_ht <= 0) {
    const err = new Error('Montant de l\'abonnement est 0 — aucun plan payant sélectionné.');
    err.code = 'MONTANT_NUL';
    throw err;
  }

  const customerId = await getOrCreateCustomer(gestionnaire, abo);
  const priceId    = await creerPrixStripe(abo, calcul.total_ttc);

  // Essai en cours (plus de 2 jours) : la carte est enregistrée maintenant, le premier prélèvement se fait à la fin de l'essai
  const subscriptionData = {
    metadata: { gestionnaire_id: String(gestionnaireId), abonnement_id: String(abo.id), evend_studio: 'true' },
  };
  if (abo.statut === 'essai' && abo.essai_fin && new Date(abo.essai_fin).getTime() > Date.now() + 49 * 3600 * 1000) {
    subscriptionData.trial_end = Math.floor(new Date(abo.essai_fin).getTime() / 1000);
  }

  const session = await stripe.checkout.sessions.create({
    customer:     customerId,
    mode:         'subscription',
    line_items:   [{ price: priceId, quantity: 1 }],
    success_url:  `${FRONTEND_URL}/dashboard?abo=succes&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url:   `${FRONTEND_URL}/dashboard?abo=annule`,
    locale:       'fr',
    metadata: {
      gestionnaire_id: String(gestionnaireId),
      abonnement_id:   String(abo.id),
      evend_studio:    'true',
    },
    subscription_data: subscriptionData,
  });

  return session.url;
}

// ─────────────────────────────────────────────────────────────
// POST /api/abonnements-studio/configurer-paiement
// Lance le Checkout Stripe pour configurer la carte et démarrer
// l'abonnement payant (appelé à la fin de la période d'essai ou
// quand le gestionnaire clique "Activer mon abonnement").
// ─────────────────────────────────────────────────────────────
router.post('/configurer-paiement', authenticateToken, async (req, res) => {
  try {
    const url = await genererLienPaiementPourGestionnaire(req.user.id);
    res.json({ url });
  } catch (err) {
    if (['GESTIONNAIRE_INTROUVABLE', 'ABONNEMENT_INTROUVABLE'].includes(err.code)) {
      return res.status(404).json({ error: err.message });
    }
    if (['MONTANT_NUL', 'GRATUIT', 'SANS_ABONNEMENT'].includes(err.code)) {
      return res.status(400).json({ error: err.message, code: err.code });
    }
    console.error('❌ POST /configurer-paiement:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// ─────────────────────────────────────────────────────────────
// POST /api/abonnements-studio/options/:code/activer
// Active une option et met à jour le subscription Stripe
// ─────────────────────────────────────────────────────────────
router.post('/options/:code/activer', authenticateToken, async (req, res) => {
  try {
    const gestionnaireId = req.user.id;
    const { code } = req.params;

    const optionRes = await pool.query(
      `SELECT * FROM options_studio WHERE code = $1 AND actif = TRUE`, [code]
    );
    if (!optionRes.rows.length) return res.status(404).json({ error: 'Option introuvable.' });
    const option = optionRes.rows[0];

    const aboRes = await pool.query(
      `SELECT * FROM abonnements_studio WHERE gestionnaire_id = $1 AND statut NOT IN ('expire','a_supprimer') LIMIT 1`,
      [gestionnaireId]
    );
    if (!aboRes.rows.length) return res.status(404).json({ error: 'Aucun abonnement actif.' });
    const abo = aboRes.rows[0];

    // Vérifier si déjà activée
    const existante = await pool.query(
      `SELECT id FROM abonnements_lignes WHERE abonnement_id = $1 AND code = $2 AND actif = TRUE`,
      [abo.id, code]
    );
    if (existante.rows.length) return res.status(409).json({ error: 'Option déjà activée.' });

    // Ajouter la ligne
    await pool.query(
      `INSERT INTO abonnements_lignes (abonnement_id, type, reference_id, code, nom, prix_ht)
       VALUES ($1, 'option', $2, $3, $4, $5)`,
      [abo.id, option.id, option.code, option.nom, option.prix_ht]
    );

    // Si l'abonnement est actif, mettre à jour le Price Stripe
    if (abo.statut === 'actif' && (abo.stripe_subscription_id || abo.paypal_en_service)) {
      await synchroniserPrixStripe(gestionnaireId);   // montant final recalculé, sans prorata (délègue à PayPal si le gestionnaire paie par PayPal)
    }

    res.json({ success: true });
  } catch (err) {
    console.error('❌ POST /options/:code/activer:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// ─────────────────────────────────────────────────────────────
// DELETE /api/abonnements-studio/options/:code
// Désactive une option (effet au prochain cycle)
// ─────────────────────────────────────────────────────────────
router.delete('/options/:code', authenticateToken, async (req, res) => {
  try {
    const gestionnaireId = req.user.id;
    const { code } = req.params;

    const aboRes = await pool.query(
      `SELECT * FROM abonnements_studio WHERE gestionnaire_id = $1 AND statut NOT IN ('expire','a_supprimer') LIMIT 1`,
      [gestionnaireId]
    );
    if (!aboRes.rows.length) return res.status(404).json({ error: 'Aucun abonnement actif.' });
    const abo = aboRes.rows[0];

    await pool.query(
      `UPDATE abonnements_lignes SET actif = FALSE WHERE abonnement_id = $1 AND code = $2`,
      [abo.id, code]
    );

    // Mettre à jour Stripe si abonnement actif
    if (abo.statut === 'actif' && (abo.stripe_subscription_id || abo.paypal_en_service)) {
      await synchroniserPrixStripe(gestionnaireId);
    }

    res.json({ success: true });
  } catch (err) {
    console.error('❌ DELETE /options/:code:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// ─────────────────────────────────────────────────────────────
// POST /api/abonnements-studio/annuler
// Annule l'abonnement : le site reste actif jusqu'à la fin de la période déjà payée (periode_fin),
// puis le cron quotidien le suspend. Réactivable en tout temps (POST /reactiver).
// ─────────────────────────────────────────────────────────────
router.post('/annuler', authenticateToken, async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'gestionnaire') return res.status(403).json({ error: 'Accès réservé aux gestionnaires.' });
    const gestionnaireId = req.user.id;

    const aboRes = await pool.query(
      `SELECT * FROM abonnements_studio WHERE gestionnaire_id = $1 AND statut = 'actif'
       ORDER BY created_at DESC LIMIT 1`,
      [gestionnaireId]
    );
    if (!aboRes.rows.length) return res.status(404).json({ error: 'Aucun abonnement actif à annuler.' });
    const abo = aboRes.rows[0];

    // Annuler chez Stripe à la fin de la période en cours (cancel_at_period_end)
    if (abo.stripe_subscription_id) {
      await stripe.subscriptions.update(abo.stripe_subscription_id, { cancel_at_period_end: true });
    }
    // PayPal : les prélèvements s'arrêtent tout de suite ; le site reste actif jusqu'à periode_fin (déjà payée), comme avec Stripe
    if (abo.paypal_en_service) await paypal.annuler(abo, 'Annulation demandée par le gestionnaire');

    // Sans période payée (abonnement gratuit, sans carte) : la fin est immédiate
    const maj = await pool.query(
      `UPDATE abonnements_studio SET statut = 'annule', periode_fin = COALESCE(periode_fin, NOW()), updated_at = NOW()
       WHERE id = $1 RETURNING periode_fin`,
      [abo.id]
    );
    await pool.query(`UPDATE gestionnaires SET statut_abo = 'annule' WHERE id = $1`, [gestionnaireId]);

    const fin = maj.rows[0].periode_fin;
    const finTexte = dateLongue(fin);
    await courrielAbo(gestionnaireId, 77, { date_fin_acces: finTexte });
    res.json({ success: true, fin_acces: fin, message: `Abonnement annulé. Votre site reste actif jusqu'au ${finTexte}.` });
  } catch (err) {
    console.error('❌ POST /annuler:', err.message);
    res.status(500).json({ error: 'Erreur serveur.' });
  }
});

// ─────────────────────────────────────────────────────────────
// GET /api/abonnements-studio/mon-etat
// État unique pour la bannière du tableau de bord et les pages « Mon plan » : tout vient de la base et de calculerAbonnement.
//   etat : 'aucun' | 'sans_abonnement' | 'essai' | 'actif' | 'gratuit' | 'grace' | 'annule' | 'impaye' | 'expire'
// ─────────────────────────────────────────────────────────────
const JOUR_MS = 24 * 60 * 60 * 1000;
const JOURS_AVANT_SUPPR = 90;   // même valeur que le cron quotidien
const joursVers = (d) => (d ? Math.ceil((new Date(d).getTime() - Date.now()) / JOUR_MS) : null);

router.get('/mon-etat', authenticateToken, async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'gestionnaire') return res.status(403).json({ error: 'Accès réservé aux gestionnaires.' });
    const gid = req.user.id;

    const aboRes = await pool.query(
      `SELECT * FROM abonnements_studio WHERE gestionnaire_id = $1 ORDER BY created_at DESC, id DESC LIMIT 1`, [gid]);
    const abo = aboRes.rows[0] || null;
    const calcul = await calculerAbonnement(gid);
    const aPaypal = !!(abo && abo.paypal_en_service);
    const aCarte = !!(abo && abo.stripe_subscription_id) || aPaypal;   // moyen de paiement en service (carte Stripe OU PayPal)
    let paypalDisponible = false;
    try { paypalDisponible = await paypalConfig.disponible(); } catch (e) { /* PayPal non configuré */ }

    let etat;
    if (calcul.sans_abonnement) etat = 'sans_abonnement';
    else if (!abo) etat = 'aucun';
    else if (abo.statut === 'expire' || abo.statut === 'a_supprimer') etat = 'expire';
    else if (abo.statut === 'annule') etat = 'annule';
    else if (abo.statut === 'impaye') etat = 'impaye';
    else if (abo.grace_fin && !aCarte) etat = 'grace';
    else if (abo.statut === 'essai') etat = 'essai';
    else etat = calcul.gratuite ? 'gratuit' : 'actif';

    const suppressionPrevue = abo && abo.suspendu_le ? new Date(new Date(abo.suspendu_le).getTime() + JOURS_AVANT_SUPPR * JOUR_MS) : null;

    res.json({
      success: true,
      etat,
      a_carte: aCarte,
      moyen_paiement: aPaypal ? 'paypal' : (abo && abo.stripe_subscription_id ? 'stripe' : null),
      paypal_courriel: aPaypal ? abo.paypal_courriel_payeur || null : null,
      paypal_attente: aPaypal && abo.paypal_montant_attente !== null && abo.paypal_montant_attente !== undefined ? { montant: Number(abo.paypal_montant_attente) } : null,
      paypal_disponible: paypalDisponible,
      // Le gestionnaire peut choisir carte ou PayPal quand aucun moyen n'est en service (ou que le compte est suspendu)
      choix_moyen: paypalDisponible && etat !== 'impaye' && (etat === 'expire' || !aCarte),
      essai_fin: abo ? abo.essai_fin : null,
      jours_essai_restants: abo && abo.statut === 'essai' ? Math.max(0, joursVers(abo.essai_fin) || 0) : null,
      grace_fin: abo ? abo.grace_fin : null,
      jours_grace_restants: abo && abo.grace_fin ? Math.max(0, joursVers(abo.grace_fin) || 0) : null,
      fin_acces: etat === 'annule' && abo ? abo.periode_fin : null,
      prochain_renouvellement: (etat === 'actif' || etat === 'gratuit') && abo ? abo.periode_fin : null,
      suspendu_le: abo ? abo.suspendu_le : null,
      suppression_prevue: etat === 'expire' ? suppressionPrevue : null,
      peut_etre_supprime: etat === 'expire' && abo ? (!abo.stripe_subscription_id && !(abo.paypal_subscription_id && abo.paypal_statut !== 'APPROVAL_PENDING')) : false,
      gratuite: calcul.gratuite || null,
      famille: calcul.famille,
      template_id: calcul.template_id,
      lignes: calcul.lignes,
      sous_total_ht: calcul.sous_total_ht,
      rabais: calcul.rabais || null,
      total_ht: calcul.total_ht,
      taxes: calcul.taxes,
      total_ttc: calcul.total_ttc,
    });
  } catch (err) {
    console.error('❌ GET /mon-etat:', err.message);
    res.status(500).json({ error: 'Erreur serveur.' });
  }
});

// ─────────────────────────────────────────────────────────────
// POST /api/abonnements-studio/reactiver
// Bouton « Réactiver » de la bannière :
//   • annulé, période encore payée  → on retire l'annulation chez Stripe (aucun paiement, mode 'reprise')
//   • annulé (période finie) ou suspendu → Stripe Checkout (mode 'paiement', { url })
//   • paiement échoué → portail Stripe pour changer la carte (mode 'portail', { url })
//   • abonnement gratuit → réactivé tout de suite, sans carte (mode 'gratuit')
// ─────────────────────────────────────────────────────────────
router.post('/reactiver', authenticateToken, async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'gestionnaire') return res.status(403).json({ error: 'Accès réservé aux gestionnaires.' });
    const gid = req.user.id;

    const aboRes = await pool.query(
      `SELECT * FROM abonnements_studio WHERE gestionnaire_id = $1 AND statut != 'a_supprimer' ORDER BY created_at DESC, id DESC LIMIT 1`, [gid]);
    if (!aboRes.rows.length) return res.status(404).json({ error: 'Aucun abonnement trouvé.' });
    const abo = aboRes.rows[0];

    // 0) PayPal : choisi par le gestionnaire (moyen = 'paypal'), ou déjà son moyen habituel (jamais de carte Stripe)
    const moyen = req.body && req.body.moyen === 'paypal' ? 'paypal' : null;
    if (moyen === 'paypal' || (!req.body?.moyen && abo.paypal_subscription_id && abo.paypal_statut !== 'APPROVAL_PENDING' && !abo.stripe_customer_id)) {
      try {
        if (abo.statut === 'impaye' && abo.paypal_en_service) {
          // Paiement PayPal refusé : le gestionnaire change son moyen de paiement dans son compte PayPal (paiements automatiques)
          const sandbox = (await paypalConfig.lire()).sandbox;
          return res.json({ success: true, mode: 'paypal_gerer', url: sandbox ? 'https://www.sandbox.paypal.com/myaccount/autopay/' : 'https://www.paypal.com/myaccount/autopay/' });
        }
        if (abo.statut === 'actif' && abo.paypal_en_service) return res.status(400).json({ error: 'Rien à réactiver : votre abonnement est déjà en règle.' });
        // Annulé avec une période déjà payée : le premier prélèvement n'a lieu qu'à la fin de cette période
        const debutLe = abo.statut === 'annule' && abo.periode_fin && new Date(abo.periode_fin).getTime() > Date.now() ? abo.periode_fin : undefined;
        const r = await paypal.demarrer(gid, { debutLe });
        return res.json({ success: true, mode: 'paiement', url: r.url });
      } catch (e) {
        if (e.code === 'GRATUIT') { /* abonnement gratuit : on continue avec le chemin normal ci-dessous */ }
        else if (['MONTANT_NUL', 'SANS_ABONNEMENT', 'PAYPAL_INDISPONIBLE', 'DEJA_ACTIF'].includes(e.code)) return res.status(e.code === 'DEJA_ACTIF' ? 409 : 400).json({ error: e.message, code: e.code });
        else { console.error('❌ POST /reactiver (PayPal):', e.message); return res.status(500).json({ error: 'Le paiement par PayPal est momentanément indisponible. Réessayez dans un moment.' }); }
      }
    }

    // 1) Annulation en attente et période encore payée : on la retire
    if (abo.statut === 'annule' && abo.stripe_subscription_id && abo.periode_fin && new Date(abo.periode_fin).getTime() > Date.now()) {
      let repris = false;
      try {
        await stripe.subscriptions.update(abo.stripe_subscription_id, { cancel_at_period_end: false });
        repris = true;
      } catch (e) {
        if (!(e && (e.code === 'resource_missing' || /canceled/i.test(String(e.message))))) throw e;   // abonnement Stripe déjà terminé : on repart par le paiement
      }
      if (repris) {
        await pool.query(`UPDATE abonnements_studio SET statut = 'actif', updated_at = NOW() WHERE id = $1`, [abo.id]);
        await pool.query(`UPDATE gestionnaires SET statut_abo = 'actif' WHERE id = $1`, [gid]);
        try { await synchroniserPrixStripe(gid); } catch (e) { console.error('⚠️ /reactiver sync prix :', e.message); }
        await courrielAbo(gid, 78, { detail: abo.periode_fin ? `Votre site reste en ligne et l'abonnement se renouvellera normalement le ${dateLongue(abo.periode_fin)}.` : "Votre site reste en ligne et l'abonnement se renouvellera normalement." });
        return res.json({ success: true, mode: 'reprise', message: 'Votre abonnement est réactivé : il se renouvellera normalement.' });
      }
    }

    // 2) Paiement échoué : on change la carte
    if (abo.statut === 'impaye') {
      if (!abo.stripe_customer_id) return res.status(404).json({ error: 'Aucune carte configurée pour le moment.' });
      const portail = await stripe.billingPortal.sessions.create({ customer: abo.stripe_customer_id, return_url: `${FRONTEND_URL}/dashboard` });
      return res.json({ success: true, mode: 'portail', url: portail.url });
    }

    // 3) Annulé (période finie) ou suspendu : nouveau paiement
    if (abo.statut === 'annule' || abo.statut === 'expire') {
      try {
        const url = await genererLienPaiementPourGestionnaire(gid);
        return res.json({ success: true, mode: 'paiement', url });
      } catch (err) {
        if (err.code !== 'GRATUIT') throw err;
        // Abonnement gratuit : réactivé sans carte
        await pool.query(
          `UPDATE abonnements_studio SET statut = 'actif', suspendu_le = NULL, grace_fin = NULL, stripe_subscription_id = NULL,
                  rappel_grace_envoye = FALSE, rappel_suppression_90j_envoye = FALSE, updated_at = NOW() WHERE id = $1`, [abo.id]);
        await pool.query(`UPDATE gestionnaires SET statut_abo = 'actif' WHERE id = $1`, [gid]);
        await courrielAbo(gid, 78, { detail: 'Votre abonnement est gratuit : aucun paiement n\'est demandé.' });
        return res.json({ success: true, mode: 'gratuit', message: 'Votre abonnement est réactivé.' });
      }
    }

    return res.status(400).json({ error: 'Rien à réactiver : votre abonnement est déjà en règle.' });
  } catch (err) {
    if (['MONTANT_NUL', 'SANS_ABONNEMENT'].includes(err.code)) return res.status(400).json({ error: err.message, code: err.code });
    console.error('❌ POST /reactiver:', err.message);
    res.status(500).json({ error: 'Erreur serveur.' });
  }
});

// ─────────────────────────────────────────────────────────────
// POST /api/abonnements-studio/portail
// Redirige vers le portail Stripe (gestion carte, factures)
// ─────────────────────────────────────────────────────────────
router.post('/portail', authenticateToken, async (req, res) => {
  try {
    const gestionnaireId = req.user.id;

    const aboRes = await pool.query(
      `SELECT stripe_customer_id FROM abonnements_studio WHERE gestionnaire_id = $1 AND stripe_customer_id IS NOT NULL LIMIT 1`,
      [gestionnaireId]
    );
    if (!aboRes.rows.length || !aboRes.rows[0].stripe_customer_id) {
      return res.status(404).json({ error: 'Aucune carte configurée pour le moment.' });
    }

    const session = await stripe.billingPortal.sessions.create({
      customer:   aboRes.rows[0].stripe_customer_id,
      return_url: `${FRONTEND_URL}/dashboard`,
    });

    res.json({ url: session.url });
  } catch (err) {
    console.error('❌ POST /portail:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// ─────────────────────────────────────────────────────────────
// GET /api/abonnements-studio/mes-factures
// Historique des factures d'abonnement PAYÉES du gestionnaire connecté
// (les paiements refusés n'ont pas de numéro de facture : ils n'apparaissent pas)
// ─────────────────────────────────────────────────────────────
router.get('/mes-factures', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, numero_facture, statut, montant_ht, tps, tvq, montant_total,
              periode_debut, periode_fin, created_at,
              to_char(created_at AT TIME ZONE 'America/Toronto', 'YYYY-MM-DD') AS date_emission,
              to_char(periode_debut AT TIME ZONE 'America/Toronto', 'YYYY-MM-DD') AS debut,
              to_char(periode_fin AT TIME ZONE 'America/Toronto', 'YYYY-MM-DD') AS fin,
              COALESCE(rabais_ht, 0) AS rabais_ht, rabais_description
       FROM abonnements_paiements
       WHERE gestionnaire_id = $1 AND numero_facture IS NOT NULL
       ORDER BY created_at DESC, id DESC`,
      [req.user.id]
    );
    res.json({ factures: result.rows });
  } catch (err) {
    console.error('❌ GET /mes-factures:', err.message);
    res.status(500).json({ error: 'Impossible de charger vos factures.' });
  }
});

// ─────────────────────────────────────────────────────────────
// GET /api/abonnements-studio/factures/:id/document[?imprimer=1]
// La facture, prête à afficher (page HTML) avec le modèle de l'admin.
// Un gestionnaire ne voit que SES factures.
// ─────────────────────────────────────────────────────────────
router.get('/factures/:id/document', authenticateToken, async (req, res) => {
  try {
    const { rendreFactureHtml, chargerFacture } = require('../services/facture_abonnement');
    const id = parseInt(req.params.id, 10);
    if (!Number.isInteger(id)) return res.status(400).send('Facture invalide.');
    const f = await chargerFacture(id, req.user.id, req.user.role === 'admin');
    if (!f || !f.numero_facture) return res.status(404).send('Facture introuvable.');
    const html = await rendreFactureHtml(f, { imprimer: req.query.imprimer === '1' });
    res.set('Content-Type', 'text/html; charset=utf-8');
    if (!html) {
      console.error('⚠️  Facture d\'abonnement demandée mais le modèle « abonnement_gestionnaire » n\'est pas sauvegardé (Admin → Modèles de documents).');
      const msg = req.user.role === 'admin'
        ? 'Modèle non configuré. Allez dans Admin → Modèles de documents → « Facture abonnement » et cliquez sur Sauvegarder.'
        : 'Cette facture n\'est pas disponible pour le moment. Réessayez plus tard ou contactez le support.';
      return res.status(503).send(`<div style="padding:40px;font-family:sans-serif;text-align:center"><h2>⚠️ Facture indisponible</h2><p>${msg}</p></div>`);
    }
    res.set('Cache-Control', 'no-store');
    res.send(html);
  } catch (err) {
    console.error('❌ GET /factures/:id/document:', err.message);
    res.status(500).send('Impossible d\'afficher la facture.');
  }
});

// ─────────────────────────────────────────────────────────────
// GET /api/abonnements-studio/factures/:id  — détail en JSON
// ─────────────────────────────────────────────────────────────
router.get('/factures/:id', authenticateToken, async (req, res) => {
  try {
    const { chargerFacture } = require('../services/facture_abonnement');
    const id = parseInt(req.params.id, 10);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'Facture invalide.' });
    const f = await chargerFacture(id, req.user.id, req.user.role === 'admin');
    if (!f) return res.status(404).json({ error: 'Facture non trouvée.' });
    res.json({
      id: f.id, numero_facture: f.numero_facture, statut: f.statut, date_emission: f.date_emission_fr,
      periode_debut: f.periode_debut_fr, periode_fin: f.periode_fin_fr,
      lignes: f.detail_lignes || [], sous_total_ht: f.sous_total_ht, rabais_ht: f.rabais_ht, rabais_description: f.rabais_description,
      montant_ht: f.montant_ht, tps: f.tps, tvq: f.tvq, montant_total: f.montant_total,
    });
  } catch (err) {
    console.error('❌ GET /factures/:id:', err.message);
    res.status(500).json({ error: 'Impossible de charger la facture.' });
  }
});

module.exports = router;
module.exports.demarrerEssaiPourGestionnaire = demarrerEssaiPourGestionnaire;
module.exports.genererLienPaiementPourGestionnaire = genererLienPaiementPourGestionnaire;