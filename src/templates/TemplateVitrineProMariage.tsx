// src/templates/TemplateVitrineProMariage.tsx
// e-Vend Studio — Template PREMIUM 25$ — Vitrine Pro Mariage
// Sobre, élégant, émotionnel — 100% original
// Contenu enregistré dans config.proMariage du site (les anciens réglages « à plat » sont encore lus).
// Add-ons branchés ici : Contact (et RSVP) vers la messagerie, Infolettre, Pub sponsor, Réservation, Abonnement, « Cacher Propulsé par ».

import { useState, useEffect, useMemo, useRef } from 'react';
import AddonContactVitrine from '../addons/contact/AddonContactVitrine';
import AddonPubSponsor from '../addons/pub-sponsor/AddonPubSponsor';
import AddonsReservationVitrine, { PropsReservationVitrine } from '../addons/vitrine/AddonsReservationVitrine';
import BoutiqueInfolettre from '../components/BoutiqueInfolettre';
import { completer, texteSur, useCacherBadge, useLargeur, voile } from './communVitrine';

// ─── TYPES ────────────────────────────────────────────────────────────────────

export interface EtapeHistoire {
  titre:       string;
  description: string;
  date?:       string;
}

export interface EtapeCeremonie {
  numero:      string;
  titre:       string;
  description: string;
  heure:       string;
  lieu:        string;
  photo:       string;
}

export interface Temoin {
  nom:   string;
  role:  string;
  photo: string;
}

export interface FAQ {
  question: string;
  reponse:  string;
}

export interface ConfigVitrineProMariage {
  // Identité
  prenomMarie1:       string;
  prenomMarie2:       string;
  couleurPrincipale:  string;  // '#8b6914' bronze/doré
  couleurAccent:      string;  // '#c9a96e' doré clair
  couleurFond:        string;  // '#fdf8f4' crème chaud
  couleurTexte:       string;  // '#2c1810' brun foncé
  police:             'manuscrite' | 'classique' | 'moderne';

  // Hero
  heroPhoto:          string;
  heroAnnonce:        string;   // « NOUS NOUS MARIONS ! » (haut et bas de page)
  dateMariage:        string;   // ISO — pour compte à rebours + affichage
  lieu:               string;
  heureMariage:       string;   // "14h00"
  boutonRSVP:         string;   // "Confirmer ma présence"

  // Section couple
  coupleMessage:      string;
  coupleDescription:  string;
  photo1:             string;
  photo2:             string;
  citation:           string;

  // Notre histoire
  histoireTitre:      string;
  histoire:           EtapeHistoire[];

  // Cérémonie
  ceremonieTitre:     string;
  etapesCeremonie:    EtapeCeremonie[];

  // Témoins / proches
  temoinsTitre:       string;
  temoinsDescription: string;
  temoins:            Temoin[];

  // Galerie
  galerieTitre:       string;
  galeriePhotos:      string[];

  // FAQ / Étiquette
  faqTitre:           string;
  faqPhoto:           string;
  faq:                FAQ[];

  // RSVP (les réponses arrivent dans la MESSAGERIE du tableau de bord)
  rsvpTitre:          string;
  rsvpDescription:    string;

  // Contact
  contactTitre:       string;
  contactTexte:       string;

  // Footer
  telephone:          string;
  adresse:            string;
  copyright:          string;
}

// ─── CONFIG DÉFAUT (exemples du Québec) ──────────────────────────────────────
export const CONFIG_VITRINE_PRO_MARIAGE_DEFAUT: ConfigVitrineProMariage = {
  prenomMarie1:       'Thomas',
  prenomMarie2:       'Élise',
  couleurPrincipale:  '#8b6914',
  couleurAccent:      '#c9a96e',
  couleurFond:        '#fdf8f4',
  couleurTexte:       '#2c1810',
  police:             'manuscrite',

  heroPhoto:          'https://images.pexels.com/photos/1024993/pexels-photo-1024993.jpeg?auto=compress&cs=tinysrgb&w=1600',
  heroAnnonce:        'NOUS NOUS MARIONS !',
  dateMariage:        '2027-09-11T14:00:00',
  lieu:               'Domaine des Érables, Saint-Sauveur (Québec)',
  heureMariage:       '14h00',
  boutonRSVP:         'Confirmer ma présence',

  coupleMessage:      'Nous sommes si heureux de vous avoir ici pour célébrer avec nous',
  coupleDescription:  'Deux âmes qui se sont trouvées, deux vies qui se rejoignent. Rejoignez-nous pour le plus beau jour de notre vie.',
  photo1:             'https://images.pexels.com/photos/3471999/pexels-photo-3471999.jpeg?auto=compress&cs=tinysrgb&w=600',
  photo2:             'https://images.pexels.com/photos/3622608/pexels-photo-3622608.jpeg?auto=compress&cs=tinysrgb&w=600',
  citation:           '"Aujourd\'hui et pour toujours, je promets d\'être à tes côtés — ton meilleur ami, ton amour, ton confident éternel."',

  histoireTitre:      'Nous avons commencé par hasard et terminé par l\'amour',
  histoire: [
    { titre: 'La rencontre', description: 'Tout a commencé par une rencontre simple et inattendue qui a réuni deux âmes de la plus belle façon.', date: 'Septembre 2021' },
    { titre: 'Premier rendez-vous', description: 'Une soirée magique pleine de rires et de sourires timides, marquant le début d\'un voyage que rien ne pourrait arrêter.', date: 'Octobre 2021' },
    { titre: 'La demande en mariage', description: 'Dans un moment sincère sous les étoiles, une promesse a été faite — celle d\'aimer, de chérir et de marcher ensemble.', date: 'Décembre 2025' },
    { titre: 'Pour toujours', description: 'Main dans la main, ils s\'engagent vers un avenir rempli de rêves, d\'amour et de souvenirs à écrire.', date: 'Septembre 2027' },
  ],

  ceremonieTitre:     'Où et quand aura lieu notre mariage ?',
  etapesCeremonie: [
    { numero: '1', titre: 'Accueil des invités', description: 'Les invités sont chaleureusement accueillis à l\'arrivée. C\'est un moment pour se retrouver, savourer des rafraîchissements et s\'installer dans ce décor magnifique.', heure: '13h30 — 14h00', lieu: 'Domaine des Érables, Saint-Sauveur', photo: 'https://images.pexels.com/photos/1045541/pexels-photo-1045541.jpeg?auto=compress&cs=tinysrgb&w=800' },
    { numero: '2', titre: 'Cérémonie & Vœux', description: 'L\'échange des vœux est le moment le plus émouvant de la journée. Dans un silence recueilli, deux cœurs se promettent l\'éternité.', heure: '14h00 — 15h00', lieu: 'Chapelle du domaine', photo: 'https://images.pexels.com/photos/1024993/pexels-photo-1024993.jpeg?auto=compress&cs=tinysrgb&w=800' },
    { numero: '3', titre: 'Cocktail & Photos', description: 'Après la cérémonie, profitez d\'un cocktail en plein air pendant que le couple prend ses photos de mariage dans les jardins.', heure: '15h00 — 17h30', lieu: 'Jardins du domaine', photo: 'https://images.pexels.com/photos/1616113/pexels-photo-1616113.jpeg?auto=compress&cs=tinysrgb&w=800' },
    { numero: '4', titre: 'Souper & Célébration', description: 'Le souper de gala vous attend dans la grande salle ornée de fleurs. Musique, danse et joie pour célébrer jusqu\'au bout de la nuit.', heure: '18h00 — Minuit', lieu: 'Grande salle du domaine', photo: 'https://images.pexels.com/photos/587741/pexels-photo-587741.jpeg?auto=compress&cs=tinysrgb&w=800' },
  ],

  temoinsTitre:       'Nos proches qui sont toujours à nos côtés',
  temoinsDescription: 'NOS PROCHES',
  temoins: [
    { nom: 'Sophie Tremblay', role: 'Témoin de la mariée',  photo: 'https://images.pexels.com/photos/3756679/pexels-photo-3756679.jpeg?auto=compress&cs=tinysrgb&w=400' },
    { nom: 'Lucas Gagnon',   role: 'Témoin du marié',      photo: 'https://images.pexels.com/photos/2379005/pexels-photo-2379005.jpeg?auto=compress&cs=tinysrgb&w=400' },
    { nom: 'Emma Roy',       role: 'Demoiselle d\'honneur', photo: 'https://images.pexels.com/photos/3775087/pexels-photo-3775087.jpeg?auto=compress&cs=tinysrgb&w=400' },
    { nom: 'Hugo Côté',      role: 'Garçon d\'honneur',    photo: 'https://images.pexels.com/photos/2182970/pexels-photo-2182970.jpeg?auto=compress&cs=tinysrgb&w=400' },
  ],

  galerieTitre:       'Explorez nos précieux souvenirs\ncapturant notre histoire d\'amour',
  galeriePhotos: [
    'https://images.pexels.com/photos/1024993/pexels-photo-1024993.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/1616113/pexels-photo-1616113.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/587741/pexels-photo-587741.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/1045541/pexels-photo-1045541.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/3471999/pexels-photo-3471999.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/3622608/pexels-photo-3622608.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/2253870/pexels-photo-2253870.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/1024960/pexels-photo-1024960.jpeg?auto=compress&cs=tinysrgb&w=800',
  ],

  faqTitre:           'L\'étiquette du mariage que chaque invité devrait connaître',
  faqPhoto:           'https://images.pexels.com/photos/1024993/pexels-photo-1024993.jpeg?auto=compress&cs=tinysrgb&w=800',
  faq: [
    { question: '1. Code vestimentaire', reponse: 'Tenue de soirée élégante recommandée. Couleurs suggérées : tons neutres, crème, champagne et bleu marine. Évitez le blanc et le noir pur par respect pour les mariés.' },
    { question: '2. Conseils de cérémonie', reponse: 'Veuillez arriver à l\'heure pour honorer le couple. Mettez vos téléphones en mode silencieux, évitez le flash pendant les vœux et suivez les indications des témoins.' },
    { question: '3. Règles de la réception', reponse: 'Votre table est assignée selon votre confirmation de présence. Merci d\'attendre votre assignation avant de vous asseoir. Le buffet ouvre après le premier discours.' },
  ],

  rsvpTitre:          'Confirmez votre présence',
  rsvpDescription:    'Votre présence est notre plus beau cadeau. Merci de confirmer avant le 1er août 2027.',

  contactTitre:       'Une question ?',
  contactTexte:       'Hébergement, stationnement, accessibilité : écrivez-nous, nous vous répondrons avec plaisir.',

  telephone:          '450 555-0199',
  adresse:            '123, chemin des Érables, Saint-Sauveur (Québec)',
  copyright:          '© 2027 Thomas & Élise · Tous droits réservés',
};

// ─── LECTURE DES RÉGLAGES ─────────────────────────────────────────────────────

const texte = (v: any) => (typeof v === 'string' ? v : '');
const objets = (l: any[]) => l.filter(x => x && typeof x === 'object');

export function completerProMariage(c: any): ConfigVitrineProMariage {
  const r = completer(CONFIG_VITRINE_PRO_MARIAGE_DEFAUT, c);
  return {
    ...r,
    histoire:        objets(r.histoire).map(e => ({ titre: texte(e.titre), description: texte(e.description), date: texte(e.date) })),
    etapesCeremonie: objets(r.etapesCeremonie).map(e => ({ numero: texte(e.numero), titre: texte(e.titre), description: texte(e.description), heure: texte(e.heure), lieu: texte(e.lieu), photo: texte(e.photo) })),
    temoins:         objets(r.temoins).map(t => ({ nom: texte(t.nom), role: texte(t.role), photo: texte(t.photo) })),
    galeriePhotos:   r.galeriePhotos.filter(x => typeof x === 'string'),
    faq:             objets(r.faq).map(f => ({ question: texte(f.question), reponse: texte(f.reponse) })),
  };
}

// config.proMariage, sinon les anciens réglages enregistrés directement à la racine
export function lireConfigProMariage(config: any) {
  if (config?.proMariage) return config.proMariage;
  return typeof config?.prenomMarie1 === 'string' ? config : undefined;
}

// ─── HELPERS ──────────────────────────────────────────────────────────────────

function getPolice(p: string) {
  if (p === 'classique') return "'Cormorant Garamond', 'Playfair Display', Georgia, serif";
  if (p === 'moderne')   return "'Inter', system-ui, sans-serif";
  return "'Dancing Script', 'Great Vibes', cursive";
}

const SANS = "'Inter', system-ui, sans-serif";
const fondImage = (url: string) => (url ? `url("${url.replace(/["\\\n\r]/g, encodeURIComponent)}")` : undefined);
const cacherSiCassee = (e: React.SyntheticEvent<HTMLImageElement>) => { e.currentTarget.style.visibility = 'hidden'; };

// Apparition au défilement : repasse à chaque rendu pour les éléments ajoutés depuis la page config
function useScrollReveal(racine: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const el = racine.current;
    if (!el) return;
    const caches = Array.from(el.querySelectorAll('.vpm-reveal:not(.vpm-vu)'));
    if (typeof IntersectionObserver === 'undefined') { caches.forEach(x => x.classList.add('vpm-vu')); return; }
    const observer = new IntersectionObserver(
      entrees => entrees.forEach(e => { if (e.isIntersecting) { e.target.classList.add('vpm-vu'); observer.unobserve(e.target); } }),
      { threshold: 0.08 }
    );
    caches.forEach(x => observer.observe(x));
    return () => observer.disconnect();
  });
}

// ─── COMPTE À REBOURS ────────────────────────────────────────────────────────

function CompteARebours({ cible, couleur, texte: ct }: { cible: number; couleur: string; texte: string }) {
  const [maintenant, setMaintenant] = useState(Date.now());
  useEffect(() => { const id = setInterval(() => setMaintenant(Date.now()), 1000); return () => clearInterval(id); }, []);
  const diff = Math.max(0, cible - maintenant);
  const pad = (n: number) => String(n).padStart(2, '0');
  const parts = [
    { v: Math.floor(diff / 86400000), l: 'Jours' }, { v: Math.floor((diff % 86400000) / 3600000), l: 'Heures' },
    { v: Math.floor((diff % 3600000) / 60000), l: 'Minutes' }, { v: Math.floor((diff % 60000) / 1000), l: 'Secondes' },
  ];
  if (diff === 0) return <p style={{ fontSize: 24, color: couleur, fontWeight: 600 }}>Le grand jour est arrivé 💕</p>;
  return (
    <div style={{ display: 'flex', gap: 'clamp(10px, 3vw, 20px)', flexWrap: 'wrap', justifyContent: 'center' }}>
      {parts.map(({ v, l }) => (
        <div key={l} style={{ textAlign: 'center', minWidth: 54 }}>
          <div style={{ fontSize: 'clamp(30px, 6vw, 56px)', fontWeight: 800, color: couleur, lineHeight: 1 }}>{pad(v)}</div>
          <div style={{ fontSize: 11, color: voile(ct, '99'), letterSpacing: '0.1em', textTransform: 'uppercase', marginTop: 4 }}>{l}</div>
        </div>
      ))}
    </div>
  );
}

// ─── CONFETTIS COEURS ────────────────────────────────────────────────────────

function Confettis() {
  const pieces = useMemo(() => Array.from({ length: 30 }, () => ({
    gauche: Math.random() * 100, taille: 16 + Math.random() * 14, duree: 1.5 + Math.random() * 2, delai: Math.random(),
    emoji: ['💕', '🌸', '✨', '💍', '🌿', '❤️'][Math.floor(Math.random() * 6)],
  })), []);
  return (
    <div aria-hidden="true" className="vpm-confettis" style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 2100, overflow: 'hidden' }}>
      {pieces.map((p, i) => (
        <div key={i} style={{ position: 'absolute', top: 0, left: `${p.gauche}%`, fontSize: p.taille, animation: `vpm-chute ${p.duree}s ${p.delai}s ease-in both` }}>{p.emoji}</div>
      ))}
    </div>
  );
}

// ─── MODAL RSVP ──────────────────────────────────────────────────────────────
// La réponse est enregistrée par /api/vitrines-contact : elle arrive dans la MESSAGERIE du tableau de bord, sans courriel.

function ModalRSVP({ config, vendeurId, onClose }: { config: ConfigVitrineProMariage; vendeurId?: number; onClose: () => void }) {
  const cp = config.couleurPrincipale, ct = config.couleurTexte, cf = config.couleurFond;
  const police = getPolice(config.police);
  const [nom, setNom]             = useState('');
  const [email, setEmail]         = useState('');
  const [telephone, setTelephone] = useState('');
  const [nb, setNb]               = useState(1);
  const [regime, setRegime]       = useState('');
  const [presence, setPresence]   = useState<'oui' | 'non' | ''>('');
  const [message, setMessage]     = useState('');
  const [piege, setPiege]         = useState('');
  const [envoye, setEnvoye]       = useState(false);
  const [envoi, setEnvoi]         = useState(false);
  const [confettis, setConfettis] = useState(false);
  const [erreur, setErreur]       = useState('');
  const [debut] = useState(() => performance.now()); // durée mesurée sur place : l'heure de l'appareil ne compte pas

  useEffect(() => {
    const touche = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', touche);
    return () => window.removeEventListener('keydown', touche);
  }, [onClose]);
  useEffect(() => {
    if (!confettis) return;
    const t = setTimeout(() => setConfettis(false), 4000);
    return () => clearTimeout(t);
  }, [confettis]);

  const envoyer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!presence) { setErreur('Veuillez indiquer votre présence.'); return; }
    if (nom.trim().length < 2) { setErreur('Veuillez entrer votre nom.'); return; }
    if (!/^\S+@\S+\.\S{2,}$/.test(email.trim())) { setErreur('Veuillez entrer un courriel valide.'); return; }
    if (!vendeurId) { setErreur('Aperçu : l’envoi n’est pas disponible.'); return; }
    setEnvoi(true); setErreur('');
    const oui = presence === 'oui';
    const champs = [
      { label: 'Présence', valeur: oui ? 'Oui' : 'Non' },
      ...(oui ? [{ label: 'Nombre de personnes', valeur: String(nb) }] : []),
      ...(oui && regime.trim() ? [{ label: 'Régime alimentaire', valeur: regime.trim() }] : []),
    ];
    try {
      // Le serveur ignore les envois de moins de 3 secondes (robots)
      const attente = 3200 - (performance.now() - debut);
      if (attente > 0) await new Promise(ok => setTimeout(ok, attente));
      const res = await fetch('/api/vitrines-contact', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          vendeur_id: vendeurId, template_id: 'vitrine-pro-mariage',
          nom_expediteur: nom.trim(), email_expediteur: email.trim(), telephone: oui ? telephone : '',
          sujet: oui ? `RSVP — Présent (${nb})` : 'RSVP — Absent',
          message: [champs.map(c => `${c.label} : ${c.valeur}`).join('\n'), message.trim()].filter(Boolean).join('\n\n'),
          champs_extra: champs, honeypot: piege, duree_ms: Math.round(performance.now() - debut),
        }),
      });
      const corps = await res.json().catch(() => null);
      if (!res.ok) throw new Error(corps?.message || '');
      setEnvoye(true);
      if (oui) setConfettis(true);
    } catch (err) {
      setErreur(err instanceof Error && err.message && !/fetch/i.test(err.message) ? err.message : 'L’envoi n’a pas fonctionné. Veuillez réessayer.');
    }
    setEnvoi(false);
  };

  const inp: React.CSSProperties = { width: '100%', padding: '11px 14px', border: `1.5px solid ${voile(cp, '44')}`, borderRadius: 8, fontSize: 16, fontFamily: SANS, background: '#fff', color: '#2c1810' };
  const lbl: React.CSSProperties = { display: 'block', fontFamily: SANS, fontSize: 12, fontWeight: 700, color: voile(ct, 'aa'), textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6 };
  const prenom = nom.trim().split(/\s+/)[0];

  return (
    <>
      {confettis && <Confettis />}
      <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(44,24,16,0.7)', backdropFilter: 'blur(4px)', zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 12 }}>
        <div role="dialog" aria-modal="true" aria-label={config.rsvpTitre} onClick={e => e.stopPropagation()} style={{ background: cf, color: ct, borderRadius: 20, width: '100%', maxWidth: 560, maxHeight: '94vh', overflowY: 'auto', boxShadow: '0 24px 64px rgba(0,0,0,0.35)', border: `1px solid ${voile(cp, '33')}` }}>
          <div style={{ padding: '24px 20px 0', textAlign: 'center', position: 'relative' }}>
            <button type="button" onClick={onClose} aria-label="Fermer" style={{ position: 'absolute', top: 12, right: 12, background: voile(cp, '18'), border: 'none', borderRadius: '50%', width: 40, height: 40, cursor: 'pointer', fontSize: 16, color: ct }}>✕</button>
            <div style={{ fontSize: 34, marginBottom: 8 }}>💍</div>
            <h2 style={{ fontFamily: police, fontSize: 28, fontWeight: 700, margin: '0 0 8px', padding: '0 34px' }}>{config.rsvpTitre}</h2>
            <p style={{ fontSize: 15, color: voile(ct, 'aa'), lineHeight: 1.6 }}>{config.rsvpDescription}</p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '16px 0' }}>
              <div style={{ height: 1, flex: 1, background: voile(cp, '33') }} />
              <span style={{ fontSize: 18, color: cp }}>♡</span>
              <div style={{ height: 1, flex: 1, background: voile(cp, '33') }} />
            </div>
          </div>

          {!envoye ? (
            <form noValidate onSubmit={envoyer} style={{ padding: '0 20px 24px', display: 'flex', flexDirection: 'column', gap: 12 }}>
              <input type="text" name="website" value={piege} onChange={e => setPiege(e.target.value)} tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: 'absolute', left: -9999, width: 1, height: 1, opacity: 0 }} />
              <div>
                <span style={lbl}>Serez-vous présent(e) ? *</span>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  {[{ v: 'oui' as const, l: '🎉 Oui, je serai là !' }, { v: 'non' as const, l: '😔 Non, je ne pourrai pas' }].map(({ v, l }) => (
                    <button key={v} type="button" aria-pressed={presence === v} onClick={() => setPresence(v)}
                      style={{ flex: '1 1 190px', padding: '12px 14px', borderRadius: 10, border: `2px solid ${presence === v ? cp : voile(cp, '33')}`, background: presence === v ? voile(cp, '18') : '#fff', cursor: 'pointer', fontSize: 14, fontWeight: 600, fontFamily: SANS, color: presence === v ? cp : '#5a463c' }}>{l}</button>
                  ))}
                </div>
              </div>
              <label><span style={lbl}>Nom complet *</span><input style={inp} value={nom} maxLength={80} autoComplete="name" onChange={e => setNom(e.target.value)} placeholder="Votre prénom et nom" /></label>
              <label><span style={lbl}>Courriel *</span><input style={inp} type="email" value={email} maxLength={254} autoComplete="email" onChange={e => setEmail(e.target.value)} placeholder="votre@courriel.com" /></label>
              {presence === 'oui' && (
                <>
                  <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                    <label style={{ flex: '1 1 180px' }}><span style={lbl}>Téléphone</span><input style={inp} type="tel" value={telephone} maxLength={30} autoComplete="tel" onChange={e => setTelephone(e.target.value)} placeholder="450 555-0000" /></label>
                    <label style={{ flex: '1 1 120px' }}><span style={lbl}>Nb personnes</span>
                      <select style={{ ...inp, cursor: 'pointer' }} value={nb} onChange={e => setNb(Number(e.target.value))}>
                        {[1, 2, 3, 4, 5].map(n => <option key={n} value={n}>{n}</option>)}
                      </select>
                    </label>
                  </div>
                  <label><span style={lbl}>Régime alimentaire</span><input style={inp} value={regime} maxLength={300} onChange={e => setRegime(e.target.value)} placeholder="Végétarien, allergies, etc. (optionnel)" /></label>
                </>
              )}
              <label><span style={lbl}>Message pour les mariés</span>
                <textarea style={{ ...inp, minHeight: 80, resize: 'vertical' }} value={message} maxLength={2000} onChange={e => setMessage(e.target.value)} placeholder={`Un mot doux pour ${config.prenomMarie1} et ${config.prenomMarie2}...`} />
              </label>
              {erreur && <div role="alert" style={{ background: '#fee2e2', border: '1px solid #fca5a5', borderRadius: 8, padding: '10px 14px', color: '#b91c1c', fontSize: 14, fontFamily: SANS }}>{erreur}</div>}
              <button type="submit" disabled={envoi}
                style={{ background: cp, color: texteSur(cp), border: 'none', borderRadius: 10, padding: 14, fontWeight: 700, fontSize: 15, cursor: envoi ? 'wait' : 'pointer', fontFamily: SANS, opacity: envoi ? 0.7 : 1 }}>
                {envoi ? '⏳ Envoi...' : presence === 'non' ? '✉️ Envoyer mes regrets' : '💌 Confirmer ma présence'}
              </button>
            </form>
          ) : (
            <div style={{ padding: '24px 24px 32px', textAlign: 'center' }}>
              <div style={{ fontSize: 56, marginBottom: 16 }}>{presence === 'oui' ? '🎊' : '💌'}</div>
              <h3 style={{ fontFamily: police, fontSize: 26, fontWeight: 700, marginBottom: 12 }}>{presence === 'oui' ? 'À très bientôt !' : 'Merci pour votre réponse'}</h3>
              <p style={{ fontSize: 16, color: voile(ct, 'aa'), lineHeight: 1.7 }}>
                {presence === 'oui'
                  ? `Merci ${prenom} ! Votre présence est confirmée. Nous sommes touchés de vous avoir parmi nous.`
                  : `Merci ${prenom} pour votre réponse. Vous nous manquerez, mais nous penserons fort à vous ce jour-là.`}
              </p>
              <button type="button" onClick={onClose} style={{ marginTop: 20, background: voile(cp, '18'), color: cp, border: `1.5px solid ${voile(cp, '44')}`, borderRadius: 8, padding: '10px 24px', fontWeight: 600, fontSize: 14, cursor: 'pointer', fontFamily: SANS }}>Fermer</button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

// ─── LIGHTBOX GALERIE ─────────────────────────────────────────────────────────

function Lightbox({ photos, index, onClose, onAller }: { photos: string[]; index: number; onClose: () => void; onAller: (pas: number) => void }) {
  useEffect(() => {
    const touche = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') onAller(-1);
      if (e.key === 'ArrowRight') onAller(1);
    };
    window.addEventListener('keydown', touche);
    return () => window.removeEventListener('keydown', touche);
  }, [onClose, onAller]);
  const rond: React.CSSProperties = { position: 'absolute', background: 'rgba(0,0,0,0.55)', border: '1px solid rgba(255,255,255,0.3)', color: '#fff', width: 44, height: 44, borderRadius: '50%', fontSize: 22, cursor: 'pointer' };
  return (
    <div role="dialog" aria-modal="true" aria-label="Photo" onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.92)', zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <img src={photos[index]} alt="" onClick={e => e.stopPropagation()} style={{ maxWidth: '92vw', maxHeight: '80vh', objectFit: 'contain', borderRadius: 8 }} />
      <button type="button" aria-label="Photo précédente" onClick={e => { e.stopPropagation(); onAller(-1); }} style={{ ...rond, left: 10 }}>‹</button>
      <button type="button" aria-label="Photo suivante" onClick={e => { e.stopPropagation(); onAller(1); }} style={{ ...rond, right: 10 }}>›</button>
      <button type="button" aria-label="Fermer" onClick={onClose} style={{ ...rond, top: 12, right: 12, fontSize: 18 }}>✕</button>
      <div style={{ position: 'absolute', bottom: 20, left: '50%', transform: 'translateX(-50%)', fontSize: 13, color: 'rgba(255,255,255,0.6)' }}>{index + 1} / {photos.length}</div>
    </div>
  );
}

const Anneaux = ({ couleur, largeur }: { couleur: string; largeur: number }) => (
  <svg aria-hidden="true" width={largeur} height={largeur * 0.8} viewBox="0 0 40 32" fill="none">
    <circle cx="13" cy="16" r="11" stroke={couleur} strokeWidth="2" fill="none" />
    <circle cx="27" cy="16" r="11" stroke={couleur} strokeWidth="2" fill="none" />
  </svg>
);

// ─── COMPOSANT PRINCIPAL ──────────────────────────────────────────────────────

interface Props extends PropsReservationVitrine {
  config?: any;
  vendeurId?: number;
  pubActive?: boolean;
  isPreview?: boolean;
}

export default function TemplateVitrineProMariage({ config: configProp, vendeurId, pubActive, isPreview, siteId, reservationActive, abonnementActif }: Props) {
  const config = completerProMariage(configProp);
  const cp  = config.couleurPrincipale;
  const ca  = config.couleurAccent;
  const cf  = config.couleurFond;
  const ct  = config.couleurTexte;
  const police = getPolice(config.police);
  const policeCorps = "'Cormorant Garamond', 'Playfair Display', serif";
  const doux = voile(ct, 'bb');

  const [rsvpOuvert, setRsvpOuvert] = useState(false);
  const [etape, setEtape]           = useState(0);
  const [photo, setPhoto]           = useState<number | null>(null);
  const [faqOuverte, setFaqOuverte] = useState<number | null>(null);
  const [menuOuvert, setMenuOuvert] = useState(false);
  const heroRef = useRef<HTMLDivElement>(null);
  const { racine, largeur } = useLargeur();
  const isMobile = largeur < 768;
  const menuReplie = largeur < 1040;
  const cacherBadge = useCacherBadge(vendeurId);
  useScrollReveal(racine);

  // Parallaxe de la photo d'accueil (ordinateur seulement)
  useEffect(() => {
    const el = heroRef.current;
    if (!el) return;
    if (isMobile || isPreview) { el.style.backgroundPositionY = '50%'; return; }
    const defiler = () => { el.style.backgroundPositionY = `${50 + window.scrollY * 0.05}%`; };
    window.addEventListener('scroll', defiler, { passive: true });
    return () => window.removeEventListener('scroll', defiler);
  }, [isMobile, isPreview]);

  const etapes = config.etapesCeremonie;
  const photos = config.galeriePhotos.filter(u => u.trim());
  const iEtape = etapes.length ? etape % etapes.length : 0;
  const allerPhoto = (pas: number) => setPhoto(p => (p === null || !photos.length ? null : (p + pas + photos.length) % photos.length));
  const aller = (id: string) => { setMenuOuvert(false); racine.current?.querySelector(`#${id}`)?.scrollIntoView({ behavior: 'smooth' }); };

  const date = new Date(config.dateMariage);
  const dateValide = !Number.isNaN(date.getTime());
  const dateFormatee = dateValide ? date.toLocaleDateString('fr-CA', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
  const quand = [config.heureMariage, dateFormatee].filter(Boolean).join(' · ');

  const liens = [
    { id: 'vpm-couple', nom: 'Le couple', actif: true },
    { id: 'vpm-histoire', nom: 'L’histoire', actif: config.histoire.length > 0 },
    { id: 'vpm-ceremonie', nom: 'Cérémonie', actif: etapes.length > 0 },
    { id: 'vpm-proches', nom: 'Proches', actif: config.temoins.length > 0 },
    { id: 'vpm-galerie', nom: 'Galerie', actif: photos.length > 0 },
    { id: 'vpm-reserver', nom: 'Réserver', actif: !!reservationActive },
    { id: 'vpm-abonnements', nom: 'Abonnements', actif: !!abonnementActif },
    { id: 'vpm-contact', nom: 'Contact', actif: true },
  ].filter(l => l.actif);

  const surtitre: React.CSSProperties = { fontSize: 12, fontFamily: SANS, letterSpacing: '0.2em', textTransform: 'uppercase', color: ca, marginBottom: 14 };
  const titre = (taille: number): React.CSSProperties => ({ fontFamily: police, fontSize: Math.round(Math.max(26, Math.min(taille, largeur * 0.075))), fontWeight: 400, color: ct, lineHeight: 1.3 });
  const section = (fond: string): React.CSSProperties => ({ background: fond, padding: isMobile ? '56px 18px' : '96px 48px' });
  const info: React.CSSProperties = { fontSize: 14, fontFamily: SANS, color: doux, marginTop: 6, lineHeight: 1.6 };
  const boutonPlein: React.CSSProperties = { background: cp, color: texteSur(cp), border: 'none', borderRadius: 8, padding: '14px 32px', fontWeight: 600, fontSize: 14, cursor: 'pointer', fontFamily: SANS, letterSpacing: '0.04em' };
  const fleche: React.CSSProperties = { width: 44, height: 44, borderRadius: '50%', border: `1px solid ${voile(cp, '44')}`, background: '#fff', cursor: 'pointer', fontSize: 18, color: '#2c1810' };
  const themeAddon = { primary: cp, bg: cf, cardBg: '#ffffff', border: '#eadfd4', text: ct, textDim: voile(ct, 'a6'), fontTitre: police, fontTexte: SANS };
  const colonnes = (ordi: number, tablette: number, tel: number) => `repeat(${largeur >= 1000 ? ordi : largeur >= 600 ? tablette : tel}, minmax(0, 1fr))`;

  return (
    <div ref={racine} className="vpm" style={{ position: 'relative', fontFamily: policeCorps, background: cf, color: ct, overflowX: 'clip', overflowWrap: 'break-word' }}>
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Dancing+Script:wght@400;600;700&family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;1,300;1,400;1,600&family=Great+Vibes&family=Inter:wght@300;400;500;600;700&display=swap" />
      {/* :where() = priorité nulle, pour ne pas écraser le style des add-ons */}
      <style>{`
        :where(.vpm) *, :where(.vpm) { box-sizing: border-box; margin: 0; padding: 0; }
        :where(.vpm) img { display: block; max-width: 100%; }
        .vpm [id^="vpm-"] { scroll-margin-top: 68px; }
        .vpm-reveal { opacity: 0; transform: translateY(28px); transition: opacity .75s ease, transform .75s ease; }
        .vpm-reveal.vpm-d1 { transition-delay: .1s; } .vpm-reveal.vpm-d2 { transition-delay: .2s; } .vpm-reveal.vpm-d3 { transition-delay: .3s; }
        .vpm-reveal.vpm-vu { opacity: 1; transform: none; }
        .vpm-zoom img { transition: transform .4s ease; }
        .vpm-zoom:hover img { transform: scale(1.06); }
        .vpm-lien { transition: color .2s; }
        .vpm-lien:hover { color: ${cp} !important; }
        @keyframes vpm-chute { 0% { transform: translateY(-20px) rotate(0); opacity: 1; } 100% { transform: translateY(100vh) rotate(720deg); opacity: 0; } }
        @media (prefers-reduced-motion: reduce) { .vpm-confettis { display: none; } .vpm-reveal { opacity: 1; transform: none; transition: none; } }
      `}</style>

      {/* ── NAVBAR ── */}
      <nav style={{ position: isPreview ? 'sticky' : 'fixed', top: 0, left: 0, width: '100%', zIndex: 100, background: voile(cf, 'f4'), backdropFilter: 'blur(12px)', borderBottom: `1px solid ${voile(cp, '18')}` }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', padding: isMobile ? '0 14px' : '0 28px', height: 68, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <Anneaux couleur={cp} largeur={40} />
          {!menuReplie && (
            <div style={{ display: 'flex', gap: 20 }}>
              {liens.map(l => (
                <button key={l.id} type="button" className="vpm-lien" onClick={() => aller(l.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 12, fontFamily: SANS, fontWeight: 500, letterSpacing: '0.08em', color: doux, textTransform: 'uppercase', whiteSpace: 'nowrap' }}>{l.nom}</button>
              ))}
            </div>
          )}
          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <button type="button" onClick={() => setRsvpOuvert(true)} style={{ ...boutonPlein, padding: '11px 18px', fontSize: 13 }}>📋 R.S.V.P</button>
            {menuReplie && <button type="button" aria-label="Ouvrir le menu" aria-expanded={menuOuvert} onClick={() => setMenuOuvert(true)} style={{ background: 'none', border: 'none', fontSize: 24, cursor: 'pointer', color: ct, width: 44, height: 44 }}>☰</button>}
          </div>
        </div>
      </nav>

      {/* Menu (hors de la barre : sinon le flou de la barre le coupe) */}
      {menuReplie && menuOuvert && (
        <>
          <div onClick={() => setMenuOuvert(false)} style={{ position: isPreview ? 'absolute' : 'fixed', inset: 0, background: 'rgba(0,0,0,.35)', zIndex: 200 }} />
          <div role="dialog" aria-modal="true" aria-label="Menu" style={{ position: isPreview ? 'absolute' : 'fixed', top: 0, right: 0, bottom: isPreview ? undefined : 0, minHeight: isPreview ? 520 : undefined, width: 'min(280px, 85%)', background: cf, padding: '72px 24px 32px', display: 'flex', flexDirection: 'column', zIndex: 201, overflowY: 'auto' }}>
            <button type="button" aria-label="Fermer le menu" onClick={() => setMenuOuvert(false)} style={{ position: 'absolute', top: 12, right: 12, width: 44, height: 44, background: 'none', border: 'none', fontSize: 22, cursor: 'pointer', color: ct }}>✕</button>
            {liens.map(l => (
              <button key={l.id} type="button" onClick={() => aller(l.id)} style={{ background: 'none', border: 'none', borderBottom: `1px solid ${voile(cp, '18')}`, textAlign: 'left', padding: '14px 0', fontSize: 14, fontFamily: SANS, letterSpacing: '0.08em', textTransform: 'uppercase', fontWeight: 500, color: ct, cursor: 'pointer' }}>{l.nom}</button>
            ))}
          </div>
        </>
      )}

      {/* ── HERO ── */}
      <header style={{ display: 'flex', flexDirection: isMobile ? 'column-reverse' : 'row', minHeight: isMobile || isPreview ? undefined : '100vh', paddingTop: isPreview ? 0 : 68 }}>
        <div style={{ flex: isMobile ? undefined : '1 1 50%', minWidth: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 24, padding: isMobile ? '40px 18px' : '64px 48px', textAlign: isMobile ? 'center' : 'left' }}>
          <p style={{ ...surtitre, marginBottom: 0 }}>{config.heroAnnonce}</p>
          <h1 style={{ fontFamily: police, fontSize: Math.round(Math.max(38, Math.min(80, largeur * 0.065))), fontWeight: 400, lineHeight: 1.1 }}>
            {config.prenomMarie1} <span style={{ color: cp }}>♥</span> {config.prenomMarie2}
          </h1>
          <div>
            {quand && <p style={info}><strong>Date :</strong> {quand}</p>}
            {config.lieu && <p style={info}><strong>Lieu :</strong> {config.lieu}</p>}
          </div>
        </div>
        <div ref={heroRef} style={{ flex: isMobile ? undefined : '1 1 50%', height: isMobile ? 380 : undefined, minHeight: isPreview && !isMobile ? 520 : undefined, backgroundColor: '#f0e8e0', backgroundImage: fondImage(config.heroPhoto), backgroundSize: 'cover', backgroundPosition: 'center 50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <button type="button" aria-label={config.boutonRSVP} onClick={() => setRsvpOuvert(true)} style={{ width: 64, height: 64, borderRadius: '50%', border: 'none', background: 'rgba(255,255,255,0.88)', cursor: 'pointer', fontSize: 28, color: cp, boxShadow: '0 4px 20px rgba(0,0,0,0.2)' }}>♥</button>
        </div>
      </header>

      {/* ── COMPTE À REBOURS ── */}
      <section style={{ ...section(cf), textAlign: 'center', borderTop: `1px solid ${voile(cp, '18')}` }}>
        {dateValide && (
          <>
            <p style={{ ...surtitre, marginBottom: 24 }}>Le grand jour dans</p>
            <CompteARebours cible={date.getTime()} couleur={cp} texte={ct} />
          </>
        )}
        <button type="button" onClick={() => setRsvpOuvert(true)} style={{ ...boutonPlein, marginTop: 32 }}>💌 {config.boutonRSVP}</button>
      </section>

      {/* ── LE COUPLE ── */}
      <section id="vpm-couple" style={section('#fff')}>
        <div style={{ maxWidth: 900, margin: '0 auto', textAlign: 'center', color: '#2c1810' }}>
          <p className="vpm-reveal" style={surtitre}>BONJOUR À TOUS !</p>
          <h2 className="vpm-reveal vpm-d1" style={{ ...titre(52), color: '#2c1810', marginBottom: 36 }}>{config.coupleMessage}</h2>
          <div className="vpm-reveal vpm-d2" style={{ display: 'flex', justifyContent: 'center', maxWidth: 720, margin: '0 auto 36px', position: 'relative' }}>
            {[{ src: config.photo1, nom: config.prenomMarie2 }, { src: config.photo2, nom: config.prenomMarie1 }].map((p, i) => (
              <div key={i} className="vpm-zoom" style={{ flex: 1, minWidth: 0, aspectRatio: '3/4', overflow: 'hidden', background: i ? '#e0d0c4' : '#e8ddd6', borderRadius: i ? '0 4px 4px 0' : '4px 0 0 4px' }}>
                {p.src && <img src={p.src} alt={p.nom} loading="lazy" onError={cacherSiCassee} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top' }} />}
              </div>
            ))}
            <div style={{ position: 'absolute', left: '50%', top: '55%', transform: 'translate(-50%, -50%)', background: '#fff', borderRadius: '50%', width: 64, height: 64, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 20px rgba(0,0,0,0.15)' }}>
              <Anneaux couleur={cp} largeur={36} />
            </div>
          </div>
          <p className="vpm-reveal vpm-d3" style={{ fontStyle: 'italic', fontSize: 18, color: '#2c1810bb', lineHeight: 1.7, maxWidth: 600, margin: '0 auto' }}>{config.citation}</p>
          {config.coupleDescription && <p className="vpm-reveal" style={{ fontSize: 14, fontFamily: SANS, color: '#2c1810aa', lineHeight: 1.7, maxWidth: 600, margin: '20px auto 0' }}>{config.coupleDescription}</p>}
        </div>
      </section>

      {/* ── NOTRE HISTOIRE ── */}
      {config.histoire.length > 0 && (
        <section id="vpm-histoire" style={section(cf)}>
          <div style={{ maxWidth: 1100, margin: '0 auto' }}>
            <div style={{ textAlign: 'center', marginBottom: isMobile ? 36 : 64 }}>
              <p className="vpm-reveal" style={surtitre}>NOTRE HISTOIRE</p>
              <h2 className="vpm-reveal vpm-d1" style={{ ...titre(52), maxWidth: 600, margin: '0 auto' }}>{config.histoireTitre}</h2>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: colonnes(Math.min(4, config.histoire.length), 2, 1), gap: isMobile ? 14 : 2 }}>
              {config.histoire.map((e, i) => (
                <div key={i} className={`vpm-reveal vpm-d${i % 4}`} style={{ background: '#fff', color: '#2c1810', padding: isMobile ? '28px 20px' : '40px 28px', textAlign: 'center' }}>
                  {e.date && <p style={{ ...surtitre, fontSize: 11, marginBottom: 12 }}>{e.date}</p>}
                  <h3 style={{ fontFamily: police, fontSize: 24, fontWeight: 400, marginBottom: 14 }}>{e.titre}</h3>
                  <p style={{ fontSize: 14, fontFamily: SANS, color: '#2c1810aa', lineHeight: 1.7 }}>{e.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── CÉRÉMONIE ── */}
      {etapes.length > 0 && (
        <section id="vpm-ceremonie" style={section('#fff')}>
          <div style={{ maxWidth: 1200, margin: '0 auto' }}>
            <h2 className="vpm-reveal" style={{ ...titre(48), color: '#2c1810', marginBottom: isMobile ? 32 : 48, textAlign: 'center' }}>{config.ceremonieTitre}</h2>
            <div className="vpm-reveal vpm-d1" style={{ display: 'flex', borderRadius: 16, overflow: 'hidden', boxShadow: '0 4px 32px rgba(0,0,0,0.08)', flexDirection: isMobile ? 'column' : 'row' }}>
              <div style={{ flex: '1 1 45%', minWidth: 0, background: cf, padding: isMobile ? '24px 20px' : '48px 40px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                {etapes.length > 1 && (
                  <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginBottom: 16 }}>
                    <button type="button" aria-label="Étape précédente" onClick={() => setEtape((iEtape - 1 + etapes.length) % etapes.length)} style={fleche}>‹</button>
                    <button type="button" aria-label="Étape suivante" onClick={() => setEtape((iEtape + 1) % etapes.length)} style={fleche}>›</button>
                  </div>
                )}
                <h3 style={{ ...titre(36), marginBottom: 20 }}>{etapes[iEtape].titre}</h3>
                <p style={{ fontSize: 14, fontFamily: SANS, color: doux, lineHeight: 1.8, marginBottom: 24 }}>{etapes[iEtape].description}</p>
                {etapes[iEtape].heure && <p style={info}><strong>Heure :</strong> <span style={{ color: cp }}>{etapes[iEtape].heure}</span></p>}
                {etapes[iEtape].lieu && <p style={info}><strong>Lieu :</strong> <span style={{ color: cp }}>{etapes[iEtape].lieu}</span></p>}
                {etapes.length > 1 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', marginTop: 20 }}>
                    {etapes.map((e, i) => (
                      <button key={i} type="button" aria-label={`Étape ${i + 1} : ${e.titre}`} onClick={() => setEtape(i)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '10px 4px' }}>
                        <span style={{ display: 'block', width: i === iEtape ? 24 : 8, height: 8, borderRadius: 4, background: i === iEtape ? cp : voile(cp, '44'), transition: 'all .3s' }} />
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div style={{ flex: isMobile ? undefined : '1 1 55%', position: 'relative', height: isMobile ? 260 : undefined, minHeight: isMobile ? undefined : 420, background: '#e8ddd6' }}>
                {dateValide && (
                  <div style={{ position: 'absolute', top: 16, left: 16, zIndex: 1, background: '#fff', color: '#2c1810', padding: '12px 16px', textAlign: 'center', boxShadow: '0 4px 16px rgba(0,0,0,0.1)' }}>
                    <div style={{ fontSize: 28, fontWeight: 800, lineHeight: 1, fontFamily: SANS }}>{date.getDate()}</div>
                    <div style={{ fontSize: 11, fontFamily: SANS, letterSpacing: '0.1em', textTransform: 'uppercase' }}>{date.toLocaleDateString('fr-CA', { month: 'long' })}</div>
                  </div>
                )}
                {etapes[iEtape].photo && <img key={etapes[iEtape].photo} src={etapes[iEtape].photo} alt="" onError={cacherSiCassee} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ── PROCHES ── */}
      {config.temoins.length > 0 && (
        <section id="vpm-proches" style={section(cf)}>
          <div style={{ maxWidth: 1100, margin: '0 auto', textAlign: 'center' }}>
            <p className="vpm-reveal" style={surtitre}>{config.temoinsDescription}</p>
            <h2 className="vpm-reveal vpm-d1" style={{ ...titre(44), maxWidth: 600, margin: `0 auto ${isMobile ? 32 : 56}px` }}>{config.temoinsTitre}</h2>
            <div style={{ display: 'grid', gridTemplateColumns: colonnes(Math.min(4, Math.max(2, config.temoins.length)), 3, 2), gap: isMobile ? 12 : 20 }}>
              {config.temoins.map((t, i) => (
                <div key={i} className={`vpm-reveal vpm-d${i % 4} vpm-zoom`} style={{ borderRadius: 8, overflow: 'hidden', boxShadow: '0 2px 16px rgba(0,0,0,0.06)', background: '#fff', color: '#2c1810' }}>
                  <div style={{ aspectRatio: '3/4', overflow: 'hidden', background: '#e8ddd6' }}>
                    {t.photo && <img src={t.photo} alt={t.nom} loading="lazy" onError={cacherSiCassee} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top' }} />}
                  </div>
                  <div style={{ padding: '14px 8px' }}>
                    <h3 style={{ fontFamily: police, fontSize: 18, fontWeight: 400, marginBottom: 4 }}>{t.nom}</h3>
                    <p style={{ fontSize: 12, fontFamily: SANS, color: '#2c181099' }}>{t.role}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── GALERIE ── */}
      {photos.length > 0 && (
        <section id="vpm-galerie" style={section('#fff')}>
          <div style={{ maxWidth: 1280, margin: '0 auto' }}>
            <div className="vpm-reveal" style={{ textAlign: 'center', marginBottom: isMobile ? 28 : 48 }}>
              <p style={surtitre}>GALERIE PHOTOS</p>
              <h2 style={{ ...titre(44), color: '#2c1810', maxWidth: 560, margin: '0 auto', whiteSpace: 'pre-line' }}>{config.galerieTitre}</h2>
            </div>
            <div className="vpm-reveal vpm-d1" style={{ display: 'grid', gridTemplateColumns: isMobile ? 'repeat(2, minmax(0, 1fr))' : 'repeat(4, minmax(0, 1fr))', gridAutoRows: isMobile ? 150 : 200, gridAutoFlow: 'dense', gap: 4 }}>
              {photos.map((url, i) => (
                <button key={i} type="button" className="vpm-zoom" aria-label={`Agrandir la photo ${i + 1}`} onClick={() => setPhoto(i)}
                  style={{ border: 'none', cursor: 'pointer', overflow: 'hidden', background: '#e8ddd6', gridRow: !isMobile && (i === 0 || i === 3) ? 'span 2' : undefined }}>
                  <img src={url} alt="" loading="lazy" onError={cacherSiCassee} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── ÉTIQUETTE ── */}
      {config.faq.length > 0 && (
        <section style={section(cf)}>
          <div style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', gap: isMobile ? 32 : 64, alignItems: isMobile ? 'stretch' : 'flex-start', flexDirection: isMobile ? 'column' : 'row' }}>
            <div className="vpm-reveal" style={{ flex: '1 1 0', minWidth: 0 }}>
              <p style={surtitre}>ÉTIQUETTE</p>
              <h2 style={{ ...titre(40), marginBottom: 24 }}>{config.faqTitre}</h2>
              {config.faq.map((item, i) => (
                <div key={i} style={{ borderBottom: `1px solid ${voile(cp, '22')}` }}>
                  <button type="button" aria-expanded={faqOuverte === i} onClick={() => setFaqOuverte(faqOuverte === i ? null : i)}
                    style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, padding: '18px 0', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left' }}>
                    <span style={{ fontFamily: police, fontSize: 19, color: faqOuverte === i ? cp : ct, minWidth: 0 }}>{item.question}</span>
                    <span style={{ fontSize: 18, color: cp, transition: 'transform .3s', transform: faqOuverte === i ? 'rotate(180deg)' : 'none', flexShrink: 0 }}>⌄</span>
                  </button>
                  {faqOuverte === i && <p style={{ fontSize: 14, fontFamily: SANS, color: doux, lineHeight: 1.8, paddingBottom: 20, whiteSpace: 'pre-line' }}>{item.reponse}</p>}
                </div>
              ))}
            </div>
            {config.faqPhoto && (
              <div className="vpm-reveal vpm-d2" style={{ flex: isMobile ? undefined : '1 1 0', borderRadius: 12, overflow: 'hidden', aspectRatio: '4/5', background: '#e8ddd6' }}>
                <img src={config.faqPhoto} alt="" loading="lazy" onError={cacherSiCassee} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
            )}
          </div>
        </section>
      )}

      {/* ── RÉSERVATION ET ABONNEMENT (add-ons) ── */}
      <AddonsReservationVitrine siteId={siteId} reservationActive={reservationActive} abonnementActif={abonnementActif}
        idReservation="vpm-reserver" idAbonnement="vpm-abonnements" theme={themeAddon} />

      {/* ── CONTACT (add-on) ── */}
      <section id="vpm-contact" style={section('#fff')}>
        <div style={{ maxWidth: 640, margin: '0 auto' }}>
          <h2 style={{ ...titre(40), color: '#2c1810', textAlign: 'center', marginBottom: 12 }}>{config.contactTitre}</h2>
          <p style={{ fontSize: 15, fontFamily: SANS, color: '#2c1810aa', lineHeight: 1.7, textAlign: 'center', marginBottom: 28 }}>{config.contactTexte}</p>
          <AddonContactVitrine
            isMobile={isMobile}
            theme={{ primary: cp, bg: '#ffffff', text: '#2c1810', textDim: '#6e5a50', border: '#e8dccf', fontTitre: police, fontTexte: SANS }}
            data={{
              titre: 'Votre message',
              champs: [
                { id: 'nom', type: 'text', label: 'Nom', requis: true },
                { id: 'email', type: 'email', label: 'Courriel', requis: true },
                { id: 'telephone', type: 'tel', label: 'Téléphone', largeurPleine: true },
                { id: 'message', type: 'textarea', label: 'Message', requis: true, largeurPleine: true },
              ],
              boutonTexte: 'Envoyer',
              messageSuccesTitre: 'Message envoyé',
              messageSuccesTexte: 'Merci ! Nous vous répondons dès que possible.',
              endpoint: '/api/vitrines-contact',
              vendeurId: vendeurId || 0,
              templateId: 'vitrine-pro-mariage',
            }}
          />
        </div>
      </section>

      {pubActive && !!vendeurId && (
        <AddonPubSponsor theme={themeAddon}
          data={{ siteId: vendeurId, gestionnaireId: vendeurId, pubActive, categorieSite: 'general', titreLabel: 'Nos partenaires' }} />
      )}

      {/* ── FOOTER ── */}
      <footer style={{ padding: isMobile ? '56px 18px 28px' : '80px 48px 32px', borderTop: `1px solid ${voile(cp, '22')}`, textAlign: 'center' }}>
        <p style={surtitre}>{config.heroAnnonce}</p>
        <h2 style={{ ...titre(72), marginBottom: 20 }}>{config.prenomMarie1} <span style={{ color: cp }}>♥</span> {config.prenomMarie2}</h2>
        {quand && <p style={info}><strong>Date :</strong> {quand}</p>}
        {config.lieu && <p style={info}><strong>Lieu :</strong> {config.lieu}</p>}
        {config.adresse && <p style={info}><a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(config.adresse)}`} target="_blank" rel="noopener noreferrer" style={{ color: 'inherit' }}>{config.adresse}</a></p>}
        {config.telephone && <p style={info}><strong>Téléphone :</strong> <a href={`tel:${config.telephone.replace(/[^0-9+]/g, '')}`} style={{ color: 'inherit', textDecoration: 'none' }}>{config.telephone}</a></p>}
        {!!vendeurId && (
          <div style={{ maxWidth: 900, margin: '32px auto 0', textAlign: 'left' }}>
            <BoutiqueInfolettre gestionnaireId={vendeurId} couleur={cp}
              theme={{ titre: ct, doux, bord: voile(cp, '33'), champFond: '#ffffff', champBord: voile(cp, '88'), champTexte: '#2c1810', boutonTexte: texteSur(cp) }} />
          </div>
        )}
        <div style={{ height: 1, background: voile(cp, '22'), maxWidth: 400, margin: '32px auto 20px' }} />
        <p style={{ fontSize: 12, fontFamily: SANS, color: voile(ct, '99') }}>{config.copyright}</p>
        {!cacherBadge && <p style={{ fontSize: 11, fontFamily: SANS, color: voile(ct, '99'), marginTop: 8 }}>Propulsé par <strong>e-Vend Studio</strong></p>}
      </footer>

      {rsvpOuvert && <ModalRSVP config={config} vendeurId={vendeurId} onClose={() => setRsvpOuvert(false)} />}
      {photo !== null && photos[photo] && <Lightbox photos={photos} index={photo} onClose={() => setPhoto(null)} onAller={allerPhoto} />}
    </div>
  );
}