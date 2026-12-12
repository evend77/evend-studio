// CHEMIN : src/templates/TemplateMagicien.tsx
// e-Vend Studio — Template « Magicien / Artiste de scène » (vitrine-magicien) — style « Scène de nuit » (fond sombre, projecteur, flamme réelle)
// Pour un magicien, un mentaliste, un humoriste ou tout artiste de scène qui vend ses spectacles (mariages, fêtes, événements d'entreprise).
// Le « wow » : une flamme de bougie réaliste (calculée en WebGL dans l'appareil du visiteur, jamais sur le serveur) que le visiteur allume en la touchant,
//   un petit jeu « Choisis une carte », un faisceau de projecteur qui suit la souris (ordinateur seulement), le tout sans vidéo obligatoire.
// Légèreté : petit canevas (240 × 320), 30 images/s au plus (24 sur téléphone), arrêt quand l'accueil n'est plus visible ou que l'onglet est caché,
//   repli automatique sur une lueur fixe (sans WebGL, appareil économe, « réduire les animations », contexte perdu ou effets coupés).
//   Aucun écouteur de défilement, aucun flou (backdrop-filter), apparition des blocs par IntersectionObserver seulement.
// Une vidéo de flamme libre de droits peut remplacer la flamme calculée (champ facultatif, adresse https .mp4 ou .webm sur fond noir).
// Aucun cachet, assurance, expérience ni donnée légale n'est écrit dans le template : tout est rédigé par le gestionnaire.
// Le contenu est enregistré dans config.magicien du site.
// Les demandes de réservation arrivent dans la MESSAGERIE du tableau de bord (aucun courriel envoyé au nom de la plateforme).
// Add-ons branchés ici : Contact, Réservation/Abonnement, Pub sponsor, « Cacher Propulsé par », Infolettre.
// Les politiques sont ajoutées sous le site par SitePreview (PolitiquesVitrine).
// Tout le contenu est affiché comme du TEXTE (jamais en HTML), les nombres sont bornés et les adresses validées.

import React, { useEffect, useRef, useState } from 'react';
import AddonContactVitrine from '../addons/contact/AddonContactVitrine';
import AddonPubSponsor from '../addons/pub-sponsor/AddonPubSponsor';
import AddonsReservationVitrine, { PropsReservationVitrine } from '../addons/vitrine/AddonsReservationVitrine';
import BoutiqueInfolettre from '../components/BoutiqueInfolettre';
import { completer, lienWeb, pex, texteSur, useCacherBadge, useLargeur } from './communVitrine';

// ─── TYPES ─────────────────────────────────────────────────────────

export type PoliceMg = 'montserrat' | 'bebas' | 'cinzel';
export type SectionMg = 'spectacle' | 'carte' | 'apropos' | 'evenements' | 'galerie' | 'video' | 'avis' | 'reserver' | 'faq' | 'contact';

export interface SectionConfig { id: SectionMg; actif: boolean; ordre: number; label: string; }
export interface NumeroMg { emoji: string; titre: string; texte: string; }
export interface EvenementMg { emoji: string; nom: string; texte: string; }
export interface PhotoMg { photo: string; legende: string; }
export interface AvisMg { citation: string; nom: string; detail: string; }
export interface FaqMg { question: string; reponse: string; }
export interface LienMg { nom: string; url: string; }

export interface ConfigMagicien {
  surtitre: string;
  nom: string;
  titre: string;
  texte: string;
  indice: string;
  boutonPrincipal: string;
  boutonSecondaire: string;
  videoFlamme: string;

  titreSpectacle: string;
  texteSpectacle: string;
  numeros: NumeroMg[];

  titreCarte: string;
  texteCarte: string;
  messageCarte: string;
  boutonRejouer: string;
  boutonApresCarte: string;
  facesCartes: string[];

  titreApropos: string;
  texteApropos: string;
  photoPortrait: string;
  points: string[];

  titreEvenements: string;
  texteEvenements: string;
  evenements: EvenementMg[];

  titreGalerie: string;
  texteGalerie: string;
  galerie: PhotoMg[];

  titreVideo: string;
  texteVideo: string;
  lienVideo: string;
  boutonVideo: string;

  titreAvis: string;
  texteAvis: string;
  avis: AvisMg[];

  titreReserver: string;
  texteReserver: string;
  boutonReserver: string;
  succesTitre: string;
  succesTexte: string;
  moments: string[];

  titreFaq: string;
  texteFaq: string;
  faq: FaqMg[];

  titreContact: string;
  texteContact: string;
  zone: string;
  telephone: string;
  courriel: string;
  liens: LienMg[];
  mention: string;

  // Effets (tout est réglable)
  animations: boolean;
  fxFlamme: boolean;
  fxFlammeMobile: boolean;
  fxApparition: boolean;
  fxProjecteur: boolean;
  fxBoutonCalme: boolean;
  fxCalmeDefaut: boolean;
  barreMobile: boolean;

  police: PoliceMg;
  couleurFond: string;
  couleurFondAlt: string;
  couleurAccent: string;
  couleurTexte: string;

  sections: SectionConfig[];
  piedDePage: string;
  navAccueil: string;
  nomsMenu: Record<SectionMg, string>;
  libelleSuivre: string;
  libelleEffets: string;
  libelleReserver: string;
  libelleAppeler: string;
}

export const POLICES_MG: Record<PoliceMg, { nom: string; famille: string; lien: string; echelle: number; poids: number; espace: number }> = {
  montserrat: { nom: 'Montserrat (moderne, fine)', famille: "'Montserrat', 'Segoe UI', system-ui, sans-serif", lien: 'Montserrat:wght@300;500;700', echelle: 1.0, poids: 300, espace: 1 },
  bebas: { nom: 'Bebas Neue (haute et dense)', famille: "'Bebas Neue', 'Impact', 'Arial Narrow', sans-serif", lien: 'Bebas+Neue', echelle: 1.28, poids: 400, espace: 2 },
  cinzel: { nom: 'Cinzel (théâtre classique)', famille: "'Cinzel', 'Georgia', 'Times New Roman', serif", lien: 'Cinzel:wght@500;700', echelle: 0.9, poids: 500, espace: 1 },
};

export const SECTIONS_MG: [SectionMg, string][] = [
  ['spectacle', 'Le spectacle'], ['carte', 'Choisis une carte (jeu)'], ['apropos', 'À propos'], ['evenements', 'Types d’événements'],
  ['galerie', 'Galerie'], ['video', 'Vidéo'], ['avis', 'Témoignages'], ['reserver', 'Réserver'], ['faq', 'Questions fréquentes'], ['contact', 'Contact'],
];

export const PALETTES_MG: { nom: string; fond: string; alt: string; accent: string; texte: string }[] = [
  { nom: 'Violet minuit', fond: '#07031a', alt: '#0e0630', accent: '#7c3aed', texte: '#f3f0ff' },
  { nom: 'Rouge cabaret', fond: '#0f0507', alt: '#1c0a0e', accent: '#d41f3c', texte: '#fff1f2' },
  { nom: 'Or et noir', fond: '#0b0a08', alt: '#16130d', accent: '#d4a73c', texte: '#faf5e8' },
  { nom: 'Bleu électrique', fond: '#040a1a', alt: '#08142e', accent: '#2f7bff', texte: '#eef4ff' },
  { nom: 'Émeraude', fond: '#030d0a', alt: '#07201a', accent: '#18b57a', texte: '#effcf6' },
];

export const CONFIG_MAGICIEN_DEFAUT: ConfigMagicien = {
  surtitre: 'Magicien',
  nom: 'Nom de l’artiste',
  titre: 'Vous y croyez ?',
  texte: 'Écrivez ici une ou deux phrases sur votre spectacle : l’ambiance, ce que le public vit, pour quels événements vous jouez.',
  indice: 'Touchez la flamme',
  boutonPrincipal: 'Réserver',
  boutonSecondaire: 'Voir le spectacle',
  videoFlamme: '',

  titreSpectacle: 'Le spectacle',
  texteSpectacle: 'Numéros d’exemple : remplacez-les par les vôtres.',
  numeros: [
    { emoji: '🃏', titre: 'Cartes et pièces', texte: 'Des tours de près, sous le nez du public.' },
    { emoji: '🎩', titre: 'Illusions', texte: 'Des apparitions et des surprises sur scène.' },
    { emoji: '🧠', titre: 'Mentalisme', texte: 'Lire dans les pensées, ou presque.' },
    { emoji: '😄', titre: 'Humour', texte: 'Un spectacle drôle, du début à la fin.' },
    { emoji: '👨‍👩‍👧', titre: 'Pour toute la famille', texte: 'Des numéros adaptés aux enfants.' },
    { emoji: '🥂', titre: 'Close-up', texte: 'De la magie qui circule entre les tables.' },
  ],

  titreCarte: 'Choisis une carte',
  texteCarte: 'Un petit tour pour vous mettre dans l’ambiance. Touchez l’une des trois cartes.',
  messageCarte: 'C’était bien votre carte ?',
  boutonRejouer: 'Rejouer',
  boutonApresCarte: 'Réserver une soirée magique',
  facesCartes: ['A♠', 'K♥', 'Q♦'],

  titreApropos: 'Qui est derrière la magie',
  texteApropos: 'Texte d’exemple : racontez votre parcours, ce qui vous passionne et ce que vous aimez offrir au public. Remplacez-le par votre propre texte.',
  photoPortrait: pex(26076858, 900),
  points: ['Spectacles sur mesure', 'Pour tous les âges', 'Disponible dans votre région'],

  titreEvenements: 'Pour quel événement ?',
  texteEvenements: 'Choisissez le vôtre : il sera ajouté à votre demande.',
  evenements: [
    { emoji: '💍', nom: 'Mariage', texte: 'Un moment qui reste en mémoire.' },
    { emoji: '🏢', nom: 'Événement d’entreprise', texte: 'Pour surprendre vos équipes et vos clients.' },
    { emoji: '🎂', nom: 'Anniversaire', texte: 'Pour les petits et les grands.' },
    { emoji: '🎄', nom: 'Fête saisonnière', texte: 'Noël, Halloween ou toute autre fête.' },
  ],

  titreGalerie: 'En images',
  texteGalerie: 'Photos d’exemple : remplacez-les par les vôtres.',
  galerie: [
    { photo: pex(33625502, 800), legende: '' },
    { photo: pex(6254940, 800), legende: '' },
    { photo: pex(41023023, 800), legende: '' },
    { photo: pex(6255293, 800), legende: '' },
    { photo: pex(18238117, 800), legende: '' },
    { photo: pex(3290047, 800), legende: '' },
  ],

  titreVideo: 'Voir le spectacle',
  texteVideo: '',
  lienVideo: '',
  boutonVideo: 'Lancer la vidéo',

  titreAvis: 'Ils l’ont vu en spectacle',
  texteAvis: 'Témoignages d’exemple : remplacez-les par les vrais, avec l’accord des personnes.',
  avis: [
    { citation: 'Texte d’exemple : toute la salle était bouche bée.', nom: 'Prénom', detail: 'Mariage' },
    { citation: 'Texte d’exemple : un spectacle drôle et surprenant.', nom: 'Prénom', detail: 'Fête d’entreprise' },
  ],

  titreReserver: 'Réserver le spectacle',
  texteReserver: 'Dites-nous la date et le lieu de votre événement : on vous répond rapidement.',
  boutonReserver: 'Envoyer ma demande',
  succesTitre: 'Demande envoyée',
  succesTexte: 'Merci ! On vous répond dès que possible.',
  moments: [],

  titreFaq: 'Questions fréquentes',
  texteFaq: '',
  faq: [
    { question: 'Combien de temps dure le spectacle ?', reponse: 'Écrivez ici votre réponse : durée, formules disponibles.' },
    { question: 'Dans quelle région vous déplacez-vous ?', reponse: 'Écrivez ici votre réponse.' },
  ],

  titreContact: 'Nous joindre',
  texteContact: '',
  zone: '',
  telephone: '',
  courriel: '',
  liens: [],
  mention: '',

  animations: true,
  fxFlamme: true,
  fxFlammeMobile: true,
  fxApparition: true,
  fxProjecteur: true,
  fxBoutonCalme: true,
  fxCalmeDefaut: false,
  barreMobile: true,

  police: 'montserrat',
  couleurFond: '#07031a',
  couleurFondAlt: '#0e0630',
  couleurAccent: '#7c3aed',
  couleurTexte: '#f3f0ff',

  sections: SECTIONS_MG.map(([id, label], i) => ({ id, actif: true, ordre: i + 1, label })),
  piedDePage: '',
  navAccueil: 'Accueil',
  nomsMenu: { spectacle: 'Spectacle', carte: 'Jeu', apropos: 'À propos', evenements: 'Événements', galerie: 'Galerie', video: 'Vidéo', avis: 'Avis', reserver: 'Réserver', faq: 'Questions', contact: 'Contact' },
  libelleSuivre: 'Suivez-moi',
  libelleEffets: 'Effets',
  libelleReserver: 'Réserver',
  libelleAppeler: 'Appeler',
};

// ─── CONFIG COMPLÉTÉE ET BORNÉE ────────────────────────────────────

const COULEURS: (keyof ConfigMagicien)[] = ['couleurFond', 'couleurFondAlt', 'couleurAccent', 'couleurTexte'];
const estCouleur = (v: any) => typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v);
const texte = (v: any, d: string) => (typeof v === 'string' ? v : d);
const liste = (v: any): any[] => (Array.isArray(v) ? v.filter(x => x && typeof x === 'object') : []);
const vrai = (v: any, d: boolean) => (typeof v === 'boolean' ? v : d);
const listeTextes = (v: any, max: number, long: number) => (Array.isArray(v) ? v : []).filter((x: any) => typeof x === 'string' && x.trim()).slice(0, max).map((x: string) => x.slice(0, long));
const URL_VIDEO_FLAMME = /^https:\/\/[^\s"'<>]+\.(mp4|webm)(\?[^\s"'<>]*)?$/i;

export function completerMagicien(c: any): ConfigMagicien {
  const d = CONFIG_MAGICIEN_DEFAUT;
  const r = completer(d, c) as any;
  const s: any = { ...r };
  const brut: any = c && typeof c === 'object' ? c.sections : undefined;
  const vus: string[] = [];
  const gardees = (Array.isArray(brut) ? brut : []).filter((x: any) => x && typeof x === 'object' && SECTIONS_MG.some(k => k[0] === x.id) && vus.indexOf(x.id) < 0 && vus.push(x.id) > 0);
  const ordreMax = Math.max(0, ...gardees.map((x: any) => Number(x.ordre) || 0));
  const triees = [
    ...gardees.map((x: any) => ({ id: x.id as SectionMg, actif: x.actif !== false, ordre: Number(x.ordre) || 0, label: SECTIONS_MG.filter(k => k[0] === x.id)[0][1] })),
    ...SECTIONS_MG.filter(k => vus.indexOf(k[0]) < 0).map(([id, label], i) => ({ id, actif: true, ordre: ordreMax + i + 1, label })),
  ].sort((a, b) => a.ordre - b.ordre);
  s.sections = triees.map((x, i) => ({ ...x, ordre: i + 1 }));
  (['navAccueil', 'libelleSuivre', 'libelleEffets', 'libelleReserver', 'libelleAppeler'] as (keyof ConfigMagicien)[]).forEach(k => { s[k] = texte(r[k], d[k] as string).slice(0, 40); });
  const nm: any = r.nomsMenu && typeof r.nomsMenu === 'object' ? r.nomsMenu : {};
  s.nomsMenu = {};
  SECTIONS_MG.forEach(([id]) => { s.nomsMenu[id] = texte(nm[id], d.nomsMenu[id]).slice(0, 30) || d.nomsMenu[id]; });
  COULEURS.forEach(k => { if (!estCouleur(r[k])) s[k] = (d as any)[k]; });
  if (!(r.police in POLICES_MG)) s.police = d.police;
  (['animations', 'fxFlamme', 'fxFlammeMobile', 'fxApparition', 'fxProjecteur', 'fxBoutonCalme', 'fxCalmeDefaut', 'barreMobile'] as (keyof ConfigMagicien)[]).forEach(k => { s[k] = vrai(r[k], (d as any)[k]); });
  s.videoFlamme = typeof r.videoFlamme === 'string' && URL_VIDEO_FLAMME.test(r.videoFlamme.trim()) ? r.videoFlamme.trim() : '';
  s.indice = texte(r.indice, d.indice).slice(0, 50);
  s.mention = texte(r.mention, '').slice(0, 200);
  s.zone = texte(r.zone, '').slice(0, 200);
  s.points = listeTextes(r.points, 6, 60);
  s.facesCartes = [0, 1, 2].map(i => (typeof r.facesCartes?.[i] === 'string' && r.facesCartes[i].trim() ? r.facesCartes[i].trim().slice(0, 6) : d.facesCartes[i]));
  s.numeros = liste(r.numeros).slice(0, 9).map(x => ({ emoji: texte(x.emoji, '').slice(0, 8), titre: texte(x.titre, '').slice(0, 50), texte: texte(x.texte, '').slice(0, 200) }));
  s.evenements = liste(r.evenements).slice(0, 8).map(x => ({ emoji: texte(x.emoji, '').slice(0, 8), nom: texte(x.nom, '').slice(0, 50), texte: texte(x.texte, '').slice(0, 160) }));
  s.galerie = liste(r.galerie).slice(0, 12).map(x => ({ photo: texte(x.photo, ''), legende: texte(x.legende, '').slice(0, 80) }));
  s.avis = liste(r.avis).slice(0, 9).map(x => ({ citation: texte(x.citation, ''), nom: texte(x.nom, ''), detail: texte(x.detail, '') }));
  s.faq = liste(r.faq).slice(0, 12).map(x => ({ question: texte(x.question, ''), reponse: texte(x.reponse, '') }));
  s.liens = liste(r.liens).slice(0, 8).map(x => ({ nom: texte(x.nom, ''), url: texte(x.url, '') }));
  s.moments = listeTextes(r.moments, 6, 50);
  return s as ConfigMagicien;
}

// config.magicien du site
export function lireConfigMagicien(config: any) {
  return config && typeof config === 'object' ? config.magicien : undefined;
}

// ─── OUTILS ────────────────────────────────────────────────────────

const CORPS = "'Montserrat', 'Segoe UI', system-ui, -apple-system, Roboto, Helvetica, Arial, sans-serif";
const lienTel = (t: string) => `tel:${t.replace(/[^\d+]/g, '')}`;
const rgba = (hex: string, a: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
};

// Adresse de vidéo YouTube ou Vimeo → lecteur intégré (chargé seulement au clic)
function lecteurVideo(u: string): { src: string; poster: string } | null {
  const s = (u || '').trim();
  const yt = s.match(/^https:\/\/(?:www\.)?youtube\.com\/watch\?(?:[^#\s]*&)?v=([\w-]{11})/) || s.match(/^https:\/\/youtu\.be\/([\w-]{11})/) || s.match(/^https:\/\/(?:www\.)?youtube\.com\/embed\/([\w-]{11})/);
  if (yt) return { src: `https://www.youtube-nocookie.com/embed/${yt[1]}?autoplay=1&rel=0`, poster: `https://i.ytimg.com/vi/${yt[1]}/hqdefault.jpg` };
  const vm = s.match(/^https:\/\/(?:www\.)?vimeo\.com\/(\d{6,12})/);
  if (vm) return { src: `https://player.vimeo.com/video/${vm[1]}?autoplay=1`, poster: '' };
  return null;
}

// ─── FLAMME (WebGL, avec repli sans effet) ─────────────────────────

const VERT = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const FRAG = `precision mediump float;
uniform float t;uniform vec2 r;uniform float s;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}
void main(){
  vec2 uv=gl_FragCoord.xy/r;
  vec2 p0=(uv-vec2(.5,.2))*vec2(r.x/r.y,1.);
  float S=max(s,.04);
  vec2 p=p0/S;
  float y=p.y/.55;
  float cy=clamp(y,0.,1.);
  float sway=sin(t*1.7)*.026*cy+sin(t*3.1+1.3)*.012*cy;
  float w=fbm(vec2(p.x*4.,p.y*3.-t*1.9));
  float w2=fbm(vec2(p.x*7.+3.,p.y*5.-t*2.6));
  p.x+=sway+(w-.5)*.21*cy*cy+(w2-.5)*.06*cy;
  float topv=1.+(w2-.5)*.3+sin(t*5.)*.035;
  float yy=y/topv;
  float wid=.17*pow(max(sin(3.14159*pow(clamp(yy,0.,1.),.62)),0.),.85);
  float body=smoothstep(wid,wid*.15,abs(p.x))*step(0.,yy)*(1.-smoothstep(.9,1.,yy));
  body*=smoothstep(-.02,.06,y)*smoothstep(.04,.22,s);
  float core=smoothstep(wid*.5,0.,abs(p.x))*(1.-smoothstep(.05,.5,yy))*body;
  float blue=(1.-smoothstep(.0,.2,yy))*body;
  vec3 col=mix(vec3(.95,.28,.02),vec3(1.,.72,.18),pow(core,.8));
  col=mix(col,vec3(1.,.92,.7),core*core*.55);
  col=mix(col,vec3(.18,.38,1.),blue*.85);
  col*=1.+(w-.5)*.35;
  float d=length(vec2(p0.x*.9,p0.y-.2));
  float edge=smoothstep(0.,.3,uv.x)*smoothstep(1.,.7,uv.x)*smoothstep(0.,.2,uv.y)*smoothstep(1.,.75,uv.y);
  float glow=exp(-d*5.)*(.1+.42*s)*(1.+.08*sin(t*7.))*edge;
  float wick=smoothstep(.010,.0,abs(p0.x))*step(-.07,p0.y/.55*.55)*step(p0.y,.0);
  vec3 outc=vec3(1.,.45,.08)*glow+col*body;
  outc*=1.-wick*.85;
  gl_FragColor=vec4(outc,1.);
}`;

function FlammeCss({ fige }: { fige: boolean }) {
  return (
    <svg viewBox="0 0 120 160" width="100%" height="100%" aria-hidden="true" style={{ display: 'block', mixBlendMode: 'screen' }}>
      <defs>
        <radialGradient id="mg-lueur" cx="50%" cy="68%" r="55%"><stop offset="0" stopColor="#ff9a2e" stopOpacity="0.55" /><stop offset="1" stopColor="#ff9a2e" stopOpacity="0" /></radialGradient>
        <linearGradient id="mg-corps" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#3b5bff" /><stop offset="0.12" stopColor="#ffd36b" /><stop offset="0.55" stopColor="#ff8a1a" /><stop offset="1" stopColor="#e03a05" /></linearGradient>
      </defs>
      <rect width="120" height="160" fill="url(#mg-lueur)" />
      <path className={fige ? undefined : 'mg-vacille'} d="M60 28 C74 52 84 72 84 94 C84 112 74 122 60 122 C46 122 36 112 36 94 C36 72 48 54 60 28 Z" fill="url(#mg-corps)" style={{ transformOrigin: '60px 122px' }} />
      <rect x="59" y="122" width="2" height="14" fill="#1a0e08" />
    </svg>
  );
}

function Flamme({ allume, fige, petit, video, onToucher, libelle }: { allume: boolean; fige: boolean; petit: boolean; video: string; onToucher: () => void; libelle: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const etat = useRef({ cible: allume ? 1 : 0, s: allume ? 1 : 0 });
  etat.current.cible = allume ? 1 : 0;
  const [repli, setRepli] = useState(false);
  const largeur = petit ? 172 : 236;
  const hauteur = Math.round(largeur * 320 / 240);
  const sansWebgl = fige || repli || !!video;

  useEffect(() => {
    if (sansWebgl) return undefined;
    const cv = ref.current;
    if (!cv) return undefined;
    let gl: WebGLRenderingContext | null = null;
    try { gl = cv.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' }) as WebGLRenderingContext | null; } catch (e) { gl = null; }
    const memoire = typeof navigator !== 'undefined' ? (navigator as any).deviceMemory : undefined;
    if (!gl || (typeof memoire === 'number' && memoire <= 2)) { setRepli(true); return undefined; }
    const g = gl;
    const compiler = (type: number, src: string) => { const sh = g.createShader(type); if (!sh) throw new Error('shader'); g.shaderSource(sh, src); g.compileShader(sh); if (!g.getShaderParameter(sh, g.COMPILE_STATUS)) throw new Error('compile'); return sh; };
    let prog: WebGLProgram | null = null;
    try {
      prog = g.createProgram();
      if (!prog) throw new Error('programme');
      g.attachShader(prog, compiler(g.VERTEX_SHADER, VERT));
      g.attachShader(prog, compiler(g.FRAGMENT_SHADER, FRAG));
      g.linkProgram(prog);
      if (!g.getProgramParameter(prog, g.LINK_STATUS)) throw new Error('lien');
    } catch (e) { setRepli(true); return undefined; }
    g.useProgram(prog);
    const tampon = g.createBuffer();
    g.bindBuffer(g.ARRAY_BUFFER, tampon);
    g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW);
    const a = g.getAttribLocation(prog, 'a');
    g.enableVertexAttribArray(a);
    g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
    const lw = petit ? 168 : 240; const lh = Math.round(lw * 320 / 240);
    cv.width = lw; cv.height = lh;
    g.viewport(0, 0, lw, lh);
    g.uniform2f(g.getUniformLocation(prog, 'r'), lw, lh);
    const ut = g.getUniformLocation(prog, 't');
    const us = g.getUniformLocation(prog, 's');
    let raf = 0; let visible = true; let onglet = true; let dernier = 0;
    const debut = performance.now();
    const pas = 1000 / (petit ? 24 : 30);
    const boucle = (now: number) => {
      raf = 0;
      if (!visible || !onglet) return;
      raf = requestAnimationFrame(boucle);
      if (now - dernier < pas) return;
      dernier = now;
      const e = etat.current;
      e.s += (e.cible - e.s) * 0.07;
      if (Math.abs(e.cible - e.s) < 0.002) e.s = e.cible;
      g.uniform1f(ut, (now - debut) / 1000);
      g.uniform1f(us, e.s);
      g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
    };
    const relancer = () => { if (visible && onglet && !raf) raf = requestAnimationFrame(boucle); };
    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(es => { visible = es[0].isIntersecting; relancer(); }, { threshold: 0 });
      io.observe(cv);
    }
    const onglets = () => { onglet = !document.hidden; relancer(); };
    document.addEventListener('visibilitychange', onglets);
    const perdu = (ev: Event) => { ev.preventDefault(); setRepli(true); };
    cv.addEventListener('webglcontextlost', perdu);
    raf = requestAnimationFrame(boucle);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      if (io) io.disconnect();
      document.removeEventListener('visibilitychange', onglets);
      cv.removeEventListener('webglcontextlost', perdu);
      try { g.deleteBuffer(tampon); g.deleteProgram(prog); const ext = g.getExtension('WEBGL_lose_context'); if (ext) ext.loseContext(); } catch (e) { /* nettoyage facultatif */ }
    };
  }, [sansWebgl, petit]);

  return (
    <button type="button" onClick={onToucher} aria-label={libelle} aria-pressed={allume}
      style={{ display: 'block', width: largeur, height: hauteur, maxWidth: '78vw', padding: 0, margin: '0 auto', border: 'none', background: '#000', cursor: allume ? 'default' : 'pointer', borderRadius: 0, WebkitTapHighlightColor: 'transparent', position: 'relative', mixBlendMode: 'screen' }}>
      {video && !fige
        ? <video src={video} autoPlay loop muted playsInline preload="metadata" aria-hidden="true" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', opacity: allume ? 1 : 0.35, transition: 'opacity .8s' }} />
        : sansWebgl
          ? <div style={{ width: '100%', height: '100%', opacity: allume ? 1 : 0.35, transition: fige ? 'none' : 'opacity .8s' }}><FlammeCss fige={fige} /></div>
          : <canvas ref={ref} width={petit ? 168 : 240} height={Math.round((petit ? 168 : 240) * 320 / 240)} aria-hidden="true" style={{ width: '100%', height: '100%', display: 'block' }} />}
    </button>
  );
}

// ─── COMPOSANT ─────────────────────────────────────────────────────

interface Props extends PropsReservationVitrine {
  config?: Partial<ConfigMagicien>;
  vendeurId?: number;
  pubActive?: boolean;
  isPreview?: boolean;
}

export default function TemplateMagicien({ config: partiel, vendeurId, pubActive, isPreview, siteId, reservationActive, abonnementActif }: Props) {
  const c = completerMagicien(partiel);
  const { racine, largeur } = useLargeur();
  const mobile = largeur < 760;
  const navCompact = largeur < 1000;
  const cacherBadge = useCacherBadge(vendeurId);
  const [menuOuvert, setMenuOuvert] = useState(false);

  const police = POLICES_MG[c.police];
  const TITRE = police.famille;
  const fond = c.couleurFond; const alt = c.couleurFondAlt; const accent = c.couleurAccent; const txt = c.couleurTexte;
  const surAccent = texteSur(accent);
  const doux = rgba(txt, 0.78);
  const bord = rgba(txt, 0.18);
  const carteFond = rgba(txt, 0.05);
  const titreStyle: React.CSSProperties = { fontFamily: TITRE, fontWeight: police.poids, color: txt, textTransform: 'uppercase', letterSpacing: police.espace };

  // ── Effets : calmes sur demande, sur appareil qui le demande, ou coupés dans la config ──
  const [choixCalme, setChoixCalme] = useState<boolean | null>(null);
  useEffect(() => {
    if (isPreview) return;
    try {
      const v = window.localStorage.getItem('mg-calme');
      if (v === '1') setChoixCalme(true); else if (v === '0') setChoixCalme(false);
    } catch (e) { /* stockage indisponible */ }
  }, [isPreview]);
  const calme = choixCalme === null ? c.fxCalmeDefaut : choixCalme;
  const changerCalme = () => {
    const suite = !calme; setChoixCalme(suite);
    if (!isPreview) { try { window.localStorage.setItem('mg-calme', suite ? '1' : '0'); } catch (e) { /* ignoré */ } }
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
  const [souris, setSouris] = useState(false);
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    setSouris(window.matchMedia('(hover: hover) and (pointer: fine)').matches);
  }, []);
  const fige = !c.animations || reduit || calme;
  const flammeActive = c.fxFlamme && (!mobile || c.fxFlammeMobile);
  const flammeFigee = fige || !flammeActive;
  const avecRev = c.fxApparition && !fige;
  const avecProj = c.fxProjecteur && !fige && souris && !mobile;

  // ── Allumer la flamme ──
  const [allume, setAllume] = useState(false);
  const allumeEff = allume || flammeFigee || !!isPreview;
  useEffect(() => {
    if (allumeEff) return undefined;
    const t = window.setTimeout(() => setAllume(true), 5500);
    return () => window.clearTimeout(t);
  }, [allumeEff]);

  // ── Apparition douce au défilement (aucun écouteur de défilement) ──
  const obs = useRef<IntersectionObserver | null>(null);
  useEffect(() => {
    const el = racine.current;
    if (!el) return;
    const nouveaux: HTMLElement[] = Array.prototype.slice.call(el.querySelectorAll('.mg-rev:not([data-obs])'));
    const direct = !avecRev || typeof IntersectionObserver === 'undefined';
    if (!direct && !obs.current) {
      obs.current = new IntersectionObserver(entrees => {
        entrees.forEach(e => { if (e.isIntersecting) { (e.target as HTMLElement).classList.add('mg-vu'); if (obs.current) obs.current.unobserve(e.target); } });
      }, { threshold: 0.1 });
    }
    nouveaux.forEach(n => {
      n.setAttribute('data-obs', '1');
      const parent = n.parentElement;
      const rang = parent ? Array.prototype.indexOf.call(parent.children, n) : 0;
      n.style.setProperty('--d', `${Math.min(rang, 5) * 0.07}s`);
      if (direct) n.classList.add('mg-vu'); else if (obs.current) obs.current.observe(n);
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

  // ── Données affichées ──
  const numeros = c.numeros.filter(n => n.titre);
  const evenements = c.evenements.filter(e => e.nom);
  const galerie = c.galerie.map(g => ({ photo: lienWeb(g.photo), legende: g.legende })).filter(g => g.photo);
  const avis = c.avis.filter(a => a.citation && a.nom);
  const faq = c.faq.filter(f => f.question);
  const liens = c.liens.map(l => ({ nom: l.nom.trim(), url: lienWeb(l.url) })).filter(l => l.nom && l.url);
  const lecteur = lecteurVideo(c.lienVideo);
  const zone = c.zone.trim(); const mention = c.mention.trim(); const tel = c.telephone.trim(); const courriel = c.courriel.trim();
  const portrait = lienWeb(c.photoPortrait);

  const actifDe = (id: SectionMg) => { const x = c.sections.filter(s => s.id === id)[0]; return x ? x.actif : true; };
  const voir: Record<SectionMg, boolean> = {
    spectacle: actifDe('spectacle') && numeros.length > 0,
    carte: actifDe('carte'),
    apropos: actifDe('apropos') && (!!c.texteApropos || !!portrait),
    evenements: actifDe('evenements') && evenements.length > 0,
    galerie: actifDe('galerie') && galerie.length > 0,
    video: actifDe('video') && !!lecteur,
    avis: actifDe('avis') && avis.length > 0,
    reserver: actifDe('reserver'),
    faq: actifDe('faq') && faq.length > 0,
    contact: actifDe('contact') && (!!zone || !!tel || !!courriel || liens.length > 0),
  };
  const ordreIds = [...c.sections].sort((x, y) => x.ordre - y.ordre).map(x => x.id);
  const rangDe: Record<string, number> = {};
  ordreIds.forEach((id, i) => { rangDe[id] = i + 1; });
  const FONDS = {} as Record<SectionMg, string>;
  let k = 0;
  ordreIds.forEach(id => { if (voir[id]) { FONDS[id] = k % 2 === 0 ? fond : alt; k += 1; } else FONDS[id] = fond; });
  const menu: [string, string][] = ordreIds.filter(id => voir[id]).map(id => [id, c.nomsMenu[id]] as [string, string]);
  const PRIORITE = ['spectacle', 'apropos', 'galerie', 'avis', 'reserver', 'contact'];
  const navDesktop: [string, string][] = ([['accueil', c.navAccueil]] as [string, string][]).concat(menu.filter(([id]) => PRIORITE.indexOf(id) >= 0)).slice(0, 7);
  const allerReserver = () => aller(voir.reserver ? 'reserver' : voir.contact ? 'contact' : 'accueil');

  const [actif, setActif] = useState('accueil');
  const menuIds = menu.map(m => m[0]).join(',');
  useEffect(() => {
    const el = racine.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const o = new IntersectionObserver(es => { es.forEach(e => { if (e.isIntersecting) setActif(String((e.target as HTMLElement).getAttribute('data-ancre'))); }); }, { rootMargin: '-45% 0px -50% 0px' });
    Array.prototype.forEach.call(el.querySelectorAll('[data-ancre]'), (n: Element) => o.observe(n));
    return () => o.disconnect();
  }, [racine, menuIds]);

  // ── Projecteur qui suit la souris (ordinateur seulement, sans état React) ──
  const rafProj = useRef(0);
  const bougerProj = (e: React.PointerEvent<HTMLElement>) => {
    if (!avecProj) return;
    const el = e.currentTarget; const x = e.clientX; const y = e.clientY;
    if (rafProj.current) return;
    rafProj.current = requestAnimationFrame(() => {
      rafProj.current = 0;
      const b = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${x - b.left}px`);
      el.style.setProperty('--my', `${y - b.top}px`);
    });
  };
  useEffect(() => () => { if (rafProj.current) cancelAnimationFrame(rafProj.current); }, []);

  // ── Jeu « Choisis une carte » ──
  const [ordreCartes, setOrdreCartes] = useState<number[]>([0, 1, 2]);
  const [carteChoisie, setCarteChoisie] = useState<number>(-1);
  const choisirCarte = (i: number) => {
    if (carteChoisie >= 0) return;
    const m = [0, 1, 2];
    for (let j = 2; j > 0; j--) { const r = Math.floor(Math.random() * (j + 1)); const tmp = m[j]; m[j] = m[r]; m[r] = tmp; }
    setOrdreCartes(m); setCarteChoisie(i);
  };
  const rejouer = () => setCarteChoisie(-1);

  // ── Événement choisi (ajouté à la demande) ──
  const [evenementChoisi, setEvenementChoisi] = useState('');
  const choisirEvenement = (nom: string) => { setEvenementChoisi(nom); aller('reserver'); };

  const [videoLancee, setVideoLancee] = useState(false);
  const [faqOuverte, setFaqOuverte] = useState<number>(-1);

  const themeAddon = { primary: accent, primaryText: surAccent, bg: alt, cardBg: fond, border: rgba(txt, 0.3), text: txt, textDim: doux, fontTitre: TITRE, fontTexte: CORPS };

  const champsReservation = [
    { id: 'nom', type: 'text' as const, label: 'Votre nom', requis: true },
    { id: 'email', type: 'email' as const, label: 'Courriel', requis: true },
    { id: 'telephone', type: 'tel' as const, label: 'Téléphone' },
    ...(evenements.length ? [{ id: 'evenement', type: 'select' as const, label: 'Type d’événement', options: evenements.map(e => e.nom) }] : []),
    { id: 'date', type: 'text' as const, label: 'Date souhaitée (ex. 12 juin 2027)' },
    { id: 'lieu', type: 'text' as const, label: 'Lieu (ville)' },
    { id: 'invites', type: 'text' as const, label: 'Nombre d’invités (environ)' },
    ...(c.moments.length ? [{ id: 'moment', type: 'select' as const, label: 'Moment de la journée', options: c.moments }] : []),
    { id: 'message', type: 'textarea' as const, label: 'Votre message', requis: true, largeurPleine: true },
  ];
  const composerReservation = (form: Record<string, string>) => {
    const type = form.evenement || evenementChoisi;
    const l: string[] = [];
    if (type) l.push(`Événement : ${type}`);
    if (form.date) l.push(`Date : ${form.date}`);
    if (form.lieu) l.push(`Lieu : ${form.lieu}`);
    if (form.invites) l.push(`Invités : ${form.invites}`);
    if (form.moment) l.push(`Moment : ${form.moment}`);
    l.push('', form.message || '');
    return { sujet: `Réservation — ${type || 'Spectacle'}`.slice(0, 190), message: l.join('\n').slice(0, 4900) };
  };

  const secPad = mobile ? '56px 18px 50px' : '92px 40px 78px';
  const classeRacine = ['mg', fige ? 'mg-fige' : '', avecRev ? 'mg-avecrev' : ''].filter(Boolean).join(' ');
  const barre = c.barreMobile && mobile;
  const hauteurNav = mobile ? 60 : 70;

  const bouton = (type: 'plein' | 'creux' = 'plein'): React.CSSProperties => ({
    fontFamily: CORPS, fontWeight: 700, fontSize: '0.95rem', letterSpacing: 1.5, textTransform: 'uppercase', cursor: 'pointer', padding: mobile ? '15px 26px' : '16px 36px', borderRadius: 2,
    border: `2px solid ${accent}`, background: type === 'creux' ? 'transparent' : accent, color: type === 'creux' ? txt : surAccent,
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 10, textDecoration: 'none', lineHeight: 1.2,
  });

  const section = (id: SectionMg, largeurMax: number, enfants: React.ReactNode, extra?: React.HTMLAttributes<HTMLElement>) => (
    <section data-ancre={id} {...extra} style={{ background: FONDS[id], color: txt, padding: secPad, order: rangDe[id], position: 'relative' }}>
      <div style={{ maxWidth: largeurMax, margin: '0 auto', position: 'relative' }}>{enfants}</div>
    </section>
  );
  const titreSection = (t: string, intro: string) => (
    <div className="mg-rev" style={{ marginBottom: mobile ? 28 : 46, maxWidth: 760, marginLeft: 'auto', marginRight: 'auto', textAlign: 'center' }}>
      <h2 style={{ ...titreStyle, margin: 0, fontSize: `${(mobile ? 2.1 : 3.2) * police.echelle}rem`, lineHeight: 1.1, overflowWrap: 'anywhere' }}>{t}</h2>
      <span aria-hidden="true" style={{ display: 'block', width: 70, height: 3, background: accent, margin: '16px auto 0' }} />
      {intro && <p style={{ margin: '18px 0 0', fontSize: '1.02rem', lineHeight: 1.75, color: doux }}>{intro}</p>}
    </div>
  );
  const carte: React.CSSProperties = { background: carteFond, border: `1px solid ${bord}`, borderRadius: 4, minWidth: 0 };

  const nomsAffiches = c.nom.trim();
  const lienNav = ([id, nom]: [string, string]) => (
    <button key={id} type="button" onClick={() => aller(id)} aria-current={actif === id ? 'true' : undefined} className="mg-nav"
      style={{ background: 'transparent', border: 'none', borderBottom: `2px solid ${actif === id ? accent : 'transparent'}`, cursor: 'pointer', color: txt, fontFamily: CORPS, fontWeight: 500, fontSize: 13, letterSpacing: 1.5, textTransform: 'uppercase', padding: '10px 12px', whiteSpace: 'nowrap' }}>{nom}</button>
  );

  return (
    <div ref={racine} className={classeRacine}
      style={{ position: 'relative', fontFamily: CORPS, fontSize: 16, lineHeight: 1.6, color: txt, background: fond, overflowX: 'clip', overflowWrap: 'break-word', minHeight: isPreview ? 700 : '100vh' }}>
      <link rel="stylesheet" href={`https://fonts.googleapis.com/css2?family=${police.lien}&family=Montserrat:wght@400;500;700&display=swap`} />
      <style>{`
        .mg *, .mg *::before, .mg *::after { box-sizing: border-box; }
        .mg a { color: inherit; }
        .mg button:focus-visible, .mg a:focus-visible, .mg input:focus-visible { outline: 3px solid ${accent}; outline-offset: 3px; }
        .mg.mg-avecrev .mg-rev { opacity: 0; transform: translateY(16px); }
        .mg.mg-avecrev .mg-rev.mg-vu { opacity: 1; transform: none; transition: opacity .75s ease var(--d, 0s), transform .75s ease var(--d, 0s); }
        .mg .mg-bouton { transition: transform .2s, box-shadow .2s, background .2s; }
        .mg .mg-bouton:hover { transform: translateY(-2px); box-shadow: 0 8px 22px ${rgba(accent, 0.45)}; }
        .mg .mg-nav:hover { color: ${accent}; }
        .mg .mg-lien:hover { opacity: .75; }
        .mg .mg-entre { animation: mg-entre .4s ease both; }
        @keyframes mg-entre { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
        .mg .mg-vacille { animation: mg-vacille 2.4s ease-in-out infinite; }
        @keyframes mg-vacille { 0%,100% { transform: scale(1, 1) rotate(0deg); } 30% { transform: scale(.97, 1.04) rotate(-1.2deg); } 65% { transform: scale(1.02, .98) rotate(1deg); } }
        .mg .mg-indice { animation: mg-pulse 2.2s ease-in-out infinite; }
        @keyframes mg-pulse { 0%,100% { opacity: .55; } 50% { opacity: 1; } }
        .mg .mg-retourne { animation: mg-retourne .5s ease both; }
        @keyframes mg-retourne { from { transform: rotateY(90deg); } to { transform: rotateY(0deg); } }
        .mg .mg-photo { transition: transform .5s ease; }
        .mg .mg-photo:hover { transform: scale(1.04); }
        .mg .mg-faq-q { width: 100%; text-align: left; background: none; border: none; cursor: pointer; display: flex; justify-content: space-between; align-items: center; gap: 16px; padding: 18px 20px; font-family: ${CORPS}; font-weight: 700; font-size: 1.02rem; color: ${txt}; }
        .mg .mg-plus { flex-shrink: 0; width: 30px; height: 30px; background: ${accent}; color: ${surAccent}; display: inline-flex; align-items: center; justify-content: center; font-size: 20px; line-height: 1; transition: transform .3s; }
        .mg.mg-fige *, .mg.mg-fige *::before, .mg.mg-fige *::after { animation: none !important; transition: none !important; }
        .mg.mg-fige .mg-rev { opacity: 1 !important; transform: none !important; }
        @media (prefers-reduced-motion: reduce) {
          .mg *, .mg *::before, .mg *::after { animation: none !important; transition: none !important; }
          .mg .mg-rev { opacity: 1 !important; transform: none !important; }
        }
      `}</style>

      {/* ── MENU ── */}
      <nav aria-label="Menu principal" style={{ position: isPreview ? 'sticky' : 'fixed', top: 0, left: 0, right: 0, zIndex: 60, background: rgba(fond, 0.97), borderBottom: `2px solid ${accent}` }}>
        <div style={{ maxWidth: 1240, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, height: hauteurNav, padding: mobile ? '0 12px' : '0 24px' }}>
          <button type="button" onClick={() => aller('accueil')} aria-label={`${nomsAffiches} — accueil`} style={{ display: 'flex', alignItems: 'baseline', gap: 10, background: 'none', border: 'none', cursor: 'pointer', color: txt, padding: 0, minWidth: 0 }}>
            <span style={{ fontFamily: TITRE, fontWeight: police.poids === 300 ? 500 : police.poids, fontSize: mobile ? 17 : 21, textTransform: 'uppercase', letterSpacing: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: mobile ? 170 : 300 }}>{nomsAffiches}</span>
            {!mobile && c.surtitre && <span style={{ color: accent, fontSize: 12, letterSpacing: 2, textTransform: 'uppercase' }}>{c.surtitre}</span>}
          </button>
          {!navCompact && <div style={{ display: 'flex', gap: 2, alignItems: 'center' }}>{navDesktop.map(lienNav)}</div>}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button type="button" onClick={allerReserver} className="mg-bouton" style={{ ...bouton('plein'), padding: mobile ? '10px 14px' : '11px 22px', fontSize: mobile ? '0.78rem' : '0.82rem' }}>{c.libelleReserver}</button>
            {navCompact && (
              <button type="button" aria-label={menuOuvert ? 'Fermer le menu' : 'Ouvrir le menu'} aria-expanded={menuOuvert} onClick={() => setMenuOuvert(!menuOuvert)}
                style={{ width: 42, height: 42, border: `2px solid ${bord}`, background: 'transparent', color: txt, fontSize: 20, cursor: 'pointer' }}>{menuOuvert ? '✕' : '☰'}</button>
            )}
          </div>
        </div>
        {navCompact && menuOuvert && (
          <div className={fige ? undefined : 'mg-entre'} style={{ background: fond, borderTop: `1px solid ${bord}`, padding: '10px 14px 16px', display: 'grid', gap: 2 }}>
            {([['accueil', c.navAccueil]] as [string, string][]).concat(menu).map(([id, nom]) => (
              <button key={id} type="button" onClick={() => aller(id)} style={{ textAlign: 'left', background: actif === id ? rgba(accent, 0.2) : 'transparent', border: 'none', padding: '14px 14px', cursor: 'pointer', color: txt, fontFamily: CORPS, fontWeight: 700, fontSize: 15, letterSpacing: 1.5, textTransform: 'uppercase' }}>{nom}</button>
            ))}
          </div>
        )}
      </nav>
      <div style={{ height: hauteurNav }} aria-hidden="true" />

      {/* ── ACCUEIL : LA SCÈNE ET LA FLAMME ── */}
      <header data-ancre="accueil" style={{ position: 'relative', padding: mobile ? '34px 16px 50px' : '56px 40px 80px', background: `radial-gradient(ellipse 60% 65% at 50% 38%, ${rgba(accent, 0.28)} 0%, ${fond} 70%)`, textAlign: 'center', overflow: 'hidden' }}>
        <div style={{ maxWidth: 900, margin: '0 auto', position: 'relative' }}>
          <p style={{ margin: 0, color: accent, fontWeight: 700, fontSize: mobile ? '0.85rem' : '1rem', letterSpacing: 6, textTransform: 'uppercase' }}>{c.surtitre}</p>
          <div style={{ margin: mobile ? '14px 0 0' : '20px 0 0' }}>
            <Flamme allume={allumeEff} fige={flammeFigee} petit={mobile} video={c.videoFlamme} onToucher={() => setAllume(true)} libelle={`${c.indice} — allumer la flamme`} />
          </div>
          {!allumeEff && <p className={fige ? undefined : 'mg-indice'} style={{ margin: '8px 0 0', color: doux, fontSize: '0.85rem', letterSpacing: 3, textTransform: 'uppercase' }}>{c.indice}</p>}
          <div style={{ marginTop: allumeEff ? 14 : 22, opacity: allumeEff ? 1 : 0.28, transform: allumeEff || fige ? 'none' : 'translateY(10px)', transition: fige ? 'none' : 'opacity 1s ease, transform 1s ease' }}>
            <h1 style={{ ...titreStyle, margin: 0, fontSize: `${(mobile ? 2.6 : 4.6) * police.echelle}rem`, lineHeight: 1.05, overflowWrap: 'anywhere' }}>{c.nom}</h1>
            <p style={{ ...titreStyle, margin: '10px 0 0', color: accent, fontSize: `${(mobile ? 1.7 : 2.6) * police.echelle}rem`, lineHeight: 1.1, overflowWrap: 'anywhere' }}>{c.titre}</p>
            {c.texte && <p style={{ margin: '20px auto 0', maxWidth: 640, fontSize: mobile ? '1rem' : '1.1rem', lineHeight: 1.75, color: doux }}>{c.texte}</p>}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'center', marginTop: 28 }}>
            <button type="button" className="mg-bouton" style={bouton('plein')} onClick={allerReserver}>{c.boutonPrincipal}</button>
            {c.boutonSecondaire && <button type="button" className="mg-bouton" style={bouton('creux')} onClick={() => aller(voir.spectacle ? 'spectacle' : voir.apropos ? 'apropos' : 'accueil')}>{c.boutonSecondaire}</button>}
          </div>
        </div>
      </header>

      <div style={{ display: 'flex', flexDirection: 'column' }}>

      {/* ── LE SPECTACLE ── */}
      {voir.spectacle && section('spectacle', 1100, (
        <>
          {titreSection(c.titreSpectacle, c.texteSpectacle)}
          {avecProj && <div aria-hidden="true" style={{ position: 'absolute', inset: '-60px -40px', pointerEvents: 'none', background: `radial-gradient(circle 260px at var(--mx, 50%) var(--my, 30%), ${rgba(accent, 0.22)}, transparent 70%)` }} />}
          <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'repeat(auto-fit, minmax(280px, 1fr))', gap: mobile ? 14 : 22 }}>
            {numeros.map((n, i) => (
              <div key={i} className="mg-rev" style={{ ...carte, padding: '28px 24px', textAlign: 'center' }}>
                {n.emoji && <p aria-hidden="true" style={{ margin: 0, fontSize: '2.4rem', lineHeight: 1 }}>{n.emoji}</p>}
                <h3 style={{ ...titreStyle, margin: '14px 0 0', fontSize: '1.05rem', letterSpacing: 3, fontWeight: 500 }}>{n.titre}</h3>
                {n.texte && <p style={{ margin: '10px 0 0', color: doux, lineHeight: 1.7, fontSize: '0.95rem' }}>{n.texte}</p>}
              </div>
            ))}
          </div>
        </>
      ), {
        onPointerMove: bougerProj as any,
      })}

      {/* ── CHOISIS UNE CARTE ── */}
      {voir.carte && section('carte', 760, (
        <>
          {titreSection(c.titreCarte, c.texteCarte)}
          <div style={{ display: 'flex', justifyContent: 'center', gap: mobile ? 12 : 26 }}>
            {[0, 1, 2].map(i => {
              const choisie = carteChoisie === i;
              const face = c.facesCartes[ordreCartes[i]];
              const rouge = /[♥♦]/.test(face);
              return (
                <button key={i} type="button" onClick={() => choisirCarte(i)} disabled={carteChoisie >= 0} aria-label={choisie ? `Votre carte : ${face}` : `Carte ${i + 1}`}
                  style={{ width: mobile ? 92 : 150, height: mobile ? 132 : 214, padding: 0, border: choisie ? `3px solid ${accent}` : `2px solid ${bord}`, borderRadius: 10, cursor: carteChoisie >= 0 ? 'default' : 'pointer', opacity: carteChoisie >= 0 && !choisie ? 0.35 : 1, background: choisie ? '#fbf8f0' : `repeating-linear-gradient(45deg, ${rgba(accent, 0.55)} 0 8px, ${rgba(accent, 0.25)} 8px 16px)`, color: rouge ? '#c4122f' : '#14121a', fontFamily: "'Cinzel', Georgia, serif", fontWeight: 700, fontSize: mobile ? '1.8rem' : '2.8rem', boxShadow: choisie ? `0 0 28px ${rgba(accent, 0.6)}` : '0 6px 16px rgba(0,0,0,0.4)', transition: fige ? 'none' : 'opacity .4s' }}>
                  {choisie ? <span className={fige ? undefined : 'mg-retourne'} style={{ display: 'block' }}>{face}</span> : <span aria-hidden="true" style={{ color: rgba(txt, 0.5), fontSize: '1.4rem' }}>✦</span>}
                </button>
              );
            })}
          </div>
          {carteChoisie >= 0 && (
            <div className={fige ? undefined : 'mg-entre'} style={{ textAlign: 'center', marginTop: 28 }}>
              <p style={{ ...titreStyle, margin: 0, fontSize: `${1.5 * police.echelle}rem`, color: accent }}>{c.messageCarte}</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center', marginTop: 18 }}>
                <button type="button" className="mg-bouton" style={bouton('creux')} onClick={rejouer}>{c.boutonRejouer}</button>
                <button type="button" className="mg-bouton" style={bouton('plein')} onClick={allerReserver}>{c.boutonApresCarte}</button>
              </div>
            </div>
          )}
        </>
      ))}

      {/* ── À PROPOS ── */}
      {voir.apropos && section('apropos', 1100, (
        <>
          {titreSection(c.titreApropos, '')}
          <div style={{ display: 'grid', gridTemplateColumns: mobile || !portrait ? 'minmax(0, 1fr)' : 'minmax(0, 0.9fr) minmax(0, 1.1fr)', gap: mobile ? 24 : 50, alignItems: 'center' }}>
            {portrait && <img className="mg-rev" src={portrait} alt="" loading="lazy" decoding="async" style={{ width: '100%', height: mobile ? 340 : 520, objectFit: 'cover', display: 'block', border: `1px solid ${bord}` }} />}
            <div className="mg-rev">
              <p style={{ margin: 0, fontSize: '1.05rem', lineHeight: 1.9, color: doux, whiteSpace: 'pre-line' }}>{c.texteApropos}</p>
              {c.points.length > 0 && (
                <ul style={{ listStyle: 'none', margin: '22px 0 0', padding: 0, display: 'grid', gap: 10 }}>
                  {c.points.map((p, i) => <li key={i} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}><span aria-hidden="true" style={{ color: accent, fontWeight: 700 }}>✦</span><span>{p}</span></li>)}
                </ul>
              )}
            </div>
          </div>
        </>
      ))}

      {/* ── TYPES D'ÉVÉNEMENTS ── */}
      {voir.evenements && section('evenements', 1100, (
        <>
          {titreSection(c.titreEvenements, c.texteEvenements)}
          <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'repeat(auto-fit, minmax(230px, 1fr))', gap: mobile ? 12 : 20 }}>
            {evenements.map((e, i) => {
              const choisi = evenementChoisi === e.nom;
              return (
                <button key={i} type="button" className="mg-rev mg-bouton" onClick={() => choisirEvenement(e.nom)} aria-pressed={choisi}
                  style={{ ...carte, padding: '26px 20px', textAlign: 'center', cursor: 'pointer', color: txt, fontFamily: CORPS, borderColor: choisi ? accent : bord, background: choisi ? rgba(accent, 0.18) : carteFond }}>
                  {e.emoji && <span aria-hidden="true" style={{ display: 'block', fontSize: '2.2rem', lineHeight: 1 }}>{e.emoji}</span>}
                  <span style={{ display: 'block', ...titreStyle, fontSize: '1rem', letterSpacing: 2, margin: '12px 0 0', fontWeight: 500 }}>{e.nom}</span>
                  {e.texte && <span style={{ display: 'block', margin: '8px 0 0', color: doux, fontSize: '0.92rem', lineHeight: 1.6, fontWeight: 400 }}>{e.texte}</span>}
                </button>
              );
            })}
          </div>
        </>
      ))}

      {/* ── GALERIE ── */}
      {voir.galerie && section('galerie', 1200, (
        <>
          {titreSection(c.titreGalerie, c.texteGalerie)}
          <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'repeat(2, minmax(0, 1fr))' : 'repeat(3, minmax(0, 1fr))', gap: mobile ? 8 : 14 }}>
            {galerie.map((g, i) => (
              <figure key={i} className="mg-rev" style={{ margin: 0, overflow: 'hidden', aspectRatio: '4 / 5', background: rgba(txt, 0.06) }}>
                <img className="mg-photo" src={g.photo} alt={g.legende} loading="lazy" decoding="async" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
              </figure>
            ))}
          </div>
        </>
      ))}

      {/* ── VIDÉO ── */}
      {voir.video && lecteur && section('video', 900, (
        <>
          {titreSection(c.titreVideo, c.texteVideo)}
          <div className="mg-rev" style={{ position: 'relative', aspectRatio: '16 / 9', background: '#000', border: `1px solid ${bord}`, overflow: 'hidden' }}>
            {videoLancee
              ? <iframe src={lecteur.src} title={c.titreVideo} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen loading="lazy" referrerPolicy="strict-origin-when-cross-origin" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0 }} />
              : (
                <button type="button" onClick={() => setVideoLancee(true)} aria-label={c.boutonVideo}
                  style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', padding: 0, border: 'none', cursor: 'pointer', background: lecteur.poster ? `#000 url(${lecteur.poster}) center / cover no-repeat` : `linear-gradient(135deg, ${alt}, #000)`, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 12 }}>
                  <span aria-hidden="true" style={{ width: 78, height: 78, borderRadius: '50%', background: accent, color: surAccent, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 30, paddingLeft: 6 }}>▶</span>
                  <span style={{ fontFamily: CORPS, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', fontSize: '0.85rem', textShadow: '0 1px 6px #000' }}>{c.boutonVideo}</span>
                </button>
              )}
          </div>
        </>
      ))}

      {/* ── TÉMOIGNAGES ── */}
      {voir.avis && section('avis', 1100, (
        <>
          {titreSection(c.titreAvis, c.texteAvis)}
          <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'repeat(auto-fit, minmax(320px, 1fr))', gap: mobile ? 14 : 22 }}>
            {avis.map((a, i) => (
              <figure key={i} className="mg-rev" style={{ ...carte, margin: 0, padding: mobile ? '24px 20px' : '30px 28px', borderLeft: `4px solid ${accent}` }}>
                <blockquote style={{ margin: 0, fontSize: '1.05rem', lineHeight: 1.8, fontStyle: 'italic' }}>« {a.citation} »</blockquote>
                <figcaption style={{ marginTop: 14, color: doux, fontWeight: 700, fontSize: '0.92rem' }}><strong style={{ color: txt }}>{a.nom}</strong>{a.detail ? ` — ${a.detail}` : ''}</figcaption>
              </figure>
            ))}
          </div>
        </>
      ))}

      {/* ── RÉSERVER ── */}
      {voir.reserver && section('reserver', 820, (
        <>
          {titreSection(c.titreReserver, c.texteReserver)}
          {evenementChoisi && (
            <p className="mg-rev" style={{ textAlign: 'center', margin: '0 0 16px', color: doux }}>
              Événement choisi : <strong style={{ color: accent }}>{evenementChoisi}</strong>{' '}
              <button type="button" onClick={() => setEvenementChoisi('')} style={{ background: 'none', border: 'none', color: txt, textDecoration: 'underline', cursor: 'pointer', fontFamily: CORPS, fontSize: 'inherit' }}>changer</button>
            </p>
          )}
          <div className="mg-rev" style={{ ...carte, padding: mobile ? '20px 12px' : '32px 30px', background: fond }}>
            <AddonContactVitrine
              isMobile={mobile}
              theme={{ ...themeAddon, taille: 'grand' }}
              data={{
                titre: '',
                champs: champsReservation,
                boutonTexte: c.boutonReserver,
                messageSuccesTitre: c.succesTitre,
                messageSuccesTexte: c.succesTexte,
                messageSuccesEmoji: '🎩',
                endpoint: '/api/vitrines-contact',
                vendeurId: vendeurId || 0,
                templateId: 'vitrine-magicien',
                composerMessage: composerReservation,
              }}
            />
          </div>
        </>
      ))}

      {/* ── FAQ ── */}
      {voir.faq && section('faq', 820, (
        <>
          {titreSection(c.titreFaq, c.texteFaq)}
          <div className="mg-rev" style={{ display: 'grid', gap: 10 }}>
            {faq.map((f, i) => {
              const ouverte = faqOuverte === i;
              return (
                <div key={i} style={carte}>
                  <button type="button" className="mg-faq-q" aria-expanded={ouverte} aria-controls={`mg-faq-${i}`} onClick={() => setFaqOuverte(ouverte ? -1 : i)}>
                    <span>{f.question}</span><span className="mg-plus" aria-hidden="true" style={{ transform: ouverte ? 'rotate(135deg)' : 'none' }}>+</span>
                  </button>
                  {ouverte && f.reponse && <p id={`mg-faq-${i}`} className={fige ? undefined : 'mg-entre'} style={{ margin: 0, padding: '0 20px 20px', lineHeight: 1.75, color: doux }}>{f.reponse}</p>}
                </div>
              );
            })}
          </div>
        </>
      ))}

      {/* ── CONTACT ── */}
      {voir.contact && section('contact', 800, (
        <>
          {titreSection(c.titreContact, c.texteContact)}
          <div className="mg-rev" style={{ ...carte, padding: mobile ? '24px 20px' : '34px 36px', display: 'grid', gap: 14, textAlign: 'center' }}>
            {zone && <p style={{ margin: 0, lineHeight: 1.6 }}>📍 {zone}</p>}
            {tel && <p style={{ margin: 0, fontWeight: 700, fontSize: '1.15rem' }}>📞 <a href={lienTel(tel)} className="mg-lien">{tel}</a></p>}
            {courriel && <p style={{ margin: 0, overflowWrap: 'anywhere' }}>✉️ <a href={`mailto:${courriel}`} className="mg-lien">{courriel}</a></p>}
            {liens.length > 0 && (
              <p style={{ margin: 0, display: 'flex', flexWrap: 'wrap', gap: '6px 18px', justifyContent: 'center' }}>
                {liens.map((l, i) => <a key={i} href={l.url} target="_blank" rel="noopener noreferrer" className="mg-lien" style={{ color: accent, fontWeight: 700 }}>{l.nom} ↗</a>)}
              </p>
            )}
          </div>
        </>
      ))}

      </div>

      {/* ── RÉSERVATION ET ABONNEMENT (add-ons) ── */}
      <AddonsReservationVitrine siteId={siteId} reservationActive={reservationActive} abonnementActif={abonnementActif}
        idReservation="mg-reserver" idAbonnement="mg-abonnements" theme={themeAddon} />

      {/* ── PUB SPONSOR (add-on) ── */}
      {pubActive && !!vendeurId && (
        <div style={{ background: fond, padding: '10px 16px 34px' }}>
          <div style={{ maxWidth: 1100, margin: '0 auto', ...carte, padding: 16 }}>
            <AddonPubSponsor theme={themeAddon} data={{ siteId: vendeurId, gestionnaireId: vendeurId, pubActive, categorieSite: 'general', titreLabel: 'Nos partenaires' }} />
          </div>
        </div>
      )}

      {/* ── PIED DE PAGE ── */}
      <footer style={{ background: '#000', color: rgba('#ffffff', 0.85), borderTop: `2px solid ${accent}`, padding: mobile ? `44px 18px ${barre ? 100 : 36}px` : '58px 40px 48px' }}>
        <div style={{ maxWidth: 1120, margin: '0 auto' }}>
          {!!vendeurId && (
            <div style={{ maxWidth: 900, margin: '0 0 30px' }}>
              <BoutiqueInfolettre gestionnaireId={vendeurId} couleur={accent}
                theme={{ titre: '#ffffff', doux: rgba('#ffffff', 0.7), bord: rgba('#ffffff', 0.3), champFond: rgba('#ffffff', 0.08), champBord: rgba('#ffffff', 0.35), champTexte: '#ffffff', boutonTexte: surAccent }} />
            </div>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'minmax(0, 1.2fr) minmax(0, 1fr) minmax(0, 1fr)', gap: mobile ? 22 : 40, alignItems: 'start' }}>
            <div>
              <p style={{ margin: 0, fontFamily: TITRE, fontWeight: police.poids === 300 ? 500 : police.poids, fontSize: mobile ? 20 : 24, textTransform: 'uppercase', letterSpacing: 2, color: '#fff' }}>{nomsAffiches}</p>
              <p style={{ margin: '6px 0 0', color: accent, fontSize: 12, letterSpacing: 3, textTransform: 'uppercase' }}>{c.surtitre}</p>
              <div style={{ marginTop: 10, fontSize: '0.92rem', lineHeight: 1.7 }}>
                {zone && <p style={{ margin: 0 }}>{zone}</p>}
                {tel && <p style={{ margin: 0 }}><a href={lienTel(tel)} className="mg-lien">{tel}</a></p>}
                {courriel && <p style={{ margin: 0, overflowWrap: 'anywhere' }}><a href={`mailto:${courriel}`} className="mg-lien">{courriel}</a></p>}
              </div>
            </div>
            {liens.length > 0 && (
              <div>
                <p style={{ margin: '0 0 10px', fontWeight: 700, fontSize: '0.8rem', letterSpacing: 3, textTransform: 'uppercase', color: accent }}>{c.libelleSuivre}</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {liens.map((l, i) => <a key={i} href={l.url} target="_blank" rel="noopener noreferrer" className="mg-lien" style={{ textDecoration: 'none' }}>{l.nom} ↗</a>)}
                </div>
              </div>
            )}
            <div style={{ fontSize: '0.88rem', lineHeight: 1.6 }}>
              <p style={{ margin: 0 }}>© {new Date().getFullYear()} {c.nom}{c.piedDePage ? ` — ${c.piedDePage}` : ''}</p>
              {mention && <p style={{ margin: '6px 0 0', overflowWrap: 'anywhere' }}>{mention}</p>}
              {c.fxBoutonCalme && (
                <p style={{ margin: '12px 0 0' }}>
                  <button type="button" onClick={changerCalme} aria-pressed={calme} style={{ background: 'none', border: `1px solid ${rgba('#ffffff', 0.4)}`, borderRadius: 99, color: '#fff', padding: '7px 14px', fontFamily: CORPS, fontSize: 13, cursor: 'pointer' }}>
                    ⚙ {c.libelleEffets} : {calme ? 'calmes' : 'actifs'}
                  </button>
                </p>
              )}
              {!cacherBadge && <p style={{ margin: '10px 0 0', fontSize: '0.85rem', opacity: 0.75 }}>Propulsé par <strong>e-Vend Studio</strong></p>}
            </div>
          </div>
        </div>
      </footer>

      {/* ── BARRE RÉSERVER / APPELER (téléphone) ── */}
      {barre && (
        <div style={{ position: isPreview ? 'sticky' : 'fixed', bottom: 0, left: 0, right: 0, height: 0, zIndex: 70 }}>
          <div style={{ position: 'absolute', left: 10, right: 10, bottom: 10, display: 'flex', gap: 8 }}>
            <button type="button" onClick={allerReserver}
              style={{ flex: 1, height: 56, background: accent, color: surAccent, border: `2px solid ${txt}`, fontFamily: CORPS, fontWeight: 700, fontSize: 16, letterSpacing: 2, textTransform: 'uppercase', cursor: 'pointer', boxShadow: '0 8px 20px rgba(0,0,0,0.5)' }}>{c.libelleReserver}</button>
            {tel && <a href={lienTel(tel)} aria-label={`${c.libelleAppeler} ${tel}`} style={{ width: 70, height: 56, background: fond, color: txt, border: `2px solid ${accent}`, display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none', fontSize: 24, boxShadow: '0 8px 20px rgba(0,0,0,0.5)' }}>📞</a>}
          </div>
        </div>
      )}
    </div>
  );
}