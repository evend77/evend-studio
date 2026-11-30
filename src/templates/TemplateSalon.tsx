// src/templates/TemplateSalon.tsx
// e-Vend Studio — Template Salon de Coiffure & Beauté (salon-coiffure)
// Style : violet doux / jaune citron / crème ivoire — Typographie serif + italic
// Effets : page de livre, photos twist 3D, parallax du haut, galerie à défilement horizontal
// Contenu enregistré dans config.salon du site (les anciens réglages « à plat » sont encore lus).
// Add-ons branchés ici : Réservation (avec choix du styliste), Abonnement, Contact / demande de rendez-vous → messagerie,
// Infolettre, Pub sponsor, « Cacher Propulsé par ».

import React, { useState, useEffect, useRef } from 'react';
import AddonContactVitrine, { ChampFormulaire } from '../addons/contact/AddonContactVitrine';
import AddonPubSponsor from '../addons/pub-sponsor/AddonPubSponsor';
import AddonsReservationVitrine, { PropsReservationVitrine } from '../addons/vitrine/AddonsReservationVitrine';
import BoutiqueInfolettre from '../components/BoutiqueInfolettre';
import PolitiquesVitrine from '../components/PolitiquesVitrine';
import { completer, texteSur, useCacherBadge, useLargeur, voile } from './communVitrine';

// ─── TYPES ────────────────────────────────────────────────────────────────────

export interface ServiceSalon {
  nom: string;
  sousNom: string;    // ex: "Coupe · Mise en plis"
  description: string;
  prix: string;
  duree: string;      // ex: "1h"
  photo: string;
  categorie: string;  // ex: "Coupe", "Couleur", "Soin"
}

export interface MembreSalon { nom: string; role: string; photo: string; }
export interface ValeurSalon { icone: string; titre: string; texte: string; }

export interface ConfigSalon {
  nomSalon: string; slogan: string; description: string; logoUrl: string;
  photoHero: string; photoAPropos1: string; photoAPropos2: string;
  couleurPrimaire: string; couleurAccent: string; couleurFond: string; couleurFondSombre: string; couleurTexte: string;
  services: ServiceSalon[];
  equipe: MembreSalon[];
  galerie: string[];
  boutonReservationTexte: string; messageReservation: string;
  aPropsTitre: string; aPropsTexte1: string; aPropsTexte2: string;
  adresse: string; ville: string; telephone: string; email: string; horaires: string;
  instagramHandle: string;
  boutonServicesTexte: string; bandeau: string;
  aproposSurtitre: string; histoireSurtitre: string; valeurs: ValeurSalon[];
  servicesSurtitre: string; servicesTitre: string; servicesTitreAccent: string; servicesTexte: string;
  pageServicesTitre: string; pageServicesTitreAccent: string;
  galerieTitre: string; galerieTitreAccent: string; galerieTexte: string;
  espaceSurtitre: string; espaceTitre: string; espaceTitreAccent: string; espaceTexte1: string; espaceTexte2: string;
  equipeSurtitre: string; equipeTitre: string; equipeTitreAccent: string;
  ctaTitre: string;
  vendeurId?: number;
}

export const CONFIG_SALON_DEFAUT: ConfigSalon = {
  nomSalon: 'Élara Salon',
  slogan: 'Nous faisons vos cheveux autrement',
  description: 'Situé au cœur de la ville, Élara est un salon moderne créé pour vous offrir l\'expérience ultime en soins capillaires.',
  logoUrl: '',
  photoHero: 'https://images.pexels.com/photos/3065209/pexels-photo-3065209.jpeg?auto=compress&cs=tinysrgb&w=1600',
  photoAPropos1: 'https://images.pexels.com/photos/3992875/pexels-photo-3992875.jpeg?auto=compress&cs=tinysrgb&w=800',
  photoAPropos2: 'https://images.pexels.com/photos/3065171/pexels-photo-3065171.jpeg?auto=compress&cs=tinysrgb&w=800',

  couleurPrimaire: '#7b7cb6',
  couleurAccent: '#d4e44a',
  couleurFond: '#f5f0e8',
  couleurFondSombre: '#5c5ca0',
  couleurTexte: '#1a1a1a',

  services: [
    { nom: 'Coupe & Style', sousNom: 'Coupe · Mise en plis · Chignons', description: 'Nos stylistes créent un look sur-mesure adapté à votre personnalité et vos besoins.', prix: 'À partir de 75$', duree: '1h', photo: 'https://images.pexels.com/photos/3993449/pexels-photo-3993449.jpeg?auto=compress&cs=tinysrgb&w=800', categorie: 'Coupe' },
    { nom: 'Couleur', sousNom: 'Balayage · Mèches · Teinture', description: 'Nous utilisons des produits haut de gamme pour obtenir des teintes vibrantes et personnalisées.', prix: 'À partir de 120$', duree: '2h', photo: 'https://images.pexels.com/photos/3065209/pexels-photo-3065209.jpeg?auto=compress&cs=tinysrgb&w=800', categorie: 'Couleur' },
    { nom: 'Soins', sousNom: 'Hydratation · Kératine · Botox', description: 'Une gamme de traitements pour nourrir, renforcer et revitaliser vos cheveux en profondeur.', prix: 'À partir de 90$', duree: '1h30', photo: 'https://images.pexels.com/photos/3992874/pexels-photo-3992874.jpeg?auto=compress&cs=tinysrgb&w=800', categorie: 'Soin' },
  ],

  equipe: [
    { nom: 'Sophie M.', role: 'Fondatrice & Directrice artistique', photo: 'https://images.pexels.com/photos/3763188/pexels-photo-3763188.jpeg?auto=compress&cs=tinysrgb&w=600' },
    { nom: 'Léa R.', role: 'Styliste', photo: 'https://images.pexels.com/photos/3757942/pexels-photo-3757942.jpeg?auto=compress&cs=tinysrgb&w=600' },
    { nom: 'Camille N.', role: 'Coloriste', photo: 'https://images.pexels.com/photos/3765114/pexels-photo-3765114.jpeg?auto=compress&cs=tinysrgb&w=600' },
  ],

  galerie: [
    'https://images.pexels.com/photos/3993437/pexels-photo-3993437.jpeg?auto=compress&cs=tinysrgb&w=600',
    'https://images.pexels.com/photos/3065171/pexels-photo-3065171.jpeg?auto=compress&cs=tinysrgb&w=600',
    'https://images.pexels.com/photos/3992874/pexels-photo-3992874.jpeg?auto=compress&cs=tinysrgb&w=600',
    'https://images.pexels.com/photos/3992875/pexels-photo-3992875.jpeg?auto=compress&cs=tinysrgb&w=600',
    'https://images.pexels.com/photos/3993449/pexels-photo-3993449.jpeg?auto=compress&cs=tinysrgb&w=600',
    'https://images.pexels.com/photos/3065209/pexels-photo-3065209.jpeg?auto=compress&cs=tinysrgb&w=600',
    'https://images.pexels.com/photos/3757942/pexels-photo-3757942.jpeg?auto=compress&cs=tinysrgb&w=600',
  ],

  boutonReservationTexte: 'Réserver maintenant',
  messageReservation: 'Choisissez votre service et votre styliste préféré(e). Votre rendez-vous est confirmé dès la réservation.',

  aPropsTitre: 'Nous faisons les cheveux autrement',
  aPropsTexte1: 'Chez Élara, chaque client est unique. De la santé de vos cheveux à votre style recherché, nous veillons à ce que vous receviez le meilleur traitement.',
  aPropsTexte2: 'Notre mission : que vous vous sentiez au meilleur de vous-même en quittant notre salon.',

  adresse: '123 rue Laurier Ouest',
  ville: 'Montréal, QC H2T 2N3',
  telephone: '(514) 555-0199',
  email: 'info@elarasalon.ca',
  horaires: 'Lun – Dim : 10h – 18h',

  instagramHandle: '@elarasalon',

  // Accueil
  boutonServicesTexte: 'Nos services',
  bandeau: 'Coupe & Style, Couleur, Soins, Balayage, Kératine',
  // À propos
  aproposSurtitre: 'À propos',
  histoireSurtitre: 'Notre histoire',
  valeurs: [
    { icone: '✂️', titre: 'Expertise', texte: 'Stylistes certifiés avec des années d\'expérience et une passion pour leur métier.' },
    { icone: '🌿', titre: 'Produits premium', texte: 'Nous utilisons uniquement des produits respectueux de vos cheveux et de l\'environnement.' },
    { icone: '💛', titre: 'Expérience client', texte: 'Chaque visite est une expérience personnalisée du début à la fin.' },
  ],
  // Services ({nom} = nom du salon)
  servicesSurtitre: 'Ce que nous offrons',
  servicesTitre: 'Nos',
  servicesTitreAccent: 'services',
  servicesTexte: 'Chez {nom}, nous prenons soin de chaque client. De la santé de vos cheveux à votre style, nous vous offrons le meilleur.',
  pageServicesTitre: 'Réservez votre',
  pageServicesTitreAccent: 'service',
  // Galerie
  galerieTitre: 'Transformations',
  galerieTitreAccent: 'capillaires',
  galerieTexte: 'Découvrez quelques-unes de nos transformations réalisées par notre équipe de stylistes passionnés.',
  // Espace
  espaceSurtitre: 'Notre espace',
  espaceTitre: 'L’',
  espaceTitreAccent: 'espace',
  espaceTexte1: 'Notre salon luxueux au cœur de la ville propose des intérieurs chic et modernes avec un mobilier élégant et une atmosphère sereine et accueillante.',
  espaceTexte2: 'L\'espace a été pensé pour que chaque client vive une expérience confortable et indulgente lors de sa visite.',
  // Équipe
  equipeSurtitre: 'Notre équipe',
  equipeTitre: 'Rencontrez',
  equipeTitreAccent: 'l’équipe',
  // Appel à réserver
  ctaTitre: 'Prêt(e) à vivre l\'expérience',
};

// ─── LECTURE DES RÉGLAGES ─────────────────────────────────────────────────────

const texte = (v: any) => (typeof v === 'string' ? v : '');
const objets = (l: any[]) => l.filter(x => x && typeof x === 'object');

// Anciens textes d'exemple enregistrés tels quels : remplacés par leur version à jour en français
const ANCIENS: Record<string, string> = {
  'Cut · Blowdry · Updo\'s': CONFIG_SALON_DEFAUT.services[0].sousNom,
  'Choisissez votre service et votre styliste préféré(e). Nous vous confirmerons votre rendez-vous sous 24h.': CONFIG_SALON_DEFAUT.messageReservation,
};
const aJour = (v: string) => ANCIENS[v] || v;

export function completerSalon(c: any): ConfigSalon {
  const r = completer(CONFIG_SALON_DEFAUT, c);
  return {
    ...r,
    messageReservation: aJour(r.messageReservation),
    services: objets(r.services).map(s => ({ nom: texte(s.nom), sousNom: aJour(texte(s.sousNom)), description: texte(s.description), prix: texte(s.prix), duree: texte(s.duree), photo: texte(s.photo), categorie: texte(s.categorie) })),
    equipe: objets(r.equipe).map(m => ({ nom: texte(m.nom), role: texte(m.role), photo: texte(m.photo) })),
    valeurs: objets(r.valeurs).map(v => ({ icone: texte(v.icone), titre: texte(v.titre), texte: texte(v.texte) })),
    galerie: r.galerie.filter((x: any) => typeof x === 'string'),
  };
}

// config.salon, sinon les anciens réglages enregistrés directement à la racine
export function lireConfigSalon(config: any) {
  if (config?.salon) return config.salon;
  return typeof config?.nomSalon === 'string' ? config : undefined;
}

// ─── HELPERS ──────────────────────────────────────────────────────────────────

const SERIF = "'Cormorant Garamond', Georgia, serif";
const INTER = "'Inter', system-ui, sans-serif";
const fondImage = (url: string) => (url ? `url("${url.replace(/["\\\n\r]/g, encodeURIComponent)}")` : undefined);
const cacherSiCassee = (e: React.SyntheticEvent<HTMLImageElement>) => { e.currentTarget.style.visibility = 'hidden'; };
const encre = (fond: string) => (texteSur(fond) === '#fff' ? '#ffffff' : '#1a1a1a');

// Apparition au défilement : repasse à chaque rendu (changement de page, ajouts depuis la page config)
function useScrollReveal(racine: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const el = racine.current;
    if (!el) return;
    const caches = Array.from(el.querySelectorAll('.vsl-rev:not(.vsl-vu)'));
    if (typeof IntersectionObserver === 'undefined') { caches.forEach(x => x.classList.add('vsl-vu')); return; }
    const obs = new IntersectionObserver(
      entrees => entrees.forEach(e => { if (e.isIntersecting) { e.target.classList.add('vsl-vu'); obs.unobserve(e.target); } }),
      { threshold: 0.05 }
    );
    caches.forEach(x => obs.observe(x));
    return () => obs.disconnect();
  });
}

function Photo({ src, alt = '', style }: { src: string; alt?: string; style?: React.CSSProperties }) {
  if (!src) return null;
  return <img src={src} alt={alt} loading="lazy" onError={cacherSiCassee} style={{ width: '100%', height: '100%', objectFit: 'cover', ...style }} />;
}

// Deux photos tournées comme les pages d'un livre (automatique, ou au clic)
function BookFlip({ photo1, photo2, cp, ca, hauteur }: { photo1: string; photo2: string; cp: string; ca: string; hauteur: number }) {
  const [tournee, setTournee] = useState(false);
  const [auto, setAuto] = useState(true);
  useEffect(() => {
    if (!auto) return;
    const id = setInterval(() => setTournee(f => !f), 3500);
    return () => clearInterval(id);
  }, [auto]);
  const page: React.CSSProperties = { position: 'absolute', inset: 0, borderRadius: 24, overflow: 'hidden' };
  return (
    <button type="button" aria-label="Tourner la page" title="Cliquez pour tourner la page" onClick={() => { setAuto(false); setTournee(f => !f); }}
      style={{ display: 'block', width: '100%', position: 'relative', height: hauteur, cursor: 'pointer', perspective: 1200, background: 'none', border: 'none', clipPath: 'inset(-80px -80px -80px 0)' }}>
      <div style={{ ...page, boxShadow: '0 20px 60px rgba(0,0,0,0.15)' }}><Photo src={photo2} /></div>
      <div className={`vsl-page${tournee ? ' vsl-tournee' : ''}`} style={{ position: 'absolute', inset: 0, zIndex: 2 }}>
        <div style={{ ...page, backfaceVisibility: 'hidden', boxShadow: '4px 8px 40px rgba(0,0,0,0.2)' }}>
          <Photo src={photo1} />
          <span style={{ position: 'absolute', bottom: 20, right: 20, background: ca, borderRadius: 50, padding: '8px 16px', fontSize: 12, fontWeight: 600, color: encre(ca), fontFamily: INTER }}>← Cliquez</span>
        </div>
        <div style={{ ...page, backfaceVisibility: 'hidden', transform: 'rotateY(180deg)', background: cp }}><Photo src={photo2} style={{ transform: 'scaleX(-1)' }} /></div>
      </div>
      <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 6, background: 'linear-gradient(to right, rgba(0,0,0,0.2), transparent)', zIndex: 3, borderRadius: '24px 0 0 24px' }} />
    </button>
  );
}

// Pastille ronde au texte qui tourne
function Pastille({ taille, ca, tour, centre }: { taille: number; ca: string; tour: string; centre: React.ReactNode }) {
  const [id] = useState(() => `vsl-c${Math.random().toString(36).slice(2, 8)}`);
  return (
    <svg viewBox="0 0 110 110" width={taille} height={taille} aria-hidden="true">
      <defs><path id={id} d="M55,55 m-40,0 a40,40 0 1,1 80,0 a40,40 0 1,1 -80,0" /></defs>
      <circle cx="55" cy="55" r="50" fill={ca} />
      <g className="vsl-tourne">
        <text fill={encre(ca)} fontSize="9.5" fontWeight="600" fontFamily="Inter,sans-serif" letterSpacing="1.5"><textPath href={`#${id}`} textLength="248">{tour}</textPath></text>
      </g>
      <g fill={encre(ca)} fontFamily="'Cormorant Garamond',serif" fontStyle="italic" textAnchor="middle">{centre}</g>
    </svg>
  );
}

// ─── COMPOSANT PRINCIPAL ──────────────────────────────────────────────────────

type Vue = 'accueil' | 'apropos' | 'contact' | 'services' | 'reservations';

export interface TemplateSalonProps extends PropsReservationVitrine {
  config?: any;
  vendeurId?: number | string;
  pubActive?: boolean;
  isPreview?: boolean;
}

export default function TemplateSalon({ config: configProp, vendeurId, pubActive, isPreview, siteId, reservationActive, abonnementActif }: TemplateSalonProps) {
  const config = completerSalon(configProp);
  const vid = Number(vendeurId || 0);
  const cp = config.couleurPrimaire;
  const ca = config.couleurAccent;
  const cf = config.couleurFond;
  const surCp = encre(cp);
  const surCa = encre(ca);
  // La couleur de texte choisie est gardée si elle se lit sur le fond
  const txt = encre(cf) === encre(config.couleurTexte) ? encre(cf) : config.couleurTexte;
  const doux = voile(txt, 'b3');
  const carte = texteSur(cf) === '#fff' ? voile('#ffffff', '14') : '#ffffff';
  const txtCarte = texteSur(cf) === '#fff' ? txt : '#1a1a1a';

  const [vue, setVue] = useState<Vue>('accueil');
  const [menuOuvert, setMenuOuvert] = useState(false);
  const [descendu, setDescendu] = useState(false);
  const [decalage, setDecalage] = useState(0);
  const [serviceActif, setServiceActif] = useState(0);
  const [categorie, setCategorie] = useState('Tous');
  const { racine, largeur } = useLargeur();
  const isMobile = largeur < 900;
  const petit = largeur < 600;
  const cacherBadge = useCacherBadge(vid);
  const galerieRef = useRef<HTMLDivElement>(null);
  useScrollReveal(racine);

  useEffect(() => {
    if (isPreview) return;
    const surDefilement = () => { setDescendu(window.scrollY > 60); setDecalage(Math.min(window.scrollY, 1200) * 0.4); };
    window.addEventListener('scroll', surDefilement, { passive: true });
    return () => window.removeEventListener('scroll', surDefilement);
  }, [isPreview]);

  const services = config.services;
  useEffect(() => {
    if (services.length < 2) return;
    const id = setInterval(() => setServiceActif(s => (s + 1) % services.length), 4000);
    return () => clearInterval(id);
  }, [services.length]);
  const actif = services.length ? serviceActif % services.length : 0;

  const aller = (v: Vue) => {
    setMenuOuvert(false); setVue(v);
    if (isPreview) racine.current?.scrollIntoView({ block: 'start' });
    else window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const ancre = (id: string) => {
    setMenuOuvert(false); setVue('reservations');
    setTimeout(() => racine.current?.querySelector(`#${id}`)?.scrollIntoView({ behavior: 'smooth' }), 60);
  };

  const avecResa = !!reservationActive && !!siteId;
  const avecAbo = !!abonnementActif && !!siteId;
  // Sans l'add-on, on ne promet pas une confirmation immédiate
  const messageResa = !avecResa && config.messageReservation === CONFIG_SALON_DEFAUT.messageReservation
    ? 'Choisissez votre service et votre styliste préféré(e). Le salon vous contactera pour confirmer votre rendez-vous.'
    : config.messageReservation;

  const liens: { nom: string; actif: boolean; clic: () => void; ici?: boolean }[] = [
    { nom: 'Accueil', actif: true, clic: () => aller('accueil'), ici: vue === 'accueil' },
    { nom: 'À propos', actif: true, clic: () => aller('apropos'), ici: vue === 'apropos' },
    { nom: 'Contact', actif: true, clic: () => aller('contact'), ici: vue === 'contact' },
    { nom: 'Services', actif: services.length > 0, clic: () => aller('services'), ici: vue === 'services' },
    { nom: 'Réservations', actif: true, clic: () => aller('reservations'), ici: vue === 'reservations' },
    { nom: 'Abonnements', actif: avecAbo, clic: () => ancre('vsl-abonnements') },
  ].filter(l => l.actif);
  const avecMenu = largeur < 1000;

  const dedans: React.CSSProperties = { maxWidth: 1200, margin: '0 auto' };
  const marge: React.CSSProperties = { padding: isMobile ? '60px 18px' : '100px 24px' };
  const deux: React.CSSProperties = { display: 'grid', gridTemplateColumns: isMobile ? 'minmax(0, 1fr)' : 'repeat(2, minmax(0, 1fr))', gap: isMobile ? 36 : 80, alignItems: 'center' };
  const taille = (min: number, part: number, max: number) => Math.round(Math.max(min, Math.min(max, largeur * part)));
  const surtitre: React.CSSProperties = { fontFamily: SERIF, fontSize: 13, letterSpacing: '0.2em', textTransform: 'uppercase', marginBottom: 20 };
  const titre: React.CSSProperties = { fontFamily: SERIF, fontSize: taille(32, 0.042, 58), fontWeight: 400, lineHeight: 1.15 };
  const em = (t: React.ReactNode, couleur?: string) => <em style={{ fontStyle: 'italic', color: couleur }}>{t}</em>;
  const bouton: React.CSSProperties = { display: 'inline-block', background: ca, color: surCa, border: `2px solid ${ca}`, borderRadius: 50, padding: '14px 34px', fontFamily: INTER, fontSize: 14, fontWeight: 600, letterSpacing: '0.08em', cursor: 'pointer' };
  const contour = (c: string): React.CSSProperties => ({ ...bouton, background: 'transparent', color: c, border: `2px solid ${c}`, fontWeight: 500 });
  const btn = (libelle: string, clic: () => void, style: React.CSSProperties = bouton) => <button type="button" className="vsl-btn" onClick={clic} style={style}>{libelle}</button>;
  const themeAddon = { primary: cp, bg: cf, cardBg: carte, border: voile(txt, '26'), text: txt, textDim: doux, fontTitre: SERIF, fontTexte: INTER };

  const titreAPropos = (Balise: 'h1' | 'h2') => {
    const mots = config.aPropsTitre.split(' ');
    return <Balise style={{ ...titre, marginBottom: 24 }}>{mots.slice(0, 3).join(' ')}{' '}{em(mots.slice(3).join(' '), cp)}</Balise>;
  };

  // ── Accueil ──
  const mots = config.slogan.split(' ');
  const bande = config.bandeau.split(',').map(x => x.trim()).filter(Boolean);
  const hero = (
    <section style={{ position: 'relative', height: isPreview ? 660 : '100vh', minHeight: petit ? 640 : 600, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#222', color: '#fff' }}>
      <div style={{ position: 'absolute', inset: 0, backgroundImage: fondImage(config.photoHero), backgroundSize: 'cover', backgroundPosition: 'center', transform: `translateY(${decalage}px)`, filter: 'brightness(0.55)' }} />
      <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(to bottom, ${voile(cp, '33')}, transparent 40%, ${voile(cp, '66')})` }} />
      <div className="vsl-monte" style={{ position: 'relative', textAlign: 'center', padding: petit ? '40px 18px 110px' : '0 24px', maxWidth: 800 }}>
        <p style={{ fontFamily: SERIF, fontSize: 15, letterSpacing: '0.2em', textTransform: 'uppercase', marginBottom: 20, opacity: 0.85 }}>{config.nomSalon}</p>
        <h1 style={{ fontFamily: SERIF, fontSize: taille(36, 0.06, 80), fontWeight: 300, lineHeight: 1.1, marginBottom: 28 }}>
          {mots.slice(0, -1).join(' ')} {em(mots[mots.length - 1])}
        </h1>
        <p style={{ fontSize: 16, opacity: 0.85, lineHeight: 1.7, maxWidth: 560, margin: '0 auto 34px' }}>{config.description}</p>
        <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
          {btn(config.boutonReservationTexte, () => aller('reservations'))}
          {services.length > 0 && btn(config.boutonServicesTexte, () => aller('services'), contour('#ffffff'))}
        </div>
      </div>
      <button type="button" aria-label="Réserver maintenant" onClick={() => aller('reservations')} style={{ position: 'absolute', bottom: petit ? 62 : 80, right: petit ? 12 : 60, background: 'none', border: 'none', cursor: 'pointer' }}>
        <Pastille taille={petit ? 80 : 110} ca={ca} tour="RÉSERVER • MAINTENANT •" centre={<><text x="55" y="52" fontSize="14">Prendre</text><text x="55" y="68" fontSize="14">RDV</text></>} />
      </button>
      {bande.length > 0 && (
        <div aria-hidden="true" style={{ position: 'absolute', bottom: 0, left: 0, right: 0, overflow: 'hidden', height: 52, background: voile(cp, 'cc'), color: surCp, display: 'flex', alignItems: 'center' }}>
          <div className="vsl-bande" style={{ display: 'flex', whiteSpace: 'pre', fontFamily: SERIF, fontSize: 20, fontStyle: 'italic' }}>
            {[0, 1].map(m => <span key={m}>{Array.from({ length: 4 }, () => bande.map(b => `${b}   ·   `).join('')).join('')}</span>)}
          </div>
        </div>
      )}
    </section>
  );

  const apercuAPropos = (
    <section style={{ background: cf, ...marge }}>
      <div style={{ ...dedans, ...deux }}>
        <div className="vsl-rev vsl-g">
          <p style={{ ...surtitre, color: cp }}>{config.aproposSurtitre}</p>
          {titreAPropos('h2')}
          <p style={{ fontSize: 15, lineHeight: 1.8, color: doux, marginBottom: 16 }}>{config.aPropsTexte1}</p>
          <p style={{ fontSize: 15, lineHeight: 1.8, color: cp, fontStyle: 'italic', marginBottom: 36 }}>{config.aPropsTexte2}</p>
          {btn('Réserver →', () => aller('reservations'))}
        </div>
        <div className="vsl-rev vsl-d" style={{ minWidth: 0 }}>
          <BookFlip photo1={config.photoAPropos1} photo2={config.photoAPropos2} cp={cp} ca={ca} hauteur={petit ? 360 : 500} />
        </div>
      </div>
    </section>
  );

  const sliderServices = services.length > 0 && (
    <section style={{ background: cp, color: surCp, overflow: 'hidden', ...marge }}>
      <div className="vsl-rev" style={{ ...dedans, ...deux }}>
        <div style={{ minWidth: 0 }}>
          <p style={{ ...surtitre, opacity: 0.7 }}>{config.servicesSurtitre}</p>
          <h2 style={{ ...titre, fontWeight: 300, marginBottom: 28 }}>{config.servicesTitre} {em(config.servicesTitreAccent)}</h2>
          <p style={{ fontSize: 15, lineHeight: 1.8, opacity: 0.85, marginBottom: 32, maxWidth: 380 }}>{config.servicesTexte.split('{nom}').join(config.nomSalon)}</p>
          {btn('Voir tous les services', () => aller('services'))}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 36 }}>
            {services.map((s, i) => (
              <button key={i} type="button" aria-label={`Service : ${s.nom}`} onClick={() => setServiceActif(i)} style={{ width: i === actif ? 28 : 10, height: 10, borderRadius: 5, border: 'none', cursor: 'pointer', background: i === actif ? ca : voile(surCp, '59'), transition: 'all .3s' }} />
            ))}
          </div>
        </div>
        <div style={{ display: 'grid', justifyItems: 'center', minWidth: 0 }}>
          {services.map((s, i) => (
            <div key={i} aria-hidden={i !== actif} style={{ gridArea: '1 / 1', position: 'relative', width: '100%', maxWidth: 390, opacity: i === actif ? 1 : 0, transform: `perspective(800px) rotateY(${i === actif ? 0 : 15}deg)`, transition: 'opacity .6s ease, transform .6s ease', pointerEvents: i === actif ? 'auto' : 'none' }}>
              <div className="vsl-twist" style={{ borderRadius: '50% 40% 55% 40% / 50% 45% 55% 50%', overflow: 'hidden', width: '100%', aspectRatio: '3 / 4' }}><Photo src={s.photo} alt={s.nom} /></div>
              <div style={{ position: 'absolute', bottom: 30, right: 0, maxWidth: '90%', background: ca, color: surCa, borderRadius: 12, padding: '12px 22px', fontFamily: SERIF, fontSize: 18, fontStyle: 'italic', fontWeight: 600, boxShadow: '0 8px 30px rgba(0,0,0,0.2)' }}>
                {s.nom}<br /><span style={{ fontSize: 12, fontStyle: 'normal', fontFamily: INTER, fontWeight: 400, opacity: 0.8 }}>{s.sousNom}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );

  const galerie = config.galerie.filter(u => u.trim());
  const defiler = (sens: number) => galerieRef.current?.scrollBy({ left: sens * 296, behavior: 'smooth' });
  const rond: React.CSSProperties = { width: 48, height: 48, borderRadius: '50%', border: `2px solid ${cp}`, background: 'transparent', cursor: 'pointer', fontSize: 18, color: cp, flexShrink: 0 };
  const transformations = galerie.length > 0 && (
    <section style={{ background: cf, padding: isMobile ? '60px 0' : '100px 0' }}>
      <div className="vsl-rev">
        <div style={{ textAlign: 'center', marginBottom: 48, padding: '0 18px' }}>
          <h2 style={titre}>{config.galerieTitre} {em(config.galerieTitreAccent, cp)}</h2>
          <p style={{ fontSize: 14, color: doux, maxWidth: 500, margin: '12px auto 0' }}>{config.galerieTexte}</p>
        </div>
        <div style={{ position: 'relative', marginBottom: 8 }}>
          {!petit && (
            <div aria-hidden="true" style={{ position: 'absolute', left: 60, top: '50%', transform: 'translateY(-50%)', zIndex: 10, pointerEvents: 'none', width: 80, height: 80, borderRadius: '50%', background: ca, color: surCa, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 20px rgba(0,0,0,0.15)', fontFamily: SERIF, fontSize: 15, fontStyle: 'italic' }}>Défiler</div>
          )}
          <div ref={galerieRef} className="vsl-galerie" style={{ display: 'flex', gap: 16, overflowX: 'auto', padding: petit ? '0 18px 16px' : '0 120px 16px', scrollSnapType: 'x mandatory' }}>
            {galerie.map((url, i) => (
              <div key={i} className="vsl-twist" style={{ flexShrink: 0, width: petit ? 230 : 280, height: petit ? 300 : 360, borderRadius: i % 2 === 0 ? '40% 40% 45% 45% / 50% 50% 55% 55%' : '45% 45% 40% 40% / 55% 55% 50% 50%', overflow: 'hidden', scrollSnapAlign: 'start' }}>
                <Photo src={url} alt={`Transformation ${i + 1}`} />
              </div>
            ))}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', alignItems: 'center', marginTop: 24, padding: '0 12px' }}>
          <button type="button" aria-label="Photos précédentes" onClick={() => defiler(-1)} style={rond}>←</button>
          {btn('Réserver →', () => aller('reservations'))}
          <button type="button" aria-label="Photos suivantes" onClick={() => defiler(1)} style={rond}>→</button>
        </div>
      </div>
    </section>
  );

  const espace = (
    <section style={{ background: cp, color: surCp, overflow: 'hidden', ...marge }}>
      <div className="vsl-rev" style={{ ...dedans, ...deux }}>
        <div style={{ minWidth: 0 }}>
          <p style={{ ...surtitre, opacity: 0.7 }}>{config.espaceSurtitre}</p>
          <h2 style={{ ...titre, fontWeight: 300, marginBottom: 24 }}>{config.espaceTitre}{/[’']$/.test(config.espaceTitre) ? '' : ' '}{em(config.espaceTitreAccent)}</h2>
          <div style={{ height: 1, background: voile(surCp, '4d'), marginBottom: 32 }} />
          <p style={{ fontSize: 15, lineHeight: 1.8, opacity: 0.85, marginBottom: 16, maxWidth: 420 }}>{config.espaceTexte1}</p>
          <p style={{ fontSize: 15, lineHeight: 1.8, opacity: 0.75, maxWidth: 420, marginBottom: 40 }}>{config.espaceTexte2}</p>
          {btn('Réserver maintenant', () => aller('reservations'), contour(surCp))}
        </div>
        <div style={{ position: 'relative', height: petit ? 380 : 500, minWidth: 0 }}>
          <div className="vsl-twist" style={{ position: 'absolute', top: 0, left: 0, width: '75%', height: '70%', borderRadius: 20, overflow: 'hidden', boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}><Photo src={config.photoAPropos1} /></div>
          <div className="vsl-twist" style={{ position: 'absolute', bottom: 0, right: 0, width: '65%', height: '65%', borderRadius: 20, overflow: 'hidden', boxShadow: '0 20px 60px rgba(0,0,0,0.3)', border: `4px solid ${cf}` }}><Photo src={config.photoAPropos2} /></div>
          <div style={{ position: 'absolute', bottom: 40, right: 0, zIndex: 10 }}>
            <Pastille taille={100} ca={ca} tour="RÉSERVEZ • RÉSERVEZ •" centre={<text x="55" y="62" fontSize="22">✂</text>} />
          </div>
        </div>
      </div>
    </section>
  );

  const equipe = (grande: boolean) => config.equipe.length > 0 && (
    <section style={{ background: cf, ...marge }}>
      <div className="vsl-rev" style={dedans}>
        <div style={{ textAlign: 'center', marginBottom: 56 }}>
          <p style={{ ...surtitre, color: cp, marginBottom: 12 }}>{config.equipeSurtitre}</p>
          <h2 style={titre}>{config.equipeTitre} {em(config.equipeTitreAccent, cp)}</h2>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 32 }}>
          {config.equipe.map((m, i) => (
            <div key={i} className="vsl-membre" style={{ flex: '0 1 360px', minWidth: 0, borderRadius: 24, overflow: 'hidden', background: carte, boxShadow: '0 4px 24px rgba(0,0,0,0.08)', position: 'relative' }}>
              {m.role && <div style={{ position: 'absolute', top: 18, left: '50%', transform: 'translateX(-50%)', width: 'max-content', maxWidth: '90%', textAlign: 'center', background: ca, color: surCa, borderRadius: 50, padding: '6px 16px', fontSize: 11, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', zIndex: 2 }}>{m.role}</div>}
              <div className="vsl-zoom" style={{ height: grande ? 380 : 320, overflow: 'hidden', background: voile(cp, '22') }}><Photo src={m.photo} alt={m.nom} /></div>
              <div style={{ background: ca, color: surCa, padding: '14px 20px', textAlign: 'center' }}>
                <p style={{ fontFamily: SERIF, fontSize: 20, fontStyle: 'italic', fontWeight: 600 }}>{m.nom}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );

  const appel = (
    <section className="vsl-rev" style={{ background: ca, color: surCa, padding: isMobile ? '56px 18px' : '80px 24px', textAlign: 'center' }}>
      <h2 style={{ ...titre, marginBottom: 16 }}>{config.ctaTitre} {em(config.nomSalon)} ?</h2>
      <p style={{ fontSize: 15, opacity: 0.85, maxWidth: 500, margin: '0 auto 36px', lineHeight: 1.7 }}>{messageResa}</p>
      {btn(config.boutonReservationTexte, () => aller('reservations'), { ...bouton, background: surCa, border: `2px solid ${surCa}`, color: ca, fontWeight: 700, padding: '16px 40px' })}
    </section>
  );

  // ── Page À propos ──
  const pageAPropos = (
    <>
      <section style={{ background: cf, ...marge }}>
        <div style={{ ...dedans, ...deux }}>
          <div className="vsl-rev vsl-g">
            <p style={{ ...surtitre, color: cp }}>{config.histoireSurtitre}</p>
            {titreAPropos('h1')}
            <p style={{ fontSize: 15, lineHeight: 1.9, color: doux, marginBottom: 20 }}>{config.aPropsTexte1}</p>
            <p style={{ fontSize: 15, lineHeight: 1.9, color: doux, fontStyle: 'italic', marginBottom: 36 }}>{config.aPropsTexte2}</p>
            {btn('Réserver maintenant', () => aller('reservations'))}
          </div>
          <div className="vsl-rev vsl-d" style={{ minWidth: 0 }}>
            <BookFlip photo1={config.photoAPropos1} photo2={config.photoAPropos2} cp={cp} ca={ca} hauteur={petit ? 360 : 500} />
          </div>
        </div>
      </section>
      {config.valeurs.length > 0 && (
        <section style={{ background: cp, color: surCp, ...marge }}>
          <div style={{ maxWidth: 1000, margin: '0 auto', display: 'grid', gridTemplateColumns: petit ? 'minmax(0, 1fr)' : `repeat(${Math.min(config.valeurs.length, 3)}, minmax(0, 1fr))`, gap: 40, textAlign: 'center' }}>
            {config.valeurs.map((v, i) => (
              <div key={i}>
                <div aria-hidden="true" style={{ fontSize: 36, marginBottom: 16 }}>{v.icone}</div>
                <h3 style={{ fontFamily: SERIF, fontSize: 24, fontStyle: 'italic', marginBottom: 12 }}>{v.titre}</h3>
                <p style={{ fontSize: 14, lineHeight: 1.7, opacity: 0.85 }}>{v.texte}</p>
              </div>
            ))}
          </div>
        </section>
      )}
      {equipe(false)}
    </>
  );

  // ── Page Services ──
  const categories = Array.from(new Set(['Tous', ...services.map(s => s.categorie).filter(Boolean)]));
  const cat = categories.includes(categorie) ? categorie : 'Tous';
  const pageServices = (
    <section style={{ background: cf, minHeight: 500, ...marge }}>
      <div style={{ textAlign: 'center', marginBottom: 44 }}>
        <h1 style={{ ...titre, fontSize: taille(36, 0.05, 72) }}>{config.pageServicesTitre} {em(config.pageServicesTitreAccent, cp)}</h1>
        <p style={{ fontSize: 14, color: doux, marginTop: 12 }}>{avecResa ? 'Réservez votre prestation directement depuis notre agenda.' : 'Faites votre demande de rendez-vous en ligne.'}</p>
      </div>
      <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 44 }}>
        {categories.map(c => (
          <button key={c} type="button" aria-pressed={cat === c} onClick={() => setCategorie(c)} style={{ padding: '9px 22px', borderRadius: 50, border: `2px solid ${cat === c ? cp : voile(txt, '26')}`, background: cat === c ? cp : 'transparent', color: cat === c ? surCp : doux, fontSize: 14, fontWeight: 500, cursor: 'pointer', fontFamily: INTER }}>{c}</button>
        ))}
      </div>
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        {services.filter(s => cat === 'Tous' || s.categorie === cat).map((s, i) => (
          <div key={i} style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: petit ? 'center' : 'space-between', textAlign: petit ? 'center' : 'left', borderBottom: `1px solid ${voile(txt, '1a')}`, padding: '24px 0', gap: petit ? 12 : 20 }}>
            <div style={{ flex: petit ? '1 1 100%' : '1 1 260px', minWidth: 0 }}>
              <h3 style={{ fontFamily: SERIF, fontSize: 22, fontWeight: 400 }}>{s.nom}</h3>
              <p style={{ fontSize: 13, color: doux, marginTop: 4, lineHeight: 1.6 }}>{s.description}</p>
            </div>
            <div style={{ textAlign: 'center', minWidth: 80, fontSize: 14, color: doux }}>
              <p>{s.duree}</p>
              <p style={{ fontStyle: 'italic' }}>{s.prix}</p>
            </div>
            {btn('Réserver', () => aller('reservations'), { ...bouton, background: cp, border: `2px solid ${cp}`, color: surCp, padding: '9px 24px', fontWeight: 500 })}
          </div>
        ))}
      </div>
    </section>
  );

  // ── Formulaires ──
  const stylistes = config.equipe.map(m => m.nom.trim()).filter(Boolean);
  const formulaire = (rendezVous: boolean) => {
    const champs: ChampFormulaire[] = [
      { id: 'prenom', type: 'text', label: 'Prénom' },
      { id: 'nom', type: 'text', label: 'Nom', requis: true },
      { id: 'email', type: 'email', label: 'Courriel', requis: true },
      { id: 'telephone', type: 'tel', label: 'Téléphone' },
      ...(rendezVous ? [
        { id: 'service', type: 'select', label: 'Service', requis: true, options: services.length ? services.map(s => s.nom).filter(Boolean) : ['À préciser'] },
        { id: 'styliste', type: 'select', label: 'Styliste', defaut: 'Peu importe', options: ['Peu importe', ...stylistes] },
        { id: 'date', type: 'date', label: 'Date souhaitée', largeurPleine: true },
        { id: 'special', type: 'textarea', label: 'Note (facultatif)', largeurPleine: true, placeholder: 'Allergies, préférences, infos supplémentaires...' },
      ] as ChampFormulaire[] : [
        { id: 'message', type: 'textarea', label: 'Message', requis: true, largeurPleine: true, placeholder: 'Votre message...' },
      ] as ChampFormulaire[]),
    ];
    return (
      <AddonContactVitrine
        key={rendezVous ? 'rdv' : 'contact'}
        isMobile={petit}
        theme={{ primary: cp, primaryText: surCp, bg: carte, text: txtCarte, textDim: voile(txtCarte, 'b3'), border: voile(txtCarte, '26'), secondary: carte, fontTitre: SERIF, fontTexte: INTER }}
        data={{
          titre: rendezVous ? 'Demande de rendez-vous' : 'Formulaire de contact',
          sousTitre: rendezVous ? undefined : 'Remplissez le formulaire et nous vous répondrons dans les plus brefs délais.',
          champs,
          boutonTexte: rendezVous ? 'Envoyer ma demande' : 'Envoyer le message',
          messageSuccesTitre: rendezVous ? 'Demande envoyée' : 'Message envoyé!',
          messageSuccesTexte: rendezVous ? 'Votre rendez-vous n’est pas encore confirmé : le salon vous contactera.' : 'Nous vous répondrons bientôt.',
          endpoint: '/api/vitrines-contact',
          vendeurId: vid,
          templateId: 'salon-coiffure',
          composerMessage: rendezVous ? f => ({
            sujet: 'Demande de rendez-vous',
            message: `Demande de rendez-vous : ${f.service}${f.date ? `, le ${f.date}` : ''}. Styliste : ${f.styliste || 'Peu importe'}.`,
          }) : undefined,
        }}
      />
    );
  };

  const pageContact = (
    <div style={{ background: ca, ...marge }}>
      <div style={{ ...dedans, ...deux, gap: 32, alignItems: 'stretch', marginBottom: 32 }}>
        <div style={{ borderRadius: 24, overflow: 'hidden', position: 'relative', minHeight: petit ? 260 : 420, background: '#222' }}>
          <Photo src={config.photoHero} style={{ position: 'absolute', inset: 0, filter: 'brightness(0.6)' }} />
          <h1 style={{ position: 'absolute', bottom: 30, left: 30, fontFamily: SERIF, fontSize: taille(32, 0.033, 48), fontWeight: 400, color: '#fff', lineHeight: 1.1 }}>Contactez-{em('nous')}</h1>
        </div>
        <div style={{ background: cf, borderRadius: 24, padding: petit ? 26 : 48, overflowWrap: 'anywhere' }}>
          <h2 style={{ fontFamily: SERIF, fontSize: 32, fontStyle: 'italic', marginBottom: 24 }}>Restons en contact</h2>
          {config.email && <p style={{ marginBottom: 6 }}><a href={`mailto:${config.email}`} style={{ fontSize: 14, color: cp }}>{config.email}</a></p>}
          {config.telephone && <p style={{ marginBottom: 24 }}><a href={`tel:${config.telephone.replace(/[^0-9+]/g, '')}`} style={{ fontSize: 14, color: doux }}>{config.telephone}</a></p>}
          <p style={{ fontSize: 14, color: doux, marginBottom: 4 }}>{config.adresse}</p>
          <p style={{ fontSize: 14, color: doux, marginBottom: 32 }}>{config.ville}</p>
          {config.horaires && (
            <>
              <h3 style={{ fontFamily: SERIF, fontSize: 24, fontStyle: 'italic', marginBottom: 12 }}>Heures d’ouverture</h3>
              <p style={{ fontSize: 14, color: doux }}>{config.horaires}</p>
            </>
          )}
        </div>
      </div>
      <div style={{ maxWidth: 760, margin: '0 auto' }}>{formulaire(false)}</div>
    </div>
  );

  const pageReservations = (
    <div style={{ background: cf }}>
      <div style={{ textAlign: 'center', padding: isMobile ? '56px 18px 30px' : '80px 24px 40px' }}>
        <h1 style={titre}>Réservez votre {em('service', cp)}</h1>
        <p style={{ fontSize: 14, color: doux, marginTop: 12, maxWidth: 560, marginLeft: 'auto', marginRight: 'auto', lineHeight: 1.7 }}>{messageResa}</p>
      </div>
      {!avecResa && (
        <div style={{ maxWidth: 760, margin: '0 auto', padding: '0 14px 60px' }}>
          {formulaire(true)}
        </div>
      )}
      <AddonsReservationVitrine siteId={siteId} reservationActive={reservationActive} abonnementActif={abonnementActif}
        idReservation="vsl-reserver" idAbonnement="vsl-abonnements" theme={themeAddon} choix={{ label: 'Styliste', options: stylistes }} />
    </div>
  );

  const colonne = (nom: string, contenu: React.ReactNode) => (
    <div style={{ minWidth: 0, overflowWrap: 'anywhere' }}>
      <h4 style={{ fontFamily: SERIF, fontSize: 20, fontStyle: 'italic', marginBottom: 12 }}>{nom}</h4>
      <div style={{ fontSize: 14, lineHeight: 1.9, opacity: 0.85 }}>{contenu}</div>
    </div>
  );

  const logo = config.logoUrl
    ? <img src={config.logoUrl} alt={config.nomSalon} style={{ height: 40, maxWidth: petit ? 170 : 220, objectFit: 'contain' }} />
    : <span style={{ fontFamily: SERIF, fontSize: petit ? 18 : 22, fontWeight: 600, letterSpacing: '0.1em', textAlign: 'left', lineHeight: 1.2 }}>{config.nomSalon.toUpperCase()}</span>;
  // Barre transparente sur la photo du haut seulement ; pleine ailleurs ou après défilement
  const transparente = vue === 'accueil' && !descendu;

  return (
    <div ref={racine} className="vsl" style={{ position: 'relative', background: cf, color: txt, fontFamily: INTER, overflowX: 'clip', overflowWrap: 'break-word' }}>
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;0,700;1,300;1,400;1,600;1,700&family=Inter:wght@300;400;500;600;700&display=swap" />
      {/* :where() = priorité nulle, pour ne pas écraser le style des add-ons */}
      <style>{`
        :where(.vsl) *, :where(.vsl) { box-sizing: border-box; margin: 0; padding: 0; }
        :where(.vsl) img { display: block; max-width: 100%; }
        .vsl [id^="vsl-"] { scroll-margin-top: 72px; }
        .vsl-rev { opacity: 0; transform: translateY(50px); transition: opacity .8s ease, transform .8s ease; }
        .vsl-rev.vsl-g { transform: translateX(-60px); } .vsl-rev.vsl-d { transform: translateX(60px); }
        .vsl-rev.vsl-vu { opacity: 1; transform: none; }
        @keyframes vsl-monte { from { opacity: 0; transform: translateY(40px); } to { opacity: 1; transform: none; } }
        .vsl-monte { animation: vsl-monte 1.1s cubic-bezier(.22,1,.36,1) both; }
        .vsl-page { transform-style: preserve-3d; transform-origin: left center; transition: transform .9s cubic-bezier(.45,.05,.55,.95); }
        .vsl-page.vsl-tournee { transform: rotateY(-160deg); }
        .vsl-twist { transition: transform .8s cubic-bezier(.34,1.56,.64,1), box-shadow .4s; }
        .vsl-twist:hover { transform: perspective(800px) rotateY(-8deg) rotateX(4deg) scale(1.04); box-shadow: 20px 20px 50px rgba(0,0,0,0.25); }
        .vsl-membre { transition: transform .4s cubic-bezier(.34,1.56,.64,1), box-shadow .3s; }
        .vsl-membre:hover { transform: translateY(-8px) rotate(-1deg); }
        .vsl-zoom img { transition: transform .5s ease; } .vsl-zoom:hover img { transform: scale(1.05); }
        .vsl-btn { transition: transform .2s, filter .2s; } .vsl-btn:hover { transform: scale(1.04); filter: brightness(1.05); }
        .vsl-lien { transition: color .2s, border-color .2s; } .vsl-lien:hover { border-bottom-color: ${ca} !important; }
        @keyframes vsl-bande { from { transform: translateX(0); } to { transform: translateX(-50%); } }
        .vsl-bande { animation: vsl-bande 30s linear infinite; }
        @keyframes vsl-tourne { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        .vsl-tourne { animation: vsl-tourne 10s linear infinite; transform-origin: 55px 55px; }
        .vsl-galerie::-webkit-scrollbar { height: 4px; }
        .vsl-galerie::-webkit-scrollbar-thumb { background: ${voile(cp, '60')}; border-radius: 2px; }
        .vsl select option { background: #fff; color: #111; }
        @media (prefers-reduced-motion: reduce) { .vsl-rev { opacity: 1; transform: none; transition: none; } .vsl-monte, .vsl-bande, .vsl-tourne { animation: none; } }
      `}</style>

      {/* ── NAVBAR ── */}
      <nav style={{ position: 'sticky', top: 0, zIndex: 100, height: 72, marginBottom: vue === 'accueil' ? -72 : 0, background: transparente ? 'transparent' : cp, color: transparente ? '#fff' : surCp, borderRadius: descendu ? '0 0 20px 20px' : 0, transition: 'background .4s', padding: avecMenu ? '0 14px' : '0 32px' }}>
        <div style={{ maxWidth: 1300, margin: '0 auto', height: 72, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
          <button type="button" aria-label="Accueil" onClick={() => aller('accueil')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit', minWidth: 0 }}>{logo}</button>
          {avecMenu ? (
            <button type="button" aria-label="Ouvrir le menu" aria-expanded={menuOuvert} onClick={() => setMenuOuvert(true)} style={{ background: 'none', border: 'none', fontSize: 24, cursor: 'pointer', color: 'inherit', width: 44, height: 44, flexShrink: 0 }}>☰</button>
          ) : (
            <div style={{ display: 'flex', gap: 28 }}>
              {liens.map(l => <button key={l.nom} type="button" className="vsl-lien" onClick={l.clic} style={{ background: 'none', border: 'none', borderBottom: `2px solid ${l.ici ? ca : 'transparent'}`, padding: '6px 4px', cursor: 'pointer', fontFamily: INTER, fontSize: 14, fontWeight: 500, letterSpacing: '0.05em', color: 'inherit', whiteSpace: 'nowrap' }}>{l.nom}</button>)}
            </div>
          )}
        </div>
      </nav>

      {avecMenu && menuOuvert && (
        <>
          <div onClick={() => setMenuOuvert(false)} style={{ position: isPreview ? 'absolute' : 'fixed', inset: 0, background: 'rgba(0,0,0,.55)', zIndex: 200 }} />
          <div role="dialog" aria-modal="true" aria-label="Menu" style={{ position: isPreview ? 'absolute' : 'fixed', top: 0, right: 0, bottom: isPreview ? undefined : 0, minHeight: isPreview ? 520 : undefined, width: 'min(290px, 85%)', background: cf, color: txt, padding: '70px 24px 32px', display: 'flex', flexDirection: 'column', zIndex: 201, overflowY: 'auto' }}>
            <button type="button" aria-label="Fermer le menu" onClick={() => setMenuOuvert(false)} style={{ position: 'absolute', top: 12, right: 12, width: 44, height: 44, background: 'none', border: 'none', fontSize: 22, cursor: 'pointer', color: 'inherit' }}>✕</button>
            {liens.map(l => (
              <button key={l.nom} type="button" onClick={l.clic} style={{ background: 'none', border: 'none', borderBottom: `1px solid ${voile(txt, '1a')}`, textAlign: 'left', padding: '13px 0', fontFamily: SERIF, fontSize: 22, color: l.ici ? cp : 'inherit', cursor: 'pointer' }}>{l.nom}</button>
            ))}
            <div style={{ marginTop: 20, display: 'grid' }}>{btn(config.boutonReservationTexte, () => aller('reservations'))}</div>
          </div>
        </>
      )}

      {/* ── CONTENU ── */}
      {vue === 'accueil' && <>{hero}{apercuAPropos}{sliderServices}{transformations}{espace}{equipe(true)}{appel}</>}
      {vue === 'apropos' && pageAPropos}
      {vue === 'services' && pageServices}
      {vue === 'contact' && pageContact}
      {vue === 'reservations' && pageReservations}

      {pubActive && !!vid && (
        <AddonPubSponsor theme={themeAddon}
          data={{ siteId: vid, gestionnaireId: vid, pubActive, categorieSite: 'general', titreLabel: 'Nos partenaires' }} />
      )}
      {!!vid && (
        <div style={{ padding: isMobile ? '0 18px' : '0 40px' }}>
          <div style={dedans}>
            <BoutiqueInfolettre gestionnaireId={vid} couleur={cp}
              theme={{ titre: txt, doux, bord: voile(txt, '1a'), champFond: '#ffffff', champBord: voile(cp, '88'), champTexte: '#111111', boutonTexte: surCp }} />
          </div>
        </div>
      )}

      {/* ── PIED DE PAGE ── */}
      <footer style={{ background: ca, color: surCa, padding: isMobile ? '44px 18px 26px' : '60px 40px 30px' }}>
        <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: taille(36, 0.08, 110), lineHeight: 1, letterSpacing: '-0.02em', marginBottom: 48, overflowWrap: 'anywhere' }}>{config.nomSalon.toUpperCase()}</div>
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${petit ? 1 : isMobile ? 2 : 4}, minmax(0, 1fr))`, gap: 36, borderTop: `1px solid ${voile(surCa, '26')}`, paddingTop: 40, marginBottom: 32 }}>
          <p style={{ fontSize: 14, lineHeight: 1.7, opacity: 0.85, maxWidth: 260 }}>{config.aPropsTexte1}</p>
          {colonne('Heures d’ouverture', <><p>{config.adresse}</p><p>{config.ville}</p><p>{config.horaires}</p></>)}
          {colonne('Contact', <><p>{config.email}</p><p>{config.telephone}</p></>)}
          {config.instagramHandle && colonne('Suivez-nous', <p>{config.instagramHandle}</p>)}
        </div>
        <div style={{ borderTop: `1px solid ${voile(surCa, '1a')}`, paddingTop: 20, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, fontSize: 12, opacity: 0.8 }}>
          <p>© {new Date().getFullYear()} {config.nomSalon}</p>
          <PolitiquesVitrine gestionnaireId={vid} toujours={[{ slug: 'confidentialite', nom: 'Politique de confidentialité' }, { slug: 'conditions-service', nom: 'Conditions d’utilisation' }]} />
          {!cacherBadge && <p>Propulsé par <strong>e-Vend Studio</strong></p>}
        </div>
      </footer>
    </div>
  );
}