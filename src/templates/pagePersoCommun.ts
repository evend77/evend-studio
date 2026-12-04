// CHEMIN : src/templates/pagePersoCommun.ts
// e-Vend Studio — « Page personnalisée » (vitrine-perso) : types, réglages par défaut et page de départ.
// Contenu dans sites.config.pagePerso, au format de Puck : { root: { props }, content: [{ type, props }] }.
// ⚠️ Un nouveau bloc ou champ doit aussi être ajouté dans services/nettoyage_page_perso.js, sinon il disparaît à l'enregistrement.

import { completer, pex } from './communVitrine';

export interface ReglagesPage {
  nom: string;
  logoUrl: string;
  police: string;
  couleurPrincipale: string;
  couleurSecondaire: string;
  couleurFond: string;
  couleurTexte: string;
  couleurTexteBouton: string;
  // Effets au survol des liens du menu (ordinateur)
  menuGrossir: boolean; menuCouleur: boolean; menuPastille: boolean; menuSouligne: boolean; menuSoulevement: boolean;
  menuCouleurSurvol: string; menuCouleurPastille: string; menuVitesse: string;
  menuGrossirForce: number; menuIncliner: boolean; menuInclinerAngle: number; menuSoulevementHauteur: number; menuSouligneEpaisseur: number;
  menuSecouer: boolean; menuSecouerForce: number; menuSecouerVitesse: number; menuSecouerNombre: number; menuSecouerSens: string;
  menuLueur: boolean; menuLueurForce: number; menuCouleurLueur: string;
  menuPastilleDegrade: boolean; menuCouleurPastille2: string; menuPastilleOmbre: boolean;
  menuBordure: boolean; menuBordureEpaisseur: number;
  // Polices et mise en forme : titres, menu, boutons
  policeTitres: string; menuPolice: string; menuTaille: string; menuPoids: string; boutonsPoids: string; boutonsMajuscules: boolean;
}

export interface PropsTitre { surtitre: string; titre: string; sousTitre: string; alignement: string; }
export interface PropsTexteImage { titre: string; texte: string; photoUrl: string; photoAlt: string; position: string; boutonTexte: string; boutonLien: string; coins?: string; ombre?: string; grosseur?: string; }
export interface PhotoGalerie { url: string; legende: string; }
export interface PropsGalerie { titre: string; photos: PhotoGalerie[]; coins?: string; ombre?: string; grosseur?: string; }
export interface PropsCarrousel { titre: string; photos: PhotoGalerie[]; ratio: string; lecture: string; delai: string; visibles?: string; vitesse?: string; direction?: string; espace?: string; coins?: string; ombre?: string; grosseur?: string; survol?: string; }

export interface Service { nom: string; description: string; prix: string; }
export interface PropsServices { titre: string; introduction: string; services: Service[]; }
export interface JourHoraire { jour: string; heures: string; }
export interface PropsHoraires { titre: string; jours: JourHoraire[]; note: string; }
export interface Temoignage { texte: string; nom: string; precision: string; }
export interface PropsTemoignages { titre: string; temoignages: Temoignage[]; }
export interface Question { question: string; reponse: string; }
export interface PropsFAQ { titre: string; questions: Question[]; }
export interface PropsVideo { titre: string; lien: string; legende: string; }

export interface PropsContact { titre: string; introduction: string; boutonTexte: string; confirmation: string; }
export interface PropsSectionAddon { surtitre: string; titre: string; }   // Réservation et Abonnement
export interface PropsSponsors { titre: string; }

// Add-ons actifs du site : un bloc dont l'add-on est éteint n'est pas affiché
export interface AddonsPage { reservation: boolean; abonnement: boolean; sponsors: boolean; }
export const AUCUN_ADDON: AddonsPage = { reservation: false, abonnement: false, sponsors: false };

export interface PropsSeparateur { forme: string; hauteur: number; retourner: boolean; couleurHaut: string; couleurBas: string; }

// Réglages communs à toutes les sections (sauf le séparateur)
export interface PropsSection {
  fond: string; forme: string; formeHauteur: number; formeRetourner: boolean; espacement: string; apparition: string; apparitionVitesse: string;
  // Mise en forme du titre et du texte du bloc (seulement si « personnaliser » est coché)
  titrePerso: boolean; titrePolice: string; titreTaille: string; titrePoids: string; titreItalique: boolean; titreSouligne: boolean; titreCouleur: string;
  textePerso: boolean; textePolice: string; texteTaille: string; textePoids: string; texteItalique: boolean; texteSouligne: boolean; texteCouleur: string; texteInterligne: string;
}
export const SECTION_DEFAUT: PropsSection = { fond: '', forme: 'aucune', formeHauteur: 60, formeRetourner: false, espacement: 'moyen', apparition: 'aucune', apparitionVitesse: 'moyenne',
  titrePerso: false, titrePolice: '', titreTaille: 'moyen', titrePoids: 'auto', titreItalique: false, titreSouligne: false, titreCouleur: '',
  textePerso: false, textePolice: '', texteTaille: 'moyen', textePoids: 'auto', texteItalique: false, texteSouligne: false, texteCouleur: '', texteInterligne: 'auto' };

// Photos : coins et ombre (« standard » = l'arrondi d'origine du bloc)
export const PHOTO_DEFAUT = { coins: 'standard', ombre: 'non', grosseur: 'grand', survol: 'aucune', survolForce: 'moyenne', survolCouleur: '' };

// Formes du bord (le dessin est dans BlocsPagePerso.tsx). ⚠️ Même liste dans services/nettoyage_page_perso.js
export const FORMES: [string, string][] = [
  ['aucune', 'Aucune'], ['inclinaison', 'Inclinaison'], ['courbe', 'Courbe'], ['courbeAsym', 'Courbe asymétrique'], ['triangle', 'Triangle'], ['fleche', 'Flèche'],
  ['livre', 'Livre'], ['vague', 'Vague'], ['vagues', 'Vagues'], ['nuages', 'Nuages'], ['zigzag', 'Zigzag'], ['pointes', 'Pointes'],
  ['pyramides', 'Pyramides'], ['courbesSup', 'Courbes superposées'], ['vaguesSup', 'Vagues superposées'], ['eventail', 'Éventail'], ['montagnes', 'Montagnes'],
];

export const couleurValide = (c: any): boolean => typeof c === 'string' && /^#[0-9a-fA-F]{6}$/.test(c);

function luminance(c: string): number {
  const n = parseInt(c.slice(1), 16);
  const f = (v: number) => { const x = v / 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); };
  return 0.2126 * f(n >> 16) + 0.7152 * f((n >> 8) & 255) + 0.0722 * f(n & 255);
}

// Rapport de contraste entre deux couleurs (1 = identiques)
export function contraste(a: string, b: string): number {
  if (!couleurValide(a) || !couleurValide(b)) return 21;
  const x = luminance(a), y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

// Garde la couleur du texte si elle est lisible sur ce fond, sinon blanc ou noir
export function textePourFond(fond: string, texte: string): string {
  if (!couleurValide(fond) || !couleurValide(texte)) return texte;
  const a = luminance(fond), b = luminance(texte);
  if ((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) >= 4.5) return texte;
  return a > 0.4 ? '#1a1a1a' : '#ffffff';
}

export function hauteurForme(h: any): number {
  const n = typeof h === 'number' && isFinite(h) ? Math.round(h) : 60;
  return Math.max(20, Math.min(200, n));
}

// Couleur qui suit une section : le fond du bloc suivant, ou le pied de page s'il n'y a plus de bloc
export function couleurSuivante(suivant: BlocPage | undefined, r: ReglagesPage): string {
  if (!suivant) return r.couleurSecondaire;
  const p = suivant.props || {};
  if (suivant.type === 'Separateur') return couleurValide(p.couleurHaut) ? p.couleurHaut : r.couleurFond;
  return couleurValide(p.fond) ? p.fond : r.couleurFond;
}

// ─── Bandeau d'annonce ───
export interface AnnonceBandeau { texte: string; photoUrl: string; photoAlt: string; place: string; lien: string; }
export const ANNONCE_VIDE: AnnonceBandeau = { texte: '', photoUrl: '', photoAlt: '', place: 'gauche', lien: '' };
export const MAX_ANNONCES = 5;   // ⚠️ même limite dans services/nettoyage_page_perso.js
export interface PropsBandeau {
  id?: string; annonces: AnnonceBandeau[]; mode: string; vitesse: string; direction: string; delai: string; fleches: string;
  hauteur: string; fondType: string; fond: string; fond2: string; sens: string; couleurTexte: string; tailleTexte: string; grosseurLogos: string;
  bordure: string; couleurBordure: string;
  compte: string; compteFin: string; compteTexte: string; comptePlace: string; compteStyle: string; compteGrosseur: string; compteCouleur: string; compteFondBoite: string; compteApres: string; compteMessage: string;
  fermable: string; fermeCouleur: string; fixe: string; debut: string; fin: string;
  police: string; poids: string; italique: boolean;
}

// Date et heure du visiteur « AAAA-MM-JJTHH:mm » : retourne le moment (ms), ou null si absente ou invalide
export function dateHeure(v: any): number | null {
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(v)) return null;
  const t = new Date(v).getTime();
  return isFinite(t) ? t : null;
}

// Le bandeau est-il dans sa période d'affichage ? (dates de début et de fin, fin du compte à rebours si « masquer le bandeau »)
export function bandeauVisible(p: any, maintenant: number): boolean {
  const d = dateHeure(p.debut), f = dateHeure(p.fin);
  if (d !== null && maintenant < d) return false;
  if (f !== null && maintenant >= f) return false;
  if (p.compte === 'oui' && p.compteApres === 'bandeau') {
    const c = dateHeure(p.compteFin);
    if (c !== null && maintenant >= c) return false;
  }
  return true;
}

// Couleur de texte lisible sur un fond (ou un dégradé de deux couleurs)
export function texteAuto(f1: string, f2: string): string {
  const bon = (t: string) => contraste(t, f1) >= 4.5 && contraste(t, f2) >= 4.5;
  if (bon('#ffffff')) return '#ffffff';
  if (bon('#1a1a1a')) return '#1a1a1a';
  return contraste('#ffffff', f1) + contraste('#ffffff', f2) >= contraste('#1a1a1a', f1) + contraste('#1a1a1a', f2) ? '#ffffff' : '#1a1a1a';
}

export interface Colonne { photoUrl: string; photoAlt: string; titre: string; texte: string; boutonTexte: string; boutonLien: string; fond: string; couleurTexte: string; couleurBouton: string; ordre: string; }
export interface PropsColonnes { titre: string; nombre: string; ratio: string; alignement: string; coins: string; bordure: string; ombre: string; ecart: string; formeBouton: string; coinsBouton: string; colonnes: Colonne[]; }
export const COLONNE_VIDE: Colonne = { photoUrl: '', photoAlt: '', titre: '', texte: '', boutonTexte: '', boutonLien: '', fond: '', couleurTexte: '', couleurBouton: '', ordre: 'photoHaut' };

export type TypeBloc = 'Titre' | 'TexteImage' | 'Galerie' | 'Services' | 'Horaires' | 'Temoignages' | 'FAQ' | 'Video' | 'Contact' | 'Reservation' | 'Abonnement' | 'Sponsors' | 'Separateur' | 'Carrousel' | 'Colonnes' | 'Bandeau';
export interface BlocPage { type: TypeBloc; props: any; }
export interface PagePerso { root: { props: ReglagesPage }; content: BlocPage[]; }

export const REGLAGES_DEFAUT: ReglagesPage = {
  nom: 'Mon entreprise',
  logoUrl: '',
  police: 'moderne',
  couleurPrincipale: '#c9a96e',
  couleurSecondaire: '#1a1a1a',
  couleurFond: '#ffffff',
  couleurTexte: '#222222',
  couleurTexteBouton: '#ffffff',
  menuGrossir: false, menuCouleur: true, menuPastille: false, menuSouligne: false, menuSoulevement: false,
  menuCouleurSurvol: '', menuCouleurPastille: '', menuVitesse: 'moyenne',
  menuGrossirForce: 114, menuIncliner: false, menuInclinerAngle: 4, menuSoulevementHauteur: 3, menuSouligneEpaisseur: 2,
  menuSecouer: false, menuSecouerForce: 3, menuSecouerVitesse: 5, menuSecouerNombre: 3, menuSecouerSens: 'horizontal',
  menuLueur: false, menuLueurForce: 5, menuCouleurLueur: '',
  menuPastilleDegrade: false, menuCouleurPastille2: '', menuPastilleOmbre: false,
  menuBordure: false, menuBordureEpaisseur: 2,
  policeTitres: '', menuPolice: '', menuTaille: 'moyen', menuPoids: 'auto', boutonsPoids: 'auto', boutonsMajuscules: false,
};

// Champs d'un bloc fraîchement ajouté
export const BLOCS_DEFAUT: Record<TypeBloc, any> = {
  Titre: { ...SECTION_DEFAUT, surtitre: '', titre: 'Votre titre', sousTitre: '', alignement: 'centre' },
  TexteImage: { ...SECTION_DEFAUT, ...PHOTO_DEFAUT, titre: 'Votre titre', texte: 'Présentez ici votre entreprise, un produit ou un service.', photoUrl: '', photoAlt: '', position: 'droite', boutonTexte: '', boutonLien: '', survolBouton: 'aucune' },
  Galerie: { ...SECTION_DEFAUT, ...PHOTO_DEFAUT, titre: 'Galerie', photos: [] },
  Colonnes: {
    ...SECTION_DEFAUT, titre: '', nombre: '3', ratio: '4-3', alignement: 'centre', coins: 'standard', bordure: 'non', ombre: 'non', ecart: 'moyen', formeBouton: 'plein', coinsBouton: 'standard', survol: 'aucune', survolForce: 'moyenne', survolCouleur: '', survolBouton: 'aucune',
    colonnes: [1, 2, 3].map(() => ({ ...COLONNE_VIDE, titre: 'Titre de la colonne', texte: 'Le texte de votre colonne.' })),
  },
  Carrousel: { ...SECTION_DEFAUT, ...PHOTO_DEFAUT, titre: 'Carrousel', photos: [], ratio: '16-9', lecture: 'non', delai: '6', visibles: '1', vitesse: 'moyenne', direction: 'droite', espace: 'moyen' },
  Services: { ...SECTION_DEFAUT, titre: 'Services et prix', introduction: '', services: [] },
  Horaires: { ...SECTION_DEFAUT, titre: 'Heures d’ouverture', jours: ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'].map(jour => ({ jour, heures: '' })), note: '' },
  // Aucun témoignage d'exemple : seuls de vrais commentaires de clients doivent paraître
  Temoignages: { ...SECTION_DEFAUT, titre: 'Témoignages', temoignages: [] },
  FAQ: { ...SECTION_DEFAUT, titre: 'Questions fréquentes', questions: [] },
  Video: { ...SECTION_DEFAUT, titre: 'En vidéo', lien: '', legende: '' },
  Contact: { ...SECTION_DEFAUT, titre: 'Nous joindre', introduction: '', boutonTexte: 'Envoyer', confirmation: 'Merci, nous vous répondrons bientôt.' },
  Reservation: { ...SECTION_DEFAUT, surtitre: 'Disponibilités', titre: 'Réservez en ligne' },
  Abonnement: { ...SECTION_DEFAUT, surtitre: 'Forfaits', titre: 'Nos abonnements' },
  Sponsors: { ...SECTION_DEFAUT, titre: 'Nos partenaires' },
  Bandeau: {
    annonces: [{ ...ANNONCE_VIDE, texte: 'Votre annonce ici' }, { ...ANNONCE_VIDE, texte: 'Ajoutez une deuxième annonce' }],
    mode: 'defilant', vitesse: 'moyenne', direction: 'gauche', delai: '5', fleches: 'oui',
    hauteur: 'moyen', fondType: 'uni', fond: '#1f2937', fond2: '#4b5563', sens: 'horizontal', couleurTexte: '', tailleTexte: 'moyen', grosseurLogos: 'moyen',
    bordure: 'non', couleurBordure: '',
    compte: 'non', compteFin: '', compteTexte: 'Se termine dans', comptePlace: 'droite', compteStyle: 'boites', compteGrosseur: 'moyen', compteCouleur: '', compteFondBoite: '', compteApres: 'masquer', compteMessage: 'Offre terminée',
    fermable: 'non', fermeCouleur: '', fixe: 'non', debut: '', fin: '',
    police: '', poids: 'auto', italique: false,
  },
  Separateur: { forme: 'vague', hauteur: 80, retourner: false, couleurHaut: '', couleurBas: '#e6d6b6' },
};

// Lecteur intégré : YouTube et Vimeo seulement. Retourne '' pour toute autre adresse.
export function lecteurVideo(lien: string): string {
  const t = (lien || '').trim();
  const yt = /^(?:https?:\/\/)?(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:[^#\s]*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})(?:[?&#/]\S*)?$/.exec(t);
  if (yt) return `https://www.youtube-nocookie.com/embed/${yt[1]}`;
  const vm = /^(?:https?:\/\/)?(?:www\.|player\.)?vimeo\.com\/(?:video\/)?(\d{5,12})(?:[?&#/]\S*)?$/.exec(t);
  return vm ? `https://player.vimeo.com/video/${vm[1]}` : '';
}

// Page de départ (photos de démonstration, modifiables)
export const PAGE_DEPART: PagePerso = {
  root: { props: REGLAGES_DEFAUT },
  content: [
    { type: 'Titre', props: { id: 'Titre-depart', surtitre: 'Bienvenue', titre: 'Votre titre principal', sousTitre: 'Dites en une phrase ce que vous faites et pour qui.', alignement: 'centre' } },
    { type: 'TexteImage', props: { id: 'TexteImage-depart', titre: 'À propos', texte: 'Présentez votre entreprise : votre histoire, votre savoir-faire et ce qui vous distingue.\n\nChaque texte et chaque photo se modifient.', photoUrl: pex(1646953), photoAlt: 'Photo de démonstration', position: 'droite', boutonTexte: '', boutonLien: '' } },
    { type: 'Galerie', props: { id: 'Galerie-depart', titre: 'En images', photos: [1775043, 302899, 2255801, 2253643, 4974914, 1646953].map(n => ({ url: pex(n, 800), legende: '' })) } },
  ],
};

// Titres du menu : seulement les blocs qui affichent quelque chose (5 au maximum)
export function blocsDuMenu(content: BlocPage[], addons: AddonsPage = AUCUN_ADDON): BlocPage[] {
  const rempli = (liste: any, ...champs: string[]) => Array.isArray(liste) && liste.some((x: any) => x && champs.some(c => x[c]));
  return content.filter(({ type, props: p }) => {
    if (type === 'Titre' || !p.titre) return false;
    if (type === 'Galerie' || type === 'Carrousel') return rempli(p.photos, 'url');
    if (type === 'Colonnes') return rempli(p.colonnes, 'titre', 'texte', 'photoUrl');
    if (type === 'Services') return rempli(p.services, 'nom', 'description', 'prix');
    if (type === 'Horaires') return !!p.note || rempli(p.jours, 'heures');
    if (type === 'Temoignages') return rempli(p.temoignages, 'texte');
    if (type === 'FAQ') return rempli(p.questions, 'question');
    if (type === 'Video') return !!lecteurVideo(p.lien);
    if (type === 'Reservation') return addons.reservation;
    if (type === 'Abonnement') return addons.abonnement;
    if (type === 'Sponsors') return false;   // rien à afficher tant qu'aucune publicité n'est disponible
    return true;
  }).slice(0, 5);
}

// Complète une page enregistrée. Jamais enregistrée : page de départ. Enregistrée sans bloc : elle reste vide.
export function completerPage(page: any): PagePerso {
  if (!page || !Array.isArray(page.content)) page = PAGE_DEPART;
  const content: BlocPage[] = [];
  page.content.forEach((b: any, i: number) => {
    const type = b && b.type;
    if (!Object.prototype.hasOwnProperty.call(BLOCS_DEFAUT, type)) return;
    const defaut: any = BLOCS_DEFAUT[type as TypeBloc];
    const props: any = { ...defaut, ...(b.props || {}) };
    // Les listes (photos, services, jours...) doivent rester des listes
    Object.keys(defaut).forEach(k => { if (Array.isArray(defaut[k]) && !Array.isArray(props[k])) props[k] = []; });
    props.id = props.id || `${type}-${i}`;
    content.push({ type, props });
  });
  return { root: { props: completer(REGLAGES_DEFAUT, page.root && page.root.props) }, content };
}

// ─── POLICES ───
// ⚠️ Mêmes clés dans services/nettoyage_page_perso.js (POLICES). « google » vide = police du système (rien à télécharger).
export const POLICES: { cle: string; nom: string; css: string; google: string }[] = [
  { cle: 'moderne', nom: 'Inter (moderne)', css: "'Inter', 'Helvetica Neue', sans-serif", google: 'Inter:wght@300;400;500;600;700' },
  { cle: 'roboto', nom: 'Roboto', css: "'Roboto', Arial, sans-serif", google: 'Roboto:wght@400;500;700' },
  { cle: 'opensans', nom: 'Open Sans', css: "'Open Sans', Arial, sans-serif", google: 'Open Sans:wght@400;600;700' },
  { cle: 'montserrat', nom: 'Montserrat', css: "'Montserrat', Arial, sans-serif", google: 'Montserrat:wght@400;600;700' },
  { cle: 'poppins', nom: 'Poppins (rond)', css: "'Poppins', Arial, sans-serif", google: 'Poppins:wght@400;600;700' },
  { cle: 'lato', nom: 'Lato', css: "'Lato', Arial, sans-serif", google: 'Lato:wght@400;700' },
  { cle: 'nunito', nom: 'Nunito (doux)', css: "'Nunito', Arial, sans-serif", google: 'Nunito:wght@400;600;700' },
  { cle: 'raleway', nom: 'Raleway (fin)', css: "'Raleway', Arial, sans-serif", google: 'Raleway:wght@400;600;700' },
  { cle: 'quicksand', nom: 'Quicksand (arrondi)', css: "'Quicksand', Arial, sans-serif", google: 'Quicksand:wght@400;600;700' },
  { cle: 'oswald', nom: 'Oswald (condensé)', css: "'Oswald', Impact, sans-serif", google: 'Oswald:wght@400;600;700' },
  { cle: 'bebas', nom: 'Bebas Neue (titres)', css: "'Bebas Neue', Impact, sans-serif", google: 'Bebas Neue' },
  { cle: 'classique', nom: 'Playfair Display (classique)', css: "'Playfair Display', Georgia, serif", google: 'Playfair Display:wght@400;600;700' },
  { cle: 'merriweather', nom: 'Merriweather', css: "'Merriweather', Georgia, serif", google: 'Merriweather:wght@400;700' },
  { cle: 'lora', nom: 'Lora (élégant)', css: "'Lora', Georgia, serif", google: 'Lora:wght@400;600;700' },
  { cle: 'cormorant', nom: 'Cormorant Garamond (raffiné)', css: "'Cormorant Garamond', Georgia, serif", google: 'Cormorant Garamond:wght@400;600;700' },
  { cle: 'abril', nom: 'Abril Fatface (affiche)', css: "'Abril Fatface', Georgia, serif", google: 'Abril Fatface' },
  { cle: 'manuscrite', nom: 'Dancing Script (manuscrite)', css: "'Dancing Script', cursive", google: 'Dancing Script:wght@600;700' },
  { cle: 'caveat', nom: 'Caveat (écriture à la main)', css: "'Caveat', cursive", google: 'Caveat:wght@400;700' },
  { cle: 'pacifico', nom: 'Pacifico (rétro)', css: "'Pacifico', cursive", google: 'Pacifico' },
  { cle: 'georgia', nom: 'Georgia (système)', css: "Georgia, 'Times New Roman', serif", google: '' },
  { cle: 'machine', nom: 'Machine à écrire (système)', css: "'Courier New', Courier, monospace", google: '' },
];
export const policeConnue = (cle: any): boolean => typeof cle === 'string' && POLICES.some(p => p.cle === cle);
// Choix pour les listes déroulantes. « vide » : le texte du choix par défaut (ex. : « Comme la page »)
export const choixPolices = (vide?: string): [string, string][] => [...(vide ? [['', vide] as [string, string]] : []), ...POLICES.map(p => [p.cle, p.nom] as [string, string])];

export function policeCSS(police: string): string {
  const p = POLICES.filter(x => x.cle === police)[0];
  return (p || POLICES[0]).css;
}

function urlPolices(cles: string[]): string {
  const familles: string[] = [];
  cles.forEach(c => {
    const p = POLICES.filter(x => x.cle === c)[0];
    if (p && p.google && familles.indexOf(p.google) < 0) familles.push(p.google);
  });
  if (!familles.length) return '';
  return `https://fonts.googleapis.com/css2?${familles.map(f => `family=${f.replace(/ /g, '+')}`).join('&')}&display=swap`;
}

export function adressePolice(police: string): string {
  return urlPolices([policeConnue(police) ? police : POLICES[0].cle]);
}

// Une seule adresse pour toutes les polices utilisées dans la page (page, titres, menu, blocs, bandeau)
export function adressePolices(r: ReglagesPage, content: BlocPage[]): string {
  const cles: string[] = [r.police, r.policeTitres, r.menuPolice];
  (content || []).forEach(b => {
    const p = (b && b.props) || {};
    if (p.titrePerso === true) cles.push(p.titrePolice);
    if (p.textePerso === true) cles.push(p.textePolice);
    if (b && b.type === 'Bandeau') cles.push(p.police);
  });
  return urlPolices(cles.filter(policeConnue));
}