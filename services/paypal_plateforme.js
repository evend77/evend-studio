// CHEMIN : services/paypal_plateforme.js
// ============================================================
// e-Vend Studio — PayPal de la PLATEFORME (encaisser les abonnements des gestionnaires).
// À ne pas confondre avec utils/paypal.js (PayPal d'un gestionnaire, pour ses réservations).
// Les identifiants sont enregistrés par l'admin (Configuration PayPal) : le Secret est CHIFFRÉ et ne sort jamais vers le navigateur.
// Table autonome, créée au chargement : paypal_plateforme_config (une seule ligne, id = 1).
// ============================================================
'use strict';
const pool = require('../db');

const prete = pool.query(`CREATE TABLE IF NOT EXISTS paypal_plateforme_config (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  sandbox BOOLEAN NOT NULL DEFAULT TRUE,
  client_id TEXT,
  secret_chiffre TEXT,
  derniere_verif TIMESTAMPTZ,
  derniere_verif_ok BOOLEAN,
  derniere_verif_mode VARCHAR(12),
  derniere_verif_message TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
)`)
  .then(() => pool.query(`ALTER TABLE paypal_plateforme_config
      ADD COLUMN IF NOT EXISTS produit_id TEXT,
      ADD COLUMN IF NOT EXISTS plan_id TEXT,
      ADD COLUMN IF NOT EXISTS webhook_id TEXT,
      ADD COLUMN IF NOT EXISTS webhook_url TEXT`))
  .then(() => pool.query('INSERT INTO paypal_plateforme_config (id) VALUES (1) ON CONFLICT (id) DO NOTHING'))
  .catch((e) => { console.error('❌ Création paypal_plateforme_config :', e.message); });

const base = (sandbox) => (sandbox ? 'https://api-m.sandbox.paypal.com' : 'https://api-m.paypal.com');

// Chargé à l'usage : si le module de chiffrement manque, on le dit clairement au lieu de planter au démarrage
function chiffreur() {
  const m = require('../src/utils/chiffrement');
  if (typeof m.chiffrer !== 'function' || typeof m.dechiffrer !== 'function') {
    throw new Error('Module de chiffrement indisponible (chiffrer / dechiffrer).');
  }
  return m;
}

async function ligne() {
  await prete;
  const r = await pool.query('SELECT * FROM paypal_plateforme_config WHERE id = 1');
  return r.rows[0] || {};
}

// Vue envoyée à l'écran : JAMAIS le Secret
async function lire() {
  const l = await ligne();
  return {
    sandbox: l.sandbox !== false,
    client_id: l.client_id || '',
    secret_defini: Boolean(l.secret_chiffre),
    configure: Boolean(l.client_id && l.secret_chiffre),
    derniere_verif: l.derniere_verif || null,
    derniere_verif_ok: l.derniere_verif_ok === null || l.derniere_verif_ok === undefined ? null : l.derniere_verif_ok,
    derniere_verif_mode: l.derniere_verif_mode || null,
    derniere_verif_message: l.derniere_verif_message || null,
    plan_pret: Boolean(l.plan_id),
    webhook_defini: Boolean(l.webhook_id),
    webhook_url: l.webhook_url || null,
  };
}

// Identifiants enregistrés ET dernier test réussi (suffit pour préparer le webhook et le plan)
async function testee() {
  const l = await ligne();
  return Boolean(l.client_id && l.secret_chiffre && l.derniere_verif_ok === true);
}

// PayPal est offert aux gestionnaires seulement si tout est prêt : identifiants testés + webhook enregistré + plan créé
// (sans webhook, les renouvellements mensuels ne seraient pas enregistrés)
async function disponible() {
  const l = await ligne();
  return Boolean(l.client_id && l.secret_chiffre && l.derniere_verif_ok === true && l.webhook_id && l.plan_id);
}

// Produit / plan / webhook PayPal créés pour CET environnement (sandbox ou production) et ces identifiants
async function lireIds() {
  const l = await ligne();
  return { produit_id: l.produit_id || null, plan_id: l.plan_id || null, webhook_id: l.webhook_id || null, webhook_url: l.webhook_url || null };
}
async function ecrireIds(ids) {
  await prete;
  const cols = []; const vals = []; let i = 1;
  ['produit_id', 'plan_id', 'webhook_id', 'webhook_url'].forEach((k) => { if (ids[k] !== undefined) { cols.push(`${k} = $${i++}`); vals.push(ids[k]); } });
  if (!cols.length) return;
  await pool.query(`UPDATE paypal_plateforme_config SET ${cols.join(', ')}, updated_at = NOW() WHERE id = 1`, vals);
}

// Valide et enregistre. secret vide / absent = on garde l'ancien. Tout changement d'identifiants efface l'ancien résultat de test.
async function ecrire({ sandbox, client_id, secret }) {
  const l = await ligne();
  const cid = String(client_id === undefined || client_id === null ? '' : client_id).trim();
  if (cid && (cid.length < 10 || cid.length > 200 || /\s/.test(cid))) throw new Error('Client ID invalide : vérifie qu\'il est copié en entier, sans espace.');
  const sec = String(secret === undefined || secret === null ? '' : secret).trim();
  if (sec && (sec.length < 10 || sec.length > 400 || /\s/.test(sec))) throw new Error('Secret invalide : vérifie qu\'il est copié en entier, sans espace.');
  const sb = sandbox !== false;
  const nouveauSecret = sec ? chiffreur().chiffrer(sec) : l.secret_chiffre || null;
  const change = sb !== (l.sandbox !== false) || cid !== (l.client_id || '') || Boolean(sec);
  await pool.query(
    `UPDATE paypal_plateforme_config SET sandbox = $1, client_id = $2, secret_chiffre = $3, updated_at = NOW(),
       derniere_verif = CASE WHEN $4 THEN NULL ELSE derniere_verif END,
       derniere_verif_ok = CASE WHEN $4 THEN NULL ELSE derniere_verif_ok END,
       derniere_verif_mode = CASE WHEN $4 THEN NULL ELSE derniere_verif_mode END,
       derniere_verif_message = CASE WHEN $4 THEN NULL ELSE derniere_verif_message END,
       produit_id = CASE WHEN $4 THEN NULL ELSE produit_id END,
       plan_id = CASE WHEN $4 THEN NULL ELSE plan_id END,
       webhook_id = CASE WHEN $4 THEN NULL ELSE webhook_id END,
       webhook_url = CASE WHEN $4 THEN NULL ELSE webhook_url END
     WHERE id = 1`, [sb, cid || null, nouveauSecret, change]);
  jetons.clear();
  return lire();
}

async function identifiants() {
  const l = await ligne();
  if (!l.client_id || !l.secret_chiffre) return null;
  return { clientId: l.client_id, secret: chiffreur().dechiffrer(l.secret_chiffre), sandbox: l.sandbox !== false };
}

const jetons = new Map(); // « mode:clientId » → { jeton, expire }

async function jeton(id, forcer) {
  const cle = `${id.sandbox ? 'sb' : 'live'}:${id.clientId}`;
  const c = jetons.get(cle);
  if (!forcer && c && c.expire > Date.now()) return c.jeton;
  const r = await fetch(`${base(id.sandbox)}/v1/oauth2/token`, {
    method: 'POST',
    headers: { Authorization: `Basic ${Buffer.from(`${id.clientId}:${id.secret}`).toString('base64')}`, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: 'grant_type=client_credentials',
    signal: AbortSignal.timeout(15000),
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok || !d.access_token) { const e = new Error(`PayPal : identification refusée (${r.status})`); e.status = r.status; throw e; }
  jetons.set(cle, { jeton: d.access_token, expire: Date.now() + Math.max(60, (Number(d.expires_in) || 300) - 60) * 1000 });
  return d.access_token;
}

// Appel générique à l'API PayPal avec les identifiants de la plateforme (sert aux étapes suivantes)
async function appel(methode, chemin, corps, entetes) {
  const id = await identifiants();
  if (!id) throw new Error('PayPal de la plateforme non configuré.');
  const faire = async (forcer) => {
    const t = await jeton(id, forcer);
    const r = await fetch(`${base(id.sandbox)}${chemin}`, {
      method: methode,
      headers: { Authorization: `Bearer ${t}`, 'Content-Type': 'application/json', ...(entetes || {}) },
      body: corps === undefined ? undefined : JSON.stringify(corps),
      signal: AbortSignal.timeout(20000),
    });
    const data = await r.json().catch(() => ({}));
    return { ok: r.ok, status: r.status, data };
  };
  let res = await faire(false);
  if (res.status === 401) res = await faire(true);
  return res;
}

// Vérifie : 1) identifiants acceptés par PayPal  2) l'application a la permission « Subscriptions »
async function tester() {
  const id = await identifiants();
  const mode = id ? (id.sandbox ? 'sandbox' : 'production') : null;
  let ok = false; let message;
  if (!id) {
    message = 'Enregistre d\'abord le Client ID et le Secret.';
  } else {
    try {
      await jeton(id, true);
      const r = await appel('GET', '/v1/billing/plans?page_size=1&page=1&total_required=false');
      if (r.ok) { ok = true; message = `Connexion réussie (${mode}). L'application peut gérer des abonnements.`; }
      else if (r.status === 401 || r.status === 403) message = 'PayPal accepte les identifiants, mais l\'application n\'a pas la permission « Subscriptions ». Coche-la dans developer.paypal.com → Apps & Credentials → ton application.';
      else message = `PayPal a répondu une erreur inattendue (${r.status}). Réessaie dans un moment.`;
    } catch (e) {
      if (e.status === 401 || e.status === 400) message = `PayPal refuse ces identifiants en mode ${mode}. Vérifie le Client ID, le Secret et le mode (sandbox ou production : ce sont deux jeux d'identifiants différents).`;
      else message = 'PayPal est injoignable pour le moment. Réessaie dans un moment.';
    }
    await pool.query(
      `UPDATE paypal_plateforme_config SET derniere_verif = NOW(), derniere_verif_ok = $1, derniere_verif_mode = $2, derniere_verif_message = $3 WHERE id = 1`,
      [ok, mode, message]);
  }
  return { ok, mode, message };
}

module.exports = { prete, lire, ecrire, identifiants, appel, tester, base, testee, disponible, lireIds, ecrireIds };