// CHEMIN : src/templates/TemplatePlombier.tsx
// e-Vend Studio — Template « Plombier » (vitrine-plombier) — style « Tuyaux de cuivre et eau vive » (bleu eau, cuivre, blanc, bleu nuit)
// Pour un plombier, une entreprise de plomberie, de chauffe-eau, de drainage ou de rénovation de salles de bain.
// Effets : cadre de tuyaux avec eau qui coule, robinet qui goutte sur le bouton, bulles qui montent, tuyau de défilement qui se remplit,
// maison en coupe où l'eau suit la pièce choisie, manomètre à aiguille pour l'urgence, valve à tourner, cartes qui se remplissent d'eau,
// valves qui tournent aux étapes, curseur avant / après.
// Aucun prix, délai, licence, garantie, conseil technique ni donnée légale n'est écrit dans le template : tout est rédigé par le gestionnaire.
// Le contenu est enregistré dans config.plombier du site.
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

export type PolicePl = 'fredoka' | 'dmserif' | 'poppins';
export type SectionPl = 'services' | 'maison' | 'diagnostic' | 'projets' | 'valve' | 'etapes' | 'equipe' | 'avis' | 'faq' | 'contact';

export interface SectionConfig { id: SectionPl; actif: boolean; ordre: number; label: string; }
export interface ServicePl { emoji: string; titre: string; texte: string; etiquette: string; photo: string; }
export interface PiecePl { nom: string; emoji: string; texte: string; services: string; conseil: string; }
export interface ProblemePl { emoji: string; nom: string; niveau: number; conseil: string; }
export interface ProjetPl { titre: string; categorie: string; texte: string; photo: string; photoAvant: string; }
export interface EtapePl { titre: string; texte: string; }
export interface MembrePl { nom: string; role: string; texte: string; photo: string; }
export interface AvisPl { citation: string; nom: string; detail: string; note: number; }
export interface FaqPl { question: string; reponse: string; }
export interface ChiffrePl { valeur: string; nom: string; }
export interface LienPl { nom: string; url: string; }

export interface ConfigPlombier {
  nom: string;
  surtitre: string;
  titre: string;
  texte: string;
  boutonPrincipal: string;
  boutonSecondaire: string;
  photoAccueil: string;
  urgenceTitre: string;
  urgenceTexte: string;
  bandeau: string;
  chiffres: ChiffrePl[];

  titreServices: string;
  texteServices: string;
  services: ServicePl[];

  titreMaison: string;
  texteMaison: string;
  boutonMaison: string;
  pieces: PiecePl[];

  titreDiag: string;
  texteDiag: string;
  boutonDiag: string;
  niveaux: string[];
  problemes: ProblemePl[];

  titreProjets: string;
  texteProjets: string;
  projets: ProjetPl[];

  titreValve: string;
  texteValveFerme: string;
  texteValveOuvert: string;
  boutonValve: string;

  titreEtapes: string;
  texteEtapes: string;
  etapes: EtapePl[];

  titreEquipe: string;
  texteEquipe: string;
  equipe: MembrePl[];

  titreAvis: string;
  texteAvis: string;
  avis: AvisPl[];

  titreFaq: string;
  texteFaq: string;
  faq: FaqPl[];

  titreContact: string;
  texteContact: string;
  boutonContact: string;
  succesTitre: string;
  succesTexte: string;
  types: string[];
  urgences: string[];
  horaires: string;
  zone: string;

  whatsapp: string;
  messageWhatsapp: string;
  adresse: string;
  telephone: string;
  courriel: string;
  liens: LienPl[];
  mention: string;

  // Effets (tout est réglable)
  animations: boolean;
  fxEau: boolean;
  fxGoutte: boolean;
  fxBulles: boolean;
  fxJauge: boolean;
  fxCompteur: boolean;
  fxBandeau: boolean;
  fxApparition: boolean;
  fxBoutonCalme: boolean;
  fxCalmeDefaut: boolean;
  fxTuyaux: boolean;

  police: PolicePl;
  couleurEau: string;
  couleurCuivre: string;
  couleurFond: string;
  couleurNuit: string;
  couleurTuyau: string;
  couleurAccueilHaut: string;
  couleurAccueilBas: string;
  couleurFondA: string;
  couleurFondB: string;

  sections: SectionConfig[];
  piedDePage: string;
  navAccueil: string;
  nomsMenu: Record<SectionPl, string>;
  libelleSuivre: string;
  libelleHoraires: string;
}

export const POLICES_PL: Record<PolicePl, { nom: string; famille: string; lien: string; echelle: number; poids: number }> = {
  fredoka: { nom: 'Fredoka (ronde et amicale)', famille: "'Fredoka', 'Segoe UI', system-ui, sans-serif", lien: 'Fredoka:wght@500;600;700', echelle: 1.0, poids: 700 },
  dmserif: { nom: 'DM Serif Display (classique)', famille: "'DM Serif Display', 'Georgia', serif", lien: 'DM+Serif+Display', echelle: 1.0, poids: 400 },
  poppins: { nom: 'Poppins (moderne)', famille: "'Poppins', 'Segoe UI', system-ui, sans-serif", lien: 'Poppins:wght@600;700', echelle: 0.92, poids: 700 },
};

export const SECTIONS_PL: [SectionPl, string][] = [
  ['services', 'Services'], ['maison', 'Maison en coupe'], ['diagnostic', 'Quel est votre problème (manomètre)'], ['projets', 'Réalisations'],
  ['valve', 'Valve à tourner'], ['etapes', 'Étapes'], ['equipe', 'Équipe'], ['avis', 'Témoignages'], ['faq', 'Questions fréquentes'], ['contact', 'Contact et horaires'],
];

export const CONFIG_PLOMBIER_DEFAUT: ConfigPlombier = {
  nom: 'Plomberie Cristal',
  surtitre: 'Plomberie résidentielle',
  titre: 'L’eau qui coule comme il faut',
  texte: 'Dépannage, installation et rénovation : on répare, on installe et on vous explique clairement ce qu’on fait.',
  boutonPrincipal: 'Demander une soumission',
  boutonSecondaire: 'Voir les services',
  // Photos d'exemple libres de droits (Pexels, usage commercial permis) : à remplacer par les vôtres
  photoAccueil: pex(29226620, 900),
  urgenceTitre: 'Une urgence ?',
  urgenceTexte: '',
  bandeau: 'Dépannage\nChauffe-eau\nSalle de bain\nDrains\nRénovation\nTuyauterie',
  chiffres: [],

  titreServices: 'Nos services',
  texteServices: 'Passez la souris sur une carte : elle se remplit d’eau. Services d’exemple : remplacez-les par les vôtres.',
  services: [
    { emoji: '🔧', titre: 'Dépannage et réparations', texte: 'Fuites, robinets, toilettes et réparations courantes.', etiquette: '', photo: pex(6419128, 700) },
    { emoji: '🔥', titre: 'Chauffe-eau', texte: 'Installation, remplacement et entretien.', etiquette: '', photo: pex(7859953, 700) },
    { emoji: '🛁', titre: 'Salle de bain', texte: 'Installation et rénovation de salles de bain.', etiquette: '', photo: pex(36718391, 700) },
    { emoji: '🚰', titre: 'Robinetterie', texte: 'Robinets, éviers, lavabos et accessoires.', etiquette: '', photo: pex(10833566, 700) },
    { emoji: '🟠', titre: 'Tuyauterie', texte: 'Tuyaux de cuivre et autres matériaux.', etiquette: '', photo: pex(28169591, 700) },
    { emoji: '🏠', titre: 'Installation et rénovation', texte: 'Projets neufs ou de rénovation, du début à la fin.', etiquette: '', photo: pex(39885416, 700) },
  ],

  titreMaison: 'Votre maison, pièce par pièce',
  texteMaison: 'Touchez une pièce : l’eau suit les tuyaux et vous voyez ce qu’on y fait.',
  boutonMaison: 'Demander une soumission pour cette pièce',
  pieces: [
    { nom: 'Cuisine', emoji: '🍳', texte: 'Éviers, robinets, lave-vaisselle et tuyauterie sous le comptoir.', services: 'Réparation de robinet\nInstallation d’évier\nBranchement de lave-vaisselle', conseil: '' },
    { nom: 'Salle de bain', emoji: '🛁', texte: 'Douche, bain, toilette et lavabo.', services: 'Installation de toilette\nRéparation de douche\nRénovation de salle de bain', conseil: '' },
    { nom: 'Sous-sol', emoji: '🔥', texte: 'Chauffe-eau, entrée d’eau et drains.', services: 'Chauffe-eau\nDrain de plancher\nPompe de puisard', conseil: '' },
    { nom: 'Extérieur', emoji: '🌳', texte: 'Robinets extérieurs, arrosage et drains.', services: 'Robinet extérieur\nSystème d’arrosage\nDrain français', conseil: '' },
  ],

  titreDiag: 'Quel est votre problème ?',
  texteDiag: 'Choisissez votre situation : l’aiguille du manomètre indique à quel point il faut agir. Les niveaux sont ceux de votre plombier.',
  boutonDiag: 'Envoyer ce problème',
  niveaux: ['À régler vite', 'À planifier', 'Pas urgent'],
  problemes: [
    { emoji: '💧', nom: 'Fuite d’eau', niveau: 0, conseil: '' },
    { emoji: '🔥', nom: 'Plus d’eau chaude', niveau: 0, conseil: '' },
    { emoji: '🚽', nom: 'Toilette qui coule', niveau: 1, conseil: '' },
    { emoji: '🌀', nom: 'Drain bouché', niveau: 1, conseil: '' },
    { emoji: '🚿', nom: 'Faible pression', niveau: 1, conseil: '' },
    { emoji: '🛁', nom: 'Projet de rénovation', niveau: 2, conseil: '' },
  ],

  titreProjets: 'Nos réalisations',
  texteProjets: 'Quelques travaux récents. Photos d’exemple : remplacez-les par vos vrais chantiers, avec l’accord des clients.',
  projets: [
    { titre: 'Salle de bain moderne', categorie: 'Salle de bain', texte: '', photo: pex(33528567, 800), photoAvant: '' },
    { titre: 'Lavabo en marbre', categorie: 'Salle de bain', texte: '', photo: pex(32168954, 800), photoAvant: '' },
    { titre: 'Robinetterie', categorie: 'Robinetterie', texte: '', photo: pex(709749, 800), photoAvant: '' },
    { titre: 'Tuyauterie sur mesure', categorie: 'Tuyauterie', texte: '', photo: pex(39885416, 800), photoAvant: '' },
  ],

  titreValve: 'Ouvrez la valve',
  texteValveFerme: 'Besoin d’un plombier ? Tournez la valve.',
  texteValveOuvert: 'L’eau coule ! Écrivez-nous, on s’occupe du reste.',
  boutonValve: 'Nous écrire',

  titreEtapes: 'Comment ça se passe',
  texteEtapes: 'Chaque étape est une valve qu’on ouvre ensemble.',
  etapes: [
    { titre: 'Vous nous écrivez', texte: 'Décrivez la situation avec le formulaire.' },
    { titre: 'On évalue', texte: 'On regarde le problème et on vous répond.' },
    { titre: 'On intervient', texte: 'Réparation ou installation, proprement.' },
    { titre: 'On vérifie', texte: 'On s’assure avec vous que tout fonctionne.' },
  ],

  titreEquipe: 'L’équipe',
  texteEquipe: 'Des gens de métier qui expliquent clairement. Équipe d’exemple : présentez la vôtre.',
  equipe: [
    { nom: 'Maître plombier', role: 'Responsable des travaux', texte: 'Il règle les problèmes et explique ce qu’il fait.', photo: '' },
    { nom: 'Technicienne', role: 'Dépannage', texte: 'Elle intervient vite et proprement.', photo: '' },
  ],

  titreAvis: 'Ils nous ont fait confiance',
  texteAvis: 'Témoignages d’exemple : remplacez-les par ceux de vrais clients.',
  avis: [
    { citation: 'Intervention propre, explications claires. Je recommande.', nom: 'Isabelle', detail: 'Cuisine', note: 5 },
    { citation: 'Ils ont réglé notre fuite rapidement.', nom: 'Marc', detail: 'Sous-sol', note: 5 },
    { citation: 'Salle de bain refaite comme on l’imaginait.', nom: 'Sophie', detail: 'Rénovation', note: 5 },
  ],

  titreFaq: 'Questions fréquentes',
  texteFaq: 'Questions d’exemple : adaptez-les à votre entreprise.',
  faq: [
    { question: 'Comment demander une soumission ?', reponse: 'Utilisez le formulaire de contact ou le bouton de la maison en coupe : la pièce est déjà indiquée.' },
    { question: 'Dans quels secteurs intervenez-vous ?', reponse: 'Écrivez-nous votre adresse ou votre ville, on vous confirme.' },
    { question: 'Que faire en cas d’urgence ?', reponse: 'Utilisez le bouton « Une urgence ? » en haut de la page.' },
    { question: 'Pouvez-vous rénover une salle de bain complète ?', reponse: 'Oui, parlez-nous de votre projet avec le formulaire.' },
  ],

  titreContact: 'Parlons de votre projet',
  texteContact: 'Décrivez la situation : on vous répond rapidement.',
  boutonContact: 'Envoyer ma demande',
  succesTitre: 'Demande reçue !',
  succesTexte: 'Merci ! On vous répond très bientôt.',
  types: ['Dépannage', 'Chauffe-eau', 'Salle de bain', 'Drain', 'Rénovation', 'Autre'],
  urgences: ['À régler vite', 'Cette semaine', 'Pas pressé'],
  horaires: '',
  zone: '',

  whatsapp: '',
  messageWhatsapp: 'Bonjour ! J’aimerais avoir des informations.',
  adresse: '',
  telephone: '',
  courriel: '',
  liens: [],
  mention: '',

  animations: true,
  fxEau: true,
  fxGoutte: true,
  fxBulles: true,
  fxJauge: true,
  fxCompteur: true,
  fxBandeau: true,
  fxApparition: true,
  fxBoutonCalme: true,
  fxCalmeDefaut: false,
  fxTuyaux: true,

  police: 'fredoka',
  couleurEau: '#1f8fe0',
  couleurCuivre: '#c8773a',
  couleurFond: '#f3f9fd',
  couleurNuit: '#0f2a44',
  couleurTuyau: '#2b8be0',
  couleurAccueilHaut: '#2f9ae6',
  couleurAccueilBas: '#0f2a44',
  couleurFondA: '#e8f4fc',
  couleurFondB: '#fbeee2',

  sections: SECTIONS_PL.map(([id, label], i) => ({ id, actif: true, ordre: i + 1, label })),
  piedDePage: '',
  navAccueil: 'Accueil',
  nomsMenu: { services: 'Services', maison: 'Ma maison', diagnostic: 'Problème', projets: 'Réalisations', valve: 'Valve', etapes: 'Étapes', equipe: 'Équipe', avis: 'Avis', faq: 'FAQ', contact: 'Contact' },
  libelleSuivre: 'Nous suivre',
  libelleHoraires: 'Heures d’ouverture',
};

const COULEURS: (keyof ConfigPlombier)[] = ['couleurEau', 'couleurCuivre', 'couleurFond', 'couleurNuit', 'couleurTuyau', 'couleurAccueilHaut', 'couleurAccueilBas', 'couleurFondA', 'couleurFondB'];
const estCouleur = (v: any) => typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v);
const texte = (v: any, d: string) => (typeof v === 'string' ? v : d);
const liste = (v: any): any[] => (Array.isArray(v) ? v.filter(x => x && typeof x === 'object') : []);
const vrai = (v: any, d: boolean) => (typeof v === 'boolean' ? v : d);
const listeTextes = (v: any, max: number, long: number) => (Array.isArray(v) ? v : []).filter((x: any) => typeof x === 'string' && x.trim()).slice(0, max).map((x: string) => x.slice(0, long));

export function completerPlombier(c: any): ConfigPlombier {
  const d = CONFIG_PLOMBIER_DEFAUT;
  const r = completer(d, c) as any;
  const s: any = { ...r };
  const brut: any = c && typeof c === 'object' ? c.sections : undefined;
  const anciens: any = brut && !Array.isArray(brut) && typeof brut === 'object' ? brut : null;
  const vus: string[] = [];
  const gardees = (Array.isArray(brut) ? brut : []).filter((x: any) => x && typeof x === 'object' && SECTIONS_PL.some(k => k[0] === x.id) && vus.indexOf(x.id) < 0 && vus.push(x.id) > 0);
  const ordreMax = Math.max(0, ...gardees.map((x: any) => Number(x.ordre) || 0));
  const triees = [
    ...gardees.map((x: any) => ({ id: x.id as SectionPl, actif: x.actif !== false, ordre: Number(x.ordre) || 0, label: SECTIONS_PL.filter(k => k[0] === x.id)[0][1] })),
    ...SECTIONS_PL.filter(k => vus.indexOf(k[0]) < 0).map(([id, label], i) => ({ id, actif: anciens ? anciens[id] !== false : true, ordre: ordreMax + i + 1, label })),
  ].sort((a, b) => a.ordre - b.ordre);
  s.sections = triees.map((x, i) => ({ ...x, ordre: i + 1 }));
  s.navAccueil = texte(r.navAccueil, d.navAccueil).slice(0, 30);
  s.libelleSuivre = texte(r.libelleSuivre, d.libelleSuivre).slice(0, 40);
  s.libelleHoraires = texte(r.libelleHoraires, d.libelleHoraires).slice(0, 40);
  const nm: any = r.nomsMenu && typeof r.nomsMenu === 'object' ? r.nomsMenu : {};
  s.nomsMenu = {};
  SECTIONS_PL.forEach(([id]) => { s.nomsMenu[id] = texte(nm[id], d.nomsMenu[id]).slice(0, 30) || d.nomsMenu[id]; });
  COULEURS.forEach(k => { if (!estCouleur(r[k])) s[k] = (d as any)[k]; });
  if (!(r.police in POLICES_PL)) s.police = d.police;
  (['animations', 'fxEau', 'fxGoutte', 'fxBulles', 'fxJauge', 'fxCompteur', 'fxBandeau', 'fxApparition', 'fxBoutonCalme', 'fxCalmeDefaut', 'fxTuyaux'] as (keyof ConfigPlombier)[])
    .forEach(k => { s[k] = vrai(r[k], (d as any)[k]); });
  s.bandeau = texte(r.bandeau, d.bandeau).slice(0, 400);
  s.urgenceTitre = texte(r.urgenceTitre, d.urgenceTitre).slice(0, 40);
  s.urgenceTexte = texte(r.urgenceTexte, '').slice(0, 140);
  s.horaires = texte(r.horaires, '').slice(0, 400);
  s.zone = texte(r.zone, '').slice(0, 200);
  s.mention = texte(r.mention, '').slice(0, 200);
  s.whatsapp = texte(r.whatsapp, '').slice(0, 200);
  s.messageWhatsapp = texte(r.messageWhatsapp, d.messageWhatsapp).slice(0, 200);
  s.chiffres = liste(r.chiffres).slice(0, 4).map(x => ({ valeur: texte(x.valeur, '').slice(0, 14), nom: texte(x.nom, '').slice(0, 40) }));
  s.services = liste(r.services).slice(0, 9).map(x => ({ emoji: texte(x.emoji, '').slice(0, 8), titre: texte(x.titre, '').slice(0, 60), texte: texte(x.texte, '').slice(0, 200), etiquette: texte(x.etiquette, '').slice(0, 24), photo: texte(x.photo, '') }));
  s.pieces = liste(r.pieces).slice(0, 4).map(x => ({ nom: texte(x.nom, '').slice(0, 40), emoji: texte(x.emoji, '').slice(0, 8), texte: texte(x.texte, '').slice(0, 200), services: texte(x.services, '').slice(0, 500), conseil: texte(x.conseil, '').slice(0, 300) }));
  const niv = listeTextes(r.niveaux, 3, 30);
  s.niveaux = [0, 1, 2].map(i => niv[i] || d.niveaux[i]);
  s.problemes = liste(r.problemes).slice(0, 10).map(x => ({ emoji: texte(x.emoji, '').slice(0, 8), nom: texte(x.nom, '').slice(0, 50), niveau: typeof x.niveau === 'number' && isFinite(x.niveau) ? Math.max(0, Math.min(2, Math.round(x.niveau))) : 1, conseil: texte(x.conseil, '').slice(0, 300) }));
  s.projets = liste(r.projets).slice(0, 12).map(x => ({ titre: texte(x.titre, '').slice(0, 60), categorie: texte(x.categorie, '').slice(0, 24), texte: texte(x.texte, '').slice(0, 200), photo: texte(x.photo, ''), photoAvant: texte(x.photoAvant, '') }));
  s.etapes = liste(r.etapes).slice(0, 6).map(x => ({ titre: texte(x.titre, '').slice(0, 50), texte: texte(x.texte, '').slice(0, 180) }));
  s.equipe = liste(r.equipe).slice(0, 8).map(x => ({ nom: texte(x.nom, ''), role: texte(x.role, ''), texte: texte(x.texte, ''), photo: texte(x.photo, '') }));
  s.avis = liste(r.avis).slice(0, 9).map(x => ({ citation: texte(x.citation, ''), nom: texte(x.nom, ''), detail: texte(x.detail, ''), note: Math.max(1, Math.min(5, Math.round(typeof x.note === 'number' && isFinite(x.note) ? x.note : 5))) }));
  s.faq = liste(r.faq).slice(0, 12).map(x => ({ question: texte(x.question, ''), reponse: texte(x.reponse, '') }));
  s.liens = liste(r.liens).slice(0, 8).map(x => ({ nom: texte(x.nom, ''), url: texte(x.url, '') }));
  s.types = listeTextes(r.types, 8, 50);
  s.urgences = listeTextes(r.urgences, 5, 40);
  return s as ConfigPlombier;
}

// ─── OUTILS ────────────────────────────────────────────────────────────

const CORPS = "'Poppins', 'Segoe UI', system-ui, -apple-system, Roboto, Helvetica, Arial, sans-serif";
const ALERTE = '#d9432f';
const lienTel = (t: string) => `tel:${t.replace(/[^\d+]/g, '')}`;
const rgba = (hex: string, a: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
};
const melange = (a: string, b: string, t: number) => {
  const x = parseInt(a.slice(1), 16); const y = parseInt(b.slice(1), 16);
  const m = (s: number) => Math.round(((x >> s) & 255) * (1 - t) + ((y >> s) & 255) * t);
  return `#${[16, 8, 0].map(s => m(s).toString(16).padStart(2, '0')).join('')}`;
};
const lignes = (s: string, max: number, long = 90) => s.split('\n').map(x => x.trim()).filter(Boolean).slice(0, max).map(x => x.slice(0, long));
const urlCss = (u: string) => `url("${u.replace(/["\\\n\r]/g, encodeURIComponent)}")`;

const sombre = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) < 140;
};

// Tuyau vertical « jeu rétro » : gros rebord en haut, reflets, eau qui coule, bulles à l'ouverture
function TuyauRetro({ id, hauteur, largeur, couleur, nuit }: { id: string; hauteur: number; largeur: number; couleur: string; nuit: string }) {
  const clair = melange(couleur, '#ffffff', 0.55);
  const fonce = melange(couleur, '#000000', 0.38);
  const l = 34;
  return (
    <div aria-hidden="true" style={{ position: 'relative', width: largeur, height: hauteur, flexShrink: 0 }}>
      {[0, 1, 2].map(i => <span key={i} className="pl-bulle-s" style={{ left: `${30 + i * 20}%`, animationDelay: `${i * 0.9}s` }} />)}
      <svg viewBox={`0 0 100 ${hauteur}`} preserveAspectRatio="none" width="100%" height="100%" style={{ display: 'block', overflow: 'visible' }}>
        <defs>
          <linearGradient id={`pl-tg-${id}`} x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor={fonce} /><stop offset="0.18" stopColor={couleur} /><stop offset="0.32" stopColor={clair} /><stop offset="0.5" stopColor={couleur} /><stop offset="1" stopColor={fonce} />
          </linearGradient>
        </defs>
        <rect x="10" y={l - 4} width="80" height={hauteur - l + 4} fill={`url(#pl-tg-${id})`} stroke={nuit} strokeWidth="3" vectorEffect="non-scaling-stroke" />
        <line className="pl-eau" x1="50" y1={l + 6} x2="50" y2={hauteur} stroke={clair} strokeWidth="5" strokeDasharray="10 16" strokeLinecap="round" opacity="0.7" vectorEffect="non-scaling-stroke" />
        <rect x="1" y="1" width="98" height={l} rx="9" fill={`url(#pl-tg-${id})`} stroke={nuit} strokeWidth="3" vectorEffect="non-scaling-stroke" />
        <rect x="9" y="1" width="82" height="9" rx="4" fill={nuit} opacity="0.55" />
      </svg>
    </div>
  );
}

// Nombre qui monte jusqu'à sa valeur quand il devient visible (si la valeur n'est pas un simple nombre, elle reste fixe)
function Compte({ valeur, actif }: { valeur: string; actif: boolean }) {
  const m = valeur.match(/^(\D*?)(\d{1,3}(?:[  ]\d{3})+|\d+)(\D*)$/);
  const cible = m ? parseInt(m[2].replace(/\D/g, ''), 10) : 0;
  const [n, setN] = useState(actif && m ? 0 : cible);
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!m) return undefined;
    if (!actif || typeof IntersectionObserver === 'undefined') { setN(cible); return undefined; }
    setN(0);
    let raf = 0; let fini = false;
    const lancer = () => {
      if (fini) return; fini = true;
      const debut = performance.now(); const duree = 1600;
      const pas = (t: number) => {
        const p = Math.min(1, (t - debut) / duree);
        setN(Math.round(cible * (1 - Math.pow(1 - p, 3))));
        if (p < 1) raf = window.requestAnimationFrame(pas);
      };
      raf = window.requestAnimationFrame(pas);
    };
    const o = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { lancer(); o.disconnect(); } }, { threshold: 0.3 });
    if (ref.current) o.observe(ref.current);
    return () => { o.disconnect(); if (raf) window.cancelAnimationFrame(raf); };
  }, [valeur, actif]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!m) return <span ref={ref}>{valeur}</span>;
  return <span ref={ref}>{m[1]}{String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')}{m[3]}</span>;
}

// Curseur avant / après
function AvantApres({ avant, apres, nom, nuit, creme }: { avant: string; apres: string; nom: string; nuit: string; creme: string }) {
  const [pos, setPos] = useState(50);
  return (
    <div style={{ position: 'relative', height: '100%', width: '100%', userSelect: 'none', overflow: 'hidden' }}>
      <div role="img" aria-label={`${nom} : après`} style={{ position: 'absolute', inset: 0, backgroundImage: urlCss(apres), backgroundSize: 'cover', backgroundPosition: 'center' }} />
      <div role="img" aria-label={`${nom} : avant`} style={{ position: 'absolute', inset: 0, backgroundImage: urlCss(avant), backgroundSize: 'cover', backgroundPosition: 'center', clipPath: `inset(0 ${100 - pos}% 0 0)` }} />
      <span style={{ position: 'absolute', left: 30, top: 16, background: nuit, color: creme, fontSize: 12, fontWeight: 700, padding: '3px 10px', borderRadius: 99 }}>Avant</span>
      <span style={{ position: 'absolute', right: 30, top: 16, background: creme, color: nuit, fontSize: 12, fontWeight: 700, padding: '3px 10px', borderRadius: 99 }}>Après</span>
      <span aria-hidden="true" style={{ position: 'absolute', top: 0, bottom: 0, left: `${pos}%`, width: 3, background: creme, transform: 'translateX(-1.5px)', pointerEvents: 'none' }}>
        <span style={{ position: 'absolute', top: '50%', left: '50%', width: 38, height: 38, borderRadius: '50%', background: creme, color: nuit, transform: 'translate(-50%, -50%)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, boxShadow: '0 2px 8px rgba(0,0,0,.35)' }}>↔</span>
      </span>
      <input type="range" min={0} max={100} step={1} value={pos} aria-label={`Comparer avant et après : ${nom}`} onChange={e => setPos(Number(e.target.value))}
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0, cursor: 'ew-resize', margin: 0 }} />
    </div>
  );
}

// Valve (roue à volant) dessinée
function Valve({ taille, couleur, fond, trait }: { taille: number; couleur: string; fond: string; trait: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 100 100" width={taille} height={taille} style={{ display: 'block', overflow: 'visible' }}>
      <circle cx="50" cy="50" r="40" fill="none" stroke={couleur} strokeWidth="9" />
      <circle cx="50" cy="50" r="40" fill="none" stroke={trait} strokeWidth="2" opacity="0.35" />
      {[0, 60, 120].map(a => <line key={a} x1="50" y1="12" x2="50" y2="88" stroke={couleur} strokeWidth="7" strokeLinecap="round" transform={`rotate(${a} 50 50)`} />)}
      <circle cx="50" cy="50" r="12" fill={fond} stroke={trait} strokeWidth="3" />
      <circle cx="50" cy="50" r="4" fill={trait} />
    </svg>
  );
}

// ─── COMPOSANT ──────────────────────────────────────────────────────────

interface Props extends PropsReservationVitrine {
  config?: Partial<ConfigPlombier>;
  vendeurId?: number;
  pubActive?: boolean;
  isPreview?: boolean;
}

// Position des pastilles de la maison (en unités du dessin 640 × 460)
const POS_PIECES = [{ x: 200, y: 262 }, { x: 190, y: 180 }, { x: 438, y: 352 }, { x: 600, y: 292 }];
// Tuyaux où l'eau coule quand une pièce est choisie
const EAU_PIECES = ['M150 400 V300 H200 V292', 'M150 400 V210 H240', 'M150 400 H410', 'M150 400 H410 M466 400 H580 V308'];

export default function TemplatePlombier({ config: partiel, vendeurId, pubActive, isPreview, siteId, reservationActive, abonnementActif }: Props) {
  const c = completerPlombier(partiel);
  const { racine, largeur } = useLargeur();
  const mobile = largeur < 760;
  const navCompact = largeur < 1020;
  const hautLarge = largeur >= 1020;
  const cacherBadge = useCacherBadge(vendeurId);
  const [menuOuvert, setMenuOuvert] = useState(false);

  const police = POLICES_PL[c.police];
  const TITRE = police.famille;
  const px = (n: number) => Math.round(n * police.echelle);
  const eau = c.couleurEau; const cuivre = c.couleurCuivre; const fond = c.couleurFond; const nuit = c.couleurNuit;
  const eauPale = melange(eau, '#ffffff', 0.86);
  const eauMoyen = melange(eau, '#ffffff', 0.62);
  const cuivreClair = melange(cuivre, '#ffffff', 0.45);
  const cuivreFonce = melange(cuivre, nuit, 0.4);
  const cuivrePale = melange(cuivre, '#ffffff', 0.84);
  const doux = rgba(nuit, 0.76);
  const bord = rgba(nuit, 0.14);
  const surEau = texteSur(eau);
  const surCuivre = texteSur(cuivre);
  const surNuit = texteSur(nuit);
  const eclaircir = (h: string) => (sombre(h) ? melange(h, '#ffffff', 0.85) : h);
  const fondA = eclaircir(c.couleurFondA);
  const fondB = eclaircir(c.couleurFondB);
  const accueilHaut = c.couleurAccueilHaut;
  const accueilBas = c.couleurAccueilBas;
  const titreStyle: React.CSSProperties = { fontFamily: TITRE, fontWeight: police.poids };

  const [choixCalme, setChoixCalme] = useState<boolean | null>(null);
  useEffect(() => {
    if (isPreview) return;
    try {
      const v = window.localStorage.getItem('pl-calme');
      if (v === '1') setChoixCalme(true); else if (v === '0') setChoixCalme(false);
    } catch (e) { /* stockage indisponible */ }
  }, [isPreview]);
  const calme = choixCalme === null ? c.fxCalmeDefaut : choixCalme;
  const changerCalme = () => {
    const suite = !calme; setChoixCalme(suite);
    if (!isPreview) { try { window.localStorage.setItem('pl-calme', suite ? '1' : '0'); } catch (e) { /* ignoré */ } }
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
  const fige = !c.animations || reduit || calme;

  // ── Apparition au défilement ──
  const avecRev = c.fxApparition && !fige;
  const obs = useRef<IntersectionObserver | null>(null);
  useEffect(() => {
    const el = racine.current;
    if (!el) return;
    const nouveaux: HTMLElement[] = Array.prototype.slice.call(el.querySelectorAll('.pl-rev:not([data-obs])'));
    const direct = !avecRev || typeof IntersectionObserver === 'undefined';
    if (!direct && !obs.current) {
      obs.current = new IntersectionObserver(entrees => {
        entrees.forEach(e => { if (e.isIntersecting) { (e.target as HTMLElement).classList.add('pl-vu'); if (obs.current) obs.current.unobserve(e.target); } });
      }, { threshold: 0.1 });
    }
    nouveaux.forEach(n => {
      n.setAttribute('data-obs', '1');
      const parent = n.parentElement;
      const rang = parent ? Array.prototype.indexOf.call(parent.children, n) : 0;
      n.style.setProperty('--d', `${Math.min(rang, 8) * 0.07}s`);
      if (direct) n.classList.add('pl-vu'); else if (obs.current) obs.current.observe(n);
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

  // ── Tuyau de défilement : l'eau monte dans le tuyau du menu quand on descend la page ──
  useEffect(() => {
    const el = racine.current;
    if (!el || !c.fxJauge) return undefined;
    let raf = 0;
    const maj = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const total = Math.max(1, r.height - window.innerHeight);
      const p = Math.max(0, Math.min(1, -r.top / total));
      el.style.setProperty('--p', p.toFixed(4));
    };
    const surDefilement = () => { if (!raf) raf = window.requestAnimationFrame(maj); };
    maj();
    window.addEventListener('scroll', surDefilement, true);
    window.addEventListener('resize', surDefilement);
    return () => { window.removeEventListener('scroll', surDefilement, true); window.removeEventListener('resize', surDefilement); if (raf) window.cancelAnimationFrame(raf); };
  }, [racine, c.fxJauge]);

  // ── Taille du cadre de tuyaux de l'accueil ──
  const panneauHero = useRef<HTMLDivElement>(null);
  const [tailleHero, setTailleHero] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const p = panneauHero.current;
    if (!p) return undefined;
    const maj = () => setTailleHero({ w: Math.round(p.offsetWidth), h: Math.round(p.offsetHeight) });
    maj();
    if (typeof ResizeObserver === 'undefined') { window.addEventListener('resize', maj); return () => window.removeEventListener('resize', maj); }
    const ro = new ResizeObserver(maj);
    ro.observe(p);
    return () => ro.disconnect();
  }, []);

  // ── Données affichées ──
  const services = c.services.filter(s => s.titre);
  const pieces = c.pieces.filter(p => p.nom);
  const problemes = c.problemes.filter(p => p.nom);
  const projets = c.projets.filter(p => p.titre && p.photo);
  const categories = projets.map(p => p.categorie.trim()).filter((v, i, a) => v && a.indexOf(v) === i);
  const etapes = c.etapes.filter(e => e.titre);
  const equipe = c.equipe.filter(g => g.nom);
  const avis = c.avis.filter(a => a.citation && a.nom);
  const faq = c.faq.filter(f => f.question);
  const chiffres = c.chiffres.filter(x => x.valeur || x.nom);
  const bandeau = lignes(c.bandeau, 8, 36);
  const horaires = lignes(c.horaires, 8, 60);
  const liens = c.liens.map(l => ({ nom: l.nom.trim(), url: lienWeb(l.url) })).filter(l => l.nom && l.url);
  const adresse = c.adresse.trim();
  const zone = c.zone.trim();
  const mention = c.mention.trim();
  const tel = c.telephone.trim();

  const actifDe = (id: SectionPl) => { const x = c.sections.filter(s => s.id === id)[0]; return x ? x.actif : true; };
  const voir: Record<SectionPl, boolean> = {
    services: actifDe('services') && services.length > 0,
    maison: actifDe('maison') && pieces.length > 0,
    diagnostic: actifDe('diagnostic') && problemes.length > 0,
    projets: actifDe('projets') && projets.length > 0,
    valve: actifDe('valve'),
    etapes: actifDe('etapes') && etapes.length > 0,
    equipe: actifDe('equipe') && equipe.length > 0,
    avis: actifDe('avis') && avis.length > 0,
    faq: actifDe('faq') && faq.length > 0,
    contact: actifDe('contact'),
  };
  const ordreIds = [...c.sections].sort((x, y) => x.ordre - y.ordre).map(x => x.id);
  const rangDe: Record<string, number> = {};
  ordreIds.forEach((id, i) => { rangDe[id] = i + 1; });
  const FONDS = {} as Record<SectionPl, string>;
  let alt = 0;
  ordreIds.forEach(id => {
    if (id === 'diagnostic') FONDS[id] = nuit;
    else if (id === 'valve') FONDS[id] = eau;
    else if (voir[id]) { FONDS[id] = alt % 2 === 0 ? fondA : fondB; alt += 1; } else FONDS[id] = fondA;
  });
  const ORDRE: [SectionPl, string][] = ordreIds.map(id => [id, c.nomsMenu[id]] as [SectionPl, string]);
  const PRIORITE = ['services', 'maison', 'diagnostic', 'projets'];
  const menu = ORDRE.filter(([id]) => voir[id]);
  const navDesktop: [string, string][] = ([['accueil', c.navAccueil]] as [string, string][]).concat(menu.filter(([id]) => PRIORITE.indexOf(id) >= 0)).slice(0, 6);
  const allerContact = () => aller(voir.contact ? 'contact' : 'accueil');

  const [actif, setActif] = useState('accueil');
  const menuIds = menu.map(m => m[0]).join(',');
  useEffect(() => {
    const el = racine.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const o = new IntersectionObserver(es => { es.forEach(e => { if (e.isIntersecting) setActif(String((e.target as HTMLElement).getAttribute('data-ancre'))); }); }, { rootMargin: '-45% 0px -50% 0px' });
    Array.prototype.forEach.call(el.querySelectorAll('[data-ancre]'), (n: Element) => o.observe(n));
    return () => o.disconnect();
  }, [racine, menuIds]);

  const themeAddon = { primary: nuit, primaryText: surNuit, bg: '#ffffff', cardBg: fond, border: rgba(nuit, 0.28), text: nuit, textDim: doux, fontTitre: TITRE, fontTexte: CORPS };

  // ── Maison en coupe ──
  const [pieceIdx, setPieceIdx] = useState(0);
  const pieceActive = pieces.length ? pieces[Math.min(pieceIdx, pieces.length - 1)] : null;
  const idxPiece = pieceActive ? Math.min(pieceIdx, pieces.length - 1) : 0;
  const [pieceChoisie, setPieceChoisie] = useState('');

  // ── Manomètre : problème choisi ──
  const [probIdx, setProbIdx] = useState(-1);
  const probleme = probIdx >= 0 && probIdx < problemes.length ? problemes[probIdx] : null;
  const [problemeChoisi, setProblemeChoisi] = useState<{ nom: string; niveau: string } | null>(null);
  const angleAiguille = probleme ? [-30, -90, -150][probleme.niveau] : -180;

  // ── Valve ──
  const [valveOuverte, setValveOuverte] = useState(false);

  // ── Filtre des réalisations ──
  const [filtre, setFiltre] = useState('');
  const projetsVus = projets.filter(p => !filtre || p.categorie.trim() === filtre);

  const champsContact = [
    { id: 'nom', type: 'text' as const, label: 'Votre nom', requis: true },
    { id: 'email', type: 'email' as const, label: 'Courriel', requis: true },
    { id: 'telephone', type: 'tel' as const, label: 'Téléphone' },
    ...(c.types.length ? [{ id: 'type', type: 'select' as const, label: 'Type de service', options: c.types }] : []),
    { id: 'secteur', type: 'text' as const, label: 'Ville ou secteur' },
    ...(c.urgences.length ? [{ id: 'urgence', type: 'select' as const, label: 'Quand ?', options: c.urgences }] : []),
    { id: 'message', type: 'textarea' as const, label: 'Décrivez la situation', requis: true, largeurPleine: true },
  ];
  const composerContact = (form: Record<string, string>) => {
    const l: string[] = [];
    if (pieceChoisie) l.push(`Pièce : ${pieceChoisie}`);
    if (problemeChoisi) l.push(`Problème : ${problemeChoisi.nom} (${problemeChoisi.niveau})`);
    if (form.type) l.push(`Type de service : ${form.type}`);
    if (form.secteur) l.push(`Secteur : ${form.secteur}`);
    if (form.urgence) l.push(`Quand : ${form.urgence}`);
    l.push('', form.message || '');
    const titreSujet = problemeChoisi ? problemeChoisi.nom : pieceChoisie ? `Pièce : ${pieceChoisie}` : (form.type || 'Demande');
    return { sujet: `Plomberie — ${titreSujet}`.slice(0, 190), message: l.join('\n').slice(0, 4900) };
  };

  // ── WhatsApp ──
  const wa = c.whatsapp.trim();
  const waChiffres = wa.replace(/\D/g, '');
  const lienWhatsapp = !wa ? '' : (/^[+\d\s().-]+$/.test(wa) && waChiffres.length >= 8 && waChiffres.length <= 15)
    ? `https://wa.me/${waChiffres}${c.messageWhatsapp ? `?text=${encodeURIComponent(c.messageWhatsapp)}` : ''}`
    : lienWeb(wa);

  const [faqOuverte, setFaqOuverte] = useState<number>(-1);
  const secPad = mobile ? '78px 16px 60px' : '112px 40px 88px';
  const classeRacine = ['pl', fige ? 'pl-fige' : '', avecRev ? 'pl-avecrev' : '', c.fxEau ? '' : 'pl-sansflux'].filter(Boolean).join(' ');
  const nombreAnime = c.fxCompteur && !fige;

  const bouton = (creux = false, surFonce = false): React.CSSProperties => ({
    fontFamily: TITRE, fontWeight: police.poids === 400 ? 400 : 600, fontSize: px(mobile ? 15 : 16.5), cursor: 'pointer', padding: mobile ? '13px 24px' : '15px 30px', borderRadius: 99,
    border: creux ? `2.5px solid ${surFonce ? '#ffffff' : eau}` : `2.5px solid ${eau}`, background: creux ? 'transparent' : eau, color: creux ? (surFonce ? '#ffffff' : eau) : surEau,
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 10, textDecoration: 'none', lineHeight: 1.15,
  });
  const puce = (actifP: boolean, surFonce = false): React.CSSProperties => ({
    fontFamily: CORPS, fontWeight: 600, fontSize: 14.5, padding: '9px 18px', cursor: 'pointer', borderRadius: 99, textAlign: 'left',
    border: `2px solid ${surFonce ? eauMoyen : eau}`, background: actifP ? eau : (surFonce ? 'transparent' : '#ffffff'), color: actifP ? surEau : (surFonce ? '#ffffff' : eau),
  });
  const etoiles = (n: number) => <span aria-label={`${n} étoiles sur 5`} style={{ color: cuivre, letterSpacing: 3, fontSize: 19 }}>{'★'.repeat(n)}<span style={{ opacity: 0.25 }}>{'★'.repeat(5 - n)}</span></span>;

  // Tuyau de cuivre en haut de chaque section, avec bagues et eau qui coule
  const tuyau = () => (
    <div aria-hidden="true" style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 16, background: `linear-gradient(180deg, ${cuivreClair} 0%, ${cuivre} 40%, ${cuivreFonce} 100%)`, zIndex: 2, boxShadow: `0 3px 8px ${rgba(nuit, 0.18)}` }}>
      <div className="pl-flux" style={{ position: 'absolute', left: 0, right: 0, top: 6, height: 4, backgroundImage: `repeating-linear-gradient(90deg, ${eauMoyen} 0 14px, transparent 14px 30px)`, opacity: 0.9 }} />
      {[mobile ? 6 : 7, mobile ? 90 : 92].map((p, i) => (
        <span key={i} style={{ position: 'absolute', left: `${p}%`, top: -5, width: 14, height: 26, borderRadius: 4, background: `linear-gradient(90deg, ${cuivreFonce}, ${cuivre} 50%, ${cuivreFonce})`, border: `1px solid ${rgba(nuit, 0.3)}` }} />
      ))}
    </div>
  );
  const section = (id: SectionPl, fondS: string, clair: boolean, largeurMax: number, enfants: React.ReactNode) => (
    <section data-ancre={id} style={{ position: 'relative', background: fondS, color: clair || sombre(fondS) ? '#ffffff' : nuit, padding: secPad, order: rangDe[id] }}>
      {tuyau()}
      <div style={{ position: 'relative', zIndex: 1, maxWidth: largeurMax, margin: '0 auto' }}>{enfants}</div>
    </section>
  );
  const titreSection = (surtitre: string, t: string, intro: string, clair = false) => (
    <div className="pl-rev" style={{ marginBottom: mobile ? 32 : 50, maxWidth: 780, marginLeft: 'auto', marginRight: 'auto', textAlign: 'center' }}>
      <p style={{ margin: 0, display: 'inline-flex', alignItems: 'center', gap: 8, color: clair ? eauMoyen : eau, fontWeight: 700, fontSize: 13, letterSpacing: 2.4, textTransform: 'uppercase' }}><span aria-hidden="true" style={{ width: 9, height: 9, borderRadius: '50% 50% 50% 0', transform: 'rotate(-45deg)', background: cuivre, display: 'inline-block' }} />{surtitre}</p>
      <h2 style={{ ...titreStyle, margin: '12px 0 0', fontSize: px(mobile ? 34 : 52), lineHeight: 1.1, overflowWrap: 'anywhere' }}>{t}</h2>
      {intro && <p style={{ margin: '16px 0 0', fontSize: mobile ? 16 : 18, lineHeight: 1.7, color: 'inherit', opacity: 0.85 }}>{intro}</p>}
    </div>
  );

  const logo = (
    <span aria-hidden="true" style={{ position: 'relative', width: mobile ? 38 : 44, height: mobile ? 38 : 44, borderRadius: '50% 50% 50% 8%', transform: 'rotate(-6deg)', background: `linear-gradient(160deg, ${eauMoyen}, ${eau})`, color: surEau, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, ...titreStyle, fontSize: mobile ? 18 : 21 }}>
      <span style={{ transform: 'rotate(6deg)' }}>{(c.nom.trim().charAt(0) || 'P').toUpperCase()}</span>
    </span>
  );
  const lienNav = ([id, nom]: [string, string]) => (
    <button key={id} type="button" onClick={() => aller(id)} aria-current={actif === id ? 'true' : undefined} className="pl-nav"
      style={{ background: actif === id ? eauPale : 'transparent', border: 'none', borderRadius: 99, cursor: 'pointer', color: nuit, fontFamily: CORPS, fontWeight: 600, fontSize: 14.5, padding: '8px 14px', whiteSpace: 'nowrap' }}>{nom}</button>
  );

  const tuyauxBas = largeur < 1440;
  const tailleTitre = px(Math.round(Math.max(30, Math.min(58, Math.min(largeur, 1300) * (mobile ? 0.09 : 0.04)))));
  const hautPhoto = hautLarge ? 500 : mobile ? 320 : 420;
  const bulles = Array.from({ length: mobile ? 8 : 14 }).map((_, i) => ({ x: (i * 37 + 9) % 94 + 2, t: 6 + ((i * 5) % 8), d: (i * 1.3) % 9, s: 8 + ((i * 7) % 16) }));

  // Cadre de tuyaux autour de l'accueil
  const cadre = (w: number, h: number) => {
    if (w < 80 || h < 80) return null;
    const m = 11; const rw = w - 2 * m; const rh = h - 2 * m;
    return (
      <svg aria-hidden="true" width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 4 }}>
        <rect x={m} y={m} width={rw} height={rh} rx={34} fill="none" stroke={cuivreFonce} strokeWidth="15" />
        <rect x={m} y={m} width={rw} height={rh} rx={34} fill="none" stroke={cuivre} strokeWidth="11" />
        <rect x={m} y={m} width={rw} height={rh} rx={34} fill="none" stroke={cuivreClair} strokeWidth="2.5" opacity="0.7" transform="translate(0 -2.5)" />
        <rect x={m} y={m} width={rw} height={rh} rx={34} fill="none" stroke={eauPale} strokeWidth="5.5" />
        <rect className="pl-eau" x={m} y={m} width={rw} height={rh} rx={34} fill="none" stroke={eau} strokeWidth="4" strokeDasharray="16 24" strokeLinecap="round" />
        {[[m + 34, m], [w - m - 34, m], [m, h - m - 34], [w - m, h - m - 34]].map(([x, y], i) => (
          <rect key={i} x={x - 9} y={y - 11} width="18" height="22" rx="4" fill={cuivreFonce} stroke={cuivre} strokeWidth="2" transform={i < 2 ? '' : `rotate(90 ${x} ${y})`} />
        ))}
      </svg>
    );
  };

  // Manomètre
  const pt = (a: number, r: number) => `${(150 + r * Math.cos((a * Math.PI) / 180)).toFixed(2)} ${(160 + r * Math.sin((a * Math.PI) / 180)).toFixed(2)}`;
  const arc = (a1: number, a2: number) => `M ${pt(a1, 110)} A 110 110 0 0 1 ${pt(a2, 110)}`;

  const pastilleUrgence = (
    <div className="pl-urgence" style={{ background: nuit, color: surNuit, borderRadius: 22, padding: mobile ? '18px 18px' : '22px 22px', position: 'relative', overflow: 'hidden', width: '100%' }}>
      <span className="pl-sonne" aria-hidden="true" style={{ position: 'absolute', right: -26, top: -26, width: 96, height: 96, borderRadius: '50%', border: `3px solid ${cuivre}` }} />
      <p style={{ margin: 0, ...titreStyle, fontSize: px(mobile ? 22 : 24), lineHeight: 1.1, position: 'relative' }}>🚨 {c.urgenceTitre}</p>
      {c.urgenceTexte && <p style={{ margin: '8px 0 0', fontSize: 14.5, lineHeight: 1.55, opacity: 0.88, position: 'relative' }}>{c.urgenceTexte}</p>}
      {tel
        ? <a href={lienTel(tel)} className="pl-lien" style={{ display: 'block', marginTop: 12, ...titreStyle, fontSize: px(mobile ? 22 : 26), color: cuivreClair, textDecoration: 'none', position: 'relative', overflowWrap: 'anywhere' }}>📞 {tel}</a>
        : <button type="button" className="pl-bouton" onClick={allerContact} style={{ ...bouton(), marginTop: 14, background: cuivre, borderColor: cuivre, color: surCuivre, padding: '11px 20px', fontSize: px(15), position: 'relative' }}>Écrivez-nous</button>}
    </div>
  );

  const reseaux = (liens.length > 0 || c.courriel.trim()) ? (
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
      {liens.slice(0, 4).map((l, i) => (
        <a key={i} href={l.url} target="_blank" rel="noopener noreferrer" aria-label={l.nom} title={l.nom} className="pl-lien"
          style={{ width: 38, height: 38, borderRadius: '50%', background: [eauPale, cuivrePale][i % 2], color: nuit, border: `2px solid ${nuit}`, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none', fontWeight: 700, fontSize: 15 }}>{l.nom.charAt(0).toUpperCase()}</a>
      ))}
      {c.courriel.trim() && <a href={`mailto:${c.courriel.trim()}`} className="pl-lien" style={{ fontWeight: 600, fontSize: 14, textDecoration: 'none', overflowWrap: 'anywhere' }}>{c.courriel.trim()}</a>}
    </div>
  ) : null;

  return (
    <div ref={racine} className={classeRacine}
      style={{ position: 'relative', fontFamily: CORPS, color: nuit, background: fond, overflowX: 'clip', overflowWrap: 'break-word', minHeight: isPreview ? 700 : '100vh' } as React.CSSProperties}>
      <link rel="stylesheet" href={`https://fonts.googleapis.com/css2?family=${police.lien}&family=Poppins:wght@400;500;600;700&display=swap`} />
      <style>{`
        .pl *, .pl *::before, .pl *::after { box-sizing: border-box; }
        .pl a { color: inherit; }
        .pl .pl-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
        .pl button:focus-visible, .pl a:focus-visible, .pl input:focus-visible { outline: 3px solid ${cuivre}; outline-offset: 3px; }
        .pl.pl-avecrev .pl-rev { opacity: 0; transform: translateY(26px); }
        .pl.pl-avecrev .pl-rev.pl-vu { opacity: 1; transform: none; transition: opacity .8s ease var(--d, 0s), transform .9s cubic-bezier(.2,.8,.2,1) var(--d, 0s); }
        .pl .pl-bouton { transition: transform .2s cubic-bezier(.3,1.6,.5,1), box-shadow .2s; }
        .pl .pl-bouton:hover { transform: translateY(-3px); box-shadow: 0 10px 22px ${rgba(nuit, 0.24)}; }
        .pl .pl-bouton:active { transform: translateY(1px); }
        .pl .pl-nav:hover { background: ${eauPale} !important; }
        .pl .pl-lien:hover { opacity: .75; }
        .pl .pl-grille { background-image: linear-gradient(${rgba(eau, 0.09)} 1px, transparent 1px), linear-gradient(90deg, ${rgba(eau, 0.09)} 1px, transparent 1px); background-size: 30px 30px; }
        .pl .pl-bulle-s { position: absolute; top: 0; width: 11px; height: 11px; border-radius: 50%; border: 2px solid rgba(255,255,255,.85); background: rgba(255,255,255,.25); opacity: 0; animation: pl-sort 2.8s ease-out infinite; }
        @keyframes pl-sort { 0% { transform: translateY(0) scale(.6); opacity: 0; } 15% { opacity: 1; } 100% { transform: translateY(-70px) translateX(6px) scale(1.1); opacity: 0; } }
        .pl .pl-eau { animation: pl-coule 2.2s linear infinite; }
        @keyframes pl-coule { to { stroke-dashoffset: -80; } }
        .pl .pl-flux { animation: pl-flux 1.6s linear infinite; }
        @keyframes pl-flux { to { background-position: 30px 0; } }
        .pl .pl-bulle { position: absolute; bottom: -30px; border-radius: 50%; border: 2px solid ${rgba(eau, 0.45)}; background: ${rgba(eau, 0.10)}; animation: pl-monte linear infinite; }
        @keyframes pl-monte { 0% { transform: translate(0, 0); opacity: 0; } 10% { opacity: 1; } 50% { transform: translate(14px, -45vh); } 100% { transform: translate(-6px, -95vh); opacity: 0; } }
        .pl .pl-goutte { position: absolute; width: 14px; height: 14px; border-radius: 0 50% 50% 50%; transform: rotate(45deg); background: ${eau}; opacity: 0; animation: pl-tombe 5.5s ease-in infinite; }
        @keyframes pl-tombe { 0%, 4% { opacity: 0; transform: rotate(45deg) scale(0.3); } 12% { opacity: 1; transform: rotate(45deg) scale(1); } 28% { opacity: 1; transform: translateY(64px) rotate(45deg) scale(1); } 30% { opacity: 0; transform: translateY(70px) rotate(45deg) scale(.6); } 100% { opacity: 0; } }
        .pl .pl-mouille { animation: pl-ecrase 5.5s ease-out infinite; }
        @keyframes pl-ecrase { 0%, 27% { transform: none; } 31% { transform: scale(.95, .9); } 37% { transform: scale(1.03, 1.05); } 44%, 100% { transform: none; } }
        .pl .pl-sonne { animation: pl-onde 2.6s ease-out infinite; }
        @keyframes pl-onde { 0% { transform: scale(.7); opacity: .9; } 100% { transform: scale(2.4); opacity: 0; } }
        .pl .pl-carte { position: relative; overflow: hidden; transition: transform .3s cubic-bezier(.3,1.5,.5,1), box-shadow .3s; isolation: isolate; }
        .pl .pl-carte::before { content: ''; position: absolute; left: 0; right: 0; bottom: 0; height: 0; background: ${eauPale}; transition: height .7s cubic-bezier(.3,.7,.3,1); z-index: -1; }
        .pl .pl-carte:hover::before, .pl .pl-carte:focus-within::before { height: 100%; }
        .pl .pl-carte:hover { transform: translateY(-5px); box-shadow: 0 16px 30px ${rgba(nuit, 0.16)}; }
        .pl .pl-aiguille { transition: transform 1.1s cubic-bezier(.3,1.6,.5,1); }
        .pl .pl-valve { transition: transform 1.4s cubic-bezier(.5,0,.2,1); }
        .pl .pl-valve-etape { transition: transform 1.6s cubic-bezier(.5,0,.2,1) calc(var(--d, 0s) + .2s); }
        .pl.pl-avecrev .pl-rev:not(.pl-vu) .pl-valve-etape { transform: rotate(0deg); }
        .pl.pl-avecrev .pl-rev.pl-vu .pl-valve-etape { transform: rotate(360deg); }
        .pl .pl-point { animation: pl-pulse 2.2s ease-in-out infinite; }
        @keyframes pl-pulse { 0%, 100% { box-shadow: 0 0 0 0 ${rgba(cuivre, 0.55)}; } 60% { box-shadow: 0 0 0 12px ${rgba(cuivre, 0)}; } }
        .pl .pl-marq { display: flex; width: max-content; animation: pl-defile 36s linear infinite; }
        @keyframes pl-defile { to { transform: translateX(-50%); } }
        .pl .pl-entre { animation: pl-entre .4s ease both; }
        @keyframes pl-entre { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
        .pl .pl-faq-q { width: 100%; text-align: left; background: none; border: none; cursor: pointer; display: flex; justify-content: space-between; align-items: center; gap: 16px; padding: 18px 20px; font-family: ${TITRE}; font-weight: ${police.poids === 400 ? 400 : 600}; color: ${nuit}; font-size: ${px(mobile ? 16.5 : 19)}px; }
        .pl .pl-plus { transition: transform .35s; flex-shrink: 0; width: 32px; height: 32px; border-radius: 50%; background: ${eau}; color: ${surEau}; display: inline-flex; align-items: center; justify-content: center; font-weight: 700; font-size: 20px; line-height: 1; font-family: ${CORPS}; }
        .pl.pl-fige *, .pl.pl-fige *::before, .pl.pl-fige *::after { animation: none !important; }
        .pl.pl-fige .pl-eau, .pl.pl-sansflux .pl-eau { stroke-dasharray: none; animation: none !important; }
        .pl.pl-sansflux .pl-eau { stroke-dasharray: none; }
        .pl.pl-sansflux .pl-flux { animation: none !important; }
        .pl.pl-fige .pl-carte, .pl.pl-fige .pl-carte::before, .pl.pl-fige .pl-aiguille, .pl.pl-fige .pl-valve, .pl.pl-fige .pl-valve-etape, .pl.pl-fige .pl-bouton { transition: none !important; }
        .pl.pl-fige .pl-rev { opacity: 1 !important; transform: none !important; }
        .pl.pl-fige .pl-valve-etape { transform: none !important; }
        .pl.pl-fige .pl-marq { width: auto; flex-wrap: wrap; justify-content: center; }
        .pl.pl-fige .pl-marq .pl-copie { display: none; }
        @media (prefers-reduced-motion: reduce) {
          .pl *, .pl *::before, .pl *::after { animation: none !important; transition: none !important; }
          .pl .pl-eau { stroke-dasharray: none; }
          .pl .pl-rev { opacity: 1 !important; transform: none !important; }
          .pl .pl-valve-etape { transform: none !important; }
          .pl .pl-marq { width: auto; flex-wrap: wrap; justify-content: center; }
          .pl .pl-marq .pl-copie { display: none; }
        }
      `}</style>

      {/* ── MENU (le tuyau du bas se remplit quand on défile) ── */}
      <nav aria-label="Menu principal" style={{ position: isPreview ? 'sticky' : 'fixed', top: 0, left: 0, right: 0, zIndex: 60, padding: mobile ? '8px 10px 0' : '12px 20px 0', pointerEvents: 'none' }}>
        <div style={{ pointerEvents: 'auto', maxWidth: 1240, margin: '0 auto', background: '#ffffff', borderRadius: 18, border: `2px solid ${nuit}`, boxShadow: `0 8px 24px ${rgba(nuit, 0.16)}`, position: 'relative', overflow: 'hidden' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, minHeight: mobile ? 58 : 66, padding: mobile ? '0 12px' : '0 22px' }}>
            <button type="button" onClick={() => { setMenuOuvert(false); racine.current?.scrollIntoView({ behavior: fige ? 'auto' : 'smooth', block: 'start' }); }}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: nuit, padding: 0, display: 'flex', alignItems: 'center', gap: 12, minWidth: 0, textAlign: 'left' }}>
              {logo}
              <span style={{ ...titreStyle, fontSize: px(mobile ? 19 : 22), whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{c.nom}</span>
            </button>
            {!navCompact && <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>{navDesktop.map(lienNav)}</div>}
            {!navCompact && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                {tel && <a href={lienTel(tel)} className="pl-lien" style={{ fontWeight: 700, fontSize: 15, textDecoration: 'none', whiteSpace: 'nowrap' }}>📞 {tel}</a>}
                {voir.contact && c.boutonPrincipal && <button type="button" className="pl-bouton" onClick={() => aller('contact')} style={{ ...bouton(), padding: '10px 18px', fontSize: px(14), whiteSpace: 'nowrap' }}>{c.boutonPrincipal}</button>}
              </div>
            )}
            {navCompact && (
              <button type="button" aria-label={menuOuvert ? 'Fermer le menu' : 'Ouvrir le menu'} aria-expanded={menuOuvert} onClick={() => setMenuOuvert(o => !o)}
                style={{ background: 'transparent', border: 'none', width: 46, height: 42, cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 5, flexShrink: 0 }}>
                {[0, 1, 2].map(i => <span key={i} style={{ display: 'block', width: 26, height: 3, background: nuit, borderRadius: 2 }} />)}
              </button>
            )}
          </div>
          {c.fxJauge && (
            <div aria-hidden="true" style={{ height: 7, background: `linear-gradient(180deg, ${cuivreClair}, ${cuivre} 50%, ${cuivreFonce})`, position: 'relative' }}>
              <span style={{ position: 'absolute', left: 0, top: 1.5, height: 4, width: 'calc(var(--p, 0) * 100%)', background: eau, borderRadius: 2 }} />
            </div>
          )}
          {navCompact && menuOuvert && (
            <div style={{ borderTop: `2px dashed ${bord}`, padding: '10px 16px 18px', display: 'flex', flexDirection: 'column', maxHeight: '72vh', overflowY: 'auto' }}>
              {([['accueil', c.navAccueil]] as [string, string][]).concat(menu).map(([id, nom]) => (
                <button key={id} type="button" onClick={() => aller(id)}
                  style={{ textAlign: 'left', background: 'none', border: 'none', borderBottom: `1px solid ${bord}`, cursor: 'pointer', color: nuit, fontFamily: CORPS, fontWeight: 600, fontSize: 16.5, padding: '14px 4px' }}>{actif === id ? '💧 ' : ''}{nom}</button>
              ))}
              {tel && <a href={lienTel(tel)} className="pl-lien" style={{ marginTop: 14, fontWeight: 700, fontSize: 18, textDecoration: 'none' }}>📞 {tel}</a>}
              {c.boutonPrincipal && <button type="button" className="pl-bouton" onClick={() => { setMenuOuvert(false); allerContact(); }} style={{ ...bouton(), marginTop: 16 }}>{c.boutonPrincipal}</button>}
            </div>
          )}
        </div>
      </nav>
      {!isPreview && <div style={{ height: mobile ? 66 : 78, background: accueilHaut }} />}

      {/* ── ACCUEIL (plan technique et cadre de tuyaux) ── */}
      <header data-ancre="accueil" style={{ position: 'relative', overflow: 'hidden', backgroundImage: `linear-gradient(rgba(255,255,255,.07) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.07) 1px, transparent 1px), linear-gradient(180deg, ${accueilHaut} 0%, ${accueilBas} 100%)`, backgroundSize: '30px 30px, 30px 30px, 100% 100%', padding: mobile ? `14px 10px ${tuyauxBas ? 100 : 34}px` : `26px 24px ${tuyauxBas ? 110 : 54}px`, marginTop: isPreview ? -66 : 0, paddingTop: isPreview ? (mobile ? 76 : 96) : undefined } as React.CSSProperties}>
        {c.fxTuyaux && (tuyauxBas
          ? (
            <div aria-hidden="true" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, display: 'flex', justifyContent: 'space-between', padding: mobile ? '0 18px' : '0 40px', pointerEvents: 'none' }}>
              <TuyauRetro id="g" hauteur={mobile ? 78 : 92} largeur={mobile ? 62 : 76} couleur={c.couleurTuyau} nuit={nuit} />
              <TuyauRetro id="d" hauteur={mobile ? 60 : 72} largeur={mobile ? 62 : 76} couleur={c.couleurTuyau} nuit={nuit} />
            </div>
          )
          : (
            <>
              <div aria-hidden="true" style={{ position: 'absolute', left: 14, bottom: 0, display: 'flex', alignItems: 'flex-end', gap: 14, pointerEvents: 'none' }}>
                <TuyauRetro id="g1" hauteur={300} largeur={92} couleur={c.couleurTuyau} nuit={nuit} />
                {largeur >= 1700 && <TuyauRetro id="g2" hauteur={190} largeur={92} couleur={c.couleurTuyau} nuit={nuit} />}
              </div>
              <div aria-hidden="true" style={{ position: 'absolute', right: 14, bottom: 0, display: 'flex', alignItems: 'flex-end', gap: 14, pointerEvents: 'none' }}>
                {largeur >= 1700 && <TuyauRetro id="d2" hauteur={230} largeur={92} couleur={c.couleurTuyau} nuit={nuit} />}
                <TuyauRetro id="d1" hauteur={160} largeur={92} couleur={c.couleurTuyau} nuit={nuit} />
              </div>
            </>
          ))}
        <div ref={panneauHero} style={{ position: 'relative', maxWidth: 1240, margin: '0 auto', background: '#ffffff', borderRadius: 38, boxShadow: `0 26px 60px ${rgba(nuit, 0.18)}`, overflow: 'hidden' }}>
          {cadre(tailleHero.w, tailleHero.h)}
          {c.fxBulles && !fige && (
            <div aria-hidden="true" style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none', zIndex: 1 }}>
              {bulles.map((b, i) => <span key={i} className="pl-bulle" style={{ left: `${b.x}%`, width: b.s, height: b.s, animationDuration: `${b.t}s`, animationDelay: `${b.d}s` }} />)}
            </div>
          )}
          <div style={{ position: 'relative', zIndex: 2, display: 'grid', gridTemplateColumns: hautLarge ? 'minmax(0, 1.05fr) minmax(0, 0.9fr) minmax(0, 0.75fr)' : 'minmax(0, 1fr)', gap: hautLarge ? 34 : 26, padding: mobile ? '36px 22px 36px' : hautLarge ? '56px 56px 52px' : '48px 44px 46px', alignItems: 'center' }}>
            <div style={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: 18, order: hautLarge ? 0 : 1 }}>
              <p style={{ margin: 0, display: 'inline-flex', alignItems: 'center', gap: 10, alignSelf: 'flex-start', background: eauPale, color: eau, fontWeight: 700, fontSize: mobile ? 12 : 13, letterSpacing: 2, textTransform: 'uppercase', padding: '7px 16px', borderRadius: 99 }}>
                <span aria-hidden="true" style={{ width: 9, height: 9, borderRadius: '50% 50% 50% 0', transform: 'rotate(-45deg)', background: cuivre, display: 'inline-block' }} />{c.surtitre}
              </p>
              <h1 style={{ ...titreStyle, margin: 0, fontSize: tailleTitre, lineHeight: 1.08, overflowWrap: 'anywhere' }}>{c.titre}</h1>
              {c.texte && <p style={{ margin: 0, fontSize: mobile ? 16 : 17.5, lineHeight: 1.7, color: doux, maxWidth: 540 }}>{c.texte}</p>}
              <div style={{ position: 'relative', paddingTop: c.fxGoutte && !fige ? 62 : 6 }}>
                {c.fxGoutte && !fige && (
                  <>
                    <svg aria-hidden="true" viewBox="0 0 80 44" width="80" height="44" style={{ position: 'absolute', left: 14, top: 0, overflow: 'visible' }}>
                      <path d="M0 12 H46 Q58 12 58 24 V32" fill="none" stroke={cuivreFonce} strokeWidth="13" strokeLinecap="round" />
                      <path d="M0 12 H46 Q58 12 58 24 V32" fill="none" stroke={cuivre} strokeWidth="9" strokeLinecap="round" />
                      <rect x="50" y="30" width="16" height="9" rx="2" fill={cuivreFonce} />
                    </svg>
                    <span className="pl-goutte" style={{ left: 14 + 58 - 7, top: 42 }} />
                  </>
                )}
                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
                  {c.boutonPrincipal && <button type="button" className={`pl-bouton${c.fxGoutte && !fige ? ' pl-mouille' : ''}`} style={bouton()} onClick={allerContact}>{c.boutonPrincipal}</button>}
                  {c.boutonSecondaire && voir.services && <button type="button" className="pl-bouton" style={bouton(true)} onClick={() => aller('services')}>{c.boutonSecondaire}</button>}
                </div>
              </div>
              {c.fxBoutonCalme && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <button type="button" onClick={changerCalme} role="switch" aria-checked={!calme} aria-label="Effets visuels"
                    style={{ position: 'relative', width: 54, height: 30, borderRadius: 99, border: `2.5px solid ${nuit}`, background: calme ? '#ffffff' : eau, cursor: 'pointer', padding: 0, flexShrink: 0 }}>
                    <span aria-hidden="true" style={{ position: 'absolute', top: 2.5, left: calme ? 3 : 25, width: 20, height: 20, borderRadius: '50%', background: nuit, transition: 'left .2s' }} />
                  </button>
                  <span style={{ fontSize: 13.5, fontWeight: 600, opacity: 0.75 }}>Effets {calme ? 'calmes' : 'actifs'}</span>
                </div>
              )}
            </div>
            <div style={{ minWidth: 0, order: hautLarge ? 0 : 0 }}>
              <div style={{ position: 'relative', height: hautPhoto, borderRadius: hautLarge ? '210px 28px 28px 28px' : '120px 24px 24px 24px', overflow: 'hidden', background: eauPale, border: `4px solid ${nuit}`, maxWidth: hautLarge ? 'none' : 520, margin: hautLarge ? 0 : '0 auto' }}>
                {c.photoAccueil
                  ? <img src={c.photoAccueil} alt="" loading="eager" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                  : <span aria-hidden="true" style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110 }}>🚰</span>}
              </div>
            </div>
            <div style={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: 18, order: hautLarge ? 2 : 2 }}>
              {pastilleUrgence}
              {reseaux}
            </div>
          </div>
        </div>
      </header>

      {/* ── BANDEAU DÉFILANT ── */}
      {c.fxBandeau && bandeau.length > 0 && (
        <div aria-hidden="true" style={{ background: nuit, overflow: 'hidden' }}>
          <div className="pl-marq" style={{ padding: '15px 0', color: '#ffffff', ...titreStyle, fontSize: px(mobile ? 16 : 20) }}>
            {[0, 1].map(copie => (
              <div key={copie} className={copie ? 'pl-copie' : undefined} style={{ display: 'flex', flexShrink: 0 }}>
                {bandeau.concat(bandeau).map((t, i) => <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: 22, paddingRight: 22, whiteSpace: 'nowrap' }}>{t}<span style={{ color: eau }}>💧</span></span>)}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── CHIFFRES ── */}
      {chiffres.length > 0 && (
        <div style={{ position: 'relative', background: fondA, padding: mobile ? '54px 16px 10px' : '84px 40px 14px' }}>
          <div style={{ maxWidth: 1100, margin: '0 auto', display: 'grid', gridTemplateColumns: mobile ? 'repeat(2, minmax(0, 1fr))' : `repeat(${chiffres.length}, minmax(0, 1fr))`, gap: mobile ? 16 : 24 }}>
            {chiffres.map((x, i) => (
              <div key={i} className="pl-rev" style={{ minWidth: 0, textAlign: 'center', padding: mobile ? '20px 8px' : '28px 12px', background: [eauPale, cuivrePale][i % 2], borderRadius: 24 }}>
                <p style={{ margin: 0, ...titreStyle, fontSize: px(mobile ? 34 : 50), lineHeight: 1.05, fontVariantNumeric: 'tabular-nums' }}><Compte valeur={x.valeur} actif={nombreAnime} /></p>
                <p style={{ margin: '8px 0 0', fontSize: mobile ? 14 : 16, fontWeight: 600, color: doux }}>{x.nom}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column' }}>
      {/* ── SERVICES (cartes qui se remplissent d'eau) ── */}
      {voir.services && section('services', FONDS.services, false, 1200, (
        <>
          {titreSection('Services', c.titreServices, c.texteServices)}
          <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'repeat(auto-fit, minmax(310px, 1fr))', gap: mobile ? 22 : 28 }}>
            {services.map((s, i) => (
              <div key={i} className="pl-rev" style={{ minWidth: 0, display: 'flex' }}>
                <div className="pl-carte" tabIndex={0} style={{ width: '100%', background: '#ffffff', border: `2px solid ${bord}`, borderRadius: 24, display: 'flex', flexDirection: 'column' }}>
                  {s.photo
                    ? <div style={{ height: 170, backgroundImage: urlCss(s.photo), backgroundSize: 'cover', backgroundPosition: 'center', position: 'relative' }} role="img" aria-label={s.titre}>
                      {s.etiquette && <span style={{ position: 'absolute', left: 14, top: 14, background: cuivre, color: surCuivre, fontSize: 12.5, fontWeight: 700, padding: '4px 12px', borderRadius: 99 }}>{s.etiquette}</span>}
                    </div>
                    : <div style={{ height: 120, background: i % 2 ? cuivrePale : eauPale, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, position: 'relative' }}>
                      <span aria-hidden="true">{s.emoji || '🔧'}</span>
                      {s.etiquette && <span style={{ position: 'absolute', left: 14, top: 14, background: cuivre, color: surCuivre, fontSize: 12.5, fontWeight: 700, padding: '4px 12px', borderRadius: 99 }}>{s.etiquette}</span>}
                    </div>}
                  <div style={{ padding: mobile ? '18px 20px 24px' : '22px 26px 28px' }}>
                    <h3 style={{ margin: 0, ...titreStyle, fontSize: px(22), lineHeight: 1.2 }}>{s.photo && s.emoji ? `${s.emoji} ` : ''}{s.titre}</h3>
                    {s.texte && <p style={{ margin: '8px 0 0', fontSize: 15.5, lineHeight: 1.65, color: doux }}>{s.texte}</p>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      ))}

      {/* ── MAISON EN COUPE ── */}
      {voir.maison && pieceActive && section('maison', FONDS.maison, false, 1180, (
        <>
          {titreSection('Ma maison', c.titreMaison, c.texteMaison)}
          <div className="pl-rev" style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'minmax(0, 1.25fr) minmax(0, 0.85fr)', gap: mobile ? 22 : 38, alignItems: 'center' }}>
            <div style={{ minWidth: 0, position: 'relative', background: eauPale, borderRadius: 28, border: `3px solid ${nuit}`, padding: mobile ? '10px 8px' : '18px 16px' }} className="pl-grille">
              <div style={{ position: 'relative', width: '100%', aspectRatio: '640 / 460' }}>
                <svg viewBox="0 0 640 460" role="img" aria-label={`Maison en coupe : ${pieceActive.nom}`} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
                  <rect x="0" y="330" width="640" height="130" fill={cuivrePale} />
                  <rect x="0" y="326" width="640" height="8" fill="#7bb87b" />
                  <polygon points="78,152 320,48 562,152" fill={cuivreFonce} stroke={nuit} strokeWidth="3" strokeLinejoin="round" />
                  <rect x="100" y="150" width="440" height="180" fill="#ffffff" stroke={nuit} strokeWidth="3" />
                  <line x1="100" y1="240" x2="540" y2="240" stroke={nuit} strokeWidth="3" />
                  <line x1="320" y1="150" x2="320" y2="330" stroke={rgba(nuit, 0.25)} strokeWidth="2" strokeDasharray="6 6" />
                  <rect x="100" y="330" width="440" height="112" fill={eauPale} stroke={nuit} strokeWidth="3" />
                  {/* fenêtres */}
                  <rect x="380" y="172" width="70" height="46" rx="4" fill={eauMoyen} stroke={nuit} strokeWidth="2.5" />
                  <rect x="380" y="262" width="70" height="46" rx="4" fill={eauMoyen} stroke={nuit} strokeWidth="2.5" />
                  <line x1="415" y1="172" x2="415" y2="218" stroke={nuit} strokeWidth="2" /><line x1="415" y1="262" x2="415" y2="308" stroke={nuit} strokeWidth="2" />
                  {/* cuisine : comptoir, évier, robinet */}
                  <rect x="116" y="288" width="190" height="38" rx="4" fill="#e6edf3" stroke={nuit} strokeWidth="2.5" />
                  <rect x="158" y="283" width="56" height="9" rx="3" fill={eauMoyen} stroke={nuit} strokeWidth="2" />
                  <path d="M200 283 V262 H186 V268" fill="none" stroke={nuit} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
                  {/* salle de bain : bain et robinet */}
                  <rect x="118" y="198" width="124" height="34" rx="14" fill="#ffffff" stroke={nuit} strokeWidth="2.5" />
                  <path d="M240 200 V176 H228 V182" fill="none" stroke={nuit} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
                  {/* extérieur : robinet mural */}
                  <rect x="552" y="286" width="22" height="14" rx="3" fill="#ffffff" stroke={nuit} strokeWidth="2.5" />
                  <circle cx="563" cy="278" r="8" fill="none" stroke={nuit} strokeWidth="2.5" />
                  <circle cx="610" cy="318" r="12" fill="#a5d3a5" stroke={nuit} strokeWidth="2" /><circle cx="626" cy="324" r="9" fill="#8ec58e" stroke={nuit} strokeWidth="2" />
                  {/* tuyaux de cuivre */}
                  {['M0 400 H410', 'M150 400 V300 H200 V292', 'M150 300 V210 H240', 'M466 400 H580 V308'].map(d => (
                    <g key={d}>
                      <path d={d} fill="none" stroke={cuivreFonce} strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
                      <path d={d} fill="none" stroke={cuivre} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
                    </g>
                  ))}
                  {/* chauffe-eau */}
                  <rect x="410" y="344" width="56" height="84" rx="12" fill="#ffffff" stroke={nuit} strokeWidth="3" />
                  <circle cx="438" cy="366" r="9" fill={eauPale} stroke={nuit} strokeWidth="2.5" /><line x1="438" y1="366" x2="443" y2="361" stroke={nuit} strokeWidth="2.5" />
                  <rect x="426" y="388" width="24" height="26" rx="4" fill={cuivrePale} stroke={nuit} strokeWidth="2" />
                  {/* eau qui coule dans la pièce choisie */}
                  <g>
                    <path d="M0 400 H150" fill="none" stroke={eau} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" className="pl-eau" strokeDasharray="10 14" />
                    <path d={EAU_PIECES[idxPiece] || EAU_PIECES[0]} key={idxPiece} fill="none" stroke={eau} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" className="pl-eau" strokeDasharray="10 14" />
                  </g>
                  <text x="12" y="388" fontSize="13" fontWeight="700" fill={nuit} fontFamily={CORPS}>Entrée d’eau</text>
                </svg>
                {pieces.map((p, i) => (
                  <button key={i} type="button" onClick={() => setPieceIdx(i)} aria-pressed={idxPiece === i} aria-label={`${p.nom} : voir les services`} title={p.nom}
                    className={idxPiece === i ? 'pl-point' : undefined}
                    style={{ position: 'absolute', left: `${(POS_PIECES[i].x / 640) * 100}%`, top: `${(POS_PIECES[i].y / 460) * 100}%`, transform: 'translate(-50%, -50%)', width: mobile ? 38 : 46, height: mobile ? 38 : 46, borderRadius: '50%', border: `3px solid ${nuit}`, background: idxPiece === i ? cuivre : '#ffffff', color: idxPiece === i ? surCuivre : nuit, cursor: 'pointer', padding: 0, fontSize: mobile ? 17 : 21, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <span aria-hidden="true">{p.emoji || i + 1}</span>
                  </button>
                ))}
              </div>
            </div>
            <div style={{ minWidth: 0 }} aria-live="polite">
              <div key={idxPiece} className={fige ? undefined : 'pl-entre'} style={{ background: '#ffffff', border: `2px solid ${nuit}`, borderRadius: 24, padding: mobile ? '22px 20px' : '30px 28px', boxShadow: `8px 8px 0 ${cuivre}` }}>
                <p style={{ margin: 0, ...titreStyle, fontSize: px(mobile ? 26 : 32), lineHeight: 1.1 }}>{pieceActive.emoji} {pieceActive.nom}</p>
                {pieceActive.texte && <p style={{ margin: '10px 0 0', fontSize: 16, lineHeight: 1.65, color: doux }}>{pieceActive.texte}</p>}
                {lignes(pieceActive.services, 8, 80).length > 0 && (
                  <ul style={{ listStyle: 'none', margin: '16px 0 0', padding: 0, display: 'grid', gap: 8 }}>
                    {lignes(pieceActive.services, 8, 80).map((x, k) => <li key={k} style={{ display: 'flex', gap: 10, fontSize: 15.5 }}><span aria-hidden="true" style={{ color: eau, fontWeight: 800 }}>💧</span><span>{x}</span></li>)}
                  </ul>
                )}
                {pieceActive.conseil && <p style={{ margin: '16px 0 0', background: cuivrePale, borderLeft: `5px solid ${cuivre}`, borderRadius: '4px 12px 12px 4px', padding: '12px 16px', fontSize: 15, lineHeight: 1.6 }}><strong>Le conseil du plombier : </strong>{pieceActive.conseil}</p>}
                {voir.contact && c.boutonMaison && <button type="button" className="pl-bouton" onClick={() => { setPieceChoisie(pieceActive.nom); setProblemeChoisi(null); aller('contact'); }} style={{ ...bouton(), marginTop: 22, width: '100%' }}>{c.boutonMaison}</button>}
              </div>
            </div>
          </div>
        </>
      ))}

      {/* ── MANOMÈTRE : QUEL EST VOTRE PROBLÈME ? ── */}
      {voir.diagnostic && section('diagnostic', FONDS.diagnostic, true, 1150, (
        <>
          {titreSection('Diagnostic', c.titreDiag, c.texteDiag, true)}
          <div className="pl-rev" style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'minmax(0, 1fr) minmax(0, 1fr)', gap: mobile ? 28 : 46, alignItems: 'center' }}>
            <div style={{ minWidth: 0 }} role="group" aria-label="Choisir un problème">
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                {problemes.map((p, i) => (
                  <button key={i} type="button" aria-pressed={probIdx === i} onClick={() => setProbIdx(probIdx === i ? -1 : i)} style={puce(probIdx === i, true)}>
                    {p.emoji ? `${p.emoji} ` : ''}{p.nom}
                  </button>
                ))}
              </div>
            </div>
            <div style={{ minWidth: 0, background: rgba('#ffffff', 0.06), border: `2px solid ${rgba('#ffffff', 0.2)}`, borderRadius: 28, padding: mobile ? '20px 16px 24px' : '28px 26px 30px', textAlign: 'center' }}>
              <svg viewBox="0 0 300 190" role="img" aria-label={probleme ? `Manomètre : ${c.niveaux[probleme.niveau]}` : 'Manomètre au repos'} style={{ width: '100%', maxWidth: 360, height: 'auto', overflow: 'visible' }}>
                <path d={arc(-180, -120)} fill="none" stroke={eau} strokeWidth="24" />
                <path d={arc(-120, -60)} fill="none" stroke={cuivre} strokeWidth="24" />
                <path d={arc(-60, 0)} fill="none" stroke={ALERTE} strokeWidth="24" />
                {Array.from({ length: 13 }).map((_, k) => {
                  const a = -180 + k * 15;
                  return <line key={k} x1={pt(a, 92).split(' ')[0]} y1={pt(a, 92).split(' ')[1]} x2={pt(a, 84).split(' ')[0]} y2={pt(a, 84).split(' ')[1]} stroke="#ffffff" strokeWidth={k % 4 === 0 ? 3 : 1.6} opacity="0.7" />;
                })}
                <g className="pl-aiguille" style={{ transform: `rotate(${angleAiguille}deg)`, transformOrigin: '150px 160px' }}>
                  <path d="M150 160 L238 160" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" />
                  <path d="M150 156 L238 160 L150 164 Z" fill="#ffffff" />
                </g>
                <circle cx="150" cy="160" r="12" fill="#ffffff" stroke={nuit} strokeWidth="4" />
                <text x="26" y="184" fontSize="12" fontWeight="700" fill="#ffffff" fontFamily={CORPS} opacity="0.85">{c.niveaux[2]}</text>
                <text x="274" y="184" fontSize="12" fontWeight="700" fill="#ffffff" fontFamily={CORPS} textAnchor="end" opacity="0.85">{c.niveaux[0]}</text>
              </svg>
              <div aria-live="polite" style={{ marginTop: 10, minHeight: 70 }}>
                {probleme
                  ? (
                    <div className={fige ? undefined : 'pl-entre'} key={probIdx}>
                      <p style={{ margin: 0, ...titreStyle, fontSize: px(mobile ? 22 : 26) }}><span style={{ color: [ALERTE, cuivreClair, eauMoyen][probleme.niveau] }}>● </span>{c.niveaux[probleme.niveau]}</p>
                      {probleme.conseil && <p style={{ margin: '8px 0 0', fontSize: 15, lineHeight: 1.6, opacity: 0.92 }}>{probleme.conseil}</p>}
                      {voir.contact && c.boutonDiag && <button type="button" className="pl-bouton" onClick={() => { setProblemeChoisi({ nom: probleme.nom, niveau: c.niveaux[probleme.niveau] }); setPieceChoisie(''); aller('contact'); }} style={{ ...bouton(), marginTop: 14, background: cuivre, borderColor: cuivre, color: surCuivre }}>{c.boutonDiag}</button>}
                    </div>
                  )
                  : <p style={{ margin: '12px 0 0', fontSize: 15, opacity: 0.85 }}>Choisissez une situation : l’aiguille se déplace.</p>}
              </div>
            </div>
          </div>
        </>
      ))}

      {/* ── RÉALISATIONS ── */}
      {voir.projets && section('projets', FONDS.projets, false, 1200, (
        <>
          {titreSection('Réalisations', c.titreProjets, c.texteProjets)}
          {categories.length > 1 && (
            <div className="pl-rev" style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center', marginBottom: mobile ? 24 : 36 }} role="group" aria-label="Filtrer les réalisations">
              <button type="button" aria-pressed={filtre === ''} onClick={() => setFiltre('')} style={puce(filtre === '')}>Tout</button>
              {categories.map(k => <button key={k} type="button" aria-pressed={filtre === k} onClick={() => setFiltre(k)} style={puce(filtre === k)}>{k}</button>)}
            </div>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'repeat(auto-fit, minmax(340px, 1fr))', gap: mobile ? 22 : 28 }}>
            {projetsVus.map((p, i) => (
              <figure key={`${p.titre}-${i}`} className="pl-rev" style={{ margin: 0, minWidth: 0 }}>
                <div style={{ position: 'relative', height: mobile ? 250 : 300, borderRadius: i % 2 ? '28px 28px 28px 96px' : '96px 28px 28px 28px', overflow: 'hidden', border: `3px solid ${nuit}`, background: eauPale }}>
                  {p.photoAvant
                    ? <AvantApres avant={p.photoAvant} apres={p.photo} nom={p.titre} nuit={nuit} creme={fond} />
                    : <div role="img" aria-label={p.titre} style={{ position: 'absolute', inset: 0, backgroundImage: urlCss(p.photo), backgroundSize: 'cover', backgroundPosition: 'center' }} />}
                </div>
                <figcaption style={{ padding: '14px 6px 0' }}>
                  {p.categorie && <span style={{ display: 'inline-block', fontSize: 12.5, fontWeight: 700, color: eau, background: eauPale, borderRadius: 99, padding: '3px 12px' }}>{p.categorie}</span>}
                  <p style={{ margin: '8px 0 0', ...titreStyle, fontSize: px(21) }}>{p.titre}</p>
                  {p.texte && <p style={{ margin: '4px 0 0', fontSize: 15, color: doux, lineHeight: 1.6 }}>{p.texte}</p>}
                </figcaption>
              </figure>
            ))}
          </div>
        </>
      ))}

      {/* ── VALVE À TOURNER ── */}
      {voir.valve && section('valve', FONDS.valve, true, 1000, (
        <div className="pl-rev" style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'auto minmax(0, 1fr)', gap: mobile ? 26 : 56, alignItems: 'center', textAlign: mobile ? 'center' : 'left' }}>
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <button type="button" role="switch" aria-checked={valveOuverte} aria-label={valveOuverte ? 'Fermer la valve' : 'Ouvrir la valve'} onClick={() => setValveOuverte(v => !v)}
              style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: 14, borderRadius: '50%', display: 'block' }}>
              <span className="pl-valve" style={{ display: 'block', transform: valveOuverte ? 'rotate(720deg)' : 'rotate(0deg)' }}>
                <Valve taille={mobile ? 170 : 220} couleur={melange(cuivre, '#ffffff', 0.78)} fond={nuit} trait={nuit} />
              </span>
            </button>
          </div>
          <div style={{ minWidth: 0 }}>
            <h2 style={{ ...titreStyle, margin: 0, fontSize: px(mobile ? 34 : 50), lineHeight: 1.1 }}>{c.titreValve}</h2>
            <p aria-live="polite" style={{ margin: '14px 0 0', fontSize: mobile ? 17 : 20, lineHeight: 1.6 }}>{valveOuverte ? c.texteValveOuvert : c.texteValveFerme}</p>
            <div aria-hidden="true" style={{ margin: '22px 0 0', height: 16, borderRadius: 8, background: `linear-gradient(180deg, ${cuivreClair}, ${cuivre} 45%, ${cuivreFonce})`, position: 'relative', overflow: 'hidden' }}>
              <div style={{ position: 'absolute', left: 0, top: 5, height: 6, width: valveOuverte ? '100%' : '0%', transition: fige ? 'none' : 'width 1.6s ease', backgroundImage: `repeating-linear-gradient(90deg, #ffffff 0 14px, ${eauMoyen} 14px 28px)` }} className="pl-flux" />
            </div>
            {valveOuverte && voir.contact && c.boutonValve && (
              <button type="button" className={`pl-bouton${fige ? '' : ' pl-entre'}`} onClick={allerContact} style={{ ...bouton(), marginTop: 22, background: '#ffffff', color: nuit, borderColor: '#ffffff' }}>{c.boutonValve}</button>
            )}
          </div>
        </div>
      ))}

      {/* ── ÉTAPES (valves qui tournent) ── */}
      {voir.etapes && section('etapes', FONDS.etapes, false, 1150, (
        <>
          {titreSection('Étapes', c.titreEtapes, c.texteEtapes)}
          <div style={{ position: 'relative', display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : `repeat(${etapes.length}, minmax(0, 1fr))`, gap: mobile ? 26 : 22 }}>
            {!mobile && <div aria-hidden="true" style={{ position: 'absolute', left: `${50 / etapes.length}%`, right: `${50 / etapes.length}%`, top: 34, height: 12, borderRadius: 6, background: `linear-gradient(180deg, ${cuivreClair}, ${cuivre} 45%, ${cuivreFonce})` }}><div className="pl-flux" style={{ position: 'absolute', left: 0, right: 0, top: 4, height: 4, backgroundImage: `repeating-linear-gradient(90deg, ${eauMoyen} 0 12px, transparent 12px 26px)` }} /></div>}
            {etapes.map((e, i) => (
              <div key={i} className="pl-rev" style={{ minWidth: 0, textAlign: mobile ? 'left' : 'center', display: mobile ? 'flex' : 'block', gap: 16, alignItems: 'flex-start', position: 'relative' }}>
                <span style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 70, height: 70, flexShrink: 0, background: '#ffffff', borderRadius: '50%' }}>
                  <span className="pl-valve-etape" style={{ display: 'block' }}><Valve taille={64} couleur={cuivre} fond="#ffffff" trait={nuit} /></span>
                  <span style={{ position: 'absolute', ...titreStyle, fontSize: 17, color: nuit, background: '#ffffff', width: 28, height: 28, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', border: `2px solid ${nuit}` }}>{i + 1}</span>
                </span>
                <div style={{ minWidth: 0, marginTop: mobile ? 0 : 14 }}>
                  <h3 style={{ margin: 0, ...titreStyle, fontSize: px(21) }}>{e.titre}</h3>
                  {e.texte && <p style={{ margin: '8px 0 0', fontSize: 15.5, lineHeight: 1.65, color: doux }}>{e.texte}</p>}
                </div>
              </div>
            ))}
          </div>
        </>
      ))}

      {/* ── ÉQUIPE ── */}
      {voir.equipe && section('equipe', FONDS.equipe, false, 1100, (
        <>
          {titreSection('Équipe', c.titreEquipe, c.texteEquipe)}
          <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'repeat(auto-fit, minmax(260px, 1fr))', gap: mobile ? 22 : 28 }}>
            {equipe.map((g, i) => (
              <div key={i} className="pl-rev pl-carte" style={{ minWidth: 0, background: '#ffffff', border: `2px solid ${bord}`, borderRadius: 26, padding: mobile ? '26px 18px' : '32px 24px', textAlign: 'center' }}>
                <div style={{ width: 112, height: 112, borderRadius: '50% 50% 50% 12%', margin: '0 auto', border: `4px solid ${[eau, cuivre][i % 2]}`, overflow: 'hidden', background: eauPale, display: 'flex', alignItems: 'center', justifyContent: 'center', ...titreStyle, fontSize: 44 }}>
                  {g.photo ? <img src={g.photo} alt={g.nom} loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} /> : <span aria-hidden="true">{g.nom.trim().charAt(0).toUpperCase()}</span>}
                </div>
                <h3 style={{ margin: '16px 0 0', ...titreStyle, fontSize: px(21) }}>{g.nom}</h3>
                {g.role && <p style={{ margin: '4px 0 0', fontSize: 14.5, fontWeight: 700, color: eau }}>{g.role}</p>}
                {g.texte && <p style={{ margin: '10px 0 0', fontSize: 15.5, lineHeight: 1.6, color: doux }}>{g.texte}</p>}
              </div>
            ))}
          </div>
        </>
      ))}

      {/* ── AVIS ── */}
      {voir.avis && section('avis', FONDS.avis, false, 1200, (
        <>
          {titreSection('Témoignages', c.titreAvis, c.texteAvis)}
          <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'repeat(auto-fit, minmax(300px, 1fr))', gap: mobile ? 22 : 28 }}>
            {avis.map((a, i) => (
              <figure key={i} className="pl-rev" style={{ margin: 0, minWidth: 0 }}>
                <div className="pl-carte" style={{ background: '#ffffff', borderRadius: '30px 30px 30px 6px', padding: mobile ? '24px 20px' : '30px 28px', border: `2px solid ${bord}` }}>
                  {etoiles(a.note)}
                  <blockquote style={{ margin: '14px 0 0', fontSize: 17, lineHeight: 1.7 }}>« {a.citation} »</blockquote>
                  <figcaption style={{ marginTop: 16, fontSize: 15, fontWeight: 600 }}><strong style={{ fontFamily: TITRE }}>{a.nom}</strong>{a.detail ? ` — ${a.detail}` : ''}</figcaption>
                </div>
              </figure>
            ))}
          </div>
        </>
      ))}

      {/* ── FAQ ── */}
      {voir.faq && section('faq', FONDS.faq, false, 860, (
        <>
          {titreSection('FAQ', c.titreFaq, c.texteFaq)}
          <div className="pl-rev" style={{ display: 'grid', gap: 14 }}>
            {faq.map((f, i) => {
              const ouverte = faqOuverte === i;
              return (
                <div key={i} style={{ background: [eauPale, cuivrePale][i % 2], borderRadius: 20 }}>
                  <button type="button" className="pl-faq-q" aria-expanded={ouverte} aria-controls={`pl-faq-${i}`} onClick={() => setFaqOuverte(ouverte ? -1 : i)}>
                    <span>{f.question}</span><span className="pl-plus" aria-hidden="true" style={{ transform: ouverte ? 'rotate(135deg)' : 'none' }}>+</span>
                  </button>
                  {ouverte && f.reponse && <p id={`pl-faq-${i}`} className={fige ? undefined : 'pl-entre'} style={{ margin: 0, padding: '0 20px 20px', fontSize: 16.5, lineHeight: 1.7, color: doux }}>{f.reponse}</p>}
                </div>
              );
            })}
          </div>
        </>
      ))}

      {/* ── CONTACT ET HORAIRES ── */}
      {voir.contact && section('contact', FONDS.contact, false, 1200, (
        <>
          {titreSection('Contact', c.titreContact, c.texteContact)}
          {(pieceChoisie || problemeChoisi) && (
            <div className="pl-rev" style={{ background: '#ffffff', border: `2px solid ${nuit}`, borderRadius: 18, padding: mobile ? '14px 16px' : '16px 22px', marginBottom: 22, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap', boxShadow: `5px 5px 0 ${cuivre}` }}>
              <span style={{ fontWeight: 600, overflowWrap: 'anywhere' }}>{pieceChoisie ? `🏠 Pièce : ${pieceChoisie}` : `💧 Problème : ${problemeChoisi ? `${problemeChoisi.nom} (${problemeChoisi.niveau})` : ''}`}</span>
              <button type="button" onClick={() => { setPieceChoisie(''); setProblemeChoisi(null); }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: nuit, textDecoration: 'underline', fontFamily: CORPS, fontWeight: 700, fontSize: 14 }}>Retirer</button>
            </div>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: mobile || (horaires.length === 0 && !adresse && !tel && !zone) ? 'minmax(0, 1fr)' : 'minmax(0, 1.2fr) minmax(0, 0.8fr)', gap: mobile ? 24 : 30, alignItems: 'start' }}>
            <div className="pl-rev" style={{ background: '#ffffff', borderRadius: 28, padding: mobile ? '24px 14px' : '36px 34px', boxShadow: `0 12px 30px ${rgba(nuit, 0.1)}`, border: `2px solid ${bord}`, minWidth: 0 }}>
              <AddonContactVitrine
                isMobile={mobile}
                theme={{ ...themeAddon, taille: 'grand' }}
                data={{
                  titre: '',
                  champs: champsContact,
                  boutonTexte: c.boutonContact,
                  messageSuccesTitre: c.succesTitre,
                  messageSuccesTexte: c.succesTexte,
                  messageSuccesEmoji: '💧',
                  endpoint: '/api/vitrines-contact',
                  vendeurId: vendeurId || 0,
                  templateId: 'vitrine-plombier',
                  composerMessage: composerContact,
                }}
              />
            </div>
            {(horaires.length > 0 || adresse || tel || zone) && (
              <div className="pl-rev" style={{ background: nuit, color: surNuit, borderRadius: 28, padding: mobile ? '24px 20px' : '30px 28px', minWidth: 0 }}>
                {horaires.length > 0 && (
                  <>
                    <h3 style={{ margin: '0 0 12px', ...titreStyle, fontSize: px(21) }}>{c.libelleHoraires}</h3>
                    <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 8, fontSize: 15.5, opacity: 0.92 }}>{horaires.map((h, i) => <li key={i} style={{ borderBottom: `1px dashed ${rgba(surNuit, 0.3)}`, paddingBottom: 8 }}>{h}</li>)}</ul>
                  </>
                )}
                {zone && <p style={{ margin: horaires.length ? '18px 0 0' : 0, lineHeight: 1.6 }}>🗺 <strong>Zone de service :</strong> {zone}</p>}
                {adresse && <p style={{ margin: '12px 0 0', lineHeight: 1.6 }}>📍 {adresse}</p>}
                {tel && <p style={{ margin: '10px 0 0', fontWeight: 700 }}>📞 <a href={lienTel(tel)} className="pl-lien">{tel}</a></p>}
              </div>
            )}
          </div>
        </>
      ))}

      </div>

      {/* ── RÉSERVATION ET ABONNEMENT (add-ons) ── */}
      <AddonsReservationVitrine siteId={siteId} reservationActive={reservationActive} abonnementActif={abonnementActif}
        idReservation="pl-reserver" idAbonnement="pl-abonnements" theme={themeAddon} />

      {/* ── PUB SPONSOR (add-on) ── */}
      {pubActive && !!vendeurId && (
        <div style={{ background: fond, padding: '10px 16px 34px' }}>
          <div style={{ maxWidth: 1100, margin: '0 auto', background: '#ffffff', borderRadius: 22, boxShadow: `0 8px 20px ${rgba(nuit, 0.08)}`, padding: 16 }}>
            <AddonPubSponsor theme={themeAddon} data={{ siteId: vendeurId, gestionnaireId: vendeurId, pubActive, categorieSite: 'general', titreLabel: 'Nos partenaires' }} />
          </div>
        </div>
      )}

      {/* ── PIED DE PAGE ── */}
      <footer style={{ position: 'relative', background: nuit, color: surNuit, padding: mobile ? '64px 16px 96px' : '84px 40px 90px' }}>
        {tuyau()}
        <div style={{ maxWidth: 1300, margin: '0 auto' }}>
          {!!vendeurId && (
            <div style={{ maxWidth: 900, margin: '0 0 36px' }}>
              <BoutiqueInfolettre gestionnaireId={vendeurId} couleur={eau}
                theme={{ titre: '#ffffff', doux: 'rgba(255,255,255,.78)', bord: 'rgba(255,255,255,.4)', champFond: '#ffffff', champBord: 'rgba(255,255,255,.6)', champTexte: '#111111', boutonTexte: texteSur(eau) }} />
            </div>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'minmax(0, 1.2fr) minmax(0, 1fr) minmax(0, 1fr)', gap: mobile ? 26 : 40, alignItems: 'start' }}>
            <div>
              <p style={{ margin: 0, ...titreStyle, fontSize: px(mobile ? 24 : 28) }}>💧 {c.nom}</p>
              <div style={{ marginTop: 14, fontSize: 15.5, lineHeight: 1.7, color: rgba(surNuit, 0.82) }}>
                {adresse && <p style={{ margin: 0 }}>{adresse}</p>}
                {tel && <p style={{ margin: 0 }}><a href={lienTel(tel)} className="pl-lien">{tel}</a></p>}
                {c.courriel && <p style={{ margin: 0, overflowWrap: 'anywhere' }}><a href={`mailto:${c.courriel}`} className="pl-lien">{c.courriel}</a></p>}
              </div>
            </div>
            {liens.length > 0 && (
              <div>
                <p style={{ margin: '0 0 10px', fontWeight: 700, fontSize: 13, letterSpacing: 2, textTransform: 'uppercase', color: cuivreClair }}>{c.libelleSuivre}</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 16 }}>
                  {liens.map((l, i) => <a key={i} href={l.url} target="_blank" rel="noopener noreferrer" className="pl-lien" style={{ textDecoration: 'none', color: surNuit }}>{l.nom} ↗</a>)}
                </div>
              </div>
            )}
            <div style={{ fontSize: 14.5, lineHeight: 1.6, color: rgba(surNuit, 0.78) }}>
              <p style={{ margin: 0 }}>© {new Date().getFullYear()} {c.nom}{c.piedDePage ? ` — ${c.piedDePage}` : ''}</p>
              {mention && <p style={{ margin: '6px 0 0', overflowWrap: 'anywhere' }}>{mention}</p>}
              {!cacherBadge && <p style={{ margin: '6px 0 0', fontSize: 13, opacity: 0.8 }}>Propulsé par <strong>e-Vend Studio</strong></p>}
            </div>
          </div>
        </div>
      </footer>

      {/* ── WHATSAPP (bouton flottant) ET BOUTON « EFFETS » ── */}
      <div style={{ position: isPreview ? 'sticky' : 'fixed', bottom: 0, left: 0, right: 0, height: 0, zIndex: 70 }}>
        {c.fxBoutonCalme && (
          <button type="button" onClick={changerCalme} aria-pressed={calme} aria-label={calme ? 'Effets visuels désactivés. Toucher pour les réactiver.' : 'Effets visuels activés. Toucher pour les désactiver.'}
            style={{ position: 'absolute', left: 12, bottom: 12, background: '#ffffff', color: nuit, border: `2.5px solid ${nuit}`, borderRadius: 99, boxShadow: `0 6px 16px ${rgba(nuit, 0.25)}`, padding: '8px 16px', cursor: 'pointer', fontFamily: CORPS, fontWeight: 700, fontSize: 13, whiteSpace: 'nowrap' }}>
            💧 Effets : {calme ? 'calmes' : 'actifs'}
          </button>
        )}
        {lienWhatsapp && (
          <a href={lienWhatsapp} target="_blank" rel="noopener noreferrer" aria-label="Écrire sur WhatsApp"
            style={{ position: 'absolute', right: 14, bottom: 14, width: 58, height: 58, borderRadius: '50%', background: '#25d366', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', border: `2.5px solid ${nuit}`, boxShadow: `0 6px 16px ${rgba(nuit, 0.3)}` }}>
            <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true"><path fill="currentColor" d="M16 3C9.4 3 4 8.3 4 14.9c0 2.3.7 4.5 1.9 6.4L4 29l7.9-1.8c1.8 1 3.9 1.5 6.1 1.5 6.6 0 12-5.3 12-11.9S22.6 3 16 3zm0 21.8c-1.9 0-3.8-.5-5.4-1.5l-.4-.2-4.1.9.9-4-.3-.4a9.8 9.8 0 0 1-1.5-5.2C5.2 9.6 10 5 16 5s10.8 4.6 10.8 9.9S22 24.8 16 24.8zm5.4-7.3c-.3-.1-1.8-.9-2.1-1-.3-.1-.5-.1-.7.1-.2.3-.8 1-1 1.2-.2.2-.4.2-.7.1-.3-.1-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6.1-.1.3-.4.4-.5.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5-.1-.1-.7-1.6-.9-2.2-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.3-.7.3-1.3.2-1.4-.1-.1-.3-.2-.6-.3z" /></svg>
          </a>
        )}
      </div>
    </div>
  );
}