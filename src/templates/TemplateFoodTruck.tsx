// src/templates/TemplateFoodTruck.tsx
// e-Vend Studio — Template Food Truck & Street Food (vitrine-foodtruck)
// Style : fond sombre #0d0d0d / accent orange #ff6b00 + jaune #ffd700 — Typo : Bebas Neue + Poppins
// Effets : camion SVG qui roule (fumée, flammes), badge Ouvert/Fermé selon les horaires (heure du Québec),
// carte de l'adresse du jour, cartes menu qui se retournent, sections ON/OFF + réordonnables.
// Contenu enregistré dans config.foodtruck du site (les anciens réglages « à plat » sont encore lus).
// Add-ons : Réservation, Abonnement, Contact → messagerie, Infolettre, Pub sponsor, « Cacher Propulsé par ».

import React, { useState, useEffect, useRef } from 'react';
import AddonContactVitrine from '../addons/contact/AddonContactVitrine';
import AddonPubSponsor from '../addons/pub-sponsor/AddonPubSponsor';
import AddonsReservationVitrine, { PropsReservationVitrine } from '../addons/vitrine/AddonsReservationVitrine';
import BoutiqueInfolettre from '../components/BoutiqueInfolettre';
import { completer, lienWeb, texteSur, useCacherBadge, useLargeur, voile } from './communVitrine';

export interface SectionConfig { id: string; actif: boolean; ordre: number; label: string; }

export interface PlatMenu {
  nom: string;
  description: string;
  prix: string;
  photo: string;
  categorie: string;
  badge?: string;
  couleurBadge?: string;
  populaire?: boolean;
}

export interface AvisFoodTruck {
  texte: string;
  auteur: string;
  note: number;
  photo: string;
  date: string;
}

export interface PointFort { icone: string; titre: string; texte: string; }

export interface ConfigFoodTruck {
  nomCamion: string;
  tagline: string;
  sousTagline: string;
  description: string;
  descriptionAPropos: string;
  couleurPrimaire: string;   // orange
  couleurSecondaire: string; // jaune
  couleurFond: string;       // sombre
  couleurTexte: string;
  emplacementAujourdhui: string;
  horairesOuverture: { jour: string; heures: string; ouvert: boolean }[];
  photoHero: string;
  photoCamion: string;
  photoAPropos: string;
  stats: { valeur: string; label: string; icone: string }[];
  categoriesMenu: string[];
  plats: PlatMenu[];
  avis: AvisFoodTruck[];
  evenements: { titre: string; date: string; lieu: string; description: string }[];
  reseaux: { instagram?: string; facebook?: string; tiktok?: string };
  telephone: string;
  email: string;
  sections: SectionConfig[];
  etiquette: string; boutonMenuTexte: string; boutonTrouverTexte: string;
  emplacementSurtitre: string; emplacementTitre: string; lienCarteTexte: string; horairesTitre: string; suivezTexte: string; avertissementTexte: string;
  menuSurtitre: string; menuTitre: string; histoireSurtitre: string; histoireTitre: string; badgeAnnee: string; badgeTexte: string;
  points: PointFort[];
  evenementsSurtitre: string; evenementsTitre: string; avisSurtitre: string; avisTitre: string;
  contactSurtitre: string; contactTitre: string; reseauxTitre: string; formulaireTitre: string; messageExemple: string; formulaireBouton: string;
  succesTitre: string; succesTexte: string; piedTexte: string;
  vendeurId?: number;
}

export const CONFIG_FOODTRUCK_DEFAUT: ConfigFoodTruck = {
  nomCamion: 'Le Truck Fumant',
  tagline: 'Street Food.',
  sousTagline: 'Faite avec amour.',
  description: 'Le meilleur burger de la rue, préparé sur place avec des ingrédients locaux. Trouvez-nous chaque jour à un nouvel emplacement — suivez-nous!',
  descriptionAPropos: 'Depuis 2019, Le Truck Fumant sillonne les rues de Montréal pour vous offrir une expérience street food authentique. Tout est fait maison, des sauces aux pains briochés. On se voit dans la rue!',
  couleurPrimaire: '#ff6b00',
  couleurSecondaire: '#ffd700',
  couleurFond: '#0d0d0d',
  couleurTexte: '#f5f5f5',
  emplacementAujourdhui: '1234 rue Sainte-Catherine, Montréal, QC',
  horairesOuverture: [
    { jour: 'Lundi',    heures: 'Fermé',        ouvert: false },
    { jour: 'Mardi',    heures: '11h – 21h',    ouvert: true  },
    { jour: 'Mercredi', heures: '11h – 21h',    ouvert: true  },
    { jour: 'Jeudi',    heures: '11h – 22h',    ouvert: true  },
    { jour: 'Vendredi', heures: '11h – 23h',    ouvert: true  },
    { jour: 'Samedi',   heures: '10h – 23h',    ouvert: true  },
    { jour: 'Dimanche', heures: '10h – 20h',    ouvert: true  },
  ],
  photoHero: 'https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg?auto=compress&cs=tinysrgb&w=1600',
  photoCamion: 'https://images.pexels.com/photos/3219547/pexels-photo-3219547.jpeg?auto=compress&cs=tinysrgb&w=900',
  photoAPropos: 'https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg?auto=compress&cs=tinysrgb&w=900',
  stats: [
    { valeur: '500+', label: 'Burgers / semaine',  icone: '🍔' },
    { valeur: '4.9',  label: 'Note Google',         icone: '⭐' },
    { valeur: '5',    label: 'Ans sur la route',    icone: '🚚' },
    { valeur: '100%', label: 'Ingrédients locaux',  icone: '🌿' },
  ],
  categoriesMenu: ['Burgers', 'Frites', 'Hotdogs', 'Boissons', 'Desserts'],
  plats: [
    { nom: 'Le Classique Fumant', description: 'Boeuf Angus, cheddar fondu, laitue, tomate, oignons caramélisés, sauce secrète maison', prix: '14$', photo: 'https://images.pexels.com/photos/1639557/pexels-photo-1639557.jpeg?auto=compress&cs=tinysrgb&w=600', categorie: 'Burgers', badge: 'BEST-SELLER', couleurBadge: '#ff6b00', populaire: true },
    { nom: 'Le BBQ Smoky', description: 'Double boeuf, bacon fumé maison, sauce BBQ artisanale, coleslaw croustillant', prix: '17$', photo: 'https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg?auto=compress&cs=tinysrgb&w=600', categorie: 'Burgers', badge: 'NOUVEAU', couleurBadge: '#22c55e', populaire: false },
    { nom: 'Le Végé Boom', description: 'Galette de pois chiches maison, avocat, feta, tomates séchées, pesto basilic', prix: '13$', photo: 'https://images.pexels.com/photos/3219547/pexels-photo-3219547.jpeg?auto=compress&cs=tinysrgb&w=600', categorie: 'Burgers', populaire: false },
    { nom: 'Frites Fumantes', description: 'Frites maison coupe épaisse, assaisonnement paprika-ail, mayo truffe', prix: '7$', photo: 'https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg?auto=compress&cs=tinysrgb&w=600', categorie: 'Frites', badge: 'INCONTOURNABLE', couleurBadge: '#ffd700', populaire: true },
    { nom: 'Poutine du Truck', description: 'Frites maison, fromage en grains frais, sauce brune au beurre brun', prix: '11$', photo: 'https://images.pexels.com/photos/1639557/pexels-photo-1639557.jpeg?auto=compress&cs=tinysrgb&w=600', categorie: 'Frites', populaire: false },
    { nom: 'Hot-Dog Montréalais', description: 'Saucisse fumée, moutarde jaune, choucroute maison, relish maison', prix: '9$', photo: 'https://images.pexels.com/photos/3219547/pexels-photo-3219547.jpeg?auto=compress&cs=tinysrgb&w=600', categorie: 'Hotdogs', populaire: false },
    { nom: 'Limonade Gingembre', description: 'Limonade maison pressée, gingembre frais, menthe, sirop érable', prix: '5$', photo: 'https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg?auto=compress&cs=tinysrgb&w=600', categorie: 'Boissons', populaire: false },
    { nom: 'Milkshake Fumant', description: 'Lait entier, glace artisanale, sirop maison, chantilly fraîche', prix: '8$', photo: 'https://images.pexels.com/photos/1639557/pexels-photo-1639557.jpeg?auto=compress&cs=tinysrgb&w=600', categorie: 'Desserts', badge: 'COUP DE COEUR', couleurBadge: '#e91e8c', populaire: true },
  ],
  avis: [
    { texte: 'Le meilleur burger de Montréal, sans hésitation. La sauce secrète est à tomber. Je les suis partout!', auteur: 'Jean-François B.', note: 5, photo: 'https://images.pexels.com/photos/3763188/pexels-photo-3763188.jpeg?auto=compress&cs=tinysrgb&w=200', date: 'Il y a 2 jours' },
    { texte: 'Trouvé par hasard un vendredi soir. File de 20 personnes — ça valait LARGEMENT l\'attente. La poutine est divine!', auteur: 'Marie-Claude T.', note: 5, photo: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=200', date: 'Il y a 1 semaine' },
    { texte: 'Les frites fumantes + le classique = combo parfait. Les prix sont très raisonnables pour la qualité. À bientôt!', auteur: 'Patrick L.', note: 5, photo: 'https://images.pexels.com/photos/5668858/pexels-photo-5668858.jpeg?auto=compress&cs=tinysrgb&w=200', date: 'Il y a 3 jours' },
  ],
  evenements: [
    { titre: 'Festival Rue Sainte-Catherine', date: '21 juin 2027', lieu: 'Rue Sainte-Catherine, Montréal', description: 'On sera présents toute la journée pour la Fête de la Musique! Spécial burger du jour.' },
    { titre: 'Marché des Fermiers Atwater', date: 'Tous les samedis', lieu: 'Marché Atwater, Montréal', description: 'Retrouvez-nous chaque samedi matin au marché Atwater de 9h à 14h.' },
    { titre: 'Food Truck Rally MTL', date: '12 juillet 2027', lieu: 'Vieux-Port de Montréal', description: 'Le grand rassemblement des meilleurs food trucks de la ville. On vous y attend!' },
  ],
  reseaux: { instagram: '#', facebook: '#', tiktok: '#' },
  telephone: '(514) 555-0742',
  email: 'bonjour@letruckfumant.ca',
  sections: [
    { id: 'hero',        actif: true, ordre: 1,  label: 'Hero + Camion animé'       },
    { id: 'emplacement', actif: true, ordre: 2,  label: 'Emplacement du jour'       },
    { id: 'stats',       actif: true, ordre: 3,  label: 'Chiffres clés'             },
    { id: 'menu',        actif: true, ordre: 4,  label: 'Notre menu'                },
    { id: 'apropos',     actif: true, ordre: 5,  label: 'Notre histoire'            },
    { id: 'evenements',  actif: true, ordre: 6,  label: 'Événements & Présences'    },
    { id: 'avis',        actif: true, ordre: 7,  label: 'Avis clients'              },
    { id: 'contact',     actif: true, ordre: 8,  label: 'Contact & Réseaux'        },
  ],

  // Textes des sections
  etiquette: 'Food Truck',
  boutonMenuTexte: '🍔 Voir le menu',
  boutonTrouverTexte: '📍 Nous trouver',
  emplacementSurtitre: 'On est où?',
  emplacementTitre: 'Notre emplacement du jour',
  lienCarteTexte: 'Ouvrir dans Google Maps →',
  horairesTitre: 'Nos horaires',
  suivezTexte: '📲 Suivez-nous pour les updates!',
  avertissementTexte: "L'emplacement peut varier selon les événements",
  menuSurtitre: 'Notre carte',
  menuTitre: 'Le menu du truck',
  histoireSurtitre: 'Notre histoire',
  histoireTitre: 'La passion dans chaque burger',
  badgeAnnee: '2019',
  badgeTexte: 'Sur la route',
  points: [
    { icone: '🌿', titre: '100% Local', texte: 'Ingrédients de producteurs québécois' },
    { icone: '🔥', titre: 'Fait Maison', texte: 'Sauces, pains, condiments — tout est préparé sur place' },
    { icone: '🚚', titre: 'Toujours en mouvement', texte: 'Suivez-nous sur les réseaux pour notre emplacement du jour' },
  ],
  evenementsSurtitre: 'Agenda',
  evenementsTitre: 'Où nous retrouver',
  avisSurtitre: 'Témoignages',
  avisTitre: "Ce qu'ils en pensent",
  contactSurtitre: 'Contact',
  contactTitre: 'Restons en contact',
  reseauxTitre: 'Suivez le truck!',
  formulaireTitre: 'Nous écrire',
  messageExemple: 'Commande spéciale, événement privé, collaboration...',
  formulaireBouton: '🍔 Envoyer',
  succesTitre: 'Message envoyé!',
  succesTexte: 'On vous répond dès que possible!',
  piedTexte: '🚚 Fait avec feu & passion',
};

// ─── LECTURE DES RÉGLAGES ─────────────────────────────────────────────────────

const chaine = (v: any, def = '') => (typeof v === 'string' ? v : def);
const objets = (l: any[]) => l.filter(x => x && typeof x === 'object');

export function completerFoodTruck(c: any): ConfigFoodTruck {
  const r = completer(CONFIG_FOODTRUCK_DEFAUT, c);
  const connues = CONFIG_FOODTRUCK_DEFAUT.sections;
  const gardees = objets(r.sections).filter(s => connues.some(k => k.id === s.id));
  const sections = [
    ...gardees.map((s: any) => ({ id: s.id, actif: s.actif !== false, ordre: Number(s.ordre) || 0, label: connues.find(k => k.id === s.id)!.label })),
    ...connues.filter(k => !gardees.some((s: any) => s.id === k.id)),
  ];
  const jours = objets(r.horairesOuverture);
  return {
    ...r,
    sections,
    // toujours les 7 jours, dans l'ordre
    horairesOuverture: CONFIG_FOODTRUCK_DEFAUT.horairesOuverture.map(d => {
      const h: any = jours.find((x: any) => x.jour === d.jour);
      return h ? { jour: d.jour, heures: chaine(h.heures), ouvert: h.ouvert === true } : d;
    }),
    stats: objets(r.stats).map(s => ({ icone: chaine(s.icone), valeur: chaine(s.valeur), label: chaine(s.label) })),
    categoriesMenu: r.categoriesMenu.filter((x: any) => typeof x === 'string'),
    plats: objets(r.plats).map(p => ({
      nom: chaine(p.nom), description: chaine(p.description), prix: chaine(p.prix), photo: chaine(p.photo), categorie: chaine(p.categorie),
      badge: chaine(p.badge), couleurBadge: chaine(p.couleurBadge), populaire: p.populaire === true,
    })),
    avis: objets(r.avis).map(a => ({ texte: chaine(a.texte), auteur: chaine(a.auteur), note: Math.max(1, Math.min(5, Math.round(Number(a.note) || 5))), photo: chaine(a.photo), date: chaine(a.date) })),
    evenements: objets(r.evenements).map(e => ({ titre: chaine(e.titre), date: chaine(e.date), lieu: chaine(e.lieu), description: chaine(e.description) })),
    points: objets(r.points).map(p => ({ icone: chaine(p.icone), titre: chaine(p.titre), texte: chaine(p.texte) })),
  };
}

// config.foodtruck, sinon les anciens réglages enregistrés directement à la racine
export function lireConfigFoodTruck(config: any) {
  if (config?.foodtruck) return config.foodtruck;
  return typeof config?.nomCamion === 'string' ? config : undefined;
}

// ─── OUVERT / FERMÉ (heure du Québec) ─────────────────────────────────────────

const JOURS = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];

function maintenantQuebec(date: Date) {
  try {
    const p = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Toronto', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(date);
    const v = (t: string) => p.find(x => x.type === t)?.value || '';
    const jour = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(v('weekday'));
    if (jour >= 0) return { jour, minutes: (Number(v('hour')) % 24) * 60 + Number(v('minute')) };
  } catch { /* navigateur sans fuseaux : heure locale */ }
  return { jour: date.getDay(), minutes: date.getHours() * 60 + date.getMinutes() };
}

// « 11h – 21h », « 11h30-21h », « 18h à 2h »
function plage(heures: string): [number, number] | null {
  const m = heures.match(/(\d{1,2})\s*[h:]\s*(\d{2})?\s*(?:–|—|-|à)\s*(\d{1,2})\s*[h:]\s*(\d{2})?/i);
  return m ? [Number(m[1]) * 60 + Number(m[2] || 0), Number(m[3]) * 60 + Number(m[4] || 0)] : null;
}

export function statutOuverture(horaires: ConfigFoodTruck['horairesOuverture'], date = new Date()) {
  const { jour, minutes } = maintenantQuebec(date);
  const duJour = (n: number) => horaires.find(h => h.jour === JOURS[n]);
  // la veille peut déborder après minuit
  const veille = duJour((jour + 6) % 7);
  const pv = veille?.ouvert ? plage(veille.heures) : null;
  if (veille && pv && pv[1] <= pv[0] && minutes <= pv[1]) return { ouvert: true, heures: veille.heures, jour: JOURS[jour] };
  const h = duJour(jour);
  const p = h?.ouvert ? plage(h.heures) : null;
  const ouvert = !!p && minutes >= p[0] && (p[1] <= p[0] || minutes <= p[1]);
  return { ouvert, heures: ouvert ? h!.heures : '', jour: JOURS[jour] };
}

// ─── HELPERS ──────────────────────────────────────────────────────────────────

const BEBAS = "'Bebas Neue', Impact, cursive";
const POPPINS = "'Poppins', system-ui, sans-serif";
const encre = (fond: string) => (texteSur(fond) === '#fff' ? '#ffffff' : '#111111');
const fondImage = (url: string) => (url ? `url("${url.replace(/["\\\n\r]/g, encodeURIComponent)}")` : undefined);
const cacherSiCassee = (e: React.SyntheticEvent<HTMLImageElement>) => { e.currentTarget.style.visibility = 'hidden'; };
const abrege = (t: string, n: number) => (t.length > n ? `${t.slice(0, n)}...` : t);

function useScrollReveal(racine: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const el = racine.current;
    if (!el) return;
    const caches = Array.from(el.querySelectorAll('.vft-rev:not(.vft-vu)'));
    if (typeof IntersectionObserver === 'undefined') { caches.forEach(x => x.classList.add('vft-vu')); return; }
    const obs = new IntersectionObserver(
      entrees => entrees.forEach(e => { if (e.isIntersecting) { e.target.classList.add('vft-vu'); obs.unobserve(e.target); } }),
      { threshold: 0.05 }
    );
    caches.forEach(x => obs.observe(x));
    return () => obs.disconnect();
  });
}

// ─── CAMION SVG ───────────────────────────────────────────────────────────────

function CamionSVG({ cp, cs, texte }: { cp: string; cs: string; texte: string }) {
  return (
    <div style={{ position: 'absolute', bottom: 80, left: 0, width: '100%', pointerEvents: 'none', overflow: 'hidden', height: 160 }}>
      {/* Flammes sous le camion */}
      <div style={{ position: 'absolute', bottom: 40, left: '20%', display: 'flex', gap: 6 }}>
        {[1,2,3,4,5].map((_, i) => (
          <div key={i} style={{
            width: 12 + i * 4, height: 24 + i * 4,
            background: `linear-gradient(to top, #ff4400, #ff8800, ${cs})`,
            borderRadius: '50% 50% 20% 20%',
            animation: `vft-flamme ${0.4 + i * 0.1}s ${i * 0.05}s ease-in-out infinite`,
            transformOrigin: 'bottom center',
            opacity: 0.85,
          }} />
        ))}
      </div>

      {/* Camion animé */}
      <div style={{ animation: 'vft-roule 18s linear infinite', position: 'absolute', bottom: 28, left: 0 }}>
        <svg width="280" height="120" viewBox="0 0 280 120" fill="none">
          {/* Corps principal */}
          <rect x="40" y="20" width="200" height="75" rx="8" fill={cp} />
          {/* Toit */}
          <rect x="60" y="8" width="140" height="20" rx="6" fill={cp} />
          {/* Fenêtre service */}
          <rect x="150" y="28" width="70" height="45" rx="4" fill="#1a1a1a" opacity="0.8" />
          <rect x="155" y="33" width="60" height="35" rx="3" fill="#2a2a2a" />
          {/* Cabine */}
          <rect x="40" y="30" width="90" height="55" rx="6" fill={cp} />
          <rect x="48" y="38" width="55" height="38" rx="4" fill="#87CEEB" opacity="0.7" />
          {/* Texte sur camion */}
          <text x="155" y="68" fontFamily="Bebas Neue, sans-serif" fontSize="13" fill={cs} fontWeight="bold" textAnchor="middle">{texte.toUpperCase()}</text>
          {/* Roues */}
          <circle cx="90" cy="96" r="22" fill="#222" />
          <circle cx="90" cy="96" r="14" fill="#444" />
          <circle cx="90" cy="96" r="5" fill={cs} />
          <circle cx="200" cy="96" r="22" fill="#222" />
          <circle cx="200" cy="96" r="14" fill="#444" />
          <circle cx="200" cy="96" r="5" fill={cs} />
          {/* Détails roues rayons */}
          {[0,60,120,180,240,300].map((deg, i) => (
            <line key={i} x1="90" y1="96"
              x2={90 + 12 * Math.cos(deg * Math.PI/180)}
              y2={96 + 12 * Math.sin(deg * Math.PI/180)}
              stroke="#666" strokeWidth="2" />
          ))}
          {[0,60,120,180,240,300].map((deg, i) => (
            <line key={i} x1="200" y1="96"
              x2={200 + 12 * Math.cos(deg * Math.PI/180)}
              y2={96 + 12 * Math.sin(deg * Math.PI/180)}
              stroke="#666" strokeWidth="2" />
          ))}
          {/* Pare-chocs */}
          <rect x="20" y="75" width="25" height="8" rx="2" fill="#333" />
          <rect x="235" y="75" width="25" height="8" rx="2" fill="#333" />
          {/* Tuyau échappement */}
          <rect x="22" y="55" width="6" height="25" rx="3" fill="#555" />
          <circle cx="25" cy="50" r="5" fill="#444" />
        </svg>

        {/* Fumée */}
        {[0,1,2].map(i => (
          <div key={i} style={{
            position: 'absolute', top: -10 - i * 5, left: 22 + i * 3,
            width: 12 + i * 4, height: 12 + i * 4,
            background: 'rgba(200,200,200,0.5)',
            borderRadius: '50%',
            animation: `vft-fumee ${1 + i * 0.3}s ${i * 0.2}s ease-out infinite`,
          }} />
        ))}
      </div>

      {/* Route */}
      <div style={{ position: 'absolute', bottom: 20, left: 0, right: 0, height: 28, background: '#1a1a1a', borderTop: '3px solid #333' }}>
        <div style={{ position: 'absolute', top: '50%', left: 0, right: 0, height: 4, display: 'flex', gap: 40, transform: 'translateY(-50%)', overflow: 'hidden' }}>
          {Array.from({length: 12}).map((_, i) => (
            <div key={i} style={{ width: 60, height: 4, background: '#ffd700', opacity: 0.5, flexShrink: 0 }} />
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── CARTE DE PLAT (se retourne au survol, ou au toucher) ─────────────────────

function CartePlat({ p, cp, cs }: { p: PlatMenu; cp: string; cs: string }) {
  const [retournee, setRetournee] = useState(false);
  const basculer = () => setRetournee(v => !v);
  const surCp = encre(cp);
  return (
    <div className={`vft-flip${retournee ? ' vft-retournee' : ''}`} role="button" tabIndex={0} aria-pressed={retournee} aria-label={p.nom}
      onClick={basculer} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); basculer(); } }}
      style={{ height: 300, cursor: 'pointer' }}>
      <div className="vft-flip-dedans">
        <div className="vft-face" style={{ border: `2px solid ${p.populaire ? cp : 'rgba(128,128,128,.2)'}`, boxShadow: p.populaire ? `0 0 30px ${voile(cp, '30')}` : 'none', background: '#0d0d0d', display: 'flex', flexDirection: 'column' }}>
          <div style={{ height: '62%', flexShrink: 0 }}>
            {p.photo && <img src={p.photo} alt={p.nom} loading="lazy" onError={cacherSiCassee} style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(.75)' }} />}
          </div>
          {p.badge && <div style={{ position: 'absolute', top: 12, left: 12, maxWidth: '55%', background: p.couleurBadge || cp, color: '#fff', fontSize: 9, fontWeight: 800, padding: '4px 10px', borderRadius: 3, letterSpacing: '0.1em' }}>{p.badge}</div>}
          {p.prix && <div style={{ position: 'absolute', top: 12, right: 12, background: 'rgba(0,0,0,.8)', color: cs, fontSize: 16, fontFamily: BEBAS, padding: '4px 12px', letterSpacing: '0.05em', borderRadius: 4 }}>{p.prix}</div>}
          <div style={{ padding: '12px 18px', minWidth: 0 }}>
            <h3 style={{ fontSize: 15, fontWeight: 700, color: '#fff', marginBottom: 4, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.nom}</h3>
            <p style={{ fontSize: 11, color: 'rgba(255,255,255,.45)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{abrege(p.description, 60)}</p>
          </div>
          <div style={{ position: 'absolute', bottom: 8, right: 10, fontSize: 9, color: cp, opacity: 0.7 }}>
            <span className="vft-survol">Survoler pour détails →</span><span className="vft-toucher">Toucher pour détails →</span>
          </div>
        </div>
        <div className="vft-face vft-dos" style={{ background: cp, color: surCp }}>
          <div style={{ margin: 'auto', textAlign: 'center', width: '100%' }}>
            <p style={{ fontFamily: BEBAS, fontSize: 32, letterSpacing: '0.05em', marginBottom: 10, lineHeight: 1.05 }}>{p.nom}</p>
            <p style={{ fontSize: 13, lineHeight: 1.6, marginBottom: 14 }}>{p.description}</p>
            <div style={{ fontFamily: BEBAS, fontSize: 44, color: cs, letterSpacing: '0.05em', lineHeight: 1 }}>{p.prix}</div>
            <div style={{ marginTop: 8, fontSize: 10, opacity: 0.7, textTransform: 'uppercase', letterSpacing: '0.1em' }}>{p.categorie}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── COMPOSANT PRINCIPAL ──────────────────────────────────────────────────────

type Vue = 'accueil' | 'menu' | 'contact';

export interface TemplateFoodTruckProps extends PropsReservationVitrine {
  config?: any;
  vendeurId?: number | string;
  pubActive?: boolean;
  isPreview?: boolean;
}

export default function TemplateFoodTruck({ config: configProp, vendeurId, pubActive, isPreview, siteId, reservationActive, abonnementActif }: TemplateFoodTruckProps) {
  const config = completerFoodTruck(configProp);
  const vid = Number(vendeurId || 0);
  const cp = config.couleurPrimaire;
  const cs = config.couleurSecondaire;
  const cf = config.couleurFond;
  const txt = encre(cf);
  const sombre = txt === '#ffffff';
  const alt = sombre ? '#0f0f0f' : '#ffffff'; // fond des sections en alternance
  const surCp = encre(cp);
  const doux = voile(txt, '99');
  const pale = voile(txt, '66');
  const ligne = voile(txt, '14');
  const carteFond = voile(txt, '0a');

  const [vue, setVue] = useState<Vue>('accueil');
  const [menuOuvert, setMenuOuvert] = useState(false);
  const [categorie, setCategorie] = useState('Tous');
  const [, setMinute] = useState(0);
  const { racine, largeur } = useLargeur();
  const isMobile = largeur < 900;
  const petit = largeur < 600;
  const cacherBadge = useCacherBadge(vid);
  useScrollReveal(racine);
  const minuterie = useRef(0);
  useEffect(() => { minuterie.current = window.setInterval(() => setMinute(m => m + 1), 60000); return () => window.clearInterval(minuterie.current); }, []);

  const statut = statutOuverture(config.horairesOuverture);
  const avecResa = !!reservationActive && !!siteId;
  const avecAbo = !!abonnementActif && !!siteId;
  const active = (id: string) => config.sections.some(s => s.id === id && s.actif);

  const aller = (v: Vue) => {
    setMenuOuvert(false); setVue(v);
    if (isPreview) racine.current?.scrollIntoView({ block: 'start' });
    else window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const defilerVers = (id: string) => setTimeout(() => racine.current?.querySelector(`#${id}`)?.scrollIntoView({ behavior: 'smooth' }), 60);
  const versAccueil = (id: string) => { setMenuOuvert(false); setVue('accueil'); defilerVers(id); };

  const adresse = config.emplacementAujourdhui.trim();
  const adresseCodee = encodeURIComponent(adresse);
  const nousTrouver = () => {
    if (active('emplacement')) versAccueil('vft-emplacement');
    else if (adresse) window.open(`https://maps.google.com/?q=${adresseCodee}`, '_blank', 'noopener');
  };

  const liens: { nom: string; ici: boolean; clic: () => void }[] = [
    { nom: 'Accueil', ici: vue === 'accueil', clic: () => aller('accueil') },
    { nom: 'Menu', ici: vue === 'menu', clic: () => aller('menu') },
    { nom: 'Contact', ici: vue === 'contact', clic: () => aller('contact') },
    ...(avecResa ? [{ nom: 'Réserver', ici: false, clic: () => versAccueil('vft-reserver') }] : []),
    ...(avecAbo ? [{ nom: 'Abonnements', ici: false, clic: () => versAccueil('vft-abonnements') }] : []),
  ];
  const avecMenu = largeur < (avecResa || avecAbo ? 960 : 860);

  const dedans: React.CSSProperties = { maxWidth: 1320, margin: '0 auto' };
  const marge: React.CSSProperties = { padding: isMobile ? '60px 20px' : '100px 48px' };
  const taille = (min: number, part: number, max: number) => Math.round(Math.max(min, Math.min(max, largeur * part)));
  const surtitre: React.CSSProperties = { fontSize: 11, fontWeight: 700, color: cp, letterSpacing: '0.25em', textTransform: 'uppercase', marginBottom: 12 };
  const titre = (t: number): React.CSSProperties => ({ fontFamily: BEBAS, fontSize: t, color: txt, letterSpacing: '0.03em', lineHeight: 1 });
  const themeAddon = { primary: cp, bg: cf, cardBg: alt, border: ligne, text: txt, textDim: doux, fontTitre: BEBAS, fontTexte: POPPINS };

  const badge = (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: statut.ouvert ? 'rgba(34,197,94,.15)' : 'rgba(239,68,68,.15)', border: `1px solid ${statut.ouvert ? '#22c55e' : '#ef4444'}`, borderRadius: 20, padding: '6px 14px' }}>
      <span style={{ width: 8, height: 8, borderRadius: '50%', background: statut.ouvert ? '#22c55e' : '#ef4444', animation: statut.ouvert ? 'vft-pulse 2s infinite' : 'none', flexShrink: 0 }} />
      <span style={{ fontFamily: POPPINS, fontSize: 12, fontWeight: 700, color: statut.ouvert ? '#22c55e' : '#ef4444' }}>
        {statut.ouvert ? `🟢 Ouvert · ${statut.heures}` : '🔴 Fermé'}
      </span>
    </div>
  );

  // ── Hero ──
  const motLong = Math.max(1, ...`${config.tagline} ${config.sousTagline}`.split(/\s+/).map(m => m.length));
  const placeTitre = Math.min(largeur - (isMobile ? 40 : 96), 680);
  const plafond = Math.floor(placeTitre / (motLong * 0.55));
  const grandTitre = (t: number): React.CSSProperties => ({ fontFamily: BEBAS, fontSize: Math.max(28, Math.min(t, plafond)), lineHeight: 0.88, letterSpacing: '0.02em' });
  const hero = (
    <section style={{ background: cf, minHeight: isPreview ? 700 : 'calc(100vh - 65px)', position: 'relative', overflow: 'hidden', display: 'flex', alignItems: 'center' }}>
      <div style={{ position: 'absolute', inset: 0, backgroundImage: fondImage(config.photoHero), backgroundSize: 'cover', backgroundPosition: 'center', ...(sombre ? { filter: 'brightness(0.15)' } : { opacity: 0.2 }) }} />
      <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(135deg, ${voile(cf, 'f0')} 0%, ${voile(cf, '99')} 50%, transparent 100%)` }} />
      <CamionSVG cp={cp} cs={cs} texte={config.etiquette} />
      <div style={{ ...dedans, position: 'relative', padding: isMobile ? '48px 20px 250px' : '60px 48px 260px', zIndex: 2 }}>
        <div style={{ maxWidth: 680 }}>
          <div style={{ marginBottom: 20, animation: 'vft-monte .6s ease both' }}>{badge}</div>
          <h1 style={{ ...grandTitre(taille(72, 0.12, 150)), color: txt, marginBottom: 6, animation: 'vft-monte .7s .1s ease both' }}>{config.tagline}</h1>
          <h2 style={{ ...grandTitre(taille(60, 0.1, 130)), marginBottom: 28, animation: 'vft-monte .7s .15s ease both', background: `linear-gradient(90deg,${cp},${cs})`, WebkitBackgroundClip: 'text', backgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{config.sousTagline}</h2>
          <p style={{ fontSize: 15, color: voile(txt, 'a6'), lineHeight: 1.9, maxWidth: 520, marginBottom: 40, animation: 'vft-monte .7s .2s ease both' }}>{config.description}</p>
          <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', animation: 'vft-monte .7s .3s ease both' }}>
            <button type="button" className="vft-btn" onClick={() => aller('menu')}>{config.boutonMenuTexte}</button>
            <button type="button" className="vft-contour" onClick={nousTrouver}>{config.boutonTrouverTexte}</button>
          </div>
          <div style={{ display: 'flex', gap: petit ? 20 : 32, marginTop: 48, flexWrap: 'wrap', animation: 'vft-monte .7s .4s ease both' }}>
            {config.stats.map((s, i) => (
              <div key={i}>
                <p style={{ fontFamily: BEBAS, fontSize: 32, color: i % 2 === 0 ? cp : cs, lineHeight: 1 }}>{s.valeur}</p>
                <p style={{ fontSize: 10, color: pale, letterSpacing: '0.1em', textTransform: 'uppercase' }}>{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );

  // ── Emplacement ──
  const emplacement = (
    <section id="vft-emplacement" style={{ ...marge, background: alt }}>
      <div className="vft-rev" style={dedans}>
        <div style={{ textAlign: 'center', marginBottom: 56 }}>
          <p style={surtitre}>{config.emplacementSurtitre}</p>
          <h2 style={{ ...titre(taille(40, 0.06, 80)), marginBottom: 16 }}>{config.emplacementTitre}</h2>
          {adresse && (
            <>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 12, maxWidth: '100%', background: voile(cp, '15'), border: `2px solid ${voile(cp, '40')}`, borderRadius: 8, padding: petit ? '12px 14px' : '14px 24px', marginBottom: 8 }}>
                <span style={{ fontSize: 24 }}>📍</span>
                <span style={{ fontSize: petit ? 14 : 16, fontWeight: 700, color: txt, minWidth: 0 }}>{config.emplacementAujourdhui}</span>
              </div>
              <div style={{ marginTop: 12 }}>
                <a href={`https://maps.google.com/?q=${adresseCodee}`} target="_blank" rel="noopener noreferrer" style={{ fontSize: 12, color: cp, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', textDecoration: 'none' }}>{config.lienCarteTexte}</a>
              </div>
            </>
          )}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: isMobile || !adresse ? 'minmax(0, 1fr)' : 'minmax(0, 1.4fr) minmax(0, 1fr)', gap: 32 }}>
          {adresse && (
            <div style={{ height: isMobile ? 300 : 'auto', minHeight: isMobile ? 0 : 420, overflow: 'hidden', border: `2px solid ${voile(cp, '30')}`, borderRadius: 8, display: 'flex' }}>
              <iframe src={`https://maps.google.com/maps?q=${adresseCodee}&t=&z=15&ie=UTF8&iwloc=&output=embed`} width="100%" height="100%" style={{ border: 0, display: 'block', flex: 1, filter: sombre ? 'invert(90%) hue-rotate(180deg)' : 'none' }} allowFullScreen loading="lazy" referrerPolicy="no-referrer-when-downgrade" title="Emplacement" />
            </div>
          )}
          <div style={{ background: carteFond, border: `1px solid ${ligne}`, borderRadius: 8, padding: petit ? '22px 18px' : '28px 24px' }}>
            <p style={{ ...titre(28), marginBottom: 20 }}>{config.horairesTitre}</p>
            {config.horairesOuverture.map((h, i) => {
              const ici = h.jour === statut.jour;
              return (
                <div key={h.jour} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, borderBottom: i < config.horairesOuverture.length - 1 ? `1px solid ${ligne}` : 'none', background: ici ? voile(cp, '10') : 'transparent', margin: ici ? '0 -12px' : 0, padding: ici ? '10px 12px' : '10px 0', borderRadius: ici ? 6 : 0, fontSize: 13, fontWeight: ici ? 700 : 400 }}>
                  <span style={{ color: ici ? txt : doux }}>{ici && <span style={{ color: cp, marginRight: 6 }}>▶</span>}{h.jour}</span>
                  <span style={{ color: h.ouvert ? (ici ? (sombre ? cs : txt) : voile(txt, 'b3')) : '#ef4444', textAlign: 'right' }}>{h.ouvert ? h.heures : 'Fermé'}</span>
                </div>
              );
            })}
            <div style={{ marginTop: 20, padding: 12, background: voile(cp, '15'), borderRadius: 6, textAlign: 'center', fontSize: 11 }}>
              <p style={{ color: cp, fontWeight: 700, marginBottom: 4 }}>{config.suivezTexte}</p>
              <p style={{ color: pale }}>{config.avertissementTexte}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );

  // ── Chiffres clés ──
  const nbCol = Math.min(config.stats.length, isMobile ? 2 : 4);
  const stats = config.stats.length > 0 && (
    <section style={{ background: cp, color: surCp }}>
      <div className="vft-rev" style={{ ...dedans, display: 'grid', gridTemplateColumns: `repeat(${nbCol}, minmax(0, 1fr))` }}>
        {config.stats.map((s, i) => (
          <div key={i} style={{ padding: petit ? '36px 12px' : '48px 24px', textAlign: 'center', borderRight: (i + 1) % nbCol ? `1px solid ${voile(surCp, '33')}` : 'none' }}>
            <div style={{ fontSize: 36, marginBottom: 10, animation: `vft-flotte 3s ${i * 0.5}s ease-in-out infinite` }}>{s.icone}</div>
            <p style={{ fontFamily: BEBAS, fontSize: taille(44, 0.05, 64), lineHeight: 1, marginBottom: 6, textShadow: '0 2px 8px rgba(0,0,0,.2)' }}>{s.valeur}</p>
            <p style={{ fontSize: 11, opacity: 0.85, letterSpacing: '0.1em', textTransform: 'uppercase', fontWeight: 700 }}>{s.label}</p>
          </div>
        ))}
      </div>
    </section>
  );

  // ── Menu ──
  const categories = config.categoriesMenu.filter(c => c.trim());
  const cat = categories.includes(categorie) ? categorie : 'Tous';
  const menu = config.plats.length > 0 && (
    <section style={{ ...marge, background: cf }}>
      <div className="vft-rev" style={dedans}>
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <p style={surtitre}>{config.menuSurtitre}</p>
          <h2 style={titre(taille(40, 0.06, 80))}>{config.menuTitre}</h2>
          <div style={{ height: 4, width: 60, background: `linear-gradient(90deg,${cp},${cs})`, margin: '16px auto 0', borderRadius: 2 }} />
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center', marginBottom: 40 }}>
          {['Tous', ...categories].map((c, i) => (
            <button key={`${c}-${i}`} type="button" aria-pressed={cat === c} onClick={() => setCategorie(c)} style={{ padding: '8px 20px', borderRadius: 20, cursor: 'pointer', fontFamily: POPPINS, fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', background: cat === c ? cp : voile(txt, '0f'), color: cat === c ? surCp : voile(txt, '80'), border: `1px solid ${cat === c ? cp : voile(txt, '1a')}`, transition: 'all .25s' }}>{c}</button>
          ))}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(300px, 100%), 1fr))', gap: 24 }}>
          {config.plats.filter(p => cat === 'Tous' || p.categorie === cat).map((p, i) => <CartePlat key={`${cat}-${i}-${p.nom}`} p={p} cp={cp} cs={cs} />)}
        </div>
      </div>
    </section>
  );

  // ── Notre histoire ──
  const apropos = (
    <section style={{ ...marge, background: alt, overflow: 'hidden' }}>
      <div style={{ ...dedans, display: 'grid', gridTemplateColumns: isMobile ? 'minmax(0, 1fr)' : 'repeat(2, minmax(0, 1fr))', gap: isMobile ? 52 : 80, alignItems: 'center' }}>
        <div className="vft-rev vft-g" style={{ position: 'relative', marginRight: isMobile ? 20 : 0 }}>
          <div style={{ height: isMobile ? 320 : 480, overflow: 'hidden', border: `3px solid ${voile(cp, '40')}`, borderRadius: 4 }}>
            {config.photoCamion && <img className="vft-zoom" src={config.photoCamion} alt="" loading="lazy" onError={cacherSiCassee} style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(.8)' }} />}
          </div>
          {(config.badgeAnnee || config.badgeTexte) && (
            <div style={{ position: 'absolute', bottom: -20, right: -20, width: 100, height: 100, borderRadius: '50%', background: `linear-gradient(135deg,${cp},${cs})`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', boxShadow: `0 8px 30px ${voile(cp, '60')}`, color: '#fff' }}>
              <p style={{ fontFamily: BEBAS, fontSize: 28, lineHeight: 1 }}>{config.badgeAnnee}</p>
              <p style={{ fontSize: 8, opacity: 0.85, textTransform: 'uppercase', letterSpacing: '0.1em', padding: '0 6px' }}>{config.badgeTexte}</p>
            </div>
          )}
        </div>
        <div className="vft-rev vft-d">
          <p style={{ ...surtitre, marginBottom: 14 }}>{config.histoireSurtitre}</p>
          <h2 style={{ ...titre(taille(40, 0.05, 70)), marginBottom: 24 }}>{config.histoireTitre}</h2>
          <p style={{ fontSize: 15, color: doux, lineHeight: 1.9, marginBottom: 32 }}>{config.descriptionAPropos}</p>
          {config.points.map((p, i) => (
            <div key={i} style={{ display: 'flex', gap: 14, marginBottom: 18 }}>
              <span style={{ fontSize: 22, flexShrink: 0 }}>{p.icone}</span>
              <div style={{ minWidth: 0 }}>
                <p style={{ fontSize: 14, fontWeight: 700, marginBottom: 2 }}>{p.titre}</p>
                <p style={{ fontSize: 12, color: pale }}>{p.texte}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );

  // ── Événements ──
  const evenements = config.evenements.length > 0 && (
    <section style={{ ...marge, background: cf }}>
      <div className="vft-rev" style={dedans}>
        <div style={{ marginBottom: 48 }}>
          <p style={surtitre}>{config.evenementsSurtitre}</p>
          <h2 style={titre(taille(40, 0.06, 80))}>{config.evenementsTitre}</h2>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {config.evenements.map((ev, i) => (
            <div key={i} className="vft-evenement" style={{ display: 'grid', gridTemplateColumns: petit ? 'minmax(0, 1fr)' : '140px minmax(0, 1fr)', background: carteFond, border: `1px solid ${ligne}`, borderRadius: 8, overflow: 'hidden' }}>
              <div style={{ background: `linear-gradient(135deg,${cp},${cs})`, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: petit ? 12 : 20 }}>
                <p style={{ fontFamily: BEBAS, fontSize: petit ? 16 : 13, color: '#fff', letterSpacing: '0.1em', textTransform: 'uppercase', textAlign: 'center' }}>{ev.date}</p>
              </div>
              <div style={{ padding: '20px 24px' }}>
                <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 6 }}>{ev.titre}</h3>
                {ev.lieu && <p style={{ fontSize: 12, color: cp, fontWeight: 600, marginBottom: 8 }}>📍 {ev.lieu}</p>}
                <p style={{ fontSize: 13, color: voile(txt, '80'), lineHeight: 1.6 }}>{ev.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );

  // ── Avis ──
  const avis = config.avis.length > 0 && (
    <section style={{ ...marge, background: alt }}>
      <div className="vft-rev" style={dedans}>
        <div style={{ textAlign: 'center', marginBottom: 52 }}>
          <p style={surtitre}>{config.avisSurtitre}</p>
          <h2 style={titre(taille(40, 0.06, 80))}>{config.avisTitre}</h2>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${isMobile ? 1 : Math.min(config.avis.length, 3)}, minmax(0, 1fr))`, gap: 20 }}>
          {config.avis.map((a, i) => (
            <div key={i} className="vft-avis" style={{ background: carteFond, border: `2px solid ${i === 0 ? cp : ligne}`, borderTop: `4px solid ${i % 2 === 0 ? cp : cs}`, borderRadius: 8, padding: '28px 24px' }}>
              <div style={{ display: 'flex', gap: 2, marginBottom: 16 }} aria-label={`${a.note} étoiles sur 5`}>
                {Array.from({ length: a.note }, (_, j) => <span key={j} aria-hidden="true" style={{ color: cs, fontSize: 16 }}>★</span>)}
              </div>
              <p style={{ fontStyle: 'italic', fontSize: 14, color: voile(txt, 'bf'), lineHeight: 1.8, marginBottom: 20 }}>"{a.texte}"</p>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                {a.photo && <img src={a.photo} alt={a.auteur} loading="lazy" onError={cacherSiCassee} style={{ width: 44, height: 44, borderRadius: '50%', objectFit: 'cover', border: `2px solid ${cp}`, flexShrink: 0 }} />}
                <div style={{ minWidth: 0 }}>
                  <p style={{ fontSize: 14, fontWeight: 700 }}>{a.auteur}</p>
                  <p style={{ fontSize: 11, color: pale }}>{a.date}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );

  // ── Contact ──
  const reseaux = ([['instagram', '📸', 'Instagram'], ['facebook', '📘', 'Facebook'], ['tiktok', '🎵', 'TikTok']] as const)
    .map(([cle, icone, nom]) => ({ cle, icone, nom, valeur: (config.reseaux?.[cle] || '').trim() }))
    .filter(x => x.valeur === '#' || lienWeb(x.valeur));
  const pastille: React.CSSProperties = { display: 'flex', alignItems: 'center', gap: 6, padding: '8px 14px', background: voile(txt, '0f'), border: `1px solid ${voile(txt, '1f')}`, borderRadius: 6, textDecoration: 'none', color: doux, fontSize: 11, fontWeight: 600 };
  const contact = (
    <section style={{ ...marge, background: cf }}>
      <div className="vft-rev" style={{ ...dedans, display: 'grid', gridTemplateColumns: isMobile ? 'minmax(0, 1fr)' : 'repeat(2, minmax(0, 1fr))', gap: isMobile ? 32 : 80 }}>
        <div style={{ overflowWrap: 'anywhere' }}>
          <p style={surtitre}>{config.contactSurtitre}</p>
          <h2 style={{ ...titre(taille(40, 0.05, 70)), marginBottom: 32 }}>{config.contactTitre}</h2>
          {[
            { icone: '📞', nom: 'Téléphone', valeur: config.telephone, href: `tel:${config.telephone.replace(/[^0-9+]/g, '')}` },
            { icone: '✉️', nom: 'Email', valeur: config.email, href: `mailto:${config.email}` },
          ].filter(x => x.valeur).map(x => (
            <div key={x.nom} style={{ display: 'flex', gap: 14, marginBottom: 20 }}>
              <div aria-hidden="true" style={{ width: 44, height: 44, borderRadius: '50%', background: voile(cp, '20'), border: `1px solid ${voile(cp, '40')}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, flexShrink: 0 }}>{x.icone}</div>
              <div style={{ minWidth: 0 }}>
                <p style={{ fontSize: 9, fontWeight: 700, color: pale, letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 3 }}>{x.nom}</p>
                <a href={x.href} style={{ fontSize: 14, color: voile(txt, 'b3'), textDecoration: 'none' }}>{x.valeur}</a>
              </div>
            </div>
          ))}
          {reseaux.length > 0 && (
            <div style={{ marginTop: 28 }}>
              <p style={{ fontSize: 11, fontWeight: 700, color: pale, letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 14 }}>{config.reseauxTitre}</p>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                {reseaux.map(x => (x.valeur === '#'
                  ? <span key={x.cle} style={pastille}><span>{x.icone}</span>{x.nom}</span>
                  : <a key={x.cle} href={lienWeb(x.valeur)} target="_blank" rel="noopener noreferrer" className="vft-reseau" style={pastille}><span>{x.icone}</span>{x.nom}</a>))}
              </div>
            </div>
          )}
        </div>
        <div style={{ minWidth: 0 }}>
          <AddonContactVitrine
            isMobile={petit}
            theme={{ primary: cp, primaryText: surCp, bg: alt, secondary: alt, text: txt, textDim: doux, border: voile(txt, '33'), fontTitre: BEBAS, fontTexte: POPPINS }}
            data={{
              titre: config.formulaireTitre,
              champs: [
                { id: 'prenom', type: 'text', label: 'Prénom', requis: true, placeholder: 'Votre prénom', largeurPleine: true },
                { id: 'email', type: 'email', label: 'Email', requis: true, placeholder: 'votre@email.ca', largeurPleine: true },
                { id: 'message', type: 'textarea', label: 'Message', requis: true, placeholder: config.messageExemple, largeurPleine: true },
              ],
              boutonTexte: config.formulaireBouton,
              messageSuccesTitre: config.succesTitre,
              messageSuccesTexte: config.succesTexte,
              endpoint: '/api/vitrines-contact',
              vendeurId: vid,
              templateId: 'vitrine-foodtruck',
            }}
          />
        </div>
      </div>
    </section>
  );

  // ── Réservation / abonnement (sous les événements) ──
  const addons = (avecResa || avecAbo) && (
    <div style={{ background: cf }}>
      <AddonsReservationVitrine siteId={siteId} reservationActive={reservationActive} abonnementActif={abonnementActif}
        idReservation="vft-reserver" idAbonnement="vft-abonnements" theme={themeAddon} />
    </div>
  );

  const sections: Record<string, React.ReactNode> = { hero, emplacement, stats, menu, apropos, evenements, avis, contact };
  const ordre = [...config.sections].filter(s => s.actif).sort((a, b) => a.ordre - b.ordre);

  // ── Pied de page ──
  const ville = config.emplacementAujourdhui.split(',')[1];
  const titrePied: React.CSSProperties = { fontSize: 9, fontWeight: 700, color: cp, letterSpacing: '0.2em', textTransform: 'uppercase', marginBottom: 16 };
  const textePied: React.CSSProperties = { fontSize: 13, color: 'rgba(255,255,255,.4)', marginBottom: 8 };
  const pied = (
    <footer style={{ background: '#050505', color: '#fff', borderTop: `1px solid ${voile(cp, '20')}`, overflowWrap: 'anywhere' }}>
      <div style={{ height: 4, background: `linear-gradient(90deg,${cp},${cs},${cp})` }} />
      <div style={{ padding: isMobile ? '40px 20px 0' : '44px 48px 0' }}>
        <div style={{ ...dedans, display: 'grid', gridTemplateColumns: petit ? 'minmax(0, 1fr)' : '2fr 1fr 1fr', gap: petit ? 30 : isMobile ? 24 : 48, paddingBottom: 40 }}>
          <div style={{ minWidth: 0 }}>
            <p style={{ fontFamily: BEBAS, fontSize: 28, color: cp, letterSpacing: '0.06em', marginBottom: 6 }}>{config.nomCamion}</p>
            <p style={{ ...textePied, lineHeight: 1.7, marginBottom: 16, maxWidth: 280 }}>{abrege(config.description, 100)}</p>
            {badge}
          </div>
          <div style={{ minWidth: 0 }}>
            <p style={titrePied}>Navigation</p>
            {liens.map(l => <button key={l.nom} type="button" className="vft-pied" onClick={l.clic} style={{ ...textePied, display: 'block', background: 'none', border: 'none', cursor: 'pointer', fontFamily: POPPINS }}>{l.nom}</button>)}
          </div>
          <div style={{ minWidth: 0 }}>
            <p style={titrePied}>Contact</p>
            <p style={textePied}>{config.telephone}</p>
            <p style={textePied}>{config.email}</p>
            <p style={textePied}>{ville}</p>
          </div>
        </div>
        <div style={{ ...dedans, borderTop: '1px solid rgba(255,255,255,.08)', padding: '16px 0', display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'space-between', fontSize: 11, color: 'rgba(255,255,255,.3)' }}>
          <p>{config.piedTexte}</p>
          <p>© {new Date().getFullYear()} {config.nomCamion}</p>
          {!cacherBadge && <p>Propulsé par <strong>e-Vend Studio</strong></p>}
        </div>
      </div>
    </footer>
  );

  const barre = 'rgba(13,13,13,.97)';
  return (
    <div ref={racine} className="vft" style={{ position: 'relative', background: cf, color: txt, fontFamily: POPPINS, overflowX: 'clip', overflowWrap: 'break-word' }}>
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Poppins:wght@300;400;500;600;700;800&display=swap" />
      {/* :where() = priorité nulle, pour ne pas écraser le style des add-ons */}
      <style>{`
        :where(.vft) *, :where(.vft) { box-sizing: border-box; margin: 0; padding: 0; }
        :where(.vft) img { display: block; max-width: 100%; }
        .vft [id^="vft-"] { scroll-margin-top: 66px; }
        @keyframes vft-roule { 0%{transform:translateX(-120%)} 100%{transform:translateX(${Math.round(largeur * 1.2)}px)} }
        @keyframes vft-fumee { 0%{transform:translateY(0) scale(1);opacity:.7} 100%{transform:translateY(-60px) scale(2.5);opacity:0} }
        @keyframes vft-flamme { 0%,100%{transform:scaleY(1) skewX(-5deg);opacity:.9} 50%{transform:scaleY(1.3) skewX(5deg);opacity:1} }
        @keyframes vft-monte { from{opacity:0;transform:translateY(28px)} to{opacity:1;transform:translateY(0)} }
        @keyframes vft-flotte { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-8px)} }
        @keyframes vft-pulse { 0%,100%{transform:scale(1)} 50%{transform:scale(1.05)} }
        .vft-rev { opacity: 0; transform: translateY(32px); transition: opacity .8s, transform .8s; }
        .vft-rev.vft-g { transform: translateX(-40px); } .vft-rev.vft-d { transform: translateX(40px); }
        .vft-rev.vft-vu { opacity: 1; transform: none; }
        .vft-btn { background:${cp}; color:${surCp}; border:none; padding:14px 36px; font-family:${POPPINS}; font-size:12px; font-weight:800; letter-spacing:.12em; text-transform:uppercase; cursor:pointer; border-radius:4px; transition:all .25s; box-shadow:0 4px 20px ${voile(cp, '60')}; }
        .vft-btn:hover { filter:brightness(1.1); transform:translateY(-2px); box-shadow:0 8px 30px ${voile(cp, '80')}; }
        .vft-contour { background:transparent; color:${sombre ? config.couleurTexte : txt}; border:2px solid ${voile(sombre ? config.couleurTexte : txt, '50')}; padding:13px 34px; font-family:${POPPINS}; font-size:12px; font-weight:700; letter-spacing:.12em; text-transform:uppercase; cursor:pointer; border-radius:4px; transition:all .25s; }
        .vft-contour:hover { border-color:${cp}; color:${cp}; transform:translateY(-2px); }
        .vft-nav { font-family:${POPPINS}; font-size:11px; font-weight:700; letter-spacing:.15em; text-transform:uppercase; color:rgba(255,255,255,.75); cursor:pointer; background:none; border:none; transition:color .2s; position:relative; padding:4px 0; }
        .vft-nav::after { content:''; position:absolute; bottom:-3px; left:0; right:0; height:2px; background:${cp}; transform:scaleX(0); transition:transform .3s; }
        .vft-nav:hover, .vft-nav.vft-ici { color:${cp}; }
        .vft-nav:hover::after, .vft-nav.vft-ici::after { transform:scaleX(1); }
        .vft-flip { perspective:1000px; }
        .vft-flip-dedans { position:relative; width:100%; height:100%; transform-style:preserve-3d; transition:transform .6s; }
        .vft-face { position:absolute; inset:0; backface-visibility:hidden; -webkit-backface-visibility:hidden; border-radius:8px; overflow:hidden; }
        .vft-dos { transform:rotateY(180deg); display:flex; overflow-y:auto; padding:20px; }
        .vft-retournee .vft-flip-dedans { transform:rotateY(180deg); }
        .vft-toucher { display:none; }
        @media (hover:hover) { .vft-flip:hover .vft-flip-dedans { transform:rotateY(180deg); } }
        @media (hover:none) { .vft-survol { display:none; } .vft-toucher { display:inline; } }
        .vft-zoom { transition:transform .7s; } .vft-zoom:hover { transform:scale(1.05); }
        .vft-evenement { transition:all .3s; } .vft-evenement:hover { border-color:${cp} !important; transform:translateX(4px); }
        .vft-avis { transition:all .3s; } .vft-avis:hover { transform:translateY(-4px); border-left-color:${cp} !important; border-right-color:${cp} !important; border-bottom-color:${cp} !important; }
        .vft-reseau:hover { border-color:${cp} !important; background:${voile(cp, '15')} !important; }
        .vft-pied:hover { color:${cp} !important; }
        .vft select option { background:#ffffff; color:#111111; }
        @media (prefers-reduced-motion: reduce) { .vft-rev { opacity:1; transform:none; transition:none; } .vft * { animation:none !important; } }
      `}</style>

      {/* ── NAVBAR ── */}
      <nav style={{ position: 'sticky', top: 0, zIndex: 100, background: barre, color: '#fff', borderBottom: `1px solid ${voile(cp, '30')}`, padding: isMobile ? '0 16px' : '0 48px' }}>
        <div style={{ ...dedans, height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14 }}>
          <button type="button" aria-label="Accueil" onClick={() => aller('accueil')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit', textAlign: 'left', minWidth: 0 }}>
            <span style={{ display: 'block', fontFamily: BEBAS, fontSize: petit ? 20 : 24, color: cp, letterSpacing: '0.08em', lineHeight: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{config.nomCamion}</span>
            <span style={{ display: 'block', fontFamily: POPPINS, fontSize: 9, color: 'rgba(255,255,255,.4)', letterSpacing: '0.2em', textTransform: 'uppercase' }}>{config.etiquette}</span>
          </button>
          {avecMenu ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
              {largeur >= 520 && badge}
              <button type="button" aria-label="Ouvrir le menu" aria-expanded={menuOuvert} onClick={() => setMenuOuvert(true)} style={{ background: 'none', border: 'none', fontSize: 24, cursor: 'pointer', color: 'inherit', width: 44, height: 44 }}>☰</button>
            </div>
          ) : (
            <>
              <div style={{ display: 'flex', gap: 28 }}>
                {liens.map(l => <button key={l.nom} type="button" className={`vft-nav${l.ici ? ' vft-ici' : ''}`} onClick={l.clic}>{l.nom}</button>)}
              </div>
              {badge}
            </>
          )}
        </div>
      </nav>

      {avecMenu && menuOuvert && (
        <>
          <div onClick={() => setMenuOuvert(false)} style={{ position: isPreview ? 'absolute' : 'fixed', inset: 0, background: 'rgba(0,0,0,.6)', zIndex: 200 }} />
          <div role="dialog" aria-modal="true" aria-label="Menu" style={{ position: isPreview ? 'absolute' : 'fixed', top: 0, right: 0, bottom: isPreview ? undefined : 0, minHeight: isPreview ? 520 : undefined, width: 'min(290px, 85%)', background: '#0d0d0d', color: '#fff', padding: '70px 24px 32px', display: 'flex', flexDirection: 'column', zIndex: 201, overflowY: 'auto' }}>
            <button type="button" aria-label="Fermer le menu" onClick={() => setMenuOuvert(false)} style={{ position: 'absolute', top: 12, right: 12, width: 44, height: 44, background: 'none', border: 'none', fontSize: 22, cursor: 'pointer', color: 'inherit' }}>✕</button>
            {liens.map(l => (
              <button key={l.nom} type="button" onClick={l.clic} style={{ background: 'none', border: 'none', borderBottom: '1px solid rgba(255,255,255,.1)', textAlign: 'left', padding: '15px 0', fontFamily: POPPINS, fontSize: 13, fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase', color: l.ici ? cp : 'inherit', cursor: 'pointer' }}>{l.nom}</button>
            ))}
            <div style={{ marginTop: 22 }}>{badge}</div>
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
      {vue === 'menu' && menu}
      {vue === 'contact' && contact}

      {pubActive && !!vid && (
        <AddonPubSponsor theme={themeAddon}
          data={{ siteId: vid, gestionnaireId: vid, pubActive, categorieSite: 'general', titreLabel: 'Nos partenaires' }} />
      )}
      {!!vid && (
        <div style={{ padding: isMobile ? '0 20px' : '0 48px' }}>
          <div style={dedans}>
            <BoutiqueInfolettre gestionnaireId={vid} couleur={cp}
              theme={{ titre: txt, doux, bord: voile(txt, '1a'), champFond: '#ffffff', champBord: voile(cp, '88'), champTexte: '#111111', boutonTexte: surCp }} />
          </div>
        </div>
      )}
      {pied}
    </div>
  );
}