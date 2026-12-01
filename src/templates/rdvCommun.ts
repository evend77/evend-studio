// CHEMIN : src/templates/rdvCommun.ts
// e-Vend Studio — Prise de rendez-vous (reservation-service) : types et contenu de départ.
// Contenu : sites.config.priseRdv (les anciens réglages « à plat » sont repris au chargement).
// Les règles de lecture doivent rester les mêmes que dans routes/rendezvous.js.

export interface ServiceRdv { id: string; nom: string; prix: string; duree: number; desc: string; }   // durée en minutes
export interface Employe { id: string; nom: string; joursConge: number[]; conges: string[]; }          // 0 = lundi ; dates « AAAA-MM-JJ »
export interface PlageHoraire { de: string; a: string; }                                              // « HH:MM »
export interface JourHoraire { ouvert: boolean; plages: PlageHoraire[]; }

export interface ConfigRdv {
  // Identité
  nomEntreprise: string; slogan: string; description: string; logoUrl: string; photoHeroUrl: string;
  // Style
  couleurPrincipale: string; couleurSecondaire: string; couleurFond: string; couleurTexte: string; couleurTexteBouton: string;
  police: string;
  // Contact
  adresse: string; ville: string; telephone: string; email: string; instagram: string; facebook: string; siteExterne: string;
  // Galerie
  galerie: { url: string; titre: string }[];
  // Sections
  aproposActif: boolean; servicesActif: boolean; galerieActif: boolean; contactActif: boolean;
  formulaireActif: boolean; abonnementsActifs: boolean; partenairesActifs: boolean;
  // Textes
  menuReserver: string; menuServices: string; menuContact: string; menuBouton: string; heroSurtitre: string; heroBouton: string;
  aproposSurtitre: string; servicesSurtitre: string; servicesTitre: string; galerieSurtitre: string; galerieTitre: string;
  resaSurtitre: string; titreSection: string; descriptionResa: string; mentionCourriel: string;
  etiquetteEmploye: string; peuImporte: string; boutonExterne: string;
  boutonConfirmer: string; succesTitre: string; boutonNouvelle: string; messageComplet: string;
  contactSurtitre: string; contactTitre: string;
  formulaireTitre: string; formulaireBouton: string; formulaireSuccesTitre: string; formulaireSuccesTexte: string;
  abonnementsSurtitre: string; abonnementsTitre: string; abonnementsAccent: string; partenairesTitre: string;
  // Réglés dans VITRINE → « Rendez-vous »
  services: ServiceRdv[];
  equipe: Employe[];
  horaires: JourHoraire[];     // 0 = lundi … 6 = dimanche
  fermetures: string[];
  delaiHeures: number;
  clientsSimultanes: number;   // utilisé seulement sans employé inscrit
  lienExterne: string;         // Calendly ou autre : remplace le formulaire
  messageConfirmation: string;
}

// Réglages gérés dans « Rendez-vous » ; le reste appartient à « Modifier mon site »
export const CLES_RDV = ['services', 'equipe', 'horaires', 'fermetures', 'delaiHeures', 'clientsSimultanes', 'lienExterne', 'messageConfirmation'] as const;

export const NOMS_JOURS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];

const photo = (id: number, w: number) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}`;
const jour = (): JourHoraire => ({ ouvert: true, plages: [{ de: '09:00', a: '17:00' }] });
const ferme = (): JourHoraire => ({ ouvert: false, plages: [] });
const HORAIRES_DEFAUT: JourHoraire[] = [ferme(), jour(), jour(), jour(), jour(), jour(), ferme()];

export const CONFIG_RDV_DEFAUT: ConfigRdv = {
  nomEntreprise: 'Mon Studio / Salon',
  slogan: 'Des services professionnels à votre portée',
  description: 'Prenez rendez-vous en ligne facilement. Notre équipe vous accueille avec plaisir.',
  logoUrl: '',
  photoHeroUrl: photo(3993449, 1600),
  couleurPrincipale: '#c9a96e', couleurSecondaire: '#1a1a1a', couleurFond: '#fafaf8', couleurTexte: '#1a1a1a', couleurTexteBouton: '#ffffff',
  police: 'classique',
  adresse: '1234 rue Saint-Denis', ville: 'Montréal, QC  H2X 3K6', telephone: '(514) 555-0123', email: 'bonjour@monstudio.ca',
  instagram: 'lepetitbistro', facebook: '', siteExterne: '',
  galerie: [
    { url: photo(1267320, 600), titre: 'Notre salon' },
    { url: photo(958545, 600), titre: 'Nos réalisations' },
    { url: photo(941861, 600), titre: 'Ambiance' },
  ],
  aproposActif: true, servicesActif: true, galerieActif: true, contactActif: true,
  formulaireActif: false, abonnementsActifs: true, partenairesActifs: true,
  menuReserver: 'Réserver', menuServices: 'Services', menuContact: 'Contact', menuBouton: 'Réserver maintenant',
  heroSurtitre: '💈 Service', heroBouton: 'Réserver maintenant →',
  aproposSurtitre: 'À propos', servicesSurtitre: 'Services', servicesTitre: 'Ce que nous offrons',
  galerieSurtitre: 'Galerie', galerieTitre: 'Découvrez notre ambiance',
  resaSurtitre: 'Réservation', titreSection: 'Prendre un rendez-vous',
  descriptionResa: 'Choisissez votre service et votre horaire.',
  mentionCourriel: 'Un courriel de confirmation vous sera envoyé immédiatement.',
  etiquetteEmploye: 'Avec qui', peuImporte: 'Peu importe', boutonExterne: 'Prendre rendez-vous en ligne →',
  boutonConfirmer: '✅ Confirmer la réservation', succesTitre: 'Réservation confirmée!', boutonNouvelle: 'Nouvelle réservation',
  messageComplet: 'Aucune heure disponible pour cette date. Essayez une autre date.',
  contactSurtitre: 'Contact', contactTitre: 'Nous joindre',
  formulaireTitre: 'Écrivez-nous', formulaireBouton: 'Envoyer', formulaireSuccesTitre: 'Message envoyé',
  formulaireSuccesTexte: 'Nous vous répondrons rapidement.',
  abonnementsSurtitre: 'Abonnements', abonnementsTitre: 'Devenez un', abonnementsAccent: 'habitué', partenairesTitre: 'Nos partenaires',
  services: [
    { id: 's1', nom: 'Coupe & Coiffure', prix: '55$', duree: 45, desc: 'Coupe, shampoing et mise en forme.' },
    { id: 's2', nom: 'Coloration', prix: '95$', duree: 90, desc: 'Coloration complète avec soin.' },
    { id: 's3', nom: 'Barbe', prix: '35$', duree: 30, desc: 'Taille et rasage traditionnel.' },
  ],
  equipe: [],
  horaires: HORAIRES_DEFAUT,
  fermetures: [],
  delaiHeures: 2,
  clientsSimultanes: 1,
  lienExterne: '',
  messageConfirmation: 'Merci! Votre réservation est confirmée.',
};

export const HEURE_VALIDE = /^([01]\d|2[0-3]):[0-5]\d$/;
export const enMinutes = (h: string) => Number(h.slice(0, 2)) * 60 + Number(h.slice(3, 5));
export const nouvelId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

export function dureeTexte(min: number): string {
  if (min < 120) return `${min} min`;
  const reste = min % 60;
  return `${Math.floor(min / 60)} h${reste ? ` ${String(reste).padStart(2, '0')}` : ''}`;
}

// « 45 min », « 1h30 », « 2 h » → minutes
export function minutesDe(v: unknown): number {
  if (typeof v === 'number' && v > 0) return Math.min(720, Math.max(5, Math.round(v)));
  const t = String(v || '').toLowerCase();
  const h = t.match(/(\d+)\s*h\s*(\d*)/);
  const n = h ? Number(h[1]) * 60 + Number(h[2] || 0) : parseInt(t, 10);
  return n > 0 ? Math.min(720, Math.max(5, n)) : 60;
}

export function lireConfigRdv(configSite: any): any {
  const c = configSite && typeof configSite === 'object' ? configSite : {};
  if (c.priseRdv && typeof c.priseRdv === 'object') return c.priseRdv;
  // Ancienne page de configuration : réglages « à plat » à la racine
  if (c.sousType !== 'service') return {};
  const a: any = {};
  ['nomEntreprise', 'slogan', 'description', 'logoUrl', 'photoHeroUrl', 'couleurPrincipale', 'couleurSecondaire', 'couleurFond', 'couleurTexte',
    'police', 'adresse', 'ville', 'telephone', 'email', 'instagram', 'facebook', 'siteExterne', 'titreSection', 'galerie'].forEach(k => {
    if (c[k] !== undefined) a[k] = c[k];
  });
  // Les anciens textes de départ promettaient un courriel : cette phrase est maintenant à part
  const sansPromesse = (t: unknown) => String(t || '').replace(/\s*(Confirmation (immédiate )?(par courriel)?\.|Un courriel de confirmation vous a été envoyé\.)/g, '').trim();
  if (c.descriptionResa !== undefined) a.descriptionResa = sansPromesse(c.descriptionResa);
  if (c.messageConfirmation !== undefined) a.messageConfirmation = sansPromesse(c.messageConfirmation);
  if (Array.isArray(c.service_services)) {
    a.services = c.service_services.map((s: any, i: number) => ({
      id: `s${i + 1}`, nom: String(s?.nom || ''), prix: String(s?.prix || ''), duree: minutesDe(s?.duree || c.dureeSlotMinutes), desc: String(s?.desc || ''),
    }));
  }
  if (c.service_rdvUrl) a.lienExterne = String(c.service_rdvUrl);
  return a;
}

export function completerRdv(c: any): ConfigRdv {
  const src: any = c && typeof c === 'object' ? c : {};
  const r: any = { ...CONFIG_RDV_DEFAUT };
  Object.keys(CONFIG_RDV_DEFAUT).forEach(k => {
    const def: any = (CONFIG_RDV_DEFAUT as any)[k];
    const v = src[k];
    if (v === undefined || v === null) return;
    if (Array.isArray(def)) { if (Array.isArray(v)) r[k] = v; return; }
    if (typeof v === typeof def) r[k] = v;
  });
  r.services = r.services.map((s: any, i: number) => ({
    id: String(s?.id || `s${i + 1}`), nom: String(s?.nom || ''), prix: String(s?.prix || ''), duree: minutesDe(s?.duree), desc: String(s?.desc || ''),
  }));
  r.equipe = r.equipe.map((e: any, i: number) => ({
    id: String(e?.id || `e${i + 1}`), nom: String(e?.nom || ''),
    joursConge: Array.isArray(e?.joursConge) ? e.joursConge : [], conges: Array.isArray(e?.conges) ? e.conges : [],
  }));
  r.horaires = Array.isArray(r.horaires) && r.horaires.length === 7
    ? r.horaires.map((j: any) => ({ ouvert: !!j?.ouvert, plages: (Array.isArray(j?.plages) ? j.plages : []).slice(0, 3).map((p: any) => ({ de: String(p?.de || ''), a: String(p?.a || '') })) }))
    : HORAIRES_DEFAUT;
  return r as ConfigRdv;
}