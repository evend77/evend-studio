// CHEMIN : routes/admin_progression.js
// e-Vend Studio — Admin : configuration de la progression d'inscription. Monté sur : /api/admin/progression
//   GET    /             → { etapes (toutes, même inactives), catalogue[], pages[], familles[], reglages }
//   POST   /             → crée une étape
//   PUT    /:id          → modifie une étape
//   DELETE /:id          → supprime une étape
//   POST   /reordonner   → body { ids: [3, 1, 2] } : nouvel ordre
//   PUT    /reglages     → body { image_merci, image_attente, titre_merci, texte_merci }
'use strict';

const express = require('express');
const pool = require('../db');
const { authenticateToken } = require('../middleware/auth');
const P = require('../services/progression');

const router = express.Router();
const estAdmin = (u) => !!u && (u.role === 'admin' || u.role === 'administration');
router.use(authenticateToken);
router.use((req, res, next) => (estAdmin(req.user) ? next() : res.status(403).json({ error: 'Accès refusé.' })));

const erreur = (res, ou, e) => { console.error(`❌ ${ou} :`, e.message); res.status(500).json({ error: 'Erreur serveur.' }); };

// Valide et nettoie le corps d'une étape. Retourne { ok, valeurs } ou { ok:false, error }.
function lireEtape(b, partiel) {
  const v = {}; b = b || {};
  const texte = (cle, max, requis) => {
    if (b[cle] === undefined) { if (requis && !partiel) throw new Error(`« ${cle} » est requis.`); return; }
    const s = String(b[cle] === null ? '' : b[cle]).replace(/\r/g, '').trim();
    if (requis && !s) throw new Error(`« ${cle} » ne peut pas être vide.`);
    if (s.length > max) throw new Error(`« ${cle} » est trop long (${max} caractères maximum).`);
    v[cle] = s;
  };
  try {
    texte('titre', 200, true);
    texte('description', 2000); texte('instructions', 4000); texte('texte_bouton', 60);
    if (b.page_cible !== undefined) {
      const p = b.page_cible === null ? '' : String(b.page_cible).trim();
      if (p && !P.ID_PAGE.test(p)) throw new Error('Page cible invalide.');
      v.page_cible = p || null;
    }
    if (b.verification !== undefined) {
      if (!Object.prototype.hasOwnProperty.call(P.CATALOGUE, b.verification)) throw new Error('Vérification inconnue.');
      v.verification = b.verification;
    }
    if (b.familles !== undefined) {
      const l = (Array.isArray(b.familles) ? b.familles : String(b.familles).split(',')).map((s) => String(s).trim()).filter(Boolean);
      if (!l.length || l.includes('*')) v.familles = '*';
      else { if (l.some((f) => !P.FAMILLES.includes(f))) throw new Error('Famille de template inconnue.'); v.familles = [...new Set(l)].join(','); }
    }
    for (const cle of ['obligatoire', 'actif']) if (b[cle] !== undefined) v[cle] = !!b[cle];
    if (b.bloque_par !== undefined) {
      const s = b.bloque_par === null ? '' : String(b.bloque_par).trim();
      if (s && !/^[a-z0-9_]{1,40}$/.test(s)) throw new Error('Étape préalable invalide.');
      v.bloque_par = s || null;
    }
    if (b.ordre !== undefined) { const o = parseInt(b.ordre, 10); if (!Number.isInteger(o) || o < 0 || o > 100000) throw new Error('Ordre invalide.'); v.ordre = o; }
  } catch (e) { return { ok: false, error: e.message }; }
  return { ok: true, valeurs: v };
}

router.get('/', async (req, res) => {
  try {
    await P.prete;
    const r = await pool.query('SELECT * FROM progression_etapes ORDER BY ordre, id');
    res.set('Cache-Control', 'no-store');
    res.json({ etapes: r.rows, catalogue: P.catalogue(), pages: P.PAGES, familles: P.FAMILLES, reglages: await P.reglages() });
  } catch (e) { erreur(res, 'GET admin/progression', e); }
});

router.post('/', async (req, res) => {
  const l = lireEtape(req.body, false);
  if (!l.ok) return res.status(400).json({ error: l.error });
  try {
    await P.prete;
    const v = { familles: '*', verification: 'manuel', obligatoire: true, actif: true, texte_bouton: 'Ouvrir cette étape', description: '', instructions: '', page_cible: null, bloque_par: null, ...l.valeurs };
    if (v.ordre === undefined) v.ordre = (await pool.query('SELECT COALESCE(MAX(ordre),0)+10 AS o FROM progression_etapes')).rows[0].o;
    if (!v.texte_bouton) v.texte_bouton = 'Ouvrir cette étape';
    const r = await pool.query(
      `INSERT INTO progression_etapes (familles, ordre, titre, description, instructions, page_cible, texte_bouton, verification, obligatoire, actif, bloque_par)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING *`,
      [v.familles, v.ordre, v.titre, v.description, v.instructions, v.page_cible, v.texte_bouton, v.verification, v.obligatoire, v.actif, v.bloque_par]);
    // Code interne pour les étapes créées ici : permet de les utiliser comme « étape préalable » d'une autre.
    const e2 = await pool.query(`UPDATE progression_etapes SET code = 'perso_' || id WHERE id = $1 AND code IS NULL RETURNING *`, [r.rows[0].id]);
    res.json({ success: true, etape: e2.rows[0] || r.rows[0] });
  } catch (e) { erreur(res, 'POST admin/progression', e); }
});

router.post('/reordonner', async (req, res) => {
  const ids = Array.isArray(req.body && req.body.ids) ? req.body.ids.map((x) => parseInt(x, 10)) : [];
  if (!ids.length || ids.length > 500 || ids.some((x) => !Number.isInteger(x)) || new Set(ids).size !== ids.length) return res.status(400).json({ error: 'Liste invalide.' });
  const client = await pool.connect();
  try {
    await P.prete;
    await client.query('BEGIN');
    for (let i = 0; i < ids.length; i++) await client.query('UPDATE progression_etapes SET ordre = $1, updated_at = NOW() WHERE id = $2', [(i + 1) * 10, ids[i]]);
    await client.query('COMMIT');
    res.json({ success: true });
  } catch (e) { await client.query('ROLLBACK').catch(() => {}); erreur(res, 'POST admin/progression/reordonner', e); }
  finally { client.release(); }
});

router.put('/reglages', async (req, res) => {
  const b = req.body || {};
  const aEnregistrer = [];
  for (const cle of ['image_merci', 'image_attente']) {
    if (b[cle] === undefined) continue;
    const u = String(b[cle] || '').trim();
    if (u && !/^https:\/\/[^\s"'<>]{4,500}$/.test(u)) return res.status(400).json({ error: `« ${cle} » doit être une adresse https valide.` });
    aEnregistrer.push([`progression_${cle}`, u]);
  }
  for (const [cle, max] of [['titre_merci', 150], ['texte_merci', 500]]) {
    if (b[cle] === undefined) continue;
    const s = String(b[cle] || '').trim();
    if (s.length > max) return res.status(400).json({ error: `« ${cle} » est trop long.` });
    aEnregistrer.push([`progression_${cle}`, s]);
  }
  try {
    await P.prete;
    for (const [cle, valeur] of aEnregistrer) {
      await pool.query(`INSERT INTO parametres (cle, valeur, updated_at) VALUES ($1,$2,NOW()) ON CONFLICT (cle) DO UPDATE SET valeur = EXCLUDED.valeur, updated_at = NOW()`, [cle, valeur]);
    }
    res.json({ success: true, reglages: await P.reglages() });
  } catch (e) { erreur(res, 'PUT admin/progression/reglages', e); }
});

router.put('/:id', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'Identifiant invalide.' });
  const l = lireEtape(req.body, true);
  if (!l.ok) return res.status(400).json({ error: l.error });
  const cles = Object.keys(l.valeurs);
  if (!cles.length) return res.status(400).json({ error: 'Rien à modifier.' });
  try {
    await P.prete;
    const sets = cles.map((c, i) => `${c} = $${i + 2}`).join(', ');   // les clés viennent de lireEtape (liste fermée), jamais du client
    const r = await pool.query(`UPDATE progression_etapes SET ${sets}, updated_at = NOW() WHERE id = $1 RETURNING *`, [id, ...cles.map((c) => l.valeurs[c])]);
    if (!r.rows[0]) return res.status(404).json({ error: 'Étape introuvable.' });
    res.json({ success: true, etape: r.rows[0] });
  } catch (e) { erreur(res, 'PUT admin/progression', e); }
});

router.delete('/:id', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'Identifiant invalide.' });
  try {
    await P.prete;
    const r = await pool.query('DELETE FROM progression_etapes WHERE id = $1', [id]);
    if (!r.rowCount) return res.status(404).json({ error: 'Étape introuvable.' });
    res.json({ success: true });
  } catch (e) { erreur(res, 'DELETE admin/progression', e); }
});

module.exports = router;