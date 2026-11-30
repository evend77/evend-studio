// src/templates/TemplateEvenementiel.tsx
// e-Vend Studio — Template « Événementiel » (vitrine-evenementiel)
// Noir et or : compte à rebours, à propos, programme numéroté, invités,
// billetterie, photos, lieu avec plan et contact.
// Add-ons branchés ici : Contact, Pub sponsor, « Cacher Propulsé par », Infolettre.

import { useEffect, useState } from 'react';
import AddonContactVitrine from '../addons/contact/AddonContactVitrine';
import AddonPubSponsor from '../addons/pub-sponsor/AddonPubSponsor';
import AddonsReservationVitrine, { PropsReservationVitrine } from '../addons/vitrine/AddonsReservationVitrine';
import BoutiqueInfolettre from '../components/BoutiqueInfolettre';
import { completer, lienReseau, lienWeb, pex, texteSur, useCacherBadge, useLargeur, voile } from './communVitrine';

// ─── TYPES ────────────────────────────────────────────────────────────────────

export interface Activite { jour: string; heure: string; titre: string; desc: string; }
export interface Invite { nom: string; role: string; photo: string; }
export interface Billet { nom: string; prix: string; desc: string; lien: string; vedette: boolean; }
export type PoliceEvenement = 'prestige' | 'moderne' | 'affiche';
export type SectionEvenement = 'rebours' | 'apropos' | 'programme' | 'invites' | 'billets' | 'photos' | 'lieu' | 'contact';

export interface ConfigEvenement {
  nom: string;
  surtitre: string;
  accroche: string;
  logo: string;
  photoHero: string;
  date: string;      // AAAA-MM-JJ
  heure: string;     // HH:MM
  dateFin: string;   // AAAA-MM-JJ (facultatif)
  lieu: string;
  adresse: string;
  ville: string;
  billetterieUrl: string;
  texteBillets: string;
  titreApropos: string;
  apropos: string;
  titreProgramme: string;
  programme: Activite[];
  titreInvites: string;
  invites: Invite[];
  titreBillets: string;
  billets: Billet[];
  titrePhotos: string;
  photos: { url: string }[];
  courriel: string;
  telephone: string;
  instagram: string;
  facebook: string;
  couleurFond: string;
  couleurTexte: string;
  couleurAccent: string;
  police: PoliceEvenement;
  sections: Record<SectionEvenement, boolean>;
}

// Date de démonstration : toujours dans 45 jours pour que le compte à rebours soit visible
const dansJours = (n: number) => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);

// ─── CONTENU PAR DÉFAUT (démo) — photos Pexels, libres de droits ──────────────

export const CONFIG_EVENEMENT_DEFAUT: ConfigEvenement = {
  nom: 'Soirée Éclat',
  surtitre: 'Édition annuelle',
  accroche: 'Une journée de rencontres, d’idées et de célébration.',
  logo: '',
  photoHero: pex(28904962, 1920),
  date: dansJours(45),
  heure: '09:00',
  dateFin: '',
  lieu: 'Salle à confirmer',
  adresse: '',
  ville: 'Montréal, Québec',
  billetterieUrl: '',
  texteBillets: 'Obtenir mes billets',
  titreApropos: 'L’événement',
  apropos: 'Conférences, ateliers et réseautage réunis au même endroit. Venez apprendre, échanger et repartir avec des contacts qui comptent.',
  titreProgramme: 'Programme',
  programme: [
    { jour: '', heure: '9 h', titre: 'Accueil et café', desc: 'Inscription et premières rencontres.' },
    { jour: '', heure: '10 h', titre: 'Conférence d’ouverture', desc: 'Le coup d’envoi de la journée.' },
    { jour: '', heure: '12 h', titre: 'Dîner et kiosques', desc: 'Visitez les partenaires.' },
    { jour: '', heure: '14 h', titre: 'Ateliers', desc: 'Trois parcours au choix.' },
    { jour: '', heure: '17 h', titre: 'Cocktail de clôture', desc: 'Réseautage et remerciements.' },
  ],
  titreInvites: 'Nos invités',
  invites: [
    { nom: 'Nom de l’invité', role: 'Conférence d’ouverture', photo: '' },
    { nom: 'Nom de l’invité', role: 'Atelier', photo: '' },
    { nom: 'Nom de l’invité', role: 'Animation', photo: '' },
  ],
  titreBillets: 'Billetterie',
  billets: [
    { nom: 'Admission', prix: '45 $', desc: 'Accès à la journée complète', lien: '', vedette: false },
    { nom: 'VIP', prix: '95 $', desc: 'Journée complète\nPlaces réservées\nCocktail privé', lien: '', vedette: true },
    { nom: 'Étudiant', prix: '25 $', desc: 'Sur présentation d’une carte valide', lien: '', vedette: false },
  ],
  titrePhotos: 'En images',
  photos: [{ url: pex(2263435, 900) }, { url: pex(39351603, 900) }, { url: pex(4491459, 900) }],
  courriel: '',
  telephone: '',
  instagram: '',
  facebook: '',
  couleurFond: '#0b0b0c',
  couleurTexte: '#f3efe6',
  couleurAccent: '#c9a45c',
  police: 'prestige',
  sections: { rebours: true, apropos: true, programme: true, invites: true, billets: true, photos: true, lieu: true, contact: true },
};

export const completerEvenement = (c: any): ConfigEvenement => completer(CONFIG_EVENEMENT_DEFAUT, c);

export const POLICES_EVENEMENT: Record<PoliceEvenement, { nom: string; titre: string; texte: string; url: string }> = {
  prestige: { nom: 'Prestige', titre: "'Cinzel', Georgia, serif",     texte: "'Inter', sans-serif", url: 'https://fonts.googleapis.com/css2?family=Cinzel:wght@500;700&family=Inter:wght@300;400;500;600&display=swap' },
  moderne:  { nom: 'Moderne',  titre: "'Syne', sans-serif",           texte: "'Inter', sans-serif", url: 'https://fonts.googleapis.com/css2?family=Syne:wght@600;800&family=Inter:wght@300;400;500;600&display=swap' },
  affiche:  { nom: 'Affiche',  titre: "'Bebas Neue', Impact, sans-serif", texte: "'Inter', sans-serif", url: 'https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Inter:wght@300;400;500;600&display=swap' },
};

// ─── DATES (heure du Québec) ──────────────────────────────────────────────────

// Instant précis d'une date et d'une heure saisies, interprétées à Toronto / Montréal
export function instantQuebec(date: string, heure: string): number | null {
  const d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date || '');
  if (!d) return null;
  const h = /^(\d{1,2}):(\d{2})$/.exec(heure || '');
  const voulu = Date.UTC(+d[1], +d[2] - 1, +d[3], h ? +h[1] : 0, h ? +h[2] : 0);
  const format = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Toronto', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  const decalage = (t: number) => {
    const p = format.formatToParts(new Date(t));
    const v = (n: string) => Number(p.find(x => x.type === n)?.value);
    return Date.UTC(v('year'), v('month') - 1, v('day'), v('hour'), v('minute')) - t;
  };
  const essai = voulu - decalage(voulu);
  return voulu - decalage(essai);
}

const dateLongue = (date: string) => {
  const d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date || '');
  if (!d) return '';
  return new Intl.DateTimeFormat('fr-CA', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(Date.UTC(+d[1], +d[2] - 1, +d[3], 12));
};

// ─── COMPTE À REBOURS ─────────────────────────────────────────────────────────

function Rebours({ date, heure, dateFin, police, accent, trait }: { date: string; heure: string; dateFin: string; police: string; accent: string; trait: string }) {
  const [maintenant, setMaintenant] = useState(() => Date.now());
  useEffect(() => { const t = setInterval(() => setMaintenant(Date.now()), 1000); return () => clearInterval(t); }, []);

  const debut = instantQuebec(date, heure);
  if (debut === null) return null;
  const dernier = instantQuebec(dateFin && dateFin >= date ? dateFin : date, '23:59')!;
  if (maintenant >= debut) {
    return <p role="status" style={{ fontFamily: police, fontSize: 24, color: accent, margin: '34px 0 0' }}>{maintenant <= dernier ? 'C’est en cours !' : 'Événement terminé — merci !'}</p>;
  }
  const reste = Math.floor((debut - maintenant) / 1000);
  const cases: [number, string][] = [
    [Math.floor(reste / 86400), 'jours'], [Math.floor(reste / 3600) % 24, 'heures'], [Math.floor(reste / 60) % 60, 'min'], [reste % 60, 'sec'],
  ];
  return (
    <div role="timer" aria-label="Compte à rebours" style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 34 }}>
      {cases.map(([n, nom]) => (
        <div key={nom} style={{ width: 82, maxWidth: '23%', padding: '12px 4px', border: `1px solid ${trait}`, background: 'rgba(0,0,0,.45)' }}>
          <div style={{ fontFamily: police, fontSize: 30, color: accent, fontVariantNumeric: 'tabular-nums' }}>{String(n).padStart(2, '0')}</div>
          <div style={{ fontSize: 10, letterSpacing: '.18em', textTransform: 'uppercase', color: '#fff' }}>{nom}</div>
        </div>
      ))}
    </div>
  );
}

// ─── COMPOSANT ────────────────────────────────────────────────────────────────

interface Props extends PropsReservationVitrine {
  config?: Partial<ConfigEvenement>;
  vendeurId?: number;
  pubActive?: boolean;
  isPreview?: boolean;
}

export default function TemplateEvenementiel({ config: partiel, vendeurId, pubActive, isPreview, siteId, reservationActive, abonnementActif }: Props) {
  const c = completerEvenement(partiel);
  const police = POLICES_EVENEMENT[c.police] || POLICES_EVENEMENT.prestige;
  const fond = c.couleurFond, texte = c.couleurTexte, accent = c.couleurAccent;
  const doux = voile(texte, 'a8');
  const trait = voile(accent, '4d');

  const { racine, largeur } = useLargeur();
  const mobile = largeur < 820;
  // Avec Réserver / Abonnements, le menu a deux entrées de plus : il se replie plus tôt
  const menuReduit = mobile || ((!!reservationActive || !!abonnementActif) && largeur < 960);
  const cacherBadge = useCacherBadge(vendeurId);
  const [menuOuvert, setMenuOuvert] = useState(false);
  const [defile, setDefile] = useState(false);
  const [jourChoisi, setJourChoisi] = useState('');

  useEffect(() => {
    if (isPreview) return;
    const surDefilement = () => setDefile(window.scrollY > 40);
    surDefilement();
    window.addEventListener('scroll', surDefilement, { passive: true });
    return () => window.removeEventListener('scroll', surDefilement);
  }, [isPreview]);
  useEffect(() => {
    if (!menuOuvert) return;
    const clavier = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenuOuvert(false); };
    window.addEventListener('keydown', clavier);
    return () => window.removeEventListener('keydown', clavier);
  }, [menuOuvert]);

  const sec = c.sections;
  const programme = c.programme.filter(a => a.titre);
  const jours = Array.from(new Set(programme.map(a => (a.jour || '').trim()).filter(Boolean)));
  const jourActif = jours.includes(jourChoisi) ? jourChoisi : jours[0] || '';
  const activites = jours.length > 1 ? programme.filter(a => !a.jour.trim() || a.jour.trim() === jourActif) : programme;
  const invites = c.invites.filter(i => i.nom.trim());
  const billets = c.billets.filter(b => b.nom.trim());
  const photos = c.photos.filter(p => p.url);
  const billetterie = lienWeb(c.billetterieUrl);
  const adressePlan = [c.adresse, c.ville].map(s => s.trim()).filter(Boolean).join(', ');
  const reseaux = [
    { nom: 'Instagram', url: lienReseau(c.instagram, 'https://instagram.com/') },
    { nom: 'Facebook', url: lienReseau(c.facebook, 'https://facebook.com/') },
  ].filter(r => r.url);
  const dateTexte = [dateLongue(c.date), c.dateFin && c.dateFin > c.date ? `au ${dateLongue(c.dateFin)}` : ''].filter(Boolean).join(' ');

  const voir = {
    apropos: sec.apropos && !!c.apropos.trim(),
    programme: sec.programme && programme.length > 0,
    invites: sec.invites && invites.length > 0,
    billets: sec.billets && billets.length > 0,
    photos: sec.photos && photos.length > 0,
    lieu: sec.lieu && !!(c.lieu || adressePlan),
    contact: sec.contact,
  };
  const liens = ([['apropos', c.titreApropos], ['programme', c.titreProgramme], ['invites', c.titreInvites], ['billets', c.titreBillets], ['lieu', 'Lieu'], ['contact', 'Contact']] as [keyof typeof voir, string][])
    .filter(([id]) => voir[id]) as [string, string][];
  liens.splice(Math.max(0, liens.length - (voir.contact ? 1 : 0)), 0, ...([...(reservationActive ? [['reserver', 'Réserver']] : []), ...(abonnementActif ? [['abonnements', 'Abonnements']] : [])] as [string, string][]));

  const allerA = (id: string) => {
    setMenuOuvert(false);
    racine.current?.querySelector(`#ev-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const marge = mobile ? '0 18px' : '0 40px';
  const espace = mobile ? '70px 0' : '116px 0';
  const titre = (t: string) => (
    <div style={{ textAlign: 'center', marginBottom: mobile ? 34 : 56 }}>
      <h2 style={{ fontFamily: police.titre, fontSize: mobile ? 30 : 46, fontWeight: 500, margin: 0, letterSpacing: '.04em', lineHeight: 1.2 }}>{t}</h2>
      <span style={{ display: 'block', width: 60, height: 1, background: accent, margin: '18px auto 0' }} />
    </div>
  );
  const barrePleine = defile || menuOuvert;

  return (
    <div ref={racine} className="ev" style={{ background: fond, color: texte, fontFamily: police.texte, minHeight: isPreview ? undefined : '100vh', position: 'relative', overflowWrap: 'break-word' }}>
      <link rel="stylesheet" href={police.url} />
      <style>{`
        .ev *, .ev *::before, .ev *::after { box-sizing: border-box; }
        .ev a { color: inherit; }
        .ev section { scroll-margin-top: 66px; }
        .ev a.ev-btn, .ev button.ev-btn { display: inline-block; background: ${accent}; color: ${texteSur(accent)}; border: 1px solid ${accent}; padding: 14px 32px; font: 600 12px ${police.texte}; letter-spacing: .18em; text-transform: uppercase; text-decoration: none; cursor: pointer; transition: transform .2s, box-shadow .25s; }
        .ev a.ev-btn2, .ev button.ev-btn2 { background: transparent; color: inherit; }
        .ev-btn:hover { transform: translateY(-2px); box-shadow: 0 0 28px ${voile(accent, '66')}; }
        .ev-lien { background: none; border: none; color: inherit; cursor: pointer; font: 500 11px ${police.texte}; letter-spacing: .18em; text-transform: uppercase; padding: 8px 0; border-bottom: 1px solid transparent; }
        .ev-lien:hover { border-bottom-color: ${accent}; }
        .ev-ligne { transition: background .3s; }
        .ev-ligne:hover { background: ${voile(accent, '12')}; }
        .ev-photo { overflow: hidden; }
        .ev-photo img { display: block; width: 100%; height: 100%; object-fit: cover; transition: transform .7s cubic-bezier(.2,.7,.2,1); }
        .ev-photo:hover img { transform: scale(1.07); }
        .ev-monte { animation: evMonte 1s ease both; }
        @keyframes evMonte { from { opacity: 0; transform: translateY(24px); } to { opacity: 1; transform: none; } }
        .ev-contact .evend-addon-contact .ea-btn { color: ${texteSur(accent)}; }
        @media (prefers-reduced-motion: reduce) { .ev-monte { animation: none; } .ev-photo img { transition: none; } }
      `}</style>

      {/* ── MENU ── */}
      <header style={{ position: isPreview ? 'absolute' : 'fixed', top: 0, left: 0, right: 0, zIndex: 200, background: barrePleine ? voile(fond, 'f2') : 'transparent', color: barrePleine ? texte : '#fff', borderBottom: `1px solid ${barrePleine ? trait : 'transparent'}`, transition: 'background .3s' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: mobile ? '0 14px' : '0 40px', height: 66, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
          {c.logo
            ? <img src={c.logo} alt={c.nom} style={{ height: 38, maxWidth: 170, objectFit: 'contain' }} />
            : <span style={{ fontFamily: police.titre, fontSize: 19, letterSpacing: '.1em', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{c.nom}</span>}
          {menuReduit ? (
            <button type="button" aria-label={menuOuvert ? 'Fermer le menu' : 'Ouvrir le menu'} aria-expanded={menuOuvert} onClick={() => setMenuOuvert(o => !o)}
              style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', width: 44, height: 44, fontSize: 24, flexShrink: 0 }}>{menuOuvert ? '✕' : '☰'}</button>
          ) : (
            <nav style={{ display: 'flex', gap: 26 }}>
              {liens.map(([id, nom]) => <button key={id} type="button" className="ev-lien" onClick={() => allerA(id)}>{nom}</button>)}
            </nav>
          )}
        </div>
        {menuReduit && menuOuvert && (
          <nav style={{ background: fond, color: texte, display: 'flex', flexDirection: 'column' }}>
            {liens.map(([id, nom]) => (
              <button key={id} type="button" onClick={() => allerA(id)} style={{ background: 'none', border: 'none', borderTop: `1px solid ${trait}`, color: texte, padding: '17px 20px', font: `500 13px ${police.texte}`, letterSpacing: '.16em', textTransform: 'uppercase', cursor: 'pointer' }}>{nom}</button>
            ))}
          </nav>
        )}
      </header>

      {/* ── COUVERTURE ── */}
      <div style={{ position: 'relative', minHeight: isPreview ? 620 : '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0b0b0c', overflow: 'hidden' }}>
        {c.photoHero && <img src={c.photoHero} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />}
        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at center, rgba(0,0,0,.55) 0%, rgba(0,0,0,.82) 100%)' }} />
        <div className="ev-monte" style={{ position: 'relative', textAlign: 'center', color: '#fff', padding: '100px 18px 70px', width: '100%', maxWidth: 1000 }}>
          {c.surtitre && <p style={{ fontSize: 11, letterSpacing: '.36em', textTransform: 'uppercase', color: texteSur(accent) === '#111' ? accent : '#fff', margin: '0 0 22px' }}>{c.surtitre}</p>}
          <h1 style={{ fontFamily: police.titre, fontWeight: 700, fontSize: mobile ? 40 : largeur < 1100 ? 68 : 88, lineHeight: 1.1, margin: 0, letterSpacing: '.03em' }}>{c.nom}</h1>
          {c.accroche && <p style={{ fontSize: mobile ? 15 : 18, fontWeight: 300, lineHeight: 1.7, margin: '22px auto 0', maxWidth: 620 }}>{c.accroche}</p>}
          <p style={{ margin: '24px 0 0', fontSize: 14, letterSpacing: '.06em' }}>
            {dateTexte}{dateTexte && (c.lieu || c.ville) ? <span style={{ color: accent }}> ◆ </span> : ''}{[c.lieu, c.ville].filter(Boolean).join(', ')}
          </p>
          {sec.rebours && <Rebours date={c.date} heure={c.heure} dateFin={c.dateFin} police={police.titre} accent={texteSur(accent) === '#111' ? accent : '#fff'} trait={trait} />}
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap', marginTop: 34 }}>
            {billetterie
              ? <a className="ev-btn" href={billetterie} target="_blank" rel="noopener noreferrer">{c.texteBillets}</a>
              : voir.billets && <button type="button" className="ev-btn" onClick={() => allerA('billets')}>{c.titreBillets}</button>}
            {voir.programme && <button type="button" className="ev-btn ev-btn2" onClick={() => allerA('programme')}>{c.titreProgramme}</button>}
          </div>
        </div>
      </div>

      {/* ── À PROPOS ── */}
      {voir.apropos && (
        <section id="ev-apropos" style={{ padding: espace }}>
          <div style={{ maxWidth: 780, margin: '0 auto', padding: marge, textAlign: 'center' }}>
            {titre(c.titreApropos)}
            <p style={{ fontSize: mobile ? 17 : 21, fontWeight: 300, lineHeight: 1.85, margin: 0, whiteSpace: 'pre-line' }}>{c.apropos}</p>
          </div>
        </section>
      )}

      {/* ── PROGRAMME ── */}
      {voir.programme && (
        <section id="ev-programme" style={{ padding: espace, borderTop: `1px solid ${trait}` }}>
          <div style={{ maxWidth: 940, margin: '0 auto', padding: marge }}>
            {titre(c.titreProgramme)}
            {jours.length > 1 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 8, marginBottom: 30 }}>
                {jours.map(j => (
                  <button key={j} type="button" aria-pressed={j === jourActif} className={j === jourActif ? 'ev-btn' : 'ev-btn ev-btn2'} style={{ padding: '10px 22px' }} onClick={() => setJourChoisi(j)}>{j}</button>
                ))}
              </div>
            )}
            <div style={{ borderTop: `1px solid ${trait}` }}>
              {activites.map((a, i) => (
                <div key={i} className="ev-ligne" style={{ display: 'grid', gridTemplateColumns: mobile ? '52px minmax(0, 1fr)' : '80px 130px minmax(0, 1fr)', gap: mobile ? 10 : 20, padding: '26px 8px', borderBottom: `1px solid ${trait}`, alignItems: 'baseline' }}>
                  <span style={{ color: accent, fontFamily: police.titre, fontSize: 15 }}>[{String(i + 1).padStart(2, '0')}]</span>
                  {!mobile && <span style={{ fontSize: 14, letterSpacing: '.08em' }}>{a.heure}</span>}
                  <div style={{ minWidth: 0 }}>
                    {mobile && a.heure && <p style={{ margin: '0 0 4px', fontSize: 12, color: accent, letterSpacing: '.1em' }}>{a.heure}</p>}
                    <h3 style={{ fontFamily: police.titre, fontSize: mobile ? 19 : 23, fontWeight: 500, margin: 0 }}>{a.titre}</h3>
                    {a.desc && <p style={{ margin: '8px 0 0', fontSize: 14, lineHeight: 1.7, color: doux }}>{a.desc}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── INVITÉS ── */}
      {voir.invites && (
        <section id="ev-invites" style={{ padding: espace, borderTop: `1px solid ${trait}` }}>
          <div style={{ maxWidth: 1100, margin: '0 auto', padding: marge }}>
            {titre(c.titreInvites)}
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: mobile ? 20 : 36 }}>
              {invites.map((v, i) => (
                <article key={i} style={{ width: mobile ? 'calc(50% - 10px)' : 220, textAlign: 'center' }}>
                  <div className="ev-photo" style={{ width: '100%', maxWidth: 180, aspectRatio: '1 / 1', borderRadius: '50%', border: `1px solid ${accent}`, padding: 6, margin: '0 auto 18px' }}>
                    <div style={{ width: '100%', height: '100%', borderRadius: '50%', overflow: 'hidden', background: voile(accent, '14'), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40, color: accent, fontFamily: police.titre }}>
                      {v.photo ? <img src={v.photo} alt={v.nom} loading="lazy" /> : '✦'}
                    </div>
                  </div>
                  <h3 style={{ fontFamily: police.titre, fontSize: 18, fontWeight: 500, margin: 0 }}>{v.nom}</h3>
                  {v.role && <p style={{ margin: '7px 0 0', fontSize: 12, color: doux, letterSpacing: '.08em' }}>{v.role}</p>}
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── BILLETTERIE ── */}
      {voir.billets && (
        <section id="ev-billets" style={{ padding: espace, borderTop: `1px solid ${trait}` }}>
          <div style={{ maxWidth: 1100, margin: '0 auto', padding: marge }}>
            {titre(c.titreBillets)}
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 20 }}>
              {billets.map((b, i) => {
                const url = lienWeb(b.lien) || billetterie;
                return (
                  <article key={i} style={{ flex: '1 1 250px', maxWidth: 330, display: 'flex', flexDirection: 'column', textAlign: 'center', padding: '36px 26px', border: `1px solid ${b.vedette ? accent : trait}`, background: b.vedette ? voile(accent, '14') : 'transparent' }}>
                    <h3 style={{ fontFamily: police.titre, fontSize: 20, fontWeight: 500, margin: 0, letterSpacing: '.1em' }}>{b.nom}</h3>
                    <p style={{ fontFamily: police.titre, fontSize: 44, color: accent, margin: '18px 0' }}>{b.prix}</p>
                    <p style={{ margin: '0 0 26px', fontSize: 14, lineHeight: 2, color: doux, whiteSpace: 'pre-line' }}>{b.desc}</p>
                    {url && <a className={b.vedette ? 'ev-btn' : 'ev-btn ev-btn2'} href={url} target="_blank" rel="noopener noreferrer" style={{ marginTop: 'auto' }}>Choisir</a>}
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ── PHOTOS ── */}
      {voir.photos && (
        <section style={{ padding: espace, borderTop: `1px solid ${trait}` }}>
          <div style={{ maxWidth: 1200, margin: '0 auto', padding: marge }}>
            {titre(c.titrePhotos)}
            <div style={{ display: 'grid', gridTemplateColumns: `repeat(auto-fit, minmax(${mobile ? 150 : 280}px, 1fr))`, gap: mobile ? 6 : 12 }}>
              {photos.map((p, i) => <div key={i} className="ev-photo" style={{ aspectRatio: '4 / 3' }}><img src={p.url} alt={`${c.nom} — photo ${i + 1}`} loading="lazy" /></div>)}
            </div>
          </div>
        </section>
      )}

      {/* ── LIEU ── */}
      {voir.lieu && (
        <section id="ev-lieu" style={{ padding: espace, borderTop: `1px solid ${trait}` }}>
          <div style={{ maxWidth: 940, margin: '0 auto', padding: marge, textAlign: 'center' }}>
            {titre('Le lieu')}
            {c.lieu && <p style={{ fontFamily: police.titre, fontSize: 24, margin: '0 0 8px' }}>{c.lieu}</p>}
            {adressePlan && <p style={{ margin: '0 0 24px', color: doux }}>{adressePlan}</p>}
            {adressePlan && (
              <>
                <iframe title="Plan" loading="lazy" src={`https://www.google.com/maps?q=${encodeURIComponent(adressePlan)}&output=embed`} style={{ width: '100%', height: mobile ? 260 : 360, border: `1px solid ${trait}`, marginBottom: 24 }} />
                <a className="ev-btn ev-btn2" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(adressePlan)}`} target="_blank" rel="noopener noreferrer">Itinéraire</a>
              </>
            )}
          </div>
        </section>
      )}

      {/* ── RÉSERVATION ET ABONNEMENT (add-ons) ── */}
      <AddonsReservationVitrine siteId={siteId} reservationActive={reservationActive} abonnementActif={abonnementActif}
        idReservation="ev-reserver" idAbonnement="ev-abonnements"
        theme={{ primary: accent, bg: fond, cardBg: voile(texte, '0a'), border: trait, text: texte, textDim: doux, fontTitre: police.titre, fontTexte: police.texte }} />

      {/* ── PUB SPONSOR (add-on) ── */}
      {pubActive && !!vendeurId && (
        <AddonPubSponsor
          theme={{ primary: accent, bg: fond, cardBg: voile(texte, '0a'), border: trait, text: texte, textDim: doux, fontTitre: police.titre, fontTexte: police.texte }}
          data={{ siteId: vendeurId, gestionnaireId: vendeurId, pubActive, categorieSite: 'general', titreLabel: 'Nos partenaires' }}
        />
      )}

      {/* ── CONTACT ── */}
      {voir.contact && (
        <section id="ev-contact" className="ev-contact" style={{ padding: espace, borderTop: `1px solid ${trait}` }}>
          <div style={{ maxWidth: 720, margin: '0 auto', padding: mobile ? '0 6px' : '0 20px' }}>
            <AddonContactVitrine
              isMobile={mobile}
              theme={{ primary: accent, bg: 'transparent', text: texte, textDim: doux, border: trait, fontTitre: police.titre, fontTexte: police.texte }}
              data={{
                titre: 'Une question ?',
                champs: [
                  { id: 'nom', type: 'text', label: 'Nom', requis: true },
                  { id: 'email', type: 'email', label: 'Courriel', requis: true },
                  { id: 'telephone', type: 'tel', label: 'Téléphone' },
                  { id: 'sujet', type: 'text', label: 'Sujet' },
                  { id: 'message', type: 'textarea', label: 'Message', requis: true, largeurPleine: true },
                ],
                boutonTexte: 'Envoyer',
                messageSuccesTitre: 'Message envoyé',
                messageSuccesTexte: 'Merci ! Nous vous répondons dès que possible.',
                endpoint: '/api/vitrines-contact',
                vendeurId: vendeurId || 0,
                templateId: 'vitrine-evenementiel',
              }}
            />
          </div>
        </section>
      )}

      <footer style={{ borderTop: `1px solid ${trait}`, padding: '36px 18px', textAlign: 'center', fontSize: 12, color: doux }}>
        {!!vendeurId && (
          <div style={{ maxWidth: 900, margin: '0 auto', textAlign: 'left' }}>
            <BoutiqueInfolettre gestionnaireId={vendeurId} couleur={accent}
              theme={{ titre: texte, doux, bord: trait, champFond: voile(texte, '0d'), champBord: voile(texte, '40'), champTexte: texte, boutonTexte: texteSur(accent) }} />
          </div>
        )}
        {(c.courriel || c.telephone || reseaux.length > 0) && (
          <p style={{ display: 'flex', flexWrap: 'wrap', gap: 18, justifyContent: 'center', margin: '0 0 16px', fontSize: 13, color: texte }}>
            {c.courriel && <a href={`mailto:${c.courriel}`}>{c.courriel}</a>}
            {c.telephone && <a href={`tel:${c.telephone.replace(/[^\d+]/g, '')}`}>{c.telephone}</a>}
            {reseaux.map(r => <a key={r.nom} href={r.url} target="_blank" rel="noopener noreferrer">{r.nom}</a>)}
          </p>
        )}
        <p style={{ margin: 0 }}>© {new Date().getFullYear()} {c.nom}</p>
        {!cacherBadge && <p style={{ margin: '8px 0 0' }}>Propulsé par <span style={{ color: accent }}>e-Vend Studio</span></p>}
      </footer>
    </div>
  );
}