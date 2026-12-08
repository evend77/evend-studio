// CHEMIN : src/templates/TemplateIngenierie.tsx
// e-Vend Studio — Template « Bureau d'ingénierie » (vitrine-ingenierie)
// Style : une idée griffonnée sur une serviette de restaurant, puis une chronologie qui se trace en défilant
// (croquis, plan bleu, calculs, prototype, essais) jusqu'au produit fini avec ses repères.
// Le contenu est enregistré dans config.ingenierie du site.
// Add-ons branchés ici : Contact (soumission), Réservation/Abonnement, Pub sponsor, « Cacher Propulsé par », Infolettre.
// Les politiques sont ajoutées sous le site par SitePreview (PolitiquesVitrine).

import React, { useEffect, useRef, useState } from 'react';
import AddonContactVitrine from '../addons/contact/AddonContactVitrine';
import AddonPubSponsor from '../addons/pub-sponsor/AddonPubSponsor';
import AddonsReservationVitrine, { PropsReservationVitrine } from '../addons/vitrine/AddonsReservationVitrine';
import BoutiqueInfolettre from '../components/BoutiqueInfolettre';
import { completer, pex, texteSur, useCacherBadge, useLargeur, voile } from './communVitrine';
import { Calculs, CroquisIdee, CroquisIso, CroquisServiette, DroneFini, FiltresIngenierie, PlanBleu, Stylo, Tasse, VISUELS } from './DessinsIngenierie';
import type { VisuelEtape } from './DessinsIngenierie';

// ─── TYPES ────────────────────────────────────────────────────────────────────

export type PoliceIngenierie = 'caveat' | 'kalam' | 'shadows';
export type SectionIngenierie = 'parcours' | 'produit' | 'services' | 'equipe' | 'soumission' | 'horaires';

export interface EtapeIngenierie { etiquette: string; titre: string; texte: string; visuel: VisuelEtape; photo: string; }
export interface ReperIngenierie { texte: string; x: number; y: number; cote: 'g' | 'd'; }
export interface SpecIngenierie { nom: string; valeur: string; }
export interface ServiceIngenierie { titre: string; texte: string; }
export interface MembreIngenierie { nom: string; role: string; texte: string; photo: string; }
export interface HoraireIngenierie { jour: string; heures: string; }

export interface ConfigIngenierie {
  nom: string;
  surtitre: string;
  titre: string;
  intro: string;
  noteHeure: string;
  motIdee: string;
  formules: string[];
  boutonPrincipal: string;
  boutonSecondaire: string;

  police: PoliceIngenierie;
  couleurTable: string;
  couleurServiette: string;
  couleurEncre: string;
  couleurPlan: string;
  couleurTrait: string;
  couleurAccent: string;
  couleurStudio: string;
  couleurTexte: string;

  titreParcours: string;
  texteParcours: string;
  refPlan: string;
  etapes: EtapeIngenierie[];

  surtitreProduit: string;
  titreProduit: string;
  texteProduit: string;
  photoProduit: string;
  reperes: ReperIngenierie[];
  specs: SpecIngenierie[];

  titreServices: string;
  texteServices: string;
  services: ServiceIngenierie[];

  titreEquipe: string;
  texteEquipe: string;
  equipe: MembreIngenierie[];

  titreSoumission: string;
  texteSoumission: string;
  boutonSoumission: string;
  succesTitre: string;
  succesTexte: string;

  titreHoraires: string;
  horaires: HoraireIngenierie[];
  adresse: string;
  telephone: string;
  courriel: string;

  sections: Record<SectionIngenierie, boolean>;
  piedDePage: string;
  animations: boolean;
}

export const POLICES_INGENIERIE: Record<PoliceIngenierie, { nom: string; famille: string; lien: string; echelle: number }> = {
  caveat: { nom: 'Caveat (stylo, légère)', famille: "'Caveat', 'Segoe Script', cursive", lien: 'Caveat:wght@400;700', echelle: 1.18 },
  kalam: { nom: 'Kalam (stylo, bien lisible)', famille: "'Kalam', 'Segoe Script', cursive", lien: 'Kalam:wght@400;700', echelle: 0.95 },
  shadows: { nom: 'Shadows Into Light (marqueur)', famille: "'Shadows Into Light', 'Segoe Script', cursive", lien: 'Shadows+Into+Light', echelle: 1.08 },
};

export const SECTIONS_INGENIERIE: [SectionIngenierie, string][] = [
  ['parcours', 'Parcours (chronologie)'], ['produit', 'Produit fini'], ['services', 'Services (légende)'],
  ['equipe', 'Équipe (cartouches)'], ['soumission', 'Demande de soumission'], ['horaires', 'Horaires et contact'],
];

export const CONFIG_INGENIERIE_DEFAUT: ConfigIngenierie = {
  nom: 'Croquis Ingénierie',
  surtitre: 'Conception · prototypage · essais',
  titre: 'Les grandes idées commencent souvent sur une serviette.',
  intro: 'Une formule griffonnée au restaurant, un croquis tracé entre deux cafés : c’est là que tout commence. Nous transformons ces idées en plans, en prototypes et en produits qui fonctionnent.',
  noteHeure: 'Table 6 · 21 h 42',
  motIdee: 'IDÉE !',
  formules: ['4 T ≥ m · g', '45 min de vol ?', 'portée = 12 km'],
  boutonPrincipal: 'Demander une soumission',
  boutonSecondaire: 'Voir le parcours',

  police: 'caveat',
  couleurTable: '#c9a97a',
  couleurServiette: '#fbf6ea',
  couleurEncre: '#1f3b8f',
  couleurPlan: '#14437f',
  couleurTrait: '#dcecff',
  couleurAccent: '#ff7a1a',
  couleurStudio: '#f4f7fb',
  couleurTexte: '#14233c',

  titreParcours: 'De la serviette au produit fini',
  texteParcours: 'Chaque projet suit le même chemin : on dessine, on calcule, on construit, on teste. Faites défiler pour voir comment une idée devient réalité.',
  refPlan: 'DRONE LIV-01 · ÉCH. 1:5',
  etapes: [
    { etiquette: 'Jour 1', titre: 'L’idée', texte: 'Tout commence autour d’une table : une question, un croquis, une formule griffonnée sur une serviette.', visuel: 'idee', photo: '' },
    { etiquette: 'Semaine 1', titre: 'Croquis et concept', texte: 'On explore plusieurs formes, on compare, on garde la plus prometteuse. Le crayon passe avant l’ordinateur.', visuel: 'croquis', photo: '' },
    { etiquette: 'Semaine 3', titre: 'Plan bleu', texte: 'Le concept devient un plan précis : vues, coupes, cotes et tolérances. Chaque pièce est définie au millimètre.', visuel: 'plan', photo: '' },
    { etiquette: 'Semaine 5', titre: 'Calculs et simulations', texte: 'Résistance, poussée, autonomie : on valide par le calcul avant de fabriquer quoi que ce soit.', visuel: 'calculs', photo: '' },
    { etiquette: 'Semaine 8', titre: 'Prototype', texte: 'Atelier, imprimante 3D, électronique : une première version fonctionnelle prend forme entre nos mains.', visuel: 'aucun', photo: pex(10699354, 900) },
    { etiquette: 'Semaine 12', titre: 'Essais en conditions réelles', texte: 'Vent, froid, charge maximale : on teste, on mesure, on corrige jusqu’à ce que tout soit conforme.', visuel: 'aucun', photo: pex(3094017, 900) },
  ],

  surtitreProduit: 'Produit fini',
  titreProduit: 'Le drone LIV-01, prêt à voler',
  texteProduit: 'Voici le résultat : léger, robuste et pensé pour la livraison. Chaque repère ci-dessous correspond à une décision prise sur le plan.',
  photoProduit: '',
  reperes: [
    { texte: 'Hélices en carbone', x: 33, y: 30, cote: 'g' },
    { texte: 'Batterie : 45 min de vol', x: 47, y: 48, cote: 'g' },
    { texte: 'Caméra stabilisée', x: 50, y: 57, cote: 'g' },
    { texte: 'Capteurs anti-obstacles', x: 53, y: 46, cote: 'd' },
    { texte: 'Moteurs sans balais', x: 73, y: 57, cote: 'd' },
    { texte: 'Colis jusqu’à 2 kg', x: 50, y: 68, cote: 'd' },
  ],
  specs: [
    { nom: 'Autonomie', valeur: '45 min' },
    { nom: 'Charge utile', valeur: '2 kg' },
    { nom: 'Portée', valeur: '12 km' },
    { nom: 'Poids à vide', valeur: '1,8 kg' },
  ],

  titreServices: 'Ce que nous faisons',
  texteServices: 'Comme sur un plan : chaque symbole renvoie à un service.',
  services: [
    { titre: 'Conception mécanique et industrielle', texte: 'Modélisation 3D, choix des matériaux, conception pour la fabrication.' },
    { titre: 'Plans et dessins techniques', texte: 'Plans de détail, cotation, nomenclatures et dossiers de fabrication.' },
    { titre: 'Calculs et simulations', texte: 'Résistance, thermique, fluides et vibrations, avant de couper du métal.' },
    { titre: 'Prototypage rapide', texte: 'Impression 3D, usinage, électronique : un prototype fonctionnel en quelques semaines.' },
    { titre: 'Essais et validation', texte: 'Bancs d’essai, mesures, rapports et corrections jusqu’à la conformité.' },
    { titre: 'Industrialisation', texte: 'Passage en production : fournisseurs, coûts et documentation.' },
  ],

  titreEquipe: 'Les signatures au bas du plan',
  texteEquipe: 'Des ingénieurs et des techniciens qui aiment autant le crayon que le simulateur.',
  equipe: [
    { nom: 'Marie-Ève Tanguay', role: 'Ingénieure en chef · mécanique', texte: 'Dix-huit ans à transformer des croquis en produits livrés.', photo: '' },
    { nom: 'Karim Haddad', role: 'Électronique et logiciel embarqué', texte: 'Il fait parler les capteurs et obéir les moteurs.', photo: '' },
    { nom: 'Julien Pelletier', role: 'Prototypage et essais', texte: 'Si ça casse, il le saura avant tout le monde.', photo: '' },
  ],

  titreSoumission: 'Demande de soumission',
  texteSoumission: 'Décrivez votre idée, même si elle est encore griffonnée sur une serviette. Nous vous répondons sous deux jours ouvrables.',
  boutonSoumission: 'Envoyer ma demande',
  succesTitre: 'Merci !',
  succesTexte: 'Votre demande est bien reçue. Nous l’étudions et nous vous répondons très bientôt.',

  titreHoraires: 'Nous joindre',
  horaires: [
    { jour: 'Lundi au vendredi', heures: '8 h – 17 h' },
    { jour: 'Samedi et dimanche', heures: 'Fermé' },
  ],
  adresse: '120, rue de l’Industrie, Ville',
  telephone: '(514) 555-0142',
  courriel: 'info@croquis-ingenierie.ca',

  sections: { parcours: true, produit: true, services: true, equipe: true, soumission: true, horaires: true },
  piedDePage: 'Tous droits réservés.',
  animations: true,
};

const COULEURS: (keyof ConfigIngenierie)[] = ['couleurTable', 'couleurServiette', 'couleurEncre', 'couleurPlan', 'couleurTrait', 'couleurAccent', 'couleurStudio', 'couleurTexte'];
const estCouleur = (v: any) => typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v);
const texte = (v: any, d: string) => (typeof v === 'string' ? v : d);
const liste = (v: any): any[] => (Array.isArray(v) ? v.filter(x => x && typeof x === 'object') : []);
const pourcent = (v: any, d: number) => (typeof v === 'number' && isFinite(v) ? Math.max(0, Math.min(100, v)) : d);

export function completerIngenierie(c: any): ConfigIngenierie {
  const d = CONFIG_INGENIERIE_DEFAUT;
  const r = completer(d, c) as any;
  const s: any = { ...r };
  COULEURS.forEach(k => { if (!estCouleur(r[k])) s[k] = (d as any)[k]; });
  if (!(r.police in POLICES_INGENIERIE)) s.police = d.police;
  s.animations = r.animations !== false;
  s.sections = { ...d.sections, ...(r.sections && typeof r.sections === 'object' ? r.sections : {}) };
  s.formules = (Array.isArray(r.formules) ? r.formules : []).filter((x: any) => typeof x === 'string').slice(0, 6);
  const visuels = VISUELS.map(v => v[0]);
  s.etapes = liste(r.etapes).slice(0, 12).map(x => ({ etiquette: texte(x.etiquette, ''), titre: texte(x.titre, ''), texte: texte(x.texte, ''), visuel: visuels.indexOf(x.visuel) >= 0 ? x.visuel : 'plan', photo: texte(x.photo, '') }));
  s.reperes = liste(r.reperes).slice(0, 10).map(x => ({ texte: texte(x.texte, ''), x: pourcent(x.x, 50), y: pourcent(x.y, 50), cote: x.cote === 'd' ? 'd' : 'g' }));
  s.specs = liste(r.specs).slice(0, 8).map(x => ({ nom: texte(x.nom, ''), valeur: texte(x.valeur, '') }));
  s.services = liste(r.services).slice(0, 14).map(x => ({ titre: texte(x.titre, ''), texte: texte(x.texte, '') }));
  s.equipe = liste(r.equipe).slice(0, 12).map(x => ({ nom: texte(x.nom, ''), role: texte(x.role, ''), texte: texte(x.texte, ''), photo: texte(x.photo, '') }));
  s.horaires = liste(r.horaires).slice(0, 10).map(x => ({ jour: texte(x.jour, ''), heures: texte(x.heures, '') }));
  return s as ConfigIngenierie;
}

// ─── OUTILS ───────────────────────────────────────────────────────────────────

const SANS = "'Segoe UI', system-ui, -apple-system, Roboto, Helvetica, Arial, sans-serif";
const MONO = "'Courier New', ui-monospace, Menlo, monospace";
const fondImage = (url: string) => (url ? `url("${url.replace(/["\\\n\r]/g, encodeURIComponent)}")` : undefined);
const lienTel = (t: string) => `tel:${t.replace(/[^\d+]/g, '')}`;
const initiales = (n: string) => n.split(/\s+/).filter(Boolean).slice(0, 2).map(m => m.charAt(0).toUpperCase()).join('');

// Texte qui « s'écrit » mot après mot (animation déclenchée par .ig-vu)
function Ecrit({ t, debut = 0.3, pas = 0.12 }: { t: string; debut?: number; pas?: number }) {
  const mots = t.split(/\s+/).filter(Boolean);
  return (
    <>
      {mots.map((m, i) => (
        <React.Fragment key={i}>
          <span className="ig-w" style={{ ['--wd' as any]: `${debut + i * pas}s` }}>{m}</span>{i < mots.length - 1 ? ' ' : ''}
        </React.Fragment>
      ))}
    </>
  );
}

// Nombre qui monte jusqu'à sa valeur quand il devient visible
function Compteur({ valeur, anime }: { valeur: string; anime: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const m = /^(\D*?)(\d+(?:[.,]\d+)?)(.*)$/.exec(valeur);
  const cible = m ? parseFloat(m[2].replace(',', '.')) : 0;
  const virgule = m ? m[2].indexOf(',') >= 0 : false;
  const decimales = m && /[.,]/.test(m[2]) ? m[2].split(/[.,]/)[1].length : 0;
  const [affiche, setAffiche] = useState(m ? (anime ? 0 : cible) : 0);
  useEffect(() => {
    if (!m || !anime) { setAffiche(cible); return; }
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') { setAffiche(cible); return; }
    let raf = 0;
    let fini = false;
    const io = new IntersectionObserver(es => {
      if (fini || !es[0] || !es[0].isIntersecting) return;
      fini = true;
      io.disconnect();
      const debut = Date.now();
      const pas = () => {
        const q = Math.min(1, (Date.now() - debut) / 1400);
        setAffiche(cible * (1 - Math.pow(1 - q, 3)));
        if (q < 1) raf = requestAnimationFrame(pas);
      };
      raf = requestAnimationFrame(pas);
    }, { threshold: 0.4 });
    io.observe(el);
    return () => { io.disconnect(); if (raf) cancelAnimationFrame(raf); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [valeur, anime]);
  if (!m) return <span>{valeur}</span>;
  let nombre = affiche.toFixed(decimales);
  if (virgule) nombre = nombre.replace('.', ',');
  return <span ref={ref}>{m[1]}{nombre}{m[3]}</span>;
}

// Symboles de légende (comme sur un plan)
function Symbole({ i, c }: { i: number; c: string }) {
  const f = i % 6;
  return (
    <svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true" style={{ display: 'block', overflow: 'visible' }}>
      <g fill="none" stroke={c} strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round">
        {f === 0 && <circle cx="20" cy="20" r="13" />}
        {f === 1 && <path d="M20 6 L35 33 H5 Z" />}
        {f === 2 && <rect x="7" y="7" width="26" height="26" />}
        {f === 3 && <path d="M20 5 L33 12.5 V27.5 L20 35 L7 27.5 V12.5 Z" />}
        {f === 4 && <path d="M8 8 L32 32 M32 8 L8 32" />}
        {f === 5 && <path d="M20 5 L35 20 L20 35 L5 20 Z" />}
        {f !== 4 && <circle cx="20" cy="20" r="2.6" fill={c} />}
      </g>
    </svg>
  );
}

// Carte d'une étape de la chronologie (composant hors du principal pour ne pas se recréer à chaque rendu)
interface CtxEtape {
  e: EtapeIngenierie; i: number; mobile: boolean; anim: boolean; c: ConfigIngenierie; famille: string; echelle: number; cote: 'g' | 'd';
}
function CarteEtape({ e, i, mobile, c, famille, echelle, cote }: CtxEtape) {
  const encre = c.couleurEncre;
  const px = (n: number) => Math.round(n * echelle);
  const theme: 'papier' | 'bleu' | 'clair' = e.photo ? 'clair' : e.visuel === 'idee' || e.visuel === 'croquis' ? 'papier' : e.visuel === 'plan' || e.visuel === 'calculs' ? 'bleu' : 'clair';
  const direction = mobile ? 'ig-d' : cote === 'g' ? 'ig-g' : 'ig-d';
  const dessin = (() => {
    if (e.photo) return <div role="img" aria-label={e.titre || 'Photo'} style={{ width: '100%', paddingBottom: '62%', backgroundImage: fondImage(e.photo), backgroundSize: 'cover', backgroundPosition: 'center', backgroundColor: voile(c.couleurTexte, '22') }} />;
    if (e.visuel === 'idee') return <CroquisIdee encre={encre} accent={c.couleurAccent} />;
    if (e.visuel === 'croquis') return <CroquisIso encre={encre} />;
    if (e.visuel === 'plan') return <PlanBleu c={c.couleurTrait} refPlan={c.refPlan} />;
    if (e.visuel === 'calculs') return <Calculs c={c.couleurTrait} accent={c.couleurAccent} />;
    return null;
  })();
  const fond: React.CSSProperties = theme === 'papier'
    ? { backgroundColor: c.couleurServiette, backgroundImage: 'radial-gradient(circle at 1.5px 1.5px, rgba(80,60,30,.07) 1px, transparent 1.6px)', backgroundSize: '12px 12px', color: encre, boxShadow: '0 4px 0 rgba(0,0,0,.06), 0 18px 34px rgba(60,40,10,.3)', transform: `rotate(${i % 2 ? 1 : -1}deg)`, borderRadius: 3 }
    : theme === 'bleu'
      ? { backgroundColor: voile(c.couleurPlan, 'ff'), backgroundImage: `linear-gradient(${voile(c.couleurTrait, '22')} 1px, transparent 1px), linear-gradient(90deg, ${voile(c.couleurTrait, '22')} 1px, transparent 1px)`, backgroundSize: '18px 18px', color: c.couleurTrait, border: `2px solid ${voile(c.couleurTrait, 'aa')}`, boxShadow: '0 18px 36px rgba(0,10,40,.45)', borderRadius: 2 }
      : { backgroundColor: '#fff', color: c.couleurTexte, border: `1px solid ${voile(c.couleurTexte, '22')}`, boxShadow: '0 16px 34px rgba(20,35,60,.22)', borderRadius: 6 };
  const titreStyle: React.CSSProperties = theme === 'papier'
    ? { fontFamily: famille, fontSize: px(mobile ? 32 : 38), fontWeight: 700, lineHeight: 1.05 }
    : theme === 'bleu'
      ? { fontFamily: MONO, fontSize: mobile ? 17 : 19, fontWeight: 700, letterSpacing: 1.5, textTransform: 'uppercase' }
      : { fontFamily: SANS, fontSize: mobile ? 22 : 25, fontWeight: 800, lineHeight: 1.15 };
  const texteStyle: React.CSSProperties = theme === 'papier'
    ? { fontFamily: famille, fontSize: px(mobile ? 22 : 24), lineHeight: 1.2, opacity: 0.9 }
    : theme === 'bleu'
      ? { fontFamily: MONO, fontSize: mobile ? 13.5 : 14.5, lineHeight: 1.55, opacity: 0.92 }
      : { fontFamily: SANS, fontSize: mobile ? 15 : 16, lineHeight: 1.55, opacity: 0.85 };
  const coin = (pos: React.CSSProperties) => <span aria-hidden="true" style={{ position: 'absolute', width: 14, height: 14, borderColor: c.couleurAccent, borderStyle: 'solid', borderWidth: 0, ...pos }} />;
  return (
    <article className={`ig-rev ig-carte ${direction}`} style={{ position: 'relative', padding: mobile ? '16px 14px 18px' : '22px 24px 24px', ...fond }}>
      {theme === 'papier' && <div aria-hidden="true" style={{ position: 'absolute', top: -12, left: '50%', width: 86, height: 24, marginLeft: -43, background: 'rgba(255,255,255,.6)', transform: 'rotate(-3deg)', boxShadow: '0 1px 2px rgba(0,0,0,.15)' }} />}
      {theme === 'clair' && <>{coin({ top: 8, left: 8, borderTopWidth: 3, borderLeftWidth: 3 })}{coin({ top: 8, right: 8, borderTopWidth: 3, borderRightWidth: 3 })}{coin({ bottom: 8, left: 8, borderBottomWidth: 3, borderLeftWidth: 3 })}{coin({ bottom: 8, right: 8, borderBottomWidth: 3, borderRightWidth: 3 })}</>}
      {e.etiquette && <p style={{ margin: '0 0 8px', fontFamily: MONO, fontSize: 12, letterSpacing: 2, textTransform: 'uppercase', color: c.couleurAccent, fontWeight: 700 }}>{e.etiquette}</p>}
      {dessin && <div style={{ marginBottom: 14, overflow: 'hidden', borderRadius: theme === 'clair' ? 2 : 0, fontFamily: famille, color: encre }}>{dessin}</div>}
      <h3 style={{ margin: 0, ...titreStyle }}>{e.titre}</h3>
      {e.texte && <p style={{ margin: '8px 0 0', ...texteStyle }}>{e.texte}</p>}
    </article>
  );
}

interface Props extends PropsReservationVitrine {
  config?: Partial<ConfigIngenierie>;
  vendeurId?: number;
  pubActive?: boolean;
  isPreview?: boolean;
}

// ─── COMPOSANT ────────────────────────────────────────────────────────────────

export default function TemplateIngenierie({ config: partiel, vendeurId, pubActive, isPreview, siteId, reservationActive, abonnementActif }: Props) {
  const c = completerIngenierie(partiel);
  const { racine, largeur } = useLargeur();
  const mobile = largeur < 760;
  const cacherBadge = useCacherBadge(vendeurId);
  const [menuOuvert, setMenuOuvert] = useState(false);

  const police = POLICES_INGENIERIE[c.police];
  const encre = c.couleurEncre;
  const texteC = c.couleurTexte;
  const studio = c.couleurStudio;
  const accent = c.couleurAccent;
  const doux = voile(texteC, 'b3');
  const px = (n: number) => Math.round(n * police.echelle);

  // ── Apparition au défilement : chaque élément « ig-rev » reçoit « ig-vu » en entrant à l'écran ──
  const obs = useRef<IntersectionObserver | null>(null);
  useEffect(() => {
    const el = racine.current;
    if (!el) return;
    const reduit = typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const nouveaux: HTMLElement[] = Array.prototype.slice.call(el.querySelectorAll('.ig-rev:not([data-obs])'));
    const direct = !c.animations || reduit || typeof IntersectionObserver === 'undefined';
    if (!direct && !obs.current) {
      obs.current = new IntersectionObserver(entrees => {
        entrees.forEach(e => {
          if (e.isIntersecting) { (e.target as HTMLElement).classList.add('ig-vu'); if (obs.current) obs.current.unobserve(e.target); }
        });
      }, { threshold: 0.12 });
    }
    nouveaux.forEach(n => {
      n.setAttribute('data-obs', '1');
      const parent = n.parentElement;
      const rang = parent ? Array.prototype.indexOf.call(parent.children, n) : 0;
      n.style.setProperty('--d', `${Math.min(rang, 8) * 0.1}s`);
      if (direct) n.classList.add('ig-vu'); else if (obs.current) obs.current.observe(n);
    });
  });
  useEffect(() => () => {
    if (obs.current) { obs.current.disconnect(); obs.current = null; }
    if (racine.current) Array.prototype.forEach.call(racine.current.querySelectorAll('[data-obs]'), (n: Element) => n.removeAttribute('data-obs'));
  }, [racine]);

  // ── Défilement : la ligne du parcours se trace, le point lumineux avance, la serviette s'éloigne ──
  const conteneurParcours = useRef<HTMLDivElement>(null);
  const remplissage = useRef<HTMLDivElement>(null);
  const point = useRef<HTMLDivElement>(null);
  const serviette = useRef<HTMLDivElement>(null);
  const accueil = useRef<HTMLElement>(null);
  const nbEtapes = c.etapes.filter(e => e.titre).length;
  useEffect(() => {
    let raf = 0;
    const reduit = typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fige = !c.animations || reduit;
    const maj = () => {
      raf = 0;
      const vh = window.innerHeight || 800;
      const cont = conteneurParcours.current;
      if (cont) {
        const r = cont.getBoundingClientRect();
        const ancre = vh * 0.55;
        const p = fige ? 1 : Math.max(0, Math.min(1, (ancre - r.top) / Math.max(1, r.height)));
        if (remplissage.current) remplissage.current.style.transform = `scaleY(${p})`;
        if (point.current) { point.current.style.top = `${p * 100}%`; point.current.style.opacity = fige ? '0' : '1'; }
        Array.prototype.forEach.call(cont.querySelectorAll('.ig-noeud'), (n: Element) => {
          const nr = n.getBoundingClientRect();
          if (fige || nr.top + nr.height / 2 <= ancre) n.classList.add('ig-on'); else n.classList.remove('ig-on');
        });
      }
      const h = accueil.current;
      if (h && serviette.current && !fige) {
        const hr = h.getBoundingClientRect();
        const q = Math.max(0, Math.min(1, -hr.top / Math.max(1, hr.height)));
        serviette.current.style.transform = `translateY(${-q * 90}px) rotate(${-q * 2.5}deg) scale(${1 - q * 0.05})`;
        serviette.current.style.opacity = String(1 - q * 0.55);
      }
    };
    const demande = () => { if (!raf) raf = requestAnimationFrame(maj); };
    window.addEventListener('scroll', demande, true);
    window.addEventListener('resize', demande);
    demande();
    return () => { window.removeEventListener('scroll', demande, true); window.removeEventListener('resize', demande); if (raf) cancelAnimationFrame(raf); };
  }, [c.animations, nbEtapes, mobile, largeur]);

  // ── Clic sur l'accueil : un cerne de café se pose ──
  const [cernes, setCernes] = useState<{ id: number; x: number; y: number; t: number }[]>([]);
  const compteur = useRef(0);
  const clic = (e: React.MouseEvent<HTMLElement>) => {
    if (!c.animations || !accueil.current) return;
    const cible = e.target as Element;
    if (cible.closest && cible.closest('nav,button,a,input,select,textarea,label,[role="button"]')) return;
    const rect = accueil.current.getBoundingClientRect();
    const n = { id: ++compteur.current, x: e.clientX - rect.left, y: e.clientY - rect.top, t: 70 + Math.random() * 40 };
    setCernes(l => l.concat([n]).slice(-6));
  };

  useEffect(() => {
    if (!menuOuvert) return;
    const clavier = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenuOuvert(false); };
    window.addEventListener('keydown', clavier);
    return () => window.removeEventListener('keydown', clavier);
  }, [menuOuvert]);

  const aller = (id: string) => {
    setMenuOuvert(false);
    setTimeout(() => racine.current?.querySelector(`[data-ancre="${id}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
  };

  const etapes = c.etapes.filter(e => e.titre);
  const reperes = c.reperes.filter(r => r.texte);
  const specs = c.specs.filter(s => s.nom && s.valeur);
  const services = c.services.filter(s => s.titre);
  const equipe = c.equipe.filter(m => m.nom);
  const horaires = c.horaires.filter(h => h.jour);
  const adresse = c.adresse.trim();
  const formules = c.formules.filter(f => f.trim());

  const voir: Record<SectionIngenierie, boolean> = {
    parcours: c.sections.parcours && etapes.length > 0,
    produit: c.sections.produit,
    services: c.sections.services && services.length > 0,
    equipe: c.sections.equipe && equipe.length > 0,
    soumission: c.sections.soumission,
    horaires: c.sections.horaires && (horaires.length > 0 || !!adresse || !!c.telephone || !!c.courriel),
  };
  const menu: [string, string][] = ([
    ['parcours', 'Parcours'], ['produit', 'Produit fini'], ['services', 'Services'], ['equipe', 'Équipe'], ['soumission', 'Soumission'], ['horaires', 'Contact'],
  ] as [string, string][]).filter(([id]) => voir[id as SectionIngenierie]);

  const themeAddon = { primary: accent, bg: '#ffffff', cardBg: '#ffffff', border: voile(texteC, '55'), text: texteC, textDim: doux, fontTitre: SANS, fontTexte: SANS };

  const champsSoumission = [
    { id: 'nom', type: 'text' as const, label: 'Votre nom', requis: true },
    { id: 'email', type: 'email' as const, label: 'Courriel', requis: true },
    { id: 'telephone', type: 'tel' as const, label: 'Téléphone' },
    { id: 'entreprise', type: 'text' as const, label: 'Entreprise' },
    ...(services.length ? [{ id: 'service', type: 'select' as const, label: 'Service recherché', options: services.map(s => s.titre) }] : []),
    { id: 'message', type: 'textarea' as const, label: 'Décrivez votre projet', placeholder: 'Même une idée griffonnée sur une serviette est la bienvenue.', requis: true, largeurPleine: true },
  ];

  const bouton = (creux = false): React.CSSProperties => ({
    fontFamily: SANS, fontSize: mobile ? 15 : 16, fontWeight: 800, letterSpacing: 0.4, cursor: 'pointer', padding: '13px 26px',
    border: `2px solid ${creux ? texteSur(c.couleurTable) : texteC}`, borderRadius: 4, background: creux ? 'transparent' : accent, color: creux ? texteSur(c.couleurTable) : texteSur(accent),
    boxShadow: creux ? 'none' : `4px 4px 0 ${voile(texteC, '66')}`,
  });

  const texturePapier: React.CSSProperties = {
    backgroundColor: c.couleurServiette,
    backgroundImage: 'radial-gradient(circle at 1.5px 1.5px, rgba(80,60,30,.07) 1px, transparent 1.6px), repeating-linear-gradient(45deg, rgba(80,60,30,.025) 0 1px, transparent 1px 9px), repeating-linear-gradient(-45deg, rgba(80,60,30,.025) 0 1px, transparent 1px 9px)',
    backgroundSize: '12px 12px, auto, auto',
  };
  const tableBois: React.CSSProperties = {
    backgroundColor: c.couleurTable,
    backgroundImage: 'repeating-linear-gradient(90deg, rgba(60,35,10,.07) 0 3px, transparent 3px 22px), repeating-linear-gradient(90deg, rgba(255,255,255,.05) 0 2px, transparent 2px 57px), radial-gradient(ellipse at 50% 40%, rgba(255,255,255,.18), rgba(40,20,0,.28) 100%)',
  };

  const titreSection = (surtitre: string, t: string, intro: string, couleur = texteC, dim = doux) => (
    <div className="ig-rev ig-haut" style={{ marginBottom: mobile ? 26 : 38, maxWidth: 780 }}>
      {surtitre && <p style={{ margin: '0 0 8px', fontFamily: MONO, fontSize: 12.5, fontWeight: 700, letterSpacing: 3, textTransform: 'uppercase', color: accent }}>{surtitre}</p>}
      <h2 style={{ margin: 0, fontFamily: SANS, fontSize: mobile ? 28 : 40, fontWeight: 800, lineHeight: 1.1, color: couleur }}>{t}</h2>
      <svg aria-hidden="true" viewBox="0 0 220 10" width="180" height="10" style={{ display: 'block', margin: '10px 0 0', overflow: 'visible' }}>
        <path className="ig-trace" pathLength={1} style={{ animationDelay: '.5s' }} d="M2 6 Q40 0 80 5 T160 5 T218 4" fill="none" stroke={accent} strokeWidth="3.5" strokeLinecap="round" />
      </svg>
      {intro && <p style={{ margin: '14px 0 0', fontFamily: SANS, fontSize: mobile ? 15.5 : 17, lineHeight: 1.6, color: dim }}>{intro}</p>}
    </div>
  );

  // Repères du produit fini : positions des étiquettes sur les côtés (triées par hauteur)
  const mapX = (x: number) => (c.photoProduit ? x : mobile ? Math.max(3, Math.min(97, (x * 11.6 - 80 - 100) / 8)) : x);
  const mapY = (y: number) => (c.photoProduit ? y : mobile ? Math.max(3, Math.min(97, (y * 5.22 - 36 - 40) / 4.2)) : y);
  const cotes: ('g' | 'd')[] = ['g', 'd'];
  const posEtiquettes = reperes.map((r, i) => ({ r, i, y: 50 }));
  cotes.forEach(side => {
    const lst = reperes.map((r, i) => ({ r, i })).filter(o => o.r.cote === side).sort((a, b) => a.r.y - b.r.y);
    lst.forEach((o, k) => { posEtiquettes[o.i].y = lst.length === 1 ? 50 : 16 + (k * 68) / (lst.length - 1); });
  });

  const hauteurHero = isPreview ? 640 : undefined;

  return (
    <div ref={racine} className={c.animations ? 'ig' : 'ig ig-calme'}
      style={{ position: 'relative', fontFamily: SANS, color: texteC, background: studio, overflowX: 'clip', overflowWrap: 'break-word', minHeight: isPreview ? 700 : '100vh' }}>
      <link rel="stylesheet" href={`https://fonts.googleapis.com/css2?family=${police.lien}&display=swap`} />
      <FiltresIngenierie />
      <style>{`
        :where(.ig) *, :where(.ig) *::before, :where(.ig) *::after { box-sizing: border-box; }
        :where(.ig) a { color: inherit; }
        :where(.ig) button:focus-visible, :where(.ig) a:focus-visible, :where(.ig) [role="button"]:focus-visible { outline: 3px dashed ${accent}; outline-offset: 3px; }
        :where(.ig) .ig-rev { opacity: 0; }
        :where(.ig) .ig-vu { opacity: 1; }
        :where(.ig) .ig-vu.ig-haut { animation: ig-haut .9s ease-out var(--d, 0s) backwards; }
        :where(.ig) .ig-vu.ig-g { animation: ig-g .9s cubic-bezier(.2,.8,.2,1) .05s backwards; }
        :where(.ig) .ig-vu.ig-d { animation: ig-d .9s cubic-bezier(.2,.8,.2,1) .05s backwards; }
        :where(.ig) .ig-vu.ig-zoom { animation: ig-zoom 1s cubic-bezier(.2,.8,.2,1) backwards; }
        :where(.ig) .ig-vu.ig-deplie { animation: ig-deplie 1.1s cubic-bezier(.2,.8,.2,1) backwards; }
        :where(.ig) .ig-vu.ig-ligne { animation: ig-ligne .8s ease-out calc(var(--d, 0s) + .1s) backwards; }
        :where(.ig) .ig-vu .ig-w { display: inline-block; animation: ig-ecrit .55s ease-out var(--wd, 0s) backwards; }
        :where(.ig) .ig-ecrit { display: inline-block; opacity: 1; }
        :where(.ig) .ig-vu .ig-ecrit { animation: ig-ecrit .9s ease-out var(--wd, 0s) backwards; }
        :where(.ig) .ig-trace { stroke-dasharray: 1; stroke-dashoffset: 0; }
        :where(.ig) .ig-vu .ig-trace { animation: ig-trace .9s ease-out backwards; }
        :where(.ig) .ig-vu .ig-fade { animation: ig-fondu .7s ease-out backwards; }
        :where(.ig) .ig-vu .ig-cerne0 { animation: ig-pose .9s cubic-bezier(.2,.9,.3,1.1) 1.4s backwards; }
        :where(.ig) .ig-vu .ig-stylo { animation: ig-stylo 1.2s cubic-bezier(.2,.8,.2,1) .6s backwards; }
        :where(.ig) .ig-vu .ig-tasse { animation: ig-tasse 1s cubic-bezier(.2,.8,.2,1) .8s backwards; }
        :where(.ig) .ig-reflet { animation: ig-reflet 4s ease-in-out infinite; }
        :where(.ig) .ig-cerne { position: absolute; z-index: 5; pointer-events: none; border-radius: 50%; border: 5px solid rgba(96,52,20,.30); box-shadow: inset 0 0 0 2px rgba(96,52,20,.12), 0 0 0 1px rgba(96,52,20,.10); background: radial-gradient(circle, rgba(96,52,20,.05) 55%, rgba(96,52,20,.16) 100%); animation: ig-pose .8s cubic-bezier(.2,.9,.3,1.1) backwards; }
        :where(.ig) .ig-bascule { animation: ig-bascule 1.8s ease-in-out infinite; }
        :where(.ig) .ig-noeud { transition: background .4s, border-color .4s, color .4s, transform .4s; }
        :where(.ig) .ig-noeud.ig-on { background: ${accent} !important; border-color: ${accent} !important; color: ${texteSur(accent)} !important; transform: scale(1.18); box-shadow: 0 0 0 6px ${voile(accent, '44')}, 0 0 24px ${voile(accent, 'aa')}; }
        :where(.ig) .ig-point { animation: ig-point 1.6s ease-in-out infinite; }
        :where(.ig) .ig-carte { transition: transform .3s; }
        :where(.ig) .ig-ligne-leg { transition: background .25s, transform .25s; }
        :where(.ig) .ig-ligne-leg:hover { background: ${voile(accent, '1f')}; transform: translateX(6px); }
        :where(.ig) .ig-ligne-leg:hover .ig-sym { transform: rotate(90deg); }
        :where(.ig) .ig-sym { transition: transform .5s cubic-bezier(.3,1.4,.4,1); }
        :where(.ig) .ig-cartouche { transition: transform .3s, box-shadow .3s; }
        :where(.ig) .ig-cartouche:hover { transform: translateY(-6px); box-shadow: 8px 12px 0 ${voile(texteC, '33')}; }
        :where(.ig) .ig-onglet { transition: color .2s, border-color .2s; }
        :where(.ig) .ig-onglet:hover { color: ${accent}; border-color: ${accent}; }
        :where(.ig) .ig-vol { animation: ig-vol 4.5s ease-in-out infinite; }
        :where(.ig) .ig-ombre { transform-box: fill-box; transform-origin: center; animation: ig-ombre 4.5s ease-in-out infinite; }
        :where(.ig) .ig-tourne { transform-box: fill-box; transform-origin: center; animation: ig-tourne .42s linear infinite; }
        :where(.ig) .ig-clignote { animation: ig-clignote 1.3s ease-in-out infinite; }
        :where(.ig) .ig-halo { animation: ig-halo 5s ease-in-out infinite; }
        :where(.ig) .ig-cible::after { content: ''; position: absolute; inset: -7px; border-radius: 50%; border: 2px solid ${accent}; animation: ig-cible 2s ease-out infinite; }
        @keyframes ig-haut { from { opacity: 0; transform: translateY(34px); } }
        @keyframes ig-g { from { opacity: 0; transform: translateX(-70px) rotate(-3deg); } }
        @keyframes ig-d { from { opacity: 0; transform: translateX(70px) rotate(3deg); } }
        @keyframes ig-zoom { from { opacity: 0; transform: scale(.88); } }
        @keyframes ig-deplie { from { opacity: 0; transform: perspective(1300px) rotateX(64deg) scale(.82) translateY(50px); } }
        @keyframes ig-ligne { from { opacity: 0; transform: translateX(-26px); } }
        @keyframes ig-ecrit { from { clip-path: inset(-10% 100% -10% 0); } to { clip-path: inset(-10% -4% -10% 0); } }
        @keyframes ig-trace { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
        @keyframes ig-fondu { from { opacity: 0; } to { opacity: 1; } }
        @keyframes ig-pose { from { opacity: 0; transform: scale(1.7); filter: blur(5px); } to { opacity: 1; transform: scale(1); filter: blur(0); } }
        @keyframes ig-stylo { from { transform: translateX(-160px) rotate(-30deg); opacity: 0; } }
        @keyframes ig-tasse { from { transform: translateY(-80px) scale(1.3); opacity: 0; } }
        @keyframes ig-reflet { 0%, 100% { opacity: .18; } 50% { opacity: .4; } }
        @keyframes ig-bascule { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(9px); } }
        @keyframes ig-point { 0%, 100% { box-shadow: 0 0 0 4px ${voile(accent, '55')}, 0 0 18px ${voile(accent, 'cc')}; } 50% { box-shadow: 0 0 0 9px ${voile(accent, '22')}, 0 0 34px ${voile(accent, 'ee')}; } }
        @keyframes ig-vol { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-14px); } }
        @keyframes ig-ombre { 0%, 100% { transform: scale(1); opacity: 1; } 50% { transform: scale(.88); opacity: .7; } }
        @keyframes ig-tourne { to { transform: rotate(360deg); } }
        @keyframes ig-clignote { 0%, 100% { opacity: 1; } 50% { opacity: .15; } }
        @keyframes ig-halo { 0%, 100% { transform: scale(.95); opacity: .75; } 50% { transform: scale(1.05); opacity: 1; } }
        @keyframes ig-cible { from { transform: scale(.6); opacity: .9; } to { transform: scale(1.7); opacity: 0; } }
        :where(.ig).ig-calme .ig-rev { opacity: 1 !important; }
        :where(.ig).ig-calme *, :where(.ig).ig-calme *::before, :where(.ig).ig-calme *::after { animation: none !important; transition: none !important; }
        :where(.ig).ig-calme .ig-cerne { display: none; }
        @media (prefers-reduced-motion: reduce) {
          :where(.ig) .ig-rev { opacity: 1 !important; }
          :where(.ig) *, :where(.ig) *::before, :where(.ig) *::after { animation: none !important; transition: none !important; }
          :where(.ig) .ig-cerne { display: none; }
        }
      `}</style>

      {/* ── MENU ── */}
      <nav aria-label="Menu principal" style={{ position: isPreview ? 'sticky' : 'fixed', top: 0, left: 0, right: 0, zIndex: 40, background: voile(c.couleurServiette, 'f2'), backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)', borderBottom: `2px solid ${texteC}`, boxShadow: '0 4px 16px rgba(40,25,5,.22)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: mobile ? '8px 14px' : '10px 36px', maxWidth: 1240, margin: '0 auto' }}>
          <button type="button" onClick={() => { setMenuOuvert(false); racine.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: encre, fontFamily: police.famille, fontSize: px(mobile ? 26 : 32), fontWeight: 700, padding: 0, textAlign: 'left', lineHeight: 1.1 }}>
            ✎ {c.nom}
          </button>
          {mobile ? (
            <button type="button" aria-label={menuOuvert ? 'Fermer le menu' : 'Ouvrir le menu'} aria-expanded={menuOuvert} onClick={() => setMenuOuvert(o => !o)}
              style={{ background: c.couleurServiette, border: `2px solid ${texteC}`, borderRadius: 6, width: 46, height: 40, cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 5, padding: 0, flexShrink: 0 }}>
              {[0, 1, 2].map(i => <span key={i} style={{ display: 'block', width: 24, height: 3, borderRadius: 2, background: texteC }} />)}
            </button>
          ) : (
            <div style={{ display: 'flex', gap: 22, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
              {menu.map(([id, nom]) => (
                <button key={id} type="button" className="ig-onglet" onClick={() => aller(id)}
                  style={{ background: 'none', border: 'none', borderBottom: '2px solid transparent', cursor: 'pointer', color: texteC, fontFamily: MONO, fontSize: 13, fontWeight: 700, letterSpacing: 1.5, textTransform: 'uppercase', padding: '4px 0' }}>{nom}</button>
              ))}
            </div>
          )}
        </div>
        {mobile && menuOuvert && (
          <div style={{ background: c.couleurServiette, borderTop: `1px dashed ${voile(texteC, '66')}`, padding: '6px 14px 14px', display: 'flex', flexDirection: 'column', maxHeight: '70vh', overflowY: 'auto' }}>
            {menu.map(([id, nom], i) => (
              <button key={id} type="button" onClick={() => aller(id)}
                style={{ textAlign: 'left', background: 'none', border: 'none', borderBottom: `1px dashed ${voile(texteC, '44')}`, cursor: 'pointer', color: texteC, fontFamily: MONO, fontSize: 15, fontWeight: 700, letterSpacing: 1.5, textTransform: 'uppercase', padding: '12px 4px', display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ color: accent }}>{String(i + 1).padStart(2, '0')}</span>{nom}
              </button>
            ))}
          </div>
        )}
      </nav>
      {!isPreview && <div style={{ height: mobile ? 56 : 62, background: c.couleurTable }} />}

      {/* ── ACCUEIL : la serviette sur la table ── */}
      <header ref={accueil} onClick={clic} className="ig-rev" data-ancre="accueil"
        style={{ position: 'relative', ...tableBois, padding: mobile ? '34px 12px 54px' : '60px 24px 80px', minHeight: hauteurHero, overflow: 'hidden' }}>
        {/* stylo et tasse posés sur la table */}
        {!mobile && <div aria-hidden="true" className="ig-stylo" style={{ position: 'absolute', left: '2%', bottom: 46, transform: 'rotate(-14deg)', zIndex: 4 }}><Stylo couleur={encre} /></div>}
        <div aria-hidden="true" className="ig-tasse" style={{ position: 'absolute', right: mobile ? -22 : '2.5%', bottom: mobile ? 6 : 22, zIndex: 4, opacity: mobile ? 0.9 : 1 }}><Tasse taille={mobile ? 96 : 150} /></div>

        <div className="ig-rev ig-deplie" style={{ maxWidth: 1040, margin: '0 auto', position: 'relative', filter: 'drop-shadow(0 22px 22px rgba(40,22,4,.45))' }}>
          <div ref={serviette} style={{ willChange: 'transform' }}>
            <div style={{ position: 'relative', ...texturePapier, padding: mobile ? '26px 18px 40px' : '48px 56px 60px', transform: 'rotate(-0.8deg)', clipPath: 'polygon(0 0, 100% 0, 100% calc(100% - 58px), calc(100% - 58px) 100%, 0 100%)' }}>
              {/* plis de la serviette */}
              <div aria-hidden="true" style={{ position: 'absolute', left: 0, right: 0, top: '50%', height: 16, marginTop: -8, background: 'linear-gradient(180deg, transparent, rgba(60,40,10,.07), transparent)' }} />
              <div aria-hidden="true" style={{ position: 'absolute', top: 0, bottom: 0, left: '36%', width: 14, marginLeft: -7, background: 'linear-gradient(90deg, transparent, rgba(60,40,10,.05), transparent)' }} />
              {/* cerne de café déjà posé */}
              {!mobile && <div aria-hidden="true" className="ig-cerne0" style={{ position: 'absolute', right: '4%', bottom: '14%', width: 118, height: 118, borderRadius: '50%', border: '6px solid rgba(96,52,20,.26)', boxShadow: 'inset 0 0 0 3px rgba(96,52,20,.10)', background: 'radial-gradient(circle, rgba(96,52,20,.04) 55%, rgba(96,52,20,.13) 100%)', transform: 'rotate(10deg)' }} />}

              <div style={{ position: 'relative', display: 'grid', gap: mobile ? 8 : 34, gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'minmax(0, 1.12fr) minmax(0, 0.88fr)', alignItems: 'start' }}>
                <div style={{ minWidth: 0, color: encre, fontFamily: police.famille }}>
                  {c.noteHeure && <p style={{ margin: 0, fontSize: px(mobile ? 20 : 22), opacity: 0.7 }}><span className="ig-ecrit" style={{ ['--wd' as any]: '1s' }}>✎ {c.noteHeure}</span></p>}
                  {c.surtitre && <p style={{ margin: '2px 0 0', fontSize: px(mobile ? 20 : 22), fontWeight: 700, color: accent }}><span className="ig-ecrit" style={{ ['--wd' as any]: '1.25s' }}>{c.surtitre}</span></p>}
                  <h1 style={{ margin: '10px 0 14px', fontFamily: police.famille, fontSize: px(mobile ? 44 : 62), lineHeight: 1.02, fontWeight: 700, color: encre }}>
                    <Ecrit t={c.titre} debut={1.5} pas={0.14} />
                  </h1>
                  {c.intro && <p style={{ margin: 0, fontSize: px(mobile ? 23 : 27), lineHeight: 1.18, color: voile(encre, 'dd'), maxWidth: 560 }}><Ecrit t={c.intro} debut={1.5 + c.titre.split(/\s+/).filter(Boolean).length * 0.14 + 0.2} pas={0.05} /></p>}
                </div>
                <div style={{ position: 'relative', minWidth: 0, color: encre, fontFamily: police.famille, maxWidth: mobile ? 420 : undefined, margin: mobile ? '10px auto 0' : 0, width: '100%' }}>
                  <CroquisServiette encre={encre} base={2.4} />
                  {c.motIdee && (
                    <div aria-hidden="true" style={{ position: 'absolute', right: mobile ? 0 : -6, top: mobile ? -6 : -14, color: accent, fontSize: px(mobile ? 30 : 38), fontWeight: 700, transform: 'rotate(8deg)' }}>
                      <svg viewBox="0 0 150 70" preserveAspectRatio="none" style={{ position: 'absolute', left: '-14%', top: '-22%', width: '128%', height: '150%', overflow: 'visible', pointerEvents: 'none' }}>
                        <path className="ig-trace" pathLength={1} style={{ animationDelay: '6.6s', animationDuration: '1s' }} d="M20 40 C6 10 100 0 140 20 C160 40 120 66 70 64 C24 62 4 46 22 22" fill="none" stroke={accent} strokeWidth="3.4" strokeLinecap="round" />
                      </svg>
                      <span className="ig-ecrit" style={{ ['--wd' as any]: '6.2s', position: 'relative' }}>{c.motIdee}</span>
                    </div>
                  )}
                  {formules.length > 0 && (
                    <div style={{ marginTop: 6 }}>
                      {formules.map((f, i) => (
                        <p key={i} style={{ margin: '2px 0', fontSize: px(mobile ? 26 : 30), fontWeight: 700, lineHeight: 1.1, transform: `rotate(${[-1.5, 1, -0.6][i % 3]}deg)`, transformOrigin: '0 50%' }}>
                          <span className="ig-ecrit" style={{ ['--wd' as any]: `${7.2 + i * 0.9}s`, animationDuration: '1s' }}>{f}</span>
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              <p aria-hidden="true" style={{ position: 'absolute', left: 0, right: 0, bottom: 16, textAlign: 'center', margin: 0, fontFamily: SANS, fontSize: 11, letterSpacing: mobile ? 3 : 6, textTransform: 'uppercase', color: 'rgba(60,40,10,.28)', fontWeight: 700 }}>◈ {c.nom} ◈</p>
            </div>
            {/* coin replié */}
            <div aria-hidden="true" style={{ position: 'absolute', right: 0, bottom: 0, width: 58, height: 58, background: `linear-gradient(135deg, ${c.couleurServiette}, #e4dbc4)`, clipPath: 'polygon(0 0, 100% 0, 0 100%)', boxShadow: '-3px -3px 6px rgba(0,0,0,.2)' }} />
          </div>
        </div>

        {/* boutons posés sur la table */}
        <div style={{ position: 'relative', zIndex: 3, display: 'flex', gap: 14, flexWrap: 'wrap', justifyContent: 'center', marginTop: mobile ? 34 : 46 }}>
          {c.boutonPrincipal && voir.soumission && <button type="button" style={bouton()} onClick={() => aller('soumission')}>{c.boutonPrincipal}</button>}
          {c.boutonSecondaire && voir.parcours && <button type="button" style={bouton(true)} onClick={() => aller('parcours')}>{c.boutonSecondaire}</button>}
        </div>
        {voir.parcours && !mobile && (
          <div aria-hidden="true" className="ig-bascule" style={{ textAlign: 'center', marginTop: 22, color: texteSur(c.couleurTable), fontFamily: police.famille, fontSize: px(26), position: 'relative', zIndex: 3 }}>↓ Voyez ce que devient l’idée</div>
        )}
        {cernes.map(n => <div key={n.id} aria-hidden="true" className="ig-cerne" style={{ left: n.x - n.t / 2, top: n.y - n.t / 2, width: n.t, height: n.t }} />)}
      </header>

      {/* ── PARCOURS : la ligne se trace en défilant ── */}
      {voir.parcours && (
        <section data-ancre="parcours" style={{ position: 'relative', background: `linear-gradient(180deg, ${c.couleurTable} 0%, ${c.couleurTable} 3%, ${c.couleurPlan} 20%, ${c.couleurPlan} 68%, ${studio} 100%)`, padding: mobile ? '40px 14px 40px' : '70px 24px 60px' }}>
          <div aria-hidden="true" style={{ position: 'absolute', inset: 0, backgroundImage: `linear-gradient(${voile(c.couleurTrait, '1a')} 1px, transparent 1px), linear-gradient(90deg, ${voile(c.couleurTrait, '1a')} 1px, transparent 1px), linear-gradient(${voile(c.couleurTrait, '26')} 1px, transparent 1px), linear-gradient(90deg, ${voile(c.couleurTrait, '26')} 1px, transparent 1px)`, backgroundSize: '24px 24px, 24px 24px, 120px 120px, 120px 120px', WebkitMaskImage: 'linear-gradient(180deg, transparent 10%, #000 28%, #000 62%, transparent 92%)', maskImage: 'linear-gradient(180deg, transparent 10%, #000 28%, #000 62%, transparent 92%)', pointerEvents: 'none' }} />
          <div style={{ position: 'relative', maxWidth: 1100, margin: '0 auto' }}>
            <div className="ig-rev ig-haut" style={{ marginBottom: mobile ? 34 : 56, maxWidth: 760, color: texteSur(c.couleurTable) }}>
              <h2 style={{ margin: 0, fontFamily: police.famille, fontSize: px(mobile ? 40 : 60), lineHeight: 1.05, fontWeight: 700 }}><Ecrit t={c.titreParcours} debut={0.3} /></h2>
              <svg aria-hidden="true" viewBox="0 0 300 12" width="240" height="12" style={{ display: 'block', margin: '8px 0 0', overflow: 'visible' }}>
                <path className="ig-trace" pathLength={1} style={{ animationDelay: '1.2s', animationDuration: '1.1s' }} d="M2 7 Q60 0 120 6 T230 5 T298 4" fill="none" stroke={accent} strokeWidth="4" strokeLinecap="round" />
              </svg>
              {c.texteParcours && <p style={{ margin: '12px 0 0', fontFamily: police.famille, fontSize: px(mobile ? 22 : 26), lineHeight: 1.2, opacity: 0.88 }}>{c.texteParcours}</p>}
            </div>

            <div ref={conteneurParcours} style={{ position: 'relative' }}>
              {/* la ligne, son remplissage et le point lumineux */}
              <div aria-hidden="true" style={{ position: 'absolute', top: 0, bottom: 0, left: mobile ? 21 : '50%', width: 4, marginLeft: -2, background: 'rgba(130,145,170,.4)', borderRadius: 2 }}>
                <div ref={remplissage} style={{ position: 'absolute', inset: 0, background: accent, borderRadius: 2, transformOrigin: '50% 0', transform: 'scaleY(0)', boxShadow: `0 0 14px ${voile(accent, 'aa')}` }} />
                <div ref={point} className="ig-point" style={{ position: 'absolute', left: '50%', top: 0, width: 20, height: 20, marginLeft: -10, marginTop: -10, borderRadius: '50%', background: '#fff', border: `4px solid ${accent}` }} />
              </div>
              {etapes.map((e, i) => {
                const cote: 'g' | 'd' = i % 2 === 0 ? 'g' : 'd';
                const carte = <CarteEtape e={e} i={i} mobile={mobile} anim={c.animations} c={c} famille={police.famille} echelle={police.echelle} cote={cote} />;
                const noeud = (
                  <div className="ig-noeud" style={{ width: mobile ? 44 : 54, height: mobile ? 44 : 54, borderRadius: '50%', background: studio, border: `3px solid ${texteC}`, color: texteC, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: MONO, fontWeight: 800, fontSize: mobile ? 14 : 17, margin: mobile ? '10px 0 0' : '22px auto 0', position: 'relative', zIndex: 2 }}>{String(i + 1).padStart(2, '0')}</div>
                );
                return (
                  <div key={i} style={{ display: 'grid', gridTemplateColumns: mobile ? '44px minmax(0, 1fr)' : 'minmax(0, 1fr) 72px minmax(0, 1fr)', gap: mobile ? 14 : 0, paddingBottom: mobile ? 34 : 64, alignItems: 'start' }}>
                    {mobile ? (
                      <><div style={{ position: 'relative', marginLeft: -0 }}>{noeud}</div>{carte}</>
                    ) : cote === 'g' ? (
                      <><div style={{ paddingRight: 30 }}>{carte}</div><div>{noeud}</div><div /></>
                    ) : (
                      <><div /><div>{noeud}</div><div style={{ paddingLeft: 30 }}>{carte}</div></>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ── PRODUIT FINI ── */}
      {voir.produit && (
        <section data-ancre="produit" style={{ position: 'relative', background: `radial-gradient(ellipse at 50% 42%, #ffffff 0%, ${studio} 55%, ${voile(c.couleurPlan, '18')} 100%)`, padding: mobile ? '44px 14px 50px' : '80px 24px 80px' }}>
          <div style={{ maxWidth: 1180, margin: '0 auto' }}>
            {titreSection(c.surtitreProduit, c.titreProduit, c.texteProduit)}
            <div className="ig-rev ig-zoom" style={{ position: 'relative', width: '100%', paddingBottom: mobile ? (c.photoProduit ? '70%' : '52.5%') : '45%', marginBottom: mobile ? 16 : 26 }}>
              <div style={{ position: 'absolute', inset: 0 }}>
                {!c.photoProduit && <div aria-hidden="true" className="ig-halo" style={{ position: 'absolute', left: '22%', right: '22%', top: '6%', bottom: '10%', borderRadius: '50%', background: `radial-gradient(ellipse, ${voile(accent, '33')} 0%, transparent 70%)` }} />}
                {c.photoProduit ? (
                  <div role="img" aria-label={c.titreProduit} style={{ position: 'absolute', left: mobile ? 0 : '22%', right: mobile ? 0 : '22%', top: 0, bottom: 0, backgroundImage: fondImage(c.photoProduit), backgroundSize: 'cover', backgroundPosition: 'center', borderRadius: 6, boxShadow: '0 20px 44px rgba(20,35,60,.3)' }} />
                ) : (
                  <div style={{ position: 'absolute', inset: 0 }}><DroneFini accent={accent} anim={c.animations} mobile={mobile} /></div>
                )}
                {/* traits de repère */}
                <svg aria-hidden="true" viewBox="0 0 1000 450" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible', pointerEvents: 'none' }}>
                  {!mobile && reperes.map((r, i) => {
                    const ax = r.cote === 'g' ? 19.5 : 80.5;
                    return <path key={i} className="ig-trace" pathLength={1} style={{ animationDelay: `${1 + i * 0.25}s`, animationDuration: '.9s' }} d={`M${ax * 10} ${posEtiquettes[i].y * 4.5} L${mapX(r.x) * 10} ${mapY(r.y) * 4.5}`} fill="none" stroke={accent} strokeWidth="2" strokeLinecap="round" />;
                  })}
                </svg>
                {reperes.map((r, i) => (
                  <React.Fragment key={i}>
                    <div aria-hidden={!mobile} className="ig-cible" style={{ position: 'absolute', left: `${mapX(r.x)}%`, top: `${mapY(r.y)}%`, width: mobile ? 20 : 12, height: mobile ? 20 : 12, marginLeft: mobile ? -10 : -6, marginTop: mobile ? -10 : -6, borderRadius: '50%', background: accent, border: '2px solid #fff', boxShadow: '0 2px 6px rgba(0,0,0,.35)', color: texteSur(accent), fontFamily: MONO, fontWeight: 800, fontSize: 11, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{mobile ? i + 1 : ''}</div>
                    {!mobile && (
                      <div className="ig-rev ig-haut" style={{ position: 'absolute', top: `${posEtiquettes[i].y}%`, [r.cote === 'g' ? 'left' : 'right']: 0, width: '19.5%', transform: 'translateY(-50%)', textAlign: r.cote === 'g' ? 'right' : 'left', ['--d' as any]: `${0.8 + i * 0.25}s` } as React.CSSProperties}>
                        <span style={{ display: 'inline-block', fontFamily: MONO, fontSize: 12, fontWeight: 700, letterSpacing: 0.2, lineHeight: 1.3, color: texteC, background: '#fff', border: `1.5px solid ${accent}`, padding: '6px 8px', boxShadow: `3px 3px 0 ${voile(accent, '55')}` }}>
                          <span style={{ color: accent }}>{String(i + 1).padStart(2, '0')}</span> {r.texte}
                        </span>
                      </div>
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>
            {mobile && reperes.length > 0 && (
              <ol style={{ listStyle: 'none', margin: '0 0 22px', padding: 0, display: 'grid', gap: 8 }}>
                {reperes.map((r, i) => (
                  <li key={i} style={{ display: 'flex', gap: 10, alignItems: 'center', fontFamily: MONO, fontSize: 13.5, fontWeight: 700, color: texteC }}>
                    <span style={{ width: 24, height: 24, borderRadius: '50%', background: accent, color: texteSur(accent), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, flexShrink: 0 }}>{i + 1}</span>{r.texte}
                  </li>
                ))}
              </ol>
            )}
            {specs.length > 0 && (
              <div style={{ display: 'grid', gap: 14, gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))' }}>
                {specs.map((s, i) => (
                  <div key={i} className="ig-rev ig-haut" style={{ background: '#fff', border: `2px solid ${texteC}`, padding: mobile ? '14px 14px' : '18px 20px', position: 'relative' }}>
                    <div aria-hidden="true" style={{ position: 'absolute', left: -2, top: -2, width: 16, height: 16, borderTop: `4px solid ${accent}`, borderLeft: `4px solid ${accent}` }} />
                    <p style={{ margin: 0, fontFamily: MONO, fontSize: 11.5, letterSpacing: 2, textTransform: 'uppercase', color: doux, fontWeight: 700 }}>{s.nom}</p>
                    <p style={{ margin: '4px 0 0', fontFamily: SANS, fontSize: mobile ? 28 : 36, fontWeight: 800, color: texteC, lineHeight: 1.1 }}><Compteur valeur={s.valeur} anime={c.animations} /></p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* ── SERVICES : légende du plan ── */}
      {voir.services && (
        <section data-ancre="services" style={{ position: 'relative', background: studio, backgroundImage: `linear-gradient(${voile(c.couleurPlan, '10')} 1px, transparent 1px), linear-gradient(90deg, ${voile(c.couleurPlan, '10')} 1px, transparent 1px)`, backgroundSize: '28px 28px', padding: mobile ? '44px 14px' : '76px 24px' }}>
          <div style={{ maxWidth: 1100, margin: '0 auto' }}>
            {titreSection('Légende', c.titreServices, c.texteServices)}
            <div style={{ border: `2px solid ${texteC}`, background: '#fff', boxShadow: `6px 6px 0 ${voile(texteC, '22')}` }}>
              <div style={{ background: texteC, color: texteSur(texteC), fontFamily: MONO, fontSize: 12, letterSpacing: 3, textTransform: 'uppercase', fontWeight: 700, padding: '9px 16px', display: 'flex', justifyContent: 'space-between', gap: 10 }}>
                <span>Symbole · Service</span>{!mobile && <span>{c.refPlan.slice(0, 26)}</span>}
              </div>
              {services.map((s, i) => (
                <div key={i} className="ig-rev ig-ligne ig-ligne-leg" style={{ display: 'grid', gridTemplateColumns: mobile ? '56px minmax(0, 1fr)' : '84px minmax(0, 0.9fr) minmax(0, 1.4fr)', gap: mobile ? 10 : 18, alignItems: 'center', padding: mobile ? '12px 12px' : '14px 20px', borderTop: i ? `1px solid ${voile(texteC, '33')}` : 'none' }}>
                  <div className="ig-sym" style={{ width: 52, height: 52, border: `2px solid ${texteC}`, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', background: studio }}>
                    <Symbole i={i} c={c.couleurPlan} />
                    <span style={{ position: 'absolute', right: -2, bottom: -2, background: accent, color: texteSur(accent), fontFamily: MONO, fontSize: 10, fontWeight: 800, padding: '1px 4px' }}>{String(i + 1).padStart(2, '0')}</span>
                  </div>
                  <h3 style={{ margin: 0, fontFamily: SANS, fontSize: mobile ? 16.5 : 18.5, fontWeight: 800, lineHeight: 1.25, color: texteC, gridColumn: mobile ? 2 : undefined }}>{s.titre}</h3>
                  {s.texte && <p style={{ margin: 0, fontFamily: SANS, fontSize: mobile ? 14.5 : 15.5, lineHeight: 1.55, color: doux, gridColumn: mobile ? '1 / -1' : undefined }}>{s.texte}</p>}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── ÉQUIPE : cartouches ── */}
      {voir.equipe && (
        <section data-ancre="equipe" style={{ position: 'relative', background: voile(c.couleurPlan, '10'), padding: mobile ? '44px 14px' : '76px 24px' }}>
          <div style={{ maxWidth: 1100, margin: '0 auto' }}>
            {titreSection('Cartouche', c.titreEquipe, c.texteEquipe)}
            <div style={{ display: 'grid', gap: mobile ? 22 : 28, gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))' }}>
              {equipe.map((m, i) => (
                <article key={i} className="ig-rev ig-haut ig-cartouche" style={{ background: '#fff', border: `2px solid ${texteC}`, boxShadow: `5px 5px 0 ${voile(texteC, '22')}`, display: 'flex', flexDirection: 'column' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 12px', borderBottom: `2px solid ${texteC}`, background: voile(texteC, '0c'), fontFamily: MONO, fontSize: 10.5, letterSpacing: 2, textTransform: 'uppercase', fontWeight: 700 }}>
                    <span>Responsable</span><span style={{ color: accent }}>N° {String(i + 1).padStart(2, '0')}</span>
                  </div>
                  <div style={{ padding: '16px 16px 14px', display: 'grid', gridTemplateColumns: '72px minmax(0, 1fr)', gap: 14, alignItems: 'center' }}>
                    {m.photo
                      ? <div role="img" aria-label={m.nom} style={{ width: 72, height: 72, backgroundImage: fondImage(m.photo), backgroundSize: 'cover', backgroundPosition: 'center', border: `2px solid ${texteC}` }} />
                      : <div aria-hidden="true" style={{ width: 72, height: 72, border: `2px solid ${texteC}`, background: c.couleurPlan, color: c.couleurTrait, fontFamily: MONO, fontWeight: 800, fontSize: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundImage: `linear-gradient(${voile(c.couleurTrait, '33')} 1px, transparent 1px), linear-gradient(90deg, ${voile(c.couleurTrait, '33')} 1px, transparent 1px)`, backgroundSize: '12px 12px' }}>{initiales(m.nom)}</div>}
                    <div style={{ minWidth: 0 }}>
                      <h3 style={{ margin: 0, fontFamily: SANS, fontSize: 19, fontWeight: 800, lineHeight: 1.2 }}>{m.nom}</h3>
                      {m.role && <p style={{ margin: '3px 0 0', fontFamily: MONO, fontSize: 12.5, color: accent, fontWeight: 700, lineHeight: 1.35 }}>{m.role}</p>}
                    </div>
                  </div>
                  {m.texte && <p style={{ margin: 0, padding: '0 16px 14px', fontFamily: SANS, fontSize: 14.5, lineHeight: 1.55, color: doux, flex: 1 }}>{m.texte}</p>}
                  <div style={{ borderTop: `2px solid ${texteC}`, padding: '6px 14px 8px', display: 'flex', alignItems: 'baseline', gap: 10, background: voile(texteC, '06') }}>
                    <span style={{ fontFamily: MONO, fontSize: 10.5, letterSpacing: 2, textTransform: 'uppercase', fontWeight: 700 }}>Sign.</span>
                    <span className="ig-ecrit" style={{ ['--wd' as any]: `${0.6 + i * 0.3}s`, animationDuration: '1.4s', fontFamily: police.famille, fontSize: px(28), color: encre, fontWeight: 700, lineHeight: 1.25, paddingBottom: 2 }}>{m.nom}</span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── SOUMISSION (formulaire de contact) ── */}
      {voir.soumission && (
        <section data-ancre="soumission" style={{ position: 'relative', background: studio, padding: mobile ? '44px 14px' : '76px 24px' }}>
          <div style={{ maxWidth: 880, margin: '0 auto' }}>
            {titreSection('Formulaire F-01', c.titreSoumission, c.texteSoumission)}
            <div className="ig-rev ig-zoom" style={{ border: `3px solid ${texteC}`, background: '#fff', position: 'relative', boxShadow: `8px 8px 0 ${voile(texteC, '22')}` }}>
              {[{ left: -12, top: -12 }, { right: -12, top: -12 }, { left: -12, bottom: -12 }, { right: -12, bottom: -12 }].map((p, i) => (
                <span key={i} aria-hidden="true" style={{ position: 'absolute', ...p, width: 22, height: 22, color: accent, fontFamily: MONO, fontWeight: 800, fontSize: 24, lineHeight: '22px', textAlign: 'center' }}>+</span>
              ))}
              <div style={{ background: texteC, color: texteSur(texteC), fontFamily: MONO, fontSize: 12, letterSpacing: 3, textTransform: 'uppercase', fontWeight: 700, padding: '9px 16px' }}>Demande de soumission · Rév. A</div>
              <div style={{ padding: mobile ? '18px 14px 20px' : '28px 32px 32px' }}>
                <AddonContactVitrine
                  isMobile={mobile}
                  theme={{ primary: accent, bg: '#ffffff', text: texteC, textDim: doux, border: voile(texteC, '66'), fontTitre: SANS, fontTexte: SANS, taille: 'grand' }}
                  data={{
                    titre: '',
                    champs: champsSoumission,
                    boutonTexte: c.boutonSoumission,
                    messageSuccesTitre: c.succesTitre,
                    messageSuccesTexte: c.succesTexte,
                    messageSuccesEmoji: '✅',
                    endpoint: '/api/vitrines-contact',
                    vendeurId: vendeurId || 0,
                    templateId: 'vitrine-ingenierie',
                  }}
                />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ── HORAIRES ET CONTACT : bloc-titre du plan ── */}
      {voir.horaires && (
        <section data-ancre="horaires" style={{ background: voile(c.couleurPlan, '10'), padding: mobile ? '40px 14px' : '64px 24px' }}>
          <div style={{ maxWidth: 1100, margin: '0 auto' }}>
            {titreSection('Bloc-titre', c.titreHoraires, '')}
            <div className="ig-rev ig-haut" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', border: `2px solid ${texteC}`, background: '#fff' }}>
              {horaires.length > 0 && (
                <div style={{ padding: '16px 20px', borderRight: `1px solid ${voile(texteC, '55')}`, borderBottom: `1px solid ${voile(texteC, '55')}` }}>
                  <p style={{ margin: '0 0 8px', fontFamily: MONO, fontSize: 11.5, letterSpacing: 2.5, textTransform: 'uppercase', fontWeight: 800, color: accent }}>Heures d’ouverture</p>
                  {horaires.map((h, i) => (
                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, padding: '3px 0', fontSize: 15 }}>
                      <span>{h.jour}</span><strong style={{ textAlign: 'right' }}>{h.heures}</strong>
                    </div>
                  ))}
                </div>
              )}
              {adresse && (
                <div style={{ padding: '16px 20px', borderRight: `1px solid ${voile(texteC, '55')}`, borderBottom: `1px solid ${voile(texteC, '55')}` }}>
                  <p style={{ margin: '0 0 8px', fontFamily: MONO, fontSize: 11.5, letterSpacing: 2.5, textTransform: 'uppercase', fontWeight: 800, color: accent }}>Adresse</p>
                  <p style={{ margin: 0, fontSize: 15, lineHeight: 1.5 }}>{adresse}</p>
                </div>
              )}
              {(c.telephone || c.courriel) && (
                <div style={{ padding: '16px 20px', borderBottom: `1px solid ${voile(texteC, '55')}` }}>
                  <p style={{ margin: '0 0 8px', fontFamily: MONO, fontSize: 11.5, letterSpacing: 2.5, textTransform: 'uppercase', fontWeight: 800, color: accent }}>Contact</p>
                  {c.telephone && <p style={{ margin: '0 0 4px', fontSize: 15 }}>☎ <a href={lienTel(c.telephone)}>{c.telephone}</a></p>}
                  {c.courriel && <p style={{ margin: 0, fontSize: 15, overflowWrap: 'anywhere' }}>✉ <a href={`mailto:${c.courriel}`}>{c.courriel}</a></p>}
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* ── RÉSERVATION ET ABONNEMENT (add-ons) ── */}
      <AddonsReservationVitrine siteId={siteId} reservationActive={reservationActive} abonnementActif={abonnementActif}
        idReservation="ig-reserver" idAbonnement="ig-abonnements" theme={themeAddon} />

      {/* ── PUB SPONSOR (add-on) ── */}
      {pubActive && !!vendeurId && (
        <div style={{ maxWidth: 1100, margin: '0 auto', padding: '10px 16px 30px' }}>
          <div style={{ background: '#fff', border: `2px solid ${texteC}`, padding: 16 }}>
            <AddonPubSponsor theme={themeAddon} data={{ siteId: vendeurId, gestionnaireId: vendeurId, pubActive, categorieSite: 'general', titreLabel: 'Nos partenaires' }} />
          </div>
        </div>
      )}

      <footer style={{ background: texteC, color: texteSur(texteC), textAlign: 'center', padding: mobile ? '28px 16px' : '38px 40px' }}>
        {!!vendeurId && (
          <div style={{ maxWidth: 900, margin: '0 auto 20px', textAlign: 'left' }}>
            <BoutiqueInfolettre gestionnaireId={vendeurId} couleur={accent}
              theme={{ titre: texteSur(texteC), doux: voile(texteSur(texteC), 'bb'), bord: voile(texteSur(texteC), '55'), champFond: '#ffffff', champBord: voile(texteSur(texteC), '88'), champTexte: '#111111', boutonTexte: texteSur(accent) }} />
          </div>
        )}
        <p style={{ margin: 0, fontSize: 14, lineHeight: 1.4 }}>© {new Date().getFullYear()} {c.nom}{c.piedDePage ? ` — ${c.piedDePage}` : ''}</p>
        {!cacherBadge && <p style={{ margin: '6px 0 0', fontSize: 12.5, opacity: 0.7, lineHeight: 1.3 }}>Propulsé par <strong>e-Vend Studio</strong></p>}
      </footer>
    </div>
  );
}