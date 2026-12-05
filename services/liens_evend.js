// CHEMIN : services/liens_evend.js
// ============================================================
// Lien entre un gestionnaire Studio et son compte e-Vend → rabais e-Vend.
//   Lier      : le gestionnaire prouve qu'il possède le compte e-Vend avec un code reçu par courriel (jamais de mot de passe).
//   Vérifier  : e-Vend dit seulement « existe / actif / nombre d'annonces » ; Studio décide avec les réglages de l'admin.
//   États     : actif | en_danger (délai de grâce en cours) | retire (rabais retiré) | refuse (lien refusé : raison affichée)
// Les tables se créent toutes seules au démarrage (CREATE TABLE IF NOT EXISTS).
// ============================================================
'use strict';
const pool = require('../db');
const evend = require('./evend_client');
const reglages = require('./rabais_evend_config');

class Refus extends Error { constructor(code, message, status) { super(message); this.code = code; this.status = status || 400; } }

const prete = (async () => {
  await pool.query(`CREATE TABLE IF NOT EXISTS liens_evend (
    id SERIAL PRIMARY KEY,
    gestionnaire_id INTEGER NOT NULL UNIQUE REFERENCES gestionnaires(id) ON DELETE CASCADE,
    evend_vendeur_id INTEGER NOT NULL,
    evend_courriel VARCHAR(254) NOT NULL,
    statut VARCHAR(20) NOT NULL DEFAULT 'refuse',
    motif VARCHAR(40),
    nb_annonces INTEGER NOT NULL DEFAULT 0,
    derniere_verification TIMESTAMPTZ,
    prochaine_verification TIMESTAMPTZ,
    danger_depuis TIMESTAMPTZ,
    grace_fin TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`);
  // Un compte e-Vend ne peut alimenter qu'UN compte Studio à la fois
  await pool.query(`CREATE UNIQUE INDEX IF NOT EXISTS uq_liens_evend_vendeur ON liens_evend (evend_vendeur_id) WHERE statut IN ('actif','en_danger')`);
  await pool.query(`CREATE INDEX IF NOT EXISTS idx_liens_evend_verif ON liens_evend (statut, prochaine_verification)`);
  await pool.query(`CREATE TABLE IF NOT EXISTS liens_evend_essais (
    id SERIAL PRIMARY KEY, gestionnaire_id INTEGER NOT NULL, type VARCHAR(20) NOT NULL, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`);
  await pool.query(`CREATE INDEX IF NOT EXISTS idx_liens_evend_essais ON liens_evend_essais (gestionnaire_id, type, created_at)`);
})().catch((e) => { console.error('❌ Tables liens_evend non créées :', e.message); throw e; });
prete.catch(() => {});   // l'erreur est déjà journalisée ; chaque appel la revoit via « await prete »

const REGEX_COURRIEL = /^[^\s@<>"',;:()\[\]\\]+@[^\s@<>"',;:()\[\]\\]+\.[^\s@<>"',;:()\[\]\\]{2,}$/;
const normaliserCourriel = (v) => {
  const c = String(v === undefined || v === null ? '' : v).trim().toLowerCase();
  return c.length > 0 && c.length <= 254 && REGEX_COURRIEL.test(c) ? c : null;
};
const masquer = (c) => { const [u, d] = String(c).split('@'); return `${u.slice(0, 1)}${'*'.repeat(Math.max(2, Math.min(6, u.length - 1)))}@${d}`; };

// ── Limites d'essais (anti-abus) ────────────────────────────
const LIMITES = { demande: { max: 3, minutes: 15 }, code: { max: 6, minutes: 15 }, verification: { max: 6, minutes: 60 } };
async function limiter(gid, type) {
  const l = LIMITES[type];
  const r = await pool.query(
    `SELECT COUNT(*)::int AS n FROM liens_evend_essais WHERE gestionnaire_id = $1 AND type = $2 AND created_at > NOW() - ($3 || ' minutes')::interval`,
    [gid, type, String(l.minutes)]);
  if (r.rows[0].n >= l.max) throw new Refus('TROP_DE_TENTATIVES', `Trop de tentatives. Réessayez dans ${l.minutes} minutes.`, 429);
  await pool.query('INSERT INTO liens_evend_essais (gestionnaire_id, type) VALUES ($1, $2)', [gid, type]);
  pool.query(`DELETE FROM liens_evend_essais WHERE created_at < NOW() - INTERVAL '2 days'`).catch(() => {});
}

// ── Évaluation : e-Vend donne des faits, Studio applique les règles de l'admin ──
function evaluer(d, cfg) {
  if (!d || d.existe === false) return { ok: false, motif: 'COMPTE_INTROUVABLE' };
  if (!d.actif) return { ok: false, motif: 'COMPTE_INACTIF' };
  const nb = parseInt(d.nb_annonces, 10) || 0;
  if (nb < cfg.min_annonces) return { ok: false, motif: 'ANNONCES_INSUFFISANTES' };
  return { ok: true, motif: null };
}
function texteMotif(motif, nb, cfg) {
  switch (motif) {
    case 'COMPTE_INTROUVABLE': return 'Votre compte e-Vend est introuvable.';
    case 'COMPTE_INACTIF': return 'Votre compte e-Vend n\'est pas actif (suspendu ou fermé).';
    case 'ANNONCES_INSUFFISANTES': return `Votre compte e-Vend doit avoir au moins ${cfg.min_annonces} annonce${cfg.min_annonces > 1 ? 's' : ''} active${cfg.min_annonces > 1 ? 's' : ''} (actuellement : ${nb || 0}).`;
    default: return '';
  }
}

// ── Rabais (ligne dans abonnements_rabais, source 'evend') ──
async function appliquerMaintenant(gid) {
  try { await require('./abonnement_stripe').synchroniserPrixStripe(gid); } catch (e) { console.error('⚠️  Synchro Stripe (lien e-Vend) :', e.message); }
  try { await require('../routes/cron_abonnements_studio').traiterGestionnaire(gid); } catch (e) { console.error('⚠️  Mise à jour du compte (lien e-Vend) :', e.message); }
}
async function activerRabais(gid, cfg) {
  const ex = await pool.query(`SELECT id FROM abonnements_rabais WHERE gestionnaire_id = $1 AND source = 'evend' AND actif = true LIMIT 1`, [gid]);
  if (ex.rows.length) return false;
  await pool.query(
    `INSERT INTO abonnements_rabais (gestionnaire_id, type_rabais, valeur, application, nb_fois_restant, actif, source, note_admin, created_by)
     VALUES ($1, 'pourcentage', $2, 'permanent', NULL, true, 'evend', 'Lien e-Vend', NULL)`, [gid, cfg.pourcentage]);
  return true;
}
async function desactiverRabais(gid) {
  const r = await pool.query(`UPDATE abonnements_rabais SET actif = false WHERE gestionnaire_id = $1 AND source = 'evend' AND actif = true RETURNING id`, [gid]);
  return r.rows.length > 0;
}

// ── Courriels (modèles 81 à 84 de la page admin « Modèles de courriel » ; aucun texte dans le code) ──
const COURRIELS = { accepte: 81, refuse: 82, en_danger: 83, retire: 84 };
async function notifier(evenement, gid, lien, cfg) {
  const id = COURRIELS[evenement];
  if (!id) return false;
  try {
    const g = (await pool.query('SELECT email, nom FROM gestionnaires WHERE id = $1', [gid])).rows[0];
    if (!g) return false;
    const { envoyerCourrielAbonnement, FRONTEND_URL } = require('./courriels_abonnement');
    const fin = lien && lien.grace_fin ? new Date(lien.grace_fin).toLocaleDateString('fr-CA', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'America/Toronto' }) : '';
    return await envoyerCourrielAbonnement(id, g.email, {
      nom_gestionnaire: g.nom || '',
      pourcentage: String(cfg.pourcentage),
      motif: texteMotif(lien && lien.motif, lien && lien.nb_annonces, cfg),
      date_limite: fin,
      jours_grace: String(cfg.jours_grace),
      lien_dashboard: FRONTEND_URL + '/dashboard',
    });
  } catch (e) { console.error('⚠️  Courriel lien e-Vend :', e.message); return false; }
}

// ── Lecture du lien (pour l'écran du gestionnaire et de l'admin) ──
async function lireLien(gid) {
  await prete;
  const cfg = await reglages.lire();
  const r = await pool.query('SELECT * FROM liens_evend WHERE gestionnaire_id = $1', [gid]);
  const l = r.rows[0];
  if (!l) return { config: cfg, lien: null };
  const joursRestants = l.grace_fin ? Math.max(0, Math.ceil((new Date(l.grace_fin).getTime() - Date.now()) / 86400000)) : null;
  return {
    config: cfg,
    lien: {
      statut: l.statut, motif: l.motif, motif_texte: texteMotif(l.motif, l.nb_annonces, cfg),
      courriel_masque: masquer(l.evend_courriel), nb_annonces: l.nb_annonces,
      derniere_verification: l.derniere_verification, prochaine_verification: l.prochaine_verification,
      grace_fin: l.grace_fin, jours_restants: joursRestants,
    },
  };
}

// ── Étape 1 : demander le code ──
async function demanderCode(gid, courrielBrut) {
  await prete;
  const courriel = normaliserCourriel(courrielBrut);
  if (!courriel) throw new Refus('COURRIEL_INVALIDE', 'Entrez le courriel de votre compte e-Vend.');
  const cfg = await reglages.lire();
  if (!cfg.actif) throw new Refus('PROGRAMME_INACTIF', 'Le rabais e-Vend n\'est pas offert pour le moment.');
  await limiter(gid, 'demande');
  try { await evend.demanderCode(courriel); } catch (e) { throw convertirErreurEvend(e); }
  // Réponse toujours neutre : on ne dit pas si le compte existe
  return { message: 'Si un compte e-Vend existe avec ce courriel, un code à 6 chiffres vient de lui être envoyé (valide 10 minutes).' };
}

function convertirErreurEvend(e) {
  if (e instanceof Refus) return e;
  if (e && e.code === 'NON_CONFIGURE') return new Refus('NON_CONFIGURE', e.message, 503);
  if (e && e.code === 'REFUSE') { console.error('❌ e-Vend refuse nos requêtes : vérifier EVEND_STUDIO_SECRET des deux côtés.'); return new Refus('INDISPONIBLE', 'Le lien avec e-Vend est momentanément indisponible. Réessayez plus tard.', 503); }
  return new Refus('INDISPONIBLE', 'e-Vend est momentanément injoignable. Réessayez dans quelques minutes.', 503);
}

// ── Étape 2 : vérifier le code, créer le lien ──
async function verifierCodeEtLier(gid, courrielBrut, codeBrut) {
  await prete;
  const courriel = normaliserCourriel(courrielBrut);
  const code = String(codeBrut === undefined || codeBrut === null ? '' : codeBrut).trim();
  if (!courriel) throw new Refus('COURRIEL_INVALIDE', 'Courriel invalide.');
  if (!/^\d{6}$/.test(code)) throw new Refus('CODE_INVALIDE', 'Le code contient 6 chiffres.');
  const cfg = await reglages.lire();
  if (!cfg.actif) throw new Refus('PROGRAMME_INACTIF', 'Le rabais e-Vend n\'est pas offert pour le moment.');
  await limiter(gid, 'code');

  let rep;
  try { rep = await evend.verifierCode(courriel, code); } catch (e) { throw convertirErreurEvend(e); }
  if (!rep || rep.valide !== true) {
    const raison = rep && rep.raison;
    if (raison === 'CODE_EXPIRE') throw new Refus('CODE_EXPIRE', 'Ce code a expiré. Demandez-en un nouveau.');
    if (raison === 'TROP_ESSAIS') throw new Refus('TROP_DE_TENTATIVES', 'Trop d\'essais. Demandez un nouveau code plus tard.', 429);
    throw new Refus('CODE_INVALIDE', 'Code invalide.');
  }
  const vendeurId = parseInt(rep.vendeur_id, 10);
  if (!Number.isInteger(vendeurId) || vendeurId <= 0) throw new Refus('INDISPONIBLE', 'Réponse inattendue de e-Vend.', 503);

  const ev = evaluer(rep, cfg);
  const statut = ev.ok ? 'actif' : 'refuse';
  const nb = parseInt(rep.nb_annonces, 10) || 0;
  try {
    await pool.query(
      `INSERT INTO liens_evend (gestionnaire_id, evend_vendeur_id, evend_courriel, statut, motif, nb_annonces, derniere_verification, prochaine_verification)
       VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW() + INTERVAL '30 days')
       ON CONFLICT (gestionnaire_id) DO UPDATE SET evend_vendeur_id = EXCLUDED.evend_vendeur_id, evend_courriel = EXCLUDED.evend_courriel,
         statut = EXCLUDED.statut, motif = EXCLUDED.motif, nb_annonces = EXCLUDED.nb_annonces, derniere_verification = NOW(),
         prochaine_verification = NOW() + INTERVAL '30 days', danger_depuis = NULL, grace_fin = NULL, updated_at = NOW()`,
      [gid, vendeurId, courriel, statut, ev.motif, nb]);
  } catch (e) {
    if (e && e.code === '23505') throw new Refus('DEJA_LIE', 'Ce compte e-Vend est déjà lié à un autre compte e-Vend Studio.', 409);
    throw e;
  }
  if (ev.ok) {
    await activerRabais(gid, cfg);
    await appliquerMaintenant(gid);
  } else {
    await desactiverRabais(gid);
  }
  const etat = await lireLien(gid);
  await notifier(ev.ok ? 'accepte' : 'refuse', gid, { motif: ev.motif, nb_annonces: nb }, cfg);
  return { evenement: ev.ok ? 'accepte' : 'refuse', ...etat };
}

// ── Vérification d'un lien existant (mensuelle, quotidienne en danger, ou à la demande) ──
// Retourne l'événement : 'confirme' | 'retabli' | 'en_danger' | 'retire' | 'refuse_maintenu' | 'injoignable'
async function verifierLien(gid, options) {
  await prete;
  options = options || {};
  const r = await pool.query('SELECT * FROM liens_evend WHERE gestionnaire_id = $1', [gid]);
  const l = r.rows[0];
  if (!l) throw new Refus('AUCUN_LIEN', 'Aucun compte e-Vend n\'est lié.', 404);
  if (l.statut === 'retire') throw new Refus('LIEN_RETIRE', 'Ce lien a été retiré : liez à nouveau votre compte e-Vend.', 409);
  const cfg = await reglages.lire();
  if (options.manuel) await limiter(gid, 'verification');

  let rep;
  try { rep = await evend.verifierCompte(l.evend_vendeur_id); }
  catch (e) {
    // e-Vend injoignable : on ne retire JAMAIS un rabais pour une panne ; on réessaiera au prochain passage
    console.error(`⚠️  Vérification e-Vend impossible (gestionnaire ${gid}) : ${e.message}`);
    if (options.manuel) throw convertirErreurEvend(e);
    return { evenement: 'injoignable' };
  }
  if (!cfg.actif) return { evenement: 'injoignable' };   // programme suspendu par l'admin : rien ne change

  const ev = evaluer(rep, cfg);
  const nb = parseInt(rep && rep.nb_annonces, 10) || 0;

  if (ev.ok) {
    await pool.query(
      `UPDATE liens_evend SET statut = 'actif', motif = NULL, nb_annonces = $2, derniere_verification = NOW(),
         prochaine_verification = NOW() + INTERVAL '30 days', danger_depuis = NULL, grace_fin = NULL, updated_at = NOW() WHERE gestionnaire_id = $1`, [gid, nb]);
    const creeLeRabais = await activerRabais(gid, cfg);
    if (creeLeRabais || l.statut !== 'actif') await appliquerMaintenant(gid);
    return { evenement: l.statut === 'actif' ? 'confirme' : 'retabli' };
  }

  // Échec de la vérification
  if (l.statut === 'refuse') {
    await pool.query(`UPDATE liens_evend SET motif = $2, nb_annonces = $3, derniere_verification = NOW(), updated_at = NOW() WHERE gestionnaire_id = $1`, [gid, ev.motif, nb]);
    return { evenement: 'refuse_maintenu', motif: ev.motif };
  }
  if (l.statut === 'actif') {
    if (cfg.jours_grace > 0) {
      const maj = await pool.query(
        `UPDATE liens_evend SET statut = 'en_danger', motif = $2, nb_annonces = $3, derniere_verification = NOW(),
           prochaine_verification = NOW() + INTERVAL '1 day', danger_depuis = NOW(), grace_fin = NOW() + ($4 || ' days')::interval, updated_at = NOW()
         WHERE gestionnaire_id = $1 RETURNING *`, [gid, ev.motif, nb, String(cfg.jours_grace)]);
      await notifier('en_danger', gid, maj.rows[0], cfg);
      return { evenement: 'en_danger', motif: ev.motif };
    }
    return retirer(gid, ev.motif, nb, cfg);
  }
  // en_danger : le délai de grâce est-il terminé ?
  if (l.grace_fin && new Date(l.grace_fin).getTime() <= Date.now()) return retirer(gid, ev.motif, nb, cfg);
  await pool.query(`UPDATE liens_evend SET motif = $2, nb_annonces = $3, derniere_verification = NOW(), prochaine_verification = NOW() + INTERVAL '1 day', updated_at = NOW() WHERE gestionnaire_id = $1`, [gid, ev.motif, nb]);
  return { evenement: 'en_danger', motif: ev.motif };
}

async function retirer(gid, motif, nb, cfg) {
  const maj = await pool.query(
    `UPDATE liens_evend SET statut = 'retire', motif = $2, nb_annonces = $3, derniere_verification = NOW(), prochaine_verification = NULL,
       danger_depuis = NULL, grace_fin = NULL, updated_at = NOW() WHERE gestionnaire_id = $1 RETURNING *`, [gid, motif, nb]);
  await desactiverRabais(gid);
  await appliquerMaintenant(gid);
  await notifier('retire', gid, maj.rows[0], cfg || await reglages.lire());
  return { evenement: 'retire', motif };
}

// ── Délier (à la demande du gestionnaire) ──
async function delier(gid) {
  await prete;
  const r = await pool.query('DELETE FROM liens_evend WHERE gestionnaire_id = $1 RETURNING id', [gid]);
  const avaitRabais = await desactiverRabais(gid);
  if (avaitRabais) await appliquerMaintenant(gid);
  return { supprime: r.rows.length > 0 };
}

// ── Passage planifié (appelé par le cron) : liens actifs à vérifier ce mois-ci + tous les liens en danger (chaque jour) ──
async function verifierEcheances() {
  await prete;
  const r = await pool.query(
    `SELECT gestionnaire_id FROM liens_evend WHERE statut IN ('actif','en_danger') AND prochaine_verification IS NOT NULL AND prochaine_verification <= NOW() ORDER BY prochaine_verification ASC LIMIT 500`);
  const bilan = { verifies: 0, confirmes: 0, en_danger: 0, retires: 0, retablis: 0, injoignables: 0 };
  for (const row of r.rows) {
    try {
      const res = await verifierLien(row.gestionnaire_id);
      bilan.verifies++;
      if (res.evenement === 'confirme') bilan.confirmes++;
      else if (res.evenement === 'retabli') bilan.retablis++;
      else if (res.evenement === 'en_danger') bilan.en_danger++;
      else if (res.evenement === 'retire') bilan.retires++;
      else if (res.evenement === 'injoignable') { bilan.injoignables++; await pool.query(`UPDATE liens_evend SET prochaine_verification = NOW() + INTERVAL '1 day' WHERE gestionnaire_id = $1`, [row.gestionnaire_id]); }
    } catch (e) { console.error(`⚠️  Vérification e-Vend (gestionnaire ${row.gestionnaire_id}) :`, e.message); }
  }
  return bilan;
}

module.exports = { Refus, prete, lireLien, demanderCode, verifierCodeEtLier, verifierLien, delier, verifierEcheances, evaluer, texteMotif, normaliserCourriel, masquer };