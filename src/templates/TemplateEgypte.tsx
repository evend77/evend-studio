// CHEMIN : src/templates/TemplateEgypte.tsx
// e-Vend Studio — Template « Égypte » (vitrine-egypte)
// Pour un musée, une exposition, un antiquaire, un collectionneur ou une galerie d'art ancien.
// Ambiance réaliste : photo plein écran qui respire, poussière d'or dans les rayons, lumière du jour qui change
// pendant qu'on défile (aube, plein soleil, couchant, crépuscule), titres gravés dans la pierre avec des hiéroglyphes,
// pièces de collection qui se retournent (fiche d'inventaire) et cartouche royal : le visiteur écrit son nom en hiéroglyphes.
// TOUT est configurable par le gestionnaire. Le contenu est enregistré dans config.egypte du site.
// Add-ons branchés ici : Contact, Réservation/Abonnement, Pub sponsor, « Cacher Propulsé par », Infolettre.
// Les politiques sont ajoutées sous le site par SitePreview (PolitiquesVitrine).
// Tout le contenu est affiché comme du TEXTE (jamais en HTML) et les adresses saisies sont validées.

import React, { useEffect, useRef, useState } from 'react';
import AddonContactVitrine from '../addons/contact/AddonContactVitrine';
import AddonPubSponsor from '../addons/pub-sponsor/AddonPubSponsor';
import AddonsReservationVitrine, { PropsReservationVitrine } from '../addons/vitrine/AddonsReservationVitrine';
import BoutiqueInfolettre from '../components/BoutiqueInfolettre';
import { completer, lienWeb, texteSur, useCacherBadge, useLargeur, voile } from './communVitrine';

// ─── TYPES ─────────────────────────────────────────────────────────

export type PoliceEgypte = 'cinzel' | 'cormorant' | 'marcellus';
export type SectionEgypte = 'histoire' | 'collection' | 'expositions' | 'cartouche' | 'visite' | 'actualites' | 'equipe' | 'contact';
export type VitesseEg = 'lente' | 'normale' | 'rapide';
export type StatutExpo = 'en-cours' | 'a-venir' | 'terminee';

export interface EpoqueEg { periode: string; dates: string; texte: string; }
export interface PieceEg { nom: string; glyphe: string; epoque: string; provenance: string; matiere: string; dimensions: string; inventaire: string; texte: string; photo: string; }
export interface ExpoEg { titre: string; dates: string; lieu: string; statut: StatutExpo; texte: string; photo: string; bouton: string; lien: string; }
export interface HoraireEg { jour: string; heures: string; }
export interface BilletEg { nom: string; prix: string; detail: string; }
export interface ActuEg { date: string; etiquette: string; titre: string; texte: string; lien: string; }
export interface MembreEg { nom: string; role: string; texte: string; photo: string; }
export interface ChiffreEg { valeur: string; nom: string; }
export interface LienEg { nom: string; url: string; }

export interface ConfigEgypte {
  nom: string;
  surtitre: string;
  titre: string;
  intro: string;
  boutonPrincipal: string;
  boutonSecondaire: string;
  photoAccueil: string;
  voileAccueil: number;
  photoTrone: string;
  photoSalle: string;
  photoNil: string;
  glyphesBandeau: string;
  chiffres: ChiffreEg[];

  titreHistoire: string;
  texteHistoire: string;
  epoques: EpoqueEg[];

  titreCollection: string;
  texteCollection: string;
  pieces: PieceEg[];
  noteCollection: string;

  titreExpos: string;
  texteExpos: string;
  expos: ExpoEg[];

  titreCartouche: string;
  texteCartouche: string;
  nomCartouche: string;
  boutonCartouche: string;
  noteCartouche: string;

  titreVisite: string;
  texteVisite: string;
  horaires: HoraireEg[];
  billets: BilletEg[];
  noteVisite: string;
  boutonVisite: string;

  titreActus: string;
  texteActus: string;
  actus: ActuEg[];

  titreEquipe: string;
  texteEquipe: string;
  membres: MembreEg[];

  titreContact: string;
  texteContact: string;
  boutonContact: string;
  succesTitre: string;
  succesTexte: string;
  sujets: string[];

  adresse: string;
  telephone: string;
  courriel: string;
  liens: LienEg[];

  // Effets (tout est réglable)
  animations: boolean;
  fxSoleil: boolean;
  fxSoleilForce: number;
  fxPoussiere: boolean;
  fxPoussiereForce: number;
  fxPoussiereDensite: number;
  fxGravure: boolean;
  fxGravureVitesse: VitesseEg;
  fxParallaxe: boolean;
  fxApparition: boolean;
  fxBoutonCalme: boolean;
  fxCalmeDefaut: boolean;

  police: PoliceEgypte;
  couleurFond: string;
  couleurSurface: string;
  couleurTexte: string;
  couleurOr: string;
  couleurLapis: string;

  sections: Record<SectionEgypte, boolean>;
  piedDePage: string;
}

export const POLICES_EGYPTE: Record<PoliceEgypte, { nom: string; famille: string; lien: string; echelle: number }> = {
  cinzel: { nom: 'Cinzel (lettres romaines gravées)', famille: "'Cinzel', 'Trajan Pro', Georgia, 'Times New Roman', serif", lien: 'Cinzel:wght@500;700', echelle: 0.92 },
  cormorant: { nom: 'Cormorant Garamond (élégante)', famille: "'Cormorant Garamond', Georgia, 'Times New Roman', serif", lien: 'Cormorant+Garamond:wght@500;700', echelle: 1.12 },
  marcellus: { nom: 'Marcellus (inscription antique)', famille: "'Marcellus', Georgia, 'Times New Roman', serif", lien: 'Marcellus', echelle: 1 },
};

export const SECTIONS_EGYPTE: [SectionEgypte, string][] = [
  ['histoire', 'Histoire'], ['collection', 'Collection'], ['expositions', 'Expositions'], ['cartouche', 'Cartouche (nom en hiéroglyphes)'],
  ['visite', 'Horaires et billets'], ['actualites', 'Actualités'], ['equipe', 'Équipe'], ['contact', 'Contact (formulaire)'],
];

export const STATUTS_EXPO: [StatutExpo, string][] = [['en-cours', 'En cours'], ['a-venir', 'À venir'], ['terminee', 'Terminée']];

const PHOTO_ACCUEIL = 'https://admin-media.e-vend.ca/studio/logos/1796789934122-553f32c3-a458-40e0-ad58-86fac5c6f15a.png';
const PHOTO_TRONE = 'https://admin-media.e-vend.ca/studio/logos/1796789927813-8bef1329-0575-4e3f-b73a-65aae9bf620f.png';
const PHOTO_SALLE = 'https://admin-media.e-vend.ca/studio/logos/1796789920846-f49ca732-1aca-40e7-be7e-30daaee0f191.png';
const PHOTO_NIL = 'https://admin-media.e-vend.ca/studio/logos/1796789913006-04974003-cdc0-4ed6-ac57-f0deb4d80364.png';

export const CONFIG_EGYPTE_DEFAUT: ConfigEgypte = {
  nom: 'Musée des Sables',
  surtitre: 'Musée d’archéologie égyptienne',
  titre: 'Trois mille ans d’histoire, à portée de main.',
  intro: 'Momies, stèles, bijoux et papyrus : une collection exceptionnelle présentée dans des salles pensées pour vous faire voyager sur les rives du Nil.',
  boutonPrincipal: 'Planifier ma visite',
  boutonSecondaire: 'Découvrir la collection',
  photoAccueil: PHOTO_ACCUEIL,
  voileAccueil: 38,
  photoTrone: PHOTO_TRONE,
  photoSalle: PHOTO_SALLE,
  photoNil: PHOTO_NIL,
  glyphesBandeau: '𓂀 𓋹 𓆣 𓇳 𓊽',
  chiffres: [{ valeur: '2 400', nom: 'objets exposés' }, { valeur: '12', nom: 'salles' }, { valeur: '5 000 ans', nom: 'd’histoire' }, { valeur: '1987', nom: 'année d’ouverture' }],

  titreHistoire: 'Le temps des pharaons',
  texteHistoire: 'Un parcours à travers les grandes époques de l’Égypte ancienne (dates d’exemple à valider par votre équipe).',
  epoques: [
    { periode: 'Époque prédynastique', dates: 'avant 3100 av. J.-C.', texte: 'Les premières communautés s’installent le long du Nil et inventent l’agriculture.' },
    { periode: 'Ancien Empire', dates: '2700 – 2200 av. J.-C.', texte: 'L’âge des pyramides : Djéser, Khéops, Khéphren et Mykérinos bâtissent pour l’éternité.' },
    { periode: 'Moyen Empire', dates: '2050 – 1700 av. J.-C.', texte: 'Le pays se réunifie et la littérature, l’art et l’administration s’épanouissent.' },
    { periode: 'Nouvel Empire', dates: '1550 – 1070 av. J.-C.', texte: 'Hatchepsout, Akhenaton, Toutânkhamon et Ramsès II : l’époque des grands temples et de la Vallée des Rois.' },
    { periode: 'Époque tardive', dates: '664 – 332 av. J.-C.', texte: 'Perses, Grecs et Égyptiens se côtoient, et les cultes anciens continuent de rayonner.' },
    { periode: 'Époque ptolémaïque', dates: '332 – 30 av. J.-C.', texte: 'Alexandrie devient le cœur du savoir, jusqu’à Cléopâtre VII, dernière reine d’Égypte.' },
  ],

  titreCollection: 'La collection',
  texteCollection: 'Touchez une pièce pour la retourner et lire sa fiche d’inventaire. Les pièces ci-dessous sont des exemples : remplacez-les par vos objets.',
  pieces: [
    { nom: 'Masque funéraire doré', glyphe: '𓂀', epoque: 'Nouvel Empire', provenance: 'Thèbes', matiere: 'Cartonnage doré', dimensions: '48 cm', inventaire: 'EG-0142', texte: 'Un masque qui accompagnait le défunt dans son voyage vers l’au-delà.', photo: '' },
    { nom: 'Stèle gravée', glyphe: '𓋹', epoque: 'Moyen Empire', provenance: 'Abydos', matiere: 'Calcaire peint', dimensions: '62 × 38 cm', inventaire: 'EG-0287', texte: 'Une stèle votive dédiée aux dieux, couverte d’hiéroglyphes encore colorés.', photo: '' },
    { nom: 'Scarabée de lapis-lazuli', glyphe: '𓆣', epoque: 'Époque tardive', provenance: 'Memphis', matiere: 'Lapis-lazuli', dimensions: '3 cm', inventaire: 'EG-0391', texte: 'Une amulette de renaissance, porté ou déposé près du cœur.', photo: '' },
    { nom: 'Papyrus funéraire', glyphe: '𓏞', epoque: 'Nouvel Empire', provenance: 'Deir el-Médineh', matiere: 'Papyrus, encre', dimensions: '120 × 28 cm', inventaire: 'EG-0455', texte: 'Des formules magiques illustrées pour guider l’âme à travers l’autre monde.', photo: '' },
    { nom: 'Statuette d’Anubis', glyphe: '𓃣', epoque: 'Ancien Empire', provenance: 'Saqqarah', matiere: 'Bois stuqué', dimensions: '34 cm', inventaire: 'EG-0512', texte: 'Le dieu à tête de chacal, gardien des nécropoles et guide des défunts.', photo: '' },
    { nom: 'Collier ousekh', glyphe: '𓇳', epoque: 'Époque ptolémaïque', provenance: 'Alexandrie', matiere: 'Or, faïence, cornaline', dimensions: '26 cm', inventaire: 'EG-0630', texte: 'Un large collier de perles et d’or, signe de rang et de protection.', photo: '' },
  ],
  noteCollection: 'Chaque objet est inventorié, conservé et documenté par notre équipe de conservation.',

  titreExpos: 'Expositions',
  texteExpos: 'En ce moment au musée, et ce qui s’en vient (exemples à remplacer).',
  expos: [
    { titre: 'Les dieux du Nil', dates: 'Du 14 septembre au 30 juin', lieu: 'Salle hypostyle', statut: 'en-cours', texte: 'Isis, Osiris, Anubis, Rê : rencontrez les divinités qui ont façonné le monde égyptien, dans une salle de colonnes monumentales.', photo: PHOTO_SALLE, bouton: 'Réserver une visite', lien: '' },
    { titre: 'Pharaons, trésors et mystères', dates: 'Dès le 12 octobre', lieu: 'Galerie du fleuve', statut: 'a-venir', texte: 'Une exposition immersive consacrée aux grands souverains, à leurs trésors et à la vie sur les rives du Nil.', photo: PHOTO_NIL, bouton: 'Être informé', lien: '' },
    { titre: 'Momies : secrets d’éternité', dates: 'Terminée le 1er mai', lieu: 'Salle des momies', statut: 'terminee', texte: 'Comment embaumait-on ? Cette exposition a révélé les techniques et les croyances derrière la momification.', photo: '', bouton: '', lien: '' },
  ],

  titreCartouche: 'Votre nom en hiéroglyphes',
  texteCartouche: 'Écrivez votre prénom : il s’inscrit dans un cartouche, comme celui des rois.',
  nomCartouche: 'Cléopâtre',
  boutonCartouche: 'Graver mon nom',
  noteCartouche: 'Transcription phonétique simplifiée, à titre de découverte.',

  titreVisite: 'Planifier votre visite',
  texteVisite: 'Tout ce qu’il faut savoir avant de venir (horaires et tarifs d’exemple).',
  horaires: [
    { jour: 'Lundi', heures: 'Fermé' },
    { jour: 'Mardi au vendredi', heures: '10 h – 17 h' },
    { jour: 'Samedi et dimanche', heures: '10 h – 18 h' },
    { jour: 'Jeudi soir', heures: 'Jusqu’à 21 h' },
  ],
  billets: [
    { nom: 'Adulte', prix: '18 $', detail: '' },
    { nom: 'Étudiant et aîné', prix: '14 $', detail: 'Avec pièce justificative' },
    { nom: 'Enfant (6 à 12 ans)', prix: '9 $', detail: '' },
    { nom: 'Moins de 6 ans', prix: 'Gratuit', detail: '' },
    { nom: 'Famille', prix: '45 $', detail: '2 adultes et jusqu’à 3 enfants' },
  ],
  noteVisite: 'Visites guidées pour groupes et écoles sur réservation.',
  boutonVisite: 'Réserver ou nous écrire',

  titreActus: 'Actualités',
  texteActus: 'Les nouvelles du musée (exemples).',
  actus: [
    { date: '2 décembre', etiquette: 'Exposition', titre: 'Les dieux du Nil prolongée jusqu’en juin', texte: 'Devant le succès de l’exposition, nous prolongeons l’accès à la salle hypostyle.', lien: '' },
    { date: '18 novembre', etiquette: 'Famille', titre: 'Ateliers de hiéroglyphes pour les enfants', texte: 'Chaque samedi, les enfants apprennent à écrire leur nom comme les scribes.', lien: '' },
    { date: '5 novembre', etiquette: 'Conservation', titre: 'Un papyrus restauré dévoile ses couleurs', texte: 'Après deux ans de travail, une pièce majeure retrouve sa place dans les salles.', lien: '' },
  ],

  titreEquipe: 'L’équipe du musée',
  texteEquipe: 'Conservateurs, médiateurs et passionnés au service de la collection.',
  membres: [
    { nom: 'Dre Hélène Marchand', role: 'Direction et conservation', texte: 'Égyptologue.', photo: '' },
    { nom: 'Karim Haddad', role: 'Commissaire d’exposition', texte: 'Archéologue.', photo: '' },
    { nom: 'Sophie Girard', role: 'Médiation culturelle', texte: 'Visites et ateliers.', photo: '' },
    { nom: 'Mathieu Roy', role: 'Restauration', texte: 'Papiers et pierres.', photo: '' },
  ],

  titreContact: 'Nous écrire',
  texteContact: 'Visites de groupe, écoles, prêt d’œuvres ou presse : écrivez-nous, nous répondons rapidement.',
  boutonContact: 'Envoyer le message',
  succesTitre: 'Message reçu !',
  succesTexte: 'Merci. Notre équipe vous répondra très bientôt.',
  sujets: ['Visite de groupe', 'Visite scolaire', 'Prêt ou don d’œuvre', 'Presse', 'Autre'],

  adresse: '',
  telephone: '',
  courriel: '',
  liens: [],

  animations: true,
  fxSoleil: true,
  fxSoleilForce: 50,
  fxPoussiere: true,
  fxPoussiereForce: 55,
  fxPoussiereDensite: 55,
  fxGravure: true,
  fxGravureVitesse: 'normale',
  fxParallaxe: true,
  fxApparition: true,
  fxBoutonCalme: true,
  fxCalmeDefaut: false,

  police: 'cinzel',
  couleurFond: '#120c07',
  couleurSurface: '#1d140b',
  couleurTexte: '#f1e4cb',
  couleurOr: '#d9a441',
  couleurLapis: '#3a86a8',

  sections: { histoire: true, collection: true, expositions: true, cartouche: true, visite: true, actualites: true, equipe: true, contact: true },
  piedDePage: 'Tous droits réservés.',
};

const COULEURS: (keyof ConfigEgypte)[] = ['couleurFond', 'couleurSurface', 'couleurTexte', 'couleurOr', 'couleurLapis'];
const estCouleur = (v: any) => typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v);
const texte = (v: any, d: string) => (typeof v === 'string' ? v : d);
const liste = (v: any): any[] => (Array.isArray(v) ? v.filter(x => x && typeof x === 'object') : []);
const borne = (v: any, mini: number, maxi: number, d: number) => (typeof v === 'number' && isFinite(v) ? Math.max(mini, Math.min(maxi, v)) : d);
const vrai = (v: any, d: boolean) => (typeof v === 'boolean' ? v : d);
const vit = (v: any): VitesseEg => (v === 'lente' || v === 'rapide' ? v : 'normale');

export function completerEgypte(c: any): ConfigEgypte {
  const d = CONFIG_EGYPTE_DEFAUT;
  const r = completer(d, c) as any;
  const s: any = { ...r };
  COULEURS.forEach(k => { if (!estCouleur(r[k])) s[k] = (d as any)[k]; });
  if (!(r.police in POLICES_EGYPTE)) s.police = d.police;
  s.voileAccueil = borne(r.voileAccueil, 0, 90, d.voileAccueil);
  s.fxSoleilForce = borne(r.fxSoleilForce, 0, 100, d.fxSoleilForce);
  s.fxPoussiereForce = borne(r.fxPoussiereForce, 0, 100, d.fxPoussiereForce);
  s.fxPoussiereDensite = borne(r.fxPoussiereDensite, 10, 100, d.fxPoussiereDensite);
  s.fxGravureVitesse = vit(r.fxGravureVitesse);
  s.glyphesBandeau = texte(r.glyphesBandeau, d.glyphesBandeau).slice(0, 40);
  s.nomCartouche = texte(r.nomCartouche, d.nomCartouche).slice(0, 14);
  (['animations', 'fxSoleil', 'fxPoussiere', 'fxGravure', 'fxParallaxe', 'fxApparition', 'fxBoutonCalme', 'fxCalmeDefaut'] as (keyof ConfigEgypte)[])
    .forEach(k => { s[k] = vrai(r[k], (d as any)[k]); });
  s.chiffres = liste(r.chiffres).slice(0, 4).map(x => ({ valeur: texte(x.valeur, ''), nom: texte(x.nom, '') }));
  s.epoques = liste(r.epoques).slice(0, 8).map(x => ({ periode: texte(x.periode, ''), dates: texte(x.dates, ''), texte: texte(x.texte, '') }));
  s.pieces = liste(r.pieces).slice(0, 12).map(x => ({ nom: texte(x.nom, ''), glyphe: texte(x.glyphe, '').slice(0, 4), epoque: texte(x.epoque, ''), provenance: texte(x.provenance, ''), matiere: texte(x.matiere, ''), dimensions: texte(x.dimensions, ''), inventaire: texte(x.inventaire, ''), texte: texte(x.texte, ''), photo: texte(x.photo, '') }));
  s.expos = liste(r.expos).slice(0, 6).map(x => ({ titre: texte(x.titre, ''), dates: texte(x.dates, ''), lieu: texte(x.lieu, ''), statut: (x.statut === 'a-venir' || x.statut === 'terminee') ? x.statut : 'en-cours', texte: texte(x.texte, ''), photo: texte(x.photo, ''), bouton: texte(x.bouton, ''), lien: texte(x.lien, '') }));
  s.horaires = liste(r.horaires).slice(0, 8).map(x => ({ jour: texte(x.jour, ''), heures: texte(x.heures, '') }));
  s.billets = liste(r.billets).slice(0, 8).map(x => ({ nom: texte(x.nom, ''), prix: texte(x.prix, ''), detail: texte(x.detail, '') }));
  s.actus = liste(r.actus).slice(0, 9).map(x => ({ date: texte(x.date, ''), etiquette: texte(x.etiquette, ''), titre: texte(x.titre, ''), texte: texte(x.texte, ''), lien: texte(x.lien, '') }));
  s.membres = liste(r.membres).slice(0, 12).map(x => ({ nom: texte(x.nom, ''), role: texte(x.role, ''), texte: texte(x.texte, ''), photo: texte(x.photo, '') }));
  s.liens = liste(r.liens).slice(0, 8).map(x => ({ nom: texte(x.nom, ''), url: texte(x.url, '') }));
  s.sujets = (Array.isArray(r.sujets) ? r.sujets : []).filter((x: any) => typeof x === 'string' && x.trim()).slice(0, 10);
  return s as ConfigEgypte;
}

// ─── OUTILS ────────────────────────────────────────────────────────────

const SANS = "'Segoe UI', system-ui, -apple-system, Roboto, Helvetica, Arial, sans-serif";
const GLYPHES = "'Noto Sans Egyptian Hieroglyphs', 'Segoe UI Historic', 'Noto Sans Symbols', 'Apple Symbols', serif";
const fondImage = (url: string) => (url ? `url("${url.replace(/["\\\n\r]/g, encodeURIComponent)}")` : undefined);
const lienTel = (t: string) => `tel:${t.replace(/[^\d+]/g, '')}`;
const sansAccent = (s: string) => (s.normalize ? s.normalize('NFD').replace(/[̀-ͯ]/g, '') : s);
const rgba = (hex: string, a: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
};
const alea = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

// Alphabet « un signe par son » (transcription simplifiée)
const ALPHABET: Record<string, string> = {
  a: '𓄿', b: '𓃀', c: '𓎡', d: '𓂧', e: '𓇋', f: '𓆑', g: '𓎼', h: '𓉔', i: '𓇋', j: '𓆓', k: '𓎡', l: '𓃭', m: '𓅓',
  n: '𓈖', o: '𓅱', p: '𓊪', q: '𓈎', r: '𓂋', s: '𓋴', t: '𓏏', u: '𓅱', v: '𓆑', w: '𓅱', x: '𓎡𓋴', y: '𓇌', z: '𓊃',
};
const versGlyphes = (nom: string): { lettre: string; glyphe: string }[] => {
  const sortie: { lettre: string; glyphe: string }[] = [];
  sansAccent(nom.toLowerCase()).split('').forEach(ch => { if (ALPHABET[ch]) sortie.push({ lettre: ch.toUpperCase(), glyphe: ALPHABET[ch] }); });
  return sortie.slice(0, 14);
};
const caracteres = (s: string) => Array.from(s).filter(x => x.trim());

// Lumière du jour : couleur de teinte selon l'avancement dans la page (0 = aube, 1 = crépuscule)
const ETAPES_JOUR: [number, number[]][] = [
  [0, [255, 176, 110, 0.17]], [0.3, [255, 214, 150, 0.06]], [0.55, [255, 226, 170, 0.04]],
  [0.8, [240, 130, 70, 0.14]], [1, [92, 62, 140, 0.2]],
];
function teinteJour(p: number, force: number): string {
  let a = ETAPES_JOUR[0]; let b = ETAPES_JOUR[ETAPES_JOUR.length - 1];
  for (let i = 0; i < ETAPES_JOUR.length - 1; i++) if (p >= ETAPES_JOUR[i][0] && p <= ETAPES_JOUR[i + 1][0]) { a = ETAPES_JOUR[i]; b = ETAPES_JOUR[i + 1]; break; }
  const t = b[0] === a[0] ? 0 : (p - a[0]) / (b[0] - a[0]);
  const m = (k: number) => a[1][k] + (b[1][k] - a[1][k]) * t;
  return `rgba(${Math.round(m(0))}, ${Math.round(m(1))}, ${Math.round(m(2))}, ${Math.min(0.5, m(3) * force * 1.05).toFixed(3)})`;
}

// Désert dessiné (seulement quand aucune photo n'est ajoutée)
function DecorDesert({ or, fond }: { or: string; fond: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
      <defs>
        <linearGradient id="egc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3b2433" /><stop offset=".55" stopColor="#c8693a" /><stop offset="1" stopColor="#f0b25c" /></linearGradient>
        <radialGradient id="egs" cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#fff2c9" /><stop offset=".4" stopColor="#ffd17a" stopOpacity=".7" /><stop offset="1" stopColor="#ffd17a" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width="1200" height="700" fill="url(#egc)" />
      <circle cx="760" cy="360" r="190" fill="url(#egs)" />
      <polygon points="470,470 600,265 730,470" fill="#9a5a30" /><polygon points="600,265 730,470 640,470" fill="#7a4524" />
      <polygon points="700,470 790,340 880,470" fill="#8a4f2a" /><polygon points="790,340 880,470 820,470" fill="#6b3c1f" />
      <polygon points="360,470 430,385 500,470" fill="#85492a" />
      <path d="M0 520 C200 470 360 540 560 505 C760 470 960 545 1200 495 L1200 700 L0 700Z" fill="#b7733a" />
      <path d="M0 585 C220 540 420 610 640 575 C860 540 1020 600 1200 560 L1200 700 L0 700Z" fill={or} opacity=".55" />
      <path d="M0 650 C260 615 480 670 700 640 C900 612 1060 655 1200 630 L1200 700 L0 700Z" fill={fond} opacity=".8" />
    </svg>
  );
}

// Poussière d'or : fines particules qui flottent dans la lumière (réaliste, jamais de paillettes)
function PoussiereOr({ couleur, force, densite, mobile, fige }: { couleur: string; force: number; densite: number; mobile: boolean; fige: boolean }) {
  const cv = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = cv.current;
    const parent = canvas ? canvas.parentElement : null;
    if (!canvas || !parent) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let L = 0; let H = 0;
    let ps: { x: number; y: number; r: number; v: number; d: number; a: number; ph: number }[] = [];
    let raf = 0; let vu = true; let arrete = false; let t0 = 0;
    const nb0 = Math.round((mobile ? 38 : 80) * (densite / 100) * 1.6);
    const init = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1 : 2);
      L = parent.clientWidth || 600; H = parent.clientHeight || 400;
      canvas.width = Math.round(L * dpr); canvas.height = Math.round(H * dpr);
      canvas.style.width = L + 'px'; canvas.style.height = H + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ps = [];
      for (let i = 0; i < nb0; i++) ps.push({ x: alea(i, 1) * L, y: alea(i, 2) * H, r: 0.5 + alea(i, 3) * alea(i, 3) * 2.3, v: 4 + alea(i, 4) * 9, d: 1 + alea(i, 5) * 3, a: 0.2 + alea(i, 6) * 0.5, ph: alea(i, 7) * 6.28 });
    };
    const dessiner = (t: number) => {
      ctx.clearRect(0, 0, L, H);
      for (let i = 0; i < ps.length; i++) {
        const p = ps[i];
        const dt = fige ? 0 : t;
        const x = (p.x + dt * p.v * 0.9 + Math.sin(dt * 0.35 + p.ph) * 14 * p.d) % (L + 20);
        const y = (p.y - dt * p.v * 0.55 + Math.cos(dt * 0.3 + p.ph) * 9 * p.d + H * 4) % (H + 20);
        const scintille = fige ? 1 : 0.65 + 0.35 * Math.sin(dt * 0.9 + p.ph * 3);
        const g = ctx.createRadialGradient(x, y, 0, x, y, p.r * 3.2);
        g.addColorStop(0, rgba(couleur, p.a * scintille));
        g.addColorStop(0.35, rgba(couleur, p.a * scintille * 0.35));
        g.addColorStop(1, rgba(couleur, 0));
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(x, y, p.r * 3.2, 0, 6.2832); ctx.fill();
      }
    };
    const boucle = (ms: number) => {
      if (arrete) return;
      if (!vu) { raf = 0; return; }
      if (!t0) t0 = ms;
      dessiner((ms - t0) / 1000);
      raf = window.requestAnimationFrame(boucle);
    };
    const demarrer = () => { if (!raf && !arrete && !fige) raf = window.requestAnimationFrame(boucle); };
    init(); dessiner(0);
    if (!fige) demarrer();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => { init(); dessiner(0); }) : null;
    if (ro) ro.observe(parent);
    const io = typeof IntersectionObserver !== 'undefined' ? new IntersectionObserver(es => { vu = !!(es[0] && es[0].isIntersecting); if (vu) demarrer(); }) : null;
    if (io) io.observe(canvas);
    return () => { arrete = true; if (raf) window.cancelAnimationFrame(raf); if (ro) ro.disconnect(); if (io) io.disconnect(); };
  }, [couleur, densite, mobile, fige]);
  return <canvas ref={cv} aria-hidden="true" style={{ position: 'absolute', inset: 0, display: 'block', opacity: force / 100, pointerEvents: 'none', mixBlendMode: 'screen' }} />;
}

// ─── COMPOSANT ──────────────────────────────────────────────────────────

interface Props extends PropsReservationVitrine {
  config?: Partial<ConfigEgypte>;
  vendeurId?: number;
  pubActive?: boolean;
  isPreview?: boolean;
}

export default function TemplateEgypte({ config: partiel, vendeurId, pubActive, isPreview, siteId, reservationActive, abonnementActif }: Props) {
  const c = completerEgypte(partiel);
  const { racine, largeur } = useLargeur();
  const mobile = largeur < 760;
  const navCompact = largeur < 980;
  const cacherBadge = useCacherBadge(vendeurId);
  const [menuOuvert, setMenuOuvert] = useState(false);

  const police = POLICES_EGYPTE[c.police];
  const TITRE = police.famille;
  const fond = c.couleurFond;
  const surface = c.couleurSurface;
  const clair = c.couleurTexte;
  const or = c.couleurOr;
  const lapis = c.couleurLapis;
  const doux = voile(clair, 'c0');
  const bord = voile(or, '55');
  const px = (n: number) => Math.round(n * police.echelle);

  // ── Choix du visiteur : mode « calme » (aucun mouvement) ──
  const [choixCalme, setChoixCalme] = useState<boolean | null>(null);
  useEffect(() => {
    if (isPreview) return;
    try {
      const v = window.localStorage.getItem('eg-calme');
      if (v === '1') setChoixCalme(true);
      else if (v === '0') setChoixCalme(false);
    } catch (e) { /* stockage indisponible */ }
  }, [isPreview]);
  const calme = choixCalme === null ? c.fxCalmeDefaut : choixCalme;
  const changerCalme = () => {
    const suite = !calme;
    setChoixCalme(suite);
    if (!isPreview) { try { window.localStorage.setItem('eg-calme', suite ? '1' : '0'); } catch (e) { /* ignoré */ } }
  };
  const [reduit, setReduit] = useState(false);
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduit(mq.matches);
    const f = () => setReduit(mq.matches);
    if (mq.addEventListener) { mq.addEventListener('change', f); return () => mq.removeEventListener('change', f); }
    return undefined;
  }, []);
  const fige = !c.animations || reduit || calme;

  // ── Apparition au défilement (déclenche aussi la gravure des titres) ──
  const avecRev = (c.fxApparition || c.fxGravure) && !fige;
  const obs = useRef<IntersectionObserver | null>(null);
  useEffect(() => {
    const el = racine.current;
    if (!el) return;
    const nouveaux: HTMLElement[] = Array.prototype.slice.call(el.querySelectorAll('.eg-rev:not([data-obs])'));
    const direct = !avecRev || typeof IntersectionObserver === 'undefined';
    if (!direct && !obs.current) {
      obs.current = new IntersectionObserver(entrees => {
        entrees.forEach(e => {
          if (e.isIntersecting) { (e.target as HTMLElement).classList.add('eg-vu'); if (obs.current) obs.current.unobserve(e.target); }
        });
      }, { threshold: 0.12 });
    }
    nouveaux.forEach(n => {
      n.setAttribute('data-obs', '1');
      const parent = n.parentElement;
      const rang = parent ? Array.prototype.indexOf.call(parent.children, n) : 0;
      n.style.setProperty('--d', `${Math.min(rang, 8) * 0.09}s`);
      if (direct) n.classList.add('eg-vu'); else if (obs.current) obs.current.observe(n);
    });
  });
  useEffect(() => () => {
    if (obs.current) { obs.current.disconnect(); obs.current = null; }
    if (racine.current) Array.prototype.forEach.call(racine.current.querySelectorAll('[data-obs]'), (n: Element) => n.removeAttribute('data-obs'));
  }, [racine]);

  // ── Lumière du jour et parallaxe (un seul écouteur de défilement) ──
  const teinte = useRef<HTMLDivElement>(null);
  const photoHero = useRef<HTMLDivElement>(null);
  const soleil = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = racine.current;
    if (!el) return;
    let raf = 0;
    const maj = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const p = Math.max(0, Math.min(1, -r.top / Math.max(1, r.height - vh)));
      const defile = Math.max(0, -r.top);
      if (teinte.current) teinte.current.style.background = (!c.fxSoleil || fige) ? 'transparent' : teinteJour(p, c.fxSoleilForce / 100);
      const ph = Math.max(0, Math.min(1, defile / Math.max(300, vh)));
      if (photoHero.current) photoHero.current.style.transform = (c.fxParallaxe && !fige) ? `translate3d(0, ${Math.round(defile * 0.22)}px, 0)` : 'none';
      if (soleil.current) {
        soleil.current.style.opacity = (!c.fxSoleil || fige) ? '0' : String(Math.max(0, 1 - ph * 1.25) * (c.fxSoleilForce / 100) * 1.1);
        soleil.current.style.left = `${62 - 38 * ph}%`;
        soleil.current.style.top = `${26 + 36 * ph}%`;
      }
    };
    const demande = () => { if (!raf) raf = window.requestAnimationFrame(maj); };
    maj();
    window.addEventListener('scroll', demande, { passive: true, capture: true });
    window.addEventListener('resize', demande);
    return () => { if (raf) window.cancelAnimationFrame(raf); window.removeEventListener('scroll', demande, true); window.removeEventListener('resize', demande); };
  }, [racine, c.fxSoleil, c.fxSoleilForce, c.fxParallaxe, fige]);

  useEffect(() => {
    if (!menuOuvert) return;
    const clavier = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenuOuvert(false); };
    window.addEventListener('keydown', clavier);
    return () => window.removeEventListener('keydown', clavier);
  }, [menuOuvert]);

  const aller = (id: string) => {
    setMenuOuvert(false);
    setTimeout(() => racine.current?.querySelector(`[data-ancre="${id}"]`)?.scrollIntoView({ behavior: fige ? 'auto' : 'smooth', block: 'start' }), 60);
  };

  // ── Données affichées ──
  const epoques = c.epoques.filter(e => e.periode);
  const pieces = c.pieces.filter(p => p.nom);
  const expos = c.expos.filter(e => e.titre);
  const horaires = c.horaires.filter(h => h.jour);
  const billets = c.billets.filter(b => b.nom);
  const actus = c.actus.filter(a => a.titre);
  const membres = c.membres.filter(m => m.nom);
  const chiffres = c.chiffres.filter(x => x.valeur || x.nom);
  const liens = c.liens.map(l => ({ nom: l.nom.trim(), url: lienWeb(l.url) })).filter(l => l.nom && l.url);
  const adresse = c.adresse.trim();
  const voirPied = !!(adresse || c.telephone || c.courriel || liens.length);
  const bandeau = caracteres(c.glyphesBandeau).slice(0, 9);

  const voir: Record<SectionEgypte, boolean> = {
    histoire: c.sections.histoire && epoques.length > 0,
    collection: c.sections.collection && pieces.length > 0,
    expositions: c.sections.expositions && expos.length > 0,
    cartouche: c.sections.cartouche,
    visite: c.sections.visite && (horaires.length > 0 || billets.length > 0),
    actualites: c.sections.actualites && actus.length > 0,
    equipe: c.sections.equipe && membres.length > 0,
    contact: c.sections.contact,
  };
  const ORDRE: [SectionEgypte, string][] = [
    ['histoire', 'Histoire'], ['collection', 'Collection'], ['expositions', 'Expositions'], ['cartouche', 'Cartouche'],
    ['visite', 'Visite'], ['actualites', 'Actualités'], ['equipe', 'Équipe'], ['contact', 'Contact'],
  ];
  const menu = ORDRE.filter(([id]) => voir[id]);

  const themeAddon = { primary: or, primaryText: texteSur(or), bg: surface, cardBg: surface, border: voile(clair, '44'), text: clair, textDim: voile(clair, 'b3'), fontTitre: TITRE, fontTexte: SANS };
  const champsContact = [
    { id: 'nom', type: 'text' as const, label: 'Votre nom', requis: true },
    { id: 'email', type: 'email' as const, label: 'Courriel', requis: true },
    { id: 'telephone', type: 'tel' as const, label: 'Téléphone' },
    ...(c.sujets.length ? [{ id: 'sujet', type: 'select' as const, label: 'Sujet', options: c.sujets }] : []),
    { id: 'message', type: 'textarea' as const, label: 'Votre message', requis: true, largeurPleine: true },
  ];

  // ── Pièces retournables ──
  const [ouvertes, setOuvertes] = useState<Record<number, boolean>>({});
  const basculer = (i: number) => setOuvertes(o => ({ ...o, [i]: !o[i] }));

  // ── Cartouche ──
  const [nomSaisi, setNomSaisi] = useState(c.nomCartouche);
  const [grave, setGrave] = useState(1);
  const [nomAffiche, setNomAffiche] = useState(c.nomCartouche);
  useEffect(() => { setNomSaisi(c.nomCartouche); setNomAffiche(c.nomCartouche); }, [c.nomCartouche]);
  const signes = versGlyphes(nomAffiche);
  const graver = () => { setNomAffiche(nomSaisi); setGrave(g => g + 1); };

  const vitesseGravure = c.fxGravureVitesse === 'lente' ? 1.7 : c.fxGravureVitesse === 'rapide' ? 0.6 : 1;
  const gravure = c.fxGravure && !fige;
  const secPad = mobile ? '62px 16px' : '104px 40px';
  const classeRacine = ['eg', fige ? 'eg-fige' : '', avecRev ? 'eg-avecrev' : '', c.fxApparition ? 'eg-app' : '', gravure ? 'eg-grav' : ''].filter(Boolean).join(' ');

  const bouton = (creux = false): React.CSSProperties => ({
    fontFamily: TITRE, fontWeight: 700, fontSize: px(mobile ? 14 : 15), letterSpacing: 1.6, textTransform: 'uppercase', cursor: 'pointer', padding: mobile ? '13px 20px' : '15px 30px',
    border: `1.5px solid ${or}`, borderRadius: 2, background: creux ? 'rgba(10,6,3,.35)' : `linear-gradient(180deg, ${or}, ${rgba(or, 0.78)})`, color: creux ? or : texteSur(or),
    display: 'inline-flex', alignItems: 'center', gap: 10, textDecoration: 'none', backdropFilter: creux ? 'blur(2px)' : undefined,
  });

  // Titre gravé dans la pierre, précédé d'une ligne de hiéroglyphes qui se gravent un à un
  const titreSection = (surtitre: string, t: string, intro: string, centre = false) => (
    <div className="eg-rev eg-grave" style={{ marginBottom: mobile ? 34 : 54, maxWidth: centre ? 760 : 860, marginLeft: centre ? 'auto' : undefined, marginRight: centre ? 'auto' : undefined, textAlign: centre ? 'center' : 'left', ['--gv' as any]: vitesseGravure } as React.CSSProperties}>
      {bandeau.length > 0 && (
        <div aria-hidden="true" style={{ display: 'flex', gap: mobile ? 12 : 18, justifyContent: centre ? 'center' : 'flex-start', fontFamily: GLYPHES, fontSize: mobile ? 22 : 28, lineHeight: 1, color: or, marginBottom: 14 }}>
          {bandeau.map((g, i) => <span key={i} className="eg-gl" style={{ ['--i' as any]: i } as React.CSSProperties}>{g}</span>)}
        </div>
      )}
      {surtitre && <p style={{ margin: '0 0 10px', fontFamily: TITRE, fontSize: px(mobile ? 12.5 : 14), letterSpacing: 3, textTransform: 'uppercase', color: lapis, filter: 'brightness(1.5)' }}>{surtitre}</p>}
      <h2 aria-label={t} style={{ margin: 0, fontFamily: TITRE, fontWeight: 700, fontSize: px(mobile ? 31 : 50), lineHeight: 1.1, letterSpacing: '0.01em', overflowWrap: 'anywhere' }}>
        <span className="eg-pierre">{t}</span>
      </h2>
      <div aria-hidden="true" className="eg-trait" style={{ width: 90, height: 2, margin: centre ? '18px auto 0' : '18px 0 0', background: `linear-gradient(90deg, ${or}, transparent)` }} />
      {intro && <p style={{ margin: '18px 0 0', fontSize: mobile ? 16 : 18, lineHeight: 1.7, color: doux }}>{intro}</p>}
    </div>
  );

  const etiquetteStatut = (s: StatutExpo) => (s === 'en-cours' ? 'En cours' : s === 'a-venir' ? 'À venir' : 'Terminée');
  const couleurStatut = (s: StatutExpo) => (s === 'en-cours' ? '#6fcf97' : s === 'a-venir' ? or : doux);

  return (
    <div ref={racine} className={classeRacine}
      style={{ position: 'relative', fontFamily: SANS, color: clair, background: fond, overflowX: 'clip', overflowWrap: 'break-word', minHeight: isPreview ? 700 : '100vh' } as React.CSSProperties}>
      <link rel="stylesheet" href={`https://fonts.googleapis.com/css2?family=${police.lien}&family=Noto+Sans+Egyptian+Hieroglyphs&display=swap`} />
      <style>{`
        .eg *, .eg *::before, .eg *::after { box-sizing: border-box; }
        .eg a { color: inherit; }
        .eg button:focus-visible, .eg a:focus-visible, .eg input:focus-visible, .eg [role="button"]:focus-visible { outline: 2px solid ${or}; outline-offset: 3px; }
        .eg .eg-pierre { display: inline-block; color: ${or}; background: linear-gradient(180deg, ${clair} 0%, ${or} 55%, ${rgba(or, 0.7)} 100%); -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent; filter: drop-shadow(0 2px 1px rgba(0,0,0,.65)) drop-shadow(0 -1px 0 rgba(255,236,190,.18)); }
        .eg.eg-grav .eg-grave .eg-gl { opacity: 0; filter: blur(5px); transform: scale(1.5); }
        .eg.eg-grav .eg-grave .eg-pierre { clip-path: inset(-10% 100% -10% 0); }
        .eg.eg-grav .eg-grave .eg-trait { transform: scaleX(0); transform-origin: left; }
        .eg.eg-grav .eg-grave.eg-vu .eg-gl { opacity: .9; filter: none; transform: none; transition: opacity calc(.55s * var(--gv, 1)) ease calc(var(--i) * .17s * var(--gv, 1)), filter calc(.55s * var(--gv, 1)) ease calc(var(--i) * .17s * var(--gv, 1)), transform calc(.7s * var(--gv, 1)) cubic-bezier(.2,.8,.2,1) calc(var(--i) * .17s * var(--gv, 1)); }
        .eg.eg-grav .eg-grave.eg-vu .eg-pierre { clip-path: inset(-10% 0 -10% 0); transition: clip-path calc(1.25s * var(--gv, 1)) cubic-bezier(.3,.7,.2,1) calc(.55s * var(--gv, 1)); }
        .eg.eg-grav .eg-grave.eg-vu .eg-trait { transform: none; transition: transform calc(.9s * var(--gv, 1)) ease calc(1.4s * var(--gv, 1)); }
        .eg.eg-app:not(.eg-grav) .eg-rev { opacity: 0; transform: translateY(28px); }
        .eg.eg-app:not(.eg-grav) .eg-rev.eg-vu { opacity: 1; transform: none; transition: opacity .9s ease var(--d, 0s), transform .9s cubic-bezier(.2,.8,.2,1) var(--d, 0s); }
        .eg.eg-app.eg-grav .eg-rev:not(.eg-grave) { opacity: 0; transform: translateY(28px); }
        .eg.eg-app.eg-grav .eg-rev:not(.eg-grave).eg-vu { opacity: 1; transform: none; transition: opacity .9s ease var(--d, 0s), transform .9s cubic-bezier(.2,.8,.2,1) var(--d, 0s); }
        .eg .eg-zoom { animation: eg-zoom 38s ease-in-out infinite alternate; transform-origin: 60% 55%; }
        @keyframes eg-zoom { from { transform: scale(1); } to { transform: scale(1.09); } }
        .eg .eg-rayon { position: absolute; top: -20%; width: 22%; height: 140%; background: linear-gradient(180deg, ${rgba(or, 0.0)}, ${rgba(or, 0.2)} 40%, ${rgba(or, 0)}); transform: rotate(24deg); mix-blend-mode: screen; filter: blur(18px); animation: eg-rayon 9s ease-in-out infinite alternate; pointer-events: none; }
        @keyframes eg-rayon { from { opacity: .25; } to { opacity: .8; } }
        .eg .eg-bouton { transition: transform .25s, box-shadow .25s, filter .25s; }
        .eg .eg-bouton:hover { transform: translateY(-2px); box-shadow: 0 8px 26px ${rgba(or, 0.35)}; filter: brightness(1.08); }
        .eg .eg-lien:hover { color: ${or}; }
        .eg .eg-carte { transition: transform .35s, border-color .35s, box-shadow .35s; }
        .eg .eg-carte:hover { transform: translateY(-5px); border-color: ${or} !important; box-shadow: 0 22px 44px rgba(0,0,0,.55); }
        .eg .eg-piece { perspective: 1200px; cursor: pointer; }
        .eg .eg-piece-in { position: relative; width: 100%; height: 100%; transition: transform .8s cubic-bezier(.3,.7,.2,1); transform-style: preserve-3d; -webkit-transform-style: preserve-3d; }
        .eg .eg-piece.eg-retournee .eg-piece-in { transform: rotateY(180deg); }
        .eg .eg-face { position: absolute; inset: 0; backface-visibility: hidden; -webkit-backface-visibility: hidden; border-radius: 4px; overflow: hidden; }
        .eg .eg-dos { transform: rotateY(180deg); }
        .eg .eg-piece:hover .eg-lueur { opacity: 1; }
        .eg .eg-cart { position: relative; display: inline-flex; align-items: center; justify-content: center; gap: ${mobile ? 6 : 10}px; padding: ${mobile ? '16px 40px 16px 24px' : '24px 66px 24px 44px'}; border: 3px solid ${or}; border-radius: 999px; background: ${rgba('#000000', 0.35)}; box-shadow: inset 0 0 0 4px ${rgba('#000000', 0.25)}, inset 0 0 0 5px ${rgba(or, 0.55)}, 0 14px 40px rgba(0,0,0,.55); max-width: 100%; flex-wrap: wrap; }
        .eg .eg-cart::after { content: ''; position: absolute; right: ${mobile ? 22 : 36}px; top: 12%; bottom: 12%; width: 3px; background: ${or}; }
        .eg.eg-grav .eg-cart-gl { animation: eg-cgl .9s cubic-bezier(.2,.8,.2,1) backwards; animation-delay: calc(var(--i) * .16s); }
        @keyframes eg-cgl { from { opacity: 0; filter: blur(6px); transform: scale(1.6); } to { opacity: 1; filter: none; transform: none; } }
        .eg .eg-chiffre { color: ${or}; text-shadow: 0 0 20px ${rgba(or, 0.35)}; }
        .eg.eg-fige *, .eg.eg-fige *::before, .eg.eg-fige *::after { animation: none !important; transition: none !important; }
        .eg.eg-fige .eg-rev { opacity: 1 !important; transform: none !important; }
        @media (prefers-reduced-motion: reduce) {
          .eg *, .eg *::before, .eg *::after { animation: none !important; transition: none !important; }
          .eg .eg-rev, .eg .eg-gl { opacity: 1 !important; transform: none !important; filter: none !important; }
          .eg .eg-pierre { clip-path: none !important; }
        }
      `}</style>

      {/* ── LUMIÈRE DU JOUR (change pendant qu'on défile) ── */}
      <div aria-hidden="true" style={{ position: 'sticky', top: 0, height: 0, zIndex: 25, pointerEvents: 'none' }}>
        <div ref={teinte} style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100vh', pointerEvents: 'none', transition: 'background .4s linear' }} />
      </div>

      {/* ── MENU ── */}
      <nav aria-label="Menu principal" style={{ position: isPreview ? 'sticky' : 'fixed', top: 0, left: 0, right: 0, zIndex: 40, background: voile(fond, 'e8'), backdropFilter: 'blur(10px)', WebkitBackdropFilter: 'blur(10px)', borderBottom: `1px solid ${bord}` }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: mobile ? '10px 16px' : '14px 38px', maxWidth: 1400, margin: '0 auto' }}>
          <button type="button" onClick={() => { setMenuOuvert(false); racine.current?.scrollIntoView({ behavior: fige ? 'auto' : 'smooth', block: 'start' }); }}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: clair, fontFamily: TITRE, fontSize: px(mobile ? 18 : 22), fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', padding: 0, textAlign: 'left', minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            <span aria-hidden="true" style={{ fontFamily: GLYPHES, color: or, marginRight: 10 }}>𓂀</span>{c.nom}
          </button>
          {navCompact ? (
            <button type="button" aria-label={menuOuvert ? 'Fermer le menu' : 'Ouvrir le menu'} aria-expanded={menuOuvert} onClick={() => setMenuOuvert(o => !o)}
              style={{ background: surface, border: `1px solid ${or}`, borderRadius: 3, width: 46, height: 40, cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 5, flexShrink: 0 }}>
              {[0, 1, 2].map(i => <span key={i} style={{ display: 'block', width: 22, height: 2, background: or }} />)}
            </button>
          ) : (
            <div style={{ display: 'flex', gap: largeur < 1150 ? 16 : 24, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
              {menu.map(([id, nom]) => (
                <button key={id} type="button" className="eg-lien" onClick={() => aller(id)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: clair, fontFamily: TITRE, fontSize: px(largeur < 1100 ? 12.5 : 13.5), letterSpacing: 2, textTransform: 'uppercase', padding: '2px 0' }}>{nom}</button>
              ))}
            </div>
          )}
        </div>
        {navCompact && menuOuvert && (
          <div style={{ background: surface, borderTop: `1px solid ${bord}`, padding: '6px 16px 14px', display: 'flex', flexDirection: 'column', maxHeight: '70vh', overflowY: 'auto' }}>
            {menu.map(([id, nom]) => (
              <button key={id} type="button" onClick={() => aller(id)}
                style={{ textAlign: 'left', background: 'none', border: 'none', borderBottom: `1px solid ${voile(clair, '22')}`, cursor: 'pointer', color: clair, fontFamily: TITRE, fontSize: px(16), letterSpacing: 2, textTransform: 'uppercase', padding: '14px 4px' }}>{nom}</button>
            ))}
          </div>
        )}
      </nav>
      {!isPreview && <div style={{ height: mobile ? 56 : 64, background: fond }} />}

      {/* ── ACCUEIL ── */}
      <header data-ancre="accueil" style={{ position: 'relative', overflow: 'hidden', background: fond, minHeight: isPreview ? (mobile ? 620 : 660) : (mobile ? 600 : 'max(640px, 90vh)'), display: 'flex', alignItems: 'flex-end' }}>
        <div ref={photoHero} aria-hidden="true" style={{ position: 'absolute', inset: '-4% 0 0 0', willChange: 'transform' }}>
          <div className="eg-zoom" style={{ position: 'absolute', inset: 0, backgroundImage: fondImage(c.photoAccueil), backgroundSize: 'cover', backgroundPosition: 'center 62%' }}>
            {!c.photoAccueil && <DecorDesert or={or} fond={fond} />}
          </div>
        </div>
        <div ref={soleil} aria-hidden="true" style={{ position: 'absolute', width: mobile ? 260 : 420, height: mobile ? 260 : 420, marginLeft: mobile ? -130 : -210, marginTop: mobile ? -130 : -210, borderRadius: '50%', background: `radial-gradient(circle, ${rgba('#fff0c4', 0.75)} 0%, ${rgba('#ffc46a', 0.35)} 30%, transparent 68%)`, mixBlendMode: 'screen', pointerEvents: 'none', left: '62%', top: '26%' }} />
        {!fige && <><span className="eg-rayon" style={{ left: '48%' }} aria-hidden="true" /><span className="eg-rayon" style={{ left: '66%', width: '14%', animationDelay: '-4s' }} aria-hidden="true" /></>}
        {c.fxPoussiere && c.fxPoussiereForce > 0 && <PoussiereOr couleur="#ffd58a" force={c.fxPoussiereForce} densite={c.fxPoussiereDensite} mobile={mobile} fige={fige} />}
        <div aria-hidden="true" style={{ position: 'absolute', inset: 0, pointerEvents: 'none', background: `linear-gradient(180deg, ${rgba(fond, c.voileAccueil / 260)} 0%, ${rgba(fond, c.voileAccueil / 200)} 38%, ${rgba(fond, 0.88)} 82%, ${fond} 100%)` }} />
        <div style={{ position: 'relative', zIndex: 5, width: '100%', maxWidth: 1280, margin: '0 auto', padding: mobile ? '120px 18px 46px' : '150px 40px 78px' }}>
          {c.surtitre && <p style={{ margin: '0 0 18px', fontFamily: TITRE, fontSize: px(mobile ? 12.5 : 15), letterSpacing: mobile ? 3 : 5, textTransform: 'uppercase', color: or, textShadow: '0 2px 10px rgba(0,0,0,.8)' }}>{c.surtitre}</p>}
          <h1 aria-label={c.titre} style={{ margin: 0, maxWidth: 940, fontFamily: TITRE, fontWeight: 700, fontSize: px(Math.round(Math.max(33, Math.min(78, largeur * (mobile ? 0.095 : 0.052))))), lineHeight: 1.06, letterSpacing: '0.005em', color: clair, textShadow: '0 3px 22px rgba(0,0,0,.75)', overflowWrap: 'anywhere' }}>
            {c.titre}
          </h1>
          {c.intro && <p style={{ margin: '22px 0 0', maxWidth: 620, fontSize: mobile ? 16.5 : 19, lineHeight: 1.7, color: clair, textShadow: '0 2px 12px rgba(0,0,0,.85)' }}>{c.intro}</p>}
          <div style={{ marginTop: 30, display: 'flex', gap: 14, flexWrap: 'wrap' }}>
            {c.boutonPrincipal && <button type="button" className="eg-bouton" style={bouton()} onClick={() => aller(voir.visite ? 'visite' : voir.contact ? 'contact' : 'histoire')}>{c.boutonPrincipal}</button>}
            {c.boutonSecondaire && <button type="button" className="eg-bouton" style={bouton(true)} onClick={() => aller(voir.collection ? 'collection' : voir.histoire ? 'histoire' : 'contact')}>{c.boutonSecondaire}</button>}
          </div>
        </div>
      </header>

      {/* ── CHIFFRES ── */}
      {chiffres.length > 0 && (
        <div style={{ background: surface, borderTop: `1px solid ${bord}`, borderBottom: `1px solid ${bord}`, position: 'relative' }}>
          <div style={{ maxWidth: 1200, margin: '0 auto', padding: mobile ? '26px 16px' : '38px 40px', display: 'grid', gridTemplateColumns: mobile ? 'repeat(2, minmax(0, 1fr))' : `repeat(${chiffres.length}, minmax(0, 1fr))`, gap: mobile ? 22 : 28, textAlign: 'center' }}>
            {chiffres.map((x, i) => (
              <div key={i} style={{ minWidth: 0 }}>
                <p className="eg-chiffre" style={{ margin: 0, fontFamily: TITRE, fontWeight: 700, fontSize: px(mobile ? 30 : 44), lineHeight: 1.05 }}>{x.valeur}</p>
                <p style={{ margin: '8px 0 0', fontFamily: TITRE, fontSize: px(mobile ? 11.5 : 13), letterSpacing: 2.5, textTransform: 'uppercase', color: doux }}>{x.nom}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── HISTOIRE ── */}
      {voir.histoire && (
        <section data-ancre="histoire" style={{ position: 'relative', background: fond, padding: secPad }}>
          <div style={{ maxWidth: 1280, margin: '0 auto' }}>
            {titreSection('Histoire', c.titreHistoire, c.texteHistoire)}
            <div style={{ display: 'grid', gridTemplateColumns: mobile || !c.photoTrone ? 'minmax(0, 1fr)' : 'minmax(0, 0.8fr) minmax(0, 1.2fr)', gap: mobile ? 26 : 56, alignItems: 'start' }}>
              {c.photoTrone && (
                <div className="eg-rev" style={{ position: mobile ? 'static' : 'sticky', top: 100 }}>
                  <div style={{ position: 'relative', borderRadius: 3, overflow: 'hidden', border: `1px solid ${bord}`, boxShadow: '0 24px 60px rgba(0,0,0,.6)', aspectRatio: mobile ? '4 / 3' : '3 / 4' }}>
                    <div aria-hidden="true" style={{ position: 'absolute', inset: 0, backgroundImage: fondImage(c.photoTrone), backgroundSize: 'cover', backgroundPosition: 'center 30%' }} />
                    <div aria-hidden="true" style={{ position: 'absolute', inset: 0, boxShadow: `inset 0 0 90px rgba(0,0,0,.55)` }} />
                  </div>
                </div>
              )}
              <div style={{ position: 'relative', paddingLeft: mobile ? 24 : 34 }}>
                <div aria-hidden="true" style={{ position: 'absolute', left: 5, top: 8, bottom: 8, width: 2, background: `linear-gradient(180deg, ${or}, ${rgba(or, 0.15)})` }} />
                {epoques.map((e, i) => (
                  <div key={i} className="eg-rev" style={{ position: 'relative', paddingBottom: i === epoques.length - 1 ? 0 : (mobile ? 28 : 38) }}>
                    <span aria-hidden="true" style={{ position: 'absolute', left: mobile ? -24 : -34, top: 7, width: 12, height: 12, background: fond, border: `2px solid ${or}`, transform: 'rotate(45deg)', boxShadow: `0 0 12px ${rgba(or, 0.6)}` }} />
                    <p style={{ margin: 0, fontFamily: TITRE, fontSize: px(mobile ? 12.5 : 13.5), letterSpacing: 2, textTransform: 'uppercase', color: lapis, filter: 'brightness(1.5)' }}>{e.dates}</p>
                    <h3 style={{ margin: '4px 0 8px', fontFamily: TITRE, fontWeight: 700, fontSize: px(mobile ? 22 : 28), lineHeight: 1.2, color: clair }}>{e.periode}</h3>
                    {e.texte && <p style={{ margin: 0, fontSize: mobile ? 15.5 : 17, lineHeight: 1.7, color: doux, maxWidth: 640 }}>{e.texte}</p>}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ── COLLECTION ── */}
      {voir.collection && (
        <section data-ancre="collection" style={{ position: 'relative', background: surface, padding: secPad }}>
          <div style={{ maxWidth: 1280, margin: '0 auto' }}>
            {titreSection('Collection', c.titreCollection, c.texteCollection)}
            <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'repeat(2, minmax(0, 1fr))' : 'repeat(auto-fill, minmax(260px, 1fr))', gap: mobile ? 12 : 26 }}>
              {pieces.map((p, i) => {
                const ouverte = !!ouvertes[i];
                const lignes: [string, string][] = ([['Époque', p.epoque], ['Provenance', p.provenance], ['Matière', p.matiere], ['Dimensions', p.dimensions], ['Inventaire', p.inventaire]] as [string, string][]).filter(l => l[1]);
                return (
                  <div key={i} className="eg-rev" style={{ minWidth: 0 }}>
                    <div className={`eg-piece${ouverte ? ' eg-retournee' : ''}`} role="button" tabIndex={0} aria-pressed={ouverte}
                      aria-label={`${p.nom}. ${ouverte ? 'Revenir à l’objet' : 'Voir la fiche d’inventaire'}`}
                      onClick={() => basculer(i)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); basculer(i); } }}
                      style={{ height: mobile ? 330 : 410 }}>
                      <div className="eg-piece-in">
                        <div className="eg-face" style={{ background: '#0b0704', border: `1px solid ${bord}` }}>
                          {p.photo
                            ? <div aria-hidden="true" style={{ position: 'absolute', inset: 0, backgroundImage: fondImage(p.photo), backgroundSize: 'cover', backgroundPosition: 'center' }} />
                            : (
                              <div aria-hidden="true" style={{ position: 'absolute', inset: 0, background: `radial-gradient(ellipse at 50% 38%, ${rgba(or, 0.3)}, transparent 65%), linear-gradient(160deg, #3a2a1a, #14100a)`, display: 'flex', alignItems: 'center', justifyContent: 'center', paddingBottom: 70 }}>
                                <span style={{ fontFamily: GLYPHES, fontSize: mobile ? 84 : 120, color: or, opacity: 0.85, filter: 'drop-shadow(0 4px 6px rgba(0,0,0,.7))' }}>{caracteres(p.glyphe)[0] || '𓂀'}</span>
                              </div>
                            )}
                          <div aria-hidden="true" style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, transparent 45%, rgba(8,5,2,.92) 100%)' }} />
                          <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: mobile ? '14px 12px 14px' : '20px 20px 20px' }}>
                            {p.epoque && <p style={{ margin: '0 0 5px', fontFamily: TITRE, fontSize: px(mobile ? 10.5 : 12), letterSpacing: 2, textTransform: 'uppercase', color: or }}>{p.epoque}</p>}
                            <h3 style={{ margin: 0, fontFamily: TITRE, fontWeight: 700, fontSize: px(mobile ? 16 : 21), lineHeight: 1.2, color: clair }}>{p.nom}</h3>
                            <p style={{ margin: '8px 0 0', fontSize: 12, color: doux }}>{mobile ? 'Toucher pour la fiche' : 'Cliquer pour la fiche d’inventaire'}</p>
                          </div>
                        </div>
                        <div className="eg-face eg-dos" style={{ background: `linear-gradient(160deg, #2b2013, #120d07)`, border: `1px solid ${or}`, padding: mobile ? '14px 13px' : '22px 22px', overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
                          <p style={{ margin: 0, fontFamily: TITRE, fontSize: px(mobile ? 10.5 : 12), letterSpacing: 2.5, textTransform: 'uppercase', color: or }}>Fiche d’inventaire</p>
                          <h3 style={{ margin: '5px 0 10px', fontFamily: TITRE, fontWeight: 700, fontSize: px(mobile ? 15 : 19), lineHeight: 1.2, color: clair }}>{p.nom}</h3>
                          {lignes.length > 0 && (
                            <dl style={{ margin: 0, display: 'grid', gridTemplateColumns: 'auto minmax(0, 1fr)', gap: '4px 12px', fontSize: mobile ? 12 : 13.5 }}>
                              {lignes.map(l => <React.Fragment key={l[0]}><dt style={{ color: or, fontFamily: TITRE, fontSize: '0.92em', letterSpacing: 1 }}>{l[0]}</dt><dd style={{ margin: 0, color: clair }}>{l[1]}</dd></React.Fragment>)}
                            </dl>
                          )}
                          {p.texte && <p style={{ margin: '10px 0 0', fontSize: mobile ? 12.5 : 14, lineHeight: 1.6, color: doux }}>{p.texte}</p>}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            {c.noteCollection && <p className="eg-rev" style={{ margin: '28px 0 0', fontSize: 14.5, fontStyle: 'italic', color: doux }}>{c.noteCollection}</p>}
          </div>
        </section>
      )}

      {/* ── EXPOSITIONS ── */}
      {voir.expositions && (
        <section data-ancre="expositions" style={{ position: 'relative', background: fond, padding: secPad }}>
          <div style={{ maxWidth: 1280, margin: '0 auto' }}>
            {titreSection('Expositions', c.titreExpos, c.texteExpos)}
            <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'repeat(auto-fit, minmax(340px, 1fr))', gap: mobile ? 22 : 30 }}>
              {expos.map((e, i) => {
                const lien = lienWeb(e.lien);
                return (
                  <article key={i} className="eg-rev eg-carte" style={{ background: surface, border: `1px solid ${bord}`, borderRadius: 3, overflow: 'hidden', display: 'flex', flexDirection: 'column', minWidth: 0, opacity: undefined }}>
                    <div style={{ position: 'relative', height: mobile ? 190 : 240, background: `linear-gradient(160deg, #3a2a1a, #14100a)`, overflow: 'hidden' }}>
                      {e.photo
                        ? <div aria-hidden="true" style={{ position: 'absolute', inset: 0, backgroundImage: fondImage(e.photo), backgroundSize: 'cover', backgroundPosition: 'center', filter: e.statut === 'terminee' ? 'grayscale(.7) brightness(.8)' : undefined }} />
                        : <span aria-hidden="true" style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: GLYPHES, fontSize: 80, color: rgba(or, 0.7) }}>𓂀</span>}
                      <span style={{ position: 'absolute', top: 14, left: 14, background: 'rgba(10,6,3,.82)', border: `1px solid ${couleurStatut(e.statut)}`, color: couleurStatut(e.statut), fontFamily: TITRE, fontSize: px(11.5), letterSpacing: 2, textTransform: 'uppercase', padding: '4px 10px', borderRadius: 2 }}>{etiquetteStatut(e.statut)}</span>
                    </div>
                    <div style={{ padding: mobile ? '20px 18px 22px' : '26px 26px 28px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                      {(e.dates || e.lieu) && <p style={{ margin: '0 0 8px', fontFamily: TITRE, fontSize: px(12.5), letterSpacing: 2, textTransform: 'uppercase', color: or }}>{e.dates}{e.dates && e.lieu ? ' · ' : ''}{e.lieu}</p>}
                      <h3 style={{ margin: '0 0 10px', fontFamily: TITRE, fontWeight: 700, fontSize: px(mobile ? 23 : 28), lineHeight: 1.15, color: clair }}>{e.titre}</h3>
                      {e.texte && <p style={{ margin: 0, fontSize: 15.5, lineHeight: 1.65, color: doux }}>{e.texte}</p>}
                      {e.bouton && (
                        <div style={{ marginTop: 'auto', paddingTop: 20 }}>
                          {lien
                            ? <a href={lien} target="_blank" rel="noopener noreferrer" className="eg-bouton" style={bouton(true)}>{e.bouton}</a>
                            : <button type="button" className="eg-bouton" style={bouton(true)} onClick={() => aller(reservationActive ? 'eg-reserver' : voir.contact ? 'contact' : 'visite')}>{e.bouton}</button>}
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ── CARTOUCHE ── */}
      {voir.cartouche && (
        <section data-ancre="cartouche" style={{ position: 'relative', overflow: 'hidden', background: '#0b0704', padding: secPad, textAlign: 'center' }}>
          <div aria-hidden="true" style={{ position: 'absolute', inset: 0, backgroundImage: fondImage(c.photoSalle), backgroundSize: 'cover', backgroundPosition: 'center', opacity: 0.55 }} />
          <div aria-hidden="true" style={{ position: 'absolute', inset: 0, background: `radial-gradient(ellipse at 50% 50%, ${rgba('#0b0704', 0.35)} 0%, ${rgba('#0b0704', 0.88)} 78%), linear-gradient(180deg, ${fond}, transparent 22%, transparent 78%, ${fond})` }} />
          <div style={{ position: 'relative', maxWidth: 900, margin: '0 auto' }}>
            {titreSection('Atelier du scribe', c.titreCartouche, c.texteCartouche, true)}
            <div key={grave} className="eg-rev" style={{ display: 'flex', justifyContent: 'center', margin: '0 0 12px' }}>
              <div className="eg-cart" aria-label={`Cartouche : ${nomAffiche}`}>
                {signes.length === 0 && <span style={{ fontFamily: TITRE, color: doux, fontSize: 15, padding: '14px 6px' }}>Écrivez un prénom</span>}
                {signes.map((s, i) => (
                  <span key={i} className="eg-cart-gl" aria-hidden="true" style={{ ['--i' as any]: i, fontFamily: GLYPHES, fontSize: mobile ? 34 : 56, lineHeight: 1.1, color: or, filter: 'drop-shadow(0 3px 4px rgba(0,0,0,.8))' } as React.CSSProperties}>{s.glyphe}</span>
                ))}
              </div>
            </div>
            {signes.length > 0 && <p aria-hidden="true" style={{ margin: '0 0 24px', fontFamily: TITRE, fontSize: px(13), letterSpacing: 8, color: doux }}>{signes.map(s => s.lettre).join(' · ')}</p>}
            <form onSubmit={e => { e.preventDefault(); graver(); }} style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap', alignItems: 'stretch' }}>
              <label htmlFor="eg-nom" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>Votre prénom</label>
              <input id="eg-nom" value={nomSaisi} onChange={e => setNomSaisi(e.target.value.replace(/[^A-Za-zÀ-ÿ\s'-]/g, '').slice(0, 14))} maxLength={14} autoComplete="off" placeholder="Votre prénom"
                style={{ width: mobile ? '100%' : 280, maxWidth: '100%', padding: '13px 16px', background: 'rgba(10,6,3,.7)', border: `1px solid ${or}`, borderRadius: 2, color: clair, fontFamily: TITRE, fontSize: px(17), letterSpacing: 2, textAlign: 'center' }} />
              <button type="submit" className="eg-bouton" style={bouton()}>{c.boutonCartouche || 'Graver'}</button>
            </form>
            {c.noteCartouche && <p style={{ margin: '20px 0 0', fontSize: 13.5, fontStyle: 'italic', color: doux }}>{c.noteCartouche}</p>}
          </div>
        </section>
      )}

      {/* ── HORAIRES ET BILLETS ── */}
      {voir.visite && (
        <section data-ancre="visite" style={{ position: 'relative', overflow: 'hidden', background: fond, padding: secPad }}>
          {c.photoNil && <div aria-hidden="true" style={{ position: 'absolute', inset: 0, backgroundImage: fondImage(c.photoNil), backgroundSize: 'cover', backgroundPosition: 'center', opacity: 0.5 }} />}
          <div aria-hidden="true" style={{ position: 'absolute', inset: 0, background: `linear-gradient(180deg, ${fond} 0%, ${rgba(fond, 0.5)} 38%, ${rgba(fond, 0.82)} 100%)` }} />
          <div style={{ position: 'relative', maxWidth: 1180, margin: '0 auto' }}>
            {titreSection('Visite', c.titreVisite, c.texteVisite)}
            <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'minmax(0, 1fr) minmax(0, 1fr)', gap: mobile ? 22 : 34 }}>
              {horaires.length > 0 && (
                <div className="eg-rev" style={{ background: rgba(surface, 0.86), border: `1px solid ${bord}`, borderRadius: 3, padding: mobile ? '22px 20px' : '30px 32px', backdropFilter: 'blur(4px)' }}>
                  <h3 style={{ margin: '0 0 16px', fontFamily: TITRE, fontWeight: 700, fontSize: px(mobile ? 20 : 24), color: or }}>Horaires</h3>
                  {horaires.map((h, i) => (
                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', gap: 14, padding: '11px 0', borderTop: i ? `1px solid ${voile(clair, '22')}` : undefined, fontSize: 16 }}>
                      <span>{h.jour}</span><span style={{ color: doux, textAlign: 'right' }}>{h.heures}</span>
                    </div>
                  ))}
                </div>
              )}
              {billets.length > 0 && (
                <div className="eg-rev" style={{ background: rgba(surface, 0.86), border: `1px solid ${bord}`, borderRadius: 3, padding: mobile ? '22px 20px' : '30px 32px', backdropFilter: 'blur(4px)' }}>
                  <h3 style={{ margin: '0 0 16px', fontFamily: TITRE, fontWeight: 700, fontSize: px(mobile ? 20 : 24), color: or }}>Billets</h3>
                  {billets.map((b, i) => (
                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 14, padding: '11px 0', borderTop: i ? `1px solid ${voile(clair, '22')}` : undefined }}>
                      <span style={{ minWidth: 0, fontSize: 16 }}>{b.nom}{b.detail && <span style={{ display: 'block', fontSize: 13, color: doux }}>{b.detail}</span>}</span>
                      <span style={{ fontFamily: TITRE, fontWeight: 700, fontSize: px(19), color: clair, whiteSpace: 'nowrap' }}>{b.prix}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
            {(c.noteVisite || c.boutonVisite) && (
              <div className="eg-rev" style={{ marginTop: 30, display: 'flex', gap: 18, alignItems: 'center', flexWrap: 'wrap' }}>
                {c.boutonVisite && <button type="button" className="eg-bouton" style={bouton()} onClick={() => aller(reservationActive ? 'eg-reserver' : voir.contact ? 'contact' : 'visite')}>{c.boutonVisite}</button>}
                {c.noteVisite && <p style={{ margin: 0, fontSize: 15, fontStyle: 'italic', color: doux, flex: '1 1 260px' }}>{c.noteVisite}</p>}
              </div>
            )}
          </div>
        </section>
      )}

      {/* ── ACTUALITÉS ── */}
      {voir.actualites && (
        <section data-ancre="actualites" style={{ position: 'relative', background: surface, padding: secPad }}>
          <div style={{ maxWidth: 1280, margin: '0 auto' }}>
            {titreSection('Actualités', c.titreActus, c.texteActus)}
            <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'repeat(auto-fit, minmax(300px, 1fr))', gap: mobile ? 18 : 26 }}>
              {actus.map((a, i) => {
                const lien = lienWeb(a.lien);
                return (
                  <article key={i} className="eg-rev eg-carte" style={{ background: fond, border: `1px solid ${bord}`, borderRadius: 3, padding: mobile ? '22px 20px' : '28px 28px', minWidth: 0, display: 'flex', flexDirection: 'column' }}>
                    <p style={{ margin: '0 0 10px', fontFamily: TITRE, fontSize: px(12.5), letterSpacing: 2, textTransform: 'uppercase', color: or }}>{a.etiquette}{a.etiquette && a.date ? ' · ' : ''}{a.date}</p>
                    <h3 style={{ margin: '0 0 10px', fontFamily: TITRE, fontWeight: 700, fontSize: px(mobile ? 20 : 23), lineHeight: 1.25, color: clair }}>{a.titre}</h3>
                    {a.texte && <p style={{ margin: 0, fontSize: 15.5, lineHeight: 1.65, color: doux }}>{a.texte}</p>}
                    {lien && <a href={lien} target="_blank" rel="noopener noreferrer" className="eg-lien" style={{ display: 'inline-block', marginTop: 'auto', paddingTop: 16, fontFamily: TITRE, fontSize: px(13), letterSpacing: 2, textTransform: 'uppercase', color: or, textDecoration: 'none' }}>Lire la suite →</a>}
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ── ÉQUIPE ── */}
      {voir.equipe && (
        <section data-ancre="equipe" style={{ position: 'relative', background: fond, padding: secPad }}>
          <div style={{ maxWidth: 1280, margin: '0 auto' }}>
            {titreSection('Équipe', c.titreEquipe, c.texteEquipe)}
            <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'repeat(2, minmax(0, 1fr))' : 'repeat(auto-fill, minmax(230px, 1fr))', gap: mobile ? 14 : 26 }}>
              {membres.map((m, i) => (
                <div key={i} className="eg-rev" style={{ textAlign: 'center', minWidth: 0 }}>
                  <div aria-hidden="true" style={{ width: mobile ? 110 : 150, height: mobile ? 110 : 150, margin: '0 auto 14px', borderRadius: '50%', border: `2px solid ${or}`, padding: 4, background: surface }}>
                    <div style={{ width: '100%', height: '100%', borderRadius: '50%', backgroundImage: fondImage(m.photo), backgroundSize: 'cover', backgroundPosition: 'center', background: m.photo ? undefined : `radial-gradient(circle, ${rgba(or, 0.25)}, ${surface})`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {!m.photo && <span style={{ fontFamily: TITRE, fontWeight: 700, fontSize: px(mobile ? 30 : 40), color: or }}>{(m.nom.replace(/^(Dre?|Mme|M\.)\s+/i, '').trim().split(/\s+/).map(x => x.charAt(0)).slice(0, 2).join('') || '?').toUpperCase()}</span>}
                    </div>
                  </div>
                  <h3 style={{ margin: 0, fontFamily: TITRE, fontWeight: 700, fontSize: px(mobile ? 16 : 19), color: clair, overflowWrap: 'anywhere' }}>{m.nom}</h3>
                  {m.role && <p style={{ margin: '5px 0 0', fontFamily: TITRE, fontSize: px(12), letterSpacing: 1.5, textTransform: 'uppercase', color: or }}>{m.role}</p>}
                  {m.texte && <p style={{ margin: '8px 0 0', fontSize: 14.5, lineHeight: 1.5, color: doux }}>{m.texte}</p>}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── CONTACT ── */}
      {voir.contact && (
        <section data-ancre="contact" style={{ position: 'relative', background: surface, padding: secPad }}>
          <div style={{ maxWidth: 860, margin: '0 auto' }}>
            {titreSection('Contact', c.titreContact, c.texteContact)}
            <div className="eg-rev" style={{ background: fond, border: `1px solid ${bord}`, borderRadius: 3, padding: mobile ? '22px 18px' : '36px 38px', boxShadow: '0 24px 60px rgba(0,0,0,.45)' }}>
              <AddonContactVitrine
                isMobile={mobile}
                theme={{ ...themeAddon, bg: fond, taille: 'grand' }}
                data={{
                  titre: '',
                  champs: champsContact,
                  boutonTexte: c.boutonContact,
                  messageSuccesTitre: c.succesTitre,
                  messageSuccesTexte: c.succesTexte,
                  messageSuccesEmoji: '🏺',
                  endpoint: '/api/vitrines-contact',
                  vendeurId: vendeurId || 0,
                  templateId: 'vitrine-egypte',
                }}
              />
            </div>
          </div>
        </section>
      )}

      {/* ── RÉSERVATION ET ABONNEMENT (add-ons) ── */}
      <AddonsReservationVitrine siteId={siteId} reservationActive={reservationActive} abonnementActif={abonnementActif}
        idReservation="eg-reserver" idAbonnement="eg-abonnements" theme={themeAddon} />

      {/* ── PUB SPONSOR (add-on) ── */}
      {pubActive && !!vendeurId && (
        <div style={{ maxWidth: 1100, margin: '0 auto', padding: '10px 16px 30px' }}>
          <div style={{ background: surface, border: `1px solid ${voile(clair, '44')}`, padding: 16 }}>
            <AddonPubSponsor theme={themeAddon} data={{ siteId: vendeurId, gestionnaireId: vendeurId, pubActive, categorieSite: 'general', titreLabel: 'Nos partenaires' }} />
          </div>
        </div>
      )}

      {/* ── PIED DE PAGE ── */}
      <footer style={{ background: '#0b0704', color: clair, borderTop: `1px solid ${bord}`, padding: mobile ? '38px 16px 32px' : '58px 40px 38px' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>
          {!!vendeurId && (
            <div style={{ maxWidth: 900, margin: '0 0 32px' }}>
              <BoutiqueInfolettre gestionnaireId={vendeurId} couleur={or}
                theme={{ titre: clair, doux: voile(clair, 'bb'), bord: voile(clair, '55'), champFond: '#ffffff', champBord: voile(clair, '88'), champTexte: '#111111', boutonTexte: texteSur(or) }} />
            </div>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'minmax(0, 1.2fr) minmax(0, 1fr) minmax(0, 1fr)', gap: mobile ? 26 : 40, alignItems: 'start' }}>
            <div>
              <p style={{ margin: 0, fontFamily: TITRE, fontWeight: 700, fontSize: px(mobile ? 22 : 27), letterSpacing: 2, textTransform: 'uppercase', color: clair, lineHeight: 1.15 }}><span aria-hidden="true" style={{ fontFamily: GLYPHES, color: or, marginRight: 10 }}>𓂀</span>{c.nom}</p>
              {voirPied && (
                <div style={{ marginTop: 16, fontSize: 15, lineHeight: 1.7, color: doux }}>
                  {adresse && <p style={{ margin: 0 }}>{adresse}</p>}
                  {c.telephone && <p style={{ margin: 0 }}><a href={lienTel(c.telephone)} className="eg-lien">{c.telephone}</a></p>}
                  {c.courriel && <p style={{ margin: 0, overflowWrap: 'anywhere' }}><a href={`mailto:${c.courriel}`} className="eg-lien">{c.courriel}</a></p>}
                </div>
              )}
            </div>
            {liens.length > 0 && (
              <div>
                <p style={{ margin: '0 0 10px', fontFamily: TITRE, fontSize: px(13), letterSpacing: 3, textTransform: 'uppercase', color: or }}>Nous suivre</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 15.5 }}>
                  {liens.map((l, i) => <a key={i} href={l.url} target="_blank" rel="noopener noreferrer" className="eg-lien" style={{ textDecoration: 'none', color: clair }}>{l.nom} ↗</a>)}
                </div>
              </div>
            )}
            <div style={{ fontSize: 14, lineHeight: 1.6, color: doux }}>
              <p style={{ margin: 0 }}>© {new Date().getFullYear()} {c.nom}{c.piedDePage ? ` — ${c.piedDePage}` : ''}</p>
              {!cacherBadge && <p style={{ margin: '6px 0 0', fontSize: 12.5, opacity: 0.75 }}>Propulsé par <strong>e-Vend Studio</strong></p>}
            </div>
          </div>
        </div>
      </footer>

      {/* ── BOUTON « EFFETS » (le visiteur peut tout calmer) ── */}
      {c.fxBoutonCalme && (
        <div style={{ position: isPreview ? 'sticky' : 'fixed', bottom: 0, left: 0, height: 0, zIndex: 70 }}>
          <button type="button" onClick={changerCalme} aria-pressed={calme} aria-label={calme ? 'Effets visuels désactivés. Toucher pour les réactiver.' : 'Effets visuels activés. Toucher pour les désactiver.'}
            style={{ position: 'absolute', left: 12, bottom: 12, background: voile(fond, 'ee'), color: clair, border: `1px solid ${or}`, borderRadius: 3, padding: '7px 14px', cursor: 'pointer', fontFamily: TITRE, fontSize: 12.5, letterSpacing: 1.5, textTransform: 'uppercase', boxShadow: '0 4px 16px rgba(0,0,0,.6)', whiteSpace: 'nowrap' }}>
            ☀ Effets : <span style={{ color: or }}>{calme ? 'calmes' : 'actifs'}</span>
          </button>
        </div>
      )}
    </div>
  );
}