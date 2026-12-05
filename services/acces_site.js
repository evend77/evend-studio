// CHEMIN : services/acces_site.js
// e-Vend Studio — SOURCE UNIQUE : un site est-il visible / un compte peut-il travailler ?
//
//  Deux sortes de blocage, à ne pas confondre :
//   • SUSPENSION PAR L'ADMIN (gestionnaires.statut = « suspendu » ou « banni » : site illégal, demande des autorités…)
//       → site public invisible (404) · achats et paiements bloqués · connexion et tableau de bord bloqués
//   • ABONNEMENT NON PAYÉ (gestionnaires.statut_abo = « expire » ; le cron suspend après la grâce de 7 jours)
//       → site public invisible (404) · achats bloqués · le gestionnaire GARDE l'accès à son tableau de bord (90 jours) pour réactiver
//
// L'état est gardé 60 secondes en mémoire (pas une requête de plus à chaque visite). En cas d'erreur de BD on laisse passer (jamais de panne du site à cause d'ici).

'use strict';

const pool = require('../db');

const DUREE_CACHE_MS = 60 * 1000;
const MAX_ENTREES = 5000;
const cache = new Map();   // id → { t, v }

/** Fonction pure : { existe, bloque_admin, bloque_abo } à partir d'une ligne { statut, statut_abo }. */
function etatDeLigne(row) {
  if (!row) return { existe: false, bloque_admin: false, bloque_abo: false };
  return {
    existe: true,
    bloque_admin: row.statut === 'suspendu' || row.statut === 'banni',
    bloque_abo: row.statut_abo === 'expire' || row.statut_abo === 'a_supprimer',
  };
}

async function etat(gestionnaireId, db) {
  const gid = parseInt(gestionnaireId, 10);
  if (!Number.isInteger(gid) || gid <= 0) return etatDeLigne(null);
  const c = cache.get(gid);
  if (c && Date.now() - c.t < DUREE_CACHE_MS) return c.v;
  const r = await (db || pool).query('SELECT statut, statut_abo FROM gestionnaires WHERE id = $1', [gid]);
  const v = etatDeLigne(r.rows[0]);
  if (cache.size >= MAX_ENTREES) cache.clear();
  cache.set(gid, { t: Date.now(), v });
  return v;
}

function viderCache(gestionnaireId) {
  if (gestionnaireId === undefined) cache.clear(); else cache.delete(parseInt(gestionnaireId, 10));
}

/** Le site est-il visible par le public ? (compte existant, ni suspendu/banni par l'admin, abonnement en règle) */
async function siteVisible(gestionnaireId, db) {
  const e = await etat(gestionnaireId, db);
  return e.existe && !e.bloque_admin && !e.bloque_abo;
}

/** Compte suspendu/banni PAR L'ADMIN : plus d'accès au tableau de bord. (Un abonnement non payé n'est pas bloqué ici.) */
async function compteBloqueParAdmin(gestionnaireId, db) {
  return (await etat(gestionnaireId, db)).bloque_admin;
}

/** Utilisateur du jeton (cookie ou en-tête) SANS rien exiger : null si absent ou invalide. */
function utilisateurOptionnel(req) {
  try {
    const secret = process.env.JWT_SECRET;
    if (!secret) return null;
    const cookie = req.cookies && req.cookies['evend_studio_token'];
    const h = req.headers && req.headers['authorization'];
    const jeton = cookie || (h && h.split(' ')[1]);
    if (!jeton) return null;
    return require('jsonwebtoken').verify(jeton, secret);
  } catch (e) { return null; }
}

/**
 * Peut-on VOIR ce site ? Public : seulement s'il est visible. Administrateur : toujours.
 * Propriétaire : oui, sauf suspension par l'admin (il garde son aperçu quand il n'a pas payé).
 */
async function peutVoirSite(req, gestionnaireId, db) {
  const e = await etat(gestionnaireId, db);
  if (!e.existe) return false;
  if (!e.bloque_admin && !e.bloque_abo) return true;
  const u = utilisateurOptionnel(req);
  if (u && (u.role === 'admin' || u.role === 'administration')) return true;
  return !!u && u.role === 'gestionnaire' && Number(u.id) === Number(gestionnaireId) && !e.bloque_admin;
}

/**
 * Garde pour les routes PUBLIQUES (achat, paiement, réservation, don…) :
 *   router.post('/commande', exigerSiteActif((req) => req.body.gestionnaire_id), handler)
 * Site suspendu ou compte impayé → 404 « Site non trouvé » (comme si le site n'existait pas). Identifiant illisible → on laisse passer.
 */
function exigerSiteActif(extraireId) {
  return async (req, res, next) => {
    let gid;
    try { gid = parseInt(extraireId(req), 10); } catch (e) { gid = NaN; }
    if (!Number.isInteger(gid) || gid <= 0) return next();
    try {
      if (!(await siteVisible(gid))) return res.status(404).json({ success: false, message: 'Site non trouvé.' });
    } catch (e) { console.error('⚠️ acces_site :', e.message); }
    return next();
  };
}

module.exports = { etatDeLigne, etat, viderCache, siteVisible, compteBloqueParAdmin, utilisateurOptionnel, peutVoirSite, exigerSiteActif };