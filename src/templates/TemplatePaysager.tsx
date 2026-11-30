// src/templates/TemplatePaysager.tsx
// e-Vend Studio — Template Entretien Paysager & Aménagement
// Style : fond sombre #0f1a0f / vert citron #b5e24a, typo condensée Anton — Gratuit (vitrine-contact)
// Effets : parallax, zoom sur les photos, compteurs animés, galerie, avis en défilement auto, formulaire de soumission
// Contenu enregistré dans config.paysager du site (les anciens réglages « à plat » sont encore lus).
// Add-ons branchés ici : Contact (soumission → messagerie), Infolettre, Pub sponsor, Réservation, Abonnement, « Cacher Propulsé par ».

import React, { useState, useEffect, useRef } from 'react';
import AddonContactVitrine from '../addons/contact/AddonContactVitrine';
import AddonPubSponsor from '../addons/pub-sponsor/AddonPubSponsor';
import AddonsReservationVitrine, { PropsReservationVitrine } from '../addons/vitrine/AddonsReservationVitrine';
import BoutiqueInfolettre from '../components/BoutiqueInfolettre';
import { completer, texteSur, useCacherBadge, useLargeur, voile } from './communVitrine';

// ─── TYPES ────────────────────────────────────────────────────────────────────

export interface ServicePaysager { nom: string; description: string; photo: string; icone: string; }
export interface AvisPaysager { texte: string; auteur: string; ville: string; photo: string; note: number; }
export interface EtapeProcessus { numero: string; titre: string; description: string; }
export interface SectionConfig { id: string; actif: boolean; ordre: number; label: string; }

export interface ConfigPaysager {
  nomEntreprise: string; logoUrl: string;
  // Accueil
  heroSurtitre: string; slogan: string; sloganAccent: string; description: string; boutonsDevis: string; bandeau: string;
  // Photos
  photoHero: string; photoAPropos: string; photoCTA: string; galerie: string[];
  // Palette
  couleurFond: string; couleurFondCarte: string; couleurAccent: string;
  // À propos
  aproposSurtitre: string; aproposTitre1: string; aproposTitre2: string; aproposTexte: string;
  badgeTitre: string; badgeTexte: string;
  stats: { valeur: string; label: string }[];
  // Services
  servicesSurtitre: string; servicesTitre: string; services: ServicePaysager[];
  // Processus
  processusSurtitre: string; processusTitre: string; processusTexte: string; etapes: EtapeProcessus[];
  // Avis
  avisSurtitre: string; avisTitre1: string; avisTitre2: string; avisTexte: string; avis: AvisPaysager[];
  // Galerie
  galerieSurtitre: string; galerieTitre1: string; galerieTitre2: string; galerieTexte: string;
  // Soumission
  devisSurtitre: string; titreDevis: string; sousTitreDevis: string; formTitre: string; servicesDevis: string[];
  // Contact
  adresse: string; ville: string; telephone: string; email: string; horaires: string[];
  // CTA et pied de page
  titreCTA: string; footerTexte: string;
  sections: SectionConfig[];
}

const pex = (id: number, w: number) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}`;

export const CONFIG_PAYSAGER_DEFAUT: ConfigPaysager = {
  nomEntreprise: 'VertPro Aménagement',
  logoUrl: '',

  heroSurtitre: 'Services professionnels',
  slogan: 'Des pelouses magnifiques,',
  sloganAccent: 'sans effort.',
  description: 'Services professionnels d\'entretien de pelouse et d\'aménagement paysager qui gardent votre terrain vert, sain et sans tracas toute l\'année.',
  boutonsDevis: 'Obtenir une soumission gratuite',
  bandeau: 'Entretien de pelouse, Design paysager, Irrigation, Nettoyage saisonnier',

  photoHero: pex(1453499, 1600),
  photoAPropos: pex(589840, 900),
  photoCTA: pex(1453499, 1600),
  galerie: [280229, 1453499, 6231625, 589840, 1508193, 2255935].map(id => pex(id, 800)),

  couleurFond: '#0f1a0f',
  couleurFondCarte: '#1a2e1a',
  couleurAccent: '#b5e24a',

  aproposSurtitre: 'Pourquoi nous choisir',
  aproposTitre1: 'Pourquoi les propriétaires',
  aproposTitre2: 'nous font confiance',
  aproposTexte: 'Nous nous consacrons à la création et à l\'entretien d\'espaces extérieurs magnifiques. Avec notre expertise et notre passion pour la nature, nous donnons vie à la pelouse de vos rêves.',
  badgeTitre: '',
  badgeTexte: '',
  stats: [
    { valeur: '7+', label: "Années d'expérience" },
    { valeur: '36+', label: 'Projets complétés' },
    { valeur: '40+', label: 'Pelouses heureuses' },
  ],

  servicesSurtitre: 'Ce que nous offrons',
  servicesTitre: 'Solutions créées pour des paysages luxuriants',
  services: [
    { nom: 'Entretien de pelouse', description: 'Un entretien régulier est la clé d\'une pelouse saine et verdoyante.', photo: pex(1453499, 800), icone: '🌿' },
    { nom: 'Design paysager', description: 'Nos experts créent un aménagement sur mesure qui sublime votre propriété.', photo: pex(280229, 800), icone: '🎨' },
    { nom: "Systèmes d'irrigation", description: 'Des solutions d\'arrosage efficaces pour nourrir votre terrain avec précision.', photo: pex(6231625, 800), icone: '💧' },
    { nom: 'Nettoyage saisonnier', description: 'Transformez votre espace extérieur avec notre service de nettoyage complet.', photo: pex(2255935, 800), icone: '🍂' },
  ],

  processusSurtitre: 'Notre approche',
  processusTitre: 'Comment ça fonctionne',
  processusTexte: 'Découvrez la différence que la passion, l\'expertise et un service personnalisé peuvent apporter à votre espace extérieur.',
  etapes: [
    { numero: '1', titre: 'Consultation initiale', description: 'Nous commençons par une consultation détaillée pour comprendre votre vision, vos besoins et votre budget.' },
    { numero: '2', titre: 'Planification & Stratégie', description: 'Nous concevons un plan d\'aménagement personnalisé alliant durabilité, innovation et beauté.' },
    { numero: '3', titre: 'Collaboration & Approbation', description: 'Nous affinons le design avec vos commentaires jusqu\'à ce qu\'il soit parfait.' },
    { numero: '4', titre: 'Réalisation', description: 'Notre équipe expérimentée donne vie au projet avec des matériaux et techniques de première qualité.' },
  ],

  avisSurtitre: 'Ce que disent nos clients',
  avisTitre1: 'Approuvé par les propriétaires',
  avisTitre2: 'et les entreprises',
  avisTexte: '',
  // Avis d’exemple d’origine : étiquette « Exemple » tant que leur texte n’est pas changé
  avis: [
    { texte: 'VertPro a transformé notre cour en véritable oasis. Leur souci du détail est exceptionnel!', auteur: 'Karin M.', ville: 'Laval, QC', photo: 'https://images.pexels.com/photos/3763188/pexels-photo-3763188.jpeg?auto=compress&cs=tinysrgb&w=200', note: 5 },
    { texte: 'Ils ont pris notre terrain ordinaire et en ont fait un espace extérieur époustouflant. Équipe professionnelle et créative.', auteur: 'Franklin P.', ville: 'Montréal, QC', photo: 'https://images.pexels.com/photos/3757942/pexels-photo-3757942.jpeg?auto=compress&cs=tinysrgb&w=200', note: 5 },
    { texte: 'L\'équipe était ponctuelle, professionnelle et a livré exactement ce qui était promis. Notre terrain n\'a jamais été aussi beau.', auteur: 'Sarah L.', ville: 'Brossard, QC', photo: 'https://images.pexels.com/photos/3765114/pexels-photo-3765114.jpeg?auto=compress&cs=tinysrgb&w=200', note: 5 },
    { texte: 'Fiables, professionnels et vraiment créatifs. Je recommande vivement à tous mes voisins!', auteur: 'Mike R.', ville: 'Longueuil, QC', photo: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=200', note: 5 },
    { texte: 'Service impeccable du début à la fin. Notre nouvelle terrasse et nos plates-bandes sont magnifiques.', auteur: 'Emily T.', ville: 'Saint-Lambert, QC', photo: 'https://images.pexels.com/photos/1130626/pexels-photo-1130626.jpeg?auto=compress&cs=tinysrgb&w=200', note: 5 },
  ],

  galerieSurtitre: 'Notre portfolio',
  galerieTitre1: 'Découvrez',
  galerieTitre2: 'nos réalisations',
  galerieTexte: 'Des jardins intimes aux rénovations extérieures complètes.',

  devisSurtitre: 'Soumission gratuite',
  titreDevis: 'Obtenez une soumission gratuite',
  sousTitreDevis: 'Dites-nous en un peu plus sur votre propriété et le service souhaité. Nous vous contacterons rapidement avec nos tarifs et disponibilités.',
  formTitre: 'Planifiez votre entretien',
  servicesDevis: ['Entretien de pelouse', 'Design paysager', "Système d'irrigation", 'Nettoyage saisonnier', 'Autre'],

  adresse: '123 rue des Érables',
  ville: 'Laval (Québec) H7P 3M4',
  telephone: '450 555-0177',
  email: 'info@vertpro.ca',
  horaires: ['Lun – Ven : 8h – 19h', 'Samedi : 9h – 16h', 'Dimanche : fermé'],

  titreCTA: 'Commencez à réaliser la pelouse de vos rêves',
  footerTexte: 'Dédiés à créer de magnifiques espaces extérieurs.',

  sections: [
    { id: 'hero', actif: true, ordre: 1, label: 'Hero (accueil)' },
    { id: 'apropos', actif: true, ordre: 2, label: 'À propos + Stats' },
    { id: 'services', actif: true, ordre: 3, label: 'Nos services' },
    { id: 'processus', actif: true, ordre: 4, label: 'Comment ça fonctionne' },
    { id: 'avis', actif: true, ordre: 5, label: 'Avis clients' },
    { id: 'galerie', actif: true, ordre: 6, label: 'Galerie portfolio' },
    { id: 'devis', actif: true, ordre: 7, label: 'Formulaire de soumission' },
    { id: 'cta', actif: true, ordre: 8, label: 'Appel à l’action final' },
  ],
};

// ─── LECTURE DES RÉGLAGES ─────────────────────────────────────────────────────

const texte = (v: any) => (typeof v === 'string' ? v : '');
const objets = (l: any[]) => l.filter(x => x && typeof x === 'object');
const chaines = (l: any[]) => l.filter(x => typeof x === 'string') as string[];

const avisEstExemple = (a: AvisPaysager) => CONFIG_PAYSAGER_DEFAUT.avis.some(e => e.texte === a.texte);

// Anciens textes de remplacement enregistrés tels quels : on remet les avis d’origine avec leurs photos
const remplacementIntact = (l: any[]) => l.length > 0 && l.every(a => !a?.photo && String(a?.texte || '').startsWith('Texte d’exemple'));

export function completerPaysager(c: any): ConfigPaysager {
  const r = completer(CONFIG_PAYSAGER_DEFAUT, c);
  if (remplacementIntact(r.avis)) r.avis = CONFIG_PAYSAGER_DEFAUT.avis;
  const recues = objets(r.sections);
  const sections = CONFIG_PAYSAGER_DEFAUT.sections
    .map(d => {
      const s: any = recues.find((x: any) => x.id === d.id);
      return s ? { ...d, actif: !!s.actif, ordre: Number(s.ordre) || d.ordre } : d;
    })
    .sort((a, b) => a.ordre - b.ordre);
  return {
    ...r,
    sections,
    galerie: chaines(r.galerie),
    horaires: chaines(r.horaires),
    servicesDevis: chaines(r.servicesDevis),
    stats: objets(r.stats).map(s => ({ valeur: texte(s.valeur), label: texte(s.label) })),
    services: objets(r.services).map(s => ({ nom: texte(s.nom), description: texte(s.description), photo: texte(s.photo), icone: texte(s.icone) })),
    etapes: objets(r.etapes).map(e => ({ numero: texte(e.numero), titre: texte(e.titre), description: texte(e.description) })),
    avis: objets(r.avis).map(a => ({ texte: texte(a.texte), auteur: texte(a.auteur), ville: texte(a.ville), photo: texte(a.photo), note: Math.min(5, Math.max(1, Math.round(Number(a.note)) || 5)) })),
  };
}

const estSombre = (c: any) => typeof c === 'string' && /^#[0-9a-fA-F]{6}$/.test(c) && texteSur(c) === '#fff';

// config.paysager, sinon les anciens réglages enregistrés directement à la racine
export function lireConfigPaysager(config: any) {
  if (config?.paysager) return config.paysager;
  if (!(typeof config?.sloganAccent === 'string' || Array.isArray(config?.servicesDevis))) return undefined;
  // Anciens réglages : comme avant, des couleurs au fond pâle venant d'un autre template sont ignorées
  const ancien = { ...config };
  if (!estSombre(ancien.couleurFond)) { delete ancien.couleurFond; delete ancien.couleurFondCarte; delete ancien.couleurAccent; }
  if (typeof ancien.nomEntreprise === 'string' && ancien.heroSurtitre === undefined) ancien.heroSurtitre = `${ancien.nomEntreprise} — Services professionnels`;
  return ancien;
}

// ─── HELPERS ──────────────────────────────────────────────────────────────────

const ANTON = "'Anton', sans-serif";
const INTER = "'Inter', system-ui, sans-serif";
const fondImage = (url: string) => (url ? `url("${url.replace(/["\\\n\r]/g, encodeURIComponent)}")` : undefined);
const cacherSiCassee = (e: React.SyntheticEvent<HTMLImageElement>) => { e.currentTarget.style.visibility = 'hidden'; };

// Apparition au défilement : repasse à chaque rendu (changement de page, ajouts depuis la page config)
function useScrollReveal(racine: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const el = racine.current;
    if (!el) return;
    const caches = Array.from(el.querySelectorAll('.vpg-rev:not(.vpg-vu)'));
    if (typeof IntersectionObserver === 'undefined') { caches.forEach(x => x.classList.add('vpg-vu')); return; }
    const obs = new IntersectionObserver(
      entrees => entrees.forEach(e => { if (e.isIntersecting) { e.target.classList.add('vpg-vu'); obs.unobserve(e.target); } }),
      { threshold: 0.05 }
    );
    caches.forEach(x => obs.observe(x));
    return () => obs.disconnect();
  });
}

function useParallax(actif: boolean, facteur: number) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !actif) { if (el) el.style.transform = ''; return; }
    const defiler = () => {
      const haut = el.parentElement ? el.parentElement.getBoundingClientRect().top : 0;
      el.style.transform = `translateY(${Math.max(-60, Math.min(160, -haut * facteur))}px)`;
    };
    defiler();
    window.addEventListener('scroll', defiler, { passive: true });
    return () => window.removeEventListener('scroll', defiler);
  }, [actif, facteur]);
  return ref;
}

// Compteur animé : « 7+ », « 10 000+ », « 98 % » ; sans chiffre, le texte est affiché tel quel
function Compteur({ valeur }: { valeur: string }) {
  const m = valeur.match(/^(\D*)(\d(?:[\d\s]*\d)?)(.*)$/);
  const cible = m ? Number(m[2].replace(/\s/g, '')) : 0;
  const ref = useRef<HTMLSpanElement>(null);
  const [n, setN] = useState<number | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !m || typeof IntersectionObserver === 'undefined') return;
    let image = 0;
    const obs = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      obs.disconnect();
      let debut = 0;
      const pas = (t: number) => {
        if (!debut) debut = t;
        const p = Math.min((t - debut) / 1400, 1);
        setN(p < 1 ? Math.floor(p * cible) : null);
        if (p < 1) image = requestAnimationFrame(pas);
      };
      image = requestAnimationFrame(pas);
    });
    obs.observe(el);
    return () => { obs.disconnect(); cancelAnimationFrame(image); };
  }, [valeur]); // eslint-disable-line react-hooks/exhaustive-deps
  return <span ref={ref}>{m && n !== null ? `${m[1]}${n.toLocaleString('fr-CA')}${m[3]}` : valeur}</span>;
}

// Avis : défilement automatique (en pause au survol ou au toucher)
function Defilement({ children, nb }: { children: React.ReactNode; nb: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const pause = useRef(false);
  useEffect(() => {
    if (nb < 2) return;
    const id = setInterval(() => {
      const el = ref.current;
      if (!el || pause.current || el.scrollWidth <= el.clientWidth + 4) return;
      const carte = el.firstElementChild as HTMLElement | null;
      const pas = (carte?.offsetWidth || 300) + 20;
      const bout = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
      el.scrollTo({ left: bout ? 0 : el.scrollLeft + pas, behavior: 'smooth' });
    }, 3000);
    return () => clearInterval(id);
  }, [nb]);
  return (
    <div ref={ref} className="vpg-defile" onMouseEnter={() => { pause.current = true; }} onMouseLeave={() => { pause.current = false; }}
      onTouchStart={() => { pause.current = true; }}
      style={{ display: 'flex', gap: 20, overflowX: 'auto', padding: '0 18px 16px', scrollSnapType: 'x mandatory' }}>
      {children}
    </div>
  );
}

// ─── COMPOSANT PRINCIPAL ──────────────────────────────────────────────────────

type Vue = 'accueil' | 'a-propos' | 'services' | 'contact' | 'devis';

export interface TemplatePaysagerProps extends PropsReservationVitrine {
  config?: any;
  vendeurId?: number;
  pubActive?: boolean;
  isPreview?: boolean;
}

export default function TemplatePaysager({ config: configProp, vendeurId, pubActive, isPreview, siteId, reservationActive, abonnementActif }: TemplatePaysagerProps) {
  const config = completerPaysager(configProp);
  const ca = config.couleurAccent;
  const cf = config.couleurFond;
  const cfc = config.couleurFondCarte;
  const surAccent = texteSur(ca);
  // Le texte s'adapte au fond choisi (sombre ou pâle)
  const encre = (fond: string) => (texteSur(fond) === '#fff' ? '#ffffff' : '#111111');
  const txt = encre(cf);
  const txtC = encre(cfc);
  const doux = voile(txt, 'b3');
  const douxC = voile(txtC, 'b3');

  const [vue, setVue] = useState<Vue>('accueil');
  const [menuOuvert, setMenuOuvert] = useState(false);
  const { racine, largeur } = useLargeur();
  const isMobile = largeur < 900;
  const petit = largeur < 600;
  const cacherBadge = useCacherBadge(vendeurId);
  useScrollReveal(racine);
  const refHero = useParallax(!isMobile && !isPreview && vue === 'accueil', 0.35);
  const refCTA = useParallax(!isMobile && !isPreview, 0.15);

  const aller = (v: Vue) => {
    setMenuOuvert(false); setVue(v);
    if (isPreview) racine.current?.scrollIntoView({ block: 'start' });
    else window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const ancre = (id: string) => {
    setMenuOuvert(false); setVue('accueil');
    setTimeout(() => racine.current?.querySelector(`#${id}`)?.scrollIntoView({ behavior: 'smooth' }), 60);
  };

  const avecResa = !!reservationActive && !!siteId;
  const avecAbo = !!abonnementActif && !!siteId;
  const liens: { nom: string; actif: boolean; clic: () => void; ici?: boolean }[] = [
    { nom: 'Accueil', actif: isMobile, clic: () => aller('accueil'), ici: vue === 'accueil' },
    { nom: 'À propos', actif: true, clic: () => aller('a-propos'), ici: vue === 'a-propos' },
    { nom: 'Services', actif: true, clic: () => aller('services'), ici: vue === 'services' },
    { nom: 'Réserver', actif: avecResa, clic: () => ancre('vpg-reserver') },
    { nom: 'Abonnements', actif: avecAbo, clic: () => ancre('vpg-abonnements') },
    { nom: 'Contact', actif: true, clic: () => aller('contact'), ici: vue === 'contact' },
  ].filter(l => l.actif);

  const dedans: React.CSSProperties = { maxWidth: 1280, margin: '0 auto' };
  const section: React.CSSProperties = { background: cf, padding: isMobile ? '56px 18px' : '96px 40px' };
  const deux: React.CSSProperties = { display: 'grid', gridTemplateColumns: isMobile ? 'minmax(0, 1fr)' : 'repeat(2, minmax(0, 1fr))', gap: isMobile ? 32 : 72, alignItems: 'center' };
  const surtitre: React.CSSProperties = { fontFamily: INTER, fontSize: 12, fontWeight: 700, color: ca, letterSpacing: '0.2em', textTransform: 'uppercase', marginBottom: 14 };
  const taille = (min: number, part: number, max: number) => Math.round(Math.max(min, Math.min(max, largeur * part)));
  const titre: React.CSSProperties = { fontFamily: ANTON, fontWeight: 400, fontSize: taille(30, 0.04, 56), lineHeight: 1.08, textTransform: 'uppercase', color: txt };
  const para: React.CSSProperties = { fontFamily: INTER, fontSize: 15, color: doux, lineHeight: 1.8 };
  const bouton: React.CSSProperties = { display: 'inline-flex', alignItems: 'center', gap: 10, background: ca, color: surAccent, border: 'none', borderRadius: 50, padding: '14px 26px', fontSize: 14, fontWeight: 700, cursor: 'pointer', fontFamily: INTER };
  const themeAddon = { primary: ca, bg: cf, cardBg: cfc, border: voile(txt, '26'), text: txt, textDim: doux, fontTitre: ANTON, fontTexte: INTER };

  const logo = (hauteur: number) => (config.logoUrl
    ? <img src={config.logoUrl} alt={config.nomEntreprise} style={{ height: hauteur, maxWidth: petit ? 150 : 240, objectFit: 'contain' }} />
    : (
      <span style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
        <span aria-hidden="true" style={{ width: hauteur, height: hauteur, background: ca, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: hauteur / 2, flexShrink: 0 }}>🌿</span>
        <span style={{ fontFamily: ANTON, fontSize: petit ? 15 : 19, letterSpacing: '0.04em', textTransform: 'uppercase', lineHeight: 1.2, textAlign: 'left' }}>{config.nomEntreprise}</span>
      </span>
    ));

  // ── Sections ──
  const bande = config.bandeau.split(',').map(x => x.trim()).filter(Boolean);
  const hero = (
    <section style={{ position: 'relative', minHeight: isPreview ? 560 : '92vh', overflow: 'hidden', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', background: '#0b120b', color: '#fff' }}>
      <div ref={refHero} style={{ position: 'absolute', inset: '-170px 0 -70px', backgroundImage: fondImage(config.photoHero), backgroundSize: 'cover', backgroundPosition: 'center', filter: 'brightness(0.45)' }} />
      <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(135deg, rgba(0,0,0,.45) 0%, transparent 60%, ${voile(ca, '15')} 100%)` }} />
      <div style={{ ...dedans, position: 'relative', width: '100%', padding: isMobile ? '56px 18px 40px' : '80px 40px 56px' }}>
        <p className="vpg-monte" style={{ ...surtitre, fontSize: 13 }}>{config.heroSurtitre}</p>
        <h1 className="vpg-monte vpg-m2" style={{ fontFamily: ANTON, fontWeight: 400, fontSize: taille(42, 0.08, 110), lineHeight: 1, marginBottom: 22 }}>
          {config.slogan}<br /><span style={{ color: ca }}>{config.sloganAccent}</span>
        </h1>
        <p className="vpg-monte vpg-m3" style={{ fontFamily: INTER, fontSize: taille(14, 0.016, 17), color: 'rgba(255,255,255,0.8)', maxWidth: 480, lineHeight: 1.7, marginBottom: 30 }}>{config.description}</p>
        <button type="button" className="vpg-monte vpg-m3 vpg-btn" onClick={() => aller('devis')} style={bouton}><span aria-hidden="true">→</span>{config.boutonsDevis}</button>
      </div>
      {bande.length > 0 && (
        <div aria-hidden="true" style={{ position: 'relative', height: 48, background: ca, overflow: 'hidden', display: 'flex', alignItems: 'center' }}>
          <div className="vpg-bande" style={{ display: 'flex', whiteSpace: 'nowrap', fontFamily: ANTON, fontSize: 15, color: surAccent, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
            {[0, 1].map(moitie => <span key={moitie}>{Array.from({ length: 4 }, () => bande.map(b => `${b}  ✦  `).join('')).join('')}</span>)}
          </div>
        </div>
      )}
    </section>
  );

  const apropos = (
    <section style={section}>
      <div className="vpg-rev" style={{ ...dedans, ...deux }}>
        <div style={{ minWidth: 0 }}>
          <p style={surtitre}>{config.aproposSurtitre}</p>
          <h2 style={{ ...titre, marginBottom: 22 }}>{config.aproposTitre1}<br /><span style={{ color: ca }}>{config.aproposTitre2}</span></h2>
          <p style={{ ...para, marginBottom: 22, maxWidth: 460 }}>{config.aproposTexte}</p>
          <button type="button" className="vpg-btn" onClick={() => aller('services')} style={bouton}><span aria-hidden="true">→</span>Explorer</button>
          {config.stats.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20, marginTop: 40, borderTop: `1px solid ${voile(txt, '1a')}`, paddingTop: 28 }}>
              {config.stats.map((s, i) => (
                <div key={i} style={{ flex: '1 1 90px', minWidth: 0 }}>
                  <p style={{ fontFamily: ANTON, fontSize: taille(34, 0.035, 48), lineHeight: 1.1, marginBottom: 6 }}><Compteur valeur={s.valeur} /></p>
                  <div style={{ width: 32, height: 3, background: ca, borderRadius: 2, marginBottom: 8 }} />
                  <p style={{ fontFamily: INTER, fontSize: 13, color: doux }}>{s.label}</p>
                </div>
              ))}
            </div>
          )}
        </div>
        {config.photoAPropos && (
          <div style={{ position: 'relative' }}>
            <div className="vpg-zoom" style={{ borderRadius: 20, overflow: 'hidden', height: isMobile ? 300 : 480, background: cfc }}>
              <img src={config.photoAPropos} alt="" loading="lazy" onError={cacherSiCassee} />
            </div>
            {(config.badgeTitre.trim() || config.badgeTexte.trim()) && (
              <div style={{ position: 'absolute', bottom: -20, left: isMobile ? 12 : -20, maxWidth: '80%', background: cfc, color: txtC, border: `2px solid ${ca}`, borderRadius: 16, padding: '14px 22px', boxShadow: '0 20px 60px rgba(0,0,0,0.4)' }}>
                <p style={{ fontFamily: ANTON, fontSize: 30, color: ca, lineHeight: 1.1 }}>{config.badgeTitre}</p>
                <p style={{ fontFamily: INTER, fontSize: 12, color: douxC }}>{config.badgeTexte}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );

  const services = config.services.length > 0 && (
    <section style={section}>
      <div className="vpg-rev" style={{ ...dedans, ...deux, gap: 16, alignItems: 'stretch' }}>
        <div style={{ background: ca, color: surAccent, borderRadius: 20, padding: isMobile ? '30px 24px' : 36, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', alignItems: 'flex-start', gap: 22, minHeight: 260 }}>
          <p style={{ ...surtitre, color: 'inherit', marginBottom: 0, opacity: 0.75 }}>{config.servicesSurtitre}</p>
          <h2 style={{ ...titre, color: 'inherit' }}>{config.servicesTitre}</h2>
          <button type="button" className="vpg-btn" onClick={() => aller('devis')} style={{ ...bouton, background: 'transparent', color: 'inherit', border: '2px solid currentColor' }}>Commencer →</button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: petit ? 'minmax(0, 1fr)' : 'repeat(2, minmax(0, 1fr))', gap: 12 }}>
          {config.services.map((s, i) => (
            <div key={i} className="vpg-service" style={{ position: 'relative', borderRadius: 16, overflow: 'hidden', minHeight: 200, background: '#1a2e1a', color: '#fff', display: 'flex', alignItems: 'flex-end' }}>
              {s.photo && <img src={s.photo} alt="" loading="lazy" onError={cacherSiCassee} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />}
              <div style={{ position: 'relative', width: '100%', padding: '56px 18px 18px', background: 'linear-gradient(to top, rgba(10,18,10,0.95) 0%, rgba(10,18,10,0.7) 55%, transparent 100%)' }}>
                <h3 style={{ fontFamily: ANTON, fontWeight: 400, fontSize: 18, textTransform: 'uppercase', marginBottom: 4 }}>{s.icone} {s.nom}</h3>
                <p style={{ fontFamily: INTER, fontSize: 12, color: 'rgba(255,255,255,0.8)', lineHeight: 1.5 }}>{s.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );

  const processus = config.etapes.length > 0 && (
    <section style={section}>
      <div className="vpg-rev" style={{ ...dedans, ...deux, alignItems: 'start' }}>
        {config.photoAPropos && (
          <div className="vpg-zoom" style={{ borderRadius: 20, overflow: 'hidden', height: isMobile ? 260 : 520, background: cfc }}>
            <img src={config.photoAPropos} alt="" loading="lazy" onError={cacherSiCassee} />
          </div>
        )}
        <div style={{ minWidth: 0 }}>
          <p style={surtitre}>{config.processusSurtitre}</p>
          <h2 style={{ ...titre, marginBottom: 12 }}>{config.processusTitre}</h2>
          <p style={{ ...para, marginBottom: 24 }}>{config.processusTexte}</p>
          <button type="button" className="vpg-btn" onClick={() => aller('devis')} style={{ ...bouton, marginBottom: 32 }}><span aria-hidden="true">→</span>Commencer</button>
          <div style={{ display: 'grid', gridTemplateColumns: petit ? 'minmax(0, 1fr)' : 'repeat(2, minmax(0, 1fr))', gap: 14 }}>
            {config.etapes.map((e, i) => (
              <div key={i} className="vpg-etape" style={{ background: cfc, color: txtC, borderRadius: 14, padding: '22px 18px', border: `1px solid ${voile(ca, '26')}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10, marginBottom: 10 }}>
                  <h3 style={{ fontFamily: ANTON, fontWeight: 400, fontSize: 17, textTransform: 'uppercase', lineHeight: 1.3, minWidth: 0 }}>{e.titre}</h3>
                  <span style={{ fontFamily: ANTON, fontSize: 28, color: ca, lineHeight: 1 }}>{e.numero}</span>
                </div>
                <p style={{ fontFamily: INTER, fontSize: 13, color: douxC, lineHeight: 1.6 }}>{e.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );

  const vraisAvis = config.avis.filter(a => a.texte.trim());
  const avis = vraisAvis.length > 0 && (
    <section style={{ ...section, paddingLeft: 0, paddingRight: 0 }}>
      <div className="vpg-rev">
        <div style={{ ...dedans, padding: isMobile ? '0 18px' : '0 40px', marginBottom: 36 }}>
          <p style={surtitre}>{config.avisSurtitre}</p>
          <h2 style={titre}>{config.avisTitre1}<br /><span style={{ color: ca }}>{config.avisTitre2}</span></h2>
          {config.avisTexte && <p style={{ ...para, marginTop: 12, maxWidth: 560 }}>{config.avisTexte}</p>}
        </div>
        <div style={dedans}>
          <Defilement nb={vraisAvis.length}>
            {vraisAvis.map((a, i) => (
              <div key={i} style={{ flex: '0 0 min(320px, 85%)', background: cfc, color: txtC, border: `1px solid ${voile(ca, '1f')}`, borderRadius: 20, padding: 26, scrollSnapAlign: 'start' }}>
                <p aria-label={`${a.note} étoiles sur 5`} style={{ color: ca, fontSize: 14, letterSpacing: 3, marginBottom: 14 }}>{'★'.repeat(a.note)}</p>
                <p style={{ fontFamily: INTER, fontSize: 14, lineHeight: 1.7, marginBottom: 20, fontStyle: 'italic' }}>« {a.texte} »</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  {a.photo && <img src={a.photo} alt="" loading="lazy" onError={cacherSiCassee} style={{ width: 44, height: 44, borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }} />}
                  <div style={{ minWidth: 0 }}>
                    <p style={{ fontFamily: INTER, fontSize: 14, fontWeight: 700 }}>{a.auteur}</p>
                    <p style={{ fontFamily: INTER, fontSize: 12, color: douxC }}>{a.ville}</p>
                    {avisEstExemple(a) && <span style={{ display: 'inline-block', fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', border: '1px solid currentColor', borderRadius: 4, padding: '2px 7px', opacity: 0.65, marginTop: 4 }}>Exemple</span>}
                  </div>
                </div>
              </div>
            ))}
          </Defilement>
        </div>
      </div>
    </section>
  );

  const photos = config.galerie.filter(u => u.trim());
  const galerie = photos.length > 0 && (
    <section style={section}>
      <div className="vpg-rev" style={dedans}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 16, marginBottom: 36 }}>
          <div>
            <p style={surtitre}>{config.galerieSurtitre}</p>
            <h2 style={titre}>{config.galerieTitre1}<br /><span style={{ color: ca }}>{config.galerieTitre2}</span></h2>
          </div>
          <p style={{ ...para, maxWidth: 340 }}>{config.galerieTexte}</p>
        </div>
        <div style={{ columnCount: isMobile ? 2 : 3, columnGap: petit ? 8 : 12 }}>
          {photos.map((url, i) => (
            <div key={i} className="vpg-zoom" style={{ borderRadius: petit ? 10 : 16, overflow: 'hidden', height: Math.round((petit ? 150 : isMobile ? 220 : 270) * (i % 3 === 1 ? 1.35 : i % 3 === 2 ? 0.85 : 1)), breakInside: 'avoid', marginBottom: petit ? 8 : 12, background: cfc }}>
              <img src={url} alt={`Réalisation ${i + 1}`} loading="lazy" onError={cacherSiCassee} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );

  const mots = config.titreDevis.trim().split(/\s+/);
  const options = config.servicesDevis.map(s => s.trim()).filter(Boolean);
  const devis = (
    <section style={section}>
      <div style={{ ...dedans, ...deux }}>
        <div style={{ minWidth: 0 }}>
          <p style={surtitre}>{config.devisSurtitre}</p>
          <h2 style={{ ...titre, fontSize: taille(32, 0.045, 60), marginBottom: 22 }}>{mots.slice(0, -2).join(' ')} <span style={{ color: ca }}>{mots.slice(-2).join(' ')}</span></h2>
          <p style={{ ...para, maxWidth: 420 }}>{config.sousTitreDevis}</p>
          {vue !== 'accueil' && (
            <div style={{ ...para, marginTop: 24 }}>
              {config.telephone && <p><a href={`tel:${config.telephone.replace(/[^0-9+]/g, '')}`} style={{ color: 'inherit' }}>📞 {config.telephone}</a></p>}
              {config.adresse && <p><a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${config.adresse}, ${config.ville}`)}`} target="_blank" rel="noopener noreferrer" style={{ color: 'inherit' }}>📍 {config.adresse}, {config.ville}</a></p>}
            </div>
          )}
        </div>
        <div style={{ background: cfc, borderRadius: 24, overflow: 'hidden', minWidth: 0 }}>
          <AddonContactVitrine
            isMobile={isMobile}
            theme={{ primary: ca, primaryText: surAccent, bg: cfc, text: txtC, textDim: douxC, border: voile(txtC, '26'), fontTitre: ANTON, fontTexte: INTER }}
            data={{
              titre: config.formTitre,
              champs: [
                { id: 'nom', type: 'text', label: 'Nom complet', requis: true, largeurPleine: true },
                { id: 'email', type: 'email', label: 'Courriel', requis: true },
                { id: 'telephone', type: 'tel', label: 'Téléphone' },
                ...(options.length ? [{ id: 'service', type: 'select' as const, label: 'Service souhaité', options, largeurPleine: true }] : []),
                { id: 'message', type: 'textarea', label: 'Message', requis: true, largeurPleine: true, placeholder: 'Décrivez votre terrain et vos besoins' },
              ],
              boutonTexte: 'Envoyer ma demande →',
              messageSuccesTitre: 'Demande envoyée !',
              messageSuccesTexte: 'Nous vous contacterons très rapidement.',
              endpoint: '/api/vitrines-contact',
              vendeurId: vendeurId || 0,
              templateId: 'vitrine-paysager',
            }}
          />
        </div>
      </div>
    </section>
  );

  const dernier = vraisAvis[vraisAvis.length - 1];
  const cta = (
    <section style={{ position: 'relative', overflow: 'hidden', minHeight: isMobile ? 360 : 520, display: 'flex', alignItems: 'center', background: '#0b120b', color: '#fff' }}>
      <div ref={refCTA} style={{ position: 'absolute', inset: '-170px 0 -70px', backgroundImage: fondImage(config.photoCTA), backgroundSize: 'cover', backgroundPosition: 'center', filter: 'brightness(0.35)' }} />
      <div style={{ ...dedans, position: 'relative', width: '100%', padding: isMobile ? '56px 18px' : '80px 40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 40 }}>
        <div style={{ minWidth: 0 }}>
          <h2 style={{ ...titre, color: '#fff', fontSize: taille(32, 0.05, 72), marginBottom: 26, maxWidth: 600 }}>{config.titreCTA}</h2>
          <button type="button" className="vpg-btn" onClick={() => aller('devis')} style={bouton}><span aria-hidden="true">→</span>{config.boutonsDevis}</button>
        </div>
        {dernier && largeur >= 1000 && (
          <div style={{ background: 'rgba(255,255,255,0.08)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 20, padding: '24px 28px', maxWidth: 300, flexShrink: 0 }}>
            <p style={{ fontFamily: INTER, fontSize: 14, lineHeight: 1.7, fontStyle: 'italic', marginBottom: 14 }}>« {dernier.texte} »</p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              {dernier.photo && <img src={dernier.photo} alt="" loading="lazy" onError={cacherSiCassee} style={{ width: 40, height: 40, borderRadius: '50%', objectFit: 'cover', border: `2px solid ${ca}`, flexShrink: 0 }} />}
              <div style={{ minWidth: 0 }}>
                <p style={{ fontFamily: INTER, fontSize: 13, fontWeight: 700 }}>{dernier.auteur}</p>
                <p style={{ fontFamily: INTER, fontSize: 12, color: 'rgba(255,255,255,0.6)' }}>{dernier.ville}</p>
                {avisEstExemple(dernier) && <span style={{ display: 'inline-block', fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', border: '1px solid currentColor', borderRadius: 4, padding: '2px 7px', opacity: 0.65, marginTop: 4 }}>Exemple</span>}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );

  const blocs: Record<string, React.ReactNode> = { hero, apropos, services, processus, avis, galerie, devis, cta };
  const horaires = config.horaires.filter(h => h.trim());

  return (
    <div ref={racine} className="vpg" style={{ position: 'relative', background: cf, color: txt, fontFamily: INTER, overflowX: 'clip', overflowWrap: 'break-word' }}>
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anton&family=Inter:wght@300;400;500;600;700&display=swap" />
      {/* :where() = priorité nulle, pour ne pas écraser le style des add-ons */}
      <style>{`
        :where(.vpg) *, :where(.vpg) { box-sizing: border-box; margin: 0; padding: 0; }
        :where(.vpg) img { display: block; max-width: 100%; }
        .vpg [id^="vpg-"] { scroll-margin-top: 68px; }
        .vpg-rev { opacity: 0; transform: translateY(40px); transition: opacity .8s ease, transform .8s ease; }
        .vpg-rev.vpg-vu { opacity: 1; transform: none; }
        @keyframes vpg-monte { from { opacity: 0; transform: translateY(30px); } to { opacity: 1; transform: none; } }
        .vpg-monte { animation: vpg-monte .9s cubic-bezier(.22,1,.36,1) both; }
        .vpg-m2 { animation-delay: .15s; } .vpg-m3 { animation-delay: .3s; }
        @keyframes vpg-bande { from { transform: translateX(0); } to { transform: translateX(-50%); } }
        .vpg-bande { animation: vpg-bande 30s linear infinite; }
        .vpg-btn { transition: filter .2s, transform .2s; } .vpg-btn:hover { filter: brightness(.9); transform: scale(1.03); }
        .vpg-zoom img { width: 100%; height: 100%; object-fit: cover; transition: transform .7s ease; }
        .vpg-zoom:hover img { transform: scale(1.07) rotate(.5deg); }
        .vpg-service { transition: transform .4s, box-shadow .4s; } .vpg-service:hover { transform: translateY(-6px); box-shadow: 0 24px 60px rgba(0,0,0,.4); }
        .vpg-service img { transition: transform .7s ease; } .vpg-service:hover img { transform: scale(1.08); }
        .vpg-etape { transition: transform .3s; } .vpg-etape:hover { transform: translateY(-4px); }
        .vpg-defile { scrollbar-width: none; } .vpg-defile::-webkit-scrollbar { display: none; }
        .vpg-lien { transition: color .2s, border-color .2s; } .vpg-lien:hover { border-bottom-color: ${ca} !important; }
        .vpg select option { background: #fff; color: #111; }
        @media (prefers-reduced-motion: reduce) { .vpg-rev { opacity: 1; transform: none; transition: none; } .vpg-bande, .vpg-monte { animation: none; } }
      `}</style>

      {/* ── NAVBAR ── */}
      <nav style={{ position: 'sticky', top: 0, zIndex: 100, background: voile(cf, 'f5'), borderBottom: `1px solid ${voile(ca, '30')}` }}>
        <div style={{ ...dedans, padding: isMobile ? '0 12px' : '0 32px', height: 68, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <button type="button" aria-label="Accueil" onClick={() => aller('accueil')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: txt, minWidth: 0 }}>{logo(36)}</button>
          {isMobile ? (
            <button type="button" aria-label="Ouvrir le menu" aria-expanded={menuOuvert} onClick={() => setMenuOuvert(true)} style={{ background: 'none', border: 'none', fontSize: 24, cursor: 'pointer', color: txt, width: 44, height: 44, flexShrink: 0 }}>☰</button>
          ) : (
            <div style={{ display: 'flex', gap: 22, alignItems: 'center' }}>
              {liens.map(l => (
                <button key={l.nom} type="button" className="vpg-lien" onClick={l.clic} style={{ background: 'none', border: 'none', borderBottom: `2px solid ${l.ici ? ca : 'transparent'}`, padding: '4px 0', cursor: 'pointer', fontFamily: INTER, fontSize: 14, fontWeight: 500, color: l.ici ? txt : doux, whiteSpace: 'nowrap' }}>{l.nom}</button>
              ))}
              <button type="button" className="vpg-btn" onClick={() => aller('devis')} style={{ ...bouton, padding: '10px 20px', fontSize: 13, whiteSpace: 'nowrap' }}>{config.devisSurtitre || 'Soumission'} →</button>
            </div>
          )}
        </div>
      </nav>

      {isMobile && menuOuvert && (
        <>
          <div onClick={() => setMenuOuvert(false)} style={{ position: isPreview ? 'absolute' : 'fixed', inset: 0, background: 'rgba(0,0,0,.5)', zIndex: 200 }} />
          <div role="dialog" aria-modal="true" aria-label="Menu" style={{ position: isPreview ? 'absolute' : 'fixed', top: 0, right: 0, bottom: isPreview ? undefined : 0, minHeight: isPreview ? 520 : undefined, width: 'min(290px, 85%)', background: cfc, color: txtC, padding: '72px 24px 32px', display: 'flex', flexDirection: 'column', zIndex: 201, overflowY: 'auto' }}>
            <button type="button" aria-label="Fermer le menu" onClick={() => setMenuOuvert(false)} style={{ position: 'absolute', top: 12, right: 12, width: 44, height: 44, background: 'none', border: 'none', fontSize: 22, cursor: 'pointer', color: 'inherit' }}>✕</button>
            {liens.map(l => (
              <button key={l.nom} type="button" onClick={l.clic} style={{ background: 'none', border: 'none', borderBottom: `1px solid ${voile(txtC, '1a')}`, textAlign: 'left', padding: '14px 0', fontFamily: ANTON, fontSize: 19, textTransform: 'uppercase', color: l.ici ? ca : 'inherit', cursor: 'pointer' }}>{l.nom}</button>
            ))}
            <button type="button" onClick={() => aller('devis')} style={{ ...bouton, justifyContent: 'center', marginTop: 20 }}>{config.devisSurtitre || 'Soumission'} →</button>
          </div>
        </>
      )}

      {/* ── CONTENU ── */}
      {vue === 'accueil' && config.sections.filter(s => s.actif).map(s => <div key={s.id}>{blocs[s.id]}</div>)}
      {vue === 'a-propos' && <>{apropos}{processus}</>}
      {vue === 'services' && <>{services}{galerie}{cta}</>}
      {(vue === 'contact' || vue === 'devis') && devis}

      {vue === 'accueil' && (
        <AddonsReservationVitrine siteId={siteId} reservationActive={reservationActive} abonnementActif={abonnementActif}
          idReservation="vpg-reserver" idAbonnement="vpg-abonnements" theme={themeAddon} />
      )}

      {pubActive && !!vendeurId && (
        <AddonPubSponsor theme={themeAddon}
          data={{ siteId: vendeurId, gestionnaireId: vendeurId, pubActive, categorieSite: 'general', titreLabel: 'Nos partenaires' }} />
      )}

      {/* ── FOOTER ── */}
      <footer style={{ background: cfc, color: txtC, padding: isMobile ? '44px 18px 24px' : '60px 40px 24px', borderTop: `1px solid ${voile(ca, '1a')}` }}>
        <div style={dedans}>
          <div style={{ display: 'grid', gridTemplateColumns: `repeat(${largeur >= 900 ? 4 : largeur >= 560 ? 2 : 1}, minmax(0, 1fr))`, gap: 32, marginBottom: 36 }}>
            <div>
              {logo(44)}
              <p style={{ fontSize: 13, color: douxC, lineHeight: 1.7, marginTop: 14 }}>{config.footerTexte}</p>
            </div>
            <div>
              <h4 style={{ fontFamily: ANTON, fontWeight: 400, fontSize: 16, color: ca, marginBottom: 14 }}>MENU</h4>
              {liens.map(l => <button key={l.nom} type="button" onClick={l.clic} style={{ display: 'block', background: 'none', border: 'none', padding: '6px 0', fontFamily: INTER, fontSize: 14, color: douxC, cursor: 'pointer' }}>{l.nom}</button>)}
            </div>
            <div style={{ fontSize: 13, color: douxC, lineHeight: 2, overflowWrap: 'anywhere' }}>
              <h4 style={{ fontFamily: ANTON, fontWeight: 400, fontSize: 16, color: ca, marginBottom: 14 }}>CONTACT</h4>
              {config.adresse && <p>{config.adresse}</p>}
              {config.ville && <p>{config.ville}</p>}
              {config.email && <p><a href={`mailto:${config.email}`} style={{ color: ca, textDecoration: 'none' }}>{config.email}</a></p>}
              {config.telephone && <p><a href={`tel:${config.telephone.replace(/[^0-9+]/g, '')}`} style={{ color: 'inherit', textDecoration: 'none' }}>{config.telephone}</a></p>}
            </div>
            {horaires.length > 0 && (
              <div style={{ fontSize: 13, color: douxC, lineHeight: 2 }}>
                <h4 style={{ fontFamily: ANTON, fontWeight: 400, fontSize: 16, color: ca, marginBottom: 14 }}>HEURES</h4>
                {horaires.map((h, i) => <p key={i}>{h}</p>)}
              </div>
            )}
          </div>

          {!!vendeurId && (
            <BoutiqueInfolettre gestionnaireId={vendeurId} couleur={ca}
              theme={{ titre: txtC, doux: douxC, bord: voile(txtC, '1a'), champFond: '#ffffff', champBord: voile(ca, '88'), champTexte: '#111111', boutonTexte: surAccent }} />
          )}

          <div style={{ borderTop: `1px solid ${voile(txtC, '14')}`, paddingTop: 20, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
            <p style={{ fontSize: 12, color: douxC }}>© {new Date().getFullYear()} {config.nomEntreprise}</p>
            {!cacherBadge && <p style={{ fontSize: 11, color: douxC }}>Propulsé par <strong>e-Vend Studio</strong></p>}
          </div>
        </div>
      </footer>
    </div>
  );
}