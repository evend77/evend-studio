// src/templates/TemplateLangues.tsx
// e-Vend Studio — Template Cours de Langues (cours-langues)
// Style : fond blanc/crème, accents violet #4F46E5 et orange #F97316
// Sections ON/OFF + réordonnables — Gratuit — Catégorie : cours & formation
// Contenu enregistré dans config.ecoleLangues du site (les anciens réglages « à plat » sont encore lus).
// Add-ons : Réservation, Abonnement, Contact → messagerie, Infolettre, Pub sponsor, « Cacher Propulsé par ».

import React, { useState, useEffect, useRef } from 'react';
import AddonContactVitrine, { ChampFormulaire } from '../addons/contact/AddonContactVitrine';
import AddonPubSponsor from '../addons/pub-sponsor/AddonPubSponsor';
import AddonsReservationVitrine, { PropsReservationVitrine } from '../addons/vitrine/AddonsReservationVitrine';
import BoutiqueInfolettre from '../components/BoutiqueInfolettre';
import { completer, lienWeb, useCacherBadge, useLargeur, voile } from './communVitrine';

// ─── TYPES ────────────────────────────────────────────────────────────────────

export interface SectionConfig {
  id: string;
  actif: boolean;
  ordre: number;
  label: string;
}

export interface Langue {
  nom: string;        // 'Anglais', 'Français', 'Espagnol', etc.
  icone: string;      // drapeau ou emoji
  couleur: string;
  actif: boolean;
}

export interface Professeur {
  nom: string;
  prenom: string;
  langue: string;
  bio: string;
  photo: string;
  diplome: string;
  actif: boolean;
}

export interface Formule {
  titre: string;
  description: string;
  prix: string;
  icone: string;
  couleur: string;
  caracteristiques: string[];
  actif: boolean;
}

export interface Evenement {
  titre: string;
  date: string;
  langue: string;
  type: 'webinaire' | 'atelier' | 'meetup';
  lienRSVP: string;
  actif: boolean;
}

export interface Article {
  titre: string;
  date: string;
  extrait: string;
  image: string;
  lien: string;
  actif: boolean;
}

export interface FAQItem {
  question: string;
  reponse: string;
  actif: boolean;
}

export interface PourquoiItem {
  titre: string;
  description: string;
  icone: string;
  couleur: string;
  actif: boolean;
}

export interface ConfigLangues {
  // Identité
  nomEcole: string;
  slogan: string;
  heroTitre: string;
  heroSousTitre: string;
  
  // Photos/Vidéo
  heroType: 'photo' | 'video';
  heroPhoto: string;
  heroVideo: string;      // URL vidéo (max 5 sec recommandé)
  photoDefaut: string;
  
  // Couleurs
  couleurPrimaire: string;      // #4F46E5 violet
  couleurSecondaire: string;    // #F97316 orange
  couleurFond: string;          // #FAFAFA blanc cassé
  couleurTexte: string;         // #1A1A2E
  
  // Stats
  stats: { valeur: number; label: string; icone: string; suffixe: string }[];
  
  // Langues enseignées
  langues: Langue[];
  
  // Formules
  formules: Formule[];
  
  // Professeurs
  professeurs: Professeur[];
  
  // Pourquoi nous
  pourquoiItems: PourquoiItem[];
  
  // Événements
  evenements: Evenement[];
  
  // Articles blog
  articles: Article[];
  
  // FAQ
  faq: FAQItem[];
  
  // Contact
  adresse: string;
  ville: string;
  telephone: string;
  email: string;
  horaires: string[];
  reseaux: { facebook?: string; twitter?: string; youtube?: string; instagram?: string; linkedin?: string };
  
  // Footer
  descFooter: string;
  
  // Newsletter
  newsletterActif: boolean;
  newsletterTexte: string;
  
  // Sections
  sections: SectionConfig[];
  vendeurId?: number;
  // Autres couleurs
  couleurBlanc: string;
  couleurTexteClair: string;
  couleurVoile: string;
  couleurBordure: string;
  couleurChamp: string;
  couleurPied: string;
  couleurTextePied: string;
  couleurChiffres: string;
  couleurLibelles: string;
  // Textes
  navAccueil: string;
  navFormules: string;
  navProfs: string;
  navBlog: string;
  navContact: string;
  navEssai: string;
  navReserver: string;
  navAbonnements: string;
  boutonHeroTexte: string;
  boutonContactTexte: string;
  languesSurtitre: string;
  languesTitre: string;
  formulesSurtitre: string;
  formulesTitre: string;
  inscrireTexte: string;
  essaiTexte: string;
  profsSurtitre: string;
  profsTitre: string;
  profsTexte: string;
  pourquoiSurtitre: string;
  pourquoiTitre: string;
  evenSurtitre: string;
  evenTitre: string;
  rsvpTexte: string;
  blogSurtitre: string;
  blogTitre: string;
  blogBouton: string;
  faqSurtitre: string;
  faqTitre: string;
  newsletterSousTexte: string;
  contactSurtitre: string;
  contactTitre: string;
  coordTitre: string;
  horairesTitre: string;
  champNom: string;
  champEmail: string;
  champTelephone: string;
  champMessage: string;
  choixLabel: string;
  essaiChoix: string;
  formulaireBouton: string;
  succesTitre: string;
  succesTexte: string;
  piedNavTitre: string;
  piedAccueil: string;
  piedFormules: string;
  piedProfs: string;
  piedBlog: string;
  piedContact: string;
  piedContactTitre: string;
  piedSuivezTitre: string;
  piedBouton: string;
}

export const CONFIG_LANGUES_DEFAUT: ConfigLangues = {
  nomEcole: 'LinguaMaster',
  slogan: 'PARLEZ AVEC CONFIANCE',
  heroTitre: 'Maîtrisez une nouvelle langue',
  heroSousTitre: 'Cours en ligne avec des professeurs certifiés. Méthode immersive pour des résultats rapides.',
  
  heroType: 'video',
  heroPhoto: 'https://images.pexels.com/photos/3184418/pexels-photo-3184418.jpeg?auto=compress&cs=tinysrgb&w=1600',
  heroVideo: 'https://player.vimeo.com/external/434045267.sd.mp4?s=8c3cc6a4f3ef4b3f9a5f5e2a3b4c5d6e&profile_id=164',
  photoDefaut: 'https://images.pexels.com/photos/3184418/pexels-photo-3184418.jpeg?auto=compress&cs=tinysrgb&w=800',
  
  couleurPrimaire: '#4F46E5',
  couleurSecondaire: '#F97316',
  couleurFond: '#FAFAFA',
  couleurTexte: '#1A1A2E',
  
  stats: [
    { valeur: 15280, label: 'Étudiants formés', icone: '👨‍🎓', suffixe: '+' },
    { valeur: 45, label: 'Professeurs experts', icone: '👩‍🏫', suffixe: '+' },
    { valeur: 8, label: 'Langues enseignées', icone: '🌍', suffixe: '' },
    { valeur: 98, label: 'Taux de satisfaction', icone: '⭐', suffixe: ' %' },
  ],
  
  langues: [
    { nom: 'Anglais', icone: '🇬🇧', couleur: '#3B82F6', actif: true },
    { nom: 'Français', icone: '🇫🇷', couleur: '#2563EB', actif: true },
    { nom: 'Espagnol', icone: '🇪🇸', couleur: '#F59E0B', actif: true },
    { nom: 'Allemand', icone: '🇩🇪', couleur: '#DC2626', actif: true },
    { nom: 'Chinois', icone: '🇨🇳', couleur: '#EF4444', actif: true },
    { nom: 'Italien', icone: '🇮🇹', couleur: '#10B981', actif: true },
    { nom: 'Japonais', icone: '🇯🇵', couleur: '#EC4899', actif: true },
    { nom: 'Coréen', icone: '🇰🇷', couleur: '#8B5CF6', actif: true },
  ],
  
  formules: [
    {
      titre: 'Cours en Groupe',
      description: 'Apprenez en petit groupe (max 6 pers.) pour progresser ensemble.',
      prix: '249$',
      icone: '👥',
      couleur: '#4F46E5',
      caracteristiques: ['Max 6 étudiants', '2h par semaine', 'Matériel inclus', 'Certificat'],
      actif: true,
    },
    {
      titre: 'Cours Particuliers',
      description: 'Cours 1-to-1 adapté à votre rythme et vos objectifs personnels.',
      prix: '499$',
      icone: '🎯',
      couleur: '#F97316',
      caracteristiques: ['Horaires flexibles', 'Programme personnalisé', 'Suivi hebdo', 'Certificat'],
      actif: true,
    },
    {
      titre: 'Vidéos à la demande',
      description: 'Accès illimité à notre bibliothèque de cours vidéo.',
      prix: '99$',
      icone: '📹',
      couleur: '#10B981',
      caracteristiques: ['+500 leçons', 'Exercices interactifs', 'Accès 1 an', 'Certificat'],
      actif: true,
    },
  ],
  
  professeurs: [
    {
      nom: 'Martin',
      prenom: 'Sophie',
      langue: 'Français',
      bio: 'Professeure certifiée avec 10 ans d\'expérience. Spécialiste en phonétique.',
      photo: 'https://images.pexels.com/photos/3769021/pexels-photo-3769021.jpeg?auto=compress&cs=tinysrgb&w=400',
      diplome: 'Master FLE - Sorbonne',
      actif: true,
    },
    {
      nom: 'Johnson',
      prenom: 'Michael',
      langue: 'Anglais',
      bio: 'Native speaker de Londres. Expertise en conversation et business english.',
      photo: 'https://images.pexels.com/photos/2379005/pexels-photo-2379005.jpeg?auto=compress&cs=tinysrgb&w=400',
      diplome: 'TEFL Certified',
      actif: true,
    },
    {
      nom: 'García',
      prenom: 'Elena',
      langue: 'Espagnol',
      bio: 'De Madrid. Spécialiste en espagnol latino-américain et européen.',
      photo: 'https://images.pexels.com/photos/3764119/pexels-photo-3764119.jpeg?auto=compress&cs=tinysrgb&w=400',
      diplome: 'Instituto Cervantes',
      actif: true,
    },
    {
      nom: 'Wei',
      prenom: 'Li',
      langue: 'Chinois',
      bio: 'Pékin native. Expert en prononciation des tons et calligraphie.',
      photo: 'https://images.pexels.com/photos/3777943/pexels-photo-3777943.jpeg?auto=compress&cs=tinysrgb&w=400',
      diplome: 'HSK Advanced',
      actif: true,
    },
  ],
  
  pourquoiItems: [
    {
      titre: 'Professeurs natifs',
      description: 'Tous nos enseignants sont de langue maternelle et certifiés.',
      icone: '🌍',
      couleur: '#4F46E5',
      actif: true,
    },
    {
      titre: 'Petits groupes',
      description: 'Maximum 6 étudiants par classe pour une attention personnalisée.',
      icone: '👥',
      couleur: '#F97316',
      actif: true,
    },
    {
      titre: 'Méthode immersive',
      description: 'Pratique dès le premier cours. Oubliez la grammaire ennuyeuse.',
      icone: '🎭',
      couleur: '#10B981',
      actif: true,
    },
    {
      titre: 'Suivi personnalisé',
      description: 'Évaluations régulières et feedback détaillé de votre progression.',
      icone: '📊',
      couleur: '#EC4899',
      actif: true,
    },
    {
      titre: 'Certificat officiel',
      description: 'Attestation de niveau reconnue à la fin de chaque formation.',
      icone: '🏆',
      couleur: '#F59E0B',
      actif: true,
    },
    {
      titre: 'Accès à vie',
      description: 'Révisez quand vous voulez avec nos ressources en ligne.',
      icone: '💎',
      couleur: '#8B5CF6',
      actif: true,
    },
  ],
  
  evenements: [
    {
      titre: 'Webinaire : Maîtriser la prononciation anglaise',
      date: '2027-07-15T18:00:00',
      langue: 'Anglais',
      type: 'webinaire',
      lienRSVP: '#',
      actif: true,
    },
    {
      titre: 'Atelier : Conversation en espagnol (niveau intermédiaire)',
      date: '2027-07-20T14:00:00',
      langue: 'Espagnol',
      type: 'atelier',
      lienRSVP: '#',
      actif: true,
    },
    {
      titre: 'Meetup : Cercle de lecture chinois',
      date: '2027-07-25T10:00:00',
      langue: 'Chinois',
      type: 'meetup',
      lienRSVP: '#',
      actif: true,
    },
  ],
  
  articles: [
    {
      titre: 'La méthode immersive : apprendre comme un enfant',
      date: '2026-04-17',
      extrait: 'Découvrez pourquoi l\'immersion totale est la méthode la plus efficace pour parler couramment.',
      image: 'https://images.pexels.com/photos/3184418/pexels-photo-3184418.jpeg?auto=compress&cs=tinysrgb&w=600',
      lien: '#',
      actif: true,
    },
    {
      titre: '5 raisons d\'apprendre une nouvelle langue en 2026',
      date: '2026-04-10',
      extrait: 'Opportunités professionnelles, ouverture culturelle et bienfaits cognitifs.',
      image: 'https://images.pexels.com/photos/4144224/pexels-photo-4144224.jpeg?auto=compress&cs=tinysrgb&w=600',
      lien: '#',
      actif: true,
    },
    {
      titre: 'Le chinois : mythes et réalités',
      date: '2026-04-03',
      extrait: 'Le chinois n\'est pas plus difficile qu\'une autre langue avec la bonne méthode.',
      image: 'https://images.pexels.com/photos/3777943/pexels-photo-3777943.jpeg?auto=compress&cs=tinysrgb&w=600',
      lien: '#',
      actif: true,
    },
  ],
  
  faq: [
    {
      question: 'Quel niveau faut-il pour commencer ?',
      reponse: 'Tous les niveaux sont acceptés, du débutant complet (A0) à l\'avancé (C1). Nous faisons un test de placement gratuit avant de commencer.',
      actif: true,
    },
    {
      question: 'Comment se déroulent les cours en ligne ?',
      reponse: 'Les cours se font via Zoom ou Google Meet. Vous recevez un lien de connexion avant chaque session.',
      actif: true,
    },
    {
      question: 'Puis-je annuler ou reporter un cours ?',
      reponse: 'Oui, vous pouvez annuler jusqu\'à 24h à l\'avance sans frais. Sinon, le cours est débité.',
      actif: true,
    },
    {
      question: 'Un certificat est-il délivré ?',
      reponse: 'Oui, à la fin de chaque module, vous recevez un certificat de niveau officiel.',
      actif: true,
    },
  ],
  
  adresse: '123 rue des Langues',
  ville: 'Montréal, QC H2X 1X4',
  telephone: '(514) 555-0123',
  email: 'bonjour@linguamaster.ca',
  horaires: ['Lun – Ven : 9h – 21h', 'Samedi : 10h – 16h', 'Dimanche : Fermé'],
  reseaux: { facebook: '#', twitter: '#', instagram: '#', linkedin: '#', youtube: '#' },
  
  descFooter: 'LinguaMaster - Votre partenaire pour maîtriser les langues du monde. Méthode immersive, professeurs natifs, résultats garantis.',
  
  newsletterActif: true,
  newsletterTexte: 'Recevez nos conseils gratuits pour apprendre une langue',
  
  sections: [
    { id: 'hero',        actif: true,  ordre: 1, label: 'Hero (accueil)' },
    { id: 'langues',     actif: true,  ordre: 2, label: 'Langues enseignées' },
    { id: 'formules',    actif: true,  ordre: 3, label: 'Formules' },
    { id: 'professeurs', actif: true,  ordre: 4, label: 'Nos professeurs' },
    { id: 'pourquoi',    actif: true,  ordre: 5, label: 'Pourquoi nous' },
    { id: 'evenements',  actif: true,  ordre: 6, label: 'Événements' },
    { id: 'blog',        actif: true,  ordre: 7, label: 'Blog / Actualités' },
    { id: 'faq',         actif: true,  ordre: 8, label: 'FAQ' },
    { id: 'newsletter',  actif: true,  ordre: 9, label: 'Newsletter' },
    { id: 'contact',     actif: true,  ordre: 10, label: 'Contact & Carte' },
  ],

  // Autres couleurs
  couleurBlanc: '#ffffff',
  couleurTexteClair: '#ffffff',
  couleurVoile: '#000000',
  couleurBordure: '#f0f0f0',
  couleurChamp: '#e5e7eb',
  couleurPied: '#111111',
  couleurTextePied: '#ffffff',
  couleurChiffres: '#ffffff',
  couleurLibelles: '#ffffff',

  // Textes
  navAccueil: 'ACCUEIL',
  navFormules: 'FORMULES',
  navProfs: 'PROFESSEURS',
  navBlog: 'BLOG',
  navContact: 'CONTACT',
  navEssai: 'ESSAI GRATUIT',
  navReserver: 'RÉSERVER',
  navAbonnements: 'ABONNEMENTS',
  boutonHeroTexte: 'COURS GRATUIT',
  boutonContactTexte: 'NOUS CONTACTER',
  languesSurtitre: 'NOS LANGUES',
  languesTitre: 'Apprenez la langue de votre choix',
  formulesSurtitre: 'NOS FORMULES',
  formulesTitre: 'Choisissez votre méthode',
  inscrireTexte: 'Je m\'inscris',
  essaiTexte: 'Cours d\'essai gratuit de 30 min →',
  profsSurtitre: 'NOTRE ÉQUIPE',
  profsTitre: 'Des professeurs passionnés',
  profsTexte: 'Tous natifs, certifiés et expérimentés pour vous guider vers la fluidité.',
  pourquoiSurtitre: 'NOS ATOUTS',
  pourquoiTitre: 'Pourquoi nous choisir ?',
  evenSurtitre: 'À VENIR',
  evenTitre: 'Événements gratuits',
  rsvpTexte: 'S\'inscrire gratuitement',
  blogSurtitre: 'BLOG & ACTUALITÉS',
  blogTitre: 'Conseils pour progresser',
  blogBouton: 'Voir tous les articles →',
  faqSurtitre: 'QUESTIONS FRÉQUENTES',
  faqTitre: 'Vous avez des questions ?',
  newsletterSousTexte: 'Recevez nos astuces hebdomadaires et restez informé de nos événements gratuits.',
  contactSurtitre: 'CONTACTEZ-NOUS',
  contactTitre: 'Une question ? On vous répond',
  coordTitre: '📍 Nos coordonnées',
  horairesTitre: '🕒 Horaires d\'ouverture',
  champNom: 'Votre nom',
  champEmail: 'Votre email',
  champTelephone: 'Téléphone',
  champMessage: 'Votre message',
  choixLabel: 'Je suis intéressé par',
  essaiChoix: 'Cours d\'essai gratuit',
  formulaireBouton: 'ENVOYER LE MESSAGE',
  succesTitre: 'Message envoyé !',
  succesTexte: 'Nous vous répondrons sous 24h.',
  piedNavTitre: 'NAVIGATION',
  piedAccueil: 'Accueil',
  piedFormules: 'Formules',
  piedProfs: 'Professeurs',
  piedBlog: 'Blog',
  piedContact: 'Contact',
  piedContactTitre: 'CONTACT',
  piedSuivezTitre: 'SUIVEZ-NOUS',
  piedBouton: 'Essai gratuit',
};

// ─── LECTURE DES RÉGLAGES ─────────────────────────────────────────────────────

const chaine = (v: any) => (typeof v === 'string' ? v : '');
const objets = (l: any[]) => l.filter(x => x && typeof x === 'object');
const chaines = (l: any): string[] => (Array.isArray(l) ? l.filter(x => typeof x === 'string') : []);
const couleurOu = (v: any, def: string) => (/^#[0-9a-fA-F]{6}$/.test(chaine(v)) ? v : def);
const actif = (x: any) => x.actif !== false;

export const COULEURS_LANGUES = ['couleurPrimaire', 'couleurSecondaire', 'couleurFond', 'couleurTexte', 'couleurBlanc', 'couleurTexteClair', 'couleurVoile', 'couleurBordure', 'couleurChamp', 'couleurPied', 'couleurTextePied', 'couleurChiffres', 'couleurLibelles'] as const;

export function completerLangues(c: any): ConfigLangues {
  const d = CONFIG_LANGUES_DEFAUT;
  const r = completer(d, c);
  const gardees = objets(r.sections).filter(s => d.sections.some(k => k.id === s.id));
  const couleurs = Object.fromEntries(COULEURS_LANGUES.map(k => [k, couleurOu(r[k], d[k])])) as Pick<ConfigLangues, typeof COULEURS_LANGUES[number]>;
  const p = couleurs.couleurPrimaire;
  return {
    ...r,
    ...couleurs,
    heroType: r.heroType === 'photo' ? 'photo' : 'video',
    sections: [
      ...gardees.map((s: any) => ({ id: s.id, actif: actif(s), ordre: Number(s.ordre) || 0, label: d.sections.find(k => k.id === s.id)!.label })),
      ...d.sections.filter(k => !gardees.some((s: any) => s.id === k.id)),
    ],
    stats: objets(r.stats).map(s => ({ valeur: Number(s.valeur) || 0, label: chaine(s.label), icone: chaine(s.icone), suffixe: typeof s.suffixe === 'string' ? s.suffixe : '+' })),
    langues: objets(r.langues).map(l => ({ nom: chaine(l.nom), icone: chaine(l.icone), couleur: couleurOu(l.couleur, p), actif: actif(l) })),
    formules: objets(r.formules).map(f => ({ titre: chaine(f.titre), description: chaine(f.description), prix: chaine(f.prix), icone: chaine(f.icone), couleur: couleurOu(f.couleur, p), caracteristiques: chaines(f.caracteristiques), actif: actif(f) })),
    professeurs: objets(r.professeurs).map(x => ({ nom: chaine(x.nom), prenom: chaine(x.prenom), langue: chaine(x.langue), bio: chaine(x.bio), photo: chaine(x.photo), diplome: chaine(x.diplome), actif: actif(x) })),
    pourquoiItems: objets(r.pourquoiItems).map(x => ({ titre: chaine(x.titre), description: chaine(x.description), icone: chaine(x.icone), couleur: couleurOu(x.couleur, p), actif: actif(x) })),
    evenements: objets(r.evenements).map(e => ({ titre: chaine(e.titre), date: chaine(e.date), langue: chaine(e.langue), type: e.type === 'atelier' || e.type === 'meetup' ? e.type : 'webinaire', lienRSVP: chaine(e.lienRSVP), actif: actif(e) })),
    articles: objets(r.articles).map(a => ({ titre: chaine(a.titre), date: chaine(a.date), extrait: chaine(a.extrait), image: chaine(a.image), lien: chaine(a.lien), actif: actif(a) })),
    faq: objets(r.faq).map(f => ({ question: chaine(f.question), reponse: chaine(f.reponse), actif: actif(f) })),
    horaires: chaines(r.horaires),
  };
}

const estPale = (hex: any) => {
  if (!/^#[0-9a-fA-F]{6}$/.test(chaine(hex))) return false;
  const n = parseInt(hex.slice(1), 16);
  return (299 * (n >> 16) + 587 * ((n >> 8) & 255) + 114 * (n & 255)) / 1000 > 150;
};

// config.ecoleLangues (« config.langues » est la liste des langues des anciens réglages),
// sinon les anciens réglages enregistrés directement à la racine
export function lireConfigLangues(config: any) {
  if (config?.ecoleLangues) return config.ecoleLangues;
  if (typeof config?.nomEcole !== 'string') return undefined;
  if (estPale(config.couleurFond)) return config;
  // Anciens réglages avec un fond foncé (venus d'un autre template) : couleurs d'origine, comme avant
  const { couleurFond, couleurPrimaire, couleurSecondaire, couleurTexte, ...reste } = config;
  return reste;
}

// ─── HELPERS ──────────────────────────────────────────────────────────────────

const OUTFIT = "'Outfit', sans-serif";
const INTER = "'Inter', sans-serif";
const fondImage = (url: string) => (url ? `url("${url.replace(/["\\\n\r]/g, encodeURIComponent)}")` : undefined);
// Une date sans heure est lue à midi, pour ne pas reculer d'un jour
const lireDate = (v: string) => new Date(/^\d{4}-\d{2}-\d{2}$/.test(v) ? `${v}T12:00:00` : v);

function useReveal(threshold = 0.02) {
  const ref = useRef<HTMLDivElement>(null);
  const [vis, setVis] = useState(false);
  useEffect(() => {
    if (!ref.current || typeof IntersectionObserver === 'undefined') { setVis(true); return; }
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVis(true); obs.disconnect(); } }, { threshold });
    obs.observe(ref.current);
    return () => obs.disconnect();
  }, [threshold]);
  return { ref, vis };
}

function getStyle(c: ConfigLangues) {
  const p = c.couleurPrimaire;
  const s = c.couleurSecondaire;
  const clair = c.couleurTexteClair;
  // :where() = priorité nulle, pour ne pas écraser le style des add-ons
  return `
    :where(.vlg) *, :where(.vlg) { box-sizing: border-box; margin: 0; padding: 0; }
    .vlg [id^="vlg-"] { scroll-margin-top: 70px; }
    .vlg-nav-lien { font-family:${OUTFIT}; font-size:13px; font-weight:600; letter-spacing:0.08em; cursor:pointer; background:none; border:none; border-bottom:2px solid transparent; padding:0 20px; color:${voile(c.couleurTexte, 'b3')}; transition:color .2s; height:70px; display:flex; align-items:center; white-space:nowrap; }
    .vlg-nav-lien:hover { color:${p}; }
    .vlg-nav-lien.actif { color:${p}; border-bottom-color:${p}; }
    .vlg-btn { display:inline-block; background:${p}; color:${clair}; border:none; padding:12px 28px; font-family:${OUTFIT}; font-size:13px; font-weight:700; border-radius:40px; cursor:pointer; transition:all .2s; letter-spacing:0.02em; text-align:center; text-decoration:none; }
    .vlg-btn:hover { background:${s}; transform:translateY(-2px); box-shadow:0 8px 20px ${voile(p, '40')}; }
    .vlg-btn-vide { display:inline-block; background:transparent; color:${p}; border:2px solid ${p}; padding:10px 26px; font-family:${OUTFIT}; font-size:13px; font-weight:700; border-radius:40px; cursor:pointer; transition:all .2s; text-align:center; text-decoration:none; }
    .vlg-btn-vide:hover { background:${p}; color:${clair}; }
    .vlg-badge { transition:all .2s; }
    .vlg-badge:hover { transform:translateY(-3px) scale(1.02); }
    .vlg-carte { transition:transform .3s cubic-bezier(0.2,0.9,0.4,1.1); }
    .vlg-carte:hover { transform:translateY(-8px); }
    .vlg-article img { transition:transform .3s; }
    .vlg-article[href]:hover img { transform:scale(1.05); }
    .vlg-pied-lien:hover { color:${p} !important; }
    .vlg-reseau:hover { background:${p} !important; }
    .vlg-rv { opacity:0; transform:translateY(32px); transition:opacity .7s ease,transform .7s ease; }
    .vlg-rv.vis { opacity:1; transform:translateY(0); }
    .vlg .vlg-formulaire .evend-addon-contact { border-radius:24px; overflow:hidden; box-shadow:0 8px 30px rgba(0,0,0,0.04); }
    .vlg .vlg-formulaire .evend-addon-contact > div { border:none !important; padding:32px !important; }
    .vlg .vlg-formulaire h3:empty { display:none; }
    .vlg .vlg-formulaire .evend-addon-contact .ea-label { position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); white-space:nowrap; }
    .vlg .vlg-formulaire .evend-addon-contact .ea-inp { background:${c.couleurBlanc}; border:1px solid ${c.couleurChamp}; border-radius:12px; padding:14px 16px; color:${c.couleurTexte}; }
    .vlg .vlg-formulaire .evend-addon-contact .ea-inp:focus { border-color:${p}; }
    .vlg .vlg-formulaire .evend-addon-contact .ea-btn { border-radius:40px; font-family:${OUTFIT}; }
    /* Infolettre : le titre affiché est celui de la section, pas celui de l'add-on */
    .vlg-info > div { border-top:none !important; padding:0 !important; }
    .vlg-info > div > div { justify-content:center !important; }
    .vlg-info > div > div > div:first-child { display:none; }
    .vlg-info form, .vlg-info [role="status"] { text-align:left; }
    @media (max-width: 480px) { .vlg-info form > div:first-child { flex-direction:column; } .vlg-info form input[type="email"] { width:100%; } }
    @media (prefers-reduced-motion: reduce) { .vlg * { animation:none !important; transition:none !important; } .vlg-rv { opacity:1; transform:none; } }
  `;
}

type Page = 'accueil' | 'formules-page' | 'profs-page' | 'blog-page' | 'contact-page';
interface Ctx { config: ConfigLangues; mobile: boolean; petit: boolean; largeur: number; }

const marge = (mobile: boolean): React.CSSProperties => ({ padding: mobile ? '56px 20px' : '80px 40px' });
const surtitreStyle = (couleur: string): React.CSSProperties => ({ fontSize: 12, fontWeight: 600, letterSpacing: '0.2em', textTransform: 'uppercase', color: couleur, marginBottom: 12 });
const titreStyle = (mobile: boolean, couleur: string): React.CSSProperties => ({ fontSize: mobile ? 28 : 42, fontWeight: 800, fontFamily: OUTFIT, color: couleur, lineHeight: 1.2 });
const grille = (min: number, gap: number): React.CSSProperties => ({ display: 'grid', gridTemplateColumns: `repeat(auto-fit, minmax(min(${min}px, 100%), 1fr))`, gap });

function EnTete({ config, mobile, surtitre, titre, texte }: { config: ConfigLangues; mobile: boolean; surtitre: string; titre: string; texte?: string }) {
  return (
    <div style={{ textAlign: 'center', marginBottom: mobile ? 36 : 48 }}>
      <p style={surtitreStyle(config.couleurPrimaire)}>{surtitre}</p>
      <h2 style={titreStyle(mobile, config.couleurTexte)}>{titre}</h2>
      {texte && <p style={{ fontSize: 15, color: voile(config.couleurTexte, '99'), maxWidth: 600, margin: '16px auto 0' }}>{texte}</p>}
    </div>
  );
}

function Logo({ config, couleur }: { config: ConfigLangues; couleur: string }) {
  return (
    <>
      <span style={{ fontSize: 22, fontWeight: 800, background: `linear-gradient(135deg, ${config.couleurPrimaire}, ${config.couleurSecondaire})`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', flexShrink: 0 }}>{config.nomEcole.slice(0, 2)}</span>
      <span style={{ fontFamily: OUTFIT, fontSize: 16, fontWeight: 700, color: couleur, letterSpacing: '0.02em', minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{config.nomEcole}</span>
    </>
  );
}

// ─── STATS (compteurs animés) ─────────────────────────────────────────────────

function Stats({ config, mobile }: Ctx) {
  const { ref, vis } = useReveal(0.2);
  const [avance, setAvance] = useState(0); // de 0 à 1

  useEffect(() => {
    if (!vis) return;
    let n = 0;
    const t = window.setInterval(() => {
      n += 1;
      setAvance(Math.min(1, n / 100));
      if (n >= 100) window.clearInterval(t);
    }, 20);
    return () => window.clearInterval(t);
  }, [vis]);

  return (
    <div style={{ background: `linear-gradient(135deg, ${voile(config.couleurPrimaire, '08')}, ${voile(config.couleurSecondaire, '08')})`, padding: mobile ? '28px 16px' : '60px 40px' }}>
      <div ref={ref} style={{ maxWidth: 1400, margin: '0 auto', display: 'grid', gridTemplateColumns: `repeat(${Math.min(config.stats.length, mobile ? 2 : 4)}, minmax(0, 1fr))`, gap: mobile ? 20 : 40, textAlign: 'center' }}>
        {config.stats.map((s, i) => (
          <div key={i}>
            <div style={{ fontSize: mobile ? 30 : 42, marginBottom: 8 }}>{s.icone}</div>
            <div style={{ fontSize: mobile ? 28 : 42, fontWeight: 800, color: config.couleurChiffres, fontFamily: OUTFIT, fontVariantNumeric: 'tabular-nums' }}>{Math.floor(s.valeur * avance).toLocaleString()}{s.suffixe}</div>
            <div style={{ fontSize: mobile ? 12 : 14, color: voile(config.couleurLibelles, 'e6'), fontWeight: 500, marginTop: 8 }}>{s.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── HERO ─────────────────────────────────────────────────────────────────────

function SectionHero(ctx: Ctx & { isPreview?: boolean; essai: () => void; contacter: () => void }) {
  const { config, mobile, largeur, isPreview, essai, contacter } = ctx;
  const [videoRatee, setVideoRatee] = useState('');
  const [pret, setPret] = useState(false);
  useEffect(() => { const t = window.setTimeout(() => setPret(true), 50); return () => window.clearTimeout(t); }, []);
  const video = config.heroType === 'video' ? lienWeb(config.heroVideo) || (config.heroVideo.startsWith('/') ? config.heroVideo : '') : '';
  // le grand titre doit tenir dans l'écran, même avec un long mot
  const long = Math.max(1, ...config.heroTitre.split(/\s+/).map(m => m.length));
  const taille = Math.max(26, Math.min(mobile ? 42 : 72, Math.floor((Math.min(largeur, 600) - (mobile ? 48 : 0)) / (long * 0.62))));
  const rv = `vlg-rv${pret ? ' vis' : ''}`;
  const clair = config.couleurTexteClair;

  return (
    <section style={{ background: config.couleurFond, minHeight: isPreview ? 640 : '85vh', position: 'relative', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      {/* La photo reste dessous : elle s'affiche si la vidéo ne charge pas */}
      <div style={{ position: 'absolute', inset: 0 }}>
        <div style={{ position: 'absolute', inset: 0, backgroundColor: config.couleurTexte, backgroundImage: fondImage(config.heroPhoto), backgroundSize: 'cover', backgroundPosition: 'center' }} />
        {video && video !== videoRatee && (
          <video key={video} autoPlay loop muted playsInline style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}>
            <source src={video} type="video/mp4" onError={() => setVideoRatee(video)} />
          </video>
        )}
        <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(135deg, ${voile(config.couleurVoile, 'b3')} 0%, ${voile(config.couleurVoile, '66')} 100%)` }} />
      </div>

      <div style={{ position: 'relative', zIndex: 2, flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', width: '100%', maxWidth: 1400, margin: '0 auto', padding: mobile ? '56px 24px 40px' : '80px 60px 40px', color: clair }}>
        <p className={rv} style={{ fontSize: 13, fontWeight: 600, letterSpacing: '0.2em', textTransform: 'uppercase', color: config.couleurSecondaire, marginBottom: 20 }}>{config.slogan}</p>
        <h1 className={rv} style={{ fontSize: taille, fontWeight: 800, fontFamily: OUTFIT, lineHeight: 1.1, marginBottom: 20, maxWidth: 600 }}>{config.heroTitre}</h1>
        <p className={rv} style={{ fontSize: 16, color: voile(clair, 'd9'), maxWidth: 500, lineHeight: 1.6, marginBottom: 32 }}>{config.heroSousTitre}</p>
        <div className={rv} style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
          <button type="button" className="vlg-btn" onClick={essai}>{config.boutonHeroTexte}</button>
          <button type="button" className="vlg-btn-vide" onClick={contacter} style={{ borderColor: clair, color: clair }}>{config.boutonContactTexte}</button>
        </div>
      </div>

      {config.stats.length > 0 && <div style={{ position: 'relative', zIndex: 2 }}><Stats {...ctx} /></div>}
    </section>
  );
}

// ─── LANGUES ENSEIGNÉES ───────────────────────────────────────────────────────

function SectionLangues({ config, mobile }: Ctx) {
  const { ref, vis } = useReveal();
  const langues = config.langues.filter(actif);
  if (!langues.length) return null;
  return (
    <section style={{ ...marge(mobile), background: config.couleurFond }}>
      <div ref={ref} className={`vlg-rv${vis ? ' vis' : ''}`} style={{ maxWidth: 1400, margin: '0 auto', textAlign: 'center' }}>
        <EnTete config={config} mobile={mobile} surtitre={config.languesSurtitre} titre={config.languesTitre} />
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: mobile ? 12 : 20 }}>
          {langues.map((l, i) => (
            <div key={i} className="vlg-badge" style={{ padding: mobile ? '10px 18px' : '12px 28px', background: `linear-gradient(135deg, ${voile(l.couleur, '15')}, ${voile(l.couleur, '08')})`, borderRadius: 60, border: `1px solid ${voile(l.couleur, '30')}`, display: 'flex', alignItems: 'center', gap: 12 }}>
              <span style={{ fontSize: mobile ? 22 : 28 }}>{l.icone}</span>
              <span style={{ fontSize: 16, fontWeight: 700, color: config.couleurTexte }}>{l.nom}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── FORMULES ─────────────────────────────────────────────────────────────────

const nomFormule = (f: Formule) => (f.prix ? `${f.titre} — ${f.prix}` : f.titre);

function SectionFormules({ config, mobile, inscrire, essai }: Ctx & { inscrire: (choix: string) => void; essai: () => void }) {
  const { ref, vis } = useReveal();
  const formules = config.formules.filter(actif);
  if (!formules.length) return null;
  return (
    <section style={{ ...marge(mobile), background: config.couleurBlanc }}>
      <div ref={ref} className={`vlg-rv${vis ? ' vis' : ''}`} style={{ maxWidth: 1400, margin: '0 auto' }}>
        <EnTete config={config} mobile={mobile} surtitre={config.formulesSurtitre} titre={config.formulesTitre} />
        <div style={grille(320, 30)}>
          {formules.map((f, i) => (
            <div key={i} className="vlg-carte" style={{ background: config.couleurBlanc, borderRadius: 28, padding: '32px 28px', border: `1px solid ${voile(f.couleur, '20')}`, boxShadow: '0 8px 30px rgba(0,0,0,0.04)', textAlign: 'center', display: 'flex', flexDirection: 'column', minWidth: 0 }}>
              <div style={{ fontSize: 48, marginBottom: 16 }}>{f.icone}</div>
              <h3 style={{ fontSize: 22, fontWeight: 800, fontFamily: OUTFIT, color: config.couleurTexte, marginBottom: 8 }}>{f.titre}</h3>
              <p style={{ fontSize: 14, color: voile(config.couleurTexte, '99'), lineHeight: 1.5, marginBottom: 20 }}>{f.description}</p>
              <div style={{ fontSize: 32, fontWeight: 800, color: f.couleur, marginBottom: 20 }}>{f.prix}</div>
              <div style={{ borderTop: `1px solid ${config.couleurBordure}`, paddingTop: 20, marginBottom: 24, flex: 1 }}>
                {f.caracteristiques.filter(x => x.trim()).map((x, j) => (
                  <div key={j} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10, fontSize: 13, color: voile(config.couleurTexte, 'b3'), textAlign: 'left' }}>
                    <span aria-hidden="true" style={{ color: f.couleur }}>✓</span> {x}
                  </div>
                ))}
              </div>
              <button type="button" className="vlg-btn" onClick={() => inscrire(nomFormule(f))} style={{ width: '100%' }}>{config.inscrireTexte}</button>
            </div>
          ))}
        </div>
        <div style={{ textAlign: 'center', marginTop: 40 }}>
          <button type="button" className="vlg-btn-vide" onClick={essai}>{config.essaiTexte}</button>
        </div>
      </div>
    </section>
  );
}

// ─── PROFESSEURS ──────────────────────────────────────────────────────────────

function SectionProfesseurs({ config, mobile }: Ctx) {
  const { ref, vis } = useReveal();
  const profs = config.professeurs.filter(actif);
  const p = config.couleurPrimaire;
  if (!profs.length) return null;
  return (
    <section style={{ ...marge(mobile), background: config.couleurFond }}>
      <div ref={ref} className={`vlg-rv${vis ? ' vis' : ''}`} style={{ maxWidth: 1400, margin: '0 auto' }}>
        <EnTete config={config} mobile={mobile} surtitre={config.profsSurtitre} titre={config.profsTitre} texte={config.profsTexte} />
        <div style={grille(260, 32)}>
          {profs.map((x, i) => (
            <div key={i} style={{ textAlign: 'center', minWidth: 0 }}>
              <div role="img" aria-label={`${x.prenom} ${x.nom}`} style={{ width: 180, height: 180, margin: '0 auto 20px', borderRadius: '50%', backgroundColor: voile(p, '20'), backgroundImage: fondImage(x.photo), backgroundSize: 'cover', backgroundPosition: 'center', border: `4px solid ${voile(p, '20')}`, boxShadow: '0 8px 30px rgba(0,0,0,0.1)' }} />
              <h3 style={{ fontSize: 20, fontWeight: 700, color: config.couleurTexte }}>{x.prenom} {x.nom}</h3>
              <p style={{ fontSize: 13, color: p, fontWeight: 600, marginBottom: 8 }}>{x.langue}</p>
              <p style={{ fontSize: 12, color: voile(config.couleurTexte, '80'), marginBottom: 4 }}>{x.diplome}</p>
              <p style={{ fontSize: 13, color: voile(config.couleurTexte, 'b3'), lineHeight: 1.5, marginTop: 12 }}>{x.bio}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── POURQUOI NOUS ────────────────────────────────────────────────────────────

function SectionPourquoi({ config, mobile }: Ctx) {
  const { ref, vis } = useReveal();
  const items = config.pourquoiItems.filter(actif);
  if (!items.length) return null;
  return (
    <section style={{ ...marge(mobile), background: config.couleurBlanc }}>
      <div ref={ref} className={`vlg-rv${vis ? ' vis' : ''}`} style={{ maxWidth: 1400, margin: '0 auto' }}>
        <EnTete config={config} mobile={mobile} surtitre={config.pourquoiSurtitre} titre={config.pourquoiTitre} />
        <div style={grille(300, 24)}>
          {items.map((x, i) => (
            <div key={i} style={{ padding: 28, background: voile(x.couleur, '05'), borderRadius: 24, border: `1px solid ${voile(x.couleur, '15')}`, minWidth: 0 }}>
              <div style={{ fontSize: 40, marginBottom: 16 }}>{x.icone}</div>
              <h3 style={{ fontSize: 18, fontWeight: 700, color: config.couleurTexte, marginBottom: 8 }}>{x.titre}</h3>
              <p style={{ fontSize: 14, color: voile(config.couleurTexte, '99'), lineHeight: 1.6 }}>{x.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── ÉVÉNEMENTS ───────────────────────────────────────────────────────────────

const ICONES_EVENEMENT: Record<string, string> = { webinaire: '🎥', atelier: '✏️', meetup: '🤝' };

const dateEvenement = (v: string) => {
  const d = lireDate(v);
  return isNaN(d.getTime()) ? '' : d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
};

function SectionEvenements({ config, mobile, inscrire }: Ctx & { inscrire: (choix: string) => void }) {
  const { ref, vis } = useReveal();
  const events = config.evenements.filter(actif);
  if (!events.length) return null;
  return (
    <section style={{ ...marge(mobile), background: `linear-gradient(135deg, ${voile(config.couleurPrimaire, '05')}, transparent)` }}>
      <div ref={ref} className={`vlg-rv${vis ? ' vis' : ''}`} style={{ maxWidth: 1400, margin: '0 auto' }}>
        <EnTete config={config} mobile={mobile} surtitre={config.evenSurtitre} titre={config.evenTitre} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {events.map((e, i) => {
            const lien = lienWeb(e.lienRSVP);
            const style: React.CSSProperties = { padding: '8px 24px', fontSize: 12, width: mobile ? '100%' : undefined };
            return (
              <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16, padding: mobile ? '18px' : '20px 28px', background: config.couleurBlanc, borderRadius: 20, border: `1px solid ${config.couleurBordure}`, boxShadow: '0 2px 8px rgba(0,0,0,0.02)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16, minWidth: 0 }}>
                  <div aria-hidden="true" style={{ fontSize: 32, flexShrink: 0 }}>{ICONES_EVENEMENT[e.type] || '📅'}</div>
                  <div style={{ minWidth: 0 }}>
                    <h3 style={{ fontSize: 16, fontWeight: 700, color: config.couleurTexte }}>{e.titre}</h3>
                    <p style={{ fontSize: 13, color: voile(config.couleurTexte, '80') }}>{[dateEvenement(e.date), e.langue].filter(Boolean).join(' · ')}</p>
                  </div>
                </div>
                {lien
                  ? <a className="vlg-btn-vide" href={lien} target="_blank" rel="noopener noreferrer" style={style}>{config.rsvpTexte}</a>
                  : <button type="button" className="vlg-btn-vide" onClick={() => inscrire(e.titre)} style={style}>{config.rsvpTexte}</button>}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// ─── BLOG ─────────────────────────────────────────────────────────────────────

function SectionBlog({ config, mobile, tout, voirTout }: Ctx & { tout?: boolean; voirTout: () => void }) {
  const { ref, vis } = useReveal();
  const tous = config.articles.filter(actif);
  const articles = tout ? tous : tous.slice(0, 3);
  if (!articles.length) return null;
  return (
    <section style={{ ...marge(mobile), background: config.couleurFond }}>
      <div ref={ref} className={`vlg-rv${vis ? ' vis' : ''}`} style={{ maxWidth: 1400, margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16, marginBottom: mobile ? 32 : 48 }}>
          <div>
            <p style={{ ...surtitreStyle(config.couleurPrimaire), marginBottom: 8 }}>{config.blogSurtitre}</p>
            <h2 style={{ ...titreStyle(mobile, config.couleurTexte), fontSize: mobile ? 24 : 36 }}>{config.blogTitre}</h2>
          </div>
          {!tout && <button type="button" className="vlg-btn-vide" onClick={voirTout} style={{ fontSize: 12, padding: '10px 24px' }}>{config.blogBouton}</button>}
        </div>
        <div style={grille(320, 30)}>
          {articles.map((a, i) => {
            const lien = lienWeb(a.lien);
            const d = lireDate(a.date);
            const contenu = (
              <>
                <div style={{ height: 200, overflow: 'hidden' }}>
                  {a.image && <img src={a.image} alt={a.titre} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />}
                </div>
                <div style={{ padding: '20px 24px' }}>
                  <p style={{ fontSize: 11, color: voile(config.couleurTexte, '66'), marginBottom: 8 }}>{isNaN(d.getTime()) ? '' : d.toLocaleDateString('fr-FR')}</p>
                  <h3 style={{ fontSize: 16, fontWeight: 700, color: config.couleurTexte, marginBottom: 8, lineHeight: 1.4 }}>{a.titre}</h3>
                  <p style={{ fontSize: 13, color: voile(config.couleurTexte, '99'), lineHeight: 1.5 }}>{a.extrait}</p>
                </div>
              </>
            );
            const style: React.CSSProperties = { display: 'block', background: config.couleurBlanc, borderRadius: 20, overflow: 'hidden', boxShadow: '0 4px 20px rgba(0,0,0,0.04)', textDecoration: 'none', minWidth: 0 };
            return lien
              ? <a key={i} className="vlg-article" href={lien} target="_blank" rel="noopener noreferrer" style={style}>{contenu}</a>
              : <div key={i} className="vlg-article" style={style}>{contenu}</div>;
          })}
        </div>
      </div>
    </section>
  );
}

// ─── FAQ ──────────────────────────────────────────────────────────────────────

function SectionFAQ({ config, mobile }: Ctx) {
  const { ref, vis } = useReveal();
  const [ouvert, setOuvert] = useState<number | null>(null);
  const items = config.faq.filter(actif);
  if (!items.length) return null;
  return (
    <section style={{ ...marge(mobile), background: config.couleurBlanc }}>
      <div ref={ref} className={`vlg-rv${vis ? ' vis' : ''}`} style={{ maxWidth: 1000, margin: '0 auto' }}>
        <EnTete config={config} mobile={mobile} surtitre={config.faqSurtitre} titre={config.faqTitre} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {items.map((x, i) => (
            <div key={i} style={{ borderBottom: `1px solid ${config.couleurBordure}` }}>
              <button type="button" aria-expanded={ouvert === i} onClick={() => setOuvert(ouvert === i ? null : i)}
                style={{ width: '100%', padding: '20px 0', textAlign: 'left', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, fontSize: 16, fontWeight: 600, color: config.couleurTexte, fontFamily: 'inherit' }}>
                <span style={{ minWidth: 0 }}>{x.question}</span>
                <span aria-hidden="true" style={{ fontSize: 20, color: config.couleurPrimaire }}>{ouvert === i ? '−' : '+'}</span>
              </button>
              {ouvert === i && <p style={{ paddingBottom: 20, fontSize: 14, color: voile(config.couleurTexte, '99'), lineHeight: 1.6 }}>{x.reponse}</p>}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── INFOLETTRE (add-on) ──────────────────────────────────────────────────────

function SectionInfolettre({ config, mobile, vendeurId, apercu }: Ctx & { vendeurId: number; apercu?: boolean }) {
  const [addon, setAddon] = useState(false);
  const p = config.couleurPrimaire;
  const clair = config.couleurTexteClair;

  useEffect(() => {
    if (apercu || !vendeurId) return;
    let vivant = true;
    fetch(`/api/boutique/infolettre/${vendeurId}/config`).then(r => (r.ok ? r.json() : null)).then(c => { if (vivant) setAddon(!!c?.afficher_footer); }).catch(() => {});
    return () => { vivant = false; };
  }, [vendeurId, apercu]);

  if (!config.newsletterActif || (!apercu && !addon)) return null;
  const pilule: React.CSSProperties = { padding: '14px 24px', borderRadius: 60, fontSize: 14, maxWidth: '100%' };

  return (
    <section style={{ background: `linear-gradient(135deg, ${p}, ${config.couleurSecondaire})`, padding: mobile ? '48px 20px' : '60px 40px' }}>
      <div style={{ maxWidth: 800, margin: '0 auto', textAlign: 'center', color: clair }}>
        <div aria-hidden="true" style={{ fontSize: 48, marginBottom: 16 }}>📧</div>
        <h2 style={{ fontSize: mobile ? 24 : 32, fontWeight: 800, fontFamily: OUTFIT, marginBottom: 12 }}>{config.newsletterTexte}</h2>
        <p style={{ fontSize: 14, opacity: 0.9, marginBottom: 28 }}>{config.newsletterSousTexte}</p>
        {apercu ? (
          <>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
              <span style={{ ...pilule, width: 280, background: config.couleurBlanc, color: voile(config.couleurTexte, '80'), textAlign: 'left' }}>Votre adresse email</span>
              <span style={{ ...pilule, background: config.couleurBlanc, color: p, fontWeight: 700 }}>Je m'abonne</span>
            </div>
            <p style={{ display: 'inline-block', fontSize: 12, fontWeight: 700, border: `1.5px dashed ${clair}`, borderRadius: 20, padding: '6px 16px', marginTop: 20 }}>Aperçu : add-on Infolettre activé</p>
          </>
        ) : (
          <div className="vlg-info">
            <BoutiqueInfolettre gestionnaireId={vendeurId} couleur={config.couleurBlanc}
              theme={{ titre: clair, doux: clair, bord: 'transparent', champFond: config.couleurBlanc, champBord: config.couleurBlanc, champTexte: config.couleurTexte, boutonTexte: p, erreur: clair }} />
          </div>
        )}
      </div>
    </section>
  );
}

// ─── CONTACT → messagerie du gestionnaire ─────────────────────────────────────

function SectionContact({ config, mobile, petit, vendeurId, choix }: Ctx & { vendeurId: number; choix: string }) {
  const p = config.couleurPrimaire;
  const doux: React.CSSProperties = { fontSize: 14, color: voile(config.couleurTexte, '99'), marginBottom: 6 };
  const soustitre: React.CSSProperties = { fontSize: 16, fontWeight: 700, color: config.couleurTexte, marginBottom: 16 };
  const adresse = [config.adresse, config.ville].map(x => x.trim()).filter(Boolean).join(', ');
  const options = [config.essaiChoix, ...config.formules.filter(actif).map(nomFormule), ...config.evenements.filter(actif).map(e => e.titre)].filter(Boolean);
  const champs: ChampFormulaire[] = [
    { id: 'nom', type: 'text', label: config.champNom, placeholder: `${config.champNom} *`, requis: true, largeurPleine: true },
    { id: 'email', type: 'email', label: config.champEmail, placeholder: `${config.champEmail} *`, requis: true, largeurPleine: true },
    { id: 'telephone', type: 'tel', label: config.champTelephone, placeholder: config.champTelephone, largeurPleine: true },
    ...(choix ? [{ id: 'interet', type: 'select' as const, label: config.choixLabel, options, defaut: choix, largeurPleine: true }] : []),
    { id: 'message', type: 'textarea', label: config.champMessage, placeholder: `${config.champMessage} *`, requis: true, largeurPleine: true },
  ];

  return (
    <section id="vlg-contact" style={{ ...marge(mobile), background: config.couleurFond }}>
      <div style={{ maxWidth: 1400, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: mobile ? 36 : 48 }}>
          <p style={{ ...surtitreStyle(p), marginBottom: 8 }}>{config.contactSurtitre}</p>
          <h2 style={titreStyle(mobile, config.couleurTexte)}>{config.contactTitre}</h2>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'repeat(2, minmax(0, 1fr))', gap: mobile ? 32 : 60, alignItems: 'start' }}>
          <div style={{ minWidth: 0 }}>
            <div style={{ marginBottom: 32 }}>
              <h3 style={soustitre}>{config.coordTitre}</h3>
              <p style={doux}>{config.adresse}</p>
              <p style={doux}>{config.ville}</p>
              {config.telephone && <p style={{ marginTop: 12 }}><a href={`tel:${config.telephone.replace(/[^0-9+]/g, '')}`} style={{ fontSize: 14, color: p, fontWeight: 500, textDecoration: 'none' }}>{config.telephone}</a></p>}
              {config.email && <p><a href={`mailto:${config.email}`} style={{ fontSize: 14, color: p, textDecoration: 'none', overflowWrap: 'anywhere' }}>{config.email}</a></p>}
            </div>
            {config.horaires.length > 0 && (
              <div style={{ marginBottom: 32 }}>
                <h3 style={soustitre}>{config.horairesTitre}</h3>
                {config.horaires.filter(h => h.trim()).map((h, i) => <p key={i} style={doux}>{h}</p>)}
              </div>
            )}
            {adresse && (
              <div style={{ height: 280, borderRadius: 16, overflow: 'hidden', background: config.couleurBlanc }}>
                <iframe src={`https://maps.google.com/maps?q=${encodeURIComponent(adresse)}&t=&z=15&ie=UTF8&iwloc=&output=embed`} title="Localisation" width="100%" height="100%" style={{ border: 0, display: 'block', filter: 'grayscale(0.3)' }} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
              </div>
            )}
          </div>
          <div className="vlg-formulaire" style={{ minWidth: 0 }}>
            <AddonContactVitrine
              key={choix}
              isMobile={petit}
              theme={{ primary: p, primaryText: config.couleurTexteClair, bg: config.couleurBlanc, secondary: config.couleurBlanc, text: config.couleurTexte, textDim: voile(config.couleurTexte, '99'), border: config.couleurChamp, fontTitre: OUTFIT, fontTexte: INTER }}
              data={{
                titre: '',
                champs,
                boutonTexte: config.formulaireBouton,
                messageSuccesTitre: config.succesTitre,
                messageSuccesTexte: config.succesTexte,
                messageSuccesEmoji: '✅',
                endpoint: '/api/vitrines-contact',
                vendeurId,
                templateId: 'cours-langues',
                composerMessage: f => ({ sujet: (f.interet || 'Message du site').slice(0, 200), message: [f.interet && `Intérêt : ${f.interet}.`, f.message].filter(Boolean).join('\n') }),
              }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── COMPOSANT PRINCIPAL ──────────────────────────────────────────────────────

export interface TemplateLanguesProps extends PropsReservationVitrine {
  config?: any;
  vendeurId?: number | string;
  pubActive?: boolean;
  isPreview?: boolean;
  demo?: boolean;
}

export default function TemplateLangues({ config: configProp, vendeurId, pubActive, isPreview, demo, siteId, reservationActive, abonnementActif }: TemplateLanguesProps) {
  const config = completerLangues(configProp);
  const vid = Number(vendeurId || 0);
  const p = config.couleurPrimaire;
  const [page, setPage] = useState<Page>('accueil');
  const [menu, setMenu] = useState(false);
  const [choix, setChoix] = useState('');
  const { racine, largeur } = useLargeur();
  const mobile = largeur < 768;
  const petit = largeur < 600;
  const cacherBadge = useCacherBadge(vid);

  const avecResa = !!reservationActive && !!siteId;
  const avecAbo = !!abonnementActif && !!siteId;
  const active = (id: string) => config.sections.some(s => s.id === id && s.actif);

  const aller = (cible: Page, interet = '') => {
    setMenu(false); setChoix(interet); setPage(cible);
    if (isPreview) racine.current?.scrollIntoView({ block: 'start' });
    else window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const versAccueil = (id: string) => {
    setMenu(false); setPage('accueil');
    setTimeout(() => racine.current?.querySelector(`#${id}`)?.scrollIntoView({ behavior: 'smooth' }), 60);
  };
  const inscrire = (interet: string) => aller('contact-page', interet);
  // « Essai gratuit » : la réservation si l'add-on est actif, sinon le formulaire
  const essai = () => (avecResa ? versAccueil('vlg-reserver') : inscrire(config.essaiChoix));

  const aFormules = config.formules.some(actif);
  const aProfs = config.professeurs.some(actif);
  const aArticles = config.articles.some(actif);
  const pages = ([
    ['accueil', config.navAccueil, config.piedAccueil, true],
    ['formules-page', config.navFormules, config.piedFormules, aFormules],
    ['profs-page', config.navProfs, config.piedProfs, aProfs],
    ['blog-page', config.navBlog, config.piedBlog, aArticles],
    ['contact-page', config.navContact, config.piedContact, true],
  ] as [Page, string, string, boolean][]).filter(x => x[3]);
  const liens: { cle: string; nom: string; clic: () => void }[] = [
    ...pages.map(([id, nom]) => ({ cle: id, nom, clic: () => aller(id) })),
    ...(avecResa ? [{ cle: 'resa', nom: config.navReserver, clic: () => versAccueil('vlg-reserver') }] : []),
    ...(avecAbo ? [{ cle: 'abo', nom: config.navAbonnements, clic: () => versAccueil('vlg-abonnements') }] : []),
  ];
  const avecMenu = largeur < 1040 + (avecResa ? 120 : 0) + (avecAbo ? 160 : 0);

  const ctx: Ctx = { config, mobile, petit, largeur };
  const themeAddon = { primary: p, bg: config.couleurFond, cardBg: config.couleurBlanc, border: config.couleurChamp, text: config.couleurTexte, textDim: voile(config.couleurTexte, '99'), fontTitre: OUTFIT, fontTexte: INTER };

  const formules = <SectionFormules {...ctx} inscrire={inscrire} essai={essai} />;
  const evenements = <SectionEvenements {...ctx} inscrire={inscrire} />;
  const blog = (tout: boolean) => <SectionBlog key={tout ? 'tout' : 'trois'} {...ctx} tout={tout} voirTout={() => aller('blog-page')} />;
  const sections: Record<string, React.ReactNode> = {
    hero: <SectionHero {...ctx} isPreview={isPreview} essai={essai} contacter={() => aller('contact-page')} />,
    langues: <SectionLangues {...ctx} />,
    formules,
    professeurs: <SectionProfesseurs {...ctx} />,
    pourquoi: <SectionPourquoi {...ctx} />,
    evenements,
    blog: blog(false),
    faq: <SectionFAQ {...ctx} />,
    newsletter: <SectionInfolettre {...ctx} vendeurId={vid} apercu={demo || isPreview} />,
    contact: <SectionContact {...ctx} vendeurId={vid} choix="" />,
  };
  const ordre = [...config.sections].filter(s => s.actif).sort((a, b) => a.ordre - b.ordre);

  const reservation = avecResa && (
    <div style={{ background: config.couleurFond }}>
      <AddonsReservationVitrine siteId={siteId} reservationActive theme={themeAddon} idReservation="vlg-reserver" idAbonnement="vlg-abonnements"
        choix={aFormules ? { label: 'Formule souhaitée', options: [config.essaiChoix, ...config.formules.filter(actif).map(f => f.titre)].filter(Boolean) } : undefined} />
    </div>
  );
  const abonnement = avecAbo && (
    <div style={{ background: config.couleurFond }}>
      <AddonsReservationVitrine siteId={siteId} abonnementActif theme={themeAddon} idReservation="vlg-reserver" idAbonnement="vlg-abonnements" />
    </div>
  );

  const pale = voile(config.couleurTextePied, 'b3');
  const titrePied: React.CSSProperties = { fontSize: 13, fontWeight: 700, color: config.couleurTextePied, marginBottom: 16, letterSpacing: '0.08em' };
  const reseaux = ([['facebook', '📘'], ['twitter', '🐦'], ['instagram', '📸'], ['linkedin', '🔗'], ['youtube', '📺']] as const)
    .map(([cle, icone]) => ({ cle, icone, url: lienWeb(config.reseaux?.[cle] || '') })).filter(x => x.url);
  const pied = (
    <footer style={{ background: config.couleurPied, padding: mobile ? '40px 20px 24px' : '48px 40px 32px', color: pale, overflowWrap: 'anywhere' }}>
      <div style={{ ...grille(200, mobile ? 32 : 40), maxWidth: 1400, margin: '0 auto 40px' }}>
        <div style={{ minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}><Logo config={config} couleur={config.couleurTextePied} /></div>
          <p style={{ fontSize: 13, lineHeight: 1.6, marginBottom: 16 }}>{config.descFooter}</p>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            {reseaux.map(x => <a key={x.cle} className="vlg-reseau" href={x.url} target="_blank" rel="noopener noreferrer" aria-label={x.cle} style={{ width: 36, height: 36, background: voile(config.couleurTextePied, '1a'), borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, textDecoration: 'none' }}>{x.icone}</a>)}
          </div>
        </div>
        <div>
          <p style={titrePied}>{config.piedNavTitre}</p>
          {pages.map(([id, , nom]) => <button key={id} type="button" className="vlg-pied-lien" onClick={() => aller(id)} style={{ display: 'block', background: 'none', border: 'none', textAlign: 'left', fontFamily: 'inherit', fontSize: 13, color: pale, marginBottom: 10, cursor: 'pointer' }}>{nom}</button>)}
        </div>
        <div style={{ minWidth: 0 }}>
          <p style={titrePied}>{config.piedContactTitre}</p>
          {config.telephone && <p style={{ fontSize: 13, marginBottom: 6 }}><a className="vlg-pied-lien" href={`tel:${config.telephone.replace(/[^0-9+]/g, '')}`} style={{ color: pale, textDecoration: 'none' }}>{config.telephone}</a></p>}
          {config.email && <p style={{ fontSize: 13, marginBottom: 6 }}><a className="vlg-pied-lien" href={`mailto:${config.email}`} style={{ color: pale, textDecoration: 'none' }}>{config.email}</a></p>}
          <p style={{ fontSize: 13, lineHeight: 1.5 }}>{config.adresse}<br />{config.ville}</p>
        </div>
        <div>
          <p style={titrePied}>{config.piedSuivezTitre}</p>
          <button type="button" className="vlg-btn-vide" onClick={essai} style={{ borderColor: voile(config.couleurTextePied, '4d'), color: config.couleurTextePied }}>{config.piedBouton}</button>
        </div>
      </div>
      <div style={{ textAlign: 'center', borderTop: `1px solid ${voile(config.couleurTextePied, '1a')}`, paddingTop: 24, fontSize: 12, color: voile(config.couleurTextePied, '66') }}>
        © {new Date().getFullYear()} {config.nomEcole}{!cacherBadge && ' — Propulsé par e-Vend Studio'}
      </div>
    </footer>
  );

  return (
    <div ref={racine} className="vlg" style={{ position: 'relative', background: config.couleurFond, color: config.couleurTexte, fontFamily: INTER, overflowX: 'clip', overflowWrap: 'break-word' }}>
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=Outfit:wght@400;500;600;700;800&display=swap" />
      <style>{getStyle(config)}</style>

      <nav style={{ position: isPreview ? 'absolute' : 'fixed', top: 0, left: 0, right: 0, zIndex: 1000, background: config.couleurBlanc, boxShadow: '0 1px 0 rgba(0,0,0,0.05)' }}>
        <div style={{ maxWidth: 1400, margin: '0 auto', padding: mobile ? '0 16px' : '0 40px', height: 70, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14 }}>
          <button type="button" aria-label="Accueil" onClick={() => aller('accueil')} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
            <Logo config={config} couleur={config.couleurTexte} />
          </button>
          {avecMenu ? (
            <button type="button" aria-label={menu ? 'Fermer le menu' : 'Ouvrir le menu'} aria-expanded={menu} onClick={() => setMenu(!menu)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 22, width: 44, height: 44, flexShrink: 0, color: config.couleurTexte }}>{menu ? '✕' : '☰'}</button>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
              {liens.map(l => <button key={l.cle} type="button" className={`vlg-nav-lien${page === l.cle ? ' actif' : ''}`} onClick={l.clic}>{l.nom}</button>)}
              <button type="button" className="vlg-btn" onClick={essai} style={{ marginLeft: 16, whiteSpace: 'nowrap' }}>{config.navEssai}</button>
            </div>
          )}
        </div>
        {avecMenu && menu && (
          <div role="dialog" aria-label="Menu" style={{ position: 'absolute', top: '100%', left: 0, right: 0, maxHeight: isPreview ? undefined : 'calc(100vh - 70px)', overflowY: 'auto', background: config.couleurBlanc, padding: 20, display: 'flex', flexDirection: 'column', gap: 4, borderBottom: `2px solid ${p}` }}>
            {liens.map(l => <button key={l.cle} type="button" onClick={l.clic} style={{ background: 'none', border: 'none', padding: '12px 16px', textAlign: 'left', fontFamily: OUTFIT, fontSize: 14, letterSpacing: '0.08em', color: page === l.cle ? p : config.couleurTexte, cursor: 'pointer', fontWeight: 600, flexShrink: 0 }}>{l.nom}</button>)}
            <button type="button" className="vlg-btn" onClick={essai} style={{ marginTop: 8, flexShrink: 0 }}>{config.navEssai}</button>
          </div>
        )}
      </nav>

      <div style={{ paddingTop: 70 }}>
        {page === 'accueil' && (
          <>
            {ordre.map(s => (
              <React.Fragment key={s.id}>
                {s.id === 'contact' && reservation}
                {sections[s.id]}
                {s.id === 'formules' && abonnement}
              </React.Fragment>
            ))}
            {!active('contact') && reservation}
            {!active('formules') && abonnement}
          </>
        )}
        {page === 'formules-page' && formules}
        {page === 'profs-page' && sections.professeurs}
        {page === 'blog-page' && blog(true)}
        {page === 'contact-page' && <SectionContact {...ctx} vendeurId={vid} choix={choix} />}

        {pubActive && !!vid && (
          <AddonPubSponsor theme={themeAddon}
            data={{ siteId: vid, gestionnaireId: vid, pubActive, categorieSite: 'general', titreLabel: 'Nos partenaires' }} />
        )}
        {pied}
      </div>
    </div>
  );
}