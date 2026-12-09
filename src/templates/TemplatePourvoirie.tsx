// CHEMIN : src/templates/TemplatePourvoirie.tsx
// e-Vend Studio — Template « Pourvoirie » (vitrine-pourvoirie) — style « Lac et forêt »
// Pour une pourvoirie, un camp de pêche, un guide de chasse, un club de pêche : forfaits, calendrier des saisons, territoire, hébergement, guides.
// Effets : ondes sur l'eau qui suivent le curseur (ou le doigt), poisson qui saute de temps en temps,
// bascule Aube / Crépuscule (couleurs, étoiles, lune ou soleil), calendrier des saisons, prises du jour en polaroïds, liste « Avant de partir ».
// Pêche et chasse sont deux offres séparées : on peut afficher l'une, l'autre ou les deux.
// Aucune réglementation n'est écrite dans le template : le calendrier et l'encadré « permis » sont rédigés par le gestionnaire.
// Le contenu est enregistré dans config.pourvoirie du site.
// Les demandes arrivent dans la MESSAGERIE du tableau de bord (aucun courriel envoyé au nom de la plateforme).
// Add-ons branchés ici : Contact, Réservation/Abonnement, Pub sponsor, « Cacher Propulsé par », Infolettre.
// Les politiques sont ajoutées sous le site par SitePreview (PolitiquesVitrine).
// Tout le contenu est affiché comme du TEXTE (jamais en HTML), les nombres sont bornés et les adresses validées.

import React, { useEffect, useRef, useState } from 'react';
import AddonContactVitrine from '../addons/contact/AddonContactVitrine';
import AddonPubSponsor from '../addons/pub-sponsor/AddonPubSponsor';
import AddonsReservationVitrine, { PropsReservationVitrine } from '../addons/vitrine/AddonsReservationVitrine';
import BoutiqueInfolettre from '../components/BoutiqueInfolettre';
import { completer, lienWeb, pex, texteSur, useCacherBadge, useLargeur, voile } from './communVitrine';

// ─── TYPES ─────────────────────────────────────────────────────────

export type PolicePourvoirie = 'fraunces' | 'playfair' | 'dmserif';
export type TypeOffre = 'peche' | 'chasse' | 'sejour';
export type MomentPv = 'aube' | 'crepuscule';
export type SectionPv = 'forfaits' | 'saisons' | 'territoire' | 'prises' | 'hebergement' | 'guides' | 'preparer' | 'avis' | 'faq' | 'contact';

export interface ForfaitPv { nom: string; type: TypeOffre; duree: string; prix: number; badge: string; inclus: string; }
export interface EspecePv { nom: string; emoji: string; type: 'peche' | 'chasse'; mois: number[]; }
export interface LacPv { nom: string; superficie: string; especes: string; texte: string; photo: string; }
export interface PrisePv { espece: string; poids: string; date: string; nom: string; photo: string; }
export interface LogementPv { nom: string; capacite: string; prix: number; equipements: string; texte: string; photo: string; }
export interface GuidePv { nom: string; role: string; texte: string; photo: string; }
export interface AvisPv { citation: string; nom: string; detail: string; note: number; }
export interface FaqPv { question: string; reponse: string; }
export interface ChiffrePv { valeur: string; nom: string; }
export interface LienPv { nom: string; url: string; }

export interface ConfigPourvoirie {
  nom: string;
  surtitre: string;
  titre: string;
  titreAccent: string;
  intro: string;
  boutonPrincipal: string;
  boutonSecondaire: string;
  photoAccueil: string;
  chiffres: ChiffrePv[];
  bandeau: string;

  offrePeche: boolean;
  offreChasse: boolean;
  momentDefaut: MomentPv;

  titreForfaits: string;
  texteForfaits: string;
  forfaits: ForfaitPv[];
  devise: string;
  boutonForfait: string;

  titreSaisons: string;
  texteSaisons: string;
  especes: EspecePv[];
  noteSaisons: string;

  titreTerritoire: string;
  texteTerritoire: string;
  lacs: LacPv[];

  titrePrises: string;
  textePrises: string;
  prises: PrisePv[];

  titreHebergement: string;
  texteHebergement: string;
  logements: LogementPv[];
  unitePrix: string;

  titreGuides: string;
  texteGuides: string;
  guides: GuidePv[];

  titrePreparer: string;
  textePreparer: string;
  listePreparer: string;
  titrePermis: string;
  textePermis: string;

  titreAvis: string;
  texteAvis: string;
  avis: AvisPv[];

  titreFaq: string;
  texteFaq: string;
  faq: FaqPv[];

  titreContact: string;
  texteContact: string;
  boutonContact: string;
  succesTitre: string;
  succesTexte: string;
  sujets: string[];
  horaires: string;

  whatsapp: string;
  messageWhatsapp: string;
  adresse: string;
  telephone: string;
  courriel: string;
  liens: LienPv[];

  // Effets (tout est réglable)
  animations: boolean;
  fxRides: boolean;
  fxPoisson: boolean;
  fxEtoiles: boolean;
  fxFeu: boolean;
  fxBandeau: boolean;
  fxApparition: boolean;
  fxBoutonCalme: boolean;
  fxCalmeDefaut: boolean;

  police: PolicePourvoirie;
  couleurFond: string;
  couleurSurface: string;
  couleurCreme: string;
  couleurCanard: string;
  couleurOrange: string;

  sections: Record<SectionPv, boolean>;
  piedDePage: string;
}

export const POLICES_POURVOIRIE: Record<PolicePourvoirie, { nom: string; famille: string; lien: string; echelle: number }> = {
  fraunces: { nom: 'Fraunces (serif gras et chaleureux)', famille: "'Fraunces', 'Georgia', 'Times New Roman', serif", lien: 'Fraunces:wght@600;800;900', echelle: 0.95 },
  playfair: { nom: 'Playfair Display (élégant)', famille: "'Playfair Display', 'Georgia', 'Times New Roman', serif", lien: 'Playfair+Display:wght@600;800;900', echelle: 0.92 },
  dmserif: { nom: 'DM Serif Display (classique)', famille: "'DM Serif Display', 'Georgia', 'Times New Roman', serif", lien: 'DM+Serif+Display', echelle: 1 },
};

export const SECTIONS_POURVOIRIE: [SectionPv, string][] = [
  ['forfaits', 'Forfaits'], ['saisons', 'Calendrier des saisons'], ['territoire', 'Le territoire (lacs)'], ['prises', 'Prises du jour'], ['hebergement', 'Hébergement'],
  ['guides', 'Guides et équipe'], ['preparer', 'Avant de partir'], ['avis', 'Témoignages'], ['faq', 'Questions fréquentes'], ['contact', 'Contact et horaires'],
];

export const TYPES_OFFRE: [TypeOffre, string][] = [['peche', 'Pêche'], ['chasse', 'Chasse'], ['sejour', 'Séjour tout inclus']];
export const NOMS_MOIS = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];

export const CONFIG_POURVOIRIE_DEFAUT: ConfigPourvoirie = {
  nom: 'Pourvoirie Lac et Forêt',
  surtitre: 'Pêche · Chasse · Séjours en nature',
  titre: 'Le lac, la forêt,',
  titreAccent: 'et rien d’autre.',
  intro: 'Des lacs poissonneux, un territoire sauvage, des guides qui connaissent chaque baie. Venez pêcher, chasser ou simplement respirer, et repartez avec des histoires à raconter.',
  boutonPrincipal: 'Voir les forfaits',
  boutonSecondaire: 'Réserver mon séjour',
  // Photos d'exemple libres de droits (Pexels, usage commercial permis) : à remplacer par les vôtres
  photoAccueil: pex(18324963, 1600),
  chiffres: [{ valeur: '12', nom: 'lacs sur le territoire' }, { valeur: '25 ans', nom: 'd’expérience en plein air' }, { valeur: '8', nom: 'chalets et camps' }, { valeur: '3 h', nom: 'de la ville' }],
  bandeau: 'Pêche à la truite\nChasse à l’orignal\nChalets au bord de l’eau\nGuides expérimentés\nSéjours tout inclus',

  offrePeche: true,
  offreChasse: true,
  momentDefaut: 'crepuscule',

  titreForfaits: 'Nos forfaits',
  texteForfaits: 'Choisissez votre aventure. Forfaits et prix d’exemple : remplacez-les par vos vrais forfaits.',
  forfaits: [
    { nom: 'Fin de semaine de pêche', type: 'peche', duree: '2 nuits', prix: 349, badge: 'Populaire', inclus: 'Hébergement en chalet\nBateau et moteur\nAccès à tous les lacs\nMise à l’eau et conseils du guide' },
    { nom: 'Pêche guidée', type: 'peche', duree: '1 jour', prix: 189, badge: '', inclus: 'Guide expérimenté\nBateau et équipement\nLunch de rivage\nNettoyage du poisson' },
    { nom: 'Semaine de chasse', type: 'chasse', duree: '6 nuits', prix: 1490, badge: 'Saison', inclus: 'Hébergement en camp\nGuide et appeleur\nTransport sur le territoire\nPréparation et entreposage' },
    { nom: 'Séjour tout inclus', type: 'sejour', duree: '4 nuits', prix: 890, badge: 'Coup de cœur', inclus: 'Chalet privé\nTous les repas\nActivités guidées\nFeu de camp et soirées' },
  ],
  devise: '$',
  boutonForfait: 'Je réserve',

  titreSaisons: 'Le calendrier des saisons',
  texteSaisons: 'Quand venir selon ce que vous cherchez. Cliquez ou touchez une espèce pour la mettre en évidence.',
  especes: [
    { nom: 'Truite mouchetée', emoji: '🐟', type: 'peche', mois: [5, 6, 7, 8, 9] },
    { nom: 'Doré jaune', emoji: '🎣', type: 'peche', mois: [5, 6, 7, 8, 9, 10] },
    { nom: 'Achigan', emoji: '🐠', type: 'peche', mois: [6, 7, 8, 9] },
    { nom: 'Orignal', emoji: '🫎', type: 'chasse', mois: [9, 10] },
    { nom: 'Cerf de Virginie', emoji: '🦌', type: 'chasse', mois: [10, 11] },
    { nom: 'Ours noir', emoji: '🐻', type: 'chasse', mois: [5, 6, 9] },
  ],
  noteSaisons: 'Exemple de calendrier : remplacez-le par les périodes de votre territoire. Les dates sont indicatives : consultez toujours la réglementation en vigueur avant de partir.',

  titreTerritoire: 'Le territoire',
  texteTerritoire: 'Des lacs aux caractères bien différents. Lacs d’exemple : décrivez les vôtres.',
  lacs: [
    { nom: 'Lac des Trembles', superficie: '420 hectares', especes: 'Truite mouchetée, Doré jaune', texte: 'Notre grand lac : eaux claires, îles et baies abritées.', photo: pex(11150982, 900) },
    { nom: 'Lac Miroir', superficie: '85 hectares', especes: 'Truite mouchetée', texte: 'Calme et sauvage. Idéal à l’aube, en canot.', photo: pex(25537921, 900) },
    { nom: 'Lac à la Loutre', superficie: '160 hectares', especes: 'Achigan, Doré jaune', texte: 'Herbiers et souches : le paradis du pêcheur patient.', photo: '' },
  ],

  titrePrises: 'Les prises du jour',
  textePrises: 'Les belles histoires de nos pêcheurs. Photos et prises d’exemple : remplacez-les par vos clients.',
  prises: [
    { espece: 'Truite mouchetée', poids: '2,1 kg', date: 'Juin', nom: 'Marc', photo: pex(17757923, 800) },
    { espece: 'Doré jaune', poids: '3,4 kg', date: 'Septembre', nom: 'Sophie', photo: pex(6884267, 800) },
    { espece: 'Truite brune', poids: '1,8 kg', date: 'Mai', nom: 'Étienne', photo: pex(3098642, 800) },
  ],

  titreHebergement: 'Où dormir',
  texteHebergement: 'Du chalet confortable au camp rustique. Hébergements d’exemple à adapter.',
  logements: [
    { nom: 'Chalet du Lac', capacite: '6 personnes', prix: 220, equipements: 'Poêle à bois\nCuisine complète\nQuai privé\nChauffage', texte: 'Face au lac, avec une grande galerie.', photo: pex(10119626, 900) },
    { nom: 'Camp de la Pinède', capacite: '4 personnes', prix: 140, equipements: 'Poêle à bois\nCuisinette\nBarbecue', texte: 'Plus rustique, au cœur de la forêt.', photo: pex(28625655, 900) },
  ],
  unitePrix: 'par nuit',

  titreGuides: 'Vos guides',
  texteGuides: 'Des gens d’ici qui connaissent chaque baie et chaque sentier. Équipe d’exemple : présentez la vôtre.',
  guides: [
    { nom: 'Guide principal', role: 'Pêche et chasse', texte: 'Il connaît le territoire comme le fond de sa poche.', photo: '' },
    { nom: 'Guide de pêche', role: 'Pêche à la mouche', texte: 'Patience, technique et bonne humeur garanties.', photo: '' },
  ],

  titrePreparer: 'Avant de partir',
  textePreparer: 'Cochez au fur et à mesure : votre liste reste sur votre appareil.',
  listePreparer: 'Permis et pièces d’identité\nVêtements chauds et imperméables\nBottes ou souliers de marche\nLunettes de soleil et chasse-moustiques\nLampe frontale\nGilet de sauvetage (selon la réglementation)\nPermis de pêche ou de chasse valide\nAppareil photo',
  titrePermis: 'Permis et réglementation',
  textePermis: 'Les permis, les quotas et les règlements de pêche et de chasse varient selon l’espèce et le territoire. Contactez-nous avant votre séjour : nous vous indiquons ce qui s’applique. (Texte d’exemple à adapter.)',

  titreAvis: 'Ils sont revenus',
  texteAvis: 'Ce qu’en disent nos visiteurs. Témoignages d’exemple à remplacer par ceux de vos clients.',
  avis: [
    { citation: 'Un séjour parfait : le lac, le calme, et un guide formidable. On revient l’an prochain.', nom: 'Marc', detail: 'Pêche, juin', note: 5 },
    { citation: 'Le chalet était propre et chaleureux, et les enfants ont adoré le canot.', nom: 'Sophie', detail: 'Séjour en famille', note: 5 },
    { citation: 'Très bien organisé, un territoire magnifique.', nom: 'Étienne', detail: 'Chasse, octobre', note: 5 },
  ],

  titreFaq: 'Questions fréquentes',
  texteFaq: 'Questions d’exemple : adaptez-les à votre pourvoirie.',
  faq: [
    { question: 'Faut-il apporter son équipement ?', reponse: 'Nous fournissons le bateau et les moteurs. Apportez votre canne, vos leurres et vos vêtements. Nous pouvons aussi vous prêter du matériel sur demande.' },
    { question: 'Peut-on venir avec des enfants ?', reponse: 'Bien sûr ! Nos chalets accueillent les familles et le canot est un grand classique.' },
    { question: 'Comment se rendre à la pourvoirie ?', reponse: 'Nous vous envoyons les indications et la carte lors de la confirmation de votre réservation.' },
    { question: 'Y a-t-il du signal cellulaire ?', reponse: 'Le signal est limité sur le territoire. Prévenez vos proches avant de partir.' },
  ],

  titreContact: 'Planifier votre séjour',
  texteContact: 'Dites-nous quand vous aimeriez venir et ce que vous cherchez. Nous vous répondons rapidement.',
  boutonContact: 'Envoyer ma demande',
  succesTitre: 'Merci !',
  succesTexte: 'Votre demande est bien reçue. Nous vous répondons très bientôt.',
  sujets: ['Pêche', 'Chasse', 'Séjour en chalet', 'Autre question'],
  horaires: 'Réservations : tous les jours, 8 h à 20 h\nOuvert de mai à novembre',

  whatsapp: '',
  messageWhatsapp: 'Bonjour ! J’aimerais des informations sur un séjour.',
  adresse: '',
  telephone: '',
  courriel: '',
  liens: [],

  animations: true,
  fxRides: true,
  fxPoisson: true,
  fxEtoiles: true,
  fxFeu: true,
  fxBandeau: true,
  fxApparition: true,
  fxBoutonCalme: true,
  fxCalmeDefaut: false,

  police: 'fraunces',
  couleurFond: '#0b1f2e',
  couleurSurface: '#123446',
  couleurCreme: '#f3ead7',
  couleurCanard: '#1f8a8f',
  couleurOrange: '#e0742b',

  sections: { forfaits: true, saisons: true, territoire: true, prises: true, hebergement: true, guides: true, preparer: true, avis: true, faq: true, contact: true },
  piedDePage: '',
};

const COULEURS: (keyof ConfigPourvoirie)[] = ['couleurFond', 'couleurSurface', 'couleurCreme', 'couleurCanard', 'couleurOrange'];
const estCouleur = (v: any) => typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v);
const texte = (v: any, d: string) => (typeof v === 'string' ? v : d);
const liste = (v: any): any[] => (Array.isArray(v) ? v.filter(x => x && typeof x === 'object') : []);
const borne = (v: any, mini: number, maxi: number, d: number) => (typeof v === 'number' && isFinite(v) ? Math.max(mini, Math.min(maxi, v)) : d);
const vrai = (v: any, d: boolean) => (typeof v === 'boolean' ? v : d);
const nettoyerMois = (v: any): number[] => {
  const sortie: number[] = [];
  (Array.isArray(v) ? v : []).forEach((m: any) => { const n = typeof m === 'number' ? Math.round(m) : NaN; if (n >= 1 && n <= 12 && sortie.indexOf(n) < 0) sortie.push(n); });
  return sortie.sort((a, b) => a - b);
};

export function completerPourvoirie(c: any): ConfigPourvoirie {
  const d = CONFIG_POURVOIRIE_DEFAUT;
  const r = completer(d, c) as any;
  const s: any = { ...r };
  COULEURS.forEach(k => { if (!estCouleur(r[k])) s[k] = (d as any)[k]; });
  if (!(r.police in POLICES_POURVOIRIE)) s.police = d.police;
  if (r.momentDefaut !== 'aube' && r.momentDefaut !== 'crepuscule') s.momentDefaut = d.momentDefaut;
  s.devise = texte(r.devise, d.devise).slice(0, 4);
  s.unitePrix = texte(r.unitePrix, d.unitePrix).slice(0, 30);
  (['animations', 'fxRides', 'fxPoisson', 'fxEtoiles', 'fxFeu', 'fxBandeau', 'fxApparition', 'fxBoutonCalme', 'fxCalmeDefaut', 'offrePeche', 'offreChasse'] as (keyof ConfigPourvoirie)[])
    .forEach(k => { s[k] = vrai(r[k], (d as any)[k]); });
  s.photoAccueil = texte(r.photoAccueil, '');
  s.bandeau = texte(r.bandeau, d.bandeau).slice(0, 500);
  s.listePreparer = texte(r.listePreparer, d.listePreparer).slice(0, 1200);
  s.horaires = texte(r.horaires, d.horaires).slice(0, 400);
  s.noteSaisons = texte(r.noteSaisons, d.noteSaisons).slice(0, 600);
  s.textePermis = texte(r.textePermis, d.textePermis).slice(0, 1500);
  s.whatsapp = texte(r.whatsapp, '').slice(0, 200);
  s.messageWhatsapp = texte(r.messageWhatsapp, d.messageWhatsapp).slice(0, 200);
  s.chiffres = liste(r.chiffres).slice(0, 4).map(x => ({ valeur: texte(x.valeur, ''), nom: texte(x.nom, '') }));
  s.forfaits = liste(r.forfaits).slice(0, 12).map(x => ({
    nom: texte(x.nom, ''), type: x.type === 'chasse' || x.type === 'sejour' ? x.type : 'peche', duree: texte(x.duree, '').slice(0, 40),
    prix: borne(x.prix, 0, 999999, 0), badge: texte(x.badge, '').slice(0, 20), inclus: texte(x.inclus, '').slice(0, 600),
  }));
  s.especes = liste(r.especes).slice(0, 14).map(x => ({ nom: texte(x.nom, ''), emoji: texte(x.emoji, '').slice(0, 8), type: x.type === 'chasse' ? 'chasse' : 'peche', mois: nettoyerMois(x.mois) }));
  s.lacs = liste(r.lacs).slice(0, 10).map(x => ({ nom: texte(x.nom, ''), superficie: texte(x.superficie, '').slice(0, 40), especes: texte(x.especes, '').slice(0, 200), texte: texte(x.texte, ''), photo: texte(x.photo, '') }));
  s.prises = liste(r.prises).slice(0, 9).map(x => ({ espece: texte(x.espece, ''), poids: texte(x.poids, '').slice(0, 30), date: texte(x.date, '').slice(0, 40), nom: texte(x.nom, '').slice(0, 60), photo: texte(x.photo, '') }));
  s.logements = liste(r.logements).slice(0, 10).map(x => ({ nom: texte(x.nom, ''), capacite: texte(x.capacite, '').slice(0, 40), prix: borne(x.prix, 0, 999999, 0), equipements: texte(x.equipements, '').slice(0, 500), texte: texte(x.texte, ''), photo: texte(x.photo, '') }));
  s.guides = liste(r.guides).slice(0, 8).map(x => ({ nom: texte(x.nom, ''), role: texte(x.role, ''), texte: texte(x.texte, ''), photo: texte(x.photo, '') }));
  s.avis = liste(r.avis).slice(0, 9).map(x => ({ citation: texte(x.citation, ''), nom: texte(x.nom, ''), detail: texte(x.detail, ''), note: Math.round(borne(x.note, 1, 5, 5)) }));
  s.faq = liste(r.faq).slice(0, 12).map(x => ({ question: texte(x.question, ''), reponse: texte(x.reponse, '') }));
  s.liens = liste(r.liens).slice(0, 8).map(x => ({ nom: texte(x.nom, ''), url: texte(x.url, '') }));
  s.sujets = (Array.isArray(r.sujets) ? r.sujets : []).filter((x: any) => typeof x === 'string' && x.trim()).slice(0, 10);
  return s as ConfigPourvoirie;
}

// ─── OUTILS ────────────────────────────────────────────────────────────

const SANS = "'Segoe UI', system-ui, -apple-system, Roboto, Helvetica, Arial, sans-serif";
const fondImage = (url: string) => (url ? `url("${url.replace(/["\\\n\r]/g, encodeURIComponent)}")` : undefined);
const lienTel = (t: string) => `tel:${t.replace(/[^\d+]/g, '')}`;
const alea = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const rgba = (hex: string, a: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
};
const melange = (a: string, b: string, t: number) => {
  const x = parseInt(a.slice(1), 16); const y = parseInt(b.slice(1), 16);
  const m = (s: number) => Math.round(((x >> s) & 255) * (1 - t) + ((y >> s) & 255) * t);
  return `#${[16, 8, 0].map(s => m(s).toString(16).padStart(2, '0')).join('')}`;
};
const lignes = (s: string, max: number, long = 90) => s.split('\n').map(x => x.trim()).filter(Boolean).slice(0, max).map(x => x.slice(0, long));
const argent = (n: number, devise: string) => `${String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} ${devise}`.trim();
const MOIS_COURTS = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];

// Rangée de sapins (silhouette), dessinée
function Sapins({ couleur, haut = 120, serre = 1 }: { couleur: string; haut?: number; serre?: number }) {
  const n = Math.round(46 * serre);
  const pas = 1200 / n;
  const arbres = Array.from({ length: n }).map((_, i) => {
    const x = i * pas + alea(i, 1) * pas * 0.6; const h = 34 + alea(i, 2) * (haut - 44); const w = 22 + alea(i, 3) * 20;
    return `M${x.toFixed(1)},${haut} L${(x + w / 2).toFixed(1)},${(haut - h).toFixed(1)} L${(x + w).toFixed(1)},${haut} Z M${(x + 3).toFixed(1)},${(haut - h * 0.45).toFixed(1)} L${(x + w / 2).toFixed(1)},${(haut - h * 1.05).toFixed(1)} L${(x + w - 3).toFixed(1)},${(haut - h * 0.45).toFixed(1)} Z`;
  }).join(' ');
  return (
    <svg aria-hidden="true" viewBox={`0 0 1200 ${haut}`} preserveAspectRatio="none" width="100%" height={haut} style={{ display: 'block' }}>
      <path d={arbres} fill={couleur} />
      <rect x="0" y={haut - 6} width="1200" height="6" fill={couleur} />
    </svg>
  );
}

// Courbes de niveau (fond « carte topographique »)
function Topo({ couleur, graine }: { couleur: string; graine: number }) {
  const courbes = Array.from({ length: 8 }).map((_, k) => {
    const r = 12 + k * 13;
    const pts = Array.from({ length: 36 }).map((__, j) => {
      const a = (j / 36) * Math.PI * 2;
      const rr = r * (1 + 0.16 * Math.sin(a * 3 + graine + k * 0.4) + 0.09 * Math.sin(a * 5 + graine * 2));
      return `${(200 + rr * Math.cos(a) * 1.7).toFixed(1)},${(100 + rr * Math.sin(a)).toFixed(1)}`;
    });
    return `M${pts.join(' L')} Z`;
  });
  return (
    <svg aria-hidden="true" viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice" width="100%" height="100%" style={{ display: 'block' }}>
      {courbes.map((d, i) => <path key={i} d={d} fill="none" stroke={couleur} strokeWidth="1.4" opacity={0.9 - i * 0.07} />)}
    </svg>
  );
}

function Poisson({ couleur, ventre, ...rest }: { couleur: string; ventre: string } & React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 120 56" aria-hidden="true" {...rest}>
      <path d="M8,28 C28,4 70,2 94,24 L116,6 C112,20 112,36 116,50 L94,32 C70,54 28,52 8,28 Z" fill={couleur} />
      <path d="M20,30 C40,40 70,42 92,32 C70,50 34,48 20,30 Z" fill={ventre} opacity="0.9" />
      <circle cx="26" cy="24" r="3.4" fill="#0b1f2e" />
      {[0, 1, 2, 3, 4].map(i => <circle key={i} cx={44 + i * 9} cy={22 + (i % 2) * 5} r="1.8" fill={ventre} opacity="0.85" />)}
    </svg>
  );
}

function Flamme({ fige, orange }: { fige: boolean; orange: string }) {
  return (
    <svg viewBox="0 0 60 80" width="44" height="58" aria-hidden="true" className={fige ? undefined : 'pv-flamme'} style={{ overflow: 'visible' }}>
      <path d="M30,4 C38,24 52,34 50,54 C48,70 38,76 30,76 C20,76 10,70 10,54 C10,40 22,32 30,4 Z" fill={orange} />
      <path d="M30,30 C35,42 42,48 40,60 C39,68 34,72 30,72 C26,72 21,68 21,60 C21,50 27,44 30,30 Z" fill="#ffd27a" />
      <path d="M8,76 L52,70 M10,70 L50,78" stroke="#6b4423" strokeWidth="6" strokeLinecap="round" />
    </svg>
  );
}

// ─── COMPOSANT ──────────────────────────────────────────────────────────

interface Props extends PropsReservationVitrine {
  config?: Partial<ConfigPourvoirie>;
  vendeurId?: number;
  pubActive?: boolean;
  isPreview?: boolean;
}

export default function TemplatePourvoirie({ config: partiel, vendeurId, pubActive, isPreview, siteId, reservationActive, abonnementActif }: Props) {
  const c = completerPourvoirie(partiel);
  const { racine, largeur } = useLargeur();
  const mobile = largeur < 760;
  const navCompact = largeur < 1560;
  const cacherBadge = useCacherBadge(vendeurId);
  const [menuOuvert, setMenuOuvert] = useState(false);
  const [moment, setMoment] = useState<MomentPv>(c.momentDefaut);
  const [momentChoisi, setMomentChoisi] = useState(false);
  const aube = (momentChoisi ? moment : c.momentDefaut) === 'aube';

  const police = POLICES_POURVOIRIE[c.police];
  const TITRE = police.famille;
  const px = (n: number) => Math.round(n * police.echelle);
  const marine = c.couleurFond; const canard = c.couleurCanard; const orange = c.couleurOrange; const creme = c.couleurCreme;
  // Palette selon le moment : crépuscule = foncé, aube = clair
  const fond = aube ? creme : marine;
  const surface = aube ? melange(creme, '#ffffff', 0.6) : c.couleurSurface;
  const txt = aube ? marine : creme;
  const doux = voile(txt, 'c4');
  const bord = rgba(txt, aube ? 0.2 : 0.18);
  const accent = aube ? melange(canard, '#000000', 0.25) : orange;
  const fondAlt = aube ? melange(creme, marine, 0.07) : melange(marine, '#000000', 0.22);
  const bandeauCol = canard; const surBandeau = texteSur(canard);
  const titreCol = aube ? melange(canard, '#000000', 0.25) : melange(canard, '#ffffff', 0.22);
  const lueur = (n = 40) => (aube ? `0 14px ${n}px -14px ${rgba(marine, 0.35)}` : `0 18px ${n}px -14px ${rgba(orange, 0.38)}`);

  const [choixCalme, setChoixCalme] = useState<boolean | null>(null);
  useEffect(() => {
    if (isPreview) return;
    try {
      const v = window.localStorage.getItem('pv-calme');
      if (v === '1') setChoixCalme(true); else if (v === '0') setChoixCalme(false);
    } catch (e) { /* stockage indisponible */ }
  }, [isPreview]);
  const calme = choixCalme === null ? c.fxCalmeDefaut : choixCalme;
  const changerCalme = () => {
    const suite = !calme; setChoixCalme(suite);
    if (!isPreview) { try { window.localStorage.setItem('pv-calme', suite ? '1' : '0'); } catch (e) { /* ignoré */ } }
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

  // ── Apparition au défilement ──
  const avecRev = c.fxApparition && !fige;
  const obs = useRef<IntersectionObserver | null>(null);
  useEffect(() => {
    const el = racine.current;
    if (!el) return;
    const nouveaux: HTMLElement[] = Array.prototype.slice.call(el.querySelectorAll('.pv-rev:not([data-obs])'));
    const direct = !avecRev || typeof IntersectionObserver === 'undefined';
    if (!direct && !obs.current) {
      obs.current = new IntersectionObserver(entrees => {
        entrees.forEach(e => { if (e.isIntersecting) { (e.target as HTMLElement).classList.add('pv-vu'); if (obs.current) obs.current.unobserve(e.target); } });
      }, { threshold: 0.1 });
    }
    nouveaux.forEach(n => {
      n.setAttribute('data-obs', '1');
      const parent = n.parentElement;
      const rang = parent ? Array.prototype.indexOf.call(parent.children, n) : 0;
      n.style.setProperty('--d', `${Math.min(rang, 8) * 0.08}s`);
      if (direct) n.classList.add('pv-vu'); else if (obs.current) obs.current.observe(n);
    });
  });
  useEffect(() => () => {
    if (obs.current) { obs.current.disconnect(); obs.current = null; }
    if (racine.current) Array.prototype.forEach.call(racine.current.querySelectorAll('[data-obs]'), (n: Element) => n.removeAttribute('data-obs'));
  }, [racine]);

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

  // ── Ondes sur l'eau (canvas) et poisson qui saute ──
  const accueil = useRef<HTMLDivElement>(null);
  const toile = useRef<HTMLCanvasElement>(null);
  const ajouterOnde = useRef<(x: number, y: number, g: number) => void>(() => undefined);
  const [saut, setSaut] = useState<{ x: number; k: number } | null>(null);
  useEffect(() => {
    const cv = toile.current; const h = accueil.current;
    if (!cv || !h || fige || !c.fxRides) { ajouterOnde.current = () => undefined; return; }
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    const rides: { x: number; y: number; t: number; g: number }[] = [];
    let raf = 0; let enCours = false; let dernier = 0; let dx = -999; let dy = -999;
    const DUREE = 2400;
    const tick = (now: number) => {
      const w = h.clientWidth; const hh = h.clientHeight; const dpr = Math.min(2, window.devicePixelRatio || 1);
      if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(hh * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(hh * dpr); }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, hh);
      for (let i = rides.length - 1; i >= 0; i--) if (now - rides[i].t > DUREE) rides.splice(i, 1);
      rides.forEach(r => {
        const p = (now - r.t) / DUREE;
        for (let k = 0; k < 3; k++) {
          const pp = p - k * 0.13;
          if (pp <= 0) continue;
          const rad = 5 + pp * 150 * r.g;
          ctx.beginPath();
          ctx.ellipse(r.x * w, r.y * hh, rad * 1.7, rad * 0.5, 0, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(255,255,255,${((1 - pp) * 0.5).toFixed(3)})`;
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
      });
      if (rides.length) raf = window.requestAnimationFrame(tick); else { enCours = false; ctx.clearRect(0, 0, w, hh); }
    };
    const ajouter = (x: number, y: number, g: number) => {
      if (rides.length > 24) rides.shift();
      rides.push({ x, y, t: performance.now(), g });
      if (!enCours) { enCours = true; raf = window.requestAnimationFrame(tick); }
    };
    ajouterOnde.current = ajouter;
    const pos = (e: PointerEvent) => { const r = h.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height, px: e.clientX, py: e.clientY }; };
    const bouger = (e: PointerEvent) => {
      const p = pos(e); const now = performance.now();
      if (p.y < 0.5 || p.y > 1 || now - dernier < 80) return;
      if (Math.abs(p.px - dx) + Math.abs(p.py - dy) < 38) return;
      dernier = now; dx = p.px; dy = p.py;
      ajouter(p.x, p.y, 0.55);
    };
    const toucher = (e: PointerEvent) => { const p = pos(e); ajouter(p.x, Math.max(0.56, Math.min(0.95, p.y)), 1.1); };
    h.addEventListener('pointermove', bouger);
    h.addEventListener('pointerdown', toucher);
    return () => { h.removeEventListener('pointermove', bouger); h.removeEventListener('pointerdown', toucher); if (raf) window.cancelAnimationFrame(raf); ajouterOnde.current = () => undefined; };
  }, [fige, c.fxRides]);

  useEffect(() => {
    if (fige || !c.fxPoisson) { setSaut(null); return; }
    let t1 = 0; let t2 = 0; let t3 = 0; let n = 0; let vivant = true;
    const prochain = () => {
      t1 = window.setTimeout(() => {
        if (!vivant) return;
        n += 1; const x = 0.2 + Math.random() * 0.6;
        setSaut({ x, k: n });
        t2 = window.setTimeout(() => ajouterOnde.current(x, 0.8, 0.9), 150);
        t3 = window.setTimeout(() => { ajouterOnde.current(x + 0.07, 0.8, 1); setSaut(null); prochain(); }, 1250);
      }, 5200 + Math.random() * 7000);
    };
    prochain();
    return () => { vivant = false; window.clearTimeout(t1); window.clearTimeout(t2); window.clearTimeout(t3); };
  }, [fige, c.fxPoisson]);

  // ── Données affichées ──
  const peche = c.offrePeche; const chasse = c.offreChasse;
  const forfaits = c.forfaits.filter(f => f.nom && (f.type === 'sejour' ? (peche || chasse) : f.type === 'peche' ? peche : chasse));
  const especes = c.especes.filter(e => e.nom && (e.type === 'peche' ? peche : chasse));
  const lacs = c.lacs.filter(l => l.nom);
  const prises = c.prises.filter(p => p.espece);
  const logements = c.logements.filter(l => l.nom);
  const guides = c.guides.filter(g => g.nom);
  const avis = c.avis.filter(a => a.citation && a.nom);
  const faq = c.faq.filter(f => f.question);
  const chiffres = c.chiffres.filter(x => x.valeur || x.nom);
  const bandeau = lignes(c.bandeau, 8, 40);
  const listeAvant = lignes(c.listePreparer, 14, 90);
  const horaires = lignes(c.horaires, 8, 60);
  const liens = c.liens.map(l => ({ nom: l.nom.trim(), url: lienWeb(l.url) })).filter(l => l.nom && l.url);
  const adresse = c.adresse.trim();

  const voir: Record<SectionPv, boolean> = {
    forfaits: c.sections.forfaits && forfaits.length > 0,
    saisons: c.sections.saisons && especes.length > 0,
    territoire: c.sections.territoire && lacs.length > 0 && peche,
    prises: c.sections.prises && prises.length > 0 && peche,
    hebergement: c.sections.hebergement && logements.length > 0,
    guides: c.sections.guides && guides.length > 0,
    preparer: c.sections.preparer && (listeAvant.length > 0 || !!c.textePermis.trim()),
    avis: c.sections.avis && avis.length > 0,
    faq: c.sections.faq && faq.length > 0,
    contact: c.sections.contact,
  };
  const ORDRE: [SectionPv, string][] = [
    ['forfaits', 'Forfaits'], ['saisons', 'Saisons'], ['territoire', 'Territoire'], ['prises', 'Prises'], ['hebergement', 'Hébergement'],
    ['guides', 'Guides'], ['preparer', 'Préparer'], ['avis', 'Avis'], ['faq', 'FAQ'], ['contact', 'Contact'],
  ];
  const menu = ORDRE.filter(([id]) => voir[id]);
  const aReservation = !!(reservationActive && siteId);
  const moitie = Math.ceil(menu.length / 2);
  const menuGauche = menu.slice(0, moitie); const menuDroite = menu.slice(moitie);
  const allerRdv = () => aller(aReservation ? 'pv-reserver' : voir.contact ? 'contact' : 'forfaits');

  const themeAddon = { primary: orange, primaryText: texteSur(orange), bg: surface, cardBg: surface, border: bord, text: txt, textDim: doux, fontTitre: TITRE, fontTexte: SANS };

  // ── Forfaits ──
  const [filtre, setFiltre] = useState<'tous' | TypeOffre>('tous');
  const typesPresents = TYPES_OFFRE.filter(([t]) => forfaits.some(f => f.type === t));
  const filtreActif = filtre !== 'tous' && typesPresents.some(([t]) => t === filtre) ? filtre : 'tous';
  const forfaitsVus = forfaits.filter(f => filtreActif === 'tous' || f.type === filtreActif);
  const [souhait, setSouhait] = useState('');
  const choisirForfait = (f: ForfaitPv) => { setSouhait(f.nom); if (aReservation && !voir.contact) allerRdv(); else aller(voir.contact ? 'contact' : 'pv-reserver'); };

  // ── Saisons ──
  const [espSel, setEspSel] = useState(-1);
  const moisCourant = new Date().getMonth() + 1;

  // ── Liste à cocher ──
  const [coches, setCoches] = useState<Record<number, boolean>>({});
  const nbCoches = listeAvant.filter((_, i) => coches[i]).length;

  const aujourdhui = (() => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; })();
  const champsContact = [
    { id: 'nom', type: 'text' as const, label: 'Votre nom', requis: true },
    { id: 'email', type: 'email' as const, label: 'Courriel', requis: true },
    { id: 'telephone', type: 'tel' as const, label: 'Téléphone' },
    { id: 'date', type: 'date' as const, label: 'Date d’arrivée souhaitée', min: aujourdhui },
    { id: 'personnes', type: 'text' as const, label: 'Nombre de personnes' },
    ...(c.sujets.length ? [{ id: 'sujet', type: 'select' as const, label: 'Sujet', options: c.sujets }] : []),
    { id: 'message', type: 'textarea' as const, label: 'Votre message', requis: true, largeurPleine: true },
  ];
  const composerContact = (form: Record<string, string>) => {
    const l: string[] = [];
    if (souhait) l.push(`Forfait souhaité : ${souhait}`);
    if (form.date) l.push(`Arrivée souhaitée : ${form.date}`);
    if (form.personnes) l.push(`Nombre de personnes : ${form.personnes}`);
    if (form.sujet) l.push(`Sujet : ${form.sujet}`);
    l.push('', form.message || '');
    return { sujet: `Demande — ${souhait || form.sujet || 'séjour'}`.slice(0, 190), message: l.join('\n').slice(0, 4900) };
  };

  // ── WhatsApp ──
  const wa = c.whatsapp.trim();
  const waChiffres = wa.replace(/\D/g, '');
  const lienWhatsapp = !wa ? '' : (/^[+\d\s().-]+$/.test(wa) && waChiffres.length >= 8 && waChiffres.length <= 15)
    ? `https://wa.me/${waChiffres}${c.messageWhatsapp ? `?text=${encodeURIComponent(c.messageWhatsapp)}` : ''}`
    : lienWeb(wa);

  const [faqOuverte, setFaqOuverte] = useState<number>(-1);
  const secPad = mobile ? '64px 16px' : '104px 40px';
  const classeRacine = ['pv', fige ? 'pv-fige' : '', avecRev ? 'pv-avecrev' : '', aube ? 'pv-aube' : 'pv-nuit'].filter(Boolean).join(' ');

  const bouton = (creux = false): React.CSSProperties => ({
    fontFamily: TITRE, fontWeight: 800, fontSize: px(mobile ? 15 : 16), cursor: 'pointer', padding: mobile ? '13px 22px' : '15px 30px',
    border: creux ? `2px solid ${rgba('#ffffff', 0.85)}` : `2px solid ${orange}`, borderRadius: 8, background: creux ? 'rgba(255,255,255,.08)' : orange, color: creux ? '#ffffff' : texteSur(orange),
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 10, textDecoration: 'none', lineHeight: 1.15, letterSpacing: 0.3,
  });

  const vague = (couleur: string, id: string, haut = false) => (
    <svg aria-hidden="true" viewBox="0 0 1200 30" preserveAspectRatio="none" width="100%" height="26" style={{ position: 'absolute', left: 0, right: 0, [haut ? 'top' : 'bottom']: -1, display: 'block', transform: haut ? 'none' : 'scaleY(-1)' } as React.CSSProperties} data-id={id}>
      <path d="M0,30 L0,14 C100,0 200,28 300,14 C400,0 500,28 600,14 C700,0 800,28 900,14 C1000,0 1100,28 1200,14 L1200,30 Z" fill={couleur} transform={haut ? 'translate(0,-0)' : undefined} />
    </svg>
  );

  const titreSection = (surtitre: string, t: string, intro: string, centre = false) => (
    <div className="pv-rev" style={{ marginBottom: mobile ? 30 : 50, maxWidth: centre ? 760 : 820, marginLeft: centre ? 'auto' : undefined, marginRight: centre ? 'auto' : undefined, textAlign: centre ? 'center' : 'left' }}>
      <p style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 12, justifyContent: centre ? 'center' : 'flex-start', fontFamily: SANS, fontWeight: 800, fontSize: 13, letterSpacing: 3, textTransform: 'uppercase', color: accent }}>
        <span aria-hidden="true" style={{ width: 34, height: 2, background: accent, display: 'inline-block' }} />{surtitre}
      </p>
      <h2 style={{ margin: '14px 0 0', fontFamily: TITRE, fontWeight: 900, fontSize: px(mobile ? 34 : 54), lineHeight: 1.06, letterSpacing: '-0.015em', color: txt, overflowWrap: 'anywhere' }}>{t}</h2>
      {intro && <p style={{ margin: '14px 0 0', fontSize: mobile ? 16 : 18, lineHeight: 1.7, color: doux }}>{intro}</p>}
    </div>
  );

  const carte = (extra: React.CSSProperties = {}): React.CSSProperties => ({ background: surface, border: `1px solid ${bord}`, borderRadius: 16, boxShadow: lueur(), color: txt, ...extra });
  const pastille = (actif: boolean): React.CSSProperties => ({
    fontFamily: SANS, fontWeight: 800, fontSize: 14, padding: '9px 18px', borderRadius: 30, cursor: 'pointer', color: actif ? texteSur(orange) : txt,
    border: `1px solid ${actif ? orange : bord}`, background: actif ? orange : 'transparent', transition: 'all .15s',
  });
  const etoiles = (n: number) => <span aria-label={`${n} étoiles sur 5`} style={{ color: '#f2b631', letterSpacing: 2, fontSize: 19 }}>{'★'.repeat(n)}<span style={{ opacity: 0.25 }}>{'★'.repeat(5 - n)}</span></span>;
  const puce = (t: string, i: number) => <span key={i} style={{ fontSize: 13, fontWeight: 700, padding: '4px 11px', borderRadius: 20, background: rgba(canard, aube ? 0.14 : 0.3), color: txt, border: `1px solid ${rgba(canard, 0.5)}` }}>{t}</span>;

  const etoilesCiel = Array.from({ length: mobile ? 34 : 60 }).map((_, i) => ({ x: alea(i, 1) * 100, y: alea(i, 2) * 52, r: 0.8 + alea(i, 3) * 1.8, d: alea(i, 4) * 4 }));
  const fondHero = c.photoAccueil
    ? undefined
    : aube
      ? `linear-gradient(180deg, #f6c48a 0%, #f3e1c0 48%, #5fa3a8 49%, ${melange(canard, '#000000', 0.2)} 100%)`
      : `linear-gradient(180deg, #06141f 0%, #123a4c 48%, #0f3a4a 49%, #08202e 100%)`;
  const voileHero = aube
    ? `linear-gradient(180deg, ${rgba('#ffb36b', 0.38)} 0%, ${rgba('#ffe3c4', 0.1)} 42%, ${rgba(marine, 0.55)} 100%)`
    : `linear-gradient(180deg, ${rgba('#050f18', 0.6)} 0%, ${rgba('#07182a', 0.3)} 42%, ${rgba('#050f18', 0.82)} 100%)`;

  return (
    <div ref={racine} className={classeRacine}
      style={{ position: 'relative', fontFamily: SANS, color: txt, background: fond, overflowX: 'clip', overflowWrap: 'break-word', minHeight: isPreview ? 700 : '100vh', transition: 'background .6s, color .6s' } as React.CSSProperties}>
      <link rel="stylesheet" href={`https://fonts.googleapis.com/css2?family=${police.lien}&display=swap`} />
      <style>{`
        .pv *, .pv *::before, .pv *::after { box-sizing: border-box; }
        .pv a { color: inherit; }
        .pv button:focus-visible, .pv a:focus-visible, .pv input:focus-visible, .pv [role="button"]:focus-visible { outline: 3px solid ${orange}; outline-offset: 3px; }
        .pv.pv-avecrev .pv-rev { opacity: 0; transform: translateY(26px); }
        .pv.pv-avecrev .pv-rev.pv-vu { opacity: 1; transform: none; transition: opacity .8s ease var(--d, 0s), transform .9s cubic-bezier(.2,.8,.2,1) var(--d, 0s); }
        .pv .pv-carte { transition: transform .25s, box-shadow .25s; }
        .pv .pv-carte:hover { transform: translateY(-5px); }
        .pv .pv-bouton { transition: transform .15s, filter .15s; }
        .pv .pv-bouton:hover { transform: translateY(-2px); filter: brightness(1.08); }
        .pv .pv-lien:hover { color: #ffe3c4; text-decoration: underline; }
        .pv .pv-saut { position: absolute; width: 74px; height: 38px; transform-origin: center; animation: pv-saut 1.15s cubic-bezier(.3,.6,.4,1) both; pointer-events: none; z-index: 3; }
        @keyframes pv-saut {
          0% { opacity: 0; transform: translate(-40px, 30px) rotate(-70deg) scale(.7); }
          12% { opacity: 1; }
          50% { opacity: 1; transform: translate(0, -80px) rotate(-5deg) scale(1); }
          88% { opacity: 1; }
          100% { opacity: 0; transform: translate(46px, 26px) rotate(72deg) scale(.7); }
        }
        .pv .pv-etoile { animation: pv-scint 3.4s ease-in-out infinite; }
        @keyframes pv-scint { 0%, 100% { opacity: .95; } 50% { opacity: .25; } }
        .pv .pv-astre { animation: pv-astre 9s ease-in-out infinite; }
        @keyframes pv-astre { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-8px); } }
        .pv .pv-flamme { transform-origin: 50% 90%; animation: pv-flamme 1.3s ease-in-out infinite; }
        @keyframes pv-flamme { 0%, 100% { transform: scale(1, 1) rotate(-1deg); } 35% { transform: scale(.95, 1.08) rotate(2deg); } 70% { transform: scale(1.04, .95) rotate(-2deg); } }
        .pv .pv-marq { display: flex; width: max-content; animation: pv-defile 38s linear infinite; }
        @keyframes pv-defile { to { transform: translateX(-50%); } }
        .pv .pv-entre { animation: pv-entre .5s ease both; }
        @keyframes pv-entre { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
        .pv .pv-faq-q { width: 100%; text-align: left; background: none; border: none; cursor: pointer; display: flex; justify-content: space-between; align-items: center; gap: 16px; padding: 20px 0; font-family: ${TITRE}; font-weight: 800; color: ${txt}; font-size: ${px(mobile ? 17 : 20)}px; }
        .pv .pv-plus { transition: transform .3s; flex-shrink: 0; width: 32px; height: 32px; border-radius: 50%; border: 1px solid ${accent}; color: ${accent}; display: inline-flex; align-items: center; justify-content: center; font-size: 20px; line-height: 1; }
        .pv .pv-polaroid { transition: transform .3s; }
        .pv .pv-polaroid:hover { transform: rotate(0deg) scale(1.03) !important; }
        .pv .pv-ligne-saison { transition: opacity .25s; }
        .pv input[type="checkbox"].pv-case { appearance: none; -webkit-appearance: none; width: 24px; height: 24px; border-radius: 6px; border: 2px solid ${accent}; background: transparent; cursor: pointer; flex-shrink: 0; position: relative; margin: 0; }
        .pv input[type="checkbox"].pv-case:checked { background: ${orange}; border-color: ${orange}; }
        .pv input[type="checkbox"].pv-case:checked::after { content: '✓'; position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; color: ${texteSur(orange)}; font-weight: 900; font-size: 15px; }
        .pv.pv-fige *, .pv.pv-fige *::before, .pv.pv-fige *::after { animation: none !important; transition: none !important; }
        .pv.pv-fige .pv-rev { opacity: 1 !important; transform: none !important; }
        .pv.pv-fige .pv-marq { width: auto; flex-wrap: wrap; justify-content: center; }
        .pv.pv-fige .pv-marq .pv-copie { display: none; }
        @media (prefers-reduced-motion: reduce) {
          .pv *, .pv *::before, .pv *::after { animation: none !important; transition: none !important; }
          .pv .pv-rev { opacity: 1 !important; transform: none !important; }
        }
      `}</style>

      {/* ── MENU (barre bleu-vert, logo au centre) ── */}
      <nav aria-label="Menu principal" style={{ position: isPreview ? 'sticky' : 'fixed', top: 0, left: 0, right: 0, zIndex: 40, background: bandeauCol, color: surBandeau, borderBottom: `1px solid ${rgba('#000000', 0.18)}` }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: navCompact ? 'space-between' : 'center', gap: 12, maxWidth: 1500, margin: '0 auto', minHeight: mobile ? 58 : 66, padding: mobile ? '0 12px 0 14px' : '0 28px', position: 'relative' }}>
          {!navCompact && (
            <div style={{ flex: 1, display: 'flex', justifyContent: 'flex-end', gap: largeur < 1500 ? 18 : 28, alignItems: 'center' }}>
              {menuGauche.map(([id, nom]) => (
                <button key={id} type="button" onClick={() => aller(id)} className="pv-lien" style={{ background: 'none', border: 'none', cursor: 'pointer', color: surBandeau, fontFamily: TITRE, fontWeight: 800, fontSize: 15, padding: '2px 0' }}>{nom}</button>
              ))}
            </div>
          )}
          <button type="button" onClick={() => { setMenuOuvert(false); racine.current?.scrollIntoView({ behavior: fige ? 'auto' : 'smooth', block: 'start' }); }}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: surBandeau, fontFamily: TITRE, fontSize: px(mobile ? 18 : 24), fontWeight: 900, padding: navCompact ? 0 : '0 34px', textAlign: 'center', display: 'flex', alignItems: 'center', gap: 10, minWidth: 0, flexShrink: 1 }}>
            <svg viewBox="0 0 40 40" width={mobile ? 26 : 32} height={mobile ? 26 : 32} aria-hidden="true" style={{ flexShrink: 0 }}><path d="M20 3 L31 20 H25 L33 33 H7 L15 20 H9 Z" fill={surBandeau} /></svg>
            <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', minWidth: 0 }}>{c.nom}</span>
          </button>
          {!navCompact && (
            <div style={{ flex: 1, display: 'flex', justifyContent: 'flex-start', gap: largeur < 1500 ? 18 : 28, alignItems: 'center' }}>
              {menuDroite.map(([id, nom]) => (
                <button key={id} type="button" onClick={() => aller(id)} className="pv-lien" style={{ background: 'none', border: 'none', cursor: 'pointer', color: surBandeau, fontFamily: TITRE, fontWeight: 800, fontSize: 15, padding: '2px 0' }}>{nom}</button>
              ))}
            </div>
          )}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0, ...(navCompact ? {} : { position: 'absolute', right: 16 }) }}>
            <button type="button" aria-pressed={aube} aria-label={aube ? 'Passer au crépuscule' : 'Passer à l’aube'} onClick={() => { setMoment(aube ? 'crepuscule' : 'aube'); setMomentChoisi(true); }}
              style={{ background: rgba('#000000', 0.18), color: surBandeau, border: `1px solid ${rgba(surBandeau, 0.55)}`, borderRadius: 30, padding: '7px 13px', cursor: 'pointer', fontFamily: SANS, fontWeight: 800, fontSize: 13, whiteSpace: 'nowrap' }}>
              {mobile ? (aube ? '🌅' : '🌙') : (aube ? '🌅 Aube' : '🌙 Crépuscule')}
            </button>
            {navCompact && (
              <button type="button" aria-label={menuOuvert ? 'Fermer le menu' : 'Ouvrir le menu'} aria-expanded={menuOuvert} onClick={() => setMenuOuvert(o => !o)}
                style={{ background: rgba('#000000', 0.18), border: `1px solid ${rgba(surBandeau, 0.55)}`, borderRadius: 10, width: 46, height: 40, cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 5, flexShrink: 0 }}>
                {[0, 1, 2].map(i => <span key={i} style={{ display: 'block', width: 22, height: 2.5, background: surBandeau, borderRadius: 2 }} />)}
              </button>
            )}
          </div>
        </div>
        {navCompact && menuOuvert && (
          <div style={{ background: bandeauCol, borderTop: `1px solid ${rgba('#000000', 0.2)}`, padding: '8px 16px 16px', display: 'flex', flexDirection: 'column', maxHeight: '72vh', overflowY: 'auto' }}>
            {menu.map(([id, nom]) => (
              <button key={id} type="button" onClick={() => aller(id)}
                style={{ textAlign: 'left', background: 'none', border: 'none', borderBottom: `1px solid ${rgba(surBandeau, 0.25)}`, cursor: 'pointer', color: surBandeau, fontFamily: TITRE, fontWeight: 800, fontSize: 17, padding: '14px 4px' }}>{nom}</button>
            ))}
            <button type="button" className="pv-bouton" onClick={() => { setMenuOuvert(false); allerRdv(); }} style={{ ...bouton(), marginTop: 14 }}>{c.boutonSecondaire || 'Réserver'}</button>
          </div>
        )}
      </nav>
      {!isPreview && <div style={{ height: mobile ? 58 : 66, background: bandeauCol }} />}

      {/* ── ACCUEIL (titre à gauche, photo dans une arche à droite) ── */}
      <header data-ancre="accueil" style={{ position: 'relative', overflow: 'hidden', background: fond, color: txt, transition: 'background .6s' }}>
        <div style={{ maxWidth: 1300, margin: '0 auto', padding: mobile ? '44px 20px 56px' : '80px 40px 90px', display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'minmax(0, 1fr) minmax(0, 1fr)', gap: mobile ? 40 : 60, alignItems: 'center' }}>
          <div>
            {c.surtitre && <p style={{ margin: 0, fontFamily: SANS, fontWeight: 800, fontSize: mobile ? 12.5 : 14, letterSpacing: 3, textTransform: 'uppercase', color: accent }}>{c.surtitre}</p>}
            <h1 style={{ margin: '16px 0 0', fontFamily: TITRE, fontWeight: 900, fontSize: px(Math.round(Math.max(40, Math.min(76, Math.min(largeur, 1300) * (mobile ? 0.12 : 0.052))))), lineHeight: 1.06, letterSpacing: '-0.015em', color: titreCol, overflowWrap: 'anywhere' }}>
              {c.titre}
              {c.titreAccent && <span style={{ display: 'block', fontStyle: 'italic' }}>{c.titreAccent}</span>}
            </h1>
            {c.intro && <p style={{ margin: '24px 0 0', maxWidth: 520, fontSize: mobile ? 16 : 18, lineHeight: 1.75, color: txt, fontFamily: TITRE, fontWeight: 600 }}>{c.intro}</p>}
            <div style={{ marginTop: 30, display: 'flex', gap: 14, flexWrap: 'wrap' }}>
              {c.boutonPrincipal && <button type="button" className="pv-bouton" style={{ ...bouton(), borderRadius: 2 }} onClick={() => aller(voir.forfaits ? 'forfaits' : voir.contact ? 'contact' : 'accueil')}>{c.boutonPrincipal}</button>}
              {c.boutonSecondaire && <button type="button" className="pv-bouton" style={{ ...bouton(true), borderRadius: 2, color: txt, border: `2px solid ${accent}`, background: 'transparent' }} onClick={allerRdv}>{c.boutonSecondaire}</button>}
            </div>
          </div>
          <div style={{ position: 'relative', width: '100%', maxWidth: mobile ? 460 : 560, margin: '0 auto' }}>
            <span aria-hidden="true" style={{ position: 'absolute', left: mobile ? -10 : -22, top: 18, right: mobile ? 12 : 22, bottom: -14, background: orange, borderRadius: mobile ? '230px 230px 24px 24px' : '280px 280px 26px 26px', transform: 'rotate(-3deg)' }} />
            <div ref={accueil} style={{ position: 'relative', overflow: 'hidden', height: mobile ? 400 : 580, borderRadius: mobile ? '230px 230px 24px 24px' : '280px 280px 26px 26px', background: fondHero, backgroundColor: marine, color: '#ffffff', touchAction: 'pan-y', boxShadow: '0 24px 60px -18px rgba(0,0,0,.55)' }}>
              {c.photoAccueil && <div aria-hidden="true" style={{ position: 'absolute', inset: 0, backgroundImage: fondImage(c.photoAccueil), backgroundSize: 'cover', backgroundPosition: 'center' }} />}
              <div aria-hidden="true" style={{ position: 'absolute', inset: 0, background: voileHero, transition: 'background .6s' }} />
              {c.fxEtoiles && !aube && etoilesCiel.slice(0, mobile ? 20 : 34).map((e, i) => (
                <span key={i} aria-hidden="true" className={fige ? undefined : 'pv-etoile'} style={{ position: 'absolute', left: `${e.x}%`, top: `${e.y * 0.8}%`, width: e.r * 2, height: e.r * 2, borderRadius: '50%', background: '#ffffff', animationDelay: `${e.d}s`, opacity: 0.8 }} />
              ))}
              <span aria-hidden="true" className={fige ? undefined : 'pv-astre'} style={{ position: 'absolute', right: '14%', top: mobile ? '12%' : '10%', width: mobile ? 40 : 58, height: mobile ? 40 : 58, borderRadius: '50%',
                background: aube ? 'radial-gradient(circle at 40% 40%, #fff3c4, #ffb347)' : 'radial-gradient(circle at 36% 36%, #fffbe8, #e3dcc4 70%)', boxShadow: aube ? '0 0 60px 22px rgba(255,170,80,.55)' : '0 0 44px 10px rgba(240,236,210,.35)', transition: 'all .6s' }} />
              <canvas ref={toile} aria-hidden="true" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 2 }} />
              {saut && (
                <span key={saut.k} className="pv-saut" aria-hidden="true" style={{ left: `${saut.x * 100}%`, top: '76%' }}>
                  <Poisson couleur="#2e7d6f" ventre="#f1d9a0" style={{ width: '100%', height: '100%', display: 'block' }} />
                </span>
              )}
              <div style={{ position: 'absolute', left: 0, right: 0, bottom: -1, zIndex: 3, pointerEvents: 'none' }}><Sapins couleur={marine} haut={mobile ? 60 : 90} /></div>
            </div>
          </div>
        </div>
      </header>

      {/* ── BANDEAU DÉFILANT ── */}
      {c.fxBandeau && bandeau.length > 0 && (
        <div aria-hidden="true" style={{ background: aube ? marine : '#06141f', overflow: 'hidden', borderTop: `1px solid ${rgba('#ffffff', 0.1)}`, borderBottom: `1px solid ${rgba('#ffffff', 0.1)}` }}>
          <div className="pv-marq" style={{ padding: '16px 0', color: '#ffffff', fontFamily: TITRE, fontStyle: 'italic', fontWeight: 800, fontSize: px(mobile ? 18 : 23), letterSpacing: 0.5 }}>
            {[0, 1].map(copie => (
              <div key={copie} className={copie ? 'pv-copie' : undefined} style={{ display: 'flex', flexShrink: 0 }}>
                {bandeau.concat(bandeau).map((t, i) => <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: 22, paddingRight: 22, whiteSpace: 'nowrap' }}>{t}<span style={{ color: orange, fontSize: '0.7em' }}>◆</span></span>)}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── CHIFFRES ── */}
      {chiffres.length > 0 && (
        <div style={{ background: fond, padding: mobile ? '50px 16px 10px' : '76px 40px 20px' }}>
          <div style={{ maxWidth: 1200, margin: '0 auto', display: 'grid', gridTemplateColumns: mobile ? 'repeat(2, minmax(0, 1fr))' : `repeat(${chiffres.length}, minmax(0, 1fr))`, gap: mobile ? 14 : 24 }}>
            {chiffres.map((x, i) => (
              <div key={i} className="pv-rev" style={{ textAlign: 'center', padding: mobile ? '10px 6px' : '12px 10px', borderLeft: !mobile && i > 0 ? `1px solid ${bord}` : 'none', minWidth: 0 }}>
                <p style={{ margin: 0, fontFamily: TITRE, fontWeight: 900, fontSize: px(mobile ? 36 : 56), lineHeight: 1.05, color: accent }}>{x.valeur}</p>
                <p style={{ margin: '8px 0 0', fontSize: mobile ? 14 : 16, color: doux, fontWeight: 600 }}>{x.nom}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── FORFAITS ── */}
      {voir.forfaits && (
        <section data-ancre="forfaits" style={{ position: 'relative', background: fond, padding: secPad }}>
          <div style={{ maxWidth: 1250, margin: '0 auto' }}>
            {titreSection('Forfaits', c.titreForfaits, c.texteForfaits)}
            {typesPresents.length > 1 && (
              <div className="pv-rev" role="group" aria-label="Filtrer les forfaits" style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: mobile ? 24 : 34 }}>
                <button type="button" aria-pressed={filtreActif === 'tous'} onClick={() => setFiltre('tous')} style={pastille(filtreActif === 'tous')}>Tous</button>
                {typesPresents.map(([t, nom]) => <button key={t} type="button" aria-pressed={filtreActif === t} onClick={() => setFiltre(t)} style={pastille(filtreActif === t)}>{nom}</button>)}
              </div>
            )}
            <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'repeat(auto-fit, minmax(270px, 1fr))', gap: mobile ? 20 : 28 }}>
              {forfaitsVus.map((f, i) => (
                <article key={f.nom + i} className="pv-rev pv-carte" style={{ ...carte({ padding: mobile ? '24px 20px' : '32px 28px', display: 'flex', flexDirection: 'column', minWidth: 0, position: 'relative', borderTop: `4px solid ${f.type === 'chasse' ? orange : canard}` }) }}>
                  {f.badge && <span style={{ position: 'absolute', top: -13, right: 18, background: orange, color: texteSur(orange), fontWeight: 800, fontSize: 12.5, letterSpacing: 1, textTransform: 'uppercase', padding: '5px 12px', borderRadius: 20 }}>{f.badge}</span>}
                  <p style={{ margin: 0, fontSize: 12.5, fontWeight: 800, letterSpacing: 2, textTransform: 'uppercase', color: accent }}>{(TYPES_OFFRE.find(t => t[0] === f.type) || TYPES_OFFRE[0])[1]}{f.duree ? ` · ${f.duree}` : ''}</p>
                  <h3 style={{ margin: '10px 0 0', fontFamily: TITRE, fontWeight: 900, fontSize: px(mobile ? 24 : 28), lineHeight: 1.12 }}>{f.nom}</h3>
                  <p style={{ margin: '14px 0 0', fontFamily: TITRE, fontWeight: 900, fontSize: px(mobile ? 34 : 40), color: accent }}>{f.prix > 0 ? argent(f.prix, c.devise) : 'Sur demande'}</p>
                  <ul style={{ listStyle: 'none', margin: '16px 0 22px', padding: 0, display: 'grid', gap: 9, fontSize: 15.5, color: doux }}>
                    {lignes(f.inclus, 8, 80).map((l, k) => <li key={k} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}><span aria-hidden="true" style={{ color: accent, fontWeight: 900 }}>✓</span><span>{l}</span></li>)}
                  </ul>
                  <div style={{ marginTop: 'auto' }}>
                    <button type="button" className="pv-bouton" onClick={() => choisirForfait(f)} style={{ ...bouton(), width: '100%' }}>{c.boutonForfait || 'Réserver'}</button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── CALENDRIER DES SAISONS ── */}
      {voir.saisons && (
        <section data-ancre="saisons" style={{ position: 'relative', background: fondAlt, padding: secPad }}>
          {vague(fondAlt, 'pv-v-sais', true)}
          <div style={{ maxWidth: 1200, margin: '0 auto' }}>
            {titreSection('Saisons', c.titreSaisons, c.texteSaisons)}
            <div className="pv-rev" style={{ ...carte({ padding: mobile ? '16px 12px' : '28px 28px', overflowX: 'auto' }) }}>
              <div style={{ minWidth: 640 }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'minmax(150px, 1.5fr) repeat(12, minmax(28px, 1fr))', gap: 4, alignItems: 'center', marginBottom: 8 }}>
                  <span />
                  {MOIS_COURTS.map((m, i) => (
                    <span key={i} title={NOMS_MOIS[i]} style={{ textAlign: 'center', fontWeight: 800, fontSize: 13, padding: '4px 0', borderRadius: 6, color: i + 1 === moisCourant ? texteSur(orange) : doux, background: i + 1 === moisCourant ? orange : 'transparent' }}>{m}</span>
                  ))}
                </div>
                {especes.map((e, i) => {
                  const actif = espSel === -1 || espSel === i;
                  const col = e.type === 'chasse' ? orange : canard;
                  return (
                    <div key={e.nom + i} role="button" tabIndex={0} aria-pressed={espSel === i} className="pv-ligne-saison"
                      onClick={() => setEspSel(espSel === i ? -1 : i)} onKeyDown={ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); setEspSel(espSel === i ? -1 : i); } }}
                      style={{ display: 'grid', gridTemplateColumns: 'minmax(150px, 1.5fr) repeat(12, minmax(28px, 1fr))', gap: 4, alignItems: 'center', padding: '7px 0', borderTop: `1px solid ${bord}`, cursor: 'pointer', opacity: actif ? 1 : 0.3 }}>
                      <span style={{ fontFamily: TITRE, fontWeight: 800, fontSize: px(16), display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                        <span aria-hidden="true">{e.emoji}</span><span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{e.nom}</span>
                      </span>
                      {Array.from({ length: 12 }).map((_, m) => {
                        const dedans = e.mois.indexOf(m + 1) >= 0;
                        return <span key={m} aria-label={dedans ? `${NOMS_MOIS[m]} : ouvert` : undefined} style={{ height: 22, borderRadius: 5, background: dedans ? col : rgba(txt, 0.07), outline: m + 1 === moisCourant ? `1px solid ${rgba(txt, 0.5)}` : 'none' }} />;
                      })}
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="pv-rev" style={{ display: 'flex', gap: 22, flexWrap: 'wrap', marginTop: 18, fontSize: 14, fontWeight: 700, color: doux }}>
              {peche && <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}><span style={{ width: 22, height: 12, borderRadius: 4, background: canard, display: 'inline-block' }} />Pêche</span>}
              {chasse && <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}><span style={{ width: 22, height: 12, borderRadius: 4, background: orange, display: 'inline-block' }} />Chasse</span>}
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}><span style={{ width: 22, height: 14, borderRadius: 4, border: `1px solid ${rgba(txt, 0.5)}`, display: 'inline-block' }} />Mois en cours</span>
            </div>
            {c.noteSaisons && <p className="pv-rev" style={{ margin: '14px 0 0', fontSize: 14.5, lineHeight: 1.6, color: doux, fontStyle: 'italic', maxWidth: 820 }}>{c.noteSaisons}</p>}
          </div>
        </section>
      )}

      {/* ── TERRITOIRE ── */}
      {voir.territoire && (
        <section data-ancre="territoire" style={{ position: 'relative', background: fond, padding: secPad }}>
          <div style={{ maxWidth: 1250, margin: '0 auto' }}>
            {titreSection('Territoire', c.titreTerritoire, c.texteTerritoire)}
            <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'repeat(auto-fit, minmax(300px, 1fr))', gap: mobile ? 22 : 30 }}>
              {lacs.map((l, i) => (
                <article key={l.nom + i} className="pv-rev pv-carte" style={{ ...carte({ overflow: 'hidden', display: 'flex', flexDirection: 'column', minWidth: 0 }) }}>
                  <div style={{ position: 'relative', height: mobile ? 170 : 200, background: `linear-gradient(135deg, ${melange(canard, marine, 0.55)}, ${melange(canard, marine, 0.2)})`, overflow: 'hidden' }}>
                    {l.photo
                      ? <img src={l.photo} alt="" loading="lazy" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                      : <Topo couleur="rgba(255,255,255,.5)" graine={i * 2.3 + 1} />}
                    {l.superficie && <span style={{ position: 'absolute', left: 14, bottom: 14, background: rgba(marine, 0.85), color: '#ffffff', fontWeight: 800, fontSize: 13, padding: '5px 12px', borderRadius: 20 }}>{l.superficie}</span>}
                  </div>
                  <div style={{ padding: mobile ? '20px 18px 24px' : '24px 26px 28px' }}>
                    <h3 style={{ margin: 0, fontFamily: TITRE, fontWeight: 900, fontSize: px(mobile ? 24 : 27), lineHeight: 1.12 }}>{l.nom}</h3>
                    {l.texte && <p style={{ margin: '10px 0 0', fontSize: 15.5, lineHeight: 1.65, color: doux }}>{l.texte}</p>}
                    {l.especes && <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 14 }}>{l.especes.split(',').map(x => x.trim()).filter(Boolean).slice(0, 6).map((x, k) => puce(x.slice(0, 30), k))}</div>}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── PRISES DU JOUR ── */}
      {voir.prises && (
        <section data-ancre="prises" style={{ position: 'relative', background: fondAlt, padding: secPad }}>
          {vague(fondAlt, 'pv-v-pr', true)}
          <div style={{ maxWidth: 1200, margin: '0 auto' }}>
            {titreSection('Prises', c.titrePrises, c.textePrises)}
            <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'repeat(auto-fit, minmax(260px, 1fr))', gap: mobile ? 34 : 38, padding: mobile ? '6px 8px' : '10px 14px' }}>
              {prises.map((p, i) => (
                <figure key={p.espece + i} className="pv-rev pv-polaroid" style={{ margin: 0, background: '#fbf7ee', padding: '12px 12px 16px', borderRadius: 4, boxShadow: '0 16px 36px -10px rgba(0,0,0,.5)', transform: `rotate(${[-2.5, 1.8, -1.2][i % 3]}deg)`, color: '#1c2a33', minWidth: 0 }}>
                  <div style={{ position: 'relative', aspectRatio: '4 / 3', background: `linear-gradient(135deg, ${melange(canard, marine, 0.5)}, ${canard})`, overflow: 'hidden' }}>
                    {p.photo
                      ? <img src={p.photo} alt="" loading="lazy" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                      : <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Poisson couleur="#2e7d6f" ventre="#f1d9a0" style={{ width: '60%' }} /></div>}
                  </div>
                  <figcaption style={{ padding: '14px 4px 0', textAlign: 'center' }}>
                    <strong style={{ fontFamily: TITRE, fontStyle: 'italic', fontWeight: 800, fontSize: px(21), display: 'block' }}>{p.espece}{p.poids ? ` · ${p.poids}` : ''}</strong>
                    <span style={{ fontSize: 14, color: '#4a5a64' }}>{[p.nom, p.date].filter(Boolean).join(' · ')}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── HÉBERGEMENT ── */}
      {voir.hebergement && (
        <section data-ancre="hebergement" style={{ position: 'relative', background: fond, padding: secPad }}>
          <div style={{ maxWidth: 1250, margin: '0 auto' }}>
            {titreSection('Hébergement', c.titreHebergement, c.texteHebergement)}
            <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'repeat(auto-fit, minmax(340px, 1fr))', gap: mobile ? 22 : 32 }}>
              {logements.map((l, i) => (
                <article key={l.nom + i} className="pv-rev pv-carte" style={{ ...carte({ overflow: 'hidden', display: 'flex', flexDirection: 'column', minWidth: 0 }) }}>
                  <div style={{ position: 'relative', height: mobile ? 200 : 250, background: `linear-gradient(160deg, ${melange(canard, marine, 0.4)}, ${melange(orange, marine, 0.55)})`, overflow: 'hidden' }}>
                    {l.photo
                      ? <img src={l.photo} alt="" loading="lazy" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                      : <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0 }}><Sapins couleur={rgba(marine, 0.7)} haut={110} serre={0.6} /></div>}
                    {l.capacite && <span style={{ position: 'absolute', left: 14, top: 14, background: rgba(marine, 0.85), color: '#ffffff', fontWeight: 800, fontSize: 13, padding: '5px 12px', borderRadius: 20 }}>👥 {l.capacite}</span>}
                  </div>
                  <div style={{ padding: mobile ? '20px 18px 24px' : '26px 28px 30px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12, flexWrap: 'wrap' }}>
                      <h3 style={{ margin: 0, fontFamily: TITRE, fontWeight: 900, fontSize: px(mobile ? 24 : 28) }}>{l.nom}</h3>
                      {l.prix > 0 && <p style={{ margin: 0, color: accent, fontWeight: 800, fontSize: 17 }}>dès {argent(l.prix, c.devise)}{c.unitePrix ? ` ${c.unitePrix}` : ''}</p>}
                    </div>
                    {l.texte && <p style={{ margin: '10px 0 0', fontSize: 15.5, lineHeight: 1.65, color: doux }}>{l.texte}</p>}
                    {lignes(l.equipements, 8, 40).length > 0 && <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 14 }}>{lignes(l.equipements, 8, 40).map(puce)}</div>}
                    <div style={{ marginTop: 'auto', paddingTop: 20 }}>
                      <button type="button" className="pv-bouton" onClick={() => { setSouhait(l.nom); allerRdv(); }} style={{ ...bouton(), padding: '11px 22px', fontSize: px(15) }}>Réserver cet hébergement</button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── GUIDES ── */}
      {voir.guides && (
        <section data-ancre="guides" style={{ position: 'relative', background: fondAlt, padding: secPad }}>
          {vague(fondAlt, 'pv-v-gui', true)}
          <div style={{ maxWidth: 1200, margin: '0 auto' }}>
            {titreSection('Guides', c.titreGuides, c.texteGuides)}
            <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'repeat(auto-fit, minmax(250px, 1fr))', gap: mobile ? 24 : 32 }}>
              {guides.map((g, i) => (
                <div key={g.nom + i} className="pv-rev pv-carte" style={{ ...carte({ padding: mobile ? '24px 20px' : '32px 26px', textAlign: 'center', minWidth: 0 }) }}>
                  <div style={{ width: 120, height: 120, borderRadius: '50%', margin: '0 auto 18px', overflow: 'hidden', border: `3px solid ${orange}`, background: `linear-gradient(135deg, ${canard}, ${melange(canard, marine, 0.6)})`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {g.photo
                      ? <img src={g.photo} alt="" loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                      : <span aria-hidden="true" style={{ fontFamily: TITRE, fontWeight: 900, fontSize: 48, color: '#ffffff' }}>{g.nom.trim().charAt(0).toUpperCase()}</span>}
                  </div>
                  <h3 style={{ margin: 0, fontFamily: TITRE, fontWeight: 900, fontSize: px(23) }}>{g.nom}</h3>
                  {g.role && <p style={{ margin: '6px 0 0', color: accent, fontWeight: 800, fontSize: 14, letterSpacing: 1, textTransform: 'uppercase' }}>{g.role}</p>}
                  {g.texte && <p style={{ margin: '12px 0 0', fontSize: 15.5, lineHeight: 1.65, color: doux }}>{g.texte}</p>}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── AVANT DE PARTIR ── */}
      {voir.preparer && (
        <section data-ancre="preparer" style={{ position: 'relative', background: fond, padding: secPad }}>
          <div style={{ maxWidth: 1200, margin: '0 auto' }}>
            {titreSection('Préparer', c.titrePreparer, c.textePreparer)}
            <div style={{ display: 'grid', gridTemplateColumns: mobile || !c.textePermis.trim() || !listeAvant.length ? 'minmax(0, 1fr)' : 'minmax(0, 1.1fr) minmax(0, 0.9fr)', gap: mobile ? 24 : 36, alignItems: 'start' }}>
              {listeAvant.length > 0 && (
                <div className="pv-rev" style={{ ...carte({ padding: mobile ? '20px 16px' : '30px 32px' }) }}>
                  <p style={{ margin: '0 0 14px', fontWeight: 800, color: accent, fontSize: 14 }}>{nbCoches} / {listeAvant.length} prêt{nbCoches > 1 ? 's' : ''}</p>
                  <div style={{ height: 6, borderRadius: 4, background: rgba(txt, 0.12), marginBottom: 12, overflow: 'hidden' }}><div style={{ height: '100%', width: `${(nbCoches / listeAvant.length) * 100}%`, background: orange, transition: 'width .3s' }} /></div>
                  <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
                    {listeAvant.map((l, i) => (
                      <li key={i} style={{ borderBottom: i === listeAvant.length - 1 ? 'none' : `1px solid ${bord}` }}>
                        <label style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '13px 2px', cursor: 'pointer', fontSize: 16.5, fontWeight: 600, textDecoration: coches[i] ? 'line-through' : 'none', opacity: coches[i] ? 0.55 : 1 }}>
                          <input type="checkbox" className="pv-case" checked={!!coches[i]} onChange={() => setCoches(o => ({ ...o, [i]: !o[i] }))} />
                          <span>{l}</span>
                        </label>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {c.textePermis.trim() && (
                <div className="pv-rev" style={{ ...carte({ padding: mobile ? '22px 18px' : '32px 30px', borderLeft: `6px solid ${orange}` }) }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                    {c.fxFeu && <div style={{ position: 'relative', flexShrink: 0 }}>
                      {!aube && <span aria-hidden="true" style={{ position: 'absolute', inset: -26, borderRadius: '50%', background: `radial-gradient(circle, ${rgba(orange, 0.5)}, transparent 68%)` }} />}
                      <div style={{ position: 'relative' }}><Flamme fige={fige} orange={orange} /></div>
                    </div>}
                    <h3 style={{ margin: 0, fontFamily: TITRE, fontWeight: 900, fontSize: px(mobile ? 22 : 26), lineHeight: 1.15 }}>{c.titrePermis}</h3>
                  </div>
                  <p style={{ margin: '16px 0 0', fontSize: 16, lineHeight: 1.75, color: doux, whiteSpace: 'pre-line' }}>{c.textePermis}</p>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* ── AVIS ── */}
      {voir.avis && (
        <section data-ancre="avis" style={{ position: 'relative', background: fondAlt, padding: secPad }}>
          {vague(fondAlt, 'pv-v-avis', true)}
          <div style={{ maxWidth: 1250, margin: '0 auto' }}>
            {titreSection('Témoignages', c.titreAvis, c.texteAvis)}
            <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'repeat(auto-fit, minmax(300px, 1fr))', gap: mobile ? 20 : 28 }}>
              {avis.map((a, i) => (
                <figure key={i} className="pv-rev pv-carte" style={{ ...carte({ margin: 0, padding: mobile ? '22px 20px' : '30px 28px', display: 'flex', flexDirection: 'column', minWidth: 0 }) }}>
                  {etoiles(a.note)}
                  <blockquote style={{ margin: '14px 0 18px', fontFamily: TITRE, fontStyle: 'italic', fontSize: px(mobile ? 18 : 20), lineHeight: 1.55 }}>« {a.citation} »</blockquote>
                  <figcaption style={{ marginTop: 'auto', fontSize: 14.5 }}><strong style={{ fontSize: 16 }}>{a.nom}</strong>{a.detail && <span style={{ color: doux }}> · {a.detail}</span>}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── FAQ ── */}
      {voir.faq && (
        <section data-ancre="faq" style={{ position: 'relative', background: fond, padding: secPad }}>
          <div style={{ maxWidth: 880, margin: '0 auto' }}>
            {titreSection('FAQ', c.titreFaq, c.texteFaq)}
            <div className="pv-rev" style={{ ...carte({ padding: mobile ? '4px 18px' : '8px 34px' }) }}>
              {faq.map((f, i) => {
                const ouverte = faqOuverte === i;
                return (
                  <div key={i} style={{ borderBottom: i === faq.length - 1 ? 'none' : `1px solid ${bord}` }}>
                    <button type="button" className="pv-faq-q" aria-expanded={ouverte} aria-controls={`pv-faq-${i}`} onClick={() => setFaqOuverte(ouverte ? -1 : i)}>
                      <span>{f.question}</span><span className="pv-plus" aria-hidden="true" style={{ transform: ouverte ? 'rotate(45deg)' : 'none' }}>+</span>
                    </button>
                    {ouverte && f.reponse && <p id={`pv-faq-${i}`} className={fige ? undefined : 'pv-entre'} style={{ margin: '0 0 20px', fontSize: 16, lineHeight: 1.75, color: doux }}>{f.reponse}</p>}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ── CONTACT ET HORAIRES ── */}
      {voir.contact && (
        <section data-ancre="contact" style={{ position: 'relative', background: fondAlt, padding: secPad }}>
          {vague(fondAlt, 'pv-v-ct', true)}
          <div style={{ maxWidth: 1200, margin: '0 auto' }}>
            {titreSection('Contact', c.titreContact, c.texteContact)}
            {souhait && <p className="pv-rev" style={{ margin: '-18px 0 22px', fontWeight: 800, color: accent }}>Votre choix : {souhait}{' '}
              <button type="button" onClick={() => setSouhait('')} aria-label="Retirer ce choix" style={{ background: 'none', border: `1px solid ${accent}`, color: accent, borderRadius: 20, cursor: 'pointer', fontWeight: 800, padding: '2px 10px', marginLeft: 6 }}>Retirer ✕</button></p>}
            <div style={{ display: 'grid', gridTemplateColumns: mobile || (horaires.length === 0 && !adresse) ? 'minmax(0, 1fr)' : 'minmax(0, 1.2fr) minmax(0, 0.8fr)', gap: mobile ? 28 : 44, alignItems: 'start' }}>
              <div className="pv-rev" style={{ ...carte({ padding: mobile ? '22px 18px' : '34px 36px' }) }}>
                <AddonContactVitrine
                  isMobile={mobile}
                  theme={{ ...themeAddon, taille: 'grand' }}
                  data={{
                    titre: '',
                    champs: champsContact,
                    boutonTexte: c.boutonContact,
                    messageSuccesTitre: c.succesTitre,
                    messageSuccesTexte: c.succesTexte,
                    messageSuccesEmoji: '🎣',
                    endpoint: '/api/vitrines-contact',
                    vendeurId: vendeurId || 0,
                    templateId: 'vitrine-pourvoirie',
                    composerMessage: composerContact,
                  }}
                />
              </div>
              {(horaires.length > 0 || adresse || c.telephone) && (
                <div className="pv-rev" style={{ ...carte({ padding: mobile ? '22px 18px' : '30px 30px' }) }}>
                  {horaires.length > 0 && (
                    <>
                      <h3 style={{ margin: '0 0 12px', fontFamily: TITRE, fontWeight: 900, fontSize: px(24) }}>Heures et saison</h3>
                      <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 8, fontWeight: 600, fontSize: 15.5, color: doux }}>{horaires.map((h, i) => <li key={i} style={{ borderBottom: `1px solid ${bord}`, paddingBottom: 8 }}>{h}</li>)}</ul>
                    </>
                  )}
                  {adresse && <p style={{ margin: horaires.length ? '18px 0 0' : 0, fontWeight: 700, lineHeight: 1.6 }}>📍 {adresse}</p>}
                  {c.telephone && <p style={{ margin: '8px 0 0', fontWeight: 700 }}>📞 <a href={lienTel(c.telephone)}>{c.telephone}</a></p>}
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* ── RÉSERVATION ET ABONNEMENT (add-ons) ── */}
      <AddonsReservationVitrine siteId={siteId} reservationActive={reservationActive} abonnementActif={abonnementActif}
        idReservation="pv-reserver" idAbonnement="pv-abonnements" theme={themeAddon} />

      {/* ── PUB SPONSOR (add-on) ── */}
      {pubActive && !!vendeurId && (
        <div style={{ background: fondAlt, padding: '10px 16px 34px' }}>
          <div style={{ maxWidth: 1100, margin: '0 auto', ...carte({ padding: 16 }) }}>
            <AddonPubSponsor theme={themeAddon} data={{ siteId: vendeurId, gestionnaireId: vendeurId, pubActive, categorieSite: 'general', titreLabel: 'Nos partenaires' }} />
          </div>
        </div>
      )}

      {/* ── PIED DE PAGE ── */}
      <footer style={{ position: 'relative', background: canard, color: texteSur(canard), padding: mobile ? '44px 16px 96px' : '60px 40px 90px' }}>
                <div style={{ maxWidth: 1300, margin: '0 auto' }}>
          {!!vendeurId && (
            <div style={{ maxWidth: 900, margin: '0 0 36px' }}>
              <BoutiqueInfolettre gestionnaireId={vendeurId} couleur={orange}
                theme={{ titre: '#ffffff', doux: 'rgba(255,255,255,.78)', bord: 'rgba(255,255,255,.4)', champFond: '#ffffff', champBord: 'rgba(255,255,255,.6)', champTexte: '#111111', boutonTexte: texteSur(orange) }} />
            </div>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'minmax(0, 1.2fr) minmax(0, 1fr) minmax(0, 1fr)', gap: mobile ? 26 : 40, alignItems: 'start' }}>
            <div>
              <p style={{ margin: 0, fontFamily: TITRE, fontWeight: 900, fontSize: px(mobile ? 24 : 30), lineHeight: 1.1 }}><span aria-hidden="true" style={{ color: '#ffe3c4', marginRight: 8 }}>◆</span>{c.nom}</p>
              <div style={{ marginTop: 14, fontSize: 15, lineHeight: 1.7, color: 'rgba(255,255,255,.82)' }}>
                {adresse && <p style={{ margin: 0 }}>{adresse}</p>}
                {c.telephone && <p style={{ margin: 0 }}><a href={lienTel(c.telephone)} className="pv-lien">{c.telephone}</a></p>}
                {c.courriel && <p style={{ margin: 0, overflowWrap: 'anywhere' }}><a href={`mailto:${c.courriel}`} className="pv-lien">{c.courriel}</a></p>}
              </div>
            </div>
            {liens.length > 0 && (
              <div>
                <p style={{ margin: '0 0 10px', fontWeight: 800, fontSize: 14, letterSpacing: 2, textTransform: 'uppercase', color: '#ffe3c4' }}>Nous suivre</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 15.5 }}>
                  {liens.map((l, i) => <a key={i} href={l.url} target="_blank" rel="noopener noreferrer" className="pv-lien" style={{ textDecoration: 'none', color: '#ffffff' }}>{l.nom} ↗</a>)}
                </div>
              </div>
            )}
            <div style={{ fontSize: 14, lineHeight: 1.6, color: 'rgba(255,255,255,.78)' }}>
              <p style={{ margin: 0 }}>© {new Date().getFullYear()} {c.nom}{c.piedDePage ? ` — ${c.piedDePage}` : ''}</p>
              {!cacherBadge && <p style={{ margin: '6px 0 0', fontSize: 12.5, opacity: 0.8 }}>Propulsé par <strong>e-Vend Studio</strong></p>}
            </div>
          </div>
        </div>
      </footer>

      {/* ── WHATSAPP (bouton flottant) ET BOUTON « EFFETS » ── */}
      <div style={{ position: isPreview ? 'sticky' : 'fixed', bottom: 0, left: 0, right: 0, height: 0, zIndex: 70 }}>
        {c.fxBoutonCalme && (
          <button type="button" onClick={changerCalme} aria-pressed={calme} aria-label={calme ? 'Effets visuels désactivés. Toucher pour les réactiver.' : 'Effets visuels activés. Toucher pour les désactiver.'}
            style={{ position: 'absolute', left: 12, bottom: 12, background: aube ? marine : '#06141f', color: '#ffffff', border: `1px solid ${rgba('#ffffff', 0.45)}`, borderRadius: 30, padding: '8px 15px', cursor: 'pointer', fontFamily: SANS, fontWeight: 800, fontSize: 13, whiteSpace: 'nowrap' }}>
            ◆ Effets : <span style={{ color: '#ffb066' }}>{calme ? 'calmes' : 'actifs'}</span>
          </button>
        )}
        {lienWhatsapp && (
          <a href={lienWhatsapp} target="_blank" rel="noopener noreferrer" aria-label="Écrire sur WhatsApp"
            style={{ position: 'absolute', right: 14, bottom: 14, width: 58, height: 58, borderRadius: '50%', background: '#25d366', color: '#ffffff', border: `2px solid ${rgba('#ffffff', 0.8)}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 22px rgba(0,0,0,.4)' }}>
            <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true"><path fill="currentColor" d="M16 3C9.4 3 4 8.3 4 14.9c0 2.3.7 4.5 1.9 6.4L4 29l7.9-1.8c1.8 1 3.9 1.5 6.1 1.5 6.6 0 12-5.3 12-11.9S22.6 3 16 3zm0 21.8c-1.9 0-3.8-.5-5.4-1.5l-.4-.2-4.1.9.9-4-.3-.4a9.8 9.8 0 0 1-1.5-5.2C5.2 9.6 10 5 16 5s10.8 4.6 10.8 9.9S22 24.8 16 24.8zm5.4-7.3c-.3-.1-1.8-.9-2.1-1-.3-.1-.5-.1-.7.1-.2.3-.8 1-1 1.2-.2.2-.4.2-.7.1-.3-.1-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6.1-.1.3-.4.4-.5.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5-.1-.1-.7-1.6-.9-2.2-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.3-.7.3-1.3.2-1.4-.1-.1-.3-.2-.6-.3z" /></svg>
          </a>
        )}
      </div>
    </div>
  );
}