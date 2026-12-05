// CHEMIN : services/rabais_evend_config.js
// ============================================================
// Réglages du rabais e-Vend (modifiables par l'admin, jamais écrits en dur ailleurs).
// Stockés dans la table `parametres` (clé / valeur) :
//   rabais_evend_actif, rabais_evend_pourcentage, rabais_evend_min_annonces, rabais_evend_jours_grace
// Les valeurs ci-dessous ne servent que tant que l'admin n'a rien enregistré.
// ============================================================
const pool = require('../db');

const DEFAUTS = { actif: true, pourcentage: 10, min_annonces: 1, jours_grace: 7 };
const CLES = {
  actif: 'rabais_evend_actif',
  pourcentage: 'rabais_evend_pourcentage',
  min_annonces: 'rabais_evend_min_annonces',
  jours_grace: 'rabais_evend_jours_grace',
};

function entier(v, defaut, min, max) {
  const n = parseInt(v, 10);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : defaut;
}

async function lire(db) {
  const r = await (db || pool).query('SELECT cle, valeur FROM parametres WHERE cle = ANY($1)', [Object.values(CLES)]);
  const m = {};
  r.rows.forEach((x) => { m[x.cle] = x.valeur; });
  const pct = parseFloat(String(m[CLES.pourcentage] === undefined ? DEFAUTS.pourcentage : m[CLES.pourcentage]).replace(',', '.'));
  return {
    actif: m[CLES.actif] === undefined ? DEFAUTS.actif : String(m[CLES.actif]) === 'true',
    pourcentage: Number.isFinite(pct) ? Math.min(100, Math.max(0, Math.round(pct * 100) / 100)) : DEFAUTS.pourcentage,
    min_annonces: entier(m[CLES.min_annonces], DEFAUTS.min_annonces, 1, 1000),
    jours_grace: entier(m[CLES.jours_grace], DEFAUTS.jours_grace, 0, 90),
  };
}

// Valide et enregistre (lance une Error avec un message clair si une valeur est invalide)
async function ecrire(valeurs, db) {
  const v = valeurs || {};
  const pct = parseFloat(String(v.pourcentage).replace(',', '.'));
  if (!Number.isFinite(pct) || pct < 0 || pct > 100) throw new Error('Le pourcentage doit être entre 0 et 100.');
  const min = parseInt(v.min_annonces, 10);
  if (!Number.isInteger(min) || min < 1 || min > 1000) throw new Error('Le nombre minimum d\'annonces doit être entre 1 et 1000.');
  const grace = parseInt(v.jours_grace, 10);
  if (!Number.isInteger(grace) || grace < 0 || grace > 90) throw new Error('Le délai de grâce doit être entre 0 et 90 jours.');
  const lignes = [
    [CLES.actif, v.actif ? 'true' : 'false', 'Rabais e-Vend : programme actif'],
    [CLES.pourcentage, String(Math.round(pct * 100) / 100), 'Rabais e-Vend : pourcentage appliqué à l\'abonnement'],
    [CLES.min_annonces, String(min), 'Rabais e-Vend : nombre minimum d\'annonces actives'],
    [CLES.jours_grace, String(grace), 'Rabais e-Vend : jours de grâce avant retrait'],
  ];
  const q = db || pool;
  for (const [cle, valeur, description] of lignes) {
    await q.query(
      `INSERT INTO parametres (cle, valeur, description) VALUES ($1, $2, $3)
       ON CONFLICT (cle) DO UPDATE SET valeur = EXCLUDED.valeur, updated_at = NOW()`, [cle, valeur, description]);
  }
  return lire(q);
}

module.exports = { lire, ecrire, DEFAUTS };