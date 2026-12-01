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

export type TypeBloc = 'Titre' | 'TexteImage' | 'Galerie' | 'Services' | 'Horaires' | 'Temoignages' | 'FAQ' | 'Video' | 'Contact' | 'Reservation' | 'Abonnement' | 'Sponsors';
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
export const BLOCS_DEFAUT: {
  Titre: PropsTitre; TexteImage: PropsTexteImage; Galerie: PropsGalerie;
  Services: PropsServices; Horaires: PropsHoraires; Temoignages: PropsTemoignages; FAQ: PropsFAQ; Video: PropsVideo;
  Contact: PropsContact; Reservation: PropsSectionAddon; Abonnement: PropsSectionAddon; Sponsors: PropsSponsors;
} = {
  Titre: { surtitre: '', titre: 'Votre titre', sousTitre: '', alignement: 'centre' },
  TexteImage: { titre: 'Votre titre', texte: 'Présentez ici votre entreprise, un produit ou un service.', photoUrl: '', photoAlt: '', position: 'droite', boutonTexte: '', boutonLien: '' },
  Galerie: { titre: 'Galerie', photos: [] },
  Services: { titre: 'Services et prix', introduction: '', services: [] },
  Horaires: { titre: 'Heures d’ouverture', jours: ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'].map(jour => ({ jour, heures: '' })), note: '' },
  // Aucun témoignage d'exemple : seuls de vrais commentaires de clients doivent paraître
  Temoignages: { titre: 'Témoignages', temoignages: [] },
  FAQ: { titre: 'Questions fréquentes', questions: [] },
  Video: { titre: 'En vidéo', lien: '', legende: '' },
  Contact: { titre: 'Nous joindre', introduction: '', boutonTexte: 'Envoyer', confirmation: 'Merci, nous vous répondrons bientôt.' },
  Reservation: { surtitre: 'Disponibilités', titre: 'Réservez en ligne' },
  Abonnement: { surtitre: 'Forfaits', titre: 'Nos abonnements' },
  Sponsors: { titre: 'Nos partenaires' },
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
    if (type === 'Galerie') return rempli(p.photos, 'url');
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
  if (!page || !Array.isArray(page.content)) return PAGE_DEPART;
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