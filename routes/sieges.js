// CHEMIN : routes/sieges.js
// e-Vend Studio — Spectacle & Billets : sièges par représentation, billets, « Retrouver mon billet », tableau de bord.
// Les salles et les représentations sont lues dans sites.config.spectacle (page de configuration du template).
// Les tables ci-dessous sont créées automatiquement. Les courriels partent UNIQUEMENT par le SMTP du gestionnaire.
//
// Monté dans server.js sur : /api/sieges
//   Public : GET /public/:siteId · GET /public/:siteId/places/:repId · POST /reserver · GET /billet/:jeton
//            POST /billet/:jeton/annuler · POST /retrouver · POST /envoyer-lien
//   Gestionnaire : GET /gestion · PUT /gestion/billet/:id/annuler|liberer|paiement · POST /gestion/billet/:id/envoyer

'use strict';

const express = require('express');
const crypto = require('crypto');
const router = express.Router();
const pool = require('../db');
const { authenticateToken } = require('../middleware/auth');
const { nettoyerTexte } = require('../utils/sanitize');
const courriels = require('../services/studio_courriels');

const TEMPLATE = 'reservation-spectacle';
const FUSEAU = 'America/Toronto';

// ── Tables ───────────────────────────────────────────────────────────────────
let _pret = null;
function pret() {
  if (!_pret) {
    _pret = (async () => {
      await pool.query(`CREATE TABLE IF NOT EXISTS spectacle_billets (
        reservation_id INTEGER PRIMARY KEY REFERENCES reservations(id) ON DELETE CASCADE,
        site_id INTEGER NOT NULL,
        representation_id TEXT NOT NULL,
        numero TEXT NOT NULL,
        jeton TEXT NOT NULL UNIQUE,
        code_hache TEXT NOT NULL,
        titre TEXT NOT NULL DEFAULT '',
        date_spectacle TEXT NOT NULL,
        heure TEXT NOT NULL DEFAULT '',
        salle TEXT NOT NULL DEFAULT '',
        sieges JSONB NOT NULL DEFAULT '[]',
        total NUMERIC(10,2),
        created_at TIMESTAMP NOT NULL DEFAULT NOW())`);
      // La clé primaire empêche deux personnes d'obtenir le même siège pour la même représentation
      await pool.query(`CREATE TABLE IF NOT EXISTS spectacle_places (
        site_id INTEGER NOT NULL,
        representation_id TEXT NOT NULL,
        rangee TEXT NOT NULL,
        numero INTEGER NOT NULL,
        reservation_id INTEGER NOT NULL REFERENCES reservations(id) ON DELETE CASCADE,
        PRIMARY KEY (site_id, representation_id, rangee, numero))`);
      await pool.query('CREATE INDEX IF NOT EXISTS spectacle_billets_site ON spectacle_billets (site_id, date_spectacle)');
    })().catch((e) => { _pret = null; throw e; });
  }
  return _pret;
}

// ── Outils ───────────────────────────────────────────────────────────────────
class Refus extends Error { constructor(message, status = 400) { super(message); this.status = status; } }

const h = (fn) => async (req, res) => {
  try { await pret(); await fn(req, res); }
  catch (e) {
    if (e instanceof Refus) return res.status(e.status).json({ message: e.message });
    console.error('[spectacle]', req.method, req.path, e && e.message ? e.message : e);
    if (!res.headersSent) res.status(500).json({ message: 'Erreur serveur.' });
  }
};

const entier = (v) => { const n = Number(v); return Number.isInteger(n) && n > 0 && n < 2147483647 ? n : null; };
const ligne = (v, max) => (typeof v === 'string' ? nettoyerTexte(v.replace(/[\r\n\t\u2028\u2029]+/g, ' ').slice(0, max * 3), max).trim() : '');
const COURRIEL = /^[^\s@<>"',;:()\[\]\\]+@[^\s@<>"',;:()\[\]\\]+\.[^\s@<>"',;:()\[\]\\]{2,}$/;
const courriel = (v) => { const t = typeof v === 'string' ? v.trim().toLowerCase() : ''; return t.length <= 160 && COURRIEL.test(t) ? t : ''; };
const ECH = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const echapper = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ECH[c]);
const estJeton = (v) => typeof v === 'string' && /^[a-f0-9]{48}$/.test(v);

const maintenantLocal = () => new Intl.DateTimeFormat('sv-SE', { timeZone: FUSEAU, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).format(new Date());
const aVenir = (date, heure) => `${date} ${heure || '23:59'}` > maintenantLocal();

// ── Limites anti-abus (en mémoire) ───────────────────────────────────────────
const compteurs = new Map();
setInterval(() => {
  const t = Date.now();
  for (const [k, v] of compteurs) if (v.fin < t) compteurs.delete(k);
}, 10 * 60 * 1000).unref();
function compte(cle) { const c = compteurs.get(cle); return c && c.fin > Date.now() ? c.n : 0; }
function compter(cle, fenetre) {
  const c = compteurs.get(cle);
  if (c && c.fin > Date.now()) c.n += 1; else compteurs.set(cle, { n: 1, fin: Date.now() + fenetre });
}
const MIN15 = 15 * 60 * 1000;
const HEURE = 60 * 60 * 1000;
const JOUR = 24 * HEURE;

// ── Code secret (haché, jamais lisible) ──────────────────────────────────────
const scrypt = (code, sel) => new Promise((ok, ko) => crypto.scrypt(code, sel, 32, (e, d) => (e ? ko(e) : ok(d))));
async function hacher(code) { const sel = crypto.randomBytes(16); return `${sel.toString('hex')}:${(await scrypt(code, sel)).toString('hex')}`; }
async function codeCorrect(code, hache) {
  const [sel, empreinte] = String(hache || '').split(':');
  if (!sel || !empreinte) return false;
  const a = await scrypt(code, Buffer.from(sel, 'hex'));
  const b = Buffer.from(empreinte, 'hex');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

// ── Lecture de la configuration du site ──────────────────────────────────────
function numeros(r) {
  const nb = Math.max(0, Math.min(60, Math.floor(Number(r.nb_sieges) || 0)));
  const debut = Math.floor(Number(r.debut_numero) || 1);
  const n = [];
  if (r.type_num === 'impair_pair') {
    const m = Math.floor(nb / 2);
    for (let i = 0; i < m; i++) n.push(1 + i * 2);
    for (let i = 0; i < nb - m; i++) n.push(2 + i * 2);
  } else if (r.type_num === 'centre_ext') {
    const c = Math.floor(nb / 2);
    for (let i = c; i >= 1; i--) n.push(i * 2);
    for (let i = 1; i <= nb - c; i++) n.push(i * 2 - 1);
  } else {
    for (let i = 0; i < nb; i++) n.push(debut + i);
  }
  return n;
}

function lirePrix(texte) {
  const t = String(texte ?? '').replace(/\$|CAD|\s/gi, '').replace(',', '.');
  if (/^gratuit$/i.test(t)) return 0;
  return /^\d{1,5}(\.\d{1,2})?$/.test(t) ? Number(t) : null;
}

function lireSpectacle(configSite) {
  const c = configSite && typeof configSite === 'object' ? configSite : {};
  let s = c.spectacle && typeof c.spectacle === 'object' ? c.spectacle : null;
  if (!s) {
    // Anciens réglages « à plat » : une salle, un spectacle
    const d = c.dateEvenement ? new Date(c.dateEvenement) : null;
    if (!Array.isArray(c.rangees) || !d || Number.isNaN(d.getTime())) return { salles: [], representations: [], max: 6, nom: c.nomEntreprise || '' };
    const local = new Intl.DateTimeFormat('sv-SE', { timeZone: FUSEAU, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).format(d).split(' ');
    s = {
      nomEntreprise: c.nomEntreprise, maxSiegesParSelection: c.maxSiegesParSelection,
      salles: [{ id: 'salle-1', nom: 'Grande salle', rangees: c.rangees }],
      representations: [{ id: 'rep-1', salleId: 'salle-1', date: local[0], heure: local[1], artiste: c.artiste, lieu: c.lieu, prix: {} }],
    };
  }
  const salles = (Array.isArray(s.salles) ? s.salles : []).filter((x) => x && x.id && Array.isArray(x.rangees));
  const representations = (Array.isArray(s.representations) ? s.representations : [])
    .filter((r) => r && typeof r.id === 'string' && r.id && r.id.length <= 60 && r.actif !== false
      && /^\d{4}-\d{2}-\d{2}$/.test(r.date || '') && salles.some((x) => x.id === r.salleId));
  const max = Math.min(20, Math.max(1, Math.floor(Number(s.maxSiegesParSelection) || 6)));
  return { salles, representations, max, nom: s.nomEntreprise || '' };
}

async function siteSpectacle(siteId) {
  const id = entier(siteId);
  if (!id) throw new Refus('Site introuvable.', 404);
  const r = (await pool.query('SELECT id, gestionnaire_id, template_id, config, slug, domaine_custom FROM sites WHERE id = $1', [id])).rows[0];
  if (!r || r.template_id !== TEMPLATE) throw new Refus('Site introuvable.', 404);
  return r;
}

async function courrielActif(gestionnaireId) {
  try { const cfg = await courriels.chargerSmtp(gestionnaireId); return !!(cfg && cfg.actif); } catch { return false; }
}

const lienDuBillet = (site, jeton) => {
  const domaine = site.domaine_custom || (site.slug ? `${site.slug}.e-vendstudio.ca` : '');
  return domaine ? `https://${domaine}/?billet=${jeton}` : '';
};

function versBillet(b) {
  const annulee = b.statut === 'annulee';
  const paye = b.statut_paiement === 'recu';
  return {
    numero: b.numero, jeton: b.jeton, titre: b.titre, date: b.date_spectacle, heure: b.heure, salle: b.salle,
    nom: b.nom_client, sieges: b.sieges, total: b.total === null ? null : Number(b.total),
    statut: b.statut, paye, annulable: !annulee && !paye && aVenir(b.date_spectacle, b.heure),
  };
}

const SELECT_BILLET = `SELECT b.*, r.nom_client, r.email_client, r.telephone, r.notes, r.statut, r.statut_paiement
  FROM spectacle_billets b JOIN reservations r ON r.id = b.reservation_id`;

async function envoyerBillet(site, b) {
  const lien = lienDuBillet(site, b.jeton);
  const nom = lireSpectacle(site.config).nom || 'Spectacle';
  const sieges = (b.sieges || []).map((s) => `${s.rangee}${s.numero}`).join(', ');
  const html = `<div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;background:#fff;border:1px solid #e5e7eb;border-radius:12px;padding:28px;color:#1a1a1a">
  <h2 style="margin:0 0 16px">🎫 ${echapper(nom)}</h2>
  <p>Bonjour <strong>${echapper(b.nom_client)}</strong>, voici votre billet.</p>
  <p><strong>${echapper(b.titre)}</strong><br>${echapper(b.date_spectacle)} ${echapper(b.heure)}<br>${echapper(b.salle)}</p>
  <p><strong>Sièges :</strong> ${echapper(sieges)}<br><strong>Numéro :</strong> ${echapper(b.numero)}</p>
  ${lien ? `<p><a href="${echapper(lien)}" style="display:inline-block;background:#1a1a1a;color:#fff;padding:12px 22px;border-radius:8px;text-decoration:none">Voir et imprimer mon billet</a></p>
  <p style="font-size:12px;color:#888">Ce lien est personnel : ne le partagez pas.</p>` : ''}
</div>`;
  return courriels.envoyerDirect({ gestionnaireId: site.gestionnaire_id, a: b.email_client, sujet: `Votre billet — ${nom}`, html });
}

async function liberer(reservationId) {
  await pool.query('DELETE FROM spectacle_places WHERE reservation_id = $1', [reservationId]);
}

// ═══ PUBLIC ═══════════════════════════════════════════════════════════════════

router.get('/public/:siteId', h(async (req, res) => {
  const site = await siteSpectacle(req.params.siteId);
  const { representations } = lireSpectacle(site.config);
  res.json({
    courriel_actif: await courrielActif(site.gestionnaire_id),
    ouvertes: representations.filter((r) => aVenir(r.date, r.heure)).map((r) => r.id),
  });
}));

// Sièges pris : seulement rangée et numéro, jamais de nom
router.get('/public/:siteId/places/:repId', h(async (req, res) => {
  const site = await siteSpectacle(req.params.siteId);
  const r = await pool.query(
    `SELECT p.rangee, p.numero FROM spectacle_places p JOIN reservations x ON x.id = p.reservation_id
     WHERE p.site_id = $1 AND p.representation_id = $2 AND x.statut <> 'annulee'`,
    [site.id, String(req.params.repId).slice(0, 60)]);
  res.json({ occupes: r.rows });
}));

router.post('/reserver', h(async (req, res) => {
  const b = req.body && typeof req.body === 'object' ? req.body : {};
  const ip = req.ip || 'inconnue';
  if (String(b.honeypot ?? '').trim() !== '') throw new Refus('Réservation refusée.');
  if (!(Number(b.duree_ms) >= 2000)) throw new Refus('Veuillez patienter quelques secondes puis réessayer.', 429);
  if (compte(`resa:${ip}`) >= 30) throw new Refus('Trop de réservations depuis cette connexion. Réessayez plus tard.', 429);

  const site = await siteSpectacle(b.site_id);
  const spectacle = lireSpectacle(site.config);
  const rep = spectacle.representations.find((r) => r.id === b.representation_id);
  if (!rep || !aVenir(rep.date, rep.heure)) throw new Refus("Cette représentation n'est plus offerte à la réservation.", 409);
  const salle = spectacle.salles.find((s) => s.id === rep.salleId);

  const nom = ligne(b.nom_client, 100);
  const email = courriel(b.email_client);
  const telephone = ligne(b.telephone, 30);
  const notes = ligne(b.notes, 500);
  const code = typeof b.code === 'string' ? b.code.trim() : '';
  if (!nom || !email) throw new Refus('Le nom et un courriel valide sont obligatoires.');
  if (!/^\d{6}$/.test(code)) throw new Refus('Choisissez un code secret de 6 chiffres.');

  if (!Array.isArray(b.sieges) || !b.sieges.length) throw new Refus('Choisissez au moins un siège.');
  if (b.sieges.length > spectacle.max) throw new Refus(`Maximum ${spectacle.max} siège(s) par réservation.`);
  const vus = new Set();
  const sieges = b.sieges.map((s) => {
    const rangee = salle.rangees.find((r) => String(r.label) === String(s?.rangee));
    const numero = Number(s?.numero);
    if (!rangee || !numeros(rangee).includes(numero)) throw new Refus("Un des sièges choisis n'existe pas.");
    const cle = `${rangee.label}|${numero}`;
    if (vus.has(cle)) throw new Refus('Un siège a été choisi deux fois.');
    vus.add(cle);
    const prix = rep.prix && typeof rep.prix === 'object' && Object.prototype.hasOwnProperty.call(rep.prix, rangee.zone) ? lirePrix(rep.prix[rangee.zone]) : null;
    return { rangee: String(rangee.label), numero, zone: String(rangee.zone || ''), prix };
  });
  const total = sieges.every((s) => s.prix !== null) ? Math.round(sieges.reduce((t, s) => t + s.prix, 0) * 100) / 100 : null;
  const libelle = sieges.map((s) => `${s.rangee}${s.numero}`).join(', ');
  const titre = String(rep.artiste || spectacle.nom || 'Spectacle').slice(0, 200);
  const heure = /^\d{2}:\d{2}$/.test(rep.heure || '') ? rep.heure : '';
  const nomSalle = String(rep.lieu || salle.nom || '').slice(0, 200);
  const jeton = crypto.randomBytes(24).toString('hex');
  const hache = await hacher(code);

  const client = await pool.connect();
  let reservationId;
  let numero;
  try {
    await client.query('BEGIN');
    // Une seule réservation à la fois par représentation et par courriel (évite de dépasser le maximum)
    await client.query('SELECT pg_advisory_xact_lock(hashtext($1))', [`spectacle:${site.id}:${rep.id}:${email}`]);
    // Les sièges des réservations annulées redeviennent libres
    await client.query(
      `DELETE FROM spectacle_places p USING reservations x
       WHERE x.id = p.reservation_id AND x.statut = 'annulee' AND p.site_id = $1 AND p.representation_id = $2`,
      [site.id, rep.id]);
    const deja = await client.query(
      `SELECT COUNT(*)::int AS n FROM spectacle_places p JOIN reservations x ON x.id = p.reservation_id
       WHERE p.site_id = $1 AND p.representation_id = $2 AND LOWER(x.email_client) = $3 AND x.statut <> 'annulee'`,
      [site.id, rep.id, email]);
    if (deja.rows[0].n + sieges.length > spectacle.max) {
      throw new Refus(`Maximum ${spectacle.max} siège(s) par personne pour cette représentation.`, 409);
    }
    const quand = `${rep.date} ${heure || '00:00'}:00`;
    const r = await client.query(
      `INSERT INTO reservations
        (site_id, gestionnaire_id, nom_client, email_client, telephone, date_debut, date_fin,
         nb_personnes, notes, statut, type_reservation, objet_reserve, montant)
       VALUES ($1,$2,$3,$4,$5,$6,$6,$7,$8,'confirmee','spectacle',$9,$10)
       RETURNING id`,
      [site.id, site.gestionnaire_id, nom, email, telephone || null, quand, sieges.length, notes || null,
        `${titre} — Sièges: ${libelle}`.slice(0, 250), total]);
    reservationId = r.rows[0].id;
    for (const s of sieges) {
      await client.query(
        'INSERT INTO spectacle_places (site_id, representation_id, rangee, numero, reservation_id) VALUES ($1,$2,$3,$4,$5)',
        [site.id, rep.id, s.rangee, s.numero, reservationId]);
    }
    numero = `${reservationId}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    await client.query(
      `INSERT INTO spectacle_billets (reservation_id, site_id, representation_id, numero, jeton, code_hache, titre, date_spectacle, heure, salle, sieges, total)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)`,
      [reservationId, site.id, rep.id, numero, jeton, hache, titre, rep.date, heure, nomSalle, JSON.stringify(sieges), total]);
    await client.query('COMMIT');
  } catch (e) {
    await client.query('ROLLBACK').catch(() => {});
    if (e.code === '23505') throw new Refus("Un des sièges vient d'être réservé par quelqu'un d'autre. Choisissez-en un autre.", 409);
    throw e;
  } finally {
    client.release();
  }
  compter(`resa:${ip}`, JOUR);

  const billet = (await pool.query(`${SELECT_BILLET} WHERE b.reservation_id = $1`, [reservationId])).rows[0];
  const envoi = await envoyerBillet(site, billet);
  res.status(201).json({ billet: versBillet(billet), courriel_envoye: !!envoi.envoye });
}));

async function billetParJeton(jeton) {
  if (!estJeton(jeton)) throw new Refus('Billet introuvable.', 404);
  const b = (await pool.query(`${SELECT_BILLET} WHERE b.jeton = $1`, [jeton])).rows[0];
  if (!b) throw new Refus('Billet introuvable.', 404);
  return b;
}

router.get('/billet/:jeton', h(async (req, res) => {
  res.set('Cache-Control', 'no-store');
  res.json({ billet: versBillet(await billetParJeton(req.params.jeton)) });
}));

router.post('/billet/:jeton/annuler', h(async (req, res) => {
  const b = await billetParJeton(req.params.jeton);
  if (b.statut === 'annulee') throw new Refus('Cette réservation est déjà annulée.', 409);
  if (!versBillet(b).annulable) throw new Refus('Cette réservation ne peut plus être annulée en ligne. Contactez la salle.', 409);
  await pool.query(`UPDATE reservations SET statut = 'annulee' WHERE id = $1`, [b.reservation_id]);
  await liberer(b.reservation_id);
  res.json({ billet: versBillet({ ...b, statut: 'annulee' }) });
}));

// Retrouver : courriel + date + code. Même réponse qu'un billet existe ou non.
router.post('/retrouver', h(async (req, res) => {
  const body = req.body || {};
  const site = await siteSpectacle(body.site_id);
  const email = courriel(body.courriel);
  const date = /^\d{4}-\d{2}-\d{2}$/.test(body.date || '') ? body.date : '';
  const code = typeof body.code === 'string' && /^\d{6}$/.test(body.code) ? body.code : '';
  if (!email || !date || !code) throw new Refus('Entrez votre courriel, la date du spectacle et votre code à 6 chiffres.');

  const ip = req.ip || 'inconnue';
  const cles = [[`ret:${site.id}:${email}:${ip}`, 5, MIN15], [`retc:${site.id}:${email}`, 20, HEURE], [`reti:${ip}`, 30, HEURE]];
  if (cles.some(([k, max]) => compte(k) >= max)) throw new Refus('Trop d’essais. Réessayez dans 15 minutes ou contactez la salle.', 429);
  // Compté AVANT la vérification : des essais lancés en même temps ne passent pas sous la limite
  cles.forEach(([k, , fenetre]) => compter(k, fenetre));

  const r = await pool.query(
    `${SELECT_BILLET} WHERE b.site_id = $1 AND b.date_spectacle = $2 AND LOWER(r.email_client) = $3 ORDER BY b.reservation_id DESC LIMIT 10`,
    [site.id, date, email]);
  const trouves = [];
  for (const b of r.rows) if (await codeCorrect(code, b.code_hache)) trouves.push(versBillet(b));
  if (!trouves.length) throw new Refus('Aucun billet ne correspond à ces informations.', 404);
  compteurs.delete(cles[0][0]);
  res.set('Cache-Control', 'no-store');
  res.json({ billets: trouves });
}));

// Renvoie le lien à l'adresse de la réservation seulement (si le SMTP du gestionnaire est configuré)
router.post('/envoyer-lien', h(async (req, res) => {
  const body = req.body || {};
  const site = await siteSpectacle(body.site_id);
  const email = courriel(body.courriel);
  const date = /^\d{4}-\d{2}-\d{2}$/.test(body.date || '') ? body.date : '';
  if (!email || !date) throw new Refus('Entrez votre courriel et la date du spectacle.');
  if (!(await courrielActif(site.gestionnaire_id))) throw new Refus('L’envoi par courriel n’est pas offert. Contactez la salle.', 409);
  const ip = req.ip || 'inconnue';
  if (compte(`lien:${site.id}:${email}`) >= 3 || compte(`lieni:${ip}`) >= 10) throw new Refus('Trop de demandes. Réessayez plus tard.', 429);
  compter(`lien:${site.id}:${email}`, HEURE);
  compter(`lieni:${ip}`, HEURE);
  res.json({ message: 'Si une réservation correspond, le lien vient d’être envoyé à cette adresse.' });
  const r = await pool.query(
    `${SELECT_BILLET} WHERE b.site_id = $1 AND b.date_spectacle = $2 AND LOWER(r.email_client) = $3 AND r.statut <> 'annulee' LIMIT 5`,
    [site.id, date, email]);
  for (const b of r.rows) await envoyerBillet(site, b);
}));

// ═══ GESTIONNAIRE ═════════════════════════════════════════════════════════════

router.get('/gestion', authenticateToken, h(async (req, res) => {
  const site = (await pool.query('SELECT id, config, slug, domaine_custom, gestionnaire_id FROM sites WHERE gestionnaire_id = $1 AND template_id = $2 LIMIT 1', [req.user.id, TEMPLATE])).rows[0];
  if (!site) return res.json({ site_id: null, lien_site: '', courriel_actif: false, billets: [] });
  const r = await pool.query(`${SELECT_BILLET} WHERE b.site_id = $1 ORDER BY b.date_spectacle DESC, b.reservation_id DESC LIMIT 5000`, [site.id]);
  res.set('Cache-Control', 'no-store');
  res.json({
    site_id: site.id,
    lien_site: lienDuBillet(site, '').replace('/?billet=', ''),
    courriel_actif: await courrielActif(site.gestionnaire_id),
    billets: r.rows.map((b) => ({
      ...versBillet(b), id: b.reservation_id, representation_id: b.representation_id,
      courriel: b.email_client, telephone: b.telephone || '', notes: b.notes || '',
    })),
  });
}));

async function billetDuGestionnaire(id, gestionnaireId) {
  const n = entier(id);
  const b = n && (await pool.query(
    `${SELECT_BILLET} JOIN sites s ON s.id = b.site_id WHERE b.reservation_id = $1 AND s.gestionnaire_id = $2`,
    [n, gestionnaireId])).rows[0];
  if (!b) throw new Refus('Réservation introuvable.', 404);
  return b;
}

router.put('/gestion/billet/:id/annuler', authenticateToken, h(async (req, res) => {
  const b = await billetDuGestionnaire(req.params.id, req.user.id);
  await pool.query(`UPDATE reservations SET statut = 'annulee' WHERE id = $1`, [b.reservation_id]);
  await liberer(b.reservation_id);
  res.json({ succes: true });
}));

// Libère UN siège ; la réservation est annulée s'il n'en reste aucun
router.put('/gestion/billet/:id/liberer', authenticateToken, h(async (req, res) => {
  const b = await billetDuGestionnaire(req.params.id, req.user.id);
  if (b.statut === 'annulee') throw new Refus('Cette réservation est annulée.', 409);
  const rangee = String(req.body?.rangee ?? '');
  const numero = Number(req.body?.numero);
  const reste = (b.sieges || []).filter((s) => !(s.rangee === rangee && s.numero === numero));
  if (reste.length === (b.sieges || []).length) throw new Refus('Siège introuvable.', 404);
  const total = reste.length && reste.every((s) => s.prix !== null) ? Math.round(reste.reduce((t, s) => t + s.prix, 0) * 100) / 100 : null;
  await pool.query('DELETE FROM spectacle_places WHERE reservation_id = $1 AND rangee = $2 AND numero = $3', [b.reservation_id, rangee, numero]);
  if (!reste.length) {
    await pool.query(`UPDATE reservations SET statut = 'annulee' WHERE id = $1`, [b.reservation_id]);
  } else {
    await pool.query('UPDATE spectacle_billets SET sieges = $1, total = $2 WHERE reservation_id = $3', [JSON.stringify(reste), total, b.reservation_id]);
    await pool.query('UPDATE reservations SET nb_personnes = $1, montant = $2, objet_reserve = $3 WHERE id = $4',
      [reste.length, total, `${b.titre} — Sièges: ${reste.map((s) => `${s.rangee}${s.numero}`).join(', ')}`.slice(0, 250), b.reservation_id]);
  }
  res.json({ succes: true });
}));

router.put('/gestion/billet/:id/paiement', authenticateToken, h(async (req, res) => {
  const b = await billetDuGestionnaire(req.params.id, req.user.id);
  await pool.query('UPDATE reservations SET statut_paiement = $1 WHERE id = $2', [req.body?.paye ? 'recu' : null, b.reservation_id]);
  res.json({ succes: true });
}));

router.post('/gestion/billet/:id/envoyer', authenticateToken, h(async (req, res) => {
  const b = await billetDuGestionnaire(req.params.id, req.user.id);
  const site = await siteSpectacle(b.site_id);
  const envoi = await envoyerBillet(site, b);
  if (!envoi.envoye) throw new Refus('Courriel non envoyé : vérifiez la configuration SMTP.', 409);
  res.json({ succes: true });
}));

module.exports = router;