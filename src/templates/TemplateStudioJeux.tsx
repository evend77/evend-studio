// CHEMIN : src/templates/TemplateStudioJeux.tsx
// e-Vend Studio — Template « Studio de jeux » (vitrine-studiojeux)
// Style « Forge néon » : une ville futuriste dans la brume verte. Brume vivante, lucioles, voyants rouges qui clignotent,
// titre « forgé » lettre par lettre et cartes de jeux holographiques qui s'inclinent et se retournent en fiche.
// TOUT est configurable par le gestionnaire. Le contenu est enregistré dans config.studiojeux du site.
// Add-ons branchés ici : Contact, Réservation/Abonnement, Pub sponsor, « Cacher Propulsé par », Infolettre.
// Les politiques sont ajoutées sous le site par SitePreview (PolitiquesVitrine).

import React, { useEffect, useMemo, useRef, useState } from 'react';
import AddonContactVitrine from '../addons/contact/AddonContactVitrine';
import AddonPubSponsor from '../addons/pub-sponsor/AddonPubSponsor';
import AddonsReservationVitrine, { PropsReservationVitrine } from '../addons/vitrine/AddonsReservationVitrine';
import BoutiqueInfolettre from '../components/BoutiqueInfolettre';
import { completer, lienWeb, texteSur, useCacherBadge, useLargeur, voile } from './communVitrine';
import { Avatar, Couverture, MOTIFS_JEU, Ville, alea } from './DessinsStudioJeux';
import type { MotifJeu } from './DessinsStudioJeux';

// ─── TYPES ─────────────────────────────────────────────────────────

export type PoliceStudioJeux = 'playfair' | 'orbitron' | 'chakra';
export type SectionStudioJeux = 'jeux' | 'equipe' | 'actualites' | 'presse' | 'carrieres' | 'contact';
export type StatutJeu = 'disponible' | 'acces' | 'developpement' | 'bientot';
export type VitesseEffet = 'lente' | 'normale' | 'rapide';

export interface StatJeu { nom: string; valeur: number; }
export interface JeuStudio { titre: string; genre: string; statut: StatutJeu; plateformes: string; date: string; resume: string; motif: MotifJeu; photo: string; stats: StatJeu[]; lien: string; texteLien: string; }
export interface ChiffreStudio { valeur: string; nom: string; }
export interface MembreStudio { nom: string; role: string; photo: string; }
export interface ActuStudio { etiquette: string; date: string; titre: string; texte: string; lien: string; }
export interface PresseStudio { media: string; date: string; citation: string; lien: string; }
export interface PosteStudio { titre: string; lieu: string; type: string; texte: string; lien: string; }
export interface LienStudio { nom: string; url: string; }

export interface ConfigStudioJeux {
  nom: string;
  surtitre: string;
  titre: string;
  accroche: string;
  boutonPrincipal: string;
  boutonSecondaire: string;
  photoAccueil: string;

  titreJeux: string;
  texteJeux: string;
  jeux: JeuStudio[];

  titreEquipe: string;
  texteEquipe: string;
  chiffres: ChiffreStudio[];
  membres: MembreStudio[];

  titreActus: string;
  texteActus: string;
  actualites: ActuStudio[];

  titrePresse: string;
  textePresse: string;
  presse: PresseStudio[];
  texteKit: string;
  lienKit: string;
  courrielPresse: string;

  titreCarrieres: string;
  texteCarrieres: string;
  postes: PosteStudio[];
  texteSpontanee: string;

  titreContact: string;
  texteContact: string;
  boutonContact: string;
  succesTitre: string;
  succesTexte: string;
  sujets: string[];

  adresse: string;
  telephone: string;
  courriel: string;
  liens: LienStudio[];

  // Effets (tout est réglable)
  animations: boolean;
  fxBrume: boolean;
  fxBrumeForce: number;
  fxBrumeVitesse: VitesseEffet;
  fxParticules: boolean;
  fxParticulesNombre: number;
  fxVoyants: boolean;
  fxVoyantsNombre: number;
  fxTitre: boolean;
  fxTitreVitesse: VitesseEffet;
  fxTitreEtincelles: boolean;
  fxLueur: boolean;
  fxLueurForce: number;
  fxCartes: boolean;
  fxCartesInclinaison: boolean;
  fxCartesIrise: number;
  fxApparition: boolean;
  fxBoutonCalme: boolean;
  fxCalmeDefaut: boolean;

  police: PoliceStudioJeux;
  couleurFond: string;
  couleurSurface: string;
  couleurTexte: string;
  couleurNeon: string;
  couleurRouge: string;
  couleurBrume: string;

  sections: Record<SectionStudioJeux, boolean>;
  piedDePage: string;
}

export const POLICES_STUDIOJEUX: Record<PoliceStudioJeux, { nom: string; famille: string; lien: string; echelle: number }> = {
  playfair: { nom: 'Playfair Display (grande serif élégante)', famille: "'Playfair Display', Georgia, 'Times New Roman', serif", lien: 'Playfair+Display:wght@500', echelle: 1 },
  orbitron: { nom: 'Orbitron (techno, futuriste)', famille: "'Orbitron', 'Segoe UI', system-ui, sans-serif", lien: 'Orbitron:wght@500', echelle: 0.7 },
  chakra: { nom: 'Chakra Petch (jeu vidéo, anguleuse)', famille: "'Chakra Petch', 'Segoe UI', system-ui, sans-serif", lien: 'Chakra+Petch:wght@500', echelle: 0.92 },
};

export const SECTIONS_STUDIOJEUX: [SectionStudioJeux, string][] = [
  ['jeux', 'Nos jeux'], ['equipe', 'Le studio (équipe)'], ['actualites', 'Actualités'], ['presse', 'Presse'], ['carrieres', 'Carrières'], ['contact', 'Contact (formulaire)'],
];

export const STATUTS_JEU: [StatutJeu, string][] = [
  ['disponible', 'Disponible'], ['acces', 'Accès anticipé'], ['developpement', 'En développement'], ['bientot', 'Bientôt'],
];

export const CONFIG_STUDIOJEUX_DEFAUT: ConfigStudioJeux = {
  nom: 'Lueur Verte Studio',
  surtitre: 'Studio indépendant de jeux vidéo',
  titre: 'Nous forgeons des mondes à explorer.',
  accroche: 'Nous ne faisons pas que des jeux. Nous construisons des univers qui attendent d’être explorés.',
  boutonPrincipal: 'Découvrir nos jeux',
  boutonSecondaire: 'Rejoindre l’équipe',
  photoAccueil: '',

  titreJeux: 'Nos dernières créations',
  texteJeux: 'Survolez une carte pour la faire briller. Touchez-la pour la retourner et lire la fiche du jeu.',
  jeux: [
    { titre: 'Cendres d’Aurore', genre: 'Aventure et exploration', statut: 'disponible', plateformes: 'PC · Switch', date: 'Disponible maintenant', resume: 'Une forêt qui s’éclaire la nuit et une voyageuse qui cherche la source de la lumière.', motif: 'foret', photo: '', stats: [{ nom: 'Exploration', valeur: 92 }, { nom: 'Histoire', valeur: 85 }, { nom: 'Combat', valeur: 45 }, { nom: 'Rejouabilité', valeur: 70 }], lien: '', texteLien: 'Jouer maintenant' },
    { titre: 'Tour Zéro', genre: 'Action et infiltration', statut: 'developpement', plateformes: 'PC · PS5', date: 'Hiver 2027', resume: 'Grimpez une tour sans fin, étage après étage, en évitant les yeux de la ville.', motif: 'citadelle', photo: '', stats: [{ nom: 'Action', valeur: 88 }, { nom: 'Infiltration', valeur: 76 }, { nom: 'Histoire', valeur: 60 }, { nom: 'Difficulté', valeur: 80 }], lien: '', texteLien: 'Liste de souhaits' },
    { titre: 'Orbe', genre: 'Casse-tête atmosphérique', statut: 'acces', plateformes: 'PC · Mobile', date: 'Accès anticipé', resume: 'Faites tourner des anneaux de lumière pour réveiller une machine ancienne.', motif: 'orbe', photo: '', stats: [{ nom: 'Réflexion', valeur: 95 }, { nom: 'Ambiance', valeur: 90 }, { nom: 'Rythme', valeur: 35 }, { nom: 'Durée de vie', valeur: 55 }], lien: '', texteLien: 'Essayer le jeu' },
    { titre: 'Dôme 9', genre: 'Stratégie de survie', statut: 'bientot', plateformes: 'PC', date: 'Automne 2027', resume: 'Gérez la dernière colonie sous un dôme, pendant que la brume monte au-dehors.', motif: 'vaisseau', photo: '', stats: [{ nom: 'Stratégie', valeur: 90 }, { nom: 'Gestion', valeur: 82 }, { nom: 'Tension', valeur: 78 }, { nom: 'Histoire', valeur: 50 }], lien: '', texteLien: 'Suivre le jeu' },
  ],

  titreEquipe: 'Le studio',
  texteEquipe: 'Nous sommes une petite équipe de créateurs, de programmeurs et d’artistes. Nous aimons les mondes silencieux, les lumières dans la nuit et les histoires qu’on découvre sans qu’on nous les raconte.',
  chiffres: [{ valeur: '12', nom: 'personnes passionnées' }, { valeur: '4', nom: 'jeux en cours' }, { valeur: '2019', nom: 'année de fondation' }],
  membres: [
    { nom: 'Camille Roy', role: 'Direction créative', photo: '' },
    { nom: 'Samuel Tremblay', role: 'Programmation', photo: '' },
    { nom: 'Inès Bouchard', role: 'Direction artistique', photo: '' },
    { nom: 'Louis Gagnon', role: 'Musique et sons', photo: '' },
  ],

  titreActus: 'Les dernières nouvelles',
  texteActus: 'Mises à jour, annonces et coulisses du studio.',
  actualites: [
    { etiquette: 'Annonce', date: '12 novembre', titre: 'Dôme 9 se dévoile', texte: 'Premier aperçu de notre jeu de stratégie sous la brume : l’ambiance, la colonie et la musique.', lien: '' },
    { etiquette: 'Mise à jour', date: '28 octobre', titre: 'Cendres d’Aurore : version 1.3', texte: 'Nouvelle zone à explorer, mode photo et plusieurs améliorations demandées par la communauté.', lien: '' },
    { etiquette: 'Coulisses', date: '3 octobre', titre: 'Comment on fabrique la lumière', texte: 'Notre équipe artistique raconte comment les forêts lumineuses prennent vie, étape par étape.', lien: '' },
  ],

  titrePresse: 'Ce qu’on en dit',
  textePresse: 'Exemples d’avis (à remplacer par vos vrais articles).',
  presse: [
    { media: 'Le Pixel Quotidien', date: 'Novembre', citation: 'Une forêt qui respire et une musique qui reste en tête longtemps après avoir éteint l’écran.', lien: '' },
    { media: 'Revue Manette', date: 'Octobre', citation: 'Un petit studio qui sait exactement ce qu’il veut raconter. L’ambiance est splendide.', lien: '' },
    { media: 'Joueurs de Nuit', date: 'Septembre', citation: 'Rarement un jeu indépendant aura été aussi beau à regarder et aussi doux à parcourir.', lien: '' },
  ],
  texteKit: 'Télécharger le kit de presse',
  lienKit: '',
  courrielPresse: '',

  titreCarrieres: 'Rejoignez l’équipe',
  texteCarrieres: 'Nous cherchons des gens curieux, patients et amoureux des jeux. Voici les postes ouverts.',
  postes: [
    { titre: 'Programmeur ou programmeuse de gameplay', lieu: 'Télétravail ou sur place', type: 'Temps plein', texte: 'Vous construisez les mécaniques de nos prochains jeux avec une équipe à taille humaine.', lien: '' },
    { titre: 'Artiste d’environnements 3D', lieu: 'Télétravail ou sur place', type: 'Temps plein', texte: 'Vous créez des lieux qui donnent envie d’être explorés, du premier croquis au jeu final.', lien: '' },
    { titre: 'Stage en conception de jeux', lieu: 'Sur place', type: 'Stage', texte: 'Un stage pour apprendre le métier au cœur d’un vrai studio.', lien: '' },
  ],
  texteSpontanee: 'Aucun poste ne vous correspond ? Envoyez-nous quand même une candidature spontanée.',

  titreContact: 'Parlons-en',
  texteContact: 'Une question, un partenariat, une demande de presse ou une candidature ? Écrivez-nous.',
  boutonContact: 'Envoyer le message',
  succesTitre: 'Message reçu !',
  succesTexte: 'Merci de nous avoir écrit. Nous vous répondons très bientôt.',
  sujets: ['Question générale', 'Presse', 'Carrières', 'Partenariat'],

  adresse: '',
  telephone: '',
  courriel: '',
  liens: [],

  animations: true,
  fxBrume: true,
  fxBrumeForce: 70,
  fxBrumeVitesse: 'normale',
  fxParticules: true,
  fxParticulesNombre: 28,
  fxVoyants: true,
  fxVoyantsNombre: 4,
  fxTitre: true,
  fxTitreVitesse: 'normale',
  fxTitreEtincelles: true,
  fxLueur: true,
  fxLueurForce: 60,
  fxCartes: true,
  fxCartesInclinaison: true,
  fxCartesIrise: 55,
  fxApparition: true,
  fxBoutonCalme: true,
  fxCalmeDefaut: false,

  police: 'playfair',
  couleurFond: '#020605',
  couleurSurface: '#07130e',
  couleurTexte: '#d3f9a8',
  couleurNeon: '#46f08a',
  couleurRouge: '#ff3b4a',
  couleurBrume: '#1f9d62',

  sections: { jeux: true, equipe: true, actualites: true, presse: true, carrieres: true, contact: true },
  piedDePage: 'Tous droits réservés.',
};

const COULEURS: (keyof ConfigStudioJeux)[] = ['couleurFond', 'couleurSurface', 'couleurTexte', 'couleurNeon', 'couleurRouge', 'couleurBrume'];
const estCouleur = (v: any) => typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v);
const texte = (v: any, d: string) => (typeof v === 'string' ? v : d);
const liste = (v: any): any[] => (Array.isArray(v) ? v.filter(x => x && typeof x === 'object') : []);
const borne = (v: any, mini: number, maxi: number, d: number) => (typeof v === 'number' && isFinite(v) ? Math.max(mini, Math.min(maxi, v)) : d);
const vrai = (v: any, d: boolean) => (typeof v === 'boolean' ? v : d);
const vitesse = (v: any): VitesseEffet => (v === 'lente' || v === 'rapide' ? v : 'normale');
const estCourriel = (v: string) => /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/.test(v.trim());

export function completerStudioJeux(c: any): ConfigStudioJeux {
  const d = CONFIG_STUDIOJEUX_DEFAUT;
  const r = completer(d, c) as any;
  const s: any = { ...r };
  COULEURS.forEach(k => { if (!estCouleur(r[k])) s[k] = (d as any)[k]; });
  if (!(r.police in POLICES_STUDIOJEUX)) s.police = d.police;
  s.fxBrumeForce = borne(r.fxBrumeForce, 0, 100, d.fxBrumeForce);
  s.fxBrumeVitesse = vitesse(r.fxBrumeVitesse);
  s.fxParticulesNombre = Math.round(borne(r.fxParticulesNombre, 0, 60, d.fxParticulesNombre));
  s.fxVoyantsNombre = Math.round(borne(r.fxVoyantsNombre, 0, 6, d.fxVoyantsNombre));
  s.fxTitreVitesse = vitesse(r.fxTitreVitesse);
  s.fxLueurForce = borne(r.fxLueurForce, 0, 100, d.fxLueurForce);
  s.fxCartesIrise = borne(r.fxCartesIrise, 0, 100, d.fxCartesIrise);
  (['animations', 'fxBrume', 'fxParticules', 'fxVoyants', 'fxTitre', 'fxTitreEtincelles', 'fxLueur', 'fxCartes', 'fxCartesInclinaison', 'fxApparition', 'fxBoutonCalme', 'fxCalmeDefaut'] as (keyof ConfigStudioJeux)[])
    .forEach(k => { s[k] = vrai(r[k], (d as any)[k]); });
  const motifs = MOTIFS_JEU.map(m => m[0]);
  const statuts = STATUTS_JEU.map(m => m[0]);
  s.jeux = liste(r.jeux).slice(0, 12).map(x => ({
    titre: texte(x.titre, ''), genre: texte(x.genre, ''), statut: statuts.indexOf(x.statut) >= 0 ? x.statut : 'disponible', plateformes: texte(x.plateformes, ''), date: texte(x.date, ''), resume: texte(x.resume, ''),
    motif: motifs.indexOf(x.motif) >= 0 ? x.motif : 'aucun', photo: texte(x.photo, ''), lien: texte(x.lien, ''), texteLien: texte(x.texteLien, ''),
    stats: liste(x.stats).slice(0, 5).map(y => ({ nom: texte(y.nom, ''), valeur: Math.round(borne(y.valeur, 0, 100, 50)) })),
  }));
  s.chiffres = liste(r.chiffres).slice(0, 4).map(x => ({ valeur: texte(x.valeur, ''), nom: texte(x.nom, '') }));
  s.membres = liste(r.membres).slice(0, 12).map(x => ({ nom: texte(x.nom, ''), role: texte(x.role, ''), photo: texte(x.photo, '') }));
  s.actualites = liste(r.actualites).slice(0, 12).map(x => ({ etiquette: texte(x.etiquette, ''), date: texte(x.date, ''), titre: texte(x.titre, ''), texte: texte(x.texte, ''), lien: texte(x.lien, '') }));
  s.presse = liste(r.presse).slice(0, 9).map(x => ({ media: texte(x.media, ''), date: texte(x.date, ''), citation: texte(x.citation, ''), lien: texte(x.lien, '') }));
  s.postes = liste(r.postes).slice(0, 12).map(x => ({ titre: texte(x.titre, ''), lieu: texte(x.lieu, ''), type: texte(x.type, ''), texte: texte(x.texte, ''), lien: texte(x.lien, '') }));
  s.liens = liste(r.liens).slice(0, 8).map(x => ({ nom: texte(x.nom, ''), url: texte(x.url, '') }));
  s.sujets = (Array.isArray(r.sujets) ? r.sujets : []).filter((x: any) => typeof x === 'string' && x.trim()).slice(0, 10);
  return s as ConfigStudioJeux;
}

// ─── OUTILS ────────────────────────────────────────────────────────────

const SANS = "'Segoe UI', system-ui, -apple-system, Roboto, Helvetica, Arial, sans-serif";
const MONO = "'Share Tech Mono', ui-monospace, Menlo, Consolas, 'Courier New', monospace";
const fondImage = (url: string) => (url ? `url("${url.replace(/["\\\n\r]/g, encodeURIComponent)}")` : undefined);
const lienTel = (t: string) => `tel:${t.replace(/[^\d+]/g, '')}`;
const HEX = 'polygon(50% 0, 93% 25%, 93% 75%, 50% 100%, 7% 75%, 7% 25%)';
// Emplacements des voyants rouges (en % de l'écran d'accueil)
const VOYANTS: [number, number][] = [[14, 41], [27, 55], [63, 38], [78, 52], [46, 62], [90, 36]];

// Titre « forgé » : chaque lettre arrive de loin, floue et lumineuse, puis se pose. Le texte reste lisible par les lecteurs d'écran.
function TitreForge({ t, actif, pas }: { t: string; actif: boolean; pas: number }) {
  const mots = t.split(/\s+/).filter(Boolean);
  let n = 0;
  return (
    <>
      {mots.map((m, i) => (
        <React.Fragment key={i}>
          <span aria-hidden="true" style={{ display: 'inline-block', whiteSpace: 'nowrap' }}>
            {Array.from(m).map((ch, j) => {
              const k = n++;
              return (
                <span key={j} className={actif ? 'sj-lettre' : undefined}
                  style={actif ? ({ display: 'inline-block', ['--lx' as any]: `${Math.round((alea(k, 41) - 0.5) * 220)}px`, ['--ly' as any]: `${Math.round((alea(k, 42) - 0.5) * 160)}px`, ['--lr' as any]: `${Math.round((alea(k, 43) - 0.5) * 90)}deg`, ['--ld' as any]: `${(0.25 + k * pas).toFixed(2)}s` } as React.CSSProperties) : { display: 'inline-block' }}>{ch}</span>
              );
            })}
          </span>
          {i < mots.length - 1 ? ' ' : null}
        </React.Fragment>
      ))}
    </>
  );
}

// ─── COMPOSANT ──────────────────────────────────────────────────────────

interface Props extends PropsReservationVitrine {
  config?: Partial<ConfigStudioJeux>;
  vendeurId?: number;
  pubActive?: boolean;
  isPreview?: boolean;
}

export default function TemplateStudioJeux({ config: partiel, vendeurId, pubActive, isPreview, siteId, reservationActive, abonnementActif }: Props) {
  const c = completerStudioJeux(partiel);
  const { racine, largeur } = useLargeur();
  const mobile = largeur < 760;
  const cacherBadge = useCacherBadge(vendeurId);
  const [menuOuvert, setMenuOuvert] = useState(false);
  const [retournees, setRetournees] = useState<Record<number, boolean>>({});

  const police = POLICES_STUDIOJEUX[c.police];
  const fond = c.couleurFond;
  const surface = c.couleurSurface;
  const clair = c.couleurTexte;
  const neon = c.couleurNeon;
  const rouge = c.couleurRouge;
  const brume = c.couleurBrume;
  const doux = voile(clair, 'c2');
  const px = (n: number) => Math.round(n * police.echelle);

  // ── Choix du visiteur : mode « calme » (aucun mouvement) ──
  const [choixCalme, setChoixCalme] = useState<boolean | null>(null);
  useEffect(() => {
    if (isPreview) return;
    try {
      const v = window.localStorage.getItem('sj-calme');
      if (v === '1') setChoixCalme(true);
      else if (v === '0') setChoixCalme(false);
    } catch (e) { /* stockage indisponible : on garde le réglage du gestionnaire */ }
  }, [isPreview]);
  const calme = choixCalme === null ? c.fxCalmeDefaut : choixCalme;
  const changerCalme = () => {
    const suite = !calme;
    setChoixCalme(suite);
    if (!isPreview) { try { window.localStorage.setItem('sj-calme', suite ? '1' : '0'); } catch (e) { /* ignoré */ } }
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
  const fige = !c.animations || reduit || calme;   // plus aucun mouvement

  // ── Apparition au défilement ──
  const avecRev = c.fxApparition && !fige;
  const obs = useRef<IntersectionObserver | null>(null);
  useEffect(() => {
    const el = racine.current;
    if (!el) return;
    const nouveaux: HTMLElement[] = Array.prototype.slice.call(el.querySelectorAll('.sj-rev:not([data-obs])'));
    const direct = !avecRev || typeof IntersectionObserver === 'undefined';
    if (!direct && !obs.current) {
      obs.current = new IntersectionObserver(entrees => {
        entrees.forEach(e => {
          if (e.isIntersecting) { (e.target as HTMLElement).classList.add('sj-vu'); if (obs.current) obs.current.unobserve(e.target); }
        });
      }, { threshold: 0.1 });
    }
    nouveaux.forEach(n => {
      n.setAttribute('data-obs', '1');
      const parent = n.parentElement;
      const rang = parent ? Array.prototype.indexOf.call(parent.children, n) : 0;
      n.style.setProperty('--d', `${Math.min(rang, 8) * 0.1}s`);
      if (direct) n.classList.add('sj-vu'); else if (obs.current) obs.current.observe(n);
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

  // ── Cartes holographiques : inclinaison selon la souris (jamais au toucher) ──
  const bouger = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!c.fxCartes || fige || e.pointerType !== 'mouse') return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const x = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
    const y = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height));
    el.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`);
    el.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);
    if (c.fxCartesInclinaison) {
      el.style.setProperty('--ry', `${((x - 0.5) * 20).toFixed(2)}deg`);
      el.style.setProperty('--rx', `${((0.5 - y) * 16).toFixed(2)}deg`);
      el.setAttribute('data-bouge', '1');
    }
  };
  const relacher = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    el.style.setProperty('--ry', '0deg');
    el.style.setProperty('--rx', '0deg');
    el.removeAttribute('data-bouge');
  };
  const basculer = (i: number) => setRetournees(r => ({ ...r, [i]: !r[i] }));

  const jeux = c.jeux.filter(j => j.titre);
  const membres = c.membres.filter(m => m.nom);
  const chiffres = c.chiffres.filter(x => x.valeur || x.nom);
  const actus = c.actualites.filter(a => a.titre);
  const presse = c.presse.filter(p => p.citation && p.media);
  const postes = c.postes.filter(p => p.titre);
  const liens = c.liens.map(l => ({ nom: l.nom.trim(), url: lienWeb(l.url) })).filter(l => l.nom && l.url);
  const adresse = c.adresse.trim();
  const lienKit = lienWeb(c.lienKit);
  const courrielPresse = estCourriel(c.courrielPresse) ? c.courrielPresse.trim() : '';
  const voirPied = !!(adresse || c.telephone || c.courriel || liens.length);

  const voir: Record<SectionStudioJeux, boolean> = {
    jeux: c.sections.jeux && jeux.length > 0,
    equipe: c.sections.equipe && (!!c.texteEquipe || membres.length > 0 || chiffres.length > 0),
    actualites: c.sections.actualites && actus.length > 0,
    presse: c.sections.presse && (presse.length > 0 || !!lienKit || !!courrielPresse),
    carrieres: c.sections.carrieres && postes.length > 0,
    contact: c.sections.contact,
  };
  const menu: [string, string][] = ([
    ['jeux', 'Jeux'], ['equipe', 'Studio'], ['actualites', 'Actualités'], ['presse', 'Presse'], ['carrieres', 'Carrières'], ['contact', 'Contact'],
  ] as [string, string][]).filter(([id]) => voir[id as SectionStudioJeux]);

  const themeAddon = { primary: neon, primaryText: texteSur(neon), bg: surface, cardBg: surface, border: voile(clair, '44'), text: clair, textDim: voile(clair, 'b3'), fontTitre: SANS, fontTexte: SANS };
  const champsContact = [
    { id: 'nom', type: 'text' as const, label: 'Votre nom', requis: true },
    { id: 'email', type: 'email' as const, label: 'Courriel', requis: true },
    { id: 'telephone', type: 'tel' as const, label: 'Téléphone' },
    ...(c.sujets.length ? [{ id: 'sujet', type: 'select' as const, label: 'Sujet', options: c.sujets }] : []),
    { id: 'message', type: 'textarea' as const, label: 'Votre message', requis: true, largeurPleine: true },
  ];

  // ── Brume, lucioles, voyants ──
  const facteurBrume = c.fxBrumeVitesse === 'lente' ? 1.7 : c.fxBrumeVitesse === 'rapide' ? 0.55 : 1;
  const nbLucioles = c.fxParticules ? (mobile ? Math.ceil(c.fxParticulesNombre / 2) : c.fxParticulesNombre) : 0;
  const lucioles = useMemo(() => Array.from({ length: nbLucioles }, (_, i) => ({
    x: Math.round(alea(i, 51) * 100),
    y: Math.round(18 + alea(i, 52) * 78),
    t: 2 + Math.round(alea(i, 53) * 3),
    dx: Math.round((alea(i, 54) - 0.5) * 120),
    dy: -Math.round(90 + alea(i, 55) * 260),
    du: Math.round(9 + alea(i, 56) * 11),
    de: -Math.round(alea(i, 57) * 18),
    vert: alea(i, 58) > 0.35,
  })), [nbLucioles]);
  const nbVoyants = c.fxVoyants ? c.fxVoyantsNombre : 0;
  const forgeActive = c.fxTitre && !fige;
  const dureeForge = c.fxTitreVitesse === 'lente' ? 1.7 : c.fxTitreVitesse === 'rapide' ? 0.6 : 1.05;
  const nbLettres = c.titre.replace(/\s+/g, '').length;
  const pasForge = Math.min(0.06, 1.7 / Math.max(nbLettres, 1)) * (c.fxTitreVitesse === 'lente' ? 1.5 : c.fxTitreVitesse === 'rapide' ? 0.55 : 1);
  const etincelles = useMemo(() => Array.from({ length: 22 }, (_, i) => ({
    x: Math.round(8 + alea(i, 61) * 84), y: Math.round(10 + alea(i, 62) * 80),
    ex: Math.round((alea(i, 63) - 0.5) * 240), ey: Math.round((alea(i, 64) - 0.7) * 200), de: (0.3 + alea(i, 65) * 1.6).toFixed(2),
  })), []);

  const lueur = c.fxLueur ? c.fxLueurForce / 100 : 0;
  const tailleTitre = Math.round(Math.max(38, Math.min(136, largeur * (mobile ? 0.125 : 0.092))) * police.echelle);
  const secPad = mobile ? '58px 16px' : '96px 40px';
  const hauteurHero = isPreview ? (mobile ? 600 : 660) : undefined;
  const classeRacine = ['sj', fige ? 'sj-fige' : '', avecRev ? 'sj-avecrev' : ''].filter(Boolean).join(' ');

  const bouton = (creux = false): React.CSSProperties => ({
    fontFamily: MONO, fontSize: mobile ? 16 : 18, letterSpacing: 1.5, textTransform: 'uppercase', cursor: 'pointer', padding: mobile ? '13px 20px' : '16px 30px',
    border: `2px solid ${creux ? neon : clair}`, borderRadius: 0, background: creux ? 'rgba(2,6,5,.55)' : clair, color: creux ? neon : texteSur(clair),
    display: 'inline-flex', alignItems: 'center', gap: 10, textDecoration: 'none',
  });

  const numero = (id: string) => String(menu.map(m => m[0]).indexOf(id) + 1).padStart(2, '0');
  const titreSection = (id: string, surtitre: string, t: string, intro: string) => (
    <div className="sj-rev" style={{ marginBottom: mobile ? 28 : 44, maxWidth: 820 }}>
      <p style={{ margin: '0 0 12px', fontFamily: MONO, fontSize: mobile ? 14 : 16, letterSpacing: 3, textTransform: 'uppercase', color: neon }}>{numero(id)} // {surtitre}</p>
      <h2 style={{ margin: 0, fontFamily: police.famille, fontWeight: 500, fontSize: px(mobile ? 44 : 72), lineHeight: 1.02, letterSpacing: '-0.02em', color: clair, textShadow: lueur ? `0 0 ${Math.round(lueur * 26)}px ${voile(neon, '55')}` : undefined }}>{t}</h2>
      <div aria-hidden="true" style={{ width: 70, height: 3, margin: '18px 0 0', background: neon, boxShadow: `0 0 14px ${neon}` }} />
      {intro && <p style={{ margin: '18px 0 0', fontSize: mobile ? 15.5 : 17.5, lineHeight: 1.65, color: doux }}>{intro}</p>}
    </div>
  );

  const hexagone = (taille: number, photo: string, nom: string) => (
    <div aria-hidden="true" style={{ width: taille, height: taille, flexShrink: 0, position: 'relative', clipPath: HEX, background: neon }}>
      <div style={{ position: 'absolute', inset: 3, clipPath: HEX, background: surface, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundImage: fondImage(photo), backgroundSize: 'cover', backgroundPosition: 'center' }}>
        {!photo && <span style={{ fontFamily: MONO, fontSize: taille * 0.3, color: neon }}>{(nom.trim().split(/\s+/).map(m => m.charAt(0)).slice(0, 2).join('') || '?').toUpperCase()}</span>}
      </div>
    </div>
  );

  return (
    <div ref={racine} className={classeRacine}
      style={{
        position: 'relative', fontFamily: SANS, color: clair, background: fond, overflowX: 'clip', overflowWrap: 'break-word', minHeight: isPreview ? 700 : '100vh',
        ['--hf' as any]: String(c.fxCartes ? c.fxCartesIrise / 100 : 0), ['--tf' as any]: `${dureeForge}s`, ['--lg' as any]: String(lueur),
      } as React.CSSProperties}>
      <link rel="stylesheet" href={`https://fonts.googleapis.com/css2?family=${police.lien}&family=Share+Tech+Mono&display=swap`} />
      <style>{`
        .sj *, .sj *::before, .sj *::after { box-sizing: border-box; }
        .sj a { color: inherit; }
        .sj button:focus-visible, .sj a:focus-visible, .sj [role="button"]:focus-visible { outline: 3px solid ${neon}; outline-offset: 3px; }
        .sj .sj-couche { position: absolute; inset: 0; pointer-events: none; }
        /* ── brume : 3 nappes qui dérivent à des vitesses différentes ── */
        .sj .sj-brume { position: absolute; left: 0; width: 300%; pointer-events: none; background-repeat: repeat-x; background-size: 33.3334% 100%; will-change: transform; }
        .sj .sj-b1 { bottom: 0; height: 62%; opacity: calc(var(--bf) * .95); background-image: radial-gradient(ellipse 58% 52% at 30% 78%, ${voile(brume, 'a0')}, transparent 72%), radial-gradient(ellipse 46% 40% at 78% 62%, ${voile(brume, '70')}, transparent 72%); animation: sj-brume ${Math.round(70 * facteurBrume)}s linear infinite; }
        .sj .sj-b2 { bottom: 10%; height: 50%; opacity: calc(var(--bf) * .75); background-image: radial-gradient(ellipse 50% 44% at 62% 60%, ${voile(brume, '80')}, transparent 72%), radial-gradient(ellipse 40% 36% at 15% 50%, ${voile(neon, '30')}, transparent 72%); animation: sj-brume ${Math.round(115 * facteurBrume)}s linear infinite reverse; }
        .sj .sj-b3 { top: 22%; height: 40%; opacity: calc(var(--bf) * .55); background-image: radial-gradient(ellipse 54% 40% at 40% 50%, ${voile(brume, '55')}, transparent 72%); animation: sj-brume ${Math.round(170 * facteurBrume)}s linear infinite; }
        /* ── lucioles et voyants rouges ── */
        .sj .sj-luc { position: absolute; border-radius: 50%; opacity: 0; will-change: transform, opacity; animation: sj-luc var(--du) ease-in-out var(--de) infinite; }
        .sj .sj-voyant { position: absolute; width: 8px; height: 8px; margin: -4px 0 0 -4px; border-radius: 50%; background: ${rouge}; box-shadow: 0 0 10px 3px ${voile(rouge, 'aa')}, 0 0 28px 8px ${voile(rouge, '44')}; animation: sj-voyant var(--vd) ease-in-out var(--vl) infinite; }
        /* ── titre forgé ── */
        .sj .sj-lettre { animation: sj-forge var(--tf) cubic-bezier(.2,.8,.2,1) var(--ld) backwards; }
        .sj .sj-titre-pulse { animation: sj-pulse 4.2s ease-in-out 2.6s infinite; }
        .sj .sj-etin { position: absolute; width: 4px; height: 4px; margin: -2px 0 0 -2px; border-radius: 50%; background: ${neon}; box-shadow: 0 0 8px 2px ${voile(neon, 'aa')}; opacity: 0; pointer-events: none; animation: sj-etin 1.5s ease-out var(--ed) 1; }
        /* ── apparition au défilement ── */
        .sj.sj-avecrev .sj-rev { opacity: 0; transform: translateY(28px); }
        .sj.sj-avecrev .sj-rev.sj-vu { opacity: 1; transform: none; transition: opacity .9s ease var(--d, 0s), transform .9s cubic-bezier(.2,.8,.2,1) var(--d, 0s); }
        /* ── cartes de jeux holographiques ── */
        .sj .sj-carte { perspective: 1100px; --rx: 0deg; --ry: 0deg; --mx: 50%; --my: 50%; }
        .sj .sj-dedans { position: absolute; inset: 0; transform-style: preserve-3d; transform: rotateX(var(--rx)) rotateY(calc(var(--ry) + var(--fl, 0deg))); transition: transform .75s cubic-bezier(.2,.8,.2,1); }
        .sj .sj-carte[data-bouge] .sj-dedans { transition: transform .12s linear; }
        .sj .sj-face { position: absolute; inset: 0; backface-visibility: hidden; -webkit-backface-visibility: hidden; overflow: hidden; border-radius: 14px; border: 1px solid ${voile(neon, '66')}; background: ${surface}; box-shadow: 0 18px 44px rgba(0,0,0,.6); transition: box-shadow .3s, border-color .3s, visibility 0s linear .38s; }
        .sj .sj-dos { transform: rotateY(180deg); }
        .sj .sj-carte:hover .sj-face, .sj .sj-carte:focus-within .sj-face { border-color: ${neon}; box-shadow: 0 22px 54px rgba(0,0,0,.65), 0 0 28px ${voile(neon, '55')}; }
        .sj .sj-holo { position: absolute; inset: 0; pointer-events: none; opacity: 0; mix-blend-mode: color-dodge; transition: opacity .3s;
          background: linear-gradient(115deg, transparent 18%, rgba(255,0,170,.55) 32%, rgba(0,255,210,.5) 44%, rgba(255,240,40,.45) 56%, rgba(90,120,255,.45) 66%, transparent 80%); background-size: 260% 260%; background-position: var(--mx) var(--my); }
        .sj .sj-brillance { position: absolute; inset: 0; pointer-events: none; opacity: 0; mix-blend-mode: overlay; transition: opacity .3s; background: radial-gradient(circle at var(--mx) var(--my), rgba(255,255,255,.75), transparent 46%); }
        .sj .sj-carte:hover .sj-holo { opacity: var(--hf); }
        .sj .sj-carte:hover .sj-brillance { opacity: calc(var(--hf) * .85); }
        @media (hover: none) { .sj .sj-holo { opacity: calc(var(--hf) * .6); animation: sj-irise 6s ease-in-out infinite; } }
        .sj .sj-barre { height: 7px; background: ${voile(clair, '22')}; overflow: hidden; }
        .sj .sj-barre > span { display: block; height: 100%; background: linear-gradient(90deg, ${brume}, ${neon}); box-shadow: 0 0 10px ${neon}; width: 0; transition: width .9s cubic-bezier(.2,.8,.2,1) .35s; }
        .sj .sj-retournee .sj-barre > span { width: var(--v); }
        .sj .sj-actu, .sj .sj-presse, .sj .sj-poste { transition: transform .3s, border-color .3s, box-shadow .3s; }
        .sj .sj-actu:hover, .sj .sj-presse:hover { transform: translateY(-5px); border-color: ${neon}; box-shadow: 0 16px 36px rgba(0,0,0,.5), 0 0 24px ${voile(neon, '33')}; }
        .sj .sj-poste:hover { border-color: ${neon}; box-shadow: 0 0 24px ${voile(neon, '33')}; }
        .sj .sj-lien:hover { color: ${neon}; }
        .sj .sj-bouton { transition: transform .2s, box-shadow .2s, background .2s; }
        .sj .sj-bouton:hover { transform: translateY(-2px); box-shadow: 0 0 22px ${voile(neon, '88')}; }
        @keyframes sj-brume { from { transform: translateX(0); } to { transform: translateX(-33.3334%); } }
        @keyframes sj-luc { 0% { opacity: 0; transform: translate(0, 0) scale(.6); } 15% { opacity: .95; } 80% { opacity: .55; } 100% { opacity: 0; transform: translate(var(--dx), var(--dy)) scale(1.1); } }
        @keyframes sj-voyant { 0%, 100% { opacity: 1; } 50% { opacity: .14; } }
        @keyframes sj-forge { 0% { opacity: 0; transform: translate(var(--lx), var(--ly)) rotate(var(--lr)) scale(2.2); filter: blur(14px); color: ${neon}; text-shadow: 0 0 40px ${neon}; } 55% { opacity: 1; filter: blur(3px); color: ${neon}; text-shadow: 0 0 36px ${neon}; } 82% { color: ${neon}; text-shadow: 0 0 26px ${neon}; } 100% { opacity: 1; transform: none; filter: none; } }
        @keyframes sj-pulse { 0%, 100% { text-shadow: 0 0 calc(var(--lg) * 14px) ${voile(neon, '88')}, 0 0 calc(var(--lg) * 34px) ${voile(neon, '44')}; } 50% { text-shadow: 0 0 calc(var(--lg) * 28px) ${voile(neon, 'cc')}, 0 0 calc(var(--lg) * 70px) ${voile(neon, '77')}; } }
        @keyframes sj-etin { 0% { opacity: 1; transform: translate(0, 0) scale(1.2); } 100% { opacity: 0; transform: translate(var(--ex), var(--ey)) scale(.2); } }
        @keyframes sj-irise { 0%, 100% { background-position: 0% 0%; } 50% { background-position: 100% 100%; } }
        .sj.sj-fige *, .sj.sj-fige *::before, .sj.sj-fige *::after { animation: none !important; transition: none !important; }
        .sj.sj-fige .sj-rev { opacity: 1 !important; transform: none !important; }
        .sj.sj-fige .sj-luc { display: none; }
        .sj.sj-fige .sj-retournee .sj-barre > span { width: var(--v); }
        @media (prefers-reduced-motion: reduce) {
          .sj *, .sj *::before, .sj *::after { animation: none !important; transition: none !important; }
          .sj .sj-rev { opacity: 1 !important; transform: none !important; }
          .sj .sj-luc { display: none; }
          .sj .sj-retournee .sj-barre > span { width: var(--v); }
        }
      `}</style>

      {/* ── MENU ── */}
      <nav aria-label="Menu principal" style={{ position: isPreview ? 'sticky' : 'fixed', top: 0, left: 0, right: 0, zIndex: 40, background: voile(fond, 'ee'), backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)', borderBottom: `1px solid ${voile(neon, '44')}` }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: mobile ? '10px 16px' : '14px 40px', maxWidth: 1360, margin: '0 auto' }}>
          <button type="button" onClick={() => { setMenuOuvert(false); racine.current?.scrollIntoView({ behavior: fige ? 'auto' : 'smooth', block: 'start' }); }}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: clair, fontFamily: MONO, fontSize: mobile ? 20 : 26, letterSpacing: 1.5, padding: 0, textAlign: 'left', textTransform: 'uppercase', lineHeight: 1.1, textShadow: `0 0 14px ${voile(neon, '66')}` }}>
            {c.nom}
          </button>
          {mobile ? (
            <button type="button" aria-label={menuOuvert ? 'Fermer le menu' : 'Ouvrir le menu'} aria-expanded={menuOuvert} onClick={() => setMenuOuvert(o => !o)}
              style={{ background: surface, border: `1px solid ${neon}`, width: 46, height: 40, cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 5, flexShrink: 0 }}>
              {[0, 1, 2].map(i => <span key={i} style={{ display: 'block', width: 22, height: 2, background: neon, boxShadow: `0 0 6px ${neon}` }} />)}
            </button>
          ) : (
            <div style={{ display: 'flex', gap: 30, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
              {menu.map(([id, nom]) => (
                <button key={id} type="button" className="sj-lien" onClick={() => aller(id)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: clair, fontFamily: MONO, fontSize: 17, letterSpacing: 2, textTransform: 'uppercase', padding: '2px 0' }}>{nom}</button>
              ))}
            </div>
          )}
        </div>
        {mobile && menuOuvert && (
          <div style={{ background: surface, borderTop: `1px solid ${voile(neon, '44')}`, padding: '6px 16px 14px', display: 'flex', flexDirection: 'column', maxHeight: '70vh', overflowY: 'auto' }}>
            {menu.map(([id, nom], i) => (
              <button key={id} type="button" onClick={() => aller(id)}
                style={{ textAlign: 'left', background: 'none', border: 'none', borderBottom: `1px solid ${voile(clair, '22')}`, cursor: 'pointer', color: clair, fontFamily: MONO, fontSize: 19, letterSpacing: 2, textTransform: 'uppercase', padding: '13px 4px', display: 'flex', gap: 14 }}>
                <span style={{ color: neon }}>{String(i + 1).padStart(2, '0')}</span>{nom}
              </button>
            ))}
          </div>
        )}
      </nav>
      {!isPreview && <div style={{ height: mobile ? 56 : 66, background: fond }} />}

      {/* ── ACCUEIL : la ville dans la brume ── */}
      <header data-ancre="accueil" style={{ position: 'relative', overflow: 'hidden', background: fond, minHeight: hauteurHero || (mobile ? 'max(580px, 84vh)' : 'max(640px, 90vh)'), display: 'flex', flexDirection: 'column', justifyContent: 'space-between', ['--bf' as any]: String(Math.min(1.2, c.fxBrumeForce / 100)) } as React.CSSProperties}>
        {c.photoAccueil
          ? <div aria-hidden="true" className="sj-couche" style={{ backgroundImage: fondImage(c.photoAccueil), backgroundSize: 'cover', backgroundPosition: 'center' }} />
          : <Ville neon={neon} brume={brume} fond={fond} texte={clair} />}
        <div aria-hidden="true" className="sj-couche" style={{ background: `linear-gradient(180deg, ${voile(fond, 'b8')} 0%, ${voile(fond, '33')} 42%, ${voile(fond, '99')} 100%)` }} />
        {c.fxBrume && c.fxBrumeForce > 0 && (
          <div aria-hidden="true" className="sj-couche" style={{ overflow: 'hidden' }}>
            <div className="sj-brume sj-b3" /><div className="sj-brume sj-b2" /><div className="sj-brume sj-b1" />
          </div>
        )}
        {nbLucioles > 0 && (
          <div aria-hidden="true" className="sj-couche" style={{ overflow: 'hidden' }}>
            {lucioles.map((l, i) => (
              <span key={i} className="sj-luc" style={{ left: `${l.x}%`, top: `${l.y}%`, width: l.t, height: l.t, background: l.vert ? neon : clair, boxShadow: `0 0 ${l.t * 3}px ${l.t}px ${voile(l.vert ? neon : clair, '88')}`, ['--du' as any]: `${l.du}s`, ['--de' as any]: `${l.de}s`, ['--dx' as any]: `${l.dx}px`, ['--dy' as any]: `${l.dy}px` } as React.CSSProperties} />
            ))}
          </div>
        )}
        {nbVoyants > 0 && (
          <div aria-hidden="true" className="sj-couche" style={{ overflow: 'hidden' }}>
            {VOYANTS.slice(0, nbVoyants).map((p, i) => (
              <span key={i} className="sj-voyant" style={{ left: `${p[0]}%`, top: `${p[1]}%`, ['--vd' as any]: `${(1.5 + alea(i, 71) * 1.9).toFixed(2)}s`, ['--vl' as any]: `${(-alea(i, 72) * 3).toFixed(2)}s` } as React.CSSProperties} />
            ))}
          </div>
        )}

        <div style={{ position: 'relative', zIndex: 5, padding: mobile ? '36px 16px 0' : '60px 40px 0', maxWidth: 1360, width: '100%', margin: '0 auto' }}>
          {c.surtitre && <p style={{ margin: '0 0 16px', fontFamily: MONO, fontSize: mobile ? 14 : 17, letterSpacing: 3, textTransform: 'uppercase', color: neon, textShadow: '0 2px 10px rgba(0,0,0,.9)' }}>▸ {c.surtitre}</p>}
          <div style={{ position: 'relative', display: 'inline-block', maxWidth: '100%' }}>
            <h1 aria-label={c.titre} className={forgeActive && lueur ? 'sj-titre-pulse' : undefined}
              style={{ margin: 0, fontFamily: police.famille, fontWeight: 500, fontSize: tailleTitre, lineHeight: 0.96, letterSpacing: '-0.03em', color: clair, textShadow: lueur ? `0 0 ${Math.round(lueur * 16)}px ${voile(neon, '77')}, 0 0 ${Math.round(lueur * 40)}px ${voile(neon, '40')}` : '0 3px 14px rgba(0,0,0,.7)' }}>
              <TitreForge t={c.titre} actif={forgeActive} pas={pasForge} />
            </h1>
            {forgeActive && c.fxTitreEtincelles && (
              <div aria-hidden="true" style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
                {etincelles.map((e, i) => (
                  <span key={i} className="sj-etin" style={{ left: `${e.x}%`, top: `${e.y}%`, ['--ex' as any]: `${e.ex}px`, ['--ey' as any]: `${e.ey}px`, ['--ed' as any]: `${e.de}s` } as React.CSSProperties} />
                ))}
              </div>
            )}
          </div>
        </div>

        <div style={{ position: 'relative', zIndex: 5, padding: mobile ? '28px 16px 40px' : '40px 40px 56px', maxWidth: 1360, width: '100%', margin: '0 auto', display: 'flex', flexWrap: 'wrap', gap: mobile ? 26 : 40, alignItems: 'flex-end', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
            {c.boutonPrincipal && <button type="button" className="sj-bouton" style={bouton()} onClick={() => aller(voir.jeux ? 'jeux' : 'contact')}>{c.boutonPrincipal} <span aria-hidden="true">↗</span></button>}
            {c.boutonSecondaire && <button type="button" className="sj-bouton" style={bouton(true)} onClick={() => aller(voir.carrieres ? 'carrieres' : 'contact')}>{c.boutonSecondaire}</button>}
          </div>
          {c.accroche && <p style={{ margin: 0, maxWidth: 380, fontFamily: police.famille, fontStyle: 'italic', fontSize: px(mobile ? 19 : 24), lineHeight: 1.35, color: clair, textShadow: '0 2px 12px rgba(0,0,0,.9)' }}>{c.accroche}</p>}
        </div>
      </header>

      {/* ── NOS JEUX : cartes holographiques ── */}
      {voir.jeux && (
        <section data-ancre="jeux" style={{ position: 'relative', background: fond, padding: secPad }}>
          <div aria-hidden="true" className="sj-couche" style={{ background: `radial-gradient(ellipse 60% 40% at 85% 0%, ${voile(brume, '33')}, transparent 70%)` }} />
          <div style={{ position: 'relative', zIndex: 2, maxWidth: 1280, margin: '0 auto' }}>
            {titreSection('jeux', 'Nos jeux', c.titreJeux, c.texteJeux)}
            <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'repeat(auto-fill, minmax(270px, 1fr))', gap: mobile ? 26 : 34 }}>
              {jeux.map((j, i) => {
                const ouvert = !!retournees[i];
                const duo = i % 2 === 0 ? [brume, neon] : [brume, clair];
                const statut = STATUTS_JEU.filter(s => s[0] === j.statut)[0];
                const lien = lienWeb(j.lien);
                const stats = j.stats.filter(s => s.nom);
                return (
                  <div key={i} className="sj-rev" style={{ minWidth: 0 }}>
                    <div className={`sj-carte${ouvert ? ' sj-retournee' : ''}`} onPointerMove={bouger} onPointerLeave={relacher}
                      style={{ position: 'relative', width: '100%', paddingBottom: mobile ? '138%' : '142%' }}>
                      <div className="sj-dedans" style={{ ['--fl' as any]: ouvert ? '180deg' : '0deg' } as React.CSSProperties}>
                        {/* face avant */}
                        <div className="sj-face" style={{ visibility: ouvert ? 'hidden' : 'visible' }} onClick={() => basculer(i)}>
                          {j.photo
                            ? <div aria-hidden="true" style={{ position: 'absolute', inset: 0, backgroundImage: fondImage(j.photo), backgroundSize: 'cover', backgroundPosition: 'center' }} />
                            : <Couverture motif={j.motif} c1={duo[0]} c2={duo[1]} fond={fond} />}
                          <div aria-hidden="true" className="sj-couche" style={{ background: `linear-gradient(180deg, transparent 38%, ${voile(fond, 'f0')} 100%)` }} />
                          <span style={{ position: 'absolute', top: 12, left: 12, fontFamily: MONO, fontSize: 13, letterSpacing: 1.5, textTransform: 'uppercase', color: clair, background: voile(fond, 'cc'), border: `1px solid ${voile(neon, '88')}`, padding: '3px 9px', display: 'inline-flex', alignItems: 'center', gap: 7 }}>
                            <span aria-hidden="true" style={{ width: 7, height: 7, borderRadius: '50%', background: j.statut === 'developpement' ? rouge : neon, boxShadow: `0 0 8px ${j.statut === 'developpement' ? rouge : neon}` }} />{statut ? statut[1] : ''}
                          </span>
                          <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: mobile ? '16px 16px 16px' : '18px 20px 20px' }}>
                            <h3 style={{ margin: 0, fontFamily: police.famille, fontWeight: 500, fontSize: px(mobile ? 32 : 36), lineHeight: 1.02, letterSpacing: '-0.015em', color: clair, textShadow: '0 2px 12px rgba(0,0,0,.8)' }}>{j.titre}</h3>
                            {j.genre && <p style={{ margin: '6px 0 0', fontFamily: MONO, fontSize: 15, letterSpacing: 1, color: neon }}>{j.genre}</p>}
                            <button type="button" aria-expanded={ouvert} aria-label={`Voir la fiche du jeu ${j.titre}`} onClick={e => { e.stopPropagation(); basculer(i); }}
                              style={{ marginTop: 12, background: 'none', border: `1px solid ${voile(clair, '88')}`, color: clair, fontFamily: MONO, fontSize: 14, letterSpacing: 1.5, textTransform: 'uppercase', padding: '6px 12px', cursor: 'pointer' }}>Voir la fiche ↻</button>
                          </div>
                          <div aria-hidden="true" className="sj-holo" /><div aria-hidden="true" className="sj-brillance" />
                        </div>
                        {/* face arrière : la fiche */}
                        <div className="sj-face sj-dos" style={{ visibility: ouvert ? 'visible' : 'hidden', overflowY: 'auto', padding: mobile ? '18px 16px' : '22px 22px', display: 'flex', flexDirection: 'column', background: `linear-gradient(180deg, ${surface}, ${fond})` }} onClick={() => basculer(i)}>
                          <p style={{ margin: 0, fontFamily: MONO, fontSize: 13, letterSpacing: 2, textTransform: 'uppercase', color: neon }}>▸ Fiche du jeu · {statut ? statut[1] : ''}</p>
                          <h3 style={{ margin: '6px 0 2px', fontFamily: police.famille, fontWeight: 500, fontSize: px(mobile ? 28 : 30), lineHeight: 1.05, color: clair }}>{j.titre}</h3>
                          {j.genre && <p style={{ margin: '0 0 10px', fontFamily: MONO, fontSize: 15, color: neon }}>{j.genre}</p>}
                          {j.resume && <p style={{ margin: '0 0 12px', fontSize: 14, lineHeight: 1.55, color: doux }}>{j.resume}</p>}
                          {(j.plateformes || j.date) && (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 3, margin: '0 0 12px', fontFamily: MONO, fontSize: 14, color: clair }}>
                              {j.plateformes && <span><span style={{ color: neon }}>PLATEFORMES</span> {j.plateformes}</span>}
                              {j.date && <span><span style={{ color: neon }}>SORTIE</span> {j.date}</span>}
                            </div>
                          )}
                          {stats.length > 0 && (
                            <div style={{ display: 'grid', gap: 8, margin: '0 0 14px' }}>
                              {stats.map((s, k) => (
                                <div key={k}>
                                  <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: MONO, fontSize: 13.5, letterSpacing: 1, textTransform: 'uppercase', color: clair, marginBottom: 3 }}><span>{s.nom}</span><span style={{ color: neon }}>{s.valeur}</span></div>
                                  <div className="sj-barre"><span style={{ ['--v' as any]: `${s.valeur}%` } as React.CSSProperties} /></div>
                                </div>
                              ))}
                            </div>
                          )}
                          <div style={{ marginTop: 'auto', display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                            {lien && j.texteLien && <a href={lien} target="_blank" rel="noopener noreferrer" tabIndex={ouvert ? 0 : -1} onClick={e => e.stopPropagation()} className="sj-bouton" style={{ ...bouton(), padding: '9px 14px', fontSize: 14 }}>{j.texteLien} ↗</a>}
                            <button type="button" tabIndex={ouvert ? 0 : -1} aria-label={`Revenir à la couverture de ${j.titre}`} onClick={e => { e.stopPropagation(); basculer(i); }}
                              style={{ background: 'none', border: `1px solid ${voile(clair, '66')}`, color: clair, fontFamily: MONO, fontSize: 14, letterSpacing: 1.5, textTransform: 'uppercase', padding: '8px 12px', cursor: 'pointer' }}>↺ Retour</button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ── LE STUDIO ── */}
      {voir.equipe && (
        <section data-ancre="equipe" style={{ position: 'relative', background: surface, padding: secPad }}>
          <div style={{ position: 'relative', zIndex: 2, maxWidth: 1280, margin: '0 auto' }}>
            {titreSection('equipe', 'Le studio', c.titreEquipe, c.texteEquipe)}
            {chiffres.length > 0 && (
              <div className="sj-rev" style={{ display: 'grid', gridTemplateColumns: mobile ? 'repeat(auto-fit, minmax(130px, 1fr))' : `repeat(${chiffres.length}, minmax(0, 1fr))`, gap: 0, border: `1px solid ${voile(neon, '44')}`, marginBottom: membres.length ? (mobile ? 34 : 54) : 0, background: fond }}>
                {chiffres.map((x, i) => (
                  <div key={i} style={{ padding: mobile ? '18px 14px' : '26px 28px', borderLeft: i ? `1px solid ${voile(neon, '33')}` : 'none' }}>
                    <p style={{ margin: 0, fontFamily: police.famille, fontSize: px(mobile ? 40 : 62), lineHeight: 1, color: neon, textShadow: `0 0 ${Math.round(lueur * 24)}px ${voile(neon, '66')}` }}>{x.valeur}</p>
                    <p style={{ margin: '8px 0 0', fontFamily: MONO, fontSize: mobile ? 13 : 15, letterSpacing: 1.5, textTransform: 'uppercase', color: doux }}>{x.nom}</p>
                  </div>
                ))}
              </div>
            )}
            {membres.length > 0 && (
              <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'repeat(2, minmax(0, 1fr))' : 'repeat(auto-fill, minmax(190px, 1fr))', gap: mobile ? 22 : 34 }}>
                {membres.map((m, i) => (
                  <div key={i} className="sj-rev" style={{ textAlign: 'center', minWidth: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'center' }}>{m.photo ? hexagone(mobile ? 110 : 140, m.photo, m.nom) : <Avatar nom={m.nom} neon={neon} fond={surface} taille={mobile ? 110 : 140} />}</div>
                    <h3 style={{ margin: '12px 0 2px', fontFamily: police.famille, fontWeight: 500, fontSize: px(mobile ? 22 : 24), color: clair }}>{m.nom}</h3>
                    {m.role && <p style={{ margin: 0, fontFamily: MONO, fontSize: 14, letterSpacing: 1, textTransform: 'uppercase', color: neon }}>{m.role}</p>}
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* ── ACTUALITÉS ── */}
      {voir.actualites && (
        <section data-ancre="actualites" style={{ position: 'relative', background: fond, padding: secPad }}>
          <div aria-hidden="true" className="sj-couche" style={{ background: `radial-gradient(ellipse 55% 40% at 8% 100%, ${voile(brume, '30')}, transparent 70%)` }} />
          <div style={{ position: 'relative', zIndex: 2, maxWidth: 1280, margin: '0 auto' }}>
            {titreSection('actualites', 'Actualités', c.titreActus, c.texteActus)}
            <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'repeat(auto-fit, minmax(300px, 1fr))', gap: mobile ? 18 : 26 }}>
              {actus.map((a, i) => {
                const lien = lienWeb(a.lien);
                return (
                  <article key={i} className="sj-actu sj-rev" style={{ background: surface, border: `1px solid ${voile(clair, '2a')}`, padding: mobile ? '20px 18px' : '26px 26px', display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                    <p style={{ margin: '0 0 12px', fontFamily: MONO, fontSize: 14, letterSpacing: 1.5, textTransform: 'uppercase', color: neon }}>{a.etiquette}{a.etiquette && a.date ? ' · ' : ''}<span style={{ color: doux }}>{a.date}</span></p>
                    <h3 style={{ margin: '0 0 10px', fontFamily: police.famille, fontWeight: 500, fontSize: px(mobile ? 28 : 32), lineHeight: 1.08, letterSpacing: '-0.01em', color: clair }}>{a.titre}</h3>
                    {a.texte && <p style={{ margin: 0, fontSize: 15, lineHeight: 1.6, color: doux }}>{a.texte}</p>}
                    {lien && <a href={lien} target="_blank" rel="noopener noreferrer" className="sj-lien" style={{ marginTop: 16, fontFamily: MONO, fontSize: 15, letterSpacing: 1.5, textTransform: 'uppercase', color: neon, textDecoration: 'none' }}>Lire la suite →</a>}
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ── PRESSE ── */}
      {voir.presse && (
        <section data-ancre="presse" style={{ position: 'relative', background: surface, padding: secPad }}>
          <div style={{ position: 'relative', zIndex: 2, maxWidth: 1280, margin: '0 auto' }}>
            {titreSection('presse', 'Presse', c.titrePresse, c.textePresse)}
            {presse.length > 0 && (
              <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'repeat(auto-fit, minmax(300px, 1fr))', gap: mobile ? 18 : 26 }}>
                {presse.map((p, i) => {
                  const lien = lienWeb(p.lien);
                  return (
                    <figure key={i} className="sj-presse sj-rev" style={{ margin: 0, position: 'relative', background: fond, border: `1px solid ${voile(clair, '2a')}`, padding: mobile ? '26px 20px 20px' : '34px 28px 26px', minWidth: 0 }}>
                      <span aria-hidden="true" style={{ position: 'absolute', top: 6, left: 18, fontFamily: police.famille, fontSize: 84, lineHeight: 1, color: neon, opacity: 0.28 }}>“</span>
                      <blockquote style={{ margin: '14px 0 18px', fontFamily: police.famille, fontStyle: 'italic', fontSize: px(mobile ? 20 : 22), lineHeight: 1.4, color: clair }}>{p.citation}</blockquote>
                      <figcaption style={{ fontFamily: MONO, fontSize: 15, letterSpacing: 1.5, textTransform: 'uppercase', color: neon }}>
                        — {lien ? <a href={lien} target="_blank" rel="noopener noreferrer" className="sj-lien" style={{ textDecoration: 'none' }}>{p.media} ↗</a> : p.media}{p.date ? <span style={{ color: doux }}> · {p.date}</span> : null}
                      </figcaption>
                    </figure>
                  );
                })}
              </div>
            )}
            {(lienKit || courrielPresse) && (
              <div className="sj-rev" style={{ marginTop: mobile ? 28 : 40, display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'center' }}>
                {lienKit && <a href={lienKit} target="_blank" rel="noopener noreferrer" className="sj-bouton" style={bouton()}>{c.texteKit || 'Kit de presse'} <span aria-hidden="true">↓</span></a>}
                {courrielPresse && <a href={`mailto:${courrielPresse}`} className="sj-bouton" style={{ ...bouton(true), textTransform: 'none', letterSpacing: 0.5, overflowWrap: 'anywhere' }}>✉ {courrielPresse}</a>}
              </div>
            )}
          </div>
        </section>
      )}

      {/* ── CARRIÈRES ── */}
      {voir.carrieres && (
        <section data-ancre="carrieres" style={{ position: 'relative', background: fond, padding: secPad }}>
          <div aria-hidden="true" className="sj-couche" style={{ background: `radial-gradient(ellipse 60% 45% at 92% 100%, ${voile(neon, '1c')}, transparent 70%)` }} />
          <div style={{ position: 'relative', zIndex: 2, maxWidth: 1100, margin: '0 auto' }}>
            {titreSection('carrieres', 'Carrières', c.titreCarrieres, c.texteCarrieres)}
            <div style={{ display: 'grid', gap: mobile ? 14 : 18 }}>
              {postes.map((p, i) => {
                const lien = lienWeb(p.lien);
                return (
                  <article key={i} className="sj-poste sj-rev" style={{ background: surface, border: `1px solid ${voile(clair, '2a')}`, padding: mobile ? '18px 16px' : '24px 28px', display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center', justifyContent: 'space-between', minWidth: 0 }}>
                    <div style={{ flex: '1 1 320px', minWidth: 0 }}>
                      <h3 style={{ margin: '0 0 4px', fontFamily: police.famille, fontWeight: 500, fontSize: px(mobile ? 24 : 28), lineHeight: 1.1, color: clair }}>{p.titre}</h3>
                      {(p.lieu || p.type) && <p style={{ margin: '0 0 8px', fontFamily: MONO, fontSize: 15, letterSpacing: 1, textTransform: 'uppercase', color: neon }}>{p.type}{p.type && p.lieu ? ' · ' : ''}{p.lieu}</p>}
                      {p.texte && <p style={{ margin: 0, fontSize: 15, lineHeight: 1.6, color: doux }}>{p.texte}</p>}
                    </div>
                    {lien
                      ? <a href={lien} target="_blank" rel="noopener noreferrer" className="sj-bouton" style={bouton(true)}>Postuler ↗</a>
                      : <button type="button" className="sj-bouton" style={bouton(true)} onClick={() => aller('contact')}>Postuler</button>}
                  </article>
                );
              })}
            </div>
            {c.texteSpontanee && <p className="sj-rev" style={{ margin: '28px 0 0', fontSize: 15.5, lineHeight: 1.6, color: doux }}>{c.texteSpontanee} <button type="button" className="sj-lien" onClick={() => aller('contact')} style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', color: neon, fontFamily: MONO, fontSize: 15, letterSpacing: 1.5, textTransform: 'uppercase' }}>Nous écrire →</button></p>}
          </div>
        </section>
      )}

      {/* ── CONTACT ── */}
      {voir.contact && (
        <section data-ancre="contact" style={{ position: 'relative', background: surface, padding: secPad }}>
          <div style={{ position: 'relative', zIndex: 2, maxWidth: 820, margin: '0 auto' }}>
            {titreSection('contact', 'Contact', c.titreContact, c.texteContact)}
            <div className="sj-rev" style={{ background: surface, border: `1px solid ${voile(neon, '88')}`, boxShadow: `0 0 36px ${voile(neon, '22')}`, padding: mobile ? '18px 14px 22px' : '28px 32px 34px' }}>
              <AddonContactVitrine
                isMobile={mobile}
                theme={{ ...themeAddon, taille: 'grand' }}
                data={{
                  titre: '',
                  champs: champsContact,
                  boutonTexte: c.boutonContact,
                  messageSuccesTitre: c.succesTitre,
                  messageSuccesTexte: c.succesTexte,
                  messageSuccesEmoji: '🎮',
                  endpoint: '/api/vitrines-contact',
                  vendeurId: vendeurId || 0,
                  templateId: 'vitrine-studiojeux',
                }}
              />
            </div>
          </div>
        </section>
      )}

      {/* ── RÉSERVATION ET ABONNEMENT (add-ons) ── */}
      <AddonsReservationVitrine siteId={siteId} reservationActive={reservationActive} abonnementActif={abonnementActif}
        idReservation="sj-reserver" idAbonnement="sj-abonnements" theme={themeAddon} />

      {/* ── PUB SPONSOR (add-on) ── */}
      {pubActive && !!vendeurId && (
        <div style={{ maxWidth: 1100, margin: '0 auto', padding: '10px 16px 30px' }}>
          <div style={{ background: surface, border: `1px solid ${voile(clair, '44')}`, padding: 16 }}>
            <AddonPubSponsor theme={themeAddon} data={{ siteId: vendeurId, gestionnaireId: vendeurId, pubActive, categorieSite: 'general', titreLabel: 'Nos partenaires' }} />
          </div>
        </div>
      )}

      {/* ── PIED DE PAGE ── */}
      <footer style={{ background: fond, color: clair, borderTop: `1px solid ${voile(neon, '55')}`, padding: mobile ? '34px 16px 30px' : '52px 40px 36px' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>
          {!!vendeurId && (
            <div style={{ maxWidth: 900, margin: '0 0 30px' }}>
              <BoutiqueInfolettre gestionnaireId={vendeurId} couleur={neon}
                theme={{ titre: clair, doux: voile(clair, 'bb'), bord: voile(clair, '55'), champFond: '#ffffff', champBord: voile(clair, '88'), champTexte: '#111111', boutonTexte: texteSur(neon) }} />
            </div>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'minmax(0, 1.2fr) minmax(0, 1fr) minmax(0, 1fr)', gap: mobile ? 26 : 40, alignItems: 'start' }}>
            <div>
              <p style={{ margin: 0, fontFamily: MONO, fontSize: mobile ? 26 : 34, letterSpacing: 1.5, textTransform: 'uppercase', color: clair, textShadow: `0 0 16px ${voile(neon, '55')}`, lineHeight: 1.1 }}>{c.nom}</p>
              {voirPied && (
                <div style={{ marginTop: 16, fontSize: 15, lineHeight: 1.7, color: doux }}>
                  {adresse && <p style={{ margin: 0 }}>{adresse}</p>}
                  {c.telephone && <p style={{ margin: 0 }}><a href={lienTel(c.telephone)} className="sj-lien">{c.telephone}</a></p>}
                  {c.courriel && <p style={{ margin: 0, overflowWrap: 'anywhere' }}><a href={`mailto:${c.courriel}`} className="sj-lien">{c.courriel}</a></p>}
                </div>
              )}
            </div>
            {liens.length > 0 && (
              <div>
                <p style={{ margin: '0 0 10px', fontFamily: MONO, fontSize: 14, letterSpacing: 2, textTransform: 'uppercase', color: neon }}>Nous suivre</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 15.5 }}>
                  {liens.map((l, i) => <a key={i} href={l.url} target="_blank" rel="noopener noreferrer" className="sj-lien" style={{ textDecoration: 'none', color: clair }}>{l.nom} ↗</a>)}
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
            style={{ position: 'absolute', left: 12, bottom: 12, background: voile(fond, 'ee'), color: clair, border: `1px solid ${neon}`, padding: '6px 12px', cursor: 'pointer', fontFamily: MONO, fontSize: 14, letterSpacing: 1.5, textTransform: 'uppercase', boxShadow: `0 4px 16px rgba(0,0,0,.6), 0 0 14px ${voile(neon, '44')}`, whiteSpace: 'nowrap' }}>
            ✦ Effets : <span style={{ color: neon }}>{calme ? 'calmes' : 'actifs'}</span>
          </button>
        </div>
      )}
    </div>
  );
}