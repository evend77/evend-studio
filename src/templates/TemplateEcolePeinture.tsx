// src/templates/TemplateEcolePeinture.tsx
// e-Vend Studio — Template École de Peinture & Arts Visuels (cours-peinture)
// Style : fond blanc #fefefe / accents multicolores — Bebas Neue, Nunito, Dancing Script
// Effets : cube 3D, éclaboussures au clic, traits de pinceau, galerie 3D, particules, palette animée
// Sections ON/OFF + réordonnables — Gratuit — Catégorie : cours
// Contenu enregistré dans config.ecolePeinture du site (les anciens réglages « à plat » sont encore lus).
// Add-ons : Réservation, Abonnement, Contact → messagerie, Infolettre, Pub sponsor, « Cacher Propulsé par ».

import React, { useState, useEffect, useMemo, useRef } from 'react';
import AddonContactVitrine, { ChampFormulaire } from '../addons/contact/AddonContactVitrine';
import AddonReservationEcole from '../addons/reservation-ecole/AddonReservationEcole';
import AddonAbonnementEcole from '../addons/abonnement-ecole/AddonAbonnementEcole';
import AddonPubSponsor from '../addons/pub-sponsor/AddonPubSponsor';
import BoutiqueInfolettre from '../components/BoutiqueInfolettre';
import { completer, lienWeb, useCacherBadge, useLargeur, voile } from './communVitrine';

export interface SectionConfig { id: string; actif: boolean; ordre: number; label: string; }

export interface CoursArt {
  titre: string;
  description: string;
  photo: string;
  medium: string;
  niveau: 'Débutant' | 'Intermédiaire' | 'Avancé' | 'Tous niveaux';
  duree: string;
  prix: string;
  inclus: string[];
  couleurAccent: string;
}

export interface ArtisteProfesseur {
  nom: string;
  titre: string;
  specialite: string;
  bio: string;
  photo: string;
  oeuvreSignature: string;
  expositions: string[];
  citation: string;
  annees: number;
}

export interface OeuvreEleve {
  titre: string;
  eleve: string;
  photo: string;
  medium: string;
  cours: string;
  annee: string;
}

export interface AvisArt {
  texte: string;
  auteur: string;
  cours: string;
  photo: string;
  note: number;
}

export interface AtlierFormule {
  nom: string;
  prix: string;
  periode: string;
  description: string;
  inclus: string[];
  populaire?: boolean;
  couleur: string;
}

export interface ConfigEcolePeinture {
  atouts: { icone: string; titre: string; description: string }[];
  experiences: string[];
  couleurFondAlt: string;
  couleurCarte: string;
  couleurNav: string;
  couleurTexteSombre: string;
  couleurTexteBouton: string;
  // Textes
  surNom: string;
  navAccueil: string;
  navAteliers: string;
  navGalerie: string;
  navArtistes: string;
  navContact: string;
  navBouton: string;
  heroSurtitre: string;
  boutonAteliersTexte: string;
  boutonEssaiTexte: string;
  indiceEclaboussure: string;
  legendeCube: string;
  coursSurtitre: string;
  coursTitre: string;
  coursBouton: string;
  reserverCoursTexte: string;
  planningSurtitre: string;
  planningTitre: string;
  planningTitreAccent: string;
  planningBouton: string;
  galerieSurtitre: string;
  galerieTitre: string;
  fondee: string;
  fondeeLabel: string;
  aproposSurtitre: string;
  aproposTitre: string;
  boutonVisiterTexte: string;
  profsSurtitre: string;
  profsTitre: string;
  anneesTexte: string;
  masquerTexte: string;
  evSurtitre: string;
  evTitre: string;
  evBouton: string;
  evInscrireTexte: string;
  avisSurtitre: string;
  avisTitre: string;
  abonnementsSurtitre: string;
  partenairesTitre: string;
  faqSurtitre: string;
  faqTitre: string;
  faqPuce: string;
  contactSurtitre: string;
  contactTitre: string;
  adresseLabel: string;
  courrielLabel: string;
  telephoneLabel: string;
  horairesLabel: string;
  formulaireTitre: string;
  champPrenom: string;
  champNom: string;
  champEmail: string;
  champAtelier: string;
  champAtelierChoix: string;
  champEvenement: string;
  champExperience: string;
  champExperienceChoix: string;
  champMessage: string;
  champMessageExemple: string;
  formulaireBouton: string;
  succesTitre: string;
  succesTexte: string;
  piedNavigation: string;
  piedAteliers: string;
  piedContact: string;
  piedContactLien: string;
  piedSlogan: string;
  nomEcole: string;
  tagline: string;
  sousTagline: string;
  descriptionHero: string;
  descriptionAPropos: string;
  citation: string;
  auteurCitation: string;

  // Couleurs signature (palette)
  couleur1: string; // rouge
  couleur2: string; // bleu
  couleur3: string; // jaune
  couleur4: string; // vert
  couleur5: string; // violet
  couleurFond: string;
  couleurTexte: string;
  couleurSombre: string;

  photoHero: string;
  photoAPropos1: string;
  photoAPropos2: string;
  photoBanner: string;

  stats: { valeur: string; label: string; icone: string }[];
  cours: CoursArt[];
  professeurs: ArtisteProfesseur[];
  oeuvresEleves: OeuvreEleve[];
  avis: AvisArt[];
  formules: AtlierFormule[];
  faq: { question: string; reponse: string }[];
  evenements: { titre: string; date: string; description: string; type: string }[];

  adresse: string;
  ville: string;
  telephone: string;
  email: string;
  horaires: string[];
  reseaux: { instagram?: string; facebook?: string; youtube?: string };
  coordGoogleMaps: string;
  sections: SectionConfig[];
  vendeurId?: number;
  titreAbonnements: string;
  titreAbonnementsAccent: string;
}

// Ancienne carte d'exemple (remplacée par une carte tirée de l'adresse)
const ANCIENNE_CARTE = 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2796.7!2d-73.5698!3d45.4994!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zNDXCsDI5JzU3LjkiTiA3M8KwMzQnMTEuMyJX!5e0!3m2!1sfr!2sca!4v1';

export const CONFIG_PEINTURE_DEFAUT: ConfigEcolePeinture = {
  nomEcole: 'Atelier Chromatic',
  tagline: 'Créez.',
  sousTagline: 'Exprimez-vous.',
  descriptionHero: 'Un espace de création libre et bienveillant où chaque coup de pinceau devient une découverte. Peinture, aquarelle, acrylique, dessin — apprenez l\'art visuel à votre rythme.',
  descriptionAPropos: 'Fondé en 2012 par l\'artiste Marie-Soleil Beaumont, l\'Atelier Chromatic est bien plus qu\'une école — c\'est une communauté de créateurs passionnés. Dans nos ateliers lumineux, la technique rencontre la liberté d\'expression.',
  citation: 'Peindre, c\'est une autre façon de tenir un journal.',
  auteurCitation: 'Pablo Picasso',

  couleur1: '#e63946',
  couleur2: '#2196f3',
  couleur3: '#ffb300',
  couleur4: '#4caf50',
  couleur5: '#9c27b0',
  couleurFond: '#fefefe',
  couleurTexte: '#1a1a1a',
  couleurSombre: '#12131a',

  photoHero: 'https://images.pexels.com/photos/1646953/pexels-photo-1646953.jpeg?auto=compress&cs=tinysrgb&w=1600',
  photoAPropos1: 'https://images.pexels.com/photos/102127/pexels-photo-102127.jpeg?auto=compress&cs=tinysrgb&w=900',
  photoAPropos2: 'https://images.pexels.com/photos/1616403/pexels-photo-1616403.jpeg?auto=compress&cs=tinysrgb&w=900',
  photoBanner: 'https://images.pexels.com/photos/1183992/pexels-photo-1183992.jpeg?auto=compress&cs=tinysrgb&w=1600',

  stats: [
    { valeur: '1,200+', label: 'Artistes formés', icone: '🎨' },
    { valeur: '18',     label: 'Ateliers / semaine', icone: '🖌️' },
    { valeur: '8',      label: 'Professeurs artistes', icone: '🖼️' },
    { valeur: '97%',    label: 'Satisfaction', icone: '⭐' },
  ],

  cours: [
    {
      titre: 'Peinture Acrylique — Les Bases',
      description: 'Découvrez la peinture acrylique, ses techniques fondamentales et la théorie des couleurs. Idéal pour les débutants complets.',
      photo: 'https://images.pexels.com/photos/1646953/pexels-photo-1646953.jpeg?auto=compress&cs=tinysrgb&w=800',
      medium: 'Acrylique', niveau: 'Débutant', duree: '3h / séance', prix: '55$',
      inclus: ['Matériel fourni', 'Toile incluse', 'Livret de techniques', 'Tablier offert'],
      couleurAccent: '#e63946',
    },
    {
      titre: 'Aquarelle Intuitive',
      description: 'Laissez-vous emporter par la fluidité de l\'aquarelle. Techniques de lavis, transparences et effets mouillés-mouillés dans un esprit de lâcher-prise.',
      photo: 'https://images.pexels.com/photos/102127/pexels-photo-102127.jpeg?auto=compress&cs=tinysrgb&w=800',
      medium: 'Aquarelle', niveau: 'Tous niveaux', duree: '2h30 / séance', prix: '48$',
      inclus: ['Papier aquarelle 300g', 'Pigments professionnels', 'Accès médiathèque', 'Thé & café'],
      couleurAccent: '#2196f3',
    },
    {
      titre: 'Dessin Académique & Portrait',
      description: 'Maîtrisez les proportions, la lumière et l\'ombre. Du crayon HB au fusain, développez votre sens de l\'observation.',
      photo: 'https://images.pexels.com/photos/1616403/pexels-photo-1616403.jpeg?auto=compress&cs=tinysrgb&w=800',
      medium: 'Dessin', niveau: 'Intermédiaire', duree: '2h / séance', prix: '42$',
      inclus: ['Papier & crayons fournis', 'Modèle vivant (mensuel)', 'Correction personnalisée', 'Portfolio PDF'],
      couleurAccent: '#ffb300',
    },
    {
      titre: 'Peinture à l\'Huile — Maîtrise',
      description: 'La noblesse des maîtres anciens. Empâtements, glacis, sfumato — explorez toutes les possibilités de l\'huile sur toile.',
      photo: 'https://images.pexels.com/photos/1183992/pexels-photo-1183992.jpeg?auto=compress&cs=tinysrgb&w=800',
      medium: 'Huile', niveau: 'Avancé', duree: '4h / séance', prix: '75$',
      inclus: ['Pigments Old Holland', 'Châssis lin triple apprêt', 'Vernissage privé', 'Certificat de niveau'],
      couleurAccent: '#9c27b0',
    },
    {
      titre: 'Art Numérique & Illustration',
      description: 'Tablette graphique, Procreate et Photoshop — créez des illustrations digitales professionnelles dans un cadre créatif stimulant.',
      photo: 'https://images.pexels.com/photos/196644/pexels-photo-196644.jpeg?auto=compress&cs=tinysrgb&w=800',
      medium: 'Numérique', niveau: 'Débutant', duree: '3h / séance', prix: '65$',
      inclus: ['Tablette iPad fournie', 'Licence Procreate', 'Ressources numériques', 'Portfolio en ligne'],
      couleurAccent: '#4caf50',
    },
    {
      titre: 'Atelier Libre — Création Personnelle',
      description: 'Un espace ouvert pour pratiquer votre discipline au rythme qui vous convient. Conseil sur demande par nos artistes résidents.',
      photo: 'https://images.pexels.com/photos/1646953/pexels-photo-1646953.jpeg?auto=compress&cs=tinysrgb&w=800',
      medium: 'Libre', niveau: 'Tous niveaux', duree: '3h', prix: '35$',
      inclus: ['Accès atelier équipé', 'Matériel de base dispo', 'Musique & ambiance', 'Café & snacks'],
      couleurAccent: '#ff5722',
    },
  ],

  professeurs: [
    {
      nom: 'Marie-Soleil Beaumont',
      titre: 'Fondatrice & Artiste Peintre',
      specialite: 'Peinture abstraite & Acrylique',
      bio: 'Diplômée de l\'UQAM en arts visuels, Marie-Soleil a exposé dans plus de 30 galeries au Québec et en Europe. Sa pédagogie douce et intuitive a transformé des centaines de débutants en artistes confiants.',
      photo: 'https://images.pexels.com/photos/3822622/pexels-photo-3822622.jpeg?auto=compress&cs=tinysrgb&w=400',
      oeuvreSignature: 'Série "Chromatic Dreams" (2022)',
      expositions: ['Musée d\'art contemporain — 2023', 'Galerie Simon Blais — 2021', 'Biennale de Montréal — 2019'],
      citation: 'Chaque erreur est un coup de pinceau inattendu.',
      annees: 14,
    },
    {
      nom: 'Jacques Tremblante',
      titre: 'Maître en Aquarelle',
      specialite: 'Aquarelle & Techniques mixtes',
      bio: 'Formé à Paris aux Beaux-Arts, Jacques est reconnu comme l\'un des aquarellistes les plus talentueux du Québec. Ses cours fusionnent rigueur technique et liberté créatrice.',
      photo: 'https://images.pexels.com/photos/5669619/pexels-photo-5669619.jpeg?auto=compress&cs=tinysrgb&w=400',
      oeuvreSignature: '"Lumières sur le Saint-Laurent" (2021)',
      expositions: ['Salon des aquarellistes de France — 2022', 'Galerie Orange — 2020'],
      citation: 'L\'aquarelle pardonne et surprend toujours.',
      annees: 18,
    },
    {
      nom: 'Sofia Nakamura',
      titre: 'Illustratrice & Prof Art Numérique',
      specialite: 'Illustration numérique & Character design',
      bio: 'Ex-directrice artistique pour une agence de design primée, Sofia apporte son expertise du monde professionnel en studio. Ses élèves ont été publiés dans des magazines et exposés lors de festivals.',
      photo: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=400',
      oeuvreSignature: '"Série Botanical AI" — NFT collection (2023)',
      expositions: ['Adobe MAX Gallery — 2023', 'Fantasia Festival — 2022'],
      citation: 'Les pixels ont autant d\'âme que la toile.',
      annees: 9,
    },
  ],

  oeuvresEleves: [
    { titre: 'Montréal au crépuscule', eleve: 'Isabelle T.', photo: 'https://images.pexels.com/photos/1183992/pexels-photo-1183992.jpeg?auto=compress&cs=tinysrgb&w=600', medium: 'Acrylique', cours: 'Peinture Acrylique', annee: '2024' },
    { titre: 'Série florale', eleve: 'Pierre A.', photo: 'https://images.pexels.com/photos/102127/pexels-photo-102127.jpeg?auto=compress&cs=tinysrgb&w=600', medium: 'Aquarelle', cours: 'Aquarelle Intuitive', annee: '2024' },
    { titre: 'Portrait imaginaire', eleve: 'Camille R.', photo: 'https://images.pexels.com/photos/1616403/pexels-photo-1616403.jpeg?auto=compress&cs=tinysrgb&w=600', medium: 'Fusain', cours: 'Dessin Académique', annee: '2023' },
    { titre: 'Abstraction urbaine', eleve: 'Marc L.', photo: 'https://images.pexels.com/photos/1646953/pexels-photo-1646953.jpeg?auto=compress&cs=tinysrgb&w=600', medium: 'Huile', cours: 'Peinture à l\'Huile', annee: '2024' },
    { titre: 'Character design', eleve: 'Ana S.', photo: 'https://images.pexels.com/photos/196644/pexels-photo-196644.jpeg?auto=compress&cs=tinysrgb&w=600', medium: 'Numérique', cours: 'Art Numérique', annee: '2024' },
    { titre: 'Paysage intérieur', eleve: 'Jean-Paul M.', photo: 'https://images.pexels.com/photos/1183992/pexels-photo-1183992.jpeg?auto=compress&cs=tinysrgb&w=600', medium: 'Acrylique', cours: 'Atelier Libre', annee: '2023' },
  ],

  avis: [
    { texte: 'Je n\'avais jamais tenu un pinceau de ma vie à 52 ans. Après 3 mois avec Marie-Soleil, j\'ai réalisé ma première exposition! L\'atmosphère de l\'atelier est magique — jamais de jugement, toujours des encouragements.', auteur: 'Louise Bergeron', cours: 'Peinture Acrylique', photo: 'https://images.pexels.com/photos/3763188/pexels-photo-3763188.jpeg?auto=compress&cs=tinysrgb&w=200', note: 5 },
    { texte: 'Les cours d\'aquarelle de Jacques ont complètement transformé ma façon de voir la lumière. Sa pédagogie est extraordinaire — technique solide et liberté créative en même temps.', auteur: 'François Côté', cours: 'Aquarelle Intuitive', photo: 'https://images.pexels.com/photos/5668858/pexels-photo-5668858.jpeg?auto=compress&cs=tinysrgb&w=200', note: 5 },
    { texte: 'Sofia est une enseignante hors pair. Grâce à ses cours d\'illustration numérique, j\'ai décroché mon premier contrat avec une maison d\'édition. Atelier Chromatic a changé ma vie!', auteur: 'Kim Nguyen', cours: 'Art Numérique', photo: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=200', note: 5 },
  ],

  formules: [
    { nom: 'Curieux', prix: '95$', periode: '/ mois', description: '2 ateliers par mois pour explorer l\'art à votre rythme.', inclus: ['2 ateliers au choix', 'Matériel de base inclus', 'Accès galerie membres', 'Newsletter artistes'], populaire: false, couleur: '#ffb300' },
    { nom: 'Créateur', prix: '195$', periode: '/ mois', description: 'Pratiquez intensément et progressez rapidement.', inclus: ['6 ateliers / mois', 'Matériel illimité', 'Atelier libre mensuel', 'Accès bibliothèque art', 'Critique mensuelle', 'Vernissage saisonnier'], populaire: true, couleur: '#e63946' },
    { nom: 'Artiste', prix: '340$', periode: '/ mois', description: 'L\'expérience complète pour qui prend l\'art au sérieux.', inclus: ['Ateliers illimités', 'Cours privé mensuel', 'Studio personnel 10h/mois', 'Portfolio professionnel', 'Exposition annuelle garantie', 'Matériel premium offert'], populaire: false, couleur: '#9c27b0' },
  ],

  faq: [
    { question: 'Dois-je avoir du talent pour commencer?', reponse: 'Absolument pas! Le talent est une croyance — la technique s\'apprend. Nos professeurs ont accompagné des centaines de "je ne sais pas du tout dessiner" qui sont devenus de vrais artistes. L\'essentiel c\'est l\'envie.' },
    { question: 'Quel medium dois-je choisir pour commencer?', reponse: 'L\'acrylique est idéal pour débuter — elle sèche vite, se corrige facilement et est peu coûteuse. L\'aquarelle est plus intuitive mais moins pardonnante. Venez nous rencontrer et on vous guidera selon votre personnalité créative!' },
    { question: 'Puis-je apporter mon propre matériel?', reponse: 'Oui, absolument! Mais tout le matériel nécessaire est fourni dans nos cours, alors vous n\'avez rien à acheter pour commencer. Avec le temps, vous développerez vos préférences.' },
    { question: 'Y a-t-il des ateliers pour enfants?', reponse: 'Oui! Nous offrons des ateliers spéciaux pour les 6-12 ans et les 12-17 ans, le samedi matin. Ces cours sont adaptés pour allier apprentissage technique et jeu créatif.' },
    { question: 'Comment se déroule un vernissage?', reponse: 'Deux fois par an, nous organisons un vernissage où les élèves exposent leurs meilleures créations. C\'est un événement festif ouvert au public, avec vin et fromages, qui célèbre les progrès de notre communauté.' },
  ],

  evenements: [
    { titre: 'Vernissage Printemps', date: '14 juin 2027', description: 'Exposition des œuvres de nos élèves de la saison. Vernissage public avec vin et musique live.', type: 'Vernissage' },
    { titre: 'Atelier Spécial — Encre de Chine', date: '28 juin 2027', description: 'Une journée immersive dans l\'art millénaire de l\'encre. Maître invité de Paris.', type: 'Atelier spécial' },
    { titre: 'Paint & Sip — Soirée Rosé', date: '12 juillet 2027', description: 'Un atelier convivial en soirée, verre de rosé à la main. Parfait pour débutants et entre amis!', type: 'Soirée' },
    { titre: 'Stage Intensif — Été', date: '4-8 août 2027', description: 'Une semaine complète d\'immersion artistique, du dessin au vernissage final.', type: 'Stage' },
  ],

  adresse: '4200 rue Saint-Denis',
  ville: 'Montréal, QC H2J 2K8',
  telephone: '(514) 555-0490',
  email: 'bonjour@atelierchromatic.ca',
  horaires: ['Mar – Ven : 10h – 21h', 'Samedi : 9h – 17h', 'Dimanche : 10h – 16h', 'Lundi : Fermé'],
  reseaux: { instagram: '#', facebook: '#', youtube: '#' },
  coordGoogleMaps: '',

  sections: [
    { id: 'hero',        actif: true, ordre: 1,  label: 'Hero + Cube 3D'              },
    { id: 'stats',       actif: true, ordre: 2,  label: 'Chiffres clés'               },
    { id: 'cours',       actif: true, ordre: 3,  label: 'Nos ateliers'                },
    { id: 'horaires',    actif: true, ordre: 4,  label: 'Horaires & Réservation'      },
    { id: 'galerie3d',   actif: true, ordre: 5,  label: 'Galerie 3D — Œuvres élèves'  },
    { id: 'apropos',     actif: true, ordre: 6,  label: 'À propos & philosophie'      },
    { id: 'professeurs', actif: true, ordre: 7,  label: 'Nos artistes-professeurs'    },
    { id: 'evenements',  actif: true, ordre: 8,  label: 'Événements à venir'          },
    { id: 'avis',        actif: true, ordre: 9,  label: 'Témoignages'                 },
    { id: 'formules',    actif: true, ordre: 10, label: 'Abonnements'                 },
    { id: 'sponsors',    actif: true, ordre: 11, label: 'Espace partenaires'          },
    { id: 'faq',         actif: true, ordre: 12, label: 'FAQ'                         },
    { id: 'contact',     actif: true, ordre: 13, label: 'Contact & Inscription'       },
  ],
  titreAbonnements: 'Votre',
  titreAbonnementsAccent: 'pass création',

  atouts: [
    { icone: '🎨', titre: 'Liberté créative', description: 'Aucun jugement, toute expression est valide' },
    { icone: '🖌️', titre: 'Technique solide', description: "Bases rigoureuses pour s'exprimer librement" },
    { icone: '🤝', titre: 'Communauté', description: 'Des artistes qui se soutiennent mutuellement' },
    { icone: '🌟', titre: 'Excellence', description: 'Des professeurs artistes reconnus' },
  ],
  experiences: ['Aucune expérience', "J'ai déjà peint un peu", 'Débutant régulier', 'Intermédiaire', 'Artiste avancé'],
  couleurFondAlt: '#f8f8f8',
  couleurCarte: '#ffffff',
  couleurNav: '#12131a',
  couleurTexteSombre: '#ffffff',
  couleurTexteBouton: '#ffffff',

  // Textes
  surNom: 'École d\'arts visuels',
  navAccueil: 'Accueil',
  navAteliers: 'Ateliers',
  navGalerie: 'Galerie',
  navArtistes: 'Artistes',
  navContact: 'Inscription',
  navBouton: '🎨 S\'inscrire',
  heroSurtitre: '🖌️ Bienvenue à {nom}',
  boutonAteliersTexte: 'Voir nos ateliers',
  boutonEssaiTexte: 'Essai gratuit',
  indiceEclaboussure: '✨ Cliquez n\'importe où pour éclabousser de la peinture!',
  legendeCube: 'Œuvres de nos élèves',
  coursSurtitre: 'Nos ateliers',
  coursTitre: 'Choisissez votre médium',
  coursBouton: 'Tous les ateliers →',
  reserverCoursTexte: 'Réserver ce cours',
  planningSurtitre: 'Planning',
  planningTitre: 'Horaires des',
  planningTitreAccent: 'ateliers',
  planningBouton: 'Réserver une place',
  galerieSurtitre: 'Galerie',
  galerieTitre: 'Œuvres de nos élèves',
  fondee: '2012',
  fondeeLabel: 'Fondée',
  aproposSurtitre: 'Notre atelier',
  aproposTitre: 'Bien plus qu\'une école',
  boutonVisiterTexte: 'Visiter l\'atelier 🖌️',
  profsSurtitre: 'Vos mentors',
  profsTitre: 'Artistes & Pédagogues',
  anneesTexte: 'ans d\'expérience — En savoir plus ↓',
  masquerTexte: '↑ Masquer',
  evSurtitre: 'Agenda',
  evTitre: 'Événements à venir',
  evBouton: 'S\'inscrire →',
  evInscrireTexte: 'S\'inscrire',
  avisSurtitre: 'Témoignages',
  avisTitre: 'Ils ont créé avec nous',
  abonnementsSurtitre: 'Formules',
  partenairesTitre: 'Nos partenaires',
  faqSurtitre: 'FAQ',
  faqTitre: 'Questions Fréquentes',
  faqPuce: '🎨',
  contactSurtitre: 'Nous rejoindre',
  contactTitre: 'Commencez à créer',
  adresseLabel: 'Adresse',
  courrielLabel: 'Courriel',
  telephoneLabel: 'Téléphone',
  horairesLabel: 'Horaires',
  formulaireTitre: 'Inscription ou renseignements',
  champPrenom: 'Prénom',
  champNom: 'Nom',
  champEmail: 'Email',
  champAtelier: 'Atelier souhaité',
  champAtelierChoix: 'Choisir un atelier...',
  champEvenement: 'Événement',
  champExperience: 'Expérience artistique',
  champExperienceChoix: 'Votre niveau...',
  champMessage: 'Message',
  champMessageExemple: 'Questions, objectifs, médium préféré...',
  formulaireBouton: '🖌️ Envoyer ma demande',
  succesTitre: 'Message envoyé!',
  succesTexte: 'À très bientôt à l\'atelier!',
  piedNavigation: 'Navigation',
  piedAteliers: 'Ateliers',
  piedContact: 'Contact',
  piedContactLien: 'Contact',
  piedSlogan: '🎨 Créer, c\'est vivre',
};

// ─── LECTURE DES RÉGLAGES ─────────────────────────────────────────────────────

const chaine = (v: any) => (typeof v === 'string' ? v : '');
// Certains anciens réglages ont été enregistrés comme objets à clés numériques
const tableau = (l: any): any[] => (Array.isArray(l) ? l : l && typeof l === 'object' ? Object.values(l) : []);
const objets = (l: any) => tableau(l).filter((x: any) => x && typeof x === 'object');
const chaines = (l: any): string[] => tableau(l).filter(x => typeof x === 'string');
const couleurOu = (v: any, def: string) => (/^#[0-9a-fA-F]{6}$/.test(chaine(v)) ? v : def);
const champsTexte = (x: any, cles: string[]) => Object.fromEntries(cles.map(k => [k, chaine(x[k])])) as any;
const NIVEAUX: CoursArt['niveau'][] = ['Débutant', 'Intermédiaire', 'Avancé', 'Tous niveaux'];

export const COULEURS_PEINTURE = ['couleur1', 'couleur2', 'couleur3', 'couleur4', 'couleur5', 'couleurFond', 'couleurFondAlt', 'couleurCarte', 'couleurTexte', 'couleurSombre', 'couleurNav', 'couleurTexteSombre', 'couleurTexteBouton'] as const;

export function completerPeinture(c: any): ConfigEcolePeinture {
  const d = CONFIG_PEINTURE_DEFAUT;
  const src: any = c && typeof c === 'object' ? { ...c } : {};
  for (const k of ['stats', 'cours', 'professeurs', 'oeuvresEleves', 'avis', 'formules', 'faq', 'evenements', 'horaires', 'atouts', 'experiences']) {
    if (src[k] !== undefined && src[k] !== null) src[k] = tableau(src[k]);
  }
  const r = completer(d, src);
  const couleurs = Object.fromEntries(COULEURS_PEINTURE.map(k => [k, couleurOu(r[k], d[k])])) as Pick<ConfigEcolePeinture, typeof COULEURS_PEINTURE[number]>;

  const gardees: any[] = objets(r.sections).filter((s: any) => d.sections.some(k => k.id === s.id))
    .map((s: any) => ({ id: s.id, actif: s.actif !== false, ordre: Number(s.ordre) || 0, label: d.sections.find(k => k.id === s.id)!.label }));
  const ordreMax = Math.max(0, ...gardees.map(s => s.ordre));
  const manquantes = d.sections.filter(k => !gardees.some(s => s.id === k.id));
  const sections = !gardees.length ? d.sections : [
    ...gardees,
    ...manquantes.map((k, i) => {
      // les partenaires se placent avant la FAQ plutôt qu'après le contact
      const faq = gardees.find(s => s.id === 'faq');
      return { ...k, ordre: k.id === 'sponsors' && faq ? faq.ordre - 0.5 : ordreMax + i + 1 };
    }),
  ];

  return {
    ...r,
    ...couleurs,
    // l'ancienne carte d'exemple ne correspondait à aucune adresse
    coordGoogleMaps: r.coordGoogleMaps === ANCIENNE_CARTE ? '' : r.coordGoogleMaps,
    sections,
    stats: objets(r.stats).map(x => champsTexte(x, ['valeur', 'label', 'icone'])),
    cours: objets(r.cours).map(x => ({ ...champsTexte(x, ['titre', 'description', 'photo', 'medium', 'duree', 'prix']), niveau: NIVEAUX.includes(x.niveau) ? x.niveau : 'Tous niveaux', inclus: chaines(x.inclus), couleurAccent: couleurOu(x.couleurAccent, couleurs.couleur1) })),
    professeurs: objets(r.professeurs).map(x => ({ ...champsTexte(x, ['nom', 'titre', 'specialite', 'bio', 'photo', 'oeuvreSignature', 'citation']), expositions: chaines(x.expositions), annees: Number(x.annees) || 0 })),
    oeuvresEleves: objets(r.oeuvresEleves).map(x => champsTexte(x, ['titre', 'eleve', 'photo', 'medium', 'cours', 'annee'])),
    avis: objets(r.avis).map(x => ({ ...champsTexte(x, ['texte', 'auteur', 'cours', 'photo']), note: Math.max(0, Math.min(5, Math.round(Number(x.note) || 0))) })),
    formules: objets(r.formules),
    faq: objets(r.faq).map(x => champsTexte(x, ['question', 'reponse'])),
    evenements: objets(r.evenements).map(x => champsTexte(x, ['titre', 'date', 'description', 'type'])),
    atouts: objets(r.atouts).map(x => champsTexte(x, ['icone', 'titre', 'description'])),
    experiences: chaines(r.experiences),
    horaires: chaines(r.horaires),
  };
}

// config.ecolePeinture, sinon les anciens réglages enregistrés directement à la racine
export function lireConfigPeinture(config: any) {
  if (config?.ecolePeinture) return config.ecolePeinture;
  return typeof config?.nomEcole === 'string' ? config : undefined;
}

// Carte : générée depuis l'adresse, ou lien Google Maps saisi par le gestionnaire
export function urlCarte(c: ConfigEcolePeinture): string {
  const saisi = (c.coordGoogleMaps || '').trim();
  const lien = saisi.match(/src=["']([^"']+)["']/)?.[1] || saisi;
  if (/^https:\/\/((www|maps)\.)?google\.(com|ca)\/maps/i.test(lien)) return lien;
  const adresse = [c.adresse, c.ville].filter(Boolean).join(', ');
  return adresse ? `https://www.google.com/maps?q=${encodeURIComponent(adresse)}&output=embed` : '';
}

// ─── HELPERS ──────────────────────────────────────────────────────────────────

const TITRE = "'Bebas Neue', cursive";
const TEXTE = "'Nunito', sans-serif";
const SCRIPT = "'Dancing Script', cursive";
const fondImage = (url: string) => (url ? `url("${url.replace(/["\\\n\r]/g, encodeURIComponent)}")` : undefined);
const palette = (c: ConfigEcolePeinture) => [c.couleur1, c.couleur2, c.couleur3, c.couleur4, c.couleur5];
const degrade = (c: ConfigEcolePeinture, angle = 90) => `linear-gradient(${angle}deg, ${palette(c).join(', ')})`;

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

interface Ctx { config: ConfigEcolePeinture; mobile: boolean; tablette: boolean; largeur: number; }
type Choix = { type: 'atelier' | 'evenement'; valeur: string } | null;
type Aller = (page: string, choix?: Choix) => void;

const marge = (mobile: boolean): React.CSSProperties => ({ padding: mobile ? '60px 20px' : '100px 48px' });
const nomAtelier = (c: CoursArt) => `${c.titre}${c.medium ? ` (${c.medium})` : ''}${c.prix ? ` — ${c.prix}` : ''}`;

function Surtitre({ texte, couleur, bas = 14 }: { texte: string; couleur: string; bas?: number }) {
  return texte ? <p style={{ fontFamily: TEXTE, fontSize: 11, fontWeight: 800, color: couleur, letterSpacing: '0.25em', textTransform: 'uppercase', marginBottom: bas }}>{texte}</p> : null;
}
const grandTitre = (couleur: string, taille = 'clamp(40px,6vw,80px)'): React.CSSProperties => ({ fontFamily: TITRE, fontSize: taille, color: couleur, letterSpacing: '0.02em', lineHeight: 1 });

function getStyle(c: ConfigEcolePeinture) {
  const t = c.couleurTexte;
  // :where() = priorité nulle, pour ne pas écraser le style des add-ons
  return `
    :where(.vpe) *, :where(.vpe) { box-sizing:border-box; margin:0; padding:0; }
    .vpe [id^="vpe-"] { scroll-margin-top:80px; }
    @keyframes vpe-cube { 0%,100%{transform:rotateX(-15deg) rotateY(0deg) translateY(0)} 50%{transform:rotateX(-20deg) rotateY(180deg) translateY(-20px)} }
    @keyframes vpe-eclaboussure { 0%{transform:scale(0) rotate(0deg);opacity:1} 60%{transform:scale(1.2) rotate(var(--rot));opacity:.9} 100%{transform:scale(1) rotate(var(--rot));opacity:0} }
    @keyframes vpe-particule { 0%{transform:translateY(0) translateX(0) rotate(0deg);opacity:.6} 33%{transform:translateY(-30px) translateX(15px) rotate(120deg);opacity:.8} 66%{transform:translateY(-10px) translateX(-10px) rotate(240deg);opacity:.5} 100%{transform:translateY(0) translateX(0) rotate(360deg);opacity:.6} }
    @keyframes vpe-monte { from{opacity:0;transform:translateY(28px)} to{opacity:1;transform:translateY(0)} }
    @keyframes vpe-teinte { 0%{filter:hue-rotate(0deg)} 100%{filter:hue-rotate(360deg)} }
    @keyframes vpe-reflet { 0%{background-position:-200% 0} 100%{background-position:200% 0} }
    .vpe-rv { opacity:0; transform:translateY(32px); transition:opacity .9s,transform .9s; }
    .vpe-rv.vis { opacity:1; transform:none; }
    .vpe-rvl { opacity:0; transform:translateX(-44px); transition:opacity .9s,transform .9s; }
    .vpe-rvr { opacity:0; transform:translateX(44px); transition:opacity .9s,transform .9s; }
    .vpe-rvl.vis, .vpe-rvr.vis { opacity:1; transform:none; }
    .vpe-peinture { clip-path:circle(0% at 10% 50%); transition:clip-path 1.2s cubic-bezier(.4,0,.2,1); }
    .vpe-peinture.vis { clip-path:circle(150% at 10% 50%); }
    .vpe-btn { background:${c.couleur1}; color:${c.couleurTexteBouton}; border:none; padding:15px 38px; font-family:${TEXTE}; font-size:13px; font-weight:800; letter-spacing:.08em; text-transform:uppercase; cursor:pointer; border-radius:3px; transition:filter .25s,transform .2s,box-shadow .3s; box-shadow:4px 4px 0 rgba(0,0,0,.15); }
    .vpe-btn:hover { filter:brightness(1.12); transform:translate(-2px,-2px); box-shadow:6px 6px 0 rgba(0,0,0,.2); }
    .vpe-contour { background:transparent; color:${t}; border:2px solid ${t}; padding:14px 36px; font-family:${TEXTE}; font-size:13px; font-weight:800; letter-spacing:.08em; text-transform:uppercase; cursor:pointer; border-radius:3px; transition:all .25s; }
    .vpe-contour:hover { background:${t}; color:${c.couleurFond}; transform:translate(-2px,-2px); }
    .vpe-contour-sombre { color:${c.couleurTexteSombre}; border-color:${voile(c.couleurTexteSombre, '80')}; }
    .vpe-contour-sombre:hover { background:${c.couleurTexteSombre}; color:${c.couleurSombre}; }
    .vpe-lien { font-family:${TEXTE}; font-size:11px; font-weight:800; letter-spacing:.15em; text-transform:uppercase; color:${voile(c.couleurTexteSombre, 'd9')}; cursor:pointer; background:none; border:none; transition:color .2s; position:relative; padding:4px 0; white-space:nowrap; }
    .vpe-lien::after { content:''; position:absolute; bottom:-2px; left:0; right:0; height:2px; background:${c.couleur3}; transform:scaleX(0); transition:transform .3s; }
    .vpe-lien:hover, .vpe-lien.actif { color:${c.couleur3}; }
    .vpe-lien:hover::after, .vpe-lien.actif::after { transform:scaleX(1); }
    .vpe-cours { overflow:hidden; transition:transform .4s cubic-bezier(.34,1.56,.64,1),box-shadow .4s; min-width:0; }
    .vpe-cours:hover { transform:translateY(-10px) rotate(-1deg); box-shadow:8px 8px 0 rgba(0,0,0,.12); }
    .vpe-reserver { width:100%; padding:13px; border:none; color:${c.couleurTexteBouton}; font-family:${TEXTE}; font-size:13px; font-weight:800; letter-spacing:.08em; text-transform:uppercase; cursor:pointer; transition:filter .2s,transform .15s,box-shadow .2s; box-shadow:4px 4px 0 rgba(0,0,0,.12); }
    .vpe-reserver:hover { filter:brightness(1.1); transform:translate(-2px,-2px); box-shadow:6px 6px 0 rgba(0,0,0,.15); }
    .vpe-medium { display:inline-block; padding:4px 12px; border-radius:2px; font-family:${TEXTE}; font-size:10px; font-weight:800; letter-spacing:.1em; text-transform:uppercase; color:${c.couleurTexteBouton}; }
    .vpe-zoom { transition:transform .6s; }
    .vpe-zoom:hover { transform:scale(1.06); }
    .vpe-ev { overflow:hidden; transition:transform .3s,box-shadow .3s; min-width:0; }
    .vpe-ev:hover { transform:translateY(-6px) rotate(-1deg); box-shadow:6px 6px 0 var(--col-voile); }
    .vpe-evbtn { background:none; border:2px solid var(--col); color:var(--col); font-family:${TEXTE}; font-size:11px; font-weight:800; padding:8px 18px; cursor:pointer; letter-spacing:.08em; text-transform:uppercase; transition:all .2s; }
    .vpe-evbtn:hover { background:var(--col); color:${c.couleurTexteBouton}; }
    .vpe-avis { transition:transform .3s,box-shadow .3s; box-shadow:4px 4px 0 var(--col-leger); min-width:0; }
    .vpe-avis:hover { transform:translate(-3px,-3px); box-shadow:8px 8px 0 var(--col-leger); }
    .vpe-faq { width:100%; background:none; border:none; cursor:pointer; padding:18px 0; display:flex; justify-content:space-between; align-items:center; gap:14px; font-family:${TEXTE}; font-size:16px; font-weight:700; color:${t}; text-align:left; border-bottom:2px solid ${voile(t, '0f')}; transition:color .2s; }
    .vpe-faq:hover { color:${c.couleur1}; }
    .vpe-form .evend-addon-contact > div { border-right:none !important; border-bottom:none !important; border-left:4px solid ${c.couleur2} !important; }
    .vpe-form .evend-addon-contact .ea-inp { background:${voile(t, '08')}; border:none; border-bottom:2px solid ${voile(t, '26')}; }
    .vpe-form .evend-addon-contact .ea-inp:focus { border-bottom-color:${c.couleur1}; }
    .vpe-pied { background:none; border:none; padding:0; text-align:left; font-family:${TEXTE}; font-size:13px; color:${voile(c.couleurTexteSombre, '66')}; margin-bottom:7px; display:block; transition:color .2s; }
    button.vpe-pied { cursor:pointer; }
    button.vpe-pied:hover { color:${c.couleur3}; }
    .vpe-social { width:36px; height:36px; background:${voile(c.couleurTexteSombre, '14')}; border:2px solid ${voile(c.couleurTexteSombre, '26')}; display:flex; align-items:center; justify-content:center; font-size:15px; text-decoration:none; transition:border-color .2s; }
    a.vpe-social:hover { border-color:${c.couleur1}; }
    .vpe-pastille { transition:transform .2s; }
    .vpe-pastille:hover { transform:scale(1.3); }
    @media (prefers-reduced-motion: reduce) { .vpe * { animation:none !important; transition:none !important; } .vpe-rv, .vpe-rvl, .vpe-rvr { opacity:1; transform:none; } .vpe-peinture { clip-path:none; } }
  `;
}

// ─── ÉCLABOUSSURES ────────────────────────────────────────────────────────────

interface Eclabousse { id: number; x: number; y: number; couleur: string; taille: number; rotation: number; }

function EclaboussureLayer({ couleurs }: { couleurs: string[] }) {
  const [eclaboussures, setEclaboussures] = useState<Eclabousse[]>([]);
  const idRef = useRef(0);
  const minuteries = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => minuteries.current.forEach(clearTimeout), []);

  const eclabousser = (e: React.MouseEvent) => {
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const nouvelles = Array.from({ length: 6 }, () => ({
      id: idRef.current++,
      x: x + (Math.random() - 0.5) * 60,
      y: y + (Math.random() - 0.5) * 60,
      couleur: couleurs[Math.floor(Math.random() * couleurs.length)],
      taille: 20 + Math.random() * 60,
      rotation: Math.random() * 360,
    }));
    setEclaboussures(prev => [...prev, ...nouvelles]);
    minuteries.current.push(setTimeout(() => setEclaboussures(prev => prev.slice(6)), 900));
  };

  return (
    <div data-eclaboussures onClick={eclabousser} style={{ position: 'absolute', inset: 0, cursor: 'crosshair', zIndex: 5, overflow: 'hidden' }}>
      {eclaboussures.map(e => (
        <svg key={e.id} aria-hidden="true" viewBox="0 0 100 100" style={{ position: 'absolute', left: e.x - e.taille, top: e.y - e.taille, width: e.taille * 2, height: e.taille * 2, pointerEvents: 'none', animation: 'vpe-eclaboussure .8s ease-out forwards', ['--rot' as any]: `${e.rotation}deg`, zIndex: 10 }}>
          <path d="M50,15 Q70,10 80,30 Q95,45 85,65 Q75,85 55,88 Q35,92 20,75 Q5,58 15,38 Q25,18 50,15Z" fill={e.couleur} opacity="0.85" />
          <circle cx="65" cy="35" r="8" fill={e.couleur} opacity="0.7" />
          <circle cx="30" cy="65" r="5" fill={e.couleur} opacity="0.6" />
          <ellipse cx="75" cy="70" rx="10" ry="6" fill={e.couleur} opacity="0.5" transform={`rotate(${e.rotation * 0.3} 75 70)`} />
        </svg>
      ))}
    </div>
  );
}

// ─── PARTICULES / TRAIT DE PINCEAU / CUBE / PALETTE ───────────────────────────

function ParticulesArt({ couleurs }: { couleurs: string[] }) {
  // Positions calculées une seule fois : elles ne sautent plus à chaque rafraîchissement
  const particules = useMemo(() => Array.from({ length: 24 }, () => ({
    x: Math.random() * 100, y: Math.random() * 100, taille: 4 + Math.random() * 10,
    delai: Math.random() * 5, duree: 5 + Math.random() * 4, rond: Math.random() > 0.5,
  })), []);
  return (
    <div aria-hidden="true" style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden' }}>
      {particules.map((p, i) => <div key={i} style={{ position: 'absolute', left: `${p.x}%`, top: `${p.y}%`, width: p.taille, height: p.taille, borderRadius: p.rond ? '50%' : '2px', background: couleurs[i % couleurs.length], opacity: 0.5, animation: `vpe-particule ${p.duree}s ${p.delai}s ease-in-out infinite` }} />)}
    </div>
  );
}

function TraitPinceau({ couleur, vis, largeur = 300, centre }: { couleur: string; vis: boolean; largeur?: number; centre?: boolean }) {
  return (
    <svg aria-hidden="true" width={largeur} height={18} viewBox={`0 0 ${largeur} 18`} style={{ display: 'block', marginTop: 4, marginLeft: centre ? 'auto' : 0, marginRight: centre ? 'auto' : 0, maxWidth: '100%', overflow: 'visible' }}>
      <path d={`M0,12 Q${largeur * 0.15},4 ${largeur * 0.3},10 Q${largeur * 0.5},18 ${largeur * 0.7},8 Q${largeur * 0.85},2 ${largeur},10`}
        fill="none" stroke={couleur} strokeWidth="5" strokeLinecap="round" strokeDasharray="420" opacity="0.7"
        style={{ strokeDashoffset: vis ? 0 : 420, transition: vis ? 'stroke-dashoffset 1.2s ease .3s' : 'none' }} />
    </svg>
  );
}

function Cube3D({ photos, couleurs, taille }: { photos: string[]; couleurs: string[]; taille: number }) {
  const demi = taille / 2;
  const faces = [
    `translateZ(${demi}px)`, `rotateY(180deg) translateZ(${demi}px)`, `rotateY(90deg) translateZ(${demi}px)`,
    `rotateY(-90deg) translateZ(${demi}px)`, `rotateX(90deg) translateZ(${demi}px)`, `rotateX(-90deg) translateZ(${demi}px)`,
  ];
  return (
    <div data-cube style={{ perspective: 800, width: taille, height: taille, margin: '0 auto' }}>
      <div style={{ width: taille, height: taille, position: 'relative', transformStyle: 'preserve-3d', animation: 'vpe-cube 12s ease-in-out infinite' }}>
        {faces.map((f, i) => (
          <div key={i} style={{ position: 'absolute', width: taille, height: taille, border: '3px solid rgba(255,255,255,.3)', overflow: 'hidden', transform: f, background: couleurs[i % couleurs.length] }}>
            {photos.length > 0 && photos[i % photos.length] && <img src={photos[i % photos.length]} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />}
          </div>
        ))}
      </div>
    </div>
  );
}

function PaletteSVG({ couleurs, largeur = 120 }: { couleurs: string[]; largeur?: number }) {
  return (
    <svg aria-hidden="true" width={largeur} height={largeur / 1.2} viewBox="0 0 120 100" style={{ flexShrink: 0, animation: 'vpe-teinte 8s linear infinite', filter: 'drop-shadow(0 4px 16px rgba(0,0,0,.3))' }}>
      <ellipse cx="55" cy="55" rx="50" ry="42" fill="white" stroke="rgba(0,0,0,.1)" strokeWidth="1" />
      <ellipse cx="30" cy="70" rx="12" ry="8" fill="white" />
      {[[30, 30, 12, 0], [55, 20, 11, 1], [80, 28, 12, 2], [90, 52, 11, 3], [75, 75, 12, 4], [45, 78, 10, 0]].map(([cx, cy, r, i], k) => <circle key={k} cx={cx} cy={cy} r={r} fill={couleurs[i]} opacity="0.9" />)}
      <circle cx="28" cy="68" r="8" fill="rgba(0,0,0,.1)" />
    </svg>
  );
}

// ─── HERO ─────────────────────────────────────────────────────────────────────

function SectionHero({ config, mobile, largeur, aller, isPreview }: Ctx & { aller: Aller; isPreview?: boolean }) {
  const couleurs = palette(config);
  const rv = useReveal(0.01);
  const ts = config.couleurTexteSombre;
  const photos = config.oeuvresEleves.map(o => o.photo).filter(Boolean);
  // un mot composé peut passer à la ligne après son trait d'union
  const long = Math.max(1, ...`${config.tagline} ${config.sousTagline}`.split(/\s+|(?<=-)/).map(m => m.length));
  const place = mobile ? largeur - 40 : (Math.min(largeur, 1320) - 156) / 2;
  const taille = Math.max(34, Math.min(140, Math.max(72, largeur * 0.11), Math.floor(place / (long * 0.43))));
  const grand: React.CSSProperties = { fontFamily: TITRE, fontSize: taille, lineHeight: 0.88, letterSpacing: '0.02em' };

  return (
    <section ref={rv.ref} style={{ background: config.couleurSombre, minHeight: isPreview ? 700 : '100vh', position: 'relative', overflow: 'hidden', display: 'flex', alignItems: 'center', paddingTop: 68 }}>
      <div style={{ position: 'absolute', inset: 0, backgroundImage: fondImage(config.photoHero), backgroundSize: 'cover', backgroundPosition: 'center', filter: 'brightness(0.22)' }} />
      <ParticulesArt couleurs={couleurs} />
      <EclaboussureLayer couleurs={couleurs} />

      <div style={{ position: 'relative', maxWidth: 1320, margin: '0 auto', padding: mobile ? '48px 20px' : '60px 48px', width: '100%', display: 'grid', gridTemplateColumns: mobile ? 'minmax(0,1fr)' : 'repeat(2,minmax(0,1fr))', gap: mobile ? 24 : 60, alignItems: 'center', zIndex: 6 }}>
        <div style={{ minWidth: 0 }}>
          <p style={{ fontFamily: SCRIPT, fontSize: 18, color: config.couleur3, marginBottom: 16, animation: 'vpe-monte .7s ease both' }}>{config.heroSurtitre.split('{nom}').join(config.nomEcole)}</p>
          <h1 style={{ ...grand, color: ts, marginBottom: 8, animation: 'vpe-monte .8s .1s ease both' }}>{config.tagline}</h1>
          <p style={{ ...grand, marginBottom: 28, background: degrade(config), backgroundSize: '200%', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', animationName: 'vpe-monte, vpe-reflet', animationDuration: '.8s, 3s', animationDelay: '.15s, 1s', animationTimingFunction: 'ease, linear', animationFillMode: 'both, none', animationIterationCount: '1, infinite' }}>{config.sousTagline}</p>
          <TraitPinceau couleur={config.couleur1} vis={rv.vis} largeur={320} />
          <p style={{ fontFamily: TEXTE, fontSize: 16, color: voile(ts, 'a6'), lineHeight: 1.9, maxWidth: 480, marginBottom: 40, marginTop: 20, animation: 'vpe-monte .8s .3s ease both' }}>{config.descriptionHero}</p>
          <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', animation: 'vpe-monte .8s .4s ease both' }}>
            {config.cours.length > 0 && <button type="button" className="vpe-btn" onClick={() => aller('cours-page')}>{config.boutonAteliersTexte}</button>}
            {config.boutonEssaiTexte && <button type="button" className="vpe-contour vpe-contour-sombre" onClick={() => aller('contact-page')}>{config.boutonEssaiTexte}</button>}
          </div>
          {config.indiceEclaboussure && <p style={{ fontFamily: SCRIPT, fontSize: 14, color: voile(ts, '59'), marginTop: 28, animation: 'vpe-monte .8s .6s ease both' }}>{config.indiceEclaboussure}</p>}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20, minWidth: 0 }}>
          {/* sur mobile, de l'air autour du cube pour qu'il ne passe pas sur le texte en tournant */}
          <div style={{ padding: mobile ? '56px 0 36px' : 0 }}>
            <Cube3D photos={photos} couleurs={['#111111', '#111111', '#111111', '#111111', config.couleur1, config.couleur2]} taille={largeur < 400 ? 190 : mobile ? 220 : 260} />
          </div>
          {config.legendeCube && <p style={{ fontFamily: TEXTE, fontSize: 11, color: voile(ts, '66'), letterSpacing: '0.1em', textTransform: 'uppercase', textAlign: 'center' }}>{config.legendeCube}</p>}
          <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
            {couleurs.map((col, i) => <div key={i} className="vpe-pastille" style={{ width: 36, height: 36, borderRadius: '50%', background: col, border: '3px solid rgba(255,255,255,.3)', boxShadow: `0 0 16px ${col}80` }} />)}
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── CHIFFRES ─────────────────────────────────────────────────────────────────

function SectionStats({ config, mobile }: Ctx) {
  const rv = useReveal(0.05);
  const n = config.stats.length;
  if (!n) return null;
  const tb = config.couleurTexteBouton;
  return (
    <section style={{ background: config.couleurFond }}>
      <div ref={rv.ref} className={`vpe-rv${rv.vis ? ' vis' : ''}`} style={{ maxWidth: 1320, margin: '0 auto', display: 'grid', gridTemplateColumns: `repeat(${Math.min(n, mobile ? 2 : 4)},minmax(0,1fr))` }}>
        {config.stats.map((s, i) => {
          const col = palette(config)[i % 4];
          return (
            <div key={i} style={{ background: col, padding: mobile ? '40px 12px' : '48px 24px', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
              <div className={`vpe-peinture${rv.vis ? ' vis' : ''}`} style={{ position: 'absolute', inset: 0, background: `${col}cc`, transitionDelay: `${i * 0.15}s` }} />
              <div style={{ position: 'relative', zIndex: 1 }}>
                <div style={{ fontSize: 36, marginBottom: 10 }}>{s.icone}</div>
                <p style={{ fontFamily: TITRE, fontSize: mobile ? 44 : 56, color: tb, lineHeight: 1, marginBottom: 6, textShadow: '2px 2px 0 rgba(0,0,0,.2)' }}>{s.valeur}</p>
                <p style={{ fontFamily: TEXTE, fontSize: 12, color: voile(tb, 'd9'), letterSpacing: '0.1em', textTransform: 'uppercase', fontWeight: 700 }}>{s.label}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

// ─── ATELIERS ─────────────────────────────────────────────────────────────────

function SectionCours({ config, mobile, aller }: Ctx & { aller: Aller }) {
  const rv = useReveal();
  const t = config.couleurTexte;
  const emoji: Record<string, string> = { 'Débutant': '🌱', 'Intermédiaire': '🌿', 'Avancé': '🌳', 'Tous niveaux': '🎨' };
  if (!config.cours.length) return null;
  return (
    <section style={{ background: config.couleurFond, ...marge(mobile), position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 6, background: degrade(config, 180) }} />
      <div ref={rv.ref} className={`vpe-rv${rv.vis ? ' vis' : ''}`} style={{ maxWidth: 1320, margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 20, marginBottom: mobile ? 40 : 60 }}>
          <div style={{ minWidth: 0 }}>
            <Surtitre texte={config.coursSurtitre} couleur={config.couleur1} bas={10} />
            <h2 style={grandTitre(t)}>{config.coursTitre}</h2>
            <TraitPinceau couleur={config.couleur2} vis={rv.vis} largeur={400} />
          </div>
          <button type="button" className="vpe-contour" onClick={() => aller('cours-page')}>{config.coursBouton}</button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(340px,100%), 1fr))', gap: 28 }}>
          {config.cours.map((c, i) => (
            <div key={i} className="vpe-cours" style={{ background: config.couleurCarte, border: `3px solid ${c.couleurAccent}`, display: 'flex', flexDirection: 'column' }}>
              <div style={{ height: 220, overflow: 'hidden', position: 'relative', flexShrink: 0, background: `${c.couleurAccent}20` }}>
                {c.photo && <img className="vpe-zoom" src={c.photo} alt={c.titre} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />}
                {c.prix && <div style={{ position: 'absolute', top: 0, right: 0, background: c.couleurAccent, color: config.couleurTexteBouton, padding: '12px 18px', fontFamily: TITRE, fontSize: 28, letterSpacing: '0.04em', lineHeight: 1 }}>{c.prix}</div>}
                {c.medium && <div className="vpe-medium" style={{ position: 'absolute', bottom: 14, left: 14, background: c.couleurAccent }}>{c.medium}</div>}
              </div>
              <div style={{ padding: mobile ? '20px 18px 24px' : '20px 24px 28px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
                  <span style={{ fontFamily: TEXTE, fontSize: 11, fontWeight: 800, color: c.couleurAccent, letterSpacing: '0.08em', textTransform: 'uppercase' }}>{emoji[c.niveau]} {c.niveau}</span>
                  {c.duree && <span style={{ fontFamily: TEXTE, fontSize: 11, color: voile(t, '66'), fontWeight: 700 }}>⏱ {c.duree}</span>}
                </div>
                <h3 style={{ fontFamily: TEXTE, fontSize: 19, fontWeight: 800, color: t, marginBottom: 10, lineHeight: 1.3 }}>{c.titre}</h3>
                <p style={{ fontFamily: TEXTE, fontSize: 13, color: voile(t, '8c'), lineHeight: 1.7, marginBottom: 16 }}>{c.description}</p>
                <div style={{ borderTop: `2px solid ${c.couleurAccent}20`, paddingTop: 14, marginBottom: 18 }}>
                  {c.inclus.map((item, j) => (
                    <p key={j} style={{ fontFamily: TEXTE, fontSize: 12, color: voile(t, '80'), marginBottom: 5, display: 'flex', alignItems: 'center', gap: 7 }}>
                      <span style={{ color: c.couleurAccent, fontSize: 14 }}>✓</span>{item}
                    </p>
                  ))}
                </div>
                <button type="button" className="vpe-reserver" style={{ background: c.couleurAccent, marginTop: 'auto' }} onClick={() => aller('contact-page', { type: 'atelier', valeur: nomAtelier(c) })}>{config.reserverCoursTexte}</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── GALERIE 3D ───────────────────────────────────────────────────────────────

function SectionGalerie3D({ config, mobile, largeur }: Ctx) {
  const rv = useReveal();
  const oeuvres = config.oeuvresEleves;
  const [choisi, setActif] = useState(0);
  const actif = oeuvres.length ? choisi % oeuvres.length : 0;
  const couleurs = palette(config);
  const ts = config.couleurTexteSombre;

  useEffect(() => {
    if (oeuvres.length < 2) return;
    const id = setInterval(() => setActif(a => (a + 1) % oeuvres.length), 4000);
    return () => clearInterval(id);
  }, [oeuvres.length]);

  if (!oeuvres.length) return null;
  const echelle = Math.min(1, (largeur - 48) / 480);

  return (
    <section style={{ background: config.couleurSombre, ...marge(mobile), overflow: 'hidden', position: 'relative' }}>
      <ParticulesArt couleurs={couleurs} />
      <div ref={rv.ref} className={`vpe-rv${rv.vis ? ' vis' : ''}`} style={{ maxWidth: 1320, margin: '0 auto', position: 'relative' }}>
        <div style={{ textAlign: 'center', marginBottom: mobile ? 28 : 56 }}>
          <Surtitre texte={config.galerieSurtitre} couleur={config.couleur3} />
          <h2 style={grandTitre(ts)}>{config.galerieTitre}</h2>
          <TraitPinceau couleur={config.couleur3} vis={rv.vis} largeur={300} centre />
        </div>
        <div style={{ position: 'relative', height: Math.round(500 * echelle), display: 'flex', alignItems: 'center', justifyContent: 'center', perspective: '1400px' }}>
          {oeuvres.map((oe, i) => {
            const decalage = i - actif;
            const ecart = Math.abs(decalage);
            const ici = i === actif;
            const bord = couleurs[i % couleurs.length];
            return (
              <div key={i} data-oeuvre={ici ? 'active' : ''} onClick={() => setActif(i)} style={{
                position: 'absolute', flexShrink: 0,
                width: Math.round((ici ? 480 : 300) * echelle), height: Math.round((ici ? 380 : 240) * echelle),
                transform: `translateX(${ici ? 0 : decalage * 340 * echelle}px) translateZ(${ici ? 0 : -300}px) rotateY(${ici ? 0 : decalage * -25}deg)`,
                opacity: ecart > 2 ? 0 : ici ? 1 : 0.5, pointerEvents: ecart > 2 ? 'none' : 'auto',
                transition: 'all .7s cubic-bezier(.4,0,.2,1)', cursor: ici ? 'default' : 'pointer', overflow: 'hidden',
                border: `4px solid ${ici ? bord : 'transparent'}`, zIndex: ici ? 10 : Math.max(0, 5 - ecart),
                boxShadow: ici ? `0 32px 80px rgba(0,0,0,.6), 0 0 0 1px ${bord}40` : 'none',
              }}>
                {oe.photo && <img src={oe.photo} alt={oe.titre} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', filter: ici ? 'brightness(.8)' : 'brightness(.4)' }} />}
                {ici && (
                  <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(to top, ${config.couleurSombre} 0%, transparent 50%)` }}>
                    <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: mobile ? '14px 14px' : '24px 28px' }}>
                      {oe.medium && <div className="vpe-medium" style={{ background: bord, marginBottom: 8 }}>{oe.medium}</div>}
                      <h3 style={{ fontFamily: TEXTE, fontSize: mobile ? 17 : 22, fontWeight: 800, color: ts, marginBottom: 4 }}>{oe.titre}</h3>
                      <p style={{ fontFamily: SCRIPT, fontSize: mobile ? 13 : 16, color: bord }}>{[oe.eleve, oe.cours, oe.annee].filter(Boolean).join(' · ')}</p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
        <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: 12, marginTop: mobile ? 20 : 36 }}>
          {oeuvres.map((_, i) => <button key={i} type="button" aria-label={`Œuvre ${i + 1}`} onClick={() => setActif(i)} style={{ width: i === actif ? 36 : 12, height: 12, borderRadius: 6, border: 'none', cursor: 'pointer', background: i === actif ? couleurs[i % couleurs.length] : voile(ts, '4d'), transition: 'all .3s' }} />)}
        </div>
      </div>
    </section>
  );
}

// ─── À PROPOS ─────────────────────────────────────────────────────────────────

function SectionAPropos({ config, mobile, visiter }: Ctx & { visiter: () => void }) {
  const g = useReveal(); const d = useReveal();
  const t = config.couleurTexte, tb = config.couleurTexteBouton;
  const photo = (url: string, bord: string, style: React.CSSProperties) => (
    <div style={{ overflow: 'hidden', border: `4px solid ${bord}`, minWidth: 0, ...style }}>
      {url && <img className="vpe-zoom" src={url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />}
    </div>
  );
  return (
    <section style={{ background: config.couleurFond, ...marge(mobile), position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 6, background: degrade(config) }} />
      <div style={{ maxWidth: 1320, margin: '0 auto', display: 'grid', gridTemplateColumns: mobile ? 'minmax(0,1fr)' : 'repeat(2,minmax(0,1fr))', gap: mobile ? 32 : 80, alignItems: 'center' }}>
        <div ref={g.ref} className={`vpe-rvl${g.vis ? ' vis' : ''}`} style={{ position: 'relative', minWidth: 0 }}>
          <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0,1fr)' : 'repeat(2,minmax(0,1fr))', gap: 12 }}>
            {photo(config.photoAPropos1, config.couleur1, { gridColumn: '1 / -1', height: 320 })}
            {photo(config.photoAPropos2, config.couleur2, { height: 200 })}
            <div style={{ minHeight: 200, background: `linear-gradient(135deg, ${config.couleur3}, ${config.couleur4})`, display: 'flex', alignItems: 'center', justifyContent: 'center', border: `4px solid ${config.couleur3}` }}>
              <p style={{ fontFamily: SCRIPT, fontSize: 20, color: tb, textAlign: 'center', padding: 16, lineHeight: 1.5 }}>
                "{config.citation}"<br /><span style={{ fontSize: 14, opacity: 0.8 }}>— {config.auteurCitation}</span>
              </p>
            </div>
          </div>
          {config.fondee && (
            <div style={{ position: 'absolute', top: -20, right: mobile ? -8 : -20, width: 88, height: 88, borderRadius: '50%', background: config.couleurSombre, border: `4px solid ${config.couleur1}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 28px rgba(0,0,0,.3)' }}>
              <p style={{ fontFamily: TITRE, fontSize: 28, color: config.couleur1, lineHeight: 1 }}>{config.fondee}</p>
              <p style={{ fontFamily: TEXTE, fontSize: 8, color: voile(config.couleurTexteSombre, 'b3'), letterSpacing: '0.1em', textTransform: 'uppercase' }}>{config.fondeeLabel}</p>
            </div>
          )}
        </div>
        <div ref={d.ref} className={`vpe-rvr${d.vis ? ' vis' : ''}`} style={{ minWidth: 0 }}>
          <Surtitre texte={config.aproposSurtitre} couleur={config.couleur1} bas={12} />
          <h2 style={{ ...grandTitre(t, 'clamp(40px,5vw,70px)'), marginBottom: 8 }}>{config.aproposTitre}</h2>
          <TraitPinceau couleur={config.couleur4} vis={d.vis} largeur={280} />
          <p style={{ fontFamily: TEXTE, fontSize: 15, color: voile(t, '99'), lineHeight: 1.9, marginBottom: 28, marginTop: 16, whiteSpace: 'pre-line' }}>{config.descriptionAPropos}</p>
          <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0,1fr)' : 'repeat(2,minmax(0,1fr))', gap: 14, marginBottom: 36 }}>
            {config.atouts.map((a, i) => (
              <div key={i} style={{ borderLeft: `3px solid ${palette(config)[i % 4]}`, paddingLeft: 14 }}>
                <p style={{ fontFamily: TEXTE, fontSize: 14, fontWeight: 800, color: t, marginBottom: 2 }}>{a.icone} {a.titre}</p>
                <p style={{ fontFamily: TEXTE, fontSize: 11, color: voile(t, '73') }}>{a.description}</p>
              </div>
            ))}
          </div>
          {config.boutonVisiterTexte && <button type="button" className="vpe-btn" onClick={visiter}>{config.boutonVisiterTexte}</button>}
        </div>
      </div>
    </section>
  );
}

// ─── PROFESSEURS ──────────────────────────────────────────────────────────────

function SectionProfesseurs({ config, mobile, tablette }: Ctx) {
  const rv = useReveal();
  const profs = config.professeurs;
  const couleurs = [config.couleur1, config.couleur2, config.couleur5];
  const [actif, setActif] = useState<number | null>(null);
  const t = config.couleurTexte;
  if (!profs.length) return null;
  const colonnes = mobile ? 1 : Math.min(profs.length, tablette ? 2 : 3);
  return (
    <section style={{ background: config.couleurFondAlt, ...marge(mobile) }}>
      <div ref={rv.ref} className={`vpe-rv${rv.vis ? ' vis' : ''}`} style={{ maxWidth: 1320, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 56 }}>
          <Surtitre texte={config.profsSurtitre} couleur={config.couleur5} />
          <h2 style={grandTitre(t)}>{config.profsTitre}</h2>
          <TraitPinceau couleur={config.couleur5} vis={rv.vis} largeur={280} centre />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${colonnes}, minmax(0,1fr))`, gap: 28 }}>
          {profs.map((p, i) => {
            const col = couleurs[i % couleurs.length];
            const ouvert = actif === i;
            const basculer = () => setActif(ouvert ? null : i);
            return (
              <div key={i} role="button" tabIndex={0} aria-expanded={ouvert} onClick={basculer} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); basculer(); } }}
                style={{ background: config.couleurCarte, overflow: 'hidden', cursor: 'pointer', border: `4px solid ${ouvert ? col : 'transparent'}`, transition: 'all .4s', transform: ouvert ? 'translateY(-8px)' : 'none', boxShadow: ouvert ? `8px 8px 0 ${col}40` : 'none', minWidth: 0 }}>
                <div style={{ height: 300, overflow: 'hidden', position: 'relative' }}>
                  {p.photo && <img className="vpe-zoom" src={p.photo} alt={p.nom} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', filter: 'brightness(.85)' }} />}
                  <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 5, background: col }} />
                  <div style={{ position: 'absolute', bottom: 5, left: 0, right: 0, padding: '16px 20px', background: 'linear-gradient(to top, rgba(0,0,0,.8), transparent)', pointerEvents: 'none' }}>
                    <h3 style={{ fontFamily: TEXTE, fontSize: 20, fontWeight: 800, color: config.couleurTexteSombre }}>{p.nom}</h3>
                    <p style={{ fontFamily: SCRIPT, fontSize: 14, color: col }}>{p.specialite}</p>
                  </div>
                </div>
                <div style={{ padding: '18px 22px' }}>
                  <p style={{ fontFamily: TEXTE, fontSize: 11, fontWeight: 800, color: col, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 8 }}>{p.titre}</p>
                  <p style={{ fontFamily: TEXTE, fontSize: 13, color: voile(t, '8c'), lineHeight: 1.7 }}>{p.bio}</p>
                  <div style={{ maxHeight: ouvert ? 900 : 0, visibility: ouvert ? 'visible' : 'hidden', overflow: 'hidden', transition: 'max-height .4s ease, visibility .4s' }}>
                    {p.citation && (
                      <blockquote style={{ borderLeft: `4px solid ${col}`, paddingLeft: 14, margin: '16px 0 14px' }}>
                        <p style={{ fontFamily: SCRIPT, fontSize: 18, color: col }}>"{p.citation}"</p>
                      </blockquote>
                    )}
                    {p.oeuvreSignature && <p style={{ fontFamily: TEXTE, fontSize: 11, fontWeight: 800, color: voile(t, '66'), textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>🖼️ {p.oeuvreSignature}</p>}
                    {p.expositions.map((x, j) => <p key={j} style={{ fontFamily: TEXTE, fontSize: 12, color: voile(t, '73'), marginBottom: 4, paddingLeft: 8, borderLeft: `2px solid ${col}30` }}>{x}</p>)}
                  </div>
                  <p style={{ marginTop: 12, color: col, fontSize: 12, fontFamily: TEXTE, fontWeight: 800 }}>{ouvert ? config.masquerTexte : `${p.annees} ${config.anneesTexte}`}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// ─── ÉVÉNEMENTS ───────────────────────────────────────────────────────────────

function SectionEvenements({ config, mobile, aller }: Ctx & { aller: Aller }) {
  const rv = useReveal();
  const t = config.couleurTexte, tb = config.couleurTexteBouton;
  const parType: Record<string, string> = { 'Vernissage': config.couleur5, 'Atelier spécial': config.couleur2, 'Soirée': config.couleur1, 'Stage': config.couleur4 };
  if (!config.evenements.length) return null;
  return (
    <section style={{ background: config.couleurFond, ...marge(mobile) }}>
      <div ref={rv.ref} className={`vpe-rv${rv.vis ? ' vis' : ''}`} style={{ maxWidth: 1320, margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 20, marginBottom: 48 }}>
          <div style={{ minWidth: 0 }}>
            <Surtitre texte={config.evSurtitre} couleur={config.couleur1} bas={12} />
            <h2 style={grandTitre(t, 'clamp(40px,5vw,70px)')}>{config.evTitre}</h2>
            <TraitPinceau couleur={config.couleur3} vis={rv.vis} largeur={280} />
          </div>
          <button type="button" className="vpe-contour" onClick={() => aller('contact-page')}>{config.evBouton}</button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(280px,100%), 1fr))', gap: 20 }}>
          {config.evenements.map((ev, i) => {
            const col = parType[ev.type] || palette(config)[i % 4];
            const [jour, ...moisAn] = ev.date.split(' ');
            return (
              <div key={i} className="vpe-ev" style={{ background: config.couleurCarte, border: `3px solid ${col}`, ['--col' as any]: col, ['--col-voile' as any]: `${col}50` }}>
                <div style={{ background: col, padding: '20px 22px', display: 'flex', alignItems: 'center', gap: 16 }}>
                  {ev.date && (
                    <div style={{ textAlign: 'center', minWidth: 56 }}>
                      <p style={{ fontFamily: TITRE, fontSize: 40, color: tb, lineHeight: 1 }}>{jour}</p>
                      <p style={{ fontFamily: TEXTE, fontSize: 10, color: voile(tb, 'cc'), fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{moisAn.join(' ')}</p>
                    </div>
                  )}
                  <div style={{ minWidth: 0 }}>
                    {ev.type && <span style={{ fontFamily: TEXTE, fontSize: 10, fontWeight: 800, color: voile(tb, 'cc'), textTransform: 'uppercase', letterSpacing: '0.1em', background: 'rgba(255,255,255,.2)', padding: '2px 8px' }}>{ev.type}</span>}
                    <h3 style={{ fontFamily: TEXTE, fontSize: 16, fontWeight: 800, color: tb, marginTop: 6, lineHeight: 1.2 }}>{ev.titre}</h3>
                  </div>
                </div>
                <div style={{ padding: '18px 22px' }}>
                  <p style={{ fontFamily: TEXTE, fontSize: 13, color: voile(t, '8c'), lineHeight: 1.7, marginBottom: 16 }}>{ev.description}</p>
                  <button type="button" className="vpe-evbtn" onClick={() => aller('contact-page', { type: 'evenement', valeur: ev.titre })}>{config.evInscrireTexte}</button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// ─── AVIS ─────────────────────────────────────────────────────────────────────

function SectionAvis({ config, mobile, tablette }: Ctx) {
  const rv = useReveal();
  const avis = config.avis;
  const t = config.couleurTexte;
  const couleurs = [config.couleur1, config.couleur2, config.couleur4];
  if (!avis.length) return null;
  return (
    <section style={{ background: config.couleurFondAlt, ...marge(mobile), position: 'relative', overflow: 'hidden' }}>
      <div data-banniere style={{ position: 'absolute', inset: 0, backgroundImage: fondImage(config.photoBanner), backgroundSize: 'cover', backgroundPosition: 'center', opacity: 0.08 }} />
      <div ref={rv.ref} className={`vpe-rv${rv.vis ? ' vis' : ''}`} style={{ maxWidth: 1320, margin: '0 auto', position: 'relative' }}>
        <div style={{ textAlign: 'center', marginBottom: 56 }}>
          <Surtitre texte={config.avisSurtitre} couleur={config.couleur3} />
          <h2 style={grandTitre(t)}>{config.avisTitre}</h2>
          <TraitPinceau couleur={config.couleur3} vis={rv.vis} largeur={280} centre />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${mobile ? 1 : Math.min(avis.length, tablette ? 2 : 3)}, minmax(0,1fr))`, gap: 24 }}>
          {avis.map((a, i) => {
            const col = couleurs[i % couleurs.length];
            return (
              <div key={i} className="vpe-avis" style={{ background: config.couleurCarte, padding: '28px 26px', borderTop: `4px solid ${col}`, ['--col-leger' as any]: `${col}25` }}>
                <div aria-hidden="true" style={{ fontSize: 48, color: col, opacity: 0.2, lineHeight: 1, marginBottom: 8, fontFamily: TITRE }}>"</div>
                <p style={{ fontFamily: TEXTE, fontSize: 14, color: voile(t, 'a6'), lineHeight: 1.8, marginBottom: 22, fontStyle: 'italic' }}>{a.texte}</p>
                <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                  {a.photo && <img src={a.photo} alt={a.auteur} style={{ width: 48, height: 48, borderRadius: '50%', objectFit: 'cover', border: `3px solid ${col}` }} />}
                  <div>
                    <p style={{ fontFamily: TEXTE, fontSize: 15, fontWeight: 800, color: t }}>{a.auteur}</p>
                    <p style={{ fontFamily: SCRIPT, fontSize: 13, color: col }}>{a.cours}</p>
                  </div>
                  <div aria-label={`${a.note} sur 5`} style={{ marginLeft: 'auto', display: 'flex', gap: 2 }}>
                    {Array.from({ length: a.note }, (_, j) => <span key={j} style={{ color: config.couleur3, fontSize: 14 }}>★</span>)}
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

// ─── FAQ ──────────────────────────────────────────────────────────────────────

function SectionFAQ({ config, mobile }: Ctx) {
  const rv = useReveal();
  const [ouvert, setOuvert] = useState<number | null>(null);
  const t = config.couleurTexte;
  if (!config.faq.length) return null;
  return (
    <section style={{ background: config.couleurFond, ...marge(mobile), borderLeft: `6px solid ${config.couleur3}` }}>
      <div ref={rv.ref} className={`vpe-rv${rv.vis ? ' vis' : ''}`} style={{ maxWidth: 860, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 56 }}>
          <Surtitre texte={config.faqSurtitre} couleur={config.couleur3} />
          <h2 style={grandTitre(t, 'clamp(40px,5vw,70px)')}>{config.faqTitre}</h2>
          <TraitPinceau couleur={config.couleur3} vis={rv.vis} largeur={260} centre />
        </div>
        {config.faq.map((f, i) => (
          <div key={i}>
            <button type="button" className="vpe-faq" aria-expanded={ouvert === i} onClick={() => setOuvert(ouvert === i ? null : i)}>
              <span>{config.faqPuce} {f.question}</span>
              <span aria-hidden="true" style={{ color: config.couleur1, fontSize: 24, flexShrink: 0, transition: 'transform .3s', transform: ouvert === i ? 'rotate(45deg)' : 'none' }}>+</span>
            </button>
            <div style={{ overflow: 'hidden', maxHeight: ouvert === i ? 600 : 0, visibility: ouvert === i ? 'visible' : 'hidden', transition: 'max-height .4s ease, visibility .4s' }}>
              <p style={{ fontFamily: TEXTE, fontSize: 14, color: voile(t, '99'), lineHeight: 1.9, padding: '10px 0 24px 20px', borderLeft: `4px solid ${config.couleur1}` }}>{f.reponse}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

// ─── CONTACT → messagerie du gestionnaire ─────────────────────────────────────

function SectionContact({ config, mobile, vendeurId, choix }: Ctx & { vendeurId: number; choix: Choix }) {
  const rv = useReveal();
  const t = config.couleurTexte;
  const evenement = choix?.type === 'evenement';
  const options = evenement ? config.evenements.map(e => e.titre).filter(Boolean) : config.cours.map(nomAtelier).filter(Boolean);
  const experiences = config.experiences.filter(Boolean);
  const champs: ChampFormulaire[] = [
    { id: 'prenom', type: 'text', label: config.champPrenom, placeholder: config.champPrenom, requis: true },
    { id: 'nom', type: 'text', label: config.champNom, placeholder: config.champNom, requis: true },
    { id: 'email', type: 'email', label: config.champEmail, placeholder: 'votre@email.ca', requis: true, largeurPleine: true },
    ...(options.length ? [{ id: 'interet', type: 'select' as const, label: evenement ? config.champEvenement : config.champAtelier, placeholder: evenement ? '' : config.champAtelierChoix, options, defaut: choix?.valeur, largeurPleine: true }] : []),
    ...(experiences.length ? [{ id: 'experience', type: 'select' as const, label: config.champExperience, placeholder: config.champExperienceChoix, options: experiences, largeurPleine: true }] : []),
    { id: 'precisions', type: 'textarea', label: config.champMessage, placeholder: config.champMessageExemple, largeurPleine: true },
  ];
  const infos = [
    { i: '📍', l: config.adresseLabel, v: [config.adresse, config.ville].filter(Boolean).join(', '), c: config.couleur1 },
    { i: '✉️', l: config.courrielLabel, v: config.email, c: config.couleur2 },
    { i: '📞', l: config.telephoneLabel, v: config.telephone, c: config.couleur3 },
  ].filter(x => x.v);
  const horaires = config.horaires.filter(Boolean);
  const carte = urlCarte(config);
  return (
    <section id="vpe-contact" style={{ background: config.couleurFondAlt, ...marge(mobile) }}>
      <div ref={rv.ref} className={`vpe-rv${rv.vis ? ' vis' : ''}`} style={{ maxWidth: 1320, margin: '0 auto', display: 'grid', gridTemplateColumns: mobile ? 'minmax(0,1fr)' : 'minmax(0,1fr) minmax(0,1.4fr)', gap: mobile ? 32 : 'clamp(32px,6vw,80px)' }}>
        <div style={{ minWidth: 0 }}>
          <Surtitre texte={config.contactSurtitre} couleur={config.couleur1} bas={12} />
          <h2 style={{ ...grandTitre(t, 'clamp(36px,4vw,60px)'), marginBottom: 8 }}>{config.contactTitre}</h2>
          <TraitPinceau couleur={config.couleur1} vis={rv.vis} largeur={220} />
          <div style={{ marginTop: 24, display: 'flex', flexDirection: 'column', gap: 18 }}>
            {infos.map((x, i) => (
              <div key={i} style={{ display: 'flex', gap: 14 }}>
                <div style={{ width: 44, height: 44, background: x.c, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, flexShrink: 0 }}>{x.i}</div>
                <div style={{ minWidth: 0 }}>
                  <p style={{ fontFamily: TEXTE, fontSize: 10, fontWeight: 800, color: voile(t, '66'), letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 3 }}>{x.l}</p>
                  <p style={{ fontFamily: TEXTE, fontSize: 14, color: voile(t, 'b3'), overflowWrap: 'anywhere' }}>{x.v}</p>
                </div>
              </div>
            ))}
          </div>
          {horaires.length > 0 && (
            <div style={{ background: config.couleurCarte, borderLeft: `4px solid ${config.couleur3}`, padding: '16px 20px', marginTop: 24 }}>
              <p style={{ fontFamily: TEXTE, fontSize: 10, fontWeight: 800, color: config.couleur3, letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 10 }}>{config.horairesLabel}</p>
              {horaires.map((h, i) => <p key={i} style={{ fontFamily: TEXTE, fontSize: 13, color: voile(t, '8c'), marginBottom: 5 }}>{h}</p>)}
            </div>
          )}
          <div style={{ height: 8, borderRadius: 4, marginTop: 24, background: degrade(config) }} />
          {carte && (
            <div style={{ height: 220, overflow: 'hidden', marginTop: 20, border: `3px solid ${config.couleur1}` }}>
              <iframe src={carte} width="100%" height="100%" style={{ border: 0, display: 'block' }} allowFullScreen loading="lazy" title="Localisation" />
            </div>
          )}
        </div>
        <div className="vpe-form" style={{ minWidth: 0 }}>
          <AddonContactVitrine
            key={choix ? `${choix.type}|${choix.valeur}` : 'contact'}
            isMobile={mobile}
            theme={{ primary: config.couleur1, primaryText: config.couleurTexteBouton, secondary: config.couleur2, bg: config.couleurCarte, text: t, textDim: voile(t, '80'), border: `${config.couleur1}30`, fontTitre: TITRE, fontTexte: TEXTE }}
            data={{
              titre: config.formulaireTitre,
              champs,
              boutonTexte: config.formulaireBouton,
              messageSuccesTitre: config.succesTitre,
              messageSuccesTexte: config.succesTexte,
              messageSuccesEmoji: '🎨',
              endpoint: '/api/vitrines-contact',
              vendeurId,
              templateId: 'cours-peinture',
              composerMessage: f => ({
                sujet: (f.interet || 'Message du site').slice(0, 200),
                message: [f.interet && `Intérêt : ${f.interet}.`, f.experience && `Expérience : ${f.experience}.`, f.precisions || 'Demande envoyée depuis le site.'].filter(Boolean).join('\n'),
              }),
            }}
          />
        </div>
      </div>
    </section>
  );
}

// ─── PIED DE PAGE ─────────────────────────────────────────────────────────────

function Pied({ config, mobile, tablette, aller, liens, vendeurId }: Ctx & { aller: Aller; liens: [string, string][]; vendeurId: number }) {
  const ts = config.couleurTexteSombre;
  const cacherBadge = useCacherBadge(vendeurId);
  const bord = mobile ? 20 : 48;
  // vide = masqué, « # » = icône sans lien
  const reseaux = ([['instagram', '📸'], ['facebook', '📘'], ['youtube', '📺']] as const)
    .map(([cle, icone]) => ({ cle, icone, valeur: (config.reseaux?.[cle] || '').trim() }))
    .filter(x => x.valeur === '#' || lienWeb(x.valeur));
  const titre = (texte: string, couleur: string) => <p style={{ fontFamily: TEXTE, fontSize: 10, fontWeight: 800, color: couleur, letterSpacing: '0.2em', textTransform: 'uppercase', marginBottom: 16 }}>{texte}</p>;
  return (
    <footer style={{ background: config.couleurSombre, padding: `60px ${bord}px 0` }}>
      <div style={{ height: 5, background: degrade(config), margin: `-60px -${bord}px 48px` }} />
      {!!vendeurId && (
        <div style={{ maxWidth: 1320, margin: '0 auto', paddingBottom: 32 }}>
          <BoutiqueInfolettre gestionnaireId={vendeurId} couleur={config.couleur1}
            theme={{ titre: ts, doux: voile(ts, '99'), bord: 'transparent', champFond: config.couleurSombre, champBord: voile(ts, '40'), champTexte: ts, boutonTexte: config.couleurTexteBouton }} />
        </div>
      )}
      <div style={{ maxWidth: 1320, margin: '0 auto', display: 'grid', gridTemplateColumns: mobile ? 'minmax(0,1fr)' : tablette ? 'repeat(2,minmax(0,1fr))' : 'minmax(0,2fr) repeat(3,minmax(0,1fr))', gap: mobile ? 28 : 48, paddingBottom: 48 }}>
        <div style={{ minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
            <PaletteSVG couleurs={palette(config)} largeur={mobile ? 90 : 120} />
            <div style={{ minWidth: 0 }}>
              <p style={{ fontFamily: TITRE, fontSize: 20, color: ts, letterSpacing: '0.04em' }}>{config.nomEcole}</p>
              <p style={{ fontFamily: SCRIPT, fontSize: 11, color: config.couleur3 }}>{config.surNom}</p>
            </div>
          </div>
          <p style={{ fontFamily: SCRIPT, fontSize: 18, color: config.couleur3, marginBottom: 16 }}>"{config.citation}"</p>
          <div style={{ display: 'flex', gap: 8 }}>
            {reseaux.map(x => (x.valeur === '#'
              ? <span key={x.cle} className="vpe-social" title={x.cle}>{x.icone}</span>
              : <a key={x.cle} className="vpe-social" aria-label={x.cle} href={lienWeb(x.valeur)} target="_blank" rel="noopener noreferrer">{x.icone}</a>))}
          </div>
        </div>
        <div>
          {titre(config.piedNavigation, config.couleur1)}
          {liens.map(([id, nom]) => <button key={id} type="button" className="vpe-pied" onClick={() => aller(id)}>{id === 'contact-page' ? config.piedContactLien : nom}</button>)}
        </div>
        <div>
          {config.cours.length > 0 && titre(config.piedAteliers, config.couleur3)}
          {config.cours.slice(0, 4).map((c, i) => <button key={i} type="button" className="vpe-pied" onClick={() => aller('cours-page')}>{c.titre}</button>)}
        </div>
        <div style={{ minWidth: 0 }}>
          {titre(config.piedContact, config.couleur2)}
          {[config.email, config.telephone, config.ville].filter(Boolean).map((v, i) => <p key={i} className="vpe-pied" style={{ overflowWrap: 'anywhere' }}>{v}</p>)}
        </div>
      </div>
      <div style={{ borderTop: `1px solid ${voile(ts, '0f')}`, padding: '20px 0', maxWidth: 1320, margin: '0 auto', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
        <p style={{ fontFamily: SCRIPT, fontSize: 14, color: voile(ts, '40') }}>{config.piedSlogan}</p>
        <p style={{ fontFamily: TEXTE, fontSize: 12, color: voile(ts, '33') }}>© {new Date().getFullYear()} {config.nomEcole}</p>
      </div>
      {!cacherBadge && (
        <div style={{ borderTop: `1px solid ${voile(ts, '0f')}`, padding: '12px 0', textAlign: 'center' }}>
          <a href="https://e-vendstudio.ca" target="_blank" rel="noopener noreferrer" style={{ fontFamily: TEXTE, fontSize: 10, color: voile(ts, '40'), textDecoration: 'none' }}>Propulsé par e-Vend Studio</a>
        </div>
      )}
    </footer>
  );
}

// ─── COMPOSANT PRINCIPAL ──────────────────────────────────────────────────────

export interface TemplateEcolePeintureProps {
  config?: any;
  vendeurId?: number | string;
  isPreview?: boolean;
  siteId?: number | string;
  reservationActive?: boolean;
  abonnementActive?: boolean;
  pubActive?: boolean;
}

export default function TemplateEcolePeinture({ config: configProp, vendeurId, isPreview, siteId, reservationActive, abonnementActive, pubActive }: TemplateEcolePeintureProps) {
  const config = completerPeinture(configProp);
  const vid = Number(vendeurId || 0);
  const [page, setPage] = useState('accueil');
  const [choix, setChoix] = useState<Choix>(null);
  const [menu, setMenu] = useState(false);
  const [defile, setDefile] = useState(false);
  const { racine, largeur } = useLargeur();
  const mobile = largeur < 768;
  const tablette = !mobile && largeur < 1100;
  const compact = largeur < 1100; // les liens + le bouton ne tiennent pas en dessous
  const avecResa = !!reservationActive && !!siteId;
  const avecAbo = !!abonnementActive && !!siteId;
  const ts = config.couleurTexteSombre;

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
  // « Visiter l'atelier » : la section contact (adresse et carte)
  const visiter = () => {
    const ici = racine.current?.querySelector('#vpe-contact');
    if (ici) ici.scrollIntoView({ behavior: 'smooth' });
    else aller('contact-page');
  };

  const liens: [string, string][] = [
    ['accueil', config.navAccueil],
    ...(config.cours.length ? [['cours-page', config.navAteliers] as [string, string]] : []),
    ...(config.oeuvresEleves.length ? [['galerie-page', config.navGalerie] as [string, string]] : []),
    ...(config.professeurs.length ? [['professeurs-page', config.navArtistes] as [string, string]] : []),
    ['contact-page', config.navContact],
  ];

  const ctx: Ctx = { config, mobile, tablette, largeur };
  const themeSombre = { primary: config.couleur1, accentSecondaire: config.couleur3, bg: config.couleurSombre, cardBg: voile(ts, '0d'), border: voile(ts, '1f'), text: ts, textDim: voile(ts, '80'), fontTitre: TITRE, fontTexte: TEXTE };

  const sections: Record<string, React.ReactNode> = {
    hero: <SectionHero {...ctx} aller={aller} isPreview={isPreview} />,
    stats: <SectionStats {...ctx} />,
    cours: <SectionCours {...ctx} aller={aller} />,
    horaires: avecResa && (
      <AddonReservationEcole theme={themeSombre} data={{
        siteId, reservationActive: true,
        titreLabel: config.planningSurtitre, titre: config.planningTitre, titreAccent: config.planningTitreAccent,
        labelBoutonHeader: config.planningBouton,
        onClicBoutonHeader: () => aller('contact-page'),
        couleurParStyle: () => config.couleur2,
      }} />
    ),
    galerie3d: <SectionGalerie3D {...ctx} />,
    apropos: <SectionAPropos {...ctx} visiter={visiter} />,
    professeurs: <SectionProfesseurs {...ctx} />,
    evenements: <SectionEvenements {...ctx} aller={aller} />,
    avis: <SectionAvis {...ctx} />,
    formules: avecAbo && (
      <AddonAbonnementEcole theme={themeSombre}
        data={{ siteId, abonnementActif: true, titreLabel: config.abonnementsSurtitre, titre: config.titreAbonnements, titreAccent: config.titreAbonnementsAccent }} />
    ),
    sponsors: pubActive && !!vid && (
      <AddonPubSponsor
        theme={{ primary: config.couleur1, bg: config.couleurFond, cardBg: config.couleurCarte, border: voile(config.couleurTexte, '1a'), text: config.couleurTexte, textDim: voile(config.couleurTexte, '80'), fontTitre: TITRE, fontTexte: TEXTE }}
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
  const marque = (
    <button type="button" aria-label="Accueil" onClick={() => aller('accueil')} style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 12, minWidth: 0, flex: '1 1 auto', overflow: 'hidden', background: 'none', border: 'none', textAlign: 'left' }}>
      {/* palette réduite pour tenir dans la barre du haut */}
      <PaletteSVG couleurs={palette(config)} largeur={mobile ? 48 : 64} />
      <span style={{ minWidth: 0 }}>
        <span style={{ ...ligne, fontFamily: TITRE, fontSize: mobile ? 20 : 24, color: ts, letterSpacing: '0.06em', lineHeight: 1.05 }}>{config.nomEcole}</span>
        <span style={{ ...ligne, fontFamily: SCRIPT, fontSize: 11, color: config.couleur3, letterSpacing: '0.05em' }}>{config.surNom}</span>
      </span>
    </button>
  );

  return (
    <div ref={racine} className="vpe" style={{ position: 'relative', background: config.couleurFond, color: config.couleurTexte, fontFamily: TEXTE, overflowX: 'clip', overflowWrap: 'break-word', minHeight: isPreview ? 700 : '100vh' }}>
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Nunito:wght@300;400;600;700;800&family=Dancing+Script:wght@600;700&display=swap" />
      <style>{getStyle(config)}</style>

      <nav style={{ position: isPreview ? 'absolute' : 'fixed', top: 0, left: 0, right: 0, zIndex: 1000, background: voile(config.couleurNav, defile ? 'f7' : 'd9'), backdropFilter: defile ? 'blur(16px)' : 'none', borderBottom: defile ? `2px solid ${config.couleur1}` : 'none', transition: 'all .4s', padding: mobile ? '0 14px' : '0 48px' }}>
        <div style={{ maxWidth: 1320, margin: '0 auto', height: 68, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
          {marque}
          {compact ? (
            <button type="button" aria-label="Ouvrir le menu" aria-expanded={menu} onClick={() => setMenu(true)} style={boutonIcone}>{barres}</button>
          ) : (
            <>
              <div style={{ display: 'flex', gap: 32 }}>
                {liens.map(([id, nom]) => <button key={id} type="button" className={`vpe-lien${page === id ? ' actif' : ''}`} onClick={() => aller(id)}>{nom}</button>)}
              </div>
              {config.navBouton && <button type="button" className="vpe-btn" onClick={() => aller('contact-page')} style={{ padding: '10px 22px', fontSize: 11, whiteSpace: 'nowrap' }}>{config.navBouton}</button>}
            </>
          )}
        </div>
      </nav>

      {compact && menu && (
        <div role="dialog" aria-label="Menu" style={{ position: isPreview ? 'absolute' : 'fixed', top: 0, left: 0, right: 0, bottom: isPreview ? undefined : 0, height: isPreview ? 700 : undefined, zIndex: 1100, background: config.couleurSombre, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <div style={{ height: 68, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '0 20px', borderBottom: `1px solid ${voile(ts, '1f')}` }}>
            <p style={{ fontFamily: TITRE, fontSize: 20, color: ts, letterSpacing: '0.06em' }}>{config.nomEcole}</p>
            <button type="button" aria-label="Fermer le menu" onClick={() => setMenu(false)} style={{ ...boutonIcone, fontSize: 22 }}>✕</button>
          </div>
          <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', padding: '20px 20px 32px', gap: 4 }}>
            {liens.map(([id, nom]) => (
              <button key={id} type="button" onClick={() => aller(id)} style={{ textAlign: 'left', background: page === id ? voile(config.couleur3, '1f') : 'none', border: 'none', borderLeft: `3px solid ${page === id ? config.couleur3 : 'transparent'}`, padding: '16px 14px', fontFamily: TEXTE, fontSize: 16, fontWeight: 800, color: page === id ? config.couleur3 : ts, cursor: 'pointer' }}>{nom}</button>
            ))}
            {config.navBouton && <button type="button" className="vpe-btn" onClick={() => aller('contact-page')} style={{ marginTop: 16, padding: 16, width: '100%' }}>{config.navBouton}</button>}
          </div>
        </div>
      )}

      <div style={{ paddingTop: 68 }}>
        {page === 'accueil' && actives.map(s => <React.Fragment key={s.id}>{sections[s.id]}</React.Fragment>)}
        {page === 'cours-page' && <SectionCours {...ctx} aller={aller} />}
        {page === 'galerie-page' && <SectionGalerie3D {...ctx} />}
        {page === 'professeurs-page' && <SectionProfesseurs {...ctx} />}
        {page === 'contact-page' && <SectionContact {...ctx} vendeurId={vid} choix={choix} />}
        <Pied {...ctx} aller={aller} liens={liens} vendeurId={vid} />
      </div>
    </div>
  );
}