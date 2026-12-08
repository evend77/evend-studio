// CHEMIN : src/templates/TemplateCinema.tsx
// e-Vend Studio — Template « Cinéma rétro » (vitrine-cinema)
// Style : une vieille télé qui capte mal. Neige, lignes, barre de balayage, perte de signal (flash horizontal),
// mise au point au défilement et menu en « canaux ». TOUT est configurable par le gestionnaire.
// Le contenu est enregistré dans config.cinema du site.
// Add-ons branchés ici : Contact, Réservation/Abonnement, Pub sponsor, « Cacher Propulsé par », Infolettre.
// Les politiques sont ajoutées sous le site par SitePreview (PolitiquesVitrine).

import React, { useEffect, useRef, useState } from 'react';
import AddonContactVitrine from '../addons/contact/AddonContactVitrine';
import AddonPubSponsor from '../addons/pub-sponsor/AddonPubSponsor';
import AddonsReservationVitrine, { PropsReservationVitrine } from '../addons/vitrine/AddonsReservationVitrine';
import BoutiqueInfolettre from '../components/BoutiqueInfolettre';
import { completer, texteSur, useCacherBadge, useLargeur, voile } from './communVitrine';
import { Affiche, Bobine, MOTIFS, SceneSalle } from './DessinsCinema';
import type { MotifAffiche } from './DessinsCinema';

// ─── TYPES ─────────────────────────────────────────────────────────

export type PoliceCinema = 'bebas' | 'abril' | 'limelight';
export type SectionCinema = 'programme' | 'prochainement' | 'salle' | 'tarifs' | 'contact' | 'horaires';
export type SignalCinema = 'normal' | 'fort' | 'propre';
export type VitesseNeige = 'lente' | 'normale' | 'rapide';

export interface FilmCinema { titre: string; genre: string; duree: string; resume: string; seances: string; etiquette: string; motif: MotifAffiche; photo: string; }
export interface ProchainCinema { titre: string; date: string; }
export interface AtoutCinema { emoji: string; titre: string; texte: string; }
export interface TarifCinema { nom: string; prix: string; detail: string; }
export interface HoraireCinema { jour: string; heures: string; }

export interface ConfigCinema {
  nom: string;
  surtitre: string;
  titre: string;
  intro: string;
  boutonPrincipal: string;
  boutonSecondaire: string;
  photoAccueil: string;
  canal: string;
  osdEtat: string;
  compteur: boolean;

  police: PoliceCinema;
  couleurFond: string;
  couleurSurface: string;
  couleurTexte: string;
  couleurRouge: string;
  couleurJaune: string;
  couleurCyan: string;

  // ── Effets « vieille télé » (tous réglables) ──
  animations: boolean;
  fxAllumage: boolean;
  fxNeige: boolean;
  fxNeigeForce: number;
  fxNeigeVitesse: VitesseNeige;
  fxLignes: boolean;
  fxLignesForce: number;
  fxBarre: boolean;
  fxBarreDuree: number;
  fxVignette: boolean;
  fxVignetteForce: number;
  fxPerte: boolean;
  fxPerteIntervalle: number;
  fxPerteDuree: number;
  fxPerteForce: number;
  fxPerteZone: 'page' | 'accueil';
  fxPerteDecalage: boolean;
  fxPerteMire: boolean;
  fxPerteHasard: boolean;
  fxFocus: boolean;
  fxCanaux: boolean;
  fxBoutonSignal: boolean;
  fxSignalDefaut: SignalCinema;

  titreProgramme: string;
  texteProgramme: string;
  films: FilmCinema[];

  titreProchainement: string;
  texteProchainement: string;
  prochainement: ProchainCinema[];

  titreSalle: string;
  texteSalle: string;
  photoSalle: string;
  atouts: AtoutCinema[];

  titreTarifs: string;
  texteTarifs: string;
  tarifs: TarifCinema[];

  titreContact: string;
  texteContact: string;
  boutonContact: string;
  succesTitre: string;
  succesTexte: string;
  sujets: string[];

  titreHoraires: string;
  horaires: HoraireCinema[];
  adresse: string;
  telephone: string;
  courriel: string;

  sections: Record<SectionCinema, boolean>;
  piedDePage: string;
}

export const POLICES_CINEMA: Record<PoliceCinema, { nom: string; famille: string; lien: string; echelle: number }> = {
  bebas: { nom: 'Bebas Neue (affiche, condensée)', famille: "'Bebas Neue', Impact, 'Arial Narrow', sans-serif", lien: 'Bebas+Neue', echelle: 1.2 },
  abril: { nom: 'Abril Fatface (grande affiche)', famille: "'Abril Fatface', Georgia, serif", lien: 'Abril+Fatface', echelle: 0.92 },
  limelight: { nom: 'Limelight (art déco)', famille: "'Limelight', Georgia, serif", lien: 'Limelight', echelle: 0.9 },
};

export const SECTIONS_CINEMA: [SectionCinema, string][] = [
  ['programme', 'À l’affiche'], ['prochainement', 'Prochainement'], ['salle', 'La salle'], ['tarifs', 'Les billets'], ['contact', 'Au guichet (formulaire)'], ['horaires', 'Horaires et contact'],
];

export const CONFIG_CINEMA_DEFAUT: ConfigCinema = {
  nom: 'Ciné-Club Étoile',
  surtitre: 'Salle indépendante · films d’hier et d’aujourd’hui',
  titre: 'Le grand écran comme avant.',
  intro: 'Une salle de quartier, des fauteuils rouges et un projecteur qui ronronne. Venez voir des classiques restaurés, des nouveautés et des soirées thématiques, comme à l’époque.',
  boutonPrincipal: 'Voir la programmation',
  boutonSecondaire: 'Écrire au guichet',
  photoAccueil: '',
  canal: '03',
  osdEtat: 'LECTURE',
  compteur: true,

  police: 'bebas',
  couleurFond: '#0b0b10',
  couleurSurface: '#15151e',
  couleurTexte: '#f3ecd9',
  couleurRouge: '#e63946',
  couleurJaune: '#ffd23f',
  couleurCyan: '#35e0ff',

  animations: true,
  fxAllumage: true,
  fxNeige: true,
  fxNeigeForce: 35,
  fxNeigeVitesse: 'normale',
  fxLignes: true,
  fxLignesForce: 30,
  fxBarre: true,
  fxBarreDuree: 10,
  fxVignette: true,
  fxVignetteForce: 45,
  fxPerte: true,
  fxPerteIntervalle: 9,
  fxPerteDuree: 500,
  fxPerteForce: 60,
  fxPerteZone: 'page',
  fxPerteDecalage: true,
  fxPerteMire: false,
  fxPerteHasard: true,
  fxFocus: true,
  fxCanaux: true,
  fxBoutonSignal: true,
  fxSignalDefaut: 'normal',

  titreProgramme: 'À l’affiche',
  texteProgramme: 'Cette semaine sur grand écran. Les horaires peuvent changer : au besoin, appelez-nous.',
  films: [
    { titre: 'La Dernière Séance', genre: 'Drame · Nostalgie', duree: '1 h 54', resume: 'Un vieux projectionniste refuse de fermer sa salle. Une lettre inattendue change tout.', seances: 'Ven 19 h 30 · Sam 14 h · Dim 19 h', etiquette: 'Nouveauté', motif: 'soleil', photo: '' },
    { titre: 'Opération Étoile Filante', genre: 'Science-fiction · Aventure', duree: '2 h 05', resume: 'Deux cousins bricolent une fusée dans la grange. La NASA n’a qu’à bien se tenir.', seances: 'Ven 21 h 45 · Sam 16 h 30', etiquette: 'Version originale', motif: 'fusee', photo: '' },
    { titre: 'Minuit sur la Grande-Allée', genre: 'Policier · Noir et blanc', duree: '1 h 38', resume: 'Une nuit de pluie, un détective fatigué et une ville qui ne dort jamais.', seances: 'Sam 21 h · Dim 16 h 30', etiquette: '', motif: 'ville', photo: '' },
    { titre: 'Le Regard', genre: 'Thriller · Culte', duree: '1 h 47', resume: 'On dit que le portrait de la salle 2 vous suit des yeux. Projection de minuit.', seances: 'Sam minuit', etiquette: 'Séance de minuit', motif: 'oeil', photo: '' },
  ],

  titreProchainement: 'Prochainement',
  texteProchainement: 'Gardez ces dates en tête.',
  prochainement: [
    { titre: 'Le Train de Nuit', date: 'Dès le 12 janvier' },
    { titre: 'Printemps à Montmartre', date: 'Dès le 19 janvier' },
    { titre: 'Soirée Lumière : courts métrages', date: 'Le 26 janvier' },
    { titre: 'Marathon de films muets', date: 'Le 2 février' },
    { titre: 'Matinée familiale', date: 'Chaque dimanche, 11 h' },
  ],

  titreSalle: 'La salle',
  texteSalle: 'Une salle de quartier remise à neuf avec amour. Ici, on éteint les téléphones, on baisse les lumières et on laisse le film faire le reste.',
  photoSalle: '',
  atouts: [
    { emoji: '🎞️', titre: 'Projection soignée', texte: 'Un projecteur numérique 4K et, pour les grandes occasions, de vraies bobines.' },
    { emoji: '🔊', titre: 'Son enveloppant', texte: 'Un système sonore calibré pour que chaque murmure compte.' },
    { emoji: '🍿', titre: 'Maïs soufflé maison', texte: 'Éclaté sur place, avec beurre ou sans. Les enfants ne s’en plaignent jamais.' },
    { emoji: '🛋️', titre: 'Fauteuils rouges', texte: 'Des places confortables, à quelques pas de l’écran ou tout au fond.' },
  ],

  titreTarifs: 'Les billets',
  texteTarifs: 'Pas de mauvaise surprise : le prix affiché est le prix payé.',
  tarifs: [
    { nom: 'Adulte', prix: '12 $', detail: 'Séance régulière' },
    { nom: 'Étudiant et aîné', prix: '9 $', detail: 'Sur présentation d’une carte' },
    { nom: 'Enfant (12 ans et moins)', prix: '7 $', detail: 'Accompagné d’un adulte' },
    { nom: 'Carte 10 films', prix: '90 $', detail: 'Valide un an, partageable' },
  ],

  titreContact: 'Au guichet',
  texteContact: 'Une question, un groupe scolaire, une soirée privée ? Écrivez-nous, nous répondons dans la journée.',
  boutonContact: 'Envoyer',
  succesTitre: 'Message reçu !',
  succesTexte: 'Merci ! Nous vous répondons très bientôt.',
  sujets: ['Question générale', 'Réserver pour un groupe', 'Privatiser la salle', 'Autre'],

  titreHoraires: 'Nous trouver',
  horaires: [
    { jour: 'Mardi au jeudi', heures: '18 h – 22 h' },
    { jour: 'Vendredi et samedi', heures: '13 h – 24 h' },
    { jour: 'Dimanche', heures: '13 h – 21 h' },
    { jour: 'Lundi', heures: 'Fermé' },
  ],
  adresse: '45, rue Principale, Ville',
  telephone: '(514) 555-0188',
  courriel: 'info@cine-club-etoile.ca',

  sections: { programme: true, prochainement: true, salle: true, tarifs: true, contact: true, horaires: true },
  piedDePage: 'Tous droits réservés.',
};

const COULEURS: (keyof ConfigCinema)[] = ['couleurFond', 'couleurSurface', 'couleurTexte', 'couleurRouge', 'couleurJaune', 'couleurCyan'];
const estCouleur = (v: any) => typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v);
const texte = (v: any, d: string) => (typeof v === 'string' ? v : d);
const liste = (v: any): any[] => (Array.isArray(v) ? v.filter(x => x && typeof x === 'object') : []);
const borne = (v: any, mini: number, maxi: number, d: number) => (typeof v === 'number' && isFinite(v) ? Math.max(mini, Math.min(maxi, v)) : d);
const vrai = (v: any, d: boolean) => (typeof v === 'boolean' ? v : d);

export function completerCinema(c: any): ConfigCinema {
  const d = CONFIG_CINEMA_DEFAUT;
  const r = completer(d, c) as any;
  const s: any = { ...r };
  COULEURS.forEach(k => { if (!estCouleur(r[k])) s[k] = (d as any)[k]; });
  if (!(r.police in POLICES_CINEMA)) s.police = d.police;
  s.canal = texte(r.canal, d.canal).slice(0, 4);
  s.osdEtat = texte(r.osdEtat, d.osdEtat).slice(0, 14);
  s.fxNeigeForce = borne(r.fxNeigeForce, 0, 100, d.fxNeigeForce);
  s.fxNeigeVitesse = r.fxNeigeVitesse === 'lente' || r.fxNeigeVitesse === 'rapide' ? r.fxNeigeVitesse : 'normale';
  s.fxLignesForce = borne(r.fxLignesForce, 0, 100, d.fxLignesForce);
  s.fxBarreDuree = borne(r.fxBarreDuree, 3, 40, d.fxBarreDuree);
  s.fxVignetteForce = borne(r.fxVignetteForce, 0, 100, d.fxVignetteForce);
  s.fxPerteIntervalle = borne(r.fxPerteIntervalle, 2, 120, d.fxPerteIntervalle);
  s.fxPerteDuree = borne(r.fxPerteDuree, 100, 2000, d.fxPerteDuree);
  s.fxPerteForce = borne(r.fxPerteForce, 0, 100, d.fxPerteForce);
  s.fxPerteZone = r.fxPerteZone === 'accueil' ? 'accueil' : 'page';
  s.fxSignalDefaut = r.fxSignalDefaut === 'fort' || r.fxSignalDefaut === 'propre' ? r.fxSignalDefaut : 'normal';
  (['animations', 'fxAllumage', 'fxNeige', 'fxLignes', 'fxBarre', 'fxVignette', 'fxPerte', 'fxPerteDecalage', 'fxPerteMire', 'fxPerteHasard', 'fxFocus', 'fxCanaux', 'fxBoutonSignal', 'compteur'] as (keyof ConfigCinema)[])
    .forEach(k => { s[k] = vrai(r[k], (d as any)[k]); });
  const motifs = MOTIFS.map(m => m[0]);
  s.films = liste(r.films).slice(0, 12).map(x => ({ titre: texte(x.titre, ''), genre: texte(x.genre, ''), duree: texte(x.duree, ''), resume: texte(x.resume, ''), seances: texte(x.seances, ''), etiquette: texte(x.etiquette, ''), motif: motifs.indexOf(x.motif) >= 0 ? x.motif : 'aucun', photo: texte(x.photo, '') }));
  s.prochainement = liste(r.prochainement).slice(0, 12).map(x => ({ titre: texte(x.titre, ''), date: texte(x.date, '') }));
  s.atouts = liste(r.atouts).slice(0, 8).map(x => ({ emoji: texte(x.emoji, '').slice(0, 8), titre: texte(x.titre, ''), texte: texte(x.texte, '') }));
  s.tarifs = liste(r.tarifs).slice(0, 8).map(x => ({ nom: texte(x.nom, ''), prix: texte(x.prix, ''), detail: texte(x.detail, '') }));
  s.sujets = (Array.isArray(r.sujets) ? r.sujets : []).filter((x: any) => typeof x === 'string' && x.trim()).slice(0, 10);
  s.horaires = liste(r.horaires).slice(0, 10).map(x => ({ jour: texte(x.jour, ''), heures: texte(x.heures, '') }));
  return s as ConfigCinema;
}

// ─── OUTILS ────────────────────────────────────────────────────────────

const SANS = "'Segoe UI', system-ui, -apple-system, Roboto, Helvetica, Arial, sans-serif";
const MONO = "'VT323', 'Courier New', ui-monospace, Menlo, monospace";
const fondImage = (url: string) => (url ? `url("${url.replace(/["\\\n\r]/g, encodeURIComponent)}")` : undefined);
const lienTel = (t: string) => `tel:${t.replace(/[^\d+]/g, '')}`;
const MIRE = ['#c0c0c0', '#c0c000', '#00c0c0', '#00c000', '#c000c0', '#c00000', '#0000c0'];

// Neige : deux tuiles de bruit (points clairs et points sombres), déplacées par à-coups pour imiter le parasite.
const tuile = (freq: number, graine: number, clair: boolean) => {
  const v = clair ? '1' : '0';
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='n' x='0' y='0' width='100%' height='100%'><feTurbulence type='fractalNoise' baseFrequency='${freq}' numOctaves='2' stitchTiles='stitch' seed='${graine}'/><feColorMatrix values='0 0 0 0 ${v} 0 0 0 0 ${v} 0 0 0 0 ${v} 0 0 0 2.4 -${clair ? '1.05' : '1.2'}'/></filter><rect width='200' height='200' filter='url(#n)'/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
};
const TUILE_CLAIRE = tuile(0.85, 3, true);
const TUILE_SOMBRE = tuile(0.7, 11, false);

// Déclenche une perte de signal sur un élément (classe .cr-perte pendant « duree » ms)
const minuteries = new WeakMap<HTMLElement, number>();
function lancerPerte(el: HTMLElement | null, duree: number, force: number, zap: boolean) {
  if (!el) return;
  const ancienne = minuteries.get(el);
  if (ancienne) window.clearTimeout(ancienne);
  el.classList.remove('cr-perte');
  el.classList.toggle('cr-zap', zap);
  for (let i = 0; i < 5; i++) {
    el.style.setProperty(`--t${i}`, `${Math.round(4 + Math.random() * 88)}%`);
    el.style.setProperty(`--h${i}`, `${Math.round(2 + Math.random() * (i === 0 ? 46 : 22))}px`);
    el.style.setProperty(`--x${i}`, `${Math.round((Math.random() - 0.5) * 60)}px`);
  }
  el.style.setProperty('--pd', `${duree}ms`);
  el.style.setProperty('--pf', String(force / 100));
  void el.offsetWidth;
  el.classList.add('cr-perte');
  minuteries.set(el, window.setTimeout(() => { el.classList.remove('cr-perte'); minuteries.delete(el); }, duree + 30));
}

// Texte qui « s'écrit » mot après mot (animation déclenchée par .cr-vu)
function Ecrit({ t, debut = 0.2, pas = 0.1 }: { t: string; debut?: number; pas?: number }) {
  const mots = t.split(/\s+/).filter(Boolean);
  return (
    <>
      {mots.map((m, i) => (
        <React.Fragment key={i}>
          <span className="cr-w" style={{ ['--wd' as any]: `${debut + i * pas}s` }}>{m}</span>{i < mots.length - 1 ? ' ' : ''}
        </React.Fragment>
      ))}
    </>
  );
}

// Couches d'effets posées sur une image ou un fond (neige, lignes)
function Couches({ doux, lignes = true }: { doux?: boolean; lignes?: boolean }) {
  return (
    <>
      <div className="cr-fx cr-neige" aria-hidden="true" style={doux ? ({ ['--m' as any]: 0.45, zIndex: 1 } as React.CSSProperties) : undefined} />
      {lignes && <div className="cr-fx cr-lignes" aria-hidden="true" />}
    </>
  );
}

// Flash horizontal « on perd le signal »
function Flash({ mobile }: { mobile: boolean }) {
  const nb = mobile ? 3 : 5;
  const bandes: number[] = [];
  for (let i = 0; i < nb; i++) bandes.push(i);
  return (
    <div className="cr-fx cr-flash" aria-hidden="true">
      <div className="cr-eclat" />
      <div className="cr-neige-bloc" />
      {bandes.map(i => <div key={i} className="cr-b" style={{ top: `var(--t${i}, ${10 + i * 18}%)`, height: `var(--h${i}, 10px)`, ['--bx' as any]: `var(--x${i}, 0px)`, animationDelay: `${i * 35}ms` }} />)}
      <div className="cr-balai" />
      <div className="cr-mire">{MIRE.map((m, i) => <span key={i} style={{ background: m }} />)}</div>
    </div>
  );
}

// ─── COMPOSANT ──────────────────────────────────────────────────────────

interface Props extends PropsReservationVitrine {
  config?: Partial<ConfigCinema>;
  vendeurId?: number;
  pubActive?: boolean;
  isPreview?: boolean;
}

export default function TemplateCinema({ config: partiel, vendeurId, pubActive, isPreview, siteId, reservationActive, abonnementActif }: Props) {
  const c = completerCinema(partiel);
  const { racine, largeur } = useLargeur();
  const mobile = largeur < 760;
  const cacherBadge = useCacherBadge(vendeurId);
  const [menuOuvert, setMenuOuvert] = useState(false);
  const accueil = useRef<HTMLElement>(null);
  const temps = useRef<HTMLSpanElement>(null);

  const police = POLICES_CINEMA[c.police];
  const fond = c.couleurFond;
  const surface = c.couleurSurface;
  const creme = c.couleurTexte;
  const rouge = c.couleurRouge;
  const jaune = c.couleurJaune;
  const cyan = c.couleurCyan;
  const doux = voile(creme, 'b8');
  const px = (n: number) => Math.round(n * police.echelle);

  // ── Choix du visiteur : bouton « Signal » (normal / fort / propre) ──
  const [choix, setChoix] = useState<SignalCinema | null>(null);
  useEffect(() => {
    if (isPreview) return;
    try {
      const v = window.localStorage.getItem('cr-signal');
      if (v === 'normal' || v === 'fort' || v === 'propre') setChoix(v);
    } catch (e) { /* stockage indisponible : on garde le réglage du gestionnaire */ }
  }, [isPreview]);
  const signal: SignalCinema = choix || c.fxSignalDefaut;
  const changerSignal = () => {
    const suite: SignalCinema = signal === 'normal' ? 'fort' : signal === 'fort' ? 'propre' : 'normal';
    setChoix(suite);
    if (!isPreview) { try { window.localStorage.setItem('cr-signal', suite); } catch (e) { /* ignoré */ } }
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

  const propre = signal === 'propre';
  const fige = !c.animations || reduit;           // plus aucun mouvement (la neige reste, immobile)
  const fort = signal === 'fort' ? 1.6 : 1;
  const nf = Math.min(1.3, (c.fxNeige ? c.fxNeigeForce / 100 : 0) * fort);
  const vitesse = (c.fxNeigeVitesse === 'lente' ? 1.1 : c.fxNeigeVitesse === 'rapide' ? 0.28 : 0.55) * (mobile ? 1.5 : 1) / (signal === 'fort' ? 1.4 : 1);
  const lf = c.fxLignes ? Math.min(1, (c.fxLignesForce / 100) * fort) : 0;
  const vf = c.fxVignette ? Math.min(1, (c.fxVignetteForce / 100) * (signal === 'fort' ? 1.2 : 1)) : 0;
  const avecFocus = c.fxFocus && !fige && !propre;

  // ── Apparition au défilement : mise au point (floue et pleine de neige, puis nette) ──
  const obs = useRef<IntersectionObserver | null>(null);
  useEffect(() => {
    const el = racine.current;
    if (!el) return;
    const nouveaux: HTMLElement[] = Array.prototype.slice.call(el.querySelectorAll('.cr-rev:not([data-obs])'));
    const direct = !avecFocus || typeof IntersectionObserver === 'undefined';
    if (!direct && !obs.current) {
      obs.current = new IntersectionObserver(entrees => {
        entrees.forEach(e => {
          if (e.isIntersecting) { (e.target as HTMLElement).classList.add('cr-vu'); if (obs.current) obs.current.unobserve(e.target); }
        });
      }, { threshold: 0.1 });
    }
    nouveaux.forEach(n => {
      n.setAttribute('data-obs', '1');
      const parent = n.parentElement;
      const rang = parent ? Array.prototype.indexOf.call(parent.children, n) : 0;
      n.style.setProperty('--d', `${Math.min(rang, 8) * 0.12}s`);
      if (direct) n.classList.add('cr-vu'); else if (obs.current) obs.current.observe(n);
    });
  });
  useEffect(() => () => {
    if (obs.current) { obs.current.disconnect(); obs.current = null; }
    if (racine.current) Array.prototype.forEach.call(racine.current.querySelectorAll('[data-obs]'), (n: Element) => n.removeAttribute('data-obs'));
  }, [racine]);

  // ── Perte de signal : un flash horizontal à intervalles réglables ──
  useEffect(() => {
    if (!c.fxPerte || fige || propre) return;
    let vivant = true;
    let t = 0;
    const planifier = () => {
      const base = (c.fxPerteIntervalle * 1000) / (signal === 'fort' ? 1.7 : 1);
      const delai = base * (c.fxPerteHasard ? 0.6 + Math.random() * 0.8 : 1);
      t = window.setTimeout(() => {
        if (!vivant) return;
        const cible = c.fxPerteZone === 'accueil' ? accueil.current : racine.current;
        lancerPerte(cible, c.fxPerteDuree, Math.min(100, c.fxPerteForce * fort), false);
        t = window.setTimeout(planifier, c.fxPerteDuree + 60);
      }, delai);
    };
    planifier();
    return () => { vivant = false; window.clearTimeout(t); if (racine.current) racine.current.classList.remove('cr-perte'); if (accueil.current) accueil.current.classList.remove('cr-perte'); };
  }, [c.fxPerte, c.fxPerteIntervalle, c.fxPerteDuree, c.fxPerteForce, c.fxPerteZone, c.fxPerteHasard, fige, propre, signal, fort, racine]);

  // ── Compteur de temps (comme un magnétoscope) ──
  useEffect(() => {
    if (!c.compteur || fige || propre) return;
    const debut = Date.now();
    const p2 = (n: number) => (n < 10 ? '0' : '') + n;
    const maj = () => {
      const ms = Date.now() - debut;
      const s = Math.floor(ms / 1000);
      if (temps.current) temps.current.textContent = `${p2(Math.floor(s / 3600))}:${p2(Math.floor(s / 60) % 60)}:${p2(s % 60)}:${p2(Math.floor((ms % 1000) / 40))}`;
    };
    maj();
    const id = window.setInterval(maj, 80);
    return () => window.clearInterval(id);
  }, [c.compteur, fige, propre]);

  useEffect(() => {
    if (!menuOuvert) return;
    const clavier = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenuOuvert(false); };
    window.addEventListener('keydown', clavier);
    return () => window.removeEventListener('keydown', clavier);
  }, [menuOuvert]);

  // Menu en « canaux » : un bref parasite, puis on change de section
  const aller = (id: string) => {
    setMenuOuvert(false);
    const zap = c.fxCanaux && !fige && !propre;
    if (zap) lancerPerte(racine.current, 320, 55, true);
    setTimeout(() => racine.current?.querySelector(`[data-ancre="${id}"]`)?.scrollIntoView({ behavior: fige ? 'auto' : 'smooth', block: 'start' }), zap ? 150 : 60);
  };

  const films = c.films.filter(f => f.titre);
  const prochains = c.prochainement.filter(p => p.titre);
  const atouts = c.atouts.filter(a => a.titre);
  const tarifs = c.tarifs.filter(t => t.nom);
  const horaires = c.horaires.filter(h => h.jour);
  const adresse = c.adresse.trim();

  const voir: Record<SectionCinema, boolean> = {
    programme: c.sections.programme && films.length > 0,
    prochainement: c.sections.prochainement && prochains.length > 0,
    salle: c.sections.salle,
    tarifs: c.sections.tarifs && tarifs.length > 0,
    contact: c.sections.contact,
    horaires: c.sections.horaires && (horaires.length > 0 || !!adresse || !!c.telephone || !!c.courriel),
  };
  const menu: [string, string][] = ([
    ['programme', 'À l’affiche'], ['prochainement', 'Bientôt'], ['salle', 'La salle'], ['tarifs', 'Billets'], ['contact', 'Guichet'], ['horaires', 'Nous trouver'],
  ] as [string, string][]).filter(([id]) => voir[id as SectionCinema]);

  const themeAddon = { primary: rouge, bg: creme, cardBg: creme, border: voile(fond, '55'), text: fond, textDim: voile(fond, 'b3'), fontTitre: SANS, fontTexte: SANS };
  const champsContact = [
    { id: 'nom', type: 'text' as const, label: 'Votre nom', requis: true },
    { id: 'email', type: 'email' as const, label: 'Courriel', requis: true },
    { id: 'telephone', type: 'tel' as const, label: 'Téléphone' },
    ...(c.sujets.length ? [{ id: 'sujet', type: 'select' as const, label: 'Sujet', options: c.sujets }] : []),
    { id: 'message', type: 'textarea' as const, label: 'Votre message', requis: true, largeurPleine: true },
  ];

  const bouton = (creux = false): React.CSSProperties => ({
    fontFamily: police.famille, fontSize: px(mobile ? 20 : 22), letterSpacing: 1.5, textTransform: 'uppercase', cursor: 'pointer', padding: mobile ? '11px 22px' : '12px 30px',
    border: `3px solid ${creux ? jaune : creme}`, borderRadius: 6, background: creux ? 'rgba(0,0,0,.35)' : rouge, color: creux ? jaune : texteSur(rouge),
    boxShadow: creux ? 'none' : `4px 4px 0 ${voile(jaune, 'cc')}`,
  });

  const titreSection = (surtitre: string, t: string, intro: string) => (
    <div className="cr-rev cr-focus" style={{ marginBottom: mobile ? 24 : 36, maxWidth: 780 }}>
      <p style={{ margin: '0 0 6px', fontFamily: MONO, fontSize: mobile ? 20 : 23, letterSpacing: 3, textTransform: 'uppercase', color: jaune }}>▶ {surtitre}</p>
      <h2 className="cr-glitch cr-secousse" style={{ margin: 0, fontFamily: police.famille, fontWeight: 400, fontSize: px(mobile ? 44 : 64), lineHeight: 1.02, letterSpacing: 1, color: creme }}><Ecrit t={t} /><span className="cr-curseur" aria-hidden="true" /></h2>
      {intro && <p style={{ margin: '14px 0 0', fontSize: mobile ? 15.5 : 17, lineHeight: 1.6, color: doux }}>{intro}</p>}
    </div>
  );

  const secPad = mobile ? '52px 16px' : '84px 36px';
  const duoAffiches: [string, string][] = [[rouge, jaune], [cyan, rouge], [jaune, rouge], [cyan, jaune]];
  const classeRacine = ['cr', propre ? 'cr-propre' : '', fige ? 'cr-fige' : '', avecFocus ? 'cr-avecfocus' : '', c.fxPerteDecalage ? 'cr-rgb' : '', c.fxPerteMire ? 'cr-avecmire' : ''].filter(Boolean).join(' ');
  const hauteurHero = isPreview ? (mobile ? 520 : 600) : (mobile ? 560 : 680);
  const flashPage = c.fxPerte && c.fxPerteZone === 'page';
  const etiquetteSignal = signal === 'normal' ? 'NORMAL' : signal === 'fort' ? 'FORT' : 'PROPRE';

  return (
    <div ref={racine} className={classeRacine}
      style={{
        position: 'relative', fontFamily: SANS, color: creme, background: fond, overflowX: 'clip', overflowWrap: 'break-word', minHeight: isPreview ? 700 : '100vh',
        ['--nf' as any]: String(nf), ['--nv' as any]: `${vitesse}s`, ['--lf' as any]: String(lf), ['--vf' as any]: String(vf), ['--bd' as any]: `${c.fxBarreDuree}s`,
        ['--pd' as any]: `${c.fxPerteDuree}ms`, ['--pf' as any]: String(Math.min(1, (c.fxPerteForce / 100) * fort)),
      } as React.CSSProperties}>
      <link rel="stylesheet" href={`https://fonts.googleapis.com/css2?family=${police.lien}&family=VT323&display=swap`} />
      <style>{`
        .cr *, .cr *::before, .cr *::after { box-sizing: border-box; }
        .cr a { color: inherit; }
        .cr button:focus-visible, .cr a:focus-visible, .cr [role="button"]:focus-visible { outline: 3px dashed ${jaune}; outline-offset: 3px; }
        .cr .cr-fx { position: absolute; inset: 0; pointer-events: none; }
        /* ── neige : points clairs et sombres, déplacés par à-coups ── */
        .cr .cr-neige { z-index: 3; overflow: hidden; }
        .cr .cr-neige::before, .cr .cr-neige::after { content: ''; position: absolute; inset: 0; background-size: 200px 200px; }
        .cr .cr-neige::before { background-image: ${TUILE_CLAIRE}; opacity: calc(var(--nf) * .55 * var(--m, 1)); animation: cr-nb var(--nv) steps(1) infinite; }
        .cr .cr-neige::after { background-image: ${TUILE_SOMBRE}; opacity: calc(var(--nf) * .8 * var(--m, 1)); animation: cr-nb2 var(--nv) steps(1) infinite; }
        .cr .cr-lignes { z-index: 4; background: repeating-linear-gradient(0deg, rgba(0,0,0,.6) 0 1px, transparent 1px 3px); opacity: var(--lf); mix-blend-mode: multiply; }
        .cr .cr-vignette { z-index: 5; background: radial-gradient(ellipse at center, transparent 52%, rgba(0,0,0,.85) 100%); opacity: var(--vf); }
        .cr .cr-barre { z-index: 5; top: -22%; bottom: auto; height: 20%; background: linear-gradient(180deg, transparent, rgba(255,255,255,.13) 45%, rgba(255,255,255,.04) 80%, transparent); animation: cr-barre var(--bd) linear infinite; }
        .cr.cr-propre .cr-fx:not(.cr-flash) { display: none; }
        .cr.cr-propre .cr-flash { display: none; }
        /* ── perte de signal ── */
        .cr .cr-flash { z-index: 8; overflow: hidden; opacity: 0; }
        .cr-perte .cr-flash { opacity: 1; }
        .cr .cr-eclat { position: absolute; inset: 0; background: #fff; opacity: 0; }
        .cr-perte .cr-eclat { animation: cr-eclat var(--pd) steps(7, end) both; }
        .cr .cr-neige-bloc { position: absolute; inset: 0; background-image: ${TUILE_CLAIRE}, ${TUILE_SOMBRE}; background-size: 200px 200px, 140px 140px; opacity: 0; }
        .cr-perte .cr-neige-bloc { animation: cr-neigebloc var(--pd) steps(5, end) both; }
        .cr .cr-b { position: absolute; left: -6%; width: 112%; background: linear-gradient(90deg, transparent, rgba(255,255,255,.95) 12%, rgba(210,255,255,.95) 88%, transparent); opacity: 0; mix-blend-mode: screen; }
        .cr-perte .cr-b { animation: cr-b var(--pd) steps(12, end) both; }
        .cr .cr-balai { position: absolute; left: 0; right: 0; height: 12%; top: -14%; background: linear-gradient(180deg, transparent, rgba(255,255,255,.55), transparent); opacity: 0; }
        .cr-perte .cr-balai { animation: cr-balai var(--pd) linear both; }
        .cr .cr-mire { position: absolute; inset: 0; display: none; }
        .cr .cr-mire span { flex: 1; }
        .cr.cr-avecmire.cr-perte .cr-mire, .cr.cr-avecmire .cr-perte .cr-mire { display: flex; animation: cr-mire var(--pd) steps(1) both; }
        .cr .cr-perte.cr-zap .cr-mire, .cr.cr-zap .cr-mire { display: none !important; }
        .cr-perte .cr-secousse { animation: cr-secousse .11s steps(2) infinite; }
        .cr.cr-rgb.cr-perte .cr-glitch, .cr.cr-rgb .cr-perte .cr-glitch { text-shadow: -4px 0 rgba(53,224,255,.85), 4px 0 rgba(255,60,80,.85); }
        .cr .cr-glitch { transition: text-shadow .1s; }
        .cr .cr-film:hover .cr-glitch, .cr .cr-film:focus-within .cr-glitch { text-shadow: -3px 0 rgba(53,224,255,.8), 3px 0 rgba(255,60,80,.8); }
        /* ── mise au point au défilement ── */
        .cr.cr-avecfocus .cr-rev { opacity: 0; }
        .cr.cr-avecfocus .cr-rev.cr-vu { opacity: 1; }
        .cr.cr-avecfocus .cr-vu.cr-focus { animation: cr-focus 1.05s ease-out var(--d, 0s) backwards; }
        .cr .cr-w { display: inline-block; }
        .cr.cr-avecfocus .cr-vu .cr-w { animation: cr-ecrit .5s steps(6, end) var(--wd, 0s) backwards; }
        .cr .cr-curseur { display: inline-block; width: .32em; height: .6em; margin-left: .14em; background: ${jaune}; vertical-align: -.02em; animation: cr-clignote 1s steps(1) infinite; }
        /* ── allumage de la télé ── */
        .cr .cr-avecallumage .cr-ecran { animation: cr-allume .95s cubic-bezier(.2,.7,.2,1) backwards; }
        /* ── décors ── */
        .cr .cr-faisceau { animation: cr-faisceau 2.6s steps(1) infinite; }
        .cr .cr-poussiere { animation: cr-pous 7s ease-in-out infinite; }
        .cr .cr-p1 { animation-duration: 9s; animation-delay: -3s; } .cr .cr-p2 { animation-duration: 11s; animation-delay: -6s; }
        .cr .cr-tourne { animation: cr-tourne 6s linear infinite; }
        .cr .cr-rec { animation: cr-clignote 1.2s steps(1) infinite; }
        .cr .cr-ampA { animation: cr-ampA .9s steps(1) infinite; } .cr .cr-ampB { animation: cr-ampB .9s steps(1) infinite; }
        .cr .cr-defile { animation: cr-defile ${Math.max(18, prochains.length * 7)}s linear infinite; }
        .cr .cr-pellicule:hover .cr-defile { animation-play-state: paused; }
        .cr .cr-onglet { transition: color .2s; }
        .cr .cr-onglet:hover { color: ${jaune}; }
        .cr .cr-film .cr-affiche { transition: transform .35s cubic-bezier(.2,.8,.2,1), box-shadow .35s; }
        .cr .cr-film:hover .cr-affiche { transform: translateY(-8px) rotate(-1.2deg); box-shadow: 0 22px 40px rgba(0,0,0,.6), 0 0 0 3px ${jaune}; }
        .cr .cr-film:hover .cr-neige, .cr .cr-film:focus-within .cr-neige { --m: 1.8; }
        .cr .cr-billet { transition: transform .3s; }
        .cr .cr-billet:hover { transform: rotate(-1.4deg) translateY(-5px); }
        .cr .cr-atout { transition: transform .3s, border-color .3s; }
        .cr .cr-atout:hover { transform: translateY(-5px); border-color: ${jaune}; }
        @keyframes cr-nb { 0% { background-position: 0 0; } 12% { background-position: -37px 61px; } 25% { background-position: 83px -29px; } 37% { background-position: -71px -90px; } 50% { background-position: 44px 38px; } 62% { background-position: -18px -52px; } 75% { background-position: 97px 11px; } 87% { background-position: -60px 74px; } }
        @keyframes cr-nb2 { 0% { background-position: 20px 40px; } 14% { background-position: 91px -33px; } 28% { background-position: -48px 66px; } 42% { background-position: 12px -87px; } 56% { background-position: -92px -9px; } 70% { background-position: 63px 52px; } 84% { background-position: -26px -61px; } }
        @keyframes cr-barre { from { transform: translateY(0); } to { transform: translateY(650%); } }
        @keyframes cr-eclat { 0% { opacity: 0; } 8% { opacity: calc(var(--pf) * .5); } 18% { opacity: 0; } 34% { opacity: calc(var(--pf) * .32); } 46% { opacity: 0; } 70% { opacity: calc(var(--pf) * .22); } 100% { opacity: 0; } }
        @keyframes cr-neigebloc { 0% { opacity: 0; } 6% { opacity: calc(.2 + var(--pf) * .55); background-position: 0 0, 50px 30px; } 30% { opacity: calc(var(--pf) * .55); background-position: 90px -20px, -40px 70px; } 60% { opacity: calc(var(--pf) * .35); background-position: -70px 60px, 30px -50px; } 100% { opacity: 0; } }
        @keyframes cr-b { 0% { opacity: 0; transform: translateX(0); } 10% { opacity: calc(.55 + var(--pf) * .45); transform: translateX(var(--bx)); } 24% { opacity: .15; transform: translateX(calc(var(--bx) * -1)); } 40% { opacity: calc(.45 + var(--pf) * .55); transform: translateX(calc(var(--bx) * .5)); } 56% { opacity: 0; } 72% { opacity: calc(.4 + var(--pf) * .5); transform: translateX(var(--bx)); } 88% { opacity: .1; } 100% { opacity: 0; } }
        @keyframes cr-balai { 0% { opacity: .9; top: -14%; } 100% { opacity: .6; top: 108%; } }
        @keyframes cr-mire { 0% { opacity: 1; } 26% { opacity: 1; } 27% { opacity: 0; } 100% { opacity: 0; } }
        @keyframes cr-secousse { 0% { transform: translateX(calc(var(--pf) * -6px)) skewX(calc(var(--pf) * -1.5deg)); } 50% { transform: translateX(calc(var(--pf) * 5px)); } }
        @keyframes cr-focus { 0% { opacity: 0; filter: blur(12px) contrast(1.8) brightness(1.6); transform: translateX(-10px) skewX(-3deg); } 30% { opacity: .85; filter: blur(6px) contrast(1.4) brightness(1.3); transform: translateX(7px) skewX(2deg); } 62% { opacity: 1; filter: blur(2.5px) brightness(1.1); transform: translateX(-3px); } 100% { opacity: 1; filter: none; transform: none; } }
        @keyframes cr-ecrit { from { clip-path: inset(-10% 100% -10% 0); } to { clip-path: inset(-10% -4% -10% 0); } }
        @keyframes cr-clignote { 0%, 55% { opacity: 1; } 56%, 100% { opacity: 0; } }
        @keyframes cr-allume { 0% { transform: scale(1, .006); filter: brightness(9); } 35% { transform: scale(1, .006); filter: brightness(5); } 70% { transform: scale(1, 1.03); filter: brightness(1.8); } 100% { transform: scale(1, 1); filter: none; } }
        @keyframes cr-faisceau { 0% { opacity: 1; } 18% { opacity: .85; } 30% { opacity: 1; } 55% { opacity: .92; } 72% { opacity: 1; } 86% { opacity: .8; } }
        @keyframes cr-pous { 0%, 100% { transform: translate(0, 0); } 50% { transform: translate(14px, -26px); } }
        @keyframes cr-tourne { to { transform: rotate(360deg); } }
        @keyframes cr-ampA { 0% { opacity: 1; } 50% { opacity: .22; } }
        @keyframes cr-ampB { 0% { opacity: .22; } 50% { opacity: 1; } }
        @keyframes cr-defile { to { transform: translateX(-50%); } }
        .cr.cr-fige *, .cr.cr-fige *::before, .cr.cr-fige *::after { animation: none !important; transition: none !important; }
        .cr.cr-fige .cr-rev { opacity: 1 !important; }
        .cr.cr-fige .cr-flash, .cr.cr-fige .cr-barre { display: none; }
        @media (prefers-reduced-motion: reduce) {
          .cr *, .cr *::before, .cr *::after { animation: none !important; transition: none !important; }
          .cr .cr-rev { opacity: 1 !important; }
          .cr .cr-flash, .cr .cr-barre { display: none; }
        }
      `}</style>

      {/* ── FLASH « PERTE DE SIGNAL » sur toute la page ── */}
      {flashPage && (
        <div aria-hidden="true" style={{ position: isPreview ? 'sticky' : 'fixed', top: 0, left: 0, right: 0, height: 0, zIndex: 60, pointerEvents: 'none' }}>
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: isPreview ? '70vh' : '100vh', overflow: 'hidden', pointerEvents: 'none' }}><Flash mobile={mobile} /></div>
        </div>
      )}

      {/* ── MENU EN « CANAUX » ── */}
      <nav aria-label="Menu principal" style={{ position: isPreview ? 'sticky' : 'fixed', top: 0, left: 0, right: 0, zIndex: 40, background: voile(fond, 'f2'), backdropFilter: 'blur(6px)', WebkitBackdropFilter: 'blur(6px)', borderBottom: `2px solid ${jaune}`, boxShadow: '0 4px 18px rgba(0,0,0,.5)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: mobile ? '8px 14px' : '10px 36px', maxWidth: 1280, margin: '0 auto' }}>
          <button type="button" onClick={() => { setMenuOuvert(false); racine.current?.scrollIntoView({ behavior: fige ? 'auto' : 'smooth', block: 'start' }); }}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: creme, fontFamily: police.famille, fontSize: px(mobile ? 28 : 34), letterSpacing: 1, padding: 0, textAlign: 'left', lineHeight: 1.1, display: 'flex', alignItems: 'center', gap: 10 }}>
            <span className="cr-rec" aria-hidden="true" style={{ width: 11, height: 11, borderRadius: '50%', background: rouge, display: 'inline-block', flexShrink: 0 }} />{c.nom}
          </button>
          {mobile ? (
            <button type="button" aria-label={menuOuvert ? 'Fermer le menu' : 'Ouvrir le menu'} aria-expanded={menuOuvert} onClick={() => setMenuOuvert(o => !o)}
              style={{ background: surface, border: `2px solid ${jaune}`, borderRadius: 6, width: 46, height: 40, cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 5, flexShrink: 0 }}>
              {[0, 1, 2].map(i => <span key={i} style={{ display: 'block', width: 24, height: 3, borderRadius: 2, background: jaune }} />)}
            </button>
          ) : (
            <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
              {menu.map(([id, nom], i) => (
                <button key={id} type="button" className="cr-onglet" onClick={() => aller(id)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: creme, fontFamily: MONO, fontSize: 22, letterSpacing: 1.5, textTransform: 'uppercase', padding: '2px 0' }}>
                  <span style={{ color: jaune }}>{String(i + 1).padStart(2, '0')}</span> {nom}
                </button>
              ))}
            </div>
          )}
        </div>
        {mobile && menuOuvert && (
          <div style={{ background: surface, borderTop: `1px dashed ${voile(creme, '66')}`, padding: '6px 14px 14px', display: 'flex', flexDirection: 'column', maxHeight: '70vh', overflowY: 'auto' }}>
            {menu.map(([id, nom], i) => (
              <button key={id} type="button" onClick={() => aller(id)}
                style={{ textAlign: 'left', background: 'none', border: 'none', borderBottom: `1px dashed ${voile(creme, '44')}`, cursor: 'pointer', color: creme, fontFamily: MONO, fontSize: 24, letterSpacing: 1.5, textTransform: 'uppercase', padding: '11px 4px', display: 'flex', gap: 12 }}>
                <span style={{ color: jaune }}>CH {String(i + 1).padStart(2, '0')}</span>{nom}
              </button>
            ))}
          </div>
        )}
      </nav>
      {!isPreview && <div style={{ height: mobile ? 56 : 62, background: fond }} />}

      {/* ── ACCUEIL : l'écran de la vieille télé ── */}
      <header ref={accueil} data-ancre="accueil" className={c.fxAllumage && !fige && !propre ? 'cr-avecallumage' : ''}
        style={{ position: 'relative', background: fond, padding: mobile ? '14px 10px 30px' : '26px 30px 44px' }}>
        <div className="cr-ecran" style={{ position: 'relative', borderRadius: mobile ? 24 : 38, overflow: 'hidden', minHeight: hauteurHero, border: `${mobile ? 8 : 13}px solid #1d1d27`, boxShadow: `inset 0 0 70px rgba(0,0,0,.9), 0 0 0 2px #2d2d3a, 0 24px 70px rgba(0,0,0,.65)`, background: '#050509', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {c.photoAccueil
            ? <div aria-hidden="true" style={{ position: 'absolute', inset: 0, backgroundImage: fondImage(c.photoAccueil), backgroundSize: 'cover', backgroundPosition: 'center', filter: 'saturate(.85) contrast(1.05)' }} />
            : <SceneSalle rouge={rouge} jaune={jaune} />}
          <div className="cr-fx" aria-hidden="true" style={{ background: 'linear-gradient(180deg, rgba(5,5,9,.55), rgba(5,5,9,.25) 45%, rgba(5,5,9,.7))' }} />
          <Couches />
          <div className="cr-fx cr-vignette" aria-hidden="true" />
          {c.fxBarre && <div className="cr-fx cr-barre" aria-hidden="true" />}
          {c.fxPerte && c.fxPerteZone === 'accueil' && <Flash mobile={mobile} />}

          {/* affichage à l'écran (OSD) */}
          <div aria-hidden="true" style={{ position: 'absolute', zIndex: 6, top: mobile ? 12 : 20, left: mobile ? 14 : 24, right: mobile ? 14 : 24, display: 'flex', justifyContent: 'space-between', fontFamily: MONO, fontSize: mobile ? 22 : 28, letterSpacing: 2, color: '#fff', textShadow: '2px 2px 0 rgba(0,0,0,.7)' }}>
            <span><span className="cr-rec" style={{ color: rouge }}>●</span> {c.osdEtat}</span>
            {c.canal && <span style={{ color: jaune }}>CH {c.canal}</span>}
          </div>
          <div aria-hidden="true" style={{ position: 'absolute', zIndex: 6, bottom: mobile ? 10 : 18, left: mobile ? 14 : 24, right: mobile ? 14 : 24, display: 'flex', justifyContent: 'space-between', fontFamily: MONO, fontSize: mobile ? 20 : 26, letterSpacing: 2, color: '#fff', textShadow: '2px 2px 0 rgba(0,0,0,.7)' }}>
            <span ref={temps}>{c.compteur ? '00:00:00:00' : ''}</span>
            {!mobile && <span style={{ color: cyan }}>VOL ▮▮▮▮▮▯▯</span>}
          </div>

          {/* chapiteau : le nom du cinéma entouré d'ampoules */}
          <div className="cr-rev cr-focus cr-secousse" style={{ position: 'relative', zIndex: 7, textAlign: 'center', padding: mobile ? '56px 14px 52px' : '70px 40px 66px', width: '100%', maxWidth: 1000 }}>
            <p style={{ margin: '0 0 12px', fontFamily: MONO, fontSize: mobile ? 22 : 28, letterSpacing: 3, textTransform: 'uppercase', color: jaune, textShadow: '2px 2px 0 rgba(0,0,0,.8)' }}>{c.surtitre}</p>
            <div style={{ position: 'relative', display: 'inline-block', maxWidth: '100%', padding: mobile ? '26px 22px' : '34px 54px', background: 'rgba(8,6,12,.72)', border: `3px solid ${rouge}`, borderRadius: 8, boxShadow: `0 0 40px ${voile(rouge, '66')}, inset 0 0 30px rgba(0,0,0,.6)` }}>
              {(['t', 'b'] as const).map(p => (
                <React.Fragment key={p}>
                  <div aria-hidden="true" className="cr-ampA" style={{ position: 'absolute', left: 6, right: 6, [p === 't' ? 'top' : 'bottom']: 3, height: 14, backgroundImage: `radial-gradient(circle at 50% 50%, ${jaune} 0 3.6px, ${voile(jaune, '55')} 4.2px 7px, transparent 7.6px)`, backgroundSize: '30px 14px', backgroundRepeat: 'repeat-x' } as React.CSSProperties} />
                  <div aria-hidden="true" className="cr-ampB" style={{ position: 'absolute', left: 6, right: 6, [p === 't' ? 'top' : 'bottom']: 3, height: 14, backgroundImage: `radial-gradient(circle at 50% 50%, ${jaune} 0 3.6px, ${voile(jaune, '55')} 4.2px 7px, transparent 7.6px)`, backgroundSize: '30px 14px', backgroundPosition: '15px 0', backgroundRepeat: 'repeat-x' } as React.CSSProperties} />
                </React.Fragment>
              ))}
              <h1 className="cr-glitch" style={{ margin: 0, fontFamily: police.famille, fontWeight: 400, fontSize: px(mobile ? 56 : 104), lineHeight: 0.98, letterSpacing: 1.5, color: creme, textShadow: `0 0 18px ${voile(jaune, '55')}` }}><Ecrit t={c.titre} /></h1>
            </div>
            <p style={{ margin: mobile ? '20px auto 0' : '26px auto 0', maxWidth: 640, fontSize: mobile ? 15.5 : 18, lineHeight: 1.6, color: creme, textShadow: '0 2px 8px rgba(0,0,0,.9)' }}>{c.intro}</p>
            <div style={{ marginTop: mobile ? 22 : 30, display: 'flex', gap: 14, flexWrap: 'wrap', justifyContent: 'center' }}>
              {c.boutonPrincipal && <button type="button" style={bouton()} onClick={() => aller(voir.programme ? 'programme' : 'contact')}>{c.boutonPrincipal}</button>}
              {c.boutonSecondaire && <button type="button" style={bouton(true)} onClick={() => aller(voir.contact ? 'contact' : 'horaires')}>{c.boutonSecondaire}</button>}
            </div>
          </div>
        </div>
      </header>

      {/* ── À L'AFFICHE ── */}
      {voir.programme && (
        <section data-ancre="programme" style={{ position: 'relative', background: fond, padding: secPad }}>
          <Couches doux lignes={false} />
          <div style={{ position: 'relative', zIndex: 2, maxWidth: 1240, margin: '0 auto' }}>
            {titreSection('Programmation', c.titreProgramme, c.texteProgramme)}
            <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'repeat(auto-fill, minmax(150px, 1fr))' : 'repeat(auto-fill, minmax(250px, 1fr))', gap: mobile ? 18 : 34 }}>
              {films.map((f, i) => {
                const duo = duoAffiches[i % duoAffiches.length];
                return (
                  <article key={i} className="cr-film cr-rev cr-focus" style={{ minWidth: 0 }}>
                    <div className="cr-affiche" style={{ position: 'relative', paddingBottom: '150%', borderRadius: 8, overflow: 'hidden', border: `3px solid ${creme}`, background: surface, boxShadow: '0 12px 30px rgba(0,0,0,.55)' }}>
                      {f.photo
                        ? <div aria-hidden="true" style={{ position: 'absolute', inset: 0, backgroundImage: fondImage(f.photo), backgroundSize: 'cover', backgroundPosition: 'center' }} />
                        : <Affiche motif={f.motif} c1={duo[0]} c2={duo[1]} fond={fond} />}
                      <Couches />
                      {f.etiquette && <span style={{ position: 'absolute', zIndex: 6, top: 10, left: 8, maxWidth: 'calc(100% - 16px)', transform: 'rotate(-3deg)', background: jaune, color: texteSur(jaune), fontFamily: MONO, fontSize: mobile ? 17 : 20, lineHeight: 1.1, letterSpacing: 1, textTransform: 'uppercase', padding: '2px 9px', boxShadow: '2px 3px 0 rgba(0,0,0,.55)' }}>{f.etiquette}</span>}
                      <div style={{ position: 'absolute', zIndex: 6, left: 0, right: 0, bottom: 0, padding: mobile ? '40px 10px 10px' : '60px 14px 14px', background: 'linear-gradient(180deg, transparent, rgba(5,5,9,.92) 62%)' }}>
                        <h3 className="cr-glitch" style={{ margin: 0, fontFamily: police.famille, fontWeight: 400, fontSize: px(mobile ? 26 : 34), lineHeight: 1.02, letterSpacing: 1, color: creme }}>{f.titre}</h3>
                        {(f.genre || f.duree) && <p style={{ margin: '4px 0 0', fontFamily: MONO, fontSize: mobile ? 17 : 20, letterSpacing: 1, color: cyan, lineHeight: 1.15 }}>{f.genre}{f.genre && f.duree ? ' · ' : ''}<span style={{ whiteSpace: 'nowrap' }}>{f.duree}</span></p>}
                      </div>
                    </div>
                    {f.resume && <p style={{ margin: '14px 2px 8px', fontSize: mobile ? 13.5 : 15, lineHeight: 1.55, color: doux }}>{f.resume}</p>}
                    {f.seances && <p style={{ margin: '0 2px', fontFamily: MONO, fontSize: mobile ? 19 : 22, lineHeight: 1.3, letterSpacing: 0.5, color: jaune }}>🎟 {f.seances}</p>}
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ── PROCHAINEMENT : bande de pellicule qui défile ── */}
      {voir.prochainement && (
        <section data-ancre="prochainement" style={{ position: 'relative', background: surface, padding: secPad, overflow: 'hidden' }}>
          <Couches doux lignes={false} />
          <div style={{ position: 'relative', zIndex: 2, maxWidth: 1240, margin: '0 auto' }}>
            {titreSection('Bientôt en salle', c.titreProchainement, c.texteProchainement)}
          </div>
          <div className="cr-pellicule cr-rev cr-focus" style={{ position: 'relative', zIndex: 2, background: '#050509', padding: '10px 0', margin: mobile ? '0 -16px' : '0 -36px', overflowX: fige ? 'auto' : 'hidden' }}>
            <div aria-hidden="true" style={{ height: 10, backgroundImage: `linear-gradient(90deg, ${creme} 14px, transparent 14px)`, backgroundSize: '30px 10px', opacity: 0.85, marginBottom: 10 }} />
            <div style={{ display: 'flex', width: fige ? 'auto' : 'max-content' }} className={fige ? '' : 'cr-defile'}>
              {(fige ? [prochains] : [prochains, prochains]).map((lst, k) => (
                <div key={k} style={{ display: 'flex', gap: 14, paddingRight: 14 }} aria-hidden={k === 1 ? true : undefined}>
                  {lst.map((p, i) => (
                    <div key={i} style={{ width: mobile ? 230 : 300, flexShrink: 0, border: `2px solid ${voile(creme, '88')}`, background: fond, padding: mobile ? '14px 14px' : '18px 20px', position: 'relative' }}>
                      <p style={{ margin: '0 0 6px', fontFamily: MONO, fontSize: mobile ? 20 : 23, letterSpacing: 1, color: cyan }}>{String(i + 1).padStart(2, '0')} · {p.date}</p>
                      <p style={{ margin: 0, fontFamily: police.famille, fontSize: px(mobile ? 26 : 32), lineHeight: 1.05, letterSpacing: 0.5, color: creme }}>{p.titre}</p>
                    </div>
                  ))}
                </div>
              ))}
            </div>
            <div aria-hidden="true" style={{ height: 10, backgroundImage: `linear-gradient(90deg, ${creme} 14px, transparent 14px)`, backgroundSize: '30px 10px', opacity: 0.85, marginTop: 10 }} />
          </div>
        </section>
      )}

      {/* ── LA SALLE ── */}
      {voir.salle && (
        <section data-ancre="salle" style={{ position: 'relative', background: fond, padding: secPad }}>
          <Couches doux lignes={false} />
          <div style={{ position: 'relative', zIndex: 2, maxWidth: 1240, margin: '0 auto', display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'minmax(0, 1.25fr) minmax(0, 1fr)', gap: mobile ? 30 : 56, alignItems: 'start' }}>
            <div>
              {titreSection('Notre salle', c.titreSalle, c.texteSalle)}
              {atouts.length > 0 && (
                <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'repeat(2, minmax(0, 1fr))', gap: 16 }}>
                  {atouts.map((a, i) => (
                    <div key={i} className="cr-atout cr-rev cr-focus" style={{ border: `2px solid ${voile(creme, '44')}`, background: surface, padding: '16px 18px', borderRadius: 6 }}>
                      <div style={{ fontSize: 30, lineHeight: 1 }}>{a.emoji}</div>
                      <h3 style={{ margin: '8px 0 4px', fontFamily: police.famille, fontWeight: 400, fontSize: px(mobile ? 26 : 30), letterSpacing: 0.5, color: jaune }}>{a.titre}</h3>
                      <p style={{ margin: 0, fontSize: 14.5, lineHeight: 1.55, color: doux }}>{a.texte}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="cr-rev cr-focus" style={{ position: 'relative', paddingBottom: mobile ? '75%' : '120%', borderRadius: 28, overflow: 'hidden', border: '10px solid #1d1d27', boxShadow: '0 0 0 2px #2d2d3a, 0 20px 50px rgba(0,0,0,.6)', background: '#050509' }}>
              {c.photoSalle
                ? <div aria-hidden="true" style={{ position: 'absolute', inset: 0, backgroundImage: fondImage(c.photoSalle), backgroundSize: 'cover', backgroundPosition: 'center' }} />
                : <div aria-hidden="true" style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: `radial-gradient(circle at 50% 40%, ${voile(rouge, '55')}, #050509 70%)` }}><Bobine couleur={jaune} taille={mobile ? 150 : 210} /></div>}
              <Couches />
              <div className="cr-fx cr-vignette" aria-hidden="true" />
            </div>
          </div>
        </section>
      )}

      {/* ── LES BILLETS ── */}
      {voir.tarifs && (
        <section data-ancre="tarifs" style={{ position: 'relative', background: surface, padding: secPad }}>
          <Couches doux lignes={false} />
          <div style={{ position: 'relative', zIndex: 2, maxWidth: 1240, margin: '0 auto' }}>
            {titreSection('Guichet', c.titreTarifs, c.texteTarifs)}
            <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'repeat(auto-fit, minmax(340px, 1fr))', gap: mobile ? 18 : 26 }}>
              {tarifs.map((t, i) => (
                <div key={i} className="cr-billet cr-rev cr-focus" style={{ position: 'relative', display: 'flex', background: creme, color: fond, borderRadius: 8, boxShadow: '0 10px 24px rgba(0,0,0,.5)' }}>
                  <span aria-hidden="true" style={{ position: 'absolute', top: -11, right: 109, width: 22, height: 22, borderRadius: '50%', background: surface }} />
                  <span aria-hidden="true" style={{ position: 'absolute', bottom: -11, right: 109, width: 22, height: 22, borderRadius: '50%', background: surface }} />
                  <div style={{ flex: 1, minWidth: 0, padding: mobile ? '16px 16px' : '20px 24px' }}>
                    <p style={{ margin: 0, fontFamily: MONO, fontSize: 19, letterSpacing: 2, textTransform: 'uppercase', color: rouge }}>★ Admission</p>
                    <h3 style={{ margin: '2px 0 2px', fontFamily: police.famille, fontWeight: 400, fontSize: px(mobile ? 28 : 34), lineHeight: 1.05, color: fond }}>{t.nom}</h3>
                    {t.detail && <p style={{ margin: 0, fontSize: 13.5, color: voile(fond, 'bb') }}>{t.detail}</p>}
                  </div>
                  <div style={{ width: 120, flexShrink: 0, borderLeft: `3px dashed ${voile(fond, '66')}`, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '8px 6px' }}>
                    <span style={{ fontFamily: police.famille, fontSize: px(mobile ? 38 : 44), lineHeight: 1, color: rouge, textAlign: 'center' }}>{t.prix}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── AU GUICHET (formulaire de contact) ── */}
      {voir.contact && (
        <section data-ancre="contact" style={{ position: 'relative', background: fond, padding: secPad }}>
          <Couches doux lignes={false} />
          <div style={{ position: 'relative', zIndex: 2, maxWidth: 820, margin: '0 auto' }}>
            {titreSection('Écrivez-nous', c.titreContact, c.texteContact)}
            <div className="cr-rev cr-focus" style={{ background: creme, color: fond, borderRadius: 8, border: `3px solid ${creme}`, boxShadow: `8px 8px 0 ${voile(rouge, 'aa')}`, overflow: 'hidden' }}>
              <div style={{ background: rouge, color: texteSur(rouge), fontFamily: MONO, fontSize: 22, letterSpacing: 3, textTransform: 'uppercase', padding: '6px 18px' }}>★ Guichet · Message</div>
              <div style={{ padding: mobile ? '18px 14px 22px' : '26px 30px 32px' }}>
                <AddonContactVitrine
                  isMobile={mobile}
                  theme={{ ...themeAddon, taille: 'grand' }}
                  data={{
                    titre: '',
                    champs: champsContact,
                    boutonTexte: c.boutonContact,
                    messageSuccesTitre: c.succesTitre,
                    messageSuccesTexte: c.succesTexte,
                    messageSuccesEmoji: '🎟️',
                    endpoint: '/api/vitrines-contact',
                    vendeurId: vendeurId || 0,
                    templateId: 'vitrine-cinema',
                  }}
                />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ── HORAIRES ET CONTACT ── */}
      {voir.horaires && (
        <section data-ancre="horaires" style={{ position: 'relative', background: surface, padding: mobile ? '44px 16px' : '64px 36px' }}>
          <div style={{ position: 'relative', zIndex: 2, maxWidth: 1100, margin: '0 auto' }}>
            {titreSection('Infos', c.titreHoraires, '')}
            <div className="cr-rev cr-focus" style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'repeat(auto-fit, minmax(260px, 1fr))', gap: 0, border: `2px solid ${voile(creme, '55')}`, background: fond }}>
              {horaires.length > 0 && (
                <div style={{ padding: '18px 22px', borderRight: mobile ? 'none' : `1px solid ${voile(creme, '33')}`, borderBottom: mobile ? `1px solid ${voile(creme, '33')}` : 'none' }}>
                  <p style={{ margin: '0 0 8px', fontFamily: MONO, fontSize: 22, letterSpacing: 2, textTransform: 'uppercase', color: jaune }}>Heures d’ouverture</p>
                  {horaires.map((h, i) => (
                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, padding: '3px 0', fontSize: 15 }}>
                      <span>{h.jour}</span><strong style={{ textAlign: 'right' }}>{h.heures}</strong>
                    </div>
                  ))}
                </div>
              )}
              {adresse && (
                <div style={{ padding: '18px 22px', borderRight: mobile ? 'none' : `1px solid ${voile(creme, '33')}`, borderBottom: mobile ? `1px solid ${voile(creme, '33')}` : 'none' }}>
                  <p style={{ margin: '0 0 8px', fontFamily: MONO, fontSize: 22, letterSpacing: 2, textTransform: 'uppercase', color: jaune }}>Adresse</p>
                  <p style={{ margin: 0, fontSize: 15, lineHeight: 1.5 }}>{adresse}</p>
                </div>
              )}
              {(c.telephone || c.courriel) && (
                <div style={{ padding: '18px 22px' }}>
                  <p style={{ margin: '0 0 8px', fontFamily: MONO, fontSize: 22, letterSpacing: 2, textTransform: 'uppercase', color: jaune }}>Contact</p>
                  {c.telephone && <p style={{ margin: '0 0 4px', fontSize: 15 }}>☎ <a href={lienTel(c.telephone)}>{c.telephone}</a></p>}
                  {c.courriel && <p style={{ margin: 0, fontSize: 15, overflowWrap: 'anywhere' }}>✉ <a href={`mailto:${c.courriel}`}>{c.courriel}</a></p>}
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* ── RÉSERVATION ET ABONNEMENT (add-ons) ── */}
      <AddonsReservationVitrine siteId={siteId} reservationActive={reservationActive} abonnementActif={abonnementActif}
        idReservation="cr-reserver" idAbonnement="cr-abonnements" theme={themeAddon} />

      {/* ── PUB SPONSOR (add-on) ── */}
      {pubActive && !!vendeurId && (
        <div style={{ maxWidth: 1100, margin: '0 auto', padding: '10px 16px 30px' }}>
          <div style={{ background: creme, border: `2px solid ${creme}`, padding: 16, borderRadius: 6 }}>
            <AddonPubSponsor theme={themeAddon} data={{ siteId: vendeurId, gestionnaireId: vendeurId, pubActive, categorieSite: 'general', titreLabel: 'Nos partenaires' }} />
          </div>
        </div>
      )}

      <footer style={{ background: '#050509', color: creme, textAlign: 'center', padding: mobile ? '28px 16px' : '38px 40px', borderTop: `3px solid ${rouge}` }}>
        {!!vendeurId && (
          <div style={{ maxWidth: 900, margin: '0 auto 20px', textAlign: 'left' }}>
            <BoutiqueInfolettre gestionnaireId={vendeurId} couleur={rouge}
              theme={{ titre: creme, doux: voile(creme, 'bb'), bord: voile(creme, '55'), champFond: '#ffffff', champBord: voile(creme, '88'), champTexte: '#111111', boutonTexte: texteSur(rouge) }} />
          </div>
        )}
        <p style={{ margin: 0, fontSize: 14, lineHeight: 1.4 }}>© {new Date().getFullYear()} {c.nom}{c.piedDePage ? ` — ${c.piedDePage}` : ''}</p>
        {!cacherBadge && <p style={{ margin: '6px 0 0', fontSize: 12.5, opacity: 0.7, lineHeight: 1.3 }}>Propulsé par <strong>e-Vend Studio</strong></p>}
      </footer>

      {/* ── BOUTON « SIGNAL » (le visiteur choisit : normal, fort ou propre) ── */}
      {c.fxBoutonSignal && (
        <div style={{ position: isPreview ? 'sticky' : 'fixed', bottom: 0, left: 0, height: 0, zIndex: 70 }}>
          <button type="button" onClick={changerSignal} aria-label={`Effets de télévision : ${etiquetteSignal.toLowerCase()}. Toucher pour changer.`}
            style={{ position: 'absolute', left: 12, bottom: 12, background: 'rgba(5,5,9,.92)', color: creme, border: `2px solid ${jaune}`, borderRadius: 6, padding: '4px 12px', cursor: 'pointer', fontFamily: MONO, fontSize: 20, letterSpacing: 1.5, boxShadow: '0 4px 14px rgba(0,0,0,.6)', whiteSpace: 'nowrap' }}>
            📺 {mobile ? '' : 'SIGNAL : '}<span style={{ color: jaune }}>{etiquetteSignal}</span>
          </button>
        </div>
      )}
    </div>
  );
}