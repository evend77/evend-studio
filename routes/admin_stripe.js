// CHEMIN : routes/admin_stripe.js
// e-Vend Studio — Configuration Stripe côté admin (Alexandre), compte plateforme
// SÉPARÉ de celui du marketplace e-Vend original. Gère la relation
// Studio ↔ gestionnaire uniquement (comptes Connect Standard, 0% commission).
//
// SÉCURITÉ DES IDENTIFIANTS
//  - Les 8 champs secrets sont chiffrés en BD (AES-256-GCM, src/utils/chiffrement).
//  - Le navigateur ne reçoit JAMAIS un secret en clair : il reçoit une version
//    masquée (••••1234). Quand le formulaire renvoie cette version masquée,
//    la valeur déjà enregistrée est conservée telle quelle.
//  - La table est créée automatiquement au démarrage si elle n'existe pas.
//  - Toute valeur encore en clair dans la table est chiffrée au démarrage
//    (migration automatique, sans danger si relancée).

const express = require('express');
const router  = express.Router();
const pool    = require('../db');
const { authenticateToken, isAdmin } = require('../middleware/auth');
const { chiffrer, dechiffrer } = require('../src/utils/chiffrement');

// Les 8 champs secrets — chiffrés en BD.
const CHAMPS_SENSIBLES = [
  'dev_secret_key', 'prod_secret_key',
  'dev_webhook_secret', 'prod_webhook_secret',
  'dev_connect_webhook_secret', 'prod_connect_webhook_secret',
  'dev_memb_webhook_secret', 'prod_memb_webhook_secret',
];

const FORMAT_CHIFFRE = /^[0-9a-f]{24}:[0-9a-f]{32}:[0-9a-f]+$/;
const MASQUE = '••••';

// ─── Création / migration de la table ──────────────────────────────────────
const prete = (async () => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS configuration_stripe_admin (
      id INTEGER PRIMARY KEY,
      sandbox BOOLEAN DEFAULT TRUE,
      dev_publish_key TEXT,
      dev_secret_key TEXT,
      dev_client_id TEXT,
      dev_webhook_secret TEXT,
      dev_connect_webhook_secret TEXT,
      dev_memb_webhook_secret TEXT,
      prod_publish_key TEXT,
      prod_secret_key TEXT,
      prod_client_id TEXT,
      prod_webhook_secret TEXT,
      prod_connect_webhook_secret TEXT,
      prod_memb_webhook_secret TEXT,
      account_type TEXT DEFAULT 'STANDARD',
      connect_flow TEXT DEFAULT 'Connect via API',
      full_service BOOLEAN DEFAULT TRUE,
      cross_border BOOLEAN DEFAULT FALSE,
      debit_negative BOOLEAN DEFAULT TRUE,
      payout_time BOOLEAN DEFAULT FALSE,
      controller_losses TEXT,
      controller_fees_payer TEXT,
      controller_dashboard TEXT,
      controller_requirements TEXT,
      updated_at TIMESTAMP DEFAULT NOW()
    )`);
  // Si la table existait déjà avec moins de colonnes, on ajoute celles qui manquent.
  const ajouts = [
    ['sandbox', 'BOOLEAN DEFAULT TRUE'],
    ['dev_publish_key', 'TEXT'], ['dev_secret_key', 'TEXT'], ['dev_client_id', 'TEXT'],
    ['dev_webhook_secret', 'TEXT'], ['dev_connect_webhook_secret', 'TEXT'], ['dev_memb_webhook_secret', 'TEXT'],
    ['prod_publish_key', 'TEXT'], ['prod_secret_key', 'TEXT'], ['prod_client_id', 'TEXT'],
    ['prod_webhook_secret', 'TEXT'], ['prod_connect_webhook_secret', 'TEXT'], ['prod_memb_webhook_secret', 'TEXT'],
    ['account_type', "TEXT DEFAULT 'STANDARD'"], ['connect_flow', "TEXT DEFAULT 'Connect via API'"],
    ['full_service', 'BOOLEAN DEFAULT TRUE'], ['cross_border', 'BOOLEAN DEFAULT FALSE'],
    ['debit_negative', 'BOOLEAN DEFAULT TRUE'], ['payout_time', 'BOOLEAN DEFAULT FALSE'],
    ['controller_losses', 'TEXT'], ['controller_fees_payer', 'TEXT'],
    ['controller_dashboard', 'TEXT'], ['controller_requirements', 'TEXT'],
    ['updated_at', 'TIMESTAMP DEFAULT NOW()'],
  ];
  for (const [col, type] of ajouts) {
    await pool.query(`ALTER TABLE configuration_stripe_admin ADD COLUMN IF NOT EXISTS ${col} ${type}`);
  }
  // Migration : chiffrer ce qui serait encore en clair.
  const { rows } = await pool.query('SELECT * FROM configuration_stripe_admin WHERE id = 1');
  if (rows[0]) {
    for (const champ of CHAMPS_SENSIBLES) {
      const v = rows[0][champ];
      if (v && !FORMAT_CHIFFRE.test(v)) {
        await pool.query(`UPDATE configuration_stripe_admin SET ${champ} = $1 WHERE id = 1`, [chiffrer(v)]);
        console.log(`🔐 configuration_stripe_admin.${champ} : valeur en clair chiffrée.`);
      }
    }
  }
})().catch(err => { console.error('❌ configuration_stripe_admin (init):', err.message); });

// ─── Utilitaires ───────────────────────────────────────────────────────────
function masquer(valeurChiffree) {
  const clair = dechiffrer(valeurChiffree);
  if (!clair) return '';
  return MASQUE + clair.slice(-4);
}

// Version envoyée au navigateur : secrets masqués, jamais en clair.
function configPourNavigateur(config) {
  const copie = { ...config };
  for (const champ of CHAMPS_SENSIBLES) copie[champ] = masquer(copie[champ]);
  return copie;
}

// Une valeur est « à enregistrer » seulement si elle est non vide et n'est pas
// la version masquée renvoyée par le formulaire.
function nouvelleValeur(v) {
  if (v === undefined || v === null) return undefined;
  const s = String(v).trim();
  if (!s || s.startsWith(MASQUE)) return undefined;
  return chiffrer(s);
}

function getStripe(sandbox, configChiffree) {
  const { Stripe } = require('stripe');
  const cle = sandbox ? dechiffrer(configChiffree.dev_secret_key) : dechiffrer(configChiffree.prod_secret_key);
  return Stripe(cle || process.env.STRIPE_SECRET_KEY_STUDIO);
}

async function lireConfig() {
  await prete;
  let result = await pool.query('SELECT * FROM configuration_stripe_admin WHERE id = 1');
  if (!result.rows.length) {
    result = await pool.query('INSERT INTO configuration_stripe_admin (id) VALUES (1) RETURNING *');
  }
  return result.rows[0];
}

// GET /api/admin/stripe — charger la configuration (secrets masqués)
router.get('/', authenticateToken, isAdmin, async (req, res) => {
  try {
    res.json(configPourNavigateur(await lireConfig()));
  } catch (err) {
    console.error('GET /api/admin/stripe', err);
    res.status(500).json({ error: err.message });
  }
});

// POST /api/admin/stripe — sauvegarder la configuration (chiffre les secrets)
router.post('/', authenticateToken, isAdmin, async (req, res) => {
  try {
    await lireConfig();
    const c = req.body || {};

    // Pour les secrets : undefined → COALESCE garde l'ancienne valeur chiffrée.
    const s = {};
    for (const champ of CHAMPS_SENSIBLES) s[champ] = nouvelleValeur(c[champ]);

    const result = await pool.query(
      `UPDATE configuration_stripe_admin SET
         sandbox = COALESCE($1, sandbox),
         dev_publish_key = COALESCE($2, dev_publish_key),
         dev_secret_key = COALESCE($3, dev_secret_key),
         dev_client_id = COALESCE($4, dev_client_id),
         dev_webhook_secret = COALESCE($5, dev_webhook_secret),
         dev_connect_webhook_secret = COALESCE($6, dev_connect_webhook_secret),
         prod_publish_key = COALESCE($7, prod_publish_key),
         prod_secret_key = COALESCE($8, prod_secret_key),
         prod_client_id = COALESCE($9, prod_client_id),
         prod_webhook_secret = COALESCE($10, prod_webhook_secret),
         prod_connect_webhook_secret = COALESCE($11, prod_connect_webhook_secret),
         account_type = COALESCE($12, account_type),
         connect_flow = COALESCE($13, connect_flow),
         full_service = COALESCE($14, full_service),
         cross_border = COALESCE($15, cross_border),
         debit_negative = COALESCE($16, debit_negative),
         payout_time = COALESCE($17, payout_time),
         controller_losses = COALESCE($18, controller_losses),
         controller_fees_payer = COALESCE($19, controller_fees_payer),
         controller_dashboard = COALESCE($20, controller_dashboard),
         controller_requirements = COALESCE($21, controller_requirements),
         dev_memb_webhook_secret = COALESCE($22, dev_memb_webhook_secret),
         prod_memb_webhook_secret = COALESCE($23, prod_memb_webhook_secret),
         updated_at = NOW()
       WHERE id = 1
       RETURNING *`,
      [c.sandbox, c.dev_publish_key, s.dev_secret_key, c.dev_client_id, s.dev_webhook_secret, s.dev_connect_webhook_secret,
       c.prod_publish_key, s.prod_secret_key, c.prod_client_id, s.prod_webhook_secret, s.prod_connect_webhook_secret,
       c.account_type, c.connect_flow, c.full_service, c.cross_border, c.debit_negative, c.payout_time,
       c.controller_losses, c.controller_fees_payer, c.controller_dashboard, c.controller_requirements,
       s.dev_memb_webhook_secret, s.prod_memb_webhook_secret]
    );
    res.json(configPourNavigateur(result.rows[0]));
  } catch (err) {
    console.error('POST /api/admin/stripe', err);
    res.status(500).json({ error: err.message });
  }
});

// GET /api/admin/stripe/vendeurs — gestionnaires ayant connecté Stripe et/ou PayPal
router.get('/vendeurs', authenticateToken, isAdmin, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT g.id as gestionnaire_id, g.nom as gestionnaire_nom, g.email as gestionnaire_email,
              o.stripe_account_id, o.stripe_verifie,
              o.paypal_actif, o.paypal_email, o.paypal_client_id
       FROM options_gestionnaire o
       JOIN gestionnaires g ON g.id = o.gestionnaire_id
       WHERE o.stripe_account_id IS NOT NULL OR o.paypal_actif = TRUE
       ORDER BY g.nom ASC`
    );
    const vendeurs = result.rows.map(r => ({
      ...r,
      stripe_account_status: r.stripe_verifie ? 'active' : 'pending',
    }));
    res.json(vendeurs);
  } catch (err) {
    console.error('GET /api/admin/stripe/vendeurs', err);
    res.status(500).json({ error: err.message });
  }
});

// POST /api/admin/stripe/webhook/register — crée l'endpoint webhook directement sur Stripe.
// Le signing secret est chiffré et enregistré ICI, côté serveur ; le navigateur
// n'en reçoit qu'une version masquée.
router.post('/webhook/register', authenticateToken, isAdmin, async (req, res) => {
  try {
    const { type } = req.body; // 'principal' | 'connect'
    const config = await lireConfig();
    const stripe = getStripe(config.sandbox, config);

    const baseUrl = process.env.BACKEND_URL || 'https://www.e-vendstudio.ca';
    const endpointUrl = `${baseUrl}/api/webhooks/paiements-connect`;

    const evenements = type === 'connect'
      ? ['account.updated', 'account.application.deauthorized', 'payout.paid', 'payout.failed']
      : ['payment_intent.succeeded', 'charge.refunded', 'charge.dispute.created', 'invoice.payment_succeeded', 'invoice.payment_failed', 'customer.subscription.deleted'];

    const webhook = await stripe.webhookEndpoints.create({
      url: endpointUrl,
      enabled_events: evenements,
      connect: type === 'connect', // true = écoute les événements sur les comptes connectés
    });

    const pre = config.sandbox ? 'dev' : 'prod';
    const secretChiffre = chiffrer(webhook.secret);
    if (type === 'connect') {
      await pool.query(
        `UPDATE configuration_stripe_admin
            SET ${pre}_connect_webhook_secret = $1, ${pre}_memb_webhook_secret = $1, updated_at = NOW()
          WHERE id = 1`, [secretChiffre]);
    } else {
      await pool.query(
        `UPDATE configuration_stripe_admin SET ${pre}_webhook_secret = $1, updated_at = NOW() WHERE id = 1`,
        [secretChiffre]);
    }

    res.json({
      webhook_id: webhook.id,
      signing_secret: MASQUE + String(webhook.secret).slice(-4),
      events: webhook.enabled_events,
    });
  } catch (err) {
    console.error('POST /api/admin/stripe/webhook/register', err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;