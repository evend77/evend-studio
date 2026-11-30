// src/templates/TemplateVitrineProTech.tsx
// e-Vend Studio — Template PREMIUM 25$ — Vitrine Pro Tech / SaaS / Agence
// Inspiré design Wix Velocity — 100% original
// Contenu enregistré dans config.proTech du site (les anciens réglages « à plat » sont encore lus).
// Add-ons branchés ici : Contact, Infolettre, Pub sponsor, Réservation, Abonnement, « Cacher Propulsé par ».

import { useState, useEffect, useRef } from 'react';
import AddonContactVitrine from '../addons/contact/AddonContactVitrine';
import AddonPubSponsor from '../addons/pub-sponsor/AddonPubSponsor';
import AddonsReservationVitrine, { PropsReservationVitrine } from '../addons/vitrine/AddonsReservationVitrine';
import BoutiqueInfolettre from '../components/BoutiqueInfolettre';
import { completer, lienReseau, texteSur, useCacherBadge, useLargeur, voile } from './communVitrine';

// ─── TYPES ────────────────────────────────────────────────────────────────────

export interface Solution {
  id:          string;
  nom:         string;
  description: string;
  icone:       string;
}

export interface Feature { texte: string; }
export interface Partenaire { nom: string; logoUrl: string; }
export interface TemoignageTech { citation: string; nom: string; role: string; photo: string; }

export interface PlanTarif {
  prix:            string;
  nom:             string;
  fonctionnalites: string[];
  cta:             string;
  vedette:         boolean;
}

export interface MediaHero {
  type:    'photo' | 'video';
  url:     string;
  poster?: string;
}

export interface ConfigVitrineProTech {
  nomEntreprise:      string;
  logoUrl:            string;
  couleurPrincipale:  string;
  couleurSecondaire:  string;
  couleurTexte:       string;
  police:             'moderne' | 'bold' | 'elegant';

  heroMedia:          MediaHero;
  heroTitre1:         string;
  heroTitre2:         string;
  heroCouverture:     string;
  heroDescription:    string;
  heroBouton1:        string;
  heroBouton2:        string;

  tickerTexte:        string;
  tickerIcone:        string;
  tickerVitesse:      number;
  tickerTaille:       number;
  tickerActif:        boolean;

  phraseImpact1:      string;
  phraseImpact2:      string;
  phraseImpact3:      string;

  presseTitre:        string;
  presseLogos:        string[];
  presseActif:        boolean;

  stats:              { valeur: string; label: string }[];

  visionTitre1:       string;
  visionTitre2:       string;
  visionTexte:        string;
  visionPhoto:        string;

  ticker2Texte:       string;
  ticker2Actif:       boolean;

  solutionsTitre:     string;
  solutionsBouton:    string;
  solutions:          Solution[];

  featuresTitre1:     string;
  featuresTitre2:     string;
  featuresTexte:      string;
  featuresPhoto:      string;
  features:           Feature[];

  partenairesTitre1:  string;
  partenairesTitre2:  string;
  partenairesTexte:   string;
  partenairesBouton:  string;
  partenaires:        Partenaire[];

  temoignages:        TemoignageTech[];

  tarifsTitre1:       string;
  tarifsTitre2:       string;
  plans:              PlanTarif[];

  ctaFinalTitre:      string;
  ctaFinalSousTitre:  string;

  contactTitre:       string;
  contactTexte:       string;
  email:              string;
  telephone:          string;
  instagram:          string;
  linkedin:           string;
}

// ─── CONFIG DÉFAUT ────────────────────────────────────────────────────────────

const pex = (id: number, w: number) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}`;

export const CONFIG_VITRINE_PRO_TECH_DEFAUT: ConfigVitrineProTech = {
  nomEntreprise:     'Nexus IA',
  logoUrl:           '',
  couleurPrincipale: '#c026d3',
  couleurSecondaire: '#0a0a0f',
  couleurTexte:      '#ffffff',
  police:            'moderne',

  heroMedia:         { type: 'photo', url: pex(3861969, 1600), poster: '' },
  heroTitre1:        'Amplifier',
  heroTitre2:        'Nexus IA',
  heroCouverture:    pex(3861969, 1600),
  heroDescription:   "Solutions d'automatisation IA pour les entreprises à croissance rapide.",
  heroBouton1:       'Commencer',
  heroBouton2:       'Réserver un appel',

  tickerTexte:       'Innover avec Précision',
  tickerIcone:       '✦',
  tickerVitesse:     30,
  tickerTaille:      64,
  tickerActif:       true,

  phraseImpact1:     "Nexus IA exploite l'IA pour ",
  phraseImpact2:     "améliorer la performance et l'efficacité",
  phraseImpact3:     ' de vos opérations — réduisant les coûts et maximisant vos résultats.',

  presseTitre:       'VU DANS',
  presseLogos:       ['FUTURE FORTUNE', 'Business+', 'AINOW'],
  presseActif:       true,

  stats: [
    { valeur: '+10M$', label: 'Économies annuelles livrées aux clients' },
    { valeur: '50%',   label: "Augmentation de l'efficacité opérationnelle" },
    { valeur: '40+',   label: 'Solutions IA sur mesure déployées' },
    { valeur: '95%',   label: 'Taux de rétention des partenaires' },
  ],

  visionTitre1: 'VISION',
  visionTitre2: 'Efficacité\nde bout en bout',
  visionTexte:  "Nexus IA se spécialise en technologies augmentées par l'IA pour optimiser vos processus d'affaires. Nos solutions innovantes automatisent les tâches répétitives, libérant votre équipe pour se concentrer sur l'essentiel.",
  visionPhoto:  pex(3184338, 800),

  ticker2Texte: 'Bâtir des partenariats solides',
  ticker2Actif: true,

  solutionsTitre:  'Nos solutions',
  solutionsBouton: 'Commencer →',
  solutions: [
    { id: 's1', nom: 'Optimus', description: "Optimisez vos processus avec l'IA. Optimus analyse et affine vos opérations pour une efficacité maximale.", icone: '⬡' },
    { id: 's2', nom: 'Flux',    description: 'Automatisez toutes vos opérations internes avec Flux — libérez votre équipe des tâches répétitives.', icone: '✦' },
    { id: 's3', nom: 'Synergy', description: 'Surveillance en temps réel et intégration transparente. Des insights actionnables pour de meilleures décisions.', icone: '◉' },
  ],

  featuresTitre1: 'FONCTIONNALITÉS',
  featuresTitre2: 'Propulsez vos\nopérations',
  featuresTexte:  "Nos fonctionnalités avancées sont conçues pour améliorer l'efficacité, la sécurité et l'expérience utilisateur.",
  featuresPhoto:  pex(3184291, 800),
  features: [
    { texte: "Augmentez les performances et réduisez les coûts grâce à l'automatisation avancée." },
    { texte: 'Fonctionnalités personnalisables conçues pour répondre aux besoins uniques de votre industrie.' },
    { texte: 'Supervision continue et alertes instantanées pour une performance opérationnelle optimale.' },
  ],

  partenairesTitre1: 'PARTENAIRES',
  partenairesTitre2: 'Trusted by\nInnovators',
  partenairesTexte:  'Nous sommes fiers de bâtir des relations collaboratives solides avec des leaders industriels dans divers secteurs.',
  partenairesBouton: 'Devenir partenaire',
  partenaires: ['BuildingBlocks', '3Portals', 'Leapyear', 'Luminous', 'Interlock', 'Luminary'].map(nom => ({ nom, logoUrl: '' })),

  temoignages: [
    { citation: "L'expertise et le soutien de Nexus ont été exceptionnels, nous aidant à atteindre nos objectifs avec une fiabilité accrue.", nom: 'Lisa Arden', role: 'PDG, Luminous', photo: pex(3756679, 400) },
    { citation: "Nexus IA a transformé notre façon de travailler. Nos coûts ont diminué de 40% en seulement 3 mois d'utilisation.", nom: 'Marc Beaulieu', role: 'CTO, Interlock', photo: pex(2379005, 400) },
    { citation: "Des solutions sur mesure qui s'adaptent parfaitement à notre industrie. Support client impeccable.", nom: 'Priya Sharma', role: 'VP Opérations, 3Portals', photo: pex(3775087, 400) },
  ],

  tarifsTitre1: 'Choisissez le plan',
  tarifsTitre2: 'idéal pour votre entreprise',
  plans: [
    { prix: '79$/mois',   nom: 'Professionnel', fonctionnalites: ['Toutes les fonctions de base', 'Personnalisation IA avancée', 'Support prioritaire', 'Analyses hebdomadaires'], cta: 'Commencer', vedette: false },
    { prix: '149$/mois',  nom: 'Entreprise',    fonctionnalites: ['Toutes les fonctions Pro', 'Intégration IA avancée', 'Gestionnaire de compte dédié', 'Surveillance des données en temps réel'], cta: 'Commencer', vedette: true },
    { prix: 'Sur mesure', nom: 'Ultime',        fonctionnalites: ['Toutes les fonctions Entreprise', 'Solutions IA entièrement sur mesure', 'Support premium 24/7', 'Optimisation complète'], cta: 'Nous contacter', vedette: false },
  ],

  ctaFinalTitre:     "Optimisé par l'ingénierie IA.",
  ctaFinalSousTitre: "Amplifiez votre Nexus™ aujourd'hui.",

  contactTitre: 'Parlons de votre projet',
  contactTexte: 'Écrivez-nous, nous vous répondons rapidement.',
  email:        'contact@nexusia.ca',
  telephone:    '',
  instagram:    'nexusia',
  linkedin:     'nexusia',
};

// ─── LECTURE DE LA CONFIG ─────────────────────────────────────────────────────

const texte = (v: any) => (typeof v === 'string' ? v : '');
const objets = (l: any[]) => l.filter(x => x && typeof x === 'object');

export function completerProTech(c: any): ConfigVitrineProTech {
  const r = completer(CONFIG_VITRINE_PRO_TECH_DEFAUT, c);
  return {
    ...r,
    presseLogos: r.presseLogos.map(texte),
    stats:       objets(r.stats).map(s => ({ valeur: texte(s.valeur), label: texte(s.label) })),
    solutions:   objets(r.solutions).map((s, i) => ({ id: texte(s.id) || `s${i}`, nom: texte(s.nom), description: texte(s.description), icone: texte(s.icone) })),
    features:    objets(r.features).map(f => ({ texte: texte(f.texte) })),
    partenaires: objets(r.partenaires).map(p => ({ nom: texte(p.nom), logoUrl: texte(p.logoUrl) })),
    temoignages: objets(r.temoignages).map(t => ({ citation: texte(t.citation), nom: texte(t.nom), role: texte(t.role), photo: texte(t.photo) })),
    plans:       objets(r.plans).map(p => ({ prix: texte(p.prix), nom: texte(p.nom), cta: texte(p.cta), vedette: !!p.vedette, fonctionnalites: Array.isArray(p.fonctionnalites) ? p.fonctionnalites.map(texte) : [] })),
  };
}

// config.proTech, sinon les anciens réglages enregistrés directement à la racine
export function lireConfigProTech(config: any) {
  if (config?.proTech) return config.proTech;
  return typeof config?.heroTitre1 === 'string' && typeof config?.tickerTexte === 'string' && Array.isArray(config?.solutions) ? config : undefined;
}

// ─── HELPERS ──────────────────────────────────────────────────────────────────

function getPolice(p: string) {
  if (p === 'bold')    return "'Oswald', 'Impact', sans-serif";
  if (p === 'elegant') return "'Playfair Display', Georgia, serif";
  return "'Inter', system-ui, sans-serif";
}

// Mélange opaque de deux couleurs (cartes et fenêtres des add-ons)
function melange(a: string, b: string, part: number) {
  if (!/^#[0-9a-f]{6}$/i.test(a) || !/^#[0-9a-f]{6}$/i.test(b)) return a;
  const v = (c: string, i: number) => parseInt(c.slice(1 + i * 2, 3 + i * 2), 16);
  return '#' + [0, 1, 2].map(i => Math.round(v(a, i) + (v(b, i) - v(a, i)) * part).toString(16).padStart(2, '0')).join('');
}

const lignes = (v: string) => v.replace(/\\n/g, '\n');
const fondImage = (u: string) => (u ? `url("${u.replace(/"/g, '%22')}")` : undefined);

// ─── TICKER DÉFILANT ──────────────────────────────────────────────────────────

function Ticker({ texte: t, icone, vitesse, taille, accent, couleur, bord }:
  { texte: string; icone: string; vitesse: number; taille: number; accent: string; couleur: string; bord: string }) {
  if (!t.trim()) return null;
  return (
    <div aria-label={t} style={{ overflow: 'hidden', padding: `${taille * 0.4}px 0`, borderTop: `1px solid ${bord}`, borderBottom: `1px solid ${bord}` }}>
      <div className="vpt-piste" aria-hidden="true" style={{ animationDuration: `${vitesse}s` }}>
        {[0, 1].map(moitie => (
          <span key={moitie} style={{ fontSize: taille, fontWeight: 800, color: couleur, whiteSpace: 'nowrap' }}>
            {Array.from({ length: 8 }, (_, i) => (
              <span key={i}>{t} <span style={{ color: accent }}>{icone}</span> </span>
            ))}
          </span>
        ))}
      </div>
    </div>
  );
}

// ─── COMPOSANT PRINCIPAL ──────────────────────────────────────────────────────

interface Props extends PropsReservationVitrine {
  config?: any;
  vendeurId?: number;
  pubActive?: boolean;
  isPreview?: boolean;
}

export default function TemplateVitrineProTech({ config: configProp, vendeurId, pubActive, isPreview, siteId, reservationActive, abonnementActif }: Props) {
  const config = completerProTech(configProp);
  const cp = config.couleurPrincipale;
  const cs = config.couleurSecondaire;
  const ct = config.couleurTexte;
  const surCp = texteSur(cp);
  const doux = voile(ct, 'a6');
  const pale = voile(ct, '66');
  const bord = voile(ct, '14');
  const bordFort = voile(ct, '4d');
  const police = getPolice(config.police);

  const [menuOuvert, setMenuOuvert] = useState(false);
  const [temoin, setTemoin] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);
  // Largeur du conteneur : l'aperçu « téléphone » de l'éditeur se comporte comme un vrai téléphone
  const { racine, largeur } = useLargeur();
  const isMobile = largeur < 768;
  const menuReduit = largeur < (reservationActive || abonnementActif ? 1180 : 960);
  const cacherBadge = useCacherBadge(vendeurId);

  const nbTemoins = config.temoignages.length;
  const iTemoin = nbTemoins ? temoin % nbTemoins : 0;
  const t = config.temoignages[iTemoin];

  useEffect(() => {
    if (nbTemoins < 2) return;
    const minuterie = setTimeout(() => setTemoin(p => (p + 1) % nbTemoins), 6000);
    return () => clearTimeout(minuterie);
  }, [nbTemoins, temoin]);

  useEffect(() => {
    const v = videoRef.current;
    if (v) { v.muted = true; v.play().catch(() => {}); }
  }, [config.heroMedia.type, config.heroMedia.url]);

  const aller = (id: string) => { racine.current?.querySelector(`#${id}`)?.scrollIntoView({ behavior: 'smooth' }); setMenuOuvert(false); };
  const avecPlans = config.plans.length > 0;
  const avecSolutions = config.solutions.length > 0;
  const allerCommencer = () => aller(avecPlans ? 'vpt-plans' : 'vpt-contact');
  const allerRdv = () => aller(reservationActive ? 'vpt-reserver' : 'vpt-contact');

  const liens = [
    { id: 'vpt-apropos', nom: 'À propos', actif: true },
    { id: 'vpt-solutions', nom: 'Solutions', actif: avecSolutions },
    { id: 'vpt-fonctions', nom: 'Fonctionnalités', actif: config.features.length > 0 },
    { id: 'vpt-plans', nom: 'Plans', actif: avecPlans },
    { id: 'vpt-reserver', nom: 'Réserver', actif: !!reservationActive },
    { id: 'vpt-abonnements', nom: 'Abonnements', actif: !!abonnementActif },
    { id: 'vpt-contact', nom: 'Contact', actif: true },
  ].filter(l => l.actif);

  const section = { padding: isMobile ? '64px 20px' : '96px 64px', borderTop: `1px solid ${bord}` } as const;
  const surtitre = { fontSize: 12, fontWeight: 800, letterSpacing: '0.2em', color: pale, textTransform: 'uppercase', marginBottom: 14 } as const;
  const bouton = { borderRadius: 40, padding: '13px 28px', fontWeight: 700, fontSize: 14, cursor: 'pointer', fontFamily: police } as const;
  const boutonPlein = { ...bouton, background: cp, color: surCp, border: 'none' } as const;
  const boutonContour = { ...bouton, background: 'transparent', color: ct, border: `1.5px solid ${bordFort}` } as const;
  const taille = (min: number, part: number, max: number) => Math.round(Math.max(min, Math.min(max, largeur * part)));
  const titre = { fontSize: taille(28, 0.045, 56), fontWeight: 800, color: cp, lineHeight: 1.12, whiteSpace: 'pre-line' } as const;
  const deuxColonnes = { maxWidth: 1200, margin: '0 auto', display: 'grid', gridTemplateColumns: isMobile ? 'minmax(0, 1fr)' : 'minmax(0, 1fr) minmax(0, 1fr)', gap: isMobile ? 36 : 64, alignItems: 'center' } as const;
  const photo = { width: '100%', aspectRatio: '4/3', objectFit: 'cover', borderRadius: 24, background: melange(cs, ct, 0.08) } as const;
  const carte = melange(cs, ct, 0.05);
  const themeAddon = { primary: cp, bg: cs, cardBg: carte, border: melange(cs, ct, 0.16), text: ct, textDim: melange(cs, ct, 0.65), fontTitre: police, fontTexte: police };
  const tailleTicker = (px: number) => Math.round(Math.min(px, Math.max(28, largeur * 0.11)));

  const logo = (couleur: string, grand?: boolean) => config.logoUrl
    ? <img src={config.logoUrl} alt={config.nomEntreprise} style={{ height: 36, maxWidth: 200, objectFit: 'contain' }} />
    : <span style={{ fontWeight: 900, fontSize: grand ? 28 : isMobile ? 17 : 20, color: couleur, letterSpacing: '-0.02em', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{config.nomEntreprise}</span>;

  return (
    <div ref={racine} className="vpt" style={{ fontFamily: police, background: cs, color: ct, overflowX: isPreview ? 'clip' : 'hidden', minHeight: isPreview ? undefined : '100vh', overflowWrap: 'break-word' }}>
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=Playfair+Display:ital,wght@0,400;0,700;1,400&family=Oswald:wght@400;600;700&display=swap" />
      {/* :where() = priorité nulle, pour ne pas écraser le style des add-ons */}
      <style>{`
        :where(.vpt) *, :where(.vpt) { box-sizing: border-box; margin: 0; padding: 0; }
        :where(.vpt) img { display: block; max-width: 100%; }
        .vpt [id^="vpt-"] { scroll-margin-top: 64px; }
        .vpt-lien { background: none; border: none; cursor: pointer; font-family: inherit; font-size: 14px; font-weight: 500; color: ${doux}; white-space: nowrap; transition: color .2s; }
        .vpt-lien:hover { color: ${cp}; }
        .vpt-carte { transition: transform .25s ease, border-color .25s ease; }
        .vpt-carte:hover { transform: translateY(-4px); border-color: ${voile(cp, '80')} !important; }
        @keyframes vpt-defile { from { transform: translateX(0); } to { transform: translateX(-50%); } }
        .vpt-piste { display: flex; width: max-content; animation: vpt-defile 30s linear infinite; }
        .vpt-piste:hover { animation-play-state: paused; }
        @keyframes vpt-monte { from { opacity: 0; transform: translateY(24px); } to { opacity: 1; transform: translateY(0); } }
        .vpt-monte { animation: vpt-monte 1s ease both; }
        @media (prefers-reduced-motion: reduce) { .vpt-piste, .vpt-monte { animation: none !important; } }
      `}</style>

      {/* ── NAVBAR ── */}
      <nav style={{ position: isPreview ? 'sticky' : 'fixed', top: 0, left: 0, width: '100%', zIndex: 100, background: voile(cs, 'f2'), backdropFilter: 'blur(12px)', borderBottom: `1px solid ${bord}` }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', padding: isMobile ? '0 14px' : '0 28px', height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', minWidth: 0 }}>{logo(ct)}</div>
          {!menuReduit && (
            <div style={{ display: 'flex', gap: 28 }}>
              {liens.map(l => <button key={l.id} type="button" className="vpt-lien" onClick={() => aller(l.id)}>{l.nom}</button>)}
            </div>
          )}
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexShrink: 0 }}>
            {largeur >= 480 && config.heroBouton1 && (
              <button type="button" onClick={allerCommencer} style={{ ...boutonPlein, padding: '9px 22px' }}>{config.heroBouton1}</button>
            )}
            {menuReduit && (
              <button type="button" aria-label={menuOuvert ? 'Fermer le menu' : 'Ouvrir le menu'} aria-expanded={menuOuvert} onClick={() => setMenuOuvert(o => !o)}
                style={{ background: 'none', border: 'none', color: ct, fontSize: 24, width: 44, height: 44, cursor: 'pointer' }}>{menuOuvert ? '✕' : '☰'}</button>
            )}
          </div>
        </div>
        {menuReduit && menuOuvert && (
          <div style={{ background: cs, borderTop: `1px solid ${bord}`, padding: '8px 24px 20px', maxHeight: 'calc(100vh - 64px)', overflowY: 'auto' }}>
            {liens.map(l => (
              <button key={l.id} type="button" className="vpt-lien" onClick={() => aller(l.id)}
                style={{ display: 'block', width: '100%', textAlign: 'left', padding: '13px 0', fontSize: 15, fontWeight: 600, borderBottom: `1px solid ${bord}` }}>{l.nom}</button>
            ))}
            {config.heroBouton2 && <button type="button" onClick={allerRdv} style={{ ...boutonPlein, width: '100%', marginTop: 14 }}>{config.heroBouton2}</button>}
          </div>
        )}
      </nav>

      {/* ── HERO ── */}
      <header style={{ position: 'relative', minHeight: isPreview ? 520 : '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: `${isPreview ? 40 : 104}px 0 40px`, overflow: 'hidden' }}>
        {config.heroMedia.type === 'video' && config.heroMedia.url ? (
          <>
            <video key={config.heroMedia.url} ref={videoRef} loop muted playsInline autoPlay poster={config.heroMedia.poster || config.heroCouverture || undefined}
              style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.55 }}>
              <source src={config.heroMedia.url} type="video/mp4" />
            </video>
            <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(ellipse at center, ${voile(cs, '99')} 0%, ${voile(cs, 'cc')} 60%, ${cs} 100%)` }} />
          </>
        ) : (
          <>
            <div style={{ position: 'absolute', inset: 0, backgroundImage: fondImage((config.heroMedia.type === 'photo' && config.heroMedia.url) || config.heroCouverture), backgroundSize: 'cover', backgroundPosition: 'center', opacity: 0.4 }} />
            <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(ellipse at 60% 40%, ${voile(cp, '22')} 0%, ${voile(cs, 'dd')} 50%, ${cs} 100%)` }} />
          </>
        )}
        <div style={{ position: 'relative', zIndex: 2, textAlign: 'center', padding: isMobile ? '0 20px' : '0 48px', maxWidth: 1100, minWidth: 0 }}>
          <h1 className="vpt-monte" style={{ fontSize: taille(44, 0.11, 160), fontWeight: 900, lineHeight: 0.95, letterSpacing: '-0.04em', marginBottom: 22, overflowWrap: 'anywhere' }}>
            <span style={{ display: 'block' }}>{config.heroTitre1}</span>
            <span style={{ display: 'block', opacity: 0.9 }}>{config.heroTitre2}</span>
          </h1>
          <p className="vpt-monte" style={{ fontSize: taille(14, 0.02, 18), color: doux, maxWidth: 520, margin: '0 auto 36px', lineHeight: 1.7, animationDelay: '.2s' }}>{config.heroDescription}</p>
          <div className="vpt-monte" style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap', animationDelay: '.4s' }}>
            {config.heroBouton1 && <button type="button" onClick={() => aller(avecSolutions ? 'vpt-solutions' : 'vpt-contact')} style={boutonPlein}>{config.heroBouton1}</button>}
            {config.heroBouton2 && <button type="button" onClick={allerRdv} style={boutonContour}>{config.heroBouton2}</button>}
          </div>
        </div>
      </header>

      {config.tickerActif && (
        <Ticker texte={config.tickerTexte} icone={config.tickerIcone} vitesse={config.tickerVitesse} taille={tailleTicker(config.tickerTaille)} accent={cp} couleur={ct} bord={bord} />
      )}

      {/* ── PHRASE IMPACT + PRESSE ── */}
      <section style={{ ...section, borderTop: 'none' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto', textAlign: 'center' }}>
          <p style={{ fontSize: taille(22, 0.032, 42), fontWeight: 700, lineHeight: 1.5 }}>
            <span style={{ color: cp }}>{config.phraseImpact1.trim()}</span>{' '}
            <span>{config.phraseImpact2.trim()}</span>{' '}
            <span style={{ color: cp }}>{config.phraseImpact3.trim()}</span>
          </p>
          {config.presseActif && config.presseLogos.some(l => l.trim()) && (
            <div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? 22 : 48, flexWrap: 'wrap', justifyContent: 'center', borderTop: `1px solid ${bord}`, marginTop: 56, paddingTop: 40 }}>
              {config.presseTitre && <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.15em', color: pale }}>{config.presseTitre}</span>}
              {config.presseLogos.filter(l => l.trim()).map((l, i) => (
                <span key={i} style={{ fontSize: taille(16, 0.022, 24), fontWeight: 800, color: voile(ct, 'bf') }}>{l}</span>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── STATS ── */}
      {config.stats.length > 0 && (
        <section style={{ ...section, padding: isMobile ? '48px 20px' : '72px 64px' }}>
          <div style={{ maxWidth: 1100, margin: '0 auto', display: 'grid', gridTemplateColumns: `repeat(auto-fit, minmax(${isMobile ? 130 : 220}px, 1fr))`, gap: 32 }}>
            {config.stats.map((s, i) => (
              <div key={i} style={{ textAlign: 'center', minWidth: 0 }}>
                <p style={{ fontSize: taille(36, 0.055, 72), fontWeight: 900, lineHeight: 1, letterSpacing: '-0.04em', marginBottom: 8 }}>{s.valeur}</p>
                <p style={{ fontSize: 13, color: cp, lineHeight: 1.5, maxWidth: 180, margin: '0 auto' }}>{s.label}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ── VISION ── */}
      <section id="vpt-apropos" style={section}>
        <div style={deuxColonnes}>
          <div style={{ minWidth: 0 }}>
            <p style={surtitre}>{config.visionTitre1}</p>
            <h2 style={{ ...titre, marginBottom: 24 }}>{lignes(config.visionTitre2)}</h2>
            <p style={{ fontSize: 15, color: doux, lineHeight: 1.8, marginBottom: 32, whiteSpace: 'pre-line' }}>{config.visionTexte}</p>
            {config.heroBouton2 && <button type="button" onClick={allerRdv} style={boutonContour}>{config.heroBouton2}</button>}
          </div>
          {config.visionPhoto && <img src={config.visionPhoto} alt="" loading="lazy" style={photo} />}
        </div>
      </section>

      {config.ticker2Actif && (
        <Ticker texte={config.ticker2Texte} icone={config.tickerIcone} vitesse={config.tickerVitesse * 1.3} taille={tailleTicker(config.tickerTaille * 0.9)} accent={cp} couleur={ct} bord={bord} />
      )}

      {/* ── SOLUTIONS ── */}
      {avecSolutions && (
        <section id="vpt-solutions" style={section}>
          <div style={{ maxWidth: 1200, margin: '0 auto' }}>
            <p style={surtitre}>SOLUTIONS</p>
            <h2 style={{ ...titre, marginBottom: isMobile ? 32 : 56 }}>{config.solutionsTitre}</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 280px), 1fr))', gap: 20 }}>
              {config.solutions.map((s, i) => (
                <div key={`${s.id}-${i}`} className="vpt-carte" style={{ background: carte, border: `1px solid ${bord}`, borderRadius: 16, padding: '28px 24px', display: 'flex', flexDirection: 'column', gap: 16, minWidth: 0 }}>
                  <div style={{ fontSize: 36, color: cp }}>{s.icone}</div>
                  <h3 style={{ fontSize: 22, fontWeight: 800 }}>{s.nom}</h3>
                  <p style={{ fontSize: 14, color: doux, lineHeight: 1.7, flex: 1 }}>{s.description}</p>
                  {config.solutionsBouton && <button type="button" onClick={() => aller('vpt-contact')} style={{ ...boutonContour, padding: '9px 22px', fontSize: 13, alignSelf: 'flex-start' }}>{config.solutionsBouton}</button>}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── FONCTIONNALITÉS ── */}
      {config.features.length > 0 && (
        <section id="vpt-fonctions" style={section}>
          <div style={deuxColonnes}>
            {config.featuresPhoto && <img src={config.featuresPhoto} alt="" loading="lazy" style={{ ...photo, order: isMobile ? 2 : 0 }} />}
            <div style={{ minWidth: 0 }}>
              <p style={surtitre}>{config.featuresTitre1}</p>
              <h2 style={{ ...titre, marginBottom: 20 }}>{lignes(config.featuresTitre2)}</h2>
              <p style={{ fontSize: 15, color: doux, lineHeight: 1.7, marginBottom: 28 }}>{config.featuresTexte}</p>
              {config.features.map((f, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 14, marginBottom: 14 }}>
                  <span style={{ width: 22, height: 22, borderRadius: '50%', background: cp, color: surCp, fontSize: 11, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>✓</span>
                  <p style={{ fontSize: 14, color: doux, lineHeight: 1.6, minWidth: 0 }}>{f.texte}</p>
                </div>
              ))}
              {config.heroBouton2 && <button type="button" onClick={allerRdv} style={{ ...boutonContour, marginTop: 18 }}>{config.heroBouton2}</button>}
            </div>
          </div>
        </section>
      )}

      {/* ── PARTENAIRES ── */}
      {config.partenaires.length > 0 && (
        <section style={{ background: '#f8f8f8', padding: isMobile ? '64px 20px' : '96px 64px' }}>
          <div style={{ maxWidth: 1200, margin: '0 auto', display: 'grid', gridTemplateColumns: isMobile ? 'minmax(0, 1fr)' : 'minmax(0, 320px) minmax(0, 1fr)', gap: isMobile ? 40 : 80, alignItems: 'start' }}>
            <div style={{ minWidth: 0 }}>
              <p style={{ ...surtitre, color: '#777' }}>{config.partenairesTitre1}</p>
              <h2 style={{ ...titre, fontSize: taille(28, 0.04, 48), marginBottom: 20 }}>{lignes(config.partenairesTitre2)}</h2>
              <p style={{ fontSize: 14, color: '#555', lineHeight: 1.7, marginBottom: 24 }}>{config.partenairesTexte}</p>
              {config.partenairesBouton && <button type="button" onClick={() => aller('vpt-contact')} style={{ ...boutonPlein, padding: '11px 24px' }}>{config.partenairesBouton}</button>}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: `repeat(auto-fill, minmax(${isMobile ? 130 : 160}px, 1fr))`, gap: 12 }}>
              {config.partenaires.map((p, i) => (
                <div key={i} style={{ background: '#eee', borderRadius: 14, padding: '24px 14px', display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 80, minWidth: 0 }}>
                  {p.logoUrl
                    ? <img src={p.logoUrl} alt={p.nom} loading="lazy" style={{ maxHeight: 40, objectFit: 'contain' }} />
                    : <span style={{ fontWeight: 800, fontSize: 14, color: '#333', textAlign: 'center', overflowWrap: 'anywhere' }}>{p.nom}</span>}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── TÉMOIGNAGES ── */}
      {t && (
        <section style={section}>
          <div style={{ maxWidth: 1100, margin: '0 auto' }}>
            <p style={{ ...surtitre, marginBottom: 36 }}>TÉMOIGNAGES</p>
            <div style={{ background: carte, border: `1px solid ${bord}`, borderRadius: 24, overflow: 'hidden', display: 'flex', minHeight: isMobile ? undefined : 400 }}>
              <div style={{ flex: 1, minWidth: 0, padding: isMobile ? '32px 22px' : 56, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 28 }}>
                <p style={{ fontSize: taille(20, 0.026, 34), fontWeight: 700, color: cp, lineHeight: 1.4 }}>« {t.citation} »</p>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    {isMobile && t.photo && <img src={t.photo} alt="" loading="lazy" style={{ width: 52, height: 52, borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }} />}
                    <div style={{ minWidth: 0 }}>
                      <p style={{ fontWeight: 700, fontSize: 16, marginBottom: 4 }}>{t.nom}</p>
                      <p style={{ color: doux, fontSize: 13 }}>{t.role}</p>
                    </div>
                  </div>
                  {nbTemoins > 1 && (
                    <div style={{ display: 'flex', gap: 12, marginTop: 24 }}>
                      {[{ pas: -1, nom: 'Témoignage précédent', signe: '‹' }, { pas: 1, nom: 'Témoignage suivant', signe: '›' }].map(f => (
                        <button key={f.pas} type="button" aria-label={f.nom} onClick={() => setTemoin((iTemoin + f.pas + nbTemoins) % nbTemoins)}
                          style={{ width: 44, height: 44, borderRadius: '50%', border: `1px solid ${bordFort}`, background: 'transparent', color: ct, cursor: 'pointer', fontSize: 18 }}>{f.signe}</button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              {!isMobile && t.photo && (
                <div style={{ flex: '0 0 38%', position: 'relative' }}>
                  <img src={t.photo} alt={t.nom} loading="lazy" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top' }} />
                  <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(to right, ${voile(cs, '88')}, transparent)` }} />
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* ── TARIFS ── */}
      {avecPlans && (
        <section id="vpt-plans" style={section}>
          <div style={{ maxWidth: 1200, margin: '0 auto' }}>
            <h2 style={{ ...titre, marginBottom: isMobile ? 32 : 56 }}>{config.tarifsTitre1}<br />{config.tarifsTitre2}</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 280px), 1fr))', gap: 20 }}>
              {config.plans.map((plan, i) => (
                <div key={i} className="vpt-carte" style={{ borderRadius: 18, padding: '28px 24px', display: 'flex', flexDirection: 'column', gap: 20, minWidth: 0, border: `1.5px solid ${plan.vedette ? cp : bord}`, background: plan.vedette ? melange(cs, cp, 0.1) : carte }}>
                  <div>
                    <p style={{ fontSize: 13, color: doux, marginBottom: 4 }}>{plan.prix}</p>
                    <h3 style={{ fontSize: 28, fontWeight: 800, color: cp }}>{plan.nom}</h3>
                  </div>
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {plan.fonctionnalites.filter(f => f.trim()).map((f, j) => <p key={j} style={{ fontSize: 14, color: doux, lineHeight: 1.5 }}>• {f}</p>)}
                  </div>
                  {plan.cta && <button type="button" onClick={() => aller('vpt-contact')} style={{ ...boutonContour, padding: 11, borderColor: plan.vedette ? cp : bordFort }}>{plan.cta}</button>}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── RÉSERVATION ET ABONNEMENT (add-ons) ── */}
      <AddonsReservationVitrine siteId={siteId} reservationActive={reservationActive} abonnementActif={abonnementActif}
        idReservation="vpt-reserver" idAbonnement="vpt-abonnements" theme={themeAddon} />

      {/* ── APPEL À L'ACTION ── */}
      <section style={{ background: cp, color: surCp, padding: isMobile ? '64px 20px' : '80px 64px', textAlign: 'center' }}>
        <div style={{ maxWidth: 900, margin: '0 auto' }}>
          <h2 style={{ fontSize: taille(28, 0.05, 64), fontWeight: 900, color: cs, lineHeight: 1.1, marginBottom: 16 }}>{config.ctaFinalTitre}</h2>
          <p style={{ fontSize: taille(22, 0.04, 52), fontWeight: 800, color: voile(cs, '99'), lineHeight: 1.15, marginBottom: 36 }}>{config.ctaFinalSousTitre}</p>
          <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
            {config.heroBouton1 && <button type="button" onClick={allerCommencer} style={{ ...bouton, background: cs, color: cp, border: 'none' }}>{config.heroBouton1}</button>}
            {config.heroBouton2 && <button type="button" onClick={allerRdv} style={{ ...bouton, background: 'transparent', color: cs, border: `1.5px solid ${voile(cs, '77')}` }}>{config.heroBouton2}</button>}
          </div>
        </div>
      </section>

      {/* ── CONTACT (add-on) ── */}
      <div id="vpt-contact" style={{ padding: isMobile ? '56px 14px' : '88px 24px' }}>
        <div style={{ maxWidth: 640, margin: '0 auto' }}>
          <h2 style={{ ...titre, fontSize: taille(26, 0.036, 44), textAlign: 'center', marginBottom: 12 }}>{config.contactTitre}</h2>
          <p style={{ fontSize: 15, color: doux, lineHeight: 1.7, textAlign: 'center', marginBottom: 32 }}>{config.contactTexte}</p>
          <div style={{ background: '#fff', borderRadius: 16, overflow: 'hidden' }}>
            <AddonContactVitrine
              isMobile={isMobile}
              theme={{ primary: texteSur(cp) === '#fff' ? cp : '#111827', bg: '#ffffff', text: '#111827', textDim: '#4b5563', border: '#d1d5db', fontTitre: police, fontTexte: police }}
              data={{
                titre: 'Votre message',
                champs: [
                  { id: 'nom', type: 'text', label: 'Nom', requis: true },
                  { id: 'email', type: 'email', label: 'Courriel', requis: true },
                  { id: 'telephone', type: 'tel', label: 'Téléphone' },
                  { id: 'entreprise', type: 'text', label: 'Entreprise' },
                  { id: 'solution', type: 'select', label: 'Solution', options: [...config.solutions.map(s => s.nom).filter(Boolean), 'Autre'], largeurPleine: true },
                  { id: 'message', type: 'textarea', label: 'Message', requis: true, largeurPleine: true },
                ],
                boutonTexte: 'Envoyer →',
                messageSuccesTitre: 'Message envoyé',
                messageSuccesTexte: 'Merci ! Nous vous répondons dès que possible.',
                endpoint: '/api/vitrines-contact',
                vendeurId: vendeurId || 0,
                templateId: 'vitrine-pro-tech',
              }}
            />
          </div>
        </div>
      </div>

      {pubActive && !!vendeurId && (
        <AddonPubSponsor theme={themeAddon}
          data={{ siteId: vendeurId, gestionnaireId: vendeurId, pubActive, categorieSite: 'general', titreLabel: 'Nos partenaires' }} />
      )}

      {/* ── FOOTER ── */}
      <footer style={{ background: cp, color: cs, padding: isMobile ? '48px 20px 28px' : '64px 64px 32px' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ display: 'grid', gridTemplateColumns: isMobile ? 'minmax(0, 1fr)' : 'repeat(3, minmax(0, 1fr))', gap: 36, marginBottom: 36 }}>
            <div style={{ minWidth: 0 }}>
              <div style={{ marginBottom: 18, display: 'flex' }}>{logo(cs, true)}</div>
              {config.heroBouton1 && <button type="button" onClick={allerCommencer} style={{ ...bouton, background: cs, color: cp, border: 'none', padding: '10px 24px' }}>{config.heroBouton1}</button>}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'flex-start' }}>
              {liens.map(l => (
                <button key={l.id} type="button" onClick={() => aller(l.id)} style={{ background: 'none', border: 'none', color: cs, cursor: 'pointer', fontSize: 14, fontWeight: 500, fontFamily: police }}>{l.nom}</button>
              ))}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, minWidth: 0, overflowWrap: 'anywhere' }}>
              {[
                config.email     && { nom: config.email,     href: `mailto:${config.email}` },
                config.telephone && { nom: config.telephone, href: `tel:${config.telephone}` },
                config.instagram && { nom: 'Instagram',      href: lienReseau(config.instagram, 'https://instagram.com/') },
                config.linkedin  && { nom: 'LinkedIn',       href: lienReseau(config.linkedin, 'https://linkedin.com/company/') },
              ].filter(Boolean).map((l: any, i) => (
                <a key={i} href={l.href} target={l.href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer" style={{ fontSize: 14, color: cs, textDecoration: 'none' }}>{l.nom}</a>
              ))}
            </div>
          </div>

          {!!vendeurId && (
            <BoutiqueInfolettre gestionnaireId={vendeurId} couleur={cs}
              theme={{ titre: cs, doux: voile(cs, 'cc'), bord: voile(cs, '33'), champFond: voile(cs, '22'), champBord: voile(cs, '55'), champTexte: cs, boutonTexte: texteSur(cs) }} />
          )}

          <div style={{ borderTop: `1px solid ${voile(cs, '33')}`, paddingTop: 24, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
            <p style={{ fontSize: 12, color: voile(cs, 'aa') }}>© {new Date().getFullYear()} {config.nomEntreprise}</p>
            {!cacherBadge && <p style={{ fontSize: 11, color: voile(cs, 'aa') }}>Propulsé par <span style={{ color: cs, fontWeight: 700 }}>e-Vend Studio</span></p>}
          </div>
        </div>
      </footer>
    </div>
  );
}