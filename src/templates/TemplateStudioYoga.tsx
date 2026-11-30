// src/templates/TemplateStudioYoga.tsx
// e-Vend Studio — Template Studio Yoga & Pilates (cours-yoga)
// Style : fond crème #faf9f6 / terracotta #c17f5a + vert sauge #6b8f71 — Typo : Cormorant Garamond + Nunito Sans
// Effets : vague respirante, silhouettes de poses, particules, lotus qui s'ouvre, minuteur 4-7-8, sections ON/OFF + réordonnables.
// Contenu enregistré dans config.yoga du site (les anciens réglages « à plat » sont encore lus).
// Add-ons : Réservation, Abonnement, Contact → messagerie, Infolettre, Pub sponsor, « Cacher Propulsé par ».
// En démo seulement : aperçu de l'add-on Abonnement avec les formules d'exemple.

import React, { useState, useEffect, useRef } from 'react';
import AddonContactVitrine, { ChampFormulaire } from '../addons/contact/AddonContactVitrine';
import AddonPubSponsor from '../addons/pub-sponsor/AddonPubSponsor';
import AddonsReservationVitrine, { PropsReservationVitrine } from '../addons/vitrine/AddonsReservationVitrine';
import BoutiqueInfolettre from '../components/BoutiqueInfolettre';
import { completer, lienWeb, texteSur, useCacherBadge, useLargeur, voile } from './communVitrine';

// ─── TYPES ────────────────────────────────────────────────────────────────────

export interface SectionConfig {
  id: string;
  actif: boolean;
  ordre: number;
  label: string;
}

export interface CoursYoga {
  titre: string;
  description: string;
  photo: string;
  style: string; // Hatha, Vinyasa, Pilates, Yin, etc.
  niveau: 'Tous niveaux' | 'Débutant' | 'Intermédiaire' | 'Avancé';
  duree: string;
  prix: string;
  horaires: string[];
  bienfaits: string[];
}

export interface ProfesseurYoga {
  nom: string;
  titre: string;
  specialite: string;
  bio: string;
  photo: string;
  certifications: string[];
  annees: number;
  citation: string;
}

export interface AvisYoga {
  texte: string;
  auteur: string;
  cours: string;
  photo: string;
  note: number;
  depuis: string;
}

export interface FormulaireAbonnement {
  nom: string;
  prix: string;
  periode: string;
  description: string;
  inclus: string[];
  populaire?: boolean;
  couleur?: string;
}

export interface ValeurStudio { icone: string; titre: string; texte: string; }

export interface ConfigStudioYoga {
  // Identité
  nomStudio: string;
  tagline: string;
  sousTagline: string;
  descriptionHero: string;
  descriptionAPropos: string;
  citationPhilosophie: string;
  auteurCitation: string;

  // Couleurs
  couleurFond: string;       // #faf9f6
  couleurTerre: string;      // #c17f5a terracotta
  couleurSauge: string;      // #6b8f71 vert sauge
  couleurCreme: string;      // #f0ebe0 crème foncé
  couleurTexte: string;      // #2d2926
  couleurFondSombre: string; // #1c1f1a nuit
  couleurPied: string;

  // Photos
  photoHero: string;
  photoAPropos1: string;
  photoAPropos2: string;
  photoAtmosphere: string;
  photoProfesseurs: string;

  // Stats
  stats: { valeur: string; label: string; icone: string }[];

  // Cours
  cours: CoursYoga[];

  // Professeurs
  professeurs: ProfesseurYoga[];

  // Avis
  avis: AvisYoga[];

  // Abonnements
  abonnements: FormulaireAbonnement[];

  // Horaires studio
  horairesStudio: { jour: string; horaires: string[] }[];

  // FAQ
  faq: { question: string; reponse: string }[];

  // Contact
  adresse: string;
  ville: string;
  telephone: string;
  email: string;
  reseaux: { instagram?: string; facebook?: string; youtube?: string };

  // Sections
  sections: SectionConfig[];
  // Les 4 valeurs de « Notre espace »
  valeurs: ValeurStudio[];

  // Textes des sections
  etiquette: string;
  bienvenueTexte: string;
  boutonCoursTexte: string;
  boutonEssaiTexte: string;
  respirationSurtitre: string;
  respirationTitre: string;
  respirationTexte: string;
  coursSurtitre: string;
  coursTitre: string;
  coursAccent: string;
  tousCoursTexte: string;
  reserverTexte: string;
  boutonHistoireTexte: string;
  espaceSurtitre: string;
  espaceTitre: string;
  espaceAccent: string;
  boutonVisiterTexte: string;
  profsSurtitre: string;
  profsTitre: string;
  profsAccent: string;
  avisSurtitre: string;
  avisTitre: string;
  avisAccent: string;
  abosSurtitre: string;
  abosTitre: string;
  abosAccent: string;
  abosFin: string;
  populaireTexte: string;
  formuleMot: string;
  commencerTexte: string;
  selectionnerTexte: string;
  horairesSurtitre: string;
  horairesTitre: string;
  horairesAccent: string;
  reposTexte: string;
  faqSurtitre: string;
  faqTitre: string;
  faqAccent: string;
  contactSurtitre: string;
  contactTitre: string;
  contactAccent: string;
  formulaireTitre: string;
  messageExemple: string;
  formulaireBouton: string;
  succesTitre: string;
  succesTexte: string;
  piedTexte: string;
  vendeurId?: number;
}

export const CONFIG_YOGA_DEFAUT: ConfigStudioYoga = {
  nomStudio: 'Studio Lumière',
  tagline: 'Respirez.',
  sousTagline: 'Transformez-vous.',
  descriptionHero: 'Un sanctuaire dédié au bien-être, au mouvement conscient et à la paix intérieure. Découvrez le yoga et le Pilates dans une atmosphère chaleureuse et bienveillante.',
  descriptionAPropos: 'Studio Lumière est né d\'une vision simple : créer un espace où chaque individu peut explorer son corps, calmer son esprit et retrouver son équilibre. Depuis 2018, nous guidons des centaines de personnes sur leur chemin de transformation.',
  citationPhilosophie: 'Le yoga n\'est pas une pratique de plus dans votre vie — c\'est la pratique qui transforme toute votre vie.',
  auteurCitation: 'Patanjali',

  couleurFond: '#faf9f6',
  couleurTerre: '#c17f5a',
  couleurSauge: '#6b8f71',
  couleurCreme: '#f0ebe0',
  couleurTexte: '#2d2926',
  couleurFondSombre: '#1c1f1a',
  couleurPied: '#111512',

  photoHero: 'https://images.pexels.com/photos/4056535/pexels-photo-4056535.jpeg?auto=compress&cs=tinysrgb&w=1600',
  photoAPropos1: 'https://images.pexels.com/photos/3822668/pexels-photo-3822668.jpeg?auto=compress&cs=tinysrgb&w=900',
  photoAPropos2: 'https://images.pexels.com/photos/4662438/pexels-photo-4662438.jpeg?auto=compress&cs=tinysrgb&w=900',
  photoAtmosphere: 'https://images.pexels.com/photos/4056723/pexels-photo-4056723.jpeg?auto=compress&cs=tinysrgb&w=1600',
  photoProfesseurs: 'https://images.pexels.com/photos/3822622/pexels-photo-3822622.jpeg?auto=compress&cs=tinysrgb&w=900',

  stats: [
    { valeur: '850+', label: 'Membres actifs',    icone: '🧘' },
    { valeur: '24',   label: 'Cours par semaine', icone: '📅' },
    { valeur: '6',    label: 'Professeurs certifiés', icone: '⭐' },
    { valeur: '98%',  label: 'Satisfaction',      icone: '❤️' },
  ],

  cours: [
    {
      titre: 'Hatha Yoga — L\'Éveil',
      description: 'Le fondement de toute pratique yoga. Postures statiques, alignement précis et respiration consciente pour un équilibre corps-esprit profond.',
      photo: 'https://images.pexels.com/photos/4056535/pexels-photo-4056535.jpeg?auto=compress&cs=tinysrgb&w=800',
      style: 'Hatha',
      niveau: 'Tous niveaux',
      duree: '75 min',
      prix: '22$',
      horaires: ['Lun 8h00', 'Mer 12h00', 'Sam 9h00'],
      bienfaits: ['Flexibilité', 'Concentration', 'Réduction du stress', 'Posture'],
    },
    {
      titre: 'Vinyasa Flow',
      description: 'Une danse fluide entre le souffle et le mouvement. Enchaînements dynamiques synchronisés avec la respiration pour un effet méditation en mouvement.',
      photo: 'https://images.pexels.com/photos/4662438/pexels-photo-4662438.jpeg?auto=compress&cs=tinysrgb&w=800',
      style: 'Vinyasa',
      niveau: 'Intermédiaire',
      duree: '60 min',
      prix: '24$',
      horaires: ['Mar 7h00', 'Jeu 18h30', 'Sam 10h30'],
      bienfaits: ['Cardio doux', 'Force', 'Fluidité', 'Énergie'],
    },
    {
      titre: 'Pilates Mat & Réforme',
      description: 'Renforcement profond du centre de gravité — le "core". Travail de précision sur la posture, la stabilité et la conscience corporelle.',
      photo: 'https://images.pexels.com/photos/3822668/pexels-photo-3822668.jpeg?auto=compress&cs=tinysrgb&w=800',
      style: 'Pilates',
      niveau: 'Tous niveaux',
      duree: '55 min',
      prix: '26$',
      horaires: ['Lun 17h30', 'Mer 9h00', 'Ven 12h00'],
      bienfaits: ['Gainage', 'Dos fort', 'Tonicité', 'Équilibre'],
    },
    {
      titre: 'Yin & Restauratif',
      description: 'Le yoga des fascias et du lâcher-prise. Poses tenues 3-5 minutes dans une douceur absolue pour libérer les tensions profondes et retrouver le calme.',
      photo: 'https://images.pexels.com/photos/4056723/pexels-photo-4056723.jpeg?auto=compress&cs=tinysrgb&w=800',
      style: 'Yin',
      niveau: 'Tous niveaux',
      duree: '90 min',
      prix: '22$',
      horaires: ['Mer 20h00', 'Dim 16h00'],
      bienfaits: ['Récupération', 'Souplesse', 'Sommeil', 'Sérénité'],
    },
  ],

  professeurs: [
    {
      nom: 'Sophie Beaumont',
      titre: 'Fondatrice & Professeure Senior',
      specialite: 'Hatha & Méditation',
      bio: 'Formée en Inde à l\'Ananda Ashram avec 15 ans de pratique, Sophie a co-fondé Studio Lumière pour partager la sagesse du yoga authentique. Ses cours sont réputés pour leur profondeur et leur bienveillance.',
      photo: 'https://images.pexels.com/photos/3822622/pexels-photo-3822622.jpeg?auto=compress&cs=tinysrgb&w=400',
      certifications: ['RYT-500 Yoga Alliance', 'Méditation MBSR', 'Yoga Thérapeutique'],
      annees: 15,
      citation: 'Chaque respiration est une opportunité de recommencer.',
    },
    {
      nom: 'Marc-Antoine Leblanc',
      titre: 'Professeur Vinyasa & Pilates',
      specialite: 'Vinyasa Flow & Core Work',
      bio: 'Ancien danseur de ballet reconverti en professeur de yoga, Marc-Antoine apporte une approche artistique unique au Vinyasa. Ses classes dynamiques sont parmi les plus demandées du studio.',
      photo: 'https://images.pexels.com/photos/4662438/pexels-photo-4662438.jpeg?auto=compress&cs=tinysrgb&w=400',
      certifications: ['RYT-300 Vinyasa', 'Pilates BASI', 'Fascia Yoga'],
      annees: 8,
      citation: 'Le mouvement est une prière du corps.',
    },
    {
      nom: 'Camille Fontaine',
      titre: 'Professeure Yin & Bien-être',
      specialite: 'Yin Yoga & Méditation Nidra',
      bio: 'Diplômée en kinésiologie et en yoga thérapeutique, Camille allie expertise corporelle et sensibilité intuitive. Ses séances de Yin laissent un état de paix rare.',
      photo: 'https://images.pexels.com/photos/3822668/pexels-photo-3822668.jpeg?auto=compress&cs=tinysrgb&w=400',
      certifications: ['RYT-200 Yin Yoga', 'Yoga Nidra', 'Kinésiologie'],
      annees: 6,
      citation: 'Dans le silence, on entend ce qui compte vraiment.',
    },
  ],

  avis: [
    { texte: 'J\'ai commencé le yoga pour le mal de dos et je suis restée pour la transformation totale. Sophie est une guide extraordinaire — bienveillante, précise et inspirante. Studio Lumière est devenu mon sanctuaire hebdomadaire.', auteur: 'Isabelle Tremblay', cours: 'Hatha Yoga', photo: 'https://images.pexels.com/photos/3763188/pexels-photo-3763188.jpeg?auto=compress&cs=tinysrgb&w=200', note: 5, depuis: 'Membre depuis 2 ans' },
    { texte: 'Les cours de Pilates de Marc-Antoine m\'ont transformé physiquement. Après 3 mois, j\'ai un gainage que je n\'aurais jamais cru possible. Et l\'ambiance est tellement douce et sans jugement!', auteur: 'Jean-François Roy', cours: 'Pilates Mat', photo: 'https://images.pexels.com/photos/5669619/pexels-photo-5669619.jpeg?auto=compress&cs=tinysrgb&w=200', note: 5, depuis: 'Membre depuis 8 mois' },
    { texte: 'Le Yin Yoga de Camille le dimanche soir est mon rituel le plus précieux. Je ressors chaque fois comme si j\'avais fait un reset complet. Impossible d\'imaginer ma semaine sans ça maintenant.', auteur: 'Audrey Lafleur', cours: 'Yin & Restauratif', photo: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=200', note: 5, depuis: 'Membre depuis 3 ans' },
    { texte: 'En tant que débutante absolue, j\'avais peur d\'être perdue. Dès le premier cours, j\'ai été guidée avec tellement de gentillesse. 6 mois plus tard, je pratique 4 fois par semaine!', auteur: 'Marie-Claude Gagnon', cours: 'Hatha Yoga', photo: 'https://images.pexels.com/photos/3822622/pexels-photo-3822622.jpeg?auto=compress&cs=tinysrgb&w=200', note: 5, depuis: 'Membre depuis 6 mois' },
  ],

  abonnements: [
    {
      nom: 'Découverte',
      prix: '29$',
      periode: '/ mois',
      description: 'Parfait pour commencer votre voyage. 4 cours par mois pour explorer à votre rythme.',
      inclus: ['4 cours au choix / mois', 'Accès application mobile', 'Tapis fourni en studio', 'Cours d\'introduction offert'],
      populaire: false,
    },
    {
      nom: 'Équilibre',
      prix: '89$',
      periode: '/ mois',
      description: 'Notre formule la plus populaire. Pratiquez autant que vous le souhaitez.',
      inclus: ['Cours illimités', 'Priorité réservation', 'Accès contenu vidéo', 'Atelier mensuel inclus', 'Réduction boutique 10%', '1 invité / mois'],
      populaire: true,
    },
    {
      nom: 'Lumière',
      prix: '149$',
      periode: '/ mois',
      description: 'L\'expérience complète pour une transformation profonde et durable.',
      inclus: ['Cours illimités + privés', 'Séance privée 1h / mois', 'Retraite annuelle incluse', 'Massage mensuel 30 min', 'Accès médithèque complet', 'Priorité absolue + invités illimités'],
      populaire: false,
    },
  ],

  horairesStudio: [
    { jour: 'Lundi',    horaires: ['7h00 Vinyasa', '8h00 Hatha', '12h00 Pilates', '17h30 Pilates', '19h00 Yin'] },
    { jour: 'Mardi',    horaires: ['7h00 Vinyasa', '10h00 Hatha débutant', '18h30 Hatha'] },
    { jour: 'Mercredi', horaires: ['9h00 Pilates', '12h00 Hatha', '18h00 Vinyasa', '20h00 Yin'] },
    { jour: 'Jeudi',    horaires: ['7h00 Hatha', '18h30 Vinyasa', '19h30 Méditation'] },
    { jour: 'Vendredi', horaires: ['8h00 Vinyasa', '12h00 Pilates', '17h00 Yin doux'] },
    { jour: 'Samedi',   horaires: ['9h00 Hatha', '10h30 Vinyasa', '12h00 Pilates', '14h00 Atelier'] },
    { jour: 'Dimanche', horaires: ['10h00 Hatha doux', '16h00 Yin & Restauratif'] },
  ],

  faq: [
    { question: 'Dois-je être flexible pour commencer le yoga?', reponse: 'Absolument pas! Le yoga est justement là pour développer votre flexibilité, pas le contraire. Nos professeurs adaptent chaque posture à votre corps d\'aujourd\'hui. Venez exactement comme vous êtes.' },
    { question: 'Quelle est la différence entre yoga et Pilates?', reponse: 'Le yoga est une pratique millénaire qui unit corps, souffle et esprit avec une dimension philosophique. Le Pilates est une méthode moderne (années 1920) centrée sur le renforcement du centre du corps ("core"). Les deux se complètent merveilleusement bien!' },
    { question: 'Que dois-je apporter à mon premier cours?', reponse: 'Juste vous-même et des vêtements confortables! Nous fournissons les tapis, les blocs et les sangles. Évitez de manger dans les 2h avant le cours. Arrivez 10 minutes en avance pour votre premier cours — nous adorons accueillir les nouveaux membres!' },
    { question: 'Puis-je essayer avant de m\'abonner?', reponse: 'Oui! Nous offrons un cours d\'essai gratuit pour que vous puissiez ressentir l\'ambiance et trouver le cours qui vous convient. Beaucoup de nos membres fidèles ont commencé par cet essai.' },
    { question: 'Y a-t-il des cours adaptés aux blessures ou conditions particulières?', reponse: 'Oui! Notre programme de Yoga Thérapeutique est spécialement conçu pour les douleurs au dos, les blessures sportives et les conditions comme l\'arthrite. Contactez-nous pour une consultation gratuite de 15 minutes avec Sophie.' },
  ],

  adresse: '225 avenue Laurier Ouest',
  ville: 'Montréal, QC H2T 2N8',
  telephone: '(514) 555-0244',
  email: 'bonjour@studiolumiere.ca',
  reseaux: { instagram: '#', facebook: '#', youtube: '#' },

  sections: [
    { id: 'hero',        actif: true, ordre: 1,  label: 'Hero + Vague respirante'   },
    { id: 'respiration', actif: true, ordre: 2,  label: 'Minuteur de respiration'   },
    { id: 'stats',       actif: true, ordre: 3,  label: 'Chiffres clés'             },
    { id: 'cours',       actif: true, ordre: 4,  label: 'Nos cours'                 },
    { id: 'lotus',       actif: true, ordre: 5,  label: 'Lotus & Philosophie'       },
    { id: 'apropos',     actif: true, ordre: 6,  label: 'À propos du studio'        },
    { id: 'professeurs', actif: true, ordre: 7,  label: 'Nos professeurs'           },
    { id: 'avis',        actif: true, ordre: 8,  label: 'Témoignages'               },
    { id: 'abonnements', actif: true, ordre: 9,  label: 'Abonnements'               },
    { id: 'horaires',    actif: true, ordre: 10, label: 'Horaires du studio'        },
    { id: 'faq',         actif: true, ordre: 11, label: 'FAQ'                       },
    { id: 'contact',     actif: true, ordre: 12, label: 'Contact & Réservation'     },
  ],

  valeurs: [
    { icone: '🌿', titre: 'Authenticité',  texte: 'Pratiques fidèles aux traditions' },
    { icone: '🤍', titre: 'Bienveillance', texte: 'Espace sans jugement pour tous' },
    { icone: '🌅', titre: 'Équilibre',     texte: 'Corps, esprit et âme' },
    { icone: '🌸', titre: 'Communauté',    texte: 'Une famille qui vous soutient' },
  ],

  // Textes des sections
  etiquette: 'Studio de bien-être',
  bienvenueTexte: '☽  Bienvenue au',
  boutonCoursTexte: 'Découvrir nos cours',
  boutonEssaiTexte: 'Essai gratuit',
  respirationSurtitre: 'Technique 4-7-8',
  respirationTitre: 'Respiration guidée',
  respirationTexte: 'Une technique ancestrale pour calmer le système nerveux en 2 minutes',
  coursSurtitre: 'Nos Pratiques',
  coursTitre: 'Trouvez votre',
  coursAccent: 'pratique idéale',
  tousCoursTexte: 'Tous les cours →',
  reserverTexte: 'Réserver ce cours',
  boutonHistoireTexte: 'Notre histoire →',
  espaceSurtitre: 'Notre espace',
  espaceTitre: 'Un sanctuaire pour',
  espaceAccent: 'votre transformation',
  boutonVisiterTexte: 'Visiter le studio',
  profsSurtitre: 'Vos guides',
  profsTitre: 'Des professeurs',
  profsAccent: 'passionnés',
  avisSurtitre: 'Témoignages',
  avisTitre: 'Ce qu\'ils ont',
  avisAccent: 'ressenti',
  abosSurtitre: 'Abonnements',
  abosTitre: 'Votre',
  abosAccent: 'pratique',
  abosFin: 'au quotidien',
  populaireTexte: 'LE PLUS POPULAIRE ✦',
  formuleMot: 'Formule',
  commencerTexte: 'Commencer →',
  selectionnerTexte: 'Sélectionner →',
  horairesSurtitre: 'Planning',
  horairesTitre: 'Horaires du',
  horairesAccent: 'studio',
  reposTexte: 'Journée de repos bien méritée ✦',
  faqSurtitre: 'Questions fréquentes',
  faqTitre: 'Vos',
  faqAccent: 'questions',
  contactSurtitre: 'Nous rejoindre',
  contactTitre: 'Commencez votre',
  contactAccent: 'voyage',
  formulaireTitre: 'Réserver ou nous contacter',
  messageExemple: 'Parlez-nous de votre pratique, vos objectifs, vos questions...',
  formulaireBouton: '🧘 Envoyer & Commencer mon voyage',
  succesTitre: 'Message envoyé ✦',
  succesTexte: 'À très bientôt sur le tapis!',
  piedTexte: 'Namaste ✦',
};

// ─── LECTURE DES RÉGLAGES ─────────────────────────────────────────────────────

const chaine = (v: any, def = '') => (typeof v === 'string' ? v : def);
const objets = (l: any[]) => l.filter(x => x && typeof x === 'object');
const chaines = (l: any): string[] => (Array.isArray(l) ? l.filter(x => typeof x === 'string') : []);
export const NIVEAUX: CoursYoga['niveau'][] = ['Tous niveaux', 'Débutant', 'Intermédiaire', 'Avancé'];

export function completerYoga(c: any): ConfigStudioYoga {
  const r = completer(CONFIG_YOGA_DEFAUT, c);
  const connues = CONFIG_YOGA_DEFAUT.sections;
  const gardees = objets(r.sections).filter(s => connues.some(k => k.id === s.id));
  const sections = [
    ...gardees.map((s: any) => ({ id: s.id, actif: s.actif !== false, ordre: Number(s.ordre) || 0, label: connues.find(k => k.id === s.id)!.label })),
    ...connues.filter(k => !gardees.some((s: any) => s.id === k.id)),
  ];
  const jours = objets(r.horairesStudio);
  return {
    ...r,
    sections,
    stats: objets(r.stats).map(s => ({ valeur: chaine(s.valeur), label: chaine(s.label), icone: chaine(s.icone) })),
    cours: objets(r.cours).map(x => ({
      titre: chaine(x.titre), description: chaine(x.description), photo: chaine(x.photo), style: chaine(x.style),
      niveau: NIVEAUX.includes(x.niveau) ? x.niveau : 'Tous niveaux', duree: chaine(x.duree), prix: chaine(x.prix),
      horaires: chaines(x.horaires), bienfaits: chaines(x.bienfaits),
    })),
    professeurs: objets(r.professeurs).map(p => ({
      nom: chaine(p.nom), titre: chaine(p.titre), specialite: chaine(p.specialite), bio: chaine(p.bio), photo: chaine(p.photo),
      certifications: chaines(p.certifications), annees: Math.max(0, Math.round(Number(p.annees) || 0)), citation: chaine(p.citation),
    })),
    avis: objets(r.avis).map(a => ({ texte: chaine(a.texte), auteur: chaine(a.auteur), cours: chaine(a.cours), photo: chaine(a.photo), note: Math.max(1, Math.min(5, Math.round(Number(a.note) || 5))), depuis: chaine(a.depuis) })),
    abonnements: objets(r.abonnements).map(a => ({ nom: chaine(a.nom), prix: chaine(a.prix), periode: chaine(a.periode), description: chaine(a.description), inclus: chaines(a.inclus), populaire: a.populaire === true })),
    // toujours les 7 jours, dans l'ordre
    horairesStudio: CONFIG_YOGA_DEFAUT.horairesStudio.map(d => {
      const h: any = jours.find((x: any) => x.jour === d.jour);
      return h ? { jour: d.jour, horaires: chaines(h.horaires) } : d;
    }),
    faq: objets(r.faq).map(f => ({ question: chaine(f.question), reponse: chaine(f.reponse) })),
    valeurs: objets(r.valeurs).map(v => ({ icone: chaine(v.icone), titre: chaine(v.titre), texte: chaine(v.texte) })),
  };
}

// config.yoga, sinon les anciens réglages enregistrés directement à la racine
export function lireConfigYoga(config: any) {
  if (config?.yoga) return config.yoga;
  return typeof config?.nomStudio === 'string' ? config : undefined;
}

// ─── HELPERS ──────────────────────────────────────────────────────────────────

const CORMORANT = "'Cormorant Garamond', Georgia, serif";
const NUNITO = "'Nunito Sans', system-ui, sans-serif";
const DANCING = "'Dancing Script', cursive";
const encre = (fond: string) => (texteSur(fond) === '#fff' ? '#ffffff' : '#111111');
const fondImage = (url: string) => (url ? `url("${url.replace(/["\\\n\r]/g, encodeURIComponent)}")` : undefined);
const cacherSiCassee = (e: React.SyntheticEvent<HTMLImageElement>) => { e.currentTarget.style.visibility = 'hidden'; };

// Le fond clair doit rester pâle (le texte du template est foncé)
const estClaire = (hex: string) => /^#[0-9a-fA-F]{6}$/.test(hex)
  && (parseInt(hex.slice(1, 3), 16) * 299 + parseInt(hex.slice(3, 5), 16) * 587 + parseInt(hex.slice(5, 7), 16) * 114) / 1000 > 150;

function useScrollReveal(racine: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const el = racine.current;
    if (!el) return;
    const caches = Array.from(el.querySelectorAll('.vyo-rev:not(.vyo-vu)'));
    if (typeof IntersectionObserver === 'undefined') { caches.forEach(x => x.classList.add('vyo-vu')); return; }
    const obs = new IntersectionObserver(
      entrees => entrees.forEach(e => { if (e.isIntersecting) { e.target.classList.add('vyo-vu'); obs.unobserve(e.target); } }),
      { threshold: 0.05 }
    );
    caches.forEach(x => obs.observe(x));
    return () => obs.disconnect();
  });
}

// ─── VAGUE RESPIRANTE SVG ─────────────────────────────────────────────────────

function VagueRespirante({ couleur, opacity = 0.5, vitesse = 4 }: { couleur: string; opacity?: number; vitesse?: number }) {
  return (
    <svg viewBox="0 0 1440 120" xmlns="http://www.w3.org/2000/svg"
      style={{ width: '100%', display: 'block' }}>
      <path
        d="M0,60 C240,20 480,100 720,60 C960,20 1200,100 1440,60"
        fill="none" stroke={couleur} strokeWidth="2.5" opacity={opacity}
        style={{ animation: `vyo-vague ${vitesse}s ease-in-out infinite` }}
      />
      <path
        d="M0,60 C240,100 480,20 720,60 C960,100 1200,20 1440,60"
        fill="none" stroke={couleur} strokeWidth="1.5" opacity={opacity * 0.5}
        style={{ animation: `vyo-vague ${vitesse * 1.3}s ease-in-out infinite reverse` }}
      />
    </svg>
  );
}

// ─── PARTICULES FLOTTANTES ────────────────────────────────────────────────────

function Particules({ couleur1, couleur2 }: { couleur1: string; couleur2: string }) {
  const particules = Array.from({ length: 18 }, (_, i) => ({
    x: 5 + (i * 5.5) % 90,
    y: 5 + (i * 7.3) % 90,
    r: 3 + (i % 4) * 2,
    delay: i * 0.4,
    duree: 4 + (i % 3) * 2,
    couleur: i % 2 === 0 ? couleur1 : couleur2,
  }));

  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden' }}>
      {particules.map((p, i) => (
        <div key={i} style={{
          position: 'absolute',
          left: `${p.x}%`, top: `${p.y}%`,
          width: p.r * 2, height: p.r * 2,
          borderRadius: '50%',
          background: p.couleur,
          opacity: 0.4,
          animation: `vyo-particule ${p.duree}s ${p.delay}s ease-in-out infinite`,
        }} />
      ))}
    </div>
  );
}

// ─── SILHOUETTES POSES YOGA ───────────────────────────────────────────────────

function SilhouettesPoses({ couleur }: { couleur: string }) {
  const poses = [
    // Pose de l'arbre (Vrksasana)
    <svg key="arbre" viewBox="0 0 120 200" width="120" height="200" fill={couleur} opacity={0.7}>
      <circle cx="60" cy="22" r="14" /> {/* tête */}
      <rect x="54" y="38" width="12" height="50" rx="6" /> {/* corps */}
      <path d="M66 55 Q90 45 95 65 Q88 70 72 65" /> {/* bras droit */}
      <path d="M54 55 Q30 45 25 65 Q32 70 48 65" /> {/* bras gauche */}
      <rect x="54" y="88" width="10" height="55" rx="5" /> {/* jambe gauche (en bas) */}
      <path d="M62 105 Q85 95 90 115 Q80 118 62 112" /> {/* jambe droite levée */}
    </svg>,
    // Guerrier II (Virabhadrasana)
    <svg key="guerrier" viewBox="0 0 180 200" width="180" height="200" fill={couleur} opacity={0.7}>
      <circle cx="90" cy="22" r="14" />
      <rect x="82" y="38" width="14" height="45" rx="6" />
      <rect x="10" y="68" width="80" height="10" rx="5" /> {/* bras gauche */}
      <rect x="96" y="68" width="74" height="10" rx="5" /> {/* bras droit */}
      <path d="M82 83 L55 180 Q50 182 48 178 L72 85" /> {/* jambe gauche */}
      <path d="M96 83 L120 180 Q125 182 127 178 L104 85" /> {/* jambe droite */}
    </svg>,
    // Lotus (Padmasana)
    <svg key="lotus" viewBox="0 0 160 180" width="160" height="180" fill={couleur} opacity={0.7}>
      <circle cx="80" cy="22" r="14" />
      <rect x="72" y="38" width="14" height="42" rx="6" />
      <ellipse cx="80" cy="130" rx="60" ry="25" /> {/* corps en lotus */}
      <path d="M80 80 Q50 60 30 75 Q35 90 55 85" /> {/* bras gauche */}
      <path d="M80 80 Q110 60 130 75 Q125 90 105 85" /> {/* bras droit */}
    </svg>,
    // Chien tête en bas (Adho Mukha)
    <svg key="chien" viewBox="0 0 200 180" width="200" height="180" fill={couleur} opacity={0.7}>
      <circle cx="30" cy="50" r="14" />
      <path d="M40 55 Q80 20 140 20 L145 32 Q85 32 52 65Z" /> {/* corps */}
      <rect x="140" y="20" width="12" height="60" rx="6" transform="rotate(15 146 20)" /> {/* jambe droite */}
      <rect x="122" y="22" width="12" height="60" rx="6" transform="rotate(10 128 22)" /> {/* jambe gauche */}
      <rect x="18" y="60" width="11" height="55" rx="5" transform="rotate(-20 23 60)" /> {/* bras gauche */}
      <rect x="36" y="58" width="11" height="50" rx="5" transform="rotate(-15 41 58)" /> {/* bras droit */}
    </svg>,
  ];

  const [poseCourante, setPoseCourante] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setPoseCourante(p => (p + 1) % poses.length), 3500);
    return () => clearInterval(id);
  }, []);

  return (
    <div style={{ position: 'relative', width: 220, height: 220, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      {poses.map((pose, i) => (
        <div key={i} style={{
          position: 'absolute',
          opacity: i === poseCourante ? 1 : 0,
          transform: i === poseCourante ? 'scale(1)' : 'scale(0.9)',
          transition: 'opacity 1s ease, transform 1s ease',
          filter: `drop-shadow(0 0 16px ${voile(couleur, '50')})`,
        }}>
          {pose}
        </div>
      ))}
    </div>
  );
}

// ─── LOTUS SVG ANIMÉ ─────────────────────────────────────────────────────────

function LotusAnime({ couleur, taille = 180, vis }: { couleur: string; taille?: number; vis: boolean }) {
  const petales = 8;
  return (
    <svg width={taille} height={taille} viewBox="-100 -100 200 200"
      style={{ animation: vis ? `vyo-lueur 3s ease-in-out infinite` : 'none', overflow: 'visible' }}>
      {Array.from({ length: petales }, (_, i) => {
        const angle = (i / petales) * 360;
        const delai = vis ? i * 0.15 : 0;
        return (
          <ellipse
            key={i}
            cx="0" cy="-45"
            rx="16" ry="38"
            fill={voile(couleur, i % 2 === 0 ? 'cc' : '88')}
            stroke={couleur} strokeWidth="0.5"
            style={{
              transformOrigin: '0 0',
              transform: `rotate(${angle}deg)`,
              transformBox: 'fill-box',
              animation: vis ? `vyo-petale .8s ${delai}s cubic-bezier(.34,1.56,.64,1) both` : 'none',
              ['--r' as any]: `${angle}deg`,
            }}
          />
        );
      })}
      {/* Centre */}
      <circle cx="0" cy="0" r="18" fill={couleur} opacity="0.9" />
      <circle cx="0" cy="0" r="10" fill="#fff" opacity="0.6" />
      <circle cx="0" cy="0" r="4"  fill={couleur} />
    </svg>
  );
}

// ─── LOTUS QUI S'OUVRE QUAND IL ARRIVE À L'ÉCRAN ──────────────────────────────

function LotusAuDefilement({ couleur, taille }: { couleur: string; taille: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [vis, setVis] = useState(false);
  useEffect(() => {
    if (!ref.current || typeof IntersectionObserver === 'undefined') { setVis(true); return; }
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVis(true); obs.disconnect(); } }, { threshold: 0.15 });
    obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);
  return <div ref={ref}><LotusAnime couleur={couleur} taille={taille} vis={vis} /></div>;
}

// ─── MINUTEUR DE RESPIRATION 4-7-8 ────────────────────────────────────────────

const PHASES = [
  { label: 'Inspirez', duree: 4, instruction: 'Inspirez par le nez...' },
  { label: 'Retenez',  duree: 7, instruction: 'Retenez doucement...' },
  { label: 'Expirez',  duree: 8, instruction: 'Expirez lentement...' },
];

function MinuteurRespiration({ couleurTerre, couleurSauge, surtitre, titre, texte }: { couleurTerre: string; couleurSauge: string; surtitre: string; titre: string; texte: string }) {
  const couleurs = [couleurSauge, couleurTerre, '#8b7355'];
  const [actif, setActif] = useState(false);
  const [etat, setEtat] = useState({ phase: 0, compteur: PHASES[0].duree, cycle: 0, commence: false });

  useEffect(() => {
    if (!actif) return;
    const id = window.setInterval(() => setEtat(e => {
      if (e.compteur > 1) return { ...e, compteur: e.compteur - 1 };
      const phase = (e.phase + 1) % PHASES.length;
      return { ...e, phase, compteur: PHASES[phase].duree, cycle: e.cycle + (phase === 0 ? 1 : 0) };
    }), 1000);
    return () => window.clearInterval(id);
  }, [actif]);

  const { phase, compteur, cycle, commence } = etat;
  const basculer = () => { setActif(a => !a); setEtat(e => ({ ...e, commence: true })); };
  const circonference = 2 * Math.PI * 54;
  const decalage = circonference * (compteur / PHASES[phase].duree);

  return (
    <div style={{ textAlign: 'center', padding: '48px 0' }}>
      <p style={{ fontFamily: CORMORANT, fontSize: 11, fontWeight: 600, color: couleurTerre, letterSpacing: '0.3em', textTransform: 'uppercase', marginBottom: 12 }}>{surtitre}</p>
      <h2 style={{ fontFamily: CORMORANT, fontSize: 28, fontWeight: 600, color: '#fff', marginBottom: 4 }}>{titre}</h2>
      <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.5)', marginBottom: 36 }}>{texte}</p>

      <div style={{ position: 'relative', width: 160, height: 160, margin: '0 auto 28px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {actif && (
          <div key={phase} style={{ position: 'absolute', inset: -20, borderRadius: '50%', background: `radial-gradient(circle, ${voile(couleurs[phase], '25')}, transparent)`, animation: `vyo-souffle ${PHASES[phase].duree}s ease-in-out` }} />
        )}
        <svg width="160" height="160" aria-hidden="true" style={{ position: 'absolute', top: 0, left: 0, transform: 'rotate(-90deg)' }}>
          <circle cx="80" cy="80" r="54" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="6" />
          <circle cx="80" cy="80" r="54" fill="none" stroke={couleurs[phase]} strokeWidth="6" strokeDasharray={circonference}
            strokeDashoffset={commence ? decalage : circonference} strokeLinecap="round" style={{ transition: 'stroke-dashoffset 1s linear, stroke .5s ease' }} />
        </svg>
        <div style={{ position: 'absolute', textAlign: 'center' }}>
          <p style={{ fontFamily: CORMORANT, fontSize: 40, fontWeight: 600, color: '#fff', lineHeight: 1 }}>{compteur}</p>
          <p style={{ fontSize: 11, color: couleurs[phase], fontWeight: 700, letterSpacing: '0.1em' }}>{commence ? PHASES[phase].label : 'PRÊT'}</p>
        </div>
      </div>

      <p style={{ fontFamily: CORMORANT, fontStyle: 'italic', fontSize: 18, color: 'rgba(255,255,255,0.7)', minHeight: 28, marginBottom: 24 }}>
        {commence ? PHASES[phase].instruction : 'Cliquez pour commencer...'}
      </p>
      {cycle > 0 && <p style={{ fontSize: 12, color: couleurTerre, marginBottom: 16 }}>✓ {cycle} cycle{cycle > 1 ? 's' : ''} complété{cycle > 1 ? 's' : ''}</p>}

      <button type="button" className="vyo-btn" onClick={basculer} style={{ minWidth: 160 }}>
        {actif ? '⏸ Pause' : commence ? '▶ Reprendre' : '▶ Commencer'}
      </button>

      <div style={{ display: 'flex', justifyContent: 'center', gap: 20, marginTop: 28 }}>
        {PHASES.map((p, i) => (
          <div key={i} style={{ textAlign: 'center', opacity: !actif || i === phase ? 1 : 0.35, transition: 'opacity .4s' }}>
            <div style={{ width: 32, height: 32, borderRadius: '50%', background: couleurs[i], margin: '0 auto 6px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ fontFamily: CORMORANT, fontSize: 14, fontWeight: 700, color: '#fff' }}>{p.duree}</span>
            </div>
            <p style={{ fontSize: 10, color: 'rgba(255,255,255,0.6)', letterSpacing: '0.05em' }}>{p.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── DÉMO : APERÇU DE L'ADD-ON ABONNEMENT ─────────────────────────────────────
// Montre les formules d'exemple comme l'add-on les afficherait. Rien n'est envoyé ni payé.

function ApercuAbonnements({ formules, couleur, accent, fond, texte }: { formules: FormulaireAbonnement[]; couleur: string; accent: string; fond: string; texte: string }) {
  const [avise, setAvise] = useState(false);
  return (
    <section style={{ background: fond, color: texte, padding: 'clamp(56px,8vw,100px) clamp(16px,4vw,48px)' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <p style={{ display: 'inline-block', fontSize: 12, fontWeight: 700, border: `1.5px dashed ${accent}`, borderRadius: 20, padding: '6px 16px', marginBottom: 20 }}>Aperçu : add-on Abonnement activé</p>
          <p style={{ fontSize: 11, fontWeight: 600, color: couleur, letterSpacing: '0.25em', textTransform: 'uppercase', marginBottom: 12 }}>Forfaits</p>
          <h2 style={{ fontFamily: CORMORANT, fontSize: 'clamp(32px,4.5vw,56px)', fontWeight: 600, lineHeight: 1.1 }}>Nos <em style={{ fontStyle: 'italic', color: couleur }}>abonnements</em></h2>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(260px, 100%), 320px))', justifyContent: 'center', alignItems: 'stretch', gap: 24 }}>
          {formules.map((f, i) => (
            <div key={i} style={{ position: 'relative', background: '#fff', color: '#2d2926', border: `${f.populaire ? 2 : 1}px solid ${f.populaire ? couleur : 'rgba(0,0,0,.1)'}`, borderRadius: 18, boxShadow: f.populaire ? `0 12px 40px ${voile(couleur, '33')}` : 'none', display: 'flex', flexDirection: 'column', textAlign: 'center', overflow: 'hidden' }}>
              {f.populaire && <span style={{ position: 'absolute', top: 14, right: 14, background: couleur, color: encre(couleur), fontSize: 11, fontWeight: 700, padding: '4px 12px', borderRadius: 20 }}>Populaire</span>}
              <div style={{ padding: `${f.populaire ? 52 : 32}px 24px 24px`, background: voile(couleur, '14'), borderBottom: '1px solid rgba(0,0,0,.08)' }}>
                <p style={{ fontFamily: CORMORANT, fontSize: 24, fontWeight: 700 }}>{f.nom}</p>
                <p style={{ fontSize: 13, color: 'rgba(0,0,0,.55)', marginTop: 8, lineHeight: 1.5 }}>{f.description}</p>
                <p style={{ marginTop: 20 }}><span style={{ fontSize: 36, fontWeight: 800 }}>{f.prix}</span><span style={{ fontSize: 13, color: 'rgba(0,0,0,.55)' }}> {f.periode}</span></p>
              </div>
              <div style={{ padding: '22px 24px 24px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                <ul style={{ listStyle: 'none', marginBottom: 22, textAlign: 'left' }}>
                  {f.inclus.map((x, j) => (
                    <li key={j} style={{ display: 'flex', gap: 10, marginBottom: 10, fontSize: 13, lineHeight: 1.5 }}>
                      <span aria-hidden="true" style={{ color: couleur, fontWeight: 800 }}>✓</span><span>{x}</span>
                    </li>
                  ))}
                </ul>
                <button type="button" onClick={() => setAvise(true)} style={{ marginTop: 'auto', width: '100%', padding: '13px 16px', borderRadius: 12, border: 'none', background: couleur, color: encre(couleur), fontFamily: NUNITO, fontSize: 14, fontWeight: 700, cursor: 'pointer' }}>S'abonner</button>
              </div>
            </div>
          ))}
        </div>
        <p role="status" style={{ textAlign: 'center', fontSize: 13, marginTop: 20, minHeight: 20, opacity: 0.75 }}>{avise ? 'Ceci est un aperçu : aucun abonnement n’est créé et rien n’est payé.' : ''}</p>
      </div>
    </section>
  );
}

// ─── CARTE PROFESSEUR ─────────────────────────────────────────────────────────

function CarteProfesseur({ prof, ct, cs, sombre, texte }: { prof: ProfesseurYoga; ct: string; cs: string; sombre: string; texte: string }) {
  const [ouvert, setOuvert] = useState(false);
  return (
    <div style={{ background: '#fff', color: texte, overflow: 'hidden', transition: 'transform .4s,box-shadow .4s', boxShadow: ouvert ? `0 24px 60px ${voile(ct, '20')}` : 'none', transform: ouvert ? 'translateY(-6px)' : 'none' }}>
      <div onClick={() => setOuvert(v => !v)} style={{ height: 320, overflow: 'hidden', position: 'relative', cursor: 'pointer', background: voile(ct, '14') }}>
        {prof.photo && <img className="vyo-zoom" src={prof.photo} alt={prof.nom} loading="lazy" onError={cacherSiCassee} style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(.85)' }} />}
        <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(to top, ${voile(sombre, 'cc')}, transparent 50%)`, pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: 20, left: 20, right: 20 }}>
          <p style={{ fontFamily: CORMORANT, fontSize: 20, fontWeight: 600, color: '#fff', marginBottom: 4 }}>{prof.nom}</p>
          <p style={{ fontFamily: DANCING, fontSize: 14, color: ct }}>{prof.specialite}</p>
        </div>
      </div>
      <div style={{ padding: '20px 24px' }}>
        <p style={{ fontSize: 11, fontWeight: 700, color: ct, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 8 }}>{prof.titre}</p>
        <p style={{ fontSize: 13, color: 'rgba(0,0,0,.55)', lineHeight: 1.7, marginBottom: 16 }}>{prof.bio}</p>
        <div style={{ maxHeight: ouvert ? 400 : 0, overflow: 'hidden', transition: 'max-height .4s ease' }}>
          {prof.citation && (
            <blockquote style={{ borderLeft: `3px solid ${ct}`, paddingLeft: 16, marginBottom: 14 }}>
              <p style={{ fontFamily: DANCING, fontSize: 16, color: ct, lineHeight: 1.5 }}>"{prof.citation}"</p>
            </blockquote>
          )}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {prof.certifications.map((x, j) => <span key={j} style={{ fontSize: 10, padding: '3px 10px', background: voile(cs, '20'), border: `1px solid ${voile(cs, '40')}`, borderRadius: 20, fontWeight: 700 }}>✓ {x}</span>)}
          </div>
        </div>
        <button type="button" aria-expanded={ouvert} onClick={() => setOuvert(v => !v)} style={{ marginTop: 12, background: 'none', border: 'none', color: ct, fontSize: 11, fontFamily: NUNITO, fontWeight: 700, cursor: 'pointer', textAlign: 'left', padding: '6px 0' }}>
          {ouvert ? '↑ Masquer' : `${prof.annees} ans d'expérience — En savoir plus ↓`}
        </button>
      </div>
    </div>
  );
}

// ─── COMPOSANT PRINCIPAL ──────────────────────────────────────────────────────

type Vue = 'accueil' | 'cours' | 'professeurs' | 'horaires' | 'contact';

export interface TemplateStudioYogaProps extends PropsReservationVitrine {
  config?: any;
  vendeurId?: number | string;
  pubActive?: boolean;
  isPreview?: boolean;
  demo?: boolean;
}

export default function TemplateStudioYoga({ config: configProp, vendeurId, pubActive, isPreview, demo, siteId, reservationActive, abonnementActif }: TemplateStudioYogaProps) {
  const base = completerYoga(configProp);
  const config: ConfigStudioYoga = estClaire(base.couleurFond) ? base : {
    ...base, couleurFond: CONFIG_YOGA_DEFAUT.couleurFond, couleurCreme: CONFIG_YOGA_DEFAUT.couleurCreme, couleurTexte: CONFIG_YOGA_DEFAUT.couleurTexte,
  };
  const vid = Number(vendeurId || 0);
  const ct = config.couleurTerre;
  const cs = config.couleurSauge;
  const cf = config.couleurFond;
  const creme = config.couleurCreme;
  const txt = config.couleurTexte;
  const sombre = config.couleurFondSombre;
  const surSombre = encre(sombre);

  const [vue, setVue] = useState<Vue>('accueil');
  const [menuOuvert, setMenuOuvert] = useState(false);
  const [filtre, setFiltre] = useState('Tous');
  const [jourActif, setJourActif] = useState(0);
  const [questionOuverte, setQuestionOuverte] = useState<number | null>(null);
  const [choixForm, setChoixForm] = useState({ cours: '', formule: '' });
  const { racine, largeur } = useLargeur();
  const isMobile = largeur < 900;
  const petit = largeur < 600;
  const cacherBadge = useCacherBadge(vid);
  useScrollReveal(racine);

  const avecResa = !!reservationActive && !!siteId;
  const avecAbo = !!abonnementActif && !!siteId;
  const avecCours = config.cours.length > 0;
  const avecProfs = config.professeurs.length > 0;
  const active = (id: string) => config.sections.some(s => s.id === id && s.actif);

  const aller = (v: Vue) => {
    setMenuOuvert(false); setVue(v);
    if (isPreview) racine.current?.scrollIntoView({ block: 'start' });
    else window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const defiler = (id: string) => setTimeout(() => racine.current?.querySelector(`#${id}`)?.scrollIntoView({ behavior: 'smooth' }), 60);
  const versAccueil = (id: string) => { setMenuOuvert(false); setVue('accueil'); defiler(id); };
  const versContact = (choix: { cours?: string; formule?: string } = {}) => {
    setChoixForm({ cours: choix.cours || '', formule: choix.formule || '' });
    if (vue === 'accueil' && active('contact')) versAccueil('vyo-contact');
    else if (vue === 'contact') defiler('vyo-contact');
    else aller('contact');
  };
  const nomCours = (c: CoursYoga) => (c.prix ? `${c.titre} — ${c.prix}` : c.titre);
  const reserverCours = (c: CoursYoga) => (avecResa ? versAccueil('vyo-reserver') : versContact({ cours: nomCours(c) }));

  const liens: { nom: string; ici: boolean; clic: () => void }[] = [
    { nom: 'Accueil', ici: vue === 'accueil', clic: () => aller('accueil') },
    ...(avecCours ? [{ nom: 'Cours', ici: vue === 'cours', clic: () => aller('cours') }] : []),
    ...(avecProfs ? [{ nom: 'Professeurs', ici: vue === 'professeurs', clic: () => aller('professeurs') }] : []),
    { nom: 'Horaires', ici: vue === 'horaires', clic: () => aller('horaires') },
    { nom: 'Contact', ici: vue === 'contact', clic: () => aller('contact') },
    ...(avecResa ? [{ nom: 'Réserver', ici: false, clic: () => versAccueil('vyo-reserver') }] : []),
    ...(avecAbo ? [{ nom: 'Abonnements', ici: false, clic: () => versAccueil('vyo-abonnements') }] : []),
  ];
  const avecMenu = largeur < 1100 + (avecResa ? 100 : 0) + (avecAbo ? 140 : 0);

  const dedans: React.CSSProperties = { maxWidth: 1320, margin: '0 auto' };
  const marge: React.CSSProperties = { padding: isMobile ? '60px 20px' : '100px 48px' };
  const taille = (min: number, part: number, max: number) => Math.round(Math.max(min, Math.min(max, largeur * part)));
  const surtitre: React.CSSProperties = { fontSize: 11, fontWeight: 700, color: ct, letterSpacing: '0.25em', textTransform: 'uppercase', marginBottom: 14 };
  const titre = (min: number, part: number, max: number, couleur = txt): React.CSSProperties => ({ fontFamily: CORMORANT, fontSize: taille(min, part, max), fontWeight: 500, color: couleur, letterSpacing: '-0.01em', lineHeight: 1.12 });
  const accent = (t: string) => <em style={{ fontStyle: 'italic', color: ct }}>{t}</em>;
  const entete = (s: string, a: string, b: string, couleur = txt, fin = '') => (
    <div style={{ textAlign: 'center', marginBottom: 56 }}>
      <p style={surtitre}>{s}</p>
      <h2 style={titre(32, 0.045, 60, couleur)}>{a} {accent(b)}{fin ? ` ${fin}` : ''}</h2>
    </div>
  );
  const themeAddon = { primary: ct, bg: cf, cardBg: '#ffffff', border: 'rgba(0,0,0,.1)', text: txt, textDim: 'rgba(0,0,0,.55)', fontTitre: CORMORANT, fontTexte: NUNITO };

  // ── Hero ──
  const motLong = Math.max(1, ...`${config.tagline} ${config.sousTagline}`.replace(/-/g, '- ').split(/\s+/).map(m => m.length));
  const place = isMobile ? largeur - 40 : Math.min(largeur, 1416) - 96 - 60 - 240;
  const grand = Math.max(32, Math.min(taille(56, 0.09, 120), Math.floor(place / (motLong * 0.5))));
  const hero = (
    <section style={{ background: sombre, color: '#fff', minHeight: isPreview ? 700 : 'calc(100vh - 68px)', position: 'relative', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
      <div style={{ position: 'absolute', inset: 0, backgroundImage: fondImage(config.photoHero), backgroundSize: 'cover', backgroundPosition: 'center', filter: 'brightness(0.28)' }} />
      <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(135deg, ${voile(sombre, 'f0')} 0%, ${voile(sombre, '80')} 50%, transparent 100%)` }} />
      <Particules couleur1={voile(ct, '60')} couleur2={voile(cs, '50')} />
      <div style={{ flex: 1, position: 'relative', display: 'flex', alignItems: 'center' }}>
        <div style={{ ...dedans, width: '100%', padding: isMobile ? '48px 20px' : '60px 48px', display: 'grid', gridTemplateColumns: isMobile ? 'minmax(0, 1fr)' : 'minmax(min-content, 1fr) minmax(0, 1fr)', gap: isMobile ? 40 : 60, alignItems: 'center' }}>
          <div style={{ minWidth: 0 }}>
            <p style={{ fontFamily: CORMORANT, fontStyle: 'italic', fontSize: 16, color: ct, letterSpacing: '0.1em', marginBottom: 20, animation: 'vyo-monte .8s ease both' }}>{config.bienvenueTexte} {config.nomStudio}</p>
            <h1 style={{ fontFamily: CORMORANT, fontSize: grand, fontWeight: 300, color: '#fff', lineHeight: 0.95, letterSpacing: '-0.01em', marginBottom: 20, animation: 'vyo-monte .9s .1s ease both' }}>
              {config.tagline}<br /><em style={{ fontStyle: 'italic', color: ct }}>{config.sousTagline}</em>
            </h1>
            <p style={{ fontSize: 15, color: 'rgba(255,255,255,.6)', lineHeight: 1.9, maxWidth: 460, marginBottom: 40, animation: 'vyo-monte .9s .2s ease both' }}>{config.descriptionHero}</p>
            <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', animation: 'vyo-monte .9s .3s ease both' }}>
              {avecCours && <button type="button" className="vyo-btn" onClick={() => aller('cours')}>{config.boutonCoursTexte}</button>}
              <button type="button" className="vyo-contour" onClick={() => versContact()}>{config.boutonEssaiTexte}</button>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20, minWidth: 0 }}>
            <SilhouettesPoses couleur={ct} />
            <div style={{ textAlign: 'center', maxWidth: 320 }}>
              <p style={{ fontFamily: CORMORANT, fontStyle: 'italic', fontSize: 16, color: 'rgba(255,255,255,.55)', lineHeight: 1.7, marginBottom: 8 }}>"{config.citationPhilosophie}"</p>
              <p style={{ fontSize: 11, color: ct, letterSpacing: '0.15em', textTransform: 'uppercase' }}>— {config.auteurCitation}</p>
            </div>
          </div>
        </div>
      </div>
      <div style={{ position: 'relative', zIndex: 2 }}>
        <VagueRespirante couleur={ct} opacity={0.5} vitesse={5} />
        <VagueRespirante couleur={cs} opacity={0.3} vitesse={7} />
      </div>
    </section>
  );

  const respiration = (
    <section style={{ background: sombre, color: '#fff', padding: isMobile ? '30px 20px' : '60px 48px', position: 'relative', overflow: 'hidden' }}>
      <Particules couleur1={voile(ct, '40')} couleur2={voile(cs, '30')} />
      <div style={{ maxWidth: 600, margin: '0 auto', position: 'relative' }}>
        <MinuteurRespiration couleurTerre={ct} couleurSauge={cs} surtitre={config.respirationSurtitre} titre={config.respirationTitre} texte={config.respirationTexte} />
      </div>
      <VagueRespirante couleur={ct} opacity={0.3} vitesse={6} />
    </section>
  );

  // ── Chiffres clés ──
  const nbCol = Math.min(config.stats.length, isMobile ? 2 : 4);
  const stats = config.stats.length > 0 && (
    <section style={{ background: creme, padding: isMobile ? '40px 20px' : '80px 48px' }}>
      <div className="vyo-rev" style={{ ...dedans, display: 'grid', gridTemplateColumns: `repeat(${nbCol}, minmax(0, 1fr))`, gap: 2, background: 'rgba(0,0,0,.05)' }}>
        {config.stats.map((s, i) => (
          <div key={i} style={{ background: creme, padding: petit ? '28px 8px' : '40px 20px', textAlign: 'center' }}>
            <div style={{ fontSize: 36, marginBottom: 12, animation: `vyo-pouls 3s ${i * 0.5}s ease-in-out infinite` }}>{s.icone}</div>
            <p style={{ fontFamily: CORMORANT, fontSize: taille(36, 0.04, 56), fontWeight: 600, color: ct, lineHeight: 1, marginBottom: 8 }}>{s.valeur}</p>
            <p style={{ fontSize: petit ? 10 : 12, color: 'rgba(0,0,0,.5)', letterSpacing: '0.1em', textTransform: 'uppercase', fontWeight: 700 }}>{s.label}</p>
          </div>
        ))}
      </div>
    </section>
  );

  // ── Cours ──
  const styles = Array.from(new Set(config.cours.map(c => c.style).filter(s => s.trim())));
  const filtreActif = styles.includes(filtre) ? filtre : 'Tous';
  const couleurNiveau = (n: string) => (n === 'Intermédiaire' ? ct : n === 'Avancé' ? '#8b5e3c' : cs);
  const cours = avecCours && (
    <section style={{ ...marge, background: cf }}>
      <div className="vyo-rev" style={dedans}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 20, marginBottom: 48 }}>
          <div>
            <p style={surtitre}>{config.coursSurtitre}</p>
            <h2 style={titre(32, 0.045, 60)}>{config.coursTitre} {accent(config.coursAccent)}</h2>
          </div>
          {vue !== 'cours' && <button type="button" className="vyo-contour" onClick={() => aller('cours')}>{config.tousCoursTexte}</button>}
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 36 }}>
          {['Tous', ...styles].map(s => (
            <button key={s} type="button" aria-pressed={filtreActif === s} onClick={() => setFiltre(s)} style={{ padding: '8px 20px', borderRadius: 50, cursor: 'pointer', fontFamily: NUNITO, fontSize: 12, fontWeight: 700, letterSpacing: '0.08em', transition: 'all .2s', background: filtreActif === s ? ct : 'transparent', color: filtreActif === s ? '#fff' : txt, border: `1.5px solid ${filtreActif === s ? ct : 'rgba(0,0,0,.15)'}` }}>{s}</button>
          ))}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(300px, 100%), 1fr))', gap: 24 }}>
          {config.cours.filter(c => filtreActif === 'Tous' || c.style === filtreActif).map((c, i) => (
            <div key={`${filtreActif}-${i}-${c.titre}`} className="vyo-cours" style={{ background: '#fff', display: 'flex', flexDirection: 'column' }}>
              <div style={{ height: 220, overflow: 'hidden', position: 'relative', flexShrink: 0, background: voile(ct, '14') }}>
                {c.photo && <img src={c.photo} alt={c.titre} loading="lazy" onError={cacherSiCassee} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
                {c.style && <div style={{ position: 'absolute', top: 14, left: 14, background: couleurNiveau(c.niveau), color: '#fff', padding: '4px 12px', borderRadius: 50, fontSize: 10, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase' }}>{c.style}</div>}
                {c.prix && <div style={{ position: 'absolute', bottom: 14, right: 14, zIndex: 2, background: 'rgba(255,255,255,.95)', color: ct, padding: '6px 14px', borderRadius: 50, fontFamily: CORMORANT, fontSize: 18, fontWeight: 700 }}>{c.prix}</div>}
                <svg viewBox="0 0 400 30" aria-hidden="true" style={{ position: 'absolute', bottom: 0, left: 0, width: '100%', display: 'block' }}>
                  <path d="M0 20 Q100 5 200 20 Q300 35 400 20 L400 30 L0 30Z" fill="#fff" opacity="0.95" />
                </svg>
              </div>
              <div style={{ padding: '20px 24px 28px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                  <span style={{ fontSize: 11, fontWeight: 700, color: couleurNiveau(c.niveau), letterSpacing: '0.08em', textTransform: 'uppercase' }}>{c.niveau}</span>
                  {c.duree && <span style={{ fontSize: 11, color: 'rgba(0,0,0,.45)', fontWeight: 600 }}>⏱ {c.duree}</span>}
                </div>
                <h3 style={{ fontFamily: CORMORANT, fontSize: 20, fontWeight: 600, color: txt, marginBottom: 10, lineHeight: 1.3 }}>{c.titre}</h3>
                <p style={{ fontSize: 13, color: 'rgba(0,0,0,.55)', lineHeight: 1.7, marginBottom: 16 }}>{c.description}</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 16 }}>
                  {c.bienfaits.map((b, j) => <span key={j} style={{ fontSize: 10, padding: '3px 10px', background: voile(cs, '18'), border: `1px solid ${voile(cs, '30')}`, borderRadius: 20, color: txt, fontWeight: 700 }}>✦ {b}</span>)}
                </div>
                {c.horaires.length > 0 && (
                  <div style={{ borderTop: '1px solid rgba(0,0,0,.06)', paddingTop: 12, marginBottom: 16 }}>
                    <p style={{ fontSize: 10, fontWeight: 700, color: 'rgba(0,0,0,.4)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 6 }}>Horaires</p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                      {c.horaires.map((h, j) => <span key={j} style={{ fontSize: 10, padding: '2px 8px', background: voile(ct, '12'), borderRadius: 4, color: ct, fontWeight: 700 }}>{h}</span>)}
                    </div>
                  </div>
                )}
                <button type="button" className="vyo-btn" onClick={() => reserverCours(c)} style={{ width: '100%', padding: 12, marginTop: 'auto' }}>{config.reserverTexte}</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );

  // ── Lotus & philosophie ──
  const lotus = (
    <section style={{ ...marge, background: sombre, color: '#fff', position: 'relative', overflow: 'hidden', textAlign: 'center' }}>
      <Particules couleur1={voile(ct, '40')} couleur2={voile(cs, '30')} />
      <div className="vyo-rev" style={{ maxWidth: 700, margin: '0 auto', position: 'relative', zIndex: 1 }}>
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 36 }}><LotusAuDefilement couleur={ct} taille={160} /></div>
        <p style={{ fontFamily: CORMORANT, fontStyle: 'italic', fontSize: taille(20, 0.03, 32), color: 'rgba(255,255,255,.85)', lineHeight: 1.7, marginBottom: 24 }}>"{config.citationPhilosophie}"</p>
        <p style={{ fontSize: 12, color: ct, letterSpacing: '0.25em', textTransform: 'uppercase', marginBottom: 40 }}>— {config.auteurCitation}</p>
        <p style={{ fontSize: 15, color: 'rgba(255,255,255,.55)', lineHeight: 1.9, marginBottom: 36 }}>{config.descriptionAPropos}</p>
        {active('apropos') && <button type="button" className="vyo-btn" onClick={() => defiler('vyo-apropos')}>{config.boutonHistoireTexte}</button>}
      </div>
      <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, opacity: 0.3, pointerEvents: 'none' }}><VagueRespirante couleur={ct} opacity={0.5} vitesse={8} /></div>
    </section>
  );

  // ── Notre espace ──
  const cadre = (url: string, hauteur: number, pleine = false, enfant?: React.ReactNode) => (
    <div style={{ gridColumn: pleine ? '1 / -1' : undefined, height: hauteur, overflow: 'hidden', borderRadius: 4, position: 'relative', background: voile(ct, '14') }}>
      {url && <img className="vyo-zoom" src={url} alt="" loading="lazy" onError={cacherSiCassee} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
      {enfant}
    </div>
  );
  const apropos = (
    <section id="vyo-apropos" style={{ ...marge, background: cf, overflow: 'hidden' }}>
      <div style={{ ...dedans, display: 'grid', gridTemplateColumns: isMobile ? 'minmax(0, 1fr)' : 'repeat(2, minmax(0, 1fr))', gap: isMobile ? 40 : 80, alignItems: 'center' }}>
        <div className="vyo-rev vyo-g">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 10 }}>
            {cadre(config.photoAPropos1, petit ? 200 : 280, true)}
            {cadre(config.photoAPropos2, petit ? 160 : 220)}
            {cadre(config.photoAtmosphere, petit ? 160 : 220, false, (
              <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(28,31,26,.45)', pointerEvents: 'none' }}>
                <LotusAnime couleur="#ffffff" taille={80} vis />
              </div>
            ))}
          </div>
        </div>
        <div className="vyo-rev vyo-d">
          <p style={{ ...surtitre, marginBottom: 16 }}>{config.espaceSurtitre}</p>
          <h2 style={{ ...titre(28, 0.035, 52), marginBottom: 24 }}>{config.espaceTitre}<br />{accent(config.espaceAccent)}</h2>
          <p style={{ fontSize: 15, color: 'rgba(0,0,0,.6)', lineHeight: 1.9, marginBottom: 28 }}>{config.descriptionAPropos}</p>
          <div style={{ display: 'grid', gridTemplateColumns: petit ? 'minmax(0, 1fr)' : 'repeat(2, minmax(0, 1fr))', gap: 16, marginBottom: 36 }}>
            {config.valeurs.map((v, i) => (
              <div key={i} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                <span style={{ fontSize: 22, flexShrink: 0, marginTop: 2 }}>{v.icone}</span>
                <div style={{ minWidth: 0 }}>
                  <p style={{ fontFamily: CORMORANT, fontSize: 15, fontWeight: 600, marginBottom: 2 }}>{v.titre}</p>
                  <p style={{ fontSize: 11, color: 'rgba(0,0,0,.5)' }}>{v.texte}</p>
                </div>
              </div>
            ))}
          </div>
          <button type="button" className="vyo-btn" onClick={() => (vue === 'accueil' && active('contact') ? versAccueil('vyo-contact') : aller('contact'))}>{config.boutonVisiterTexte}</button>
        </div>
      </div>
    </section>
  );

  const professeurs = avecProfs && (
    <section style={{ ...marge, background: creme }}>
      <div className="vyo-rev" style={dedans}>
        {entete(config.profsSurtitre, config.profsTitre, config.profsAccent)}
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${petit ? 1 : Math.min(config.professeurs.length, isMobile ? 2 : 3)}, minmax(0, 1fr))`, gap: 28, alignItems: 'start' }}>
          {config.professeurs.map((p, i) => <CarteProfesseur key={`${i}-${p.nom}`} prof={p} ct={ct} cs={cs} sombre={sombre} texte={txt} />)}
        </div>
      </div>
    </section>
  );

  const avis = config.avis.length > 0 && (
    <section style={{ ...marge, background: cf }}>
      <div className="vyo-rev" style={dedans}>
        {entete(config.avisSurtitre, config.avisTitre, config.avisAccent)}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(300px, 100%), 1fr))', gap: 24 }}>
          {config.avis.map((a, i) => (
            <div key={i} className="vyo-leve" style={{ background: creme, padding: petit ? '24px 18px' : '28px 24px', borderRadius: 4, borderTop: `3px solid ${ct}` }}>
              <div aria-hidden="true" style={{ fontSize: 32, color: ct, opacity: 0.2, lineHeight: 1, marginBottom: 6, fontFamily: CORMORANT }}>"</div>
              <p style={{ fontSize: 13, color: 'rgba(0,0,0,.65)', lineHeight: 1.8, marginBottom: 20, fontStyle: 'italic' }}>{a.texte}</p>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                {a.photo && <img src={a.photo} alt={a.auteur} loading="lazy" onError={cacherSiCassee} style={{ width: 44, height: 44, borderRadius: '50%', objectFit: 'cover', border: `2px solid ${voile(ct, '40')}`, flexShrink: 0 }} />}
                <div style={{ minWidth: 0 }}>
                  <p style={{ fontFamily: CORMORANT, fontSize: 16, fontWeight: 600 }}>{a.auteur}</p>
                  <p style={{ fontSize: 10, color: ct, fontWeight: 700 }}>{a.cours}</p>
                  <p style={{ fontSize: 10, color: 'rgba(0,0,0,.4)' }}>{a.depuis}</p>
                </div>
                <div style={{ marginLeft: 'auto', display: 'flex', gap: 2 }} aria-label={`${a.note} étoiles sur 5`}>
                  {Array.from({ length: a.note }, (_, j) => <span key={j} aria-hidden="true" style={{ color: ct, fontSize: 13 }}>★</span>)}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );

  // ── Abonnements : une seule liste à la fois ──
  // add-on actif → vrais forfaits ; démo → aperçu de l'add-on ; sinon → formules du template
  const colAbos = petit ? 1 : Math.min(config.abonnements.length, isMobile ? 2 : 3);
  const abonnements = avecAbo ? (
    <div style={{ background: cf }}>
      <AddonsReservationVitrine siteId={siteId} abonnementActif theme={themeAddon} idReservation="vyo-reserver" idAbonnement="vyo-abonnements" />
    </div>
  ) : config.abonnements.length === 0 ? null : demo ? (
    <ApercuAbonnements formules={config.abonnements} couleur={ct} accent={cs} fond={cf} texte={txt} />
  ) : (
    <section style={{ ...marge, background: sombre, color: '#fff', position: 'relative', overflow: 'hidden' }}>
      <Particules couleur1={voile(ct, '30')} couleur2={voile(cs, '25')} />
      <div className="vyo-rev" style={{ ...dedans, position: 'relative' }}>
        {entete(config.abosSurtitre, config.abosTitre, config.abosAccent, '#ffffff', config.abosFin)}
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${colAbos}, minmax(0, 1fr))`, gap: petit ? 28 : 20, alignItems: 'start' }}>
          {config.abonnements.map((a, i) => {
            const pop = !!a.populaire;
            const dim = pop ? 'rgba(0,0,0,.55)' : 'rgba(255,255,255,.55)';
            return (
              <div key={i} style={{ background: pop ? creme : 'rgba(255,255,255,.05)', color: pop ? txt : '#fff', border: `1.5px solid ${pop ? ct : 'rgba(255,255,255,.1)'}`, padding: '36px 28px', borderRadius: 4, position: 'relative', transform: pop && !isMobile ? 'scale(1.04)' : 'none' }}>
                {pop && <div style={{ position: 'absolute', top: -14, left: '50%', transform: 'translateX(-50%)', background: ct, color: '#fff', fontSize: 10, fontWeight: 800, padding: '4px 20px', borderRadius: 50, letterSpacing: '0.1em', textTransform: 'uppercase', whiteSpace: 'nowrap' }}>{config.populaireTexte}</div>}
                <div style={{ position: 'absolute', top: 16, right: 16, opacity: 0.15, pointerEvents: 'none' }}><LotusAnime couleur={ct} taille={60} vis /></div>
                <p style={{ fontFamily: CORMORANT, fontStyle: 'italic', fontSize: 14, color: pop ? ct : dim, marginBottom: 10 }}>{config.formuleMot}</p>
                <p style={{ fontFamily: CORMORANT, fontSize: 26, fontWeight: 600, marginBottom: 8 }}>{a.nom}</p>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 4, flexWrap: 'wrap', marginBottom: 8 }}>
                  <span style={{ fontFamily: CORMORANT, fontSize: 52, fontWeight: 600, color: ct, lineHeight: 1 }}>{a.prix}</span>
                  <span style={{ fontSize: 13, color: dim }}>{a.periode}</span>
                </div>
                <p style={{ fontSize: 13, color: dim, marginBottom: 24, lineHeight: 1.6 }}>{a.description}</p>
                <div style={{ height: 1, background: pop ? 'rgba(0,0,0,.08)' : 'rgba(255,255,255,.1)', marginBottom: 20 }} />
                <ul style={{ listStyle: 'none', marginBottom: 28 }}>
                  {a.inclus.map((x, j) => (
                    <li key={j} style={{ fontSize: 13, color: pop ? 'rgba(0,0,0,.65)' : 'rgba(255,255,255,.65)', marginBottom: 10, display: 'flex', gap: 10 }}>
                      <span aria-hidden="true" style={{ color: cs, flexShrink: 0 }}>✦</span>{x}
                    </li>
                  ))}
                </ul>
                <button type="button" className={pop ? 'vyo-btn' : 'vyo-contour'} onClick={() => versContact({ formule: a.prix ? `${a.nom} — ${a.prix} ${a.periode}`.trim() : a.nom })}
                  style={pop ? { width: '100%', padding: 14 } : { width: '100%', padding: 13, color: 'rgba(255,255,255,.75)', borderColor: 'rgba(255,255,255,.2)' }}>
                  {pop ? config.commencerTexte : config.selectionnerTexte}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );

  const jour = config.horairesStudio[jourActif] || config.horairesStudio[0];
  const horaires = (
    <section style={{ ...marge, background: creme }}>
      <div className="vyo-rev" style={dedans}>
        {entete(config.horairesSurtitre, config.horairesTitre, config.horairesAccent)}
        <div style={{ display: 'flex', flexWrap: 'wrap', marginBottom: 32, borderBottom: '2px solid rgba(0,0,0,.08)' }}>
          {config.horairesStudio.map((h, i) => (
            <button key={h.jour} type="button" aria-pressed={i === jourActif} onClick={() => setJourActif(i)} style={{ padding: petit ? '12px 9px' : '14px 20px', cursor: 'pointer', fontFamily: NUNITO, fontSize: petit ? 11 : 12, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', background: 'transparent', color: i === jourActif ? ct : 'rgba(0,0,0,.45)', border: 'none', borderBottom: `2px solid ${i === jourActif ? ct : 'transparent'}`, marginBottom: -2 }}>{h.jour}</button>
          ))}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(220px, 100%), 1fr))', gap: 16, minHeight: 140, alignContent: 'start' }}>
          {jour.horaires.map((ligne, i) => {
            const [heure, ...reste] = ligne.split(' ');
            return (
              <div key={`${jour.jour}-${i}`} style={{ background: '#fff', padding: 20, borderLeft: `4px solid ${i % 2 === 0 ? ct : cs}`, borderRadius: '0 4px 4px 0', animation: `vyo-monte .4s ${i * 0.08}s ease both` }}>
                <p style={{ fontFamily: CORMORANT, fontSize: 22, fontWeight: 600, color: i % 2 === 0 ? ct : cs, marginBottom: 4 }}>{heure}</p>
                <p style={{ fontSize: 13, color: txt, fontWeight: 700 }}>{reste.join(' ')}</p>
              </div>
            );
          })}
          {jour.horaires.length === 0 && <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: 40, color: 'rgba(0,0,0,.4)', fontFamily: CORMORANT, fontStyle: 'italic', fontSize: 20 }}>{config.reposTexte}</div>}
        </div>
      </div>
    </section>
  );

  const faq = config.faq.length > 0 && (
    <section style={{ ...marge, background: cf }}>
      <div className="vyo-rev" style={{ maxWidth: 860, margin: '0 auto' }}>
        {entete(config.faqSurtitre, config.faqTitre, config.faqAccent)}
        {config.faq.map((f, i) => (
          <div key={i}>
            <button type="button" className="vyo-faq" aria-expanded={questionOuverte === i} onClick={() => setQuestionOuverte(questionOuverte === i ? null : i)}>
              <span>{f.question}</span>
              <span aria-hidden="true" style={{ color: ct, fontSize: 22, flexShrink: 0, transition: 'transform .3s', transform: questionOuverte === i ? 'rotate(45deg)' : 'none' }}>+</span>
            </button>
            <div style={{ overflow: 'hidden', maxHeight: questionOuverte === i ? 600 : 0, transition: 'max-height .45s ease' }}>
              <p style={{ fontSize: 14, color: 'rgba(0,0,0,.6)', lineHeight: 1.9, padding: '10px 0 24px' }}>{f.reponse}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );

  // ── Contact → messagerie du gestionnaire ──
  const adresse = [config.adresse, config.ville].map(x => x.trim()).filter(Boolean).join(', ');
  const tel = `tel:${config.telephone.replace(/[^0-9+]/g, '')}`;
  const reseaux = ([['instagram', '📸', 'Instagram'], ['facebook', '📘', 'Facebook'], ['youtube', '📺', 'YouTube']] as const)
    .map(([cle, icone, nom]) => ({ cle, icone, nom, valeur: (config.reseaux?.[cle] || '').trim() }))
    .filter(x => x.valeur === '#' || lienWeb(x.valeur));
  const pastilles = (fond: string) => reseaux.length > 0 && (
    <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
      {reseaux.map(x => {
        const style: React.CSSProperties = { width: 38, height: 38, borderRadius: '50%', background: fond, border: `1px solid ${voile(ct, '25')}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, textDecoration: 'none' };
        return x.valeur === '#'
          ? <span key={x.cle} title={x.nom} style={style}>{x.icone}</span>
          : <a key={x.cle} href={lienWeb(x.valeur)} target="_blank" rel="noopener noreferrer" aria-label={x.nom} className="vyo-reseau" style={style}>{x.icone}</a>;
      })}
    </div>
  );
  const champs: ChampFormulaire[] = [
    { id: 'prenom', type: 'text', label: 'Prénom', requis: true, placeholder: 'Prénom' },
    { id: 'nom', type: 'text', label: 'Nom', requis: true, placeholder: 'Nom' },
    { id: 'email', type: 'email', label: 'Email', requis: true, placeholder: 'votre@email.ca', largeurPleine: true },
    ...(avecCours ? [{ id: 'cours', type: 'select' as const, label: "Cours d'intérêt", options: config.cours.map(nomCours), defaut: choixForm.cours, largeurPleine: true }] : []),
    ...(choixForm.formule ? [{ id: 'formule', type: 'select' as const, label: 'Formule', options: config.abonnements.map(a => (a.prix ? `${a.nom} — ${a.prix} ${a.periode}`.trim() : a.nom)), defaut: choixForm.formule, largeurPleine: true }] : []),
    { id: 'precisions', type: 'textarea', label: 'Message', placeholder: config.messageExemple, largeurPleine: true },
  ];
  const contact = (
    <section id="vyo-contact" style={{ ...marge, background: creme }}>
      <div className="vyo-rev" style={{ ...dedans, display: 'grid', gridTemplateColumns: isMobile ? 'minmax(0, 1fr)' : 'minmax(0, 1fr) minmax(0, 1.4fr)', gap: isMobile ? 36 : 80 }}>
        <div style={{ minWidth: 0, overflowWrap: 'anywhere' }}>
          <p style={surtitre}>{config.contactSurtitre}</p>
          <h2 style={{ ...titre(28, 0.035, 50), marginBottom: 32 }}>{config.contactTitre}<br />{accent(config.contactAccent)}</h2>
          {[
            { i: '📍', l: 'Adresse', v: adresse, href: '' },
            { i: '📞', l: 'Téléphone', v: config.telephone, href: tel },
            { i: '✉️', l: 'Courriel', v: config.email, href: `mailto:${config.email}` },
          ].filter(x => x.v).map(x => (
            <div key={x.l} style={{ display: 'flex', gap: 14, marginBottom: 20 }}>
              <span aria-hidden="true" style={{ fontSize: 20, flexShrink: 0, marginTop: 2 }}>{x.i}</span>
              <div style={{ minWidth: 0 }}>
                <p style={{ fontSize: 10, fontWeight: 700, color: ct, letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 3 }}>{x.l}</p>
                {x.href ? <a href={x.href} style={{ fontSize: 14, color: 'rgba(0,0,0,.65)', textDecoration: 'none' }}>{x.v}</a> : <p style={{ fontSize: 14, color: 'rgba(0,0,0,.65)' }}>{x.v}</p>}
              </div>
            </div>
          ))}
          {adresse && (
            <div style={{ height: 240, overflow: 'hidden', borderRadius: 4, marginTop: 24, border: `1px solid ${voile(ct, '20')}` }}>
              <iframe src={`https://maps.google.com/maps?q=${encodeURIComponent(adresse)}&t=&z=15&ie=UTF8&iwloc=&output=embed`} width="100%" height="100%" style={{ border: 0, display: 'block' }} allowFullScreen loading="lazy" referrerPolicy="no-referrer-when-downgrade" title="Localisation" />
            </div>
          )}
          {pastilles('rgba(0,0,0,.06)')}
        </div>
        <div className="vyo-formulaire" style={{ minWidth: 0, alignSelf: 'start' }}>
          <AddonContactVitrine
            key={`${choixForm.cours}|${choixForm.formule}`}
            isMobile={petit}
            theme={{ primary: ct, primaryText: '#fff', bg: '#ffffff', secondary: '#ffffff', text: txt, textDim: 'rgba(0,0,0,.5)', border: voile(ct, '30'), fontTitre: CORMORANT, fontTexte: NUNITO }}
            data={{
              titre: config.formulaireTitre,
              champs,
              boutonTexte: config.formulaireBouton,
              messageSuccesTitre: config.succesTitre,
              messageSuccesTexte: config.succesTexte,
              messageSuccesEmoji: '🪷',
              endpoint: '/api/vitrines-contact',
              vendeurId: vid,
              templateId: 'cours-yoga',
              composerMessage: f => ({
                sujet: f.formule ? `Formule : ${f.formule}` : f.cours ? `Cours : ${f.cours}` : 'Message du site',
                message: [f.formule && `Formule choisie : ${f.formule}.`, f.cours && `Cours d'intérêt : ${f.cours}.`, f.precisions || 'Demande envoyée depuis le site.'].filter(Boolean).join('\n'),
              }),
            }}
          />
        </div>
      </div>
    </section>
  );

  const reservation = avecResa && (
    <div style={{ background: cf }}>
      <AddonsReservationVitrine siteId={siteId} reservationActive theme={themeAddon} idReservation="vyo-reserver" idAbonnement="vyo-abonnements" />
    </div>
  );

  const sections: Record<string, React.ReactNode> = { hero, respiration, stats, cours, lotus, apropos, professeurs, avis, abonnements, horaires, faq, contact };
  const ordre = [...config.sections].filter(s => s.actif).sort((a, b) => a.ordre - b.ordre);

  // ── Pied de page ──
  const titrePied: React.CSSProperties = { fontSize: 10, fontWeight: 700, color: ct, letterSpacing: '0.2em', textTransform: 'uppercase', marginBottom: 16 };
  const textePied: React.CSSProperties = { display: 'block', fontSize: 13, color: 'rgba(255,255,255,.45)', marginBottom: 7, textDecoration: 'none' };
  const boutonPied: React.CSSProperties = { ...textePied, background: 'none', border: 'none', cursor: 'pointer', fontFamily: NUNITO, textAlign: 'left' };
  const pied = (
    <footer style={{ background: /^#[0-9a-fA-F]{6}$/.test(config.couleurPied) ? config.couleurPied : CONFIG_YOGA_DEFAUT.couleurPied, color: '#fff', borderTop: `1px solid ${voile(ct, '20')}`, padding: isMobile ? '48px 20px 24px' : '60px 48px 24px', overflowWrap: 'anywhere' }}>
      <div style={{ ...dedans, display: 'grid', gridTemplateColumns: petit ? 'minmax(0, 1fr)' : isMobile ? 'repeat(2, minmax(0, 1fr))' : 'minmax(0, 2fr) repeat(3, minmax(0, 1fr))', gap: isMobile ? 30 : 48, marginBottom: 48 }}>
        <div style={{ minWidth: 0 }}>
          <p style={{ fontFamily: CORMORANT, fontStyle: 'italic', fontSize: 10, color: ct, letterSpacing: '0.3em', marginBottom: 4 }}>{config.etiquette}</p>
          <p style={{ fontFamily: CORMORANT, fontSize: 22, fontWeight: 600, marginBottom: 14 }}>{config.nomStudio}</p>
          <p style={{ fontFamily: DANCING, fontSize: 18, color: ct }}>"{config.citationPhilosophie.length > 50 ? `${config.citationPhilosophie.slice(0, 50)}...` : config.citationPhilosophie}"</p>
          {pastilles('rgba(255,255,255,.05)')}
        </div>
        <div style={{ minWidth: 0 }}>
          <p style={titrePied}>Navigation</p>
          {liens.map(l => <button key={l.nom} type="button" className="vyo-pied" onClick={l.clic} style={boutonPied}>{l.nom}</button>)}
        </div>
        {avecCours && (
          <div style={{ minWidth: 0 }}>
            <p style={titrePied}>Pratiques</p>
            {config.cours.slice(0, 4).map((c, i) => <button key={i} type="button" className="vyo-pied" onClick={() => { setFiltre(c.style); aller('cours'); }} style={boutonPied}>{c.titre}</button>)}
          </div>
        )}
        <div style={{ minWidth: 0 }}>
          <p style={titrePied}>Contact</p>
          {config.email && <a className="vyo-pied" href={`mailto:${config.email}`} style={textePied}>{config.email}</a>}
          {config.telephone && <a className="vyo-pied" href={tel} style={textePied}>{config.telephone}</a>}
          <p style={textePied}>{adresse}</p>
        </div>
      </div>
      <div style={{ ...dedans, borderTop: '1px solid rgba(255,255,255,.06)', paddingTop: 20, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, color: 'rgba(255,255,255,.28)', fontSize: 12 }}>
        <p style={{ fontFamily: CORMORANT, fontStyle: 'italic', fontSize: 13 }}>{config.piedTexte}</p>
        <p>© {new Date().getFullYear()} {config.nomStudio} — Tous droits réservés</p>
        {!cacherBadge && <p>Propulsé par <strong>e-Vend Studio</strong></p>}
      </div>
    </footer>
  );

  return (
    <div ref={racine} className="vyo" style={{ position: 'relative', background: cf, color: txt, fontFamily: NUNITO, overflowX: 'clip', overflowWrap: 'break-word' }}>
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;0,700;1,300;1,400;1,600&family=Nunito+Sans:wght@300;400;600;700&family=Dancing+Script:wght@600;700&display=swap" />
      {/* :where() = priorité nulle, pour ne pas écraser le style des add-ons */}
      <style>{`
        :where(.vyo) *, :where(.vyo) { box-sizing: border-box; margin: 0; padding: 0; }
        :where(.vyo) img { display: block; max-width: 100%; }
        .vyo [id^="vyo-"] { scroll-margin-top: 68px; }
        @keyframes vyo-vague { 0%{d:path("M0,60 C240,20 480,100 720,60 C960,20 1200,100 1440,60")} 50%{d:path("M0,60 C240,100 480,20 720,60 C960,100 1200,20 1440,60")} 100%{d:path("M0,60 C240,20 480,100 720,60 C960,20 1200,100 1440,60")} }
        @keyframes vyo-particule { 0%,100%{transform:translateY(0) translateX(0);opacity:.4} 33%{transform:translateY(-18px) translateX(8px);opacity:.8} 66%{transform:translateY(-8px) translateX(-6px);opacity:.5} }
        @keyframes vyo-petale { from{transform:rotate(var(--r)) scaleY(0) translateY(-30px);opacity:0} to{transform:rotate(var(--r)) scaleY(1) translateY(-30px);opacity:1} }
        @keyframes vyo-lueur { 0%,100%{filter:drop-shadow(0 0 8px ${voile(ct, '60')})} 50%{filter:drop-shadow(0 0 22px ${voile(ct, 'aa')})} }
        @keyframes vyo-monte { from{opacity:0;transform:translateY(28px)} to{opacity:1;transform:translateY(0)} }
        @keyframes vyo-pouls { 0%,100%{transform:scale(1);opacity:.9} 50%{transform:scale(1.04);opacity:1} }
        @keyframes vyo-souffle { 0%,100%{transform:scale(1);opacity:.6} 50%{transform:scale(1.35);opacity:1} }
        .vyo-rev { opacity: 0; transform: translateY(36px); transition: opacity .9s ease, transform .9s ease; }
        .vyo-rev.vyo-g { transform: translateX(-44px); } .vyo-rev.vyo-d { transform: translateX(44px); }
        .vyo-rev.vyo-vu { opacity: 1; transform: none; }
        .vyo-btn { background:${ct}; color:#fff; border:none; padding:14px 38px; font-family:${NUNITO}; font-size:13px; font-weight:700; letter-spacing:.12em; text-transform:uppercase; cursor:pointer; border-radius:50px; transition:filter .25s, transform .2s, box-shadow .3s; box-shadow:0 4px 24px ${voile(ct, '40')}; }
        .vyo-btn:hover { filter:brightness(1.12); transform:translateY(-2px); box-shadow:0 8px 32px ${voile(ct, '60')}; }
        .vyo-contour { background:transparent; color:${cs}; border:1.5px solid ${cs}; padding:13px 36px; font-family:${NUNITO}; font-size:13px; font-weight:700; letter-spacing:.12em; text-transform:uppercase; cursor:pointer; border-radius:50px; transition:all .25s; }
        .vyo-contour:hover { background:${voile(cs, '15')}; transform:translateY(-2px); }
        .vyo-nav { font-family:${NUNITO}; font-size:12px; font-weight:700; letter-spacing:.15em; text-transform:uppercase; color:${voile(surSombre, 'bf')}; cursor:pointer; background:none; border:none; transition:color .2s; white-space:nowrap; }
        .vyo-nav:hover, .vyo-nav.vyo-ici { color:${ct}; }
        .vyo-cours { transition:transform .4s,box-shadow .4s; overflow:hidden; }
        .vyo-cours:hover { transform:translateY(-8px); box-shadow:0 24px 60px rgba(0,0,0,.12); }
        .vyo-cours img { transition:transform .7s; } .vyo-cours:hover img { transform:scale(1.06); }
        .vyo-zoom { transition:transform .7s; } .vyo-zoom:hover { transform:scale(1.05); }
        .vyo-leve { transition:transform .3s,box-shadow .3s; } .vyo-leve:hover { transform:translateY(-4px); box-shadow:0 16px 48px rgba(0,0,0,.1); }
        .vyo-faq { width:100%; background:none; border:none; cursor:pointer; padding:20px 0; display:flex; justify-content:space-between; align-items:center; gap:14px; font-family:${CORMORANT}; font-size:18px; font-weight:500; color:${txt}; text-align:left; border-bottom:1px solid rgba(0,0,0,.07); transition:color .2s; }
        .vyo-faq:hover { color:${ct}; }
        .vyo-reseau:hover { border-color:${ct} !important; }
        .vyo-pied:hover { color:${ct} !important; }
        .vyo .vyo-formulaire .evend-addon-contact .ea-inp { background:${creme}; border:none; border-bottom:1.5px solid rgba(0,0,0,.15); }
        .vyo .vyo-formulaire .evend-addon-contact .ea-inp:focus { border-bottom-color:${ct}; }
        .vyo select option { background:#ffffff; color:#111111; }
        @media (prefers-reduced-motion: reduce) { .vyo-rev { opacity:1; transform:none; transition:none; } .vyo * { animation:none !important; } }
      `}</style>

      {/* ── NAVBAR ── */}
      <nav style={{ position: 'sticky', top: 0, zIndex: 100, background: voile(sombre, 'f2'), color: surSombre, borderBottom: `1px solid ${voile(ct, '25')}`, padding: isMobile ? '0 16px' : '0 48px' }}>
        <div style={{ ...dedans, height: 68, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14 }}>
          <button type="button" aria-label="Accueil" onClick={() => aller('accueil')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit', textAlign: 'left', minWidth: 0 }}>
            <span style={{ display: 'block', fontFamily: CORMORANT, fontSize: 10, fontStyle: 'italic', color: ct, letterSpacing: '0.3em', marginBottom: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{config.etiquette}</span>
            <span style={{ display: 'block', fontFamily: CORMORANT, fontSize: petit ? 19 : 22, fontWeight: 600, letterSpacing: '0.06em', lineHeight: 1.1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{config.nomStudio}</span>
          </button>
          {avecMenu ? (
            <button type="button" aria-label="Ouvrir le menu" aria-expanded={menuOuvert} onClick={() => setMenuOuvert(true)} style={{ background: 'none', border: 'none', fontSize: 24, cursor: 'pointer', color: 'inherit', width: 44, height: 44, flexShrink: 0 }}>☰</button>
          ) : (
            <>
              <div style={{ display: 'flex', gap: 26 }}>
                {liens.map(l => <button key={l.nom} type="button" className={`vyo-nav${l.ici ? ' vyo-ici' : ''}`} onClick={l.clic}>{l.nom}</button>)}
              </div>
              <button type="button" className="vyo-btn" onClick={() => versContact()} style={{ padding: '10px 24px', fontSize: 12, whiteSpace: 'nowrap', flexShrink: 0 }}>{config.boutonEssaiTexte}</button>
            </>
          )}
        </div>
      </nav>

      {avecMenu && menuOuvert && (
        <>
          <div onClick={() => setMenuOuvert(false)} style={{ position: isPreview ? 'absolute' : 'fixed', inset: 0, background: 'rgba(0,0,0,.6)', zIndex: 200 }} />
          <div role="dialog" aria-modal="true" aria-label="Menu" style={{ position: isPreview ? 'absolute' : 'fixed', top: 0, right: 0, bottom: isPreview ? undefined : 0, minHeight: isPreview ? 520 : undefined, width: 'min(290px, 85%)', background: sombre, color: surSombre, padding: '70px 24px 32px', display: 'flex', flexDirection: 'column', zIndex: 201, overflowY: 'auto' }}>
            <button type="button" aria-label="Fermer le menu" onClick={() => setMenuOuvert(false)} style={{ position: 'absolute', top: 12, right: 12, width: 44, height: 44, background: 'none', border: 'none', fontSize: 22, cursor: 'pointer', color: 'inherit' }}>✕</button>
            {liens.map(l => (
              <button key={l.nom} type="button" onClick={l.clic} style={{ background: 'none', border: 'none', borderBottom: `1px solid ${voile(surSombre, '1f')}`, textAlign: 'left', padding: '15px 0', fontFamily: NUNITO, fontSize: 13, fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase', color: l.ici ? ct : 'inherit', cursor: 'pointer', flexShrink: 0 }}>{l.nom}</button>
            ))}
            <button type="button" className="vyo-btn" onClick={() => versContact()} style={{ marginTop: 22, padding: '13px 16px', flexShrink: 0 }}>{config.boutonEssaiTexte}</button>
          </div>
        </>
      )}

      {/* ── CONTENU ── */}
      {vue === 'accueil' && (
        <>
          {ordre.map(s => <React.Fragment key={s.id}>{sections[s.id]}{s.id === 'horaires' && reservation}</React.Fragment>)}
          {!active('horaires') && reservation}
          {avecAbo && !active('abonnements') && abonnements}
        </>
      )}
      {vue === 'cours' && cours}
      {vue === 'professeurs' && professeurs}
      {vue === 'horaires' && horaires}
      {vue === 'contact' && contact}

      {pubActive && !!vid && (
        <AddonPubSponsor theme={themeAddon}
          data={{ siteId: vid, gestionnaireId: vid, pubActive, categorieSite: 'general', titreLabel: 'Nos partenaires' }} />
      )}
      {!!vid && (
        <div style={{ padding: isMobile ? '0 20px' : '0 48px' }}>
          <div style={dedans}>
            <BoutiqueInfolettre gestionnaireId={vid} couleur={ct}
              theme={{ titre: txt, doux: 'rgba(0,0,0,.55)', bord: 'rgba(0,0,0,.1)', champFond: '#ffffff', champBord: voile(ct, '88'), champTexte: '#111111', boutonTexte: '#ffffff' }} />
          </div>
        </div>
      )}
      {pied}
    </div>
  );
}