// src/templates/TemplateCoachVie.tsx
// e-Vend Studio — Template Coach de Vie (cours-coach)
// Style : fond sable profond / or cuivré #C9A96E + vert forêt #2C3E35
// Effets : roue de transformation animée, spotlight souris, cartes programmes flip 3D, étoiles montantes, titre qui change.
// Contenu enregistré dans config.coach du site (les anciens réglages « à plat » sont encore lus).
// Add-ons : Réservation, Abonnement, Contact → messagerie, Infolettre, Pub sponsor, « Cacher Propulsé par ».

import React, { useState, useEffect } from 'react';
import AddonContactVitrine, { ChampFormulaire } from '../addons/contact/AddonContactVitrine';
import AddonPubSponsor from '../addons/pub-sponsor/AddonPubSponsor';
import AddonsReservationVitrine, { PropsReservationVitrine } from '../addons/vitrine/AddonsReservationVitrine';
import BoutiqueInfolettre from '../components/BoutiqueInfolettre';
import { completer, lienWeb, useCacherBadge, useLargeur, voile } from './communVitrine';

export interface SectionConfig { id: string; actif: boolean; ordre: number; label: string; }

export interface ProgrammeCoach {
  id: string; nom: string; emoji: string; description: string;
  duree: string; format: string; prix: string; inclus: string[];
  couleur: string; populaire?: boolean; photo: string;
}

export interface TemoignageCoach {
  texte: string; auteur: string; titre: string;
  photo: string; note: number; transformation: string;
}

export interface ConfigCoachVie {
  nomCoach: string; prenom: string; tagline: string; sousTagline: string;
  descriptionHero: string; descriptionAPropos: string;
  citation: string; auteurCitation: string; anneesExp: string;
  couleurFond: string; couleurOr: string; couleurVert: string;
  couleurSable: string; couleurSauge: string; couleurPied: string;
  couleurCarte: string; couleurTexteClair: string; couleurTexteCarte: string; couleurSaisie: string;
  vendeurId?: number;
  photoHero: string; photoAPropos: string; photoSignature: string;
  stats: { valeur: string; label: string; icone: string }[];
  piliers: { titre: string; description: string; icone: string; couleur: string }[];
  programmes: ProgrammeCoach[];
  temoignages: TemoignageCoach[];
  faq: { question: string; reponse: string }[];
  processus: { etape: string; titre: string; description: string }[];
  adresse: string; ville: string; telephone: string; email: string;
  calendlyUrl: string;
  reseaux: { instagram?: string; facebook?: string; linkedin?: string; youtube?: string };
  sections: SectionConfig[];
  // Mots qui défilent après le premier, certifications, choix du formulaire
  motsHero: { texte: string; sub: string }[];
  certifications: string[];
  objectifs: string[];
  // Textes des sections
  etiquette: string;
  badgeHero: string;
  boutonAppelTexte: string;
  boutonNavTexte: string;
  boutonMenuTexte: string;
  boutonProgrammesTexte: string;
  preuveTexte: string;
  decouvrirTexte: string;
  methodeSurtitre: string;
  methodeTitre: string;
  methodeTexte: string;
  roueMot1: string;
  roueMot2: string;
  progSurtitre: string;
  progTitre: string;
  progTexte: string;
  progTexteMobile: string;
  populaireTexte: string;
  boutonProgrammeTexte: string;
  commencerTexte: string;
  procSurtitre: string;
  procTitre: string;
  boutonParcoursTexte: string;
  coachSurtitre: string;
  expTexte: string;
  temSurtitre: string;
  temTitre: string;
  faqSurtitre: string;
  faqTitre: string;
  contactSurtitre: string;
  contactTitre: string;
  contactAccent: string;
  contactTexte: string;
  formulaireTitre: string;
  messageExemple: string;
  formulaireBouton: string;
  formulaireNote: string;
  succesTitre: string;
  succesTexte: string;
  piedMention: string;
  piedSlogan: string;
}

export const CONFIG_COACH_DEFAUT: ConfigCoachVie = {
  nomCoach: 'Leclair',
  prenom: 'Sophie',
  tagline: 'Transformez',
  sousTagline: 'Votre Vie.',
  descriptionHero: "Ensemble, nous allons clarifier votre vision, lever vos blocages et construire la vie qui vous ressemble vraiment. Pas de discours — de l'action, des résultats.",
  descriptionAPropos: "Après 12 ans dans le monde corporatif, j'ai tout quitté pour suivre mon appel profond : accompagner les êtres humains vers leur meilleur version. Aujourd'hui, j'ai guidé plus de 340 personnes à travers des transformations profondes et durables. Ma méthode allie neurosciences, pleine conscience et stratégie concrète.",
  citation: "Ce n'est pas ce qui vous arrive qui définit votre vie, c'est ce que vous en faites.",
  auteurCitation: 'Sophie Leclair',
  anneesExp: '12',
  couleurFond: '#F7F3EE',
  couleurOr: '#C9A96E',
  couleurVert: '#2C3E35',
  couleurSable: '#E8DDD0',
  couleurSauge: '#6B7B6E',
  couleurPied: '#1a2420',
  couleurCarte: '#ffffff',
  couleurTexteClair: '#ffffff',
  couleurTexteCarte: '#555555',
  couleurSaisie: '#1a1a1a',
  photoHero: 'https://images.pexels.com/photos/3822622/pexels-photo-3822622.jpeg?auto=compress&cs=tinysrgb&w=1600',
  photoAPropos: 'https://images.pexels.com/photos/5325104/pexels-photo-5325104.jpeg?auto=compress&cs=tinysrgb&w=900',
  photoSignature: 'https://images.pexels.com/photos/7176026/pexels-photo-7176026.jpeg?auto=compress&cs=tinysrgb&w=900',
  stats: [
    { valeur: '340+', label: 'Vies transformées', icone: '✨' },
    { valeur: '12',   label: 'Ans d\'expérience', icone: '🌿' },
    { valeur: '94%',  label: 'Taux de satisfaction', icone: '⭐' },
    { valeur: '4',    label: 'Programmes distincts', icone: '🎯' },
  ],
  piliers: [
    { titre: 'Clarté', description: 'Définir votre vision et vos valeurs profondes pour savoir exactement où vous allez.', icone: '🔍', couleur: '#C9A96E' },
    { titre: 'Action', description: 'Passer de l\'intention à l\'exécution grâce à des outils concrets et une responsabilité partagée.', icone: '⚡', couleur: '#2C3E35' },
    { titre: 'Confiance', description: 'Dissoudre les blocages, croyances limitantes et peurs qui vous empêchent d\'avancer.', icone: '🌱', couleur: '#8B6F47' },
    { titre: 'Résultats', description: 'Mesurer vos progrès, célébrer vos victoires et ancrer vos nouvelles habitudes durablement.', icone: '🏆', couleur: '#6B7B6E' },
  ],
  programmes: [
    { id: 'decouverte', nom: 'Appel Découverte', emoji: '☕', description: 'Un entretien sans engagement pour explorer vos défis et voir si nous sommes faits pour travailler ensemble.', duree: '45 min', format: 'Vidéo / Téléphone', prix: 'Gratuit', inclus: ['Analyse de votre situation actuelle', 'Identification de vos blocages majeurs', 'Présentation des options'], couleur: '#C9A96E', photo: 'https://images.pexels.com/photos/4491461/pexels-photo-4491461.jpeg?auto=compress&cs=tinysrgb&w=800' },
    { id: 'essentiel', nom: 'Programme Essentiel', emoji: '🌱', description: 'Un accompagnement de 3 mois pour poser les bases solides de votre transformation personnelle.', duree: '3 mois', format: '6 séances individuelles', prix: '1 200$', inclus: ['6 séances de 60 min', 'Support WhatsApp 5j/7', 'Outils & exercices personnalisés', 'Accès à la bibliothèque de ressources'], couleur: '#2C3E35', photo: 'https://images.pexels.com/photos/4101143/pexels-photo-4101143.jpeg?auto=compress&cs=tinysrgb&w=800' },
    { id: 'transformation', nom: 'Transformation Totale', emoji: '🦋', description: 'Mon programme signature sur 6 mois — une métamorphose complète de votre vie professionnelle et personnelle.', duree: '6 mois', format: '12 séances + groupe', prix: '2 800$', inclus: ['12 séances individuelles', 'Accès groupe privé', 'Support illimité', 'Retraite coaching 1 journée', 'Garantie résultats'], couleur: '#8B6F47', populaire: true, photo: 'https://images.pexels.com/photos/3768911/pexels-photo-3768911.jpeg?auto=compress&cs=tinysrgb&w=800' },
    { id: 'vip', nom: 'Journée VIP Intensive', emoji: '💫', description: 'Une journée entière dédiée à vous — pour débloquer une situation, prendre une décision ou lancer votre projet.', duree: '1 journée', format: 'Présentiel ou virtuel', prix: '1 500$', inclus: ['7h d\'accompagnement intensif', 'Rapport de session détaillé', 'Plan d\'action 90 jours', 'Suivi 30 jours post-journée'], couleur: '#C9A96E', photo: 'https://images.pexels.com/photos/5325104/pexels-photo-5325104.jpeg?auto=compress&cs=tinysrgb&w=800' },
  ],
  temoignages: [
    { texte: "En 6 mois avec Sophie, j'ai quitté un emploi qui m'étouffait, lancé mon entreprise et retrouvé une joie de vivre que j'avais perdue depuis des années. Cette expérience m'a littéralement sauvé.", auteur: 'Marc Thibodeau', titre: 'Entrepreneur, Montréal', photo: 'https://images.pexels.com/photos/5669619/pexels-photo-5669619.jpeg?auto=compress&cs=tinysrgb&w=400', note: 5, transformation: 'Reconversion professionnelle' },
    { texte: "J'avais essayé plusieurs coachs avant Sophie. La différence? Elle ne te donne pas des réponses génériques — elle t'aide à trouver TES réponses. Trois mois plus tard, j'ai enfin osé demander la promotion que je méritais depuis 2 ans.", auteur: 'Élodie Beaumont', titre: 'Directrice marketing', photo: 'https://images.pexels.com/photos/3822622/pexels-photo-3822622.jpeg?auto=compress&cs=tinysrgb&w=400', note: 5, transformation: 'Confiance & leadership' },
    { texte: "La Journée VIP a été la meilleure décision de ma vie. En 7 heures, on a démonté des années de blocages et j'ai un plan d'action clair. Sophie est incroyablement perspicace et bienveillante.", auteur: 'Jean-François Cyr', titre: 'Médecin', photo: 'https://images.pexels.com/photos/7176026/pexels-photo-7176026.jpeg?auto=compress&cs=tinysrgb&w=400', note: 5, transformation: 'Équilibre vie personnelle/pro' },
  ],
  faq: [
    { question: 'Comment savoir si le coaching est fait pour moi?', reponse: "Le coaching est idéal si vous traversez une transition importante, vous sentez bloqué malgré vos efforts, cherchez plus de clarté ou souhaitez accélérer votre croissance. L'appel découverte gratuit est le meilleur moyen de le savoir." },
    { question: 'Combien de temps avant de voir des résultats?', reponse: "La plupart de mes clients ressentent un premier déclic dès la 2e ou 3e séance. Des changements concrets et durables s'installent généralement entre le 1er et le 3e mois. Chaque parcours est unique." },
    { question: 'Les séances se déroulent comment?', reponse: "En vidéo (Zoom ou Teams) ou par téléphone, selon votre préférence. Les séances durent 60 minutes et sont structurées mais adaptées à ce dont vous avez besoin ce jour-là." },
    { question: 'Puis-je annuler ou reporter?', reponse: "Oui, avec un préavis de 48 heures. Je comprends que la vie est imprévisible. La flexibilité fait partie de mon approche." },
    { question: 'Offrez-vous un paiement en plusieurs fois?', reponse: "Absolument. Des plans de paiement mensuels sont disponibles pour tous les programmes. On en discute lors de l'appel découverte." },
  ],
  processus: [
    { etape: '01', titre: 'Appel Découverte', description: 'On se rencontre 45 min pour explorer vos défis et confirmer que nous sommes le bon match.' },
    { etape: '02', titre: 'Plan Personnalisé', description: 'Je construis un programme sur mesure aligné avec vos objectifs et votre rythme de vie.' },
    { etape: '03', titre: 'Accompagnement', description: 'Séances régulières, outils, support continu — vous avancez, je suis là à chaque étape.' },
    { etape: '04', titre: 'Transformation', description: 'Vous vivez la vie qui vous ressemble. Les résultats s\'installent et perdurent.' },
  ],
  adresse: '1234 rue Saint-Denis',
  ville: 'Montréal, QC',
  telephone: '(514) 555-0198',
  email: 'sophie@sophieleclair.com',
  calendlyUrl: '#',
  reseaux: { instagram: '#', facebook: '#', linkedin: '#', youtube: '#' },
  sections: [
    { id: 'hero',        actif: true,  ordre: 1,  label: 'Hero' },
    { id: 'stats',       actif: true,  ordre: 2,  label: 'Statistiques' },
    { id: 'piliers',     actif: true,  ordre: 3,  label: 'Les 4 Piliers' },
    { id: 'programmes',  actif: true,  ordre: 4,  label: 'Programmes' },
    { id: 'processus',   actif: true,  ordre: 5,  label: 'Processus' },
    { id: 'apropos',     actif: true,  ordre: 6,  label: 'À propos' },
    { id: 'temoignages', actif: true,  ordre: 7,  label: 'Témoignages' },
    { id: 'faq',         actif: true,  ordre: 8,  label: 'FAQ' },
    { id: 'contact',     actif: true,  ordre: 9,  label: 'Contact' },
  ],
  motsHero: [
    { texte: 'Osez', sub: 'Votre potentiel.' },
    { texte: 'Créez', sub: 'Votre avenir.' },
  ],
  certifications: ['Coach certifiée ICF', 'PNL Praticienne', 'Mindfulness MBSR', 'Formation Neurosciences'],
  objectifs: ['Reconversion professionnelle', 'Confiance & estime de soi', 'Équilibre vie personnelle/pro', 'Lancer mon projet', 'Relations & communication', 'Autre'],

  // Textes des sections
  etiquette: 'Coach de Vie',
  badgeHero: 'Coach Certifiée ICF',
  boutonAppelTexte: '☕ Appel découverte — Gratuit',
  boutonNavTexte: '☕ Appel gratuit',
  boutonMenuTexte: 'Appel découverte gratuit',
  boutonProgrammesTexte: 'Voir les programmes →',
  preuveTexte: '340+ clients transformés',
  decouvrirTexte: 'Découvrir',
  methodeSurtitre: 'Ma Méthode',
  methodeTitre: 'Les 4 Piliers de la Transformation',
  methodeTexte: 'Une approche complète et intégrée pour une transformation qui dure.',
  roueMot1: 'MA',
  roueMot2: 'MÉTHODE',
  progSurtitre: 'Investissez en vous',
  progTitre: 'Programmes d\'Accompagnement',
  progTexte: 'Survolez une carte pour découvrir ce qui vous attend.',
  progTexteMobile: 'Touchez une carte pour découvrir les détails.',
  populaireTexte: '★ POPULAIRE',
  boutonProgrammeTexte: 'Commencer ce programme',
  commencerTexte: 'Commencer',
  procSurtitre: 'Comment ça fonctionne',
  procTitre: 'Votre Parcours en 4 Étapes',
  boutonParcoursTexte: 'Commencer mon parcours →',
  coachSurtitre: 'Votre Coach',
  expTexte: 'ans d\'exp.',
  temSurtitre: 'Ils ont changé de vie',
  temTitre: 'Leurs Transformations',
  faqSurtitre: 'Questions fréquentes',
  faqTitre: 'Vous vous demandez...',
  contactSurtitre: 'Première étape',
  contactTitre: 'Réservez votre',
  contactAccent: 'Appel Découverte',
  contactTexte: '45 minutes. Sans engagement. Pour explorer ensemble si nous sommes le bon match pour votre transformation.',
  formulaireTitre: 'Votre appel découverte gratuit',
  messageExemple: 'Décrivez brièvement votre situation actuelle...',
  formulaireBouton: '☕ Réserver mon appel gratuit',
  formulaireNote: 'Aucun engagement · Réponse sous 24h',
  succesTitre: 'Message envoyé!',
  succesTexte: 'Je vous reviens dans les 24 heures pour planifier votre appel découverte gratuit.',
  piedMention: 'Coach de Vie Certifiée ICF',
  piedSlogan: '🌿 Transformez votre vie, un pas à la fois',
};

// ─── LECTURE DES RÉGLAGES ─────────────────────────────────────────────────────

const chaine = (v: any) => (typeof v === 'string' ? v : '');
const objets = (l: any[]) => l.filter(x => x && typeof x === 'object');
const chaines = (l: any): string[] => (Array.isArray(l) ? l.filter(x => typeof x === 'string') : []);
const couleurOu = (v: any, def: string) => (/^#[0-9a-fA-F]{6}$/.test(chaine(v)) ? v : def);

export function completerCoach(c: any): ConfigCoachVie {
  const d = CONFIG_COACH_DEFAUT;
  const r = completer(d, c);
  const gardees = objets(r.sections).filter(s => d.sections.some(k => k.id === s.id));
  return {
    ...r,
    couleurOr: couleurOu(r.couleurOr, d.couleurOr),
    couleurVert: couleurOu(r.couleurVert, d.couleurVert),
    couleurFond: couleurOu(r.couleurFond, d.couleurFond),
    couleurSable: couleurOu(r.couleurSable, d.couleurSable),
    couleurSauge: couleurOu(r.couleurSauge, d.couleurSauge),
    couleurPied: couleurOu(r.couleurPied, d.couleurPied),
    couleurCarte: couleurOu(r.couleurCarte, d.couleurCarte),
    couleurTexteClair: couleurOu(r.couleurTexteClair, d.couleurTexteClair),
    couleurTexteCarte: couleurOu(r.couleurTexteCarte, d.couleurTexteCarte),
    couleurSaisie: couleurOu(r.couleurSaisie, d.couleurSaisie),
    sections: [
      ...gardees.map((s: any) => ({ id: s.id, actif: s.actif !== false, ordre: Number(s.ordre) || 0, label: d.sections.find(k => k.id === s.id)!.label })),
      ...d.sections.filter(k => !gardees.some((s: any) => s.id === k.id)),
    ],
    stats: objets(r.stats).map(s => ({ valeur: chaine(s.valeur), label: chaine(s.label), icone: chaine(s.icone) })),
    piliers: objets(r.piliers).map(p => ({ titre: chaine(p.titre), description: chaine(p.description), icone: chaine(p.icone), couleur: couleurOu(p.couleur, d.couleurOr) })),
    programmes: objets(r.programmes).map((p, i) => ({
      id: chaine(p.id) || `prog${i}`, nom: chaine(p.nom), emoji: chaine(p.emoji), description: chaine(p.description), duree: chaine(p.duree),
      format: chaine(p.format), prix: chaine(p.prix), inclus: chaines(p.inclus), couleur: couleurOu(p.couleur, d.couleurOr), populaire: p.populaire === true, photo: chaine(p.photo),
    })),
    temoignages: objets(r.temoignages).map(t => ({ texte: chaine(t.texte), auteur: chaine(t.auteur), titre: chaine(t.titre), photo: chaine(t.photo), note: Math.max(1, Math.min(5, Math.round(Number(t.note) || 5))), transformation: chaine(t.transformation) })),
    faq: objets(r.faq).map(f => ({ question: chaine(f.question), reponse: chaine(f.reponse) })),
    processus: objets(r.processus).map(p => ({ etape: chaine(p.etape), titre: chaine(p.titre), description: chaine(p.description) })),
    motsHero: objets(r.motsHero).map(m => ({ texte: chaine(m.texte), sub: chaine(m.sub) })),
    certifications: chaines(r.certifications),
    objectifs: chaines(r.objectifs),
  };
}

// config.coach, sinon les anciens réglages enregistrés directement à la racine
export function lireConfigCoach(config: any) {
  if (config?.coach) return config.coach;
  return typeof config?.nomCoach === 'string' ? config : undefined;
}

// ─── HELPERS ──────────────────────────────────────────────────────────────────

const PLAYFAIR = "'Playfair Display', Georgia, serif";
const LATO = "'Lato', system-ui, sans-serif";
const fondImage = (url: string) => (url ? `url("${url.replace(/["\\\n\r]/g, encodeURIComponent)}")` : undefined);

function getStyle(c: ConfigCoachVie) {
  const co = c.couleurOr;
  const cv = c.couleurVert;
  // :where() = priorité nulle, pour ne pas écraser le style des add-ons
  return `
    :where(.vco) *, :where(.vco) { box-sizing: border-box; margin: 0; padding: 0; }
    .vco [id^="vco-"] { scroll-margin-top: 72px; }
    .vco-btn-or { display:inline-flex; align-items:center; justify-content:center; gap:8px; padding:14px 32px; border-radius:50px; background:${co}; color:${c.couleurTexteClair}; border:none; font-family:${LATO}; font-size:15px; font-weight:700; cursor:pointer; letter-spacing:0.04em; transition:all 0.3s; box-shadow:0 4px 20px ${voile(co, '40')}; text-decoration:none; text-align:center; }
    .vco-btn-or:hover { transform:translateY(-2px); box-shadow:0 8px 30px ${voile(co, '60')}; filter:brightness(.92); }
    .vco-btn-vide { display:inline-flex; align-items:center; gap:8px; padding:13px 30px; border-radius:50px; background:transparent; color:${c.couleurTexteClair}; border:2px solid ${voile(c.couleurTexteClair, '80')}; font-family:${LATO}; font-size:15px; font-weight:600; cursor:pointer; letter-spacing:0.04em; transition:all 0.3s; }
    .vco-btn-vide:hover { background:${voile(c.couleurTexteClair, '1a')}; border-color:${c.couleurTexteClair}; transform:translateY(-2px); }
    .vco-lien:hover { color:${co} !important; }
    .vco-reseau:hover { border-color:${co} !important; }
    @keyframes vco-flotte { 0%,100%{transform:translate(-50%,0)} 50%{transform:translate(-50%,-12px)} }
    @keyframes vco-tourne { from{transform:translateY(-50%) rotate(0deg)} to{transform:translateY(-50%) rotate(360deg)} }
    @keyframes vco-etoile { 0%{opacity:0;transform:translateY(0) scale(0)} 20%{opacity:1;transform:translateY(-30px) scale(1)} 100%{opacity:0;transform:translateY(-120px) scale(0.3)} }
    @keyframes vco-apparait { from{opacity:0;transform:translateY(30px)} to{opacity:1;transform:translateY(0)} }
    @keyframes vco-anneau { 0%{transform:scale(1);opacity:0.6} 100%{transform:scale(1.4);opacity:0} }
    .vco-flip { perspective:1000px; cursor:pointer; }
    .vco-flip-in { display:grid; height:100%; transform-style:preserve-3d; transition:transform .6s cubic-bezier(0.4,0,0.2,1); }
    .vco-face { grid-area:1 / 1; backface-visibility:hidden; -webkit-backface-visibility:hidden; border-radius:20px; position:relative; min-width:0; }
    .vco-dos { transform:rotateY(180deg); }
    .vco-flip.vco-tournee .vco-flip-in { transform:rotateY(180deg); }
    @media (hover:hover) { .vco-flip:hover .vco-flip-in { transform:rotateY(180deg); } }
    .vco .vco-formulaire .evend-addon-contact .ea-inp { background:${c.couleurCarte}; border:2px solid ${c.couleurSable}; border-radius:10px; color:${c.couleurSaisie}; }
    .vco .vco-formulaire .evend-addon-contact .ea-inp:focus { border-color:${co}; }
    .vco .vco-formulaire .evend-addon-contact { border-radius:24px; overflow:hidden; box-shadow:0 20px 60px rgba(0,0,0,0.08); }
    .vco .vco-formulaire .evend-addon-contact > div { border:none !important; }
    .vco .vco-formulaire .evend-addon-contact .ea-btn { border-radius:50px; font-size:16px; }
    @media (prefers-reduced-motion: reduce) { .vco * { animation:none !important; } .vco-flip-in { transition:none; } }
  `;
}

type Page = 'accueil' | 'piliers' | 'programmes' | 'apropos' | 'contact';
interface Ctx { config: ConfigCoachVie; mobile: boolean; petit: boolean; largeur: number; }

const marge = (mobile: boolean): React.CSSProperties => ({ padding: mobile ? '72px 20px 64px' : '100px 48px' });
const surtitreStyle = (co: string): React.CSSProperties => ({ fontFamily: LATO, fontSize: 11, fontWeight: 700, color: co, letterSpacing: '0.2em', textTransform: 'uppercase', marginBottom: 12 });
const titreStyle = (mobile: boolean, couleur: string): React.CSSProperties => ({ fontFamily: PLAYFAIR, fontSize: mobile ? 30 : 48, fontWeight: 700, color: couleur, lineHeight: 1.2 });

// Un lien d'appel : un vrai lien (Calendly) ou un bouton
interface Appel { href: string; clic: () => void; }
function BoutonAppel({ appel, children, style }: { appel: Appel; children: React.ReactNode; style?: React.CSSProperties }) {
  return appel.href
    ? <a className="vco-btn-or" href={appel.href} target="_blank" rel="noopener noreferrer" style={style}>{children}</a>
    : <button type="button" className="vco-btn-or" onClick={appel.clic} style={style}>{children}</button>;
}

// ─── SECTION HERO ─────────────────────────────────────────────────────────────

function SectionHero({ config, mobile, largeur, isPreview, appel, versProgrammes }: Ctx & { isPreview?: boolean; appel: Appel; versProgrammes?: () => void }) {
  const [etoiles, setEtoiles] = useState<{ id: number; x: number; y: number }[]>([]);
  const [halo, setHalo] = useState({ x: 50, y: 50 });
  const [index, setIndex] = useState(0);
  const co = config.couleurOr;
  const cv = config.couleurVert;
  const mots = [{ texte: config.tagline, sub: config.sousTagline }, ...config.motsHero.filter(m => m.texte || m.sub)];
  const mot = mots[index % mots.length];

  useEffect(() => {
    const t = window.setInterval(() => setIndex(i => i + 1), 3500);
    return () => window.clearInterval(t);
  }, []);

  useEffect(() => {
    let n = 0;
    const retraits: number[] = [];
    const t = window.setInterval(() => {
      const id = ++n;
      setEtoiles(s => [...s.slice(-12), { id, x: Math.random() * 100, y: 80 + Math.random() * 20 }]);
      retraits.push(window.setTimeout(() => setEtoiles(s => s.filter(e => e.id !== id)), 3000));
    }, 600);
    return () => { window.clearInterval(t); retraits.forEach(window.clearTimeout); };
  }, []);

  // le grand titre doit tenir dans l'écran, même avec un long mot
  const long = Math.max(1, ...mots.flatMap(m => `${m.texte} ${m.sub}`.split(/\s+/)).map(m => m.length));
  const taille = Math.max(28, Math.min(mobile ? 52 : 80, Math.floor((Math.min(largeur, 700) - (mobile ? 48 : 0)) / (long * 0.58))));
  const photos = [config.photoHero, config.photoAPropos, config.photoSignature].filter(Boolean);

  return (
    <section onMouseMove={e => { if (mobile) return; const r = e.currentTarget.getBoundingClientRect(); setHalo({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 }); }}
      style={{ minHeight: isPreview ? 700 : '100vh', position: 'relative', display: 'flex', alignItems: 'center', overflow: 'hidden', background: cv }}>
      <div style={{ position: 'absolute', inset: 0, backgroundImage: fondImage(config.photoHero), backgroundSize: 'cover', backgroundPosition: 'center', opacity: 0.25 }} />
      {!mobile && <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(circle 400px at ${halo.x}% ${halo.y}%, ${voile(co, '26')} 0%, transparent 70%)`, pointerEvents: 'none' }} />}
      <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(135deg, ${voile(cv, 'ee')} 0%, ${voile(cv, '99')} 50%, ${voile(cv, 'cc')} 100%)` }} />
      {etoiles.map(s => <div key={s.id} aria-hidden="true" style={{ position: 'absolute', left: `${s.x}%`, top: `${s.y}%`, fontSize: 12, animation: 'vco-etoile 3s ease-out forwards', pointerEvents: 'none', zIndex: 1 }}>✨</div>)}
      {!mobile && (
        <div aria-hidden="true" style={{ position: 'absolute', right: -80, top: '50%', transform: 'translateY(-50%)', width: 500, height: 500, opacity: 0.06, animation: 'vco-tourne 30s linear infinite' }}>
          <svg viewBox="0 0 200 200" style={{ width: '100%', height: '100%' }}>
            <circle cx="100" cy="100" r="90" stroke={co} strokeWidth="1" fill="none" />
            <circle cx="100" cy="100" r="60" stroke={co} strokeWidth="0.5" fill="none" />
            <circle cx="100" cy="100" r="30" stroke={co} strokeWidth="0.5" fill="none" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map(a => <line key={a} x1="100" y1="100" x2={100 + 90 * Math.cos((a * Math.PI) / 180)} y2={100 + 90 * Math.sin((a * Math.PI) / 180)} stroke={co} strokeWidth="0.5" />)}
          </svg>
        </div>
      )}

      <div style={{ position: 'relative', zIndex: 2, maxWidth: 1200, margin: '0 auto', padding: mobile ? '100px 24px 90px' : '140px 48px 100px', width: '100%' }}>
        <div style={{ maxWidth: 700 }}>
          {config.badgeHero && (
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: voile(co, '22'), border: `1px solid ${voile(co, '44')}`, borderRadius: 50, padding: '6px 18px', marginBottom: 28 }}>
              <span aria-hidden="true" style={{ fontSize: 11 }}>🌿</span>
              <span style={{ fontFamily: LATO, fontSize: 12, color: co, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase' }}>{config.badgeHero}</span>
            </div>
          )}
          <h1 style={{ fontFamily: PLAYFAIR, fontSize: taille, lineHeight: 1.1, letterSpacing: '-0.02em', marginBottom: 28 }}>
            <span style={{ display: 'block', color: config.couleurTexteClair, fontWeight: 700, minHeight: taille * 1.35 }}>{mot.texte}</span>
            <span style={{ display: 'block', color: co, fontWeight: 400, fontStyle: 'italic' }}>{mot.sub}</span>
          </h1>
          <p style={{ fontFamily: LATO, fontSize: mobile ? 16 : 19, color: voile(config.couleurTexteClair, 'bf'), lineHeight: 1.8, maxWidth: 560, marginBottom: 40 }}>{config.descriptionHero}</p>
          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
            <BoutonAppel appel={appel} style={{ fontSize: mobile ? 14 : 16 }}>{config.boutonAppelTexte}</BoutonAppel>
            {versProgrammes && <button type="button" className="vco-btn-vide" onClick={versProgrammes} style={{ fontSize: mobile ? 14 : 16 }}>{config.boutonProgrammesTexte}</button>}
          </div>
          <div style={{ marginTop: 48, display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{ display: 'flex' }}>
              {photos.map((p, i) => <div key={i} style={{ width: 36, height: 36, borderRadius: '50%', border: `2px solid ${co}`, backgroundImage: fondImage(p), backgroundSize: 'cover', backgroundPosition: 'center', marginLeft: i ? -10 : 0 }} />)}
            </div>
            {config.preuveTexte && (
              <div>
                <div style={{ fontFamily: LATO, fontSize: 13, color: config.couleurTexteClair, fontWeight: 700 }}>★★★★★</div>
                <div style={{ fontFamily: LATO, fontSize: 11, color: voile(config.couleurTexteClair, '99') }}>{config.preuveTexte}</div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div aria-hidden="true" style={{ position: 'absolute', bottom: 30, left: '50%', transform: 'translateX(-50%)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, animation: 'vco-flotte 2s ease-in-out infinite' }}>
        <div style={{ fontFamily: LATO, fontSize: 10, color: voile(co, '80'), letterSpacing: '0.15em', textTransform: 'uppercase' }}>{config.decouvrirTexte}</div>
        <div style={{ width: 1, height: 30, background: `linear-gradient(to bottom, ${co}, transparent)` }} />
      </div>
    </section>
  );
}

// ─── SECTION STATS ────────────────────────────────────────────────────────────

function SectionStats({ config, mobile }: Ctx) {
  const n = config.stats.length;
  return (
    <section style={{ background: config.couleurOr, padding: mobile ? '48px 16px' : '60px 48px' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', display: 'grid', gridTemplateColumns: `repeat(${Math.min(n, mobile ? 2 : 4)}, minmax(0, 1fr))`, rowGap: 24, columnGap: mobile ? 12 : 0 }}>
        {config.stats.map((s, i) => (
          <div key={i} style={{ textAlign: 'center', padding: mobile ? '16px 0' : '0 24px', borderRight: !mobile && i % 4 !== 3 && i < n - 1 ? `1px solid ${voile(config.couleurTexteClair, '4d')}` : 'none' }}>
            <div style={{ fontSize: mobile ? 28 : 20, marginBottom: 6 }}>{s.icone}</div>
            <div style={{ fontFamily: PLAYFAIR, fontSize: mobile ? 32 : 42, fontWeight: 700, color: config.couleurTexteClair, lineHeight: 1 }}>{s.valeur}</div>
            <div style={{ fontFamily: LATO, fontSize: mobile ? 11 : 12, color: voile(config.couleurTexteClair, 'bf'), marginTop: 6, fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase' }}>{s.label}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

// ─── SECTION PILIERS (roue animée) ────────────────────────────────────────────

function SectionPiliers({ config, mobile }: Ctx) {
  const [choisi, setChoisi] = useState(0);
  const co = config.couleurOr;
  const cv = config.couleurVert;
  const n = config.piliers.length;
  const actif = n ? choisi % n : 0;
  const pilier = config.piliers[actif];

  useEffect(() => {
    if (n < 2) return;
    const t = window.setInterval(() => setChoisi(i => (i + 1) % n), 2800);
    return () => window.clearInterval(t);
  }, [n]);

  if (!pilier) return null;
  return (
    <section style={{ ...marge(mobile), background: config.couleurFond }}>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: mobile ? 48 : 64 }}>
          <div style={surtitreStyle(co)}>{config.methodeSurtitre}</div>
          <h2 style={{ ...titreStyle(mobile, cv), marginBottom: 16 }}>{config.methodeTitre}</h2>
          <p style={{ fontFamily: LATO, fontSize: 17, color: config.couleurSauge, maxWidth: 560, margin: '0 auto', lineHeight: 1.7 }}>{config.methodeTexte}</p>
        </div>
        {mobile ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {config.piliers.map((p, i) => (
              <button key={i} type="button" aria-expanded={actif === i} onClick={() => setChoisi(i)} style={{ textAlign: 'left', background: actif === i ? p.couleur : config.couleurCarte, borderRadius: 16, padding: '20px', border: `2px solid ${actif === i ? p.couleur : config.couleurSable}`, cursor: 'pointer', transition: 'all 0.3s', display: 'flex', alignItems: 'center', gap: 16 }}>
                <span style={{ width: 48, height: 48, borderRadius: '50%', background: actif === i ? config.couleurCarte : voile(p.couleur, '33'), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, flexShrink: 0 }}>{p.icone}</span>
                <span style={{ minWidth: 0 }}>
                  <span style={{ display: 'block', fontFamily: PLAYFAIR, fontSize: 18, fontWeight: 700, color: actif === i ? config.couleurTexteClair : cv, marginBottom: 4 }}>{p.titre}</span>
                  {actif === i && <span style={{ display: 'block', fontFamily: LATO, fontSize: 13, color: config.couleurTexteClair, lineHeight: 1.6 }}>{p.description}</span>}
                </span>
              </button>
            ))}
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 60, alignItems: 'center' }}>
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <svg viewBox="0 0 300 300" style={{ width: '100%', maxWidth: 360, height: 'auto', overflow: 'visible' }}>
                {config.piliers.map((p, i) => {
                  const rad = (((i * 360) / n) * Math.PI) / 180;
                  const x = 150 + 110 * Math.sin(rad);
                  const y = 150 - 110 * Math.cos(rad);
                  const ici = actif === i;
                  return (
                    <g key={i} role="button" tabIndex={0} aria-label={p.titre} onClick={() => setChoisi(i)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setChoisi(i); } }} style={{ cursor: 'pointer' }}>
                      <line x1="150" y1="150" x2={x} y2={y} stroke={ici ? p.couleur : config.couleurSable} strokeWidth={ici ? 2 : 1} strokeDasharray={ici ? 'none' : '4 4'} style={{ transition: 'all 0.3s' }} />
                      <circle cx={x} cy={y} r={ici ? 36 : 30} fill={ici ? p.couleur : config.couleurCarte} stroke={p.couleur} strokeWidth={ici ? 3 : 1.5} style={{ transition: 'all 0.3s' }} />
                      {ici && <circle cx={x} cy={y} r={42} fill="none" stroke={p.couleur} strokeWidth="1.5" opacity="0.4" style={{ animation: 'vco-anneau 1.5s ease-out infinite', transformOrigin: `${x}px ${y}px` }} />}
                      <text x={x} y={y + 6} textAnchor="middle" fontSize="18" style={{ userSelect: 'none' }}>{p.icone}</text>
                    </g>
                  );
                })}
                <circle cx="150" cy="150" r="45" fill={co} />
                <text x="150" y="144" textAnchor="middle" fontSize="11" fontFamily="Lato, sans-serif" fontWeight="700" fill={config.couleurTexteClair} letterSpacing="1">{config.roueMot1}</text>
                <text x="150" y="158" textAnchor="middle" fontSize="11" fontFamily="Lato, sans-serif" fontWeight="700" fill={config.couleurTexteClair} letterSpacing="1">{config.roueMot2}</text>
                <circle cx="150" cy="150" r="110" fill="none" stroke={config.couleurSable} strokeWidth="1" strokeDasharray="3 6" style={{ pointerEvents: 'none' }} />
              </svg>
            </div>
            <div key={actif} style={{ animation: 'vco-apparait 0.4s ease-out', minWidth: 0 }}>
              <div style={{ fontSize: 52, marginBottom: 16 }}>{pilier.icone}</div>
              <div style={surtitreStyle(pilier.couleur)}>Pilier {actif + 1} / {n}</div>
              <h3 style={{ fontFamily: PLAYFAIR, fontSize: 42, fontWeight: 700, color: cv, marginBottom: 20, lineHeight: 1.1 }}>{pilier.titre}</h3>
              <p style={{ fontFamily: LATO, fontSize: 18, color: config.couleurSauge, lineHeight: 1.8, marginBottom: 28 }}>{pilier.description}</p>
              <div style={{ display: 'flex', gap: 8 }}>
                {config.piliers.map((p, i) => <button key={i} type="button" aria-label={`Pilier ${i + 1}`} onClick={() => setChoisi(i)} style={{ width: i === actif ? 32 : 8, height: 8, borderRadius: 4, background: i === actif ? p.couleur : config.couleurSable, border: 'none', cursor: 'pointer', transition: 'all 0.3s' }} />)}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

// ─── SECTION PROGRAMMES ───────────────────────────────────────────────────────

function SectionProgrammes({ config, mobile, commencer }: Ctx & { commencer: () => void }) {
  const [ouvert, setOuvert] = useState<string | null>(null);
  const co = config.couleurOr;
  const cv = config.couleurVert;
  const coche = (items: string[], couleurTexte: string) => items.map((x, j) => (
    <div key={j} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, marginBottom: 6 }}>
      <span aria-hidden="true" style={{ color: co, fontWeight: 700, fontSize: 13 }}>✓</span>
      <span style={{ fontFamily: LATO, fontSize: 13, color: couleurTexte, lineHeight: 1.4 }}>{x}</span>
    </div>
  ));

  if (!config.programmes.length) return null;
  return (
    <section style={{ ...marge(mobile), background: cv }}>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: mobile ? 48 : 64 }}>
          <div style={surtitreStyle(co)}>{config.progSurtitre}</div>
          <h2 style={{ ...titreStyle(mobile, config.couleurTexteClair), marginBottom: 16 }}>{config.progTitre}</h2>
          <p style={{ fontFamily: LATO, fontSize: 17, color: voile(config.couleurTexteClair, 'a6'), maxWidth: 520, margin: '0 auto', lineHeight: 1.7 }}>{mobile ? config.progTexteMobile : config.progTexte}</p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'repeat(2, minmax(0, 1fr))', gap: 24 }}>
          {config.programmes.map((p, i) => {
            const cle = `${p.id}-${i}`;
            const tourne = ouvert === cle;
            if (mobile) return (
              <div key={cle} style={{ background: voile(config.couleurTexteClair, '12'), border: `1px solid ${voile(config.couleurTexteClair, tourne ? '40' : '1a')}`, borderRadius: 16, overflow: 'hidden' }}>
                <button type="button" aria-expanded={tourne} onClick={() => setOuvert(tourne ? null : cle)} style={{ width: '100%', background: 'none', border: 'none', textAlign: 'left', padding: '20px', display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 14, cursor: 'pointer' }}>
                  <span style={{ fontSize: 32, flexShrink: 0 }}>{p.emoji}</span>
                  <span style={{ flex: 1, minWidth: 120 }}>
                    <span style={{ display: 'block', fontFamily: PLAYFAIR, fontSize: 18, fontWeight: 700, color: config.couleurTexteClair }}>{p.nom}</span>
                    <span style={{ display: 'block', fontFamily: LATO, fontSize: 13, color: co, fontWeight: 700 }}>{p.prix}</span>
                  </span>
                  {p.populaire && <span style={{ background: co, color: config.couleurTexteClair, fontSize: 9, fontWeight: 800, padding: '3px 8px', borderRadius: 4, letterSpacing: '0.1em' }}>{config.populaireTexte}</span>}
                  <span aria-hidden="true" style={{ color: voile(config.couleurTexteClair, '80'), fontSize: 18, transition: 'transform 0.3s', transform: tourne ? 'rotate(90deg)' : 'none' }}>›</span>
                </button>
                {tourne && (
                  <div style={{ padding: '0 20px 20px' }}>
                    <p style={{ fontFamily: LATO, fontSize: 14, color: voile(config.couleurTexteClair, 'b3'), lineHeight: 1.6, marginBottom: 16 }}>{p.description}</p>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 8, marginBottom: 16 }}>
                      {([['Durée', p.duree], ['Format', p.format]] as const).map(([l, v]) => (
                        <div key={l} style={{ background: voile(config.couleurTexteClair, '0f'), borderRadius: 8, padding: '10px 12px' }}>
                          <div style={{ fontSize: 10, color: co, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 2 }}>{l}</div>
                          <div style={{ fontFamily: LATO, fontSize: 13, color: config.couleurTexteClair, fontWeight: 600 }}>{v}</div>
                        </div>
                      ))}
                    </div>
                    {coche(p.inclus, voile(config.couleurTexteClair, 'bf'))}
                    <button type="button" className="vco-btn-or" onClick={commencer} style={{ width: '100%', marginTop: 16, padding: '14px 16px' }}>{config.commencerTexte} — {p.prix}</button>
                  </div>
                )}
              </div>
            );
            return (
              <div key={cle} className={`vco-flip${tourne ? ' vco-tournee' : ''}`} role="group" tabIndex={0} aria-label={p.nom} style={{ minHeight: 360 }}
                onClick={() => setOuvert(tourne ? null : cle)} onMouseLeave={() => setOuvert(null)}
                onKeyDown={e => { if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); setOuvert(tourne ? null : cle); } }}>
                <div className="vco-flip-in">
                  <div className="vco-face" style={{ overflow: 'hidden', border: `1px solid ${voile(config.couleurTexteClair, '1f')}`, minHeight: 360 }}>
                    <div style={{ position: 'absolute', inset: 0, backgroundImage: fondImage(p.photo), backgroundSize: 'cover', backgroundPosition: 'center' }} />
                    <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(to top, ${cv} 40%, transparent 100%)` }} />
                    {p.populaire && <div style={{ position: 'absolute', top: 16, right: 16, background: co, color: config.couleurTexteClair, fontSize: 10, fontWeight: 800, padding: '4px 12px', borderRadius: 50, letterSpacing: '0.1em' }}>{config.populaireTexte}</div>}
                    <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '24px 28px' }}>
                      <div style={{ fontSize: 36, marginBottom: 8 }}>{p.emoji}</div>
                      <h3 style={{ fontFamily: PLAYFAIR, fontSize: 24, fontWeight: 700, color: config.couleurTexteClair, marginBottom: 6 }}>{p.nom}</h3>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                        <span style={{ fontFamily: LATO, fontSize: 13, color: voile(config.couleurTexteClair, 'a6') }}>{[p.duree, p.format].filter(Boolean).join(' · ')}</span>
                        <span style={{ fontFamily: PLAYFAIR, fontSize: 22, fontWeight: 700, color: co, whiteSpace: 'nowrap' }}>{p.prix}</span>
                      </div>
                    </div>
                  </div>
                  <div className="vco-face vco-dos" style={{ background: config.couleurCarte, padding: 28, border: `2px solid ${voile(p.couleur, '30')}`, display: 'flex', flexDirection: 'column' }}>
                    <h3 style={{ fontFamily: PLAYFAIR, fontSize: 22, fontWeight: 700, color: cv, marginBottom: 10 }}>{p.emoji} {p.nom}</h3>
                    <p style={{ fontFamily: LATO, fontSize: 14, color: config.couleurSauge, lineHeight: 1.6, marginBottom: 16, flex: 1 }}>{p.description}</p>
                    <div style={{ marginBottom: 16 }}>{coche(p.inclus, config.couleurTexteCarte)}</div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 16 }}>
                      <span style={{ fontFamily: PLAYFAIR, fontSize: 28, fontWeight: 700, color: co }}>{p.prix}</span>
                      <span style={{ fontFamily: LATO, fontSize: 12, color: config.couleurSauge }}>{p.duree}</span>
                    </div>
                    <button type="button" className="vco-btn-or" onClick={e => { e.stopPropagation(); commencer(); }} style={{ width: '100%' }}>{config.boutonProgrammeTexte}</button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// ─── SECTION PROCESSUS ────────────────────────────────────────────────────────

function SectionProcessus({ config, mobile, commencer }: Ctx & { commencer: () => void }) {
  const co = config.couleurOr;
  const cv = config.couleurVert;
  const n = config.processus.length;
  if (!n) return null;
  return (
    <section style={{ ...marge(mobile), background: config.couleurSable }}>
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: mobile ? 48 : 64 }}>
          <div style={surtitreStyle(co)}>{config.procSurtitre}</div>
          <h2 style={titreStyle(mobile, cv)}>{config.procTitre}</h2>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${mobile ? 1 : Math.min(n, 4)}, minmax(0, 1fr))`, gap: mobile ? 28 : 32, position: 'relative' }}>
          {!mobile && n > 1 && n <= 4 && <div style={{ position: 'absolute', top: 36, left: `${50 / n}%`, right: `${50 / n}%`, height: 2, background: `linear-gradient(to right, ${co}, ${cv})`, zIndex: 0 }} />}
          {config.processus.map((p, i) => (
            <div key={i} style={{ position: 'relative', zIndex: 1, textAlign: 'center' }}>
              <div style={{ width: 72, height: 72, borderRadius: '50%', background: i % 2 === 0 ? co : cv, margin: '0 auto 20px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: PLAYFAIR, fontSize: 24, fontWeight: 700, color: config.couleurTexteClair, boxShadow: `0 8px 24px ${voile(i % 2 === 0 ? co : cv, '40')}` }}>{p.etape}</div>
              <h3 style={{ fontFamily: PLAYFAIR, fontSize: mobile ? 20 : 18, fontWeight: 700, color: cv, marginBottom: 10 }}>{p.titre}</h3>
              <p style={{ fontFamily: LATO, fontSize: 13, color: config.couleurSauge, lineHeight: 1.7 }}>{p.description}</p>
            </div>
          ))}
        </div>
        <div style={{ textAlign: 'center', marginTop: mobile ? 40 : 56 }}>
          <button type="button" className="vco-btn-or" onClick={commencer}>{config.boutonParcoursTexte}</button>
        </div>
      </div>
    </section>
  );
}

// ─── SECTION À PROPOS ─────────────────────────────────────────────────────────

function SectionAPropos({ config, mobile }: Ctx) {
  const co = config.couleurOr;
  const cv = config.couleurVert;
  const photo: React.CSSProperties = { position: 'absolute', backgroundSize: 'cover', backgroundPosition: 'center', backgroundColor: config.couleurSable };
  return (
    <section style={{ ...marge(mobile), background: config.couleurFond }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'repeat(2, minmax(0, 1fr))', gap: mobile ? 40 : 80, alignItems: 'center' }}>
        <div style={{ position: 'relative', height: mobile ? 320 : 500 }}>
          <div style={{ ...photo, top: 0, left: 0, width: '78%', height: '85%', borderRadius: 20, backgroundImage: fondImage(config.photoAPropos), boxShadow: '0 20px 60px rgba(0,0,0,0.12)' }} />
          <div style={{ ...photo, bottom: 0, right: 0, width: '55%', height: '55%', borderRadius: 16, backgroundImage: fondImage(config.photoSignature), border: `4px solid ${config.couleurFond}`, boxShadow: '0 12px 40px rgba(0,0,0,0.12)' }} />
          {config.anneesExp && (
            <div style={{ position: 'absolute', top: '40%', right: mobile ? 0 : -8, background: co, borderRadius: 16, padding: '16px 20px', textAlign: 'center', boxShadow: `0 8px 24px ${voile(co, '40')}` }}>
              <div style={{ fontFamily: PLAYFAIR, fontSize: 32, fontWeight: 700, color: config.couleurTexteClair, lineHeight: 1 }}>{config.anneesExp}</div>
              <div style={{ fontFamily: LATO, fontSize: 10, color: voile(config.couleurTexteClair, 'd9'), letterSpacing: '0.1em', textTransform: 'uppercase', marginTop: 4 }}>{config.expTexte}</div>
            </div>
          )}
        </div>
        <div style={{ minWidth: 0 }}>
          <div style={surtitreStyle(co)}>{config.coachSurtitre}</div>
          <h2 style={{ ...titreStyle(mobile, cv), fontSize: mobile ? 32 : 44, marginBottom: 8 }}>{config.prenom}</h2>
          <h2 style={{ fontFamily: PLAYFAIR, fontSize: mobile ? 32 : 44, fontWeight: 400, fontStyle: 'italic', color: co, marginBottom: 24, lineHeight: 1.1 }}>{config.nomCoach}</h2>
          <p style={{ fontFamily: LATO, fontSize: 16, color: config.couleurSauge, lineHeight: 1.9, marginBottom: 28, whiteSpace: 'pre-line' }}>{config.descriptionAPropos}</p>
          {config.citation && (
            <div style={{ borderLeft: `3px solid ${co}`, paddingLeft: 20, marginBottom: 28 }}>
              <p style={{ fontFamily: PLAYFAIR, fontSize: 16, fontStyle: 'italic', color: cv, lineHeight: 1.7 }}>"{config.citation}"</p>
              <p style={{ fontFamily: LATO, fontSize: 12, color: co, fontWeight: 700, marginTop: 8, letterSpacing: '0.08em' }}>— {config.auteurCitation}</p>
            </div>
          )}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            {config.certifications.map((x, i) => <div key={i} style={{ background: config.couleurSable, borderRadius: 50, padding: '6px 14px', fontFamily: LATO, fontSize: 12, color: cv, fontWeight: 600 }}>✓ {x}</div>)}
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── SECTION TÉMOIGNAGES ──────────────────────────────────────────────────────

function SectionTemoignages({ config, mobile }: Ctx) {
  const [choisi, setChoisi] = useState(0);
  const co = config.couleurOr;
  const n = config.temoignages.length;
  if (!n) return null;
  const idx = choisi % n;
  const t = config.temoignages[idx];
  const fleche: React.CSSProperties = { width: 40, height: 40, borderRadius: '50%', background: voile(config.couleurTexteClair, '14'), border: `1px solid ${voile(config.couleurTexteClair, '26')}`, color: config.couleurTexteClair, cursor: 'pointer', fontSize: 18, flexShrink: 0 };
  return (
    <section style={{ ...marge(mobile), background: config.couleurVert, overflow: 'hidden' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: mobile ? 40 : 56 }}>
          <div style={surtitreStyle(co)}>{config.temSurtitre}</div>
          <h2 style={titreStyle(mobile, config.couleurTexteClair)}>{config.temTitre}</h2>
        </div>
        <div key={idx} style={{ background: voile(config.couleurTexteClair, '0f'), border: `1px solid ${voile(config.couleurTexteClair, '1f')}`, borderRadius: 24, padding: mobile ? '32px 22px' : '52px 64px', marginBottom: 28, animation: 'vco-apparait 0.5s ease-out' }}>
          <div aria-hidden="true" style={{ fontSize: mobile ? 36 : 52, color: co, fontFamily: PLAYFAIR, lineHeight: 1, marginBottom: 20 }}>"</div>
          <p style={{ fontFamily: PLAYFAIR, fontSize: mobile ? 18 : 24, fontStyle: 'italic', color: config.couleurTexteClair, lineHeight: 1.7, marginBottom: 28 }}>{t.texte}</p>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
            {t.photo && <div style={{ width: 52, height: 52, borderRadius: '50%', backgroundImage: fondImage(t.photo), backgroundSize: 'cover', backgroundPosition: 'center', border: `2px solid ${co}`, flexShrink: 0 }} />}
            <div>
              <div style={{ fontFamily: LATO, fontSize: 15, fontWeight: 700, color: config.couleurTexteClair }}>{t.auteur}</div>
              <div style={{ fontFamily: LATO, fontSize: 12, color: voile(config.couleurTexteClair, '8c') }}>{t.titre}</div>
            </div>
            {t.transformation && (
              <div style={{ marginLeft: 'auto', background: voile(co, '22'), border: `1px solid ${voile(co, '44')}`, borderRadius: 50, padding: '5px 14px' }}>
                <span style={{ fontFamily: LATO, fontSize: 11, color: co, fontWeight: 700 }}>✨ {t.transformation}</span>
              </div>
            )}
          </div>
        </div>
        {n > 1 && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap', gap: mobile ? 10 : 20 }}>
            <button type="button" aria-label="Témoignage précédent" onClick={() => setChoisi((idx - 1 + n) % n)} style={fleche}>‹</button>
            {config.temoignages.map((_, i) => <button key={i} type="button" aria-label={`Témoignage ${i + 1}`} onClick={() => setChoisi(i)} style={{ width: i === idx ? 28 : 8, height: 8, borderRadius: 4, background: i === idx ? co : voile(config.couleurTexteClair, '33'), border: 'none', cursor: 'pointer', transition: 'all 0.3s' }} />)}
            <button type="button" aria-label="Témoignage suivant" onClick={() => setChoisi((idx + 1) % n)} style={fleche}>›</button>
          </div>
        )}
      </div>
    </section>
  );
}

// ─── SECTION FAQ ──────────────────────────────────────────────────────────────

function SectionFAQ({ config, mobile }: Ctx) {
  const [ouvert, setOuvert] = useState<number | null>(null);
  const co = config.couleurOr;
  const cv = config.couleurVert;
  if (!config.faq.length) return null;
  return (
    <section style={{ ...marge(mobile), background: config.couleurFond }}>
      <div style={{ maxWidth: 780, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: mobile ? 40 : 56 }}>
          <div style={surtitreStyle(co)}>{config.faqSurtitre}</div>
          <h2 style={titreStyle(mobile, cv)}>{config.faqTitre}</h2>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {config.faq.map((f, i) => (
            <div key={i} style={{ background: config.couleurCarte, borderRadius: 14, border: `2px solid ${ouvert === i ? co : config.couleurSable}`, overflow: 'hidden', transition: 'border-color 0.3s', boxShadow: ouvert === i ? `0 8px 24px ${voile(co, '18')}` : 'none' }}>
              <button type="button" aria-expanded={ouvert === i} onClick={() => setOuvert(ouvert === i ? null : i)} style={{ width: '100%', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', padding: mobile ? '16px 18px' : '20px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                <span style={{ fontFamily: LATO, fontSize: mobile ? 14 : 16, fontWeight: 700, color: cv, lineHeight: 1.4, flex: 1 }}>{f.question}</span>
                <span aria-hidden="true" style={{ width: 28, height: 28, borderRadius: '50%', background: ouvert === i ? co : config.couleurSable, display: 'flex', alignItems: 'center', justifyContent: 'center', color: ouvert === i ? config.couleurTexteClair : cv, fontSize: 16, fontWeight: 700, flexShrink: 0, transition: 'all 0.3s', transform: ouvert === i ? 'rotate(45deg)' : 'none' }}>+</span>
              </button>
              {ouvert === i && (
                <div style={{ padding: mobile ? '0 18px 16px' : '0 24px 20px', borderTop: `1px solid ${config.couleurSable}` }}>
                  <p style={{ fontFamily: LATO, fontSize: 15, color: config.couleurSauge, lineHeight: 1.8, paddingTop: 16 }}>{f.reponse}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── RÉSEAUX SOCIAUX ──────────────────────────────────────────────────────────
// vide = masqué, « # » = icône sans lien

function Reseaux({ config }: { config: ConfigCoachVie }) {
  const liste = ([['instagram', '📸', 'Instagram'], ['facebook', '📘', 'Facebook'], ['linkedin', '💼', 'LinkedIn'], ['youtube', '▶️', 'YouTube']] as const)
    .map(([cle, icone, nom]) => ({ cle, icone, nom, valeur: (config.reseaux?.[cle] || '').trim() }))
    .filter(x => x.valeur === '#' || lienWeb(x.valeur));
  if (!liste.length) return null;
  const style: React.CSSProperties = { width: 40, height: 40, borderRadius: '50%', background: config.couleurCarte, border: `2px solid ${config.couleurSable}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, textDecoration: 'none', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' };
  return (
    <div style={{ display: 'flex', gap: 10, marginTop: 24, flexWrap: 'wrap' }}>
      {liste.map(x => (x.valeur === '#'
        ? <span key={x.cle} title={x.nom} style={style}>{x.icone}</span>
        : <a key={x.cle} className="vco-reseau" href={lienWeb(x.valeur)} target="_blank" rel="noopener noreferrer" aria-label={x.nom} style={style}>{x.icone}</a>))}
    </div>
  );
}

// ─── SECTION CONTACT → messagerie du gestionnaire ─────────────────────────────

function SectionContact({ config, mobile, petit, vendeurId }: Ctx & { vendeurId: number }) {
  const co = config.couleurOr;
  const cv = config.couleurVert;
  const adresse = [config.adresse, config.ville].map(x => x.trim()).filter(Boolean).join(', ');
  const coordonnees = [
    { icone: '📞', valeur: config.telephone, href: `tel:${config.telephone.replace(/[^0-9+]/g, '')}` },
    { icone: '✉️', valeur: config.email, href: `mailto:${config.email}` },
    { icone: '📍', valeur: adresse, href: '' },
  ].filter(x => x.valeur);
  const champs: ChampFormulaire[] = [
    { id: 'nom', type: 'text', label: 'Prénom & Nom', placeholder: 'Marie Tremblay', requis: true },
    { id: 'email', type: 'email', label: 'Courriel', placeholder: 'marie@exemple.com', requis: true },
    { id: 'telephone', type: 'tel', label: 'Téléphone', placeholder: '(514) 555-0000', requis: true, largeurPleine: true },
    ...(config.objectifs.length ? [{ id: 'objectif', type: 'select' as const, label: 'Votre principal objectif', options: config.objectifs, requis: true, largeurPleine: true }] : []),
    { id: 'message', type: 'textarea', label: 'En quelques mots, où en êtes-vous?', placeholder: config.messageExemple, requis: true, largeurPleine: true },
  ];
  return (
    <section id="vco-contact" style={{ ...marge(mobile), background: config.couleurSable }}>
      <div style={{ maxWidth: 1100, margin: '0 auto', display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'repeat(2, minmax(0, 1fr))', gap: mobile ? 40 : 64, alignItems: 'start' }}>
        <div style={{ minWidth: 0 }}>
          <div style={surtitreStyle(co)}>{config.contactSurtitre}</div>
          <h2 style={{ ...titreStyle(mobile, cv), fontSize: mobile ? 30 : 44, marginBottom: 20 }}>{config.contactTitre}<br /><span style={{ fontStyle: 'italic', color: co }}>{config.contactAccent}</span></h2>
          <p style={{ fontFamily: LATO, fontSize: 16, color: config.couleurSauge, lineHeight: 1.8, marginBottom: 32 }}>{config.contactTexte}</p>
          {coordonnees.map((x, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 14 }}>
              <div aria-hidden="true" style={{ width: 40, height: 40, borderRadius: '50%', background: config.couleurCarte, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, flexShrink: 0, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>{x.icone}</div>
              {x.href
                ? <a className="vco-lien" href={x.href} style={{ fontFamily: LATO, fontSize: 15, color: cv, textDecoration: 'none', minWidth: 0, overflowWrap: 'anywhere' }}>{x.valeur}</a>
                : <span style={{ fontFamily: LATO, fontSize: 15, color: cv, minWidth: 0 }}>{x.valeur}</span>}
            </div>
          ))}
          {adresse && (
            <div style={{ height: 220, borderRadius: 16, overflow: 'hidden', marginTop: 20, background: config.couleurCarte }}>
              <iframe src={`https://maps.google.com/maps?q=${encodeURIComponent(adresse)}&t=&z=15&ie=UTF8&iwloc=&output=embed`} title="Localisation" width="100%" height="100%" style={{ border: 0, display: 'block' }} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
            </div>
          )}
          <Reseaux config={config} />
        </div>
        <div className="vco-formulaire" style={{ minWidth: 0 }}>
          <AddonContactVitrine
            isMobile={petit}
            theme={{ primary: co, primaryText: config.couleurTexteClair, bg: config.couleurCarte, secondary: config.couleurCarte, text: cv, textDim: config.couleurSauge, border: config.couleurSable, fontTitre: PLAYFAIR, fontTexte: LATO }}
            data={{
              titre: config.formulaireTitre,
              champs,
              boutonTexte: config.formulaireBouton,
              messageSuccesTitre: config.succesTitre,
              messageSuccesTexte: config.succesTexte,
              messageSuccesEmoji: '🌟',
              endpoint: '/api/vitrines-contact',
              vendeurId,
              templateId: 'cours-coach',
              composerMessage: f => ({ sujet: "Demande d'appel découverte", message: [f.objectif && `Objectif : ${f.objectif}.`, f.message].filter(Boolean).join('\n') }),
            }}
          />
          {config.formulaireNote && <p style={{ fontFamily: LATO, fontSize: 11, color: config.couleurSauge, textAlign: 'center', marginTop: 12 }}>{config.formulaireNote}</p>}
        </div>
      </div>
    </section>
  );
}

// ─── COMPOSANT PRINCIPAL ──────────────────────────────────────────────────────

export interface TemplateCoachVieProps extends PropsReservationVitrine {
  config?: any;
  vendeurId?: number | string;
  pubActive?: boolean;
  isPreview?: boolean;
}

export default function TemplateCoachVie({ config: configProp, vendeurId, pubActive, isPreview, siteId, reservationActive, abonnementActif }: TemplateCoachVieProps) {
  const config = completerCoach(configProp);
  const vid = Number(vendeurId || 0);
  const co = config.couleurOr;
  const cv = config.couleurVert;
  const [page, setPage] = useState<Page>('accueil');
  const [menu, setMenu] = useState(false);
  const [defile, setDefile] = useState(false);
  const { racine, largeur } = useLargeur();
  const mobile = largeur < 768;
  const petit = largeur < 600;
  const cacherBadge = useCacherBadge(vid);

  useEffect(() => {
    const fn = () => setDefile(window.scrollY > 50);
    fn();
    window.addEventListener('scroll', fn);
    return () => window.removeEventListener('scroll', fn);
  }, []);

  const avecResa = !!reservationActive && !!siteId;
  const avecAbo = !!abonnementActif && !!siteId;
  const active = (id: string) => config.sections.some(s => s.id === id && s.actif);

  const aller = (p: Page) => {
    setMenu(false); setPage(p);
    if (isPreview) racine.current?.scrollIntoView({ block: 'start' });
    else window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const defilerVers = (id: string) => setTimeout(() => racine.current?.querySelector(`#${id}`)?.scrollIntoView({ behavior: 'smooth' }), 60);
  const versAccueil = (id: string) => { setMenu(false); setPage('accueil'); defilerVers(id); };
  const commencer = () => aller('contact');

  // « Appel découverte » : réservation si l'add-on est actif, sinon Calendly, sinon le formulaire
  const calendly = lienWeb(config.calendlyUrl);
  const appel: Appel = avecResa ? { href: '', clic: () => versAccueil('vco-reserver') }
    : calendly ? { href: calendly, clic: () => setMenu(false) }
    : { href: '', clic: commencer };

  const liens: { nom: string; clic: () => void }[] = [
    { nom: 'Accueil', clic: () => aller('accueil') },
    ...(config.piliers.length ? [{ nom: 'Piliers', clic: () => aller('piliers') }] : []),
    ...(config.programmes.length ? [{ nom: 'Programmes', clic: () => aller('programmes') }] : []),
    { nom: 'À propos', clic: () => aller('apropos') },
    { nom: 'Contact', clic: () => aller('contact') },
    ...(avecResa ? [{ nom: 'Réserver', clic: () => versAccueil('vco-reserver') }] : []),
    ...(avecAbo ? [{ nom: 'Abonnements', clic: () => versAccueil('vco-abonnements') }] : []),
  ];
  const avecMenu = largeur < 960 + (avecResa ? 100 : 0) + (avecAbo ? 140 : 0);
  const clair = defile || menu;
  const encreNav = clair ? cv : config.couleurTexteClair;

  const ctx: Ctx = { config, mobile, petit, largeur };
  const themeAddon = { primary: co, bg: config.couleurFond, cardBg: config.couleurCarte, border: config.couleurSable, text: cv, textDim: config.couleurSauge, fontTitre: PLAYFAIR, fontTexte: LATO };

  const sections: Record<string, React.ReactNode> = {
    hero: <SectionHero {...ctx} isPreview={isPreview} appel={appel} versProgrammes={config.programmes.length ? () => aller('programmes') : undefined} />,
    stats: config.stats.length ? <SectionStats {...ctx} /> : null,
    piliers: <SectionPiliers {...ctx} />,
    programmes: <SectionProgrammes {...ctx} commencer={commencer} />,
    processus: <SectionProcessus {...ctx} commencer={commencer} />,
    apropos: <SectionAPropos {...ctx} />,
    temoignages: <SectionTemoignages {...ctx} />,
    faq: <SectionFAQ {...ctx} />,
    contact: <SectionContact {...ctx} vendeurId={vid} />,
  };
  const ordre = [...config.sections].filter(s => s.actif).sort((a, b) => a.ordre - b.ordre);

  const reservation = avecResa && (
    <div style={{ background: config.couleurFond }}>
      <AddonsReservationVitrine siteId={siteId} reservationActive theme={themeAddon} idReservation="vco-reserver" idAbonnement="vco-abonnements"
        choix={config.programmes.length ? { label: 'Programme souhaité', options: config.programmes.map(p => p.nom) } : undefined} />
    </div>
  );
  const abonnement = avecAbo && (
    <div style={{ background: config.couleurFond }}>
      <AddonsReservationVitrine siteId={siteId} abonnementActif theme={themeAddon} idReservation="vco-reserver" idAbonnement="vco-abonnements" />
    </div>
  );

  const titrePied: React.CSSProperties = { fontFamily: LATO, fontSize: 9, fontWeight: 700, color: co, letterSpacing: '0.2em', textTransform: 'uppercase', marginBottom: 16 };
  const lienPied: React.CSSProperties = { display: 'block', fontFamily: LATO, fontSize: 13, color: voile(config.couleurTexteClair, '59'), marginBottom: 8, cursor: 'pointer', background: 'none', border: 'none', textAlign: 'left', transition: 'color 0.2s' };
  const pied = (
    <footer style={{ background: config.couleurPied, padding: mobile ? '48px 24px 24px' : '64px 48px 32px', overflowWrap: 'anywhere' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'minmax(0, 2fr) minmax(0, 1fr) minmax(0, 1fr)', gap: mobile ? 32 : 48, marginBottom: 40 }}>
          <div>
            <div style={{ fontFamily: PLAYFAIR, fontSize: 22, fontWeight: 700, color: config.couleurTexteClair, marginBottom: 4 }}>{config.prenom} <span style={{ color: co }}>{config.nomCoach}</span></div>
            <div style={{ fontFamily: LATO, fontSize: 10, color: voile(config.couleurTexteClair, '59'), letterSpacing: '0.2em', textTransform: 'uppercase', marginBottom: 16 }}>{config.piedMention}</div>
            <p style={{ fontFamily: LATO, fontSize: 13, color: voile(config.couleurTexteClair, '73'), lineHeight: 1.8 }}>
              {config.ville}{config.ville && config.email ? ' · ' : ''}
              {config.email && <a className="vco-lien" href={`mailto:${config.email}`} style={{ color: 'inherit', textDecoration: 'none' }}>{config.email}</a>}
            </p>
          </div>
          <div>
            <p style={titrePied}>Navigation</p>
            {([['accueil', 'Accueil'], ['piliers', 'Ma Méthode'], ['programmes', 'Programmes'], ['apropos', 'À propos'], ['contact', 'Contact']] as const)
              .filter(([id]) => (id !== 'piliers' || config.piliers.length > 0) && (id !== 'programmes' || config.programmes.length > 0))
              .map(([id, nom]) => <button key={id} type="button" className="vco-lien" onClick={() => aller(id)} style={lienPied}>{nom}</button>)}
          </div>
          {config.programmes.length > 0 && (
            <div>
              <p style={titrePied}>Programmes</p>
              {config.programmes.map((p, i) => <button key={`${p.id}-${i}`} type="button" className="vco-lien" onClick={() => aller('programmes')} style={lienPied}>{p.emoji} {p.nom}</button>)}
            </div>
          )}
        </div>
        <div style={{ borderTop: `1px solid ${voile(config.couleurTexteClair, '0f')}`, paddingTop: 24, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
          <p style={{ fontFamily: PLAYFAIR, fontSize: 13, color: voile(config.couleurTexteClair, '33'), fontStyle: 'italic' }}>{config.piedSlogan}</p>
          <p style={{ fontFamily: LATO, fontSize: 11, color: voile(config.couleurTexteClair, '33') }}>© {new Date().getFullYear()} {config.prenom} {config.nomCoach}</p>
          {!cacherBadge && <p style={{ fontFamily: LATO, fontSize: 11, color: voile(config.couleurTexteClair, '33') }}>Propulsé par <strong>e-Vend Studio</strong></p>}
        </div>
      </div>
    </footer>
  );

  const nom = (
    <button type="button" aria-label="Accueil" onClick={() => aller('accueil')} style={{ background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', minWidth: 0 }}>
      <span style={{ display: 'block', fontFamily: PLAYFAIR, fontSize: mobile ? 18 : 22, fontWeight: 700, color: encreNav, letterSpacing: '0.02em', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{config.prenom} <span style={{ color: co }}>{config.nomCoach}</span></span>
      <span style={{ display: 'block', fontFamily: LATO, fontSize: 9, color: clair ? config.couleurSauge : voile(config.couleurTexteClair, '99'), letterSpacing: '0.2em', textTransform: 'uppercase', marginTop: 1 }}>{config.etiquette}</span>
    </button>
  );

  return (
    <div ref={racine} className="vco" style={{ position: 'relative', background: config.couleurFond, fontFamily: LATO, overflowX: 'clip', overflowWrap: 'break-word' }}>
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400;1,600&family=Lato:wght@300;400;600;700&display=swap" />
      <style>{getStyle(config)}</style>

      <nav style={{ position: isPreview ? 'absolute' : 'fixed', top: 0, left: 0, right: 0, zIndex: 1000, background: clair ? voile(config.couleurFond, 'f7') : voile(cv, 'd9'), backdropFilter: 'blur(12px)', borderBottom: `1px solid ${voile(co, '30')}`, transition: 'background 0.4s', padding: mobile ? '12px 16px' : '14px 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14 }}>
        {nom}
        {avecMenu ? (
          <>
            <button type="button" aria-label={menu ? 'Fermer le menu' : 'Ouvrir le menu'} aria-expanded={menu} onClick={() => setMenu(!menu)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 22, width: 44, height: 44, flexShrink: 0, color: encreNav }}>{menu ? '✕' : '☰'}</button>
            {menu && (
              <div role="dialog" aria-label="Menu" style={{ position: 'absolute', top: '100%', left: 0, right: 0, maxHeight: isPreview ? undefined : 'calc(100vh - 70px)', overflowY: 'auto', background: voile(config.couleurFond, 'fa'), padding: 20, display: 'flex', flexDirection: 'column', gap: 4, borderBottom: `2px solid ${co}` }}>
                {liens.map(l => <button key={l.nom} type="button" onClick={l.clic} style={{ background: 'none', border: 'none', padding: '12px 16px', textAlign: 'left', fontFamily: LATO, fontSize: 15, color: cv, cursor: 'pointer', borderRadius: 8, fontWeight: 600, flexShrink: 0 }}>{l.nom}</button>)}
                <BoutonAppel appel={appel} style={{ marginTop: 8, flexShrink: 0 }}>{config.boutonMenuTexte}</BoutonAppel>
              </div>
            )}
          </>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: 28, flexShrink: 0 }}>
            {liens.map(l => <button key={l.nom} type="button" className="vco-lien" onClick={l.clic} style={{ background: 'none', border: 'none', fontFamily: LATO, fontSize: 14, color: encreNav, cursor: 'pointer', fontWeight: 600, letterSpacing: '0.04em', whiteSpace: 'nowrap' }}>{l.nom}</button>)}
            <BoutonAppel appel={appel} style={{ padding: '10px 22px', fontSize: 13, whiteSpace: 'nowrap' }}>{config.boutonNavTexte}</BoutonAppel>
          </div>
        )}
      </nav>

      {page === 'accueil' && (
        <>
          {!active('hero') && <div style={{ height: 66, background: cv }} />}
          {ordre.map(s => (
            <React.Fragment key={s.id}>
              {s.id === 'contact' && reservation}
              {sections[s.id]}
              {s.id === 'programmes' && abonnement}
            </React.Fragment>
          ))}
          {!active('contact') && reservation}
          {!active('programmes') && abonnement}
        </>
      )}
      {page === 'piliers' && sections.piliers}
      {page === 'programmes' && sections.programmes}
      {page === 'apropos' && sections.apropos}
      {page === 'contact' && sections.contact}

      {pubActive && !!vid && (
        <AddonPubSponsor theme={themeAddon}
          data={{ siteId: vid, gestionnaireId: vid, pubActive, categorieSite: 'general', titreLabel: 'Nos partenaires' }} />
      )}
      {!!vid && (
        <div style={{ padding: mobile ? '0 20px' : '0 48px' }}>
          <div style={{ maxWidth: 1200, margin: '0 auto' }}>
            <BoutiqueInfolettre gestionnaireId={vid} couleur={co}
              theme={{ titre: cv, doux: config.couleurSauge, bord: config.couleurSable, champFond: config.couleurCarte, champBord: voile(co, '88'), champTexte: config.couleurSaisie, boutonTexte: config.couleurTexteClair }} />
          </div>
        </div>
      )}
      {pied}
    </div>
  );
}