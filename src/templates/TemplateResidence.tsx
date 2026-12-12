// CHEMIN : src/templates/TemplateResidence.tsx
// e-Vend Studio — Template « Résidence pour aînés » (vitrine-residence) — style « Maison chaleureuse » (crème, vert sauge, doux et lisible)
// Pour une résidence pour aînés, une maison de retraite ou un milieu de vie : un site sobre, rassurant, très lisible.
// Pensé aussi pour les familles qui cherchent pour un parent : bouton « Texte » (A+) pour agrandir, téléphone toujours visible,
// formulaire de visite avec le lien de parenté.
// Très peu d'effets : apparition douce seulement (désactivable). Aucun écouteur de défilement, aucun flou, aucune image de fond animée.
// Aucun prix, permis, certification, ratio de personnel ni donnée légale n'est écrit dans le template : tout est rédigé par le gestionnaire.
// Le contenu est enregistré dans config.residence du site.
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

export type PoliceRs = 'lora' | 'merriweather' | 'nunito';
export type SectionRs = 'mission' | 'logements' | 'services' | 'journee' | 'activites' | 'menu' | 'equipe' | 'avis' | 'visite' | 'faq' | 'contact';

export interface SectionConfig { id: SectionRs; actif: boolean; ordre: number; label: string; }
export interface ValeurRs { emoji: string; titre: string; texte: string; }
export interface LogementRs { nom: string; etiquette: string; texte: string; photo: string; }
export interface ServiceRs { emoji: string; titre: string; texte: string; }
export interface MomentRs { heure: string; titre: string; texte: string; }
export interface ActiviteRs { titre: string; texte: string; photo: string; }
export interface JourMenuRs { jour: string; midi: string; soir: string; }
export interface MembreRs { nom: string; role: string; texte: string; photo: string; }
export interface AvisRs { citation: string; nom: string; detail: string; }
export interface FaqRs { question: string; reponse: string; }
export interface LienRs { nom: string; url: string; }

export interface ConfigResidence {
  nom: string;
  surtitre: string;
  titre: string;
  texte: string;
  accroche: string;
  boutonPrincipal: string;
  boutonSecondaire: string;
  photoAccueil: string;

  titreMission: string;
  texteMission: string;
  photoMission: string;
  valeurs: ValeurRs[];

  titreLogements: string;
  texteLogements: string;
  noteLogements: string;
  logements: LogementRs[];

  titreServices: string;
  texteServices: string;
  services: ServiceRs[];

  titreJournee: string;
  texteJournee: string;
  journee: MomentRs[];

  titreActivites: string;
  texteActivites: string;
  activites: ActiviteRs[];

  titreMenu: string;
  texteMenu: string;
  libelleMidi: string;
  libelleSoir: string;
  menu: JourMenuRs[];

  titreEquipe: string;
  texteEquipe: string;
  equipe: MembreRs[];

  titreAvis: string;
  texteAvis: string;
  avis: AvisRs[];

  titreVisite: string;
  texteVisite: string;
  boutonVisite: string;
  succesTitre: string;
  succesTexte: string;
  relations: string[];
  moments: string[];

  titreFaq: string;
  texteFaq: string;
  faq: FaqRs[];

  titreContact: string;
  texteContact: string;
  horaires: string;
  adresse: string;
  telephone: string;
  courriel: string;
  liens: LienRs[];
  mention: string;

  // Effets et confort (tout est réglable)
  animations: boolean;
  fxApparition: boolean;
  boutonTaille: boolean;
  barreAppel: boolean;

  police: PoliceRs;
  couleurFond: string;
  couleurFondAlt: string;
  couleurAccent: string;
  couleurTexte: string;

  sections: SectionConfig[];
  piedDePage: string;
  navAccueil: string;
  nomsMenu: Record<SectionRs, string>;
  libelleSuivre: string;
  libelleHoraires: string;
  libelleAppeler: string;
  libelleTaille: string;
}

export const POLICES_RS: Record<PoliceRs, { nom: string; famille: string; lien: string; echelle: number; poids: number }> = {
  lora: { nom: 'Lora (classique, chaleureuse)', famille: "'Lora', 'Georgia', 'Times New Roman', serif", lien: 'Lora:wght@500;600;700', echelle: 1.0, poids: 600 },
  merriweather: { nom: 'Merriweather (très lisible)', famille: "'Merriweather', 'Georgia', serif", lien: 'Merriweather:wght@400;700', echelle: 0.92, poids: 700 },
  nunito: { nom: 'Nunito (douce, moderne)', famille: "'Nunito', 'Segoe UI', system-ui, sans-serif", lien: 'Nunito:wght@600;700;800', echelle: 1.05, poids: 800 },
};

export const SECTIONS_RS: [SectionRs, string][] = [
  ['mission', 'Notre mission'], ['logements', 'Logements'], ['services', 'Services et soins'], ['journee', 'Une journée type'],
  ['activites', 'Activités'], ['menu', 'Menu de la semaine'], ['equipe', 'L’équipe'], ['avis', 'Témoignages'],
  ['visite', 'Planifier une visite'], ['faq', 'Questions fréquentes'], ['contact', 'Contact et accès'],
];

export const PALETTES_RS: { nom: string; fond: string; alt: string; accent: string; texte: string }[] = [
  { nom: 'Sauge et crème', fond: '#faf6ef', alt: '#f0e9da', accent: '#4f7a5a', texte: '#2b2a26' },
  { nom: 'Bourgogne et doré', fond: '#fbf7f2', alt: '#f1e6df', accent: '#7a2f3a', texte: '#2a2326' },
  { nom: 'Bleu doux', fond: '#f6f9fb', alt: '#e6eef4', accent: '#35608a', texte: '#202a33' },
  { nom: 'Bois chaud', fond: '#fbf6ee', alt: '#efe2cf', accent: '#8a5a2b', texte: '#2e2519' },
  { nom: 'Gris pierre', fond: '#f7f6f3', alt: '#e8e6e0', accent: '#55606a', texte: '#25282b' },
];

export const CONFIG_RESIDENCE_DEFAUT: ConfigResidence = {
  nom: 'Nom de votre résidence',
  surtitre: 'Résidence pour aînés',
  titre: 'Un chez-soi chaleureux, entouré de gens attentionnés',
  texte: 'Écrivez ici quelques phrases sur votre résidence : l’ambiance, ce qui la rend unique, et ce que vous souhaitez pour chaque résident.',
  accroche: 'Un endroit où il fait bon vivre',
  boutonPrincipal: 'Planifier une visite',
  boutonSecondaire: 'Nous appeler',
  photoAccueil: pex(1642883, 1400),

  titreMission: 'Bienvenue chez nous',
  texteMission: 'Texte d’exemple : présentez votre résidence, votre histoire et votre façon d’accueillir chaque résident et sa famille. Remplacez-le par votre propre texte.',
  photoMission: pex(4894651, 900),
  valeurs: [
    { emoji: '🤝', titre: 'Respect', texte: 'Chaque personne est accueillie avec égard et dignité.' },
    { emoji: '🌿', titre: 'Sérénité', texte: 'Un milieu calme, lumineux et agréable à vivre.' },
    { emoji: '💬', titre: 'Écoute', texte: 'Les résidents et leurs proches sont entendus.' },
  ],

  titreLogements: 'Nos logements',
  texteLogements: 'Logements d’exemple : remplacez-les par ceux de votre résidence.',
  noteLogements: 'Pour connaître nos tarifs et nos disponibilités, contactez-nous ou planifiez une visite.',
  logements: [
    { nom: 'Studio', etiquette: 'Une personne', texte: 'Un espace confortable et facile à vivre, pensé pour garder son autonomie.', photo: pex(2631746, 900) },
    { nom: 'Logement une chambre', etiquette: 'Une personne ou un couple', texte: 'Plus d’espace, avec un coin salon séparé de la chambre.', photo: pex(35430054, 900) },
  ],

  titreServices: 'Services et soins',
  texteServices: 'Services d’exemple : gardez seulement ceux que vous offrez vraiment.',
  services: [
    { emoji: '🍽️', titre: 'Repas', texte: 'Des repas servis dans une salle à manger conviviale.' },
    { emoji: '🧺', titre: 'Entretien', texte: 'Entretien du logement et de la literie.' },
    { emoji: '🎲', titre: 'Loisirs', texte: 'Activités et sorties pour rester actif et en compagnie.' },
    { emoji: '🛎️', titre: 'Aide au quotidien', texte: 'Un coup de main selon les besoins de chacun.' },
    { emoji: '🚐', titre: 'Transport', texte: 'Déplacements organisés pour les rendez-vous et les sorties.' },
    { emoji: '🔔', titre: 'Sécurité', texte: 'Une présence rassurante, de jour comme de nuit.' },
  ],

  titreJournee: 'Une journée chez nous',
  texteJournee: 'Horaire d’exemple : adaptez-le à votre résidence.',
  journee: [
    { heure: '8 h', titre: 'Petit-déjeuner', texte: 'On se lève à son rythme et on déjeune ensemble.' },
    { heure: '10 h', titre: 'Activité du matin', texte: 'Exercices doux, lecture, jardinage ou jeux.' },
    { heure: '12 h', titre: 'Dîner', texte: 'Le repas du midi, dans la salle à manger.' },
    { heure: '14 h', titre: 'Animation', texte: 'Cartes, musique, atelier ou sortie.' },
    { heure: '17 h', titre: 'Souper', texte: 'Un souper tranquille entre voisins.' },
    { heure: '19 h', titre: 'Soirée libre', texte: 'Télévision, conversation ou repos.' },
  ],

  titreActivites: 'Activités et vie sociale',
  texteActivites: 'Activités d’exemple : remplacez-les par celles que vous proposez.',
  activites: [
    { titre: 'Jeux de cartes', texte: 'Des parties entre amis, au soleil ou au salon.', photo: pex(6838583, 800) },
    { titre: 'Jardinage', texte: 'Un petit coin de verdure à cultiver.', photo: pex(7728935, 800) },
    { titre: 'Repas partagés', texte: 'Le plaisir de manger en bonne compagnie.', photo: pex(18459207, 800) },
  ],

  titreMenu: 'Le menu de la semaine',
  texteMenu: 'Menu d’exemple : écrivez ici vos vrais plats de la semaine.',
  libelleMidi: 'Dîner',
  libelleSoir: 'Souper',
  menu: [
    { jour: 'Lundi', midi: 'Plat du jour', soir: 'Plat du soir' },
    { jour: 'Mardi', midi: 'Plat du jour', soir: 'Plat du soir' },
    { jour: 'Mercredi', midi: 'Plat du jour', soir: 'Plat du soir' },
  ],

  titreEquipe: 'Notre équipe',
  texteEquipe: 'Présentez les personnes que vos résidents croisent chaque jour.',
  equipe: [
    { nom: 'Prénom Nom', role: 'Direction', texte: 'Quelques mots sur cette personne.', photo: '' },
    { nom: 'Prénom Nom', role: 'Animation', texte: 'Quelques mots sur cette personne.', photo: '' },
  ],

  titreAvis: 'Ce que disent les familles',
  texteAvis: 'Témoignages d’exemple : remplacez-les par les vrais, avec l’accord des personnes.',
  avis: [
    { citation: 'Texte d’exemple : on a senti tout de suite que maman serait bien ici.', nom: 'Prénom', detail: 'Fille d’une résidente' },
    { citation: 'Texte d’exemple : le personnel est attentionné et à l’écoute.', nom: 'Prénom', detail: 'Fils d’un résident' },
  ],

  titreVisite: 'Venez nous rencontrer',
  texteVisite: 'Laissez-nous vos coordonnées : on communiquera avec vous pour organiser une visite, sans engagement.',
  boutonVisite: 'Demander une visite',
  succesTitre: 'Demande reçue',
  succesTexte: 'Merci ! On communique avec vous dès que possible.',
  relations: ['Pour moi-même', 'Pour mon père ou ma mère', 'Pour un proche', 'Autre'],
  moments: ['Dès que possible', 'Cette semaine', 'Ce mois-ci', 'Je me renseigne seulement'],

  titreFaq: 'Questions fréquentes',
  texteFaq: '',
  faq: [
    { question: 'Comment se passe une visite ?', reponse: 'Écrivez ici votre réponse : durée, personne qui accueille, ce que l’on voit.' },
    { question: 'Peut-on venir voir les résidents quand on veut ?', reponse: 'Écrivez ici votre réponse selon vos règles de visite.' },
  ],

  titreContact: 'Nous joindre',
  texteContact: '',
  horaires: '',
  adresse: '',
  telephone: '',
  courriel: '',
  liens: [],
  mention: '',

  animations: true,
  fxApparition: true,
  boutonTaille: true,
  barreAppel: true,

  police: 'lora',
  couleurFond: '#faf6ef',
  couleurFondAlt: '#f0e9da',
  couleurAccent: '#4f7a5a',
  couleurTexte: '#2b2a26',

  sections: SECTIONS_RS.map(([id, label], i) => ({ id, actif: true, ordre: i + 1, label })),
  piedDePage: '',
  navAccueil: 'Accueil',
  nomsMenu: { mission: 'Mission', logements: 'Logements', services: 'Services', journee: 'Journée type', activites: 'Activités', menu: 'Menu', equipe: 'Équipe', avis: 'Témoignages', visite: 'Visite', faq: 'Questions', contact: 'Contact' },
  libelleSuivre: 'Suivez-nous',
  libelleHoraires: 'Heures de visite',
  libelleAppeler: 'Appeler',
  libelleTaille: 'Texte',
};

// ─── CONFIG COMPLÉTÉE ET BORNÉE ────────────────────────────────────

const COULEURS: (keyof ConfigResidence)[] = ['couleurFond', 'couleurFondAlt', 'couleurAccent', 'couleurTexte'];
const estCouleur = (v: any) => typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v);
const texte = (v: any, d: string) => (typeof v === 'string' ? v : d);
const liste = (v: any): any[] => (Array.isArray(v) ? v.filter(x => x && typeof x === 'object') : []);
const vrai = (v: any, d: boolean) => (typeof v === 'boolean' ? v : d);
const listeTextes = (v: any, max: number, long: number) => (Array.isArray(v) ? v : []).filter((x: any) => typeof x === 'string' && x.trim()).slice(0, max).map((x: string) => x.slice(0, long));

export function completerResidence(c: any): ConfigResidence {
  const d = CONFIG_RESIDENCE_DEFAUT;
  const r = completer(d, c) as any;
  const s: any = { ...r };
  const brut: any = c && typeof c === 'object' ? c.sections : undefined;
  const vus: string[] = [];
  const gardees = (Array.isArray(brut) ? brut : []).filter((x: any) => x && typeof x === 'object' && SECTIONS_RS.some(k => k[0] === x.id) && vus.indexOf(x.id) < 0 && vus.push(x.id) > 0);
  const ordreMax = Math.max(0, ...gardees.map((x: any) => Number(x.ordre) || 0));
  const triees = [
    ...gardees.map((x: any) => ({ id: x.id as SectionRs, actif: x.actif !== false, ordre: Number(x.ordre) || 0, label: SECTIONS_RS.filter(k => k[0] === x.id)[0][1] })),
    ...SECTIONS_RS.filter(k => vus.indexOf(k[0]) < 0).map(([id, label], i) => ({ id, actif: true, ordre: ordreMax + i + 1, label })),
  ].sort((a, b) => a.ordre - b.ordre);
  s.sections = triees.map((x, i) => ({ ...x, ordre: i + 1 }));
  (['navAccueil', 'libelleSuivre', 'libelleHoraires', 'libelleAppeler', 'libelleTaille', 'libelleMidi', 'libelleSoir'] as (keyof ConfigResidence)[]).forEach(k => { s[k] = texte(r[k], d[k] as string).slice(0, 40); });
  const nm: any = r.nomsMenu && typeof r.nomsMenu === 'object' ? r.nomsMenu : {};
  s.nomsMenu = {};
  SECTIONS_RS.forEach(([id]) => { s.nomsMenu[id] = texte(nm[id], d.nomsMenu[id]).slice(0, 30) || d.nomsMenu[id]; });
  COULEURS.forEach(k => { if (!estCouleur(r[k])) s[k] = (d as any)[k]; });
  if (!(r.police in POLICES_RS)) s.police = d.police;
  (['animations', 'fxApparition', 'boutonTaille', 'barreAppel'] as (keyof ConfigResidence)[]).forEach(k => { s[k] = vrai(r[k], (d as any)[k]); });
  s.accroche = texte(r.accroche, d.accroche).slice(0, 90);
  s.horaires = texte(r.horaires, '').slice(0, 400);
  s.mention = texte(r.mention, '').slice(0, 200);
  s.noteLogements = texte(r.noteLogements, d.noteLogements).slice(0, 300);
  s.valeurs = liste(r.valeurs).slice(0, 6).map(x => ({ emoji: texte(x.emoji, '').slice(0, 8), titre: texte(x.titre, '').slice(0, 50), texte: texte(x.texte, '').slice(0, 200) }));
  s.logements = liste(r.logements).slice(0, 8).map(x => ({ nom: texte(x.nom, '').slice(0, 60), etiquette: texte(x.etiquette, '').slice(0, 50), texte: texte(x.texte, '').slice(0, 260), photo: texte(x.photo, '') }));
  s.services = liste(r.services).slice(0, 12).map(x => ({ emoji: texte(x.emoji, '').slice(0, 8), titre: texte(x.titre, '').slice(0, 50), texte: texte(x.texte, '').slice(0, 200) }));
  s.journee = liste(r.journee).slice(0, 10).map(x => ({ heure: texte(x.heure, '').slice(0, 14), titre: texte(x.titre, '').slice(0, 50), texte: texte(x.texte, '').slice(0, 180) }));
  s.activites = liste(r.activites).slice(0, 9).map(x => ({ titre: texte(x.titre, '').slice(0, 50), texte: texte(x.texte, '').slice(0, 180), photo: texte(x.photo, '') }));
  s.menu = liste(r.menu).slice(0, 7).map(x => ({ jour: texte(x.jour, '').slice(0, 20), midi: texte(x.midi, '').slice(0, 120), soir: texte(x.soir, '').slice(0, 120) }));
  s.equipe = liste(r.equipe).slice(0, 8).map(x => ({ nom: texte(x.nom, '').slice(0, 60), role: texte(x.role, '').slice(0, 60), texte: texte(x.texte, '').slice(0, 200), photo: texte(x.photo, '') }));
  s.avis = liste(r.avis).slice(0, 9).map(x => ({ citation: texte(x.citation, ''), nom: texte(x.nom, ''), detail: texte(x.detail, '') }));
  s.faq = liste(r.faq).slice(0, 12).map(x => ({ question: texte(x.question, ''), reponse: texte(x.reponse, '') }));
  s.liens = liste(r.liens).slice(0, 8).map(x => ({ nom: texte(x.nom, ''), url: texte(x.url, '') }));
  s.relations = listeTextes(r.relations, 8, 50);
  s.moments = listeTextes(r.moments, 6, 50);
  return s as ConfigResidence;
}

// config.residence du site
export function lireConfigResidence(config: any) {
  return config && typeof config === 'object' ? config.residence : undefined;
}

// ─── OUTILS ────────────────────────────────────────────────────────

const CORPS = "'Nunito', 'Segoe UI', system-ui, -apple-system, Roboto, Helvetica, Arial, sans-serif";
const lienTel = (t: string) => `tel:${t.replace(/[^\d+]/g, '')}`;
const rgba = (hex: string, a: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
};
const lignes = (s: string, max: number, long = 90) => s.split('\n').map(x => x.trim()).filter(Boolean).slice(0, max).map(x => x.slice(0, long));
const TAILLES = [17, 19.5, 22];

// ─── COMPOSANT ─────────────────────────────────────────────────────

interface Props extends PropsReservationVitrine {
  config?: Partial<ConfigResidence>;
  vendeurId?: number;
  pubActive?: boolean;
  isPreview?: boolean;
}

export default function TemplateResidence({ config: partiel, vendeurId, pubActive, isPreview, siteId, reservationActive, abonnementActif }: Props) {
  const c = completerResidence(partiel);
  const { racine, largeur } = useLargeur();
  const mobile = largeur < 760;
  const navCompact = largeur < 1000;
  const cacherBadge = useCacherBadge(vendeurId);
  const [menuOuvert, setMenuOuvert] = useState(false);

  const police = POLICES_RS[c.police];
  const TITRE = police.famille;
  const fond = c.couleurFond; const alt = c.couleurFondAlt; const accent = c.couleurAccent; const txt = c.couleurTexte;
  const surAccent = texteSur(accent);
  const doux = rgba(txt, 0.78);
  const bord = rgba(txt, 0.16);
  const carteFond = '#ffffff';
  const titreStyle: React.CSSProperties = { fontFamily: TITRE, fontWeight: police.poids, color: txt };

  // ── Taille du texte choisie par le visiteur (0, 1, 2) ──
  const [taille, setTaille] = useState(0);
  useEffect(() => {
    if (isPreview) return;
    try { const v = Number(window.localStorage.getItem('rs-taille')); if (v === 1 || v === 2) setTaille(v); } catch (e) { /* stockage indisponible */ }
  }, [isPreview]);
  const changerTaille = () => {
    const suite = (taille + 1) % 3; setTaille(suite);
    if (!isPreview) { try { window.localStorage.setItem('rs-taille', String(suite)); } catch (e) { /* ignoré */ } }
  };
  const base = TAILLES[taille];

  // ── Mouvement réduit demandé par l'appareil ──
  const [reduit, setReduit] = useState(false);
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduit(mq.matches);
    const f = () => setReduit(mq.matches);
    if (mq.addEventListener) { mq.addEventListener('change', f); return () => mq.removeEventListener('change', f); }
    return undefined;
  }, []);
  const fige = !c.animations || reduit;
  const avecRev = c.fxApparition && !fige;

  // ── Apparition douce au défilement (aucun écouteur de défilement) ──
  const obs = useRef<IntersectionObserver | null>(null);
  useEffect(() => {
    const el = racine.current;
    if (!el) return;
    const nouveaux: HTMLElement[] = Array.prototype.slice.call(el.querySelectorAll('.rs-rev:not([data-obs])'));
    const direct = !avecRev || typeof IntersectionObserver === 'undefined';
    if (!direct && !obs.current) {
      obs.current = new IntersectionObserver(entrees => {
        entrees.forEach(e => { if (e.isIntersecting) { (e.target as HTMLElement).classList.add('rs-vu'); if (obs.current) obs.current.unobserve(e.target); } });
      }, { threshold: 0.1 });
    }
    nouveaux.forEach(n => {
      n.setAttribute('data-obs', '1');
      const parent = n.parentElement;
      const rang = parent ? Array.prototype.indexOf.call(parent.children, n) : 0;
      n.style.setProperty('--d', `${Math.min(rang, 5) * 0.06}s`);
      if (direct) n.classList.add('rs-vu'); else if (obs.current) obs.current.observe(n);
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
  const valeurs = c.valeurs.filter(v => v.titre);
  const logements = c.logements.filter(l => l.nom);
  const services = c.services.filter(s => s.titre);
  const journee = c.journee.filter(m => m.titre);
  const activites = c.activites.filter(a => a.titre);
  const menuJours = c.menu.filter(m => m.jour);
  const equipe = c.equipe.filter(m => m.nom);
  const avis = c.avis.filter(a => a.citation && a.nom);
  const faq = c.faq.filter(f => f.question);
  const horaires = lignes(c.horaires, 8, 60);
  const liens = c.liens.map(l => ({ nom: l.nom.trim(), url: lienWeb(l.url) })).filter(l => l.nom && l.url);
  const adresse = c.adresse.trim();
  const mention = c.mention.trim();
  const tel = c.telephone.trim();
  const courriel = c.courriel.trim();

  const actifDe = (id: SectionRs) => { const x = c.sections.filter(s => s.id === id)[0]; return x ? x.actif : true; };
  const voir: Record<SectionRs, boolean> = {
    mission: actifDe('mission') && (!!c.texteMission || valeurs.length > 0),
    logements: actifDe('logements') && logements.length > 0,
    services: actifDe('services') && services.length > 0,
    journee: actifDe('journee') && journee.length > 0,
    activites: actifDe('activites') && activites.length > 0,
    menu: actifDe('menu') && menuJours.length > 0,
    equipe: actifDe('equipe') && equipe.length > 0,
    avis: actifDe('avis') && avis.length > 0,
    visite: actifDe('visite'),
    faq: actifDe('faq') && faq.length > 0,
    contact: actifDe('contact') && (!!adresse || !!tel || !!courriel || horaires.length > 0 || liens.length > 0),
  };
  const ordreIds = [...c.sections].sort((x, y) => x.ordre - y.ordre).map(x => x.id);
  const rangDe: Record<string, number> = {};
  ordreIds.forEach((id, i) => { rangDe[id] = i + 1; });
  const FONDS = {} as Record<SectionRs, string>;
  let k = 0;
  ordreIds.forEach(id => { if (voir[id]) { FONDS[id] = k % 2 === 0 ? fond : alt; k += 1; } else FONDS[id] = fond; });
  const menu: [string, string][] = ordreIds.filter(id => voir[id]).map(id => [id, c.nomsMenu[id]] as [string, string]);
  const PRIORITE = ['mission', 'logements', 'services', 'activites', 'visite', 'contact'];
  const navDesktop: [string, string][] = ([['accueil', c.navAccueil]] as [string, string][]).concat(menu.filter(([id]) => PRIORITE.indexOf(id) >= 0)).slice(0, 7);
  const allerVisite = () => aller(voir.visite ? 'visite' : voir.contact ? 'contact' : 'accueil');

  const [actif, setActif] = useState('accueil');
  const menuIds = menu.map(m => m[0]).join(',');
  useEffect(() => {
    const el = racine.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const o = new IntersectionObserver(es => { es.forEach(e => { if (e.isIntersecting) setActif(String((e.target as HTMLElement).getAttribute('data-ancre'))); }); }, { rootMargin: '-45% 0px -50% 0px' });
    Array.prototype.forEach.call(el.querySelectorAll('[data-ancre]'), (n: Element) => o.observe(n));
    return () => o.disconnect();
  }, [racine, menuIds]);

  const themeAddon = { primary: accent, primaryText: surAccent, bg: fond, cardBg: carteFond, border: rgba(txt, 0.3), text: txt, textDim: doux, fontTitre: TITRE, fontTexte: CORPS };

  // ── Formulaire de visite ──
  const champsVisite = [
    { id: 'nom', type: 'text' as const, label: 'Votre nom', requis: true },
    { id: 'email', type: 'email' as const, label: 'Courriel', requis: true },
    { id: 'telephone', type: 'tel' as const, label: 'Téléphone' },
    ...(c.relations.length ? [{ id: 'relation', type: 'select' as const, label: 'Vous cherchez…', options: c.relations }] : []),
    { id: 'personne', type: 'text' as const, label: 'Prénom de la personne concernée' },
    ...(logements.length ? [{ id: 'logement', type: 'select' as const, label: 'Type de logement', options: logements.map(l => l.nom) }] : []),
    ...(c.moments.length ? [{ id: 'moment', type: 'select' as const, label: 'Quand ?', options: c.moments }] : []),
    { id: 'message', type: 'textarea' as const, label: 'Votre message', requis: true, largeurPleine: true },
  ];
  const composerVisite = (form: Record<string, string>) => {
    const l: string[] = [];
    if (form.relation) l.push(`Vous cherchez : ${form.relation}`);
    if (form.personne) l.push(`Personne concernée : ${form.personne}`);
    if (form.logement) l.push(`Logement : ${form.logement}`);
    if (form.moment) l.push(`Quand : ${form.moment}`);
    l.push('', form.message || '');
    return { sujet: `Visite — ${form.relation || 'Demande'}`.slice(0, 190), message: l.join('\n').slice(0, 4900) };
  };

  const [faqOuverte, setFaqOuverte] = useState<number>(-1);
  const secPad = mobile ? '52px 18px 46px' : '84px 40px 70px';
  const classeRacine = ['rs', fige ? 'rs-fige' : '', avecRev ? 'rs-avecrev' : ''].filter(Boolean).join(' ');
  const barre = c.barreAppel && !!tel && mobile;
  const hauteurNav = mobile ? 60 : 70;

  const bouton = (type: 'plein' | 'creux' = 'plein'): React.CSSProperties => ({
    fontFamily: CORPS, fontWeight: 800, fontSize: '1em', cursor: 'pointer', padding: mobile ? '15px 24px' : '16px 32px', borderRadius: 14,
    border: `2px solid ${accent}`, background: type === 'creux' ? 'transparent' : accent, color: type === 'creux' ? accent : surAccent,
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 10, textDecoration: 'none', lineHeight: 1.2,
  });

  const section = (id: SectionRs, largeurMax: number, enfants: React.ReactNode) => (
    <section data-ancre={id} style={{ background: FONDS[id], color: txt, padding: secPad, order: rangDe[id] }}>
      <div style={{ maxWidth: largeurMax, margin: '0 auto' }}>{enfants}</div>
    </section>
  );
  const titreSection = (t: string, intro: string) => (
    <div className="rs-rev" style={{ marginBottom: mobile ? 26 : 40, maxWidth: 760, marginLeft: 'auto', marginRight: 'auto', textAlign: 'center' }}>
      <h2 style={{ ...titreStyle, margin: 0, fontSize: `${(mobile ? 1.7 : 2.25) * police.echelle}em`, lineHeight: 1.2, overflowWrap: 'anywhere' }}>{t}</h2>
      <span aria-hidden="true" style={{ display: 'block', width: 64, height: 3, borderRadius: 3, background: accent, margin: '14px auto 0' }} />
      {intro && <p style={{ margin: '16px 0 0', fontSize: '1.05em', lineHeight: 1.75, color: doux }}>{intro}</p>}
    </div>
  );
  const carte: React.CSSProperties = { background: carteFond, border: `1px solid ${bord}`, borderRadius: 18, boxShadow: '0 2px 12px rgba(0,0,0,0.05)', minWidth: 0 };

  const logo = (
    <span aria-hidden="true" style={{ width: mobile ? 36 : 40, height: mobile ? 36 : 40, borderRadius: 12, background: surAccent, color: accent, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
      <svg viewBox="0 0 24 24" width="22" height="22"><path d="M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /></svg>
    </span>
  );
  const lienNav = ([id, nom]: [string, string]) => (
    <button key={id} type="button" onClick={() => aller(id)} aria-current={actif === id ? 'true' : undefined} className="rs-nav"
      style={{ background: actif === id ? 'rgba(255,255,255,0.22)' : 'transparent', border: 'none', borderRadius: 10, cursor: 'pointer', color: surAccent, fontFamily: CORPS, fontWeight: 700, fontSize: 15, padding: '9px 13px', whiteSpace: 'nowrap' }}>{nom}</button>
  );
  const boutonsNav = (
    <>
      {c.boutonTaille && (
        <button type="button" onClick={changerTaille} aria-label={`${c.libelleTaille} : agrandir (taille ${taille + 1} sur 3)`} title={c.libelleTaille}
          style={{ height: 42, minWidth: 54, padding: '0 10px', borderRadius: 10, border: `2px solid ${surAccent}`, background: taille > 0 ? surAccent : 'transparent', color: taille > 0 ? accent : surAccent, fontFamily: CORPS, fontWeight: 800, fontSize: 16, cursor: 'pointer' }}>
          A<span style={{ fontSize: 12 }}>+</span>
        </button>
      )}
      {tel && (
        <a href={lienTel(tel)} className="rs-bouton" style={{ height: 42, padding: '0 16px', borderRadius: 10, background: surAccent, color: accent, display: 'inline-flex', alignItems: 'center', gap: 8, fontFamily: CORPS, fontWeight: 800, fontSize: 15, textDecoration: 'none', whiteSpace: 'nowrap' }}>📞 {mobile ? c.libelleAppeler : tel}</a>
      )}
    </>
  );

  return (
    <div ref={racine} className={classeRacine}
      style={{ position: 'relative', fontFamily: CORPS, fontSize: base, lineHeight: 1.6, color: txt, background: fond, overflowX: 'clip', overflowWrap: 'break-word', minHeight: isPreview ? 700 : '100vh' }}>
      <link rel="stylesheet" href={`https://fonts.googleapis.com/css2?family=${police.lien}&family=Nunito:wght@400;600;700;800&display=swap`} />
      <style>{`
        .rs *, .rs *::before, .rs *::after { box-sizing: border-box; }
        .rs a { color: inherit; }
        .rs button:focus-visible, .rs a:focus-visible, .rs input:focus-visible { outline: 3px solid ${accent}; outline-offset: 3px; }
        .rs.rs-avecrev .rs-rev { opacity: 0; transform: translateY(14px); }
        .rs.rs-avecrev .rs-rev.rs-vu { opacity: 1; transform: none; transition: opacity .7s ease var(--d, 0s), transform .7s ease var(--d, 0s); }
        .rs .rs-bouton { transition: transform .2s, box-shadow .2s; }
        .rs .rs-bouton:hover { transform: translateY(-1px); box-shadow: 0 6px 16px ${rgba('#000000', 0.18)}; }
        .rs .rs-nav:hover { background: rgba(255,255,255,0.22) !important; }
        .rs .rs-lien:hover { opacity: .75; }
        .rs .rs-entre { animation: rs-entre .35s ease both; }
        @keyframes rs-entre { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
        .rs .rs-faq-q { width: 100%; text-align: left; background: none; border: none; cursor: pointer; display: flex; justify-content: space-between; align-items: center; gap: 16px; padding: 18px 20px; font-family: ${TITRE}; font-weight: ${police.poids}; font-size: 1.08em; color: ${txt}; }
        .rs .rs-plus { flex-shrink: 0; width: 30px; height: 30px; border-radius: 50%; background: ${accent}; color: ${surAccent}; display: inline-flex; align-items: center; justify-content: center; font-size: 20px; line-height: 1; transition: transform .3s; }
        .rs.rs-fige *, .rs.rs-fige *::before, .rs.rs-fige *::after { animation: none !important; transition: none !important; }
        .rs.rs-fige .rs-rev { opacity: 1 !important; transform: none !important; }
        @media (prefers-reduced-motion: reduce) {
          .rs *, .rs *::before, .rs *::after { animation: none !important; transition: none !important; }
          .rs .rs-rev { opacity: 1 !important; transform: none !important; }
        }
      `}</style>

      {/* ── MENU ── */}
      <nav aria-label="Menu principal" style={{ position: isPreview ? 'sticky' : 'fixed', top: 0, left: 0, right: 0, zIndex: 60, background: accent, boxShadow: '0 2px 10px rgba(0,0,0,0.15)' }}>
        <div style={{ maxWidth: 1240, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, height: hauteurNav, padding: mobile ? '0 12px' : '0 24px' }}>
          <button type="button" onClick={() => aller('accueil')} aria-label={`${c.nom} — accueil`} style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'none', border: 'none', cursor: 'pointer', color: surAccent, padding: 0, minWidth: 0 }}>
            {logo}
            <span style={{ fontFamily: TITRE, fontWeight: police.poids, fontSize: mobile ? 17 : 21, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: mobile ? 150 : 300 }}>{c.nom}</span>
          </button>
          {!navCompact && <div style={{ display: 'flex', gap: 2, alignItems: 'center' }}>{navDesktop.map(lienNav)}</div>}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {boutonsNav}
            {navCompact && (
              <button type="button" aria-label={menuOuvert ? 'Fermer le menu' : 'Ouvrir le menu'} aria-expanded={menuOuvert} onClick={() => setMenuOuvert(!menuOuvert)}
                style={{ width: 42, height: 42, borderRadius: 10, border: `2px solid ${surAccent}`, background: 'transparent', color: surAccent, fontSize: 20, cursor: 'pointer' }}>{menuOuvert ? '✕' : '☰'}</button>
            )}
          </div>
        </div>
        {navCompact && menuOuvert && (
          <div className={fige ? undefined : 'rs-entre'} style={{ background: accent, borderTop: '1px solid rgba(255,255,255,0.25)', padding: '10px 14px 16px', display: 'grid', gap: 4 }}>
            {([['accueil', c.navAccueil]] as [string, string][]).concat(menu).map(([id, nom]) => (
              <button key={id} type="button" onClick={() => aller(id)} style={{ textAlign: 'left', background: actif === id ? 'rgba(255,255,255,0.22)' : 'transparent', border: 'none', borderRadius: 10, padding: '14px 14px', cursor: 'pointer', color: surAccent, fontFamily: CORPS, fontWeight: 700, fontSize: 17 }}>{nom}</button>
            ))}
          </div>
        )}
      </nav>
      <div style={{ height: hauteurNav }} aria-hidden="true" />

      {/* ── ACCUEIL ── */}
      <header data-ancre="accueil" style={{ padding: mobile ? '26px 14px 40px' : '54px 40px 70px', background: `linear-gradient(180deg, ${alt} 0%, ${fond} 100%)` }}>
        <div style={{ maxWidth: 1120, margin: '0 auto' }}>
          <div style={{ position: 'relative', background: '#ffffff', padding: mobile ? 6 : 10, borderRadius: 14, boxShadow: '0 10px 34px rgba(0,0,0,0.16)', display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'minmax(0, 1fr)' }}>
            <div style={{ position: 'relative', borderRadius: 8, overflow: 'hidden', minHeight: mobile ? 240 : 460, background: rgba(accent, 0.2) }}>
              {c.photoAccueil && lienWeb(c.photoAccueil) && <img src={lienWeb(c.photoAccueil)} alt="" decoding="async" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />}
              {!mobile && (
                <div style={{ position: 'absolute', right: 22, top: 22, bottom: 22, width: 'min(330px, 38%)', background: 'rgba(255,255,255,0.92)', borderRadius: 10, padding: '26px 24px', display: 'flex', flexDirection: 'column', justifyContent: 'center', textAlign: 'center' }}>
                  {(adresse || tel || courriel) && (
                    <div style={{ color: doux, fontSize: '0.95em', lineHeight: 1.7, overflowWrap: 'anywhere' }}>
                      {adresse && <p style={{ margin: 0 }}>{adresse}</p>}
                      {tel && <p style={{ margin: 0 }}><a href={lienTel(tel)} className="rs-lien">{tel}</a></p>}
                      {courriel && <p style={{ margin: 0 }}>{courriel}</p>}
                    </div>
                  )}
                  {(adresse || tel || courriel) && <span aria-hidden="true" style={{ display: 'block', height: 1, background: bord, margin: '18px 0' }} />}
                  <p style={{ ...titreStyle, margin: 0, fontStyle: c.police === 'nunito' ? 'normal' : 'italic', fontSize: `${1.45 * police.echelle}em`, lineHeight: 1.3, color: accent }}>{c.accroche}</p>
                </div>
              )}
            </div>
          </div>
          {mobile && c.accroche && (
            <p style={{ ...titreStyle, margin: '18px 0 0', textAlign: 'center', fontStyle: c.police === 'nunito' ? 'normal' : 'italic', fontSize: `${1.3 * police.echelle}em`, lineHeight: 1.3, color: accent }}>{c.accroche}</p>
          )}
          <div style={{ maxWidth: 800, margin: mobile ? '24px auto 0' : '44px auto 0', textAlign: 'center' }}>
            {c.surtitre && <p style={{ margin: 0, color: accent, fontWeight: 800, fontSize: '0.88em', letterSpacing: 2, textTransform: 'uppercase' }}>{c.surtitre}</p>}
            <h1 style={{ ...titreStyle, margin: '10px 0 0', fontSize: `${(mobile ? 1.9 : 2.7) * police.echelle}em`, lineHeight: 1.18, overflowWrap: 'anywhere' }}>{c.titre}</h1>
            {c.texte && <p style={{ margin: '18px auto 0', fontSize: '1.1em', lineHeight: 1.75, color: doux, maxWidth: 680 }}>{c.texte}</p>}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'center', marginTop: 26 }}>
              <button type="button" className="rs-bouton" style={bouton('plein')} onClick={allerVisite}>{c.boutonPrincipal}</button>
              {c.boutonSecondaire && (tel
                ? <a href={lienTel(tel)} className="rs-bouton" style={bouton('creux')}>📞 {c.boutonSecondaire}</a>
                : <button type="button" className="rs-bouton" style={bouton('creux')} onClick={() => aller(voir.logements ? 'logements' : voir.mission ? 'mission' : 'accueil')}>{c.boutonSecondaire}</button>)}
            </div>
          </div>
        </div>
      </header>

      <div style={{ display: 'flex', flexDirection: 'column' }}>

      {/* ── MISSION ── */}
      {voir.mission && section('mission', 1100, (
        <>
          {titreSection(c.titreMission, '')}
          <div style={{ display: 'grid', gridTemplateColumns: mobile || !c.photoMission || !lienWeb(c.photoMission) ? 'minmax(0, 1fr)' : 'minmax(0, 1.1fr) minmax(0, 0.9fr)', gap: mobile ? 22 : 40, alignItems: 'center' }}>
            <p className="rs-rev" style={{ margin: 0, fontSize: '1.08em', lineHeight: 1.85, color: doux, whiteSpace: 'pre-line', textAlign: !c.photoMission ? 'center' : 'left', maxWidth: !c.photoMission ? 760 : undefined, marginLeft: !c.photoMission ? 'auto' : undefined, marginRight: !c.photoMission ? 'auto' : undefined }}>{c.texteMission}</p>
            {c.photoMission && lienWeb(c.photoMission) && <img className="rs-rev" src={lienWeb(c.photoMission)} alt="" loading="lazy" decoding="async" style={{ width: '100%', height: mobile ? 220 : 320, objectFit: 'cover', borderRadius: 16, display: 'block', boxShadow: '0 6px 22px rgba(0,0,0,0.14)' }} />}
          </div>
          {valeurs.length > 0 && (
            <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : `repeat(${Math.min(valeurs.length, 3)}, minmax(0, 1fr))`, gap: mobile ? 14 : 22, marginTop: mobile ? 28 : 44 }}>
              {valeurs.map((v, i) => (
                <div key={i} className="rs-rev" style={{ ...carte, padding: '24px 22px', textAlign: 'center' }}>
                  {v.emoji && <p aria-hidden="true" style={{ margin: 0, fontSize: '2em', lineHeight: 1 }}>{v.emoji}</p>}
                  <h3 style={{ ...titreStyle, margin: '10px 0 0', fontSize: `${1.2 * police.echelle}em` }}>{v.titre}</h3>
                  {v.texte && <p style={{ margin: '8px 0 0', color: doux, lineHeight: 1.65 }}>{v.texte}</p>}
                </div>
              ))}
            </div>
          )}
        </>
      ))}

      {/* ── LOGEMENTS ── */}
      {voir.logements && section('logements', 1100, (
        <>
          {titreSection(c.titreLogements, c.texteLogements)}
          <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'repeat(auto-fit, minmax(300px, 1fr))', gap: mobile ? 18 : 28 }}>
            {logements.map((l, i) => {
              const photo = lienWeb(l.photo);
              return (
                <article key={i} className="rs-rev" style={{ ...carte, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                  {photo && <img src={photo} alt="" loading="lazy" decoding="async" style={{ width: '100%', height: mobile ? 190 : 230, objectFit: 'cover', display: 'block' }} />}
                  <div style={{ padding: '22px 22px 26px' }}>
                    {l.etiquette && <span style={{ display: 'inline-block', background: rgba(accent, 0.12), color: accent, borderRadius: 99, padding: '4px 13px', fontSize: '0.82em', fontWeight: 800, marginBottom: 10 }}>{l.etiquette}</span>}
                    <h3 style={{ ...titreStyle, margin: 0, fontSize: `${1.4 * police.echelle}em`, lineHeight: 1.2 }}>{l.nom}</h3>
                    {l.texte && <p style={{ margin: '10px 0 0', color: doux, lineHeight: 1.7 }}>{l.texte}</p>}
                  </div>
                </article>
              );
            })}
          </div>
          {c.noteLogements && <p className="rs-rev" style={{ margin: '26px auto 0', textAlign: 'center', maxWidth: 680, color: doux, fontStyle: 'italic' }}>{c.noteLogements}</p>}
        </>
      ))}

      {/* ── SERVICES ── */}
      {voir.services && section('services', 1100, (
        <>
          {titreSection(c.titreServices, c.texteServices)}
          <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'repeat(auto-fit, minmax(300px, 1fr))', gap: mobile ? 12 : 20 }}>
            {services.map((s, i) => (
              <div key={i} className="rs-rev" style={{ ...carte, padding: '20px 22px', display: 'flex', gap: 16, alignItems: 'flex-start' }}>
                <span aria-hidden="true" style={{ flexShrink: 0, width: 52, height: 52, borderRadius: 14, background: rgba(accent, 0.12), display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.6em' }}>{s.emoji || '•'}</span>
                <div style={{ minWidth: 0 }}>
                  <h3 style={{ ...titreStyle, margin: 0, fontSize: `${1.15 * police.echelle}em`, lineHeight: 1.25 }}>{s.titre}</h3>
                  {s.texte && <p style={{ margin: '6px 0 0', color: doux, lineHeight: 1.65 }}>{s.texte}</p>}
                </div>
              </div>
            ))}
          </div>
        </>
      ))}

      {/* ── UNE JOURNÉE TYPE ── */}
      {voir.journee && section('journee', 800, (
        <>
          {titreSection(c.titreJournee, c.texteJournee)}
          <ol style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: mobile ? 12 : 16 }}>
            {journee.map((m, i) => (
              <li key={i} className="rs-rev" style={{ ...carte, padding: mobile ? '16px 16px' : '18px 24px', display: 'grid', gridTemplateColumns: mobile ? '64px minmax(0, 1fr)' : '96px minmax(0, 1fr)', gap: mobile ? 12 : 22, alignItems: 'center' }}>
                <span style={{ ...titreStyle, color: accent, fontSize: `${1.25 * police.echelle}em`, lineHeight: 1.1 }}>{m.heure}</span>
                <div style={{ minWidth: 0 }}>
                  <h3 style={{ ...titreStyle, margin: 0, fontSize: `${1.1 * police.echelle}em`, lineHeight: 1.25 }}>{m.titre}</h3>
                  {m.texte && <p style={{ margin: '4px 0 0', color: doux, lineHeight: 1.6 }}>{m.texte}</p>}
                </div>
              </li>
            ))}
          </ol>
        </>
      ))}

      {/* ── ACTIVITÉS ── */}
      {voir.activites && section('activites', 1100, (
        <>
          {titreSection(c.titreActivites, c.texteActivites)}
          <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'repeat(auto-fit, minmax(260px, 1fr))', gap: mobile ? 16 : 24 }}>
            {activites.map((a, i) => {
              const photo = lienWeb(a.photo);
              return (
                <article key={i} className="rs-rev" style={{ ...carte, overflow: 'hidden' }}>
                  {photo && <img src={photo} alt="" loading="lazy" decoding="async" style={{ width: '100%', height: mobile ? 180 : 200, objectFit: 'cover', display: 'block' }} />}
                  <div style={{ padding: '18px 20px 22px' }}>
                    <h3 style={{ ...titreStyle, margin: 0, fontSize: `${1.2 * police.echelle}em`, lineHeight: 1.25 }}>{a.titre}</h3>
                    {a.texte && <p style={{ margin: '8px 0 0', color: doux, lineHeight: 1.65 }}>{a.texte}</p>}
                  </div>
                </article>
              );
            })}
          </div>
        </>
      ))}

      {/* ── MENU DE LA SEMAINE ── */}
      {voir.menu && section('menu', 860, (
        <>
          {titreSection(c.titreMenu, c.texteMenu)}
          <div style={{ display: 'grid', gap: mobile ? 12 : 14 }}>
            {menuJours.map((m, i) => (
              <div key={i} className="rs-rev" style={{ ...carte, padding: mobile ? '16px 16px' : '18px 24px', display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : '130px minmax(0, 1fr) minmax(0, 1fr)', gap: mobile ? 6 : 20, alignItems: 'start' }}>
                <h3 style={{ ...titreStyle, margin: 0, color: accent, fontSize: `${1.15 * police.echelle}em`, lineHeight: 1.25 }}>{m.jour}</h3>
                <p style={{ margin: 0, lineHeight: 1.6 }}>{m.midi && <><strong>{c.libelleMidi} :</strong> <span style={{ color: doux }}>{m.midi}</span></>}</p>
                <p style={{ margin: 0, lineHeight: 1.6 }}>{m.soir && <><strong>{c.libelleSoir} :</strong> <span style={{ color: doux }}>{m.soir}</span></>}</p>
              </div>
            ))}
          </div>
        </>
      ))}

      {/* ── ÉQUIPE ── */}
      {voir.equipe && section('equipe', 1100, (
        <>
          {titreSection(c.titreEquipe, c.texteEquipe)}
          <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'repeat(auto-fit, minmax(220px, 1fr))' : 'repeat(auto-fit, minmax(230px, 1fr))', gap: mobile ? 14 : 24 }}>
            {equipe.map((m, i) => {
              const photo = lienWeb(m.photo);
              return (
                <div key={i} className="rs-rev" style={{ ...carte, padding: '26px 20px', textAlign: 'center' }}>
                  {photo
                    ? <img src={photo} alt="" loading="lazy" decoding="async" style={{ width: 112, height: 112, borderRadius: '50%', objectFit: 'cover', display: 'block', margin: '0 auto', border: `4px solid ${rgba(accent, 0.25)}` }} />
                    : <span aria-hidden="true" style={{ ...titreStyle, width: 112, height: 112, borderRadius: '50%', background: rgba(accent, 0.14), color: accent, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto', fontSize: '2.4em' }}>{m.nom.trim().charAt(0).toUpperCase()}</span>}
                  <h3 style={{ ...titreStyle, margin: '14px 0 0', fontSize: `${1.15 * police.echelle}em`, lineHeight: 1.25 }}>{m.nom}</h3>
                  {m.role && <p style={{ margin: '4px 0 0', color: accent, fontWeight: 800, fontSize: '0.92em' }}>{m.role}</p>}
                  {m.texte && <p style={{ margin: '10px 0 0', color: doux, lineHeight: 1.6 }}>{m.texte}</p>}
                </div>
              );
            })}
          </div>
        </>
      ))}

      {/* ── TÉMOIGNAGES ── */}
      {voir.avis && section('avis', 1100, (
        <>
          {titreSection(c.titreAvis, c.texteAvis)}
          <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'repeat(auto-fit, minmax(320px, 1fr))', gap: mobile ? 16 : 24 }}>
            {avis.map((a, i) => (
              <figure key={i} className="rs-rev" style={{ ...carte, margin: 0, padding: mobile ? '24px 20px' : '30px 28px', borderLeft: `5px solid ${accent}` }}>
                <blockquote style={{ margin: 0, fontSize: '1.05em', lineHeight: 1.75, fontStyle: 'italic' }}>« {a.citation} »</blockquote>
                <figcaption style={{ marginTop: 14, color: doux, fontWeight: 700 }}><strong style={{ fontFamily: TITRE, color: txt }}>{a.nom}</strong>{a.detail ? ` — ${a.detail}` : ''}</figcaption>
              </figure>
            ))}
          </div>
        </>
      ))}

      {/* ── PLANIFIER UNE VISITE ── */}
      {voir.visite && section('visite', 820, (
        <>
          {titreSection(c.titreVisite, c.texteVisite)}
          <div className="rs-rev" style={{ ...carte, padding: mobile ? '20px 12px' : '32px 30px' }}>
            <AddonContactVitrine
              isMobile={mobile}
              theme={{ ...themeAddon, taille: 'grand' }}
              data={{
                titre: '',
                champs: champsVisite,
                boutonTexte: c.boutonVisite,
                messageSuccesTitre: c.succesTitre,
                messageSuccesTexte: c.succesTexte,
                messageSuccesEmoji: '🏡',
                endpoint: '/api/vitrines-contact',
                vendeurId: vendeurId || 0,
                templateId: 'vitrine-residence',
                composerMessage: composerVisite,
              }}
            />
          </div>
        </>
      ))}

      {/* ── FAQ ── */}
      {voir.faq && section('faq', 820, (
        <>
          {titreSection(c.titreFaq, c.texteFaq)}
          <div className="rs-rev" style={{ display: 'grid', gap: 12 }}>
            {faq.map((f, i) => {
              const ouverte = faqOuverte === i;
              return (
                <div key={i} style={carte}>
                  <button type="button" className="rs-faq-q" aria-expanded={ouverte} aria-controls={`rs-faq-${i}`} onClick={() => setFaqOuverte(ouverte ? -1 : i)}>
                    <span>{f.question}</span><span className="rs-plus" aria-hidden="true" style={{ transform: ouverte ? 'rotate(135deg)' : 'none' }}>+</span>
                  </button>
                  {ouverte && f.reponse && <p id={`rs-faq-${i}`} className={fige ? undefined : 'rs-entre'} style={{ margin: 0, padding: '0 20px 20px', lineHeight: 1.75, color: doux }}>{f.reponse}</p>}
                </div>
              );
            })}
          </div>
        </>
      ))}

      {/* ── CONTACT ET ACCÈS ── */}
      {voir.contact && section('contact', 900, (
        <>
          {titreSection(c.titreContact, c.texteContact)}
          <div className="rs-rev" style={{ ...carte, padding: mobile ? '24px 20px' : '34px 36px', display: 'grid', gridTemplateColumns: mobile || horaires.length === 0 ? 'minmax(0, 1fr)' : 'minmax(0, 1fr) minmax(0, 1fr)', gap: mobile ? 20 : 36 }}>
            <div style={{ display: 'grid', gap: 14, alignContent: 'start', minWidth: 0 }}>
              {adresse && <p style={{ margin: 0, lineHeight: 1.6 }}>📍 {adresse}</p>}
              {tel && <p style={{ margin: 0, fontWeight: 800, fontSize: '1.15em' }}>📞 <a href={lienTel(tel)} className="rs-lien">{tel}</a></p>}
              {courriel && <p style={{ margin: 0, overflowWrap: 'anywhere' }}>✉️ <a href={`mailto:${courriel}`} className="rs-lien">{courriel}</a></p>}
              {liens.length > 0 && (
                <p style={{ margin: 0, display: 'flex', flexWrap: 'wrap', gap: '6px 16px' }}>
                  {liens.map((l, i) => <a key={i} href={l.url} target="_blank" rel="noopener noreferrer" className="rs-lien" style={{ color: accent, fontWeight: 800 }}>{l.nom} ↗</a>)}
                </p>
              )}
            </div>
            {horaires.length > 0 && (
              <div style={{ minWidth: 0 }}>
                <h3 style={{ ...titreStyle, margin: '0 0 12px', fontSize: `${1.2 * police.echelle}em` }}>{c.libelleHoraires}</h3>
                <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 8 }}>
                  {horaires.map((h, i) => <li key={i} style={{ borderBottom: `1px dashed ${bord}`, paddingBottom: 8, color: doux }}>{h}</li>)}
                </ul>
              </div>
            )}
          </div>
        </>
      ))}

      </div>

      {/* ── RÉSERVATION ET ABONNEMENT (add-ons) ── */}
      <AddonsReservationVitrine siteId={siteId} reservationActive={reservationActive} abonnementActif={abonnementActif}
        idReservation="rs-reserver" idAbonnement="rs-abonnements" theme={themeAddon} />

      {/* ── PUB SPONSOR (add-on) ── */}
      {pubActive && !!vendeurId && (
        <div style={{ background: fond, padding: '10px 16px 34px' }}>
          <div style={{ maxWidth: 1100, margin: '0 auto', ...carte, padding: 16 }}>
            <AddonPubSponsor theme={themeAddon} data={{ siteId: vendeurId, gestionnaireId: vendeurId, pubActive, categorieSite: 'general', titreLabel: 'Nos partenaires' }} />
          </div>
        </div>
      )}

      {/* ── PIED DE PAGE ── */}
      <footer style={{ background: accent, color: surAccent, padding: mobile ? `44px 18px ${barre ? 100 : 36}px` : '58px 40px 48px' }}>
        <div style={{ maxWidth: 1120, margin: '0 auto' }}>
          {!!vendeurId && (
            <div style={{ maxWidth: 900, margin: '0 0 30px' }}>
              <BoutiqueInfolettre gestionnaireId={vendeurId} couleur={surAccent}
                theme={{ titre: surAccent, doux: surAccent, bord: rgba(surAccent, 0.5), champFond: '#ffffff', champBord: rgba(surAccent, 0.6), champTexte: '#111111', boutonTexte: accent }} />
            </div>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'minmax(0, 1.2fr) minmax(0, 1fr) minmax(0, 1fr)', gap: mobile ? 22 : 40, alignItems: 'start' }}>
            <div>
              <p style={{ margin: 0, fontFamily: TITRE, fontWeight: police.poids, fontSize: mobile ? 22 : 25 }}>🏡 {c.nom}</p>
              <div style={{ marginTop: 10, fontSize: '0.95em', lineHeight: 1.7, opacity: 0.92 }}>
                {adresse && <p style={{ margin: 0 }}>{adresse}</p>}
                {tel && <p style={{ margin: 0 }}><a href={lienTel(tel)} className="rs-lien">{tel}</a></p>}
                {courriel && <p style={{ margin: 0, overflowWrap: 'anywhere' }}><a href={`mailto:${courriel}`} className="rs-lien">{courriel}</a></p>}
              </div>
            </div>
            {liens.length > 0 && (
              <div>
                <p style={{ margin: '0 0 10px', fontWeight: 800, fontSize: '0.85em', letterSpacing: 2, textTransform: 'uppercase' }}>{c.libelleSuivre}</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {liens.map((l, i) => <a key={i} href={l.url} target="_blank" rel="noopener noreferrer" className="rs-lien" style={{ textDecoration: 'none' }}>{l.nom} ↗</a>)}
                </div>
              </div>
            )}
            <div style={{ fontSize: '0.9em', lineHeight: 1.6, opacity: 0.95 }}>
              <p style={{ margin: 0 }}>© {new Date().getFullYear()} {c.nom}{c.piedDePage ? ` — ${c.piedDePage}` : ''}</p>
              {mention && <p style={{ margin: '6px 0 0', overflowWrap: 'anywhere' }}>{mention}</p>}
              {!cacherBadge && <p style={{ margin: '8px 0 0', fontSize: '0.9em', opacity: 0.85 }}>Propulsé par <strong>e-Vend Studio</strong></p>}
            </div>
          </div>
        </div>
      </footer>

      {/* ── BARRE D'APPEL (téléphone) ── */}
      {barre && (
        <div style={{ position: isPreview ? 'sticky' : 'fixed', bottom: 0, left: 0, right: 0, height: 0, zIndex: 70 }}>
          <a href={lienTel(tel)} aria-label={`${c.libelleAppeler} ${tel}`}
            style={{ position: 'absolute', left: 10, right: 10, bottom: 10, height: 58, borderRadius: 16, background: accent, color: surAccent, border: `2px solid ${surAccent}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, textDecoration: 'none', fontFamily: CORPS, fontWeight: 800, fontSize: 19, boxShadow: '0 8px 20px rgba(0,0,0,0.3)' }}>
            📞 {c.libelleAppeler} · {tel}
          </a>
        </div>
      )}
    </div>
  );
}