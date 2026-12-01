// CHEMIN : routes/sieges.js
// e-Vend Studio — Spectacle & Billets : sièges par représentation, billets, « Retrouver mon billet », tableau de bord.
// Les salles et les représentations sont lues dans sites.config.spectacle (page de configuration du template).
// Les tables ci-dessous sont créées automatiquement. Les courriels partent UNIQUEMENT par le SMTP du gestionnaire.
//
// Monté dans server.js sur : /api/sieges
//   Public : GET /public/:siteId · GET /public/:siteId/places/:repId · POST /reserver · GET /billet/:jeton
//            POST /billet/:jeton/annuler|payer|verifier · POST /retrouver · POST /envoyer-lien
// Paiement en ligne : add-on « Vitrine Réservation » + mode choisi dans la config + Stripe/PayPal de
// « Config paiement ». Montant calculé ici ; sièges retenus le temps de payer ; rien n'est cru du navigateur.
//   Gestionnaire : GET /gestion · PUT /gestion/billet/:id/annuler|liberer|paiement · POST /gestion/billet/:id/envoyer

'use strict';

const express = require('express');
const crypto = require('crypto');
const router = express.Router();
const pool = require('../db');
const { authenticateToken } = require('../middleware/auth');
const { nettoyerTexte } = require('../utils/sanitize');
const courriels = require('../services/studio_courriels');
const { appelPaypal, paypalDuSite } = require('../utils/paypal');
const { calculerTaxesParSite } = require('../src/utils/taxes');
const outilsStripe = () => require('./paiements').outils;

const TEMPLATE = 'reservation-spectacle';
const FUSEAU = 'America/Toronto';
const RETENUE_MIN = 35;      // sièges retenus pendant le paiement
const SESSION_MIN = 31;      // durée de la page Stripe (minimum imposé par Stripe : 30)
const RETENUE_MAX_H = 2;     // au-delà, il faut refaire la réservation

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
      // Paiement en ligne (colonnes ajoutées aux tables déjà créées)
      for (const col of ['expire_le TIMESTAMPTZ', 'url_page TEXT', 'stripe_session TEXT', 'paypal_ordre TEXT', 'moyen_paye TEXT', 'reference_paiement TEXT', 'montant_ttc NUMERIC(10,2)']) {
        await pool.query(`ALTER TABLE spectacle_billets ADD COLUMN IF NOT EXISTS ${col}`);
      }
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
    if (!Array.isArray(c.rangees) || !d || Number.isNaN(d.getTime())) return { salles: [], representations: [], max: 6, nom: c.nomEntreprise || '', mode: 'sur_place' };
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
  const mode = ['en_ligne', 'choix'].includes(s.modePaiement) ? s.modePaiement : 'sur_place';
  return { salles, representations, max, nom: s.nomEntreprise || '', mode };
}

async function siteSpectacle(siteId) {
  const id = entier(siteId);
  if (!id) throw new Refus('Site introuvable.', 404);
  const r = (await pool.query('SELECT id, gestionnaire_id, template_id, config, slug, domaine_custom, domaine_perso, sous_domaine, domaine_statut FROM sites WHERE id = $1', [id])).rows[0];
  if (!r || r.template_id !== TEMPLATE) throw new Refus('Site introuvable.', 404);
  return r;
}

async function courrielActif(gestionnaireId) {
  try { const cfg = await courriels.chargerSmtp(gestionnaireId); return !!(cfg && cfg.actif); } catch { return false; }
}

const hoteComplet = (v) => { const x = String(v || '').trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, ''); return x && !x.includes('.') ? `${x}.e-vendstudio.ca` : x; };

// Adresse de la page où le visiteur a réservé, acceptée seulement si elle appartient à CE site
function pageDuSite(req, site) {
  const permis = new Set(['e-vendstudio.ca', 'www.e-vendstudio.ca']);
  for (const v of [site.slug, site.sous_domaine, site.domaine_perso, site.domaine_custom]) {
    const hote = hoteComplet(v);
    if (hote) { permis.add(hote); permis.add(hote.startsWith('www.') ? hote.slice(4) : `www.${hote}`); }
  }
  for (const brut of [req.get('referer'), req.get('origin')]) {
    try {
      const u = new URL(brut);
      const apercu = u.searchParams.get('vendeurId'); // page /site-preview?vendeurId=…
      if (u.protocol === 'https:' && permis.has(u.hostname)) return `${u.origin}${u.pathname}${/^\d+$/.test(apercu || '') ? `?vendeurId=${apercu}` : ''}`;
    } catch { /* en-tête absent */ }
  }
  // Même ordre que « Voir mon site » du tableau de bord : domaine personnel, sinon sous-domaine
  const perso = site.domaine_statut !== 'suspendu' ? site.domaine_perso : null;
  const hote = hoteComplet(perso || site.sous_domaine || site.domaine_custom || site.slug);
  return hote ? `https://${hote}/` : '';
}

const lienDuBillet = (site, b) => {
  const base = b.url_page || pageDuSite({ get: () => undefined }, site);
  return base ? `${base}${base.includes('?') ? '&' : '?'}billet=${b.jeton}` : '';
};

const enAttente = (b) => b.statut === 'en_attente' && !!b.expire_le && b.statut_paiement !== 'recu';

function versBillet(b) {
  const annulee = b.statut === 'annulee';
  const paye = b.statut_paiement === 'recu';
  const rembourse = b.statut_paiement === 'rembourse';
  const attente = enAttente(b);
  return {
    numero: b.numero, jeton: b.jeton, titre: b.titre, date: b.date_spectacle, heure: b.heure, salle: b.salle,
    nom: b.nom_client, sieges: b.sieges, total: b.total === null ? null : Number(b.total),
    statut: b.statut, paye, rembourse, attente,
    expire: attente ? new Date(b.expire_le).toISOString() : null,
    moyen_paye: b.moyen_paye || null,
    montant_en_ligne: b.montant_ttc === null || b.montant_ttc === undefined ? null : Number(b.montant_ttc),
    annulable: !annulee && !paye && !rembourse && aVenir(b.date_spectacle, b.heure),
  };
}

const SELECT_BILLET = `SELECT b.*, r.nom_client, r.email_client, r.telephone, r.notes, r.statut, r.statut_paiement
  FROM spectacle_billets b JOIN reservations r ON r.id = b.reservation_id`;

async function envoyerBillet(site, b) {
  const lien = lienDuBillet(site, b);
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

// ═══ PAIEMENT EN LIGNE ════════════════════════════════════════════════════════

const parId = async (id) => (await pool.query(`${SELECT_BILLET} WHERE b.reservation_id = $1`, [id])).rows[0];
const siteDuBillet = async (b) => siteSpectacle(b.site_id);

// Une seule opération de paiement à la fois par réservation (retour du client, webhook, expiration)
const files = new Map();
function enFile(id, fn) {
  const suite = (files.get(id) || Promise.resolve()).catch(() => {}).then(fn);
  files.set(id, suite);
  suite.catch(() => {}).finally(() => { if (files.get(id) === suite) files.delete(id); });
  return suite;
}

async function optionsPaiement(site) {
  const r = (await pool.query(
    `SELECT reservation_ecole, stripe_account_id, stripe_verifie
     FROM options_gestionnaire WHERE gestionnaire_id = $1`, [site.gestionnaire_id])).rows[0] || {};
  const addon = !!r.reservation_ecole;
  return {
    addon,
    compte: r.stripe_account_id,
    stripe: !!(r.stripe_account_id && r.stripe_verifie),
    paypal: !!(await paypalDuSite(site.id).catch(() => null)),
  };
}

// Ce qui est offert au visiteur selon le choix du gestionnaire et ce qui est réellement configuré
async function moyensOfferts(site) {
  const { mode } = lireSpectacle(site.config);
  if (mode === 'sur_place') return { sur_place: true, stripe: false, paypal: false };
  const o = await optionsPaiement(site);
  // Sans l'add-on : réservation et paiement sur place
  if (!o.addon) return { sur_place: true, stripe: false, paypal: false };
  // « En ligne obligatoire » sans Stripe ni PayPal : aucune réservation (jamais gratuit par accident)
  return { sur_place: mode === 'choix', stripe: o.stripe, paypal: o.paypal };
}

async function stripeDuSite(site) {
  const o = await optionsPaiement(site);
  if (!o.compte) return null;
  const { chargerConfigAdmin, getStripePlateforme, creerTauxTaxeStripe } = outilsStripe();
  return { stripe: getStripePlateforme(await chargerConfigAdmin()), compte: { stripeAccount: o.compte }, creerTauxTaxeStripe };
}

async function confirmerPaiement(id, { moyen, reference, montant }) {
  const maj = await pool.query(
    `UPDATE reservations SET statut = CASE WHEN statut = 'en_attente' THEN 'confirmee' ELSE statut END,
       statut_paiement = 'recu', stripe_payment_intent_id = COALESCE($2, stripe_payment_intent_id)
     WHERE id = $1 AND statut_paiement IS DISTINCT FROM 'recu' AND statut_paiement IS DISTINCT FROM 'rembourse'
     RETURNING statut`, [id, moyen === 'stripe' ? reference : null]);
  if (!maj.rows.length) return;
  await pool.query('UPDATE spectacle_billets SET moyen_paye = $2, reference_paiement = $3, montant_ttc = $4, expire_le = NULL WHERE reservation_id = $1',
    [id, moyen, reference, montant]);
  console.log(`✅ [spectacle] réservation #${id} payée (${moyen})`);
  if (maj.rows[0].statut === 'annulee') return; // payée après annulation : à rembourser (visible au tableau de bord)
  const b = await parId(id);
  await envoyerBillet(await siteDuBillet(b), b);
}

// Demande à Stripe où en est la page de paiement ; confirme si elle est payée
async function lireStripe(site, b) {
  if (!b.stripe_session) return { etat: 'aucune' };
  const s = await stripeDuSite(site);
  if (!s) throw new Error('Stripe indisponible');
  const session = await s.stripe.checkout.sessions.retrieve(b.stripe_session, s.compte);
  if (session.payment_status === 'paid' && session.metadata?.reservation_id === String(b.reservation_id)) {
    await confirmerPaiement(b.reservation_id, { moyen: 'stripe', reference: session.payment_intent, montant: session.amount_total / 100 });
    return { etat: 'payee' };
  }
  return { etat: session.status, s };
}

// Ferme la page Stripe encore ouverte. Retourne true si elle s'est avérée PAYÉE.
async function fermerStripe(site, b) {
  const r = await lireStripe(site, b);
  if (r.etat === 'open') await r.s.stripe.checkout.sessions.expire(b.stripe_session, r.s.compte);
  return r.etat === 'payee';
}

const montantEgal = (m, b) => m && m.currency_code === 'CAD' && Number(m.value).toFixed(2) === Number(b.montant_ttc).toFixed(2);

// Lit la commande PayPal et l'encaisse si le client l'a approuvée (encaisser = false : lecture seulement)
async function lirePaypal(site, b, encaisser) {
  if (!b.paypal_ordre) return { etat: 'aucune' };
  const identifiants = await paypalDuSite(site.id);
  if (!identifiants) throw new Error('PayPal indisponible');
  const lue = await appelPaypal(identifiants, 'GET', `/v2/checkout/orders/${b.paypal_ordre}`);
  const unite = lue.data?.purchase_units?.[0];
  if (!lue.ok) { if (lue.status === 404) return { etat: 'aucune' }; throw new Error(`PayPal ${lue.status}`); }
  if (unite?.custom_id !== `spectacle:${b.reservation_id}` || !montantEgal(unite.amount, b)) return { etat: 'invalide' };
  let capture = unite.payments?.captures?.[0];
  if (!capture && encaisser && lue.data.status === 'APPROVED') {
    const r = await appelPaypal(identifiants, 'POST', `/v2/checkout/orders/${b.paypal_ordre}/capture`, {}, { 'PayPal-Request-Id': `spk-${b.reservation_id}-${b.paypal_ordre}` });
    if (r.data?.details?.[0]?.issue === 'INSTRUMENT_DECLINED') return { etat: 'refusee' };
    capture = r.ok ? r.data?.purchase_units?.[0]?.payments?.captures?.[0] : null;
  }
  if (capture?.status === 'COMPLETED' && montantEgal(capture.amount, b)) {
    await confirmerPaiement(b.reservation_id, { moyen: 'paypal', reference: capture.id, montant: Number(capture.amount.value) });
    return { etat: 'payee' };
  }
  if (capture?.status === 'PENDING') {
    await pool.query(`UPDATE spectacle_billets SET expire_le = NOW() + INTERVAL '3 days' WHERE reservation_id = $1`, [b.reservation_id]);
    return { etat: 'en_traitement' };
  }
  return { etat: 'non_payee' };
}

async function annulerRetenue(id) {
  const r = await pool.query(`UPDATE reservations SET statut = 'annulee' WHERE id = $1 AND statut = 'en_attente' RETURNING id`, [id]);
  if (r.rows.length) await liberer(id);
}

// Libère les sièges dont le paiement n'a pas été fait à temps (après vérification chez Stripe / PayPal)
function expirerUn(id) {
  return enFile(id, async () => {
    const b = await parId(id);
    if (!b || !enAttente(b) || new Date(b.expire_le) > new Date()) return;
    try {
      const site = await siteDuBillet(b);
      if (await fermerStripe(site, b)) return;
      const p = await lirePaypal(site, b, false);
      if (p.etat === 'payee' || p.etat === 'en_traitement') return;
    } catch (e) {
      console.error('[spectacle] expiration', id, e.message);
      // Impossible à vérifier : on réessaie, mais jamais au-delà de 3 h
      if (Date.now() - new Date(b.expire_le).getTime() < 3 * HEURE) return;
    }
    await annulerRetenue(id);
  });
}

async function expirer(siteId) {
  const r = await pool.query(
    `SELECT b.reservation_id FROM spectacle_billets b JOIN reservations r ON r.id = b.reservation_id
     WHERE r.statut = 'en_attente' AND b.expire_le < NOW() ${siteId ? 'AND b.site_id = $1' : ''} LIMIT 50`,
    siteId ? [siteId] : []);
  for (const x of r.rows) await expirerUn(x.reservation_id);
}
setInterval(() => { pret().then(() => expirer()).catch((e) => console.error('[spectacle] expiration', e.message)); }, 5 * 60 * 1000).unref();

// Ouvre la page de paiement Stripe ou PayPal et retourne son adresse (à appeler dans enFile)
async function ouvrirPaiement(site, id, moyen) {
  let b = await parId(id);
  if (!b || !enAttente(b)) throw new Refus('Cette réservation n’est plus à payer.', 409);
  if (!(await moyensOfferts(site))[moyen]) throw new Refus('Ce moyen de paiement n’est pas offert.', 409);
  if (Date.now() - new Date(b.created_at).getTime() > RETENUE_MAX_H * HEURE) throw new Refus('Le délai est écoulé. Refaites votre réservation.', 409);
  // Ne jamais laisser deux pages de paiement actives
  if (b.stripe_session && await fermerStripe(site, b)) throw new Refus('Cette réservation est déjà payée.', 409);
  if (b.paypal_ordre) {
    const p = await lirePaypal(site, b, false);
    if (p.etat === 'payee' || p.etat === 'en_traitement') throw new Refus('Un paiement PayPal est déjà fait ou en traitement.', 409);
  }
  await pool.query(`UPDATE spectacle_billets SET expire_le = NOW() + ($2 || ' minutes')::interval, stripe_session = NULL, paypal_ordre = NULL WHERE reservation_id = $1`, [id, RETENUE_MIN]);

  const retour = lienDuBillet(site, b);
  if (!retour) throw new Refus('Paiement indisponible pour ce site.', 409);
  const nom = `${b.titre} — ${b.date_spectacle} — Sièges ${(b.sieges || []).map((s) => `${s.rangee}${s.numero}`).join(', ')}`;
  const sousTotal = Number(b.total);
  const taxes = await calculerTaxesParSite(pool, sousTotal, site.id);
  const total = Number(taxes?.total ?? sousTotal).toFixed(2);
  await pool.query('UPDATE spectacle_billets SET montant_ttc = $2 WHERE reservation_id = $1', [id, total]);

  if (moyen === 'stripe') {
    const s = await stripeDuSite(site);
    if (!s) throw new Refus('Stripe n’est pas disponible.', 409);
    const taux = await s.creerTauxTaxeStripe(s.stripe, s.compte.stripeAccount, taxes);
    const session = await s.stripe.checkout.sessions.create({
      mode: 'payment',
      payment_method_types: ['card'],
      line_items: [{ price_data: { currency: 'cad', unit_amount: Math.round(sousTotal * 100), product_data: { name: nom.slice(0, 250) } }, quantity: 1, tax_rates: taux.length ? taux : undefined }],
      customer_email: b.email_client,
      metadata: { type: 'spectacle', reservation_id: String(id) },
      expires_at: Math.floor(Date.now() / 1000) + SESSION_MIN * 60,
      success_url: `${retour}&paiement=stripe`,
      cancel_url: `${retour}&paiement=annule`,
    }, s.compte);
    await pool.query('UPDATE spectacle_billets SET stripe_session = $2 WHERE reservation_id = $1', [id, session.id]);
    return session.url;
  }

  const identifiants = await paypalDuSite(site.id);
  const r = await appelPaypal(identifiants, 'POST', '/v2/checkout/orders', {
    intent: 'CAPTURE',
    purchase_units: [{ custom_id: `spectacle:${id}`, description: Array.from(nom).slice(0, 120).join(''), amount: { currency_code: 'CAD', value: total } }],
    application_context: { shipping_preference: 'NO_SHIPPING', user_action: 'PAY_NOW', return_url: `${retour}&paiement=paypal`, cancel_url: `${retour}&paiement=annule` },
  });
  const lien = (r.data?.links || []).find((l) => l.rel === 'approve' || l.rel === 'payer-action');
  if (!r.ok || !r.data.id || !lien) throw new Error(`PayPal : commande refusée (${r.status})`);
  await pool.query('UPDATE spectacle_billets SET paypal_ordre = $2 WHERE reservation_id = $1', [id, r.data.id]);
  return lien.href;
}

// Webhook Stripe (routes/webhooks_paiements_stripe.js) : filet de sécurité si le client ne revient pas sur le site
async function confirmerSessionStripe(session) {
  await pret();
  const id = entier(session?.metadata?.reservation_id);
  if (!id || session.payment_status !== 'paid') return;
  await enFile(id, async () => {
    const b = await parId(id);
    if (!b || b.stripe_session !== session.id) return;
    await confirmerPaiement(id, { moyen: 'stripe', reference: session.payment_intent, montant: session.amount_total / 100 });
  });
}

// ═══ PUBLIC ═══════════════════════════════════════════════════════════════════

router.get('/public/:siteId', h(async (req, res) => {
  const site = await siteSpectacle(req.params.siteId);
  const { representations } = lireSpectacle(site.config);
  const moyens = await moyensOfferts(site);
  const possible = moyens.sur_place || moyens.stripe || moyens.paypal;
  if (moyens.stripe || moyens.paypal) {
    moyens.taxes = !!(await calculerTaxesParSite(pool, 100, site.id).catch(() => null))?.taxable;
  }
  res.json({
    courriel_actif: await courrielActif(site.gestionnaire_id),
    moyens,
    ouvertes: possible ? representations.filter((r) => aVenir(r.date, r.heure)).map((r) => r.id) : [],
  });
}));

// Sièges pris : seulement rangée et numéro, jamais de nom
router.get('/public/:siteId/places/:repId', h(async (req, res) => {
  const site = await siteSpectacle(req.params.siteId);
  await expirer(site.id);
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
  const offerts = await moyensOfferts(site);
  const demande = ['stripe', 'paypal'].includes(b.moyen) ? b.moyen : 'sur_place';
  const moyen = total === 0 ? 'sur_place' : demande; // gratuit : rien à payer
  if (total === 0 ? !(offerts.sur_place || offerts.stripe || offerts.paypal) : !offerts[moyen]) throw new Refus('Ce mode de réservation n’est pas offert.', 409);
  const enLigne = moyen !== 'sur_place';
  if (enLigne && total === null) throw new Refus('Le prix de ces sièges n’est pas défini : paiement en ligne impossible.', 409);
  await expirer(site.id);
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
       VALUES ($1,$2,$3,$4,$5,$6,$6,$7,$8,$11,'spectacle',$9,$10)
       RETURNING id`,
      [site.id, site.gestionnaire_id, nom, email, telephone || null, quand, sieges.length, notes || null,
        `${titre} — Sièges: ${libelle}`.slice(0, 250), total, enLigne ? 'en_attente' : 'confirmee']);
    reservationId = r.rows[0].id;
    for (const s of sieges) {
      await client.query(
        'INSERT INTO spectacle_places (site_id, representation_id, rangee, numero, reservation_id) VALUES ($1,$2,$3,$4,$5)',
        [site.id, rep.id, s.rangee, s.numero, reservationId]);
    }
    numero = `${reservationId}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    await client.query(
      `INSERT INTO spectacle_billets (reservation_id, site_id, representation_id, numero, jeton, code_hache, titre, date_spectacle, heure, salle, sieges, total, url_page, expire_le)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13, CASE WHEN $14::boolean THEN NOW() + ($15 || ' minutes')::interval END)`,
      [reservationId, site.id, rep.id, numero, jeton, hache, titre, rep.date, heure, nomSalle, JSON.stringify(sieges), total, pageDuSite(req, site) || null, enLigne, RETENUE_MIN]);
    await client.query('COMMIT');
  } catch (e) {
    await client.query('ROLLBACK').catch(() => {});
    if (e.code === '23505') throw new Refus("Un des sièges vient d'être réservé par quelqu'un d'autre. Choisissez-en un autre.", 409);
    throw e;
  } finally {
    client.release();
  }
  compter(`resa:${ip}`, JOUR);

  if (enLigne) {
    let redirection;
    try { redirection = await enFile(reservationId, () => ouvrirPaiement(site, reservationId, moyen)); }
    catch (e) {
      await annulerRetenue(reservationId);
      if (e instanceof Refus) throw e;
      console.error('[spectacle] ouverture du paiement', e.message);
      throw new Refus('Le paiement en ligne est indisponible pour le moment. Réessayez.', 502);
    }
    return res.status(201).json({ billet: versBillet(await parId(reservationId)), redirection });
  }

  const billet = await parId(reservationId);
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
  const { reservation_id: id } = await billetParJeton(req.params.jeton);
  await enFile(id, async () => {
    const b = await parId(id);
    if (b.statut === 'annulee') throw new Refus('Cette réservation est déjà annulée.', 409);
    if (!versBillet(b).annulable) throw new Refus('Cette réservation ne peut plus être annulée en ligne. Contactez la salle.', 409);
    if (enAttente(b)) {
      const site = await siteDuBillet(b);
      if (await fermerStripe(site, b)) throw new Refus('Le paiement vient d’être reçu. Contactez la salle.', 409);
      const p = await lirePaypal(site, b, false);
      if (p.etat === 'payee' || p.etat === 'en_traitement') throw new Refus('Le paiement vient d’être reçu. Contactez la salle.', 409);
    }
    await pool.query(`UPDATE reservations SET statut = 'annulee' WHERE id = $1`, [id]);
    await liberer(id);
  });
  res.json({ billet: versBillet(await parId(id)) });
}));

// Reprendre un paiement non complété
router.post('/billet/:jeton/payer', h(async (req, res) => {
  const b = await billetParJeton(req.params.jeton);
  const moyen = req.body?.moyen === 'paypal' ? 'paypal' : 'stripe';
  const ip = req.ip || 'inconnue';
  if (compte(`pay:${b.reservation_id}`) >= 10 || compte(`payi:${ip}`) >= 40) throw new Refus('Trop d’essais. Réessayez plus tard.', 429);
  compter(`pay:${b.reservation_id}`, HEURE);
  compter(`payi:${ip}`, HEURE);
  const site = await siteDuBillet(b);
  const redirection = await enFile(b.reservation_id, () => ouvrirPaiement(site, b.reservation_id, moyen));
  res.json({ redirection });
}));

// Au retour de Stripe / PayPal : on vérifie chez eux (le navigateur ne décide rien)
router.post('/billet/:jeton/verifier', h(async (req, res) => {
  const { reservation_id: id } = await billetParJeton(req.params.jeton);
  const ip = req.ip || 'inconnue';
  if (compte(`ver:${ip}`) >= 60) throw new Refus('Trop d’essais. Réessayez plus tard.', 429);
  compter(`ver:${ip}`, HEURE);
  const etat = await enFile(id, async () => {
    const b = await parId(id);
    if (b.statut_paiement === 'recu') return 'payee';
    const site = await siteDuBillet(b);
    if (b.stripe_session) return (await lireStripe(site, b)).etat;
    // PayPal n'est encaissé que si les sièges sont encore retenus
    return (await lirePaypal(site, b, enAttente(b))).etat;
  });
  res.set('Cache-Control', 'no-store');
  res.json({ billet: versBillet(await parId(id)), etat });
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
  const site = (await pool.query('SELECT id, config, slug, domaine_custom, domaine_perso, sous_domaine, domaine_statut, gestionnaire_id FROM sites WHERE gestionnaire_id = $1 AND template_id = $2 LIMIT 1', [req.user.id, TEMPLATE])).rows[0];
  if (!site) return res.json({ site_id: null, courriel_actif: false, paiement: null, billets: [] });
  await expirer(site.id);
  const r = await pool.query(`${SELECT_BILLET} WHERE b.site_id = $1 ORDER BY b.date_spectacle DESC, b.reservation_id DESC LIMIT 5000`, [site.id]);
  res.set('Cache-Control', 'no-store');
  res.json({
    site_id: site.id,
    paiement: { mode: lireSpectacle(site.config).mode, ...(await optionsPaiement(site).then(({ addon, stripe, paypal }) => ({ addon, stripe, paypal }))) },
    courriel_actif: await courrielActif(site.gestionnaire_id),
    billets: r.rows.map((b) => ({
      ...versBillet(b), id: b.reservation_id, representation_id: b.representation_id,
      courriel: b.email_client, telephone: b.telephone || '', notes: b.notes || '', lien: lienDuBillet(site, b),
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
  const { reservation_id: id } = await billetDuGestionnaire(req.params.id, req.user.id);
  await enFile(id, async () => {
    const b = await parId(id);
    if (enAttente(b)) {
      // Ferme la page Stripe pour que le client ne paie pas une réservation annulée
      try { await fermerStripe(await siteDuBillet(b), b); } catch (e) { console.error('[spectacle] annulation', e.message); }
    }
    await pool.query(`UPDATE reservations SET statut = 'annulee' WHERE id = $1`, [id]);
    await liberer(id);
  });
  res.json({ succes: true });
}));

// Libère UN siège ; la réservation est annulée s'il n'en reste aucun
router.put('/gestion/billet/:id/liberer', authenticateToken, h(async (req, res) => {
  const b = await billetDuGestionnaire(req.params.id, req.user.id);
  if (b.statut === 'annulee') throw new Refus('Cette réservation est annulée.', 409);
  if (enAttente(b)) throw new Refus('Paiement en cours : annulez la réservation complète, ou attendez.', 409);
  const rangee = String(req.body?.rangee ?? '');
  const numero = Number(req.body?.numero);
  const reste = (b.sieges || []).filter((s) => !(s.rangee === rangee && s.numero === numero));
  if (reste.length === (b.sieges || []).length) throw new Refus('Siège introuvable.', 404);
  // Déjà payée : le montant reçu ne change pas (le remboursement se fait chez Stripe / PayPal)
  const total = b.statut_paiement === 'recu' ? b.total
    : reste.length && reste.every((s) => s.prix !== null) ? Math.round(reste.reduce((t, s) => t + s.prix, 0) * 100) / 100 : null;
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
  if (req.body?.rembourse) {
    // Après un remboursement fait chez Stripe / PayPal : la ligne sort de la liste « à rembourser »
    if (b.statut !== 'annulee' || b.statut_paiement !== 'recu') throw new Refus('Annulez d’abord la réservation payée.', 409);
    await pool.query(`UPDATE reservations SET statut_paiement = 'rembourse' WHERE id = $1`, [b.reservation_id]);
    return res.json({ succes: true });
  }
  if (b.moyen_paye || enAttente(b)) throw new Refus('Cette réservation est gérée par le paiement en ligne.', 409);
  await pool.query('UPDATE reservations SET statut_paiement = $1 WHERE id = $2', [req.body?.paye ? 'recu' : null, b.reservation_id]);
  res.json({ succes: true });
}));

router.post('/gestion/billet/:id/envoyer', authenticateToken, h(async (req, res) => {
  const b = await billetDuGestionnaire(req.params.id, req.user.id);
  const site = await siteSpectacle(b.site_id);
  if (enAttente(b) || b.statut === 'annulee') throw new Refus('Pas de billet à envoyer pour cette réservation.', 409);
  const envoi = await envoyerBillet(site, b);
  if (!envoi.envoye) throw new Refus('Courriel non envoyé : vérifiez la configuration SMTP.', 409);
  res.json({ succes: true });
}));

module.exports = router;
module.exports.confirmerSessionStripe = confirmerSessionStripe;