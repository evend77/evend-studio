// CHEMIN : services/evend_client.js
// ============================================================
// Appels de e-Vend Studio VERS e-Vend (jamais l'inverse), signés et sécurisés.
//   Variables d'environnement (fichier .env de Studio) :
//     EVEND_API_URL         ex. http://evend-app:3000 (même VPS) ou https://e-vend.ca (VPS séparé)
//     EVEND_STUDIO_SECRET   secret partagé (≥ 32 caractères aléatoires) — le MÊME dans le .env de e-Vend
//   Chaque requête porte : X-Studio-Timestamp, X-Studio-Nonce, X-Studio-Signature
//     signature = HMAC-SHA256(secret, `${timestamp}.${nonce}.${METHODE}.${chemin}.${corps}`)
//   e-Vend refuse une signature fausse, une date de plus de 5 minutes ou un nonce déjà vu (rejeu).
//   e-Vend ne répond que : compte existe / actif / nombre d'annonces — aucune donnée personnelle.
//   Hors réseau interne (nom d'hôte avec un point, sauf localhost) : HTTPS obligatoire.
// ============================================================
'use strict';
const http = require('http');
const https = require('https');
const crypto = require('crypto');

const PREFIXE = '/api/interne/studio';
const DELAI_MS = 8000;
const TAILLE_MAX = 64 * 1024;

class ErreurEvend extends Error {
  constructor(code, message) { super(message); this.code = code; }
}

function configuration() {
  const base = process.env.EVEND_API_URL;
  const secret = process.env.EVEND_STUDIO_SECRET;
  if (!base || !secret || secret.length < 32) {
    throw new ErreurEvend('NON_CONFIGURE', 'Le lien avec e-Vend n\'est pas encore configuré sur le serveur.');
  }
  let url;
  try { url = new URL(base); } catch (e) { throw new ErreurEvend('NON_CONFIGURE', 'Adresse e-Vend invalide dans la configuration.'); }
  const interne = url.hostname === 'localhost' || url.hostname === '127.0.0.1' || !url.hostname.includes('.');
  if (url.protocol !== 'https:' && !(url.protocol === 'http:' && interne)) {
    throw new ErreurEvend('NON_CONFIGURE', 'Le lien avec e-Vend doit utiliser HTTPS.');
  }
  return { url, secret };
}

function signer(secret, timestamp, nonce, methode, chemin, corps) {
  return crypto.createHmac('sha256', secret).update(`${timestamp}.${nonce}.${methode}.${chemin}.${corps}`).digest('hex');
}

function appeler(chemin, donnees) {
  return new Promise((resolve, reject) => {
    let cfg;
    try { cfg = configuration(); } catch (e) { return reject(e); }
    const corps = JSON.stringify(donnees || {});
    const timestamp = String(Date.now());
    const nonce = crypto.randomBytes(16).toString('hex');
    const cheminComplet = PREFIXE + chemin;
    const signature = signer(cfg.secret, timestamp, nonce, 'POST', cheminComplet, corps);
    const lib = cfg.url.protocol === 'https:' ? https : http;
    const req = lib.request({
      protocol: cfg.url.protocol, hostname: cfg.url.hostname, port: cfg.url.port || undefined,
      path: cheminComplet, method: 'POST', timeout: DELAI_MS,
      headers: {
        'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(corps),
        'X-Studio-Timestamp': timestamp, 'X-Studio-Nonce': nonce, 'X-Studio-Signature': signature,
      },
    }, (res) => {
      let recu = ''; let trop = false;
      res.on('data', (c) => { recu += c; if (recu.length > TAILLE_MAX) { trop = true; req.destroy(); } });
      res.on('end', () => {
        if (trop) return reject(new ErreurEvend('INJOIGNABLE', 'Réponse de e-Vend trop volumineuse.'));
        if (res.statusCode === 401 || res.statusCode === 403) return reject(new ErreurEvend('REFUSE', 'e-Vend a refusé la requête (secret ou signature).'));
        if (res.statusCode >= 500) return reject(new ErreurEvend('INJOIGNABLE', 'e-Vend est momentanément indisponible.'));
        let json;
        try { json = JSON.parse(recu); } catch (e) { return reject(new ErreurEvend('REPONSE_INVALIDE', 'Réponse illisible de e-Vend.')); }
        if (res.statusCode >= 400) return reject(new ErreurEvend('REPONSE_INVALIDE', 'Requête refusée par e-Vend.'));
        resolve(json);
      });
    });
    req.on('timeout', () => req.destroy(new ErreurEvend('INJOIGNABLE', 'e-Vend ne répond pas.')));
    req.on('error', (e) => reject(e instanceof ErreurEvend ? e : new ErreurEvend('INJOIGNABLE', 'e-Vend est injoignable.')));
    req.write(corps);
    req.end();
  });
}

// e-Vend envoie un code à 6 chiffres à ce courriel SI un compte existe (réponse toujours neutre : pas de fuite d'information)
const demanderCode = (courriel) => appeler('/demander-code', { courriel });
// → { valide: true, vendeur_id, existe, actif, nb_annonces }   ou   { valide: false, raison: 'CODE_INVALIDE'|'CODE_EXPIRE'|'TROP_ESSAIS' }
const verifierCode = (courriel, code) => appeler('/verifier-code', { courriel, code });
// → { existe, actif, nb_annonces }
const verifierCompte = (vendeurId) => appeler('/verifier-compte', { vendeur_id: vendeurId });

module.exports = { demanderCode, verifierCode, verifierCompte, signer, ErreurEvend, PREFIXE };