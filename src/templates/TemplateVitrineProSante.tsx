// src/templates/TemplateVitrineProSante.tsx
// e-Vend Studio — Template PREMIUM 25$ — Vitrine Pro Santé / Clinique
// Médical, dentaire, optométrie — inspiré Maryland Wix — 100% original
// Contenu enregistré dans config.proSante du site (les anciens réglages « à plat » sont encore lus).
// Add-ons branchés ici : Contact (messagerie), Infolettre, Pub sponsor, Réservation, Abonnement, « Cacher Propulsé par ».

import { useState, useEffect } from 'react';
import AddonContactVitrine from '../addons/contact/AddonContactVitrine';
import AddonPubSponsor from '../addons/pub-sponsor/AddonPubSponsor';
import AddonsReservationVitrine, { PropsReservationVitrine } from '../addons/vitrine/AddonsReservationVitrine';
import BoutiqueInfolettre from '../components/BoutiqueInfolettre';
import { completer, lienReseau, texteSur, useCacherBadge, useLargeur, voile } from './communVitrine';

// ─── TYPES ────────────────────────────────────────────────────────────────────

export interface ServiceSante {
  icone:       string;   // emoji ou symbole médical
  titre:       string;
  description: string;
}

export interface AvantageClinik {
  icone:       string;
  titre:       string;
  description: string;
  photo:       string;
  bouton:      string;
}

export interface MedecinSante {
  nom:         string;
  specialite:  string;
  photo:       string;
}

export interface TemoignageSante {
  nom:         string;
  role:        string;
  photo:       string;
  texte:       string;
}

export interface FAQSante {
  question: string;
  reponse:  string;
}

export interface StatSante {
  valeur:  string;
  label:   string;
}

export interface ConfigVitrineProSante {
  // Identité
  nomClinique:         string;
  sloganClinique:      string;
  logoUrl:             string;
  couleurPrincipale:   string;   // '#1e6fa8' bleu médical
  couleurSecondaire:   string;   // '#0d4f7a' bleu foncé
  couleurFond:         string;   // '#f0f4f8' gris-bleu clair
  couleurTexte:        string;   // '#1a2332'
  police:              'moderne' | 'classique' | 'sans';

  // Hero
  heroTitre1:          string;   // "Soins professionnels"
  heroTitre2:          string;   // "avec une touche humaine"
  heroAccent:          string;   // mot accentué dans heroTitre1
  heroDescription:     string;
  heroBouton:          string;
  heroPhoto:           string;   // grande photo d'équipe
  badgeHero:           string;   // petite pastille sur la photo ; vide = rien

  // Stats
  phraseImpact:        string;
  stats:               StatSante[];

  // Services
  servicesTitre1:      string;
  servicesTitre2:      string;
  services:            ServiceSante[];

  // Avantages (cartes bleues + photos)
  avantagesTitre1:     string;
  avantagesTitre2:     string;
  avantages:           AvantageClinik[];

  // Équipe
  equipeTitre1:        string;
  equipeTitre2:        string;
  equipe:              MedecinSante[];

  // Témoignages
  temoignagesTitre:    string;
  temoignages:         TemoignageSante[];

  // FAQ
  faqTitre:            string;
  faq:                 FAQSante[];

  // Contact + Formulaire
  contactTitre:        string;
  contactDescription:  string;
  email:               string;
  telephone:           string;
  adresse:             string;
  heures:              string;
  photoClinik:         string;   // photo salle d'attente
  // Carte Google Maps
  carteAdresseQuery:   string;   // adresse normale ; vide = l'adresse ci-dessus

  // Réseaux sociaux
  instagram:           string;
  facebook:            string;
  youtube:             string;

  // Footer
  slogan:              string;
  copyright:           string;
}

// ─── CONFIG DÉFAUT ────────────────────────────────────────────────────────────

export const CONFIG_VITRINE_PRO_SANTE_DEFAUT: ConfigVitrineProSante = {
  nomClinique:         'Clinique MédikPlus',
  sloganClinique:      'Des soins de qualité, une approche humaine',
  logoUrl:             '',
  couleurPrincipale:   '#1e6fa8',
  couleurSecondaire:   '#0d4f7a',
  couleurFond:         '#f0f4f8',
  couleurTexte:        '#1a2332',
  police:              'moderne',

  heroTitre1:          'Soins professionnels',
  heroTitre2:          'avec une touche humaine +',
  heroAccent:          'professionnels',
  heroDescription:     'Des soins de santé centrés sur votre bien-être, votre confort et votre santé à long terme.',
  heroBouton:          'Prendre rendez-vous',
  badgeHero:           '',
  heroPhoto:           'https://images.pexels.com/photos/5327585/pexels-photo-5327585.jpeg?auto=compress&cs=tinysrgb&w=1600',

  phraseImpact:        'Nous offrons des diagnostics précis, des traitements personnalisés et des soins bienveillants adaptés à chaque patient.',
  stats: [
    { valeur: '10 000+', label: 'Patients traités'         },
    { valeur: '150+',    label: 'Spécialistes'             },
    { valeur: '98%',     label: 'Satisfaction patients'    },
    { valeur: '20+',     label: "Années d'expérience"      },
  ],

  servicesTitre1:      'Solutions de santé',
  servicesTitre2:      'adaptées à chaque besoin.',
  services: [
    { icone: '🦷', titre: 'Soins dentaires',    description: 'Nos professionnels dentaires offrent des soins bucco-dentaires complets, de la prévention à la restauration.' },
    { icone: '🦴', titre: 'Orthopédie',          description: 'Nous diagnostiquons et traitons les affections musculo-squelettiques pour restaurer votre mobilité.' },
    { icone: '❤️', titre: 'Cardiologie',         description: 'Notre équipe cardiologue se spécialise dans la santé cardiaque, du diagnostic aux soins continus.' },
    { icone: '👩', titre: 'Santé féminine',       description: "Nous offrons des soins personnalisés aux femmes à chaque étape de leur vie." },
    { icone: '🧠', titre: 'Neurologie',           description: 'Nos neurologues évaluent et traitent les affections du cerveau et de la colonne vertébrale.' },
    { icone: '👶', titre: 'Pédiatrie',            description: 'Nous offrons des soins médicaux bienveillants aux enfants, axés sur leur croissance et développement.' },
  ],

  avantagesTitre1:     'Comment nous aidons nos patients',
  avantagesTitre2:     'à améliorer leur santé et leur bien-être',
  avantages: [
    { icone: '🏠', titre: 'Soins personnalisés',  description: 'Nous créons des plans de traitement adaptés aux besoins et au mode de vie de chaque patient.', photo: 'https://images.pexels.com/photos/7088526/pexels-photo-7088526.jpeg?auto=compress&cs=tinysrgb&w=800', bouton: 'Obtenir des soins personnalisés' },
    { icone: '🏥', titre: 'Guidance experte',     description: 'Notre équipe médicale expérimentée fournit un soutien professionnel fiable à chaque étape de votre parcours de santé.', photo: 'https://images.pexels.com/photos/5327921/pexels-photo-5327921.jpeg?auto=compress&cs=tinysrgb&w=800', bouton: 'Obtenir des conseils experts' },
  ],

  equipeTitre1:        'Des professionnels dévoués',
  equipeTitre2:        'derrière vos soins',
  equipe: [
    { nom: 'Dre Émilie Chartrand', specialite: 'Pédiatre',         photo: 'https://images.pexels.com/photos/5327656/pexels-photo-5327656.jpeg?auto=compress&cs=tinysrgb&w=400' },
    { nom: 'Dre Sophie Amelin',    specialite: 'Psychologue',       photo: 'https://images.pexels.com/photos/5407206/pexels-photo-5407206.jpeg?auto=compress&cs=tinysrgb&w=400' },
    { nom: 'Dr William Benoit',    specialite: 'Gériatre',          photo: 'https://images.pexels.com/photos/5452293/pexels-photo-5452293.jpeg?auto=compress&cs=tinysrgb&w=400' },
    { nom: 'Dre Sophia Collins',   specialite: 'Nutritionniste',    photo: 'https://images.pexels.com/photos/5407234/pexels-photo-5407234.jpeg?auto=compress&cs=tinysrgb&w=400' },
  ],

  temoignagesTitre:    'Ce que disent nos patients',
  // Témoignages d’exemple d’origine : étiquette « Exemple » tant que leur texte n’est pas changé
  temoignages: [
    { nom: 'Daniel Harris',  role: 'Patient',  photo: 'https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg?auto=compress&cs=tinysrgb&w=200', texte: '"Les médecins de MédikPlus étaient incroyablement attentifs et bienveillants. Ils ont tout expliqué clairement et m\'ont mis complètement à l\'aise tout au long de mon traitement."' },
    { nom: 'Isabella Moore', role: 'Patiente', photo: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=200', texte: '"Ce qui m\'a le plus impressionnée, c\'est la rapidité et la qualité des soins. Je ne me suis jamais sentie comme une simple patiente — ils valorisaient vraiment mon bien-être."' },
    { nom: 'Richard Evans',  role: 'Patient',  photo: 'https://images.pexels.com/photos/2379005/pexels-photo-2379005.jpeg?auto=compress&cs=tinysrgb&w=200', texte: '"Mon expérience chez MédikPlus a été exceptionnelle. Des installations modernes et une équipe compatissante ont fait de chaque visite une expérience positive."' },
    { nom: 'Ethan Collins',  role: 'Patient',  photo: 'https://images.pexels.com/photos/2182970/pexels-photo-2182970.jpeg?auto=compress&cs=tinysrgb&w=200', texte: '"L\'équipe m\'a traité avec des soins exceptionnels. Leur clarté, leur professionnalisme et leur compassion ont rendu une situation stressante supportable et sécurisante."' },
  ],

  faqTitre:            'Questions fréquentes',
  faq: [
    { question: 'Puis-je prendre rendez-vous en ligne ?',             reponse: 'Absolument ! Vous pouvez planifier votre visite directement via notre formulaire de contact ou en appelant notre réception. La prise de rendez-vous en ligne est rapide et pratique.' },
    { question: 'Quels services médicaux offrez-vous ?',              reponse: 'Nous offrons une gamme complète de services : médecine générale, pédiatrie, cardiologie, neurologie, santé féminine, orthopédie, dentisterie et bien plus encore.' },
    { question: 'Acceptez-vous les assurances maladie ?',             reponse: 'Oui, nous acceptons la plupart des régimes d\'assurance maladie privés. Contactez notre équipe administrative pour confirmer la couverture avant votre rendez-vous.' },
    { question: 'Combien de temps pour voir un médecin ?',            reponse: 'Pour les cas urgents, nous offrons des consultations le jour même. Pour les rendez-vous réguliers, le délai est généralement de 24 à 72 heures.' },
    { question: 'Proposez-vous des rendez-vous en dehors des heures de bureau ?', reponse: 'Oui, nous offrons des plages horaires en soirée les lundis et mercredis jusqu\'à 19h00, ainsi que les samedis matin sur rendez-vous.' },
    { question: 'Que dois-je apporter à mon premier rendez-vous ?',   reponse: 'Veuillez apporter votre carte d\'assurance maladie (RAMQ), une pièce d\'identité, votre liste de médicaments actuels et tout document médical pertinent.' },
  ],

  contactTitre:        'Nous sommes ici pour vous aider',
  contactDescription:  'Remplissez le formulaire et notre équipe vous répondra dans les plus brefs délais.',
  email:               'info@medikplus.ca',
  telephone:           '(514) 555-0147',
  adresse:             '1234 boulevard de la Santé, Laval, QC H7T 2B4',
  heures:              'Lun–Ven : 9h00 – 19h00 · Sam : 9h00 – 14h00',
  photoClinik:         'https://images.pexels.com/photos/1350560/pexels-photo-1350560.jpeg?auto=compress&cs=tinysrgb&w=800',
  carteAdresseQuery:   '',

  instagram:           '',
  facebook:            '',
  youtube:             '',

  slogan:              'Des soins de qualité, une équipe en qui vous pouvez avoir confiance.',
  copyright:           '© 2027 Clinique MédikPlus · Tous droits réservés',
};

// ─── LECTURE DES RÉGLAGES ─────────────────────────────────────────────────────

const texte = (v: any) => (typeof v === 'string' ? v : '');
const objets = (l: any[]) => l.filter(x => x && typeof x === 'object');
// Anciens liens d'exemple qui pointaient vers de vrais comptes
const reseau = (v: string) => (v.trim().toLowerCase() === 'medikplus' ? '' : v);

const temoignageEstExemple = (t: TemoignageSante) => CONFIG_VITRINE_PRO_SANTE_DEFAUT.temoignages.some(e => e.texte === t.texte);

// Anciens textes de remplacement enregistrés tels quels : on remet les témoignages d’origine avec leurs photos
const remplacementIntact = (l: any[]) => l.length > 0 && l.every(t => !t?.photo && String(t?.texte || '').startsWith('Texte d’exemple'));

export function completerProSante(c: any): ConfigVitrineProSante {
  const r = completer(CONFIG_VITRINE_PRO_SANTE_DEFAUT, c);
  if (remplacementIntact(r.temoignages)) r.temoignages = CONFIG_VITRINE_PRO_SANTE_DEFAUT.temoignages;
  return {
    ...r,
    stats:       objets(r.stats).map(s => ({ valeur: texte(s.valeur), label: texte(s.label) })),
    services:    objets(r.services).map(s => ({ icone: texte(s.icone), titre: texte(s.titre), description: texte(s.description) })),
    avantages:   objets(r.avantages).map(a => ({ icone: texte(a.icone), titre: texte(a.titre), description: texte(a.description), photo: texte(a.photo), bouton: texte(a.bouton) })),
    equipe:      objets(r.equipe).map(m => ({ nom: texte(m.nom), specialite: texte(m.specialite), photo: texte(m.photo) })),
    temoignages: objets(r.temoignages).map(t => ({ nom: texte(t.nom), role: texte(t.role), photo: texte(t.photo), texte: texte(t.texte) })),
    faq:         objets(r.faq).map(f => ({ question: texte(f.question), reponse: texte(f.reponse) })),
    instagram:   reseau(r.instagram),
    facebook:    reseau(r.facebook),
    youtube:     reseau(r.youtube),
  };
}

// config.proSante, sinon les anciens réglages enregistrés directement à la racine
export function lireConfigProSante(config: any) {
  if (config?.proSante) return config.proSante;
  return typeof config?.nomClinique === 'string' ? config : undefined;
}

// Adresse de la carte intégrée (les anciens « + » sont repris comme des espaces)
export function adresseCarte(c: ConfigVitrineProSante) {
  const q = (c.carteAdresseQuery.replace(/\+/g, ' ').trim() || c.adresse.trim());
  return q ? `https://maps.google.com/maps?q=${encodeURIComponent(q)}&t=&z=15&ie=UTF8&iwloc=&output=embed` : '';
}

// ─── HELPERS ──────────────────────────────────────────────────────────────────

function getPolice(p: string) {
  if (p === 'classique') return "'Playfair Display', Georgia, serif";
  if (p === 'sans')      return "'DM Sans', 'Helvetica Neue', Arial, sans-serif";
  return "'Inter', system-ui, sans-serif";
}

const cacherSiCassee = (e: React.SyntheticEvent<HTMLImageElement>) => { e.currentTarget.style.visibility = 'hidden'; };

// Apparition au défilement : repasse à chaque rendu pour les éléments ajoutés depuis la page config
function useScrollReveal(racine: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const el = racine.current;
    if (!el) return;
    const caches = Array.from(el.querySelectorAll('.vps-rev:not(.vps-vu)'));
    if (typeof IntersectionObserver === 'undefined') { caches.forEach(x => x.classList.add('vps-vu')); return; }
    const obs = new IntersectionObserver(
      entrees => entrees.forEach(e => { if (e.isIntersecting) { e.target.classList.add('vps-vu'); obs.unobserve(e.target); } }),
      { threshold: 0.08 }
    );
    caches.forEach(x => obs.observe(x));
    return () => obs.disconnect();
  });
}

// Met en couleur quelques mots d'un titre (début ou fin)
function Titre2Tons({ valeur, mots, fin, couleur }: { valeur: string; mots: number; fin?: boolean; couleur: string }) {
  const liste = valeur.trim().split(/\s+/);
  const coupe = fin ? Math.max(0, liste.length - mots) : mots;
  const debut = liste.slice(0, coupe).join(' ');
  const suite = liste.slice(coupe).join(' ');
  return fin
    ? <>{debut} <span style={{ color: couleur }}>{suite}</span></>
    : <><span style={{ color: couleur }}>{debut}</span> {suite}</>;
}

// ─── COMPOSANT PRINCIPAL ──────────────────────────────────────────────────────

interface Props extends PropsReservationVitrine {
  config?: any;
  vendeurId?: number;
  pubActive?: boolean;
  isPreview?: boolean;
}

export default function TemplateVitrineProSante({ config: configProp, vendeurId, pubActive, isPreview, siteId, reservationActive, abonnementActif }: Props) {
  const config = completerProSante(configProp);
  const cp  = config.couleurPrincipale;
  const cs  = config.couleurSecondaire;
  const cf  = config.couleurFond;
  const ct  = config.couleurTexte;
  const police = getPolice(config.police);
  const gris = '#5b6b82';

  const [menuOuvert, setMenuOuvert] = useState(false);
  const [faqOuverte, setFaqOuverte] = useState<number | null>(0);
  const { racine, largeur } = useLargeur();
  const isMobile = largeur < 900;
  const petit = largeur < 600;
  const cacherBadge = useCacherBadge(vendeurId);
  useScrollReveal(racine);

  const aller = (id: string) => { setMenuOuvert(false); racine.current?.querySelector(`#${id}`)?.scrollIntoView({ behavior: 'smooth' }); };
  const rendezVous = () => aller(reservationActive && siteId ? 'vps-reserver' : 'vps-contact');

  const temoignages = config.temoignages.filter(t => t.texte.trim());
  const avecResa = !!reservationActive && !!siteId;
  const avecAbo = !!abonnementActif && !!siteId;
  const liens = [
    { id: 'vps-services', nom: 'Services', actif: config.services.length > 0 },
    { id: 'vps-equipe', nom: 'Notre équipe', actif: config.equipe.length > 0 },
    { id: 'vps-faq', nom: 'FAQ', actif: config.faq.length > 0 },
    { id: 'vps-abonnements', nom: 'Abonnements', actif: avecAbo },
    { id: 'vps-contact', nom: 'Nous contacter', actif: true },
  ].filter(l => l.actif);

  const reseaux = [
    { label: 'IG', nom: 'Instagram', href: lienReseau(config.instagram, 'https://instagram.com/') },
    { label: 'YT', nom: 'YouTube', href: lienReseau(config.youtube, 'https://youtube.com/@') },
    { label: 'FB', nom: 'Facebook', href: lienReseau(config.facebook, 'https://facebook.com/') },
  ].filter(s => s.href);

  const coordonnees = [
    { icone: '✉️', label: 'Courriel', valeur: config.email, href: `mailto:${config.email}` },
    { icone: '📞', label: 'Téléphone', valeur: config.telephone, href: `tel:${config.telephone.replace(/[^0-9+]/g, '')}` },
    { icone: '📍', label: 'Adresse', valeur: config.adresse, href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(config.adresse)}` },
    { icone: '🕐', label: 'Heures', valeur: config.heures, href: '' },
  ].filter(c => c.valeur.trim());

  const accent = config.heroAccent;
  const posAccent = accent ? config.heroTitre1.indexOf(accent) : -1;
  const carte = adresseCarte(config);

  const taille = (min: number, part: number, max: number) => Math.round(Math.max(min, Math.min(max, largeur * part)));
  const h2: React.CSSProperties = { fontSize: taille(24, 0.032, 40), fontWeight: 800, color: ct, textAlign: 'center', lineHeight: 1.25 };
  const dedans: React.CSSProperties = { maxWidth: 1280, margin: '0 auto' };
  const marge: React.CSSProperties = { padding: isMobile ? '48px 18px' : '72px 48px' };
  const bouton: React.CSSProperties = { background: cp, color: texteSur(cp), border: 'none', borderRadius: 10, padding: '14px 28px', fontWeight: 700, fontSize: 15, cursor: 'pointer', fontFamily: police };
  const grille = (min: number): React.CSSProperties => ({ display: 'grid', gridTemplateColumns: `repeat(auto-fill, minmax(min(100%, ${min}px), 1fr))`, gap: 16 });
  const themeAddon = { primary: cp, bg: '#ffffff', cardBg: '#ffffff', border: '#e2e8f0', text: ct, textDim: gris, fontTitre: police, fontTexte: police };

  const logo = config.logoUrl
    ? <img src={config.logoUrl} alt={config.nomClinique} style={{ height: 36, maxWidth: petit ? 130 : 220, objectFit: 'contain' }} />
    : (
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
        <div aria-hidden="true" style={{ width: 28, height: 28, borderRadius: 6, background: cp, display: 'flex', alignItems: 'center', justifyContent: 'center', color: texteSur(cp), fontWeight: 900, fontSize: 16, flexShrink: 0 }}>+</div>
        <span style={{ fontWeight: 800, fontSize: petit ? 14 : 17, color: ct, lineHeight: 1.2 }}>{config.nomClinique}</span>
      </div>
    );

  return (
    <div ref={racine} className="vps" style={{ position: 'relative', fontFamily: police, background: '#fff', color: ct, overflowX: 'clip', overflowWrap: 'break-word' }}>
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=DM+Sans:wght@300;400;500;600;700&family=Playfair+Display:wght@500;700;800&display=swap" />
      {/* :where() = priorité nulle, pour ne pas écraser le style des add-ons */}
      <style>{`
        :where(.vps) *, :where(.vps) { box-sizing: border-box; margin: 0; padding: 0; }
        :where(.vps) img { display: block; max-width: 100%; }
        .vps [id^="vps-"] { scroll-margin-top: 64px; }
        .vps-rev { opacity: 0; transform: translateY(24px); transition: opacity .7s ease, transform .7s ease; }
        .vps-rev.vps-d1 { transition-delay: .1s; } .vps-rev.vps-d2 { transition-delay: .2s; } .vps-rev.vps-d3 { transition-delay: .3s; }
        .vps-rev.vps-vu { opacity: 1; transform: none; }
        .vps-lien { transition: color .2s; } .vps-lien:hover { color: ${cp} !important; }
        .vps-carte { transition: box-shadow .25s ease; } .vps-carte:hover { box-shadow: 0 8px 30px ${voile(cp, '22')}; }
        .vps-photo img { transition: transform .4s; } .vps-photo:hover img { transform: scale(1.04); }
        @media (prefers-reduced-motion: reduce) { .vps-rev { opacity: 1; transform: none; transition: none; } }
      `}</style>

      {/* ── NAVBAR ── */}
      <nav style={{ position: 'sticky', top: 0, zIndex: 100, background: '#fff', borderBottom: '1px solid #e2e8f0', boxShadow: '0 1px 8px rgba(0,0,0,0.05)' }}>
        <div style={{ ...dedans, padding: isMobile ? '0 12px' : '0 28px', height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
          <div style={{ minWidth: 0 }}>{logo}</div>
          {!isMobile && (
            <div style={{ display: 'flex', gap: 24 }}>
              {liens.map(l => (
                <button key={l.id} type="button" className="vps-lien" onClick={() => aller(l.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 14, fontWeight: 500, color: gris, fontFamily: police, whiteSpace: 'nowrap' }}>{l.nom}</button>
              ))}
            </div>
          )}
          <div style={{ display: 'flex', gap: 4, alignItems: 'center', flexShrink: 0 }}>
            {!petit && <button type="button" onClick={rendezVous} style={{ ...bouton, padding: '10px 18px', fontSize: 14, borderRadius: 8 }}>{config.heroBouton}</button>}
            {isMobile && <button type="button" aria-label="Ouvrir le menu" aria-expanded={menuOuvert} onClick={() => setMenuOuvert(true)} style={{ background: 'none', border: 'none', fontSize: 24, cursor: 'pointer', color: ct, width: 44, height: 44 }}>☰</button>}
          </div>
        </div>
      </nav>

      {isMobile && menuOuvert && (
        <>
          <div onClick={() => setMenuOuvert(false)} style={{ position: isPreview ? 'absolute' : 'fixed', inset: 0, background: 'rgba(0,0,0,.35)', zIndex: 200 }} />
          <div role="dialog" aria-modal="true" aria-label="Menu" style={{ position: isPreview ? 'absolute' : 'fixed', top: 0, right: 0, bottom: isPreview ? undefined : 0, minHeight: isPreview ? 520 : undefined, width: 'min(280px, 85%)', background: '#fff', padding: '72px 24px 32px', display: 'flex', flexDirection: 'column', zIndex: 201, overflowY: 'auto' }}>
            <button type="button" aria-label="Fermer le menu" onClick={() => setMenuOuvert(false)} style={{ position: 'absolute', top: 12, right: 12, width: 44, height: 44, background: 'none', border: 'none', fontSize: 22, cursor: 'pointer', color: ct }}>✕</button>
            {liens.map(l => (
              <button key={l.id} type="button" onClick={() => aller(l.id)} style={{ background: 'none', border: 'none', borderBottom: '1px solid #f1f5f9', textAlign: 'left', padding: '14px 0', fontSize: 15, fontWeight: 500, color: ct, cursor: 'pointer', fontFamily: police }}>{l.nom}</button>
            ))}
            <button type="button" onClick={rendezVous} style={{ ...bouton, marginTop: 20 }}>{config.heroBouton}</button>
          </div>
        </>
      )}

      {/* ── HERO ── */}
      <header style={{ ...dedans, padding: isMobile ? '40px 18px 0' : '72px 48px 0' }}>
        <div style={{ display: 'flex', gap: 40, alignItems: isMobile ? 'stretch' : 'center', flexDirection: isMobile ? 'column' : 'row' }}>
          <div style={{ flex: isMobile ? undefined : '1 1 0', minWidth: 0 }}>
            {config.sloganClinique && <p style={{ fontSize: 14, fontWeight: 600, color: cp, marginBottom: 12 }}>{config.sloganClinique}</p>}
            <h1 style={{ fontSize: taille(32, 0.045, 58), fontWeight: 800, color: ct, lineHeight: 1.1, marginBottom: 20 }}>
              {posAccent >= 0
                ? <>{config.heroTitre1.slice(0, posAccent)}<span style={{ color: cp }}>{accent}</span>{config.heroTitre1.slice(posAccent + accent.length)}</>
                : config.heroTitre1}
              <br />
              <span style={{ fontSize: '0.9em', fontWeight: 700 }}>{config.heroTitre2}</span>
            </h1>
            <p style={{ fontSize: 16, color: gris, lineHeight: 1.7, marginBottom: 28, maxWidth: 440 }}>{config.heroDescription}</p>
            <button type="button" onClick={rendezVous} style={{ ...bouton, boxShadow: `0 4px 20px ${voile(cp, '44')}` }}>{config.heroBouton}</button>
          </div>
          <div style={{ flex: isMobile ? undefined : '1 1 0', position: 'relative', minWidth: 0 }}>
            <div style={{ borderRadius: '24px 24px 80px 24px', overflow: 'hidden', boxShadow: `0 24px 64px ${voile(cp, '2e')}`, position: 'relative', background: '#e2e8f0', aspectRatio: '16/10' }}>
              {config.heroPhoto && <img src={config.heroPhoto} alt="" onError={cacherSiCassee} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top' }} />}
              {config.badgeHero.trim() && (
                <div style={{ position: 'absolute', bottom: 16, left: 16, maxWidth: '75%', background: '#fff', color: '#1a2332', borderRadius: 12, padding: '10px 16px', boxShadow: '0 4px 20px rgba(0,0,0,0.15)', display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#22c55e', flexShrink: 0 }} />
                  <span style={{ fontSize: 13, fontWeight: 700 }}>{config.badgeHero}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* ── STATS ── */}
      <section style={{ ...dedans, ...marge }}>
        <p className="vps-rev" style={{ fontSize: 14, color: cp, fontWeight: 600, letterSpacing: '0.08em', marginBottom: 8, textAlign: 'center' }}>+ À propos de nous</p>
        <p className="vps-rev vps-d1" style={{ fontSize: taille(16, 0.02, 22), fontWeight: 500, textAlign: 'center', maxWidth: 780, margin: '0 auto 40px', lineHeight: 1.7 }}>{config.phraseImpact}</p>
        <div className="vps-rev vps-d2" style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          {config.stats.map((s, i) => (
            <div key={i} style={{ flex: '1 1 140px', background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: '24px 14px', textAlign: 'center', minWidth: 0 }}>
              <div style={{ fontSize: taille(28, 0.033, 42), fontWeight: 900, color: cp, lineHeight: 1.1, marginBottom: 8 }}>{s.valeur}</div>
              <div style={{ fontSize: 13, color: gris }}>{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── SERVICES ── */}
      {config.services.length > 0 && (
        <section id="vps-services" style={{ background: cf, ...marge }}>
          <div style={dedans}>
            <h2 className="vps-rev" style={{ ...h2, marginBottom: 40 }}><span style={{ color: cp }}>{config.servicesTitre1}</span><br />{config.servicesTitre2}</h2>
            <div style={grille(300)}>
              {config.services.map((s, i) => (
                <div key={i} className={`vps-rev vps-d${i % 4} vps-carte`} style={{ background: '#ffffffb3', color: '#1a2332', border: '1px solid #e2e8f0', borderRadius: 14, padding: '28px 22px' }}>
                  <div style={{ fontSize: 28, marginBottom: 14 }}>{s.icone}</div>
                  <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 10 }}>{s.titre}</h3>
                  <p style={{ fontSize: 14, color: gris, lineHeight: 1.7 }}>{s.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── AVANTAGES ── */}
      {config.avantages.length > 0 && (
        <section style={{ ...dedans, ...marge }}>
          <h2 className="vps-rev" style={h2}>{config.avantagesTitre1} <Titre2Tons valeur={config.avantagesTitre2} mots={2} couleur={cp} /></h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20, marginTop: 40 }}>
            {config.avantages.map((a, i) => (
              <div key={i} className="vps-rev" style={{ display: 'flex', flexDirection: isMobile ? 'column' : i % 2 ? 'row-reverse' : 'row', borderRadius: 16, overflow: 'hidden', boxShadow: '0 4px 24px rgba(0,0,0,0.07)' }}>
                <div style={{ flex: isMobile ? undefined : '1 1 0', minWidth: 0, background: cp, color: texteSur(cp), padding: isMobile ? '32px 22px' : '40px 36px' }}>
                  <div style={{ width: 52, height: 52, borderRadius: 12, border: `2px solid ${voile(texteSur(cp) === '#fff' ? '#ffffff' : '#111111', '4d')}`, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 20, fontSize: 26 }}>{a.icone}</div>
                  <h3 style={{ fontSize: taille(22, 0.028, 32), fontWeight: 800, marginBottom: 14, lineHeight: 1.2 }}>{a.titre}</h3>
                  <p style={{ fontSize: 14, opacity: 0.85, lineHeight: 1.8, marginBottom: 24 }}>{a.description}</p>
                  {a.bouton && <button type="button" onClick={rendezVous} style={{ background: 'transparent', color: 'inherit', border: '1.5px solid currentColor', borderRadius: 8, padding: '11px 20px', fontWeight: 600, fontSize: 14, cursor: 'pointer', fontFamily: police }}>{a.bouton}</button>}
                </div>
                {a.photo && (
                  <div style={{ flex: isMobile ? undefined : '1 1 0', position: 'relative', height: isMobile ? 240 : undefined, minHeight: isMobile ? undefined : 320, background: '#e2e8f0' }}>
                    <img src={a.photo} alt="" loading="lazy" onError={cacherSiCassee} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ── ÉQUIPE ── */}
      {config.equipe.length > 0 && (
        <section id="vps-equipe" style={{ background: cf, ...marge }}>
          <div style={dedans}>
            <p className="vps-rev" style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase', color: gris, textAlign: 'center', marginBottom: 12 }}>NOTRE ÉQUIPE</p>
            <h2 className="vps-rev vps-d1" style={{ ...h2, marginBottom: 40 }}><Titre2Tons valeur={config.equipeTitre1} mots={2} couleur={cp} /><br />{config.equipeTitre2}</h2>
            <div style={{ display: 'grid', gridTemplateColumns: `repeat(${largeur >= 1000 ? 4 : largeur >= 640 ? 3 : 2}, minmax(0, 1fr))`, gap: petit ? 10 : 20 }}>
              {config.equipe.map((m, i) => (
                <div key={i} className={`vps-rev vps-d${i % 4} vps-carte`} style={{ background: '#fff', color: '#1a2332', borderRadius: 14, overflow: 'hidden', border: '1px solid #e2e8f0' }}>
                  <div className="vps-photo" style={{ aspectRatio: '3/4', overflow: 'hidden', background: '#e2e8f0' }}>
                    {m.photo && <img src={m.photo} alt={m.nom} loading="lazy" onError={cacherSiCassee} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top' }} />}
                  </div>
                  <div style={{ padding: petit ? 10 : 16 }}>
                    <p style={{ fontSize: 13, color: cp, fontWeight: 600, marginBottom: 4 }}>{m.specialite}</p>
                    <h3 style={{ fontSize: petit ? 14 : 16, fontWeight: 700 }}>{m.nom}</h3>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── TÉMOIGNAGES (masqués s'il n'y en a aucun) ── */}
      {temoignages.length > 0 && (
        <section style={{ ...dedans, ...marge }}>
          <h2 className="vps-rev" style={{ ...h2, marginBottom: 40 }}><Titre2Tons valeur={config.temoignagesTitre} mots={2} fin couleur={cp} /></h2>
          <div style={{ display: 'grid', gridTemplateColumns: isMobile || temoignages.length < 2 ? 'minmax(0, 1fr)' : 'repeat(2, minmax(0, 1fr))', gap: 16 }}>
            {temoignages.map((t, i) => (
              <div key={i} className={`vps-rev vps-d${i % 4} vps-carte`} style={{ background: cf, color: '#1a2332', border: '1px solid #e2e8f0', borderRadius: 14, padding: '24px 22px', display: 'flex', flexDirection: 'column', gap: 18 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  {t.photo && <img src={t.photo} alt="" loading="lazy" onError={cacherSiCassee} style={{ width: 48, height: 48, borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }} />}
                  <div style={{ minWidth: 0 }}>
                    <p style={{ fontSize: 12, color: cp, fontWeight: 600 }}>{t.role}</p>
                    <p style={{ fontSize: 14, fontWeight: 700 }}>{t.nom}</p>
                    {temoignageEstExemple(t) && <span style={{ display: 'inline-block', fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', border: '1px solid currentColor', borderRadius: 4, padding: '2px 7px', opacity: 0.65, marginTop: 4 }}>Exemple</span>}
                  </div>
                </div>
                <p style={{ fontSize: 14, color: '#475569', lineHeight: 1.75 }}>{t.texte}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ── FAQ ── */}
      {config.faq.length > 0 && (
        <section id="vps-faq" style={{ background: cf, ...marge }}>
          <div style={{ maxWidth: 860, margin: '0 auto' }}>
            <h2 className="vps-rev" style={h2}><Titre2Tons valeur={config.faqTitre} mots={1} fin couleur={cp} /></h2>
            <div className="vps-rev vps-d1" style={{ background: '#fff', color: '#1a2332', borderRadius: 16, border: '1px solid #e2e8f0', overflow: 'hidden', marginTop: 40 }}>
              {config.faq.map((item, i) => (
                <div key={i} style={{ borderBottom: i < config.faq.length - 1 ? '1px solid #f1f5f9' : 'none' }}>
                  <button type="button" aria-expanded={faqOuverte === i} onClick={() => setFaqOuverte(faqOuverte === i ? null : i)}
                    style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '18px 20px', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', gap: 14, fontFamily: police }}>
                    <span style={{ fontSize: 15, fontWeight: 600, color: faqOuverte === i ? cp : '#1a2332', lineHeight: 1.4, minWidth: 0 }}>{item.question}</span>
                    <span style={{ fontSize: 20, color: cp, transition: 'transform .3s', transform: faqOuverte === i ? 'rotate(180deg)' : 'none', flexShrink: 0 }}>⌄</span>
                  </button>
                  {faqOuverte === i && <p style={{ padding: '0 20px 20px', fontSize: 14, color: gris, lineHeight: 1.8, whiteSpace: 'pre-line' }}>{item.reponse}</p>}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── RÉSERVATION ET ABONNEMENT (add-ons) ── */}
      <AddonsReservationVitrine siteId={siteId} reservationActive={reservationActive} abonnementActif={abonnementActif}
        idReservation="vps-reserver" idAbonnement="vps-abonnements" theme={themeAddon} />

      {/* ── CONTACT (add-on) ── */}
      <section id="vps-contact" style={{ background: `linear-gradient(135deg, ${cs} 0%, ${cp} 100%)`, color: texteSur(cs), padding: isMobile ? '48px 14px' : '80px 48px' }}>
        <div style={dedans}>
          <div style={{ textAlign: 'center', marginBottom: 40 }}>
            <h2 className="vps-rev" style={{ ...h2, color: 'inherit', marginBottom: 12 }}>{config.contactTitre}</h2>
            <p className="vps-rev vps-d1" style={{ fontSize: 15, opacity: 0.85 }}>{config.contactDescription}</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: isMobile || coordonnees.length === 0 ? 'minmax(0, 1fr)' : 'repeat(2, minmax(0, 1fr))', gap: 24, alignItems: 'start' }}>
            <div style={{ background: '#fff', borderRadius: 16, overflow: 'hidden' }}>
              <p role="note" style={{ background: '#fef3c7', color: '#78350f', fontSize: 13, lineHeight: 1.5, padding: '12px 18px' }}>
                🔒 N’inscrivez pas de renseignements médicaux confidentiels dans ce formulaire.
              </p>
              <AddonContactVitrine
                isMobile={isMobile}
                theme={{ primary: '#0d4f7a', bg: '#ffffff', text: '#1a2332', textDim: gris, border: '#e2e8f0', fontTitre: police, fontTexte: police }}
                data={{
                  titre: 'Votre message',
                  champs: [
                    { id: 'nom', type: 'text', label: 'Nom complet', requis: true, largeurPleine: true },
                    { id: 'email', type: 'email', label: 'Courriel', requis: true },
                    { id: 'telephone', type: 'tel', label: 'Téléphone' },
                    { id: 'message', type: 'textarea', label: 'Message', requis: true, largeurPleine: true },
                    { id: 'consentement', type: 'checkbox', label: 'J’accepte qu’on utilise mes informations pour me répondre.', requis: true, largeurPleine: true },
                  ],
                  boutonTexte: 'Nous contacter →',
                  messageSuccesTitre: 'Message envoyé',
                  messageSuccesTexte: 'Notre équipe vous répondra dans les plus brefs délais.',
                  endpoint: '/api/vitrines-contact',
                  vendeurId: vendeurId || 0,
                  templateId: 'vitrine-pro-sante',
                }}
              />
            </div>
            {coordonnees.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14, minWidth: 0 }}>
                {coordonnees.map(c => (
                  <div key={c.label} style={{ background: '#fff', color: '#1a2332', borderRadius: 12, padding: '16px 18px', display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                    <span aria-hidden="true" style={{ fontSize: 22, flexShrink: 0 }}>{c.icone}</span>
                    <div style={{ minWidth: 0, overflowWrap: 'anywhere' }}>
                      <p style={{ fontSize: 11, fontWeight: 700, color: gris, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 4 }}>{c.label}</p>
                      {c.href
                        ? <a href={c.href} target={c.href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer" style={{ fontSize: 14, color: 'inherit', fontWeight: 500, textDecoration: 'none' }}>{c.valeur}</a>
                        : <p style={{ fontSize: 14, fontWeight: 500, lineHeight: 1.5, whiteSpace: 'pre-line' }}>{c.valeur}</p>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ── CARTE + PHOTO ── */}
      {(carte || config.photoClinik) && (
        <section style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row' }}>
          {carte && <iframe src={carte} title="Carte de la clinique" loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen style={{ flex: isMobile ? undefined : '1 1 0', width: isMobile ? '100%' : undefined, minWidth: 0, height: isMobile ? 300 : 380, border: 0, display: 'block' }} />}
          {config.photoClinik && (
            <div style={{ flex: isMobile ? undefined : '1 1 0', position: 'relative', height: isMobile ? 260 : 380, background: '#e2e8f0' }}>
              <img src={config.photoClinik} alt="" loading="lazy" onError={cacherSiCassee} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
          )}
        </section>
      )}

      {pubActive && !!vendeurId && (
        <AddonPubSponsor theme={themeAddon}
          data={{ siteId: vendeurId, gestionnaireId: vendeurId, pubActive, categorieSite: 'general', titreLabel: 'Nos partenaires' }} />
      )}

      {/* ── FOOTER ── */}
      <footer style={{ background: '#fff', color: '#1a2332', borderTop: '1px solid #e2e8f0', padding: isMobile ? '32px 18px' : '40px 48px' }}>
        <div style={dedans}>
          <div style={{ display: 'flex', justifyContent: 'space-between', flexDirection: isMobile ? 'column' : 'row', gap: 24, marginBottom: 28 }}>
            <div style={{ maxWidth: 300 }}>
              {logo}
              <p style={{ fontSize: 13, color: gris, lineHeight: 1.6, marginTop: 10 }}>{config.slogan}</p>
            </div>
            <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', alignContent: 'flex-start' }}>
              {liens.map(l => (
                <button key={l.id} type="button" onClick={() => aller(l.id)} style={{ background: 'none', border: 'none', fontSize: 14, color: cp, cursor: 'pointer', fontWeight: 500, fontFamily: police, padding: '4px 0' }}>{l.nom}</button>
              ))}
            </div>
            {reseaux.length > 0 && (
              <div>
                <p style={{ fontSize: 12, color: gris, fontWeight: 600, marginBottom: 12 }}>Suivez-nous</p>
                <div style={{ display: 'flex', gap: 10 }}>
                  {reseaux.map(s => (
                    <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.nom}
                      style={{ width: 44, height: 44, borderRadius: 8, background: cp, display: 'flex', alignItems: 'center', justifyContent: 'center', color: texteSur(cp), fontSize: 12, fontWeight: 800, textDecoration: 'none' }}>{s.label}</a>
                  ))}
                </div>
              </div>
            )}
          </div>

          {!!vendeurId && (
            <BoutiqueInfolettre gestionnaireId={vendeurId} couleur={cp}
              theme={{ titre: '#1a2332', doux: gris, bord: '#e2e8f0', champFond: '#ffffff', champBord: '#cbd5e1', champTexte: '#1a2332', boutonTexte: texteSur(cp) }} />
          )}

          <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: 20, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
            <p style={{ fontSize: 12, color: gris }}>{config.copyright}</p>
            {!cacherBadge && <p style={{ fontSize: 11, color: gris }}>Propulsé par <strong>e-Vend Studio</strong></p>}
          </div>
        </div>
      </footer>
    </div>
  );
}