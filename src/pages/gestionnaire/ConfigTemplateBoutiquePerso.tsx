// CHEMIN : src/pages/gestionnaire/ConfigTemplateBoutiquePerso.tsx
// e-Vend Studio — Éditeur de la « Boutique personnalisée » (boutique-perso).
// Un onglet par page (Accueil, À propos, FAQ, Contact, Blogue, Page libre) : on glisse des blocs, comme la Page personnalisée des vitrines.
// Plus : « Réglages » (couleurs, polices, menu, bannière, pied de page) et « Inscription ».
// Les pages panier, compte, connexion, inscription (la page elle-même) et politiques ne changent jamais.
// ⚠️ Un nouveau bloc ou champ doit aussi être ajouté dans services/nettoyage_boutique_perso.js, sinon il disparaît à l'enregistrement.

import { useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Puck } from '@puckeditor/core';
import type { Config, Data } from '@puckeditor/core';
import '@puckeditor/core/no-external.css';
import { Champ, Liste, ModalePhotos, styleBouton, styleChamp, televerser } from './CadreEditeurVitrine';
import type { OutilsPhoto } from './CadreEditeurVitrine';
import { barre, ChampImage, ChampLien, choix, CHAMPS_FORMAT, CHAMPS_SECTION, coche, CONFIG, COULEURS_EDITEUR, couleurObl, ECRANS, fond, FRANCAIS, listeChamp, OutilsContext, photo, texte, usePuckPage } from './ConfigTemplatePagePerso';
import { useLargeur, voile } from '../../templates/communVitrine';
import { adressePolices, AUCUN_ADDON, couleurSuivante, policeCSS } from '../../templates/pagePersoCommun';
import type { BlocPage } from '../../templates/pagePersoCommun';
import { ContextePage, CSS_SECTIONS, cssMenu, cssTypo } from '../../templates/BlocsPagePerso';
import { ContexteBoutique, DONNEES_VIDES, RenduBlocBoutique } from '../../templates/BlocsBoutiquePerso';
import { BLOCS_BOUTIQUE_DEFAUT, BLOCS_CATALOGUE_DEFAUT, BLOCS_FICHE_DEFAUT, BLOCS_PAR_PAGE, completerBoutique, defautDuBloc, PAGES_SITE, paletteBoutique, POLITIQUES_PIED, REGLAGES_BOUTIQUE_DEFAUT, RESEAUX } from '../../templates/boutiquePersoCommun';
import type { BoutiquePerso, ColonnePied, LienMenu, LienPied, NomPage, ReglagesBoutique } from '../../templates/boutiquePersoCommun';

const API = '/api';
const MAX_BLOCS = 30;   // même limite que le serveur

// ─── CHAMPS DES BLOCS DE LA BOUTIQUE ──────────────────────────────────────────

const CIBLES: [string, string][] = [...PAGES_SITE, ['url', 'Adresse web (lien externe)']];
const lienChamp = (label: string): any => ({ type: 'custom', label, render: ({ value, onChange }: any) => <ChampLien valeur={value || ''} onChange={onChange} label={label} aide="Adresse web seulement." /> });
const COMMUN = { ...CHAMPS_FORMAT, ...CHAMPS_SECTION };

function ChampMembres({ valeur, onChange }: { valeur: any[]; onChange: (v: any[]) => void }) {
  return (
    <div>
      <span style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#333', marginBottom: 8 }}>Membres ({valeur.length} / 12)</span>
      <Liste<any> elements={valeur} onChange={onChange} vide={{ prenom: '', poste: '', photoUrl: '' }} ajouter="+ Ajouter un membre" max={12}
        rendu={(m, maj) => (
          <>
            <Champ label="Prénom" valeur={m.prenom || ''} max={60} onChange={v => maj({ prenom: v })} />
            <Champ label="Poste" valeur={m.poste || ''} max={80} onChange={v => maj({ poste: v })} />
            <ChampImage label="Photo (facultative)" valeur={m.photoUrl || ''} onChange={v => maj({ photoUrl: v })} />
          </>
        )} />
    </div>
  );
}

// Même nettoyage que la Page personnalisée : n'affiche que les réglages utiles au choix fait
function epurer(c: any, retirerSelon?: (p: any, retirer: string[]) => void): any {
  c.resolveFields = (data: any, o: any) => {
    const f = { ...o.fields };
    const p = data.props || {};
    const retirer: string[] = [];
    if (retirerSelon) retirerSelon(p, retirer);
    if (!p.apparition || p.apparition === 'aucune') retirer.push('apparitionVitesse');
    if (!p.titrePerso) retirer.push('titrePolice', 'titreTaille', 'titrePoids', 'titreItalique', 'titreSouligne', 'titreCouleur');
    if (!p.textePerso) retirer.push('textePolice', 'texteTaille', 'textePoids', 'texteItalique', 'texteSouligne', 'texteCouleur', 'texteInterligne');
    retirer.forEach(k => { delete f[k]; });
    return f;
  };
  return c;
}

const rendu = (type: string) => (props: any) => <BlocEditeurBoutique type={type} props={props} />;

const BLOCS_EDITEUR: Record<string, any> = {
  HeroBoutique: epurer({
    label: 'Bannière d’accueil',
    fields: {
      surtitre: texte('Petit texte au-dessus', 80), titre: texte('Titre', 150), slogan: texte('Texte sous le titre', 300, 3),
      bouton1Texte: texte('Bouton 1 : texte', 40), bouton1Cible: choix('Bouton 1 : mène à', CIBLES), bouton1Url: lienChamp('Bouton 1 : adresse web'),
      bouton2Texte: texte('Bouton 2 : texte', 40), bouton2Cible: choix('Bouton 2 : mène à', CIBLES), bouton2Url: lienChamp('Bouton 2 : adresse web'),
      photoUrl: photo('Photo de fond (facultative)'), photoAlt: texte('Description de la photo (accessibilité)', 150),
      voile: barre('Voile sombre sur la photo', 0, 90, 50, ' %'),
      hauteur: choix('Hauteur', [['grand', 'Grande'], ['moyen', 'Moyenne'], ['petit', 'Petite'], ['ecran', 'Plein écran']]),
      alignement: choix('Alignement du texte', [['centre', 'Centré'], ['gauche', 'À gauche']]),
      etincelles: coche('Petites étincelles animées (sans photo)'),
      ...COMMUN,
    },
    defaultProps: BLOCS_BOUTIQUE_DEFAUT.HeroBoutique, render: rendu('HeroBoutique'),
  }, (p, r) => { if (p.bouton1Cible !== 'url') r.push('bouton1Url'); if (p.bouton2Cible !== 'url') r.push('bouton2Url'); if (!p.photoUrl) r.push('voile', 'photoAlt'); }),
  ProduitsVedette: epurer({
    label: 'Produits en vedette',
    fields: {
      surtitre: texte('Petit texte au-dessus', 80), titre: texte('Titre', 150), boutonTexte: texte('Texte du bouton « voir tout » (vide = aucun)', 40),
      source: choix('Produits montrés', [['recents', 'Les plus récents'], ['promo', 'Les produits en solde'], ['categorie', 'Une catégorie']]),
      categorie: texte('Catégorie (nom exact)', 60),
      nombre: barre('Nombre de produits', 1, 12, 8, ''),
      colonnes: choix('Colonnes (ordinateur)', [['4', '4 colonnes'], ['3', '3 colonnes'], ['2', '2 colonnes']]),
      afficherPrix: coche('Afficher le prix'), afficherStock: coche('Afficher « Plus que X ! »'),
      ...COMMUN,
    },
    defaultProps: BLOCS_BOUTIQUE_DEFAUT.ProduitsVedette, render: rendu('ProduitsVedette'),
  }, (p, r) => { if (p.source !== 'categorie') r.push('categorie'); }),
  Categories: epurer({
    label: 'Catégories',
    fields: { surtitre: texte('Petit texte au-dessus', 80), titre: texte('Titre', 150), style: choix('Style', [['pilules', 'Pilules'], ['cartes', 'Cartes avec photo']]), ...COMMUN },
    defaultProps: BLOCS_BOUTIQUE_DEFAUT.Categories, render: rendu('Categories'),
  }),
  Avantages: epurer({
    label: 'Avantages (livraison, retours...)',
    fields: {
      surtitre: texte('Petit texte au-dessus', 80), titre: texte('Titre (facultatif)', 150), style: choix('Style', [['bandeau', 'Bandeau'], ['cartes', 'Cartes']]),
      elements: listeChamp('Avantages', '+ Ajouter un avantage', 6, { ico: '', titre: '', desc: '' }, [['ico', 'Icône (un emoji)', 8], ['titre', 'Titre', 80], ['desc', 'Description', 160, 2]]),
      ...COMMUN,
    },
    defaultProps: BLOCS_BOUTIQUE_DEFAUT.Avantages, render: rendu('Avantages'),
  }),
  Infolettre: epurer({
    label: 'Infolettre (add-on)',
    fields: { surtitre: texte('Petit texte au-dessus', 80), titre: texte('Titre', 150), texte: texte('Texte', 300, 3), ...COMMUN },
    defaultProps: BLOCS_BOUTIQUE_DEFAUT.Infolettre, render: rendu('Infolettre'),
  }),
  ListeBlog: epurer({
    label: 'Articles du blogue',
    fields: {
      surtitre: texte('Petit texte au-dessus', 80), titre: texte('Titre', 150), nombre: barre('Nombre d’articles', 1, 12, 6, ''),
      colonnes: choix('Colonnes (ordinateur)', [['3', '3 colonnes'], ['2', '2 colonnes'], ['4', '4 colonnes']]),
      afficherAuteur: coche('Afficher l’auteur'), afficherDate: coche('Afficher la date'), ...COMMUN,
    },
    defaultProps: BLOCS_BOUTIQUE_DEFAUT.ListeBlog, render: rendu('ListeBlog'),
  }),
  Chiffres: epurer({
    label: 'Chiffres clés',
    fields: { titre: texte('Titre (facultatif)', 150), elements: listeChamp('Chiffres', '+ Ajouter un chiffre', 6, { nb: '', label: '' }, [['nb', 'Chiffre (ex. 500+)', 20], ['label', 'Texte', 60]]), ...COMMUN },
    defaultProps: BLOCS_BOUTIQUE_DEFAUT.Chiffres, render: rendu('Chiffres'),
  }),
  Equipe: epurer({
    label: 'Équipe',
    fields: {
      surtitre: texte('Petit texte au-dessus', 80), titre: texte('Titre', 150),
      membres: { type: 'custom', label: 'Membres', render: ({ value, onChange }: any) => <ChampMembres valeur={value || []} onChange={onChange} /> },
      ...COMMUN,
    },
    defaultProps: BLOCS_BOUTIQUE_DEFAUT.Equipe, render: rendu('Equipe'),
  }),
  Coordonnees: epurer({
    label: 'Coordonnées et carte',
    fields: {
      titre: texte('Titre', 150), adresse: texte('Adresse', 200, 2), telephone: texte('Téléphone', 40), courriel: texte('Courriel affiché', 120), heures: texte('Heures d’ouverture', 120, 2),
      afficherCarte: coche('Afficher une carte'),
      urlCarte: texte('Adresse de la carte intégrée', 1000, 3, 'Google Maps ou OpenStreetMap, lien « Intégrer » seulement.'),
      ...COMMUN,
    },
    defaultProps: BLOCS_BOUTIQUE_DEFAUT.Coordonnees, render: rendu('Coordonnees'),
  }, (p, r) => { if (!p.afficherCarte) r.push('urlCarte'); }),
  Contact: epurer({
    label: 'Formulaire de contact',
    fields: {
      titre: texte('Titre', 150), introduction: texte('Introduction (facultative)', 500, 3), boutonTexte: texte('Texte du bouton', 40), confirmation: texte('Message après l’envoi', 200, 2),
      ...COMMUN,
    },
    defaultProps: defautDuBloc('Contact'), render: rendu('Contact'),
  }),
};

// ─── Blocs de la fiche produit ────────────────────────────────────────────────
// Pas de fond ni d'espacement : ils se placent dans une colonne (gauche, droite) ou sur toute la largeur.
// Les add-ons (enchères, offres, personnalisation, avis, questions, paliers) y apparaissent seulement s'ils sont actifs.
const COLONNE = (defaut: string) => choix('Emplacement', [['gauche', 'Colonne de gauche'], ['droite', 'Colonne de droite'], ['pleine', 'Toute la largeur']]);
const TAILLES: [string, string][] = [['petit', 'Petite'], ['moyen', 'Moyenne'], ['grand', 'Grande']];
const ficheBloc = (label: string, fields: any, type: string, colonnes = true): any => ({
  label, fields: colonnes ? { colonne: COLONNE(''), ...fields } : fields, defaultProps: BLOCS_FICHE_DEFAUT[type], render: rendu(type),
});
const BLOCS_FICHE_EDITEUR: Record<string, any> = {
  FicheFil: ficheBloc('Fil d’Ariane (Accueil › Catalogue › …)', {}, 'FicheFil', false),
  FicheGalerie: ficheBloc('Galerie de photos', { ratio: choix('Forme de la photo', [['carre', 'Carrée'], ['portrait', 'Portrait'], ['paysage', 'Paysage']]), afficherZoom: coche('Zoom au clic'), afficherMiniatures: coche('Petites photos sous la grande'), afficherSolde: coche('Étiquette SOLDE') }, 'FicheGalerie'),
  FicheEntete: ficheBloc('Titre du produit', { afficherCategorie: coche('Afficher la catégorie'), afficherMarque: coche('Afficher la marque'), afficherAvis: coche('Afficher la note (add-on Avis)'), taille: choix('Taille du titre', TAILLES) }, 'FicheEntete'),
  FichePrix: ficheBloc('Prix et stock', { taille: choix('Taille du prix', TAILLES), afficherStock: coche('Afficher le stock'), afficherSku: coche('Afficher le code (SKU)') }, 'FichePrix'),
  FicheOptions: ficheBloc('Options et quantité', { afficherQuantite: coche('Afficher le choix de quantité') }, 'FicheOptions'),
  FicheAchat: ficheBloc('Bouton « Ajouter au panier » (+ enchères et offres)', { boutonTexte: texte('Texte du bouton', 40), boutonCouleur: fond('Couleur du bouton', 'Couleur des boutons de la boutique', '#c9a96e') }, 'FicheAchat'),
  FicheReassurance: ficheBloc('Réassurance (livraison, retours…)', { elements: listeChamp('Points forts', '+ Ajouter un point', 5, { ico: '', texte: '' }, [['ico', 'Icône (un emoji)', 8], ['texte', 'Texte', 120]]) }, 'FicheReassurance'),
  FichePartage: ficheBloc('Boutons de partage', {}, 'FichePartage'),
  FicheOnglets: ficheBloc('Onglets (description, avis, livraison)', {
    afficherAvis: coche('Onglet « Avis » (add-on Avis)'), afficherLivraison: coche('Onglet « Livraison »'),
    livraisonInfos: listeChamp('Infos de livraison', '+ Ajouter une info', 6, { ico: '', titre: '', delai: '', info: '' }, [['ico', 'Icône (un emoji)', 8], ['titre', 'Titre', 80], ['delai', 'Délai', 80], ['info', 'Précision', 200, 2]]),
  }, 'FicheOnglets', false),
  FicheQuestions: ficheBloc('Questions sur le produit (add-on)', {}, 'FicheQuestions', false),
  FicheSimilaires: ficheBloc('Produits similaires', { surtitre: texte('Petit texte au-dessus', 80), titre: texte('Titre', 150), nombre: barre('Nombre de produits', 1, 8, 4, '') }, 'FicheSimilaires', false),
};
Object.keys(BLOCS_FICHE_EDITEUR).forEach(k => { BLOCS_EDITEUR[k] = BLOCS_FICHE_EDITEUR[k]; });

// ─── Blocs du catalogue ───────────────────────────────────────────────────────
const BLOCS_CATALOGUE_EDITEUR: Record<string, any> = {
  CatalogueEntete: { label: 'Titre du catalogue', fields: { surtitre: texte('Petit texte au-dessus', 80), titre: texte('Titre', 150) }, defaultProps: BLOCS_CATALOGUE_DEFAUT.CatalogueEntete, render: rendu('CatalogueEntete') },
  CatalogueOutils: {
    label: 'Recherche, tri et filtres',
    fields: { afficherRecherche: coche('Barre de recherche'), afficherTri: coche('Choix du tri'), afficherVue: coche('Vue grille / liste'), afficherColonnes: coche('Choix du nombre de colonnes (ordinateur)'), afficherFiltres: coche('Bouton « Filtres »') },
    defaultProps: BLOCS_CATALOGUE_DEFAUT.CatalogueOutils, render: rendu('CatalogueOutils'),
  },
  CatalogueGrille: {
    label: 'Grille de produits',
    fields: {
      colonnes: choix('Colonnes au départ (ordinateur)', [['3', '3 colonnes'], ['2', '2 colonnes'], ['4', '4 colonnes']]),
      afficherFiltres: coche('Panneau de filtres (catégories, prix)'), afficherCompteur: coche('Nombre de produits'),
      afficherPrix: coche('Afficher le prix'), afficherStock: coche('Afficher « Plus que X ! »'),
      videTitre: texte('Titre quand il n’y a aucun produit', 100), videTexte: texte('Texte quand il n’y a aucun produit', 200),
    },
    defaultProps: BLOCS_CATALOGUE_DEFAUT.CatalogueGrille, render: rendu('CatalogueGrille'),
  },
};
Object.keys(BLOCS_CATALOGUE_EDITEUR).forEach(k => { BLOCS_EDITEUR[k] = BLOCS_CATALOGUE_EDITEUR[k]; });

// Une section dans l'éditeur : elle a besoin de la couleur du bloc qui la suit
function BlocEditeurBoutique({ type, props }: { type: string; props: any }) {
  const content = usePuckPage(s => s.appState.data.content) as any[];
  const { reglages } = useContext(ContextePage);
  const i = content.findIndex(c => c && c.props && c.props.id === props.id);
  return <RenduBlocBoutique type={type} props={props} suivantFond={couleurSuivante(i >= 0 ? content[i + 1] : undefined, reglages)} />;
}

// ─── APERÇU DU SITE (menu, bannière, pied de page) ────────────────────────────

const ARTICLES_EXEMPLE = [1, 2, 3].map(n => ({ id: n, titre: 'Titre d’un article', slug: `exemple-${n}`, resume: 'Exemple : les articles de votre blogue s’affichent ici.', auteur: 'Vous', date_publication: '2026-01-15T12:00:00Z' }));

function libelleLien(l: LienMenu, r: ReglagesBoutique): string {
  return l.libelle.trim() || (l.page === 'libre' ? (r.libreTitre || 'Page libre') : ((PAGES_SITE.filter(x => x[0] === l.page)[0] || ['', ''])[1]));
}

function ApercuBoutique({ r, contenu, children }: { r: ReglagesBoutique; contenu: BlocPage[]; children: React.ReactNode }) {
  const { racine, largeur } = useLargeur();
  const mobile = largeur <= 768;
  const pal = paletteBoutique(r);
  const urlPolices = adressePolices(r, contenu);
  const f = r.footer;
  const liens = r.menuLiens.filter(l => l.visible && !(l.page === 'libre' && !r.libreActive) && l.page !== 'offres' && l.page !== 'encheres');   // offres et enchères : seulement s'il y en a, sur le vrai site
  const logoOk = /^(https?:\/\/|\/)/.test(r.logoUrl || '');
  const reseaux = Object.keys(f.reseaux).filter(k => f.reseaux[k]);
  const donnees = useMemo(() => ({ ...DONNEES_VIDES, reglages: r, palette: pal, articles: ARTICLES_EXEMPLE, demo: true, vendeurId: 0 }), [r, pal.cp, pal.fond]);
  return (
    <div ref={racine} className="pp" style={{ fontFamily: policeCSS(r.police), background: pal.fond, color: pal.texte }}>
      {!!urlPolices && <link rel="stylesheet" href={urlPolices} />}
      <style>{`
        :where(.pp) *, :where(.pp) *::before, :where(.pp) *::after { margin: 0; padding: 0; box-sizing: border-box; }
        .pp button { font-family: inherit; }
        .pp .pp-lien { background: none; border: none; cursor: pointer; font-family: inherit; }
        body { margin: 0; background: ${pal.fond}; }
        ${cssMenu(r)}
        ${cssTypo(r)}
        ${CSS_SECTIONS}
        ${COULEURS_EDITEUR}
      `}</style>
      {r.tickerAfficher && !!r.tickerTexte && (
        <div style={{ background: r.tickerFond, borderBottom: `1px solid ${pal.bord}`, overflow: 'hidden', height: 36, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap' }}>
          <span style={{ fontSize: 11, fontWeight: 600, color: /^#[0-9a-fA-F]{6}$/.test(r.tickerCouleur) ? r.tickerCouleur : pal.cp, letterSpacing: '0.1em', paddingLeft: 16 }}>{r.tickerTexte}</span>
        </div>
      )}
      <div style={{ borderBottom: `1px solid ${pal.bord}`, padding: mobile ? '0 16px' : '0 24px', height: 70, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <div style={{ minWidth: 0 }}>
          {logoOk ? <img src={r.logoUrl} alt={r.nom} style={{ height: r.logoHauteur, maxWidth: '40vw', objectFit: 'contain', display: 'block' }} />
            : <div><div style={{ fontSize: 18, fontWeight: 800, letterSpacing: '0.08em' }}>{r.nom}</div>{r.slogan && <div style={{ fontSize: 9, color: pal.cp, letterSpacing: '0.15em', textTransform: 'uppercase', marginTop: 2 }}>{r.slogan}</div>}</div>}
        </div>
        {!mobile && <div style={{ display: 'flex', gap: 4, minWidth: 0, overflow: 'hidden', whiteSpace: 'nowrap' }}>{liens.map((l, i) => <span key={i} className="pp-lien" style={{ padding: '8px 14px', fontSize: 13, fontWeight: 500, color: pal.texte }}>{libelleLien(l, r)}</span>)}</div>}
        <div style={{ display: 'flex', gap: 8, fontSize: 16, flexShrink: 0 }}><span>🔑</span><span>🛒</span>{mobile && <span style={{ fontSize: 22 }}>☰</span>}</div>
      </div>
      <ContexteBoutique.Provider value={donnees}>
        <ContextePage.Provider value={{ reglages: r, mobile, edition: true, addons: AUCUN_ADDON }}>
          <div style={{ minHeight: 240, position: 'relative' }}>
            {contenu.length === 0 && (
              <div style={{ position: 'absolute', inset: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: 16, border: `2px dashed ${voile(pal.texte, '55')}`, borderRadius: 10, fontSize: 15, color: voile(pal.texte, '99'), pointerEvents: 'none' }}>
                Glissez un bloc ici depuis la liste « Blocs »
              </div>
            )}
            {children}
          </div>
        </ContextePage.Provider>
      </ContexteBoutique.Provider>
      <div style={{ padding: '36px 24px 20px', background: pal.pied, color: pal.piedTexte, borderTop: `1px solid ${pal.bord}` }}>
        <div style={{ display: 'grid', gridTemplateColumns: mobile ? '1fr' : '1.5fr 1fr 1fr 1fr', gap: 24, marginBottom: 20 }}>
          <div><div style={{ fontSize: 20, fontWeight: 900 }}>{f.nomBoutique || r.nom}</div>{f.slogan && <p style={{ fontSize: 13, opacity: 0.6, marginTop: 8 }}>{f.slogan}</p>}{reseaux.length > 0 && <p style={{ fontSize: 12, opacity: 0.6, marginTop: 8 }}>{reseaux.join(' · ')}</p>}</div>
          {f.colonnes.map((c, i) => (c.titre || c.liens.length) ? (
            <div key={i}><div style={{ fontSize: 11, fontWeight: 700, color: pal.cp, textTransform: 'uppercase', letterSpacing: '0.15em', marginBottom: 12 }}>{c.titre}</div>
              {c.liens.filter(l => l.libelle).map((l, k) => <div key={k} style={{ fontSize: 13, opacity: 0.6, marginBottom: 8 }}>{l.libelle}</div>)}</div>
          ) : null)}
        </div>
        <div style={{ fontSize: 11, opacity: 0.5 }}>Pied de page automatique : infolettre, politiques légales et « Propulsé par ».</div>
      </div>
    </div>
  );
}

function RacinePuck({ children, ...props }: any) {
  const content = usePuckPage(s => s.appState.data.content) as BlocPage[];
  const r = completerBoutique({ root: { props } }).root.props;
  return <ApercuBoutique r={r} contenu={content}>{children}</ApercuBoutique>;
}

// Configuration de Puck pour une page : seulement les blocs permis sur cette page
function configPage(nom: NomPage): Config<any> {
  const components: Record<string, any> = {};
  const liste = BLOCS_PAR_PAGE[nom];
  // Les blocs propres à la boutique d'abord, puis les blocs libres
  Object.keys(BLOCS_EDITEUR).filter(t => liste.indexOf(t) >= 0).concat(liste.filter(t => !BLOCS_EDITEUR[t])).forEach(t => {
    if (BLOCS_EDITEUR[t]) components[t] = BLOCS_EDITEUR[t];
    else if ((CONFIG.components as any)[t]) components[t] = (CONFIG.components as any)[t];
  });
  return { root: { fields: {}, defaultProps: {}, render: (p: any) => <RacinePuck {...p} /> }, components } as any;
}
const CONFIGS: Partial<Record<NomPage, Config<any>>> = {};
const configDe = (nom: NomPage): Config<any> => CONFIGS[nom] || (CONFIGS[nom] = configPage(nom));

// ─── RÉGLAGES (couleurs, polices, menu, bannière, pied de page) ──────────────

function ChampDef({ def, valeur, onChange }: { def: any; valeur: any; onChange: (v: any) => void }) {
  if (def.type === 'select') {
    return (
      <label style={{ display: 'block', marginBottom: 12 }}>
        <span style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#333', marginBottom: 5 }}>{def.label}</span>
        <select value={valeur ?? ''} onChange={e => onChange(e.target.value)} style={styleChamp}>{def.options.map((o: any) => <option key={o.value} value={o.value}>{o.label}</option>)}</select>
      </label>
    );
  }
  if (def.type === 'custom') return <div style={{ marginBottom: 12 }}>{def.render({ value: valeur, onChange })}</div>;
  return null;
}

function Groupe({ titre, ouvert, children }: { titre: string; ouvert?: boolean; children: React.ReactNode }) {
  return (
    <details open={ouvert} style={{ borderBottom: '1px solid #eee', padding: '4px 0' }}>
      <summary style={{ cursor: 'pointer', padding: '10px 0', fontSize: 13, fontWeight: 800, color: '#1a1a1a' }}>{titre}</summary>
      <div style={{ padding: '4px 0 12px' }}>{children}</div>
    </details>
  );
}

const D = {
  nom: texte('Nom de la boutique', 100), slogan: texte('Slogan (sous le nom)', 100), logoUrl: photo('Logo (facultatif)'), logoHauteur: barre('Hauteur du logo', 20, 80, 40, ' px'),
  couleurPrincipale: couleurObl('Couleur principale (accents, boutons)', REGLAGES_BOUTIQUE_DEFAUT.couleurPrincipale),
  couleurPrincipale2: couleurObl('2e couleur des boutons dégradés', REGLAGES_BOUTIQUE_DEFAUT.couleurPrincipale2),
  boutonsDegrade: coche('Boutons en dégradé (sinon couleur unie)'),
  couleurTexteBouton: couleurObl('Texte des boutons', REGLAGES_BOUTIQUE_DEFAUT.couleurTexteBouton),
  couleurFond: couleurObl('Fond de la page', REGLAGES_BOUTIQUE_DEFAUT.couleurFond),
  couleurTexte: couleurObl('Texte', REGLAGES_BOUTIQUE_DEFAUT.couleurTexte),
  couleurTexteDoux: couleurObl('Texte secondaire', REGLAGES_BOUTIQUE_DEFAUT.couleurTexteDoux),
  couleurCartes: couleurObl('Fond des cartes (produits, articles...)', REGLAGES_BOUTIQUE_DEFAUT.couleurCartes),
  couleurBordures: couleurObl('Bordures', REGLAGES_BOUTIQUE_DEFAUT.couleurBordures),
  couleurPromo: couleurObl('Prix en solde et étiquettes SOLDE', REGLAGES_BOUTIQUE_DEFAUT.couleurPromo),
  couleurSecondaire: couleurObl('Fond du pied de page', REGLAGES_BOUTIQUE_DEFAUT.couleurSecondaire),
  tickerAfficher: coche('Afficher la bannière défilante du haut'), tickerTexte: texte('Texte de la bannière défilante', 200, 2),
  tickerVitesse: choix('Vitesse', [['moyenne', 'Moyenne'], ['lente', 'Lente'], ['rapide', 'Rapide']]),
  tickerFond: couleurObl('Fond de la bannière', REGLAGES_BOUTIQUE_DEFAUT.tickerFond), tickerCouleur: fond('Couleur du texte de la bannière', 'Couleur principale', '#c9a96e'),
  libreActive: coche('Activer la « Page libre » (elle apparaît dans le menu)'), libreTitre: texte('Nom de la page libre dans le menu', 40),
};
const CH = (CONFIG as any).root.fields as Record<string, any>;

function EditeurLiensMenu({ liens, onChange }: { liens: LienMenu[]; onChange: (l: LienMenu[]) => void }) {
  return (
    <div>
      <span style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#333', marginBottom: 2 }}>Liens du menu ({liens.length} / 9)</span>
      <span style={{ display: 'block', fontSize: 11, color: '#888', marginBottom: 8 }}>« Offres du jour » et « Enchères » n’apparaissent que s’il y en a. Nom vide = nom d’origine.</span>
      <Liste<LienMenu> elements={liens} onChange={onChange} vide={{ page: 'accueil', libelle: '', visible: true }} ajouter="+ Ajouter un lien" max={9}
        rendu={(l, maj) => (
          <>
            <ChampDef def={choix('Mène à', PAGES_SITE)} valeur={l.page} onChange={v => maj({ page: v })} />
            <Champ label="Nom affiché" valeur={l.libelle} max={40} onChange={v => maj({ libelle: v })} />
            <ChampDef def={coche('Visible dans le menu')} valeur={l.visible} onChange={v => maj({ visible: v })} />
          </>
        )} />
    </div>
  );
}

function EditeurColonnes({ colonnes, onChange }: { colonnes: ColonnePied[]; onChange: (c: ColonnePied[]) => void }) {
  return (
    <div>
      <span style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#333', marginBottom: 2 }}>Colonnes de liens ({colonnes.length} / 3)</span>
      <span style={{ display: 'block', fontSize: 11, color: '#888', marginBottom: 8 }}>Les pages légales que vous avez rédigées s’ajoutent seules dans la 3e colonne.</span>
      <Liste<ColonnePied> elements={colonnes} onChange={onChange} vide={{ titre: '', liens: [] }} ajouter="+ Ajouter une colonne" max={3}
        rendu={(c, maj) => (
          <>
            <Champ label="Titre de la colonne" valeur={c.titre} max={40} onChange={v => maj({ titre: v })} />
            <Liste<LienPied> elements={c.liens} onChange={l => maj({ liens: l })} vide={{ libelle: '', cible: 'accueil', url: '' }} ajouter="+ Ajouter un lien" max={8}
              rendu={(l, majL) => (
                <>
                  <Champ label="Texte du lien" valeur={l.libelle} max={40} onChange={v => majL({ libelle: v })} />
                  <ChampDef def={choix('Mène à', CIBLES)} valeur={l.cible} onChange={v => majL({ cible: v })} />
                  {l.cible === 'url' && <ChampLien valeur={l.url} onChange={v => majL({ url: v })} label="Adresse web" aide="Adresse web seulement." />}
                </>
              )} />
          </>
        )} />
    </div>
  );
}

function PanneauReglages({ r, maj }: { r: ReglagesBoutique; maj: (p: Partial<ReglagesBoutique>) => void }) {
  const val = (k: string) => (r as any)[k];
  const un = (k: string, def: any) => <ChampDef key={k} def={def} valeur={val(k)} onChange={v => maj({ [k]: v } as any)} />;
  const f = r.footer;
  const majPied = (p: any) => maj({ footer: { ...f, ...p } });
  // Réglages des effets du menu : seulement ceux de l'effet coché
  const effets = (CONFIG.root as any).resolveFields({ props: r }, { fields: CH }) as Record<string, any>;
  const clesMenu = Object.keys(CH).filter(k => k.indexOf('menu') === 0 && effets[k]);
  return (
    <div>
      <Groupe titre="🏷️ Identité" ouvert>
        {['nom', 'slogan', 'logoUrl', 'logoHauteur'].map(k => un(k, (D as any)[k]))}
      </Groupe>
      <Groupe titre="🎨 Couleurs">
        {['couleurPrincipale', 'couleurPrincipale2', 'boutonsDegrade', 'couleurTexteBouton', 'couleurFond', 'couleurTexte', 'couleurTexteDoux', 'couleurCartes', 'couleurBordures', 'couleurPromo', 'couleurSecondaire'].map(k => un(k, (D as any)[k]))}
      </Groupe>
      <Groupe titre="🔤 Polices et boutons">
        {['police', 'policeTitres', 'boutonsPoids', 'boutonsMajuscules'].map(k => un(k, CH[k]))}
      </Groupe>
      <Groupe titre="📢 Bannière défilante du haut">
        {['tickerAfficher', 'tickerTexte', 'tickerVitesse', 'tickerFond', 'tickerCouleur'].map(k => un(k, (D as any)[k]))}
      </Groupe>
      <Groupe titre="🧭 Menu">
        <EditeurLiensMenu liens={r.menuLiens} onChange={l => maj({ menuLiens: l })} />
        <div style={{ height: 12 }} />
        {['libreActive', 'libreTitre'].map(k => un(k, (D as any)[k]))}
        <p style={{ fontSize: 12, fontWeight: 700, color: '#333', margin: '14px 0 8px' }}>Effets au survol des liens</p>
        {clesMenu.map(k => un(k, CH[k]))}
      </Groupe>
      <Groupe titre="🦶 Pied de page">
        <Champ label="Nom de la boutique (vide = le nom de l’identité)" valeur={f.nomBoutique} max={100} onChange={v => majPied({ nomBoutique: v })} />
        <Champ label="Slogan" valeur={f.slogan} max={150} onChange={v => majPied({ slogan: v })} />
        <ChampDef def={fond('Fond du pied de page', 'Couleur du pied de page des couleurs', '#050505')} valeur={f.couleurFond} onChange={v => majPied({ couleurFond: v })} />
        <ChampDef def={fond('Couleur du texte', 'Automatique', '#ffffff')} valeur={f.couleurTexte} onChange={v => majPied({ couleurTexte: v })} />
        <EditeurColonnes colonnes={f.colonnes} onChange={c => majPied({ colonnes: c })} />
        <p style={{ fontSize: 12, fontWeight: 700, color: '#333', margin: '14px 0 8px' }}>Réseaux sociaux (adresse web)</p>
        {RESEAUX.map(([k, nom]) => <ChampLien key={k} valeur={f.reseaux[k] || ''} label={nom} aide="Laissez vide pour ne rien afficher." onChange={v => majPied({ reseaux: { ...f.reseaux, [k]: v } })} />)}
        <p style={{ fontSize: 12, fontWeight: 700, color: '#333', margin: '14px 0 8px' }}>Pages légales montrées (seulement si rédigées)</p>
        {POLITIQUES_PIED.map(([k, nom]) => <ChampDef key={k} def={coche(nom)} valeur={f.politiques[k] !== false} onChange={v => majPied({ politiques: { ...f.politiques, [k]: v } })} />)}
      </Groupe>
    </div>
  );
}

// ─── INSCRIPTION ──────────────────────────────────────────────────────────────

const MODES: [string, string][] = [['cache', 'Caché'], ['facultatif', 'Facultatif'], ['obligatoire', 'Obligatoire']];

function PanneauInscription({ ins, maj }: { ins: any; maj: (p: any) => void }) {
  const sous = (cle: string, p: any) => maj({ [cle]: { ...ins[cle], ...p } });
  return (
    <div style={{ maxWidth: 560, margin: '0 auto', padding: 16 }}>
      <p style={{ fontSize: 13, color: '#666', marginTop: 0 }}>Textes et champs de la page « Créer un compte ». La page elle-même (mise en page, sécurité) ne change pas.</p>
      <Champ label="Titre" valeur={ins.titre} max={100} onChange={v => maj({ titre: v })} />
      <Champ label="Sous-titre (facultatif)" valeur={ins.sousTitre} max={200} onChange={v => maj({ sousTitre: v })} />
      <Champ label="Texte du bouton" valeur={ins.boutonTexte} max={60} onChange={v => maj({ boutonTexte: v })} />
      <Champ label="Message de succès : titre" valeur={ins.messageSuccesTitre} max={120} onChange={v => maj({ messageSuccesTitre: v })} />
      <Champ label="Message de succès : texte" valeur={ins.messageSuccesTexte} max={300} lignes={2} onChange={v => maj({ messageSuccesTexte: v })} />
      <Groupe titre="Noms des champs" ouvert>
        {([['prenom', 'Prénom'], ['nom', 'Nom'], ['email', 'Courriel'], ['mot_de_passe', 'Mot de passe'], ['confirmation', 'Confirmation du mot de passe']] as [string, string][]).map(([k, nom]) =>
          <Champ key={k} label={nom} valeur={ins.libelles[k] || ''} max={80} onChange={v => sous('libelles', { [k]: v })} />)}
      </Groupe>
      <Groupe titre="Téléphone et adresse" ouvert>
        <ChampDef def={choix('Téléphone', MODES)} valeur={ins.telephone.mode} onChange={v => sous('telephone', { mode: v })} />
        <ChampDef def={choix('Adresse', [['obligatoire', 'Obligatoire'], ['facultatif', 'Facultatif'], ['cache', 'Cachée']])} valeur={ins.adresse.mode} onChange={v => sous('adresse', { mode: v })} />
      </Groupe>
      <Groupe titre="Cases à cocher" ouvert>
        <ChampDef def={coche('Proposer l’infolettre')} valeur={ins.infolettre.affiche} onChange={v => sous('infolettre', { affiche: v })} />
        <Champ label="Texte de l’infolettre" valeur={ins.infolettre.texte} max={200} onChange={v => sous('infolettre', { texte: v })} />
        <ChampDef def={coche('Confirmer l’âge')} valeur={ins.age.affiche} onChange={v => sous('age', { affiche: v })} />
        <label style={{ display: 'block', marginBottom: 12 }}><span style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#333', marginBottom: 5 }}>Âge minimum</span>
          <input type="number" min={1} max={99} value={ins.age.minimum} onChange={e => sous('age', { minimum: Math.max(1, Math.min(99, Math.round(Number(e.target.value) || 16))) })} style={{ ...styleChamp, width: 100 }} /></label>
        <Champ label="Texte de l’âge" valeur={ins.age.texte} max={250} lignes={2} aide="{age} est remplacé par l’âge minimum." onChange={v => sous('age', { texte: v })} />
        <ChampDef def={coche('Accepter les termes et conditions')} valeur={ins.termes.affiche} onChange={v => sous('termes', { affiche: v })} />
        <Champ label="Texte des termes" valeur={ins.termes.texte} max={200} onChange={v => sous('termes', { texte: v })} />
        <ChampLien valeur={ins.termes.url || ''} label="Lien des termes (facultatif)" aide="Adresse web seulement." onChange={v => sous('termes', { url: v })} />
      </Groupe>
      <Groupe titre="Champs supplémentaires">
        <Liste<any> elements={ins.champs} onChange={c => maj({ champs: c })} max={10} ajouter="+ Ajouter un champ"
          vide={{ id: '', type: 'text', label: '', placeholder: '', options: [], requis: false }}
          rendu={(c, m) => (
            <>
              <Champ label="Titre du champ" valeur={c.label || ''} max={120} onChange={v => m({ label: v })} />
              <ChampDef def={choix('Type', [['text', 'Texte court'], ['textarea', 'Texte long'], ['email', 'Courriel'], ['tel', 'Téléphone'], ['select', 'Liste de choix'], ['checkbox', 'Case à cocher']])} valeur={c.type} onChange={v => m({ type: v })} />
              {c.type !== 'checkbox' && c.type !== 'select' && <Champ label="Texte d’aide dans le champ" valeur={c.placeholder || ''} max={120} onChange={v => m({ placeholder: v })} />}
              {c.type === 'select' && <Champ label="Choix (un par ligne)" valeur={(c.options || []).join('\n')} lignes={4} onChange={v => m({ options: v.split('\n').slice(0, 30).map((o: string) => o.slice(0, 100)) })} />}
              <ChampDef def={coche('Obligatoire')} valeur={c.requis === true} onChange={v => m({ requis: v })} />
            </>
          )} />
      </Groupe>
    </div>
  );
}

// ─── L'ÉDITEUR ────────────────────────────────────────────────────────────────

type Onglet = NomPage | 'reglages' | 'inscription';
const ONGLETS: [Onglet, string][] = [['accueil', 'Accueil'], ['apropos', 'À propos'], ['faq', 'FAQ'], ['contact', 'Contact'], ['blog', 'Blogue'], ['libre', 'Page libre'], ['catalogue', 'Catalogue'], ['produit', 'Fiche produit'], ['reglages', '🎨 Réglages'], ['inscription', '👤 Inscription']];

// Identifiants uniques pour les champs d'inscription ajoutés (le serveur les valide encore)
function normaliser(b: BoutiquePerso): BoutiquePerso {
  const vus: Record<string, boolean> = {};
  const champs = (b.inscription.champs || []).map((c: any) => {
    let id = typeof c.id === 'string' && /^[A-Za-z0-9_-]{1,60}$/.test(c.id) && !vus[c.id] ? c.id : '';
    while (!id || vus[id]) id = `champ_${Math.random().toString(36).slice(2, 10)}`;
    vus[id] = true;
    return { ...c, id };
  });
  return { ...b, inscription: { ...b.inscription, champs } };
}
const empreinte = (b: BoutiquePerso) => JSON.stringify(completerBoutique({ ...b, inscription: { ...b.inscription, champs: (b.inscription.champs || []).map((c: any) => ({ ...c, id: '' })) } }));

export default function ConfigTemplateBoutiquePerso({ vendeurId }: { vendeurId: string }) {
  const B = useRef<BoutiquePerso | null>(null);
  const enregistree = useRef('');
  const [pret, setPret] = useState(false);
  const [erreurChargement, setErreurChargement] = useState(false);
  const [essai, setEssai] = useState(0);
  const [onglet, setOnglet] = useState<Onglet>('accueil');
  const [montage, setMontage] = useState(0);   // change quand on change d'onglet : Puck repart des données à jour
  const [, rafraichir] = useState(0);
  const [etat, setEtat] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [modifie, setModifie] = useState(false);
  const [message, setMessage] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const [choisir, setChoisir] = useState<((url: string) => void) | null>(null);
  const [aide, setAide] = useState(true);

  // Tant que le chargement n'a pas réussi, rien ne peut être enregistré (sinon les pages de départ écraseraient le vrai contenu).
  useEffect(() => {
    let annule = false;
    setPret(false); setErreurChargement(false);
    fetch(`${API}/studio/sites/${vendeurId}`, { headers: { Authorization: `Bearer ${localStorage.getItem('token') || ''}` }, credentials: 'include' })
      .then(async r => { if (r.status === 404) return null; if (!r.ok) throw new Error(); return r.json(); })
      .then(site => {
        if (annule) return;
        const b = completerBoutique(site && site.config && site.config.boutiquePerso);
        B.current = b; enregistree.current = empreinte(b);
        setModifie(false); setPret(true); setMontage(n => n + 1);
      })
      .catch(() => { if (!annule) setErreurChargement(true); });
    return () => { annule = true; };
  }, [vendeurId, essai]);

  useEffect(() => {
    if (!modifie) return;
    const avertir = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', avertir);
    return () => window.removeEventListener('beforeunload', avertir);
  }, [modifie]);

  const outils = useMemo<OutilsPhoto>(() => ({
    envoyer: async f => {
      setMessage(''); setEnvoi(true);
      try { return await televerser(vendeurId, f); }
      catch (e) { setMessage(e instanceof Error ? e.message : 'Le téléversement a échoué.'); return null; }
      finally { setEnvoi(false); }
    },
    mesPhotos: appliquer => setChoisir(() => appliquer),
  }), [vendeurId]);

  const verifier = () => {
    if (!B.current) return;
    const change = empreinte(B.current) !== enregistree.current;
    setModifie(change);
    if (change) { setEtat('idle'); setMessage(''); }
  };
  const majReglages = (p: Partial<ReglagesBoutique>) => { if (!B.current) return; B.current = { ...B.current, root: { props: { ...B.current.root.props, ...p } } }; rafraichir(n => n + 1); verifier(); };
  const majInscription = (p: any) => { if (!B.current) return; B.current = { ...B.current, inscription: { ...B.current.inscription, ...p } }; rafraichir(n => n + 1); verifier(); };
  const surChangementPage = (nom: NomPage) => (d: Data) => {
    if (!B.current) return;
    B.current = { ...B.current, pages: { ...B.current.pages, [nom]: { content: (d.content || []) as any } } };
    verifier();
  };
  const aller = (o: Onglet) => { setOnglet(o); setMontage(n => n + 1); };

  const sauvegarder = async () => {
    if (!B.current) return;
    const b = normaliser(B.current);
    const trop = (Object.keys(b.pages) as NomPage[]).filter(n => b.pages[n].content.length > MAX_BLOCS)[0];
    if (trop) { setMessage(`Maximum ${MAX_BLOCS} blocs par page : retirez-en dans « ${(ONGLETS.filter(o => o[0] === trop)[0] || [0, trop])[1]} ».`); return; }
    setMessage(''); setEtat('saving');
    try {
      const res = await fetch(`${API}/studio/sites/${vendeurId}/config`, {
        method: 'PUT', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token') || ''}` },
        credentials: 'include', body: JSON.stringify({ config: { boutiquePerso: b } }),
      });
      if (!res.ok) {
        const corps = await res.json().catch(() => null);
        throw new Error(res.status === 401 ? 'Votre session a expiré : reconnectez-vous.' : res.status === 413 ? 'La boutique est trop grosse : retirez des blocs ou des textes.' : corps?.message || corps?.error || 'L’enregistrement a échoué.');
      }
      B.current = b;
      enregistree.current = empreinte(b);
      setModifie(false); setEtat('saved');
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'L’enregistrement a échoué.');
      setEtat('error');
    }
  };

  const donneesPage = useMemo(() => {
    if (!B.current || onglet === 'reglages' || onglet === 'inscription') return null;
    return { root: { props: B.current.root.props }, content: B.current.pages[onglet].content } as any;
  }, [onglet, montage, pret]);

  if (!pret || !B.current) {
    return (
      <div style={{ padding: 40, textAlign: 'center', fontFamily: "'Inter', sans-serif", color: '#666' }}>
        {!erreurChargement ? 'Chargement de votre boutique…' : (
          <>
            <p>Impossible de charger votre boutique. Rien n’a été modifié.</p>
            <button type="button" style={styleBouton} onClick={() => setEssai(n => n + 1)}>Réessayer</button>
          </>
        )}
      </div>
    );
  }
  const r = B.current.root.props;
  const accueil = B.current.pages.accueil.content;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 130px)', minHeight: 560, fontFamily: "'Inter', sans-serif", background: '#fff', color: '#1a1a1a' }}>
      <style>{COULEURS_EDITEUR}</style>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', padding: '8px 12px', background: '#1a1a1a', flexShrink: 0 }}>
        <span role="status" style={{ fontSize: 12, color: message ? '#fca5a5' : modifie ? '#fbbf24' : '#bbb' }}>
          {message || (modifie ? 'Modifications non enregistrées' : 'Choisissez une page, glissez un bloc, puis cliquez dessus pour le modifier.')}
        </span>
        <button type="button" onClick={sauvegarder} disabled={etat === 'saving' || envoi}
          style={{ ...styleBouton, marginLeft: 'auto', border: 'none', color: '#fff', background: etat === 'saved' ? '#16a34a' : etat === 'error' ? '#dc2626' : '#a8873f' }}>
          {etat === 'saving' ? 'Enregistrement…' : etat === 'saved' ? '✓ Enregistré' : etat === 'error' ? '✕ Erreur, réessayer' : 'Enregistrer'}
        </button>
      </div>

      <div role="tablist" style={{ display: 'flex', gap: 6, flexWrap: 'wrap', padding: '8px 12px', background: '#f6f0e3', borderBottom: '1px solid #e6d6b6', flexShrink: 0 }}>
        {ONGLETS.map(([id, nom]) => (
          <button key={id} type="button" role="tab" aria-selected={onglet === id} onClick={() => aller(id)}
            style={{ ...styleBouton, border: `1.5px solid ${onglet === id ? '#a8873f' : '#e5e7eb'}`, background: onglet === id ? '#a8873f' : '#fff', color: onglet === id ? '#fff' : '#333' }}>{nom}</button>
        ))}
      </div>

      {aide && (onglet !== 'reglages' && onglet !== 'inscription') && (
        <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', padding: '9px 12px', background: '#faf6ee', borderBottom: '1px solid #e6d6b6', color: '#5f4c24', fontSize: 13, lineHeight: 1.5, flexShrink: 0 }}>
          <span aria-hidden="true">💡</span>
          <span style={{ flex: 1, minWidth: 0 }}>
            <strong>Comment faire :</strong> glissez un bloc de la liste <strong>« Blocs »</strong> (à gauche) dans la page, puis cliquez dessus pour le modifier. Les produits et articles montrés ici sont des exemples. Dans « Fiche produit », chaque bloc a un emplacement (colonne de gauche, de droite ou toute la largeur) : ici ils s’empilent, sur le site ils se placent côte à côte. Dans « Catalogue », les blocs s’empilent de haut en bas : titre, outils, grille. Panier, compte et connexion ne changent pas.
          </span>
          <button type="button" aria-label="Fermer l’aide" onClick={() => setAide(false)} style={{ ...styleBouton, border: 'none', background: 'transparent', padding: '0 6px' }}>✕</button>
        </div>
      )}

      <div style={{ flex: 1, minHeight: 0, overflow: 'hidden' }}>
        <OutilsContext.Provider value={outils}>
          {onglet === 'reglages' && (
            <div style={{ display: 'flex', flexWrap: 'wrap', height: '100%', overflowY: 'auto' }}>
              <div style={{ flex: '0 0 400px', maxWidth: '100%', padding: 14, boxSizing: 'border-box' }}><PanneauReglages r={r} maj={majReglages} /></div>
              <div style={{ flex: '1 1 420px', minWidth: 0, borderLeft: '1px solid #eee' }}>
                <ApercuBoutique r={r} contenu={accueil}>
                  {accueil.map((b, i) => <div key={b.props.id} style={{ pointerEvents: 'none' }}><RenduBlocBoutique type={b.type} props={b.props} suivantFond={couleurSuivante(accueil[i + 1], r)} /></div>)}
                </ApercuBoutique>
              </div>
            </div>
          )}
          {onglet === 'inscription' && <div style={{ height: '100%', overflowY: 'auto' }}><PanneauInscription ins={B.current.inscription} maj={majInscription} /></div>}
          {donneesPage && (
            <Puck key={`${onglet}-${montage}`} config={configDe(onglet as NomPage)} data={donneesPage} onChange={surChangementPage(onglet as NomPage)} dictionary={FRANCAIS} viewports={ECRANS}
              headerTitle={`Page : ${(ONGLETS.filter(o => o[0] === onglet)[0] || ['', ''])[1]}`} height="100%" />
          )}
        </OutilsContext.Provider>
      </div>

      {envoi && (
        <div role="alert" style={{ position: 'fixed', inset: 0, zIndex: 3100, background: 'rgba(0,0,0,.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 16, fontWeight: 700 }}>
          Envoi de la photo…
        </div>
      )}
      {choisir && (
        <OutilsContext.Provider value={outils}>
          <ModalePhotos gestionnaireId={vendeurId} onFermer={() => setChoisir(null)} onChoisir={url => { choisir(url); setChoisir(null); }} />
        </OutilsContext.Provider>
      )}
    </div>
  );
}