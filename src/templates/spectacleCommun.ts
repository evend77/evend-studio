// CHEMIN : src/templates/spectacleCommun.ts
// e-Vend Studio — Spectacle & Billets : types, valeurs de départ et outils partagés
// (template, page de configuration, billet et tableau de bord).
// Le contenu est enregistré dans sites.config.spectacle.
// ⚠️ La numérotation des sièges et la reprise des anciens réglages sont les mêmes que dans routes/sieges.js.

import { completer, pex } from './communVitrine';

export interface ConfigRangee {
  label: string;           // ex : 'A', 'B', '1', '2'
  nb_sieges: number;
  debut_numero: number;
  type_num: 'sequentiel' | 'impair_pair' | 'centre_ext' | 'allee';
  allee_centrale: boolean;
  zone: string;            // ex : 'VIP', 'Parterre', 'Balcon'
  couleur_zone: string;
}

export interface Salle {
  id: string;
  nom: string;
  labelScene: string;                 // ex : 'SCÈNE', 'PODIUM', 'PISTE'
  orientationScene: 'haut' | 'bas';
  rangees: ConfigRangee[];
}

export interface Representation {
  id: string;
  salleId: string;
  date: string;                       // AAAA-MM-JJ (heure locale de la salle)
  heure: string;                      // HH:MM
  artiste: string;
  descriptionEvenement: string;
  photoEvenement: string;
  lieu: string;
  duree: string;
  prix: Record<string, string>;       // par zone : « 45 », « 45,50 », « 0 » = gratuit, vide = non affiché
  actif: boolean;
}

export interface ConfigSpectacle {
  nomEntreprise: string; slogan: string; description: string; logoUrl: string; photoHeroUrl: string;
  couleurPrincipale: string; couleurSecondaire: string; couleurFond: string; couleurTexte: string;
  couleurReserve: string; couleurTexteBouton: string;
  police: 'moderne' | 'classique' | 'manuscrite';
  adresse: string; ville: string; email: string; telephone: string;
  messageConfirmation: string;
  maxSiegesParSelection: number;
  modePaiement: 'sur_place' | 'en_ligne' | 'choix';
  mentionPaiementLigne: string;
  salles: Salle[];
  representations: Representation[];
  // Sections
  compteurActif: boolean; evenementActif: boolean; contactActif: boolean; formulaireActif: boolean; abonnementsActifs: boolean; partenairesActifs: boolean;
  // Textes
  heroSurtitre: string; heroBouton: string;
  menuEvenement: string; menuPlan: string; menuBouton: string; menuBillets: string;
  programmeSurtitre: string; programmeTitre: string;
  compteurTitre: string; compteurJours: string; compteurHeures: string; compteurMinutes: string; compteurSecondes: string;
  aproposSurtitre: string; labelDate: string; labelLieu: string; labelDuree: string;
  planSurtitre: string; planTitre: string; planAide: string; legendeSelection: string; legendeReserve: string;
  panneauTitre: string; panneauAide: string; boutonContinuer: string; boutonEffacer: string; mentionPaiement: string;
  succesTitre: string; messageAucune: string; messageBientot: string;
  billetsSurtitre: string; billetsTitre: string; billetsAide: string;
  contactSurtitre: string; contactTitre: string;
  formulaireTitre: string; formulaireBouton: string; formulaireSuccesTitre: string; formulaireSuccesTexte: string;
  abonnementsSurtitre: string; abonnementsTitre: string; abonnementsAccent: string; partenairesTitre: string;
}

const PHOTO = pex(1763075, 1600);

// Représentation de démonstration : dans 30 jours à 20 h (jamais enregistrée tant que le gestionnaire n'enregistre pas)
function dansJours(n: number): string {
  const d = new Date(Date.now() + n * 864e5);
  return dateISO(d);
}
export const dateISO = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const RANGEES_DEFAUT: ConfigRangee[] = [
  { label: 'A', nb_sieges: 10, debut_numero: 1, type_num: 'sequentiel', allee_centrale: false, zone: 'VIP',      couleur_zone: '#c9a96e' },
  { label: 'B', nb_sieges: 12, debut_numero: 1, type_num: 'sequentiel', allee_centrale: false, zone: 'Parterre', couleur_zone: '#6366f1' },
  { label: 'C', nb_sieges: 12, debut_numero: 1, type_num: 'sequentiel', allee_centrale: false, zone: 'Parterre', couleur_zone: '#6366f1' },
  { label: 'D', nb_sieges: 14, debut_numero: 1, type_num: 'sequentiel', allee_centrale: true,  zone: 'Parterre', couleur_zone: '#6366f1' },
  { label: 'E', nb_sieges: 14, debut_numero: 1, type_num: 'sequentiel', allee_centrale: true,  zone: 'Parterre', couleur_zone: '#6366f1' },
  { label: 'F', nb_sieges: 16, debut_numero: 1, type_num: 'sequentiel', allee_centrale: true,  zone: 'Balcon',   couleur_zone: '#0ea5e9' },
  { label: 'G', nb_sieges: 16, debut_numero: 1, type_num: 'sequentiel', allee_centrale: true,  zone: 'Balcon',   couleur_zone: '#0ea5e9' },
];

export const CONFIG_SPECTACLE_DEFAUT: ConfigSpectacle = {
  nomEntreprise: 'Grand Théâtre',
  slogan: 'Une soirée inoubliable vous attend',
  description: 'Vivez une expérience unique dans notre salle mythique.',
  logoUrl: '',
  photoHeroUrl: PHOTO,
  couleurPrincipale: '#c9a96e',
  couleurSecondaire: '#1a1a1a',
  couleurFond: '#0d0d0d',
  couleurTexte: '#f0f0f0',
  couleurReserve: '#dc2626',
  couleurTexteBouton: '#ffffff',
  police: 'classique',
  adresse: '1234 rue Saint-Denis',
  ville: 'Montréal, QC',
  email: 'info@grandtheatre.ca',
  telephone: '(514) 555-0123',
  messageConfirmation: 'Merci! Vos sièges sont réservés. Imprimez ou enregistrez votre billet et présentez-le le soir de l\'événement.',
  maxSiegesParSelection: 6,
  modePaiement: 'sur_place',
  mentionPaiementLigne: 'Paiement en ligne sécurisé. Vos sièges sont retenus 30 minutes.',
  salles: [{ id: 'salle-1', nom: 'Grande salle', labelScene: 'SCÈNE', orientationScene: 'haut', rangees: RANGEES_DEFAUT }],
  representations: [{
    id: 'rep-1', salleId: 'salle-1', date: dansJours(30), heure: '20:00',
    artiste: 'Artiste Principal',
    descriptionEvenement: 'Une performance exceptionnelle qui vous transportera dans un univers magique. Ne manquez pas cet événement unique.',
    photoEvenement: PHOTO, lieu: 'Grand Théâtre de Montréal', duree: '2h30 (incluant entracte)',
    prix: {}, actif: true,
  }],
  compteurActif: true, evenementActif: true, contactActif: true, formulaireActif: true, abonnementsActifs: true, partenairesActifs: true,
  heroSurtitre: '🎭 Spectacle', heroBouton: 'Choisir mes sièges →',
  menuEvenement: 'L\'événement', menuPlan: 'Plan de salle', menuBouton: 'Choisir mes sièges', menuBillets: 'Mes billets',
  programmeSurtitre: 'Programmation', programmeTitre: 'Choisissez votre représentation',
  compteurTitre: 'L\'événement approche', compteurJours: 'Jours', compteurHeures: 'Heures', compteurMinutes: 'Minutes', compteurSecondes: 'Secondes',
  aproposSurtitre: 'À propos', labelDate: 'Date', labelLieu: 'Lieu', labelDuree: 'Durée',
  planSurtitre: 'Réservation', planTitre: 'Choisissez vos sièges', planAide: 'Cliquez sur les sièges disponibles pour les sélectionner',
  legendeSelection: 'Sélectionné', legendeReserve: 'Réservé',
  panneauTitre: '🎫 Réserver', panneauAide: 'Sélectionnez vos sièges sur le plan, puis remplissez le formulaire pour confirmer votre réservation.',
  boutonContinuer: 'Continuer →', boutonEffacer: 'Effacer la sélection', mentionPaiement: 'Paiement sur place.',
  succesTitre: 'Sièges confirmés!', messageAucune: 'Aucune représentation à venir pour le moment.', messageBientot: 'Les réservations en ligne ouvriront bientôt.',
  billetsSurtitre: 'Mes billets', billetsTitre: 'Retrouver mon billet', billetsAide: 'Entrez votre courriel, la date du spectacle et le code secret à 6 chiffres choisi à la réservation.',
  contactSurtitre: 'Contact', contactTitre: 'Des questions?',
  formulaireTitre: 'Écrivez-nous', formulaireBouton: 'Envoyer le message', formulaireSuccesTitre: 'Message envoyé!', formulaireSuccesTexte: 'Merci, nous vous répondrons rapidement.',
  abonnementsSurtitre: 'Abonnements', abonnementsTitre: 'Nos', abonnementsAccent: 'abonnements', partenairesTitre: 'Nos partenaires',
};

// Ancien message par défaut : il promettait un courriel qui ne part pas sans SMTP.
const ANCIEN_MESSAGE = 'Merci! Vos sièges sont réservés. Un courriel de confirmation vous a été envoyé. Présentez-vous avec cette confirmation le soir de l\'événement.';

// Réglages gérés dans « Billets de spectacle » ; le reste appartient à « Modifier mon site »
export const CLES_BILLETTERIE = ['salles', 'representations', 'maxSiegesParSelection', 'modePaiement'] as const;

export const completerSpectacle = (c: any): ConfigSpectacle => {
  const r = completer(CONFIG_SPECTACLE_DEFAUT, c);
  if (r.messageConfirmation === ANCIEN_MESSAGE) r.messageConfirmation = CONFIG_SPECTACLE_DEFAUT.messageConfirmation;
  if (r.modePaiement !== 'en_ligne' && r.modePaiement !== 'choix') r.modePaiement = 'sur_place';
  r.salles = r.salles.map((s: any) => ({ id: String(s?.id || ''), nom: s?.nom || '', labelScene: s?.labelScene ?? 'SCÈNE', orientationScene: s?.orientationScene === 'bas' ? 'bas' : 'haut', rangees: Array.isArray(s?.rangees) ? s.rangees : [] }));
  r.representations = r.representations.map((x: any) => ({
    id: String(x?.id || ''), salleId: String(x?.salleId || ''), date: x?.date || '', heure: x?.heure || '',
    artiste: x?.artiste || '', descriptionEvenement: x?.descriptionEvenement || '', photoEvenement: x?.photoEvenement || '',
    lieu: x?.lieu || '', duree: x?.duree || '', prix: x?.prix && typeof x.prix === 'object' ? x.prix : {}, actif: x?.actif !== false,
  }));
  return r;
};

// Reprend les anciens réglages « à plat » (un seul spectacle, une seule salle) enregistrés avant cette version.
export function lireConfigSpectacle(configSite: any): any {
  const c = configSite && typeof configSite === 'object' ? configSite : {};
  if (c.spectacle && typeof c.spectacle === 'object') return c.spectacle;
  const r: any = {};
  ['nomEntreprise', 'slogan', 'description', 'logoUrl', 'photoHeroUrl', 'couleurPrincipale', 'couleurSecondaire', 'couleurFond', 'couleurTexte', 'police', 'adresse', 'ville', 'email', 'telephone', 'messageConfirmation', 'maxSiegesParSelection']
    .forEach(k => { if (c[k] !== undefined) r[k] = c[k]; });
  if (Array.isArray(c.rangees)) {
    r.salles = [{ id: 'salle-1', nom: 'Grande salle', labelScene: c.labelScene ?? 'SCÈNE', orientationScene: c.orientationScene === 'bas' ? 'bas' : 'haut', rangees: c.rangees }];
  }
  const d = c.dateEvenement ? new Date(c.dateEvenement) : null;
  if (d && !Number.isNaN(d.getTime())) {
    const base = CONFIG_SPECTACLE_DEFAUT.representations[0];
    r.representations = [{
      ...base, date: dateISO(d), heure: `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`,
      artiste: c.artiste ?? base.artiste, descriptionEvenement: c.descriptionEvenement ?? base.descriptionEvenement,
      photoEvenement: c.photoEvenement ?? base.photoEvenement, lieu: c.lieu ?? base.lieu, duree: c.duree ?? base.duree,
    }];
  }
  return r;
}

export function genererNumeros(rangee: ConfigRangee): number[] {
  const nb = Math.max(0, Math.min(60, Math.floor(Number(rangee.nb_sieges) || 0)));
  const debut = Math.floor(Number(rangee.debut_numero) || 1);
  const nums: number[] = [];
  if (rangee.type_num === 'impair_pair') {
    const m = Math.floor(nb / 2);
    for (let i = 0; i < m; i++) nums.push(1 + i * 2);
    for (let i = 0; i < nb - m; i++) nums.push(2 + i * 2);
  } else if (rangee.type_num === 'centre_ext') {
    const c = Math.floor(nb / 2);
    for (let i = c; i >= 1; i--) nums.push(i * 2);
    for (let i = 1; i <= nb - c; i++) nums.push(i * 2 - 1);
  } else {
    for (let i = 0; i < nb; i++) nums.push(debut + i);
  }
  return nums;
}

export const cleSiege = (rangee: string, numero: number) => `${rangee}|${numero}`;
export const nbSieges = (s: Salle | undefined) => (s ? s.rangees.reduce((t, r) => t + genererNumeros(r).length, 0) : 0);
export const zonesDe = (s: Salle | undefined) => (s ? s.rangees.reduce<{ zone: string; couleur: string }[]>((acc, r) => {
  if (!acc.find(z => z.zone === r.zone)) acc.push({ zone: r.zone, couleur: r.couleur_zone });
  return acc;
}, []) : []);

// Prix saisi : « 45 », « 45,50 », « 45$ », « Gratuit ». null = pas de prix.
export function lirePrix(texte: unknown): number | null {
  const t = String(texte ?? '').replace(/\$|CAD|\s/gi, '').replace(',', '.');
  if (/^gratuit$/i.test(t)) return 0;
  return /^\d{1,5}(\.\d{1,2})?$/.test(t) ? Number(t) : null;
}
export const argent = (n: number) => (n === 0 ? 'Gratuit' : `${n.toLocaleString('fr-CA', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} $`);

export function momentDe(date: string, heure: string): Date | null {
  const d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date || '');
  if (!d) return null;
  const h = /^(\d{1,2}):(\d{2})/.exec(heure || '');
  return new Date(Number(d[1]), Number(d[2]) - 1, Number(d[3]), h ? Number(h[1]) : 0, h ? Number(h[2]) : 0);
}
export function dateLongue(date: string): string {
  const d = momentDe(date, '12:00');
  return d ? d.toLocaleDateString('fr-CA', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : '';
}
export const heureCourte = (heure: string) => {
  const h = /^(\d{1,2}):(\d{2})/.exec(heure || '');
  return h ? `${Number(h[1])} h${h[2] === '00' ? '' : ` ${h[2]}`}` : '';
};

export interface Billet {
  numero: string;
  jeton: string;
  titre: string;
  date: string;
  heure: string;
  salle: string;
  nom: string;
  sieges: { rangee: string; numero: number; zone: string; prix: number | null }[];
  total: number | null;
  statut: string;
  paye: boolean;
  rembourse?: boolean;
  attente?: boolean;                 // paiement en ligne commencé, pas terminé
  expire?: string | null;
  moyen_paye?: 'stripe' | 'paypal' | null;
  montant_en_ligne?: number | null;  // montant payé ou à payer en ligne, taxes comprises
  annulable: boolean;
}

export interface Moyens { sur_place: boolean; stripe: boolean; paypal: boolean; taxes?: boolean; }