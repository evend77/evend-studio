// CHEMIN : src/templates/tableCommun.ts
// e-Vend Studio — Réservation de table (reservation-restaurant) : types, contenu de départ et horaires.
// Contenu : sites.config.reservationTable (les anciens réglages « à plat » sont repris au chargement).
// Les règles d'horaires doivent rester les mêmes que dans routes/tables.js.

export interface PlageHoraire { ouverture: string; derniere: string; fermeture: string; }   // « HH:MM »
export interface JourHoraire { ouvert: boolean; plages: PlageHoraire[]; }

export interface ConfigTable {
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
  aproposActif: boolean; horairesActif: boolean; galerieActif: boolean; contactActif: boolean;
  formulaireActif: boolean; abonnementsActifs: boolean; partenairesActifs: boolean;
  // Textes
  menuReserver: string; menuHoraires: string; menuContact: string; menuBouton: string; heroSurtitre: string; heroBouton: string;
  aproposSurtitre: string; horairesSurtitre: string; horairesTitre: string; galerieSurtitre: string; galerieTitre: string;
  resaSurtitre: string; titreSection: string; descriptionResa: string; mentionCourriel: string;
  boutonConfirmer: string; succesTitre: string; boutonNouvelle: string; messageComplet: string;
  contactSurtitre: string; contactTitre: string;
  formulaireTitre: string; formulaireBouton: string; formulaireSuccesTitre: string; formulaireSuccesTexte: string;
  abonnementsSurtitre: string; abonnementsTitre: string; abonnementsAccent: string; partenairesTitre: string;
  // Réglés dans VITRINE → « Réservations »
  horaires: JourHoraire[];          // 0 = lundi … 6 = dimanche
  fermetures: string[];             // « AAAA-MM-JJ »
  dureeRepas: number;               // minutes
  capacite: number;                 // personnes en même temps
  delaiHeures: number;
  groupeMin: number;
  groupeMax: number;
  messageConfirmation: string;
}

// Réglages gérés dans « Réservations » ; le reste appartient à « Modifier mon site »
export const CLES_RESERVATION = ['horaires', 'fermetures', 'dureeRepas', 'capacite', 'delaiHeures', 'groupeMin', 'groupeMax', 'messageConfirmation'] as const;

export const NOMS_JOURS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
const JOURS_COURTS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

const photo = (id: number, w: number) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}`;
const jour = (ouverture: string, derniere: string, fermeture: string): JourHoraire => ({ ouvert: true, plages: [{ ouverture, derniere, fermeture }] });
const ferme = (): JourHoraire => ({ ouvert: false, plages: [] });

// Horaires de la démo
const HORAIRES_DEFAUT: JourHoraire[] = [
  ferme(),
  jour('17:30', '20:30', '22:00'), jour('17:30', '20:30', '22:00'),
  jour('17:30', '21:00', '22:30'), jour('17:30', '21:00', '22:30'),
  jour('17:00', '21:00', '22:30'),
  jour('11:00', '13:30', '15:00'),
];

export const CONFIG_TABLE_DEFAUT: ConfigTable = {
  nomEntreprise: 'Le Petit Bistro',
  slogan: 'Une expérience culinaire unique',
  description: 'Cuisine du marché, produits locaux et atmosphère chaleureuse au cœur de Montréal.',
  logoUrl: '',
  photoHeroUrl: photo(1267320, 1600),
  couleurPrincipale: '#c9a96e', couleurSecondaire: '#1a1a1a', couleurFond: '#fafaf8', couleurTexte: '#1a1a1a', couleurTexteBouton: '#ffffff',
  police: 'classique',
  adresse: '1234 rue Saint-Denis', ville: 'Montréal, QC  H2X 3K6', telephone: '(514) 555-0123', email: 'bonjour@lepetitbistro.ca',
  instagram: 'lepetitbistro', facebook: '', siteExterne: '',
  galerie: [
    { url: photo(1267320, 600), titre: 'Notre salle' },
    { url: photo(958545, 600), titre: 'Nos plats' },
    { url: photo(941861, 600), titre: 'Ambiance' },
  ],
  aproposActif: true, horairesActif: true, galerieActif: true, contactActif: true,
  formulaireActif: false, abonnementsActifs: true, partenairesActifs: true,
  menuReserver: 'Réserver', menuHoraires: 'Horaires', menuContact: 'Contact', menuBouton: 'Réserver maintenant',
  heroSurtitre: '🍽️ Restaurant', heroBouton: 'Réserver maintenant →',
  aproposSurtitre: 'À propos', horairesSurtitre: "Heures d'ouverture", horairesTitre: 'Quand nous visiter',
  galerieSurtitre: 'Galerie', galerieTitre: 'Découvrez notre ambiance',
  resaSurtitre: 'Réservation', titreSection: 'Réserver une table',
  descriptionResa: 'Réservez votre table en quelques secondes.',
  mentionCourriel: 'Un courriel de confirmation vous sera envoyé immédiatement.',
  boutonConfirmer: '✅ Confirmer la réservation', succesTitre: 'Réservation confirmée!', boutonNouvelle: 'Nouvelle réservation',
  messageComplet: 'Aucune heure disponible pour cette date. Essayez une autre date.',
  contactSurtitre: 'Contact', contactTitre: 'Nous joindre',
  formulaireTitre: 'Écrivez-nous', formulaireBouton: 'Envoyer', formulaireSuccesTitre: 'Message envoyé',
  formulaireSuccesTexte: 'Nous vous répondrons rapidement.',
  abonnementsSurtitre: 'Abonnements', abonnementsTitre: 'Devenez un', abonnementsAccent: 'habitué', partenairesTitre: 'Nos partenaires',
  horaires: HORAIRES_DEFAUT,
  fermetures: [],
  dureeRepas: 90,
  capacite: 40,
  delaiHeures: 2,
  groupeMin: 1,
  groupeMax: 12,
  messageConfirmation: 'Merci! Votre réservation est confirmée.',
};

// ── Horaires ─────────────────────────────────────────────────────────────────
export const HEURE_VALIDE = /^([01]\d|2[0-3]):[0-5]\d$/;
export const enMinutes = (h: string) => Number(h.slice(0, 2)) * 60 + Number(h.slice(3, 5));
const hhmm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
export const heureAffichee = (h: string) => (HEURE_VALIDE.test(h) ? h.replace(':', 'h') : h);

export function lireHoraires(v: unknown): JourHoraire[] {
  if (!Array.isArray(v) || v.length !== 7) return HORAIRES_DEFAUT;
  return v.map((j: any) => ({
    ouvert: !!j?.ouvert,
    plages: (Array.isArray(j?.plages) ? j.plages : []).slice(0, 3).map((p: any) => ({
      ouverture: String(p?.ouverture || ''), derniere: String(p?.derniere || ''), fermeture: String(p?.fermeture || ''),
    })),
  }));
}

// Lignes de la section « Heures d'ouverture » : les jours qui se suivent avec le même horaire sont regroupés
export function lignesHoraires(horaires: JourHoraire[]): { jour: string; heure: string }[] {
  const texte = (j: JourHoraire) => (!j.ouvert ? '' : j.plages
    .filter(p => HEURE_VALIDE.test(p.ouverture) && HEURE_VALIDE.test(p.fermeture))
    .map(p => `${heureAffichee(p.ouverture)} – ${heureAffichee(p.fermeture)}`).join('  ·  '));
  const lignes: { debut: number; fin: number; heure: string }[] = [];
  horaires.forEach((j, i) => {
    const heure = texte(j);
    if (!heure) return;
    const avant = lignes[lignes.length - 1];
    if (avant && avant.fin === i - 1 && avant.heure === heure) avant.fin = i;
    else lignes.push({ debut: i, fin: i, heure });
  });
  return lignes.map(l => ({ jour: l.debut === l.fin ? JOURS_COURTS[l.debut] : `${JOURS_COURTS[l.debut]} – ${JOURS_COURTS[l.fin]}`, heure: l.heure }));
}

// Anciens horaires en texte libre (« Mar – Mer » / « 17h30 – 22h00 ») : repris quand ils sont lisibles
function horairesDepuisTexte(lignes: unknown): JourHoraire[] | null {
  if (!Array.isArray(lignes) || !lignes.length) return null;
  const sortie: JourHoraire[] = JOURS_COURTS.map(ferme);
  let lus = 0;
  lignes.forEach((l: any) => {
    const jours = (String(l?.jour || '').toLowerCase().match(/lun|mar|mer|jeu|ven|sam|dim/g) || [])
      .map(j => JOURS_COURTS.findIndex(c => c.toLowerCase() === j));
    const heures: number[] = [];
    const re = /(\d{1,2})\s*[h:]\s*(\d{2})?/g;
    let m: RegExpExecArray | null;
    while ((m = re.exec(String(l?.heure || ''))) !== null) heures.push(Number(m[1]) * 60 + Number(m[2] || 0));
    if (!jours.length || heures.length < 2 || heures[0] >= heures[1] || heures[1] >= 1440) return;
    const [debut, fin] = [heures[0], heures[1]];
    const jusqua = jours.length > 1 ? jours[jours.length - 1] : jours[0];
    for (let i = jours[0]; i <= jusqua; i++) {
      sortie[i] = { ouvert: true, plages: [{ ouverture: hhmm(debut), derniere: hhmm(Math.max(debut, fin - 90)), fermeture: hhmm(fin) }] };
    }
    lus++;
  });
  return lus ? sortie : null;
}

// ── Lecture ──────────────────────────────────────────────────────────────────
export function lireConfigTable(configSite: any): any {
  const c = configSite && typeof configSite === 'object' ? configSite : {};
  if (c.reservationTable && typeof c.reservationTable === 'object') return c.reservationTable;
  // Ancienne page de configuration : réglages « à plat » à la racine
  if (c.sousType !== 'restaurant') return {};
  const a: any = {};
  ['nomEntreprise', 'slogan', 'description', 'logoUrl', 'photoHeroUrl', 'couleurPrincipale', 'couleurSecondaire', 'couleurFond', 'couleurTexte',
    'police', 'adresse', 'ville', 'telephone', 'email', 'instagram', 'facebook', 'siteExterne', 'titreSection', 'galerie'].forEach(k => {
    if (c[k] !== undefined) a[k] = c[k];
  });
  // Les anciens textes de départ promettaient un courriel : cette phrase est maintenant à part
  const sansPromesse = (t: unknown) => String(t || '').replace(/\s*(Confirmation immédiate( par courriel)?\.|Un courriel de confirmation vous a été envoyé\.)/g, '').trim();
  if (c.descriptionResa !== undefined) a.descriptionResa = sansPromesse(c.descriptionResa);
  if (c.messageConfirmation !== undefined) a.messageConfirmation = sansPromesse(c.messageConfirmation);
  const horaires = horairesDepuisTexte(c.restaurant_horaires);
  if (horaires) a.horaires = horaires;
  if (Number(c.dureeSlotMinutes) > 0) a.dureeRepas = Number(c.dureeSlotMinutes);
  if (Number(c.restaurant_capaciteMax) > 0) a.capacite = Number(c.restaurant_capaciteMax);
  if (Number(c.restaurant_reservationMin) >= 0) a.delaiHeures = Number(c.restaurant_reservationMin);
  if (Number(c.nbPersonnesMin) > 0) a.groupeMin = Number(c.nbPersonnesMin);
  if (Number(c.nbPersonnesMax) > 0) a.groupeMax = Number(c.nbPersonnesMax);
  return a;
}

export function completerTable(c: any): ConfigTable {
  const src: any = c && typeof c === 'object' ? c : {};
  const r: any = { ...CONFIG_TABLE_DEFAUT };
  Object.keys(CONFIG_TABLE_DEFAUT).forEach(k => {
    const def: any = (CONFIG_TABLE_DEFAUT as any)[k];
    const v = src[k];
    if (v === undefined || v === null) return;
    if (Array.isArray(def)) { if (Array.isArray(v)) r[k] = v; return; }
    if (typeof v === typeof def) r[k] = v;
  });
  r.horaires = lireHoraires(r.horaires);
  return r as ConfigTable;
}