// src/templates/TemplateCarte.tsx
// e-Vend Studio — Template « Carte & Présentation » (vitrine-carte)
// Ambiance chaleureuse : grande photo, menu flottant, « Pourquoi nous », carte
// (menu ou services), photos, avis, horaires avec badge Ouvert / Fermé, plan.
// Add-ons branchés ici : Contact, Pub sponsor, « Cacher Propulsé par », Infolettre.

import { useEffect, useState } from 'react';
import AddonContactVitrine from '../addons/contact/AddonContactVitrine';
import AddonPubSponsor from '../addons/pub-sponsor/AddonPubSponsor';
import AddonsReservationVitrine, { PropsReservationVitrine } from '../addons/vitrine/AddonsReservationVitrine';
import BoutiqueInfolettre from '../components/BoutiqueInfolettre';
import { completer, lienReseau, lienWeb, pex, texteSur, useCacherBadge, useLargeur, voile } from './communVitrine';

// ─── TYPES ────────────────────────────────────────────────────────────────────

export interface Atout { titre: string; desc: string; image: string; }
export interface Plat { nom: string; desc: string; prix: string; }
export interface CategorieCarte { nom: string; plats: Plat[]; }
export interface Journee { de: string; a: string; de2: string; a2: string; } // vide = fermé
export interface PhotoCarte { url: string; legende: string; }
export interface AvisCarte { texte: string; auteur: string; }
export type PoliceCarte = 'chaleureuse' | 'classique' | 'moderne';
export type SectionCarte = 'atouts' | 'carte' | 'photos' | 'avis' | 'infos' | 'plan' | 'contact';

export interface ConfigCarte {
  nom: string;
  surtitre: string;
  titre: string;
  intro: string;
  logo: string;
  photoHero: string;
  titreAtouts: string;
  atouts: Atout[];
  titreCarte: string;
  categories: CategorieCarte[];
  noteCarte: string;
  carteUrl: string;
  reservationUrl: string;
  texteReserver: string;
  titrePhotos: string;
  photos: PhotoCarte[];
  avis: AvisCarte[];
  horaires: Journee[]; // 0 = lundi … 6 = dimanche
  noteHoraires: string;
  adresse: string;
  ville: string;
  telephone: string;
  courriel: string;
  instagram: string;
  facebook: string;
  couleurFond: string;
  couleurPanneau: string;
  couleurTexte: string;
  couleurAccent: string;
  police: PoliceCarte;
  sections: Record<SectionCarte, boolean>;
}

export const JOURS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
const jour = (de = '', a = ''): Journee => ({ de, a, de2: '', a2: '' });

// ─── CONTENU PAR DÉFAUT (démo) — photos Pexels, libres de droits ──────────────

export const CONFIG_CARTE_DEFAUT: ConfigCarte = {
  nom: 'Le Boisé',
  surtitre: 'Café-bistro',
  titre: 'La chaleur d’un chalet, à votre table.',
  intro: 'Une cuisine simple et généreuse, des produits d’ici et un feu qui crépite.',
  logo: '',
  photoHero: pex(9056661, 1920),
  titreAtouts: 'Pourquoi nous',
  atouts: [
    { titre: 'Produits d’ici', desc: 'Nous travaillons avec des producteurs de la région, au fil des saisons.', image: pex(6215300, 800) },
    { titre: 'Fait maison', desc: 'Pains, desserts et sauces préparés sur place chaque jour.', image: pex(1775034, 800) },
    { titre: 'Ambiance feutrée', desc: 'Bois, lumière douce et tables où l’on prend son temps.', image: pex(4676628, 800) },
  ],
  titreCarte: 'Notre carte',
  categories: [
    { nom: 'Matin', plats: [
      { nom: 'Croissant au beurre', desc: 'Cuit le matin même', prix: '4 $' },
      { nom: 'Assiette du chalet', desc: 'Œufs, pommes de terre, pain grillé et fruits', prix: '16 $' },
    ] },
    { nom: 'Midi', plats: [
      { nom: 'Soupe du jour', desc: 'Servie avec pain maison', prix: '8 $' },
      { nom: 'Grilled cheese forestier', desc: 'Fromage d’ici et champignons', prix: '15 $' },
    ] },
    { nom: 'Douceurs', plats: [
      { nom: 'Tarte à l’érable', desc: '', prix: '7 $' },
      { nom: 'Café filtre', desc: '', prix: '3 $' },
    ] },
  ],
  noteCarte: 'Prix avant taxes. Informez-nous de vos allergies.',
  carteUrl: '',
  reservationUrl: '',
  texteReserver: 'Réserver une table',
  titrePhotos: 'L’endroit',
  photos: [
    { url: pex(16716576, 900), legende: 'La salle' },
    { url: pex(12821604, 900), legende: 'Le comptoir' },
    { url: pex(10560268, 900), legende: 'Près du feu' },
  ],
  avis: [{ texte: 'Exemple : ajoutez ici un avis réellement reçu d’un client.', auteur: 'Prénom du client' }],
  horaires: [jour(), jour('08:00', '15:00'), jour('08:00', '15:00'), jour('08:00', '21:00'), jour('08:00', '22:00'), jour('09:00', '22:00'), jour('09:00', '15:00')],
  noteHoraires: '',
  adresse: '',
  ville: 'Mont-Tremblant, Québec',
  telephone: '',
  courriel: '',
  instagram: '',
  facebook: '',
  couleurFond: '#f4efe7',
  couleurPanneau: '#8a7a68',
  couleurTexte: '#2c2620',
  couleurAccent: '#6b4f38',
  police: 'chaleureuse',
  sections: { atouts: true, carte: true, photos: true, avis: true, infos: true, plan: true, contact: true },
};

export const completerCarte = (c: any): ConfigCarte => {
  const r = completer(CONFIG_CARTE_DEFAUT, c);
  // Toujours 7 journées complètes
  return { ...r, horaires: JOURS.map((_, i) => ({ ...jour(), ...(r.horaires[i] || {}) })) };
};

export const POLICES_CARTE: Record<PoliceCarte, { nom: string; titre: string; texte: string; url: string }> = {
  chaleureuse: { nom: 'Chaleureuse', titre: "'Fraunces', Georgia, serif",            texte: "'Inter', sans-serif", url: 'https://fonts.googleapis.com/css2?family=Fraunces:ital,wght@0,400;0,600;1,400&family=Inter:wght@400;500;600&display=swap' },
  classique:   { nom: 'Classique',   titre: "'Cormorant Garamond', Georgia, serif",  texte: "'Lato', sans-serif",  url: 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,700;1,500&family=Lato:wght@400;700&display=swap' },
  moderne:     { nom: 'Moderne',     titre: "'Outfit', sans-serif",                  texte: "'Inter', sans-serif", url: 'https://fonts.googleapis.com/css2?family=Outfit:wght@500;700&family=Inter:wght@400;500;600&display=swap' },
};

// ─── OUVERT / FERMÉ (heure du Québec) ─────────────────────────────────────────

const minutes = (h: string) => {
  const m = /^(\d{1,2}):(\d{2})$/.exec(h || '');
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
};
const heureAffichee = (h: string) => {
  const m = minutes(h);
  return m === null ? '' : `${Math.floor(m / 60)} h${m % 60 ? ' ' + String(m % 60).padStart(2, '0') : ''}`;
};
const plages = (j: Journee) => ([[j.de, j.a], [j.de2, j.a2]] as [string, string][])
  .filter(([d, f]) => minutes(d) !== null && minutes(f) !== null);

export function etatOuverture(horaires: Journee[], maintenant: Date): { ouvert: boolean; jour: number; jusqua: string } {
  const parties = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Toronto', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(maintenant);
  const lire = (t: string) => parties.find(p => p.type === t)?.value || '';
  const j = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(lire('weekday'));
  const t = Number(lire('hour')) * 60 + Number(lire('minute'));
  // Plage commencée la veille et qui dépasse minuit
  for (const [d, f] of plages(horaires[(j + 6) % 7])) {
    if (minutes(f)! <= minutes(d)! && t < minutes(f)!) return { ouvert: true, jour: j, jusqua: f };
  }
  for (const [d, f] of plages(horaires[j])) {
    const debut = minutes(d)!, fin = minutes(f)!;
    if (t >= debut && (fin <= debut || t < fin)) return { ouvert: true, jour: j, jusqua: f };
  }
  return { ouvert: false, jour: j, jusqua: '' };
}

// ─── COMPOSANT ────────────────────────────────────────────────────────────────

interface Props extends PropsReservationVitrine {
  config?: Partial<ConfigCarte>;
  vendeurId?: number;
  pubActive?: boolean;
  isPreview?: boolean;
}

export default function TemplateCarte({ config: partiel, vendeurId, pubActive, isPreview, siteId, reservationActive, abonnementActif }: Props) {
  const c = completerCarte(partiel);
  const police = POLICES_CARTE[c.police] || POLICES_CARTE.chaleureuse;
  const fond = c.couleurFond, panneau = c.couleurPanneau, texte = c.couleurTexte, accent = c.couleurAccent;
  const doux = voile(texte, 'b0');
  const trait = voile(texte, '22');
  const surPanneau = texteSur(panneau);

  const { racine, largeur } = useLargeur();
  const mobile = largeur < 820;
  const cacherBadge = useCacherBadge(vendeurId);
  const [menuOuvert, setMenuOuvert] = useState(false);
  const [categorie, setCategorie] = useState(0);
  const [maintenant, setMaintenant] = useState(() => new Date());

  useEffect(() => { const t = setInterval(() => setMaintenant(new Date()), 60000); return () => clearInterval(t); }, []);
  useEffect(() => {
    if (!menuOuvert) return;
    const clavier = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenuOuvert(false); };
    window.addEventListener('keydown', clavier);
    return () => window.removeEventListener('keydown', clavier);
  }, [menuOuvert]);

  const sec = c.sections;
  const atouts = c.atouts.filter(a => a.titre || a.image);
  const categories = c.categories.filter(k => Array.isArray(k.plats) && k.plats.some(p => p.nom));
  const active = categories[Math.min(categorie, categories.length - 1)];
  const photos = c.photos.filter(p => p.url);
  const avis = c.avis.filter(a => a.texte.trim());
  const aHoraires = c.horaires.some(j => plages(j).length > 0);
  const etat = etatOuverture(c.horaires, maintenant);
  const adresseComplete = [c.adresse, c.ville].map(s => s.trim()).filter(Boolean).join(', ');
  const reservation = lienWeb(c.reservationUrl);
  const carteUrl = lienWeb(c.carteUrl);
  const reseaux = [
    { nom: 'Instagram', url: lienReseau(c.instagram, 'https://instagram.com/') },
    { nom: 'Facebook', url: lienReseau(c.facebook, 'https://facebook.com/') },
  ].filter(r => r.url);

  const voir = {
    atouts: sec.atouts && atouts.length > 0,
    carte: sec.carte && categories.length > 0,
    photos: sec.photos && photos.length > 0,
    avis: sec.avis && avis.length > 0,
    infos: sec.infos && (aHoraires || !!adresseComplete || !!c.telephone),
    contact: sec.contact,
  };
  const liens = ([['atouts', c.titreAtouts], ['carte', c.titreCarte], ['photos', c.titrePhotos], ['infos', 'Nous trouver'], ['contact', 'Contact']] as [keyof typeof voir, string][])
    .filter(([id]) => voir[id]) as [string, string][];
  liens.splice(Math.max(0, liens.length - (voir.contact ? 1 : 0)), 0, ...([...(reservationActive ? [['reserver', 'Réserver']] : []), ...(abonnementActif ? [['abonnements', 'Abonnements']] : [])] as [string, string][]));

  const allerA = (id: string) => {
    setMenuOuvert(false);
    racine.current?.querySelector(`#ct-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const marge = mobile ? '0 18px' : '0 40px';
  const espace = mobile ? '68px 0' : '110px 0';
  const h2 = (titre: string, couleur?: string) => (
    <h2 style={{ fontFamily: police.titre, fontWeight: 600, fontSize: mobile ? 34 : 50, textAlign: 'center', margin: `0 0 ${mobile ? 32 : 52}px`, color: couleur, lineHeight: 1.15 }}>{titre}</h2>
  );
  const bouton = (nom: string, url: string, plein: boolean) => (
    <a className={plein ? 'ct-btn' : 'ct-btn ct-btn2'} href={url} target="_blank" rel="noopener noreferrer">{nom}</a>
  );

  return (
    <div ref={racine} className="ct" style={{ background: fond, color: texte, fontFamily: police.texte, minHeight: isPreview ? undefined : '100vh', position: 'relative', overflowWrap: 'break-word' }}>
      <link rel="stylesheet" href={police.url} />
      <style>{`
        .ct *, .ct *::before, .ct *::after { box-sizing: border-box; }
        .ct a { color: inherit; }
        .ct section { scroll-margin-top: 90px; }
        .ct a.ct-btn, .ct button.ct-btn { display: inline-block; background: ${accent}; color: ${texteSur(accent)}; border: 1.5px solid ${accent}; border-radius: 4px; padding: 13px 28px; font: 600 14px ${police.texte}; letter-spacing: .03em; text-decoration: none; cursor: pointer; transition: transform .2s, box-shadow .2s; }
        .ct a.ct-btn2, .ct button.ct-btn2 { background: transparent; color: inherit; border-color: currentColor; }
        .ct-btn:hover { transform: translateY(-2px); box-shadow: 0 10px 24px rgba(0,0,0,.2); }
        .ct-lien { background: none; border: none; color: inherit; cursor: pointer; font: 500 13px ${police.texte}; padding: 6px 0; border-bottom: 2px solid transparent; }
        .ct-lien:hover { border-bottom-color: ${accent}; }
        .ct-zoom { overflow: hidden; }
        .ct-zoom img { display: block; width: 100%; height: 100%; object-fit: cover; transition: transform .7s cubic-bezier(.2,.7,.2,1); }
        .ct-zoom:hover img { transform: scale(1.06); }
        .ct-monte { animation: ctMonte 1s ease both; }
        @keyframes ctMonte { from { opacity: 0; transform: translateY(24px); } to { opacity: 1; transform: none; } }
        .ct-contact .evend-addon-contact .ea-btn { color: ${texteSur(accent)}; }
        @media (prefers-reduced-motion: reduce) { .ct-monte { animation: none; } .ct-zoom img { transition: none; } }
      `}</style>

      {/* ── MENU FLOTTANT ── */}
      <header style={{ position: isPreview ? 'absolute' : 'fixed', top: mobile ? 8 : 18, left: mobile ? 8 : 24, right: mobile ? 8 : 24, zIndex: 200 }}>
        <div style={{ maxWidth: 1100, margin: '0 auto', background: voile(fond, 'f2'), backdropFilter: 'blur(10px)', borderRadius: 6, boxShadow: '0 8px 30px rgba(0,0,0,.14)', padding: mobile ? '0 10px 0 16px' : '0 22px', height: 60, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14 }}>
          {c.logo
            ? <img src={c.logo} alt={c.nom} style={{ height: 36, maxWidth: 170, objectFit: 'contain' }} />
            : <span style={{ fontFamily: police.titre, fontSize: 22, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{c.nom}</span>}
          {mobile ? (
            <button type="button" aria-label={menuOuvert ? 'Fermer le menu' : 'Ouvrir le menu'} aria-expanded={menuOuvert} onClick={() => setMenuOuvert(o => !o)}
              style={{ background: 'none', border: 'none', color: texte, cursor: 'pointer', width: 44, height: 44, fontSize: 24, flexShrink: 0 }}>{menuOuvert ? '✕' : '☰'}</button>
          ) : (
            <nav style={{ display: 'flex', gap: 24, alignItems: 'center' }}>
              {liens.map(([id, nom]) => <button key={id} type="button" className="ct-lien" onClick={() => allerA(id)}>{nom}</button>)}
              {reservation && <a className="ct-btn" href={reservation} target="_blank" rel="noopener noreferrer" style={{ padding: '9px 18px', fontSize: 13 }}>Réserver</a>}
            </nav>
          )}
        </div>
        {mobile && menuOuvert && (
          <nav style={{ marginTop: 6, background: fond, borderRadius: 6, boxShadow: '0 14px 34px rgba(0,0,0,.22)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            {liens.map(([id, nom]) => (
              <button key={id} type="button" onClick={() => allerA(id)} style={{ background: 'none', border: 'none', borderBottom: `1px solid ${trait}`, color: texte, textAlign: 'left', padding: '16px 20px', font: `600 15px ${police.texte}`, cursor: 'pointer' }}>{nom}</button>
            ))}
            {reservation && <a href={reservation} target="_blank" rel="noopener noreferrer" style={{ padding: '16px 20px', fontWeight: 600, textDecoration: 'none', color: accent }}>{c.texteReserver || 'Réserver'}</a>}
          </nav>
        )}
      </header>

      {/* ── COUVERTURE ── */}
      <div style={{ position: 'relative', minHeight: isPreview ? 560 : '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#3a3028', overflow: 'hidden' }}>
        {c.photoHero && <img src={c.photoHero} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />}
        <div style={{ position: 'absolute', inset: 0, background: 'rgba(25,18,12,.5)' }} />
        <div className="ct-monte" style={{ position: 'relative', textAlign: 'center', color: '#fff', padding: '110px 20px 70px', maxWidth: 900 }}>
          {c.surtitre && <p style={{ fontSize: 12, letterSpacing: '.3em', textTransform: 'uppercase', margin: '0 0 18px' }}>{c.surtitre}</p>}
          <h1 style={{ fontFamily: police.titre, fontWeight: 600, fontSize: mobile ? 42 : largeur < 1100 ? 64 : 78, lineHeight: 1.08, margin: 0 }}>{c.titre}</h1>
          {c.intro && <p style={{ fontSize: mobile ? 16 : 19, lineHeight: 1.7, margin: '22px auto 0', maxWidth: 620, color: 'rgba(255,255,255,.9)' }}>{c.intro}</p>}
          {sec.infos && aHoraires && (
            <p style={{ display: 'inline-flex', alignItems: 'center', gap: 9, margin: '24px 0 0', padding: '7px 16px', borderRadius: 999, background: 'rgba(0,0,0,.45)', fontSize: 13, fontWeight: 600 }}>
              <span style={{ width: 9, height: 9, borderRadius: '50%', background: etat.ouvert ? '#4ade80' : '#f87171' }} />
              {etat.ouvert ? `Ouvert jusqu’à ${heureAffichee(etat.jusqua)}` : 'Fermé présentement'}
            </p>
          )}
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap', marginTop: 28 }}>
            {reservation && bouton(c.texteReserver || 'Réserver', reservation, true)}
            {voir.carte && <button type="button" className={reservation ? 'ct-btn ct-btn2' : 'ct-btn'} onClick={() => allerA('carte')}>Voir la carte</button>}
          </div>
        </div>
      </div>

      {/* ── POURQUOI NOUS ── */}
      {voir.atouts && (
        <section id="ct-atouts" style={{ padding: espace }}>
          <div style={{ maxWidth: 1140, margin: '0 auto', padding: marge }}>
            {h2(c.titreAtouts)}
            <div style={{ display: 'grid', gridTemplateColumns: mobile ? '1fr' : `repeat(${Math.min(3, atouts.length)}, minmax(0, 1fr))`, gap: mobile ? 34 : 28 }}>
              {atouts.map((a, i) => (
                <article key={i} style={{ textAlign: 'center' }}>
                  {a.image && <div className="ct-zoom" style={{ aspectRatio: '4 / 5', borderRadius: 4, marginBottom: 20, maxHeight: mobile ? 380 : undefined, width: '100%' }}><img src={a.image} alt={a.titre} loading="lazy" /></div>}
                  <h3 style={{ fontFamily: police.titre, fontSize: 25, fontWeight: 600, margin: '0 0 10px' }}>{a.titre}</h3>
                  <p style={{ margin: 0, fontSize: 15, lineHeight: 1.75, color: doux }}>{a.desc}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── LA CARTE ── */}
      {voir.carte && active && (
        <section id="ct-carte" style={{ padding: espace, background: panneau, color: surPanneau }}>
          <div style={{ maxWidth: 820, margin: '0 auto', padding: marge }}>
            {h2(c.titreCarte)}
            {categories.length > 1 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 8, marginBottom: 36 }}>
                {categories.map((k, i) => {
                  const choisie = k === active;
                  return <button key={i} type="button" aria-pressed={choisie} onClick={() => setCategorie(i)}
                    style={{ padding: '10px 22px', borderRadius: 999, border: `1.5px solid ${surPanneau}`, background: choisie ? surPanneau : 'transparent', color: choisie ? panneau : surPanneau, font: `600 13px ${police.texte}`, cursor: 'pointer' }}>{k.nom}</button>;
                })}
              </div>
            )}
            <div key={active.nom} className="ct-monte">
              {active.plats.filter(p => p.nom).map((p, i) => (
                <div key={i} style={{ padding: '18px 0', borderBottom: `1px solid ${voile(surPanneau === '#fff' ? '#ffffff' : '#111111', '33')}` }}>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 12 }}>
                    <h3 style={{ fontFamily: police.titre, fontSize: 21, fontWeight: 600, margin: 0, minWidth: 0 }}>{p.nom}</h3>
                    <span style={{ flex: 1, borderBottom: '2px dotted currentColor', opacity: 0.35, minWidth: 16 }} />
                    <span style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>{p.prix}</span>
                  </div>
                  {p.desc && <p style={{ margin: '6px 0 0', fontSize: 14, lineHeight: 1.65, opacity: 0.85 }}>{p.desc}</p>}
                </div>
              ))}
            </div>
            {c.noteCarte && <p style={{ textAlign: 'center', fontSize: 12, margin: '24px 0 0', opacity: 0.8 }}>{c.noteCarte}</p>}
            {carteUrl && <div style={{ textAlign: 'center', marginTop: 28 }}>{bouton('Carte complète', carteUrl, false)}</div>}
          </div>
        </section>
      )}

      {/* ── PHOTOS ── */}
      {voir.photos && (
        <section id="ct-photos" style={{ padding: espace }}>
          <div style={{ maxWidth: 1140, margin: '0 auto', padding: marge }}>
            {h2(c.titrePhotos)}
            <div style={{ display: 'grid', gridTemplateColumns: `repeat(auto-fit, minmax(${mobile ? 150 : 260}px, 1fr))`, gap: mobile ? 8 : 16 }}>
              {photos.map((p, i) => (
                <figure key={i} style={{ margin: 0 }}>
                  <div className="ct-zoom" style={{ aspectRatio: '1 / 1', borderRadius: 4 }}><img src={p.url} alt={p.legende} loading="lazy" /></div>
                  {p.legende && <figcaption style={{ fontSize: 12, color: doux, marginTop: 8, textAlign: 'center' }}>{p.legende}</figcaption>}
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── AVIS ── */}
      {voir.avis && (
        <section style={{ padding: espace, borderTop: `1px solid ${trait}` }}>
          <div style={{ maxWidth: 1040, margin: '0 auto', padding: marge, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 28 }}>
            {avis.map((a, i) => (
              <blockquote key={i} style={{ margin: 0, flex: '1 1 260px', maxWidth: 520, textAlign: 'center' }}>
                <p style={{ fontFamily: police.titre, fontStyle: 'italic', fontSize: mobile ? 20 : 25, lineHeight: 1.5, margin: 0 }}>« {a.texte} »</p>
                <footer style={{ marginTop: 14, fontSize: 13, color: doux, letterSpacing: '.08em' }}>— {a.auteur}</footer>
              </blockquote>
            ))}
          </div>
        </section>
      )}

      {/* ── NOUS TROUVER ── */}
      {voir.infos && (
        <section id="ct-infos" style={{ padding: espace, borderTop: `1px solid ${trait}` }}>
          <div style={{ maxWidth: 1040, margin: '0 auto', padding: marge }}>
            {h2('Nous trouver')}
            <div style={{ display: 'grid', gridTemplateColumns: mobile ? '1fr' : aHoraires ? '1fr 1fr' : '1fr', gap: mobile ? 36 : 60, alignItems: 'start' }}>
              {aHoraires && (
                <div style={{ minWidth: 0 }}>
                  {c.horaires.map((j, i) => {
                    const p = plages(j);
                    const ajd = i === etat.jour;
                    return (
                      <div key={i} style={{ display: 'flex', justifyContent: 'space-between', gap: 14, padding: '12px 10px', borderBottom: `1px solid ${trait}`, fontSize: 15, fontWeight: ajd ? 700 : 400, background: ajd ? voile(accent, '18') : 'transparent' }}>
                        <span>{JOURS[i]}</span>
                        <span style={{ textAlign: 'right' }}>{p.length ? p.map(([d, f]) => `${heureAffichee(d)} – ${heureAffichee(f)}`).join(', ') : 'Fermé'}</span>
                      </div>
                    );
                  })}
                  {c.noteHoraires && <p style={{ fontSize: 13, color: doux }}>{c.noteHoraires}</p>}
                </div>
              )}
              <div style={{ minWidth: 0, textAlign: mobile || !aHoraires ? 'center' : 'left' }}>
                {adresseComplete && <p style={{ margin: '0 0 12px', fontSize: 17 }}>📍 {adresseComplete}</p>}
                {c.telephone && <p style={{ margin: '0 0 12px' }}>📞 <a href={`tel:${c.telephone.replace(/[^\d+]/g, '')}`}>{c.telephone}</a></p>}
                {c.courriel && <p style={{ margin: '0 0 12px' }}>✉️ <a href={`mailto:${c.courriel}`}>{c.courriel}</a></p>}
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: mobile || !aHoraires ? 'center' : 'flex-start', margin: '20px 0' }}>
                  {adresseComplete && bouton('Itinéraire', `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(adresseComplete)}`, true)}
                  {reservation && bouton(c.texteReserver || 'Réserver', reservation, false)}
                  {reseaux.map(r => <span key={r.nom}>{bouton(r.nom, r.url, false)}</span>)}
                </div>
                {sec.plan && adresseComplete && (
                  <iframe title="Plan" loading="lazy" src={`https://www.google.com/maps?q=${encodeURIComponent(adresseComplete)}&output=embed`}
                    style={{ width: '100%', height: 260, border: 0, borderRadius: 4 }} />
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ── RÉSERVATION ET ABONNEMENT (add-ons) ── */}
      <AddonsReservationVitrine siteId={siteId} reservationActive={reservationActive} abonnementActif={abonnementActif}
        idReservation="ct-reserver" idAbonnement="ct-abonnements"
        theme={{ primary: accent, bg: fond, cardBg: voile(texte, '08'), border: trait, text: texte, textDim: doux, fontTitre: police.titre, fontTexte: police.texte }} />

      {/* ── PUB SPONSOR (add-on) ── */}
      {pubActive && !!vendeurId && (
        <AddonPubSponsor
          theme={{ primary: accent, bg: fond, cardBg: voile(texte, '08'), border: trait, text: texte, textDim: doux, fontTitre: police.titre, fontTexte: police.texte }}
          data={{ siteId: vendeurId, gestionnaireId: vendeurId, pubActive, categorieSite: 'general', titreLabel: 'Nos partenaires' }}
        />
      )}

      {/* ── CONTACT ── */}
      {voir.contact && (
        <section id="ct-contact" className="ct-contact" style={{ padding: espace, borderTop: `1px solid ${trait}` }}>
          <div style={{ maxWidth: 720, margin: '0 auto', padding: mobile ? '0 6px' : '0 20px' }}>
            <AddonContactVitrine
              isMobile={mobile}
              theme={{ primary: accent, bg: 'transparent', text: texte, textDim: doux, border: trait, fontTitre: police.titre, fontTexte: police.texte }}
              data={{
                titre: 'Écrivez-nous',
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
                templateId: 'vitrine-carte',
              }}
            />
          </div>
        </section>
      )}

      <footer style={{ borderTop: `1px solid ${trait}`, padding: '34px 18px', textAlign: 'center', fontSize: 12, color: doux }}>
        {!!vendeurId && (
          <div style={{ maxWidth: 900, margin: '0 auto', textAlign: 'left' }}>
            <BoutiqueInfolettre gestionnaireId={vendeurId} couleur={accent}
              theme={{ titre: texte, doux, bord: trait, champFond: voile(texte, '0d'), champBord: voile(texte, '40'), champTexte: texte, boutonTexte: texteSur(accent) }} />
          </div>
        )}
        <p style={{ margin: 0, fontFamily: police.titre, fontSize: 18, color: texte }}>{c.nom}</p>
        <p style={{ margin: '8px 0 0' }}>© {new Date().getFullYear()} {c.nom}</p>
        {!cacherBadge && <p style={{ margin: '8px 0 0' }}>Propulsé par <span style={{ fontWeight: 600 }}>e-Vend Studio</span></p>}
      </footer>
    </div>
  );
}