// CHEMIN : routes/tables.js
// e-Vend Studio — Réservation de table (template reservation-restaurant) : heures offertes, capacité, réservations.
// Les horaires et la capacité sont lus dans sites.config.reservationTable (page VITRINE → « Réservations »).
// Les réservations sont dans la table « reservations ». Les courriels partent UNIQUEMENT par le SMTP du gestionnaire.
//
// Monté dans server.js sur : /api/tables
//   Public : GET /public/:siteId · GET /public/:siteId/heures?date=&personnes= · POST /reserver
//   Gestionnaire : GET /gestion · POST /gestion · PUT /gestion/:id/annuler

'use strict';

const express = require('express');
const crypto = require('crypto');
const router = express.Router();
const pool = require('../db');
const { authenticateToken } = require('../middleware/auth');
const { nettoyerTexte } = require('../utils/sanitize');
const courriels = require('../services/studio_courriels');
const envoyerCourriel = (...args) => require('./reservations').envoyerCourrielReservation(...args);

const TEMPLATE = 'reservation-restaurant';
const FUSEAU = 'America/Toronto';
const JOURS_MAX = 180;      // réservation possible jusqu'à 6 mois à l'avance
const PAS_MIN = 30;         // une heure offerte aux 30 minutes
const MAX_PAR_COURRIEL = 3; // réservations à venir par adresse courriel

// date_debut est enregistrée en heure locale. Les anciennes réservations de ce template
// (type « restaurant ») avaient été enregistrées en heure universelle : on les reconvertit.
const LOCAL = (col) => `(CASE WHEN type_reservation = 'restaurant' THEN (${col} AT TIME ZONE 'UTC') AT TIME ZONE '${FUSEAU}' ELSE ${col} END)`;
const MIENNES = `(type_reservation IN ('table', 'restaurant') OR objet_reserve = 'Réservation par téléphone')`;

class Refus extends Error { constructor(message, status = 400) { super(message); this.status = status; } }
const h = (fn) => async (req, res) => {
  try { await fn(req, res); }
  catch (e) {
    if (e instanceof Refus) return res.status(e.status).json({ message: e.message });
    console.error('[tables]', req.method, req.path, e && e.message ? e.message : e);
    if (!res.headersSent) res.status(500).json({ message: 'Erreur serveur.' });
  }
};

const entier = (v) => { const n = Number(v); return Number.isInteger(n) && n > 0 && n < 2147483647 ? n : null; };
const ligne = (v, max) => (typeof v === 'string' ? nettoyerTexte(v.replace(/[\r\n\t\u2028\u2029]+/g, ' ').slice(0, max * 3), max).trim() : '');
const COURRIEL = /^[^\s@<>"',;:()\[\]\\]+@[^\s@<>"',;:()\[\]\\]+\.[^\s@<>"',;:()\[\]\\]{2,}$/;
const courriel = (v) => { const t = typeof v === 'string' ? v.trim().toLowerCase() : ''; return t.length <= 160 && COURRIEL.test(t) ? t : ''; };

// ── Dates en heure du Québec, manipulées comme des minutes (aucun décalage de fuseau) ──
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const HEURE_VALIDE = /^([01]\d|2[0-3]):[0-5]\d$/;
const enMinutes = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
const hhmm = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
const absolu = (date, heure) => Date.parse(`${date}T${heure}:00Z`) / 60000;
const texteDe = (min) => new Date(min * 60000).toISOString().slice(0, 16).replace('T', ' ');
const dateValide = (d) => DATE.test(d || '') && !Number.isNaN(Date.parse(`${d}T00:00:00Z`)) && new Date(`${d}T00:00:00Z`).toISOString().startsWith(d);
const maintenantLocal = () => new Intl.DateTimeFormat('sv-SE', { timeZone: FUSEAU, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).format(new Date());
const maintenantMin = () => { const [d, t] = maintenantLocal().split(' '); return absolu(d, t); };

// ── Configuration du site ────────────────────────────────────────────────────
const ferme = () => ({ ouvert: false, plages: [] });
const jour = (ouverture, derniere, fermeture) => ({ ouvert: true, plages: [{ ouverture, derniere, fermeture }] });
const HORAIRES_DEFAUT = [ // mêmes que src/templates/tableCommun.ts (0 = lundi)
  ferme(), jour('17:30', '20:30', '22:00'), jour('17:30', '20:30', '22:00'), jour('17:30', '21:00', '22:30'),
  jour('17:30', '21:00', '22:30'), jour('17:00', '21:00', '22:30'), jour('11:00', '13:30', '15:00'),
];
const COURTS = ['lun', 'mar', 'mer', 'jeu', 'ven', 'sam', 'dim'];

function horairesDepuisTexte(lignes) {
  if (!Array.isArray(lignes) || !lignes.length) return null;
  const sortie = COURTS.map(ferme);
  let lus = 0;
  for (const l of lignes) {
    const jours = (String(l?.jour || '').toLowerCase().match(/lun|mar|mer|jeu|ven|sam|dim/g) || []).map((j) => COURTS.indexOf(j));
    const heures = [...String(l?.heure || '').matchAll(/(\d{1,2})\s*[h:]\s*(\d{2})?/g)].map((m) => Number(m[1]) * 60 + Number(m[2] || 0));
    if (!jours.length || heures.length < 2 || heures[0] >= heures[1] || heures[1] >= 1440) continue;
    const [debut, fin] = heures;
    const jusqua = jours.length > 1 ? jours[jours.length - 1] : jours[0];
    for (let i = jours[0]; i <= jusqua; i++) sortie[i] = jour(hhmm(debut), hhmm(Math.max(debut, fin - 90)), hhmm(fin));
    lus++;
  }
  return lus ? sortie : null;
}

function lireTable(configSite) {
  const c = configSite && typeof configSite === 'object' ? configSite : {};
  let s = c.reservationTable && typeof c.reservationTable === 'object' ? c.reservationTable : null;
  if (!s) {
    // Anciens réglages « à plat »
    s = c.sousType === 'restaurant' ? {
      nomEntreprise: c.nomEntreprise, couleurPrincipale: c.couleurPrincipale, horaires: horairesDepuisTexte(c.restaurant_horaires),
      dureeRepas: c.dureeSlotMinutes, capacite: c.restaurant_capaciteMax, delaiHeures: c.restaurant_reservationMin,
      groupeMin: c.nbPersonnesMin, groupeMax: c.nbPersonnesMax,
    } : {};
  }
  const borne = (v, min, max, defaut) => { const n = Math.floor(Number(v)); return v !== '' && v !== null && Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : defaut; };
  const horaires = Array.isArray(s.horaires) && s.horaires.length === 7 ? s.horaires : HORAIRES_DEFAUT;
  const groupeMin = borne(s.groupeMin, 1, 100, 1);
  return {
    nom: String(s.nomEntreprise || 'Le Petit Bistro'),
    couleur: /^#[0-9a-fA-F]{6}$/.test(s.couleurPrincipale || '') ? s.couleurPrincipale : '#c9a96e',
    horaires,
    fermetures: (Array.isArray(s.fermetures) ? s.fermetures : []).filter((d) => DATE.test(d)),
    dureeRepas: borne(s.dureeRepas, 15, 480, 90),
    capacite: borne(s.capacite, 1, 5000, 40),
    delaiHeures: borne(s.delaiHeures, 0, 720, 2),
    groupeMin,
    groupeMax: Math.max(groupeMin, borne(s.groupeMax, 1, 100, 12)),
  };
}

// Heures de début permises ce jour-là (avant de regarder la capacité), délai minimum compris
function heuresDuJour(reglages, date) {
  if (reglages.fermetures.includes(date)) return [];
  const j = reglages.horaires[(new Date(`${date}T00:00:00Z`).getUTCDay() + 6) % 7];
  if (!j || !j.ouvert) return [];
  const permis = new Set();
  for (const p of (Array.isArray(j.plages) ? j.plages : []).slice(0, 3)) {
    if (!HEURE_VALIDE.test(p?.ouverture || '') || !HEURE_VALIDE.test(p?.derniere || '')) continue;
    for (let m = enMinutes(p.ouverture); m <= enMinutes(p.derniere); m += PAS_MIN) permis.add(hhmm(m));
  }
  const limite = maintenantMin() + reglages.delaiHeures * 60;
  return [...permis].sort().filter((t) => absolu(date, t) >= limite && absolu(date, t) > maintenantMin());
}

const dansLaPeriode = (date) => dateValide(date) && absolu(date, '00:00') <= maintenantMin() + JOURS_MAX * 1440;

// Réservations qui touchent la période demandée, avec leur heure locale
async function occupation(db, siteId, date, duree) {
  const r = await db.query(
    `SELECT to_char(d, 'YYYY-MM-DD HH24:MI') AS debut, nb_personnes FROM (
       SELECT ${LOCAL('date_debut')} AS d, nb_personnes FROM reservations
       WHERE site_id = $1 AND statut <> 'annulee' AND ${MIENNES}
         AND date_debut >= $2::date - INTERVAL '2 days' AND date_debut < $2::date + INTERVAL '3 days'
     ) x`, [siteId, date]);
  return r.rows.map((x) => {
    const debut = absolu(x.debut.slice(0, 10), x.debut.slice(11, 16));
    return { debut, fin: debut + duree, personnes: x.nb_personnes || 1 };
  });
}

// Plus grand nombre de personnes présentes en même temps entre debut et fin
function pointe(reservations, debut, fin) {
  const instants = [debut, ...reservations.map((r) => r.debut).filter((d) => d > debut && d < fin)];
  return Math.max(...instants.map((t) => reservations.reduce((s, r) => s + (r.debut <= t && r.fin > t ? r.personnes : 0), 0)));
}

async function siteTable(siteId) {
  const id = entier(siteId);
  if (!id) throw new Refus('Site introuvable.', 404);
  const r = (await pool.query('SELECT id, gestionnaire_id, template_id, config FROM sites WHERE id = $1', [id])).rows[0];
  if (!r || r.template_id !== TEMPLATE) throw new Refus('Site introuvable.', 404);
  return r;
}
async function monSite(gestionnaireId) {
  const r = (await pool.query('SELECT id, gestionnaire_id, template_id, config FROM sites WHERE gestionnaire_id = $1 ORDER BY id LIMIT 1', [gestionnaireId])).rows[0];
  if (!r || r.template_id !== TEMPLATE) throw new Refus('Ce tableau de bord n’a pas de site « Réservation de table ».', 404);
  return r;
}
async function courrielActif(gestionnaireId) {
  try { const cfg = await courriels.chargerSmtp(gestionnaireId); return !!(cfg && cfg.actif); } catch { return false; }
}

// Enregistre en vérifiant la capacité : une seule écriture à la fois par site
async function enregistrer(site, reglages, d, { forcer }) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query('SELECT pg_advisory_xact_lock(hashtext($1))', [`tables:${site.id}`]);
    const debut = absolu(d.date, d.heure);
    if (d.email && !forcer) {
      const deja = await client.query(
        `SELECT COUNT(*)::int AS n FROM reservations
         WHERE site_id = $1 AND LOWER(email_client) = $2 AND statut <> 'annulee' AND type_reservation = 'table' AND date_debut >= $3::timestamp`,
        [site.id, d.email, maintenantLocal()]);
      if (deja.rows[0].n >= MAX_PAR_COURRIEL) throw new Refus(`Vous avez déjà ${MAX_PAR_COURRIEL} réservations à venir. Contactez le restaurant.`, 409);
      const double = await client.query(
        `SELECT 1 FROM reservations WHERE site_id = $1 AND LOWER(email_client) = $2 AND statut <> 'annulee' AND type_reservation = 'table' AND date_debut = $3::timestamp`,
        [site.id, d.email, texteDe(debut)]);
      if (double.rows.length) throw new Refus('Vous avez déjà une réservation à cette heure.', 409);
    }
    if (!forcer) {
      const prises = await occupation(client, site.id, d.date, reglages.dureeRepas);
      const libres = reglages.capacite - pointe(prises, debut, debut + reglages.dureeRepas);
      if (d.personnes > libres) {
        throw new Refus(libres > 0 ? `Il ne reste que ${libres} place(s) à cette heure.` : 'C’est complet à cette heure. Choisissez une autre heure.', 409);
      }
    }
    const r = await client.query(
      `INSERT INTO reservations
        (site_id, gestionnaire_id, nom_client, email_client, telephone, date_debut, date_fin,
         nb_personnes, notes, statut, type_reservation, objet_reserve, token_annulation)
       VALUES ($1,$2,$3,$4,$5,$6::timestamp,$7::timestamp,$8,$9,'confirmee','table',$10,$11)
       RETURNING *`,
      [site.id, site.gestionnaire_id, d.nom, d.email || '', d.telephone || null, texteDe(debut), texteDe(debut + reglages.dureeRepas),
        d.personnes, d.notes || null, d.objet, crypto.randomBytes(24).toString('hex')]);
    await client.query('COMMIT');
    return r.rows[0];
  } catch (e) {
    await client.query('ROLLBACK').catch(() => {});
    throw e;
  } finally {
    client.release();
  }
}

async function prevenir(type, site, reglages, reservation) {
  if (!reservation.email_client || !(await courrielActif(site.gestionnaire_id))) return false;
  const g = (await pool.query('SELECT email FROM gestionnaires WHERE id = $1', [site.gestionnaire_id])).rows[0];
  const configSite = { ...(site.config || {}), nomEntreprise: reglages.nom, couleurPrincipale: reglages.couleur, gestionnaireEmail: g?.email };
  const r = await envoyerCourriel(type, reservation, configSite);
  return !!r?.envoye;
}

// ── Limites anti-abus (en mémoire) ───────────────────────────────────────────
const compteurs = new Map();
setInterval(() => { const t = Date.now(); for (const [k, v] of compteurs) if (v.fin < t) compteurs.delete(k); }, 10 * 60 * 1000).unref();
const compte = (cle) => { const c = compteurs.get(cle); return c && c.fin > Date.now() ? c.n : 0; };
const compter = (cle, fenetre) => { const c = compteurs.get(cle); if (c && c.fin > Date.now()) c.n += 1; else compteurs.set(cle, { n: 1, fin: Date.now() + fenetre }); };

function lireSaisie(b, reglages) {
  const personnes = Number(b.personnes);
  const date = typeof b.date === 'string' ? b.date : '';
  const heure = typeof b.heure === 'string' ? b.heure : '';
  if (!dateValide(date) || !HEURE_VALIDE.test(heure)) throw new Refus('Date ou heure invalide.');
  if (!Number.isInteger(personnes) || personnes < 1 || personnes > 500) throw new Refus('Nombre de personnes invalide.');
  return {
    date, heure, personnes,
    nom: ligne(b.nom_client, 100), email: courriel(b.email_client), telephone: ligne(b.telephone, 30), notes: ligne(b.notes, 500),
    objet: `Table — ${reglages.nom}`.slice(0, 200),
  };
}

// ═══ PUBLIC ═══════════════════════════════════════════════════════════════════

router.get('/public/:siteId', h(async (req, res) => {
  const site = await siteTable(req.params.siteId);
  res.json({ courriel_actif: await courrielActif(site.gestionnaire_id), jours_max: JOURS_MAX });
}));

router.get('/public/:siteId/heures', h(async (req, res) => {
  const site = await siteTable(req.params.siteId);
  const reglages = lireTable(site.config);
  const date = String(req.query.date || '');
  const personnes = Number(req.query.personnes);
  if (!dansLaPeriode(date) || !Number.isInteger(personnes) || personnes < reglages.groupeMin || personnes > reglages.groupeMax) return res.json({ heures: [] });
  const prises = await occupation(pool, site.id, date, reglages.dureeRepas);
  const heures = heuresDuJour(reglages, date).filter((t) => {
    const debut = absolu(date, t);
    return pointe(prises, debut, debut + reglages.dureeRepas) + personnes <= reglages.capacite;
  });
  res.json({ heures });
}));

router.post('/reserver', h(async (req, res) => {
  const b = req.body && typeof req.body === 'object' ? req.body : {};
  const ip = req.ip || 'inconnue';
  if (String(b.honeypot ?? '').trim() !== '') throw new Refus('Réservation refusée.');
  if (!(Number(b.duree_ms) >= 2000)) throw new Refus('Veuillez patienter quelques secondes puis réessayer.', 429);
  if (compte(`resa:${ip}`) >= 20) throw new Refus('Trop de réservations depuis cette connexion. Réessayez plus tard.', 429);

  const site = await siteTable(b.site_id);
  const reglages = lireTable(site.config);
  const d = lireSaisie(b, reglages);
  if (!d.nom || !d.email) throw new Refus('Le nom et un courriel valide sont obligatoires.');
  if (d.personnes < reglages.groupeMin || d.personnes > reglages.groupeMax) {
    throw new Refus(`Les réservations en ligne sont de ${reglages.groupeMin} à ${reglages.groupeMax} personnes. Contactez le restaurant.`);
  }
  if (!dansLaPeriode(d.date) || !heuresDuJour(reglages, d.date).includes(d.heure)) throw new Refus('Cette heure n’est plus offerte. Choisissez-en une autre.', 409);

  const reservation = await enregistrer(site, reglages, d, { forcer: false });
  compter(`resa:${ip}`, 24 * 60 * 60 * 1000);
  const envoye = await prevenir('confirmation', site, reglages, reservation).catch(() => false);
  res.status(201).json({ success: true, courriel_envoye: envoye });
}));

// ═══ GESTIONNAIRE ═════════════════════════════════════════════════════════════

router.get('/gestion', authenticateToken, h(async (req, res) => {
  const site = await monSite(req.user.id);
  const r = await pool.query(
    `SELECT id, nom_client, email_client, telephone, nb_personnes, notes, statut, to_char(d, 'YYYY-MM-DD') AS date, to_char(d, 'HH24:MI') AS heure
     FROM (SELECT *, ${LOCAL('date_debut')} AS d FROM reservations WHERE site_id = $1 AND ${MIENNES}) x
     WHERE d >= $2::date - INTERVAL '30 days'
     ORDER BY d ASC LIMIT 2000`, [site.id, maintenantLocal().slice(0, 10)]);
  res.json({
    courriel_actif: await courrielActif(site.gestionnaire_id),
    aujourdhui: maintenantLocal().slice(0, 10),
    capacite: lireTable(site.config).capacite,
    reservations: r.rows,
  });
}));

// Réservation ajoutée par le restaurant (appel téléphonique) : hors horaires permis, dépassement sur confirmation
router.post('/gestion', authenticateToken, h(async (req, res) => {
  const site = await monSite(req.user.id);
  const reglages = lireTable(site.config);
  const b = req.body && typeof req.body === 'object' ? req.body : {};
  const d = lireSaisie(b, reglages);
  if (!d.nom) throw new Refus('Le nom du client est obligatoire.');
  if (b.email_client && !d.email) throw new Refus('Courriel invalide.');
  d.objet = 'Réservation par téléphone';
  const reservation = await enregistrer(site, reglages, d, { forcer: b.forcer === true });
  res.status(201).json({ success: true, id: reservation.id });
}));

router.put('/gestion/:id/annuler', authenticateToken, h(async (req, res) => {
  const site = await monSite(req.user.id);
  const id = entier(req.params.id);
  if (!id) throw new Refus('Réservation introuvable.', 404);
  const r = await pool.query(
    `UPDATE reservations SET statut = 'annulee' WHERE id = $1 AND site_id = $2 AND statut <> 'annulee' AND ${MIENNES} RETURNING *`,
    [id, site.id]);
  if (!r.rows.length) throw new Refus('Réservation introuvable ou déjà annulée.', 404);
  const x = r.rows[0];
  // Ancienne réservation en heure universelle : le courriel doit montrer l'heure locale
  if (x.type_reservation === 'restaurant') {
    const l = await pool.query(`SELECT ${LOCAL('date_debut')} AS d FROM reservations WHERE id = $1`, [id]);
    x.date_debut = l.rows[0].d;
  }
  const envoye = await prevenir('annulation', site, lireTable(site.config), x).catch(() => false);
  res.json({ success: true, courriel_envoye: envoye });
}));

module.exports = router;