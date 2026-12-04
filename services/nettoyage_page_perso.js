// CHEMIN : services/nettoyage_page_perso.js
// e-Vend Studio — Protection de la « Page personnalisée » (sites.config.pagePerso) AVANT l'enregistrement.
// Liste FERMÉE : seuls les blocs et les champs écrits ici sont conservés, tout le reste est rejeté.
//   • Textes : utils/sanitize.js (aucune balise HTML).
//   • Liens : http et https seulement. Images : https, http ou adresse du site (/...).
//   • Couleurs : #RRGGBB seulement. Choix (police, alignement...) : valeurs prévues seulement.
// ⚠️ À CHAQUE NOUVEAU BLOC : l'ajouter dans BLOCS (les réglages de section sont ajoutés d'eux-mêmes), sinon il disparaît à l'enregistrement.

'use strict';

const crypto = require('crypto');
const { nettoyerTexte } = require('../utils/sanitize');

const MAX_BLOCS = 30;
const MAX_PHOTOS = 12;
const MAX_ANNONCES = 5;   // ⚠️ même limite que MAX_ANNONCES dans src/templates/pagePersoCommun.ts
const MAX_OCTETS = 200 * 1024;
const MAX_ADRESSE = 1000;

const COULEURS_DEFAUT = {
  couleurPrincipale: '#c9a96e',
  couleurSecondaire: '#1a1a1a',
  couleurFond: '#ffffff',
  couleurTexte: '#222222',
  couleurTexteBouton: '#ffffff',
};

const objet = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
// Liste d'éléments : au plus « max », chacun reconstruit champ par champ
const liste = (v, max, element) => (Array.isArray(v) ? v : []).slice(0, max).map((x) => element(objet(x)));
const texte = (v, max) => (typeof v === 'string' ? nettoyerTexte(v, max) : '');
const choix = (v, permis) => (permis.includes(v) ? v : permis[0]);
const couleur = (v, defaut) => (typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v) ? v : defaut);

// Caractères refusés dans une adresse : guillemets, chevrons, barre inversée, espaces et caractères de contrôle
const INTERDITS = /[\u0000- \u007F"'<>\\`]/;

function adresseWeb(v) {
  try {
    const u = new URL(v);
    return (u.protocol === 'https:' || u.protocol === 'http:') && !u.username && !u.password;
  } catch {
    return false;
  }
}

// Lien d'un bouton : « https://... » ou « monsite.ca/page » (complété en https). Rien d'autre.
function lien(v) {
  if (typeof v !== 'string') return '';
  let t = v.trim();
  if (!t || t.length > MAX_ADRESSE || INTERDITS.test(t)) return '';
  if (!/^https?:\/\//i.test(t)) {
    if (!/^[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}([/?#].*)?$/i.test(t)) return '';
    t = `https://${t}`;
  }
  return adresseWeb(t) ? t : '';
}

// Vidéo : YouTube ou Vimeo seulement (même règle que lecteurVideo dans pagePersoCommun.ts)
function video(v) {
  const t = lien(v);
  return /^https?:\/\/(?:(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:[^#\s]*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)[A-Za-z0-9_-]{11}|(?:www\.|player\.)?vimeo\.com\/(?:video\/)?\d{5,12})(?:[?&#/]\S*)?$/.test(t) ? t : '';
}

// Adresse d'une image : web, ou fichier du site (« /... », mais pas « //autre-site »)
function image(v) {
  if (typeof v !== 'string') return '';
  const t = v.trim().replace(/ /g, '%20');
  if (!t || t.length > MAX_ADRESSE || INTERDITS.test(t)) return '';
  if (/^\/(?!\/)/.test(t)) return t;
  return /^https?:\/\//i.test(t) && adresseWeb(t) ? t : '';
}

// Formes du bord. ⚠️ Même liste que FORMES dans src/templates/pagePersoCommun.ts
const FORMES = ['aucune', 'inclinaison', 'courbe', 'courbeAsym', 'triangle', 'fleche', 'livre', 'vague', 'vagues', 'nuages', 'zigzag', 'pointes', 'pyramides', 'courbesSup', 'vaguesSup', 'eventail', 'montagnes'];
const entier = (v, min, max, defaut) => {
  const n = typeof v === 'number' && Number.isFinite(v) ? Math.round(v) : defaut;
  return Math.max(min, Math.min(max, n));
};

// Date et heure « AAAA-MM-JJTHH:mm » (calendrier valide, années 2000 à 2100), sinon vide
const dateHeure = (v) => {
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(v)) return '';
  const t = Date.parse(`${v}:00Z`);
  const a = Number(v.slice(0, 4));
  // Le va-et-vient vérifie le calendrier (le 31 février est refusé)
  return Number.isFinite(t) && new Date(t).toISOString().slice(0, 16) === v && a >= 2000 && a <= 2100 ? v : '';
};

// Photos : coins et ombre
// Effets au survol : listes fermées. ⚠️ Mêmes valeurs que dans src/templates/BlocsPagePerso.tsx
const SURVOL = ['aucune', 'soulevement', 'agrandissement', 'inclinaison', 'ombre', 'zoom', 'eclaircir', 'assombrir', 'lueur', 'voile', '3d'];
const SURVOL_BOUTON = ['aucune', 'soulevement', 'agrandissement', 'ombre', 'lueur', 'brille', 'fleche'];
const APPARITIONS = ['aucune', 'fondu', 'bas', 'gauche', 'droite', 'zoom', 'cascade'];
const survol = (p) => ({ survol: choix(p.survol, SURVOL), survolForce: choix(p.survolForce, ['moyenne', 'legere', 'forte']), survolCouleur: couleur(p.survolCouleur, '') });
const photo = (p) => ({ coins: choix(p.coins, ['standard', 'aucun', 'arrondi', 'tres']), ombre: choix(p.ombre, ['non', 'oui']), grosseur: choix(p.grosseur, ['grand', 'moyen', 'petit']), ...survol(p) });
const listePhotos = (v) => (Array.isArray(v) ? v : []).slice(0, MAX_PHOTOS).map((x) => ({ url: image(objet(x).url), legende: texte(objet(x).legende, 150) }));

// Polices : liste fermée. ⚠️ Mêmes clés que POLICES dans src/templates/pagePersoCommun.ts (la première est la police par défaut)
const POLICES = ['moderne', 'roboto', 'opensans', 'montserrat', 'poppins', 'lato', 'nunito', 'raleway', 'quicksand', 'oswald', 'bebas', 'classique', 'merriweather', 'lora', 'cormorant', 'abril', 'manuscrite', 'caveat', 'pacifico', 'georgia', 'machine'];
const POLICES_OU_VIDE = ['', ...POLICES];
const POIDS = ['auto', 'normal', 'gras'];
const GROSSEURS = ['moyen', 'petit', 'grand', 'tres'];

// Réglages communs à toutes les sections (sauf le séparateur)
const section = (p) => ({
  titrePerso: p.titrePerso === true,
  titrePolice: choix(p.titrePolice, POLICES_OU_VIDE),
  titreTaille: choix(p.titreTaille, GROSSEURS),
  titrePoids: choix(p.titrePoids, POIDS),
  titreItalique: p.titreItalique === true,
  titreSouligne: p.titreSouligne === true,
  titreCouleur: couleur(p.titreCouleur, ''),
  textePerso: p.textePerso === true,
  textePolice: choix(p.textePolice, POLICES_OU_VIDE),
  texteTaille: choix(p.texteTaille, GROSSEURS),
  textePoids: choix(p.textePoids, POIDS),
  texteItalique: p.texteItalique === true,
  texteSouligne: p.texteSouligne === true,
  texteCouleur: couleur(p.texteCouleur, ''),
  texteInterligne: choix(p.texteInterligne, ['auto', 'serre', 'aere']),
  fond: couleur(p.fond, ''),
  forme: choix(p.forme, FORMES),
  formeHauteur: entier(p.formeHauteur, 20, 200, 60),
  formeRetourner: p.formeRetourner === true,
  espacement: choix(p.espacement, ['moyen', 'petit', 'grand']),
  apparition: choix(p.apparition, APPARITIONS),
  apparitionVitesse: choix(p.apparitionVitesse, ['moyenne', 'lente', 'rapide']),
});

const BLOCS = {
  Titre: (p) => ({
    surtitre: texte(p.surtitre, 80),
    titre: texte(p.titre, 150),
    sousTitre: texte(p.sousTitre, 300),
    alignement: choix(p.alignement, ['centre', 'gauche', 'droite']),
  }),
  TexteImage: (p) => ({
    titre: texte(p.titre, 150),
    texte: texte(p.texte, 3000),
    photoUrl: image(p.photoUrl),
    photoAlt: texte(p.photoAlt, 150),
    position: choix(p.position, ['droite', 'gauche']),
    boutonTexte: texte(p.boutonTexte, 40),
    boutonLien: lien(p.boutonLien),
    survolBouton: choix(p.survolBouton, SURVOL_BOUTON),
    ...photo(p),
  }),
  Galerie: (p) => ({
    titre: texte(p.titre, 150),
    photos: listePhotos(p.photos),
    ...photo(p),
  }),
  Colonnes: (p) => ({
    titre: texte(p.titre, 150),
    nombre: choix(p.nombre, ['3', '2']),
    ratio: choix(p.ratio, ['4-3', '16-9', '1-1']),
    alignement: choix(p.alignement, ['centre', 'gauche']),
    coins: choix(p.coins, ['standard', 'aucun', 'arrondi', 'tres']),
    bordure: choix(p.bordure, ['non', 'oui']),
    ombre: choix(p.ombre, ['non', 'oui']),
    ecart: choix(p.ecart, ['moyen', 'petit', 'grand']),
    formeBouton: choix(p.formeBouton, ['plein', 'contour']),
    coinsBouton: choix(p.coinsBouton, ['standard', 'droit', 'pilule']),
    ...survol(p),
    survolBouton: choix(p.survolBouton, SURVOL_BOUTON),
    colonnes: liste(p.colonnes, 3, (x) => ({
      photoUrl: image(x.photoUrl),
      photoAlt: texte(x.photoAlt, 150),
      titre: texte(x.titre, 100),
      texte: texte(x.texte, 600),
      boutonTexte: texte(x.boutonTexte, 40),
      boutonLien: lien(x.boutonLien),
      fond: couleur(x.fond, ''),
      couleurTexte: couleur(x.couleurTexte, ''),
      couleurBouton: couleur(x.couleurBouton, ''),
      ordre: choix(x.ordre, ['photoHaut', 'photoBas']),
    })),
  }),
  Carrousel: (p) => ({
    titre: texte(p.titre, 150),
    photos: listePhotos(p.photos),
    ratio: choix(p.ratio, ['16-9', '4-3', '1-1']),
    lecture: choix(p.lecture, ['non', 'oui']),
    delai: choix(p.delai, ['6', '4', '8', '10']),
    visibles: choix(p.visibles, ['1', '2', '3', '4']),
    vitesse: choix(p.vitesse, ['moyenne', 'lente', 'rapide']),
    direction: choix(p.direction, ['droite', 'gauche']),
    espace: choix(p.espace, ['moyen', 'petit', 'grand']),
    ...photo(p),
  }),
  Services: (p) => ({
    titre: texte(p.titre, 150),
    introduction: texte(p.introduction, 500),
    services: liste(p.services, 20, (x) => ({ nom: texte(x.nom, 100), description: texte(x.description, 300), prix: texte(x.prix, 40) })),
  }),
  Horaires: (p) => ({
    titre: texte(p.titre, 150),
    jours: liste(p.jours, 10, (x) => ({ jour: texte(x.jour, 40), heures: texte(x.heures, 60) })),
    note: texte(p.note, 200),
  }),
  Temoignages: (p) => ({
    titre: texte(p.titre, 150),
    temoignages: liste(p.temoignages, 8, (x) => ({ texte: texte(x.texte, 600), nom: texte(x.nom, 80), precision: texte(x.precision, 80) })),
  }),
  FAQ: (p) => ({
    titre: texte(p.titre, 150),
    questions: liste(p.questions, 20, (x) => ({ question: texte(x.question, 200), reponse: texte(x.reponse, 1000) })),
  }),
  Video: (p) => ({
    titre: texte(p.titre, 150),
    lien: video(p.lien),
    legende: texte(p.legende, 200),
  }),
  // Add-ons : seulement des textes. L'activation de l'add-on n'est jamais lue d'ici.
  Contact: (p) => ({
    titre: texte(p.titre, 150),
    introduction: texte(p.introduction, 500),
    boutonTexte: texte(p.boutonTexte, 40),
    confirmation: texte(p.confirmation, 200),
  }),
  Reservation: (p) => ({ surtitre: texte(p.surtitre, 80), titre: texte(p.titre, 150) }),
  Abonnement: (p) => ({ surtitre: texte(p.surtitre, 80), titre: texte(p.titre, 150) }),
  Sponsors: (p) => ({ titre: texte(p.titre, 150) }),
  Bandeau: (p) => ({
    annonces: liste(p.annonces, MAX_ANNONCES, (a) => ({
      texte: texte(a.texte, 150),
      photoUrl: image(a.photoUrl),
      photoAlt: texte(a.photoAlt, 150),
      place: choix(a.place, ['gauche', 'droite']),
      lien: lien(a.lien),
    })),
    mode: choix(p.mode, ['defilant', 'change', 'fixe']),
    vitesse: choix(p.vitesse, ['moyenne', 'lente', 'rapide']),
    direction: choix(p.direction, ['gauche', 'droite']),
    delai: choix(p.delai, ['5', '3', '8', '10']),
    fleches: choix(p.fleches, ['oui', 'non']),
    hauteur: choix(p.hauteur, ['moyen', 'petit', 'grand']),
    fondType: choix(p.fondType, ['uni', 'degrade']),
    fond: couleur(p.fond, '#1f2937'),
    fond2: couleur(p.fond2, '#4b5563'),
    sens: choix(p.sens, ['horizontal', 'vertical', 'diagonal']),
    couleurTexte: couleur(p.couleurTexte, ''),
    tailleTexte: choix(p.tailleTexte, ['moyen', 'petit', 'grand']),
    grosseurLogos: choix(p.grosseurLogos, ['moyen', 'petit', 'grand']),
    police: choix(p.police, POLICES_OU_VIDE),
    poids: choix(p.poids, POIDS),
    italique: p.italique === true,
    bordure: choix(p.bordure, ['non', 'fine', 'moyenne', 'epaisse']),
    couleurBordure: couleur(p.couleurBordure, ''),
    compte: choix(p.compte, ['non', 'oui']),
    compteFin: dateHeure(p.compteFin),
    compteTexte: texte(p.compteTexte, 60),
    comptePlace: choix(p.comptePlace, ['droite', 'gauche']),
    compteStyle: choix(p.compteStyle, ['boites', 'texte']),
    compteGrosseur: choix(p.compteGrosseur, ['moyen', 'petit', 'grand']),
    compteCouleur: couleur(p.compteCouleur, ''),
    compteFondBoite: couleur(p.compteFondBoite, ''),
    compteApres: choix(p.compteApres, ['masquer', 'message', 'bandeau']),
    compteMessage: texte(p.compteMessage, 100),
    fermable: choix(p.fermable, ['non', 'oui']),
    fermeCouleur: couleur(p.fermeCouleur, ''),
    fixe: choix(p.fixe, ['non', 'oui']),
    debut: dateHeure(p.debut),
    fin: dateHeure(p.fin),
  }),
  Separateur: (p) => ({
    forme: choix(p.forme, FORMES.slice(1)),
    hauteur: entier(p.hauteur, 20, 200, 80),
    retourner: p.retourner === true,
    couleurHaut: couleur(p.couleurHaut, ''),
    couleurBas: couleur(p.couleurBas, ''),
  }),
};

// Réglages communs à toute la page
function reglages(p, defauts = COULEURS_DEFAUT) {
  const r = {
    nom: texte(p.nom, 100),
    logoUrl: image(p.logoUrl),
    police: choix(p.police, POLICES),
    policeTitres: choix(p.policeTitres, POLICES_OU_VIDE),
    menuPolice: choix(p.menuPolice, POLICES_OU_VIDE),
    menuTaille: choix(p.menuTaille, GROSSEURS),
    menuPoids: choix(p.menuPoids, POIDS),
    boutonsPoids: choix(p.boutonsPoids, POIDS),
    boutonsMajuscules: p.boutonsMajuscules === true,
    menuGrossir: p.menuGrossir === true,
    menuCouleur: p.menuCouleur !== false,
    menuPastille: p.menuPastille === true,
    menuSouligne: p.menuSouligne === true,
    menuSoulevement: p.menuSoulevement === true,
    menuCouleurSurvol: couleur(p.menuCouleurSurvol, ''),
    menuCouleurPastille: couleur(p.menuCouleurPastille, ''),
    menuVitesse: choix(p.menuVitesse, ['moyenne', 'lente', 'rapide']),
    menuGrossirForce: entier(p.menuGrossirForce, 102, 160, 114),
    menuIncliner: p.menuIncliner === true,
    menuInclinerAngle: entier(p.menuInclinerAngle, 1, 15, 4),
    menuSoulevementHauteur: entier(p.menuSoulevementHauteur, 1, 12, 3),
    menuSouligneEpaisseur: entier(p.menuSouligneEpaisseur, 1, 6, 2),
    menuSecouer: p.menuSecouer === true,
    menuSecouerForce: entier(p.menuSecouerForce, 1, 10, 3),
    menuSecouerVitesse: entier(p.menuSecouerVitesse, 1, 10, 5),
    menuSecouerNombre: entier(p.menuSecouerNombre, 0, 5, 3),
    menuSecouerSens: choix(p.menuSecouerSens, ['horizontal', 'vertical']),
    menuLueur: p.menuLueur === true,
    menuLueurForce: entier(p.menuLueurForce, 1, 10, 5),
    menuCouleurLueur: couleur(p.menuCouleurLueur, ''),
    menuPastilleDegrade: p.menuPastilleDegrade === true,
    menuCouleurPastille2: couleur(p.menuCouleurPastille2, ''),
    menuPastilleOmbre: p.menuPastilleOmbre === true,
    menuBordure: p.menuBordure === true,
    menuBordureEpaisseur: entier(p.menuBordureEpaisseur, 1, 4, 2),
  };
  Object.keys(defauts).forEach((k) => { r[k] = couleur(p[k], defauts[k]); });
  return r;
}

function nettoyerPagePerso(page) {
  const source = objet(page);
  const ids = new Set();
  const content = [];
  for (const bloc of Array.isArray(source.content) ? source.content : []) {
    if (content.length >= MAX_BLOCS) break;
    const type = objet(bloc).type;
    if (typeof type !== 'string' || !Object.prototype.hasOwnProperty.call(BLOCS, type)) continue;
    const props = objet(bloc.props);
    let id = typeof props.id === 'string' && /^[A-Za-z0-9_-]{1,80}$/.test(props.id) ? props.id : '';
    if (!id || ids.has(id)) id = `${type}-${crypto.randomUUID()}`;
    ids.add(id);
    content.push({ type, props: { id, ...BLOCS[type](props), ...(type === 'Separateur' || type === 'Bandeau' ? {} : section(props)) } });
  }
  return { root: { props: reglages(objet(objet(source.root).props)) }, content };
}

// Vrai si la page reçue dépasse la limite : le serveur refuse alors, plutôt que de couper le contenu en silence
function pageTropGrosse(page) {
  return Buffer.byteLength(JSON.stringify(page) || '', 'utf8') > MAX_OCTETS;
}

// Partagé avec services/nettoyage_boutique_perso.js (même liste fermée, mêmes outils)
module.exports = {
  nettoyerPagePerso, pageTropGrosse,
  BLOCS, section, reglages, COULEURS_DEFAUT, MAX_BLOCS, MAX_PHOTOS,
  outils: { objet, liste, texte, choix, couleur, image, lien, entier, POLICES, POLICES_OU_VIDE, POIDS, GROSSEURS },
};