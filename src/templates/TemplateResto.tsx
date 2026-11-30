// src/templates/TemplateResto.tsx
// e-Vend Studio — Template Restaurant & Fast Food (vitrine-resto)
// Style : fond noir #0a0a0a / orange #e8820a, typo Oswald + Caveat + Inter — sections ON/OFF + réordonnables — Gratuit
// Contenu enregistré dans config.resto du site (les anciens réglages « à plat » sont encore lus).
// Add-ons branchés ici : Contact (demande de table + contact → messagerie), Infolettre, Pub sponsor, Réservation, Abonnement, « Cacher Propulsé par ».

import React, { useState, useEffect, useRef } from 'react';
import AddonContactVitrine, { ChampFormulaire } from '../addons/contact/AddonContactVitrine';
import AddonPubSponsor from '../addons/pub-sponsor/AddonPubSponsor';
import AddonsReservationVitrine, { PropsReservationVitrine } from '../addons/vitrine/AddonsReservationVitrine';
import BoutiqueInfolettre from '../components/BoutiqueInfolettre';
import PolitiquesVitrine from '../components/PolitiquesVitrine';
import { completer, lienWeb, texteSur, useCacherBadge, useLargeur, voile } from './communVitrine';

// ─── TYPES ────────────────────────────────────────────────────────────────────

export interface SectionConfig { id: string; actif: boolean; ordre: number; label: string; }

export interface PlatMenu {
  nom: string; description: string; ingredients: string; prix: string; photo: string;
  categorie: string; // 'burgers' (plats principaux) ou 'accompagnements'
  vedette?: boolean;
}

export interface AvisResto { texte: string; auteur: string; role: string; photo: string; note: number; }

export interface ConfigResto {
  nomResto: string; logoEmoji: string; logoUrl: string;
  // Accueil
  heroSurtitre: string; slogan: string; sloganAccent: string; description: string; bandeau: string;
  boutonsCommande: string; boutonsMenu: string; lienCommande: string;
  // Photos
  photoHero: string; photosHero: string[]; photoQualite: string; photoAPropos1: string; photoAPropos2: string; photoReservation: string;
  // Couleurs
  couleurFond: string; couleurAccent: string; couleurFondCarte: string;
  // Menu
  specialSurtitre: string; specialTitre: string; specialTitreAccent: string;
  menuSurtitre: string; menuTitre: string; menuTitreAccent: string;
  accSurtitre: string; accTitre: string; accTitreAccent: string;
  plats: PlatMenu[];
  qualiteTitre: string; qualiteTitreAccent: string;
  // À propos
  aproposSurtitre: string; aPropsTitre: string; aPropsTexte1: string; aPropsTexte2: string;
  // Avis
  avisSurtitre: string; avisTitre: string; avisTitreAccent: string; avis: AvisResto[];
  // Demande de table
  resaTitre: string; resaTitreAccent: string; resaSurtitre: string; descReservation: string;
  statsClients: string; statsClientsLabel: string; statsMoments: string; statsMomentsLabel: string;
  // Contact
  contactSurtitre: string; contactTitre: string; contactTitreAccent: string; contactTexte: string; formContactTitre: string;
  adresse: string; ville: string; telephone: string; email: string; horaires: string[]; carteActive: boolean;
  reseaux: { facebook?: string; instagram?: string; twitter?: string };
  sections: SectionConfig[];
}

const pex = (id: number, w: number) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}`;

export const CONFIG_RESTO_DEFAUT: ConfigResto = {
  nomResto: 'BurgerLab',
  logoEmoji: '🍔',
  logoUrl: '',

  heroSurtitre: '🔥 Fraîcheur & Innovation',
  slogan: 'Le paradis ultime',
  sloganAccent: 'du burger.',
  description: 'Bienvenue chez BurgerLab — là où la saveur rencontre l\'innovation! Dégustez nos burgers artisanaux, préparés avec des ingrédients frais et des recettes audacieuses.',
  bandeau: '🍔 Burgers artisanaux, 🍟 Frites maison, 🧀 Ingrédients frais, 🌶 Sauces signature',
  boutonsCommande: 'Commander maintenant',
  boutonsMenu: 'Voir le menu',
  lienCommande: '',

  photoHero: pex(1639557, 1200),
  photosHero: [1633578, 1639557, 3219547, 2983101, 1639562].map(id => pex(id, 600)),
  photoQualite: pex(1639562, 1600),
  photoAPropos1: pex(3219547, 800),
  photoAPropos2: pex(1633578, 800),
  photoReservation: pex(260922, 1200),

  couleurFond: '#0a0a0a',
  couleurAccent: '#e8820a',
  couleurFondCarte: '#141414',

  specialSurtitre: 'De notre menu',
  specialTitre: 'Découvrez nos',
  specialTitreAccent: 'Offres spéciales',
  menuSurtitre: 'Menu complet',
  menuTitre: 'Découvrez nos',
  menuTitreAccent: 'Spécialités',
  accSurtitre: 'Côté',
  accTitre: 'Savourez les',
  accTitreAccent: 'Croustillants',
  plats: [
    { nom: 'Burger Double Classique', description: 'Le classique revisité', ingredients: 'Bœuf, fromage fondu, laitue, tomate, cornichons, mayo maison', prix: '16.99$', photo: pex(1639557, 600), categorie: 'burgers', vedette: false },
    { nom: 'Burger Noir Signature', description: 'Notre pièce de résistance', ingredients: 'Pain noir, bœuf wagyu, bacon croustillant, fromage suisse, aïoli truffe', prix: '22.99$', photo: pex(2983101, 600), categorie: 'burgers', vedette: true },
    { nom: 'Burger Dinde & Avocat', description: 'Léger et savoureux', ingredients: 'Dinde, avocat, laitue, tomate, mayo citronnée', prix: '17.99$', photo: pex(1633578, 600), categorie: 'burgers', vedette: false },
    { nom: 'Burger Truffe & Champignons', description: 'Raffinement en bouche', ingredients: 'Bœuf, aïoli à la truffe, champignons sautés, fromage suisse, oignons caramélisés', prix: '19.99$', photo: pex(1639562, 600), categorie: 'burgers', vedette: false },
    { nom: 'Poutine Signature', description: 'Le classique québécois', ingredients: 'Frites, fromage en grains, sauce maison', prix: '8.99$', photo: pex(1583884, 600), categorie: 'accompagnements', vedette: false },
    { nom: 'Rondelles d\'Oignon', description: 'Croustillantes à souhait', ingredients: 'Oignons panés, sauce ranch maison', prix: '7.99$', photo: pex(2271107, 600), categorie: 'accompagnements', vedette: false },
    { nom: 'Bâtonnets de Mozzarella', description: 'Irrésistiblement fondants', ingredients: 'Mozzarella, chapelure dorée, sauce marinara', prix: '9.99$', photo: pex(1583884, 600), categorie: 'accompagnements', vedette: false },
  ],
  qualiteTitre: 'Découvrez notre',
  qualiteTitreAccent: 'Qualité authentique',

  aproposSurtitre: 'Notre histoire',
  aPropsTitre: 'Notre histoire',
  aPropsTexte1: 'Chez BurgerLab, nous sommes passionnés par la création de burgers qui éveillent vos papilles. En utilisant les ingrédients les plus frais et des recettes créatives, nous livrons des saveurs inoubliables à chaque bouchée.',
  aPropsTexte2: 'BurgerLab a démarré avec un rêve simple : créer l\'expérience burger parfaite. Fondé par des amoureux de la gastronomie, nous avons combiné des ingrédients frais, des saveurs audacieuses et une passion pour l\'innovation.',

  avisSurtitre: 'Avis',
  avisTitre: 'Ce que disent',
  avisTitreAccent: 'nos clients',
  // Avis d'exemple : une étiquette « Exemple » les accompagne tant que leur texte n'est pas changé
  avis: [
    { texte: 'BurgerLab ne déçoit jamais! Les burgers sont parfaits et les frites sont à tomber. On reviendra chaque semaine!', auteur: 'Justin S.', role: 'Client fidèle', photo: pex(1239291, 200), note: 5 },
    { texte: 'Les meilleurs burgers en ville, sans aucun doute. La viande est fraîche, le service est rapide et l\'ambiance est super.', auteur: 'Marie T.', role: 'Blogueuse culinaire', photo: pex(3763188, 200), note: 5 },
    { texte: 'On a commandé pour tout le bureau et tout le monde a adoré. Service impeccable et livraison rapide!', auteur: 'Pierre L.', role: 'Directeur commercial', photo: pex(3756678, 200), note: 5 },
  ],

  resaTitre: 'Réserver une',
  resaTitreAccent: 'Table',
  resaSurtitre: 'Sublimez votre expérience',
  descReservation: 'Réservez votre place chez BurgerLab dès aujourd\'hui! Que ce soit pour un repas décontracté ou une occasion spéciale, réservez une table pour profiter de nos burgers signature et de notre ambiance vibrante.',
  statsClients: '300+',
  statsClientsLabel: 'Clients chaque jour',
  statsMoments: '180+',
  statsMomentsLabel: 'Moments mémorables',

  contactSurtitre: 'Contactez-nous',
  contactTitre: 'Visitez notre',
  contactTitreAccent: 'Restaurant',
  contactTexte: 'Des questions ou besoin d\'aide? Contactez BurgerLab! Nous sommes là pour rendre votre expérience burger incroyable.',
  formContactTitre: 'Écrivez-nous',
  adresse: '1234 rue Sainte-Catherine Ouest',
  ville: 'Montréal, QC H3G 1P2',
  telephone: '(514) 555-0188',
  email: 'info@burgerlab.ca',
  horaires: ['Lun – Jeu : 11h – 22h', 'Ven – Sam : 11h – 23h', 'Dim : 12h – 21h'],
  carteActive: true,
  // « # » = icône d’exemple affichée sans lien
  reseaux: { facebook: '#', instagram: '#', twitter: '#' },

  sections: [
    { id: 'hero', actif: true, ordre: 1, label: 'Hero (accueil)' },
    { id: 'special', actif: true, ordre: 2, label: 'Offre spéciale' },
    { id: 'menu', actif: true, ordre: 3, label: 'Menu complet' },
    { id: 'accompagnements', actif: true, ordre: 4, label: 'Accompagnements' },
    { id: 'qualite', actif: true, ordre: 5, label: 'Notre qualité (CTA)' },
    { id: 'apropos', actif: true, ordre: 6, label: 'À propos' },
    { id: 'avis', actif: true, ordre: 7, label: 'Avis clients' },
    { id: 'reservation', actif: true, ordre: 8, label: 'Réservation de table' },
    { id: 'contact', actif: true, ordre: 9, label: 'Contact & Carte' },
  ],
};

export const avisEstExemple = (a: AvisResto) => CONFIG_RESTO_DEFAUT.avis.some(e => e.texte === a.texte);

// ─── LECTURE DES RÉGLAGES ─────────────────────────────────────────────────────

const texte = (v: any) => (typeof v === 'string' ? v : '');
const objets = (l: any[]) => l.filter(x => x && typeof x === 'object');
const chaines = (l: any[]) => l.filter(x => typeof x === 'string') as string[];

export function completerResto(c: any): ConfigResto {
  const r = completer(CONFIG_RESTO_DEFAUT, c);
  const recues = objets(r.sections);
  const sections = CONFIG_RESTO_DEFAUT.sections
    .map(d => {
      const s: any = recues.find((x: any) => x.id === d.id);
      return s ? { ...d, actif: !!s.actif, ordre: Number(s.ordre) || d.ordre } : d;
    })
    .sort((a, b) => a.ordre - b.ordre);
  return {
    ...r,
    sections,
    horaires: chaines(r.horaires),
    photosHero: chaines(r.photosHero),
    reseaux: { facebook: texte(r.reseaux.facebook), instagram: texte(r.reseaux.instagram), twitter: texte(r.reseaux.twitter) },
    plats: objets(r.plats).map(p => ({ nom: texte(p.nom), description: texte(p.description), ingredients: texte(p.ingredients), prix: texte(p.prix), photo: texte(p.photo), categorie: texte(p.categorie) || 'burgers', vedette: !!p.vedette })),
    avis: objets(r.avis).map(a => ({ texte: texte(a.texte), auteur: texte(a.auteur), role: texte(a.role), photo: texte(a.photo), note: Math.min(5, Math.max(1, Math.round(Number(a.note)) || 5)) })),
  };
}

const estSombre = (c: any) => typeof c === 'string' && /^#[0-9a-fA-F]{6}$/.test(c) && texteSur(c) === '#fff';

// config.resto, sinon les anciens réglages enregistrés directement à la racine
export function lireConfigResto(config: any) {
  if (config?.resto) return config.resto;
  if (!(typeof config?.nomResto === 'string' || Array.isArray(config?.plats))) return undefined;
  const ancien = { ...config };
  // Des couleurs au fond pâle venant d'un autre template sont ignorées
  if (!estSombre(ancien.couleurFond)) { delete ancien.couleurFond; delete ancien.couleurFondCarte; }
  return ancien;
}

// ─── HELPERS ──────────────────────────────────────────────────────────────────

const OSWALD = "'Oswald', 'Arial Narrow', sans-serif";
const CAVEAT = "'Caveat', cursive";
const INTER = "'Inter', system-ui, sans-serif";
const GRAIN = 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'300\' height=\'300\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.9\' numOctaves=\'4\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23n)\' opacity=\'0.04\'/%3E%3C/svg%3E")';
const fondImage = (url: string) => (url ? `url("${url.replace(/["\\\n\r]/g, encodeURIComponent)}")` : undefined);
const cacherSiCassee = (e: React.SyntheticEvent<HTMLImageElement>) => { e.currentTarget.style.visibility = 'hidden'; };

export function adresseCarteResto(c: ConfigResto) {
  const q = [c.adresse.trim(), c.ville.trim()].filter(Boolean).join(', ');
  return c.carteActive && c.adresse.trim() ? `https://maps.google.com/maps?q=${encodeURIComponent(q)}&t=&z=15&ie=UTF8&iwloc=&output=embed` : '';
}

function aujourdhui() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// Apparition au défilement : repasse à chaque rendu (changement de page, ajouts depuis la page config)
function useScrollReveal(racine: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const el = racine.current;
    if (!el) return;
    const caches = Array.from(el.querySelectorAll('.vre-rev:not(.vre-vu)'));
    if (typeof IntersectionObserver === 'undefined') { caches.forEach(x => x.classList.add('vre-vu')); return; }
    const obs = new IntersectionObserver(
      entrees => entrees.forEach(e => { if (e.isIntersecting) { e.target.classList.add('vre-vu'); obs.unobserve(e.target); } }),
      { threshold: 0.05 }
    );
    caches.forEach(x => obs.observe(x));
    return () => obs.disconnect();
  });
}

// Carrousel des photos du haut (change aux 3,5 s)
function useCarrousel(nb: number) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (nb < 2) return;
    const id = setInterval(() => setI(p => (p + 1) % nb), 3500);
    return () => clearInterval(id);
  }, [nb]);
  return [nb ? i % nb : 0, setI] as const;
}

function Exemple() {
  return <span style={{ display: 'inline-block', fontFamily: INTER, fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', border: '1px solid currentColor', borderRadius: 4, padding: '2px 7px', opacity: 0.7, verticalAlign: 'middle' }}>Exemple</span>;
}

// ─── COMPOSANT PRINCIPAL ──────────────────────────────────────────────────────

type Vue = 'accueil' | 'apropos' | 'menu' | 'avis' | 'reservation' | 'contact';

export interface TemplateRestoProps extends PropsReservationVitrine {
  config?: any;
  vendeurId?: number;
  pubActive?: boolean;
  isPreview?: boolean;
}

export default function TemplateResto({ config: configProp, vendeurId, pubActive, isPreview, siteId, reservationActive, abonnementActif }: TemplateRestoProps) {
  const config = completerResto(configProp);
  const co = config.couleurAccent;
  const cf = config.couleurFond;
  const cfk = config.couleurFondCarte;
  const surCo = texteSur(co) === '#fff' ? '#ffffff' : '#111111';
  const sombre = texteSur(cf) === '#fff';
  const encre = (fond: string) => (texteSur(fond) === '#fff' ? '#ffffff' : '#111111');
  const txt = encre(cf);
  const txtK = encre(cfk);
  const doux = voile(txt, 'a6');
  const douxK = voile(txtK, 'a6');
  // Bandes alternées d'origine sur fond sombre ; sur fond pâle, on reprend la couleur des cartes
  const fondSpecial = sombre ? '#0d0d1a' : cfk;
  const fondBande = sombre ? '#0d0d0d' : cfk;
  const txtBande = encre(fondBande);

  const [vue, setVue] = useState<Vue>('accueil');
  const [menuOuvert, setMenuOuvert] = useState(false);
  const [avisActif, setAvisActif] = useState(0);
  const { racine, largeur } = useLargeur();
  const isMobile = largeur < 900;
  const petit = largeur < 600;
  const cacherBadge = useCacherBadge(vendeurId);
  useScrollReveal(racine);

  const miniatures = config.photosHero.filter(u => u.trim());
  const grandes = miniatures.length ? miniatures : [config.photoHero].filter(Boolean);
  const [photoActive, setPhotoActive] = useCarrousel(grandes.length);

  const aller = (v: Vue) => {
    setMenuOuvert(false); setVue(v);
    if (isPreview) racine.current?.scrollIntoView({ block: 'start' });
    else window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const ancre = (id: string) => {
    setMenuOuvert(false); setVue('accueil');
    setTimeout(() => racine.current?.querySelector(`#${id}`)?.scrollIntoView({ behavior: 'smooth' }), 60);
  };

  const mains = config.plats.filter(p => p.categorie === 'burgers');
  const accomps = config.plats.filter(p => p.categorie === 'accompagnements');
  const lienCommande = lienWeb(config.lienCommande);
  const avecResa = !!reservationActive && !!siteId;
  const avecAbo = !!abonnementActif && !!siteId;
  const liens: { nom: string; actif: boolean; clic: () => void; ici?: boolean }[] = [
    { nom: 'Accueil', actif: true, clic: () => aller('accueil'), ici: vue === 'accueil' },
    { nom: 'À propos', actif: true, clic: () => aller('apropos'), ici: vue === 'apropos' },
    { nom: 'Menu', actif: config.plats.length > 0, clic: () => aller('menu'), ici: vue === 'menu' },
    { nom: 'Avis', actif: config.avis.length > 0, clic: () => aller('avis'), ici: vue === 'avis' },
    { nom: 'Réservation', actif: true, clic: () => aller('reservation'), ici: vue === 'reservation' },
    { nom: 'Disponibilités', actif: avecResa, clic: () => ancre('vre-reserver') },
    { nom: 'Abonnements', actif: avecAbo, clic: () => ancre('vre-abonnements') },
    { nom: 'Contact', actif: true, clic: () => aller('contact'), ici: vue === 'contact' },
  ].filter(l => l.actif);
  const avecMenu = largeur < (liens.length > 6 ? 1260 : 1060);

  const dedans: React.CSSProperties = { maxWidth: 1280, margin: '0 auto' };
  const marge: React.CSSProperties = { padding: isMobile ? '56px 18px' : '96px 40px' };
  const deux: React.CSSProperties = { display: 'grid', gridTemplateColumns: isMobile ? 'minmax(0, 1fr)' : 'repeat(2, minmax(0, 1fr))', gap: isMobile ? 32 : 72, alignItems: 'center' };
  const taille = (min: number, part: number, max: number) => Math.round(Math.max(min, Math.min(max, largeur * part)));
  const script: React.CSSProperties = { fontFamily: CAVEAT, fontSize: 22, color: co, marginBottom: 10 };
  const titre: React.CSSProperties = { fontFamily: OSWALD, fontWeight: 700, fontSize: taille(30, 0.04, 54), lineHeight: 1.1, textTransform: 'uppercase' };
  const para: React.CSSProperties = { fontFamily: INTER, fontSize: 14, lineHeight: 1.8 };
  const couleur = (t: string) => <span style={{ color: co }}>{t}</span>;
  const bouton: React.CSSProperties = { display: 'inline-block', background: co, color: surCo, border: `2px solid ${co}`, borderRadius: 50, padding: '11px 24px', fontFamily: OSWALD, fontSize: 14, fontWeight: 600, letterSpacing: '0.05em', cursor: 'pointer', textDecoration: 'none', textAlign: 'center' };
  const themeAddon = { primary: co, bg: cf, cardBg: cfk, border: voile(txt, '26'), text: txt, textDim: doux, fontTitre: OSWALD, fontTexte: INTER };

  // Commander : lien externe s'il y en a un, sinon la réservation de table
  const btnCommande = (style: React.CSSProperties = {}, libelle?: string) => (lienCommande
    ? <a className="vre-btn" href={lienCommande} target="_blank" rel="noopener noreferrer" style={{ ...bouton, ...style }}>{libelle || config.boutonsCommande || 'Commander'}</a>
    : <button type="button" className="vre-btn" onClick={() => aller('reservation')} style={{ ...bouton, ...style }}>Réserver une table</button>);

  const logo = () => {
    if (config.logoUrl) return <img src={config.logoUrl} alt={config.nomResto} style={{ height: 42, maxWidth: petit ? 170 : 220, objectFit: 'contain' }} />;
    const i = config.nomResto.indexOf(' ');
    return (
      <span style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
        {config.logoEmoji && <span aria-hidden="true" style={{ fontSize: 28 }}>{config.logoEmoji}</span>}
        <span style={{ fontFamily: OSWALD, fontSize: petit ? 18 : 22, fontWeight: 700, letterSpacing: '0.06em', textAlign: 'left', lineHeight: 1.2 }}>
          {i < 0 ? config.nomResto : config.nomResto.slice(0, i)}
          {i >= 0 && <span style={{ color: co }}>{config.nomResto.slice(i)}</span>}
        </span>
      </span>
    );
  };

  // ── Sections ──
  const bande = config.bandeau.split(',').map(x => x.trim()).filter(Boolean);
  const hero = (
    <section style={{ background: cf, minHeight: isPreview || isMobile ? undefined : 'calc(100vh - 68px)', display: 'flex', flexDirection: 'column', overflow: 'hidden', position: 'relative' }}>
      <div style={{ position: 'absolute', inset: 0, backgroundImage: GRAIN, opacity: 0.6 }} />
      <div style={{ ...dedans, ...deux, flex: 1, width: '100%', position: 'relative', padding: isMobile ? '44px 18px' : '60px 40px' }}>
        <div style={{ minWidth: 0 }}>
          <p className="vre-monte" style={{ fontSize: 12, fontWeight: 600, color: co, letterSpacing: '0.25em', textTransform: 'uppercase', marginBottom: 20 }}>{config.heroSurtitre}</p>
          <h1 className="vre-monte vre-m2" style={{ fontFamily: OSWALD, fontSize: taille(40, 0.068, 90), fontWeight: 700, lineHeight: 1.05, marginBottom: 24, textTransform: 'uppercase' }}>
            {config.slogan}<br />{couleur(config.sloganAccent)}
          </h1>
          <p className="vre-monte vre-m3" style={{ ...para, fontSize: 15, color: doux, marginBottom: 32, maxWidth: 440 }}>{config.description}</p>
          <div className="vre-monte vre-m3" style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
            {btnCommande()}
            {config.plats.length > 0 && <button type="button" className="vre-btn" onClick={() => aller('menu')} style={{ ...bouton, background: 'transparent', color: 'inherit', border: `2px solid ${txt}` }}>{config.boutonsMenu}</button>}
          </div>
          {miniatures.length > 1 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: petit ? 6 : 10, marginTop: 36 }}>
              {miniatures.map((url, i) => (
                <button key={i} type="button" aria-label={`Photo ${i + 1}`} className={`vre-mini${i === photoActive ? ' vre-actif' : ''}`} onClick={() => setPhotoActive(i)} style={{ width: petit ? 54 : 72, height: petit ? 44 : 56 }}>
                  <img src={url} alt="" onError={cacherSiCassee} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </button>
              ))}
            </div>
          )}
        </div>
        {grandes.length > 0 && (
          <div style={{ position: 'relative', width: '100%', maxWidth: 520, margin: '0 auto', aspectRatio: '1 / 1' }}>
            {grandes.map((url, i) => (
              <img key={i} src={url} alt="" onError={cacherSiCassee}
                style={{ position: 'absolute', top: '5%', left: '5%', width: '90%', height: '90%', objectFit: 'contain', opacity: i === photoActive ? 1 : 0, transform: i === photoActive ? 'scale(1)' : 'scale(0.92)', transition: 'opacity .7s ease, transform .7s ease', filter: `drop-shadow(0 20px 60px ${voile(co, '4d')})` }} />
            ))}
          </div>
        )}
      </div>
      {bande.length > 0 && (
        <div aria-hidden="true" style={{ position: 'relative', height: 44, background: co, color: surCo, overflow: 'hidden', display: 'flex', alignItems: 'center' }}>
          <div className="vre-bande" style={{ display: 'flex', whiteSpace: 'pre', fontFamily: OSWALD, fontSize: 14, fontWeight: 600, letterSpacing: '0.15em', textTransform: 'uppercase' }}>
            {[0, 1].map(moitie => <span key={moitie}>{Array.from({ length: 4 }, () => bande.map(b => `${b}   ✦   `).join('')).join('')}</span>)}
          </div>
        </div>
      )}
    </section>
  );

  const vedette = config.plats.find(p => p.vedette) || config.plats[1] || config.plats[0];
  const special = vedette && (
    <section style={{ background: fondSpecial, color: encre(fondSpecial), position: 'relative', overflow: 'hidden', ...marge }}>
      <div style={{ position: 'absolute', top: -100, left: -100, width: 400, height: 400, background: voile(co, '14'), borderRadius: '50%', filter: 'blur(80px)' }} />
      <div style={{ position: 'absolute', bottom: -100, right: -100, width: 400, height: 400, background: voile(co, '0f'), borderRadius: '50%', filter: 'blur(80px)' }} />
      <div className="vre-rev" style={{ ...dedans, ...deux, position: 'relative' }}>
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          {vedette.photo && <img className="vre-flotte" src={vedette.photo} alt={vedette.nom} loading="lazy" onError={cacherSiCassee} style={{ width: '80%', maxWidth: 480, objectFit: 'contain', filter: `drop-shadow(0 24px 60px ${voile(co, '40')})` }} />}
        </div>
        <div style={{ minWidth: 0 }}>
          <p style={{ ...script, fontSize: 24 }}>{config.specialSurtitre}</p>
          <h2 style={{ ...titre, marginBottom: 20 }}>{config.specialTitre}<br />{couleur(config.specialTitreAccent)}</h2>
          <h3 style={{ fontFamily: CAVEAT, fontSize: 28, color: co, marginBottom: 6 }}>{vedette.nom}</h3>
          {vedette.description && <p style={{ ...para, fontStyle: 'italic', marginBottom: 4 }}>{vedette.description}</p>}
          <p style={{ ...para, opacity: 0.65, marginBottom: 8 }}>{vedette.ingredients}</p>
          <p style={{ fontFamily: OSWALD, fontSize: 42, fontWeight: 700, marginBottom: 28 }}>{vedette.prix}</p>
          {btnCommande()}
        </div>
      </div>
    </section>
  );

  const menu = mains.length > 0 && (
    <section style={{ background: cf, ...marge }}>
      <div className="vre-rev" style={dedans}>
        <div style={{ textAlign: 'center', marginBottom: 56 }}>
          <p style={script}>{config.menuSurtitre}</p>
          <h2 style={titre}>{config.menuTitre} {couleur(config.menuTitreAccent)}</h2>
        </div>
        {mains.map((p, i) => {
          const pair = i % 2 === 0;
          return (
            <div key={i} style={{ display: 'grid', gridTemplateColumns: isMobile ? 'minmax(0, 1fr)' : 'repeat(2, minmax(0, 1fr))', minHeight: isMobile ? undefined : 320 }}>
              <div style={{ order: isMobile || pair ? 1 : 2, display: 'flex', justifyContent: 'center', alignItems: 'center', padding: isMobile ? 24 : 32, background: pair ? cf : cfk }}>
                {p.photo && <img className="vre-plat" src={p.photo} alt={p.nom} loading="lazy" onError={cacherSiCassee} style={{ width: '70%', maxWidth: 380, objectFit: 'contain', filter: `drop-shadow(0 16px 40px ${voile(co, '30')})` }} />}
              </div>
              <div style={{ order: isMobile || !pair ? (isMobile ? 2 : 1) : 2, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: isMobile ? '24px 20px 36px' : 48, background: pair ? cfk : cf, color: pair ? txtK : txt, textAlign: isMobile ? 'center' : 'left' }}>
                <h3 style={{ fontFamily: CAVEAT, fontSize: 32, color: co, marginBottom: 6 }}>{p.nom}</h3>
                {p.description && <p style={{ ...para, fontStyle: 'italic', marginBottom: 6 }}>{p.description}</p>}
                <p style={{ ...para, opacity: 0.65, marginBottom: 14 }}>{p.ingredients}</p>
                <p style={{ fontFamily: OSWALD, fontSize: 40, fontWeight: 700 }}>{p.prix}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );

  const accompagnements = accomps.length > 0 && (
    <section style={{ background: fondBande, color: txtBande, ...marge }}>
      <div className="vre-rev" style={dedans}>
        <div style={{ textAlign: 'center', marginBottom: 56 }}>
          <p style={script}>{config.accSurtitre}</p>
          <h2 style={titre}>{config.accTitre} {couleur(config.accTitreAccent)}</h2>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 40 }}>
          {accomps.map((a, i) => (
            <div key={i} className="vre-carte" style={{ flex: '0 1 340px', minWidth: 0, textAlign: 'center' }}>
              <div style={{ height: 220, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 20 }}>
                {a.photo && <img src={a.photo} alt={a.nom} loading="lazy" onError={cacherSiCassee} style={{ maxHeight: '100%', maxWidth: '100%', objectFit: 'contain', filter: `drop-shadow(0 12px 32px ${voile(co, '30')})` }} />}
              </div>
              <h3 style={{ fontFamily: CAVEAT, fontSize: 26, color: co, marginBottom: 6 }}>{a.nom}</h3>
              {(a.description || a.ingredients) && <p style={{ ...para, fontSize: 13, opacity: 0.65, marginBottom: 6 }}>{[a.description, a.ingredients].filter(Boolean).join(' — ')}</p>}
              <p style={{ fontFamily: OSWALD, fontSize: 32, fontWeight: 700 }}>{a.prix}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );

  const qualite = (
    <section style={{ position: 'relative', overflow: 'hidden', minHeight: isMobile ? 340 : 480, display: 'flex', alignItems: 'center', background: '#111', color: '#fff' }}>
      <div style={{ position: 'absolute', inset: 0, backgroundImage: fondImage(config.photoQualite), backgroundSize: 'cover', backgroundPosition: 'center', filter: 'brightness(0.3)' }} />
      <div className="vre-rev" style={{ ...dedans, position: 'relative', padding: isMobile ? '56px 18px' : '80px 40px', textAlign: 'center', width: '100%' }}>
        <h2 style={{ ...titre, fontSize: taille(30, 0.05, 68), marginBottom: 28 }}>{config.qualiteTitre} {couleur(config.qualiteTitreAccent)}</h2>
        {config.plats.length > 0 && <button type="button" className="vre-btn" onClick={() => aller('menu')} style={{ ...bouton, fontSize: 16, padding: '14px 36px' }}>{config.boutonsMenu}</button>}
      </div>
    </section>
  );

  const photoRonde = (url: string, sens: 'vre-g' | 'vre-d') => url && (
    <div className={`vre-rev ${sens} vre-zoom`} style={{ borderRadius: 20, overflow: 'hidden', aspectRatio: '3 / 4', width: '100%', maxWidth: isMobile ? 420 : undefined, margin: '0 auto', border: `2px solid ${voile(co, '40')}` }}>
      <img src={url} alt="" loading="lazy" onError={cacherSiCassee} />
    </div>
  );
  const apropos = (
    <section style={{ background: cf, ...marge }}>
      <div style={{ ...dedans, display: 'grid', gridTemplateColumns: isMobile ? 'minmax(0, 1fr)' : 'repeat(3, minmax(0, 1fr))', gap: isMobile ? 28 : 40, alignItems: 'center' }}>
        {photoRonde(config.photoAPropos1, 'vre-g')}
        <div style={{ textAlign: 'center', minWidth: 0 }}>
          <p style={script}>{config.aproposSurtitre}</p>
          <h2 style={{ ...titre, fontSize: taille(28, 0.03, 44), marginBottom: 20 }}>{config.aPropsTitre}</h2>
          <p style={{ ...para, color: doux, marginBottom: 16, whiteSpace: 'pre-line' }}>{config.aPropsTexte1}</p>
          <p style={{ ...para, color: doux, whiteSpace: 'pre-line' }}>{config.aPropsTexte2}</p>
        </div>
        {photoRonde(config.photoAPropos2, 'vre-d')}
      </div>
    </section>
  );

  const courant = config.avis[avisActif] || config.avis[0];
  const avis = courant && (
    <section style={{ background: fondBande, color: txtBande, ...marge }}>
      <div className="vre-rev" style={{ ...dedans, ...deux }}>
        <div>
          <p style={script}>{config.avisSurtitre}</p>
          <h2 style={titre}>{config.avisTitre}<br />{couleur(config.avisTitreAccent)}</h2>
        </div>
        <div style={{ position: 'relative', minWidth: 0, marginRight: 8 }}>
          <div style={{ position: 'absolute', inset: 0, border: `2px solid ${voile(co, '30')}`, borderRadius: 24, transform: 'translate(8px, 8px)' }} />
          <div style={{ position: 'relative', background: cfk, color: txtK, borderRadius: 24, padding: petit ? 24 : 36, border: `1px solid ${voile(co, '20')}` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
              <span aria-hidden="true" style={{ fontSize: 48, color: co, lineHeight: 1, fontFamily: 'Georgia, serif' }}>“</span>
              {avisEstExemple(courant) && <Exemple />}
            </div>
            <p style={{ ...para, fontSize: 15, fontStyle: 'italic', marginBottom: 16 }}>{courant.texte}</p>
            <p aria-label={`${courant.note} étoiles sur 5`} style={{ color: co, letterSpacing: 3, marginBottom: 18 }}>{'★'.repeat(courant.note)}</p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              {courant.photo && <img key={courant.photo} src={courant.photo} alt="" onError={cacherSiCassee} style={{ width: 52, height: 52, borderRadius: '50%', objectFit: 'cover', border: `2px solid ${co}`, flexShrink: 0 }} />}
              <div style={{ minWidth: 0 }}>
                <p style={{ fontFamily: OSWALD, fontSize: 16, fontWeight: 600 }}>{courant.auteur}</p>
                <p style={{ fontSize: 12, color: co }}>{courant.role}</p>
              </div>
            </div>
            {config.avis.length > 1 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 24 }}>
                {config.avis.map((_, i) => (
                  <button key={i} type="button" aria-label={`Avis ${i + 1}`} onClick={() => setAvisActif(i)} style={{ width: config.avis[i] === courant ? 28 : 10, height: 10, borderRadius: 5, border: 'none', cursor: 'pointer', background: config.avis[i] === courant ? co : voile(txtK, '33'), transition: 'all .3s' }} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );

  const nombres = (n: number[]) => n.map(String);
  const champsTable: ChampFormulaire[] = [
    { id: 'nom', type: 'text', label: 'Nom', requis: true, largeurPleine: true, placeholder: 'Votre nom' },
    { id: 'email', type: 'email', label: 'Courriel', requis: true },
    { id: 'telephone', type: 'tel', label: 'Téléphone' },
    { id: 'adultes', type: 'select', label: 'Adultes', requis: true, defaut: '2', options: nombres([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]) },
    { id: 'enfants', type: 'select', label: 'Enfants', defaut: '0', options: nombres([0, 1, 2, 3, 4, 5]) },
    { id: 'date', type: 'date', label: 'Date', requis: true, min: aujourdhui() },
    { id: 'heure', type: 'time', label: 'Heure', requis: true },
    { id: 'special', type: 'textarea', label: 'Message spécial', largeurPleine: true, placeholder: 'Allergies, occasion spéciale...' },
  ];
  const formulaire = (titreForm: React.ReactNode, fond: string, champs: ChampFormulaire[], table: boolean) => (
    <AddonContactVitrine
      isMobile={petit}
      theme={{ primary: co, primaryText: surCo, bg: fond, text: encre(fond), textDim: voile(encre(fond), 'b3'), border: voile(encre(fond), '26'), fontTitre: OSWALD, fontTexte: INTER }}
      data={{
        titre: titreForm as string,
        champs,
        boutonTexte: table ? 'Confirmer la réservation' : 'Envoyer',
        messageSuccesTitre: table ? 'Demande envoyée' : 'Message envoyé',
        messageSuccesTexte: table ? 'Votre table n’est pas encore réservée : le restaurant vous contactera pour confirmer.' : 'Nous vous répondrons dès que possible.',
        endpoint: '/api/vitrines-contact',
        vendeurId: vendeurId || 0,
        templateId: 'vitrine-resto',
        composerMessage: table ? f => ({
          sujet: 'Demande de réservation de table',
          message: `Demande de table pour le ${f.date} à ${f.heure} : ${f.adultes} adulte(s), ${f.enfants || '0'} enfant(s).`,
        }) : undefined,
      }}
    />
  );

  const chiffre = (valeur: string, libelle: string, exemple: boolean) => !!valeur.trim() && (
    <div>
      <p style={{ fontFamily: CAVEAT, fontSize: 56, color: co, lineHeight: 1, marginBottom: 4 }}>{valeur}</p>
      <p style={{ fontFamily: CAVEAT, fontSize: 20, opacity: 0.8, marginBottom: 4 }}>{libelle}</p>
      {exemple && <Exemple />}
    </div>
  );
  const reservation = (
    <section style={{ position: 'relative', overflow: 'hidden', display: 'flex', alignItems: 'center', background: '#111', color: '#fff' }}>
      <div style={{ position: 'absolute', inset: 0, backgroundImage: fondImage(config.photoReservation), backgroundSize: 'cover', backgroundPosition: 'center', filter: 'brightness(0.25)' }} />
      <div style={{ ...dedans, ...deux, position: 'relative', width: '100%', padding: isMobile ? '48px 14px' : '80px 40px' }}>
        <div style={{ background: '#0a0a0a', borderRadius: 20, overflow: 'hidden', border: `1px solid ${voile(co, '30')}`, minWidth: 0 }}>
          {formulaire(<span style={{ textTransform: 'uppercase' }}>{config.resaTitre} {couleur(config.resaTitreAccent)}</span>, '#0a0a0a', champsTable, true)}
        </div>
        <div style={{ minWidth: 0 }}>
          <h2 style={{ fontFamily: CAVEAT, fontSize: 36, color: co, marginBottom: 18 }}>{config.resaSurtitre}</h2>
          <p style={{ ...para, fontSize: 15, color: 'rgba(255,255,255,0.75)', marginBottom: 36 }}>{config.descReservation}</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 40 }}>
            {chiffre(config.statsClients, config.statsClientsLabel, config.statsClients === CONFIG_RESTO_DEFAUT.statsClients)}
            {chiffre(config.statsMoments, config.statsMomentsLabel, config.statsMoments === CONFIG_RESTO_DEFAUT.statsMoments)}
          </div>
        </div>
      </div>
    </section>
  );

  const carte = adresseCarteResto(config);
  const tel = config.telephone.replace(/[^0-9+]/g, '');
  const horaires = config.horaires.filter(h => h.trim());
  const reseaux = ([['facebook', 'Facebook', '📘'], ['instagram', 'Instagram', '📸'], ['twitter', 'X / Twitter', '🐦']] as const)
    .map(([cle, nom, icone]) => { const v = (config.reseaux[cle] || '').trim(); return { nom, icone, exemple: v === '#', url: lienWeb(v) }; })
    .filter(r => r.url || r.exemple);
  const rond: React.CSSProperties = { width: 40, height: 40, borderRadius: '50%', background: cfk, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, textDecoration: 'none', border: `1px solid ${voile(co, '30')}` };
  const info = (icone: string, nom: string, contenu: React.ReactNode) => (
    <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
      <span aria-hidden="true" style={{ fontSize: 18, width: 24, flexShrink: 0 }}>{icone}</span>
      <div style={{ minWidth: 0 }}>
        <p style={{ fontFamily: OSWALD, fontSize: 14, fontWeight: 600, marginBottom: 2 }}>{nom}</p>
        <div style={{ ...para, fontSize: 13, color: doux }}>{contenu}</div>
      </div>
    </div>
  );
  const contact = (
    <section style={{ background: cf, ...marge }}>
      <div style={dedans}>
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <p style={script}>{config.contactSurtitre}</p>
          <h2 style={titre}>{config.contactTitre} {couleur(config.contactTitreAccent)}</h2>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? 'minmax(0, 1fr)' : 'minmax(0, 1fr) minmax(0, 1.4fr)', gap: isMobile ? 28 : 56, alignItems: 'start' }}>
          <div style={{ minWidth: 0, overflowWrap: 'anywhere' }}>
            <p style={{ ...para, color: doux, marginBottom: 28 }}>{config.contactTexte}</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginBottom: 28 }}>
              {(config.adresse || config.ville) && info('📍', 'Adresse', <>{config.adresse}{config.adresse && <br />}{config.ville}</>)}
              {config.email && info('✉️', 'Courriel', <a href={`mailto:${config.email}`} style={{ color: co }}>{config.email}</a>)}
              {config.telephone && info('📞', 'Téléphone', <a href={`tel:${tel}`} style={{ color: 'inherit' }}>{config.telephone}</a>)}
            </div>
            {horaires.length > 0 && (
              <div style={{ background: cfk, color: txtK, borderRadius: 14, padding: '20px 24px', marginBottom: 24 }}>
                <p style={{ fontFamily: OSWALD, fontSize: 14, fontWeight: 700, color: co, marginBottom: 12, letterSpacing: '0.1em' }}>HEURES D’OUVERTURE</p>
                {horaires.map((h, i) => <p key={i} style={{ ...para, fontSize: 13, color: douxK }}>{h}</p>)}
              </div>
            )}
            {reseaux.length > 0 && (
              <>
                <p style={{ fontFamily: OSWALD, fontSize: 13, fontWeight: 600, color: doux, marginBottom: 12, letterSpacing: '0.1em' }}>SUIVEZ-NOUS</p>
                <div style={{ display: 'flex', gap: 14 }}>
                  {reseaux.map(r => (r.url
                    ? <a key={r.nom} href={r.url} target="_blank" rel="noopener noreferrer" aria-label={r.nom} className="vre-reseau" style={rond}>{r.icone}</a>
                    : <span key={r.nom} role="img" aria-label={r.nom} className="vre-reseau" style={rond}>{r.icone}</span>
                  ))}
                </div>
              </>
            )}
          </div>
          <div style={{ minWidth: 0 }}>
            {carte && (
              <div style={{ borderRadius: 20, overflow: 'hidden', height: isMobile ? 280 : 360, border: `1px solid ${voile(co, '20')}`, marginBottom: 24 }}>
                <iframe src={carte} width="100%" height="100%" style={{ border: 0, display: 'block' }} loading="lazy" referrerPolicy="no-referrer-when-downgrade" title="Localisation du restaurant" />
              </div>
            )}
            <div style={{ background: cfk, borderRadius: 20, overflow: 'hidden', border: `1px solid ${voile(co, '20')}` }}>
              {formulaire(config.formContactTitre, cfk, [
                { id: 'nom', type: 'text', label: 'Nom', requis: true, largeurPleine: true },
                { id: 'email', type: 'email', label: 'Courriel', requis: true },
                { id: 'telephone', type: 'tel', label: 'Téléphone' },
                { id: 'message', type: 'textarea', label: 'Message', requis: true, largeurPleine: true },
              ], false)}
            </div>
          </div>
        </div>
      </div>
    </section>
  );

  const blocs: Record<string, React.ReactNode> = { hero, special, menu, accompagnements, qualite, apropos, avis, reservation, contact };

  return (
    <div ref={racine} className={`vre${sombre ? ' vre-sombre' : ''}`} style={{ position: 'relative', background: cf, color: txt, fontFamily: INTER, overflowX: 'clip', overflowWrap: 'break-word' }}>
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Oswald:wght@400;500;600;700&family=Caveat:wght@400;600&family=Inter:wght@300;400;500;600;700&display=swap" />
      {/* :where() = priorité nulle, pour ne pas écraser le style des add-ons */}
      <style>{`
        :where(.vre) *, :where(.vre) { box-sizing: border-box; margin: 0; padding: 0; }
        :where(.vre) img { display: block; max-width: 100%; }
        .vre [id^="vre-"] { scroll-margin-top: 68px; }
        .vre-rev { opacity: 0; transform: translateY(36px); transition: opacity .7s ease, transform .7s ease; }
        .vre-rev.vre-g { transform: translateX(-40px); } .vre-rev.vre-d { transform: translateX(40px); }
        .vre-rev.vre-vu { opacity: 1; transform: none; }
        @keyframes vre-monte { from { opacity: 0; transform: translateY(32px); } to { opacity: 1; transform: none; } }
        .vre-monte { animation: vre-monte .85s cubic-bezier(.22,1,.36,1) both; }
        .vre-m2 { animation-delay: .15s; } .vre-m3 { animation-delay: .28s; }
        @keyframes vre-bande { from { transform: translateX(0); } to { transform: translateX(-50%); } }
        .vre-bande { animation: vre-bande 28s linear infinite; }
        @keyframes vre-flotte { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-14px); } }
        .vre-flotte { animation: vre-flotte 4s ease-in-out infinite; }
        .vre-btn { transition: filter .2s, transform .2s; } .vre-btn:hover { filter: brightness(.88); transform: scale(1.02); }
        .vre-mini { cursor: pointer; opacity: .6; border: 2px solid transparent; border-radius: 8px; overflow: hidden; transition: all .3s; background: none; }
        .vre-mini.vre-actif, .vre-mini:hover { opacity: 1; border-color: ${co}; }
        .vre-plat, .vre-carte { transition: transform .4s ease; } .vre-plat:hover { transform: scale(1.06) rotate(1deg); } .vre-carte:hover { transform: translateY(-6px); }
        .vre-zoom img { width: 100%; height: 100%; object-fit: cover; transition: transform .6s ease; } .vre-zoom:hover img { transform: scale(1.05); }
        .vre-lien { transition: color .2s; } .vre-lien:hover { color: ${co} !important; }
        .vre-reseau { transition: border-color .2s; } .vre-reseau:hover { border-color: ${co} !important; }
        .vre select option { background: #fff; color: #111; }
        .vre input[type="date"], .vre input[type="time"] { min-height: 46px; }
        .vre-sombre input[type="date"], .vre-sombre input[type="time"] { color-scheme: dark; }
        @media (prefers-reduced-motion: reduce) { .vre-rev { opacity: 1; transform: none; transition: none; } .vre-bande, .vre-monte, .vre-flotte { animation: none; } }
      `}</style>

      {/* ── NAVBAR ── */}
      <nav style={{ position: 'sticky', top: 0, zIndex: 100, background: voile(cf, 'f7'), borderBottom: `1px solid ${voile(co, '30')}` }}>
        <div style={{ ...dedans, padding: avecMenu ? '0 14px' : '0 32px', height: 68, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
          <button type="button" aria-label="Accueil" onClick={() => aller('accueil')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit', minWidth: 0 }}>{logo()}</button>
          {avecMenu ? (
            <button type="button" aria-label="Ouvrir le menu" aria-expanded={menuOuvert} onClick={() => setMenuOuvert(true)} style={{ background: 'none', border: 'none', fontSize: 24, cursor: 'pointer', color: 'inherit', width: 44, height: 44, flexShrink: 0 }}>☰</button>
          ) : (
            <>
              <div style={{ display: 'flex', gap: 22 }}>
                {liens.map(l => <button key={l.nom} type="button" className="vre-lien" onClick={l.clic} style={{ background: 'none', border: 'none', cursor: 'pointer', fontFamily: INTER, fontSize: 14, fontWeight: 500, color: l.ici ? co : voile(txt, 'cc'), whiteSpace: 'nowrap' }}>{l.nom}</button>)}
              </div>
              {btnCommande({ padding: '9px 20px', whiteSpace: 'nowrap' }, 'Commander en ligne')}
            </>
          )}
        </div>
      </nav>

      {avecMenu && menuOuvert && (
        <>
          <div onClick={() => setMenuOuvert(false)} style={{ position: isPreview ? 'absolute' : 'fixed', inset: 0, background: 'rgba(0,0,0,.55)', zIndex: 200 }} />
          <div role="dialog" aria-modal="true" aria-label="Menu" style={{ position: isPreview ? 'absolute' : 'fixed', top: 0, right: 0, bottom: isPreview ? undefined : 0, minHeight: isPreview ? 560 : undefined, width: 'min(290px, 85%)', background: cfk, color: txtK, padding: '70px 24px 32px', display: 'flex', flexDirection: 'column', zIndex: 201, overflowY: 'auto' }}>
            <button type="button" aria-label="Fermer le menu" onClick={() => setMenuOuvert(false)} style={{ position: 'absolute', top: 12, right: 12, width: 44, height: 44, background: 'none', border: 'none', fontSize: 22, cursor: 'pointer', color: 'inherit' }}>✕</button>
            {liens.map(l => (
              <button key={l.nom} type="button" onClick={l.clic} style={{ background: 'none', border: 'none', borderBottom: `1px solid ${voile(txtK, '1a')}`, textAlign: 'left', padding: '13px 0', fontFamily: OSWALD, fontSize: 18, textTransform: 'uppercase', color: l.ici ? co : 'inherit', cursor: 'pointer' }}>{l.nom}</button>
            ))}
            <div style={{ marginTop: 20, display: 'grid' }}>{btnCommande({}, 'Commander en ligne')}</div>
          </div>
        </>
      )}

      {/* ── CONTENU ── */}
      {vue === 'accueil' && config.sections.filter(s => s.actif).map(s => <div key={s.id}>{blocs[s.id]}</div>)}
      {vue === 'menu' && <>{menu}{accompagnements}</>}
      {vue === 'apropos' && apropos}
      {vue === 'avis' && avis}
      {vue === 'reservation' && reservation}
      {vue === 'contact' && contact}

      {vue === 'accueil' && (
        <AddonsReservationVitrine siteId={siteId} reservationActive={reservationActive} abonnementActif={abonnementActif}
          idReservation="vre-reserver" idAbonnement="vre-abonnements" theme={themeAddon} />
      )}

      {pubActive && !!vendeurId && (
        <AddonPubSponsor theme={themeAddon}
          data={{ siteId: vendeurId, gestionnaireId: vendeurId, pubActive, categorieSite: 'general', titreLabel: 'Nos partenaires' }} />
      )}

      {/* ── FOOTER ── */}
      {!!vendeurId && (
        <div style={{ background: cfk, color: txtK, padding: isMobile ? '0 18px' : '0 40px' }}>
          <div style={dedans}>
            <BoutiqueInfolettre gestionnaireId={vendeurId} couleur={co}
              theme={{ titre: txtK, doux: douxK, bord: voile(txtK, '1a'), champFond: '#ffffff', champBord: voile(co, '88'), champTexte: '#111111', boutonTexte: surCo }} />
          </div>
        </div>
      )}
      <footer style={{ background: co, color: surCo, padding: isMobile ? '20px 18px' : '16px 40px' }}>
        <div style={{ ...dedans, display: 'flex', justifyContent: isMobile ? 'center' : 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, textAlign: 'center' }}>
          <div style={{ fontSize: 13, opacity: 0.85 }}><PolitiquesVitrine gestionnaireId={vendeurId} toujours={[{ slug: 'confidentialite', nom: 'Politique de confidentialité' }]} /></div>
          <p style={{ fontFamily: OSWALD, fontSize: 15, fontWeight: 700 }}>© {new Date().getFullYear()} {config.nomResto} — Tous droits réservés</p>
          <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', justifyContent: 'center' }}>
            {liens.filter(l => ['Accueil', 'Menu', 'Réservation'].includes(l.nom)).map(l => <button key={l.nom} type="button" onClick={l.clic} style={{ background: 'none', border: 'none', padding: '4px 0', fontFamily: INTER, fontSize: 13, color: 'inherit', cursor: 'pointer' }}>{l.nom}</button>)}
          </div>
          {!cacherBadge && <p style={{ width: '100%', fontSize: 11, opacity: 0.85 }}>Propulsé par <strong>e-Vend Studio</strong></p>}
        </div>
      </footer>
    </div>
  );
}