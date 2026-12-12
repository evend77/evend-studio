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
const { nettoyerBoutiquePerso } = require('./nettoyage_boutique_perso');

const CLES_VITRINES = ['portfolio', 'cv', 'carte', 'evenement', 'vitrineRetro', 'bureau92', 'gameretro', 'garderie', 'cahier', 'ingenierie', 'cinema', 'studiojeux', 'terminal', 'egypte', 'nettoyage', 'lunetterie', 'pourvoirie', 'voyage', 'comptable', 'informatique', 'electricien', 'fete', 'friperie', 'plombier', 'serrurier', 'residence', 'magicien', 'transporteur', 'proEntrepreneur', 'proTech', 'proBeaute', 'proMariage', 'proSante', 'paysager', 'avocat', 'resto', 'salon', 'bistro', 'foodtruck', 'boulangerie', 'yoga', 'coach', 'ecoleLangues', 'piano', 'ecoleDanse', 'ecolePeinture', 'ecoleCuisine', 'equitation', 'agricole', 'formationWeb', 'spectacle', 'reservationTable', 'priseRdv'];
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

// ── Formulaire de contact personnalisé (sites.config.formulaireVitrine) : LISTE FERMÉE ──
// Même liste que POLICES_FORMULAIRE dans src/addons/contact/formulairePersoVitrine.ts
const POLICES_FORMULAIRE = ['', "'Inter',sans-serif", "'Poppins',sans-serif", "'Georgia',serif", "'Cormorant Garamond',serif", "'Courier New',monospace"];
const TYPES_CHAMP = ['text', 'email', 'tel', 'select', 'textarea', 'checkbox', 'date', 'time'];
const MAX_CHAMPS_FORMULAIRE = 30;
const MAX_OPTIONS_CHAMP = 30;

const ligneForm = (v, max) => (typeof v === 'string' ? nettoyerTexte(v.replace(/[\r\n\t\u2028\u2029]+/g, ' '), max) : '');
const couleurForm = (v) => (typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v) ? v : '');

function nettoyerFormulaireVitrine(brut) {
  if (!brut || typeof brut !== 'object' || Array.isArray(brut)) return undefined;
  const champs = [];
  const ids = new Set();
  for (const c of (Array.isArray(brut.champs) ? brut.champs : []).slice(0, MAX_CHAMPS_FORMULAIRE)) {
    if (!c || typeof c !== 'object' || Array.isArray(c)) continue;
    const id = typeof c.id === 'string' && /^[A-Za-z0-9_]{1,40}$/.test(c.id) && !CLES_INTERDITES.includes(c.id) ? c.id : '';
    if (!id || ids.has(id)) continue;
    ids.add(id);
    const champ = {
      id,
      type: TYPES_CHAMP.includes(c.type) ? c.type : 'text',
      label: ligneForm(c.label, 100),
      placeholder: ligneForm(c.placeholder, 150),
      requis: c.requis === true,
      largeurPleine: c.largeurPleine === true,
    };
    if (Array.isArray(c.options)) champ.options = c.options.filter(o => typeof o === 'string').slice(0, MAX_OPTIONS_CHAMP).map(o => ligneForm(o, 100));
    if (typeof c.min === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(c.min)) champ.min = c.min;
    if (typeof c.defaut === 'string') champ.defaut = ligneForm(c.defaut, 100);
    champs.push(champ);
  }
  return {
    actif: brut.actif !== false,
    titre: ligneForm(brut.titre, 120),
    sousTitre: ligneForm(brut.sousTitre, 300),
    boutonTexte: ligneForm(brut.boutonTexte, 60),
    messageSuccesTitre: ligneForm(brut.messageSuccesTitre, 120),
    messageSuccesTexte: ligneForm(brut.messageSuccesTexte, 500),
    couleurTexte: couleurForm(brut.couleurTexte),
    couleurAccent: couleurForm(brut.couleurAccent),
    police: POLICES_FORMULAIRE.includes(brut.police) ? brut.police : '',
    tailleTexte: ['petit', 'moyen', 'grand'].includes(brut.tailleTexte) ? brut.tailleTexte : '',
    champs,
  };
}

function nettoyerConfigVitrine(config) {
  if (!config || typeof config !== 'object' || Array.isArray(config)) return config;
  const sortie = { ...config };
  for (const cle of CLES_VITRINES) {
    if (Object.prototype.hasOwnProperty.call(sortie, cle)) sortie[cle] = nettoyerValeur(sortie[cle]);
  }
  // Formulaire de contact personnalisé : liste fermée (clés, types, longueurs). Si le contenu n'est pas un objet, il est retiré.
  if (Object.prototype.hasOwnProperty.call(sortie, 'formulaireVitrine')) {
    const f = nettoyerFormulaireVitrine(sortie.formulaireVitrine);
    if (f === undefined) delete sortie.formulaireVitrine; else sortie.formulaireVitrine = f;
  }
  // Page personnalisée : règles plus strictes (liste fermée), voir nettoyage_page_perso.js
  if (Object.prototype.hasOwnProperty.call(sortie, 'pagePerso')) sortie.pagePerso = nettoyerPagePerso(sortie.pagePerso);
  // Boutique personnalisée (template boutique-perso) : liste fermée aussi, voir nettoyage_boutique_perso.js
  if (Object.prototype.hasOwnProperty.call(sortie, 'boutiquePerso')) sortie.boutiquePerso = nettoyerBoutiquePerso(sortie.boutiquePerso);
  return sortie;
}

module.exports = { nettoyerConfigVitrine };