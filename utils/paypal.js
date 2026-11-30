// utils/paypal.js
// e-Vend Studio — PayPal du gestionnaire (réservations). Le Secret est chiffré, dans une table à part
// (reservation_paypal_secrets) pour ne jamais sortir avec les options publiques du gestionnaire.
// Le serveur crée, vérifie et encaisse les commandes : rien n'est cru sur parole venant du navigateur.
// Mode réel par défaut ; PAYPAL_SANDBOX=true pour des essais avec des identifiants « sandbox ».

const pool = require('../db');
const { dechiffrer } = require('../src/utils/chiffrement');

const base = () => (process.env.PAYPAL_SANDBOX === 'true' ? 'https://api-m.sandbox.paypal.com' : 'https://api-m.paypal.com');

async function obtenirJeton(clientId, secret) {
  const r = await fetch(`${base()}/v1/oauth2/token`, {
    method: 'POST',
    headers: { Authorization: `Basic ${Buffer.from(`${clientId}:${secret}`).toString('base64')}`, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: 'grant_type=client_credentials',
    signal: AbortSignal.timeout(15000),
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok || !d.access_token) throw new Error(`PayPal : identification refusée (${r.status})`);
  return d.access_token;
}

async function appelPaypal(identifiants, methode, chemin, corps, entetes = {}) {
  const jeton = await obtenirJeton(identifiants.clientId, identifiants.secret);
  const r = await fetch(`${base()}${chemin}`, {
    method: methode,
    headers: { Authorization: `Bearer ${jeton}`, 'Content-Type': 'application/json', ...entetes },
    body: corps === undefined ? undefined : JSON.stringify(corps),
    signal: AbortSignal.timeout(20000),
  });
  const data = await r.json().catch(() => ({}));
  return { ok: r.ok, status: r.status, data };
}

// Le Secret enregistré pour ce Client ID, ou null (aussi si la table n'existe pas encore)
async function chargerSecret(gestionnaireId, clientId) {
  try {
    const r = await pool.query('SELECT secret_chiffre FROM reservation_paypal_secrets WHERE gestionnaire_id = $1 AND client_id = $2', [gestionnaireId, clientId]);
    return r.rows[0] ? dechiffrer(r.rows[0].secret_chiffre) : null;
  } catch (err) {
    console.error('[paypal] lecture du secret :', err.message);
    return null;
  }
}

// PayPal prêt pour ce site : activé, courriel, Client ID et Secret. Sinon null.
async function paypalDuSite(siteId) {
  const r = await pool.query(
    `SELECT s.gestionnaire_id, o.paypal_actif, o.paypal_email, o.paypal_client_id
     FROM sites s JOIN options_gestionnaire o ON o.gestionnaire_id = s.gestionnaire_id
     WHERE s.id = $1`,
    [siteId]
  );
  const o = r.rows[0];
  if (!o || !o.paypal_actif || !o.paypal_email || !o.paypal_client_id) return null;
  const secret = await chargerSecret(o.gestionnaire_id, o.paypal_client_id);
  return secret ? { clientId: o.paypal_client_id, secret } : null;
}

module.exports = { obtenirJeton, appelPaypal, chargerSecret, paypalDuSite };