// CHEMIN : src/templates/TemplateGarderie.tsx
// e-Vend Studio — Template « Garderie » (vitrine-garderie)
// Style : papier kraft, tableaux d'école, dessins d'enfant (SVG originaux) et écriture d'enfant (Google Fonts).
// Le contenu est enregistré dans config.garderie du site.
// Add-ons branchés ici : Contact (inscription), Réservation/Abonnement, Pub sponsor, « Cacher Propulsé par », Infolettre.
// Les politiques sont ajoutées sous le site par SitePreview (PolitiquesVitrine).

import React, { useEffect, useRef, useState } from 'react';
import AddonContactVitrine from '../addons/contact/AddonContactVitrine';
import AddonPubSponsor from '../addons/pub-sponsor/AddonPubSponsor';
import AddonsReservationVitrine, { PropsReservationVitrine } from '../addons/vitrine/AddonsReservationVitrine';
import BoutiqueInfolettre from '../components/BoutiqueInfolettre';
import { completer, texteSur, useCacherBadge, useLargeur, voile } from './communVitrine';
import { Crayons, DESSINS, Dessin, DessinNom, FiltreGribouille, Souligne, Traits } from './DessinsGarderie';

// ─── TYPES ────────────────────────────────────────────────────────────────────

export type PoliceGarderie = 'gloria' | 'schoolbell' | 'patrick';
export type FondGarderie = 'kraft' | 'blanc';
export type SectionGarderie = 'approche' | 'journee' | 'groupes' | 'equipe' | 'galerie' | 'tarifs' | 'inscription' | 'horaires';

export interface ValeurGarderie { dessin: DessinNom; titre: string; texte: string; }
export interface MomentGarderie { heure: string; titre: string; texte: string; }
export interface GroupeGarderie { nom: string; age: string; texte: string; dessin: DessinNom; }
export interface EducatriceGarderie { nom: string; role: string; texte: string; photo: string; }
export interface DessinGalerie { photo: string; dessin: DessinNom; legende: string; }
export interface TarifGarderie { nom: string; prix: string; detail: string; }
export interface HoraireGarderie { jour: string; heures: string; }

export interface ConfigGarderie {
  nom: string;
  surtitre: string;
  titre: string;
  slogan: string;
  photoHero: string;
  boutonPrincipal: string;
  boutonSecondaire: string;

  police: PoliceGarderie;
  fond: FondGarderie;
  couleurFond: string;
  couleurTableau: string;
  couleurTexte: string;
  couleurAccent: string;
  couleurBleu: string;
  couleurVert: string;
  couleurRose: string;

  titreApproche: string;
  texteApproche: string;
  valeurs: ValeurGarderie[];

  titreJournee: string;
  texteJournee: string;
  journee: MomentGarderie[];

  titreGroupes: string;
  texteGroupes: string;
  groupes: GroupeGarderie[];

  titreEquipe: string;
  texteEquipe: string;
  equipe: EducatriceGarderie[];

  titreGalerie: string;
  texteGalerie: string;
  galerie: DessinGalerie[];

  titreTarifs: string;
  texteTarifs: string;
  tarifs: TarifGarderie[];
  noteTarifs: string;

  titreInscription: string;
  texteInscription: string;
  boutonInscription: string;
  succesTitre: string;
  succesTexte: string;

  titreHoraires: string;
  horaires: HoraireGarderie[];
  adresse: string;
  telephone: string;
  courriel: string;

  sections: Record<SectionGarderie, boolean>;
  piedDePage: string;
  animations: boolean;
}

export const POLICES_GARDERIE: Record<PoliceGarderie, { nom: string; famille: string; lien: string }> = {
  gloria: { nom: 'Gloria Hallelujah (dessinée au crayon)', famille: "'Gloria Hallelujah', 'Comic Sans MS', cursive", lien: 'Gloria+Hallelujah' },
  schoolbell: { nom: 'Schoolbell (écriture d’école)', famille: "'Schoolbell', 'Comic Sans MS', cursive", lien: 'Schoolbell' },
  patrick: { nom: 'Patrick Hand (plus lisible)', famille: "'Patrick Hand', 'Comic Sans MS', cursive", lien: 'Patrick+Hand' },
};

export const SECTIONS_GARDERIE: [SectionGarderie, string][] = [
  ['approche', 'Notre approche'], ['journee', 'Une journée type'], ['groupes', 'Groupes d’âge'], ['equipe', 'Notre équipe'],
  ['galerie', 'Galerie « Nos dessins »'], ['tarifs', 'Tarifs et places'], ['inscription', 'Inscription / liste d’attente'], ['horaires', 'Horaires et contact'],
];

export const CONFIG_GARDERIE_DEFAUT: ConfigGarderie = {
  nom: 'Garderie Les Petits Crayons',
  surtitre: 'Bienvenue chez nous !',
  titre: 'Ici, on grandit en jouant',
  slogan: 'Un petit coin chaleureux où chaque enfant apprend, rit et crée à son rythme.',
  photoHero: '',
  boutonPrincipal: 'Inscrire mon enfant',
  boutonSecondaire: 'Voir notre journée',

  police: 'gloria',
  fond: 'kraft',
  couleurFond: '#fffaf0',
  couleurTableau: '#2f4a3a',
  couleurTexte: '#3b302a',
  couleurAccent: '#ff8a3d',
  couleurBleu: '#3fa7e0',
  couleurVert: '#6cc04a',
  couleurRose: '#f06a9b',

  titreApproche: 'Notre approche',
  texteApproche: 'Chaque enfant est unique. Nous lui offrons un milieu sécurisant où jouer, bouger, créer et se faire des amis.',
  valeurs: [
    { dessin: 'soleil', titre: 'Jouer pour apprendre', texte: 'Le jeu libre et guidé est notre meilleure façon de découvrir le monde.' },
    { dessin: 'coeur', titre: 'Un milieu chaleureux', texte: 'Des éducatrices attentives qui connaissent chaque enfant par son prénom.' },
    { dessin: 'fleur', titre: 'Dehors tous les jours', texte: 'Jardin, sorties et air frais, peu importe la saison.' },
    { dessin: 'arcenciel', titre: 'Créer sans limites', texte: 'Peinture, collage, musique : l’imagination a toute la place.' },
  ],

  titreJournee: 'Une journée type',
  texteJournee: 'Un rythme doux, avec des repères que les enfants reconnaissent.',
  journee: [
    { heure: '7 h 00', titre: 'Arrivée et accueil', texte: 'Câlins, jeux calmes et déjeuner pour ceux qui en ont besoin.' },
    { heure: '9 h 30', titre: 'Activités et ateliers', texte: 'Bricolage, histoires, musique ou jeux de construction.' },
    { heure: '11 h 30', titre: 'Dîner', texte: 'Un repas équilibré, pris ensemble à la table.' },
    { heure: '13 h 00', titre: 'Sieste et temps calme', texte: 'Chacun se repose à son rythme.' },
    { heure: '15 h 00', titre: 'Collation et jeux dehors', texte: 'Jardin, parc ou jeux libres selon la météo.' },
    { heure: '17 h 00', titre: 'Retour à la maison', texte: 'On raconte notre journée aux parents.' },
  ],

  titreGroupes: 'Nos groupes d’âge',
  texteGroupes: 'Des groupes à taille humaine, adaptés à chaque étape.',
  groupes: [
    { nom: 'Les poupons', age: '0 à 18 mois', texte: 'Soins individualisés, rythme de chaque bébé respecté, beaucoup de tendresse.', dessin: 'etoile' },
    { nom: 'Les explorateurs', age: '18 mois à 3 ans', texte: 'Premiers pas, premiers mots et grandes découvertes sensorielles.', dessin: 'chenille' },
    { nom: 'Les grands', age: '4 à 5 ans', texte: 'Préparation à la maternelle : autonomie, bricolage et projets de groupe.', dessin: 'papillon' },
  ],

  titreEquipe: 'Notre équipe',
  texteEquipe: 'Des éducatrices passionnées, formées et toujours souriantes.',
  equipe: [
    { nom: 'Marie', role: 'Directrice', texte: 'Plus de 15 ans d’expérience auprès des tout-petits.', photo: '' },
    { nom: 'Sophie', role: 'Éducatrice, les explorateurs', texte: 'Elle adore les chansons et les histoires qui font rire.', photo: '' },
    { nom: 'Julien', role: 'Éducateur, les grands', texte: 'Spécialiste des projets de bricolage et des jeux dehors.', photo: '' },
  ],

  titreGalerie: 'Nos dessins',
  texteGalerie: 'Les chefs-d’œuvre de nos artistes en herbe.',
  galerie: [
    { photo: '', dessin: 'soleil', legende: 'Le soleil de Léa' },
    { photo: '', dessin: 'maison', legende: 'Ma maison, par Tom' },
    { photo: '', dessin: 'arcenciel', legende: 'Arc-en-ciel de groupe' },
    { photo: '', dessin: 'papillon', legende: 'Un papillon très coloré' },
    { photo: '', dessin: 'poisson', legende: 'Le poisson de Zoé' },
    { photo: '', dessin: 'bonhomme', legende: 'Mon ami, par Noah' },
  ],

  titreTarifs: 'Tarifs et places',
  texteTarifs: 'Des tarifs clairs, sans surprise.',
  tarifs: [
    { nom: 'Temps plein', prix: '9,10 $ / jour', detail: 'Repas et collations inclus.' },
    { nom: 'Temps partiel', prix: 'Sur demande', detail: 'Selon les jours disponibles.' },
    { nom: 'Dépannage', prix: 'Sur demande', detail: 'Selon les places libres.' },
  ],
  noteTarifs: 'Nombre de places limité. Contactez-nous pour connaître les disponibilités.',

  titreInscription: 'Inscription et liste d’attente',
  texteInscription: 'Écrivez-nous : nous vous répondons rapidement pour confirmer une place ou vous inscrire sur la liste d’attente.',
  boutonInscription: 'Envoyer ma demande',
  succesTitre: 'Merci !',
  succesTexte: 'Votre demande est bien reçue. Nous vous répondons très bientôt.',

  titreHoraires: 'Horaires et contact',
  horaires: [
    { jour: 'Lundi au vendredi', heures: '7 h 00 – 17 h 30' },
    { jour: 'Samedi et dimanche', heures: 'Fermé' },
  ],
  adresse: '123, rue des Érables, Ville',
  telephone: '(514) 555-0123',
  courriel: 'bonjour@lespetitscrayons.ca',

  sections: { approche: true, journee: true, groupes: true, equipe: true, galerie: true, tarifs: true, inscription: true, horaires: true },
  piedDePage: 'Tous droits réservés.',
  animations: true,
};

const COULEURS: (keyof ConfigGarderie)[] = ['couleurFond', 'couleurTableau', 'couleurTexte', 'couleurAccent', 'couleurBleu', 'couleurVert', 'couleurRose'];
const estCouleur = (v: any) => typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v);
const texte = (v: any, d: string) => (typeof v === 'string' ? v : d);
const liste = (v: any): any[] => (Array.isArray(v) ? v.filter(x => x && typeof x === 'object') : []);
const dessinOu = (v: any, d: DessinNom): DessinNom => (DESSINS.some(x => x[0] === v) ? v : d);

export function completerGarderie(c: any): ConfigGarderie {
  const d = CONFIG_GARDERIE_DEFAUT;
  const r = completer(d, c) as any;
  const sortie: any = { ...r };
  COULEURS.forEach(k => { if (!estCouleur(r[k])) sortie[k] = (d as any)[k]; });
  if (!(r.police in POLICES_GARDERIE)) sortie.police = d.police;
  if (!['kraft', 'blanc'].includes(r.fond)) sortie.fond = d.fond;
  sortie.animations = r.animations !== false;
  sortie.sections = { ...d.sections, ...(r.sections && typeof r.sections === 'object' ? r.sections : {}) };
  sortie.valeurs = liste(r.valeurs).map(x => ({ dessin: dessinOu(x.dessin, 'etoile'), titre: texte(x.titre, ''), texte: texte(x.texte, '') }));
  sortie.journee = liste(r.journee).map(x => ({ heure: texte(x.heure, ''), titre: texte(x.titre, ''), texte: texte(x.texte, '') }));
  sortie.groupes = liste(r.groupes).map(x => ({ nom: texte(x.nom, ''), age: texte(x.age, ''), texte: texte(x.texte, ''), dessin: dessinOu(x.dessin, 'etoile') }));
  sortie.equipe = liste(r.equipe).map(x => ({ nom: texte(x.nom, ''), role: texte(x.role, ''), texte: texte(x.texte, ''), photo: texte(x.photo, '') }));
  sortie.galerie = liste(r.galerie).map(x => ({ photo: texte(x.photo, ''), dessin: dessinOu(x.dessin, 'soleil'), legende: texte(x.legende, '') }));
  sortie.tarifs = liste(r.tarifs).map(x => ({ nom: texte(x.nom, ''), prix: texte(x.prix, ''), detail: texte(x.detail, '') }));
  sortie.horaires = liste(r.horaires).map(x => ({ jour: texte(x.jour, ''), heures: texte(x.heures, '') }));
  return sortie as ConfigGarderie;
}

// ─── OUTILS ───────────────────────────────────────────────────────────────────

const fondImage = (url: string) => (url ? `url("${url.replace(/["\\\n\r]/g, encodeURIComponent)}")` : undefined);
// Un lien « tel: » ne garde que chiffres, + et #
const lienTel = (t: string) => `tel:${t.replace(/[^\d+]/g, '')}`;
const ROTATIONS = [-1.6, 1.2, -0.8, 1.7, -1.2, 0.9];

interface Props extends PropsReservationVitrine {
  config?: Partial<ConfigGarderie>;
  vendeurId?: number;
  pubActive?: boolean;
  isPreview?: boolean;
}

// ─── COMPOSANT ────────────────────────────────────────────────────────────────

export default function TemplateGarderie({ config: partiel, vendeurId, pubActive, isPreview, siteId, reservationActive, abonnementActif }: Props) {
  const c = completerGarderie(partiel);
  const { racine, largeur } = useLargeur();
  const mobile = largeur < 760;
  const cacherBadge = useCacherBadge(vendeurId);
  const [menuOuvert, setMenuOuvert] = useState(false);
  const [defilement, setDefilement] = useState(0);

  const police = POLICES_GARDERIE[c.police];
  const txt = c.couleurTexte;
  const crayons: Crayons = [c.couleurAccent, c.couleurBleu, c.couleurVert, c.couleurRose];
  const papier = c.couleurFond;
  const doux = voile(txt, 'bb');
  const tableau = c.couleurTableau;
  const craie = '#f6f3e8';
  const bois = '#a9743f';
  const pageFond = c.fond === 'kraft' ? '#d6b184' : papier;

  // Apparition au défilement : chaque élément « gd-rev » reçoit « gd-vu » quand il entre à l'écran
  const obs = useRef<IntersectionObserver | null>(null);
  useEffect(() => {
    const el = racine.current;
    if (!el) return;
    const reduit = typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const liste: HTMLElement[] = Array.prototype.slice.call(el.querySelectorAll('.gd-rev:not([data-obs])'));
    const direct = !c.animations || reduit || typeof IntersectionObserver === 'undefined';
    if (!direct && !obs.current) {
      obs.current = new IntersectionObserver(entrees => {
        entrees.forEach(e => {
          if (e.isIntersecting) { (e.target as HTMLElement).classList.add('gd-vu'); if (obs.current) obs.current.unobserve(e.target); }
        });
      }, { threshold: 0.12 });
    }
    liste.forEach(n => {
      n.setAttribute('data-obs', '1');
      const parent = n.parentElement;
      const rang = parent ? Array.prototype.indexOf.call(parent.children, n) : 0;
      n.style.setProperty('--d', `${Math.min(rang, 8) * 0.09}s`);
      if (direct) n.classList.add('gd-vu'); else if (obs.current) obs.current.observe(n);
    });
  });
  useEffect(() => () => {
    if (obs.current) { obs.current.disconnect(); obs.current = null; }
    if (racine.current) Array.prototype.forEach.call(racine.current.querySelectorAll('[data-obs]'), (n: Element) => n.removeAttribute('data-obs'));
  }, [racine]);

  // Clic : un dessin saute, le fond lance des étoiles de craie
  const [etin, setEtin] = useState<{ id: number; x: number; y: number; s: string; c: string; dx: number; dy: number; r: number }[]>([]);
  const compteur = useRef(0);
  const clic = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!c.animations || !racine.current) return;
    const cible = e.target as Element;
    const dessin = cible.closest ? cible.closest('svg[data-dessin]') : null;
    if (dessin) {
      dessin.classList.remove('gd-saut');
      void (dessin as unknown as HTMLElement).getBoundingClientRect();
      dessin.classList.add('gd-saut');
      setTimeout(() => dessin.classList.remove('gd-saut'), 700);
      return;
    }
    if (cible.closest && cible.closest('nav,button,a,input,select,textarea,label')) return;
    const rect = racine.current.getBoundingClientRect();
    const symboles = ['★', '♥', '✦', '✿', '★', '♥'];
    const nouveaux = symboles.map((s, i) => ({ id: ++compteur.current, x: e.clientX - rect.left, y: e.clientY - rect.top, s, c: crayons[i % 4], dx: (Math.random() - 0.5) * 120, dy: -30 - Math.random() * 90, r: (Math.random() - 0.5) * 140 }));
    setEtin(l => l.concat(nouveaux));
    setTimeout(() => setEtin(l => l.filter(p => !nouveaux.some(n => n.id === p.id))), 950);
  };

  useEffect(() => {
    if (!menuOuvert) return;
    const clavier = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenuOuvert(false); };
    window.addEventListener('keydown', clavier);
    return () => window.removeEventListener('keydown', clavier);
  }, [menuOuvert]);

  const aller = (id: string) => {
    setMenuOuvert(false);
    setDefilement(n => n + 1);
    setTimeout(() => racine.current?.querySelector(`[data-ancre="${id}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
  };

  const valeurs = c.valeurs.filter(v => v.titre || v.texte);
  const journee = c.journee.filter(m => m.titre || m.heure);
  const groupes = c.groupes.filter(g => g.nom);
  const equipe = c.equipe.filter(e => e.nom);
  const galerie = c.galerie.filter(g => g.photo || g.legende || g.dessin);
  const tarifs = c.tarifs.filter(t => t.nom);
  const horaires = c.horaires.filter(h => h.jour);
  const adresse = c.adresse.trim();

  const voir: Record<SectionGarderie, boolean> = {
    approche: c.sections.approche && (valeurs.length > 0 || !!c.texteApproche),
    journee: c.sections.journee && journee.length > 0,
    groupes: c.sections.groupes && groupes.length > 0,
    equipe: c.sections.equipe && equipe.length > 0,
    galerie: c.sections.galerie && galerie.length > 0,
    tarifs: c.sections.tarifs && (tarifs.length > 0 || !!c.noteTarifs),
    inscription: c.sections.inscription,
    horaires: c.sections.horaires && (horaires.length > 0 || !!adresse || !!c.telephone || !!c.courriel),
  };
  const menu: [string, string][] = [
    ['approche', 'Notre approche'], ['journee', 'Journée type'], ['groupes', 'Groupes'], ['equipe', 'Équipe'],
    ['galerie', c.titreGalerie || 'Dessins'], ['tarifs', 'Tarifs'], ['inscription', 'Inscription'], ['horaires', 'Contact'],
  ].filter(([id]) => voir[id as SectionGarderie]) as [string, string][];

  const themeAddon = { primary: c.couleurAccent, bg: papier, cardBg: papier, border: voile(txt, '44'), text: txt, textDim: doux, fontTitre: police.famille, fontTexte: police.famille };
  const pad = mobile ? '48px 18px' : '72px 40px';

  const fondPage: React.CSSProperties =
    c.fond === 'kraft'
      ? { backgroundColor: pageFond, backgroundImage: 'radial-gradient(rgba(90,60,30,.16) 1px, transparent 1.4px), radial-gradient(rgba(255,255,255,.14) 1px, transparent 1.4px)', backgroundSize: '9px 9px, 13px 13px', backgroundPosition: '0 0, 5px 6px' }
      : { backgroundColor: papier };

  // « Feuille » posée sur la page : crème posée sur le papier kraft
  const feuille = (i: number, extra?: React.CSSProperties): React.CSSProperties => ({
    background: papier, border: `2.5px solid ${txt}`, borderRadius: '14px 18px 12px 20px / 18px 12px 20px 14px', padding: mobile ? 18 : 24,
    boxShadow: `4px 5px 0 ${voile(txt, '26')}`, transform: mobile ? 'none' : `rotate(${ROTATIONS[i % ROTATIONS.length]}deg)`, ...extra,
  });

  const section = (id: SectionGarderie, titre: string, intro: string, couleur: string, corps: React.ReactNode) => (
    <section data-ancre={id} style={{ padding: pad, maxWidth: 1100, margin: '0 auto' }}>
      <div style={{ textAlign: 'center', marginBottom: mobile ? 28 : 40 }}>
        <div className="gd-rev" style={{ display: 'inline-block', maxWidth: '100%', background: tableau, border: `7px solid ${bois}`, borderRadius: 8, padding: mobile ? '10px 22px 4px' : '14px 44px 6px', boxShadow: `4px 6px 0 ${voile(txt, '30')}, inset 0 0 22px rgba(0,0,0,.35)` }}>
          <h2 className="gd-craie" style={{ margin: 0, fontSize: mobile ? 30 : 42, lineHeight: 1.15, fontWeight: 400, color: craie }}>{titre}</h2>
          <Souligne couleur={couleur} />
        </div>
        {intro && <p style={{ margin: '16px auto 0', maxWidth: 640, fontSize: mobile ? 18 : 21, color: txt, lineHeight: 1.5 }}>{intro}</p>}
      </div>
      {corps}
    </section>
  );

  const bouton = (couleur: string, creux = false): React.CSSProperties => ({
    fontFamily: 'inherit', fontSize: mobile ? 19 : 22, cursor: 'pointer', padding: '12px 26px', borderRadius: '16px 20px 14px 22px / 20px 14px 22px 16px',
    border: `3px solid ${txt}`, background: creux ? papier : couleur, color: creux ? txt : texteSur(couleur), boxShadow: `3px 4px 0 ${voile(txt, '40')}`,
  });

  const champsInscription = [
    { id: 'nom', type: 'text' as const, label: 'Votre nom', requis: true },
    { id: 'email', type: 'email' as const, label: 'Courriel', requis: true },
    { id: 'telephone', type: 'tel' as const, label: 'Téléphone' },
    { id: 'enfant', type: 'text' as const, label: 'Prénom de l’enfant' },
    ...(groupes.length ? [{ id: 'groupe', type: 'select' as const, label: 'Groupe d’âge', options: groupes.map(g => (g.age ? `${g.nom} (${g.age})` : g.nom)) }] : []),
    { id: 'date', type: 'date' as const, label: 'Date d’entrée souhaitée' },
    { id: 'message', type: 'textarea' as const, label: 'Message', requis: true, largeurPleine: true },
  ];

  return (
    <div ref={racine} className={c.animations ? 'gd' : 'gd gd-calme'} data-defile={defilement} onClick={clic}
      style={{ position: 'relative', fontFamily: police.famille, color: txt, ...fondPage, overflowX: 'clip', overflowWrap: 'break-word', minHeight: isPreview ? 700 : '100vh', fontSize: mobile ? 18 : 20, lineHeight: 1.5 }}>
      <link rel="stylesheet" href={`https://fonts.googleapis.com/css2?family=${police.lien}&display=swap`} />
      <style>{`
        :where(.gd) *, :where(.gd) *::before, :where(.gd) *::after { box-sizing: border-box; }
        :where(.gd) h1, :where(.gd) h2, :where(.gd) h3, :where(.gd) p { font-family: inherit; }
        :where(.gd) a { color: inherit; }
        :where(.gd) button:focus-visible, :where(.gd) a:focus-visible { outline: 3px dashed ${c.couleurBleu}; outline-offset: 3px; }
        :where(.gd) .gd-lien:hover { transform: rotate(-2deg) scale(1.06); }
        :where(.gd) .gd-lien { transition: transform .15s; }
        :where(.gd) .gd-grille { display: grid; gap: 26px; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); }
        :where(.gd) .gd-rev { opacity: 0; }
        :where(.gd) .gd-vu { opacity: 1; }
        :where(.gd) .gd-vu.gd-rev { animation: gd-colle .8s cubic-bezier(.2,.9,.3,1.15) var(--d, 0s) backwards; }
        :where(.gd) .gd-vu.gd-fig { transform-origin: 50% 0; animation: gd-swing 2.6s ease-out var(--d, 0s) backwards; }
        :where(.gd) .gd-vu.gd-ligne { animation: gd-ligne .9s ease-out calc(var(--d, 0s) + .1s) backwards; }
        :where(.gd) .gd-vu.gd-haut { animation: gd-haut .9s ease-out var(--d, 0s) backwards; }
        :where(.gd) .gd-vu .gd-craie { animation: gd-ecrit 1.1s steps(16, end) .35s backwards; }
        :where(.gd) .gd-vu .gd-trace-s { animation: gd-ecrit .9s ease-out .6s backwards; }
        :where(.gd) .gd-vu .gd-pop { animation: gd-pop .7s cubic-bezier(.2,1.5,.4,1) calc(var(--d, 0s) + .3s) backwards; }
        :where(.gd) .gd-vu .gd-entre { animation: gd-colle .9s cubic-bezier(.2,.9,.3,1.3) var(--e, 0s) backwards; }
        :where(.gd) .gd-trace { stroke-dasharray: 1; stroke-dashoffset: 0; }
        :where(.gd) .gd-vu .gd-trace { animation: gd-trace 1.2s ease-out backwards; }
        :where(.gd) .gd-feuille { transition: transform .25s, box-shadow .25s; }
        :where(.gd) .gd-feuille:hover { transform: rotate(0deg) scale(1.04) !important; z-index: 2; box-shadow: 8px 10px 0 rgba(0,0,0,.2) !important; }
        :where(.gd) .gd-corde { position: relative; padding-top: 22px; }
        :where(.gd) .gd-corde::before { content: ''; position: absolute; left: -14px; right: -14px; top: 10px; height: 4px; border-radius: 4px; background: #7a5532; box-shadow: 0 2px 0 rgba(0,0,0,.18); }
        :where(.gd) svg[data-dessin] { cursor: pointer; }
        :where(.gd) .gd-saut { transform-origin: 50% 100%; animation: gd-saute .65s ease-out; }
        :where(.gd) .gd-tourne { transform-origin: 50px 50px; animation: gd-tourne 26s linear infinite; }
        :where(.gd) .gd-balance { transform-origin: 50px 96px; animation: gd-balance 3s ease-in-out infinite alternate; }
        :where(.gd) .gd-bat { transform-origin: 50px 55px; animation: gd-bat 2.6s ease-in-out infinite; }
        :where(.gd) .gd-onde { animation: gd-onde .8s ease-in-out infinite alternate; }
        :where(.gd) .gd-nage { transform-origin: 50px 50px; animation: gd-nage 2.6s ease-in-out infinite alternate; }
        :where(.gd) .gd-bulle { animation: gd-bulle 2.6s ease-in infinite; }
        :where(.gd) .gd-brille { transform-origin: 50px 50px; animation: gd-brille 1.8s ease-in-out infinite alternate; }
        :where(.gd) .gd-coeur { transform-origin: 50px 60px; animation: gd-coeur 1.3s ease-in-out infinite; }
        :where(.gd) .gd-fumee { animation: gd-fumee 3s ease-out infinite; }
        :where(.gd) .gd-derive { animation: gd-derive 9s ease-in-out infinite alternate; }
        :where(.gd) .gd-vole { animation: gd-vole 11s ease-in-out infinite alternate; }
        :where(.gd) .gd-etin { position: absolute; z-index: 60; pointer-events: none; font-size: 24px; line-height: 1; text-shadow: 0 0 0 #3b302a; animation: gd-etin .95s ease-out forwards; }
        @keyframes gd-colle { from { opacity: 0; transform: translateY(-44px) scale(1.18) rotate(-6deg); } 60% { opacity: 1; transform: translateY(6px) scale(.97); } }
        @keyframes gd-swing { from { opacity: 0; transform: rotate(-18deg) translateY(-26px); } 30% { opacity: 1; transform: rotate(11deg); } 55% { transform: rotate(-6deg); } 78% { transform: rotate(3deg); } }
        @keyframes gd-ligne { from { opacity: 0; clip-path: inset(0 100% 0 0); transform: translateX(-24px); } to { opacity: 1; clip-path: inset(0 0 0 0); transform: none; } }
        @keyframes gd-haut { from { opacity: 0; transform: translateY(34px); } }
        @keyframes gd-ecrit { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0 0 0 0); } }
        @keyframes gd-pop { from { transform: scale(0) rotate(-40deg); } 70% { transform: scale(1.18); } }
        @keyframes gd-trace { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
        @keyframes gd-saute { 0% { transform: none; } 25% { transform: translateY(-28px) scale(.94, 1.08); } 50% { transform: none; } 62% { transform: scale(1.12, .86); } 80% { transform: translateY(-8px); } 100% { transform: none; } }
        @keyframes gd-tourne { to { transform: rotate(360deg); } }
        @keyframes gd-balance { from { transform: rotate(-4deg); } to { transform: rotate(4deg); } }
        @keyframes gd-bat { 0%, 30%, 100% { transform: scaleX(1); } 6% { transform: scaleX(.35); } 12% { transform: scaleX(1); } 18% { transform: scaleX(.35); } 24% { transform: scaleX(1); } }
        @keyframes gd-onde { from { transform: translateY(0); } to { transform: translateY(-7px); } }
        @keyframes gd-nage { from { transform: translate(-3px, 0) rotate(-3deg); } to { transform: translate(5px, 2px) rotate(3deg); } }
        @keyframes gd-bulle { 0% { transform: translateY(8px); opacity: 0; } 25% { opacity: 1; } 100% { transform: translateY(-20px); opacity: 0; } }
        @keyframes gd-brille { from { transform: scale(.92) rotate(-6deg); } to { transform: scale(1.1) rotate(6deg); } }
        @keyframes gd-coeur { 0%, 100% { transform: scale(1); } 15% { transform: scale(1.14); } 30% { transform: scale(1); } 45% { transform: scale(1.1); } }
        @keyframes gd-fumee { 0% { transform: translateY(4px); opacity: .9; } 100% { transform: translateY(-10px); opacity: 0; } }
        @keyframes gd-derive { from { transform: translateX(-10px); } to { transform: translateX(22px); } }
        @keyframes gd-vole { 0% { transform: translate(0, 0) rotate(-6deg); } 33% { transform: translate(-40px, -18px) rotate(8deg); } 66% { transform: translate(-14px, -42px) rotate(-4deg); } 100% { transform: translate(-60px, -8px) rotate(6deg); } }
        @keyframes gd-etin { from { opacity: 1; transform: translate(-50%, -50%) scale(.4); } to { opacity: 0; transform: translate(calc(-50% + var(--dx)), calc(-50% + var(--dy))) scale(1.3) rotate(var(--rot)); } }
        :where(.gd).gd-calme .gd-rev { opacity: 1 !important; }
        :where(.gd).gd-calme *, :where(.gd).gd-calme *::before { animation: none !important; transition: none !important; }
        @media (prefers-reduced-motion: reduce) {
          :where(.gd) .gd-lien { transition: none; }
          :where(.gd) .gd-rev { opacity: 1 !important; }
          :where(.gd) *, :where(.gd) *::before { animation: none !important; transition: none !important; }
          :where(.gd) .gd-etin { display: none; }
        }
      `}</style>
      <FiltreGribouille />
      {etin.map(p => (
        <span key={p.id} aria-hidden="true" className="gd-etin" style={{ left: p.x, top: p.y, color: p.c, ['--dx' as any]: `${p.dx}px`, ['--dy' as any]: `${p.dy}px`, ['--rot' as any]: `${p.r}deg` }}>{p.s}</span>
      ))}

      {/* ── MENU ── */}
      <nav aria-label="Menu principal" style={{ position: isPreview ? 'sticky' : 'fixed', top: 0, left: 0, right: 0, zIndex: 40, background: papier, borderBottom: `3px solid ${txt}` }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: mobile ? '10px 16px' : '10px 40px', maxWidth: 1200, margin: '0 auto' }}>
          <button type="button" onClick={() => { setMenuOuvert(false); racine.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }}
            style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'none', border: 'none', cursor: 'pointer', color: txt, fontFamily: 'inherit', fontSize: mobile ? 20 : 24, padding: 0, textAlign: 'left' }}>
            <Dessin nom="soleil" crayons={crayons} taille={mobile ? 34 : 40} />
            <span>{c.nom}</span>
          </button>
          {mobile ? (
            <button type="button" aria-label={menuOuvert ? 'Fermer le menu' : 'Ouvrir le menu'} aria-expanded={menuOuvert} onClick={() => setMenuOuvert(o => !o)}
              style={{ background: papier, border: `3px solid ${txt}`, borderRadius: 12, width: 46, height: 42, cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 5, padding: 0 }}>
              {[0, 1, 2].map(i => <span key={i} style={{ display: 'block', width: 24, height: 3.5, borderRadius: 3, background: txt }} />)}
            </button>
          ) : (
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
              {menu.map(([id, nom]) => (
                <button key={id} type="button" className="gd-lien" onClick={() => aller(id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: txt, fontFamily: 'inherit', fontSize: 17, padding: '4px 2px' }}>{nom}</button>
              ))}
            </div>
          )}
        </div>
        {mobile && menuOuvert && (
          <div style={{ background: papier, borderTop: `2px dashed ${voile(txt, '66')}`, padding: '8px 16px 16px', display: 'flex', flexDirection: 'column', maxHeight: '70vh', overflowY: 'auto' }}>
            {menu.map(([id, nom]) => (
              <button key={id} type="button" onClick={() => aller(id)} style={{ textAlign: 'left', background: 'none', border: 'none', borderBottom: `1px dashed ${voile(txt, '44')}`, cursor: 'pointer', color: txt, fontFamily: 'inherit', fontSize: 22, padding: '12px 4px' }}>{nom}</button>
            ))}
          </div>
        )}
      </nav>
      {!isPreview && <div style={{ height: mobile ? 62 : 66 }} />}

      {/* ── ACCUEIL ── */}
      <header data-ancre="accueil" style={{ padding: mobile ? '36px 18px 28px' : '60px 40px 40px', maxWidth: 1100, margin: '0 auto', display: 'grid', gap: mobile ? 28 : 40, gridTemplateColumns: mobile ? '1fr' : '1.1fr 1fr', alignItems: 'center' }}>
        <div className="gd-rev gd-haut" style={{ minWidth: 0 }}>
          {c.surtitre && <p style={{ margin: '0 0 8px', fontSize: mobile ? 22 : 26, color: c.couleurRose, transform: 'rotate(-2deg)', display: 'inline-block' }}>{c.surtitre}</p>}
          <h1 style={{ margin: 0, fontSize: mobile ? 40 : 62, lineHeight: 1.1, fontWeight: 400 }}>
            {c.titre}
            <Souligne couleur={c.couleurAccent} epaisseur={6} />
          </h1>
          {c.slogan && <p style={{ margin: '18px 0 0', fontSize: mobile ? 20 : 24, color: doux, maxWidth: 520 }}>{c.slogan}</p>}
          <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginTop: 26 }}>
            {c.boutonPrincipal && voir.inscription && <button type="button" className="gd-lien" style={bouton(c.couleurAccent)} onClick={() => aller('inscription')}>{c.boutonPrincipal}</button>}
            {c.boutonSecondaire && voir.journee && <button type="button" className="gd-lien" style={bouton(c.couleurBleu, true)} onClick={() => aller('journee')}>{c.boutonSecondaire}</button>}
          </div>
        </div>
        {c.photoHero ? (
          <div style={{ ...feuille(1, { padding: 12 }), minWidth: 0 }}>
            <div role="img" aria-label={c.nom} style={{ width: '100%', aspectRatio: '4 / 3', backgroundImage: fondImage(c.photoHero), backgroundSize: 'cover', backgroundPosition: 'center', borderRadius: 8 }} />
          </div>
        ) : (
          <div className="gd-rev" style={{ position: 'relative', minWidth: 0, aspectRatio: '1 / 0.9', maxWidth: 460, width: '100%', margin: '0 auto' }}>
            <div className="gd-entre" style={{ position: 'absolute', left: '2%', top: '0%', width: '38%', ['--e' as any]: '.2s' }}><Dessin nom="soleil" crayons={crayons} taille="100%" /></div>
            <div className="gd-entre" style={{ position: 'absolute', right: '0%', top: '6%', width: '34%', ['--e' as any]: '.4s' }}><div className="gd-derive"><Dessin nom="nuage" crayons={crayons} taille="100%" /></div></div>
            <div className="gd-entre" style={{ position: 'absolute', left: '18%', bottom: '2%', width: '60%', ['--e' as any]: '.6s' }}><Dessin nom="maison" crayons={crayons} taille="100%" /></div>
            <div className="gd-entre" style={{ position: 'absolute', left: '0%', bottom: '0%', width: '22%', ['--e' as any]: '.8s' }}><Dessin nom="fleur" crayons={crayons} taille="100%" /></div>
            <div className="gd-entre" style={{ position: 'absolute', right: '2%', bottom: '4%', width: '24%', ['--e' as any]: '1s' }}><div className="gd-vole"><Dessin nom="papillon" crayons={crayons} taille="100%" /></div></div>
          </div>
        )}
      </header>

      {/* ── NOTRE APPROCHE ── */}
      {voir.approche && section('approche', c.titreApproche, c.texteApproche, c.couleurVert, (
        <div className="gd-grille">
          {valeurs.map((v, i) => (
            <div key={i} className="gd-rev gd-feuille" style={feuille(i, { textAlign: 'center' })}>
              <div style={{ width: 84, margin: '0 auto 10px' }}><Dessin nom={v.dessin} crayons={crayons} taille="100%" /></div>
              {v.titre && <h3 style={{ margin: '0 0 6px', fontSize: mobile ? 24 : 27, fontWeight: 400 }}>{v.titre}</h3>}
              {v.texte && <p style={{ margin: 0, color: doux }}>{v.texte}</p>}
            </div>
          ))}
        </div>
      ))}

      {/* ── JOURNÉE TYPE ── */}
      {voir.journee && section('journee', c.titreJournee, c.texteJournee, c.couleurBleu, (
        <ol className="gd-rev" style={{ listStyle: 'none', margin: '0 auto', padding: mobile ? '20px 14px 4px' : '28px 32px 10px', maxWidth: 760, background: tableau, border: `8px solid ${bois}`, borderRadius: 8, boxShadow: `4px 6px 0 ${voile(txt, '30')}, inset 0 0 30px rgba(0,0,0,.35)` }}>
          {journee.map((m, i) => (
            <li key={i} className="gd-rev gd-ligne" style={{ display: 'grid', gridTemplateColumns: mobile ? '78px 1fr' : '120px 1fr', gap: mobile ? 12 : 22, alignItems: 'start', marginBottom: 18 }}>
              <div className="gd-pop" style={{ textAlign: 'center', fontSize: mobile ? 19 : 23, color: texteSur(crayons[i % 4]), background: crayons[i % 4], border: `2.5px solid ${txt}`, borderRadius: '50% 46% 52% 48% / 48% 52% 46% 50%', padding: '10px 4px', boxShadow: `3px 3px 0 ${voile(txt, '30')}` }}>{m.heure}</div>
              <div style={{ minWidth: 0, paddingTop: 2 }}>
                {m.titre && <h3 style={{ margin: 0, fontSize: mobile ? 23 : 27, fontWeight: 400, color: craie }}>{m.titre}</h3>}
                {m.texte && <p style={{ margin: '2px 0 0', color: voile(craie, 'cc') }}>{m.texte}</p>}
              </div>
            </li>
          ))}
        </ol>
      ))}

      {/* ── GROUPES D'ÂGE ── */}
      {voir.groupes && section('groupes', c.titreGroupes, c.texteGroupes, c.couleurRose, (
        <div className="gd-grille">
          {groupes.map((g, i) => (
            <div key={i} className="gd-rev gd-feuille" style={feuille(i + 2, { textAlign: 'center' })}>
              <div style={{ width: 96, margin: '0 auto 8px' }}><Dessin nom={g.dessin} crayons={crayons} taille="100%" /></div>
              <h3 style={{ margin: 0, fontSize: mobile ? 25 : 29, fontWeight: 400 }}>{g.nom}</h3>
              {g.age && <p style={{ margin: '2px 0 8px', color: crayons[i % 4], fontSize: 21 }}>{g.age}</p>}
              {g.texte && <p style={{ margin: 0, color: doux }}>{g.texte}</p>}
            </div>
          ))}
        </div>
      ))}

      {/* ── ÉQUIPE ── */}
      {voir.equipe && section('equipe', c.titreEquipe, c.texteEquipe, c.couleurAccent, (
        <div className="gd-grille">
          {equipe.map((e, i) => (
            <div key={i} className="gd-rev gd-feuille" style={feuille(i + 1, { textAlign: 'center' })}>
              {e.photo ? (
                <div role="img" aria-label={e.nom} style={{ width: 120, height: 120, margin: '0 auto 10px', borderRadius: '50%', border: `3px solid ${txt}`, backgroundImage: fondImage(e.photo), backgroundSize: 'cover', backgroundPosition: 'center' }} />
              ) : (
                <div style={{ width: 90, margin: '0 auto 10px' }}><Dessin nom="bonhomme" crayons={[crayons[i % 4], crayons[(i + 1) % 4], crayons[(i + 2) % 4], crayons[(i + 3) % 4]]} taille="100%" /></div>
              )}
              <h3 style={{ margin: 0, fontSize: mobile ? 25 : 28, fontWeight: 400 }}>{e.nom}</h3>
              {e.role && <p style={{ margin: '0 0 8px', color: crayons[i % 4], fontSize: 20 }}>{e.role}</p>}
              {e.texte && <p style={{ margin: 0, color: doux }}>{e.texte}</p>}
            </div>
          ))}
        </div>
      ))}

      {/* ── GALERIE « NOS DESSINS » ── */}
      {voir.galerie && section('galerie', c.titreGalerie, c.texteGalerie, c.couleurBleu, (
        <div className="gd-grille" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))' }}>
          {galerie.map((g, i) => (
            <div key={i} className="gd-corde">
            <figure className="gd-rev gd-fig gd-feuille" style={{ ...feuille(i, { padding: 12 }), margin: 0, position: 'relative' }}>
              <div aria-hidden="true" style={{ position: 'absolute', top: -18, left: '50%', width: 16, height: 34, marginLeft: -8, background: '#c58b4e', border: `2px solid ${txt}`, borderRadius: 4, pointerEvents: 'none' }} />
              {g.photo
                ? <div role="img" aria-label={g.legende || 'Dessin'} style={{ width: '100%', aspectRatio: '1 / 1', backgroundImage: fondImage(g.photo), backgroundSize: 'cover', backgroundPosition: 'center', borderRadius: 6 }} />
                : <div style={{ width: '78%', margin: '8px auto 0' }}><Dessin nom={g.dessin} crayons={crayons} taille="100%" titre={g.legende || 'Dessin'} /></div>}
              {g.legende && <figcaption style={{ marginTop: 10, textAlign: 'center', fontSize: 19, color: doux }}>{g.legende}</figcaption>}
            </figure>
            </div>
          ))}
        </div>
      ))}

      {/* ── TARIFS ── */}
      {voir.tarifs && section('tarifs', c.titreTarifs, c.texteTarifs, c.couleurVert, (
        <>
          <div className="gd-grille">
            {tarifs.map((t, i) => (
              <div key={i} className="gd-rev gd-feuille" style={feuille(i, { textAlign: 'center' })}>
                <h3 style={{ margin: 0, fontSize: mobile ? 24 : 28, fontWeight: 400 }}>{t.nom}</h3>
                {t.prix && <p style={{ margin: '6px 0', fontSize: mobile ? 27 : 31, color: crayons[i % 4] }}>{t.prix}</p>}
                {t.detail && <p style={{ margin: 0, color: doux }}>{t.detail}</p>}
              </div>
            ))}
          </div>
          {c.noteTarifs && <p style={{ textAlign: 'center', margin: '26px auto 0', maxWidth: 640, color: doux }}>{c.noteTarifs}</p>}
        </>
      ))}

      {/* ── INSCRIPTION (formulaire de contact) ── */}
      {voir.inscription && section('inscription', c.titreInscription, c.texteInscription, c.couleurRose, (
        <div className="gd-rev" style={{ ...feuille(0, { maxWidth: 720, margin: '0 auto', transform: 'none', padding: mobile ? 16 : 28 }) }}>
          <AddonContactVitrine
            isMobile={mobile}
            theme={{ primary: c.couleurAccent, bg: papier, text: txt, textDim: doux, border: voile(txt, '66'), fontTitre: police.famille, fontTexte: police.famille, taille: 'grand' }}
            data={{
              titre: '',
              champs: champsInscription,
              boutonTexte: c.boutonInscription,
              messageSuccesTitre: c.succesTitre,
              messageSuccesTexte: c.succesTexte,
              messageSuccesEmoji: '🌈',
              endpoint: '/api/vitrines-contact',
              vendeurId: vendeurId || 0,
              templateId: 'vitrine-garderie',
            }}
          />
        </div>
      ))}

      {/* ── HORAIRES ET CONTACT ── */}
      {voir.horaires && section('horaires', c.titreHoraires, '', c.couleurAccent, (
        <div className="gd-grille" style={{ maxWidth: 820, margin: '0 auto' }}>
          {horaires.length > 0 && (
            <div className="gd-rev gd-feuille" style={feuille(1)}>
              <h3 style={{ margin: '0 0 10px', fontSize: 26, fontWeight: 400 }}>🕗 Heures d’ouverture</h3>
              {horaires.map((h, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, padding: '5px 0', borderBottom: `1px dashed ${voile(txt, '44')}` }}>
                  <span>{h.jour}</span><span style={{ textAlign: 'right' }}>{h.heures}</span>
                </div>
              ))}
            </div>
          )}
          {(adresse || c.telephone || c.courriel) && (
            <div className="gd-rev gd-feuille" style={feuille(2)}>
              <h3 style={{ margin: '0 0 10px', fontSize: 26, fontWeight: 400 }}>📍 Nous joindre</h3>
              {adresse && <p style={{ margin: '0 0 8px' }}>{adresse}</p>}
              {c.telephone && <p style={{ margin: '0 0 8px' }}>☎ <a href={lienTel(c.telephone)}>{c.telephone}</a></p>}
              {c.courriel && <p style={{ margin: 0, overflowWrap: 'anywhere' }}>✉ <a href={`mailto:${c.courriel}`}>{c.courriel}</a></p>}
            </div>
          )}
        </div>
      ))}

      {/* ── RÉSERVATION ET ABONNEMENT (add-ons) ── */}
      <AddonsReservationVitrine siteId={siteId} reservationActive={reservationActive} abonnementActif={abonnementActif}
        idReservation="gd-reserver" idAbonnement="gd-abonnements" theme={themeAddon} />

      {/* ── PUB SPONSOR (add-on) ── */}
      {pubActive && !!vendeurId && (
        <div style={{ maxWidth: 1040, margin: '0 auto', padding: '0 16px 30px' }}>
          <AddonPubSponsor theme={themeAddon} data={{ siteId: vendeurId, gestionnaireId: vendeurId, pubActive, categorieSite: 'general', titreLabel: 'Nos partenaires' }} />
        </div>
      )}

      <footer style={{ background: papier, borderTop: `3px solid ${txt}`, textAlign: 'center', padding: mobile ? '28px 16px' : '36px 40px' }}>
        {!!vendeurId && (
          <div style={{ maxWidth: 900, margin: '0 auto 20px', textAlign: 'left' }}>
            <BoutiqueInfolettre gestionnaireId={vendeurId} couleur={c.couleurAccent}
              theme={{ titre: txt, doux, bord: voile(txt, '44'), champFond: papier, champBord: voile(txt, '77'), champTexte: txt, boutonTexte: texteSur(c.couleurAccent) }} />
          </div>
        )}
        <div style={{ display: 'flex', justifyContent: 'center', gap: 16, marginBottom: 12 }} aria-hidden="true">
          <Traits couleur={c.couleurAccent} taille={30} />
          <Traits couleur={c.couleurBleu} taille={30} />
          <Traits couleur={c.couleurRose} taille={30} />
        </div>
        <p style={{ margin: 0, fontSize: 19 }}>© {new Date().getFullYear()} {c.nom}{c.piedDePage ? ` — ${c.piedDePage}` : ''}</p>
        {!cacherBadge && <p style={{ margin: '6px 0 0', fontSize: 16, color: doux }}>Propulsé par <strong>e-Vend Studio</strong></p>}
      </footer>
    </div>
  );
}