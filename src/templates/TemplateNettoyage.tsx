// CHEMIN : src/templates/TemplateNettoyage.tsx
// e-Vend Studio — Template « Nettoyage » (vitrine-nettoyage)
// Pour une entreprise de nettoyage sur place : résidentiel (ménage, grand ménage, après déménagement, Airbnb…)
// et commercial (bureaux, commerces, cliniques, entrepôts, conciergerie).
// Effets : buée sur la vitre qu'on essuie avec la souris ou le doigt (étincelles), bulles, interrupteur Résidence / Commerce
// avec « coup de balai », estimateur de soumission en direct, comparateur avant / après et listes de contrôle qui se cochent.
// TOUT est configurable par le gestionnaire (prix, questions, services, textes, couleurs, effets).
// Le contenu est enregistré dans config.nettoyage du site.
// Les demandes arrivent dans la MESSAGERIE du tableau de bord (aucun courriel envoyé au nom de la plateforme).
// Add-ons branchés ici : Contact, Réservation/Abonnement, Pub sponsor, « Cacher Propulsé par », Infolettre.
// Les politiques sont ajoutées sous le site par SitePreview (PolitiquesVitrine).
// Tout le contenu est affiché comme du TEXTE (jamais en HTML), les nombres sont bornés et les adresses validées.

import React, { useEffect, useRef, useState } from 'react';
import AddonContactVitrine from '../addons/contact/AddonContactVitrine';
import AddonPubSponsor from '../addons/pub-sponsor/AddonPubSponsor';
import AddonsReservationVitrine, { PropsReservationVitrine } from '../addons/vitrine/AddonsReservationVitrine';
import BoutiqueInfolettre from '../components/BoutiqueInfolettre';
import { completer, lienWeb, pex, texteSur, useCacherBadge, useLargeur, voile } from './communVitrine';

// ─── TYPES ─────────────────────────────────────────────────────────

export type PoliceNettoyage = 'poppins' | 'nunito' | 'fraunces';
export type SectionNet = 'services' | 'estimateur' | 'avantapres' | 'etapes' | 'engagements' | 'zones' | 'avis' | 'faq' | 'contact';
export type ModeNet = 'residentiel' | 'commercial';
export type ModePrix = 'calcule' | 'soumission';
export type AffichagePrix = 'fourchette' | 'exact' | 'apartir';

export interface ServiceNet {
  nom: string; emoji: string; type: ModeNet; description: string; inclus: string; mode: ModePrix; enLigne: boolean;
  prixBase: number; prixChambre: number; prixSdb: number; prixPi2: number; minimum: number;
  qChambres: boolean; qSdb: boolean; qSuperficie: boolean; qFrequence: boolean; qOptions: boolean;
}
export interface FrequenceNet { nom: string; ajustement: number; }
export interface OptionNet { nom: string; prix: number; pour: 'tous' | ModeNet; }
export interface PaireNet { titre: string; legende: string; photoAvant: string; photoApres: string; }
export interface EtapeNet { titre: string; texte: string; }
export interface EngagementNet { emoji: string; titre: string; texte: string; }
export interface AvisNet { citation: string; nom: string; detail: string; note: number; }
export interface FaqNet { question: string; reponse: string; }
export interface ChiffreNet { valeur: string; nom: string; }
export interface LienNet { nom: string; url: string; }

export interface ConfigNettoyage {
  nom: string;
  surtitre: string;
  titre: string;
  introResidentiel: string;
  introCommercial: string;
  libelleResidentiel: string;
  libelleCommercial: string;
  modeDefaut: ModeNet;
  boutonPrincipal: string;
  boutonSecondaire: string;
  photoAccueil: string;
  photoAccueilCommerce: string;
  voileAccueil: number;
  chiffres: ChiffreNet[];

  titreServices: string;
  texteServices: string;
  services: ServiceNet[];
  badgeEnLigne: string;
  badgeSoumission: string;
  boutonReserver: string;
  boutonSoumission: string;

  titreEstimateur: string;
  texteEstimateur: string;
  devise: string;
  affichage: AffichagePrix;
  ecart: number;
  detailEstimation: boolean;
  noteEstimation: string;
  superficieMin: number;
  superficieMax: number;
  frequences: FrequenceNet[];
  options: OptionNet[];
  boutonEstimateur: string;

  titreAvant: string;
  texteAvant: string;
  paires: PaireNet[];

  titreEtapes: string;
  texteEtapes: string;
  etapes: EtapeNet[];

  titreEngagements: string;
  texteEngagements: string;
  engagements: EngagementNet[];

  titreZones: string;
  texteZones: string;
  zones: string;

  titreAvis: string;
  texteAvis: string;
  avis: AvisNet[];

  titreFaq: string;
  texteFaq: string;
  faq: FaqNet[];

  titreContact: string;
  texteContact: string;
  boutonContact: string;
  succesTitre: string;
  succesTexte: string;
  sujets: string[];

  whatsapp: string;
  messageWhatsapp: string;
  adresse: string;
  telephone: string;
  courriel: string;
  liens: LienNet[];

  // Effets (tout est réglable)
  animations: boolean;
  fxBuee: boolean;
  fxBueeForce: number;
  fxBulles: boolean;
  fxBullesNombre: number;
  fxEtincelles: boolean;
  fxCoche: boolean;
  fxBalai: boolean;
  fxApparition: boolean;
  fxBoutonCalme: boolean;
  fxCalmeDefaut: boolean;

  police: PoliceNettoyage;
  couleurFond: string;
  couleurSurface: string;
  couleurTexte: string;
  couleurMarine: string;
  couleurAccent: string;
  couleurEtincelle: string;

  sections: Record<SectionNet, boolean>;
  piedDePage: string;
}

export const POLICES_NETTOYAGE: Record<PoliceNettoyage, { nom: string; famille: string; lien: string; echelle: number }> = {
  poppins: { nom: 'Poppins (moderne et nette)', famille: "'Poppins', 'Segoe UI', system-ui, sans-serif", lien: 'Poppins:wght@500;600;700', echelle: 0.94 },
  nunito: { nom: 'Nunito (ronde et chaleureuse)', famille: "'Nunito', 'Segoe UI', system-ui, sans-serif", lien: 'Nunito:wght@600;800', echelle: 1.04 },
  fraunces: { nom: 'Fraunces (élégante, avec empattements)', famille: "'Fraunces', Georgia, 'Times New Roman', serif", lien: 'Fraunces:wght@600;700', echelle: 0.98 },
};

export const SECTIONS_NETTOYAGE: [SectionNet, string][] = [
  ['services', 'Services'], ['estimateur', 'Estimateur de soumission'], ['avantapres', 'Avant / après'], ['etapes', 'Comment ça marche'],
  ['engagements', 'Nos engagements'], ['zones', 'Zones desservies'], ['avis', 'Témoignages'], ['faq', 'Questions fréquentes'], ['contact', 'Contact (formulaire)'],
];

const svc = (s: Partial<ServiceNet>): ServiceNet => ({
  nom: '', emoji: '🧹', type: 'residentiel', description: '', inclus: '', mode: 'calcule', enLigne: false,
  prixBase: 0, prixChambre: 0, prixSdb: 0, prixPi2: 0, minimum: 0,
  qChambres: false, qSdb: false, qSuperficie: false, qFrequence: true, qOptions: true, ...s,
});

export const CONFIG_NETTOYAGE_DEFAUT: ConfigNettoyage = {
  nom: 'Éclat Nettoyage',
  surtitre: 'Nettoyage résidentiel et commercial',
  titre: 'Un nettoyage impeccable, à chaque visite.',
  introResidentiel: 'Votre chez-vous propre et accueillant : ménage régulier, grand ménage, déménagement et locations courte durée. Une équipe de confiance, du matériel fourni.',
  introCommercial: 'Bureaux, commerces, cliniques et entrepôts : un entretien fiable, des horaires qui s’adaptent à vos activités et un suivi simple.',
  libelleResidentiel: 'Résidence',
  libelleCommercial: 'Commerce',
  modeDefaut: 'residentiel',
  boutonPrincipal: 'Obtenir mon estimation',
  boutonSecondaire: 'Voir les services',
  // Photos d'exemple libres de droits (Pexels, usage commercial permis) : à remplacer par les vôtres
  photoAccueil: pex(4008518, 1600),
  photoAccueilCommerce: pex(38767972, 1600),
  voileAccueil: 55,
  chiffres: [{ valeur: '2 500+', nom: 'nettoyages réalisés' }, { valeur: '4,9 / 5', nom: 'satisfaction' }, { valeur: '7 jours', nom: 'sur 7 pour vous servir' }, { valeur: '24 h', nom: 'pour répondre' }],

  titreServices: 'Nos services',
  texteServices: 'Choisissez Résidence ou Commerce, puis le service qui vous convient. Services d’exemple : remplacez-les par les vôtres.',
  services: [
    svc({ nom: 'Entretien résidentiel', emoji: '🏠', description: 'Votre chez-vous, propre et accueillant, semaine après semaine.', inclus: 'Dépoussiérage de toutes les surfaces\nAspirateur et lavage des planchers\nCuisine et salles de bain désinfectées\nPoubelles vidées', enLigne: true, prixBase: 60, prixChambre: 18, prixSdb: 22, minimum: 95, qChambres: true, qSdb: true }),
    svc({ nom: 'Grand ménage', emoji: '✨', description: 'Un nettoyage en profondeur, pièce par pièce, pour repartir à neuf.', inclus: 'Plinthes, cadres de portes et interrupteurs\nIntérieur des armoires accessibles\nVitres intérieures et rebords\nSalles de bain récurées à fond', enLigne: true, prixBase: 110, prixChambre: 35, prixSdb: 40, minimum: 190, qChambres: true, qSdb: true }),
    svc({ nom: 'Nettoyage Airbnb et condo', emoji: '🔑', description: 'Un logement prêt pour les prochains voyageurs, entre deux séjours.', inclus: 'Changement de la literie\nSalles de bain et cuisine impeccables\nPlanchers lavés\nRéapprovisionnement de base', enLigne: true, prixBase: 55, prixChambre: 15, prixSdb: 20, minimum: 85, qChambres: true, qSdb: true }),
    svc({ nom: 'Nettoyage après déménagement', emoji: '📦', description: 'Le logement est rendu propre : on s’occupe de tout.', inclus: 'Intérieur des armoires et tiroirs\nÉlectroménagers nettoyés\nPlanchers et fenêtres\nSalles de bain désinfectées', enLigne: true, prixBase: 120, prixChambre: 40, prixSdb: 45, minimum: 210, qChambres: true, qSdb: true, qFrequence: false }),
    svc({ nom: 'Nettoyage après rénovation', emoji: '🛠', description: 'Poussière fine, résidus et saleté de chantier : on remet tout en état.', inclus: 'Poussière fine sur toutes les surfaces\nRésidus de peinture et de colle\nVitres et cadres\nPlanchers remis à neuf', mode: 'soumission', qFrequence: false, qOptions: false }),
    svc({ nom: 'Lavage de vitres', emoji: '🪟', description: 'Des vitres claires, à l’intérieur comme à l’extérieur.', inclus: 'Vitres intérieures et extérieures\nCadres et rebords\nMoustiquaires', mode: 'soumission', qFrequence: false, qOptions: false }),
    svc({ nom: 'Canapés et matelas', emoji: '🛋', description: 'Un nettoyage en profondeur des tissus, pour retirer taches et odeurs.', inclus: 'Aspiration en profondeur\nTraitement des taches\nDésodorisation', mode: 'soumission', qFrequence: false, qOptions: false }),
    svc({ nom: 'Entretien de bureaux', emoji: '🏢', type: 'commercial', description: 'Des bureaux propres, des équipes plus à l’aise.', inclus: 'Bureaux et salles de réunion\nSalles de bain et cuisinette\nPlanchers aspirés et lavés\nPoubelles et recyclage', enLigne: true, prixBase: 45, prixPi2: 6.5, minimum: 120, qSuperficie: true }),
    svc({ nom: 'Commerces et boutiques', emoji: '🛍', type: 'commercial', description: 'Une vitrine impeccable avant l’ouverture ou après la fermeture.', inclus: 'Planchers et comptoirs\nVitrines intérieures\nSalles de bain du personnel\nPoubelles', enLigne: true, prixBase: 45, prixPi2: 7.5, minimum: 130, qSuperficie: true }),
    svc({ nom: 'Cliniques et salles de soins', emoji: '🩺', type: 'commercial', description: 'Désinfection rigoureuse, selon vos protocoles.', inclus: 'Désinfection des surfaces de contact\nSalles d’examen et d’attente\nProduits adaptés aux milieux de soins', mode: 'soumission', qFrequence: false, qOptions: false }),
    svc({ nom: 'Entrepôts et ateliers', emoji: '🏭', type: 'commercial', description: 'Grandes surfaces, planchers industriels et aires de travail.', inclus: 'Balayage et lavage de grandes surfaces\nAires de repos et vestiaires\nÉvacuation des déchets', mode: 'soumission', qFrequence: false, qOptions: false }),
    svc({ nom: 'Conciergerie d’immeubles', emoji: '🏘', type: 'commercial', description: 'Corridors, halls et espaces communs toujours impeccables.', inclus: 'Halls, escaliers et ascenseurs\nBuanderies et locaux communs\nRapport de passage', mode: 'soumission', qFrequence: false, qOptions: false }),
  ],
  badgeEnLigne: 'Estimation en ligne',
  badgeSoumission: 'Sur soumission',
  boutonReserver: 'Estimer ce service',
  boutonSoumission: 'Demander une soumission',

  titreEstimateur: 'Estimez votre nettoyage',
  texteEstimateur: 'Répondez à quelques questions : votre estimation se met à jour en direct. Les prix sont des exemples à remplacer.',
  devise: '$',
  affichage: 'fourchette',
  ecart: 10,
  detailEstimation: true,
  noteEstimation: 'Estimation indicative, taxes en sus. Le prix final est confirmé après validation de vos besoins.',
  superficieMin: 500,
  superficieMax: 20000,
  frequences: [
    { nom: 'Une seule fois', ajustement: 0 },
    { nom: 'Aux 2 semaines', ajustement: -10 },
    { nom: 'Chaque semaine', ajustement: -15 },
    { nom: 'Chaque mois', ajustement: -5 },
    { nom: 'Plusieurs fois par semaine', ajustement: -20 },
  ],
  options: [
    { nom: 'Intérieur du four', prix: 35, pour: 'residentiel' },
    { nom: 'Intérieur du réfrigérateur', prix: 30, pour: 'residentiel' },
    { nom: 'Armoires de cuisine', prix: 40, pour: 'residentiel' },
    { nom: 'Buanderie', prix: 25, pour: 'residentiel' },
    { nom: 'Vitres intérieures', prix: 45, pour: 'tous' },
    { nom: 'Désinfection des surfaces de contact', prix: 30, pour: 'commercial' },
  ],
  boutonEstimateur: 'Envoyer ma demande',

  titreAvant: 'Avant et après',
  texteAvant: 'Glissez la poignée pour voir la différence. Illustrations d’exemple : ajoutez vos vraies photos.',
  paires: [
    { titre: 'Fenêtre et rebord', legende: 'Après un grand ménage', photoAvant: '', photoApres: '' },
    { titre: 'Cuisine', legende: 'Comptoirs, évier et électroménagers', photoAvant: '', photoApres: '' },
    { titre: 'Planchers', legende: 'Après un nettoyage de déménagement', photoAvant: '', photoApres: '' },
  ],

  titreEtapes: 'Comment ça marche',
  texteEtapes: 'Simple, rapide et sans surprise.',
  etapes: [
    { titre: 'Demandez votre estimation', texte: 'Répondez aux questions en ligne ou écrivez-nous : vous avez un prix en quelques minutes.' },
    { titre: 'Choisissez la date', texte: 'Nous confirmons la plage horaire qui vous convient, jour ou soir.' },
    { titre: 'Nous nettoyons', texte: 'Une équipe formée et vérifiée arrive avec le matériel et les produits.' },
    { titre: 'Vous êtes satisfait', texte: 'Sinon, dites-le nous : nous revenons corriger, sans frais.' },
  ],

  titreEngagements: 'Nos engagements',
  texteEngagements: 'Ce que vous pouvez attendre de nous, à chaque visite.',
  engagements: [
    { emoji: '🌿', titre: 'Produits écologiques', texte: 'Des produits efficaces, doux pour la santé et pour l’environnement.' },
    { emoji: '🛡', titre: 'Équipe vérifiée', texte: 'Personnel formé, fiable et assuré.' },
    { emoji: '🧽', titre: 'Matériel fourni', texte: 'Nous apportons tout : vous n’avez rien à préparer.' },
    { emoji: '⭐', titre: 'Satisfaction garantie', texte: 'Un détail vous échappe ? Nous revenons le corriger.' },
  ],

  titreZones: 'Zones desservies',
  texteZones: 'Nous nous déplaçons chez vous dans ces secteurs (exemples).',
  zones: 'Montréal\nLaval\nLongueuil\nBrossard\nTerrebonne\nRepentigny\nSaint-Jérôme\nBoucherville',

  titreAvis: 'Ils nous font confiance',
  texteAvis: 'Exemples d’avis à remplacer par ceux de vos vrais clients.',
  avis: [
    { citation: 'Mon appartement n’a jamais été aussi propre. L’équipe est ponctuelle et très minutieuse.', nom: 'Marie L.', detail: 'Grand ménage', note: 5 },
    { citation: 'Nos bureaux sont nettoyés tôt le matin et tout est impeccable à l’arrivée de l’équipe.', nom: 'Jean P.', detail: 'Entretien de bureaux', note: 5 },
    { citation: 'Parfait pour mes locations : le logement est prêt à chaque départ, sans que j’aie à m’en occuper.', nom: 'Sophie C.', detail: 'Airbnb', note: 5 },
  ],

  titreFaq: 'Questions fréquentes',
  texteFaq: 'Les réponses sont des exemples à adapter à votre entreprise.',
  faq: [
    { question: 'Dois-je être présent pendant le nettoyage ?', reponse: 'Non, ce n’est pas nécessaire. Vous pouvez nous donner l’accès à votre convenance, ou être présent si vous préférez.' },
    { question: 'Apportez-vous le matériel et les produits ?', reponse: 'Oui. Nous apportons tout le matériel et les produits nécessaires.' },
    { question: 'Comment les prix sont-ils calculés ?', reponse: 'Selon le service, le nombre de pièces ou la superficie, et la fréquence. L’estimateur vous donne un prix indicatif, confirmé ensuite avec vous.' },
    { question: 'Que se passe-t-il si je ne suis pas satisfait ?', reponse: 'Dites-le nous dans les 24 heures : nous revenons corriger ce qui doit l’être.' },
    { question: 'Puis-je annuler ou déplacer un rendez-vous ?', reponse: 'Oui, prévenez-nous au moins 24 heures à l’avance.' },
  ],

  titreContact: 'Parlons de votre besoin',
  texteContact: 'Une question, une demande particulière ? Écrivez-nous, nous répondons en moins de 24 heures.',
  boutonContact: 'Envoyer le message',
  succesTitre: 'Message reçu !',
  succesTexte: 'Merci. Notre équipe vous répondra très bientôt.',
  sujets: ['Soumission personnalisée', 'Question générale', 'Contrat récurrent', 'Carrières'],

  whatsapp: '',
  messageWhatsapp: 'Bonjour, j’aimerais obtenir une soumission.',
  adresse: '',
  telephone: '',
  courriel: '',
  liens: [],

  animations: true,
  fxBuee: true,
  fxBueeForce: 55,
  fxBulles: true,
  fxBullesNombre: 14,
  fxEtincelles: true,
  fxCoche: true,
  fxBalai: true,
  fxApparition: true,
  fxBoutonCalme: true,
  fxCalmeDefaut: false,

  police: 'poppins',
  couleurFond: '#f3f9fb',
  couleurSurface: '#ffffff',
  couleurTexte: '#0d2b3e',
  couleurMarine: '#0a2742',
  couleurAccent: '#12b5c8',
  couleurEtincelle: '#ffc933',

  sections: { services: true, estimateur: true, avantapres: true, etapes: true, engagements: true, zones: true, avis: true, faq: true, contact: true },
  piedDePage: 'Tous droits réservés.',
};

const COULEURS: (keyof ConfigNettoyage)[] = ['couleurFond', 'couleurSurface', 'couleurTexte', 'couleurMarine', 'couleurAccent', 'couleurEtincelle'];
const estCouleur = (v: any) => typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v);
const texte = (v: any, d: string) => (typeof v === 'string' ? v : d);
const liste = (v: any): any[] => (Array.isArray(v) ? v.filter(x => x && typeof x === 'object') : []);
const borne = (v: any, mini: number, maxi: number, d: number) => (typeof v === 'number' && isFinite(v) ? Math.max(mini, Math.min(maxi, v)) : d);
const vrai = (v: any, d: boolean) => (typeof v === 'boolean' ? v : d);

export function completerNettoyage(c: any): ConfigNettoyage {
  const d = CONFIG_NETTOYAGE_DEFAUT;
  const r = completer(d, c) as any;
  const s: any = { ...r };
  COULEURS.forEach(k => { if (!estCouleur(r[k])) s[k] = (d as any)[k]; });
  if (!(r.police in POLICES_NETTOYAGE)) s.police = d.police;
  s.modeDefaut = r.modeDefaut === 'commercial' ? 'commercial' : 'residentiel';
  s.photoAccueil = texte(r.photoAccueil, '');
  s.photoAccueilCommerce = texte(r.photoAccueilCommerce, '');
  s.voileAccueil = borne(r.voileAccueil, 0, 90, d.voileAccueil);
  s.fxBueeForce = borne(r.fxBueeForce, 0, 100, d.fxBueeForce);
  s.fxBullesNombre = Math.round(borne(r.fxBullesNombre, 0, 30, d.fxBullesNombre));
  s.affichage = (r.affichage === 'exact' || r.affichage === 'apartir') ? r.affichage : 'fourchette';
  s.ecart = borne(r.ecart, 0, 40, d.ecart);
  s.devise = texte(r.devise, d.devise).slice(0, 4);
  s.superficieMin = borne(r.superficieMin, 100, 50000, d.superficieMin);
  s.superficieMax = Math.max(s.superficieMin + 100, borne(r.superficieMax, 200, 500000, d.superficieMax));
  (['animations', 'fxBuee', 'fxBulles', 'fxEtincelles', 'fxCoche', 'fxBalai', 'fxApparition', 'fxBoutonCalme', 'fxCalmeDefaut', 'detailEstimation'] as (keyof ConfigNettoyage)[])
    .forEach(k => { s[k] = vrai(r[k], (d as any)[k]); });
  s.zones = texte(r.zones, d.zones).slice(0, 700);
  s.whatsapp = texte(r.whatsapp, '').slice(0, 200);
  s.messageWhatsapp = texte(r.messageWhatsapp, d.messageWhatsapp).slice(0, 200);
  const prix = (v: any) => borne(v, 0, 99999, 0);
  s.chiffres = liste(r.chiffres).slice(0, 4).map(x => ({ valeur: texte(x.valeur, ''), nom: texte(x.nom, '') }));
  s.services = liste(r.services).slice(0, 16).map(x => ({
    nom: texte(x.nom, ''), emoji: texte(x.emoji, '').slice(0, 8), type: x.type === 'commercial' ? 'commercial' : 'residentiel', description: texte(x.description, ''), inclus: texte(x.inclus, '').slice(0, 700),
    mode: x.mode === 'soumission' ? 'soumission' : 'calcule', enLigne: vrai(x.enLigne, false),
    prixBase: prix(x.prixBase), prixChambre: prix(x.prixChambre), prixSdb: prix(x.prixSdb), prixPi2: prix(x.prixPi2), minimum: prix(x.minimum),
    qChambres: vrai(x.qChambres, false), qSdb: vrai(x.qSdb, false), qSuperficie: vrai(x.qSuperficie, false), qFrequence: vrai(x.qFrequence, false), qOptions: vrai(x.qOptions, false),
  }));
  s.frequences = liste(r.frequences).slice(0, 8).map(x => ({ nom: texte(x.nom, ''), ajustement: borne(x.ajustement, -60, 100, 0) }));
  s.options = liste(r.options).slice(0, 12).map(x => ({ nom: texte(x.nom, ''), prix: prix(x.prix), pour: x.pour === 'residentiel' || x.pour === 'commercial' ? x.pour : 'tous' }));
  s.paires = liste(r.paires).slice(0, 6).map(x => ({ titre: texte(x.titre, ''), legende: texte(x.legende, ''), photoAvant: texte(x.photoAvant, ''), photoApres: texte(x.photoApres, '') }));
  s.etapes = liste(r.etapes).slice(0, 6).map(x => ({ titre: texte(x.titre, ''), texte: texte(x.texte, '') }));
  s.engagements = liste(r.engagements).slice(0, 8).map(x => ({ emoji: texte(x.emoji, '').slice(0, 8), titre: texte(x.titre, ''), texte: texte(x.texte, '') }));
  s.avis = liste(r.avis).slice(0, 9).map(x => ({ citation: texte(x.citation, ''), nom: texte(x.nom, ''), detail: texte(x.detail, ''), note: Math.round(borne(x.note, 1, 5, 5)) }));
  s.faq = liste(r.faq).slice(0, 12).map(x => ({ question: texte(x.question, ''), reponse: texte(x.reponse, '') }));
  s.liens = liste(r.liens).slice(0, 8).map(x => ({ nom: texte(x.nom, ''), url: texte(x.url, '') }));
  s.sujets = (Array.isArray(r.sujets) ? r.sujets : []).filter((x: any) => typeof x === 'string' && x.trim()).slice(0, 10);
  return s as ConfigNettoyage;
}

// ─── OUTILS ────────────────────────────────────────────────────────────

const SANS = "'Segoe UI', system-ui, -apple-system, Roboto, Helvetica, Arial, sans-serif";
const fondImage = (url: string) => (url ? `url("${url.replace(/["\\\n\r]/g, encodeURIComponent)}")` : undefined);
const lienTel = (t: string) => `tel:${t.replace(/[^\d+]/g, '')}`;
const alea = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const rgba = (hex: string, a: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
};
const argent = (n: number, devise: string) => `${String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} ${devise}`.trim();
const lignes = (s: string, max: number, long = 90) => s.split('\n').map(x => x.trim()).filter(Boolean).slice(0, max).map(x => x.slice(0, long));

// Estimation : prix de base + pièces + superficie, ajustés selon la fréquence, puis options. Le minimum s'applique avant les options.
interface ResultatEstimation { total: number; lignes: { nom: string; montant: string }[]; minimumApplique: boolean; }
function calculer(sv: ServiceNet, q: { chambres: number; sdb: number; superficie: number; freq: FrequenceNet | null; options: OptionNet[] }, devise: string): ResultatEstimation {
  const detail: { nom: string; montant: string }[] = [];
  let sous = sv.prixBase;
  if (sv.prixBase > 0) detail.push({ nom: 'Prix de base', montant: argent(sv.prixBase, devise) });
  if (sv.qChambres && sv.prixChambre > 0 && q.chambres > 0) { const m = q.chambres * sv.prixChambre; sous += m; detail.push({ nom: `${q.chambres} chambre${q.chambres > 1 ? 's' : ''}`, montant: argent(m, devise) }); }
  if (sv.qSdb && sv.prixSdb > 0 && q.sdb > 0) { const m = q.sdb * sv.prixSdb; sous += m; detail.push({ nom: `${q.sdb} salle${q.sdb > 1 ? 's' : ''} de bain`, montant: argent(m, devise) }); }
  if (sv.qSuperficie && sv.prixPi2 > 0) { const m = (q.superficie / 100) * sv.prixPi2; sous += m; detail.push({ nom: `${String(q.superficie).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} pi²`, montant: argent(m, devise) }); }
  if (sv.qFrequence && q.freq && q.freq.ajustement !== 0) {
    const m = sous * (q.freq.ajustement / 100); sous += m;
    detail.push({ nom: q.freq.nom, montant: `${m < 0 ? '−' : '+'}${argent(Math.abs(m), devise)}` });
  }
  let minimumApplique = false;
  if (sv.minimum > 0 && sous < sv.minimum) { sous = sv.minimum; minimumApplique = true; }
  let total = sous;
  if (sv.qOptions) q.options.forEach(o => { if (o.prix > 0) { total += o.prix; detail.push({ nom: o.nom, montant: `+${argent(o.prix, devise)}` }); } });
  return { total, lignes: detail, minimumApplique };
}

// Nombre qui défile jusqu'à sa nouvelle valeur (sans mouvement en mode calme)
function Montant({ valeur, fige, format }: { valeur: number; fige: boolean; format: (n: number) => string }) {
  const [aff, setAff] = useState(valeur);
  const prec = useRef(valeur);
  useEffect(() => {
    if (fige) { setAff(valeur); prec.current = valeur; return; }
    const debut = prec.current; const t0 = Date.now(); let raf = 0;
    const pas = () => {
      const p = Math.min(1, (Date.now() - t0) / 520);
      const e = 1 - Math.pow(1 - p, 3);
      const v = debut + (valeur - debut) * e;
      setAff(v); prec.current = v;
      if (p < 1) raf = window.requestAnimationFrame(pas);
    };
    raf = window.requestAnimationFrame(pas);
    return () => window.cancelAnimationFrame(raf);
  }, [valeur, fige]);
  return <>{format(aff)}</>;
}

// Scène dessinée pour le comparateur (quand aucune photo n'est ajoutée) : une pièce sale et la même pièce propre
function SceneNet({ propre, v, accent, etincelle }: { propre: boolean; v: number; accent: string; etincelle: string }) {
  const murs = propre ? ['#e9f6fa', '#d6edf4'] : ['#a99f8d', '#8f8573'];
  const sol = propre ? ['#e8dcc6', '#d6c7a8'] : ['#6e6451', '#5a5140'];
  const tache = (i: number) => ({ cx: 80 + alea(i + v * 7, 1) * 640, cy: 60 + alea(i + v * 7, 2) * 380, r: 14 + alea(i, 3) * 40 });
  return (
    <svg aria-hidden="true" viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block' }}>
      <defs>
        <linearGradient id={`nm${propre ? 1 : 0}${v}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={murs[0]} /><stop offset="1" stopColor={murs[1]} /></linearGradient>
        <linearGradient id={`ns${propre ? 1 : 0}${v}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={sol[0]} /><stop offset="1" stopColor={sol[1]} /></linearGradient>
        <linearGradient id={`nv${propre ? 1 : 0}${v}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={propre ? '#bfe8f5' : '#8b8a7a'} /><stop offset="1" stopColor={propre ? '#e6f7fc' : '#767565'} /></linearGradient>
      </defs>
      <rect width="800" height="500" fill={`url(#nm${propre ? 1 : 0}${v})`} />
      <rect y="360" width="800" height="140" fill={`url(#ns${propre ? 1 : 0}${v})`} />
      {v === 0 && <>
        <rect x="230" y="70" width="340" height="250" rx="6" fill={`url(#nv${propre ? 1 : 0}${v})`} stroke={propre ? '#ffffff' : '#5e5848'} strokeWidth="14" />
        <line x1="400" y1="70" x2="400" y2="320" stroke={propre ? '#ffffff' : '#5e5848'} strokeWidth="10" /><line x1="230" y1="195" x2="570" y2="195" stroke={propre ? '#ffffff' : '#5e5848'} strokeWidth="10" />
        <rect x="210" y="320" width="380" height="22" rx="4" fill={propre ? '#ffffff' : '#7b7260'} />
      </>}
      {v === 1 && <>
        <rect x="60" y="250" width="680" height="110" rx="6" fill={propre ? '#f7fbfd' : '#8a8170'} />
        <rect x="60" y="236" width="680" height="22" rx="4" fill={propre ? '#ffffff' : '#9b917d'} />
        <rect x="300" y="196" width="200" height="44" rx="8" fill={propre ? '#cfe9f2' : '#6f6a5c'} />
        <rect x="395" y="130" width="10" height="70" fill={propre ? '#b9c6cc' : '#6c675a'} /><rect x="395" y="130" width="60" height="10" fill={propre ? '#b9c6cc' : '#6c675a'} />
        <rect x="90" y="150" width="120" height="90" rx="10" fill={propre ? '#e0eef3' : '#7d7564'} />
      </>}
      {v >= 2 && Array.from({ length: 6 }).map((_, i) => <line key={i} x1={i * 140 - 40} y1="500" x2={i * 140 + 100} y2="360" stroke={propre ? '#cdbd9a' : '#4d4535'} strokeWidth="3" />)}
      {!propre && Array.from({ length: 16 }).map((_, i) => { const t = tache(i); return <ellipse key={i} cx={t.cx} cy={t.cy} rx={t.r} ry={t.r * 0.7} fill="#3b3326" opacity={0.18 + alea(i, 9) * 0.22} />; })}
      {!propre && Array.from({ length: 10 }).map((_, i) => <rect key={i} x={60 + i * 72} y="70" width="2.5" height={80 + alea(i, 4) * 170} fill="#2a2418" opacity=".18" />)}
      {propre && <>
        {[[260, 110], [560, 150], [660, 300], [150, 340], [430, 400], [520, 90]].map((p, i) => (
          <g key={i} transform={`translate(${p[0]} ${p[1]})`} opacity={0.9}><path d="M0 -16 L4 -4 L16 0 L4 4 L0 16 L-4 4 L-16 0 L-4 -4 Z" fill={etincelle} /></g>
        ))}
      </>}
    </svg>
  );
}

// Comparateur avant / après : on glisse la poignée (souris, doigt ou flèches du clavier)
function AvantApres({ paire, v, accent, etincelle, hauteur }: { paire: PaireNet; v: number; accent: string; etincelle: string; hauteur: number }) {
  const [pos, setPos] = useState(50);
  const zone = useRef<HTMLDivElement>(null);
  const actif = useRef(false);
  const deplacer = (x: number) => {
    const r = zone.current ? zone.current.getBoundingClientRect() : null;
    if (!r || r.width <= 0) return;
    setPos(Math.max(0, Math.min(100, ((x - r.left) / r.width) * 100)));
  };
  return (
    <div ref={zone} role="slider" tabIndex={0} aria-label={`Comparer avant et après : ${paire.titre}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pos)}
      onPointerDown={e => { actif.current = true; try { (e.currentTarget as any).setPointerCapture(e.pointerId); } catch (er) { /* ignoré */ } deplacer(e.clientX); }}
      onPointerMove={e => { if (actif.current) deplacer(e.clientX); }}
      onPointerUp={() => { actif.current = false; }} onPointerCancel={() => { actif.current = false; }}
      onKeyDown={e => { if (e.key === 'ArrowLeft') { e.preventDefault(); setPos(p => Math.max(0, p - 5)); } else if (e.key === 'ArrowRight') { e.preventDefault(); setPos(p => Math.min(100, p + 5)); } }}
      style={{ position: 'relative', height: hauteur, overflow: 'hidden', borderRadius: 14, cursor: 'ew-resize', touchAction: 'pan-y', userSelect: 'none', WebkitUserSelect: 'none', background: '#ccc', boxShadow: '0 14px 40px rgba(10,39,66,.18)' }}>
      <div style={{ position: 'absolute', inset: 0 }}>
        {paire.photoApres ? <div style={{ position: 'absolute', inset: 0, backgroundImage: fondImage(paire.photoApres), backgroundSize: 'cover', backgroundPosition: 'center' }} /> : <SceneNet propre v={v} accent={accent} etincelle={etincelle} />}
      </div>
      <div style={{ position: 'absolute', inset: 0, clipPath: `inset(0 ${100 - pos}% 0 0)`, WebkitClipPath: `inset(0 ${100 - pos}% 0 0)` }}>
        {paire.photoAvant ? <div style={{ position: 'absolute', inset: 0, backgroundImage: fondImage(paire.photoAvant), backgroundSize: 'cover', backgroundPosition: 'center' }} /> : <SceneNet propre={false} v={v} accent={accent} etincelle={etincelle} />}
      </div>
      <span style={{ position: 'absolute', top: 12, left: 12, background: 'rgba(10,39,66,.82)', color: '#fff', fontSize: 12, fontWeight: 700, letterSpacing: 1.2, textTransform: 'uppercase', padding: '4px 10px', borderRadius: 20 }}>Avant</span>
      <span style={{ position: 'absolute', top: 12, right: 12, background: accent, color: texteSur(accent), fontSize: 12, fontWeight: 700, letterSpacing: 1.2, textTransform: 'uppercase', padding: '4px 10px', borderRadius: 20 }}>Après</span>
      <div aria-hidden="true" style={{ position: 'absolute', top: 0, bottom: 0, left: `${pos}%`, width: 3, marginLeft: -1.5, background: '#fff', boxShadow: '0 0 12px rgba(0,0,0,.35)' }}>
        <span style={{ position: 'absolute', top: '50%', left: '50%', width: 44, height: 44, marginLeft: -22, marginTop: -22, borderRadius: '50%', background: '#fff', color: '#0a2742', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, fontWeight: 700, boxShadow: '0 4px 16px rgba(0,0,0,.35)' }}>↔</span>
      </div>
    </div>
  );
}

// Buée sur la vitre : on l'essuie avec la souris ou le doigt (étincelles). Un coup de raclette dégage une partie au départ.
function Buee({ couleur, force, fige, etincelles, couleurEtincelle, mobile }: { couleur: string; force: number; fige: boolean; etincelles: boolean; couleurEtincelle: string; mobile: boolean }) {
  const cv = useRef<HTMLCanvasElement>(null);
  const etin = useRef<HTMLSpanElement[]>([]);
  const indice = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const canvas = cv.current;
    const parent = canvas ? canvas.parentElement : null;
    if (!canvas || !parent || fige) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const alpha = Math.min(0.62, (force / 100) * 0.62);
    let L = 0; let H = 0; let raf = 0; let arrete = false; let balaye = false; let dernier: { x: number; y: number } | null = null; let derniereEtin = 0; let iEtin = 0; let t0 = 0; let xPrec = -80;
    const brouillard = () => {
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, L, H);
      ctx.fillStyle = rgba(couleur, alpha);
      ctx.fillRect(0, 0, L, H);
      const n = Math.min(900, Math.round((L * H) / 2200));
      for (let k = 0; k < n; k++) {
        ctx.fillStyle = `rgba(255,255,255,${0.04 + alea(k, 3) * 0.1})`;
        ctx.fillRect(alea(k, 1) * L, alea(k, 2) * H, 1 + alea(k, 4) * 2.2, 1 + alea(k, 5) * 2.2);
      }
    };
    const init = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2);
      L = parent.clientWidth || 600; H = parent.clientHeight || 400;
      canvas.width = Math.round(L * dpr); canvas.height = Math.round(H * dpr);
      canvas.style.width = L + 'px'; canvas.style.height = H + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      brouillard();
    };
    const raclette = (ms: number) => {
      if (arrete) return;
      if (!t0) t0 = ms;
      const p = Math.min(1, (ms - t0) / 1700);
      const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      const x = e * (L * 0.58 + 120) - 60;
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = '#000';
      ctx.beginPath();
      ctx.moveTo(xPrec + 40, 0); ctx.lineTo(x + 40, 0); ctx.lineTo(x - 40, H); ctx.lineTo(xPrec - 40, H);
      ctx.closePath(); ctx.fill();
      xPrec = x;
      if (p < 1) raf = window.requestAnimationFrame(raclette); else balaye = true;
    };
    const etincelle = (x: number, y: number) => {
      if (!etincelles) return;
      const now = Date.now();
      if (now - derniereEtin < 85) return;
      derniereEtin = now;
      const el = etin.current[iEtin % etin.current.length]; iEtin++;
      if (!el) return;
      el.style.left = `${x + (Math.random() - 0.5) * 40}px`; el.style.top = `${y + (Math.random() - 0.5) * 40}px`;
      el.classList.remove('nt-etin-on'); void el.offsetWidth; el.classList.add('nt-etin-on');
    };
    const bouger = (e: PointerEvent) => {
      if (!balaye) return;
      const r = canvas.getBoundingClientRect();
      const x = e.clientX - r.left; const y = e.clientY - r.top;
      if (x < 0 || y < 0 || x > L || y > H) return;
      ctx.globalCompositeOperation = 'destination-out';
      ctx.strokeStyle = '#000'; ctx.fillStyle = '#000'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      const R = mobile ? 34 : 46;
      ctx.lineWidth = R * 2;
      if (dernier && Math.abs(dernier.x - x) + Math.abs(dernier.y - y) < 160) { ctx.beginPath(); ctx.moveTo(dernier.x, dernier.y); ctx.lineTo(x, y); ctx.stroke(); }
      else { ctx.beginPath(); ctx.arc(x, y, R, 0, 6.2832); ctx.fill(); }
      dernier = { x, y };
      etincelle(x, y);
      if (indice.current) indice.current.style.opacity = '0';
    };
    const partir = () => { dernier = null; };
    init();
    raf = window.requestAnimationFrame(raclette);
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => { init(); balaye = true; xPrec = L * 0.58; ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, L * 0.58, H); }) : null;
    if (ro) ro.observe(parent);
    parent.addEventListener('pointermove', bouger);
    parent.addEventListener('pointerleave', partir);
    parent.addEventListener('pointerup', partir);
    return () => { arrete = true; if (raf) window.cancelAnimationFrame(raf); if (ro) ro.disconnect(); parent.removeEventListener('pointermove', bouger); parent.removeEventListener('pointerleave', partir); parent.removeEventListener('pointerup', partir); };
  }, [couleur, force, fige, etincelles, mobile]);
  if (fige) return null;
  return (
    <>
      <canvas ref={cv} aria-hidden="true" style={{ position: 'absolute', inset: 0, display: 'block', pointerEvents: 'none', zIndex: 4 }} />
      {etincelles && [0, 1, 2, 3, 4, 5, 6, 7].map(i => (
        <span key={i} ref={el => { if (el) etin.current[i] = el; }} aria-hidden="true" className="nt-etin" style={{ color: couleurEtincelle }}>✦</span>
      ))}
      <span ref={indice} aria-hidden="true" style={{ position: 'absolute', right: 18, bottom: 16, zIndex: 5, pointerEvents: 'none', fontSize: 13, fontWeight: 600, color: 'rgba(255,255,255,.85)', textShadow: '0 1px 6px rgba(0,0,0,.45)', transition: 'opacity .6s', animation: 'nt-indice 2.4s ease-in-out infinite' }}>
        {mobile ? '☝ Essuyez la vitre' : '☝ Passez la main sur la vitre'}
      </span>
    </>
  );
}

// ─── COMPOSANT ──────────────────────────────────────────────────────────

interface Props extends PropsReservationVitrine {
  config?: Partial<ConfigNettoyage>;
  vendeurId?: number;
  pubActive?: boolean;
  isPreview?: boolean;
}

export default function TemplateNettoyage({ config: partiel, vendeurId, pubActive, isPreview, siteId, reservationActive, abonnementActif }: Props) {
  const c = completerNettoyage(partiel);
  const { racine, largeur } = useLargeur();
  const mobile = largeur < 760;
  const navCompact = largeur < 1000;
  const cacherBadge = useCacherBadge(vendeurId);
  const [menuOuvert, setMenuOuvert] = useState(false);

  const police = POLICES_NETTOYAGE[c.police];
  const TITRE = police.famille;
  const fond = c.couleurFond;
  const surface = c.couleurSurface;
  const clair = c.couleurTexte;
  const marine = c.couleurMarine;
  const accent = c.couleurAccent;
  const etincelle = c.couleurEtincelle;
  const doux = voile(clair, 'b8');
  const bord = voile(clair, '1f');
  const px = (n: number) => Math.round(n * police.echelle);

  // ── Choix du visiteur : mode « calme » (aucun mouvement) ──
  const [choixCalme, setChoixCalme] = useState<boolean | null>(null);
  useEffect(() => {
    if (isPreview) return;
    try {
      const v = window.localStorage.getItem('nt-calme');
      if (v === '1') setChoixCalme(true);
      else if (v === '0') setChoixCalme(false);
    } catch (e) { /* stockage indisponible */ }
  }, [isPreview]);
  const calme = choixCalme === null ? c.fxCalmeDefaut : choixCalme;
  const changerCalme = () => {
    const suite = !calme;
    setChoixCalme(suite);
    if (!isPreview) { try { window.localStorage.setItem('nt-calme', suite ? '1' : '0'); } catch (e) { /* ignoré */ } }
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

  // ── Apparition au défilement (et cases qui se cochent) ──
  const avecRev = (c.fxApparition || c.fxCoche) && !fige;
  const obs = useRef<IntersectionObserver | null>(null);
  useEffect(() => {
    const el = racine.current;
    if (!el) return;
    const nouveaux: HTMLElement[] = Array.prototype.slice.call(el.querySelectorAll('.nt-rev:not([data-obs])'));
    const direct = !avecRev || typeof IntersectionObserver === 'undefined';
    if (!direct && !obs.current) {
      obs.current = new IntersectionObserver(entrees => {
        entrees.forEach(e => {
          if (e.isIntersecting) { (e.target as HTMLElement).classList.add('nt-vu'); if (obs.current) obs.current.unobserve(e.target); }
        });
      }, { threshold: 0.12 });
    }
    nouveaux.forEach(n => {
      n.setAttribute('data-obs', '1');
      const parent = n.parentElement;
      const rang = parent ? Array.prototype.indexOf.call(parent.children, n) : 0;
      n.style.setProperty('--d', `${Math.min(rang, 8) * 0.08}s`);
      if (direct) n.classList.add('nt-vu'); else if (obs.current) obs.current.observe(n);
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

  // ── Mode Résidence / Commerce ──
  const [mode, setMode] = useState<ModeNet>(c.modeDefaut);
  const [balai, setBalai] = useState(0);
  useEffect(() => { setMode(c.modeDefaut); }, [c.modeDefaut]);
  const changerMode = (m: ModeNet) => {
    if (m === mode) return;
    setMode(m); setIdx(0); setBalai(b => b + 1);
  };

  // ── Données affichées ──
  const tous = c.services.filter(s => s.nom);
  const visibles = tous.filter(s => s.type === mode);
  const etapes = c.etapes.filter(e => e.titre);
  const engagements = c.engagements.filter(e => e.titre);
  const zones = lignes(c.zones, 24, 40);
  const avis = c.avis.filter(a => a.citation && a.nom);
  const faq = c.faq.filter(f => f.question);
  const chiffres = c.chiffres.filter(x => x.valeur || x.nom);
  const paires = c.paires.filter(p => p.titre || p.photoAvant || p.photoApres || true);
  const liens = c.liens.map(l => ({ nom: l.nom.trim(), url: lienWeb(l.url) })).filter(l => l.nom && l.url);
  const adresse = c.adresse.trim();
  const voirPied = !!(adresse || c.telephone || c.courriel || liens.length);
  const frequences = c.frequences.filter(f => f.nom);
  const optionsMode = c.options.filter(o => o.nom && (o.pour === 'tous' || o.pour === mode));

  const voir: Record<SectionNet, boolean> = {
    services: c.sections.services && tous.length > 0,
    estimateur: c.sections.estimateur && tous.length > 0,
    avantapres: c.sections.avantapres && paires.length > 0,
    etapes: c.sections.etapes && etapes.length > 0,
    engagements: c.sections.engagements && engagements.length > 0,
    zones: c.sections.zones && zones.length > 0,
    avis: c.sections.avis && avis.length > 0,
    faq: c.sections.faq && faq.length > 0,
    contact: c.sections.contact,
  };
  const ORDRE: [SectionNet, string][] = [
    ['services', 'Services'], ['estimateur', 'Estimation'], ['avantapres', 'Avant / après'], ['etapes', 'Comment ça marche'], ['engagements', 'Engagements'],
    ['zones', 'Zones'], ['avis', 'Avis'], ['faq', 'FAQ'], ['contact', 'Contact'],
  ];
  const menu = ORDRE.filter(([id]) => voir[id]);

  const themeAddon = { primary: accent, primaryText: texteSur(accent), bg: surface, cardBg: surface, border: bord, text: clair, textDim: voile(clair, 'b3'), fontTitre: TITRE, fontTexte: SANS };

  // ── Estimateur ──
  const [idx, setIdx] = useState(0);
  const sv: ServiceNet | undefined = visibles[Math.min(idx, Math.max(0, visibles.length - 1))];
  const [chambres, setChambres] = useState(2);
  const [sdb, setSdb] = useState(1);
  const [superficie, setSuperficie] = useState(2500);
  const [freqIdx, setFreqIdx] = useState(0);
  const [optsSel, setOptsSel] = useState<Record<string, boolean>>({});
  const supMin = c.superficieMin; const supMax = c.superficieMax;
  const supOk = Math.max(supMin, Math.min(supMax, superficie));
  const freq: FrequenceNet | null = frequences.length ? frequences[Math.min(freqIdx, frequences.length - 1)] : null;
  const optionsChoisies = optionsMode.filter(o => optsSel[o.nom]);
  const calcule = sv && sv.mode === 'calcule' ? calculer(sv, { chambres, sdb, superficie: supOk, freq, options: optionsChoisies }, c.devise) : null;
  const arrondi5 = (n: number) => Math.max(0, Math.round(n / 5) * 5);
  const bas = calcule ? arrondi5(calcule.total * (1 - c.ecart / 100)) : 0;
  const haut = calcule ? arrondi5(calcule.total * (1 + c.ecart / 100)) : 0;
  const choisirService = (nom: string) => {
    const t = tous.find(s => s.nom === nom);
    if (!t) return;
    if (t.type !== mode) setMode(t.type);
    const liste2 = tous.filter(s => s.type === t.type);
    setIdx(Math.max(0, liste2.findIndex(s => s.nom === nom)));
    aller('estimateur');
  };

  const composerEstimation = (form: Record<string, string>) => {
    const l: string[] = [];
    if (!sv) return { sujet: 'Demande de soumission', message: form.message || '' };
    l.push(`Type : ${mode === 'residentiel' ? c.libelleResidentiel : c.libelleCommercial}`);
    l.push(`Service : ${sv.nom}`);
    if (sv.mode === 'calcule') {
      if (sv.qChambres) l.push(`Chambres : ${chambres === 0 ? 'Studio' : chambres}`);
      if (sv.qSdb) l.push(`Salles de bain : ${sdb}`);
      if (sv.qSuperficie) l.push(`Superficie : ${supOk} pi²`);
      if (sv.qFrequence && freq) l.push(`Fréquence : ${freq.nom}`);
      if (sv.qOptions && optionsChoisies.length) l.push(`Options : ${optionsChoisies.map(o => o.nom).join(', ')}`);
      if (calcule) l.push(`Estimation affichée : ${c.affichage === 'exact' ? argent(calcule.total, c.devise) : c.affichage === 'apartir' ? `à partir de ${argent(bas, c.devise)}` : `${argent(bas, c.devise)} à ${argent(haut, c.devise)}`}`);
    } else l.push('Prix : sur soumission');
    if (form.message) l.push('', 'Détails :', form.message);
    return { sujet: `${sv.mode === 'calcule' ? 'Estimation' : 'Soumission'} — ${sv.nom}`.slice(0, 190), message: l.join('\n').slice(0, 4900) };
  };
  const aujourdhui = (() => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; })();
  const champsEstimation = [
    { id: 'nom', type: 'text' as const, label: 'Votre nom', requis: true },
    { id: 'email', type: 'email' as const, label: 'Courriel', requis: true },
    { id: 'telephone', type: 'tel' as const, label: 'Téléphone' },
    { id: 'adresse', type: 'text' as const, label: 'Adresse ou ville du service', requis: true, largeurPleine: true },
    { id: 'date', type: 'date' as const, label: 'Date souhaitée', min: aujourdhui },
    { id: 'message', type: 'textarea' as const, label: sv && sv.mode === 'soumission' ? 'Décrivez votre besoin' : 'Précisions (facultatif)', requis: !!sv && sv.mode === 'soumission', largeurPleine: true },
  ];
  const champsContact = [
    { id: 'nom', type: 'text' as const, label: 'Votre nom', requis: true },
    { id: 'email', type: 'email' as const, label: 'Courriel', requis: true },
    { id: 'telephone', type: 'tel' as const, label: 'Téléphone' },
    ...(c.sujets.length ? [{ id: 'sujet', type: 'select' as const, label: 'Sujet', options: c.sujets }] : []),
    { id: 'message', type: 'textarea' as const, label: 'Votre message', requis: true, largeurPleine: true },
  ];

  // ── WhatsApp ──
  const wa = c.whatsapp.trim();
  const waChiffres = wa.replace(/\D/g, '');
  const lienWhatsapp = !wa ? '' : (/^[+\d\s().-]+$/.test(wa) && waChiffres.length >= 8 && waChiffres.length <= 15)
    ? `https://wa.me/${waChiffres}${c.messageWhatsapp ? `?text=${encodeURIComponent(c.messageWhatsapp)}` : ''}`
    : lienWeb(wa);

  // ── FAQ ──
  const [faqOuverte, setFaqOuverte] = useState<number>(-1);

  const secPad = mobile ? '58px 16px' : '96px 40px';
  const classeRacine = ['nt', fige ? 'nt-fige' : '', avecRev ? 'nt-avecrev' : '', c.fxApparition ? 'nt-app' : '', c.fxCoche ? 'nt-coch' : ''].filter(Boolean).join(' ');
  const photoHero = mode === 'commercial' && c.photoAccueilCommerce ? c.photoAccueilCommerce : c.photoAccueil;
  const introAccueil = mode === 'residentiel' ? c.introResidentiel : c.introCommercial;

  const bouton = (creux = false, clairSurSombre = false): React.CSSProperties => ({
    fontFamily: TITRE, fontWeight: 600, fontSize: px(mobile ? 15 : 16), cursor: 'pointer', padding: mobile ? '13px 22px' : '15px 30px',
    border: `2px solid ${creux ? (clairSurSombre ? '#ffffff' : accent) : accent}`, borderRadius: 40, background: creux ? 'transparent' : accent,
    color: creux ? (clairSurSombre ? '#ffffff' : accent) : texteSur(accent), display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 10, textDecoration: 'none', lineHeight: 1.2,
  });

  const titreSection = (surtitre: string, t: string, intro: string, centre = false, sombre = false) => (
    <div className="nt-rev" style={{ marginBottom: mobile ? 28 : 46, maxWidth: centre ? 720 : 800, marginLeft: centre ? 'auto' : undefined, marginRight: centre ? 'auto' : undefined, textAlign: centre ? 'center' : 'left' }}>
      <p style={{ margin: '0 0 10px', fontFamily: TITRE, fontWeight: 600, fontSize: px(mobile ? 13 : 14), letterSpacing: 2.5, textTransform: 'uppercase', color: sombre ? etincelle : accent }}>{surtitre}</p>
      <h2 style={{ margin: 0, fontFamily: TITRE, fontWeight: 700, fontSize: px(mobile ? 30 : 46), lineHeight: 1.12, letterSpacing: '-0.015em', color: sombre ? '#fff' : clair, overflowWrap: 'anywhere' }}>{t}</h2>
      {intro && <p style={{ margin: '16px 0 0', fontSize: mobile ? 16 : 18, lineHeight: 1.65, color: sombre ? 'rgba(255,255,255,.8)' : doux }}>{intro}</p>}
    </div>
  );

  const interrupteur = (large = false) => (
    <div role="group" aria-label="Type de service" style={{ position: 'relative', display: 'inline-flex', padding: 4, borderRadius: 40, background: 'rgba(255,255,255,.16)', border: '1px solid rgba(255,255,255,.35)', backdropFilter: 'blur(6px)', WebkitBackdropFilter: 'blur(6px)' }}>
      <span aria-hidden="true" style={{ position: 'absolute', top: 4, bottom: 4, left: mode === 'residentiel' ? 4 : '50%', width: 'calc(50% - 4px)', borderRadius: 40, background: accent, transition: 'left .35s cubic-bezier(.3,.7,.2,1)', boxShadow: `0 4px 16px ${rgba(accent, 0.5)}` }} />
      {([['residentiel', c.libelleResidentiel], ['commercial', c.libelleCommercial]] as [ModeNet, string][]).map(([m, nom]) => (
        <button key={m} type="button" aria-pressed={mode === m} onClick={() => changerMode(m)}
          style={{ position: 'relative', zIndex: 1, minWidth: large ? (mobile ? 130 : 170) : 120, padding: large ? (mobile ? '11px 20px' : '13px 28px') : '10px 18px', background: 'transparent', border: 'none', cursor: 'pointer', fontFamily: TITRE, fontWeight: 600, fontSize: px(mobile ? 15 : 16), color: mode === m ? texteSur(accent) : '#ffffff', transition: 'color .3s' }}>{nom}</button>
      ))}
    </div>
  );

  const etoiles = (n: number) => <span aria-label={`${n} étoiles sur 5`} style={{ color: etincelle, letterSpacing: 2, fontSize: 18 }}>{'★'.repeat(n)}<span style={{ opacity: 0.25 }}>{'★'.repeat(5 - n)}</span></span>;
  const pastille = (actif: boolean): React.CSSProperties => ({
    fontFamily: TITRE, fontWeight: 600, fontSize: px(15), minWidth: 46, padding: '10px 14px', borderRadius: 12, cursor: 'pointer',
    border: `2px solid ${actif ? accent : bord}`, background: actif ? accent : surface, color: actif ? texteSur(accent) : clair, transition: 'all .2s',
  });

  const hauteurAA = mobile ? 250 : 420;

  return (
    <div ref={racine} className={classeRacine}
      style={{ position: 'relative', fontFamily: SANS, color: clair, background: fond, overflowX: 'clip', overflowWrap: 'break-word', minHeight: isPreview ? 700 : '100vh' } as React.CSSProperties}>
      <link rel="stylesheet" href={`https://fonts.googleapis.com/css2?family=${police.lien}&display=swap`} />
      <style>{`
        .nt *, .nt *::before, .nt *::after { box-sizing: border-box; }
        .nt a { color: inherit; }
        .nt button:focus-visible, .nt a:focus-visible, .nt input:focus-visible, .nt [role="button"]:focus-visible, .nt [role="slider"]:focus-visible { outline: 3px solid ${etincelle}; outline-offset: 3px; }
        .nt.nt-app .nt-rev { opacity: 0; transform: translateY(26px); }
        .nt.nt-app .nt-rev.nt-vu { opacity: 1; transform: none; transition: opacity .8s ease var(--d, 0s), transform .8s cubic-bezier(.2,.8,.2,1) var(--d, 0s); }
        .nt .nt-carte { transition: transform .3s, box-shadow .3s, border-color .3s; }
        .nt .nt-carte:hover { transform: translateY(-5px); box-shadow: 0 20px 44px rgba(10,39,66,.16); border-color: ${accent} !important; }
        .nt .nt-bouton { transition: transform .2s, box-shadow .2s, filter .2s; }
        .nt .nt-bouton:hover { transform: translateY(-2px); box-shadow: 0 10px 26px ${rgba(accent, 0.38)}; filter: brightness(1.05); }
        .nt .nt-lien:hover { color: ${accent}; }
        .nt .nt-coche { display: inline-flex; width: 22px; height: 22px; border-radius: 50%; align-items: center; justify-content: center; flex-shrink: 0; background: ${accent}; color: ${texteSur(accent)}; font-size: 13px; font-weight: 800; margin-top: 1px; }
        .nt.nt-coch .nt-rev .nt-coche { transform: scale(0); }
        .nt.nt-coch .nt-rev.nt-vu .nt-coche { transform: scale(1); transition: transform .45s cubic-bezier(.3,1.6,.5,1) calc(.3s + var(--k, 0) * .16s); }
        .nt .nt-bulle { position: absolute; bottom: -60px; border-radius: 50%; border: 1.5px solid rgba(255,255,255,.55); background: radial-gradient(circle at 30% 28%, rgba(255,255,255,.55), rgba(255,255,255,.08) 55%, rgba(255,255,255,0)); animation: nt-monte linear infinite; pointer-events: none; z-index: 1; }
        @keyframes nt-monte { 0% { transform: translate3d(0, 0, 0) scale(.9); opacity: 0; } 12% { opacity: .9; } 100% { transform: translate3d(var(--dx, 20px), -110vh, 0) scale(1.05); opacity: 0; } }
        .nt .nt-brillant { position: absolute; top: -20%; bottom: -20%; width: 18%; background: linear-gradient(90deg, transparent, rgba(255,255,255,.12), transparent); transform: skewX(-18deg); pointer-events: none; }
        .nt .nt-etin { position: absolute; z-index: 5; pointer-events: none; font-size: 26px; line-height: 1; opacity: 0; margin: -13px 0 0 -13px; text-shadow: 0 0 10px currentColor; }
        .nt .nt-etin.nt-etin-on { animation: nt-etin .9s ease-out forwards; }
        @keyframes nt-etin { 0% { opacity: 0; transform: scale(.2) rotate(0deg); } 30% { opacity: 1; transform: scale(1.1) rotate(25deg); } 100% { opacity: 0; transform: scale(.4) rotate(70deg) translateY(-10px); } }
        @keyframes nt-indice { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-4px); } }
        .nt .nt-balai { position: absolute; top: -10%; bottom: -10%; left: -30%; width: 30%; background: linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,.85), rgba(255,255,255,0)); transform: skewX(-16deg); z-index: 8; pointer-events: none; animation: nt-balai .95s cubic-bezier(.4,.1,.3,1) forwards; }
        @keyframes nt-balai { from { left: -30%; } to { left: 120%; } }
        .nt .nt-entre { animation: nt-entre .6s cubic-bezier(.2,.8,.2,1) both; }
        @keyframes nt-entre { from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: none; } }
        .nt .nt-faq-q { width: 100%; text-align: left; background: none; border: none; cursor: pointer; display: flex; justify-content: space-between; align-items: center; gap: 16px; padding: 20px 0; font-family: ${TITRE}; font-weight: 600; color: ${clair}; font-size: ${px(mobile ? 16 : 18)}px; }
        .nt .nt-plus { transition: transform .3s; flex-shrink: 0; width: 32px; height: 32px; border-radius: 50%; background: ${rgba(accent, 0.14)}; color: ${accent}; display: inline-flex; align-items: center; justify-content: center; font-size: 20px; }
        .nt input[type="range"] { width: 100%; accent-color: ${accent}; }
        .nt.nt-fige *, .nt.nt-fige *::before, .nt.nt-fige *::after { animation: none !important; transition: none !important; }
        .nt.nt-fige .nt-rev { opacity: 1 !important; transform: none !important; }
        .nt.nt-fige .nt-coche { transform: none !important; }
        .nt.nt-fige .nt-bulle, .nt.nt-fige .nt-brillant { display: none; }
        @media (prefers-reduced-motion: reduce) {
          .nt *, .nt *::before, .nt *::after { animation: none !important; transition: none !important; }
          .nt .nt-rev, .nt .nt-coche { opacity: 1 !important; transform: none !important; }
          .nt .nt-bulle { display: none; }
        }
      `}</style>

      {/* ── MENU ── */}
      <nav aria-label="Menu principal" style={{ position: isPreview ? 'sticky' : 'fixed', top: 0, left: 0, right: 0, zIndex: 40, background: voile(marine, 'f2'), backdropFilter: 'blur(10px)', WebkitBackdropFilter: 'blur(10px)', borderBottom: '1px solid rgba(255,255,255,.1)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: mobile ? '10px 16px' : '13px 38px', maxWidth: 1400, margin: '0 auto' }}>
          <button type="button" onClick={() => { setMenuOuvert(false); racine.current?.scrollIntoView({ behavior: fige ? 'auto' : 'smooth', block: 'start' }); }}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#fff', fontFamily: TITRE, fontSize: px(mobile ? 19 : 23), fontWeight: 700, padding: 0, textAlign: 'left', minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            <span aria-hidden="true" style={{ color: etincelle, marginRight: 8 }}>✦</span>{c.nom}
          </button>
          {navCompact ? (
            <button type="button" aria-label={menuOuvert ? 'Fermer le menu' : 'Ouvrir le menu'} aria-expanded={menuOuvert} onClick={() => setMenuOuvert(o => !o)}
              style={{ background: 'transparent', border: '1.5px solid rgba(255,255,255,.6)', borderRadius: 10, width: 46, height: 40, cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 5, flexShrink: 0 }}>
              {[0, 1, 2].map(i => <span key={i} style={{ display: 'block', width: 22, height: 2, background: '#fff', borderRadius: 2 }} />)}
            </button>
          ) : (
            <div style={{ display: 'flex', gap: largeur < 1200 ? 14 : 22, flexWrap: 'wrap', justifyContent: 'flex-end', alignItems: 'center' }}>
              {menu.map(([id, nom]) => (
                <button key={id} type="button" onClick={() => aller(id)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,.92)', fontFamily: TITRE, fontWeight: 500, fontSize: px(largeur < 1200 ? 13 : 14.5), padding: '2px 0' }}>{nom}</button>
              ))}
            </div>
          )}
        </div>
        {navCompact && menuOuvert && (
          <div style={{ background: marine, borderTop: '1px solid rgba(255,255,255,.12)', padding: '6px 16px 14px', display: 'flex', flexDirection: 'column', maxHeight: '70vh', overflowY: 'auto' }}>
            {menu.map(([id, nom]) => (
              <button key={id} type="button" onClick={() => aller(id)}
                style={{ textAlign: 'left', background: 'none', border: 'none', borderBottom: '1px solid rgba(255,255,255,.12)', cursor: 'pointer', color: '#fff', fontFamily: TITRE, fontWeight: 500, fontSize: px(16), padding: '14px 4px' }}>{nom}</button>
            ))}
          </div>
        )}
      </nav>
      {!isPreview && <div style={{ height: mobile ? 56 : 62, background: marine }} />}

      {/* ── ACCUEIL ── */}
      <header data-ancre="accueil" style={{ position: 'relative', overflow: 'hidden', touchAction: 'pan-y', background: `linear-gradient(135deg, ${marine} 0%, #0c4a6e 55%, ${rgba(accent, 1)} 150%)`, minHeight: isPreview ? (mobile ? 620 : 640) : (mobile ? 600 : 'max(640px, 88vh)'), display: 'flex', alignItems: 'center' }}>
        {photoHero && <div key={photoHero} className={fige ? undefined : 'nt-entre'} aria-hidden="true" style={{ position: 'absolute', inset: 0, backgroundImage: fondImage(photoHero), backgroundSize: 'cover', backgroundPosition: 'center' }} />}
        <div aria-hidden="true" style={{ position: 'absolute', inset: 0, background: photoHero ? `linear-gradient(180deg, ${rgba(marine, c.voileAccueil / 130)}, ${rgba(marine, Math.min(0.95, c.voileAccueil / 100 + 0.2))})` : 'transparent' }} />
        {!photoHero && <><span className="nt-brillant" style={{ left: '22%' }} aria-hidden="true" /><span className="nt-brillant" style={{ left: '58%', width: '9%' }} aria-hidden="true" /></>}
        {c.fxBulles && !fige && Array.from({ length: mobile ? Math.round(c.fxBullesNombre * 0.6) : c.fxBullesNombre }).map((_, i) => {
          const t = 10 + alea(i, 1) * 46;
          return <span key={i} className="nt-bulle" aria-hidden="true" style={{ left: `${alea(i, 2) * 100}%`, width: t, height: t, animationDuration: `${9 + alea(i, 3) * 12}s`, animationDelay: `-${alea(i, 4) * 14}s`, ['--dx' as any]: `${(alea(i, 5) - 0.5) * 80}px` } as React.CSSProperties} />;
        })}
        <div style={{ position: 'relative', zIndex: 3, width: '100%', maxWidth: 1280, margin: '0 auto', padding: mobile ? '52px 18px 56px' : '70px 40px 80px' }}>
          <div style={{ position: 'relative', zIndex: 2, maxWidth: 800 }}>
            {c.surtitre && <p style={{ margin: '0 0 16px', fontFamily: TITRE, fontWeight: 600, fontSize: px(mobile ? 13 : 15), letterSpacing: 3, textTransform: 'uppercase', color: etincelle }}>{c.surtitre}</p>}
            <h1 style={{ margin: 0, fontFamily: TITRE, fontWeight: 700, fontSize: px(Math.round(Math.max(33, Math.min(70, largeur * (mobile ? 0.092 : 0.05))))), lineHeight: 1.08, letterSpacing: '-0.02em', color: '#fff', textShadow: '0 3px 20px rgba(0,0,0,.35)', overflowWrap: 'anywhere' }}>{c.titre}</h1>
            {introAccueil && <p key={mode} className={fige ? undefined : 'nt-entre'} style={{ margin: '20px 0 0', maxWidth: 600, fontSize: mobile ? 16.5 : 19, lineHeight: 1.65, color: 'rgba(255,255,255,.92)' }}>{introAccueil}</p>}
          </div>
          <div style={{ position: 'relative', zIndex: 6, marginTop: 26 }}>
            {tous.some(s => s.type === 'residentiel') && tous.some(s => s.type === 'commercial') && interrupteur(true)}
            <div style={{ marginTop: 22, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              {c.boutonPrincipal && <button type="button" className="nt-bouton" style={bouton()} onClick={() => aller(voir.estimateur ? 'estimateur' : voir.contact ? 'contact' : 'services')}>{c.boutonPrincipal}</button>}
              {c.boutonSecondaire && <button type="button" className="nt-bouton" style={bouton(true, true)} onClick={() => aller(voir.services ? 'services' : voir.contact ? 'contact' : 'estimateur')}>{c.boutonSecondaire}</button>}
            </div>
          </div>
        </div>
        {c.fxBuee && c.fxBueeForce > 0 && <Buee couleur="#cfeaf4" force={c.fxBueeForce} fige={fige} etincelles={c.fxEtincelles} couleurEtincelle={etincelle} mobile={mobile} />}
      </header>

      {/* ── CHIFFRES ── */}
      {chiffres.length > 0 && (
        <div style={{ background: surface, borderBottom: `1px solid ${bord}`, position: 'relative' }}>
          <div style={{ maxWidth: 1200, margin: '0 auto', padding: mobile ? '24px 16px' : '34px 40px', display: 'grid', gridTemplateColumns: mobile ? 'repeat(2, minmax(0, 1fr))' : `repeat(${chiffres.length}, minmax(0, 1fr))`, gap: mobile ? 20 : 26, textAlign: 'center' }}>
            {chiffres.map((x, i) => (
              <div key={i} style={{ minWidth: 0 }}>
                <p style={{ margin: 0, fontFamily: TITRE, fontWeight: 700, fontSize: px(mobile ? 28 : 40), lineHeight: 1.05, color: accent }}>{x.valeur}</p>
                <p style={{ margin: '6px 0 0', fontSize: mobile ? 13.5 : 15, color: doux }}>{x.nom}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── SERVICES ── */}
      {voir.services && (
        <section data-ancre="services" style={{ position: 'relative', overflow: 'hidden', background: fond, padding: secPad }}>
          {c.fxBalai && !fige && balai > 0 && <span key={balai} className="nt-balai" aria-hidden="true" />}
          <div style={{ maxWidth: 1280, margin: '0 auto' }}>
            {titreSection('Services', c.titreServices, c.texteServices)}
            {tous.some(s => s.type === 'residentiel') && tous.some(s => s.type === 'commercial') && (
              <div className="nt-rev" style={{ marginBottom: mobile ? 22 : 32, background: marine, display: 'inline-block', borderRadius: 40 }}>{interrupteur()}</div>
            )}
            {visibles.length === 0 && <p style={{ color: doux }}>Aucun service dans cette catégorie pour le moment.</p>}
            <div key={mode} className={fige ? undefined : 'nt-entre'} style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'repeat(auto-fill, minmax(320px, 1fr))', gap: mobile ? 16 : 24 }}>
              {visibles.map((s, i) => {
                const inclus = lignes(s.inclus, 6);
                return (
                  <article key={s.nom + i} className="nt-rev nt-carte" style={{ background: surface, border: `1px solid ${bord}`, borderRadius: 18, padding: mobile ? '22px 20px' : '28px 28px', display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 16 }}>
                      <span aria-hidden="true" style={{ width: 56, height: 56, borderRadius: 16, background: marine, color: etincelle, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 28 }}>{s.emoji || '🧹'}</span>
                      <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: 0.5, padding: '5px 11px', borderRadius: 20, background: s.mode === 'calcule' ? rgba(accent, 0.15) : rgba(clair, 0.07), color: s.mode === 'calcule' ? accent : doux, filter: s.mode === 'calcule' ? 'brightness(.8)' : undefined }}>{s.mode === 'calcule' ? c.badgeEnLigne : c.badgeSoumission}</span>
                    </div>
                    <h3 style={{ margin: '0 0 8px', fontFamily: TITRE, fontWeight: 700, fontSize: px(mobile ? 21 : 24), lineHeight: 1.2, color: clair }}>{s.nom}</h3>
                    {s.description && <p style={{ margin: '0 0 16px', fontSize: 15.5, lineHeight: 1.6, color: doux }}>{s.description}</p>}
                    {inclus.length > 0 && (
                      <ul style={{ listStyle: 'none', margin: '0 0 20px', padding: 0, display: 'grid', gap: 9 }}>
                        {inclus.map((x, k) => <li key={k} style={{ display: 'flex', gap: 11, fontSize: 15, lineHeight: 1.45 }}><span className="nt-coche" aria-hidden="true" style={{ ['--k' as any]: k } as React.CSSProperties}>✓</span><span style={{ minWidth: 0 }}>{x}</span></li>)}
                      </ul>
                    )}
                    <div style={{ marginTop: 'auto' }}>
                      <button type="button" className="nt-bouton" style={{ ...bouton(s.mode === 'soumission'), width: '100%' }} onClick={() => choisirService(s.nom)}>{s.mode === 'calcule' ? c.boutonReserver : c.boutonSoumission}</button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ── ESTIMATEUR ── */}
      {voir.estimateur && sv && (
        <section data-ancre="estimateur" style={{ position: 'relative', background: surface, padding: secPad, borderTop: `1px solid ${bord}`, borderBottom: `1px solid ${bord}` }}>
          <div style={{ maxWidth: 1180, margin: '0 auto' }}>
            {titreSection('Estimation', c.titreEstimateur, c.texteEstimateur)}
            <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'minmax(0, 1.05fr) minmax(0, 1fr)', gap: mobile ? 22 : 40, alignItems: 'start' }}>
              <div className="nt-rev" style={{ display: 'grid', gap: 26 }}>
                <div>
                  <p style={{ margin: '0 0 10px', fontFamily: TITRE, fontWeight: 600, fontSize: px(15) }}>1. Type de service</p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {visibles.map((s, i) => <button key={s.nom + i} type="button" aria-pressed={idx === i} onClick={() => setIdx(i)} style={{ ...pastille(idx === i), textAlign: 'left' }}>{s.emoji} {s.nom}</button>)}
                  </div>
                </div>
                {sv.mode === 'calcule' && sv.qChambres && (
                  <div>
                    <p style={{ margin: '0 0 10px', fontFamily: TITRE, fontWeight: 600, fontSize: px(15) }}>Chambres</p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>{[0, 1, 2, 3, 4, 5, 6].map(n => <button key={n} type="button" aria-pressed={chambres === n} onClick={() => setChambres(n)} style={pastille(chambres === n)}>{n === 0 ? 'Studio' : n}</button>)}</div>
                  </div>
                )}
                {sv.mode === 'calcule' && sv.qSdb && (
                  <div>
                    <p style={{ margin: '0 0 10px', fontFamily: TITRE, fontWeight: 600, fontSize: px(15) }}>Salles de bain</p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>{[1, 2, 3, 4, 5].map(n => <button key={n} type="button" aria-pressed={sdb === n} onClick={() => setSdb(n)} style={pastille(sdb === n)}>{n}</button>)}</div>
                  </div>
                )}
                {sv.mode === 'calcule' && sv.qSuperficie && (
                  <div>
                    <label htmlFor="nt-sup" style={{ display: 'flex', justifyContent: 'space-between', margin: '0 0 10px', fontFamily: TITRE, fontWeight: 600, fontSize: px(15) }}><span>Superficie</span><span style={{ color: accent, filter: 'brightness(.85)' }}>{String(supOk).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} pi²</span></label>
                    <input id="nt-sup" type="range" min={supMin} max={supMax} step={100} value={supOk} onChange={e => setSuperficie(Number(e.target.value))} />
                  </div>
                )}
                {sv.mode === 'calcule' && sv.qFrequence && frequences.length > 0 && (
                  <div>
                    <p style={{ margin: '0 0 10px', fontFamily: TITRE, fontWeight: 600, fontSize: px(15) }}>Fréquence</p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>{frequences.map((f, i) => <button key={f.nom + i} type="button" aria-pressed={freqIdx === i} onClick={() => setFreqIdx(i)} style={pastille(freqIdx === i)}>{f.nom}{f.ajustement !== 0 ? ` (${f.ajustement > 0 ? '+' : '−'}${Math.abs(f.ajustement)} %)` : ''}</button>)}</div>
                  </div>
                )}
                {sv.mode === 'calcule' && sv.qOptions && optionsMode.length > 0 && (
                  <div>
                    <p style={{ margin: '0 0 10px', fontFamily: TITRE, fontWeight: 600, fontSize: px(15) }}>Options</p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                      {optionsMode.map((o, i) => (
                        <button key={o.nom + i} type="button" aria-pressed={!!optsSel[o.nom]} onClick={() => setOptsSel(p => ({ ...p, [o.nom]: !p[o.nom] }))} style={pastille(!!optsSel[o.nom])}>
                          {optsSel[o.nom] ? '✓ ' : '+ '}{o.nom}{o.prix > 0 ? ` (${argent(o.prix, c.devise)})` : ''}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                {sv.mode === 'soumission' && (
                  <div style={{ background: rgba(accent, 0.1), border: `1px solid ${rgba(accent, 0.35)}`, borderRadius: 14, padding: '18px 20px' }}>
                    <p style={{ margin: 0, fontWeight: 700, fontFamily: TITRE }}>Ce service se prépare sur mesure.</p>
                    <p style={{ margin: '6px 0 0', color: doux, lineHeight: 1.6 }}>Décrivez votre besoin dans le formulaire : nous vous répondons avec une soumission.</p>
                  </div>
                )}
              </div>

              <div className="nt-rev" style={{ position: mobile ? 'static' : 'sticky', top: 90, background: fond, border: `2px solid ${accent}`, borderRadius: 20, padding: mobile ? '24px 18px' : '32px 30px', boxShadow: `0 24px 60px ${rgba(marine, 0.14)}` }}>
                <p style={{ margin: 0, fontFamily: TITRE, fontWeight: 600, fontSize: px(14), letterSpacing: 2, textTransform: 'uppercase', color: accent, filter: 'brightness(.85)' }}>Votre estimation</p>
                <p style={{ margin: '6px 0 2px', fontSize: 15, color: doux }}>{sv.emoji} {sv.nom}</p>
                {calcule ? (
                  <>
                    <p style={{ margin: '10px 0 4px', fontFamily: TITRE, fontWeight: 700, fontSize: px(mobile ? 38 : 50), lineHeight: 1.05, color: clair, overflowWrap: 'anywhere' }} aria-live="polite">
                      {c.affichage === 'apartir' && <span style={{ fontSize: '0.4em', fontWeight: 600, marginRight: 8, color: doux }}>À partir de</span>}
                      {c.affichage === 'exact' && <Montant valeur={calcule.total} fige={fige} format={n => argent(n, c.devise)} />}
                      {c.affichage === 'apartir' && <Montant valeur={bas} fige={fige} format={n => argent(n, c.devise)} />}
                      {c.affichage === 'fourchette' && <><Montant valeur={bas} fige={fige} format={n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} /> – <Montant valeur={haut} fige={fige} format={n => argent(n, c.devise)} /></>}
                    </p>
                    {c.detailEstimation && calcule.lignes.length > 0 && (
                      <div style={{ margin: '16px 0 4px', borderTop: `1px solid ${bord}` }}>
                        {calcule.lignes.map((l, i) => <div key={i} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, padding: '8px 0', borderBottom: `1px solid ${bord}`, fontSize: 14.5 }}><span style={{ color: doux }}>{l.nom}</span><span style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>{l.montant}</span></div>)}
                        {calcule.minimumApplique && <p style={{ margin: '8px 0 0', fontSize: 13, color: doux }}>Prix minimum de déplacement appliqué.</p>}
                      </div>
                    )}
                  </>
                ) : (
                  <p style={{ margin: '12px 0 4px', fontFamily: TITRE, fontWeight: 700, fontSize: px(mobile ? 28 : 34), lineHeight: 1.1 }}>Prix sur mesure</p>
                )}
                {c.noteEstimation && <p style={{ margin: '12px 0 0', fontSize: 13.5, lineHeight: 1.55, color: doux }}>{c.noteEstimation}</p>}
                <div style={{ marginTop: 22, borderTop: `1px solid ${bord}`, paddingTop: 20 }}>
                  <AddonContactVitrine
                    isMobile={mobile}
                    theme={{ ...themeAddon, bg: fond, taille: 'moyen' }}
                    data={{
                      titre: '',
                      champs: champsEstimation,
                      boutonTexte: c.boutonEstimateur,
                      messageSuccesTitre: c.succesTitre,
                      messageSuccesTexte: c.succesTexte,
                      messageSuccesEmoji: '✨',
                      endpoint: '/api/vitrines-contact',
                      vendeurId: vendeurId || 0,
                      templateId: 'vitrine-nettoyage',
                      composerMessage: composerEstimation,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ── AVANT / APRÈS ── */}
      {voir.avantapres && (
        <section data-ancre="avantapres" style={{ position: 'relative', background: fond, padding: secPad }}>
          <div style={{ maxWidth: 1280, margin: '0 auto' }}>
            {titreSection('Résultats', c.titreAvant, c.texteAvant)}
            <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : paires.length === 1 ? 'minmax(0, 1fr)' : 'repeat(auto-fit, minmax(420px, 1fr))', gap: mobile ? 26 : 34 }}>
              {paires.map((p, i) => (
                <figure key={i} className="nt-rev" style={{ margin: 0, minWidth: 0 }}>
                  <AvantApres paire={p} v={i % 3} accent={accent} etincelle={etincelle} hauteur={hauteurAA} />
                  {(p.titre || p.legende) && <figcaption style={{ marginTop: 12 }}>{p.titre && <strong style={{ display: 'block', fontFamily: TITRE, fontSize: px(18) }}>{p.titre}</strong>}{p.legende && <span style={{ color: doux, fontSize: 15 }}>{p.legende}</span>}</figcaption>}
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── COMMENT ÇA MARCHE ── */}
      {voir.etapes && (
        <section data-ancre="etapes" style={{ position: 'relative', background: marine, padding: secPad, overflow: 'hidden' }}>
          <div style={{ maxWidth: 1180, margin: '0 auto' }}>
            {titreSection('Étapes', c.titreEtapes, c.texteEtapes, false, true)}
            <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : `repeat(${Math.min(etapes.length, 4)}, minmax(0, 1fr))`, gap: mobile ? 18 : 26 }}>
              {etapes.map((e, i) => (
                <div key={i} className="nt-rev" style={{ background: 'rgba(255,255,255,.06)', border: '1px solid rgba(255,255,255,.14)', borderRadius: 18, padding: mobile ? '22px 20px' : '28px 24px', minWidth: 0 }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 46, height: 46, borderRadius: '50%', background: accent, color: texteSur(accent), fontFamily: TITRE, fontWeight: 700, fontSize: 20, marginBottom: 14 }}>{i + 1}</span>
                  <h3 style={{ margin: '0 0 8px', fontFamily: TITRE, fontWeight: 700, fontSize: px(mobile ? 19 : 21), color: '#fff' }}>{e.titre}</h3>
                  {e.texte && <p style={{ margin: 0, fontSize: 15.5, lineHeight: 1.6, color: 'rgba(255,255,255,.78)' }}>{e.texte}</p>}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── ENGAGEMENTS ── */}
      {voir.engagements && (
        <section data-ancre="engagements" style={{ position: 'relative', background: surface, padding: secPad }}>
          <div style={{ maxWidth: 1280, margin: '0 auto' }}>
            {titreSection('Engagements', c.titreEngagements, c.texteEngagements)}
            <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'repeat(2, minmax(0, 1fr))' : 'repeat(auto-fit, minmax(250px, 1fr))', gap: mobile ? 12 : 22 }}>
              {engagements.map((e, i) => (
                <div key={i} className="nt-rev nt-carte" style={{ background: fond, border: `1px solid ${bord}`, borderRadius: 18, padding: mobile ? '18px 14px' : '26px 24px', minWidth: 0 }}>
                  <span aria-hidden="true" style={{ display: 'inline-flex', width: 52, height: 52, borderRadius: 15, background: rgba(accent, 0.14), alignItems: 'center', justifyContent: 'center', fontSize: 26, marginBottom: 12 }}>{e.emoji || '✓'}</span>
                  <h3 style={{ margin: '0 0 6px', fontFamily: TITRE, fontWeight: 700, fontSize: px(mobile ? 16 : 19), lineHeight: 1.25 }}>{e.titre}</h3>
                  {e.texte && <p style={{ margin: 0, fontSize: mobile ? 14 : 15, lineHeight: 1.55, color: doux }}>{e.texte}</p>}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── ZONES ── */}
      {voir.zones && (
        <section data-ancre="zones" style={{ position: 'relative', background: fond, padding: secPad }}>
          <div style={{ maxWidth: 1100, margin: '0 auto', textAlign: 'center' }}>
            {titreSection('Secteurs', c.titreZones, c.texteZones, true)}
            <div className="nt-rev" style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
              {zones.map((z, i) => <span key={i} style={{ background: surface, border: `1px solid ${bord}`, borderRadius: 40, padding: '10px 20px', fontFamily: TITRE, fontWeight: 600, fontSize: px(15), boxShadow: '0 2px 8px rgba(10,39,66,.06)' }}><span aria-hidden="true" style={{ color: accent, marginRight: 8 }}>●</span>{z}</span>)}
            </div>
          </div>
        </section>
      )}

      {/* ── TÉMOIGNAGES ── */}
      {voir.avis && (
        <section data-ancre="avis" style={{ position: 'relative', background: surface, padding: secPad }}>
          <div style={{ maxWidth: 1280, margin: '0 auto' }}>
            {titreSection('Avis', c.titreAvis, c.texteAvis)}
            <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'repeat(auto-fit, minmax(300px, 1fr))', gap: mobile ? 16 : 24 }}>
              {avis.map((a, i) => (
                <figure key={i} className="nt-rev nt-carte" style={{ margin: 0, background: fond, border: `1px solid ${bord}`, borderRadius: 18, padding: mobile ? '22px 20px' : '28px 26px', display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                  {etoiles(a.note)}
                  <blockquote style={{ margin: '14px 0 18px', fontSize: mobile ? 16 : 17, lineHeight: 1.65 }}>{a.citation}</blockquote>
                  <figcaption style={{ marginTop: 'auto', fontSize: 14.5 }}><strong style={{ fontFamily: TITRE }}>{a.nom}</strong>{a.detail && <span style={{ color: doux }}> · {a.detail}</span>}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── FAQ ── */}
      {voir.faq && (
        <section data-ancre="faq" style={{ position: 'relative', background: fond, padding: secPad }}>
          <div style={{ maxWidth: 860, margin: '0 auto' }}>
            {titreSection('FAQ', c.titreFaq, c.texteFaq)}
            <div className="nt-rev" style={{ background: surface, border: `1px solid ${bord}`, borderRadius: 18, padding: mobile ? '4px 18px' : '8px 32px' }}>
              {faq.map((f, i) => {
                const ouverte = faqOuverte === i;
                return (
                  <div key={i} style={{ borderBottom: i === faq.length - 1 ? 'none' : `1px solid ${bord}` }}>
                    <button type="button" className="nt-faq-q" aria-expanded={ouverte} aria-controls={`nt-faq-${i}`} onClick={() => setFaqOuverte(ouverte ? -1 : i)}>
                      <span>{f.question}</span><span className="nt-plus" aria-hidden="true" style={{ transform: ouverte ? 'rotate(45deg)' : 'none' }}>+</span>
                    </button>
                    {ouverte && f.reponse && <p id={`nt-faq-${i}`} className={fige ? undefined : 'nt-entre'} style={{ margin: '0 0 20px', fontSize: 16, lineHeight: 1.7, color: doux }}>{f.reponse}</p>}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ── CONTACT ── */}
      {voir.contact && (
        <section data-ancre="contact" style={{ position: 'relative', background: surface, padding: secPad, borderTop: `1px solid ${bord}` }}>
          <div style={{ maxWidth: 820, margin: '0 auto' }}>
            {titreSection('Contact', c.titreContact, c.texteContact)}
            <div className="nt-rev" style={{ background: fond, border: `1px solid ${bord}`, borderRadius: 20, padding: mobile ? '22px 18px' : '34px 36px', boxShadow: '0 20px 50px rgba(10,39,66,.08)' }}>
              <AddonContactVitrine
                isMobile={mobile}
                theme={{ ...themeAddon, bg: fond, taille: 'grand' }}
                data={{
                  titre: '',
                  champs: champsContact,
                  boutonTexte: c.boutonContact,
                  messageSuccesTitre: c.succesTitre,
                  messageSuccesTexte: c.succesTexte,
                  messageSuccesEmoji: '✨',
                  endpoint: '/api/vitrines-contact',
                  vendeurId: vendeurId || 0,
                  templateId: 'vitrine-nettoyage',
                }}
              />
            </div>
          </div>
        </section>
      )}

      {/* ── RÉSERVATION ET ABONNEMENT (add-ons) ── */}
      <AddonsReservationVitrine siteId={siteId} reservationActive={reservationActive} abonnementActif={abonnementActif}
        idReservation="nt-reserver" idAbonnement="nt-abonnements" theme={themeAddon} />

      {/* ── PUB SPONSOR (add-on) ── */}
      {pubActive && !!vendeurId && (
        <div style={{ maxWidth: 1100, margin: '0 auto', padding: '10px 16px 30px' }}>
          <div style={{ background: surface, border: `1px solid ${bord}`, padding: 16, borderRadius: 14 }}>
            <AddonPubSponsor theme={themeAddon} data={{ siteId: vendeurId, gestionnaireId: vendeurId, pubActive, categorieSite: 'general', titreLabel: 'Nos partenaires' }} />
          </div>
        </div>
      )}

      {/* ── PIED DE PAGE ── */}
      <footer style={{ background: marine, color: '#fff', padding: mobile ? '38px 16px 90px' : '58px 40px 80px' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>
          {!!vendeurId && (
            <div style={{ maxWidth: 900, margin: '0 0 32px' }}>
              <BoutiqueInfolettre gestionnaireId={vendeurId} couleur={accent}
                theme={{ titre: '#ffffff', doux: 'rgba(255,255,255,.75)', bord: 'rgba(255,255,255,.4)', champFond: '#ffffff', champBord: 'rgba(255,255,255,.6)', champTexte: '#111111', boutonTexte: texteSur(accent) }} />
            </div>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'minmax(0, 1.2fr) minmax(0, 1fr) minmax(0, 1fr)', gap: mobile ? 26 : 40, alignItems: 'start' }}>
            <div>
              <p style={{ margin: 0, fontFamily: TITRE, fontWeight: 700, fontSize: px(mobile ? 22 : 27), lineHeight: 1.15 }}><span aria-hidden="true" style={{ color: etincelle, marginRight: 8 }}>✦</span>{c.nom}</p>
              {voirPied && (
                <div style={{ marginTop: 16, fontSize: 15, lineHeight: 1.7, color: 'rgba(255,255,255,.8)' }}>
                  {adresse && <p style={{ margin: 0 }}>{adresse}</p>}
                  {c.telephone && <p style={{ margin: 0 }}><a href={lienTel(c.telephone)} className="nt-lien">{c.telephone}</a></p>}
                  {c.courriel && <p style={{ margin: 0, overflowWrap: 'anywhere' }}><a href={`mailto:${c.courriel}`} className="nt-lien">{c.courriel}</a></p>}
                </div>
              )}
            </div>
            {liens.length > 0 && (
              <div>
                <p style={{ margin: '0 0 10px', fontFamily: TITRE, fontWeight: 600, fontSize: px(14), letterSpacing: 2, textTransform: 'uppercase', color: etincelle }}>Nous suivre</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 15.5 }}>
                  {liens.map((l, i) => <a key={i} href={l.url} target="_blank" rel="noopener noreferrer" className="nt-lien" style={{ textDecoration: 'none', color: '#fff' }}>{l.nom} ↗</a>)}
                </div>
              </div>
            )}
            <div style={{ fontSize: 14, lineHeight: 1.6, color: 'rgba(255,255,255,.75)' }}>
              <p style={{ margin: 0 }}>© {new Date().getFullYear()} {c.nom}{c.piedDePage ? ` — ${c.piedDePage}` : ''}</p>
              {!cacherBadge && <p style={{ margin: '6px 0 0', fontSize: 12.5, opacity: 0.75 }}>Propulsé par <strong>e-Vend Studio</strong></p>}
            </div>
          </div>
        </div>
      </footer>

      {/* ── WHATSAPP (bouton flottant) ET BOUTON « EFFETS » ── */}
      <div style={{ position: isPreview ? 'sticky' : 'fixed', bottom: 0, left: 0, right: 0, height: 0, zIndex: 70 }}>
        {c.fxBoutonCalme && (
          <button type="button" onClick={changerCalme} aria-pressed={calme} aria-label={calme ? 'Effets visuels désactivés. Toucher pour les réactiver.' : 'Effets visuels activés. Toucher pour les désactiver.'}
            style={{ position: 'absolute', left: 12, bottom: 12, background: 'rgba(255,255,255,.95)', color: marine, border: `1.5px solid ${accent}`, borderRadius: 40, padding: '8px 16px', cursor: 'pointer', fontFamily: TITRE, fontWeight: 600, fontSize: 13, boxShadow: '0 4px 16px rgba(0,0,0,.2)', whiteSpace: 'nowrap' }}>
            ✦ Effets : <span style={{ color: accent, filter: 'brightness(.8)' }}>{calme ? 'calmes' : 'actifs'}</span>
          </button>
        )}
        {lienWhatsapp && (
          <a href={lienWhatsapp} target="_blank" rel="noopener noreferrer" aria-label="Écrire sur WhatsApp"
            style={{ position: 'absolute', right: 14, bottom: 14, width: 58, height: 58, borderRadius: '50%', background: '#25d366', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 20px rgba(0,0,0,.3)', textDecoration: 'none' }}>
            <svg viewBox="0 0 32 32" width="32" height="32" aria-hidden="true"><path fill="currentColor" d="M16 3C9.4 3 4 8.3 4 14.9c0 2.3.7 4.5 1.9 6.4L4 29l7.9-1.8c1.8 1 3.9 1.5 6.1 1.5 6.6 0 12-5.3 12-11.9S22.6 3 16 3zm0 21.8c-1.9 0-3.8-.5-5.4-1.5l-.4-.2-4.1.9.9-4-.3-.4a9.8 9.8 0 0 1-1.5-5.2C5.2 9.6 10 5 16 5s10.8 4.6 10.8 9.9S22 24.800 16 24.800zm5.400-7.300c-.3-.1-1.800-.9-2.100-1-.3-.1-.5-.1-.7.1-.2.3-.8 1-1 1.200-.2.200-.4.200-.700.100-.3-.1-1.300-.5-2.400-1.500-.9-.8-1.500-1.800-1.700-2.100-.2-.3 0-.5.100-.6.100-.1.300-.4.400-.5.100-.2.200-.3.300-.5.100-.2 0-.4 0-.5-.100-.1-.7-1.600-.9-2.200-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.100-.8.400-.3.300-1 1-1 2.500s1.100 2.900 1.200 3.100c.1.200 2.100 3.200 5.100 4.500.7.300 1.300.5 1.700.6.700.2 1.400.2 1.900.1.600-.1 1.800-.7 2-1.400.3-.7.3-1.300.2-1.400-.1-.1-.3-.2-.6-.3z" /></svg>
          </a>
        )}
      </div>
    </div>
  );
}