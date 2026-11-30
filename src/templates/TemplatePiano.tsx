// src/templates/TemplatePiano.tsx
// e-Vend Studio — Template Cours de Piano & Musicien (cours-piano)
// Style : fond noir pur #000 / accent pêche #e8a87c / blanc
// Typo : Raleway ultra-thin + light (grands titres) + Inter
// Nav : hamburger plein écran + initiales logo
// Sections ON/OFF + réordonnables — Gratuit — Catégorie : cours
// Contenu enregistré dans config.piano du site (les anciens réglages « à plat » sont encore lus).
// Add-ons : Réservation, Abonnement, Contact → messagerie, Infolettre, Pub sponsor, « Cacher Propulsé par ».

import React, { useState, useEffect, useRef } from 'react';
import AddonContactVitrine, { ChampFormulaire } from '../addons/contact/AddonContactVitrine';
import AddonPubSponsor from '../addons/pub-sponsor/AddonPubSponsor';
import AddonsReservationVitrine, { PropsReservationVitrine } from '../addons/vitrine/AddonsReservationVitrine';
import BoutiqueInfolettre from '../components/BoutiqueInfolettre';
import { completer, lienWeb, useCacherBadge, useLargeur, voile } from './communVitrine';

// ─── TYPES ────────────────────────────────────────────────────────────────────

export interface SectionConfig {
  id: string;
  actif: boolean;
  ordre: number;
  label: string;
}

export interface PrixCours {
  formule: string;
  prix: string;
  duree: string;
  description: string;
  inclus: string[];
}

export interface PrixPrestations {
  type: string;
  prix: string;
  description: string;
}

export interface Prix {
  cours: PrixCours[];
  prestations: PrixPrestations[];
}

export interface Recompense {
  icone: string;
  titre: string;
  description: string;
  affichage?: 'dessin' | 'emoji'; // dessin d'origine ou l'emoji ci-dessus
}

export interface ConfigPiano {
  // Identité
  nomArtiste: string;
  initiales: string;
  titre: string;         // ex: PIANISTE
  slogan: string;        // sous le titre
  descriptionBio: string;
  descriptionCTA: string;

  // Photos
  photoHero: string;
  photoBio: string;
  photoBio2: string;
  photoLecons: string;
  photoLecons2: string;
  photosGalerieHero: string[]; // 9 photos diagonales grille
  photosGalerie: string[];     // galerie page dédiée

  // Couleurs
  couleurFond: string;       // #000000
  couleurAccent: string;     // #e8a87c pêche
  couleurTexte: string;      // #ffffff
  couleurNav: string;
  couleurTexteNav: string;
  couleurTexteHero: string;
  couleurDessin: string;

  // Récompenses
  recompenses: Recompense[];

  // Cours / tarifs
  prix: Prix;

  // Contact
  telephone: string;
  email: string;
  reseaux: { facebook?: string; instagram?: string };

  // Sections
  sections: SectionConfig[];
  vendeurId?: number;
  // Textes
  navAccueil: string;
  navLecons: string;
  navGalerie: string;
  navContact: string;
  navReserver: string;
  navAbonnements: string;
  bioSurtitre: string;
  boutonCoursTexte: string;
  recSurtitre: string;
  recTexte: string;
  leconsSurtitre: string;
  leconsTitre: string;
  leconsTexte: string;
  boutonSavoirTexte: string;
  leconsTexte2: string;
  tarifsSurtitre: string;
  coursTitre: string;
  prestationsTitre: string;
  reserverTexte: string;
  galerieSurtitre: string;
  contactSurtitre: string;
  boutonContactTexte: string;
  telTitre: string;
  courrielTitre: string;
  champNom: string;
  champTelephone: string;
  champEmail: string;
  champMessage: string;
  choixLabel: string;
  formulaireBouton: string;
  succesTitre: string;
  succesTexte: string;
  piedDroits: string;
}

export const CONFIG_PIANO_DEFAUT: ConfigPiano = {
  nomArtiste: 'Marie Leclair',
  initiales: 'ML',
  titre: 'PIANISTE',
  slogan: 'La musique est le langage de l\'âme.',
  descriptionBio: 'Bienvenue sur le site officiel de Marie Leclair, pianiste de renommée internationale. Avec une passion qui transcende les touches, Marie captive son public à travers le monde grâce à ses interprétations élégantes et émouvantes. Explorez sa musique, ses événements à venir, et plongez dans l\'art du piano à travers son univers unique.',
  descriptionCTA: 'Je suis ici pour guider votre parcours musical. Contactez-moi pour commencer vos cours de piano ou pour discuter de mes services de représentation.',

  photoHero: 'https://images.pexels.com/photos/1246437/pexels-photo-1246437.jpeg?auto=compress&cs=tinysrgb&w=1600',
  photoBio: 'https://images.pexels.com/photos/4088800/pexels-photo-4088800.jpeg?auto=compress&cs=tinysrgb&w=900',
  photoBio2: 'https://images.pexels.com/photos/1246437/pexels-photo-1246437.jpeg?auto=compress&cs=tinysrgb&w=900',
  photoLecons: 'https://images.pexels.com/photos/4709822/pexels-photo-4709822.jpeg?auto=compress&cs=tinysrgb&w=900',
  photoLecons2: 'https://images.pexels.com/photos/1246437/pexels-photo-1246437.jpeg?auto=compress&cs=tinysrgb&w=900',

  photosGalerieHero: [
    'https://images.pexels.com/photos/164935/pexels-photo-164935.jpeg?auto=compress&cs=tinysrgb&w=600',
    'https://images.pexels.com/photos/210764/pexels-photo-210764.jpeg?auto=compress&cs=tinysrgb&w=600',
    'https://images.pexels.com/photos/4088800/pexels-photo-4088800.jpeg?auto=compress&cs=tinysrgb&w=600',
    'https://images.pexels.com/photos/1246437/pexels-photo-1246437.jpeg?auto=compress&cs=tinysrgb&w=600',
    'https://images.pexels.com/photos/4709822/pexels-photo-4709822.jpeg?auto=compress&cs=tinysrgb&w=600',
    'https://images.pexels.com/photos/164935/pexels-photo-164935.jpeg?auto=compress&cs=tinysrgb&w=600',
    'https://images.pexels.com/photos/210764/pexels-photo-210764.jpeg?auto=compress&cs=tinysrgb&w=600',
    'https://images.pexels.com/photos/4088800/pexels-photo-4088800.jpeg?auto=compress&cs=tinysrgb&w=600',
    'https://images.pexels.com/photos/1246437/pexels-photo-1246437.jpeg?auto=compress&cs=tinysrgb&w=600',
  ],

  photosGalerie: [
    'https://images.pexels.com/photos/4709822/pexels-photo-4709822.jpeg?auto=compress&cs=tinysrgb&w=900',
    'https://images.pexels.com/photos/4088800/pexels-photo-4088800.jpeg?auto=compress&cs=tinysrgb&w=600',
    'https://images.pexels.com/photos/164935/pexels-photo-164935.jpeg?auto=compress&cs=tinysrgb&w=600',
    'https://images.pexels.com/photos/210764/pexels-photo-210764.jpeg?auto=compress&cs=tinysrgb&w=900',
    'https://images.pexels.com/photos/1246437/pexels-photo-1246437.jpeg?auto=compress&cs=tinysrgb&w=600',
    'https://images.pexels.com/photos/4709822/pexels-photo-4709822.jpeg?auto=compress&cs=tinysrgb&w=600',
    'https://images.pexels.com/photos/4088800/pexels-photo-4088800.jpeg?auto=compress&cs=tinysrgb&w=900',
    'https://images.pexels.com/photos/164935/pexels-photo-164935.jpeg?auto=compress&cs=tinysrgb&w=600',
  ],

  couleurFond: '#000000',
  couleurAccent: '#e8a87c',
  couleurTexte: '#ffffff',
  couleurNav: '#0a0a14',
  couleurTexteNav: '#ffffff',
  couleurTexteHero: '#ffffff',
  couleurDessin: '#ffffff',

  recompenses: [
    { icone: '🏆', titre: 'Concours International de Piano', description: 'Premier prix au prestigieux Concours International de Piano de Montréal, récompensant l\'excellence technique et l\'expression artistique.' },
    { icone: '🏅', titre: 'Prix Maestro — Musique Classique', description: 'Distingué pour sa contribution exceptionnelle au monde de la musique classique et ses performances live inspirantes.' },
    { icone: '⭐', titre: 'Artiste de l\'Année', description: 'Reconnu comme artiste de l\'année par le Conseil des arts du Québec pour son impact culturel et son rayonnement international.' },
  ],

  prix: {
    cours: [
      { formule: 'Cours Découverte', prix: '45$', duree: '30 min', description: 'Idéal pour les débutants. Introduction aux bases du piano.', inclus: ['Évaluation initiale', 'Technique de base', 'Partition offerte', 'Suivi personnalisé'] },
      { formule: 'Cours Standard', prix: '75$', duree: '60 min', description: 'Pour les élèves intermédiaires souhaitant progresser rapidement.', inclus: ['Répertoire varié', 'Théorie musicale', 'Enregistrement audio', 'Devoirs personnalisés'] },
      { formule: 'Cours Avancé', prix: '110$', duree: '90 min', description: 'Pour musiciens avancés visant la maîtrise et la scène.', inclus: ['Préparation concerts', 'Interprétation avancée', 'Coaching scénique', 'Partition + enregistrement'] },
    ],
    prestations: [
      { type: 'Concert privé', prix: 'À partir de 500$', description: 'Performance live pour vos événements corporatifs ou privés.' },
      { type: 'Mariage & Réceptions', prix: 'À partir de 400$', description: 'Musique de fond ou concert live pour vos célébrations.' },
      { type: 'Enregistrement studio', prix: 'À partir de 200$/h', description: 'Sessions d\'enregistrement professionnelles avec direction artistique.' },
    ],
  },

  telephone: '(514) 555-0178',
  email: 'contact@marieleclair.ca',
  reseaux: { facebook: '#', instagram: '#' },

  sections: [
    { id: 'hero',        actif: true,  ordre: 1, label: 'Hero (accueil)'        },
    { id: 'bio',         actif: true,  ordre: 2, label: 'Biographie'            },
    { id: 'grille',      actif: true,  ordre: 3, label: 'Grille photos'         },
    { id: 'recompenses', actif: true,  ordre: 4, label: 'Récompenses'           },
    { id: 'lecons',      actif: true,  ordre: 5, label: 'Cours de piano'        },
    { id: 'tarifs',      actif: true,  ordre: 6, label: 'Tarifs'                },
    { id: 'galerie',     actif: true,  ordre: 7, label: 'Galerie'               },
    { id: 'contact',     actif: true,  ordre: 8, label: 'Contact'               },
  ],

  // Textes
  navAccueil: 'ACCUEIL',
  navLecons: 'COURS DE PIANO',
  navGalerie: 'GALERIE',
  navContact: 'ME CONTACTER',
  navReserver: 'RÉSERVER',
  navAbonnements: 'ABONNEMENTS',
  bioSurtitre: 'À PROPOS DE MOI',
  boutonCoursTexte: 'Cours de piano',
  recSurtitre: 'RÉCOMPENSES',
  recTexte: 'Tout au long de sa brillante carrière, {nom} a été honoré(e) de nombreuses récompenses prestigieuses célébrant son talent exceptionnel et son dévouement à l\'art du piano.',
  leconsSurtitre: 'COURS DE PIANO',
  leconsTitre: 'MAÎTRISEZ L\'ART DU PIANO',
  leconsTexte: 'Découvrez l\'art du piano avec des cours privés adaptés à votre niveau et à votre rythme. Que vous soyez débutant ou musicien avancé, mes cours personnalisés vous aideront à développer votre technique, votre expression musicale et votre confiance au piano.',
  boutonSavoirTexte: 'En savoir plus',
  leconsTexte2: 'Chaque cours est conçu autour de vos objectifs musicaux pour assurer des progrès constants et significatifs. Rejoignez-nous et commencez votre parcours musical aujourd\'hui!',
  tarifsSurtitre: 'TARIFS',
  coursTitre: 'Cours de Piano',
  prestationsTitre: 'Prestations & Concerts',
  reserverTexte: 'Réserver',
  galerieSurtitre: 'GALERIE',
  contactSurtitre: 'ME CONTACTER',
  boutonContactTexte: 'CONTACT',
  telTitre: 'Téléphone',
  courrielTitre: 'Courriel',
  champNom: 'Nom',
  champTelephone: 'Téléphone',
  champEmail: 'Email',
  champMessage: 'Message',
  choixLabel: 'Je suis intéressé par',
  formulaireBouton: 'ME CONTACTER',
  succesTitre: 'MESSAGE ENVOYÉ',
  succesTexte: 'Je vous répondrai très rapidement.',
  piedDroits: 'TOUS DROITS RÉSERVÉS',
};

// ─── LECTURE DES RÉGLAGES ─────────────────────────────────────────────────────

const chaine = (v: any) => (typeof v === 'string' ? v : '');
const objets = (l: any) => (Array.isArray(l) ? l.filter((x: any) => x && typeof x === 'object') : []);
const chaines = (l: any): string[] => (Array.isArray(l) ? l.filter(x => typeof x === 'string') : []);
const couleurOu = (v: any, def: string) => (/^#[0-9a-fA-F]{6}$/.test(chaine(v)) ? v : def);

export const COULEURS_PIANO = ['couleurAccent', 'couleurFond', 'couleurTexte', 'couleurNav', 'couleurTexteNav', 'couleurTexteHero', 'couleurDessin'] as const;

export function completerPiano(c: any): ConfigPiano {
  const d = CONFIG_PIANO_DEFAUT;
  const r = completer(d, c);
  const gardees = objets(r.sections).filter((s: any) => d.sections.some(k => k.id === s.id));
  const couleurs = Object.fromEntries(COULEURS_PIANO.map(k => [k, couleurOu(r[k], d[k])])) as Pick<ConfigPiano, typeof COULEURS_PIANO[number]>;
  return {
    ...r,
    ...couleurs,
    sections: [
      ...gardees.map((s: any) => ({ id: s.id, actif: s.actif !== false, ordre: Number(s.ordre) || 0, label: d.sections.find(k => k.id === s.id)!.label })),
      ...d.sections.filter(k => !gardees.some((s: any) => s.id === k.id)),
    ],
    photosGalerieHero: chaines(r.photosGalerieHero),
    photosGalerie: chaines(r.photosGalerie),
    recompenses: objets(r.recompenses).map((x: any) => ({ icone: chaine(x.icone), titre: chaine(x.titre), description: chaine(x.description), affichage: x.affichage === 'emoji' ? 'emoji' as const : 'dessin' as const })),
    prix: {
      cours: objets(r.prix?.cours).map((x: any) => ({ formule: chaine(x.formule), prix: chaine(x.prix), duree: chaine(x.duree), description: chaine(x.description), inclus: chaines(x.inclus) })),
      prestations: objets(r.prix?.prestations).map((x: any) => ({ type: chaine(x.type), prix: chaine(x.prix), description: chaine(x.description) })),
    },
  };
}

// config.piano, sinon les anciens réglages enregistrés directement à la racine
export function lireConfigPiano(config: any) {
  if (config?.piano) return config.piano;
  if (typeof config?.nomArtiste !== 'string') return undefined;
  // L'ancien template ignorait le fond et la couleur du texte (toujours noir et blanc)
  const { couleurFond, couleurTexte, ...reste } = config;
  return reste;
}

// ─── HELPERS ──────────────────────────────────────────────────────────────────

const RALEWAY = "'Raleway', sans-serif";
const INTER = "'Inter', sans-serif";
const fondImage = (url: string) => (url ? `url("${url.replace(/["\\\n\r]/g, encodeURIComponent)}")` : undefined);

function useReveal(t = 0.02) {
  const ref = useRef<HTMLDivElement>(null);
  const [vis, setVis] = useState(false);
  useEffect(() => {
    if (!ref.current || typeof IntersectionObserver === 'undefined') { setVis(true); return; }
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVis(true); obs.disconnect(); } }, { threshold: t });
    obs.observe(ref.current);
    return () => obs.disconnect();
  }, [t]);
  return { ref, vis };
}

function getStyle(c: ConfigPiano) {
  const ca = c.couleurAccent;
  const t = c.couleurTexte;
  // :where() = priorité nulle, pour ne pas écraser le style des add-ons
  return `
    :where(.vpi) *, :where(.vpi) { box-sizing: border-box; margin: 0; padding: 0; }
    .vpi [id^="vpi-"] { scroll-margin-top: 80px; }
    .vpi-menu-lien { font-family:${RALEWAY}; font-weight:100; cursor:pointer; background:none; border:none; text-align:left; letter-spacing:0.05em; line-height:1.1; transition:color .3s; display:block; padding:8px 0; }
    .vpi-menu-lien:hover { color:${ca} !important; }
    .vpi-menu { animation: vpi-menu .5s cubic-bezier(.22,1,.36,1) both; }
    @keyframes vpi-menu { from{opacity:0;transform:translateY(-20px)} to{opacity:1;transform:translateY(0)} }
    @keyframes vpi-monte { from{opacity:0;transform:translateY(28px)} to{opacity:1;transform:translateY(0)} }
    .vpi-monte { animation:vpi-monte .9s cubic-bezier(.22,1,.36,1) both; }
    .vpi-monte2 { animation:vpi-monte .9s .15s cubic-bezier(.22,1,.36,1) both; }
    .vpi-rv { opacity:0; transform:translateY(32px); transition:opacity .7s ease,transform .7s ease; }
    .vpi-rv.vis { opacity:1; transform:translateY(0); }
    .vpi-label { display:inline-flex; align-items:center; gap:10px; font-family:${RALEWAY}; font-size:12px; font-weight:300; letter-spacing:0.2em; text-transform:uppercase; color:${ca}; }
    .vpi-label::before { content:''; display:block; width:28px; height:1px; background:${ca}; flex-shrink:0; }
    .vpi-btn { display:inline-block; border:1px solid ${voile(t, '80')}; background:transparent; color:${t}; padding:14px 40px; font-family:${RALEWAY}; font-size:13px; font-weight:300; letter-spacing:0.15em; cursor:pointer; transition:all .3s; text-transform:uppercase; text-align:center; }
    .vpi-btn:hover { border-color:${t}; background:${voile(t, '0f')}; }
    .vpi-carte { border:1px solid ${voile(t, '1f')}; padding:36px 32px; transition:border-color .3s,transform .3s; display:flex; flex-direction:column; min-width:0; }
    .vpi-carte:hover { border-color:${ca}; transform:translateY(-4px); }
    .vpi-recompense { border:1px solid ${voile(t, '1a')}; transition:border-color .3s; }
    .vpi-recompense:hover { border-color:${voile(ca, '60')}; }
    .vpi-grille { position:relative; overflow:hidden; clip-path: polygon(0 0, calc(100% - 20px) 0, 100% 20px, 100% 100%, 20px 100%, 0 calc(100% - 20px)); }
    .vpi-grille img { width:100%; height:100%; object-fit:cover; display:block; transition:transform .6s ease,filter .4s; filter:brightness(0.7); }
    .vpi-grille:hover img { transform:scale(1.08); filter:brightness(1); }
    .vpi-galerie { overflow:hidden; min-width:0; }
    .vpi-galerie img { display:block; width:100%; height:100%; object-fit:cover; transition:transform .6s ease; }
    .vpi-galerie:hover img { transform:scale(1.06); }
    .vpi-zoom { transition:transform .6s; }
    .vpi-zoom:hover { transform:scale(1.04); }
    .vpi .vpi-formulaire .evend-addon-contact { background:transparent !important; }
    .vpi .vpi-formulaire .evend-addon-contact > div { border:none !important; padding:0 !important; }
    .vpi .vpi-formulaire h3:empty { display:none; }
    .vpi .vpi-formulaire .evend-addon-contact .ea-label { position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); white-space:nowrap; }
    .vpi .vpi-formulaire .evend-addon-contact .ea-inp { background:transparent; border:none; border-bottom:1px solid ${voile(t, '33')}; border-radius:0; padding:14px 0; font-weight:300; letter-spacing:0.08em; }
    .vpi .vpi-formulaire .evend-addon-contact .ea-inp:focus { border-bottom-color:${ca}; }
    .vpi .vpi-formulaire .evend-addon-contact .ea-inp::placeholder { color:${voile(t, '66')}; text-transform:uppercase; font-size:12px; letter-spacing:0.15em; }
    .vpi .vpi-formulaire .evend-addon-contact .ea-btn { width:auto !important; align-self:flex-start; background:transparent; color:${t}; border:1px solid ${voile(t, '80')}; padding:14px 40px; font-weight:300; letter-spacing:0.15em; text-transform:uppercase; }
    @media (prefers-reduced-motion: reduce) { .vpi * { animation:none !important; transition:none !important; } .vpi-rv { opacity:1; transform:none; } }
  `;
}

type Page = 'accueil' | 'lecons-page' | 'galerie-page' | 'contact-page';
interface Ctx { config: ConfigPiano; mobile: boolean; petit: boolean; largeur: number; }

const marge = (mobile: boolean): React.CSSProperties => ({ padding: mobile ? '72px 20px' : '120px 60px' });
const Label = ({ texte, mobile }: { texte: string; mobile: boolean }) => <div style={{ marginBottom: mobile ? 36 : 60 }}><span className="vpi-label">{texte}</span></div>;
const telephoneLien = (v: string) => `tel:${v.replace(/[^0-9+]/g, '')}`;

// ─── HERO ─────────────────────────────────────────────────────────────────────

function SectionHero({ config, mobile, largeur, isPreview }: Ctx & { isPreview?: boolean }) {
  const mots = config.nomArtiste.split(' ').filter(Boolean);
  const long = Math.max(1, ...mots.map(m => m.length));
  const place = mobile ? largeur - 40 : largeur / 2 - 40;
  const taille = Math.max(26, Math.min(130, Math.max(56, largeur * 0.1), Math.floor(place / (long * 0.7))));
  const clair = config.couleurTexteHero;
  return (
    <section style={{ background: '#000', minHeight: isPreview ? 700 : '100vh', position: 'relative', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: 0, backgroundImage: fondImage(config.photoHero), backgroundSize: 'cover', backgroundPosition: 'center', filter: 'brightness(0.3)' }} />
      <div style={{ position: 'relative', padding: mobile ? '110px 20px 56px' : '110px 60px 80px', display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'repeat(2, minmax(0, 1fr))', gap: mobile ? 24 : 40, alignItems: 'flex-end' }}>
        <div style={{ minWidth: 0 }}>
          <h1 className="vpi-monte" style={{ fontFamily: RALEWAY, fontSize: taille, fontWeight: 100, color: clair, lineHeight: 0.9, letterSpacing: '0.02em' }}>
            {mots.map((mot, i) => <span key={i} style={{ display: 'block' }}>{mot.toUpperCase()}</span>)}
          </h1>
          <p className="vpi-monte2" style={{ fontFamily: RALEWAY, fontSize: mobile ? 12 : 16, fontWeight: 300, color: clair, letterSpacing: '0.5em', marginTop: 20, textTransform: 'uppercase', opacity: 0.8 }}>{config.titre}</p>
        </div>
        <div className="vpi-monte2" style={{ paddingBottom: 8 }}>
          <p style={{ fontFamily: RALEWAY, fontSize: 14, fontWeight: 300, color: voile(clair, 'a6'), lineHeight: 1.9, maxWidth: 420 }}>{config.slogan}</p>
        </div>
      </div>
    </section>
  );
}

// ─── BIOGRAPHIE ───────────────────────────────────────────────────────────────

function SectionBio({ config, mobile, voirCours }: Ctx & { voirCours: () => void }) {
  const texte = useReveal();
  const image = useReveal();
  return (
    <section style={{ ...marge(mobile), background: config.couleurFond }}>
      <Label texte={config.bioSurtitre} mobile={mobile} />
      <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'repeat(2, minmax(0, 1fr))', gap: mobile ? 40 : 80, alignItems: 'center' }}>
        <div ref={texte.ref} className={`vpi-rv${texte.vis ? ' vis' : ''}`} style={{ minWidth: 0 }}>
          <p style={{ fontFamily: RALEWAY, fontSize: mobile ? 15 : 19, fontWeight: 300, color: config.couleurTexte, lineHeight: 1.9, marginBottom: 40, whiteSpace: 'pre-line' }}>{config.descriptionBio}</p>
          <button type="button" className="vpi-btn" onClick={voirCours}>{config.boutonCoursTexte}</button>
        </div>
        <div ref={image.ref} className={`vpi-rv${image.vis ? ' vis' : ''}`} style={{ position: 'relative', minWidth: 0, marginBottom: config.photoBio2 ? 40 : 0 }}>
          <div style={{ overflow: 'hidden', aspectRatio: '3/4' }}>
            {config.photoBio && <img className="vpi-zoom" src={config.photoBio} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', filter: 'brightness(0.85)' }} />}
          </div>
          <div style={{ position: 'absolute', bottom: -16, left: -16, width: 80, height: 80, border: `1px solid ${voile(config.couleurAccent, '50')}`, pointerEvents: 'none' }} />
          {config.photoBio2 && (
            <img src={config.photoBio2} alt="" style={{ position: 'absolute', right: mobile ? -8 : -24, bottom: -40, width: '42%', aspectRatio: '3/4', objectFit: 'cover', display: 'block', border: `6px solid ${config.couleurFond}`, boxShadow: '0 16px 40px rgba(0,0,0,0.45)' }} />
          )}
        </div>
      </div>
    </section>
  );
}

// ─── GRILLE DE PHOTOS ─────────────────────────────────────────────────────────

function SectionGrille({ config, mobile }: Ctx) {
  const photos = config.photosGalerieHero.filter(Boolean).slice(0, 9);
  if (!photos.length) return null;
  return (
    <section style={{ background: config.couleurFond }}>
      <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'repeat(3, minmax(0, 1fr))', gridAutoRows: 200, gap: 3 }}>
        {photos.map((url, i) => <div key={i} className="vpi-grille"><img src={url} alt="" /></div>)}
      </div>
    </section>
  );
}

// ─── RÉCOMPENSES ──────────────────────────────────────────────────────────────

const Dessin = ({ couleur }: { couleur: string }) => (
  <svg viewBox="0 0 40 40" width="40" height="40" fill="none" stroke={couleur} strokeWidth="1.5" aria-hidden="true">
    <path d="M14 4h12v12c0 6.627-5.373 12-12 12S2 22.627 2 16V4h12z" transform="translate(7,2)" />
    <path d="M8 28v4M12 32H4" transform="translate(8,2)" />
    <path d="M14 4H2v4c0 2.209 1.791 4 4 4h2" transform="translate(7,2)" />
    <path d="M10 4h12v4c0 2.209-1.791 4-4 4h-2" transform="translate(7,2)" />
  </svg>
);

function SectionRecompenses({ config, mobile }: Ctx) {
  const rv = useReveal();
  const t = config.couleurTexte;
  if (!config.recompenses.length) return null;
  return (
    <section style={{ ...marge(mobile), background: config.couleurFond }}>
      <Label texte={config.recSurtitre} mobile={mobile} />
      {config.recTexte && <p style={{ fontFamily: RALEWAY, fontSize: mobile ? 15 : 18, fontWeight: 300, color: voile(t, 'b3'), lineHeight: 1.9, maxWidth: 760, textAlign: 'center', margin: mobile ? '0 auto 48px' : '0 auto 80px' }}>{config.recTexte.split('{nom}').join(config.nomArtiste)}</p>}
      <div ref={rv.ref} className={`vpi-rv${rv.vis ? ' vis' : ''}`}>
        {config.recompenses.map((r, i) => (
          <div key={i} style={{ position: 'relative', marginBottom: 40 }}>
            {i % 2 !== 0 && <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(ellipse at right center, ${voile(config.couleurAccent, '15')}, transparent 60%)`, pointerEvents: 'none' }} />}
            <div className="vpi-recompense" style={{ position: 'relative', padding: mobile ? '32px 20px' : '40px 48px', display: 'flex', alignItems: 'center', flexDirection: 'column', textAlign: 'center', maxWidth: 560, margin: '0 auto' }}>
              <div style={{ fontSize: 40, marginBottom: 20, opacity: 0.8, lineHeight: 1 }}>
                {r.affichage === 'emoji' && r.icone ? r.icone : <Dessin couleur={config.couleurDessin} />}
              </div>
              <h3 style={{ fontFamily: RALEWAY, fontSize: mobile ? 19 : 26, fontWeight: 200, color: t, marginBottom: 16, lineHeight: 1.3 }}>{r.titre}</h3>
              <p style={{ fontFamily: RALEWAY, fontSize: 14, fontWeight: 300, color: voile(t, '8c'), fontStyle: 'italic', lineHeight: 1.7 }}>{r.description}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

// ─── COURS DE PIANO ───────────────────────────────────────────────────────────

function SectionLecons({ config, mobile, largeur, voirTarifs }: Ctx & { voirTarifs: () => void }) {
  const rv = useReveal();
  const t = config.couleurTexte;
  const deux = mobile ? 'minmax(0, 1fr)' : 'repeat(2, minmax(0, 1fr))';
  const bloc: React.CSSProperties = { padding: mobile ? '36px 0' : 60, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'stretch', minWidth: 0 };
  const texte: React.CSSProperties = { fontFamily: RALEWAY, fontSize: 15, fontWeight: 300, color: voile(t, 'a6'), lineHeight: 1.9 };
  const image: React.CSSProperties = { width: '100%', height: '100%', objectFit: 'cover', display: 'block' };
  return (
    <section style={{ ...marge(mobile), background: config.couleurFond }}>
      <Label texte={config.leconsSurtitre} mobile={mobile} />
      <div ref={rv.ref} className={`vpi-rv${rv.vis ? ' vis' : ''}`} style={{ display: 'grid', gridTemplateColumns: deux }}>
        <div style={{ position: 'relative', overflow: 'hidden', minHeight: mobile ? 300 : 500, minWidth: 0 }}>
          {config.photoLecons && <img src={config.photoLecons} alt="" style={image} />}
        </div>
        <div style={bloc}>
          <h2 style={{ fontFamily: RALEWAY, fontSize: mobile ? 28 : Math.max(28, Math.min(48, largeur * 0.035)), fontWeight: 100, color: t, letterSpacing: '0.05em', lineHeight: 1.2, marginBottom: 28, textTransform: 'uppercase' }}>{config.leconsTitre}</h2>
          <p style={{ ...texte, marginBottom: 36 }}>{config.leconsTexte}</p>
          <button type="button" className="vpi-btn" onClick={voirTarifs}>{config.boutonSavoirTexte}</button>
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: deux, marginTop: 3 }}>
        <div style={bloc}><p style={texte}>{config.leconsTexte2}</p></div>
        <div style={{ overflow: 'hidden', minHeight: mobile ? 260 : 340, minWidth: 0 }}>
          {config.photoLecons2 && <img src={config.photoLecons2} alt="" style={{ ...image, filter: 'brightness(0.75)' }} />}
        </div>
      </div>
    </section>
  );
}

// ─── TARIFS ───────────────────────────────────────────────────────────────────

function SectionTarifs({ config, mobile, largeur, reserver }: Ctx & { reserver: (formule: string) => void }) {
  const rv = useReveal();
  const ca = config.couleurAccent;
  const t = config.couleurTexte;
  const { cours, prestations } = config.prix;
  const titre: React.CSSProperties = { fontFamily: RALEWAY, fontSize: mobile ? 24 : 36, fontWeight: 200, color: t, letterSpacing: '0.1em', textTransform: 'uppercase' };
  if (!cours.length && !prestations.length) return null;
  return (
    <section id="vpi-tarifs" style={{ ...marge(mobile), background: config.couleurFond }}>
      <Label texte={config.tarifsSurtitre} mobile={mobile} />
      <div ref={rv.ref} className={`vpi-rv${rv.vis ? ' vis' : ''}`} style={{ maxWidth: 1200, margin: '0 auto' }}>
        {cours.length > 0 && (
          <>
            <h2 style={{ ...titre, marginBottom: mobile ? 32 : 48 }}>{config.coursTitre}</h2>
            <div style={{ display: 'grid', gridTemplateColumns: `repeat(${mobile ? 1 : largeur < 1000 ? 2 : 3}, minmax(0, 1fr))`, gap: 24, marginBottom: prestations.length ? 80 : 0 }}>
              {cours.map((c, i) => (
                <div key={i} className="vpi-carte" style={{ padding: mobile ? '28px 22px' : undefined }}>
                  <p style={{ fontFamily: RALEWAY, fontSize: 11, fontWeight: 600, color: ca, letterSpacing: '0.2em', textTransform: 'uppercase', marginBottom: 12 }}>{c.formule}</p>
                  <p style={{ fontFamily: RALEWAY, fontSize: 48, fontWeight: 100, color: t, lineHeight: 1, marginBottom: 4 }}>{c.prix}</p>
                  <p style={{ fontFamily: INTER, fontSize: 12, color: voile(t, '66'), marginBottom: 20, letterSpacing: '0.05em' }}>{c.duree}</p>
                  <div style={{ width: 40, height: 1, background: voile(ca, '60'), marginBottom: 20 }} />
                  <p style={{ fontFamily: INTER, fontSize: 13, color: voile(t, '99'), lineHeight: 1.7, marginBottom: 24 }}>{c.description}</p>
                  <ul style={{ listStyle: 'none', flex: 1 }}>
                    {c.inclus.map((x, j) => (
                      <li key={j} style={{ fontFamily: INTER, fontSize: 12, color: voile(t, '80'), marginBottom: 8, paddingLeft: 16, position: 'relative' }}>
                        <span aria-hidden="true" style={{ position: 'absolute', left: 0, color: ca }}>✓</span>{x}
                      </li>
                    ))}
                  </ul>
                  <button type="button" className="vpi-btn" onClick={() => reserver(c.formule)} style={{ marginTop: 28, width: '100%' }}>{config.reserverTexte}</button>
                </div>
              ))}
            </div>
          </>
        )}
        {prestations.length > 0 && (
          <>
            <h2 style={{ ...titre, marginBottom: 32 }}>{config.prestationsTitre}</h2>
            {prestations.map((p, i) => (
              <div key={i} style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'repeat(3, minmax(0, 1fr))', gap: mobile ? 8 : 20, padding: '24px 0', borderBottom: `1px solid ${voile(t, '14')}`, alignItems: 'center' }}>
                <p style={{ fontFamily: RALEWAY, fontSize: 16, fontWeight: 300, color: t, letterSpacing: '0.05em' }}>{p.type}</p>
                <p style={{ fontFamily: INTER, fontSize: 13, color: voile(t, '80'), lineHeight: 1.6 }}>{p.description}</p>
                <p style={{ fontFamily: RALEWAY, fontSize: 20, fontWeight: 200, color: ca, textAlign: mobile ? 'left' : 'right' }}>{p.prix}</p>
              </div>
            ))}
          </>
        )}
      </div>
    </section>
  );
}

// ─── GALERIE ──────────────────────────────────────────────────────────────────

function SectionGalerie({ config, mobile }: Ctx) {
  const rv = useReveal();
  const photos = config.photosGalerie.filter(Boolean);
  if (!photos.length) return null;
  const image = (url: string, cle: number, style: React.CSSProperties) => <div key={cle} className="vpi-galerie" style={style}><img src={url} alt="" /></div>;
  // Disposition d'origine : 1 grande + 4 petites, puis rangées de 3
  const mosaique = !mobile && photos.length >= 5;
  return (
    <section style={{ ...marge(mobile), background: config.couleurFond }}>
      <Label texte={config.galerieSurtitre} mobile={mobile} />
      <div ref={rv.ref} className={`vpi-rv${rv.vis ? ' vis' : ''}`} style={{ maxWidth: 1280, margin: '0 auto' }}>
        {mosaique && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gridTemplateRows: 'repeat(2, 254px)', gap: 3, marginBottom: 3 }}>
            {image(photos[0], 0, { gridColumn: '1', gridRow: '1 / 3' })}
            {photos.slice(1, 5).map((url, i) => image(url, i + 1, {}))}
          </div>
        )}
        <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'repeat(3, minmax(0, 1fr))', gap: 3 }}>
          {/* Sur téléphone : une colonne, hauteurs d'origine */}
          {photos.slice(mosaique ? 5 : 0).map((url, i) => image(url, i, { height: !mobile ? 300 : i === 0 ? 520 : i < 5 ? 254 : 300 }))}
        </div>
      </div>
    </section>
  );
}

// ─── CONTACT → messagerie du gestionnaire ─────────────────────────────────────

function SectionContact({ config, mobile, petit, largeur, vendeurId, choix }: Ctx & { vendeurId: number; choix: string }) {
  const ca = config.couleurAccent;
  const t = config.couleurTexte;
  const formulaire = useRef<HTMLDivElement>(null);
  const options = [...config.prix.cours.map(c => c.formule), ...config.prix.prestations.map(p => p.type)].filter(Boolean);
  const champs: ChampFormulaire[] = [
    { id: 'nom', type: 'text', label: config.champNom, placeholder: `${config.champNom} *`, requis: true, largeurPleine: true },
    { id: 'telephone', type: 'tel', label: config.champTelephone, placeholder: config.champTelephone, largeurPleine: true },
    { id: 'email', type: 'email', label: config.champEmail, placeholder: `${config.champEmail} *`, requis: true, largeurPleine: true },
    ...(choix ? [{ id: 'interet', type: 'select' as const, label: config.choixLabel, options, defaut: choix, largeurPleine: true }] : []),
    { id: 'message', type: 'textarea', label: config.champMessage, placeholder: `${config.champMessage} *`, requis: true, largeurPleine: true },
  ];
  const coordonnees = [
    { titre: config.telTitre, valeur: config.telephone, href: telephoneLien(config.telephone) },
    { titre: config.courrielTitre, valeur: config.email, href: `mailto:${config.email}` },
  ].filter(x => x.valeur);
  return (
    <section style={{ ...marge(mobile), background: config.couleurFond }}>
      <Label texte={config.contactSurtitre} mobile={mobile} />
      <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'repeat(2, minmax(0, 1fr))', gap: mobile ? 48 : 'clamp(40px, 8vw, 120px)', alignItems: 'flex-start', maxWidth: 1200, margin: '0 auto' }}>
        <div style={{ minWidth: 0 }}>
          <h2 style={{ fontFamily: RALEWAY, fontSize: mobile ? 24 : Math.max(24, Math.min(44, largeur * 0.03)), fontWeight: 100, color: t, letterSpacing: '0.05em', textTransform: 'uppercase', lineHeight: 1.2, marginBottom: 40 }}>{config.descriptionCTA}</h2>
          <button type="button" className="vpi-btn" onClick={() => { formulaire.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }); formulaire.current?.querySelector<HTMLElement>('input:not([name="website"])')?.focus({ preventScroll: true }); }}>{config.boutonContactTexte}</button>
          <div style={{ marginTop: mobile ? 40 : 60 }}>
            {coordonnees.map((x, i) => (
              <div key={i} style={{ marginBottom: 20 }}>
                <p style={{ fontFamily: RALEWAY, fontSize: 11, fontWeight: 600, color: ca, letterSpacing: '0.2em', textTransform: 'uppercase', marginBottom: 6 }}>{x.titre}</p>
                <a href={x.href} style={{ fontFamily: RALEWAY, fontSize: mobile ? 18 : 20, fontWeight: 200, color: ca, textDecoration: 'none', overflowWrap: 'anywhere' }}>{x.valeur}</a>
              </div>
            ))}
          </div>
        </div>
        <div ref={formulaire} className="vpi-formulaire" style={{ minWidth: 0 }}>
          <AddonContactVitrine
            key={choix}
            isMobile={petit}
            theme={{ primary: ca, primaryText: t, bg: config.couleurFond, secondary: config.couleurFond, text: t, textDim: voile(t, '80'), border: voile(t, '33'), fontTitre: RALEWAY, fontTexte: RALEWAY }}
            data={{
              titre: '',
              champs,
              boutonTexte: config.formulaireBouton,
              messageSuccesTitre: config.succesTitre,
              messageSuccesTexte: config.succesTexte,
              messageSuccesEmoji: '✅',
              endpoint: '/api/vitrines-contact',
              vendeurId,
              templateId: 'cours-piano',
              composerMessage: f => ({ sujet: (f.interet || 'Message du site').slice(0, 200), message: [f.interet && `Intérêt : ${f.interet}.`, f.message].filter(Boolean).join('\n') }),
            }}
          />
        </div>
      </div>
    </section>
  );
}

// ─── RÉSEAUX SOCIAUX ──────────────────────────────────────────────────────────
// vide = masqué, « # » = icône sans lien

function Reseaux({ config, taille, opacite, gap }: { config: ConfigPiano; taille: number; opacite: number; gap: number }) {
  const liste = ([['facebook', '📘', 'Facebook'], ['instagram', '📸', 'Instagram']] as const)
    .map(([cle, icone, nom]) => ({ cle, icone, nom, valeur: (config.reseaux?.[cle] || '').trim() }))
    .filter(x => x.valeur === '#' || lienWeb(x.valeur));
  const style: React.CSSProperties = { fontSize: taille, textDecoration: 'none', opacity: opacite };
  return (
    <div style={{ display: 'flex', gap }}>
      {liste.map(x => (x.valeur === '#'
        ? <span key={x.cle} title={x.nom} style={style}>{x.icone}</span>
        : <a key={x.cle} href={lienWeb(x.valeur)} target="_blank" rel="noopener noreferrer" aria-label={x.nom} style={style}>{x.icone}</a>))}
    </div>
  );
}

// ─── COMPOSANT PRINCIPAL ──────────────────────────────────────────────────────

export interface TemplatePianoProps extends PropsReservationVitrine {
  config?: any;
  vendeurId?: number | string;
  pubActive?: boolean;
  isPreview?: boolean;
}

export default function TemplatePiano({ config: configProp, vendeurId, pubActive, isPreview, siteId, reservationActive, abonnementActif }: TemplatePianoProps) {
  const config = completerPiano(configProp);
  const vid = Number(vendeurId || 0);
  const ca = config.couleurAccent;
  const t = config.couleurTexte;
  const [page, setPage] = useState<Page>('accueil');
  const [menu, setMenu] = useState(false);
  const [choix, setChoix] = useState('');
  const { racine, largeur } = useLargeur();
  const mobile = largeur < 768;
  const petit = largeur < 600;
  const cacherBadge = useCacherBadge(vid);

  const avecResa = !!reservationActive && !!siteId;
  const avecAbo = !!abonnementActif && !!siteId;
  const active = (id: string) => config.sections.some(s => s.id === id && s.actif);

  const defilerVers = (id: string) => setTimeout(() => racine.current?.querySelector(`#${id}`)?.scrollIntoView({ behavior: 'smooth' }), 80);
  const aller = (cible: Page, interet = '') => {
    setMenu(false); setChoix(interet); setPage(cible);
    if (isPreview) racine.current?.scrollIntoView({ block: 'start' });
    else window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const versAccueil = (id: string) => { setMenu(false); setPage('accueil'); defilerVers(id); };
  // « Réserver » : la réservation si l'add-on est actif, sinon le formulaire
  const reserver = (formule: string) => (avecResa ? versAccueil('vpi-reserver') : aller('contact-page', formule));
  const voirTarifs = () => {
    if (!racine.current?.querySelector('#vpi-tarifs')) setPage('lecons-page');
    defilerVers('vpi-tarifs');
  };

  const liens: { cle: string; nom: string; clic: () => void }[] = [
    { cle: 'accueil', nom: config.navAccueil, clic: () => aller('accueil') },
    { cle: 'lecons-page', nom: config.navLecons, clic: () => aller('lecons-page') },
    ...(config.photosGalerie.some(Boolean) || config.photosGalerieHero.some(Boolean) ? [{ cle: 'galerie-page', nom: config.navGalerie, clic: () => aller('galerie-page') }] : []),
    { cle: 'contact-page', nom: config.navContact, clic: () => aller('contact-page') },
    ...(avecResa ? [{ cle: 'resa', nom: config.navReserver, clic: () => versAccueil('vpi-reserver') }] : []),
    ...(avecAbo ? [{ cle: 'abo', nom: config.navAbonnements, clic: () => versAccueil('vpi-abonnements') }] : []),
  ];

  const ctx: Ctx = { config, mobile, petit, largeur };
  const themeAddon = { primary: ca, bg: config.couleurFond, cardBg: config.couleurFond, border: voile(t, '33'), text: t, textDim: voile(t, '99'), fontTitre: RALEWAY, fontTexte: INTER };

  const lecons = <SectionLecons {...ctx} voirTarifs={voirTarifs} />;
  const tarifs = <SectionTarifs {...ctx} reserver={reserver} />;
  const sections: Record<string, React.ReactNode> = {
    hero: <SectionHero {...ctx} isPreview={isPreview} />,
    bio: <SectionBio {...ctx} voirCours={() => aller('lecons-page')} />,
    grille: <SectionGrille {...ctx} />,
    recompenses: <SectionRecompenses {...ctx} />,
    lecons,
    tarifs,
    galerie: <SectionGalerie {...ctx} />,
    contact: <SectionContact {...ctx} vendeurId={vid} choix="" />,
  };
  const ordre = [...config.sections].filter(s => s.actif).sort((a, b) => a.ordre - b.ordre);

  const reservation = avecResa && (
    <div style={{ background: config.couleurFond }}>
      <AddonsReservationVitrine siteId={siteId} reservationActive theme={themeAddon} idReservation="vpi-reserver" idAbonnement="vpi-abonnements"
        choix={config.prix.cours.length ? { label: 'Formule souhaitée', options: config.prix.cours.map(c => c.formule).filter(Boolean) } : undefined} />
    </div>
  );
  const abonnement = avecAbo && (
    <div style={{ background: config.couleurFond }}>
      <AddonsReservationVitrine siteId={siteId} abonnementActif theme={themeAddon} idReservation="vpi-reserver" idAbonnement="vpi-abonnements" />
    </div>
  );

  const logo = (taille: number, couleur: string) => (
    <button type="button" aria-label="Accueil" onClick={() => aller('accueil')} style={{ background: 'none', border: 'none', cursor: 'pointer', fontFamily: RALEWAY, fontSize: taille, fontWeight: 100, color: couleur, letterSpacing: '0.05em' }}>{config.initiales}</button>
  );
  const barre: React.CSSProperties = { display: 'block', width: 24, height: 1.5, background: config.couleurTexteNav, transition: 'transform .3s, opacity .3s' };

  return (
    <div ref={racine} className="vpi" style={{ position: 'relative', background: config.couleurFond, color: t, fontFamily: INTER, overflowX: 'clip', overflowWrap: 'break-word', minHeight: isPreview ? 700 : '100vh' }}>
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Raleway:wght@100;200;300;400;600&family=Inter:wght@300;400;500;600&display=swap" />
      <style>{getStyle(config)}</style>

      <nav style={{ position: isPreview ? 'absolute' : 'fixed', top: 0, left: 0, right: 0, zIndex: 1000, padding: mobile ? '18px 20px' : '24px 40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, background: voile(config.couleurNav, 'e0') }}>
        {logo(28, config.couleurTexteNav)}
        <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          <Reseaux config={config} taille={18} opacite={0.8} gap={24} />
          <button type="button" aria-label={menu ? 'Fermer le menu' : 'Ouvrir le menu'} aria-expanded={menu} onClick={() => setMenu(!menu)} style={{ background: 'none', border: 'none', cursor: 'pointer', width: 40, height: 40, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 5 }}>
            <span style={{ ...barre, transform: menu ? 'translateY(6.5px) rotate(45deg)' : 'none' }} />
            <span style={{ ...barre, opacity: menu ? 0 : 1 }} />
            <span style={{ ...barre, transform: menu ? 'translateY(-6.5px) rotate(-45deg)' : 'none' }} />
          </button>
        </div>
      </nav>

      {menu && (
        <div role="dialog" aria-label="Menu" className="vpi-menu" style={{ position: isPreview ? 'absolute' : 'fixed', top: 0, left: 0, right: 0, bottom: isPreview ? undefined : 0, height: isPreview ? 700 : undefined, zIndex: 999, background: voile(config.couleurFond, 'f7'), display: 'flex', flexDirection: 'column', overflowY: 'auto', padding: mobile ? '96px 20px 40px' : '110px 60px 60px' }}>
          <div style={{ marginTop: 'auto', marginBottom: 'auto' }}>
            {liens.map(l => <button key={l.cle} type="button" className="vpi-menu-lien" onClick={l.clic} style={{ fontSize: Math.max(32, Math.min(72, largeur * 0.06)), color: page === l.cle ? ca : t }}>{l.nom}</button>)}
          </div>
          <div aria-hidden="true" style={{ alignSelf: 'flex-end', fontFamily: RALEWAY, fontSize: 36, fontWeight: 100, color: t, opacity: 0.3 }}>{config.initiales}</div>
        </div>
      )}

      {page === 'accueil' && (
        <>
          {!active('hero') && <div style={{ height: 80 }} />}
          {ordre.map(s => (
            <React.Fragment key={s.id}>
              {s.id === 'contact' && reservation}
              {sections[s.id]}
              {s.id === 'tarifs' && abonnement}
            </React.Fragment>
          ))}
          {!active('contact') && reservation}
          {!active('tarifs') && abonnement}
        </>
      )}
      {page === 'lecons-page' && (<>{lecons}{tarifs}</>)}
      {page === 'galerie-page' && (<><div style={{ height: 80 }} />{sections.grille}{sections.galerie}</>)}
      {page === 'contact-page' && <SectionContact {...ctx} vendeurId={vid} choix={choix} />}

      {pubActive && !!vid && (
        <AddonPubSponsor theme={themeAddon}
          data={{ siteId: vid, gestionnaireId: vid, pubActive, categorieSite: 'general', titreLabel: 'Nos partenaires' }} />
      )}

      <footer style={{ background: config.couleurFond, borderTop: `1px solid ${voile(t, '0f')}`, padding: mobile ? '32px 20px' : '32px 60px' }}>
        {!!vid && (
          <div style={{ marginBottom: 24 }}>
            <BoutiqueInfolettre gestionnaireId={vid} couleur={ca}
              theme={{ titre: t, doux: voile(t, '99'), bord: 'transparent', champFond: config.couleurFond, champBord: voile(t, '55'), champTexte: t, boutonTexte: config.couleurFond }} />
          </div>
        )}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
          {logo(24, t)}
          <p style={{ fontFamily: RALEWAY, fontSize: 11, fontWeight: 300, color: voile(t, '66'), letterSpacing: '0.1em' }}>© {new Date().getFullYear()} {config.nomArtiste.toUpperCase()} — {config.piedDroits}</p>
          <Reseaux config={config} taille={16} opacite={0.5} gap={20} />
        </div>
        {!cacherBadge && <p style={{ fontFamily: RALEWAY, fontSize: 11, color: voile(t, '55'), textAlign: 'center', marginTop: 20 }}>Propulsé par e-Vend Studio</p>}
      </footer>
    </div>
  );
}