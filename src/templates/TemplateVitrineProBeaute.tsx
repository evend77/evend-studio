// src/templates/TemplateVitrineProBeaute.tsx
// e-Vend Studio — Template PREMIUM 25$ — Vitrine Pro Beauté / Cosmétique
// Inspiré SkinGlow Wix — 100% original
// Contenu enregistré dans config.proBeaute du site (les anciens réglages « à plat » sont encore lus).
// Add-ons branchés ici : Contact, Infolettre, Pub sponsor, Réservation, Abonnement, « Cacher Propulsé par ».

import { useState, useEffect } from 'react';
import AddonContactVitrine from '../addons/contact/AddonContactVitrine';
import AddonPubSponsor from '../addons/pub-sponsor/AddonPubSponsor';
import AddonsReservationVitrine, { PropsReservationVitrine } from '../addons/vitrine/AddonsReservationVitrine';
import BoutiqueInfolettre from '../components/BoutiqueInfolettre';
import { completer, lienReseau, texteSur, useCacherBadge, useLargeur, voile } from './communVitrine';

// ─── TYPES ────────────────────────────────────────────────────────────────────

export interface CaracteristiqueProduit { label: string; }
export interface TemoignageBeaute { texte: string; auteur: string; }

export interface ConfigVitrineProBeaute {
  nomBoutique:          string;
  logoUrl:              string;
  couleurPrimaire:      string;
  couleurSecondaire:    string;
  couleurFond:          string;
  couleurTexte:         string;
  police:               'manuscrite' | 'elegant' | 'moderne';

  heroBgGradient:       string;
  heroTitreLigne1:      string;
  heroTitreLigne2:      string;
  heroBouton:           string;
  heroProduitPhoto:     string;

  petalesActifs:        boolean;
  petalesVitesse:       number;
  petalesCouleur:       string;
  papillonsActifs:      boolean;
  papillonsNb:          number;
  papillonsVitesse:     number;
  papillonsPhoto:       string;

  sousTitreSection:     string;
  textePresentation:    string;

  caracteristiques:     CaracteristiqueProduit[];
  produitCentrePhoto:   string;
  fondCaracteristiques: string;

  collectionTitre:      string;
  collectionTexte:      string;
  collectionPhoto:      string;
  collectionBouton:     string;
  collectionFond:       string;

  temoignagesFond:      string;
  temoignages:          TemoignageBeaute[];

  fleurActif:           boolean;
  fleurPhoto:           string;
  fleurVitesse:         number;
  fleurTaille:          number;

  contactTitre:         string;
  contactTexte:         string;

  instagram:            string;
  facebook:             string;
  tiktok:               string;
  email:                string;
  telephone:            string;
  adresse:              string;
  copyright:            string;
}

// ─── CONFIG DÉFAUT ────────────────────────────────────────────────────────────

const pex = (id: number, w: number) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}`;

export const CONFIG_VITRINE_PRO_BEAUTE_DEFAUT: ConfigVitrineProBeaute = {
  nomBoutique:       'LunaGlow',
  logoUrl:           '',
  couleurPrimaire:   '#f4a5a0',
  couleurSecondaire: '#d8b4fe',
  couleurFond:       '#fff8f8',
  couleurTexte:      '#3d1a4a',
  police:            'manuscrite',

  heroBgGradient:    'linear-gradient(135deg, #fce4dc 0%, #f9d5e5 40%, #fde8c8 100%)',
  heroTitreLigne1:   'Révélez votre',
  heroTitreLigne2:   'éclat naturel',
  heroBouton:        'Découvrir →',
  heroProduitPhoto:  pex(3685530, 600),

  petalesActifs:     true,
  petalesVitesse:    7,
  petalesCouleur:    '#d8b4fe',
  papillonsActifs:   true,
  papillonsNb:       4,
  papillonsVitesse:  2,
  papillonsPhoto:    '',

  sousTitreSection:  'Votre essentiel de tous les jours',
  textePresentation: "Bienvenue chez LunaGlow, où les soins riment avec simplicité. Notre crème hydratante signature avec FPS nourrit votre peau tout en la protégeant. Découvrez le secret d'un teint radieux et en santé.",

  caracteristiques:  ['Légèreté', 'Végane', 'Protection FPS', 'Sans parabènes', 'Tous types de peau', 'Éco-emballage'].map(label => ({ label })),
  produitCentrePhoto: pex(3685530, 600),
  fondCaracteristiques: 'linear-gradient(160deg, #fce4dc 0%, #e8d5c4 40%, #d4c5e2 80%, #c9d5f0 100%)',

  collectionTitre:   'Explorez toute la collection',
  collectionTexte:   'Des soins multifonctions de grande qualité qui subliment votre beauté naturelle et protègent contre les agressions du quotidien.',
  collectionPhoto:   pex(3735641, 800),
  collectionBouton:  'Découvrir →',
  collectionFond:    '#c4b5fd',

  temoignagesFond:   pex(1084188, 1600),
  temoignages: [
    { texte: "« LunaGlow a transformé ma routine. La crème hydratante est si légère, et j'adore me savoir protégée du soleil toute la journée. »", auteur: '— Sarah M.' },
    { texte: "« J'utilise LunaGlow depuis 3 mois et ma peau n'a jamais été aussi douce et lumineuse. Un incontournable ! »", auteur: '— Marie-Claire B.' },
    { texte: '« Formule végane, légère et efficace. Exactement ce que je cherchais pour une routine beauté responsable. »', auteur: '— Emma L.' },
  ],

  fleurActif:        true,
  fleurPhoto:        pex(931177, 400),
  fleurVitesse:      20,
  fleurTaille:       320,

  contactTitre:      'Écrivez-nous',
  contactTexte:      'Une question sur nos produits ou nos soins ? Nous vous répondons rapidement.',

  instagram:         'lunaglow',
  facebook:          'lunaglow',
  tiktok:            'lunaglow',
  email:             'info@lunaglow.ca',
  telephone:         '514-555-0212',
  adresse:           '500 rue Ste-Catherine, Montréal, QC',
  copyright:         `© ${new Date().getFullYear()} LunaGlow. Tous droits réservés.`,
};

// ─── LECTURE DE LA CONFIG ─────────────────────────────────────────────────────

const texte = (v: any) => (typeof v === 'string' ? v : '');
const objets = (l: any[]) => l.filter(x => x && typeof x === 'object');
const borne = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

export function completerProBeaute(c: any): ConfigVitrineProBeaute {
  const r = completer(CONFIG_VITRINE_PRO_BEAUTE_DEFAUT, c);
  return {
    ...r,
    caracteristiques: objets(r.caracteristiques).map(x => ({ label: texte(x.label) })),
    temoignages:      objets(r.temoignages).map(t => ({ texte: texte(t.texte), auteur: texte(t.auteur) })),
    petalesVitesse:   borne(r.petalesVitesse, 3, 15),
    papillonsNb:      borne(Math.round(r.papillonsNb), 1, 6),
    papillonsVitesse: borne(r.papillonsVitesse, 0.5, 5),
    fleurVitesse:     borne(r.fleurVitesse, 5, 120),
    fleurTaille:      borne(r.fleurTaille, 100, 500),
  };
}

// config.proBeaute, sinon les anciens réglages enregistrés directement à la racine
export function lireConfigProBeaute(config: any) {
  if (config?.proBeaute) return config.proBeaute;
  return typeof config?.heroTitreLigne1 === 'string' && Array.isArray(config?.caracteristiques) ? config : undefined;
}

// ─── HELPERS ──────────────────────────────────────────────────────────────────

function getPolice(p: string) {
  if (p === 'manuscrite') return "'Dancing Script', 'Pacifico', cursive";
  if (p === 'elegant')    return "'Cormorant Garamond', 'Playfair Display', Georgia, serif";
  return "'Inter', system-ui, sans-serif";
}

const estAdresse = (v: string) => /^(https?:\/\/|\/|data:image\/)/i.test(v.trim());

// ─── DÉCORATIONS ──────────────────────────────────────────────────────────────

function Petales({ vitesse, couleurs }: { vitesse: number; couleurs: string[] }) {
  return (
    <div aria-hidden="true" className="vpb-deco" style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden', zIndex: 3 }}>
      {Array.from({ length: 12 }, (_, i) => {
        const taille = 8 + (i * 3) % 16;
        const derive = -30 + (i * 7) % 60;
        return (
          <div key={i} style={{
            position: 'absolute', top: 0, left: `${5 + (i * 8) % 90}%`,
            width: taille, height: i % 3 === 1 ? taille * 1.6 : taille,
            borderRadius: i % 3 === 1 ? '50% 50% 50% 0' : '50%',
            background: couleurs[i % couleurs.length], opacity: 0,
            animation: `vpb-chute ${vitesse + (i % 4) * 1.5}s ${(i * 0.7) % vitesse}s ease-in infinite`,
            ['--derive' as any]: `${derive}px`,
            ['--tour' as any]: `${180 + derive * 2}deg`,
          }} />
        );
      })}
    </div>
  );
}

export function PapillonSvg({ largeur, aile, corps, duree, delai = 0 }: { largeur: number; aile: string; corps: string; duree: number; delai?: number }) {
  return (
    <svg aria-hidden="true" width={largeur} height={largeur * 0.8} viewBox="0 0 60 48" style={{ animation: `vpb-ailes ${duree}s ease-in-out ${delai}s infinite`, filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.1))' }}>
      <ellipse cx="18" cy="18" rx="16" ry="12" fill={aile} opacity="0.75" transform="rotate(-20 18 18)" />
      <ellipse cx="15" cy="34" rx="12" ry="8" fill={aile} opacity="0.6" transform="rotate(15 15 34)" />
      <ellipse cx="42" cy="18" rx="16" ry="12" fill={aile} opacity="0.75" transform="rotate(20 42 18)" />
      <ellipse cx="45" cy="34" rx="12" ry="8" fill={aile} opacity="0.6" transform="rotate(-15 45 34)" />
      <ellipse cx="30" cy="24" rx="2.5" ry="10" fill={corps} opacity="0.7" />
      <line x1="28" y1="15" x2="22" y2="6" stroke={corps} strokeWidth="1.2" opacity="0.6" />
      <line x1="32" y1="15" x2="38" y2="6" stroke={corps} strokeWidth="1.2" opacity="0.6" />
      <circle cx="22" cy="6" r="1.5" fill={corps} opacity="0.6" />
      <circle cx="38" cy="6" r="1.5" fill={corps} opacity="0.6" />
    </svg>
  );
}

function Fleur({ photo, taille, vitesse, couleurs }: { photo: string; taille: number; vitesse: number; couleurs: [string, string, string] }) {
  const [echec, setEchec] = useState('');
  const tourne = { animation: `vpb-tour ${vitesse}s linear infinite` };
  return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '60px 0' }}>
      {photo && echec !== photo ? (
        <div style={{ ...tourne, width: taille, height: taille, borderRadius: '50%', overflow: 'hidden', boxShadow: '0 8px 32px rgba(0,0,0,0.08)' }}>
          <img src={photo} alt="" loading="lazy" onError={() => setEchec(photo)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </div>
      ) : (
        <svg aria-hidden="true" width={taille} height={taille} viewBox="0 0 200 200" style={tourne}>
          {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, i) => (
            <ellipse key={angle} cx="100" cy="55" rx="18" ry="32" fill={couleurs[i % 2]} opacity="0.8" transform={`rotate(${angle} 100 100)`} />
          ))}
          <circle cx="100" cy="100" r="22" fill={couleurs[2]} />
          <circle cx="100" cy="100" r="14" fill={couleurs[0]} opacity="0.6" />
        </svg>
      )}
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

export default function TemplateVitrineProBeaute({ config: configProp, vendeurId, pubActive, isPreview, siteId, reservationActive, abonnementActif }: Props) {
  const config = completerProBeaute(configProp);
  const cp = config.couleurPrimaire;
  const cs = config.couleurSecondaire;
  const ct = config.couleurTexte;
  const fond = config.couleurFond;
  const police = getPolice(config.police);
  const corps = "'Inter', system-ui, sans-serif";
  const doux = voile(ct, 'bf');

  const [menuOuvert, setMenuOuvert] = useState(false);
  const [temoin, setTemoin] = useState(0);
  // Largeur du conteneur : l'aperçu « téléphone » de l'éditeur se comporte comme un vrai téléphone
  const { racine, largeur } = useLargeur();
  const isMobile = largeur < 768;
  const cacherBadge = useCacherBadge(vendeurId);

  const nb = config.temoignages.length;
  const actif = nb ? temoin % nb : 0;
  useEffect(() => {
    if (nb < 2) return;
    const minuterie = setTimeout(() => setTemoin(p => (p + 1) % nb), 6000);
    return () => clearTimeout(minuterie);
  }, [nb, temoin]);
  // Sur grand écran : le témoignage actif au centre, ses voisins de chaque côté
  const visibles = largeur >= 1000 && nb >= 3 ? [(actif - 1 + nb) % nb, actif, (actif + 1) % nb] : nb ? [actif] : [];

  const aller = (id: string) => { setMenuOuvert(false); racine.current?.querySelector(`#${id}`)?.scrollIntoView({ behavior: 'smooth' }); };

  const liens = [
    { id: 'vpb-apropos', nom: 'À propos', actif: true },
    { id: 'vpb-collection', nom: 'Collection', actif: true },
    { id: 'vpb-temoignages', nom: 'Témoignages', actif: nb > 0 },
    { id: 'vpb-reserver', nom: 'Réserver', actif: !!reservationActive },
    { id: 'vpb-abonnements', nom: 'Abonnements', actif: !!abonnementActif },
    { id: 'vpb-contact', nom: 'Contact', actif: true },
  ].filter(l => l.actif);

  const taille = (min: number, part: number, max: number) => Math.round(Math.max(min, Math.min(max, largeur * part)));
  const titre = { fontFamily: police, fontSize: taille(28, 0.045, 52), fontWeight: 700, color: ct, lineHeight: 1.2 } as const;
  const boutonContour = { background: 'transparent', color: ct, border: `1.5px solid ${ct}`, borderRadius: 40, padding: '13px 32px', fontWeight: 600, fontSize: 15, cursor: 'pointer', fontFamily: corps } as const;
  const fleche = { width: 44, height: 44, borderRadius: '50%', border: `1px solid ${cp}`, background: voile(fond, 'eb'), cursor: 'pointer', fontSize: 18, color: ct } as const;
  const themeAddon = { primary: cp, bg: fond, cardBg: '#ffffff', border: '#eadfe6', text: ct, textDim: voile(ct, 'a6'), fontTitre: police, fontTexte: corps };
  const badges = [config.caracteristiques.slice(0, 3), config.caracteristiques.slice(3, 6)].map(l => l.filter(c => c.label.trim()));
  const reseaux = [
    { nom: 'Instagram', court: 'IG', href: lienReseau(config.instagram, 'https://instagram.com/') },
    { nom: 'Facebook', court: 'FB', href: lienReseau(config.facebook, 'https://facebook.com/') },
    { nom: 'TikTok', court: 'TK', href: lienReseau(config.tiktok, 'https://tiktok.com/@') },
  ].filter(r => r.href);
  const photoTemoins = estAdresse(config.temoignagesFond);

  const colonneBadges = (liste: CaracteristiqueProduit[]) => liste.length > 0 && (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, width: isMobile ? '100%' : 220, minWidth: 0 }}>
      {liste.map((c, i) => (
        <div key={i} style={{ background: voile(fond, 'd9'), borderRadius: 30, padding: '12px 20px', fontWeight: 600, fontSize: 15, textAlign: 'center', boxShadow: '0 2px 12px rgba(0,0,0,0.06)', border: `1px solid ${voile(cp, '33')}` }}>{c.label}</div>
      ))}
    </div>
  );

  return (
    <div ref={racine} className="vpb" style={{ position: 'relative', fontFamily: corps, background: fond, color: ct, overflowX: isPreview ? 'clip' : 'hidden', minHeight: isPreview ? undefined : '100vh', overflowWrap: 'break-word' }}>
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Dancing+Script:wght@400;600;700&family=Cormorant+Garamond:ital,wght@0,400;0,600;1,400&family=Inter:wght@300;400;500;600;700&display=swap" />
      {/* :where() = priorité nulle, pour ne pas écraser le style des add-ons */}
      <style>{`
        :where(.vpb) *, :where(.vpb) { box-sizing: border-box; margin: 0; padding: 0; }
        :where(.vpb) img { display: block; max-width: 100%; }
        .vpb [id^="vpb-"] { scroll-margin-top: 64px; }
        @keyframes vpb-chute { 0% { transform: translateY(-20px) translateX(0) rotate(0); opacity: 0; } 10% { opacity: .8; } 90% { opacity: .6; } 100% { transform: translateY(110vh) translateX(var(--derive)) rotate(var(--tour)); opacity: 0; } }
        @keyframes vpb-ailes { 0%, 100% { transform: scaleX(1) rotate(-5deg); } 50% { transform: scaleX(.3) rotate(5deg); } }
        @keyframes vpb-vol { 0%, 100% { transform: translate(0, 0); } 25% { transform: translate(30px, -20px); } 50% { transform: translate(-20px, 10px); } 75% { transform: translate(15px, -30px); } }
        @keyframes vpb-tour { from { transform: rotate(0); } to { transform: rotate(360deg); } }
        @keyframes vpb-flotte { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-8px); } }
        @keyframes vpb-monte { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        @media (prefers-reduced-motion: reduce) { .vpb-deco { display: none; } .vpb * { animation: none !important; } }
      `}</style>

      {/* ── NAVBAR ── */}
      <nav style={{ position: isPreview ? 'sticky' : 'fixed', top: 0, left: 0, width: '100%', zIndex: 100, background: voile(fond, 'eb'), backdropFilter: 'blur(10px)', borderBottom: `1px solid ${voile(cp, '22')}` }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', padding: isMobile ? '0 14px' : '0 28px', height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
            {config.logoUrl
              ? <img src={config.logoUrl} alt={config.nomBoutique} style={{ height: 36, maxWidth: 200, objectFit: 'contain' }} />
              : (
                <>
                  <svg aria-hidden="true" width="32" height="32" viewBox="0 0 32 32" style={{ flexShrink: 0 }}>
                    <circle cx="16" cy="16" r="14" fill={voile(cp, '33')} stroke={cp} strokeWidth="1.5" />
                    <text x="16" y="21" textAnchor="middle" fill={ct} fontSize="14" fontWeight="bold">✿</text>
                  </svg>
                  <span style={{ fontFamily: police, fontWeight: 700, fontSize: isMobile ? 19 : 22, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{config.nomBoutique}</span>
                </>
              )}
          </div>
          <button type="button" aria-label="Ouvrir le menu" aria-expanded={menuOuvert} onClick={() => setMenuOuvert(true)}
            style={{ background: 'none', border: 'none', cursor: 'pointer', width: 44, height: 44, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 5, flexShrink: 0 }}>
            {[0, 1, 2].map(i => <span key={i} style={{ display: 'block', width: 22, height: 1.5, background: ct }} />)}
          </button>
        </div>
      </nav>

      {/* Menu (hors de la barre : sinon le flou de la barre le coupe à 64 px) */}
      {menuOuvert && (
        <>
          <div onClick={() => setMenuOuvert(false)} style={{ position: isPreview ? 'absolute' : 'fixed', inset: 0, background: 'rgba(0,0,0,.35)', zIndex: 200 }} />
          <div role="dialog" aria-modal="true" aria-label="Menu" style={{ position: isPreview ? 'absolute' : 'fixed', top: 0, right: 0, bottom: isPreview ? undefined : 0, minHeight: isPreview ? 520 : undefined, width: 'min(280px, 85%)', background: cs, color: texteSur(cs), padding: '76px 28px 32px', display: 'flex', flexDirection: 'column', gap: 18, zIndex: 201, overflowY: 'auto' }}>
            <button type="button" aria-label="Fermer le menu" onClick={() => setMenuOuvert(false)} style={{ position: 'absolute', top: 12, right: 12, width: 44, height: 44, background: 'none', border: 'none', fontSize: 24, cursor: 'pointer', color: 'inherit' }}>✕</button>
            {liens.map(l => (
              <button key={l.id} type="button" onClick={() => aller(l.id)} style={{ background: 'none', border: 'none', textAlign: 'left', fontFamily: police, fontSize: 22, fontWeight: 600, color: 'inherit', cursor: 'pointer' }}>{l.nom}</button>
            ))}
          </div>
        </>
      )}

      {/* ── HERO ── */}
      <header style={{ position: 'relative', minHeight: isPreview ? 520 : '100vh', background: config.heroBgGradient, padding: `${isPreview ? 0 : 64}px 0 40px`, overflow: 'hidden', display: 'flex', alignItems: 'center' }}>
        {config.petalesActifs && <Petales vitesse={config.petalesVitesse} couleurs={[config.petalesCouleur, cp, cs]} />}
        {config.papillonsActifs && [
          { haut: '15%', gauche: '8%', couleur: cs }, { haut: '40%', gauche: '85%', couleur: cp }, { haut: '66%', gauche: '12%', couleur: '#fbbf24' },
          { haut: '22%', gauche: '70%', couleur: cs }, { haut: '72%', gauche: '80%', couleur: cp }, { haut: '52%', gauche: '45%', couleur: cs },
        ].slice(0, config.papillonsNb).map((p, i) => {
          const l = (40 + i * 8) * (isMobile ? 0.7 : 1);
          return (
            <div key={i} className="vpb-deco" style={{ position: 'absolute', top: p.haut, left: p.gauche, zIndex: 4, pointerEvents: 'none', animation: `vpb-vol ${8 + i * 2}s ease-in-out ${i * 1.5}s infinite` }}>
              {config.papillonsPhoto
                ? <img src={config.papillonsPhoto} alt="" style={{ width: l, animation: `vpb-ailes ${config.papillonsVitesse}s ease-in-out ${i * 0.3}s infinite` }} />
                : <PapillonSvg largeur={l} aile={p.couleur} corps={ct} duree={config.papillonsVitesse} delai={i * 0.3} />}
            </div>
          );
        })}

        <div style={{ position: 'relative', zIndex: 5, maxWidth: 1280, margin: '0 auto', padding: isMobile ? '56px 20px' : '40px 64px', width: '100%', display: 'grid', gridTemplateColumns: isMobile || !config.heroProduitPhoto ? 'minmax(0, 1fr)' : 'minmax(0, 1fr) minmax(0, 1fr)', gap: 40, alignItems: 'center' }}>
          <div style={{ minWidth: 0, textAlign: isMobile || !config.heroProduitPhoto ? 'center' : 'left', animation: 'vpb-monte .8s ease both' }}>
            <h1 style={{ ...titre, fontSize: taille(40, 0.07, 88), lineHeight: 1.1, marginBottom: 28 }}>
              {config.heroTitreLigne1}<br />{config.heroTitreLigne2}
            </h1>
            {config.heroBouton && <button type="button" onClick={() => aller('vpb-collection')} style={boutonContour}>{config.heroBouton}</button>}
          </div>
          {config.heroProduitPhoto && (
            <div style={{ animation: 'vpb-flotte 4s ease-in-out infinite', background: 'rgba(255,255,255,0.35)', borderRadius: 24, border: `1px solid ${voile(cp, '44')}`, padding: isMobile ? 14 : 24, display: 'flex', alignItems: 'center', justifyContent: 'center', minWidth: 0 }}>
              <img src={config.heroProduitPhoto} alt={config.nomBoutique} style={{ width: '100%', maxHeight: 380, objectFit: 'contain', borderRadius: 14 }} />
            </div>
          )}
        </div>

        <svg aria-hidden="true" viewBox="0 0 1440 80" preserveAspectRatio="none" style={{ position: 'absolute', bottom: -1, left: 0, width: '100%', height: taille(30, 0.055, 80) }}>
          <path d="M0 40 C360 80 720 0 1080 40 C1260 60 1380 20 1440 40 L1440 80 L0 80 Z" fill={fond} />
        </svg>
      </header>

      {/* ── PRÉSENTATION ── */}
      <section id="vpb-apropos" style={{ padding: isMobile ? '48px 20px' : '80px 64px', textAlign: 'center' }}>
        <div style={{ maxWidth: 700, margin: '0 auto' }}>
          {config.papillonsActifs && <div className="vpb-deco" style={{ marginBottom: 16, opacity: 0.7 }}><PapillonSvg largeur={56} aile={cs} corps={ct} duree={config.papillonsVitesse * 1.2} /></div>}
          <h2 style={{ ...titre, marginBottom: 24 }}>{config.sousTitreSection}</h2>
          <p style={{ fontSize: 16, color: doux, lineHeight: 1.8, whiteSpace: 'pre-line' }}>{config.textePresentation}</p>
        </div>
      </section>

      {/* ── CARACTÉRISTIQUES ── */}
      {(config.produitCentrePhoto || badges[0].length > 0) && (
        <section style={{ background: config.fondCaracteristiques, padding: isMobile ? '56px 20px' : '96px 40px', position: 'relative', overflow: 'hidden' }}>
          {config.petalesActifs && <Petales vitesse={config.petalesVitesse * 1.5} couleurs={[config.petalesCouleur, cp, cs]} />}
          <div style={{ maxWidth: 1100, margin: '0 auto', position: 'relative', zIndex: 4, display: 'flex', flexDirection: isMobile ? 'column' : 'row', alignItems: 'center', justifyContent: 'center', gap: isMobile ? 16 : 32 }}>
            {colonneBadges(badges[0])}
            {config.produitCentrePhoto && (
              <img src={config.produitCentrePhoto} alt="" loading="lazy" style={{ width: isMobile ? '80%' : 320, minWidth: 0, flexShrink: 1, maxHeight: 420, objectFit: 'contain', filter: 'drop-shadow(0 20px 40px rgba(0,0,0,0.2))', order: isMobile ? -1 : 0 }} />
            )}
            {colonneBadges(badges[1])}
          </div>
        </section>
      )}

      {/* ── COLLECTION ── */}
      <section id="vpb-collection" style={{ background: config.collectionFond, position: 'relative', overflow: 'hidden', display: 'flex', flexDirection: isMobile ? 'column' : 'row', alignItems: 'stretch' }}>
        {config.collectionPhoto && (
          <img src={config.collectionPhoto} alt="" loading="lazy" style={isMobile ? { width: '100%', height: 260, objectFit: 'cover' } : { position: 'absolute', top: 0, left: 0, width: '55%', height: '100%', objectFit: 'cover' }} />
        )}
        <div style={{ position: 'relative', zIndex: 2, width: '100%', padding: isMobile ? '32px 16px 48px' : '80px 64px', minHeight: isMobile ? undefined : 480, display: 'flex', alignItems: 'center', justifyContent: isMobile || !config.collectionPhoto ? 'center' : 'flex-end' }}>
          <div style={{ background: voile(fond, 'eb'), borderRadius: 20, padding: isMobile ? '28px 20px' : '40px 36px', width: '100%', maxWidth: 400, border: `1.5px solid ${voile(cp, '55')}`, boxShadow: '0 8px 32px rgba(0,0,0,0.1)' }}>
            <h2 style={{ ...titre, fontSize: taille(26, 0.035, 40), lineHeight: 1.3, marginBottom: 16 }}>{config.collectionTitre}</h2>
            <p style={{ fontSize: 14, color: doux, lineHeight: 1.7, marginBottom: 24 }}>{config.collectionTexte}</p>
            {config.collectionBouton && <button type="button" onClick={() => aller('vpb-contact')} style={{ ...boutonContour, fontSize: 14, padding: '12px 28px' }}>{config.collectionBouton}</button>}
          </div>
        </div>
      </section>

      {/* ── TÉMOIGNAGES ── */}
      {nb > 0 && (
        <section id="vpb-temoignages" style={{ position: 'relative', overflow: 'hidden', background: photoTemoins ? voile(cs, '55') : config.temoignagesFond || voile(cs, '55') }}>
          {photoTemoins && (
            <>
              <img src={config.temoignagesFond} alt="" loading="lazy" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center top' }} />
              <div style={{ position: 'absolute', inset: 0, background: voile(cs, '55') }} />
            </>
          )}
          <div style={{ position: 'relative', zIndex: 2, padding: isMobile ? '56px 16px' : '96px 40px' }}>
            <div style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', gap: 20, justifyContent: 'center', alignItems: 'center' }}>
              {visibles.map(i => {
                const t = config.temoignages[i];
                const centre = i === actif;
                return (
                  <figure key={i} className="vpb-avis" onClick={() => setTemoin(i)}
                    style={{ flex: '1 1 0', minWidth: 0, maxWidth: 420, background: voile(fond, 'eb'), borderRadius: 18, padding: isMobile ? '28px 20px' : '32px 28px', border: `1px solid ${voile(cp, '33')}`, boxShadow: centre ? `0 12px 40px ${voile(cp, '44')}` : '0 4px 16px rgba(0,0,0,0.06)', opacity: centre ? 1 : 0.7, transform: centre ? 'none' : 'scale(0.95)', cursor: 'pointer' }}>
                    <blockquote style={{ fontSize: 15, lineHeight: 1.8, marginBottom: 20, fontStyle: 'italic' }}>{t.texte}</blockquote>
                    <figcaption style={{ fontFamily: police, fontSize: 18, color: ct, fontWeight: 600 }}>{t.auteur}</figcaption>
                  </figure>
                );
              })}
            </div>
            {nb > 1 && (
              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 12, marginTop: 28 }}>
                <button type="button" aria-label="Témoignage précédent" onClick={() => setTemoin((actif - 1 + nb) % nb)} style={fleche}>‹</button>
                {config.temoignages.map((_, i) => (
                  <button key={i} type="button" aria-label={`Témoignage ${i + 1}`} onClick={() => setTemoin(i)}
                    style={{ width: i === actif ? 24 : 10, height: 10, borderRadius: 5, border: 'none', background: i === actif ? ct : voile(ct, '66'), cursor: 'pointer' }} />
                ))}
                <button type="button" aria-label="Témoignage suivant" onClick={() => setTemoin((actif + 1) % nb)} style={fleche}>›</button>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ── FLEUR ROTATIVE ── */}
      {config.fleurActif && (
        <section style={{ background: `linear-gradient(180deg, ${voile(cp, '15')} 0%, ${voile(cs, '25')} 50%, ${voile(cp, '15')} 100%)`, position: 'relative', overflow: 'hidden' }}>
          {config.petalesActifs && <Petales vitesse={config.petalesVitesse} couleurs={[config.petalesCouleur, cp, cs]} />}
          <Fleur photo={config.fleurPhoto} taille={Math.min(config.fleurTaille, Math.max(160, largeur - 64))} vitesse={config.fleurVitesse} couleurs={[cp, cs, '#fde8c8']} />
        </section>
      )}

      {/* ── RÉSERVATION ET ABONNEMENT (add-ons) ── */}
      <AddonsReservationVitrine siteId={siteId} reservationActive={reservationActive} abonnementActif={abonnementActif}
        idReservation="vpb-reserver" idAbonnement="vpb-abonnements" theme={themeAddon} />

      {/* ── CONTACT (add-on) ── */}
      <div id="vpb-contact" style={{ padding: isMobile ? '56px 14px' : '88px 24px' }}>
        <div style={{ maxWidth: 640, margin: '0 auto' }}>
          <h2 style={{ ...titre, textAlign: 'center', marginBottom: 12 }}>{config.contactTitre}</h2>
          <p style={{ fontSize: 15, color: doux, lineHeight: 1.7, textAlign: 'center', marginBottom: 32 }}>{config.contactTexte}</p>
          <div style={{ background: '#fff', borderRadius: 18, overflow: 'hidden', border: `1px solid ${voile(cp, '55')}` }}>
            <AddonContactVitrine
              isMobile={isMobile}
              theme={{ primary: '#3d1a4a', bg: '#ffffff', text: '#2a1a30', textDim: '#6b5a70', border: '#e5d7e2', fontTitre: police, fontTexte: corps }}
              data={{
                titre: 'Votre message',
                champs: [
                  { id: 'nom', type: 'text', label: 'Nom', requis: true },
                  { id: 'email', type: 'email', label: 'Courriel', requis: true },
                  { id: 'telephone', type: 'tel', label: 'Téléphone', largeurPleine: true },
                  { id: 'message', type: 'textarea', label: 'Message', requis: true, largeurPleine: true },
                ],
                boutonTexte: 'Envoyer →',
                messageSuccesTitre: 'Message envoyé',
                messageSuccesTexte: 'Merci ! Nous vous répondons dès que possible.',
                endpoint: '/api/vitrines-contact',
                vendeurId: vendeurId || 0,
                templateId: 'vitrine-pro-beaute',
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
      <footer style={{ padding: isMobile ? '40px 20px 28px' : '56px 64px 32px', borderTop: `1px solid ${voile(cp, '33')}` }}>
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>
          <div style={{ display: 'grid', gridTemplateColumns: isMobile ? 'minmax(0, 1fr)' : 'repeat(3, minmax(0, 1fr))', gap: 36, marginBottom: 36 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'flex-start', minWidth: 0 }}>
              {config.logoUrl
                ? <img src={config.logoUrl} alt={config.nomBoutique} style={{ height: 44, objectFit: 'contain' }} />
                : <span style={{ fontFamily: police, fontSize: 28, fontWeight: 700 }}>{config.nomBoutique}</span>}
              <p style={{ fontSize: 13, color: doux, lineHeight: 1.6, maxWidth: 260 }}>
                {config.textePresentation.length > 100 ? `${config.textePresentation.slice(0, 100).trim()}…` : config.textePresentation}
              </p>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16, alignItems: isMobile ? 'flex-start' : 'center' }}>
              {reseaux.length > 0 && (
                <>
                  <p style={{ fontSize: 13, fontWeight: 700, color: doux, textTransform: 'uppercase', letterSpacing: '0.1em' }}>Suivez-nous</p>
                  <div style={{ display: 'flex', gap: 16 }}>
                    {reseaux.map(r => (
                      <a key={r.court} href={r.href} target="_blank" rel="noopener noreferrer" aria-label={r.nom}
                        style={{ width: 44, height: 44, borderRadius: '50%', background: voile(cp, '20'), border: `1px solid ${voile(cp, '66')}`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: ct, fontSize: 12, fontWeight: 800, textDecoration: 'none' }}>{r.court}</a>
                    ))}
                  </div>
                </>
              )}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: isMobile ? 'flex-start' : 'flex-end', textAlign: isMobile ? 'left' : 'right', fontSize: 13, color: doux, minWidth: 0, overflowWrap: 'anywhere' }}>
              {config.email && <a href={`mailto:${config.email}`} style={{ color: doux, textDecoration: 'none' }}>{config.email}</a>}
              {config.telephone && <a href={`tel:${config.telephone}`} style={{ color: doux, textDecoration: 'none' }}>{config.telephone}</a>}
              {config.adresse && <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(config.adresse)}`} target="_blank" rel="noopener noreferrer" style={{ color: doux, textDecoration: 'none', maxWidth: 220 }}>{config.adresse}</a>}
            </div>
          </div>

          {!!vendeurId && (
            <BoutiqueInfolettre gestionnaireId={vendeurId} couleur={cp}
              theme={{ titre: ct, doux, bord: voile(cp, '33'), champFond: '#ffffff', champBord: voile(cp, '88'), champTexte: '#2a1a30', boutonTexte: texteSur(cp) }} />
          )}

          <div style={{ borderTop: `1px solid ${voile(cp, '33')}`, paddingTop: 20, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
            <p style={{ fontSize: 12, color: voile(ct, '99') }}>{config.copyright}</p>
            {!cacherBadge && <p style={{ fontSize: 11, color: voile(ct, '99') }}>Propulsé par <span style={{ color: ct, fontWeight: 700 }}>e-Vend Studio</span></p>}
          </div>
        </div>
      </footer>
    </div>
  );
}