// src/templates/TemplateAvocat.tsx
// e-Vend Studio — Template Bureau d'Avocat & Services Juridiques (vitrine-avocat)
// Style : fond marine #0d1b2e / or #c9a84c / ivoire, typo Playfair Display + Inter — sections ON/OFF + réordonnables
// Contenu enregistré dans config.avocat du site (les anciens réglages « à plat » sont encore lus).
// ⚠️ Aucun témoignage : l’article 145 du Code de déontologie des avocats (B-1, r. 3.1) les interdit en publicité.
// Add-ons branchés ici : Contact (→ messagerie), Infolettre, Pub sponsor, Réservation, Abonnement, « Cacher Propulsé par ».

import React, { useState, useEffect, useRef } from 'react';
import AddonContactVitrine from '../addons/contact/AddonContactVitrine';
import AddonPubSponsor from '../addons/pub-sponsor/AddonPubSponsor';
import AddonsReservationVitrine, { PropsReservationVitrine } from '../addons/vitrine/AddonsReservationVitrine';
import BoutiqueInfolettre from '../components/BoutiqueInfolettre';
import { completer, texteSur, useCacherBadge, useLargeur, voile } from './communVitrine';

// ─── TYPES ────────────────────────────────────────────────────────────────────

export interface SectionConfig { id: string; actif: boolean; ordre: number; label: string; }
export interface DomaineJuridique { nom: string; description: string; icone: string; }
export interface MembreEquipe { nom: string; titre: string; description: string; photo: string; barreaux: string; }
export interface FaqItem { question: string; reponse: string; }

export interface ConfigAvocat {
  nomCabinet: string; logoUrl: string;
  // Accueil
  heroSurtitre: string; slogan: string; sloganAccent: string; description: string; boutonsContact: string;
  // Photos
  photoHero: string; photoAPropos: string; photoConsultation: string;
  // Couleurs
  couleurFond: string; couleurFondCarte: string; couleurFondClair: string; couleurOr: string;
  // Chiffres clés
  statsTexte: string; stats: { valeur: string; label: string }[];
  // À propos
  aproposSurtitre: string; aproposTitre: string; aproposTitreAccent: string; aproposTexte: string; aproposAccroche: string;
  // Domaines
  domainesSurtitre: string; domainesTitre: string; domainesTexte: string; listeTitre: string; domaines: DomaineJuridique[];
  // Équipe
  equipeSurtitre: string; equipeTitre: string; equipeTitreAccent: string; equipe: MembreEquipe[];
  // FAQ
  faqTitre: string; faq: FaqItem[];
  // Consultation
  titreConsultation: string; descConsultation: string; formConsultationTitre: string; dureeConsultation: string; typeConsultation: string;
  // Contact
  contactSurtitre: string; contactTitre: string; formContactTitre: string;
  adresse: string; ville: string; telephone: string; email: string; horaires: string[]; carteActive: boolean;
  // Appel final et pied de page
  titreCTA: string; footerTexte: string;
  sections: SectionConfig[];
}

const pex = (id: number, w: number) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}`;

export const CONFIG_AVOCAT_DEFAUT: ConfigAvocat = {
  nomCabinet: 'Dubois & Associés',
  logoUrl: '',

  heroSurtitre: 'Votre partenaire juridique de confiance',
  slogan: 'La justice servie avec',
  sloganAccent: 'intégrité.',
  description: 'Nous défendons vos droits avec rigueur et compassion. Un accompagnement clair, à chaque étape de votre dossier.',
  boutonsContact: 'Consultation gratuite →',

  photoHero: pex(5668858, 1600),
  photoAPropos: pex(5668772, 900),
  photoConsultation: pex(4427430, 900),

  couleurFond: '#0d1b2e',
  couleurFondCarte: '#162035',
  couleurFondClair: '#f9f6f0',
  couleurOr: '#c9a84c',

  statsTexte: 'Notre cabinet en quelques repères.',
  stats: [
    { valeur: '6', label: 'Domaines de pratique' },
    { valeur: '30 min', label: 'Première rencontre' },
    { valeur: '2', label: 'Façons de nous rencontrer' },
  ],

  aproposSurtitre: 'À propos du cabinet',
  aproposTitre: 'Une approche',
  aproposTitreAccent: 'centrée sur le client',
  aproposTexte: '',
  aproposAccroche: 'Droit de la famille, préjudice corporel, litige commercial : parlons de votre situation.',

  domainesSurtitre: 'Services',
  domainesTitre: 'Des services juridiques adaptés à vos besoins',
  domainesTexte: 'Découvrez nos domaines de pratique.',
  listeTitre: 'Notre liste complète de services',
  domaines: [
    { nom: 'Droit de la famille', description: 'Divorce, garde d\'enfants, pension alimentaire, adoption. Nous vous guidons avec compassion à travers chaque étape.', icone: '👨‍👩‍👧' },
    { nom: 'Préjudice corporel', description: 'Accidents, négligence médicale, blessures. Nous faisons valoir votre droit à une indemnisation.', icone: '⚖️' },
    { nom: 'Litige commercial', description: 'Contrats, litiges d\'affaires, propriété intellectuelle. Nous protégeons vos intérêts commerciaux.', icone: '💼' },
    { nom: 'Droit immobilier', description: 'Achat, vente, baux commerciaux et résidentiels. Sécurisez vos transactions immobilières.', icone: '🏛️' },
    { nom: 'Droit du travail', description: 'Congédiement, discrimination, contrats d\'emploi. Faites valoir vos droits en milieu de travail.', icone: '🤝' },
    { nom: 'Planification successorale', description: 'Testaments, fiducies, mandats de protection. Protégez votre patrimoine et vos proches.', icone: '📜' },
  ],

  equipeSurtitre: 'Notre équipe',
  equipeTitre: 'Des avocats',
  equipeTitreAccent: 'à votre écoute',
  // Exemples clairement identifiés : à remplacer par la vraie équipe
  equipe: [
    { nom: 'Me Prénom Nom (exemple)', titre: 'Associée fondatrice', description: 'Texte d’exemple : présentez ici le parcours et les domaines de pratique.', photo: pex(3756678, 600), barreaux: '' },
    { nom: 'Me Prénom Nom (exemple)', titre: 'Associé', description: 'Texte d’exemple : à remplacer par la vraie présentation.', photo: pex(5669619, 600), barreaux: '' },
    { nom: 'Me Prénom Nom (exemple)', titre: 'Avocate', description: 'Texte d’exemple : retirez les fiches dont vous n’avez pas besoin.', photo: pex(5668882, 600), barreaux: '' },
  ],

  faqTitre: 'Questions fréquentes',
  faq: [
    { question: 'Dans quels domaines du droit intervenez-vous ?', reponse: 'Notre cabinet couvre le droit de la famille, le préjudice corporel, le litige commercial, le droit immobilier, le droit du travail et la planification successorale.' },
    { question: 'Offrez-vous une consultation initiale gratuite ?', reponse: 'Oui! Nous offrons une consultation initiale gratuite de 30 minutes pour évaluer votre situation et vous expliquer vos options juridiques sans engagement.' },
    { question: 'Quels sont vos honoraires ?', reponse: 'Nos honoraires varient selon la nature et la complexité du dossier. Nous offrons différentes structures : taux horaire, forfait ou honoraires conditionnels pour certains types de dossiers.' },
    { question: 'Combien de temps dure un dossier juridique ?', reponse: 'La durée varie grandement selon le type de dossier. Un règlement à l\'amiable peut prendre quelques semaines, tandis qu\'un litige en cour peut s\'étendre sur plusieurs mois ou années.' },
    { question: 'Puis-je consulter à distance ?', reponse: 'Oui, des consultations par vidéoconférence sont possibles, dans le respect de la confidentialité.' },
  ],

  titreConsultation: 'Planifiez une consultation gratuite',
  descConsultation: 'Rencontrez l\'un de nos avocats pour discuter de votre situation. Consultation initiale sans frais ni engagement.',
  formConsultationTitre: 'Planifiez votre rendez-vous',
  dureeConsultation: '30 min',
  typeConsultation: 'Consultation virtuelle ou en personne',

  contactSurtitre: 'Vous avez des questions ?',
  contactTitre: 'Contactez-nous',
  formContactTitre: 'Écrivez-nous',
  adresse: '1000 rue De La Gauchetière Ouest, bureau 2500',
  ville: 'Montréal (Québec) H3B 4W5',
  telephone: '514 555-0123',
  email: 'info@duboisassocies.ca',
  horaires: ['Lun – Ven : 8h30 – 17h30', 'Samedi : sur rendez-vous', 'Dimanche : fermé'],
  carteActive: true,

  titreCTA: 'Prenez rendez-vous dès aujourd\'hui',
  footerTexte: '',

  sections: [
    { id: 'hero', actif: true, ordre: 1, label: 'Hero (accueil)' },
    { id: 'stats', actif: true, ordre: 2, label: 'Chiffres clés' },
    { id: 'apropos', actif: true, ordre: 3, label: 'À propos du cabinet' },
    { id: 'domaines', actif: true, ordre: 4, label: 'Domaines d’expertise' },
    { id: 'equipe', actif: true, ordre: 5, label: 'Notre équipe' },
    { id: 'consultation', actif: true, ordre: 6, label: 'Consultation' },
    { id: 'faq', actif: true, ordre: 7, label: 'FAQ' },
    { id: 'contact', actif: true, ordre: 8, label: 'Contact & carte' },
  ],
};

// ─── LECTURE DES RÉGLAGES ─────────────────────────────────────────────────────

const texte = (v: any) => (typeof v === 'string' ? v : '');
const objets = (l: any[]) => l.filter(x => x && typeof x === 'object');
const chaines = (l: any[]) => l.filter(x => typeof x === 'string') as string[];

export function completerAvocat(c: any): ConfigAvocat {
  const r = completer(CONFIG_AVOCAT_DEFAUT, c);
  const recues = objets(r.sections);
  const sections = CONFIG_AVOCAT_DEFAUT.sections
    .map(d => {
      const s: any = recues.find((x: any) => x.id === d.id);
      return s ? { ...d, actif: !!s.actif, ordre: Number(s.ordre) || d.ordre } : d;
    })
    .sort((a, b) => a.ordre - b.ordre);
  return {
    ...r,
    sections,
    horaires: chaines(r.horaires),
    stats: objets(r.stats).map(s => ({ valeur: texte(s.valeur), label: texte(s.label) })),
    domaines: objets(r.domaines).map(d => ({ nom: texte(d.nom), description: texte(d.description), icone: texte(d.icone) })),
    equipe: objets(r.equipe).map(m => ({ nom: texte(m.nom), titre: texte(m.titre), description: texte(m.description), photo: texte(m.photo), barreaux: texte(m.barreaux) })),
    faq: objets(r.faq).map(f => ({ question: texte(f.question), reponse: texte(f.reponse) })),
  };
}

// Contenu de démonstration de l'ancienne version : il n'est pas repris comme contenu du gestionnaire
const ANCIENS_CHIFFRES = ['20+|Années d\'expérience', '500+|Dossiers résolus', '95%|Taux de succès'];
const ANCIENS_MEMBRES = ['Me Anna Dubois|Spécialisée en droit de la famille', 'Me Marc Tremblay|Expert en droit corporatif', 'Me Sarah Chen|Passionnée par le droit du travail'];
const ANCIENNE_DESCRIPTION = 'Nous nous battons pour vos droits avec rigueur';

const estSombre = (c: any) => typeof c === 'string' && /^#[0-9a-fA-F]{6}$/.test(c) && texteSur(c) === '#fff';

// config.avocat, sinon les anciens réglages enregistrés directement à la racine
export function lireConfigAvocat(config: any) {
  if (config?.avocat) return config.avocat;
  if (!(typeof config?.nomCabinet === 'string' || Array.isArray(config?.domaines))) return undefined;
  const ancien = { ...config };
  // Comme avant : des couleurs au fond pâle venant d'un autre template sont ignorées
  if (!estSombre(ancien.couleurFond)) { delete ancien.couleurFond; delete ancien.couleurFondCarte; }
  if (Array.isArray(ancien.stats)) {
    const gardes = ancien.stats.filter((s: any) => !ANCIENS_CHIFFRES.includes(`${s?.valeur}|${s?.label}`));
    if (gardes.length) ancien.stats = gardes; else delete ancien.stats;
  }
  if (Array.isArray(ancien.equipe)) {
    const gardes = ancien.equipe.filter((m: any) => !ANCIENS_MEMBRES.some(a => { const [nom, debut] = a.split('|'); return m?.nom === nom && texte(m?.description).startsWith(debut); }));
    if (gardes.length) ancien.equipe = gardes; else delete ancien.equipe;
  }
  if (texte(ancien.description).startsWith(ANCIENNE_DESCRIPTION)) delete ancien.description;
  return ancien;
}

// ─── HELPERS ──────────────────────────────────────────────────────────────────

const SERIF = "'Playfair Display', Georgia, serif";
const SANS = "'Inter', system-ui, sans-serif";
const AVERTISSEMENT = 'N’envoyez aucun renseignement confidentiel par ce formulaire. Son envoi ne crée pas de relation avocat-client.';
const cacherSiCassee = (e: React.SyntheticEvent<HTMLImageElement>) => { e.currentTarget.style.visibility = 'hidden'; };

export function adresseCarteAvocat(c: ConfigAvocat) {
  const q = [c.adresse.trim(), c.ville.trim()].filter(Boolean).join(', ');
  return c.carteActive && c.adresse.trim() ? `https://maps.google.com/maps?q=${encodeURIComponent(q)}&t=&z=15&ie=UTF8&iwloc=&output=embed` : '';
}

// Apparition au défilement : repasse à chaque rendu (changement de page, ajouts depuis la page config)
function useScrollReveal(racine: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const el = racine.current;
    if (!el) return;
    const caches = Array.from(el.querySelectorAll('.vav-rev:not(.vav-vu)'));
    if (typeof IntersectionObserver === 'undefined') { caches.forEach(x => x.classList.add('vav-vu')); return; }
    const obs = new IntersectionObserver(
      entrees => entrees.forEach(e => { if (e.isIntersecting) { e.target.classList.add('vav-vu'); obs.unobserve(e.target); } }),
      { threshold: 0.05 }
    );
    caches.forEach(x => obs.observe(x));
    return () => obs.disconnect();
  });
}

// Compteur animé : « 20+ », « 30 min » ; sans chiffre, le texte est affiché tel quel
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
        const p = Math.min((t - debut) / 1600, 1);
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

// ─── COMPOSANT PRINCIPAL ──────────────────────────────────────────────────────

type Vue = 'accueil' | 'apropos' | 'domaines' | 'consultation' | 'contact';

export interface TemplateAvocatProps extends PropsReservationVitrine {
  config?: any;
  vendeurId?: number;
  pubActive?: boolean;
  isPreview?: boolean;
}

export default function TemplateAvocat({ config: configProp, vendeurId, pubActive, isPreview, siteId, reservationActive, abonnementActif }: TemplateAvocatProps) {
  const config = completerAvocat(configProp);
  const co = config.couleurOr;
  const cf = config.couleurFond;
  const cfk = config.couleurFondCarte;
  const cl = config.couleurFondClair;
  const surOr = texteSur(co);
  // Le texte s'adapte à chaque fond choisi
  const encre = (fond: string) => (texteSur(fond) === '#fff' ? '#ffffff' : '#0d1b2e');
  const txt = encre(cf);
  const txtK = encre(cfk);
  const txtL = encre(cl);
  const doux = voile(txt, 'b3');
  const douxK = voile(txtK, 'b3');
  const douxL = voile(txtL, 'b3');

  const [vue, setVue] = useState<Vue>('accueil');
  const [menuOuvert, setMenuOuvert] = useState(false);
  const [question, setQuestion] = useState<number | null>(0);
  const { racine, largeur } = useLargeur();
  const isMobile = largeur < 900;
  const petit = largeur < 600;
  const cacherBadge = useCacherBadge(vendeurId);
  useScrollReveal(racine);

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
    { nom: 'Accueil', actif: true, clic: () => aller('accueil'), ici: vue === 'accueil' },
    { nom: 'À propos', actif: true, clic: () => aller('apropos'), ici: vue === 'apropos' },
    { nom: 'Services', actif: config.domaines.length > 0, clic: () => aller('domaines'), ici: vue === 'domaines' },
    { nom: 'Réserver', actif: avecResa, clic: () => ancre('vav-reserver') },
    { nom: 'Abonnements', actif: avecAbo, clic: () => ancre('vav-abonnements') },
    { nom: 'Contact', actif: true, clic: () => aller('contact'), ici: vue === 'contact' },
  ].filter(l => l.actif);
  const avecMenu = largeur < (liens.length > 4 ? 1240 : 980);

  const dedans: React.CSSProperties = { maxWidth: 1280, margin: '0 auto' };
  const marge: React.CSSProperties = { padding: isMobile ? '56px 18px' : '96px 40px' };
  const deux: React.CSSProperties = { display: 'grid', gridTemplateColumns: isMobile ? 'minmax(0, 1fr)' : 'repeat(2, minmax(0, 1fr))', gap: isMobile ? 32 : 72, alignItems: 'center' };
  const taille = (min: number, part: number, max: number) => Math.round(Math.max(min, Math.min(max, largeur * part)));
  const surtitre: React.CSSProperties = { fontFamily: SANS, fontSize: 12, fontWeight: 600, color: co, letterSpacing: '0.2em', textTransform: 'uppercase', marginBottom: 14 };
  const titre: React.CSSProperties = { fontFamily: SERIF, fontSize: taille(28, 0.035, 46), fontWeight: 700, lineHeight: 1.2 };
  const para: React.CSSProperties = { fontFamily: SANS, fontSize: 15, lineHeight: 1.8 };
  const accent = (t: string) => <em style={{ fontStyle: 'italic', color: co }}>{t}</em>;
  const bouton: React.CSSProperties = { background: co, color: surOr, border: 'none', borderRadius: 6, padding: '14px 30px', fontSize: 14, fontWeight: 600, cursor: 'pointer', fontFamily: SANS };
  const themeAddon = { primary: co, bg: cf, cardBg: cfk, border: voile(txt, '26'), text: txt, textDim: doux, fontTitre: SERIF, fontTexte: SANS };

  const btnPrincipal = config.boutonsContact.trim() && (
    <button type="button" className="vav-btn" onClick={() => aller('consultation')} style={bouton}>{config.boutonsContact}</button>
  );

  const logo = (px: number) => {
    if (config.logoUrl) return <img src={config.logoUrl} alt={config.nomCabinet} style={{ height: px * 2, maxWidth: petit ? 170 : 220, objectFit: 'contain' }} />;
    const i = config.nomCabinet.indexOf('&');
    return (
      <span style={{ fontFamily: SERIF, fontSize: px, fontWeight: 600, letterSpacing: '0.06em', lineHeight: 1.3 }}>
        {i < 0 ? config.nomCabinet : config.nomCabinet.slice(0, i)}
        {i >= 0 && <span style={{ color: co, fontWeight: 700 }}>{config.nomCabinet.slice(i)}</span>}
      </span>
    );
  };

  const formulaire = (titreForm: string, fond: string, encreForm: string, consultation: boolean) => (
    <AddonContactVitrine
      isMobile={petit}
      theme={{ primary: co, primaryText: surOr, bg: fond, text: encreForm, textDim: voile(encreForm, 'b3'), border: voile(encreForm, '26'), fontTitre: SERIF, fontTexte: SANS }}
      data={{
        titre: titreForm,
        sousTitre: AVERTISSEMENT,
        champs: [
          { id: 'nom', type: 'text', label: 'Nom complet', requis: true, largeurPleine: true },
          { id: 'email', type: 'email', label: 'Courriel', requis: true },
          { id: 'telephone', type: 'tel', label: 'Téléphone' },
          { id: 'sujet', type: 'text', label: 'Sujet', largeurPleine: true },
          { id: 'message', type: 'textarea', label: 'Message', requis: true, largeurPleine: true, placeholder: 'Décrivez brièvement votre besoin' },
          { id: 'consentement', type: 'checkbox', label: 'J’accepte que mes renseignements soient utilisés pour répondre à ma demande.', requis: true, largeurPleine: true },
        ],
        boutonTexte: consultation ? 'Envoyer ma demande' : 'Envoyer',
        messageSuccesTitre: 'Demande envoyée',
        messageSuccesTexte: 'Votre message a bien été transmis au cabinet.',
        endpoint: '/api/vitrines-contact',
        vendeurId: vendeurId || 0,
        templateId: 'vitrine-avocat',
      }}
    />
  );

  // ── Sections ──
  const premier = config.stats[0];
  const hero = (
    <section style={{ background: cf, position: 'relative', overflow: 'hidden', minHeight: isPreview || isMobile ? undefined : 'calc(100vh - 72px)', display: 'flex', alignItems: 'center' }}>
      <div style={{ position: 'absolute', inset: 0, backgroundImage: `radial-gradient(ellipse at 20% 50%, ${voile(co, '14')} 0%, transparent 60%)` }} />
      <div style={{ ...dedans, ...deux, position: 'relative', width: '100%', padding: isMobile ? '48px 18px' : '60px 40px' }}>
        <div style={{ minWidth: 0 }}>
          <p className="vav-monte" style={surtitre}>{config.heroSurtitre}</p>
          <h1 className="vav-monte vav-m2" style={{ fontFamily: SERIF, fontSize: taille(34, 0.045, 62), fontWeight: 700, lineHeight: 1.15, marginBottom: 22 }}>
            {config.slogan}<br />{accent(config.sloganAccent)}
          </h1>
          <p className="vav-monte vav-m3" style={{ ...para, fontSize: 16, color: doux, marginBottom: 34, maxWidth: 460 }}>{config.description}</p>
          <div className="vav-monte vav-m3" style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
            {btnPrincipal}
            {config.domaines.length > 0 && <button type="button" className="vav-btn" onClick={() => aller('domaines')} style={{ ...bouton, background: 'transparent', color: 'inherit', border: `1.5px solid ${voile(txt, '66')}` }}>Nos services</button>}
          </div>
        </div>
        {config.photoHero && (
          <div style={{ position: 'relative', margin: isMobile ? '0 12px' : 0 }}>
            <div style={{ position: 'absolute', top: -14, right: isMobile ? -10 : -16, bottom: 14, left: 14, border: `1px solid ${voile(co, '66')}`, borderRadius: 20 }} />
            <div style={{ position: 'relative', borderRadius: 20, overflow: 'hidden', height: isMobile ? (petit ? 360 : 460) : 560, background: cfk }}>
              <img src={config.photoHero} alt="" onError={cacherSiCassee} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '40%', background: `linear-gradient(to top, ${voile(cf, 'cc')}, transparent)` }} />
            </div>
            {premier && premier.valeur && (
              <div style={{ position: 'absolute', bottom: 24, left: isMobile ? -8 : -20, maxWidth: '80%', background: co, color: surOr, borderRadius: 12, padding: '14px 20px', boxShadow: '0 12px 40px rgba(0,0,0,0.4)' }}>
                <p style={{ fontFamily: SERIF, fontSize: 22, fontWeight: 700, lineHeight: 1.1 }}>{premier.valeur}</p>
                <p style={{ fontSize: 11, opacity: 0.85, marginTop: 4 }}>{premier.label}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );

  const stats = config.stats.length > 0 && (
    <section style={{ background: co, color: surOr, padding: isMobile ? '40px 18px' : '56px 40px' }}>
      <div className="vav-rev" style={{ ...dedans, display: 'flex', flexWrap: 'wrap', gap: 28, alignItems: 'center', justifyContent: 'space-between' }}>
        {config.statsTexte && <p style={{ flex: isMobile ? '1 1 100%' : '1 1 220px', maxWidth: isMobile ? undefined : 280, fontFamily: SERIF, fontStyle: 'italic', fontSize: 15, lineHeight: 1.6, textAlign: isMobile ? 'center' : 'left' }}>{config.statsTexte}</p>}
        {config.stats.map((s, i) => (
          <div key={i} style={{ flex: '1 1 130px', minWidth: 0, textAlign: 'center' }}>
            <p style={{ fontFamily: SERIF, fontSize: taille(34, 0.04, 52), fontWeight: 700, lineHeight: 1.1, marginBottom: 6 }}><Compteur valeur={s.valeur} /></p>
            <p style={{ fontSize: 13, opacity: 0.8 }}>{s.label}</p>
          </div>
        ))}
      </div>
    </section>
  );

  const apropos = (
    <section style={{ background: cf, ...marge }}>
      <div style={{ ...dedans, ...deux }}>
        {config.photoAPropos && (
          <div className="vav-rev" style={{ position: 'relative' }}>
            <div className="vav-zoom" style={{ borderRadius: 20, overflow: 'hidden', height: isMobile ? 260 : 440, background: cfk }}>
              <img src={config.photoAPropos} alt="" loading="lazy" onError={cacherSiCassee} />
            </div>
          </div>
        )}
        <div className="vav-rev" style={{ minWidth: 0 }}>
          <p style={surtitre}>{config.aproposSurtitre}</p>
          <h2 style={{ ...titre, marginBottom: 22 }}>{config.aproposTitre} {accent(config.aproposTitreAccent)}</h2>
          <p style={{ ...para, color: doux, marginBottom: 16, whiteSpace: 'pre-line' }}>{config.aproposTexte.trim() || config.description}</p>
          {config.aproposAccroche && <p style={{ fontFamily: SERIF, fontStyle: 'italic', fontSize: 15, color: co, lineHeight: 1.7, marginBottom: 30 }}>{config.aproposAccroche}</p>}
          {btnPrincipal}
        </div>
      </div>
    </section>
  );

  const domaines = config.domaines.length > 0 && (
    <section style={{ background: cl, color: txtL, ...marge }}>
      <div className="vav-rev" style={dedans}>
        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? 'minmax(0, 1fr)' : 'minmax(0, 1fr) minmax(0, 2fr)', gap: isMobile ? 28 : 56, alignItems: 'start' }}>
          <div>
            <p style={surtitre}>{config.domainesSurtitre}</p>
            <h2 style={{ ...titre, marginBottom: 18 }}>{config.domainesTitre}</h2>
            <p style={{ ...para, fontSize: 14, color: douxL, marginBottom: 24 }}>{config.domainesTexte}</p>
            <button type="button" className="vav-btn" onClick={() => aller('consultation')} style={{ ...bouton, background: cf, color: txt }}>Commencer</button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: petit ? 'minmax(0, 1fr)' : 'repeat(2, minmax(0, 1fr))', gap: 16 }}>
            {config.domaines.slice(0, 4).map((d, i) => (
              <div key={i} className="vav-domaine" style={{ background: '#fff', color: '#0d1b2e', border: '1px solid #e8e0d0', borderRadius: 16, padding: '24px 20px' }}>
                <p style={{ fontSize: 28, marginBottom: 12 }}>{d.icone}</p>
                <h3 style={{ fontFamily: SERIF, fontSize: 18, fontWeight: 600, marginBottom: 8 }}>{d.nom}</h3>
                <p style={{ fontSize: 13, color: '#555', lineHeight: 1.6 }}>{d.description}</p>
              </div>
            ))}
          </div>
        </div>
        {config.domaines.length > 4 && (
          <div style={{ background: cf, color: txt, borderRadius: 20, padding: isMobile ? '28px 18px' : '40px 48px', marginTop: 48 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14, marginBottom: 28 }}>
              <h3 style={{ fontFamily: SERIF, fontSize: petit ? 20 : 24, fontWeight: 600 }}>{config.listeTitre}</h3>
              <button type="button" className="vav-btn" onClick={() => aller('consultation')} style={bouton}>Commencer</button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: isMobile ? 'minmax(0, 1fr)' : 'repeat(2, minmax(0, 1fr))', gap: 16 }}>
              {config.domaines.map((d, i) => (
                <div key={i} className="vav-ligne" style={{ background: cfk, color: txtK, border: `1px solid ${voile(co, '26')}`, borderRadius: 14, padding: 20, display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                  <span style={{ fontSize: 22, flexShrink: 0 }}>{d.icone}</span>
                  <div style={{ minWidth: 0 }}>
                    <h4 style={{ fontFamily: SERIF, fontSize: 16, fontWeight: 600, marginBottom: 6 }}>{d.nom}</h4>
                    <p style={{ fontSize: 13, color: douxK, lineHeight: 1.6 }}>{d.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );

  const equipe = config.equipe.length > 0 && (
    <section style={{ background: cf, ...marge }}>
      <div className="vav-rev" style={dedans}>
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <p style={surtitre}>{config.equipeSurtitre}</p>
          <h2 style={titre}>{config.equipeTitre} {accent(config.equipeTitreAccent)}</h2>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 28 }}>
          {config.equipe.map((m, i) => (
            <div key={i} className="vav-membre" style={{ flex: '0 1 380px', minWidth: 0, borderRadius: 16, overflow: 'hidden', background: cfk, color: txtK }}>
              <div style={{ height: 320, overflow: 'hidden', position: 'relative', background: '#1b2940' }}>
                {m.photo && <img src={m.photo} alt={m.nom} loading="lazy" onError={cacherSiCassee} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(10,18,32,0.9) 0%, transparent 60%)' }} />
                <div style={{ position: 'absolute', bottom: 20, left: 20, right: 20, color: '#fff' }}>
                  <p style={{ fontFamily: SERIF, fontSize: 20, fontWeight: 600, marginBottom: 4 }}>{m.nom}</p>
                  <p style={{ fontSize: 12, fontWeight: 500, opacity: 0.85 }}>{m.titre}</p>
                </div>
              </div>
              <div style={{ padding: '20px 24px' }}>
                <p style={{ fontSize: 13, color: douxK, lineHeight: 1.7 }}>{m.description}</p>
                {m.barreaux && <p style={{ fontSize: 11, color: co, fontWeight: 500, marginTop: 12 }}>📋 {m.barreaux}</p>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );

  const consultation = (
    <section style={{ background: cf, ...marge }}>
      <div style={dedans}>
        <div style={{ textAlign: 'center', maxWidth: 640, margin: '0 auto 36px' }}>
          <h2 style={{ ...titre, marginBottom: 14 }}>{config.titreConsultation}</h2>
          <p style={{ ...para, color: doux }}>{config.descConsultation}</p>
        </div>
        <div style={{ maxWidth: 900, margin: '0 auto', background: cfk, borderRadius: 24, overflow: 'hidden', display: 'grid', gridTemplateColumns: isMobile ? 'minmax(0, 1fr)' : 'minmax(0, 1fr) minmax(0, 1.5fr)' }}>
          <div style={{ position: 'relative', minHeight: isMobile ? 220 : 300, background: '#1b2940', color: '#fff' }}>
            {config.photoConsultation && <img src={config.photoConsultation} alt="" loading="lazy" onError={cacherSiCassee} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />}
            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(10,18,32,0.95) 0%, rgba(10,18,32,0.3) 60%, transparent 100%)' }} />
            <div style={{ position: 'absolute', bottom: 24, left: 24, right: 24 }}>
              <p style={{ fontFamily: SERIF, fontSize: 17, fontWeight: 600 }}>{config.typeConsultation}</p>
              {config.dureeConsultation && <p style={{ fontSize: 13, color: co, fontWeight: 600, borderTop: '1px solid rgba(255,255,255,0.2)', marginTop: 12, paddingTop: 12 }}>⏱ {config.dureeConsultation}</p>}
            </div>
          </div>
          <div style={{ minWidth: 0 }}>{formulaire(config.formConsultationTitre, cfk, txtK, true)}</div>
        </div>
      </div>
    </section>
  );

  const faq = config.faq.length > 0 && (
    <section style={{ background: cf, ...marge }}>
      <div className="vav-rev" style={{ maxWidth: 860, margin: '0 auto' }}>
        <h2 style={{ ...titre, textAlign: 'center', marginBottom: 40 }}>{config.faqTitre}</h2>
        {config.faq.map((f, i) => (
          <div key={i} style={{ borderBottom: `1px solid ${voile(txt, '1a')}` }}>
            <button type="button" className="vav-faq" aria-expanded={question === i} onClick={() => setQuestion(question === i ? null : i)}
              style={{ width: '100%', background: 'none', border: 'none', cursor: 'pointer', padding: '20px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, color: 'inherit', fontFamily: SERIF, fontSize: petit ? 15 : 17, textAlign: 'left' }}>
              <span>{f.question}</span>
              <span aria-hidden="true" style={{ color: co, fontSize: 22, flexShrink: 0, transition: 'transform .3s', transform: question === i ? 'rotate(45deg)' : 'none' }}>+</span>
            </button>
            <div style={{ display: 'grid', gridTemplateRows: question === i ? '1fr' : '0fr', transition: 'grid-template-rows .35s ease', visibility: question === i ? 'visible' : 'hidden' }}>
              <div style={{ overflow: 'hidden', minHeight: 0 }}>
                <p style={{ ...para, fontSize: 14, color: doux, paddingBottom: 20, whiteSpace: 'pre-line' }}>{f.reponse}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );

  const carte = adresseCarteAvocat(config);
  const tel = config.telephone.replace(/[^0-9+]/g, '');
  const contact = (
    <section style={{ background: cl, color: txtL, ...marge }}>
      <div className="vav-rev" style={{ ...dedans, display: 'grid', gridTemplateColumns: isMobile ? 'minmax(0, 1fr)' : 'minmax(0, 1fr) minmax(0, 1.4fr)', gap: isMobile ? 28 : 56, alignItems: 'start' }}>
        <div style={{ minWidth: 0 }}>
          <p style={surtitre}>{config.contactSurtitre}</p>
          <h2 style={{ ...titre, marginBottom: 28 }}>{config.contactTitre}</h2>
          <div style={{ ...para, fontSize: 14, display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 28, overflowWrap: 'anywhere' }}>
            {config.email && <p>✉️ <a href={`mailto:${config.email}`} style={{ color: 'inherit' }}>{config.email}</a></p>}
            {config.telephone && <p>📞 <a href={`tel:${tel}`} style={{ color: 'inherit' }}>{config.telephone}</a></p>}
            {(config.adresse || config.ville) && <p>📍 {config.adresse}{config.adresse && <br />}{config.ville}</p>}
          </div>
          {carte && (
            <div style={{ borderRadius: 16, overflow: 'hidden', height: 260, boxShadow: '0 8px 32px rgba(0,0,0,0.15)' }}>
              <iframe src={carte} width="100%" height="100%" style={{ border: 0, display: 'block' }} loading="lazy" referrerPolicy="no-referrer-when-downgrade" title="Localisation du cabinet" />
            </div>
          )}
        </div>
        <div style={{ background: cf, borderRadius: 20, overflow: 'hidden', minWidth: 0 }}>{formulaire(config.formContactTitre, cf, txt, false)}</div>
      </div>
    </section>
  );

  const blocs: Record<string, React.ReactNode> = { hero, stats, apropos, domaines, equipe, consultation, faq, contact };
  const horaires = config.horaires.filter(h => h.trim());
  const enTete: React.CSSProperties = { fontFamily: SERIF, fontSize: 16, fontStyle: 'italic', fontWeight: 600, color: co, marginBottom: 16 };
  const lienNav = (l: typeof liens[number]) => (
    <button key={l.nom} type="button" className="vav-lien" onClick={l.clic} style={{ background: 'none', border: 'none', borderBottom: `2px solid ${l.ici ? co : 'transparent'}`, padding: '4px 0', cursor: 'pointer', fontFamily: SANS, fontSize: 14, color: l.ici ? txt : doux, whiteSpace: 'nowrap' }}>{l.nom}</button>
  );

  return (
    <div ref={racine} className="vav" style={{ position: 'relative', background: cf, color: txt, fontFamily: SANS, overflowX: 'clip', overflowWrap: 'break-word' }}>
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400;1,600&family=Inter:wght@300;400;500;600;700&display=swap" />
      {/* :where() = priorité nulle, pour ne pas écraser le style des add-ons */}
      <style>{`
        :where(.vav) *, :where(.vav) { box-sizing: border-box; margin: 0; padding: 0; }
        :where(.vav) img { display: block; max-width: 100%; }
        .vav [id^="vav-"] { scroll-margin-top: 72px; }
        .vav-rev { opacity: 0; transform: translateY(36px); transition: opacity .7s ease, transform .7s ease; }
        .vav-rev.vav-vu { opacity: 1; transform: none; }
        @keyframes vav-monte { from { opacity: 0; transform: translateY(28px); } to { opacity: 1; transform: none; } }
        .vav-monte { animation: vav-monte .8s cubic-bezier(.22,1,.36,1) both; }
        .vav-m2 { animation-delay: .15s; } .vav-m3 { animation-delay: .28s; }
        .vav-btn { transition: filter .2s, transform .2s; } .vav-btn:hover { filter: brightness(.9); transform: translateY(-1px); }
        .vav-zoom img { width: 100%; height: 100%; object-fit: cover; transition: transform .6s ease; } .vav-zoom:hover img { transform: scale(1.04); }
        .vav-domaine { transition: border-color .3s, transform .3s, box-shadow .3s; } .vav-domaine:hover { border-color: ${co} !important; transform: translateY(-4px); box-shadow: 0 12px 32px rgba(0,0,0,.1); }
        .vav-ligne { transition: border-color .3s; } .vav-ligne:hover { border-color: ${voile(co, '80')} !important; }
        .vav-membre { transition: transform .3s, box-shadow .3s; } .vav-membre:hover { transform: translateY(-6px); box-shadow: 0 20px 50px rgba(0,0,0,.3); }
        .vav-membre img { transition: transform .6s ease; } .vav-membre:hover img { transform: scale(1.05); }
        .vav-lien { transition: border-color .2s; } .vav-lien:hover { border-bottom-color: ${co} !important; }
        .vav-faq:hover { color: ${co} !important; }
        @media (prefers-reduced-motion: reduce) { .vav-rev { opacity: 1; transform: none; transition: none; } .vav-monte { animation: none; } }
      `}</style>

      {/* ── NAVBAR ── */}
      <nav style={{ position: 'sticky', top: 0, zIndex: 100, background: voile(cf, 'f5'), borderBottom: `1px solid ${voile(co, '26')}` }}>
        <div style={{ ...dedans, padding: avecMenu ? '0 14px' : '0 32px', minHeight: 72, display: avecMenu ? 'flex' : 'grid', gridTemplateColumns: 'minmax(0, 1fr) auto minmax(0, 1fr)', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
          {!avecMenu && <div style={{ display: 'flex', gap: 22, flexWrap: 'wrap' }}>{liens.map(lienNav)}</div>}
          <button type="button" aria-label="Accueil" onClick={() => aller('accueil')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit', minWidth: 0, textAlign: avecMenu ? 'left' : 'center' }}>{logo(petit ? 16 : 20)}</button>
          {avecMenu ? (
            <button type="button" aria-label="Ouvrir le menu" aria-expanded={menuOuvert} onClick={() => setMenuOuvert(true)} style={{ background: 'none', border: 'none', fontSize: 24, cursor: 'pointer', color: 'inherit', width: 44, height: 44, flexShrink: 0 }}>☰</button>
          ) : (
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              {config.boutonsContact.trim() && <button type="button" className="vav-btn" onClick={() => aller('consultation')} style={{ ...bouton, padding: '10px 18px', fontSize: 13 }}>{config.boutonsContact}</button>}
            </div>
          )}
        </div>
      </nav>

      {avecMenu && menuOuvert && (
        <>
          <div onClick={() => setMenuOuvert(false)} style={{ position: isPreview ? 'absolute' : 'fixed', inset: 0, background: 'rgba(0,0,0,.5)', zIndex: 200 }} />
          <div role="dialog" aria-modal="true" aria-label="Menu" style={{ position: isPreview ? 'absolute' : 'fixed', top: 0, right: 0, bottom: isPreview ? undefined : 0, minHeight: isPreview ? 520 : undefined, width: 'min(290px, 85%)', background: cfk, color: txtK, padding: '72px 24px 32px', display: 'flex', flexDirection: 'column', zIndex: 201, overflowY: 'auto' }}>
            <button type="button" aria-label="Fermer le menu" onClick={() => setMenuOuvert(false)} style={{ position: 'absolute', top: 12, right: 12, width: 44, height: 44, background: 'none', border: 'none', fontSize: 22, cursor: 'pointer', color: 'inherit' }}>✕</button>
            {liens.map(l => (
              <button key={l.nom} type="button" onClick={l.clic} style={{ background: 'none', border: 'none', borderBottom: `1px solid ${voile(txtK, '1a')}`, textAlign: 'left', padding: '14px 0', fontFamily: SERIF, fontSize: 18, color: l.ici ? co : 'inherit', cursor: 'pointer' }}>{l.nom}</button>
            ))}
            {config.boutonsContact.trim() && <button type="button" onClick={() => aller('consultation')} style={{ ...bouton, marginTop: 20 }}>{config.boutonsContact}</button>}
          </div>
        </>
      )}

      {/* ── CONTENU ── */}
      {vue === 'accueil' && config.sections.filter(s => s.actif).map(s => <div key={s.id}>{blocs[s.id]}</div>)}
      {vue === 'apropos' && <>{apropos}{equipe}</>}
      {vue === 'domaines' && domaines}
      {vue === 'consultation' && consultation}
      {vue === 'contact' && contact}

      {vue === 'accueil' && (
        <AddonsReservationVitrine siteId={siteId} reservationActive={reservationActive} abonnementActif={abonnementActif}
          idReservation="vav-reserver" idAbonnement="vav-abonnements" theme={themeAddon} />
      )}

      {vue === 'accueil' && config.titreCTA.trim() && (
        <section style={{ background: cfk, color: txtK, borderTop: `1px solid ${voile(co, '26')}`, padding: isMobile ? '44px 18px' : '64px 40px', textAlign: 'center' }}>
          <h2 style={{ ...titre, fontSize: taille(24, 0.03, 38), marginBottom: 24 }}>{config.titreCTA}</h2>
          {btnPrincipal}
        </section>
      )}

      {pubActive && !!vendeurId && (
        <AddonPubSponsor theme={themeAddon}
          data={{ siteId: vendeurId, gestionnaireId: vendeurId, pubActive, categorieSite: 'general', titreLabel: 'Nos partenaires' }} />
      )}

      {/* ── FOOTER ── */}
      <footer style={{ background: cfk, color: txtK, borderTop: `1px solid ${voile(co, '26')}`, padding: isMobile ? '44px 18px 24px' : '60px 40px 24px' }}>
        <div style={dedans}>
          <div style={{ display: 'grid', gridTemplateColumns: `repeat(${largeur >= 900 ? 4 : largeur >= 560 ? 2 : 1}, minmax(0, 1fr))`, gap: 36, marginBottom: 40 }}>
            <div>
              {logo(20)}
              <p style={{ fontSize: 13, color: douxK, lineHeight: 1.7, marginTop: 12 }}>{config.footerTexte.trim() || config.description}</p>
            </div>
            <div>
              <h4 style={enTete}>Menu</h4>
              {[...liens, { nom: 'Consultation', clic: () => aller('consultation') }].map(l => (
                <button key={l.nom} type="button" onClick={l.clic} style={{ display: 'block', background: 'none', border: 'none', padding: '5px 0', fontFamily: SANS, fontSize: 13, color: douxK, cursor: 'pointer' }}>{l.nom}</button>
              ))}
            </div>
            <div style={{ fontSize: 13, color: douxK, lineHeight: 2, overflowWrap: 'anywhere' }}>
              <h4 style={enTete}>Contact</h4>
              {config.adresse && <p>{config.adresse}</p>}
              {config.ville && <p>{config.ville}</p>}
              {config.email && <p><a href={`mailto:${config.email}`} style={{ color: co, textDecoration: 'none' }}>{config.email}</a></p>}
              {config.telephone && <p><a href={`tel:${tel}`} style={{ color: 'inherit', textDecoration: 'none' }}>{config.telephone}</a></p>}
            </div>
            {horaires.length > 0 && (
              <div style={{ fontSize: 13, color: douxK, lineHeight: 2 }}>
                <h4 style={enTete}>Heures</h4>
                {horaires.map((h, i) => <p key={i}>{h}</p>)}
              </div>
            )}
          </div>

          {!!vendeurId && (
            <BoutiqueInfolettre gestionnaireId={vendeurId} couleur={co}
              theme={{ titre: txtK, doux: douxK, bord: voile(txtK, '1a'), champFond: '#ffffff', champBord: voile(co, '88'), champTexte: '#111111', boutonTexte: surOr }} />
          )}

          <div style={{ borderTop: `1px solid ${voile(txtK, '14')}`, paddingTop: 20, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
            <p style={{ fontSize: 12, color: douxK }}>© {new Date().getFullYear()} {config.nomCabinet}</p>
            {!cacherBadge && <p style={{ fontSize: 11, color: douxK }}>Propulsé par <strong>e-Vend Studio</strong></p>}
          </div>
        </div>
      </footer>
    </div>
  );
}