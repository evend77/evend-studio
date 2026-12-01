// src/templates/TemplateFormationWeb.tsx
// e-Vend Studio — Template Formation Web & Programmation (cours-web)
// Style : fond #050816 (bleu nuit) / accent cyan #00d4ff + violet #7c3aed
// Typo : JetBrains Mono (code) + Inter
// Effet : engrenages 360° miroir défilants, scroll reveals
// Sections ON/OFF + réordonnables — Gratuit — Catégorie : cours
// Contenu enregistré dans config.formationWeb du site (les anciens réglages « à plat » sont encore lus).
// Add-ons : Réservation, Abonnement, Contact → messagerie, Infolettre, Pub sponsor, Politiques, « Cacher Propulsé par ».

import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import AddonContactVitrine, { ChampFormulaire } from '../addons/contact/AddonContactVitrine';
import AddonReservationEcole from '../addons/reservation-ecole/AddonReservationEcole';
import AddonAbonnementEcole from '../addons/abonnement-ecole/AddonAbonnementEcole';
import AddonPubSponsor from '../addons/pub-sponsor/AddonPubSponsor';
import BoutiqueInfolettre from '../components/BoutiqueInfolettre';
import PolitiquesVitrine from '../components/PolitiquesVitrine';
import { completer, lienWeb, texteSur, useCacherBadge, useLargeur } from './communVitrine';

// ─── TYPES ────────────────────────────────────────────────────────────────────

export interface SectionConfig {
  id: string;
  actif: boolean;
  ordre: number;
  label: string;
}

export interface ModuleCours {
  titre: string;
  description: string;
  duree: string;
  niveau: 'Débutant' | 'Intermédiaire' | 'Avancé';
  icone: string;
  sujets: string[];
}

export interface FormateurWeb {
  nom: string;
  titre: string;
  bio: string;
  photo: string;
  competences: string[];
  reseaux?: { github?: string; linkedin?: string };
}

export interface TemoignageWeb {
  texte: string;
  auteur: string;
  role: string;
  photo: string;
  note: number;
  entreprise?: string;
}

export interface FormuleWeb {
  nom: string;
  prix: string;
  periode: string;
  description: string;
  inclus: string[];
  populaire?: boolean;
}

export interface TechLogoItem {
  nom: string;
  icone: string;
}

export interface ConfigFormationWeb {
  // Identité
  nomEcole: string;
  tagline: string;
  sousTagline: string;
  descriptionCourte: string;
  descriptionLongue: string;
  logoTexte: string;

  // Couleurs
  couleurFond: string;       // #050816
  couleurCyan: string;       // #00d4ff
  couleurViolet: string;     // #7c3aed
  couleurCarte: string;      // #0d1224
  couleurFondAlt: string;    // sections alternées
  couleurPied: string;       // bas de page
  couleurTexteBouton: string;

  // Stats hero
  stats: { valeur: string; label: string; icone: string }[];

  // Technologies enseignées
  technologies: TechLogoItem[];

  // Modules / cours
  modules: ModuleCours[];

  // Formateurs
  formateurs: FormateurWeb[];

  // Témoignages
  temoignages: TemoignageWeb[];

  // Formules tarifaires
  formules: FormuleWeb[];

  // FAQ
  faq: { question: string; reponse: string }[];

  // Contact
  adresse: string;
  ville: string;
  telephone: string;
  email: string;
  horaires: string[];

  // Réseaux
  reseaux: { github?: string; discord?: string; linkedin?: string; twitter?: string };

  // Textes
  navAccueil: string;
  navFormations: string;
  navFormateurs: string;
  navTarifs: string;
  navContact: string;
  boutonNav: string;
  terminalTexte: string;
  boutonFormations: string;
  boutonEssai: string;
  preuveAvant: string;
  preuveNombre: string;
  preuveApres: string;
  codeMot1: string;
  codeMot2: string;
  codeValeur: string;
  mentionPowered: string;
  technoSurtitre: string;
  technoTitre: string;
  technoAccent: string;
  modulesSurtitre: string;
  modulesTitre: string;
  modulesAccent: string;
  modulesBouton: string;
  voirSujets: string;
  masquerSujets: string;
  equipeSurtitre: string;
  equipeTitre: string;
  equipeAccent: string;
  equipeApres: string;
  avisSurtitre: string;
  avisTitre: string;
  avisAccent: string;
  avisApres: string;
  tarifsSurtitre: string;
  tarifsTitre: string;
  tarifsAccent: string;
  badgePopulaire: string;
  boutonFormule: string;
  faqSurtitre: string;
  faqTitre: string;
  faqAccent: string;
  contactSurtitre: string;
  contactTitre: string;
  contactAccent: string;
  adresseLabel: string;
  courrielLabel: string;
  telephoneLabel: string;
  supportTitre: string;
  formulaireTitre: string;
  champNom: string;
  champEmail: string;
  champFormule: string;
  champFormuleChoix: string;
  champSujet: string;
  champMessage: string;
  champMessageExemple: string;
  formulaireBouton: string;
  succesTitre: string;
  succesTexte: string;
  planningSurtitre: string;
  planningTitre: string;
  planningAccent: string;
  planningBouton: string;
  abonnementsSurtitre: string;
  abonnementsTitre: string;
  abonnementsAccent: string;
  partenairesTitre: string;
  piedNavigation: string;
  piedFormations: string;
  piedContact: string;
  droits: string;
  // Engrenages
  engrenagesActifs: boolean;
  bandeActive: boolean;
  engrenagesAnimes: boolean;
  engrenagesVitesse: number;     // en % (100 = vitesse d'origine)

  // Sections
  sections: SectionConfig[];
  vendeurId?: number;
}

export const CONFIG_WEB_DEFAUT: ConfigFormationWeb = {
  nomEcole: 'CodeLaunch',
  tagline: 'Lancez votre',
  sousTagline: 'carrière en tech.',
  descriptionCourte: 'Apprenez le développement web avec des formateurs experts du milieu. Des projets réels, une communauté active et un suivi personnalisé pour vous propulser vers l\'emploi.',
  descriptionLongue: 'CodeLaunch est une école de formation intensive en développement web et programmation. Nos bootcamps, cours en ligne et formations certifiantes sont conçus par des développeurs en activité pour vous donner les compétences demandées par le marché.',
  logoTexte: 'code<span>Launch</span>',

  couleurFond: '#050816',
  couleurCyan: '#00d4ff',
  couleurViolet: '#7c3aed',
  couleurCarte: '#0d1224',
  couleurFondAlt: '#08101f',
  couleurPied: '#030612',
  couleurTexteBouton: '#ffffff',

  navAccueil: 'Accueil',
  navFormations: 'Formations',
  navFormateurs: 'Formateurs',
  navTarifs: 'Tarifs',
  navContact: 'Contact',
  boutonNav: 'Commencer gratuitement →',
  terminalTexte: 'Votre avenir en tech commence ici_',
  boutonFormations: 'Voir les formations →',
  boutonEssai: 'Essai gratuit',
  preuveAvant: 'Rejoignez',
  preuveNombre: '2,400+',
  preuveApres: 'diplômés',
  codeMot1: 'const',
  codeMot2: 'avenir',
  codeValeur: '\'brillant\'',
  mentionPowered: 'POWERED BY',
  technoSurtitre: '// stack technique',
  technoTitre: 'Technologies que vous',
  technoAccent: 'maîtriserez',
  modulesSurtitre: '// modules',
  modulesTitre: 'Votre parcours d\'',
  modulesAccent: 'apprentissage',
  modulesBouton: 'Tout voir →',
  voirSujets: '↓ Voir les sujets',
  masquerSujets: '↑ Masquer les sujets',
  equipeSurtitre: '// team',
  equipeTitre: 'Formateurs',
  equipeAccent: 'experts',
  equipeApres: 'en activité',
  avisSurtitre: '// testimonials',
  avisTitre: 'Ils ont',
  avisAccent: 'transformé',
  avisApres: 'leur carrière',
  tarifsSurtitre: '// pricing',
  tarifsTitre: 'Choisissez votre',
  tarifsAccent: 'formule',
  badgePopulaire: 'POPULAIRE',
  boutonFormule: 'Commencer →',
  faqSurtitre: '// faq',
  faqTitre: 'Questions',
  faqAccent: 'fréquentes',
  contactSurtitre: '// contact',
  contactTitre: 'Commençons',
  contactAccent: 'ensemble',
  adresseLabel: 'Adresse',
  courrielLabel: 'Courriel',
  telephoneLabel: 'Téléphone',
  supportTitre: 'Heures de support',
  formulaireTitre: '',
  champNom: 'Nom',
  champEmail: 'Email',
  champFormule: 'Formule d\'intérêt',
  champFormuleChoix: 'Sélectionner...',
  champSujet: 'Sujet',
  champMessage: 'Message',
  champMessageExemple: 'Décrivez votre situation, vos objectifs...',
  formulaireBouton: '🚀 Envoyer mon message',
  succesTitre: 'Message envoyé!',
  succesTexte: 'Nous vous répondrons sous 24h_',
  planningSurtitre: '// horaire',
  planningTitre: 'Nos',
  planningAccent: 'sessions',
  planningBouton: 'Nous écrire',
  abonnementsSurtitre: '// abonnements',
  abonnementsTitre: 'Nos',
  abonnementsAccent: 'abonnements',
  partenairesTitre: 'Nos partenaires',
  piedNavigation: 'Navigation',
  piedFormations: 'Formations',
  piedContact: 'Contact',
  droits: 'Tous droits réservés',
  engrenagesActifs: true,
  bandeActive: true,
  engrenagesAnimes: true,
  engrenagesVitesse: 100,

  stats: [
    { valeur: '2,400+', label: 'Diplômés', icone: '🎓' },
    { valeur: '94%', label: 'Taux d\'emploi', icone: '💼' },
    { valeur: '12', label: 'Langages enseignés', icone: '💻' },
    { valeur: '4.9★', label: 'Note moyenne', icone: '⭐' },
  ],

  technologies: [
    { nom: 'HTML5', icone: '🌐' },
    { nom: 'CSS3', icone: '🎨' },
    { nom: 'JavaScript', icone: '⚡' },
    { nom: 'TypeScript', icone: '🔷' },
    { nom: 'React', icone: '⚛️' },
    { nom: 'Node.js', icone: '🟢' },
    { nom: 'Python', icone: '🐍' },
    { nom: 'SQL', icone: '🗄️' },
    { nom: 'Git', icone: '🌿' },
    { nom: 'Docker', icone: '🐳' },
    { nom: 'AWS', icone: '☁️' },
    { nom: 'GraphQL', icone: '◈' },
  ],

  modules: [
    {
      titre: 'Fondements du Web',
      description: 'Maîtrisez HTML, CSS et les bases de JavaScript pour construire vos premières pages web professionnelles.',
      duree: '4 semaines',
      niveau: 'Débutant',
      icone: '🌐',
      sujets: ['HTML5 sémantique', 'CSS Grid & Flexbox', 'JavaScript ES6+', 'Responsive Design'],
    },
    {
      titre: 'JavaScript Avancé & React',
      description: 'Plongez dans l\'écosystème React moderne avec hooks, context et gestion d\'état avancée.',
      duree: '6 semaines',
      niveau: 'Intermédiaire',
      icone: '⚛️',
      sujets: ['React 18+', 'TypeScript', 'Redux Toolkit', 'Testing avec Vitest'],
    },
    {
      titre: 'Backend & APIs',
      description: 'Construisez des APIs robustes avec Node.js, Express et des bases de données SQL/NoSQL.',
      duree: '5 semaines',
      niveau: 'Intermédiaire',
      icone: '🔧',
      sujets: ['Node.js & Express', 'PostgreSQL', 'REST & GraphQL', 'Authentification JWT'],
    },
    {
      titre: 'DevOps & Déploiement',
      description: 'Apprenez à déployer vos applications dans le cloud avec Docker, CI/CD et AWS.',
      duree: '3 semaines',
      niveau: 'Avancé',
      icone: '🚀',
      sujets: ['Docker & Kubernetes', 'GitHub Actions', 'AWS EC2 & S3', 'Monitoring'],
    },
    {
      titre: 'IA & Automatisation',
      description: 'Intégrez l\'intelligence artificielle dans vos projets web avec les APIs modernes.',
      duree: '4 semaines',
      niveau: 'Avancé',
      icone: '🤖',
      sujets: ['API OpenAI', 'LangChain', 'Python & FastAPI', 'ML basique'],
    },
    {
      titre: 'Projet Final & Portfolio',
      description: 'Réalisez un projet complet de A à Z et constituez un portfolio qui attire les recruteurs.',
      duree: '4 semaines',
      niveau: 'Avancé',
      icone: '🏆',
      sujets: ['Projet fullstack', 'Portfolio GitHub', 'Préparation entrevues', 'Réseautage'],
    },
  ],

  formateurs: [
    {
      nom: 'Alex Tran',
      titre: 'Lead Developer & Formateur Senior',
      bio: 'Ex-ingénieur chez Shopify avec 10 ans d\'expérience. Spécialiste React et architecture frontend moderne.',
      photo: 'https://images.pexels.com/photos/5668858/pexels-photo-5668858.jpeg?auto=compress&cs=tinysrgb&w=400',
      competences: ['React', 'TypeScript', 'GraphQL', 'Performance Web'],
      reseaux: { github: '#', linkedin: '#' },
    },
    {
      nom: 'Sarah Montpetit',
      titre: 'Architecte Backend & DevOps',
      bio: 'Ancienne CTO d\'une startup SaaS. Passionnée par les architectures scalables et la culture DevOps.',
      photo: 'https://images.pexels.com/photos/3756678/pexels-photo-3756678.jpeg?auto=compress&cs=tinysrgb&w=400',
      competences: ['Node.js', 'Docker', 'AWS', 'PostgreSQL'],
      reseaux: { github: '#', linkedin: '#' },
    },
    {
      nom: 'Marco Beaulieu',
      titre: 'Expert IA & Python',
      bio: 'Chercheur en ML reconverti en formateur. Aide les développeurs à intégrer l\'IA dans leurs projets web.',
      photo: 'https://images.pexels.com/photos/5669619/pexels-photo-5669619.jpeg?auto=compress&cs=tinysrgb&w=400',
      competences: ['Python', 'FastAPI', 'OpenAI', 'LangChain'],
      reseaux: { github: '#', linkedin: '#' },
    },
  ],

  temoignages: [
    {
      texte: 'En 6 mois avec CodeLaunch, j\'ai décroché un poste de développeur React à 75k$. La qualité des formateurs et les projets réels font toute la différence.',
      auteur: 'Julien Côté',
      role: 'Développeur Frontend',
      entreprise: 'Lightspeed',
      photo: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=200',
      note: 5,
    },
    {
      texte: 'Reconversion réussie! Après 10 ans en comptabilité, CodeLaunch m\'a permis de devenir développeur fullstack. Le suivi personnalisé est exceptionnel.',
      auteur: 'Marie-Claude Lebrun',
      role: 'Développeuse Fullstack',
      entreprise: 'Ubisoft',
      photo: 'https://images.pexels.com/photos/3763188/pexels-photo-3763188.jpeg?auto=compress&cs=tinysrgb&w=200',
      note: 5,
    },
    {
      texte: 'La communauté Discord est incroyable. On s\'entraide, on partage des ressources et les formateurs répondent même le soir. Investissement qui en vaut largement la peine.',
      auteur: 'Kevin Arsenault',
      role: 'Développeur Backend',
      entreprise: 'Moment Factory',
      photo: 'https://images.pexels.com/photos/3756678/pexels-photo-3756678.jpeg?auto=compress&cs=tinysrgb&w=200',
      note: 5,
    },
    {
      texte: 'Les modules IA m\'ont permis de me démarquer. Je suis maintenant le seul dev de mon équipe à maîtriser l\'intégration d\'OpenAI. Merci CodeLaunch!',
      auteur: 'Priya Sharma',
      role: 'Full-Stack + IA Developer',
      entreprise: 'Coveo',
      photo: 'https://images.pexels.com/photos/1246437/pexels-photo-1246437.jpeg?auto=compress&cs=tinysrgb&w=200',
      note: 5,
    },
  ],

  formules: [
    {
      nom: 'Starter',
      prix: '49$',
      periode: '/ mois',
      description: 'Pour découvrir le développement web à votre rythme.',
      inclus: ['Accès aux modules de base', 'Forum communautaire', 'Exercices pratiques', '1 projet guidé'],
      populaire: false,
    },
    {
      nom: 'Bootcamp',
      prix: '199$',
      periode: '/ mois',
      description: 'Formation intensive avec suivi personnalisé — le choix des reconversions.',
      inclus: ['Tous les modules', 'Mentorat 1-on-1 hebdo', 'Projets réels en équipe', 'Certificat reconnu', 'Aide à l\'emploi', 'Accès Discord VIP'],
      populaire: true,
    },
    {
      nom: 'Entreprise',
      prix: 'Sur mesure',
      periode: '',
      description: 'Formation adaptée pour vos équipes avec contenu personnalisé.',
      inclus: ['Contenu sur mesure', 'Formateur dédié', 'Tableau de bord RH', 'Facture entreprise', 'SLA garanti'],
      populaire: false,
    },
  ],

  faq: [
    { question: 'Faut-il avoir des connaissances préalables en programmation?', reponse: 'Non! Notre parcours Débutant part de zéro. Vous avez juste besoin d\'un ordinateur et de motivation. Nos formateurs s\'adaptent à votre rythme.' },
    { question: 'Les formations sont-elles en ligne ou en présentiel?', reponse: 'Nous offrons les deux formats. Les cours en ligne sont disponibles 24/7 en rediffusion. Le Bootcamp inclut aussi des sessions live hebdomadaires en groupe.' },
    { question: 'Quel est le taux de placement après la formation?', reponse: 'Notre taux de placement est de 94% dans les 3 mois suivant la fin de la formation. Nous avons des partenariats actifs avec +50 entreprises tech au Québec.' },
    { question: 'Est-ce que les certificats sont reconnus par les employeurs?', reponse: 'Oui. Nos certificats sont reconnus par nos entreprises partenaires. De plus, vous construirez un portfolio GitHub solide qui parle de lui-même aux recruteurs.' },
    { question: 'Puis-je suivre la formation à temps partiel?', reponse: 'Absolument. La formule Starter est conçue pour ça — 10-15h/semaine suffit. Le Bootcamp recommande 30-40h/semaine pour une progression optimale.' },
  ],

  adresse: '3500 boulevard de Maisonneuve Ouest, Suite 800',
  ville: 'Montréal, QC H3Z 1L3',
  telephone: '(514) 555-0200',
  email: 'bonjour@codelaunch.ca',
  horaires: ['Lun – Ven : 9h – 18h', 'Samedi : Sessions live 10h – 12h', 'Support Discord : 24/7'],
  reseaux: { github: '#', discord: '#', linkedin: '#', twitter: '#' },

  sections: [
    { id: 'hero', actif: true, ordre: 1, label: 'Hero + Engrenages' },
    { id: 'stats', actif: true, ordre: 2, label: 'Statistiques et description' },
    { id: 'techno', actif: true, ordre: 3, label: 'Technologies enseignées' },
    { id: 'modules', actif: true, ordre: 4, label: 'Modules de cours' },
    { id: 'horaires', actif: true, ordre: 5, label: 'Horaire et réservation (add-on)' },
    { id: 'formateurs', actif: true, ordre: 6, label: 'Nos formateurs' },
    { id: 'temoignages', actif: true, ordre: 7, label: 'Témoignages' },
    { id: 'formules', actif: true, ordre: 8, label: 'Formules & Tarifs' },
    { id: 'abonnements', actif: true, ordre: 9, label: 'Abonnements (add-on)' },
    { id: 'partenaires', actif: true, ordre: 10, label: 'Partenaires (add-on pub)' },
    { id: 'faq', actif: true, ordre: 11, label: 'FAQ' },
    { id: 'contact', actif: true, ordre: 12, label: 'Contact' },
  ],
};

// ─── LECTURE DE LA CONFIG ─────────────────────────────────────────────────────

const objets = (v: any): any[] => (Array.isArray(v) ? v.filter(x => x && typeof x === 'object' && !Array.isArray(x)) : []);
const chaines = (v: any): string[] => (Array.isArray(v) ? v.filter(x => typeof x === 'string') : []);
function champsTexte(x: any, cles: string[]) {
  const r: any = { ...x };
  cles.forEach(k => { r[k] = typeof x[k] === 'string' ? x[k] : x[k] == null ? '' : String(x[k]); });
  return r;
}
const couleurOu = (v: any, defaut: string) => (typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v) ? v : defaut);
const NIVEAUX = ['Débutant', 'Intermédiaire', 'Avancé'];
const COULEURS: (keyof ConfigFormationWeb)[] = ['couleurFond', 'couleurFondAlt', 'couleurPied', 'couleurCarte', 'couleurCyan', 'couleurViolet', 'couleurTexteBouton'];

// Sections enregistrées : on garde l'ordre choisi et on insère les nouvelles à leur place
function completerSections(v: any): SectionConfig[] {
  const base = CONFIG_WEB_DEFAUT.sections;
  const connues = objets(v).filter(s => base.some(b => b.id === s.id))
    .sort((a, b) => (Number(a.ordre) || 0) - (Number(b.ordre) || 0));
  if (!connues.length) return base.map(s => ({ ...s }));
  const liste: SectionConfig[] = connues.map(s => ({ id: s.id, actif: s.actif !== false, ordre: 0, label: base.find(b => b.id === s.id)!.label }));
  base.forEach((b, i) => {
    if (liste.some(s => s.id === b.id)) return;
    const avant = base.slice(0, i).reverse().find(p => liste.some(s => s.id === p.id));
    liste.splice(avant ? liste.findIndex(s => s.id === avant.id) + 1 : 0, 0, { ...b });
  });
  return liste.map((s, i) => ({ ...s, ordre: i + 1 }));
}

export function completerFormationWeb(c: any): ConfigFormationWeb {
  const r: any = completer<ConfigFormationWeb>(CONFIG_WEB_DEFAUT, c);
  delete r.vendeurId;
  const couleurs: any = {};
  COULEURS.forEach(k => { couleurs[k] = couleurOu(r[k], CONFIG_WEB_DEFAUT[k] as string); });
  return {
    ...r,
    ...couleurs,
    sections: completerSections(r.sections),
    stats: objets(r.stats).map(x => champsTexte(x, ['valeur', 'label', 'icone'])),
    technologies: objets(r.technologies).map(x => champsTexte(x, ['nom', 'icone'])),
    modules: objets(r.modules).map(x => ({ ...champsTexte(x, ['titre', 'description', 'duree', 'icone']), niveau: NIVEAUX.includes(x.niveau) ? x.niveau : 'Débutant', sujets: chaines(x.sujets) })),
    formateurs: objets(r.formateurs).map(x => ({ ...champsTexte(x, ['nom', 'titre', 'bio', 'photo']), competences: chaines(x.competences) })),
    temoignages: objets(r.temoignages).map(x => ({ ...champsTexte(x, ['texte', 'auteur', 'role', 'photo', 'entreprise']), note: Math.max(0, Math.min(5, Math.round(Number(x.note) || 0))) })),
    formules: objets(r.formules).map(x => ({ ...champsTexte(x, ['nom', 'prix', 'periode', 'description']), inclus: chaines(x.inclus), populaire: !!x.populaire })),
    faq: objets(r.faq).map(x => champsTexte(x, ['question', 'reponse'])),
    horaires: chaines(r.horaires),
    engrenagesVitesse: Math.max(25, Math.min(300, Number(r.engrenagesVitesse) || 100)),
  };
}

// config.formationWeb, sinon les anciens réglages enregistrés directement à la racine
export function lireConfigFormationWeb(config: any) {
  if (config?.formationWeb) return config.formationWeb;
  if (typeof config?.nomEcole !== 'string' || !(config.technologies || config.modules)) return undefined;
  const r: any = { ...config };
  // L'ancien template ignorait les fonds pâles (souvent ceux d'un autre modèle) : même règle pour les anciens réglages
  const sombre = typeof r.couleurFond === 'string' && /^#[0-9a-fA-F]{6}$/.test(r.couleurFond) && texteSur(r.couleurFond) === '#fff';
  if (!sombre) { delete r.couleurFond; delete r.couleurCarte; }
  // Une liste vide affichait les exemples
  ['stats', 'technologies', 'modules', 'formateurs', 'temoignages', 'formules', 'faq', 'horaires', 'sections'].forEach(k => {
    if (Array.isArray(r[k]) && r[k].length === 0) delete r[k];
  });
  return r;
}

// ─── HELPERS ──────────────────────────────────────────────────────────────────

const TITRE = "'Inter', sans-serif";
const MONO = "'JetBrains Mono', monospace";

// Texte pâle ou foncé selon le fond choisi
function encre(fond: string) {
  const clair = texteSur(fond) === '#111';
  const c = clair ? '#111827' : '#ffffff';
  const a = (alpha: string) => c + alpha;
  return { clair, plein: c, a };
}
const degrade = (c: ConfigFormationWeb) => `linear-gradient(135deg, ${c.couleurCyan}, ${c.couleurViolet})`;
// Violet pâle d'origine, tant que la couleur et le fond d'origine sont gardés
const violetTexte = (c: ConfigFormationWeb, fond: string) =>
  c.couleurViolet.toLowerCase() === '#7c3aed' && !encre(fond).clair ? '#a78bfa' : c.couleurViolet;

interface Ctx { config: ConfigFormationWeb; largeur: number; mobile: boolean; tablette: boolean; }
const marge = (mobile: boolean): React.CSSProperties => ({ padding: mobile ? '64px 20px' : '100px 40px' });

// Réglages des engrenages (rotation et vitesse)
const Rotation = createContext({ anime: true, vitesse: 100 });

function useReveal(t = 0.08) {
  const ref = useRef<HTMLDivElement>(null);
  const [vis, setVis] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    if (typeof IntersectionObserver === 'undefined') { setVis(true); return; }
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setVis(true); obs.disconnect(); }
    }, { threshold: 0 });
    obs.observe(ref.current);
    return () => obs.disconnect();
  }, [t]);
  return { ref, vis };
}

function useProgression(actif: boolean, duree = 1800) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!actif) return;
    let start: number | null = null;
    let id = 0;
    const step = (ts: number) => {
      if (!start) start = ts;
      const prog = Math.min((ts - start) / duree, 1);
      setVal(prog < 0.5 ? 2 * prog * prog : -1 + (4 - 2 * prog) * prog);
      if (prog < 1) id = requestAnimationFrame(step);
    };
    id = requestAnimationFrame(step);
    return () => cancelAnimationFrame(id);
  }, [actif, duree]);
  return val;
}

// « 4.9★ », « 2,400+ », « 94% » : le nombre monte, puis le texte exact saisi s'affiche
export function valeurAnimee(texte: string, p: number) {
  const m = texte.match(/^(\D*?)(\d+(?:[  ,]\d{3})*(?:[.,]\d+)?)([\s\S]*)$/);
  if (!m || p >= 1) return texte;
  const [, avant, nombre, apres] = m;
  const milliers = nombre.match(/[  ,](?=\d{3}(?!\d))/)?.[0] || '';
  const brut = milliers ? nombre.split(milliers).join('') : nombre;
  const point = brut.match(/[.,]/)?.[0] || '';
  const decimales = point ? brut.split(point)[1].length : 0;
  const [entier, reste] = (parseFloat(brut.replace(',', '.')) * p).toFixed(decimales).split('.');
  const groupe = milliers ? entier.replace(/\B(?=(\d{3})+(?!\d))/g, milliers) : entier;
  return avant + groupe + (reste ? point + reste : '') + apres;
}

// ─── STYLES GLOBAUX ───────────────────────────────────────────────────────────

function styles(c: ConfigFormationWeb) {
  const cc = c.couleurCyan, cv = c.couleurViolet;
  const f = encre(c.couleurFond), k = encre(c.couleurCarte);
  return `
@import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@300;400;600;700&family=Inter:wght@300;400;500;600;700;800&display=swap');

:where(.fw-racine, .fw-racine *) { box-sizing: border-box; margin: 0; padding: 0; }

.fw-btn-primary {
  background: ${degrade(c)};
  color: ${c.couleurTexteBouton}; border: none; padding: 14px 32px;
  font-family: ${TITRE}; font-size: 14px; font-weight: 700;
  cursor: pointer; border-radius: 8px; letter-spacing: 0.04em;
  transition: filter .25s, transform .25s; position: relative; overflow: hidden;
}
.fw-btn-primary::after {
  content: ''; position: absolute; inset: 0;
  background: linear-gradient(135deg, ${cv}, ${cc});
  opacity: 0; transition: opacity .3s;
}
.fw-btn-primary:hover { filter: brightness(1.15); transform: translateY(-2px); }
.fw-btn-primary:hover::after { opacity: 1; }
.fw-btn-primary span { position: relative; z-index: 1; }

.fw-btn-outline {
  background: transparent; color: ${cc};
  border: 1.5px solid ${cc}; padding: 13px 30px;
  font-family: ${TITRE}; font-size: 14px; font-weight: 600;
  cursor: pointer; border-radius: 8px; letter-spacing: 0.04em;
  transition: all .25s;
}
.fw-btn-outline:hover { background: ${cc}15; transform: translateY(-2px); }

.rv { opacity: 0; transform: translateY(40px); transition: opacity .8s ease, transform .8s ease; }
.rv.vis { opacity: 1; transform: translateY(0); }

.fw-card, .fw-card-violet {
  background: ${c.couleurCarte}; border-radius: 16px; padding: 28px 24px;
  transition: border-color .3s, transform .3s, box-shadow .3s; min-width: 0;
}
.fw-card { border: 1px solid ${cc}1f; }
.fw-card:hover { border-color: ${cc}73; transform: translateY(-6px); box-shadow: 0 20px 60px ${cc}1f; }
.fw-card-violet { border: 1px solid ${cv}26; }
.fw-card-violet:hover { border-color: ${cv}80; transform: translateY(-6px); box-shadow: 0 20px 60px ${cv}26; }

.fw-nav-link {
  font-family: ${TITRE}; font-size: 13px; font-weight: 500;
  color: ${f.a('b3')}; cursor: pointer;
  background: none; border: none;
  padding: 6px 0; transition: color .2s;
  letter-spacing: 0.02em; white-space: nowrap;
}
.fw-nav-link:hover, .fw-nav-link.active { color: ${cc}; }

/* formulaire : même allure que le reste (sauf si l'onglet « Formulaire » le personnalise) */
.fw-form .evend-addon-contact { border-radius: 20px; }
.fw-form .evend-addon-contact:not(.ea-perso) > div { border: 1px solid ${cc}26 !important; border-radius: 20px; }
.fw-form .evend-addon-contact:not(.ea-perso) .ea-inp { border-radius: 8px; }
.fw-form .evend-addon-contact:not(.ea-perso) .ea-btn { background: ${degrade(c)}; color: ${c.couleurTexteBouton}; border-radius: 8px; }
.fw-form .evend-addon-contact h3:empty { display: none; }

.fw-pied { display: block; background: none; border: none; text-align: left; font-family: ${TITRE}; font-size: 13px; margin-bottom: 8px; padding: 0; cursor: pointer; transition: color .2s; }

@keyframes gearSpin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
@keyframes gearSpinReverse { from { transform: rotate(0deg); } to { transform: rotate(-360deg); } }
@keyframes fadeInUp { from { opacity: 0; transform: translateY(30px); } to { opacity: 1; transform: translateY(0); } }
@keyframes slideLeft { from { transform: translateX(0); } to { transform: translateX(-50%); } }
@keyframes float { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-12px); } }
@keyframes blink { 0%, 100% { opacity: 1; } 50% { opacity: 0; } }

.cursor-blink { animation: blink 1s infinite; }

.gradient-text {
  background: ${degrade(c)};
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.faq-item { border-bottom: 1px solid ${f.a('12')}; }
.faq-btn {
  width: 100%; background: none; border: none; cursor: pointer;
  padding: 22px 0; display: flex; justify-content: space-between;
  align-items: center; color: ${f.plein};
  font-family: ${TITRE}; font-size: 16px; font-weight: 500;
  text-align: left; gap: 16px; transition: color .2s;
}
.faq-btn:hover { color: ${cc}; }

.badge-debutant, .badge-intermediaire, .badge-avance { border-radius: 20px; padding: 3px 10px; font-size: 11px; font-weight: 600; font-family: ${TITRE}; }
.badge-debutant { background: rgba(16,185,129,0.15); color: ${k.clair ? '#047857' : '#10b981'}; border: 1px solid rgba(16,185,129,0.3); }
.badge-intermediaire { background: ${cc}26; color: ${cc}; border: 1px solid ${cc}4d; }
.badge-avance { background: ${cv}26; color: ${violetTexte(c, c.couleurCarte)}; border: 1px solid ${cv}4d; }
`;
}
const DEFILEMENT = (c: ConfigFormationWeb) => `
body { margin: 0; }
::-webkit-scrollbar { width: 6px; }
::-webkit-scrollbar-track { background: ${c.couleurFond}; }
::-webkit-scrollbar-thumb { background: ${c.couleurViolet}; border-radius: 3px; }
`;

// ─── COMPOSANT ENGRENAGE SVG ──────────────────────────────────────────────────

function Gear({ size, teeth, couleur, vitesse, reverse, opacity = 1 }: {
  size: number; teeth: number; couleur: string; vitesse: number; reverse?: boolean; opacity?: number;
}) {
  const rotation = useContext(Rotation);
  const R = size / 2;
  const r = R * 0.55;
  const rInner = R * 0.28;
  const toothH = R * 0.22;

  // Générer les dents
  const pathData = (() => {
    let d = '';
    for (let i = 0; i < teeth; i++) {
      const a1 = (i / teeth) * Math.PI * 2 - Math.PI / 2;
      const a2 = ((i + 0.3) / teeth) * Math.PI * 2 - Math.PI / 2;
      const a3 = ((i + 0.7) / teeth) * Math.PI * 2 - Math.PI / 2;
      const a4 = ((i + 1) / teeth) * Math.PI * 2 - Math.PI / 2;

      if (i === 0) {
        d += `M ${(r * Math.cos(a1)).toFixed(2)} ${(r * Math.sin(a1)).toFixed(2)} `;
      }
      d += `L ${((r + toothH) * Math.cos(a2)).toFixed(2)} ${((r + toothH) * Math.sin(a2)).toFixed(2)} `;
      d += `L ${((r + toothH) * Math.cos(a3)).toFixed(2)} ${((r + toothH) * Math.sin(a3)).toFixed(2)} `;
      d += `L ${(r * Math.cos(a4)).toFixed(2)} ${(r * Math.sin(a4)).toFixed(2)} `;
    }
    d += 'Z';
    return d;
  })();

  return (
    <svg
      width={size} height={size}
      viewBox={`${-R} ${-R} ${size} ${size}`}
      style={{
        display: 'block', flexShrink: 0,
        animation: rotation.anime ? `${reverse ? 'gearSpinReverse' : 'gearSpin'} ${(vitesse * 100) / rotation.vitesse}s linear infinite` : 'none',
        opacity,
        filter: `drop-shadow(0 0 ${size * 0.06}px ${couleur})`,
      }}
    >
      <path d={pathData} fill={couleur} fillOpacity={0.15} stroke={couleur} strokeWidth={1.5} />
      <circle r={rInner} fill="none" stroke={couleur} strokeWidth={1.5} opacity={0.8} />
      <circle r={rInner * 0.4} fill={couleur} opacity={0.6} />
    </svg>
  );
}

// ─── BANDE D'ENGRENAGES MIROIR ─────────────────────────────────────────────────

function GearBand({ config }: { config: ConfigFormationWeb }) {
  const rotation = useContext(Rotation);
  const cyan = config.couleurCyan;
  const violet = config.couleurViolet;

  const gears = [
    { size: 90,  teeth: 12, couleur: cyan,   vitesse: 8,  reverse: false },
    { size: 60,  teeth: 8,  couleur: violet, vitesse: 5,  reverse: true  },
    { size: 110, teeth: 14, couleur: cyan,   vitesse: 10, reverse: false },
    { size: 70,  teeth: 9,  couleur: violet, vitesse: 6,  reverse: true  },
    { size: 85,  teeth: 11, couleur: cyan,   vitesse: 7,  reverse: false },
    { size: 55,  teeth: 7,  couleur: violet, vitesse: 4,  reverse: true  },
    { size: 100, teeth: 13, couleur: cyan,   vitesse: 9,  reverse: false },
    { size: 65,  teeth: 8,  couleur: violet, vitesse: 5,  reverse: true  },
  ];
  // Nombre pair de séries identiques : la boucle (-50 %) se fait sans saut
  const serie = [0, 1, 2, 3, 4, 5].flatMap(() => gears);
  const defile = (sens: string) => (rotation.anime ? `slideLeft ${9000 / rotation.vitesse}s linear infinite ${sens}` : 'none');
  const dessin = (g: typeof gears[number], i: number, miroir: boolean) => (
    <div key={i} style={{ display: 'flex', alignItems: 'center', flexShrink: 0, paddingRight: 20 }}>
      <Gear {...g} reverse={miroir ? !g.reverse : g.reverse} />
      <div style={{ width: 16, height: 2, background: `linear-gradient(90deg, ${g.couleur}40, transparent)` }} />
    </div>
  );

  return (
    <div aria-hidden="true" style={{ position: 'relative', overflow: 'hidden', height: 180 }}>
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 60, background: `linear-gradient(to bottom, ${config.couleurFond}, transparent)`, zIndex: 2, pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 60, background: `linear-gradient(to top, ${config.couleurFond}, transparent)`, zIndex: 2, pointerEvents: 'none' }} />

      <div style={{ display: 'flex', alignItems: 'center', animation: defile('normal'), width: 'max-content', paddingTop: 4 }}>
        {serie.map((g, i) => dessin(g, i, false))}
      </div>

      {/* Miroir — bande inversée (effet de reflet) */}
      <div style={{ position: 'absolute', bottom: 0, left: 0, transform: 'scaleX(-1)', opacity: 0.35, width: '100%' }}>
        <div style={{ display: 'flex', alignItems: 'center', animation: defile('reverse'), width: 'max-content' }}>
          {serie.map((g, i) => dessin(g, i, true))}
        </div>
      </div>
    </div>
  );
}

// Nom en deux couleurs, coupé aux majuscules (CodeLaunch)
function Marque({ nom, fond, accent, taille }: { nom: string; fond: string; accent: string; taille: number }) {
  return (
    <span style={{ fontFamily: MONO, fontSize: taille, fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', minWidth: 0 }}>
      {nom.split(/(?=[A-Z])/).map((part, i) => (
        <span key={i} style={{ color: i === 0 ? encre(fond).plein : accent }}>{part}</span>
      ))}
    </span>
  );
}

// ─── NAV ──────────────────────────────────────────────────────────────────────

function Nav({ config, largeur, mobile, page, setPage, liens, isPreview }: Ctx & { page: string; setPage: (p: string) => void; liens: [string, string][]; isPreview?: boolean }) {
  const [scrolled, setScrolled] = useState(false);
  const [ouvert, setOuvert] = useState(false);
  const f = encre(config.couleurFond);
  const cc = config.couleurCyan;
  const compact = largeur < 1000;

  useEffect(() => {
    if (isPreview) return;
    const fn = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', fn, { passive: true });
    return () => window.removeEventListener('scroll', fn);
  }, [isPreview]);
  useEffect(() => {
    if (isPreview || !compact || !ouvert) return;
    const avant = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = avant; };
  }, [compact, ouvert, isPreview]);

  const aller = (p: string) => { setOuvert(false); setPage(p); };
  const cta = (plein?: boolean) => !!config.boutonNav && (
    <button type="button" className="fw-btn-primary" onClick={() => aller('contact-page')} style={{ padding: '10px 22px', fontSize: 13, width: plein ? '100%' : undefined, whiteSpace: plein ? 'normal' : 'nowrap', flexShrink: 0 }}>
      <span>{config.boutonNav}</span>
    </button>
  );

  return (
    <nav style={{
      position: isPreview ? 'relative' : 'fixed', top: 0, left: 0, right: 0, zIndex: 1000,
      background: ouvert ? config.couleurFond : `${config.couleurFond}${scrolled ? 'f2' : 'd9'}`,
      backdropFilter: scrolled && !ouvert ? 'blur(20px)' : 'none',
      borderBottom: scrolled || ouvert ? `1px solid ${cc}1a` : '1px solid transparent',
      transition: 'background .4s', padding: mobile ? '0 16px' : '0 40px',
    }}>
      <div style={{ maxWidth: 1280, margin: '0 auto', height: 68, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
        <button type="button" aria-label={config.navAccueil || 'Accueil'} onClick={() => aller('accueil')} style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10, background: 'none', border: 'none', minWidth: 0, textAlign: 'left' }}>
          <Gear size={32} teeth={8} couleur={cc} vitesse={6} />
          <Marque nom={config.nomEcole} fond={config.couleurFond} accent={cc} taille={mobile ? 16 : 18} />
        </button>

        {!compact && (
          <>
            <div style={{ display: 'flex', gap: 32, alignItems: 'center' }}>
              {liens.map(([id, label]) => (
                <button type="button" key={id} className={`fw-nav-link${page === id ? ' active' : ''}`} onClick={() => aller(id)}>{label}</button>
              ))}
            </div>
            {cta()}
          </>
        )}
        {compact && (
          <button type="button" aria-label={ouvert ? 'Fermer le menu' : 'Ouvrir le menu'} aria-expanded={ouvert} onClick={() => setOuvert(o => !o)}
            style={{ width: 42, height: 42, flexShrink: 0, background: 'none', border: `1px solid ${cc}40`, borderRadius: 8, color: f.plein, fontSize: 20, cursor: 'pointer' }}>
            {ouvert ? '✕' : '☰'}
          </button>
        )}
      </div>
      {compact && ouvert && (
        <div style={{ borderTop: `1px solid ${cc}1a`, padding: '8px 0 20px', maxHeight: 'calc(100vh - 68px)', overflowY: 'auto' }}>
          {liens.map(([id, label]) => (
            <button type="button" key={id} className={`fw-nav-link${page === id ? ' active' : ''}`} onClick={() => aller(id)}
              style={{ display: 'block', width: '100%', textAlign: 'left', fontSize: 16, padding: '13px 4px', borderBottom: `1px solid ${f.a('12')}` }}>{label}</button>
          ))}
          <div style={{ marginTop: 16 }}>{cta(true)}</div>
        </div>
      )}
    </nav>
  );
}

// ─── SECTION HERO ─────────────────────────────────────────────────────────────

function ComposeEngrenages({ config }: { config: ConfigFormationWeb }) {
  const cc = config.couleurCyan, cv = config.couleurViolet;
  const f = encre(config.couleurFond), k = encre(config.couleurCarte);
  const boite = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(520);
  useEffect(() => {
    const el = boite.current;
    if (!el) return;
    const mesurer = () => setW(el.clientWidth || 520);
    mesurer();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(mesurer);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  // La composition est dessinée sur 520 × 480 puis réduite pour tenir sur les petits écrans
  const echelle = Math.min(1, w / 520);
  const place = (style: React.CSSProperties, enfant: React.ReactNode) => <div style={{ position: 'absolute', ...style }}>{enfant}</div>;
  return (
    <div ref={boite} aria-hidden="true" style={{ position: 'relative', height: 480 * echelle, minWidth: 0, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', top: 0, left: '50%', marginLeft: -260, width: 520, height: 480, transform: `scale(${echelle})`, transformOrigin: 'top center' }}>
        {place({ top: '50%', left: '50%', transform: 'translate(-50%,-50%)' }, <Gear size={200} teeth={18} couleur={cv} vitesse={15} />)}
        {place({ top: '8%', right: '12%' }, <Gear size={100} teeth={10} couleur={cc} vitesse={7} reverse />)}
        {place({ bottom: '8%', left: '8%' }, <Gear size={120} teeth={12} couleur={cc} vitesse={9} reverse />)}
        {place({ top: '15%', left: '15%' }, <Gear size={65} teeth={7} couleur={cv} vitesse={5} />)}
        {place({ bottom: '15%', right: '5%' }, <Gear size={80} teeth={9} couleur={cv} vitesse={6} reverse />)}
        {place({ top: '35%', right: '5%' }, <Gear size={45} teeth={6} couleur={cc} vitesse={3} />)}
        {!!(config.codeMot1 || config.codeMot2 || config.codeValeur) && (
          <div style={{
            position: 'absolute', bottom: '25%', right: '2%',
            background: `${config.couleurCarte}e6`, border: `1px solid ${cc}30`,
            borderRadius: 10, padding: '12px 16px',
            fontFamily: MONO, fontSize: 11, whiteSpace: 'nowrap',
            color: cc, animation: 'float 4s ease-in-out infinite',
            backdropFilter: 'blur(10px)',
          }}>
            <span style={{ color: cv }}>{config.codeMot1}</span>{' '}
            <span style={{ color: k.plein }}>{config.codeMot2}</span>{' = '}
            <span style={{ color: k.clair ? '#047857' : '#10b981' }}>{config.codeValeur}</span>
          </div>
        )}
        {!!config.mentionPowered && (
          <div style={{ position: 'absolute', top: '42%', left: '32%', width: 140, height: 140, display: 'flex', alignItems: 'center', justifyContent: 'center', animation: 'float 6s ease-in-out infinite .5s' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontFamily: MONO, fontSize: 10, color: cc, letterSpacing: '0.15em', textTransform: 'uppercase', opacity: 0.8 }}>{config.mentionPowered}</div>
              <div style={{ fontFamily: TITRE, fontSize: 13, fontWeight: 800, color: f.plein }}>{config.nomEcole}</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function SectionHero({ config, mobile, tablette, setPage, isPreview }: Ctx & { setPage: (p: string) => void; isPreview?: boolean }) {
  const cf = config.couleurFond;
  const cc = config.couleurCyan;
  const cv = config.couleurViolet;
  const f = encre(cf);
  const [nb, setNb] = useState(0);
  // l'invite « > » est ajoutée ici : le nettoyage à l'enregistrement retire les chevrons
  const saisi = config.terminalTexte.replace(/^>\s*/, '');
  const texte = saisi ? `> ${saisi}` : '';
  const colonne = mobile || tablette;

  // Effet typing
  useEffect(() => {
    setNb(0);
    let i = 0;
    const interval = setInterval(() => {
      i++;
      setNb(i);
      if (i >= texte.length) clearInterval(interval);
    }, 55);
    return () => clearInterval(interval);
  }, [texte]);

  return (
    <section style={{
      background: cf, minHeight: isPreview ? 640 : '100vh', position: 'relative',
      display: 'flex', flexDirection: 'column', overflow: 'hidden',
    }}>
      <div style={{ position: 'absolute', inset: 0, backgroundImage: `radial-gradient(circle, ${cc}26 1px, transparent 1px)`, backgroundSize: '40px 40px', opacity: 0.5 }} />
      <div style={{ position: 'absolute', top: '-20%', right: '-10%', width: '60%', height: '70%', background: `radial-gradient(ellipse, ${cv}20 0%, transparent 70%)`, pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: '10%', left: '-5%', width: '40%', height: '50%', background: `radial-gradient(ellipse, ${cc}15 0%, transparent 70%)`, pointerEvents: 'none' }} />

      <div style={{ flex: 1, display: 'flex', alignItems: 'center', position: 'relative' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', padding: mobile ? '32px 20px' : '40px', display: 'grid', gridTemplateColumns: colonne || !config.engrenagesActifs ? 'minmax(0,1fr)' : 'minmax(0,1fr) minmax(0,1fr)', gap: colonne ? 24 : 60, alignItems: 'center', width: '100%' }}>
          <div style={{ minWidth: 0 }}>
            {!!texte && (
              <div style={{
                fontFamily: MONO, fontSize: mobile ? 11 : 13, color: cc,
                marginBottom: 24, background: `${cc}0f`, border: `1px solid ${cc}30`,
                borderRadius: 8, padding: '10px 16px', display: 'inline-block', animation: 'fadeInUp .6s ease both', maxWidth: '100%', overflowWrap: 'anywhere',
              }}>
                {texte.slice(0, nb)}<span className="cursor-blink" style={{ color: cc }}>|</span>
              </div>
            )}

            <h1 style={{
              fontFamily: TITRE,
              fontSize: mobile ? 'clamp(34px, 10vw, 48px)' : 'clamp(40px, 6vw, 76px)',
              fontWeight: 800, color: f.plein, lineHeight: 1.05,
              marginBottom: 12, letterSpacing: '-0.02em', overflowWrap: 'break-word',
              animation: 'fadeInUp .8s .1s ease both',
            }}>
              {config.tagline}<br />
              <span className="gradient-text">{config.sousTagline}</span>
            </h1>

            <p style={{ fontFamily: TITRE, fontSize: 16, color: f.a('99'), lineHeight: 1.9, marginBottom: 40, maxWidth: 480, animation: 'fadeInUp .8s .2s ease both' }}>
              {config.descriptionCourte}
            </p>

            <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', animation: 'fadeInUp .8s .3s ease both' }}>
              {!!config.boutonFormations && (
                <button type="button" className="fw-btn-primary" onClick={() => setPage('modules-page')}><span>{config.boutonFormations}</span></button>
              )}
              {!!config.boutonEssai && (
                <button type="button" className="fw-btn-outline" onClick={() => setPage('contact-page')}>{config.boutonEssai}</button>
              )}
            </div>

            {!!(config.preuveAvant || config.preuveNombre || config.preuveApres) && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 36, animation: 'fadeInUp .8s .4s ease both', flexWrap: 'wrap' }}>
                <div style={{ display: 'flex' }}>
                  {['🧑‍💻', '👩‍💻', '🧑‍💻', '👩‍💻'].map((e, i) => (
                    <div key={i} style={{ width: 32, height: 32, borderRadius: '50%', background: `linear-gradient(135deg, ${cc}40, ${cv}40)`, border: `2px solid ${cf}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, marginLeft: i > 0 ? -8 : 0 }}>{e}</div>
                  ))}
                </div>
                <p style={{ fontFamily: TITRE, fontSize: 13, color: f.a('80') }}>
                  {config.preuveAvant} <span style={{ color: cc, fontWeight: 700 }}>{config.preuveNombre}</span> {config.preuveApres}
                </p>
              </div>
            )}
          </div>

          {config.engrenagesActifs && <ComposeEngrenages config={config} />}
        </div>
      </div>

      {config.bandeActive && <GearBand config={config} />}
    </section>
  );
}

// ─── TITRES DE SECTION ────────────────────────────────────────────────────────

function Surtitre({ texte, couleur }: { texte: string; couleur: string }) {
  if (!texte) return null;
  return <p style={{ fontFamily: MONO, fontSize: 12, color: couleur, letterSpacing: '0.2em', textTransform: 'uppercase', marginBottom: 14 }}>{texte}</p>;
}
function GrandTitre({ avant, accent, apres, couleur }: { avant: string; accent: string; apres?: string; couleur: string }) {
  // pas d'espace après une apostrophe (« d'apprentissage »)
  const espace = /['’]$/.test(avant) ? '' : ' ';
  return (
    <h2 style={{ fontFamily: TITRE, fontSize: 'clamp(28px, 4vw, 48px)', fontWeight: 800, color: couleur, letterSpacing: '-0.02em', overflowWrap: 'break-word' }}>
      {avant}{espace}<span className="gradient-text">{accent}</span>{apres ? ` ${apres}` : ''}
    </h2>
  );
}

// ─── SECTION STATS ─────────────────────────────────────────────────────────────

function SectionStats({ config, largeur, mobile }: Ctx) {
  const rv = useReveal(0.1);
  const cc = config.couleurCyan;
  const f = encre(config.couleurFond);
  const stats = config.stats;
  const p = useProgression(rv.vis);
  const cols = Math.max(1, Math.min(stats.length, largeur < 768 ? 2 : 4));
  const apropos = config.descriptionLongue.trim();
  if (!stats.length && !apropos) return null;

  return (
    <section style={{ background: config.couleurFond, padding: mobile ? '56px 20px' : '80px 40px' }}>
      <div ref={rv.ref} className={`rv${rv.vis ? ' vis' : ''}`} style={{ maxWidth: 1280, margin: '0 auto' }}>
        {stats.length > 0 && (
          <div style={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, minmax(0,1fr))`, gap: 2 }}>
            {stats.map((s, i) => (
              <div key={i} style={{ textAlign: 'center', padding: mobile ? '24px 8px' : '32px 20px', borderLeft: i % cols > 0 ? `1px solid ${cc}1a` : 'none', minWidth: 0 }}>
                <div style={{ fontSize: 32, marginBottom: 8 }}>{s.icone}</div>
                <p style={{ fontFamily: TITRE, fontSize: 'clamp(30px, 4vw, 52px)', fontWeight: 800, color: cc, lineHeight: 1, marginBottom: 8, overflowWrap: 'anywhere' }}>
                  {valeurAnimee(s.valeur, p)}
                </p>
                <p style={{ fontFamily: TITRE, fontSize: 14, color: f.a('80'), letterSpacing: '0.05em' }}>{s.label}</p>
              </div>
            ))}
          </div>
        )}
        {!!apropos && (
          <p style={{ fontFamily: TITRE, fontSize: 15, color: f.a('99'), lineHeight: 1.9, textAlign: 'center', maxWidth: 760, margin: stats.length ? '40px auto 0' : '0 auto', whiteSpace: 'pre-line' }}>{apropos}</p>
        )}
      </div>
    </section>
  );
}

// ─── SECTION TECHNOLOGIES ─────────────────────────────────────────────────────

function SectionTechno({ config, mobile }: Ctx) {
  const rv = useReveal(0.05);
  const cc = config.couleurCyan;
  const k = encre(config.couleurCarte);
  if (!config.technologies.length) return null;

  return (
    <section style={{ background: config.couleurFondAlt, ...marge(mobile) }}>
      <div ref={rv.ref} className={`rv${rv.vis ? ' vis' : ''}`} style={{ maxWidth: 1280, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: mobile ? 36 : 60 }}>
          <Surtitre texte={config.technoSurtitre} couleur={cc} />
          <GrandTitre avant={config.technoTitre} accent={config.technoAccent} couleur={encre(config.couleurFondAlt).plein} />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: `repeat(auto-fill, minmax(${mobile ? 96 : 120}px, 1fr))`, gap: 12 }}>
          {config.technologies.map((t, i) => (
            <div key={i} style={{
              background: config.couleurCarte, border: `1px solid ${cc}1a`,
              borderRadius: 12, padding: '20px 8px', textAlign: 'center',
              transition: 'all .3s', cursor: 'default', minWidth: 0,
            }}
              onMouseEnter={e => {
                const el = e.currentTarget as HTMLDivElement;
                el.style.borderColor = cc;
                el.style.transform = 'translateY(-4px) scale(1.04)';
                el.style.boxShadow = `0 8px 28px ${cc}20`;
              }}
              onMouseLeave={e => {
                const el = e.currentTarget as HTMLDivElement;
                el.style.borderColor = `${cc}1a`;
                el.style.transform = 'none';
                el.style.boxShadow = 'none';
              }}>
              <div style={{ fontSize: 28, marginBottom: 8 }}>{t.icone}</div>
              <p style={{ fontFamily: MONO, fontSize: 11, fontWeight: 600, color: k.a('b3'), letterSpacing: '0.05em', overflowWrap: 'anywhere' }}>{t.nom}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── SECTION MODULES ──────────────────────────────────────────────────────────

function SectionModules({ config, mobile, setPage, surPage }: Ctx & { setPage: (p: string) => void; surPage?: boolean }) {
  const rv = useReveal(0.05);
  const cc = config.couleurCyan;
  const f = encre(config.couleurFond), k = encre(config.couleurCarte);
  const [actif, setActif] = useState<number | null>(null);
  if (!config.modules.length) return null;

  const niveauClass = (n: string) => (n === 'Débutant' ? 'badge-debutant' : n === 'Intermédiaire' ? 'badge-intermediaire' : 'badge-avance');

  return (
    <section style={{ background: config.couleurFond, ...marge(mobile) }}>
      <div ref={rv.ref} className={`rv${rv.vis ? ' vis' : ''}`} style={{ maxWidth: 1280, margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 20, marginBottom: mobile ? 32 : 56 }}>
          <div style={{ minWidth: 0 }}>
            <Surtitre texte={config.modulesSurtitre} couleur={cc} />
            <GrandTitre avant={config.modulesTitre} accent={config.modulesAccent} couleur={f.plein} />
          </div>
          {!surPage && !!config.modulesBouton && <button type="button" className="fw-btn-outline" onClick={() => setPage('modules-page')}>{config.modulesBouton}</button>}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(340px, 100%), 1fr))', gap: 20, alignItems: 'start' }}>
          {config.modules.map((m, i) => (
            <div key={i} className="fw-card" onClick={() => setActif(actif === i ? null : i)} style={{ cursor: 'pointer' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                <div style={{ fontSize: 36, filter: `drop-shadow(0 0 8px ${cc}60)` }}>{m.icone}</div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
                  <span className={niveauClass(m.niveau)}>{m.niveau}</span>
                  {!!m.duree && <span style={{ fontFamily: MONO, fontSize: 10, color: k.a('66') }}>⏱ {m.duree}</span>}
                </div>
              </div>
              <h3 style={{ fontFamily: TITRE, fontSize: 18, fontWeight: 700, color: k.plein, marginBottom: 10 }}>{m.titre}</h3>
              <p style={{ fontFamily: TITRE, fontSize: 13, color: k.a('8c'), lineHeight: 1.7, marginBottom: 16 }}>{m.description}</p>

              {m.sujets.length > 0 && (
                <>
                  <div style={{ maxHeight: actif === i ? 600 : 0, overflow: 'hidden', transition: 'max-height .4s ease' }}>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, paddingTop: 12, borderTop: `1px solid ${cc}1a` }}>
                      {m.sujets.map((s, j) => (
                        <span key={j} style={{ fontFamily: MONO, fontSize: 10, padding: '4px 10px', background: `${cc}12`, border: `1px solid ${cc}25`, borderRadius: 20, color: cc }}>{s}</span>
                      ))}
                    </div>
                  </div>
                  <button type="button" aria-expanded={actif === i} onClick={e => { e.stopPropagation(); setActif(actif === i ? null : i); }} style={{ marginTop: 14, color: cc, fontSize: 11, fontFamily: MONO, background: 'none', border: 'none', cursor: 'pointer' }}>
                    {actif === i ? config.masquerSujets : config.voirSujets}
                  </button>
                </>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── SECTION FORMATEURS ───────────────────────────────────────────────────────

function Portrait({ photo, nom, taille, bord }: { photo: string; nom: string; taille: number; bord: string }) {
  const style: React.CSSProperties = { width: taille, height: taille, borderRadius: '50%', border: `2px solid ${bord}`, flexShrink: 0 };
  if (photo) return <img src={photo} alt={nom} loading="lazy" style={{ ...style, objectFit: 'cover', display: 'block' }} />;
  return <div style={{ ...style, background: bord, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontFamily: TITRE, fontWeight: 700, fontSize: taille * 0.4 }}>{nom.trim().charAt(0).toUpperCase()}</div>;
}

const colonnes = (n: number, mobile: boolean, tablette: boolean) => `repeat(${Math.max(1, Math.min(n, mobile ? 1 : tablette ? 2 : 3))}, minmax(0,1fr))`;

function SectionFormateurs({ config, mobile, tablette }: Ctx) {
  const rv = useReveal(0.05);
  const cc = config.couleurCyan;
  const cv = config.couleurViolet;
  const k = encre(config.couleurCarte);
  const formateurs = config.formateurs;
  if (!formateurs.length) return null;

  return (
    <section style={{ background: config.couleurFondAlt, ...marge(mobile) }}>
      <div ref={rv.ref} className={`rv${rv.vis ? ' vis' : ''}`} style={{ maxWidth: 1280, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: mobile ? 36 : 60 }}>
          <Surtitre texte={config.equipeSurtitre} couleur={cc} />
          <GrandTitre avant={config.equipeTitre} accent={config.equipeAccent} apres={config.equipeApres} couleur={encre(config.couleurFondAlt).plein} />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: colonnes(formateurs.length, mobile, tablette), gap: 24 }}>
          {formateurs.map((f, i) => (
            <div key={i} className="fw-card-violet" style={{ textAlign: 'center' }}>
              <div style={{ position: 'relative', width: 100, height: 100, margin: '0 auto 20px' }}>
                <Portrait photo={f.photo} nom={f.nom} taille={100} bord={`${cv}80`} />
                <div style={{ position: 'absolute', bottom: -4, right: -4 }}>
                  <Gear size={28} teeth={6} couleur={cc} vitesse={5} />
                </div>
              </div>
              <h3 style={{ fontFamily: TITRE, fontSize: 18, fontWeight: 700, color: k.plein, marginBottom: 4 }}>{f.nom}</h3>
              <p style={{ fontFamily: MONO, fontSize: 11, color: cc, marginBottom: 16, letterSpacing: '0.05em' }}>{f.titre}</p>
              <p style={{ fontFamily: TITRE, fontSize: 13, color: k.a('8c'), lineHeight: 1.7, marginBottom: 20 }}>{f.bio}</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, justifyContent: 'center' }}>
                {f.competences.map((comp, j) => (
                  <span key={j} style={{ fontFamily: MONO, fontSize: 10, padding: '3px 8px', background: `${cv}15`, border: `1px solid ${cv}30`, borderRadius: 4, color: violetTexte(config, config.couleurCarte) }}>{comp}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── SECTION TÉMOIGNAGES ──────────────────────────────────────────────────────

function SectionTemoignages({ config, largeur, mobile }: Ctx) {
  const rv = useReveal(0.05);
  const cc = config.couleurCyan;
  const f = encre(config.couleurFond), k = encre(config.couleurCarte);
  const temos = config.temoignages;
  const [choisi, setActif] = useState(0);
  const actif = choisi < temos.length ? choisi : 0;

  useEffect(() => {
    if (temos.length < 2) return;
    const id = setInterval(() => setActif(a => (a + 1) % temos.length), 5000);
    return () => clearInterval(id);
  }, [temos.length, choisi < temos.length]);

  if (!temos.length) return null;

  return (
    <section style={{ background: config.couleurFond, ...marge(mobile) }}>
      <div ref={rv.ref} className={`rv${rv.vis ? ' vis' : ''}`} style={{ maxWidth: 1280, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: mobile ? 36 : 60 }}>
          <Surtitre texte={config.avisSurtitre} couleur={cc} />
          <GrandTitre avant={config.avisTitre} accent={config.avisAccent} apres={config.avisApres} couleur={f.plein} />
        </div>

        <div style={{ maxWidth: 800, margin: '0 auto', position: 'relative' }}>
          <div style={{ position: 'absolute', top: -20, left: 20, fontSize: 80, color: cc, opacity: 0.15, fontFamily: TITRE, lineHeight: 1 }}>"</div>

          {temos.map((t, i) => (
            <div key={i} style={{ display: i === actif ? 'block' : 'none', background: config.couleurCarte, border: `1px solid ${cc}20`, borderRadius: 20, padding: mobile ? '28px 20px' : '40px 48px', animation: 'fadeInUp .5s ease' }}>
              <p style={{ fontFamily: TITRE, fontSize: mobile ? 15 : 17, color: k.a('d9'), lineHeight: 1.8, marginBottom: 28, fontStyle: 'italic' }}>{t.texte}</p>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
                <Portrait photo={t.photo} nom={t.auteur} taille={52} bord={`${cc}80`} />
                <div style={{ minWidth: 0 }}>
                  <p style={{ fontFamily: TITRE, fontSize: 15, fontWeight: 700, color: k.plein }}>{t.auteur}</p>
                  <p style={{ fontFamily: MONO, fontSize: 11, color: cc }}>{t.role}{t.entreprise ? ` @ ${t.entreprise}` : ''}</p>
                </div>
                <div style={{ marginLeft: 'auto', display: 'flex', gap: 2 }}>
                  {Array.from({ length: t.note }, (_, j) => <span key={j} style={{ color: '#fbbf24', fontSize: 16 }}>★</span>)}
                </div>
              </div>
            </div>
          ))}

          <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 24, flexWrap: 'wrap' }}>
            {temos.map((_, i) => (
              <button type="button" key={i} aria-label={`Avis ${i + 1}`} onClick={() => setActif(i)} style={{ width: i === actif ? 28 : 8, height: 8, borderRadius: 4, border: 'none', cursor: 'pointer', background: i === actif ? cc : f.a('33'), transition: 'all .3s' }} />
            ))}
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${Math.max(1, Math.min(temos.length, largeur < 480 ? 1 : largeur < 1000 ? 2 : 4))}, minmax(0,1fr))`, gap: 16, marginTop: 48 }}>
          {temos.map((t, i) => (
            <div key={i} onClick={() => setActif(i)} className="fw-card" style={{ cursor: 'pointer', padding: '16px 20px', opacity: actif === i ? 1 : 0.5, borderColor: actif === i ? `${cc}80` : `${cc}1f`, transition: 'all .3s' }}>
              <p style={{ fontFamily: TITRE, fontSize: 12, color: k.a('b3'), lineHeight: 1.5, marginBottom: 8, overflowWrap: 'anywhere' }}>"{t.texte.slice(0, 60)}{t.texte.length > 60 ? '...' : ''}"</p>
              <p style={{ fontFamily: MONO, fontSize: 10, color: cc }}>{t.auteur}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── SECTION FORMULES ─────────────────────────────────────────────────────────

function SectionFormules({ config, mobile, tablette, setPage }: Ctx & { setPage: (p: string) => void }) {
  const rv = useReveal(0.05);
  const cc = config.couleurCyan;
  const cv = config.couleurViolet;
  const k = encre(config.couleurCarte);
  const formules = config.formules;
  if (!formules.length) return null;

  return (
    <section style={{ background: config.couleurFondAlt, ...marge(mobile) }}>
      <div ref={rv.ref} className={`rv${rv.vis ? ' vis' : ''}`} style={{ maxWidth: 1280, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: mobile ? 36 : 60 }}>
          <Surtitre texte={config.tarifsSurtitre} couleur={cc} />
          <GrandTitre avant={config.tarifsTitre} accent={config.tarifsAccent} couleur={encre(config.couleurFondAlt).plein} />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: colonnes(formules.length, mobile, tablette), gap: 20, alignItems: 'start' }}>
          {formules.map((f, i) => (
            <div key={i} style={{
              background: config.couleurCarte,
              border: `1px solid ${f.populaire ? cc : `${cc}1f`}`,
              borderRadius: 20, padding: '32px 28px',
              position: 'relative', overflow: 'hidden', minWidth: 0,
              transform: f.populaire && !mobile && !tablette ? 'scale(1.04)' : 'none',
              boxShadow: f.populaire ? `0 20px 60px ${cc}20` : 'none',
              transition: 'transform .3s, box-shadow .3s',
            }}>
              {f.populaire && !!config.badgePopulaire && (
                <div style={{ position: 'absolute', top: 16, right: -28, background: degrade(config), color: config.couleurTexteBouton, fontSize: 10, fontWeight: 700, fontFamily: TITRE, padding: '4px 40px', transform: 'rotate(45deg)', letterSpacing: '0.1em' }}>{config.badgePopulaire}</div>
              )}
              {f.populaire && (
                <div style={{ position: 'absolute', top: -40, right: -40, width: 160, height: 160, background: `radial-gradient(circle, ${cc}20, transparent)`, pointerEvents: 'none' }} />
              )}

              <p style={{ fontFamily: MONO, fontSize: 12, color: cc, letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 16 }}>{f.nom}</p>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 4, marginBottom: 8, flexWrap: 'wrap' }}>
                <span style={{ fontFamily: TITRE, fontSize: f.prix.length > 7 ? 32 : 48, fontWeight: 800, color: k.plein, lineHeight: 1 }}>{f.prix}</span>
                <span style={{ fontFamily: TITRE, fontSize: 14, color: k.a('66') }}>{f.periode}</span>
              </div>
              <p style={{ fontFamily: TITRE, fontSize: 13, color: k.a('80'), marginBottom: 24, lineHeight: 1.6 }}>{f.description}</p>

              <div style={{ height: 1, background: `${cc}20`, marginBottom: 24 }} />

              <ul style={{ listStyle: 'none', marginBottom: 28 }}>
                {f.inclus.map((item, j) => (
                  <li key={j} style={{ fontFamily: TITRE, fontSize: 13, color: k.a('b3'), marginBottom: 10, display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ color: cc, fontSize: 14, flexShrink: 0 }}>✓</span>
                    {item}
                  </li>
                ))}
              </ul>

              {!!config.boutonFormule && (
                <button type="button" className={f.populaire ? 'fw-btn-primary' : 'fw-btn-outline'} onClick={() => setPage('contact-page')} style={{ width: '100%', textAlign: 'center' }}>
                  <span>{config.boutonFormule}</span>
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── SECTION FAQ ──────────────────────────────────────────────────────────────

function SectionFAQ({ config, mobile }: Ctx) {
  const rv = useReveal(0.05);
  const cc = config.couleurCyan;
  const f = encre(config.couleurFond);
  const [ouvert, setOuvert] = useState<number | null>(null);
  if (!config.faq.length) return null;

  return (
    <section style={{ background: config.couleurFond, ...marge(mobile) }}>
      <div ref={rv.ref} className={`rv${rv.vis ? ' vis' : ''}`} style={{ maxWidth: 860, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: mobile ? 32 : 56 }}>
          <Surtitre texte={config.faqSurtitre} couleur={cc} />
          <GrandTitre avant={config.faqTitre} accent={config.faqAccent} couleur={f.plein} />
        </div>

        <div>
          {config.faq.map((q, i) => (
            <div key={i} className="faq-item">
              <button type="button" className="faq-btn" aria-expanded={ouvert === i} onClick={() => setOuvert(ouvert === i ? null : i)}>
                <span>{q.question}</span>
                <span style={{ color: cc, fontSize: 20, flexShrink: 0, transition: 'transform .3s', transform: ouvert === i ? 'rotate(45deg)' : 'rotate(0)' }}>+</span>
              </button>
              <div style={{ overflow: 'hidden', maxHeight: ouvert === i ? 900 : 0, transition: 'max-height .4s ease' }}>
                <p style={{ fontFamily: TITRE, fontSize: 14, color: f.a('99'), lineHeight: 1.9, paddingBottom: 24 }}>{q.reponse}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── SECTION CONTACT ──────────────────────────────────────────────────────────

const ICONES_RESEAUX = [['github', 'GitHub', '🐙'], ['discord', 'Discord', '💬'], ['linkedin', 'LinkedIn', '💼'], ['twitter', 'Twitter', '🐦']] as const;
// vide = masqué, « # » = icône sans lien
const reseauxDe = (config: ConfigFormationWeb) => ICONES_RESEAUX
  .map(([cle, nom, icone]) => ({ cle, nom, icone, valeur: (config.reseaux?.[cle] || '').trim() }))
  .filter(x => x.valeur === '#' || !!lienWeb(x.valeur));

function Reseau({ x, style }: { x: ReturnType<typeof reseauxDe>[number]; style: React.CSSProperties }) {
  const s: React.CSSProperties = { ...style, display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none' };
  if (x.valeur === '#') return <span title={x.nom} style={s}>{x.icone}</span>;
  return <a href={lienWeb(x.valeur)} target="_blank" rel="noopener noreferrer" title={x.nom} aria-label={x.nom} style={s}>{x.icone}</a>;
}

function SectionContact({ config, mobile, tablette, vendeurId }: Ctx & { vendeurId: number }) {
  const rv = useReveal(0.05);
  const cc = config.couleurCyan;
  const fa = encre(config.couleurFondAlt), k = encre(config.couleurCarte);
  const options = config.formules.filter(f => f.nom).map(f => `${f.nom}${f.prix ? ` — ${f.prix}${f.periode}` : ''}`);
  const champs: ChampFormulaire[] = [
    { id: 'nom', type: 'text', label: config.champNom, placeholder: 'Votre nom', requis: true },
    { id: 'email', type: 'email', label: config.champEmail, placeholder: 'votre@email.ca', requis: true },
    ...(options.length ? [{ id: 'formule', type: 'select' as const, label: config.champFormule, placeholder: config.champFormuleChoix, options, largeurPleine: true }] : []),
    { id: 'sujet', type: 'text', label: config.champSujet, placeholder: 'Votre sujet', largeurPleine: true },
    { id: 'message', type: 'textarea', label: config.champMessage, placeholder: config.champMessageExemple, requis: true, largeurPleine: true },
  ];
  const infos = [
    { icone: '📍', label: config.adresseLabel, valeur: [config.adresse, config.ville].filter(Boolean).join(', ') },
    { icone: '✉️', label: config.courrielLabel, valeur: config.email },
    { icone: '📞', label: config.telephoneLabel, valeur: config.telephone },
  ].filter(x => x.valeur);
  const horaires = config.horaires.filter(Boolean);
  const reseaux = reseauxDe(config);

  return (
    <section style={{ background: config.couleurFondAlt, ...marge(mobile) }}>
      <div ref={rv.ref} className={`rv${rv.vis ? ' vis' : ''}`} style={{ maxWidth: 1280, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: mobile ? 36 : 60 }}>
          <Surtitre texte={config.contactSurtitre} couleur={cc} />
          <GrandTitre avant={config.contactTitre} accent={config.contactAccent} couleur={fa.plein} />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: mobile || tablette ? 'minmax(0,1fr)' : 'minmax(0,1fr) minmax(0,1.5fr)', gap: mobile ? 28 : 60 }}>
          <div style={{ minWidth: 0 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24, marginBottom: 40 }}>
              {infos.map((info, i) => (
                <div key={i} style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
                  <div style={{ width: 44, height: 44, borderRadius: 10, background: `${cc}15`, border: `1px solid ${cc}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, flexShrink: 0 }}>{info.icone}</div>
                  <div style={{ minWidth: 0 }}>
                    <p style={{ fontFamily: MONO, fontSize: 10, color: cc, letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 4 }}>{info.label}</p>
                    <p style={{ fontFamily: TITRE, fontSize: 14, color: fa.a('bf'), lineHeight: 1.5, overflowWrap: 'anywhere' }}>{info.valeur}</p>
                  </div>
                </div>
              ))}
            </div>

            {horaires.length > 0 && (
              <div style={{ background: config.couleurCarte, border: `1px solid ${cc}15`, borderRadius: 12, padding: '20px 22px', marginBottom: 28 }}>
                <p style={{ fontFamily: MONO, fontSize: 10, color: cc, letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 14 }}>{config.supportTitre}</p>
                {horaires.map((h, i) => <p key={i} style={{ fontFamily: TITRE, fontSize: 13, color: k.a('8c'), marginBottom: 6 }}>{h}</p>)}
              </div>
            )}

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {reseaux.map(x => <Reseau key={x.cle} x={x} style={{ width: 40, height: 40, borderRadius: 10, background: config.couleurCarte, border: `1px solid ${cc}20`, fontSize: 18 }} />)}
            </div>
          </div>

          <div className="fw-form" style={{ minWidth: 0, alignSelf: 'start' }}>
            <AddonContactVitrine
              isMobile={mobile}
              theme={{ primary: cc, primaryText: texteSur(cc), secondary: config.couleurViolet, bg: config.couleurCarte, text: k.plein, textDim: k.a('99'), border: `${cc}30`, fontTitre: TITRE, fontTexte: TITRE }}
              data={{
                titre: config.formulaireTitre,
                champs,
                boutonTexte: config.formulaireBouton,
                messageSuccesTitre: config.succesTitre,
                messageSuccesTexte: config.succesTexte ? `> ${config.succesTexte.replace(/^>\s*/, '')}` : '',
                messageSuccesEmoji: '🚀',
                endpoint: '/api/vitrines-contact',
                vendeurId,
                templateId: 'cours-web',
              }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── FOOTER ───────────────────────────────────────────────────────────────────

function Footer({ config, mobile, tablette, setPage, liens, vendeurId }: Ctx & { setPage: (p: string) => void; liens: [string, string][]; vendeurId: number }) {
  const cc = config.couleurCyan;
  const cv = config.couleurViolet;
  const p = encre(config.couleurPied);
  const cacherBadge = useCacherBadge(vendeurId);
  const titre = (texte: string, couleur: string) => <p style={{ fontFamily: MONO, fontSize: 10, color: couleur, letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 16 }}>{texte}</p>;
  const lien = (cle: string | number, nom: string, page: string, survol: string) => (
    <button type="button" key={cle} className="fw-pied" onClick={() => setPage(page)} style={{ color: p.a('73') }}
      onMouseEnter={e => { e.currentTarget.style.color = survol; }}
      onMouseLeave={e => { e.currentTarget.style.color = p.a('73'); }}>{nom}</button>
  );

  return (
    <footer style={{ background: config.couleurPied, borderTop: `1px solid ${cc}14`, padding: mobile ? '44px 20px 24px' : '60px 40px 24px' }}>
      {!!vendeurId && (
        <div style={{ maxWidth: 1280, margin: '0 auto', paddingBottom: 32 }}>
          <BoutiqueInfolettre gestionnaireId={vendeurId} couleur={cc}
            theme={{ titre: p.plein, doux: p.a('99'), bord: 'transparent', champFond: config.couleurPied, champBord: p.a('40'), champTexte: p.plein, boutonTexte: texteSur(cc) }} />
        </div>
      )}
      <div style={{ maxWidth: 1280, margin: '0 auto', display: 'grid', gridTemplateColumns: mobile ? 'minmax(0,1fr)' : tablette ? 'repeat(2,minmax(0,1fr))' : 'minmax(0,2fr) repeat(3,minmax(0,1fr))', gap: mobile ? 32 : 48, marginBottom: 48 }}>
        <div style={{ minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
            <Gear size={26} teeth={7} couleur={cc} vitesse={6} />
            <span style={{ fontFamily: MONO, fontSize: 16, fontWeight: 700, color: p.plein }}>{config.nomEcole}</span>
          </div>
          <p style={{ fontFamily: TITRE, fontSize: 13, color: p.a('66'), lineHeight: 1.8, maxWidth: 280 }}>{config.descriptionCourte}</p>
        </div>
        <div>
          {titre(config.piedNavigation, cc)}
          {liens.filter(([id]) => id !== 'contact-page').map(([id, label]) => lien(id, label, id, cc))}
        </div>
        <div>
          {config.modules.length > 0 && titre(config.piedFormations, cv)}
          {config.modules.slice(0, 4).map((m, i) => lien(i, m.titre, 'modules-page', violetTexte(config, config.couleurPied)))}
        </div>
        <div style={{ minWidth: 0 }}>
          {titre(config.piedContact, cc)}
          {!!config.email && <p style={{ fontFamily: TITRE, fontSize: 13, color: p.a('73'), marginBottom: 6, overflowWrap: 'anywhere' }}>{config.email}</p>}
          {!!config.telephone && <p style={{ fontFamily: TITRE, fontSize: 13, color: p.a('73'), marginBottom: 20 }}>{config.telephone}</p>}
          <div style={{ display: 'flex', gap: 8 }}>
            {reseauxDe(config).filter(x => x.cle !== 'twitter').map(x => <Reseau key={x.cle} x={x} style={{ width: 32, height: 32, borderRadius: 8, background: p.a('0d'), border: `1px solid ${cc}26`, fontSize: 14 }} />)}
          </div>
        </div>
      </div>
      <div style={{ maxWidth: 1280, margin: '0 auto', borderTop: `1px solid ${p.a('0d')}`, paddingTop: 20, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <p style={{ fontFamily: MONO, fontSize: 11, color: p.a('59') }}>© {new Date().getFullYear()} {config.nomEcole} — {config.droits}</p>
        <div style={{ fontFamily: TITRE, fontSize: 12, color: p.a('73') }}>
          <PolitiquesVitrine gestionnaireId={vendeurId} toujours={[{ slug: 'confidentialite', nom: 'Politique de confidentialité' }]} />
        </div>
        {!cacherBadge && (
          <a href="https://e-vendstudio.ca" target="_blank" rel="noopener noreferrer" style={{ fontFamily: MONO, fontSize: 11, color: p.a('59'), textDecoration: 'none' }}>{'// Propulsé par e-Vend Studio'}</a>
        )}
      </div>
    </footer>
  );
}

// ─── COMPOSANT PRINCIPAL ──────────────────────────────────────────────────────

export interface TemplateFormationWebProps {
  config?: any;
  vendeurId?: number | string;
  isPreview?: boolean;
  siteId?: number | string;
  reservationActive?: boolean;
  abonnementActive?: boolean;
  pubActive?: boolean;
}

export default function TemplateFormationWeb({ config: configProp, vendeurId, isPreview, siteId, reservationActive, abonnementActive, pubActive }: TemplateFormationWebProps) {
  const config = completerFormationWeb(configProp);
  const vid = Number(vendeurId || 0);
  const [page, setPage] = useState('accueil');
  const { racine, largeur } = useLargeur();
  const mobile = largeur < 768;
  const tablette = !mobile && largeur < 1100;
  const avecResa = !!reservationActive && !!siteId;
  const avecAbo = !!abonnementActive && !!siteId;

  useEffect(() => { if (!isPreview) window.scrollTo(0, 0); }, [isPreview]);

  const handlePage = (p: string) => {
    setPage(p);
    if (isPreview) racine.current?.scrollIntoView({ block: 'start' });
    else window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const liens = ([
    ['accueil', config.navAccueil],
    ...(config.modules.length ? [['modules-page', config.navFormations]] : []),
    ...(config.formateurs.length ? [['formateurs-page', config.navFormateurs]] : []),
    ...(config.formules.length || avecAbo ? [['tarifs-page', config.navTarifs]] : []),
    ['contact-page', config.navContact],
  ] as [string, string][]).filter(([, nom]) => !!nom);

  const ctx: Ctx = { config, largeur, mobile, tablette };
  const f = encre(config.couleurFond);
  const themeAddon = { primary: config.couleurCyan, accentSecondaire: config.couleurViolet, bg: config.couleurFond, cardBg: config.couleurCarte, border: `${config.couleurCyan}26`, text: f.plein, textDim: f.a('99'), fontTitre: TITRE, fontTexte: TITRE };

  const abonnements = avecAbo && (
    <AddonAbonnementEcole theme={themeAddon}
      data={{ siteId, abonnementActif: true, titreLabel: config.abonnementsSurtitre, titre: config.abonnementsTitre, titreAccent: config.abonnementsAccent }} />
  );

  const sections: Record<string, React.ReactNode> = {
    hero: <SectionHero {...ctx} setPage={handlePage} isPreview={isPreview} />,
    stats: <SectionStats {...ctx} />,
    techno: <SectionTechno {...ctx} />,
    modules: <SectionModules {...ctx} setPage={handlePage} />,
    horaires: avecResa && (
      <AddonReservationEcole theme={themeAddon} data={{
        siteId, reservationActive: true,
        titreLabel: config.planningSurtitre, titre: config.planningTitre, titreAccent: config.planningAccent,
        labelBoutonHeader: config.planningBouton,
        onClicBoutonHeader: () => handlePage('contact-page'),
        couleurParStyle: () => config.couleurViolet,
      }} />
    ),
    formateurs: <SectionFormateurs {...ctx} />,
    temoignages: <SectionTemoignages {...ctx} />,
    formules: <SectionFormules {...ctx} setPage={handlePage} />,
    abonnements,
    partenaires: pubActive && !!vid && (
      <AddonPubSponsor
        theme={{ primary: config.couleurCyan, bg: config.couleurFond, cardBg: config.couleurCarte, border: `${config.couleurCyan}26`, text: f.plein, textDim: f.a('99'), fontTitre: TITRE, fontTexte: TITRE }}
        data={{ siteId: vid, gestionnaireId: vid, pubActive: true, categorieSite: 'cours', titreLabel: config.partenairesTitre }} />
    ),
    faq: <SectionFAQ {...ctx} />,
    contact: <SectionContact {...ctx} vendeurId={vid} />,
  };
  const actives = config.sections.filter(s => s.actif).sort((a, b) => a.ordre - b.ordre);
  const pied = <Footer {...ctx} setPage={handlePage} liens={liens} vendeurId={vid} />;

  return (
    <Rotation.Provider value={{ anime: config.engrenagesAnimes, vitesse: config.engrenagesVitesse }}>
      <div ref={racine} className="fw-racine" style={{ background: config.couleurFond, overflowX: 'clip', fontFamily: TITRE }}>
        <style>{styles(config)}</style>
        {!isPreview && <style>{DEFILEMENT(config)}</style>}
        <Nav {...ctx} page={page} setPage={handlePage} liens={liens} isPreview={isPreview} />
        {/* la barre est fixe sur le vrai site : on lui laisse sa place */}
        <div style={{ paddingTop: isPreview ? 0 : 68 }}>
          {page === 'accueil' && actives.map(s => <div key={s.id}>{sections[s.id]}</div>)}
          {page === 'modules-page' && <>{sections.modules}{sections.horaires}</>}
          {page === 'formateurs-page' && sections.formateurs}
          {page === 'tarifs-page' && <>{sections.formules}{abonnements}</>}
          {page === 'contact-page' && sections.contact}
          {pied}
        </div>
      </div>
    </Rotation.Provider>
  );
}