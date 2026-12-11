// CHEMIN : src/templates/TemplateTransporteur.tsx
// e-Vend Studio — Template « Transporteur » (vitrine-transporteur) — style « Route, asphalte et jaune »
// Pour une entreprise de camionnage, de transport de marchandise, de livraison ou de déménagement.
// Effets : camion qui traverse la route de l'accueil, phares qui s'allument sur le bouton, cartes « remorque » dont les roues tournent,
// route qui se dessine pendant le défilement avec un camion qui avance (étapes), tableau des départs à lettres qui basculent,
// panneaux routiers, parcours de l'entreprise (ligne du temps) sur une route qui se trace.
// Aucun prix, délai, permis, assurance, capacité ni donnée légale n'est écrit dans le template : tout est rédigé par le gestionnaire.
// Le contenu est enregistré dans config.transporteur du site.
// Les demandes arrivent dans la MESSAGERIE du tableau de bord (aucun courriel envoyé au nom de la plateforme).
// Add-ons branchés ici : Contact, Réservation/Abonnement, Pub sponsor, « Cacher Propulsé par », Infolettre.
// Les politiques sont ajoutées sous le site par SitePreview (PolitiquesVitrine).
// Tout le contenu est affiché comme du TEXTE (jamais en HTML), les nombres sont bornés et les adresses validées.
// Ce fichier est autonome : il ne partage aucun code avec les autres templates (sauf l'outil commun communVitrine).

import React, { useEffect, useRef, useState } from 'react';
import AddonContactVitrine from '../addons/contact/AddonContactVitrine';
import AddonPubSponsor from '../addons/pub-sponsor/AddonPubSponsor';
import AddonsReservationVitrine, { PropsReservationVitrine } from '../addons/vitrine/AddonsReservationVitrine';
import BoutiqueInfolettre from '../components/BoutiqueInfolettre';
import { completer, lienWeb, pex, texteSur, useCacherBadge, useLargeur } from './communVitrine';

// ─── TYPES ─────────────────────────────────────────────────────────

export type PoliceTr = 'bebas' | 'montserrat' | 'chakra';
export type SectionTr = 'services' | 'route' | 'avantages' | 'departs' | 'flotte' | 'histoire' | 'appel' | 'avis' | 'faq' | 'contact';

export interface SectionConfig { id: SectionTr; actif: boolean; ordre: number; label: string; }
export interface ServiceTr { emoji: string; titre: string; texte: string; etiquette: string; photo: string; }
export interface EtapeTr { titre: string; texte: string; }
export interface AvantageTr { emoji: string; titre: string; texte: string; }
export interface DepartTr { depart: string; destination: string; jour: string; heure: string; }
export interface VehiculeTr { nom: string; type: string; texte: string; photo: string; }
export interface JalonTr { annee: string; titre: string; texte: string; photo: string; }
export interface AvisTr { citation: string; nom: string; detail: string; note: number; }
export interface FaqTr { question: string; reponse: string; }
export interface ChiffreTr { valeur: string; nom: string; }
export interface LienTr { nom: string; url: string; }

export interface ConfigTransporteur {
  nom: string;
  surtitre: string;
  titre: string;
  texte: string;
  boutonPrincipal: string;
  boutonSecondaire: string;
  photoAccueil: string;
  bandeau: string;
  chiffres: ChiffreTr[];

  titreServices: string;
  texteServices: string;
  services: ServiceTr[];

  titreRoute: string;
  texteRoute: string;
  etapes: EtapeTr[];

  titreAvantages: string;
  texteAvantages: string;
  avantages: AvantageTr[];

  titreDeparts: string;
  texteDeparts: string;
  noteDeparts: string;
  boutonDepart: string;
  colDepart: string;
  colDestination: string;
  colJour: string;
  colHeure: string;
  departs: DepartTr[];

  titreFlotte: string;
  texteFlotte: string;
  vehicules: VehiculeTr[];

  titreHistoire: string;
  texteHistoire: string;
  jalons: JalonTr[];

  titreAppel: string;
  texteAppel: string;
  boutonAppel: string;
  photoAppel: string;

  titreAvis: string;
  texteAvis: string;
  avis: AvisTr[];

  titreFaq: string;
  texteFaq: string;
  faq: FaqTr[];

  titreContact: string;
  texteContact: string;
  boutonContact: string;
  succesTitre: string;
  succesTexte: string;
  types: string[];
  horaires: string;
  zone: string;

  whatsapp: string;
  messageWhatsapp: string;
  adresse: string;
  telephone: string;
  courriel: string;
  liens: LienTr[];
  mention: string;

  // Effets (tout est réglable)
  animations: boolean;
  fxCamion: boolean;
  fxPhares: boolean;
  fxRoute: boolean;
  fxTableau: boolean;
  fxBarre: boolean;
  fxCompteur: boolean;
  fxBandeau: boolean;
  fxApparition: boolean;
  fxBoutonCalme: boolean;
  fxCalmeDefaut: boolean;

  police: PoliceTr;
  couleurAsphalte: string;
  couleurAsphalteClair: string;
  couleurJaune: string;
  couleurRouge: string;
  couleurFond: string;
  couleurFondA: string;
  couleurFondB: string;

  sections: SectionConfig[];
  piedDePage: string;
  navAccueil: string;
  nomsMenu: Record<SectionTr, string>;
  libelleSuivre: string;
  libelleHoraires: string;
}

export const POLICES_TR: Record<PoliceTr, { nom: string; famille: string; lien: string; echelle: number; poids: number }> = {
  bebas: { nom: 'Bebas Neue (grande et étroite)', famille: "'Bebas Neue', 'Impact', 'Arial Narrow', sans-serif", lien: 'Bebas+Neue', echelle: 1.28, poids: 400 },
  montserrat: { nom: 'Montserrat (moderne)', famille: "'Montserrat', 'Segoe UI', system-ui, sans-serif", lien: 'Montserrat:wght@700;800', echelle: 0.9, poids: 800 },
  chakra: { nom: 'Chakra Petch (technique)', famille: "'Chakra Petch', 'Segoe UI', system-ui, sans-serif", lien: 'Chakra+Petch:wght@600;700', echelle: 0.96, poids: 700 },
};

export const SECTIONS_TR: [SectionTr, string][] = [
  ['services', 'Services'], ['route', 'Route qui se dessine (étapes)'], ['avantages', 'Avantages (panneaux)'], ['departs', 'Tableau des départs'], ['flotte', 'Flotte'],
  ['histoire', 'Notre route (histoire de l’entreprise)'], ['appel', 'Bandeau d’appel'], ['avis', 'Témoignages'], ['faq', 'Questions fréquentes'], ['contact', 'Contact et soumission'],
];

export const CONFIG_TRANSPORTEUR_DEFAUT: ConfigTransporteur = {
  nom: 'Transport Cap Nord',
  surtitre: 'Transport et livraison',
  titre: 'Votre marchandise, d’un point A à un point B',
  texte: 'Dites-nous d’où ça part et où ça va : on s’occupe du ramassage, du transport et de la livraison.',
  boutonPrincipal: 'Demander une soumission',
  boutonSecondaire: 'Voir les services',
  // Photos d'exemple libres de droits (Pexels, usage commercial permis) : à remplacer par les vôtres
  photoAccueil: pex(5410923, 1000),
  bandeau: 'Transport\nLivraison\nCharges complètes\nPalettes\nRamassage\nLongue distance',
  chiffres: [],

  titreServices: 'Nos services',
  texteServices: 'Services d’exemple : remplacez-les par les vôtres.',
  services: [
    { emoji: '🚚', titre: 'Transport de marchandise', texte: 'Du ramassage à la livraison, pour les entreprises et les particuliers.', etiquette: '', photo: pex(5876475, 800) },
    { emoji: '📦', titre: 'Livraison', texte: 'Livraison de colis et de marchandise à l’adresse de votre choix.', etiquette: '', photo: pex(6407433, 800) },
    { emoji: '🏗️', titre: 'Transport palettisé', texte: 'Marchandise sur palettes, chargée et déchargée avec soin.', etiquette: '', photo: pex(35501715, 800) },
    { emoji: '🛣️', titre: 'Longue distance', texte: 'Des trajets entre les villes et les régions.', etiquette: '', photo: pex(41197049, 800) },
    { emoji: '🏭', titre: 'Entrepôt et quai', texte: 'Chargement et déchargement à votre entrepôt ou à votre quai.', etiquette: '', photo: pex(11781701, 800) },
    { emoji: '🛻', titre: 'Livraison locale', texte: 'Des petits trajets rapides dans votre région.', etiquette: '', photo: pex(11040957, 800) },
  ],

  titreRoute: 'Comment ça se passe',
  texteRoute: 'Faites défiler : la route se dessine et le camion avance avec vous.',
  etapes: [
    { titre: 'Vous demandez une soumission', texte: 'Vous nous dites ce que vous transportez, d’où et vers où.' },
    { titre: 'On ramasse la marchandise', texte: 'Nous venons chercher votre marchandise à l’endroit prévu.' },
    { titre: 'Elle prend la route', texte: 'Votre marchandise voyage jusqu’à sa destination.' },
    { titre: 'On la livre', texte: 'La livraison est faite à l’adresse que vous avez indiquée.' },
  ],

  titreAvantages: 'Pourquoi nous choisir',
  texteAvantages: 'Avantages d’exemple : remplacez-les par ce qui vous distingue vraiment.',
  avantages: [
    { emoji: '📞', titre: 'Une vraie personne répond', texte: 'Vous parlez directement à quelqu’un qui connaît votre dossier.' },
    { emoji: '🧭', titre: 'Un trajet clair', texte: 'Vous savez quoi, quand et où, du début à la fin.' },
    { emoji: '🤝', titre: 'Un service sur mesure', texte: 'Chaque demande est étudiée selon vos besoins.' },
    { emoji: '🔧', titre: 'Équipement entretenu', texte: 'Décrivez ici comment vous prenez soin de vos véhicules.' },
  ],

  titreDeparts: 'Tableau des départs',
  texteDeparts: 'Choisissez un trajet et envoyez-nous votre demande en un clic.',
  noteDeparts: 'Départs d’exemple : remplacez-les par vos vrais trajets.',
  boutonDepart: 'Demander ce trajet',
  colDepart: 'Départ',
  colDestination: 'Destination',
  colJour: 'Jour',
  colHeure: 'Heure',
  departs: [
    { depart: 'Montréal', destination: 'Québec', jour: 'Lundi', heure: '08:00' },
    { depart: 'Montréal', destination: 'Ottawa', jour: 'Mardi', heure: '07:30' },
    { depart: 'Québec', destination: 'Montréal', jour: 'Mercredi', heure: '09:00' },
    { depart: 'Laval', destination: 'Sherbrooke', jour: 'Jeudi', heure: '06:45' },
  ],

  titreFlotte: 'Notre flotte',
  texteFlotte: 'Véhicules d’exemple : remplacez-les par les vôtres.',
  vehicules: [
    { nom: 'Fourgon', type: 'Livraison', texte: 'Pour les petits chargements et les livraisons locales.', photo: pex(11040957, 800) },
    { nom: 'Camion de transport', type: 'Régional', texte: 'Pour les chargements de taille moyenne.', photo: pex(193667, 800) },
    { nom: 'Remorques fermées', type: 'Longue distance', texte: 'Pour la marchandise à protéger des intempéries.', photo: pex(1267325, 800) },
  ],

  titreHistoire: 'Notre route',
  texteHistoire: 'L’histoire de l’entreprise, étape par étape. Jalons d’exemple : racontez la vôtre.',
  jalons: [
    { annee: '', titre: 'Nos débuts', texte: 'Racontez ici comment l’entreprise a démarré.', photo: '' },
    { annee: '', titre: 'Le premier camion', texte: 'Racontez ici une étape importante de votre croissance.', photo: '' },
    { annee: '', titre: 'Aujourd’hui', texte: 'Racontez ici où en est l’entreprise et vos projets.', photo: '' },
  ],

  titreAppel: 'Un chargement à déplacer ?',
  texteAppel: 'Parlez-nous de votre projet : on vous répond avec une soumission claire.',
  boutonAppel: 'Demander une soumission',
  photoAppel: pex(41197049, 1600),

  titreAvis: 'Ce que disent nos clients',
  texteAvis: 'Témoignages d’exemple : remplacez-les par de vrais avis (avec l’accord de vos clients).',
  avis: [
    { citation: 'Communication claire du début à la fin. Je recommande.', nom: 'Marc', detail: 'Client commercial', note: 5 },
    { citation: 'La marchandise est arrivée comme prévu, sans mauvaise surprise.', nom: 'Julie', detail: 'Livraison', note: 5 },
    { citation: 'Un service sérieux et facile à joindre.', nom: 'Samuel', detail: 'Transport palettisé', note: 5 },
  ],

  titreFaq: 'Questions fréquentes',
  texteFaq: 'Questions d’exemple : adaptez-les à votre entreprise.',
  faq: [
    { question: 'Comment demander une soumission ?', reponse: 'Remplissez le formulaire de contact en bas de la page : nous vous répondons par la messagerie du site.' },
    { question: 'Quelles informations devrais-je fournir ?', reponse: 'Le point de départ, la destination, la marchandise et la date souhaitée nous aident à préparer une soumission.' },
    { question: 'Puis-je choisir un trajet du tableau des départs ?', reponse: 'Oui : le bouton « Demander ce trajet » remplit le formulaire à votre place.' },
    { question: 'Où se trouve votre zone de service ?', reponse: 'Écrivez ici les régions que vous desservez.' },
  ],

  titreContact: 'Demander une soumission',
  texteContact: 'Décrivez votre transport : on vous répond dès que possible.',
  boutonContact: 'Envoyer ma demande',
  succesTitre: 'Demande reçue !',
  succesTexte: 'Merci : nous avons bien reçu votre demande et nous vous répondrons bientôt.',
  types: ['Transport de marchandise', 'Livraison', 'Transport palettisé', 'Longue distance', 'Autre'],
  horaires: '',
  zone: '',

  whatsapp: '',
  messageWhatsapp: 'Bonjour, j’aimerais une soumission pour un transport.',
  adresse: '',
  telephone: '',
  courriel: '',
  liens: [],
  mention: '',

  animations: true,
  fxCamion: true,
  fxPhares: true,
  fxRoute: true,
  fxTableau: true,
  fxBarre: true,
  fxCompteur: true,
  fxBandeau: true,
  fxApparition: true,
  fxBoutonCalme: true,
  fxCalmeDefaut: false,

  police: 'bebas',
  couleurAsphalte: '#1d2229',
  couleurAsphalteClair: '#2c343d',
  couleurJaune: '#f5b82e',
  couleurRouge: '#d9432f',
  couleurFond: '#f6f4ee',
  couleurFondA: '#f6f4ee',
  couleurFondB: '#ebe7da',

  sections: SECTIONS_TR.map(([id, label], i) => ({ id, actif: true, ordre: i + 1, label })),
  piedDePage: '',
  navAccueil: 'Accueil',
  nomsMenu: { services: 'Services', route: 'Comment ça marche', avantages: 'Avantages', departs: 'Départs', flotte: 'Flotte', histoire: 'Notre route', appel: 'Soumission', avis: 'Avis', faq: 'FAQ', contact: 'Contact' },
  libelleSuivre: 'Nous suivre',
  libelleHoraires: 'Heures d’ouverture',
};

const COULEURS: (keyof ConfigTransporteur)[] = ['couleurAsphalte', 'couleurAsphalteClair', 'couleurJaune', 'couleurRouge', 'couleurFond', 'couleurFondA', 'couleurFondB'];
const estCouleur = (v: any) => typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v);
const texte = (v: any, d: string) => (typeof v === 'string' ? v : d);
const liste = (v: any): any[] => (Array.isArray(v) ? v.filter(x => x && typeof x === 'object') : []);
const vrai = (v: any, d: boolean) => (typeof v === 'boolean' ? v : d);
const listeTextes = (v: any, max: number, long: number) => (Array.isArray(v) ? v : []).filter((x: any) => typeof x === 'string' && x.trim()).slice(0, max).map((x: string) => x.slice(0, long));

export function completerTransporteur(c: any): ConfigTransporteur {
  const d = CONFIG_TRANSPORTEUR_DEFAUT;
  const r = completer(d, c) as any;
  const s: any = { ...r };
  // Sections : liste { id, actif, ordre } (ancien format « case cochée » accepté)
  const brut: any = c && typeof c === 'object' ? c.sections : undefined;
  const anciens: any = brut && !Array.isArray(brut) && typeof brut === 'object' ? brut : null;
  const vus: string[] = [];
  const gardees = (Array.isArray(brut) ? brut : []).filter((x: any) => x && typeof x === 'object' && SECTIONS_TR.some(k => k[0] === x.id) && vus.indexOf(x.id) < 0 && vus.push(x.id) > 0);
  const ordreMax = Math.max(0, ...gardees.map((x: any) => Number(x.ordre) || 0));
  const triees = [
    ...gardees.map((x: any) => ({ id: x.id as SectionTr, actif: x.actif !== false, ordre: Number(x.ordre) || 0, label: SECTIONS_TR.filter(k => k[0] === x.id)[0][1] })),
    ...SECTIONS_TR.filter(k => vus.indexOf(k[0]) < 0).map(([id, label], i) => ({ id, actif: anciens ? anciens[id] !== false : true, ordre: ordreMax + i + 1, label })),
  ].sort((a, b) => a.ordre - b.ordre);
  s.sections = triees.map((x, i) => ({ ...x, ordre: i + 1 }));
  s.navAccueil = texte(r.navAccueil, d.navAccueil).slice(0, 30);
  s.libelleSuivre = texte(r.libelleSuivre, d.libelleSuivre).slice(0, 40);
  s.libelleHoraires = texte(r.libelleHoraires, d.libelleHoraires).slice(0, 40);
  const nm: any = r.nomsMenu && typeof r.nomsMenu === 'object' ? r.nomsMenu : {};
  s.nomsMenu = {};
  SECTIONS_TR.forEach(([id]) => { s.nomsMenu[id] = texte(nm[id], d.nomsMenu[id]).slice(0, 30) || d.nomsMenu[id]; });
  COULEURS.forEach(k => { if (!estCouleur(r[k])) s[k] = (d as any)[k]; });
  if (!(r.police in POLICES_TR)) s.police = d.police;
  (['animations', 'fxCamion', 'fxPhares', 'fxRoute', 'fxTableau', 'fxBarre', 'fxCompteur', 'fxBandeau', 'fxApparition', 'fxBoutonCalme', 'fxCalmeDefaut'] as (keyof ConfigTransporteur)[])
    .forEach(k => { s[k] = vrai(r[k], (d as any)[k]); });
  s.bandeau = texte(r.bandeau, d.bandeau).slice(0, 400);
  s.horaires = texte(r.horaires, '').slice(0, 400);
  s.zone = texte(r.zone, '').slice(0, 200);
  s.mention = texte(r.mention, '').slice(0, 200);
  s.whatsapp = texte(r.whatsapp, '').slice(0, 200);
  s.messageWhatsapp = texte(r.messageWhatsapp, d.messageWhatsapp).slice(0, 200);
  s.noteDeparts = texte(r.noteDeparts, d.noteDeparts).slice(0, 200);
  s.boutonDepart = texte(r.boutonDepart, d.boutonDepart).slice(0, 40);
  s.colDepart = texte(r.colDepart, d.colDepart).slice(0, 14);
  s.colDestination = texte(r.colDestination, d.colDestination).slice(0, 14);
  s.colJour = texte(r.colJour, d.colJour).slice(0, 8);
  s.colHeure = texte(r.colHeure, d.colHeure).slice(0, 8);
  s.chiffres = liste(r.chiffres).slice(0, 4).map(x => ({ valeur: texte(x.valeur, '').slice(0, 14), nom: texte(x.nom, '').slice(0, 40) }));
  s.services = liste(r.services).slice(0, 9).map(x => ({ emoji: texte(x.emoji, '').slice(0, 8), titre: texte(x.titre, '').slice(0, 60), texte: texte(x.texte, '').slice(0, 200), etiquette: texte(x.etiquette, '').slice(0, 24), photo: texte(x.photo, '') }));
  s.etapes = liste(r.etapes).slice(0, 6).map(x => ({ titre: texte(x.titre, '').slice(0, 60), texte: texte(x.texte, '').slice(0, 200) }));
  s.avantages = liste(r.avantages).slice(0, 8).map(x => ({ emoji: texte(x.emoji, '').slice(0, 8), titre: texte(x.titre, '').slice(0, 60), texte: texte(x.texte, '').slice(0, 200) }));
  s.departs = liste(r.departs).slice(0, 12).map(x => ({ depart: texte(x.depart, '').slice(0, 14), destination: texte(x.destination, '').slice(0, 14), jour: texte(x.jour, '').slice(0, 8), heure: texte(x.heure, '').slice(0, 5) }));
  s.vehicules = liste(r.vehicules).slice(0, 8).map(x => ({ nom: texte(x.nom, '').slice(0, 60), type: texte(x.type, '').slice(0, 30), texte: texte(x.texte, '').slice(0, 200), photo: texte(x.photo, '') }));
  s.jalons = liste(r.jalons).slice(0, 12).map(x => ({ annee: texte(x.annee, '').slice(0, 12), titre: texte(x.titre, '').slice(0, 60), texte: texte(x.texte, '').slice(0, 300), photo: texte(x.photo, '') }));
  s.avis = liste(r.avis).slice(0, 9).map(x => ({ citation: texte(x.citation, ''), nom: texte(x.nom, ''), detail: texte(x.detail, ''), note: Math.max(1, Math.min(5, Math.round(typeof x.note === 'number' && isFinite(x.note) ? x.note : 5))) }));
  s.faq = liste(r.faq).slice(0, 12).map(x => ({ question: texte(x.question, ''), reponse: texte(x.reponse, '') }));
  s.liens = liste(r.liens).slice(0, 8).map(x => ({ nom: texte(x.nom, ''), url: texte(x.url, '') }));
  s.types = listeTextes(r.types, 8, 50);
  return s as ConfigTransporteur;
}

// ─── OUTILS ────────────────────────────────────────────────────────────

const CORPS = "'Montserrat', 'Segoe UI', system-ui, -apple-system, Roboto, Helvetica, Arial, sans-serif";
const TABLEAU = "'Chakra Petch', 'Consolas', 'Courier New', monospace";
const lienTel = (t: string) => `tel:${t.replace(/[^\d+]/g, '')}`;
const rgba = (hex: string, a: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
};
const melange = (a: string, b: string, t: number) => {
  const x = parseInt(a.slice(1), 16); const y = parseInt(b.slice(1), 16);
  const m = (s: number) => Math.round(((x >> s) & 255) * (1 - t) + ((y >> s) & 255) * t);
  return `#${((1 << 24) + (m(16) << 16) + (m(8) << 8) + m(0)).toString(16).slice(1)}`;
};
const lignes = (s: string, max: number, long = 90) => s.split('\n').map(x => x.trim()).filter(Boolean).slice(0, max).map(x => x.slice(0, long));
const urlCss = (u: string) => `url("${u.replace(/["\\\n\r]/g, encodeURIComponent)}")`;
const sombre = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255) < 140;
};

// Camion dessiné (vue de côté) : roues qui tournent, phare allumé
function Camion({ largeur, jaune, asphalte, craie, rouge }: { largeur: number; jaune: string; asphalte: string; craie: string; rouge: string }) {
  const roue = (cx: number) => (
    <g>
      <circle cx={cx} cy="88" r="15" fill={asphalte} />
      <g className="tr-roue" style={{ transformOrigin: `${cx}px 88px` }}>
        <circle cx={cx} cy="88" r="8" fill="#9aa3ad" />
        {[0, 60, 120].map(a => <line key={a} x1={cx} y1="82" x2={cx} y2="94" stroke={asphalte} strokeWidth="2.5" transform={`rotate(${a} ${cx} 88)`} />)}
      </g>
    </g>
  );
  return (
    <svg aria-hidden="true" viewBox="0 0 300 110" width={largeur} height={Math.round(largeur * 110 / 300)} style={{ display: 'block', overflow: 'visible' }}>
      <rect x="8" y="12" width="176" height="64" rx="5" fill={craie} stroke={asphalte} strokeWidth="4" />
      <rect x="8" y="50" width="176" height="9" fill={jaune} />
      <rect x="8" y="59" width="176" height="3" fill={rouge} />
      <rect x="4" y="76" width="262" height="9" rx="2" fill={asphalte} />
      <path d="M190 30 H238 L266 58 V76 H190 Z" fill={jaune} stroke={asphalte} strokeWidth="4" strokeLinejoin="round" />
      <path d="M200 38 H234 L250 56 H200 Z" fill="#bfe3f7" stroke={asphalte} strokeWidth="3" strokeLinejoin="round" />
      <rect x="258" y="62" width="10" height="8" rx="2" fill="#ffffff" />
      <rect x="196" y="64" width="40" height="5" rx="2" fill={asphalte} opacity="0.35" />
      {roue(46)}{roue(88)}{roue(222)}
    </svg>
  );
}

// Camion vu du dessus : il suit la route qui se dessine
function CamionDessus({ jaune, asphalte, craie }: { jaune: string; asphalte: string; craie: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 68 30" width="68" height="30" style={{ display: 'block', overflow: 'visible' }}>
      <rect x="1" y="3" width="42" height="24" rx="3" fill={craie} stroke={asphalte} strokeWidth="2.5" />
      <rect x="45" y="6" width="21" height="18" rx="4" fill={jaune} stroke={asphalte} strokeWidth="2.5" />
      <rect x="55" y="9" width="8" height="12" rx="2" fill="#bfe3f7" />
      <circle cx="66" cy="9" r="2.4" fill="#ffffff" />
      <circle cx="66" cy="21" r="2.4" fill="#ffffff" />
    </svg>
  );
}

// Compteur qui monte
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

// Lettres du tableau des départs : elles « basculent » quand le tableau apparaît
const LETTRES = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
function Bascule({ texte: t, n, l, actif, couleur, fond }: { texte: string; n: number; l: number; actif: boolean; couleur: string; fond: string }) {
  const cible = t.toUpperCase().slice(0, n).padEnd(n, ' ');
  const [aff, setAff] = useState(cible);
  const ref = useRef<HTMLSpanElement>(null);
  const fait = useRef(false);
  useEffect(() => { setAff(cible); }, [cible]);
  useEffect(() => {
    if (!actif || typeof IntersectionObserver === 'undefined') return undefined;
    let tempo = 0;
    const lancer = () => {
      if (fait.current) return; fait.current = true;
      let f = 0;
      tempo = window.setInterval(() => {
        f += 1;
        let fini = true;
        const suite = cible.split('').map((ch, i) => {
          if (ch === ' ') return ' ';
          if (f > 6 + i * 2) return ch;
          fini = false;
          return LETTRES.charAt(Math.floor(Math.random() * LETTRES.length));
        }).join('');
        setAff(suite);
        if (fini) window.clearInterval(tempo);
      }, 55);
    };
    const o = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { lancer(); o.disconnect(); } }, { threshold: 0.2 });
    if (ref.current) o.observe(ref.current);
    return () => { o.disconnect(); window.clearInterval(tempo); };
  }, [actif, cible]);
  return (
    <span ref={ref} aria-hidden="true" style={{ display: 'inline-flex', gap: 2, flexShrink: 0 }}>
      {aff.split('').map((ch, i) => (
        <span key={i} style={{ position: 'relative', width: l, height: Math.round(l * 1.5), borderRadius: 3, background: `linear-gradient(180deg, ${fond} 0 49%, ${melange(fond, '#000000', 0.35)} 51% 100%)`, color: couleur, fontFamily: TABLEAU, fontWeight: 700, fontSize: Math.round(l * 1.02), lineHeight: `${Math.round(l * 1.5)}px`, textAlign: 'center', overflow: 'hidden', display: 'inline-block' }}>
          {ch === ' ' ? '' : ch}
          <span style={{ position: 'absolute', left: 0, right: 0, top: '50%', height: 1.5, background: 'rgba(0,0,0,.55)' }} />
        </span>
      ))}
    </span>
  );
}

// Route qui se dessine pendant le défilement, avec un camion qui avance (étapes et parcours de l'entreprise)
interface PropsParcours {
  n: number;
  mobile: boolean;
  fige: boolean;
  uid: string;
  asphalte: string;
  jaune: string;
  craie: string;
  pale: string;
  rendu: (i: number) => React.ReactNode;
  marqueur: (i: number) => React.ReactNode;
}
function Parcours({ n, mobile, fige, uid, asphalte, jaune, craie, pale, rendu, marqueur }: PropsParcours) {
  const cont = useRef<HTMLDivElement>(null);
  const rows = useRef<(HTMLDivElement | null)[]>([]);
  const trace = useRef<SVGPathElement>(null);
  const [geo, setGeo] = useState<{ w: number; h: number; pts: { x: number; y: number }[] }>({ w: 0, h: 0, pts: [] });
  const [longueur, setLongueur] = useState(0);
  const [p, setP] = useState(fige ? 1 : 0);
  const [camion, setCamion] = useState<{ x: number; y: number; a: number } | null>(null);

  useEffect(() => {
    const el = cont.current;
    if (!el) return undefined;
    const mesurer = () => {
      const w = el.offsetWidth; const h = el.offsetHeight;
      const pts = rows.current.slice(0, n).map((r, i) => {
        if (!r) return { x: w / 2, y: 0 };
        const y = Math.round(r.offsetTop + r.offsetHeight / 2);
        const x = mobile ? 26 : Math.round(w * (i % 2 === 0 ? 0.58 : 0.42));
        return { x, y };
      });
      setGeo(g => (g.w === w && g.h === h && JSON.stringify(g.pts) === JSON.stringify(pts) ? g : { w, h, pts }));
    };
    mesurer();
    if (typeof ResizeObserver === 'undefined') { window.addEventListener('resize', mesurer); return () => window.removeEventListener('resize', mesurer); }
    const ro = new ResizeObserver(mesurer);
    ro.observe(el);
    rows.current.forEach(r => { if (r) ro.observe(r); });
    return () => ro.disconnect();
  }, [n, mobile]);

  const d = (() => {
    if (geo.w < 10 || geo.pts.length === 0) return '';
    const pts = [{ x: geo.pts[0].x, y: 0 }, ...geo.pts, { x: geo.pts[geo.pts.length - 1].x, y: geo.h }];
    let s = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 1; i < pts.length; i += 1) {
      const a = pts[i - 1]; const b = pts[i]; const dy = (b.y - a.y) / 2;
      s += ` C ${a.x} ${a.y + dy}, ${b.x} ${b.y - dy}, ${b.x} ${b.y}`;
    }
    return s;
  })();

  useEffect(() => {
    if (trace.current && d) { try { setLongueur(trace.current.getTotalLength()); } catch (e) { setLongueur(0); } }
  }, [d]);

  useEffect(() => {
    if (fige) { setP(1); return undefined; }
    const el = cont.current;
    if (!el) return undefined;
    let raf = 0;
    const maj = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const v = Math.max(0, Math.min(1, (window.innerHeight * 0.6 - r.top) / Math.max(1, r.height)));
      setP(Math.round(v * 400) / 400);
    };
    const sur = () => { if (!raf) raf = window.requestAnimationFrame(maj); };
    maj();
    window.addEventListener('scroll', sur, true);
    window.addEventListener('resize', sur);
    return () => { window.removeEventListener('scroll', sur, true); window.removeEventListener('resize', sur); if (raf) window.cancelAnimationFrame(raf); };
  }, [fige]);

  useEffect(() => {
    const t = trace.current;
    if (!t || !longueur) { setCamion(null); return; }
    try {
      const pos = Math.max(0, Math.min(longueur, p * longueur));
      const a = t.getPointAtLength(pos);
      const b = t.getPointAtLength(Math.min(longueur, pos + 2));
      const c = t.getPointAtLength(Math.max(0, pos - 2));
      const ang = pos >= longueur - 2 ? Math.atan2(a.y - c.y, a.x - c.x) : Math.atan2(b.y - a.y, b.x - a.x);
      setCamion({ x: a.x, y: a.y, a: (ang * 180) / Math.PI });
    } catch (e) { setCamion(null); }
  }, [p, longueur]);

  const large = mobile ? 34 : 54;
  const idMasque = `tr-mk-${uid}`;
  return (
    <div ref={cont} style={{ position: 'relative' }}>
      {geo.w > 10 && d && (
        <svg aria-hidden="true" width={geo.w} height={geo.h} viewBox={`0 0 ${geo.w} ${geo.h}`} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none', overflow: 'visible' }}>
          <defs>
            <mask id={idMasque} maskUnits="userSpaceOnUse" x="-40" y="-40" width={geo.w + 80} height={geo.h + 80}>
              <path d={d} fill="none" stroke="#ffffff" strokeWidth={large + 20} strokeDasharray={longueur || 1} strokeDashoffset={(longueur || 1) * (1 - p)} />
            </mask>
          </defs>
          <path ref={trace} d={d} fill="none" stroke={pale} strokeWidth={large} strokeLinecap="butt" />
          <g mask={`url(#${idMasque})`}>
            <path d={d} fill="none" stroke={asphalte} strokeWidth={large} strokeLinecap="butt" />
            <path d={d} fill="none" stroke={jaune} strokeWidth="3" strokeDasharray="14 12" />
          </g>
        </svg>
      )}
      {Array.from({ length: n }).map((_, i) => (
        <div key={i} ref={el => { rows.current[i] = el; }} style={mobile
          ? { position: 'relative', zIndex: 2, paddingLeft: 66, paddingBottom: i === n - 1 ? 0 : 30 }
          : { position: 'relative', zIndex: 2, display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', paddingBottom: i === n - 1 ? 0 : 46 }}>
          <div style={mobile ? { minWidth: 0 } : { gridColumn: i % 2 === 0 ? 1 : 2, justifySelf: i % 2 === 0 ? 'start' : 'end', width: '84%', minWidth: 0 }}>{rendu(i)}</div>
        </div>
      ))}
      {geo.w > 10 && geo.pts.map((pt, i) => (
        <div key={i} style={{ position: 'absolute', left: pt.x, top: pt.y, transform: 'translate(-50%, -50%)', zIndex: 3 }}>{marqueur(i)}</div>
      ))}
      {camion && (
        <div aria-hidden="true" style={{ position: 'absolute', left: camion.x, top: camion.y, width: 68, height: 30, marginLeft: -34, marginTop: -15, transform: `rotate(${camion.a.toFixed(1)}deg) scale(${mobile ? 0.62 : 0.9})`, zIndex: 4, filter: 'drop-shadow(0 4px 4px rgba(0,0,0,.35))' }}>
          <CamionDessus jaune={jaune} asphalte={asphalte} craie={craie} />
        </div>
      )}
    </div>
  );
}

// ─── COMPOSANT ──────────────────────────────────────────────────────────

interface Props extends PropsReservationVitrine {
  config?: Partial<ConfigTransporteur>;
  vendeurId?: number;
  pubActive?: boolean;
  isPreview?: boolean;
}

export default function TemplateTransporteur({ config: partiel, vendeurId, pubActive, isPreview, siteId, reservationActive, abonnementActif }: Props) {
  const c = completerTransporteur(partiel);
  const { racine, largeur } = useLargeur();
  const mobile = largeur < 760;
  const navCompact = largeur < 1020;
  const hautLarge = largeur >= 1020;
  const cacherBadge = useCacherBadge(vendeurId);
  const [menuOuvert, setMenuOuvert] = useState(false);

  const police = POLICES_TR[c.police];
  const TITRE = police.famille;
  const px = (n: number) => Math.round(n * police.echelle);
  const asphalte = c.couleurAsphalte; const asphalteClair = c.couleurAsphalteClair;
  const jaune = c.couleurJaune; const rouge = c.couleurRouge; const fond = c.couleurFond;
  const jaunePale = melange(jaune, '#ffffff', 0.86);
  const jauneFonce = melange(jaune, asphalte, 0.45);
  const asphalteFonce = melange(asphalte, '#000000', 0.38);
  const piste = melange(asphalte, '#ffffff', 0.78);
  const doux = rgba(asphalte, 0.74);
  const bord = rgba(asphalte, 0.16);
  const surJaune = texteSur(jaune);
  const surAsphalte = texteSur(asphalte);
  const eclaircir = (h: string) => (sombre(h) ? melange(h, '#ffffff', 0.85) : h);
  const fondA = eclaircir(c.couleurFondA);
  const fondB = eclaircir(c.couleurFondB);
  const titreStyle: React.CSSProperties = { fontFamily: TITRE, fontWeight: police.poids };

  const [choixCalme, setChoixCalme] = useState<boolean | null>(null);
  useEffect(() => {
    if (isPreview) return;
    try {
      const v = window.localStorage.getItem('tr-calme');
      if (v === '1') setChoixCalme(true); else if (v === '0') setChoixCalme(false);
    } catch (e) { /* stockage indisponible */ }
  }, [isPreview]);
  const calme = choixCalme === null ? c.fxCalmeDefaut : choixCalme;
  const changerCalme = () => {
    const suite = !calme; setChoixCalme(suite);
    if (!isPreview) { try { window.localStorage.setItem('tr-calme', suite ? '1' : '0'); } catch (e) { /* ignoré */ } }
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
    const nouveaux: HTMLElement[] = Array.prototype.slice.call(el.querySelectorAll('.tr-rev:not([data-obs])'));
    const direct = !avecRev || typeof IntersectionObserver === 'undefined';
    if (!direct && !obs.current) {
      obs.current = new IntersectionObserver(entrees => {
        entrees.forEach(e => { if (e.isIntersecting) { (e.target as HTMLElement).classList.add('tr-vu'); if (obs.current) obs.current.unobserve(e.target); } });
      }, { threshold: 0.1 });
    }
    nouveaux.forEach(n => {
      n.setAttribute('data-obs', '1');
      const parent = n.parentElement;
      const rang = parent ? Array.prototype.indexOf.call(parent.children, n) : 0;
      n.style.setProperty('--d', `${Math.min(rang, 8) * 0.07}s`);
      if (direct) n.classList.add('tr-vu'); else if (obs.current) obs.current.observe(n);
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

  // ── Barre de défilement : la ligne jaune de la route du menu avance ──
  useEffect(() => {
    const el = racine.current;
    if (!el || !c.fxBarre) return undefined;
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
  }, [racine, c.fxBarre]);

  // ── Données affichées ──
  const services = c.services.filter(s => s.titre);
  const etapes = c.etapes.filter(e => e.titre);
  const avantages = c.avantages.filter(a => a.titre);
  const departs = c.departs.filter(x => x.depart || x.destination);
  const vehicules = c.vehicules.filter(v => v.nom);
  const jalons = c.jalons.filter(j => j.titre);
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

  const actifDe = (id: SectionTr) => { const x = c.sections.filter(s => s.id === id)[0]; return x ? x.actif : true; };
  const voir: Record<SectionTr, boolean> = {
    services: actifDe('services') && services.length > 0,
    route: actifDe('route') && etapes.length > 0,
    avantages: actifDe('avantages') && avantages.length > 0,
    departs: actifDe('departs') && departs.length > 0,
    flotte: actifDe('flotte') && vehicules.length > 0,
    histoire: actifDe('histoire') && jalons.length > 0,
    appel: actifDe('appel'),
    avis: actifDe('avis') && avis.length > 0,
    faq: actifDe('faq') && faq.length > 0,
    contact: actifDe('contact'),
  };
  const ordreIds = [...c.sections].sort((x, y) => x.ordre - y.ordre).map(x => x.id);
  const rangDe: Record<string, number> = {};
  ordreIds.forEach((id, i) => { rangDe[id] = i + 1; });
  const FONDS = {} as Record<SectionTr, string>;
  let alt = 0;
  ordreIds.forEach(id => {
    if (id === 'avantages') FONDS[id] = asphalte;
    else if (id === 'departs') FONDS[id] = asphalteFonce;
    else if (id === 'appel') FONDS[id] = asphalte;
    else if (voir[id]) { FONDS[id] = alt % 2 === 0 ? fondA : fondB; alt += 1; } else FONDS[id] = fondA;
  });
  const ORDRE: [SectionTr, string][] = ordreIds.map(id => [id, c.nomsMenu[id]] as [SectionTr, string]);
  const PRIORITE = ['services', 'route', 'departs', 'flotte'];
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

  const themeAddon = { primary: asphalte, primaryText: surAsphalte, bg: '#ffffff', cardBg: fond, border: rgba(asphalte, 0.28), text: asphalte, textDim: doux, fontTitre: TITRE, fontTexte: CORPS };

  // ── Trajet choisi dans le tableau des départs ──
  const [trajet, setTrajet] = useState<DepartTr | null>(null);
  const [cleTrajet, setCleTrajet] = useState(0);
  const [filtreFait, setFiltreFait] = useState(false);
  useEffect(() => { setFiltreFait(true); }, []);

  const champsContact = [
    { id: 'nom', type: 'text' as const, label: 'Votre nom', requis: true },
    { id: 'email', type: 'email' as const, label: 'Courriel', requis: true },
    { id: 'telephone', type: 'tel' as const, label: 'Téléphone' },
    ...(c.types.length ? [{ id: 'service', type: 'select' as const, label: 'Type de service', options: c.types }] : []),
    { id: 'origine', type: 'text' as const, label: 'Point de départ (ville ou adresse)', defaut: trajet ? trajet.depart : undefined },
    { id: 'destination', type: 'text' as const, label: 'Destination (ville ou adresse)', defaut: trajet ? trajet.destination : undefined },
    { id: 'marchandise', type: 'text' as const, label: 'Marchandise à transporter' },
    { id: 'poids', type: 'text' as const, label: 'Poids ou volume (approximatif)' },
    { id: 'date', type: 'date' as const, label: 'Date souhaitée' },
    { id: 'message', type: 'textarea' as const, label: 'Détails de votre demande', requis: true, largeurPleine: true },
  ];
  const composerContact = (form: Record<string, string>) => {
    const l: string[] = [];
    if (trajet) l.push(`Départ choisi : ${[trajet.depart, '→', trajet.destination, trajet.jour, trajet.heure].filter(Boolean).join(' ')}`);
    if (form.service) l.push(`Service : ${form.service}`);
    if (form.origine) l.push(`Départ : ${form.origine}`);
    if (form.destination) l.push(`Destination : ${form.destination}`);
    if (form.marchandise) l.push(`Marchandise : ${form.marchandise}`);
    if (form.poids) l.push(`Poids ou volume : ${form.poids}`);
    if (form.date) l.push(`Date souhaitée : ${form.date}`);
    l.push('', form.message || '');
    const t = form.service || (trajet ? `${trajet.depart} → ${trajet.destination}` : 'Demande de soumission');
    return { sujet: `Transport — ${t}`.slice(0, 190), message: l.join('\n').slice(0, 4900) };
  };
  const demanderTrajet = (x: DepartTr) => { setTrajet(x); setCleTrajet(k => k + 1); aller('contact'); };

  // ── WhatsApp ──
  const wa = c.whatsapp.trim();
  const waChiffres = wa.replace(/\D/g, '');
  const lienWhatsapp = !wa ? '' : (/^[+\d\s().-]+$/.test(wa) && waChiffres.length >= 8 && waChiffres.length <= 15)
    ? `https://wa.me/${waChiffres}${c.messageWhatsapp ? `?text=${encodeURIComponent(c.messageWhatsapp)}` : ''}`
    : lienWeb(wa);

  const [faqOuverte, setFaqOuverte] = useState<number>(-1);
  const secPad = mobile ? '78px 16px 60px' : '112px 40px 88px';
  const classeRacine = ['tr', fige ? 'tr-fige' : '', avecRev ? 'tr-avecrev' : ''].filter(Boolean).join(' ');
  const nombreAnime = c.fxCompteur && !fige;
  const tableauAnime = c.fxTableau && !fige && filtreFait;

  const bouton = (creux = false, surFonce = false): React.CSSProperties => ({
    fontFamily: TITRE, fontWeight: police.poids === 400 ? 400 : 700, fontSize: px(mobile ? 15 : 17), letterSpacing: police.poids === 400 ? 1 : 0.3, textTransform: 'uppercase', cursor: 'pointer', padding: mobile ? '13px 24px' : '15px 32px', borderRadius: 8,
    border: creux ? `3px solid ${surFonce ? '#ffffff' : asphalte}` : `3px solid ${asphalte}`, background: creux ? 'transparent' : jaune, color: creux ? (surFonce ? '#ffffff' : asphalte) : surJaune,
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 10, textDecoration: 'none', lineHeight: 1.15, boxShadow: creux ? 'none' : `4px 4px 0 ${asphalte}`,
  });
  const etoiles = (n: number) => <span aria-label={`${n} étoiles sur 5`} style={{ color: jauneFonce, letterSpacing: 3, fontSize: 19 }}>{'★'.repeat(n)}<span style={{ opacity: 0.25 }}>{'★'.repeat(5 - n)}</span></span>;

  // Ligne de route (pointillés jaunes) en haut de chaque section
  const routeHaut = () => (
    <div aria-hidden="true" style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 16, background: asphalteClair, zIndex: 2 }}>
      <div className="tr-ligne" style={{ position: 'absolute', left: 0, right: 0, top: 6, height: 4, backgroundImage: `repeating-linear-gradient(90deg, ${jaune} 0 26px, transparent 26px 50px)` }} />
    </div>
  );
  const section = (id: SectionTr, fondS: string, largeurMax: number, enfants: React.ReactNode, image = '') => {
    const clair = sombre(fondS) || !!image;
    return (
      <section data-ancre={id} style={{ position: 'relative', background: fondS, backgroundImage: image ? `linear-gradient(${rgba(asphalte, 0.82)}, ${rgba(asphalte, 0.86)}), ${urlCss(image)}` : undefined, backgroundSize: image ? 'cover' : undefined, backgroundPosition: image ? 'center' : undefined, color: clair ? '#ffffff' : asphalte, padding: secPad, order: rangDe[id] }}>
        {routeHaut()}
        <div style={{ position: 'relative', zIndex: 1, maxWidth: largeurMax, margin: '0 auto' }}>{enfants}</div>
      </section>
    );
  };
  const titreSection = (surtitre: string, t: string, intro: string, gauche = false) => (
    <div className="tr-rev" style={{ marginBottom: mobile ? 32 : 52, maxWidth: 780, marginLeft: gauche ? 0 : 'auto', marginRight: gauche ? 0 : 'auto', textAlign: gauche ? 'left' : 'center' }}>
      <p style={{ margin: 0, display: 'inline-flex', alignItems: 'center', gap: 10, fontWeight: 800, fontSize: 13, letterSpacing: 2.6, textTransform: 'uppercase', color: 'inherit' }}>
        <span aria-hidden="true" style={{ width: 34, height: 8, background: `repeating-linear-gradient(90deg, ${jaune} 0 9px, transparent 9px 14px)`, display: 'inline-block' }} />{surtitre}
      </p>
      <h2 style={{ ...titreStyle, margin: '10px 0 0', fontSize: px(mobile ? 38 : 58), lineHeight: 1.02, overflowWrap: 'anywhere', textTransform: 'uppercase', letterSpacing: police.poids === 400 ? 1 : 0 }}>{t}</h2>
      {intro && <p style={{ margin: '16px 0 0', fontSize: mobile ? 16 : 18, lineHeight: 1.7, color: 'inherit', opacity: 0.85 }}>{intro}</p>}
    </div>
  );

  const logo = (
    <span aria-hidden="true" style={{ position: 'relative', width: mobile ? 38 : 44, height: mobile ? 38 : 44, borderRadius: 8, background: jaune, border: `3px solid ${asphalte}`, color: surJaune, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, ...titreStyle, fontSize: mobile ? 20 : 24, boxShadow: `3px 3px 0 ${asphalte}` }}>
      {(c.nom.trim().charAt(0) || 'T').toUpperCase()}
    </span>
  );
  const lienNav = ([id, nom]: [string, string]) => (
    <button key={id} type="button" onClick={() => aller(id)} aria-current={actif === id ? 'true' : undefined} className="tr-nav"
      style={{ background: actif === id ? jaunePale : 'transparent', border: 'none', borderBottom: `3px solid ${actif === id ? jaune : 'transparent'}`, borderRadius: 6, cursor: 'pointer', color: asphalte, fontFamily: CORPS, fontWeight: 700, fontSize: 14, padding: '8px 12px', whiteSpace: 'nowrap', textTransform: 'uppercase', letterSpacing: 0.5 }}>{nom}</button>
  );

  const tailleTitre = px(Math.round(Math.max(34, Math.min(70, Math.min(largeur, 1300) * (mobile ? 0.105 : 0.05)))));
  const hautPhoto = hautLarge ? 520 : mobile ? 300 : 400;

  // Tableau des départs : taille des lettres selon la largeur
  const nCol = (lire: (x: DepartTr) => string, min: number, max: number) => Math.max(min, Math.min(max, Math.max(0, ...departs.map(x => lire(x).length))));
  const nDep = nCol(x => x.depart, 6, 14); const nDest = nCol(x => x.destination, 6, 14); const nJour = nCol(x => x.jour, 4, 8); const nHeure = nCol(x => x.heure, 5, 5);
  const totalCases = nDep + nDest + nJour + nHeure;
  const interieur = Math.min(largeur, 1180) - (mobile ? 32 : 80) - (mobile ? 24 : 52);
  const tailleLigne = Math.floor((interieur - 3 * 22 - (voir.contact && c.boutonDepart ? 190 : 0)) / totalCases) - 2;
  const ligneUnique = !mobile && tailleLigne >= 15;
  const lettre = ligneUnique ? Math.min(26, tailleLigne) : mobile ? Math.min(17, Math.floor((interieur - 12) / Math.max(nDep, nDest, nJour + nHeure + 1)) - 2) : 17;

  const reseaux = (liens.length > 0 || c.courriel.trim()) ? (
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
      {liens.slice(0, 4).map((l, i) => (
        <a key={i} href={l.url} target="_blank" rel="noopener noreferrer" aria-label={l.nom} title={l.nom} className="tr-lien"
          style={{ width: 38, height: 38, borderRadius: 8, background: i % 2 ? jaunePale : jaune, color: asphalte, border: `2.5px solid ${asphalte}`, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none', fontWeight: 800, fontSize: 15 }}>{l.nom.charAt(0).toUpperCase()}</a>
      ))}
      {c.courriel.trim() && <a href={`mailto:${c.courriel.trim()}`} className="tr-lien" style={{ fontWeight: 600, fontSize: 14, textDecoration: 'none', overflowWrap: 'anywhere' }}>{c.courriel.trim()}</a>}
    </div>
  ) : null;

  // Panneaux routiers (avantages)
  const panneau = (i: number, emoji: string) => {
    const f = i % 4;
    const bordure = '#ffffff';
    return (
      <span aria-hidden="true" style={{ position: 'relative', width: 78, height: 78, flexShrink: 0, display: 'inline-block' }}>
        <svg viewBox="0 0 80 80" width="78" height="78" style={{ position: 'absolute', inset: 0, display: 'block' }}>
          {f === 0 && <><rect x="14" y="14" width="52" height="52" rx="6" transform="rotate(45 40 40)" fill={jaune} stroke={bordure} strokeWidth="3" /><rect x="19" y="19" width="42" height="42" rx="4" transform="rotate(45 40 40)" fill="none" stroke={asphalte} strokeWidth="2.5" /></>}
          {f === 1 && <><circle cx="40" cy="40" r="35" fill="#ffffff" stroke={rouge} strokeWidth="8" /></>}
          {f === 2 && <><rect x="6" y="6" width="68" height="68" rx="9" fill={jaune} stroke={bordure} strokeWidth="3" /><rect x="11" y="11" width="58" height="58" rx="6" fill="none" stroke={asphalte} strokeWidth="2.5" /></>}
          {f === 3 && <><path d="M40 7 L74 68 H6 Z" fill="#ffffff" stroke={rouge} strokeWidth="7" strokeLinejoin="round" /></>}
        </svg>
        <span style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30, paddingTop: f === 3 ? 12 : 0 }}>{emoji || '🚚'}</span>
      </span>
    );
  };

  return (
    <div ref={racine} className={classeRacine}
      style={{ position: 'relative', fontFamily: CORPS, color: asphalte, background: fond, overflowX: 'clip', overflowWrap: 'break-word', minHeight: isPreview ? 700 : '100vh' } as React.CSSProperties}>
      <link rel="stylesheet" href={`https://fonts.googleapis.com/css2?family=${police.lien}&family=Montserrat:wght@400;500;600;700;800&family=Chakra+Petch:wght@600;700&display=swap`} />
      <style>{`
        .tr *, .tr *::before, .tr *::after { box-sizing: border-box; }
        .tr a { color: inherit; }
        .tr button:focus-visible, .tr a:focus-visible, .tr input:focus-visible { outline: 3px solid ${rouge}; outline-offset: 3px; }
        .tr.tr-avecrev .tr-rev { opacity: 0; transform: translateY(26px); }
        .tr.tr-avecrev .tr-rev.tr-vu { opacity: 1; transform: none; transition: opacity .8s ease var(--d, 0s), transform .9s cubic-bezier(.2,.8,.2,1) var(--d, 0s); }
        .tr .tr-bouton { transition: transform .15s, box-shadow .15s; }
        .tr .tr-bouton:hover { transform: translate(-2px, -2px); box-shadow: 7px 7px 0 ${asphalte}; }
        .tr .tr-bouton:active { transform: translate(3px, 3px); box-shadow: 1px 1px 0 ${asphalte}; }
        .tr .tr-nav:hover { background: ${jaunePale} !important; }
        .tr .tr-lien:hover { opacity: .75; }
        .tr .tr-ligne { animation: tr-defile-ligne 1.2s linear infinite; }
        @keyframes tr-defile-ligne { to { background-position: 50px 0; } }
        .tr .tr-route { position: relative; height: 70px; overflow: hidden; background: ${asphalteClair}; border-top: 5px solid ${asphalte}; border-bottom: 5px solid ${asphalte}; }
        .tr .tr-route::before { content: ''; position: absolute; left: 0; right: 0; top: 34px; height: 5px; background-image: repeating-linear-gradient(90deg, ${jaune} 0 36px, transparent 36px 74px); animation: tr-defile-route 1.6s linear infinite; }
        @keyframes tr-defile-route { to { background-position: 74px 0; } }
        .tr .tr-passe { position: absolute; bottom: 12px; left: 0; animation: tr-traverse 15s linear infinite; will-change: transform; }
        @keyframes tr-traverse { 0% { transform: translateX(-340px); } 100% { transform: translateX(calc(100vw + 40px)); } }
        .tr .tr-roue { animation: tr-tourne .7s linear infinite; }
        @keyframes tr-tourne { to { transform: rotate(360deg); } }
        .tr .tr-phare { position: absolute; top: 50%; width: 15px; height: 15px; margin-top: -7px; border-radius: 50%; background: #fffbe0; box-shadow: 0 0 10px 4px ${rgba(jaune, 0.9)}, 0 0 28px 12px ${rgba(jaune, 0.45)}; animation: tr-allume 2.4s ease-in-out infinite; }
        @keyframes tr-allume { 0%, 100% { opacity: .55; transform: scale(.85); } 50% { opacity: 1; transform: scale(1.1); } }
        .tr .tr-carte { position: relative; transition: transform .3s cubic-bezier(.3,1.5,.5,1), box-shadow .3s; }
        .tr .tr-carte:hover { transform: translateY(-6px) rotate(-.4deg); box-shadow: 9px 9px 0 ${asphalte}; }
        .tr .tr-roue-c { transition: transform .9s cubic-bezier(.3,.7,.3,1); }
        .tr .tr-carte:hover .tr-roue-c, .tr .tr-carte:focus-within .tr-roue-c { transform: rotate(540deg); }
        .tr .tr-photo { transition: transform .8s cubic-bezier(.2,.8,.2,1); }
        .tr .tr-carte:hover .tr-photo { transform: scale(1.07); }
        .tr .tr-marq { display: flex; width: max-content; animation: tr-defile 36s linear infinite; }
        @keyframes tr-defile { to { transform: translateX(-50%); } }
        .tr .tr-entre { animation: tr-entre .4s ease both; }
        @keyframes tr-entre { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
        .tr .tr-faq-q { width: 100%; text-align: left; background: none; border: none; cursor: pointer; display: flex; justify-content: space-between; align-items: center; gap: 16px; padding: 18px 20px; font-family: ${CORPS}; font-weight: 700; color: ${asphalte}; font-size: ${mobile ? 16 : 18}px; }
        .tr .tr-plus { transition: transform .35s; flex-shrink: 0; width: 32px; height: 32px; border-radius: 6px; background: ${asphalte}; color: ${jaune}; display: inline-flex; align-items: center; justify-content: center; font-weight: 800; font-size: 20px; line-height: 1; }
        .tr .tr-rangee { transition: background .2s, transform .2s; }
        .tr .tr-rangee:hover { background: ${rgba('#ffffff', 0.07)} !important; }
        .tr.tr-fige *, .tr.tr-fige *::before, .tr.tr-fige *::after { animation: none !important; }
        .tr.tr-fige .tr-carte, .tr.tr-fige .tr-roue-c, .tr.tr-fige .tr-photo, .tr.tr-fige .tr-bouton { transition: none !important; }
        .tr.tr-fige .tr-rev { opacity: 1 !important; transform: none !important; }
        .tr.tr-fige .tr-passe { left: 62%; }
        .tr.tr-fige .tr-marq { width: auto; flex-wrap: wrap; justify-content: center; }
        .tr.tr-fige .tr-marq .tr-copie { display: none; }
        @media (prefers-reduced-motion: reduce) {
          .tr *, .tr *::before, .tr *::after { animation: none !important; transition: none !important; }
          .tr .tr-rev { opacity: 1 !important; transform: none !important; }
          .tr .tr-passe { left: 62%; }
          .tr .tr-marq { width: auto; flex-wrap: wrap; justify-content: center; }
          .tr .tr-marq .tr-copie { display: none; }
        }
      `}</style>

      {/* ── MENU (la ligne jaune avance quand on défile) ── */}
      <nav aria-label="Menu principal" style={{ position: isPreview ? 'sticky' : 'fixed', top: 0, left: 0, right: 0, zIndex: 60, padding: mobile ? '8px 10px 0' : '12px 20px 0', pointerEvents: 'none' }}>
        <div style={{ pointerEvents: 'auto', maxWidth: 1240, margin: '0 auto', background: '#ffffff', borderRadius: 12, border: `3px solid ${asphalte}`, boxShadow: `5px 5px 0 ${asphalte}`, position: 'relative', overflow: 'hidden' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, minHeight: mobile ? 58 : 66, padding: mobile ? '0 12px' : '0 20px' }}>
            <button type="button" onClick={() => { setMenuOuvert(false); racine.current?.scrollIntoView({ behavior: fige ? 'auto' : 'smooth', block: 'start' }); }}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: asphalte, padding: 0, display: 'flex', alignItems: 'center', gap: 12, minWidth: 0, textAlign: 'left' }}>
              {logo}
              <span style={{ ...titreStyle, fontSize: px(mobile ? 20 : 24), whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', textTransform: 'uppercase', letterSpacing: police.poids === 400 ? 1 : 0 }}>{c.nom}</span>
            </button>
            {!navCompact && <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>{navDesktop.map(lienNav)}</div>}
            {!navCompact && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                {tel && <a href={lienTel(tel)} className="tr-lien" style={{ fontWeight: 800, fontSize: 15, textDecoration: 'none', whiteSpace: 'nowrap' }}>📞 {tel}</a>}
                {voir.contact && c.boutonPrincipal && <button type="button" className="tr-bouton" onClick={() => aller('contact')} style={{ ...bouton(), padding: '9px 16px', fontSize: px(14), whiteSpace: 'nowrap', boxShadow: `3px 3px 0 ${asphalte}` }}>{c.boutonPrincipal}</button>}
              </div>
            )}
            {navCompact && (
              <button type="button" aria-label={menuOuvert ? 'Fermer le menu' : 'Ouvrir le menu'} aria-expanded={menuOuvert} onClick={() => setMenuOuvert(o => !o)}
                style={{ background: 'transparent', border: 'none', width: 46, height: 42, cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 5, flexShrink: 0 }}>
                {[0, 1, 2].map(i => <span key={i} style={{ display: 'block', width: 26, height: 3.5, background: asphalte, borderRadius: 2 }} />)}
              </button>
            )}
          </div>
          {c.fxBarre && (
            <div aria-hidden="true" style={{ height: 8, background: asphalte, position: 'relative' }}>
              <span style={{ position: 'absolute', left: 0, top: 2, height: 4, width: 'calc(var(--p, 0) * 100%)', background: jaune }} />
            </div>
          )}
          {navCompact && menuOuvert && (
            <div style={{ borderTop: `3px dashed ${bord}`, padding: '10px 16px 18px', display: 'flex', flexDirection: 'column', maxHeight: '72vh', overflowY: 'auto' }}>
              {([['accueil', c.navAccueil]] as [string, string][]).concat(menu).map(([id, nom]) => (
                <button key={id} type="button" onClick={() => aller(id)}
                  style={{ textAlign: 'left', background: 'none', border: 'none', borderBottom: `1px solid ${bord}`, cursor: 'pointer', color: asphalte, fontFamily: CORPS, fontWeight: 700, fontSize: 16, padding: '14px 4px', textTransform: 'uppercase' }}>{actif === id ? '🚚 ' : ''}{nom}</button>
              ))}
              {tel && <a href={lienTel(tel)} className="tr-lien" style={{ marginTop: 14, fontWeight: 800, fontSize: 18, textDecoration: 'none' }}>📞 {tel}</a>}
              {c.boutonPrincipal && <button type="button" className="tr-bouton" onClick={() => { setMenuOuvert(false); allerContact(); }} style={{ ...bouton(), marginTop: 16 }}>{c.boutonPrincipal}</button>}
            </div>
          )}
        </div>
      </nav>
      {!isPreview && <div style={{ height: mobile ? 66 : 78, background: asphalte }} />}

      {/* ── ACCUEIL (asphalte, titre géant, camion qui traverse) ── */}
      <header data-ancre="accueil" style={{ position: 'relative', overflow: 'hidden', background: `linear-gradient(180deg, ${asphalte} 0%, ${asphalteClair} 100%)`, color: '#ffffff', padding: mobile ? '32px 16px 38px' : '48px 40px 56px', marginTop: isPreview ? -66 : 0, paddingTop: isPreview ? (mobile ? 96 : 130) : undefined } as React.CSSProperties}>
        <div aria-hidden="true" style={{ position: 'absolute', inset: 0, backgroundImage: `repeating-linear-gradient(135deg, ${rgba('#ffffff', 0.035)} 0 2px, transparent 2px 22px)`, pointerEvents: 'none' }} />
        <div style={{ position: 'relative', maxWidth: 1240, margin: '0 auto', display: 'grid', gridTemplateColumns: hautLarge ? 'minmax(0, 1.08fr) minmax(0, 0.92fr)' : 'minmax(0, 1fr)', gap: hautLarge ? 44 : 28, alignItems: 'center' }}>
          <div style={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: 20 }}>
            <p style={{ margin: 0, display: 'inline-flex', alignItems: 'center', gap: 10, alignSelf: 'flex-start', background: jaune, color: surJaune, fontWeight: 800, fontSize: mobile ? 12 : 13, letterSpacing: 2, textTransform: 'uppercase', padding: '7px 14px', borderRadius: 4 }}>
              <span aria-hidden="true">🚚</span>{c.surtitre}
            </p>
            <h1 style={{ ...titreStyle, margin: 0, fontSize: tailleTitre, lineHeight: 1.0, overflowWrap: 'anywhere', textTransform: 'uppercase', letterSpacing: police.poids === 400 ? 1.5 : 0 }}>{c.titre}</h1>
            {c.texte && <p style={{ margin: 0, fontSize: mobile ? 16 : 18, lineHeight: 1.7, color: 'rgba(255,255,255,.82)', maxWidth: 560 }}>{c.texte}</p>}
            <div style={{ display: 'flex', gap: 22, flexWrap: 'wrap', alignItems: 'center', padding: c.fxPhares && !fige ? '0 26px' : 0 }}>
              {c.boutonPrincipal && (
                <span style={{ position: 'relative', display: 'inline-block' }}>
                  {c.fxPhares && !fige && <><span aria-hidden="true" className="tr-phare" style={{ left: -22 }} /><span aria-hidden="true" className="tr-phare" style={{ right: -22, animationDelay: '.4s' }} /></>}
                  <button type="button" className="tr-bouton" style={{ ...bouton(), border: `3px solid #ffffff`, boxShadow: `4px 4px 0 ${jauneFonce}` }} onClick={allerContact}>{c.boutonPrincipal}</button>
                </span>
              )}
              {c.boutonSecondaire && voir.services && <button type="button" className="tr-bouton" style={{ ...bouton(true, true), boxShadow: 'none' }} onClick={() => aller('services')}>{c.boutonSecondaire}</button>}
            </div>
            {reseaux && <div style={{ color: '#ffffff' }}>{reseaux}</div>}
            {c.fxBoutonCalme && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <button type="button" onClick={changerCalme} role="switch" aria-checked={!calme} aria-label="Effets visuels"
                  style={{ position: 'relative', width: 54, height: 30, borderRadius: 6, border: `2.5px solid #ffffff`, background: calme ? 'transparent' : jaune, cursor: 'pointer', padding: 0, flexShrink: 0 }}>
                  <span aria-hidden="true" style={{ position: 'absolute', top: 2.5, left: calme ? 3 : 25, width: 20, height: 20, borderRadius: 3, background: calme ? '#ffffff' : asphalte, transition: 'left .2s' }} />
                </button>
                <span style={{ fontSize: 13.5, fontWeight: 600, opacity: 0.8 }}>Effets {calme ? 'calmes' : 'actifs'}</span>
              </div>
            )}
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ position: 'relative', height: hautPhoto, background: asphalteClair, clipPath: hautLarge ? 'polygon(14% 0, 100% 0, 100% 100%, 0 100%)' : 'polygon(0 0, 100% 0, 100% 90%, 0 100%)', maxWidth: hautLarge ? 'none' : 640, margin: hautLarge ? 0 : '0 auto', boxShadow: `inset 0 0 0 4px ${jaune}` }}>
              {c.photoAccueil
                ? <img src={c.photoAccueil} alt="" loading="eager" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                : <span aria-hidden="true" style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120 }}>🚚</span>}
              <span aria-hidden="true" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: '38%', background: `linear-gradient(180deg, transparent, ${rgba(asphalte, 0.65)})` }} />
            </div>
          </div>
        </div>
      </header>

      {/* ── ROUTE AVEC CAMION QUI TRAVERSE ── */}
      <div aria-hidden="true" className="tr-route">
        {c.fxCamion && (
          <div className="tr-passe">
            <Camion largeur={mobile ? 150 : 210} jaune={jaune} asphalte={asphalte} craie={fond} rouge={rouge} />
          </div>
        )}
      </div>

      {/* ── BANDEAU DÉFILANT ── */}
      {c.fxBandeau && bandeau.length > 0 && (
        <div aria-hidden="true" style={{ background: jaune, overflow: 'hidden', borderBottom: `5px solid ${asphalte}` }}>
          <div className="tr-marq" style={{ padding: '14px 0', color: surJaune, ...titreStyle, fontSize: px(mobile ? 18 : 22), textTransform: 'uppercase', letterSpacing: police.poids === 400 ? 1.5 : 0.5 }}>
            {[0, 1].map(copie => (
              <div key={copie} className={copie ? 'tr-copie' : undefined} style={{ display: 'flex', flexShrink: 0 }}>
                {bandeau.concat(bandeau).map((t, i) => <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: 22, paddingRight: 22, whiteSpace: 'nowrap' }}>{t}<span style={{ color: asphalte }}>▶</span></span>)}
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
              <div key={i} className="tr-rev" style={{ minWidth: 0, textAlign: 'center', padding: mobile ? '20px 8px' : '28px 12px', background: i % 2 ? '#ffffff' : jaunePale, border: `3px solid ${asphalte}`, borderRadius: 10, boxShadow: `5px 5px 0 ${asphalte}` }}>
                <p style={{ margin: 0, ...titreStyle, fontSize: px(mobile ? 36 : 52), lineHeight: 1.05, fontVariantNumeric: 'tabular-nums' }}><Compte valeur={x.valeur} actif={nombreAnime} /></p>
                <p style={{ margin: '8px 0 0', fontSize: mobile ? 14 : 16, fontWeight: 700, color: doux }}>{x.nom}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column' }}>

      {/* ── SERVICES (cartes remorque) ── */}
      {voir.services && section('services', FONDS.services, 1200, (
        <>
          {titreSection('Services', c.titreServices, c.texteServices)}
          <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'repeat(auto-fit, minmax(320px, 1fr))', gap: mobile ? 34 : 40 }}>
            {services.map((s, i) => (
              <div key={i} className="tr-rev" style={{ minWidth: 0, paddingBottom: 22 }}>
                <article className="tr-carte" style={{ background: '#ffffff', border: `3px solid ${asphalte}`, borderRadius: 10, boxShadow: `6px 6px 0 ${asphalte}`, display: 'flex', flexDirection: 'column' }}>
                  <div style={{ position: 'relative', height: mobile ? 190 : 220, overflow: 'hidden', background: jaunePale, clipPath: 'polygon(0 0, 100% 0, 100% 84%, 0 100%)', borderRadius: '7px 7px 0 0' }}>
                    {s.photo
                      ? <img className="tr-photo" src={s.photo} alt="" loading="lazy" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                      : <span aria-hidden="true" style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 70 }}>{s.emoji || '🚚'}</span>}
                    {s.etiquette && <span style={{ position: 'absolute', left: 14, top: 14, background: jaune, color: surJaune, border: `2.5px solid ${asphalte}`, borderRadius: 4, padding: '4px 10px', fontWeight: 800, fontSize: 12, letterSpacing: 1, textTransform: 'uppercase' }}>{s.etiquette}</span>}
                  </div>
                  <div style={{ padding: mobile ? '6px 20px 28px' : '8px 26px 32px' }}>
                    <h3 style={{ margin: 0, ...titreStyle, fontSize: px(26), lineHeight: 1.1, textTransform: 'uppercase', letterSpacing: police.poids === 400 ? 0.8 : 0 }}><span aria-hidden="true">{s.emoji} </span>{s.titre}</h3>
                    {s.texte && <p style={{ margin: '10px 0 0', fontSize: 16, lineHeight: 1.65, color: doux }}>{s.texte}</p>}
                  </div>
                  <span aria-hidden="true" style={{ position: 'absolute', left: 34, bottom: -20, display: 'flex', gap: 16, zIndex: 2 }}>
                    {[0, 1].map(k => (
                      <svg key={k} viewBox="0 0 40 40" width="40" height="40" style={{ display: 'block' }}>
                        <circle cx="20" cy="20" r="18" fill={asphalte} />
                        <g className="tr-roue-c" style={{ transformOrigin: '20px 20px' }}>
                          <circle cx="20" cy="20" r="9" fill={jaune} stroke="#ffffff" strokeWidth="2" />
                          {[0, 60, 120].map(a => <line key={a} x1="20" y1="12" x2="20" y2="28" stroke={asphalte} strokeWidth="2.6" transform={`rotate(${a} 20 20)`} />)}
                        </g>
                      </svg>
                    ))}
                  </span>
                </article>
              </div>
            ))}
          </div>
        </>
      ))}

      {/* ── ROUTE QUI SE DESSINE (étapes) ── */}
      {voir.route && section('route', FONDS.route, 1100, (
        <>
          {titreSection('Étapes', c.titreRoute, c.texteRoute)}
          <Parcours key={`etapes-${etapes.length}-${mobile ? 'm' : 'd'}`} uid="etapes" n={etapes.length} mobile={mobile} fige={fige || !c.fxRoute} asphalte={asphalte} jaune={jaune} craie={fond} pale={piste}
            marqueur={i => (
              <span style={{ width: mobile ? 40 : 50, height: mobile ? 40 : 50, background: jaune, border: `3px solid ${asphalte}`, transform: 'rotate(45deg)', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 7, boxShadow: `3px 3px 0 ${asphalte}` }}>
                <span style={{ transform: 'rotate(-45deg)', ...titreStyle, fontSize: px(mobile ? 20 : 25), color: surJaune }}>{i + 1}</span>
              </span>
            )}
            rendu={i => (
              <div className="tr-rev" style={{ background: '#ffffff', border: `3px solid ${asphalte}`, borderRadius: 10, boxShadow: `5px 5px 0 ${asphalte}`, padding: mobile ? '16px 16px' : '22px 24px' }}>
                <h3 style={{ margin: 0, ...titreStyle, fontSize: px(mobile ? 22 : 27), lineHeight: 1.1, textTransform: 'uppercase', letterSpacing: police.poids === 400 ? 0.8 : 0 }}>{etapes[i].titre}</h3>
                {etapes[i].texte && <p style={{ margin: '8px 0 0', fontSize: 15.5, lineHeight: 1.6, color: doux }}>{etapes[i].texte}</p>}
              </div>
            )} />
        </>
      ))}

      {/* ── AVANTAGES (panneaux routiers) ── */}
      {voir.avantages && section('avantages', FONDS.avantages, 1100, (
        <>
          {titreSection('Avantages', c.titreAvantages, c.texteAvantages)}
          <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'repeat(2, minmax(0, 1fr))', columnGap: 56, rowGap: 0 }}>
            {avantages.map((a, i) => (
              <div key={i} className="tr-rev" style={{ display: 'flex', gap: 20, alignItems: 'center', padding: '26px 0', borderBottom: `4px dotted ${rgba(jaune, 0.55)}`, minWidth: 0 }}>
                {panneau(i, a.emoji)}
                <div style={{ minWidth: 0 }}>
                  <h3 style={{ margin: 0, ...titreStyle, fontSize: px(mobile ? 23 : 27), lineHeight: 1.1, textTransform: 'uppercase', letterSpacing: police.poids === 400 ? 0.8 : 0, color: jaune }}>{a.titre}</h3>
                  {a.texte && <p style={{ margin: '6px 0 0', fontSize: 15.5, lineHeight: 1.6, opacity: 0.85 }}>{a.texte}</p>}
                </div>
              </div>
            ))}
          </div>
        </>
      ))}

      {/* ── TABLEAU DES DÉPARTS ── */}
      {voir.departs && section('departs', FONDS.departs, 1180, (
        <>
          {titreSection('Départs', c.titreDeparts, c.texteDeparts)}
          <div className="tr-rev" style={{ background: '#0c0f12', border: `4px solid ${jaune}`, borderRadius: 12, padding: mobile ? '16px 12px' : '24px 26px', boxShadow: `0 18px 40px ${rgba('#000000', 0.45)}` }}>
            {ligneUnique && (
              <div aria-hidden="true" style={{ display: 'flex', gap: 22, padding: '0 0 12px', borderBottom: `2px solid ${rgba(jaune, 0.4)}`, color: jaune, fontFamily: TABLEAU, fontWeight: 700, fontSize: 13, letterSpacing: 2, textTransform: 'uppercase' }}>
                <span style={{ width: nDep * (lettre + 2) }}>{c.colDepart}</span><span style={{ width: nDest * (lettre + 2) }}>{c.colDestination}</span><span style={{ width: nJour * (lettre + 2) }}>{c.colJour}</span><span style={{ width: nHeure * (lettre + 2) }}>{c.colHeure}</span>
              </div>
            )}
            {departs.map((x, i) => {
              const nom = `${c.colDepart} ${x.depart}, ${c.colDestination} ${x.destination}, ${x.jour} ${x.heure}`;
              return (
                <div key={i} role="group" aria-label={nom} className="tr-rangee" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: ligneUnique ? 22 : mobile ? 8 : 14, padding: mobile ? '14px 4px' : '14px 6px', borderBottom: i === departs.length - 1 ? 'none' : `1px dashed ${rgba('#ffffff', 0.18)}`, borderRadius: 6 }}>
                  <Bascule texte={x.depart} n={nDep} l={lettre} actif={tableauAnime} couleur="#f4f1e8" fond="#2a3038" />
                  {!ligneUnique && <span aria-hidden="true" style={{ color: jaune, fontSize: 20, fontWeight: 800 }}>→</span>}
                  <Bascule texte={x.destination} n={nDest} l={lettre} actif={tableauAnime} couleur="#f4f1e8" fond="#2a3038" />
                  <span style={{ display: 'inline-flex', gap: ligneUnique ? 22 : 8, flexWrap: 'wrap' }}>
                    <Bascule texte={x.jour} n={nJour} l={lettre} actif={tableauAnime} couleur={jaune} fond="#2a3038" />
                    <Bascule texte={x.heure} n={nHeure} l={lettre} actif={tableauAnime} couleur={jaune} fond="#2a3038" />
                  </span>
                  {voir.contact && c.boutonDepart && (
                    <button type="button" className="tr-bouton" onClick={() => demanderTrajet(x)} style={{ ...bouton(), padding: '9px 16px', fontSize: px(13), marginLeft: ligneUnique ? 'auto' : 0, boxShadow: `3px 3px 0 ${jauneFonce}`, border: `2.5px solid ${jaune}` }}>{c.boutonDepart}</button>
                  )}
                </div>
              );
            })}
          </div>
          {c.noteDeparts.trim() && <p className="tr-rev" style={{ margin: '18px 0 0', fontSize: 14.5, opacity: 0.75, textAlign: 'center' }}>{c.noteDeparts}</p>}
        </>
      ))}

      {/* ── FLOTTE ── */}
      {voir.flotte && section('flotte', FONDS.flotte, 1200, (
        <>
          {titreSection('Flotte', c.titreFlotte, c.texteFlotte)}
          <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'repeat(auto-fit, minmax(310px, 1fr))', gap: mobile ? 26 : 34 }}>
            {vehicules.map((v, i) => (
              <article key={i} className="tr-rev tr-carte" style={{ minWidth: 0, background: '#ffffff', border: `3px solid ${asphalte}`, borderRadius: 10, boxShadow: `6px 6px 0 ${asphalte}`, overflow: 'hidden' }}>
                <div style={{ position: 'relative', height: mobile ? 200 : 230, overflow: 'hidden', background: jaunePale, borderBottom: `3px solid ${asphalte}` }}>
                  {v.photo
                    ? <img className="tr-photo" src={v.photo} alt={v.nom} loading="lazy" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                    : <span aria-hidden="true" style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 70 }}>🚛</span>}
                  {v.type && <span style={{ position: 'absolute', right: 0, bottom: 14, background: jaune, color: surJaune, borderTop: `3px solid ${asphalte}`, borderBottom: `3px solid ${asphalte}`, borderLeft: `3px solid ${asphalte}`, padding: '5px 14px', fontWeight: 800, fontSize: 13, letterSpacing: 1, textTransform: 'uppercase' }}>{v.type}</span>}
                </div>
                <div style={{ padding: mobile ? '18px 18px 24px' : '22px 24px 28px' }}>
                  <h3 style={{ margin: 0, ...titreStyle, fontSize: px(26), lineHeight: 1.1, textTransform: 'uppercase', letterSpacing: police.poids === 400 ? 0.8 : 0 }}>{v.nom}</h3>
                  {v.texte && <p style={{ margin: '10px 0 0', fontSize: 16, lineHeight: 1.65, color: doux }}>{v.texte}</p>}
                </div>
              </article>
            ))}
          </div>
        </>
      ))}

      {/* ── NOTRE ROUTE (histoire de l'entreprise) ── */}
      {voir.histoire && section('histoire', FONDS.histoire, 1100, (
        <>
          {titreSection('Notre histoire', c.titreHistoire, c.texteHistoire)}
          <Parcours key={`histoire-${jalons.length}-${mobile ? 'm' : 'd'}`} uid="histoire" n={jalons.length} mobile={mobile} fige={fige || !c.fxRoute} asphalte={asphalte} jaune={jaune} craie={fond} pale={piste}
            marqueur={i => (
              <span style={{ minWidth: mobile ? 40 : 54, height: mobile ? 34 : 40, padding: '0 10px', background: jaune, border: `3px solid ${asphalte}`, borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', ...titreStyle, fontSize: px(mobile ? 17 : 21), color: surJaune, boxShadow: `3px 3px 0 ${asphalte}`, whiteSpace: 'nowrap' }}>{jalons[i].annee || i + 1}</span>
            )}
            rendu={i => (
              <div className="tr-rev tr-carte" style={{ background: '#ffffff', border: `3px solid ${asphalte}`, borderRadius: 10, boxShadow: `5px 5px 0 ${asphalte}`, overflow: 'hidden' }}>
                {jalons[i].photo && <div style={{ position: 'relative', height: mobile ? 150 : 180, overflow: 'hidden', borderBottom: `3px solid ${asphalte}` }}><img className="tr-photo" src={jalons[i].photo} alt="" loading="lazy" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} /></div>}
                <div style={{ padding: mobile ? '16px 16px 20px' : '20px 24px 24px' }}>
                  <h3 style={{ margin: 0, ...titreStyle, fontSize: px(mobile ? 22 : 27), lineHeight: 1.1, textTransform: 'uppercase', letterSpacing: police.poids === 400 ? 0.8 : 0 }}>{jalons[i].titre}</h3>
                  {jalons[i].texte && <p style={{ margin: '8px 0 0', fontSize: 15.5, lineHeight: 1.65, color: doux }}>{jalons[i].texte}</p>}
                </div>
              </div>
            )} />
        </>
      ))}

      {/* ── BANDEAU D'APPEL ── */}
      {voir.appel && section('appel', FONDS.appel, 900, (
        <div className="tr-rev" style={{ textAlign: 'center', padding: mobile ? '10px 0' : '20px 0' }}>
          <h2 style={{ ...titreStyle, margin: 0, fontSize: px(mobile ? 40 : 66), lineHeight: 1.0, textTransform: 'uppercase', letterSpacing: police.poids === 400 ? 1.5 : 0, overflowWrap: 'anywhere' }}>{c.titreAppel}</h2>
          {c.texteAppel && <p style={{ margin: '18px auto 0', maxWidth: 620, fontSize: mobile ? 16.5 : 19, lineHeight: 1.7, opacity: 0.9 }}>{c.texteAppel}</p>}
          <div style={{ marginTop: 28, display: 'flex', gap: 22, justifyContent: 'center', alignItems: 'center', flexWrap: 'wrap', padding: c.fxPhares && !fige ? '0 26px' : 0 }}>
            {voir.contact && c.boutonAppel && (
              <span style={{ position: 'relative', display: 'inline-block' }}>
                {c.fxPhares && !fige && <><span aria-hidden="true" className="tr-phare" style={{ left: -22 }} /><span aria-hidden="true" className="tr-phare" style={{ right: -22, animationDelay: '.4s' }} /></>}
                <button type="button" className="tr-bouton" style={{ ...bouton(), border: '3px solid #ffffff', boxShadow: `4px 4px 0 ${jauneFonce}` }} onClick={() => aller('contact')}>{c.boutonAppel}</button>
              </span>
            )}
            {tel && <a href={lienTel(tel)} className="tr-lien" style={{ fontWeight: 800, fontSize: px(mobile ? 20 : 24), textDecoration: 'none', ...titreStyle }}>📞 {tel}</a>}
          </div>
        </div>
      ), c.photoAppel)}

      {/* ── AVIS ── */}
      {voir.avis && section('avis', FONDS.avis, 1200, (
        <>
          {titreSection('Témoignages', c.titreAvis, c.texteAvis)}
          <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'repeat(auto-fit, minmax(300px, 1fr))', gap: mobile ? 22 : 28 }}>
            {avis.map((a, i) => (
              <figure key={i} className="tr-rev" style={{ margin: 0, minWidth: 0 }}>
                <div className="tr-carte" style={{ background: '#ffffff', borderRadius: 10, padding: mobile ? '24px 20px' : '30px 28px', border: `3px solid ${asphalte}`, boxShadow: `5px 5px 0 ${asphalte}` }}>
                  {etoiles(a.note)}
                  <blockquote style={{ margin: '14px 0 0', fontSize: 17, lineHeight: 1.7 }}>« {a.citation} »</blockquote>
                  <figcaption style={{ marginTop: 16, fontSize: 15, fontWeight: 600 }}><strong>{a.nom}</strong>{a.detail ? ` — ${a.detail}` : ''}</figcaption>
                </div>
              </figure>
            ))}
          </div>
        </>
      ))}

      {/* ── FAQ ── */}
      {voir.faq && section('faq', FONDS.faq, 860, (
        <>
          {titreSection('FAQ', c.titreFaq, c.texteFaq)}
          <div className="tr-rev" style={{ display: 'grid', gap: 14 }}>
            {faq.map((f, i) => {
              const ouverte = faqOuverte === i;
              return (
                <div key={i} style={{ background: '#ffffff', border: `3px solid ${asphalte}`, borderRadius: 10, boxShadow: `4px 4px 0 ${asphalte}` }}>
                  <button type="button" className="tr-faq-q" aria-expanded={ouverte} aria-controls={`tr-faq-${i}`} onClick={() => setFaqOuverte(ouverte ? -1 : i)}>
                    <span>{f.question}</span><span className="tr-plus" aria-hidden="true" style={{ transform: ouverte ? 'rotate(135deg)' : 'none' }}>+</span>
                  </button>
                  {ouverte && f.reponse && <p id={`tr-faq-${i}`} className={fige ? undefined : 'tr-entre'} style={{ margin: 0, padding: '0 20px 20px', fontSize: 16.5, lineHeight: 1.7, color: doux }}>{f.reponse}</p>}
                </div>
              );
            })}
          </div>
        </>
      ))}

      {/* ── CONTACT ET SOUMISSION ── */}
      {voir.contact && section('contact', FONDS.contact, 1200, (
        <>
          {titreSection('Soumission', c.titreContact, c.texteContact)}
          {trajet && (
            <div className="tr-rev" style={{ background: jaunePale, border: `3px solid ${asphalte}`, borderRadius: 10, padding: mobile ? '14px 16px' : '16px 22px', marginBottom: 22, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap', boxShadow: `5px 5px 0 ${asphalte}` }}>
              <span style={{ fontWeight: 700, overflowWrap: 'anywhere' }}>🚚 {[trajet.depart, '→', trajet.destination, trajet.jour, trajet.heure].filter(Boolean).join(' ')}</span>
              <button type="button" onClick={() => { setTrajet(null); setCleTrajet(k => k + 1); }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: asphalte, textDecoration: 'underline', fontFamily: CORPS, fontWeight: 700, fontSize: 14 }}>Retirer</button>
            </div>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: mobile || (horaires.length === 0 && !adresse && !tel && !zone) ? 'minmax(0, 1fr)' : 'minmax(0, 1.2fr) minmax(0, 0.8fr)', gap: mobile ? 24 : 30, alignItems: 'start' }}>
            <div className="tr-rev" style={{ background: '#ffffff', borderRadius: 12, padding: mobile ? '24px 14px' : '36px 34px', boxShadow: `6px 6px 0 ${asphalte}`, border: `3px solid ${asphalte}`, minWidth: 0 }}>
              <AddonContactVitrine
                key={cleTrajet}
                isMobile={mobile}
                theme={{ ...themeAddon, taille: 'grand' }}
                data={{
                  titre: '',
                  champs: champsContact,
                  boutonTexte: c.boutonContact,
                  messageSuccesTitre: c.succesTitre,
                  messageSuccesTexte: c.succesTexte,
                  messageSuccesEmoji: '🚚',
                  endpoint: '/api/vitrines-contact',
                  vendeurId: vendeurId || 0,
                  templateId: 'vitrine-transporteur',
                  composerMessage: composerContact,
                }}
              />
            </div>
            {(horaires.length > 0 || adresse || tel || zone) && (
              <div className="tr-rev" style={{ background: asphalte, color: surAsphalte, borderRadius: 12, padding: mobile ? '24px 20px' : '30px 28px', minWidth: 0, border: `3px solid ${asphalte}`, boxShadow: `6px 6px 0 ${jaune}` }}>
                {horaires.length > 0 && (
                  <>
                    <h3 style={{ margin: '0 0 12px', ...titreStyle, fontSize: px(24), textTransform: 'uppercase', letterSpacing: police.poids === 400 ? 0.8 : 0, color: jaune }}>{c.libelleHoraires}</h3>
                    <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 8, fontSize: 15.5, opacity: 0.92 }}>{horaires.map((h, i) => <li key={i} style={{ borderBottom: `1px dashed ${rgba(surAsphalte, 0.3)}`, paddingBottom: 8 }}>{h}</li>)}</ul>
                  </>
                )}
                {zone && <p style={{ margin: horaires.length ? '18px 0 0' : 0, lineHeight: 1.6 }}>🗺 <strong>Zone de service :</strong> {zone}</p>}
                {adresse && <p style={{ margin: '12px 0 0', lineHeight: 1.6 }}>📍 {adresse}</p>}
                {tel && <p style={{ margin: '10px 0 0', fontWeight: 700 }}>📞 <a href={lienTel(tel)} className="tr-lien">{tel}</a></p>}
              </div>
            )}
          </div>
        </>
      ))}

      </div>

      {/* ── RÉSERVATION ET ABONNEMENT (add-ons) ── */}
      <AddonsReservationVitrine siteId={siteId} reservationActive={reservationActive} abonnementActif={abonnementActif}
        idReservation="tr-reserver" idAbonnement="tr-abonnements" theme={themeAddon} />

      {/* ── PUB SPONSOR (add-on) ── */}
      {pubActive && !!vendeurId && (
        <div style={{ background: fond, padding: '10px 16px 34px' }}>
          <div style={{ maxWidth: 1100, margin: '0 auto', background: '#ffffff', borderRadius: 12, border: `3px solid ${asphalte}`, padding: 16 }}>
            <AddonPubSponsor theme={themeAddon} data={{ siteId: vendeurId, gestionnaireId: vendeurId, pubActive, categorieSite: 'general', titreLabel: 'Nos partenaires' }} />
          </div>
        </div>
      )}

      {/* ── PIED DE PAGE ── */}
      <footer style={{ position: 'relative', background: asphalte, color: surAsphalte, padding: mobile ? '64px 16px 96px' : '84px 40px 90px' }}>
        {routeHaut()}
        <div style={{ maxWidth: 1300, margin: '0 auto' }}>
          {!!vendeurId && (
            <div style={{ maxWidth: 900, margin: '0 0 36px' }}>
              <BoutiqueInfolettre gestionnaireId={vendeurId} couleur={jaune}
                theme={{ titre: '#ffffff', doux: 'rgba(255,255,255,.78)', bord: 'rgba(255,255,255,.4)', champFond: '#ffffff', champBord: 'rgba(255,255,255,.6)', champTexte: '#111111', boutonTexte: texteSur(jaune) }} />
            </div>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'minmax(0, 1.2fr) minmax(0, 1fr) minmax(0, 1fr)', gap: mobile ? 26 : 40, alignItems: 'start' }}>
            <div>
              <p style={{ margin: 0, ...titreStyle, fontSize: px(mobile ? 26 : 32), textTransform: 'uppercase', letterSpacing: police.poids === 400 ? 1 : 0 }}>🚚 {c.nom}</p>
              <div style={{ marginTop: 14, fontSize: 15.5, lineHeight: 1.7, color: rgba(surAsphalte, 0.82) }}>
                {adresse && <p style={{ margin: 0 }}>{adresse}</p>}
                {tel && <p style={{ margin: 0 }}><a href={lienTel(tel)} className="tr-lien">{tel}</a></p>}
                {c.courriel && <p style={{ margin: 0, overflowWrap: 'anywhere' }}><a href={`mailto:${c.courriel}`} className="tr-lien">{c.courriel}</a></p>}
              </div>
            </div>
            {liens.length > 0 && (
              <div>
                <p style={{ margin: '0 0 10px', fontWeight: 800, fontSize: 13, letterSpacing: 2, textTransform: 'uppercase', color: jaune }}>{c.libelleSuivre}</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 16 }}>
                  {liens.map((l, i) => <a key={i} href={l.url} target="_blank" rel="noopener noreferrer" className="tr-lien" style={{ textDecoration: 'none', color: surAsphalte }}>{l.nom} ↗</a>)}
                </div>
              </div>
            )}
            <div style={{ fontSize: 14.5, lineHeight: 1.6, color: rgba(surAsphalte, 0.78) }}>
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
            style={{ position: 'absolute', left: 12, bottom: 12, background: '#ffffff', color: asphalte, border: `3px solid ${asphalte}`, borderRadius: 8, boxShadow: `3px 3px 0 ${asphalte}`, padding: '8px 16px', cursor: 'pointer', fontFamily: CORPS, fontWeight: 800, fontSize: 13, whiteSpace: 'nowrap' }}>
            🚚 Effets : {calme ? 'calmes' : 'actifs'}
          </button>
        )}
        {lienWhatsapp && (
          <a href={lienWhatsapp} target="_blank" rel="noopener noreferrer" aria-label="Écrire sur WhatsApp"
            style={{ position: 'absolute', right: 14, bottom: 14, width: 58, height: 58, borderRadius: '50%', background: '#25d366', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', border: `3px solid ${asphalte}`, boxShadow: `3px 3px 0 ${asphalte}` }}>
            <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true"><path fill="currentColor" d="M16 3C9.4 3 4 8.3 4 14.9c0 2.3.7 4.5 1.9 6.4L4 29l7.9-1.8c1.8 1 3.9 1.5 6.1 1.5 6.6 0 12-5.3 12-11.9S22.6 3 16 3zm0 21.8c-1.9 0-3.8-.5-5.4-1.5l-.4-.2-4.1.9.9-4-.3-.4a9.8 9.8 0 0 1-1.5-5.2C5.2 9.6 10 5 16 5s10.8 4.6 10.8 9.9S22 24.8 16 24.8zm5.4-7.3c-.3-.1-1.8-.9-2.1-1-.3-.1-.5-.1-.7.1-.2.3-.8 1-1 1.2-.2.2-.4.2-.7.1-.3-.1-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6.1-.1.3-.4.4-.5.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5-.1-.1-.7-1.6-.9-2.2-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.3-.7.3-1.3.2-1.4-.1-.1-.3-.2-.6-.3z" /></svg>
          </a>
        )}
      </div>
    </div>
  );
}