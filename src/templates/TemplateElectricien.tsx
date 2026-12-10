// CHEMIN : src/templates/TemplateElectricien.tsx
// e-Vend Studio — Template « Électricien » (vitrine-electricien) — style « Charbon et lueur émeraude »
// Pour une entreprise d'électricité résidentielle ou commerciale, un maître électricien, des bornes de recharge ou de l'énergie solaire.
// Effets : lueur verte qui suit la souris, photo qui s'incline, mot encerclé à la main qui se dessine, étincelle en étoile qui tourne,
// calculateur d'économies (le visiteur glisse sa facture), panneau de disjoncteurs interactif (le visiteur bascule son besoin),
// réalisations avec curseur avant / après, circuit d'étapes qui se remplit.
// Le style est inspiré d'une mise en page moderne sombre, avec des formes et des éléments propres à e-Vend Studio.
// Aucun prix, licence, garantie ni règle légale n'est écrit dans le template : tout est rédigé par le gestionnaire.
// Le contenu est enregistré dans config.electricien du site.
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

export type PoliceElectricien = 'poppins' | 'montserrat' | 'nunito';
export type SectionEl = 'services' | 'economies' | 'panneau' | 'projets' | 'etapes' | 'equipe' | 'avis' | 'faq' | 'contact';

export interface ServiceEl { emoji: string; titre: string; texte: string; etiquette: string; photo: string; }
export interface BesoinEl { emoji: string; titre: string; conseil: string; service: string; }
export interface ProjetEl { titre: string; lieu: string; categorie: string; texte: string; photo: string; photoAvant: string; }
export interface EtapeEl { titre: string; texte: string; }
export interface MembreEl { nom: string; role: string; texte: string; photo: string; }
export interface AvisEl { citation: string; nom: string; detail: string; note: number; }
export interface FaqEl { question: string; reponse: string; }
export interface ChiffreEl { valeur: string; nom: string; }
export interface LienEl { nom: string; url: string; }

export interface ConfigElectricien {
  nom: string;
  surtitre: string;
  titre: string;
  motCercle: string;
  intro: string;
  boutonPrincipal: string;
  boutonSecondaire: string;
  photoAccueil: string;
  chiffres: ChiffreEl[];
  bandeau: string;

  titreServices: string;
  texteServices: string;
  boutonService: string;
  services: ServiceEl[];

  titreEconomies: string;
  texteEconomies: string;
  libelleFacture: string;
  pourcentage: number;
  annees: number;
  factureMin: number;
  factureMax: number;
  factureDefaut: number;
  boutonEconomies: string;
  noteEconomies: string;
  devise: string;

  titrePanneau: string;
  textePanneau: string;
  besoins: BesoinEl[];
  boutonBesoin: string;

  titreProjets: string;
  texteProjets: string;
  projets: ProjetEl[];

  titreEtapes: string;
  texteEtapes: string;
  etapes: EtapeEl[];

  titreEquipe: string;
  texteEquipe: string;
  equipe: MembreEl[];

  titreAvis: string;
  texteAvis: string;
  avis: AvisEl[];

  titreFaq: string;
  texteFaq: string;
  faq: FaqEl[];

  titreContact: string;
  texteContact: string;
  boutonContact: string;
  succesTitre: string;
  succesTexte: string;
  sujets: string[];
  batiments: string[];
  urgences: string[];
  horaires: string;
  zone: string;

  whatsapp: string;
  messageWhatsapp: string;
  adresse: string;
  telephone: string;
  courriel: string;
  liens: LienEl[];
  mention: string;

  // Effets (tout est réglable)
  animations: boolean;
  fxLueur: boolean;
  fxInclinaison: boolean;
  fxCompteur: boolean;
  fxBandeau: boolean;
  fxApparition: boolean;
  fxBoutonCalme: boolean;
  fxCalmeDefaut: boolean;

  police: PoliceElectricien;
  couleurFond: string;
  couleurVert: string;
  couleurVertFonce: string;
  couleurClair: string;

  sections: Record<SectionEl, boolean>;
  piedDePage: string;
}

export const POLICES_ELECTRICIEN: Record<PoliceElectricien, { nom: string; famille: string; lien: string; echelle: number }> = {
  poppins: { nom: 'Poppins (ronde et moderne)', famille: "'Poppins', 'Segoe UI', system-ui, sans-serif", lien: 'Poppins:wght@400;500;600;700', echelle: 0.96 },
  montserrat: { nom: 'Montserrat (large et nette)', famille: "'Montserrat', 'Segoe UI', system-ui, sans-serif", lien: 'Montserrat:wght@400;500;600;700', echelle: 0.94 },
  nunito: { nom: 'Nunito (douce et amicale)', famille: "'Nunito', 'Segoe UI', system-ui, sans-serif", lien: 'Nunito:wght@400;600;700;800', echelle: 1.04 },
};

export const SECTIONS_ELECTRICIEN: [SectionEl, string][] = [
  ['services', 'Services'], ['economies', 'Calculateur d’économies'], ['panneau', 'Panneau de disjoncteurs'], ['projets', 'Réalisations'],
  ['etapes', 'Étapes'], ['equipe', 'Équipe'], ['avis', 'Témoignages'], ['faq', 'Questions fréquentes'], ['contact', 'Contact et horaires'],
];

export const CONFIG_ELECTRICIEN_DEFAUT: ConfigElectricien = {
  nom: 'Voltéa',
  surtitre: 'Électricité et énergie solaire',
  titre: 'Un courant sûr pour toute votre',
  motCercle: 'maison',
  intro: 'Installation, rénovation, dépannage, bornes de recharge et énergie solaire. Une équipe claire sur chaque étape, qui garde le chantier propre et vous explique chaque choix.',
  boutonPrincipal: 'Demander une soumission',
  boutonSecondaire: 'Voir nos services',
  // Photos d'exemple libres de droits (Pexels, usage commercial permis) : à remplacer par les vôtres
  photoAccueil: pex(27928760, 1000),
  chiffres: [{ valeur: '15 ans', nom: 'd’expérience' }, { valeur: '1200', nom: 'projets réalisés' }, { valeur: '4,9 / 5', nom: 'satisfaction' }, { valeur: '24 h', nom: 'pour vous répondre' }],
  bandeau: 'Installation électrique\nRénovation\nDépannage\nBornes de recharge\nÉnergie solaire\nÉclairage',

  titreServices: 'Ce qu’on fait pour vous',
  texteServices: 'Du simple luminaire au panneau solaire, on s’occupe de tout. Services d’exemple : remplacez-les par les vôtres.',
  boutonService: 'Demander ce service',
  services: [
    { emoji: '⚡', titre: 'Installation et rénovation', texte: 'Nouveaux circuits, prises et interrupteurs, mise à niveau de votre installation.', etiquette: 'Résidentiel', photo: pex(4792522, 700) },
    { emoji: '🔌', titre: 'Panneau électrique', texte: 'Remplacement ou mise à niveau de votre panneau pour répondre à vos besoins.', etiquette: 'Résidentiel et commercial', photo: pex(34054474, 700) },
    { emoji: '☀️', titre: 'Énergie solaire', texte: 'Étude de votre consommation et installation de panneaux solaires sur votre toit.', etiquette: 'Sur soumission', photo: pex(9875444, 700) },
    { emoji: '🚗', titre: 'Bornes de recharge', texte: 'Borne de recharge pour véhicule électrique, à la maison ou à l’entreprise.', etiquette: 'Maison et entreprise', photo: pex(27355835, 700) },
    { emoji: '💡', titre: 'Éclairage', texte: 'Luminaires intérieurs et extérieurs, éclairage d’ambiance ou d’économie.', etiquette: 'Intérieur et extérieur', photo: pex(159108, 700) },
    { emoji: '🛠', titre: 'Dépannage', texte: 'Disjoncteur qui saute, panne partielle : on diagnostique et on règle le problème.', etiquette: 'Selon disponibilités', photo: pex(3616768, 700) },
  ],

  titreEconomies: 'Combien pouvez-vous économiser ?',
  texteEconomies: 'Glissez votre facture mensuelle pour voir une première idée de ce qu’un projet d’efficacité ou de solaire pourrait changer.',
  libelleFacture: 'Votre facture d’électricité par mois',
  pourcentage: 30,
  annees: 10,
  factureMin: 50,
  factureMax: 600,
  factureDefaut: 180,
  boutonEconomies: 'Demander une soumission avec ce calcul',
  noteEconomies: 'Estimation d’exemple : le résultat réel dépend de votre bâtiment, de votre consommation et de votre installation. Demandez une soumission pour un chiffre précis.',
  devise: '$',

  titrePanneau: 'Quel est votre besoin ?',
  textePanneau: 'Basculez le disjoncteur qui ressemble le plus à votre situation. Conseils d’exemple : adaptez-les à votre pratique.',
  besoins: [
    { emoji: '🔌', titre: 'Mon disjoncteur saute souvent', conseil: 'Évitez de le remettre en marche à répétition. Notez ce qui fonctionnait à ce moment-là et contactez-nous pour un diagnostic.', service: 'Dépannage' },
    { emoji: '🏠', titre: 'Je rénove ma maison', conseil: 'Parlez-nous de votre projet avant les travaux : on prévoit les circuits, les prises et le panneau en même temps.', service: 'Installation et rénovation' },
    { emoji: '☀️', titre: 'Je veux du solaire', conseil: 'On regarde votre consommation, l’orientation de votre toit et ce qui convient à votre bâtiment. Le calculateur plus haut donne une première idée.', service: 'Énergie solaire' },
    { emoji: '🚗', titre: 'Une borne pour mon auto', conseil: 'Dites-nous le modèle de votre véhicule et où vous stationnez : on vérifie si votre installation peut accueillir une borne.', service: 'Bornes de recharge' },
    { emoji: '💡', titre: 'Je veux changer mon éclairage', conseil: 'Dites-nous quelles pièces vous voulez éclairer et l’ambiance recherchée, on vous propose des solutions.', service: 'Éclairage' },
    { emoji: '⚠️', titre: 'Je sens une odeur de brûlé', conseil: 'Si vous sentez un danger immédiat, éloignez-vous et appelez les services d’urgence. Contactez-nous ensuite pour trouver la cause.', service: 'Dépannage' },
  ],
  boutonBesoin: 'Demander ce service',

  titreProjets: 'Nos réalisations',
  texteProjets: 'Quelques projets d’exemple. Si vous ajoutez une photo « avant », le visiteur peut comparer en glissant le curseur.',
  projets: [
    { titre: 'Panneau électrique mis à jour', lieu: 'Maison de ville', categorie: 'Panneau', texte: 'Projet d’exemple : décrivez ici votre vrai chantier.', photo: pex(17842832, 800), photoAvant: '' },
    { titre: 'Toit solaire résidentiel', lieu: 'Maison unifamiliale', categorie: 'Solaire', texte: 'Projet d’exemple : décrivez ici votre vrai chantier.', photo: pex(29206488, 800), photoAvant: '' },
    { titre: 'Borne de recharge à la maison', lieu: 'Garage', categorie: 'Recharge', texte: 'Projet d’exemple : décrivez ici votre vrai chantier.', photo: pex(27355833, 800), photoAvant: '' },
    { titre: 'Éclairage de salon', lieu: 'Rénovation', categorie: 'Éclairage', texte: 'Projet d’exemple : décrivez ici votre vrai chantier.', photo: pex(2397351, 800), photoAvant: '' },
  ],

  titreEtapes: 'Comment ça se passe',
  texteEtapes: 'Quatre étapes simples, du premier appel jusqu’au suivi.',
  etapes: [
    { titre: 'Vous nous contactez', texte: 'Décrivez votre projet, par téléphone ou avec le formulaire.' },
    { titre: 'Visite et soumission', texte: 'On évalue les lieux et on vous remet une soumission claire.' },
    { titre: 'Travaux soignés', texte: 'Un chantier planifié, propre et expliqué à chaque étape.' },
    { titre: 'Vérification et suivi', texte: 'On vérifie le travail avec vous et on reste disponible ensuite.' },
  ],

  titreEquipe: 'Votre équipe',
  texteEquipe: 'Des gens de métier qui prennent le temps d’expliquer. Équipe d’exemple : présentez la vôtre.',
  equipe: [
    { nom: 'Électricien principal', role: 'Installation et dépannage', texte: 'Il règle les problèmes avec méthode et vous explique chaque étape.', photo: '' },
    { nom: 'Chargée de projets', role: 'Soumissions et suivi', texte: 'Elle planifie votre chantier et reste votre contact du début à la fin.', photo: '' },
  ],

  titreAvis: 'Ils ont retrouvé la lumière',
  texteAvis: 'Ce qu’en disent nos clients. Témoignages d’exemple à remplacer par ceux de vrais clients.',
  avis: [
    { citation: 'Chantier propre, équipe ponctuelle et tout m’a été expliqué clairement.', nom: 'Isabelle', detail: 'Propriétaire', note: 5 },
    { citation: 'Réponse rapide et soumission claire. Je les recommande sans hésiter.', nom: 'Marc', detail: 'Rénovation', note: 5 },
    { citation: 'Notre commerce a été modernisé sans interrompre nos activités.', nom: 'Sophie', detail: 'Petite entreprise', note: 5 },
  ],

  titreFaq: 'Questions fréquentes',
  texteFaq: 'Questions d’exemple : adaptez-les à votre entreprise.',
  faq: [
    { question: 'Offrez-vous des soumissions ?', reponse: 'Oui. On évalue votre projet et on vous remet une soumission claire avant de commencer. Contactez-nous pour en demander une.' },
    { question: 'Travaillez-vous dans ma région ?', reponse: 'Écrivez-nous votre adresse ou votre ville, on vous confirme si on se déplace chez vous.' },
    { question: 'Combien de temps durent les travaux ?', reponse: 'Cela dépend du projet. On vous donne une estimation du calendrier au moment de la soumission.' },
    { question: 'Puis-je planifier un projet pour plus tard ?', reponse: 'Bien sûr. Indiquez dans le formulaire quand vous prévoyez commencer.' },
  ],

  titreContact: 'Parlons de votre projet',
  texteContact: 'Décrivez ce dont vous avez besoin, on vous répond rapidement.',
  boutonContact: 'Envoyer ma demande',
  succesTitre: 'Demande reçue !',
  succesTexte: 'Merci ! On vous répond très bientôt.',
  sujets: ['Nouvelle installation', 'Rénovation', 'Panneau électrique', 'Énergie solaire', 'Borne de recharge', 'Éclairage', 'Dépannage', 'Autre question'],
  batiments: ['Maison', 'Condo ou logement', 'Commerce', 'Industriel', 'Autre'],
  urgences: ['Urgent', 'Cette semaine', 'Ce mois-ci', 'Je planifie un projet'],
  horaires: 'Lundi au vendredi : 7 h à 17 h\nSamedi : sur rendez-vous',
  zone: '',

  whatsapp: '',
  messageWhatsapp: 'Bonjour ! J’aimerais discuter d’un projet d’électricité.',
  adresse: '',
  telephone: '',
  courriel: '',
  liens: [],
  mention: '',

  animations: true,
  fxLueur: true,
  fxInclinaison: true,
  fxCompteur: true,
  fxBandeau: true,
  fxApparition: true,
  fxBoutonCalme: true,
  fxCalmeDefaut: false,

  police: 'poppins',
  couleurFond: '#14181a',
  couleurVert: '#1fd39b',
  couleurVertFonce: '#0b5a45',
  couleurClair: '#f2f7f4',

  sections: { services: true, economies: true, panneau: true, projets: true, etapes: true, equipe: true, avis: true, faq: true, contact: true },
  piedDePage: '',
};

const COULEURS: (keyof ConfigElectricien)[] = ['couleurFond', 'couleurVert', 'couleurVertFonce', 'couleurClair'];
const estCouleur = (v: any) => typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v);
const texte = (v: any, d: string) => (typeof v === 'string' ? v : d);
const liste = (v: any): any[] => (Array.isArray(v) ? v.filter(x => x && typeof x === 'object') : []);
const borne = (v: any, mini: number, maxi: number, d: number) => (typeof v === 'number' && isFinite(v) ? Math.max(mini, Math.min(maxi, v)) : d);
const vrai = (v: any, d: boolean) => (typeof v === 'boolean' ? v : d);
const listeTextes = (v: any, max: number, long: number) => (Array.isArray(v) ? v : []).filter((x: any) => typeof x === 'string' && x.trim()).slice(0, max).map((x: string) => x.slice(0, long));

export function completerElectricien(c: any): ConfigElectricien {
  const d = CONFIG_ELECTRICIEN_DEFAUT;
  const r = completer(d, c) as any;
  const s: any = { ...r };
  COULEURS.forEach(k => { if (!estCouleur(r[k])) s[k] = (d as any)[k]; });
  if (!(r.police in POLICES_ELECTRICIEN)) s.police = d.police;
  s.devise = texte(r.devise, d.devise).slice(0, 4);
  (['animations', 'fxLueur', 'fxInclinaison', 'fxCompteur', 'fxBandeau', 'fxApparition', 'fxBoutonCalme', 'fxCalmeDefaut'] as (keyof ConfigElectricien)[])
    .forEach(k => { s[k] = vrai(r[k], (d as any)[k]); });
  s.bandeau = texte(r.bandeau, d.bandeau).slice(0, 500);
  s.horaires = texte(r.horaires, d.horaires).slice(0, 400);
  s.zone = texte(r.zone, '').slice(0, 200);
  s.mention = texte(r.mention, '').slice(0, 200);
  s.whatsapp = texte(r.whatsapp, '').slice(0, 200);
  s.messageWhatsapp = texte(r.messageWhatsapp, d.messageWhatsapp).slice(0, 200);
  s.motCercle = texte(r.motCercle, d.motCercle).slice(0, 24);
  s.noteEconomies = texte(r.noteEconomies, d.noteEconomies).slice(0, 300);
  s.pourcentage = Math.round(borne(r.pourcentage, 1, 90, d.pourcentage));
  s.annees = Math.round(borne(r.annees, 1, 30, d.annees));
  const mini = Math.round(borne(r.factureMin, 10, 5000, d.factureMin));
  const maxi = Math.max(mini + 10, Math.round(borne(r.factureMax, 20, 20000, d.factureMax)));
  s.factureMin = mini; s.factureMax = maxi;
  s.factureDefaut = Math.round(borne(r.factureDefaut, mini, maxi, Math.min(maxi, Math.max(mini, d.factureDefaut))));
  s.chiffres = liste(r.chiffres).slice(0, 4).map(x => ({ valeur: texte(x.valeur, '').slice(0, 14), nom: texte(x.nom, '').slice(0, 40) }));
  s.services = liste(r.services).slice(0, 12).map(x => ({ emoji: texte(x.emoji, '').slice(0, 8), titre: texte(x.titre, ''), texte: texte(x.texte, ''), etiquette: texte(x.etiquette, '').slice(0, 40), photo: texte(x.photo, '') }));
  s.besoins = liste(r.besoins).slice(0, 8).map(x => ({ emoji: texte(x.emoji, '').slice(0, 8), titre: texte(x.titre, '').slice(0, 80), conseil: texte(x.conseil, '').slice(0, 400), service: texte(x.service, '').slice(0, 60) }));
  s.projets = liste(r.projets).slice(0, 9).map(x => ({ titre: texte(x.titre, '').slice(0, 80), lieu: texte(x.lieu, '').slice(0, 60), categorie: texte(x.categorie, '').slice(0, 24), texte: texte(x.texte, '').slice(0, 240), photo: texte(x.photo, ''), photoAvant: texte(x.photoAvant, '') }));
  s.etapes = liste(r.etapes).slice(0, 6).map(x => ({ titre: texte(x.titre, ''), texte: texte(x.texte, '') }));
  s.equipe = liste(r.equipe).slice(0, 8).map(x => ({ nom: texte(x.nom, ''), role: texte(x.role, ''), texte: texte(x.texte, ''), photo: texte(x.photo, '') }));
  s.avis = liste(r.avis).slice(0, 9).map(x => ({ citation: texte(x.citation, ''), nom: texte(x.nom, ''), detail: texte(x.detail, ''), note: Math.round(borne(x.note, 1, 5, 5)) }));
  s.faq = liste(r.faq).slice(0, 12).map(x => ({ question: texte(x.question, ''), reponse: texte(x.reponse, '') }));
  s.liens = liste(r.liens).slice(0, 8).map(x => ({ nom: texte(x.nom, ''), url: texte(x.url, '') }));
  s.sujets = listeTextes(r.sujets, 10, 50);
  s.batiments = listeTextes(r.batiments, 8, 50);
  s.urgences = listeTextes(r.urgences, 6, 50);
  return s as ConfigElectricien;
}

// ─── OUTILS ────────────────────────────────────────────────────────────

const SANS = "'Segoe UI', system-ui, -apple-system, Roboto, Helvetica, Arial, sans-serif";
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
const urlCss = (u: string) => `url("${u.replace(/["\\\n\r]/g, encodeURIComponent)}")`;

// Étoile en dents de scie (gribouillis de l'accueil), calculée une seule fois
const POINTS_ETOILE = (() => {
  const p: string[] = [];
  const n = 22;
  for (let i = 0; i < n * 2; i++) {
    const a = (Math.PI * 2 * i) / (n * 2);
    const r = i % 2 === 0 ? 56 + (i % 4 === 0 ? 4 : -4) : 24 + (i % 3) * 3;
    p.push(`${(60 + Math.cos(a) * r).toFixed(1)},${(60 + Math.sin(a) * r).toFixed(1)}`);
  }
  return p.join(' ');
})();

// Éclair du logo (tracé propre à e-Vend Studio)
const ECLAIR = 'M13 2 L4.5 13.5 H10 L9 22 L19.5 9.5 H13.8 Z';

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

// Montant qui glisse doucement vers sa nouvelle valeur (calculateur)
function Montant({ valeur, devise, anime }: { valeur: number; devise: string; anime: boolean }) {
  const [n, setN] = useState(valeur);
  const depart = useRef(valeur);
  useEffect(() => {
    if (!anime) { depart.current = valeur; setN(valeur); return undefined; }
    const de = depart.current; const debut = performance.now(); let raf = 0;
    const pas = (t: number) => {
      const p = Math.min(1, (t - debut) / 450);
      const v = de + (valeur - de) * (1 - Math.pow(1 - p, 3));
      depart.current = v; setN(v);
      if (p < 1) raf = window.requestAnimationFrame(pas);
    };
    raf = window.requestAnimationFrame(pas);
    return () => window.cancelAnimationFrame(raf);
  }, [valeur, anime]);
  return <>{argent(n, devise)}</>;
}

// Photo « avant / après » : un curseur (champ de glissement accessible) révèle la photo d'avant
function AvantApres({ avant, apres, vert, fond, clair, hauteur }: { avant: string; apres: string; vert: string; fond: string; clair: string; hauteur: number }) {
  const [p, setP] = useState(50);
  const etiquette: React.CSSProperties = { position: 'absolute', top: 10, padding: '3px 10px', borderRadius: 99, fontSize: 11, fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase', background: rgba(fond, 0.78), color: clair, border: `1px solid ${rgba(clair, 0.25)}` };
  return (
    <div style={{ position: 'relative', height: hauteur, overflow: 'hidden', background: fond }}>
      <div style={{ position: 'absolute', inset: 0, backgroundImage: urlCss(apres), backgroundSize: 'cover', backgroundPosition: 'center' }} />
      <div style={{ position: 'absolute', inset: 0, backgroundImage: urlCss(avant), backgroundSize: 'cover', backgroundPosition: 'center', clipPath: `inset(0 ${100 - p}% 0 0)`, WebkitClipPath: `inset(0 ${100 - p}% 0 0)` }} />
      <span style={{ ...etiquette, left: 10 }}>Avant</span>
      <span style={{ ...etiquette, right: 10 }}>Après</span>
      <div aria-hidden="true" style={{ position: 'absolute', top: 0, bottom: 0, left: `${p}%`, width: 3, marginLeft: -1.5, background: vert, boxShadow: `0 0 14px ${vert}` }}>
        <span style={{ position: 'absolute', top: '50%', left: '50%', width: 34, height: 34, marginLeft: -17, marginTop: -17, borderRadius: '50%', background: vert, color: texteSur(vert), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 800 }}>↔</span>
      </div>
      <input type="range" min={0} max={100} step={1} value={p} onChange={e => setP(Number(e.target.value))} aria-label="Comparer avant et après"
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', margin: 0, opacity: 0, cursor: 'ew-resize' }} />
    </div>
  );
}

// ─── COMPOSANT ──────────────────────────────────────────────────────────

interface Props extends PropsReservationVitrine {
  config?: Partial<ConfigElectricien>;
  vendeurId?: number;
  pubActive?: boolean;
  isPreview?: boolean;
}

export default function TemplateElectricien({ config: partiel, vendeurId, pubActive, isPreview, siteId, reservationActive, abonnementActif }: Props) {
  const c = completerElectricien(partiel);
  const { racine, largeur } = useLargeur();
  const mobile = largeur < 760;
  const navCompact = largeur < 1020;
  const cacherBadge = useCacherBadge(vendeurId);
  const [menuOuvert, setMenuOuvert] = useState(false);

  const police = POLICES_ELECTRICIEN[c.police];
  const TITRE = police.famille;
  const px = (n: number) => Math.round(n * police.echelle);
  const fond = c.couleurFond; const vert = c.couleurVert; const vertFonce = c.couleurVertFonce; const clair = c.couleurClair;
  const carte = melange(fond, clair, 0.055);
  const carte2 = melange(fond, clair, 0.095);
  const fondAlt = melange(fond, clair, 0.028);
  const doux = rgba(clair, 0.74);
  const tresDoux = rgba(clair, 0.52);
  const bordFin = rgba(clair, 0.14);
  const surVert = texteSur(vert);

  const [choixCalme, setChoixCalme] = useState<boolean | null>(null);
  useEffect(() => {
    if (isPreview) return;
    try {
      const v = window.localStorage.getItem('el-calme');
      if (v === '1') setChoixCalme(true); else if (v === '0') setChoixCalme(false);
    } catch (e) { /* stockage indisponible */ }
  }, [isPreview]);
  const calme = choixCalme === null ? c.fxCalmeDefaut : choixCalme;
  const changerCalme = () => {
    const suite = !calme; setChoixCalme(suite);
    if (!isPreview) { try { window.localStorage.setItem('el-calme', suite ? '1' : '0'); } catch (e) { /* ignoré */ } }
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
    const nouveaux: HTMLElement[] = Array.prototype.slice.call(el.querySelectorAll('.el-rev:not([data-obs])'));
    const direct = !avecRev || typeof IntersectionObserver === 'undefined';
    if (!direct && !obs.current) {
      obs.current = new IntersectionObserver(entrees => {
        entrees.forEach(e => { if (e.isIntersecting) { (e.target as HTMLElement).classList.add('el-vu'); if (obs.current) obs.current.unobserve(e.target); } });
      }, { threshold: 0.1 });
    }
    nouveaux.forEach(n => {
      n.setAttribute('data-obs', '1');
      const parent = n.parentElement;
      const rang = parent ? Array.prototype.indexOf.call(parent.children, n) : 0;
      n.style.setProperty('--d', `${Math.min(rang, 8) * 0.07}s`);
      if (direct) n.classList.add('el-vu'); else if (obs.current) obs.current.observe(n);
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

  // ── Lueur qui suit la souris et photo qui s'incline (accueil) ──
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
        if (c.fxInclinaison) { h.style.setProperty('--rx', String((-y * 6).toFixed(2))); h.style.setProperty('--ry', String((x * 8).toFixed(2))); }
        if (c.fxLueur) { h.style.setProperty('--gx', `${Math.round(e.clientX - r.left)}px`); h.style.setProperty('--gy', `${Math.round(e.clientY - r.top)}px`); }
      });
    };
    h.addEventListener('pointermove', bouger);
    return () => { h.removeEventListener('pointermove', bouger); if (raf) window.cancelAnimationFrame(raf); };
  }, [fige, c.fxInclinaison, c.fxLueur]);

  // Lueur douce qui suit la souris sur les cartes
  const suivre = (e: React.PointerEvent<HTMLElement>) => {
    if (fige || e.pointerType === 'touch') return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${Math.round(e.clientX - r.left)}px`);
    e.currentTarget.style.setProperty('--my', `${Math.round(e.clientY - r.top)}px`);
  };

  // ── Données affichées ──
  const services = c.services.filter(x => x.titre);
  const besoins = c.besoins.filter(x => x.titre);
  const projets = c.projets.filter(x => x.titre);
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
  const categories = projets.map(p => p.categorie.trim()).filter((v, i, a) => v && a.indexOf(v) === i);

  const voir: Record<SectionEl, boolean> = {
    services: c.sections.services && services.length > 0,
    economies: c.sections.economies,
    panneau: c.sections.panneau && besoins.length > 0,
    projets: c.sections.projets && projets.length > 0,
    etapes: c.sections.etapes && etapes.length > 0,
    equipe: c.sections.equipe && equipe.length > 0,
    avis: c.sections.avis && avis.length > 0,
    faq: c.sections.faq && faq.length > 0,
    contact: c.sections.contact,
  };
  const ORDRE: [SectionEl, string][] = [
    ['services', 'Services'], ['economies', 'Économies'], ['panneau', 'Besoins'], ['projets', 'Réalisations'], ['etapes', 'Étapes'], ['equipe', 'Équipe'], ['avis', 'Avis'], ['faq', 'FAQ'], ['contact', 'Contact'],
  ];
  const PRIORITE = ['services', 'economies', 'projets', 'avis', 'contact'];
  const menu = ORDRE.filter(([id]) => voir[id]);
  const navDesktop: [string, string][] = ([['accueil', 'Accueil']] as [string, string][]).concat(menu.filter(([id]) => PRIORITE.indexOf(id) >= 0)).slice(0, 6);
  const moitie = Math.ceil(navDesktop.length / 2);
  const navGauche = navDesktop.slice(0, moitie);
  const navDroite = navDesktop.slice(moitie);
  const aReservation = !!(reservationActive && siteId);
  const allerRdv = () => aller(aReservation ? 'el-reserver' : voir.contact ? 'contact' : 'services');

  const [actif, setActif] = useState('accueil');
  const menuIds = menu.map(m => m[0]).join(',');
  useEffect(() => {
    const el = racine.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const o = new IntersectionObserver(es => { es.forEach(e => { if (e.isIntersecting) setActif(String((e.target as HTMLElement).getAttribute('data-ancre'))); }); }, { rootMargin: '-45% 0px -50% 0px' });
    Array.prototype.forEach.call(el.querySelectorAll('[data-ancre]'), (n: Element) => o.observe(n));
    return () => o.disconnect();
  }, [racine, menuIds]);

  const themeAddon = { primary: vert, primaryText: surVert, bg: carte, cardBg: carte2, border: rgba(clair, 0.28), text: clair, textDim: doux, fontTitre: TITRE, fontTexte: SANS };

  // ── Demande préremplie (service, besoin ou calcul) ──
  const [choix, setChoix] = useState('');
  const choisir = (nom: string) => { setChoix(nom.slice(0, 190)); aller(voir.contact ? 'contact' : aReservation ? 'el-reserver' : 'services'); };

  // ── Calculateur d'économies ──
  const [factureEtat, setFactureEtat] = useState<number | null>(null);
  const facture = Math.max(c.factureMin, Math.min(c.factureMax, factureEtat === null ? c.factureDefaut : factureEtat));
  const parMois = (facture * c.pourcentage) / 100;
  const parAn = parMois * 12;
  const surAnnees = parAn * c.annees;
  const posFacture = ((facture - c.factureMin) / (c.factureMax - c.factureMin)) * 100;
  const animerMontant = !fige && c.animations;

  // ── Panneau de disjoncteurs ──
  const [bascule, setBascule] = useState(-1);
  const besoinActif = bascule >= 0 && bascule < besoins.length ? besoins[bascule] : null;

  // ── Réalisations : filtre ──
  const [filtre, setFiltre] = useState('');
  const projetsVus = projets.filter(p => !filtre || p.categorie.trim() === filtre);

  const aujourdhui = (() => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; })();
  const champsContact = [
    { id: 'nom', type: 'text' as const, label: 'Votre nom', requis: true },
    { id: 'email', type: 'email' as const, label: 'Courriel', requis: true },
    { id: 'telephone', type: 'tel' as const, label: 'Téléphone' },
    ...(c.sujets.length ? [{ id: 'sujet', type: 'select' as const, label: 'Type de projet', options: c.sujets }] : []),
    ...(c.batiments.length ? [{ id: 'batiment', type: 'select' as const, label: 'Type de bâtiment', options: c.batiments }] : []),
    ...(c.urgences.length ? [{ id: 'urgence', type: 'select' as const, label: 'Quand ?', options: c.urgences }] : []),
    { id: 'date', type: 'date' as const, label: 'Date souhaitée', min: aujourdhui },
    { id: 'message', type: 'textarea' as const, label: 'Décrivez votre projet', requis: true, largeurPleine: true },
  ];
  const composerContact = (form: Record<string, string>) => {
    const l: string[] = [];
    if (choix) l.push(`Demande : ${choix}`);
    if (form.sujet) l.push(`Type de projet : ${form.sujet}`);
    if (form.batiment) l.push(`Bâtiment : ${form.batiment}`);
    if (form.urgence) l.push(`Quand : ${form.urgence}`);
    if (form.date) l.push(`Date souhaitée : ${form.date}`);
    l.push('', form.message || '');
    return { sujet: `Demande de soumission — ${choix || form.sujet || 'Électricité'}`.slice(0, 190), message: l.join('\n').slice(0, 4900) };
  };

  // ── WhatsApp ──
  const wa = c.whatsapp.trim();
  const waChiffres = wa.replace(/\D/g, '');
  const lienWhatsapp = !wa ? '' : (/^[+\d\s().-]+$/.test(wa) && waChiffres.length >= 8 && waChiffres.length <= 15)
    ? `https://wa.me/${waChiffres}${c.messageWhatsapp ? `?text=${encodeURIComponent(c.messageWhatsapp)}` : ''}`
    : lienWeb(wa);

  const [faqOuverte, setFaqOuverte] = useState<number>(-1);
  const secPad = mobile ? '64px 16px' : '100px 40px';
  const classeRacine = ['el', fige ? 'el-fige' : '', avecRev ? 'el-avecrev' : ''].filter(Boolean).join(' ');
  const nombreAnime = c.fxCompteur && !fige;

  const bouton = (creux = false): React.CSSProperties => ({
    fontFamily: TITRE, fontWeight: 600, fontSize: px(mobile ? 14.5 : 15.5), cursor: 'pointer', padding: mobile ? '13px 22px' : '15px 28px', borderRadius: 99,
    border: creux ? `1.5px solid ${rgba(clair, 0.55)}` : `1.5px solid ${vert}`, background: creux ? 'transparent' : vert, color: creux ? clair : surVert,
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 10, textDecoration: 'none', lineHeight: 1.15,
  });
  const titreSection = (surtitre: string, t: string, intro: string) => (
    <div className="el-rev" style={{ marginBottom: mobile ? 32 : 52, maxWidth: 800, marginLeft: 'auto', marginRight: 'auto', textAlign: 'center' }}>
      <p style={{ margin: 0, fontSize: 13, fontWeight: 600, letterSpacing: 3, textTransform: 'uppercase', color: vert }}>{surtitre}</p>
      <h2 style={{ margin: '14px 0 0', fontFamily: TITRE, fontWeight: 600, fontSize: px(mobile ? 32 : 50), lineHeight: 1.1, letterSpacing: -1, color: clair, overflowWrap: 'anywhere' }}>{t}</h2>
      <span className="el-ligne" aria-hidden="true" />
      {intro && <p style={{ margin: '18px 0 0', fontSize: mobile ? 15.5 : 17.5, lineHeight: 1.7, color: doux }}>{intro}</p>}
    </div>
  );
  const etoiles = (n: number) => <span aria-label={`${n} étoiles sur 5`} style={{ color: vert, letterSpacing: 3, fontSize: 18 }}>{'★'.repeat(n)}<span style={{ opacity: 0.25 }}>{'★'.repeat(5 - n)}</span></span>;
  const puce = (actifP: boolean): React.CSSProperties => ({
    fontFamily: TITRE, fontWeight: 600, fontSize: 14, padding: '9px 18px', cursor: 'pointer', borderRadius: 99, border: `1.5px solid ${actifP ? vert : rgba(clair, 0.3)}`,
    background: actifP ? vert : 'transparent', color: actifP ? surVert : clair,
  });
  const etiquette: React.CSSProperties = { display: 'inline-block', fontSize: 12, fontWeight: 600, letterSpacing: 0.5, color: vert, background: rgba(vert, 0.12), border: `1px solid ${rgba(vert, 0.35)}`, borderRadius: 99, padding: '4px 12px' };
  const coin = (taille: number): React.CSSProperties => ({ clipPath: `polygon(0 0, calc(100% - ${taille}px) 0, 100% ${taille}px, 100% 100%, 0 100%)`, WebkitClipPath: `polygon(0 0, calc(100% - ${taille}px) 0, 100% ${taille}px, 100% 100%, 0 100%)` });

  const logo = (
    <span aria-hidden="true" style={{ width: mobile ? 36 : 42, height: mobile ? 36 : 42, borderRadius: '50%', border: `1.5px solid ${rgba(clair, 0.6)}`, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, background: rgba(vert, 0.1) }}>
      <svg viewBox="0 0 24 24" width={mobile ? 18 : 22} height={mobile ? 18 : 22}><path d={ECLAIR} fill={vert} /></svg>
    </span>
  );
  const lienNav = ([id, nom]: [string, string]) => (
    <button key={id} type="button" onClick={() => aller(id)} aria-current={actif === id ? 'true' : undefined} className="el-nav"
      style={{ position: 'relative', background: 'none', border: 'none', cursor: 'pointer', color: actif === id ? '#ffffff' : doux, fontFamily: TITRE, fontWeight: 500, fontSize: 14.5, padding: '8px 4px', whiteSpace: 'nowrap' }}>
      {actif === id && <span aria-hidden="true" style={{ position: 'absolute', left: -9, top: '50%', width: 30, height: 30, marginTop: -15, borderRadius: '50%', background: `radial-gradient(circle, ${rgba(vert, 0.95)} 0%, ${rgba(vert, 0.45)} 45%, transparent 72%)`, pointerEvents: 'none' }} />}
      <span style={{ position: 'relative', textShadow: actif === id ? `0 0 6px ${fond}` : 'none' }}>{nom}</span>
    </button>
  );

  const glowFond = `radial-gradient(60% 75% at 100% 0%, ${rgba(vert, 0.5)} 0%, ${rgba(vertFonce, 0.35)} 38%, transparent 72%), radial-gradient(55% 55% at 0% 100%, ${rgba(vert, 0.62)} 0%, ${rgba(vertFonce, 0.3)} 40%, transparent 72%)`;
  const taillePetit = px(Math.round(Math.max(30, Math.min(64, Math.min(largeur, 1300) * (mobile ? 0.085 : 0.044)))));

  return (
    <div ref={racine} className={classeRacine}
      style={{ position: 'relative', fontFamily: TITRE, color: clair, background: fond, overflowX: 'clip', overflowWrap: 'break-word', minHeight: isPreview ? 700 : '100vh' } as React.CSSProperties}>
      <link rel="stylesheet" href={`https://fonts.googleapis.com/css2?family=${police.lien}&display=swap`} />
      <style>{`
        .el *, .el *::before, .el *::after { box-sizing: border-box; }
        .el a { color: inherit; }
        .el button:focus-visible, .el a:focus-visible, .el input:focus-visible, .el [role="button"]:focus-visible { outline: 2px solid ${vert}; outline-offset: 3px; }
        .el.el-avecrev .el-rev { opacity: 0; transform: translateY(26px); }
        .el.el-avecrev .el-rev.el-vu { opacity: 1; transform: none; transition: opacity .8s ease var(--d, 0s), transform .9s cubic-bezier(.2,.8,.2,1) var(--d, 0s); }
        .el .el-bouton { transition: transform .2s, box-shadow .2s, background .2s; }
        .el .el-bouton:hover { transform: translateY(-2px); box-shadow: 0 10px 30px ${rgba(vert, 0.35)}; }
        .el .el-bouton:active { transform: translateY(1px); }
        .el .el-fleche { display: inline-block; transition: transform .25s; }
        .el .el-bouton:hover .el-fleche { transform: translateX(5px); }
        .el .el-lien:hover { color: ${vert}; }
        .el .el-nav:hover { color: #ffffff; }
        .el .el-photo { transform: perspective(1000px) rotateX(calc(var(--rx, 0) * 1deg)) rotateY(calc(var(--ry, 0) * 1deg)); transition: transform .35s ease-out; }
        .el .el-glow { background: radial-gradient(420px circle at var(--gx, 62%) var(--gy, 38%), ${rgba(vert, 0.2)}, transparent 70%); }
        .el .el-carte { position: relative; transition: transform .3s, border-color .3s; }
        .el .el-carte::before { content: ''; position: absolute; inset: 0; border-radius: inherit; background: radial-gradient(260px circle at var(--mx, 50%) var(--my, 0%), ${rgba(vert, 0.17)}, transparent 70%); opacity: 0; transition: opacity .3s; pointer-events: none; z-index: 1; }
        .el .el-carte:hover { transform: translateY(-4px); border-color: ${rgba(vert, 0.55)} !important; }
        .el .el-carte:hover::before { opacity: 1; }
        .el .el-carte .el-zoom { transition: transform .7s cubic-bezier(.2,.8,.2,1); }
        .el .el-carte:hover .el-zoom { transform: scale(1.06); }
        .el .el-trace { stroke-dasharray: 1; stroke-dashoffset: 1; animation: el-trace 1.8s .6s cubic-bezier(.5,.1,.3,1) forwards; }
        @keyframes el-trace { to { stroke-dashoffset: 0; } }
        .el .el-tourne { animation: el-tourne 26s linear infinite; transform-origin: 60px 60px; }
        @keyframes el-tourne { to { transform: rotate(360deg); } }
        .el .el-scintille { animation: el-scintille 3.2s ease-in-out infinite; }
        @keyframes el-scintille { 0%, 100% { opacity: .25; transform: scale(.7) rotate(0deg); } 50% { opacity: 1; transform: scale(1.1) rotate(45deg); } }
        .el .el-ligne { display: block; position: relative; width: 120px; height: 3px; margin: 20px auto 0; border-radius: 2px; background: ${rgba(vert, 0.22)}; overflow: hidden; }
        .el .el-ligne::after { content: ''; position: absolute; top: 0; left: 0; width: 38px; height: 100%; background: ${vert}; box-shadow: 0 0 12px ${vert}; border-radius: 2px; animation: el-courant 2.4s ease-in-out infinite; }
        @keyframes el-courant { 0% { transform: translateX(-40px); } 100% { transform: translateX(124px); } }
        .el .el-pulse { animation: el-pulse 2.4s ease-in-out infinite; }
        @keyframes el-pulse { 0%, 100% { box-shadow: 0 0 0 0 ${rgba(vert, 0.55)}; } 50% { box-shadow: 0 0 0 9px ${rgba(vert, 0)}; } }
        .el .el-marq { display: flex; width: max-content; animation: el-defile 38s linear infinite; }
        @keyframes el-defile { to { transform: translateX(-50%); } }
        .el .el-entre { animation: el-entre .4s ease both; }
        @keyframes el-entre { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
        .el .el-flottant { animation: el-flotte 5s ease-in-out infinite; }
        @keyframes el-flotte { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-8px); } }
        .el .el-remplir { transform-origin: left center; transform: scaleX(0); }
        .el .el-vu .el-remplir { animation: el-remplir 1.1s .35s ease forwards; }
        @keyframes el-remplir { to { transform: scaleX(1); } }
        .el .el-disj { transition: background .25s, border-color .25s, transform .15s; }
        .el .el-disj:hover { border-color: ${rgba(vert, 0.6)} !important; }
        .el .el-disj:active { transform: scale(.985); }
        .el .el-levier { transition: transform .25s cubic-bezier(.3,1.5,.5,1), background .25s; }
        .el .el-faq-q { width: 100%; text-align: left; background: none; border: none; cursor: pointer; display: flex; justify-content: space-between; align-items: center; gap: 16px; padding: 20px 4px; font-family: ${TITRE}; font-weight: 500; color: ${clair}; font-size: ${px(mobile ? 16 : 18)}px; }
        .el .el-plus { transition: transform .25s; flex-shrink: 0; width: 30px; height: 30px; border: 1.5px solid ${vert}; border-radius: 50%; color: ${vert}; display: inline-flex; align-items: center; justify-content: center; font-weight: 600; font-size: 18px; line-height: 1; }
        .el input[type="range"].el-curseur { -webkit-appearance: none; appearance: none; width: 100%; height: 8px; border-radius: 5px; background: linear-gradient(90deg, ${vert} 0%, ${vert} var(--p, 50%), ${rgba(clair, 0.18)} var(--p, 50%), ${rgba(clair, 0.18)} 100%); outline: none; margin: 14px 0; cursor: pointer; }
        .el input[type="range"].el-curseur::-webkit-slider-thumb { -webkit-appearance: none; appearance: none; width: 28px; height: 28px; border-radius: 50%; background: ${clair}; border: 6px solid ${vert}; box-shadow: 0 0 16px ${rgba(vert, 0.7)}; cursor: grab; }
        .el input[type="range"].el-curseur::-moz-range-thumb { width: 16px; height: 16px; border-radius: 50%; background: ${clair}; border: 6px solid ${vert}; box-shadow: 0 0 16px ${rgba(vert, 0.7)}; cursor: grab; }
        .el .el-barre { transition: height .6s cubic-bezier(.3,1.2,.4,1); }
        .el.el-fige *, .el.el-fige *::before, .el.el-fige *::after { animation: none !important; }
        .el.el-fige .el-trace { stroke-dashoffset: 0 !important; }
        .el.el-fige .el-photo, .el.el-fige .el-barre, .el.el-fige .el-levier, .el.el-fige .el-carte { transition: none !important; }
        .el.el-fige .el-remplir { transform: scaleX(1) !important; }
        .el.el-fige .el-rev { opacity: 1 !important; transform: none !important; }
        .el.el-fige .el-marq { width: auto; flex-wrap: wrap; justify-content: center; }
        .el.el-fige .el-marq .el-copie { display: none; }
        @media (prefers-reduced-motion: reduce) {
          .el *, .el *::before, .el *::after { animation: none !important; transition: none !important; }
          .el .el-trace { stroke-dashoffset: 0 !important; }
          .el .el-remplir { transform: scaleX(1) !important; }
          .el .el-rev { opacity: 1 !important; transform: none !important; }
        }
      `}</style>

      {/* ── MENU (logo au centre, liens de chaque côté) ── */}
      <nav aria-label="Menu principal" style={{ position: isPreview ? 'sticky' : 'fixed', top: 0, left: 0, right: 0, zIndex: 60, background: rgba(fond, 0.84), backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)', borderBottom: `1px solid ${bordFin}` }}>
        {!navCompact ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) auto minmax(0, 1fr)', alignItems: 'center', gap: 36, maxWidth: 1400, margin: '0 auto', minHeight: 84, padding: '0 40px' }}>
            <div style={{ display: 'flex', gap: 32, justifyContent: 'flex-end', alignItems: 'center' }}>{navGauche.map(lienNav)}</div>
            <button type="button" onClick={() => { racine.current?.scrollIntoView({ behavior: fige ? 'auto' : 'smooth', block: 'start' }); }}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: clair, fontFamily: TITRE, padding: 0, display: 'flex', alignItems: 'center', gap: 12, textAlign: 'left' }}>
              {logo}
              <span style={{ fontWeight: 600, fontSize: px(20), letterSpacing: 0.5, whiteSpace: 'nowrap' }}>{c.nom}</span>
            </button>
            <div style={{ display: 'flex', gap: 32, justifyContent: 'flex-start', alignItems: 'center' }}>{navDroite.map(lienNav)}</div>
          </div>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14, maxWidth: 1400, margin: '0 auto', minHeight: mobile ? 62 : 72, padding: mobile ? '0 14px' : '0 32px' }}>
            <button type="button" onClick={() => { setMenuOuvert(false); racine.current?.scrollIntoView({ behavior: fige ? 'auto' : 'smooth', block: 'start' }); }}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: clair, fontFamily: TITRE, padding: 0, display: 'flex', alignItems: 'center', gap: 12, minWidth: 0, textAlign: 'left' }}>
              {logo}
              <span style={{ fontWeight: 600, fontSize: px(mobile ? 18 : 20), whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{c.nom}</span>
            </button>
            <button type="button" aria-label={menuOuvert ? 'Fermer le menu' : 'Ouvrir le menu'} aria-expanded={menuOuvert} onClick={() => setMenuOuvert(o => !o)}
              style={{ background: 'transparent', border: `1.5px solid ${rgba(clair, 0.45)}`, borderRadius: 12, width: 48, height: 42, cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 5, flexShrink: 0 }}>
              {[0, 1, 2].map(i => <span key={i} style={{ display: 'block', width: 20, height: 2, background: clair, borderRadius: 2 }} />)}
            </button>
          </div>
        )}
        {navCompact && menuOuvert && (
          <div style={{ background: fond, borderTop: `1px solid ${bordFin}`, padding: '8px 16px 18px', display: 'flex', flexDirection: 'column', maxHeight: '72vh', overflowY: 'auto' }}>
            {([['accueil', 'Accueil']] as [string, string][]).concat(menu).map(([id, nom]) => (
              <button key={id} type="button" onClick={() => aller(id)}
                style={{ textAlign: 'left', background: 'none', border: 'none', borderBottom: `1px solid ${bordFin}`, cursor: 'pointer', color: actif === id ? vert : clair, fontFamily: TITRE, fontWeight: 500, fontSize: 16, padding: '15px 4px' }}>{actif === id ? '● ' : ''}{nom}</button>
            ))}
            <button type="button" className="el-bouton" onClick={() => { setMenuOuvert(false); allerRdv(); }} style={{ ...bouton(), marginTop: 16 }}>{c.boutonPrincipal || 'Nous contacter'}</button>
          </div>
        )}
      </nav>
      {!isPreview && <div style={{ height: navCompact ? (mobile ? 62 : 72) : 84, background: fond }} />}

      {/* ── ACCUEIL ── */}
      <header ref={accueil} data-ancre="accueil" style={{ position: 'relative', overflow: 'hidden', background: fond, padding: mobile ? '36px 16px 40px' : '70px 40px 40px' } as React.CSSProperties}>
        <div aria-hidden="true" style={{ position: 'absolute', inset: 0, background: glowFond, pointerEvents: 'none' }} />
        {c.fxLueur && <div aria-hidden="true" className="el-glow" style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }} />}
        {/* petites étincelles */}
        {[{ t: mobile ? 14 : 80, l: mobile ? 14 : 70, s: 16, d: 0 }, { t: 140, l: 118, s: 10, d: 1.2 }].slice(0, mobile ? 1 : 2).map((e, i) => (
          <svg key={i} className="el-scintille" aria-hidden="true" viewBox="0 0 20 20" width={e.s} height={e.s} style={{ position: 'absolute', top: e.t, left: e.l, animationDelay: `${e.d}s` }}><path d="M10 0 L12.6 7.4 L20 10 L12.6 12.6 L10 20 L7.4 12.6 L0 10 L7.4 7.4 Z" fill={clair} /></svg>
        ))}
        <div style={{ position: 'relative', zIndex: 2, maxWidth: 1250, margin: '0 auto', display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'minmax(0, 1.05fr) minmax(0, 1fr)', gap: mobile ? 30 : 56, alignItems: 'center' }}>
          {/* photo au coin coupé */}
          <div style={{ order: mobile ? 2 : 0, minWidth: 0 }}>
            <div className="el-photo" style={{ position: 'relative', filter: `drop-shadow(0 26px 40px ${rgba('#000000', 0.55)})` }}>
              <div style={{ ...coin(mobile ? 44 : 70), position: 'relative', height: mobile ? 270 : 420, background: `linear-gradient(135deg, ${vertFonce}, ${carte2})`, overflow: 'hidden' }}>
                {c.photoAccueil
                  ? <img src={c.photoAccueil} alt="" loading="eager" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                  : <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }} aria-hidden="true"><svg viewBox="0 0 24 24" width="110" height="110"><path d={ECLAIR} fill={vert} /></svg></div>}
                <div aria-hidden="true" style={{ position: 'absolute', inset: 0, background: `linear-gradient(180deg, transparent 60%, ${rgba(fond, 0.5)})` }} />
              </div>
            </div>
          </div>

          <div style={{ minWidth: 0 }}>
            <p style={{ margin: 0, fontSize: mobile ? 12.5 : 14, fontWeight: 600, letterSpacing: 3, textTransform: 'uppercase', color: vert }}>{c.surtitre}</p>
            <h1 style={{ margin: '16px 0 0', fontFamily: TITRE, fontWeight: 600, lineHeight: 1.12, letterSpacing: -1.5, color: '#ffffff', overflowWrap: 'anywhere' }}>
              <span style={{ display: 'block', fontSize: taillePetit }}>{c.titre}</span>
              {c.motCercle && (
                <span style={{ display: 'inline-block', position: 'relative', marginTop: mobile ? 10 : 14, padding: '0 .3em', fontSize: taillePetit }}>
                  {c.motCercle}
                  <svg aria-hidden="true" viewBox="0 0 320 110" preserveAspectRatio="none" style={{ position: 'absolute', left: '-4%', top: '-14%', width: '108%', height: '130%', overflow: 'visible', pointerEvents: 'none' }}>
                    <path className="el-trace" pathLength={1} d="M 298 30 C 270 2, 170 -6, 120 4 C 50 14, 6 36, 12 62 C 18 92, 110 108, 200 102 C 280 96, 318 74, 308 42 C 302 22, 268 10, 232 8" fill="none" stroke={clair} strokeWidth={2.6} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
                  </svg>
                </span>
              )}
            </h1>
            {c.intro && <p style={{ margin: '26px 0 0', maxWidth: 520, fontSize: mobile ? 14.5 : 15.5, lineHeight: 1.75, color: doux }}>{c.intro}</p>}
            <div style={{ marginTop: 30, display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'center' }}>
              {c.boutonPrincipal && <button type="button" className="el-bouton" style={bouton()} onClick={allerRdv}>{c.boutonPrincipal}<span className="el-fleche" aria-hidden="true">→</span></button>}
              {c.boutonSecondaire && <button type="button" className="el-bouton" style={bouton(true)} onClick={() => aller(voir.services ? 'services' : voir.contact ? 'contact' : 'accueil')}>{c.boutonSecondaire}</button>}
            </div>
            {c.fxBoutonCalme && (
              <div style={{ marginTop: 26, display: 'flex', alignItems: 'center', gap: 12 }}>
                <button type="button" onClick={changerCalme} role="switch" aria-checked={!calme} aria-label="Effets visuels"
                  style={{ position: 'relative', width: 52, height: 28, borderRadius: 8, border: `1.5px solid ${rgba(clair, 0.5)}`, background: calme ? 'transparent' : rgba(vert, 0.25), cursor: 'pointer', padding: 0, flexShrink: 0 }}>
                  <span aria-hidden="true" style={{ position: 'absolute', top: 3, left: calme ? 3 : 27, width: 20, height: 20, borderRadius: 5, background: calme ? tresDoux : vert, boxShadow: calme ? 'none' : `0 0 10px ${vert}`, transition: 'left .2s' }} />
                </button>
                <span style={{ fontSize: 13, color: tresDoux }}>Effets {calme ? 'calmes' : 'actifs'}</span>
              </div>
            )}
          </div>
        </div>

        {/* bas de l'accueil : adresse, étoile, liens */}
        <div style={{ position: 'relative', zIndex: 2, maxWidth: 1250, margin: mobile ? '36px auto 0' : '64px auto 0', display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'minmax(0, 1fr) 140px minmax(0, 1fr)', gap: mobile ? 14 : 24, alignItems: 'end', minHeight: mobile ? 0 : 74 }}>
          <div style={{ minWidth: 0 }}>
            {(adresse || zone) && <p style={{ margin: 0, fontWeight: 600, fontSize: px(mobile ? 15 : 17), lineHeight: 1.5 }}>{adresse || zone}</p>}
          </div>
          <div aria-hidden="true" style={{ display: mobile ? 'none' : 'block', height: 74, overflow: 'hidden', position: 'relative' }}>
            <svg viewBox="0 0 120 120" width="120" height="120" style={{ position: 'absolute', left: 10, top: 18 }}>
              <g className="el-tourne"><polygon points={POINTS_ETOILE} fill="none" stroke={clair} strokeWidth="1.6" strokeLinejoin="round" /></g>
            </svg>
          </div>
          <div style={{ display: 'flex', gap: mobile ? 18 : 30, flexWrap: 'wrap', justifyContent: mobile ? 'flex-start' : 'flex-end', alignItems: 'center' }}>
            {liens.slice(0, 4).map((l, i) => <a key={i} href={l.url} target="_blank" rel="noopener noreferrer" className="el-lien" style={{ textDecoration: 'none', fontSize: 12.5, fontWeight: 600, letterSpacing: 1.5, textTransform: 'uppercase', color: clair }}>{l.nom}</a>)}
            {liens.length === 0 && c.telephone.trim() && <a href={lienTel(c.telephone)} className="el-lien" style={{ textDecoration: 'none', fontSize: 14, fontWeight: 600, color: clair }}>{c.telephone}</a>}
          </div>
        </div>
      </header>

      {/* ── BANDEAU DÉFILANT ── */}
      {c.fxBandeau && bandeau.length > 0 && (
        <div aria-hidden="true" style={{ background: rgba(vertFonce, 0.55), overflow: 'hidden', borderTop: `1px solid ${rgba(vert, 0.3)}`, borderBottom: `1px solid ${rgba(vert, 0.3)}` }}>
          <div className="el-marq" style={{ padding: '15px 0', color: clair, fontWeight: 500, fontSize: px(mobile ? 14 : 16), letterSpacing: 1.5, textTransform: 'uppercase' }}>
            {[0, 1].map(copie => (
              <div key={copie} className={copie ? 'el-copie' : undefined} style={{ display: 'flex', flexShrink: 0 }}>
                {bandeau.concat(bandeau).map((t, i) => <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: 24, paddingRight: 24, whiteSpace: 'nowrap' }}>{t}<svg viewBox="0 0 24 24" width="14" height="14"><path d={ECLAIR} fill={vert} /></svg></span>)}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── CHIFFRES ── */}
      {chiffres.length > 0 && (
        <div style={{ background: fond, padding: mobile ? '54px 16px 6px' : '86px 40px 10px' }}>
          <div style={{ maxWidth: 1200, margin: '0 auto', display: 'grid', gridTemplateColumns: mobile ? 'repeat(2, minmax(0, 1fr))' : `repeat(${chiffres.length}, minmax(0, 1fr))`, gap: mobile ? 14 : 22 }}>
            {chiffres.map((x, i) => (
              <div key={i} className="el-rev" style={{ minWidth: 0, textAlign: 'center', padding: mobile ? '22px 10px' : '30px 14px', background: carte, border: `1px solid ${bordFin}`, borderRadius: 16 }}>
                <p style={{ margin: 0, fontWeight: 600, fontSize: px(mobile ? 34 : 52), lineHeight: 1.05, color: vert, letterSpacing: -1, fontVariantNumeric: 'tabular-nums' }}><Compte valeur={x.valeur} actif={nombreAnime} /></p>
                <p style={{ margin: '10px 0 0', fontSize: mobile ? 13.5 : 15.5, color: doux }}>{x.nom}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── SERVICES ── */}
      {voir.services && (
        <section data-ancre="services" style={{ background: fond, padding: secPad }}>
          <div style={{ maxWidth: 1250, margin: '0 auto' }}>
            {titreSection('Services', c.titreServices, c.texteServices)}
            <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'repeat(auto-fit, minmax(310px, 1fr))', gap: mobile ? 22 : 28 }}>
              {services.map((s, i) => (
                <div key={i} className="el-rev" style={{ minWidth: 0, display: 'flex' }}>
                  <div className="el-carte" onPointerMove={suivre} style={{ width: '100%', display: 'flex', flexDirection: 'column', background: carte, border: `1px solid ${bordFin}`, borderRadius: 18, overflow: 'hidden' }}>
                    <div style={{ ...coin(34), position: 'relative', height: 190, background: `linear-gradient(135deg, ${vertFonce}, ${carte2})`, overflow: 'hidden' }}>
                      {s.photo && <div className="el-zoom" style={{ position: 'absolute', inset: 0, backgroundImage: urlCss(s.photo), backgroundSize: 'cover', backgroundPosition: 'center' }} />}
                      <div aria-hidden="true" style={{ position: 'absolute', inset: 0, background: `linear-gradient(180deg, transparent 50%, ${rgba(carte, 0.9)})` }} />
                      {s.emoji && <span aria-hidden="true" style={{ position: 'absolute', left: 16, bottom: 14, width: 46, height: 46, borderRadius: 14, background: rgba(fond, 0.78), border: `1px solid ${rgba(vert, 0.5)}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 23, backdropFilter: 'blur(4px)' }}>{s.emoji}</span>}
                    </div>
                    <div style={{ padding: mobile ? '18px 18px 22px' : '22px 24px 26px', display: 'flex', flexDirection: 'column', flex: 1, position: 'relative', zIndex: 2 }}>
                      <h3 style={{ margin: 0, fontWeight: 600, fontSize: px(21), lineHeight: 1.2, letterSpacing: -0.3 }}>{s.titre}</h3>
                      {s.texte && <p style={{ margin: '10px 0 0', fontSize: 15, lineHeight: 1.65, color: doux, flex: 1 }}>{s.texte}</p>}
                      <div style={{ marginTop: 18, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
                        {s.etiquette ? <span style={etiquette}>{s.etiquette}</span> : <span />}
                        {voir.contact && <button type="button" className="el-lien" onClick={() => choisir(s.titre)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: vert, fontFamily: TITRE, fontWeight: 600, fontSize: 14, padding: 0 }}>{c.boutonService} →</button>}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── CALCULATEUR D'ÉCONOMIES ── */}
      {voir.economies && (
        <section data-ancre="economies" style={{ background: fondAlt, padding: secPad, position: 'relative', overflow: 'hidden' }}>
          <div aria-hidden="true" style={{ position: 'absolute', inset: 0, background: `radial-gradient(50% 60% at 0% 100%, ${rgba(vert, 0.22)}, transparent 70%), radial-gradient(45% 50% at 100% 0%, ${rgba(vert, 0.16)}, transparent 70%)`, pointerEvents: 'none' }} />
          <div style={{ maxWidth: 1150, margin: '0 auto', position: 'relative', zIndex: 1 }}>
            {titreSection('Calculateur', c.titreEconomies, c.texteEconomies)}
            <div className="el-rev" style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'minmax(0, 1fr) minmax(0, 1fr)', background: carte, border: `1px solid ${bordFin}`, borderRadius: 22, overflow: 'hidden' }}>
              <div style={{ padding: mobile ? '26px 20px' : '40px 38px', minWidth: 0 }}>
                <label htmlFor="el-facture" style={{ display: 'block', fontSize: 15, fontWeight: 500, color: doux }}>{c.libelleFacture}</label>
                <p style={{ margin: '10px 0 0', fontWeight: 600, fontSize: px(mobile ? 44 : 60), lineHeight: 1, letterSpacing: -2, color: '#ffffff', fontVariantNumeric: 'tabular-nums' }}>{argent(facture, c.devise)}</p>
                <input id="el-facture" className="el-curseur" type="range" min={c.factureMin} max={c.factureMax} step={10} value={facture}
                  onChange={e => setFactureEtat(Number(e.target.value))} aria-valuetext={argent(facture, c.devise)} style={{ ['--p' as any]: `${posFacture}%` }} />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: tresDoux }}><span>{argent(c.factureMin, c.devise)}</span><span>{argent(c.factureMax, c.devise)}</span></div>
                {c.noteEconomies && <p style={{ margin: '26px 0 0', fontSize: 13.5, lineHeight: 1.65, color: tresDoux }}>{c.noteEconomies}</p>}
              </div>
              <div style={{ padding: mobile ? '26px 20px 30px' : '40px 38px', minWidth: 0, background: `linear-gradient(160deg, ${rgba(vertFonce, 0.75)}, ${rgba(vertFonce, 0.25)})`, borderLeft: mobile ? 'none' : `1px solid ${bordFin}`, borderTop: mobile ? `1px solid ${bordFin}` : 'none' }}>
                <div aria-hidden="true" style={{ display: 'flex', gap: 22, alignItems: 'flex-end', height: 140 }}>
                  {[{ nom: 'Aujourd’hui', h: 100, couleur: rgba(clair, 0.28) }, { nom: 'Avec votre projet', h: 100 - c.pourcentage, couleur: vert }].map((b, i) => (
                    <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', height: '100%', minWidth: 0 }}>
                      <div className="el-barre" style={{ height: `${b.h}%`, background: b.couleur, borderRadius: '10px 10px 0 0', boxShadow: i === 1 ? `0 0 26px ${rgba(vert, 0.5)}` : 'none' }} />
                    </div>
                  ))}
                </div>
                <div aria-hidden="true" style={{ display: 'flex', gap: 22, fontSize: 12.5, color: doux, marginTop: 8, borderTop: `1px solid ${rgba(clair, 0.3)}`, paddingTop: 8 }}><span style={{ flex: 1 }}>Aujourd’hui</span><span style={{ flex: 1 }}>Avec votre projet</span></div>
                <div style={{ marginTop: 24, display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 10 }} aria-live="polite">
                  {[{ nom: 'par mois', v: parMois }, { nom: 'par an', v: parAn }, { nom: `sur ${c.annees} an${c.annees > 1 ? 's' : ''}`, v: surAnnees }].map((t, i) => (
                    <div key={i} style={{ minWidth: 0, background: rgba(fond, 0.5), border: `1px solid ${rgba(vert, 0.3)}`, borderRadius: 12, padding: mobile ? '12px 8px' : '14px 12px', textAlign: 'center' }}>
                      <p style={{ margin: 0, fontWeight: 600, fontSize: px(mobile ? 15 : 19), color: vert, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}><Montant valeur={t.v} devise={c.devise} anime={animerMontant} /></p>
                      <p style={{ margin: '4px 0 0', fontSize: 12, color: doux }}>économisés {t.nom}</p>
                    </div>
                  ))}
                </div>
                {voir.contact && c.boutonEconomies && (
                  <button type="button" className="el-bouton" style={{ ...bouton(), marginTop: 24, width: '100%' }}
                    onClick={() => choisir(`Estimation du site : facture de ${argent(facture, c.devise)} par mois, économie d’environ ${argent(parAn, c.devise)} par an (${c.pourcentage} %)`)}>{c.boutonEconomies}<span className="el-fleche" aria-hidden="true">→</span></button>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ── PANNEAU DE DISJONCTEURS ── */}
      {voir.panneau && (
        <section data-ancre="panneau" style={{ background: fond, padding: secPad }}>
          <div style={{ maxWidth: 1150, margin: '0 auto' }}>
            {titreSection('Votre besoin', c.titrePanneau, c.textePanneau)}
            <div className="el-rev" style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'minmax(0, 1.15fr) minmax(0, 0.85fr)', gap: mobile ? 22 : 30, alignItems: 'stretch' }}>
              <div style={{ minWidth: 0, background: `linear-gradient(180deg, ${carte2}, ${carte})`, border: `1px solid ${bordFin}`, borderRadius: 20, padding: mobile ? 14 : 24 }}>
                <div style={{ border: `2px solid ${rgba(clair, 0.22)}`, borderRadius: 14, background: melange(fond, '#000000', 0.35), padding: mobile ? 12 : 18 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 14, fontSize: 12, fontWeight: 600, letterSpacing: 2, textTransform: 'uppercase', color: tresDoux }}>
                    <span>Panneau principal</span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}><span className={besoinActif ? 'el-pulse' : undefined} style={{ width: 9, height: 9, borderRadius: '50%', background: besoinActif ? vert : rgba(clair, 0.25) }} />{besoinActif ? 'Sous tension' : 'Hors tension'}</span>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'repeat(2, minmax(0, 1fr))', gap: 10 }}>
                    {besoins.map((b, i) => {
                      const on = bascule === i;
                      return (
                        <button key={i} type="button" className="el-disj" aria-pressed={on} onClick={() => setBascule(on ? -1 : i)}
                          style={{ display: 'flex', alignItems: 'center', gap: 12, textAlign: 'left', cursor: 'pointer', padding: '10px 12px', borderRadius: 12, border: `1.5px solid ${on ? vert : rgba(clair, 0.18)}`, background: on ? rgba(vert, 0.12) : rgba(clair, 0.03), color: clair, fontFamily: TITRE, minWidth: 0 }}>
                          <span aria-hidden="true" style={{ position: 'relative', width: 26, height: 46, borderRadius: 7, background: melange(fond, '#000000', 0.5), border: `1.5px solid ${rgba(clair, 0.3)}`, flexShrink: 0 }}>
                            <span className="el-levier" style={{ position: 'absolute', left: 2, right: 2, top: 2, height: 20, borderRadius: 5, background: on ? vert : melange(carte2, clair, 0.25), boxShadow: on ? `0 0 12px ${vert}` : 'none', transform: on ? 'translateY(0)' : 'translateY(20px)' }} />
                          </span>
                          <span style={{ fontWeight: 500, fontSize: 14.5, lineHeight: 1.3, minWidth: 0, overflowWrap: 'anywhere' }}>{b.emoji ? `${b.emoji} ` : ''}{b.titre}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
              <div aria-live="polite" style={{ minWidth: 0, background: carte, border: `1px solid ${besoinActif ? rgba(vert, 0.5) : bordFin}`, borderRadius: 20, padding: mobile ? '24px 20px' : '34px 30px', display: 'flex', flexDirection: 'column', justifyContent: 'center', transition: 'border-color .3s' }}>
                {besoinActif ? (
                  <div key={bascule} className={fige ? undefined : 'el-entre'}>
                    {besoinActif.emoji && <div aria-hidden="true" style={{ width: 62, height: 62, borderRadius: 18, background: rgba(vert, 0.14), border: `1px solid ${rgba(vert, 0.45)}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30 }}>{besoinActif.emoji}</div>}
                    <h3 style={{ margin: '18px 0 0', fontWeight: 600, fontSize: px(mobile ? 22 : 26), lineHeight: 1.2, letterSpacing: -0.4 }}>{besoinActif.titre}</h3>
                    {besoinActif.conseil && <p style={{ margin: '14px 0 0', fontSize: 15.5, lineHeight: 1.7, color: doux }}>{besoinActif.conseil}</p>}
                    {besoinActif.service && <p style={{ margin: '18px 0 0' }}><span style={etiquette}>{besoinActif.service}</span></p>}
                    {voir.contact && <button type="button" className="el-bouton" style={{ ...bouton(), marginTop: 22 }} onClick={() => choisir(besoinActif.service || besoinActif.titre)}>{c.boutonBesoin}<span className="el-fleche" aria-hidden="true">→</span></button>}
                  </div>
                ) : (
                  <div style={{ textAlign: 'center', color: tresDoux }}>
                    <div className={fige ? undefined : 'el-flottant'} aria-hidden="true" style={{ display: 'inline-flex', width: 68, height: 68, borderRadius: '50%', border: `1.5px dashed ${rgba(vert, 0.55)}`, alignItems: 'center', justifyContent: 'center' }}><svg viewBox="0 0 24 24" width="30" height="30"><path d={ECLAIR} fill={vert} /></svg></div>
                    <p style={{ margin: '18px 0 0', fontSize: 16, lineHeight: 1.6 }}>Basculez un disjoncteur pour recevoir un conseil adapté à votre situation.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ── RÉALISATIONS ── */}
      {voir.projets && (
        <section data-ancre="projets" style={{ background: fondAlt, padding: secPad }}>
          <div style={{ maxWidth: 1250, margin: '0 auto' }}>
            {titreSection('Réalisations', c.titreProjets, c.texteProjets)}
            {categories.length > 1 && (
              <div className="el-rev" style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center', marginBottom: mobile ? 26 : 36 }} role="group" aria-label="Filtrer les réalisations">
                <button type="button" aria-pressed={filtre === ''} onClick={() => setFiltre('')} style={puce(filtre === '')}>Tout</button>
                {categories.map(k => <button key={k} type="button" aria-pressed={filtre === k} onClick={() => setFiltre(k)} style={puce(filtre === k)}>{k}</button>)}
              </div>
            )}
            <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'repeat(auto-fit, minmax(340px, 1fr))', gap: mobile ? 22 : 28 }}>
              {projetsVus.map((p, i) => (
                <div key={`${filtre}-${i}`} className={fige ? undefined : 'el-entre'} style={{ minWidth: 0, display: 'flex' }}>
                  <div className="el-carte" onPointerMove={suivre} style={{ width: '100%', display: 'flex', flexDirection: 'column', background: carte, border: `1px solid ${bordFin}`, borderRadius: 18, overflow: 'hidden' }}>
                    {p.photo && p.photoAvant
                      ? <AvantApres avant={p.photoAvant} apres={p.photo} vert={vert} fond={fond} clair={clair} hauteur={mobile ? 230 : 260} />
                      : (
                        <div style={{ position: 'relative', height: mobile ? 230 : 260, background: `linear-gradient(135deg, ${vertFonce}, ${carte2})`, overflow: 'hidden' }}>
                          {p.photo && <div className="el-zoom" style={{ position: 'absolute', inset: 0, backgroundImage: urlCss(p.photo), backgroundSize: 'cover', backgroundPosition: 'center' }} />}
                        </div>
                      )}
                    <div style={{ padding: mobile ? '18px 18px 22px' : '20px 24px 26px', position: 'relative', zIndex: 2, flex: 1 }}>
                      <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                        {p.categorie && <span style={etiquette}>{p.categorie}</span>}
                        {p.lieu && <span style={{ fontSize: 13.5, color: tresDoux }}>📍 {p.lieu}</span>}
                      </div>
                      <h3 style={{ margin: '12px 0 0', fontWeight: 600, fontSize: px(20), lineHeight: 1.25, letterSpacing: -0.3 }}>{p.titre}</h3>
                      {p.texte && <p style={{ margin: '8px 0 0', fontSize: 15, lineHeight: 1.65, color: doux }}>{p.texte}</p>}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── ÉTAPES (circuit) ── */}
      {voir.etapes && (
        <section data-ancre="etapes" style={{ background: fond, padding: secPad }}>
          <div style={{ maxWidth: 1200, margin: '0 auto' }}>
            {titreSection('Étapes', c.titreEtapes, c.texteEtapes)}
            <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : `repeat(${etapes.length}, minmax(0, 1fr))`, gap: mobile ? 0 : 20 }}>
              {etapes.map((e, i) => (
                <div key={i} className="el-rev" style={{ position: 'relative', minWidth: 0, display: mobile ? 'flex' : 'block', gap: 16, paddingBottom: mobile ? 28 : 0, textAlign: mobile ? 'left' : 'center' }}>
                  {i < etapes.length - 1 && (mobile
                    ? <span aria-hidden="true" style={{ position: 'absolute', left: 27, top: 56, bottom: 0, width: 2, background: rgba(vert, 0.4) }} />
                    : <span aria-hidden="true" style={{ position: 'absolute', top: 27, left: 'calc(50% + 34px)', right: 'calc(-50% + 34px)', height: 2, background: rgba(clair, 0.14) }}><span className="el-remplir" style={{ display: 'block', height: '100%', background: vert, boxShadow: `0 0 10px ${vert}` }} /></span>)}
                  <span aria-hidden="true" style={{ position: 'relative', zIndex: 1, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 56, height: 56, borderRadius: '50%', background: carte, border: `2px solid ${vert}`, color: vert, fontWeight: 600, fontSize: 20, boxShadow: `0 0 20px ${rgba(vert, 0.35)}`, flexShrink: 0 }}>{i + 1}</span>
                  <div style={{ minWidth: 0, marginTop: mobile ? 4 : 18, padding: mobile ? 0 : '0 8px' }}>
                    <h3 style={{ margin: 0, fontWeight: 600, fontSize: px(19), lineHeight: 1.25 }}>{e.titre}</h3>
                    {e.texte && <p style={{ margin: '8px 0 0', fontSize: 15, lineHeight: 1.65, color: doux }}>{e.texte}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── ÉQUIPE ── */}
      {voir.equipe && (
        <section data-ancre="equipe" style={{ background: fondAlt, padding: secPad }}>
          <div style={{ maxWidth: 1100, margin: '0 auto' }}>
            {titreSection('Équipe', c.titreEquipe, c.texteEquipe)}
            <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'repeat(auto-fit, minmax(260px, 1fr))', gap: mobile ? 20 : 26 }}>
              {equipe.map((g, i) => (
                <div key={i} className="el-rev el-carte" onPointerMove={suivre} style={{ minWidth: 0, background: carte, border: `1px solid ${bordFin}`, borderRadius: 18, padding: mobile ? '24px 18px' : '30px 24px', textAlign: 'center' }}>
                  <div style={{ position: 'relative', zIndex: 2 }}>
                    <div style={{ width: 96, height: 96, borderRadius: '50%', margin: '0 auto', border: `2px solid ${vert}`, boxShadow: `0 0 22px ${rgba(vert, 0.35)}`, overflow: 'hidden', background: `linear-gradient(135deg, ${vertFonce}, ${carte2})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600, fontSize: 38, color: vert }}>
                      {g.photo ? <img src={g.photo} alt={g.nom} loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} /> : <span aria-hidden="true">{g.nom.trim().charAt(0).toUpperCase()}</span>}
                    </div>
                    <h3 style={{ margin: '16px 0 0', fontWeight: 600, fontSize: px(19) }}>{g.nom}</h3>
                    {g.role && <p style={{ margin: '4px 0 0', fontSize: 14, fontWeight: 600, color: vert }}>{g.role}</p>}
                    {g.texte && <p style={{ margin: '10px 0 0', fontSize: 15, lineHeight: 1.6, color: doux }}>{g.texte}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── AVIS ── */}
      {voir.avis && (
        <section data-ancre="avis" style={{ background: fond, padding: secPad }}>
          <div style={{ maxWidth: 1200, margin: '0 auto' }}>
            {titreSection('Témoignages', c.titreAvis, c.texteAvis)}
            <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'repeat(auto-fit, minmax(300px, 1fr))', gap: mobile ? 20 : 26 }}>
              {avis.map((a, i) => (
                <figure key={i} className="el-rev el-carte" onPointerMove={suivre} style={{ margin: 0, minWidth: 0, background: carte, border: `1px solid ${bordFin}`, borderRadius: 18, padding: mobile ? '24px 20px' : '30px 28px' }}>
                  <div style={{ position: 'relative', zIndex: 2 }}>
                    {etoiles(a.note)}
                    <blockquote style={{ margin: '14px 0 0', fontSize: 16.5, lineHeight: 1.7, color: clair }}>« {a.citation} »</blockquote>
                    <figcaption style={{ marginTop: 18, fontSize: 14.5, color: doux }}><strong style={{ color: clair, fontWeight: 600 }}>{a.nom}</strong>{a.detail ? ` — ${a.detail}` : ''}</figcaption>
                  </div>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── FAQ ── */}
      {voir.faq && (
        <section data-ancre="faq" style={{ background: fondAlt, padding: secPad }}>
          <div style={{ maxWidth: 860, margin: '0 auto' }}>
            {titreSection('FAQ', c.titreFaq, c.texteFaq)}
            <div className="el-rev" style={{ borderTop: `1px solid ${bordFin}` }}>
              {faq.map((f, i) => {
                const ouverte = faqOuverte === i;
                return (
                  <div key={i} style={{ borderBottom: `1px solid ${bordFin}` }}>
                    <button type="button" className="el-faq-q" aria-expanded={ouverte} aria-controls={`el-faq-${i}`} onClick={() => setFaqOuverte(ouverte ? -1 : i)}>
                      <span>{f.question}</span><span className="el-plus" aria-hidden="true" style={{ transform: ouverte ? 'rotate(45deg)' : 'none' }}>+</span>
                    </button>
                    {ouverte && f.reponse && <p id={`el-faq-${i}`} className={fige ? undefined : 'el-entre'} style={{ margin: 0, padding: '0 4px 22px', fontSize: 16, lineHeight: 1.7, color: doux }}>{f.reponse}</p>}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ── CONTACT ET HORAIRES ── */}
      {voir.contact && (
        <section data-ancre="contact" style={{ background: fond, padding: secPad, position: 'relative', overflow: 'hidden' }}>
          <div aria-hidden="true" style={{ position: 'absolute', inset: 0, background: glowFond, opacity: 0.8, pointerEvents: 'none' }} />
          <div style={{ maxWidth: 1200, margin: '0 auto', position: 'relative', zIndex: 1 }}>
            {titreSection('Contact', c.titreContact, c.texteContact)}
            {choix && (
              <div className="el-rev" style={{ border: `1px solid ${rgba(vert, 0.5)}`, borderRadius: 14, background: rgba(vert, 0.1), padding: '12px 16px', marginBottom: 24, display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                <strong style={{ fontSize: 14, color: vert }}>Votre demande :</strong>
                <span style={{ background: carte2, border: `1px solid ${bordFin}`, padding: '4px 6px 4px 14px', fontSize: 14.5, display: 'inline-flex', alignItems: 'center', gap: 6, borderRadius: 99, minWidth: 0, overflowWrap: 'anywhere' }}>{choix}
                  <button type="button" onClick={() => setChoix('')} aria-label="Retirer la demande" style={{ background: 'none', border: 'none', cursor: 'pointer', color: clair, fontSize: 16, lineHeight: 1, padding: '0 6px' }}>✕</button>
                </span>
              </div>
            )}
            <div style={{ display: 'grid', gridTemplateColumns: mobile || (horaires.length === 0 && !adresse && !c.telephone && !zone) ? 'minmax(0, 1fr)' : 'minmax(0, 1.2fr) minmax(0, 0.8fr)', gap: mobile ? 24 : 32, alignItems: 'start' }}>
              <div className="el-rev" style={{ background: carte, border: `1px solid ${bordFin}`, borderRadius: 22, padding: mobile ? '24px 16px' : '36px 34px', minWidth: 0 }}>
                <AddonContactVitrine
                  isMobile={mobile}
                  theme={{ ...themeAddon, taille: 'grand' }}
                  data={{
                    titre: '',
                    champs: champsContact,
                    boutonTexte: c.boutonContact,
                    messageSuccesTitre: c.succesTitre,
                    messageSuccesTexte: c.succesTexte,
                    messageSuccesEmoji: '⚡',
                    endpoint: '/api/vitrines-contact',
                    vendeurId: vendeurId || 0,
                    templateId: 'vitrine-electricien',
                    composerMessage: composerContact,
                  }}
                />
              </div>
              {(horaires.length > 0 || adresse || c.telephone || zone) && (
                <div className="el-rev" style={{ background: carte, border: `1px solid ${bordFin}`, borderRadius: 22, padding: mobile ? '24px 18px' : '30px 28px', minWidth: 0 }}>
                  {horaires.length > 0 && (
                    <>
                      <h3 style={{ margin: '0 0 12px', fontWeight: 600, fontSize: px(20) }}>Heures d’ouverture</h3>
                      <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 8, fontSize: 15.5, color: doux }}>{horaires.map((h, i) => <li key={i} style={{ borderBottom: `1px dashed ${bordFin}`, paddingBottom: 8 }}>{h}</li>)}</ul>
                    </>
                  )}
                  {zone && <p style={{ margin: horaires.length ? '18px 0 0' : 0, lineHeight: 1.6, color: doux }}>🗺 <strong style={{ color: clair }}>Zone de service :</strong> {zone}</p>}
                  {adresse && <p style={{ margin: '12px 0 0', lineHeight: 1.6, color: doux }}>📍 {adresse}</p>}
                  {c.telephone && <p style={{ margin: '10px 0 0', fontWeight: 600 }}>📞 <a href={lienTel(c.telephone)} className="el-lien">{c.telephone}</a></p>}
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* ── RÉSERVATION ET ABONNEMENT (add-ons) ── */}
      <AddonsReservationVitrine siteId={siteId} reservationActive={reservationActive} abonnementActif={abonnementActif}
        idReservation="el-reserver" idAbonnement="el-abonnements" theme={themeAddon} />

      {/* ── PUB SPONSOR (add-on) ── */}
      {pubActive && !!vendeurId && (
        <div style={{ background: fond, padding: '10px 16px 34px' }}>
          <div style={{ maxWidth: 1100, margin: '0 auto', background: carte, border: `1px solid ${bordFin}`, borderRadius: 16, padding: 16 }}>
            <AddonPubSponsor theme={themeAddon} data={{ siteId: vendeurId, gestionnaireId: vendeurId, pubActive, categorieSite: 'general', titreLabel: 'Nos partenaires' }} />
          </div>
        </div>
      )}

      {/* ── PIED DE PAGE ── */}
      <footer style={{ background: melange(fond, '#000000', 0.3), color: clair, padding: mobile ? '48px 16px 96px' : '64px 40px 90px', borderTop: `1px solid ${bordFin}` }}>
        <div style={{ maxWidth: 1300, margin: '0 auto' }}>
          {!!vendeurId && (
            <div style={{ maxWidth: 900, margin: '0 0 36px' }}>
              <BoutiqueInfolettre gestionnaireId={vendeurId} couleur={vert}
                theme={{ titre: '#ffffff', doux: 'rgba(255,255,255,.78)', bord: 'rgba(255,255,255,.4)', champFond: '#ffffff', champBord: 'rgba(255,255,255,.6)', champTexte: '#111111', boutonTexte: surVert }} />
            </div>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'minmax(0, 1.2fr) minmax(0, 1fr) minmax(0, 1fr)', gap: mobile ? 26 : 40, alignItems: 'start' }}>
            <div>
              <p style={{ margin: 0, fontWeight: 600, fontSize: px(mobile ? 22 : 26), display: 'flex', alignItems: 'center', gap: 12 }}><span aria-hidden="true" style={{ width: 38, height: 38, borderRadius: '50%', border: `1.5px solid ${rgba(clair, 0.6)}`, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><svg viewBox="0 0 24 24" width="18" height="18"><path d={ECLAIR} fill={vert} /></svg></span>{c.nom}</p>
              <div style={{ marginTop: 14, fontSize: 15.5, lineHeight: 1.7, color: doux }}>
                {adresse && <p style={{ margin: 0 }}>{adresse}</p>}
                {c.telephone && <p style={{ margin: 0 }}><a href={lienTel(c.telephone)} className="el-lien">{c.telephone}</a></p>}
                {c.courriel && <p style={{ margin: 0, overflowWrap: 'anywhere' }}><a href={`mailto:${c.courriel}`} className="el-lien">{c.courriel}</a></p>}
              </div>
            </div>
            {liens.length > 0 && (
              <div>
                <p style={{ margin: '0 0 10px', fontWeight: 600, fontSize: 13, letterSpacing: 2, textTransform: 'uppercase', color: vert }}>Nous suivre</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 16 }}>
                  {liens.map((l, i) => <a key={i} href={l.url} target="_blank" rel="noopener noreferrer" className="el-lien" style={{ textDecoration: 'none', color: clair }}>{l.nom} ↗</a>)}
                </div>
              </div>
            )}
            <div style={{ fontSize: 14.5, lineHeight: 1.6, color: doux }}>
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
            style={{ position: 'absolute', left: 12, bottom: 12, background: rgba(fond, 0.92), color: clair, border: `1px solid ${rgba(vert, 0.6)}`, borderRadius: 99, boxShadow: `0 0 18px ${rgba(vert, 0.25)}`, padding: '8px 16px', cursor: 'pointer', fontFamily: TITRE, fontWeight: 600, fontSize: 12.5, whiteSpace: 'nowrap', display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            <svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true"><path d={ECLAIR} fill={calme ? tresDoux : vert} /></svg>Effets : {calme ? 'calmes' : 'actifs'}
          </button>
        )}
        {lienWhatsapp && (
          <a href={lienWhatsapp} target="_blank" rel="noopener noreferrer" aria-label="Écrire sur WhatsApp"
            style={{ position: 'absolute', right: 14, bottom: 14, width: 58, height: 58, borderRadius: '50%', background: '#25d366', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 20px rgba(0,0,0,.45)' }}>
            <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true"><path fill="currentColor" d="M16 3C9.4 3 4 8.3 4 14.9c0 2.3.7 4.5 1.9 6.4L4 29l7.9-1.8c1.8 1 3.9 1.5 6.1 1.5 6.6 0 12-5.3 12-11.9S22.6 3 16 3zm0 21.8c-1.9 0-3.8-.5-5.4-1.5l-.4-.2-4.1.9.9-4-.3-.4a9.8 9.8 0 0 1-1.5-5.2C5.2 9.6 10 5 16 5s10.8 4.6 10.8 9.9S22 24.8 16 24.8zm5.4-7.3c-.3-.1-1.8-.9-2.1-1-.3-.1-.5-.1-.7.1-.2.3-.8 1-1 1.2-.2.2-.4.2-.7.1-.3-.1-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6.1-.1.3-.4.4-.5.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5-.1-.1-.7-1.6-.9-2.2-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.3-.7.3-1.3.2-1.4-.1-.1-.3-.2-.6-.3z" /></svg>
          </a>
        )}
      </div>
    </div>
  );
}