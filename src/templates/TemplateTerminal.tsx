// CHEMIN : src/templates/TemplateTerminal.tsx
// e-Vend Studio — Template « Terminal » (vitrine-terminal)
// Pour une entreprise de développement (web, mobile, logiciel), un développeur ou une agence.
// Style « écran de développeur » : pluie de code (symboles + mots-clés du gestionnaire) qui s'écarte sous le curseur,
// vrai terminal interactif (le visiteur tape « services », « projets »…) et titres qui se déchiffrent.
// Le thème de couleurs complet est réglable (vert par défaut, bleu, rose, orange, violet, rouge ou couleurs libres).
// TOUT est configurable par le gestionnaire. Le contenu est enregistré dans config.terminal du site.
// Add-ons branchés ici : Contact, Réservation/Abonnement, Pub sponsor, « Cacher Propulsé par », Infolettre.
// Les politiques sont ajoutées sous le site par SitePreview (PolitiquesVitrine).
// Tout le contenu est affiché comme du TEXTE (jamais en HTML) et les adresses saisies sont validées.

import React, { useEffect, useRef, useState } from 'react';
import AddonContactVitrine from '../addons/contact/AddonContactVitrine';
import AddonPubSponsor from '../addons/pub-sponsor/AddonPubSponsor';
import AddonsReservationVitrine, { PropsReservationVitrine } from '../addons/vitrine/AddonsReservationVitrine';
import BoutiqueInfolettre from '../components/BoutiqueInfolettre';
import { completer, lienWeb, texteSur, useCacherBadge, useLargeur, voile } from './communVitrine';

// ─── TYPES ─────────────────────────────────────────────────────────

export type PoliceTerminal = 'jetbrains' | 'fira' | 'space';
export type SectionTerminal = 'services' | 'projets' | 'processus' | 'technologies' | 'forfaits' | 'temoignages' | 'blogue' | 'equipe' | 'contact';
export type VitesseTm = 'lente' | 'normale' | 'rapide';

export interface LigneTerminal { type: 'cmd' | 'sortie'; texte: string; }
export interface ServiceTm { emoji: string; titre: string; texte: string; tags: string; }
export interface ProjetTm { titre: string; client: string; texte: string; resultat: string; tags: string; code: string; photo: string; lien: string; }
export interface EtapeTm { titre: string; texte: string; duree: string; }
export interface TechTm { categorie: string; items: string; }
export interface ForfaitTm { nom: string; prix: string; detail: string; texte: string; inclus: string; etiquette: string; vedette: boolean; lien: string; }
export interface AvisTm { citation: string; nom: string; role: string; }
export interface ArticleTm { etiquette: string; date: string; duree: string; titre: string; extrait: string; lien: string; }
export interface MembreTm { nom: string; role: string; texte: string; photo: string; }
export interface ChiffreTm { valeur: string; nom: string; }
export interface LienTm { nom: string; url: string; }

export interface ConfigTerminal {
  nom: string;
  surtitre: string;
  titre: string;
  intro: string;
  boutonPrincipal: string;
  boutonSecondaire: string;
  terminalTitre: string;
  terminalInvite: string;
  terminalLignes: LigneTerminal[];
  chiffres: ChiffreTm[];

  titreServices: string;
  texteServices: string;
  services: ServiceTm[];

  titreProjets: string;
  texteProjets: string;
  projets: ProjetTm[];

  titreProcessus: string;
  texteProcessus: string;
  etapes: EtapeTm[];

  titreTech: string;
  texteTech: string;
  techs: TechTm[];

  titreForfaits: string;
  texteForfaits: string;
  forfaits: ForfaitTm[];
  boutonForfait: string;
  noteForfaits: string;

  titreAvis: string;
  texteAvis: string;
  avis: AvisTm[];

  titreBlogue: string;
  texteBlogue: string;
  articles: ArticleTm[];

  titreEquipe: string;
  texteEquipe: string;
  membres: MembreTm[];

  titreContact: string;
  texteContact: string;
  boutonContact: string;
  succesTitre: string;
  succesTexte: string;
  sujets: string[];
  budgets: string[];

  adresse: string;
  telephone: string;
  courriel: string;
  liens: LienTm[];

  // Effets (tout est réglable)
  animations: boolean;
  fxPluie: boolean;
  fxPluieForce: number;
  fxPluieVitesse: VitesseTm;
  fxPluieDensite: number;
  fxPluieCurseur: boolean;
  fxPluieMots: string;
  fxTerminalAuto: boolean;
  fxTerminalVitesse: VitesseTm;
  fxDechiffre: boolean;
  fxDechiffreVitesse: VitesseTm;
  fxLueur: boolean;
  fxLueurForce: number;
  fxApparition: boolean;
  fxBoutonCalme: boolean;
  fxCalmeDefaut: boolean;

  police: PoliceTerminal;
  couleurFond: string;
  couleurSurface: string;
  couleurTexte: string;
  couleurAccent: string;
  couleurAccent2: string;

  sections: Record<SectionTerminal, boolean>;
  piedDePage: string;
}

export const POLICES_TERMINAL: Record<PoliceTerminal, { nom: string; famille: string; lien: string; echelle: number }> = {
  jetbrains: { nom: 'JetBrains Mono (éditeur de code)', famille: "'JetBrains Mono', ui-monospace, Menlo, Consolas, 'Courier New', monospace", lien: 'JetBrains+Mono:wght@400;700', echelle: 1 },
  fira: { nom: 'Fira Code (liens de code)', famille: "'Fira Code', ui-monospace, Menlo, Consolas, 'Courier New', monospace", lien: 'Fira+Code:wght@400;700', echelle: 1 },
  space: { nom: 'Space Mono (rétro-futur)', famille: "'Space Mono', ui-monospace, Menlo, Consolas, 'Courier New', monospace", lien: 'Space+Mono:wght@400;700', echelle: 0.94 },
};

export const SECTIONS_TERMINAL: [SectionTerminal, string][] = [
  ['services', 'Services'], ['projets', 'Projets'], ['processus', 'Processus'], ['technologies', 'Technologies'], ['forfaits', 'Forfaits'],
  ['temoignages', 'Témoignages'], ['blogue', 'Blogue'], ['equipe', 'Équipe'], ['contact', 'Contact (formulaire)'],
];

export const CONFIG_TERMINAL_DEFAUT: ConfigTerminal = {
  nom: 'Atelier Syntaxe',
  surtitre: 'Développement web, mobile et logiciel sur mesure',
  titre: 'Du code propre. Des projets qui livrent.',
  intro: 'Nous concevons, développons et hébergeons vos applications. Une petite équipe, des livrables clairs et un code que vous pouvez comprendre.',
  boutonPrincipal: 'Demander une soumission',
  boutonSecondaire: 'Voir nos projets',
  terminalTitre: 'dev@atelier: ~/accueil',
  terminalInvite: 'dev@atelier:~$',
  terminalLignes: [
    { type: 'cmd', texte: 'whoami' },
    { type: 'sortie', texte: 'Atelier Syntaxe, développement sur mesure' },
    { type: 'cmd', texte: 'ls services/' },
    { type: 'sortie', texte: 'web   mobile   api   automatisation' },
    { type: 'cmd', texte: './deployer --production' },
    { type: 'sortie', texte: '✓ Tests réussis (128 sur 128)' },
    { type: 'sortie', texte: '✓ Mise en ligne en 42 secondes' },
    { type: 'sortie', texte: '✓ Votre projet est en ligne.' },
  ],
  chiffres: [{ valeur: '120+', nom: 'projets livrés' }, { valeur: '99,9 %', nom: 'disponibilité' }, { valeur: '8 ans', nom: 'd’expérience' }, { valeur: '24 h', nom: 'pour vous répondre' }],

  titreServices: 'Ce que nous construisons',
  texteServices: 'De l’idée à la mise en ligne, nous prenons tout en charge.',
  services: [
    { emoji: '🌐', titre: 'Sites et applications web', texte: 'Sites rapides, portails clients et plateformes sur mesure, pensés pour durer.', tags: 'React, Node, SQL' },
    { emoji: '📱', titre: 'Applications mobiles', texte: 'Applications iOS et Android avec une seule base de code.', tags: 'React Native, API' },
    { emoji: '🔌', titre: 'API et intégrations', texte: 'On relie vos outils entre eux : paiement, comptabilité, inventaire, courriels.', tags: 'REST, Webhooks' },
    { emoji: '⚙️', titre: 'Automatisation', texte: 'Fini les tâches répétitives : scripts, rapports et flux de travail automatisés.', tags: 'Python, Cron' },
  ],

  titreProjets: 'Projets récents',
  texteProjets: 'Des exemples inventés : remplacez-les par vos vrais projets.',
  projets: [
    { titre: 'Plateforme de réservation', client: 'Clinique Horizon', texte: 'Prise de rendez-vous en ligne avec rappels automatiques et tableau de bord pour la réception.', resultat: '40 % moins d’appels', tags: 'React, Node, SQL', code: 'async function reserver(client, creneau) {\n  if (!creneau.libre) {\n    return { ok: false };\n  }\n  await envoyerRappel(client);\n  return { ok: true };\n}', photo: '', lien: '' },
    { titre: 'Boutique en ligne sur mesure', client: 'Les Quatre Saisons', texte: 'Catalogue, paiement sécurisé et gestion de l’inventaire reliée à la caisse du magasin.', resultat: 'Chargement 3 fois plus rapide', tags: 'TypeScript, API, Docker', code: 'function prixAvecTaxes(produits) {\n  const taxes = 1.15;\n  // taxes incluses\n  return produits.map(calculer);\n}', photo: '', lien: '' },
    { titre: 'Tableau de bord des ventes', client: 'Distribution Nordik', texte: 'Un seul écran pour suivre les ventes, les stocks et les livraisons en temps réel.', resultat: '5 h gagnées par semaine', tags: 'Python, SQL, Cron', code: 'def rapport(ventes):\n    total = sum(v.montant for v in ventes)\n    print("Total :", total)\n    return total', photo: '', lien: '' },
  ],

  titreProcessus: 'Comment on travaille',
  texteProcessus: 'Un historique clair, étape par étape. Vous savez toujours où en est votre projet.',
  etapes: [
    { titre: 'Découverte', texte: 'On écoute, on pose des questions et on définit ensemble ce qui compte vraiment.', duree: '1 semaine' },
    { titre: 'Conception', texte: 'Maquettes, plan technique et estimation précise avant de coder.', duree: '1 à 2 semaines' },
    { titre: 'Développement', texte: 'Livraisons régulières que vous testez au fur et à mesure.', duree: '4 à 10 semaines' },
    { titre: 'Mise en ligne', texte: 'Tests, hébergement sécurisé et formation de votre équipe.', duree: '1 semaine' },
    { titre: 'Soutien', texte: 'Surveillance, correctifs et évolutions après le lancement.', duree: 'En continu' },
  ],

  titreTech: 'Nos outils',
  texteTech: 'Des technologies éprouvées, choisies selon votre besoin et non selon la mode.',
  techs: [
    { categorie: 'Interface', items: 'React, TypeScript, HTML, CSS' },
    { categorie: 'Serveur', items: 'Node.js, Python, PHP' },
    { categorie: 'Données', items: 'PostgreSQL, Redis, MongoDB' },
    { categorie: 'Infrastructure', items: 'Docker, Linux, GitHub Actions' },
  ],

  titreForfaits: 'Forfaits',
  texteForfaits: 'Des prix clairs pour démarrer. Chaque projet reçoit ensuite une soumission précise.',
  forfaits: [
    { nom: 'Démarrage', prix: '2 900 $', detail: 'projet unique', texte: 'Un site professionnel clé en main.', inclus: 'Jusqu’à 5 pages\nSite adapté au mobile\nFormulaire de contact\nMise en ligne incluse', etiquette: '', vedette: false, lien: '' },
    { nom: 'Croissance', prix: '7 500 $', detail: 'projet unique', texte: 'Une application web adaptée à votre entreprise.', inclus: 'Compte client et connexion\nTableau de bord\nPaiement en ligne\nFormation de votre équipe\n30 jours de soutien', etiquette: 'Populaire', vedette: true, lien: '' },
    { nom: 'Sur mesure', prix: 'Sur devis', detail: 'selon vos besoins', texte: 'Une solution complète, de l’analyse à l’hébergement.', inclus: 'Analyse détaillée\nIntégrations avec vos outils\nSécurité renforcée\nSoutien prioritaire', etiquette: '', vedette: false, lien: '' },
  ],
  boutonForfait: 'Demander ce forfait',
  noteForfaits: 'Les prix sont des exemples : remplacez-les par vos tarifs.',

  titreAvis: 'Ils nous font confiance',
  texteAvis: 'Exemples d’avis à remplacer par ceux de vos vrais clients.',
  avis: [
    { citation: 'Livré à temps, sans surprise, et l’équipe a pris le temps de nous expliquer chaque étape.', nom: 'Marie Lavoie', role: 'Directrice, Clinique Horizon' },
    { citation: 'Notre boutique est enfin rapide. Les ventes ont augmenté dès le premier mois.', nom: 'Jean Pelletier', role: 'Propriétaire, Les Quatre Saisons' },
    { citation: 'Enfin des développeurs qui parlent notre langage et qui respectent le budget.', nom: 'Sophie Caron', role: 'Gestionnaire, Distribution Nordik' },
  ],

  titreBlogue: 'Le blogue',
  texteBlogue: 'Conseils, coulisses et petites leçons apprises en chemin (articles d’exemple).',
  articles: [
    { etiquette: 'Conseils', date: '2 décembre', duree: '5 min', titre: 'Cinq questions à poser avant de commander un site', extrait: 'Avant de signer, voici ce qu’il faut demander à votre développeur pour éviter les mauvaises surprises.', lien: '' },
    { etiquette: 'Sécurité', date: '18 novembre', duree: '4 min', titre: 'Pourquoi vos mots de passe ne sont jamais enregistrés en clair', extrait: 'Un petit détour technique pour comprendre comment on protège vos clients.', lien: '' },
    { etiquette: 'Coulisses', date: '5 novembre', duree: '6 min', titre: 'Notre façon de tester un projet avant la mise en ligne', extrait: 'Tests, revue de code et essais réels : le parcours d’une version avant d’arriver chez vous.', lien: '' },
  ],

  titreEquipe: 'L’équipe',
  texteEquipe: 'De petites équipes, de grands résultats. Voici les personnes derrière votre projet.',
  membres: [
    { nom: 'Camille Roy', role: 'Direction technique', texte: 'Architecture et sécurité.', photo: '' },
    { nom: 'Samuel Tremblay', role: 'Développeur principal', texte: 'Interfaces et applications web.', photo: '' },
    { nom: 'Inès Bouchard', role: 'Conception et design', texte: 'Maquettes et expérience utilisateur.', photo: '' },
    { nom: 'Louis Gagnon', role: 'Infrastructure', texte: 'Hébergement et soutien.', photo: '' },
  ],

  titreContact: 'Parlons de votre projet',
  texteContact: 'Décrivez votre besoin. Nous vous répondons en moins de 24 heures ouvrables.',
  boutonContact: 'Envoyer la demande',
  succesTitre: 'Demande reçue !',
  succesTexte: 'Merci. Nous lisons votre message et nous vous répondons très bientôt.',
  sujets: ['Demande de soumission', 'Question générale', 'Soutien technique', 'Carrières'],
  budgets: ['Moins de 5 000 $', '5 000 $ à 15 000 $', '15 000 $ à 50 000 $', 'Plus de 50 000 $', 'Je ne sais pas encore'],

  adresse: '',
  telephone: '',
  courriel: '',
  liens: [],

  animations: true,
  fxPluie: true,
  fxPluieForce: 55,
  fxPluieVitesse: 'normale',
  fxPluieDensite: 70,
  fxPluieCurseur: true,
  fxPluieMots: 'React, Node, Python, SQL, Docker, Git, API, TypeScript',
  fxTerminalAuto: true,
  fxTerminalVitesse: 'normale',
  fxDechiffre: true,
  fxDechiffreVitesse: 'normale',
  fxLueur: true,
  fxLueurForce: 50,
  fxApparition: true,
  fxBoutonCalme: true,
  fxCalmeDefaut: false,

  police: 'jetbrains',
  couleurFond: '#030a05',
  couleurSurface: '#08140c',
  couleurTexte: '#d6f5dc',
  couleurAccent: '#3dff7a',
  couleurAccent2: '#ffd166',

  sections: { services: true, projets: true, processus: true, technologies: true, forfaits: true, temoignages: true, blogue: true, equipe: true, contact: true },
  piedDePage: 'Tous droits réservés.',
};

const COULEURS: (keyof ConfigTerminal)[] = ['couleurFond', 'couleurSurface', 'couleurTexte', 'couleurAccent', 'couleurAccent2'];
const estCouleur = (v: any) => typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v);
const texte = (v: any, d: string) => (typeof v === 'string' ? v : d);
const liste = (v: any): any[] => (Array.isArray(v) ? v.filter(x => x && typeof x === 'object') : []);
const borne = (v: any, mini: number, maxi: number, d: number) => (typeof v === 'number' && isFinite(v) ? Math.max(mini, Math.min(maxi, v)) : d);
const vrai = (v: any, d: boolean) => (typeof v === 'boolean' ? v : d);
const vit = (v: any): VitesseTm => (v === 'lente' || v === 'rapide' ? v : 'normale');
const estCourriel = (v: string) => /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/.test(v.trim());
const csv = (s: string, max: number) => s.split(',').map(x => x.trim()).filter(Boolean).slice(0, max).map(x => x.slice(0, 28));

export function completerTerminal(c: any): ConfigTerminal {
  const d = CONFIG_TERMINAL_DEFAUT;
  const r = completer(d, c) as any;
  const s: any = { ...r };
  COULEURS.forEach(k => { if (!estCouleur(r[k])) s[k] = (d as any)[k]; });
  if (!(r.police in POLICES_TERMINAL)) s.police = d.police;
  s.terminalTitre = texte(r.terminalTitre, d.terminalTitre).slice(0, 50);
  s.terminalInvite = texte(r.terminalInvite, d.terminalInvite).slice(0, 24);
  s.fxPluieForce = borne(r.fxPluieForce, 0, 100, d.fxPluieForce);
  s.fxPluieDensite = borne(r.fxPluieDensite, 10, 100, d.fxPluieDensite);
  s.fxPluieVitesse = vit(r.fxPluieVitesse);
  s.fxPluieMots = texte(r.fxPluieMots, d.fxPluieMots).slice(0, 300);
  s.fxTerminalVitesse = vit(r.fxTerminalVitesse);
  s.fxDechiffreVitesse = vit(r.fxDechiffreVitesse);
  s.fxLueurForce = borne(r.fxLueurForce, 0, 100, d.fxLueurForce);
  (['animations', 'fxPluie', 'fxPluieCurseur', 'fxTerminalAuto', 'fxDechiffre', 'fxLueur', 'fxApparition', 'fxBoutonCalme', 'fxCalmeDefaut'] as (keyof ConfigTerminal)[])
    .forEach(k => { s[k] = vrai(r[k], (d as any)[k]); });
  s.terminalLignes = liste(r.terminalLignes).slice(0, 14).map(x => ({ type: x.type === 'cmd' ? 'cmd' : 'sortie', texte: texte(x.texte, '').slice(0, 90) }));
  s.chiffres = liste(r.chiffres).slice(0, 4).map(x => ({ valeur: texte(x.valeur, ''), nom: texte(x.nom, '') }));
  s.services = liste(r.services).slice(0, 8).map(x => ({ emoji: texte(x.emoji, '').slice(0, 8), titre: texte(x.titre, ''), texte: texte(x.texte, ''), tags: texte(x.tags, '') }));
  s.projets = liste(r.projets).slice(0, 9).map(x => ({ titre: texte(x.titre, ''), client: texte(x.client, ''), texte: texte(x.texte, ''), resultat: texte(x.resultat, ''), tags: texte(x.tags, ''), code: texte(x.code, '').slice(0, 700), photo: texte(x.photo, ''), lien: texte(x.lien, '') }));
  s.etapes = liste(r.etapes).slice(0, 8).map(x => ({ titre: texte(x.titre, ''), texte: texte(x.texte, ''), duree: texte(x.duree, '') }));
  s.techs = liste(r.techs).slice(0, 8).map(x => ({ categorie: texte(x.categorie, ''), items: texte(x.items, '') }));
  s.forfaits = liste(r.forfaits).slice(0, 4).map(x => ({ nom: texte(x.nom, ''), prix: texte(x.prix, ''), detail: texte(x.detail, ''), texte: texte(x.texte, ''), inclus: texte(x.inclus, '').slice(0, 800), etiquette: texte(x.etiquette, ''), vedette: vrai(x.vedette, false), lien: texte(x.lien, '') }));
  s.avis = liste(r.avis).slice(0, 9).map(x => ({ citation: texte(x.citation, ''), nom: texte(x.nom, ''), role: texte(x.role, '') }));
  s.articles = liste(r.articles).slice(0, 9).map(x => ({ etiquette: texte(x.etiquette, ''), date: texte(x.date, ''), duree: texte(x.duree, ''), titre: texte(x.titre, ''), extrait: texte(x.extrait, ''), lien: texte(x.lien, '') }));
  s.membres = liste(r.membres).slice(0, 12).map(x => ({ nom: texte(x.nom, ''), role: texte(x.role, ''), texte: texte(x.texte, ''), photo: texte(x.photo, '') }));
  s.liens = liste(r.liens).slice(0, 8).map(x => ({ nom: texte(x.nom, ''), url: texte(x.url, '') }));
  s.sujets = (Array.isArray(r.sujets) ? r.sujets : []).filter((x: any) => typeof x === 'string' && x.trim()).slice(0, 10);
  s.budgets = (Array.isArray(r.budgets) ? r.budgets : []).filter((x: any) => typeof x === 'string' && x.trim()).slice(0, 8);
  return s as ConfigTerminal;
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
const sansAccent = (s: string) => s.normalize ? s.normalize('NFD').replace(/[̀-ͯ]/g, '') : s;
const nomFichier = (s: string, ext: string) => (sansAccent(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 28) || 'fichier') + ext;
const hachage = (i: number) => { let h = ''; for (let k = 0; k < 7; k++) h += '0123456789abcdef'.charAt(Math.floor(alea(i, k + 90) * 16)); return h; };

// Coloration simple et sûre de l'extrait de code (tout est rendu comme du texte)
const MOTS_CLES = /^(const|let|var|function|return|if|else|for|while|import|from|export|default|async|await|class|new|def|in|of|try|catch|throw|true|false|null|None|True|False|print)$/;
function colorerCode(code: string, accent: string, accent2: string, doux: string): React.ReactNode[] {
  const lignes = code.split('\n').slice(0, 16);
  return lignes.map((ligne, i) => {
    const sortie: React.ReactNode[] = [];
    if (/^\s*#/.test(ligne)) {
      sortie.push(<span key="c" style={{ color: doux, fontStyle: 'italic' }}>{ligne}</span>);
    } else {
      const re = /(\/\/.*)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_][A-Za-z0-9_]*)/g;
      let dernier = 0;
      let m: RegExpExecArray | null;
      let n = 0;
      while ((m = re.exec(ligne)) !== null) {
        if (m.index > dernier) sortie.push(ligne.slice(dernier, m.index));
        const t = m[0];
        if (m[1]) sortie.push(<span key={n++} style={{ color: doux, fontStyle: 'italic' }}>{t}</span>);
        else if (m[2]) sortie.push(<span key={n++} style={{ color: accent2 }}>{t}</span>);
        else if (m[3]) sortie.push(<span key={n++} style={{ color: accent2 }}>{t}</span>);
        else if (m[4] && MOTS_CLES.test(t)) sortie.push(<span key={n++} style={{ color: accent, fontWeight: 700 }}>{t}</span>);
        else sortie.push(t);
        dernier = m.index + t.length;
        if (t.length === 0) re.lastIndex++;
      }
      if (dernier < ligne.length) sortie.push(ligne.slice(dernier));
    }
    return <div key={i} style={{ minHeight: '1.5em' }}>{sortie.length ? sortie : ' '}</div>;
  });
}

// Titre qui se déchiffre : des symboles se transforment en lettres, de gauche à droite (police à chasse fixe : rien ne bouge)
const SYMBOLES = '01{}[]/;#$%&*+=?';
function Dechiffre({ t, actif, duree, couleur }: { t: string; actif: boolean; duree: number; couleur: string }) {
  const [k, setK] = useState(actif ? 0 : t.length);
  const [graine, setGraine] = useState(1);
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!actif) { setK(t.length); return; }
    setK(0);
    let id = 0;
    let lance = false;
    let io: IntersectionObserver | null = null;
    const demarrer = () => {
      if (lance) return;
      lance = true;
      const debut = Date.now();
      id = window.setInterval(() => {
        const p = Math.min(1, (Date.now() - debut) / duree);
        setK(Math.floor(p * t.length));
        setGraine(g => g + 1);
        if (p >= 1) { window.clearInterval(id); setK(t.length); }
      }, 45);
    };
    const el = ref.current;
    if (el && typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(es => { if (es[0] && es[0].isIntersecting) { demarrer(); if (io) io.disconnect(); } }, { threshold: 0.2 });
      io.observe(el);
    } else demarrer();
    return () => { window.clearInterval(id); if (io) io.disconnect(); };
  }, [t, actif, duree]);
  if (k >= t.length) return <span ref={ref}>{t}</span>;
  const reste = Array.from(t.slice(k)).map((ch, i) => (ch === ' ' ? ' ' : SYMBOLES.charAt(Math.floor(alea(k + i, graine) * SYMBOLES.length)))).join('');
  return <span ref={ref} aria-hidden="true">{t.slice(0, k)}<span style={{ color: couleur, opacity: 0.8 }}>{reste}</span></span>;
}

// Pluie de code : colonnes de symboles et de mots-clés qui tombent derrière l'accueil
function PluieCode({ accent, tete, fond, force, vitesse, densite, mots, curseur, mobile, fige }: { accent: string; tete: string; fond: string; force: number; vitesse: VitesseTm; densite: number; mots: string; curseur: boolean; mobile: boolean; fige: boolean }) {
  const cv = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = cv.current;
    const parent = canvas ? canvas.parentElement : null;
    if (!canvas || !parent) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const taille = mobile ? 14 : 16;
    const symboles = '{}[]()/\\;:=+-*&|!?#$%0123456789'.split('');
    const listeMots = mots.split(',').map(m => m.trim()).filter(Boolean).slice(0, 24).map(m => m.slice(0, 18));
    const pas = vitesse === 'lente' ? 95 : vitesse === 'rapide' ? 34 : 56;
    let L = 0; let H = 0; let nb = 0;
    let cols: { y: number; ralenti: number; mot: string; i: number; actif: boolean }[] = [];
    let souris: { x: number; y: number } | null = null;
    let vu = true;
    let raf = 0;
    let dernier = 0;
    let arrete = false;

    const init = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1 : 2);
      L = parent.clientWidth || 600; H = parent.clientHeight || 400;
      canvas.width = Math.round(L * dpr); canvas.height = Math.round(H * dpr);
      canvas.style.width = L + 'px'; canvas.style.height = H + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = fond; ctx.fillRect(0, 0, L, H);
      ctx.font = `${taille}px ui-monospace, Menlo, Consolas, monospace`;
      ctx.textBaseline = 'top';
      nb = Math.ceil(L / taille);
      cols = [];
      for (let i = 0; i < nb; i++) {
        const mot = listeMots.length && alea(i, 5) > 0.72 ? listeMots[Math.floor(alea(i, 6) * listeMots.length)] : '';
        cols.push({ y: -Math.floor(alea(i, 7) * (H / taille)), ralenti: 1 + Math.floor(alea(i, 8) * 2), mot, i: 0, actif: alea(i, 9) < densite / 100 });
      }
    };
    let tick = 0;
    const etape = () => {
      tick++;
      ctx.fillStyle = rgba(fond, 0.1);
      ctx.fillRect(0, 0, L, H);
      const R = 95;
      for (let c = 0; c < nb; c++) {
        const col = cols[c];
        if (!col.actif) continue;
        if (tick % col.ralenti !== 0) continue;
        const x0 = c * taille;
        const y = col.y * taille;
        const ch = col.mot ? col.mot.charAt(col.i % col.mot.length) : symboles[Math.floor(Math.random() * symboles.length)];
        col.i++;
        let x = x0;
        let proche = false;
        if (curseur && souris) {
          const dx = x0 - souris.x; const dy = y - souris.y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < R) { x = x0 + (dx / (d || 1)) * (R - d) * 0.7; proche = true; }
        }
        ctx.fillStyle = proche ? tete : (alea(c + col.i, 3) > 0.93 ? tete : accent);
        ctx.globalAlpha = proche ? 1 : 0.55 + alea(c, col.i) * 0.45;
        ctx.fillText(ch, x, y);
        ctx.globalAlpha = 1;
        col.y++;
        if (y > H && Math.random() > 0.96) {
          col.y = -Math.floor(Math.random() * 14);
          col.i = 0;
          col.mot = listeMots.length && Math.random() > 0.7 ? listeMots[Math.floor(Math.random() * listeMots.length)] : '';
        }
      }
    };
    const boucle = (t: number) => {
      if (arrete) return;
      if (!vu) { raf = 0; return; }
      if (t - dernier >= pas) { dernier = t; etape(); }
      raf = window.requestAnimationFrame(boucle);
    };
    const demarrer = () => { if (!raf && !arrete && !fige) raf = window.requestAnimationFrame(boucle); };

    init();
    if (fige) { for (let i = 0; i < Math.round(H / taille) + 30; i++) etape(); }
    else demarrer();

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => { init(); if (fige) { for (let i = 0; i < Math.round(H / taille) + 30; i++) etape(); } }) : null;
    if (ro) ro.observe(parent);
    const io = typeof IntersectionObserver !== 'undefined' ? new IntersectionObserver(es => { vu = !!(es[0] && es[0].isIntersecting); if (vu) demarrer(); }) : null;
    if (io) io.observe(canvas);
    const bouger = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const r = canvas.getBoundingClientRect();
      souris = { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const partir = () => { souris = null; };
    parent.addEventListener('pointermove', bouger);
    parent.addEventListener('pointerleave', partir);
    return () => {
      arrete = true;
      if (raf) window.cancelAnimationFrame(raf);
      if (ro) ro.disconnect();
      if (io) io.disconnect();
      parent.removeEventListener('pointermove', bouger);
      parent.removeEventListener('pointerleave', partir);
    };
  }, [accent, tete, fond, vitesse, densite, mots, curseur, mobile, fige]);
  return <canvas ref={cv} aria-hidden="true" style={{ position: 'absolute', inset: 0, display: 'block', opacity: force / 100, pointerEvents: 'none' }} />;
}

// ─── TERMINAL INTERACTIF ───────────────────────────────────────────────

interface LigneAff { k: 'cmd' | 'sortie' | 'erreur'; t: string; }
interface DonneesTerminal {
  nom: string; surtitre: string; services: ServiceTm[]; projets: ProjetTm[]; techs: TechTm[]; forfaits: ForfaitTm[]; articles: ArticleTm[]; membres: MembreTm[]; avis: AvisTm[];
  adresse: string; telephone: string; courriel: string; sections: Record<SectionTerminal, boolean>;
}
const COMMANDES: [string, string][] = [
  ['aide', 'afficher les commandes'], ['services', 'nos services'], ['projets', 'nos projets'], ['technologies', 'nos outils'], ['forfaits', 'nos forfaits'],
  ['avis', 'témoignages de clients'], ['blogue', 'derniers articles'], ['equipe', 'l’équipe'], ['contact', 'nous joindre'], ['ouvrir', 'ouvrir une section (ex. ouvrir projets)'], ['effacer', 'vider l’écran'],
];

function repondre(brut: string, d: DonneesTerminal): { lignes: LigneAff[]; effacer?: boolean; ouvrir?: string } {
  const mots = sansAccent(brut.trim().toLowerCase()).split(/\s+/).filter(Boolean);
  const cmd = mots[0] || '';
  const sortie = (t: string): LigneAff => ({ k: 'sortie', t });
  const vide = [sortie('Rien à afficher pour le moment.')];
  if (!cmd) return { lignes: [] };
  if (cmd === 'aide' || cmd === 'help' || cmd === '?') return { lignes: [sortie('Commandes disponibles :')].concat(COMMANDES.map(c => sortie(`  ${c[0].padEnd(13)} ${c[1]}`))) };
  if (cmd === 'effacer' || cmd === 'clear' || cmd === 'cls') return { lignes: [], effacer: true };
  if (cmd === 'whoami' || cmd === 'qui') return { lignes: [sortie(d.nom), sortie(d.surtitre)] };
  if (cmd === 'services') { const a = d.services.filter(x => x.titre); return { lignes: a.length ? a.map(x => sortie(`✓ ${x.titre}`)) : vide }; }
  if (cmd === 'projets') { const a = d.projets.filter(x => x.titre); return { lignes: a.length ? a.map(x => sortie(`✓ ${x.titre}${x.client ? ` (${x.client})` : ''}`)) : vide }; }
  if (cmd === 'technologies' || cmd === 'tech' || cmd === 'outils') { const a = d.techs.filter(x => x.categorie); return { lignes: a.length ? a.map(x => sortie(`${x.categorie.padEnd(14)} ${csv(x.items, 12).join(', ')}`)) : vide }; }
  if (cmd === 'forfaits' || cmd === 'prix') { const a = d.forfaits.filter(x => x.nom); return { lignes: a.length ? a.map(x => sortie(`✓ ${x.nom.padEnd(12)} ${x.prix}`)) : vide }; }
  if (cmd === 'avis' || cmd === 'temoignages') { const a = d.avis.filter(x => x.nom); return { lignes: a.length ? a.map(x => sortie(`✓ ${x.nom}${x.role ? `, ${x.role}` : ''}`)) : vide }; }
  if (cmd === 'blogue') { const a = d.articles.filter(x => x.titre); return { lignes: a.length ? a.map(x => sortie(`✓ ${x.titre}`)) : vide }; }
  if (cmd === 'equipe') { const a = d.membres.filter(x => x.nom); return { lignes: a.length ? a.map(x => sortie(`✓ ${x.nom}${x.role ? ` : ${x.role}` : ''}`)) : vide }; }
  if (cmd === 'contact') {
    const l = [d.courriel && `Courriel : ${d.courriel}`, d.telephone && `Téléphone : ${d.telephone}`, d.adresse && `Adresse : ${d.adresse}`].filter(Boolean) as string[];
    return { lignes: l.map(sortie).concat([sortie('Ou utilisez le formulaire plus bas.')]), ouvrir: d.sections.contact ? 'contact' : undefined };
  }
  if (cmd === 'ouvrir' || cmd === 'cd' || cmd === 'aller') {
    const cible = sansAccent(mots[1] || '').replace(/[^a-z]/g, '');
    const alias: Record<string, string> = { avis: 'temoignages', tech: 'technologies', outils: 'technologies', prix: 'forfaits', processus: 'processus', methode: 'processus' };
    const id = alias[cible] || cible;
    const ok = ['services', 'projets', 'processus', 'technologies', 'forfaits', 'temoignages', 'blogue', 'equipe', 'contact'].indexOf(id) >= 0 && (d.sections as any)[id];
    if (!ok) return { lignes: [{ k: 'erreur', t: `Section introuvable : ${cible || '(vide)'}. Exemple : ouvrir projets` }] };
    return { lignes: [sortie(`Ouverture de la section ${id}…`)], ouvrir: id };
  }
  return { lignes: [{ k: 'erreur', t: `commande introuvable : ${brut.trim().slice(0, 30)}. Tapez « aide ».` }] };
}

// ─── COMPOSANT ──────────────────────────────────────────────────────────

interface Props extends PropsReservationVitrine {
  config?: Partial<ConfigTerminal>;
  vendeurId?: number;
  pubActive?: boolean;
  isPreview?: boolean;
}

export default function TemplateTerminal({ config: partiel, vendeurId, pubActive, isPreview, siteId, reservationActive, abonnementActif }: Props) {
  const c = completerTerminal(partiel);
  const { racine, largeur } = useLargeur();
  const mobile = largeur < 760;
  const cacherBadge = useCacherBadge(vendeurId);
  const [menuOuvert, setMenuOuvert] = useState(false);

  const police = POLICES_TERMINAL[c.police];
  const MONO = police.famille;
  const fond = c.couleurFond;
  const surface = c.couleurSurface;
  const clair = c.couleurTexte;
  const accent = c.couleurAccent;
  const accent2 = c.couleurAccent2;
  const doux = voile(clair, 'b0');
  const bord = voile(accent, '44');
  const px = (n: number) => Math.round(n * police.echelle);

  // ── Choix du visiteur : mode « calme » (aucun mouvement) ──
  const [choixCalme, setChoixCalme] = useState<boolean | null>(null);
  useEffect(() => {
    if (isPreview) return;
    try {
      const v = window.localStorage.getItem('tm-calme');
      if (v === '1') setChoixCalme(true);
      else if (v === '0') setChoixCalme(false);
    } catch (e) { /* stockage indisponible : on garde le réglage du gestionnaire */ }
  }, [isPreview]);
  const calme = choixCalme === null ? c.fxCalmeDefaut : choixCalme;
  const changerCalme = () => {
    const suite = !calme;
    setChoixCalme(suite);
    if (!isPreview) { try { window.localStorage.setItem('tm-calme', suite ? '1' : '0'); } catch (e) { /* ignoré */ } }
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
    const nouveaux: HTMLElement[] = Array.prototype.slice.call(el.querySelectorAll('.tm-rev:not([data-obs])'));
    const direct = !avecRev || typeof IntersectionObserver === 'undefined';
    if (!direct && !obs.current) {
      obs.current = new IntersectionObserver(entrees => {
        entrees.forEach(e => {
          if (e.isIntersecting) { (e.target as HTMLElement).classList.add('tm-vu'); if (obs.current) obs.current.unobserve(e.target); }
        });
      }, { threshold: 0.1 });
    }
    nouveaux.forEach(n => {
      n.setAttribute('data-obs', '1');
      const parent = n.parentElement;
      const rang = parent ? Array.prototype.indexOf.call(parent.children, n) : 0;
      n.style.setProperty('--d', `${Math.min(rang, 8) * 0.08}s`);
      if (direct) n.classList.add('tm-vu'); else if (obs.current) obs.current.observe(n);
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

  // ── Données affichées ──
  const services = c.services.filter(s => s.titre);
  const projets = c.projets.filter(p => p.titre);
  const etapes = c.etapes.filter(e => e.titre);
  const techs = c.techs.filter(t => t.categorie && csv(t.items, 12).length > 0);
  const forfaits = c.forfaits.filter(f => f.nom);
  const avis = c.avis.filter(a => a.citation && a.nom);
  const articles = c.articles.filter(a => a.titre);
  const membres = c.membres.filter(m => m.nom);
  const chiffres = c.chiffres.filter(x => x.valeur || x.nom);
  const liens = c.liens.map(l => ({ nom: l.nom.trim(), url: lienWeb(l.url) })).filter(l => l.nom && l.url);
  const adresse = c.adresse.trim();
  const voirPied = !!(adresse || c.telephone || c.courriel || liens.length);

  const voir: Record<SectionTerminal, boolean> = {
    services: c.sections.services && services.length > 0,
    projets: c.sections.projets && projets.length > 0,
    processus: c.sections.processus && etapes.length > 0,
    technologies: c.sections.technologies && techs.length > 0,
    forfaits: c.sections.forfaits && forfaits.length > 0,
    temoignages: c.sections.temoignages && avis.length > 0,
    blogue: c.sections.blogue && articles.length > 0,
    equipe: c.sections.equipe && membres.length > 0,
    contact: c.sections.contact,
  };
  const ORDRE: [SectionTerminal, string][] = [
    ['services', 'Services'], ['projets', 'Projets'], ['processus', 'Processus'], ['technologies', 'Outils'], ['forfaits', 'Forfaits'],
    ['temoignages', 'Avis'], ['blogue', 'Blogue'], ['equipe', 'Équipe'], ['contact', 'Contact'],
  ];
  const menu = ORDRE.filter(([id]) => voir[id]);
  const numero = (id: string) => String(menu.map(m => m[0]).indexOf(id as SectionTerminal) + 1).padStart(2, '0');

  const themeAddon = { primary: accent, primaryText: texteSur(accent), bg: surface, cardBg: surface, border: voile(clair, '44'), text: clair, textDim: voile(clair, 'b3'), fontTitre: SANS, fontTexte: SANS };
  const champsContact = [
    { id: 'nom', type: 'text' as const, label: 'Votre nom', requis: true },
    { id: 'email', type: 'email' as const, label: 'Courriel', requis: true },
    { id: 'telephone', type: 'tel' as const, label: 'Téléphone' },
    ...(c.sujets.length ? [{ id: 'sujet', type: 'select' as const, label: 'Sujet', options: c.sujets }] : []),
    ...(c.budgets.length ? [{ id: 'budget', type: 'select' as const, label: 'Budget estimé', options: c.budgets }] : []),
    { id: 'message', type: 'textarea' as const, label: 'Décrivez votre projet', requis: true, largeurPleine: true },
  ];

  // ── Terminal ──
  const [lignes, setLignes] = useState<LigneAff[]>([]);
  const [pret, setPret] = useState(false);
  const [saisie, setSaisie] = useState('');
  const corps = useRef<HTMLDivElement>(null);
  const pasFrappe = c.fxTerminalVitesse === 'lente' ? 70 : c.fxTerminalVitesse === 'rapide' ? 16 : 38;
  const cleScript = JSON.stringify(c.terminalLignes);
  const frappeActive = c.fxTerminalAuto && !fige;
  useEffect(() => {
    let vivant = true;
    const minuteurs: number[] = [];
    const attendre = (ms: number) => new Promise<void>(res => { minuteurs.push(window.setTimeout(res, ms)); });
    const script: LigneTerminal[] = JSON.parse(cleScript);
    const lancer = async () => {
      setPret(false);
      if (!frappeActive) {
        setLignes(script.filter(l => l.texte).map(l => ({ k: l.type === 'cmd' ? 'cmd' : 'sortie', t: l.texte } as LigneAff)));
        setPret(true);
        return;
      }
      setLignes([]);
      await attendre(500);
      for (let n = 0; n < script.length; n++) {
        if (!vivant) return;
        const l = script[n];
        if (l.type === 'cmd') {
          setLignes(a => a.concat([{ k: 'cmd', t: '' }]));
          for (let i = 1; i <= l.texte.length; i++) {
            await attendre(pasFrappe);
            if (!vivant) return;
            const part = l.texte.slice(0, i);
            setLignes(a => { const b = a.slice(); b[b.length - 1] = { k: 'cmd', t: part }; return b; });
          }
          await attendre(260);
        } else {
          await attendre(170);
          if (!vivant) return;
          setLignes(a => a.concat([{ k: 'sortie', t: l.texte }]));
        }
      }
      if (vivant) setPret(true);
    };
    lancer();
    return () => { vivant = false; minuteurs.forEach(m => window.clearTimeout(m)); };
  }, [cleScript, frappeActive, pasFrappe]);
  useEffect(() => { if (corps.current) corps.current.scrollTop = corps.current.scrollHeight; }, [lignes]);

  const donnees: DonneesTerminal = { nom: c.nom, surtitre: c.surtitre, services, projets, techs, forfaits, articles, membres, avis, adresse, telephone: c.telephone, courriel: c.courriel, sections: voir };
  const executer = (brut: string) => {
    const texteCmd = brut.trim().slice(0, 40);
    if (!texteCmd) return;
    const rep = repondre(texteCmd, donnees);
    setLignes(a => (rep.effacer ? [] : a.concat([{ k: 'cmd', t: texteCmd } as LigneAff]).concat(rep.lignes)).slice(-60));
    if (rep.ouvrir) { const cible = rep.ouvrir; window.setTimeout(() => aller(cible), 350); }
  };
  const puces = ['aide'].concat(voir.services ? ['services'] : [], voir.projets ? ['projets'] : [], voir.forfaits ? ['forfaits'] : [], voir.contact ? ['contact'] : []).slice(0, 5);

  const lueur = c.fxLueur ? c.fxLueurForce / 100 : 0;
  const dureeDech = c.fxDechiffreVitesse === 'lente' ? 1400 : c.fxDechiffreVitesse === 'rapide' ? 450 : 850;
  const dechActif = c.fxDechiffre && !fige;
  const secPad = mobile ? '58px 16px' : '96px 40px';
  const classeRacine = ['tm', fige ? 'tm-fige' : '', avecRev ? 'tm-avecrev' : ''].filter(Boolean).join(' ');

  const bouton = (creux = false): React.CSSProperties => ({
    fontFamily: MONO, fontSize: mobile ? 14 : 16, letterSpacing: 0.5, cursor: 'pointer', padding: mobile ? '12px 18px' : '14px 26px',
    border: `1.5px solid ${accent}`, borderRadius: 6, background: creux ? 'transparent' : accent, color: creux ? accent : texteSur(accent),
    display: 'inline-flex', alignItems: 'center', gap: 10, textDecoration: 'none', fontWeight: 700,
  });

  const titreSection = (id: string, surtitre: string, t: string, intro: string) => (
    <div className="tm-rev" style={{ marginBottom: mobile ? 28 : 44, maxWidth: 860 }}>
      <p style={{ margin: '0 0 12px', fontFamily: MONO, fontSize: mobile ? 13 : 15, letterSpacing: 1, color: accent }}>{`// ${numero(id)} — ${surtitre}`}</p>
      <h2 aria-label={t} style={{ margin: 0, fontFamily: MONO, fontWeight: 700, fontSize: px(mobile ? 28 : 44), lineHeight: 1.12, letterSpacing: '-0.02em', color: clair, textShadow: lueur ? `0 0 ${Math.round(lueur * 24)}px ${voile(accent, '55')}` : undefined, overflowWrap: 'anywhere' }}>
        <Dechiffre t={t} actif={dechActif} duree={dureeDech} couleur={accent} />
      </h2>
      <div aria-hidden="true" style={{ width: 64, height: 3, margin: '16px 0 0', background: accent, boxShadow: `0 0 12px ${accent}` }} />
      {intro && <p style={{ margin: '16px 0 0', fontSize: mobile ? 15.5 : 17, lineHeight: 1.65, color: doux }}>{intro}</p>}
    </div>
  );

  // Fenêtre de terminal (cadre commun des cartes)
  const fenetre = (fichier: string, enfants: React.ReactNode, extra?: React.CSSProperties, classe?: string) => (
    <div className={`tm-fen ${classe || ''}`} style={{ background: surface, border: `1px solid ${bord}`, borderRadius: 10, overflow: 'hidden', display: 'flex', flexDirection: 'column', minWidth: 0, ...extra }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 12px', borderBottom: `1px solid ${voile(accent, '30')}`, background: voile(fond, 'aa') }}>
        {['#ff5f56', '#ffbd2e', '#27c93f'].map(co => <span key={co} aria-hidden="true" style={{ width: 9, height: 9, borderRadius: '50%', background: co, opacity: 0.85 }} />)}
        <span style={{ marginLeft: 8, fontFamily: MONO, fontSize: 12.5, color: doux, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{fichier}</span>
      </div>
      <div style={{ padding: mobile ? '16px 16px 18px' : '20px 22px 22px', flex: 1, minWidth: 0 }}>{enfants}</div>
    </div>
  );
  const etiquette = (t: string) => <span key={t} style={{ fontFamily: MONO, fontSize: 12.5, color: accent, border: `1px solid ${voile(accent, '66')}`, borderRadius: 4, padding: '2px 8px', background: voile(accent, '12') }}>{t}</span>;

  return (
    <div ref={racine} className={classeRacine}
      style={{
        position: 'relative', fontFamily: SANS, color: clair, background: fond, overflowX: 'clip', overflowWrap: 'break-word', minHeight: isPreview ? 700 : '100vh',
        ['--ac' as any]: accent,
      } as React.CSSProperties}>
      <link rel="stylesheet" href={`https://fonts.googleapis.com/css2?family=${police.lien}&display=swap`} />
      <style>{`
        .tm *, .tm *::before, .tm *::after { box-sizing: border-box; }
        .tm a { color: inherit; }
        .tm button:focus-visible, .tm a:focus-visible, .tm input:focus-visible, .tm [role="button"]:focus-visible { outline: 2px solid ${accent}; outline-offset: 3px; }
        .tm .tm-curseur { display: inline-block; width: .55em; height: 1.05em; margin-left: 2px; vertical-align: -.16em; background: ${accent}; animation: tm-cl 1.05s steps(1) infinite; }
        .tm.tm-avecrev .tm-rev { opacity: 0; transform: translateY(26px); }
        .tm.tm-avecrev .tm-rev.tm-vu { opacity: 1; transform: none; transition: opacity .8s ease var(--d, 0s), transform .8s cubic-bezier(.2,.8,.2,1) var(--d, 0s); }
        .tm .tm-fen { transition: transform .3s, border-color .3s, box-shadow .3s; }
        .tm .tm-fen:hover { transform: translateY(-5px); border-color: ${accent} !important; box-shadow: 0 18px 40px rgba(0,0,0,.55), 0 0 26px ${voile(accent, '33')}; }
        .tm .tm-bouton { transition: transform .2s, box-shadow .2s; }
        .tm .tm-bouton:hover { transform: translateY(-2px); box-shadow: 0 0 22px ${voile(accent, '88')}; }
        .tm .tm-lien:hover { color: ${accent}; }
        .tm .tm-puce { transition: background .2s, color .2s; }
        .tm .tm-puce:hover { background: ${accent}; color: ${texteSur(accent)}; }
        .tm .tm-corps::-webkit-scrollbar { width: 8px; } .tm .tm-corps::-webkit-scrollbar-thumb { background: ${voile(accent, '55')}; border-radius: 4px; }
        .tm .tm-corps { scrollbar-width: thin; scrollbar-color: ${voile(accent, '55')} transparent; }
        .tm .tm-code::-webkit-scrollbar { height: 6px; } .tm .tm-code::-webkit-scrollbar-thumb { background: ${voile(accent, '55')}; }
        @keyframes tm-cl { 0%, 55% { opacity: 1; } 56%, 100% { opacity: 0; } }
        @keyframes tm-boot { from { opacity: 0; transform: translateY(14px) scale(.985); } to { opacity: 1; transform: none; } }
        .tm .tm-boot { animation: tm-boot .7s cubic-bezier(.2,.8,.2,1) .15s backwards; }
        .tm.tm-fige *, .tm.tm-fige *::before, .tm.tm-fige *::after { animation: none !important; transition: none !important; }
        .tm.tm-fige .tm-rev { opacity: 1 !important; transform: none !important; }
        .tm.tm-fige .tm-curseur { opacity: 1; }
        @media (prefers-reduced-motion: reduce) {
          .tm *, .tm *::before, .tm *::after { animation: none !important; transition: none !important; }
          .tm .tm-rev { opacity: 1 !important; transform: none !important; }
        }
      `}</style>

      {/* ── MENU ── */}
      <nav aria-label="Menu principal" style={{ position: isPreview ? 'sticky' : 'fixed', top: 0, left: 0, right: 0, zIndex: 40, background: voile(fond, 'ee'), backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)', borderBottom: `1px solid ${bord}` }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: mobile ? '10px 16px' : '13px 36px', maxWidth: 1400, margin: '0 auto' }}>
          <button type="button" onClick={() => { setMenuOuvert(false); racine.current?.scrollIntoView({ behavior: fige ? 'auto' : 'smooth', block: 'start' }); }}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: clair, fontFamily: MONO, fontSize: mobile ? 17 : 20, fontWeight: 700, padding: 0, textAlign: 'left', lineHeight: 1.1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            <span style={{ color: accent }}>&gt;</span> {c.nom}<span className="tm-curseur" aria-hidden="true" />
          </button>
          {mobile ? (
            <button type="button" aria-label={menuOuvert ? 'Fermer le menu' : 'Ouvrir le menu'} aria-expanded={menuOuvert} onClick={() => setMenuOuvert(o => !o)}
              style={{ background: surface, border: `1px solid ${accent}`, borderRadius: 6, width: 46, height: 40, cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 5, flexShrink: 0 }}>
              {[0, 1, 2].map(i => <span key={i} style={{ display: 'block', width: 22, height: 2, background: accent }} />)}
            </button>
          ) : (
            <div style={{ display: 'flex', gap: largeur < 1100 ? 12 : 20, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
              {menu.map(([id, nom]) => (
                <button key={id} type="button" className="tm-lien" onClick={() => aller(id)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: clair, fontFamily: MONO, fontSize: largeur < 1100 ? 12.5 : 14, padding: '2px 0' }}>{nom}</button>
              ))}
            </div>
          )}
        </div>
        {mobile && menuOuvert && (
          <div style={{ background: surface, borderTop: `1px solid ${bord}`, padding: '6px 16px 14px', display: 'flex', flexDirection: 'column', maxHeight: '70vh', overflowY: 'auto' }}>
            {menu.map(([id, nom], i) => (
              <button key={id} type="button" onClick={() => aller(id)}
                style={{ textAlign: 'left', background: 'none', border: 'none', borderBottom: `1px solid ${voile(clair, '22')}`, cursor: 'pointer', color: clair, fontFamily: MONO, fontSize: 16, padding: '13px 4px', display: 'flex', gap: 14 }}>
                <span style={{ color: accent }}>{String(i + 1).padStart(2, '0')}</span>{nom}
              </button>
            ))}
          </div>
        )}
      </nav>
      {!isPreview && <div style={{ height: mobile ? 56 : 62, background: fond }} />}

      {/* ── ACCUEIL : pluie de code + terminal ── */}
      <header data-ancre="accueil" style={{ position: 'relative', overflow: 'hidden', background: fond, minHeight: isPreview ? (mobile ? 600 : 640) : (mobile ? 560 : 'max(620px, 88vh)'), display: 'flex', alignItems: 'center' }}>
        {c.fxPluie && c.fxPluieForce > 0 && <PluieCode accent={accent} tete={clair} fond={fond} force={c.fxPluieForce} vitesse={c.fxPluieVitesse} densite={c.fxPluieDensite} mots={c.fxPluieMots} curseur={c.fxPluieCurseur} mobile={mobile} fige={fige} />}
        <div aria-hidden="true" style={{ position: 'absolute', inset: 0, pointerEvents: 'none', background: `linear-gradient(90deg, ${voile(fond, 'e6')} 0%, ${voile(fond, '80')} 55%, ${voile(fond, '40')} 100%), linear-gradient(180deg, transparent 70%, ${fond} 100%)` }} />
        <div style={{ position: 'relative', zIndex: 5, width: '100%', maxWidth: 1360, margin: '0 auto', padding: mobile ? '36px 16px 44px' : '56px 40px 64px', display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'minmax(0, 1fr) minmax(0, 1.02fr)', gap: mobile ? 30 : 48, alignItems: 'center' }}>
          <div style={{ minWidth: 0 }}>
            {c.surtitre && <p style={{ margin: '0 0 16px', fontFamily: MONO, fontSize: mobile ? 13 : 15, color: accent2 }}>{`// ${c.surtitre}`}</p>}
            <h1 aria-label={c.titre} style={{ margin: 0, fontFamily: MONO, fontWeight: 700, fontSize: px(Math.round(Math.max(28, Math.min(66, largeur * (mobile ? 0.085 : 0.045))))), lineHeight: 1.1, letterSpacing: '-0.03em', color: clair, textShadow: lueur ? `0 0 ${Math.round(lueur * 22)}px ${voile(accent, '66')}` : '0 2px 12px rgba(0,0,0,.7)', overflowWrap: 'anywhere' }}>
              <Dechiffre t={c.titre} actif={dechActif} duree={dureeDech + 300} couleur={accent} />
            </h1>
            {c.intro && <p style={{ margin: '20px 0 0', maxWidth: 560, fontSize: mobile ? 15.5 : 17.5, lineHeight: 1.65, color: clair, textShadow: '0 2px 10px rgba(0,0,0,.85)' }}>{c.intro}</p>}
            <div style={{ marginTop: 26, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              {c.boutonPrincipal && <button type="button" className="tm-bouton" style={bouton()} onClick={() => aller(voir.contact ? 'contact' : 'services')}>{c.boutonPrincipal} <span aria-hidden="true">↗</span></button>}
              {c.boutonSecondaire && <button type="button" className="tm-bouton" style={bouton(true)} onClick={() => aller(voir.projets ? 'projets' : voir.services ? 'services' : 'contact')}>{c.boutonSecondaire}</button>}
            </div>
          </div>

          {/* terminal */}
          <div className="tm-boot" style={{ background: voile(surface, 'f2'), border: `1px solid ${voile(accent, '88')}`, borderRadius: 10, overflow: 'hidden', boxShadow: `0 24px 60px rgba(0,0,0,.65), 0 0 ${Math.round(10 + lueur * 36)}px ${voile(accent, '33')}`, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '9px 12px', borderBottom: `1px solid ${voile(accent, '33')}`, background: voile(fond, 'cc') }}>
              {['#ff5f56', '#ffbd2e', '#27c93f'].map(co => <span key={co} aria-hidden="true" style={{ width: 10, height: 10, borderRadius: '50%', background: co }} />)}
              <span style={{ marginLeft: 8, fontFamily: MONO, fontSize: 12.5, color: doux, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.terminalTitre}</span>
            </div>
            <div ref={corps} className="tm-corps" role="log" aria-label="Terminal du studio" style={{ height: mobile ? 232 : 300, overflowY: 'auto', padding: '14px 16px 6px', fontFamily: MONO, fontSize: mobile ? 12.5 : 14, lineHeight: 1.6, color: clair }}>
              {lignes.map((l, i) => (
                <div key={i} style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', color: l.k === 'erreur' ? '#ff7b7b' : l.k === 'sortie' ? (l.t.charAt(0) === '✓' ? accent : doux) : clair }}>
                  {l.k === 'cmd' && <span style={{ color: accent2 }}>{c.terminalInvite} </span>}{l.t}
                  {l.k === 'cmd' && !pret && i === lignes.length - 1 && <span className="tm-curseur" aria-hidden="true" />}
                </div>
              ))}
              {pret && lignes.length > 0 && lignes[lignes.length - 1].k !== 'cmd' && <div style={{ color: doux, fontSize: '0.92em', marginTop: 2 }}>Tapez « aide » ou touchez une commande ci-dessous.</div>}
            </div>
            <form onSubmit={e => { e.preventDefault(); executer(saisie); setSaisie(''); }} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 16px', borderTop: `1px solid ${voile(accent, '33')}`, fontFamily: MONO, fontSize: mobile ? 12.5 : 14 }}>
              <label htmlFor="tm-entree" style={{ color: accent2, whiteSpace: 'nowrap' }}>{c.terminalInvite}</label>
              <input id="tm-entree" value={saisie} onChange={e => setSaisie(e.target.value)} maxLength={40} autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false} aria-label="Tapez une commande"
                style={{ flex: 1, minWidth: 0, background: 'transparent', border: 'none', outline: 'none', color: clair, fontFamily: MONO, fontSize: 'inherit', caretColor: accent, padding: '4px 0' }} />
            </form>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, padding: '4px 16px 14px' }}>
              {puces.map(p => (
                <button key={p} type="button" className="tm-puce" onClick={() => executer(p)} style={{ background: 'transparent', color: accent, border: `1px solid ${voile(accent, '77')}`, borderRadius: 4, padding: '4px 10px', fontFamily: MONO, fontSize: 12.5, cursor: 'pointer' }}>{p}</button>
              ))}
            </div>
          </div>
        </div>
      </header>

      {/* ── CHIFFRES ── */}
      {chiffres.length > 0 && (
        <div style={{ background: surface, borderTop: `1px solid ${bord}`, borderBottom: `1px solid ${bord}` }}>
          <div style={{ maxWidth: 1280, margin: '0 auto', padding: mobile ? '22px 16px' : '30px 40px', display: 'grid', gridTemplateColumns: mobile ? 'repeat(2, minmax(0, 1fr))' : `repeat(${chiffres.length}, minmax(0, 1fr))`, gap: mobile ? 18 : 24 }}>
            {chiffres.map((x, i) => (
              <div key={i} style={{ minWidth: 0 }}>
                <p style={{ margin: 0, fontFamily: MONO, fontWeight: 700, fontSize: px(mobile ? 30 : 42), lineHeight: 1, color: accent, textShadow: lueur ? `0 0 ${Math.round(lueur * 20)}px ${voile(accent, '66')}` : undefined }}>{x.valeur}</p>
                <p style={{ margin: '6px 0 0', fontFamily: MONO, fontSize: mobile ? 12.5 : 14, color: doux }}>{x.nom}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── SERVICES ── */}
      {voir.services && (
        <section data-ancre="services" style={{ position: 'relative', background: fond, padding: secPad }}>
          <div style={{ maxWidth: 1280, margin: '0 auto' }}>
            {titreSection('services', 'services', c.titreServices, c.texteServices)}
            <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'repeat(auto-fit, minmax(270px, 1fr))', gap: mobile ? 16 : 22 }}>
              {services.map((s, i) => (
                <div key={i} className="tm-rev" style={{ display: 'flex', minWidth: 0 }}>
                  {fenetre(`services/${nomFichier(s.titre, '.ts')}`, (
                    <>
                      {s.emoji && <div style={{ fontSize: 30, lineHeight: 1, marginBottom: 10 }}>{s.emoji}</div>}
                      <h3 style={{ margin: '0 0 8px', fontFamily: MONO, fontWeight: 700, fontSize: px(mobile ? 19 : 21), lineHeight: 1.2, color: clair }}>{s.titre}</h3>
                      {s.texte && <p style={{ margin: '0 0 14px', fontSize: 15, lineHeight: 1.6, color: doux }}>{s.texte}</p>}
                      {csv(s.tags, 6).length > 0 && <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>{csv(s.tags, 6).map(t => etiquette(t))}</div>}
                    </>
                  ), { width: '100%' })}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── PROJETS ── */}
      {voir.projets && (
        <section data-ancre="projets" style={{ position: 'relative', background: surface, padding: secPad }}>
          <div style={{ maxWidth: 1280, margin: '0 auto' }}>
            {titreSection('projets', 'projets', c.titreProjets, c.texteProjets)}
            <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'repeat(auto-fit, minmax(380px, 1fr))', gap: mobile ? 18 : 26 }}>
              {projets.map((p, i) => {
                const lien = lienWeb(p.lien);
                return (
                  <div key={i} className="tm-rev" style={{ display: 'flex', minWidth: 0 }}>
                    {fenetre(`projets/${nomFichier(p.titre, '.md')}`, (
                      <>
                        {p.photo
                          ? <div aria-hidden="true" style={{ height: mobile ? 160 : 190, borderRadius: 6, marginBottom: 14, backgroundImage: fondImage(p.photo), backgroundSize: 'cover', backgroundPosition: 'center', border: `1px solid ${voile(accent, '33')}` }} />
                          : p.code.trim() && (
                            <pre className="tm-code" style={{ margin: '0 0 14px', padding: '12px 14px', background: voile(fond, 'dd'), border: `1px solid ${voile(accent, '30')}`, borderRadius: 6, overflowX: 'auto', fontFamily: MONO, fontSize: mobile ? 12 : 13, lineHeight: 1.5, color: clair }}>
                              {colorerCode(p.code, accent, accent2, voile(clair, '77'))}
                            </pre>
                          )}
                        {p.client && <p style={{ margin: '0 0 4px', fontFamily: MONO, fontSize: 13, color: accent2 }}>{`// ${p.client}`}</p>}
                        <h3 style={{ margin: '0 0 8px', fontFamily: MONO, fontWeight: 700, fontSize: px(mobile ? 20 : 23), lineHeight: 1.2, color: clair }}>{p.titre}</h3>
                        {p.texte && <p style={{ margin: '0 0 14px', fontSize: 15, lineHeight: 1.6, color: doux }}>{p.texte}</p>}
                        {p.resultat && <p style={{ margin: '0 0 14px', fontFamily: MONO, fontSize: 14, color: accent }}>▲ {p.resultat}</p>}
                        {csv(p.tags, 6).length > 0 && <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>{csv(p.tags, 6).map(t => etiquette(t))}</div>}
                        {lien && <a href={lien} target="_blank" rel="noopener noreferrer" className="tm-lien" style={{ display: 'inline-block', marginTop: 14, fontFamily: MONO, fontSize: 14, color: accent, textDecoration: 'none' }}>Voir le projet →</a>}
                      </>
                    ), { width: '100%' })}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ── PROCESSUS : historique git ── */}
      {voir.processus && (
        <section data-ancre="processus" style={{ position: 'relative', background: fond, padding: secPad }}>
          <div style={{ maxWidth: 1000, margin: '0 auto' }}>
            {titreSection('processus', 'processus', c.titreProcessus, c.texteProcessus)}
            <div style={{ fontFamily: MONO }}>
              <p className="tm-rev" style={{ margin: '0 0 18px', fontSize: mobile ? 13 : 14.5, color: doux }}><span style={{ color: accent2 }}>{c.terminalInvite}</span> git log --graph</p>
              {etapes.map((e, i) => {
                const dernier = i === etapes.length - 1;
                return (
                  <div key={i} className="tm-rev" style={{ display: 'flex', gap: mobile ? 12 : 20 }}>
                    <div aria-hidden="true" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0, width: 22 }}>
                      <span style={{ width: 16, height: 16, borderRadius: '50%', border: `3px solid ${accent}`, background: dernier ? accent : fond, boxShadow: `0 0 12px ${voile(accent, '88')}`, marginTop: 4 }} />
                      {!dernier && <span style={{ flex: 1, width: 2, background: voile(accent, '55'), marginTop: 2 }} />}
                    </div>
                    <div style={{ paddingBottom: dernier ? 0 : (mobile ? 26 : 34), minWidth: 0 }}>
                      <p style={{ margin: 0, fontSize: mobile ? 12.5 : 13.5, color: accent2 }}>commit {hachage(i)}{dernier && <span style={{ color: accent }}> (HEAD → production)</span>}{e.duree && <span style={{ color: doux }}> · {e.duree}</span>}</p>
                      <h3 style={{ margin: '4px 0 6px', fontWeight: 700, fontSize: px(mobile ? 20 : 24), lineHeight: 1.2, color: clair }}>{e.titre}</h3>
                      {e.texte && <p style={{ margin: 0, fontFamily: SANS, fontSize: 15.5, lineHeight: 1.6, color: doux, maxWidth: 680 }}>{e.texte}</p>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ── TECHNOLOGIES ── */}
      {voir.technologies && (
        <section data-ancre="technologies" style={{ position: 'relative', background: surface, padding: secPad }}>
          <div style={{ maxWidth: 1280, margin: '0 auto' }}>
            {titreSection('technologies', 'outils', c.titreTech, c.texteTech)}
            <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'repeat(auto-fit, minmax(270px, 1fr))', gap: mobile ? 16 : 22 }}>
              {techs.map((t, i) => (
                <div key={i} className="tm-rev" style={{ display: 'flex', minWidth: 0 }}>
                  {fenetre(`${nomFichier(t.categorie, '')}.json`, (
                    <>
                      <h3 style={{ margin: '0 0 12px', fontFamily: MONO, fontWeight: 700, fontSize: px(mobile ? 18 : 20), color: clair }}>{t.categorie}</h3>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>{csv(t.items, 12).map(x => etiquette(x))}</div>
                    </>
                  ), { width: '100%', background: fond })}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── FORFAITS ── */}
      {voir.forfaits && (
        <section data-ancre="forfaits" style={{ position: 'relative', background: fond, padding: secPad }}>
          <div style={{ maxWidth: 1280, margin: '0 auto' }}>
            {titreSection('forfaits', 'forfaits', c.titreForfaits, c.texteForfaits)}
            <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : `repeat(${Math.min(forfaits.length, 3)}, minmax(0, 1fr))`, gap: mobile ? 20 : 26, alignItems: 'stretch' }}>
              {forfaits.map((f, i) => {
                const inclus = f.inclus.split('\n').map(x => x.trim()).filter(Boolean).slice(0, 8).map(x => x.slice(0, 90));
                const lien = lienWeb(f.lien);
                return (
                  <div key={i} className="tm-rev" style={{ display: 'flex', minWidth: 0 }}>
                    <div className="tm-fen" style={{ position: 'relative', width: '100%', background: surface, border: `${f.vedette ? 2 : 1}px solid ${f.vedette ? accent : bord}`, borderRadius: 10, padding: mobile ? '26px 20px 22px' : '32px 26px 26px', display: 'flex', flexDirection: 'column', boxShadow: f.vedette ? `0 0 34px ${voile(accent, '33')}` : undefined }}>
                      {f.etiquette && <span style={{ position: 'absolute', top: -13, left: 22, background: accent, color: texteSur(accent), fontFamily: MONO, fontWeight: 700, fontSize: 12.5, padding: '3px 12px', borderRadius: 4 }}>{f.etiquette}</span>}
                      <p style={{ margin: 0, fontFamily: MONO, fontSize: 14, color: accent2 }}>{`// ${f.nom}`}</p>
                      <p style={{ margin: '10px 0 0', fontFamily: MONO, fontWeight: 700, fontSize: px(mobile ? 34 : 40), lineHeight: 1.05, color: clair, textShadow: lueur ? `0 0 ${Math.round(lueur * 18)}px ${voile(accent, '55')}` : undefined, overflowWrap: 'anywhere' }}>{f.prix}</p>
                      {f.detail && <p style={{ margin: '4px 0 0', fontFamily: MONO, fontSize: 13, color: doux }}>{f.detail}</p>}
                      {f.texte && <p style={{ margin: '14px 0 0', fontSize: 15, lineHeight: 1.55, color: doux }}>{f.texte}</p>}
                      {inclus.length > 0 && (
                        <ul style={{ listStyle: 'none', margin: '16px 0 20px', padding: 0, display: 'grid', gap: 8 }}>
                          {inclus.map((x, k) => <li key={k} style={{ display: 'flex', gap: 10, fontSize: 14.5, lineHeight: 1.45 }}><span aria-hidden="true" style={{ color: accent, fontFamily: MONO }}>✓</span><span style={{ minWidth: 0 }}>{x}</span></li>)}
                        </ul>
                      )}
                      <div style={{ marginTop: 'auto' }}>
                        {c.boutonForfait && (lien
                          ? <a href={lien} target="_blank" rel="noopener noreferrer" className="tm-bouton" style={{ ...bouton(!f.vedette), width: '100%', justifyContent: 'center' }}>{c.boutonForfait} ↗</a>
                          : <button type="button" className="tm-bouton" style={{ ...bouton(!f.vedette), width: '100%', justifyContent: 'center' }} onClick={() => aller('contact')}>{c.boutonForfait}</button>)}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            {c.noteForfaits && <p className="tm-rev" style={{ margin: '22px 0 0', fontFamily: MONO, fontSize: 13, color: doux }}>{`// ${c.noteForfaits}`}</p>}
          </div>
        </section>
      )}

      {/* ── TÉMOIGNAGES ── */}
      {voir.temoignages && (
        <section data-ancre="temoignages" style={{ position: 'relative', background: surface, padding: secPad }}>
          <div style={{ maxWidth: 1280, margin: '0 auto' }}>
            {titreSection('temoignages', 'avis', c.titreAvis, c.texteAvis)}
            <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'repeat(auto-fit, minmax(300px, 1fr))', gap: mobile ? 16 : 22 }}>
              {avis.map((a, i) => (
                <figure key={i} className="tm-rev tm-fen" style={{ margin: 0, background: fond, border: `1px solid ${bord}`, borderRadius: 10, padding: mobile ? '22px 18px' : '28px 26px', display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                  <span aria-hidden="true" style={{ fontFamily: MONO, fontWeight: 700, fontSize: 44, lineHeight: 0.8, color: accent, opacity: 0.6 }}>"</span>
                  <blockquote style={{ margin: '10px 0 18px', fontSize: mobile ? 16 : 17, lineHeight: 1.6, color: clair }}>{a.citation}</blockquote>
                  <figcaption style={{ marginTop: 'auto', fontFamily: MONO, fontSize: 13.5 }}>
                    <span style={{ color: accent }}>{a.nom}</span>{a.role && <span style={{ color: doux }}> · {a.role}</span>}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── BLOGUE ── */}
      {voir.blogue && (
        <section data-ancre="blogue" style={{ position: 'relative', background: fond, padding: secPad }}>
          <div style={{ maxWidth: 1280, margin: '0 auto' }}>
            {titreSection('blogue', 'blogue', c.titreBlogue, c.texteBlogue)}
            <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'repeat(auto-fit, minmax(300px, 1fr))', gap: mobile ? 16 : 22 }}>
              {articles.map((a, i) => {
                const lien = lienWeb(a.lien);
                return (
                  <div key={i} className="tm-rev" style={{ display: 'flex', minWidth: 0 }}>
                    {fenetre(`blogue/${nomFichier(a.titre, '.md')}`, (
                      <>
                        <p style={{ margin: '0 0 10px', fontFamily: MONO, fontSize: 12.5, color: doux }}>
                          {a.etiquette && <span style={{ color: accent }}>#{a.etiquette}</span>}{a.etiquette && (a.date || a.duree) ? ' · ' : ''}{a.date}{a.date && a.duree ? ' · ' : ''}{a.duree}
                        </p>
                        <h3 style={{ margin: '0 0 10px', fontFamily: MONO, fontWeight: 700, fontSize: px(mobile ? 18 : 20), lineHeight: 1.25, color: clair }}>{a.titre}</h3>
                        {a.extrait && <p style={{ margin: 0, fontSize: 15, lineHeight: 1.6, color: doux }}>{a.extrait}</p>}
                        {lien && <a href={lien} target="_blank" rel="noopener noreferrer" className="tm-lien" style={{ display: 'inline-block', marginTop: 14, fontFamily: MONO, fontSize: 14, color: accent, textDecoration: 'none' }}>Lire l’article →</a>}
                      </>
                    ), { width: '100%' })}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ── ÉQUIPE ── */}
      {voir.equipe && (
        <section data-ancre="equipe" style={{ position: 'relative', background: surface, padding: secPad }}>
          <div style={{ maxWidth: 1280, margin: '0 auto' }}>
            {titreSection('equipe', 'équipe', c.titreEquipe, c.texteEquipe)}
            <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'repeat(2, minmax(0, 1fr))' : 'repeat(auto-fill, minmax(220px, 1fr))', gap: mobile ? 14 : 22 }}>
              {membres.map((m, i) => (
                <div key={i} className="tm-rev tm-fen" style={{ background: fond, border: `1px solid ${bord}`, borderRadius: 10, padding: mobile ? '16px 12px' : '22px 20px', minWidth: 0, textAlign: 'center' }}>
                  <div aria-hidden="true" style={{ width: mobile ? 84 : 104, height: mobile ? 84 : 104, margin: '0 auto 12px', borderRadius: 14, border: `2px solid ${accent}`, background: surface, backgroundImage: fondImage(m.photo), backgroundSize: 'cover', backgroundPosition: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 18px ${voile(accent, '33')}` }}>
                    {!m.photo && <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: mobile ? 26 : 32, color: accent }}>{(m.nom.trim().split(/\s+/).map(x => x.charAt(0)).slice(0, 2).join('') || '?').toUpperCase()}</span>}
                  </div>
                  <h3 style={{ margin: 0, fontFamily: MONO, fontWeight: 700, fontSize: px(mobile ? 16 : 18), color: clair, overflowWrap: 'anywhere' }}>{m.nom}</h3>
                  {m.role && <p style={{ margin: '4px 0 0', fontFamily: MONO, fontSize: 12.5, color: accent }}>{m.role}</p>}
                  {m.texte && <p style={{ margin: '8px 0 0', fontSize: 14, lineHeight: 1.5, color: doux }}>{m.texte}</p>}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── CONTACT ── */}
      {voir.contact && (
        <section data-ancre="contact" style={{ position: 'relative', background: fond, padding: secPad }}>
          <div style={{ maxWidth: 860, margin: '0 auto' }}>
            {titreSection('contact', 'contact', c.titreContact, c.texteContact)}
            <div className="tm-rev">
              {fenetre('contact.sh', (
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
                    templateId: 'vitrine-terminal',
                  }}
                />
              ), { boxShadow: `0 0 36px ${voile(accent, '22')}` })}
            </div>
          </div>
        </section>
      )}

      {/* ── RÉSERVATION ET ABONNEMENT (add-ons) ── */}
      <AddonsReservationVitrine siteId={siteId} reservationActive={reservationActive} abonnementActif={abonnementActif}
        idReservation="tm-reserver" idAbonnement="tm-abonnements" theme={themeAddon} />

      {/* ── PUB SPONSOR (add-on) ── */}
      {pubActive && !!vendeurId && (
        <div style={{ maxWidth: 1100, margin: '0 auto', padding: '10px 16px 30px' }}>
          <div style={{ background: surface, border: `1px solid ${voile(clair, '44')}`, padding: 16 }}>
            <AddonPubSponsor theme={themeAddon} data={{ siteId: vendeurId, gestionnaireId: vendeurId, pubActive, categorieSite: 'general', titreLabel: 'Nos partenaires' }} />
          </div>
        </div>
      )}

      {/* ── PIED DE PAGE ── */}
      <footer style={{ background: fond, color: clair, borderTop: `1px solid ${voile(accent, '55')}`, padding: mobile ? '34px 16px 30px' : '52px 40px 36px' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>
          {!!vendeurId && (
            <div style={{ maxWidth: 900, margin: '0 0 30px' }}>
              <BoutiqueInfolettre gestionnaireId={vendeurId} couleur={accent}
                theme={{ titre: clair, doux: voile(clair, 'bb'), bord: voile(clair, '55'), champFond: '#ffffff', champBord: voile(clair, '88'), champTexte: '#111111', boutonTexte: texteSur(accent) }} />
            </div>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'minmax(0, 1.2fr) minmax(0, 1fr) minmax(0, 1fr)', gap: mobile ? 26 : 40, alignItems: 'start' }}>
            <div>
              <p style={{ margin: 0, fontFamily: MONO, fontWeight: 700, fontSize: mobile ? 22 : 28, color: clair, textShadow: `0 0 16px ${voile(accent, '55')}`, lineHeight: 1.15 }}><span style={{ color: accent }}>&gt;</span> {c.nom}</p>
              {voirPied && (
                <div style={{ marginTop: 16, fontSize: 15, lineHeight: 1.7, color: doux }}>
                  {adresse && <p style={{ margin: 0 }}>{adresse}</p>}
                  {c.telephone && <p style={{ margin: 0 }}><a href={lienTel(c.telephone)} className="tm-lien">{c.telephone}</a></p>}
                  {c.courriel && <p style={{ margin: 0, overflowWrap: 'anywhere' }}><a href={`mailto:${c.courriel}`} className="tm-lien">{c.courriel}</a></p>}
                </div>
              )}
            </div>
            {liens.length > 0 && (
              <div>
                <p style={{ margin: '0 0 10px', fontFamily: MONO, fontSize: 14, color: accent }}>{'// nous suivre'}</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 15.5 }}>
                  {liens.map((l, i) => <a key={i} href={l.url} target="_blank" rel="noopener noreferrer" className="tm-lien" style={{ textDecoration: 'none', color: clair }}>{l.nom} ↗</a>)}
                </div>
              </div>
            )}
            <div style={{ fontSize: 14, lineHeight: 1.6, color: doux }}>
              <p style={{ margin: 0 }}>© {new Date().getFullYear()} {c.nom}{c.piedDePage ? ` — ${c.piedDePage}` : ''}</p>
              {!cacherBadge && <p style={{ margin: '6px 0 0', fontSize: 12.5, opacity: 0.75 }}>Propulsé par <strong>e-Vend Studio</strong></p>}
            </div>
          </div>
        </div>
      </footer>

      {/* ── BOUTON « EFFETS » (le visiteur peut tout calmer) ── */}
      {c.fxBoutonCalme && (
        <div style={{ position: isPreview ? 'sticky' : 'fixed', bottom: 0, left: 0, height: 0, zIndex: 70 }}>
          <button type="button" onClick={changerCalme} aria-pressed={calme} aria-label={calme ? 'Effets visuels désactivés. Toucher pour les réactiver.' : 'Effets visuels activés. Toucher pour les désactiver.'}
            style={{ position: 'absolute', left: 12, bottom: 12, background: voile(fond, 'ee'), color: clair, border: `1px solid ${accent}`, borderRadius: 6, padding: '6px 12px', cursor: 'pointer', fontFamily: MONO, fontSize: 13, boxShadow: `0 4px 16px rgba(0,0,0,.6), 0 0 14px ${voile(accent, '44')}`, whiteSpace: 'nowrap' }}>
            ▮ effets : <span style={{ color: accent }}>{calme ? 'calmes' : 'actifs'}</span>
          </button>
        </div>
      )}
    </div>
  );
}