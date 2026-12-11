// CHEMIN : src/templates/TemplateSerrurier.tsx
// e-Vend Studio — Template « Serrurier 24/7 » (vitrine-serrurier) — style « Coffre-fort » (acier brossé, laiton, rouge urgence)
// Pour un serrurier, un service de dépannage de serrures, de portes, de coffres-forts et de clés d'auto.
// Effets : serrure interactive (on glisse la clé : les goupilles s'alignent, le pêne se retire), grande clé qui tourne
// au défilement (ordinateur seulement), pastille « disponible » qui pulse, chiffres animés, vérificateur de ville,
// choix de la situation (barré dehors, clé cassée…) qui préremplit la demande.
// Allégé pour le téléphone : aucun écouteur de défilement, aucune image de fond animée, aucun flou ; un bouton coupe les effets.
// Aucun prix, délai, licence, assurance, garantie ni donnée légale n'est écrit dans le template : tout est rédigé par le gestionnaire.
// Le contenu est enregistré dans config.serrurier du site.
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

export type PoliceSr = 'oswald' | 'dmserif' | 'poppins';
export type SectionSr = 'serrure' | 'situations' | 'services' | 'etapes' | 'zones' | 'chiffres' | 'avis' | 'faq' | 'contact';

export interface SectionConfig { id: SectionSr; actif: boolean; ordre: number; label: string; }
export interface SituationSr { emoji: string; nom: string; texte: string; service: string; }
export interface ServiceSr { emoji: string; titre: string; texte: string; etiquette: string; photo: string; }
export interface EtapeSr { titre: string; texte: string; }
export interface ChiffreSr { valeur: string; nom: string; }
export interface AvisSr { citation: string; nom: string; detail: string; note: number; }
export interface FaqSr { question: string; reponse: string; }
export interface LienSr { nom: string; url: string; }

export interface ConfigSerrurier {
  nom: string;
  surtitre: string;
  titre: string;
  texte: string;
  boutonPrincipal: string;
  boutonSecondaire: string;
  photoAccueil: string;
  dispo: string;
  rapide: string;
  bandeau: string;

  titreSerrure: string;
  texteSerrure: string;
  indiceSerrure: string;
  texteOuvert: string;
  boutonOuvert: string;
  boutonRecommencer: string;
  nbGoupilles: number;

  titreSituations: string;
  texteSituations: string;
  boutonSituation: string;
  situations: SituationSr[];

  titreServices: string;
  texteServices: string;
  services: ServiceSr[];

  titreEtapes: string;
  texteEtapes: string;
  etapes: EtapeSr[];

  titreZones: string;
  texteZones: string;
  zones: string[];
  libelleVille: string;
  boutonVerifier: string;
  texteOui: string;
  texteNon: string;

  titreChiffres: string;
  chiffres: ChiffreSr[];

  titreAvis: string;
  texteAvis: string;
  avis: AvisSr[];

  titreFaq: string;
  texteFaq: string;
  faq: FaqSr[];

  titreContact: string;
  texteContact: string;
  boutonContact: string;
  succesTitre: string;
  succesTexte: string;
  types: string[];
  urgences: string[];
  horaires: string;

  whatsapp: string;
  messageWhatsapp: string;
  adresse: string;
  telephone: string;
  courriel: string;
  liens: LienSr[];
  mention: string;

  // Effets (tout est réglable)
  animations: boolean;
  fxCle: boolean;
  fxApparition: boolean;
  fxCompteur: boolean;
  fxPulse: boolean;
  fxBandeau: boolean;
  fxBoutonCalme: boolean;
  fxCalmeDefaut: boolean;
  barreAppel: boolean;

  police: PoliceSr;
  couleurFond: string;
  couleurFondAlt: string;
  couleurAccent: string;
  couleurUrgence: string;
  couleurTexte: string;

  sections: SectionConfig[];
  piedDePage: string;
  navAccueil: string;
  nomsMenu: Record<SectionSr, string>;
  libelleSuivre: string;
  libelleHoraires: string;
  libelleAppeler: string;
  libelleEffets: string;
}

export const POLICES_SR: Record<PoliceSr, { nom: string; famille: string; lien: string; echelle: number; poids: number }> = {
  oswald: { nom: 'Oswald (industrielle)', famille: "'Oswald', 'Arial Narrow', 'Segoe UI', sans-serif", lien: 'Oswald:wght@500;600;700', echelle: 1.1, poids: 600 },
  dmserif: { nom: 'DM Serif Display (classique)', famille: "'DM Serif Display', 'Georgia', serif", lien: 'DM+Serif+Display', echelle: 1.0, poids: 400 },
  poppins: { nom: 'Poppins (moderne)', famille: "'Poppins', 'Segoe UI', system-ui, sans-serif", lien: 'Poppins:wght@600;700', echelle: 0.92, poids: 700 },
};

export const SECTIONS_SR: [SectionSr, string][] = [
  ['serrure', 'Serrure interactive'], ['situations', 'Votre situation'], ['services', 'Services'], ['etapes', 'Étapes'],
  ['zones', 'Zones desservies'], ['chiffres', 'Chiffres'], ['avis', 'Témoignages'], ['faq', 'Questions fréquentes'], ['contact', 'Contact et horaires'],
];

export const PALETTES_SR: { nom: string; fond: string; alt: string; accent: string; urgence: string; texte: string }[] = [
  { nom: 'Laiton et charbon', fond: '#0f1114', alt: '#171b20', accent: '#e2a93b', urgence: '#e5412d', texte: '#f3f1ea' },
  { nom: 'Rouge urgence', fond: '#120d0d', alt: '#1c1313', accent: '#e5412d', urgence: '#ffb020', texte: '#f6efef' },
  { nom: 'Bleu acier', fond: '#0c1219', alt: '#141d28', accent: '#4aa8e8', urgence: '#ff5a3c', texte: '#eef3f8' },
  { nom: 'Vert sécurité', fond: '#0d1411', alt: '#141e19', accent: '#3fcf8e', urgence: '#ffb020', texte: '#eef6f1' },
  { nom: 'Papier clair', fond: '#f4f2ec', alt: '#e9e5db', accent: '#b4730f', urgence: '#c8321f', texte: '#14161a' },
];

export const CONFIG_SERRURIER_DEFAUT: ConfigSerrurier = {
  nom: 'Serrurerie Verrou',
  surtitre: 'Serrurier de dépannage',
  titre: 'Barré dehors ? On ouvre.',
  texte: 'Dépannage de serrures, clés cassées, changement de cylindres et sécurité de votre porte. Appelez, on vous répond.',
  boutonPrincipal: 'Appeler maintenant',
  boutonSecondaire: 'Voir les services',
  photoAccueil: '',
  dispo: 'Disponible 24/7',
  rapide: '',
  bandeau: 'Porte barrée\nClé cassée\nChangement de serrure\nCoffre-fort\nClé d’auto\nSécurité',

  titreSerrure: 'Une serrure, une clé, une seconde',
  texteSerrure: 'Faites glisser la clé : les goupilles s’alignent une à une, puis le pêne se retire.',
  indiceSerrure: 'Glissez la clé →',
  texteOuvert: 'Ouvert ! Voilà ce que ça fait quand c’est fait par un pro.',
  boutonOuvert: 'Appeler maintenant',
  boutonRecommencer: 'Recommencer',
  nbGoupilles: 5,

  titreSituations: 'Que se passe-t-il ?',
  texteSituations: 'Choisissez votre situation : on la mettra dans votre demande.',
  boutonSituation: 'Demander ce service',
  situations: [
    { emoji: '🚪', nom: 'Barré dehors', texte: 'Vous ne pouvez plus entrer chez vous ou dans votre local ? Appelez-nous.', service: 'Ouverture de porte' },
    { emoji: '🗝️', nom: 'Clé cassée dans la serrure', texte: 'Un morceau de clé est coincé dans le cylindre.', service: 'Extraction de clé cassée' },
    { emoji: '🔄', nom: 'Changer mes serrures', texte: 'Nouveau locataire, clés perdues ou simple mise à niveau.', service: 'Changement de serrures' },
    { emoji: '🛡️', nom: 'Sécuriser ma porte', texte: 'Après une effraction ou pour être plus tranquille.', service: 'Sécurisation de porte' },
    { emoji: '🚗', nom: 'Clé d’auto perdue', texte: 'Clé de voiture perdue, brisée ou à dupliquer.', service: 'Clé d’auto' },
  ],

  titreServices: 'Nos services',
  texteServices: 'Services d’exemple : remplacez-les par les vôtres.',
  services: [
    { emoji: '🏠', titre: 'Résidentiel', texte: 'Ouverture de porte, changement de serrures et clés pour la maison.', etiquette: '', photo: pex(4170142, 700) },
    { emoji: '🏢', titre: 'Commercial', texte: 'Serrures de commerce, de bureau et de local.', etiquette: '', photo: pex(20797620, 700) },
    { emoji: '🚗', titre: 'Automobile', texte: 'Clés d’auto, télécommandes et dépannage.', etiquette: '', photo: pex(39901070, 700) },
    { emoji: '🔐', titre: 'Coffres-forts et sécurité', texte: 'Ouverture, installation et entretien de coffres et de systèmes de sécurité.', etiquette: '', photo: pex(18783949, 700) },
  ],

  titreEtapes: 'Comment ça se passe',
  texteEtapes: '',
  etapes: [
    { titre: 'Vous appelez', texte: 'On écoute votre situation et on vous dit ce qu’on fait.' },
    { titre: 'On se déplace', texte: 'On se rend chez vous, à l’adresse indiquée.' },
    { titre: 'On ouvre ou on répare', texte: 'On règle le problème sans abîmer ce qui peut être sauvé.' },
    { titre: 'Vous êtes de nouveau chez vous', texte: 'On vous explique ce qui a été fait.' },
  ],

  titreZones: 'Zones desservies',
  texteZones: 'Tapez votre ville pour vérifier si on se rend chez vous.',
  zones: ['Votre ville', 'Ville voisine'],
  libelleVille: 'Votre ville',
  boutonVerifier: 'Vérifier',
  texteOui: '✓ Oui, on dessert {ville}.',
  texteNon: 'Appelez-nous pour confirmer si on dessert {ville}.',

  titreChiffres: 'En quelques chiffres',
  chiffres: [
    { valeur: '24/7', nom: 'Disponibilité (exemple)' },
    { valeur: '5000', nom: 'Portes ouvertes (exemple)' },
    { valeur: '15', nom: 'Années d’expérience (exemple)' },
  ],

  titreAvis: 'Ils nous ont appelés',
  texteAvis: 'Témoignages d’exemple : remplacez-les par les vrais.',
  avis: [
    { citation: 'Rapide, poli et efficace. Merci d’être venu tard le soir.', nom: 'Marc', detail: 'Porte d’entrée', note: 5 },
    { citation: 'Il m’a expliqué ce qu’il faisait. Très clair.', nom: 'Sophie', detail: 'Changement de serrure', note: 5 },
  ],

  titreFaq: 'Questions fréquentes',
  texteFaq: '',
  faq: [
    { question: 'Que dois-je préparer avant votre arrivée ?', reponse: 'Votre adresse exacte et une preuve que vous habitez ou travaillez là.' },
    { question: 'Acceptez-vous les urgences la nuit ?', reponse: 'Écrivez ici votre réponse selon vos heures de service.' },
  ],

  titreContact: 'Une urgence ? Écrivez ou appelez',
  texteContact: 'Pour une urgence, le téléphone est le plus rapide. Sinon, laissez-nous votre demande.',
  boutonContact: 'Envoyer la demande',
  succesTitre: 'Demande reçue',
  succesTexte: 'Merci ! On vous répond dès que possible.',
  types: ['Ouverture de porte', 'Changement de serrures', 'Clé cassée', 'Clé d’auto', 'Coffre-fort', 'Autre'],
  urgences: ['Maintenant (urgent)', 'Aujourd’hui', 'Cette semaine'],
  horaires: '',

  whatsapp: '',
  messageWhatsapp: 'Bonjour, j’ai besoin d’un serrurier.',
  adresse: '',
  telephone: '',
  courriel: '',
  liens: [],
  mention: '',

  animations: true,
  fxCle: true,
  fxApparition: true,
  fxCompteur: true,
  fxPulse: true,
  fxBandeau: true,
  fxBoutonCalme: true,
  fxCalmeDefaut: false,
  barreAppel: true,

  police: 'oswald',
  couleurFond: '#0f1114',
  couleurFondAlt: '#171b20',
  couleurAccent: '#e2a93b',
  couleurUrgence: '#e5412d',
  couleurTexte: '#f3f1ea',

  sections: SECTIONS_SR.map(([id, label], i) => ({ id, actif: true, ordre: i + 1, label })),
  piedDePage: '',
  navAccueil: 'Accueil',
  nomsMenu: { serrure: 'La serrure', situations: 'Votre situation', services: 'Services', etapes: 'Étapes', zones: 'Zones', chiffres: 'Chiffres', avis: 'Avis', faq: 'Questions', contact: 'Contact' },
  libelleSuivre: 'Suivez-nous',
  libelleHoraires: 'Heures de service',
  libelleAppeler: 'Appeler',
  libelleEffets: 'Effets',
};

// ─── CONFIG COMPLÉTÉE ET BORNÉE ────────────────────────────────────

const COULEURS: (keyof ConfigSerrurier)[] = ['couleurFond', 'couleurFondAlt', 'couleurAccent', 'couleurUrgence', 'couleurTexte'];
const estCouleur = (v: any) => typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v);
const texte = (v: any, d: string) => (typeof v === 'string' ? v : d);
const liste = (v: any): any[] => (Array.isArray(v) ? v.filter(x => x && typeof x === 'object') : []);
const vrai = (v: any, d: boolean) => (typeof v === 'boolean' ? v : d);
const listeTextes = (v: any, max: number, long: number) => (Array.isArray(v) ? v : []).filter((x: any) => typeof x === 'string' && x.trim()).slice(0, max).map((x: string) => x.slice(0, long));

export function completerSerrurier(c: any): ConfigSerrurier {
  const d = CONFIG_SERRURIER_DEFAUT;
  const r = completer(d, c) as any;
  const s: any = { ...r };
  const brut: any = c && typeof c === 'object' ? c.sections : undefined;
  const vus: string[] = [];
  const gardees = (Array.isArray(brut) ? brut : []).filter((x: any) => x && typeof x === 'object' && SECTIONS_SR.some(k => k[0] === x.id) && vus.indexOf(x.id) < 0 && vus.push(x.id) > 0);
  const ordreMax = Math.max(0, ...gardees.map((x: any) => Number(x.ordre) || 0));
  const triees = [
    ...gardees.map((x: any) => ({ id: x.id as SectionSr, actif: x.actif !== false, ordre: Number(x.ordre) || 0, label: SECTIONS_SR.filter(k => k[0] === x.id)[0][1] })),
    ...SECTIONS_SR.filter(k => vus.indexOf(k[0]) < 0).map(([id, label], i) => ({ id, actif: true, ordre: ordreMax + i + 1, label })),
  ].sort((a, b) => a.ordre - b.ordre);
  s.sections = triees.map((x, i) => ({ ...x, ordre: i + 1 }));
  (['navAccueil', 'libelleSuivre', 'libelleHoraires', 'libelleAppeler', 'libelleEffets'] as (keyof ConfigSerrurier)[]).forEach(k => { s[k] = texte(r[k], d[k] as string).slice(0, 40); });
  const nm: any = r.nomsMenu && typeof r.nomsMenu === 'object' ? r.nomsMenu : {};
  s.nomsMenu = {};
  SECTIONS_SR.forEach(([id]) => { s.nomsMenu[id] = texte(nm[id], d.nomsMenu[id]).slice(0, 30) || d.nomsMenu[id]; });
  COULEURS.forEach(k => { if (!estCouleur(r[k])) s[k] = (d as any)[k]; });
  if (!(r.police in POLICES_SR)) s.police = d.police;
  (['animations', 'fxCle', 'fxApparition', 'fxCompteur', 'fxPulse', 'fxBandeau', 'fxBoutonCalme', 'fxCalmeDefaut', 'barreAppel'] as (keyof ConfigSerrurier)[])
    .forEach(k => { s[k] = vrai(r[k], (d as any)[k]); });
  s.nbGoupilles = Math.max(4, Math.min(7, Math.round(typeof r.nbGoupilles === 'number' && isFinite(r.nbGoupilles) ? r.nbGoupilles : 5)));
  s.bandeau = texte(r.bandeau, d.bandeau).slice(0, 400);
  s.dispo = texte(r.dispo, d.dispo).slice(0, 40);
  s.rapide = texte(r.rapide, '').slice(0, 60);
  s.horaires = texte(r.horaires, '').slice(0, 400);
  s.mention = texte(r.mention, '').slice(0, 200);
  s.whatsapp = texte(r.whatsapp, '').slice(0, 200);
  s.messageWhatsapp = texte(r.messageWhatsapp, d.messageWhatsapp).slice(0, 200);
  s.situations = liste(r.situations).slice(0, 8).map(x => ({ emoji: texte(x.emoji, '').slice(0, 8), nom: texte(x.nom, '').slice(0, 50), texte: texte(x.texte, '').slice(0, 240), service: texte(x.service, '').slice(0, 60) }));
  s.services = liste(r.services).slice(0, 9).map(x => ({ emoji: texte(x.emoji, '').slice(0, 8), titre: texte(x.titre, '').slice(0, 60), texte: texte(x.texte, '').slice(0, 200), etiquette: texte(x.etiquette, '').slice(0, 24), photo: texte(x.photo, '') }));
  s.etapes = liste(r.etapes).slice(0, 6).map(x => ({ titre: texte(x.titre, '').slice(0, 50), texte: texte(x.texte, '').slice(0, 180) }));
  s.zones = listeTextes(r.zones, 40, 40);
  s.chiffres = liste(r.chiffres).slice(0, 4).map(x => ({ valeur: texte(x.valeur, '').slice(0, 14), nom: texte(x.nom, '').slice(0, 40) }));
  s.avis = liste(r.avis).slice(0, 9).map(x => ({ citation: texte(x.citation, ''), nom: texte(x.nom, ''), detail: texte(x.detail, ''), note: Math.max(1, Math.min(5, Math.round(typeof x.note === 'number' && isFinite(x.note) ? x.note : 5))) }));
  s.faq = liste(r.faq).slice(0, 12).map(x => ({ question: texte(x.question, ''), reponse: texte(x.reponse, '') }));
  s.liens = liste(r.liens).slice(0, 8).map(x => ({ nom: texte(x.nom, ''), url: texte(x.url, '') }));
  s.types = listeTextes(r.types, 8, 50);
  s.urgences = listeTextes(r.urgences, 5, 40);
  return s as ConfigSerrurier;
}

// config.serrurier du site
export function lireConfigSerrurier(config: any) {
  return config && typeof config === 'object' ? config.serrurier : undefined;
}

// ─── OUTILS ────────────────────────────────────────────────────────

const CORPS = "'Poppins', 'Segoe UI', system-ui, -apple-system, Roboto, Helvetica, Arial, sans-serif";
const lienTel = (t: string) => `tel:${t.replace(/[^\d+]/g, '')}`;
const rgba = (hex: string, a: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
};
const lignes = (s: string, max: number, long = 90) => s.split('\n').map(x => x.trim()).filter(Boolean).slice(0, max).map(x => x.slice(0, long));
const sansAccent = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
const borne = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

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
      const debut = performance.now(); const duree = 1400;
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

// Grande clé (dessin) : anneau, tige, dents
function Cle({ couleur, trou, largeur }: { couleur: string; trou: string; largeur: number }) {
  return (
    <svg viewBox="0 0 220 360" width={largeur} aria-hidden="true" focusable="false" style={{ display: 'block', maxWidth: '100%', height: 'auto' }}>
      <defs>
        <linearGradient id="sr-cle-g" x1="0" x2="1">
          <stop offset="0" stopColor={couleur} stopOpacity="0.55" />
          <stop offset="0.5" stopColor={couleur} />
          <stop offset="1" stopColor={couleur} stopOpacity="0.6" />
        </linearGradient>
      </defs>
      <circle cx="110" cy="84" r="70" fill="url(#sr-cle-g)" />
      <circle cx="110" cy="84" r="28" fill={trou} />
      <rect x="96" y="150" width="28" height="190" rx="8" fill="url(#sr-cle-g)" />
      <path d="M124 262 h42 v18 h-42 z M124 296 h30 v18 h-30 z M124 328 h46 v16 h-46 z" fill="url(#sr-cle-g)" />
    </svg>
  );
}

// Serrure interactive : p va de 0 (clé dehors) à 1 (ouvert)
const DELTAS = [20, 12, 26, 16, 22, 10, 18];
function Serrure({ n, p, couleur, urgence, fond, texte: txt, ouvert }: { n: number; p: number; couleur: string; urgence: string; fond: string; texte: string; ouvert: boolean }) {
  const xs = Array.from({ length: n }).map((_, i) => 165 + i * (200 / (n - 1)));
  const pk = Math.min(1, p / 0.92);
  const tip = 40 + 355 * pk;
  const acier = rgba(txt, 0.14);
  const bord = rgba(txt, 0.4);
  return (
    <svg viewBox="0 0 470 240" width="100%" role="img" aria-label={ouvert ? 'Serrure ouverte' : 'Serrure fermée'} style={{ display: 'block', maxWidth: 640, margin: '0 auto' }}>
      {/* pêne (se retire à l'ouverture) */}
      <rect x="400" y="112" width="58" height="30" rx="6" fill={couleur} style={{ transition: 'transform .7s cubic-bezier(.5,0,.2,1)', transform: ouvert ? 'translateX(-52px)' : 'none' }} />
      {/* boîtier */}
      <rect x="120" y="20" width="290" height="200" rx="22" fill={acier} stroke={bord} strokeWidth="2" />
      <rect x="120" y="138" width="290" height="40" fill={rgba(txt, 0.08)} />
      <text x="140" y="38" fontSize="11" fontFamily={CORPS} fill={txt} opacity="0.55">{ouvert ? '🔓' : '🔒'}</text>
      {/* ligne de cisaillement */}
      <line x1="126" x2="404" y1="110" y2="110" stroke={ouvert ? couleur : urgence} strokeWidth="2" strokeDasharray="6 5" opacity="0.9" />
      {/* goupilles */}
      {xs.map((x, i) => {
        const d = DELTAS[i % DELTAS.length];
        const debut = (x - 8 - 40) / 355;
        const t = borne((pk - debut) / 0.07, 0, 1);
        const haut = t * d;
        const bon = t >= 1;
        const split = 110 + d;
        return (
          <g key={i} style={{ transform: `translateY(${-haut}px)` }}>
            <polyline points={`${x},${24 + haut} ${x - 6},${29 + haut * 0.8} ${x + 6},${34 + haut * 0.6} ${x - 6},${39 + haut * 0.4} ${x + 6},${43 + haut * 0.2} ${x},46`} fill="none" stroke={bord} strokeWidth="2" />
            <rect x={x - 9} y={46} width="18" height={split - 46} rx="3" fill={bon ? couleur : rgba(txt, 0.5)} />
            <rect x={x - 9} y={split} width="18" height={150 - split} rx="3" fill={bon ? couleur : rgba(txt, 0.3)} stroke={fond} strokeWidth="1" />
          </g>
        );
      })}
      {/* clé : lame qui entre par la gauche, anneau à l'extérieur */}
      <g style={{ transform: `translateX(${tip - 395}px)` }}>
        <rect x="120" y="150" width="275" height="24" fill={couleur} />
        {xs.map((x, i) => <rect key={i} x={x - 8} y={150 - DELTAS[i % DELTAS.length]} width="16" height={DELTAS[i % DELTAS.length]} fill={couleur} />)}
        <path d="M395 150 l0 24 l22 -12 z" fill={couleur} />
        <circle cx="66" cy="162" r="46" fill="none" stroke={couleur} strokeWidth="14" />
        <rect x="108" y="154" width="18" height="16" fill={couleur} />
      </g>
    </svg>
  );
}

// ─── COMPOSANT ─────────────────────────────────────────────────────

interface Props extends PropsReservationVitrine {
  config?: Partial<ConfigSerrurier>;
  vendeurId?: number;
  pubActive?: boolean;
  isPreview?: boolean;
}

export default function TemplateSerrurier({ config: partiel, vendeurId, pubActive, isPreview, siteId, reservationActive, abonnementActif }: Props) {
  const c = completerSerrurier(partiel);
  const { racine, largeur } = useLargeur();
  const mobile = largeur < 760;
  const navCompact = largeur < 1000;
  const cacherBadge = useCacherBadge(vendeurId);
  const [menuOuvert, setMenuOuvert] = useState(false);

  const police = POLICES_SR[c.police];
  const TITRE = police.famille;
  const px = (n: number) => Math.round(n * police.echelle);
  const fond = c.couleurFond; const alt = c.couleurFondAlt; const accent = c.couleurAccent; const urgence = c.couleurUrgence; const txt = c.couleurTexte;
  const surAccent = texteSur(accent);
  const surUrgence = texteSur(urgence);
  const doux = rgba(txt, 0.72);
  const bord = rgba(txt, 0.16);
  const carteFond = rgba(txt, 0.06);
  const titreStyle: React.CSSProperties = { fontFamily: TITRE, fontWeight: police.poids };

  // ── Effets : calmes sur demande, sur appareil qui le demande, ou allégés sur téléphone ──
  const [choixCalme, setChoixCalme] = useState<boolean | null>(null);
  useEffect(() => {
    if (isPreview) return;
    try {
      const v = window.localStorage.getItem('sr-calme');
      if (v === '1') setChoixCalme(true); else if (v === '0') setChoixCalme(false);
    } catch (e) { /* stockage indisponible */ }
  }, [isPreview]);
  const calme = choixCalme === null ? c.fxCalmeDefaut : choixCalme;
  const changerCalme = () => {
    const suite = !calme; setChoixCalme(suite);
    if (!isPreview) { try { window.localStorage.setItem('sr-calme', suite ? '1' : '0'); } catch (e) { /* ignoré */ } }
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
  const avecRev = c.fxApparition && !fige;
  const avecCle = c.fxCle && !fige && !mobile; // aucun écouteur de défilement sur téléphone

  // ── Apparition au défilement ──
  const obs = useRef<IntersectionObserver | null>(null);
  useEffect(() => {
    const el = racine.current;
    if (!el) return;
    const nouveaux: HTMLElement[] = Array.prototype.slice.call(el.querySelectorAll('.sr-rev:not([data-obs])'));
    const direct = !avecRev || typeof IntersectionObserver === 'undefined';
    if (!direct && !obs.current) {
      obs.current = new IntersectionObserver(entrees => {
        entrees.forEach(e => { if (e.isIntersecting) { (e.target as HTMLElement).classList.add('sr-vu'); if (obs.current) obs.current.unobserve(e.target); } });
      }, { threshold: 0.1 });
    }
    nouveaux.forEach(n => {
      n.setAttribute('data-obs', '1');
      const parent = n.parentElement;
      const rang = parent ? Array.prototype.indexOf.call(parent.children, n) : 0;
      n.style.setProperty('--d', `${Math.min(rang, 6) * 0.06}s`);
      if (direct) n.classList.add('sr-vu'); else if (obs.current) obs.current.observe(n);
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

  // ── Grande clé du haut : tourne doucement quand on défile (ordinateur seulement) ──
  useEffect(() => {
    const el = racine.current;
    if (!el || !avecCle) return undefined;
    let raf = 0;
    const maj = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const total = Math.max(1, r.height - window.innerHeight);
      el.style.setProperty('--p', borne(-r.top / total, 0, 1).toFixed(3));
    };
    const surDefilement = () => { if (!raf) raf = window.requestAnimationFrame(maj); };
    maj();
    window.addEventListener('scroll', surDefilement, true);
    return () => { window.removeEventListener('scroll', surDefilement, true); if (raf) window.cancelAnimationFrame(raf); };
  }, [racine, avecCle]);

  // ── Données affichées ──
  const situations = c.situations.filter(s => s.nom);
  const services = c.services.filter(s => s.titre);
  const etapes = c.etapes.filter(e => e.titre);
  const zones = c.zones.filter(Boolean);
  const chiffres = c.chiffres.filter(x => x.valeur || x.nom);
  const avis = c.avis.filter(a => a.citation && a.nom);
  const faq = c.faq.filter(f => f.question);
  const bandeau = lignes(c.bandeau, 8, 36);
  const horaires = lignes(c.horaires, 8, 60);
  const liens = c.liens.map(l => ({ nom: l.nom.trim(), url: lienWeb(l.url) })).filter(l => l.nom && l.url);
  const adresse = c.adresse.trim();
  const mention = c.mention.trim();
  const tel = c.telephone.trim();

  const actifDe = (id: SectionSr) => { const x = c.sections.filter(s => s.id === id)[0]; return x ? x.actif : true; };
  const voir: Record<SectionSr, boolean> = {
    serrure: actifDe('serrure'),
    situations: actifDe('situations') && situations.length > 0,
    services: actifDe('services') && services.length > 0,
    etapes: actifDe('etapes') && etapes.length > 0,
    zones: actifDe('zones') && zones.length > 0,
    chiffres: actifDe('chiffres') && chiffres.length > 0,
    avis: actifDe('avis') && avis.length > 0,
    faq: actifDe('faq') && faq.length > 0,
    contact: actifDe('contact'),
  };
  const ordreIds = [...c.sections].sort((x, y) => x.ordre - y.ordre).map(x => x.id);
  const rangDe: Record<string, number> = {};
  ordreIds.forEach((id, i) => { rangDe[id] = i + 1; });
  const FONDS = {} as Record<SectionSr, string>;
  let k = 0;
  ordreIds.forEach(id => { if (voir[id]) { FONDS[id] = k % 2 === 0 ? fond : alt; k += 1; } else FONDS[id] = fond; });
  const menu: [string, string][] = ordreIds.filter(id => voir[id]).map(id => [id, c.nomsMenu[id]] as [string, string]);
  const PRIORITE = ['serrure', 'situations', 'services', 'zones', 'contact'];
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

  const themeAddon = { primary: accent, primaryText: surAccent, bg: fond, cardBg: carteFond, border: rgba(txt, 0.28), text: txt, textDim: doux, fontTitre: TITRE, fontTexte: CORPS };

  // ── Serrure interactive ──
  const [pSerrure, setPSerrure] = useState(0);
  const serrureOuverte = pSerrure >= 0.97;
  const surSerrure = (v: number) => setPSerrure(v >= 0.985 ? 1 : v);

  // ── Situation choisie ──
  const [sitIdx, setSitIdx] = useState(0);
  const sit = situations.length ? situations[Math.min(sitIdx, situations.length - 1)] : null;
  const [situationChoisie, setSituationChoisie] = useState<{ nom: string; service: string } | null>(null);

  // ── Zones : vérificateur de ville ──
  const [ville, setVille] = useState('');
  const [villeVerifiee, setVilleVerifiee] = useState<'' | 'oui' | 'non'>('');
  const verifier = () => {
    const v = sansAccent(ville);
    if (v.length < 2) { setVilleVerifiee(''); return; }
    const ok = zones.some(z => { const zz = sansAccent(z); return zz.length >= 2 && (zz === v || zz.indexOf(v) >= 0 || v.indexOf(zz) >= 0); });
    setVilleVerifiee(ok ? 'oui' : 'non');
  };
  const villeAffichee = ville.trim().slice(0, 40);

  const champsContact = [
    { id: 'nom', type: 'text' as const, label: 'Votre nom', requis: true },
    { id: 'email', type: 'email' as const, label: 'Courriel', requis: true },
    { id: 'telephone', type: 'tel' as const, label: 'Téléphone' },
    ...(c.types.length ? [{ id: 'type', type: 'select' as const, label: 'Type de service', options: c.types, defaut: situationChoisie && c.types.indexOf(situationChoisie.service) >= 0 ? situationChoisie.service : undefined }] : []),
    { id: 'lieu', type: 'text' as const, label: 'Adresse de l’intervention' },
    ...(c.urgences.length ? [{ id: 'urgence', type: 'select' as const, label: 'Quand ?', options: c.urgences }] : []),
    { id: 'message', type: 'textarea' as const, label: 'Décrivez la situation', requis: true, largeurPleine: true },
  ];
  const composerContact = (form: Record<string, string>) => {
    const l: string[] = [];
    if (situationChoisie) l.push(`Situation : ${situationChoisie.nom}`);
    if (form.type) l.push(`Type de service : ${form.type}`);
    if (form.lieu) l.push(`Adresse : ${form.lieu}`);
    if (form.urgence) l.push(`Quand : ${form.urgence}`);
    l.push('', form.message || '');
    const titreSujet = situationChoisie ? situationChoisie.nom : (form.type || 'Demande');
    return { sujet: `Serrurerie — ${titreSujet}`.slice(0, 190), message: l.join('\n').slice(0, 4900) };
  };

  // ── WhatsApp ──
  const wa = c.whatsapp.trim();
  const waChiffres = wa.replace(/\D/g, '');
  const lienWhatsapp = !wa ? '' : (/^[+\d\s().-]+$/.test(wa) && waChiffres.length >= 8 && waChiffres.length <= 15)
    ? `https://wa.me/${waChiffres}${c.messageWhatsapp ? `?text=${encodeURIComponent(c.messageWhatsapp)}` : ''}`
    : lienWeb(wa);

  const [faqOuverte, setFaqOuverte] = useState<number>(-1);
  const secPad = mobile ? '56px 16px 48px' : '92px 40px 76px';
  const classeRacine = ['sr', fige ? 'sr-fige' : '', avecRev ? 'sr-avecrev' : '', c.fxPulse ? '' : 'sr-sanspulse', c.fxBandeau ? '' : 'sr-sansbandeau'].filter(Boolean).join(' ');
  const barre = c.barreAppel && !!tel && mobile;

  const bouton = (type: 'accent' | 'urgence' | 'creux' = 'accent'): React.CSSProperties => ({
    fontFamily: TITRE, fontWeight: police.poids === 400 ? 400 : 600, fontSize: px(mobile ? 16 : 17.5), cursor: 'pointer', padding: mobile ? '14px 24px' : '16px 32px', borderRadius: 12,
    border: `2px solid ${type === 'urgence' ? urgence : accent}`,
    background: type === 'creux' ? 'transparent' : (type === 'urgence' ? urgence : accent),
    color: type === 'creux' ? accent : (type === 'urgence' ? surUrgence : surAccent),
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 10, textDecoration: 'none', lineHeight: 1.15, letterSpacing: 0.4,
  });
  const puce = (actifP: boolean): React.CSSProperties => ({
    fontFamily: CORPS, fontWeight: 600, fontSize: 15, padding: '11px 18px', cursor: 'pointer', borderRadius: 12, textAlign: 'left',
    border: `2px solid ${actifP ? accent : bord}`, background: actifP ? accent : carteFond, color: actifP ? surAccent : txt,
  });
  const etoiles = (n: number) => <span aria-label={`${n} étoiles sur 5`} style={{ color: accent, letterSpacing: 3, fontSize: 18 }}>{'★'.repeat(n)}<span style={{ opacity: 0.25 }}>{'★'.repeat(5 - n)}</span></span>;

  const section = (id: SectionSr, largeurMax: number, enfants: React.ReactNode) => (
    <section data-ancre={id} style={{ position: 'relative', background: FONDS[id], color: txt, padding: secPad, order: rangDe[id], borderTop: `1px solid ${bord}` }}>
      <div style={{ position: 'relative', zIndex: 1, maxWidth: largeurMax, margin: '0 auto' }}>{enfants}</div>
    </section>
  );
  const titreSection = (surtitre: string, t: string, intro: string) => (
    <div className="sr-rev" style={{ marginBottom: mobile ? 26 : 42, maxWidth: 780, marginLeft: 'auto', marginRight: 'auto', textAlign: 'center' }}>
      <p style={{ margin: 0, color: accent, fontWeight: 700, fontSize: 13, letterSpacing: 2.6, textTransform: 'uppercase' }}>— {surtitre} —</p>
      <h2 style={{ ...titreStyle, margin: '10px 0 0', fontSize: px(mobile ? 32 : 50), lineHeight: 1.1, overflowWrap: 'anywhere', textTransform: c.police === 'oswald' ? 'uppercase' : 'none' }}>{t}</h2>
      {intro && <p style={{ margin: '14px 0 0', fontSize: mobile ? 16 : 18, lineHeight: 1.7, color: doux }}>{intro}</p>}
    </div>
  );

  const logo = (
    <span aria-hidden="true" style={{ width: mobile ? 36 : 42, height: mobile ? 36 : 42, borderRadius: 10, background: accent, color: surAccent, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
      <svg viewBox="0 0 24 24" width="22" height="22"><circle cx="8" cy="8" r="4.5" fill="none" stroke="currentColor" strokeWidth="2.4" /><path d="M11.5 11.5 L21 21 M17 17 l2.5 -2.5 M14 14 l2 -2" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" fill="none" /></svg>
    </span>
  );
  const lienNav = ([id, nom]: [string, string]) => (
    <button key={id} type="button" onClick={() => aller(id)} aria-current={actif === id ? 'true' : undefined} className="sr-nav"
      style={{ background: actif === id ? rgba(accent, 0.18) : 'transparent', border: 'none', borderRadius: 8, cursor: 'pointer', color: txt, fontFamily: CORPS, fontWeight: 600, fontSize: 14.5, padding: '8px 13px', whiteSpace: 'nowrap' }}>{nom}</button>
  );
  const boutonAppel = tel ? (
    <a href={lienTel(tel)} className="sr-bouton" style={{ ...bouton('urgence'), padding: mobile ? '9px 14px' : '10px 20px', fontSize: px(15), whiteSpace: 'nowrap' }}>📞 {mobile ? c.libelleAppeler : tel}</a>
  ) : null;

  const tailleTitre = px(Math.round(Math.max(34, Math.min(76, Math.min(largeur, 1300) * (mobile ? 0.11 : 0.055)))));

  return (
    <div ref={racine} className={classeRacine}
      style={{ position: 'relative', fontFamily: CORPS, color: txt, background: fond, overflowX: 'clip', overflowWrap: 'break-word', minHeight: isPreview ? 700 : '100vh', '--p': 0 } as React.CSSProperties}>
      <link rel="stylesheet" href={`https://fonts.googleapis.com/css2?family=${police.lien}&family=Poppins:wght@400;500;600;700&display=swap`} />
      <style>{`
        .sr *, .sr *::before, .sr *::after { box-sizing: border-box; }
        .sr a { color: inherit; }
        .sr button:focus-visible, .sr a:focus-visible, .sr input:focus-visible { outline: 3px solid ${accent}; outline-offset: 3px; }
        .sr.sr-avecrev .sr-rev { opacity: 0; transform: translateY(20px); }
        .sr.sr-avecrev .sr-rev.sr-vu { opacity: 1; transform: none; transition: opacity .6s ease var(--d, 0s), transform .7s cubic-bezier(.2,.8,.2,1) var(--d, 0s); }
        .sr .sr-bouton { transition: transform .2s, box-shadow .2s; }
        .sr .sr-bouton:hover { transform: translateY(-2px); box-shadow: 0 10px 22px ${rgba('#000000', 0.35)}; }
        .sr .sr-nav:hover { background: ${rgba(accent, 0.18)} !important; }
        .sr .sr-lien:hover { opacity: .75; }
        .sr .sr-acier { background-image: repeating-linear-gradient(90deg, ${rgba(txt, 0.035)} 0 1px, transparent 1px 3px); }
        .sr .sr-carte { transition: transform .25s, border-color .25s; }
        .sr .sr-carte:hover { transform: translateY(-4px); border-color: ${accent} !important; }
        .sr .sr-pulse { animation: sr-pulse 2s ease-in-out infinite; }
        @keyframes sr-pulse { 0%, 100% { box-shadow: 0 0 0 0 ${rgba(urgence, 0.6)}; } 60% { box-shadow: 0 0 0 10px ${rgba(urgence, 0)}; } }
        .sr .sr-marq { display: flex; width: max-content; animation: sr-defile 38s linear infinite; }
        @keyframes sr-defile { to { transform: translateX(-50%); } }
        .sr .sr-cle { transform: rotate(calc(var(--p, 0) * 70deg - 14deg)); transform-origin: 50% 25%; }
        .sr .sr-entre { animation: sr-entre .35s ease both; }
        @keyframes sr-entre { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
        .sr .sr-faq-q { width: 100%; text-align: left; background: none; border: none; cursor: pointer; display: flex; justify-content: space-between; align-items: center; gap: 16px; padding: 18px 20px; font-family: ${TITRE}; font-weight: ${police.poids}; font-size: ${px(19)}px; color: ${txt}; }
        .sr .sr-plus { flex-shrink: 0; width: 30px; height: 30px; border-radius: 50%; background: ${accent}; color: ${surAccent}; display: inline-flex; align-items: center; justify-content: center; font-size: 20px; line-height: 1; transition: transform .3s; }
        .sr input[type=range].sr-glisse { -webkit-appearance: none; appearance: none; width: 100%; height: 14px; border-radius: 99px; background: ${rgba(txt, 0.18)}; outline-offset: 6px; touch-action: pan-y; }
        .sr input[type=range].sr-glisse::-webkit-slider-thumb { -webkit-appearance: none; appearance: none; width: 38px; height: 38px; border-radius: 50%; background: ${accent}; border: 3px solid ${fond}; box-shadow: 0 2px 10px ${rgba('#000000', 0.5)}; cursor: grab; }
        .sr input[type=range].sr-glisse::-moz-range-thumb { width: 34px; height: 34px; border-radius: 50%; background: ${accent}; border: 3px solid ${fond}; cursor: grab; }
        .sr.sr-fige *, .sr.sr-fige *::before, .sr.sr-fige *::after { animation: none !important; }
        .sr.sr-fige .sr-carte, .sr.sr-fige .sr-bouton { transition: none !important; }
        .sr.sr-fige .sr-rev { opacity: 1 !important; transform: none !important; }
        .sr.sr-fige .sr-cle { transform: rotate(-14deg); }
        .sr.sr-fige .sr-marq, .sr.sr-sansbandeau .sr-marq { width: auto; flex-wrap: wrap; justify-content: center; animation: none; }
        .sr.sr-fige .sr-marq .sr-copie, .sr.sr-sansbandeau .sr-marq .sr-copie { display: none; }
        .sr.sr-sanspulse .sr-pulse { animation: none; }
        @media (prefers-reduced-motion: reduce) {
          .sr *, .sr *::before, .sr *::after { animation: none !important; transition: none !important; }
          .sr .sr-rev { opacity: 1 !important; transform: none !important; }
          .sr .sr-marq { width: auto; flex-wrap: wrap; justify-content: center; }
          .sr .sr-marq .sr-copie { display: none; }
        }
      `}</style>

      {/* ── MENU ── */}
      <nav aria-label="Menu principal" style={{ position: isPreview ? 'sticky' : 'fixed', top: 0, left: 0, right: 0, zIndex: 60, background: fond, borderBottom: `2px solid ${accent}` }}>
        <div style={{ maxWidth: 1240, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, minHeight: mobile ? 56 : 66, padding: mobile ? '0 12px' : '0 24px' }}>
          <button type="button" onClick={() => aller('accueil')} aria-label={`${c.nom} — accueil`} style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'none', border: 'none', cursor: 'pointer', color: txt, padding: 0, minWidth: 0 }}>
            {logo}
            <span style={{ ...titreStyle, fontSize: px(mobile ? 18 : 22), whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: mobile ? 170 : 300, textTransform: c.police === 'oswald' ? 'uppercase' : 'none' }}>{c.nom}</span>
          </button>
          {!navCompact && <div style={{ display: 'flex', gap: 2, alignItems: 'center' }}>{navDesktop.map(lienNav)}</div>}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {boutonAppel}
            {navCompact && (
              <button type="button" aria-label={menuOuvert ? 'Fermer le menu' : 'Ouvrir le menu'} aria-expanded={menuOuvert} onClick={() => setMenuOuvert(!menuOuvert)}
                style={{ width: 42, height: 42, borderRadius: 10, border: `2px solid ${bord}`, background: 'transparent', color: txt, fontSize: 20, cursor: 'pointer' }}>{menuOuvert ? '✕' : '☰'}</button>
            )}
          </div>
        </div>
        {navCompact && menuOuvert && (
          <div className={fige ? undefined : 'sr-entre'} style={{ background: fond, borderTop: `1px solid ${bord}`, padding: '10px 14px 16px', display: 'grid', gap: 4 }}>
            {([['accueil', c.navAccueil]] as [string, string][]).concat(menu).map(([id, nom]) => (
              <button key={id} type="button" onClick={() => aller(id)} style={{ textAlign: 'left', background: actif === id ? rgba(accent, 0.18) : 'transparent', border: 'none', borderRadius: 10, padding: '13px 14px', cursor: 'pointer', color: txt, fontFamily: CORPS, fontWeight: 600, fontSize: 16 }}>{nom}</button>
            ))}
          </div>
        )}
      </nav>
      <div style={{ height: mobile ? 56 : 66 }} aria-hidden="true" />

      {/* ── ACCUEIL ── */}
      <header data-ancre="accueil" className="sr-acier" style={{ position: 'relative', overflow: 'hidden', padding: mobile ? '34px 16px 44px' : '70px 40px 80px', background: `linear-gradient(180deg, ${alt} 0%, ${fond} 100%)` }}>
        {c.photoAccueil && lienWeb(c.photoAccueil) && <div aria-hidden="true" style={{ position: 'absolute', inset: 0, backgroundImage: `url("${lienWeb(c.photoAccueil).replace(/["\\\n\r]/g, encodeURIComponent)}")`, backgroundSize: 'cover', backgroundPosition: 'center', opacity: 0.22 }} />}
        <div style={{ position: 'relative', maxWidth: 1240, margin: '0 auto', display: 'grid', gridTemplateColumns: mobile || largeur < 900 ? 'minmax(0, 1fr)' : 'minmax(0, 1.4fr) minmax(0, 0.6fr)', gap: 30, alignItems: 'center' }}>
          <div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
              {c.dispo && <span className="sr-pulse" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: urgence, color: surUrgence, borderRadius: 99, padding: '6px 14px', fontWeight: 700, fontSize: 13.5, letterSpacing: 0.6 }}><span aria-hidden="true" style={{ width: 9, height: 9, borderRadius: '50%', background: surUrgence }} />{c.dispo}</span>}
              {c.rapide && <span style={{ display: 'inline-flex', border: `1.5px solid ${accent}`, color: accent, borderRadius: 99, padding: '5px 13px', fontWeight: 600, fontSize: 13.5 }}>{c.rapide}</span>}
            </div>
            {c.surtitre && <p style={{ margin: '20px 0 0', color: accent, fontWeight: 700, fontSize: 14, letterSpacing: 2.6, textTransform: 'uppercase' }}>{c.surtitre}</p>}
            <h1 style={{ ...titreStyle, margin: '10px 0 0', fontSize: tailleTitre, lineHeight: 1.04, overflowWrap: 'anywhere', textTransform: c.police === 'oswald' ? 'uppercase' : 'none' }}>{c.titre}</h1>
            {c.texte && <p style={{ margin: '20px 0 0', fontSize: mobile ? 17 : 20, lineHeight: 1.6, color: doux, maxWidth: 620 }}>{c.texte}</p>}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 28 }}>
              {tel ? <a href={lienTel(tel)} className="sr-bouton" style={bouton('urgence')}>📞 {c.boutonPrincipal}{!mobile ? ` · ${tel}` : ''}</a> : <button type="button" className="sr-bouton" style={bouton('urgence')} onClick={allerContact}>{c.boutonPrincipal}</button>}
              {c.boutonSecondaire && <button type="button" className="sr-bouton" style={bouton('creux')} onClick={() => aller(voir.services ? 'services' : voir.serrure ? 'serrure' : 'contact')}>{c.boutonSecondaire}</button>}
            </div>
          </div>
          {!mobile && largeur >= 900 && (
            <div aria-hidden="true" style={{ display: 'flex', justifyContent: 'center' }}>
              <div className="sr-cle" style={{ willChange: avecCle ? 'transform' : undefined }}><Cle couleur={accent} trou={fond} largeur={Math.min(230, largeur * 0.2)} /></div>
            </div>
          )}
        </div>
      </header>

      {bandeau.length > 0 && (
        <div aria-hidden="true" style={{ background: accent, color: surAccent, overflow: 'hidden', padding: '11px 0', fontFamily: TITRE, fontWeight: police.poids === 400 ? 400 : 600, fontSize: px(16), letterSpacing: 1.5, textTransform: 'uppercase' }}>
          <div className="sr-marq">
            {[0, 1].map(copie => (
              <div key={copie} className={copie ? 'sr-copie' : undefined} style={{ display: 'flex', flexShrink: 0 }}>
                {bandeau.concat(bandeau).map((m, i) => <span key={i} style={{ padding: '0 22px', whiteSpace: 'nowrap' }}>{m} <span style={{ opacity: 0.5 }}>◆</span></span>)}
              </div>
            ))}
          </div>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column' }}>

      {/* ── SERRURE INTERACTIVE ── */}
      {voir.serrure && section('serrure', 820, (
        <>
          {titreSection('Essayez', c.titreSerrure, c.texteSerrure)}
          <div className="sr-rev" style={{ background: carteFond, border: `2px solid ${bord}`, borderRadius: 24, padding: mobile ? '18px 12px 22px' : '30px 34px 34px' }}>
            <Serrure n={c.nbGoupilles} p={pSerrure} couleur={accent} urgence={urgence} fond={fond} texte={txt} ouvert={serrureOuverte} />
            <div style={{ maxWidth: 520, margin: '22px auto 0' }}>
              {serrureOuverte ? (
                <div className={fige ? undefined : 'sr-entre'} style={{ textAlign: 'center' }}>
                  <p style={{ margin: 0, ...titreStyle, fontSize: px(mobile ? 22 : 28), color: accent }}>🔓 {c.texteOuvert}</p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'center', marginTop: 16 }}>
                    {tel ? <a href={lienTel(tel)} className="sr-bouton" style={bouton('urgence')}>📞 {c.boutonOuvert}</a> : <button type="button" className="sr-bouton" style={bouton('urgence')} onClick={allerContact}>{c.boutonOuvert}</button>}
                    <button type="button" className="sr-bouton" style={bouton('creux')} onClick={() => setPSerrure(0)}>{c.boutonRecommencer}</button>
                  </div>
                </div>
              ) : (
                <>
                  <label htmlFor="sr-cle-range" className="sr-sr" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>{c.indiceSerrure}</label>
                  <input id="sr-cle-range" className="sr-glisse" type="range" min={0} max={100} step={1} value={Math.round(pSerrure * 100)} aria-valuetext={`${Math.round(pSerrure * 100)} %`}
                    onChange={e => surSerrure(Number(e.target.value) / 100)} />
                  <p style={{ margin: '14px 0 0', textAlign: 'center', fontWeight: 600, fontSize: 15, color: doux }}>{c.indiceSerrure}</p>
                </>
              )}
            </div>
          </div>
        </>
      ))}

      {/* ── VOTRE SITUATION ── */}
      {voir.situations && sit && section('situations', 1000, (
        <>
          {titreSection('Votre situation', c.titreSituations, c.texteSituations)}
          <div className="sr-rev" style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }} role="tablist" aria-label={c.titreSituations}>
            {situations.map((s, i) => (
              <button key={i} type="button" role="tab" aria-selected={i === Math.min(sitIdx, situations.length - 1)} onClick={() => setSitIdx(i)} style={puce(i === Math.min(sitIdx, situations.length - 1))}>{s.emoji} {s.nom}</button>
            ))}
          </div>
          <div key={sitIdx} className={fige ? undefined : 'sr-entre'} style={{ marginTop: 22, background: carteFond, border: `2px solid ${bord}`, borderRadius: 20, padding: mobile ? '22px 18px' : '30px 32px', textAlign: 'center' }}>
            <p style={{ margin: 0, ...titreStyle, fontSize: px(mobile ? 24 : 30) }}>{sit.emoji} {sit.nom}</p>
            {sit.texte && <p style={{ margin: '12px auto 0', fontSize: 17, lineHeight: 1.7, color: doux, maxWidth: 640 }}>{sit.texte}</p>}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'center', marginTop: 20 }}>
              {tel && <a href={lienTel(tel)} className="sr-bouton" style={bouton('urgence')}>📞 {c.libelleAppeler}</a>}
              {voir.contact && <button type="button" className="sr-bouton" style={bouton(tel ? 'creux' : 'accent')} onClick={() => { setSituationChoisie({ nom: sit.nom, service: sit.service }); aller('contact'); }}>{c.boutonSituation}</button>}
            </div>
          </div>
        </>
      ))}

      {/* ── SERVICES ── */}
      {voir.services && section('services', 1200, (
        <>
          {titreSection('Services', c.titreServices, c.texteServices)}
          <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'repeat(auto-fit, minmax(250px, 1fr))', gap: mobile ? 16 : 22 }}>
            {services.map((s, i) => {
              const photo = lienWeb(s.photo);
              return (
                <article key={i} className="sr-rev sr-carte" style={{ background: carteFond, border: `2px solid ${bord}`, borderRadius: 18, overflow: 'hidden', minWidth: 0, display: 'flex', flexDirection: 'column' }}>
                  {photo && <img src={photo} alt="" loading="lazy" decoding="async" style={{ width: '100%', height: mobile ? 170 : 190, objectFit: 'cover', display: 'block' }} />}
                  <div style={{ padding: '20px 20px 24px' }}>
                    {s.etiquette && <span style={{ display: 'inline-block', background: rgba(accent, 0.18), color: accent, borderRadius: 99, padding: '3px 11px', fontSize: 12.5, fontWeight: 700, marginBottom: 10 }}>{s.etiquette}</span>}
                    <h3 style={{ margin: 0, ...titreStyle, fontSize: px(24), lineHeight: 1.15 }}>{s.emoji} {s.titre}</h3>
                    {s.texte && <p style={{ margin: '10px 0 0', fontSize: 15.5, lineHeight: 1.65, color: doux }}>{s.texte}</p>}
                  </div>
                </article>
              );
            })}
          </div>
        </>
      ))}

      {/* ── ÉTAPES ── */}
      {voir.etapes && section('etapes', 1100, (
        <>
          {titreSection('Étapes', c.titreEtapes, c.texteEtapes)}
          <ol style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : `repeat(${Math.min(etapes.length, 4)}, minmax(0, 1fr))`, gap: mobile ? 14 : 22 }}>
            {etapes.map((e, i) => (
              <li key={i} className="sr-rev" style={{ background: carteFond, border: `2px solid ${bord}`, borderRadius: 18, padding: '22px 20px', position: 'relative', minWidth: 0 }}>
                <span aria-hidden="true" style={{ ...titreStyle, display: 'inline-flex', width: 46, height: 46, borderRadius: 12, background: accent, color: surAccent, alignItems: 'center', justifyContent: 'center', fontSize: px(24) }}>{i + 1}</span>
                <h3 style={{ margin: '14px 0 0', ...titreStyle, fontSize: px(21), lineHeight: 1.2 }}>{e.titre}</h3>
                {e.texte && <p style={{ margin: '8px 0 0', fontSize: 15.5, lineHeight: 1.6, color: doux }}>{e.texte}</p>}
              </li>
            ))}
          </ol>
        </>
      ))}

      {/* ── ZONES DESSERVIES ── */}
      {voir.zones && section('zones', 900, (
        <>
          {titreSection('Zones', c.titreZones, c.texteZones)}
          <form className="sr-rev" onSubmit={e => { e.preventDefault(); verifier(); }} style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
            <label htmlFor="sr-ville" className="sr-sr" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>{c.libelleVille}</label>
            <input id="sr-ville" value={ville} maxLength={40} placeholder={c.libelleVille} onChange={e => { setVille(e.target.value); setVilleVerifiee(''); }}
              style={{ flex: '1 1 220px', minWidth: 0, fontFamily: CORPS, fontSize: 16, padding: '14px 16px', borderRadius: 12, border: `2px solid ${bord}`, background: carteFond, color: txt }} />
            <button type="submit" className="sr-bouton" style={bouton('accent')}>{c.boutonVerifier}</button>
          </form>
          {villeVerifiee && (
            <p role="status" key={villeVerifiee + villeAffichee} className={fige ? undefined : 'sr-entre'} style={{ margin: '18px 0 0', textAlign: 'center', fontWeight: 700, fontSize: 18, color: villeVerifiee === 'oui' ? accent : txt }}>
              {(villeVerifiee === 'oui' ? c.texteOui : c.texteNon).split('{ville}').join(villeAffichee)}
              {villeVerifiee === 'non' && tel && <> <a href={lienTel(tel)} style={{ color: urgence }}>{tel}</a></>}
            </p>
          )}
          <ul className="sr-rev" style={{ listStyle: 'none', margin: '26px 0 0', padding: 0, display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
            {zones.map((z, i) => <li key={i} style={{ border: `1.5px solid ${bord}`, background: carteFond, borderRadius: 99, padding: '6px 14px', fontSize: 14.5, fontWeight: 600 }}>{z}</li>)}
          </ul>
        </>
      ))}

      {/* ── CHIFFRES ── */}
      {voir.chiffres && section('chiffres', 1100, (
        <>
          {c.titreChiffres && titreSection('En bref', c.titreChiffres, '')}
          <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'repeat(2, minmax(0, 1fr))' : `repeat(${Math.min(chiffres.length, 4)}, minmax(0, 1fr))`, gap: mobile ? 14 : 22 }}>
            {chiffres.map((x, i) => (
              <div key={i} className="sr-rev" style={{ textAlign: 'center', background: carteFond, border: `2px solid ${bord}`, borderRadius: 18, padding: mobile ? '20px 10px' : '30px 14px', minWidth: 0 }}>
                <p style={{ margin: 0, ...titreStyle, color: accent, fontSize: px(mobile ? 36 : 54), lineHeight: 1 }}><Compte valeur={x.valeur} actif={c.fxCompteur && !fige} /></p>
                {x.nom && <p style={{ margin: '10px 0 0', fontSize: 14.5, color: doux, fontWeight: 600 }}>{x.nom}</p>}
              </div>
            ))}
          </div>
        </>
      ))}

      {/* ── AVIS ── */}
      {voir.avis && section('avis', 1200, (
        <>
          {titreSection('Témoignages', c.titreAvis, c.texteAvis)}
          <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'repeat(auto-fit, minmax(300px, 1fr))', gap: mobile ? 16 : 24 }}>
            {avis.map((a, i) => (
              <figure key={i} className="sr-rev" style={{ margin: 0, minWidth: 0, background: carteFond, border: `2px solid ${bord}`, borderRadius: 18, padding: mobile ? '22px 18px' : '28px 26px' }}>
                {etoiles(a.note)}
                <blockquote style={{ margin: '12px 0 0', fontSize: 17, lineHeight: 1.7 }}>« {a.citation} »</blockquote>
                <figcaption style={{ marginTop: 14, fontSize: 15, fontWeight: 600, color: doux }}><strong style={{ fontFamily: TITRE, color: txt }}>{a.nom}</strong>{a.detail ? ` — ${a.detail}` : ''}</figcaption>
              </figure>
            ))}
          </div>
        </>
      ))}

      {/* ── FAQ ── */}
      {voir.faq && section('faq', 860, (
        <>
          {titreSection('FAQ', c.titreFaq, c.texteFaq)}
          <div className="sr-rev" style={{ display: 'grid', gap: 12 }}>
            {faq.map((f, i) => {
              const ouverte = faqOuverte === i;
              return (
                <div key={i} style={{ background: carteFond, border: `2px solid ${bord}`, borderRadius: 16 }}>
                  <button type="button" className="sr-faq-q" aria-expanded={ouverte} aria-controls={`sr-faq-${i}`} onClick={() => setFaqOuverte(ouverte ? -1 : i)}>
                    <span>{f.question}</span><span className="sr-plus" aria-hidden="true" style={{ transform: ouverte ? 'rotate(135deg)' : 'none' }}>+</span>
                  </button>
                  {ouverte && f.reponse && <p id={`sr-faq-${i}`} className={fige ? undefined : 'sr-entre'} style={{ margin: 0, padding: '0 20px 20px', fontSize: 16.5, lineHeight: 1.7, color: doux }}>{f.reponse}</p>}
                </div>
              );
            })}
          </div>
        </>
      ))}

      {/* ── CONTACT ET HORAIRES ── */}
      {voir.contact && section('contact', 1200, (
        <>
          {titreSection('Contact', c.titreContact, c.texteContact)}
          {situationChoisie && (
            <div className="sr-rev" style={{ background: rgba(accent, 0.14), border: `2px solid ${accent}`, borderRadius: 14, padding: mobile ? '12px 14px' : '14px 20px', marginBottom: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <span style={{ fontWeight: 600, overflowWrap: 'anywhere' }}>🗝️ Situation : {situationChoisie.nom}</span>
              <button type="button" onClick={() => setSituationChoisie(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: txt, textDecoration: 'underline', fontFamily: CORPS, fontWeight: 700, fontSize: 14 }}>Retirer</button>
            </div>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: mobile || (horaires.length === 0 && !adresse && !tel) ? 'minmax(0, 1fr)' : 'minmax(0, 1.2fr) minmax(0, 0.8fr)', gap: mobile ? 20 : 28, alignItems: 'start' }}>
            <div className="sr-rev" style={{ background: carteFond, borderRadius: 22, padding: mobile ? '20px 12px' : '32px 30px', border: `2px solid ${bord}`, minWidth: 0 }}>
              <AddonContactVitrine
                key={situationChoisie ? situationChoisie.nom : 'contact'}
                isMobile={mobile}
                theme={{ ...themeAddon, taille: 'grand' }}
                data={{
                  titre: '',
                  champs: champsContact,
                  boutonTexte: c.boutonContact,
                  messageSuccesTitre: c.succesTitre,
                  messageSuccesTexte: c.succesTexte,
                  messageSuccesEmoji: '🔑',
                  endpoint: '/api/vitrines-contact',
                  vendeurId: vendeurId || 0,
                  templateId: 'vitrine-serrurier',
                  composerMessage: composerContact,
                }}
              />
            </div>
            {(horaires.length > 0 || adresse || tel) && (
              <div className="sr-rev" style={{ background: accent, color: surAccent, borderRadius: 22, padding: mobile ? '22px 20px' : '30px 28px', minWidth: 0 }}>
                {horaires.length > 0 && (
                  <>
                    <h3 style={{ margin: '0 0 12px', ...titreStyle, fontSize: px(22) }}>{c.libelleHoraires}</h3>
                    <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 8, fontSize: 15.5 }}>{horaires.map((h, i) => <li key={i} style={{ borderBottom: `1px dashed ${rgba(surAccent, 0.35)}`, paddingBottom: 8 }}>{h}</li>)}</ul>
                  </>
                )}
                {adresse && <p style={{ margin: horaires.length ? '18px 0 0' : 0, lineHeight: 1.6 }}>📍 {adresse}</p>}
                {tel && <p style={{ margin: '12px 0 0', fontWeight: 700, fontSize: 19 }}>📞 <a href={lienTel(tel)} className="sr-lien">{tel}</a></p>}
              </div>
            )}
          </div>
        </>
      ))}

      </div>

      {/* ── RÉSERVATION ET ABONNEMENT (add-ons) ── */}
      <AddonsReservationVitrine siteId={siteId} reservationActive={reservationActive} abonnementActif={abonnementActif}
        idReservation="sr-reserver" idAbonnement="sr-abonnements" theme={themeAddon} />

      {/* ── PUB SPONSOR (add-on) ── */}
      {pubActive && !!vendeurId && (
        <div style={{ background: fond, padding: '10px 16px 34px' }}>
          <div style={{ maxWidth: 1100, margin: '0 auto', background: carteFond, border: `2px solid ${bord}`, borderRadius: 18, padding: 16 }}>
            <AddonPubSponsor theme={themeAddon} data={{ siteId: vendeurId, gestionnaireId: vendeurId, pubActive, categorieSite: 'general', titreLabel: 'Nos partenaires' }} />
          </div>
        </div>
      )}

      {/* ── PIED DE PAGE ── */}
      <footer style={{ background: alt, borderTop: `3px solid ${accent}`, padding: mobile ? `48px 16px ${barre ? 100 : 40}px` : '64px 40px 56px' }}>
        <div style={{ maxWidth: 1240, margin: '0 auto' }}>
          {!!vendeurId && (
            <div style={{ maxWidth: 900, margin: '0 0 32px' }}>
              <BoutiqueInfolettre gestionnaireId={vendeurId} couleur={accent}
                theme={{ titre: txt, doux: doux, bord: rgba(txt, 0.4), champFond: '#ffffff', champBord: rgba(txt, 0.5), champTexte: '#111111', boutonTexte: surAccent }} />
            </div>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'minmax(0, 1.2fr) minmax(0, 1fr) minmax(0, 1fr)', gap: mobile ? 24 : 40, alignItems: 'start' }}>
            <div>
              <p style={{ margin: 0, ...titreStyle, fontSize: px(mobile ? 24 : 28), textTransform: c.police === 'oswald' ? 'uppercase' : 'none' }}>🔑 {c.nom}</p>
              <div style={{ marginTop: 12, fontSize: 15.5, lineHeight: 1.7, color: doux }}>
                {adresse && <p style={{ margin: 0 }}>{adresse}</p>}
                {tel && <p style={{ margin: 0 }}><a href={lienTel(tel)} className="sr-lien">{tel}</a></p>}
                {c.courriel && <p style={{ margin: 0, overflowWrap: 'anywhere' }}><a href={`mailto:${c.courriel}`} className="sr-lien">{c.courriel}</a></p>}
              </div>
            </div>
            {liens.length > 0 && (
              <div>
                <p style={{ margin: '0 0 10px', fontWeight: 700, fontSize: 13, letterSpacing: 2, textTransform: 'uppercase', color: accent }}>{c.libelleSuivre}</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 16 }}>
                  {liens.map((l, i) => <a key={i} href={l.url} target="_blank" rel="noopener noreferrer" className="sr-lien" style={{ textDecoration: 'none' }}>{l.nom} ↗</a>)}
                </div>
              </div>
            )}
            <div style={{ fontSize: 14.5, lineHeight: 1.6, color: doux }}>
              <p style={{ margin: 0 }}>© {new Date().getFullYear()} {c.nom}{c.piedDePage ? ` — ${c.piedDePage}` : ''}</p>
              {mention && <p style={{ margin: '6px 0 0', overflowWrap: 'anywhere' }}>{mention}</p>}
              {c.fxBoutonCalme && (
                <p style={{ margin: '10px 0 0' }}>
                  <button type="button" onClick={changerCalme} aria-pressed={calme} style={{ background: 'none', border: `1.5px solid ${bord}`, borderRadius: 99, color: txt, padding: '6px 14px', cursor: 'pointer', fontFamily: CORPS, fontWeight: 600, fontSize: 13 }}>
                    ⚙ {c.libelleEffets} : {calme ? 'calmes' : 'actifs'}
                  </button>
                </p>
              )}
              {!cacherBadge && <p style={{ margin: '8px 0 0', fontSize: 13, opacity: 0.8 }}>Propulsé par <strong>e-Vend Studio</strong></p>}
            </div>
          </div>
        </div>
      </footer>

      {/* ── BARRE D'APPEL (téléphone) ET WHATSAPP ── */}
      <div style={{ position: isPreview ? 'sticky' : 'fixed', bottom: 0, left: 0, right: 0, height: 0, zIndex: 70 }}>
        {barre && (
          <a href={lienTel(tel)} aria-label={`${c.libelleAppeler} ${tel}`} className="sr-pulse"
            style={{ position: 'absolute', left: 10, right: lienWhatsapp ? 82 : 10, bottom: 10, height: 56, borderRadius: 14, background: urgence, color: surUrgence, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, textDecoration: 'none', fontFamily: TITRE, fontWeight: police.poids === 400 ? 400 : 600, fontSize: px(19), boxShadow: `0 8px 20px ${rgba('#000000', 0.45)}` }}>
            📞 {c.libelleAppeler} · {tel}
          </a>
        )}
        {lienWhatsapp && (
          <a href={lienWhatsapp} target="_blank" rel="noopener noreferrer" aria-label="Écrire sur WhatsApp"
            style={{ position: 'absolute', right: 10, bottom: 10, width: 56, height: 56, borderRadius: 14, background: '#25d366', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 8px 20px ${rgba('#000000', 0.45)}` }}>
            <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true"><path fill="currentColor" d="M16 3C9.4 3 4 8.3 4 14.9c0 2.3.7 4.5 1.9 6.4L4 29l7.9-1.8c1.8 1 3.9 1.5 6.1 1.5 6.6 0 12-5.3 12-11.9S22.6 3 16 3zm0 21.8c-1.9 0-3.8-.5-5.4-1.5l-.4-.2-4.1.9.9-4-.3-.4a9.8 9.8 0 0 1-1.5-5.2C5.2 9.6 10 5 16 5s10.8 4.6 10.8 9.9S22 24.8 16 24.8z" /></svg>
          </a>
        )}
      </div>
    </div>
  );
}