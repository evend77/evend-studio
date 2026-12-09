// CHEMIN : src/templates/TemplateLunetterie.tsx
// e-Vend Studio — Template « Lunetterie » (vitrine-lunetterie) — style « Optique Pop »
// Pour une lunetterie / un opticien / un optométriste : montures, essayage, examen de la vue, services, boutique.
// Style pop : contours épais, ombres franches, formes géométriques, étoiles, bandeau défilant.
// Effets : loupe qui rend la photo nette sous le curseur (ou le doigt), formes flottantes qui suivent la souris,
// essayage de montures sur un visage dessiné (les pupilles suivent le curseur), compte à rebours de promotion.
// Les montures sont dessinées (formes génériques, aucune marque) quand aucune photo n'est ajoutée.
// Le contenu est enregistré dans config.lunetterie du site.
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

export type PoliceLunetterie = 'montserrat' | 'fredoka' | 'baloo';
export type FormeMonture = 'ronde' | 'ovale' | 'carree' | 'oeil' | 'aviateur' | 'coeur';
export type SectionLq = 'montures' | 'essayage' | 'examen' | 'services' | 'boutique' | 'equipe' | 'avis' | 'faq' | 'contact';

export interface MontureLq { nom: string; forme: FormeMonture; couleur: string; prix: number; badge: string; photo: string; description: string; }
export interface CouleurLq { nom: string; hex: string; }
export interface ServiceLq { emoji: string; titre: string; texte: string; }
export interface PhotoLq { photo: string; legende: string; }
export interface MembreLq { nom: string; role: string; texte: string; photo: string; }
export interface AvisLq { citation: string; nom: string; detail: string; note: number; }
export interface FaqLq { question: string; reponse: string; }
export interface ChiffreLq { valeur: string; nom: string; }
export interface LienLq { nom: string; url: string; }

export interface ConfigLunetterie {
  nom: string;
  surtitre: string;
  titre: string;
  titreAccent: string;
  intro: string;
  boutonPrincipal: string;
  boutonSecondaire: string;
  photoAccueil: string;
  chiffres: ChiffreLq[];
  bandeau: string;

  promoActive: boolean;
  promoTitre: string;
  promoTexte: string;
  promoValeur: string;
  promoBouton: string;
  promoFin: string;

  titreMontures: string;
  texteMontures: string;
  montures: MontureLq[];
  devise: string;
  boutonMonture: string;

  titreEssayage: string;
  texteEssayage: string;
  couleursCadre: CouleurLq[];
  boutonEssayage: string;

  titreExamen: string;
  texteExamen: string;
  pointsExamen: string;
  photoExamen: string;
  boutonExamen: string;

  titreServices: string;
  texteServices: string;
  services: ServiceLq[];
  assurances: string;

  titreBoutique: string;
  texteBoutique: string;
  galerie: PhotoLq[];

  titreEquipe: string;
  texteEquipe: string;
  equipe: MembreLq[];

  titreAvis: string;
  texteAvis: string;
  avis: AvisLq[];

  titreFaq: string;
  texteFaq: string;
  faq: FaqLq[];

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
  liens: LienLq[];

  // Effets (tout est réglable)
  animations: boolean;
  fxLoupe: boolean;
  fxFlou: number;
  fxLoupeRayon: number;
  fxFormes: boolean;
  fxSuivi: boolean;
  fxBandeau: boolean;
  fxApparition: boolean;
  fxBoutonCalme: boolean;
  fxCalmeDefaut: boolean;

  police: PoliceLunetterie;
  couleurFond: string;
  couleurSurface: string;
  couleurEncre: string;
  couleurIndigo: string;
  couleurPeche: string;
  couleurBleu: string;
  couleurRose: string;

  sections: Record<SectionLq, boolean>;
  piedDePage: string;
}

export const POLICES_LUNETTERIE: Record<PoliceLunetterie, { nom: string; famille: string; lien: string; italique: boolean; echelle: number }> = {
  montserrat: { nom: 'Montserrat (gras et incliné, style affiche)', famille: "'Montserrat', 'Segoe UI', system-ui, sans-serif", lien: 'Montserrat:ital,wght@0,600;0,800;1,800;1,900', italique: true, echelle: 0.92 },
  fredoka: { nom: 'Fredoka (ronde et joyeuse)', famille: "'Fredoka', 'Segoe UI', system-ui, sans-serif", lien: 'Fredoka:wght@500;600;700', italique: false, echelle: 1.06 },
  baloo: { nom: 'Baloo 2 (arrondie et chaleureuse)', famille: "'Baloo 2', 'Segoe UI', system-ui, sans-serif", lien: 'Baloo+2:wght@600;800', italique: false, echelle: 1.04 },
};

export const FORMES_MONTURE: [FormeMonture, string][] = [
  ['ronde', 'Ronde'], ['ovale', 'Ovale'], ['carree', 'Carrée'], ['oeil', 'Œil-de-chat'], ['aviateur', 'Aviateur'], ['coeur', 'Cœur'],
];

export const SECTIONS_LUNETTERIE: [SectionLq, string][] = [
  ['montures', 'Montures'], ['essayage', 'Essayage'], ['examen', 'Examen de la vue'], ['services', 'Services'], ['boutique', 'La boutique (photos)'],
  ['equipe', 'Équipe'], ['avis', 'Témoignages'], ['faq', 'Questions fréquentes'], ['contact', 'Contact et horaires'],
];

export const CONFIG_LUNETTERIE_DEFAUT: ConfigLunetterie = {
  nom: 'Optique Pop',
  surtitre: 'Lunetterie et examen de la vue',
  titre: 'Voyez la vie',
  titreAccent: 'en couleurs !',
  intro: 'Des montures qui ont du caractère, des verres de qualité et une équipe qui prend le temps de bien vous conseiller. Essayez, comparez, repartez avec le sourire.',
  boutonPrincipal: 'Essayer des montures',
  boutonSecondaire: 'Prendre rendez-vous',
  // Photos d'exemple libres de droits (Pexels, usage commercial permis) : à remplacer par les vôtres
  photoAccueil: pex(28834289, 1400),
  chiffres: [{ valeur: '500+', nom: 'montures en magasin' }, { valeur: '30 min', nom: 'pour un examen complet' }, { valeur: '1 an', nom: 'de garantie sur les montures' }, { valeur: '0 $', nom: 'pour les ajustements' }],
  bandeau: 'Examen de la vue\nMontures tendance\nLentilles de contact\nAjustements gratuits\nLunettes de soleil à votre vue',

  promoActive: true,
  promoTitre: 'Gros solde',
  promoTexte: 'Sur une sélection de montures et de lunettes de soleil. Valeurs d’exemple à remplacer.',
  promoValeur: '-40 %',
  promoBouton: 'Voir les montures',
  promoFin: '',

  titreMontures: 'Nos montures',
  texteMontures: 'Un échantillon de notre collection. Essayez-les toutes en boutique. Montures d’exemple : remplacez-les par les vôtres.',
  montures: [
    { nom: 'Ronde Écaille', forme: 'ronde', couleur: '#8b5a2b', prix: 149, badge: 'Nouveau', photo: pex(4226865, 900), description: 'Un classique rond, léger et confortable.' },
    { nom: 'Soleil Rose', forme: 'oeil', couleur: '#ff3d6e', prix: 169, badge: 'Populaire', photo: pex(26575042, 900), description: 'Un œil-de-chat audacieux pour les jours de soleil.' },
    { nom: 'Carrée Jaune', forme: 'carree', couleur: '#ffd23f', prix: 139, badge: '', photo: pex(28616331, 900), description: 'Une monture graphique qui se remarque.' },
    { nom: 'Aviateur Métal', forme: 'aviateur', couleur: '#b8c0cc', prix: 189, badge: '', photo: pex(5766156, 900), description: 'Le grand classique, en métal fin.' },
    { nom: 'Ovale Tendance', forme: 'ovale', couleur: '#4f5aa8', prix: 129, badge: 'Solde', photo: pex(5752242, 900), description: 'Un ovale doux, facile à porter tous les jours.' },
    { nom: 'Coup de cœur', forme: 'coeur', couleur: '#e11d48', prix: 159, badge: 'Coup de cœur', photo: pex(5202049, 900), description: 'Pour celles et ceux qui aiment s’amuser.' },
  ],
  devise: '$',
  boutonMonture: 'Je veux l’essayer',

  titreEssayage: 'Trouvez votre paire',
  texteEssayage: 'Choisissez une forme, une couleur et des verres : la paire s’ajuste sur le visage. Puis venez l’essayer pour vrai !',
  couleursCadre: [
    { nom: 'Rose vif', hex: '#ff3d6e' }, { nom: 'Indigo', hex: '#4f5aa8' }, { nom: 'Pêche', hex: '#fdbf7b' }, { nom: 'Turquoise', hex: '#2fb8b0' },
    { nom: 'Jaune soleil', hex: '#ffd23f' }, { nom: 'Noir encre', hex: '#241f4a' }, { nom: 'Écaille', hex: '#8b5a2b' }, { nom: 'Blanc', hex: '#ffffff' },
  ],
  boutonEssayage: 'Réserver cet essayage',

  titreExamen: 'L’examen de la vue',
  texteExamen: 'Un examen complet, sans stress, avec du matériel moderne. Nous prenons le temps de bien vous expliquer les résultats.',
  pointsExamen: 'Vérification de l’acuité et de la santé des yeux\nConseils personnalisés pour vos écrans et votre quotidien\nOrdonnance remise sur place\nChoix de montures et de verres le même jour',
  photoExamen: pex(5996597, 1100),
  boutonExamen: 'Prendre rendez-vous',

  titreServices: 'Nos services',
  texteServices: 'Tout pour bien voir, au même endroit. Services d’exemple à adapter.',
  services: [
    { emoji: '👁', titre: 'Examen de la vue', texte: 'Un examen complet avec un professionnel de la vue.' },
    { emoji: '🔍', titre: 'Verres sur mesure', texte: 'Simples, progressifs, antireflets, teintés : on choisit ensemble.' },
    { emoji: '🕶', titre: 'Soleil à votre vue', texte: 'Vos lunettes de soleil avec votre prescription.' },
    { emoji: '🧷', titre: 'Ajustement et réparation', texte: 'Un ajustement rapide pour que vos lunettes restent confortables.' },
    { emoji: '💧', titre: 'Lentilles de contact', texte: 'Essai, suivi et conseils d’entretien.' },
    { emoji: '🧒', titre: 'Lunettes d’enfants', texte: 'Des montures solides et colorées pour les petits.' },
  ],
  assurances: 'Nous travaillons avec la plupart des assureurs. Apportez votre carte, nous nous occupons du reste.',

  titreBoutique: 'La boutique',
  texteBoutique: 'Un petit tour chez nous ? Photos d’exemple : ajoutez celles de votre boutique.',
  galerie: [
    { photo: pex(5201989, 900), legende: 'Le mur des montures' },
    { photo: pex(5201890, 900), legende: 'On choisit sa paire' },
    { photo: pex(5621877, 900), legende: 'Les conseils entre amis' },
    { photo: pex(5766154, 900), legende: 'L’essayage' },
    { photo: pex(13430474, 900), legende: 'Des couleurs partout' },
  ],

  titreEquipe: 'L’équipe',
  texteEquipe: 'Des gens passionnés, à l’écoute. Équipe d’exemple : remplacez-la par la vôtre.',
  equipe: [
    { nom: 'Camille D.', role: 'Opticienne', texte: 'Elle trouve la monture qui vous ressemble.', photo: pex(32593246, 700) },
    { nom: 'Samuel R.', role: 'Optométriste', texte: 'Il prend le temps de tout vous expliquer.', photo: pex(6749732, 700) },
  ],

  titreAvis: 'Ils voient la vie en couleurs',
  texteAvis: 'Exemples d’avis à remplacer par ceux de vos vrais clients.',
  avis: [
    { citation: 'Accueil chaleureux et choix incroyable. J’ai trouvé la paire parfaite en quelques minutes.', nom: 'Marie L.', detail: 'Nouvelles lunettes', note: 5 },
    { citation: 'L’examen était clair et rapide, et on m’a tout expliqué sans me presser.', nom: 'Jean P.', detail: 'Examen de la vue', note: 5 },
    { citation: 'Mes enfants adorent leurs montures colorées, et elles sont solides en plus.', nom: 'Sophie C.', detail: 'Lunettes d’enfants', note: 5 },
  ],

  titreFaq: 'Questions fréquentes',
  texteFaq: 'Les réponses sont des exemples à adapter à votre boutique.',
  faq: [
    { question: 'Dois-je prendre rendez-vous pour un examen ?', reponse: 'Oui, c’est préférable pour éviter l’attente. Pour essayer des montures, passez quand vous voulez.' },
    { question: 'Combien de temps pour recevoir mes lunettes ?', reponse: 'Cela dépend des verres choisis. Nous vous donnons un délai précis au moment de la commande.' },
    { question: 'Puis-je utiliser mon assurance ?', reponse: 'Oui, dans la plupart des cas. Apportez votre carte et nous vérifions votre couverture.' },
    { question: 'Les ajustements sont-ils gratuits ?', reponse: 'Oui, passez nous voir quand vos lunettes ont besoin d’un petit ajustement.' },
    { question: 'Puis-je apporter mon ordonnance d’ailleurs ?', reponse: 'Oui. Nous pouvons aussi vous aider à choisir les montures et les verres.' },
  ],

  titreContact: 'Venez nous voir !',
  texteContact: 'Une question, un rendez-vous, une monture à réserver ? Écrivez-nous, nous répondons en moins de 24 heures.',
  boutonContact: 'Envoyer le message',
  succesTitre: 'Message reçu !',
  succesTexte: 'Merci. Notre équipe vous répondra très bientôt.',
  sujets: ['Rendez-vous', 'Question sur une monture', 'Assurances', 'Autre'],
  horaires: 'Lundi au mercredi : 9 h à 18 h\nJeudi et vendredi : 9 h à 20 h\nSamedi : 10 h à 16 h\nDimanche : fermé',

  whatsapp: '',
  messageWhatsapp: 'Bonjour, j’aimerais prendre rendez-vous.',
  adresse: '',
  telephone: '',
  courriel: '',
  liens: [],

  animations: true,
  fxLoupe: true,
  fxFlou: 45,
  fxLoupeRayon: 95,
  fxFormes: true,
  fxSuivi: true,
  fxBandeau: true,
  fxApparition: true,
  fxBoutonCalme: true,
  fxCalmeDefaut: false,

  police: 'montserrat',
  couleurFond: '#7b72b8',
  couleurSurface: '#fff6ea',
  couleurEncre: '#241f4a',
  couleurIndigo: '#4f5aa8',
  couleurPeche: '#fdbf7b',
  couleurBleu: '#7fb0c4',
  couleurRose: '#ff3d6e',

  sections: { montures: true, essayage: true, examen: true, services: true, boutique: true, equipe: true, avis: true, faq: true, contact: true },
  piedDePage: 'Tous droits réservés.',
};

const COULEURS: (keyof ConfigLunetterie)[] = ['couleurFond', 'couleurSurface', 'couleurEncre', 'couleurIndigo', 'couleurPeche', 'couleurBleu', 'couleurRose'];
const estCouleur = (v: any) => typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v);
const texte = (v: any, d: string) => (typeof v === 'string' ? v : d);
const liste = (v: any): any[] => (Array.isArray(v) ? v.filter(x => x && typeof x === 'object') : []);
const borne = (v: any, mini: number, maxi: number, d: number) => (typeof v === 'number' && isFinite(v) ? Math.max(mini, Math.min(maxi, v)) : d);
const vrai = (v: any, d: boolean) => (typeof v === 'boolean' ? v : d);
const FORMES = ['ronde', 'ovale', 'carree', 'oeil', 'aviateur', 'coeur'];

export function completerLunetterie(c: any): ConfigLunetterie {
  const d = CONFIG_LUNETTERIE_DEFAUT;
  const r = completer(d, c) as any;
  const s: any = { ...r };
  COULEURS.forEach(k => { if (!estCouleur(r[k])) s[k] = (d as any)[k]; });
  if (!(r.police in POLICES_LUNETTERIE)) s.police = d.police;
  s.fxFlou = borne(r.fxFlou, 0, 100, d.fxFlou);
  s.fxLoupeRayon = borne(r.fxLoupeRayon, 50, 150, d.fxLoupeRayon);
  s.devise = texte(r.devise, d.devise).slice(0, 4);
  (['animations', 'fxLoupe', 'fxFormes', 'fxSuivi', 'fxBandeau', 'fxApparition', 'fxBoutonCalme', 'fxCalmeDefaut', 'promoActive'] as (keyof ConfigLunetterie)[])
    .forEach(k => { s[k] = vrai(r[k], (d as any)[k]); });
  s.photoAccueil = texte(r.photoAccueil, '');
  s.photoExamen = texte(r.photoExamen, '');
  s.bandeau = texte(r.bandeau, d.bandeau).slice(0, 500);
  s.pointsExamen = texte(r.pointsExamen, d.pointsExamen).slice(0, 700);
  s.horaires = texte(r.horaires, d.horaires).slice(0, 400);
  s.whatsapp = texte(r.whatsapp, '').slice(0, 200);
  s.messageWhatsapp = texte(r.messageWhatsapp, d.messageWhatsapp).slice(0, 200);
  s.promoFin = /^\d{4}-\d{2}-\d{2}$/.test(texte(r.promoFin, '')) ? r.promoFin : '';
  s.chiffres = liste(r.chiffres).slice(0, 4).map(x => ({ valeur: texte(x.valeur, ''), nom: texte(x.nom, '') }));
  s.montures = liste(r.montures).slice(0, 12).map(x => ({
    nom: texte(x.nom, ''), forme: FORMES.indexOf(x.forme) >= 0 ? x.forme : 'ronde', couleur: estCouleur(x.couleur) ? x.couleur : '#ff3d6e',
    prix: borne(x.prix, 0, 99999, 0), badge: texte(x.badge, '').slice(0, 20), photo: texte(x.photo, ''), description: texte(x.description, ''),
  }));
  s.couleursCadre = liste(r.couleursCadre).slice(0, 10).filter(x => estCouleur(x.hex)).map(x => ({ nom: texte(x.nom, ''), hex: x.hex }));
  if (!s.couleursCadre.length) s.couleursCadre = d.couleursCadre;
  s.services = liste(r.services).slice(0, 9).map(x => ({ emoji: texte(x.emoji, '').slice(0, 8), titre: texte(x.titre, ''), texte: texte(x.texte, '') }));
  s.galerie = liste(r.galerie).slice(0, 8).map(x => ({ photo: texte(x.photo, ''), legende: texte(x.legende, '') }));
  s.equipe = liste(r.equipe).slice(0, 6).map(x => ({ nom: texte(x.nom, ''), role: texte(x.role, ''), texte: texte(x.texte, ''), photo: texte(x.photo, '') }));
  s.avis = liste(r.avis).slice(0, 9).map(x => ({ citation: texte(x.citation, ''), nom: texte(x.nom, ''), detail: texte(x.detail, ''), note: Math.round(borne(x.note, 1, 5, 5)) }));
  s.faq = liste(r.faq).slice(0, 12).map(x => ({ question: texte(x.question, ''), reponse: texte(x.reponse, '') }));
  s.liens = liste(r.liens).slice(0, 8).map(x => ({ nom: texte(x.nom, ''), url: texte(x.url, '') }));
  s.sujets = (Array.isArray(r.sujets) ? r.sujets : []).filter((x: any) => typeof x === 'string' && x.trim()).slice(0, 10);
  return s as ConfigLunetterie;
}

// ─── OUTILS ────────────────────────────────────────────────────────────

const SANS = "'Segoe UI', system-ui, -apple-system, Roboto, Helvetica, Arial, sans-serif";
const fondImage = (url: string) => (url ? `url("${url.replace(/["\\\n\r]/g, encodeURIComponent)}")` : undefined);
const lienTel = (t: string) => `tel:${t.replace(/[^\d+]/g, '')}`;
const alea = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const rgba = (hex: string, a: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
};
const lignes = (s: string, max: number, long = 90) => s.split('\n').map(x => x.trim()).filter(Boolean).slice(0, max).map(x => x.slice(0, long));
const argent = (n: number, devise: string) => `${String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} ${devise}`.trim();

const VERRES = [
  { nom: 'Transparents', fill: 'rgba(255,255,255,0.38)' },
  { nom: 'Rosés', fill: 'rgba(255,140,185,0.62)' },
  { nom: 'Bleutés', fill: 'rgba(120,200,255,0.62)' },
  { nom: 'Ambrés', fill: 'rgba(255,170,60,0.66)' },
  { nom: 'Fumés', fill: 'rgba(60,52,96,0.82)' },
];
const TEINTS = ['#ffe0c2', '#f5c49a', '#d9a06d', '#a8714a', '#6f4a33'];

// Un verre de lunettes, centré sur (0,0)
function Verre({ forme, ...p }: { forme: FormeMonture } & React.SVGProps<SVGElement>) {
  const q: any = p;
  if (forme === 'ronde') return <circle r="42" {...q} />;
  if (forme === 'ovale') return <ellipse rx="49" ry="35" {...q} />;
  if (forme === 'carree') return <rect x="-45" y="-33" width="90" height="66" rx="15" {...q} />;
  if (forme === 'oeil') return <path d="M48,-4 C48,-26 32,-36 8,-32 C-14,-28 -40,-22 -48,-14 C-52,6 -40,34 -8,34 C26,34 48,22 48,-4 Z" {...q} />;
  if (forme === 'aviateur') return <path d="M-46,-30 C-10,-38 30,-38 46,-30 C50,10 30,40 0,38 C-30,36 -48,10 -46,-30 Z" {...q} />;
  return <path d="M0,34 C-62,-4 -42,-40 -19,-34 C-8,-31 -2,-24 0,-18 C2,-24 8,-31 19,-34 C42,-40 62,-4 0,34 Z" {...q} />;
}

// Une paire de lunettes dessinée (contour encre, cadre coloré, reflets)
function Monture({ forme, cadre, verre, encre, ...rest }: { forme: FormeMonture; cadre: string; verre?: string; encre: string } & React.SVGProps<SVGSVGElement>) {
  const g = (cx: number, miroir: boolean) => (
    <g transform={`translate(${cx} 62)${miroir ? ' scale(-1 1)' : ''}`}>
      <Verre forme={forme} fill={verre || 'rgba(255,255,255,0.38)'} stroke={encre} strokeWidth={15} strokeLinejoin="round" />
      <Verre forme={forme} fill="none" stroke={cadre} strokeWidth={8} strokeLinejoin="round" />
      <path d="M-24,-12 L-10,-24" stroke="#ffffff" strokeWidth={5} strokeLinecap="round" opacity={0.8} />
      <path d="M-26,0 L-22,-5" stroke="#ffffff" strokeWidth={5} strokeLinecap="round" opacity={0.8} />
    </g>
  );
  return (
    <svg viewBox="0 0 300 124" aria-hidden="true" {...rest}>
      <path d="M118,52 Q150,34 182,52" fill="none" stroke={encre} strokeWidth={14} strokeLinecap="round" />
      <path d="M32,48 L8,44 M268,48 L292,44" fill="none" stroke={encre} strokeWidth={14} strokeLinecap="round" />
      <path d="M118,52 Q150,34 182,52" fill="none" stroke={cadre} strokeWidth={7} strokeLinecap="round" />
      <path d="M32,48 L8,44 M268,48 L292,44" fill="none" stroke={cadre} strokeWidth={6} strokeLinecap="round" />
      {g(80, forme === 'oeil')}
      {g(220, false)}
    </svg>
  );
}

const pointsEtoile = (n: number, R: number, r: number) => Array.from({ length: n * 2 }).map((_, i) => {
  const a = (Math.PI * i) / n - Math.PI / 2; const rad = i % 2 === 0 ? R : r;
  return `${(50 + Math.cos(a) * rad).toFixed(1)},${(50 + Math.sin(a) * rad).toFixed(1)}`;
}).join(' ');

function Etoile({ fill, encre, taille, burst, ...rest }: { fill: string; encre: string; taille: number; burst?: boolean } & React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span aria-hidden="true" {...rest} style={{ display: 'inline-block', width: taille, height: taille, lineHeight: 0, ...(rest.style || {}) }}>
      <svg viewBox="0 0 100 100" width={taille} height={taille} style={{ overflow: 'visible' }}>
        <polygon points={burst ? pointsEtoile(14, 48, 38) : pointsEtoile(5, 46, 20)} fill={fill} stroke={encre} strokeWidth={4} strokeLinejoin="round" />
      </svg>
    </span>
  );
}

// Visage dessiné pour l'essayage : les yeux clignent et les pupilles suivent le curseur
function Visage({ forme, cadre, verre, encre, teint, cheveux, pupilles }: { forme: FormeMonture; cadre: string; verre: string; encre: string; teint: string; cheveux: string; pupilles: React.MutableRefObject<SVGGElement[]> }) {
  return (
    <svg viewBox="0 0 360 400" role="img" aria-label="Visage dessiné qui essaie une paire de lunettes" style={{ width: '100%', height: 'auto', display: 'block' }}>
      <path d="M58,200 C40,70 120,18 180,18 C240,18 320,70 302,200 C300,262 276,300 270,340 L90,340 C84,300 60,262 58,200 Z" fill={cheveux} stroke={encre} strokeWidth={5} strokeLinejoin="round" />
      <rect x="150" y="290" width="60" height="70" rx="10" fill={teint} stroke={encre} strokeWidth={5} />
      <path d="M40,400 C50,350 110,338 180,338 C250,338 310,350 320,400 Z" fill="#ff3d6e" stroke={encre} strokeWidth={5} />
      <ellipse cx="180" cy="190" rx="112" ry="130" fill={teint} stroke={encre} strokeWidth={5} />
      <ellipse cx="66" cy="204" rx="16" ry="26" fill={teint} stroke={encre} strokeWidth={5} />
      <ellipse cx="294" cy="204" rx="16" ry="26" fill={teint} stroke={encre} strokeWidth={5} />
      <path d="M72,150 C90,60 270,60 288,150 C250,100 110,100 72,150 Z" fill={cheveux} stroke={encre} strokeWidth={5} strokeLinejoin="round" />
      {[128, 232].map((cx, i) => (
        <g key={cx}>
          <ellipse cx={cx} cy="186" rx="20" ry="15" fill="#ffffff" stroke={encre} strokeWidth={4} className="lq-oeil" />
          <g ref={el => { if (el) pupilles.current[i] = el; }}>
            <circle cx={cx} cy="187" r="8" fill={encre} className="lq-oeil" />
            <circle cx={cx + 3} cy="184" r="2.6" fill="#ffffff" />
          </g>
          <path d={`M${cx - 24},158 Q${cx},146 ${cx + 24},158`} fill="none" stroke={encre} strokeWidth={6} strokeLinecap="round" />
        </g>
      ))}
      <path d="M180,196 Q170,226 184,230" fill="none" stroke={encre} strokeWidth={5} strokeLinecap="round" />
      <path d="M142,262 Q180,292 218,262" fill="none" stroke={encre} strokeWidth={6} strokeLinecap="round" />
      <ellipse cx="108" cy="240" rx="16" ry="9" fill="#ff3d6e" opacity={0.35} />
      <ellipse cx="252" cy="240" rx="16" ry="9" fill="#ff3d6e" opacity={0.35} />
      <Monture x={42} y={134} width={276} height={114} forme={forme} cadre={cadre} verre={verre} encre={encre} />
    </svg>
  );
}

// Loupe : la photo est légèrement floue, une loupe la rend nette sous le curseur (ou le doigt). Sans curseur, elle se promène seule.
function Loupe({ photo, flou, rayon, fige, zoom, encre, accent, vide }: { photo: string; flou: number; rayon: number; fige: boolean; zoom: number; encre: string; accent: string; vide: React.ReactNode }) {
  const zone = useRef<HTMLDivElement>(null);
  const loupe = useRef<HTMLDivElement>(null);
  const interieur = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const z = zone.current; const l = loupe.current; const i = interieur.current;
    if (!z || !l || !i || fige || !photo) return;
    let W = z.clientWidth || 400; let H = z.clientHeight || 400; let raf = 0; let visible = true; let t0 = Date.now();
    let derniere = 0; let x = W * 0.5; let y = H * 0.5; let cx = x; let cy = y;
    const mesurer = () => { W = z.clientWidth || 400; H = z.clientHeight || 400; i.style.width = W + 'px'; i.style.height = H + 'px'; };
    mesurer();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(mesurer) : null;
    if (ro) ro.observe(z);
    const io = typeof IntersectionObserver !== 'undefined' ? new IntersectionObserver(e => { visible = e[0].isIntersecting; }, { threshold: 0.05 }) : null;
    if (io) io.observe(z);
    const bouger = (e: PointerEvent) => {
      const r = z.getBoundingClientRect();
      x = Math.max(0, Math.min(W, e.clientX - r.left)); y = Math.max(0, Math.min(H, e.clientY - r.top)); derniere = Date.now();
    };
    z.addEventListener('pointermove', bouger);
    z.addEventListener('pointerdown', bouger);
    const boucle = () => {
      raf = window.requestAnimationFrame(boucle);
      if (!visible) return;
      const now = Date.now();
      if (now - derniere > 2200) { const t = now - t0; x = W * (0.5 + 0.3 * Math.sin(t * 0.0007)); y = H * (0.5 + 0.27 * Math.sin(t * 0.00103 + 1)); }
      cx += (x - cx) * 0.18; cy += (y - cy) * 0.18;
      l.style.transform = `translate(${(cx - rayon).toFixed(1)}px, ${(cy - rayon).toFixed(1)}px)`;
      i.style.transform = `translate(${(rayon - cx - 4).toFixed(1)}px, ${(rayon - cy - 4).toFixed(1)}px) scale(${zoom})`;
      i.style.transformOrigin = `${cx.toFixed(1)}px ${cy.toFixed(1)}px`;
    };
    raf = window.requestAnimationFrame(boucle);
    return () => { window.cancelAnimationFrame(raf); if (ro) ro.disconnect(); if (io) io.disconnect(); z.removeEventListener('pointermove', bouger); z.removeEventListener('pointerdown', bouger); };
  }, [photo, rayon, fige, zoom]);
  if (!photo) return <>{vide}</>;
  return (
    <div ref={zone} style={{ position: 'absolute', inset: 0, overflow: 'hidden', touchAction: 'pan-y' }}>
      <img src={photo} alt="" aria-hidden="true" draggable={false} style={{ position: 'absolute', inset: -12, width: 'calc(100% + 24px)', height: 'calc(100% + 24px)', objectFit: 'cover', filter: fige || flou === 0 ? 'none' : `blur(${(flou / 10).toFixed(1)}px) saturate(1.1)`, display: 'block' }} />
      {!fige && (
        <div ref={loupe} aria-hidden="true" style={{ position: 'absolute', left: 0, top: 0, width: rayon * 2, height: rayon * 2, pointerEvents: 'none', willChange: 'transform' }}>
          <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', overflow: 'hidden', border: `5px solid ${encre}`, boxShadow: `6px 6px 0 ${encre}`, background: '#fff', boxSizing: 'border-box' }}>
            <div ref={interieur} style={{ position: 'absolute', left: 0, top: 0 }}>
              <img src={photo} alt="" draggable={false} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
            </div>
            <span style={{ position: 'absolute', left: '16%', top: '14%', width: '26%', height: '10%', borderRadius: 20, background: 'rgba(255,255,255,.55)', transform: 'rotate(-35deg)' }} />
          </div>
          <span style={{ position: 'absolute', right: rayon * 0.12, bottom: rayon * 0.12, width: 18, height: rayon * 0.8, background: accent, border: `4px solid ${encre}`, borderRadius: 10, transform: 'translate(34%, 18%) rotate(-45deg)', transformOrigin: 'top center', zIndex: -1 }} />
        </div>
      )}
    </div>
  );
}

// Compte à rebours d'une promotion
function CompteARebours({ fin, couleur, encre, fond }: { fin: string; couleur: string; encre: string; fond: string }) {
  const cible = new Date(`${fin}T23:59:59`).getTime();
  const [maintenant, setMaintenant] = useState(Date.now());
  useEffect(() => { const t = window.setInterval(() => setMaintenant(Date.now()), 1000); return () => window.clearInterval(t); }, []);
  const reste = cible - maintenant;
  if (!isFinite(reste) || reste <= 0) return null;
  const j = Math.floor(reste / 86400000); const h = Math.floor((reste % 86400000) / 3600000); const m = Math.floor((reste % 3600000) / 60000); const s = Math.floor((reste % 60000) / 1000);
  return (
    <div role="timer" aria-label={`Fin de la promotion dans ${j} jours`} style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 18 }}>
      {([[j, 'jours'], [h, 'h'], [m, 'min'], [s, 's']] as [number, string][]).map(([v, n]) => (
        <div key={n} style={{ background: fond, border: `3px solid ${encre}`, borderRadius: 14, minWidth: 62, padding: '8px 6px', textAlign: 'center', boxShadow: `4px 4px 0 ${encre}`, color: encre }}>
          <div style={{ fontWeight: 900, fontSize: 24, lineHeight: 1, color: couleur, fontVariantNumeric: 'tabular-nums' }}>{String(v).padStart(2, '0')}</div>
          <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1 }}>{n}</div>
        </div>
      ))}
    </div>
  );
}

// ─── COMPOSANT ──────────────────────────────────────────────────────────

interface Props extends PropsReservationVitrine {
  config?: Partial<ConfigLunetterie>;
  vendeurId?: number;
  pubActive?: boolean;
  isPreview?: boolean;
}

export default function TemplateLunetterie({ config: partiel, vendeurId, pubActive, isPreview, siteId, reservationActive, abonnementActif }: Props) {
  const c = completerLunetterie(partiel);
  const { racine, largeur } = useLargeur();
  const mobile = largeur < 760;
  const navCompact = largeur < 1120;
  const cacherBadge = useCacherBadge(vendeurId);
  const [menuOuvert, setMenuOuvert] = useState(false);

  const police = POLICES_LUNETTERIE[c.police];
  const TITRE = police.famille;
  const italique = police.italique ? 'italic' : 'normal';
  const fond = c.couleurFond; const surface = c.couleurSurface; const encre = c.couleurEncre;
  const indigo = c.couleurIndigo; const peche = c.couleurPeche; const bleu = c.couleurBleu; const rose = c.couleurRose;
  const px = (n: number) => Math.round(n * police.echelle);
  const ombre = (n = 6, col = encre) => `${n}px ${n}px 0 ${col}`;

  // ── Choix du visiteur : mode « calme » (aucun mouvement) ──
  const [choixCalme, setChoixCalme] = useState<boolean | null>(null);
  useEffect(() => {
    if (isPreview) return;
    try {
      const v = window.localStorage.getItem('lq-calme');
      if (v === '1') setChoixCalme(true); else if (v === '0') setChoixCalme(false);
    } catch (e) { /* stockage indisponible */ }
  }, [isPreview]);
  const calme = choixCalme === null ? c.fxCalmeDefaut : choixCalme;
  const changerCalme = () => {
    const suite = !calme; setChoixCalme(suite);
    if (!isPreview) { try { window.localStorage.setItem('lq-calme', suite ? '1' : '0'); } catch (e) { /* ignoré */ } }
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
    const nouveaux: HTMLElement[] = Array.prototype.slice.call(el.querySelectorAll('.lq-rev:not([data-obs])'));
    const direct = !avecRev || typeof IntersectionObserver === 'undefined';
    if (!direct && !obs.current) {
      obs.current = new IntersectionObserver(entrees => {
        entrees.forEach(e => { if (e.isIntersecting) { (e.target as HTMLElement).classList.add('lq-vu'); if (obs.current) obs.current.unobserve(e.target); } });
      }, { threshold: 0.1 });
    }
    nouveaux.forEach(n => {
      n.setAttribute('data-obs', '1');
      const parent = n.parentElement;
      const rang = parent ? Array.prototype.indexOf.call(parent.children, n) : 0;
      n.style.setProperty('--d', `${Math.min(rang, 8) * 0.08}s`);
      if (direct) n.classList.add('lq-vu'); else if (obs.current) obs.current.observe(n);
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

  // ── Formes qui suivent la souris (accueil) ──
  const accueil = useRef<HTMLElement>(null);
  useEffect(() => {
    const h = accueil.current;
    if (!h || fige || !c.fxFormes || !c.fxSuivi) return;
    let raf = 0;
    const bouger = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        const r = h.getBoundingClientRect();
        h.style.setProperty('--px', String(((e.clientX - r.left) / r.width - 0.5) * 2));
        h.style.setProperty('--py', String(((e.clientY - r.top) / r.height - 0.5) * 2));
      });
    };
    h.addEventListener('pointermove', bouger);
    return () => { h.removeEventListener('pointermove', bouger); if (raf) window.cancelAnimationFrame(raf); };
  }, [fige, c.fxFormes, c.fxSuivi]);

  // ── Données affichées ──
  const montures = c.montures.filter(m => m.nom);
  const services = c.services.filter(s => s.titre);
  const galerie = c.galerie.filter(g => g.photo);
  const equipe = c.equipe.filter(m => m.nom);
  const avis = c.avis.filter(a => a.citation && a.nom);
  const faq = c.faq.filter(f => f.question);
  const chiffres = c.chiffres.filter(x => x.valeur || x.nom);
  const bandeau = lignes(c.bandeau, 8, 40);
  const pointsExamen = lignes(c.pointsExamen, 6, 120);
  const horaires = lignes(c.horaires, 8, 60);
  const liens = c.liens.map(l => ({ nom: l.nom.trim(), url: lienWeb(l.url) })).filter(l => l.nom && l.url);
  const adresse = c.adresse.trim();

  const voir: Record<SectionLq, boolean> = {
    montures: c.sections.montures && montures.length > 0,
    essayage: c.sections.essayage,
    examen: c.sections.examen,
    services: c.sections.services && services.length > 0,
    boutique: c.sections.boutique && galerie.length > 0,
    equipe: c.sections.equipe && equipe.length > 0,
    avis: c.sections.avis && avis.length > 0,
    faq: c.sections.faq && faq.length > 0,
    contact: c.sections.contact,
  };
  const ORDRE: [SectionLq, string][] = [
    ['montures', 'Montures'], ['essayage', 'Essayage'], ['examen', 'Examen'], ['services', 'Services'], ['boutique', 'Boutique'],
    ['equipe', 'Équipe'], ['avis', 'Avis'], ['faq', 'FAQ'], ['contact', 'Contact'],
  ];
  const menu = ORDRE.filter(([id]) => voir[id]);
  const aReservation = !!(reservationActive && siteId);
  const allerRdv = () => aller(aReservation ? 'lq-reserver' : voir.contact ? 'contact' : 'essayage');

  const themeAddon = { primary: rose, primaryText: texteSur(rose), bg: surface, cardBg: surface, border: encre, text: encre, textDim: voile(encre, 'b3'), fontTitre: TITRE, fontTexte: SANS };

  // ── Essayage ──
  const cadres = c.couleursCadre;
  const [forme, setForme] = useState<FormeMonture>('ronde');
  const [cadreIdx, setCadreIdx] = useState(0);
  const [verreIdx, setVerreIdx] = useState(0);
  const [teintIdx, setTeintIdx] = useState(1);
  const [souhait, setSouhait] = useState('');
  const cadre = cadres[Math.min(cadreIdx, cadres.length - 1)] || cadres[0];
  const verreChoisi = VERRES[verreIdx] || VERRES[0];
  const pupilles = useRef<SVGGElement[]>([]);
  const essai = useRef<HTMLElement>(null);
  useEffect(() => {
    const sec = essai.current;
    if (!sec || fige || !c.fxSuivi) return;
    let raf = 0;
    const bouger = (e: PointerEvent) => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        const visage = sec.querySelector('[data-visage]') as HTMLElement | null;
        if (!visage) return;
        const r = visage.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2); const dy = e.clientY - (r.top + r.height * 0.47);
        const d = Math.sqrt(dx * dx + dy * dy) || 1; const f = Math.min(1, d / 220);
        pupilles.current.forEach(g => { if (g) g.setAttribute('transform', `translate(${((dx / d) * 6 * f).toFixed(1)} ${((dy / d) * 4.5 * f).toFixed(1)})`); });
      });
    };
    window.addEventListener('pointermove', bouger, { passive: true });
    return () => { window.removeEventListener('pointermove', bouger); if (raf) window.cancelAnimationFrame(raf); };
  }, [fige, c.fxSuivi]);

  const choisirMonture = (m: MontureLq) => {
    setForme(m.forme); setSouhait(m.nom);
    const proche = cadres.findIndex(x => x.hex.toLowerCase() === m.couleur.toLowerCase());
    if (proche >= 0) setCadreIdx(proche);
    if (voir.essayage) aller('essayage'); else allerRdv();
  };

  const nomForme = (f: FormeMonture) => (FORMES_MONTURE.find(x => x[0] === f) || FORMES_MONTURE[0])[1];
  const aujourdhui = (() => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; })();
  const champsEssayage = [
    { id: 'nom', type: 'text' as const, label: 'Votre nom', requis: true },
    { id: 'email', type: 'email' as const, label: 'Courriel', requis: true },
    { id: 'telephone', type: 'tel' as const, label: 'Téléphone' },
    { id: 'date', type: 'date' as const, label: 'Date souhaitée', min: aujourdhui },
    { id: 'message', type: 'textarea' as const, label: 'Précisions (facultatif)', largeurPleine: true },
  ];
  const composerEssayage = (form: Record<string, string>) => {
    const l = [`Forme : ${nomForme(forme)}`, `Couleur : ${cadre ? cadre.nom || cadre.hex : ''}`, `Verres : ${verreChoisi.nom}`];
    if (souhait) l.push(`Monture souhaitée : ${souhait}`);
    if (form.message) l.push('', 'Précisions :', form.message);
    return { sujet: `Essayage — ${souhait || nomForme(forme)}`.slice(0, 190), message: l.join('\n').slice(0, 4900) };
  };
  const champsContact = [
    { id: 'nom', type: 'text' as const, label: 'Votre nom', requis: true },
    { id: 'email', type: 'email' as const, label: 'Courriel', requis: true },
    { id: 'telephone', type: 'tel' as const, label: 'Téléphone' },
    ...(c.sujets.length ? [{ id: 'sujet', type: 'select' as const, label: 'Sujet', options: c.sujets }] : []),
    { id: 'message', type: 'textarea' as const, label: 'Votre message', requis: true, largeurPleine: true },
  ];

  // ── WhatsApp ──
  const wa = c.whatsapp.trim();
  const waChiffres = wa.replace(/\D/g, '');
  const lienWhatsapp = !wa ? '' : (/^[+\d\s().-]+$/.test(wa) && waChiffres.length >= 8 && waChiffres.length <= 15)
    ? `https://wa.me/${waChiffres}${c.messageWhatsapp ? `?text=${encodeURIComponent(c.messageWhatsapp)}` : ''}`
    : lienWeb(wa);

  const [faqOuverte, setFaqOuverte] = useState<number>(-1);
  const secPad = mobile ? '64px 16px' : '104px 40px';
  const classeRacine = ['lq', fige ? 'lq-fige' : '', avecRev ? 'lq-avecrev' : '', c.fxApparition ? 'lq-app' : ''].filter(Boolean).join(' ');
  const rayonLoupe = Math.round(c.fxLoupeRayon * (mobile ? 0.78 : 1));
  const formesDeco = ['cercle', 'losange', 'etoile', 'carre', 'anneau', 'zigzag', 'points', 'etoile', 'cercle', 'losange', 'anneau', 'carre'];
  const couleursDeco = [rose, peche, bleu, indigo, '#ffffff', peche];

  const bouton = (creux = false, surSombre = false): React.CSSProperties => ({
    fontFamily: TITRE, fontStyle: italique, fontWeight: 800, fontSize: px(mobile ? 15 : 16), cursor: 'pointer', padding: mobile ? '13px 22px' : '15px 30px',
    border: `3px solid ${encre}`, borderRadius: 40, background: creux ? (surSombre ? surface : 'transparent') : rose, color: creux ? encre : texteSur(rose),
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 10, textDecoration: 'none', lineHeight: 1.15, boxShadow: ombre(5), letterSpacing: 0.3,
  });

  const zigzag = (couleur: string, id: string) => (
    <svg aria-hidden="true" width="100%" height="16" style={{ position: 'absolute', left: 0, right: 0, top: -15, display: 'block', zIndex: 2 }}>
      <defs><pattern id={id} width="32" height="16" patternUnits="userSpaceOnUse"><path d="M0,16 L16,0 L32,16 Z" fill={couleur} /></pattern></defs>
      <rect width="100%" height="16" fill={`url(#${id})`} />
    </svg>
  );

  const titreSection = (surtitre: string, t: string, intro: string, sombre = false, centre = false) => (
    <div className="lq-rev" style={{ marginBottom: mobile ? 30 : 48, maxWidth: centre ? 760 : 820, marginLeft: centre ? 'auto' : undefined, marginRight: centre ? 'auto' : undefined, textAlign: centre ? 'center' : 'left' }}>
      <span style={{ display: 'inline-block', background: sombre ? peche : rose, color: sombre ? encre : texteSur(rose), border: `3px solid ${encre}`, borderRadius: 30, padding: '5px 16px', fontFamily: TITRE, fontWeight: 800, fontSize: px(13), letterSpacing: 2, textTransform: 'uppercase', transform: 'rotate(-2deg)', boxShadow: ombre(3) }}>{surtitre}</span>
      <h2 style={{ margin: '16px 0 0', fontFamily: TITRE, fontStyle: italique, fontWeight: 900, fontSize: px(mobile ? 32 : 50), lineHeight: 1.08, letterSpacing: '-0.01em', color: sombre ? '#ffffff' : encre, overflowWrap: 'anywhere' }}>{t}</h2>
      {intro && <p style={{ margin: '14px 0 0', fontSize: mobile ? 16 : 18, lineHeight: 1.65, color: sombre ? 'rgba(255,255,255,.88)' : voile(encre, 'd0') }}>{intro}</p>}
    </div>
  );

  const carte = (extra: React.CSSProperties = {}): React.CSSProperties => ({ background: surface, border: `3px solid ${encre}`, borderRadius: 22, boxShadow: ombre(7), color: encre, ...extra });
  const pastille = (actif: boolean): React.CSSProperties => ({
    fontFamily: TITRE, fontWeight: 800, fontSize: px(14), padding: '9px 14px', borderRadius: 30, cursor: 'pointer', color: actif ? texteSur(rose) : encre,
    border: `3px solid ${encre}`, background: actif ? rose : surface, boxShadow: actif ? 'none' : ombre(3), transform: actif ? 'translate(3px, 3px)' : 'none', transition: 'all .15s',
  });
  const etoiles = (n: number) => <span aria-label={`${n} étoiles sur 5`} style={{ color: '#ffb300', letterSpacing: 2, fontSize: 20, textShadow: `1px 1px 0 ${encre}` }}>{'★'.repeat(n)}<span style={{ opacity: 0.25 }}>{'★'.repeat(5 - n)}</span></span>;

  const stage = (
    <div style={{ position: 'relative', width: '100%', maxWidth: mobile ? 440 : 560, margin: '0 auto' }}>
      <span aria-hidden="true" style={{ position: 'absolute', left: -18, top: 26, right: 22, bottom: -20, background: peche, border: `3px solid ${encre}`, borderRadius: '210px 210px 34px 34px', transform: 'rotate(-3deg)' }} />
      <span aria-hidden="true" style={{ position: 'absolute', right: -22, bottom: 30, width: mobile ? 90 : 130, height: mobile ? 90 : 130, borderRadius: '50%', background: bleu, border: `3px solid ${encre}` }} />
      <div style={{ position: 'relative', height: mobile ? 360 : 540, borderRadius: '210px 210px 34px 34px', overflow: 'hidden', border: `4px solid ${encre}`, boxShadow: ombre(10), background: `linear-gradient(160deg, ${peche}, ${rose})` }}>
        <Loupe photo={c.fxLoupe ? c.photoAccueil : ''} flou={c.fxFlou} rayon={rayonLoupe} fige={fige} zoom={1.35} encre={encre} accent={rose}
          vide={c.photoAccueil
            ? <img src={c.photoAccueil} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
            : <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Monture forme="ronde" cadre={indigo} verre={VERRES[2].fill} encre={encre} style={{ width: '84%' }} /></div>} />
      </div>
      <div className={fige ? undefined : 'lq-bob'} style={{ position: 'absolute', left: mobile ? -10 : -44, bottom: mobile ? 22 : 46, width: mobile ? 170 : 250, transform: 'rotate(-8deg)', filter: `drop-shadow(5px 5px 0 ${encre})`, zIndex: 3 }}>
        <Monture forme="oeil" cadre={rose} verre={VERRES[1].fill} encre={encre} style={{ width: '100%', height: 'auto', display: 'block' }} />
      </div>
      <Etoile fill="#ffd23f" encre={encre} taille={mobile ? 54 : 78} className={fige ? undefined : 'lq-tourne'} style={{ position: 'absolute', right: mobile ? -4 : -26, top: mobile ? 14 : 24, zIndex: 3 }} />
    </div>
  );

  return (
    <div ref={racine} className={classeRacine}
      style={{ position: 'relative', fontFamily: SANS, color: encre, background: fond, overflowX: 'clip', overflowWrap: 'break-word', minHeight: isPreview ? 700 : '100vh' } as React.CSSProperties}>
      <link rel="stylesheet" href={`https://fonts.googleapis.com/css2?family=${police.lien}&display=swap`} />
      <style>{`
        .lq *, .lq *::before, .lq *::after { box-sizing: border-box; }
        .lq a { color: inherit; }
        .lq button:focus-visible, .lq a:focus-visible, .lq input:focus-visible, .lq [role="button"]:focus-visible { outline: 4px solid #ffd23f; outline-offset: 3px; }
        .lq.lq-app .lq-rev { opacity: 0; transform: translateY(30px) rotate(-1deg); }
        .lq.lq-app .lq-rev.lq-vu { opacity: 1; transform: none; transition: opacity .7s ease var(--d, 0s), transform .8s cubic-bezier(.2,1.2,.3,1) var(--d, 0s); }
        .lq .lq-carte { transition: transform .2s, box-shadow .2s; }
        .lq .lq-carte:hover { transform: translate(-4px, -4px); box-shadow: 11px 11px 0 ${encre} !important; }
        .lq .lq-bouton { transition: transform .15s, box-shadow .15s; }
        .lq .lq-bouton:hover { transform: translate(-2px, -2px); box-shadow: 8px 8px 0 ${encre} !important; }
        .lq .lq-bouton:active { transform: translate(4px, 4px); box-shadow: 1px 1px 0 ${encre} !important; }
        .lq .lq-lien:hover { color: ${peche}; }
        .lq .lq-forme { position: absolute; left: var(--x); top: var(--y); pointer-events: none; transform: translate(calc(var(--px, 0) * var(--p) * 1px), calc(var(--py, 0) * var(--p) * 1px)); transition: transform .35s ease-out; }
        .lq .lq-flotte { animation: lq-flotte var(--t, 8s) ease-in-out infinite; animation-delay: var(--dl, 0s); display: block; }
        @keyframes lq-flotte { 0%, 100% { transform: translateY(0) rotate(0deg); } 50% { transform: translateY(-16px) rotate(12deg); } }
        .lq .lq-bob { animation: lq-bob 4.5s ease-in-out infinite; }
        @keyframes lq-bob { 0%, 100% { transform: rotate(-8deg) translateY(0); } 50% { transform: rotate(-4deg) translateY(-12px); } }
        .lq .lq-tourne { animation: lq-tourne 14s linear infinite; }
        @keyframes lq-tourne { to { transform: rotate(360deg); } }
        .lq .lq-marq { display: flex; width: max-content; animation: lq-defile 30s linear infinite; }
        @keyframes lq-defile { to { transform: translateX(-50%); } }
        .lq .lq-oeil { transform-box: fill-box; transform-origin: center; animation: lq-cligne 5s infinite; }
        @keyframes lq-cligne { 0%, 92%, 100% { transform: scaleY(1); } 95% { transform: scaleY(.1); } }
        .lq .lq-entre { animation: lq-entre .5s cubic-bezier(.2,1.2,.3,1) both; }
        @keyframes lq-entre { from { opacity: 0; transform: translateY(14px) scale(.98); } to { opacity: 1; transform: none; } }
        .lq .lq-faq-q { width: 100%; text-align: left; background: none; border: none; cursor: pointer; display: flex; justify-content: space-between; align-items: center; gap: 16px; padding: 20px 0; font-family: ${TITRE}; font-weight: 800; color: ${encre}; font-size: ${px(mobile ? 16 : 18)}px; }
        .lq .lq-plus { transition: transform .3s; flex-shrink: 0; width: 34px; height: 34px; border-radius: 50%; background: ${peche}; border: 3px solid ${encre}; display: inline-flex; align-items: center; justify-content: center; font-size: 20px; line-height: 1; }
        .lq .lq-photo-cadre { transition: transform .25s; }
        .lq .lq-photo-cadre:hover { transform: rotate(0deg) scale(1.02) !important; }
        .lq.lq-fige *, .lq.lq-fige *::before, .lq.lq-fige *::after { animation: none !important; transition: none !important; }
        .lq.lq-fige .lq-rev { opacity: 1 !important; transform: none !important; }
        .lq.lq-fige .lq-marq { width: auto; flex-wrap: wrap; justify-content: center; }
        .lq.lq-fige .lq-marq .lq-copie { display: none; }
        @media (prefers-reduced-motion: reduce) {
          .lq *, .lq *::before, .lq *::after { animation: none !important; transition: none !important; }
          .lq .lq-rev { opacity: 1 !important; transform: none !important; }
        }
      `}</style>

      {/* ── MENU ── */}
      <nav aria-label="Menu principal" style={{ position: isPreview ? 'sticky' : 'fixed', top: 0, left: 0, right: 0, zIndex: 40, background: indigo, borderBottom: `4px solid ${encre}` }}>
        <div style={{ display: 'flex', alignItems: 'stretch', justifyContent: 'space-between', gap: 12, maxWidth: 1500, margin: '0 auto', minHeight: mobile ? 58 : 68 }}>
          <button type="button" onClick={() => { setMenuOuvert(false); racine.current?.scrollIntoView({ behavior: fige ? 'auto' : 'smooth', block: 'start' }); }}
            style={{ background: surface, border: 'none', borderRight: `4px solid ${encre}`, clipPath: 'polygon(0 0, 100% 0, 88% 100%, 0 100%)', cursor: 'pointer', color: encre, fontFamily: TITRE, fontStyle: italique, fontSize: px(mobile ? 17 : 22), fontWeight: 900, padding: mobile ? '0 34px 0 14px' : '0 56px 0 26px', textAlign: 'left', minWidth: 0, display: 'flex', alignItems: 'center', gap: 10, overflow: 'hidden', whiteSpace: 'nowrap' }}>
            <Monture forme="ronde" cadre={rose} verre={VERRES[2].fill} encre={encre} style={{ width: mobile ? 40 : 54, height: 'auto', flexShrink: 0 }} />
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{c.nom}</span>
          </button>
          {navCompact ? (
            <button type="button" aria-label={menuOuvert ? 'Fermer le menu' : 'Ouvrir le menu'} aria-expanded={menuOuvert} onClick={() => setMenuOuvert(o => !o)}
              style={{ alignSelf: 'center', marginRight: 12, background: peche, border: `3px solid ${encre}`, borderRadius: 12, width: 48, height: 42, cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 5, flexShrink: 0, boxShadow: ombre(3) }}>
              {[0, 1, 2].map(i => <span key={i} style={{ display: 'block', width: 22, height: 3, background: encre, borderRadius: 2 }} />)}
            </button>
          ) : (
            <div style={{ display: 'flex', gap: largeur < 1300 ? 16 : 24, alignItems: 'center', justifyContent: 'flex-end', paddingRight: 28, flexWrap: 'wrap' }}>
              {menu.map(([id, nom]) => (
                <button key={id} type="button" onClick={() => aller(id)} className="lq-lien"
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ffffff', fontFamily: TITRE, fontWeight: 800, fontSize: px(largeur < 1300 ? 14 : 15.5), padding: '2px 0' }}>{nom}</button>
              ))}
              <button type="button" className="lq-bouton" onClick={allerRdv} style={{ ...bouton(), padding: '9px 20px', fontSize: px(14.5), boxShadow: ombre(3) }}>{c.boutonSecondaire || 'Rendez-vous'}</button>
            </div>
          )}
        </div>
        {navCompact && menuOuvert && (
          <div style={{ background: indigo, borderTop: `3px solid ${encre}`, padding: '8px 16px 16px', display: 'flex', flexDirection: 'column', maxHeight: '72vh', overflowY: 'auto' }}>
            {menu.map(([id, nom]) => (
              <button key={id} type="button" onClick={() => aller(id)}
                style={{ textAlign: 'left', background: 'none', border: 'none', borderBottom: '2px solid rgba(255,255,255,.25)', cursor: 'pointer', color: '#ffffff', fontFamily: TITRE, fontWeight: 800, fontSize: px(17), padding: '14px 4px' }}>{nom}</button>
            ))}
            <button type="button" className="lq-bouton" onClick={allerRdv} style={{ ...bouton(), marginTop: 14 }}>{c.boutonSecondaire || 'Rendez-vous'}</button>
          </div>
        )}
      </nav>
      {!isPreview && <div style={{ height: mobile ? 58 : 68, background: indigo }} />}

      {/* ── ACCUEIL ── */}
      <header ref={accueil} data-ancre="accueil" style={{ position: 'relative', overflow: 'hidden', background: fond, minHeight: isPreview ? 0 : undefined, padding: mobile ? '46px 16px 70px' : '70px 40px 100px' }}>
        {c.fxFormes && Array.from({ length: mobile ? 8 : 12 }).map((_, i) => {
          const t = formesDeco[i % formesDeco.length]; const col = couleursDeco[i % couleursDeco.length]; const taille = 26 + alea(i, 3) * 40;
          return (
            <span key={i} className="lq-forme" aria-hidden="true" style={{ ['--x' as any]: `${alea(i, 1) * 92}%`, ['--y' as any]: `${alea(i, 2) * 92}%`, ['--p' as any]: String(Math.round(10 + alea(i, 4) * 34)) } as React.CSSProperties}>
              <span className={fige ? undefined : 'lq-flotte'} style={{ ['--t' as any]: `${6 + alea(i, 5) * 6}s`, ['--dl' as any]: `-${alea(i, 6) * 6}s` } as React.CSSProperties}>
                {t === 'etoile' && <Etoile fill={col} encre={encre} taille={taille} />}
                {t === 'cercle' && <span style={{ display: 'block', width: taille, height: taille, borderRadius: '50%', background: col, border: `3px solid ${encre}` }} />}
                {t === 'anneau' && <span style={{ display: 'block', width: taille * 1.3, height: taille * 1.3, borderRadius: '50%', border: `${Math.round(taille / 4)}px solid ${col}`, boxShadow: `0 0 0 3px ${encre}, inset 0 0 0 3px ${encre}` }} />}
                {t === 'losange' && <span style={{ display: 'block', width: taille, height: taille, background: col, border: `3px solid ${encre}`, transform: 'rotate(45deg)' }} />}
                {t === 'carre' && <span style={{ display: 'block', width: taille * 0.9, height: taille * 0.9, background: col, border: `3px solid ${encre}`, borderRadius: 8, transform: 'rotate(14deg)' }} />}
                {t === 'zigzag' && <svg width={taille * 1.8} height="22" viewBox="0 0 80 22"><polyline points="2,18 12,4 22,18 32,4 42,18 52,4 62,18 72,4 78,18" fill="none" stroke={encre} strokeWidth="8" strokeLinejoin="round" strokeLinecap="round" /><polyline points="2,18 12,4 22,18 32,4 42,18 52,4 62,18 72,4 78,18" fill="none" stroke={col} strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round" /></svg>}
                {t === 'points' && <svg width={taille * 1.4} height={taille * 1.4} viewBox="0 0 40 40">{[0, 1, 2].flatMap(a => [0, 1, 2].map(b => <circle key={a + '-' + b} cx={6 + a * 14} cy={6 + b * 14} r="3.6" fill={col} stroke={encre} strokeWidth="1.6" />))}</svg>}
              </span>
            </span>
          );
        })}
        <div style={{ position: 'relative', zIndex: 2, maxWidth: 1300, margin: '0 auto', display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'minmax(0, 1.08fr) minmax(0, 1fr)', gap: mobile ? 44 : 50, alignItems: 'center' }}>
          <div>
            {c.surtitre && <span style={{ display: 'inline-block', background: peche, color: encre, border: `3px solid ${encre}`, borderRadius: 30, padding: '6px 18px', fontFamily: TITRE, fontWeight: 800, fontSize: px(mobile ? 12.5 : 14), letterSpacing: 2, textTransform: 'uppercase', transform: 'rotate(-2deg)', boxShadow: ombre(4) }}>{c.surtitre}</span>}
            <h1 style={{ margin: '22px 0 0', fontFamily: TITRE, fontStyle: italique, fontWeight: 900, fontSize: px(Math.round(Math.max(40, Math.min(92, largeur * (mobile ? 0.12 : 0.062))))), lineHeight: 1.02, letterSpacing: '-0.02em', color: '#ffffff', textShadow: `4px 4px 0 ${encre}`, WebkitTextStroke: `2px ${encre}`, paintOrder: 'stroke fill', overflowWrap: 'anywhere' }}>
              {c.titre}
              {c.titreAccent && <span style={{ display: 'block', color: peche }}>{c.titreAccent}</span>}
            </h1>
            {c.intro && <p style={{ margin: '24px 0 0', maxWidth: 560, fontSize: mobile ? 16.5 : 19, lineHeight: 1.65, color: '#ffffff', fontWeight: 600, textShadow: `1px 1px 0 ${rgba(encre, 0.6)}` }}>{c.intro}</p>}
            <div style={{ marginTop: 30, display: 'flex', gap: 14, flexWrap: 'wrap' }}>
              {c.boutonPrincipal && <button type="button" className="lq-bouton" style={bouton()} onClick={() => aller(voir.montures ? 'montures' : voir.essayage ? 'essayage' : 'contact')}>{c.boutonPrincipal}</button>}
              {c.boutonSecondaire && <button type="button" className="lq-bouton" style={bouton(true, true)} onClick={allerRdv}>{c.boutonSecondaire}</button>}
            </div>
          </div>
          <div>{stage}</div>
        </div>
      </header>

      {/* ── BANDEAU DÉFILANT ── */}
      {bandeau.length > 0 && (
        <div aria-hidden="true" style={{ background: encre, borderTop: `4px solid ${encre}`, borderBottom: `4px solid ${encre}`, overflow: 'hidden', transform: 'rotate(-1.2deg)', margin: mobile ? '-24px -10px 0' : '-34px -20px 0', position: 'relative', zIndex: 5 }}>
          <div className="lq-marq" style={{ padding: '14px 0', color: '#ffffff', fontFamily: TITRE, fontStyle: italique, fontWeight: 900, fontSize: px(mobile ? 18 : 24), textTransform: 'uppercase', letterSpacing: 1.5 }}>
            {[0, 1].map(copie => (
              <div key={copie} className={copie ? 'lq-copie' : undefined} style={{ display: 'flex', flexShrink: 0 }}>
                {bandeau.concat(bandeau).map((t, i) => <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: 18, paddingRight: 18, whiteSpace: 'nowrap' }}>{t}<span style={{ color: i % 2 ? peche : rose, fontSize: '0.8em' }}>✦</span></span>)}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── CHIFFRES ── */}
      {chiffres.length > 0 && (
        <div style={{ position: 'relative', background: surface, padding: mobile ? '54px 16px 34px' : '74px 40px 46px' }}>
          <div style={{ maxWidth: 1200, margin: '0 auto', display: 'grid', gridTemplateColumns: mobile ? 'repeat(2, minmax(0, 1fr))' : `repeat(${chiffres.length}, minmax(0, 1fr))`, gap: mobile ? 14 : 24 }}>
            {chiffres.map((x, i) => (
              <div key={i} className="lq-rev" style={{ ...carte({ background: [peche, bleu, '#ffffff', rose][i % 4], padding: mobile ? '16px 10px' : '22px 14px', textAlign: 'center', boxShadow: ombre(5), transform: `rotate(${[-1.5, 1.2, -1, 1.5][i % 4]}deg)`, minWidth: 0 }), color: i % 4 === 3 ? texteSur(rose) : encre }}>
                <p style={{ margin: 0, fontFamily: TITRE, fontStyle: italique, fontWeight: 900, fontSize: px(mobile ? 28 : 40), lineHeight: 1.05 }}>{x.valeur}</p>
                <p style={{ margin: '6px 0 0', fontSize: mobile ? 13.5 : 15, fontWeight: 700 }}>{x.nom}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── PROMOTION ── */}
      {c.promoActive && (c.promoTitre || c.promoValeur) && (
        <section data-ancre="promo" style={{ position: 'relative', background: surface, padding: mobile ? '20px 16px 54px' : '30px 40px 84px' }}>
          <div className="lq-rev" style={{ maxWidth: 1180, margin: '0 auto', background: rose, border: `4px solid ${encre}`, borderRadius: 30, boxShadow: ombre(10), padding: mobile ? '28px 20px' : '42px 54px', display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'minmax(0, 1fr) auto', gap: mobile ? 22 : 40, alignItems: 'center', color: texteSur(rose), overflow: 'hidden', position: 'relative' }}>
            <div style={{ position: 'relative', zIndex: 1 }}>
              <h2 style={{ margin: 0, fontFamily: TITRE, fontStyle: italique, fontWeight: 900, fontSize: px(mobile ? 36 : 62), lineHeight: 1, textTransform: 'uppercase', textShadow: `4px 4px 0 ${encre}`, WebkitTextStroke: `2px ${encre}`, paintOrder: 'stroke fill', color: '#ffffff' }}>{c.promoTitre}</h2>
              {c.promoTexte && <p style={{ margin: '16px 0 0', fontSize: mobile ? 16 : 19, lineHeight: 1.55, fontWeight: 700, maxWidth: 560 }}>{c.promoTexte}</p>}
              {c.promoFin && <CompteARebours fin={c.promoFin} couleur={rose} encre={encre} fond={surface} />}
              {c.promoBouton && <button type="button" className="lq-bouton" style={{ ...bouton(true, true), marginTop: 22 }} onClick={() => aller(voir.montures ? 'montures' : 'contact')}>{c.promoBouton}</button>}
            </div>
            {c.promoValeur && (
              <div style={{ position: 'relative', width: mobile ? 170 : 240, height: mobile ? 170 : 240, margin: '0 auto', transform: 'rotate(8deg)' }} className={fige ? undefined : 'lq-bob'}>
                <Etoile fill="#ffd23f" encre={encre} taille={mobile ? 170 : 240} burst />
                <span style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: TITRE, fontStyle: italique, fontWeight: 900, fontSize: px(mobile ? 38 : 56), color: encre, textAlign: 'center', lineHeight: 1 }}>{c.promoValeur}</span>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ── MONTURES ── */}
      {voir.montures && (
        <section data-ancre="montures" style={{ position: 'relative', background: bleu, padding: secPad }}>
          {zigzag(bleu, 'lqz-montures')}
          <div style={{ maxWidth: 1300, margin: '0 auto' }}>
            {titreSection('Collection', c.titreMontures, c.texteMontures, false)}
            <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'repeat(auto-fill, minmax(330px, 1fr))', gap: mobile ? 26 : 36 }}>
              {montures.map((m, i) => (
                <article key={m.nom + i} className="lq-rev lq-carte" style={{ ...carte({ overflow: 'visible', display: 'flex', flexDirection: 'column', minWidth: 0, transform: `rotate(${[-1, 0.8, -0.6, 1][i % 4]}deg)` }) }}>
                  <div style={{ position: 'relative', height: mobile ? 230 : 250, borderRadius: '19px 19px 0 0', overflow: 'hidden', borderBottom: `3px solid ${encre}`, background: [peche, '#ffffff', rose, indigo][i % 4] }}>
                    {m.photo
                      ? <img src={m.photo} alt={m.nom} loading="lazy" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                      : <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Monture forme={m.forme} cadre={m.couleur} verre={VERRES[i % 3].fill} encre={encre} style={{ width: '78%', height: 'auto' }} /></div>}
                    {m.photo && <div style={{ position: 'absolute', right: 10, bottom: 8, width: 92, filter: `drop-shadow(3px 3px 0 ${encre})`, transform: 'rotate(-6deg)' }}><Monture forme={m.forme} cadre={m.couleur} verre={VERRES[0].fill} encre={encre} style={{ width: '100%', height: 'auto', display: 'block' }} /></div>}
                  </div>
                  {m.badge && <span style={{ position: 'absolute', top: -16, right: -10, background: '#ffd23f', color: encre, border: `3px solid ${encre}`, borderRadius: 30, padding: '4px 14px', fontFamily: TITRE, fontWeight: 900, fontSize: px(13), transform: 'rotate(7deg)', boxShadow: ombre(3), zIndex: 2 }}>{m.badge}</span>}
                  <div style={{ padding: mobile ? '18px 18px 22px' : '22px 24px 26px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 10 }}>
                      <h3 style={{ margin: 0, fontFamily: TITRE, fontStyle: italique, fontWeight: 900, fontSize: px(mobile ? 20 : 23), lineHeight: 1.15 }}>{m.nom}</h3>
                      {m.prix > 0 && <span style={{ fontFamily: TITRE, fontWeight: 900, fontSize: px(mobile ? 19 : 22), color: rose, whiteSpace: 'nowrap', textShadow: `1px 1px 0 ${rgba(encre, 0.25)}` }}>{argent(m.prix, c.devise)}</span>}
                    </div>
                    <p style={{ margin: '4px 0 0', fontSize: 13.5, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 1, color: voile(encre, '99') }}>{nomForme(m.forme)}</p>
                    {m.description && <p style={{ margin: '10px 0 0', fontSize: 15.5, lineHeight: 1.55, color: voile(encre, 'd0') }}>{m.description}</p>}
                    {c.boutonMonture && <div style={{ marginTop: 'auto', paddingTop: 18 }}><button type="button" className="lq-bouton" style={{ ...bouton(), width: '100%', fontSize: px(14.5), padding: '12px 16px' }} onClick={() => choisirMonture(m)}>{c.boutonMonture}</button></div>}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── ESSAYAGE ── */}
      {voir.essayage && (
        <section ref={essai} data-ancre="essayage" style={{ position: 'relative', background: peche, padding: secPad }}>
          {zigzag(peche, 'lqz-essai')}
          <div style={{ maxWidth: 1200, margin: '0 auto' }}>
            {titreSection('Essayage', c.titreEssayage, c.texteEssayage)}
            <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'minmax(0, 0.9fr) minmax(0, 1.1fr)', gap: mobile ? 30 : 56, alignItems: 'start' }}>
              <div className="lq-rev" data-visage="1" style={{ ...carte({ background: bleu, padding: mobile ? '18px 24px 0' : '24px 40px 0', overflow: 'hidden', maxWidth: 480, width: '100%', margin: '0 auto' }) }}>
                <Visage forme={forme} cadre={cadre ? cadre.hex : rose} verre={verreChoisi.fill} encre={encre} teint={TEINTS[teintIdx]} cheveux={indigo} pupilles={pupilles} />
              </div>
              <div className="lq-rev" style={{ display: 'grid', gap: 24 }}>
                <div>
                  <p style={{ margin: '0 0 10px', fontFamily: TITRE, fontWeight: 900, fontSize: px(16) }}>1. La forme</p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                    {FORMES_MONTURE.map(([id, nom]) => (
                      <button key={id} type="button" aria-pressed={forme === id} onClick={() => { setForme(id); setSouhait(''); }} style={{ ...pastille(forme === id), display: 'inline-flex', alignItems: 'center', gap: 8, padding: '6px 14px 6px 8px' }}>
                        <Monture forme={id} cadre={cadre ? cadre.hex : rose} verre="rgba(255,255,255,0.5)" encre={encre} style={{ width: 46, height: 'auto' }} />{nom}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <p style={{ margin: '0 0 10px', fontFamily: TITRE, fontWeight: 900, fontSize: px(16) }}>2. La couleur de la monture</p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                    {cadres.map((k, i) => (
                      <button key={k.hex + i} type="button" aria-label={k.nom || k.hex} aria-pressed={cadreIdx === i} title={k.nom} onClick={() => setCadreIdx(i)}
                        style={{ width: 42, height: 42, borderRadius: '50%', background: k.hex, border: `3px solid ${encre}`, cursor: 'pointer', boxShadow: cadreIdx === i ? `0 0 0 4px ${surface}, 0 0 0 7px ${encre}` : ombre(3), transition: 'box-shadow .15s' }} />
                    ))}
                  </div>
                </div>
                <div>
                  <p style={{ margin: '0 0 10px', fontFamily: TITRE, fontWeight: 900, fontSize: px(16) }}>3. Les verres</p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                    {VERRES.map((v, i) => <button key={v.nom} type="button" aria-pressed={verreIdx === i} onClick={() => setVerreIdx(i)} style={pastille(verreIdx === i)}>{v.nom}</button>)}
                  </div>
                </div>
                <div>
                  <p style={{ margin: '0 0 10px', fontFamily: TITRE, fontWeight: 900, fontSize: px(16) }}>Teint du visage</p>
                  <div style={{ display: 'flex', gap: 10 }}>
                    {TEINTS.map((t, i) => <button key={t} type="button" aria-label={`Teint ${i + 1}`} aria-pressed={teintIdx === i} onClick={() => setTeintIdx(i)} style={{ width: 32, height: 32, borderRadius: '50%', background: t, border: `3px solid ${encre}`, cursor: 'pointer', boxShadow: teintIdx === i ? `0 0 0 3px ${surface}, 0 0 0 5px ${encre}` : 'none' }} />)}
                  </div>
                </div>
                <div style={{ ...carte({ padding: mobile ? '18px 16px' : '24px 26px' }) }}>
                  <p style={{ margin: '0 0 4px', fontFamily: TITRE, fontStyle: italique, fontWeight: 900, fontSize: px(mobile ? 18 : 21) }}>
                    {souhait || nomForme(forme)} · {cadre ? cadre.nom || cadre.hex : ''} · verres {verreChoisi.nom.toLowerCase()}
                  </p>
                  <p style={{ margin: '0 0 16px', fontSize: 14.5, color: voile(encre, 'c0') }}>Envoyez votre choix : nous préparons la paire et vous l’essayez en boutique.</p>
                  <AddonContactVitrine
                    isMobile={mobile}
                    theme={{ ...themeAddon, taille: 'moyen' }}
                    data={{
                      titre: '',
                      champs: champsEssayage,
                      boutonTexte: c.boutonEssayage,
                      messageSuccesTitre: c.succesTitre,
                      messageSuccesTexte: c.succesTexte,
                      messageSuccesEmoji: '🕶',
                      endpoint: '/api/vitrines-contact',
                      vendeurId: vendeurId || 0,
                      templateId: 'vitrine-lunetterie',
                      composerMessage: composerEssayage,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ── EXAMEN DE LA VUE ── */}
      {voir.examen && (
        <section data-ancre="examen" style={{ position: 'relative', background: indigo, padding: secPad, color: '#ffffff' }}>
          {zigzag(indigo, 'lqz-examen')}
          <div style={{ maxWidth: 1200, margin: '0 auto', display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'minmax(0, 1fr) minmax(0, 1fr)', gap: mobile ? 34 : 64, alignItems: 'center' }}>
            <div>
              {titreSection('Examen', c.titreExamen, c.texteExamen, true)}
              {pointsExamen.length > 0 && (
                <ul style={{ listStyle: 'none', margin: '0 0 28px', padding: 0, display: 'grid', gap: 14 }}>
                  {pointsExamen.map((p, i) => (
                    <li key={i} className="lq-rev" style={{ display: 'flex', gap: 14, alignItems: 'flex-start', fontSize: mobile ? 16 : 18, lineHeight: 1.5, fontWeight: 600 }}>
                      <Etoile fill={[peche, rose, '#ffd23f', bleu][i % 4]} encre={encre} taille={30} style={{ flexShrink: 0, marginTop: 1 }} /><span style={{ minWidth: 0 }}>{p}</span>
                    </li>
                  ))}
                </ul>
              )}
              {c.boutonExamen && <button type="button" className="lq-bouton" style={bouton()} onClick={allerRdv}>{c.boutonExamen}</button>}
            </div>
            <div className="lq-rev" style={{ position: 'relative', maxWidth: 520, width: '100%', margin: '0 auto' }}>
              <span aria-hidden="true" style={{ position: 'absolute', inset: '24px -18px -20px 22px', background: rose, border: `3px solid ${encre}`, borderRadius: '200px 200px 30px 30px', transform: 'rotate(3deg)' }} />
              <div style={{ position: 'relative', height: mobile ? 340 : 460, borderRadius: '200px 200px 30px 30px', overflow: 'hidden', border: `4px solid ${encre}`, boxShadow: ombre(9), background: peche }}>
                {c.photoExamen
                  ? <img src={c.photoExamen} alt="Examen de la vue en cours" loading="lazy" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                  : <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Monture forme="ronde" cadre={indigo} verre={VERRES[2].fill} encre={encre} style={{ width: '80%' }} /></div>}
              </div>
              <Etoile fill="#ffd23f" encre={encre} taille={mobile ? 60 : 84} className={fige ? undefined : 'lq-tourne'} style={{ position: 'absolute', left: mobile ? -8 : -30, bottom: 30 }} />
            </div>
          </div>
        </section>
      )}

      {/* ── SERVICES ── */}
      {voir.services && (
        <section data-ancre="services" style={{ position: 'relative', background: surface, padding: secPad }}>
          {zigzag(surface, 'lqz-services')}
          <div style={{ maxWidth: 1300, margin: '0 auto' }}>
            {titreSection('Services', c.titreServices, c.texteServices)}
            <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'repeat(2, minmax(0, 1fr))' : 'repeat(auto-fit, minmax(290px, 1fr))', gap: mobile ? 14 : 28 }}>
              {services.map((s, i) => (
                <div key={i} className="lq-rev lq-carte" style={{ ...carte({ padding: mobile ? '18px 14px' : '28px 26px', background: [peche, '#ffffff', bleu][i % 3], minWidth: 0, transform: `rotate(${[-0.8, 0.8, -0.5][i % 3]}deg)` }) }}>
                  <span aria-hidden="true" style={{ display: 'inline-flex', width: mobile ? 48 : 60, height: mobile ? 48 : 60, borderRadius: '50%', background: [rose, indigo, '#ffd23f'][i % 3], border: `3px solid ${encre}`, alignItems: 'center', justifyContent: 'center', fontSize: mobile ? 24 : 30, marginBottom: 12, boxShadow: ombre(3) }}>{s.emoji || '👁'}</span>
                  <h3 style={{ margin: '0 0 8px', fontFamily: TITRE, fontStyle: italique, fontWeight: 900, fontSize: px(mobile ? 17 : 23), lineHeight: 1.15 }}>{s.titre}</h3>
                  {s.texte && <p style={{ margin: 0, fontSize: mobile ? 14 : 16, lineHeight: 1.55, color: voile(encre, 'dd') }}>{s.texte}</p>}
                </div>
              ))}
            </div>
            {c.assurances && (
              <p className="lq-rev" style={{ margin: mobile ? '30px 0 0' : '44px 0 0', ...carte({ display: 'inline-block', padding: '14px 22px', background: '#ffd23f', boxShadow: ombre(5) }), fontWeight: 700, fontSize: mobile ? 15 : 17, lineHeight: 1.5 }}>🛡 {c.assurances}</p>
            )}
          </div>
        </section>
      )}

      {/* ── BOUTIQUE ── */}
      {voir.boutique && (
        <section data-ancre="boutique" style={{ position: 'relative', background: rose, padding: secPad }}>
          {zigzag(rose, 'lqz-boutique')}
          <div style={{ maxWidth: 1300, margin: '0 auto' }}>
            {titreSection('Boutique', c.titreBoutique, c.texteBoutique, true)}
            <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'repeat(2, minmax(0, 1fr))' : 'repeat(auto-fit, minmax(210px, 1fr))', gap: mobile ? 16 : 30 }}>
              {galerie.map((g, i) => (
                <figure key={i} className="lq-rev lq-photo-cadre" style={{ margin: 0, background: surface, border: `3px solid ${encre}`, borderRadius: 18, padding: mobile ? 7 : 10, boxShadow: ombre(6), transform: `rotate(${[-2.5, 2, -1.5, 2.5, -1][i % 5]}deg)`, minWidth: 0 }}>
                  <div style={{ aspectRatio: '1 / 1', overflow: 'hidden', borderRadius: 11, border: `2px solid ${encre}` }}>
                    <img src={g.photo} alt={g.legende || 'Photo de la boutique'} loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                  </div>
                  {g.legende && <figcaption style={{ padding: mobile ? '8px 2px 2px' : '10px 4px 2px', fontFamily: TITRE, fontWeight: 800, fontSize: px(mobile ? 13 : 15), color: encre, textAlign: 'center' }}>{g.legende}</figcaption>}
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── ÉQUIPE ── */}
      {voir.equipe && (
        <section data-ancre="equipe" style={{ position: 'relative', background: peche, padding: secPad }}>
          {zigzag(peche, 'lqz-equipe')}
          <div style={{ maxWidth: 1200, margin: '0 auto' }}>
            {titreSection('Équipe', c.titreEquipe, c.texteEquipe)}
            <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'repeat(auto-fit, minmax(280px, 1fr))', gap: mobile ? 28 : 40 }}>
              {equipe.map((m, i) => (
                <div key={i} className="lq-rev lq-carte" style={{ ...carte({ padding: 0, overflow: 'hidden', minWidth: 0 }) }}>
                  <div style={{ position: 'relative', height: mobile ? 260 : 300, background: [bleu, rose, indigo][i % 3], borderBottom: `3px solid ${encre}` }}>
                    {m.photo
                      ? <img src={m.photo} alt={m.nom} loading="lazy" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center top', display: 'block' }} />
                      : <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 90 }} aria-hidden="true">🙂</div>}
                  </div>
                  <div style={{ padding: '18px 22px 24px' }}>
                    <h3 style={{ margin: 0, fontFamily: TITRE, fontStyle: italique, fontWeight: 900, fontSize: px(22) }}>{m.nom}</h3>
                    {m.role && <p style={{ margin: '2px 0 8px', fontSize: 13.5, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 1, color: rose, textShadow: `1px 1px 0 ${rgba(encre, 0.2)}` }}>{m.role}</p>}
                    {m.texte && <p style={{ margin: 0, fontSize: 15.5, lineHeight: 1.55, color: voile(encre, 'd0') }}>{m.texte}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── TÉMOIGNAGES ── */}
      {voir.avis && (
        <section data-ancre="avis" style={{ position: 'relative', background: bleu, padding: secPad }}>
          {zigzag(bleu, 'lqz-avis')}
          <div style={{ maxWidth: 1300, margin: '0 auto' }}>
            {titreSection('Avis', c.titreAvis, c.texteAvis)}
            <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'repeat(auto-fit, minmax(300px, 1fr))', gap: mobile ? 24 : 32 }}>
              {avis.map((a, i) => (
                <figure key={i} className="lq-rev lq-carte" style={{ ...carte({ margin: 0, padding: mobile ? '22px 20px' : '30px 28px', display: 'flex', flexDirection: 'column', minWidth: 0, transform: `rotate(${[-1, 0.8, -0.6][i % 3]}deg)` }) }}>
                  {etoiles(a.note)}
                  <blockquote style={{ margin: '14px 0 18px', fontSize: mobile ? 16 : 17.5, lineHeight: 1.6, fontWeight: 600 }}>{a.citation}</blockquote>
                  <figcaption style={{ marginTop: 'auto', fontSize: 14.5 }}><strong style={{ fontFamily: TITRE, fontSize: 16 }}>{a.nom}</strong>{a.detail && <span style={{ color: voile(encre, 'b0') }}> · {a.detail}</span>}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── FAQ ── */}
      {voir.faq && (
        <section data-ancre="faq" style={{ position: 'relative', background: surface, padding: secPad }}>
          {zigzag(surface, 'lqz-faq')}
          <div style={{ maxWidth: 880, margin: '0 auto' }}>
            {titreSection('FAQ', c.titreFaq, c.texteFaq)}
            <div className="lq-rev" style={{ ...carte({ padding: mobile ? '4px 18px' : '8px 34px', background: '#ffffff' }) }}>
              {faq.map((f, i) => {
                const ouverte = faqOuverte === i;
                return (
                  <div key={i} style={{ borderBottom: i === faq.length - 1 ? 'none' : `3px dotted ${encre}` }}>
                    <button type="button" className="lq-faq-q" aria-expanded={ouverte} aria-controls={`lq-faq-${i}`} onClick={() => setFaqOuverte(ouverte ? -1 : i)}>
                      <span>{f.question}</span><span className="lq-plus" aria-hidden="true" style={{ transform: ouverte ? 'rotate(45deg)' : 'none' }}>+</span>
                    </button>
                    {ouverte && f.reponse && <p id={`lq-faq-${i}`} className={fige ? undefined : 'lq-entre'} style={{ margin: '0 0 20px', fontSize: 16, lineHeight: 1.7, color: voile(encre, 'd0') }}>{f.reponse}</p>}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ── CONTACT ET HORAIRES ── */}
      {voir.contact && (
        <section data-ancre="contact" style={{ position: 'relative', background: fond, padding: secPad }}>
          {zigzag(fond, 'lqz-contact')}
          <div style={{ maxWidth: 1200, margin: '0 auto' }}>
            {titreSection('Contact', c.titreContact, c.texteContact, true)}
            <div style={{ display: 'grid', gridTemplateColumns: mobile || (horaires.length === 0 && !adresse) ? 'minmax(0, 1fr)' : 'minmax(0, 1.2fr) minmax(0, 0.8fr)', gap: mobile ? 28 : 44, alignItems: 'start' }}>
              <div className="lq-rev" style={{ ...carte({ padding: mobile ? '22px 18px' : '34px 36px' }) }}>
                <AddonContactVitrine
                  isMobile={mobile}
                  theme={{ ...themeAddon, taille: 'grand' }}
                  data={{
                    titre: '',
                    champs: champsContact,
                    boutonTexte: c.boutonContact,
                    messageSuccesTitre: c.succesTitre,
                    messageSuccesTexte: c.succesTexte,
                    messageSuccesEmoji: '🕶',
                    endpoint: '/api/vitrines-contact',
                    vendeurId: vendeurId || 0,
                    templateId: 'vitrine-lunetterie',
                  }}
                />
              </div>
              {(horaires.length > 0 || adresse) && (
                <div className="lq-rev" style={{ ...carte({ padding: mobile ? '22px 18px' : '30px 30px', background: peche }) }}>
                  {horaires.length > 0 && (
                    <>
                      <h3 style={{ margin: '0 0 12px', fontFamily: TITRE, fontStyle: italique, fontWeight: 900, fontSize: px(22) }}>Heures d’ouverture</h3>
                      <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 8, fontWeight: 700, fontSize: 15.5 }}>{horaires.map((h, i) => <li key={i} style={{ borderBottom: `2px dotted ${encre}`, paddingBottom: 6 }}>{h}</li>)}</ul>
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
        idReservation="lq-reserver" idAbonnement="lq-abonnements" theme={themeAddon} />

      {/* ── PUB SPONSOR (add-on) ── */}
      {pubActive && !!vendeurId && (
        <div style={{ background: fond, padding: '10px 16px 34px' }}>
          <div style={{ maxWidth: 1100, margin: '0 auto', ...carte({ padding: 16 }) }}>
            <AddonPubSponsor theme={themeAddon} data={{ siteId: vendeurId, gestionnaireId: vendeurId, pubActive, categorieSite: 'general', titreLabel: 'Nos partenaires' }} />
          </div>
        </div>
      )}

      {/* ── PIED DE PAGE ── */}
      <footer style={{ position: 'relative', background: encre, color: '#ffffff', padding: mobile ? '50px 16px 96px' : '70px 40px 90px' }}>
        {zigzag(encre, 'lqz-pied')}
        <div style={{ maxWidth: 1300, margin: '0 auto' }}>
          {!!vendeurId && (
            <div style={{ maxWidth: 900, margin: '0 0 36px' }}>
              <BoutiqueInfolettre gestionnaireId={vendeurId} couleur={rose}
                theme={{ titre: '#ffffff', doux: 'rgba(255,255,255,.78)', bord: 'rgba(255,255,255,.4)', champFond: '#ffffff', champBord: 'rgba(255,255,255,.6)', champTexte: '#111111', boutonTexte: texteSur(rose) }} />
            </div>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'minmax(0, 1.2fr) minmax(0, 1fr) minmax(0, 1fr)', gap: mobile ? 26 : 40, alignItems: 'start' }}>
            <div>
              <p style={{ margin: 0, fontFamily: TITRE, fontStyle: italique, fontWeight: 900, fontSize: px(mobile ? 24 : 30), lineHeight: 1.1 }}><span aria-hidden="true" style={{ color: peche, marginRight: 8 }}>✦</span>{c.nom}</p>
              <div style={{ marginTop: 14, fontSize: 15, lineHeight: 1.7, color: 'rgba(255,255,255,.82)' }}>
                {adresse && <p style={{ margin: 0 }}>{adresse}</p>}
                {c.telephone && <p style={{ margin: 0 }}><a href={lienTel(c.telephone)} className="lq-lien">{c.telephone}</a></p>}
                {c.courriel && <p style={{ margin: 0, overflowWrap: 'anywhere' }}><a href={`mailto:${c.courriel}`} className="lq-lien">{c.courriel}</a></p>}
              </div>
            </div>
            {liens.length > 0 && (
              <div>
                <p style={{ margin: '0 0 10px', fontFamily: TITRE, fontWeight: 800, fontSize: px(14), letterSpacing: 2, textTransform: 'uppercase', color: peche }}>Nous suivre</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 15.5 }}>
                  {liens.map((l, i) => <a key={i} href={l.url} target="_blank" rel="noopener noreferrer" className="lq-lien" style={{ textDecoration: 'none', color: '#ffffff' }}>{l.nom} ↗</a>)}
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
            style={{ position: 'absolute', left: 12, bottom: 12, background: surface, color: encre, border: `3px solid ${encre}`, borderRadius: 40, padding: '7px 15px', cursor: 'pointer', fontFamily: TITRE, fontWeight: 800, fontSize: 13, boxShadow: ombre(3), whiteSpace: 'nowrap' }}>
            ✦ Effets : <span style={{ color: rose }}>{calme ? 'calmes' : 'actifs'}</span>
          </button>
        )}
        {lienWhatsapp && (
          <a href={lienWhatsapp} target="_blank" rel="noopener noreferrer" aria-label="Écrire sur WhatsApp"
            style={{ position: 'absolute', right: 14, bottom: 14, width: 58, height: 58, borderRadius: '50%', background: '#25d366', color: '#ffffff', border: `3px solid ${encre}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: ombre(4), textDecoration: 'none' }}>
            <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true"><path fill="currentColor" d="M16 3C9.4 3 4 8.3 4 14.9c0 2.3.7 4.5 1.9 6.4L4 29l7.9-1.8c1.8 1 3.9 1.5 6.1 1.5 6.6 0 12-5.3 12-11.9S22.6 3 16 3zm0 21.8c-1.9 0-3.8-.5-5.4-1.5l-.4-.2-4.1.9.9-4-.3-.4a9.8 9.8 0 0 1-1.5-5.2C5.2 9.6 10 5 16 5s10.8 4.6 10.8 9.9S22 24.8 16 24.8zm5.4-7.3c-.3-.1-1.8-.9-2.1-1-.3-.1-.5-.1-.7.1-.2.3-.8 1-1 1.2-.2.2-.4.2-.7.1-.3-.1-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6.1-.1.3-.4.4-.5.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5-.1-.1-.7-1.6-.9-2.2-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.3-.7.3-1.3.2-1.4-.1-.1-.3-.2-.6-.3z" /></svg>
          </a>
        )}
      </div>
    </div>
  );
}