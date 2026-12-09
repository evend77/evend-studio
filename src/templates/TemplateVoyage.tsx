// CHEMIN : src/templates/TemplateVoyage.tsx
// e-Vend Studio — Template « Agence de voyages » (vitrine-voyage) — style « Dégradé soleil couchant »
// Pour une agence de voyages, un conseiller en voyages, un organisateur de circuits ou de croisières.
// Effets : le dégradé corail / pêche / bleu suit doucement le curseur, étincelles qui scintillent, avion de papier qui traverse l'accueil,
// cartes de destination qui se retournent (prix, inclus), photos qui s'inclinent, recherche en direct, compte à rebours « dernière minute ».
// La liste d'envies « Mon voyage » : le visiteur ajoute des destinations et envoie sa liste dans la messagerie du gestionnaire (aucun paiement).
// Aucune règle d'entrée dans un pays n'est écrite dans le template : l'encadré « avant de partir » est rédigé par le gestionnaire.
// Le contenu est enregistré dans config.voyage du site.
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

export type PoliceVoyage = 'poppins' | 'montserrat' | 'nunito';
export type SectionVy = 'destinations' | 'derniere' | 'types' | 'conseillers' | 'preparer' | 'avis' | 'faq' | 'contact';

export interface DestinationVy { nom: string; pays: string; categorie: string; duree: string; prix: number; prixAvant: number; badge: string; derniereMinute: boolean; depart: string; description: string; inclus: string; photo: string; }
export interface VedetteVy { titre: string; texte: string; photo: string; }
export interface TypeVy { emoji: string; titre: string; texte: string; }
export interface ConseillerVy { nom: string; role: string; texte: string; photo: string; }
export interface AvisVy { citation: string; nom: string; detail: string; note: number; }
export interface FaqVy { question: string; reponse: string; }
export interface ChiffreVy { valeur: string; nom: string; }
export interface LienVy { nom: string; url: string; }

export interface ConfigVoyage {
  nom: string;
  surtitre: string;
  titre: string;
  intro: string;
  boutonPrincipal: string;
  boutonSecondaire: string;
  vedettes: VedetteVy[];
  chiffres: ChiffreVy[];
  bandeau: string;

  titreDestinations: string;
  texteDestinations: string;
  destinations: DestinationVy[];
  devise: string;
  boutonAjouter: string;
  libelleVoyage: string;

  titreDerniere: string;
  texteDerniere: string;
  derniereFin: string;

  titreTypes: string;
  texteTypes: string;
  types: TypeVy[];

  titreConseillers: string;
  texteConseillers: string;
  conseillers: ConseillerVy[];

  titrePreparer: string;
  textePreparer: string;
  listePreparer: string;
  titreDocuments: string;
  texteDocuments: string;

  titreAvis: string;
  texteAvis: string;
  avis: AvisVy[];

  titreFaq: string;
  texteFaq: string;
  faq: FaqVy[];

  titreContact: string;
  texteContact: string;
  boutonContact: string;
  succesTitre: string;
  succesTexte: string;
  sujets: string[];
  horaires: string;

  whatsapp: string;
  messageWhatsapp: string;
  adresse: string;
  telephone: string;
  courriel: string;
  liens: LienVy[];

  // Effets (tout est réglable)
  animations: boolean;
  fxDegrade: boolean;
  fxEtincelles: boolean;
  fxAvion: boolean;
  fxInclinaison: boolean;
  fxRetournement: boolean;
  fxBandeau: boolean;
  fxApparition: boolean;
  fxBoutonCalme: boolean;
  fxCalmeDefaut: boolean;

  police: PoliceVoyage;
  couleurCorail: string;
  couleurPeche: string;
  couleurBleu: string;
  couleurEncre: string;
  couleurRose: string;

  sections: Record<SectionVy, boolean>;
  piedDePage: string;
}

export const POLICES_VOYAGE: Record<PoliceVoyage, { nom: string; famille: string; lien: string; echelle: number }> = {
  poppins: { nom: 'Poppins (fine et aérée, comme le modèle)', famille: "'Poppins', 'Segoe UI', system-ui, sans-serif", lien: 'Poppins:wght@300;400;600', echelle: 1 },
  montserrat: { nom: 'Montserrat (moderne)', famille: "'Montserrat', 'Segoe UI', system-ui, sans-serif", lien: 'Montserrat:wght@300;400;600', echelle: 0.95 },
  nunito: { nom: 'Nunito (douce et arrondie)', famille: "'Nunito', 'Segoe UI', system-ui, sans-serif", lien: 'Nunito:wght@300;400;700', echelle: 1.05 },
};

export const SECTIONS_VOYAGE: [SectionVy, string][] = [
  ['destinations', 'Destinations'], ['derniere', 'Offres de dernière minute'], ['types', 'Types de voyages'], ['conseillers', 'Conseillers'],
  ['preparer', 'Avant de partir'], ['avis', 'Témoignages'], ['faq', 'Questions fréquentes'], ['contact', 'Contact et horaires'],
];

export const CONFIG_VOYAGE_DEFAUT: ConfigVoyage = {
  nom: 'Horizon Voyages',
  surtitre: 'Agence de voyages',
  titre: 'Partez à l’aventure',
  intro: 'Des destinations de rêve, des conseillers qui connaissent le terrain et des voyages conçus pour vous. Dites-nous où vous voulez aller, on s’occupe du reste.',
  boutonPrincipal: 'Voir les destinations',
  boutonSecondaire: 'Nous contacter',
  // Photos d'exemple libres de droits (Pexels, usage commercial permis) : à remplacer par les vôtres
  vedettes: [
    { titre: 'Plages et soleil', texte: 'Eaux turquoise et sable fin, pour décrocher vraiment.', photo: pex(15679073, 700) },
    { titre: 'Cap sur la Grèce', texte: 'Villages blancs, mer bleue et couchers de soleil.', photo: pex(13356921, 1000) },
    { titre: 'Aventure andine', texte: 'Des sommets, des ruines et des paysages à couper le souffle.', photo: pex(10549835, 700) },
  ],
  chiffres: [{ valeur: '15 ans', nom: 'à vous faire voyager' }, { valeur: '60+', nom: 'destinations' }, { valeur: '4,9 / 5', nom: 'satisfaction des voyageurs' }, { valeur: '24 h', nom: 'pour une soumission' }],
  bandeau: 'Voyages tout inclus\nCircuits guidés\nCroisières\nEscapades de fin de semaine\nLunes de miel',

  titreDestinations: 'Nos destinations',
  texteDestinations: 'Cherchez, filtrez, puis touchez le cœur pour ajouter une destination à « Mon voyage ». Destinations et prix d’exemple : remplacez-les par les vôtres.',
  destinations: [
    { nom: 'Santorin', pays: 'Grèce', categorie: 'Circuits', duree: '8 jours', prix: 2490, prixAvant: 2890, badge: 'Populaire', derniereMinute: true, depart: 'Départ le 12 mars', description: 'Un séjour sur la plus belle des îles grecques, avec visites et coucher de soleil à Oia.', inclus: 'Vols aller-retour\nHôtel avec vue sur la mer\nPetit-déjeuner\nExcursion guidée', photo: pex(13356921, 900) },
    { nom: 'Maldives', pays: 'Maldives', categorie: 'Tout inclus', duree: '7 nuits', prix: 3990, prixAvant: 0, badge: '', derniereMinute: false, depart: '', description: 'Une île, un lagon, rien d’autre. Le rêve des lunes de miel.', inclus: 'Vols et transferts\nVilla sur l’eau\nTous les repas\nSnorkeling', photo: pex(12858509, 900) },
    { nom: 'Paris', pays: 'France', categorie: 'Escapades', duree: '5 jours', prix: 1690, prixAvant: 1890, badge: 'Escapade', derniereMinute: true, depart: 'Départ le 4 avril', description: 'Musées, terrasses et promenades le long de la Seine.', inclus: 'Vols aller-retour\nHôtel au centre-ville\nPass de transport\nVisite guidée', photo: pex(14345180, 900) },
    { nom: 'Machu Picchu', pays: 'Pérou', categorie: 'Circuits', duree: '10 jours', prix: 3290, prixAvant: 0, badge: 'Aventure', derniereMinute: false, depart: '', description: 'Cusco, la Vallée sacrée et la cité perdue des Incas.', inclus: 'Vols internationaux\nGuide local\nTrain vers Machu Picchu\nHôtels sélectionnés', photo: pex(10549835, 900) },
    { nom: 'Croisière des Caraïbes', pays: 'Caraïbes', categorie: 'Croisières', duree: '7 nuits', prix: 1990, prixAvant: 2390, badge: 'Solde', derniereMinute: true, depart: 'Départ le 20 mars', description: 'Une île différente chaque jour, sans faire ses valises.', inclus: 'Cabine avec balcon\nRepas à bord\nSpectacles\nEscales guidées', photo: pex(15952055, 900) },
    { nom: 'Escapade tropicale', pays: 'Caraïbes', categorie: 'Tout inclus', duree: '7 nuits', prix: 1590, prixAvant: 0, badge: '', derniereMinute: false, depart: '', description: 'Soleil, plage et cocktails au bord de la mer.', inclus: 'Vols aller-retour\nHôtel en bord de mer\nRepas et boissons\nActivités nautiques', photo: pex(5007457, 900) },
  ],
  devise: '$',
  boutonAjouter: 'Ajouter à mon voyage',
  libelleVoyage: 'Mon voyage',

  titreDerniere: 'Offres de dernière minute',
  texteDerniere: 'Des départs proches, à prix réduit. Les places sont limitées. Offres d’exemple : mettez les vôtres.',
  derniereFin: '',

  titreTypes: 'Votre façon de voyager',
  texteTypes: 'Chaque voyage est différent. Types d’exemple à adapter.',
  types: [
    { emoji: '🏝', titre: 'Tout inclus', texte: 'Vols, hôtel et repas : vous n’avez qu’à profiter.' },
    { emoji: '🧭', titre: 'Circuits guidés', texte: 'Un guide, un itinéraire et des découvertes à chaque étape.' },
    { emoji: '🚢', titre: 'Croisières', texte: 'Plusieurs destinations, une seule valise.' },
    { emoji: '🏙', titre: 'Escapades', texte: 'Quelques jours en ville ou en nature, pour changer d’air.' },
    { emoji: '💍', titre: 'Lunes de miel', texte: 'Des séjours romantiques pensés pour deux.' },
    { emoji: '👨‍👩‍👧', titre: 'Voyages en groupe', texte: 'En famille, entre amis ou entre collègues.' },
  ],

  titreConseillers: 'Vos conseillers',
  texteConseillers: 'Des gens passionnés qui ont voyagé et qui vous guident. Équipe d’exemple : présentez la vôtre.',
  conseillers: [
    { nom: 'Conseillère principale', role: 'Voyages sur mesure', texte: 'Elle conçoit votre voyage de A à Z.', photo: '' },
    { nom: 'Conseiller croisières', role: 'Croisières et groupes', texte: 'Il connaît les meilleures cabines et les meilleurs ports.', photo: '' },
  ],

  titrePreparer: 'Avant de partir',
  textePreparer: 'Cochez au fur et à mesure : votre liste reste sur votre appareil.',
  listePreparer: 'Passeport valide\nAssurance voyage\nRéservations imprimées ou enregistrées\nMonnaie locale ou carte de crédit\nAdaptateur de courant\nMédicaments personnels\nCopies des documents importants\nCoordonnées de l’agence',
  titreDocuments: 'Documents de voyage',
  texteDocuments: 'Les documents requis (passeport, visa, autorisation de voyage, vaccins) dépendent de votre destination et de votre nationalité. Parlez-en à votre conseiller avant de réserver : nous vous indiquons ce qui s’applique. (Texte d’exemple à adapter.)',

  titreAvis: 'Ils sont revenus enchantés',
  texteAvis: 'Ce qu’en disent nos voyageurs. Témoignages d’exemple à remplacer par ceux de vrais clients.',
  avis: [
    { citation: 'Tout était parfaitement organisé. On n’a eu qu’à profiter de la Grèce.', nom: 'Marie', detail: 'Circuit en Grèce', note: 5 },
    { citation: 'Un conseiller à l’écoute qui a trouvé exactement ce qu’on cherchait pour notre lune de miel.', nom: 'Julien', detail: 'Maldives', note: 5 },
    { citation: 'La croisière était un rêve, et le suivi de l’agence, impeccable.', nom: 'Sophie', detail: 'Croisière des Caraïbes', note: 5 },
  ],

  titreFaq: 'Questions fréquentes',
  texteFaq: 'Questions d’exemple : adaptez-les à votre agence.',
  faq: [
    { question: 'Comment réserver un voyage ?', reponse: 'Ajoutez vos destinations à « Mon voyage » puis envoyez votre liste. Un conseiller vous répond rapidement avec une soumission.' },
    { question: 'Les prix affichés sont-ils définitifs ?', reponse: 'Ce sont des prix « à partir de ». Le prix final dépend des dates, du nombre de voyageurs et des options choisies.' },
    { question: 'Puis-je modifier ou annuler ma réservation ?', reponse: 'Les conditions varient selon le voyage. Votre conseiller vous les explique avant la confirmation.' },
    { question: 'Organisez-vous des voyages sur mesure ?', reponse: 'Oui, dites-nous votre budget, vos dates et vos envies.' },
  ],

  titreContact: 'Parlons de votre voyage',
  texteContact: 'Envoyez-nous votre liste « Mon voyage » ou simplement vos envies. Nous vous répondons rapidement.',
  boutonContact: 'Envoyer ma demande',
  succesTitre: 'Merci !',
  succesTexte: 'Votre demande est bien reçue. Un conseiller vous répond très bientôt.',
  sujets: ['Voyage tout inclus', 'Circuit', 'Croisière', 'Lune de miel', 'Voyage sur mesure', 'Autre question'],
  horaires: 'Lundi au vendredi : 9 h à 18 h\nSamedi : 10 h à 15 h',

  whatsapp: '',
  messageWhatsapp: 'Bonjour ! J’aimerais des informations sur un voyage.',
  adresse: '',
  telephone: '',
  courriel: '',
  liens: [],

  animations: true,
  fxDegrade: true,
  fxEtincelles: true,
  fxAvion: true,
  fxInclinaison: true,
  fxRetournement: true,
  fxBandeau: true,
  fxApparition: true,
  fxBoutonCalme: true,
  fxCalmeDefaut: false,

  police: 'poppins',
  couleurCorail: '#ff6a3d',
  couleurPeche: '#fbd3c1',
  couleurBleu: '#0b64b8',
  couleurEncre: '#17171c',
  couleurRose: '#f4a6b8',

  sections: { destinations: true, derniere: true, types: true, conseillers: true, preparer: true, avis: true, faq: true, contact: true },
  piedDePage: '',
};

const COULEURS: (keyof ConfigVoyage)[] = ['couleurCorail', 'couleurPeche', 'couleurBleu', 'couleurEncre', 'couleurRose'];
const estCouleur = (v: any) => typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v);
const texte = (v: any, d: string) => (typeof v === 'string' ? v : d);
const liste = (v: any): any[] => (Array.isArray(v) ? v.filter(x => x && typeof x === 'object') : []);
const borne = (v: any, mini: number, maxi: number, d: number) => (typeof v === 'number' && isFinite(v) ? Math.max(mini, Math.min(maxi, v)) : d);
const vrai = (v: any, d: boolean) => (typeof v === 'boolean' ? v : d);

export function completerVoyage(c: any): ConfigVoyage {
  const d = CONFIG_VOYAGE_DEFAUT;
  const r = completer(d, c) as any;
  const s: any = { ...r };
  COULEURS.forEach(k => { if (!estCouleur(r[k])) s[k] = (d as any)[k]; });
  if (!(r.police in POLICES_VOYAGE)) s.police = d.police;
  s.devise = texte(r.devise, d.devise).slice(0, 4);
  (['animations', 'fxDegrade', 'fxEtincelles', 'fxAvion', 'fxInclinaison', 'fxRetournement', 'fxBandeau', 'fxApparition', 'fxBoutonCalme', 'fxCalmeDefaut'] as (keyof ConfigVoyage)[])
    .forEach(k => { s[k] = vrai(r[k], (d as any)[k]); });
  s.bandeau = texte(r.bandeau, d.bandeau).slice(0, 500);
  s.listePreparer = texte(r.listePreparer, d.listePreparer).slice(0, 1200);
  s.texteDocuments = texte(r.texteDocuments, d.texteDocuments).slice(0, 1500);
  s.horaires = texte(r.horaires, d.horaires).slice(0, 400);
  s.whatsapp = texte(r.whatsapp, '').slice(0, 200);
  s.messageWhatsapp = texte(r.messageWhatsapp, d.messageWhatsapp).slice(0, 200);
  s.derniereFin = /^\d{4}-\d{2}-\d{2}$/.test(texte(r.derniereFin, '')) ? r.derniereFin : '';
  s.chiffres = liste(r.chiffres).slice(0, 4).map(x => ({ valeur: texte(x.valeur, ''), nom: texte(x.nom, '') }));
  s.vedettes = liste(r.vedettes).slice(0, 3).map(x => ({ titre: texte(x.titre, ''), texte: texte(x.texte, ''), photo: texte(x.photo, '') }));
  s.destinations = liste(r.destinations).slice(0, 24).map(x => ({
    nom: texte(x.nom, ''), pays: texte(x.pays, '').slice(0, 40), categorie: texte(x.categorie, '').slice(0, 30), duree: texte(x.duree, '').slice(0, 40),
    prix: borne(x.prix, 0, 9999999, 0), prixAvant: borne(x.prixAvant, 0, 9999999, 0), badge: texte(x.badge, '').slice(0, 20), derniereMinute: vrai(x.derniereMinute, false),
    depart: texte(x.depart, '').slice(0, 60), description: texte(x.description, ''), inclus: texte(x.inclus, '').slice(0, 500), photo: texte(x.photo, ''),
  }));
  s.types = liste(r.types).slice(0, 9).map(x => ({ emoji: texte(x.emoji, '').slice(0, 8), titre: texte(x.titre, ''), texte: texte(x.texte, '') }));
  s.conseillers = liste(r.conseillers).slice(0, 8).map(x => ({ nom: texte(x.nom, ''), role: texte(x.role, ''), texte: texte(x.texte, ''), photo: texte(x.photo, '') }));
  s.avis = liste(r.avis).slice(0, 9).map(x => ({ citation: texte(x.citation, ''), nom: texte(x.nom, ''), detail: texte(x.detail, ''), note: Math.round(borne(x.note, 1, 5, 5)) }));
  s.faq = liste(r.faq).slice(0, 12).map(x => ({ question: texte(x.question, ''), reponse: texte(x.reponse, '') }));
  s.liens = liste(r.liens).slice(0, 8).map(x => ({ nom: texte(x.nom, ''), url: texte(x.url, '') }));
  s.sujets = (Array.isArray(r.sujets) ? r.sujets : []).filter((x: any) => typeof x === 'string' && x.trim()).slice(0, 10);
  return s as ConfigVoyage;
}

// ─── OUTILS ────────────────────────────────────────────────────────────

const SANS = "'Segoe UI', system-ui, -apple-system, Roboto, Helvetica, Arial, sans-serif";
const fondImage = (url: string) => (url ? `url("${url.replace(/["\\\n\r]/g, encodeURIComponent)}")` : undefined);
const lienTel = (t: string) => `tel:${t.replace(/[^\d+]/g, '')}`;
const alea = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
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
const argent = (n: number, devise: string) => `${String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} ${devise}`.trim();

// Une étincelle à 4 branches (comme dans le modèle)
function Etincelle({ taille, couleur, ...rest }: { taille: number; couleur: string } & React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" width={taille} height={taille} aria-hidden="true" {...rest}>
      <path d="M12 0 L14 10 L24 12 L14 14 L12 24 L10 14 L0 12 L10 10 Z" fill={couleur} />
    </svg>
  );
}

function Avion({ couleur, encre }: { couleur: string; encre: string }) {
  return (
    <svg viewBox="0 0 80 40" width="84" height="42" aria-hidden="true">
      <path d="M2 18 L78 2 L50 38 L38 24 Z" fill={couleur} stroke={encre} strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M38 24 L78 2 L30 28 Z" fill={rgba(encre, 0.14)} />
      <path d="M38 24 L34 36 L45 30" fill="none" stroke={encre} strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}

function CompteARebours({ fin, couleur, encre, fond }: { fin: string; couleur: string; encre: string; fond: string }) {
  const [maintenant, setMaintenant] = useState(Date.now());
  useEffect(() => {
    const t = window.setInterval(() => setMaintenant(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, []);
  const parts = fin.split('-').map(Number);
  const finMs = new Date(parts[0], (parts[1] || 1) - 1, parts[2] || 1, 23, 59, 59).getTime();
  const reste = Math.max(0, finMs - maintenant);
  if (!isFinite(finMs) || reste <= 0) return null;
  const j = Math.floor(reste / 86400000); const h = Math.floor(reste / 3600000) % 24; const m = Math.floor(reste / 60000) % 60; const sec = Math.floor(reste / 1000) % 60;
  const bloc = (v: number, nom: string) => (
    <div style={{ textAlign: 'center', minWidth: 62 }}>
      <div style={{ background: fond, color: couleur, border: `1px solid ${rgba(encre, 0.2)}`, fontWeight: 600, fontSize: 26, padding: '8px 6px', fontVariantNumeric: 'tabular-nums' }}>{String(v).padStart(2, '0')}</div>
      <div style={{ fontSize: 11, letterSpacing: 2, textTransform: 'uppercase', marginTop: 4, color: encre }}>{nom}</div>
    </div>
  );
  return (
    <div role="timer" aria-label={`Il reste ${j} jours, ${h} heures et ${m} minutes`} style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
      {bloc(j, 'jours')}{bloc(h, 'heures')}{bloc(m, 'min')}{bloc(sec, 'sec')}
    </div>
  );
}

// ─── COMPOSANT ──────────────────────────────────────────────────────────

interface Props extends PropsReservationVitrine {
  config?: Partial<ConfigVoyage>;
  vendeurId?: number;
  pubActive?: boolean;
  isPreview?: boolean;
}

export default function TemplateVoyage({ config: partiel, vendeurId, pubActive, isPreview, siteId, reservationActive, abonnementActif }: Props) {
  const c = completerVoyage(partiel);
  const { racine, largeur } = useLargeur();
  const mobile = largeur < 760;
  const navCompact = largeur < 1060;
  const cacherBadge = useCacherBadge(vendeurId);
  const [menuOuvert, setMenuOuvert] = useState(false);

  const police = POLICES_VOYAGE[c.police];
  const TITRE = police.famille;
  const px = (n: number) => Math.round(n * police.echelle);
  const corail = c.couleurCorail; const peche = c.couleurPeche; const bleu = c.couleurBleu; const encre = c.couleurEncre; const rose = c.couleurRose;
  const surface = melange(peche, '#ffffff', 0.7);
  const doux = voile(encre, 'b8');
  const bord = rgba(encre, 0.16);

  const [choixCalme, setChoixCalme] = useState<boolean | null>(null);
  useEffect(() => {
    if (isPreview) return;
    try {
      const v = window.localStorage.getItem('vy-calme');
      if (v === '1') setChoixCalme(true); else if (v === '0') setChoixCalme(false);
    } catch (e) { /* stockage indisponible */ }
  }, [isPreview]);
  const calme = choixCalme === null ? c.fxCalmeDefaut : choixCalme;
  const changerCalme = () => {
    const suite = !calme; setChoixCalme(suite);
    if (!isPreview) { try { window.localStorage.setItem('vy-calme', suite ? '1' : '0'); } catch (e) { /* ignoré */ } }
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
    const nouveaux: HTMLElement[] = Array.prototype.slice.call(el.querySelectorAll('.vy-rev:not([data-obs])'));
    const direct = !avecRev || typeof IntersectionObserver === 'undefined';
    if (!direct && !obs.current) {
      obs.current = new IntersectionObserver(entrees => {
        entrees.forEach(e => { if (e.isIntersecting) { (e.target as HTMLElement).classList.add('vy-vu'); if (obs.current) obs.current.unobserve(e.target); } });
      }, { threshold: 0.1 });
    }
    nouveaux.forEach(n => {
      n.setAttribute('data-obs', '1');
      const parent = n.parentElement;
      const rang = parent ? Array.prototype.indexOf.call(parent.children, n) : 0;
      n.style.setProperty('--d', `${Math.min(rang, 8) * 0.07}s`);
      if (direct) n.classList.add('vy-vu'); else if (obs.current) obs.current.observe(n);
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

  // ── Le dégradé suit le curseur, les photos s'inclinent ──
  const accueil = useRef<HTMLElement>(null);
  useEffect(() => {
    const h = accueil.current;
    if (!h || fige) return;
    let raf = 0;
    const bouger = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        const r = h.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5; const y = (e.clientY - r.top) / r.height - 0.5;
        if (c.fxDegrade) { h.style.setProperty('--gx', String((x * 24).toFixed(1))); h.style.setProperty('--gy', String((y * 24).toFixed(1))); }
        if (c.fxInclinaison) { h.style.setProperty('--rx', String((-y * 6).toFixed(2))); h.style.setProperty('--ry', String((x * 8).toFixed(2))); }
      });
    };
    h.addEventListener('pointermove', bouger);
    return () => { h.removeEventListener('pointermove', bouger); if (raf) window.cancelAnimationFrame(raf); };
  }, [fige, c.fxDegrade, c.fxInclinaison]);

  // ── Données affichées ──
  const destinations = c.destinations.filter(x => x.nom);
  const types = c.types.filter(x => x.titre);
  const conseillers = c.conseillers.filter(x => x.nom);
  const avis = c.avis.filter(a => a.citation && a.nom);
  const faq = c.faq.filter(f => f.question);
  const chiffres = c.chiffres.filter(x => x.valeur || x.nom);
  const vedettes = c.vedettes.filter(v => v.titre || v.photo);
  const bandeau = lignes(c.bandeau, 8, 40);
  const listeAvant = lignes(c.listePreparer, 14, 90);
  const horaires = lignes(c.horaires, 8, 60);
  const liens = c.liens.map(l => ({ nom: l.nom.trim(), url: lienWeb(l.url) })).filter(l => l.nom && l.url);
  const adresse = c.adresse.trim();
  const derniere = destinations.filter(x => x.derniereMinute);
  const categories: string[] = [];
  destinations.forEach(x => { if (x.categorie && categories.indexOf(x.categorie) < 0 && categories.length < 8) categories.push(x.categorie); });

  const voir: Record<SectionVy, boolean> = {
    destinations: c.sections.destinations && destinations.length > 0,
    derniere: c.sections.derniere && derniere.length > 0,
    types: c.sections.types && types.length > 0,
    conseillers: c.sections.conseillers && conseillers.length > 0,
    preparer: c.sections.preparer && (listeAvant.length > 0 || !!c.texteDocuments.trim()),
    avis: c.sections.avis && avis.length > 0,
    faq: c.sections.faq && faq.length > 0,
    contact: c.sections.contact,
  };
  const ORDRE: [SectionVy, string][] = [
    ['destinations', 'Destinations'], ['derniere', 'Dernière minute'], ['types', 'Voyages'], ['conseillers', 'Conseillers'], ['preparer', 'Préparer'], ['avis', 'Avis'], ['faq', 'FAQ'], ['contact', 'Contact'],
  ];
  const menu = ORDRE.filter(([id]) => voir[id]);
  const aReservation = !!(reservationActive && siteId);
  const allerRdv = () => aller(aReservation ? 'vy-reserver' : voir.contact ? 'contact' : 'destinations');

  const themeAddon = { primary: bleu, primaryText: texteSur(bleu), bg: surface, cardBg: '#ffffff', border: bord, text: encre, textDim: doux, fontTitre: TITRE, fontTexte: SANS };

  // ── Recherche, filtre, retournement, liste d'envies ──
  const [recherche, setRecherche] = useState('');
  const [cat, setCat] = useState('');
  const catActive = categories.indexOf(cat) >= 0 ? cat : '';
  const [retournee, setRetournee] = useState(-1);
  const [voyage, setVoyage] = useState<string[]>([]);
  const [tiroir, setTiroir] = useState(false);
  const champRecherche = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (isPreview) return;
    try { const v = window.localStorage.getItem('vy-voyage'); if (v) { const a = JSON.parse(v); if (Array.isArray(a)) setVoyage(a.filter((x: any) => typeof x === 'string').slice(0, 24)); } } catch (e) { /* ignoré */ }
  }, [isPreview]);
  const memoriser = (a: string[]) => { setVoyage(a); if (!isPreview) { try { window.localStorage.setItem('vy-voyage', JSON.stringify(a)); } catch (e) { /* ignoré */ } } };
  const choisis = voyage.filter(n => destinations.some(d => d.nom === n));
  const basculer = (nom: string) => memoriser(choisis.indexOf(nom) >= 0 ? choisis.filter(n => n !== nom) : choisis.concat([nom]).slice(0, 24));
  const q = recherche.trim().toLowerCase();
  const vues = destinations.filter(d => (!catActive || d.categorie === catActive) && (!q || (d.nom + ' ' + d.pays + ' ' + d.categorie).toLowerCase().indexOf(q) >= 0));
  const ouvrirRecherche = () => { setMenuOuvert(false); aller('destinations'); setTimeout(() => { if (champRecherche.current) champRecherche.current.focus(); }, 500); };
  const envoyerListe = () => { setTiroir(false); setMenuOuvert(false); aller(voir.contact ? 'contact' : aReservation ? 'vy-reserver' : 'destinations'); };
  useEffect(() => {
    if (!tiroir) return;
    const clavier = (e: KeyboardEvent) => { if (e.key === 'Escape') setTiroir(false); };
    window.addEventListener('keydown', clavier);
    return () => window.removeEventListener('keydown', clavier);
  }, [tiroir]);

  const [coches, setCoches] = useState<Record<number, boolean>>({});
  const nbCoches = listeAvant.filter((_, i) => coches[i]).length;

  const aujourdhui = (() => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; })();
  const champsContact = [
    { id: 'nom', type: 'text' as const, label: 'Votre nom', requis: true },
    { id: 'email', type: 'email' as const, label: 'Courriel', requis: true },
    { id: 'telephone', type: 'tel' as const, label: 'Téléphone' },
    { id: 'date', type: 'date' as const, label: 'Date de départ souhaitée', min: aujourdhui },
    { id: 'personnes', type: 'text' as const, label: 'Nombre de voyageurs' },
    ...(c.sujets.length ? [{ id: 'sujet', type: 'select' as const, label: 'Type de voyage', options: c.sujets }] : []),
    { id: 'message', type: 'textarea' as const, label: 'Vos envies, votre budget…', requis: true, largeurPleine: true },
  ];
  const composerContact = (form: Record<string, string>) => {
    const l: string[] = [];
    if (choisis.length) l.push(`${c.libelleVoyage} : ${choisis.join(', ')}`);
    if (form.date) l.push(`Départ souhaité : ${form.date}`);
    if (form.personnes) l.push(`Voyageurs : ${form.personnes}`);
    if (form.sujet) l.push(`Type de voyage : ${form.sujet}`);
    l.push('', form.message || '');
    return { sujet: `Demande de voyage${choisis.length ? ` — ${choisis[0]}${choisis.length > 1 ? ` (+${choisis.length - 1})` : ''}` : ''}`.slice(0, 190), message: l.join('\n').slice(0, 4900) };
  };

  // ── WhatsApp ──
  const wa = c.whatsapp.trim();
  const waChiffres = wa.replace(/\D/g, '');
  const lienWhatsapp = !wa ? '' : (/^[+\d\s().-]+$/.test(wa) && waChiffres.length >= 8 && waChiffres.length <= 15)
    ? `https://wa.me/${waChiffres}${c.messageWhatsapp ? `?text=${encodeURIComponent(c.messageWhatsapp)}` : ''}`
    : lienWeb(wa);

  const [faqOuverte, setFaqOuverte] = useState<number>(-1);
  const secPad = mobile ? '60px 16px' : '96px 40px';
  const classeRacine = ['vy', fige ? 'vy-fige' : '', avecRev ? 'vy-avecrev' : '', c.fxRetournement ? 'vy-flipsurvol' : ''].filter(Boolean).join(' ');

  const bouton = (creux = false): React.CSSProperties => ({
    fontFamily: TITRE, fontWeight: 400, fontSize: px(mobile ? 15 : 17), cursor: 'pointer', padding: mobile ? '13px 24px' : '14px 30px', borderRadius: 0,
    border: `1.5px solid ${bleu}`, background: creux ? 'transparent' : bleu, color: creux ? encre : texteSur(bleu), display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 10, textDecoration: 'none', lineHeight: 1.15,
  });
  const titreSection = (surtitre: string, t: string, intro: string, centre = true) => (
    <div className="vy-rev" style={{ marginBottom: mobile ? 28 : 46, maxWidth: 780, marginLeft: centre ? 'auto' : undefined, marginRight: centre ? 'auto' : undefined, textAlign: centre ? 'center' : 'left' }}>
      <p style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 10, justifyContent: centre ? 'center' : 'flex-start', fontSize: 12.5, fontWeight: 600, letterSpacing: 3, textTransform: 'uppercase', color: corail }}>
        <Etincelle taille={14} couleur={corail} />{surtitre}<Etincelle taille={14} couleur={corail} />
      </p>
      <h2 style={{ margin: '14px 0 0', fontFamily: TITRE, fontWeight: 300, fontSize: px(mobile ? 34 : 52), lineHeight: 1.1, color: encre, overflowWrap: 'anywhere' }}>{t}</h2>
      {intro && <p style={{ margin: '14px 0 0', fontSize: mobile ? 15.5 : 17.5, lineHeight: 1.75, color: doux, fontWeight: 300 }}>{intro}</p>}
    </div>
  );
  const carte = (extra: React.CSSProperties = {}): React.CSSProperties => ({ background: '#ffffff', border: `1px solid ${bord}`, color: encre, boxShadow: '0 18px 40px -26px rgba(23,23,28,.35)', ...extra });
  const pastille = (actif: boolean): React.CSSProperties => ({
    fontFamily: TITRE, fontWeight: 400, fontSize: 14, padding: '8px 18px', cursor: 'pointer', color: actif ? texteSur(bleu) : encre,
    border: `1px solid ${actif ? bleu : bord}`, background: actif ? bleu : 'transparent', transition: 'all .15s',
  });
  const etoiles = (n: number) => <span aria-label={`${n} étoiles sur 5`} style={{ color: corail, letterSpacing: 2, fontSize: 18 }}>{'★'.repeat(n)}<span style={{ opacity: 0.25 }}>{'★'.repeat(5 - n)}</span></span>;
  const rangeeEtincelles = (n: number) => (
    <div aria-hidden="true" style={{ display: 'flex', gap: mobile ? 10 : 18, alignItems: 'center' }}>
      {Array.from({ length: n }).map((_, i) => <Etincelle key={i} taille={mobile ? 10 : 13} couleur={encre} className={fige || !c.fxEtincelles ? undefined : 'vy-scint'} style={{ animationDelay: `${alea(i, 7) * 2}s` } as React.CSSProperties} />)}
    </div>
  );
  const points = (
    <div aria-hidden="true" style={{ display: 'flex', gap: mobile ? 8 : 12 }}>
      {Array.from({ length: 6 }).map((_, i) => <span key={i} style={{ width: 5, height: 5, borderRadius: '50%', background: encre, display: 'block' }} />)}
    </div>
  );
  const iconeRecherche = <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="10" cy="10" r="6.5" fill="none" stroke={encre} strokeWidth="1.8" /><path d="M15 15 L21 21" stroke={encre} strokeWidth="1.8" strokeLinecap="round" /></svg>;
  const iconeValise = <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><rect x="3" y="8" width="18" height="12" rx="2" fill="none" stroke={encre} strokeWidth="1.8" /><path d="M9 8 V5.5 A1.5 1.5 0 0 1 10.500 4 H13.500 A1.5 1.5 0 0 1 15 5.500 V8" fill="none" stroke={encre} strokeWidth="1.8" /><path d="M3 13 H21" stroke={encre} strokeWidth="1.8" /></svg>;

  const fondHero = `radial-gradient(circle at calc(0% + var(--gx, 0) * 1%) calc(0% + var(--gy, 0) * 1%), ${corail} 0%, ${rgba(corail, 0)} 52%), radial-gradient(circle at calc(100% + var(--gx, 0) * 1%) calc(100% + var(--gy, 0) * 1%), ${bleu} 0%, ${rgba(bleu, 0)} 46%), ${peche}`;
  const bar = (
    <button type="button" className="vy-voyage" onClick={() => setTiroir(true)} aria-label={`${c.libelleVoyage} : ${choisis.length} destination${choisis.length > 1 ? 's' : ''}`}
      style={{ position: 'relative', background: 'none', border: 'none', cursor: 'pointer', padding: 6, display: 'flex', alignItems: 'center' }}>
      {iconeValise}
      {choisis.length > 0 && <span style={{ position: 'absolute', top: -2, right: -4, minWidth: 18, height: 18, borderRadius: 9, background: '#e03131', color: '#ffffff', fontSize: 11, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 4px' }}>{choisis.length}</span>}
    </button>
  );
  const nomLignes = c.nom.trim().split(/\s+/);
  const nomPremier = nomLignes.length > 1 ? nomLignes.slice(0, Math.ceil(nomLignes.length / 2)).join(' ') : c.nom;
  const nomSecond = nomLignes.length > 1 ? nomLignes.slice(Math.ceil(nomLignes.length / 2)).join(' ') : '';

  return (
    <div ref={racine} className={classeRacine}
      style={{ position: 'relative', fontFamily: TITRE, color: encre, background: surface, overflowX: 'clip', overflowWrap: 'break-word', minHeight: isPreview ? 700 : '100vh' } as React.CSSProperties}>
      <link rel="stylesheet" href={`https://fonts.googleapis.com/css2?family=${police.lien}&display=swap`} />
      <style>{`
        .vy *, .vy *::before, .vy *::after { box-sizing: border-box; }
        .vy a { color: inherit; }
        .vy button:focus-visible, .vy a:focus-visible, .vy input:focus-visible, .vy [role="button"]:focus-visible { outline: 3px solid ${bleu}; outline-offset: 3px; }
        .vy.vy-avecrev .vy-rev { opacity: 0; transform: translateY(26px); }
        .vy.vy-avecrev .vy-rev.vy-vu { opacity: 1; transform: none; transition: opacity .8s ease var(--d, 0s), transform .9s cubic-bezier(.2,.8,.2,1) var(--d, 0s); }
        .vy .vy-bouton { transition: transform .15s, filter .15s; }
        .vy .vy-bouton:hover { transform: translateY(-2px); filter: brightness(1.1); }
        .vy .vy-lien:hover { color: ${corail}; }
        .vy .vy-scint { animation: vy-scint 3.2s ease-in-out infinite; transform-origin: center; }
        @keyframes vy-scint { 0%, 100% { opacity: 1; transform: scale(1) rotate(0deg); } 50% { opacity: .35; transform: scale(.7) rotate(45deg); } }
        .vy .vy-avion { position: absolute; left: -120px; top: 22%; animation: vy-vol 16s linear infinite; pointer-events: none; z-index: 1; }
        @keyframes vy-vol { 0% { transform: translate(0, 40px) rotate(8deg); opacity: 0; } 8% { opacity: 1; } 50% { transform: translate(55vw, -30px) rotate(-6deg); } 92% { opacity: 1; } 100% { transform: translate(115vw, 30px) rotate(6deg); opacity: 0; } }
        .vy .vy-photo-incl { transform: perspective(900px) rotateX(calc(var(--rx, 0) * 1deg)) rotateY(calc(var(--ry, 0) * 1deg)); transition: transform .35s ease-out; }
        .vy .vy-flip { perspective: 1300px; }
        .vy .vy-flip-in { position: relative; width: 100%; height: 100%; transition: transform .7s cubic-bezier(.3,.7,.3,1); transform-style: preserve-3d; }
        .vy .vy-flip-in.vy-retourne { transform: rotateY(180deg); }
        @media (hover: hover) { .vy.vy-flipsurvol .vy-flip:hover .vy-flip-in { transform: rotateY(180deg); } }
        .vy .vy-face { position: absolute; inset: 0; backface-visibility: hidden; -webkit-backface-visibility: hidden; overflow: hidden; }
        .vy .vy-dos { transform: rotateY(180deg); }
        .vy .vy-coeur { transition: transform .2s; }
        .vy .vy-coeur:hover { transform: scale(1.15); }
        .vy .vy-marq { display: flex; width: max-content; animation: vy-defile 36s linear infinite; }
        @keyframes vy-defile { to { transform: translateX(-50%); } }
        .vy .vy-entre { animation: vy-entre .5s ease both; }
        @keyframes vy-entre { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
        .vy .vy-tiroir { animation: vy-tiroir .35s cubic-bezier(.3,.8,.3,1) both; }
        @keyframes vy-tiroir { from { transform: translateX(100%); } to { transform: none; } }
        .vy .vy-faq-q { width: 100%; text-align: left; background: none; border: none; cursor: pointer; display: flex; justify-content: space-between; align-items: center; gap: 16px; padding: 20px 0; font-family: ${TITRE}; font-weight: 400; color: ${encre}; font-size: ${px(mobile ? 16.5 : 19)}px; }
        .vy .vy-plus { transition: transform .3s; flex-shrink: 0; width: 30px; height: 30px; border: 1px solid ${corail}; color: ${corail}; display: inline-flex; align-items: center; justify-content: center; font-size: 20px; line-height: 1; }
        .vy input[type="checkbox"].vy-case { appearance: none; -webkit-appearance: none; width: 22px; height: 22px; border: 1.5px solid ${bleu}; background: transparent; cursor: pointer; flex-shrink: 0; position: relative; margin: 0; }
        .vy input[type="checkbox"].vy-case:checked { background: ${bleu}; }
        .vy input[type="checkbox"].vy-case:checked::after { content: '✓'; position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; color: ${texteSur(bleu)}; font-size: 14px; }
        .vy.vy-fige *, .vy.vy-fige *::before, .vy.vy-fige *::after { animation: none !important; }
        .vy.vy-fige .vy-flip-in, .vy.vy-fige .vy-photo-incl { transition: none !important; }
        .vy.vy-fige .vy-rev { opacity: 1 !important; transform: none !important; }
        .vy.vy-fige .vy-marq { width: auto; flex-wrap: wrap; justify-content: center; }
        .vy.vy-fige .vy-marq .vy-copie { display: none; }
        @media (prefers-reduced-motion: reduce) {
          .vy *, .vy *::before, .vy *::after { animation: none !important; transition: none !important; }
          .vy .vy-rev { opacity: 1 !important; transform: none !important; }
        }
      `}</style>

      {/* ── MENU ── */}
      <nav aria-label="Menu principal" style={{ position: isPreview ? 'sticky' : 'fixed', top: 0, left: 0, right: 0, zIndex: 40, background: rgba(melange(peche, '#ffffff', 0.55), 0.78), backdropFilter: 'blur(14px)', WebkitBackdropFilter: 'blur(14px)', borderBottom: `1px solid ${rgba(encre, 0.55)}` }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14, maxWidth: 1400, margin: '0 auto', minHeight: mobile ? 62 : 78, padding: mobile ? '0 14px' : '0 40px' }}>
          <button type="button" onClick={() => { setMenuOuvert(false); racine.current?.scrollIntoView({ behavior: fige ? 'auto' : 'smooth', block: 'start' }); }}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: encre, fontFamily: TITRE, padding: 0, display: 'flex', alignItems: 'center', gap: 10, minWidth: 0, textAlign: 'left', flexShrink: 1 }}>
            <svg viewBox="0 0 40 40" width={mobile ? 34 : 42} height={mobile ? 34 : 42} aria-hidden="true" style={{ flexShrink: 0 }}>
              <circle cx="20" cy="20" r="17" fill="none" stroke={corail} strokeWidth="2.2" strokeDasharray="3 3.2" />
              <path d="M10 22 L30 12 L24 30 L20 23 Z" fill={corail} />
            </svg>
            <span style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.02, fontSize: px(mobile ? 17 : 23), fontWeight: 600, minWidth: 0 }}>
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{nomPremier}</span>
              {nomSecond && <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontWeight: 300 }}>{nomSecond}</span>}
            </span>
          </button>
          {!navCompact && (
            <div style={{ display: 'flex', alignItems: 'center', gap: largeur < 1250 ? 18 : 30 }}>
              <Etincelle taille={22} couleur={encre} className={fige || !c.fxEtincelles ? undefined : 'vy-scint'} />
              {menu.map(([id, nom]) => (
                <button key={id} type="button" onClick={() => aller(id)} className="vy-lien" style={{ background: 'none', border: 'none', cursor: 'pointer', color: encre, fontFamily: TITRE, fontWeight: 300, fontSize: 17, padding: '2px 0' }}>{nom}</button>
              ))}
              <Etincelle taille={22} couleur={encre} className={fige || !c.fxEtincelles ? undefined : 'vy-scint'} />
            </div>
          )}
          <div style={{ display: 'flex', alignItems: 'center', gap: mobile ? 6 : 14, flexShrink: 0 }}>
            {voir.destinations && <button type="button" onClick={ouvrirRecherche} aria-label="Rechercher une destination" style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 6, display: 'flex' }}>{iconeRecherche}</button>}
            {!mobile && <span aria-hidden="true" style={{ width: 1, height: 26, background: encre }} />}
            {bar}
            {navCompact && (
              <button type="button" aria-label={menuOuvert ? 'Fermer le menu' : 'Ouvrir le menu'} aria-expanded={menuOuvert} onClick={() => setMenuOuvert(o => !o)}
                style={{ background: 'none', border: `1px solid ${encre}`, width: 44, height: 40, cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 5, flexShrink: 0 }}>
                {[0, 1, 2].map(i => <span key={i} style={{ display: 'block', width: 20, height: 2, background: encre }} />)}
              </button>
            )}
          </div>
        </div>
        {navCompact && menuOuvert && (
          <div style={{ background: surface, borderTop: `1px solid ${bord}`, padding: '8px 16px 16px', display: 'flex', flexDirection: 'column', maxHeight: '72vh', overflowY: 'auto' }}>
            {menu.map(([id, nom]) => (
              <button key={id} type="button" onClick={() => aller(id)}
                style={{ textAlign: 'left', background: 'none', border: 'none', borderBottom: `1px solid ${bord}`, cursor: 'pointer', color: encre, fontFamily: TITRE, fontWeight: 300, fontSize: 18, padding: '14px 4px' }}>{nom}</button>
            ))}
            <button type="button" className="vy-bouton" onClick={() => { setMenuOuvert(false); allerRdv(); }} style={{ ...bouton(), marginTop: 14 }}>{c.boutonSecondaire || 'Nous contacter'}</button>
          </div>
        )}
      </nav>
      {!isPreview && <div style={{ height: mobile ? 62 : 78, background: peche }} />}

      {/* ── ACCUEIL ── */}
      <header ref={accueil} data-ancre="accueil" style={{ position: 'relative', overflow: 'hidden', background: fondHero, padding: mobile ? '36px 16px 60px' : '56px 40px 90px' } as React.CSSProperties}>
        {c.fxAvion && !fige && <span className="vy-avion" aria-hidden="true"><Avion couleur="#ffffff" encre={encre} /></span>}
        <div style={{ position: 'relative', zIndex: 2, maxWidth: 1300, margin: '0 auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: mobile ? 12 : 40 }}>
            {!mobile && rangeeEtincelles(6)}
            <h1 style={{ margin: 0, textAlign: 'center', fontFamily: TITRE, fontWeight: 300, fontSize: px(Math.round(Math.max(38, Math.min(86, Math.min(largeur, 1300) * (mobile ? 0.115 : 0.062))))), lineHeight: 1.08, color: encre, overflowWrap: 'anywhere' }}>{c.titre}</h1>
            {!mobile && points}
          </div>
          {c.intro && <p style={{ margin: '20px auto 0', maxWidth: 640, textAlign: 'center', fontSize: mobile ? 15.5 : 17.5, lineHeight: 1.75, fontWeight: 300, color: encre }}>{c.intro}</p>}
          <div style={{ marginTop: 28, display: 'flex', gap: 14, flexWrap: 'wrap', justifyContent: 'center' }}>
            {c.boutonPrincipal && <button type="button" className="vy-bouton" style={bouton()} onClick={() => aller(voir.destinations ? 'destinations' : voir.contact ? 'contact' : 'accueil')}>{c.boutonPrincipal}</button>}
            {c.boutonSecondaire && <button type="button" className="vy-bouton" style={bouton(true)} onClick={allerRdv}>{c.boutonSecondaire}</button>}
          </div>
          {vedettes.length > 0 && (
            <div style={{ marginTop: mobile ? 40 : 64, display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : vedettes.length === 3 ? 'minmax(0, 1fr) minmax(0, 1.35fr) minmax(0, 1fr)' : `repeat(${vedettes.length}, minmax(0, 1fr))`, gap: mobile ? 28 : 40, alignItems: 'end' }}>
              {vedettes.map((v, i) => {
                const centre = vedettes.length === 3 && i === 1;
                return (
                  <div key={i} style={{ order: mobile && centre ? -1 : 0, minWidth: 0 }}>
                    {!centre && (v.titre || v.texte) && (
                      <div style={{ marginBottom: 18, textAlign: i === 0 ? 'left' : 'right' }}>
                        {v.titre && <h3 style={{ margin: 0, fontWeight: 300, fontSize: px(mobile ? 22 : 26), lineHeight: 1.2 }}>{v.titre}</h3>}
                        {v.texte && <p style={{ margin: '8px 0 0', fontSize: 14.5, lineHeight: 1.6, fontWeight: 300, color: encre, maxWidth: 260, marginLeft: i === 0 ? 0 : 'auto' }}>{v.texte}</p>}
                      </div>
                    )}
                    <div className="vy-photo-incl" style={{ position: 'relative', height: centre ? (mobile ? 280 : 460) : (mobile ? 220 : 300), background: i === 1 ? rose : `linear-gradient(135deg, ${melange(peche, corail, 0.5)}, ${melange(peche, bleu, 0.4)})`, boxShadow: '0 24px 50px -24px rgba(23,23,28,.5)', overflow: 'hidden' }}>
                      {v.photo
                        ? <img src={v.photo} alt={v.titre} loading={i === 1 ? 'eager' : 'lazy'} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                        : <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Etincelle taille={centre ? 90 : 60} couleur="#ffffff" /></div>}
                      {centre && (v.titre || v.texte) && (
                        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '40px 20px 18px', background: 'linear-gradient(180deg, rgba(0,0,0,0), rgba(0,0,0,.55))', color: '#ffffff', textAlign: 'center' }}>
                          {v.titre && <p style={{ margin: 0, fontWeight: 300, fontSize: px(mobile ? 20 : 26) }}>{v.titre}</p>}
                          {v.texte && <p style={{ margin: '4px 0 0', fontSize: 13.5, fontWeight: 300 }}>{v.texte}</p>}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </header>

      {/* ── BANDEAU DÉFILANT ── */}
      {c.fxBandeau && bandeau.length > 0 && (
        <div aria-hidden="true" style={{ background: encre, overflow: 'hidden' }}>
          <div className="vy-marq" style={{ padding: '15px 0', color: '#ffffff', fontWeight: 300, fontSize: px(mobile ? 17 : 21), letterSpacing: 1 }}>
            {[0, 1].map(copie => (
              <div key={copie} className={copie ? 'vy-copie' : undefined} style={{ display: 'flex', flexShrink: 0 }}>
                {bandeau.concat(bandeau).map((t, i) => <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: 22, paddingRight: 22, whiteSpace: 'nowrap' }}>{t}<Etincelle taille={13} couleur={corail} /></span>)}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── CHIFFRES ── */}
      {chiffres.length > 0 && (
        <div style={{ background: surface, padding: mobile ? '46px 16px 6px' : '70px 40px 10px' }}>
          <div style={{ maxWidth: 1200, margin: '0 auto', display: 'grid', gridTemplateColumns: mobile ? 'repeat(2, minmax(0, 1fr))' : `repeat(${chiffres.length}, minmax(0, 1fr))`, gap: mobile ? 18 : 24 }}>
            {chiffres.map((x, i) => (
              <div key={i} className="vy-rev" style={{ textAlign: 'center', minWidth: 0 }}>
                <p style={{ margin: 0, fontWeight: 300, fontSize: px(mobile ? 34 : 52), lineHeight: 1.05, color: corail }}>{x.valeur}</p>
                <p style={{ margin: '8px 0 0', fontSize: mobile ? 13.5 : 15, color: doux, fontWeight: 300 }}>{x.nom}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── DESTINATIONS ── */}
      {voir.destinations && (
        <section data-ancre="destinations" style={{ background: surface, padding: secPad }}>
          <div style={{ maxWidth: 1250, margin: '0 auto' }}>
            {titreSection('Destinations', c.titreDestinations, c.texteDestinations)}
            <div className="vy-rev" style={{ display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', marginBottom: mobile ? 24 : 36 }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 10, border: `1px solid ${encre}`, background: '#ffffff', padding: '0 14px', width: mobile ? '100%' : 320 }}>
                {iconeRecherche}
                <input ref={champRecherche} type="search" value={recherche} onChange={e => setRecherche(e.target.value.slice(0, 60))} placeholder="Rechercher une destination" aria-label="Rechercher une destination"
                  style={{ flex: 1, minWidth: 0, border: 'none', outline: 'none', padding: '13px 0', fontFamily: TITRE, fontWeight: 300, fontSize: 16, background: 'transparent', color: encre }} />
              </label>
              {categories.length > 1 && (
                <div role="group" aria-label="Filtrer par type de voyage" style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
                  <button type="button" aria-pressed={catActive === ''} onClick={() => setCat('')} style={pastille(catActive === '')}>Tous</button>
                  {categories.map(k => <button key={k} type="button" aria-pressed={catActive === k} onClick={() => setCat(k)} style={pastille(catActive === k)}>{k}</button>)}
                </div>
              )}
            </div>
            {vues.length === 0 && <p style={{ textAlign: 'center', color: doux, fontWeight: 300 }}>Aucune destination ne correspond. Essayez un autre mot, ou écrivez-nous : nous trouverons pour vous.</p>}
            <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'repeat(auto-fill, minmax(290px, 1fr))', gap: mobile ? 22 : 30 }}>
              {vues.map((d, i) => {
                const choisi = choisis.indexOf(d.nom) >= 0;
                const rabais = d.prixAvant > d.prix && d.prix > 0 ? Math.round((1 - d.prix / d.prixAvant) * 100) : 0;
                const dos = retournee === i;
                return (
                  <article key={d.nom + i} className="vy-rev vy-flip" style={{ height: mobile ? 430 : 460, minWidth: 0 }}>
                    <div className={'vy-flip-in' + (dos ? ' vy-retourne' : '')}>
                      <div className="vy-face" style={{ ...carte({ display: 'flex', flexDirection: 'column' }), pointerEvents: dos ? 'none' : 'auto' }}>
                        <div style={{ position: 'relative', flex: '1 1 auto', minHeight: 0, background: `linear-gradient(135deg, ${melange(peche, corail, 0.55)}, ${melange(peche, bleu, 0.45)})`, overflow: 'hidden' }}>
                          {d.photo
                            ? <img src={d.photo} alt={`${d.nom}, ${d.pays}`} loading="lazy" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                            : <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Etincelle taille={64} couleur="#ffffff" /></div>}
                          {(d.badge || rabais > 0) && <span style={{ position: 'absolute', left: 12, top: 12, background: corail, color: texteSur(corail), fontWeight: 600, fontSize: 12, letterSpacing: 1, textTransform: 'uppercase', padding: '5px 11px' }}>{rabais > 0 ? `-${rabais} %` : d.badge}</span>}
                          <button type="button" className="vy-coeur" onClick={() => basculer(d.nom)} aria-pressed={choisi} aria-label={choisi ? `Retirer ${d.nom} de ${c.libelleVoyage}` : `Ajouter ${d.nom} à ${c.libelleVoyage}`}
                            style={{ position: 'absolute', right: 12, top: 12, width: 42, height: 42, borderRadius: '50%', border: 'none', background: '#ffffff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 14px rgba(0,0,0,.25)' }}>
                            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 21 C5 15.500 2.500 12 2.500 8.500 C2.500 5.500 4.800 3.500 7.500 3.500 C9.500 3.500 11.200 4.600 12 6.200 C12.800 4.600 14.500 3.500 16.500 3.500 C19.200 3.500 21.500 5.500 21.500 8.500 C21.500 12 19 15.500 12 21 Z" fill={choisi ? '#e03131' : 'none'} stroke={choisi ? '#e03131' : encre} strokeWidth="1.8" strokeLinejoin="round" /></svg>
                          </button>
                        </div>
                        <div style={{ padding: '16px 18px 18px', flexShrink: 0 }}>
                          <p style={{ margin: 0, fontSize: 12.5, letterSpacing: 2, textTransform: 'uppercase', color: corail, fontWeight: 600 }}>{[d.pays, d.duree].filter(Boolean).join(' · ')}</p>
                          <h3 style={{ margin: '6px 0 0', fontWeight: 400, fontSize: px(24), lineHeight: 1.15 }}>{d.nom}</h3>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 10, marginTop: 10 }}>
                            <p style={{ margin: 0, fontSize: 14, color: doux, fontWeight: 300 }}>
                              {d.prix > 0 ? <>à partir de{' '}{d.prixAvant > d.prix && <s style={{ opacity: 0.6, marginRight: 6 }}>{argent(d.prixAvant, c.devise)}</s>}<strong style={{ fontWeight: 600, fontSize: 21, color: encre }}>{argent(d.prix, c.devise)}</strong></> : 'Prix sur demande'}
                            </p>
                            <button type="button" onClick={() => setRetournee(dos ? -1 : i)} aria-pressed={dos} aria-label={`Voir le détail de ${d.nom}`}
                              style={{ ...pastille(false), padding: '6px 12px', fontSize: 13, flexShrink: 0 }}>Détails ↻</button>
                          </div>
                        </div>
                      </div>
                      <div className="vy-face vy-dos" aria-hidden={!dos} style={{ ...carte({ padding: '22px 20px', display: 'flex', flexDirection: 'column', background: melange('#ffffff', peche, 0.45) }), pointerEvents: dos ? 'auto' : 'none' }}>
                        <h3 style={{ margin: 0, fontWeight: 400, fontSize: px(22) }}>{d.nom}</h3>
                        {d.depart && <p style={{ margin: '6px 0 0', color: corail, fontWeight: 600, fontSize: 13.5 }}>{d.depart}</p>}
                        {d.description && <p style={{ margin: '10px 0 0', fontSize: 14.5, lineHeight: 1.65, fontWeight: 300 }}>{d.description}</p>}
                        <ul style={{ listStyle: 'none', margin: '12px 0 0', padding: 0, display: 'grid', gap: 6, fontSize: 14, fontWeight: 300 }}>
                          {lignes(d.inclus, 6, 60).map((l, k) => <li key={k} style={{ display: 'flex', gap: 8 }}><span aria-hidden="true" style={{ color: corail }}>✦</span>{l}</li>)}
                        </ul>
                        <div style={{ marginTop: 'auto', display: 'grid', gap: 8 }}>
                          <button type="button" className="vy-bouton" tabIndex={dos ? 0 : -1} onClick={() => basculer(d.nom)} style={{ ...bouton(choisi), padding: '11px 16px', fontSize: px(15) }}>{choisi ? '✓ Dans mon voyage' : (c.boutonAjouter || 'Ajouter')}</button>
                          <button type="button" tabIndex={dos ? 0 : -1} onClick={() => setRetournee(-1)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: doux, fontFamily: TITRE, fontWeight: 300, fontSize: 14 }}>← Retour</button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ── DERNIÈRE MINUTE ── */}
      {voir.derniere && (
        <section data-ancre="derniere" style={{ background: fondHero, padding: secPad, position: 'relative', overflow: 'hidden' } as React.CSSProperties}>
          <div style={{ maxWidth: 1100, margin: '0 auto', position: 'relative', zIndex: 1 }}>
            {titreSection('Dernière minute', c.titreDerniere, c.texteDerniere)}
            {c.derniereFin && <div className="vy-rev" style={{ display: 'flex', justifyContent: 'center', marginBottom: mobile ? 26 : 38 }}><CompteARebours fin={c.derniereFin} couleur={corail} encre={encre} fond="#ffffff" /></div>}
            <div style={{ display: 'grid', gap: 14 }}>
              {derniere.map((d, i) => {
                const choisi = choisis.indexOf(d.nom) >= 0;
                return (
                  <div key={d.nom + i} className="vy-rev" style={{ ...carte({ display: 'flex', alignItems: 'center', gap: mobile ? 12 : 22, padding: mobile ? 10 : 14, flexWrap: mobile ? 'wrap' : 'nowrap' }) }}>
                    <div style={{ width: mobile ? 84 : 120, height: mobile ? 84 : 90, flexShrink: 0, background: `linear-gradient(135deg, ${melange(peche, corail, 0.55)}, ${melange(peche, bleu, 0.45)})`, overflow: 'hidden', position: 'relative' }}>
                      {d.photo && <img src={d.photo} alt="" loading="lazy" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />}
                    </div>
                    <div style={{ flex: 1, minWidth: 140 }}>
                      <p style={{ margin: 0, fontWeight: 400, fontSize: px(mobile ? 18 : 22) }}>{d.nom} <span style={{ color: doux, fontWeight: 300, fontSize: '0.75em' }}>· {[d.pays, d.duree].filter(Boolean).join(' · ')}</span></p>
                      {d.depart && <p style={{ margin: '3px 0 0', color: corail, fontWeight: 600, fontSize: 13.5 }}>{d.depart}</p>}
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      {d.prixAvant > d.prix && <s style={{ display: 'block', opacity: 0.55, fontSize: 14 }}>{argent(d.prixAvant, c.devise)}</s>}
                      <strong style={{ fontWeight: 600, fontSize: px(mobile ? 20 : 25), color: corail }}>{d.prix > 0 ? argent(d.prix, c.devise) : 'Sur demande'}</strong>
                    </div>
                    <button type="button" className="vy-bouton" onClick={() => basculer(d.nom)} aria-pressed={choisi} style={{ ...bouton(choisi), padding: '11px 18px', fontSize: px(15), width: mobile ? '100%' : undefined }}>{choisi ? '✓ Ajouté' : 'Ajouter'}</button>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ── TYPES DE VOYAGES ── */}
      {voir.types && (
        <section data-ancre="types" style={{ background: surface, padding: secPad }}>
          <div style={{ maxWidth: 1200, margin: '0 auto' }}>
            {titreSection('Voyages', c.titreTypes, c.texteTypes)}
            <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'repeat(auto-fit, minmax(300px, 1fr))', gap: mobile ? 18 : 26 }}>
              {types.map((t, i) => (
                <div key={i} className="vy-rev" style={{ ...carte({ padding: mobile ? '24px 20px' : '32px 28px', minWidth: 0, borderTop: `3px solid ${[corail, bleu, rose][i % 3]}` }) }}>
                  {t.emoji && <div aria-hidden="true" style={{ fontSize: 34, lineHeight: 1 }}>{t.emoji}</div>}
                  <h3 style={{ margin: '14px 0 0', fontWeight: 400, fontSize: px(22) }}>{t.titre}</h3>
                  {t.texte && <p style={{ margin: '8px 0 0', fontSize: 15.5, lineHeight: 1.7, color: doux, fontWeight: 300 }}>{t.texte}</p>}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── CONSEILLERS ── */}
      {voir.conseillers && (
        <section data-ancre="conseillers" style={{ background: melange(peche, '#ffffff', 0.35), padding: secPad }}>
          <div style={{ maxWidth: 1100, margin: '0 auto' }}>
            {titreSection('Conseillers', c.titreConseillers, c.texteConseillers)}
            <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'repeat(auto-fit, minmax(250px, 1fr))', gap: mobile ? 22 : 30 }}>
              {conseillers.map((g, i) => (
                <div key={g.nom + i} className="vy-rev" style={{ ...carte({ padding: mobile ? '24px 20px' : '32px 26px', textAlign: 'center', minWidth: 0 }) }}>
                  <div style={{ width: 112, height: 112, borderRadius: '50%', margin: '0 auto 16px', overflow: 'hidden', border: `2px dashed ${corail}`, padding: 4, display: 'flex' }}>
                    <div style={{ flex: 1, borderRadius: '50%', overflow: 'hidden', background: `linear-gradient(135deg, ${corail}, ${bleu})`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {g.photo
                        ? <img src={g.photo} alt="" loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                        : <span aria-hidden="true" style={{ fontWeight: 300, fontSize: 44, color: '#ffffff' }}>{g.nom.trim().charAt(0).toUpperCase()}</span>}
                    </div>
                  </div>
                  <h3 style={{ margin: 0, fontWeight: 400, fontSize: px(22) }}>{g.nom}</h3>
                  {g.role && <p style={{ margin: '6px 0 0', color: corail, fontWeight: 600, fontSize: 13, letterSpacing: 1.5, textTransform: 'uppercase' }}>{g.role}</p>}
                  {g.texte && <p style={{ margin: '12px 0 0', fontSize: 15, lineHeight: 1.65, color: doux, fontWeight: 300 }}>{g.texte}</p>}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── AVANT DE PARTIR ── */}
      {voir.preparer && (
        <section data-ancre="preparer" style={{ background: surface, padding: secPad }}>
          <div style={{ maxWidth: 1150, margin: '0 auto' }}>
            {titreSection('Préparer', c.titrePreparer, c.textePreparer)}
            <div style={{ display: 'grid', gridTemplateColumns: mobile || !c.texteDocuments.trim() || !listeAvant.length ? 'minmax(0, 1fr)' : 'minmax(0, 1.1fr) minmax(0, 0.9fr)', gap: mobile ? 22 : 34, alignItems: 'start' }}>
              {listeAvant.length > 0 && (
                <div className="vy-rev" style={{ ...carte({ padding: mobile ? '20px 16px' : '30px 32px' }) }}>
                  <p style={{ margin: '0 0 12px', fontWeight: 600, color: corail, fontSize: 14 }}>{nbCoches} / {listeAvant.length} prêt{nbCoches > 1 ? 's' : ''}</p>
                  <div style={{ height: 4, background: rgba(encre, 0.1), marginBottom: 10, overflow: 'hidden' }}><div style={{ height: '100%', width: `${(nbCoches / listeAvant.length) * 100}%`, background: bleu, transition: 'width .3s' }} /></div>
                  <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
                    {listeAvant.map((l, i) => (
                      <li key={i} style={{ borderBottom: i === listeAvant.length - 1 ? 'none' : `1px solid ${bord}` }}>
                        <label style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '12px 2px', cursor: 'pointer', fontSize: 16, fontWeight: 300, textDecoration: coches[i] ? 'line-through' : 'none', opacity: coches[i] ? 0.5 : 1 }}>
                          <input type="checkbox" className="vy-case" checked={!!coches[i]} onChange={() => setCoches(o => ({ ...o, [i]: !o[i] }))} />
                          <span>{l}</span>
                        </label>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {c.texteDocuments.trim() && (
                <div className="vy-rev" style={{ ...carte({ padding: mobile ? '22px 18px' : '32px 30px', borderLeft: `5px solid ${corail}` }) }}>
                  <h3 style={{ margin: 0, fontWeight: 400, fontSize: px(mobile ? 22 : 26), lineHeight: 1.2 }}>{c.titreDocuments}</h3>
                  <p style={{ margin: '14px 0 0', fontSize: 15.5, lineHeight: 1.75, color: doux, fontWeight: 300, whiteSpace: 'pre-line' }}>{c.texteDocuments}</p>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* ── AVIS ── */}
      {voir.avis && (
        <section data-ancre="avis" style={{ background: melange(peche, '#ffffff', 0.35), padding: secPad }}>
          <div style={{ maxWidth: 1250, margin: '0 auto' }}>
            {titreSection('Témoignages', c.titreAvis, c.texteAvis)}
            <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'repeat(auto-fit, minmax(300px, 1fr))', gap: mobile ? 18 : 26 }}>
              {avis.map((a, i) => (
                <figure key={i} className="vy-rev" style={{ ...carte({ margin: 0, padding: mobile ? '22px 20px' : '30px 28px', display: 'flex', flexDirection: 'column', minWidth: 0 }) }}>
                  {etoiles(a.note)}
                  <blockquote style={{ margin: '14px 0 18px', fontSize: px(mobile ? 16.5 : 18), lineHeight: 1.65, fontWeight: 300 }}>« {a.citation} »</blockquote>
                  <figcaption style={{ marginTop: 'auto', fontSize: 14.5 }}><strong style={{ fontWeight: 600, fontSize: 16 }}>{a.nom}</strong>{a.detail && <span style={{ color: doux }}> · {a.detail}</span>}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── FAQ ── */}
      {voir.faq && (
        <section data-ancre="faq" style={{ background: surface, padding: secPad }}>
          <div style={{ maxWidth: 880, margin: '0 auto' }}>
            {titreSection('FAQ', c.titreFaq, c.texteFaq)}
            <div className="vy-rev" style={{ ...carte({ padding: mobile ? '4px 18px' : '8px 34px' }) }}>
              {faq.map((f, i) => {
                const ouverte = faqOuverte === i;
                return (
                  <div key={i} style={{ borderBottom: i === faq.length - 1 ? 'none' : `1px solid ${bord}` }}>
                    <button type="button" className="vy-faq-q" aria-expanded={ouverte} aria-controls={`vy-faq-${i}`} onClick={() => setFaqOuverte(ouverte ? -1 : i)}>
                      <span>{f.question}</span><span className="vy-plus" aria-hidden="true" style={{ transform: ouverte ? 'rotate(45deg)' : 'none' }}>+</span>
                    </button>
                    {ouverte && f.reponse && <p id={`vy-faq-${i}`} className={fige ? undefined : 'vy-entre'} style={{ margin: '0 0 20px', fontSize: 15.5, lineHeight: 1.75, color: doux, fontWeight: 300 }}>{f.reponse}</p>}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ── CONTACT ET HORAIRES ── */}
      {voir.contact && (
        <section data-ancre="contact" style={{ background: fondHero, padding: secPad, position: 'relative', overflow: 'hidden' } as React.CSSProperties}>
          <div style={{ maxWidth: 1200, margin: '0 auto', position: 'relative', zIndex: 1 }}>
            {titreSection('Contact', c.titreContact, c.texteContact)}
            {choisis.length > 0 && (
              <div className="vy-rev" style={{ ...carte({ padding: '14px 18px', marginBottom: 22, display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }) }}>
                <strong style={{ fontWeight: 600 }}>{c.libelleVoyage} :</strong>
                {choisis.map(n => (
                  <span key={n} style={{ border: `1px solid ${corail}`, padding: '4px 6px 4px 12px', fontSize: 14, display: 'inline-flex', alignItems: 'center', gap: 6 }}>{n}
                    <button type="button" onClick={() => basculer(n)} aria-label={`Retirer ${n}`} style={{ background: 'none', border: 'none', cursor: 'pointer', color: corail, fontSize: 16, lineHeight: 1, padding: '0 4px' }}>✕</button>
                  </span>
                ))}
              </div>
            )}
            <div style={{ display: 'grid', gridTemplateColumns: mobile || (horaires.length === 0 && !adresse && !c.telephone) ? 'minmax(0, 1fr)' : 'minmax(0, 1.2fr) minmax(0, 0.8fr)', gap: mobile ? 26 : 40, alignItems: 'start' }}>
              <div className="vy-rev" style={{ ...carte({ padding: mobile ? '22px 18px' : '34px 36px' }) }}>
                <AddonContactVitrine
                  isMobile={mobile}
                  theme={{ ...themeAddon, taille: 'grand' }}
                  data={{
                    titre: '',
                    champs: champsContact,
                    boutonTexte: c.boutonContact,
                    messageSuccesTitre: c.succesTitre,
                    messageSuccesTexte: c.succesTexte,
                    messageSuccesEmoji: '✈️',
                    endpoint: '/api/vitrines-contact',
                    vendeurId: vendeurId || 0,
                    templateId: 'vitrine-voyage',
                    composerMessage: composerContact,
                  }}
                />
              </div>
              {(horaires.length > 0 || adresse || c.telephone) && (
                <div className="vy-rev" style={{ ...carte({ padding: mobile ? '22px 18px' : '30px 30px' }) }}>
                  {horaires.length > 0 && (
                    <>
                      <h3 style={{ margin: '0 0 12px', fontWeight: 400, fontSize: px(23) }}>Heures d’ouverture</h3>
                      <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 8, fontWeight: 300, fontSize: 15.5 }}>{horaires.map((h, i) => <li key={i} style={{ borderBottom: `1px solid ${bord}`, paddingBottom: 8 }}>{h}</li>)}</ul>
                    </>
                  )}
                  {adresse && <p style={{ margin: horaires.length ? '18px 0 0' : 0, fontWeight: 400, lineHeight: 1.6 }}>📍 {adresse}</p>}
                  {c.telephone && <p style={{ margin: '8px 0 0', fontWeight: 400 }}>📞 <a href={lienTel(c.telephone)}>{c.telephone}</a></p>}
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* ── RÉSERVATION ET ABONNEMENT (add-ons) ── */}
      <AddonsReservationVitrine siteId={siteId} reservationActive={reservationActive} abonnementActif={abonnementActif}
        idReservation="vy-reserver" idAbonnement="vy-abonnements" theme={themeAddon} />

      {/* ── PUB SPONSOR (add-on) ── */}
      {pubActive && !!vendeurId && (
        <div style={{ background: surface, padding: '10px 16px 34px' }}>
          <div style={{ maxWidth: 1100, margin: '0 auto', ...carte({ padding: 16 }) }}>
            <AddonPubSponsor theme={themeAddon} data={{ siteId: vendeurId, gestionnaireId: vendeurId, pubActive, categorieSite: 'general', titreLabel: 'Nos partenaires' }} />
          </div>
        </div>
      )}

      {/* ── PIED DE PAGE ── */}
      <footer style={{ background: encre, color: '#ffffff', padding: mobile ? '48px 16px 96px' : '64px 40px 90px' }}>
        <div style={{ maxWidth: 1300, margin: '0 auto' }}>
          {!!vendeurId && (
            <div style={{ maxWidth: 900, margin: '0 0 36px' }}>
              <BoutiqueInfolettre gestionnaireId={vendeurId} couleur={corail}
                theme={{ titre: '#ffffff', doux: 'rgba(255,255,255,.78)', bord: 'rgba(255,255,255,.4)', champFond: '#ffffff', champBord: 'rgba(255,255,255,.6)', champTexte: '#111111', boutonTexte: texteSur(corail) }} />
            </div>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'minmax(0, 1.2fr) minmax(0, 1fr) minmax(0, 1fr)', gap: mobile ? 26 : 40, alignItems: 'start' }}>
            <div>
              <p style={{ margin: 0, fontWeight: 300, fontSize: px(mobile ? 24 : 30), lineHeight: 1.1, display: 'flex', alignItems: 'center', gap: 10 }}><Etincelle taille={20} couleur={corail} />{c.nom}</p>
              <div style={{ marginTop: 14, fontSize: 15, lineHeight: 1.7, color: 'rgba(255,255,255,.82)', fontWeight: 300 }}>
                {adresse && <p style={{ margin: 0 }}>{adresse}</p>}
                {c.telephone && <p style={{ margin: 0 }}><a href={lienTel(c.telephone)} className="vy-lien">{c.telephone}</a></p>}
                {c.courriel && <p style={{ margin: 0, overflowWrap: 'anywhere' }}><a href={`mailto:${c.courriel}`} className="vy-lien">{c.courriel}</a></p>}
              </div>
            </div>
            {liens.length > 0 && (
              <div>
                <p style={{ margin: '0 0 10px', fontWeight: 600, fontSize: 13, letterSpacing: 2, textTransform: 'uppercase', color: corail }}>Nous suivre</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 15.5, fontWeight: 300 }}>
                  {liens.map((l, i) => <a key={i} href={l.url} target="_blank" rel="noopener noreferrer" className="vy-lien" style={{ textDecoration: 'none', color: '#ffffff' }}>{l.nom} ↗</a>)}
                </div>
              </div>
            )}
            <div style={{ fontSize: 14, lineHeight: 1.6, color: 'rgba(255,255,255,.78)', fontWeight: 300 }}>
              <p style={{ margin: 0 }}>© {new Date().getFullYear()} {c.nom}{c.piedDePage ? ` — ${c.piedDePage}` : ''}</p>
              {!cacherBadge && <p style={{ margin: '6px 0 0', fontSize: 12.5, opacity: 0.8 }}>Propulsé par <strong>e-Vend Studio</strong></p>}
            </div>
          </div>
        </div>
      </footer>

      {/* ── TIROIR « MON VOYAGE » ── */}
      {tiroir && (
        <div style={{ position: isPreview ? 'absolute' : 'fixed', inset: 0, zIndex: 80 }}>
          <div onClick={() => setTiroir(false)} aria-hidden="true" style={{ position: 'absolute', inset: 0, background: 'rgba(23,23,28,.5)' }} />
          <aside role="dialog" aria-label={c.libelleVoyage} className={fige ? undefined : 'vy-tiroir'} style={{ position: 'absolute', top: 0, right: 0, bottom: 0, width: mobile ? '92%' : 420, maxWidth: '100%', background: surface, color: encre, padding: '22px 20px', display: 'flex', flexDirection: 'column', boxShadow: '-20px 0 50px rgba(0,0,0,.3)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h3 style={{ margin: 0, fontWeight: 300, fontSize: px(28) }}>{c.libelleVoyage}</h3>
              <button type="button" onClick={() => setTiroir(false)} aria-label="Fermer" style={{ background: 'none', border: `1px solid ${encre}`, width: 38, height: 38, cursor: 'pointer', fontSize: 18, color: encre }}>✕</button>
            </div>
            {choisis.length === 0
              ? <p style={{ fontWeight: 300, lineHeight: 1.7, color: doux }}>Votre liste est vide. Touchez le cœur d’une destination pour l’ajouter.</p>
              : <ul style={{ listStyle: 'none', margin: 0, padding: 0, overflowY: 'auto', flex: 1 }}>
                {choisis.map(n => {
                  const d = destinations.find(x => x.nom === n);
                  return (
                    <li key={n} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 0', borderBottom: `1px solid ${bord}` }}>
                      <div style={{ width: 56, height: 56, background: `linear-gradient(135deg, ${corail}, ${bleu})`, flexShrink: 0, position: 'relative', overflow: 'hidden' }}>
                        {d && d.photo && <img src={d.photo} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}><p style={{ margin: 0, fontWeight: 400 }}>{n}</p>{d && d.pays && <p style={{ margin: 0, fontSize: 13, color: doux, fontWeight: 300 }}>{d.pays}</p>}</div>
                      <button type="button" onClick={() => basculer(n)} aria-label={`Retirer ${n}`} style={{ background: 'none', border: 'none', cursor: 'pointer', color: corail, fontSize: 18 }}>✕</button>
                    </li>
                  );
                })}
              </ul>}
            <button type="button" className="vy-bouton" disabled={choisis.length === 0} onClick={envoyerListe} style={{ ...bouton(), marginTop: 16, width: '100%', opacity: choisis.length === 0 ? 0.45 : 1, cursor: choisis.length === 0 ? 'not-allowed' : 'pointer' }}>Envoyer ma liste</button>
            <p style={{ margin: '10px 0 0', fontSize: 12.5, color: doux, fontWeight: 300, textAlign: 'center' }}>Aucun paiement : votre conseiller vous répond avec une soumission.</p>
          </aside>
        </div>
      )}

      {/* ── WHATSAPP (bouton flottant) ET BOUTON « EFFETS » ── */}
      <div style={{ position: isPreview ? 'sticky' : 'fixed', bottom: 0, left: 0, right: 0, height: 0, zIndex: 70 }}>
        {c.fxBoutonCalme && (
          <button type="button" onClick={changerCalme} aria-pressed={calme} aria-label={calme ? 'Effets visuels désactivés. Toucher pour les réactiver.' : 'Effets visuels activés. Toucher pour les désactiver.'}
            style={{ position: 'absolute', left: 12, bottom: 12, background: '#ffffff', color: encre, border: `1px solid ${encre}`, padding: '8px 15px', cursor: 'pointer', fontFamily: TITRE, fontWeight: 400, fontSize: 13, whiteSpace: 'nowrap' }}>
            ✦ Effets : <span style={{ color: corail, fontWeight: 600 }}>{calme ? 'calmes' : 'actifs'}</span>
          </button>
        )}
        {lienWhatsapp && (
          <a href={lienWhatsapp} target="_blank" rel="noopener noreferrer" aria-label="Écrire sur WhatsApp"
            style={{ position: 'absolute', right: 14, bottom: 14, width: 58, height: 58, borderRadius: '50%', background: '#25d366', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 22px rgba(0,0,0,.35)' }}>
            <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true"><path fill="currentColor" d="M16 3C9.4 3 4 8.3 4 14.9c0 2.3.7 4.5 1.9 6.4L4 29l7.9-1.8c1.8 1 3.9 1.5 6.1 1.5 6.6 0 12-5.3 12-11.9S22.6 3 16 3zm0 21.8c-1.9 0-3.8-.5-5.4-1.5l-.4-.2-4.1.9.9-4-.3-.4a9.8 9.8 0 0 1-1.5-5.2C5.2 9.6 10 5 16 5s10.8 4.6 10.8 9.9S22 24.8 16 24.8zm5.4-7.3c-.3-.1-1.8-.9-2.1-1-.3-.1-.5-.1-.7.1-.2.3-.8 1-1 1.2-.2.2-.4.2-.7.1-.3-.1-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6.1-.1.3-.4.4-.5.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5-.1-.1-.7-1.6-.9-2.2-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.3-.7.3-1.3.2-1.4-.1-.1-.3-.2-.6-.3z" /></svg>
          </a>
        )}
      </div>
    </div>
  );
}