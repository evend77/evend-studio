// src/templates/TemplateEcoleDanse.tsx
// e-Vend Studio — Template École de Danse (cours-danse)
// Style : fond sombre #0a0a0f / magenta #e91e8c + or scène #ffd700
// Effets : rideau théâtre, spotlight souris, ondes sonores, paillettes, onglets de styles
// Sections ON/OFF + réordonnables — Gratuit — Catégorie : cours
// Contenu enregistré dans config.ecoleDanse du site (les anciens réglages « à plat » sont encore lus).
// Add-ons : Réservation, Abonnement, Contact → messagerie, Infolettre, Pub sponsor, « Cacher Propulsé par ».

import React, { useState, useEffect, useMemo, useRef } from 'react';
import AddonContactVitrine, { ChampFormulaire } from '../addons/contact/AddonContactVitrine';
import AddonReservationEcole from '../addons/reservation-ecole/AddonReservationEcole';
import AddonAbonnementEcole from '../addons/abonnement-ecole/AddonAbonnementEcole';
import AddonPubSponsor from '../addons/pub-sponsor/AddonPubSponsor';
import BoutiqueInfolettre from '../components/BoutiqueInfolettre';
import { completer, lienWeb, useCacherBadge, useLargeur, voile } from './communVitrine';

export interface SectionConfig { id: string; actif: boolean; ordre: number; label: string; }

export interface StyleDanse {
  id: string; nom: string; emoji: string; description: string;
  photo: string; couleurAccent: string; niveaux: string[];
}

export interface ProfesseurDanse {
  nom: string; titre: string; specialites: string[]; bio: string;
  photo: string; annees: number; palmares: string[]; citation: string;
}

export interface AvisDanse {
  texte: string; auteur: string; style: string;
  photo: string; note: number; depuis: string;
}

export interface FormulairePass {
  nom: string; prix: string; periode: string; description: string;
  inclus: string[]; couleur: string; populaire?: boolean;
}

export interface ConfigEcoleDanse {
  // 🟢 Injecté automatiquement par SitePreview.tsx via { ...configBD, vendeurId: Number(vendeurId||0) }
  // — le nom du champ est "vendeurId" dans tout le codebase, même s'il désigne un gestionnaire.
  vendeurId?: number;
  atouts: { icone: string; titre: string; description: string }[];
  couleurFondAlt: string;
  couleurNav: string;
  couleurTexte: string;
  couleurTexteBouton: string;
  couleurTextePhoto: string;
  couleurRideau: string;
  couleurRideauClair: string;
  // Textes
  surNom: string;
  navAccueil: string;
  navStyles: string;
  navHoraires: string;
  navProfesseurs: string;
  navContact: string;
  navBouton: string;
  heroSurtitre: string;
  boutonStylesTexte: string;
  boutonPaillettesTexte: string;
  stylesSurtitre: string;
  stylesTitre: string;
  stylesTitreAccent: string;
  niveauxLabel: string;
  inscrireStyleTexte: string;
  planningSurtitre: string;
  planningTitre: string;
  planningTitreAccent: string;
  planningBouton: string;
  fondeeLabel: string;
  aproposSurtitre: string;
  aproposTitre: string;
  aproposTitreAccent: string;
  boutonVisiterTexte: string;
  profsSurtitre: string;
  profsTitre: string;
  profsTitreAccent: string;
  anneesTexte: string;
  masquerTexte: string;
  evSurtitre: string;
  evTitre: string;
  evTitreAccent: string;
  evBoutonTexte: string;
  evReserverTexte: string;
  avisSurtitre: string;
  avisTitre: string;
  avisTitreAccent: string;
  abonnementsSurtitre: string;
  partenairesTitre: string;
  faqSurtitre: string;
  faqTitre: string;
  faqTitreAccent: string;
  faqPuce: string;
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
  champStyle: string;
  champEvenement: string;
  champAge: string;
  champAgeExemple: string;
  champMessage: string;
  champMessageExemple: string;
  formulaireBouton: string;
  succesTitre: string;
  succesTexte: string;
  piedNavigation: string;
  piedStyles: string;
  piedContact: string;
  piedSlogan: string;
  nomEcole: string; tagline: string; sousTagline: string;
  descriptionHero: string; descriptionAPropos: string;
  citation: string; auteurCitation: string; fondee: string;
  couleurFond: string; couleurMagenta: string; couleurOr: string;
  couleurViolet: string; couleurCyan: string; couleurFondSombre: string;
  photoHero: string; photoAPropos1: string; photoAPropos2: string; photoBanner: string;
  stats: { valeur: string; label: string; icone: string }[];
  stylesDanse: StyleDanse[];
  professeurs: ProfesseurDanse[];
  avis: AvisDanse[];
  pass: FormulairePass[];
  faq: { question: string; reponse: string }[];
  evenements: { titre: string; date: string; description: string; type: string; photo: string }[];
  adresse: string; ville: string; telephone: string; email: string;
  horairesStudio: string[];
  titreAbonnements: string;
  titreAbonnementsAccent: string;
  reseaux: { instagram?: string; facebook?: string; youtube?: string; tiktok?: string };
  coordGoogleMaps: string;
  sections: SectionConfig[];
}

export const CONFIG_DANSE_DEFAUT: ConfigEcoleDanse = {
  nomEcole: 'Studio Éclat',
  tagline: 'Dansez.',
  sousTagline: 'Brillez.',
  descriptionHero: 'Bienvenue dans l\'univers de la danse — un espace où chaque mouvement est une histoire, chaque cours une transformation. Ballet, hip-hop, contemporain, salsa : trouvez votre rythme.',
  descriptionAPropos: 'Fondé en 2010 par la danseuse étoile Isabelle Morin, Studio Éclat est devenu le studio de référence de Montréal. Nos 450 élèves de tous âges y découvrent, progressent et brillent sur scène chaque saison.',
  citation: 'La danse est le langage secret de l\'âme.',
  auteurCitation: 'Martha Graham',
  fondee: '2010',
  couleurFond: '#0a0a0f',
  couleurMagenta: '#e91e8c',
  couleurOr: '#ffd700',
  couleurViolet: '#7c3aed',
  couleurCyan: '#00d4ff',
  couleurFondSombre: '#050508',
  photoHero: 'https://images.pexels.com/photos/1701202/pexels-photo-1701202.jpeg?auto=compress&cs=tinysrgb&w=1600',
  photoAPropos1: 'https://images.pexels.com/photos/209977/pexels-photo-209977.jpeg?auto=compress&cs=tinysrgb&w=900',
  photoAPropos2: 'https://images.pexels.com/photos/1190298/pexels-photo-1190298.jpeg?auto=compress&cs=tinysrgb&w=900',
  photoBanner: 'https://images.pexels.com/photos/358010/pexels-photo-358010.jpeg?auto=compress&cs=tinysrgb&w=1600',
  stats: [
    { valeur: '450+', label: 'Élèves actifs',      icone: '💃' },
    { valeur: '14',   label: 'Styles enseignés',   icone: '🎭' },
    { valeur: '32',   label: 'Cours / semaine',    icone: '📅' },
    { valeur: '15',   label: 'Ans d\'expérience', icone: '⭐' },
  ],
  stylesDanse: [
    { id:'ballet', nom:'Ballet Classique', emoji:'🩰', description:'La noblesse du mouvement pur. Technique académique pour développer grâce, force et discipline.', photo:'https://images.pexels.com/photos/209977/pexels-photo-209977.jpeg?auto=compress&cs=tinysrgb&w=800', couleurAccent:'#e91e8c', niveaux:['Initiation','Niveau 1','Niveau 2','Avancé','Pointes'] },
    { id:'hiphop', nom:'Hip-Hop & Urban', emoji:'🎤', description:'Groove, style, énergie. Du breakdance au new style, exprimez votre personnalité.', photo:'https://images.pexels.com/photos/1701202/pexels-photo-1701202.jpeg?auto=compress&cs=tinysrgb&w=800', couleurAccent:'#ffd700', niveaux:['Débutant','Intermédiaire','Avancé','Battle prep'] },
    { id:'contemporain', nom:'Contemporain', emoji:'🌊', description:'Liberté totale du corps. Fusion de techniques qui libère le mouvement et l\'expression artistique.', photo:'https://images.pexels.com/photos/1190298/pexels-photo-1190298.jpeg?auto=compress&cs=tinysrgb&w=800', couleurAccent:'#00d4ff', niveaux:['Découverte','Intermédiaire','Avancé'] },
    { id:'salsa', nom:'Salsa & Latin', emoji:'🌺', description:'Feu et sensualité. Salsa, bachata, merengue — laissez le rythme latin vous emporter.', photo:'https://images.pexels.com/photos/358010/pexels-photo-358010.jpeg?auto=compress&cs=tinysrgb&w=800', couleurAccent:'#ff6b35', niveaux:['Débutant','Social','Chorégraphie','Performance'] },
    { id:'jazz', nom:'Jazz & Show', emoji:'✨', description:'Showmanship et technique. Personnalité explosive, fouettés et grandes lignes pour briller sur scène.', photo:'https://images.pexels.com/photos/1190298/pexels-photo-1190298.jpeg?auto=compress&cs=tinysrgb&w=800', couleurAccent:'#7c3aed', niveaux:['Initiation','Niveau 1','Scène','Compétition'] },
    { id:'eveil', nom:'Éveil & Enfants', emoji:'🌸', description:'Pour les 3-8 ans. Découverte du corps, de la musique et du mouvement dans un univers ludique.', photo:'https://images.pexels.com/photos/209977/pexels-photo-209977.jpeg?auto=compress&cs=tinysrgb&w=800', couleurAccent:'#4caf50', niveaux:['3-5 ans','6-8 ans'] },
  ],
  professeurs: [
    { nom:'Isabelle Morin', titre:'Fondatrice & Professeure Ballet', specialites:['Ballet classique','Pointes','Contemporain'], bio:'Ancienne danseuse étoile des Grands Ballets Canadiens pendant 12 ans, Isabelle apporte une expertise rare et une pédagogie chaleureuse. Ses élèves ont intégré les meilleures compagnies au monde.', photo:'https://images.pexels.com/photos/3822622/pexels-photo-3822622.jpeg?auto=compress&cs=tinysrgb&w=400', annees:20, palmares:['Danseuse étoile GBC 2005-2017','Prix d\'excellence pédagogique 2021','Chorégraphe Festival MTL en lumière'], citation:'Chaque élève porte en lui une danse unique — mon rôle est de l\'aider à la révéler.' },
    { nom:'Karim Touré', titre:'Professeur Hip-Hop & Urban', specialites:['Hip-Hop','Breaking','New Style'], bio:'Champion du Québec de breakdance 2018 et 2020, Karim a tourné avec des artistes internationaux. Son énergie contagieuse fait de ses cours des expériences inoubliables.', photo:'https://images.pexels.com/photos/5669619/pexels-photo-5669619.jpeg?auto=compress&cs=tinysrgb&w=400', annees:10, palmares:['Champion Québec Breaking 2018 & 2020','Juge Red Bull BC One 2022'], citation:'Le hip-hop, c\'est ton histoire que tu racontes avec ton corps.' },
    { nom:'Léa Dubois', titre:'Professeure Contemporain & Jazz', specialites:['Danse contemporaine','Jazz show','Improvisation'], bio:'Formée au Conservatoire de danse de Paris, Léa mêle technique académique et recherche corporelle pour des cours qui transforment le regard sur le mouvement.', photo:'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=400', annees:12, palmares:['Diplôme Conservatoire Paris','Chorégraphe Festif 2023'], citation:'Dansez comme si personne ne regardait — puis faites-le comme si tout le monde regardait.' },
    { nom:'Carlos Reyes', titre:'Professeur Latin & Salsa', specialites:['Salsa On2','Bachata','Merengue'], bio:'Né à Cali, berceau de la salsa, Carlos a dansé sur 3 continents. Champion de salsa sociale, il transforme même les deux pieds gauches en partenaires de danse.', photo:'https://images.pexels.com/photos/5668858/pexels-photo-5668858.jpeg?auto=compress&cs=tinysrgb&w=400', annees:15, palmares:['Champion salsa Montréal 2019','Artiste résident Festival Latino'], citation:'La salsa n\'est pas une danse — c\'est une conversation.' },
  ],
  avis: [
    { texte:'J\'ai commencé le ballet à 32 ans. Deux ans plus tard, j\'ai joué dans le spectacle devant 500 personnes. La meilleure décision de ma vie!', auteur:'Marie-Hélène Côté', style:'Ballet', photo:'https://images.pexels.com/photos/3763188/pexels-photo-3763188.jpeg?auto=compress&cs=tinysrgb&w=200', note:5, depuis:'Élève depuis 2 ans' },
    { texte:'Karim est un prof extraordinaire. Mes fils ont arrêté les jeux vidéo pour venir danser 3 fois par semaine. Je ne savais pas que c\'était possible!', auteur:'Sylvie Tremblay', style:'Hip-Hop', photo:'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=200', note:5, depuis:'Membre depuis 1 an' },
    { texte:'Carlos a transformé mon rapport à la danse sociale. Maintenant je suis sur la piste toute la nuit. La salsa de Studio Éclat, c\'est magique!', auteur:'Jean-Paul Arsenault', style:'Salsa', photo:'https://images.pexels.com/photos/5668858/pexels-photo-5668858.jpeg?auto=compress&cs=tinysrgb&w=200', note:5, depuis:'Élève depuis 6 mois' },
    { texte:'Ma fille de 5 ans attend le samedi matin avec une impatience folle pour son éveil à la danse. Julie est merveilleuse avec les enfants!', auteur:'Nathalie Beauchamp', style:'Éveil', photo:'https://images.pexels.com/photos/3822622/pexels-photo-3822622.jpeg?auto=compress&cs=tinysrgb&w=200', note:5, depuis:'Membre depuis 8 mois' },
  ],
  pass: [
    { nom:'Découverte', prix:'79$', periode:'/mois', description:'2 cours par mois dans le style de votre choix.', inclus:['2 cours au choix','Essai premier cours gratuit','Accès vestiaires'], couleur:'#00d4ff', populaire:false },
    { nom:'Danseur', prix:'149$', periode:'/mois', description:'Notre pass le plus populaire — dansez à votre rythme.', inclus:['6 cours/mois','Vidéos récap chorégraphies','Réduction boutique 10%','Invité 1x/mois','Priorité spectacle annuel'], couleur:'#e91e8c', populaire:true },
    { nom:'Étoile', prix:'249$', periode:'/mois', description:'Pour qui veut tout — technique, scène et communauté.', inclus:['Cours illimités','1 cours privé/mois','Participation spectacles','Costume offert','Séance photo pro'], couleur:'#ffd700', populaire:false },
  ],
  faq: [
    { question:'Faut-il avoir de l\'expérience pour s\'inscrire?', reponse:'Aucune! Tous nos styles ont des niveaux Initiation conçus pour les personnes sans expérience. L\'important c\'est l\'envie — pas le passé.' },
    { question:'À partir de quel âge peut-on danser?', reponse:'Dès 3 ans avec notre éveil à la danse! Et il n\'y a pas d\'âge maximum — nous avons des élèves de 70 ans qui dansent la salsa avec le même enthousiasme que nos ados.' },
    { question:'Dois-je acheter des chaussures spéciales?', reponse:'Pour commencer, des chaussures souples suffisent. Notre équipe peut vous conseiller lors de votre premier cours — qui est toujours gratuit!' },
    { question:'Y a-t-il des spectacles de fin d\'année?', reponse:'Oui! Chaque juin, tous nos élèves montent sur scène pour notre Gala annuel devant 800 personnes. Un moment magique que tout le monde attend.' },
    { question:'Peut-on changer de cours si le niveau ne convient pas?', reponse:'Absolument! Nous évaluons votre niveau dès les premières séances et vous orientons librement entre les groupes.' },
  ],
  evenements: [
    { titre:'Gala Annuel — Lumière', date:'14 juin 2027', description:'Le grand spectacle de fin d\'année. 400 danseurs, 25 chorégraphies, 800 spectateurs. Un soir inoubliable!', type:'Spectacle', photo:'https://images.pexels.com/photos/1190298/pexels-photo-1190298.jpeg?auto=compress&cs=tinysrgb&w=600' },
    { titre:'Stage Intensif Hip-Hop', date:'5-7 juillet 2027', description:'Un week-end immersif avec Karim et artiste invité de Paris. Battle le dimanche soir.', type:'Stage', photo:'https://images.pexels.com/photos/1701202/pexels-photo-1701202.jpeg?auto=compress&cs=tinysrgb&w=600' },
    { titre:'Soirée Latin — Bailamos!', date:'26 juillet 2027', description:'Soirée sociale salsa & bachata ouverte à tous niveaux. DJ live, buffet, initiation à 19h.', type:'Soirée', photo:'https://images.pexels.com/photos/358010/pexels-photo-358010.jpeg?auto=compress&cs=tinysrgb&w=600' },
    { titre:'Auditions Compagnie Jeunesse', date:'15 août 2027', description:'Rejoignez notre compagnie semi-professionnelle 15-25 ans. Tous styles. Tournée automne 2027.', type:'Audition', photo:'https://images.pexels.com/photos/209977/pexels-photo-209977.jpeg?auto=compress&cs=tinysrgb&w=600' },
  ],
  adresse: '3500 avenue du Parc, Suite 200',
  ville: 'Montréal, QC H2X 2H7',
  telephone: '(514) 555-0360',
  email: 'bonjour@studio-eclat.ca',
  horairesStudio: ['Lun – Ven : 15h – 22h', 'Samedi : 9h – 19h', 'Dimanche : 10h – 17h'],
  titreAbonnements: 'Votre',
  titreAbonnementsAccent: 'pass danse',
  reseaux: { instagram:'#', facebook:'#', youtube:'#', tiktok:'#' },
  coordGoogleMaps: '', // vide = génération auto depuis adresse+ville (voir getUrlMaps)
  sections: [
    { id:'hero',        actif:true, ordre:1,  label:'Hero + Rideau + Silhouettes' },
    { id:'stats',       actif:true, ordre:2,  label:'Chiffres clés' },
    { id:'styles',      actif:true, ordre:3,  label:'Styles de danse' },
    { id:'horaires',    actif:true, ordre:4,  label:'Horaires & Cours' },
    { id:'apropos',     actif:true, ordre:5,  label:'À propos du studio' },
    { id:'professeurs', actif:true, ordre:6,  label:'Nos professeurs' },
    { id:'evenements',  actif:true, ordre:7,  label:'Événements à venir' },
    { id:'avis',        actif:true, ordre:8,  label:'Témoignages' },
    { id:'pass',        actif:true, ordre:9,  label:'Abonnements' },
    { id:'sponsors',    actif:true, ordre:10, label:'Espace partenaires' },
    { id:'faq',         actif:true, ordre:11, label:'FAQ' },
    { id:'contact',     actif:true, ordre:12, label:'Contact & Inscription' },
  ],

  atouts: [
    { icone: '💃', titre: 'Tous styles', description: "6 disciplines, de l'éveil enfant à la compétition" },
    { icone: '🌟', titre: 'Tous niveaux', description: "De l'absolu débutant au semi-professionnel" },
    { icone: '🎭', titre: 'Scène réelle', description: 'Nos élèves montent sur scène chaque année' },
    { icone: '❤️', titre: 'Communauté', description: '450 danseurs qui grandissent ensemble' },
  ],
  couleurFondAlt: '#0f0f1a',
  couleurNav: '#0a0a0f',
  couleurTexte: '#ffffff',
  couleurTexteBouton: '#ffffff',
  couleurTextePhoto: '#ffffff',
  couleurRideau: '#1a0010',
  couleurRideauClair: '#3d0025',

  // Textes
  surNom: 'Studio de Danse',
  navAccueil: 'Accueil',
  navStyles: 'Styles',
  navHoraires: 'Horaires',
  navProfesseurs: 'Professeurs',
  navContact: 'S\'inscrire',
  navBouton: '💃 Premier cours gratuit',
  heroSurtitre: '🎭 Bienvenue à {nom}',
  boutonStylesTexte: 'Nos styles de danse',
  boutonPaillettesTexte: '✨ Paillettes!',
  stylesSurtitre: 'Nos disciplines',
  stylesTitre: 'Choisissez votre',
  stylesTitreAccent: 'style',
  niveauxLabel: 'Niveaux disponibles',
  inscrireStyleTexte: 'S\'inscrire en',
  planningSurtitre: 'Planning',
  planningTitre: 'Horaires du',
  planningTitreAccent: 'studio',
  planningBouton: 'Réserver une place',
  fondeeLabel: 'Fondé',
  aproposSurtitre: 'Notre histoire',
  aproposTitre: 'Plus qu\'un studio —',
  aproposTitreAccent: 'une famille',
  boutonVisiterTexte: 'Visiter le studio 🎭',
  profsSurtitre: 'L\'équipe',
  profsTitre: 'Nos',
  profsTitreAccent: 'artistes-professeurs',
  anneesTexte: 'ans d\'expérience ↓',
  masquerTexte: '↑ Masquer',
  evSurtitre: 'Agenda',
  evTitre: 'Événements à',
  evTitreAccent: 'venir',
  evBoutonTexte: 'S\'inscrire →',
  evReserverTexte: 'Réserver ma place',
  avisSurtitre: 'Témoignages',
  avisTitre: 'Ils ont',
  avisTitreAccent: 'trouvé leur rythme',
  abonnementsSurtitre: 'Abonnements',
  partenairesTitre: 'Nos partenaires',
  faqSurtitre: 'FAQ',
  faqTitre: 'Vos',
  faqTitreAccent: 'questions',
  faqPuce: '💃',
  contactSurtitre: 'Rejoignez-nous',
  contactTitre: 'Premier cours',
  contactTitreAccent: 'gratuit!',
  adresseLabel: 'Adresse',
  telephoneLabel: 'Téléphone',
  courrielLabel: 'Courriel',
  horairesLabel: 'Horaires',
  formulaireTitre: 'S\'inscrire ou nous contacter',
  champPrenom: 'Prénom',
  champNom: 'Nom',
  champEmail: 'Email',
  champStyle: 'Style souhaité',
  champEvenement: 'Événement',
  champAge: 'Âge',
  champAgeExemple: 'Ex: 28 ans',
  champMessage: 'Message',
  champMessageExemple: 'Expérience, objectifs, questions...',
  formulaireBouton: '🎭 Réserver mon premier cours gratuit',
  succesTitre: 'Message envoyé!',
  succesTexte: 'À très bientôt sur la piste!',
  piedNavigation: 'Navigation',
  piedStyles: 'Styles',
  piedContact: 'Contact',
  piedSlogan: '💃 Dansez, brillez, vivez',
};

// ─── LECTURE DES RÉGLAGES ─────────────────────────────────────────────────────

const chaine = (v: any) => (typeof v === 'string' ? v : '');
// Certains anciens réglages ont été enregistrés comme objets à clés numériques
const tableau = (l: any): any[] => (Array.isArray(l) ? l : l && typeof l === 'object' ? Object.values(l) : []);
const objets = (l: any) => tableau(l).filter((x: any) => x && typeof x === 'object');
const chaines = (l: any): string[] => tableau(l).filter(x => typeof x === 'string');
const couleurOu = (v: any, def: string) => (/^#[0-9a-fA-F]{6}$/.test(chaine(v)) ? v : def);
const champsTexte = (x: any, cles: string[]) => Object.fromEntries(cles.map(k => [k, chaine(x[k])])) as any;

export const COULEURS_DANSE = ['couleurMagenta', 'couleurOr', 'couleurViolet', 'couleurCyan', 'couleurFond', 'couleurFondSombre', 'couleurFondAlt', 'couleurNav', 'couleurTexte', 'couleurTexteBouton', 'couleurTextePhoto', 'couleurRideau', 'couleurRideauClair'] as const;

export function completerDanse(c: any): ConfigEcoleDanse {
  const d = CONFIG_DANSE_DEFAUT;
  const src: any = c && typeof c === 'object' ? { ...c } : {};
  for (const k of ['stats', 'stylesDanse', 'professeurs', 'avis', 'pass', 'faq', 'evenements', 'horairesStudio', 'atouts']) {
    if (src[k] !== undefined && src[k] !== null) src[k] = tableau(src[k]);
  }
  const r = completer(d, src);
  const gardees = objets(r.sections).filter((s: any) => d.sections.some(k => k.id === s.id));
  const manquantes = d.sections.filter(k => !gardees.some((s: any) => s.id === k.id));
  const ordreMax = Math.max(0, ...gardees.map((s: any) => Number(s.ordre) || 0));
  const couleurs = Object.fromEntries(COULEURS_DANSE.map(k => [k, couleurOu(r[k], d[k])])) as Pick<ConfigEcoleDanse, typeof COULEURS_DANSE[number]>;
  return {
    ...r,
    ...couleurs,
    sections: [
      ...gardees.map((s: any) => ({ id: s.id, actif: s.actif !== false, ordre: Number(s.ordre) || 0, label: d.sections.find(k => k.id === s.id)!.label })),
      ...manquantes.map((k, i) => (gardees.length ? { ...k, ordre: ordreMax + i + 1 } : k)),
    ],
    stats: objets(r.stats).map(x => champsTexte(x, ['valeur', 'label', 'icone'])),
    stylesDanse: objets(r.stylesDanse).map((x, i) => ({ ...champsTexte(x, ['nom', 'emoji', 'description', 'photo']), id: chaine(x.id) || `style_${i}`, couleurAccent: couleurOu(x.couleurAccent, couleurs.couleurMagenta), niveaux: chaines(x.niveaux) })),
    professeurs: objets(r.professeurs).map(x => ({ ...champsTexte(x, ['nom', 'titre', 'bio', 'photo', 'citation']), specialites: chaines(x.specialites), palmares: chaines(x.palmares), annees: Number(x.annees) || 0 })),
    avis: objets(r.avis).map(x => ({ ...champsTexte(x, ['texte', 'auteur', 'style', 'photo', 'depuis']), note: Math.max(0, Math.min(5, Math.round(Number(x.note) || 0))) })),
    pass: objets(r.pass),
    faq: objets(r.faq).map(x => champsTexte(x, ['question', 'reponse'])),
    evenements: objets(r.evenements).map(x => champsTexte(x, ['titre', 'date', 'description', 'type', 'photo'])),
    atouts: objets(r.atouts).map(x => champsTexte(x, ['icone', 'titre', 'description'])),
    horairesStudio: tableau(r.horairesStudio).map((h: any) => (typeof h === 'string' ? h : h && typeof h === 'object' ? [h.jour, h.horaires].filter(Boolean).join(' : ') : '')),
  };
}

// config.ecoleDanse, sinon les anciens réglages enregistrés directement à la racine
export function lireConfigDanse(config: any) {
  if (config?.ecoleDanse) return config.ecoleDanse;
  return typeof config?.nomEcole === 'string' ? config : undefined;
}

// Carte : générée depuis l'adresse, ou lien Google Maps saisi par le gestionnaire
export function urlCarte(c: ConfigEcoleDanse): string {
  const saisi = (c.coordGoogleMaps || '').trim();
  const lien = saisi.match(/src=["']([^"']+)["']/)?.[1] || saisi;
  if (/^https:\/\/((www|maps)\.)?google\.(com|ca)\/maps/i.test(lien)) return lien;
  const adresse = [c.adresse, c.ville].filter(Boolean).join(', ');
  return adresse ? `https://www.google.com/maps?q=${encodeURIComponent(adresse)}&output=embed` : '';
}

// ─── HELPERS ──────────────────────────────────────────────────────────────────

const TITRE = "'Cormorant Garamond',serif";
const TEXTE = "'Poppins',sans-serif";
const SCRIPT = "'Dancing Script',cursive";
const fondImage = (url: string) => (url ? `url("${url.replace(/["\\\n\r]/g, encodeURIComponent)}")` : undefined);
const cycle = (c: ConfigEcoleDanse) => [c.couleurMagenta, c.couleurOr, c.couleurCyan, c.couleurViolet];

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

interface Ctx { config: ConfigEcoleDanse; mobile: boolean; tablette: boolean; largeur: number; }
type Aller = (page: string, choix?: Choix) => void;
type Choix = { type: 'style' | 'evenement'; valeur: string } | null;

const marge = (mobile: boolean): React.CSSProperties => ({ padding: mobile ? '60px 20px' : '100px 48px' });
const nomStyle = (s: StyleDanse) => `${s.emoji} ${s.nom}`.trim();

function Surtitre({ texte, couleur, bas = 14 }: { texte: string; couleur: string; bas?: number }) {
  return texte ? <p style={{ fontFamily: TEXTE, fontSize: 11, fontWeight: 600, color: couleur, letterSpacing: '0.25em', textTransform: 'uppercase', marginBottom: bas }}>{texte}</p> : null;
}
// Titre en deux parties : la seconde en italique de couleur
function GrandTitre({ debut, accent, couleur, texte, saut }: { debut: string; accent: string; couleur: string; texte: string; saut?: boolean }) {
  return (
    <h2 style={{ fontFamily: TITRE, fontSize: 'clamp(34px,5vw,68px)', fontWeight: 600, color: texte, lineHeight: 1.08 }}>
      {debut}{saut ? <br /> : ' '}<em style={{ fontStyle: 'italic', color: couleur }}>{accent}</em>
    </h2>
  );
}

function getStyle(c: ConfigEcoleDanse) {
  const cm = c.couleurMagenta;
  const t = c.couleurTexte;
  // :where() = priorité nulle, pour ne pas écraser le style des add-ons
  return `
    :where(.vdn) *, :where(.vdn) { box-sizing:border-box; margin:0; padding:0; }
    .vdn [id^="vdn-"] { scroll-margin-top:80px; }
    @keyframes vdn-rideauG { from{transform:translateX(0)} to{transform:translateX(-100%)} }
    @keyframes vdn-rideauD { from{transform:translateX(0)} to{transform:translateX(100%)} }
    @keyframes vdn-paillette { 0%{transform:translateY(-20px) rotate(0deg);opacity:1} 100%{transform:translateY(100vh) rotate(720deg);opacity:0} }
    @keyframes vdn-onde { 0%,100%{transform:scaleY(.2)} 50%{transform:scaleY(1)} }
    @keyframes vdn-monte { from{opacity:0;transform:translateY(28px)} to{opacity:1;transform:translateY(0)} }
    @keyframes vdn-flotte { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-10px)} }
    @keyframes vdn-spot { 0%,100%{opacity:.15} 50%{opacity:.22} }
    .vdn-rv { opacity:0; transform:translateY(32px); transition:opacity .9s,transform .9s; }
    .vdn-rv.vis { opacity:1; transform:none; }
    .vdn-rvl { opacity:0; transform:translateX(-44px); transition:opacity .9s,transform .9s; }
    .vdn-rvr { opacity:0; transform:translateX(44px); transition:opacity .9s,transform .9s; }
    .vdn-rvl.vis, .vdn-rvr.vis { opacity:1; transform:none; }
    .vdn-btn { background:${cm}; color:${c.couleurTexteBouton}; border:none; padding:15px 40px; font-family:${TEXTE}; font-size:12px; font-weight:700; letter-spacing:.15em; text-transform:uppercase; cursor:pointer; border-radius:50px; transition:all .3s; box-shadow:0 6px 30px ${cm}60; }
    .vdn-btn:hover { transform:translateY(-3px) scale(1.04); box-shadow:0 12px 40px ${cm}80; }
    .vdn-contour { background:transparent; color:${c.couleurTextePhoto}; border:1.5px solid ${voile(c.couleurTextePhoto, '80')}; padding:14px 38px; font-family:${TEXTE}; font-size:12px; font-weight:600; letter-spacing:.15em; text-transform:uppercase; cursor:pointer; border-radius:50px; transition:all .3s; }
    .vdn-contour:hover { background:${voile(c.couleurTextePhoto, '1a')}; border-color:${c.couleurTextePhoto}; transform:translateY(-2px); }
    .vdn-lien { font-family:${TEXTE}; font-size:11px; font-weight:600; letter-spacing:.15em; text-transform:uppercase; color:${voile(t, 'cc')}; cursor:pointer; background:none; border:none; transition:color .2s; position:relative; padding:4px 0; white-space:nowrap; }
    .vdn-lien::after { content:''; position:absolute; bottom:-3px; left:0; right:0; height:2px; background:${cm}; transform:scaleX(0); transition:transform .3s; }
    .vdn-lien:hover, .vdn-lien.actif { color:${cm}; }
    .vdn-lien:hover::after, .vdn-lien.actif::after { transform:scaleX(1); }
    .vdn-faq { width:100%; background:none; border:none; cursor:pointer; padding:20px 0; display:flex; justify-content:space-between; align-items:center; gap:14px; font-family:${TITRE}; font-size:18px; font-weight:500; color:${t}; text-align:left; border-bottom:1px solid ${voile(t, '14')}; transition:color .2s; }
    .vdn-faq:hover { color:${cm}; }
    .vdn-zoom { transition:transform .7s; }
    .vdn-zoom:hover { transform:scale(1.06); }
    .vdn-pied { background:none; border:none; padding:0; text-align:left; font-family:${TEXTE}; font-size:12px; color:${voile(t, '59')}; margin-bottom:7px; cursor:pointer; display:block; transition:color .2s; }
    .vdn-pied:hover { color:${cm}; }
    .vdn-social { border-radius:50%; background:${voile(t, '0f')}; border:1px solid ${voile(t, '1f')}; display:flex; align-items:center; justify-content:center; text-decoration:none; transition:all .2s; }
    a.vdn-social:hover { border-color:${cm}; background:${cm}33; }
    .vdn-carte-ev { overflow:hidden; transition:all .3s; min-width:0; }
    .vdn-carte-ev:hover { transform:translateY(-6px); border-color:var(--col) !important; box-shadow:0 20px 50px color-mix(in srgb, var(--col) 15%, transparent); }
    .vdn-evbtn { background:transparent; border:1.5px solid var(--col); color:var(--col); font-family:${TEXTE}; font-size:10px; font-weight:700; padding:7px 18px; cursor:pointer; letter-spacing:.12em; text-transform:uppercase; transition:all .2s; border-radius:20px; }
    .vdn-evbtn:hover { background:var(--col); color:${c.couleurTexteBouton}; }
    @media (prefers-reduced-motion: reduce) { .vdn * { animation:none !important; transition:none !important; } .vdn-rv, .vdn-rvl, .vdn-rvr { opacity:1; transform:none; } }
  `;
}

// ─── RIDEAU / ONDES / PAILLETTES ──────────────────────────────────────────────

function Rideau({ config, onFin }: { config: ConfigEcoleDanse; onFin: () => void }) {
  const [ouvert, setOuvert] = useState(false);
  useEffect(() => {
    const t1 = setTimeout(() => setOuvert(true), 500);
    const t2 = setTimeout(onFin, 1700);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);
  const a = config.couleurRideau, b = config.couleurRideauClair;
  const pan = (angle: number, anim: string, plis: number[]) => (
    <div style={{ flex: 1, background: `linear-gradient(${angle}deg,${a},${b} 50%,${a})`, animation: ouvert ? `${anim} 1.2s cubic-bezier(.7,0,.3,1) forwards` : 'none', position: 'relative' }}>
      {plis.map(x => <div key={x} style={{ position: 'absolute', left: `${x}%`, top: 0, bottom: 0, width: 2, background: 'rgba(0,0,0,.3)' }} />)}
    </div>
  );
  return (
    <div aria-hidden="true" style={{ position: 'fixed', inset: 0, zIndex: 9999, display: 'flex', pointerEvents: ouvert ? 'none' : 'all' }}>
      {pan(90, 'vdn-rideauG', [15, 32, 48, 64, 80])}
      {pan(270, 'vdn-rideauD', [20, 36, 52, 68, 84])}
    </div>
  );
}

function Ondes({ c1, c2, c3 }: { c1: string; c2: string; c3: string }) {
  // Calculées une seule fois : le projecteur qui suit la souris ne les fait pas sauter
  const barres = useMemo(() => Array.from({ length: 24 }, () => ({ h: 15 + Math.random() * 70, delai: Math.random() * 2, duree: 0.5 + Math.random() })), []);
  return (
    <div aria-hidden="true" style={{ display: 'flex', alignItems: 'flex-end', gap: 4, height: 70, padding: '0 16px', width: '100%', overflow: 'hidden' }}>
      {barres.map((b, i) => (
        <div key={i} className="vdn-barre" style={{ flex: 1, minWidth: 0, background: i % 3 === 0 ? c2 : i % 3 === 1 ? c1 : c3, borderRadius: '3px 3px 0 0', opacity: 0.65, animation: `vdn-onde ${b.duree}s ${b.delai}s ease-in-out infinite`, transformOrigin: 'bottom', minHeight: 6, height: b.h }} />
      ))}
    </div>
  );
}

function Paillettes({ couleurs }: { couleurs: string[] }) {
  const pluie = useMemo(() => Array.from({ length: 40 }, () => ({ x: Math.random() * 100, t: 4 + Math.random() * 8, rond: Math.random() > 0.5, duree: 3 + Math.random() * 2, delai: Math.random() * 1.5 })), []);
  return (
    <div aria-hidden="true" style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 9000, overflow: 'hidden' }}>
      {pluie.map((p, i) => <div key={i} className="vdn-paillette" style={{ position: 'absolute', left: `${p.x}%`, top: -10, width: p.t, height: p.t, borderRadius: p.rond ? '50%' : 1, background: couleurs[i % couleurs.length], animation: `vdn-paillette ${p.duree}s ${p.delai}s ease-in forwards` }} />)}
    </div>
  );
}

// ─── HERO ─────────────────────────────────────────────────────────────────────

function SectionHero({ config, mobile, largeur, aller, rideauFini, isPreview }: Ctx & { aller: Aller; rideauFini: boolean; isPreview?: boolean }) {
  const cm = config.couleurMagenta, co = config.couleurOr, tp = config.couleurTextePhoto;
  const [spot, setSpot] = useState({ x: 60, y: 40 });
  const [paillettes, setPaillettes] = useState(0);
  const minuterie = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const lancer = () => { clearTimeout(minuterie.current); setPaillettes(n => n + 1); minuterie.current = setTimeout(() => setPaillettes(0), 4000); };
  useEffect(() => {
    if (!rideauFini || isPreview) return;
    const t = setTimeout(lancer, 800);
    return () => clearTimeout(t);
  }, [rideauFini]);
  useEffect(() => () => clearTimeout(minuterie.current), []);
  const bouger = (e: React.MouseEvent) => {
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    setSpot({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
  };
  const long = Math.max(1, ...`${config.tagline} ${config.sousTagline}`.split(/\s+/).map(m => m.length));
  const place = mobile ? largeur - 40 : (Math.min(largeur, 1320) - 156) / 2;
  const taille = Math.max(34, Math.min(140, Math.max(72, largeur * 0.11), Math.floor(place / (long * 0.52))));
  const grand: React.CSSProperties = { fontFamily: TITRE, fontSize: taille, lineHeight: 0.9 };
  return (
    <section onMouseMove={bouger} style={{ background: config.couleurFond, minHeight: isPreview ? 700 : '100vh', position: 'relative', overflow: 'hidden', display: 'flex', flexDirection: 'column', paddingTop: 68 }}>
      {paillettes > 0 && <Paillettes key={paillettes} couleurs={[cm, co, config.couleurViolet, config.couleurCyan, tp]} />}
      <div style={{ position: 'absolute', inset: 0, backgroundImage: fondImage(config.photoHero), backgroundSize: 'cover', backgroundPosition: 'center 30%', filter: 'brightness(0.18)' }} />
      <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(circle 380px at ${spot.x}% ${spot.y}%, rgba(255,255,255,.11) 0%, transparent 70%)`, animation: 'vdn-spot 4s ease-in-out infinite', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(90deg, ${config.couleurFond}ee 0%, ${config.couleurFond}99 35%, transparent 52%)`, pointerEvents: 'none' }} />
      <div style={{ flex: 1, position: 'relative', zIndex: 3, display: 'flex', alignItems: 'center' }}>
        <div style={{ maxWidth: 1320, margin: '0 auto', padding: mobile ? '48px 20px' : '60px 48px', width: '100%', display: 'grid', gridTemplateColumns: mobile ? 'minmax(0,1fr)' : 'repeat(2,minmax(0,1fr))', gap: mobile ? 24 : 60, alignItems: 'center' }}>
          <div style={{ minWidth: 0 }}>
            <p style={{ fontFamily: SCRIPT, fontSize: 20, color: co, marginBottom: 14, animation: 'vdn-monte .7s ease both' }}>{config.heroSurtitre.split('{nom}').join(config.nomEcole)}</p>
            <h1 style={{ ...grand, fontWeight: 700, color: tp, letterSpacing: '-.01em', marginBottom: 6, animation: 'vdn-monte .8s .1s ease both' }}>{config.tagline}</h1>
            <p style={{ ...grand, fontStyle: 'italic', fontWeight: 300, marginBottom: 28, paddingBottom: '0.08em', animation: 'vdn-monte .8s .15s ease both', background: `linear-gradient(135deg,${cm},${co},${config.couleurViolet})`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{config.sousTagline}</p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 22, animation: 'vdn-monte .8s .2s ease both' }}>
              <div style={{ height: 1, width: 60, flexShrink: 0, background: `linear-gradient(90deg,${cm},transparent)` }} />
              <p style={{ fontFamily: SCRIPT, fontSize: 16, color: voile(tp, '73'), fontStyle: 'italic' }}>{config.citation}</p>
            </div>
            <p style={{ fontFamily: TEXTE, fontSize: 15, color: voile(tp, '99'), lineHeight: 1.9, maxWidth: 480, marginBottom: 44, animation: 'vdn-monte .8s .3s ease both' }}>{config.descriptionHero}</p>
            <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', animation: 'vdn-monte .8s .4s ease both' }}>
              {config.stylesDanse.length > 0 && <button type="button" className="vdn-btn" onClick={() => aller('styles-page')}>{config.boutonStylesTexte}</button>}
              {config.boutonPaillettesTexte && <button type="button" className="vdn-contour" onClick={lancer}>{config.boutonPaillettesTexte}</button>}
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 28, animation: 'vdn-monte .8s .5s ease both' }}>
              {config.stylesDanse.map((s, i) => <span key={i} style={{ fontFamily: TEXTE, fontSize: 11, padding: '4px 12px', borderRadius: 20, background: `${s.couleurAccent}20`, border: `1px solid ${s.couleurAccent}50`, color: s.couleurAccent, fontWeight: 600 }}>{nomStyle(s)}</span>)}
            </div>
          </div>
          {!mobile && (
            <div data-ondes-droite style={{ minWidth: 0 }}>
              <Ondes c1={cm} c2={co} c3={voile(tp, '66')} />
            </div>
          )}
        </div>
      </div>
      <div style={{ position: 'relative' }}><Ondes c1={`${cm}50`} c2={`${co}40`} c3={voile(tp, '66')} /></div>
    </section>
  );
}

// ─── STATS ────────────────────────────────────────────────────────────────────

function SectionStats({ config, mobile }: Ctx) {
  const rv = useReveal();
  const n = config.stats.length;
  if (!n) return null;
  const col = Math.min(n, mobile ? 2 : 4);
  return (
    <section style={{ background: config.couleurFondAlt }}>
      <div ref={rv.ref} className={`vdn-rv${rv.vis ? ' vis' : ''}`} style={{ maxWidth: 1320, margin: '0 auto', display: 'grid', gridTemplateColumns: `repeat(${col},minmax(0,1fr))` }}>
        {config.stats.map((s, i) => {
          const c = [config.couleurMagenta, config.couleurOr, config.couleurViolet, config.couleurCyan][i % 4];
          return (
            <div key={i} style={{ padding: mobile ? '40px 12px' : '48px 24px', textAlign: 'center', borderRight: (i + 1) % col ? `1px solid ${voile(config.couleurTexte, '0f')}` : 'none', position: 'relative', overflow: 'hidden' }}>
              <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(ellipse at center,${c}08,transparent)` }} />
              <div style={{ position: 'relative' }}>
                <div style={{ fontSize: 36, marginBottom: 12, animation: `vdn-flotte 3s ${i * 0.5}s ease-in-out infinite` }}>{s.icone}</div>
                <p style={{ fontFamily: TITRE, fontSize: 'clamp(40px,5vw,64px)', fontWeight: 700, color: c, lineHeight: 1, marginBottom: 8, textShadow: `0 0 30px ${c}60` }}>{s.valeur}</p>
                <p style={{ fontFamily: TEXTE, fontSize: 11, color: voile(config.couleurTexte, '73'), letterSpacing: '0.12em', textTransform: 'uppercase', fontWeight: 600 }}>{s.label}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

// ─── STYLES DE DANSE ──────────────────────────────────────────────────────────

function SectionStyles({ config, mobile, tablette, aller }: Ctx & { aller: Aller }) {
  const rv = useReveal();
  const [actif, setActif] = useState(0);
  const styles = config.stylesDanse;
  const s = styles[actif] || styles[0];
  const petit = mobile || tablette;
  const t = config.couleurTexte, tp = config.couleurTextePhoto;
  const bord = mobile ? '0 20px' : '0 48px';
  if (!s) return null;
  return (
    <section style={{ background: config.couleurFond, padding: mobile ? '60px 0' : '100px 0' }}>
      <div ref={rv.ref} className={`vdn-rv${rv.vis ? ' vis' : ''}`}>
        <div style={{ maxWidth: 1320, margin: '0 auto 36px', padding: bord }}>
          <Surtitre texte={config.stylesSurtitre} couleur={config.couleurMagenta} bas={12} />
          <GrandTitre debut={config.stylesTitre} accent={config.stylesTitreAccent} couleur={config.couleurMagenta} texte={t} />
        </div>
        <div style={{ display: 'flex', flexDirection: petit ? 'column' : 'row', overflowX: petit ? 'visible' : 'auto', padding: bord, marginBottom: 48, scrollbarWidth: 'thin' }}>
          {styles.map((st, i) => (
            <button key={i} type="button" aria-pressed={styles[actif] === st} onClick={() => setActif(i)} style={{ flexShrink: 0, padding: '14px 24px', cursor: 'pointer', fontFamily: TEXTE, fontSize: 12, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', background: s === st ? st.couleurAccent : 'transparent', color: s === st ? config.couleurTexteBouton : voile(t, '80'), border: 'none', borderBottom: `3px solid ${s === st ? st.couleurAccent : 'transparent'}`, transition: 'all .3s' }}>
              {nomStyle(st)}
            </button>
          ))}
        </div>
        <div key={actif} style={{ maxWidth: 1320, margin: '0 auto', padding: bord, display: 'grid', gridTemplateColumns: mobile ? 'minmax(0,1fr)' : 'repeat(2,minmax(0,1fr))', gap: mobile ? 24 : 60, alignItems: 'center', animation: 'vdn-monte .5s ease both' }}>
          <div style={{ position: 'relative', overflow: 'hidden', height: mobile ? 340 : 440, background: `${s.couleurAccent}20` }}>
            {s.photo && <img src={s.photo} alt={s.nom} style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(.65)', display: 'block' }} />}
            <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(135deg,${s.couleurAccent}30,transparent)` }} />
            <div style={{ position: 'absolute', top: 24, left: 24, fontSize: 56 }}>{s.emoji}</div>
            <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '40px 28px 24px', background: `linear-gradient(to top,${config.couleurFond},transparent)` }}>
              <p style={{ fontFamily: TITRE, fontSize: 32, fontWeight: 700, color: tp }}>{s.nom}</p>
            </div>
          </div>
          <div style={{ minWidth: 0 }}>
            <p style={{ fontFamily: TITRE, fontSize: 20, color: voile(t, 'bf'), lineHeight: 1.8, marginBottom: 32 }}>{s.description}</p>
            {s.niveaux.length > 0 && <p style={{ fontFamily: TEXTE, fontSize: 10, fontWeight: 700, color: voile(t, '4d'), letterSpacing: '0.2em', textTransform: 'uppercase', marginBottom: 14 }}>{config.niveauxLabel}</p>}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 36 }}>
              {s.niveaux.map((n, j) => <div key={j} style={{ fontFamily: TEXTE, fontSize: 12, padding: '8px 18px', background: voile(t, '0f'), border: `1px solid ${voile(t, '1f')}`, color: voile(t, 'cc'), borderRadius: 4, fontWeight: 600 }}>{n}</div>)}
            </div>
            <button type="button" className="vdn-btn" onClick={() => aller('contact-page', { type: 'style', valeur: nomStyle(s) })} style={{ background: s.couleurAccent, boxShadow: `0 6px 30px ${s.couleurAccent}50` }}>
              {config.inscrireStyleTexte} {s.nom}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── À PROPOS ─────────────────────────────────────────────────────────────────

function SectionAPropos({ config, mobile, visiter }: Ctx & { visiter: () => void }) {
  const g = useReveal(); const d = useReveal();
  const cm = config.couleurMagenta, co = config.couleurOr, t = config.couleurTexte;
  const photo = (url: string, bord: string, style: React.CSSProperties) => (
    <div style={{ overflow: 'hidden', border: `2px solid ${bord}40`, minWidth: 0, ...style }}>
      {url && <img className="vdn-zoom" src={url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />}
    </div>
  );
  return (
    <section style={{ background: config.couleurFond, ...marge(mobile), position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 5, background: `linear-gradient(180deg,${cm},${co},${config.couleurViolet})` }} />
      <div style={{ maxWidth: 1320, margin: '0 auto', display: 'grid', gridTemplateColumns: mobile ? 'minmax(0,1fr)' : 'repeat(2,minmax(0,1fr))', gap: mobile ? 32 : 80, alignItems: 'center' }}>
        <div ref={g.ref} className={`vdn-rvl${g.vis ? ' vis' : ''}`} style={{ position: 'relative', minWidth: 0 }}>
          <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0,1fr)' : 'repeat(2,minmax(0,1fr))', gap: 10 }}>
            {photo(config.photoAPropos1, cm, { gridColumn: '1 / -1', height: 300 })}
            {photo(config.photoAPropos2, co, { height: 220 })}
            <div style={{ minHeight: 220, background: `linear-gradient(135deg,${cm}30,${config.couleurViolet}30)`, border: `2px solid ${cm}30`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{ textAlign: 'center', padding: 16 }}>
                <p style={{ fontFamily: SCRIPT, fontSize: 20, color: co, lineHeight: 1.5, marginBottom: 8 }}>"{config.citation}"</p>
                <p style={{ fontFamily: TEXTE, fontSize: 11, color: voile(t, '66'), letterSpacing: '0.1em', textTransform: 'uppercase' }}>— {config.auteurCitation}</p>
              </div>
            </div>
          </div>
          {config.fondee && (
            <div style={{ position: 'absolute', top: -16, right: mobile ? -8 : -16, width: 84, height: 84, borderRadius: '50%', background: `linear-gradient(135deg,${cm},${config.couleurViolet})`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', boxShadow: `0 8px 32px ${cm}50` }}>
              <p style={{ fontFamily: TITRE, fontSize: 26, fontWeight: 700, color: config.couleurTexteBouton, lineHeight: 1 }}>{config.fondee}</p>
              <p style={{ fontFamily: TEXTE, fontSize: 8, color: voile(config.couleurTexteBouton, 'b3'), textTransform: 'uppercase', letterSpacing: '0.1em' }}>{config.fondeeLabel}</p>
            </div>
          )}
        </div>
        <div ref={d.ref} className={`vdn-rvr${d.vis ? ' vis' : ''}`} style={{ minWidth: 0 }}>
          <Surtitre texte={config.aproposSurtitre} couleur={cm} />
          <h2 style={{ fontFamily: TITRE, fontSize: 'clamp(30px,4vw,54px)', fontWeight: 600, color: t, lineHeight: 1.15, marginBottom: 24 }}>{config.aproposTitre}<br /><em style={{ fontStyle: 'italic', color: cm }}>{config.aproposTitreAccent}</em></h2>
          <p style={{ fontFamily: TEXTE, fontSize: 14, color: voile(t, '8c'), lineHeight: 1.9, marginBottom: 28, whiteSpace: 'pre-line' }}>{config.descriptionAPropos}</p>
          {config.atouts.map((a, i) => (
            <div key={i} style={{ display: 'flex', gap: 14, marginBottom: 16, alignItems: 'flex-start' }}>
              <span style={{ fontSize: 20, flexShrink: 0 }}>{a.icone}</span>
              <div>
                <p style={{ fontFamily: TEXTE, fontSize: 14, fontWeight: 700, color: t, marginBottom: 2 }}>{a.titre}</p>
                <p style={{ fontFamily: TEXTE, fontSize: 12, color: voile(t, '66') }}>{a.description}</p>
              </div>
            </div>
          ))}
          {config.boutonVisiterTexte && <button type="button" className="vdn-btn" onClick={visiter} style={{ marginTop: 16 }}>{config.boutonVisiterTexte}</button>}
        </div>
      </div>
    </section>
  );
}

// ─── PROFESSEURS ──────────────────────────────────────────────────────────────

function SectionProfesseurs({ config, mobile, tablette }: Ctx) {
  const rv = useReveal();
  const profs = config.professeurs;
  const [actif, setActif] = useState<number | null>(null);
  const t = config.couleurTexte, tp = config.couleurTextePhoto;
  if (!profs.length) return null;
  const colonnes = mobile ? 1 : Math.min(profs.length, tablette ? 2 : 4);
  return (
    <section style={{ background: config.couleurFondAlt, ...marge(mobile) }}>
      <div ref={rv.ref} className={`vdn-rv${rv.vis ? ' vis' : ''}`} style={{ maxWidth: 1320, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 52 }}>
          <Surtitre texte={config.profsSurtitre} couleur={config.couleurMagenta} />
          <GrandTitre debut={config.profsTitre} accent={config.profsTitreAccent} couleur={config.couleurMagenta} texte={t} />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${colonnes},minmax(0,1fr))`, gap: 20, alignItems: 'start' }}>
          {profs.map((p, i) => {
            const col = cycle(config)[i % 4];
            const ouvert = actif === i;
            const court = p.bio.length > 100 ? `${p.bio.slice(0, 100)}...` : p.bio;
            return (
              <div key={i} role="button" tabIndex={0} aria-expanded={ouvert} onClick={() => setActif(ouvert ? null : i)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setActif(ouvert ? null : i); } }} style={{ cursor: 'pointer', overflow: 'hidden', border: `2px solid ${ouvert ? col : voile(t, '14')}`, transition: 'all .4s', transform: ouvert ? 'translateY(-6px)' : 'none', boxShadow: ouvert ? `0 20px 60px ${col}30` : 'none', minWidth: 0 }}>
                <div style={{ height: 280, overflow: 'hidden', position: 'relative' }}>
                  {p.photo && <img className="vdn-zoom" src={p.photo} alt={p.nom} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', filter: 'brightness(.75)' }} />}
                  <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(to top,${config.couleurFond}f2,transparent 50%)`, pointerEvents: 'none' }} />
                  <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: 16 }}>
                    <p style={{ fontFamily: TITRE, fontSize: 18, fontWeight: 600, color: tp, marginBottom: 4 }}>{p.nom}</p>
                    <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                      {p.specialites.slice(0, 2).map((sp, j) => <span key={j} style={{ fontFamily: TEXTE, fontSize: 9, padding: '2px 8px', background: `${col}30`, border: `1px solid ${col}50`, color: col, borderRadius: 10, fontWeight: 700 }}>{sp}</span>)}
                    </div>
                  </div>
                  <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 3, background: col }} />
                </div>
                <div style={{ padding: '16px 18px', background: voile(t, '08') }}>
                  <p style={{ fontFamily: TEXTE, fontSize: 11, fontWeight: 700, color: col, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8 }}>{p.titre}</p>
                  <p style={{ fontFamily: TEXTE, fontSize: 12, color: voile(t, '73'), lineHeight: 1.6 }}>{ouvert ? p.bio : court}</p>
                  {ouvert && (
                    <div style={{ animation: 'vdn-monte .45s ease both' }}>
                      {p.citation && (
                        <blockquote style={{ borderLeft: `3px solid ${col}`, paddingLeft: 14, margin: '14px 0' }}>
                          <p style={{ fontFamily: SCRIPT, fontSize: 16, color: col, lineHeight: 1.4 }}>"{p.citation}"</p>
                        </blockquote>
                      )}
                      {p.palmares.map((x, j) => <p key={j} style={{ fontFamily: TEXTE, fontSize: 11, color: voile(t, '66'), marginBottom: 5, paddingLeft: 8, borderLeft: `2px solid ${col}30` }}>🏆 {x}</p>)}
                    </div>
                  )}
                  <p style={{ marginTop: 10, color: col, fontSize: 11, fontFamily: TEXTE, fontWeight: 700 }}>{ouvert ? config.masquerTexte : `${p.annees} ${config.anneesTexte}`}</p>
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
  const t = config.couleurTexte;
  if (!config.evenements.length) return null;
  return (
    <section style={{ background: config.couleurFond, ...marge(mobile) }}>
      <div ref={rv.ref} className={`vdn-rv${rv.vis ? ' vis' : ''}`} style={{ maxWidth: 1320, margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 20, marginBottom: 48 }}>
          <div>
            <Surtitre texte={config.evSurtitre} couleur={config.couleurOr} bas={12} />
            <GrandTitre debut={config.evTitre} accent={config.evTitreAccent} couleur={config.couleurOr} texte={t} />
          </div>
          <button type="button" className="vdn-btn" onClick={() => aller('contact-page')}>{config.evBoutonTexte}</button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(min(290px,100%),1fr))', gap: 24 }}>
          {config.evenements.map((ev, i) => {
            const col = cycle(config)[i % 4];
            const [jour, ...reste] = ev.date.split(' ');
            return (
              <div key={i} className="vdn-carte-ev" style={{ border: `2px solid ${col}30`, ['--col' as any]: col }}>
                <div style={{ height: 180, overflow: 'hidden', position: 'relative', background: `${col}20` }}>
                  {ev.photo && <img className="vdn-zoom" src={ev.photo} alt={ev.titre} style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(.55)', display: 'block' }} />}
                  {ev.date && (
                    <div style={{ position: 'absolute', top: 16, left: 16, background: col, padding: '8px 16px', textAlign: 'center' }}>
                      <p style={{ fontFamily: TITRE, fontSize: 26, fontWeight: 700, color: config.couleurTexteBouton, lineHeight: 1 }}>{jour}</p>
                      <p style={{ fontFamily: TEXTE, fontSize: 9, color: voile(config.couleurTexteBouton, 'd9'), fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em' }}>{reste.join(' ')}</p>
                    </div>
                  )}
                  {ev.type && (
                    <div style={{ position: 'absolute', top: 16, right: 16, background: 'rgba(0,0,0,.7)', border: `1px solid ${col}50`, padding: '4px 12px' }}>
                      <span style={{ fontFamily: TEXTE, fontSize: 9, color: col, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em' }}>{ev.type}</span>
                    </div>
                  )}
                </div>
                <div style={{ padding: '18px 20px', background: voile(t, '08') }}>
                  <h3 style={{ fontFamily: TITRE, fontSize: 20, fontWeight: 600, color: t, marginBottom: 8 }}>{ev.titre}</h3>
                  <p style={{ fontFamily: TEXTE, fontSize: 12, color: voile(t, '73'), lineHeight: 1.7, marginBottom: 16 }}>{ev.description}</p>
                  <button type="button" className="vdn-evbtn" onClick={() => aller('contact-page', { type: 'evenement', valeur: ev.titre })}>{config.evReserverTexte}</button>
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

function SectionAvis({ config, mobile }: Ctx) {
  const rv = useReveal();
  const avis = config.avis;
  const [choisi, setActif] = useState(0);
  const actif = avis.length ? choisi % avis.length : 0;
  const t = config.couleurTexte;
  useEffect(() => {
    if (avis.length < 2) return;
    const id = setInterval(() => setActif(a => (a + 1) % avis.length), 5000);
    return () => clearInterval(id);
  }, [avis.length]);
  if (!avis.length) return null;
  const a = avis[actif];
  const col = cycle(config)[actif % 4];
  return (
    <section style={{ background: config.couleurFondAlt, ...marge(mobile), position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: 0, backgroundImage: fondImage(config.photoBanner), backgroundSize: 'cover', backgroundPosition: 'center', opacity: 0.05 }} />
      <div ref={rv.ref} className={`vdn-rv${rv.vis ? ' vis' : ''}`} style={{ maxWidth: 1320, margin: '0 auto', position: 'relative' }}>
        <div style={{ textAlign: 'center', marginBottom: 52 }}>
          <Surtitre texte={config.avisSurtitre} couleur={config.couleurMagenta} />
          <GrandTitre debut={config.avisTitre} accent={config.avisTitreAccent} couleur={config.couleurMagenta} texte={t} />
        </div>
        <div style={{ maxWidth: 800, margin: '0 auto' }}>
          <div key={actif} style={{ background: voile(t, '0a'), border: `2px solid ${col}25`, padding: mobile ? '28px 22px' : '40px 48px', animation: 'vdn-monte .5s ease' }}>
            <p style={{ fontFamily: TITRE, fontStyle: 'italic', fontSize: mobile ? 18 : 20, color: voile(t, 'cc'), lineHeight: 1.8, marginBottom: 28 }}>"{a.texte}"</p>
            <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 14 }}>
              {a.photo && <img src={a.photo} alt={a.auteur} style={{ width: 52, height: 52, borderRadius: '50%', objectFit: 'cover', border: `2px solid ${col}` }} />}
              <div>
                <p style={{ fontFamily: TEXTE, fontSize: 15, fontWeight: 700, color: t }}>{a.auteur}</p>
                <p style={{ fontFamily: TEXTE, fontSize: 11, color: col }}>{[a.style, a.depuis].filter(Boolean).join(' · ')}</p>
              </div>
              <div aria-label={`${a.note} sur 5`} style={{ marginLeft: 'auto', display: 'flex', gap: 3 }}>
                {Array.from({ length: a.note }, (_, j) => <span key={j} style={{ color: config.couleurOr, fontSize: 16 }}>★</span>)}
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: 10, marginTop: 24 }}>
            {avis.map((_, i) => <button key={i} type="button" aria-label={`Avis ${i + 1}`} onClick={() => setActif(i)} style={{ width: i === actif ? 32 : 10, height: 10, borderRadius: 5, border: 'none', cursor: 'pointer', background: i === actif ? cycle(config)[i % 4] : voile(t, '33'), transition: 'all .3s' }} />)}
          </div>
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
    <section style={{ background: config.couleurFondAlt, ...marge(mobile) }}>
      <div ref={rv.ref} className={`vdn-rv${rv.vis ? ' vis' : ''}`} style={{ maxWidth: 860, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 52 }}>
          <Surtitre texte={config.faqSurtitre} couleur={config.couleurMagenta} />
          <GrandTitre debut={config.faqTitre} accent={config.faqTitreAccent} couleur={config.couleurMagenta} texte={t} />
        </div>
        {config.faq.map((f, i) => (
          <div key={i}>
            <button type="button" className="vdn-faq" aria-expanded={ouvert === i} onClick={() => setOuvert(ouvert === i ? null : i)}>
              <span>{config.faqPuce} {f.question}</span>
              <span aria-hidden="true" style={{ color: config.couleurMagenta, fontSize: 24, flexShrink: 0, transition: 'transform .3s', transform: ouvert === i ? 'rotate(45deg)' : 'none' }}>+</span>
            </button>
            <div style={{ overflow: 'hidden', maxHeight: ouvert === i ? 600 : 0, visibility: ouvert === i ? 'visible' : 'hidden', transition: 'max-height .45s ease, visibility .45s' }}>
              <p style={{ fontFamily: TEXTE, fontSize: 14, color: voile(t, '80'), lineHeight: 1.9, padding: '12px 0 28px 20px', borderLeft: `3px solid ${config.couleurMagenta}40` }}>{f.reponse}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

// ─── CONTACT → messagerie du gestionnaire ─────────────────────────────────────

function Reseaux({ config, taille, police }: { config: ConfigEcoleDanse; taille: number; police: number }) {
  // vide = masqué, « # » = icône sans lien
  const liste = ([['instagram', '📸'], ['facebook', '📘'], ['youtube', '📺'], ['tiktok', '🎵']] as const)
    .map(([cle, icone]) => ({ cle, icone, valeur: (config.reseaux?.[cle] || '').trim() }))
    .filter(x => x.valeur === '#' || lienWeb(x.valeur));
  const style: React.CSSProperties = { width: taille, height: taille, fontSize: police };
  return (
    <div style={{ display: 'flex', gap: 10 }}>
      {liste.map(x => (x.valeur === '#'
        ? <span key={x.cle} className="vdn-social" title={x.cle} style={style}>{x.icone}</span>
        : <a key={x.cle} className="vdn-social" aria-label={x.cle} href={lienWeb(x.valeur)} target="_blank" rel="noopener noreferrer" style={style}>{x.icone}</a>))}
    </div>
  );
}

function SectionContact({ config, mobile, vendeurId, choix }: Ctx & { vendeurId: number; choix: Choix }) {
  const rv = useReveal();
  const cm = config.couleurMagenta, co = config.couleurOr, t = config.couleurTexte;
  const evenement = choix?.type === 'evenement';
  const options = evenement ? config.evenements.map(e => e.titre).filter(Boolean) : config.stylesDanse.map(nomStyle).filter(Boolean);
  const champs: ChampFormulaire[] = [
    { id: 'prenom', type: 'text', label: config.champPrenom, placeholder: config.champPrenom, requis: true },
    { id: 'nom', type: 'text', label: config.champNom, placeholder: config.champNom, requis: true },
    { id: 'email', type: 'email', label: config.champEmail, placeholder: 'votre@email.ca', requis: true, largeurPleine: true },
    ...(options.length ? [{ id: 'interet', type: 'select' as const, label: evenement ? config.champEvenement : config.champStyle, options, defaut: choix?.valeur }] : []),
    { id: 'age', type: 'text', label: config.champAge, placeholder: config.champAgeExemple },
    { id: 'precisions', type: 'textarea', label: config.champMessage, placeholder: config.champMessageExemple, largeurPleine: true },
  ];
  const infos = [
    { i: '📍', l: config.adresseLabel, v: [config.adresse, config.ville].filter(Boolean).join(', '), href: '' },
    { i: '📞', l: config.telephoneLabel, v: config.telephone, href: `tel:${config.telephone.replace(/[^0-9+]/g, '')}` },
    { i: '✉️', l: config.courrielLabel, v: config.email, href: `mailto:${config.email}` },
  ].filter(x => x.v);
  const horaires = config.horairesStudio.filter(Boolean);
  const carte = urlCarte(config);
  return (
    <section id="vdn-contact" style={{ background: config.couleurFond, ...marge(mobile) }}>
      <div ref={rv.ref} className={`vdn-rv${rv.vis ? ' vis' : ''}`} style={{ maxWidth: 1320, margin: '0 auto', display: 'grid', gridTemplateColumns: mobile ? 'minmax(0,1fr)' : 'minmax(0,1fr) minmax(0,1.4fr)', gap: mobile ? 32 : 'clamp(32px,6vw,80px)', alignItems: 'start' }}>
        <div style={{ minWidth: 0 }}>
          <Surtitre texte={config.contactSurtitre} couleur={cm} bas={12} />
          <h2 style={{ fontFamily: TITRE, fontSize: 'clamp(30px,4vw,52px)', fontWeight: 600, color: t, lineHeight: 1.15, marginBottom: 32 }}>{config.contactTitre}<br /><em style={{ fontStyle: 'italic', color: cm }}>{config.contactTitreAccent}</em></h2>
          {infos.map((x, i) => (
            <div key={i} style={{ display: 'flex', gap: 14, marginBottom: 18 }}>
              <div style={{ width: 42, height: 42, background: `${[cm, co, config.couleurCyan][i % 3]}20`, border: `1px solid ${[cm, co, config.couleurCyan][i % 3]}40`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, flexShrink: 0, borderRadius: '50%' }}>{x.i}</div>
              <div style={{ minWidth: 0 }}>
                <p style={{ fontFamily: TEXTE, fontSize: 9, fontWeight: 700, color: voile(t, '4d'), letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 3 }}>{x.l}</p>
                {x.href
                  ? <a href={x.href} style={{ fontFamily: TEXTE, fontSize: 13, color: voile(t, '99'), textDecoration: 'none', overflowWrap: 'anywhere' }}>{x.v}</a>
                  : <p style={{ fontFamily: TEXTE, fontSize: 13, color: voile(t, '99') }}>{x.v}</p>}
              </div>
            </div>
          ))}
          {horaires.length > 0 && (
            <div style={{ background: voile(t, '0a'), border: `1px solid ${cm}20`, padding: '18px 20px', marginBottom: 20 }}>
              <p style={{ fontFamily: TEXTE, fontSize: 9, fontWeight: 700, color: cm, letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 10 }}>{config.horairesLabel}</p>
              {horaires.map((h, i) => <p key={i} style={{ fontFamily: TEXTE, fontSize: 13, color: voile(t, '66'), marginBottom: 5 }}>{h}</p>)}
            </div>
          )}
          <Reseaux config={config} taille={40} police={16} />
          {carte && (
            <div style={{ height: 200, overflow: 'hidden', marginTop: 20, border: `2px solid ${cm}20`, borderRadius: 4 }}>
              <iframe src={carte} width="100%" height="100%" style={{ border: 0, display: 'block' }} allowFullScreen loading="lazy" title="Localisation" />
            </div>
          )}
        </div>
        <div style={{ minWidth: 0 }}>
          <AddonContactVitrine
            key={choix ? `${choix.type}|${choix.valeur}` : 'contact'}
            isMobile={mobile}
            theme={{ primary: cm, primaryText: config.couleurTexteBouton, secondary: co, bg: voile(t, '0a'), text: t, textDim: voile(t, '66'), border: `${cm}30`, fontTitre: TITRE, fontTexte: TEXTE }}
            data={{
              titre: config.formulaireTitre,
              champs,
              boutonTexte: config.formulaireBouton,
              messageSuccesTitre: config.succesTitre,
              messageSuccesTexte: config.succesTexte,
              messageSuccesEmoji: '💃',
              endpoint: '/api/vitrines-contact',
              vendeurId,
              templateId: 'cours-danse',
              composerMessage: f => ({
                sujet: (f.interet || 'Message du site').slice(0, 200),
                message: [f.interet && `Intérêt : ${f.interet}.`, f.precisions || 'Demande envoyée depuis le site.'].filter(Boolean).join('\n'),
              }),
            }}
          />
        </div>
      </div>
    </section>
  );
}

// ─── PIED DE PAGE ─────────────────────────────────────────────────────────────

function Pied({ config, mobile, aller, liens, vendeurId }: Ctx & { aller: Aller; liens: [string, string][]; vendeurId: number }) {
  const cm = config.couleurMagenta, co = config.couleurOr, t = config.couleurTexte;
  const cacherBadge = useCacherBadge(vendeurId);
  const bord = mobile ? 20 : 48;
  const titre = (texte: string, couleur: string) => <p style={{ fontFamily: TEXTE, fontSize: 9, fontWeight: 700, color: couleur, letterSpacing: '0.2em', textTransform: 'uppercase', marginBottom: 16 }}>{texte}</p>;
  return (
    <footer style={{ background: config.couleurFondSombre, padding: `48px ${bord}px 0` }}>
      <div style={{ height: 3, background: `linear-gradient(90deg,${cm},${config.couleurViolet},${config.couleurCyan},${co})`, margin: `-48px -${bord}px 48px` }} />
      {!!vendeurId && (
        <div style={{ maxWidth: 1320, margin: '0 auto', paddingBottom: 32 }}>
          <BoutiqueInfolettre gestionnaireId={vendeurId} couleur={cm}
            theme={{ titre: t, doux: voile(t, '99'), bord: 'transparent', champFond: config.couleurFond, champBord: voile(t, '40'), champTexte: t, boutonTexte: config.couleurTexteBouton }} />
        </div>
      )}
      <div style={{ maxWidth: 1320, margin: '0 auto', display: 'grid', gridTemplateColumns: mobile ? 'minmax(0,1fr)' : 'minmax(0,2fr) repeat(3,minmax(0,1fr))', gap: mobile ? 24 : 'clamp(20px,3vw,48px)', paddingBottom: 48 }}>
        <div>
          <p style={{ fontFamily: TITRE, fontStyle: 'italic', fontSize: 10, color: cm, letterSpacing: '0.3em', marginBottom: 4 }}>{config.surNom}</p>
          <p style={{ fontFamily: TITRE, fontSize: 24, fontWeight: 600, color: t, marginBottom: 12 }}>{config.nomEcole}</p>
          <p style={{ fontFamily: SCRIPT, fontSize: 18, color: co, marginBottom: 18 }}>"{config.citation}"</p>
          <Reseaux config={config} taille={36} police={15} />
        </div>
        <div>
          {titre(config.piedNavigation, cm)}
          {liens.map(([id, nom]) => <button key={id} type="button" className="vdn-pied" onClick={() => aller(id)}>{nom}</button>)}
        </div>
        <div>
          {config.stylesDanse.length > 0 && titre(config.piedStyles, co)}
          {config.stylesDanse.slice(0, 5).map((s, i) => <button key={i} type="button" className="vdn-pied" onClick={() => aller('styles-page')}>{nomStyle(s)}</button>)}
        </div>
        <div style={{ minWidth: 0 }}>
          {titre(config.piedContact, config.couleurCyan)}
          {[config.email, config.telephone, config.ville].filter(Boolean).map((v, i) => <p key={i} style={{ fontFamily: TEXTE, fontSize: 12, color: voile(t, '59'), marginBottom: 7, overflowWrap: 'anywhere' }}>{v}</p>)}
        </div>
      </div>
      <div style={{ borderTop: `1px solid ${voile(t, '0d')}`, padding: '20px 0', maxWidth: 1320, margin: '0 auto', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
        <p style={{ fontFamily: SCRIPT, fontSize: 14, color: voile(t, '33') }}>{config.piedSlogan}</p>
        <p style={{ fontFamily: TEXTE, fontSize: 11, color: voile(t, '33') }}>© {new Date().getFullYear()} {config.nomEcole}</p>
      </div>
      {!cacherBadge && (
        <div style={{ borderTop: `1px solid ${voile(t, '0d')}`, padding: '12px 0', textAlign: 'center' }}>
          <a href="https://e-vendstudio.ca" target="_blank" rel="noopener noreferrer" style={{ fontFamily: TEXTE, fontSize: 10, color: voile(t, '40'), textDecoration: 'none' }}>Propulsé par e-Vend Studio</a>
        </div>
      )}
    </footer>
  );
}

// ─── COMPOSANT PRINCIPAL ──────────────────────────────────────────────────────

export interface TemplateEcoleDanseProps {
  config?: any;
  vendeurId?: number | string;
  isPreview?: boolean;
  siteId?: number | string;
  reservationActive?: boolean;
  abonnementActive?: boolean;
  pubActive?: boolean;
}

export default function TemplateEcoleDanse({ config: configProp, vendeurId, isPreview, siteId, reservationActive, abonnementActive, pubActive }: TemplateEcoleDanseProps) {
  const config = completerDanse(configProp);
  const vid = Number(vendeurId || 0);
  const cm = config.couleurMagenta, t = config.couleurTexte;
  const [page, setPage] = useState('accueil');
  const [choix, setChoix] = useState<Choix>(null);
  const [menu, setMenu] = useState(false);
  const [defile, setDefile] = useState(false);
  const [rideauFini, setRideauFini] = useState(!!isPreview);
  const { racine, largeur } = useLargeur();
  const mobile = largeur < 768;
  const tablette = !mobile && largeur < 1100;
  const compact = largeur < 1100; // les liens + le bouton ne tiennent pas en dessous
  const avecResa = !!reservationActive && !!siteId;
  const avecAbo = !!abonnementActive && !!siteId;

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
  // « Visiter le studio » : la section contact (adresse et carte)
  const visiter = () => {
    const ici = racine.current?.querySelector('#vdn-contact');
    if (ici) ici.scrollIntoView({ behavior: 'smooth' });
    else aller('contact-page');
  };

  const liens: [string, string][] = [
    ['accueil', config.navAccueil],
    ...(config.stylesDanse.length ? [['styles-page', config.navStyles] as [string, string]] : []),
    ...(avecResa ? [['horaires-page', config.navHoraires] as [string, string]] : []),
    ...(config.professeurs.length ? [['professeurs-page', config.navProfesseurs] as [string, string]] : []),
    ['contact-page', config.navContact],
  ];

  const ctx: Ctx = { config, mobile, tablette, largeur };
  const fonce = config.couleurFond;
  const themeResa = { primary: cm, accentSecondaire: config.couleurOr, bg: config.couleurFondAlt, cardBg: voile(t, '08'), border: voile(t, '14'), text: t, textDim: voile(t, '80'), fontTitre: TITRE, fontTexte: TEXTE };

  const horaires = avecResa && (
    <AddonReservationEcole theme={themeResa} data={{
      siteId, reservationActive: true,
      titreLabel: config.planningSurtitre, titre: config.planningTitre, titreAccent: config.planningTitreAccent,
      labelBoutonHeader: config.planningBouton,
      onClicBoutonHeader: () => aller('contact-page'),
      couleurParStyle: (style: string) => config.stylesDanse.find(s => {
        const a = (style || '').toLowerCase();
        return !!a && ((s.nom || '').toLowerCase().includes(a) || a.includes(s.id.toLowerCase()));
      })?.couleurAccent,
    }} />
  );

  const pass = avecAbo && (
    <AddonAbonnementEcole
      theme={{ ...themeResa, bg: fonce, cardBg: voile(t, '0a'), border: voile(t, '1a') }}
      data={{ siteId, abonnementActif: true, titreLabel: config.abonnementsSurtitre, titre: config.titreAbonnements, titreAccent: config.titreAbonnementsAccent }} />
  );

  const sections: Record<string, React.ReactNode> = {
    hero: <SectionHero {...ctx} aller={aller} rideauFini={rideauFini} isPreview={isPreview} />,
    stats: <SectionStats {...ctx} />,
    styles: <SectionStyles {...ctx} aller={aller} />,
    horaires,
    apropos: <SectionAPropos {...ctx} visiter={visiter} />,
    professeurs: <SectionProfesseurs {...ctx} />,
    evenements: <SectionEvenements {...ctx} aller={aller} />,
    avis: <SectionAvis {...ctx} />,
    pass,
    sponsors: pubActive && !!vid && (
      <AddonPubSponsor theme={{ ...themeResa, bg: fonce, cardBg: voile(t, '0a'), border: voile(t, '1a') }}
        data={{ siteId: vid, gestionnaireId: vid, pubActive: true, categorieSite: 'cours', titreLabel: config.partenairesTitre }} />
    ),
    faq: <SectionFAQ {...ctx} />,
    contact: <SectionContact {...ctx} vendeurId={vid} choix={null} />,
  };
  const actives = [...config.sections].filter(s => s.actif).sort((a, b) => a.ordre - b.ordre);

  const barres = (
    <span style={{ width: 20, display: 'flex', flexDirection: 'column', gap: 5 }}>
      {[0, 1, 2].map(i => <span key={i} style={{ display: 'block', height: 2, background: t }} />)}
    </span>
  );
  const boutonIcone: React.CSSProperties = { background: 'none', border: 'none', width: 36, height: 36, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', padding: 0, color: t };
  const marque = (
    <button type="button" aria-label="Accueil" onClick={() => aller('accueil')} style={{ cursor: 'pointer', minWidth: 0, flex: '1 1 auto', overflow: 'hidden', background: 'none', border: 'none', textAlign: 'left' }}>
      <span style={{ display: 'block', fontFamily: TITRE, fontStyle: 'italic', fontSize: 10, color: cm, letterSpacing: '0.3em', marginBottom: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{config.surNom}</span>
      <span style={{ display: 'block', fontFamily: TITRE, fontSize: mobile ? 19 : 24, fontWeight: 600, color: t, letterSpacing: '0.06em', lineHeight: 1.1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{config.nomEcole}</span>
    </button>
  );

  return (
    <div ref={racine} className="vdn" style={{ position: 'relative', background: fonce, color: t, fontFamily: TEXTE, overflowX: 'clip', overflowWrap: 'break-word', minHeight: isPreview ? 700 : '100vh' }}>
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;0,700;1,300;1,400;1,600&family=Poppins:wght@300;400;500;600;700;800&family=Dancing+Script:wght@600;700&display=swap" />
      <style>{getStyle(config)}</style>
      {!isPreview && !rideauFini && <Rideau config={config} onFin={() => setRideauFini(true)} />}

      <nav style={{ position: isPreview ? 'absolute' : 'fixed', top: 0, left: 0, right: 0, zIndex: 1000, background: voile(config.couleurNav, defile ? 'f7' : 'e0'), backdropFilter: 'blur(16px)', borderBottom: defile ? `1px solid ${cm}30` : 'none', transition: 'all .4s', padding: mobile ? '0 14px' : '0 48px' }}>
        <div style={{ maxWidth: 1320, margin: '0 auto', height: 68, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
          {marque}
          {compact ? (
            <button type="button" aria-label="Ouvrir le menu" aria-expanded={menu} onClick={() => setMenu(true)} style={boutonIcone}>{barres}</button>
          ) : (
            <>
              <div style={{ display: 'flex', gap: 32 }}>
                {liens.map(([id, nom]) => <button key={id} type="button" className={`vdn-lien${page === id ? ' actif' : ''}`} onClick={() => aller(id)}>{nom}</button>)}
              </div>
              {config.navBouton && <button type="button" className="vdn-btn" onClick={() => aller('contact-page')} style={{ padding: '10px 24px', fontSize: 11, whiteSpace: 'nowrap' }}>{config.navBouton}</button>}
            </>
          )}
        </div>
      </nav>

      {compact && menu && (
        <div role="dialog" aria-label="Menu" style={{ position: isPreview ? 'absolute' : 'fixed', top: 0, left: 0, right: 0, bottom: isPreview ? undefined : 0, height: isPreview ? 700 : undefined, zIndex: 1100, background: fonce, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <div style={{ height: 68, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '0 20px', borderBottom: `1px solid ${cm}20` }}>
            <p style={{ fontFamily: TITRE, fontSize: 19, fontWeight: 600, color: t }}>{config.nomEcole}</p>
            <button type="button" aria-label="Fermer le menu" onClick={() => setMenu(false)} style={{ ...boutonIcone, fontSize: 22 }}>✕</button>
          </div>
          <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', padding: '20px 20px 32px', gap: 4 }}>
            {liens.map(([id, nom]) => (
              <button key={id} type="button" onClick={() => aller(id)} style={{ textAlign: 'left', background: page === id ? `${cm}15` : 'none', border: 'none', borderLeft: page === id ? `3px solid ${cm}` : '3px solid transparent', padding: '16px 14px', fontFamily: TEXTE, fontSize: 16, fontWeight: 600, color: page === id ? cm : t, cursor: 'pointer', borderRadius: '0 8px 8px 0' }}>{nom}</button>
            ))}
            {config.navBouton && <button type="button" className="vdn-btn" onClick={() => aller('contact-page')} style={{ marginTop: 16, padding: 16, fontSize: 13, width: '100%' }}>{config.navBouton}</button>}
          </div>
        </div>
      )}

      <div style={{ paddingTop: 68 }}>
        {page === 'accueil' && actives.map(s => <React.Fragment key={s.id}>{sections[s.id]}</React.Fragment>)}
        {page === 'styles-page' && <SectionStyles {...ctx} aller={aller} />}
        {page === 'horaires-page' && horaires}
        {page === 'professeurs-page' && <SectionProfesseurs {...ctx} />}
        {page === 'contact-page' && <SectionContact {...ctx} vendeurId={vid} choix={choix} />}
        <Pied {...ctx} aller={aller} liens={liens} vendeurId={vid} />
      </div>
    </div>
  );
}