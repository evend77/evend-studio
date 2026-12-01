// CHEMIN : services/nettoyage_config_vitrine.js
// e-Vend Studio — Nettoie le contenu des vitrines AVANT l'enregistrement dans sites.config.
//   • Textes : utils/sanitize.js (aucune balise HTML).
//   • Adresses web : pas de sanitize-html (il abîmerait les « & » des liens), seulement < > " et caractères de contrôle.
//   • Adresses « javascript: » et « data: » (sauf image) : effacées.
// ⚠️ Seulement les clés listées : les autres templates gardent leur HTML (blogue, politiques…).
//    Quand un template est régularisé, ajouter sa clé ici.

'use strict';

const { nettoyerTexte } = require('../utils/sanitize');
const { nettoyerPagePerso } = require('./nettoyage_page_perso');

const CLES_VITRINES = ['portfolio', 'cv', 'carte', 'evenement', 'vitrineRetro', 'bureau92', 'gameretro', 'proEntrepreneur', 'proTech', 'proBeaute', 'proMariage', 'proSante', 'paysager', 'avocat', 'resto', 'salon', 'bistro', 'foodtruck', 'boulangerie', 'yoga', 'coach', 'ecoleLangues', 'piano', 'ecoleDanse', 'ecolePeinture', 'ecoleCuisine', 'equitation', 'agricole', 'formationWeb', 'spectacle', 'reservationTable', 'priseRdv', 'formulaireVitrine'];
const CLES_INTERDITES = ['__proto__', 'constructor', 'prototype'];
const MAX_TEXTE = 20000;
const MAX_ELEMENTS = 500;
const MAX_PROFONDEUR = 8;

// « javascript: alert(1) » (avec une espace) : on ajoute une espace avant les deux-points. L'adresse ne s'exécute plus
// et un vrai texte comme « JavaScript: les bases » est conservé. Fait APRÈS le retrait des balises.
function neutraliserScript(s) {
  const sonde = s.replace(/[\t\n\r]/g, '').replace(/^[\u0000-\u0020]+/, '');
  return /^(javascript|vbscript):/i.test(sonde) ? s.replace(':', ' :') : s;
}

function nettoyerChaine(v) {
  const t = v.trim();
  if (/^(javascript|vbscript):\S/i.test(t) || /^data:(?!image\/)[a-z]+\//i.test(t)) return '';
  if (/^(https?:\/\/|\/|data:image\/)\S*$/i.test(t)) return t.replace(/[<>"\u0000-\u001F\u007F]/g, '').slice(0, MAX_TEXTE);
  if (!t) return v.slice(0, MAX_TEXTE);
  // Les espaces et retours de ligne au début et à la fin sont conservés
  const debut = v.match(/^\s*/)[0];
  const fin = v.match(/\s*$/)[0];
  return neutraliserScript(debut + nettoyerTexte(v, MAX_TEXTE) + fin);
}

function nettoyerValeur(v, profondeur = 0) {
  if (typeof v === 'string') return nettoyerChaine(v);
  if (v === null || typeof v !== 'object') return v;
  if (profondeur >= MAX_PROFONDEUR) return null;
  if (Array.isArray(v)) return v.slice(0, MAX_ELEMENTS).map(x => nettoyerValeur(x, profondeur + 1));
  const propre = {};
  for (const [k, x] of Object.entries(v)) {
    if (!CLES_INTERDITES.includes(k)) propre[k] = nettoyerValeur(x, profondeur + 1);
  }
  return propre;
}

function nettoyerConfigVitrine(config) {
  if (!config || typeof config !== 'object' || Array.isArray(config)) return config;
  const sortie = { ...config };
  for (const cle of CLES_VITRINES) {
    if (Object.prototype.hasOwnProperty.call(sortie, cle)) sortie[cle] = nettoyerValeur(sortie[cle]);
  }
  // Page personnalisée : règles plus strictes (liste fermée), voir nettoyage_page_perso.js
  if (Object.prototype.hasOwnProperty.call(sortie, 'pagePerso')) sortie.pagePerso = nettoyerPagePerso(sortie.pagePerso);
  return sortie;
}

module.exports = { nettoyerConfigVitrine };