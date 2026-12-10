// CHEMIN : src/templates/TemplateFete.tsx
// e-Vend Studio — Template « Fêtes d'enfants » (vitrine-fete) — style « Confettis » (lilas, pêche, citron, crème)
// Pour une animatrice ou un animateur de fêtes d'enfants, une décoratrice de fêtes, une location d'articles de fête ou un salon de jeux.
// Effets : pois confettis qui flottent, bordure festonnée entre les sections, confettis qui éclatent au clic, bulle qui change de message,
// flèche dessinée à la main, thèmes avec recherche, « Construis ta fête » avec calendrier, photos « polaroïd » qui se redressent.
// Le style est inspiré d'une mise en page de fête, avec des couleurs, des formes et des éléments propres à e-Vend Studio.
// Aucun prix, délai, règle de sécurité ni donnée légale n'est écrit dans le template : tout est rédigé par le gestionnaire.
// Le contenu est enregistré dans config.fete du site.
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

export type PoliceFete = 'fraunces' | 'baloo' | 'poppins';
export type SectionFe = 'themes' | 'forfaits' | 'fete' | 'galerie' | 'etapes' | 'equipe' | 'avis' | 'faq' | 'contact';

export interface ThemeFe { emoji: string; nom: string; ages: string; texte: string; categorie: string; photo: string; }
export interface ForfaitFe { nom: string; pour: string; prix: string; badge: string; inclus: string; }
export interface PhotoFe { photo: string; legende: string; }
export interface EtapeFe { titre: string; texte: string; }
export interface MembreFe { nom: string; role: string; texte: string; photo: string; }
export interface AvisFe { citation: string; nom: string; detail: string; note: number; }
export interface FaqFe { question: string; reponse: string; }
export interface ChiffreFe { valeur: string; nom: string; }
export interface LienFe { nom: string; url: string; }

export interface ConfigFete {
  nom: string;
  surtitre: string;
  titre: string;
  sousTitre: string;
  intro: string;
  boutonPrincipal: string;
  boutonSecondaire: string;
  bulles: string[];
  photoAccueil: string;
  indiceConfettis: string;
  chiffres: ChiffreFe[];
  bandeau: string;

  titreThemes: string;
  texteThemes: string;
  boutonTheme: string;
  themes: ThemeFe[];

  titreForfaits: string;
  texteForfaits: string;
  boutonForfait: string;
  forfaits: ForfaitFe[];

  titreFete: string;
  texteFete: string;
  options: string[];
  enfantsMax: number;
  boutonFete: string;
  noteCalendrier: string;
  datesPrises: string;

  titreGalerie: string;
  texteGalerie: string;
  galerie: PhotoFe[];

  titreEtapes: string;
  texteEtapes: string;
  etapes: EtapeFe[];

  titreEquipe: string;
  texteEquipe: string;
  equipe: MembreFe[];

  titreAvis: string;
  texteAvis: string;
  avis: AvisFe[];

  titreFaq: string;
  texteFaq: string;
  faq: FaqFe[];

  titreContact: string;
  texteContact: string;
  boutonContact: string;
  succesTitre: string;
  succesTexte: string;
  occasions: string[];
  lieux: string[];
  horaires: string;
  zone: string;

  whatsapp: string;
  messageWhatsapp: string;
  adresse: string;
  telephone: string;
  courriel: string;
  liens: LienFe[];
  mention: string;

  // Effets (tout est réglable)
  animations: boolean;
  fxPois: boolean;
  fxConfettis: boolean;
  fxBulle: boolean;
  fxInclinaison: boolean;
  fxCompteur: boolean;
  fxBandeau: boolean;
  fxApparition: boolean;
  fxBoutonCalme: boolean;
  fxCalmeDefaut: boolean;

  police: PoliceFete;
  couleurLilas: string;
  couleurPeche: string;
  couleurCitron: string;
  couleurCreme: string;
  couleurEncre: string;

  sections: Record<SectionFe, boolean>;
  piedDePage: string;
}

export const POLICES_FETE: Record<PoliceFete, { nom: string; famille: string; lien: string; echelle: number }> = {
  fraunces: { nom: 'Fraunces (douce et chic)', famille: "'Fraunces', 'Georgia', serif", lien: 'Fraunces:wght@600;700;800', echelle: 0.98 },
  baloo: { nom: 'Baloo 2 (joyeuse)', famille: "'Baloo 2', 'Segoe UI', system-ui, sans-serif", lien: 'Baloo+2:wght@600;700;800', echelle: 1.05 },
  poppins: { nom: 'Poppins (ronde et moderne)', famille: "'Poppins', 'Segoe UI', system-ui, sans-serif", lien: 'Poppins:wght@500;600;700', echelle: 0.94 },
};

export const SECTIONS_FETE: [SectionFe, string][] = [
  ['themes', 'Thèmes'], ['forfaits', 'Forfaits'], ['fete', 'Construis ta fête et calendrier'], ['galerie', 'Photos'],
  ['etapes', 'Étapes'], ['equipe', 'Équipe'], ['avis', 'Témoignages'], ['faq', 'Questions fréquentes'], ['contact', 'Contact et horaires'],
];

export const CONFIG_FETE_DEFAUT: ConfigFete = {
  nom: 'Pétillante',
  surtitre: 'Animation de fêtes d’enfants',
  titre: 'On fait la fête !',
  sousTitre: 'Animation et décoration',
  intro: 'Anniversaires, fêtes d’école et rassemblements de famille : on imagine un thème, on anime, on décore, et vous profitez du moment avec les enfants.',
  boutonPrincipal: 'Planifier ma fête',
  boutonSecondaire: 'Voir les thèmes',
  bulles: ['Salut !', 'On fête quoi ?', 'Allons-y !'],
  // Photos d'exemple libres de droits (Pexels, usage commercial permis) : à remplacer par les vôtres
  photoAccueil: pex(4868811, 900),
  indiceConfettis: 'Touche la photo !',
  chiffres: [{ valeur: '8 ans', nom: 'de fêtes réussies' }, { valeur: '600', nom: 'fêtes animées' }, { valeur: '4,9 / 5', nom: 'satisfaction' }, { valeur: '24 h', nom: 'pour vous répondre' }],
  bandeau: 'Animation\nMaquillage\nBallons sculptés\nChasse au trésor\nDécoration\nJeux et musique',

  titreThemes: 'Choisis ton thème',
  texteThemes: 'Une idée de fête pour chaque enfant. Thèmes d’exemple : remplacez-les par les vôtres.',
  boutonTheme: 'Choisir ce thème',
  themes: [
    { emoji: '🦄', nom: 'Licornes et arcs-en-ciel', ages: '3 à 7 ans', texte: 'Couleurs pastel, paillettes et jeux magiques.', categorie: 'Féerique', photo: '' },
    { emoji: '🦖', nom: 'Dinosaures explorateurs', ages: '3 à 8 ans', texte: 'Fouilles, empreintes et grands rugissements.', categorie: 'Aventure', photo: '' },
    { emoji: '🏴‍☠️', nom: 'Chasse au trésor des pirates', ages: '5 à 10 ans', texte: 'Cartes, énigmes et coffre à découvrir.', categorie: 'Aventure', photo: '' },
    { emoji: '🎪', nom: 'Cirque rigolo', ages: '4 à 9 ans', texte: 'Jonglerie, ballons sculptés et numéros de clown.', categorie: 'Spectacle', photo: '' },
    { emoji: '🚀', nom: 'Mission espace', ages: '5 à 11 ans', texte: 'Fusées, étoiles et défis d’astronautes.', categorie: 'Aventure', photo: '' },
    { emoji: '🎨', nom: 'Atelier artistes', ages: '4 à 10 ans', texte: 'Peinture, bricolage et création à rapporter.', categorie: 'Créatif', photo: '' },
  ],

  titreForfaits: 'Des formules simples',
  texteForfaits: 'Choisissez la formule qui convient à votre fête. Formules d’exemple : écrivez les vôtres, avec vos prix.',
  boutonForfait: 'Choisir cette formule',
  forfaits: [
    { nom: 'Petite fête', pour: 'Petit groupe', prix: 'Sur demande', badge: '', inclus: 'Animation de jeux\nMusique et ambiance\nPetits cadeaux de fête' },
    { nom: 'Grande fête', pour: 'Anniversaire complet', prix: 'Sur demande', badge: 'La plus choisie', inclus: 'Animation et thème au choix\nMaquillage ou ballons sculptés\nDécoration de la table\nChasse au trésor' },
    { nom: 'Fête sur mesure', pour: 'Événement spécial', prix: 'Sur demande', badge: '', inclus: 'On imagine ensemble\nPlus d’animateurs\nDécoration complète' },
  ],

  titreFete: 'Construis ta fête',
  texteFete: 'Choisis ton thème, les activités et une date. On reçoit ta demande et on te répond pour confirmer les détails.',
  options: ['🎨 Maquillage', '🎈 Ballons sculptés', '🗺️ Chasse au trésor', '🎶 Musique et danse', '🎂 Décoration du gâteau', '📸 Photos souvenirs'],
  enfantsMax: 40,
  boutonFete: 'Envoyer ma demande de fête',
  noteCalendrier: 'Les dates grisées sont déjà prises. La date est confirmée par nous après votre demande.',
  datesPrises: '',

  titreGalerie: 'Instants de fête',
  texteGalerie: 'Quelques souvenirs en images. Photos d’exemple : remplacez-les par vos propres photos de fêtes (avec l’accord des familles).',
  galerie: [
    { photo: pex(8104209, 700), legende: 'Pluie de confettis' },
    { photo: pex(8385937, 700), legende: 'Visages colorés' },
    { photo: pex(7100317, 700), legende: 'On souffle les bougies' },
    { photo: pex(34593866, 700), legende: 'Ballons partout' },
  ],

  titreEtapes: 'Comment ça se passe',
  texteEtapes: 'Quatre étapes simples, de la demande jusqu’au jour de la fête.',
  etapes: [
    { titre: 'Tu nous écris', texte: 'Choisis ton thème et ta date avec « Construis ta fête ».' },
    { titre: 'On te répond', texte: 'On confirme les détails avec toi, simplement.' },
    { titre: 'On prépare', texte: 'Animation, décoration et surprises sont mises en place.' },
    { titre: 'C’est la fête !', texte: 'Les enfants s’amusent, vous profitez du moment.' },
  ],

  titreEquipe: 'Les animateurs',
  texteEquipe: 'Des gens enjoués qui adorent les enfants. Équipe d’exemple : présentez la vôtre.',
  equipe: [
    { nom: 'Animatrice principale', role: 'Jeux et maquillage', texte: 'Elle invente des jeux et fait rire tout le monde.', photo: '' },
    { nom: 'Décorateur', role: 'Ballons et décors', texte: 'Il transforme une salle en monde de fête.', photo: '' },
  ],

  titreAvis: 'Ils ont fêté avec nous',
  texteAvis: 'Ce qu’en disent les parents. Témoignages d’exemple à remplacer par ceux de vraies familles.',
  avis: [
    { citation: 'Les enfants ont adoré, et moi, j’ai enfin pu profiter de la fête.', nom: 'Isabelle', detail: 'Maman de Léa', note: 5 },
    { citation: 'Un thème magnifique et une animatrice formidable avec les petits.', nom: 'Marc', detail: 'Papa de Noah', note: 5 },
    { citation: 'Tout était prêt, joyeux et bien organisé. On recommande !', nom: 'Sophie', detail: 'École du quartier', note: 5 },
  ],

  titreFaq: 'Questions fréquentes',
  texteFaq: 'Questions d’exemple : adaptez-les à votre service.',
  faq: [
    { question: 'Pour quel âge organisez-vous des fêtes ?', reponse: 'Chaque thème indique les âges visés. Écrivez-nous l’âge de l’enfant, on vous conseille.' },
    { question: 'Venez-vous chez nous ?', reponse: 'Écrivez-nous votre ville ou votre adresse, on vous confirme si on se déplace.' },
    { question: 'Peut-on créer un thème sur mesure ?', reponse: 'Oui, parlez-nous de ce que l’enfant aime et on imagine quelque chose ensemble.' },
    { question: 'Comment réserver une date ?', reponse: 'Choisissez une date dans « Construis ta fête » et envoyez votre demande. On vous répond pour confirmer.' },
  ],

  titreContact: 'Parlons de ta fête',
  texteContact: 'Dis-nous ce que tu imagines, on te répond rapidement.',
  boutonContact: 'Envoyer ma demande',
  succesTitre: 'Demande reçue !',
  succesTexte: 'Merci ! On vous répond très bientôt.',
  occasions: ['Anniversaire', 'Fête d’école ou de garderie', 'Fête de famille', 'Autre occasion'],
  lieux: ['Chez vous', 'Dans une salle', 'À l’extérieur', 'Je ne sais pas encore'],
  horaires: 'Lundi au vendredi : 9 h à 17 h\nFins de semaine : fêtes sur réservation',
  zone: '',

  whatsapp: '',
  messageWhatsapp: 'Bonjour ! J’aimerais organiser une fête pour un enfant.',
  adresse: '',
  telephone: '',
  courriel: '',
  liens: [],
  mention: '',

  animations: true,
  fxPois: true,
  fxConfettis: true,
  fxBulle: true,
  fxInclinaison: true,
  fxCompteur: true,
  fxBandeau: true,
  fxApparition: true,
  fxBoutonCalme: true,
  fxCalmeDefaut: false,

  police: 'fraunces',
  couleurLilas: '#b9a6f2',
  couleurPeche: '#ffc2a1',
  couleurCitron: '#ffe86b',
  couleurCreme: '#fff8ec',
  couleurEncre: '#2e2450',

  sections: { themes: true, forfaits: true, fete: true, galerie: true, etapes: true, equipe: true, avis: true, faq: true, contact: true },
  piedDePage: '',
};

const COULEURS: (keyof ConfigFete)[] = ['couleurLilas', 'couleurPeche', 'couleurCitron', 'couleurCreme', 'couleurEncre'];
const estCouleur = (v: any) => typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v);
const texte = (v: any, d: string) => (typeof v === 'string' ? v : d);
const liste = (v: any): any[] => (Array.isArray(v) ? v.filter(x => x && typeof x === 'object') : []);
const borne = (v: any, mini: number, maxi: number, d: number) => (typeof v === 'number' && isFinite(v) ? Math.max(mini, Math.min(maxi, v)) : d);
const vrai = (v: any, d: boolean) => (typeof v === 'boolean' ? v : d);
const listeTextes = (v: any, max: number, long: number) => (Array.isArray(v) ? v : []).filter((x: any) => typeof x === 'string' && x.trim()).slice(0, max).map((x: string) => x.slice(0, long));

export function completerFete(c: any): ConfigFete {
  const d = CONFIG_FETE_DEFAUT;
  const r = completer(d, c) as any;
  const s: any = { ...r };
  COULEURS.forEach(k => { if (!estCouleur(r[k])) s[k] = (d as any)[k]; });
  if (!(r.police in POLICES_FETE)) s.police = d.police;
  (['animations', 'fxPois', 'fxConfettis', 'fxBulle', 'fxInclinaison', 'fxCompteur', 'fxBandeau', 'fxApparition', 'fxBoutonCalme', 'fxCalmeDefaut'] as (keyof ConfigFete)[])
    .forEach(k => { s[k] = vrai(r[k], (d as any)[k]); });
  s.bandeau = texte(r.bandeau, d.bandeau).slice(0, 500);
  s.horaires = texte(r.horaires, d.horaires).slice(0, 400);
  s.zone = texte(r.zone, '').slice(0, 200);
  s.mention = texte(r.mention, '').slice(0, 200);
  s.whatsapp = texte(r.whatsapp, '').slice(0, 200);
  s.messageWhatsapp = texte(r.messageWhatsapp, d.messageWhatsapp).slice(0, 200);
  s.indiceConfettis = texte(r.indiceConfettis, d.indiceConfettis).slice(0, 40);
  s.noteCalendrier = texte(r.noteCalendrier, d.noteCalendrier).slice(0, 300);
  s.datesPrises = texte(r.datesPrises, '').slice(0, 4000);
  s.enfantsMax = Math.round(borne(r.enfantsMax, 5, 200, d.enfantsMax));
  s.bulles = listeTextes(r.bulles, 6, 40);
  s.chiffres = liste(r.chiffres).slice(0, 4).map(x => ({ valeur: texte(x.valeur, '').slice(0, 14), nom: texte(x.nom, '').slice(0, 40) }));
  s.themes = liste(r.themes).slice(0, 12).map(x => ({ emoji: texte(x.emoji, '').slice(0, 8), nom: texte(x.nom, '').slice(0, 60), ages: texte(x.ages, '').slice(0, 30), texte: texte(x.texte, '').slice(0, 200), categorie: texte(x.categorie, '').slice(0, 24), photo: texte(x.photo, '') }));
  s.forfaits = liste(r.forfaits).slice(0, 6).map(x => ({ nom: texte(x.nom, '').slice(0, 60), pour: texte(x.pour, '').slice(0, 60), prix: texte(x.prix, '').slice(0, 40), badge: texte(x.badge, '').slice(0, 24), inclus: texte(x.inclus, '').slice(0, 600) }));
  s.options = listeTextes(r.options, 10, 40);
  s.galerie = liste(r.galerie).slice(0, 8).map(x => ({ photo: texte(x.photo, ''), legende: texte(x.legende, '').slice(0, 50) }));
  s.etapes = liste(r.etapes).slice(0, 6).map(x => ({ titre: texte(x.titre, ''), texte: texte(x.texte, '') }));
  s.equipe = liste(r.equipe).slice(0, 8).map(x => ({ nom: texte(x.nom, ''), role: texte(x.role, ''), texte: texte(x.texte, ''), photo: texte(x.photo, '') }));
  s.avis = liste(r.avis).slice(0, 9).map(x => ({ citation: texte(x.citation, ''), nom: texte(x.nom, ''), detail: texte(x.detail, ''), note: Math.round(borne(x.note, 1, 5, 5)) }));
  s.faq = liste(r.faq).slice(0, 12).map(x => ({ question: texte(x.question, ''), reponse: texte(x.reponse, '') }));
  s.liens = liste(r.liens).slice(0, 8).map(x => ({ nom: texte(x.nom, ''), url: texte(x.url, '') }));
  s.occasions = listeTextes(r.occasions, 8, 50);
  s.lieux = listeTextes(r.lieux, 6, 50);
  return s as ConfigFete;
}

// ─── OUTILS ────────────────────────────────────────────────────────────

const CORPS = "'Nunito', 'Segoe UI', system-ui, -apple-system, Roboto, Helvetica, Arial, sans-serif";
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

const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const JOURS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
const iso = (a: number, m: number, j: number) => `${a}-${String(m + 1).padStart(2, '0')}-${String(j).padStart(2, '0')}`;
const dateLongue = (s: string) => { const m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/); return m ? `${parseInt(m[3], 10)} ${MOIS[parseInt(m[2], 10) - 1] || ''} ${m[1]}` : ''; };

// Pois confettis (positions fixes, calculées une seule fois)
const POIS = Array.from({ length: 36 }).map((_, i) => ({ x: (i * 37 + 7) % 100, y: (i * 53 + 11) % 100, s: 6 + ((i * 7) % 11), c: i % 5, d: (i % 7) * 0.7 }));

function Pois({ n, couleurs, actif }: { n: number; couleurs: string[]; actif: boolean }) {
  return (
    <div aria-hidden="true" style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none', zIndex: 0 }}>
      {POIS.slice(0, n).map((p, i) => (
        <span key={i} className={actif ? 'fe-pois' : undefined} style={{ position: 'absolute', left: `${p.x}%`, top: `${p.y}%`, width: p.s, height: p.s, borderRadius: '50%', background: couleurs[p.c % couleurs.length], opacity: 0.55, animationDelay: `${p.d}s` }} />
      ))}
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
      const debut = performance.now(); const duree = 1500;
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

interface PropsCalendrier {
  pris: string[];
  choisie: string;
  onChoisir: (d: string) => void;
  aujourdhui: string;
  encre: string;
  lilas: string;
  citron: string;
  creme: string;
  famille: string;
}

// Petit calendrier : les dates passées et les dates prises ne peuvent pas être choisies
function Calendrier({ pris, choisie, onChoisir, aujourdhui, encre, lilas, citron, creme, famille }: PropsCalendrier) {
  const an0 = parseInt(aujourdhui.slice(0, 4), 10); const mo0 = parseInt(aujourdhui.slice(5, 7), 10) - 1;
  const [decal, setDecal] = useState(0);
  const total = an0 * 12 + mo0 + decal; const an = Math.floor(total / 12); const mo = total % 12;
  const decalage = (new Date(an, mo, 1).getDay() + 6) % 7;
  const nbJours = new Date(an, mo + 1, 0).getDate();
  const cases: (number | null)[] = [];
  for (let i = 0; i < decalage; i++) cases.push(null);
  for (let j = 1; j <= nbJours; j++) cases.push(j);
  const fleche = (sens: number, desactive: boolean, nom: string) => (
    <button type="button" aria-label={nom} disabled={desactive} onClick={() => setDecal(d => d + sens)}
      style={{ width: 36, height: 36, borderRadius: '50%', border: `2px solid ${encre}`, background: 'transparent', color: encre, cursor: desactive ? 'default' : 'pointer', opacity: desactive ? 0.3 : 1, fontWeight: 800, fontSize: 16 }}>{sens < 0 ? '‹' : '›'}</button>
  );
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 10 }}>
        {fleche(-1, decal <= 0, 'Mois précédent')}
        <p aria-live="polite" style={{ margin: 0, fontFamily: famille, fontWeight: 700, fontSize: 19, textTransform: 'capitalize' }}>{MOIS[mo]} {an}</p>
        {fleche(1, decal >= 17, 'Mois suivant')}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: 5 }}>
        {JOURS.map((j, i) => <span key={i} aria-hidden="true" style={{ textAlign: 'center', fontSize: 12, fontWeight: 800, opacity: 0.6, padding: '4px 0' }}>{j}</span>)}
        {cases.map((j, i) => {
          if (j === null) return <span key={i} />;
          const d = iso(an, mo, j);
          const passe = d < aujourdhui; const prise = pris.indexOf(d) >= 0; const sel = choisie === d;
          const off = passe || prise;
          return (
            <button key={i} type="button" disabled={off} aria-pressed={sel} aria-label={`${j} ${MOIS[mo]} ${an}${prise ? ' (date prise)' : ''}`} onClick={() => onChoisir(sel ? '' : d)}
              style={{ aspectRatio: '1 / 1', minHeight: 36, borderRadius: '50%', border: d === aujourdhui ? `2px dashed ${encre}` : '2px solid transparent', background: sel ? encre : (off ? 'transparent' : melange(lilas, '#ffffff', 0.55)), color: sel ? creme : encre, opacity: off ? 0.3 : 1, textDecoration: prise ? 'line-through' : 'none', cursor: off ? 'default' : 'pointer', fontFamily: CORPS, fontWeight: 800, fontSize: 14, padding: 0, boxShadow: sel ? `0 0 0 3px ${citron}` : 'none' }}>{j}</button>
          );
        })}
      </div>
    </div>
  );
}

// ─── COMPOSANT ──────────────────────────────────────────────────────────

interface Props extends PropsReservationVitrine {
  config?: Partial<ConfigFete>;
  vendeurId?: number;
  pubActive?: boolean;
  isPreview?: boolean;
}

export default function TemplateFete({ config: partiel, vendeurId, pubActive, isPreview, siteId, reservationActive, abonnementActif }: Props) {
  const c = completerFete(partiel);
  const { racine, largeur } = useLargeur();
  const mobile = largeur < 760;
  const navCompact = largeur < 1020;
  const hautLarge = largeur >= 1020;
  const rechercheNav = largeur >= 1120;
  const cacherBadge = useCacherBadge(vendeurId);
  const [menuOuvert, setMenuOuvert] = useState(false);

  const police = POLICES_FETE[c.police];
  const TITRE = police.famille;
  const px = (n: number) => Math.round(n * police.echelle);
  const lilas = c.couleurLilas; const peche = c.couleurPeche; const citron = c.couleurCitron; const creme = c.couleurCreme; const encre = c.couleurEncre;
  const rose = melange(peche, '#ff8fb1', 0.5);
  const lilasPale = melange(lilas, '#ffffff', 0.72);
  const pechePale = melange(peche, '#ffffff', 0.68);
  const citronPale = melange(citron, creme, 0.6);
  const doux = rgba(encre, 0.78);
  const bord = rgba(encre, 0.14);
  const couleursPois = [lilas, peche, citron, rose, melange(lilas, '#ffffff', 0.4)];
  const surEncre = texteSur(encre);
  const etoile = melange(peche, '#ff6a3d', 0.55);

  const [choixCalme, setChoixCalme] = useState<boolean | null>(null);
  useEffect(() => {
    if (isPreview) return;
    try {
      const v = window.localStorage.getItem('fe-calme');
      if (v === '1') setChoixCalme(true); else if (v === '0') setChoixCalme(false);
    } catch (e) { /* stockage indisponible */ }
  }, [isPreview]);
  const calme = choixCalme === null ? c.fxCalmeDefaut : choixCalme;
  const changerCalme = () => {
    const suite = !calme; setChoixCalme(suite);
    if (!isPreview) { try { window.localStorage.setItem('fe-calme', suite ? '1' : '0'); } catch (e) { /* ignoré */ } }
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
    const nouveaux: HTMLElement[] = Array.prototype.slice.call(el.querySelectorAll('.fe-rev:not([data-obs])'));
    const direct = !avecRev || typeof IntersectionObserver === 'undefined';
    if (!direct && !obs.current) {
      obs.current = new IntersectionObserver(entrees => {
        entrees.forEach(e => { if (e.isIntersecting) { (e.target as HTMLElement).classList.add('fe-vu'); if (obs.current) obs.current.unobserve(e.target); } });
      }, { threshold: 0.1 });
    }
    nouveaux.forEach(n => {
      n.setAttribute('data-obs', '1');
      const parent = n.parentElement;
      const rang = parent ? Array.prototype.indexOf.call(parent.children, n) : 0;
      n.style.setProperty('--d', `${Math.min(rang, 8) * 0.07}s`);
      if (direct) n.classList.add('fe-vu'); else if (obs.current) obs.current.observe(n);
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

  // ── Photo qui s'incline avec la souris ──
  const accueil = useRef<HTMLElement>(null);
  useEffect(() => {
    const h = accueil.current;
    if (!h || fige || !c.fxInclinaison) return;
    let raf = 0;
    const bouger = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        const r = h.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5; const y = (e.clientY - r.top) / r.height - 0.5;
        h.style.setProperty('--rx', String((-y * 6).toFixed(2))); h.style.setProperty('--ry', String((x * 8).toFixed(2)));
      });
    };
    h.addEventListener('pointermove', bouger);
    return () => { h.removeEventListener('pointermove', bouger); if (raf) window.cancelAnimationFrame(raf); };
  }, [fige, c.fxInclinaison]);

  // ── Confettis qui éclatent (clic sur la photo, la bulle ou le bouton) ──
  const panneauHero = useRef<HTMLDivElement>(null);
  const [rafales, setRafales] = useState<{ id: number; x: number; y: number }[]>([]);
  const compteurRafale = useRef(0);
  const minuteries = useRef<number[]>([]);
  const lancer = (x: number, y: number) => {
    if (fige || !c.fxConfettis) return;
    const id = ++compteurRafale.current;
    setRafales(r => r.slice(-5).concat([{ id, x, y }]));
    const t = window.setTimeout(() => setRafales(r => r.filter(z => z.id !== id)), 1600);
    minuteries.current.push(t);
  };
  const lancerDepuis = (e: React.MouseEvent<HTMLElement>) => {
    const p = panneauHero.current; if (!p) return;
    const r = p.getBoundingClientRect();
    lancer(e.clientX ? e.clientX - r.left : r.width / 2, e.clientX ? e.clientY - r.top : r.height / 2);
  };
  useEffect(() => {
    if (isPreview || fige || !c.fxConfettis) return undefined;
    const t = window.setTimeout(() => {
      const p = panneauHero.current; if (!p) return;
      const r = p.getBoundingClientRect();
      lancer(r.width * (hautLarge ? 0.5 : 0.5), r.height * 0.45);
    }, 900);
    return () => window.clearTimeout(t);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { minuteries.current.forEach(t => window.clearTimeout(t)); }, []);

  // ── Bulle qui change de message ──
  const bulles = c.bulles;
  const [bulleIdx, setBulleIdx] = useState(0);
  useEffect(() => {
    if (fige || !c.fxBulle || bulles.length < 2) return undefined;
    const t = window.setInterval(() => setBulleIdx(i => (i + 1) % bulles.length), 3200);
    return () => window.clearInterval(t);
  }, [fige, c.fxBulle, bulles.length]);
  const bulleTexte = bulles.length ? bulles[bulleIdx % bulles.length] : '';

  // ── Données affichées ──
  const themes = c.themes.filter(x => x.nom);
  const forfaits = c.forfaits.filter(x => x.nom);
  const options = c.options;
  const galerie = c.galerie.filter(x => x.photo);
  const etapes = c.etapes.filter(x => x.titre);
  const equipe = c.equipe.filter(x => x.nom);
  const avis = c.avis.filter(a => a.citation && a.nom);
  const faq = c.faq.filter(f => f.question);
  const chiffres = c.chiffres.filter(x => x.valeur || x.nom);
  const bandeau = lignes(c.bandeau, 8, 40);
  const horaires = lignes(c.horaires, 8, 60);
  const liens = c.liens.map(l => ({ nom: l.nom.trim(), url: lienWeb(l.url) })).filter(l => l.nom && l.url);
  const adresse = c.adresse.trim();
  const zone = c.zone.trim();
  const mention = c.mention.trim();
  const datesPrises = lignes(c.datesPrises, 200, 12).filter(d => /^\d{4}-\d{2}-\d{2}$/.test(d));
  const categories = themes.map(t => t.categorie.trim()).filter((v, i, a) => v && a.indexOf(v) === i);

  const voir: Record<SectionFe, boolean> = {
    themes: c.sections.themes && themes.length > 0,
    forfaits: c.sections.forfaits && forfaits.length > 0,
    fete: c.sections.fete,
    galerie: c.sections.galerie && galerie.length > 0,
    etapes: c.sections.etapes && etapes.length > 0,
    equipe: c.sections.equipe && equipe.length > 0,
    avis: c.sections.avis && avis.length > 0,
    faq: c.sections.faq && faq.length > 0,
    contact: c.sections.contact,
  };
  const FONDS: Record<SectionFe, string> = { themes: creme, forfaits: lilasPale, fete: citronPale, galerie: creme, etapes: pechePale, equipe: creme, avis: lilasPale, faq: creme, contact: pechePale };
  const ORDRE: [SectionFe, string][] = [
    ['themes', 'Thèmes'], ['forfaits', 'Formules'], ['fete', 'Ma fête'], ['galerie', 'Photos'], ['etapes', 'Étapes'], ['equipe', 'Équipe'], ['avis', 'Avis'], ['faq', 'FAQ'], ['contact', 'Contact'],
  ];
  const PRIORITE = ['themes', 'forfaits', 'fete', 'galerie', 'contact'];
  const menu = ORDRE.filter(([id]) => voir[id]);
  const navDesktop: [string, string][] = ([['accueil', 'Accueil']] as [string, string][]).concat(menu.filter(([id]) => PRIORITE.indexOf(id) >= 0)).slice(0, 5);
  const visibles = menu.map(m => m[0]);
  // Couleur de la section d'avant (pour la bordure festonnée)
  const fondAvant = (id: SectionFe) => { const i = visibles.indexOf(id); return i <= 0 ? lilas : FONDS[visibles[i - 1]]; };
  const aReservation = !!(reservationActive && siteId);
  const allerFete = () => aller(voir.fete ? 'fete' : voir.contact ? 'contact' : 'accueil');

  const [actif, setActif] = useState('accueil');
  const menuIds = menu.map(m => m[0]).join(',');
  useEffect(() => {
    const el = racine.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const o = new IntersectionObserver(es => { es.forEach(e => { if (e.isIntersecting) setActif(String((e.target as HTMLElement).getAttribute('data-ancre'))); }); }, { rootMargin: '-45% 0px -50% 0px' });
    Array.prototype.forEach.call(el.querySelectorAll('[data-ancre]'), (n: Element) => o.observe(n));
    return () => o.disconnect();
  }, [racine, menuIds]);

  const themeAddon = { primary: encre, primaryText: surEncre, bg: '#ffffff', cardBg: creme, border: rgba(encre, 0.28), text: encre, textDim: doux, fontTitre: TITRE, fontTexte: CORPS };

  // ── Ma fête (choix du visiteur) ──
  const [leTheme, setLeTheme] = useState('');
  const [laFormule, setLaFormule] = useState('');
  const [nb, setNb] = useState(10);
  const [lesOptions, setLesOptions] = useState<string[]>([]);
  const [laDate, setLaDate] = useState('');
  const nbEnfants = Math.max(1, Math.min(c.enfantsMax, nb));
  const basculerOption = (o: string) => setLesOptions(l => (l.indexOf(o) >= 0 ? l.filter(x => x !== o) : l.concat([o])));
  const resume: { cle: string; label: string; valeur: string }[] = [];
  if (leTheme) resume.push({ cle: 'theme', label: 'Thème', valeur: leTheme });
  if (laFormule) resume.push({ cle: 'formule', label: 'Formule', valeur: laFormule });
  resume.push({ cle: 'nb', label: 'Enfants', valeur: String(nbEnfants) });
  if (lesOptions.length) resume.push({ cle: 'options', label: 'Activités', valeur: lesOptions.join(', ') });
  if (laDate) resume.push({ cle: 'date', label: 'Date', valeur: dateLongue(laDate) });
  const aChoisi = !!(leTheme || laFormule || lesOptions.length || laDate);
  const toutEffacer = () => { setLeTheme(''); setLaFormule(''); setLesOptions([]); setLaDate(''); setNb(10); };

  // ── Recherche de thèmes ──
  const [recherche, setRecherche] = useState('');
  const [filtre, setFiltre] = useState('');
  const requete = recherche.trim().toLowerCase();
  const themesVus = themes.filter(t => (!filtre || t.categorie.trim() === filtre) && (!requete || `${t.nom} ${t.texte} ${t.categorie} ${t.ages}`.toLowerCase().indexOf(requete) >= 0));
  const chercher = (v: string) => { setRecherche(v.slice(0, 40)); if (v.trim() && voir.themes) aller('themes'); };

  const aujourdhui = (() => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; })();
  const champsContact = [
    { id: 'nom', type: 'text' as const, label: 'Ton nom (parent ou responsable)', requis: true },
    { id: 'email', type: 'email' as const, label: 'Courriel', requis: true },
    { id: 'telephone', type: 'tel' as const, label: 'Téléphone' },
    ...(c.occasions.length ? [{ id: 'occasion', type: 'select' as const, label: 'Occasion', options: c.occasions }] : []),
    ...(c.lieux.length ? [{ id: 'lieu', type: 'select' as const, label: 'Où aura lieu la fête ?', options: c.lieux }] : []),
    { id: 'age', type: 'text' as const, label: 'Âge de l’enfant fêté' },
    { id: 'message', type: 'textarea' as const, label: 'Dis-nous ce que tu imagines', requis: true, largeurPleine: true },
  ];
  const composerContact = (form: Record<string, string>) => {
    const l: string[] = [];
    if (form.occasion) l.push(`Occasion : ${form.occasion}`);
    if (form.lieu) l.push(`Lieu : ${form.lieu}`);
    if (form.age) l.push(`Âge de l’enfant : ${form.age}`);
    resume.forEach(r => l.push(`${r.label} : ${r.valeur}`));
    l.push('', form.message || '');
    return { sujet: `Demande de fête — ${leTheme || form.occasion || 'Fête d’enfants'}`.slice(0, 190), message: l.join('\n').slice(0, 4900) };
  };

  // ── WhatsApp ──
  const wa = c.whatsapp.trim();
  const waChiffres = wa.replace(/\D/g, '');
  const lienWhatsapp = !wa ? '' : (/^[+\d\s().-]+$/.test(wa) && waChiffres.length >= 8 && waChiffres.length <= 15)
    ? `https://wa.me/${waChiffres}${c.messageWhatsapp ? `?text=${encodeURIComponent(c.messageWhatsapp)}` : ''}`
    : lienWeb(wa);

  const [faqOuverte, setFaqOuverte] = useState<number>(-1);
  const secPad = mobile ? '72px 16px 56px' : '110px 40px 84px';
  const classeRacine = ['fe', fige ? 'fe-fige' : '', avecRev ? 'fe-avecrev' : ''].filter(Boolean).join(' ');
  const nombreAnime = c.fxCompteur && !fige;
  const pois = c.fxPois;

  const bouton = (creux = false): React.CSSProperties => ({
    fontFamily: TITRE, fontWeight: 700, fontSize: px(mobile ? 15 : 16.5), cursor: 'pointer', padding: mobile ? '13px 24px' : '15px 30px', borderRadius: 99,
    border: creux ? `2.5px solid ${melange(peche, encre, 0.3)}` : `2.5px solid ${encre}`, background: creux ? 'transparent' : encre, color: creux ? encre : surEncre,
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 10, textDecoration: 'none', lineHeight: 1.15,
  });
  const titreSection = (surtitre: string, t: string, intro: string) => (
    <div className="fe-rev" style={{ position: 'relative', zIndex: 1, marginBottom: mobile ? 32 : 50, maxWidth: 780, marginLeft: 'auto', marginRight: 'auto', textAlign: 'center' }}>
      <p style={{ margin: 0, display: 'inline-block', background: citron, color: encre, fontWeight: 800, fontSize: 13, letterSpacing: 2, textTransform: 'uppercase', padding: '5px 16px', borderRadius: 99, transform: 'rotate(-2deg)' }}>{surtitre}</p>
      <h2 style={{ margin: '18px 0 0', fontFamily: TITRE, fontWeight: 700, fontSize: px(mobile ? 34 : 52), lineHeight: 1.1, color: encre, overflowWrap: 'anywhere' }}>{t}</h2>
      {intro && <p style={{ margin: '16px 0 0', fontSize: mobile ? 16 : 18, lineHeight: 1.7, color: doux }}>{intro}</p>}
    </div>
  );
  const etoiles = (n: number) => <span aria-label={`${n} étoiles sur 5`} style={{ color: etoile, letterSpacing: 3, fontSize: 19 }}>{'★'.repeat(n)}<span style={{ opacity: 0.25 }}>{'★'.repeat(5 - n)}</span></span>;
  const puce = (actifP: boolean): React.CSSProperties => ({
    fontFamily: CORPS, fontWeight: 800, fontSize: 14.5, padding: '9px 18px', cursor: 'pointer', borderRadius: 99, border: `2.5px solid ${encre}`,
    background: actifP ? encre : '#ffffff', color: actifP ? surEncre : encre, textAlign: 'left',
  });
  const etiquette: React.CSSProperties = { display: 'inline-block', fontSize: 12.5, fontWeight: 800, letterSpacing: 0.4, color: encre, background: melange(lilas, '#ffffff', 0.55), borderRadius: 99, padding: '4px 12px' };
  const feston = (id: SectionFe) => (
    <div aria-hidden="true" style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 13, backgroundImage: `radial-gradient(circle at 12px 0, ${fondAvant(id)} 12px, transparent 12.6px)`, backgroundSize: '24px 13px', backgroundRepeat: 'repeat-x', zIndex: 2 }} />
  );
  const section = (id: SectionFe, largeurMax: number, enfants: React.ReactNode) => (
    <section data-ancre={id} style={{ position: 'relative', background: FONDS[id], padding: secPad }}>
      {feston(id)}
      {pois && <Pois n={mobile ? 10 : 16} couleurs={couleursPois} actif={!fige} />}
      <div style={{ position: 'relative', zIndex: 1, maxWidth: largeurMax, margin: '0 auto' }}>{enfants}</div>
    </section>
  );

  const logo = (
    <span aria-hidden="true" style={{ position: 'relative', width: mobile ? 40 : 46, height: mobile ? 40 : 46, borderRadius: '48% 52% 50% 50%', background: lilas, border: `2.5px solid ${encre}`, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontFamily: TITRE, fontWeight: 800, fontSize: mobile ? 18 : 21, color: encre }}>
      {(c.nom.trim().charAt(0) || 'P').toUpperCase()}
      <span style={{ position: 'absolute', right: -4, bottom: -2, width: 10, height: 10, background: lilas, borderRight: `2.5px solid ${encre}`, borderBottom: `2.5px solid ${encre}`, transform: 'rotate(45deg) skew(10deg, 10deg)', clipPath: 'polygon(100% 0, 100% 100%, 0 100%)' }} />
    </span>
  );
  const champRecherche = (largeurChamp: number | string) => (
    <label style={{ position: 'relative', display: 'block', width: largeurChamp }}>
      <span className="fe-sr">Rechercher un thème</span>
      <span aria-hidden="true" style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', fontSize: 14 }}>🔍</span>
      <input type="search" value={recherche} onChange={e => chercher(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && voir.themes) { e.preventDefault(); aller('themes'); } }} placeholder="Chercher un thème" maxLength={40}
        style={{ width: '100%', height: 38, borderRadius: 10, border: `2px solid ${encre}`, background: '#ffffff', color: encre, fontFamily: CORPS, fontWeight: 700, fontSize: 14, padding: '0 12px 0 34px', outline: 'none' }} />
    </label>
  );
  const lienNav = ([id, nom]: [string, string]) => (
    <button key={id} type="button" onClick={() => aller(id)} aria-current={actif === id ? 'true' : undefined} className="fe-nav"
      style={{ background: actif === id ? citron : 'transparent', border: 'none', borderRadius: 99, cursor: 'pointer', color: encre, fontFamily: CORPS, fontWeight: 800, fontSize: 15, padding: '8px 14px', whiteSpace: 'nowrap' }}>{nom}</button>
  );

  const tailleTitre = px(Math.round(Math.max(28, Math.min(46, Math.min(largeur, 1300) * (mobile ? 0.085 : 0.034)))));
  const hautPhoto = hautLarge ? 440 : mobile ? 300 : 380;
  const eclats = ['#b9a6f2', '#ffc2a1', '#ffe86b', rose, '#ffffff'];

  const blocBulle = bulleTexte && (
    <button type="button" onClick={lancerDepuis} aria-label="Lancer des confettis"
      style={{ position: 'relative', width: hautLarge ? 160 : mobile ? 112 : 136, height: hautLarge ? 160 : mobile ? 112 : 136, borderRadius: '50%', background: lilas, border: 'none', padding: 0, cursor: c.fxConfettis ? 'pointer' : 'default', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
      <span aria-hidden="true" style={{ position: 'absolute', inset: 8, borderRadius: '50%', border: `2.5px dashed ${rgba(encre, 0.7)}` }} />
      <span aria-hidden="true" style={{ position: 'absolute', left: '14%', bottom: '-6%', width: 26, height: 26, background: lilas, clipPath: 'polygon(0 0, 100% 0, 0 100%)', transform: 'rotate(-10deg)' }} />
      <span key={bulleIdx} className={fige ? undefined : 'fe-pop'} style={{ position: 'relative', zIndex: 1, whiteSpace: 'pre-line', fontFamily: TITRE, fontWeight: 800, fontSize: px(hautLarge ? 26 : mobile ? 18 : 22), lineHeight: 1.1, color: encre, textAlign: 'center', padding: '0 12px', overflowWrap: 'anywhere' }}>{bulleTexte}</span>
    </button>
  );

  const reseaux = (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, alignItems: hautLarge ? 'flex-end' : 'flex-start' }}>
      {liens.length > 0 && (
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: hautLarge ? 'flex-end' : 'flex-start' }}>
          {liens.slice(0, 4).map((l, i) => (
            <a key={i} href={l.url} target="_blank" rel="noopener noreferrer" aria-label={l.nom} title={l.nom} className="fe-lien"
              style={{ width: 36, height: 36, borderRadius: '50%', background: [rose, lilas, citron, peche][i % 4], display: 'inline-flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none', fontWeight: 800, fontSize: 15, color: encre }}>{l.nom.charAt(0).toUpperCase()}</a>
          ))}
        </div>
      )}
      {c.courriel.trim() && <a href={`mailto:${c.courriel.trim()}`} className="fe-lien" style={{ fontWeight: 700, fontSize: 14.5, textDecoration: 'none', overflowWrap: 'anywhere' }}>{c.courriel.trim()}</a>}
      {!c.courriel.trim() && c.telephone.trim() && <a href={lienTel(c.telephone)} className="fe-lien" style={{ fontWeight: 700, fontSize: 14.5, textDecoration: 'none' }}>{c.telephone.trim()}</a>}
    </div>
  );

  return (
    <div ref={racine} className={classeRacine}
      style={{ position: 'relative', fontFamily: CORPS, color: encre, background: creme, overflowX: 'clip', overflowWrap: 'break-word', minHeight: isPreview ? 700 : '100vh' } as React.CSSProperties}>
      <link rel="stylesheet" href={`https://fonts.googleapis.com/css2?family=${police.lien}&family=Nunito:wght@400;600;700;800&display=swap`} />
      <style>{`
        .fe *, .fe *::before, .fe *::after { box-sizing: border-box; }
        .fe a { color: inherit; }
        .fe .fe-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
        .fe button:focus-visible, .fe a:focus-visible, .fe input:focus-visible, .fe [role="button"]:focus-visible { outline: 3px solid ${encre}; outline-offset: 3px; }
        .fe.fe-avecrev .fe-rev { opacity: 0; transform: translateY(26px); }
        .fe.fe-avecrev .fe-rev.fe-vu { opacity: 1; transform: none; transition: opacity .8s ease var(--d, 0s), transform .9s cubic-bezier(.2,.8,.2,1) var(--d, 0s); }
        .fe .fe-bouton { transition: transform .2s cubic-bezier(.3,1.6,.5,1), box-shadow .2s; }
        .fe .fe-bouton:hover { transform: translateY(-3px) rotate(-1deg); box-shadow: 0 10px 22px ${rgba(encre, 0.22)}; }
        .fe .fe-bouton:active { transform: translateY(1px); }
        .fe .fe-nav:hover { background: ${melange(citron, '#ffffff', 0.4)} !important; }
        .fe .fe-lien:hover { opacity: .7; }
        .fe .fe-photo { transform: perspective(1000px) rotateX(calc(var(--rx, 0) * 1deg)) rotateY(calc(var(--ry, 0) * 1deg)); transition: transform .35s ease-out; }
        .fe .fe-pois { animation: fe-flotte 7s ease-in-out infinite; }
        @keyframes fe-flotte { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-12px); } }
        .fe .fe-pop { display: inline-block; animation: fe-pop .55s cubic-bezier(.3,1.7,.5,1) both; }
        @keyframes fe-pop { 0% { transform: scale(.5) rotate(-6deg); opacity: 0; } 100% { transform: none; opacity: 1; } }
        .fe .fe-trace { stroke-dasharray: 1; stroke-dashoffset: 1; animation: fe-trace 2.2s .8s ease forwards; }
        @keyframes fe-trace { to { stroke-dashoffset: 0; } }
        .fe .fe-rafale i { position: absolute; width: 9px; height: 15px; border-radius: 2px; background: var(--c); animation: fe-eclat 1.4s cubic-bezier(.1,.7,.3,1) forwards; }
        .fe .fe-rafale i:nth-child(3n) { border-radius: 50%; width: 10px; height: 10px; }
        .fe .fe-rafale i:nth-child(5n) { width: 5px; height: 18px; }
        @keyframes fe-eclat { 0% { opacity: 1; transform: translate(0, 0) rotate(0deg); } 65% { opacity: 1; transform: translate(var(--tx), var(--ty)) rotate(var(--r)); } 100% { opacity: 0; transform: translate(var(--tx), calc(var(--ty) + 100px)) rotate(calc(var(--r) * 1.7)); } }
        .fe .fe-carte { transition: transform .3s cubic-bezier(.3,1.5,.5,1), box-shadow .3s; }
        .fe .fe-carte:hover { transform: translateY(-5px) rotate(-.6deg); box-shadow: 0 16px 30px ${rgba(encre, 0.16)}; }
        .fe .fe-polaroid { transition: transform .4s cubic-bezier(.3,1.5,.5,1), box-shadow .3s; }
        .fe .fe-polaroid:hover { transform: rotate(0deg) scale(1.05) !important; box-shadow: 0 20px 34px ${rgba(encre, 0.22)}; z-index: 3; }
        .fe .fe-marq { display: flex; width: max-content; animation: fe-defile 36s linear infinite; }
        @keyframes fe-defile { to { transform: translateX(-50%); } }
        .fe .fe-entre { animation: fe-entre .4s ease both; }
        @keyframes fe-entre { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
        .fe .fe-faq-q { width: 100%; text-align: left; background: none; border: none; cursor: pointer; display: flex; justify-content: space-between; align-items: center; gap: 16px; padding: 18px 20px; font-family: ${TITRE}; font-weight: 700; color: ${encre}; font-size: ${px(mobile ? 16.5 : 19)}px; }
        .fe .fe-plus { transition: transform .25s; flex-shrink: 0; width: 32px; height: 32px; border-radius: 50%; background: ${citron}; color: ${encre}; display: inline-flex; align-items: center; justify-content: center; font-weight: 800; font-size: 20px; line-height: 1; }
        .fe .fe-lien-pas:hover { text-decoration: underline; }
        .fe.fe-fige *, .fe.fe-fige *::before, .fe.fe-fige *::after { animation: none !important; }
        .fe.fe-fige .fe-trace { stroke-dashoffset: 0 !important; }
        .fe.fe-fige .fe-photo, .fe.fe-fige .fe-carte, .fe.fe-fige .fe-polaroid { transition: none !important; }
        .fe.fe-fige .fe-rev { opacity: 1 !important; transform: none !important; }
        .fe.fe-fige .fe-marq { width: auto; flex-wrap: wrap; justify-content: center; }
        .fe.fe-fige .fe-marq .fe-copie { display: none; }
        @media (prefers-reduced-motion: reduce) {
          .fe *, .fe *::before, .fe *::after { animation: none !important; transition: none !important; }
          .fe .fe-trace { stroke-dashoffset: 0 !important; }
          .fe .fe-rev { opacity: 1 !important; transform: none !important; }
        }
      `}</style>

      {/* ── MENU (barre pêche flottante) ── */}
      <nav aria-label="Menu principal" style={{ position: isPreview ? 'sticky' : 'fixed', top: 0, left: 0, right: 0, zIndex: 60, padding: mobile ? '8px 10px 0' : '12px 20px 0', pointerEvents: 'none' }}>
        <div style={{ pointerEvents: 'auto', maxWidth: 1180, margin: '0 auto', background: pechePale, borderRadius: 18, border: `2px solid ${encre}`, boxShadow: `0 8px 24px ${rgba(encre, 0.14)}` }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, minHeight: mobile ? 58 : 66, padding: mobile ? '0 12px' : '0 20px' }}>
            <button type="button" onClick={() => { setMenuOuvert(false); racine.current?.scrollIntoView({ behavior: fige ? 'auto' : 'smooth', block: 'start' }); }}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: encre, fontFamily: TITRE, padding: 0, display: 'flex', alignItems: 'center', gap: 12, minWidth: 0, textAlign: 'left' }}>
              {logo}
              <span style={{ fontWeight: 800, fontSize: px(mobile ? 19 : 22), whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{c.nom}</span>
            </button>
            {!navCompact && <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>{navDesktop.map(lienNav)}</div>}
            {!navCompact && rechercheNav && voir.themes && champRecherche(190)}
            {navCompact && (
              <button type="button" aria-label={menuOuvert ? 'Fermer le menu' : 'Ouvrir le menu'} aria-expanded={menuOuvert} onClick={() => setMenuOuvert(o => !o)}
                style={{ background: 'transparent', border: 'none', width: 46, height: 42, cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 5, flexShrink: 0 }}>
                {[0, 1, 2].map(i => <span key={i} style={{ display: 'block', width: 26, height: 3, background: encre, borderRadius: 2 }} />)}
              </button>
            )}
          </div>
          {navCompact && menuOuvert && (
            <div style={{ borderTop: `2px dashed ${bord}`, padding: '10px 16px 18px', display: 'flex', flexDirection: 'column', maxHeight: '72vh', overflowY: 'auto' }}>
              {voir.themes && <div style={{ margin: '4px 0 8px' }}>{champRecherche('100%')}</div>}
              {([['accueil', 'Accueil']] as [string, string][]).concat(menu).map(([id, nom]) => (
                <button key={id} type="button" onClick={() => aller(id)}
                  style={{ textAlign: 'left', background: 'none', border: 'none', borderBottom: `1px solid ${bord}`, cursor: 'pointer', color: encre, fontFamily: CORPS, fontWeight: 800, fontSize: 16.5, padding: '14px 4px' }}>{actif === id ? '🎈 ' : ''}{nom}</button>
              ))}
              {c.boutonPrincipal && <button type="button" className="fe-bouton" onClick={() => { setMenuOuvert(false); allerFete(); }} style={{ ...bouton(), marginTop: 16 }}>{c.boutonPrincipal}</button>}
            </div>
          )}
        </div>
      </nav>
      {!isPreview && <div style={{ height: mobile ? 66 : 78, background: citronPale }} />}

      {/* ── ACCUEIL ── */}
      <header ref={accueil} data-ancre="accueil" style={{ position: 'relative', overflow: 'hidden', background: `linear-gradient(180deg, ${citronPale} 0%, ${citronPale} 78%, ${lilas} 78%, ${lilas} 100%)`, padding: mobile ? '16px 12px 44px' : '28px 28px 64px', marginTop: isPreview ? -66 : 0, paddingTop: isPreview ? (mobile ? 76 : 92) : undefined } as React.CSSProperties}>
        <div ref={panneauHero} style={{ position: 'relative', maxWidth: 1180, margin: '0 auto', background: creme, borderRadius: 22, boxShadow: `0 26px 60px ${rgba(encre, 0.18)}`, overflow: 'hidden' }}>
          {pois && <Pois n={30} couleurs={couleursPois} actif={!fige} />}
          <div style={{ position: 'relative', zIndex: 1, display: 'grid', gridTemplateColumns: hautLarge ? 'minmax(0, 1fr) minmax(0, 0.92fr) minmax(0, 0.62fr)' : 'minmax(0, 1fr)', gap: hautLarge ? 30 : 26, padding: mobile ? '26px 16px 30px' : hautLarge ? '44px 40px 40px' : '36px 32px 36px', alignItems: 'stretch' }}>
            {/* texte à gauche */}
            <div style={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: 18, justifyContent: 'center' }}>
              <div style={{ background: lilas, borderRadius: 16, padding: mobile ? '16px 20px' : '20px 28px' }}>
                <p style={{ margin: 0, fontWeight: 800, fontSize: mobile ? 12 : 13, letterSpacing: 2, textTransform: 'uppercase', opacity: 0.8 }}>{c.surtitre}</p>
                <h1 style={{ margin: '6px 0 0', fontFamily: TITRE, fontWeight: 800, fontSize: tailleTitre, lineHeight: 1.08, overflowWrap: 'anywhere' }}>{c.titre}</h1>
              </div>
              <div style={{ background: pechePale, borderRadius: 16, padding: mobile ? '18px 20px' : '24px 28px' }}>
                {c.sousTitre && <h2 style={{ margin: 0, fontFamily: TITRE, fontWeight: 700, fontSize: px(mobile ? 19 : 22) }}>{c.sousTitre}</h2>}
                {c.intro && <p style={{ margin: c.sousTitre ? '10px 0 0' : 0, fontSize: mobile ? 15 : 16, lineHeight: 1.7, color: doux }}>{c.intro}</p>}
              </div>
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
                {c.boutonPrincipal && <button type="button" className="fe-bouton" style={bouton(true)} onClick={e => { lancerDepuis(e); allerFete(); }}>{c.boutonPrincipal}</button>}
                {c.boutonSecondaire && voir.themes && <button type="button" className="fe-bouton" style={{ ...bouton(), fontSize: px(mobile ? 14 : 15) }} onClick={() => aller('themes')}>{c.boutonSecondaire}</button>}
              </div>
              {c.fxBoutonCalme && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <button type="button" onClick={changerCalme} role="switch" aria-checked={!calme} aria-label="Effets visuels"
                    style={{ position: 'relative', width: 54, height: 30, borderRadius: 99, border: `2.5px solid ${encre}`, background: calme ? '#ffffff' : citron, cursor: 'pointer', padding: 0, flexShrink: 0 }}>
                    <span aria-hidden="true" style={{ position: 'absolute', top: 2.5, left: calme ? 3 : 25, width: 20, height: 20, borderRadius: '50%', background: encre, transition: 'left .2s' }} />
                  </button>
                  <span style={{ fontSize: 13.5, fontWeight: 700, opacity: 0.75 }}>Effets {calme ? 'calmes' : 'actifs'}</span>
                </div>
              )}
            </div>

            {/* photo au centre */}
            <div style={{ minWidth: 0, position: 'relative', order: hautLarge ? 0 : -1 }}>
              <div className="fe-photo" style={{ position: 'relative', margin: hautLarge ? '0' : '0 auto', maxWidth: hautLarge ? 'none' : 460 }}>
                <button type="button" onClick={lancerDepuis} aria-label="Lancer des confettis"
                  style={{ display: 'block', width: '100%', padding: 0, border: '9px solid #ffffff', borderRadius: 22, background: lilas, cursor: c.fxConfettis ? 'pointer' : 'default', overflow: 'hidden', height: hautPhoto, position: 'relative', boxShadow: `0 18px 36px ${rgba(encre, 0.2)}, 12px 12px 0 ${citron}` }}>
                  {c.photoAccueil
                    ? <img src={c.photoAccueil} alt="" loading="eager" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                    : <span aria-hidden="true" style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 96 }}>🎉</span>}
                </button>
                {c.fxConfettis && !fige && c.indiceConfettis && (
                  <span aria-hidden="true" style={{ position: 'absolute', left: '50%', bottom: -14, transform: 'translateX(-50%) rotate(-2deg)', background: citron, color: encre, fontWeight: 800, fontSize: 13.5, padding: '6px 16px', borderRadius: 99, whiteSpace: 'nowrap', boxShadow: `0 6px 14px ${rgba(encre, 0.18)}` }}>✨ {c.indiceConfettis}</span>
                )}
                {!hautLarge && blocBulle && <div style={{ position: 'absolute', right: mobile ? -4 : -14, top: mobile ? -30 : -34, zIndex: 3 }}>{blocBulle}</div>}
              </div>
            </div>

            {/* bulle, flèche et coordonnées à droite */}
            <div style={{ minWidth: 0, display: hautLarge ? 'flex' : 'block', flexDirection: 'column', justifyContent: 'space-between', alignItems: 'flex-end', gap: 16 }}>
              {hautLarge && (
                <div style={{ position: 'relative', width: '100%', display: 'flex', justifyContent: 'center', paddingTop: 6 }}>
                  {blocBulle}
                  <svg aria-hidden="true" viewBox="0 0 130 150" width="110" height="128" style={{ position: 'absolute', left: -16, top: 128, overflow: 'visible' }}>
                    <path className="fe-trace" pathLength={1} d="M 96 6 C 150 30, 120 96, 70 84 C 32 76, 40 38, 70 52 C 96 66, 70 112, 22 128" fill="none" stroke={encre} strokeWidth="2.6" strokeLinecap="round" />
                    <path className="fe-trace" pathLength={1} d="M 40 118 L 22 128 L 42 140" fill="none" stroke={encre} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
              )}
              <div style={{ width: hautLarge ? 'auto' : '100%', marginTop: hautLarge ? 0 : 6 }}>{reseaux}</div>
            </div>
          </div>
          {/* confettis */}
          <div aria-hidden="true" style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden', zIndex: 5 }}>
            {rafales.map(r => (
              <span key={r.id} className="fe-rafale" style={{ position: 'absolute', left: r.x, top: r.y }}>
                {Array.from({ length: 34 }).map((_, i) => {
                  const a = ((i * 137.5 + r.id * 40) % 360) * (Math.PI / 180);
                  const dist = 70 + ((i * 53) % 150);
                  return <i key={i} style={{ ['--tx' as any]: `${Math.round(Math.cos(a) * dist)}px`, ['--ty' as any]: `${Math.round(Math.sin(a) * dist - 40)}px`, ['--r' as any]: `${(i * 67) % 540}deg`, ['--c' as any]: eclats[i % eclats.length] }} />;
                })}
              </span>
            ))}
          </div>
        </div>
      </header>

      {/* ── BANDEAU DÉFILANT ── */}
      {c.fxBandeau && bandeau.length > 0 && (
        <div aria-hidden="true" style={{ background: lilas, overflow: 'hidden', position: 'relative' }}>
          <div className="fe-marq" style={{ padding: '15px 0', color: encre, fontFamily: TITRE, fontWeight: 700, fontSize: px(mobile ? 16 : 19) }}>
            {[0, 1].map(copie => (
              <div key={copie} className={copie ? 'fe-copie' : undefined} style={{ display: 'flex', flexShrink: 0 }}>
                {bandeau.concat(bandeau).map((t, i) => <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: 22, paddingRight: 22, whiteSpace: 'nowrap' }}>{t}<span style={{ color: '#ffffff' }}>✦</span></span>)}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── CHIFFRES ── */}
      {chiffres.length > 0 && (
        <div style={{ position: 'relative', background: creme, padding: mobile ? '54px 16px 10px' : '84px 40px 14px' }}>
          <div style={{ maxWidth: 1100, margin: '0 auto', display: 'grid', gridTemplateColumns: mobile ? 'repeat(2, minmax(0, 1fr))' : `repeat(${chiffres.length}, minmax(0, 1fr))`, gap: mobile ? 16 : 24 }}>
            {chiffres.map((x, i) => (
              <div key={i} className="fe-rev" style={{ minWidth: 0, textAlign: 'center', padding: mobile ? '20px 8px' : '28px 12px', background: [lilasPale, pechePale, citronPale, lilasPale][i % 4], borderRadius: 24 }}>
                <p style={{ margin: 0, fontFamily: TITRE, fontWeight: 800, fontSize: px(mobile ? 34 : 50), lineHeight: 1.05, fontVariantNumeric: 'tabular-nums' }}><Compte valeur={x.valeur} actif={nombreAnime} /></p>
                <p style={{ margin: '8px 0 0', fontSize: mobile ? 14 : 16, fontWeight: 700, color: doux }}>{x.nom}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── THÈMES ── */}
      {voir.themes && section('themes', 1200, (
        <>
          {titreSection('Thèmes', c.titreThemes, c.texteThemes)}
          <div className="fe-rev" style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center', alignItems: 'center', marginBottom: mobile ? 26 : 36 }} role="group" aria-label="Filtrer les thèmes">
            {categories.length > 1 && <button type="button" aria-pressed={filtre === ''} onClick={() => setFiltre('')} style={puce(filtre === '')}>Tous</button>}
            {categories.length > 1 && categories.map(k => <button key={k} type="button" aria-pressed={filtre === k} onClick={() => setFiltre(k)} style={puce(filtre === k)}>{k}</button>)}
            {(!rechercheNav || navCompact) && <div style={{ width: mobile ? '100%' : 230 }}>{champRecherche('100%')}</div>}
          </div>
          {requete && (
            <p style={{ textAlign: 'center', margin: '-8px 0 24px', fontWeight: 700 }}>Résultats pour « {recherche.trim()} » : {themesVus.length}
              {' '}<button type="button" onClick={() => setRecherche('')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: encre, textDecoration: 'underline', fontFamily: CORPS, fontWeight: 800, fontSize: 15 }}>effacer</button></p>
          )}
          {themesVus.length === 0 && <p style={{ textAlign: 'center', fontSize: 17, color: doux }}>Aucun thème ne correspond. Écris-nous ton idée : on peut créer un thème sur mesure !</p>}
          <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'repeat(auto-fit, minmax(300px, 1fr))', gap: mobile ? 22 : 28 }}>
            {themesVus.map((t, i) => {
              const choisi = leTheme === t.nom;
              const teinte = [lilas, peche, citron, rose][i % 4];
              return (
                <div key={`${t.nom}-${i}`} className="fe-rev" style={{ minWidth: 0, display: 'flex' }}>
                  <div className="fe-carte" style={{ width: '100%', display: 'flex', flexDirection: 'column', background: '#ffffff', borderRadius: 26, border: `3px solid ${choisi ? encre : 'transparent'}`, boxShadow: `0 10px 26px ${rgba(encre, 0.1)}`, overflow: 'hidden' }}>
                    <div style={{ position: 'relative', height: 170, background: teinte, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                      {t.photo ? <div style={{ position: 'absolute', inset: 0, backgroundImage: urlCss(t.photo), backgroundSize: 'cover', backgroundPosition: 'center' }} />
                        : <>
                          <span aria-hidden="true" style={{ position: 'absolute', width: 190, height: 190, borderRadius: '50%', background: rgba('#ffffff', 0.35), right: -50, top: -60 }} />
                          <span aria-hidden="true" style={{ fontSize: 76, position: 'relative' }}>{t.emoji || '🎉'}</span>
                        </>}
                      {t.ages && <span style={{ position: 'absolute', left: 14, top: 14, background: '#ffffff', borderRadius: 99, padding: '4px 12px', fontSize: 12.5, fontWeight: 800 }}>{t.ages}</span>}
                    </div>
                    <div style={{ padding: mobile ? '18px 18px 22px' : '20px 24px 26px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                      <h3 style={{ margin: 0, fontFamily: TITRE, fontWeight: 700, fontSize: px(22), lineHeight: 1.2 }}>{t.nom}</h3>
                      {t.texte && <p style={{ margin: '8px 0 0', fontSize: 15.5, lineHeight: 1.6, color: doux, flex: 1 }}>{t.texte}</p>}
                      <div style={{ marginTop: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
                        {t.categorie ? <span style={etiquette}>{t.categorie}</span> : <span />}
                        {voir.fete && (
                          <button type="button" className="fe-bouton" aria-pressed={choisi} onClick={() => { if (choisi) { allerFete(); } else { setLeTheme(t.nom); } }}
                            style={{ ...bouton(!choisi), padding: '9px 18px', fontSize: 14 }}>{choisi ? '✓ Choisi — voir ma fête' : c.boutonTheme}</button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      ))}

      {/* ── FORMULES ── */}
      {voir.forfaits && section('forfaits', 1150, (
        <>
          {titreSection('Formules', c.titreForfaits, c.texteForfaits)}
          <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : `repeat(auto-fit, minmax(290px, 1fr))`, gap: mobile ? 26 : 28, alignItems: 'stretch' }}>
            {forfaits.map((f, i) => {
              const vedette = !!f.badge;
              const choisie = laFormule === f.nom;
              return (
                <div key={i} className="fe-rev" style={{ minWidth: 0, display: 'flex' }}>
                  <div className="fe-carte" style={{ position: 'relative', width: '100%', display: 'flex', flexDirection: 'column', background: vedette ? encre : '#ffffff', color: vedette ? surEncre : encre, borderRadius: 28, padding: mobile ? '30px 22px 26px' : '38px 30px 32px', boxShadow: `0 12px 30px ${rgba(encre, 0.12)}`, border: `3px solid ${choisie ? citron : 'transparent'}` }}>
                    {vedette && <span style={{ position: 'absolute', top: -16, left: '50%', transform: 'translateX(-50%) rotate(-3deg)', background: citron, color: encre, fontWeight: 800, fontSize: 13.5, padding: '6px 18px', borderRadius: 99, whiteSpace: 'nowrap' }}>⭐ {f.badge}</span>}
                    <h3 style={{ margin: 0, fontFamily: TITRE, fontWeight: 700, fontSize: px(26) }}>{f.nom}</h3>
                    {f.pour && <p style={{ margin: '4px 0 0', fontSize: 15, opacity: 0.8 }}>{f.pour}</p>}
                    {f.prix && <p style={{ margin: '16px 0 0', fontFamily: TITRE, fontWeight: 800, fontSize: px(28), color: vedette ? citron : encre }}>{f.prix}</p>}
                    <ul style={{ listStyle: 'none', margin: '18px 0 0', padding: 0, display: 'grid', gap: 9, flex: 1 }}>
                      {lignes(f.inclus, 8, 90).map((x, k) => <li key={k} style={{ display: 'flex', gap: 10, fontSize: 15.5, lineHeight: 1.45 }}><span aria-hidden="true" style={{ color: vedette ? citron : lilas, fontWeight: 800 }}>✦</span><span>{x}</span></li>)}
                    </ul>
                    {voir.fete && (
                      <button type="button" className="fe-bouton" aria-pressed={choisie} onClick={() => { setLaFormule(f.nom); aller('fete'); }}
                        style={{ ...(vedette ? { ...bouton(), background: citron, color: encre, border: `2.5px solid ${citron}` } : bouton(true)), marginTop: 24, width: '100%' }}>{choisie ? '✓ Formule choisie' : c.boutonForfait}</button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      ))}

      {/* ── CONSTRUIS TA FÊTE ET CALENDRIER ── */}
      {voir.fete && section('fete', 1180, (
        <>
          {titreSection('Ma fête', c.titreFete, c.texteFete)}
          <div className="fe-rev" style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'minmax(0, 1.35fr) minmax(0, 0.8fr)', gap: mobile ? 22 : 28, alignItems: 'start' }}>
            <div style={{ minWidth: 0, background: '#ffffff', borderRadius: 28, padding: mobile ? '24px 18px' : '36px 34px', boxShadow: `0 12px 30px ${rgba(encre, 0.1)}` }}>
              {themes.length > 0 && (
                <div style={{ marginBottom: 28 }}>
                  <h3 style={{ margin: '0 0 12px', fontFamily: TITRE, fontWeight: 700, fontSize: px(21) }}><span aria-hidden="true" style={{ background: lilas, borderRadius: '50%', width: 28, height: 28, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 15, marginRight: 10 }}>1</span>Ton thème</h3>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {themes.map((t, i) => <button key={i} type="button" aria-pressed={leTheme === t.nom} onClick={() => setLeTheme(leTheme === t.nom ? '' : t.nom)} style={puce(leTheme === t.nom)}>{t.emoji ? `${t.emoji} ` : ''}{t.nom}</button>)}
                  </div>
                </div>
              )}
              {forfaits.length > 0 && (
                <div style={{ marginBottom: 28 }}>
                  <h3 style={{ margin: '0 0 12px', fontFamily: TITRE, fontWeight: 700, fontSize: px(21) }}><span aria-hidden="true" style={{ background: peche, borderRadius: '50%', width: 28, height: 28, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 15, marginRight: 10 }}>2</span>Ta formule</h3>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {forfaits.map((f, i) => <button key={i} type="button" aria-pressed={laFormule === f.nom} onClick={() => setLaFormule(laFormule === f.nom ? '' : f.nom)} style={puce(laFormule === f.nom)}>{f.nom}</button>)}
                  </div>
                </div>
              )}
              <div style={{ marginBottom: 28 }}>
                <h3 style={{ margin: '0 0 12px', fontFamily: TITRE, fontWeight: 700, fontSize: px(21) }}><span aria-hidden="true" style={{ background: citron, borderRadius: '50%', width: 28, height: 28, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 15, marginRight: 10 }}>3</span>Combien d’enfants ?</h3>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 14 }}>
                  <button type="button" aria-label="Un enfant de moins" onClick={() => setNb(Math.max(1, nbEnfants - 1))} style={{ width: 44, height: 44, borderRadius: '50%', border: `2.5px solid ${encre}`, background: '#ffffff', color: encre, fontWeight: 800, fontSize: 22, cursor: 'pointer' }}>−</button>
                  <span aria-live="polite" style={{ minWidth: 64, textAlign: 'center', fontFamily: TITRE, fontWeight: 800, fontSize: px(34) }}>{nbEnfants}</span>
                  <button type="button" aria-label="Un enfant de plus" onClick={() => setNb(Math.min(c.enfantsMax, nbEnfants + 1))} style={{ width: 44, height: 44, borderRadius: '50%', border: `2.5px solid ${encre}`, background: encre, color: surEncre, fontWeight: 800, fontSize: 22, cursor: 'pointer' }}>+</button>
                </div>
              </div>
              {options.length > 0 && (
                <div style={{ marginBottom: 28 }}>
                  <h3 style={{ margin: '0 0 12px', fontFamily: TITRE, fontWeight: 700, fontSize: px(21) }}><span aria-hidden="true" style={{ background: rose, borderRadius: '50%', width: 28, height: 28, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 15, marginRight: 10 }}>4</span>Les activités</h3>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {options.map((o, i) => <button key={i} type="button" aria-pressed={lesOptions.indexOf(o) >= 0} onClick={() => basculerOption(o)} style={puce(lesOptions.indexOf(o) >= 0)}>{o}</button>)}
                  </div>
                </div>
              )}
              <div>
                <h3 style={{ margin: '0 0 12px', fontFamily: TITRE, fontWeight: 700, fontSize: px(21) }}><span aria-hidden="true" style={{ background: lilas, borderRadius: '50%', width: 28, height: 28, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 15, marginRight: 10 }}>5</span>La date</h3>
                <div style={{ maxWidth: 420, background: lilasPale, borderRadius: 22, padding: mobile ? 14 : 20 }}>
                  <Calendrier pris={datesPrises} choisie={laDate} onChoisir={setLaDate} aujourdhui={aujourdhui} encre={encre} lilas={lilas} citron={citron} creme={creme} famille={TITRE} />
                </div>
                {c.noteCalendrier && <p style={{ margin: '12px 0 0', fontSize: 14, color: doux }}>{c.noteCalendrier}</p>}
              </div>
            </div>
            <aside aria-live="polite" style={{ minWidth: 0, position: mobile ? 'static' : 'sticky', top: 100, background: encre, color: surEncre, borderRadius: 28, padding: mobile ? '26px 20px' : '34px 28px', boxShadow: `0 14px 34px ${rgba(encre, 0.25)}` }}>
              <h3 style={{ margin: 0, fontFamily: TITRE, fontWeight: 800, fontSize: px(26) }}>🎉 Ta fête</h3>
              <ul style={{ listStyle: 'none', margin: '18px 0 0', padding: 0, display: 'grid', gap: 12 }}>
                {resume.map(r => (
                  <li key={r.cle} style={{ display: 'grid', gap: 2, borderBottom: `1px dashed ${rgba(surEncre, 0.3)}`, paddingBottom: 10 }}>
                    <span style={{ fontSize: 12.5, fontWeight: 800, letterSpacing: 1, textTransform: 'uppercase', color: citron }}>{r.label}</span>
                    <span style={{ fontSize: 16, fontWeight: 700, overflowWrap: 'anywhere' }}>{r.valeur}</span>
                  </li>
                ))}
              </ul>
              {!aChoisi && <p style={{ margin: '14px 0 0', fontSize: 14.5, opacity: 0.8 }}>Choisis un thème, des activités et une date : ta fête se construit ici.</p>}
              {voir.contact && <button type="button" className="fe-bouton" onClick={() => aller('contact')} style={{ ...bouton(), background: citron, color: encre, border: `2.5px solid ${citron}`, marginTop: 22, width: '100%' }}>{c.boutonFete}</button>}
              {aChoisi && <button type="button" onClick={toutEffacer} style={{ display: 'block', margin: '14px auto 0', background: 'none', border: 'none', cursor: 'pointer', color: surEncre, opacity: 0.8, textDecoration: 'underline', fontFamily: CORPS, fontWeight: 700, fontSize: 14 }}>Tout effacer</button>}
            </aside>
          </div>
        </>
      ))}

      {/* ── GALERIE (polaroïds) ── */}
      {voir.galerie && section('galerie', 1150, (
        <>
          {titreSection('Photos', c.titreGalerie, c.texteGalerie)}
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: mobile ? 26 : 34, padding: '6px 0' }}>
            {galerie.map((g, i) => (
              <figure key={i} className="fe-rev fe-polaroid" style={{ margin: 0, width: mobile ? 'min(100%, 300px)' : 250, background: '#ffffff', padding: '12px 12px 0', borderRadius: 6, boxShadow: `0 10px 24px ${rgba(encre, 0.18)}`, transform: `rotate(${[-4, 3, -2, 4, -3, 2, -4, 3][i % 8]}deg)` }}>
                <div style={{ height: 240, backgroundImage: urlCss(g.photo), backgroundSize: 'cover', backgroundPosition: 'center', borderRadius: 2, background: `${urlCss(g.photo)} center / cover, ${lilas}` }} role="img" aria-label={g.legende || 'Photo de fête'} />
                <figcaption style={{ padding: '12px 4px 16px', textAlign: 'center', fontFamily: TITRE, fontWeight: 700, fontSize: 17, minHeight: 50 }}>{g.legende}</figcaption>
              </figure>
            ))}
          </div>
        </>
      ))}

      {/* ── ÉTAPES ── */}
      {voir.etapes && section('etapes', 1150, (
        <>
          {titreSection('Étapes', c.titreEtapes, c.texteEtapes)}
          <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : `repeat(${etapes.length}, minmax(0, 1fr))`, gap: mobile ? 22 : 22 }}>
            {etapes.map((e, i) => (
              <div key={i} className="fe-rev" style={{ minWidth: 0, textAlign: mobile ? 'left' : 'center', display: mobile ? 'flex' : 'block', gap: 16, alignItems: 'flex-start' }}>
                <span aria-hidden="true" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 64, height: 64, borderRadius: '50%', background: [lilas, citron, rose, peche][i % 4], border: `3px solid ${encre}`, fontFamily: TITRE, fontWeight: 800, fontSize: 26, flexShrink: 0, transform: `rotate(${[-6, 5, -4, 6][i % 4]}deg)` }}>{i + 1}</span>
                <div style={{ minWidth: 0, marginTop: mobile ? 0 : 16 }}>
                  <h3 style={{ margin: 0, fontFamily: TITRE, fontWeight: 700, fontSize: px(21) }}>{e.titre}</h3>
                  {e.texte && <p style={{ margin: '8px 0 0', fontSize: 15.5, lineHeight: 1.65, color: doux }}>{e.texte}</p>}
                </div>
              </div>
            ))}
          </div>
        </>
      ))}

      {/* ── ÉQUIPE ── */}
      {voir.equipe && section('equipe', 1100, (
        <>
          {titreSection('Équipe', c.titreEquipe, c.texteEquipe)}
          <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'repeat(auto-fit, minmax(260px, 1fr))', gap: mobile ? 22 : 28 }}>
            {equipe.map((g, i) => (
              <div key={i} className="fe-rev fe-carte" style={{ minWidth: 0, background: '#ffffff', borderRadius: 26, padding: mobile ? '26px 18px' : '32px 24px', textAlign: 'center', boxShadow: `0 10px 26px ${rgba(encre, 0.1)}` }}>
                <div style={{ width: 108, height: 108, borderRadius: '50%', margin: '0 auto', border: `5px solid ${[lilas, peche, citron, rose][i % 4]}`, overflow: 'hidden', background: [lilasPale, pechePale, citronPale, lilasPale][i % 4], display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: TITRE, fontWeight: 800, fontSize: 44 }}>
                  {g.photo ? <img src={g.photo} alt={g.nom} loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} /> : <span aria-hidden="true">{g.nom.trim().charAt(0).toUpperCase()}</span>}
                </div>
                <h3 style={{ margin: '16px 0 0', fontFamily: TITRE, fontWeight: 700, fontSize: px(21) }}>{g.nom}</h3>
                {g.role && <p style={{ margin: '4px 0 0', fontSize: 14.5, fontWeight: 800, color: melange(lilas, encre, 0.4) }}>{g.role}</p>}
                {g.texte && <p style={{ margin: '10px 0 0', fontSize: 15.5, lineHeight: 1.6, color: doux }}>{g.texte}</p>}
              </div>
            ))}
          </div>
        </>
      ))}

      {/* ── AVIS ── */}
      {voir.avis && section('avis', 1200, (
        <>
          {titreSection('Témoignages', c.titreAvis, c.texteAvis)}
          <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'repeat(auto-fit, minmax(300px, 1fr))', gap: mobile ? 28 : 30 }}>
            {avis.map((a, i) => (
              <figure key={i} className="fe-rev" style={{ margin: 0, minWidth: 0, position: 'relative' }}>
                <div className="fe-carte" style={{ background: '#ffffff', borderRadius: 26, padding: mobile ? '24px 20px' : '30px 28px', boxShadow: `0 10px 26px ${rgba(encre, 0.1)}` }}>
                  {etoiles(a.note)}
                  <blockquote style={{ margin: '14px 0 0', fontSize: 17, lineHeight: 1.7 }}>« {a.citation} »</blockquote>
                </div>
                <span aria-hidden="true" style={{ position: 'absolute', left: 36, bottom: 38, width: 28, height: 24, background: '#ffffff', clipPath: 'polygon(0 0, 100% 0, 20% 100%)', transform: 'translateY(22px)' }} />
                <figcaption style={{ margin: '28px 0 0 36px', fontSize: 15, fontWeight: 700 }}><strong style={{ fontFamily: TITRE }}>{a.nom}</strong>{a.detail ? ` — ${a.detail}` : ''}</figcaption>
              </figure>
            ))}
          </div>
        </>
      ))}

      {/* ── FAQ ── */}
      {voir.faq && section('faq', 860, (
        <>
          {titreSection('FAQ', c.titreFaq, c.texteFaq)}
          <div className="fe-rev" style={{ display: 'grid', gap: 14 }}>
            {faq.map((f, i) => {
              const ouverte = faqOuverte === i;
              return (
                <div key={i} style={{ background: [lilasPale, pechePale, citronPale][i % 3], borderRadius: 22 }}>
                  <button type="button" className="fe-faq-q" aria-expanded={ouverte} aria-controls={`fe-faq-${i}`} onClick={() => setFaqOuverte(ouverte ? -1 : i)}>
                    <span>{f.question}</span><span className="fe-plus" aria-hidden="true" style={{ transform: ouverte ? 'rotate(45deg)' : 'none' }}>+</span>
                  </button>
                  {ouverte && f.reponse && <p id={`fe-faq-${i}`} className={fige ? undefined : 'fe-entre'} style={{ margin: 0, padding: '0 20px 20px', fontSize: 16.5, lineHeight: 1.7, color: doux }}>{f.reponse}</p>}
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
          {aChoisi && (
            <div className="fe-rev" style={{ background: '#ffffff', borderRadius: 22, padding: mobile ? '16px 16px' : '18px 24px', marginBottom: 24, boxShadow: `0 8px 20px ${rgba(encre, 0.08)}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <strong style={{ fontFamily: TITRE, fontSize: 18 }}>🎉 Ta fête sera envoyée avec ta demande</strong>
                <button type="button" onClick={toutEffacer} style={{ background: 'none', border: 'none', cursor: 'pointer', color: encre, textDecoration: 'underline', fontFamily: CORPS, fontWeight: 800, fontSize: 14 }}>Tout effacer</button>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
                {resume.map(r => <span key={r.cle} style={{ ...etiquette, fontSize: 14, padding: '5px 14px', overflowWrap: 'anywhere' }}>{r.label} : {r.valeur}</span>)}
              </div>
            </div>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: mobile || (horaires.length === 0 && !adresse && !c.telephone && !zone) ? 'minmax(0, 1fr)' : 'minmax(0, 1.2fr) minmax(0, 0.8fr)', gap: mobile ? 24 : 30, alignItems: 'start' }}>
            <div className="fe-rev" style={{ background: '#ffffff', borderRadius: 28, padding: mobile ? '24px 14px' : '36px 34px', boxShadow: `0 12px 30px ${rgba(encre, 0.1)}`, minWidth: 0 }}>
              <AddonContactVitrine
                isMobile={mobile}
                theme={{ ...themeAddon, taille: 'grand' }}
                data={{
                  titre: '',
                  champs: champsContact,
                  boutonTexte: c.boutonContact,
                  messageSuccesTitre: c.succesTitre,
                  messageSuccesTexte: c.succesTexte,
                  messageSuccesEmoji: '🎉',
                  endpoint: '/api/vitrines-contact',
                  vendeurId: vendeurId || 0,
                  templateId: 'vitrine-fete',
                  composerMessage: composerContact,
                }}
              />
            </div>
            {(horaires.length > 0 || adresse || c.telephone || zone) && (
              <div className="fe-rev" style={{ background: '#ffffff', borderRadius: 28, padding: mobile ? '24px 20px' : '30px 28px', boxShadow: `0 12px 30px ${rgba(encre, 0.1)}`, minWidth: 0 }}>
                {horaires.length > 0 && (
                  <>
                    <h3 style={{ margin: '0 0 12px', fontFamily: TITRE, fontWeight: 700, fontSize: px(21) }}>Heures d’ouverture</h3>
                    <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 8, fontSize: 15.5, color: doux }}>{horaires.map((h, i) => <li key={i} style={{ borderBottom: `2px dotted ${bord}`, paddingBottom: 8 }}>{h}</li>)}</ul>
                  </>
                )}
                {zone && <p style={{ margin: horaires.length ? '18px 0 0' : 0, lineHeight: 1.6, color: doux }}>🗺 <strong style={{ color: encre }}>Zone de service :</strong> {zone}</p>}
                {adresse && <p style={{ margin: '12px 0 0', lineHeight: 1.6, color: doux }}>📍 {adresse}</p>}
                {c.telephone && <p style={{ margin: '10px 0 0', fontWeight: 800 }}>📞 <a href={lienTel(c.telephone)} className="fe-lien">{c.telephone}</a></p>}
              </div>
            )}
          </div>
        </>
      ))}

      {/* ── RÉSERVATION ET ABONNEMENT (add-ons) ── */}
      <AddonsReservationVitrine siteId={siteId} reservationActive={reservationActive} abonnementActif={abonnementActif}
        idReservation="fe-reserver" idAbonnement="fe-abonnements" theme={themeAddon} />

      {/* ── PUB SPONSOR (add-on) ── */}
      {pubActive && !!vendeurId && (
        <div style={{ background: creme, padding: '10px 16px 34px' }}>
          <div style={{ maxWidth: 1100, margin: '0 auto', background: '#ffffff', borderRadius: 22, boxShadow: `0 8px 20px ${rgba(encre, 0.08)}`, padding: 16 }}>
            <AddonPubSponsor theme={themeAddon} data={{ siteId: vendeurId, gestionnaireId: vendeurId, pubActive, categorieSite: 'general', titreLabel: 'Nos partenaires' }} />
          </div>
        </div>
      )}

      {/* ── PIED DE PAGE ── */}
      <footer style={{ position: 'relative', background: encre, color: surEncre, padding: mobile ? '64px 16px 96px' : '84px 40px 90px' }}>
        <div aria-hidden="true" style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 13, backgroundImage: `radial-gradient(circle at 12px 0, ${visibles.length ? FONDS[visibles[visibles.length - 1]] : creme} 12px, transparent 12.6px)`, backgroundSize: '24px 13px', backgroundRepeat: 'repeat-x' }} />
        <div style={{ maxWidth: 1300, margin: '0 auto' }}>
          {!!vendeurId && (
            <div style={{ maxWidth: 900, margin: '0 0 36px' }}>
              <BoutiqueInfolettre gestionnaireId={vendeurId} couleur={citron}
                theme={{ titre: '#ffffff', doux: 'rgba(255,255,255,.78)', bord: 'rgba(255,255,255,.4)', champFond: '#ffffff', champBord: 'rgba(255,255,255,.6)', champTexte: '#111111', boutonTexte: texteSur(citron) }} />
            </div>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'minmax(0, 1.2fr) minmax(0, 1fr) minmax(0, 1fr)', gap: mobile ? 26 : 40, alignItems: 'start' }}>
            <div>
              <p style={{ margin: 0, fontFamily: TITRE, fontWeight: 800, fontSize: px(mobile ? 24 : 28) }}>🎈 {c.nom}</p>
              <div style={{ marginTop: 14, fontSize: 15.5, lineHeight: 1.7, color: rgba(surEncre, 0.82) }}>
                {adresse && <p style={{ margin: 0 }}>{adresse}</p>}
                {c.telephone && <p style={{ margin: 0 }}><a href={lienTel(c.telephone)} className="fe-lien">{c.telephone}</a></p>}
                {c.courriel && <p style={{ margin: 0, overflowWrap: 'anywhere' }}><a href={`mailto:${c.courriel}`} className="fe-lien">{c.courriel}</a></p>}
              </div>
            </div>
            {liens.length > 0 && (
              <div>
                <p style={{ margin: '0 0 10px', fontWeight: 800, fontSize: 13, letterSpacing: 2, textTransform: 'uppercase', color: citron }}>Nous suivre</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 16 }}>
                  {liens.map((l, i) => <a key={i} href={l.url} target="_blank" rel="noopener noreferrer" className="fe-lien" style={{ textDecoration: 'none', color: surEncre }}>{l.nom} ↗</a>)}
                </div>
              </div>
            )}
            <div style={{ fontSize: 14.5, lineHeight: 1.6, color: rgba(surEncre, 0.78) }}>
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
            style={{ position: 'absolute', left: 12, bottom: 12, background: citron, color: encre, border: `2.5px solid ${encre}`, borderRadius: 99, boxShadow: `0 6px 16px ${rgba(encre, 0.25)}`, padding: '8px 16px', cursor: 'pointer', fontFamily: CORPS, fontWeight: 800, fontSize: 13, whiteSpace: 'nowrap' }}>
            🎈 Effets : {calme ? 'calmes' : 'actifs'}
          </button>
        )}
        {lienWhatsapp && (
          <a href={lienWhatsapp} target="_blank" rel="noopener noreferrer" aria-label="Écrire sur WhatsApp"
            style={{ position: 'absolute', right: 14, bottom: 14, width: 58, height: 58, borderRadius: '50%', background: '#25d366', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', border: `2.5px solid ${encre}`, boxShadow: `0 6px 16px ${rgba(encre, 0.3)}` }}>
            <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true"><path fill="currentColor" d="M16 3C9.4 3 4 8.3 4 14.9c0 2.3.7 4.5 1.9 6.4L4 29l7.9-1.8c1.8 1 3.9 1.5 6.1 1.5 6.6 0 12-5.3 12-11.9S22.6 3 16 3zm0 21.8c-1.9 0-3.8-.5-5.4-1.5l-.4-.2-4.1.9.9-4-.3-.4a9.8 9.8 0 0 1-1.5-5.2C5.2 9.6 10 5 16 5s10.8 4.6 10.8 9.9S22 24.8 16 24.8zm5.4-7.3c-.3-.1-1.8-.9-2.1-1-.3-.1-.5-.1-.7.1-.2.3-.8 1-1 1.2-.2.2-.4.2-.7.1-.3-.1-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6.1-.1.3-.4.4-.5.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5-.1-.1-.7-1.6-.9-2.2-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.3-.7.3-1.3.2-1.4-.1-.1-.3-.2-.6-.3z" /></svg>
          </a>
        )}
      </div>
    </div>
  );
}