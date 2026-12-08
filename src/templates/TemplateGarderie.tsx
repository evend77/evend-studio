// CHEMIN : src/templates/TemplateGarderie.tsx
// e-Vend Studio — Template « Garderie » (vitrine-garderie)
// Style : page de cahier ou papier kraft, dessins d'enfant (SVG originaux) et écriture d'enfant (Google Fonts).
// Le contenu est enregistré dans config.garderie du site.
// Add-ons branchés ici : Contact (inscription), Réservation/Abonnement, Pub sponsor, « Cacher Propulsé par », Infolettre.
// Les politiques sont ajoutées sous le site par SitePreview (PolitiquesVitrine).

import React, { useEffect, useState } from 'react';
import AddonContactVitrine from '../addons/contact/AddonContactVitrine';
import AddonPubSponsor from '../addons/pub-sponsor/AddonPubSponsor';
import AddonsReservationVitrine, { PropsReservationVitrine } from '../addons/vitrine/AddonsReservationVitrine';
import BoutiqueInfolettre from '../components/BoutiqueInfolettre';
import { completer, texteSur, useCacherBadge, useLargeur, voile } from './communVitrine';
import { Crayons, DESSINS, Dessin, DessinNom, FiltreGribouille, Souligne, Traits } from './DessinsGarderie';

// ─── TYPES ────────────────────────────────────────────────────────────────────

export type PoliceGarderie = 'gloria' | 'schoolbell' | 'patrick';
export type FondGarderie = 'cahier' | 'kraft' | 'blanc';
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
  fond: 'cahier',
  couleurFond: '#fffaf0',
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
};

const COULEURS: (keyof ConfigGarderie)[] = ['couleurFond', 'couleurTexte', 'couleurAccent', 'couleurBleu', 'couleurVert', 'couleurRose'];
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
  if (!['cahier', 'kraft', 'blanc'].includes(r.fond)) sortie.fond = d.fond;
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
  const pageFond = c.fond === 'kraft' ? '#d6b184' : papier;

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
    c.fond === 'cahier'
      ? { backgroundColor: papier, backgroundImage: `repeating-linear-gradient(to bottom, transparent 0 35px, ${voile(c.couleurBleu, '55')} 35px 36px)` }
      : c.fond === 'kraft'
        ? { backgroundColor: pageFond, backgroundImage: 'radial-gradient(rgba(90,60,30,.16) 1px, transparent 1.4px), radial-gradient(rgba(255,255,255,.14) 1px, transparent 1.4px)', backgroundSize: '9px 9px, 13px 13px', backgroundPosition: '0 0, 5px 6px' }
        : { backgroundColor: papier };

  // « Feuille » posée sur la page : blanche en kraft, transparente sur cahier
  const feuille = (i: number, extra?: React.CSSProperties): React.CSSProperties => ({
    background: papier, border: `2.5px solid ${txt}`, borderRadius: '14px 18px 12px 20px / 18px 12px 20px 14px', padding: mobile ? 18 : 24,
    boxShadow: `4px 5px 0 ${voile(txt, '26')}`, transform: mobile ? 'none' : `rotate(${ROTATIONS[i % ROTATIONS.length]}deg)`, ...extra,
  });

  const section = (id: SectionGarderie, titre: string, intro: string, couleur: string, corps: React.ReactNode) => (
    <section data-ancre={id} style={{ padding: pad, maxWidth: 1100, margin: '0 auto' }}>
      <div style={{ textAlign: 'center', marginBottom: mobile ? 28 : 40 }}>
        <h2 style={{ display: 'inline-block', margin: 0, fontSize: mobile ? 32 : 44, lineHeight: 1.15, fontWeight: 400, color: txt }}>
          {titre}
          <Souligne couleur={couleur} />
        </h2>
        {intro && <p style={{ margin: '14px auto 0', maxWidth: 640, fontSize: mobile ? 18 : 21, color: doux, lineHeight: 1.5 }}>{intro}</p>}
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
    <div ref={racine} className="gd" data-defile={defilement}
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
        @media (prefers-reduced-motion: reduce) { :where(.gd) .gd-lien { transition: none; } }
      `}</style>
      <FiltreGribouille />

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
        <div style={{ minWidth: 0 }}>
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
          <div aria-hidden="true" style={{ position: 'relative', minWidth: 0, aspectRatio: '1 / 0.9', maxWidth: 460, width: '100%', margin: '0 auto' }}>
            <div style={{ position: 'absolute', left: '2%', top: '0%', width: '38%' }}><Dessin nom="soleil" crayons={crayons} taille="100%" /></div>
            <div style={{ position: 'absolute', right: '0%', top: '6%', width: '34%' }}><Dessin nom="nuage" crayons={crayons} taille="100%" /></div>
            <div style={{ position: 'absolute', left: '18%', bottom: '2%', width: '60%' }}><Dessin nom="maison" crayons={crayons} taille="100%" /></div>
            <div style={{ position: 'absolute', left: '0%', bottom: '0%', width: '22%' }}><Dessin nom="fleur" crayons={crayons} taille="100%" /></div>
            <div style={{ position: 'absolute', right: '2%', bottom: '4%', width: '24%' }}><Dessin nom="papillon" crayons={crayons} taille="100%" /></div>
          </div>
        )}
      </header>

      {/* ── NOTRE APPROCHE ── */}
      {voir.approche && section('approche', c.titreApproche, c.texteApproche, c.couleurVert, (
        <div className="gd-grille">
          {valeurs.map((v, i) => (
            <div key={i} style={feuille(i, { textAlign: 'center' })}>
              <div style={{ width: 84, margin: '0 auto 10px' }}><Dessin nom={v.dessin} crayons={crayons} taille="100%" /></div>
              {v.titre && <h3 style={{ margin: '0 0 6px', fontSize: mobile ? 24 : 27, fontWeight: 400 }}>{v.titre}</h3>}
              {v.texte && <p style={{ margin: 0, color: doux }}>{v.texte}</p>}
            </div>
          ))}
        </div>
      ))}

      {/* ── JOURNÉE TYPE ── */}
      {voir.journee && section('journee', c.titreJournee, c.texteJournee, c.couleurBleu, (
        <ol style={{ listStyle: 'none', margin: '0 auto', padding: 0, maxWidth: 760 }}>
          {journee.map((m, i) => (
            <li key={i} style={{ display: 'grid', gridTemplateColumns: mobile ? '78px 1fr' : '120px 1fr', gap: mobile ? 12 : 22, alignItems: 'start', marginBottom: 18 }}>
              <div style={{ textAlign: 'center', fontSize: mobile ? 19 : 23, color: texteSur(crayons[i % 4]), background: crayons[i % 4], border: `2.5px solid ${txt}`, borderRadius: '50% 46% 52% 48% / 48% 52% 46% 50%', padding: '10px 4px', boxShadow: `3px 3px 0 ${voile(txt, '30')}` }}>{m.heure}</div>
              <div style={{ minWidth: 0, paddingTop: 2 }}>
                {m.titre && <h3 style={{ margin: 0, fontSize: mobile ? 23 : 27, fontWeight: 400 }}>{m.titre}</h3>}
                {m.texte && <p style={{ margin: '2px 0 0', color: doux }}>{m.texte}</p>}
              </div>
            </li>
          ))}
        </ol>
      ))}

      {/* ── GROUPES D'ÂGE ── */}
      {voir.groupes && section('groupes', c.titreGroupes, c.texteGroupes, c.couleurRose, (
        <div className="gd-grille">
          {groupes.map((g, i) => (
            <div key={i} style={feuille(i + 2, { textAlign: 'center' })}>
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
            <div key={i} style={feuille(i + 1, { textAlign: 'center' })}>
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
            <figure key={i} style={{ ...feuille(i, { padding: 12 }), margin: 0 }}>
              <div style={{ position: 'absolute', marginTop: -26, left: '50%', width: 70, height: 22, transform: 'translateX(-50%) rotate(-3deg)', background: voile(c.couleurAccent, '99'), pointerEvents: 'none' }} />
              {g.photo
                ? <div role="img" aria-label={g.legende || 'Dessin'} style={{ width: '100%', aspectRatio: '1 / 1', backgroundImage: fondImage(g.photo), backgroundSize: 'cover', backgroundPosition: 'center', borderRadius: 6 }} />
                : <div style={{ width: '78%', margin: '8px auto 0' }}><Dessin nom={g.dessin} crayons={crayons} taille="100%" titre={g.legende || 'Dessin'} /></div>}
              {g.legende && <figcaption style={{ marginTop: 10, textAlign: 'center', fontSize: 19, color: doux }}>{g.legende}</figcaption>}
            </figure>
          ))}
        </div>
      ))}

      {/* ── TARIFS ── */}
      {voir.tarifs && section('tarifs', c.titreTarifs, c.texteTarifs, c.couleurVert, (
        <>
          <div className="gd-grille">
            {tarifs.map((t, i) => (
              <div key={i} style={feuille(i, { textAlign: 'center' })}>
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
        <div style={{ ...feuille(0, { maxWidth: 720, margin: '0 auto', transform: 'none', padding: mobile ? 16 : 28 }) }}>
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
            <div style={feuille(1)}>
              <h3 style={{ margin: '0 0 10px', fontSize: 26, fontWeight: 400 }}>🕗 Heures d’ouverture</h3>
              {horaires.map((h, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, padding: '5px 0', borderBottom: `1px dashed ${voile(txt, '44')}` }}>
                  <span>{h.jour}</span><span style={{ textAlign: 'right' }}>{h.heures}</span>
                </div>
              ))}
            </div>
          )}
          {(adresse || c.telephone || c.courriel) && (
            <div style={feuille(2)}>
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