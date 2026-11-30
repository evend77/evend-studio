// src/templates/TemplateEcoleCuisine.tsx
// e-Vend Studio — Template École de Cuisine (cours-cuisine)
// Style : fond ivoire #faf8f3 / accent brique #c0392b + or #d4a017 — Playfair Display, Lato, Dancing Script
// Effets : vapeur SVG, particules d'épices, assiettes rotatives, bandeau défilant, plats plein écran, thermomètre de niveau
// Sections ON/OFF + réordonnables — Gratuit — Catégorie : cours
// Contenu enregistré dans config.ecoleCuisine du site (les anciens réglages « à plat » sont encore lus).
// Add-ons : Réservation, Abonnement, Contact → messagerie, Infolettre, Pub sponsor, politiques, « Cacher Propulsé par ».

import React, { useState, useEffect, useRef } from 'react';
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

export interface PlatSignature {
  nom: string;
  description: string;
  photo: string;
  chef: string;
  difficulte: number; // 1-5
  temps: string;
  categorie: string;
}

export interface CoursAtelier {
  titre: string;
  description: string;
  photo: string;
  duree: string;
  niveau: 'Débutant' | 'Intermédiaire' | 'Expert';
  places: number;
  prix: string;
  inclus: string[];
  themes: string[];
}

export interface ChefFormateur {
  nom: string;
  titre: string;
  specialite: string;
  bio: string;
  photo: string;
  etoiles?: number;
  annees: number;
  signature: string; // plat signature
}

export interface AvisCuisine {
  texte: string;
  auteur: string;
  cours: string;
  photo: string;
  note: number;
}

export interface ConfigEcoleCuisine {
  ticker: string[];
  epices: string[];
  choixPersonnes: string[];
  couleurFondAlt: string;
  couleurCarte: string;
  couleurPied: string;
  couleurTexteSombre: string;
  couleurTexteBouton: string;
  couleurDebutant: string;
  couleurIntermediaire: string;
  // Textes
  surNom: string;
  navAccueil: string;
  navAteliers: string;
  navChefs: string;
  navMenu: string;
  navReserver: string;
  navBouton: string;
  boutonAteliersTexte: string;
  boutonSurpriseTexte: string;
  defilerTexte: string;
  platsSurtitre: string;
  chefLabel: string;
  tempsLabel: string;
  niveauLabel: string;
  pastilleChiffre: string;
  pastilleTexte: string;
  aproposSurtitre: string;
  aproposTitre: string;
  aproposTitreAccent: string;
  boutonSavoirTexte: string;
  coursSurtitre: string;
  coursTitre: string;
  coursTitreAccent: string;
  coursBouton: string;
  placesTexte: string;
  reserverTexte: string;
  planningSurtitre: string;
  planningTitre: string;
  planningTitreAccent: string;
  planningBouton: string;
  chefsSurtitre: string;
  chefsTitre: string;
  chefsTitreAccent: string;
  prefixeChef: string;
  anneesTexte: string;
  avisSurtitre: string;
  avisTitre: string;
  avisTitreAccent: string;
  formulesSurtitre: string;
  formulesTitre: string;
  formulesTitreAccent: string;
  formulesTitreFin: string;
  formuleEtiquette: string;
  recommandeTexte: string;
  commencerTexte: string;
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
  champNom: string;
  champNomExemple: string;
  champEmail: string;
  champAtelier: string;
  champAtelierChoix: string;
  champFormule: string;
  champDate: string;
  champPersonnes: string;
  champMessage: string;
  champMessageExemple: string;
  formulaireBouton: string;
  succesTitre: string;
  succesTexte: string;
  piedNavigation: string;
  piedAteliers: string;
  piedContact: string;
  piedDroits: string;
  // Identité
  nomEcole: string;
  tagline: string;
  sousTagline: string;
  descriptionHero: string;
  descriptionAPropos: string;
  philosophie: string;

  // Photos
  photoHero: string;
  photoAPropos1: string;
  photoAPropos2: string;
  photoAPropos3: string;

  // Couleurs
  couleurFond: string;       // #faf8f3 ivoire
  couleurBrique: string;     // #c0392b brique/rouge
  couleurOr: string;         // #d4a017 or
  couleurFondSombre: string; // #1a0f0a brun très sombre
  couleurTexte: string;      // #2c1810

  // Stats
  stats: { valeur: string; label: string; icone: string }[];

  // Plats signatures (galerie immersive)
  plats: PlatSignature[];

  // Cours & Ateliers
  cours: CoursAtelier[];

  // Chefs formateurs
  chefs: ChefFormateur[];

  // Avis
  avis: AvisCuisine[];

  // Formules
  formules: {
    nom: string;
    prix: string;
    periode: string;
    description: string;
    inclus: string[];
    populaire?: boolean;
    couleur?: string;
  }[];

  // FAQ
  faq: { question: string; reponse: string }[];

  // Contact
  adresse: string;
  ville: string;
  telephone: string;
  email: string;
  horaires: string[];
  coordGoogleMaps: string;
  reseaux: { instagram?: string; facebook?: string; youtube?: string };

  // Sections
  sections: SectionConfig[];
  vendeurId?: number;
}

// Ancienne carte d'exemple (remplacée par une carte tirée de l'adresse)
const ANCIENNE_CARTE = 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2796.7!2d-73.5698!3d45.4994!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zNDXCsDI5JzU3LjkiTiA3M8KwMzQnMTEuMyJX!5e0!3m2!1sfr!2sca!4v1';

export const CONFIG_CUISINE_DEFAUT: ConfigEcoleCuisine = {
  nomEcole: 'L\'Atelier du Goût',
  tagline: 'L\'art culinaire,',
  sousTagline: 'maîtrisé.',
  descriptionHero: 'Apprenez les techniques des grands chefs dans une ambiance chaleureuse et professionnelle. Du couteau au dressage, transformez votre passion en expertise.',
  descriptionAPropos: 'Fondée par des chefs passionnés, L\'Atelier du Goût est bien plus qu\'une école de cuisine. C\'est un lieu où la tradition rencontre la créativité, où chaque cours est une aventure sensorielle unique.',
  philosophie: 'Cuisiner, c\'est créer de l\'amour.',

  photoHero: 'https://images.pexels.com/photos/2253643/pexels-photo-2253643.jpeg?auto=compress&cs=tinysrgb&w=1600',
  photoAPropos1: 'https://images.pexels.com/photos/3338681/pexels-photo-3338681.jpeg?auto=compress&cs=tinysrgb&w=800',
  photoAPropos2: 'https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg?auto=compress&cs=tinysrgb&w=800',
  photoAPropos3: 'https://images.pexels.com/photos/2097090/pexels-photo-2097090.jpeg?auto=compress&cs=tinysrgb&w=800',

  couleurFond: '#faf8f3',
  couleurBrique: '#c0392b',
  couleurOr: '#d4a017',
  couleurFondSombre: '#1a0f0a',
  couleurTexte: '#2c1810',

  stats: [
    { valeur: '3,200+', label: 'Élèves formés',    icone: '👨‍🍳' },
    { valeur: '48',     label: 'Ateliers / mois',  icone: '🍳' },
    { valeur: '12',     label: 'Chefs étoilés',    icone: '⭐' },
    { valeur: '98%',    label: 'Satisfaction',      icone: '❤️' },
  ],

  plats: [
    { nom: 'Risotto à la Truffe Noire',  description: 'Riz Arborio, bouillon de poulet maison, truffe noire du Périgord, parmesan 24 mois.',     photo: 'https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg?auto=compress&cs=tinysrgb&w=1600', chef: 'Chef Marc Bourdon', difficulte: 4, temps: '45 min', categorie: 'Risotto' },
    { nom: 'Saint-Jacques Poêlées',       description: 'Saint-Jacques de plongée, purée de topinambour, émulsion au beurre blanc, oseille.',       photo: 'https://images.pexels.com/photos/2097090/pexels-photo-2097090.jpeg?auto=compress&cs=tinysrgb&w=1600', chef: 'Chef Isabelle Roy',  difficulte: 5, temps: '30 min', categorie: 'Fruits de mer' },
    { nom: 'Soufflé au Grand Marnier',    description: 'Appareil léger au Grand Marnier, crème anglaise à la vanille Bourbon, tuile caramélisée.',  photo: 'https://images.pexels.com/photos/3338681/pexels-photo-3338681.jpeg?auto=compress&cs=tinysrgb&w=1600', chef: 'Chef Pierre Lévesque', difficulte: 5, temps: '35 min', categorie: 'Dessert'  },
    { nom: 'Bœuf Bourguignon Revisité',   description: 'Joue de bœuf confite 12h, légumes glacés, jus corsé au vin de Bourgogne.',                photo: 'https://images.pexels.com/photos/2253643/pexels-photo-2253643.jpeg?auto=compress&cs=tinysrgb&w=1600', chef: 'Chef Marc Bourdon', difficulte: 3, temps: '12h',   categorie: 'Viande'   },
  ],

  cours: [
    {
      titre: 'Les Bases de la Cuisine Française',
      description: 'Maîtrisez les techniques fondamentales : fonds, sauces mères, tailles de légumes, et cuissons essentielles.',
      photo: 'https://images.pexels.com/photos/3338681/pexels-photo-3338681.jpeg?auto=compress&cs=tinysrgb&w=800',
      duree: '4h / séance',
      niveau: 'Débutant',
      places: 8,
      prix: '120$',
      inclus: ['Tablier professionnel offert', 'Livret de recettes', 'Dégustation en fin de cours', 'Verre de vin inclus'],
      themes: ['Couteaux & tailles', 'Fonds & bouillons', 'Sauces classiques', 'Cuissons de base'],
    },
    {
      titre: 'Pâtisserie Fine & Dressage',
      description: 'Créez des desserts dignes des plus grandes tables : entremets, macarons, décors en sucre et chocolat.',
      photo: 'https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg?auto=compress&cs=tinysrgb&w=800',
      duree: '5h / séance',
      niveau: 'Intermédiaire',
      places: 6,
      prix: '165$',
      inclus: ['Matériel pâtisserie fourni', 'Recettes exclusives', 'Emporter vos créations', 'Café & macarons'],
      themes: ['Pâtes feuilletées', 'Entremets & mousses', 'Macarons & petits fours', 'Décors chocolat'],
    },
    {
      titre: 'Cuisine Gastronomique : Le Cours du Chef',
      description: 'Une expérience immersive avec un chef étoilé. Techniques avancées, produits d\'exception, dressage haute cuisine.',
      photo: 'https://images.pexels.com/photos/2097090/pexels-photo-2097090.jpeg?auto=compress&cs=tinysrgb&w=800',
      duree: '6h / séance',
      niveau: 'Expert',
      places: 4,
      prix: '285$',
      inclus: ['Produits d\'exception fournis', 'Tablier & toque', 'Repas gastronomique 3 services', 'Accord mets & vins'],
      themes: ['Produits nobles (truffe, foie gras)', 'Cuissons basse température', 'Émulsions & espumas', 'Dressage étoilé'],
    },
  ],

  chefs: [
    {
      nom: 'Marc Bourdon',
      titre: 'Chef Exécutif & Directeur pédagogique',
      specialite: 'Cuisine française classique & bistro moderne',
      bio: 'Formé chez Bocuse et Troisgros, Marc a dirigé la cuisine de l\'Hôtel Ritz Paris pendant 8 ans avant de fonder L\'Atelier du Goût pour transmettre sa passion.',
      photo: 'https://images.pexels.com/photos/3338681/pexels-photo-3338681.jpeg?auto=compress&cs=tinysrgb&w=400',
      etoiles: 2,
      annees: 22,
      signature: 'Bœuf Bourguignon revisité',
    },
    {
      nom: 'Isabelle Roy',
      titre: 'Chef Pâtissière',
      specialite: 'Pâtisserie fine & confiserie artisanale',
      bio: 'Championne de France de pâtisserie 2019, Isabelle a travaillé chez Pierre Hermé et Ladurée. Ses cours de macarons font l\'objet d\'une liste d\'attente de 3 mois.',
      photo: 'https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg?auto=compress&cs=tinysrgb&w=400',
      etoiles: 1,
      annees: 15,
      signature: 'Soufflé au Grand Marnier',
    },
    {
      nom: 'Pierre Lévesque',
      titre: 'Chef Poissonnier & Fruits de Mer',
      specialite: 'Cuisines de la mer & produits de la pêche',
      bio: 'Originaire de Bretagne, Pierre a fait ses armes dans les meilleurs restaurants de poissons en Europe avant de s\'établir à Montréal où il célèbre les produits marins québécois.',
      photo: 'https://images.pexels.com/photos/2097090/pexels-photo-2097090.jpeg?auto=compress&cs=tinysrgb&w=400',
      annees: 18,
      signature: 'Saint-Jacques poêlées',
    },
  ],

  avis: [
    { texte: 'Une expérience absolument magique! J\'ai appris à faire des macarons parfaits en une seule séance. Chef Isabelle est extraordinaire, patiente et passionnée. Je recommande à 1000%!', auteur: 'Sophie Tremblay', cours: 'Pâtisserie Fine & Dressage', photo: 'https://images.pexels.com/photos/3763188/pexels-photo-3763188.jpeg?auto=compress&cs=tinysrgb&w=200', note: 5 },
    { texte: 'Le cours gastronomique avec Chef Marc est une expérience de vie. Produits d\'exception, techniques que je n\'aurais jamais apprises ailleurs, et un repas final à couper le souffle.', auteur: 'Jean-Philippe Côté', cours: 'Cuisine Gastronomique', photo: 'https://images.pexels.com/photos/5669619/pexels-photo-5669619.jpeg?auto=compress&cs=tinysrgb&w=200', note: 5 },
    { texte: 'Idéal pour les débutants comme moi. L\'atmosphère est chaleureuse, sans jugement. En 4h, j\'ai appris plus que pendant 10 ans à regarder des émissions culinaires!', auteur: 'Marie-Claude Gagnon', cours: 'Les Bases de la Cuisine Française', photo: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=200', note: 5 },
  ],

  formules: [
    { nom: 'Découverte', prix: '120$', periode: '/ atelier', description: 'Parfait pour commencer ou offrir en cadeau.', inclus: ['1 atelier au choix', 'Tablier fourni', 'Livret de recettes', 'Dégustation'], populaire: false, couleur: '#d4a017' },
    { nom: 'Passionné', prix: '385$', periode: '/ mois', description: 'Le pass mensuel pour progresser rapidement.', inclus: ['4 ateliers / mois', 'Accès médiathèque vidéos', 'Carnet de recettes exclusif', 'Réduction boutique 15%', 'Priorité sur les cours chef'], populaire: true, couleur: '#c0392b' },
    { nom: 'Professionnel', prix: '890$', periode: '/ trimestre', description: 'Pour viser une reconversion ou ouvrir votre table.', inclus: ['Ateliers illimités', 'Mentorat 1-on-1 chef', 'Stage en cuisine partenaire', 'Certification reconnue', 'Portfolio culinaire', 'Mise en réseau chefs'], populaire: false, couleur: '#1a0f0a' },
  ],

  faq: [
    { question: 'Faut-il apporter son propre matériel?', reponse: 'Non, tout le matériel professionnel est fourni — couteaux japonais, batterie de cuisine, tablier et toque. Venez juste avec votre enthousiasme!' },
    { question: 'Les cours conviennent-ils aux débutants absolus?', reponse: 'Absolument! Nos cours "Bases de la cuisine française" sont conçus pour des personnes qui ne savent pas tenir un couteau. Nos chefs ont l\'habitude d\'adapter leur enseignement à tous les niveaux.' },
    { question: 'Peut-on offrir un cours en cadeau?', reponse: 'Oui! Nous proposons de magnifiques cartes-cadeaux sous forme de parchemin calligraphié. Disponibles en boutique ou par courriel. Un cadeau mémorable qui sort vraiment de l\'ordinaire.' },
    { question: 'Y a-t-il une dégustation à la fin?', reponse: 'Bien sûr! Tout ce que vous préparez pendant le cours, vous le dégustez en fin de séance. Et ce que vous ne mangez pas, vous l\'emportez dans de beaux contenants. Pas de gaspillage à l\'Atelier!' },
    { question: 'Les cours sont-ils disponibles en format privé (EVJF, team building)?', reponse: 'Oui! Nos ateliers privés sont très populaires pour les EVJFs, anniversaires, team buildings en entreprise et célébrations. Nous pouvons accueillir jusqu\'à 20 personnes en format privatif.' },
  ],

  adresse: '420 rue Saint-Paul Ouest',
  ville: 'Montréal, QC H2Y 1Y9',
  telephone: '(514) 555-0320',
  email: 'bonjour@atelierdugout.ca',
  horaires: ['Mar – Ven : 10h – 21h', 'Samedi : 9h – 22h', 'Dimanche : 10h – 18h', 'Lundi : Fermé'],
  coordGoogleMaps: '',
  reseaux: { instagram: '#', facebook: '#', youtube: '#' },

  sections: [
    { id: 'hero',       actif: true, ordre: 1, label: 'Hero + Vapeur'           },
    { id: 'ticker',     actif: true, ordre: 2, label: 'Ticker ustensiles'        },
    { id: 'stats',      actif: true, ordre: 3, label: 'Chiffres clés'           },
    { id: 'plats',      actif: true, ordre: 4, label: 'Plats signatures'         },
    { id: 'apropos',    actif: true, ordre: 5, label: 'À propos & philosophie'   },
    { id: 'cours',      actif: true, ordre: 6, label: 'Nos cours & ateliers'     },
    { id: 'horaires',   actif: true, ordre: 7, label: 'Horaire des ateliers (add-on)' },
    { id: 'chefs',      actif: true, ordre: 8, label: 'Nos chefs'               },
    { id: 'avis',       actif: true, ordre: 9, label: 'Avis des élèves'         },
    { id: 'formules',   actif: true, ordre: 10, label: 'Formules & Tarifs'        },
    { id: 'sponsors',   actif: true, ordre: 11, label: 'Espace partenaires'     },
    { id: 'faq',        actif: true, ordre: 12, label: 'FAQ'                    },
    { id: 'contact',    actif: true, ordre: 13, label: 'Réservation & Contact'  },
  ],

  ticker: [
    '🔪 Couteaux japonais', '🥄 Sauces mères', '🍳 Cuissons maîtrisées', "🫕 Mijotés d'exception",
    '🎂 Pâtisserie fine', '🍷 Accords mets & vins', '🌿 Herbes fraîches', '🧈 Le beurre, toujours',
    '🫙 Conserves maison', '🔥 Feu & passion', '⭐ Techniques de chef', '🍽️ Dressage gastronomique',
  ],
  epices: ['🌶️', '🧄', '🌿', '⭐', '🫚', '✨', '🧅', '🌶️', '🫙'],
  choixPersonnes: ['1 personne', '2 personnes', '3 personnes', '4 personnes', '5 personnes', '6 personnes', '8 personnes', '10 personnes', '12 personnes', '15 personnes', '20 personnes'],
  couleurFondAlt: '#f5f0e8',
  couleurCarte: '#ffffff',
  couleurPied: '#0f0704',
  couleurTexteSombre: '#ffffff',
  couleurTexteBouton: '#ffffff',
  couleurDebutant: '#10b981',
  couleurIntermediaire: '#f59e0b',

  // Textes
  surNom: 'École de Cuisine',
  navAccueil: 'Accueil',
  navAteliers: 'Ateliers',
  navChefs: 'Nos Chefs',
  navMenu: 'Menu',
  navReserver: 'Réserver',
  navBouton: 'Réserver un atelier',
  boutonAteliersTexte: 'Découvrir nos ateliers',
  boutonSurpriseTexte: '✨ Surprise chef!',
  defilerTexte: 'Défiler',
  platsSurtitre: 'Nos plats signatures',
  chefLabel: 'Chef',
  tempsLabel: 'Temps',
  niveauLabel: 'Niveau',
  pastilleChiffre: '12',
  pastilleTexte: 'Chefs étoilés',
  aproposSurtitre: 'Notre philosophie',
  aproposTitre: 'Bien plus qu\'une',
  aproposTitreAccent: 'école de cuisine',
  boutonSavoirTexte: 'En savoir plus',
  coursSurtitre: 'Nos Ateliers',
  coursTitre: 'Choisissez votre',
  coursTitreAccent: 'aventure culinaire',
  coursBouton: 'Tous les ateliers →',
  placesTexte: 'places',
  reserverTexte: 'Réserver',
  planningSurtitre: 'Planning',
  planningTitre: 'Horaires des',
  planningTitreAccent: 'ateliers',
  planningBouton: 'Réserver une place',
  chefsSurtitre: 'Nos Maîtres',
  chefsTitre: 'Des chefs qui',
  chefsTitreAccent: 'transmettent',
  prefixeChef: 'Chef',
  anneesTexte: 'ans d\'expérience',
  avisSurtitre: 'Témoignages',
  avisTitre: 'Ce qu\'ils',
  avisTitreAccent: 'ont vécu',
  formulesSurtitre: 'Formules',
  formulesTitre: 'Votre',
  formulesTitreAccent: 'passeport',
  formulesTitreFin: 'culinaire',
  formuleEtiquette: 'Formule',
  recommandeTexte: 'RECOMMANDÉ',
  commencerTexte: 'Commencer →',
  selectionnerTexte: 'Sélectionner →',
  partenairesTitre: 'Nos partenaires',
  faqSurtitre: 'FAQ',
  faqTitre: 'Vos questions, nos',
  faqTitreAccent: 'réponses',
  contactSurtitre: 'Nous rejoindre',
  contactTitre: 'Réservez',
  contactTitreAccent: 'votre place',
  adresseLabel: 'Adresse',
  telephoneLabel: 'Téléphone',
  courrielLabel: 'Courriel',
  horairesLabel: 'Heures d\'ouverture',
  formulaireTitre: 'Formulaire de réservation',
  champNom: 'Nom',
  champNomExemple: 'Votre nom',
  champEmail: 'Email',
  champAtelier: 'Atelier souhaité',
  champAtelierChoix: 'Choisir un atelier...',
  champFormule: 'Formule',
  champDate: 'Date souhaitée',
  champPersonnes: 'Nombre de personnes',
  champMessage: 'Message',
  champMessageExemple: 'Allergies, occasion spéciale, groupe d\'entreprise...',
  formulaireBouton: '🍳 Réserver ma place',
  succesTitre: 'Réservation envoyée!',
  succesTexte: 'À très bientôt en cuisine!',
  piedNavigation: 'Navigation',
  piedAteliers: 'Ateliers',
  piedContact: 'Contact',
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
const entre = (v: any, min: number, max: number) => Math.max(min, Math.min(max, Math.round(Number(v) || 0)));
const NIVEAUX: CoursAtelier['niveau'][] = ['Débutant', 'Intermédiaire', 'Expert'];

export const COULEURS_CUISINE = ['couleurFond', 'couleurFondAlt', 'couleurCarte', 'couleurTexte', 'couleurBrique', 'couleurOr', 'couleurFondSombre', 'couleurPied', 'couleurTexteSombre', 'couleurTexteBouton', 'couleurDebutant', 'couleurIntermediaire'] as const;

export function completerCuisine(c: any): ConfigEcoleCuisine {
  const d = CONFIG_CUISINE_DEFAUT;
  const src: any = c && typeof c === 'object' ? { ...c } : {};
  for (const k of ['stats', 'plats', 'cours', 'chefs', 'avis', 'formules', 'faq', 'horaires', 'ticker', 'epices', 'choixPersonnes']) {
    if (src[k] !== undefined && src[k] !== null) src[k] = tableau(src[k]);
  }
  const r = completer(d, src);
  const couleurs = Object.fromEntries(COULEURS_CUISINE.map(k => [k, couleurOu(r[k], d[k])])) as Pick<ConfigEcoleCuisine, typeof COULEURS_CUISINE[number]>;

  const gardees: SectionConfig[] = objets(r.sections).filter((s: any) => d.sections.some(k => k.id === s.id))
    .map((s: any) => ({ id: s.id, actif: s.actif !== false, ordre: Number(s.ordre) || 0, label: d.sections.find(k => k.id === s.id)!.label }));
  const ordreMax = Math.max(0, ...gardees.map(s => s.ordre));
  // l'horaire se place après les ateliers, les partenaires avant la FAQ
  const place = (id: string, repli: number) => {
    const cours = gardees.find(s => s.id === 'cours');
    const faq = gardees.find(s => s.id === 'faq');
    if (id === 'horaires' && cours) return cours.ordre + 0.5;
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
    // anciennes valeurs d'exemple corrigées : carte sans adresse et courriel avec accent
    coordGoogleMaps: r.coordGoogleMaps === ANCIENNE_CARTE ? '' : r.coordGoogleMaps,
    email: r.email === 'bonjour@atelierdugoût.ca' ? d.email : r.email,
    sections,
    stats: objets(r.stats).map(x => champsTexte(x, ['valeur', 'label', 'icone'])),
    plats: objets(r.plats).map(x => ({ ...champsTexte(x, ['nom', 'description', 'photo', 'chef', 'temps', 'categorie']), difficulte: entre(x.difficulte, 0, 5) })),
    cours: objets(r.cours).map(x => ({ ...champsTexte(x, ['titre', 'description', 'photo', 'duree', 'prix']), niveau: NIVEAUX.includes(x.niveau) ? x.niveau : 'Débutant', places: entre(x.places, 0, 999), inclus: chaines(x.inclus), themes: chaines(x.themes) })),
    chefs: objets(r.chefs).map(x => ({ ...champsTexte(x, ['nom', 'titre', 'specialite', 'bio', 'photo', 'signature']), etoiles: entre(x.etoiles, 0, 3), annees: entre(x.annees, 0, 99) })),
    avis: objets(r.avis).map(x => ({ ...champsTexte(x, ['texte', 'auteur', 'cours', 'photo']), note: entre(x.note, 0, 5) })),
    formules: objets(r.formules).map(x => ({ ...champsTexte(x, ['nom', 'prix', 'periode', 'description']), inclus: chaines(x.inclus), populaire: x.populaire === true })),
    faq: objets(r.faq).map(x => champsTexte(x, ['question', 'reponse'])),
    horaires: chaines(r.horaires),
    ticker: chaines(r.ticker),
    epices: chaines(r.epices),
    choixPersonnes: chaines(r.choixPersonnes),
  };
}

// config.ecoleCuisine, sinon les anciens réglages enregistrés directement à la racine
export function lireConfigCuisine(config: any) {
  if (config?.ecoleCuisine) return config.ecoleCuisine;
  return typeof config?.nomEcole === 'string' ? config : undefined;
}

// Carte : générée depuis l'adresse, ou lien Google Maps saisi par le gestionnaire
export function urlCarte(c: ConfigEcoleCuisine): string {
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

interface Ctx { config: ConfigEcoleCuisine; mobile: boolean; largeur: number; isPreview?: boolean; }
type Choix = { type: 'atelier' | 'formule'; valeur: string } | null;
type Aller = (page: string, choix?: Choix) => void;

const marge = (mobile: boolean): React.CSSProperties => ({ padding: mobile ? '60px 20px' : '100px 48px' });
const nomAtelier = (c: CoursAtelier) => `${c.titre}${c.prix ? ` — ${c.prix}` : ''}`;
const nomFormule = (f: ConfigEcoleCuisine['formules'][number]) => `${f.nom}${f.prix ? ` — ${f.prix} ${f.periode}`.trimEnd() : ''}`;

function Surtitre({ texte, couleur, bas = 14 }: { texte: string; couleur: string; bas?: number }) {
  return texte ? <p style={{ fontFamily: TEXTE, fontSize: 11, fontWeight: 700, color: couleur, letterSpacing: '0.25em', textTransform: 'uppercase', marginBottom: bas }}>{texte}</p> : null;
}
const titre2 = (couleur: string, taille = 'clamp(28px, 4vw, 52px)'): React.CSSProperties => ({ fontFamily: TITRE, fontSize: taille, fontWeight: 800, color: couleur, letterSpacing: '-0.01em', lineHeight: 1.1 });
const Accent = ({ texte, couleur }: { texte: string; couleur: string }) => <em style={{ fontStyle: 'italic', color: couleur }}>{texte}</em>;

function getStyle(c: ConfigEcoleCuisine) {
  const t = c.couleurTexte;
  // :where() = priorité nulle, pour ne pas écraser le style des add-ons
  return `
    :where(.vcu) *, :where(.vcu) { box-sizing:border-box; margin:0; padding:0; }
    .vcu [id^="vcu-"] { scroll-margin-top:80px; }
    @keyframes vcu-vapeur { 0%{transform:translateY(0) scaleX(1);opacity:0} 20%{opacity:.6} 80%{opacity:.3} 100%{transform:translateY(-120px) scaleX(1.8);opacity:0} }
    @keyframes vcu-ondule { 0%,100%{transform:translateX(0) rotate(0deg)} 25%{transform:translateX(6px) rotate(4deg)} 75%{transform:translateX(-6px) rotate(-4deg)} }
    @keyframes vcu-epices { 0%{transform:translateY(-20px) rotate(0deg);opacity:1} 100%{transform:translateY(100vh) rotate(720deg);opacity:0} }
    @keyframes vcu-assiette { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
    @keyframes vcu-defile { from{transform:translateX(0)} to{transform:translateX(-50%)} }
    @keyframes vcu-monte { from{opacity:0;transform:translateY(32px)} to{opacity:1;transform:translateY(0)} }
    @keyframes vcu-reflet { 0%{transform:translateX(-150%) skewX(-20deg)} 100%{transform:translateX(650%) skewX(-20deg)} }
    @keyframes vcu-flotte { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-8px)} }
    @keyframes vcu-halo { 0%,100%{box-shadow:0 0 20px ${c.couleurOr}40} 50%{box-shadow:0 0 40px ${c.couleurOr}80,0 0 80px ${c.couleurOr}30} }
    .vcu-rv { opacity:0; transform:translateY(36px); transition:opacity .8s ease,transform .8s ease; }
    .vcu-rvl { opacity:0; transform:translateX(-48px); transition:opacity .8s ease,transform .8s ease; }
    .vcu-rvr { opacity:0; transform:translateX(48px); transition:opacity .8s ease,transform .8s ease; }
    .vcu-rv.vis, .vcu-rvl.vis, .vcu-rvr.vis { opacity:1; transform:none; }
    .vcu-brique { background:${c.couleurBrique}; color:${c.couleurTexteBouton}; border:none; padding:15px 36px; font-family:${TEXTE}; font-size:14px; font-weight:700; cursor:pointer; letter-spacing:.08em; text-transform:uppercase; position:relative; overflow:hidden; transition:filter .25s,transform .2s; }
    .vcu-brique::after { content:''; position:absolute; top:0; left:0; width:60px; height:100%; background:rgba(255,255,255,.25); transform:translateX(-150%) skewX(-20deg); }
    .vcu-brique:hover { filter:brightness(1.15); transform:translateY(-2px); }
    .vcu-brique:hover::after { animation:vcu-reflet .6s ease forwards; }
    .vcu-contour { background:transparent; color:${c.couleurOr}; border:1.5px solid ${c.couleurOr}; padding:14px 34px; font-family:${TEXTE}; font-size:14px; font-weight:700; cursor:pointer; letter-spacing:.08em; text-transform:uppercase; transition:all .25s; }
    .vcu-contour:hover { background:${c.couleurOr}15; transform:translateY(-2px); }
    .vcu-contour-sombre { color:${c.couleurTexteSombre}; border-color:${voile(c.couleurTexteSombre, '4d')}; }
    .vcu-lien { font-family:${TEXTE}; font-size:13px; font-weight:700; color:${voile(c.couleurTexteSombre, 'cc')}; cursor:pointer; background:none; border:none; letter-spacing:.12em; text-transform:uppercase; padding:4px 0; transition:color .2s; position:relative; white-space:nowrap; }
    .vcu-lien::after { content:''; position:absolute; bottom:-2px; left:0; right:0; height:1.5px; background:${c.couleurOr}; transform:scaleX(0); transition:transform .3s; transform-origin:left; }
    .vcu-lien:hover, .vcu-lien.actif { color:${c.couleurOr}; }
    .vcu-lien:hover::after, .vcu-lien.actif::after { transform:scaleX(1); }
    .vcu-zoom { transition:transform .7s; }
    .vcu-zoom:hover, .vcu-chef:hover .vcu-photochef { transform:scale(1.06); }
    .vcu-photochef { transition:transform .7s; }
    .vcu-cours { overflow:hidden; transition:transform .4s,box-shadow .4s; min-width:0; }
    .vcu-cours:hover { transform:translateY(-8px); box-shadow:0 24px 60px rgba(0,0,0,.15); }
    .vcu-avis { transition:transform .3s,box-shadow .3s; min-width:0; }
    .vcu-avis:hover { transform:translateY(-4px); box-shadow:0 16px 48px rgba(0,0,0,.1); }
    .vcu-faq { width:100%; background:none; border:none; cursor:pointer; padding:20px 0; display:flex; justify-content:space-between; align-items:center; gap:14px; font-family:${TITRE}; font-size:17px; font-weight:500; color:${t}; text-align:left; border-bottom:1px solid ${voile(t, '14')}; transition:color .2s; }
    .vcu-faq:hover { color:${c.couleurBrique}; }
    .vcu-form .evend-addon-contact > div { border-left:none !important; border-right:none !important; border-bottom:none !important; border-radius:0 !important; }
    .vcu-form .evend-addon-contact .ea-inp { background:${c.couleurCarte}; border:1.5px solid ${voile(t, '26')}; border-radius:0; }
    .vcu-form .evend-addon-contact .ea-inp:focus { border-color:${c.couleurBrique}; }
    .vcu-pied { background:none; border:none; padding:0; text-align:left; font-family:${TEXTE}; font-size:13px; color:${voile(c.couleurTexteSombre, '73')}; margin-bottom:8px; display:block; transition:color .2s; }
    button.vcu-pied { cursor:pointer; }
    button.vcu-pied:hover { color:${c.couleurOr}; }
    .vcu-pied-atelier { font-size:12px; font-style:italic; color:${voile(c.couleurTexteSombre, '66')}; }
    button.vcu-pied-atelier:hover { color:${c.couleurTexteSombre}; }
    .vcu-social { width:36px; height:36px; background:${voile(c.couleurTexteSombre, '0f')}; border:1px solid ${c.couleurOr}20; display:flex; align-items:center; justify-content:center; font-size:16px; text-decoration:none; transition:border-color .2s; }
    a.vcu-social:hover { border-color:${c.couleurOr}; }
    @media (prefers-reduced-motion: reduce) { .vcu * { animation:none !important; transition:none !important; } .vcu-rv, .vcu-rvl, .vcu-rvr { opacity:1; transform:none; } }
  `;
}

// ─── EFFETS ───────────────────────────────────────────────────────────────────

function Vapeur({ x, delai, couleur }: { x: number; delai: number; couleur: string }) {
  return (
    <div aria-hidden="true" style={{ position: 'absolute', bottom: 0, left: `${x}%`, width: 24, height: 80, pointerEvents: 'none', animation: `vcu-vapeur 2.8s ${delai}s ease-in-out infinite`, opacity: 0 }}>
      <svg viewBox="0 0 24 80" width="24" height="80" style={{ animation: `vcu-ondule 2.8s ${delai}s ease-in-out infinite` }}>
        <path d="M12 80 Q6 65 12 50 Q18 35 12 20 Q6 5 12 0" fill="none" stroke={couleur} strokeWidth="3" strokeLinecap="round" opacity="0.6" />
      </svg>
    </div>
  );
}

function ParticulesEpices({ epices, isPreview }: { epices: string[]; isPreview?: boolean }) {
  return (
    <div data-epices aria-hidden="true" style={{ position: isPreview ? 'absolute' : 'fixed', inset: 0, pointerEvents: 'none', zIndex: 9998, overflow: 'hidden' }}>
      {epices.slice(0, 12).map((e, i) => (
        <span key={i} style={{ position: 'absolute', left: `${(10 + i * 10) % 95}%`, top: '-5%', fontSize: 16 + (i % 3) * 8, animation: `vcu-epices ${3 + i * 0.4}s ${i * 0.3}s linear forwards`, opacity: 0.85 }}>{e}</span>
      ))}
    </div>
  );
}

function Assiette({ taille = 200, or, fond }: { taille?: number; or: string; fond: string }) {
  const R = taille / 2;
  return (
    <svg aria-hidden="true" width={taille} height={taille} viewBox={`0 0 ${taille} ${taille}`} style={{ animation: 'vcu-assiette 20s linear infinite', display: 'block' }}>
      <circle cx={R} cy={R} r={R - 4} fill={fond} stroke={or} strokeWidth="3" />
      <circle cx={R} cy={R} r={R - 16} fill="none" stroke={or} strokeWidth="1" strokeDasharray="4 6" />
      {[0, 60, 120, 180, 240, 300].map(angle => {
        const rad = (angle * Math.PI) / 180;
        return <circle key={angle} cx={R + (R - 26) * Math.cos(rad)} cy={R + (R - 26) * Math.sin(rad)} r={5} fill={or} opacity={0.6} />;
      })}
      <circle cx={R} cy={R} r={12} fill="none" stroke={or} strokeWidth="1.5" />
      <circle cx={R} cy={R} r={5} fill={or} opacity={0.5} />
    </svg>
  );
}

function Thermometre({ niveau, config }: { niveau: CoursAtelier['niveau']; config: ConfigEcoleCuisine }) {
  const h = { 'Débutant': 33, 'Intermédiaire': 66, 'Expert': 100 }[niveau];
  const col = { 'Débutant': config.couleurDebutant, 'Intermédiaire': config.couleurIntermediaire, 'Expert': config.couleurBrique }[niveau];
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <div style={{ width: 8, height: 40, background: voile(config.couleurTexte, '1a'), borderRadius: 4, overflow: 'hidden', flexShrink: 0 }}>
        <div style={{ width: '100%', background: col, borderRadius: 4, height: `${h}%` }} />
      </div>
      <span style={{ fontFamily: TEXTE, fontSize: 11, fontWeight: 700, color: col, letterSpacing: '0.05em', textTransform: 'uppercase' }}>{niveau}</span>
    </div>
  );
}

// ─── HERO ─────────────────────────────────────────────────────────────────────

function SectionHero({ config, mobile, largeur, isPreview, aller }: Ctx & { aller: Aller }) {
  const or = config.couleurOr, cf = config.couleurFondSombre, ts = config.couleurTexteSombre;
  const [pluie, setPluie] = useState(0);
  const minuterie = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(minuterie.current), []);
  const surprise = () => {
    clearTimeout(minuterie.current);
    setPluie(n => n + 1);
    minuterie.current = setTimeout(() => setPluie(0), 3500);
  };
  const long = Math.max(1, ...`${config.tagline} ${config.sousTagline}`.split(/\s+|(?<=-)/).map(m => m.length));
  const place = Math.min(largeur, 1320) - (mobile ? 40 : 96);
  const taille = Math.max(30, Math.min(118, Math.max(52, largeur * 0.09), Math.floor(place / (long * 0.6))));

  return (
    <section style={{ background: cf, minHeight: isPreview ? 700 : '100vh', position: 'relative', overflow: 'hidden', display: 'flex', alignItems: 'flex-end', paddingTop: 70 }}>
      <div style={{ position: 'absolute', inset: 0, backgroundImage: fondImage(config.photoHero), backgroundSize: 'cover', backgroundPosition: 'center', filter: 'brightness(0.35)' }} />
      <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(to top, ${cf} 0%, ${cf}aa 30%, transparent 60%)` }} />
      <div style={{ position: 'absolute', left: '6%', top: '30%', animation: 'vcu-flotte 5s ease-in-out infinite', opacity: 0.25 }}><Assiette taille={mobile ? 150 : 220} or={or} fond={config.couleurCarte} /></div>
      <div style={{ position: 'absolute', right: '8%', top: '20%', animation: 'vcu-flotte 7s ease-in-out infinite 1s', opacity: 0.15 }}><Assiette taille={mobile ? 96 : 140} or={or} fond={config.couleurCarte} /></div>
      <div style={{ position: 'absolute', bottom: '42%', left: '40%', width: '20%', height: 100 }}>
        <Vapeur x={10} delai={0} couleur={or} /><Vapeur x={35} delai={0.8} couleur={ts} /><Vapeur x={60} delai={1.5} couleur={or} /><Vapeur x={80} delai={0.4} couleur={ts} />
      </div>
      {pluie > 0 && <ParticulesEpices key={pluie} epices={config.epices} isPreview={isPreview} />}

      <div style={{ position: 'relative', maxWidth: 1320, margin: '0 auto', padding: mobile ? '0 20px 60px' : '0 48px 80px', width: '100%' }}>
        <p style={{ fontFamily: SCRIPT, fontSize: 'clamp(18px, 2.5vw, 28px)', color: or, letterSpacing: '0.04em', marginBottom: 12, animation: 'vcu-monte .8s ease both' }}>{config.philosophie}</p>
        <h1 style={{ fontFamily: TITRE, fontSize: taille, fontWeight: 800, color: ts, lineHeight: 0.92, letterSpacing: '-0.02em', animation: 'vcu-monte .9s .1s ease both' }}>
          {config.tagline}<br /><Accent texte={config.sousTagline} couleur={or} />
        </h1>
        <p style={{ fontFamily: TEXTE, fontSize: 16, color: voile(ts, 'a6'), lineHeight: 1.9, maxWidth: 540, marginTop: 24, marginBottom: 40, animation: 'vcu-monte .9s .2s ease both' }}>{config.descriptionHero}</p>
        <div style={{ display: 'flex', gap: 14, animation: 'vcu-monte .9s .3s ease both', flexWrap: 'wrap' }}>
          {config.cours.length > 0 && <button type="button" className="vcu-brique" onClick={() => aller('cours-page')}>{config.boutonAteliersTexte}</button>}
          {config.boutonSurpriseTexte && config.epices.length > 0 && <button type="button" className="vcu-contour" onClick={surprise}>{config.boutonSurpriseTexte}</button>}
        </div>
        {config.defilerTexte && (
          <div style={{ ...(mobile ? { marginTop: 32 } : { position: 'absolute', right: 48, bottom: 80 }), display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
            <p style={{ fontFamily: TEXTE, fontSize: 10, color: voile(ts, '66'), letterSpacing: '0.2em', textTransform: 'uppercase', writingMode: 'vertical-rl' }}>{config.defilerTexte}</p>
            <div style={{ width: 1, height: 40, background: `linear-gradient(to bottom, ${or}, transparent)` }} />
          </div>
        )}
      </div>
    </section>
  );
}

// ─── BANDEAU DÉFILANT / CHIFFRES ──────────────────────────────────────────────

function SectionTicker({ config }: Ctx) {
  const items = config.ticker.filter(Boolean);
  if (!items.length) return null;
  // on répète une liste courte pour qu'elle remplisse toujours la largeur
  const base = Array.from({ length: Math.ceil(12 / items.length) }, () => items).flat();
  const or = config.couleurOr;
  return (
    <section data-ticker style={{ background: config.couleurFondSombre, overflow: 'hidden', borderTop: `1px solid ${or}20`, borderBottom: `1px solid ${or}20` }}>
      <div style={{ display: 'flex', alignItems: 'center', height: 52, animation: `vcu-defile ${Math.round(base.length * 1.85)}s linear infinite`, width: 'max-content' }}>
        {[...base, ...base].map((item, i) => (
          <span key={i} style={{ fontFamily: TITRE, fontSize: 14, fontStyle: 'italic', color: voile(config.couleurTexteSombre, 'bf'), whiteSpace: 'nowrap', padding: '0 28px', borderRight: `1px solid ${or}25` }}>{item}</span>
        ))}
      </div>
    </section>
  );
}

function SectionStats({ config, mobile }: Ctx) {
  const rv = useReveal();
  const n = config.stats.length;
  if (!n) return null;
  const t = config.couleurTexte;
  return (
    <section style={{ background: config.couleurFond, padding: mobile ? '60px 20px' : '80px 48px' }}>
      <div ref={rv.ref} className={`vcu-rv${rv.vis ? ' vis' : ''}`} style={{ maxWidth: 1320, margin: '0 auto' }}>
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${Math.min(n, mobile ? 2 : 4)},minmax(0,1fr))`, gap: 1, background: voile(t, '0f') }}>
          {config.stats.map((s, i) => (
            <div key={i} style={{ background: config.couleurFond, padding: mobile ? '32px 10px' : '40px 24px', textAlign: 'center' }}>
              <div style={{ fontSize: 36, marginBottom: 12, animation: 'vcu-flotte 4s ease-in-out infinite', animationDelay: `${i * 0.4}s` }}>{s.icone}</div>
              <p style={{ fontFamily: TITRE, fontSize: 'clamp(32px, 4vw, 54px)', fontWeight: 800, color: config.couleurBrique, lineHeight: 1, marginBottom: 8 }}>{s.valeur}</p>
              <p style={{ fontFamily: TEXTE, fontSize: 13, color: voile(t, '80'), letterSpacing: '0.1em', textTransform: 'uppercase', fontWeight: 700 }}>{s.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── PLATS SIGNATURES ─────────────────────────────────────────────────────────

function SectionPlats({ config, mobile, isPreview }: Ctx) {
  const [choisi, setActif] = useState(0);
  const plats = config.plats;
  const actif = plats.length ? choisi % plats.length : 0;
  const or = config.couleurOr, cf = config.couleurFondSombre, ts = config.couleurTexteSombre;

  useEffect(() => {
    if (plats.length < 2) return;
    const id = setInterval(() => setActif(a => (a + 1) % plats.length), 5000);
    return () => clearInterval(id);
  }, [plats.length, choisi]);

  const p = plats[actif];
  if (!p) return null;
  const hauteur = isPreview ? 640 : '90vh';
  const etiquette = (texte: string) => <span style={{ fontFamily: TEXTE, fontSize: 12, color: voile(ts, '80') }}>{texte}</span>;
  const separateur = !mobile && <div style={{ width: 1, background: voile(ts, '26') }} />;

  return (
    <section style={{ background: cf, position: 'relative', overflow: 'hidden', minHeight: hauteur }}>
      {plats.map((plat, i) => <div key={i} data-plat={i === actif ? 'actif' : ''} style={{ position: 'absolute', inset: 0, backgroundImage: fondImage(plat.photo), backgroundSize: 'cover', backgroundPosition: 'center', opacity: i === actif ? 1 : 0, transition: 'opacity 1.2s ease', filter: 'brightness(0.4)' }} />)}
      <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(90deg, ${cf}f0 0%, ${cf}80 40%, transparent 70%)` }} />
      <div style={{ position: 'absolute', right: '8%', top: '50%', transform: 'translateY(-50%)', opacity: 0.12 }}><Assiette taille={mobile ? 240 : 380} or={or} fond={config.couleurCarte} /></div>
      <div style={{ position: 'absolute', right: '25%', bottom: '30%', width: 120, height: 100 }}>
        <Vapeur x={10} delai={0} couleur={or} /><Vapeur x={45} delai={1.2} couleur={ts} /><Vapeur x={80} delai={0.6} couleur={or} />
      </div>

      <div style={{ position: 'relative', maxWidth: 1320, margin: '0 auto', ...marge(mobile), minHeight: hauteur, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <Surtitre texte={config.platsSurtitre} couleur={or} bas={16} />
        <h2 key={actif} style={{ fontFamily: TITRE, fontSize: 'clamp(32px, 5.5vw, 76px)', fontWeight: 800, color: ts, lineHeight: 1.05, marginBottom: 16, animation: 'vcu-monte .6s ease both', maxWidth: 600 }}>{p.nom}</h2>
        <p key={`desc-${actif}`} style={{ fontFamily: TEXTE, fontStyle: 'italic', fontSize: 16, color: voile(ts, 'a6'), lineHeight: 1.8, maxWidth: 480, marginBottom: 28, animation: 'vcu-monte .7s .1s ease both' }}>{p.description}</p>
        <div key={`meta-${actif}`} style={{ display: 'flex', gap: 24, flexWrap: 'wrap', marginBottom: 48, animation: 'vcu-monte .7s .2s ease both' }}>
          {p.chef && <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>{etiquette(config.chefLabel)}<span style={{ fontFamily: TITRE, fontSize: 14, fontStyle: 'italic', color: or }}>{p.chef}</span></div>}
          {separateur}
          {p.temps && <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>{etiquette(config.tempsLabel)}<span style={{ fontFamily: TEXTE, fontSize: 14, color: ts, fontWeight: 700 }}>⏱ {p.temps}</span></div>}
          {separateur}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            {etiquette(config.niveauLabel)}
            <span aria-label={`${p.difficulte} sur 5`} style={{ display: 'flex', gap: 3 }}>
              {[1, 2, 3, 4, 5].map(n => <span key={n} style={{ fontSize: 12, color: n <= p.difficulte ? or : voile(ts, '33') }}>★</span>)}
            </span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
          {plats.map((pl, i) => (
            <button key={i} type="button" onClick={() => setActif(i)} style={{ padding: '8px 18px', cursor: 'pointer', fontFamily: TEXTE, fontSize: 12, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', background: i === actif ? or : 'transparent', color: i === actif ? config.couleurTexte : voile(ts, '80'), border: `1px solid ${i === actif ? or : voile(ts, '33')}`, transition: 'all .3s' }}>{pl.categorie || pl.nom}</button>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── À PROPOS ─────────────────────────────────────────────────────────────────

function SectionAPropos({ config, mobile, savoirPlus }: Ctx & { savoirPlus: () => void }) {
  const g = useReveal(); const d = useReveal();
  const t = config.couleurTexte, or = config.couleurOr, br = config.couleurBrique;
  const photo = (url: string, style: React.CSSProperties, enfant?: React.ReactNode) => (
    <div style={{ overflow: 'hidden', position: 'relative', minWidth: 0, ...style }}>
      {url && <img className="vcu-zoom" src={url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />}
      {enfant}
    </div>
  );
  return (
    <section style={{ background: config.couleurFond, ...marge(mobile), overflow: 'hidden' }}>
      <div style={{ maxWidth: 1320, margin: '0 auto', display: 'grid', gridTemplateColumns: mobile ? 'minmax(0,1fr)' : 'repeat(2,minmax(0,1fr))', gap: mobile ? 32 : 80, alignItems: 'center' }}>
        <div ref={g.ref} className={`vcu-rvl${g.vis ? ' vis' : ''}`} style={{ position: 'relative', minWidth: 0 }}>
          <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0,1fr)' : 'repeat(2,minmax(0,1fr))', gap: 8 }}>
            {photo(config.photoAPropos1, { gridColumn: '1 / -1', height: 300 })}
            {photo(config.photoAPropos2, { height: 200 })}
            {photo(config.photoAPropos3, { height: 200 }, <div style={{ position: 'absolute', inset: 0, border: `3px solid ${or}`, pointerEvents: 'none' }} />)}
          </div>
          {config.pastilleChiffre && (
            <div style={{ position: 'absolute', top: -20, right: mobile ? -8 : -20, width: 90, height: 90, borderRadius: '50%', background: br, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', animation: 'vcu-halo 3s ease-in-out infinite' }}>
              <p style={{ fontFamily: TITRE, fontSize: 22, fontWeight: 800, color: config.couleurTexteBouton, lineHeight: 1 }}>{config.pastilleChiffre}</p>
              <p style={{ fontFamily: TEXTE, fontSize: 9, color: voile(config.couleurTexteBouton, 'cc'), textAlign: 'center', textTransform: 'uppercase', letterSpacing: '0.1em', maxWidth: 64 }}>{config.pastilleTexte}</p>
            </div>
          )}
        </div>
        <div ref={d.ref} className={`vcu-rvr${d.vis ? ' vis' : ''}`} style={{ minWidth: 0 }}>
          <Surtitre texte={config.aproposSurtitre} couleur={br} bas={18} />
          <h2 style={{ ...titre2(t, 'clamp(28px, 3.5vw, 50px)'), lineHeight: 1.15, marginBottom: 24 }}>{config.aproposTitre}<br /><Accent texte={config.aproposTitreAccent} couleur={br} /></h2>
          <p style={{ fontFamily: TEXTE, fontSize: 15, color: voile(t, '99'), lineHeight: 1.9, marginBottom: 20, whiteSpace: 'pre-line' }}>{config.descriptionAPropos}</p>
          <blockquote style={{ borderLeft: `3px solid ${or}`, paddingLeft: 20, margin: '24px 0 32px' }}>
            <p style={{ fontFamily: SCRIPT, fontSize: 22, color: or, lineHeight: 1.4 }}>"{config.philosophie}"</p>
          </blockquote>
          {config.boutonSavoirTexte && config.chefs.length > 0 && <button type="button" className="vcu-brique" onClick={savoirPlus}>{config.boutonSavoirTexte}</button>}
        </div>
      </div>
    </section>
  );
}

// ─── ATELIERS ─────────────────────────────────────────────────────────────────

function SectionCours({ config, mobile, largeur, aller }: Ctx & { aller: Aller }) {
  const rv = useReveal();
  const t = config.couleurTexte, or = config.couleurOr, br = config.couleurBrique;
  const cours = config.cours;
  if (!cours.length) return null;
  const colonnes = mobile ? 1 : Math.min(cours.length, largeur < 1100 ? 2 : 3);
  return (
    <section style={{ background: config.couleurFondAlt, ...marge(mobile) }}>
      <div ref={rv.ref} className={`vcu-rv${rv.vis ? ' vis' : ''}`} style={{ maxWidth: 1320, margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 20, marginBottom: mobile ? 36 : 56 }}>
          <div style={{ minWidth: 0 }}>
            <Surtitre texte={config.coursSurtitre} couleur={br} />
            <h2 style={titre2(t)}>{config.coursTitre}<br /><Accent texte={config.coursTitreAccent} couleur={br} /></h2>
          </div>
          <button type="button" className="vcu-contour" onClick={() => aller('cours-page')}>{config.coursBouton}</button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${colonnes}, minmax(0,1fr))`, gap: 24 }}>
          {cours.map((c, i) => (
            <div key={i} className="vcu-cours" style={{ background: config.couleurCarte }}>
              <div style={{ height: 240, overflow: 'hidden', position: 'relative' }}>
                {c.photo && <img className="vcu-zoom" src={c.photo} alt={c.titre} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />}
                {c.prix && <div style={{ position: 'absolute', top: 16, right: 16, background: br, color: config.couleurTexteBouton, padding: '8px 14px', fontFamily: TITRE, fontSize: 18, fontWeight: 700 }}>{c.prix}</div>}
                <div style={{ position: 'absolute', bottom: 0, left: '30%', width: '40%', height: 60, pointerEvents: 'none' }}>
                  <Vapeur x={15} delai={0} couleur={or} /><Vapeur x={50} delai={0.9} couleur={config.couleurTexteSombre} /><Vapeur x={80} delai={0.4} couleur={or} />
                </div>
              </div>
              <div style={{ padding: mobile ? '20px 18px 24px' : '24px 24px 28px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
                  <Thermometre niveau={c.niveau} config={config} />
                  <span style={{ fontFamily: TEXTE, fontSize: 11, color: voile(t, '73'), fontWeight: 700, letterSpacing: '0.05em' }}>
                    {[c.duree && `🕐 ${c.duree}`, c.places > 0 && `👥 ${c.places} ${config.placesTexte}`].filter(Boolean).join('  |  ')}
                  </span>
                </div>
                <h3 style={{ fontFamily: TITRE, fontSize: 20, fontWeight: 700, color: t, marginBottom: 10, lineHeight: 1.25 }}>{c.titre}</h3>
                <p style={{ fontFamily: TEXTE, fontSize: 13, color: voile(t, '8c'), lineHeight: 1.7, marginBottom: 18 }}>{c.description}</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 20 }}>
                  {c.themes.map((th, j) => <span key={j} style={{ fontFamily: TEXTE, fontSize: 10, padding: '3px 10px', background: `${or}15`, border: `1px solid ${or}40`, color: t, fontWeight: 700, letterSpacing: '0.05em' }}>{th}</span>)}
                </div>
                <div style={{ borderTop: `1px solid ${voile(t, '0f')}`, paddingTop: 14 }}>
                  {c.inclus.map((item, j) => (
                    <p key={j} style={{ fontFamily: TEXTE, fontSize: 12, color: voile(t, '80'), marginBottom: 5, display: 'flex', alignItems: 'center', gap: 6 }}><span style={{ color: br, fontSize: 10 }}>✓</span>{item}</p>
                  ))}
                </div>
                <button type="button" className="vcu-brique" style={{ marginTop: 20, width: '100%', padding: 12 }} onClick={() => aller('reservation-page', { type: 'atelier', valeur: nomAtelier(c) })}>{config.reserverTexte}</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── CHEFS ────────────────────────────────────────────────────────────────────

function SectionChefs({ config, mobile, largeur }: Ctx) {
  const rv = useReveal();
  const or = config.couleurOr, br = config.couleurBrique, cf = config.couleurFondSombre, ts = config.couleurTexteSombre;
  const chefs = config.chefs;
  if (!chefs.length) return null;
  const colonnes = mobile ? 1 : Math.min(chefs.length, largeur < 1000 ? 2 : 3);
  return (
    <section id="vcu-chefs" style={{ background: cf, ...marge(mobile) }}>
      <div ref={rv.ref} className={`vcu-rv${rv.vis ? ' vis' : ''}`} style={{ maxWidth: 1320, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: mobile ? 36 : 60 }}>
          <Surtitre texte={config.chefsSurtitre} couleur={or} />
          <h2 style={titre2(ts)}>{config.chefsTitre} <Accent texte={config.chefsTitreAccent} couleur={or} /></h2>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${colonnes}, minmax(0,1fr))`, gap: 2 }}>
          {chefs.map((chef, i) => (
            <div key={i} className="vcu-chef" style={{ position: 'relative', overflow: 'hidden', minWidth: 0, minHeight: 480, display: 'flex', alignItems: 'flex-end' }}>
              {chef.photo && <img className="vcu-photochef" src={chef.photo} alt={chef.nom} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', display: 'block', filter: 'brightness(0.75)' }} />}
              <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(to top, ${cf} 0%, transparent 50%)` }} />
              <div style={{ position: 'relative', width: '100%', padding: '28px 24px' }}>
                {chef.etoiles! > 0 && <div style={{ display: 'flex', gap: 4, marginBottom: 8 }}>{Array.from({ length: chef.etoiles! }, (_, j) => <span key={j} style={{ fontSize: 16, color: or }}>⭐</span>)}</div>}
                <h3 style={{ fontFamily: TITRE, fontSize: 22, fontWeight: 700, color: ts, marginBottom: 4 }}>{config.prefixeChef} {chef.nom}</h3>
                <p style={{ fontFamily: SCRIPT, fontSize: 14, color: or, marginBottom: 8 }}>{chef.specialite}</p>
                <p style={{ fontFamily: TEXTE, fontSize: 12, color: voile(ts, '8c'), lineHeight: 1.6 }}>{chef.bio}</p>
                <div style={{ marginTop: 12, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {chef.annees > 0 && <span style={{ fontFamily: TEXTE, fontSize: 11, padding: '4px 10px', background: `${or}20`, border: `1px solid ${or}40`, color: or }}>{chef.annees} {config.anneesTexte}</span>}
                  {chef.signature && <span style={{ fontFamily: TEXTE, fontSize: 11, padding: '4px 10px', background: `${br}20`, border: `1px solid ${br}40`, color: ts }}>🍽 {chef.signature}</span>}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── AVIS ─────────────────────────────────────────────────────────────────────

function SectionAvis({ config, mobile, largeur }: Ctx) {
  const rv = useReveal();
  const t = config.couleurTexte, or = config.couleurOr, br = config.couleurBrique;
  const avis = config.avis;
  if (!avis.length) return null;
  const colonnes = mobile ? 1 : Math.min(avis.length, largeur < 1100 ? 2 : 3);
  return (
    <section style={{ background: config.couleurFond, ...marge(mobile) }}>
      <div ref={rv.ref} className={`vcu-rv${rv.vis ? ' vis' : ''}`} style={{ maxWidth: 1320, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 56 }}>
          <Surtitre texte={config.avisSurtitre} couleur={br} />
          <h2 style={titre2(t)}>{config.avisTitre} <Accent texte={config.avisTitreAccent} couleur={br} /></h2>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${colonnes}, minmax(0,1fr))`, gap: 24 }}>
          {avis.map((a, i) => (
            <div key={i} className="vcu-avis" style={{ background: config.couleurCarte, padding: '32px 28px', borderTop: `4px solid ${or}` }}>
              <div aria-hidden="true" style={{ fontSize: 40, color: or, opacity: 0.2, lineHeight: 1, marginBottom: 8, fontFamily: TITRE }}>"</div>
              <p style={{ fontFamily: TEXTE, fontSize: 14, color: voile(t, 'a6'), lineHeight: 1.8, marginBottom: 24, fontStyle: 'italic' }}>{a.texte}</p>
              <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                {a.photo && <img src={a.photo} alt={a.auteur} style={{ width: 46, height: 46, borderRadius: '50%', objectFit: 'cover', border: `2px solid ${or}` }} />}
                <div>
                  <p style={{ fontFamily: TITRE, fontSize: 15, fontWeight: 600, color: t }}>{a.auteur}</p>
                  <p style={{ fontFamily: TEXTE, fontSize: 11, color: br, fontStyle: 'italic' }}>{a.cours}</p>
                </div>
                <div aria-label={`${a.note} sur 5`} style={{ marginLeft: 'auto', display: 'flex', gap: 2 }}>
                  {Array.from({ length: a.note }, (_, j) => <span key={j} style={{ color: or, fontSize: 12 }}>★</span>)}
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

function SectionFormules({ config, mobile, largeur, aller }: Ctx & { aller: Aller }) {
  const rv = useReveal();
  const t = config.couleurTexte, or = config.couleurOr, br = config.couleurBrique, ts = config.couleurTexteSombre;
  const formules = config.formules;
  if (!formules.length) return null;
  const empile = largeur < 900;
  return (
    <section style={{ background: config.couleurFondSombre, ...marge(mobile), position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', right: '-5%', bottom: '-10%', opacity: 0.06 }}><Assiette taille={mobile ? 300 : 500} or={or} fond={config.couleurCarte} /></div>
      <div ref={rv.ref} className={`vcu-rv${rv.vis ? ' vis' : ''}`} style={{ maxWidth: 1320, margin: '0 auto', position: 'relative' }}>
        <div style={{ textAlign: 'center', marginBottom: 60 }}>
          <Surtitre texte={config.formulesSurtitre} couleur={or} />
          <h2 style={titre2(ts)}>{config.formulesTitre} <Accent texte={config.formulesTitreAccent} couleur={or} /> {config.formulesTitreFin}</h2>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: empile ? 'minmax(0,460px)' : `repeat(${Math.min(formules.length, 3)}, minmax(0,1fr))`, justifyContent: 'center', gap: empile ? 28 : 20, alignItems: 'start' }}>
          {formules.map((f, i) => {
            const p = f.populaire;
            const doux = (a: string, b: string) => (p ? voile(t, a) : voile(ts, b));
            return (
              <div key={i} style={{ background: p ? config.couleurCarte : voile(ts, '0d'), border: `2px solid ${p ? or : voile(ts, '1a')}`, padding: '36px 28px', position: 'relative', transform: p && !empile ? 'scale(1.04)' : 'none', minWidth: 0 }}>
                {p && config.recommandeTexte && <div style={{ position: 'absolute', top: -14, left: '50%', transform: 'translateX(-50%)', background: or, color: t, fontSize: 11, fontWeight: 800, fontFamily: TEXTE, padding: '4px 18px', letterSpacing: '0.1em', textTransform: 'uppercase', whiteSpace: 'nowrap' }}>{config.recommandeTexte}</div>}
                <p style={{ fontFamily: TITRE, fontSize: 13, fontStyle: 'italic', color: p ? or : voile(ts, '99'), marginBottom: 12 }}>{config.formuleEtiquette}</p>
                <p style={{ fontFamily: TITRE, fontSize: 24, fontWeight: 800, color: p ? t : ts, marginBottom: 8 }}>{f.nom}</p>
                <div style={{ display: 'flex', alignItems: 'baseline', flexWrap: 'wrap', gap: 4, marginBottom: 8 }}>
                  <span style={{ fontFamily: TITRE, fontSize: 48, fontWeight: 800, color: p ? br : or, lineHeight: 1 }}>{f.prix}</span>
                  <span style={{ fontFamily: TEXTE, fontSize: 13, color: doux('73', '66') }}>{f.periode}</span>
                </div>
                <p style={{ fontFamily: TEXTE, fontSize: 13, color: doux('8c', '80'), marginBottom: 24, lineHeight: 1.6 }}>{f.description}</p>
                <div style={{ height: 1, background: doux('14', '1a'), marginBottom: 20 }} />
                <ul style={{ listStyle: 'none', marginBottom: 28 }}>
                  {f.inclus.map((item, j) => <li key={j} style={{ fontFamily: TEXTE, fontSize: 13, color: doux('a6', '99'), marginBottom: 10, display: 'flex', gap: 10, alignItems: 'flex-start' }}><span style={{ color: or, flexShrink: 0, marginTop: 2 }}>✓</span>{item}</li>)}
                </ul>
                <button type="button" className={p ? 'vcu-brique' : 'vcu-contour vcu-contour-sombre'} style={{ width: '100%', padding: p ? 14 : 13 }} onClick={() => aller('reservation-page', { type: 'formule', valeur: nomFormule(f) })}>{p ? config.commencerTexte : config.selectionnerTexte}</button>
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
  const [ouvert, setOuvert] = useState<number | null>(null);
  const t = config.couleurTexte, br = config.couleurBrique;
  if (!config.faq.length) return null;
  return (
    <section style={{ background: config.couleurFondAlt, ...marge(mobile) }}>
      <div ref={rv.ref} className={`vcu-rv${rv.vis ? ' vis' : ''}`} style={{ maxWidth: 860, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 56 }}>
          <Surtitre texte={config.faqSurtitre} couleur={br} />
          <h2 style={titre2(t)}>{config.faqTitre} <Accent texte={config.faqTitreAccent} couleur={br} /></h2>
        </div>
        {config.faq.map((f, i) => (
          <div key={i}>
            <button type="button" className="vcu-faq" aria-expanded={ouvert === i} onClick={() => setOuvert(ouvert === i ? null : i)}>
              <span>{f.question}</span>
              <span aria-hidden="true" style={{ color: config.couleurOr, fontSize: 22, flexShrink: 0, transition: 'transform .3s', transform: ouvert === i ? 'rotate(45deg)' : 'none' }}>+</span>
            </button>
            <div style={{ overflow: 'hidden', maxHeight: ouvert === i ? 600 : 0, visibility: ouvert === i ? 'visible' : 'hidden', transition: 'max-height .4s ease, visibility .4s' }}>
              <p style={{ fontFamily: TEXTE, fontSize: 14, color: voile(t, '99'), lineHeight: 1.9, padding: '8px 0 24px' }}>{f.reponse}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

// ─── CONTACT / RÉSERVATION → messagerie du gestionnaire ───────────────────────

function SectionContact({ config, mobile, vendeurId, choix }: Ctx & { vendeurId: number; choix: Choix }) {
  const rv = useReveal();
  const t = config.couleurTexte, or = config.couleurOr, br = config.couleurBrique;
  const formule = choix?.type === 'formule';
  const options = formule ? config.formules.map(nomFormule).filter(Boolean) : config.cours.map(nomAtelier).filter(Boolean);
  const personnes = config.choixPersonnes.filter(Boolean);
  const champs: ChampFormulaire[] = [
    { id: 'nom', type: 'text', label: config.champNom, placeholder: config.champNomExemple, requis: true },
    { id: 'email', type: 'email', label: config.champEmail, placeholder: 'votre@email.ca', requis: true },
    ...(options.length ? [{ id: 'interet', type: 'select' as const, label: formule ? config.champFormule : config.champAtelier, placeholder: formule ? '' : config.champAtelierChoix, options, defaut: choix?.valeur, largeurPleine: true }] : []),
    { id: 'date', type: 'date', label: config.champDate },
    ...(personnes.length ? [{ id: 'personnes', type: 'select' as const, label: config.champPersonnes, options: personnes, defaut: personnes[0] }] : []),
    { id: 'precisions', type: 'textarea', label: config.champMessage, placeholder: config.champMessageExemple, largeurPleine: true },
  ];
  const infos = [
    { i: '📍', l: config.adresseLabel, v: [config.adresse, config.ville].filter(Boolean).join(', ') },
    { i: '📞', l: config.telephoneLabel, v: config.telephone },
    { i: '✉️', l: config.courrielLabel, v: config.email },
  ].filter(x => x.v);
  const horaires = config.horaires.filter(Boolean);
  const carte = urlCarte(config);
  const petit: React.CSSProperties = { fontFamily: TEXTE, fontSize: 10, fontWeight: 700, color: or, letterSpacing: '0.15em', textTransform: 'uppercase' };
  return (
    <section id="vcu-contact" style={{ background: config.couleurFond, ...marge(mobile) }}>
      <div ref={rv.ref} className={`vcu-rv${rv.vis ? ' vis' : ''}`} style={{ maxWidth: 1320, margin: '0 auto', display: 'grid', gridTemplateColumns: mobile ? 'minmax(0,1fr)' : 'minmax(0,1fr) minmax(0,1.4fr)', gap: mobile ? 32 : 'clamp(32px,6vw,80px)', alignItems: 'start' }}>
        <div style={{ minWidth: 0 }}>
          <Surtitre texte={config.contactSurtitre} couleur={br} />
          <h2 style={{ ...titre2(t, 'clamp(24px, 3vw, 44px)'), lineHeight: 1.2, marginBottom: 32 }}>{config.contactTitre}<br /><Accent texte={config.contactTitreAccent} couleur={br} /></h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20, marginBottom: 36 }}>
            {infos.map((x, i) => (
              <div key={i} style={{ display: 'flex', gap: 14 }}>
                <span style={{ fontSize: 20, width: 24, flexShrink: 0 }}>{x.i}</span>
                <div style={{ minWidth: 0 }}>
                  <p style={{ ...petit, marginBottom: 3 }}>{x.l}</p>
                  <p style={{ fontFamily: TEXTE, fontSize: 14, color: voile(t, 'a6'), overflowWrap: 'anywhere' }}>{x.v}</p>
                </div>
              </div>
            ))}
          </div>
          {horaires.length > 0 && (
            <div style={{ background: config.couleurFondAlt, padding: '20px 22px', borderLeft: `4px solid ${or}` }}>
              <p style={{ ...petit, marginBottom: 12 }}>{config.horairesLabel}</p>
              {horaires.map((h, i) => <p key={i} style={{ fontFamily: TEXTE, fontSize: 13, color: voile(t, '8c'), marginBottom: 5 }}>{h}</p>)}
            </div>
          )}
          {carte && (
            <div style={{ marginTop: 24, height: 220, overflow: 'hidden', border: `2px solid ${or}20` }}>
              <iframe src={carte} width="100%" height="100%" style={{ border: 0, display: 'block' }} allowFullScreen loading="lazy" title="Localisation" />
            </div>
          )}
        </div>
        <div className="vcu-form" style={{ minWidth: 0 }}>
          <AddonContactVitrine
            key={choix ? `${choix.type}|${choix.valeur}` : 'contact'}
            isMobile={mobile}
            theme={{ primary: br, primaryText: config.couleurTexteBouton, secondary: or, bg: config.couleurCarte, text: t, textDim: voile(t, '80'), border: `${br}30`, fontTitre: TITRE, fontTexte: TEXTE }}
            data={{
              titre: config.formulaireTitre,
              champs,
              boutonTexte: config.formulaireBouton,
              messageSuccesTitre: config.succesTitre,
              messageSuccesTexte: config.succesTexte,
              messageSuccesEmoji: '🎉',
              endpoint: '/api/vitrines-contact',
              vendeurId,
              templateId: 'cours-cuisine',
              composerMessage: f => ({
                sujet: (f.interet || 'Demande de réservation').slice(0, 200),
                message: [f.interet && `Intérêt : ${f.interet}.`, f.date && `Date souhaitée : ${f.date}.`, f.personnes && `Personnes : ${f.personnes}.`, f.precisions || 'Demande envoyée depuis le site.'].filter(Boolean).join('\n'),
              }),
            }}
          />
        </div>
      </div>
    </section>
  );
}

// ─── PIED DE PAGE ─────────────────────────────────────────────────────────────

function Pied({ config, mobile, largeur, aller, liens, vendeurId }: Ctx & { aller: Aller; liens: [string, string][]; vendeurId: number }) {
  const or = config.couleurOr, ts = config.couleurTexteSombre;
  const cacherBadge = useCacherBadge(vendeurId);
  // vide = masqué, « # » = icône sans lien
  const reseaux = ([['instagram', '📸'], ['facebook', '📘'], ['youtube', '📺']] as const)
    .map(([cle, icone]) => ({ cle, icone, valeur: (config.reseaux?.[cle] || '').trim() }))
    .filter(x => x.valeur === '#' || lienWeb(x.valeur));
  const titre = (texte: string) => <p style={{ fontFamily: TEXTE, fontSize: 10, fontWeight: 700, color: or, letterSpacing: '0.2em', textTransform: 'uppercase', marginBottom: 16 }}>{texte}</p>;
  return (
    <footer style={{ background: config.couleurPied, borderTop: `1px solid ${or}20`, padding: mobile ? '48px 20px 24px' : '60px 48px 24px' }}>
      {!!vendeurId && (
        <div style={{ maxWidth: 1320, margin: '0 auto', paddingBottom: 32 }}>
          <BoutiqueInfolettre gestionnaireId={vendeurId} couleur={config.couleurBrique}
            theme={{ titre: ts, doux: voile(ts, '99'), bord: 'transparent', champFond: config.couleurPied, champBord: voile(ts, '40'), champTexte: ts, boutonTexte: config.couleurTexteBouton }} />
        </div>
      )}
      <div style={{ maxWidth: 1320, margin: '0 auto 48px', display: 'grid', gridTemplateColumns: mobile ? 'minmax(0,1fr)' : largeur < 1100 ? 'repeat(2,minmax(0,1fr))' : 'minmax(0,1.8fr) repeat(3,minmax(0,1fr))', gap: mobile ? 32 : 48 }}>
        <div style={{ minWidth: 0 }}>
          <p style={{ fontFamily: TITRE, fontSize: 11, fontStyle: 'italic', color: or, letterSpacing: '0.2em', marginBottom: 4 }}>{config.surNom}</p>
          <p style={{ fontFamily: TITRE, fontSize: 22, fontWeight: 700, color: ts, marginBottom: 16 }}>{config.nomEcole}</p>
          <p style={{ fontFamily: SCRIPT, fontSize: 18, color: or, marginBottom: 20 }}>"{config.philosophie}"</p>
          <div style={{ display: 'flex', gap: 12 }}>
            {reseaux.map(x => (x.valeur === '#'
              ? <span key={x.cle} className="vcu-social" title={x.cle}>{x.icone}</span>
              : <a key={x.cle} className="vcu-social" aria-label={x.cle} href={lienWeb(x.valeur)} target="_blank" rel="noopener noreferrer">{x.icone}</a>))}
          </div>
        </div>
        <div>
          {titre(config.piedNavigation)}
          {liens.map(([id, nom]) => <button key={id} type="button" className="vcu-pied" onClick={() => aller(id)}>{nom}</button>)}
        </div>
        <div>
          {config.cours.length > 0 && titre(config.piedAteliers)}
          {config.cours.map((c, i) => <button key={i} type="button" className="vcu-pied vcu-pied-atelier" onClick={() => aller('cours-page')}>{c.titre}</button>)}
        </div>
        <div style={{ minWidth: 0, overflowWrap: 'anywhere' }}>
          {titre(config.piedContact)}
          {config.adresse && <p className="vcu-pied" style={{ marginBottom: 6 }}>{config.adresse}</p>}
          {config.ville && <p className="vcu-pied" style={{ marginBottom: 12 }}>{config.ville}</p>}
          {config.email && <p className="vcu-pied" style={{ color: or, marginBottom: 4 }}>{config.email}</p>}
          {config.telephone && <p className="vcu-pied">{config.telephone}</p>}
        </div>
      </div>
      <div style={{ borderTop: `1px solid ${voile(ts, '0d')}`, paddingTop: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
        <div style={{ fontFamily: TEXTE, fontSize: 12, color: voile(ts, '59') }}>
          <PolitiquesVitrine gestionnaireId={vendeurId} toujours={[{ slug: 'confidentialite', nom: 'Politique de confidentialité' }]} />
        </div>
        <p style={{ fontFamily: TITRE, fontStyle: 'italic', fontSize: 12, color: voile(ts, '33') }}>© {new Date().getFullYear()} {config.nomEcole} — {config.piedDroits}</p>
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

export interface TemplateEcoleCuisineProps {
  config?: any;
  vendeurId?: number | string;
  isPreview?: boolean;
  siteId?: number | string;
  reservationActive?: boolean;
  abonnementActive?: boolean;
  pubActive?: boolean;
}

export default function TemplateEcoleCuisine({ config: configProp, vendeurId, isPreview, siteId, reservationActive, abonnementActive, pubActive }: TemplateEcoleCuisineProps) {
  const config = completerCuisine(configProp);
  const vid = Number(vendeurId || 0);
  const [page, setPage] = useState('accueil');
  const [choix, setChoix] = useState<Choix>(null);
  const [menu, setMenu] = useState(false);
  const [defile, setDefile] = useState(false);
  const { racine, largeur } = useLargeur();
  const mobile = largeur < 768;
  const compact = largeur < 1100; // les liens + le bouton ne tiennent pas en dessous
  const avecResa = !!reservationActive && !!siteId;
  const avecAbo = !!abonnementActive && !!siteId;
  const ts = config.couleurTexteSombre, or = config.couleurOr;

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
  // « En savoir plus » : la section des chefs
  const savoirPlus = () => {
    const ici = racine.current?.querySelector('#vcu-chefs');
    if (ici) ici.scrollIntoView({ behavior: 'smooth' });
    else aller('chefs-page');
  };

  const liens: [string, string][] = [
    ['accueil', config.navAccueil],
    ...(config.cours.length ? [['cours-page', config.navAteliers] as [string, string]] : []),
    ...(config.chefs.length ? [['chefs-page', config.navChefs] as [string, string]] : []),
    ...(config.plats.length ? [['plats-page', config.navMenu] as [string, string]] : []),
    ['reservation-page', config.navReserver],
  ];

  const ctx: Ctx = { config, mobile, largeur, isPreview };
  const themeSombre = { primary: config.couleurBrique, accentSecondaire: or, bg: config.couleurFondSombre, cardBg: voile(ts, '0d'), border: voile(ts, '1f'), text: ts, textDim: voile(ts, '80'), fontTitre: TITRE, fontTexte: TEXTE };

  const sections: Record<string, React.ReactNode> = {
    hero: <SectionHero {...ctx} aller={aller} />,
    ticker: <SectionTicker {...ctx} />,
    stats: <SectionStats {...ctx} />,
    plats: <SectionPlats {...ctx} />,
    apropos: <SectionAPropos {...ctx} savoirPlus={savoirPlus} />,
    cours: <SectionCours {...ctx} aller={aller} />,
    horaires: avecResa && (
      <AddonReservationEcole theme={themeSombre} data={{
        siteId, reservationActive: true,
        titreLabel: config.planningSurtitre, titre: config.planningTitre, titreAccent: config.planningTitreAccent,
        labelBoutonHeader: config.planningBouton,
        onClicBoutonHeader: () => aller('reservation-page'),
        couleurParStyle: () => or,
      }} />
    ),
    chefs: <SectionChefs {...ctx} />,
    avis: <SectionAvis {...ctx} />,
    // avec l'add-on Abonnement, les vrais forfaits remplacent les formules d'exemple
    formules: avecAbo
      ? <AddonAbonnementEcole theme={themeSombre} data={{ siteId, abonnementActif: true, titreLabel: config.formulesSurtitre, titre: config.formulesTitre, titreAccent: `${config.formulesTitreAccent} ${config.formulesTitreFin}`.trim() }} />
      : <SectionFormules {...ctx} aller={aller} />,
    sponsors: pubActive && !!vid && (
      <AddonPubSponsor
        theme={{ primary: config.couleurBrique, bg: config.couleurFond, cardBg: config.couleurCarte, border: voile(config.couleurTexte, '1a'), text: config.couleurTexte, textDim: voile(config.couleurTexte, '80'), fontTitre: TITRE, fontTexte: TEXTE }}
        data={{ siteId: vid, gestionnaireId: vid, pubActive: true, categorieSite: 'cours', titreLabel: config.partenairesTitre }} />
    ),
    faq: <SectionFAQ {...ctx} />,
    contact: <SectionContact {...ctx} vendeurId={vid} choix={null} />,
  };
  const actives = [...config.sections].filter(s => s.actif).sort((a, b) => a.ordre - b.ordre);

  const barres = (
    <span style={{ width: 20, display: 'flex', flexDirection: 'column', gap: 5 }}>
      {[0, 1, 2].map(i => <span key={i} style={{ display: 'block', height: 2, background: ts }} />)}
    </span>
  );
  const boutonIcone: React.CSSProperties = { background: 'none', border: 'none', width: 36, height: 36, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', padding: 0, color: ts };
  const ligne: React.CSSProperties = { display: 'block', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' };

  return (
    <div ref={racine} className="vcu" style={{ position: 'relative', background: config.couleurFond, color: config.couleurTexte, fontFamily: TEXTE, overflowX: 'clip', overflowWrap: 'break-word', minHeight: isPreview ? 700 : '100vh' }}>
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;0,800;1,400;1,600;1,800&family=Lato:ital,wght@0,300;0,400;0,700;1,400&family=Dancing+Script:wght@600;700&display=swap" />
      <style>{getStyle(config)}</style>

      <nav style={{ position: isPreview ? 'absolute' : 'fixed', top: 0, left: 0, right: 0, zIndex: 1000, background: voile(config.couleurFondSombre, defile ? 'f7' : 'd9'), backdropFilter: defile ? 'blur(16px)' : 'none', borderBottom: defile ? `1px solid ${or}30` : 'none', transition: 'all .4s', padding: mobile ? '0 20px' : '0 48px' }}>
        <div style={{ maxWidth: 1320, margin: '0 auto', height: 70, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
          <button type="button" aria-label="Accueil" onClick={() => aller('accueil')} style={{ cursor: 'pointer', minWidth: 0, flex: '0 1 auto', overflow: 'hidden', background: 'none', border: 'none', textAlign: 'left' }}>
            <span style={{ ...ligne, fontFamily: TITRE, fontSize: 11, color: or, letterSpacing: '0.25em', textTransform: 'uppercase', marginBottom: 2 }}>{config.surNom}</span>
            <span style={{ ...ligne, fontFamily: TITRE, fontSize: mobile ? 18 : 20, fontWeight: 700, color: ts, letterSpacing: '0.04em', lineHeight: 1.1 }}>{config.nomEcole}</span>
          </button>
          {compact ? (
            <button type="button" aria-label="Ouvrir le menu" aria-expanded={menu} onClick={() => setMenu(true)} style={boutonIcone}>{barres}</button>
          ) : (
            <>
              <div style={{ display: 'flex', gap: 'clamp(20px, 2.4vw, 32px)' }}>
                {liens.map(([id, nom]) => <button key={id} type="button" className={`vcu-lien${page === id ? ' actif' : ''}`} onClick={() => aller(id)}>{nom}</button>)}
              </div>
              {config.navBouton && <button type="button" className="vcu-brique" onClick={() => aller('reservation-page')} style={{ padding: '11px 24px', fontSize: 12, whiteSpace: 'nowrap' }}>{config.navBouton}</button>}
            </>
          )}
        </div>
      </nav>

      {compact && menu && (
        <div role="dialog" aria-label="Menu" style={{ position: isPreview ? 'absolute' : 'fixed', top: 0, left: 0, right: 0, bottom: isPreview ? undefined : 0, height: isPreview ? 700 : undefined, zIndex: 1100, background: config.couleurFondSombre, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <div style={{ height: 70, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '0 20px', borderBottom: `1px solid ${voile(ts, '1f')}` }}>
            <p style={{ fontFamily: TITRE, fontSize: 18, fontWeight: 700, color: ts }}>{config.nomEcole}</p>
            <button type="button" aria-label="Fermer le menu" onClick={() => setMenu(false)} style={{ ...boutonIcone, fontSize: 22 }}>✕</button>
          </div>
          <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', padding: '20px 20px 32px', gap: 4 }}>
            {liens.map(([id, nom]) => (
              <button key={id} type="button" onClick={() => aller(id)} style={{ textAlign: 'left', background: page === id ? voile(or, '1f') : 'none', border: 'none', borderLeft: `3px solid ${page === id ? or : 'transparent'}`, padding: '16px 14px', fontFamily: TEXTE, fontSize: 15, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: page === id ? or : ts, cursor: 'pointer' }}>{nom}</button>
            ))}
            {config.navBouton && <button type="button" className="vcu-brique" onClick={() => aller('reservation-page')} style={{ marginTop: 16, padding: 16, width: '100%' }}>{config.navBouton}</button>}
          </div>
        </div>
      )}

      <div style={{ paddingTop: 70 }}>
        {page === 'accueil' && actives.map(s => <React.Fragment key={s.id}>{sections[s.id]}</React.Fragment>)}
        {page === 'cours-page' && <SectionCours {...ctx} aller={aller} />}
        {page === 'chefs-page' && <SectionChefs {...ctx} />}
        {page === 'plats-page' && <SectionPlats {...ctx} />}
        {page === 'reservation-page' && <SectionContact {...ctx} vendeurId={vid} choix={choix} />}
        <Pied {...ctx} aller={aller} liens={liens} vendeurId={vid} />
      </div>
    </div>
  );
}