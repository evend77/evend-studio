// CHEMIN : services/boutiques_prix.js
// e-Vend Studio — Templates BOUTIQUE (solo) : GRILLE DE PRIX UNIQUE (paliers selon le nombre de produits actifs), réglée dans la page admin
// Templates → « Boutiques (tarifs) ». Même principe que la cagnotte : une seule source, lue par les 2 pages template et par le serveur.
//   • Une ligne unique dans boutiques_prix_reglages : paliers [{ nom, limite, prix }], devise, suffixe (ex. « / mois »).
//   • Tant que la grille est VIDE, les templates boutique-* éligibles gardent leurs paliers de « Prix Template » (templates_prix) comme avant.
//   • Dès qu'elle contient au moins un palier, elle s'applique à TOUS les templates boutique-* éligibles (affichage des prix + limite de produits actifs).
//   • La BOUTIQUE PERSONNALISÉE (boutique-perso) a sa propre grille « paliers_perso » (même forme), réglée dans la même page admin. Elle ne suit PAS
//     la grille commune ; tant que sa grille est vide, elle garde ses « Prix Template ».
//   • Le MONO-PRODUIT (boutique-simple) ne vend qu'un seul produit : pas de paliers, UN SEUL prix mensuel « prix_mono » (réglé dans la même
//     page admin). Vide (null) = aucun prix saisi. Lu en direct par la facturation (services/abonnement_calcul.js) et par les pages publiques.
// Aucun prix n'est écrit dans le code.

'use strict';

const pool = require('../db');
const { nettoyerTexte } = require('../utils/sanitize');

let _pret = null;
function pret() {
  if (!_pret) {
    _pret = (async () => {
      await pool.query(`CREATE TABLE IF NOT EXISTS boutiques_prix_reglages (
        id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
        paliers JSONB NOT NULL DEFAULT '[]'::jsonb,
        devise TEXT NOT NULL DEFAULT 'CAD',
        suffixe TEXT NOT NULL DEFAULT '/ mois',
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )`);
      await pool.query(`ALTER TABLE boutiques_prix_reglages ADD COLUMN IF NOT EXISTS paliers_perso JSONB NOT NULL DEFAULT '[]'::jsonb`);
      await pool.query('ALTER TABLE boutiques_prix_reglages ADD COLUMN IF NOT EXISTS prix_mono NUMERIC(10,2)');
      await pool.query('INSERT INTO boutiques_prix_reglages (id) VALUES (1) ON CONFLICT (id) DO NOTHING');
    })().catch((e) => { _pret = null; throw e; });
  }
  return _pret;
}

function lirePaliers(brut) {
  let p = brut;
  if (typeof p === 'string') { try { p = JSON.parse(p); } catch (e) { p = []; } }
  if (!Array.isArray(p)) return [];
  return p
    .map((x) => ({ nom: String((x && x.nom) || ''), limite: parseInt(x && x.limite, 10), prix: Number(x && x.prix) }))
    .filter((x) => Number.isInteger(x.limite) && x.limite > 0 && Number.isFinite(x.prix) && x.prix >= 0)
    .sort((a, b) => a.limite - b.limite);
}

async function reglages(db) {
  await pret();
  const r = await (db || pool).query('SELECT paliers, paliers_perso, prix_mono, devise, suffixe FROM boutiques_prix_reglages WHERE id = 1');
  const row = r.rows[0] || {};
  const mono = row.prix_mono === null || row.prix_mono === undefined ? NaN : Number(row.prix_mono);
  return {
    paliers: lirePaliers(row.paliers), paliers_perso: lirePaliers(row.paliers_perso),
    prix_mono: Number.isFinite(mono) && mono >= 0 ? mono : null,
    devise: row.devise || 'CAD', suffixe: row.suffixe || '',
  };
}

function formaterPrix(n, devise, suffixe) {
  const f = new Intl.NumberFormat('fr-CA', { style: 'currency', currency: devise || 'CAD', maximumFractionDigits: n % 1 === 0 ? 0 : 2 }).format(n);
  return suffixe ? `${f} ${suffixe}` : f;
}

// Même forme que les « Prix Template » : [{ label, limite, prix: « 14,99 $ / mois » }] (vide = pas de grille unique)
async function paliersPourLimites(db) {
  const rg = await reglages(db);
  return rg.paliers.map((p) => ({ label: p.nom || `${p.limite} produits`, limite: p.limite, prix: formaterPrix(p.prix, rg.devise, rg.suffixe) }));
}

// Boutique personnalisée : mêmes paliers, mais sa propre grille (vide = elle garde ses « Prix Template »)
async function paliersPersoPourLimites(db) {
  const rg = await reglages(db);
  return rg.paliers_perso.map((p) => ({ label: p.nom || `${p.limite} produits`, limite: p.limite, prix: formaterPrix(p.prix, rg.devise, rg.suffixe) }));
}

// Mono-produit : « À partir de » n'a pas de sens, c'est un prix unique. Retourne « 25,99 $ / mois » ou '' tant qu'il n'est pas saisi.
async function prixMonoTexte(db) {
  const rg = await reglages(db);
  return rg.prix_mono === null ? '' : formaterPrix(rg.prix_mono, rg.devise, rg.suffixe);
}

// Valide une liste de paliers (saisie admin). « etiq » précise de quelle grille il s'agit dans les messages d'erreur.
function validerPaliers(liste, etiq) {
  if (!Array.isArray(liste) || liste.length > 10) throw new Error(`Entre 0 et 10 paliers${etiq}.`);
  const vus = new Set();
  const paliers = [];
  for (const p of liste) {
    const limite = parseInt(p && p.limite, 10);
    const prix = (p && (p.prix === '' || p.prix === null || p.prix === undefined)) ? NaN : Number(String(p.prix).replace(',', '.'));
    if (!Number.isInteger(limite) || limite < 1 || limite > 100000) throw new Error(`Chaque palier doit avoir un nombre de produits entier (1 ou plus)${etiq}.`);
    if (!Number.isFinite(prix) || prix < 0 || prix > 5000) throw new Error(`Prix invalide pour le palier de ${limite} produits (entre 0 $ et 5000 $)${etiq}.`);
    if (vus.has(limite)) throw new Error(`Deux paliers ont la même limite (${limite} produits)${etiq}.`);
    vus.add(limite);
    const nom = nettoyerTexte(String((p && p.nom) || ''), 40).trim() || `${limite} produits`;
    paliers.push({ nom, limite, prix: Math.round(prix * 100) / 100 });
  }
  paliers.sort((a, b2) => a.limite - b2.limite);
  return paliers;
}

// Validation de la saisie admin. Retourne { paliers, paliers_perso, prix_mono, devise, suffixe } ou lance une Error (message affiché à l'admin).
// paliers_perso et prix_mono absents de la saisie = undefined (la valeur en place est conservée). prix_mono '' ou null = effacé.
function valider(b) {
  b = b || {};
  const paliers = validerPaliers(b.paliers, '');
  const paliers_perso = b.paliers_perso === undefined ? undefined : validerPaliers(b.paliers_perso, ' (boutique personnalisée)');
  let prix_mono;
  if (b.prix_mono !== undefined) {
    if (b.prix_mono === '' || b.prix_mono === null) prix_mono = null;
    else {
      const n = Number(String(b.prix_mono).replace(',', '.'));
      if (!Number.isFinite(n) || n < 0 || n > 5000) throw new Error('Prix invalide pour le Mono-produit (entre 0 $ et 5000 $).');
      prix_mono = Math.round(n * 100) / 100;
    }
  }
  const devise = String(b.devise || 'CAD').toUpperCase();
  if (!['CAD', 'USD'].includes(devise)) throw new Error('Devise non supportée.');
  const suffixe = nettoyerTexte(String(b.suffixe || ''), 20).trim();
  return { paliers, paliers_perso, prix_mono, devise, suffixe };
}

async function enregistrer(b) {
  await pret();
  const v = valider(b);
  const actuel = (v.paliers_perso === undefined || v.prix_mono === undefined) ? await reglages() : null;
  const perso = v.paliers_perso === undefined ? actuel.paliers_perso : v.paliers_perso;
  const mono = v.prix_mono === undefined ? actuel.prix_mono : v.prix_mono;
  await pool.query('UPDATE boutiques_prix_reglages SET paliers = $1, paliers_perso = $2, prix_mono = $3, devise = $4, suffixe = $5, updated_at = NOW() WHERE id = 1', [JSON.stringify(v.paliers), JSON.stringify(perso), mono, v.devise, v.suffixe]);
  return reglages();
}

// Ne suivent pas la grille commune : le Mono-produit (un seul produit : aucun palier) et la Boutique personnalisée (sa propre grille « paliers_perso »).
// Tous les autres templates boutique-* la suivent.
const PERSO = 'boutique-perso';
const MONO = 'boutique-simple';
const HORS_GRILLE = [MONO, PERSO];
const suitLaGrille = (templateId) => { const t = String(templateId || ''); return t.startsWith('boutique-') && !HORS_GRILLE.includes(t); };

module.exports = { HORS_GRILLE, PERSO, MONO, suitLaGrille, pret, reglages, paliersPourLimites, paliersPersoPourLimites, prixMonoTexte, formaterPrix, valider, enregistrer };