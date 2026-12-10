// CHEMIN : src/templates/TemplateFriperie.tsx
// e-Vend Studio — Template « Friperie » (vitrine-friperie) — style « Tringle et étiquettes » (tomate, denim, crème, kraft)
// Pour une friperie, une boutique de vêtements de seconde main, un organisme qui redonne des vêtements ou un magasin de dépannage vestimentaire.
// C'est une VITRINE : aucun panier, aucun paiement. Le visiteur regarde les pièces et écrit pour les demander.
// Effets : tringle à cintres qui se balancent, pièces qui se retournent comme une étiquette, couture en pointillés, ciseaux de découpe,
// bannière géante qui défile, boucle de la seconde vie qui se dessine, compte à rebours de vente, compteurs d'impact.
// Aucun prix, taille, chiffre, nom d'organisme, règle ni donnée légale n'est inventé : tout est écrit par le gestionnaire.
// Le contenu est enregistré dans config.friperie du site.
// Les demandes arrivent dans la MESSAGERIE du tableau de bord (aucun courriel envoyé au nom de la plateforme).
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

export type PoliceFriperie = 'montserrat' | 'bebas' | 'abril';
export type SectionFr = 'arrivages' | 'vente' | 'impact' | 'boucle' | 'partenaires' | 'don' | 'mots' | 'faq' | 'contact';

export interface PieceFr { nom: string; categorie: string; taille: string; etat: string; epoque: string; prix: string; note: string; photo: string; }
export interface PastilleFr { valeur: string; nom: string; }
export interface CompteurFr { valeur: string; nom: string; texte: string; }
export interface EtapeFr { titre: string; texte: string; }
export interface PartenaireFr { nom: string; texte: string; photo: string; url: string; }
export interface MotFr { texte: string; nom: string; }
export interface FaqFr { question: string; reponse: string; }
export interface LienFr { nom: string; url: string; }

export interface ConfigFriperie {
  nom: string;
  surtitre: string;
  titre: string;
  texte: string;
  boutonPrincipal: string;
  boutonSecondaire: string;
  banniere: string;
  bandeau: string;
  photoAccueil: string;
  etiquetteMot: string;

  titreArrivages: string;
  texteArrivages: string;
  boutonPiece: string;
  indiceRetourner: string;
  pieces: PieceFr[];

  titreVente: string;
  texteVente: string;
  venteFin: string;
  venteFinie: string;
  boutonVente: string;
  pastilles: PastilleFr[];

  bandeauCause: string;

  titreImpact: string;
  texteImpact: string;
  compteurs: CompteurFr[];

  titreBoucle: string;
  texteBoucle: string;
  etapes: EtapeFr[];
  photoBoucle: string;

  titrePartenaires: string;
  textePartenaires: string;
  partenaires: PartenaireFr[];

  titreDon: string;
  texteDon: string;
  accepte: string;
  refuse: string;
  donHoraires: string;
  boutonDon: string;

  titreMots: string;
  texteMots: string;
  mots: MotFr[];

  titreFaq: string;
  texteFaq: string;
  faq: FaqFr[];

  titreContact: string;
  texteContact: string;
  boutonContact: string;
  succesTitre: string;
  succesTexte: string;
  sujets: string[];
  horaires: string;
  zone: string;

  whatsapp: string;
  messageWhatsapp: string;
  adresse: string;
  telephone: string;
  courriel: string;
  liens: LienFr[];
  mention: string;

  // Effets (tout est réglable)
  animations: boolean;
  fxCintres: boolean;
  fxBandeau: boolean;
  fxBoucle: boolean;
  fxCompteur: boolean;
  fxInclinaison: boolean;
  fxApparition: boolean;
  fxBoutonCalme: boolean;
  fxCalmeDefaut: boolean;

  police: PoliceFriperie;
  couleurTomate: string;
  couleurDenim: string;
  couleurCreme: string;
  couleurKraft: string;
  couleurEncre: string;

  sections: Record<SectionFr, boolean>;
  piedDePage: string;
}

export const POLICES_FRIPERIE: Record<PoliceFriperie, { nom: string; famille: string; lien: string; echelle: number; poids: number; espace: number }> = {
  montserrat: { nom: 'Montserrat (large et solide)', famille: "'Montserrat', 'Segoe UI', system-ui, sans-serif", lien: 'Montserrat:wght@700;800;900', echelle: 0.9, poids: 900, espace: 0.06 },
  bebas: { nom: 'Bebas Neue (affiche étroite)', famille: "'Bebas Neue', 'Impact', 'Segoe UI', sans-serif", lien: 'Bebas+Neue', echelle: 1.28, poids: 400, espace: 0.05 },
  abril: { nom: 'Abril Fatface (élégante)', famille: "'Abril Fatface', 'Georgia', serif", lien: 'Abril+Fatface', echelle: 1.0, poids: 400, espace: 0.02 },
};

export const SECTIONS_FRIPERIE: [SectionFr, string][] = [
  ['arrivages', 'Arrivages (tringle)'], ['vente', 'Vente en cours'], ['impact', 'Notre impact'], ['boucle', 'La seconde vie'], ['partenaires', 'Partenaires communautaires'],
  ['don', 'Donner des vêtements'], ['mots', 'Mur de remerciements'], ['faq', 'Questions fréquentes'], ['contact', 'Contact et horaires'],
];

export const CONFIG_FRIPERIE_DEFAUT: ConfigFriperie = {
  nom: 'Seconde Vie',
  surtitre: 'Friperie et communauté',
  titre: 'Des vêtements qui ont encore des histoires',
  texte: 'Des pièces choisies, des trouvailles uniques et une mission : donner une seconde vie aux vêtements et redonner à la communauté.',
  boutonPrincipal: 'Voir les arrivages',
  boutonSecondaire: 'Nous écrire',
  banniere: 'Nouveaux arrivages\nTrésors uniques\nSeconde vie',
  bandeau: 'Trésors uniques\nSeconde vie\nDonne et redonne\nMode durable',
  // Photos d'exemple libres de droits (Pexels, usage commercial permis) : à remplacer par les vôtres
  photoAccueil: pex(16390585, 900),
  etiquetteMot: 'Donne',

  titreArrivages: 'Les arrivages',
  texteArrivages: 'Touchez une pièce pour la retourner et lire son étiquette. Pièces d’exemple : remplacez-les par les vôtres.',
  boutonPiece: 'Je suis intéressé(e)',
  indiceRetourner: 'Touchez une pièce pour la retourner',
  pieces: [
    { nom: 'Veste en jean', categorie: 'Vestes', taille: 'M', etat: 'Très bon état', epoque: '', prix: '', note: 'Une classique qui va avec tout.', photo: pex(11096066, 700) },
    { nom: 'Blouson en cuir', categorie: 'Vestes', taille: 'L', etat: 'Bon état', epoque: '', prix: '', note: '', photo: pex(7679455, 700) },
    { nom: 'Robe colorée', categorie: 'Robes', taille: 'S', etat: 'Comme neuve', epoque: '', prix: '', note: '', photo: pex(36200256, 700) },
    { nom: 'Chemise à motifs', categorie: 'Hauts', taille: 'M', etat: 'Très bon état', epoque: '', prix: '', note: '', photo: pex(3768005, 700) },
    { nom: 'Pièces vintage', categorie: 'Hauts', taille: '', etat: '', epoque: '', prix: '', note: 'Une sélection de pièces d’époque.', photo: pex(30922973, 700) },
    { nom: 'Jeans et chemises', categorie: 'Pantalons', taille: '', etat: '', epoque: '', prix: '', note: '', photo: pex(16729459, 700) },
  ],

  titreVente: 'Grande vente',
  texteVente: 'Une sélection de pièces à petit prix, pour une durée limitée.',
  venteFin: '',
  venteFinie: 'Cette vente est terminée. Revenez bientôt !',
  boutonVente: 'Voir la sélection',
  pastilles: [{ valeur: 'Promo', nom: 'sur une sélection' }, { valeur: 'Unique', nom: 'chaque pièce l’est' }],

  bandeauCause: '',

  titreImpact: 'Notre impact',
  texteImpact: 'Ce que votre friperie fait pour la communauté.',
  compteurs: [],

  titreBoucle: 'La seconde vie d’un vêtement',
  texteBoucle: 'Chaque pièce fait un tour complet avant de retrouver quelqu’un qui l’aimera.',
  etapes: [
    { titre: 'Donnée', texte: 'Un vêtement dont on n’a plus besoin nous est confié.' },
    { titre: 'Triée', texte: 'On le regarde, on le nettoie et on le prépare.' },
    { titre: 'Proposée', texte: 'Il rejoint la tringle, avec son étiquette.' },
    { titre: 'Redonnée', texte: 'Il trouve une nouvelle personne, et la boucle recommence.' },
  ],
  photoBoucle: pex(31826316, 900),

  titrePartenaires: 'Nos partenaires communautaires',
  textePartenaires: 'Les organismes avec lesquels nous travaillons.',
  partenaires: [],

  titreDon: 'Donner des vêtements',
  texteDon: 'Vous avez des vêtements en bon état dont vous n’avez plus besoin ? Écrivez-nous pour savoir comment les déposer.',
  accepte: '',
  refuse: '',
  donHoraires: '',
  boutonDon: 'Je veux faire un don',

  titreMots: 'Mur de remerciements',
  texteMots: 'Des mots de la communauté.',
  mots: [],

  titreFaq: 'Questions fréquentes',
  texteFaq: 'Questions d’exemple : adaptez-les à votre friperie.',
  faq: [
    { question: 'Comment voir une pièce en vrai ?', reponse: 'Écrivez-nous en cliquant sur « Je suis intéressé(e) » et on vous répond.' },
    { question: 'Les pièces du site sont-elles encore disponibles ?', reponse: 'Les pièces sont uniques. Écrivez-nous pour confirmer la disponibilité.' },
    { question: 'Comment donner des vêtements ?', reponse: 'Écrivez-nous avec le bouton de la section « Donner des vêtements », on vous explique comment faire.' },
  ],

  titreContact: 'Écrivez-nous',
  texteContact: 'Une question, une pièce qui vous plaît ou un don à proposer ? On vous répond.',
  boutonContact: 'Envoyer le message',
  succesTitre: 'Message reçu !',
  succesTexte: 'Merci ! On vous répond très bientôt.',
  sujets: ['Question sur une pièce', 'Don de vêtements', 'Partenariat', 'Autre sujet'],
  horaires: '',
  zone: '',

  whatsapp: '',
  messageWhatsapp: 'Bonjour ! J’aimerais avoir des informations.',
  adresse: '',
  telephone: '',
  courriel: '',
  liens: [],
  mention: '',

  animations: true,
  fxCintres: true,
  fxBandeau: true,
  fxBoucle: true,
  fxCompteur: true,
  fxInclinaison: true,
  fxApparition: true,
  fxBoutonCalme: true,
  fxCalmeDefaut: false,

  police: 'montserrat',
  couleurTomate: '#e2492f',
  couleurDenim: '#2f5b8a',
  couleurCreme: '#f6ecd9',
  couleurKraft: '#c9a574',
  couleurEncre: '#231a14',

  sections: { arrivages: true, vente: true, impact: true, boucle: true, partenaires: true, don: true, mots: true, faq: true, contact: true },
  piedDePage: '',
};

const COULEURS: (keyof ConfigFriperie)[] = ['couleurTomate', 'couleurDenim', 'couleurCreme', 'couleurKraft', 'couleurEncre'];
const estCouleur = (v: any) => typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v);
const texte = (v: any, d: string) => (typeof v === 'string' ? v : d);
const liste = (v: any): any[] => (Array.isArray(v) ? v.filter(x => x && typeof x === 'object') : []);
const vrai = (v: any, d: boolean) => (typeof v === 'boolean' ? v : d);
const listeTextes = (v: any, max: number, long: number) => (Array.isArray(v) ? v : []).filter((x: any) => typeof x === 'string' && x.trim()).slice(0, max).map((x: string) => x.slice(0, long));

export function completerFriperie(c: any): ConfigFriperie {
  const d = CONFIG_FRIPERIE_DEFAUT;
  const r = completer(d, c) as any;
  const s: any = { ...r };
  COULEURS.forEach(k => { if (!estCouleur(r[k])) s[k] = (d as any)[k]; });
  if (!(r.police in POLICES_FRIPERIE)) s.police = d.police;
  (['animations', 'fxCintres', 'fxBandeau', 'fxBoucle', 'fxCompteur', 'fxInclinaison', 'fxApparition', 'fxBoutonCalme', 'fxCalmeDefaut'] as (keyof ConfigFriperie)[])
    .forEach(k => { s[k] = vrai(r[k], (d as any)[k]); });
  s.banniere = texte(r.banniere, d.banniere).slice(0, 300);
  s.bandeau = texte(r.bandeau, d.bandeau).slice(0, 400);
  s.etiquetteMot = texte(r.etiquetteMot, d.etiquetteMot).slice(0, 16);
  s.bandeauCause = texte(r.bandeauCause, '').slice(0, 200);
  s.venteFin = /^\d{4}-\d{2}-\d{2}$/.test(texte(r.venteFin, '')) ? r.venteFin : '';
  s.accepte = texte(r.accepte, '').slice(0, 600);
  s.refuse = texte(r.refuse, '').slice(0, 600);
  s.donHoraires = texte(r.donHoraires, '').slice(0, 400);
  s.horaires = texte(r.horaires, '').slice(0, 400);
  s.zone = texte(r.zone, '').slice(0, 200);
  s.mention = texte(r.mention, '').slice(0, 200);
  s.whatsapp = texte(r.whatsapp, '').slice(0, 200);
  s.messageWhatsapp = texte(r.messageWhatsapp, d.messageWhatsapp).slice(0, 200);
  s.pieces = liste(r.pieces).slice(0, 24).map(x => ({ nom: texte(x.nom, '').slice(0, 60), categorie: texte(x.categorie, '').slice(0, 24), taille: texte(x.taille, '').slice(0, 16), etat: texte(x.etat, '').slice(0, 40), epoque: texte(x.epoque, '').slice(0, 30), prix: texte(x.prix, '').slice(0, 30), note: texte(x.note, '').slice(0, 140), photo: texte(x.photo, '') }));
  s.pastilles = liste(r.pastilles).slice(0, 4).map(x => ({ valeur: texte(x.valeur, '').slice(0, 14), nom: texte(x.nom, '').slice(0, 30) }));
  s.compteurs = liste(r.compteurs).slice(0, 4).map(x => ({ valeur: texte(x.valeur, '').slice(0, 14), nom: texte(x.nom, '').slice(0, 40), texte: texte(x.texte, '').slice(0, 100) }));
  s.etapes = liste(r.etapes).slice(0, 6).map(x => ({ titre: texte(x.titre, '').slice(0, 40), texte: texte(x.texte, '').slice(0, 160) }));
  s.partenaires = liste(r.partenaires).slice(0, 8).map(x => ({ nom: texte(x.nom, '').slice(0, 60), texte: texte(x.texte, '').slice(0, 200), photo: texte(x.photo, ''), url: texte(x.url, '') }));
  s.mots = liste(r.mots).slice(0, 9).map(x => ({ texte: texte(x.texte, '').slice(0, 260), nom: texte(x.nom, '').slice(0, 50) }));
  s.faq = liste(r.faq).slice(0, 12).map(x => ({ question: texte(x.question, ''), reponse: texte(x.reponse, '') }));
  s.liens = liste(r.liens).slice(0, 8).map(x => ({ nom: texte(x.nom, ''), url: texte(x.url, '') }));
  s.sujets = listeTextes(r.sujets, 8, 50);
  return s as ConfigFriperie;
}

// ─── OUTILS ────────────────────────────────────────────────────────────

const CORPS = "'Nunito', 'Segoe UI', system-ui, -apple-system, Roboto, Helvetica, Arial, sans-serif";
const MAIN = "'Caveat', 'Segoe Print', 'Bradley Hand', cursive";
const lienTel = (t: string) => `tel:${t.replace(/[^\d+]/g, '')}`;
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
const urlCss = (u: string) => `url("${u.replace(/["\\\n\r]/g, encodeURIComponent)}")`;

// Nombre qui monte jusqu'à sa valeur quand il devient visible (si la valeur n'est pas un simple nombre, elle reste fixe)
function Compte({ valeur, actif }: { valeur: string; actif: boolean }) {
  const m = valeur.match(/^(\D*?)(\d{1,3}(?:[  ]\d{3})+|\d+)(\D*)$/);
  const cible = m ? parseInt(m[2].replace(/\D/g, ''), 10) : 0;
  const [n, setN] = useState(actif && m ? 0 : cible);
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!m) return undefined;
    if (!actif || typeof IntersectionObserver === 'undefined') { setN(cible); return undefined; }
    setN(0);
    let raf = 0; let fini = false;
    const lancer = () => {
      if (fini) return; fini = true;
      const debut = performance.now(); const duree = 1600;
      const pas = (t: number) => {
        const p = Math.min(1, (t - debut) / duree);
        setN(Math.round(cible * (1 - Math.pow(1 - p, 3))));
        if (p < 1) raf = window.requestAnimationFrame(pas);
      };
      raf = window.requestAnimationFrame(pas);
    };
    const o = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { lancer(); o.disconnect(); } }, { threshold: 0.3 });
    if (ref.current) o.observe(ref.current);
    return () => { o.disconnect(); if (raf) window.cancelAnimationFrame(raf); };
  }, [valeur, actif]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!m) return <span ref={ref}>{valeur}</span>;
  return <span ref={ref}>{m[1]}{String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')}{m[3]}</span>;
}

// Cintre dessiné : le crochet s'accroche à la tringle
function Cintre({ couleur }: { couleur: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 84 46" width="84" height="46" style={{ display: 'block', margin: '0 auto', overflow: 'visible' }}>
      <path d="M42 24 V17 C42 6 56 5 56 13 C56 18 50 19 49 22" fill="none" stroke={couleur} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M42 24 L7 41 Q4 43 8 43 H76 Q80 43 77 41 Z" fill="none" stroke={couleur} strokeWidth="3.4" strokeLinejoin="round" />
    </svg>
  );
}

// ─── COMPOSANT ──────────────────────────────────────────────────────────

interface Props extends PropsReservationVitrine {
  config?: Partial<ConfigFriperie>;
  vendeurId?: number;
  pubActive?: boolean;
  isPreview?: boolean;
}

export default function TemplateFriperie({ config: partiel, vendeurId, pubActive, isPreview, siteId, reservationActive, abonnementActif }: Props) {
  const c = completerFriperie(partiel);
  const { racine, largeur } = useLargeur();
  const mobile = largeur < 760;
  const navCompact = largeur < 1020;
  const hautLarge = largeur >= 1020;
  const rechercheNav = largeur >= 1120;
  const cacherBadge = useCacherBadge(vendeurId);
  const [menuOuvert, setMenuOuvert] = useState(false);

  const police = POLICES_FRIPERIE[c.police];
  const TITRE = police.famille;
  const px = (n: number) => Math.round(n * police.echelle);
  const tomate = c.couleurTomate; const denim = c.couleurDenim; const creme = c.couleurCreme; const kraft = c.couleurKraft; const encre = c.couleurEncre;
  const kraftPale = melange(kraft, '#ffffff', 0.55);
  const tomatePale = melange(tomate, '#ffffff', 0.82);
  const denimPale = melange(denim, '#ffffff', 0.86);
  const doux = rgba(encre, 0.78);
  const bord = rgba(encre, 0.16);
  const surTomate = texteSur(tomate);
  const surDenim = texteSur(denim);
  const surEncre = texteSur(encre);
  const surKraft = texteSur(kraft);
  const titreStyle: React.CSSProperties = { fontFamily: TITRE, fontWeight: police.poids, textTransform: 'uppercase', letterSpacing: `${police.espace}em` };

  const [choixCalme, setChoixCalme] = useState<boolean | null>(null);
  useEffect(() => {
    if (isPreview) return;
    try {
      const v = window.localStorage.getItem('fr-calme');
      if (v === '1') setChoixCalme(true); else if (v === '0') setChoixCalme(false);
    } catch (e) { /* stockage indisponible */ }
  }, [isPreview]);
  const calme = choixCalme === null ? c.fxCalmeDefaut : choixCalme;
  const changerCalme = () => {
    const suite = !calme; setChoixCalme(suite);
    if (!isPreview) { try { window.localStorage.setItem('fr-calme', suite ? '1' : '0'); } catch (e) { /* ignoré */ } }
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
    const nouveaux: HTMLElement[] = Array.prototype.slice.call(el.querySelectorAll('.fr-rev:not([data-obs])'));
    const direct = !avecRev || typeof IntersectionObserver === 'undefined';
    if (!direct && !obs.current) {
      obs.current = new IntersectionObserver(entrees => {
        entrees.forEach(e => { if (e.isIntersecting) { (e.target as HTMLElement).classList.add('fr-vu'); if (obs.current) obs.current.unobserve(e.target); } });
      }, { threshold: 0.1 });
    }
    nouveaux.forEach(n => {
      n.setAttribute('data-obs', '1');
      const parent = n.parentElement;
      const rang = parent ? Array.prototype.indexOf.call(parent.children, n) : 0;
      n.style.setProperty('--d', `${Math.min(rang, 8) * 0.07}s`);
      if (direct) n.classList.add('fr-vu'); else if (obs.current) obs.current.observe(n);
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

  // ── Photo qui s'incline avec la souris ──
  const accueil = useRef<HTMLElement>(null);
  useEffect(() => {
    const h = accueil.current;
    if (!h || fige || !c.fxInclinaison) return;
    let raf = 0;
    const bouger = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        const r = h.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5; const y = (e.clientY - r.top) / r.height - 0.5;
        h.style.setProperty('--rx', String((-y * 5).toFixed(2))); h.style.setProperty('--ry', String((x * 7).toFixed(2)));
      });
    };
    h.addEventListener('pointermove', bouger);
    return () => { h.removeEventListener('pointermove', bouger); if (raf) window.cancelAnimationFrame(raf); };
  }, [fige, c.fxInclinaison]);

  // ── Données affichées ──
  const pieces = c.pieces.map((p, i) => ({ ...p, i })).filter(p => p.nom);
  const categories = pieces.map(p => p.categorie.trim()).filter((v, i, a) => v && a.indexOf(v) === i);
  const tailles = pieces.map(p => p.taille.trim()).filter((v, i, a) => v && a.indexOf(v) === i);
  const etapes = c.etapes.filter(e => e.titre);
  const compteurs = c.compteurs.filter(x => x.valeur);
  const partenaires = c.partenaires.filter(p => p.nom);
  const mots = c.mots.filter(m => m.texte);
  const faq = c.faq.filter(f => f.question);
  const pastilles = c.pastilles.filter(p => p.valeur);
  const banniere = lignes(c.banniere, 6, 36);
  const bandeau = lignes(c.bandeau, 8, 36);
  const horaires = lignes(c.horaires, 8, 60);
  const donHoraires = lignes(c.donHoraires, 6, 60);
  const accepte = lignes(c.accepte, 8, 80);
  const refuse = lignes(c.refuse, 8, 80);
  const liens = c.liens.map(l => ({ nom: l.nom.trim(), url: lienWeb(l.url) })).filter(l => l.nom && l.url);
  const adresse = c.adresse.trim();
  const zone = c.zone.trim();
  const mention = c.mention.trim();

  const voir: Record<SectionFr, boolean> = {
    arrivages: c.sections.arrivages && pieces.length > 0,
    vente: c.sections.vente,
    impact: c.sections.impact && compteurs.length > 0,
    boucle: c.sections.boucle && etapes.length > 0,
    partenaires: c.sections.partenaires && partenaires.length > 0,
    don: c.sections.don,
    mots: c.sections.mots && mots.length > 0,
    faq: c.sections.faq && faq.length > 0,
    contact: c.sections.contact,
  };
  const ORDRE: [SectionFr, string][] = [
    ['arrivages', 'Arrivages'], ['vente', 'Vente'], ['impact', 'Impact'], ['boucle', 'Seconde vie'], ['partenaires', 'Partenaires'], ['don', 'Donner'], ['mots', 'Merci'], ['faq', 'FAQ'], ['contact', 'Contact'],
  ];
  const PRIORITE = ['arrivages', 'vente', 'boucle', 'don', 'contact'];
  const menu = ORDRE.filter(([id]) => voir[id]);
  const navDesktop: [string, string][] = ([['accueil', 'Accueil']] as [string, string][]).concat(menu.filter(([id]) => PRIORITE.indexOf(id) >= 0)).slice(0, 5);
  const allerPieces = () => aller(voir.arrivages ? 'arrivages' : voir.contact ? 'contact' : 'accueil');

  const [actif, setActif] = useState('accueil');
  const menuIds = menu.map(m => m[0]).join(',');
  useEffect(() => {
    const el = racine.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const o = new IntersectionObserver(es => { es.forEach(e => { if (e.isIntersecting) setActif(String((e.target as HTMLElement).getAttribute('data-ancre'))); }); }, { rootMargin: '-45% 0px -50% 0px' });
    Array.prototype.forEach.call(el.querySelectorAll('[data-ancre]'), (n: Element) => o.observe(n));
    return () => o.disconnect();
  }, [racine, menuIds]);

  const themeAddon = { primary: encre, primaryText: surEncre, bg: '#ffffff', cardBg: creme, border: rgba(encre, 0.28), text: encre, textDim: doux, fontTitre: TITRE, fontTexte: CORPS };

  // ── Filtres et recherche des pièces ──
  const [filtre, setFiltre] = useState('');
  const [filtreTaille, setFiltreTaille] = useState('');
  const [recherche, setRecherche] = useState('');
  const requete = recherche.trim().toLowerCase();
  const piecesVues = pieces.filter(p => (!filtre || p.categorie.trim() === filtre) && (!filtreTaille || p.taille.trim() === filtreTaille)
    && (!requete || `${p.nom} ${p.categorie} ${p.taille} ${p.note} ${p.etat} ${p.epoque}`.toLowerCase().indexOf(requete) >= 0));
  const chercher = (v: string) => { setRecherche(v.slice(0, 40)); if (v.trim() && voir.arrivages) aller('arrivages'); };

  // ── Pièces retournées et intérêt du visiteur ──
  const [retournees, setRetournees] = useState<Record<number, boolean>>({});
  const [pieceChoisie, setPieceChoisie] = useState('');
  const [intention, setIntention] = useState<'' | 'don'>('');
  const interesse = (p: { nom: string; taille: string }) => {
    setPieceChoisie(p.taille.trim() ? `${p.nom} (taille ${p.taille.trim()})` : p.nom);
    setIntention('');
    aller('contact');
  };
  const faireDon = () => { setIntention('don'); setPieceChoisie(''); aller('contact'); };

  // ── Compte à rebours de la vente ──
  const fin = c.venteFin ? new Date(Number(c.venteFin.slice(0, 4)), Number(c.venteFin.slice(5, 7)) - 1, Number(c.venteFin.slice(8, 10)), 23, 59, 59).getTime() : 0;
  const [maintenant, setMaintenant] = useState(0);
  useEffect(() => {
    if (!fin) return undefined;
    setMaintenant(Date.now());
    const t = window.setInterval(() => setMaintenant(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, [fin]);
  const reste = fin && maintenant ? Math.max(0, fin - maintenant) : 0;
  const venteTerminee = !!fin && !!maintenant && reste <= 0;
  const cases = [
    { v: Math.floor(reste / 86400000), n: 'jours' }, { v: Math.floor(reste / 3600000) % 24, n: 'heures' },
    { v: Math.floor(reste / 60000) % 60, n: 'minutes' }, { v: Math.floor(reste / 1000) % 60, n: 'secondes' },
  ];

  const champsContact = [
    { id: 'nom', type: 'text' as const, label: 'Votre nom', requis: true },
    { id: 'email', type: 'email' as const, label: 'Courriel', requis: true },
    { id: 'telephone', type: 'tel' as const, label: 'Téléphone' },
    ...(c.sujets.length ? [{ id: 'sujet', type: 'select' as const, label: 'Sujet', options: c.sujets }] : []),
    { id: 'message', type: 'textarea' as const, label: 'Votre message', requis: true, largeurPleine: true },
  ];
  const composerContact = (form: Record<string, string>) => {
    const l: string[] = [];
    if (pieceChoisie) l.push(`Pièce demandée : ${pieceChoisie}`);
    if (intention === 'don') l.push('Motif : Don de vêtements');
    if (form.sujet) l.push(`Sujet : ${form.sujet}`);
    l.push('', form.message || '');
    const titreSujet = pieceChoisie ? `Pièce : ${pieceChoisie}` : intention === 'don' ? 'Don de vêtements' : (form.sujet || 'Message');
    return { sujet: `Friperie — ${titreSujet}`.slice(0, 190), message: l.join('\n').slice(0, 4900) };
  };

  // ── WhatsApp ──
  const wa = c.whatsapp.trim();
  const waChiffres = wa.replace(/\D/g, '');
  const lienWhatsapp = !wa ? '' : (/^[+\d\s().-]+$/.test(wa) && waChiffres.length >= 8 && waChiffres.length <= 15)
    ? `https://wa.me/${waChiffres}${c.messageWhatsapp ? `?text=${encodeURIComponent(c.messageWhatsapp)}` : ''}`
    : lienWeb(wa);

  const [faqOuverte, setFaqOuverte] = useState<number>(-1);
  const secPad = mobile ? '78px 16px 60px' : '112px 40px 88px';
  const classeRacine = ['fr', fige ? 'fr-fige' : '', avecRev ? 'fr-avecrev' : ''].filter(Boolean).join(' ');
  const nombreAnime = c.fxCompteur && !fige;

  const bouton = (creux = false): React.CSSProperties => ({
    fontFamily: TITRE, fontWeight: police.poids === 400 ? 400 : 800, textTransform: 'uppercase', letterSpacing: '0.05em', fontSize: px(mobile ? 14 : 15), cursor: 'pointer', padding: mobile ? '13px 24px' : '15px 30px', borderRadius: 99,
    border: creux ? `2.5px solid ${denim}` : `2.5px solid ${tomate}`, background: creux ? 'transparent' : tomate, color: creux ? denim : surTomate,
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 10, textDecoration: 'none', lineHeight: 1.15,
  });
  const puce = (actifP: boolean): React.CSSProperties => ({
    fontFamily: CORPS, fontWeight: 800, fontSize: 14, padding: '8px 16px', cursor: 'pointer', borderRadius: 99, border: `2px solid ${denim}`,
    background: actifP ? denim : 'transparent', color: actifP ? surDenim : denim, textAlign: 'left',
  });
  const ciseaux = (clair: boolean) => (
    <div aria-hidden="true" style={{ position: 'absolute', top: 14, left: 0, right: 0, height: 0, borderTop: `3px dashed ${clair ? rgba('#ffffff', 0.7) : rgba(encre, 0.45)}`, zIndex: 2 }}>
      <span style={{ position: 'absolute', left: mobile ? 14 : 34, top: -17, fontSize: 24, lineHeight: 1, background: 'transparent', color: clair ? '#ffffff' : encre, transform: 'scaleX(-1)' }}>✂</span>
    </div>
  );
  const section = (id: SectionFr, fond: string, clair: boolean, largeurMax: number, enfants: React.ReactNode) => (
    <section data-ancre={id} style={{ position: 'relative', background: fond, color: clair ? '#ffffff' : encre, padding: secPad }}>
      {ciseaux(clair)}
      <div style={{ position: 'relative', zIndex: 1, maxWidth: largeurMax, margin: '0 auto' }}>{enfants}</div>
    </section>
  );
  const titreSection = (surtitre: string, t: string, intro: string, clair = false) => (
    <div className="fr-rev" style={{ marginBottom: mobile ? 32 : 50, maxWidth: 780, marginLeft: 'auto', marginRight: 'auto', textAlign: 'center' }}>
      <p style={{ margin: 0, display: 'inline-block', fontFamily: MAIN, fontWeight: 700, fontSize: px(mobile ? 24 : 28), color: clair ? kraftPale : tomate, transform: 'rotate(-3deg)' }}>— {surtitre} —</p>
      <h2 style={{ ...titreStyle, margin: '8px 0 0', fontSize: px(mobile ? 32 : 52), lineHeight: 1.05, overflowWrap: 'anywhere' }}>{t}</h2>
      {intro && <p style={{ margin: '16px 0 0', fontSize: mobile ? 16 : 18, lineHeight: 1.7, color: clair ? rgba('#ffffff', 0.88) : doux }}>{intro}</p>}
    </div>
  );

  const logo = (
    <span aria-hidden="true" style={{ width: mobile ? 38 : 44, height: mobile ? 38 : 44, borderRadius: '50%', background: tomate, color: surTomate, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, ...titreStyle, letterSpacing: 0, fontSize: mobile ? 18 : 21 }}>
      {(c.nom.trim().charAt(0) || 'S').toUpperCase()}
    </span>
  );
  const champRecherche = (largeurChamp: number | string) => (
    <label style={{ position: 'relative', display: 'block', width: largeurChamp }}>
      <span className="fr-sr">Rechercher une pièce</span>
      <span aria-hidden="true" style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', fontSize: 14 }}>🔍</span>
      <input type="search" value={recherche} onChange={e => chercher(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && voir.arrivages) { e.preventDefault(); aller('arrivages'); } }} placeholder="Chercher une pièce" maxLength={40}
        style={{ width: '100%', height: 38, borderRadius: 99, border: `2px solid ${denim}`, background: '#ffffff', color: encre, fontFamily: CORPS, fontWeight: 700, fontSize: 14, padding: '0 12px 0 34px', outline: 'none' }} />
    </label>
  );
  const lienNav = ([id, nom]: [string, string]) => (
    <button key={id} type="button" onClick={() => aller(id)} aria-current={actif === id ? 'true' : undefined} className="fr-nav"
      style={{ background: 'transparent', border: 'none', borderBottom: `3px solid ${actif === id ? tomate : 'transparent'}`, borderRadius: 0, cursor: 'pointer', color: encre, fontFamily: CORPS, fontWeight: 800, fontSize: 15, padding: '8px 12px', whiteSpace: 'nowrap' }}>{nom}</button>
  );

  const tailleTitre = px(Math.round(Math.max(26, Math.min(52, Math.min(largeur, 1300) * (mobile ? 0.075 : 0.036)))));
  const hautPhoto = hautLarge ? 520 : mobile ? 360 : 460;

  const marquee = (lignesM: string[], fond: string, couleur: string, taille: number, sep: string, clef: string) => (
    <div aria-hidden="true" style={{ background: fond, overflow: 'hidden', position: 'relative' }}>
      <div className={c.fxBandeau ? 'fr-marq' : 'fr-marq fr-marq-fixe'} style={{ padding: mobile ? '12px 0' : '16px 0', color: couleur, ...titreStyle, fontSize: taille }}>
        {[0, 1].map(copie => (
          <div key={`${clef}${copie}`} className={copie ? 'fr-copie' : undefined} style={{ display: 'flex', flexShrink: 0 }}>
            {lignesM.concat(lignesM).map((t, i) => <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: mobile ? 18 : 34, paddingRight: mobile ? 18 : 34, whiteSpace: 'nowrap' }}>{t}<span style={{ fontFamily: CORPS }}>{sep}</span></span>)}
          </div>
        ))}
      </div>
    </div>
  );

  const colonneSociale = (
    <div style={{ background: denim, color: surDenim, borderRadius: hautLarge ? 0 : 12, height: '100%', display: 'flex', flexDirection: hautLarge ? 'column' : 'row', alignItems: 'center', justifyContent: hautLarge ? 'space-between' : 'center', gap: 14, padding: hautLarge ? '22px 0' : '14px 16px', minHeight: hautLarge ? 0 : 56 }}>
      <div style={{ display: 'flex', flexDirection: hautLarge ? 'column' : 'row', gap: 10, alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center' }}>
        {liens.slice(0, 4).map((l, i) => (
          <a key={i} href={l.url} target="_blank" rel="noopener noreferrer" aria-label={l.nom} title={l.nom} className="fr-lien"
            style={{ width: 38, height: 38, borderRadius: '50%', background: creme, color: encre, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none', fontWeight: 800, fontSize: 15 }}>{l.nom.charAt(0).toUpperCase()}</a>
        ))}
        {liens.length === 0 && c.courriel.trim() && <a href={`mailto:${c.courriel.trim()}`} aria-label="Courriel" className="fr-lien" style={{ width: 38, height: 38, borderRadius: '50%', background: creme, color: encre, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none', fontSize: 17 }}>✉</a>}
      </div>
      {hautLarge && banniere[0] && <span aria-hidden="true" style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)', ...titreStyle, fontSize: px(18), color: creme, opacity: 0.9, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxHeight: 300 }}>{banniere[0]}</span>}
      <span aria-hidden="true" style={{ color: tomate, fontSize: 28, lineHeight: 1, fontWeight: 800 }}>✱</span>
    </div>
  );

  // Une pièce de la tringle
  const cartePiece = (p: typeof pieces[number], rang: number) => {
    const ouverte = !!retournees[p.i];
    const lignesEtiquette: [string, string][] = [['Taille', p.taille], ['État', p.etat], ['Époque', p.epoque], ['Prix', p.prix]];
    const remplies = lignesEtiquette.filter(x => x[1].trim());
    const bascule = () => setRetournees(r => ({ ...r, [p.i]: !r[p.i] }));
    return (
      <div key={p.i} className="fr-rev" style={{ position: 'relative', padding: '0 14px 30px', minWidth: 0 }}>
        <div aria-hidden="true" style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 8, background: encre, borderRadius: 4, zIndex: 0 }} />
        <div className="fr-swing" style={{ ['--sd' as any]: `${(rang % 5) * -0.9}s`, position: 'relative', zIndex: 1, paddingTop: 2 } as React.CSSProperties}>
          <Cintre couleur={encre} />
          <div style={{ perspective: 1100, marginTop: -2 }}>
            <div className="fr-retourne" style={{ position: 'relative', height: mobile ? 392 : 372, transformStyle: 'preserve-3d', transform: ouverte ? 'rotateY(180deg)' : 'none' }}>
              <button type="button" onClick={bascule} aria-pressed={ouverte} aria-label={`${p.nom} : retourner la pièce pour lire l’étiquette`}
                style={{ position: 'absolute', inset: 0, width: '100%', backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden', visibility: ouverte ? 'hidden' : 'visible', transition: 'visibility 0s', background: '#ffffff', border: `2px solid ${encre}`, borderRadius: 12, padding: 8, cursor: 'pointer', textAlign: 'left', fontFamily: CORPS, color: encre, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                <span style={{ display: 'block', position: 'relative', flex: 1, borderRadius: 7, overflow: 'hidden', background: kraftPale }}>
                  {p.photo
                    ? <span style={{ position: 'absolute', inset: 0, backgroundImage: urlCss(p.photo), backgroundSize: 'cover', backgroundPosition: 'center' }} />
                    : <span aria-hidden="true" style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64 }}>👕</span>}
                  {p.prix.trim() && <span style={{ position: 'absolute', right: 8, top: 8, background: tomate, color: surTomate, fontWeight: 800, fontSize: 14, padding: '4px 10px', borderRadius: 6, transform: 'rotate(4deg)' }}>{p.prix}</span>}
                  <span aria-hidden="true" style={{ position: 'absolute', right: 8, bottom: 8, background: 'rgba(255,255,255,.92)', borderRadius: 99, width: 34, height: 34, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 17 }}>↻</span>
                </span>
                <span style={{ display: 'block', padding: '10px 4px 4px' }}>
                  <span style={{ display: 'block', ...titreStyle, fontSize: px(17), lineHeight: 1.1, overflowWrap: 'anywhere' }}>{p.nom}</span>
                  {p.categorie && <span style={{ display: 'block', marginTop: 4, fontSize: 13.5, fontWeight: 700, color: doux }}>{p.categorie}</span>}
                </span>
              </button>
              <div aria-hidden={!ouverte}
                style={{ position: 'absolute', inset: 0, backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden', transform: 'rotateY(180deg)', visibility: ouverte ? 'visible' : 'hidden', background: kraft, color: surKraft, border: `2px solid ${encre}`, borderRadius: 12, padding: '30px 18px 16px', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                <span aria-hidden="true" style={{ position: 'absolute', left: '50%', top: 10, transform: 'translateX(-50%)', width: 14, height: 14, borderRadius: '50%', background: creme, border: `2px solid ${encre}` }} />
                <p style={{ margin: 0, ...titreStyle, fontSize: px(18), lineHeight: 1.1, overflowWrap: 'anywhere', color: encre }}>{p.nom}</p>
                <dl style={{ margin: '10px 0 0', display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '3px 10px', fontSize: 14.5, color: encre }}>
                  {remplies.map(([k, v]) => (<React.Fragment key={k}><dt style={{ fontWeight: 800 }}>{k}</dt><dd style={{ margin: 0, overflowWrap: 'anywhere' }}>{v}</dd></React.Fragment>))}
                </dl>
                {p.note && <p style={{ margin: '10px 0 0', fontFamily: MAIN, fontWeight: 700, fontSize: 21, lineHeight: 1.15, color: encre }}>{p.note}</p>}
                <div style={{ marginTop: 'auto', display: 'grid', gap: 8 }}>
                  {voir.contact && <button type="button" tabIndex={ouverte ? 0 : -1} className="fr-bouton" onClick={() => interesse(p)} style={{ ...bouton(), padding: '10px 14px', fontSize: px(13) }}>{c.boutonPiece}</button>}
                  <button type="button" tabIndex={ouverte ? 0 : -1} onClick={bascule} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: encre, fontFamily: CORPS, fontWeight: 800, fontSize: 13.5, textDecoration: 'underline' }}>↻ Retourner</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div ref={racine} className={classeRacine}
      style={{ position: 'relative', fontFamily: CORPS, color: encre, background: creme, overflowX: 'clip', overflowWrap: 'break-word', minHeight: isPreview ? 700 : '100vh' } as React.CSSProperties}>
      <link rel="stylesheet" href={`https://fonts.googleapis.com/css2?family=${police.lien}&family=Nunito:wght@400;600;700;800&family=Caveat:wght@700&display=swap`} />
      <style>{`
        .fr *, .fr *::before, .fr *::after { box-sizing: border-box; }
        .fr a { color: inherit; }
        .fr .fr-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
        .fr button:focus-visible, .fr a:focus-visible, .fr input:focus-visible { outline: 3px solid ${denim}; outline-offset: 3px; }
        .fr.fr-avecrev .fr-rev { opacity: 0; transform: translateY(26px); }
        .fr.fr-avecrev .fr-rev.fr-vu { opacity: 1; transform: none; transition: opacity .8s ease var(--d, 0s), transform .9s cubic-bezier(.2,.8,.2,1) var(--d, 0s); }
        .fr .fr-bouton { transition: transform .2s cubic-bezier(.3,1.6,.5,1), box-shadow .2s; }
        .fr .fr-bouton:hover { transform: translateY(-3px); box-shadow: 0 10px 22px ${rgba(encre, 0.24)}; }
        .fr .fr-bouton:active { transform: translateY(1px); }
        .fr .fr-nav:hover { border-bottom-color: ${kraft} !important; }
        .fr .fr-lien:hover { opacity: .7; }
        .fr .fr-photo { transform: perspective(1000px) rotateX(calc(var(--rx, 0) * 1deg)) rotateY(calc(var(--ry, 0) * 1deg)); transition: transform .35s ease-out; }
        .fr .fr-swing { transform-origin: 50% 0; animation: fr-bal 5.6s ease-in-out infinite; animation-delay: var(--sd, 0s); }
        .fr .fr-swing:hover, .fr .fr-swing:focus-within { animation-play-state: paused; }
        @keyframes fr-bal { 0%, 100% { transform: rotate(-1.7deg); } 50% { transform: rotate(1.7deg); } }
        .fr .fr-etiq { transform-origin: 50% 0; animation: fr-bal-e 4.2s ease-in-out infinite; }
        @keyframes fr-bal-e { 0%, 100% { transform: rotate(-5deg); } 50% { transform: rotate(4deg); } }
        .fr .fr-coeur { display: inline-block; animation: fr-bat 1.6s ease-in-out infinite; }
        @keyframes fr-bat { 0%, 100% { transform: scale(1); } 15% { transform: scale(1.3); } 30% { transform: scale(1); } 45% { transform: scale(1.18); } }
        .fr .fr-retourne { transition: transform .7s cubic-bezier(.3,1.2,.4,1); }
        .fr .fr-trace { stroke-dasharray: 1; stroke-dashoffset: 0; }
        .fr.fr-avecrev .fr-rev:not(.fr-vu) .fr-trace { stroke-dashoffset: 1; }
        .fr.fr-avecrev .fr-rev.fr-vu .fr-trace { transition: stroke-dashoffset 2.4s ease .3s; }
        .fr .fr-tourne { transform-origin: 150px 150px; animation: fr-tour 40s linear infinite; }
        @keyframes fr-tour { to { transform: rotate(360deg); } }
        .fr .fr-marq { display: flex; width: max-content; animation: fr-defile 38s linear infinite; }
        .fr .fr-marq.fr-marq-fixe { animation: none; width: auto; flex-wrap: wrap; justify-content: center; }
        .fr .fr-marq.fr-marq-fixe .fr-copie { display: none; }
        @keyframes fr-defile { to { transform: translateX(-50%); } }
        .fr .fr-entre { animation: fr-entre .4s ease both; }
        @keyframes fr-entre { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
        .fr .fr-carte { transition: transform .3s cubic-bezier(.3,1.5,.5,1), box-shadow .3s; }
        .fr .fr-carte:hover { transform: translateY(-5px); box-shadow: 0 16px 30px ${rgba(encre, 0.18)}; }
        .fr .fr-faq-q { width: 100%; text-align: left; background: none; border: none; cursor: pointer; display: flex; justify-content: space-between; align-items: center; gap: 16px; padding: 18px 20px; font-family: ${TITRE}; font-weight: ${police.poids === 400 ? 400 : 800}; text-transform: uppercase; letter-spacing: .03em; color: ${encre}; font-size: ${px(mobile ? 15 : 17)}px; }
        .fr .fr-plus { transition: transform .25s; flex-shrink: 0; width: 32px; height: 32px; border-radius: 50%; background: ${tomate}; color: ${surTomate}; display: inline-flex; align-items: center; justify-content: center; font-weight: 800; font-size: 20px; line-height: 1; font-family: ${CORPS}; }
        .fr.fr-fige *, .fr.fr-fige *::before, .fr.fr-fige *::after { animation: none !important; }
        .fr.fr-fige .fr-photo, .fr.fr-fige .fr-carte, .fr.fr-fige .fr-retourne, .fr.fr-fige .fr-bouton { transition: none !important; }
        .fr.fr-fige .fr-rev { opacity: 1 !important; transform: none !important; }
        .fr.fr-fige .fr-trace { stroke-dashoffset: 0 !important; transition: none !important; }
        .fr.fr-fige .fr-marq { width: auto; flex-wrap: wrap; justify-content: center; }
        .fr.fr-fige .fr-marq .fr-copie { display: none; }
        @media (prefers-reduced-motion: reduce) {
          .fr *, .fr *::before, .fr *::after { animation: none !important; transition: none !important; }
          .fr .fr-rev { opacity: 1 !important; transform: none !important; }
          .fr .fr-trace { stroke-dashoffset: 0 !important; }
          .fr .fr-marq { width: auto; flex-wrap: wrap; justify-content: center; }
          .fr .fr-marq .fr-copie { display: none; }
        }
      `}</style>

      {/* ── MENU (barre cousue) ── */}
      <nav aria-label="Menu principal" style={{ position: isPreview ? 'sticky' : 'fixed', top: 0, left: 0, right: 0, zIndex: 60, padding: mobile ? '8px 10px 0' : '12px 20px 0', pointerEvents: 'none' }}>
        <div style={{ pointerEvents: 'auto', maxWidth: 1240, margin: '0 auto', background: kraftPale, borderRadius: 10, border: `2px solid ${encre}`, boxShadow: `0 8px 22px ${rgba(encre, 0.18)}`, outline: `2px dashed ${rgba(denim, 0.55)}`, outlineOffset: -7 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, minHeight: mobile ? 58 : 66, padding: mobile ? '0 14px' : '0 22px' }}>
            <button type="button" onClick={() => { setMenuOuvert(false); racine.current?.scrollIntoView({ behavior: fige ? 'auto' : 'smooth', block: 'start' }); }}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: encre, padding: 0, display: 'flex', alignItems: 'center', gap: 12, minWidth: 0, textAlign: 'left' }}>
              {logo}
              <span style={{ ...titreStyle, fontSize: px(mobile ? 17 : 21), whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{c.nom}</span>
            </button>
            {!navCompact && <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>{navDesktop.map(lienNav)}</div>}
            {!navCompact && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                {rechercheNav && voir.arrivages && champRecherche(210)}
                {voir.contact && c.boutonSecondaire && <button type="button" className="fr-bouton" onClick={() => aller('contact')} style={{ ...bouton(true), padding: '9px 20px', fontSize: px(13) }}>{c.boutonSecondaire}</button>}
              </div>
            )}
            {navCompact && (
              <button type="button" aria-label={menuOuvert ? 'Fermer le menu' : 'Ouvrir le menu'} aria-expanded={menuOuvert} onClick={() => setMenuOuvert(o => !o)}
                style={{ background: 'transparent', border: 'none', width: 46, height: 42, cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 5, flexShrink: 0 }}>
                {[0, 1, 2].map(i => <span key={i} style={{ display: 'block', width: 26, height: 3, background: encre, borderRadius: 2 }} />)}
              </button>
            )}
          </div>
          {navCompact && menuOuvert && (
            <div style={{ borderTop: `2px dashed ${bord}`, padding: '10px 16px 18px', display: 'flex', flexDirection: 'column', maxHeight: '72vh', overflowY: 'auto' }}>
              {voir.arrivages && <div style={{ margin: '4px 0 8px' }}>{champRecherche('100%')}</div>}
              {([['accueil', 'Accueil']] as [string, string][]).concat(menu).map(([id, nom]) => (
                <button key={id} type="button" onClick={() => aller(id)}
                  style={{ textAlign: 'left', background: 'none', border: 'none', borderBottom: `1px solid ${bord}`, cursor: 'pointer', color: encre, fontFamily: CORPS, fontWeight: 800, fontSize: 16.5, padding: '14px 4px' }}>{actif === id ? '🧵 ' : ''}{nom}</button>
              ))}
              {c.boutonPrincipal && <button type="button" className="fr-bouton" onClick={() => { setMenuOuvert(false); allerPieces(); }} style={{ ...bouton(), marginTop: 16 }}>{c.boutonPrincipal}</button>}
            </div>
          )}
        </div>
      </nav>
      {!isPreview && <div style={{ height: mobile ? 66 : 78, background: creme }} />}

      {/* ── ACCUEIL ── */}
      <header ref={accueil} data-ancre="accueil" style={{ position: 'relative', background: creme, marginTop: isPreview ? -66 : 0, paddingTop: isPreview ? (mobile ? 66 : 78) : 0 } as React.CSSProperties}>
        {banniere.length > 0 && marquee(banniere, tomate, surTomate, px(mobile ? 34 : 64), '✱', 'b')}
        <div style={{ maxWidth: 1240, margin: '0 auto', padding: mobile ? '18px 12px 26px' : '30px 24px 40px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: hautLarge ? 'minmax(0, 1.05fr) minmax(0, 1fr) 74px' : 'minmax(0, 1fr)', gap: hautLarge ? 0 : 18, border: hautLarge ? `3px solid ${encre}` : 'none', borderRadius: hautLarge ? 14 : 0, overflow: hautLarge ? 'hidden' : 'visible', background: kraftPale }}>
            {/* texte */}
            <div style={{ minWidth: 0, padding: mobile ? '26px 20px' : hautLarge ? '46px 44px' : '34px 30px', background: kraftPale, borderRadius: hautLarge ? 0 : 14, border: hautLarge ? 'none' : `2px solid ${encre}`, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 20, order: hautLarge ? 0 : 1, outline: hautLarge ? 'none' : `2px dashed ${rgba(denim, 0.5)}`, outlineOffset: -8 }}>
              <p style={{ margin: 0, fontFamily: MAIN, fontWeight: 700, fontSize: px(mobile ? 24 : 28), color: tomate, transform: 'rotate(-2deg)', transformOrigin: 'left' }}>{c.surtitre}</p>
              <h1 style={{ ...titreStyle, margin: 0, fontSize: tailleTitre, lineHeight: 1.06, overflowWrap: 'anywhere' }}>{c.titre}</h1>
              {c.texte && <p style={{ margin: 0, fontSize: mobile ? 16 : 17.5, lineHeight: 1.7, color: doux, maxWidth: 520 }}>{c.texte}</p>}
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
                {c.boutonPrincipal && <button type="button" className="fr-bouton" style={bouton()} onClick={allerPieces}>{c.boutonPrincipal}</button>}
                {c.boutonSecondaire && voir.contact && <button type="button" className="fr-bouton" style={bouton(true)} onClick={() => aller('contact')}>{c.boutonSecondaire}</button>}
              </div>
              {c.fxBoutonCalme && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <button type="button" onClick={changerCalme} role="switch" aria-checked={!calme} aria-label="Effets visuels"
                    style={{ position: 'relative', width: 54, height: 30, borderRadius: 99, border: `2.5px solid ${encre}`, background: calme ? '#ffffff' : tomate, cursor: 'pointer', padding: 0, flexShrink: 0 }}>
                    <span aria-hidden="true" style={{ position: 'absolute', top: 2.5, left: calme ? 3 : 25, width: 20, height: 20, borderRadius: '50%', background: encre, transition: 'left .2s' }} />
                  </button>
                  <span style={{ fontSize: 13.5, fontWeight: 700, opacity: 0.75 }}>Effets {calme ? 'calmes' : 'actifs'}</span>
                </div>
              )}
            </div>
            {/* photo avec étiquette suspendue */}
            <div style={{ minWidth: 0, position: 'relative', order: hautLarge ? 0 : 0, borderLeft: hautLarge ? `3px solid ${encre}` : 'none', borderRight: hautLarge ? `3px solid ${encre}` : 'none' }}>
              <div className="fr-photo" style={{ position: 'relative', height: hautPhoto, borderRadius: hautLarge ? 0 : 14, overflow: hautLarge ? 'hidden' : 'visible', border: hautLarge ? 'none' : `2px solid ${encre}` }}>
                <div style={{ position: 'absolute', inset: 0, background: kraft, borderRadius: hautLarge ? 0 : 12, overflow: 'hidden' }}>
                  {c.photoAccueil
                    ? <img src={c.photoAccueil} alt="" loading="eager" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                    : <span aria-hidden="true" style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110 }}>👗</span>}
                </div>
                {c.etiquetteMot.trim() && (
                  <div className="fr-etiq" aria-hidden="true" style={{ position: 'absolute', right: mobile ? 16 : 28, top: -2, zIndex: 3, width: mobile ? 104 : 124 }}>
                    <svg viewBox="0 0 10 52" width="10" height="52" style={{ display: 'block', margin: '0 auto' }}><path d="M5 0 V52" stroke={encre} strokeWidth="2.2" fill="none" /></svg>
                    <div style={{ marginTop: -4, background: creme, border: `2.5px solid ${encre}`, borderRadius: '6px 6px 10px 10px', padding: '16px 8px 12px', textAlign: 'center', clipPath: 'polygon(0 14%, 14% 0, 86% 0, 100% 14%, 100% 100%, 0 100%)', position: 'relative' }}>
                      <span style={{ position: 'absolute', left: '50%', top: 7, transform: 'translateX(-50%)', width: 11, height: 11, borderRadius: '50%', background: kraft, border: `2px solid ${encre}` }} />
                      <span style={{ display: 'block', marginTop: 10, fontFamily: MAIN, fontWeight: 700, fontSize: mobile ? 30 : 36, lineHeight: 1, color: tomate }}>{c.etiquetteMot}</span>
                      <span className="fr-coeur" style={{ display: 'inline-block', marginTop: 2, color: tomate, fontSize: 22 }}>♥</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
            {/* colonne sociale */}
            <div style={{ order: 2, minWidth: 0 }}>{colonneSociale}</div>
          </div>
        </div>
        {bandeau.length > 0 && marquee(bandeau, kraft, surKraft, px(mobile ? 16 : 20), '✦', 'c')}
      </header>

      {/* ── ARRIVAGES (tringle) ── */}
      {voir.arrivages && section('arrivages', creme, false, 1240, (
        <>
          {titreSection('Arrivages', c.titreArrivages, c.texteArrivages)}
          <div className="fr-rev" style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center', alignItems: 'center', marginBottom: 12 }} role="group" aria-label="Filtrer les pièces">
            {categories.length > 1 && <button type="button" aria-pressed={filtre === ''} onClick={() => setFiltre('')} style={puce(filtre === '')}>Tout</button>}
            {categories.length > 1 && categories.map(k => <button key={k} type="button" aria-pressed={filtre === k} onClick={() => setFiltre(k)} style={puce(filtre === k)}>{k}</button>)}
            {(!rechercheNav || navCompact) && <div style={{ width: mobile ? '100%' : 220 }}>{champRecherche('100%')}</div>}
          </div>
          {tailles.length > 1 && (
            <div className="fr-rev" style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center', alignItems: 'center', marginBottom: mobile ? 24 : 34 }} role="group" aria-label="Filtrer par taille">
              <span style={{ fontWeight: 800, fontSize: 14, color: doux }}>Taille :</span>
              <button type="button" aria-pressed={filtreTaille === ''} onClick={() => setFiltreTaille('')} style={{ ...puce(filtreTaille === ''), padding: '5px 12px', fontSize: 13 }}>Toutes</button>
              {tailles.map(t => <button key={t} type="button" aria-pressed={filtreTaille === t} onClick={() => setFiltreTaille(t)} style={{ ...puce(filtreTaille === t), padding: '5px 12px', fontSize: 13 }}>{t}</button>)}
            </div>
          )}
          {requete && (
            <p style={{ textAlign: 'center', margin: '0 0 22px', fontWeight: 700 }}>Résultats pour « {recherche.trim()} » : {piecesVues.length}
              {' '}<button type="button" onClick={() => setRecherche('')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: encre, textDecoration: 'underline', fontFamily: CORPS, fontWeight: 800, fontSize: 15 }}>effacer</button></p>
          )}
          {piecesVues.length === 0 && <p style={{ textAlign: 'center', fontSize: 17, color: doux }}>Aucune pièce ne correspond. Écrivez-nous : on a peut-être ce que vous cherchez !</p>}
          <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'repeat(auto-fill, minmax(250px, 1fr))', maxWidth: mobile ? 340 : 'none', margin: '0 auto', rowGap: 6 }}>
            {piecesVues.map((p, k) => cartePiece(p, k))}
          </div>
          {c.indiceRetourner && piecesVues.length > 0 && <p style={{ textAlign: 'center', margin: '10px 0 0', fontFamily: MAIN, fontWeight: 700, fontSize: 24, color: tomate }}>{c.indiceRetourner}</p>}
        </>
      ))}

      {/* ── VENTE EN COURS ── */}
      {voir.vente && section('vente', tomate, true, 1100, (
        <div style={{ color: surTomate, display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : pastilles.length ? 'minmax(0, 1.25fr) minmax(0, 0.75fr)' : 'minmax(0, 1fr)', gap: mobile ? 30 : 50, alignItems: 'center', textAlign: pastilles.length && !mobile ? 'left' : 'center' }}>
          <div className="fr-rev" style={{ minWidth: 0 }}>
            <p style={{ margin: 0, fontFamily: MAIN, fontWeight: 700, fontSize: px(mobile ? 24 : 28), color: creme, transform: 'rotate(-2deg)', display: 'inline-block' }}>— Vente en cours —</p>
            <h2 style={{ ...titreStyle, margin: '6px 0 0', fontSize: px(mobile ? 34 : 56), lineHeight: 1.05, overflowWrap: 'anywhere' }}>{c.titreVente}</h2>
            {c.texteVente && <p style={{ margin: '14px 0 0', fontSize: mobile ? 16 : 18, lineHeight: 1.7, opacity: 0.95 }}>{c.texteVente}</p>}
            {fin > 0 && !venteTerminee && maintenant > 0 && (
              <div role="timer" aria-label="Temps restant avant la fin de la vente" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: mobile ? 8 : 12, margin: '26px 0 0', maxWidth: 520, marginLeft: pastilles.length && !mobile ? 0 : 'auto', marginRight: pastilles.length && !mobile ? 0 : 'auto' }}>
                {cases.map(x => (
                  <div key={x.n} style={{ background: creme, color: encre, borderRadius: 12, padding: mobile ? '12px 4px' : '16px 6px', textAlign: 'center' }}>
                    <span style={{ display: 'block', ...titreStyle, letterSpacing: 0, fontSize: px(mobile ? 26 : 38), lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>{String(x.v).padStart(2, '0')}</span>
                    <span style={{ display: 'block', marginTop: 4, fontSize: mobile ? 11 : 12.5, fontWeight: 800, letterSpacing: 1, textTransform: 'uppercase' }}>{x.n}</span>
                  </div>
                ))}
              </div>
            )}
            {venteTerminee && <p style={{ margin: '22px 0 0', fontFamily: MAIN, fontWeight: 700, fontSize: 28 }}>{c.venteFinie}</p>}
            {voir.arrivages && c.boutonVente && !venteTerminee && (
              <button type="button" className="fr-bouton" onClick={() => aller('arrivages')} style={{ ...bouton(), marginTop: 28, background: creme, color: encre, borderColor: creme }}>{c.boutonVente}</button>
            )}
          </div>
          {pastilles.length > 0 && (
            <div className="fr-rev" style={{ display: 'flex', flexWrap: 'wrap', gap: mobile ? 14 : 20, justifyContent: 'center' }}>
              {pastilles.map((x, i) => (
                <div key={i} style={{ width: mobile ? 128 : 150, height: mobile ? 128 : 150, borderRadius: '50%', background: creme, color: encre, border: `3px dashed ${tomate}`, outline: `5px solid ${creme}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: 8, transform: `rotate(${[-8, 6, -4, 8][i % 4]}deg)` }}>
                  <span style={{ ...titreStyle, letterSpacing: 0, fontSize: px(mobile ? 22 : 26), lineHeight: 1, overflowWrap: 'break-word' }}>{x.valeur}</span>
                  {x.nom && <span style={{ marginTop: 4, fontSize: 13, fontWeight: 800, lineHeight: 1.2 }}>{x.nom}</span>}
                </div>
              ))}
            </div>
          )}
        </div>
      ))}

      {/* ── CHAQUE ACHAT AIDE ── */}
      {c.bandeauCause.trim() && (
        <div style={{ background: encre, color: surEncre, padding: mobile ? '22px 16px' : '28px 40px', textAlign: 'center' }}>
          <p style={{ margin: 0, fontFamily: MAIN, fontWeight: 700, fontSize: px(mobile ? 26 : 34), lineHeight: 1.2, overflowWrap: 'anywhere' }}><span className="fr-coeur" style={{ color: tomate, marginRight: 10 }}>♥</span>{c.bandeauCause.trim()}</p>
        </div>
      )}

      {/* ── IMPACT ── */}
      {voir.impact && section('impact', denim, true, 1150, (
        <>
          {titreSection('Impact', c.titreImpact, c.texteImpact, true)}
          <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'repeat(2, minmax(0, 1fr))' : `repeat(${compteurs.length}, minmax(0, 1fr))`, gap: mobile ? 14 : 24 }}>
            {compteurs.map((x, i) => (
              <div key={i} className="fr-rev" style={{ minWidth: 0, textAlign: 'center', padding: mobile ? '22px 10px' : '34px 16px', background: creme, color: encre, borderRadius: 16, border: `3px dashed ${[tomate, kraft, tomate, kraft][i % 4]}` }}>
                <p style={{ margin: 0, ...titreStyle, letterSpacing: 0, fontSize: px(mobile ? 34 : 52), lineHeight: 1.05, fontVariantNumeric: 'tabular-nums', color: tomate }}><Compte valeur={x.valeur} actif={nombreAnime} /></p>
                {x.nom && <p style={{ margin: '8px 0 0', fontSize: mobile ? 14.5 : 17, fontWeight: 800 }}>{x.nom}</p>}
                {x.texte && <p style={{ margin: '6px 0 0', fontSize: mobile ? 13 : 14.5, color: doux, lineHeight: 1.5 }}>{x.texte}</p>}
              </div>
            ))}
          </div>
        </>
      ))}

      {/* ── LA SECONDE VIE (boucle) ── */}
      {voir.boucle && section('boucle', kraftPale, false, 1150, (
        <>
          {titreSection('Seconde vie', c.titreBoucle, c.texteBoucle)}
          <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'minmax(0, 0.9fr) minmax(0, 1.1fr)', gap: mobile ? 28 : 56, alignItems: 'center' }}>
            <div className="fr-rev" style={{ minWidth: 0, display: 'flex', justifyContent: 'center' }}>
              <svg viewBox="0 0 300 300" role="img" aria-label="Schéma de la boucle de la seconde vie" style={{ width: '100%', maxWidth: mobile ? 270 : 400, height: 'auto', overflow: 'visible' }}>
                <circle cx="150" cy="150" r="112" fill={creme} stroke={rgba(encre, 0.18)} strokeWidth="2" />
                <circle className="fr-trace" pathLength={1} cx="150" cy="150" r="112" fill="none" stroke={tomate} strokeWidth="5" strokeLinecap="round" transform="rotate(-90 150 150)" />
                <g className={c.fxBoucle ? 'fr-tourne' : undefined}>
                  <circle cx="150" cy="150" r="88" fill="none" stroke={denim} strokeWidth="2.4" strokeDasharray="2 9" strokeLinecap="round" />
                </g>
                {etapes.map((_, i) => {
                  const a = (-90 + (i * 360) / etapes.length) * (Math.PI / 180);
                  const x = 150 + 112 * Math.cos(a); const y = 150 + 112 * Math.sin(a);
                  return (
                    <g key={i}>
                      <circle cx={x} cy={y} r="22" fill={[tomate, denim, kraft, encre][i % 4]} stroke={creme} strokeWidth="4" />
                      <text x={x} y={y + 6} textAnchor="middle" fontFamily={TITRE} fontWeight={police.poids} fontSize="19" fill={[surTomate, surDenim, surKraft, surEncre][i % 4]}>{i + 1}</text>
                    </g>
                  );
                })}
                <text x="150" y="146" textAnchor="middle" fontFamily={MAIN} fontWeight={700} fontSize="34" fill={encre}>Boucle</text>
                <text x="150" y="176" textAnchor="middle" fontSize="28" fill={tomate}>♻</text>
              </svg>
            </div>
            <div style={{ minWidth: 0 }}>
              <ol style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: mobile ? 16 : 22 }}>
                {etapes.map((e, i) => (
                  <li key={i} className="fr-rev" style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
                    <span aria-hidden="true" style={{ flexShrink: 0, width: 46, height: 46, borderRadius: '50%', background: [tomate, denim, kraft, encre][i % 4], color: [surTomate, surDenim, surKraft, surEncre][i % 4], display: 'inline-flex', alignItems: 'center', justifyContent: 'center', ...titreStyle, letterSpacing: 0, fontSize: 20 }}>{i + 1}</span>
                    <div style={{ minWidth: 0 }}>
                      <h3 style={{ margin: 0, ...titreStyle, fontSize: px(20) }}>{e.titre}</h3>
                      {e.texte && <p style={{ margin: '4px 0 0', fontSize: 16, lineHeight: 1.6, color: doux }}>{e.texte}</p>}
                    </div>
                  </li>
                ))}
              </ol>
              {c.photoBoucle && (
                <div className="fr-rev" style={{ marginTop: 26, height: mobile ? 170 : 200, borderRadius: 12, border: `2px solid ${encre}`, backgroundImage: urlCss(c.photoBoucle), backgroundSize: 'cover', backgroundPosition: 'center' }} role="img" aria-label="Vêtements sur une tringle" />
              )}
            </div>
          </div>
        </>
      ))}

      {/* ── PARTENAIRES ── */}
      {voir.partenaires && section('partenaires', creme, false, 1150, (
        <>
          {titreSection('Partenaires', c.titrePartenaires, c.textePartenaires)}
          <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'repeat(auto-fit, minmax(260px, 1fr))', gap: mobile ? 20 : 26 }}>
            {partenaires.map((p, i) => {
              const lien = lienWeb(p.url);
              return (
                <div key={i} className="fr-rev fr-carte" style={{ minWidth: 0, background: '#ffffff', border: `2px solid ${encre}`, borderRadius: 14, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                  {p.photo && <div style={{ height: 150, backgroundImage: urlCss(p.photo), backgroundSize: 'cover', backgroundPosition: 'center', borderBottom: `2px solid ${encre}` }} role="img" aria-label={p.nom} />}
                  <div style={{ padding: '18px 20px 22px' }}>
                    <h3 style={{ margin: 0, ...titreStyle, fontSize: px(19), overflowWrap: 'anywhere' }}>{p.nom}</h3>
                    {p.texte && <p style={{ margin: '8px 0 0', fontSize: 15.5, lineHeight: 1.6, color: doux }}>{p.texte}</p>}
                    {lien && <a href={lien} target="_blank" rel="noopener noreferrer" style={{ display: 'inline-block', marginTop: 12, fontWeight: 800, color: denim }}>Visiter le site ↗</a>}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      ))}

      {/* ── DONNER DES VÊTEMENTS ── */}
      {voir.don && section('don', denimPale, false, 1050, (
        <>
          {titreSection('Donner', c.titreDon, c.texteDon)}
          <div className="fr-rev" style={{ display: 'grid', gridTemplateColumns: mobile || (accepte.length === 0 && refuse.length === 0 && donHoraires.length === 0) ? 'minmax(0, 1fr)' : 'repeat(auto-fit, minmax(260px, 1fr))', gap: mobile ? 18 : 24 }}>
            {accepte.length > 0 && (
              <div style={{ background: '#ffffff', border: `2px solid ${encre}`, borderRadius: 14, padding: '24px 24px 26px' }}>
                <h3 style={{ margin: '0 0 12px', ...titreStyle, fontSize: px(18) }}><span aria-hidden="true" style={{ color: denim }}>✓ </span>Nous acceptons</h3>
                <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'grid', gap: 8, fontSize: 15.5 }}>{accepte.map((x, i) => <li key={i}>{x}</li>)}</ul>
              </div>
            )}
            {refuse.length > 0 && (
              <div style={{ background: '#ffffff', border: `2px solid ${encre}`, borderRadius: 14, padding: '24px 24px 26px' }}>
                <h3 style={{ margin: '0 0 12px', ...titreStyle, fontSize: px(18) }}><span aria-hidden="true" style={{ color: tomate }}>✕ </span>Nous n’acceptons pas</h3>
                <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'grid', gap: 8, fontSize: 15.5 }}>{refuse.map((x, i) => <li key={i}>{x}</li>)}</ul>
              </div>
            )}
            {donHoraires.length > 0 && (
              <div style={{ background: kraft, color: surKraft, border: `2px solid ${encre}`, borderRadius: 14, padding: '24px 24px 26px' }}>
                <h3 style={{ margin: '0 0 12px', ...titreStyle, fontSize: px(18), color: encre }}>Où et quand</h3>
                <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'grid', gap: 8, fontSize: 15.5, color: encre }}>{donHoraires.map((x, i) => <li key={i}>{x}</li>)}</ul>
              </div>
            )}
          </div>
          {voir.contact && c.boutonDon && (
            <div style={{ textAlign: 'center', marginTop: mobile ? 28 : 38 }}>
              <button type="button" className="fr-bouton" onClick={faireDon} style={bouton()}>{c.boutonDon}</button>
            </div>
          )}
        </>
      ))}

      {/* ── MUR DE REMERCIEMENTS ── */}
      {voir.mots && section('mots', kraft, false, 1200, (
        <>
          {titreSection('Merci', c.titreMots, c.texteMots)}
          <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'repeat(auto-fit, minmax(270px, 1fr))', gap: mobile ? 36 : 34, paddingTop: 20 }}>
            {mots.map((m, i) => (
              <figure key={i} className="fr-rev" style={{ margin: 0, minWidth: 0, position: 'relative', transform: `rotate(${[-2, 1.5, -1, 2.5][i % 4]}deg)` }}>
                <svg aria-hidden="true" viewBox="0 0 40 34" width="40" height="34" style={{ position: 'absolute', left: '50%', top: -26, transform: 'translateX(-50%)' }}><path d="M20 34 C 8 20, 32 14, 20 2" stroke={encre} strokeWidth="2.2" fill="none" strokeLinecap="round" /></svg>
                <div style={{ background: creme, border: `2px solid ${encre}`, borderRadius: '6px 6px 12px 12px', padding: '30px 22px 22px', clipPath: 'polygon(0 10%, 8% 0, 92% 0, 100% 10%, 100% 100%, 0 100%)', position: 'relative' }}>
                  <span aria-hidden="true" style={{ position: 'absolute', left: '50%', top: 10, transform: 'translateX(-50%)', width: 12, height: 12, borderRadius: '50%', background: kraft, border: `2px solid ${encre}` }} />
                  <blockquote style={{ margin: 0, fontFamily: MAIN, fontWeight: 700, fontSize: 24, lineHeight: 1.25 }}>{m.texte}</blockquote>
                  {m.nom && <figcaption style={{ marginTop: 12, fontWeight: 800, fontSize: 14.5, color: doux }}>— {m.nom}</figcaption>}
                </div>
              </figure>
            ))}
          </div>
        </>
      ))}

      {/* ── FAQ ── */}
      {voir.faq && section('faq', creme, false, 860, (
        <>
          {titreSection('FAQ', c.titreFaq, c.texteFaq)}
          <div className="fr-rev" style={{ display: 'grid', gap: 12 }}>
            {faq.map((f, i) => {
              const ouverte = faqOuverte === i;
              return (
                <div key={i} style={{ background: [kraftPale, tomatePale, denimPale][i % 3], border: `2px solid ${encre}`, borderRadius: 12 }}>
                  <button type="button" className="fr-faq-q" aria-expanded={ouverte} aria-controls={`fr-faq-${i}`} onClick={() => setFaqOuverte(ouverte ? -1 : i)}>
                    <span>{f.question}</span><span className="fr-plus" aria-hidden="true" style={{ transform: ouverte ? 'rotate(45deg)' : 'none' }}>+</span>
                  </button>
                  {ouverte && f.reponse && <p id={`fr-faq-${i}`} className={fige ? undefined : 'fr-entre'} style={{ margin: 0, padding: '0 20px 20px', fontSize: 16.5, lineHeight: 1.7, color: doux }}>{f.reponse}</p>}
                </div>
              );
            })}
          </div>
        </>
      ))}

      {/* ── CONTACT ET HORAIRES ── */}
      {voir.contact && section('contact', kraftPale, false, 1200, (
        <>
          {titreSection('Contact', c.titreContact, c.texteContact)}
          {(pieceChoisie || intention === 'don') && (
            <div className="fr-rev" style={{ background: '#ffffff', border: `2px solid ${encre}`, borderRadius: 12, padding: mobile ? '14px 16px' : '16px 22px', marginBottom: 22, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <span style={{ fontWeight: 800, overflowWrap: 'anywhere' }}>{pieceChoisie ? `🏷 Pièce demandée : ${pieceChoisie}` : '🎁 Motif : don de vêtements'}</span>
              <button type="button" onClick={() => { setPieceChoisie(''); setIntention(''); }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: encre, textDecoration: 'underline', fontFamily: CORPS, fontWeight: 800, fontSize: 14 }}>Retirer</button>
            </div>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: mobile || (horaires.length === 0 && !adresse && !c.telephone && !zone) ? 'minmax(0, 1fr)' : 'minmax(0, 1.2fr) minmax(0, 0.8fr)', gap: mobile ? 24 : 30, alignItems: 'start' }}>
            <div className="fr-rev" style={{ background: '#ffffff', border: `2px solid ${encre}`, borderRadius: 14, padding: mobile ? '24px 14px' : '34px 32px', minWidth: 0 }}>
              <AddonContactVitrine
                isMobile={mobile}
                theme={{ ...themeAddon, taille: 'grand' }}
                data={{
                  titre: '',
                  champs: champsContact,
                  boutonTexte: c.boutonContact,
                  messageSuccesTitre: c.succesTitre,
                  messageSuccesTexte: c.succesTexte,
                  messageSuccesEmoji: '🧵',
                  endpoint: '/api/vitrines-contact',
                  vendeurId: vendeurId || 0,
                  templateId: 'vitrine-friperie',
                  composerMessage: composerContact,
                }}
              />
            </div>
            {(horaires.length > 0 || adresse || c.telephone || zone) && (
              <div className="fr-rev" style={{ background: kraft, color: encre, border: `2px solid ${encre}`, borderRadius: 14, padding: mobile ? '24px 20px' : '28px 26px', minWidth: 0 }}>
                {horaires.length > 0 && (
                  <>
                    <h3 style={{ margin: '0 0 12px', ...titreStyle, fontSize: px(19) }}>Heures d’ouverture</h3>
                    <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 8, fontSize: 15.5 }}>{horaires.map((h, i) => <li key={i} style={{ borderBottom: `2px dotted ${rgba(encre, 0.4)}`, paddingBottom: 8 }}>{h}</li>)}</ul>
                  </>
                )}
                {zone && <p style={{ margin: horaires.length ? '18px 0 0' : 0, lineHeight: 1.6 }}>🗺 <strong>Zone de service :</strong> {zone}</p>}
                {adresse && <p style={{ margin: '12px 0 0', lineHeight: 1.6 }}>📍 {adresse}</p>}
                {c.telephone && <p style={{ margin: '10px 0 0', fontWeight: 800 }}>📞 <a href={lienTel(c.telephone)} className="fr-lien">{c.telephone}</a></p>}
              </div>
            )}
          </div>
        </>
      ))}

      {/* ── RÉSERVATION ET ABONNEMENT (add-ons) ── */}
      <AddonsReservationVitrine siteId={siteId} reservationActive={reservationActive} abonnementActif={abonnementActif}
        idReservation="fr-reserver" idAbonnement="fr-abonnements" theme={themeAddon} />

      {/* ── PUB SPONSOR (add-on) ── */}
      {pubActive && !!vendeurId && (
        <div style={{ background: creme, padding: '10px 16px 34px' }}>
          <div style={{ maxWidth: 1100, margin: '0 auto', background: '#ffffff', border: `2px solid ${encre}`, borderRadius: 14, padding: 16 }}>
            <AddonPubSponsor theme={themeAddon} data={{ siteId: vendeurId, gestionnaireId: vendeurId, pubActive, categorieSite: 'general', titreLabel: 'Nos partenaires' }} />
          </div>
        </div>
      )}

      {/* ── PIED DE PAGE ── */}
      <footer style={{ position: 'relative', background: encre, color: surEncre, padding: mobile ? '64px 16px 96px' : '84px 40px 90px' }}>
        {ciseaux(true)}
        <div style={{ maxWidth: 1300, margin: '0 auto' }}>
          {!!vendeurId && (
            <div style={{ maxWidth: 900, margin: '0 0 36px' }}>
              <BoutiqueInfolettre gestionnaireId={vendeurId} couleur={tomate}
                theme={{ titre: '#ffffff', doux: 'rgba(255,255,255,.78)', bord: 'rgba(255,255,255,.4)', champFond: '#ffffff', champBord: 'rgba(255,255,255,.6)', champTexte: '#111111', boutonTexte: texteSur(tomate) }} />
            </div>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'minmax(0, 1.2fr) minmax(0, 1fr) minmax(0, 1fr)', gap: mobile ? 26 : 40, alignItems: 'start' }}>
            <div>
              <p style={{ margin: 0, ...titreStyle, fontSize: px(mobile ? 22 : 26) }}>🧵 {c.nom}</p>
              <div style={{ marginTop: 14, fontSize: 15.5, lineHeight: 1.7, color: rgba(surEncre, 0.82) }}>
                {adresse && <p style={{ margin: 0 }}>{adresse}</p>}
                {c.telephone && <p style={{ margin: 0 }}><a href={lienTel(c.telephone)} className="fr-lien">{c.telephone}</a></p>}
                {c.courriel && <p style={{ margin: 0, overflowWrap: 'anywhere' }}><a href={`mailto:${c.courriel}`} className="fr-lien">{c.courriel}</a></p>}
              </div>
            </div>
            {liens.length > 0 && (
              <div>
                <p style={{ margin: '0 0 10px', fontWeight: 800, fontSize: 13, letterSpacing: 2, textTransform: 'uppercase', color: kraft }}>Nous suivre</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 16 }}>
                  {liens.map((l, i) => <a key={i} href={l.url} target="_blank" rel="noopener noreferrer" className="fr-lien" style={{ textDecoration: 'none', color: surEncre }}>{l.nom} ↗</a>)}
                </div>
              </div>
            )}
            <div style={{ fontSize: 14.5, lineHeight: 1.6, color: rgba(surEncre, 0.78) }}>
              <p style={{ margin: 0 }}>© {new Date().getFullYear()} {c.nom}{c.piedDePage ? ` — ${c.piedDePage}` : ''}</p>
              {mention && <p style={{ margin: '6px 0 0', overflowWrap: 'anywhere' }}>{mention}</p>}
              {!cacherBadge && <p style={{ margin: '6px 0 0', fontSize: 13, opacity: 0.8 }}>Propulsé par <strong>e-Vend Studio</strong></p>}
            </div>
          </div>
        </div>
      </footer>

      {/* ── WHATSAPP (bouton flottant) ET BOUTON « EFFETS » ── */}
      <div style={{ position: isPreview ? 'sticky' : 'fixed', bottom: 0, left: 0, right: 0, height: 0, zIndex: 70 }}>
        {c.fxBoutonCalme && (
          <button type="button" onClick={changerCalme} aria-pressed={calme} aria-label={calme ? 'Effets visuels désactivés. Toucher pour les réactiver.' : 'Effets visuels activés. Toucher pour les désactiver.'}
            style={{ position: 'absolute', left: 12, bottom: 12, background: kraftPale, color: encre, border: `2.5px solid ${encre}`, borderRadius: 99, boxShadow: `0 6px 16px ${rgba(encre, 0.25)}`, padding: '8px 16px', cursor: 'pointer', fontFamily: CORPS, fontWeight: 800, fontSize: 13, whiteSpace: 'nowrap' }}>
            🧵 Effets : {calme ? 'calmes' : 'actifs'}
          </button>
        )}
        {lienWhatsapp && (
          <a href={lienWhatsapp} target="_blank" rel="noopener noreferrer" aria-label="Écrire sur WhatsApp"
            style={{ position: 'absolute', right: 14, bottom: 14, width: 58, height: 58, borderRadius: '50%', background: '#25d366', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', border: `2.5px solid ${encre}`, boxShadow: `0 6px 16px ${rgba(encre, 0.3)}` }}>
            <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true"><path fill="currentColor" d="M16 3C9.4 3 4 8.3 4 14.9c0 2.3.7 4.5 1.9 6.4L4 29l7.9-1.8c1.8 1 3.9 1.5 6.1 1.5 6.6 0 12-5.3 12-11.9S22.6 3 16 3zm0 21.8c-1.9 0-3.8-.5-5.4-1.5l-.4-.2-4.1.9.9-4-.3-.4a9.8 9.8 0 0 1-1.5-5.2C5.2 9.6 10 5 16 5s10.8 4.6 10.8 9.9S22 24.8 16 24.8zm5.4-7.3c-.3-.1-1.8-.9-2.1-1-.3-.1-.5-.1-.7.1-.2.3-.8 1-1 1.2-.2.2-.4.2-.7.1-.3-.1-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6.1-.1.3-.4.4-.5.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5-.1-.1-.7-1.6-.9-2.2-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.3-.7.3-1.3.2-1.4-.1-.1-.3-.2-.6-.3z" /></svg>
          </a>
        )}
      </div>
    </div>
  );
}