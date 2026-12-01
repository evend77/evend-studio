// src/templates/TemplateEquitation.tsx
// e-Vend Studio — Template Centre d'Équitation (cours-equitation)
// Style : fond crème / bordeaux + or — Playfair Display, Lato, Dancing Script
// Effets : vrai cheval au galop (image animée transparente, public/vitrine/), lueur dorée, herbe au vent, poussière, carrousel 3D
// Sections ON/OFF + réordonnables — Gratuit — Catégorie : cours
// Contenu enregistré dans config.equitation du site (les anciens réglages « à plat » sont encore lus).
// Add-ons : Réservation, Abonnement, Contact → messagerie, Infolettre, Pub sponsor, politiques, « Cacher Propulsé par ».

import React, { useState, useEffect, useRef, useMemo } from 'react';
import AddonContactVitrine, { ChampFormulaire } from '../addons/contact/AddonContactVitrine';
import AddonReservationEcole from '../addons/reservation-ecole/AddonReservationEcole';
import AddonAbonnementEcole from '../addons/abonnement-ecole/AddonAbonnementEcole';
import AddonPubSponsor from '../addons/pub-sponsor/AddonPubSponsor';
import BoutiqueInfolettre from '../components/BoutiqueInfolettre';
import PolitiquesVitrine from '../components/PolitiquesVitrine';
import { completer, lienWeb, useCacherBadge, useLargeur, voile } from './communVitrine';

export interface SectionConfig {
  id: string;
  actif: boolean;
  ordre: number;
  label: string;
}

export interface CoursEquitation {
  titre: string;
  description: string;
  photo: string;
  niveau: 'Débutant' | 'Intermédiaire' | 'Avancé' | 'Compétition';
  age: string;
  duree: string;
  prix: string;
  inclus: string[];
  disciplines: string[];
}

export interface Cheval {
  nom: string;
  race: string;
  age: number;
  description: string;
  photo: string;
  discipline: string;
  caracteristiques: string[];
}

export interface Instructeur {
  nom: string;
  titre: string;
  specialite: string;
  bio: string;
  photo: string;
  palmares: string[];
  annees: number;
  citation: string;
}

export interface AvisEquitation {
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
}

export interface EvenementEquitation {
  titre: string;
  date: string;
  description: string;
  type: string;
}

export interface ConfigEquitation {
  // Entête : cheval, lueur, herbe, poussière
  chevalActif: boolean;
  chevalImage: string;
  chevalTaille: number;
  chevalDuree: number;
  chevalPause: number;
  chevalRepete: boolean;
  chevalAllerRetour: boolean;
  lueurStyle: string;
  herbeActive: boolean;
  poussiereActive: boolean;
  noirceurPhoto: number;
  choixNiveaux: string[];
  couleurFondAlt: string;
  couleurOrFonce: string;
  couleurPied: string;
  couleurCarte: string;
  couleurCarte2: string;
  couleurFormulaire: string;
  couleurTexteSombre: string;
  couleurTexteBouton: string;
  couleurDebutant: string;
  couleurIntermediaire: string;
  couleurAvance: string;
  couleurCompetition: string;
  couleurLueur: string;
  couleurPoussiere: string;
  // Textes
  surNom: string;
  navAccueil: string;
  navCours: string;
  navChevaux: string;
  navInstructeurs: string;
  navReserver: string;
  boutonCoursTexte: string;
  boutonVisiteTexte: string;
  badgeFondee: string;
  badgeChevaux: string;
  badgeSuperficie: string;
  coursSurtitre: string;
  coursTitre: string;
  coursTitreAccent: string;
  coursBouton: string;
  reserverCoursTexte: string;
  planningSurtitre: string;
  planningTitre: string;
  planningTitreAccent: string;
  planningBouton: string;
  chevauxSurtitre: string;
  chevauxTitre: string;
  chevauxTitreAccent: string;
  ageTexte: string;
  aproposSurtitre: string;
  aproposTitre: string;
  aproposTitreAccent: string;
  medaillonTexte: string;
  boutonEcurieTexte: string;
  equipeSurtitre: string;
  equipeTitre: string;
  equipeTitreAccent: string;
  anneesTexte: string;
  savoirTexte: string;
  masquerTexte: string;
  palmaresSurtitre: string;
  palmaresTitre: string;
  palmaresTitreAccent: string;
  agendaSurtitre: string;
  agendaTitre: string;
  agendaTitreAccent: string;
  agendaBouton: string;
  inscrireTexte: string;
  avisSurtitre: string;
  avisTitre: string;
  avisTitreAccent: string;
  formulesSurtitre: string;
  formulesTitre: string;
  formulesTitreAccent: string;
  formulesTitreFin: string;
  formuleEtiquette: string;
  populaireTexte: string;
  abonnerTexte: string;
  selectionnerTexte: string;
  partenairesTitre: string;
  faqSurtitre: string;
  faqTitre: string;
  faqTitreAccent: string;
  contactSurtitre: string;
  contactTitre: string;
  contactTitreAccent: string;
  adresseLabel: string;
  telephoneLabel: string;
  courrielLabel: string;
  horairesLabel: string;
  formulaireTitre: string;
  champPrenom: string;
  champNom: string;
  champEmail: string;
  champTelephone: string;
  champCours: string;
  champCoursChoix: string;
  choixVisite: string;
  champNiveau: string;
  champNiveauChoix: string;
  champMessage: string;
  champMessageExemple: string;
  formulaireBouton: string;
  succesTitre: string;
  succesTexte: string;
  piedNavigation: string;
  piedLienCours: string;
  piedLienContact: string;
  piedCours: string;
  piedContact: string;
  piedDevise: string;
  piedDroits: string;
  nomCentre: string;
  tagline: string;
  sousTagline: string;
  descriptionHero: string;
  descriptionAPropos: string;
  citation: string;
  auteurCitation: string;
  fondee: string;
  superficie: string;
  nbChevaux: string;

  couleurFond: string;
  couleurBordeaux: string;
  couleurOr: string;
  couleurPrairie: string;
  couleurTexte: string;
  couleurFondSombre: string;

  photoHero: string;
  photoAPropos1: string;
  photoAPropos2: string;
  photoAPropos3: string;
  photoBanner: string;

  stats: { valeur: string; label: string; icone: string }[];
  cours: CoursEquitation[];
  chevaux: Cheval[];
  instructeurs: Instructeur[];
  avis: AvisEquitation[];
  abonnements: FormulaireAbonnement[];
  evenements: EvenementEquitation[];
  faq: { question: string; reponse: string }[];
  palmares: { annee: string; titre: string; discipline: string }[];

  adresse: string;
  ville: string;
  telephone: string;
  email: string;
  horaires: string[];
  coordGoogleMaps: string;
  reseaux: { instagram?: string; facebook?: string; youtube?: string };
  sections: SectionConfig[];
  vendeurId?: number;
}

// Ancienne carte d'exemple (remplacée par une carte tirée de l'adresse)
const ANCIENNE_CARTE = 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2796.7!2d-73.5698!3d45.4994!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zNDXCsDI5JzU3LjkiTiA3M8KwMzQnMTEuMyJX!5e0!3m2!1sfr!2sca!4v1';

export const CONFIG_EQUITATION_DEFAUT: ConfigEquitation = {
  nomCentre: 'Écurie Bellerive',
  tagline: 'L\'excellence équestre,',
  sousTagline: 'à votre portée.',
  descriptionHero: 'Découvrez la magie du cheval dans un cadre naturel exceptionnel. Cours d\'équitation pour tous les niveaux, de l\'initiation à la compétition.',
  descriptionAPropos: 'Fondée en 2005 au cœur de la campagne québécoise, l\'Écurie Bellerive est bien plus qu\'un centre équestre — c\'est un lieu de vie où humains et chevaux créent des liens uniques. Notre équipe passionnée accueille cavaliers de tous âges dans le respect du cheval et des traditions équestres.',
  citation: 'Le cheval vous donne ce que vous lui donnez.',
  auteurCitation: 'Antoine de Pluvinel',
  fondee: '2005',
  superficie: '45 hectares',
  nbChevaux: '32 chevaux',

  couleurFond: '#faf8f3',
  couleurBordeaux: '#8b2635',
  couleurOr: '#c9a84c',
  couleurPrairie: '#4a7c59',
  couleurTexte: '#2c1f1a',
  couleurFondSombre: '#1a0f0a',

  photoHero: 'https://images.pexels.com/photos/18889729/pexels-photo-18889729/free-photo-of-wooden-fence-on-a-meadow.jpeg?auto=compress&cs=tinysrgb&w=1600',
  photoAPropos1: 'https://images.pexels.com/photos/635499/pexels-photo-635499.jpeg?auto=compress&cs=tinysrgb&w=900',
  photoAPropos2: 'https://images.pexels.com/photos/1996333/pexels-photo-1996333.jpeg?auto=compress&cs=tinysrgb&w=900',
  photoAPropos3: 'https://images.pexels.com/photos/52500/horse-herd-fog-nature-52500.jpeg?auto=compress&cs=tinysrgb&w=900',
  photoBanner: 'https://images.pexels.com/photos/2123375/pexels-photo-2123375.jpeg?auto=compress&cs=tinysrgb&w=1600',

  stats: [
    { valeur: '450+', label: 'Cavaliers formés', icone: '🏇' },
    { valeur: '32',   label: 'Chevaux',          icone: '🐎' },
    { valeur: '22',   label: 'Années d\'expérience', icone: '🏆' },
    { valeur: '98%',  label: 'Satisfaction',     icone: '⭐' },
  ],

  cours: [
    {
      titre: 'Initiation & Premiers Pas',
      description: 'Découvrez le monde du cheval en toute sécurité. Approche, pansage, monte en longe et premiers équilibres en selle.',
      photo: 'https://images.pexels.com/photos/1620653/pexels-photo-1620653.jpeg?auto=compress&cs=tinysrgb&w=800',
      niveau: 'Débutant', age: 'Dès 5 ans', duree: '45 min',
      prix: '45$',
      inclus: ['Casque fourni', 'Accompagnement moniteur', 'Pansage inclus', 'Carnet de bord'],
      disciplines: ['Mise en selle', 'Longe', 'Pansage', 'Sécurité'],
    },
    {
      titre: 'Cours Collectifs — Perfectionnement',
      description: 'Améliorez votre assiette, votre équilibre et la communication avec votre monture. Travail au trot et premiers galops.',
      photo: 'https://images.pexels.com/photos/635499/pexels-photo-635499.jpeg?auto=compress&cs=tinysrgb&w=800',
      niveau: 'Intermédiaire', age: 'Tous âges', duree: '60 min',
      prix: '65$',
      inclus: ['Groupe max 6 personnes', 'Cheval assigné', 'Évaluation mensuelle', 'Accès théorie'],
      disciplines: ['Trot assis/enlevé', 'Galop', 'Obstacles intro', 'Volte & serpentine'],
    },
    {
      titre: 'Stage Intensif — Obstacles',
      description: 'Une semaine complète d\'immersion pour progresser rapidement en saut d\'obstacles. Idéal pour les cavaliers ambitieux.',
      photo: 'https://images.pexels.com/photos/1996333/pexels-photo-1996333.jpeg?auto=compress&cs=tinysrgb&w=800',
      niveau: 'Avancé', age: '12 ans+', duree: '5 jours',
      prix: '480$',
      inclus: ['2 séances/jour', 'Repas inclus', 'Logement possible', 'Certification Galop'],
      disciplines: ['Barres au sol', 'Verticales', 'Oxers', 'Parcours complet'],
    },
    {
      titre: 'Préparation Compétition',
      description: 'Entraînement personnalisé avec nos instructeurs brevetés pour viser le podium en concours officiel.',
      photo: 'https://images.pexels.com/photos/2123375/pexels-photo-2123375.jpeg?auto=compress&cs=tinysrgb&w=800',
      niveau: 'Compétition', age: '14 ans+', duree: '90 min',
      prix: '95$',
      inclus: ['Coach dédié', 'Vidéo analyse', 'Plan d\'entraînement', 'Accompagnement concours'],
      disciplines: ['Technique avancée', 'Mentale', 'Parcours FEI', 'Chronométrage'],
    },
  ],

  chevaux: [
    { nom: 'Sultan', race: 'Lusitanien', age: 9, description: 'Sultan est notre cheval pédagogique par excellence. Doux, patient et à l\'écoute, il accompagne nos débutants avec une sérénité remarquable.', photo: 'https://images.pexels.com/photos/52500/horse-herd-fog-nature-52500.jpeg?auto=compress&cs=tinysrgb&w=600', discipline: 'Initiation & Dressage', caracteristiques: ['Très docile', 'Idéal débutants', 'Taille 1.62m'] },
    { nom: 'Tempête', race: 'Selle Français', age: 7, description: 'Vive et athlétique, Tempête excelle dans le saut d\'obstacles. Ses cavaliers intermédiaires adorent son énergie communicative.', photo: 'https://images.pexels.com/photos/1134166/pexels-photo-1134166.jpeg?auto=compress&cs=tinysrgb&w=600', discipline: 'Obstacles & Compétition', caracteristiques: ['Energique', 'Saut naturel', 'Taille 1.68m'] },
    { nom: 'Caramel', race: 'Quarter Horse', age: 12, description: 'Notre vétéran adoré. Caramel a formé des centaines de cavaliers depuis 2015. Calme et fiable, il inspire confiance instantanément.', photo: 'https://images.pexels.com/photos/1620653/pexels-photo-1620653.jpeg?auto=compress&cs=tinysrgb&w=600', discipline: 'Tous niveaux', caracteristiques: ['Très expérimenté', 'Calme absolu', 'Taille 1.55m'] },
  ],

  instructeurs: [
    {
      nom: 'Marie-Ève Fontaine',
      titre: 'Directrice & Instructeure en chef',
      specialite: 'Saut d\'obstacles & Pédagogie jeunesse',
      bio: 'Cavalière depuis l\'âge de 4 ans, Marie-Ève a représenté le Canada en concours hippique international. Elle a fondé Écurie Bellerive pour partager son amour du cheval avec tous.',
      photo: 'https://images.pexels.com/photos/3822622/pexels-photo-3822622.jpeg?auto=compress&cs=tinysrgb&w=400',
      palmares: ['Championne provinciale CSO 2018', 'Médaille d\'or Jeux du Québec 2015', 'Brevet d\'État 2e degré'],
      annees: 22,
      citation: 'La connexion avec un cheval est une des plus belles choses qu\'on puisse vivre.',
    },
    {
      nom: 'Jacques Beaumont',
      titre: 'Instructeur Senior — Dressage',
      specialite: 'Dressage classique & Équitation de travail',
      bio: 'Formé à l\'École Nationale d\'Équitation de Saumur, Jacques apporte une expertise rare en dressage classique. Ses cours combinent tradition française et méthodes douces modernes.',
      photo: 'https://images.pexels.com/photos/5669619/pexels-photo-5669619.jpeg?auto=compress&cs=tinysrgb&w=400',
      palmares: ['Élève de Saumur 2006', 'Instructeur national FEQ', 'Formateur de formateurs'],
      annees: 16,
      citation: 'L\'équitation est une conversation silencieuse entre deux êtres.',
    },
  ],

  avis: [
    { texte: 'Mon fils a commencé à 6 ans avec Sultan. En deux ans, il est passé de "j\'ai peur des chevaux" à "je veux faire de la compétition". L\'équipe est tellement bienveillante avec les enfants!', auteur: 'Nathalie Côté', cours: 'Initiation', photo: 'https://images.pexels.com/photos/3763188/pexels-photo-3763188.jpeg?auto=compress&cs=tinysrgb&w=200', note: 5, depuis: 'Membre depuis 2 ans' },
    { texte: 'J\'ai recommencé l\'équitation à 45 ans après 20 ans d\'arrêt. Marie-Ève et son équipe m\'ont remis en confiance en quelques séances. Le cadre est magnifique, les chevaux superbes.', auteur: 'Pierre-Antoine Leroux', cours: 'Perfectionnement', photo: 'https://images.pexels.com/photos/5668858/pexels-photo-5668858.jpeg?auto=compress&cs=tinysrgb&w=200', note: 5, depuis: 'Membre depuis 1 an' },
    { texte: 'Le stage intensif obstacles a transformé ma technique. La vidéo-analyse avec Jacques est vraiment révélatrice. J\'ai décroché mon Galop 5 au premier essai!', auteur: 'Sofia Marchand', cours: 'Stage Obstacles', photo: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=200', note: 5, depuis: 'Membre depuis 3 ans' },
  ],

  abonnements: [
    { nom: 'Découverte', prix: '185$', periode: '/ mois', description: '4 cours par mois pour débuter votre aventure équestre.', inclus: ['4 cours collectifs', 'Équipement fourni', 'Accès aux écuries', 'Assurance incluse'], populaire: false },
    { nom: 'Cavalier', prix: '320$', periode: '/ mois', description: 'Notre formule phare pour progresser régulièrement.', inclus: ['8 cours collectifs', '1 cours semi-privé', 'Accès paddock libre', 'Évaluation trimestrielle', 'Pansage illimité', 'Accès soirées thématiques'], populaire: true },
    { nom: 'Champion', prix: '580$', periode: '/ mois', description: 'La formule complète pour viser la compétition.', inclus: ['Cours illimités', '2 cours privés / sem.', 'Préparation concours', 'Cheval dédié', 'Coach personnel', 'Hébergement cheval inclus'], populaire: false },
  ],

  evenements: [
    { titre: 'Journée Portes Ouvertes', date: '15 juillet 2027', description: 'Venez découvrir nos écuries, rencontrer nos chevaux et assister à une démonstration des instructeurs. Entrée gratuite!', type: 'Portes ouvertes' },
    { titre: 'Concours Interne — CSO', date: '9 août 2027', description: 'Notre traditionnel concours d\'obstacles annuel. Toutes les catégories de Galop 3 à Amateur. Trophées et surprises!', type: 'Compétition' },
    { titre: 'Stage de Noël', date: '22-26 décembre 2027', description: 'Cinq jours de stage intensif dans l\'ambiance feutrée de l\'hiver québécois. Places très limitées.', type: 'Stage' },
  ],

  palmares: [
    { annee: '2024', titre: 'Champion provincial CSO Amateur', discipline: 'Saut d\'obstacles' },
    { annee: '2023', titre: 'Coupe du Québec — 2e place', discipline: 'Dressage' },
    { annee: '2022', titre: 'Centre équestre de l\'année FEQ', discipline: 'Excellence pédagogique' },
    { annee: '2021', titre: 'Médaille d\'or Jeux équestres', discipline: 'Saut d\'obstacles' },
  ],

  faq: [
    { question: 'À partir de quel âge peut-on commencer l\'équitation?', reponse: 'Nous accueillons les enfants dès 5 ans en initiation sur nos poneys. Les cours réguliers commencent à 7 ans. Il n\'y a pas d\'âge maximum — nous avons des cavaliers qui ont commencé à 60 ans!' },
    { question: 'Dois-je avoir mon propre équipement?', reponse: 'Non! Casques, vestes de protection et bottes sont disponibles gratuitement à l\'Écurie. Pour les cours réguliers, nous recommandons d\'investir dans votre propre casque pour des raisons d\'hygiène.' },
    { question: 'Comment se déroule le premier cours?', reponse: 'Votre premier cours commence par une rencontre avec votre instructeur, une visite des écuries et la présentation de votre cheval. Vous apprendrez à le panser avant de monter pour la première fois en toute sécurité.' },
    { question: 'Proposez-vous des cours pour adultes débutants?', reponse: 'Absolument! Environ 40% de nos nouveaux cavaliers sont des adultes. Nos instructeurs sont formés pour travailler avec tous les âges. Beaucoup de nos membres adultes disent que l\'équitation est devenu leur passion principale!' },
    { question: 'Y a-t-il des soins apportés aux chevaux en dehors des cours?', reponse: 'Nos chevaux sont soignés 365 jours par an par notre équipe de palefreniers dévoués. Veterinaire, maréchal-ferrant et ostéopathe équin interviennent régulièrement. Le bien-être de nos chevaux est notre priorité absolue.' },
  ],

  adresse: '1250 chemin des Écuries',
  ville: 'Saint-Hippolyte, QC J8A 1A1',
  telephone: '(450) 555-0380',
  email: 'bonjour@ecurie-bellerive.ca',
  horaires: ['Lun – Ven : 8h – 20h', 'Samedi : 7h – 21h', 'Dimanche : 8h – 18h'],
  coordGoogleMaps: '',
  reseaux: { instagram: '#', facebook: '#', youtube: '#' },

  sections: [
    { id: 'hero',         actif: true, ordre: 1,  label: 'Entête + cheval au galop'   },
    { id: 'stats',        actif: true, ordre: 2,  label: 'Chiffres clés'            },
    { id: 'cours',        actif: true, ordre: 3,  label: 'Nos cours'                },
    { id: 'planning',     actif: true, ordre: 4,  label: 'Horaire des cours (add-on)' },
    { id: 'chevaux',      actif: true, ordre: 5,  label: 'Nos chevaux'              },
    { id: 'apropos',      actif: true, ordre: 6,  label: 'À propos de l\'écurie'    },
    { id: 'instructeurs', actif: true, ordre: 7,  label: 'Nos instructeurs'         },
    { id: 'palmares',     actif: true, ordre: 8,  label: 'Palmarès & Récompenses'   },
    { id: 'evenements',   actif: true, ordre: 9,  label: 'Événements à venir'       },
    { id: 'avis',         actif: true, ordre: 10,  label: 'Témoignages'              },
    { id: 'abonnements',  actif: true, ordre: 11, label: 'Formules & Tarifs'        },
    { id: 'sponsors',     actif: true, ordre: 12, label: 'Espace partenaires'       },
    { id: 'faq',          actif: true, ordre: 13, label: 'FAQ'                      },
    { id: 'contact',      actif: true, ordre: 14, label: 'Contact & Réservation'    },
  ],

  // Entête
  chevalActif: true,
  chevalImage: '',
  chevalTaille: 100,
  chevalDuree: 7,
  chevalPause: 5,
  chevalRepete: true,
  chevalAllerRetour: true,
  lueurStyle: 'doree',
  herbeActive: true,
  poussiereActive: true,
  noirceurPhoto: 68,
  choixNiveaux: ['Jamais monté', 'Débutant', 'Intermédiaire', 'Avancé', 'Compétition'],
  couleurFondAlt: '#f5f0e8',
  couleurOrFonce: '#a07840',
  couleurPied: '#0f0804',
  couleurCarte: '#fdf9f0',
  couleurCarte2: '#f5ede0',
  couleurFormulaire: '#ffffff',
  couleurTexteSombre: '#ffffff',
  couleurTexteBouton: '#ffffff',
  couleurDebutant: '#4a7c59',
  couleurIntermediaire: '#9a7a20',
  couleurAvance: '#8b2635',
  couleurCompetition: '#1a1a1a',
  couleurLueur: '#e8b45c',
  couleurPoussiere: '#b08e62',

  // Textes
  surNom: 'Centre Équestre',
  navAccueil: 'Accueil',
  navCours: 'Cours',
  navChevaux: 'Nos Chevaux',
  navInstructeurs: 'Instructeurs',
  navReserver: 'Réserver',
  boutonCoursTexte: 'Découvrir nos cours',
  boutonVisiteTexte: 'Réserver une visite',
  badgeFondee: 'Fondée en',
  badgeChevaux: 'Nos chevaux',
  badgeSuperficie: 'De prairies',
  coursSurtitre: 'Nos programmes',
  coursTitre: 'Trouvez votre',
  coursTitreAccent: 'programme idéal',
  coursBouton: 'Tous les cours →',
  reserverCoursTexte: 'Réserver ce cours',
  planningSurtitre: 'Planning',
  planningTitre: 'Horaire des',
  planningTitreAccent: 'cours',
  planningBouton: 'Réserver une place',
  chevauxSurtitre: 'Notre herd',
  chevauxTitre: 'Rencontrez nos',
  chevauxTitreAccent: 'compagnons',
  ageTexte: 'ans',
  aproposSurtitre: 'Notre histoire',
  aproposTitre: 'Bien plus qu\'une',
  aproposTitreAccent: 'écurie',
  medaillonTexte: 'Fondée',
  boutonEcurieTexte: 'Visiter l\'écurie',
  equipeSurtitre: 'L\'équipe',
  equipeTitre: 'Nos',
  equipeTitreAccent: 'instructeurs',
  anneesTexte: 'ans d\'expérience',
  savoirTexte: 'En savoir plus ↓',
  masquerTexte: '↑ Masquer',
  palmaresSurtitre: 'Nos titres',
  palmaresTitre: 'Notre',
  palmaresTitreAccent: 'palmarès',
  agendaSurtitre: 'Agenda',
  agendaTitre: 'Événements à',
  agendaTitreAccent: 'venir',
  agendaBouton: 'S\'inscrire →',
  inscrireTexte: 'S\'inscrire',
  avisSurtitre: 'Témoignages',
  avisTitre: 'Ils ont',
  avisTitreAccent: 'vécu l\'aventure',
  formulesSurtitre: 'Formules',
  formulesTitre: 'Votre',
  formulesTitreAccent: 'abonnement',
  formulesTitreFin: 'équestre',
  formuleEtiquette: 'Formule',
  populaireTexte: '🏆 PLUS POPULAIRE',
  abonnerTexte: 'S\'abonner →',
  selectionnerTexte: 'Sélectionner →',
  partenairesTitre: 'Nos partenaires',
  faqSurtitre: 'FAQ',
  faqTitre: 'Vos',
  faqTitreAccent: 'questions',
  contactSurtitre: 'Nous trouver',
  contactTitre: 'Venez nous',
  contactTitreAccent: 'rencontrer',
  adresseLabel: 'Adresse',
  telephoneLabel: 'Téléphone',
  courrielLabel: 'Courriel',
  horairesLabel: 'Heures d\'ouverture',
  formulaireTitre: 'Réservation ou contact',
  champPrenom: 'Prénom',
  champNom: 'Nom',
  champEmail: 'Email',
  champTelephone: 'Téléphone',
  champCours: 'Cours souhaité',
  champCoursChoix: 'Choisir un cours...',
  choixVisite: 'Visite de l\'écurie',
  champNiveau: 'Niveau actuel',
  champNiveauChoix: 'Votre niveau...',
  champMessage: 'Message',
  champMessageExemple: 'Âge, objectifs, questions sur nos chevaux...',
  formulaireBouton: '🐎 Envoyer ma demande',
  succesTitre: 'Message envoyé!',
  succesTexte: 'À très bientôt à l\'écurie!',
  piedNavigation: 'Navigation',
  piedLienCours: 'Nos Cours',
  piedLienContact: 'Contact',
  piedCours: 'Cours',
  piedContact: 'Contact',
  piedDevise: '🐎 Fièrement équestre',
  piedDroits: 'Tous droits réservés',
};

// ─── LECTURE DES RÉGLAGES ─────────────────────────────────────────────────────

const chaine = (v: any) => (typeof v === 'string' ? v : '');
// Certains anciens réglages ont été enregistrés comme objets à clés numériques
const tableau = (l: any): any[] => (Array.isArray(l) ? l : l && typeof l === 'object' ? Object.values(l) : []);
const objets = (l: any) => tableau(l).filter((x: any) => x && typeof x === 'object');
const chaines = (l: any): string[] => tableau(l).filter(x => typeof x === 'string');
const couleurOu = (v: any, def: string) => (/^#[0-9a-fA-F]{6}$/.test(chaine(v)) ? v : def);
const champsTexte = (x: any, cles: string[]) => Object.fromEntries(cles.map(k => [k, chaine(x[k])])) as any;
function entre(v: any, min: number, max: number) { return Math.max(min, Math.min(max, Math.round(Number(v) || 0))); }
const NIVEAUX: CoursEquitation['niveau'][] = ['Débutant', 'Intermédiaire', 'Avancé', 'Compétition'];

export const COULEURS_EQUITATION = ['couleurFond', 'couleurFondAlt', 'couleurTexte', 'couleurBordeaux', 'couleurOr', 'couleurOrFonce', 'couleurPrairie', 'couleurFondSombre', 'couleurPied', 'couleurCarte', 'couleurCarte2', 'couleurFormulaire', 'couleurTexteSombre', 'couleurTexteBouton', 'couleurDebutant', 'couleurIntermediaire', 'couleurAvance', 'couleurCompetition', 'couleurLueur', 'couleurPoussiere'] as const;

export function completerEquitation(c: any): ConfigEquitation {
  const d = CONFIG_EQUITATION_DEFAUT;
  const src: any = c && typeof c === 'object' ? { ...c } : {};
  for (const k of ['stats', 'cours', 'chevaux', 'instructeurs', 'avis', 'abonnements', 'evenements', 'faq', 'palmares', 'horaires', 'choixNiveaux']) {
    if (src[k] !== undefined && src[k] !== null) src[k] = tableau(src[k]);
  }
  const r = completer(d, src);
  const couleurs = Object.fromEntries(COULEURS_EQUITATION.map(k => [k, couleurOu(r[k], d[k])])) as Pick<ConfigEquitation, typeof COULEURS_EQUITATION[number]>;

  const gardees: SectionConfig[] = objets(r.sections).filter((s: any) => d.sections.some(k => k.id === s.id))
    .map((s: any) => ({ id: s.id, actif: s.actif !== false, ordre: Number(s.ordre) || 0, label: d.sections.find(k => k.id === s.id)!.label }));
  const ordreMax = Math.max(0, ...gardees.map(s => s.ordre));
  // l'horaire se place après les cours, les partenaires avant la FAQ
  const place = (id: string, repli: number) => {
    const cours = gardees.find(s => s.id === 'cours');
    const faq = gardees.find(s => s.id === 'faq');
    if (id === 'planning' && cours) return cours.ordre + 0.5;
    if (id === 'sponsors' && faq) return faq.ordre - 0.5;
    return repli;
  };
  const sections = !gardees.length ? d.sections : [
    ...gardees,
    ...d.sections.filter(k => !gardees.some(s => s.id === k.id)).map((k, i) => ({ ...k, ordre: place(k.id, ordreMax + i + 1) })),
  ];

  return {
    ...r,
    ...couleurs,
    // ancienne carte d'exemple (coordonnées inventées) : on la remplace par l'adresse
    coordGoogleMaps: r.coordGoogleMaps === ANCIENNE_CARTE ? '' : r.coordGoogleMaps,
    lueurStyle: r.lueurStyle === 'aucune' ? 'aucune' : 'doree',
    chevalTaille: entre(r.chevalTaille, 50, 200),
    chevalDuree: entre(r.chevalDuree, 3, 20),
    chevalPause: entre(r.chevalPause, 0, 60),
    noirceurPhoto: entre(r.noirceurPhoto, 0, 90),
    sections,
    stats: objets(r.stats).map(x => champsTexte(x, ['valeur', 'label', 'icone'])),
    cours: objets(r.cours).map(x => ({ ...champsTexte(x, ['titre', 'description', 'photo', 'age', 'duree', 'prix']), niveau: NIVEAUX.includes(x.niveau) ? x.niveau : 'Débutant', inclus: chaines(x.inclus), disciplines: chaines(x.disciplines) })),
    chevaux: objets(r.chevaux).map(x => ({ ...champsTexte(x, ['nom', 'race', 'description', 'photo', 'discipline']), age: entre(x.age, 0, 60), caracteristiques: chaines(x.caracteristiques) })),
    instructeurs: objets(r.instructeurs).map(x => ({ ...champsTexte(x, ['nom', 'titre', 'specialite', 'bio', 'photo', 'citation']), annees: entre(x.annees, 0, 80), palmares: chaines(x.palmares) })),
    avis: objets(r.avis).map(x => ({ ...champsTexte(x, ['texte', 'auteur', 'cours', 'photo', 'depuis']), note: entre(x.note, 0, 5) })),
    abonnements: objets(r.abonnements).map(x => ({ ...champsTexte(x, ['nom', 'prix', 'periode', 'description']), inclus: chaines(x.inclus), populaire: x.populaire === true })),
    evenements: objets(r.evenements).map(x => champsTexte(x, ['titre', 'date', 'description', 'type'])),
    faq: objets(r.faq).map(x => champsTexte(x, ['question', 'reponse'])),
    palmares: objets(r.palmares).map(x => champsTexte(x, ['annee', 'titre', 'discipline'])),
    horaires: chaines(r.horaires),
    choixNiveaux: chaines(r.choixNiveaux),
    reseaux: { instagram: chaine(r.reseaux?.instagram), facebook: chaine(r.reseaux?.facebook), youtube: chaine(r.reseaux?.youtube) },
  };
}

// config.equitation, sinon les anciens réglages enregistrés directement à la racine
export function lireConfigEquitation(config: any) {
  if (config?.equitation) return config.equitation;
  return typeof config?.nomCentre === 'string' ? config : undefined;
}

// Carte : générée depuis l'adresse, ou lien Google Maps saisi par le gestionnaire
export function urlCarte(c: ConfigEquitation): string {
  const saisi = (c.coordGoogleMaps || '').trim();
  const lien = saisi.match(/src=["']([^"']+)["']/)?.[1] || saisi;
  if (/^https:\/\/((www|maps)\.)?google\.(com|ca)\/maps/i.test(lien)) return lien;
  const adresse = [c.adresse, c.ville].filter(Boolean).join(', ');
  return adresse ? `https://www.google.com/maps?q=${encodeURIComponent(adresse)}&output=embed` : '';
}

// ─── HELPERS ──────────────────────────────────────────────────────────────────

const TITRE = "'Playfair Display', serif";
const TEXTE = "'Lato', sans-serif";
const SCRIPT = "'Dancing Script', cursive";
const fondImage = (url: string) => (url ? `url("${url.replace(/["\\\n\r]/g, encodeURIComponent)}")` : undefined);
const numero = (t: string) => `tel:${(t || '').replace(/[^0-9+]/g, '')}`;

// Cellulaire ou tablette : le numéro peut être composé d'un toucher
function useTactile() {
  const [tactile, setTactile] = useState(false);
  useEffect(() => { if (typeof window.matchMedia === 'function') setTactile(window.matchMedia('(pointer: coarse)').matches); }, []);
  return tactile;
}

function useReveal(t = 0.02) {
  const ref = useRef<HTMLDivElement>(null);
  const [vis, setVis] = useState(false);
  useEffect(() => {
    if (!ref.current || typeof IntersectionObserver === 'undefined') { setVis(true); return; }
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVis(true); obs.disconnect(); } }, { threshold: t });
    obs.observe(ref.current);
    return () => obs.disconnect();
  }, [t]);
  return { ref, vis };
}

interface Ctx { config: ConfigEquitation; mobile: boolean; largeur: number; tactile: boolean; isPreview?: boolean; }
type Choix = string | null;
type Aller = (page: string, choix?: Choix) => void;

const marge = (mobile: boolean): React.CSSProperties => ({ padding: mobile ? '60px 20px' : '100px 48px' });
const nomCours = (c: CoursEquitation) => `${c.titre}${c.prix ? ` — ${c.prix}` : ''}`;
const nomFormule = (config: ConfigEquitation, f: FormulaireAbonnement) => `${config.formuleEtiquette} ${f.nom}${f.prix ? ` — ${f.prix} ${f.periode}`.trimEnd() : ''}`;
const nomEvenement = (e: EvenementEquitation) => `${e.titre}${e.date ? ` — ${e.date}` : ''}`;

function Surtitre({ texte, couleur, bas = 14 }: { texte: string; couleur: string; bas?: number }) {
  return texte ? <p style={{ fontFamily: TEXTE, fontSize: 11, fontWeight: 900, color: couleur, letterSpacing: '0.25em', textTransform: 'uppercase', marginBottom: bas }}>{texte}</p> : null;
}
const titre2 = (couleur: string, taille = 'clamp(28px,4vw,56px)'): React.CSSProperties => ({ fontFamily: TITRE, fontSize: taille, fontWeight: 800, color: couleur, lineHeight: 1.1 });
const Accent = ({ texte, couleur }: { texte: string; couleur: string }) => <em style={{ fontStyle: 'italic', color: couleur }}>{texte}</em>;
const zoom = (url: string, alt: string, style?: React.CSSProperties) => (url ? <img className="veq-zoom" src={url} alt={alt} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', ...style }} /> : null);

function getStyle(c: ConfigEquitation) {
  const t = c.couleurTexte, or = c.couleurOr, br = c.couleurBordeaux;
  const niveau = (nom: string, col: string) => `.veq-niveau-${nom}{background:${voile(col, '26')};color:${col};border:1px solid ${voile(col, '4d')};}`;
  // :where() = priorité nulle, pour ne pas écraser le style des add-ons
  return `
    :where(.veq) *, :where(.veq) { box-sizing:border-box; margin:0; padding:0; }
    .veq [id^="veq-"] { scroll-margin-top:80px; }
    @keyframes veq-monte { from{opacity:0;transform:translateY(28px)} to{opacity:1;transform:translateY(0)} }
    @keyframes veq-ruban { from{transform:rotate(-12deg) scale(0);opacity:0} to{transform:rotate(-12deg) scale(1);opacity:1} }
    @keyframes veq-pouls { 0%,100%{transform:scale(1)} 50%{transform:scale(1.03)} }
    @keyframes veq-vent { 0%,100%{transform:skewX(-5deg)} 50%{transform:skewX(7deg)} }
    .veq-touffe { transform-box:fill-box; transform-origin:50% 100%; animation-name:veq-vent; animation-timing-function:ease-in-out; animation-iteration-count:infinite; }
    .veq-rv { opacity:0; transform:translateY(32px); transition:opacity .9s,transform .9s; }
    .veq-rvl { opacity:0; transform:translateX(-44px); transition:opacity .9s,transform .9s; }
    .veq-rvr { opacity:0; transform:translateX(44px); transition:opacity .9s,transform .9s; }
    .veq-rv.vis, .veq-rvl.vis, .veq-rvr.vis { opacity:1; transform:none; }
    .veq-plein { display:inline-block; text-align:center; text-decoration:none; background:${br}; color:${c.couleurTexteBouton}; border:none; padding:15px 38px; font-family:${TEXTE}; font-size:13px; font-weight:900; letter-spacing:.12em; text-transform:uppercase; cursor:pointer; border-radius:2px; transition:filter .25s,transform .2s,box-shadow .3s; box-shadow:0 4px 20px ${br}50; }
    .veq-plein:hover { filter:brightness(1.15); transform:translateY(-2px); box-shadow:0 8px 32px ${br}70; }
    span.veq-plein { cursor:default; }
    .veq-contour { background:transparent; color:${or}; border:1.5px solid ${or}; padding:14px 36px; font-family:${TEXTE}; font-size:13px; font-weight:900; letter-spacing:.12em; text-transform:uppercase; cursor:pointer; border-radius:2px; transition:all .25s; }
    .veq-contour:hover { background:${or}18; transform:translateY(-2px); }
    .veq-contour-sombre { color:${voile(c.couleurTexteSombre, 'b3')}; border-color:${voile(c.couleurTexteSombre, '33')}; }
    .veq-lien { font-family:${TEXTE}; font-size:11px; font-weight:900; letter-spacing:.2em; text-transform:uppercase; color:${voile(c.couleurTexteSombre, 'cc')}; cursor:pointer; background:none; border:none; transition:color .2s; position:relative; white-space:nowrap; }
    .veq-lien::after { content:''; position:absolute; bottom:-3px; left:0; right:0; height:1.5px; background:${or}; transform:scaleX(0); transition:transform .3s; }
    .veq-lien:hover, .veq-lien.actif { color:${or}; }
    .veq-lien:hover::after, .veq-lien.actif::after { transform:scaleX(1); }
    .veq-cuir { background:linear-gradient(145deg, ${c.couleurCarte}, ${c.couleurCarte2}); border:1px solid ${voile(or, '40')}; box-shadow:0 2px 12px rgba(0,0,0,.06); border-radius:4px; min-width:0; }
    .veq-cours { overflow:hidden; transition:transform .4s,box-shadow .4s; }
    .veq-cours:hover { transform:translateY(-8px); box-shadow:0 24px 60px rgba(0,0,0,.15); }
    .veq-avis { transition:transform .3s,box-shadow .3s; }
    .veq-avis:hover { transform:translateY(-4px); box-shadow:0 16px 48px rgba(0,0,0,.1); }
    .veq-evenement { transition:transform .2s,box-shadow .2s; }
    .veq-evenement:hover { transform:translateX(6px); box-shadow:0 8px 32px rgba(0,0,0,.1); }
    .veq-zoom { transition:transform .6s,filter .5s; }
    .veq-zoom:hover { transform:scale(1.05); }
    .veq-faq { width:100%; background:none; border:none; cursor:pointer; padding:20px 0; display:flex; justify-content:space-between; align-items:center; gap:14px; font-family:${TITRE}; font-size:17px; font-weight:500; color:${t}; text-align:left; border-bottom:1px solid ${voile(t, '14')}; transition:color .2s; }
    .veq-faq:hover { color:${br}; }
    .veq-form .evend-addon-contact > div { border-left:none !important; border-right:none !important; border-bottom:none !important; border-radius:0 !important; }
    .veq-form .evend-addon-contact .ea-inp { background:${c.couleurFormulaire}; border-top:none; border-left:none; border-right:none; border-bottom:1.5px solid ${voile(t, '26')}; border-radius:0; }
    .veq-form .evend-addon-contact .ea-inp:focus { border-bottom-color:${br}; }
    .veq-pied { display:block; background:none; border:none; padding:0; text-align:left; text-decoration:none; font-family:${TEXTE}; font-size:13px; color:${voile(c.couleurTexteSombre, '73')}; margin-bottom:8px; transition:color .2s; }
    button.veq-pied, a.veq-pied { cursor:pointer; }
    button.veq-pied:hover, a.veq-pied:hover { color:${or}; }
    .veq-social { width:36px; height:36px; background:${voile(c.couleurTexteSombre, '0f')}; border:1px solid ${or}20; border-radius:2px; display:flex; align-items:center; justify-content:center; font-size:15px; text-decoration:none; transition:border-color .2s; }
    a.veq-social:hover { border-color:${or}; }
    ${niveau('debutant', c.couleurDebutant)}${niveau('intermediaire', c.couleurIntermediaire)}${niveau('avance', c.couleurAvance)}${niveau('competition', c.couleurCompetition)}
    @media (prefers-reduced-motion: reduce) { .veq * { animation:none !important; transition:none !important; } .veq-rv, .veq-rvl, .veq-rvr { opacity:1; transform:none; } }
  `;
}

// ─── CHEVAL AU GALOP (traversée), LUEUR ET POUSSIÈRE ──────────────────────────

export const CHEVAL_DEFAUT = '/vitrine/cheval-galop.webp';
const CHEVAL_FIXE = '/vitrine/cheval-fixe.webp';
const RATIO_CHEVAL = 464 / 520;

export const largeurCheval = (largeur: number, taille: number) => Math.round(Math.max(150, Math.min(330, largeur * 0.24)) * entre(taille, 50, 200) / 100);

function ChevalGalop({ config, largeur }: { config: ConfigEquitation; largeur: number }) {
  const scene = useRef<HTMLDivElement>(null);
  const bete = useRef<HTMLDivElement>(null);
  const image = useRef<HTMLImageElement>(null);
  const toile = useRef<HTMLCanvasElement>(null);
  const [calme, setCalme] = useState(false);
  const src = (config.chevalImage || '').trim() || CHEVAL_DEFAUT;
  const l = largeurCheval(largeur, config.chevalTaille);
  const duree = entre(config.chevalDuree, 3, 20) * 1000;
  const pause = entre(config.chevalPause, 0, 60) * 1000;
  const { chevalRepete, chevalAllerRetour, poussiereActive, couleurPoussiere } = config;

  useEffect(() => {
    const m = typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    setCalme(!!m?.matches);
  }, []);

  useEffect(() => {
    const zone = scene.current, el = bete.current, img = image.current, cv = toile.current;
    if (calme || !zone || !el || !img || !cv) return;
    const ctx = cv.getContext('2d');
    type Grain = { x: number; y: number; vx: number; vy: number; age: number; vie: number; r: number };
    let grains: Grain[] = [];
    let trame = 0, visible = true, avant = 0, ecoule = -900, sens = 1, passages = 0;
    const dessiner = (t: number) => {
      trame = requestAnimationFrame(dessiner);
      const dt = avant ? Math.min(50, t - avant) : 16;
      avant = t;
      if (!visible) return;
      const W = zone.clientWidth, H = zone.clientHeight;
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
      const fini = !chevalRepete && passages > 0;
      if (!fini) ecoule += dt;
      const enCourse = !fini && ecoule >= 0 && ecoule <= duree;
      if (enCourse) {
        const p = ecoule / duree;
        const x = sens > 0 ? -l + (W + l) * p : W - (W + l) * p;
        el.style.visibility = 'visible';
        el.style.transform = `translate3d(${x}px,0,0)`;
        img.style.transform = sens > 0 ? 'none' : 'scaleX(-1)';
        if (poussiereActive) {
          const sabots = sens > 0 ? x + l * 0.28 : x + l * 0.72;
          for (let i = 0; i < 3; i++) {
            grains.push({ x: sabots + (Math.random() - 0.5) * l * 0.35, y: H - 14 - Math.random() * 10, vx: -sens * (0.5 + Math.random() * 2), vy: -Math.random() * 0.9, age: 0, vie: 700 + Math.random() * 700, r: (4 + Math.random() * 9) * (l / 300) });
          }
        }
      } else {
        el.style.visibility = 'hidden';
        if (!fini && ecoule > duree + pause) {
          ecoule = 0;
          passages += 1;
          if (chevalAllerRetour) sens = -sens;
        } else if (!chevalRepete && ecoule > duree) {
          passages += 1;
        }
      }
      if (!ctx) return;
      ctx.clearRect(0, 0, W, H);
      grains = grains.filter(g => (g.age += dt) < g.vie).slice(-240);
      for (const g of grains) {
        const k = dt / 16;
        g.x += g.vx * k; g.y += g.vy * k; g.r += 0.28 * k; g.vx *= 0.985;
        const a = 0.34 * (1 - g.age / g.vie);
        const halo = ctx.createRadialGradient(g.x, g.y, 0, g.x, g.y, g.r);
        halo.addColorStop(0, couleurPoussiere);
        halo.addColorStop(1, `${couleurPoussiere}00`);
        ctx.globalAlpha = a;
        ctx.fillStyle = halo;
        ctx.beginPath(); ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    };
    trame = requestAnimationFrame(dessiner);
    const obs = typeof IntersectionObserver !== 'undefined' ? new IntersectionObserver(([e]) => { visible = e.isIntersecting; }) : null;
    obs?.observe(zone);
    return () => { cancelAnimationFrame(trame); obs?.disconnect(); };
  }, [calme, l, duree, pause, chevalRepete, chevalAllerRetour, poussiereActive, couleurPoussiere]);

  const h = Math.round(l * RATIO_CHEVAL);
  const fixe = calme && src === CHEVAL_DEFAUT ? CHEVAL_FIXE : src;
  return (
    <div ref={scene} data-cheval aria-hidden="true" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: h + 70, overflow: 'hidden', pointerEvents: 'none', zIndex: 0 }}>
      <canvas ref={toile} style={{ position: 'absolute', inset: 0, zIndex: 2 }} />
      <div ref={bete} style={{ position: 'absolute', left: 0, bottom: 14, width: l, willChange: 'transform', zIndex: 1, visibility: calme ? 'visible' : 'hidden', transform: calme ? `translate3d(${Math.max(0, largeur - l - 24)}px,0,0)` : undefined }}>
        {config.lueurStyle === 'doree' && (
          <div data-lueur style={{ position: 'absolute', left: '-35%', right: '-35%', top: '-18%', bottom: '-22%', background: `radial-gradient(ellipse at center, ${config.couleurLueur}a6 0%, ${config.couleurLueur}55 35%, ${config.couleurLueur}00 70%)` }} />
        )}
        <div style={{ position: 'absolute', left: '18%', right: '14%', bottom: -5, height: 14, borderRadius: '50%', background: 'rgba(0,0,0,.4)', filter: 'blur(7px)' }} />
        <img ref={image} src={fixe} alt="" style={{ display: 'block', width: '100%', height: 'auto', position: 'relative' }} />
      </div>
    </div>
  );
}

// ─── HERBE ────────────────────────────────────────────────────────────────────

// Hasard répétable : l'herbe ne change pas à chaque affichage
const hasard = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

const melange = (a: string, b: string, p: number) => {
  const v = (c: string, i: number) => parseInt(c.slice(1 + i * 2, 3 + i * 2), 16);
  return `#${[0, 1, 2].map(i => Math.round(v(a, i) * (1 - p) + v(b, i) * p).toString(16).padStart(2, '0')).join('')}`;
};

function Herbe({ largeur, couleur, reflet, devant }: { largeur: number; couleur: string; reflet: string; devant: boolean }) {
  const hauteur = devant ? 38 : 92;
  const W = Math.max(320, Math.round(largeur / 40) * 40);
  const touffes = useMemo(() => {
    const couches = devant
      ? [{ pas: 15, h: [10, 30], teinte: melange(couleur, reflet, 0.12), g: 900 }]
      : [{ pas: 24, h: [38, 84], teinte: melange(couleur, '#000000', 0.45), g: 100 }, { pas: 20, h: [24, 58], teinte: melange(couleur, '#000000', 0.15), g: 500 }];
    return couches.flatMap((c, k) => Array.from({ length: Math.ceil(W / c.pas) + 1 }, (_, i) => {
      const n = c.g + i * 17;
      const x = i * c.pas + (hasard(n) - 0.5) * c.pas;
      const brins = Array.from({ length: 6 }, (_, j) => {
        const bx = x + (hasard(n + j * 3 + 1) - 0.5) * c.pas * 0.9;
        const bh = c.h[0] + hasard(n + j * 3 + 2) * (c.h[1] - c.h[0]);
        const penche = (hasard(n + j * 3 + 3) - 0.5) * bh * 0.9;
        const ep = 1.6 + hasard(n + j) * 1.8;
        return `M${(bx - ep).toFixed(1)} ${hauteur}Q${(bx - ep * 0.3 + penche * 0.15).toFixed(1)} ${(hauteur - bh * 0.62).toFixed(1)} ${(bx + penche).toFixed(1)} ${(hauteur - bh).toFixed(1)}Q${(bx + ep * 0.5 + penche * 0.2).toFixed(1)} ${(hauteur - bh * 0.55).toFixed(1)} ${(bx + ep).toFixed(1)} ${hauteur}Z`;
      }).join('');
      return { cle: `${k}-${i}`, d: brins, teinte: c.teinte, delai: -((x / 260) + k * 0.7).toFixed(2), duree: 3.4 + k * 0.5, epi: hasard(n + 40) > 0.82 ? { x: x + (hasard(n + 41) - 0.5) * 12, y: hauteur - c.h[1] * 0.82 } : null };
    }));
  }, [W, couleur, reflet, devant, hauteur]);

  return (
    <svg data-herbe={devant ? 'avant' : 'arriere'} aria-hidden="true" width="100%" height={hauteur} viewBox={`0 0 ${W} ${hauteur}`} preserveAspectRatio="xMidYMax slice" style={{ position: 'absolute', left: 0, bottom: 0, pointerEvents: 'none', display: 'block' }}>
      {touffes.map(t => (
        <g key={t.cle} className="veq-touffe" style={{ animationDuration: `${t.duree}s`, animationDelay: `${t.delai}s` }}>
          <path d={t.d} fill={t.teinte} />
          {t.epi && !devant && <ellipse cx={t.epi.x} cy={t.epi.y} rx="1.8" ry="5" fill={reflet} opacity="0.75" />}
        </g>
      ))}
    </svg>
  );
}


// ─── HERO ─────────────────────────────────────────────────────────────────────

function SectionHero({ config, mobile, largeur, isPreview, aller }: Ctx & { aller: Aller }) {
  const or = config.couleurOr, cf = config.couleurFondSombre, ts = config.couleurTexteSombre;
  const long = Math.max(1, ...`${config.tagline} ${config.sousTagline}`.split(/\s+|(?<=-)/).map(m => m.length));
  const place = Math.min(largeur, 1320) - (mobile ? 40 : 96);
  const taille = Math.max(28, Math.min(110, Math.max(52, largeur * 0.085), Math.floor(place / (long * 0.56))));
  // place réservée au bas pour que le cheval ne cache pas les boutons
  const bas = config.chevalActif ? Math.round(largeurCheval(largeur, config.chevalTaille) * RATIO_CHEVAL * (mobile ? 0.95 : largeur < 1100 ? 0.65 : 0.2)) : 30;
  const badges = [['🏇', config.fondee, config.badgeFondee], ['🐎', config.nbChevaux, config.badgeChevaux], ['🌿', config.superficie, config.badgeSuperficie]].filter(b => b[1]);

  return (
    <section style={{ background: cf, minHeight: isPreview ? 700 : '100vh', position: 'relative', overflow: 'hidden', display: 'flex', flexDirection: 'column', paddingTop: 70 }}>
      <div style={{ position: 'absolute', inset: 0, backgroundImage: fondImage(config.photoHero), backgroundSize: 'cover', backgroundPosition: 'center 30%', filter: `brightness(${(100 - config.noirceurPhoto) / 100})` }} />
      <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(180deg, transparent 20%, ${voile(cf, 'aa')} 60%, ${cf} 100%)` }} />
      <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(90deg, ${voile(cf, 'dd')} 0%, transparent 55%)` }} />

      {config.herbeActive && <Herbe largeur={largeur} couleur={config.couleurPrairie} reflet={or} devant={false} />}
      {config.chevalActif && <ChevalGalop config={config} largeur={largeur} />}
      {config.herbeActive && <Herbe largeur={largeur} couleur={config.couleurPrairie} reflet={or} devant />}

      <div style={{ flex: 1, position: 'relative', display: 'flex', alignItems: 'center' }}>
        <div style={{ maxWidth: 1320, margin: '0 auto', padding: mobile ? `48px 20px ${bas}px` : `60px 48px ${60 + bas}px`, width: '100%' }}>
          <p style={{ fontFamily: SCRIPT, fontSize: 20, color: or, letterSpacing: '0.04em', marginBottom: 16, animation: 'veq-monte .8s ease both' }}>🐎 {config.nomCentre}</p>
          <h1 style={{ fontFamily: TITRE, fontSize: taille, fontWeight: 800, color: ts, lineHeight: 0.92, letterSpacing: '-0.02em', marginBottom: 20, animation: 'veq-monte .9s .1s ease both' }}>
            {config.tagline}<br /><Accent texte={config.sousTagline} couleur={or} />
          </h1>
          <p style={{ fontFamily: TEXTE, fontSize: 16, color: voile(ts, 'a6'), lineHeight: 1.9, maxWidth: 520, marginBottom: mobile ? 28 : 44, animation: 'veq-monte .9s .2s ease both' }}>{config.descriptionHero}</p>
          <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', animation: 'veq-monte .9s .3s ease both' }}>
            {config.cours.length > 0 && <button type="button" className="veq-plein" onClick={() => aller('cours-page')}>{config.boutonCoursTexte}</button>}
            {config.boutonVisiteTexte && <button type="button" className="veq-contour" onClick={() => aller('contact-page', config.choixVisite)}>{config.boutonVisiteTexte}</button>}
          </div>
          <div style={{ display: 'flex', gap: mobile ? 18 : 28, marginTop: mobile ? 32 : 52, flexWrap: 'wrap', animation: 'veq-monte .9s .4s ease both' }}>
            {badges.map(([ico, val, label], i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontSize: 22 }}>{ico}</span>
                <div>
                  <p style={{ fontFamily: TITRE, fontSize: 18, fontWeight: 700, color: or, lineHeight: 1.1 }}>{val}</p>
                  <p style={{ fontFamily: TEXTE, fontSize: 10, color: voile(ts, '73'), letterSpacing: '0.1em', textTransform: 'uppercase' }}>{label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── CHIFFRES ─────────────────────────────────────────────────────────────────

function SectionStats({ config, mobile }: Ctx) {
  const rv = useReveal();
  const n = config.stats.length;
  if (!n) return null;
  const t = config.couleurTexte;
  return (
    <section style={{ background: config.couleurFond, padding: mobile ? '60px 20px' : '80px 48px' }}>
      <div ref={rv.ref} className={`veq-rv${rv.vis ? ' vis' : ''}`} style={{ maxWidth: 1320, margin: '0 auto', display: 'grid', gridTemplateColumns: `repeat(${Math.min(n, mobile ? 2 : 4)},minmax(0,1fr))`, gap: 2, background: voile(t, '0f') }}>
        {config.stats.map((s, i) => (
          <div key={i} style={{ background: config.couleurFond, padding: mobile ? '32px 8px' : '40px 20px', textAlign: 'center' }}>
            <div style={{ fontSize: 36, marginBottom: 12, animation: `veq-pouls 3s ${i * 0.5}s ease-in-out infinite` }}>{s.icone}</div>
            <p style={{ fontFamily: TITRE, fontSize: 'clamp(32px,4vw,56px)', fontWeight: 800, color: config.couleurBordeaux, lineHeight: 1, marginBottom: 8 }}>{s.valeur}</p>
            <p style={{ fontFamily: TEXTE, fontSize: 12, color: voile(t, '80'), letterSpacing: '0.1em', textTransform: 'uppercase', fontWeight: 700 }}>{s.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

// ─── COURS ────────────────────────────────────────────────────────────────────

const CLASSE_NIVEAU = { 'Débutant': 'debutant', 'Intermédiaire': 'intermediaire', 'Avancé': 'avance', 'Compétition': 'competition' } as const;

function SectionCours({ config, mobile, aller, tous }: Ctx & { aller: Aller; tous?: boolean }) {
  const rv = useReveal();
  const cb = config.couleurBordeaux, co = config.couleurOr, t = config.couleurTexte;
  if (!config.cours.length) return null;
  return (
    <section id="veq-cours" style={{ background: config.couleurFondAlt, ...marge(mobile) }}>
      <div ref={rv.ref} className={`veq-rv${rv.vis ? ' vis' : ''}`} style={{ maxWidth: 1320, margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 20, flexWrap: 'wrap', marginBottom: mobile ? 32 : 56 }}>
          <div>
            <Surtitre texte={config.coursSurtitre} couleur={cb} />
            <h2 style={titre2(t)}>{config.coursTitre} <Accent texte={config.coursTitreAccent} couleur={cb} /></h2>
          </div>
          {!tous && config.coursBouton && <button type="button" className="veq-contour" onClick={() => aller('cours-page')}>{config.coursBouton}</button>}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(min(300px,100%),1fr))', gap: 24 }}>
          {config.cours.map((c, i) => (
            <div key={i} className="veq-cuir veq-cours" style={{ display: 'flex', flexDirection: 'column' }}>
              <div style={{ height: 220, overflow: 'hidden', position: 'relative', flexShrink: 0 }}>
                {zoom(c.photo, c.titre)}
                {c.prix && <div style={{ position: 'absolute', top: 14, right: 14, background: cb, color: config.couleurTexteBouton, padding: '8px 14px', fontFamily: TITRE, fontSize: 18, fontWeight: 700 }}>{c.prix}</div>}
                <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 40, background: `linear-gradient(to top, ${config.couleurCarte}, transparent)`, pointerEvents: 'none' }} />
              </div>
              <div style={{ padding: '20px 24px 28px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
                  <span className={`veq-niveau-${CLASSE_NIVEAU[c.niveau]}`} style={{ fontFamily: TEXTE, fontSize: 10, fontWeight: 900, letterSpacing: '0.08em', textTransform: 'uppercase', padding: '3px 10px', borderRadius: 20 }}>{c.niveau}</span>
                  <span style={{ fontFamily: TEXTE, fontSize: 11, color: voile(t, '66'), fontWeight: 700 }}>⏱ {[c.duree, c.age].filter(Boolean).join(' · ')}</span>
                </div>
                <h3 style={{ fontFamily: TITRE, fontSize: 20, fontWeight: 700, color: t, marginBottom: 10, lineHeight: 1.25 }}>{c.titre}</h3>
                <p style={{ fontFamily: TEXTE, fontSize: 13, color: voile(t, '8c'), lineHeight: 1.7, marginBottom: 16 }}>{c.description}</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 16 }}>
                  {c.disciplines.map((d, j) => <span key={j} style={{ fontFamily: TEXTE, fontSize: 10, padding: '3px 9px', background: `${co}18`, border: `1px solid ${co}35`, color: t, fontWeight: 700 }}>🐴 {d}</span>)}
                </div>
                <div style={{ borderTop: `1px solid ${voile(t, '12')}`, paddingTop: 14, marginBottom: 18, flex: 1 }}>
                  {c.inclus.map((item, j) => (
                    <p key={j} style={{ fontFamily: TEXTE, fontSize: 12, color: voile(t, '80'), marginBottom: 5, display: 'flex', alignItems: 'center', gap: 7 }}>
                      <span style={{ color: cb, fontSize: 10 }}>✓</span>{item}
                    </p>
                  ))}
                </div>
                <button type="button" className="veq-plein" style={{ width: '100%', padding: 12 }} onClick={() => aller('contact-page', nomCours(c))}>{config.reserverCoursTexte}</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── CHEVAUX (carrousel) ──────────────────────────────────────────────────────

function SectionChevaux({ config, mobile, largeur }: Ctx) {
  const rv = useReveal();
  const cf = config.couleurFondSombre, co = config.couleurOr, ts = config.couleurTexteSombre;
  const chevaux = config.chevaux;
  const n = chevaux.length;
  const [choisi, setActif] = useState(0);
  const actif = n ? choisi % n : 0;
  useEffect(() => {
    if (n < 2) return;
    const id = setInterval(() => setActif(a => (a + 1) % n), 5000);
    return () => clearInterval(id);
  }, [n, choisi]);
  if (!n) return null;
  const grand = Math.min(520, largeur - 32);

  return (
    <section id="veq-chevaux" style={{ background: cf, padding: mobile ? '60px 0' : '100px 0', overflow: 'hidden' }}>
      <div ref={rv.ref} className={`veq-rv${rv.vis ? ' vis' : ''}`}>
        <div style={{ maxWidth: 1320, margin: '0 auto', padding: mobile ? '0 20px' : '0 48px', textAlign: 'center', marginBottom: mobile ? 32 : 56 }}>
          <Surtitre texte={config.chevauxSurtitre} couleur={co} />
          <h2 style={titre2(ts)}>{config.chevauxTitre} <Accent texte={config.chevauxTitreAccent} couleur={co} /></h2>
        </div>
        <div style={{ position: 'relative', height: mobile ? 440 : 480, display: 'flex', alignItems: 'center', justifyContent: 'center', perspective: '1200px' }}>
          {chevaux.map((ch, i) => {
            const decalage = i - actif;
            const loin = Math.abs(decalage);
            const ici = i === actif;
            return (
              <div key={i} data-carte-cheval={ici ? 'actif' : ''} onClick={() => setActif(i)}
                style={{
                  position: 'absolute', width: ici ? grand : 300, height: ici ? (mobile ? 430 : 380) : 240,
                  transform: ici ? 'none' : `translateX(${decalage * 320}px) translateZ(-200px) rotateY(${decalage * -12}deg)`,
                  opacity: ici ? 1 : loin > 1 || mobile ? 0 : 0.6, pointerEvents: !ici && (loin > 1 || mobile) ? 'none' : 'auto',
                  transition: 'all .7s cubic-bezier(.4,.0,.2,1)', cursor: ici ? 'default' : 'pointer', overflow: 'hidden', borderRadius: 4,
                  zIndex: ici ? 10 : 5 - Math.min(4, loin), boxShadow: ici ? '0 32px 80px rgba(0,0,0,.5)' : 'none',
                }}>
                {ch.photo && <img src={ch.photo} alt={ch.nom} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', filter: ici ? 'brightness(.7)' : 'brightness(.5)', transition: 'filter .5s' }} />}
                {ici ? (
                  <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(to top, ${cf} 0%, ${voile(cf, mobile ? 'cc' : '00')} ${mobile ? '45%' : '50%'}, transparent 80%)` }}>
                    <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: mobile ? '18px 18px' : '28px 32px' }}>
                      <p style={{ fontFamily: TEXTE, fontSize: 11, fontWeight: 900, color: co, letterSpacing: '0.2em', textTransform: 'uppercase', marginBottom: 6 }}>{[ch.race, ch.age ? `${ch.age} ${config.ageTexte}` : '', ch.discipline].filter(Boolean).join(' · ')}</p>
                      <h3 style={{ fontFamily: TITRE, fontSize: mobile ? 26 : 32, fontWeight: 800, color: ts, marginBottom: 10 }}>{ch.nom}</h3>
                      <p style={{ fontFamily: TEXTE, fontSize: 13, color: voile(ts, 'b3'), lineHeight: 1.7, marginBottom: 14 }}>{ch.description}</p>
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        {ch.caracteristiques.map((x, j) => <span key={j} style={{ fontFamily: TEXTE, fontSize: 10, padding: '3px 10px', background: `${co}25`, border: `1px solid ${co}40`, color: co, fontWeight: 700 }}>{x}</span>)}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div style={{ position: 'absolute', bottom: 12, left: 0, right: 0, textAlign: 'center' }}>
                    <p style={{ fontFamily: TITRE, fontSize: 16, fontWeight: 700, color: voile(ts, 'bf') }}>{ch.nom}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 10, marginTop: 32, flexWrap: 'wrap' }}>
          {chevaux.map((ch, i) => <button key={i} type="button" aria-label={ch.nom || `Cheval ${i + 1}`} onClick={() => setActif(i)} style={{ width: i === actif ? 28 : 8, height: 8, borderRadius: 4, border: 'none', cursor: 'pointer', background: i === actif ? co : voile(ts, '4d'), transition: 'all .3s' }} />)}
        </div>
      </div>
    </section>
  );
}

// ─── À PROPOS ─────────────────────────────────────────────────────────────────

function SectionAPropos({ config, mobile, aller }: Ctx & { aller: Aller }) {
  const g = useReveal(); const d = useReveal();
  const cb = config.couleurBordeaux, co = config.couleurOr, t = config.couleurTexte;
  return (
    <section style={{ background: config.couleurFond, ...marge(mobile), overflow: 'hidden' }}>
      <div style={{ maxWidth: 1320, margin: '0 auto', display: 'grid', gridTemplateColumns: mobile ? 'minmax(0,1fr)' : 'repeat(2,minmax(0,1fr))', gap: mobile ? 40 : 'clamp(32px,6vw,80px)', alignItems: 'center' }}>
        <div ref={g.ref} className={`veq-rvl${g.vis ? ' vis' : ''}`} style={{ position: 'relative', minWidth: 0 }}>
          <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0,1fr)' : 'repeat(2,minmax(0,1fr))', gap: 10 }}>
            <div style={{ gridColumn: '1 / -1', height: 300, overflow: 'hidden' }}>{zoom(config.photoAPropos1, '')}</div>
            <div style={{ height: 200, overflow: 'hidden' }}>{zoom(config.photoAPropos2, '')}</div>
            <div style={{ height: 200, overflow: 'hidden' }}>{zoom(config.photoAPropos3, '')}</div>
          </div>
          {config.fondee && (
            <div style={{ position: 'absolute', top: -20, right: mobile ? -8 : -20, width: 90, height: 90, borderRadius: '50%', background: `linear-gradient(135deg, ${co}, ${config.couleurOrFonce})`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', boxShadow: `0 8px 28px ${co}50` }}>
              <p style={{ fontFamily: TITRE, fontSize: 22, fontWeight: 800, color: config.couleurTexteBouton, lineHeight: 1 }}>{config.fondee}</p>
              <p style={{ fontFamily: TEXTE, fontSize: 9, color: voile(config.couleurTexteBouton, 'cc'), letterSpacing: '0.1em', textTransform: 'uppercase' }}>{config.medaillonTexte}</p>
            </div>
          )}
        </div>
        <div ref={d.ref} className={`veq-rvr${d.vis ? ' vis' : ''}`} style={{ minWidth: 0 }}>
          <Surtitre texte={config.aproposSurtitre} couleur={cb} bas={16} />
          <h2 style={{ ...titre2(t, 'clamp(28px,3.5vw,50px)'), lineHeight: 1.15, marginBottom: 24 }}>{config.aproposTitre}<br /><Accent texte={config.aproposTitreAccent} couleur={cb} /></h2>
          <p style={{ fontFamily: TEXTE, fontSize: 15, color: voile(t, '99'), lineHeight: 1.9, marginBottom: 24, whiteSpace: 'pre-line' }}>{config.descriptionAPropos}</p>
          {config.citation && (
            <blockquote style={{ borderLeft: `3px solid ${co}`, paddingLeft: 20, margin: '24px 0 32px' }}>
              <p style={{ fontFamily: SCRIPT, fontSize: 22, color: co, lineHeight: 1.4 }}>"{config.citation}"</p>
              {config.auteurCitation && <p style={{ fontFamily: TEXTE, fontSize: 11, color: voile(t, '66'), marginTop: 8, letterSpacing: '0.1em', textTransform: 'uppercase' }}>— {config.auteurCitation}</p>}
            </blockquote>
          )}
          {config.boutonEcurieTexte && <button type="button" className="veq-plein" onClick={() => aller('contact-page', config.choixVisite)}>{config.boutonEcurieTexte}</button>}
        </div>
      </div>
    </section>
  );
}

// ─── INSTRUCTEURS ─────────────────────────────────────────────────────────────

function SectionInstructeurs({ config, mobile, largeur }: Ctx) {
  const rv = useReveal();
  const cb = config.couleurBordeaux, co = config.couleurOr, t = config.couleurTexte, ts = config.couleurTexteSombre;
  const [actif, setActif] = useState<number | null>(null);
  const n = config.instructeurs.length;
  if (!n) return null;
  const colonnes = Math.min(n, mobile ? 1 : largeur < 1000 ? 2 : 3);
  return (
    <section id="veq-instructeurs" style={{ background: config.couleurFondAlt, ...marge(mobile) }}>
      <div ref={rv.ref} className={`veq-rv${rv.vis ? ' vis' : ''}`} style={{ maxWidth: 1320, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: mobile ? 32 : 56 }}>
          <Surtitre texte={config.equipeSurtitre} couleur={cb} />
          <h2 style={titre2(t)}>{config.equipeTitre} <Accent texte={config.equipeTitreAccent} couleur={cb} /></h2>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${colonnes},minmax(0,1fr))`, gap: 28, alignItems: 'start' }}>
          {config.instructeurs.map((inst, i) => (
            <div key={i} role="button" tabIndex={0} aria-expanded={actif === i} onClick={() => setActif(actif === i ? null : i)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setActif(actif === i ? null : i); } }}
              className="veq-cuir" style={{ overflow: 'hidden', cursor: 'pointer', transition: 'transform .4s,box-shadow .4s', transform: actif === i ? 'translateY(-6px)' : 'none', boxShadow: actif === i ? `0 24px 60px ${cb}20` : undefined }}>
              <div style={{ height: 320, overflow: 'hidden', position: 'relative' }}>
                {zoom(inst.photo, inst.nom, { filter: 'brightness(.8)' })}
                <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(to top, ${voile(t, 'cc')}, transparent 50%)`, pointerEvents: 'none' }} />
                <div style={{ position: 'absolute', bottom: 20, left: 20, right: 20, pointerEvents: 'none' }}>
                  <p style={{ fontFamily: TITRE, fontSize: 20, fontWeight: 700, color: ts, marginBottom: 4 }}>{inst.nom}</p>
                  <p style={{ fontFamily: SCRIPT, fontSize: 13, color: co }}>{inst.specialite}</p>
                </div>
              </div>
              <div style={{ padding: '20px 24px 24px' }}>
                <p style={{ fontFamily: TEXTE, fontSize: 11, fontWeight: 900, color: cb, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 8 }}>{inst.titre}</p>
                <p style={{ fontFamily: TEXTE, fontSize: 13, color: voile(t, '8c'), lineHeight: 1.7 }}>{inst.bio}</p>
                <div style={{ maxHeight: actif === i ? 600 : 0, overflow: 'hidden', transition: 'max-height .4s ease' }}>
                  {inst.citation && (
                    <blockquote style={{ borderLeft: `3px solid ${co}`, paddingLeft: 14, margin: '16px 0 14px' }}>
                      <p style={{ fontFamily: SCRIPT, fontSize: 16, color: co, lineHeight: 1.5 }}>"{inst.citation}"</p>
                    </blockquote>
                  )}
                  {inst.palmares.map((p, j) => (
                    <p key={j} style={{ fontFamily: TEXTE, fontSize: 11, color: voile(t, '80'), marginBottom: 5, display: 'flex', alignItems: 'center', gap: 7 }}><span style={{ color: co }}>🏆</span>{p}</p>
                  ))}
                </div>
                <p style={{ marginTop: 12, color: cb, fontSize: 11, fontFamily: TEXTE, fontWeight: 700 }}>
                  {actif === i ? config.masquerTexte : `${inst.annees} ${config.anneesTexte} — ${config.savoirTexte}`}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── PALMARÈS ─────────────────────────────────────────────────────────────────

function SectionPalmares({ config, mobile }: Ctx) {
  const rv = useReveal();
  const co = config.couleurOr, cf = config.couleurFondSombre, ts = config.couleurTexteSombre;
  if (!config.palmares.length) return null;
  return (
    <section style={{ background: cf, ...marge(mobile), position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: 0, backgroundImage: fondImage(config.photoBanner), backgroundSize: 'cover', backgroundPosition: 'center', opacity: 0.08 }} />
      <div ref={rv.ref} className={`veq-rv${rv.vis ? ' vis' : ''}`} style={{ maxWidth: 1320, margin: '0 auto', position: 'relative' }}>
        <div style={{ textAlign: 'center', marginBottom: mobile ? 32 : 60 }}>
          <Surtitre texte={config.palmaresSurtitre} couleur={co} />
          <h2 style={titre2(ts)}>{config.palmaresTitre} <Accent texte={config.palmaresTitreAccent} couleur={co} /></h2>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(min(260px,100%),1fr))', gap: 20 }}>
          {config.palmares.map((p, i) => (
            <div key={i} style={{ background: voile(ts, '0f'), border: `1px solid ${co}30`, borderRadius: 4, padding: '28px 24px', position: 'relative', overflow: 'hidden', minWidth: 0, animation: rv.vis ? `veq-monte .6s ${i * 0.1}s ease both` : 'none' }}>
              {p.annee && <div style={{ position: 'absolute', top: 18, right: -28, background: `linear-gradient(135deg, ${co}, ${config.couleurOrFonce})`, color: config.couleurTexteBouton, fontSize: 10, fontWeight: 900, fontFamily: TEXTE, padding: '4px 44px', letterSpacing: '0.1em', textTransform: 'uppercase', animation: rv.vis ? `veq-ruban .6s ${i * 0.15}s ease both` : 'none', transform: 'rotate(-12deg)' }}>{p.annee}</div>}
              <div style={{ fontSize: 36, marginBottom: 12 }}>🏆</div>
              <p style={{ fontFamily: TITRE, fontSize: 18, fontWeight: 700, color: ts, marginBottom: 6, lineHeight: 1.3 }}>{p.titre}</p>
              <p style={{ fontFamily: TEXTE, fontSize: 12, color: co, fontWeight: 700, letterSpacing: '0.05em' }}>{p.discipline}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── ÉVÉNEMENTS ───────────────────────────────────────────────────────────────

function SectionEvenements({ config, mobile, aller }: Ctx & { aller: Aller }) {
  const rv = useReveal();
  const cb = config.couleurBordeaux, co = config.couleurOr, t = config.couleurTexte;
  if (!config.evenements.length) return null;
  const teintes: Record<string, string> = { 'Portes ouvertes': config.couleurPrairie, 'Compétition': cb, 'Stage': co };
  return (
    <section style={{ background: config.couleurFond, ...marge(mobile) }}>
      <div ref={rv.ref} className={`veq-rv${rv.vis ? ' vis' : ''}`} style={{ maxWidth: 1320, margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 20, flexWrap: 'wrap', marginBottom: mobile ? 32 : 48 }}>
          <div>
            <Surtitre texte={config.agendaSurtitre} couleur={cb} />
            <h2 style={titre2(t, 'clamp(28px,4vw,52px)')}>{config.agendaTitre} <Accent texte={config.agendaTitreAccent} couleur={cb} /></h2>
          </div>
          {config.agendaBouton && <button type="button" className="veq-contour" onClick={() => aller('contact-page')}>{config.agendaBouton}</button>}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {config.evenements.map((ev, i) => {
            const teinte = teintes[ev.type] || co;
            const [jour, mois] = ev.date.split(' ');
            return (
              <div key={i} className="veq-cuir veq-evenement" style={{ padding: mobile ? 18 : '24px 28px', display: 'flex', flexDirection: mobile ? 'column' : 'row', alignItems: mobile ? 'stretch' : 'center', gap: mobile ? 14 : 28 }}>
                {ev.date && (
                  <div style={{ flexShrink: 0, textAlign: 'center', background: `${teinte}18`, border: `2px solid ${teinte}40`, borderRadius: 4, padding: '12px 20px', minWidth: 90 }}>
                    <p style={{ fontFamily: TITRE, fontSize: 24, fontWeight: 800, color: teinte, lineHeight: 1 }}>{jour}</p>
                    <p style={{ fontFamily: TEXTE, fontSize: 11, color: teinte, letterSpacing: '0.1em', textTransform: 'uppercase', fontWeight: 700 }}>{mois}</p>
                  </div>
                )}
                <div style={{ flex: 1, minWidth: 0 }}>
                  {ev.type && <span style={{ display: 'inline-block', fontFamily: TEXTE, fontSize: 10, padding: '2px 10px', background: `${teinte}20`, border: `1px solid ${teinte}40`, color: teinte, fontWeight: 900, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 6 }}>{ev.type}</span>}
                  <h3 style={{ fontFamily: TITRE, fontSize: 20, fontWeight: 700, color: t, marginBottom: 6 }}>{ev.titre}</h3>
                  <p style={{ fontFamily: TEXTE, fontSize: 13, color: voile(t, '8c'), lineHeight: 1.6 }}>{ev.description}</p>
                </div>
                {config.inscrireTexte && <button type="button" className="veq-plein" style={{ flexShrink: 0, padding: '10px 20px', fontSize: 11 }} onClick={() => aller('contact-page', nomEvenement(ev))}>{config.inscrireTexte}</button>}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// ─── AVIS ─────────────────────────────────────────────────────────────────────

function SectionAvis({ config, mobile, largeur }: Ctx) {
  const rv = useReveal();
  const cb = config.couleurBordeaux, co = config.couleurOr, t = config.couleurTexte;
  const n = config.avis.length;
  if (!n) return null;
  const colonnes = Math.min(n, mobile ? 1 : largeur < 1000 ? 2 : 3);
  return (
    <section style={{ background: config.couleurFondAlt, ...marge(mobile) }}>
      <div ref={rv.ref} className={`veq-rv${rv.vis ? ' vis' : ''}`} style={{ maxWidth: 1320, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: mobile ? 32 : 56 }}>
          <Surtitre texte={config.avisSurtitre} couleur={cb} />
          <h2 style={titre2(t)}>{config.avisTitre} <Accent texte={config.avisTitreAccent} couleur={cb} /></h2>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${colonnes},minmax(0,1fr))`, gap: 24 }}>
          {config.avis.map((a, i) => (
            <div key={i} className="veq-cuir veq-avis" style={{ padding: '28px 24px', borderTop: `4px solid ${co}` }}>
              <div style={{ fontSize: 40, color: co, opacity: 0.2, lineHeight: 1, marginBottom: 8, fontFamily: TITRE }}>"</div>
              <p style={{ fontFamily: TEXTE, fontSize: 14, color: voile(t, 'a6'), lineHeight: 1.8, marginBottom: 24, fontStyle: 'italic' }}>{a.texte}</p>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                {a.photo && <img src={a.photo} alt={a.auteur} style={{ width: 46, height: 46, borderRadius: '50%', objectFit: 'cover', border: `2px solid ${co}` }} />}
                <div style={{ minWidth: 0 }}>
                  <p style={{ fontFamily: TITRE, fontSize: 15, fontWeight: 600, color: t }}>{a.auteur}</p>
                  <p style={{ fontFamily: TEXTE, fontSize: 11, color: cb, fontStyle: 'italic' }}>{a.cours}</p>
                  <p style={{ fontFamily: TEXTE, fontSize: 10, color: voile(t, '59') }}>{a.depuis}</p>
                </div>
                <div aria-label={`${a.note} sur 5`} style={{ marginLeft: 'auto', display: 'flex', gap: 2 }}>
                  {Array.from({ length: a.note }, (_, j) => <span key={j} style={{ color: co, fontSize: 12 }}>★</span>)}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── FORMULES ─────────────────────────────────────────────────────────────────

function SectionAbonnements({ config, mobile, largeur, aller }: Ctx & { aller: Aller }) {
  const rv = useReveal();
  const cb = config.couleurBordeaux, co = config.couleurOr, cf = config.couleurFondSombre, t = config.couleurTexte, ts = config.couleurTexteSombre, blanc = config.couleurFormulaire;
  const n = config.abonnements.length;
  if (!n) return null;
  const colonnes = largeur < 900 ? 1 : Math.min(n, 3);
  return (
    <section style={{ background: cf, ...marge(mobile), position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: 0, backgroundImage: fondImage(config.photoBanner), backgroundSize: 'cover', backgroundPosition: 'center', opacity: 0.06 }} />
      <div ref={rv.ref} className={`veq-rv${rv.vis ? ' vis' : ''}`} style={{ maxWidth: 1320, margin: '0 auto', position: 'relative' }}>
        <div style={{ textAlign: 'center', marginBottom: mobile ? 40 : 60 }}>
          <Surtitre texte={config.formulesSurtitre} couleur={co} />
          <h2 style={titre2(ts)}>{config.formulesTitre} <Accent texte={config.formulesTitreAccent} couleur={co} /> {config.formulesTitreFin}</h2>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${colonnes},minmax(0,1fr))`, gap: colonnes === 1 ? 32 : 20, alignItems: 'start', maxWidth: colonnes === 1 ? 460 : undefined, margin: '0 auto' }}>
          {config.abonnements.map((a, i) => {
            const p = a.populaire;
            return (
              <div key={i} style={{ background: p ? blanc : voile(ts, '0d'), border: `2px solid ${p ? co : voile(ts, '1a')}`, padding: '36px 28px', borderRadius: 4, position: 'relative', transform: p && colonnes > 1 ? 'scale(1.04)' : 'none', minWidth: 0 }}>
                {p && config.populaireTexte && <div style={{ position: 'absolute', top: -14, left: '50%', transform: 'translateX(-50%)', background: co, color: t, fontSize: 10, fontWeight: 900, fontFamily: TEXTE, padding: '4px 20px', borderRadius: 2, letterSpacing: '0.1em', textTransform: 'uppercase', whiteSpace: 'nowrap' }}>{config.populaireTexte}</div>}
                <p style={{ fontFamily: TITRE, fontStyle: 'italic', fontSize: 13, color: p ? co : voile(ts, '80'), marginBottom: 10 }}>{config.formuleEtiquette}</p>
                <p style={{ fontFamily: TITRE, fontSize: 26, fontWeight: 800, color: p ? t : ts, marginBottom: 8 }}>{a.nom}</p>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 4, marginBottom: 8, flexWrap: 'wrap' }}>
                  <span style={{ fontFamily: TITRE, fontSize: 52, fontWeight: 800, color: p ? cb : co, lineHeight: 1 }}>{a.prix}</span>
                  <span style={{ fontFamily: TEXTE, fontSize: 13, color: p ? voile(t, '66') : voile(ts, '66') }}>{a.periode}</span>
                </div>
                <p style={{ fontFamily: TEXTE, fontSize: 13, color: p ? voile(t, '8c') : voile(ts, '80'), marginBottom: 24, lineHeight: 1.6 }}>{a.description}</p>
                <div style={{ height: 1, background: p ? voile(t, '14') : voile(ts, '1a'), marginBottom: 20 }} />
                <ul style={{ listStyle: 'none', marginBottom: 28 }}>
                  {a.inclus.map((item, j) => (
                    <li key={j} style={{ fontFamily: TEXTE, fontSize: 13, color: p ? voile(t, 'a6') : voile(ts, '99'), marginBottom: 10, display: 'flex', gap: 10 }}><span style={{ color: co, flexShrink: 0 }}>🐎</span>{item}</li>
                  ))}
                </ul>
                <button type="button" className={p ? 'veq-plein' : 'veq-contour veq-contour-sombre'} style={{ width: '100%', padding: p ? 14 : 13 }} onClick={() => aller('contact-page', nomFormule(config, a))}>{p ? config.abonnerTexte : config.selectionnerTexte}</button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// ─── FAQ ──────────────────────────────────────────────────────────────────────

function SectionFAQ({ config, mobile }: Ctx) {
  const rv = useReveal();
  const cb = config.couleurBordeaux, co = config.couleurOr, t = config.couleurTexte;
  const [ouvert, setOuvert] = useState<number | null>(null);
  if (!config.faq.length) return null;
  return (
    <section style={{ background: config.couleurFond, ...marge(mobile) }}>
      <div ref={rv.ref} className={`veq-rv${rv.vis ? ' vis' : ''}`} style={{ maxWidth: 860, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: mobile ? 32 : 56 }}>
          <Surtitre texte={config.faqSurtitre} couleur={cb} />
          <h2 style={titre2(t, 'clamp(28px,4vw,52px)')}>{config.faqTitre} <Accent texte={config.faqTitreAccent} couleur={cb} /></h2>
        </div>
        {config.faq.map((f, i) => (
          <div key={i}>
            <button type="button" className="veq-faq" aria-expanded={ouvert === i} onClick={() => setOuvert(ouvert === i ? null : i)}>
              <span>🐴 {f.question}</span>
              <span style={{ color: co, fontSize: 22, flexShrink: 0, transition: 'transform .3s', transform: ouvert === i ? 'rotate(45deg)' : 'none' }}>+</span>
            </button>
            <div style={{ overflow: 'hidden', maxHeight: ouvert === i ? 600 : 0, transition: 'max-height .4s ease' }}>
              <p style={{ fontFamily: TEXTE, fontSize: 14, color: voile(t, '99'), lineHeight: 1.9, paddingBottom: 24, paddingTop: 10 }}>{f.reponse}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

// ─── CONTACT / RÉSERVATION → messagerie du gestionnaire ───────────────────────

function SectionContact({ config, mobile, tactile, vendeurId, choix }: Ctx & { vendeurId: number; choix: Choix }) {
  const rv = useReveal();
  const cb = config.couleurBordeaux, co = config.couleurOr, t = config.couleurTexte;
  const options = [...config.cours.map(nomCours), ...config.abonnements.map(a => nomFormule(config, a)), ...config.evenements.map(nomEvenement), config.choixVisite].filter(Boolean);
  const niveaux = config.choixNiveaux.filter(Boolean);
  const champs: ChampFormulaire[] = [
    { id: 'prenom', type: 'text', label: config.champPrenom, placeholder: config.champPrenom, requis: true },
    { id: 'nom', type: 'text', label: config.champNom, placeholder: config.champNom, requis: true },
    { id: 'email', type: 'email', label: config.champEmail, placeholder: 'votre@email.ca', requis: true },
    { id: 'telephone', type: 'tel', label: config.champTelephone, placeholder: '(514) 555-0000' },
    ...(options.length ? [{ id: 'cours', type: 'select' as const, label: config.champCours, placeholder: config.champCoursChoix, options, defaut: choix && options.includes(choix) ? choix : undefined, largeurPleine: true }] : []),
    ...(niveaux.length ? [{ id: 'niveau', type: 'select' as const, label: config.champNiveau, placeholder: config.champNiveauChoix, options: niveaux, largeurPleine: true }] : []),
    { id: 'precisions', type: 'textarea', label: config.champMessage, placeholder: config.champMessageExemple, largeurPleine: true },
  ];
  const infos = [
    { i: '📍', l: config.adresseLabel, v: [config.adresse, config.ville].filter(Boolean).join(', '), lien: '' },
    { i: '📞', l: config.telephoneLabel, v: config.telephone, lien: tactile ? numero(config.telephone) : '' },
    { i: '✉️', l: config.courrielLabel, v: config.email, lien: '' },
  ].filter(x => x.v);
  const horaires = config.horaires.filter(Boolean);
  const carte = urlCarte(config);
  const petit: React.CSSProperties = { fontFamily: TEXTE, fontSize: 10, fontWeight: 900, color: co, letterSpacing: '0.15em', textTransform: 'uppercase' };
  return (
    <section id="veq-contact" style={{ background: config.couleurFondAlt, ...marge(mobile) }}>
      <div ref={rv.ref} className={`veq-rv${rv.vis ? ' vis' : ''}`} style={{ maxWidth: 1320, margin: '0 auto', display: 'grid', gridTemplateColumns: mobile ? 'minmax(0,1fr)' : 'minmax(0,1fr) minmax(0,1.4fr)', gap: mobile ? 32 : 'clamp(32px,6vw,80px)', alignItems: 'start' }}>
        <div style={{ minWidth: 0 }}>
          <Surtitre texte={config.contactSurtitre} couleur={cb} />
          <h2 style={{ ...titre2(t, 'clamp(24px,3vw,44px)'), lineHeight: 1.2, marginBottom: 32 }}>{config.contactTitre}<br /><Accent texte={config.contactTitreAccent} couleur={cb} /></h2>
          {infos.map((x, i) => (
            <div key={i} style={{ display: 'flex', gap: 14, marginBottom: 20 }}>
              <span style={{ fontSize: 20, flexShrink: 0, marginTop: 2 }}>{x.i}</span>
              <div style={{ minWidth: 0 }}>
                <p style={{ ...petit, marginBottom: 3 }}>{x.l}</p>
                {x.lien
                  ? <a href={x.lien} style={{ fontFamily: TEXTE, fontSize: 14, color: voile(t, 'a6') }}>{x.v}</a>
                  : <p style={{ fontFamily: TEXTE, fontSize: 14, color: voile(t, 'a6'), overflowWrap: 'anywhere' }}>{x.v}</p>}
              </div>
            </div>
          ))}
          {horaires.length > 0 && (
            <div style={{ background: config.couleurFormulaire, padding: '18px 22px', borderLeft: `4px solid ${co}`, marginBottom: 24 }}>
              <p style={{ ...petit, marginBottom: 10 }}>{config.horairesLabel}</p>
              {horaires.map((h, i) => <p key={i} style={{ fontFamily: TEXTE, fontSize: 13, color: voile(t, '8c'), marginBottom: 5 }}>{h}</p>)}
            </div>
          )}
          {carte && (
            <div style={{ height: 220, overflow: 'hidden', borderRadius: 4, border: `1px solid ${co}20` }}>
              <iframe src={carte} width="100%" height="100%" style={{ border: 0, display: 'block' }} allowFullScreen loading="lazy" title="Localisation" />
            </div>
          )}
        </div>
        <div className="veq-form" style={{ minWidth: 0 }}>
          <AddonContactVitrine
            key={choix || 'contact'}
            isMobile={mobile}
            theme={{ primary: cb, primaryText: config.couleurTexteBouton, secondary: co, bg: config.couleurFormulaire, text: t, textDim: voile(t, '80'), border: `${cb}30`, fontTitre: TITRE, fontTexte: TEXTE }}
            data={{
              titre: config.formulaireTitre,
              champs,
              boutonTexte: config.formulaireBouton,
              messageSuccesTitre: config.succesTitre,
              messageSuccesTexte: config.succesTexte,
              messageSuccesEmoji: '🐎',
              endpoint: '/api/vitrines-contact',
              vendeurId,
              templateId: 'cours-equitation',
              composerMessage: f => ({
                sujet: (f.cours || 'Demande de réservation').slice(0, 200),
                message: [f.cours && `Intérêt : ${f.cours}.`, f.niveau && `Niveau : ${f.niveau}.`, f.precisions || 'Demande envoyée depuis le site.'].filter(Boolean).join('\n'),
              }),
            }}
          />
        </div>
      </div>
    </section>
  );
}

// ─── PIED DE PAGE ─────────────────────────────────────────────────────────────

function Pied({ config, mobile, largeur, tactile, aller, liens, vendeurId }: Ctx & { aller: Aller; liens: [string, string][]; vendeurId: number }) {
  const co = config.couleurOr, ts = config.couleurTexteSombre;
  const cacherBadge = useCacherBadge(vendeurId);
  // vide = masqué, « # » = icône sans lien
  const reseaux = ([['instagram', '📸'], ['facebook', '📘'], ['youtube', '📺']] as const)
    .map(([cle, icone]) => ({ cle, icone, valeur: (config.reseaux?.[cle] || '').trim() }))
    .filter(x => x.valeur === '#' || lienWeb(x.valeur));
  const titre = (texte: string) => <p style={{ fontFamily: TEXTE, fontSize: 10, fontWeight: 900, color: co, letterSpacing: '0.2em', textTransform: 'uppercase', marginBottom: 16 }}>{texte}</p>;
  return (
    <footer style={{ background: config.couleurPied, borderTop: `1px solid ${co}20`, padding: mobile ? '48px 20px 24px' : '60px 48px 24px' }}>
      {!!vendeurId && (
        <div style={{ maxWidth: 1320, margin: '0 auto', paddingBottom: 32 }}>
          <BoutiqueInfolettre gestionnaireId={vendeurId} couleur={config.couleurBordeaux}
            theme={{ titre: ts, doux: voile(ts, '99'), bord: 'transparent', champFond: config.couleurPied, champBord: voile(ts, '40'), champTexte: ts, boutonTexte: config.couleurTexteBouton }} />
        </div>
      )}
      <div style={{ maxWidth: 1320, margin: '0 auto 48px', display: 'grid', gridTemplateColumns: mobile ? 'minmax(0,1fr)' : largeur < 1100 ? 'repeat(2,minmax(0,1fr))' : 'minmax(0,2fr) repeat(3,minmax(0,1fr))', gap: mobile ? 32 : 48 }}>
        <div style={{ minWidth: 0 }}>
          <p style={{ fontFamily: TITRE, fontStyle: 'italic', fontSize: 10, color: co, letterSpacing: '0.3em', marginBottom: 4 }}>{config.surNom}</p>
          <p style={{ fontFamily: TITRE, fontSize: 22, fontWeight: 700, color: ts, marginBottom: 12 }}>{config.nomCentre}</p>
          {config.citation && <p style={{ fontFamily: SCRIPT, fontSize: 18, color: co, marginBottom: 16 }}>"{config.citation}"</p>}
          <div style={{ display: 'flex', gap: 10 }}>
            {reseaux.map(x => (x.valeur === '#'
              ? <span key={x.cle} className="veq-social" title={x.cle}>{x.icone}</span>
              : <a key={x.cle} className="veq-social" aria-label={x.cle} href={lienWeb(x.valeur)} target="_blank" rel="noopener noreferrer">{x.icone}</a>))}
          </div>
        </div>
        <div>
          {titre(config.piedNavigation)}
          {liens.map(([id, nom]) => <button key={id} type="button" className="veq-pied" onClick={() => aller(id)}>{id === 'cours-page' ? config.piedLienCours : id === 'contact-page' ? config.piedLienContact : nom}</button>)}
        </div>
        <div>
          {config.cours.length > 0 && titre(config.piedCours)}
          {config.cours.slice(0, 4).map((c, i) => <button key={i} type="button" className="veq-pied" onClick={() => aller('cours-page')}>{c.titre}</button>)}
        </div>
        <div style={{ minWidth: 0, overflowWrap: 'anywhere' }}>
          {titre(config.piedContact)}
          {config.email && <p className="veq-pied">{config.email}</p>}
          {config.telephone && (tactile ? <a className="veq-pied" href={numero(config.telephone)}>{config.telephone}</a> : <p className="veq-pied">{config.telephone}</p>)}
          {config.adresse && <p className="veq-pied">{config.adresse}</p>}
        </div>
      </div>
      <div style={{ maxWidth: 1320, margin: '0 auto', borderTop: `1px solid ${voile(ts, '0d')}`, paddingTop: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
        <p style={{ fontFamily: TITRE, fontStyle: 'italic', fontSize: 12, color: voile(ts, '33') }}>{config.piedDevise}</p>
        <div style={{ fontFamily: TEXTE, fontSize: 12, color: voile(ts, '59') }}>
          <PolitiquesVitrine gestionnaireId={vendeurId} toujours={[{ slug: 'confidentialite', nom: 'Politique de confidentialité' }]} />
        </div>
        <p style={{ fontFamily: TEXTE, fontSize: 12, color: voile(ts, '33') }}>© {new Date().getFullYear()} {config.nomCentre} — {config.piedDroits}</p>
      </div>
      {!cacherBadge && (
        <div style={{ paddingTop: 16, textAlign: 'center' }}>
          <a href="https://e-vendstudio.ca" target="_blank" rel="noopener noreferrer" style={{ fontFamily: TEXTE, fontSize: 10, color: voile(ts, '40'), textDecoration: 'none' }}>Propulsé par e-Vend Studio</a>
        </div>
      )}
    </footer>
  );
}

// ─── COMPOSANT PRINCIPAL ──────────────────────────────────────────────────────

export interface TemplateEquitationProps {
  config?: any;
  vendeurId?: number | string;
  isPreview?: boolean;
  siteId?: number | string;
  reservationActive?: boolean;
  abonnementActive?: boolean;
  pubActive?: boolean;
}

export default function TemplateEquitation({ config: configProp, vendeurId, isPreview, siteId, reservationActive, abonnementActive, pubActive }: TemplateEquitationProps) {
  const config = completerEquitation(configProp);
  const vid = Number(vendeurId || 0);
  const [page, setPage] = useState('accueil');
  const [choix, setChoix] = useState<Choix>(null);
  const [menu, setMenu] = useState(false);
  const [defile, setDefile] = useState(false);
  const { racine, largeur } = useLargeur();
  const tactile = useTactile();
  const mobile = largeur < 768;
  const compact = largeur < 1100; // les liens + le numéro ne tiennent pas en dessous
  const avecResa = !!reservationActive && !!siteId;
  const avecAbo = !!abonnementActive && !!siteId;
  const ts = config.couleurTexteSombre, or = config.couleurOr, cf = config.couleurFondSombre;

  useEffect(() => {
    if (isPreview) return;
    window.scrollTo(0, 0);
    const fn = () => setDefile(window.scrollY > 60);
    window.addEventListener('scroll', fn, { passive: true });
    return () => window.removeEventListener('scroll', fn);
  }, []);
  useEffect(() => {
    if (isPreview || !compact || !menu) return;
    const avant = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = avant; };
  }, [compact, menu]);

  const haut = () => {
    if (isPreview) racine.current?.scrollIntoView({ block: 'start' });
    else window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const aller: Aller = (p, c = null) => { setMenu(false); setChoix(c); setPage(p); haut(); };

  const liens: [string, string][] = [
    ['accueil', config.navAccueil],
    ...(config.cours.length ? [['cours-page', config.navCours] as [string, string]] : []),
    ...(config.chevaux.length ? [['chevaux-page', config.navChevaux] as [string, string]] : []),
    ...(config.instructeurs.length ? [['instructeurs-page', config.navInstructeurs] as [string, string]] : []),
    ['contact-page', config.navReserver],
  ];

  const ctx: Ctx = { config, mobile, largeur, tactile, isPreview };
  const themeSombre = { primary: config.couleurBordeaux, accentSecondaire: or, bg: cf, cardBg: voile(ts, '0d'), border: voile(ts, '1f'), text: ts, textDim: voile(ts, '80'), fontTitre: TITRE, fontTexte: TEXTE };

  const sections: Record<string, React.ReactNode> = {
    hero: <SectionHero {...ctx} aller={aller} />,
    stats: <SectionStats {...ctx} />,
    cours: <SectionCours {...ctx} aller={aller} />,
    planning: avecResa && (
      <AddonReservationEcole theme={themeSombre} data={{
        siteId, reservationActive: true,
        titreLabel: config.planningSurtitre, titre: config.planningTitre, titreAccent: config.planningTitreAccent,
        labelBoutonHeader: config.planningBouton,
        onClicBoutonHeader: () => aller('contact-page'),
        couleurParStyle: () => or,
      }} />
    ),
    chevaux: <SectionChevaux {...ctx} />,
    apropos: <SectionAPropos {...ctx} aller={aller} />,
    instructeurs: <SectionInstructeurs {...ctx} />,
    palmares: <SectionPalmares {...ctx} />,
    evenements: <SectionEvenements {...ctx} aller={aller} />,
    avis: <SectionAvis {...ctx} />,
    // avec l'add-on Abonnement, les vrais forfaits remplacent les formules d'exemple
    abonnements: avecAbo
      ? <AddonAbonnementEcole theme={themeSombre} data={{ siteId, abonnementActif: true, titreLabel: config.formulesSurtitre, titre: config.formulesTitre, titreAccent: `${config.formulesTitreAccent} ${config.formulesTitreFin}`.trim() }} />
      : <SectionAbonnements {...ctx} aller={aller} />,
    sponsors: pubActive && !!vid && (
      <AddonPubSponsor
        theme={{ primary: config.couleurBordeaux, bg: config.couleurFond, cardBg: config.couleurFormulaire, border: voile(config.couleurTexte, '1a'), text: config.couleurTexte, textDim: voile(config.couleurTexte, '80'), fontTitre: TITRE, fontTexte: TEXTE }}
        data={{ siteId: vid, gestionnaireId: vid, pubActive: true, categorieSite: 'cours', titreLabel: config.partenairesTitre }} />
    ),
    faq: <SectionFAQ {...ctx} />,
    contact: <SectionContact {...ctx} vendeurId={vid} choix={null} />,
  };
  const actives = [...config.sections].filter(s => s.actif).sort((a, b) => a.ordre - b.ordre);

  // Le numéro est affiché sur ordinateur ; sur cellulaire un toucher le compose
  const appeler = (style?: React.CSSProperties) => (config.telephone ? (
    tactile
      ? <a className="veq-plein" data-appeler href={numero(config.telephone)} style={style}>📞 {config.telephone}</a>
      : <span className="veq-plein" data-appeler style={style}>📞 {config.telephone}</span>
  ) : null);

  const barres = (
    <span style={{ width: 20, display: 'flex', flexDirection: 'column', gap: 5 }}>
      {[0, 1, 2].map(i => <span key={i} style={{ display: 'block', height: 2, background: ts }} />)}
    </span>
  );
  const boutonIcone: React.CSSProperties = { background: 'none', border: 'none', width: 36, height: 36, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', padding: 0, color: ts, textDecoration: 'none' };
  const ligne: React.CSSProperties = { display: 'block', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' };

  return (
    <div ref={racine} className="veq" style={{ position: 'relative', background: config.couleurFond, color: config.couleurTexte, fontFamily: TEXTE, overflowX: 'clip', overflowWrap: 'break-word', minHeight: isPreview ? 700 : '100vh' }}>
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;0,800;1,400;1,600;1,800&family=Lato:ital,wght@0,300;0,400;0,700;0,900;1,400&family=Dancing+Script:wght@600;700&display=swap" />
      <style>{getStyle(config)}</style>

      <nav style={{ position: isPreview ? 'absolute' : 'fixed', top: 0, left: 0, right: 0, zIndex: 1000, background: voile(cf, defile ? 'f7' : 'd9'), backdropFilter: defile ? 'blur(16px)' : 'none', borderBottom: defile ? `1px solid ${or}25` : 'none', transition: 'all .4s', padding: mobile ? '0 20px' : '0 48px' }}>
        <div style={{ maxWidth: 1320, margin: '0 auto', height: 70, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
          <button type="button" aria-label="Accueil" onClick={() => aller('accueil')} style={{ cursor: 'pointer', minWidth: 0, flex: '0 1 auto', overflow: 'hidden', background: 'none', border: 'none', textAlign: 'left' }}>
            <span style={{ ...ligne, fontFamily: TITRE, fontSize: 10, fontStyle: 'italic', color: or, letterSpacing: '0.3em', marginBottom: 2 }}>{config.surNom}</span>
            <span style={{ ...ligne, fontFamily: TITRE, fontSize: mobile ? 18 : 20, fontWeight: 700, color: ts, letterSpacing: '0.04em', lineHeight: 1.1 }}>{config.nomCentre}</span>
          </button>
          {compact ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
              {tactile && config.telephone && <a aria-label={`Appeler ${config.telephone}`} href={numero(config.telephone)} style={{ ...boutonIcone, fontSize: 19 }}>📞</a>}
              <button type="button" aria-label="Ouvrir le menu" aria-expanded={menu} onClick={() => setMenu(true)} style={boutonIcone}>{barres}</button>
            </div>
          ) : (
            <>
              <div style={{ display: 'flex', gap: 'clamp(18px, 2.4vw, 32px)' }}>
                {liens.map(([id, nom]) => <button key={id} type="button" className={`veq-lien${page === id ? ' actif' : ''}`} onClick={() => aller(id)}>{nom}</button>)}
              </div>
              {appeler({ padding: '10px 22px', fontSize: 11, whiteSpace: 'nowrap' })}
            </>
          )}
        </div>
      </nav>

      {compact && menu && (
        <div role="dialog" aria-label="Menu" style={{ position: isPreview ? 'absolute' : 'fixed', top: 0, left: 0, right: 0, bottom: isPreview ? undefined : 0, height: isPreview ? 700 : undefined, zIndex: 1100, background: cf, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <div style={{ height: 70, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '0 20px', borderBottom: `1px solid ${voile(ts, '1f')}` }}>
            <p style={{ fontFamily: TITRE, fontSize: 18, fontWeight: 700, color: ts }}>{config.nomCentre}</p>
            <button type="button" aria-label="Fermer le menu" onClick={() => setMenu(false)} style={{ ...boutonIcone, fontSize: 22 }}>✕</button>
          </div>
          <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', padding: '20px 20px 32px', gap: 4 }}>
            {liens.map(([id, nom]) => (
              <button key={id} type="button" onClick={() => aller(id)} style={{ textAlign: 'left', background: page === id ? voile(or, '1f') : 'none', border: 'none', borderLeft: `3px solid ${page === id ? or : 'transparent'}`, padding: '16px 14px', fontFamily: TEXTE, fontSize: 15, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: page === id ? or : ts, cursor: 'pointer' }}>{nom}</button>
            ))}
            {appeler({ marginTop: 16, padding: 16, width: '100%', fontSize: 14 })}
          </div>
        </div>
      )}

      <div style={{ paddingTop: page === 'accueil' && actives[0]?.id === 'hero' ? 0 : 70 }}>
        {page === 'accueil' && actives.map(s => <React.Fragment key={s.id}>{sections[s.id]}</React.Fragment>)}
        {page === 'cours-page' && <SectionCours {...ctx} aller={aller} tous />}
        {page === 'chevaux-page' && <SectionChevaux {...ctx} />}
        {page === 'instructeurs-page' && <SectionInstructeurs {...ctx} />}
        {page === 'contact-page' && <SectionContact {...ctx} vendeurId={vid} choix={choix} />}
        <Pied {...ctx} aller={aller} liens={liens} vendeurId={vid} />
      </div>
    </div>
  );
}