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
}

export interface PropsTitre { surtitre: string; titre: string; sousTitre: string; alignement: string; }
export interface PropsTexteImage { titre: string; texte: string; photoUrl: string; photoAlt: string; position: string; boutonTexte: string; boutonLien: string; }
export interface PhotoGalerie { url: string; legende: string; }
export interface PropsGalerie { titre: string; photos: PhotoGalerie[]; }

export type TypeBloc = 'Titre' | 'TexteImage' | 'Galerie';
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
};

// Champs d'un bloc fraîchement ajouté
export const BLOCS_DEFAUT: { Titre: PropsTitre; TexteImage: PropsTexteImage; Galerie: PropsGalerie } = {
  Titre: { surtitre: '', titre: 'Votre titre', sousTitre: '', alignement: 'centre' },
  TexteImage: { titre: 'Votre titre', texte: 'Présentez ici votre entreprise, un produit ou un service.', photoUrl: '', photoAlt: '', position: 'droite', boutonTexte: '', boutonLien: '' },
  Galerie: { titre: 'Galerie', photos: [] },
};

// Page de départ (photos de démonstration, modifiables)
export const PAGE_DEPART: PagePerso = {
  root: { props: REGLAGES_DEFAUT },
  content: [
    { type: 'Titre', props: { id: 'Titre-depart', surtitre: 'Bienvenue', titre: 'Votre titre principal', sousTitre: 'Dites en une phrase ce que vous faites et pour qui.', alignement: 'centre' } },
    { type: 'TexteImage', props: { id: 'TexteImage-depart', titre: 'À propos', texte: 'Présentez votre entreprise : votre histoire, votre savoir-faire et ce qui vous distingue.\n\nChaque texte et chaque photo se modifient.', photoUrl: pex(1646953), photoAlt: 'Photo de démonstration', position: 'droite', boutonTexte: '', boutonLien: '' } },
    { type: 'Galerie', props: { id: 'Galerie-depart', titre: 'En images', photos: [1775043, 302899, 2255801, 2253643, 4974914, 1646953].map(n => ({ url: pex(n, 800), legende: '' })) } },
  ],
};

// Complète une page enregistrée. Jamais enregistrée : page de départ. Enregistrée sans bloc : elle reste vide.
export function completerPage(page: any): PagePerso {
  if (!page || !Array.isArray(page.content)) return PAGE_DEPART;
  const content: BlocPage[] = [];
  page.content.forEach((b: any, i: number) => {
    const type = b && b.type;
    if (type !== 'Titre' && type !== 'TexteImage' && type !== 'Galerie') return;
    const defaut: any = BLOCS_DEFAUT[type as TypeBloc];
    const props: any = { ...defaut, ...(b.props || {}) };
    if (type === 'Galerie' && !Array.isArray(props.photos)) props.photos = [];
    props.id = props.id || `${type}-${i}`;
    content.push({ type, props });
  });
  return { root: { props: completer(REGLAGES_DEFAUT, page.root && page.root.props) }, content };
}

export function policeCSS(police: string): string {
  if (police === 'classique') return "'Playfair Display', Georgia, serif";
  if (police === 'manuscrite') return "'Dancing Script', cursive";
  return "'Inter', 'Helvetica Neue', sans-serif";
}

export function adressePolice(police: string): string {
  if (police === 'classique') return 'https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700&display=swap';
  if (police === 'manuscrite') return 'https://fonts.googleapis.com/css2?family=Dancing+Script:wght@600;700&display=swap';
  return 'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap';
}