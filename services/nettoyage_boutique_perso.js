// CHEMIN : services/nettoyage_boutique_perso.js
// e-Vend Studio — Protection de la « Boutique personnalisée » (sites.config.boutiquePerso, template boutique-perso) AVANT l'enregistrement.
// Liste FERMÉE, comme la Page personnalisée : seuls les pages, blocs et champs écrits ici sont conservés.
//   • Textes : utils/sanitize.js (aucune balise HTML).   • Liens : http et https seulement.   • Images : https, http ou « /... ».
//   • Couleurs : #RRGGBB seulement.   • Choix (police, style...) : valeurs prévues seulement.
//
// FORME ENREGISTRÉE :
//   boutiquePerso = {
//     root:        { props: réglages de toute la boutique (couleurs, polices, menu, bannière, pied de page) },
//     pages:       { accueil, apropos, faq, contact, blog, libre, catalogue, produit } → chacune { content: [blocs] },
//     inscription: réglages de la page d'inscription (même forme que les autres boutiques : lue par services/boutique_inscription.js)
//   }
//   Les pages panier, compte, connexion, inscription et politiques n'ont PAS de blocs : elles ne changent jamais.
//
// ⚠️ À CHAQUE NOUVEAU BLOC : l'ajouter dans BLOCS_BOUTIQUE (ou dans la liste de sa page), sinon il disparaît à l'enregistrement.
// ⚠️ Blocs fonctionnels : fiche produit (BLOCS_FICHE) et catalogue (BLOCS_CATALOGUE), plus bas.

'use strict';

const crypto = require('crypto');
const PP = require('./nettoyage_page_perso');
const { objet, liste, texte, choix, couleur, image, lien, entier } = PP.outils;

const MAX_OCTETS = 500 * 1024;   // toute la boutique (8 pages), photos exclues : seules leurs adresses comptent

// ── Réglages de toute la boutique ────────────────────────────────────────────
// Défaut sombre et doré (comme le Premium) ; tout est modifiable.
const COULEURS_BOUTIQUE = {
  couleurPrincipale: '#c9a96e',    // accents, boutons, liens
  couleurPrincipale2: '#e8c87a',   // 2e couleur du dégradé des boutons
  couleurSecondaire: '#050505',    // fond du pied de page
  couleurFond: '#0a0a0a',          // fond de la page
  couleurTexte: '#ffffff',
  couleurTexteBouton: '#000000',
  couleurCartes: '#1e1e1e',        // fond des cartes (produits, avis, colonnes...)
  couleurBordures: '#c9a96e',      // bordures (affichées en transparence)
  couleurTexteDoux: '#9a9a9a',     // textes secondaires
  couleurPromo: '#ef4444',         // prix en solde, étiquettes SOLDE
};

// Pages vers lesquelles un bouton ou un lien peut mener (toutes existent dans le site)
const PAGES_SITE = ['accueil', 'catalogue', 'offres', 'encheres', 'blog', 'faq', 'apropos', 'contact', 'libre'];
const CIBLES = [...PAGES_SITE, 'url'];   // « url » = adresse web écrite par le gestionnaire
const MAX_LIENS_MENU = 9;
const MAX_COLONNES_PIED = 3;
const MAX_LIENS_COLONNE = 8;
const RESEAUX = ['facebook', 'instagram', 'tiktok', 'twitter', 'youtube', 'linkedin', 'pinterest'];

// Carte intégrée : Google Maps ou OpenStreetMap seulement (jamais un site au choix dans un cadre)
function carte(v) {
  const t = lien(v);
  return /^https:\/\/(www\.google\.com\/maps\/embed|www\.openstreetmap\.org\/export\/embed\.html)/.test(t) ? t : '';
}

function reglagesBoutique(p) {
  const r = PP.reglages(p, COULEURS_BOUTIQUE);
  r.slogan = texte(p.slogan, 100);
  r.logoHauteur = entier(p.logoHauteur, 20, 80, 40);
  r.boutonsDegrade = p.boutonsDegrade !== false;
  // Bannière défilante du haut
  r.tickerAfficher = p.tickerAfficher !== false;
  r.tickerTexte = texte(p.tickerTexte, 200);
  r.tickerVitesse = choix(p.tickerVitesse, ['moyenne', 'lente', 'rapide']);
  r.tickerFond = couleur(p.tickerFond, '#0a0a0a');
  r.tickerCouleur = couleur(p.tickerCouleur, '');   // vide = couleur principale
  // Menu : l'ordre, le nom et la visibilité des liens
  r.libreActive = p.libreActive === true;
  r.libreTitre = texte(p.libreTitre, 40);
  r.menuLiens = liste(p.menuLiens, MAX_LIENS_MENU, (x) => ({ page: choix(x.page, PAGES_SITE), libelle: texte(x.libelle, 40), visible: x.visible !== false }));
  // Pied de page
  const f = objet(p.footer);
  r.footer = {
    nomBoutique: texte(f.nomBoutique, 100),
    slogan: texte(f.slogan, 150),
    couleurFond: couleur(f.couleurFond, ''),   // vide = couleur du pied de page des réglages
    couleurTexte: couleur(f.couleurTexte, ''),
    reseaux: Object.fromEntries(RESEAUX.map((k) => [k, lien(objet(f.reseaux)[k])])),
    colonnes: liste(f.colonnes, MAX_COLONNES_PIED, (c) => ({
      titre: texte(c.titre, 40),
      liens: liste(c.liens, MAX_LIENS_COLONNE, (l) => ({ libelle: texte(l.libelle, 40), cible: choix(l.cible, CIBLES), url: lien(l.url) })),
    })),
    politiques: Object.fromEntries(['afficherConditions', 'afficherConfidentialite', 'afficherRetours', 'afficherLivraison', 'afficherMentions', 'afficherCoordonnees'].map((k) => [k, objet(f.politiques)[k] !== false])),
    // « Propulsé par e-Vend Studio » n'est JAMAIS lu ici : il dépend de l'option Branding du gestionnaire (+2 $/mois)
  };
  return r;
}

// ── Inscription (réglages seulement : la page ne change pas) ──────────────────
// Même forme que services/boutique_inscription.js (DEFAUT). Le serveur la valide encore à chaque inscription.
const MODES = ['cache', 'facultatif', 'obligatoire'];
const LIBELLES_DEFAUT = { prenom: 'Prénom', nom: 'Nom', email: 'Courriel', mot_de_passe: 'Mot de passe', confirmation: 'Confirmez le mot de passe' };
function inscription(p) {
  const lib = objet(p.libelles);
  const age = objet(p.age);
  const termes = objet(p.termes);
  const infolettre = objet(p.infolettre);
  return {
    titre: texte(p.titre, 100),
    sousTitre: texte(p.sousTitre, 200),
    boutonTexte: texte(p.boutonTexte, 60),
    messageSuccesTitre: texte(p.messageSuccesTitre, 120),
    messageSuccesTexte: texte(p.messageSuccesTexte, 300),
    libelles: Object.fromEntries(Object.keys(LIBELLES_DEFAUT).map((k) => [k, texte(lib[k], 80) || LIBELLES_DEFAUT[k]])),   // jamais vides : le serveur s'en sert dans ses messages d'erreur
    telephone: { mode: choix(objet(p.telephone).mode, MODES) },
    adresse: { mode: choix(objet(p.adresse).mode, ['obligatoire', 'facultatif', 'cache']) },
    infolettre: { affiche: infolettre.affiche === true, texte: texte(infolettre.texte, 200) },
    age: { affiche: age.affiche !== false, minimum: entier(age.minimum, 1, 99, 16), texte: texte(age.texte, 250) },
    termes: { affiche: termes.affiche !== false, texte: texte(termes.texte, 200), url: lien(termes.url) },
    champs: liste(p.champs, 10, (c) => ({
      id: typeof c.id === 'string' && /^[A-Za-z0-9_-]{1,60}$/.test(c.id) ? c.id : `champ_${crypto.randomUUID().slice(0, 8)}`,
      type: choix(c.type, ['text', 'email', 'tel', 'select', 'textarea', 'checkbox']),
      label: texte(c.label, 120),
      placeholder: texte(c.placeholder, 120),
      options: Array.isArray(c.options) ? c.options.slice(0, 30).map((o) => texte(o, 100)).filter(Boolean) : [],
      requis: c.requis === true,
    })),
  };
}

// ── Blocs propres à la boutique ──────────────────────────────────────────────
const bouton = (p, n) => ({
  [`bouton${n}Texte`]: texte(p[`bouton${n}Texte`], 40),
  [`bouton${n}Cible`]: choix(p[`bouton${n}Cible`], CIBLES),
  [`bouton${n}Url`]: lien(p[`bouton${n}Url`]),
});

const BLOCS_BOUTIQUE = {
  HeroBoutique: (p) => ({
    surtitre: texte(p.surtitre, 80),
    titre: texte(p.titre, 150),
    slogan: texte(p.slogan, 300),
    ...bouton(p, 1),
    ...bouton(p, 2),
    photoUrl: image(p.photoUrl),
    photoAlt: texte(p.photoAlt, 150),
    voile: entier(p.voile, 0, 90, 50),
    hauteur: choix(p.hauteur, ['grand', 'moyen', 'petit', 'ecran']),
    alignement: choix(p.alignement, ['centre', 'gauche']),
    etincelles: p.etincelles !== false,
  }),
  ProduitsVedette: (p) => ({
    surtitre: texte(p.surtitre, 80),
    titre: texte(p.titre, 150),
    boutonTexte: texte(p.boutonTexte, 40),
    nombre: entier(p.nombre, 1, 12, 8),
    source: choix(p.source, ['recents', 'promo', 'categorie']),
    categorie: texte(p.categorie, 60),
    colonnes: choix(p.colonnes, ['4', '3', '2']),
    afficherPrix: p.afficherPrix !== false,
    afficherStock: p.afficherStock !== false,
  }),
  Categories: (p) => ({
    surtitre: texte(p.surtitre, 80),
    titre: texte(p.titre, 150),
    style: choix(p.style, ['pilules', 'cartes']),
  }),
  Avantages: (p) => ({
    surtitre: texte(p.surtitre, 80),
    titre: texte(p.titre, 150),
    style: choix(p.style, ['bandeau', 'cartes']),
    elements: liste(p.elements, 6, (x) => ({ ico: texte(x.ico, 8), titre: texte(x.titre, 80), desc: texte(x.desc, 160) })),
  }),
  // Add-on « Infolettre » : le bloc ne s'affiche que si l'add-on est actif (décidé par le site, jamais lu d'ici)
  Infolettre: (p) => ({
    surtitre: texte(p.surtitre, 80),
    titre: texte(p.titre, 150),
    texte: texte(p.texte, 300),
    boutonTexte: texte(p.boutonTexte, 40),
  }),
  ListeBlog: (p) => ({
    surtitre: texte(p.surtitre, 80),
    titre: texte(p.titre, 150),
    nombre: entier(p.nombre, 1, 12, 6),
    colonnes: choix(p.colonnes, ['3', '2', '4']),
    afficherAuteur: p.afficherAuteur !== false,
    afficherDate: p.afficherDate !== false,
  }),
  Chiffres: (p) => ({
    titre: texte(p.titre, 150),
    elements: liste(p.elements, 6, (x) => ({ nb: texte(x.nb, 20), label: texte(x.label, 60) })),
  }),
  Equipe: (p) => ({
    surtitre: texte(p.surtitre, 80),
    titre: texte(p.titre, 150),
    membres: liste(p.membres, 12, (x) => ({ prenom: texte(x.prenom, 60), poste: texte(x.poste, 80), photoUrl: image(x.photoUrl) })),
  }),
  Coordonnees: (p) => ({
    titre: texte(p.titre, 150),
    adresse: texte(p.adresse, 200),
    telephone: texte(p.telephone, 40),
    courriel: texte(p.courriel, 120),
    heures: texte(p.heures, 120),
    afficherCarte: p.afficherCarte === true,
    urlCarte: carte(p.urlCarte),
  }),
};

// ── Blocs fonctionnels de la fiche produit ───────────────────────────────────
// Pas de fond ni d'espacement de section : ils se placent dans une colonne (gauche, droite) ou sur toute la largeur (pleine).
// Les add-ons (enchères, offres, personnalisation, avis, questions, paliers) s'affichent seulement s'ils sont actifs : décidé par le site, jamais lu d'ici.
const COLONNES = ['gauche', 'droite', 'pleine'];
const colonne = (p, defaut) => (COLONNES.includes(p.colonne) ? p.colonne : defaut);
const BLOCS_FICHE = {
  FicheFil: (p) => ({ colonne: 'pleine' }),
  FicheGalerie: (p) => ({
    colonne: colonne(p, 'gauche'),
    afficherZoom: p.afficherZoom !== false,
    afficherMiniatures: p.afficherMiniatures !== false,
    afficherSolde: p.afficherSolde !== false,
    ratio: choix(p.ratio, ['carre', 'portrait', 'paysage']),
  }),
  FicheEntete: (p) => ({
    colonne: colonne(p, 'droite'),
    afficherCategorie: p.afficherCategorie !== false,
    afficherMarque: p.afficherMarque !== false,
    afficherAvis: p.afficherAvis !== false,
    taille: choix(p.taille, ['moyen', 'petit', 'grand']),
  }),
  FichePrix: (p) => ({
    colonne: colonne(p, 'droite'),
    afficherStock: p.afficherStock !== false,
    afficherSku: p.afficherSku !== false,
    taille: choix(p.taille, ['moyen', 'petit', 'grand']),
  }),
  FicheOptions: (p) => ({ colonne: colonne(p, 'droite'), afficherQuantite: p.afficherQuantite !== false }),
  FicheAchat: (p) => ({ colonne: colonne(p, 'droite'), boutonTexte: texte(p.boutonTexte, 40), boutonCouleur: couleur(p.boutonCouleur, '') }),
  FicheReassurance: (p) => ({ colonne: colonne(p, 'droite'), elements: liste(p.elements, 5, (x) => ({ ico: texte(x.ico, 8), texte: texte(x.texte, 120) })) }),
  FichePartage: (p) => ({ colonne: colonne(p, 'droite') }),
  FicheOnglets: (p) => ({
    colonne: 'pleine',
    afficherAvis: p.afficherAvis !== false,
    afficherLivraison: p.afficherLivraison !== false,
    livraisonInfos: liste(p.livraisonInfos, 6, (x) => ({ ico: texte(x.ico, 8), titre: texte(x.titre, 80), delai: texte(x.delai, 80), info: texte(x.info, 200) })),
  }),
  FicheQuestions: (p) => ({ colonne: 'pleine' }),
  FicheSimilaires: (p) => ({
    colonne: 'pleine',
    surtitre: texte(p.surtitre, 80),
    titre: texte(p.titre, 150),
    nombre: entier(p.nombre, 1, 8, 4),
  }),
};
const FICHE = Object.keys(BLOCS_FICHE);

// ── Blocs fonctionnels du catalogue ──────────────────────────────────────────
// Entête (titre), outils (recherche, tri, vue, colonnes, bouton filtres) et grille (filtres, compteur, produits). Toute la largeur, sans fond de section.
const BLOCS_CATALOGUE = {
  CatalogueEntete: (p) => ({ surtitre: texte(p.surtitre, 80), titre: texte(p.titre, 150) }),
  CatalogueOutils: (p) => ({
    afficherRecherche: p.afficherRecherche !== false,
    afficherTri: p.afficherTri !== false,
    afficherVue: p.afficherVue !== false,
    afficherColonnes: p.afficherColonnes !== false,
    afficherFiltres: p.afficherFiltres !== false,
  }),
  CatalogueGrille: (p) => ({
    afficherFiltres: p.afficherFiltres !== false,
    afficherCompteur: p.afficherCompteur !== false,
    colonnes: choix(p.colonnes, ['3', '2', '4']),
    afficherPrix: p.afficherPrix !== false,
    afficherStock: p.afficherStock !== false,
    videTitre: texte(p.videTitre, 100),
    videTexte: texte(p.videTexte, 200),
  }),
};
const CATALOGUE = Object.keys(BLOCS_CATALOGUE);

// ── Quels blocs sur quelle page ──────────────────────────────────────────────
// Blocs libres de la Page personnalisée réutilisés tels quels (les add-ons de vitrine — Réservation, Abonnement, Sponsors — n'en font pas partie)
const BLOCS_LIBRES = ['Titre', 'TexteImage', 'Galerie', 'Colonnes', 'Carrousel', 'Services', 'Horaires', 'Temoignages', 'FAQ', 'Video', 'Contact', 'Bandeau', 'Separateur'];
const BOUTIQUE_LIBRES = ['HeroBoutique', 'ProduitsVedette', 'Categories', 'Avantages', 'Infolettre', 'ListeBlog', 'Chiffres', 'Equipe', 'Coordonnees'];
const PAGE_LIBRE = [...BLOCS_LIBRES, ...BOUTIQUE_LIBRES];

const PAGES = {
  accueil: PAGE_LIBRE,
  apropos: PAGE_LIBRE,
  faq: PAGE_LIBRE,
  contact: PAGE_LIBRE,
  blog: PAGE_LIBRE,
  libre: PAGE_LIBRE,
  catalogue: [...BLOCS_LIBRES, ...CATALOGUE],
  produit: [...BLOCS_LIBRES.filter((t) => ['Titre', 'TexteImage', 'Video', 'Separateur', 'Bandeau'].includes(t)), ...FICHE],
};

const definition = (type) => (Object.prototype.hasOwnProperty.call(BLOCS_BOUTIQUE, type) ? BLOCS_BOUTIQUE[type] : Object.prototype.hasOwnProperty.call(BLOCS_FICHE, type) ? BLOCS_FICHE[type] : Object.prototype.hasOwnProperty.call(BLOCS_CATALOGUE, type) ? BLOCS_CATALOGUE[type] : Object.prototype.hasOwnProperty.call(PP.BLOCS, type) ? PP.BLOCS[type] : null);

function blocsDeLaPage(page, permis) {
  const ids = new Set();
  const content = [];
  for (const bloc of Array.isArray(objet(page).content) ? page.content : []) {
    if (content.length >= PP.MAX_BLOCS) break;
    const type = objet(bloc).type;
    if (typeof type !== 'string' || !permis.includes(type)) continue;
    const def = definition(type);
    if (!def) continue;
    const props = objet(bloc.props);
    let id = typeof props.id === 'string' && /^[A-Za-z0-9_-]{1,80}$/.test(props.id) ? props.id : '';
    if (!id || ids.has(id)) id = `${type}-${crypto.randomUUID()}`;
    ids.add(id);
    content.push({ type, props: { id, ...def(props), ...(type === 'Separateur' || type === 'Bandeau' || FICHE.includes(type) || CATALOGUE.includes(type) ? {} : PP.section(props)) } });
  }
  return { content };
}

function nettoyerBoutiquePerso(brut) {
  const source = objet(brut);
  const pages = {};
  for (const nom of Object.keys(PAGES)) pages[nom] = blocsDeLaPage(objet(source.pages)[nom], PAGES[nom]);
  return { root: { props: reglagesBoutique(objet(objet(source.root).props)) }, pages, inscription: inscription(objet(source.inscription)) };
}

// Vrai si la boutique reçue dépasse la limite : le serveur refuse alors, plutôt que de couper le contenu en silence
function boutiqueTropGrosse(brut) {
  return Buffer.byteLength(JSON.stringify(brut) || '', 'utf8') > MAX_OCTETS;
}

module.exports = { nettoyerBoutiquePerso, boutiqueTropGrosse, PAGES, PAGES_SITE, CIBLES, BLOCS_BOUTIQUE, BLOCS_FICHE, BLOCS_CATALOGUE };