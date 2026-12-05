// CHEMIN : routes/vitrines_contact.js
// e-Vend Studio — Messages des sites VITRINE (système parallèle : ni les boutiques ni le multivendeur ne passent ici).
// AUCUN courriel n'est envoyé et il n'y a AUCUN plafond mensuel : le message est enregistré dans messages_contact et lu dans
// le tableau de bord (MESSAGERIE). Le gestionnaire répond avec son propre logiciel de courriel.
//
// Monté dans server.js sur : /api/vitrines-contact
//   POST   /                         public : un visiteur envoie un message
//   GET    /count                    gestionnaire → { non_lus }
//   GET    /messages?page=&filtre=tous|non_lus|lus&q=
//   PUT    /messages/lire-tous
//   PUT    /messages/:id/lu          { lu: true|false }
//   DELETE /messages/:id

'use strict';

const express = require('express');
const pool = require('../db');
const { authenticateToken } = require('../middleware/auth');
const { nettoyerTexte } = require('../utils/sanitize');
const { getListeMots } = require('./blacklist_contact');
const { estVitrine } = require('../services/vitrines_templates');
const { siteVisible } = require('../services/acces_site');   // site suspendu (admin) ou abonnement impayé : plus de messages

const router = express.Router();

// ── Anti-spam ────────────────────────────────────────────────────────────────
const FENETRE = 24 * 60 * 60 * 1000;
const MAX_PAR_IP = 30;        // assez haut pour des invités sur le même Wi-Fi
const MAX_PAR_COURRIEL = 5;   // par adresse d'expéditeur
const MAX_PAR_GESTIONNAIRE = 100;   // messages reçus par un même site en 24 h (compté dans la base : survit au redémarrage)
const DELAI_MIN = 3000;
const DELAI_MAX = 24 * 60 * 60 * 1000;

const compteurs = new Map();
setInterval(() => {
  const maintenant = Date.now();
  for (const [cle, liste] of compteurs) {
    const reste = liste.filter(t => maintenant - t < FENETRE);
    if (reste.length) compteurs.set(cle, reste); else compteurs.delete(cle);
  }
}, 60 * 60 * 1000).unref();

function limiteAtteinte(cle, max) {
  const maintenant = Date.now();
  const liste = (compteurs.get(cle) || []).filter(t => maintenant - t < FENETRE);
  compteurs.set(cle, liste);
  return liste.length >= max;
}
const compter = (cle) => compteurs.set(cle, [...(compteurs.get(cle) || []), Date.now()]);

const COURRIEL = /^[^\s@<>"',;:()\[\]\\]+@[^\s@<>"',;:()\[\]\\]+\.[^\s@<>"',;:()\[\]\\]{2,}$/;

const texte = (v, max) => (typeof v === 'string' ? nettoyerTexte(v.slice(0, max * 3), max) : '');
const ligne = (v, max) => (typeof v === 'string' ? texte(v.replace(/[\r\n\t\u2028\u2029]+/g, ' '), max) : '');

function entier(v) {
  const n = Number(v);
  return Number.isInteger(n) && n > 0 && n < 2147483647 ? n : null;
}

// Champs propres au template : 10 maximum, jamais d'objet imbriqué
function champsSupplementaires(v) {
  const sortie = Object.create(null);
  if (!Array.isArray(v)) return {};
  for (const c of v.slice(0, 10)) {
    if (!c || typeof c !== 'object' || Array.isArray(c)) continue;
    const label = ligne(c.label, 60);
    const valeur = ['string', 'number', 'boolean'].includes(typeof c.valeur) ? ligne(String(c.valeur), 500) : '';
    if (label && valeur && !['__proto__', 'constructor', 'prototype'].includes(label)) sortie[label] = valeur;
  }
  return { ...sortie };
}

const h = (fn) => async (req, res) => {
  try { await fn(req, res); }
  catch (e) {
    console.error('[vitrines_contact]', req.method, req.path, e && e.message ? e.message : e);
    if (!res.headersSent) res.status(500).json({ message: 'Erreur serveur.', error: 'Erreur serveur' });
  }
};

// ── PUBLIC : envoi d'un message ──────────────────────────────────────────────
router.post('/', h(async (req, res) => {
  const b = (req.body && typeof req.body === 'object' && !Array.isArray(req.body)) ? req.body : {};
  const ip = req.ip || 'inconnue';
  const ok = () => res.json({ succes: true, message: 'Message envoyé avec succès.' });
  const refus = (code, message) => res.status(code).json({ message });

  // Robots : on répond « envoyé » sans rien enregistrer
  if (b.honeypot !== undefined && b.honeypot !== null && String(b.honeypot).trim() !== '') return ok();
  // Temps passé sur le formulaire. « duree_ms » est mesurée par le navigateur lui-même : une horloge
  // mal réglée n'a aucun effet. « form_start_time » ne sert plus qu'aux pages encore en cache.
  const fourni = (v) => v !== undefined && v !== null && v !== '';
  let duree = null;
  if (fourni(b.duree_ms)) duree = Number(b.duree_ms);
  else if (fourni(b.form_start_time)) duree = Date.now() - Number(b.form_start_time);
  if (duree !== null) {
    if (!Number.isFinite(duree)) return refus(400, 'Formulaire invalide.');
    if (duree < DELAI_MIN) return ok();
    if (duree > DELAI_MAX) return refus(400, 'Formulaire expiré. Rafraîchissez la page et réessayez.');
  }
  if (limiteAtteinte('ip:' + ip, MAX_PAR_IP)) return refus(429, 'Trop de messages. Réessayez plus tard.');

  const nom = ligne(b.nom_expediteur, 100);
  const courriel = typeof b.email_expediteur === 'string' ? b.email_expediteur.trim().toLowerCase().slice(0, 254) : '';
  const message = texte(typeof b.message === 'string' ? b.message.replace(/\r\n?/g, '\n') : '', 5000);
  const sujet = ligne(b.sujet, 200);
  const telephone = typeof b.telephone === 'string' ? b.telephone.replace(/[^0-9+()\-. #xX]/g, '').trim().slice(0, 30) : '';
  const gestionnaireId = entier(b.vendeur_id);
  const champs = champsSupplementaires(b.champs_extra);

  if (nom.length < 2) return refus(400, 'Nom invalide (2 à 100 caractères).');
  if (!COURRIEL.test(courriel)) return refus(400, 'Adresse courriel invalide.');
  if (message.length < 10) return refus(400, 'Message trop court (minimum 10 caractères).');
  if (typeof b.message === 'string' && b.message.trim().length > 5000) return refus(400, 'Message trop long (maximum 5000 caractères).');
  if (!gestionnaireId) return refus(400, 'Destinataire non spécifié.');

  const mots = await getListeMots();
  const aVerifier = [nom, sujet, message, ...Object.entries(champs).map(([k, v]) => `${k} ${v}`)].join('\n').toLowerCase();
  if (mots.some(m => aVerifier.includes(m))) return refus(400, 'Message invalide.');
  if (message.length > 15 && new Set(message.toLowerCase()).size < 3) return refus(400, 'Message invalide.');

  if (limiteAtteinte('courriel:' + courriel, MAX_PAR_COURRIEL)) return refus(429, 'Trop de messages avec cette adresse. Réessayez plus tard.');

  const site = await pool.query(
    `SELECT s.template_id FROM sites s JOIN gestionnaires g ON g.id = s.gestionnaire_id
      WHERE g.id = $1 AND g.statut = 'actif'`, [gestionnaireId]);
  if (!site.rows.some(r => estVitrine(r.template_id)) || !(await siteVisible(gestionnaireId))) return refus(404, 'Destinataire introuvable.');

  // Plafond par gestionnaire : personne ne peut inonder la boîte d'un site, même avec des IP et des courriels différents
  const recus = await pool.query(
    `SELECT COUNT(*)::int AS n FROM messages_contact WHERE gestionnaire_id = $1 AND created_at > NOW() - INTERVAL '24 hours'`, [gestionnaireId]);
  if (recus.rows[0].n >= MAX_PAR_GESTIONNAIRE) return refus(429, "Ce site ne peut pas recevoir de nouveaux messages pour le moment. Réessayez plus tard.");

  await pool.query(
    `INSERT INTO messages_contact (gestionnaire_id, nom, email, telephone, sujet, message, champs_supplementaires)
     VALUES ($1, $2, $3, $4, $5, $6, $7)`,
    [gestionnaireId, nom, courriel, telephone || null, sujet || null, message, JSON.stringify(champs)]);
  compter('ip:' + ip);
  compter('courriel:' + courriel);
  return ok();
}));

// ── GESTIONNAIRE : sa boîte de réception (identifiant lu dans le jeton, jamais dans l'adresse) ──
const gestionnaireSeul = [authenticateToken, (req, res, next) => {
  const gid = req.user && req.user.role === 'gestionnaire' ? entier(req.user.id) : null;
  if (!gid) return res.status(403).json({ error: 'Accès refusé' });
  req.gid = gid;
  next();
}];

const nonLus = async (gid) =>
  (await pool.query('SELECT COUNT(*)::int AS n FROM messages_contact WHERE gestionnaire_id = $1 AND lu IS NOT TRUE', [gid])).rows[0].n;

router.get('/count', gestionnaireSeul, h(async (req, res) => res.json({ non_lus: await nonLus(req.gid) })));

router.get('/messages', gestionnaireSeul, h(async (req, res) => {
  const page = Math.min(entier(req.query.page) || 1, 10000);
  const limite = 20;
  const params = [req.gid];
  let ou = 'gestionnaire_id = $1';
  if (req.query.filtre === 'non_lus') ou += ' AND lu IS NOT TRUE';
  else if (req.query.filtre === 'lus') ou += ' AND lu IS TRUE';
  const q = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 100) : '';
  if (q) {
    params.push('%' + q.replace(/[\\%_]/g, '\\$&') + '%');
    ou += " AND (nom ILIKE $2 OR email ILIKE $2 OR COALESCE(sujet,'') ILIKE $2 OR message ILIKE $2)";
  }
  const total = (await pool.query(`SELECT COUNT(*)::int AS n FROM messages_contact WHERE ${ou}`, params)).rows[0].n;
  const r = await pool.query(
    `SELECT id, nom, email, telephone, sujet, message, champs_supplementaires, lu, created_at
       FROM messages_contact WHERE ${ou} ORDER BY created_at DESC, id DESC LIMIT ${limite} OFFSET ${(page - 1) * limite}`, params);
  res.json({ messages: r.rows, total, page, pages: Math.max(1, Math.ceil(total / limite)), non_lus: await nonLus(req.gid) });
}));

router.put('/messages/lire-tous', gestionnaireSeul, h(async (req, res) => {
  await pool.query('UPDATE messages_contact SET lu = true WHERE gestionnaire_id = $1 AND lu IS NOT TRUE', [req.gid]);
  res.json({ success: true });
}));

router.put('/messages/:id/lu', gestionnaireSeul, h(async (req, res) => {
  const id = entier(req.params.id);
  const r = id ? await pool.query('UPDATE messages_contact SET lu = $3 WHERE id = $1 AND gestionnaire_id = $2',
    [id, req.gid, !(req.body && req.body.lu === false)]) : null;
  if (!r || !r.rowCount) return res.status(404).json({ error: 'Message introuvable' });
  res.json({ success: true });
}));

router.delete('/messages/:id', gestionnaireSeul, h(async (req, res) => {
  const id = entier(req.params.id);
  const r = id ? await pool.query('DELETE FROM messages_contact WHERE id = $1 AND gestionnaire_id = $2', [id, req.gid]) : null;
  if (!r || !r.rowCount) return res.status(404).json({ error: 'Message introuvable' });
  res.json({ success: true });
}));

module.exports = router;