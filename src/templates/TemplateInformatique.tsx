// CHEMIN : src/templates/TemplateInformatique.tsx
// e-Vend Studio — Template « Services informatiques » (vitrine-informatique) — style « Fenêtres d'ordinateur » (menthe, pêche, marine, orange)
// Pour un service de dépannage informatique, un réparateur d'ordinateurs, un soutien aux PME ou un technicien à domicile.
// Effets : fenêtres qu'on peut déplacer, réduire, fermer et rouvrir, photo qui s'incline, barre de diagnostic qui progresse,
// glissière de défilement vivante, « diagnostic express » (le visiteur choisit son problème et reçoit un conseil), étapes qui se remplissent.
// Le style est inspiré d'une époque d'interfaces d'ordinateur, avec des couleurs et des formes propres à e-Vend Studio.
// Aucun prix, délai ni garantie n'est écrit dans le template : tout est rédigé par le gestionnaire.
// Le contenu est enregistré dans config.informatique du site.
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

export type PoliceInformatique = 'montserrat' | 'poppins' | 'baloo';
export type SectionIn = 'services' | 'forfaits' | 'diagnostic' | 'etapes' | 'equipe' | 'avis' | 'faq' | 'contact';

export interface ServiceIn { emoji: string; titre: string; texte: string; prix: string; }
export interface ForfaitIn { nom: string; pour: string; prix: number; unite: string; badge: string; inclus: string; }
export interface SymptomeIn { emoji: string; titre: string; conseil: string; service: string; }
export interface EtapeIn { titre: string; texte: string; }
export interface MembreIn { nom: string; role: string; texte: string; photo: string; }
export interface AvisIn { citation: string; nom: string; detail: string; note: number; }
export interface FaqIn { question: string; reponse: string; }
export interface ChiffreIn { valeur: string; nom: string; }
export interface LienIn { nom: string; url: string; }

export interface ConfigInformatique {
  nom: string;
  surtitre: string;
  titre: string;
  titreGrand: string;
  intro: string;
  boutonPrincipal: string;
  boutonSecondaire: string;
  titreFenetre: string;
  photoAccueil: string;
  photoArriere: string;
  diagnosticTexte: string;
  chiffres: ChiffreIn[];
  bandeau: string;

  titreServices: string;
  texteServices: string;
  services: ServiceIn[];

  titreForfaits: string;
  texteForfaits: string;
  forfaits: ForfaitIn[];
  boutonForfait: string;
  devise: string;

  titreDiagnostic: string;
  texteDiagnostic: string;
  symptomes: SymptomeIn[];
  boutonSymptome: string;

  titreEtapes: string;
  texteEtapes: string;
  etapes: EtapeIn[];

  titreEquipe: string;
  texteEquipe: string;
  equipe: MembreIn[];

  titreAvis: string;
  texteAvis: string;
  avis: AvisIn[];

  titreFaq: string;
  texteFaq: string;
  faq: FaqIn[];

  titreContact: string;
  texteContact: string;
  boutonContact: string;
  succesTitre: string;
  succesTexte: string;
  sujets: string[];
  appareils: string[];
  modes: string[];
  horaires: string;
  zone: string;

  whatsapp: string;
  messageWhatsapp: string;
  adresse: string;
  telephone: string;
  courriel: string;
  liens: LienIn[];

  // Effets (tout est réglable)
  animations: boolean;
  fxDeplacer: boolean;
  fxInclinaison: boolean;
  fxDiagnostic: boolean;
  fxCompteur: boolean;
  fxBandeau: boolean;
  fxApparition: boolean;
  fxBoutonCalme: boolean;
  fxCalmeDefaut: boolean;

  police: PoliceInformatique;
  couleurMenthe: string;
  couleurPeche: string;
  couleurMarine: string;
  couleurOrange: string;
  couleurLilas: string;

  sections: Record<SectionIn, boolean>;
  piedDePage: string;
}

export const POLICES_INFORMATIQUE: Record<PoliceInformatique, { nom: string; famille: string; lien: string; echelle: number }> = {
  montserrat: { nom: 'Montserrat (large et épaisse, comme le modèle)', famille: "'Montserrat', 'Segoe UI', system-ui, sans-serif", lien: 'Montserrat:wght@400;600;800;900', echelle: 0.96 },
  poppins: { nom: 'Poppins (ronde et moderne)', famille: "'Poppins', 'Segoe UI', system-ui, sans-serif", lien: 'Poppins:wght@400;600;800', echelle: 0.98 },
  baloo: { nom: 'Baloo 2 (amicale)', famille: "'Baloo 2', 'Segoe UI', system-ui, sans-serif", lien: 'Baloo+2:wght@400;600;800', echelle: 1.04 },
};

export const SECTIONS_INFORMATIQUE: [SectionIn, string][] = [
  ['services', 'Services'], ['forfaits', 'Forfaits'], ['diagnostic', 'Diagnostic express'], ['etapes', 'Étapes'],
  ['equipe', 'Équipe'], ['avis', 'Témoignages'], ['faq', 'Questions fréquentes'], ['contact', 'Contact et horaires'],
];

export const CONFIG_INFORMATIQUE_DEFAUT: ConfigInformatique = {
  nom: 'Dépanne-Tech',
  surtitre: 'Services informatiques',
  titre: 'Panne d’ordinateur ?',
  titreGrand: 'On s’en occupe',
  intro: 'Réparation, nettoyage, sauvegarde et soutien pour les particuliers et les petites entreprises. On vous explique simplement ce qui se passe, sans jargon.',
  boutonPrincipal: 'Voir les services',
  boutonSecondaire: 'Demander de l’aide',
  titreFenetre: 'bienvenue.exe',
  // Photos d'exemple libres de droits (Pexels, usage commercial permis) : à remplacer par les vôtres
  photoAccueil: pex(2136243, 900),
  photoArriere: pex(9242893, 700),
  diagnosticTexte: 'Diagnostic en cours',
  chiffres: [{ valeur: '10 ans', nom: 'd’expérience' }, { valeur: '1500', nom: 'appareils réparés' }, { valeur: '4,9 / 5', nom: 'satisfaction' }, { valeur: '24 h', nom: 'pour vous répondre' }],
  bandeau: 'Réparation d’ordinateurs\nNettoyage de virus\nSauvegarde de données\nRéseau et Wi-Fi\nSoutien aux PME',

  titreServices: 'Nos services',
  texteServices: 'Déplacez, réduisez ou fermez les fenêtres, comme sur votre ordinateur ! Services et prix d’exemple : remplacez-les par les vôtres.',
  services: [
    { emoji: '🔧', titre: 'Réparation d’ordinateurs', texte: 'Portables et ordinateurs de bureau : on trouve la panne et on la règle.', prix: 'dès 59 $' },
    { emoji: '🛡', titre: 'Nettoyage et sécurité', texte: 'On retire ce qui ne devrait pas être là et on protège votre appareil.', prix: 'dès 79 $' },
    { emoji: '💾', titre: 'Sauvegarde et récupération', texte: 'On sauvegarde vos photos et vos documents, ou on tente de les récupérer.', prix: 'sur évaluation' },
    { emoji: '📶', titre: 'Réseau et Wi-Fi', texte: 'Un Wi-Fi qui couvre toute la maison ou le bureau, bien configuré.', prix: 'dès 89 $' },
    { emoji: '🏢', titre: 'Soutien aux entreprises', texte: 'Un technicien disponible pour votre équipe, sur place ou à distance.', prix: 'sur mesure' },
    { emoji: '🎓', titre: 'Aide et formation', texte: 'On vous apprend à utiliser vos outils, à votre rythme.', prix: 'dès 60 $ / h' },
  ],

  titreForfaits: 'Des forfaits clairs',
  texteForfaits: 'Choisissez le soutien qui vous convient. Forfaits et prix d’exemple : mettez les vôtres.',
  forfaits: [
    { nom: 'À la demande', pour: 'Un problème ponctuel', prix: 59, unite: 'à partir de', badge: '', inclus: 'Diagnostic de l’appareil\nSoumission avant de commencer\nRéparation ou conseil\nSuivi après l’intervention' },
    { nom: 'Tranquillité', pour: 'Particuliers et familles', prix: 19, unite: 'par mois', badge: 'Le plus populaire', inclus: 'Nettoyage et mises à jour régulières\nAide par téléphone\nPriorité aux rendez-vous\nRabais sur les réparations' },
    { nom: 'Soutien PME', pour: 'Petite équipe', prix: 150, unite: 'par mois', badge: '', inclus: 'Soutien technique pour l’équipe\nSauvegardes surveillées\nRéseau et sécurité\nRencontre de suivi' },
  ],
  boutonForfait: 'Choisir ce forfait',
  devise: '$',

  titreDiagnostic: 'Diagnostic express',
  texteDiagnostic: 'Quel est votre problème ? Touchez celui qui ressemble le plus au vôtre. Conseils d’exemple : adaptez-les à votre pratique.',
  symptomes: [
    { emoji: '🐌', titre: 'Mon ordinateur est lent', conseil: 'Redémarrez-le d’abord. Si le problème revient, un nettoyage et une vérification s’imposent : on peut s’en occuper.', service: 'Nettoyage et sécurité' },
    { emoji: '🦠', titre: 'Je pense avoir un virus', conseil: 'Évitez de saisir des mots de passe sur cet appareil. Contactez-nous pour un nettoyage et une vérification de sécurité.', service: 'Nettoyage et sécurité' },
    { emoji: '⚫', titre: 'Il ne démarre plus', conseil: 'Ne forcez pas : débranchez-le et appelez-nous. On évalue la panne avant d’aller plus loin.', service: 'Réparation d’ordinateurs' },
    { emoji: '📶', titre: 'Le Wi-Fi ne va pas bien', conseil: 'Redémarrer le routeur aide parfois. Sinon, on vérifie votre installation et on l’améliore.', service: 'Réseau et Wi-Fi' },
    { emoji: '📁', titre: 'J’ai perdu des fichiers', conseil: 'Arrêtez d’utiliser l’appareil pour ne pas écraser vos données et contactez-nous rapidement.', service: 'Sauvegarde et récupération' },
    { emoji: '🤔', titre: 'Je ne sais pas quoi faire', conseil: 'Pas de souci : décrivez-nous la situation, on vous guide.', service: 'Aide et formation' },
  ],
  boutonSymptome: 'Demander ce service',

  titreEtapes: 'Comment ça se passe',
  texteEtapes: 'Quatre étapes simples, du premier appel jusqu’au suivi.',
  etapes: [
    { titre: 'Vous nous contactez', texte: 'Décrivez le problème, par téléphone ou avec le formulaire.' },
    { titre: 'On fait le diagnostic', texte: 'On trouve la cause et on vous donne une soumission claire.' },
    { titre: 'On répare', texte: 'Sur place, à distance ou en atelier, selon ce qui convient.' },
    { titre: 'On assure le suivi', texte: 'On s’assure que tout fonctionne et on répond à vos questions.' },
  ],

  titreEquipe: 'Votre équipe',
  texteEquipe: 'Des techniciens patients qui parlent votre langue. Équipe d’exemple : présentez la vôtre.',
  equipe: [
    { nom: 'Technicien principal', role: 'Réparation et réseau', texte: 'Il règle les pannes avec calme et explique chaque étape.', photo: '' },
    { nom: 'Conseillère en soutien', role: 'Aide et formation', texte: 'Elle vous apprend à utiliser vos outils sans stress.', photo: '' },
  ],

  titreAvis: 'Ils sont repartis soulagés',
  texteAvis: 'Ce qu’en disent nos clients. Témoignages d’exemple à remplacer par ceux de vrais clients.',
  avis: [
    { citation: 'Mon portable est reparti comme neuf, et on m’a tout expliqué clairement.', nom: 'Hélène', detail: 'Particulier', note: 5 },
    { citation: 'Rapide, honnête et patient. Je les recommande à tout le monde.', nom: 'Marc', detail: 'Travailleur autonome', note: 5 },
    { citation: 'Notre réseau de bureau fonctionne enfin sans coupures.', nom: 'Sophie', detail: 'Petite entreprise', note: 5 },
  ],

  titreFaq: 'Questions fréquentes',
  texteFaq: 'Questions d’exemple : adaptez-les à votre service.',
  faq: [
    { question: 'Vous déplacez-vous chez moi ?', reponse: 'Oui, dans notre zone de service, ou on peut aussi intervenir à distance. Contactez-nous pour confirmer.' },
    { question: 'Combien coûte un diagnostic ?', reponse: 'Les prix affichés sont des prix « à partir de ». On vous donne une soumission claire avant de commencer.' },
    { question: 'Puis-je laisser mon appareil à l’atelier ?', reponse: 'Oui : écrivez-nous pour fixer un moment qui vous convient.' },
    { question: 'Mes données seront-elles protégées ?', reponse: 'On traite vos appareils avec soin et discrétion. Parlez-nous de vos besoins particuliers avant l’intervention.' },
  ],

  titreContact: 'Demandez de l’aide',
  texteContact: 'Décrivez le problème en quelques lignes, on vous répond rapidement.',
  boutonContact: 'Envoyer ma demande',
  succesTitre: 'Demande reçue !',
  succesTexte: 'Merci ! On vous répond très bientôt.',
  sujets: ['Réparation', 'Nettoyage et sécurité', 'Sauvegarde et récupération', 'Réseau et Wi-Fi', 'Soutien aux entreprises', 'Autre question'],
  appareils: ['Ordinateur portable', 'Ordinateur de bureau', 'Mac', 'Téléphone ou tablette', 'Réseau ou Wi-Fi', 'Autre'],
  modes: ['Sur place', 'À distance', 'À l’atelier'],
  horaires: 'Lundi au vendredi : 9 h à 18 h\nSamedi : sur rendez-vous',
  zone: '',

  whatsapp: '',
  messageWhatsapp: 'Bonjour ! J’aurais besoin d’aide avec mon ordinateur.',
  adresse: '',
  telephone: '',
  courriel: '',
  liens: [],

  animations: true,
  fxDeplacer: true,
  fxInclinaison: true,
  fxDiagnostic: true,
  fxCompteur: true,
  fxBandeau: true,
  fxApparition: true,
  fxBoutonCalme: true,
  fxCalmeDefaut: false,

  police: 'montserrat',
  couleurMenthe: '#7be8c4',
  couleurPeche: '#ffc9a0',
  couleurMarine: '#10204a',
  couleurOrange: '#ff7a2f',
  couleurLilas: '#c9b8ff',

  sections: { services: true, forfaits: true, diagnostic: true, etapes: true, equipe: true, avis: true, faq: true, contact: true },
  piedDePage: '',
};

const COULEURS: (keyof ConfigInformatique)[] = ['couleurMenthe', 'couleurPeche', 'couleurMarine', 'couleurOrange', 'couleurLilas'];
const estCouleur = (v: any) => typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v);
const texte = (v: any, d: string) => (typeof v === 'string' ? v : d);
const liste = (v: any): any[] => (Array.isArray(v) ? v.filter(x => x && typeof x === 'object') : []);
const borne = (v: any, mini: number, maxi: number, d: number) => (typeof v === 'number' && isFinite(v) ? Math.max(mini, Math.min(maxi, v)) : d);
const vrai = (v: any, d: boolean) => (typeof v === 'boolean' ? v : d);
const listeTextes = (v: any, max: number, long: number) => (Array.isArray(v) ? v : []).filter((x: any) => typeof x === 'string' && x.trim()).slice(0, max).map((x: string) => x.slice(0, long));

export function completerInformatique(c: any): ConfigInformatique {
  const d = CONFIG_INFORMATIQUE_DEFAUT;
  const r = completer(d, c) as any;
  const s: any = { ...r };
  COULEURS.forEach(k => { if (!estCouleur(r[k])) s[k] = (d as any)[k]; });
  if (!(r.police in POLICES_INFORMATIQUE)) s.police = d.police;
  s.devise = texte(r.devise, d.devise).slice(0, 4);
  (['animations', 'fxDeplacer', 'fxInclinaison', 'fxDiagnostic', 'fxCompteur', 'fxBandeau', 'fxApparition', 'fxBoutonCalme', 'fxCalmeDefaut'] as (keyof ConfigInformatique)[])
    .forEach(k => { s[k] = vrai(r[k], (d as any)[k]); });
  s.bandeau = texte(r.bandeau, d.bandeau).slice(0, 500);
  s.horaires = texte(r.horaires, d.horaires).slice(0, 400);
  s.zone = texte(r.zone, '').slice(0, 200);
  s.whatsapp = texte(r.whatsapp, '').slice(0, 200);
  s.messageWhatsapp = texte(r.messageWhatsapp, d.messageWhatsapp).slice(0, 200);
  s.titreFenetre = texte(r.titreFenetre, d.titreFenetre).slice(0, 30);
  s.diagnosticTexte = texte(r.diagnosticTexte, d.diagnosticTexte).slice(0, 40);
  s.chiffres = liste(r.chiffres).slice(0, 4).map(x => ({ valeur: texte(x.valeur, '').slice(0, 14), nom: texte(x.nom, '').slice(0, 40) }));
  s.services = liste(r.services).slice(0, 12).map(x => ({ emoji: texte(x.emoji, '').slice(0, 8), titre: texte(x.titre, ''), texte: texte(x.texte, ''), prix: texte(x.prix, '').slice(0, 30) }));
  s.forfaits = liste(r.forfaits).slice(0, 6).map(x => ({ nom: texte(x.nom, ''), pour: texte(x.pour, '').slice(0, 60), prix: borne(x.prix, 0, 9999999, 0), unite: texte(x.unite, '').slice(0, 30), badge: texte(x.badge, '').slice(0, 24), inclus: texte(x.inclus, '').slice(0, 600) }));
  s.symptomes = liste(r.symptomes).slice(0, 9).map(x => ({ emoji: texte(x.emoji, '').slice(0, 8), titre: texte(x.titre, '').slice(0, 80), conseil: texte(x.conseil, '').slice(0, 400), service: texte(x.service, '').slice(0, 60) }));
  s.etapes = liste(r.etapes).slice(0, 6).map(x => ({ titre: texte(x.titre, ''), texte: texte(x.texte, '') }));
  s.equipe = liste(r.equipe).slice(0, 8).map(x => ({ nom: texte(x.nom, ''), role: texte(x.role, ''), texte: texte(x.texte, ''), photo: texte(x.photo, '') }));
  s.avis = liste(r.avis).slice(0, 9).map(x => ({ citation: texte(x.citation, ''), nom: texte(x.nom, ''), detail: texte(x.detail, ''), note: Math.round(borne(x.note, 1, 5, 5)) }));
  s.faq = liste(r.faq).slice(0, 12).map(x => ({ question: texte(x.question, ''), reponse: texte(x.reponse, '') }));
  s.liens = liste(r.liens).slice(0, 8).map(x => ({ nom: texte(x.nom, ''), url: texte(x.url, '') }));
  s.sujets = listeTextes(r.sujets, 10, 50);
  s.appareils = listeTextes(r.appareils, 10, 50);
  s.modes = listeTextes(r.modes, 6, 40);
  return s as ConfigInformatique;
}

// ─── OUTILS ────────────────────────────────────────────────────────────

const SANS = "'Segoe UI', system-ui, -apple-system, Roboto, Helvetica, Arial, sans-serif";
const MONO = "'Space Mono', 'Consolas', 'Courier New', monospace";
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
const argent = (n: number, devise: string) => `${String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} ${devise}`.trim();

let pileZ = 5;

// Nombre qui monte jusqu'à sa valeur quand il devient visible (si la valeur n'est pas un simple nombre, elle reste fixe)
function Compte({ valeur, actif }: { valeur: string; actif: boolean }) {
  const m = valeur.match(/^(\D*?)(\d{1,3}(?:[  ]\d{3})+|\d+)(\D*)$/);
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
  return <span ref={ref}>{m[1]}{String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')}{m[3]}</span>;
}

interface PropsFenetre {
  titre: string;
  barre: string;
  marine: string;
  fond?: string;
  glisser: boolean;
  fige: boolean;
  children: React.ReactNode;
  style?: React.CSSProperties;
  className?: string;
  sansBoutons?: boolean;
}

// Fenêtre d'ordinateur : on peut la déplacer par sa barre de titre (ordinateur), la réduire (–), la remettre en place (□ ou double-clic) et la fermer (✕).
function Fenetre({ titre, barre, marine, fond = '#ffffff', glisser, fige, children, style, className, sansBoutons }: PropsFenetre) {
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [reduite, setReduite] = useState(false);
  const [fermee, setFermee] = useState(false);
  const [z, setZ] = useState(1);
  const [prise, setPrise] = useState(false);
  const depart = useRef<{ sx: number; sy: number; ox: number; oy: number } | null>(null);
  const peutGlisser = glisser && !sansBoutons;
  const debut = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!peutGlisser || e.button !== 0) return;
    if ((e.target as HTMLElement).closest('button')) return;
    depart.current = { sx: e.clientX, sy: e.clientY, ox: pos.x, oy: pos.y };
    setZ(++pileZ); setPrise(true);
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) { /* ignoré */ }
  };
  const bouge = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = depart.current; if (!d) return;
    setPos({ x: Math.max(-420, Math.min(420, d.ox + e.clientX - d.sx)), y: Math.max(-300, Math.min(300, d.oy + e.clientY - d.sy)) });
  };
  const fin = () => { depart.current = null; setPrise(false); };
  const bouton = (symbole: string, nom: string, action: () => void, fondBtn: string) => (
    <button type="button" aria-label={nom} title={nom} onClick={action}
      style={{ width: 20, height: 20, padding: 0, border: `2px solid ${marine}`, background: fondBtn, color: marine, fontFamily: MONO, fontWeight: 700, fontSize: 11, lineHeight: 1, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 4 }}>{symbole}</button>
  );
  if (fermee) {
    return (
      <button type="button" onClick={() => { setFermee(false); setZ(++pileZ); }}
        style={{ fontFamily: MONO, fontWeight: 700, fontSize: 13, color: marine, background: 'transparent', border: `2px dashed ${marine}`, borderRadius: 8, padding: '18px 14px', cursor: 'pointer', width: '100%', minHeight: 70 }}>↺ Rouvrir « {titre} »</button>
    );
  }
  return (
    <div className={className} style={{ position: 'relative', zIndex: z, transform: `translate(${pos.x}px, ${pos.y}px)${prise ? ' rotate(-1deg)' : ''}`, transition: prise || fige ? 'none' : 'transform .25s cubic-bezier(.3,.8,.3,1)', border: `3px solid ${marine}`, borderRadius: 10, background: fond, boxShadow: `${prise ? 10 : 6}px ${prise ? 10 : 6}px 0 ${marine}`, ...style }}>
      <div onPointerDown={debut} onPointerMove={bouge} onPointerUp={fin} onPointerCancel={fin} onDoubleClick={() => peutGlisser && setPos({ x: 0, y: 0 })}
        style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, padding: '6px 10px', background: barre, borderBottom: reduite ? 'none' : `3px solid ${marine}`, borderRadius: reduite ? 7 : '7px 7px 0 0', cursor: peutGlisser ? (prise ? 'grabbing' : 'grab') : 'default', touchAction: 'auto', userSelect: 'none' }}>
        <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 12, letterSpacing: 1, color: marine, textTransform: 'uppercase', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{titre}</span>
        <span style={{ display: 'flex', gap: 5, flexShrink: 0 }} aria-hidden={sansBoutons ? true : undefined}>
          {sansBoutons ? (
            <>{['–', '□', '✕'].map(s => <span key={s} style={{ width: 20, height: 20, border: `2px solid ${marine}`, background: '#ffffff', borderRadius: 4, fontFamily: MONO, fontWeight: 700, fontSize: 11, display: 'flex', alignItems: 'center', justifyContent: 'center', color: marine }}>{s}</span>)}</>
          ) : (
            <>
              {bouton('–', reduite ? 'Agrandir la fenêtre' : 'Réduire la fenêtre', () => setReduite(r => !r), '#ffffff')}
              {bouton('□', 'Remettre la fenêtre en place', () => { setPos({ x: 0, y: 0 }); setReduite(false); }, '#ffffff')}
              {bouton('✕', 'Fermer la fenêtre', () => setFermee(true), '#ffffff')}
            </>
          )}
        </span>
      </div>
      <div style={{ display: reduite ? 'none' : 'block' }}>{children}</div>
    </div>
  );
}

// ─── COMPOSANT ──────────────────────────────────────────────────────────

interface Props extends PropsReservationVitrine {
  config?: Partial<ConfigInformatique>;
  vendeurId?: number;
  pubActive?: boolean;
  isPreview?: boolean;
}

export default function TemplateInformatique({ config: partiel, vendeurId, pubActive, isPreview, siteId, reservationActive, abonnementActif }: Props) {
  const c = completerInformatique(partiel);
  const { racine, largeur } = useLargeur();
  const mobile = largeur < 760;
  const navCompact = largeur < 1020;
  const glisserOk = largeur >= 900;
  const cacherBadge = useCacherBadge(vendeurId);
  const [menuOuvert, setMenuOuvert] = useState(false);

  const police = POLICES_INFORMATIQUE[c.police];
  const TITRE = police.famille;
  const px = (n: number) => Math.round(n * police.echelle);
  const menthe = c.couleurMenthe; const peche = c.couleurPeche; const marine = c.couleurMarine; const orange = c.couleurOrange; const lilas = c.couleurLilas;
  const doux = rgba(marine, 0.78);
  const bord = rgba(marine, 0.18);
  const papierClair = melange(menthe, '#ffffff', 0.78);
  const fondHero = `linear-gradient(180deg, ${menthe} 0%, ${melange(menthe, peche, 0.55)} 58%, ${peche} 100%)`;
  const grille = `linear-gradient(${rgba(marine, 0.09)} 1px, transparent 1px), linear-gradient(90deg, ${rgba(marine, 0.09)} 1px, transparent 1px)`;

  const [choixCalme, setChoixCalme] = useState<boolean | null>(null);
  useEffect(() => {
    if (isPreview) return;
    try {
      const v = window.localStorage.getItem('in-calme');
      if (v === '1') setChoixCalme(true); else if (v === '0') setChoixCalme(false);
    } catch (e) { /* stockage indisponible */ }
  }, [isPreview]);
  const calme = choixCalme === null ? c.fxCalmeDefaut : choixCalme;
  const changerCalme = () => {
    const suite = !calme; setChoixCalme(suite);
    if (!isPreview) { try { window.localStorage.setItem('in-calme', suite ? '1' : '0'); } catch (e) { /* ignoré */ } }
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
    const nouveaux: HTMLElement[] = Array.prototype.slice.call(el.querySelectorAll('.in-rev:not([data-obs])'));
    const direct = !avecRev || typeof IntersectionObserver === 'undefined';
    if (!direct && !obs.current) {
      obs.current = new IntersectionObserver(entrees => {
        entrees.forEach(e => { if (e.isIntersecting) { (e.target as HTMLElement).classList.add('in-vu'); if (obs.current) obs.current.unobserve(e.target); } });
      }, { threshold: 0.1 });
    }
    nouveaux.forEach(n => {
      n.setAttribute('data-obs', '1');
      const parent = n.parentElement;
      const rang = parent ? Array.prototype.indexOf.call(parent.children, n) : 0;
      n.style.setProperty('--d', `${Math.min(rang, 8) * 0.07}s`);
      if (direct) n.classList.add('in-vu'); else if (obs.current) obs.current.observe(n);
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
        h.style.setProperty('--mx', x.toFixed(3)); h.style.setProperty('--my', y.toFixed(3));
      });
    };
    h.addEventListener('pointermove', bouger);
    return () => { h.removeEventListener('pointermove', bouger); if (raf) window.cancelAnimationFrame(raf); };
  }, [fige, c.fxInclinaison]);

  // ── Barre de diagnostic (accueil) ──
  const [lecture, setLecture] = useState(true);
  const [pct, setPct] = useState(0);
  useEffect(() => {
    if (fige || !c.fxDiagnostic || !lecture) return undefined;
    const t = window.setInterval(() => setPct(p => (p >= 100 ? 0 : Math.min(100, p + 2))), 110);
    return () => window.clearInterval(t);
  }, [fige, c.fxDiagnostic, lecture]);
  const pctAffiche = fige || !c.fxDiagnostic ? 100 : pct;

  // ── Glissière de défilement (suit la vraie page) ──
  const [prog, setProg] = useState(0);
  useEffect(() => {
    if (isPreview || fige) return undefined;
    let raf = 0;
    const calcul = () => {
      raf = 0;
      const h = document.documentElement.scrollHeight - window.innerHeight;
      setProg(h > 0 ? Math.max(0, Math.min(1, window.scrollY / h)) : 0);
    };
    const surDefilement = () => { if (!raf) raf = window.requestAnimationFrame(calcul); };
    window.addEventListener('scroll', surDefilement, { passive: true });
    calcul();
    return () => { window.removeEventListener('scroll', surDefilement); if (raf) window.cancelAnimationFrame(raf); };
  }, [isPreview, fige]);

  // ── Données affichées ──
  const services = c.services.filter(x => x.titre);
  const forfaits = c.forfaits.filter(x => x.nom);
  const symptomes = c.symptomes.filter(x => x.titre);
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

  const voir: Record<SectionIn, boolean> = {
    services: c.sections.services && services.length > 0,
    forfaits: c.sections.forfaits && forfaits.length > 0,
    diagnostic: c.sections.diagnostic && symptomes.length > 0,
    etapes: c.sections.etapes && etapes.length > 0,
    equipe: c.sections.equipe && equipe.length > 0,
    avis: c.sections.avis && avis.length > 0,
    faq: c.sections.faq && faq.length > 0,
    contact: c.sections.contact,
  };
  const ORDRE: [SectionIn, string][] = [
    ['services', 'Services'], ['forfaits', 'Forfaits'], ['diagnostic', 'Diagnostic'], ['etapes', 'Étapes'], ['equipe', 'Équipe'], ['avis', 'Avis'], ['faq', 'FAQ'], ['contact', 'Contact'],
  ];
  const menu = ORDRE.filter(([id]) => voir[id]);
  const aReservation = !!(reservationActive && siteId);
  const allerRdv = () => aller(aReservation ? 'in-reserver' : voir.contact ? 'contact' : 'services');

  const [actif, setActif] = useState('accueil');
  const menuIds = menu.map(m => m[0]).join(',');
  useEffect(() => {
    const el = racine.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const o = new IntersectionObserver(es => { es.forEach(e => { if (e.isIntersecting) setActif(String((e.target as HTMLElement).getAttribute('data-ancre'))); }); }, { rootMargin: '-45% 0px -50% 0px' });
    Array.prototype.forEach.call(el.querySelectorAll('[data-ancre]'), (n: Element) => o.observe(n));
    return () => o.disconnect();
  }, [racine, menuIds]);

  const themeAddon = { primary: orange, primaryText: texteSur(orange), bg: papierClair, cardBg: '#ffffff', border: marine, text: marine, textDim: doux, fontTitre: TITRE, fontTexte: SANS };

  const [choix, setChoix] = useState('');
  const choisir = (nom: string) => { setChoix(nom); aller(voir.contact ? 'contact' : aReservation ? 'in-reserver' : 'forfaits'); };
  const [symp, setSymp] = useState(-1);
  const sympActif = symp >= 0 && symp < symptomes.length ? symptomes[symp] : null;

  const aujourdhui = (() => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; })();
  const champsContact = [
    { id: 'nom', type: 'text' as const, label: 'Votre nom', requis: true },
    { id: 'email', type: 'email' as const, label: 'Courriel', requis: true },
    { id: 'telephone', type: 'tel' as const, label: 'Téléphone' },
    ...(c.sujets.length ? [{ id: 'sujet', type: 'select' as const, label: 'Type de service', options: c.sujets }] : []),
    ...(c.appareils.length ? [{ id: 'appareil', type: 'select' as const, label: 'Appareil', options: c.appareils }] : []),
    ...(c.modes.length ? [{ id: 'mode', type: 'select' as const, label: 'Où intervenir ?', options: c.modes }] : []),
    { id: 'date', type: 'date' as const, label: 'Date souhaitée', min: aujourdhui },
    { id: 'message', type: 'textarea' as const, label: 'Décrivez le problème', requis: true, largeurPleine: true },
  ];
  const composerContact = (form: Record<string, string>) => {
    const l: string[] = [];
    if (choix) l.push(`Demande : ${choix}`);
    if (form.sujet) l.push(`Type de service : ${form.sujet}`);
    if (form.appareil) l.push(`Appareil : ${form.appareil}`);
    if (form.mode) l.push(`Intervention : ${form.mode}`);
    if (form.date) l.push(`Date souhaitée : ${form.date}`);
    l.push('', form.message || '');
    return { sujet: `Demande d’aide — ${choix || form.sujet || form.appareil || 'Informatique'}`.slice(0, 190), message: l.join('\n').slice(0, 4900) };
  };

  // ── WhatsApp ──
  const wa = c.whatsapp.trim();
  const waChiffres = wa.replace(/\D/g, '');
  const lienWhatsapp = !wa ? '' : (/^[+\d\s().-]+$/.test(wa) && waChiffres.length >= 8 && waChiffres.length <= 15)
    ? `https://wa.me/${waChiffres}${c.messageWhatsapp ? `?text=${encodeURIComponent(c.messageWhatsapp)}` : ''}`
    : lienWeb(wa);

  const [faqOuverte, setFaqOuverte] = useState<number>(-1);
  const secPad = mobile ? '64px 16px' : '100px 40px';
  const classeRacine = ['in', fige ? 'in-fige' : '', avecRev ? 'in-avecrev' : ''].filter(Boolean).join(' ');
  const nombreAnime = c.fxCompteur && !fige;
  const barres = [orange, lilas, menthe];

  const bouton = (creux = false): React.CSSProperties => ({
    fontFamily: MONO, fontWeight: 700, fontSize: px(mobile ? 13 : 14), letterSpacing: 1.5, textTransform: 'uppercase', cursor: 'pointer', padding: mobile ? '13px 20px' : '14px 26px', borderRadius: 6,
    border: `3px solid ${marine}`, background: creux ? '#ffffff' : orange, color: creux ? marine : texteSur(orange), display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 10, textDecoration: 'none', lineHeight: 1.15,
    boxShadow: `4px 4px 0 ${marine}`,
  });
  const titreSection = (surtitre: string, t: string, intro: string, surMarine = false) => (
    <div className="in-rev" style={{ marginBottom: mobile ? 30 : 50, maxWidth: 820, marginLeft: 'auto', marginRight: 'auto', textAlign: 'center' }}>
      <p style={{ margin: 0, display: 'inline-block', fontFamily: MONO, background: lilas, color: marine, fontSize: 12.5, fontWeight: 700, letterSpacing: 3, textTransform: 'uppercase', padding: '5px 14px', border: `2px solid ${marine}`, borderRadius: 4, boxShadow: `3px 3px 0 ${marine}` }}>{surtitre}</p>
      <h2 style={{ margin: '20px 0 0', fontFamily: TITRE, fontWeight: 800, fontSize: px(mobile ? 32 : 54), lineHeight: 1.05, textTransform: 'uppercase', color: surMarine ? '#ffffff' : marine, textShadow: `${mobile ? 2 : 3}px ${mobile ? 2 : 3}px 0 ${orange}`, overflowWrap: 'anywhere' }}>{t}</h2>
      {intro && <p style={{ margin: '16px 0 0', fontSize: mobile ? 15.5 : 17.5, lineHeight: 1.7, color: surMarine ? 'rgba(255,255,255,.85)' : doux, fontWeight: 400 }}>{intro}</p>}
    </div>
  );
  const etoiles = (n: number) => <span aria-label={`${n} étoiles sur 5`} style={{ color: orange, letterSpacing: 2, fontSize: 19, textShadow: `0 0 0 ${marine}`, WebkitTextStroke: `1px ${marine}` }}>{'★'.repeat(n)}<span style={{ opacity: 0.25 }}>{'★'.repeat(5 - n)}</span></span>;
  const puce = (actifP: boolean): React.CSSProperties => ({
    fontFamily: TITRE, fontWeight: 600, fontSize: 15, padding: '11px 16px', cursor: 'pointer', borderRadius: 6, border: `3px solid ${marine}`, background: actifP ? orange : '#ffffff', color: actifP ? texteSur(orange) : marine,
    boxShadow: actifP ? `0 0 0 ${marine}` : `3px 3px 0 ${marine}`, transform: actifP ? 'translate(3px, 3px)' : 'none', transition: 'transform .12s, box-shadow .12s', textAlign: 'left',
  });

  const monogramme = (c.nom.trim().charAt(0) || 'I').toUpperCase();
  const logo = (
    <span aria-hidden="true" style={{ width: mobile ? 38 : 48, height: mobile ? 38 : 48, borderRadius: '50%', background: marine, color: menthe, border: `3px solid ${marine}`, boxShadow: `3px 3px 0 ${orange}`, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontFamily: TITRE, fontWeight: 900, fontSize: mobile ? 18 : 24, flexShrink: 0 }}>{monogramme}</span>
  );

  // Icônes de contact en colonne (à droite de l'accueil)
  const iconesContact: { cle: string; lien: string; symbole: string; nom: string }[] = [];
  if (lienWhatsapp) iconesContact.push({ cle: 'wa', lien: lienWhatsapp, symbole: '💬', nom: 'WhatsApp' });
  if (c.telephone.trim()) iconesContact.push({ cle: 'tel', lien: lienTel(c.telephone), symbole: '📞', nom: 'Téléphone' });
  if (c.courriel.trim()) iconesContact.push({ cle: 'mail', lien: `mailto:${c.courriel.trim()}`, symbole: '✉', nom: 'Courriel' });
  if (liens[0]) iconesContact.push({ cle: 'web', lien: liens[0].url, symbole: '↗', nom: liens[0].nom });

  return (
    <div ref={racine} className={classeRacine}
      style={{ position: 'relative', fontFamily: TITRE, color: marine, background: papierClair, overflowX: 'clip', overflowWrap: 'break-word', minHeight: isPreview ? 700 : '100vh' } as React.CSSProperties}>
      <link rel="stylesheet" href={`https://fonts.googleapis.com/css2?family=${police.lien}&family=Space+Mono:wght@400;700&display=swap`} />
      <style>{`
        .in *, .in *::before, .in *::after { box-sizing: border-box; }
        .in a { color: inherit; }
        .in button:focus-visible, .in a:focus-visible, .in input:focus-visible, .in [role="button"]:focus-visible { outline: 3px solid ${orange}; outline-offset: 3px; }
        .in.in-avecrev .in-rev { opacity: 0; transform: translateY(26px); }
        .in.in-avecrev .in-rev.in-vu { opacity: 1; transform: none; transition: opacity .8s ease var(--d, 0s), transform .9s cubic-bezier(.2,.8,.2,1) var(--d, 0s); }
        .in .in-bouton { transition: transform .12s, box-shadow .12s; }
        .in .in-bouton:hover { transform: translate(-2px, -2px); box-shadow: 6px 6px 0 ${marine} !important; }
        .in .in-bouton:active { transform: translate(4px, 4px); box-shadow: 0 0 0 ${marine} !important; }
        .in .in-lien:hover { color: ${orange}; }
        .in .in-photo { transform: perspective(1000px) rotateX(calc(var(--rx, 0) * 1deg)) rotateY(calc(var(--ry, 0) * 1deg)); transition: transform .35s ease-out; }
        .in .in-arriere1 { transform: translate(calc(var(--mx, 0) * -22px), calc(var(--my, 0) * -16px)); transition: transform .5s ease-out; }
        .in .in-arriere2 { transform: translate(calc(var(--mx, 0) * 16px), calc(var(--my, 0) * 12px)); transition: transform .5s ease-out; }
        .in .in-glisse { animation: in-glisse 5s ease-in-out infinite alternate; }
        @keyframes in-glisse { from { top: 4%; } to { top: 62%; } }
        .in .in-curseur { animation: in-curseur 1s steps(2) infinite; }
        @keyframes in-curseur { 50% { opacity: 0; } }
        .in .in-flot { animation: in-flot 6s ease-in-out infinite; }
        @keyframes in-flot { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }
        .in .in-marq { display: flex; width: max-content; animation: in-defile 36s linear infinite; }
        @keyframes in-defile { to { transform: translateX(-50%); } }
        .in .in-entre { animation: in-entre .4s ease both; }
        @keyframes in-entre { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
        .in .in-faq-q { width: 100%; text-align: left; background: none; border: none; cursor: pointer; display: flex; justify-content: space-between; align-items: center; gap: 16px; padding: 18px 16px; font-family: ${TITRE}; font-weight: 600; color: ${marine}; font-size: ${px(mobile ? 16 : 18)}px; }
        .in .in-plus { transition: transform .25s; flex-shrink: 0; width: 30px; height: 30px; border: 3px solid ${marine}; border-radius: 6px; background: ${orange}; color: ${marine}; display: inline-flex; align-items: center; justify-content: center; font-family: ${MONO}; font-weight: 700; font-size: 18px; line-height: 1; }
        .in.in-fige *, .in.in-fige *::before, .in.in-fige *::after { animation: none !important; }
        .in.in-fige .in-photo, .in.in-fige .in-arriere1, .in.in-fige .in-arriere2 { transition: none !important; }
        .in.in-fige .in-glisse { top: 30%; }
        .in.in-fige .in-rev { opacity: 1 !important; transform: none !important; }
        .in.in-fige .in-marq { width: auto; flex-wrap: wrap; justify-content: center; }
        .in.in-fige .in-marq .in-copie { display: none; }
        @media (prefers-reduced-motion: reduce) {
          .in *, .in *::before, .in *::after { animation: none !important; transition: none !important; }
          .in .in-rev { opacity: 1 !important; transform: none !important; }
        }
      `}</style>

      {/* ── MENU ── */}
      <nav aria-label="Menu principal" style={{ position: isPreview ? 'sticky' : 'fixed', top: 0, left: 0, right: 0, zIndex: 60, background: rgba(menthe, 0.93), backdropFilter: 'blur(10px)', WebkitBackdropFilter: 'blur(10px)', borderBottom: `3px solid ${marine}` }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14, maxWidth: 1400, margin: '0 auto', minHeight: mobile ? 64 : 84, padding: mobile ? '0 14px' : '0 40px' }}>
          <button type="button" onClick={() => { setMenuOuvert(false); racine.current?.scrollIntoView({ behavior: fige ? 'auto' : 'smooth', block: 'start' }); }}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: marine, fontFamily: TITRE, padding: 0, display: 'flex', alignItems: 'center', gap: 12, minWidth: 0, textAlign: 'left' }}>
            {logo}
            <span style={{ fontWeight: 800, fontSize: px(mobile ? 17 : 22), textTransform: 'uppercase', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{c.nom}</span>
          </button>
          {!navCompact && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, background: lilas, border: `3px solid ${marine}`, borderRadius: 8, boxShadow: `4px 4px 0 ${marine}`, padding: '6px 8px' }}>
              {menu.map(([id, nom]) => (
                <button key={id} type="button" onClick={() => aller(id)} aria-current={actif === id ? 'true' : undefined}
                  style={{ background: actif === id ? orange : 'transparent', color: actif === id ? texteSur(orange) : marine, border: 'none', borderRadius: 5, cursor: 'pointer', fontFamily: MONO, fontWeight: 700, fontSize: 12.5, letterSpacing: 1, textTransform: 'uppercase', padding: '8px 12px', whiteSpace: 'nowrap' }}>{nom}</button>
              ))}
            </div>
          )}
          {navCompact && (
            <button type="button" aria-label={menuOuvert ? 'Fermer le menu' : 'Ouvrir le menu'} aria-expanded={menuOuvert} onClick={() => setMenuOuvert(o => !o)}
              style={{ background: lilas, border: `3px solid ${marine}`, borderRadius: 8, boxShadow: `3px 3px 0 ${marine}`, width: 48, height: 42, cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 5, flexShrink: 0 }}>
              {[0, 1, 2].map(i => <span key={i} style={{ display: 'block', width: 20, height: 3, background: marine, borderRadius: 2 }} />)}
            </button>
          )}
        </div>
        {navCompact && menuOuvert && (
          <div style={{ background: lilas, borderTop: `3px solid ${marine}`, padding: '8px 16px 18px', display: 'flex', flexDirection: 'column', maxHeight: '72vh', overflowY: 'auto' }}>
            {menu.map(([id, nom]) => (
              <button key={id} type="button" onClick={() => aller(id)}
                style={{ textAlign: 'left', background: 'none', border: 'none', borderBottom: `2px solid ${bord}`, cursor: 'pointer', color: marine, fontFamily: MONO, fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase', fontSize: 14, padding: '14px 4px' }}>{actif === id ? '▶ ' : ''}{nom}</button>
            ))}
            <button type="button" className="in-bouton" onClick={() => { setMenuOuvert(false); allerRdv(); }} style={{ ...bouton(), marginTop: 14 }}>{c.boutonSecondaire || 'Nous contacter'}</button>
          </div>
        )}
      </nav>
      {!isPreview && <div style={{ height: mobile ? 64 : 84, background: menthe }} />}

      {/* ── ACCUEIL ── */}
      <header ref={accueil} data-ancre="accueil" style={{ position: 'relative', overflow: 'hidden', background: fondHero, padding: mobile ? '40px 16px 70px' : '64px 40px 100px' } as React.CSSProperties}>
        <div aria-hidden="true" style={{ position: 'absolute', inset: 0, backgroundImage: grille, backgroundSize: '42px 42px', pointerEvents: 'none' }} />
        <div style={{ position: 'relative', zIndex: 2, maxWidth: 1250, margin: '0 auto', display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'minmax(0, 1fr) minmax(0, 1.05fr)', gap: mobile ? 40 : 40, alignItems: 'center' }}>
          <div style={{ minWidth: 0 }}>
            <p style={{ margin: 0, fontFamily: MONO, fontWeight: 700, fontSize: mobile ? 12 : 14, letterSpacing: 3, textTransform: 'uppercase' }}>{c.surtitre}<span className="in-curseur" aria-hidden="true">_</span></p>
            <h1 style={{ margin: '14px 0 0', fontFamily: TITRE, fontWeight: 800, textTransform: 'uppercase', lineHeight: 1.02, overflowWrap: 'anywhere' }}>
              <span style={{ display: 'block', fontSize: px(Math.round(Math.max(24, Math.min(44, Math.min(largeur, 1300) * (mobile ? 0.07 : 0.032))))), color: marine, letterSpacing: 2 }}>{c.titre}</span>
              <span style={{ display: 'block', marginTop: 4, fontSize: px(Math.round(Math.max(40, Math.min(94, Math.min(largeur, 1300) * (mobile ? 0.13 : 0.066))))), fontWeight: 900, color: marine, textShadow: `${mobile ? 3 : 5}px ${mobile ? 3 : 5}px 0 ${orange}` }}>{c.titreGrand}</span>
            </h1>
            {c.intro && <p style={{ margin: '22px 0 0', maxWidth: 520, fontSize: mobile ? 15.5 : 17, lineHeight: 1.7, fontWeight: 400 }}>{c.intro}</p>}
            <div style={{ marginTop: 28, display: 'flex', gap: 16, flexWrap: 'wrap' }}>
              {c.boutonPrincipal && <button type="button" className="in-bouton" style={bouton()} onClick={() => aller(voir.services ? 'services' : voir.contact ? 'contact' : 'accueil')}>{c.boutonPrincipal}</button>}
              {c.boutonSecondaire && <button type="button" className="in-bouton" style={bouton(true)} onClick={allerRdv}>{c.boutonSecondaire}</button>}
            </div>
            {/* barre de diagnostic + interrupteur « Effets » */}
            <div style={{ marginTop: mobile ? 30 : 44, display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, background: lilas, border: `3px solid ${marine}`, borderRadius: 8, boxShadow: `4px 4px 0 ${marine}`, padding: '8px 12px', flex: '1 1 260px', maxWidth: 440, minWidth: 0 }}>
                <button type="button" onClick={() => setLecture(l => !l)} aria-label={lecture ? 'Mettre le diagnostic en pause' : 'Relancer le diagnostic'} aria-pressed={!lecture}
                  style={{ width: 28, height: 28, border: `2px solid ${marine}`, background: '#ffffff', borderRadius: 4, cursor: 'pointer', fontFamily: MONO, fontWeight: 700, fontSize: 11, color: marine, flexShrink: 0 }}>{lecture && !fige ? '❚❚' : '▶'}</button>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontFamily: MONO, fontSize: 11, fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase', display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{pctAffiche >= 100 ? 'Terminé ✓' : c.diagnosticTexte}</span><span>{pctAffiche} %</span>
                  </div>
                  <div role="progressbar" aria-label={c.diagnosticTexte} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pctAffiche} style={{ height: 12, marginTop: 4, background: '#ffffff', border: `2px solid ${marine}`, borderRadius: 3, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${pctAffiche}%`, background: `repeating-linear-gradient(90deg, ${orange} 0 10px, ${melange(orange, '#ffffff', 0.35)} 10px 14px)` }} />
                  </div>
                </div>
              </div>
              {c.fxBoutonCalme && (
                <button type="button" onClick={changerCalme} role="switch" aria-checked={!calme} aria-label="Effets visuels"
                  style={{ width: 62, height: 32, border: `3px solid ${marine}`, borderRadius: 16, background: calme ? '#ffffff' : orange, cursor: 'pointer', padding: 0, position: 'relative', boxShadow: `3px 3px 0 ${marine}`, flexShrink: 0 }}>
                  <span aria-hidden="true" style={{ position: 'absolute', top: 3, left: calme ? 3 : 31, width: 20, height: 20, borderRadius: '50%', background: marine, transition: 'left .2s' }} />
                </button>
              )}
            </div>
          </div>

          {/* fenêtres empilées */}
          <div style={{ position: 'relative', minWidth: 0, paddingRight: mobile ? 0 : 56, paddingBottom: mobile ? 14 : 0 }}>
            <div className="in-arriere2" aria-hidden="true" style={{ position: 'absolute', top: mobile ? -14 : -30, left: mobile ? 14 : 70, right: mobile ? -6 : 8, bottom: mobile ? 30 : 60, zIndex: 0 }}>
              <Fenetre titre="notes.txt" barre={menthe} marine={marine} glisser={false} fige sansBoutons style={{ height: '100%' }}><span /></Fenetre>
            </div>
            <div className="in-arriere1" aria-hidden="true" style={{ position: 'absolute', top: mobile ? 8 : 4, left: mobile ? 22 : 40, right: mobile ? 8 : 28, bottom: mobile ? 14 : 32, zIndex: 1 }}>
              <Fenetre titre="photos.png" barre={lilas} marine={marine} glisser={false} fige sansBoutons style={{ height: '100%' }}>
                {c.photoArriere && <div style={{ height: 200, backgroundImage: `url("${c.photoArriere.replace(/["\\\n\r]/g, encodeURIComponent)}")`, backgroundSize: 'cover', backgroundPosition: 'center', opacity: 0.9 }} />}
              </Fenetre>
            </div>
            <div className="in-photo" style={{ position: 'relative', zIndex: 3 }}>
              <Fenetre titre={c.titreFenetre} barre={orange} marine={marine} glisser={glisserOk && c.fxDeplacer} fige={fige} style={{ marginRight: mobile ? 8 : 0 }}>
                <div style={{ position: 'relative', height: mobile ? 250 : 400, background: `linear-gradient(135deg, ${menthe}, ${lilas})`, overflow: 'hidden', borderRadius: '0 0 7px 7px' }}>
                  {c.photoAccueil
                    ? <img src={c.photoAccueil} alt="" loading="eager" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                    : <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84 }} aria-hidden="true">💻</div>}
                </div>
              </Fenetre>
            </div>
            {/* colonne d'icônes et glissière */}
            {!mobile && (
              <div style={{ position: 'absolute', right: 0, top: 36, bottom: 40, width: 44, zIndex: 4, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
                {iconesContact.slice(0, 4).map(i => (
                  <a key={i.cle} href={i.lien} target={i.cle === 'tel' || i.cle === 'mail' ? undefined : '_blank'} rel="noopener noreferrer" aria-label={i.nom} title={i.nom}
                    style={{ width: 34, height: 34, borderRadius: '50%', border: `3px solid ${marine}`, background: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none', fontSize: 15, boxShadow: `2px 2px 0 ${marine}` }}>{i.symbole}</a>
                ))}
                <div aria-hidden="true" style={{ marginTop: 'auto', width: 30, flex: '1 1 120px', maxHeight: 220, border: `3px solid ${marine}`, borderRadius: 6, background: '#ffffff', display: 'flex', flexDirection: 'column', alignItems: 'center', overflow: 'hidden' }}>
                  <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 13, color: marine, lineHeight: '22px', borderBottom: `2px solid ${marine}`, width: '100%', textAlign: 'center', background: orange }}>+</span>
                  <div style={{ position: 'relative', flex: 1, width: '100%' }}>
                    <span className={isPreview && !fige ? 'in-glisse' : undefined} style={{ position: 'absolute', left: 3, right: 3, top: isPreview ? undefined : `${4 + prog * 58}%`, height: '30%', background: menthe, border: `2px solid ${marine}`, borderRadius: 3, transition: 'top .15s linear' }} />
                  </div>
                  <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 13, color: marine, lineHeight: '22px', borderTop: `2px solid ${marine}`, width: '100%', textAlign: 'center', background: orange }}>–</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* ── BANDEAU DÉFILANT ── */}
      {c.fxBandeau && bandeau.length > 0 && (
        <div aria-hidden="true" style={{ background: marine, overflow: 'hidden', borderTop: `3px solid ${marine}`, borderBottom: `3px solid ${marine}` }}>
          <div className="in-marq" style={{ padding: '14px 0', color: menthe, fontFamily: MONO, fontWeight: 700, fontSize: px(mobile ? 14 : 17), letterSpacing: 2, textTransform: 'uppercase' }}>
            {[0, 1].map(copie => (
              <div key={copie} className={copie ? 'in-copie' : undefined} style={{ display: 'flex', flexShrink: 0 }}>
                {bandeau.concat(bandeau).map((t, i) => <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: 22, paddingRight: 22, whiteSpace: 'nowrap' }}>{t}<span style={{ color: orange }}>■</span></span>)}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── CHIFFRES ── */}
      {chiffres.length > 0 && (
        <div style={{ background: papierClair, backgroundImage: grille, backgroundSize: '42px 42px', padding: mobile ? '50px 16px 8px' : '80px 40px 12px' }}>
          <div style={{ maxWidth: 1200, margin: '0 auto', display: 'grid', gridTemplateColumns: mobile ? 'repeat(2, minmax(0, 1fr))' : `repeat(${chiffres.length}, minmax(0, 1fr))`, gap: mobile ? 22 : 26 }}>
            {chiffres.map((x, i) => (
              <div key={i} className="in-rev" style={{ textAlign: 'center', minWidth: 0 }}>
                <p style={{ margin: 0, fontWeight: 900, fontSize: px(mobile ? 38 : 58), lineHeight: 1.05, color: marine, textShadow: `3px 3px 0 ${[orange, lilas, menthe, orange][i % 4]}`, fontVariantNumeric: 'tabular-nums' }}><Compte valeur={x.valeur} actif={nombreAnime} /></p>
                <p style={{ margin: '10px 0 0', fontSize: mobile ? 14 : 16, color: doux, fontWeight: 600 }}>{x.nom}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── SERVICES ── */}
      {voir.services && (
        <section data-ancre="services" style={{ background: papierClair, backgroundImage: grille, backgroundSize: '42px 42px', padding: secPad }}>
          <div style={{ maxWidth: 1250, margin: '0 auto' }}>
            {titreSection('Services', c.titreServices, c.texteServices)}
            <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'repeat(auto-fit, minmax(300px, 1fr))', gap: mobile ? 26 : 34 }}>
              {services.map((s, i) => (
                <div key={i} className="in-rev" style={{ minWidth: 0, display: 'flex' }}>
                  <Fenetre titre={`service_${String(i + 1).padStart(2, '0')}`} barre={barres[i % 3]} marine={marine} glisser={glisserOk && c.fxDeplacer} fige={fige} style={{ width: '100%' }}>
                    <div style={{ padding: mobile ? '20px 18px 22px' : '26px 24px 28px' }}>
                      {s.emoji && <div aria-hidden="true" style={{ width: 58, height: 58, border: `3px solid ${marine}`, borderRadius: 8, background: [menthe, peche, lilas][i % 3], display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, boxShadow: `3px 3px 0 ${marine}` }}>{s.emoji}</div>}
                      <h3 style={{ margin: '16px 0 0', fontWeight: 800, fontSize: px(21), textTransform: 'uppercase', lineHeight: 1.15 }}>{s.titre}</h3>
                      {s.texte && <p style={{ margin: '10px 0 0', fontSize: 15.5, lineHeight: 1.65, color: doux }}>{s.texte}</p>}
                      {s.prix && <p style={{ margin: '16px 0 0', display: 'inline-block', fontFamily: MONO, fontWeight: 700, fontSize: 13, background: marine, color: menthe, padding: '5px 12px', borderRadius: 4 }}>{s.prix}</p>}
                    </div>
                  </Fenetre>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── FORFAITS ── */}
      {voir.forfaits && (
        <section data-ancre="forfaits" style={{ background: fondHero, padding: secPad, position: 'relative', overflow: 'hidden' }}>
          <div aria-hidden="true" style={{ position: 'absolute', inset: 0, backgroundImage: grille, backgroundSize: '42px 42px', pointerEvents: 'none' }} />
          <div style={{ maxWidth: 1200, margin: '0 auto', position: 'relative' }}>
            {titreSection('Forfaits', c.titreForfaits, c.texteForfaits)}
            <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : `repeat(${Math.min(forfaits.length, 3)}, minmax(0, 1fr))`, gap: mobile ? 28 : 34, alignItems: 'stretch' }}>
              {forfaits.map((f, i) => {
                const vedette = !!f.badge;
                return (
                  <div key={i} className="in-rev" style={{ minWidth: 0, display: 'flex' }}>
                    <Fenetre titre={f.badge || `forfait_${i + 1}`} barre={vedette ? orange : barres[(i + 1) % 3]} marine={marine} fond={vedette ? marine : '#ffffff'} glisser={glisserOk && c.fxDeplacer} fige={fige} style={{ width: '100%', display: 'flex', flexDirection: 'column' }}>
                      <div style={{ padding: mobile ? '22px 18px' : '28px 26px', color: vedette ? '#ffffff' : marine, display: 'flex', flexDirection: 'column', minHeight: mobile ? 0 : 380 }}>
                        <h3 style={{ margin: 0, fontWeight: 800, fontSize: px(24), textTransform: 'uppercase' }}>{f.nom}</h3>
                        {f.pour && <p style={{ margin: '4px 0 0', fontSize: 14.5, opacity: 0.8 }}>{f.pour}</p>}
                        <p style={{ margin: '16px 0 0', lineHeight: 1 }}>
                          {f.prix > 0 ? <><strong style={{ fontWeight: 900, fontSize: px(46), color: vedette ? menthe : marine, textShadow: vedette ? 'none' : `3px 3px 0 ${orange}` }}>{argent(f.prix, c.devise)}</strong>{f.unite && <span style={{ fontFamily: MONO, fontSize: 12.5, opacity: 0.85 }}> {f.unite}</span>}</> : <strong style={{ fontWeight: 900, fontSize: px(28) }}>Sur demande</strong>}
                        </p>
                        <ul style={{ listStyle: 'none', margin: '20px 0 22px', padding: 0, display: 'grid', gap: 10, fontSize: 15.5 }}>
                          {lignes(f.inclus, 8, 70).map((l, k) => <li key={k} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}><span aria-hidden="true" style={{ color: vedette ? menthe : orange, fontFamily: MONO, fontWeight: 700 }}>▸</span>{l}</li>)}
                        </ul>
                        <button type="button" className="in-bouton" onClick={() => choisir(f.nom)} style={{ ...bouton(!vedette), marginTop: 'auto', width: '100%', boxShadow: vedette ? `4px 4px 0 ${menthe}` : `4px 4px 0 ${marine}` }}>{c.boutonForfait || 'Choisir'}</button>
                      </div>
                    </Fenetre>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ── DIAGNOSTIC EXPRESS ── */}
      {voir.diagnostic && (
        <section data-ancre="diagnostic" style={{ background: papierClair, backgroundImage: grille, backgroundSize: '42px 42px', padding: secPad }}>
          <div style={{ maxWidth: 1050, margin: '0 auto' }}>
            {titreSection('Diagnostic', c.titreDiagnostic, c.texteDiagnostic)}
            <div className="in-rev">
              <Fenetre titre="diagnostic_express" barre={lilas} marine={marine} glisser={glisserOk && c.fxDeplacer} fige={fige}>
                <div style={{ padding: mobile ? '20px 14px' : '30px 30px' }}>
                  <div role="group" aria-label="Choisissez votre problème" style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'repeat(auto-fit, minmax(260px, 1fr))', gap: 14 }}>
                    {symptomes.map((x, i) => (
                      <button key={i} type="button" aria-pressed={symp === i} onClick={() => setSymp(symp === i ? -1 : i)} style={puce(symp === i)}>
                        <span aria-hidden="true" style={{ marginRight: 8 }}>{x.emoji}</span>{x.titre}
                      </button>
                    ))}
                  </div>
                  {sympActif && (
                    <div key={symp} className={fige ? undefined : 'in-entre'} style={{ marginTop: 24, border: `3px solid ${marine}`, borderRadius: 8, background: papierClair, padding: mobile ? '16px 14px' : '22px 24px', boxShadow: `4px 4px 0 ${marine}` }}>
                      <p style={{ margin: 0, fontFamily: MONO, fontWeight: 700, fontSize: 12.5, letterSpacing: 2, textTransform: 'uppercase', color: orange }}>▸ Résultat</p>
                      {sympActif.conseil && <p style={{ margin: '10px 0 0', fontSize: mobile ? 16 : 17.5, lineHeight: 1.65 }}>{sympActif.conseil}</p>}
                      {sympActif.service && <p style={{ margin: '12px 0 0', fontSize: 15 }}>Service conseillé : <strong style={{ background: menthe, padding: '2px 8px', borderRadius: 4, border: `2px solid ${marine}` }}>{sympActif.service}</strong></p>}
                      <button type="button" className="in-bouton" onClick={() => choisir(sympActif.service || sympActif.titre)} style={{ ...bouton(), marginTop: 18 }}>{c.boutonSymptome || 'Demander de l’aide'}</button>
                    </div>
                  )}
                </div>
              </Fenetre>
            </div>
          </div>
        </section>
      )}

      {/* ── ÉTAPES ── */}
      {voir.etapes && (
        <section data-ancre="etapes" style={{ background: marine, padding: secPad, position: 'relative', overflow: 'hidden' }}>
          <div style={{ maxWidth: 1150, margin: '0 auto' }}>
            {titreSection('Étapes', c.titreEtapes, c.texteEtapes, true)}
            <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : `repeat(${Math.min(etapes.length, 4)}, minmax(0, 1fr))`, gap: mobile ? 22 : 24 }}>
              {etapes.map((e, i) => (
                <div key={i} className="in-rev" style={{ position: 'relative', background: '#ffffff', border: `3px solid ${menthe}`, borderRadius: 10, padding: mobile ? '22px 18px' : '26px 22px', boxShadow: `6px 6px 0 ${[orange, lilas, menthe, peche][i % 4]}`, minWidth: 0 }}>
                  <span aria-hidden="true" style={{ fontFamily: MONO, fontWeight: 700, fontSize: 13, background: marine, color: menthe, padding: '4px 10px', borderRadius: 4 }}>{String(i + 1).padStart(2, '0')} / {String(etapes.length).padStart(2, '0')}</span>
                  <h3 style={{ margin: '14px 0 0', fontWeight: 800, fontSize: px(19), textTransform: 'uppercase', lineHeight: 1.15, color: marine }}>{e.titre}</h3>
                  {e.texte && <p style={{ margin: '8px 0 0', fontSize: 15, lineHeight: 1.6, color: doux }}>{e.texte}</p>}
                  <div aria-hidden="true" style={{ height: 8, marginTop: 16, background: rgba(marine, 0.1), border: `2px solid ${marine}`, borderRadius: 3, overflow: 'hidden' }}><div style={{ height: '100%', width: `${((i + 1) / etapes.length) * 100}%`, background: orange }} /></div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── ÉQUIPE ── */}
      {voir.equipe && (
        <section data-ancre="equipe" style={{ background: papierClair, backgroundImage: grille, backgroundSize: '42px 42px', padding: secPad }}>
          <div style={{ maxWidth: 1100, margin: '0 auto' }}>
            {titreSection('Équipe', c.titreEquipe, c.texteEquipe)}
            <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'repeat(auto-fit, minmax(260px, 1fr))', gap: mobile ? 26 : 34 }}>
              {equipe.map((g, i) => (
                <div key={g.nom + i} className="in-rev" style={{ minWidth: 0 }}>
                  <Fenetre titre={`profil_${i + 1}`} barre={barres[(i + 2) % 3]} marine={marine} glisser={glisserOk && c.fxDeplacer} fige={fige}>
                    <div style={{ padding: mobile ? '22px 18px' : '28px 24px', textAlign: 'center' }}>
                      <div style={{ width: 118, height: 118, margin: '0 auto 16px', border: `3px solid ${marine}`, borderRadius: 10, background: `linear-gradient(135deg, ${menthe}, ${lilas})`, boxShadow: `4px 4px 0 ${orange}`, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                        {g.photo
                          ? <img src={g.photo} alt="" loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                          : <span aria-hidden="true" style={{ fontWeight: 900, fontSize: 48, color: marine }}>{g.nom.trim().charAt(0).toUpperCase()}</span>}
                      </div>
                      <h3 style={{ margin: 0, fontWeight: 800, fontSize: px(20), textTransform: 'uppercase' }}>{g.nom}</h3>
                      {g.role && <p style={{ margin: '6px 0 0', fontFamily: MONO, color: orange, fontWeight: 700, fontSize: 12.5, letterSpacing: 1.5, textTransform: 'uppercase' }}>{g.role}</p>}
                      {g.texte && <p style={{ margin: '12px 0 0', fontSize: 15, lineHeight: 1.65, color: doux }}>{g.texte}</p>}
                    </div>
                  </Fenetre>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── AVIS ── */}
      {voir.avis && (
        <section data-ancre="avis" style={{ background: fondHero, padding: secPad, position: 'relative', overflow: 'hidden' }}>
          <div aria-hidden="true" style={{ position: 'absolute', inset: 0, backgroundImage: grille, backgroundSize: '42px 42px', pointerEvents: 'none' }} />
          <div style={{ maxWidth: 1250, margin: '0 auto', position: 'relative' }}>
            {titreSection('Témoignages', c.titreAvis, c.texteAvis)}
            <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'repeat(auto-fit, minmax(300px, 1fr))', gap: mobile ? 26 : 32 }}>
              {avis.map((a, i) => (
                <div key={i} className="in-rev" style={{ minWidth: 0, display: 'flex' }}>
                  <Fenetre titre={`message_${i + 1}`} barre={barres[i % 3]} marine={marine} glisser={glisserOk && c.fxDeplacer} fige={fige} style={{ width: '100%', display: 'flex', flexDirection: 'column' }}>
                    <figure style={{ margin: 0, padding: mobile ? '20px 18px' : '26px 24px', display: 'flex', flexDirection: 'column', minHeight: mobile ? 0 : 200 }}>
                      {etoiles(a.note)}
                      <blockquote style={{ margin: '14px 0 18px', fontSize: px(mobile ? 16.5 : 18), lineHeight: 1.6, fontWeight: 600 }}>« {a.citation} »</blockquote>
                      <figcaption style={{ marginTop: 'auto', fontSize: 14.5 }}><strong style={{ fontWeight: 800, fontSize: 16 }}>{a.nom}</strong>{a.detail && <span style={{ color: doux }}> · {a.detail}</span>}</figcaption>
                    </figure>
                  </Fenetre>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── FAQ ── */}
      {voir.faq && (
        <section data-ancre="faq" style={{ background: papierClair, backgroundImage: grille, backgroundSize: '42px 42px', padding: secPad }}>
          <div style={{ maxWidth: 900, margin: '0 auto' }}>
            {titreSection('FAQ', c.titreFaq, c.texteFaq)}
            <div className="in-rev">
              <Fenetre titre="aide.faq" barre={lilas} marine={marine} glisser={false} fige={fige} sansBoutons>
                <div>
                  {faq.map((f, i) => {
                    const ouverte = faqOuverte === i;
                    return (
                      <div key={i} style={{ borderBottom: i === faq.length - 1 ? 'none' : `2px solid ${marine}` }}>
                        <button type="button" className="in-faq-q" aria-expanded={ouverte} aria-controls={`in-faq-${i}`} onClick={() => setFaqOuverte(ouverte ? -1 : i)}>
                          <span>{f.question}</span><span className="in-plus" aria-hidden="true" style={{ transform: ouverte ? 'rotate(45deg)' : 'none' }}>+</span>
                        </button>
                        {ouverte && f.reponse && <p id={`in-faq-${i}`} className={fige ? undefined : 'in-entre'} style={{ margin: 0, padding: '0 16px 20px', fontSize: 16, lineHeight: 1.7, color: doux }}>{f.reponse}</p>}
                      </div>
                    );
                  })}
                </div>
              </Fenetre>
            </div>
          </div>
        </section>
      )}

      {/* ── CONTACT ET HORAIRES ── */}
      {voir.contact && (
        <section data-ancre="contact" style={{ background: fondHero, padding: secPad, position: 'relative', overflow: 'hidden' }}>
          <div aria-hidden="true" style={{ position: 'absolute', inset: 0, backgroundImage: grille, backgroundSize: '42px 42px', pointerEvents: 'none' }} />
          <div style={{ maxWidth: 1200, margin: '0 auto', position: 'relative', zIndex: 1 }}>
            {titreSection('Contact', c.titreContact, c.texteContact)}
            {choix && (
              <div className="in-rev" style={{ border: `3px solid ${marine}`, borderRadius: 8, background: '#ffffff', boxShadow: `4px 4px 0 ${marine}`, padding: '12px 16px', marginBottom: 24, display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                <strong style={{ fontFamily: MONO, fontSize: 13, textTransform: 'uppercase' }}>Votre demande :</strong>
                <span style={{ background: menthe, border: `2px solid ${marine}`, padding: '3px 6px 3px 12px', fontSize: 15, display: 'inline-flex', alignItems: 'center', gap: 6, borderRadius: 4 }}>{choix}
                  <button type="button" onClick={() => setChoix('')} aria-label="Retirer la demande" style={{ background: 'none', border: 'none', cursor: 'pointer', color: marine, fontSize: 16, lineHeight: 1, padding: '0 6px' }}>✕</button>
                </span>
              </div>
            )}
            <div style={{ display: 'grid', gridTemplateColumns: mobile || (horaires.length === 0 && !adresse && !c.telephone && !zone) ? 'minmax(0, 1fr)' : 'minmax(0, 1.2fr) minmax(0, 0.8fr)', gap: mobile ? 28 : 36, alignItems: 'start' }}>
              <div className="in-rev">
                <Fenetre titre="nouvelle_demande" barre={orange} marine={marine} glisser={false} fige={fige} sansBoutons>
                  <div style={{ padding: mobile ? '22px 16px' : '32px 34px' }}>
                    <AddonContactVitrine
                      isMobile={mobile}
                      theme={{ ...themeAddon, taille: 'grand' }}
                      data={{
                        titre: '',
                        champs: champsContact,
                        boutonTexte: c.boutonContact,
                        messageSuccesTitre: c.succesTitre,
                        messageSuccesTexte: c.succesTexte,
                        messageSuccesEmoji: '💻',
                        endpoint: '/api/vitrines-contact',
                        vendeurId: vendeurId || 0,
                        templateId: 'vitrine-informatique',
                        composerMessage: composerContact,
                      }}
                    />
                  </div>
                </Fenetre>
              </div>
              {(horaires.length > 0 || adresse || c.telephone || zone) && (
                <div className="in-rev">
                  <Fenetre titre="infos.txt" barre={lilas} marine={marine} glisser={false} fige={fige} sansBoutons>
                    <div style={{ padding: mobile ? '22px 16px' : '28px 26px' }}>
                      {horaires.length > 0 && (
                        <>
                          <h3 style={{ margin: '0 0 12px', fontWeight: 800, fontSize: px(20), textTransform: 'uppercase' }}>Heures d’ouverture</h3>
                          <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 8, fontSize: 15.5 }}>{horaires.map((h, i) => <li key={i} style={{ borderBottom: `2px dashed ${bord}`, paddingBottom: 8 }}>{h}</li>)}</ul>
                        </>
                      )}
                      {zone && <p style={{ margin: horaires.length ? '18px 0 0' : 0, lineHeight: 1.6 }}>🗺 <strong>Zone de service :</strong> {zone}</p>}
                      {adresse && <p style={{ margin: '12px 0 0', lineHeight: 1.6 }}>📍 {adresse}</p>}
                      {c.telephone && <p style={{ margin: '10px 0 0', fontWeight: 700 }}>📞 <a href={lienTel(c.telephone)}>{c.telephone}</a></p>}
                    </div>
                  </Fenetre>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* ── RÉSERVATION ET ABONNEMENT (add-ons) ── */}
      <AddonsReservationVitrine siteId={siteId} reservationActive={reservationActive} abonnementActif={abonnementActif}
        idReservation="in-reserver" idAbonnement="in-abonnements" theme={themeAddon} />

      {/* ── PUB SPONSOR (add-on) ── */}
      {pubActive && !!vendeurId && (
        <div style={{ background: papierClair, padding: '10px 16px 34px' }}>
          <div style={{ maxWidth: 1100, margin: '0 auto', background: '#ffffff', border: `3px solid ${marine}`, borderRadius: 10, boxShadow: `5px 5px 0 ${marine}`, padding: 16 }}>
            <AddonPubSponsor theme={themeAddon} data={{ siteId: vendeurId, gestionnaireId: vendeurId, pubActive, categorieSite: 'general', titreLabel: 'Nos partenaires' }} />
          </div>
        </div>
      )}

      {/* ── PIED DE PAGE ── */}
      <footer style={{ background: marine, color: '#ffffff', padding: mobile ? '48px 16px 96px' : '64px 40px 90px' }}>
        <div style={{ maxWidth: 1300, margin: '0 auto' }}>
          {!!vendeurId && (
            <div style={{ maxWidth: 900, margin: '0 0 36px' }}>
              <BoutiqueInfolettre gestionnaireId={vendeurId} couleur={orange}
                theme={{ titre: '#ffffff', doux: 'rgba(255,255,255,.78)', bord: 'rgba(255,255,255,.4)', champFond: '#ffffff', champBord: 'rgba(255,255,255,.6)', champTexte: '#111111', boutonTexte: texteSur(orange) }} />
            </div>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'minmax(0, 1.2fr) minmax(0, 1fr) minmax(0, 1fr)', gap: mobile ? 26 : 40, alignItems: 'start' }}>
            <div>
              <p style={{ margin: 0, fontWeight: 800, fontSize: px(mobile ? 22 : 26), textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: 12 }}><span aria-hidden="true" style={{ width: 38, height: 38, borderRadius: '50%', background: menthe, color: marine, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: 18, flexShrink: 0 }}>{monogramme}</span>{c.nom}</p>
              <div style={{ marginTop: 14, fontSize: 15.5, lineHeight: 1.7, color: 'rgba(255,255,255,.82)' }}>
                {adresse && <p style={{ margin: 0 }}>{adresse}</p>}
                {c.telephone && <p style={{ margin: 0 }}><a href={lienTel(c.telephone)} className="in-lien">{c.telephone}</a></p>}
                {c.courriel && <p style={{ margin: 0, overflowWrap: 'anywhere' }}><a href={`mailto:${c.courriel}`} className="in-lien">{c.courriel}</a></p>}
              </div>
            </div>
            {liens.length > 0 && (
              <div>
                <p style={{ margin: '0 0 10px', fontFamily: MONO, fontWeight: 700, fontSize: 13, letterSpacing: 2, textTransform: 'uppercase', color: menthe }}>Nous suivre</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 16 }}>
                  {liens.map((l, i) => <a key={i} href={l.url} target="_blank" rel="noopener noreferrer" className="in-lien" style={{ textDecoration: 'none', color: '#ffffff' }}>{l.nom} ↗</a>)}
                </div>
              </div>
            )}
            <div style={{ fontSize: 14.5, lineHeight: 1.6, color: 'rgba(255,255,255,.78)' }}>
              <p style={{ margin: 0 }}>© {new Date().getFullYear()} {c.nom}{c.piedDePage ? ` — ${c.piedDePage}` : ''}</p>
              {!cacherBadge && <p style={{ margin: '6px 0 0', fontSize: 13, opacity: 0.8 }}>Propulsé par <strong>e-Vend Studio</strong></p>}
            </div>
          </div>
        </div>
      </footer>

      {/* ── WHATSAPP (bouton flottant) ET BOUTON « EFFETS » ── */}
      <div style={{ position: isPreview ? 'sticky' : 'fixed', bottom: 0, left: 0, right: 0, height: 0, zIndex: 70 }}>
        {c.fxBoutonCalme && (
          <button type="button" onClick={changerCalme} aria-pressed={calme} aria-label={calme ? 'Effets visuels désactivés. Toucher pour les réactiver.' : 'Effets visuels activés. Toucher pour les désactiver.'}
            style={{ position: 'absolute', left: 12, bottom: 12, background: menthe, color: marine, border: `3px solid ${marine}`, borderRadius: 6, boxShadow: `3px 3px 0 ${marine}`, padding: '8px 14px', cursor: 'pointer', fontFamily: MONO, fontWeight: 700, fontSize: 12, textTransform: 'uppercase', whiteSpace: 'nowrap' }}>
            ■ Effets : {calme ? 'calmes' : 'actifs'}
          </button>
        )}
        {lienWhatsapp && (
          <a href={lienWhatsapp} target="_blank" rel="noopener noreferrer" aria-label="Écrire sur WhatsApp"
            style={{ position: 'absolute', right: 14, bottom: 14, width: 58, height: 58, borderRadius: '50%', background: '#25d366', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', border: `3px solid ${marine}`, boxShadow: `3px 3px 0 ${marine}` }}>
            <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true"><path fill="currentColor" d="M16 3C9.4 3 4 8.3 4 14.9c0 2.3.7 4.5 1.9 6.4L4 29l7.9-1.8c1.8 1 3.9 1.5 6.1 1.5 6.6 0 12-5.3 12-11.9S22.6 3 16 3zm0 21.8c-1.9 0-3.8-.5-5.4-1.5l-.4-.2-4.1.9.9-4-.3-.4a9.8 9.8 0 0 1-1.5-5.2C5.2 9.6 10 5 16 5s10.8 4.6 10.8 9.9S22 24.8 16 24.8zm5.4-7.3c-.3-.1-1.8-.9-2.1-1-.3-.1-.5-.1-.7.1-.2.3-.8 1-1 1.2-.2.2-.4.2-.7.1-.3-.1-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6.1-.1.3-.4.4-.5.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5-.1-.1-.7-1.6-.9-2.2-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.3-.7.3-1.3.2-1.4-.1-.1-.3-.2-.6-.3z" /></svg>
          </a>
        )}
      </div>
    </div>
  );
}