// src/templates/TemplateGameRetro.tsx
// e-Vend Studio — Template « Game Rétro » (vitrine-gameretro)
// Vitrine d'un magasin de jeux rétro : pixels, néon, cartouches, table des scores.
// Tous les dessins sont originaux (aucun personnage, logo ou nom de jeu existant).
// Adapté au téléphone (menu hamburger).
// Add-ons branchés ici : Contact, Pub sponsor, « Cacher Propulsé par », Infolettre.

import { useEffect, useState } from 'react';
import AddonContactVitrine from '../addons/contact/AddonContactVitrine';
import AddonPubSponsor from '../addons/pub-sponsor/AddonPubSponsor';
import AddonsReservationVitrine, { PropsReservationVitrine } from '../addons/vitrine/AddonsReservationVitrine';
import BoutiqueInfolettre from '../components/BoutiqueInfolettre';
import { completer, texteSur, useCacherBadge, useLargeur, voile } from './communVitrine';

// ─── TYPES ────────────────────────────────────────────────────────────────────

export type SpriteRetro = 'manette' | 'fusee' | 'robot' | 'soucoupe' | 'heros' | 'piece' | 'coeur' | 'etoile' | 'cartouche';
export interface RayonJeu { nom: string; desc: string; icone: SpriteRetro; }
export interface ArticleJeu { nom: string; rayon: string; etat: string; prix: string; photo: string; }
export interface ServiceJeu { nom: string; desc: string; prix: string; }
export interface HoraireJeu { jour: string; heures: string; }
export type SectionJeu = 'vedettes' | 'rayons' | 'services' | 'apropos' | 'visite' | 'contact';

export interface ConfigGameRetro {
  nom: string;
  surtitre: string;
  titreLigne1: string;
  titreLigne2: string;
  slogan: string;
  boutonStart: string;
  titreRayons: string;
  rayons: RayonJeu[];
  titreVedettes: string;
  articles: ArticleJeu[];
  noteArticles: string;
  titreServices: string;
  services: ServiceJeu[];
  titreApropos: string;
  apropos: string;
  titreVisite: string;
  horaires: HoraireJeu[];
  adresse: string;
  telephone: string;
  courriel: string;
  titreContact: string;
  texteContact: string;
  couleurFond: string;
  couleurPrimaire: string;
  couleurSecondaire: string;
  couleurAccent: string;
  lignesEcran: boolean;
  animations: boolean;
  sections: Record<SectionJeu, boolean>;
}

// ─── CONTENU PAR DÉFAUT (démo, magasin et jeux fictifs) ───────────────────────

export const CONFIG_GAMERETRO_DEFAUT: ConfigGameRetro = {
  nom: 'Niveau Bonus',
  surtitre: 'Votre magasin de jeux d’une autre époque',
  titreLigne1: 'JEUX',
  titreLigne2: 'RÉTRO',
  slogan: 'Consoles, cartouches et souvenirs. Achat, vente et réparation.',
  boutonStart: 'START',
  titreRayons: 'Choisissez votre niveau',
  rayons: [
    { nom: 'Consoles', desc: 'Testées et nettoyées', icone: 'manette' },
    { nom: 'Jeux', desc: 'Cartouches et disques', icone: 'cartouche' },
    { nom: 'Accessoires', desc: 'Manettes, câbles, étuis', icone: 'piece' },
    { nom: 'Collection', desc: 'Les raretés', icone: 'etoile' },
  ],
  titreVedettes: 'Arrivages',
  articles: [
    { nom: 'Console 8 bits', rayon: 'Consoles', etat: 'Usagé · testé', prix: '89 $', photo: '' },
    { nom: 'Galaxie 3000', rayon: 'Jeux', etat: 'Très bon état', prix: '25 $', photo: '' },
    { nom: 'La Quête du Phare', rayon: 'Jeux', etat: 'Avec boîte', prix: '40 $', photo: '' },
    { nom: 'Manette classique', rayon: 'Accessoires', etat: 'Neuf', prix: '19 $', photo: '' },
    { nom: 'Turbo Castor', rayon: 'Collection', etat: 'Rare', prix: '120 $', photo: '' },
    { nom: 'Console portable', rayon: 'Consoles', etat: 'Remise à neuf', prix: '110 $', photo: '' },
  ],
  noteArticles: 'Articles d’exemple. Vente en magasin : écrivez-nous pour vérifier la disponibilité.',
  titreServices: 'Table des services',
  services: [
    { nom: 'Rachat de jeux', desc: 'Apportez vos boîtes, on les évalue sur place.', prix: 'Gratuit' },
    { nom: 'Nettoyage de console', desc: 'Contacts, boîtier et essai complet.', prix: '25 $' },
    { nom: 'Réparation de manette', desc: 'Boutons, câble, croix directionnelle.', prix: '20 $' },
  ],
  titreApropos: 'Le mot du patron',
  apropos: 'Salut, voyageur ! Ici, chaque cartouche a une histoire. On les teste avant de les mettre sur la tablette, et on prend le temps de jaser.',
  titreVisite: 'Continuer ?',
  horaires: [
    { jour: 'Lundi et mardi', heures: 'Fermé' },
    { jour: 'Mercredi au vendredi', heures: '11 h – 19 h' },
    { jour: 'Samedi et dimanche', heures: '10 h – 17 h' },
  ],
  adresse: '',
  telephone: '',
  courriel: '',
  titreContact: 'Envoyez-nous un message',
  texteContact: 'Un jeu que vous cherchez ? Une collection à vendre ? Écrivez-nous.',
  couleurFond: '#0b0722',
  couleurPrimaire: '#ff3b4e',
  couleurSecondaire: '#2fa8ff',
  couleurAccent: '#ffd23f',
  lignesEcran: true,
  animations: true,
  sections: { vedettes: true, rayons: true, services: true, apropos: true, visite: true, contact: true },
};

export const completerGameRetro = (c: any): ConfigGameRetro => completer(CONFIG_GAMERETRO_DEFAUT, c);

const PIXEL = "'Silkscreen', 'Courier New', monospace";
const ECRAN = "'VT323', 'Courier New', monospace";

// ─── DESSINS EN PIXELS (originaux) ────────────────────────────────────────────
// 1 = couleur principale, 2 = secondaire, 3 = accent, 4 = blanc, 5 = foncé

export const SPRITES: Record<SpriteRetro, string[]> = {
  manette: [
    '...5555555555...',
    '.55444444444455.',
    '5444444444444445',
    '5444544444411445',
    '5445554444411445',
    '5444544443344225',
    '5444444443344225',
    '5444445555444445',
    '5444455..5544445',
    '.54455....55445.',
    '..555......555..',
  ],
  fusee: [
    '.....44.....', '....4444....', '...444444...', '...442244...', '...422224...', '...442244...', '...444444...',
    '..14444441..', '.1144444411.', '11.444444.11', '....3333....', '.....33.....',
  ],
  robot: [
    '.....3.....', '.....5.....', '..2222222..', '.222222222.', '.244222442.', '.245222452.', '.222222222.',
    '.225555522.', '..2222222..', '..2.....2..', '.22.....22.',
  ],
  soucoupe: [
    '......4444......', '.....422224.....', '....42222224....', '..111111111111..', '1131113111311131', '..111111111111..', '....5......5....', '...5........5...',
  ],
  heros: [
    '...3333...', '..333333..', '..344443..', '..354453..', '...4444...', '..222222..', '.22222222.', '4.222222.4', '..552255..', '..22..22..', '..11..11..', '.111..111.',
  ],
  piece: ['..3333..', '.344443.', '34433443', '34433443', '34433443', '34433443', '.344443.', '..3333..'],
  coeur: ['.11...11.', '1111.1111', '111111111', '111111111', '.1111111.', '..11111..', '...111...', '....1....'],
  etoile: ['....3....', '...333...', '...333...', '333333333', '.3333333.', '..33333..', '.333.333.', '.33...33.', '3.......3'],
  cartouche: [
    '.5555555555.', '522222222225', '524444444425', '524111111425', '524133331425', '524111111425', '524444444425', '522222222225', '522222222225', '555555555555', '.5.5.5.5.5..',
  ],
};

export function Sprite({ nom, couleurs, taille }: { nom: SpriteRetro; couleurs: [string, string, string]; taille: number }) {
  const lignes = SPRITES[nom] || SPRITES.etoile;
  const l = Math.max(...lignes.map(x => x.length));
  const teintes: Record<string, string> = { '1': couleurs[0], '2': couleurs[1], '3': couleurs[2], '4': '#f4f4ff', '5': '#3b3560' };
  return (
    <svg width={taille} height={(taille * lignes.length) / l} viewBox={`0 0 ${l} ${lignes.length}`} shapeRendering="crispEdges" aria-hidden="true" style={{ display: 'block' }}>
      {lignes.map((ligne, y) => ligne.split('').map((p, x) => teintes[p] ? <rect key={`${x}-${y}`} x={x} y={y} width="1.02" height="1.02" fill={teintes[p]} /> : null))}
    </svg>
  );
}

const ETOILES = [[20, 30, 2], [90, 140, 1], [150, 60, 1], [210, 190, 2], [260, 20, 1], [300, 110, 1], [45, 220, 1], [180, 250, 2]]
  .map(([x, y, r]) => `radial-gradient(${r}px ${r}px at ${x}px ${y}px, rgba(255,255,255,.8), transparent)`).join(',');

// ─── COMPOSANT ────────────────────────────────────────────────────────────────

interface Props extends PropsReservationVitrine {
  config?: Partial<ConfigGameRetro>;
  vendeurId?: number;
  pubActive?: boolean;
  isPreview?: boolean;
}

export default function TemplateGameRetro({ config: partiel, vendeurId, pubActive, isPreview, siteId, reservationActive, abonnementActif }: Props) {
  const c = completerGameRetro(partiel);
  const fond = c.couleurFond, c1 = c.couleurPrimaire, c2 = c.couleurSecondaire, c3 = c.couleurAccent;
  const couleurs: [string, string, string] = [c1, c2, c3];
  const texte = '#eef0ff', doux = '#b9b6e0';

  const { racine, largeur } = useLargeur();
  const mobile = largeur < 760;
  const cacherBadge = useCacherBadge(vendeurId);
  const [menuOuvert, setMenuOuvert] = useState(false);
  const [rayon, setRayon] = useState('');
  const [score, setScore] = useState(0);
  const [attrapes, setAttrapes] = useState<Record<number, number>>({});

  useEffect(() => {
    if (!menuOuvert) return;
    const clavier = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenuOuvert(false); };
    window.addEventListener('keydown', clavier);
    return () => window.removeEventListener('keydown', clavier);
  }, [menuOuvert]);

  const rayons = c.rayons.filter(r => r.nom);
  const choisi = rayons.some(r => r.nom === rayon) ? rayon : '';
  const articles = c.articles.filter(a => a.nom);
  const montres = choisi ? articles.filter(a => a.rayon === choisi) : articles;
  const services = c.services.filter(s => s.nom);
  const horaires = c.horaires.filter(h => h.jour);
  const adresse = c.adresse.trim();

  const voir: Record<SectionJeu, boolean> = {
    rayons: c.sections.rayons && rayons.length > 0,
    vedettes: c.sections.vedettes && articles.length > 0,
    services: c.sections.services && services.length > 0,
    apropos: c.sections.apropos && !!c.apropos.trim(),
    visite: c.sections.visite && (horaires.length > 0 || !!adresse || !!c.telephone || !!c.courriel),
    contact: c.sections.contact,
  };
  const menu = ([
    ['rayons', 'Rayons'], ['vedettes', c.titreVedettes], ['services', 'Services'], ['visite', 'Nous voir'], ['contact', 'Contact'],
  ] as [SectionJeu, string][]).filter(([id]) => voir[id]) as [string, string][];
  menu.splice(Math.max(0, menu.length - (voir.contact ? 1 : 0)), 0, ...([...(reservationActive ? [['reserver', 'Réserver']] : []), ...(abonnementActif ? [['abonnements', 'Abonnements']] : [])] as [string, string][]));

  const allerA = (id: string) => {
    setMenuOuvert(false);
    racine.current?.querySelector(`#gr-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const premiere = voir.rayons ? 'rayons' : voir.vedettes ? 'vedettes' : voir.services ? 'services' : 'contact';

  const section = (id: SectionJeu, titre: string, contenu: React.ReactNode) => (
    <section id={`gr-${id}`} style={{ padding: mobile ? '40px 14px' : '64px 24px' }}>
      <div style={{ maxWidth: 1040, margin: '0 auto' }}>
        <h2 className="gr-titre">{titre}</h2>
        {contenu}
      </div>
    </section>
  );

  // Les trois dessins qui flottent dans l'accueil : un clic = des points
  const volants: { nom: SpriteRetro; taille: number; style: React.CSSProperties; points: number }[] = [
    { nom: 'soucoupe', taille: mobile ? 56 : 104, style: { top: mobile ? 14 : 60, left: mobile ? 10 : '8%' }, points: 150 },
    { nom: 'fusee', taille: mobile ? 34 : 66, style: { top: mobile ? 10 : 90, right: mobile ? 12 : '9%' }, points: 100 },
    { nom: 'robot', taille: mobile ? 36 : 72, style: { bottom: mobile ? 16 : 90, left: mobile ? 12 : '13%' }, points: 200 },
    { nom: 'manette', taille: mobile ? 72 : 138, style: { bottom: mobile ? 16 : 80, right: mobile ? 10 : '8%' }, points: 50 },
  ];

  const tailleTitre = Math.max(34, Math.min(128, (largeur - 28) / (Math.max(c.titreLigne1.length, c.titreLigne2.length, 5) * 0.9)));

  return (
    <div ref={racine} className={`gr${c.animations ? ' gr-anime' : ''}`} style={{ position: 'relative', background: fond, color: texte, fontFamily: ECRAN, fontSize: 20, lineHeight: 1.35, overflowX: 'clip', minHeight: isPreview ? undefined : '100vh', overflowWrap: 'break-word' }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Silkscreen:wght@700&family=VT323&display=swap');
        .gr *, .gr *::before, .gr *::after { box-sizing: border-box; }
        .gr a { color: ${c2}; }
        .gr section { scroll-margin-top: 60px; }
        .gr-titre { margin: 0 0 28px; text-align: center; font: 700 ${mobile ? 19 : 27}px/1.4 ${PIXEL}; color: ${c3}; text-shadow: 3px 3px 0 ${c1}; text-transform: uppercase; }
        .gr button.gr-nav { background: none; border: none; color: ${texte}; font: 700 11px ${PIXEL}; padding: ${mobile ? '16px 14px' : '10px 9px'}; cursor: pointer; text-transform: uppercase; text-align: left; }
        .gr button.gr-nav:hover, .gr button.gr-nav:focus-visible { color: ${c3}; }
        .gr button.gr-btn { background: ${c1}; color: ${texteSur(c1)}; border: none; box-shadow: 0 6px 0 ${voile(c1, '66')}, inset 0 0 0 3px rgba(255,255,255,.35); font: 700 14px ${PIXEL}; padding: 14px 26px; cursor: pointer; text-transform: uppercase; }
        .gr button.gr-btn:active { transform: translateY(4px); box-shadow: 0 2px 0 ${voile(c1, '66')}; }
        .gr button.gr-btn2 { background: transparent; color: ${c2}; box-shadow: inset 0 0 0 3px ${c2}; }
        .gr button.gr-volant { position: absolute; background: none; border: none; padding: 6px; cursor: crosshair; }
        .gr button.gr-rayon { background: ${voile(c2, '14')}; border: 3px solid ${voile(c2, '55')}; color: ${texte}; font-family: ${ECRAN}; font-size: 19px; padding: 18px 10px; cursor: pointer; display: flex; flex-direction: column; align-items: center; gap: 10px; min-width: 0; }
        .gr button.gr-rayon:hover { border-color: ${c2}; }
        .gr button.gr-rayon[aria-pressed="true"] { border-color: ${c3}; background: ${voile(c3, '22')}; box-shadow: 0 0 18px ${voile(c3, '66')}; }
        .gr-carte { background: linear-gradient(180deg, #2b2650, #1b1738); border: 3px solid #4a4380; border-radius: 12px 12px 4px 4px; padding: 10px 10px 14px; display: flex; flex-direction: column; min-width: 0; transition: transform .15s, border-color .15s; }
        .gr-carte:hover { transform: translateY(-6px); border-color: ${c2}; }
        .gr-contact .evend-addon-contact > div { background: ${voile(c2, '10')}; border: 3px solid ${voile(c2, '55')} !important; }
        .gr-contact .evend-addon-contact .ea-inp { border-radius: 0 !important; font-family: ${ECRAN}; font-size: 20px; border: 2px solid ${voile(c2, '77')} !important; }
        .gr-contact .evend-addon-contact .ea-label { font-size: 13px; }
        .gr-contact .evend-addon-contact .ea-btn { font-family: ${PIXEL}; font-size: 13px; border-radius: 0 !important; background: ${c1} !important; color: ${texteSur(c1)} !important; }
        .gr-anime button.gr-volant { animation: grFlotte 3.6s ease-in-out infinite; }
        .gr-anime button.gr-volant:nth-of-type(2n) { animation-delay: -1.8s; }
        .gr-anime .gr-clignote { animation: grClignote 1.1s steps(1) infinite; }
        .gr-anime .gr-sol { animation: grSol 1.4s linear infinite; }
        .gr-anime .gr-touche { animation: grTouche .35s steps(4); }
        @keyframes grFlotte { 50% { transform: translateY(-14px); } }
        @keyframes grClignote { 50% { opacity: 0; } }
        @keyframes grSol { to { background-position: 0 40px, 0 40px; } }
        @keyframes grTouche { 50% { filter: brightness(3); transform: scale(1.35) rotate(12deg); } }
        @media (prefers-reduced-motion: reduce) { .gr * { animation: none !important; transition: none !important; } }
      `}</style>

      {c.lignesEcran && <div aria-hidden="true" style={{ position: 'absolute', inset: 0, zIndex: 400, pointerEvents: 'none', background: 'repeating-linear-gradient(0deg, rgba(0,0,0,.18) 0 1px, transparent 1px 3px)' }} />}

      {/* ── BARRE DU HAUT ── */}
      <header style={{ position: isPreview ? 'relative' : 'sticky', top: 0, zIndex: 300, background: fond, borderBottom: `3px solid ${c2}` }}>
        <div style={{ maxWidth: 1100, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, padding: mobile ? '9px 12px' : '8px 20px' }}>
          <button type="button" onClick={() => allerA('accueil')} style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'none', border: 'none', cursor: 'pointer', color: texte, padding: 0, minWidth: 0 }}>
            <span style={{ flexShrink: 0 }}><Sprite nom="coeur" couleurs={couleurs} taille={22} /></span>
            <span style={{ font: `700 ${mobile ? 13 : 15}px ${PIXEL}`, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', textTransform: 'uppercase' }}>{c.nom}</span>
          </button>
          {mobile
            ? <button type="button" aria-label={menuOuvert ? 'Fermer le menu' : 'Ouvrir le menu'} aria-expanded={menuOuvert} onClick={() => setMenuOuvert(o => !o)} style={{ background: 'none', border: `2px solid ${c3}`, color: c3, fontSize: 18, padding: '4px 12px', cursor: 'pointer', flexShrink: 0 }}>{menuOuvert ? '✕' : '☰'}</button>
            : <nav aria-label="Menu" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'flex-end' }}>{menu.map(([id, nom]) => <button key={id} type="button" className="gr-nav" onClick={() => allerA(id)}>{nom}</button>)}</nav>}
        </div>
        {mobile && menuOuvert && (
          <nav aria-label="Menu" style={{ display: 'flex', flexDirection: 'column', borderTop: `1px solid ${voile(c2, '55')}` }}>
            {menu.map(([id, nom]) => <button key={id} type="button" className="gr-nav" onClick={() => allerA(id)}>▶ {nom}</button>)}
          </nav>
        )}
      </header>

      {/* ── ACCUEIL ── */}
      <section id="gr-accueil" style={{ position: 'relative', overflow: 'hidden', textAlign: 'center', backgroundImage: ETOILES, backgroundSize: '320px 280px' }}>
        <div aria-hidden="true" style={{ display: 'flex', justifyContent: 'space-between', gap: 8, padding: '10px 14px', font: `700 ${mobile ? 10 : 12}px ${PIXEL}`, color: c1 }}>
          <span>1UP <span style={{ color: texte }}>{String(score).padStart(6, '0')}</span></span>
          <span>RECORD <span style={{ color: texte }}>{String(Math.max(20000, score)).padStart(6, '0')}</span></span>
          <span style={{ color: c2 }}>♥♥♥</span>
        </div>

        <div style={{ position: 'relative', padding: mobile ? '104px 14px 150px' : '60px 24px 190px', minHeight: mobile ? 520 : 580 }}>
          {/* Sol quadrillé en perspective */}
          <div aria-hidden="true" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 170, overflow: 'hidden', perspective: 220, borderTop: `2px solid ${c2}` }}>
            <div className="gr-sol" style={{ position: 'absolute', left: '-60%', right: '-60%', top: 0, height: 360, transform: 'rotateX(62deg)', transformOrigin: 'top', backgroundImage: `linear-gradient(${voile(c2, '88')} 2px, transparent 2px), linear-gradient(90deg, ${voile(c2, '88')} 2px, transparent 2px)`, backgroundSize: '40px 40px' }} />
          </div>

          {volants.map((v, i) => (
            <button key={i} type="button" className="gr-volant" style={v.style} aria-label={`Attraper (${v.points} points)`}
              onClick={() => { setScore(s => Math.min(999999, s + v.points)); setAttrapes(a => ({ ...a, [i]: (a[i] || 0) + 1 })); }}>
              <span key={attrapes[i] || 0} className={attrapes[i] ? 'gr-touche' : undefined} style={{ display: 'block' }}><Sprite nom={v.nom} couleurs={couleurs} taille={v.taille} /></span>
            </button>
          ))}

          <div style={{ position: 'relative', maxWidth: 760, margin: '0 auto' }}>
            {c.surtitre && <p style={{ margin: '0 0 18px', font: `700 ${mobile ? 12 : 16}px/1.5 ${PIXEL}`, textTransform: 'uppercase' }}>{c.surtitre}</p>}
            <h1 style={{ margin: 0, fontFamily: PIXEL, fontWeight: 700, fontSize: tailleTitre, lineHeight: 1.1, textTransform: 'uppercase' }}>
              <span style={{ display: 'block', color: c1, textShadow: `0 6px 0 ${voile(c1, '55')}, 0 0 24px ${c1}` }}>{c.titreLigne1}</span>
              <span style={{ display: 'block', color: c2, textShadow: `0 6px 0 ${voile(c2, '55')}, 0 0 24px ${c2}` }}>{c.titreLigne2}</span>
            </h1>
            {c.slogan && <p style={{ margin: '22px auto 0', maxWidth: 520, fontSize: mobile ? 21 : 25 }}>{c.slogan}</p>}
            <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: 14, marginTop: 28 }}>
              <button type="button" className="gr-btn" onClick={() => allerA(premiere)}>▶ {c.boutonStart}</button>
              {voir.contact && <button type="button" className="gr-btn gr-btn2" onClick={() => allerA('contact')}>Nous écrire</button>}
            </div>
            <p aria-hidden="true" className="gr-clignote" style={{ margin: '26px 0 0', font: `700 11px ${PIXEL}`, color: c3 }}>APPUYEZ SUR {c.boutonStart.toUpperCase()}</p>
          </div>
        </div>
      </section>

      {/* ── RAYONS ── */}
      {voir.rayons && section('rayons', c.titreRayons, (
        <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'repeat(2, minmax(0, 1fr))' : `repeat(${Math.min(4, rayons.length)}, minmax(0, 1fr))`, gap: mobile ? 10 : 16 }}>
          {rayons.map((r, i) => (
            <button key={i} type="button" className="gr-rayon" aria-pressed={choisi === r.nom}
              onClick={() => { const suivant = choisi === r.nom ? '' : r.nom; setRayon(suivant); if (suivant && voir.vedettes) allerA('vedettes'); }}>
              <span style={{ height: 56, display: 'flex', alignItems: 'center' }}><Sprite nom={r.icone} couleurs={couleurs} taille={54} /></span>
              <span style={{ font: `700 ${mobile ? 11 : 13}px/1.4 ${PIXEL}`, color: c3, textTransform: 'uppercase' }}>{r.nom}</span>
              {r.desc && <span style={{ color: doux }}>{r.desc}</span>}
            </button>
          ))}
        </div>
      ))}

      {/* ── ARTICLES EN VEDETTE ── */}
      {voir.vedettes && section('vedettes', c.titreVedettes, (
        <>
          {choisi && (
            <p style={{ textAlign: 'center', margin: '0 0 18px' }}>
              Rayon : <strong style={{ color: c3 }}>{choisi}</strong>{' '}
              <button type="button" className="gr-nav" onClick={() => setRayon('')}>✕ Tout voir</button>
            </p>
          )}
          {montres.length === 0 && <p style={{ textAlign: 'center', color: doux }}>Rien dans ce rayon pour le moment. Écrivez-nous !</p>}
          <div style={{ display: 'grid', gridTemplateColumns: `repeat(auto-fill, minmax(${mobile ? 145 : 210}px, 1fr))`, gap: mobile ? 12 : 20 }}>
            {montres.map((a, i) => (
              <article key={`${choisi}-${i}`} className="gr-carte">
                <div aria-hidden="true" style={{ height: 6, margin: '0 22% 10px', background: 'repeating-linear-gradient(90deg, #6b63a8 0 6px, transparent 6px 10px)' }} />
                <div style={{ aspectRatio: '1', background: fond, border: `3px solid ${c2}`, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                  {a.photo
                    ? <img src={a.photo} alt={a.nom} loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    : <Sprite nom={rayons.find(r => r.nom === a.rayon)?.icone || 'cartouche'} couleurs={couleurs} taille={mobile ? 66 : 96} />}
                </div>
                <h3 style={{ margin: '12px 0 6px', font: `700 ${mobile ? 11 : 13}px/1.4 ${PIXEL}`, textTransform: 'uppercase' }}>{a.nom}</h3>
                {a.etat && <p style={{ margin: 0, color: doux, fontSize: 18 }}>{a.etat}</p>}
                <div style={{ marginTop: 'auto', paddingTop: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: 6 }}>
                  <strong style={{ color: c3, fontSize: 28 }}>{a.prix}</strong>
                  {voir.contact && <button type="button" className="gr-nav" style={{ padding: '8px 0', color: c2 }} onClick={() => allerA('contact')}>Demander ▶</button>}
                </div>
              </article>
            ))}
          </div>
          {c.noteArticles && <p style={{ textAlign: 'center', color: doux, fontSize: 18, margin: '22px 0 0' }}>{c.noteArticles}</p>}
        </>
      ))}

      {/* ── SERVICES (TABLE DES SCORES) ── */}
      {voir.services && section('services', c.titreServices, (
        <ol style={{ listStyle: 'none', margin: '0 auto', padding: 0, maxWidth: 760, border: `3px solid ${c1}`, boxShadow: `0 0 22px ${voile(c1, '55')}` }}>
          {services.map((s, i) => (
            <li key={i} style={{ display: 'flex', alignItems: 'center', gap: mobile ? 10 : 18, padding: mobile ? 12 : '16px 20px', borderTop: i ? `2px dashed ${voile(c2, '55')}` : 'none' }}>
              <span aria-hidden="true" style={{ font: `700 ${mobile ? 11 : 13}px ${PIXEL}`, color: couleurs[i % 3], width: mobile ? 30 : 48, flexShrink: 0 }}>{i + 1}{i ? 'E' : 'ER'}</span>
              <span style={{ flex: 1, minWidth: 0 }}>
                <strong style={{ display: 'block', font: `700 ${mobile ? 11 : 13}px/1.4 ${PIXEL}`, textTransform: 'uppercase' }}>{s.nom}</strong>
                {s.desc && <span style={{ display: 'block', color: doux }}>{s.desc}</span>}
              </span>
              {s.prix && <strong style={{ color: c3, fontSize: mobile ? 22 : 28, whiteSpace: 'nowrap' }}>{s.prix}</strong>}
            </li>
          ))}
        </ol>
      ))}

      {/* ── MOT DU PATRON (boîte de dialogue) ── */}
      {voir.apropos && section('apropos', c.titreApropos, (
        <div style={{ maxWidth: 760, margin: '0 auto', display: 'flex', flexDirection: mobile ? 'column' : 'row', alignItems: 'center', gap: 22 }}>
          <div style={{ flexShrink: 0 }}><Sprite nom="heros" couleurs={couleurs} taille={mobile ? 84 : 120} /></div>
          <div style={{ flex: 1, border: `4px solid ${texte}`, borderRadius: 10, padding: mobile ? 16 : 22, background: '#00000066', fontSize: mobile ? 21 : 24, whiteSpace: 'pre-line' }}>
            {c.apropos} <span aria-hidden="true" className="gr-clignote">▼</span>
          </div>
        </div>
      ))}

      {/* ── NOUS VOIR ── */}
      {voir.visite && section('visite', c.titreVisite, (
        <div style={{ display: 'grid', gridTemplateColumns: mobile || !horaires.length || !(adresse || c.telephone || c.courriel) ? 'minmax(0, 1fr)' : 'repeat(2, minmax(0, 1fr))', gap: 20, maxWidth: 860, margin: '0 auto' }}>
          {horaires.length > 0 && (
            <div style={{ border: `3px solid ${voile(c2, '77')}`, padding: 18 }}>
              <h3 style={{ margin: '0 0 12px', font: `700 13px ${PIXEL}`, color: c2 }}>HEURES</h3>
              {horaires.map((h, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, padding: '6px 0', borderTop: i ? '1px dashed #ffffff33' : 'none' }}>
                  <span>{h.jour}</span><span style={{ color: c3, textAlign: 'right' }}>{h.heures}</span>
                </div>
              ))}
            </div>
          )}
          {(adresse || c.telephone || c.courriel) && (
            <div style={{ border: `3px solid ${voile(c2, '77')}`, padding: 18, lineHeight: 2 }}>
              <h3 style={{ margin: '0 0 12px', font: `700 13px ${PIXEL}`, color: c2 }}>NOUS TROUVER</h3>
              {adresse && <div>⌂ <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(adresse)}`} target="_blank" rel="noopener noreferrer">{adresse}</a></div>}
              {c.telephone && <div>☎ <a href={`tel:${c.telephone.replace(/[^\d+]/g, '')}`}>{c.telephone}</a></div>}
              {c.courriel && <div>✉ <a href={`mailto:${c.courriel}`}>{c.courriel}</a></div>}
            </div>
          )}
        </div>
      ))}

      {/* ── CONTACT ── */}
      {voir.contact && section('contact', c.titreContact, (
        <div style={{ maxWidth: 720, margin: '0 auto' }}>
          {c.texteContact && <p style={{ textAlign: 'center', margin: '0 0 20px', color: doux }}>{c.texteContact}</p>}
          <div className="gr-contact">
            <AddonContactVitrine
              isMobile={mobile}
              theme={{ primary: c2, bg: 'transparent', text: texte, textDim: doux, border: voile(c2, '55'), fontTitre: ECRAN, fontTexte: ECRAN, taille: 'grand' }}
              data={{
                titre: 'Joueur 1, à vous !',
                champs: [
                  { id: 'nom', type: 'text', label: 'Nom', requis: true },
                  { id: 'email', type: 'email', label: 'Courriel', requis: true },
                  { id: 'telephone', type: 'tel', label: 'Téléphone' },
                  { id: 'sujet', type: 'text', label: 'Sujet' },
                  { id: 'message', type: 'textarea', label: 'Message', requis: true, largeurPleine: true },
                ],
                boutonTexte: 'Envoyer ▶',
                messageSuccesTitre: 'Niveau réussi !',
                messageSuccesTexte: 'Votre message est envoyé. Nous vous répondons dès que possible.',
                endpoint: '/api/vitrines-contact',
                vendeurId: vendeurId || 0,
                templateId: 'vitrine-gameretro',
              }}
            />
          </div>
        </div>
      ))}

      {/* ── RÉSERVATION ET ABONNEMENT (add-ons) ── */}
      <AddonsReservationVitrine siteId={siteId} reservationActive={reservationActive} abonnementActif={abonnementActif}
        idReservation="gr-reserver" idAbonnement="gr-abonnements"
        theme={{ primary: c2, bg: fond, cardBg: '#ffffff10', border: voile(c2, '55'), text: texte, textDim: doux, fontTitre: ECRAN, fontTexte: ECRAN }} />

      {/* ── PUB SPONSOR (add-on) ── */}
      {pubActive && !!vendeurId && (
        <div style={{ maxWidth: 1040, margin: '0 auto', padding: '0 14px 30px' }}>
          <AddonPubSponsor
            theme={{ primary: c2, bg: fond, cardBg: '#ffffff10', border: voile(c2, '55'), text: texte, textDim: doux, fontTitre: ECRAN, fontTexte: ECRAN }}
            data={{ siteId: vendeurId, gestionnaireId: vendeurId, pubActive, categorieSite: 'general', titreLabel: 'Nos partenaires' }}
          />
        </div>
      )}

      <footer style={{ borderTop: `3px solid ${c1}`, textAlign: 'center', padding: '30px 14px' }}>
        {!!vendeurId && (
          <div style={{ maxWidth: 900, margin: '0 auto', textAlign: 'left' }}>
            <BoutiqueInfolettre gestionnaireId={vendeurId} couleur={c3}
              theme={{ titre: texte, doux, bord: voile(c2, '55'), champFond: '#ffffff14', champBord: voile(c2, '77'), champTexte: texte, boutonTexte: texteSur(c3) }} />
          </div>
        )}
        <div style={{ display: 'flex', justifyContent: 'center', gap: 14, marginBottom: 14 }}>
          {(['piece', 'coeur', 'etoile'] as SpriteRetro[]).map(n => <Sprite key={n} nom={n} couleurs={couleurs} taille={26} />)}
        </div>
        <p style={{ margin: 0, font: `700 13px/1.5 ${PIXEL}`, color: c3 }}>MERCI D’AVOIR JOUÉ</p>
        <p style={{ margin: '12px 0 0', fontSize: 18, color: doux }}>© {new Date().getFullYear()} {c.nom}</p>
        {!cacherBadge && <p style={{ margin: '4px 0 0', fontSize: 18, color: doux }}>Propulsé par <strong>e-Vend Studio</strong></p>}
      </footer>
    </div>
  );
}