// CHEMIN : src/templates/TemplateAgricole.tsx
// e-Vend Studio — Template Vitrine Agricole (agricole) — Gratuit
// Style sombre terroir (#1a1612), doré (#c9854a), texte crème (#f5ede0) — tout est configurable
// Site vitrine : aucune commande ni paiement. Les messages du formulaire arrivent dans la messagerie du gestionnaire.
// Contenu enregistré dans config.agricole du site (les anciens réglages « à plat » sont encore lus).
// Add-ons : Réservation, Abonnement, Contact → messagerie, Infolettre, Pub sponsor, politiques, « Cacher Propulsé par ».

import React, { useState, useEffect, useRef, useMemo } from 'react';
import AddonContactVitrine, { ChampFormulaire } from '../addons/contact/AddonContactVitrine';
import AddonReservationEcole from '../addons/reservation-ecole/AddonReservationEcole';
import AddonAbonnementEcole from '../addons/abonnement-ecole/AddonAbonnementEcole';
import AddonPubSponsor from '../addons/pub-sponsor/AddonPubSponsor';
import BoutiqueInfolettre from '../components/BoutiqueInfolettre';
import PolitiquesVitrine from '../components/PolitiquesVitrine';
import { completer, voile, texteSur, useLargeur, useCacherBadge } from './communVitrine';

// ─── TYPES ────────────────────────────────────────────────────────────────────

export interface ProduitAgricole {
  id: string; nom: string; prix: number; unite: string;
  categorie: string; methode: string; photo: string;
  description: string; disponible: boolean; vedette: boolean;
}

export interface EngagementFerme { icone: string; titre: string; description: string; }

export interface SectionConfig { id: string; actif: boolean; ordre: number; label: string; }

export interface ConfigAgricole {
  nomFerme: string; sloganFerme: string; logoUrl: string;
  couleurAccent: string; couleurFond: string; couleurTexte: string;
  couleurCarte: string; couleurPhotoVide: string; couleurTexteBouton: string;
  police: 'cursive' | 'serif' | 'moderne';
  heroTitre1: string; heroTitre2: string; heroDescription: string;
  heroBouton: string; heroPhoto: string; heroSousTitre: string;
  videoActive: boolean; videoHero: string; noirceurHero: number;
  // Attelage de bœufs, lueur, poussière, herbe
  boeufsActif: boolean; boeufsImage: string; boeufsTaille: number; boeufsHauteur: number;
  boeufsDuree: number; boeufsPause: number; boeufsRepete: boolean; boeufsAllerRetour: boolean;
  lueurStyle: string; couleurLueur: string; poussiereActive: boolean; couleurPoussiere: string;
  herbeActive: boolean; couleurPrairie: string;
  produitsTitre: string; produitsSousTitre: string;
  produits: ProduitAgricole[];
  prixVisibles: boolean; voirToutTexte: string; filtreTousTexte: string; ecrireProduitTexte: string;
  philosophieSurtitre: string; philosophieTitre: string; philosophiePhoto: string;
  engagements: EngagementFerme[];
  fermeHistoireTitre: string; fermeHistoireSousTitre: string;
  fermeHistoireTextes: string[]; fermeHistoirePhoto: string;
  fermeEngagementsTitre: string; fermeEngagementsSousTitre: string;
  fermeEngagements: EngagementFerme[];
  visiteSurtitre: string; fermeVisiteTitre: string; fermeVisiteTexte: string; visiteBouton: string;
  fermeAdresse: string; fermeHoraires: string; fermeCp: string; fermeVille: string;
  carteActive: boolean; coordGoogleMaps: string;
  contactSurtitre: string;
  adresse: string; telephone: string; email: string; heures: string;
  formulaireTitre: string; champPrenom: string; champNom: string; champEmail: string; champTelephone: string;
  champProduit: string; champProduitChoix: string; champMessage: string; champMessageExemple: string;
  formulaireBouton: string; succesTitre: string; succesTexte: string;
  planningSurtitre: string; planningTitre: string; planningTitreAccent: string; planningBouton: string;
  abonnementSurtitre: string; abonnementTitre: string; abonnementTitreAccent: string;
  partenairesTitre: string;
  navAccueil: string; navProduits: string; navFerme: string;
  piedNavigation: string; piedContact: string; piedAccueil: string; piedProduits: string; piedFerme: string;
  copyright: string; sloganFooter: string;
  sections: SectionConfig[];
}

// ─── CONFIG DÉFAUT ────────────────────────────────────────────────────────────

const PRODUITS_DEFAUT: ProduitAgricole[] = [
  { id:'p1', nom:'Tomates Anciennes',   prix:4.50, unite:'kg',    categorie:'Légumes', methode:'Pleine Terre', photo:'https://images.pexels.com/photos/533280/pexels-photo-533280.jpeg?auto=compress&cs=tinysrgb&w=600',  description:'Variétés anciennes cultivées en pleine terre. Saveur incomparable, zéro pesticide.', disponible:true, vedette:true  },
  { id:'p2', nom:'Carottes Violettes',  prix:3.80, unite:'kg',    categorie:'Légumes', methode:'Pleine Terre', photo:'https://images.pexels.com/photos/143133/pexels-photo-143133.jpeg?auto=compress&cs=tinysrgb&w=600',  description:'Carottes violettes à la chair sucrée, riches en antioxydants.',                     disponible:true, vedette:true  },
  { id:'p3', nom:'Chou Kale',           prix:3.20, unite:'botte', categorie:'Légumes', methode:'Permaculture',  photo:'https://images.pexels.com/photos/5529621/pexels-photo-5529621.jpeg?auto=compress&cs=tinysrgb&w=600', description:'Kale frisé, récolté à maturité. Parfait en smoothie ou sauté.',                     disponible:true, vedette:false },
  { id:'p4', nom:'Radis Rose',          prix:1.80, unite:'botte', categorie:'Légumes', methode:'Pleine Terre', photo:'https://images.pexels.com/photos/4022097/pexels-photo-4022097.jpeg?auto=compress&cs=tinysrgb&w=600',  description:"Radis croquants et piquants. Récoltés chaque matin à l'aube.",                        disponible:true, vedette:false },
  { id:'p5', nom:'Courgettes & Fleurs', prix:3.50, unite:'kg',    categorie:'Légumes', methode:'Sous Serre',   photo:'https://images.pexels.com/photos/128420/pexels-photo-128420.jpeg?auto=compress&cs=tinysrgb&w=600',   description:'Courgettes avec leurs fleurs comestibles — un délice estival.',                      disponible:true, vedette:true  },
  { id:'p6', nom:"Bouquet d'Herbes",    prix:2.50, unite:'botte', categorie:'Herbes',  methode:'Pleine Terre', photo:'https://images.pexels.com/photos/906150/pexels-photo-906150.jpeg?auto=compress&cs=tinysrgb&w=600',   description:'Basilic, persil, thym et ciboulette du jardin. Arômes intenses.',                    disponible:true, vedette:false },
];

export const CONFIG_AGRICOLE_DEFAUT: ConfigAgricole = {
  nomFerme:'Terra Nostra', sloganFerme:"De la Terre, pour l'Âme", logoUrl:'',
  couleurAccent:'#c9854a', couleurFond:'#1a1612', couleurTexte:'#f5ede0',
  couleurCarte:'#241e18', couleurPhotoVide:'#2a1f14', couleurTexteBouton:'#1a1612',
  police:'cursive',
  heroTitre1:'De la Terre,', heroTitre2:"pour l'Âme",
  heroDescription:'Des légumes cultivés avec soin, récoltés au petit matin, pour une fraîcheur incomparable à votre table.',
  heroBouton:'Découvrir nos récoltes', heroSousTitre:'FRAÎCHAGE · DE LA TERRE · RÉCOLTE DU JOUR',
  heroPhoto:'https://images.pexels.com/photos/8402141/pexels-photo-8402141.jpeg?auto=compress&cs=tinysrgb&w=1600',
  produitsTitre:'Nos Produits', produitsSousTitre:'RÉCOLTE DU MOMENT',
  produits:PRODUITS_DEFAUT,
  philosophieTitre:'Le goût authentique de la terre',
  philosophiePhoto:'https://images.pexels.com/photos/440731/pexels-photo-440731.jpeg?auto=compress&cs=tinysrgb&w=1600',
  engagements:[
    { icone:'🌿', titre:'Pleine Terre',    description:'Nos légumes poussent en plein air, dans un sol vivant nourri au compost.' },
    { icone:'☀️', titre:'Récolte du Jour', description:'Cueillis au petit matin pour préserver toute leur fraîcheur et saveur.' },
    { icone:'🌱', titre:'Sans Pesticide',  description:'Aucun produit chimique. Seule la nature fait le travail.' },
  ],
  fermeHistoireTitre:'Une passion transmise de génération en génération',
  fermeHistoireSousTitre:"L'HISTOIRE",
  fermeHistoireTextes:[
    "Installés sur nos terres depuis trois générations, nous cultivons avec le même respect pour la terre et les saisons. Notre ferme s'étend sur 5 hectares de pleine terre, au cœur du Québec.",
    "Chaque matin, dès l'aube, nous récoltons à la main les légumes qui seront sur votre table le jour même. Pas de chambre froide, pas de longue conservation — juste la fraîcheur du champ à l'assiette.",
    "Nous travaillons en harmonie avec les cycles naturels, sans aucun pesticide ni engrais chimique. Le compost, les rotations de cultures et la biodiversité sont nos meilleurs alliés.",
  ],
  fermeHistoirePhoto:'https://images.pexels.com/photos/533280/pexels-photo-533280.jpeg?auto=compress&cs=tinysrgb&w=800',
  fermeEngagementsTitre:'Ce en quoi nous croyons', fermeEngagementsSousTitre:'NOS ENGAGEMENTS',
  fermeEngagements:[
    { icone:'🌿', titre:'Agriculture Naturelle', description:'Aucun pesticide, aucun engrais chimique. Un sol vivant et des insectes auxiliaires.' },
    { icone:'☀️', titre:'Circuit Court', description:'De notre champ à votre table en quelques heures, sans intermédiaire.' },
    { icone:'💧', titre:"Gestion de l'Eau", description:'Irrigation raisonnée par goutte-à-goutte, récupération des eaux de pluie.' },
    { icone:'📍', titre:'Terroir Local', description:'Des variétés adaptées à notre sol et à notre climat du Québec.' },
    { icone:'🗓️', titre:'Saisonnalité', description:'Nous ne cultivons que ce que la saison permet. Pas de forçage, pas de hors-sol.' },
    { icone:'❤️', titre:'Passion', description:"Chaque légume est un acte d'amour envers la terre et ceux qui la dégustent." },
  ],
  fermeVisiteTitre:'Venez à la ferme',
  fermeVisiteTexte:'Nous accueillons les visiteurs les mercredis et samedis matin de 8h à 12h. Venez découvrir nos parcelles, rencontrer nos plants et repartir avec un panier de produits fraîchement cueillis.',
  fermeAdresse:'1234 rang de la Rivière', fermeHoraires:'Mercredi & Samedi · 8h – 12h',
  fermeCp:'J0E 2B0', fermeVille:'Saint-Jean-sur-Richelieu, QC',
  adresse:'1234 rang de la Rivière, Saint-Jean-sur-Richelieu, QC',
  telephone:'(450) 555-1234', email:'contact@terranostra.ca', heures:'Mer & Sam : 8h – 12h',
  sloganFooter:'Produits maraîchers cultivés avec passion, récoltés à la main, livrés à votre table.',
  videoActive:true, videoHero:'', noirceurHero:65,
  boeufsActif:true, boeufsImage:'', boeufsTaille:100, boeufsHauteur:10,
  boeufsDuree:12, boeufsPause:5, boeufsRepete:true, boeufsAllerRetour:false,
  lueurStyle:'doree', couleurLueur:'#e8b45c', poussiereActive:true, couleurPoussiere:'#b08e62',
  herbeActive:false, couleurPrairie:'#4a6b35',
  prixVisibles:true, voirToutTexte:'VOIR TOUT →', filtreTousTexte:'Tous', ecrireProduitTexte:'Nous écrire à propos de ce produit',
  philosophieSurtitre:'NOTRE PHILOSOPHIE',
  visiteSurtitre:'NOUS RENDRE VISITE', visiteBouton:'Nous écrire',
  carteActive:true, coordGoogleMaps:'',
  contactSurtitre:'CONTACT & HEURES',
  formulaireTitre:'Écrivez-nous', champPrenom:'Prénom', champNom:'Nom', champEmail:'Courriel', champTelephone:'Téléphone',
  champProduit:'Produit', champProduitChoix:'Choisir un produit (facultatif)', champMessage:'Message', champMessageExemple:'Votre question…',
  formulaireBouton:'Envoyer', succesTitre:'Message envoyé !', succesTexte:'La ferme vous répondra sous peu.',
  planningSurtitre:'RÉSERVATION', planningTitre:'Réservez', planningTitreAccent:'votre visite', planningBouton:'Nous écrire',
  abonnementSurtitre:'ABONNEMENTS', abonnementTitre:'Nos', abonnementTitreAccent:'paniers',
  partenairesTitre:'Nos partenaires',
  navAccueil:'ACCUEIL', navProduits:'NOS PRODUITS', navFerme:'NOTRE FERME',
  piedNavigation:'NAVIGATION', piedContact:'CONTACT', piedAccueil:'Accueil', piedProduits:'Nos Produits', piedFerme:'Notre Ferme',
  copyright:'© 2027 TERRA NOSTRA — TOUS DROITS RÉSERVÉS',
  sections: [
    { id:'hero',        actif:true, ordre:1, label:'Entête plein écran (vidéo ou photo)' },
    { id:'engagements', actif:true, ordre:2, label:'Nos engagements' },
    { id:'produits',    actif:true, ordre:3, label:'Produits vedettes' },
    { id:'philosophie', actif:true, ordre:4, label:'Philosophie' },
    { id:'planning',    actif:true, ordre:5, label:'Réservation (add-on)' },
    { id:'abonnements', actif:true, ordre:6, label:'Abonnements (add-on)' },
    { id:'sponsors',    actif:true, ordre:7, label:'Espace partenaires (add-on)' },
    { id:'contact',     actif:true, ordre:8, label:'Contact & Heures' },
  ],
};

// ─── LECTURE DES RÉGLAGES ─────────────────────────────────────────────────────

const chaine = (v: any) => (typeof v === 'string' ? v : '');
// Certains anciens réglages ont été enregistrés comme objets à clés numériques
const tableau = (l: any): any[] => (Array.isArray(l) ? l : l && typeof l === 'object' ? Object.values(l) : []);
const objets = (l: any) => tableau(l).filter((x: any) => x && typeof x === 'object');
const champsTexte = (x: any, cles: string[]) => Object.fromEntries(cles.map(k => [k, chaine(x[k])])) as any;
const couleurOu = (v: any, def: string) => (/^#[0-9a-fA-F]{6}$/.test(chaine(v)) ? v : def);

export const COULEURS_AGRICOLE = ['couleurAccent', 'couleurFond', 'couleurTexte', 'couleurCarte', 'couleurPhotoVide', 'couleurTexteBouton'] as const;

export function completerAgricole(c: any): ConfigAgricole {
  const d = CONFIG_AGRICOLE_DEFAUT;
  const src: any = c && typeof c === 'object' ? { ...c } : {};
  for (const k of ['produits', 'engagements', 'fermeEngagements', 'fermeHistoireTextes']) {
    if (src[k] !== undefined && src[k] !== null) src[k] = tableau(src[k]);
  }
  const r = completer(d, src);
  // ancien réglage avec un fond pâle : les fiches et le formulaire doivent être pâles aussi, sinon le texte est illisible
  if (!src.couleurCarte && texteSur(couleurOu(r.couleurFond, d.couleurFond)) === '#111') { r.couleurCarte = '#ffffff'; r.couleurPhotoVide = '#e9e0d0'; }
  const couleurs = Object.fromEntries(COULEURS_AGRICOLE.map(k => [k, couleurOu(r[k], d[k])])) as Pick<ConfigAgricole, typeof COULEURS_AGRICOLE[number]>;

  const gardees: SectionConfig[] = objets(r.sections).filter((s: any) => d.sections.some(k => k.id === s.id))
    .map((s: any) => ({ id: s.id, actif: s.actif !== false, ordre: Number(s.ordre) || 0, label: d.sections.find(k => k.id === s.id)!.label }));
  // les nouvelles sections (add-ons) se placent avant le contact
  const contact = gardees.find(s => s.id === 'contact');
  const ordreMax = Math.max(0, ...gardees.map(s => s.ordre));
  const sections = !gardees.length ? d.sections : [
    ...gardees,
    ...d.sections.filter(k => !gardees.some(s => s.id === k.id))
      .map((k, i) => ({ ...k, ordre: contact && k.id !== 'contact' ? contact.ordre - 0.5 + i / 100 : ordreMax + i + 1 })),
  ];

  const engagements = (l: any): EngagementFerme[] => objets(l).map(x => champsTexte(x, ['icone', 'titre', 'description']));
  return {
    ...r,
    ...couleurs,
    police: r.police === 'serif' || r.police === 'moderne' ? r.police : 'cursive',
    noirceurHero: Math.max(0, Math.min(90, Math.round(Number(r.noirceurHero) || 0))),
    sections,
    lueurStyle: r.lueurStyle === 'aucune' ? 'aucune' : 'doree',
    couleurLueur: couleurOu(r.couleurLueur, d.couleurLueur),
    couleurPoussiere: couleurOu(r.couleurPoussiere, d.couleurPoussiere),
    couleurPrairie: couleurOu(r.couleurPrairie, d.couleurPrairie),
    boeufsTaille: entre(r.boeufsTaille, 50, 200),
    boeufsHauteur: entre(r.boeufsHauteur, 0, 200),
    boeufsDuree: entre(r.boeufsDuree, 5, 40),
    boeufsPause: entre(r.boeufsPause, 0, 60),
    produits: objets(r.produits).map((x, i) => ({
      ...champsTexte(x, ['nom', 'unite', 'categorie', 'methode', 'photo', 'description']),
      id: chaine(x.id) || `p${i + 1}`,
      prix: Math.max(0, Number(x.prix) || 0),
      disponible: x.disponible !== false,
      vedette: x.vedette === true,
    })),
    engagements: engagements(r.engagements),
    fermeEngagements: engagements(r.fermeEngagements),
    fermeHistoireTextes: tableau(r.fermeHistoireTextes).filter(x => typeof x === 'string'),
  };
}

// config.agricole, sinon les anciens réglages enregistrés directement à la racine
export function lireConfigAgricole(config: any) {
  if (config?.agricole) return config.agricole;
  return typeof config?.nomFerme === 'string' ? config : undefined;
}

// ─── HELPERS ──────────────────────────────────────────────────────────────────

const urlSure = (u: any): string => { const t = String(u == null ? '' : u).trim(); return /^(https?:\/\/|\/(?!\/))/i.test(t) ? t : ''; };
const numero = (t: string) => `tel:${(t || '').replace(/[^0-9+]/g, '')}`;
const INTER = "'Inter', sans-serif";

// Carte : générée depuis l'adresse de la visite, ou lien Google Maps saisi par le gestionnaire
export function urlCarteAgricole(c: ConfigAgricole): string {
  const saisi = (c.coordGoogleMaps || '').trim();
  const lien = saisi.match(/src=["']([^"']+)["']/)?.[1] || saisi;
  if (/^https:\/\/((www|maps)\.)?google\.(com|ca)\/maps/i.test(lien)) return lien;
  const adresse = [c.fermeAdresse, c.fermeVille, c.fermeCp].filter(Boolean).join(', ');
  return adresse ? `https://www.google.com/maps?q=${encodeURIComponent(adresse)}&output=embed` : '';
}

function getPolice(p: string) {
  if (p === 'serif')   return "'Cormorant Garamond', Georgia, serif";
  if (p === 'moderne') return "'Inter', system-ui, sans-serif";
  return "'Dancing Script', cursive";
}

// Le numéro est affiché sur ordinateur ; sur cellulaire un toucher le compose
function useTactile() {
  const [tactile, setTactile] = useState(false);
  useEffect(() => { if (typeof window.matchMedia === 'function') setTactile(window.matchMedia('(pointer: coarse)').matches); }, []);
  return tactile;
}

interface Ctx { config: ConfigAgricole; mobile: boolean; police: string; }

const surtitre = (c: string, bas = 16): React.CSSProperties => ({ fontSize: 11, fontFamily: INTER, letterSpacing: '0.2em', color: c, textTransform: 'uppercase', marginBottom: bas });
const bloc = (mobile: boolean): React.CSSProperties => ({ padding: mobile ? '64px 24px' : '80px 64px' });
const boutonContour = (config: ConfigAgricole): React.CSSProperties => ({ background: 'transparent', color: config.couleurTexte, border: `1px solid ${voile(config.couleurAccent, '88')}`, borderRadius: 30, padding: '14px 36px', fontSize: 12, fontFamily: INTER, fontWeight: 600, letterSpacing: '0.15em', cursor: 'pointer', textTransform: 'uppercase' });

// Photo : image si l'adresse est sûre, sinon pastille 🌾 (jamais d'image cassée)
function Photo({ src, alt, fond, style, taille = 28 }: { src: string; alt: string; fond: string; style?: React.CSSProperties; taille?: number }) {
  const [erreur, setErreur] = useState('');
  const u = urlSure(src);
  if (!u || erreur === u) return <div role="img" aria-label={alt} style={{ width: '100%', height: '100%', minHeight: 'inherit', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: taille, background: fond }}>🌾</div>;
  return <img src={u} alt={alt} style={style} onError={() => setErreur(u)} />;
}

// ─── ENTÊTE : vidéo de ferme en boucle (sans son), photo en attendant ─────────

function FondHero({ config }: { config: ConfigAgricole }) {
  const video = useRef<HTMLVideoElement>(null);
  const [calme, setCalme] = useState(false);
  const [erreur, setErreur] = useState('');
  const src = config.videoActive ? urlSure(config.videoHero) : '';
  const avecVideo = !!src && !calme && erreur !== src;
  const photo = urlSure(config.heroPhoto);

  useEffect(() => {
    if (typeof window.matchMedia === 'function') setCalme(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }, []);
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    v.muted = true; // exigé par les navigateurs pour la lecture automatique
    const lecture = v.play?.();
    if (lecture) lecture.catch(() => {});
  }, [src, avecVideo]);

  const n = config.noirceurHero / 100;
  const alpha = (x: number) => Math.round(Math.max(0, Math.min(1, x)) * 255).toString(16).padStart(2, '0');
  const cf = config.couleurFond;
  const plein: React.CSSProperties = { position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', display: 'block' };
  return (
    <div aria-hidden="true" style={{ position: 'absolute', inset: 0, background: config.couleurPhotoVide }}>
      {photo && <img src={photo} alt="" style={plein} onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }} />}
      {avecVideo && <video key={src} ref={video} data-video-hero src={src} poster={photo || undefined} autoPlay muted loop playsInline preload="auto" onError={() => setErreur(src)} style={plein} />}
      <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(to bottom, ${voile(cf, alpha(n - 0.15))} 0%, ${voile(cf, alpha(n))} 50%, ${voile(cf, alpha(n + 0.3))} 100%)` }} />
    </div>
  );
}

// ─── ATTELAGE DE BŒUFS (traversée), LUEUR, POUSSIÈRE ET HERBE ────────────────

export const BOEUFS_DEFAUT = '/vitrine/boeufs-marche.webp';
const BOEUFS_FIXE = '/vitrine/boeufs-fixe.webp';
const RATIO_BOEUFS = 360 / 600;

const entre = (v: any, min: number, max: number) => Math.max(min, Math.min(max, Math.round(Number(v) || 0)));

export const largeurBoeufs = (largeur: number, taille: number) => Math.round(Math.max(220, Math.min(520, largeur * 0.34)) * entre(taille, 50, 200) / 100);

function BoeufsTraversee({ config, largeur }: { config: ConfigAgricole; largeur: number }) {
  const scene = useRef<HTMLDivElement>(null);
  const bete = useRef<HTMLDivElement>(null);
  const image = useRef<HTMLImageElement>(null);
  const toile = useRef<HTMLCanvasElement>(null);
  const [calme, setCalme] = useState(false);
  const src = (config.boeufsImage || '').trim() ? urlSure(config.boeufsImage) || BOEUFS_DEFAUT : BOEUFS_DEFAUT;
  const l = largeurBoeufs(largeur, config.boeufsTaille);
  const duree = entre(config.boeufsDuree, 5, 40) * 1000;
  const pause = entre(config.boeufsPause, 0, 60) * 1000;
  const hauteur = entre(config.boeufsHauteur, 0, 200);
  const { boeufsRepete, boeufsAllerRetour, poussiereActive, couleurPoussiere } = config;

  useEffect(() => {
    const m = typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    setCalme(!!m?.matches);
  }, []);

  useEffect(() => {
    const zone = scene.current, el = bete.current, img = image.current, cv = toile.current;
    if (calme || !zone || !el || !img || !cv) return;
    const ctx = cv.getContext('2d');
    type Grain = { x: number; y: number; vx: number; vy: number; age: number; vie: number; r: number };
    let grains: Grain[] = [];
    let trame = 0, visible = true, avant = 0, ecoule = -900, sens = 1, passages = 0;
    const dessiner = (t: number) => {
      trame = requestAnimationFrame(dessiner);
      const dt = avant ? Math.min(50, t - avant) : 16;
      avant = t;
      if (!visible) return;
      const W = zone.clientWidth, H = zone.clientHeight;
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
      const fini = !boeufsRepete && passages > 0;
      if (!fini) ecoule += dt;
      const enCourse = !fini && ecoule >= 0 && ecoule <= duree;
      if (enCourse) {
        const p = ecoule / duree;
        const x = sens > 0 ? -l + (W + l) * p : W - (W + l) * p;
        el.style.visibility = 'visible';
        el.style.transform = `translate3d(${x}px,0,0)`;
        img.style.transform = sens > 0 ? 'none' : 'scaleX(-1)';
        if (poussiereActive) {
          // la poussière sort derrière la charrue
          const charrue = sens > 0 ? x + l * 0.24 : x + l * 0.76;
          const sol = H - hauteur - l * 0.06;
          for (let i = 0; i < 2; i++) {
            grains.push({ x: charrue + (Math.random() - 0.5) * l * 0.24, y: sol - Math.random() * l * 0.04, vx: -sens * (0.2 + Math.random() * 1.1), vy: -Math.random() * 0.7, age: 0, vie: 900 + Math.random() * 900, r: (3 + Math.random() * 8) * (l / 400) });
          }
        }
      } else {
        el.style.visibility = 'hidden';
        if (!fini && ecoule > duree + pause) {
          ecoule = 0;
          passages += 1;
          if (boeufsAllerRetour) sens = -sens;
        } else if (!boeufsRepete && ecoule > duree) {
          passages += 1;
        }
      }
      if (!ctx) return;
      ctx.clearRect(0, 0, W, H);
      grains = grains.filter(g => (g.age += dt) < g.vie).slice(-240);
      for (const g of grains) {
        const k = dt / 16;
        g.x += g.vx * k; g.y += g.vy * k; g.r += 0.22 * k; g.vx *= 0.985;
        const halo = ctx.createRadialGradient(g.x, g.y, 0, g.x, g.y, g.r);
        halo.addColorStop(0, couleurPoussiere);
        halo.addColorStop(1, `${couleurPoussiere}00`);
        ctx.globalAlpha = 0.34 * (1 - g.age / g.vie);
        ctx.fillStyle = halo;
        ctx.beginPath(); ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    };
    trame = requestAnimationFrame(dessiner);
    const obs = typeof IntersectionObserver !== 'undefined' ? new IntersectionObserver(([e]) => { visible = e.isIntersecting; }) : null;
    obs?.observe(zone);
    return () => { cancelAnimationFrame(trame); obs?.disconnect(); };
  }, [calme, l, duree, pause, hauteur, boeufsRepete, boeufsAllerRetour, poussiereActive, couleurPoussiere]);

  const h = Math.round(l * RATIO_BOEUFS);
  const fixe = calme && src === BOEUFS_DEFAUT ? BOEUFS_FIXE : src;
  return (
    <div ref={scene} data-boeufs aria-hidden="true" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: h + hauteur + 60, overflow: 'hidden', pointerEvents: 'none', zIndex: 1 }}>
      <canvas ref={toile} style={{ position: 'absolute', inset: 0, zIndex: 2 }} />
      <div ref={bete} style={{ position: 'absolute', left: 0, bottom: hauteur, width: l, willChange: 'transform', zIndex: 1, visibility: calme ? 'visible' : 'hidden', transform: calme ? `translate3d(${Math.max(0, largeur - l - 24)}px,0,0)` : undefined }}>
        {config.lueurStyle === 'doree' && (
          <div data-lueur style={{ position: 'absolute', left: '-25%', right: '-25%', top: '-18%', bottom: '-22%', background: `radial-gradient(ellipse at center, ${config.couleurLueur}a6 0%, ${config.couleurLueur}55 35%, ${config.couleurLueur}00 70%)` }} />
        )}
        <div style={{ position: 'absolute', left: '12%', right: '10%', bottom: '1%', height: 16, borderRadius: '50%', background: 'rgba(0,0,0,.45)', filter: 'blur(8px)' }} />
        <img ref={image} src={fixe} alt="" style={{ display: 'block', width: '100%', height: 'auto', position: 'relative' }} />
      </div>
    </div>
  );
}

// ─── HERBE ────────────────────────────────────────────────────────────────────

// Hasard répétable : l'herbe ne change pas à chaque affichage
const hasard = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

const melange = (a: string, b: string, p: number) => {
  const v = (c: string, i: number) => parseInt(c.slice(1 + i * 2, 3 + i * 2), 16);
  return `#${[0, 1, 2].map(i => Math.round(v(a, i) * (1 - p) + v(b, i) * p).toString(16).padStart(2, '0')).join('')}`;
};

function Herbe({ largeur, couleur, reflet, devant }: { largeur: number; couleur: string; reflet: string; devant: boolean }) {
  const hauteur = devant ? 38 : 92;
  const W = Math.max(320, Math.round(largeur / 40) * 40);
  const touffes = useMemo(() => {
    const couches = devant
      ? [{ pas: 15, h: [10, 30], teinte: melange(couleur, reflet, 0.12), g: 900 }]
      : [{ pas: 24, h: [38, 84], teinte: melange(couleur, '#000000', 0.45), g: 100 }, { pas: 20, h: [24, 58], teinte: melange(couleur, '#000000', 0.15), g: 500 }];
    return couches.flatMap((c, k) => Array.from({ length: Math.ceil(W / c.pas) + 1 }, (_, i) => {
      const n = c.g + i * 17;
      const x = i * c.pas + (hasard(n) - 0.5) * c.pas;
      const brins = Array.from({ length: 6 }, (_, j) => {
        const bx = x + (hasard(n + j * 3 + 1) - 0.5) * c.pas * 0.9;
        const bh = c.h[0] + hasard(n + j * 3 + 2) * (c.h[1] - c.h[0]);
        const penche = (hasard(n + j * 3 + 3) - 0.5) * bh * 0.9;
        const ep = 1.6 + hasard(n + j) * 1.8;
        return `M${(bx - ep).toFixed(1)} ${hauteur}Q${(bx - ep * 0.3 + penche * 0.15).toFixed(1)} ${(hauteur - bh * 0.62).toFixed(1)} ${(bx + penche).toFixed(1)} ${(hauteur - bh).toFixed(1)}Q${(bx + ep * 0.5 + penche * 0.2).toFixed(1)} ${(hauteur - bh * 0.55).toFixed(1)} ${(bx + ep).toFixed(1)} ${hauteur}Z`;
      }).join('');
      return { cle: `${k}-${i}`, d: brins, teinte: c.teinte, delai: -((x / 260) + k * 0.7).toFixed(2), duree: 3.4 + k * 0.5, epi: hasard(n + 40) > 0.82 ? { x: x + (hasard(n + 41) - 0.5) * 12, y: hauteur - c.h[1] * 0.82 } : null };
    }));
  }, [W, couleur, reflet, devant, hauteur]);

  return (
    <svg data-herbe={devant ? 'avant' : 'arriere'} aria-hidden="true" width="100%" height={hauteur} viewBox={`0 0 ${W} ${hauteur}`} preserveAspectRatio="xMidYMax slice" style={{ position: 'absolute', left: 0, bottom: 0, pointerEvents: 'none', display: 'block' }}>
      {touffes.map(t => (
        <g key={t.cle} className="vag-touffe" style={{ animationDuration: `${t.duree}s`, animationDelay: `${t.delai}s` }}>
          <path d={t.d} fill={t.teinte} />
          {t.epi && !devant && <ellipse cx={t.epi.x} cy={t.epi.y} rx="1.8" ry="5" fill={reflet} opacity="0.75" />}
        </g>
      ))}
    </svg>
  );
}


// ─── CARTE ET FICHE PRODUIT ───────────────────────────────────────────────────

function Prix({ produit, config, taille }: { produit: ProduitAgricole; config: ConfigAgricole; taille: number }) {
  if (!config.prixVisibles || !produit.prix) return null;
  return (
    <p style={{ fontSize: taille, color: config.couleurAccent, fontWeight: 700, marginBottom: 4 }}>
      {produit.prix.toFixed(2)} $ {produit.unite && <span style={{ fontSize: 12, color: voile(config.couleurTexte, '80'), fontWeight: 400, fontFamily: INTER }}>/ {produit.unite}</span>}
    </p>
  );
}

function CarteProduit({ produit, config, police, onClick }: { produit: ProduitAgricole; config: ConfigAgricole; police: string; onClick: () => void }) {
  const cp = config.couleurAccent, ct = config.couleurTexte;
  return (
    <button type="button" className="vag-carte" onClick={onClick} style={{ background: voile(ct, '0a'), borderRadius: 4, overflow: 'hidden', cursor: 'pointer', textAlign: 'left', padding: 0, color: ct, minWidth: 0, display: 'block', width: '100%' }}>
      <div style={{ aspectRatio: '4/3', overflow: 'hidden', background: config.couleurPhotoVide, position: 'relative' }}>
        <Photo src={produit.photo} alt={produit.nom} fond={config.couleurPhotoVide} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
        {produit.categorie && (
          <div style={{ position: 'absolute', top: 12, left: 12, background: voile(config.couleurFond, 'd9'), backdropFilter: 'blur(4px)', padding: '4px 10px', borderRadius: 3 }}>
            <span style={{ fontSize: 10, fontFamily: INTER, letterSpacing: '0.12em', color: voile(ct, 'cc'), fontWeight: 600, textTransform: 'uppercase' }}>{produit.categorie}</span>
          </div>
        )}
      </div>
      <div style={{ padding: '14px 4px 6px' }}>
        <h3 style={{ fontFamily: police, fontSize: 20, fontWeight: 400, color: produit.vedette ? cp : ct, fontStyle: produit.vedette ? 'italic' : 'normal', marginBottom: 6 }}>{produit.nom}</h3>
        <Prix produit={produit} config={config} taille={15} />
        <p style={{ fontSize: 10, fontFamily: INTER, letterSpacing: '0.12em', color: voile(ct, '61'), textTransform: 'uppercase' }}>{produit.methode}</p>
      </div>
    </button>
  );
}

function ModalProduit({ produit, config, police, mobile, isPreview, onClose, onEcrire }: Ctx & { produit: ProduitAgricole; isPreview?: boolean; onClose: () => void; onEcrire: () => void }) {
  const cp = config.couleurAccent, ct = config.couleurTexte;
  useEffect(() => {
    const fn = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', fn);
    return () => window.removeEventListener('keydown', fn);
  }, [onClose]);
  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.88)', zIndex: isPreview ? 400 : 1200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <div role="dialog" aria-label={produit.nom} onClick={e => e.stopPropagation()} style={{ background: config.couleurCarte, borderRadius: 16, width: '100%', maxWidth: 680, display: 'flex', flexDirection: mobile ? 'column' : 'row', maxHeight: '92vh', overflowY: 'auto', boxShadow: '0 24px 64px rgba(0,0,0,0.7)', border: `1px solid ${voile(cp, '33')}` }}>
        <div style={{ flex: mobile ? '0 0 auto' : '0 0 45%', minHeight: mobile ? 200 : 320, height: mobile ? 200 : undefined, overflow: 'hidden', background: config.couleurPhotoVide }}>
          <Photo src={produit.photo} alt={produit.nom} fond={config.couleurPhotoVide} taille={64} style={{ width: '100%', height: '100%', objectFit: 'cover', minHeight: mobile ? 200 : 320, display: 'block' }} />
        </div>
        <div style={{ flex: 1, minWidth: 0, padding: mobile ? '24px 20px' : '32px 28px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', position: 'relative' }}>
          <button type="button" onClick={onClose} aria-label="Fermer" style={{ position: 'absolute', top: 10, right: 12, background: 'none', border: 'none', color: voile(ct, '99'), fontSize: 22, cursor: 'pointer', padding: 8 }}>✕</button>
          <div>
            <p style={{ fontSize: 11, color: cp, fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 10, paddingRight: 36 }}>{produit.categorie}</p>
            <h2 style={{ fontFamily: police, fontSize: 28, fontWeight: 400, color: ct, marginBottom: 12 }}>{produit.nom}</h2>
            <div style={{ marginBottom: 12 }}><Prix produit={produit} config={config} taille={22} /></div>
            <p style={{ fontSize: 14, color: voile(ct, 'bb'), lineHeight: 1.7, marginBottom: 16, fontFamily: INTER }}>{produit.description}</p>
            {produit.methode && <span style={{ fontSize: 11, background: voile(cp, '22'), color: cp, padding: '4px 12px', borderRadius: 20, fontWeight: 600 }}>{produit.methode}</span>}
          </div>
          {config.ecrireProduitTexte && (
            <button type="button" onClick={onEcrire} style={{ marginTop: 24, width: '100%', background: cp, color: config.couleurTexteBouton, border: 'none', borderRadius: 8, padding: 13, fontWeight: 800, fontSize: 14, cursor: 'pointer', fontFamily: INTER }}>
              {config.ecrireProduitTexte}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── CONTACT → messagerie du gestionnaire ─────────────────────────────────────

function SectionContact({ config, mobile, police, tactile, vendeurId, choix, seule }: Ctx & { tactile: boolean; vendeurId: number; choix: string; seule?: boolean }) {
  const cp = config.couleurAccent, ct = config.couleurTexte;
  const options = config.produits.filter(p => p.disponible && p.nom).map(p => p.nom);
  const champs: ChampFormulaire[] = [
    { id: 'prenom', type: 'text', label: config.champPrenom, placeholder: config.champPrenom, requis: true },
    { id: 'nom', type: 'text', label: config.champNom, placeholder: config.champNom, requis: true },
    { id: 'email', type: 'email', label: config.champEmail, placeholder: 'votre@courriel.ca', requis: true },
    { id: 'telephone', type: 'tel', label: config.champTelephone, placeholder: '(450) 555-0000' },
    ...(options.length ? [{ id: 'produit', type: 'select' as const, label: config.champProduit, placeholder: config.champProduitChoix, options, defaut: options.includes(choix) ? choix : undefined, largeurPleine: true }] : []),
    { id: 'precisions', type: 'textarea', label: config.champMessage, placeholder: config.champMessageExemple, largeurPleine: true },
  ];
  const lien: React.CSSProperties = { color: 'inherit', textDecoration: 'none' };
  return (
    <section style={{ background: config.couleurFond, borderTop: `1px solid ${voile(cp, '22')}`, textAlign: 'center', ...bloc(mobile), ...(seule ? { paddingTop: mobile ? 88 : 96, minHeight: 600 } : {}) }}>
      <p style={surtitre(cp)}>{config.contactSurtitre}</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'center', fontFamily: INTER, fontSize: 15, color: voile(ct, 'cc'), overflowWrap: 'anywhere' }}>
        {config.adresse && <span>📍 {config.adresse}</span>}
        {config.telephone && <span>📞 {tactile ? <a href={numero(config.telephone)} style={lien}>{config.telephone}</a> : config.telephone}</span>}
        {config.email && <span>✉️ <a href={`mailto:${config.email}`} style={lien}>{config.email}</a></span>}
        {config.heures && <span style={{ color: cp, fontWeight: 600 }}>🕗 {config.heures}</span>}
      </div>
      <div style={{ maxWidth: 640, margin: '40px auto 0', textAlign: 'left' }}>
        <AddonContactVitrine
          key={choix || 'contact'}
          isMobile={mobile}
          theme={{ primary: cp, primaryText: config.couleurTexteBouton, secondary: cp, bg: config.couleurCarte, text: ct, textDim: voile(ct, '99'), border: voile(cp, '44'), fontTitre: police, fontTexte: INTER }}
          data={{
            titre: config.formulaireTitre,
            champs,
            boutonTexte: config.formulaireBouton,
            messageSuccesTitre: config.succesTitre,
            messageSuccesTexte: config.succesTexte,
            messageSuccesEmoji: '🌾',
            endpoint: '/api/vitrines-contact',
            vendeurId,
            templateId: 'agricole',
            composerMessage: f => ({
              sujet: (f.produit ? `Question sur : ${f.produit}` : 'Message depuis le site').slice(0, 200),
              message: [f.produit && `Produit : ${f.produit}.`, f.precisions || 'Message envoyé depuis le site.'].filter(Boolean).join('\n'),
            }),
          }}
        />
      </div>
    </section>
  );
}

// ─── PIED DE PAGE ─────────────────────────────────────────────────────────────

function Pied({ config, mobile, police, tactile, vendeurId, aller }: Ctx & { tactile: boolean; vendeurId: number; aller: (p: Page) => void }) {
  const cp = config.couleurAccent, ct = config.couleurTexte, cf = config.couleurFond;
  const cacherBadge = useCacherBadge(vendeurId);
  const logo = urlSure(config.logoUrl);
  const titre: React.CSSProperties = { fontSize: 11, fontFamily: INTER, letterSpacing: '0.15em', color: voile(ct, '55'), textTransform: 'uppercase', marginBottom: 16 };
  const texte: React.CSSProperties = { fontSize: 13, color: voile(ct, '77'), lineHeight: 1.5, fontFamily: INTER, textDecoration: 'none', overflowWrap: 'anywhere' };
  const contacts = [
    { i: '📍', t: config.adresse, href: '' },
    { i: '📞', t: config.telephone, href: tactile ? numero(config.telephone) : '' },
    { i: '✉️', t: config.email, href: config.email ? `mailto:${config.email}` : '' },
  ].filter(x => x.t);
  return (
    <footer style={{ background: cf, borderTop: `1px solid ${voile(cp, '22')}`, padding: mobile ? '48px 24px 24px' : '56px 64px 32px' }}>
      <div style={{ maxWidth: 1280, margin: '0 auto' }}>
        {!!vendeurId && (
          <div style={{ paddingBottom: 32 }}>
            <BoutiqueInfolettre gestionnaireId={vendeurId} couleur={cp}
              theme={{ titre: ct, doux: voile(ct, '99'), bord: 'transparent', champFond: cf, champBord: voile(ct, '40'), champTexte: ct, boutonTexte: config.couleurTexteBouton }} />
          </div>
        )}
        <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0,1fr)' : 'minmax(0,2fr) minmax(0,1fr) minmax(0,1fr)', gap: 40, marginBottom: 40 }}>
          <div style={{ minWidth: 0 }}>
            {logo
              ? <img src={logo} alt={config.nomFerme} style={{ maxHeight: 72, maxWidth: 220, marginBottom: 12, display: 'block' }} />
              : <h3 style={{ fontFamily: police, fontSize: 28, fontWeight: 400, color: ct, fontStyle: 'italic', marginBottom: 12 }}>{config.nomFerme}</h3>}
            <p style={{ ...texte, lineHeight: 1.7, maxWidth: 260 }}>{config.sloganFooter}</p>
          </div>
          <div>
            <p style={titre}>{config.piedNavigation}</p>
            {([['accueil', config.piedAccueil], ['produits', config.piedProduits], ['ferme', config.piedFerme]] as [Page, string][]).map(([p, nom]) => (
              <button key={p} type="button" onClick={() => aller(p)} style={{ display: 'block', background: 'none', border: 'none', padding: 0, textAlign: 'left', fontSize: 14, color: voile(ct, '88'), cursor: 'pointer', marginBottom: 10, fontFamily: INTER }}>{nom}</button>
            ))}
          </div>
          <div style={{ minWidth: 0 }}>
            <p style={titre}>{config.piedContact}</p>
            {contacts.map(({ i, t, href }) => (
              <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 10, alignItems: 'flex-start' }}>
                <span style={{ fontSize: 14, flexShrink: 0 }}>{i}</span>
                {href ? <a href={href} style={{ ...texte, minWidth: 0 }}>{t}</a> : <span style={{ ...texte, minWidth: 0 }}>{t}</span>}
              </div>
            ))}
          </div>
        </div>
        <div style={{ borderTop: `1px solid ${voile(cp, '22')}`, paddingTop: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <p style={{ fontSize: 11, fontFamily: INTER, letterSpacing: '0.1em', color: voile(ct, '44') }}>{config.copyright}</p>
          <div style={{ fontSize: 12, fontFamily: INTER, color: voile(ct, '77') }}>
            <PolitiquesVitrine gestionnaireId={vendeurId} toujours={[{ slug: 'confidentialite', nom: 'Politique de confidentialité' }]} />
          </div>
          <p style={{ fontSize: 11, fontFamily: INTER, letterSpacing: '0.1em', color: voile(ct, '33') }}>{String(config.sloganFerme || '').toUpperCase()}</p>
        </div>
        {!cacherBadge && (
          <div style={{ paddingTop: 16, textAlign: 'center' }}>
            <a href="https://e-vendstudio.ca" target="_blank" rel="noopener noreferrer" style={{ fontFamily: INTER, fontSize: 10, color: voile(ct, '55'), textDecoration: 'none' }}>Propulsé par e-Vend Studio</a>
          </div>
        )}
      </div>
    </footer>
  );
}

// ─── COMPOSANT PRINCIPAL ──────────────────────────────────────────────────────

type Page = 'accueil' | 'produits' | 'ferme' | 'contact';

export interface TemplateAgricoleProps {
  config?: any;
  vendeurId?: number | string;
  isPreview?: boolean;
  siteId?: number | string;
  reservationActive?: boolean;
  abonnementActive?: boolean;
  pubActive?: boolean;
}

export default function TemplateAgricole({ config: configProp, vendeurId, isPreview, siteId, reservationActive, abonnementActive, pubActive }: TemplateAgricoleProps) {
  const config = completerAgricole(configProp);
  const vid = Number(vendeurId || 0);
  const cp = config.couleurAccent, cf = config.couleurFond, ct = config.couleurTexte;
  const police = getPolice(config.police);

  const [page, setPage] = useState<Page>('accueil');
  const [filtre, setFiltre] = useState('');
  const [produitActif, setProduitActif] = useState<ProduitAgricole | null>(null);
  const [choix, setChoix] = useState('');
  const [menuOuvert, setMenuOuvert] = useState(false);
  const { racine, largeur } = useLargeur();
  const tactile = useTactile();
  const mobile = largeur < 768;

  useEffect(() => { if (!isPreview) window.scrollTo(0, 0); }, []);

  const aller = (p: Page, produit = '') => {
    setPage(p); setChoix(produit); setMenuOuvert(false); setProduitActif(null);
    if (isPreview) racine.current?.scrollIntoView({ block: 'start' });
    else window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const disponibles = config.produits.filter(p => p.disponible);
  const vedettes = disponibles.filter(p => p.vedette);
  const accueilProduits = (vedettes.length ? vedettes : disponibles).slice(0, 6);
  const categories = Array.from(new Set(disponibles.map(p => p.categorie).filter(Boolean)));
  const filtres = filtre && categories.includes(filtre) ? disponibles.filter(p => p.categorie === filtre) : disponibles;

  const navItems: [Page, string][] = [['accueil', config.navAccueil], ['produits', config.navProduits], ['ferme', config.navFerme]];
  const ctx: Ctx = { config, mobile, police };
  const avecResa = !!reservationActive && !!siteId;
  const avecAbo = !!abonnementActive && !!siteId;
  const themeAddon = { primary: cp, accentSecondaire: cp, bg: cf, cardBg: config.couleurCarte, border: voile(cp, '33'), text: ct, textDim: voile(ct, '99'), fontTitre: police, fontTexte: INTER };
  const grille: React.CSSProperties = { display: 'grid', gridTemplateColumns: mobile ? 'minmax(0,1fr)' : 'repeat(auto-fill, minmax(280px, 1fr))', gap: 24 };
  const titreSection: React.CSSProperties = { fontFamily: police, fontWeight: 400, color: ct, fontStyle: 'italic' };
  const cartes = (liste: ProduitAgricole[]) => liste.map(p => <CarteProduit key={p.id} produit={p} config={config} police={police} onClick={() => setProduitActif(p)} />);

  // place réservée au bas de l'entête pour que les bœufs ne cachent pas le bouton
  const basHero = config.boeufsActif ? Math.round(largeurBoeufs(largeur, config.boeufsTaille) * RATIO_BOEUFS * (mobile ? 0.9 : 0.6)) + config.boeufsHauteur : 0;

  const sections: Record<string, React.ReactNode> = {
    hero: (
      <section style={{ position: 'relative', minHeight: isPreview ? 700 : '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', paddingTop: 64, overflow: 'hidden' }}>
        <FondHero config={config} />
        {config.herbeActive && <><style>{`@keyframes vag-vent{0%,100%{transform:skewX(-3deg)}50%{transform:skewX(4deg)}}.vag-touffe{transform-box:fill-box;transform-origin:50% 100%;animation:vag-vent 3.4s ease-in-out infinite}@media (prefers-reduced-motion:reduce){.vag-touffe{animation:none}}`}</style><Herbe largeur={largeur} couleur={config.couleurPrairie} reflet={cp} devant={false} /></>}
        {config.boeufsActif && <BoeufsTraversee config={config} largeur={largeur} />}
        {config.herbeActive && <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 38, zIndex: 1, pointerEvents: 'none' }}><Herbe largeur={largeur} couleur={config.couleurPrairie} reflet={cp} devant /></div>}
        <div style={{ position: 'relative', zIndex: 2, maxWidth: 800, padding: `0 24px ${basHero}px`, minWidth: 0 }}>
          <p style={{ fontSize: 10, fontFamily: INTER, letterSpacing: '0.3em', color: voile(cp, 'cc'), marginBottom: 28, textTransform: 'uppercase' }}>{config.heroSousTitre}</p>
          <h1 style={{ fontFamily: police, fontSize: 'clamp(40px, 9vw, 96px)', fontWeight: 400, color: ct, lineHeight: 1.05, marginBottom: 4 }}>{config.heroTitre1}</h1>
          <h1 style={{ fontFamily: police, fontSize: 'clamp(40px, 9vw, 96px)', fontWeight: 400, color: cp, lineHeight: 1.05, marginBottom: 30, fontStyle: 'italic' }}>{config.heroTitre2}</h1>
          <p style={{ fontSize: 'clamp(14px, 1.8vw, 17px)', color: voile(ct, 'cc'), maxWidth: 540, margin: '0 auto 36px', lineHeight: 1.8, fontFamily: INTER }}>{config.heroDescription}</p>
          {config.heroBouton && <button type="button" onClick={() => aller('produits')} style={boutonContour(config)}>{config.heroBouton} ↓</button>}
        </div>
        <div style={{ position: 'absolute', bottom: 0, left: '50%', transform: 'translateX(-50%)', width: 1, height: 60, background: `linear-gradient(to bottom, transparent, ${voile(cp, '66')})` }} />
      </section>
    ),
    engagements: config.engagements.length > 0 && (
      <section style={{ background: cf, borderTop: `1px solid ${voile(cp, '22')}` }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', ...bloc(mobile), ...grille, gap: mobile ? 40 : 0 }}>
          {config.engagements.map((e, i) => (
            <div key={i} style={{ padding: mobile ? 0 : '0 40px', textAlign: 'left', borderRight: !mobile && i < config.engagements.length - 1 ? `1px solid ${voile(cp, '22')}` : 'none', minWidth: 0 }}>
              <div style={{ width: 48, height: 48, borderRadius: '50%', border: `1px solid ${voile(cp, '55')}`, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 24, fontSize: 22 }}>{e.icone}</div>
              <h3 style={{ ...titreSection, fontSize: 22, marginBottom: 12 }}>{e.titre}</h3>
              <p style={{ fontSize: 14, color: voile(ct, '88'), lineHeight: 1.8, fontFamily: INTER }}>{e.description}</p>
            </div>
          ))}
        </div>
      </section>
    ),
    produits: accueilProduits.length > 0 && (
      <section style={{ background: cf, ...bloc(mobile) }}>
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 40, flexWrap: 'wrap', gap: 12 }}>
            <div>
              <p style={surtitre(cp, 8)}>{config.produitsSousTitre}</p>
              <h2 style={{ ...titreSection, fontSize: 'clamp(28px, 5vw, 48px)' }}>{config.produitsTitre}</h2>
            </div>
            {config.voirToutTexte && <button type="button" onClick={() => aller('produits')} style={{ background: 'none', border: 'none', padding: 0, fontSize: 12, fontFamily: INTER, color: cp, letterSpacing: '0.1em', cursor: 'pointer', fontWeight: 600 }}>{config.voirToutTexte}</button>}
          </div>
          <div style={grille}>{cartes(accueilProduits)}</div>
        </div>
      </section>
    ),
    philosophie: (
      <section style={{ position: 'relative', minHeight: 400, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', background: config.couleurPhotoVide }}>
        <div style={{ position: 'absolute', inset: 0 }}>
          {urlSure(config.philosophiePhoto) && <img src={urlSure(config.philosophiePhoto)} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }} />}
          <div style={{ position: 'absolute', inset: 0, background: voile(cf, 'bf') }} />
        </div>
        <div style={{ position: 'relative', zIndex: 2, textAlign: 'center', padding: '80px 24px', minWidth: 0 }}>
          <p style={{ ...surtitre(cp, 20), fontSize: 10 }}>{config.philosophieSurtitre}</p>
          <h2 style={{ ...titreSection, fontSize: 'clamp(28px, 5vw, 56px)' }}>{config.philosophieTitre}</h2>
        </div>
      </section>
    ),
    planning: avecResa && (
      <AddonReservationEcole theme={themeAddon} data={{
        siteId, reservationActive: true,
        titreLabel: config.planningSurtitre, titre: config.planningTitre, titreAccent: config.planningTitreAccent,
        labelBoutonHeader: config.planningBouton,
        onClicBoutonHeader: () => aller('contact'),
        couleurParStyle: () => cp,
      }} />
    ),
    abonnements: avecAbo && (
      <AddonAbonnementEcole theme={themeAddon} data={{ siteId, abonnementActif: true, titreLabel: config.abonnementSurtitre, titre: config.abonnementTitre, titreAccent: config.abonnementTitreAccent }} />
    ),
    sponsors: pubActive && !!vid && (
      <AddonPubSponsor
        theme={{ primary: cp, bg: cf, cardBg: config.couleurCarte, border: voile(cp, '33'), text: ct, textDim: voile(ct, '99'), fontTitre: police, fontTexte: INTER }}
        data={{ siteId: vid, gestionnaireId: vid, pubActive: true, categorieSite: 'general', titreLabel: config.partenairesTitre }} />
    ),
    contact: <SectionContact {...ctx} tactile={tactile} vendeurId={vid} choix="" />,
  };
  const actives = [...config.sections].filter(s => s.actif).sort((a, b) => a.ordre - b.ordre);
  const logo = urlSure(config.logoUrl);
  const carte = config.carteActive ? urlCarteAgricole(config) : '';

  return (
    <div ref={racine} className="vag" style={{ position: 'relative', background: cf, color: ct, minHeight: isPreview ? 700 : '100vh', fontFamily: "'Cormorant Garamond', Georgia, serif", overflowX: 'clip', overflowWrap: 'break-word' }}>
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Dancing+Script:wght@400;600;700&family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;1,300;1,400&family=Inter:wght@300;400;500;600;700&display=swap" />
      <style>{`
        :where(.vag) * { box-sizing:border-box; margin:0; padding:0; }
        .vag-lien { transition:color .2s; cursor:pointer; background:none; border:none; border-bottom:1px solid transparent; padding:0 0 2px; font-family:${INTER}; font-size:11px; font-weight:600; letter-spacing:.15em; color:${voile(ct, '88')}; white-space:nowrap; }
        .vag-lien:hover, .vag-lien.actif { color:${cp}; }
        .vag-lien.actif { border-bottom-color:${cp}; }
        .vag-carte { border:1px solid ${voile(ct, '0f')}; font-family:inherit; }
        .vag-carte:hover, .vag-carte:focus-visible { border-color:${voile(cp, '55')}; }
      `}</style>

      <nav style={{ position: isPreview ? 'absolute' : 'fixed', top: 0, left: 0, right: 0, zIndex: 1000, background: voile(cf, 'f2'), backdropFilter: 'blur(12px)', borderBottom: `1px solid ${voile(cp, '18')}` }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', padding: mobile ? '0 16px' : '0 28px', height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
          <button type="button" aria-label={config.nomFerme} onClick={() => aller('accueil')} style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', minWidth: 0, overflow: 'hidden', textAlign: 'left' }}>
            {logo
              ? <img src={logo} alt={config.nomFerme} style={{ maxHeight: 44, maxWidth: 180, display: 'block' }} />
              : <span style={{ display: 'block', fontFamily: police, fontSize: mobile ? 20 : 24, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: ct }}>{config.nomFerme}</span>}
          </button>
          {mobile ? (
            <button type="button" onClick={() => setMenuOuvert(!menuOuvert)} aria-label="Menu" aria-expanded={menuOuvert} style={{ background: 'none', border: 'none', color: ct, fontSize: 24, cursor: 'pointer', padding: '6px 8px', flexShrink: 0 }}>{menuOuvert ? '✕' : '☰'}</button>
          ) : (
            <div style={{ display: 'flex', gap: 'clamp(20px, 3vw, 40px)' }}>
              {navItems.map(([p, nom]) => <button key={p} type="button" className={`vag-lien${page === p ? ' actif' : ''}`} onClick={() => aller(p)}>{nom}</button>)}
            </div>
          )}
        </div>
        {mobile && menuOuvert && (
          <div style={{ background: cf, borderTop: `1px solid ${voile(cp, '18')}`, padding: '12px 28px' }}>
            {navItems.map(([p, nom]) => (
              <button key={p} type="button" onClick={() => aller(p)} style={{ display: 'block', width: '100%', textAlign: 'left', background: 'none', border: 'none', borderBottom: `1px solid ${voile(cp, '15')}`, padding: '14px 0', fontSize: 12, fontFamily: INTER, fontWeight: 600, letterSpacing: '0.15em', color: page === p ? cp : voile(ct, 'aa'), cursor: 'pointer' }}>{nom}</button>
            ))}
          </div>
        )}
      </nav>

      {produitActif && <ModalProduit {...ctx} produit={produitActif} isPreview={isPreview} onClose={() => setProduitActif(null)} onEcrire={() => aller('contact', produitActif.nom)} />}

      {page === 'accueil' && (
        <div style={{ paddingTop: actives[0]?.id === 'hero' ? 0 : 64 }}>
          {actives.map(s => <React.Fragment key={s.id}>{sections[s.id]}</React.Fragment>)}
        </div>
      )}

      {page === 'produits' && (
        <section style={{ background: cf, minHeight: 600, padding: mobile ? '88px 24px 64px' : '96px 64px 80px' }}>
          <div style={{ maxWidth: 1280, margin: '0 auto' }}>
            <div style={{ marginBottom: 40 }}>
              <p style={surtitre(cp, 10)}>{config.produitsSousTitre}</p>
              <h1 style={{ ...titreSection, fontSize: 'clamp(32px, 6vw, 56px)' }}>{config.produitsTitre}</h1>
            </div>
            <div style={{ display: 'flex', gap: 10, marginBottom: 40, flexWrap: 'wrap' }}>
              {['', ...categories].map(cat => {
                const actif = (categories.includes(filtre) ? filtre : '') === cat;
                return (
                  <button key={cat || '_tous'} type="button" onClick={() => setFiltre(cat)}
                    style={{ padding: '8px 20px', border: `1px solid ${actif ? cp : voile(cp, '44')}`, borderRadius: 20, background: actif ? cp : 'transparent', color: actif ? config.couleurTexteBouton : voile(ct, '88'), fontSize: 12, fontFamily: INTER, fontWeight: 600, letterSpacing: '0.1em', cursor: 'pointer', transition: 'all .2s', textTransform: 'uppercase' }}>
                    {cat || config.filtreTousTexte}
                  </button>
                );
              })}
            </div>
            <div style={grille}>{cartes(filtres)}</div>
          </div>
        </section>
      )}

      {page === 'ferme' && (
        <div style={{ background: cf }}>
          <section style={{ padding: mobile ? '88px 24px 64px' : '96px 64px' }}>
            <div style={{ maxWidth: 1280, margin: '0 auto', display: 'flex', gap: mobile ? 32 : 64, alignItems: mobile ? 'stretch' : 'flex-start', flexWrap: mobile ? 'nowrap' : 'wrap', flexDirection: mobile ? 'column' : 'row' }}>
              <div style={{ flex: mobile ? '0 0 auto' : '1 1 380px', minWidth: 0 }}>
                <p style={surtitre(cp, 20)}>{config.fermeHistoireSousTitre}</p>
                <h2 style={{ ...titreSection, fontSize: 'clamp(26px, 4vw, 44px)', lineHeight: 1.3, marginBottom: 32 }}>{config.fermeHistoireTitre}</h2>
                {config.fermeHistoireTextes.map((t, i) => <p key={i} style={{ fontSize: 15, color: voile(ct, 'cc'), lineHeight: 1.9, marginBottom: 16, fontFamily: INTER }}>{t}</p>)}
              </div>
              <div style={{ flex: mobile ? '0 0 auto' : '1 1 340px', borderRadius: '0 60px 0 0', overflow: 'hidden', maxHeight: 520, background: config.couleurPhotoVide }}>
                <Photo src={config.fermeHistoirePhoto} alt="ferme" fond={config.couleurPhotoVide} taille={72} style={{ width: '100%', height: '100%', objectFit: 'cover', minHeight: mobile ? 260 : 380, display: 'block' }} />
              </div>
            </div>
          </section>

          <section style={{ background: cf, borderTop: `1px solid ${voile(cp, '22')}`, textAlign: 'center', ...bloc(mobile) }}>
            <p style={surtitre(cp)}>{config.fermeEngagementsSousTitre}</p>
            <h2 style={{ ...titreSection, fontSize: 'clamp(26px, 4vw, 44px)', marginBottom: 56 }}>{config.fermeEngagementsTitre}</h2>
            <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0,1fr)' : 'repeat(auto-fill, minmax(260px, 1fr))', gap: 40, maxWidth: 1000, margin: '0 auto', textAlign: 'left' }}>
              {config.fermeEngagements.map((e, i) => (
                <div key={i} style={{ minWidth: 0 }}>
                  <div style={{ width: 44, height: 44, borderRadius: '50%', border: `1px solid ${voile(cp, '55')}`, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 20, fontSize: 20 }}>{e.icone}</div>
                  <h3 style={{ ...titreSection, fontSize: 20, marginBottom: 10 }}>{e.titre}</h3>
                  <p style={{ fontSize: 13, color: voile(ct, '88'), lineHeight: 1.8, fontFamily: INTER }}>{e.description}</p>
                </div>
              ))}
            </div>
          </section>

          <section style={{ textAlign: 'center', borderTop: `1px solid ${voile(cp, '22')}`, ...bloc(mobile) }}>
            <p style={surtitre(cp)}>{config.visiteSurtitre}</p>
            <h2 style={{ ...titreSection, fontSize: 'clamp(28px, 5vw, 52px)', marginBottom: 24 }}>{config.fermeVisiteTitre}</h2>
            <p style={{ fontSize: 15, color: voile(ct, 'cc'), maxWidth: 640, margin: '0 auto 32px', lineHeight: 1.8, fontFamily: INTER }}>{config.fermeVisiteTexte}</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <p style={{ fontSize: 14, color: voile(ct, '88'), fontFamily: INTER }}>{config.fermeAdresse}</p>
              <p style={{ fontSize: 14, color: voile(ct, '88'), fontFamily: INTER }}>{config.fermeCp} {config.fermeVille}</p>
              <p style={{ fontSize: 14, color: cp, fontFamily: INTER, fontWeight: 600 }}>{config.fermeHoraires}</p>
            </div>
            {carte && (
              <div style={{ maxWidth: 800, height: mobile ? 240 : 320, margin: '32px auto 0', borderRadius: 12, overflow: 'hidden', border: `1px solid ${voile(cp, '33')}` }}>
                <iframe src={carte} width="100%" height="100%" style={{ border: 0, display: 'block' }} allowFullScreen loading="lazy" title="Carte de la ferme" />
              </div>
            )}
            {config.visiteBouton && <button type="button" onClick={() => aller('contact')} style={{ ...boutonContour(config), marginTop: 32 }}>{config.visiteBouton}</button>}
          </section>
        </div>
      )}

      {page === 'contact' && <SectionContact {...ctx} tactile={tactile} vendeurId={vid} choix={choix} seule />}

      <Pied {...ctx} tactile={tactile} vendeurId={vid} aller={aller} />
    </div>
  );
}