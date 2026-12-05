// CHEMIN : routes/rendezvous.js
// e-Vend Studio — Prise de rendez-vous (template reservation-service) : services, équipe, heures libres.
// Les réglages sont lus dans sites.config.priseRdv (page VITRINE → « Rendez-vous »).
// Les rendez-vous sont dans « reservations » ; le service et l'employé dans « rdv_details » (créée au premier usage).
// Les courriels partent UNIQUEMENT par le SMTP du gestionnaire.
//
// Monté dans server.js sur : /api/rendez-vous
//   Public : GET /public/:siteId · GET /public/:siteId/heures?service=&employe=&date= · POST /reserver
//   Gestionnaire : GET /gestion · POST /gestion · PUT /gestion/:id/annuler

'use strict';

const express = require('express');
const crypto = require('crypto');
const router = express.Router();
const pool = require('../db');
const { authenticateToken } = require('../middleware/auth');
const { nettoyerTexte } = require('../utils/sanitize');
const courriels = require('../services/studio_courriels');
const { siteVisible } = require('../services/acces_site');   // site suspendu (admin) ou abonnement impayé : plus de rendez-vous
const envoyerCourriel = (...args) => require('./reservations').envoyerCourrielReservation(...args);

const TEMPLATE = 'reservation-service';
const FUSEAU = 'America/Toronto';
const JOURS_MAX = 180;
const PAS_MIN = 30;
const MAX_PAR_COURRIEL = 3;

// Les anciens rendez-vous de ce template (type « service », sans détail) avaient été enregistrés en heure universelle
const LOCAL = (col) => `(CASE WHEN r.type_reservation = 'service' AND d.reservation_id IS NULL THEN (r.${col} AT TIME ZONE 'UTC') AT TIME ZONE '${FUSEAU}' ELSE r.${col} END)`;
const MIENS = `(r.type_reservation = 'service' OR r.objet_reserve = 'Réservation par téléphone')`;
const DEPUIS = 'FROM reservations r LEFT JOIN rdv_details d ON d.reservation_id = r.id';

let _pret = null;
function preparer() {
  if (!_pret) {
    _pret = pool.query(`CREATE TABLE IF NOT EXISTS rdv_details (
      reservation_id INTEGER PRIMARY KEY REFERENCES reservations(id) ON DELETE CASCADE,
      service_id TEXT,
      employe_id TEXT,
      employe_nom TEXT)`).catch((e) => { _pret = null; throw e; });
  }
  return _pret;
}

class Refus extends Error { constructor(message, status = 400) { super(message); this.status = status; } }
const h = (fn) => async (req, res) => {
  try { await preparer(); await fn(req, res); }
  catch (e) {
    if (e instanceof Refus) return res.status(e.status).json({ message: e.message });
    console.error('[rendez-vous]', req.method, req.path, e && e.message ? e.message : e);
    if (!res.headersSent) res.status(500).json({ message: 'Erreur serveur.' });
  }
};

const entier = (v) => { const n = Number(v); return Number.isInteger(n) && n > 0 && n < 2147483647 ? n : null; };
const ligne = (v, max) => (typeof v === 'string' ? nettoyerTexte(v.replace(/[\r\n\t]+/g, ' ').slice(0, max * 3), max).trim() : '');
const COURRIEL = /^[^\s@<>"',;:()\[\]\\]+@[^\s@<>"',;:()\[\]\\]+\.[^\s@<>"',;:()\[\]\\]{2,}$/;
const courriel = (v) => { const t = typeof v === 'string' ? v.trim().toLowerCase() : ''; return t.length <= 160 && COURRIEL.test(t) ? t : ''; };

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const HEURE_VALIDE = /^([01]\d|2[0-3]):[0-5]\d$/;
const enMinutes = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
const hhmm = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
const absolu = (date, heure) => Date.parse(`${date}T${heure}:00Z`) / 60000;
const texteDe = (min) => new Date(min * 60000).toISOString().slice(0, 16).replace('T', ' ');
const dateValide = (d) => DATE.test(d || '') && !Number.isNaN(Date.parse(`${d}T00:00:00Z`)) && new Date(`${d}T00:00:00Z`).toISOString().startsWith(d);
const maintenantLocal = () => new Intl.DateTimeFormat('sv-SE', { timeZone: FUSEAU, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).format(new Date());
const maintenantMin = () => { const [d, t] = maintenantLocal().split(' '); return absolu(d, t); };
const jourSemaine = (date) => (new Date(`${date}T00:00:00Z`).getUTCDay() + 6) % 7;   // 0 = lundi

// ── Configuration du site (mêmes valeurs de départ que src/templates/rdvCommun.ts) ──
const SERVICES_DEFAUT = [
  { id: 's1', nom: 'Coupe & Coiffure', prix: '55$', duree: 45 },
  { id: 's2', nom: 'Coloration', prix: '95$', duree: 90 },
  { id: 's3', nom: 'Barbe', prix: '35$', duree: 30 },
];
const jour = () => ({ ouvert: true, plages: [{ de: '09:00', a: '17:00' }] });
const ferme = () => ({ ouvert: false, plages: [] });
const HORAIRES_DEFAUT = [ferme(), jour(), jour(), jour(), jour(), jour(), ferme()];

function minutesDe(v) {
  if (typeof v === 'number' && v > 0) return Math.min(720, Math.max(5, Math.round(v)));
  const t = String(v || '').toLowerCase();
  const m = t.match(/(\d+)\s*h\s*(\d*)/);
  const n = m ? Number(m[1]) * 60 + Number(m[2] || 0) : parseInt(t, 10);
  return n > 0 ? Math.min(720, Math.max(5, n)) : 60;
}

function lireRdv(configSite) {
  const c = configSite && typeof configSite === 'object' ? configSite : {};
  let s = c.priseRdv && typeof c.priseRdv === 'object' ? c.priseRdv : null;
  if (!s) {
    s = c.sousType === 'service' ? {
      nomEntreprise: c.nomEntreprise, couleurPrincipale: c.couleurPrincipale, lienExterne: c.service_rdvUrl,
      services: Array.isArray(c.service_services)
        ? c.service_services.map((x, i) => ({ id: `s${i + 1}`, nom: x?.nom, prix: x?.prix, duree: x?.duree || c.dureeSlotMinutes })) : undefined,
    } : {};
  }
  const borne = (v, min, max, defaut) => { const n = Math.floor(Number(v)); return v !== '' && v !== null && Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : defaut; };
  const services = (Array.isArray(s.services) ? s.services : SERVICES_DEFAUT)
    .map((x, i) => ({ id: String(x?.id || `s${i + 1}`), nom: String(x?.nom || '').trim(), prix: String(x?.prix || ''), duree: minutesDe(x?.duree) }))
    .filter((x) => x.nom);
  const equipe = (Array.isArray(s.equipe) ? s.equipe : [])
    .map((x, i) => ({
      id: String(x?.id || `e${i + 1}`), nom: String(x?.nom || '').trim(),
      joursConge: Array.isArray(x?.joursConge) ? x.joursConge : [], conges: Array.isArray(x?.conges) ? x.conges : [],
    }))
    .filter((x) => x.nom);
  return {
    nom: String(s.nomEntreprise || 'Mon Studio / Salon'),
    couleur: /^#[0-9a-fA-F]{6}$/.test(s.couleurPrincipale || '') ? s.couleurPrincipale : '#c9a96e',
    services, equipe,
    horaires: Array.isArray(s.horaires) && s.horaires.length === 7 ? s.horaires : HORAIRES_DEFAUT,
    fermetures: (Array.isArray(s.fermetures) ? s.fermetures : []).filter((d) => DATE.test(d)),
    delaiHeures: borne(s.delaiHeures, 0, 720, 2),
    clientsSimultanes: borne(s.clientsSimultanes, 1, 500, 1),
    lienExterne: String(s.lienExterne || '').trim(),
  };
}

const auTravail = (e, date) => !e.joursConge.includes(jourSemaine(date)) && !e.conges.includes(date);

// Débuts possibles selon les horaires : le service doit finir avant la fin de la plage
function grille(reglages, date, duree) {
  if (reglages.fermetures.includes(date)) return [];
  const j = reglages.horaires[jourSemaine(date)];
  if (!j || !j.ouvert) return [];
  const permis = new Set();
  for (const p of (Array.isArray(j.plages) ? j.plages : []).slice(0, 3)) {
    if (!HEURE_VALIDE.test(p?.de || '') || !HEURE_VALIDE.test(p?.a || '')) continue;
    for (let m = enMinutes(p.de); m + duree <= enMinutes(p.a); m += PAS_MIN) permis.add(hhmm(m));
  }
  const maintenant = maintenantMin();
  const limite = maintenant + reglages.delaiHeures * 60;
  return [...permis].sort().filter((t) => absolu(date, t) >= limite && absolu(date, t) > maintenant);
}

const dansLaPeriode = (date) => dateValide(date) && absolu(date, '00:00') <= maintenantMin() + JOURS_MAX * 1440;

async function occupation(db, siteId, date) {
  const r = await db.query(
    `SELECT to_char(debut, 'YYYY-MM-DD HH24:MI') AS debut, to_char(fin, 'YYYY-MM-DD HH24:MI') AS fin, employe_id FROM (
       SELECT ${LOCAL('date_debut')} AS debut, ${LOCAL('date_fin')} AS fin, d.employe_id ${DEPUIS}
       WHERE r.site_id = $1 AND r.statut <> 'annulee' AND ${MIENS}
         AND r.date_debut >= $2::date - INTERVAL '2 days' AND r.date_debut < $2::date + INTERVAL '3 days'
     ) x`, [siteId, date]);
  const min = (t) => absolu(t.slice(0, 10), t.slice(11, 16));
  return r.rows.map((x) => {
    const debut = min(x.debut);
    return { debut, fin: x.fin ? Math.max(min(x.fin), debut + 5) : debut + 60, employe: x.employe_id };
  });
}

// Plus grand nombre de rendez-vous en même temps entre debut et fin
function pointe(rdv, debut, fin) {
  const instants = [debut, ...rdv.map((r) => r.debut).filter((d) => d > debut && d < fin)];
  return Math.max(...instants.map((t) => rdv.filter((r) => r.debut <= t && r.fin > t).length));
}

// Qui peut prendre ce rendez-vous ? Retourne null si l'heure est complète.
// Sans équipe : {} tant que le nombre de clients simultanés n'est pas atteint.
function attribuer(reglages, rdv, date, debut, duree, employeId) {
  const fin = debut + duree;
  const pendant = rdv.filter((r) => r.debut < fin && r.fin > debut);
  if (!reglages.equipe.length) return pointe(pendant, debut, fin) < reglages.clientsSimultanes ? {} : null;
  const presents = reglages.equipe.filter((e) => auTravail(e, date));
  const libres = presents.filter((e) => !pendant.some((r) => r.employe === e.id));
  // Rendez-vous sans employé précis (anciens, ou employé retiré) : ils occupent aussi quelqu'un
  const sansNom = pointe(pendant.filter((r) => !reglages.equipe.some((e) => e.id === r.employe)), debut, fin);
  if (libres.length - sansNom < 1) return null;
  if (employeId) return libres.find((e) => e.id === employeId) || null;
  // « Peu importe » : la personne la moins occupée ce jour-là
  const charge = (e) => rdv.filter((r) => r.employe === e.id && texteDe(r.debut).startsWith(date)).length;
  return [...libres].sort((a, b) => charge(a) - charge(b))[0];
}

async function siteRdv(siteId) {
  const id = entier(siteId);
  if (!id) throw new Refus('Site introuvable.', 404);
  const r = (await pool.query('SELECT id, gestionnaire_id, template_id, config FROM sites WHERE id = $1', [id])).rows[0];
  if (!r || r.template_id !== TEMPLATE || !(await siteVisible(r.gestionnaire_id))) throw new Refus('Site introuvable.', 404);
  return r;
}
async function monSite(gestionnaireId) {
  const r = (await pool.query('SELECT id, gestionnaire_id, template_id, config FROM sites WHERE gestionnaire_id = $1 ORDER BY id LIMIT 1', [gestionnaireId])).rows[0];
  if (!r || r.template_id !== TEMPLATE) throw new Refus('Ce tableau de bord n’a pas de site « Prise de rendez-vous ».', 404);
  return r;
}
async function courrielActif(gestionnaireId) {
  try { const cfg = await courriels.chargerSmtp(gestionnaireId); return !!(cfg && cfg.actif); } catch { return false; }
}

// Enregistre en revérifiant la disponibilité : une seule écriture à la fois par site
async function enregistrer(site, reglages, d, { forcer }) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query('SELECT pg_advisory_xact_lock(hashtext($1))', [`rdv:${site.id}`]);
    const debut = absolu(d.date, d.heure);
    if (d.email && !forcer && d.public) {
      const aVenir = `FROM reservations r JOIN rdv_details d ON d.reservation_id = r.id WHERE r.site_id = $1 AND LOWER(r.email_client) = $2 AND r.statut <> 'annulee'`;
      const deja = await client.query(`SELECT COUNT(*)::int AS n ${aVenir} AND r.date_debut >= $3::timestamp`, [site.id, d.email, maintenantLocal()]);
      if (deja.rows[0].n >= MAX_PAR_COURRIEL) throw new Refus(`Vous avez déjà ${MAX_PAR_COURRIEL} rendez-vous à venir. Contactez-nous.`, 409);
      const double = await client.query(`SELECT 1 ${aVenir} AND r.date_debut = $3::timestamp`, [site.id, d.email, texteDe(debut)]);
      if (double.rows.length) throw new Refus('Vous avez déjà un rendez-vous à cette heure.', 409);
    }
    let employe = attribuer(reglages, await occupation(client, site.id, d.date), d.date, debut, d.service.duree, d.employeId);
    if (!employe) {
      if (!forcer) throw new Refus('Cette heure n’est plus libre. Choisissez-en une autre.', 409);
      employe = reglages.equipe.find((e) => e.id === d.employeId) || {};
    }
    const objet = d.telephonique ? 'Réservation par téléphone' : `${d.service.nom}${employe.nom ? ` — avec ${employe.nom}` : ''}`.slice(0, 200);
    const notes = d.telephonique ? [`${d.service.nom}${employe.nom ? ` — avec ${employe.nom}` : ''}`, d.notes].filter(Boolean).join(' · ') : d.notes;
    const r = await client.query(
      `INSERT INTO reservations
        (site_id, gestionnaire_id, nom_client, email_client, telephone, date_debut, date_fin,
         nb_personnes, notes, statut, type_reservation, objet_reserve, token_annulation)
       VALUES ($1,$2,$3,$4,$5,$6::timestamp,$7::timestamp,1,$8,'confirmee','service',$9,$10)
       RETURNING *`,
      [site.id, site.gestionnaire_id, d.nom, d.email || '', d.telephone || null, texteDe(debut), texteDe(debut + d.service.duree),
        notes || null, objet, crypto.randomBytes(24).toString('hex')]);
    await client.query('INSERT INTO rdv_details (reservation_id, service_id, employe_id, employe_nom) VALUES ($1,$2,$3,$4)',
      [r.rows[0].id, d.service.id, employe.id || null, employe.nom || null]);
    await client.query('COMMIT');
    return { ...r.rows[0], employe_nom: employe.nom || null };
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

const compteurs = new Map();
setInterval(() => { const t = Date.now(); for (const [k, v] of compteurs) if (v.fin < t) compteurs.delete(k); }, 10 * 60 * 1000).unref();
const compte = (cle) => { const c = compteurs.get(cle); return c && c.fin > Date.now() ? c.n : 0; };
const compter = (cle, fenetre) => { const c = compteurs.get(cle); if (c && c.fin > Date.now()) c.n += 1; else compteurs.set(cle, { n: 1, fin: Date.now() + fenetre }); };

function lireSaisie(b, reglages) {
  const date = typeof b.date === 'string' ? b.date : '';
  const heure = typeof b.heure === 'string' ? b.heure : '';
  if (!dateValide(date) || !HEURE_VALIDE.test(heure)) throw new Refus('Date ou heure invalide.');
  const service = reglages.services.find((s) => s.id === String(b.service || ''));
  if (!service) throw new Refus('Choisissez un service.');
  const employeId = String(b.employe || '');
  if (employeId && !reglages.equipe.some((e) => e.id === employeId)) throw new Refus('Personne introuvable. Actualisez la page.');
  return {
    date, heure, service, employeId,
    nom: ligne(b.nom_client, 100), email: courriel(b.email_client), telephone: ligne(b.telephone, 30), notes: ligne(b.notes, 500),
  };
}

// ═══ PUBLIC ═══════════════════════════════════════════════════════════════════

router.get('/public/:siteId', h(async (req, res) => {
  const site = await siteRdv(req.params.siteId);
  res.json({ courriel_actif: await courrielActif(site.gestionnaire_id), jours_max: JOURS_MAX });
}));

router.get('/public/:siteId/heures', h(async (req, res) => {
  const site = await siteRdv(req.params.siteId);
  const reglages = lireRdv(site.config);
  const date = String(req.query.date || '');
  const service = reglages.services.find((s) => s.id === String(req.query.service || ''));
  const employeId = String(req.query.employe || '');
  if (!service || !dansLaPeriode(date)) return res.json({ heures: [] });
  const rdv = await occupation(pool, site.id, date);
  res.json({ heures: grille(reglages, date, service.duree).filter((t) => attribuer(reglages, rdv, date, absolu(date, t), service.duree, employeId)) });
}));

router.post('/reserver', h(async (req, res) => {
  const b = req.body && typeof req.body === 'object' ? req.body : {};
  const ip = req.ip || 'inconnue';
  if (String(b.honeypot ?? '').trim() !== '') throw new Refus('Réservation refusée.');
  if (!(Number(b.duree_ms) >= 2000)) throw new Refus('Veuillez patienter quelques secondes puis réessayer.', 429);
  if (compte(`rdv:${ip}`) >= 20) throw new Refus('Trop de réservations depuis cette connexion. Réessayez plus tard.', 429);

  const site = await siteRdv(b.site_id);
  const reglages = lireRdv(site.config);
  if (reglages.lienExterne) throw new Refus('Les rendez-vous se prennent par le lien affiché sur le site. Actualisez la page.', 409);
  const d = lireSaisie(b, reglages);
  d.public = true;
  if (!d.nom || !d.email) throw new Refus('Le nom et un courriel valide sont obligatoires.');
  if (!dansLaPeriode(d.date) || !grille(reglages, d.date, d.service.duree).includes(d.heure)) throw new Refus('Cette heure n’est plus offerte. Choisissez-en une autre.', 409);

  const reservation = await enregistrer(site, reglages, d, { forcer: false });
  compter(`rdv:${ip}`, 24 * 60 * 60 * 1000);
  const envoye = await prevenir('confirmation', site, reglages, reservation).catch(() => false);
  res.status(201).json({ success: true, courriel_envoye: envoye, employe: reservation.employe_nom });
}));

// ═══ GESTIONNAIRE ═════════════════════════════════════════════════════════════

router.get('/gestion', authenticateToken, h(async (req, res) => {
  const site = await monSite(req.user.id);
  const reglages = lireRdv(site.config);
  const r = await pool.query(
    `SELECT id, nom_client, email_client, telephone, notes, statut, objet_reserve, employe_id, employe_nom, service_id,
            to_char(debut, 'YYYY-MM-DD') AS date, to_char(debut, 'HH24:MI') AS heure, to_char(fin, 'HH24:MI') AS heure_fin
     FROM (SELECT r.id, r.nom_client, r.email_client, r.telephone, r.notes, r.statut, r.objet_reserve, d.employe_id, d.employe_nom, d.service_id,
                  ${LOCAL('date_debut')} AS debut, ${LOCAL('date_fin')} AS fin ${DEPUIS}
           WHERE r.site_id = $1 AND ${MIENS}) x
     WHERE debut >= $2::date - INTERVAL '30 days'
     ORDER BY debut ASC LIMIT 2000`, [site.id, maintenantLocal().slice(0, 10)]);
  res.json({
    courriel_actif: await courrielActif(site.gestionnaire_id),
    aujourdhui: maintenantLocal().slice(0, 10),
    services: reglages.services.map((s) => ({ id: s.id, nom: s.nom, duree: s.duree })),
    equipe: reglages.equipe.map((e) => ({ id: e.id, nom: e.nom })),
    rendez_vous: r.rows,
  });
}));

// Rendez-vous ajouté par l'entreprise (appel) : hors horaires permis, chevauchement sur confirmation
router.post('/gestion', authenticateToken, h(async (req, res) => {
  const site = await monSite(req.user.id);
  const reglages = lireRdv(site.config);
  const b = req.body && typeof req.body === 'object' ? req.body : {};
  const d = lireSaisie(b, reglages);
  if (!d.nom) throw new Refus('Le nom du client est obligatoire.');
  if (b.email_client && !d.email) throw new Refus('Courriel invalide.');
  d.telephonique = true;
  const reservation = await enregistrer(site, reglages, d, { forcer: b.forcer === true });
  res.status(201).json({ success: true, id: reservation.id });
}));

router.put('/gestion/:id/annuler', authenticateToken, h(async (req, res) => {
  const site = await monSite(req.user.id);
  const id = entier(req.params.id);
  if (!id) throw new Refus('Rendez-vous introuvable.', 404);
  const local = await pool.query(`SELECT ${LOCAL('date_debut')} AS debut ${DEPUIS} WHERE r.id = $1 AND r.site_id = $2`, [id, site.id]);
  const r = await pool.query(
    `UPDATE reservations r SET statut = 'annulee' WHERE r.id = $1 AND r.site_id = $2 AND r.statut <> 'annulee' AND ${MIENS} RETURNING *`,
    [id, site.id]);
  if (!r.rows.length) throw new Refus('Rendez-vous introuvable ou déjà annulé.', 404);
  const x = { ...r.rows[0], date_debut: local.rows[0].debut };
  const envoye = await prevenir('annulation', site, lireRdv(site.config), x).catch(() => false);
  res.json({ success: true, courriel_envoye: envoye });
}));

module.exports = router;