// CHEMIN : src/templates/boutiquePersoCommun.ts
// e-Vend Studio — « Boutique personnalisée » (boutique-perso) : types, réglages par défaut et pages de départ.
// Contenu dans sites.config.boutiquePerso = { root: { props }, pages: { accueil, apropos, faq, contact, blog, libre, catalogue, produit → { content } }, inscription }.
// ⚠️ Un nouveau bloc ou champ doit aussi être ajouté dans services/nettoyage_boutique_perso.js, sinon il disparaît à l'enregistrement.
// Les pages panier, compte, connexion, inscription et politiques n'ont pas de blocs : elles ne changent jamais.

import { completer, pex } from './communVitrine';
import { BLOCS_DEFAUT, REGLAGES_DEFAUT, SECTION_DEFAUT, couleurValide } from './pagePersoCommun';
import type { BlocPage, ReglagesPage } from './pagePersoCommun';

// ─── Réglages de toute la boutique ───
export interface LienMenu { page: string; libelle: string; visible: boolean; }
export interface LienPied { libelle: string; cible: string; url: string; }
export interface ColonnePied { titre: string; liens: LienPied[]; }
export interface PiedBoutique {
  afficherPropulse?: boolean;   // jamais enregistré : posé par SitePreview selon l'add-on « Cacher le branding » (false = badge masqué)
  nomBoutique: string; slogan: string; couleurFond: string; couleurTexte: string;
  reseaux: Record<string, string>;
  colonnes: ColonnePied[];
  politiques: Record<string, boolean>;
}
export interface ReglagesBoutique extends ReglagesPage {
  couleurPrincipale2: string; couleurCartes: string; couleurBordures: string; couleurTexteDoux: string; couleurPromo: string;
  slogan: string; logoHauteur: number; boutonsDegrade: boolean;
  tickerAfficher: boolean; tickerTexte: string; tickerVitesse: string; tickerFond: string; tickerCouleur: string;
  libreActive: boolean; libreTitre: string;
  menuLiens: LienMenu[];
  footer: PiedBoutique;
}

// Pages qui ont des blocs (⚠️ mêmes noms dans services/nettoyage_boutique_perso.js)
export type NomPage = 'accueil' | 'apropos' | 'faq' | 'contact' | 'blog' | 'libre' | 'catalogue' | 'produit';
export const NOMS_PAGES: NomPage[] = ['accueil', 'apropos', 'faq', 'contact', 'blog', 'libre', 'catalogue', 'produit'];
// Pages vers lesquelles un bouton ou un lien peut mener
export const PAGES_SITE: [string, string][] = [
  ['accueil', 'Accueil'], ['catalogue', 'Catalogue'], ['offres', 'Offres du jour'], ['encheres', 'Enchères'], ['blog', 'Blogue'],
  ['faq', 'FAQ'], ['apropos', 'À propos'], ['contact', 'Contact'], ['libre', 'Page libre'],
];
export const RESEAUX: [string, string][] = [['facebook', 'Facebook'], ['instagram', 'Instagram'], ['tiktok', 'TikTok'], ['twitter', 'X (Twitter)'], ['youtube', 'YouTube'], ['linkedin', 'LinkedIn'], ['pinterest', 'Pinterest']];
export const POLITIQUES_PIED: [string, string][] = [
  ['afficherConditions', 'Conditions de service'], ['afficherConfidentialite', 'Confidentialité'], ['afficherRetours', 'Retour et remboursement'],
  ['afficherLivraison', 'Expédition'], ['afficherMentions', 'Mentions légales'], ['afficherCoordonnees', 'Coordonnées'],
];

export const MENU_DEFAUT: LienMenu[] = [
  { page: 'accueil', libelle: 'Accueil', visible: true },
  { page: 'catalogue', libelle: 'Catalogue', visible: true },
  { page: 'offres', libelle: '🔥 Offres du jour', visible: true },
  { page: 'encheres', libelle: '🔨 Enchères', visible: true },
  { page: 'blog', libelle: 'Blog', visible: true },
  { page: 'faq', libelle: 'FAQ', visible: true },
  { page: 'apropos', libelle: 'À propos', visible: true },
  { page: 'contact', libelle: 'Contact', visible: true },
  { page: 'libre', libelle: '', visible: true },
];

export const PIED_DEFAUT: PiedBoutique = {
  nomBoutique: '', slogan: "L'excellence à votre portée", couleurFond: '', couleurTexte: '',
  reseaux: { facebook: '', instagram: '', tiktok: '', twitter: '', youtube: '', linkedin: '', pinterest: '' },
  colonnes: [
    { titre: 'Boutique', liens: [{ libelle: 'Accueil', cible: 'accueil', url: '' }, { libelle: 'Catalogue', cible: 'catalogue', url: '' }, { libelle: 'Blog', cible: 'blog', url: '' }, { libelle: 'FAQ', cible: 'faq', url: '' }] },
    { titre: 'Aide', liens: [{ libelle: 'Contact', cible: 'contact', url: '' }] },
    { titre: 'Légal', liens: [] },
  ],
  politiques: { afficherConditions: true, afficherConfidentialite: true, afficherRetours: true, afficherLivraison: true, afficherMentions: true, afficherCoordonnees: true },
};

// Défaut sombre et doré, comme le Premium ; tout est modifiable
export const REGLAGES_BOUTIQUE_DEFAUT: ReglagesBoutique = {
  ...REGLAGES_DEFAUT,
  nom: 'Ma Boutique',
  police: 'moderne',
  couleurPrincipale: '#c9a96e', couleurPrincipale2: '#e8c87a', couleurSecondaire: '#050505', couleurFond: '#0a0a0a', couleurTexte: '#ffffff',
  couleurTexteBouton: '#000000', couleurCartes: '#1e1e1e', couleurBordures: '#c9a96e', couleurTexteDoux: '#9a9a9a', couleurPromo: '#ef4444',
  slogan: "L'excellence à votre portée", logoHauteur: 40, boutonsDegrade: true,
  tickerAfficher: true, tickerTexte: '✦ LIVRAISON GRATUITE dès 100$ ✦ RETOUR 30 JOURS ✦ PAIEMENT SÉCURISÉ ✦', tickerVitesse: 'moyenne', tickerFond: '#0a0a0a', tickerCouleur: '',
  libreActive: false, libreTitre: 'Page libre',
  menuLiens: MENU_DEFAUT,
  footer: PIED_DEFAUT,
};

// ─── Palette calculée à partir des réglages (utilisée par tout le site) ───
function canaux(c: string): number[] { const n = parseInt(c.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
function hex(v: number[]): string { return '#' + v.map(x => ('0' + Math.max(0, Math.min(255, Math.round(x))).toString(16)).slice(-2)).join(''); }
// Mélange deux couleurs : t = 0 donne a, t = 1 donne b
export function melange(a: string, b: string, t: number): string {
  if (!couleurValide(a) || !couleurValide(b)) return couleurValide(a) ? a : '#000000';
  const x = canaux(a), y = canaux(b);
  return hex([0, 1, 2].map(i => x[i] + (y[i] - x[i]) * t));
}
const clair = (c: string): boolean => { const [r, g, b] = canaux(c); return (r * 299 + g * 587 + b * 114) / 1000 > 150; };

export interface PaletteBoutique {
  cp: string; cp2: string; fond: string; fond2: string; texte: string; texteBtn: string; cartes: string; cartes2: string;
  bord: string; bordFin: string; bordNeutre: string; doux: string; promo: string; pied: string; piedTexte: string; erreur: string;
}
export function paletteBoutique(r: ReglagesBoutique): PaletteBoutique {
  const fond = r.couleurFond, texte = r.couleurTexte;
  const vers = clair(fond) ? '#000000' : '#ffffff';
  return {
    cp: r.couleurPrincipale, cp2: r.couleurPrincipale2, fond, fond2: melange(fond, vers, 0.04), texte, texteBtn: r.couleurTexteBouton,
    cartes: r.couleurCartes, cartes2: melange(r.couleurCartes, clair(r.couleurCartes) ? '#000000' : '#ffffff', 0.06),
    bord: r.couleurBordures + '33',          // bordures dorées en transparence (20 %)
    bordFin: r.couleurBordures + '1a',       // plus discret (10 %)
    bordNeutre: texte + '1f',                // bordures neutres (cartes, séparations)
    doux: r.couleurTexteDoux, promo: r.couleurPromo,
    pied: r.footer.couleurFond && couleurValide(r.footer.couleurFond) ? r.footer.couleurFond : r.couleurSecondaire,
    piedTexte: r.footer.couleurTexte && couleurValide(r.footer.couleurTexte) ? r.footer.couleurTexte : (clair(r.footer.couleurFond && couleurValide(r.footer.couleurFond) ? r.footer.couleurFond : r.couleurSecondaire) ? '#111111' : '#ffffff'),
    erreur: '#ef4444',
  };
}

// ─── Blocs propres à la boutique ───
export type TypeBlocBoutique = 'HeroBoutique' | 'ProduitsVedette' | 'Categories' | 'Avantages' | 'Infolettre' | 'ListeBlog' | 'Chiffres' | 'Equipe' | 'Coordonnees';
export interface BlocBoutique { type: string; props: any; }

export const BLOCS_BOUTIQUE_DEFAUT: Record<TypeBlocBoutique, any> = {
  HeroBoutique: { ...SECTION_DEFAUT, surtitre: 'Collection exclusive', titre: 'Bienvenue', slogan: '', bouton1Texte: 'Découvrir la collection →', bouton1Cible: 'catalogue', bouton1Url: '', bouton2Texte: 'Notre univers', bouton2Cible: 'blog', bouton2Url: '', photoUrl: '', photoAlt: '', voile: 50, hauteur: 'grand', alignement: 'centre', etincelles: true },
  ProduitsVedette: { ...SECTION_DEFAUT, surtitre: 'Sélection', titre: 'Nos coups de cœur', boutonTexte: 'Voir tout →', nombre: 8, source: 'recents', categorie: '', colonnes: '4', afficherPrix: true, afficherStock: true },
  Categories: { ...SECTION_DEFAUT, surtitre: 'Univers', titre: 'Nos catégories', style: 'pilules' },
  Avantages: { ...SECTION_DEFAUT, surtitre: '', titre: '', style: 'bandeau', elements: [
    { ico: '🚚', titre: 'Livraison', desc: 'Décrivez votre livraison' }, { ico: '💎', titre: 'Qualité', desc: 'Parlez de vos produits' },
    { ico: '🔄', titre: 'Retours', desc: 'Expliquez votre politique' }, { ico: '💬', titre: 'Service', desc: 'Dites comment vous joindre' },
  ] },
  Infolettre: { ...SECTION_DEFAUT, surtitre: 'Exclusivités', titre: 'Restez dans la boucle', texte: 'Recevez nos nouveautés et nos offres par courriel.' },
  ListeBlog: { ...SECTION_DEFAUT, surtitre: 'Blogue', titre: 'Notre univers', nombre: 6, colonnes: '3', afficherAuteur: true, afficherDate: true },
  Chiffres: { ...SECTION_DEFAUT, titre: '', elements: [] },
  Equipe: { ...SECTION_DEFAUT, surtitre: "L'équipe", titre: 'Les visages derrière la boutique', membres: [] },
  Coordonnees: { ...SECTION_DEFAUT, titre: 'Nos coordonnées', adresse: '', telephone: '', courriel: '', heures: '', afficherCarte: false, urlCarte: '' },
};

// ─── Blocs fonctionnels de la fiche produit ───
// Ils se placent dans une colonne (gauche ou droite) ou sur toute la largeur (pleine). ⚠️ Même liste que BLOCS_FICHE du serveur.
export type ColonneFiche = 'gauche' | 'droite' | 'pleine';
export const BLOCS_FICHE_DEFAUT: Record<string, any> = {
  FicheFil: { colonne: 'pleine' },
  FicheGalerie: { colonne: 'gauche', afficherZoom: true, afficherMiniatures: true, afficherSolde: true, ratio: 'carre' },
  FicheEntete: { colonne: 'droite', afficherCategorie: true, afficherMarque: true, afficherAvis: true, taille: 'moyen' },
  FichePrix: { colonne: 'droite', afficherStock: true, afficherSku: true, taille: 'moyen' },
  FicheOptions: { colonne: 'droite', afficherQuantite: true },
  FicheAchat: { colonne: 'droite', boutonTexte: 'Ajouter au panier', boutonCouleur: '' },
  FicheReassurance: { colonne: 'droite', elements: [] },
  FichePartage: { colonne: 'droite' },
  FicheOnglets: { colonne: 'pleine', afficherAvis: true, afficherLivraison: true, livraisonInfos: [] },
  FicheQuestions: { colonne: 'pleine' },
  FicheSimilaires: { colonne: 'pleine', surtitre: 'Vous aimerez aussi', titre: 'Produits similaires', nombre: 4 },
};
export const BLOCS_FICHE: string[] = Object.keys(BLOCS_FICHE_DEFAUT);

// ─── Blocs fonctionnels du catalogue ─── ⚠️ Même liste que BLOCS_CATALOGUE du serveur.
export const BLOCS_CATALOGUE_DEFAUT: Record<string, any> = {
  CatalogueEntete: { surtitre: 'Catalogue', titre: 'Tous nos produits' },
  CatalogueOutils: { afficherRecherche: true, afficherTri: true, afficherVue: true, afficherColonnes: true, afficherFiltres: true },
  CatalogueGrille: { afficherFiltres: true, afficherCompteur: true, colonnes: '3', afficherPrix: true, afficherStock: true, videTitre: 'Aucun produit', videTexte: 'Modifiez vos filtres' },
};
export const BLOCS_CATALOGUE: string[] = Object.keys(BLOCS_CATALOGUE_DEFAUT);

// Blocs permis (⚠️ même répartition que BLOCS_LIBRES / BOUTIQUE_LIBRES du serveur)
const LIBRES = ['Titre', 'TexteImage', 'Galerie', 'Colonnes', 'Carrousel', 'Services', 'Horaires', 'Temoignages', 'FAQ', 'Video', 'Contact', 'Bandeau', 'Separateur'];
const BOUTIQUE = Object.keys(BLOCS_BOUTIQUE_DEFAUT);
export const BLOCS_PAGE_LIBRE: string[] = [...LIBRES, ...BOUTIQUE];
export const BLOCS_PAR_PAGE: Record<NomPage, string[]> = {
  accueil: BLOCS_PAGE_LIBRE, apropos: BLOCS_PAGE_LIBRE, faq: BLOCS_PAGE_LIBRE, contact: BLOCS_PAGE_LIBRE, blog: BLOCS_PAGE_LIBRE, libre: BLOCS_PAGE_LIBRE,
  catalogue: [...LIBRES, ...BLOCS_CATALOGUE],
  produit: ['Titre', 'TexteImage', 'Video', 'Separateur', 'Bandeau', ...BLOCS_FICHE],
};
export const defautDuBloc = (type: string): any => (Object.prototype.hasOwnProperty.call(BLOCS_BOUTIQUE_DEFAUT, type) ? (BLOCS_BOUTIQUE_DEFAUT as any)[type] : Object.prototype.hasOwnProperty.call(BLOCS_FICHE_DEFAUT, type) ? BLOCS_FICHE_DEFAUT[type] : Object.prototype.hasOwnProperty.call(BLOCS_CATALOGUE_DEFAUT, type) ? BLOCS_CATALOGUE_DEFAUT[type] : Object.prototype.hasOwnProperty.call(BLOCS_DEFAUT, type) ? (BLOCS_DEFAUT as any)[type] : null);

// ─── Pages de départ (modifiables) ───
const b = (type: string, id: string, props: any = {}): BlocPage => ({ type: type as any, props: { id, ...props } });
export const PAGES_DEPART: Record<NomPage, BlocPage[]> = {
  accueil: [b('HeroBoutique', 'Hero-depart'), b('Avantages', 'Avantages-depart'), b('ProduitsVedette', 'Vedette-depart'), b('Categories', 'Categories-depart'), b('Infolettre', 'Infolettre-depart')],
  apropos: [
    b('Titre', 'Titre-depart', { surtitre: 'Notre histoire', titre: 'À propos de nous', sousTitre: '', alignement: 'centre' }),
    b('TexteImage', 'TexteImage-depart', { titre: 'Qui sommes-nous', texte: 'Présentez votre boutique : votre histoire, vos produits et ce qui vous distingue.\n\nChaque texte et chaque photo se modifient.', photoUrl: pex(1646953), photoAlt: 'Photo de démonstration', position: 'droite' }),
    b('Colonnes', 'Colonnes-depart'),
  ],
  faq: [b('Titre', 'Titre-depart', { surtitre: 'FAQ', titre: 'Questions fréquentes', sousTitre: '', alignement: 'centre' }), b('FAQ', 'FAQ-depart', { titre: '', questions: [] })],
  contact: [b('Titre', 'Titre-depart', { surtitre: 'Contact', titre: 'Nous contacter', sousTitre: '', alignement: 'centre' }), b('Coordonnees', 'Coordonnees-depart'), b('Contact', 'Contact-depart', { titre: 'Écrivez-nous' })],
  blog: [b('Titre', 'Titre-depart', { surtitre: 'Blogue', titre: 'Notre univers', sousTitre: '', alignement: 'centre' }), b('ListeBlog', 'Blog-depart', { surtitre: '', titre: '' })],
  libre: [b('Titre', 'Titre-depart', { surtitre: '', titre: 'Votre titre', sousTitre: 'Cette page est libre : ajoutez les blocs que vous voulez.', alignement: 'centre' })],
  catalogue: ['CatalogueEntete', 'CatalogueOutils', 'CatalogueGrille'].map(t => b(t, `${t}-depart`)),
  produit: ['FicheFil', 'FicheGalerie', 'FicheEntete', 'FichePrix', 'FicheOptions', 'FicheAchat', 'FicheReassurance', 'FichePartage', 'FicheOnglets', 'FicheQuestions', 'FicheSimilaires'].map(t => b(t, `${t}-depart`)),
};

export interface PageBoutique { content: BlocPage[]; }
export interface BoutiquePerso { root: { props: ReglagesBoutique }; pages: Record<NomPage, PageBoutique>; inscription: any; }

// Complète les blocs d'une page enregistrée. Jamais enregistrée : page de départ. Enregistrée sans bloc : elle reste vide.
function completerBlocs(page: any, nom: NomPage): PageBoutique {
  if (!page || !Array.isArray(page.content)) return { content: PAGES_DEPART[nom].map(x => ({ type: x.type, props: { ...defautDuBloc(x.type), ...x.props } })) };
  const content: BlocPage[] = [];
  page.content.forEach((bloc: any, i: number) => {
    const type = bloc && bloc.type;
    if (typeof type !== 'string' || BLOCS_PAR_PAGE[nom].indexOf(type) < 0) return;
    const defaut = defautDuBloc(type);
    if (!defaut) return;
    const props: any = { ...defaut, ...(bloc.props || {}) };
    // Les listes (photos, éléments, questions...) doivent rester des listes
    Object.keys(defaut).forEach(k => { if (Array.isArray(defaut[k]) && !Array.isArray(props[k])) props[k] = []; });
    props.id = props.id || `${type}-${i}`;
    content.push({ type: type as any, props });
  });
  // La fiche produit et le catalogue ne restent jamais vides : sans bloc, on remet la mise en page de départ
  if ((nom === 'produit' || nom === 'catalogue') && content.length === 0) return { content: PAGES_DEPART[nom].map(x => ({ type: x.type, props: { ...defautDuBloc(x.type), ...x.props } })) };
  return { content };
}

// ─── Inscription (mêmes réglages que les autres boutiques) ───
export interface ChampInsc { id: string; type: 'text' | 'email' | 'tel' | 'select' | 'textarea' | 'checkbox'; label: string; placeholder?: string; options?: string[]; requis?: boolean; }
export const INSC_DEF = {
  titre: 'Créer un compte', sousTitre: '', boutonTexte: 'Créer mon compte',
  messageSuccesTitre: 'Compte créé avec succès !', messageSuccesTexte: 'Vous pouvez maintenant vous connecter.',
  libelles: { prenom: 'Prénom', nom: 'Nom', email: 'Courriel', mot_de_passe: 'Mot de passe', confirmation: 'Confirmez le mot de passe' },
  telephone: { mode: 'cache' }, adresse: { mode: 'obligatoire' }, infolettre: { affiche: false, texte: 'Je veux recevoir les nouveautés par courriel' },
  age: { affiche: true, minimum: 16, texte: 'Je déclare avoir {age} ans ou + (consentement parental pour les mineurs)' },
  termes: { affiche: true, texte: "J'accepte les termes et conditions de la boutique", url: '' },
};
export function fusionInsc(brut: any) {
  const x = brut && typeof brut === 'object' ? brut : {};
  const sous = (k: 'libelles' | 'telephone' | 'adresse' | 'infolettre' | 'age' | 'termes') => ({ ...INSC_DEF[k], ...(x[k] && typeof x[k] === 'object' ? x[k] : {}) });
  return { ...INSC_DEF, ...x, libelles: sous('libelles'), telephone: sous('telephone'), adresse: sous('adresse'), infolettre: sous('infolettre'), age: sous('age'), termes: sous('termes'), champs: (Array.isArray(x.champs) ? x.champs : []) as ChampInsc[] };
}

// Complète ce qui est enregistré (partiel ou absent) avec les valeurs par défaut
export function completerBoutique(brut: any): BoutiquePerso {
  const src = brut && typeof brut === 'object' ? brut : {};
  const props: any = src.root && src.root.props && typeof src.root.props === 'object' ? src.root.props : {};
  const r = completer(REGLAGES_BOUTIQUE_DEFAUT, props);
  if (!Array.isArray(props.menuLiens) || !props.menuLiens.length) r.menuLiens = MENU_DEFAUT;
  const f = props.footer && typeof props.footer === 'object' ? props.footer : {};
  r.footer = { ...PIED_DEFAUT, ...f, reseaux: { ...PIED_DEFAUT.reseaux, ...(f.reseaux || {}) }, politiques: { ...PIED_DEFAUT.politiques, ...(f.politiques || {}) }, colonnes: Array.isArray(f.colonnes) ? f.colonnes : PIED_DEFAUT.colonnes };
  const pages: any = {};
  NOMS_PAGES.forEach(n => { pages[n] = completerBlocs(src.pages && src.pages[n], n); });
  return { root: { props: r }, pages, inscription: fusionInsc(src.inscription) };
}

// Adresse (liste de pages du site) → identifiant de page du template
export const PAGE_VERS_ID: Record<string, string> = { accueil: 'accueil', catalogue: 'catalogue', offres: 'offres', encheres: 'encheres', blog: 'blog', faq: 'faq', apropos: 'a-propos', contact: 'contact', libre: 'libre' };

// ─── Produits et articles (formes lues du serveur) + exemples de démonstration ───
export interface Produit {
  id: number; titre: string; prix: number; prix_promo?: number | null;
  offre_fin?: string | null;   // add-on « Offres du jour »
  photo_principale?: string; emoji?: string; photos?: string[]; description?: string;
  stock?: number; categorie?: string; sku?: string; marque?: string;
  note_moyenne?: number; nb_avis?: number;
  variantes?: { nom: string; valeurs?: string[]; prix?: number | string | null; stock?: number | string | null }[];
  date_parution?: string | null;   // add-on « Parution future »
  paliers?: { qte_min: number; type: 'pourcentage' | 'fixe'; valeur: number; variante: string | null }[];   // add-on « Prix par palier »
  enchere?: { fin: string; mise: number; nb_mises: number; decalage?: number } | null;   // add-on « Enchères »
}
export interface ArticleBlog {
  id: number; titre: string; slug: string; resume?: string;
  photo?: string; auteur?: string; date_publication?: string; categorie?: string;
  contenu?: string; tags?: string[]; vues?: number;
}
export const px = (n: number): string => Number(n || 0).toFixed(2).replace('.', ',') + ' $';

// Produits d'exemple : affichés tant que la boutique n'a aucune vraie annonce (et dans l'éditeur)
export const PRODUITS_DEMO: Produit[] = [
  { id: 1, titre: 'Montre Édition Limitée', prix: 299.99, prix_promo: 249.99, stock: 5, categorie: 'Accessoires', note_moyenne: 4.8, nb_avis: 124, description: 'Montre de luxe avec boîtier en acier inoxydable et cadran saphir. Étanche 50m. Garantie 2 ans.', photo_principale: '' },
  { id: 2, titre: 'Sac Cuir Véritable', prix: 189.99, stock: 12, categorie: 'Maroquinerie', note_moyenne: 4.9, nb_avis: 87, description: 'Sac en cuir pleine fleur tanné végétal. Doublure en suède. Fabriqué à la main.', photo_principale: '' },
  { id: 3, titre: 'Parfum Signature', prix: 149.99, stock: 20, categorie: 'Beauté', note_moyenne: 4.7, nb_avis: 203, description: 'Eau de parfum 100ml. Notes de tête: bergamote. Notes de cœur: rose, jasmin.', photo_principale: '' },
  { id: 4, titre: 'Coffret Soins Premium', prix: 89.99, prix_promo: 69.99, stock: 8, categorie: 'Beauté', note_moyenne: 4.6, nb_avis: 56, description: 'Coffret de 5 produits de soin visage haut de gamme.', photo_principale: '' },
  { id: 5, titre: 'Ceinture Cuir Italien', prix: 119.99, stock: 15, categorie: 'Maroquinerie', note_moyenne: 4.8, nb_avis: 41, description: 'Ceinture en cuir de veau italien. Boucle en laiton doré.', photo_principale: '' },
  { id: 6, titre: 'Portefeuille Slim', prix: 79.99, stock: 25, categorie: 'Maroquinerie', note_moyenne: 4.7, nb_avis: 92, description: 'Portefeuille ultra-mince en cuir de veau. 6 emplacements cartes.', photo_principale: '' },
  { id: 7, titre: 'Chapeau Fedora', prix: 59.99, stock: 10, categorie: 'Accessoires', note_moyenne: 4.5, nb_avis: 34, description: 'Chapeau fedora en laine feutrée. Ruban en soie.', photo_principale: '' },
  { id: 8, titre: 'Écharpe Cachemire', prix: 199.99, prix_promo: 159.99, stock: 7, categorie: 'Mode', note_moyenne: 4.9, nb_avis: 67, description: 'Écharpe 100% cachemire mongolien. Tissage fait main.', photo_principale: '' },
];