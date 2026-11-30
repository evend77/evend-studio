// src/templates/TemplateBistro.tsx
// e-Vend Studio — Template Bistro & Café (vitrine-bistro)
// Style : fond noir #0d0d0d / brun chaud #8b6914 / blanc ivoire — Typo : Space Grotesk + Inter
// Sections ON/OFF + réordonnables.
// Contenu enregistré dans config.bistro du site (les anciens réglages « à plat » sont encore lus).
// Add-ons branchés ici : Réservation, Abonnement, Contact / demande de table → messagerie,
// Infolettre, Pub sponsor, « Cacher Propulsé par ».

import React, { useState, useEffect, useRef } from 'react';
import AddonContactVitrine, { ChampFormulaire } from '../addons/contact/AddonContactVitrine';
import AddonPubSponsor from '../addons/pub-sponsor/AddonPubSponsor';
import AddonsReservationVitrine, { PropsReservationVitrine } from '../addons/vitrine/AddonsReservationVitrine';
import BoutiqueInfolettre from '../components/BoutiqueInfolettre';
import { completer, lienWeb, texteSur, useCacherBadge, useLargeur, voile } from './communVitrine';

// ─── TYPES ────────────────────────────────────────────────────────────────────

export interface SectionConfig { id: string; actif: boolean; ordre: number; label: string; }

export interface ItemMenuBistro {
  nom: string;
  description: string;
  prix: string;
  photo: string;
  categorie: string; // 'cafes', 'patisseries', 'lattes', 'boissons'
}

export interface CaracteristiqueBistro { icone: string; texte: string; }

export interface ConfigBistro {
  nomBistro: string; sloganHero: string; sloganSub: string; descriptionCourte: string; descriptionLongue: string;
  photoHero: string; photosGalerie: string[]; photoAPropos1: string; photoAPropos2: string;
  photoSpecial1: string; photoSpecial2: string; photoReservation: string;
  couleurFond: string; couleurNav: string; couleurAccent: string; couleurTexte: string; couleurTexteClair: string;
  items: ItemMenuBistro[];
  caracteristiques: CaracteristiqueBistro[];
  titreSpecial: string; descSpecial: string; titreAPropos: string; descAPropos: string;
  adresse: string; ville: string; telephone: string; email: string; horaires: string[];
  reseaux: { facebook?: string; twitter?: string; youtube?: string; instagram?: string };
  descFooter: string;
  sections: SectionConfig[];
  carteActive: boolean;
  boutonMenuTexte: string; boutonTableTexte: string;
  galerieSurtitre: string; boutonAProposTexte: string; histoireSurtitre: string; boutonSavoirTexte: string; specialSurtitre: string;
  menuSurtitre: string; menuTitre: string; pourquoiTitre: string;
  reservationSurtitre: string; reservationTitre: string; reservationTexte: string; reservationBouton: string;
  contactSurtitre: string; contactTitre: string; formulaireTitre: string; formulaireBouton: string; reponseTexte: string;
  vendeurId?: number;
}

export const CONFIG_BISTRO_DEFAUT: ConfigBistro = {
  nomBistro: 'Café Arôme',
  sloganHero: 'CAFÉ\nARÔME',
  sloganSub: 'TOUT PEUT ATTENDRE. PRENEZ UN MOMENT CAFÉ.',
  descriptionCourte: 'Vivez la pure félicité d\'une tasse parfaitement préparée chez Café Arôme. Embarquez dans un délicieux voyage de saveurs où le riche arôme et le goût éveillent vos sens.',
  descriptionLongue: 'Entrez dans un espace chaleureux et accueillant qui inspire la détente et la connexion à chaque visite.',

  photoHero: 'https://images.pexels.com/photos/302899/pexels-photo-302899.jpeg?auto=compress&cs=tinysrgb&w=1600',
  photosGalerie: [
    'https://images.pexels.com/photos/350478/pexels-photo-350478.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/1695052/pexels-photo-1695052.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/3879495/pexels-photo-3879495.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/1638280/pexels-photo-1638280.jpeg?auto=compress&cs=tinysrgb&w=800',
  ],
  photoAPropos1: 'https://images.pexels.com/photos/302899/pexels-photo-302899.jpeg?auto=compress&cs=tinysrgb&w=800',
  photoAPropos2: 'https://images.pexels.com/photos/1695052/pexels-photo-1695052.jpeg?auto=compress&cs=tinysrgb&w=800',
  photoSpecial1: 'https://images.pexels.com/photos/3879495/pexels-photo-3879495.jpeg?auto=compress&cs=tinysrgb&w=800',
  photoSpecial2: 'https://images.pexels.com/photos/350478/pexels-photo-350478.jpeg?auto=compress&cs=tinysrgb&w=800',
  photoReservation: 'https://images.pexels.com/photos/1638280/pexels-photo-1638280.jpeg?auto=compress&cs=tinysrgb&w=1200',

  couleurFond: '#0d0d0d',
  couleurNav: '#1a1410',
  couleurAccent: '#8b6914',
  couleurTexte: '#ffffff',
  couleurTexteClair: 'rgba(255,255,255,0.6)',

  items: [
    { nom: 'Espresso Maison', description: 'Un espresso double intense, crema dorée', prix: '3.50$', photo: 'https://images.pexels.com/photos/302899/pexels-photo-302899.jpeg?auto=compress&cs=tinysrgb&w=500', categorie: 'cafes' },
    { nom: 'Cappuccino Artisanal', description: 'Mousse de lait onctueuse, cacao saupoudré', prix: '5.25$', photo: 'https://images.pexels.com/photos/350478/pexels-photo-350478.jpeg?auto=compress&cs=tinysrgb&w=500', categorie: 'cafes' },
    { nom: 'Cold Brew Signature', description: 'Infusion à froid 24h, doux et corsé', prix: '6.00$', photo: 'https://images.pexels.com/photos/1695052/pexels-photo-1695052.jpeg?auto=compress&cs=tinysrgb&w=500', categorie: 'cafes' },
    { nom: 'Croissant Beurre', description: 'Feuilletage pur beurre, doré à souhait', prix: '4.50$', photo: 'https://images.pexels.com/photos/1638280/pexels-photo-1638280.jpeg?auto=compress&cs=tinysrgb&w=500', categorie: 'patisseries' },
    { nom: 'Pancakes aux Fruits', description: 'Moelleux, garnis de fruits frais et sirop d\'érable', prix: '12.50$', photo: 'https://images.pexels.com/photos/3879495/pexels-photo-3879495.jpeg?auto=compress&cs=tinysrgb&w=500', categorie: 'patisseries' },
    { nom: 'Latte Caramel Salé', description: 'Lait vapeur, sirop caramel artisanal', prix: '6.75$', photo: 'https://images.pexels.com/photos/302899/pexels-photo-302899.jpeg?auto=compress&cs=tinysrgb&w=500', categorie: 'lattes' },
    { nom: 'Matcha Latte', description: 'Matcha japonais premium, doux et velouté', prix: '7.00$', photo: 'https://images.pexels.com/photos/350478/pexels-photo-350478.jpeg?auto=compress&cs=tinysrgb&w=500', categorie: 'lattes' },
    { nom: 'Chocolat Chaud Belge', description: 'Chocolat noir fondu, lait entier, crème fouettée', prix: '5.75$', photo: 'https://images.pexels.com/photos/1695052/pexels-photo-1695052.jpeg?auto=compress&cs=tinysrgb&w=500', categorie: 'boissons' },
  ],

  caracteristiques: [
    { icone: '☕', texte: 'Nos cafés sont soigneusement sélectionnés pour leur qualité, leur saveur et leur impact social.' },
    { icone: '🫖', texte: 'Nos mélanges uniques vous offrent une aventure gustative à chaque gorgée.' },
    { icone: '🏡', texte: 'Nous créons des espaces pour que les amateurs de café se réunissent et savourent ensemble.' },
  ],

  titreSpecial: 'NOTRE PRÉPARATION SIGNATURE',
  descSpecial: 'Chez Café Arôme, découvrez un café d\'exception préparé pour sublimer chaque instant. Que vous savouries votre remontant quotidien ou célébriez une occasion spéciale, nous apportons chaleur et saveur à votre journée!',

  titreAPropos: 'À PROPOS DE CAFÉ ARÔME',
  descAPropos: 'Dégustez le meilleur café de qualité supérieure, sélectionné avec soin auprès de producteurs responsables. Chaque tasse raconte une histoire de terroir, de passion et de savoir-faire.',

  adresse: '500 rue Saint-Denis, 2e étage',
  ville: 'Montréal, QC H2J 2L7',
  telephone: '(514) 555-0142',
  email: 'bonjour@cafearome.ca',
  horaires: ['Lun – Ven : 10h – 21h', 'Samedi : 9h – 22h', 'Dimanche : 10h – 22h'],
  reseaux: { facebook: '#', twitter: '#', youtube: '#', instagram: '#' },

  descFooter: 'Entrez dans un espace chaleureux et accueillant qui inspire la détente et la connexion à chaque visite.',

  sections: [
    { id: 'hero',        actif: true,  ordre: 1, label: 'Hero (accueil)'       },
    { id: 'galerie',     actif: true,  ordre: 2, label: 'Galerie photos'       },
    { id: 'apropos',     actif: true,  ordre: 3, label: 'À propos du bistro'   },
    { id: 'special',     actif: true,  ordre: 4, label: 'Préparation spéciale' },
    { id: 'menu',        actif: true,  ordre: 5, label: 'Notre menu'           },
    { id: 'pourquoi',    actif: true,  ordre: 6, label: 'Pourquoi nous'        },
    { id: 'reservation', actif: true,  ordre: 7, label: 'Réservation'          },
    { id: 'contact',     actif: true,  ordre: 8, label: 'Contact & Carte'      },
  ],

  carteActive: true,
  // Accueil
  boutonMenuTexte: 'Explorer le menu',
  boutonTableTexte: 'Réserver une table',
  // Galerie et À propos
  galerieSurtitre: 'À propos de',
  boutonAProposTexte: 'À propos de nous',
  histoireSurtitre: 'Notre histoire',
  boutonSavoirTexte: 'En savoir plus',
  specialSurtitre: 'Spécialité',
  // Menu et points forts
  menuSurtitre: 'Ce que nous servons',
  menuTitre: 'NOTRE\nMENU',
  pourquoiTitre: 'DES EXPÉRIENCES CAFÉ UNIQUES',
  // Réservation
  reservationSurtitre: 'Réservation',
  reservationTitre: 'RÉSERVER UNE TABLE',
  reservationTexte: 'SÉLECTIONNEZ VOS DÉTAILS ET NOUS TROUVERONS LES MEILLEURES PLACES POUR VOUS',
  reservationBouton: 'RÉSERVER MAINTENANT',
  // Contact
  contactSurtitre: 'Contactez-nous',
  contactTitre: 'VISITEZ\nNOTRE CAFÉ',
  formulaireTitre: 'Envoyez-nous un message',
  formulaireBouton: 'ENVOYER LE MESSAGE',
  reponseTexte: 'Nous vous répondrons sous 24h.',
};

// ─── LECTURE DES RÉGLAGES ─────────────────────────────────────────────────────

const texte = (v: any) => (typeof v === 'string' ? v : '');
const objets = (l: any[]) => l.filter(x => x && typeof x === 'object');

export function completerBistro(c: any): ConfigBistro {
  const r = completer(CONFIG_BISTRO_DEFAUT, c);
  const connues = CONFIG_BISTRO_DEFAUT.sections;
  const gardees = objets(r.sections).filter(s => connues.some(k => k.id === s.id));
  const sections = [
    ...gardees.map((s: any) => ({ id: s.id, actif: s.actif !== false, ordre: Number(s.ordre) || 0, label: connues.find(k => k.id === s.id)!.label })),
    ...connues.filter(k => !gardees.some((s: any) => s.id === k.id)),
  ];
  return {
    ...r,
    sections,
    items: objets(r.items).map(i => ({ nom: texte(i.nom), description: texte(i.description), prix: texte(i.prix), photo: texte(i.photo), categorie: texte(i.categorie) })),
    caracteristiques: objets(r.caracteristiques).map(x => ({ icone: texte(x.icone), texte: texte(x.texte) })),
    horaires: r.horaires.filter((x: any) => typeof x === 'string'),
    photosGalerie: r.photosGalerie.filter((x: any) => typeof x === 'string'),
  };
}

// config.bistro, sinon les anciens réglages enregistrés directement à la racine
export function lireConfigBistro(config: any) {
  if (config?.bistro) return config.bistro;
  return typeof config?.nomBistro === 'string' ? config : undefined;
}

export const CATEGORIES_BISTRO: Record<string, string> = { cafes: 'CAFÉS', patisseries: 'PÂTISSERIES', lattes: 'LATTES', boissons: 'BOISSONS' };

// ─── HELPERS ──────────────────────────────────────────────────────────────────

const GROTESK = "'Space Grotesk', system-ui, sans-serif";
const INTER = "'Inter', system-ui, sans-serif";
const INVITES = ['1 invité', '2 invités', '3 invités', '4 invités', '5 invités', '6 invités', '7 invités', '8 invités', '10+ invités'];
const HEURES = ['8h00', '8h30', '9h00', '9h30', '10h00', '10h30', '11h00', '11h30', '12h00', '12h30', '13h00', '14h00', '15h00', '16h00', '17h00', '18h00', '19h00', '20h00', '21h00'];
const fondImage = (url: string) => (url ? `url("${url.replace(/["\\\n\r]/g, encodeURIComponent)}")` : undefined);
const cacherSiCassee = (e: React.SyntheticEvent<HTMLImageElement>) => { e.currentTarget.style.visibility = 'hidden'; };
const encre = (fond: string) => (texteSur(fond) === '#fff' ? '#ffffff' : '#111111');

function useScrollReveal(racine: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const el = racine.current;
    if (!el) return;
    const caches = Array.from(el.querySelectorAll('.vbi-rev:not(.vbi-vu)'));
    if (typeof IntersectionObserver === 'undefined') { caches.forEach(x => x.classList.add('vbi-vu')); return; }
    const obs = new IntersectionObserver(
      entrees => entrees.forEach(e => { if (e.isIntersecting) { e.target.classList.add('vbi-vu'); obs.unobserve(e.target); } }),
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

// ─── COMPOSANT PRINCIPAL ──────────────────────────────────────────────────────

type Vue = 'accueil' | 'apropos' | 'menu' | 'reservation' | 'contact';

export interface TemplateBistroProps extends PropsReservationVitrine {
  config?: any;
  vendeurId?: number | string;
  pubActive?: boolean;
  isPreview?: boolean;
}

export default function TemplateBistro({ config: configProp, vendeurId, pubActive, isPreview, siteId, reservationActive, abonnementActif }: TemplateBistroProps) {
  const config = completerBistro(configProp);
  const vid = Number(vendeurId || 0);
  const cf = config.couleurFond;
  const cn = config.couleurNav;
  const ca = config.couleurAccent;
  const txt = encre(cf);
  const surCa = encre(ca);
  const surCn = encre(cn);
  const bloc = txt === '#ffffff' ? '#111111' : '#ffffff'; // fond des blocs
  const doux = voile(txt, 'a6');
  const pale = voile(txt, '80');

  const [vue, setVue] = useState<Vue>('accueil');
  const [menuOuvert, setMenuOuvert] = useState(false);
  const [categorie, setCategorie] = useState('tous');
  const { racine, largeur } = useLargeur();
  const isMobile = largeur < 900;
  const petit = largeur < 600;
  const cacherBadge = useCacherBadge(vid);
  useScrollReveal(racine);

  const aller = (v: Vue) => {
    setMenuOuvert(false); setVue(v);
    if (isPreview) racine.current?.scrollIntoView({ block: 'start' });
    else window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const defilerVers = (id: string) => setTimeout(() => racine.current?.querySelector(`#${id}`)?.scrollIntoView({ behavior: 'smooth' }), 60);

  const avecResa = !!reservationActive && !!siteId;
  const avecAbo = !!abonnementActif && !!siteId;

  const liens: { nom: string; ici: boolean; clic: () => void }[] = [
    { nom: 'ACCUEIL', ici: vue === 'accueil', clic: () => aller('accueil') },
    { nom: 'À PROPOS', ici: vue === 'apropos', clic: () => aller('apropos') },
    { nom: 'MENU', ici: vue === 'menu', clic: () => aller('menu') },
    { nom: 'RÉSERVATION', ici: vue === 'reservation', clic: () => aller('reservation') },
    { nom: 'CONTACT', ici: vue === 'contact', clic: () => aller('contact') },
    ...(avecAbo ? [{ nom: 'ABONNEMENTS', ici: false, clic: () => { aller('reservation'); defilerVers('vbi-abonnements'); } }] : []),
  ];
  const avecMenu = largeur < (avecAbo ? 1100 : 960);

  const marge: React.CSSProperties = { padding: isMobile ? '60px 20px' : '100px 60px' };
  const dedans: React.CSSProperties = { maxWidth: 1400, margin: '0 auto' };
  const colonnes = (n: number): React.CSSProperties => ({ display: 'grid', gridTemplateColumns: isMobile ? 'minmax(0, 1fr)' : `repeat(${n}, minmax(0, 1fr))` });
  const taille = (min: number, part: number, max: number) => Math.round(Math.max(min, Math.min(max, largeur * part)));
  const surtitre: React.CSSProperties = { fontFamily: GROTESK, fontSize: 12, fontWeight: 600, color: ca, letterSpacing: '0.2em', textTransform: 'uppercase', marginBottom: 20 };
  const titre: React.CSSProperties = { fontFamily: GROTESK, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '-0.01em', lineHeight: 1.2, color: txt, whiteSpace: 'pre-line' };
  const corps = (t: number, couleur = doux): React.CSSProperties => ({ fontFamily: INTER, fontSize: t, color: couleur, lineHeight: 1.9 });
  const etiquette: React.CSSProperties = { fontFamily: GROTESK, fontSize: 13, fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 12 };
  const btn = (libelle: string, clic: () => void, contour = false, couleur = txt) => (
    <button type="button" className={`vbi-btn${contour ? ' vbi-contour' : ''}`} onClick={clic}
      style={{ background: contour ? 'transparent' : ca, color: contour ? couleur : surCa, border: contour ? `1.5px solid ${couleur}` : `1.5px solid ${ca}`, padding: '13px 32px', fontFamily: GROTESK, fontSize: 13, fontWeight: 700, letterSpacing: '0.1em', cursor: 'pointer' }}>
      {libelle}
    </button>
  );
  const themeAddon = { primary: ca, bg: cf, cardBg: bloc, border: voile(txt, '26'), text: txt, textDim: doux, fontTitre: GROTESK, fontTexte: INTER };

  // ── Hero ──
  // le titre géant ne doit jamais couper un mot : la taille suit le mot le plus long
  const motLong = Math.max(1, ...config.sloganHero.split(/\s+/).map(m => m.length));
  const placeTitre = isMobile ? largeur - 40 : (Math.min(largeur, 1400) - 180) * 0.65;
  const tailleHero = Math.max(28, Math.min(taille(64, 0.12, 160), Math.floor(placeTitre / (motLong * 0.76))));
  const hero = (
    <section style={{ background: '#0d0d0d', color: '#fff', minHeight: isPreview ? 620 : 'calc(100vh - 65px)', position: 'relative', display: 'flex', flexDirection: 'column', justifyContent: 'center', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: 0, backgroundImage: fondImage(config.photoHero), backgroundSize: 'cover', backgroundPosition: 'center', filter: 'brightness(0.22)' }} />
      <div style={{ ...dedans, ...colonnes(2), ...(isMobile ? {} : { gridTemplateColumns: 'minmax(min-content, 1fr) minmax(0, 1fr)' }), position: 'relative', width: '100%', padding: isMobile ? '60px 20px' : '80px 60px', alignItems: 'center', gap: isMobile ? 24 : 60 }}>
        <h1 className="vbi-fu" style={{ fontFamily: GROTESK, fontSize: tailleHero, fontWeight: 700, lineHeight: 0.9, letterSpacing: '-0.02em', whiteSpace: 'pre-line' }}>{config.sloganHero}</h1>
        <div>
          <p className="vbi-fu2" style={{ ...surtitre, letterSpacing: '0.25em', marginBottom: 28 }}>{config.sloganSub}</p>
          <p className="vbi-fu3" style={{ ...corps(15, 'rgba(255,255,255,0.7)'), marginBottom: 40, maxWidth: 420 }}>{config.descriptionCourte}</p>
          <div className="vbi-fu3" style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
            {btn(config.boutonMenuTexte, () => aller('menu'))}
            {btn(config.boutonTableTexte, () => aller('reservation'), true, '#ffffff')}
          </div>
        </div>
      </div>
    </section>
  );

  // ── Galerie ──
  const photos = config.photosGalerie.filter(u => u.trim());
  const grande = photos[3] || photos[0];
  const galerie = (
    <section>
      {photos.length > 0 && (
        <div style={colonnes(3)}>
          {photos.slice(0, 3).map((u, i) => <div key={i} className="vbi-zoom" style={{ height: isMobile ? 260 : 340 }}><Photo src={u} /></div>)}
        </div>
      )}
      <div style={colonnes(grande ? 2 : 1)}>
        {grande && <div className="vbi-zoom" style={{ height: isMobile ? 280 : 400 }}><Photo src={grande} /></div>}
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'flex-start', padding: isMobile ? '48px 20px' : '60px 80px', background: bloc }}>
          <p style={surtitre}>{config.galerieSurtitre} {config.nomBistro}</p>
          <h2 style={{ ...titre, fontSize: taille(22, 0.025, 32), marginBottom: 20 }}>{config.titreAPropos}</h2>
          {btn(config.boutonAProposTexte, () => aller('apropos'))}
        </div>
      </div>
    </section>
  );

  // ── À propos ──
  const apropos = (
    <section style={{ ...marge, overflow: 'hidden' }}>
      <div style={{ ...dedans, ...colonnes(2), gap: isMobile ? 56 : 80, alignItems: 'center' }}>
        <div className="vbi-rev vbi-g" style={{ position: 'relative', marginRight: isMobile ? 16 : 0 }}>
          <div className="vbi-zoom" style={{ aspectRatio: '3 / 4', background: bloc }}><Photo src={config.photoAPropos1} /></div>
          <div style={{ position: 'absolute', bottom: -24, right: isMobile ? -16 : -24, width: '45%', aspectRatio: '1 / 1', overflow: 'hidden', border: `4px solid ${cf}` }}><Photo src={config.photoAPropos2} /></div>
        </div>
        <div className="vbi-rev vbi-d" style={{ paddingRight: isMobile ? 0 : 20 }}>
          <p style={surtitre}>{config.histoireSurtitre}</p>
          <h2 style={{ ...titre, fontSize: taille(28, 0.03, 44), lineHeight: 1.15, marginBottom: 28 }}>{config.titreAPropos}</h2>
          <p style={{ ...corps(15), marginBottom: 36 }}>{config.descAPropos}</p>
          {btn(config.boutonSavoirTexte, () => (vue === 'apropos' ? defilerVers('vbi-pourquoi') : aller('apropos')))}
        </div>
      </div>
    </section>
  );

  // ── Spécialité ──
  const special = (
    <section style={{ background: bloc }}>
      <div className="vbi-rev" style={{ ...colonnes(3), minHeight: isMobile ? 0 : 560 }}>
        <div className="vbi-zoom" style={{ height: isMobile ? 300 : undefined }}><Photo src={config.photoSpecial1} /></div>
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center', padding: isMobile ? '48px 20px' : '60px 48px' }}>
          <p style={surtitre}>{config.specialSurtitre}</p>
          <h2 style={{ ...titre, fontSize: taille(18, 0.02, 26), lineHeight: 1.3, marginBottom: 20 }}>{config.titreSpecial}</h2>
          <p style={{ ...corps(14), marginBottom: 32 }}>{config.descSpecial}</p>
          {btn(config.boutonAProposTexte, () => aller('apropos'), true)}
        </div>
        <div className="vbi-zoom" style={{ height: isMobile ? 300 : undefined }}><Photo src={config.photoSpecial2} /></div>
      </div>
    </section>
  );

  // ── Menu ──
  const items = config.items;
  const categories = Array.from(new Set(items.map(i => i.categorie).filter(Boolean)));
  const cat = categories.includes(categorie) ? categorie : 'tous';
  const menu = items.length > 0 && (
    <section style={marge}>
      <div className="vbi-rev" style={dedans}>
        <div style={{ marginBottom: 56 }}>
          <p style={{ ...surtitre, marginBottom: 12 }}>{config.menuSurtitre}</p>
          <h2 style={{ ...titre, fontSize: taille(48, 0.08, 108), lineHeight: 0.9, letterSpacing: '-0.02em' }}>{config.menuTitre}</h2>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', marginBottom: 48, borderBottom: `1px solid ${voile(txt, '1a')}` }}>
          {['tous', ...categories].map(c => (
            <button key={c} type="button" aria-pressed={cat === c} onClick={() => setCategorie(c)} style={{ padding: petit ? '11px 14px' : '14px 24px', border: 'none', borderBottom: `2px solid ${cat === c ? ca : 'transparent'}`, cursor: 'pointer', fontFamily: GROTESK, fontSize: 12, fontWeight: 600, letterSpacing: '0.1em', background: cat === c ? ca : 'transparent', color: cat === c ? surCa : pale }}>
              {c === 'tous' ? 'TOUT LE MENU' : CATEGORIES_BISTRO[c] || c.toUpperCase()}
            </button>
          ))}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(280px, 100%), 1fr))', gap: 2 }}>
          {items.filter(i => cat === 'tous' || i.categorie === cat).map((item, i) => (
            <div key={i} className="vbi-carte" style={{ background: bloc, overflow: 'hidden' }}>
              {item.photo && <div className="vbi-zoom" style={{ height: 240 }}><Photo src={item.photo} alt={item.nom} /></div>}
              <div style={{ padding: '20px 24px' }}>
                <h3 style={{ ...titre, fontSize: 16, letterSpacing: '0.05em', marginBottom: 6 }}>{item.nom}</h3>
                <p style={{ fontSize: 13, color: pale, lineHeight: 1.5, marginBottom: 12 }}>{item.description}</p>
                <p style={{ fontFamily: GROTESK, fontSize: 18, fontWeight: 700, color: ca }}>{item.prix}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );

  // ── Pourquoi nous ──
  const pourquoi = config.caracteristiques.length > 0 && (
    <section id="vbi-pourquoi" style={{ background: bloc, ...marge }}>
      <div className="vbi-rev" style={{ ...dedans, ...colonnes(2), gap: isMobile ? 32 : 80, alignItems: 'center' }}>
        <div>
          <h2 style={{ ...titre, fontSize: taille(28, 0.035, 48), lineHeight: 1.1, marginBottom: 48 }}>{config.pourquoiTitre}</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
            {config.caracteristiques.map((c, i) => (
              <div key={i} style={{ display: 'flex', gap: 20, alignItems: 'flex-start' }}>
                <div aria-hidden="true" style={{ width: 52, height: 52, border: `1px solid ${voile(ca, '40')}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, flexShrink: 0 }}>{c.icone}</div>
                <p style={{ ...corps(14), lineHeight: 1.8, paddingTop: 4, minWidth: 0 }}>{c.texte}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="vbi-zoom" style={{ aspectRatio: '4 / 5' }}><Photo src={config.photoSpecial2} /></div>
      </div>
    </section>
  );

  // ── Formulaires ──
  const formulaire = (table: boolean) => {
    const champs: ChampFormulaire[] = table ? [
      { id: 'taille', type: 'select', label: 'Taille du groupe', options: INVITES, defaut: '2 invités', largeurPleine: true },
      { id: 'date', type: 'date', label: 'Date', requis: true },
      { id: 'heure', type: 'select', label: 'Heure', options: HEURES, defaut: HEURES[0] },
      { id: 'nom', type: 'text', label: 'Nom', requis: true, placeholder: 'Votre nom', largeurPleine: true },
      { id: 'email', type: 'email', label: 'Courriel', requis: true, placeholder: 'votre@email.ca' },
      { id: 'telephone', type: 'tel', label: 'Téléphone' },
    ] : [
      { id: 'prenom', type: 'text', label: 'Prénom', requis: true, placeholder: 'Prénom' },
      { id: 'nom', type: 'text', label: 'Nom', requis: true, placeholder: 'Nom' },
      { id: 'email', type: 'email', label: 'Courriel', requis: true, placeholder: 'Email', largeurPleine: true },
      { id: 'telephone', type: 'tel', label: 'Téléphone', placeholder: 'Téléphone', largeurPleine: true },
      { id: 'message', type: 'textarea', label: 'Message', requis: true, placeholder: 'Votre message...', largeurPleine: true },
    ];
    return (
      <AddonContactVitrine
        key={table ? 'table' : 'contact'}
        isMobile={petit}
        theme={{ primary: ca, primaryText: surCa, bg: bloc, secondary: bloc, text: txt, textDim: doux, border: voile(txt, '33'), fontTitre: GROTESK, fontTexte: INTER }}
        data={{
          titre: table ? config.reservationTitre : config.formulaireTitre,
          sousTitre: table ? config.reservationTexte : undefined,
          champs,
          boutonTexte: table ? config.reservationBouton : config.formulaireBouton,
          messageSuccesTitre: table ? 'DEMANDE ENVOYÉE' : 'MESSAGE ENVOYÉ',
          messageSuccesTexte: table ? 'Votre table n’est pas encore confirmée : nous vous contacterons.' : config.reponseTexte,
          endpoint: '/api/vitrines-contact',
          vendeurId: vid,
          templateId: 'vitrine-bistro',
          composerMessage: table ? f => ({
            sujet: 'Demande de réservation de table',
            message: `Demande de table : ${f.taille || '2 invités'}, le ${f.date} à ${f.heure || HEURES[0]}.`,
          }) : undefined,
        }}
      />
    );
  };

  // ── Réservation ──
  const reservation = (
    <section>
      <div style={{ ...colonnes(2), minHeight: isMobile ? 0 : 600 }}>
        <div style={{ position: 'relative', minHeight: isMobile ? 260 : 0 }}><Photo src={config.photoReservation} style={{ position: 'absolute', inset: 0, filter: 'brightness(0.7)' }} /></div>
        <div style={{ background: bloc, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: isMobile ? '40px 6px' : '60px 48px' }}>
          <p style={{ ...surtitre, marginBottom: 12, padding: '0 14px', textAlign: avecResa ? 'center' : 'left' }}>{config.reservationSurtitre}</p>
          {avecResa ? (
            <div style={{ textAlign: 'center', padding: '16px 14px 0' }}>
              <h2 style={{ ...titre, fontSize: taille(24, 0.025, 36), marginBottom: 12 }}>{config.reservationTitre}</h2>
              <p style={{ ...corps(13, pale), letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 32 }}>{config.reservationTexte}</p>
              {btn(config.reservationBouton, () => defilerVers('vbi-reserver'))}
            </div>
          ) : formulaire(true)}
        </div>
      </div>
      <AddonsReservationVitrine siteId={siteId} reservationActive={reservationActive} abonnementActif={abonnementActif}
        idReservation="vbi-reserver" idAbonnement="vbi-abonnements" theme={themeAddon}
        choix={{ label: 'Taille du groupe', options: INVITES }} />
    </section>
  );

  // ── Contact ──
  const adresseCarte = [config.adresse, config.ville].filter(x => x.trim()).join(', ');
  const carte = config.carteActive && config.adresse.trim() ? `https://maps.google.com/maps?q=${encodeURIComponent(adresseCarte)}&t=&z=15&ie=UTF8&iwloc=&output=embed` : '';
  const contact = (
    <section style={marge}>
      <div style={dedans}>
        <div style={{ marginBottom: 64 }}>
          <p style={{ ...surtitre, marginBottom: 12 }}>{config.contactSurtitre}</p>
          <h2 style={{ ...titre, fontSize: taille(34, 0.06, 80), lineHeight: 0.95, letterSpacing: '-0.02em' }}>{config.contactTitre}</h2>
        </div>
        <div style={{ ...colonnes(2), gap: isMobile ? 32 : 80 }}>
          <div style={{ overflowWrap: 'anywhere' }}>
            {config.horaires.length > 0 && (
              <div style={{ marginBottom: 40 }}>
                <h3 style={etiquette}>Heures d’ouverture</h3>
                {config.horaires.map((h, i) => <p key={i} style={{ fontSize: 14, color: doux, marginBottom: 8 }}>{h}</p>)}
              </div>
            )}
            <div style={{ marginBottom: 40 }}>
              <h3 style={etiquette}>Contact</h3>
              {config.telephone && <p style={{ marginBottom: 6 }}><a href={`tel:${config.telephone.replace(/[^0-9+]/g, '')}`} style={{ fontSize: 14, color: doux, textDecoration: 'none' }}>{config.telephone}</a></p>}
              {config.email && <p><a href={`mailto:${config.email}`} style={{ fontSize: 14, color: ca, textDecoration: 'none' }}>{config.email}</a></p>}
            </div>
            <div style={{ marginBottom: 40 }}>
              <h3 style={etiquette}>Localisation</h3>
              <p style={{ fontSize: 14, color: doux, letterSpacing: '0.04em', textTransform: 'uppercase', lineHeight: 1.8 }}>{config.adresse}<br />{config.ville}</p>
            </div>
            {carte && (
              <div style={{ height: 280 }}>
                <iframe src={carte} width="100%" height="100%" style={{ border: 0, display: 'block', filter: txt === '#ffffff' ? 'grayscale(1) invert(0.85)' : 'grayscale(1)' }} loading="lazy" referrerPolicy="no-referrer-when-downgrade" title="Localisation" />
              </div>
            )}
          </div>
          <div style={{ minWidth: 0 }}>{formulaire(false)}</div>
        </div>
      </div>
    </section>
  );

  const sections: Record<string, React.ReactNode> = { hero, galerie, apropos, special, menu, pourquoi, reservation, contact };

  // ── Pied de page ──
  const colonne = (nom: string) => <p style={{ fontFamily: GROTESK, fontSize: 11, fontWeight: 700, letterSpacing: '0.2em', textTransform: 'uppercase', marginBottom: 16, opacity: 0.6 }}>{nom}</p>;
  const reseaux = ([['facebook', '📘', 'Facebook'], ['twitter', '🐦', 'Twitter'], ['youtube', '📺', 'YouTube'], ['instagram', '📸', 'Instagram']] as const)
    .map(([cle, icone, nom]) => ({ cle, icone, nom, valeur: (config.reseaux?.[cle] || '').trim() }))
    .filter(x => x.valeur === '#' || lienWeb(x.valeur));
  const carreReseau: React.CSSProperties = { width: 36, height: 36, background: voile(surCa, '26'), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, textDecoration: 'none' };
  const pied = (
    <footer style={{ background: ca, color: surCa, padding: isMobile ? '44px 20px 28px' : '48px 60px', overflowWrap: 'anywhere' }}>
      <div style={{ ...dedans, display: 'grid', gridTemplateColumns: `repeat(${petit ? 1 : isMobile ? 2 : 4}, minmax(0, 1fr))`, gap: petit ? 32 : 48, marginBottom: 40 }}>
        <div>
          <p style={{ fontFamily: GROTESK, fontSize: 16, fontWeight: 700, letterSpacing: '0.15em', marginBottom: 12 }}>{config.nomBistro.toUpperCase()}</p>
          <div style={{ display: 'flex', gap: 12, marginTop: 16, flexWrap: 'wrap' }}>
            {reseaux.map(x => (x.valeur === '#'
              ? <span key={x.cle} role="img" aria-label={x.nom} style={carreReseau}>{x.icone}</span>
              : <a key={x.cle} href={lienWeb(x.valeur)} aria-label={x.nom} target="_blank" rel="noopener noreferrer" style={carreReseau}>{x.icone}</a>))}
          </div>
        </div>
        <div>
          {colonne('Navigation')}
          {liens.map(l => <button key={l.nom} type="button" onClick={l.clic} style={{ display: 'block', background: 'none', border: 'none', cursor: 'pointer', color: 'inherit', fontFamily: INTER, fontSize: 13, marginBottom: 8, opacity: 0.8 }}>{l.nom.charAt(0) + l.nom.slice(1).toLowerCase()}</button>)}
        </div>
        <div>
          {colonne('Adresse')}
          <p style={{ fontSize: 13, lineHeight: 1.8, opacity: 0.8 }}>{config.adresse}<br />{config.ville}</p>
        </div>
        <div><p style={{ fontSize: 13, lineHeight: 1.8, opacity: 0.8 }}>{config.descFooter}</p></div>
      </div>
      <div style={{ borderTop: `1px solid ${voile(surCa, '26')}`, paddingTop: 20, textAlign: 'center', fontFamily: GROTESK, fontSize: 12, letterSpacing: '0.08em', opacity: 0.7 }}>
        <p>© {new Date().getFullYear()} {config.nomBistro.toUpperCase()} — TOUS DROITS RÉSERVÉS</p>
        {!cacherBadge && <p style={{ marginTop: 8 }}>Propulsé par <strong>e-Vend Studio</strong></p>}
      </div>
    </footer>
  );

  return (
    <div ref={racine} className="vbi" style={{ position: 'relative', background: cf, color: txt, fontFamily: INTER, overflowX: 'clip', overflowWrap: 'break-word' }}>
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Inter:wght@300;400;500;600&display=swap" />
      {/* :where() = priorité nulle, pour ne pas écraser le style des add-ons */}
      <style>{`
        :where(.vbi) *, :where(.vbi) { box-sizing: border-box; margin: 0; padding: 0; }
        :where(.vbi) img { display: block; max-width: 100%; }
        .vbi [id^="vbi-"] { scroll-margin-top: 66px; }
        .vbi-rev { opacity: 0; transform: translateY(32px); transition: opacity .7s ease, transform .7s ease; }
        .vbi-rev.vbi-g { transform: translateX(-36px); } .vbi-rev.vbi-d { transform: translateX(36px); }
        .vbi-rev.vbi-vu { opacity: 1; transform: none; }
        @keyframes vbi-monte { from { opacity: 0; transform: translateY(24px); } to { opacity: 1; transform: none; } }
        .vbi-fu { animation: vbi-monte .9s cubic-bezier(.22,1,.36,1) both; }
        .vbi-fu2 { animation: vbi-monte .9s .15s cubic-bezier(.22,1,.36,1) both; }
        .vbi-fu3 { animation: vbi-monte .9s .28s cubic-bezier(.22,1,.36,1) both; }
        .vbi-zoom { overflow: hidden; } .vbi-zoom img { transition: transform .6s ease; } .vbi-zoom:hover img { transform: scale(1.05); }
        .vbi-carte { transition: transform .3s, box-shadow .3s; } .vbi-carte:hover { transform: translateY(-4px); box-shadow: 0 12px 32px rgba(0,0,0,0.4); }
        .vbi-btn { transition: filter .2s, transform .2s; } .vbi-btn:hover { filter: brightness(.88); transform: translateY(-1px); }
        .vbi-btn.vbi-contour:hover { background: #ffffff !important; color: #0d0d0d !important; filter: none; }
        .vbi-lien:hover { opacity: 1 !important; }
        .vbi select option { background: #ffffff; color: #111111; }
        ${txt === '#ffffff' ? '.vbi input[type=date] { color-scheme: dark; }' : ''}
        @media (prefers-reduced-motion: reduce) { .vbi-rev { opacity: 1; transform: none; transition: none; } .vbi-fu, .vbi-fu2, .vbi-fu3 { animation: none; } }
      `}</style>

      {/* ── NAVBAR ── */}
      <nav style={{ position: 'sticky', top: 0, zIndex: 100, background: cn, color: surCn, borderBottom: `1px solid ${voile(surCn, '0f')}`, padding: avecMenu ? '0 14px' : '0 40px' }}>
        <div style={{ maxWidth: 1400, margin: '0 auto', height: 64, display: 'flex', alignItems: 'stretch', justifyContent: 'space-between', gap: 20 }}>
          <button type="button" aria-label="Accueil" onClick={() => aller('accueil')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit', fontFamily: GROTESK, fontSize: 16, fontWeight: 700, letterSpacing: '0.15em', textAlign: 'left', lineHeight: 1.2, minWidth: 0 }}>
            {config.nomBistro.toUpperCase()}
          </button>
          {avecMenu ? (
            <button type="button" aria-label="Ouvrir le menu" aria-expanded={menuOuvert} onClick={() => setMenuOuvert(true)} style={{ background: 'none', border: 'none', fontSize: 24, cursor: 'pointer', color: 'inherit', width: 44, alignSelf: 'center', height: 44, flexShrink: 0 }}>☰</button>
          ) : (
            <div style={{ display: 'flex', alignItems: 'stretch', borderLeft: `1px solid ${voile(surCn, '14')}`, borderRight: `1px solid ${voile(surCn, '14')}` }}>
              {liens.map(l => <button key={l.nom} type="button" className="vbi-lien" onClick={l.clic} style={{ border: 'none', borderLeft: `1px solid ${voile(surCn, '14')}`, background: l.ici ? ca : 'transparent', color: l.ici ? surCa : 'inherit', opacity: l.ici ? 1 : 0.75, padding: '0 20px', cursor: 'pointer', fontFamily: GROTESK, fontSize: 12, fontWeight: 600, letterSpacing: '0.12em', whiteSpace: 'nowrap' }}>{l.nom}</button>)}
            </div>
          )}
          {!avecMenu && <div />}
        </div>
      </nav>

      {avecMenu && menuOuvert && (
        <>
          <div onClick={() => setMenuOuvert(false)} style={{ position: isPreview ? 'absolute' : 'fixed', inset: 0, background: 'rgba(0,0,0,.6)', zIndex: 200 }} />
          <div role="dialog" aria-modal="true" aria-label="Menu" style={{ position: isPreview ? 'absolute' : 'fixed', top: 0, right: 0, bottom: isPreview ? undefined : 0, minHeight: isPreview ? 520 : undefined, width: 'min(290px, 85%)', background: cn, color: surCn, padding: '70px 24px 32px', display: 'flex', flexDirection: 'column', zIndex: 201, overflowY: 'auto' }}>
            <button type="button" aria-label="Fermer le menu" onClick={() => setMenuOuvert(false)} style={{ position: 'absolute', top: 12, right: 12, width: 44, height: 44, background: 'none', border: 'none', fontSize: 22, cursor: 'pointer', color: 'inherit' }}>✕</button>
            {liens.map(l => (
              <button key={l.nom} type="button" onClick={l.clic} style={{ background: 'none', border: 'none', borderBottom: `1px solid ${voile(surCn, '1a')}`, textAlign: 'left', padding: '15px 0', fontFamily: GROTESK, fontSize: 14, fontWeight: 600, letterSpacing: '0.12em', color: l.ici ? ca : 'inherit', cursor: 'pointer' }}>{l.nom}</button>
            ))}
            <div style={{ marginTop: 22, display: 'grid' }}>{btn(config.boutonTableTexte, () => aller('reservation'))}</div>
          </div>
        </>
      )}

      {/* ── CONTENU ── */}
      {vue === 'accueil' && [...config.sections].filter(s => s.actif).sort((a, b) => a.ordre - b.ordre).map(s => <div key={s.id}>{sections[s.id]}</div>)}
      {vue === 'apropos' && <>{apropos}{pourquoi}</>}
      {vue === 'menu' && menu}
      {vue === 'reservation' && reservation}
      {vue === 'contact' && contact}

      {pubActive && !!vid && (
        <AddonPubSponsor theme={themeAddon}
          data={{ siteId: vid, gestionnaireId: vid, pubActive, categorieSite: 'general', titreLabel: 'Nos partenaires' }} />
      )}
      {!!vid && (
        <div style={{ padding: isMobile ? '0 20px' : '0 60px' }}>
          <div style={dedans}>
            <BoutiqueInfolettre gestionnaireId={vid} couleur={ca}
              theme={{ titre: txt, doux, bord: voile(txt, '1a'), champFond: '#ffffff', champBord: voile(ca, '88'), champTexte: '#111111', boutonTexte: surCa }} />
          </div>
        </div>
      )}
      {pied}
    </div>
  );
}