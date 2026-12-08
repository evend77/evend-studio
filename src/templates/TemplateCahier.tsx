// CHEMIN : src/templates/TemplateCahier.tsx
// e-Vend Studio — Template « Cahier de notes » (vitrine-cahier)
// Style : feuilles de cahier lignées (marge rouge, trous de reliure) posées sur un bureau, écriture au stylo,
// post-it, surligneur, trombone, tampon. Le contenu est enregistré dans config.cahier du site.
// Add-ons branchés ici : Contact (inscription), Réservation/Abonnement, Pub sponsor, « Cacher Propulsé par », Infolettre.
// Les politiques sont ajoutées sous le site par SitePreview (PolitiquesVitrine).

import React, { useEffect, useRef, useState } from 'react';
import AddonContactVitrine from '../addons/contact/AddonContactVitrine';
import AddonPubSponsor from '../addons/pub-sponsor/AddonPubSponsor';
import AddonsReservationVitrine, { PropsReservationVitrine } from '../addons/vitrine/AddonsReservationVitrine';
import BoutiqueInfolettre from '../components/BoutiqueInfolettre';
import { completer, pex, texteSur, useCacherBadge, useLargeur, voile } from './communVitrine';

// ─── TYPES ────────────────────────────────────────────────────────────────────

export type PoliceCahier = 'caveat' | 'kalam' | 'shadows';
export type SectionCahier = 'programmes' | 'seances' | 'equipe' | 'pile' | 'tarifs' | 'inscription' | 'horaires';

export interface MatiereCahier { titre: string; texte: string; }
export interface SeanceCahier { jour: string; heures: string; matiere: string; }
export interface TuteurCahier { nom: string; role: string; texte: string; photo: string; }
export interface PostitPhoto { photo: string; legende: string; }
export interface TarifCahier { nom: string; prix: string; detail: string; }
export interface HoraireCahier { jour: string; heures: string; }

export interface ConfigCahier {
  nom: string;
  surtitre: string;
  titre: string;
  titreMot: string;
  slogan: string;
  notePostit: string;
  tampon: string;
  boutonPrincipal: string;
  boutonSecondaire: string;

  police: PoliceCahier;
  couleurBureau: string;
  couleurPapier: string;
  couleurEncre: string;
  couleurMarge: string;
  couleurLignes: string;
  couleurSurligneur: string;
  couleurAccent: string;
  couleursPostit: string[];

  titreProgrammes: string;
  texteProgrammes: string;
  programmes: MatiereCahier[];

  titreSeances: string;
  texteSeances: string;
  seances: SeanceCahier[];

  titreEquipe: string;
  texteEquipe: string;
  equipe: TuteurCahier[];

  titrePile: string;
  textePile: string;
  pile: PostitPhoto[];

  titreTarifs: string;
  texteTarifs: string;
  tarifs: TarifCahier[];
  noteTarifs: string;

  titreInscription: string;
  texteInscription: string;
  boutonInscription: string;
  succesTitre: string;
  succesTexte: string;

  titreHoraires: string;
  horaires: HoraireCahier[];
  adresse: string;
  telephone: string;
  courriel: string;

  sections: Record<SectionCahier, boolean>;
  piedDePage: string;
  animations: boolean;
}

export const POLICES_CAHIER: Record<PoliceCahier, { nom: string; famille: string; lien: string; echelle: number }> = {
  caveat: { nom: 'Caveat (stylo, légère)', famille: "'Caveat', 'Segoe Script', cursive", lien: 'Caveat:wght@400;700', echelle: 1.18 },
  kalam: { nom: 'Kalam (stylo, bien lisible)', famille: "'Kalam', 'Segoe Script', cursive", lien: 'Kalam', echelle: 0.95 },
  shadows: { nom: 'Shadows Into Light (marqueur)', famille: "'Shadows Into Light', 'Segoe Script', cursive", lien: 'Shadows+Into+Light', echelle: 1.08 },
};

export const SECTIONS_CAHIER: [SectionCahier, string][] = [
  ['programmes', 'Matières et services'], ['seances', 'Horaire des séances'], ['equipe', 'Notre équipe'],
  ['pile', 'Pile de post-it photos'], ['tarifs', 'Tarifs'], ['inscription', 'Inscription'], ['horaires', 'Horaires et contact'],
];

export const CONFIG_CAHIER_DEFAUT: ConfigCahier = {
  nom: 'Tutorat Le Cahier',
  surtitre: 'Soutien scolaire · du primaire au cégep',
  titre: 'Chaque élève mérite de',
  titreMot: 'réussir',
  slogan: 'Un tuteur, un plan et des séances qui font la différence : on reprend confiance, une page à la fois.',
  notePostit: '1re séance gratuite !',
  tampon: 'A+',
  boutonPrincipal: 'Inscrire mon enfant',
  boutonSecondaire: 'Voir les matières',

  police: 'caveat',
  couleurBureau: '#d9c9a8',
  couleurPapier: '#fffefa',
  couleurEncre: '#22308c',
  couleurMarge: '#e0474c',
  couleurLignes: '#a9c7ec',
  couleurSurligneur: '#ffe45c',
  couleurAccent: '#2f6fe0',
  couleursPostit: ['#ffe45c', '#ffb3c7', '#a8e6a1', '#a9d8ff'],

  titreProgrammes: 'Ce qu’on travaille ensemble',
  texteProgrammes: 'Des séances adaptées à chaque élève, selon son rythme et son programme scolaire.',
  programmes: [
    { titre: 'Mathématiques', texte: 'Des bases solides, de l’arithmétique à l’algèbre.' },
    { titre: 'Français', texte: 'Grammaire, orthographe, rédaction et lecture.' },
    { titre: 'Anglais', texte: 'Vocabulaire, compréhension et expression orale.' },
    { titre: 'Sciences', texte: 'Comprendre pour de vrai, avec des exemples concrets.' },
    { titre: 'Aide aux devoirs', texte: 'Une routine de travail calme, avec quelqu’un à côté.' },
    { titre: 'Préparation aux examens', texte: 'Plan de révision, exercices et simulations.' },
  ],

  titreSeances: 'Notre horaire de la semaine',
  texteSeances: 'Choisissez le moment qui convient à votre famille. Les séances durent 60 minutes.',
  seances: [
    { jour: 'Lundi', heures: '16 h – 20 h', matiere: 'Mathématiques et sciences' },
    { jour: 'Mardi', heures: '16 h – 20 h', matiere: 'Français et anglais' },
    { jour: 'Mercredi', heures: '16 h – 20 h', matiere: 'Aide aux devoirs' },
    { jour: 'Jeudi', heures: '16 h – 20 h', matiere: 'Toutes les matières' },
    { jour: 'Samedi', heures: '9 h – 14 h', matiere: 'Préparation aux examens' },
  ],

  titreEquipe: 'Vos tuteurs',
  texteEquipe: 'Des étudiants universitaires et des enseignants, choisis pour leur patience.',
  equipe: [
    { nom: 'Camille', role: 'Mathématiques et sciences', texte: 'Étudiante en génie, elle rend les maths simples.', photo: '' },
    { nom: 'Antoine', role: 'Français et anglais', texte: 'Enseignant au secondaire depuis 8 ans.', photo: '' },
    { nom: 'Sarah', role: 'Aide aux devoirs', texte: 'Douce, organisée, elle installe de bonnes habitudes.', photo: '' },
  ],

  titrePile: 'Une séance chez nous, en images',
  textePile: 'Cliquez sur la pile pour décoller un post-it, ou lancez la lecture.',
  pile: [
    { photo: pex(3184418, 900), legende: 'On commence par un petit rappel' },
    { photo: pex(3184291, 900), legende: 'Un exercice, à deux' },
    { photo: pex(574073, 900), legende: 'On vérifie la compréhension' },
    { photo: pex(1105766, 900), legende: 'Le plan de la semaine' },
    { photo: pex(3861969, 900), legende: 'Bravo ! Prêt pour l’examen' },
  ],

  titreTarifs: 'Tarifs',
  texteTarifs: 'Clairs et sans surprise. Le premier rendez-vous est gratuit.',
  tarifs: [
    { nom: 'Séance individuelle', prix: '45 $ / heure', detail: 'Un tuteur rien que pour votre enfant.' },
    { nom: 'Forfait 10 séances', prix: '400 $', detail: 'Une économie de 50 $, valide 4 mois.' },
    { nom: 'Petit groupe', prix: '25 $ / heure', detail: '3 élèves maximum, même niveau.' },
  ],
  noteTarifs: 'Reçu pour impôt disponible sur demande.',

  titreInscription: 'Réserver une première séance',
  texteInscription: 'Dites-nous le niveau et la matière : nous vous répondons rapidement avec un horaire.',
  boutonInscription: 'Envoyer ma demande',
  succesTitre: 'Merci !',
  succesTexte: 'Votre demande est bien reçue. Nous vous répondons très bientôt.',

  titreHoraires: 'Nous joindre',
  horaires: [
    { jour: 'Lundi au jeudi', heures: '15 h 30 – 20 h 30' },
    { jour: 'Samedi', heures: '9 h – 14 h' },
    { jour: 'Vendredi et dimanche', heures: 'Fermé' },
  ],
  adresse: '456, rue des Écoles, Ville',
  telephone: '(514) 555-0188',
  courriel: 'bonjour@lecahier.ca',

  sections: { programmes: true, seances: true, equipe: true, pile: true, tarifs: true, inscription: true, horaires: true },
  piedDePage: 'Tous droits réservés.',
  animations: true,
};

const COULEURS: (keyof ConfigCahier)[] = ['couleurBureau', 'couleurPapier', 'couleurEncre', 'couleurMarge', 'couleurLignes', 'couleurSurligneur', 'couleurAccent'];
const estCouleur = (v: any) => typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v);
const texte = (v: any, d: string) => (typeof v === 'string' ? v : d);
const liste = (v: any): any[] => (Array.isArray(v) ? v.filter(x => x && typeof x === 'object') : []);

export function completerCahier(c: any): ConfigCahier {
  const d = CONFIG_CAHIER_DEFAUT;
  const r = completer(d, c) as any;
  const s: any = { ...r };
  COULEURS.forEach(k => { if (!estCouleur(r[k])) s[k] = (d as any)[k]; });
  s.couleursPostit = [0, 1, 2, 3].map(i => (Array.isArray(r.couleursPostit) && estCouleur(r.couleursPostit[i]) ? r.couleursPostit[i] : d.couleursPostit[i]));
  if (!(r.police in POLICES_CAHIER)) s.police = d.police;
  s.animations = r.animations !== false;
  s.sections = { ...d.sections, ...(r.sections && typeof r.sections === 'object' ? r.sections : {}) };
  s.programmes = liste(r.programmes).map(x => ({ titre: texte(x.titre, ''), texte: texte(x.texte, '') }));
  s.seances = liste(r.seances).map(x => ({ jour: texte(x.jour, ''), heures: texte(x.heures, ''), matiere: texte(x.matiere, '') }));
  s.equipe = liste(r.equipe).map(x => ({ nom: texte(x.nom, ''), role: texte(x.role, ''), texte: texte(x.texte, ''), photo: texte(x.photo, '') }));
  s.pile = liste(r.pile).map(x => ({ photo: texte(x.photo, ''), legende: texte(x.legende, '') }));
  s.tarifs = liste(r.tarifs).map(x => ({ nom: texte(x.nom, ''), prix: texte(x.prix, ''), detail: texte(x.detail, '') }));
  s.horaires = liste(r.horaires).map(x => ({ jour: texte(x.jour, ''), heures: texte(x.heures, '') }));
  return s as ConfigCahier;
}

// ─── OUTILS ───────────────────────────────────────────────────────────────────

const fondImage = (url: string) => (url ? `url("${url.replace(/["\\\n\r]/g, encodeURIComponent)}")` : undefined);
const lienTel = (t: string) => `tel:${t.replace(/[^\d+]/g, '')}`;

// Texte qui « s'écrit » mot après mot (animation déclenchée par .cn-vu)
function Ecrit({ t, debut = 0.3 }: { t: string; debut?: number }) {
  const mots = t.split(/\s+/).filter(Boolean);
  return (
    <>
      {mots.map((m, i) => (
        <React.Fragment key={i}>
          <span className="cn-w" style={{ ['--wd' as any]: `${debut + i * 0.1}s` }}>{m}</span>{i < mots.length - 1 ? ' ' : ''}
        </React.Fragment>
      ))}
    </>
  );
}

function Trombone({ couleur }: { couleur: string }) {
  return (
    <svg viewBox="0 0 30 80" width="30" height="80" aria-hidden="true" style={{ display: 'block' }}>
      <path d="M9 62 L9 18 Q9 6 15 6 Q21 6 21 18 L21 64 Q21 76 14 76 Q6 76 6 64 L6 24" fill="none" stroke={couleur} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Fleche({ couleur }: { couleur: string }) {
  return (
    <svg viewBox="0 0 90 60" width="90" height="60" aria-hidden="true" style={{ display: 'block', overflow: 'visible' }}>
      <path className="cn-trace" style={{ animationDelay: '1.6s' }} pathLength={1} d="M6 10 Q50 -8 70 36" fill="none" stroke={couleur} strokeWidth="3.2" strokeLinecap="round" />
      <path className="cn-trace" style={{ animationDelay: '2.3s' }} pathLength={1} d="M56 32 L71 41 L77 24" fill="none" stroke={couleur} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Coche({ couleur, delai }: { couleur: string; delai: string }) {
  return (
    <svg viewBox="0 0 40 40" width="38" height="38" aria-hidden="true" style={{ display: 'block', flexShrink: 0, overflow: 'visible' }}>
      <rect x="6" y="8" width="26" height="26" rx="3" fill="none" stroke={couleur} strokeWidth="2.6" />
      <path className="cn-trace" style={{ animationDelay: delai }} pathLength={1} d="M10 20 L18 30 L36 4" fill="none" stroke={couleur} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

interface CtxFeuille { mobile: boolean; papier: string; lignes: string; marge: string; bureau: string; margeG: number; corpsG: number; ligne: number; }

// Feuille de cahier : lignes, marge rouge, trous de reliure (composant hors du principal pour ne pas se recréer à chaque rendu)
function FeuilleCahier({ i, id, children, haute, mobile, papier, lignes, marge, bureau, margeG, corpsG, ligne }: CtxFeuille & { i: number; id?: string; children: React.ReactNode; haute?: boolean }) {
  return (
    <section data-ancre={id} style={{ padding: mobile ? '18px 8px' : '26px 24px', maxWidth: 1040, margin: '0 auto' }}>
      <div className="cn-rev cn-page" style={{
        position: 'relative', background: papier,
        backgroundImage: `repeating-linear-gradient(to bottom, transparent 0 ${ligne - 1}px, ${lignes} ${ligne - 1}px ${ligne}px)`,
        backgroundPosition: `0 ${ligne - 2}px`,
        borderRadius: 6, boxShadow: '0 2px 0 rgba(0,0,0,.08), 0 14px 30px rgba(60,40,10,.28)',
        padding: `${haute ? 40 : 30}px ${mobile ? 14 : 36}px ${ligne * 2}px ${corpsG}px`,
        transform: mobile ? 'none' : `rotate(${i % 2 ? 0.35 : -0.3}deg)`,
      }}>
        <div aria-hidden="true" style={{ position: 'absolute', top: 0, bottom: 0, left: margeG, width: 2, background: marge, opacity: 0.7 }} />
        <div aria-hidden="true" style={{ position: 'absolute', top: 0, bottom: 0, left: margeG + 5, width: 1, background: marge, opacity: 0.35 }} />
        {[14, 50, 86].map(p => (
          <div key={p} aria-hidden="true" style={{ position: 'absolute', left: mobile ? 8 : 18, top: `${p}%`, width: mobile ? 16 : 22, height: mobile ? 16 : 22, borderRadius: '50%', background: bureau, boxShadow: 'inset 1px 2px 4px rgba(0,0,0,.45)' }} />
        ))}
        {children}
      </div>
    </section>
  );
}

interface Props extends PropsReservationVitrine {
  config?: Partial<ConfigCahier>;
  vendeurId?: number;
  pubActive?: boolean;
  isPreview?: boolean;
}

// ─── COMPOSANT ────────────────────────────────────────────────────────────────

export default function TemplateCahier({ config: partiel, vendeurId, pubActive, isPreview, siteId, reservationActive, abonnementActif }: Props) {
  const c = completerCahier(partiel);
  const { racine, largeur } = useLargeur();
  const mobile = largeur < 760;
  const cacherBadge = useCacherBadge(vendeurId);
  const [menuOuvert, setMenuOuvert] = useState(false);

  const police = POLICES_CAHIER[c.police];
  const encre = c.couleurEncre;
  const papier = c.couleurPapier;
  const postit = c.couleursPostit;
  const doux = voile(encre, 'cc');
  const px = (n: number) => Math.round(n * police.echelle);
  const ligne = 32; // hauteur d'une ligne du cahier

  // ── Apparition au défilement : chaque élément « cn-rev » reçoit « cn-vu » en entrant à l'écran ──
  const obs = useRef<IntersectionObserver | null>(null);
  useEffect(() => {
    const el = racine.current;
    if (!el) return;
    const reduit = typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const liste2: HTMLElement[] = Array.prototype.slice.call(el.querySelectorAll('.cn-rev:not([data-obs])'));
    const direct = !c.animations || reduit || typeof IntersectionObserver === 'undefined';
    if (!direct && !obs.current) {
      obs.current = new IntersectionObserver(entrees => {
        entrees.forEach(e => {
          if (e.isIntersecting) { (e.target as HTMLElement).classList.add('cn-vu'); if (obs.current) obs.current.unobserve(e.target); }
        });
      }, { threshold: 0.1 });
    }
    liste2.forEach(n => {
      n.setAttribute('data-obs', '1');
      const parent = n.parentElement;
      const rang = parent ? Array.prototype.indexOf.call(parent.children, n) : 0;
      n.style.setProperty('--d', `${Math.min(rang, 8) * 0.1}s`);
      if (direct) n.classList.add('cn-vu'); else if (obs.current) obs.current.observe(n);
    });
  });
  useEffect(() => () => {
    if (obs.current) { obs.current.disconnect(); obs.current = null; }
    if (racine.current) Array.prototype.forEach.call(racine.current.querySelectorAll('[data-obs]'), (n: Element) => n.removeAttribute('data-obs'));
  }, [racine]);

  // ── Clic sur la feuille : petits gribouillis au stylo ──
  const [gribs, setGribs] = useState<{ id: number; x: number; y: number; s: string; dx: number; dy: number; r: number }[]>([]);
  const compteur = useRef(0);
  const clic = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!c.animations || !racine.current) return;
    const cible = e.target as Element;
    if (cible.closest && cible.closest('nav,button,a,input,select,textarea,label,[role="button"]')) return;
    const rect = racine.current.getBoundingClientRect();
    const symboles = ['✓', 'A+', '★', '✎', '!', '♥', '?!'];
    const nouveaux = symboles.slice(0, 5).map((s, i) => ({ id: ++compteur.current, x: e.clientX - rect.left, y: e.clientY - rect.top, s: symboles[(i + Math.floor(Math.random() * 3)) % symboles.length], dx: (Math.random() - 0.5) * 130, dy: -30 - Math.random() * 80, r: (Math.random() - 0.5) * 60 }));
    setGribs(l => l.concat(nouveaux));
    setTimeout(() => setGribs(l => l.filter(p => !nouveaux.some(n => n.id === p.id))), 1000);
  };

  useEffect(() => {
    if (!menuOuvert) return;
    const clavier = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenuOuvert(false); };
    window.addEventListener('keydown', clavier);
    return () => window.removeEventListener('keydown', clavier);
  }, [menuOuvert]);

  // ── Pile de post-it : le premier se décolle, le suivant apparaît dessous ──
  const photos = c.pile.filter(p => p.photo || p.legende);
  const [haut, setHaut] = useState(0);
  const [part, setPart] = useState(false);
  const [lecture, setLecture] = useState(false);
  const toucheX = useRef<number | null>(null);
  const suivant = () => {
    if (photos.length < 2) return;
    setPart(p => {
      if (p) return p;
      setTimeout(() => { setHaut(h => (h + 1) % photos.length); setPart(false); }, 720);
      return true;
    });
  };
  useEffect(() => {
    if (!lecture || photos.length < 2) return;
    const t = setInterval(suivant, 1100);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lecture, photos.length]);

  const aller = (id: string) => {
    setMenuOuvert(false);
    setTimeout(() => racine.current?.querySelector(`[data-ancre="${id}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
  };

  const programmes = c.programmes.filter(p => p.titre);
  const seances = c.seances.filter(s => s.jour);
  const equipe = c.equipe.filter(e => e.nom);
  const tarifs = c.tarifs.filter(t => t.nom);
  const horaires = c.horaires.filter(h => h.jour);
  const adresse = c.adresse.trim();

  const voir: Record<SectionCahier, boolean> = {
    programmes: c.sections.programmes && programmes.length > 0,
    seances: c.sections.seances && seances.length > 0,
    equipe: c.sections.equipe && equipe.length > 0,
    pile: c.sections.pile && photos.length > 0,
    tarifs: c.sections.tarifs && (tarifs.length > 0 || !!c.noteTarifs),
    inscription: c.sections.inscription,
    horaires: c.sections.horaires && (horaires.length > 0 || !!adresse || !!c.telephone || !!c.courriel),
  };
  const menu: [string, string][] = ([
    ['programmes', 'Matières'], ['seances', 'Horaire'], ['equipe', 'Tuteurs'], ['pile', 'En images'], ['tarifs', 'Tarifs'], ['inscription', 'Inscription'], ['horaires', 'Contact'],
  ] as [string, string][]).filter(([id]) => voir[id as SectionCahier]);

  const themeAddon = { primary: c.couleurAccent, bg: papier, cardBg: papier, border: voile(encre, '55'), text: encre, textDim: doux, fontTitre: police.famille, fontTexte: police.famille };
  const margeG = mobile ? 40 : 84;
  const corpsG = margeG + (mobile ? 12 : 26);

  const fondBureau: React.CSSProperties = {
    backgroundColor: c.couleurBureau,
    backgroundImage: 'repeating-linear-gradient(90deg, rgba(0,0,0,.035) 0 2px, transparent 2px 11px), radial-gradient(rgba(255,255,255,.18) 1px, transparent 1.5px)',
    backgroundSize: 'auto, 14px 14px',
  };

  const fc: CtxFeuille = { mobile, papier, lignes: c.couleurLignes, marge: c.couleurMarge, bureau: c.couleurBureau, margeG, corpsG, ligne };

  const titreSection = (t: string, intro: string) => (
    <div style={{ marginBottom: ligne }}>
      <h2 style={{ margin: 0, fontSize: px(mobile ? 34 : 46), lineHeight: `${ligne * 2}px`, fontWeight: 700, color: encre }}>
        <span className="cn-surligne" style={{ ['--sur' as any]: c.couleurSurligneur }}><Ecrit t={t} /></span>
      </h2>
      {intro && <p style={{ margin: 0, fontSize: px(mobile ? 20 : 24), lineHeight: `${ligne}px`, color: doux, maxWidth: 680 }}>{intro}</p>}
    </div>
  );

  const bouton = (couleur: string, creux = false): React.CSSProperties => ({
    fontFamily: 'inherit', fontSize: px(mobile ? 21 : 24), fontWeight: 700, cursor: 'pointer', padding: '8px 24px',
    border: `3px solid ${encre}`, borderRadius: '14px 6px 16px 8px / 8px 16px 6px 14px', background: creux ? papier : couleur, color: creux ? encre : texteSur(couleur), boxShadow: `3px 4px 0 ${voile(encre, '55')}`,
  });

  const champsInscription = [
    { id: 'nom', type: 'text' as const, label: 'Votre nom', requis: true },
    { id: 'email', type: 'email' as const, label: 'Courriel', requis: true },
    { id: 'telephone', type: 'tel' as const, label: 'Téléphone' },
    { id: 'eleve', type: 'text' as const, label: 'Prénom de l’élève' },
    { id: 'niveau', type: 'text' as const, label: 'Niveau scolaire' },
    ...(programmes.length ? [{ id: 'matiere', type: 'select' as const, label: 'Matière souhaitée', options: programmes.map(p => p.titre) }] : []),
    { id: 'message', type: 'textarea' as const, label: 'Message', requis: true, largeurPleine: true },
  ];

  const tailleCarte = mobile ? Math.min(280, Math.max(220, largeur - 90)) : 340;
  const rots = [0, -3.2, 2.6, -1.4];

  return (
    <div ref={racine} className={c.animations ? 'cn' : 'cn cn-calme'} onClick={clic}
      style={{ position: 'relative', fontFamily: police.famille, color: encre, ...fondBureau, overflowX: 'clip', overflowWrap: 'break-word', minHeight: isPreview ? 700 : '100vh', fontSize: px(mobile ? 20 : 24), lineHeight: `${ligne}px` }}>
      <link rel="stylesheet" href={`https://fonts.googleapis.com/css2?family=${police.lien}&display=swap`} />
      <style>{`
        :where(.cn) *, :where(.cn) *::before, :where(.cn) *::after { box-sizing: border-box; }
        :where(.cn) h1, :where(.cn) h2, :where(.cn) h3, :where(.cn) p { font-family: inherit; }
        :where(.cn) a { color: inherit; }
        :where(.cn) button:focus-visible, :where(.cn) a:focus-visible, :where(.cn) [role="button"]:focus-visible { outline: 3px dashed ${c.couleurAccent}; outline-offset: 3px; }
        :where(.cn) .cn-rev { opacity: 0; }
        :where(.cn) .cn-vu { opacity: 1; }
        :where(.cn) .cn-vu.cn-page { transform-origin: 50% 0; animation: cn-page 1s cubic-bezier(.2,.8,.2,1) backwards; }
        :where(.cn) .cn-vu.cn-postit { animation: cn-colle .8s cubic-bezier(.2,.9,.3,1.2) var(--d, 0s) backwards; }
        :where(.cn) .cn-vu.cn-ligne { animation: cn-ligne .8s ease-out calc(var(--d, 0s) + .15s) backwards; }
        :where(.cn) .cn-vu.cn-haut { animation: cn-haut .9s ease-out var(--d, 0s) backwards; }
        :where(.cn) .cn-vu .cn-w { display: inline-block; animation: cn-ecrit .5s ease-out var(--wd, 0s) backwards; }
        :where(.cn) .cn-surligne { background-image: linear-gradient(transparent 52%, var(--sur) 52% 90%, transparent 90%); background-repeat: no-repeat; background-size: 0% 100%; }
        :where(.cn) .cn-vu .cn-surligne { animation: cn-surligne .9s ease-out 1.2s forwards; }
        :where(.cn) .cn-trace { stroke-dasharray: 1; stroke-dashoffset: 0; }
        :where(.cn) .cn-vu .cn-trace { animation: cn-trace .9s ease-out backwards; }
        :where(.cn) .cn-vu .cn-tampon { animation: cn-tampon .6s cubic-bezier(.2,1.6,.4,1) 1.6s backwards; }
        :where(.cn) .cn-vu .cn-balance { transform-origin: 50% 0; animation: cn-balance 5s ease-in-out 2s infinite; }
        :where(.cn) .cn-postit { transition: transform .25s, box-shadow .25s; }
        :where(.cn) .cn-postit:hover { transform: rotate(0deg) translateY(-8px) scale(1.04) !important; box-shadow: 8px 14px 18px rgba(0,0,0,.28) !important; z-index: 3; }
        :where(.cn) .cn-onglet { transition: transform .2s; }
        :where(.cn) .cn-onglet:hover { transform: translateY(4px); }
        :where(.cn) .cn-ligne-prog { transition: background .2s, transform .2s; }
        :where(.cn) .cn-ligne-prog:hover { background: rgba(255,228,92,.28); transform: translateX(6px); }
        :where(.cn) .cn-carte { position: absolute; left: 50%; top: 50%; transition: transform .55s cubic-bezier(.3,1.2,.4,1), opacity .4s; }
        :where(.cn) .cn-envol { animation: cn-envol .72s ease-in forwards; }
        :where(.cn) .cn-grib { position: absolute; z-index: 60; pointer-events: none; font-size: 28px; font-weight: 700; line-height: 1; animation: cn-grib 1s ease-out forwards; }
        @keyframes cn-page { from { opacity: 0; transform: perspective(1400px) rotateX(-58deg) translateY(36px); } }
        @keyframes cn-colle { from { opacity: 0; transform: translateY(-48px) scale(1.25) rotate(-8deg); } 60% { opacity: 1; transform: translateY(6px) scale(.97); } }
        @keyframes cn-ligne { from { opacity: 0; transform: translateX(-26px); } }
        @keyframes cn-haut { from { opacity: 0; transform: translateY(30px); } }
        @keyframes cn-ecrit { from { clip-path: inset(-10% 100% -10% 0); } to { clip-path: inset(-10% -4% -10% 0); } }
        @keyframes cn-surligne { to { background-size: 100% 100%; } }
        @keyframes cn-trace { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
        @keyframes cn-tampon { from { opacity: 0; transform: scale(3.2) rotate(-35deg); } 70% { opacity: 1; transform: scale(.92) rotate(-12deg); } }
        @keyframes cn-balance { 0%, 100% { transform: rotate(-1.5deg); } 50% { transform: rotate(1.5deg); } }
        @keyframes cn-envol { 0% { transform: var(--t0); } 28% { transform: var(--t0) translate(-4%, -10%) rotate(-5deg) skewX(-4deg); box-shadow: 12px 22px 26px rgba(0,0,0,.35); } 100% { transform: var(--t0) translate(-125%, -34%) rotate(-22deg); opacity: 0; } }
        @keyframes cn-grib { from { opacity: 1; transform: translate(-50%, -50%) scale(.5) rotate(0deg); } to { opacity: 0; transform: translate(calc(-50% + var(--dx)), calc(-50% + var(--dy))) scale(1.2) rotate(var(--rot)); } }
        :where(.cn).cn-calme .cn-rev { opacity: 1 !important; }
        :where(.cn).cn-calme *, :where(.cn).cn-calme *::before { animation: none !important; transition: none !important; }
        :where(.cn).cn-calme .cn-surligne { background-size: 100% 100% !important; }
        @media (prefers-reduced-motion: reduce) {
          :where(.cn) .cn-rev { opacity: 1 !important; }
          :where(.cn) *, :where(.cn) *::before { animation: none !important; transition: none !important; }
          :where(.cn) .cn-surligne { background-size: 100% 100% !important; }
          :where(.cn) .cn-grib { display: none; }
        }
      `}</style>
      {gribs.map(p => (
        <span key={p.id} aria-hidden="true" className="cn-grib" style={{ left: p.x, top: p.y, color: encre, ['--dx' as any]: `${p.dx}px`, ['--dy' as any]: `${p.dy}px`, ['--rot' as any]: `${p.r}deg` }}>{p.s}</span>
      ))}

      {/* ── MENU : onglets de classeur ── */}
      <nav aria-label="Menu principal" style={{ position: isPreview ? 'sticky' : 'fixed', top: 0, left: 0, right: 0, zIndex: 40, background: papier, borderBottom: `3px solid ${encre}`, boxShadow: '0 4px 14px rgba(60,40,10,.25)' }}>
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12, padding: mobile ? '8px 14px 0' : '8px 36px 0', maxWidth: 1240, margin: '0 auto' }}>
          <button type="button" onClick={() => { setMenuOuvert(false); racine.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: encre, fontFamily: 'inherit', fontSize: px(mobile ? 24 : 30), fontWeight: 700, padding: '0 0 6px', textAlign: 'left', lineHeight: 1.1 }}>
            ✎ {c.nom}
          </button>
          {mobile ? (
            <button type="button" aria-label={menuOuvert ? 'Fermer le menu' : 'Ouvrir le menu'} aria-expanded={menuOuvert} onClick={() => setMenuOuvert(o => !o)}
              style={{ background: papier, border: `3px solid ${encre}`, borderRadius: 10, width: 46, height: 40, cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 5, padding: 0, marginBottom: 6 }}>
              {[0, 1, 2].map(i => <span key={i} style={{ display: 'block', width: 24, height: 3.5, borderRadius: 3, background: encre }} />)}
            </button>
          ) : (
            <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
              {menu.map(([id, nom], i) => (
                <button key={id} type="button" className="cn-onglet" onClick={() => aller(id)}
                  style={{ background: postit[i % 4], border: `2px solid ${encre}`, borderBottom: 'none', borderRadius: '10px 10px 0 0', cursor: 'pointer', color: texteSur(postit[i % 4]), fontFamily: 'inherit', fontSize: px(20), fontWeight: 700, padding: '4px 14px 2px', marginBottom: -3 }}>{nom}</button>
              ))}
            </div>
          )}
        </div>
        {mobile && menuOuvert && (
          <div style={{ background: papier, borderTop: `2px dashed ${voile(encre, '66')}`, padding: '6px 14px 14px', display: 'flex', flexDirection: 'column', maxHeight: '70vh', overflowY: 'auto' }}>
            {menu.map(([id, nom], i) => (
              <button key={id} type="button" onClick={() => aller(id)}
                style={{ textAlign: 'left', background: 'none', border: 'none', borderBottom: `1px dashed ${voile(encre, '44')}`, cursor: 'pointer', color: encre, fontFamily: 'inherit', fontSize: px(24), fontWeight: 700, padding: '10px 4px', display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ width: 16, height: 16, borderRadius: 3, background: postit[i % 4], border: `2px solid ${encre}`, flexShrink: 0 }} />{nom}
              </button>
            ))}
          </div>
        )}
      </nav>
      {!isPreview && <div style={{ height: mobile ? 66 : 70 }} />}

      {/* ── ACCUEIL ── */}
      <FeuilleCahier {...fc} i={0} haute>
        <div aria-hidden="true" className="cn-balance" style={{ position: 'absolute', top: -26, left: mobile ? 52 : 120 }}><Trombone couleur="#8a8f98" /></div>
        <div style={{ display: 'grid', gap: mobile ? 8 : 24, gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'minmax(0, 1fr) 250px', alignItems: 'start' }}>
          <div style={{ minWidth: 0 }}>
            {c.surtitre && <p style={{ margin: 0, fontSize: px(mobile ? 20 : 24), lineHeight: `${ligne}px`, color: c.couleurMarge, fontWeight: 700 }}>{c.surtitre}</p>}
            <h1 style={{ margin: `${ligne / 2}px 0`, fontSize: px(mobile ? 44 : 68), lineHeight: `${mobile ? ligne * 2 : ligne * 2}px`, fontWeight: 700, color: encre }}>
              <Ecrit t={c.titre} debut={0.4} />{' '}
              <span style={{ position: 'relative', display: 'inline-block', whiteSpace: 'nowrap' }}>
                <span className="cn-surligne" style={{ ['--sur' as any]: c.couleurSurligneur }}><Ecrit t={c.titreMot} debut={0.4 + c.titre.split(/\s+/).filter(Boolean).length * 0.1} /></span>
                <svg aria-hidden="true" viewBox="0 0 200 70" preserveAspectRatio="none" style={{ position: 'absolute', left: '-8%', top: '-12%', width: '116%', height: '128%', overflow: 'visible', pointerEvents: 'none' }}>
                  <path className="cn-trace" style={{ animationDelay: '1.5s', animationDuration: '1.2s' }} pathLength={1} d="M20 38 C10 8 120 -2 180 14 C206 30 170 66 100 66 C40 66 4 52 24 26" fill="none" stroke={c.couleurMarge} strokeWidth="3.5" strokeLinecap="round" vectorEffect="none" />
                </svg>
              </span>
              <span>&nbsp;!</span>
            </h1>
            {c.slogan && <p style={{ margin: 0, fontSize: px(mobile ? 22 : 27), lineHeight: `${ligne}px`, color: doux, maxWidth: 560 }}>{c.slogan}</p>}
            <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginTop: ligne, alignItems: 'center' }}>
              {c.boutonPrincipal && voir.inscription && <button type="button" style={bouton(c.couleurAccent)} onClick={() => aller('inscription')}>{c.boutonPrincipal}</button>}
              {c.boutonSecondaire && voir.programmes && <button type="button" style={bouton(c.couleurAccent, true)} onClick={() => aller('programmes')}>{c.boutonSecondaire}</button>}
              {!mobile && <div aria-hidden="true" style={{ transform: 'rotate(8deg)', marginLeft: -6, opacity: 0.85 }}><Fleche couleur={c.couleurMarge} /></div>}
            </div>
          </div>
          {(c.notePostit || c.tampon) && (
            <div style={{ position: 'relative', minHeight: mobile ? 0 : 280, display: 'flex', flexDirection: mobile ? 'row' : 'column', alignItems: 'center', justifyContent: 'center', gap: 10, marginTop: mobile ? 14 : 0 }} aria-hidden={!c.notePostit}>
              {c.notePostit && (
                <div className="cn-rev cn-postit" style={{ position: 'relative', width: mobile ? 170 : 220, minHeight: mobile ? 150 : 200, padding: '26px 16px 14px', background: postit[0], color: texteSur(postit[0]), fontSize: px(mobile ? 24 : 30), fontWeight: 700, lineHeight: 1.2, textAlign: 'center', transform: 'rotate(4deg)', boxShadow: '4px 8px 14px rgba(0,0,0,.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', ['--d' as any]: '.9s' }}>
                  <div style={{ position: 'absolute', top: -12, left: '50%', width: 80, height: 24, marginLeft: -40, background: 'rgba(255,255,255,.55)', transform: 'rotate(-3deg)', boxShadow: '0 1px 2px rgba(0,0,0,.15)' }} />
                  {c.notePostit}
                </div>
              )}
              {c.tampon && (
                <div className="cn-tampon" style={{ width: mobile ? 84 : 110, height: mobile ? 84 : 110, borderRadius: '50%', border: `5px double ${c.couleurMarge}`, color: c.couleurMarge, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: px(mobile ? 38 : 52), fontWeight: 700, transform: 'rotate(-12deg)', opacity: 0.88, flexShrink: 0 }}>{c.tampon}</div>
              )}
            </div>
          )}
        </div>
      </FeuilleCahier>

      {/* ── MATIÈRES : liste à cocher ── */}
      {voir.programmes && (
        <FeuilleCahier {...fc} i={1} id="programmes">
          {titreSection(c.titreProgrammes, c.texteProgrammes)}
          <div style={{ display: 'grid', gap: 0, gridTemplateColumns: mobile ? '1fr' : '1fr 1fr', columnGap: 30 }}>
            {programmes.map((p, i) => (
              <div key={i} className="cn-rev cn-ligne cn-ligne-prog" style={{ display: 'flex', gap: 12, alignItems: 'flex-start', padding: `0 6px`, minHeight: ligne * 2 }}>
                <div style={{ marginTop: -2 }}><Coche couleur={c.couleurMarge} delai={`${0.5 + i * 0.12}s`} /></div>
                <div style={{ minWidth: 0 }}>
                  <h3 style={{ margin: 0, fontSize: px(mobile ? 25 : 30), lineHeight: `${ligne}px`, fontWeight: 700 }}>{p.titre}</h3>
                  {p.texte && <p style={{ margin: 0, fontSize: px(mobile ? 19 : 22), lineHeight: `${ligne}px`, color: doux }}>{p.texte}</p>}
                </div>
              </div>
            ))}
          </div>
        </FeuilleCahier>
      )}

      {/* ── HORAIRE : tableau écrit à la main ── */}
      {voir.seances && (
        <FeuilleCahier {...fc} i={2} id="seances">
          {titreSection(c.titreSeances, c.texteSeances)}
          <div style={{ border: `3px solid ${encre}`, borderRadius: '8px 14px 10px 16px / 14px 8px 16px 10px', overflow: 'hidden', background: voile(papier, 'ee') }}>
            {seances.map((s, i) => (
              <div key={i} className="cn-rev cn-ligne" style={{ display: 'grid', gridTemplateColumns: mobile ? '1fr' : '170px 170px 1fr', gap: mobile ? 0 : 14, padding: mobile ? '6px 12px' : `0 16px`, minHeight: ligne * 2, alignItems: 'center', borderTop: i ? `2px dashed ${voile(encre, '55')}` : 'none' }}>
                <strong style={{ fontSize: px(mobile ? 25 : 28), color: postit[i % 4] === '#ffe45c' ? encre : encre }}>
                  <span style={{ display: 'inline-block', width: 14, height: 14, borderRadius: '50%', background: postit[i % 4], border: `2px solid ${encre}`, marginRight: 8 }} />{s.jour}
                </strong>
                <span style={{ fontSize: px(mobile ? 21 : 24), color: c.couleurMarge, fontWeight: 700 }}>{s.heures}</span>
                <span style={{ fontSize: px(mobile ? 21 : 24), color: doux }}>{s.matiere}</span>
              </div>
            ))}
          </div>
        </FeuilleCahier>
      )}

      {/* ── ÉQUIPE : post-it ── */}
      {voir.equipe && (
        <FeuilleCahier {...fc} i={3} id="equipe">
          {titreSection(c.titreEquipe, c.texteEquipe)}
          <div style={{ display: 'grid', gap: mobile ? 28 : 34, gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', paddingTop: 10 }}>
            {equipe.map((e, i) => (
              <div key={i} className="cn-rev cn-postit" style={{ position: 'relative', background: postit[i % 4], color: texteSur(postit[i % 4]), padding: '30px 18px 20px', textAlign: 'center', transform: `rotate(${[-2.6, 1.8, -1.2, 2.4][i % 4]}deg)`, boxShadow: '4px 8px 14px rgba(0,0,0,.22)', lineHeight: 1.25 }}>
                <div aria-hidden="true" style={{ position: 'absolute', top: -13, left: '50%', width: 74, height: 24, marginLeft: -37, background: 'rgba(255,255,255,.55)', transform: 'rotate(-3deg)', boxShadow: '0 1px 2px rgba(0,0,0,.15)' }} />
                {e.photo && <div role="img" aria-label={e.nom} style={{ width: 118, height: 118, margin: '0 auto 10px', borderRadius: 4, border: '6px solid #fff', boxShadow: '0 3px 8px rgba(0,0,0,.3)', backgroundImage: fondImage(e.photo), backgroundSize: 'cover', backgroundPosition: 'center' }} />}
                <h3 style={{ margin: 0, fontSize: px(mobile ? 30 : 34), fontWeight: 700 }}>{e.nom}</h3>
                {e.role && <p style={{ margin: '2px 0 8px', fontSize: px(21), fontWeight: 700, opacity: 0.8, lineHeight: 1.2 }}>{e.role}</p>}
                {e.texte && <p style={{ margin: 0, fontSize: px(mobile ? 20 : 22), lineHeight: 1.25 }}>{e.texte}</p>}
              </div>
            ))}
          </div>
        </FeuilleCahier>
      )}

      {/* ── PILE DE POST-IT PHOTOS ── */}
      {voir.pile && (
        <FeuilleCahier {...fc} i={4} id="pile">
          {titreSection(c.titrePile, c.textePile)}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
            <div role="button" tabIndex={0} aria-label="Décoller le post-it du dessus pour voir le suivant"
              onClick={suivant}
              onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); suivant(); } }}
              onTouchStart={e => { toucheX.current = e.touches[0].clientX; }}
              onTouchEnd={e => { if (toucheX.current !== null && Math.abs(e.changedTouches[0].clientX - toucheX.current) > 30) suivant(); toucheX.current = null; }}
              style={{ position: 'relative', width: '100%', maxWidth: tailleCarte + 60, height: tailleCarte + 70, cursor: 'pointer', touchAction: 'pan-y' }}>
              {photos.map((p, k) => {
                const d = (k - haut + photos.length) % photos.length;
                const envol = part && d === 0;
                const prof = Math.min(d, 3);
                const t0 = `translate(-50%, -50%) translate(${prof * 7}px, ${prof * 6}px) rotate(${rots[prof]}deg)`;
                return (
                  <div key={k} className={`cn-carte${envol ? ' cn-envol' : ''}`} aria-hidden={d !== 0}
                    style={{ width: tailleCarte, height: tailleCarte + 30, zIndex: photos.length - d, background: postit[k % 4], padding: '14px 14px 10px', boxShadow: `${3 + prof * 2}px ${6 + prof * 2}px 12px rgba(0,0,0,.25)`, transform: t0, opacity: d > 3 ? 0 : 1, ['--t0' as any]: t0, display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <div style={{ flex: 1, minHeight: 0, background: voile(encre, '22'), backgroundImage: fondImage(p.photo), backgroundSize: 'cover', backgroundPosition: 'center', border: '5px solid #fff', boxShadow: '0 2px 6px rgba(0,0,0,.25)' }} />
                    <div style={{ textAlign: 'center', fontSize: px(mobile ? 22 : 26), fontWeight: 700, color: texteSur(postit[k % 4]), lineHeight: 1.15, minHeight: 34 }}>{p.legende}</div>
                  </div>
                );
              })}
            </div>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center' }}>
              <button type="button" style={bouton(c.couleurAccent, true)} onClick={suivant} disabled={photos.length < 2}>Décoller ↗</button>
              <button type="button" style={bouton(c.couleurAccent)} aria-pressed={lecture} onClick={() => setLecture(l => !l)} disabled={photos.length < 2}>{lecture ? '⏸ Pause' : '▶ Lecture'}</button>
              <span aria-live="polite" style={{ fontSize: px(22), fontWeight: 700 }}>{haut + 1} / {photos.length}</span>
            </div>
          </div>
        </FeuilleCahier>
      )}

      {/* ── TARIFS ── */}
      {voir.tarifs && (
        <FeuilleCahier {...fc} i={5} id="tarifs">
          {titreSection(c.titreTarifs, c.texteTarifs)}
          <div style={{ display: 'grid', gap: mobile ? 26 : 30, gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', paddingTop: 8 }}>
            {tarifs.map((t, i) => (
              <div key={i} className="cn-rev cn-postit" style={{ position: 'relative', background: postit[(i + 1) % 4], color: texteSur(postit[(i + 1) % 4]), padding: '26px 18px 18px', textAlign: 'center', transform: `rotate(${[1.6, -2, 1.1][i % 3]}deg)`, boxShadow: '4px 8px 14px rgba(0,0,0,.22)', lineHeight: 1.2 }}>
                <div aria-hidden="true" style={{ position: 'absolute', top: -12, left: '50%', width: 70, height: 22, marginLeft: -35, background: 'rgba(255,255,255,.55)', transform: 'rotate(2deg)' }} />
                <h3 style={{ margin: 0, fontSize: px(mobile ? 27 : 30), fontWeight: 700 }}>{t.nom}</h3>
                {t.prix && <p style={{ margin: '6px 0', fontSize: px(mobile ? 34 : 40), fontWeight: 700, color: c.couleurMarge === texteSur(postit[(i + 1) % 4]) ? encre : encre }}>{t.prix}</p>}
                {t.detail && <p style={{ margin: 0, fontSize: px(21), lineHeight: 1.25 }}>{t.detail}</p>}
              </div>
            ))}
          </div>
          {c.noteTarifs && <p style={{ margin: `${ligne}px 0 0`, fontSize: px(22), color: doux }}>✎ {c.noteTarifs}</p>}
        </FeuilleCahier>
      )}

      {/* ── INSCRIPTION (formulaire de contact) ── */}
      {voir.inscription && (
        <FeuilleCahier {...fc} i={6} id="inscription">
          {titreSection(c.titreInscription, c.texteInscription)}
          <div style={{ maxWidth: 700 }}>
            <AddonContactVitrine
              isMobile={mobile}
              theme={{ primary: c.couleurAccent, bg: papier, text: encre, textDim: doux, border: voile(encre, '77'), fontTitre: police.famille, fontTexte: police.famille, taille: 'grand' }}
              data={{
                titre: '',
                champs: champsInscription,
                boutonTexte: c.boutonInscription,
                messageSuccesTitre: c.succesTitre,
                messageSuccesTexte: c.succesTexte,
                messageSuccesEmoji: '✅',
                endpoint: '/api/vitrines-contact',
                vendeurId: vendeurId || 0,
                templateId: 'vitrine-cahier',
              }}
            />
          </div>
        </FeuilleCahier>
      )}

      {/* ── HORAIRES ET CONTACT ── */}
      {voir.horaires && (
        <FeuilleCahier {...fc} i={7} id="horaires">
          {titreSection(c.titreHoraires, '')}
          <div style={{ display: 'grid', gap: 26, gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))' }}>
            {horaires.length > 0 && (
              <div className="cn-rev cn-ligne">
                <h3 style={{ margin: 0, fontSize: px(30), lineHeight: `${ligne}px`, fontWeight: 700 }}>🕗 Heures d’ouverture</h3>
                {horaires.map((h, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, minHeight: ligne }}>
                    <span>{h.jour}</span><strong style={{ textAlign: 'right', color: c.couleurMarge }}>{h.heures}</strong>
                  </div>
                ))}
              </div>
            )}
            {(adresse || c.telephone || c.courriel) && (
              <div className="cn-rev cn-ligne">
                <h3 style={{ margin: 0, fontSize: px(30), lineHeight: `${ligne}px`, fontWeight: 700 }}>📍 Où nous trouver</h3>
                {adresse && <p style={{ margin: 0 }}>{adresse}</p>}
                {c.telephone && <p style={{ margin: 0 }}>☎ <a href={lienTel(c.telephone)}>{c.telephone}</a></p>}
                {c.courriel && <p style={{ margin: 0, overflowWrap: 'anywhere' }}>✉ <a href={`mailto:${c.courriel}`}>{c.courriel}</a></p>}
              </div>
            )}
          </div>
        </FeuilleCahier>
      )}

      {/* ── RÉSERVATION ET ABONNEMENT (add-ons) ── */}
      <AddonsReservationVitrine siteId={siteId} reservationActive={reservationActive} abonnementActif={abonnementActif}
        idReservation="cn-reserver" idAbonnement="cn-abonnements" theme={themeAddon} />

      {/* ── PUB SPONSOR (add-on) ── */}
      {pubActive && !!vendeurId && (
        <div style={{ maxWidth: 1040, margin: '0 auto', padding: '10px 16px 30px' }}>
          <div style={{ background: papier, borderRadius: 6, padding: 16, boxShadow: '0 10px 24px rgba(60,40,10,.25)' }}>
            <AddonPubSponsor theme={themeAddon} data={{ siteId: vendeurId, gestionnaireId: vendeurId, pubActive, categorieSite: 'general', titreLabel: 'Nos partenaires' }} />
          </div>
        </div>
      )}

      <footer style={{ borderTop: `3px solid ${encre}`, background: papier, textAlign: 'center', padding: mobile ? '26px 16px' : '34px 40px', marginTop: 30 }}>
        {!!vendeurId && (
          <div style={{ maxWidth: 900, margin: '0 auto 18px', textAlign: 'left' }}>
            <BoutiqueInfolettre gestionnaireId={vendeurId} couleur={c.couleurAccent}
              theme={{ titre: encre, doux, bord: voile(encre, '44'), champFond: papier, champBord: voile(encre, '77'), champTexte: encre, boutonTexte: texteSur(c.couleurAccent) }} />
          </div>
        )}
        <p style={{ margin: 0, fontSize: px(22), lineHeight: 1.3 }}>© {new Date().getFullYear()} {c.nom}{c.piedDePage ? ` — ${c.piedDePage}` : ''}</p>
        {!cacherBadge && <p style={{ margin: '6px 0 0', fontSize: px(18), color: doux, lineHeight: 1.3 }}>Propulsé par <strong>e-Vend Studio</strong></p>}
      </footer>
    </div>
  );
}