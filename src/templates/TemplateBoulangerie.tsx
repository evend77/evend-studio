// src/templates/TemplateBoulangerie.tsx
// e-Vend Studio — Template Boulangerie & Pâtisserie (vitrine-boulangerie)
// Style : fond crème #faf7f2 / brun chaud #8b4513 + or #d4a017 — Typo : Playfair Display + Lato + Dancing Script
// Effets : croissant SVG 3D qui tourne, particules de farine, vapeur, barre chaleur du four, cartes produits qui se retournent,
// badge « prochaine sortie du four » (heure du Québec), sections ON/OFF + réordonnables.
// Contenu enregistré dans config.boulangerie du site (les anciens réglages « à plat » sont encore lus).
// Add-ons : Réservation, Abonnement, Commande spéciale → messagerie, Infolettre, Pub sponsor, « Cacher Propulsé par ».

import React, { useState, useEffect } from 'react';
import AddonContactVitrine from '../addons/contact/AddonContactVitrine';
import AddonPubSponsor from '../addons/pub-sponsor/AddonPubSponsor';
import AddonsReservationVitrine, { PropsReservationVitrine } from '../addons/vitrine/AddonsReservationVitrine';
import BoutiqueInfolettre from '../components/BoutiqueInfolettre';
import { completer, lienWeb, texteSur, useCacherBadge, useLargeur, voile } from './communVitrine';

export interface SectionConfig { id: string; actif: boolean; ordre: number; label: string; }

export interface ProduitBoulangerie {
  nom: string;
  description: string;
  prix: string;
  photo: string;
  categorie: string;
  badge?: string;
  nouveaute?: boolean;
  allergenes?: string[];
}

export interface AvisBoulangerie {
  texte: string;
  auteur: string;
  note: number;
  photo: string;
  produitFavori: string;
}

export interface ConfigBoulangerie {
  nomBoulangerie: string;
  tagline: string;
  sousTagline: string;
  description: string;
  descriptionAPropos: string;
  histoire: string;
  citation: string;
  fondee: string;

  couleurPrimaire: string;    // brun chaud
  couleurAccent: string;      // or doré
  couleurFond: string;        // crème
  couleurFondSombre: string;  // brun sombre
  couleurTexte: string;

  photoHero: string;
  photoFour: string;
  photoEquipe: string;
  photoBanner: string;

  horaires: { jour: string; heures: string; ouvert: boolean; sortiesFour?: string[] }[];
  stats: { valeur: string; label: string; icone: string }[];
  categoriesProduits: string[];
  produits: ProduitBoulangerie[];
  avis: AvisBoulangerie[];
  specialites: { nom: string; description: string; icone: string }[];
  evenements: { titre: string; date: string; description: string }[];

  adresse: string;
  ville: string;
  telephone: string;
  email: string;
  reseaux: { instagram?: string; facebook?: string };
  sections: SectionConfig[];
  // Textes des sections
  etiquette: string;
  boutonNavTexte: string;
  badgeFourTexte: string;
  temperatureFour: string;
  boutonProduitsTexte: string;
  boutonCommanderTexte: string;
  fraisTexte: string;
  vitrineSurtitre: string;
  creationsTitre: string;
  creationsAccent: string;
  boutonSurMesureTexte: string;
  histoireSurtitre: string;
  histoireTitre: string;
  histoireAccent: string;
  fondeeTexte: string;
  boutonVisiterTexte: string;
  specialitesSurtitre: string;
  specialitesTitre: string;
  specialitesAccent: string;
  commandeSurtitre: string;
  commandeTitre: string;
  commandeAccent: string;
  commandeTexte: string;
  commandeDelai: string;
  occasionExemple: string;
  souhaitsExemple: string;
  commandeBouton: string;
  commandeNote: string;
  succesTitre: string;
  succesTexte: string;
  evenementsSurtitre: string;
  evenementsTitre: string;
  evenementsAccent: string;
  avisSurtitre: string;
  avisTitre: string;
  avisAccent: string;
  contactSurtitre: string;
  contactTitre: string;
  contactAccent: string;
  horairesTitre: string;
  piedTexte: string;
  vendeurId?: number;
}

export const CONFIG_BOULANGERIE_DEFAUT: ConfigBoulangerie = {
  nomBoulangerie: "La Mie Dorée",
  tagline: "Artisanat.",
  sousTagline: "Tradition. Passion.",
  description: "Boulangerie artisanale depuis 1987. Pains au levain, viennoiseries maison et pâtisseries créatives préparés chaque matin avec les meilleurs ingrédients locaux.",
  descriptionAPropos: "Depuis trois générations, La Mie Dorée perpétue l'art de la boulangerie artisanale. Notre four à bois, hérité de notre grand-père, chauffe dès 4h du matin pour vous offrir le pain le plus frais de Montréal.",
  histoire: "Fondée en 1987 par Marcel Beaumont, La Mie Dorée est devenue une institution du Plateau-Mont-Royal. Aujourd'hui, ses petits-enfants Marie et Thomas perpétuent la tradition avec des recettes centenaires et une touche de modernité créative.",
  citation: "Le bon pain, c'est l'art de la patience.",
  fondee: "1987",

  couleurPrimaire: "#8b4513",
  couleurAccent: "#d4a017",
  couleurFond: "#faf7f2",
  couleurFondSombre: "#2c1a0e",
  couleurTexte: "#2c1a0e",

  photoHero: "https://images.pexels.com/photos/1775043/pexels-photo-1775043.jpeg?auto=compress&cs=tinysrgb&w=1600",
  photoFour: "https://images.pexels.com/photos/205961/pexels-photo-205961.jpeg?auto=compress&cs=tinysrgb&w=900",
  photoEquipe: "https://images.pexels.com/photos/3738730/pexels-photo-3738730.jpeg?auto=compress&cs=tinysrgb&w=900",
  photoBanner: "https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg?auto=compress&cs=tinysrgb&w=1600",

  horaires: [
    { jour: "Lundi",    heures: "Fermé",       ouvert: false },
    { jour: "Mardi",    heures: "6h30 – 19h",  ouvert: true,  sortiesFour: ["7h00", "11h00", "15h00"] },
    { jour: "Mercredi", heures: "6h30 – 19h",  ouvert: true,  sortiesFour: ["7h00", "11h00", "15h00"] },
    { jour: "Jeudi",    heures: "6h30 – 19h",  ouvert: true,  sortiesFour: ["7h00", "11h00", "15h00"] },
    { jour: "Vendredi", heures: "6h30 – 20h",  ouvert: true,  sortiesFour: ["7h00", "10h00", "14h00", "17h00"] },
    { jour: "Samedi",   heures: "7h00 – 18h",  ouvert: true,  sortiesFour: ["7h30", "10h30", "13h30"] },
    { jour: "Dimanche", heures: "7h00 – 13h",  ouvert: true,  sortiesFour: ["7h30", "10h00"] },
  ],

  stats: [
    { valeur: "39", label: "Ans d'artisanat",   icone: "🏆" },
    { valeur: "40+", label: "Pains différents",  icone: "🍞" },
    { valeur: "4h", label: "Heure de lever",     icone: "⏰" },
    { valeur: "100%", label: "Fait maison",      icone: "❤️" },
  ],

  categoriesProduits: ["Pains", "Viennoiseries", "Pâtisseries", "Gâteaux", "Tartes", "Spéciaux"],

  produits: [
    { nom: "Pain au Levain Tradition", description: "Notre signature — levain naturel maison de 30 ans, farine bio T65, croûte croustillante et mie alvéolée. Cuit au four à bois.", prix: "7.50$", photo: "https://images.pexels.com/photos/1775043/pexels-photo-1775043.jpeg?auto=compress&cs=tinysrgb&w=600", categorie: "Pains", badge: "SIGNATURE", nouveaute: false, allergenes: ["Gluten"] },
    { nom: "Baguette Parisienne", description: "Façonnée à la main, cuite deux fois pour une croûte parfaite. La vraie baguette comme à Paris.", prix: "2.75$", photo: "https://images.pexels.com/photos/205961/pexels-photo-205961.jpeg?auto=compress&cs=tinysrgb&w=600", categorie: "Pains", nouveaute: false, allergenes: ["Gluten"] },
    { nom: "Croissant au Beurre", description: "Pur beurre AOP, feuilletage 27 couches, doré à l'oeuf. La viennoiserie parfaite pour commencer la journée.", prix: "3.50$", photo: "https://images.pexels.com/photos/3738730/pexels-photo-3738730.jpeg?auto=compress&cs=tinysrgb&w=600", categorie: "Viennoiseries", badge: "BEST-SELLER", nouveaute: false, allergenes: ["Gluten", "Lactose", "Oeufs"] },
    { nom: "Pain au Chocolat", description: "Deux barres de chocolat Valrhona 70% dans notre feuilletage maison. Fondant au coeur, croustillant dehors.", prix: "3.75$", photo: "https://images.pexels.com/photos/1775043/pexels-photo-1775043.jpeg?auto=compress&cs=tinysrgb&w=600", categorie: "Viennoiseries", nouveaute: false, allergenes: ["Gluten", "Lactose", "Cacao"] },
    { nom: "Tarte Citron Meringuée", description: "Crème citron maison ultra-citronnée, pâte sablée croustillante, meringue italienne flambée au chalumeau.", prix: "6.00$", photo: "https://images.pexels.com/photos/205961/pexels-photo-205961.jpeg?auto=compress&cs=tinysrgb&w=600", categorie: "Tartes", nouveaute: false, allergenes: ["Gluten", "Oeufs", "Lactose"] },
    { nom: "Éclair Café & Caramel", description: "Pâte à choux maison, crème pâtissière café, glaçage caramel beurre salé. Une création de Marie.", prix: "5.50$", photo: "https://images.pexels.com/photos/3738730/pexels-photo-3738730.jpeg?auto=compress&cs=tinysrgb&w=600", categorie: "Pâtisseries", badge: "NOUVEAU", nouveaute: true, allergenes: ["Gluten", "Oeufs", "Lactose"] },
    { nom: "Gâteau Fraisier des Champs", description: "Génoise moelleuse, crème mousseline vanille Bourbon, fraises du Québec en saison. Commande 48h à l'avance.", prix: "48$ (8 pers.)", photo: "https://images.pexels.com/photos/1775043/pexels-photo-1775043.jpeg?auto=compress&cs=tinysrgb&w=600", categorie: "Gâteaux", nouveaute: false, allergenes: ["Gluten", "Oeufs", "Lactose"] },
    { nom: "Kouign-Amann", description: "Spécialité bretonne — pâte levée, couche de sucre caramélisé, beurre fondu. Croustillant, fondant, irrésistible.", prix: "4.25$", photo: "https://images.pexels.com/photos/205961/pexels-photo-205961.jpeg?auto=compress&cs=tinysrgb&w=600", categorie: "Spéciaux", badge: "RARE", nouveaute: false, allergenes: ["Gluten", "Lactose"] },
  ],

  avis: [
    { texte: "Le meilleur pain au levain de Montréal, sans aucun doute. Je fais 20 minutes de route exprès chaque samedi matin. La croûte chante quand on la coupe — c'est magique!", auteur: "Isabelle Tremblay", note: 5, photo: "https://images.pexels.com/photos/3763188/pexels-photo-3763188.jpeg?auto=compress&cs=tinysrgb&w=200", produitFavori: "Pain au Levain Tradition" },
    { texte: "Les croissants sont à pleurer tellement ils sont bons. Pur beurre, feuilletage parfait. Ma famille ne peut plus manger d'autre croissant ailleurs depuis qu'on a découvert La Mie Dorée.", auteur: "François Côté", note: 5, photo: "https://images.pexels.com/photos/5668858/pexels-photo-5668858.jpeg?auto=compress&cs=tinysrgb&w=200", produitFavori: "Croissant au Beurre" },
    { texte: "J'ai commandé un gâteau d'anniversaire pour ma fille — ils ont créé quelque chose d'extraordinaire. Magnifique, délicieux, et un service aux petits oignons. Merci Marie!", auteur: "Sophie Lavoie", note: 5, photo: "https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=200", produitFavori: "Gâteau sur commande" },
  ],

  specialites: [
    { nom: "Four à Bois", description: "Notre four centenaire en briques réfractaires — le secret d'une croûte incomparable", icone: "🔥" },
    { nom: "Levain Naturel", description: "Notre levain est vivant depuis 1987 — il donne au pain son caractère unique", icone: "🌾" },
    { nom: "Ingrédients Locaux", description: "Farine biologique du Québec, beurre AOP, fruits de producteurs régionaux", icone: "🌿" },
    { nom: "Commandes Spéciales", description: "Gâteaux de mariage, anniversaires, événements — créations personnalisées sur mesure", icone: "🎂" },
  ],

  evenements: [
    { titre: "Atelier Pain au Levain", date: "28 juin 2027 — 10h à 13h", description: "Apprenez à faire votre propre pain au levain avec nos boulangers. Places limitées à 8 personnes. Repartez avec votre pain et votre starter de levain!" },
    { titre: "Viennoiserie du Dimanche", date: "Tous les dimanches — dès 7h30", description: "Chaque dimanche, sortie spéciale de viennoiseries chaudes à 7h30. Arrivez tôt — ça part vite!" },
    { titre: "Gâteau de l'Été", date: "Juillet & Août 2027", description: "Notre création saisonnière aux fruits d'été du Québec. Disponible en portions individuelles et formats familiaux." },
  ],

  adresse: "4521 rue Saint-Denis",
  ville: "Montréal, QC H2J 2L2",
  telephone: "(514) 555-0193",
  email: "bonjour@lamiedoree.ca",
  reseaux: { instagram: "#", facebook: "#" },

  sections: [
    { id: "hero",        actif: true, ordre: 1,  label: "Hero + Croissant 3D" },
    { id: "stats",       actif: true, ordre: 2,  label: "Chiffres clés" },
    { id: "produits",    actif: true, ordre: 3,  label: "Nos produits" },
    { id: "apropos",     actif: true, ordre: 4,  label: "Notre histoire" },
    { id: "specialites", actif: true, ordre: 5,  label: "Nos spécialités" },
    { id: "commande",    actif: true, ordre: 6,  label: "Commande spéciale" },
    { id: "evenements",  actif: true, ordre: 7,  label: "Ateliers & Événements" },
    { id: "avis",        actif: true, ordre: 8,  label: "Avis clients" },
    { id: "contact",     actif: true, ordre: 9,  label: "Contact & Horaires" },
  ],

  // Textes des sections
  etiquette: 'Boulangerie Artisanale',
  boutonNavTexte: '🎂 Commande Spéciale',
  badgeFourTexte: 'Prochaine sortie du four à',
  temperatureFour: '250°C',
  boutonProduitsTexte: 'Voir nos produits',
  boutonCommanderTexte: '🎂 Commander',
  fraisTexte: 'Fraîchement sorti du four',
  vitrineSurtitre: 'Notre vitrine',
  creationsTitre: 'Nos',
  creationsAccent: 'créations',
  boutonSurMesureTexte: '🎂 Commander sur mesure →',
  histoireSurtitre: 'Notre histoire',
  histoireTitre: 'Trois générations de',
  histoireAccent: 'passion',
  fondeeTexte: 'Fondée',
  boutonVisiterTexte: 'Visiter la boulangerie 🥐',
  specialitesSurtitre: 'Ce qui nous distingue',
  specialitesTitre: 'Nos',
  specialitesAccent: 'spécialités',
  commandeSurtitre: 'Sur mesure',
  commandeTitre: 'Commande',
  commandeAccent: 'Spéciale',
  commandeTexte: 'Gâteau de mariage, anniversaire, baptême — nos artisans créent votre pièce unique.',
  commandeDelai: 'Délai minimum 48h.',
  occasionExemple: 'Anniversaire, Mariage, Baptême...',
  souhaitsExemple: 'Décrivez votre gâteau de rêve — couleurs, saveurs, thème, décoration...',
  commandeBouton: '🎂 Envoyer ma demande',
  commandeNote: 'Devis gratuit · Réponse sous 24h',
  succesTitre: 'Commande reçue!',
  succesTexte: 'Nous vous contacterons dans les 24 heures.',
  evenementsSurtitre: 'Ateliers & Agenda',
  evenementsTitre: 'Événements à',
  evenementsAccent: 'venir',
  avisSurtitre: 'Témoignages',
  avisTitre: 'Ils nous',
  avisAccent: 'font confiance',
  contactSurtitre: 'Nous trouver',
  contactTitre: 'Venez nous',
  contactAccent: 'visiter',
  horairesTitre: 'Horaires',
  piedTexte: '🥐 Pétri avec amour depuis',
};

// ─── LECTURE DES RÉGLAGES ─────────────────────────────────────────────────────

const chaine = (v: any, def = '') => (typeof v === 'string' ? v : def);
const objets = (l: any[]) => l.filter(x => x && typeof x === 'object');
const chaines = (l: any): string[] => (Array.isArray(l) ? l.filter(x => typeof x === 'string') : []);

export function completerBoulangerie(c: any): ConfigBoulangerie {
  const r = completer(CONFIG_BOULANGERIE_DEFAUT, c);
  const connues = CONFIG_BOULANGERIE_DEFAUT.sections;
  const gardees = objets(r.sections).filter(s => connues.some(k => k.id === s.id));
  const sections = [
    ...gardees.map((s: any) => ({ id: s.id, actif: s.actif !== false, ordre: Number(s.ordre) || 0, label: connues.find(k => k.id === s.id)!.label })),
    ...connues.filter(k => !gardees.some((s: any) => s.id === k.id)),
  ];
  const jours = objets(r.horaires);
  return {
    ...r,
    sections,
    // toujours les 7 jours, dans l'ordre
    horaires: CONFIG_BOULANGERIE_DEFAUT.horaires.map(d => {
      const h: any = jours.find((x: any) => x.jour === d.jour);
      return h ? { jour: d.jour, heures: chaine(h.heures), ouvert: h.ouvert === true, sortiesFour: chaines(h.sortiesFour) } : d;
    }),
    stats: objets(r.stats).map(s => ({ valeur: chaine(s.valeur), label: chaine(s.label), icone: chaine(s.icone) })),
    categoriesProduits: chaines(r.categoriesProduits),
    produits: objets(r.produits).map(p => ({
      nom: chaine(p.nom), description: chaine(p.description), prix: chaine(p.prix), photo: chaine(p.photo), categorie: chaine(p.categorie),
      badge: chaine(p.badge), nouveaute: p.nouveaute === true, allergenes: chaines(p.allergenes),
    })),
    avis: objets(r.avis).map(a => ({ texte: chaine(a.texte), auteur: chaine(a.auteur), note: Math.max(1, Math.min(5, Math.round(Number(a.note) || 5))), photo: chaine(a.photo), produitFavori: chaine(a.produitFavori) })),
    specialites: objets(r.specialites).map(s => ({ nom: chaine(s.nom), description: chaine(s.description), icone: chaine(s.icone) })),
    evenements: objets(r.evenements).map(e => ({ titre: chaine(e.titre), date: chaine(e.date), description: chaine(e.description) })),
  };
}

// config.boulangerie, sinon les anciens réglages enregistrés directement à la racine
export function lireConfigBoulangerie(config: any) {
  if (config?.boulangerie) return config.boulangerie;
  return typeof config?.nomBoulangerie === 'string' ? config : undefined;
}

// ─── HEURE DU QUÉBEC ──────────────────────────────────────────────────────────

const JOURS = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];

function maintenantQuebec(date: Date) {
  try {
    const p = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Toronto', weekday: 'short', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(date);
    const v = (t: string) => p.find(x => x.type === t)?.value || '';
    const jour = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(v('weekday'));
    if (jour >= 0) return { jour, minutes: (Number(v('hour')) % 24) * 60 + Number(v('minute')), iso: `${v('year')}-${v('month')}-${v('day')}` };
  } catch { /* navigateur sans fuseaux : heure locale */ }
  const deux = (n: number) => String(n).padStart(2, '0');
  return { jour: date.getDay(), minutes: date.getHours() * 60 + date.getMinutes(), iso: `${date.getFullYear()}-${deux(date.getMonth() + 1)}-${deux(date.getDate())}` };
}

// « 7h00 », « 7h », « 15:30 »
const enMinutes = (t: string) => {
  const m = t.match(/(\d{1,2})\s*[h:]\s*(\d{2})?/i);
  return m ? Number(m[1]) * 60 + Number(m[2] || 0) : null;
};

export function prochaineSortie(horaires: ConfigBoulangerie['horaires'], date = new Date()): string | null {
  const { jour, minutes } = maintenantQuebec(date);
  const h = horaires.find(x => x.jour === JOURS[jour]);
  if (!h || !h.ouvert) return null;
  const aVenir = (h.sortiesFour || [])
    .map(texte => ({ texte, m: enMinutes(texte) }))
    .filter(x => x.m !== null && x.m > minutes)
    .sort((a, b) => a.m! - b.m!);
  return aVenir.length ? aVenir[0].texte : null;
}

// ─── HELPERS ──────────────────────────────────────────────────────────────────

const PLAYFAIR = "'Playfair Display', Georgia, serif";
const LATO = "'Lato', system-ui, sans-serif";
const DANCING = "'Dancing Script', cursive";
const encre = (fond: string) => (texteSur(fond) === '#fff' ? '#ffffff' : '#111111');
const fondImage = (url: string) => (url ? `url("${url.replace(/["\\\n\r]/g, encodeURIComponent)}")` : undefined);
const cacherSiCassee = (e: React.SyntheticEvent<HTMLImageElement>) => { e.currentTarget.style.visibility = 'hidden'; };
const abrege = (t: string, n: number) => (t.length > n ? `${t.slice(0, n)}...` : t);

function useScrollReveal(racine: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const el = racine.current;
    if (!el) return;
    const caches = Array.from(el.querySelectorAll('.vbl-rev:not(.vbl-vu)'));
    if (typeof IntersectionObserver === 'undefined') { caches.forEach(x => x.classList.add('vbl-vu')); return; }
    const obs = new IntersectionObserver(
      entrees => entrees.forEach(e => { if (e.isIntersecting) { e.target.classList.add('vbl-vu'); obs.unobserve(e.target); } }),
      { threshold: 0.05 }
    );
    caches.forEach(x => obs.observe(x));
    return () => obs.disconnect();
  });
}

// ─── CROISSANT SVG 3D ─────────────────────────────────────────────────────────

function CroissantSVG({ cp, ca }: { cp: string; ca: string }) {
  return (
    <div style={{ perspective: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', height: 260, width: '100%' }}>
      <div style={{ width: 'min(300px, 100%)', animation: 'vbl-croissant 12s linear infinite', transformStyle: 'preserve-3d', filter: `drop-shadow(0 12px 30px ${voile(cp, '60')})` }}>
        <svg viewBox="0 0 300 200" aria-hidden="true" style={{ width: '100%', height: 'auto', display: 'block' }}>
          {/* Corps du croissant */}
          <path d="M150,30 Q220,10 260,80 Q290,140 230,170 Q180,190 150,160 Q120,190 70,170 Q10,140 40,80 Q80,10 150,30Z"
            fill={ca} opacity="0.95" />
          {/* Couches feuilletage */}
          <path d="M150,45 Q210,28 245,88 Q268,135 218,160 Q175,178 150,150"
            stroke={cp} strokeWidth="2.5" fill="none" opacity="0.6" />
          <path d="M150,60 Q200,45 230,96 Q248,132 206,152 Q170,166 150,140"
            stroke={cp} strokeWidth="2" fill="none" opacity="0.45" />
          <path d="M150,75 Q190,62 215,104 Q228,130 194,144 Q165,154 150,130"
            stroke={cp} strokeWidth="1.5" fill="none" opacity="0.3" />
          {/* Dorure */}
          <path d="M150,30 Q220,10 260,80 Q290,140 230,170"
            stroke="#f5c842" strokeWidth="3" fill="none" opacity="0.5" strokeLinecap="round" />
          {/* Brillance */}
          <ellipse cx="130" cy="70" rx="25" ry="12" fill="rgba(255,255,255,.25)" transform="rotate(-20 130 70)" />
          {/* Détails texture */}
          {[0,1,2,3].map(i => (
            <line key={i} x1={90+i*20} y1={120-i*8} x2={110+i*18} y2={135-i*6}
              stroke={cp} strokeWidth="1.5" opacity="0.3" />
          ))}
        </svg>
      </div>
    </div>
  );
}

// ─── PARTICULES DE FARINE ─────────────────────────────────────────────────────

function FarineParticules() {
  // tirées une seule fois : elles ne sautent pas à chaque mise à jour de la page
  const [particules] = useState(() => Array.from({ length: 20 }, () => ({
    x: Math.random() * 100,
    taille: 3 + Math.random() * 6,
    delai: Math.random() * 8,
    duree: 6 + Math.random() * 6,
    opacite: 0.3 + Math.random() * 0.4,
  })));
  return (
    <div aria-hidden="true" style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden' }}>
      {particules.map((p, i) => (
        <div key={i} style={{ position: 'absolute', left: `${p.x}%`, top: -10, width: p.taille, height: p.taille, borderRadius: '50%', background: 'rgba(255,255,255,0.8)', animation: `vbl-farine ${p.duree}s ${p.delai}s ease-in infinite`, opacity: p.opacite }} />
      ))}
    </div>
  );
}

// ─── BARRE CHALEUR DU FOUR ────────────────────────────────────────────────────

function BarreChaleur({ cp, ca, texte, couleurTexte }: { cp: string; ca: string; texte: string; couleurTexte: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, margin: '12px 0' }}>
      <span aria-hidden="true" style={{ fontSize: 16 }}>🌡️</span>
      <div style={{ flex: 1, height: 6, background: 'rgba(128,128,128,.18)', borderRadius: 3, overflow: 'hidden' }}>
        <div style={{ height: '100%', background: `linear-gradient(90deg,${ca},${cp},#ff4400)`, borderRadius: 3, animation: 'vbl-chaleur 3s ease-in-out infinite' }} />
      </div>
      <span style={{ fontSize: 11, fontWeight: 700, color: couleurTexte }}>{texte}</span>
    </div>
  );
}

// ─── CARTE PRODUIT (se retourne au survol, ou au toucher) ─────────────────────

function CarteProduit({ p, cp, ca, texte }: { p: ProduitBoulangerie; cp: string; ca: string; texte: string }) {
  const [retournee, setRetournee] = useState(false);
  const basculer = () => setRetournee(v => !v);
  const surCp = encre(cp);
  const deuxLignes: React.CSSProperties = { display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' };
  return (
    <div className={`vbl-flip${retournee ? ' vbl-retournee' : ''}`} role="button" tabIndex={0} aria-pressed={retournee} aria-label={p.nom}
      onClick={basculer} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); basculer(); } }}
      style={{ height: 340, cursor: 'pointer' }}>
      <div className="vbl-flip-dedans">
        <div className="vbl-face" style={{ border: `2px solid ${p.nouveaute ? ca : 'rgba(0,0,0,.06)'}`, background: '#fff', color: texte, boxShadow: p.nouveaute ? `0 0 20px ${voile(ca, '30')}` : 'none', display: 'flex', flexDirection: 'column' }}>
          <div style={{ height: '56%', flexShrink: 0, position: 'relative', background: voile(cp, '14') }}>
            {p.photo && <img src={p.photo} alt={p.nom} loading="lazy" onError={cacherSiCassee} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
            {p.badge && <div style={{ position: 'absolute', top: 12, left: 12, maxWidth: '55%', background: p.badge === 'NOUVEAU' ? ca : cp, color: '#fff', fontSize: 9, fontWeight: 900, padding: '4px 10px', borderRadius: 2, letterSpacing: '0.1em' }}>{p.badge}</div>}
            {p.prix && <div style={{ position: 'absolute', top: 12, right: 12, background: 'rgba(0,0,0,.75)', color: ca, fontSize: 15, fontFamily: PLAYFAIR, fontWeight: 700, padding: '4px 12px', borderRadius: 3 }}>{p.prix}</div>}
          </div>
          <div style={{ padding: '14px 18px', minWidth: 0 }}>
            <p style={{ fontSize: 10, fontWeight: 700, color: cp, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 6 }}>{p.categorie}</p>
            <h3 style={{ fontFamily: PLAYFAIR, fontSize: 18, fontWeight: 700, marginBottom: 6, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.nom}</h3>
            <p style={{ ...deuxLignes, fontSize: 12, color: 'rgba(0,0,0,.55)', lineHeight: 1.5 }}>{abrege(p.description, 70)}</p>
          </div>
          <div style={{ position: 'absolute', bottom: 8, left: 18, fontSize: 10, color: cp, opacity: 0.75 }}>
            <span className="vbl-survol">Survoler pour détails →</span><span className="vbl-toucher">Toucher pour détails →</span>
          </div>
        </div>
        <div className="vbl-face vbl-dos" style={{ background: cp, color: surCp }}>
          <div style={{ margin: 'auto', textAlign: 'center', width: '100%' }}>
            <p style={{ fontFamily: PLAYFAIR, fontStyle: 'italic', fontSize: 22, marginBottom: 14, lineHeight: 1.2 }}>{p.nom}</p>
            <p style={{ fontSize: 13, lineHeight: 1.7, marginBottom: 18 }}>{p.description}</p>
            <p style={{ fontFamily: PLAYFAIR, fontSize: p.prix.length > 8 ? 26 : 36, fontWeight: 800, color: ca, marginBottom: 12 }}>{p.prix}</p>
            {!!p.allergenes?.length && (
              <p style={{ fontSize: 10, opacity: 0.75, textTransform: 'uppercase', letterSpacing: '0.08em' }}>⚠️ {p.allergenes.join(' · ')}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── COMPOSANT PRINCIPAL ──────────────────────────────────────────────────────

type Vue = 'accueil' | 'produits' | 'commande' | 'contact';

export interface TemplateBoulangerieProps extends PropsReservationVitrine {
  config?: any;
  vendeurId?: number | string;
  pubActive?: boolean;
  isPreview?: boolean;
}

export default function TemplateBoulangerie({ config: configProp, vendeurId, pubActive, isPreview, siteId, reservationActive, abonnementActif }: TemplateBoulangerieProps) {
  const config = completerBoulangerie(configProp);
  const vid = Number(vendeurId || 0);
  const cp = config.couleurPrimaire;
  const ca = config.couleurAccent;
  const cf = config.couleurFond;
  const sombre = config.couleurFondSombre;
  const clair = encre(cf) !== '#ffffff';
  const txt = clair ? config.couleurTexte : '#ffffff';
  const alt = clair ? '#f5f0e8' : 'rgba(255,255,255,.04)'; // fond des sections en alternance
  const carte = clair ? '#ffffff' : 'rgba(255,255,255,.07)';
  const doux = clair ? 'rgba(0,0,0,.6)' : 'rgba(255,255,255,.7)';
  const pale = clair ? 'rgba(0,0,0,.5)' : 'rgba(255,255,255,.55)';
  const ligne = clair ? 'rgba(0,0,0,.08)' : 'rgba(255,255,255,.12)';
  const surCp = encre(cp);
  const surSombre = encre(sombre);

  const [vue, setVue] = useState<Vue>('accueil');
  const [menuOuvert, setMenuOuvert] = useState(false);
  const [categorie, setCategorie] = useState('Tous');
  const [, setMinute] = useState(0);
  const { racine, largeur } = useLargeur();
  const isMobile = largeur < 900;
  const petit = largeur < 600;
  const cacherBadge = useCacherBadge(vid);
  useScrollReveal(racine);
  useEffect(() => {
    const t = window.setInterval(() => setMinute(m => m + 1), 60000);
    return () => window.clearInterval(t);
  }, []);

  const avecResa = !!reservationActive && !!siteId;
  const avecAbo = !!abonnementActif && !!siteId;
  const avecProduits = config.produits.length > 0;
  const active = (id: string) => config.sections.some(s => s.id === id && s.actif);

  const aller = (v: Vue) => {
    setMenuOuvert(false); setVue(v);
    if (isPreview) racine.current?.scrollIntoView({ block: 'start' });
    else window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const versAccueil = (id: string) => {
    setMenuOuvert(false); setVue('accueil');
    setTimeout(() => racine.current?.querySelector(`#${id}`)?.scrollIntoView({ behavior: 'smooth' }), 60);
  };
  const visiter = () => (vue === 'accueil' && active('contact') ? versAccueil('vbl-contact') : aller('contact'));

  const pages: { nom: string; ici: boolean; clic: () => void }[] = [
    { nom: 'Accueil', ici: vue === 'accueil', clic: () => aller('accueil') },
    ...(avecProduits ? [{ nom: 'Nos Produits', ici: vue === 'produits', clic: () => aller('produits') }] : []),
    { nom: 'Commander', ici: vue === 'commande', clic: () => aller('commande') },
    { nom: 'Contact', ici: vue === 'contact', clic: () => aller('contact') },
  ];
  const liens = [
    ...pages,
    ...(avecResa ? [{ nom: 'Réserver', ici: false, clic: () => versAccueil('vbl-reserver') }] : []),
    ...(avecAbo ? [{ nom: 'Abonnements', ici: false, clic: () => versAccueil('vbl-abonnements') }] : []),
  ];
  const avecMenu = largeur < 1000 + (avecResa ? 90 : 0) + (avecAbo ? 130 : 0);

  const dedans: React.CSSProperties = { maxWidth: 1320, margin: '0 auto' };
  const marge: React.CSSProperties = { padding: isMobile ? '60px 20px' : '100px 48px' };
  const taille = (min: number, part: number, max: number) => Math.round(Math.max(min, Math.min(max, largeur * part)));
  const surtitre: React.CSSProperties = { fontSize: 11, fontWeight: 900, color: cp, letterSpacing: '0.25em', textTransform: 'uppercase', marginBottom: 14 };
  const titre = (min: number, part: number, max: number): React.CSSProperties => ({ fontFamily: PLAYFAIR, fontSize: taille(min, part, max), fontWeight: 800, color: txt, lineHeight: 1.12 });
  const enTitre = (debut: string, accent: string, couleur = cp) => (
    <>{debut} <em style={{ fontStyle: 'italic', color: couleur }}>{accent}</em></>
  );
  const themeAddon = { primary: cp, bg: cf, cardBg: clair ? '#ffffff' : sombre, border: ligne, text: txt, textDim: doux, fontTitre: PLAYFAIR, fontTexte: LATO };

  const sortie = prochaineSortie(config.horaires);
  const badgeFour = sortie && (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, maxWidth: '100%', background: voile(ca, '20'), border: `1.5px solid ${ca}`, borderRadius: 20, padding: '6px 14px' }}>
      <span aria-hidden="true" style={{ animation: 'vbl-cloche 2s ease-in-out infinite', display: 'inline-block' }}>🔔</span>
      <span style={{ fontSize: 12, fontWeight: 700, color: ca, minWidth: 0 }}>{config.badgeFourTexte} {sortie}</span>
    </div>
  );

  // ── Hero ──
  const motLong = Math.max(1, ...config.tagline.split(/\s+/).map(m => m.length));
  const motLong2 = Math.max(1, ...config.sousTagline.split(/\s+/).map(m => m.length));
  const placeTitre = isMobile ? largeur - 40 : Math.min(largeur, 1416) - 96 - 60 - 300;
  const t1 = Math.max(30, Math.min(taille(60, 0.1, 120), Math.floor(placeTitre / (motLong * 0.6))));
  const t2 = Math.max(26, Math.min(taille(40, 0.07, 80), Math.floor(placeTitre / (motLong2 * 0.55))));
  const hero = (
    <section style={{ background: sombre, color: '#fff', minHeight: isPreview ? 700 : 'calc(100vh - 66px)', position: 'relative', overflow: 'hidden', display: 'flex', alignItems: 'center' }}>
      <div style={{ position: 'absolute', inset: 0, backgroundImage: fondImage(config.photoHero), backgroundSize: 'cover', backgroundPosition: 'center', filter: 'brightness(0.18)' }} />
      <FarineParticules />
      <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(90deg, ${voile(sombre, 'ee')} 0%, ${voile(sombre, '99')} 45%, transparent 70%)`, pointerEvents: 'none' }} />
      <div style={{ ...dedans, position: 'relative', zIndex: 2, width: '100%', padding: isMobile ? '48px 20px' : '60px 48px', display: 'grid', gridTemplateColumns: isMobile ? 'minmax(0, 1fr)' : 'minmax(min-content, 1fr) minmax(0, 1fr)', gap: isMobile ? 24 : 60, alignItems: 'center' }}>
        <div style={{ minWidth: 0 }}>
          {badgeFour && <div style={{ marginBottom: 18, animation: 'vbl-monte .6s ease both' }}>{badgeFour}</div>}
          <h1 style={{ fontFamily: PLAYFAIR, fontSize: t1, fontWeight: 800, color: '#fff', lineHeight: 0.95, letterSpacing: '-.01em', marginBottom: 8, animation: 'vbl-monte .7s .1s ease both' }}>{config.tagline}</h1>
          <h2 style={{ fontFamily: PLAYFAIR, fontStyle: 'italic', fontSize: t2, fontWeight: 400, color: ca, lineHeight: 1, marginBottom: 28, animation: 'vbl-monte .7s .15s ease both' }}>{config.sousTagline}</h2>
          <div style={{ maxWidth: 560 }}><BarreChaleur cp={cp} ca={ca} texte={config.temperatureFour} couleurTexte={ca} /></div>
          <p style={{ fontSize: 15, color: 'rgba(255,255,255,.65)', lineHeight: 1.9, maxWidth: 480, margin: '16px 0 40px', animation: 'vbl-monte .7s .25s ease both' }}>{config.description}</p>
          <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', animation: 'vbl-monte .7s .35s ease both' }}>
            {avecProduits && <button type="button" className="vbl-btn" onClick={() => aller('produits')}>{config.boutonProduitsTexte}</button>}
            <button type="button" className="vbl-contour" onClick={() => aller('commande')} style={{ color: '#fff', borderColor: 'rgba(255,255,255,.4)' }}>{config.boutonCommanderTexte}</button>
          </div>
          <div style={{ display: petit ? 'grid' : 'flex', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: petit ? 12 : 28, marginTop: 44, flexWrap: 'wrap', animation: 'vbl-monte .7s .45s ease both' }}>
            {config.stats.slice(0, 3).map((s, i) => (
              <div key={i}>
                <p style={{ fontFamily: PLAYFAIR, fontSize: 28, fontWeight: 700, color: i % 2 === 0 ? cp : ca, lineHeight: 1 }}>{s.valeur}</p>
                <p style={{ fontSize: 10, color: 'rgba(255,255,255,.45)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>{s.label}</p>
              </div>
            ))}
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, minWidth: 0 }}>
          <CroissantSVG cp={cp} ca={ca} />
          <div aria-hidden="true" style={{ display: 'flex', gap: 16, justifyContent: 'center' }}>
            {[0, 1, 2].map(i => <div key={i} style={{ width: 3, height: 24, background: 'rgba(255,255,255,.3)', borderRadius: 2, animation: `vbl-vapeur ${1.5 + i * 0.3}s ${i * 0.2}s ease-out infinite` }} />)}
          </div>
          <p style={{ fontFamily: DANCING, fontSize: 18, color: ca, textAlign: 'center' }}>{config.fraisTexte}</p>
        </div>
      </div>
    </section>
  );

  // ── Chiffres clés ──
  const nbCol = Math.min(config.stats.length, isMobile ? 2 : 4);
  const stats = config.stats.length > 0 && (
    <section style={{ background: cp, color: surCp }}>
      <div className="vbl-rev" style={{ ...dedans, display: 'grid', gridTemplateColumns: `repeat(${nbCol}, minmax(0, 1fr))` }}>
        {config.stats.map((s, i) => (
          <div key={i} style={{ padding: petit ? '34px 12px' : '44px 24px', textAlign: 'center', borderRight: (i + 1) % nbCol ? `1px solid ${voile(surCp, '33')}` : 'none' }}>
            <div style={{ fontSize: 32, marginBottom: 10, animation: `vbl-flotte 3s ${i * 0.5}s ease-in-out infinite` }}>{s.icone}</div>
            <p style={{ fontFamily: PLAYFAIR, fontSize: taille(36, 0.04, 56), fontWeight: 800, lineHeight: 1, marginBottom: 6 }}>{s.valeur}</p>
            <p style={{ fontSize: 11, opacity: 0.85, letterSpacing: '0.12em', textTransform: 'uppercase', fontWeight: 700 }}>{s.label}</p>
          </div>
        ))}
      </div>
    </section>
  );

  // ── Produits ──
  const categories = config.categoriesProduits.filter(c => c.trim());
  const cat = categories.includes(categorie) ? categorie : 'Tous';
  const produits = avecProduits && (
    <section style={{ ...marge, background: cf }}>
      <div className="vbl-rev" style={dedans}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 20, marginBottom: 48 }}>
          <div>
            <p style={{ ...surtitre, marginBottom: 12 }}>{config.vitrineSurtitre}</p>
            <h2 style={titre(32, 0.04, 60)}>{enTitre(config.creationsTitre, config.creationsAccent)}</h2>
          </div>
          <button type="button" className="vbl-contour" onClick={() => aller('commande')}>{config.boutonSurMesureTexte}</button>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 36 }}>
          {['Tous', ...categories].map((c, i) => (
            <button key={`${c}-${i}`} type="button" aria-pressed={cat === c} onClick={() => setCategorie(c)} style={{ padding: '7px 18px', borderRadius: 20, cursor: 'pointer', fontFamily: LATO, fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', background: cat === c ? cp : 'transparent', color: cat === c ? surCp : pale, border: `1px solid ${cat === c ? cp : ligne}`, transition: 'all .25s' }}>{c}</button>
          ))}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(280px, 100%), 1fr))', gap: 24 }}>
          {config.produits.filter(p => cat === 'Tous' || p.categorie === cat).map((p, i) => <CarteProduit key={`${cat}-${i}-${p.nom}`} p={p} cp={cp} ca={ca} texte={config.couleurTexte} />)}
        </div>
      </div>
    </section>
  );

  // ── Notre histoire ──
  const cadre = (url: string, bord: string, hauteur: number, pleine = false) => (
    <div style={{ gridColumn: pleine ? '1 / -1' : undefined, height: hauteur, overflow: 'hidden', border: `3px solid ${voile(bord, '40')}`, background: voile(bord, '14') }}>
      {url && <img className="vbl-zoom" src={url} alt="" loading="lazy" onError={cacherSiCassee} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
    </div>
  );
  const apropos = (
    <section style={{ ...marge, background: alt, overflow: 'hidden' }}>
      <div style={{ ...dedans, display: 'grid', gridTemplateColumns: isMobile ? 'minmax(0, 1fr)' : 'repeat(2, minmax(0, 1fr))', gap: isMobile ? 40 : 80, alignItems: 'center' }}>
        <div className="vbl-rev vbl-g" style={{ position: 'relative' }}>
          <div style={{ display: 'grid', gridTemplateColumns: petit ? 'minmax(0, 1fr)' : 'repeat(2, minmax(0, 1fr))', gap: 10 }}>
            {cadre(config.photoFour, cp, petit ? 220 : 280, true)}
            {cadre(config.photoEquipe, ca, 200)}
            <div style={{ minHeight: petit ? 140 : 200, background: `linear-gradient(135deg,${voile(cp, '20')},${voile(ca, '20')})`, border: `2px solid ${voile(ca, '30')}`, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
              <p style={{ fontFamily: DANCING, fontSize: 20, color: cp, textAlign: 'center', lineHeight: 1.5 }}>"{config.citation}"</p>
            </div>
          </div>
          {config.fondee && (
            <div style={{ position: 'absolute', top: -16, right: isMobile ? -6 : -16, width: 88, height: 88, borderRadius: '50%', background: `linear-gradient(135deg,${cp},${ca})`, color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', boxShadow: `0 8px 28px ${voile(cp, '50')}` }}>
              <p style={{ fontFamily: PLAYFAIR, fontSize: 22, fontWeight: 800, lineHeight: 1 }}>{config.fondee}</p>
              <p style={{ fontSize: 8, opacity: 0.85, textTransform: 'uppercase', letterSpacing: '0.1em' }}>{config.fondeeTexte}</p>
            </div>
          )}
        </div>
        <div className="vbl-rev vbl-d">
          <p style={surtitre}>{config.histoireSurtitre}</p>
          <h2 style={{ ...titre(28, 0.035, 50), marginBottom: 20 }}>{enTitre(config.histoireTitre, config.histoireAccent)}</h2>
          <p style={{ fontSize: 15, color: doux, lineHeight: 1.9, marginBottom: 20 }}>{config.descriptionAPropos}</p>
          <p style={{ fontSize: 14, color: pale, lineHeight: 1.8, marginBottom: 32 }}>{config.histoire}</p>
          <BarreChaleur cp={cp} ca={ca} texte={config.temperatureFour} couleurTexte={cp} />
          <button type="button" className="vbl-btn" onClick={visiter} style={{ marginTop: 20 }}>{config.boutonVisiterTexte}</button>
        </div>
      </div>
    </section>
  );

  // ── Spécialités ──
  const specialites = config.specialites.length > 0 && (
    <section style={{ ...marge, background: sombre, color: '#fff', position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: 0, backgroundImage: fondImage(config.photoBanner), backgroundSize: 'cover', backgroundPosition: 'center', opacity: 0.07 }} />
      <div className="vbl-rev" style={{ ...dedans, position: 'relative' }}>
        <div style={{ textAlign: 'center', marginBottom: 56 }}>
          <p style={{ ...surtitre, color: ca }}>{config.specialitesSurtitre}</p>
          <h2 style={{ ...titre(32, 0.05, 64), color: '#fff' }}>{enTitre(config.specialitesTitre, config.specialitesAccent, ca)}</h2>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(260px, 100%), 1fr))', gap: 24 }}>
          {config.specialites.map((s, i) => (
            <div key={i} className="vbl-spec" style={{ border: '1px solid rgba(255,255,255,.1)', borderRadius: 4, padding: '32px 24px', textAlign: 'center' }}>
              <div style={{ fontSize: 48, marginBottom: 16, animation: `vbl-flotte 3s ${i * 0.4}s ease-in-out infinite` }}>{s.icone}</div>
              <h3 style={{ fontFamily: PLAYFAIR, fontStyle: 'italic', fontSize: 22, color: ca, marginBottom: 12 }}>{s.nom}</h3>
              <p style={{ fontSize: 13, color: 'rgba(255,255,255,.55)', lineHeight: 1.7 }}>{s.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );

  // ── Commande spéciale → messagerie du gestionnaire ──
  const aujourdhui = maintenantQuebec(new Date()).iso;
  const commande = (
    <section style={{ ...marge, background: cf }}>
      <div className="vbl-rev" style={{ maxWidth: 960, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 52 }}>
          <p style={surtitre}>{config.commandeSurtitre}</p>
          <h2 style={titre(32, 0.04, 60)}>{enTitre(config.commandeTitre, config.commandeAccent)}</h2>
          <p style={{ fontSize: 14, color: pale, maxWidth: 560, margin: '14px auto 0', lineHeight: 1.7 }}>
            {config.commandeTexte} <strong>{config.commandeDelai}</strong>
          </p>
        </div>
        <div className="vbl-commande">
          <AddonContactVitrine
            isMobile={petit}
            theme={{ primary: cp, primaryText: surCp, bg: carte, secondary: carte, text: txt, textDim: pale, border: voile(cp, '33'), fontTitre: PLAYFAIR, fontTexte: LATO }}
            data={{
              titre: '',
              champs: [
                { id: 'prenom', type: 'text', label: 'Prénom', requis: true, placeholder: 'Votre prénom' },
                { id: 'email', type: 'email', label: 'Email', requis: true, placeholder: 'votre@email.ca' },
                { id: 'telephone', type: 'tel', label: 'Téléphone', placeholder: '(514) 555-0000' },
                { id: 'occasion', type: 'text', label: 'Occasion', requis: true, placeholder: config.occasionExemple },
                { id: 'date', type: 'date', label: 'Date souhaitée', requis: true, min: aujourdhui },
                { id: 'personnes', type: 'select', label: 'Nb de personnes', options: ['4-6 personnes', '8-10 personnes', '12-15 personnes', '20-25 personnes', '30+ personnes'] },
                { id: 'allergenes', type: 'text', label: 'Allergènes à éviter', placeholder: 'Gluten, lactose, noix...', largeurPleine: true },
                { id: 'souhaits', type: 'textarea', label: 'Vos souhaits & inspirations', placeholder: config.souhaitsExemple, largeurPleine: true },
              ],
              boutonTexte: config.commandeBouton,
              messageSuccesTitre: config.succesTitre,
              messageSuccesTexte: config.succesTexte,
              messageSuccesEmoji: '🎂',
              endpoint: '/api/vitrines-contact',
              vendeurId: vid,
              templateId: 'vitrine-boulangerie',
              composerMessage: f => ({
                sujet: `Commande spéciale — ${f.occasion || ''}`,
                message: `Demande de commande spéciale : ${f.occasion || ''}, pour le ${f.date || ''}.`,
              }),
            }}
          />
        </div>
        {config.commandeNote && <p style={{ fontSize: 11, color: pale, textAlign: 'center', marginTop: 12 }}>{config.commandeNote}</p>}
      </div>
    </section>
  );

  // ── Ateliers & événements ──
  const evenements = config.evenements.length > 0 && (
    <section style={{ ...marge, background: alt }}>
      <div className="vbl-rev" style={dedans}>
        <div style={{ marginBottom: 48 }}>
          <p style={{ ...surtitre, marginBottom: 12 }}>{config.evenementsSurtitre}</p>
          <h2 style={titre(32, 0.04, 56)}>{enTitre(config.evenementsTitre, config.evenementsAccent)}</h2>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(300px, 100%), 1fr))', gap: 24 }}>
          {config.evenements.map((ev, i) => (
            <div key={i} className="vbl-leve" style={{ background: carte, border: `2px solid ${i === 0 ? cp : ligne}`, borderTop: `4px solid ${i % 2 === 0 ? cp : ca}`, borderRadius: 4, padding: 24 }}>
              <p style={{ fontFamily: DANCING, fontSize: 15, color: i % 2 === 0 ? cp : ca, marginBottom: 10 }}>{ev.date}</p>
              <h3 style={{ fontFamily: PLAYFAIR, fontSize: 20, fontWeight: 700, marginBottom: 10 }}>{ev.titre}</h3>
              <p style={{ fontSize: 13, color: doux, lineHeight: 1.7 }}>{ev.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );

  // ── Avis ──
  const avis = config.avis.length > 0 && (
    <section style={{ ...marge, background: cf }}>
      <div className="vbl-rev" style={dedans}>
        <div style={{ textAlign: 'center', marginBottom: 52 }}>
          <p style={surtitre}>{config.avisSurtitre}</p>
          <h2 style={titre(32, 0.04, 56)}>{enTitre(config.avisTitre, config.avisAccent)}</h2>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${isMobile ? 1 : Math.min(config.avis.length, 3)}, minmax(0, 1fr))`, gap: 24 }}>
          {config.avis.map((a, i) => (
            <div key={i} className="vbl-leve" style={{ background: carte, borderTop: `4px solid ${i % 2 === 0 ? cp : ca}`, boxShadow: '0 2px 12px rgba(0,0,0,.06)', padding: '28px 24px' }}>
              <div style={{ display: 'flex', gap: 2, marginBottom: 14 }} aria-label={`${a.note} étoiles sur 5`}>
                {Array.from({ length: a.note }, (_, j) => <span key={j} aria-hidden="true" style={{ color: ca, fontSize: 14 }}>★</span>)}
              </div>
              <p style={{ fontFamily: PLAYFAIR, fontStyle: 'italic', fontSize: 16, color: doux, lineHeight: 1.8, marginBottom: 20 }}>"{a.texte}"</p>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                {a.photo && <img src={a.photo} alt={a.auteur} loading="lazy" onError={cacherSiCassee} style={{ width: 44, height: 44, borderRadius: '50%', objectFit: 'cover', border: `2px solid ${cp}`, flexShrink: 0 }} />}
                <div style={{ minWidth: 0 }}>
                  <p style={{ fontSize: 14, fontWeight: 700 }}>{a.auteur}</p>
                  <p style={{ fontFamily: DANCING, fontSize: 14, color: cp }}>{a.produitFavori}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );

  // ── Contact & horaires ──
  const adresse = [config.adresse, config.ville].map(x => x.trim()).filter(Boolean).join(', ');
  const jourActuel = JOURS[maintenantQuebec(new Date()).jour];
  const tel = `tel:${config.telephone.replace(/[^0-9+]/g, '')}`;
  const reseaux = ([['instagram', '📸', 'Instagram'], ['facebook', '📘', 'Facebook']] as const)
    .map(([cle, icone, nom]) => ({ cle, icone, nom, valeur: (config.reseaux?.[cle] || '').trim() }))
    .filter(x => x.valeur === '#' || lienWeb(x.valeur));
  const pastille: React.CSSProperties = { width: 38, height: 38, background: cp, borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, textDecoration: 'none' };
  const contact = (
    <section id="vbl-contact" style={{ ...marge, background: alt }}>
      <div className="vbl-rev" style={{ ...dedans, display: 'grid', gridTemplateColumns: isMobile || !adresse ? 'minmax(0, 1fr)' : 'repeat(2, minmax(0, 1fr))', gap: isMobile ? 32 : 80 }}>
        <div style={{ minWidth: 0, overflowWrap: 'anywhere' }}>
          <p style={surtitre}>{config.contactSurtitre}</p>
          <h2 style={{ ...titre(28, 0.035, 50), marginBottom: 28 }}>{enTitre(config.contactTitre, config.contactAccent)}</h2>
          {[
            { i: '📍', l: 'Adresse', v: adresse, href: '' },
            { i: '📞', l: 'Téléphone', v: config.telephone, href: tel },
            { i: '✉️', l: 'Email', v: config.email, href: `mailto:${config.email}` },
          ].filter(x => x.v).map(x => (
            <div key={x.l} style={{ display: 'flex', gap: 14, marginBottom: 18 }}>
              <span aria-hidden="true" style={{ fontSize: 20, flexShrink: 0 }}>{x.i}</span>
              <div style={{ minWidth: 0 }}>
                <p style={{ fontSize: 10, fontWeight: 900, color: ca, letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 3 }}>{x.l}</p>
                {x.href ? <a href={x.href} style={{ fontSize: 14, color: doux, textDecoration: 'none' }}>{x.v}</a> : <p style={{ fontSize: 14, color: doux }}>{x.v}</p>}
              </div>
            </div>
          ))}
          <div style={{ background: carte, padding: petit ? '18px 14px' : '20px 22px', margin: '20px 0 24px' }}>
            <p style={{ fontSize: 10, fontWeight: 900, color: cp, letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 14 }}>{config.horairesTitre}</p>
            {config.horaires.map((h, i) => {
              const ici = h.jour === jourActuel;
              return (
                <div key={h.jour} style={{ display: 'flex', justifyContent: 'space-between', gap: 10, padding: '7px 4px', borderBottom: i < config.horaires.length - 1 ? `1px solid ${ligne}` : 'none', background: ici ? voile(ca, '15') : 'transparent', fontSize: 13, fontWeight: ici ? 700 : 400 }}>
                  <span style={{ color: ici ? txt : pale }}>{ici && '▶ '}{h.jour}</span>
                  <span style={{ color: h.ouvert ? (ici ? txt : pale) : '#dc2626', textAlign: 'right' }}>{h.ouvert ? h.heures : 'Fermé'}</span>
                </div>
              );
            })}
          </div>
          {reseaux.length > 0 && (
            <div style={{ display: 'flex', gap: 10 }}>
              {reseaux.map(x => (x.valeur === '#'
                ? <span key={x.cle} title={x.nom} style={pastille}>{x.icone}</span>
                : <a key={x.cle} href={lienWeb(x.valeur)} target="_blank" rel="noopener noreferrer" aria-label={x.nom} className="vbl-reseau" style={pastille}>{x.icone}</a>))}
            </div>
          )}
        </div>
        {adresse && (
          <div style={{ height: isMobile ? 320 : 'auto', minHeight: isMobile ? 0 : 460, overflow: 'hidden', border: `3px solid ${voile(cp, '30')}`, borderRadius: 4, display: 'flex' }}>
            <iframe src={`https://maps.google.com/maps?q=${encodeURIComponent(adresse)}&t=&z=15&ie=UTF8&iwloc=&output=embed`} width="100%" height="100%" style={{ border: 0, display: 'block', flex: 1 }} allowFullScreen loading="lazy" referrerPolicy="no-referrer-when-downgrade" title="Localisation" />
          </div>
        )}
      </div>
    </section>
  );

  // ── Réservation / abonnement (sous les ateliers) ──
  const addons = (avecResa || avecAbo) && (
    <div style={{ background: cf }}>
      <AddonsReservationVitrine siteId={siteId} reservationActive={reservationActive} abonnementActif={abonnementActif}
        idReservation="vbl-reserver" idAbonnement="vbl-abonnements" theme={themeAddon} />
    </div>
  );

  const sections: Record<string, React.ReactNode> = { hero, stats, produits, apropos, specialites, commande, evenements, avis, contact };
  const ordre = [...config.sections].filter(s => s.actif).sort((a, b) => a.ordre - b.ordre);

  // ── Pied de page ──
  const titrePied: React.CSSProperties = { fontSize: 9, fontWeight: 900, color: ca, letterSpacing: '0.2em', textTransform: 'uppercase', marginBottom: 16 };
  const textePied: React.CSSProperties = { display: 'block', fontSize: 13, color: 'rgba(255,255,255,.45)', marginBottom: 8, textDecoration: 'none' };
  const pied = (
    <footer style={{ background: sombre, color: '#fff', overflowWrap: 'anywhere' }}>
      <div style={{ height: 4, background: `linear-gradient(90deg,${cp},${ca},${cp})` }} />
      <div style={{ padding: isMobile ? '0 20px' : '0 48px' }}>
        <div style={{ ...dedans, display: 'grid', gridTemplateColumns: petit ? 'minmax(0, 1fr)' : '2fr 1fr 1fr', gap: petit ? 30 : isMobile ? 24 : 48, padding: '52px 0 40px' }}>
          <div style={{ minWidth: 0 }}>
            <p style={{ fontFamily: DANCING, fontSize: 28, color: ca, marginBottom: 8 }}>{config.nomBoulangerie}</p>
            <p style={{ fontFamily: DANCING, fontSize: 16, color: voile(ca, '99'), marginBottom: 18 }}>"{config.citation}"</p>
            <p style={{ ...textePied, lineHeight: 1.7 }}>{config.adresse}<br />{config.ville}</p>
          </div>
          <div style={{ minWidth: 0 }}>
            <p style={titrePied}>Navigation</p>
            {liens.map(l => <button key={l.nom} type="button" className="vbl-pied" onClick={l.clic} style={{ ...textePied, background: 'none', border: 'none', cursor: 'pointer', fontFamily: LATO, textAlign: 'left' }}>{l.nom}</button>)}
          </div>
          <div style={{ minWidth: 0 }}>
            <p style={titrePied}>Contact</p>
            {config.telephone && <a className="vbl-pied" href={tel} style={textePied}>{config.telephone}</a>}
            {config.email && <a className="vbl-pied" href={`mailto:${config.email}`} style={textePied}>{config.email}</a>}
            {badgeFour}
          </div>
        </div>
        <div style={{ ...dedans, borderTop: '1px solid rgba(255,255,255,.08)', padding: '18px 0', display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'space-between', alignItems: 'center', color: 'rgba(255,255,255,.3)' }}>
          <p style={{ fontFamily: DANCING, fontSize: 14 }}>{config.piedTexte} {config.fondee}</p>
          <p style={{ fontSize: 11 }}>© {new Date().getFullYear()} {config.nomBoulangerie}</p>
          {!cacherBadge && <p style={{ fontSize: 11 }}>Propulsé par <strong>e-Vend Studio</strong></p>}
        </div>
      </div>
    </footer>
  );

  const barre = voile(sombre, 'f7');
  return (
    <div ref={racine} className="vbl" style={{ position: 'relative', background: cf, color: txt, fontFamily: LATO, overflowX: 'clip', overflowWrap: 'break-word' }}>
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;0,800;1,400;1,600&family=Lato:wght@300;400;700;900&family=Dancing+Script:wght@600;700&display=swap" />
      {/* :where() = priorité nulle, pour ne pas écraser le style des add-ons */}
      <style>{`
        :where(.vbl) *, :where(.vbl) { box-sizing: border-box; margin: 0; padding: 0; }
        :where(.vbl) img { display: block; max-width: 100%; }
        .vbl [id^="vbl-"] { scroll-margin-top: 66px; }
        @keyframes vbl-croissant { from{transform:rotateY(0deg) rotateX(-10deg)} to{transform:rotateY(360deg) rotateX(-10deg)} }
        @keyframes vbl-farine { 0%{transform:translateY(-10px) rotate(0deg) scale(1);opacity:.7} 100%{transform:translateY(100vh) rotate(360deg) scale(.5);opacity:0} }
        @keyframes vbl-monte { from{opacity:0;transform:translateY(28px)} to{opacity:1;transform:translateY(0)} }
        @keyframes vbl-flotte { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-8px)} }
        @keyframes vbl-chaleur { 0%,100%{width:60%} 50%{width:95%} }
        @keyframes vbl-vapeur { 0%{transform:translateY(0) scaleX(1);opacity:.6} 100%{transform:translateY(-40px) scaleX(1.5);opacity:0} }
        @keyframes vbl-cloche { 0%,100%{transform:rotate(0)} 25%{transform:rotate(-8deg)} 75%{transform:rotate(8deg)} }
        .vbl-rev { opacity: 0; transform: translateY(32px); transition: opacity .9s, transform .9s; }
        .vbl-rev.vbl-g { transform: translateX(-44px); } .vbl-rev.vbl-d { transform: translateX(44px); }
        .vbl-rev.vbl-vu { opacity: 1; transform: none; }
        .vbl-btn { background:${cp}; color:${surCp}; border:none; padding:14px 36px; font-family:${LATO}; font-size:12px; font-weight:900; letter-spacing:.12em; text-transform:uppercase; cursor:pointer; border-radius:2px; transition:all .25s; box-shadow:0 4px 20px ${voile(cp, '50')}; }
        .vbl-btn:hover { filter:brightness(1.1); transform:translateY(-2px); box-shadow:0 8px 32px ${voile(cp, '70')}; }
        .vbl-contour { background:transparent; color:${txt}; border:2px solid ${clair ? voile(config.couleurTexte, '50') : 'rgba(255,255,255,.4)'}; padding:13px 34px; font-family:${LATO}; font-size:12px; font-weight:700; letter-spacing:.12em; text-transform:uppercase; cursor:pointer; border-radius:2px; transition:all .25s; }
        .vbl-contour:hover { border-color:${cp} !important; color:${cp}; }
        .vbl-nav { font-family:${LATO}; font-size:11px; font-weight:900; letter-spacing:.18em; text-transform:uppercase; color:${voile(surSombre, 'cc')}; cursor:pointer; background:none; border:none; transition:color .2s; position:relative; padding:4px 0; white-space:nowrap; }
        .vbl-nav::after { content:''; position:absolute; bottom:-3px; left:0; right:0; height:2px; background:${ca}; transform:scaleX(0); transition:transform .3s; }
        .vbl-nav:hover, .vbl-nav.vbl-ici { color:${ca}; }
        .vbl-nav:hover::after, .vbl-nav.vbl-ici::after { transform:scaleX(1); }
        .vbl-flip { perspective:900px; }
        .vbl-flip-dedans { position:relative; width:100%; height:100%; transform-style:preserve-3d; transition:transform .6s cubic-bezier(.4,0,.2,1); }
        .vbl-face { position:absolute; inset:0; backface-visibility:hidden; -webkit-backface-visibility:hidden; border-radius:4px; overflow:hidden; }
        .vbl-dos { transform:rotateY(180deg); display:flex; overflow-y:auto; padding:20px; }
        .vbl-retournee .vbl-flip-dedans { transform:rotateY(180deg); }
        .vbl-toucher { display:none; }
        @media (hover:hover) { .vbl-flip:hover .vbl-flip-dedans { transform:rotateY(180deg); } }
        @media (hover:none) { .vbl-survol { display:none; } .vbl-toucher { display:inline; } }
        .vbl-zoom { transition:transform .7s; } .vbl-zoom:hover { transform:scale(1.05); }
        .vbl-spec { background:rgba(255,255,255,.05); transition:all .3s; }
        .vbl-spec:hover { background:${voile(cp, '26')}; border-color:${ca} !important; transform:translateY(-4px); }
        .vbl-leve { transition:transform .3s, box-shadow .3s; } .vbl-leve:hover { transform:translateY(-4px); box-shadow:0 12px 36px ${voile(cp, '20')} !important; }
        .vbl-reseau:hover { filter:brightness(1.2); }
        .vbl-pied:hover { color:${ca} !important; }
        .vbl .vbl-commande .evend-addon-contact .ea-inp { border:none; border-bottom:2px solid ${ligne}; background:${clair ? 'rgba(255,255,255,.9)' : 'rgba(255,255,255,.04)'}; }
        .vbl .vbl-commande .evend-addon-contact .ea-inp:focus { border-bottom-color:${cp}; }
        .vbl select option { background:#ffffff; color:#111111; }
        @media (prefers-reduced-motion: reduce) { .vbl-rev { opacity:1; transform:none; transition:none; } .vbl * { animation:none !important; } }
      `}</style>

      {/* ── NAVBAR ── */}
      <nav style={{ position: 'sticky', top: 0, zIndex: 100, background: barre, color: surSombre, borderBottom: `1px solid ${voile(ca, '30')}`, padding: isMobile ? '0 16px' : '0 48px' }}>
        <div style={{ ...dedans, height: 66, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14 }}>
          <button type="button" aria-label="Accueil" onClick={() => aller('accueil')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit', textAlign: 'left', minWidth: 0 }}>
            <span style={{ display: 'block', fontFamily: DANCING, fontSize: petit ? 22 : 26, color: ca, lineHeight: 1.1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{config.nomBoulangerie}</span>
            <span style={{ display: 'block', fontFamily: LATO, fontSize: 8, color: voile(surSombre, '66'), letterSpacing: '0.2em', textTransform: 'uppercase', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{config.etiquette}</span>
          </button>
          {avecMenu ? (
            <button type="button" aria-label="Ouvrir le menu" aria-expanded={menuOuvert} onClick={() => setMenuOuvert(true)} style={{ background: 'none', border: 'none', fontSize: 24, cursor: 'pointer', color: 'inherit', width: 44, height: 44, flexShrink: 0 }}>☰</button>
          ) : (
            <>
              <div style={{ display: 'flex', gap: 24 }}>
                {liens.map(l => <button key={l.nom} type="button" className={`vbl-nav${l.ici ? ' vbl-ici' : ''}`} onClick={l.clic}>{l.nom}</button>)}
              </div>
              <button type="button" className="vbl-btn" onClick={() => aller('commande')} style={{ padding: '10px 22px', fontSize: 11, whiteSpace: 'nowrap', flexShrink: 0 }}>{config.boutonNavTexte}</button>
            </>
          )}
        </div>
      </nav>

      {avecMenu && menuOuvert && (
        <>
          <div onClick={() => setMenuOuvert(false)} style={{ position: isPreview ? 'absolute' : 'fixed', inset: 0, background: 'rgba(0,0,0,.6)', zIndex: 200 }} />
          <div role="dialog" aria-modal="true" aria-label="Menu" style={{ position: isPreview ? 'absolute' : 'fixed', top: 0, right: 0, bottom: isPreview ? undefined : 0, minHeight: isPreview ? 520 : undefined, width: 'min(290px, 85%)', background: sombre, color: surSombre, padding: '70px 24px 32px', display: 'flex', flexDirection: 'column', zIndex: 201, overflowY: 'auto' }}>
            <button type="button" aria-label="Fermer le menu" onClick={() => setMenuOuvert(false)} style={{ position: 'absolute', top: 12, right: 12, width: 44, height: 44, background: 'none', border: 'none', fontSize: 22, cursor: 'pointer', color: 'inherit' }}>✕</button>
            {liens.map(l => (
              <button key={l.nom} type="button" onClick={l.clic} style={{ background: 'none', border: 'none', borderBottom: `1px solid ${voile(surSombre, '1f')}`, textAlign: 'left', padding: '15px 0', fontFamily: LATO, fontSize: 13, fontWeight: 900, letterSpacing: '0.15em', textTransform: 'uppercase', color: l.ici ? ca : 'inherit', cursor: 'pointer', flexShrink: 0 }}>{l.nom}</button>
            ))}
            <button type="button" className="vbl-btn" onClick={() => aller('commande')} style={{ marginTop: 22, padding: '13px 16px', flexShrink: 0 }}>{config.boutonNavTexte}</button>
          </div>
        </>
      )}

      {/* ── CONTENU ── */}
      {vue === 'accueil' && (
        <>
          {ordre.map(s => <React.Fragment key={s.id}>{sections[s.id]}{s.id === 'evenements' && addons}</React.Fragment>)}
          {!active('evenements') && addons}
        </>
      )}
      {vue === 'produits' && produits}
      {vue === 'commande' && commande}
      {vue === 'contact' && contact}

      {pubActive && !!vid && (
        <AddonPubSponsor theme={themeAddon}
          data={{ siteId: vid, gestionnaireId: vid, pubActive, categorieSite: 'general', titreLabel: 'Nos partenaires' }} />
      )}
      {!!vid && (
        <div style={{ padding: isMobile ? '0 20px' : '0 48px' }}>
          <div style={dedans}>
            <BoutiqueInfolettre gestionnaireId={vid} couleur={cp}
              theme={{ titre: txt, doux, bord: ligne, champFond: '#ffffff', champBord: voile(cp, '88'), champTexte: '#111111', boutonTexte: surCp }} />
          </div>
        </div>
      )}
      {pied}
    </div>
  );
}