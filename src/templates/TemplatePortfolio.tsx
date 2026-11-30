// src/templates/TemplatePortfolio.tsx
// e-Vend Studio — Template « Portfolio » (vitrine-portfolio)
// Rendu public : couverture plein écran, galerie en mosaïque filtrable, visionneuse,
// à propos, prestations et contact. S'adapte à la largeur de son conteneur
// (vrai site ET aperçu de l'éditeur).
// Add-ons branchés ici : Contact, Pub sponsor, « Cacher Propulsé par », Infolettre.

import { useCallback, useEffect, useRef, useState } from 'react';
import AddonContactVitrine from '../addons/contact/AddonContactVitrine';
import AddonPubSponsor from '../addons/pub-sponsor/AddonPubSponsor';
import AddonsReservationVitrine, { PropsReservationVitrine } from '../addons/vitrine/AddonsReservationVitrine';
import BoutiqueInfolettre from '../components/BoutiqueInfolettre';

// ─── TYPES ────────────────────────────────────────────────────────────────────

export interface Oeuvre { url: string; titre: string; categorie: string; desc: string; }
export interface Prestation { titre: string; desc: string; prix: string; }
export type PolicePortfolio = 'elegante' | 'moderne' | 'editoriale';
export type SectionPortfolio = 'galerie' | 'apropos' | 'services' | 'contact';

export interface ConfigPortfolio {
  nom: string;
  metier: string;
  accroche: string;
  ville: string;
  bio: string;
  specialites: string[];
  photoHero: string;
  photoPortrait: string;
  logo: string;
  oeuvres: Oeuvre[];
  services: Prestation[];
  courriel: string;
  telephone: string;
  instagram: string;
  facebook: string;
  linkedin: string;
  tiktok: string;
  siteWeb: string;
  couleurFond: string;
  couleurTexte: string;
  couleurAccent: string;
  police: PolicePortfolio;
  sections: Record<SectionPortfolio, boolean>;
  boutonHero: string;
  titreGalerie: string;
  titreApropos: string;
  titreServices: string;
  titreContact: string;
  texteContact: string;
}

// ─── CONTENU PAR DÉFAUT (démo) — photos Pexels, libres de droits ──────────────

const pex = (id: number, w = 1200) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}`;

export const CONFIG_PORTFOLIO_DEFAUT: ConfigPortfolio = {
  nom: 'Marie Dupont',
  metier: 'Photographe & artiste visuelle',
  accroche: 'La lumière, l’instant, l’émotion.',
  ville: 'Montréal, Québec',
  bio: 'Je capture l’essentiel. Portraits, reportages et projets personnels : chaque image raconte une histoire vraie.\n\nBasée à Montréal, disponible partout.',
  specialites: ['Portrait', 'Mariage', 'Mode', 'Architecture'],
  photoHero: pex(4974914, 1920),
  photoPortrait: pex(5647688, 900),
  logo: '',
  oeuvres: [
    { url: pex(4974914), titre: 'Collection automne', categorie: 'Portrait', desc: 'Série de portraits' },
    { url: pex(5632397), titre: 'Lumière naturelle', categorie: 'Studio', desc: 'Studio et extérieur' },
    { url: pex(6991226), titre: 'Lignes urbaines', categorie: 'Architecture', desc: 'Montréal' },
    { url: pex(4381392), titre: 'Série intime', categorie: 'Portrait', desc: 'Portraits rapprochés' },
    { url: pex(5647688), titre: 'Mode & style', categorie: 'Mode', desc: 'Avec des créateurs d’ici' },
    { url: pex(4491459), titre: 'Le grand jour', categorie: 'Mariage', desc: 'Reportage' },
  ],
  services: [
    { titre: 'Séance portrait', desc: 'Une heure en studio ou à l’extérieur, photos retouchées incluses.', prix: 'À partir de 250 $' },
    { titre: 'Mariage', desc: 'Reportage complet, de la préparation à la soirée.', prix: 'Sur soumission' },
    { titre: 'Entreprise', desc: 'Portraits d’équipe, produits et événements.', prix: 'Sur soumission' },
  ],
  courriel: '',
  telephone: '',
  instagram: '',
  facebook: '',
  linkedin: '',
  tiktok: '',
  siteWeb: '',
  couleurFond: '#0f0f11',
  couleurTexte: '#f4f1ea',
  couleurAccent: '#c9a96e',
  police: 'elegante',
  sections: { galerie: true, apropos: true, services: true, contact: true },
  boutonHero: 'Voir mes œuvres',
  titreGalerie: 'Mes œuvres',
  titreApropos: 'À propos',
  titreServices: 'Prestations',
  titreContact: 'Travaillons ensemble',
  texteContact: 'Un projet en tête ? Écrivez-moi, je réponds avec plaisir.',
};

// Complète une configuration enregistrée (partielle ou absente) avec les valeurs par défaut
export function completerPortfolio(c: any): ConfigPortfolio {
  const src: any = c && typeof c === 'object' ? c : {};
  const r: any = { ...CONFIG_PORTFOLIO_DEFAUT };
  (Object.keys(CONFIG_PORTFOLIO_DEFAUT) as (keyof ConfigPortfolio)[]).forEach(k => {
    const def: any = CONFIG_PORTFOLIO_DEFAUT[k];
    const v = src[k];
    if (v === undefined || v === null) return;
    if (Array.isArray(def)) { if (Array.isArray(v)) r[k] = v; return; }
    if (typeof def === 'object') { r[k] = { ...def, ...v }; return; }
    if (typeof v === typeof def) r[k] = v;
  });
  return r as ConfigPortfolio;
}

export const POLICES_PORTFOLIO: Record<PolicePortfolio, { nom: string; titre: string; texte: string; url: string }> = {
  elegante:   { nom: 'Élégante',   titre: "'Cormorant Garamond', Georgia, serif", texte: "'Inter', sans-serif", url: 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400&family=Inter:wght@300;400;500;600&display=swap' },
  moderne:    { nom: 'Moderne',    titre: "'Manrope', sans-serif",                texte: "'Inter', sans-serif", url: 'https://fonts.googleapis.com/css2?family=Manrope:wght@500;700;800&family=Inter:wght@300;400;500;600&display=swap' },
  editoriale: { nom: 'Éditoriale', titre: "'Playfair Display', Georgia, serif",   texte: "'Inter', sans-serif", url: 'https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,700;1,500&family=Inter:wght@300;400;500;600&display=swap' },
};

// ─── OUTILS ───────────────────────────────────────────────────────────────────

const estHex = (c: string) => /^#[0-9a-fA-F]{6}$/.test(c);
const voile = (c: string, alpha: string) => (estHex(c) ? c + alpha : c);
// Texte lisible sur un fond de couleur : foncé si la couleur est pâle
const texteSur = (c: string) => {
  if (!estHex(c)) return '#fff';
  const n = parseInt(c.slice(1), 16);
  return 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255) > 150 ? '#111' : '#fff';
};
// Seules les adresses web sont acceptées pour les liens saisis par le gestionnaire
const lienWeb = (v: string) => {
  const t = (v || '').trim();
  if (!t) return '';
  if (/^https?:\/\//i.test(t)) return t;
  return /^[a-z0-9.-]+\.[a-z]{2,}(\/.*)?$/i.test(t) ? `https://${t}` : '';
};
const lienReseau = (v: string, base: string) => {
  const t = (v || '').trim();
  if (!t) return '';
  if (/^https?:\/\//i.test(t)) return t;
  return base + encodeURIComponent(t.replace(/^@/, ''));
};

// ─── COMPOSANT ────────────────────────────────────────────────────────────────

interface Props extends PropsReservationVitrine {
  config?: Partial<ConfigPortfolio>;
  vendeurId?: number;
  pubActive?: boolean;
  isPreview?: boolean; // aperçu dans l'éditeur : pas d'animations ni de barre fixée à la fenêtre
}

export default function TemplatePortfolio({ config: partiel, vendeurId, pubActive, isPreview, siteId, reservationActive, abonnementActif }: Props) {
  const c = completerPortfolio(partiel);
  const police = POLICES_PORTFOLIO[c.police] || POLICES_PORTFOLIO.elegante;
  const fond = c.couleurFond, texte = c.couleurTexte, accent = c.couleurAccent;
  const doux = voile(texte, 'a8');
  const trait = voile(texte, '1f');

  const racine = useRef<HTMLDivElement>(null);
  const [largeur, setLargeur] = useState(typeof window !== 'undefined' ? window.innerWidth : 1200);
  const [menuOuvert, setMenuOuvert] = useState(false);
  const [defile, setDefile] = useState(false);
  const [filtre, setFiltre] = useState('');
  const [vue, setVue] = useState<number | null>(null);
  const [cacherBadge, setCacherBadge] = useState(false);
  const toucheX = useRef<number | null>(null);

  const mobile = largeur < 760;
  // Avec Réserver / Abonnements, le menu a deux entrées de plus : il se replie plus tôt
  const menuReduit = mobile || ((!!reservationActive || !!abonnementActif) && largeur < 960);
  const colonnes = largeur < 560 ? 2 : largeur < 1000 ? 2 : 3;

  useEffect(() => {
    const el = racine.current;
    if (!el) return;
    const mesurer = () => setLargeur(el.clientWidth || window.innerWidth);
    mesurer();
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', mesurer);
      return () => window.removeEventListener('resize', mesurer);
    }
    const ro = new ResizeObserver(mesurer);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (isPreview) return;
    const surDefilement = () => setDefile(window.scrollY > 40);
    surDefilement();
    window.addEventListener('scroll', surDefilement, { passive: true });
    return () => window.removeEventListener('scroll', surDefilement);
  }, [isPreview]);

  // Add-on « Cacher Propulsé par » — badge visible si l'appel échoue
  useEffect(() => {
    if (!vendeurId) return;
    fetch(`/api/branding-public/gestionnaire/${vendeurId}/cacher-propulse`)
      .then(r => (r.ok ? r.json() : null))
      .then(d => { if (d) setCacherBadge(!!d.cacher_propulse); })
      .catch(() => {});
  }, [vendeurId]);

  const oeuvres = c.oeuvres.filter(o => o && o.url);
  const categories = Array.from(new Set(oeuvres.map(o => (o.categorie || '').trim()).filter(Boolean)));
  const filtreActif = categories.includes(filtre) ? filtre : '';
  const visibles = filtreActif ? oeuvres.filter(o => (o.categorie || '').trim() === filtreActif) : oeuvres;
  const ouverte = vue !== null ? visibles[vue] : undefined;
  const nbVisibles = visibles.length;

  const fermer = useCallback(() => setVue(null), []);
  const aller = useCallback((pas: number) => setVue(v => (v === null || !nbVisibles ? v : (v + pas + nbVisibles) % nbVisibles)), [nbVisibles]);

  const visionneuseOuverte = vue !== null;
  useEffect(() => {
    if (!visionneuseOuverte && !menuOuvert) return;
    const clavier = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { fermer(); setMenuOuvert(false); }
      if (e.key === 'ArrowRight') aller(1);
      if (e.key === 'ArrowLeft') aller(-1);
    };
    const avant = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', clavier);
    return () => { document.body.style.overflow = avant; window.removeEventListener('keydown', clavier); };
  }, [visionneuseOuverte, menuOuvert, fermer, aller]);

  // Apparition douce au défilement (le contenu reste visible si le navigateur ne la gère pas)
  const clefReveal = `${filtreActif}|${oeuvres.length}|${c.services.length}`;
  useEffect(() => {
    const el = racine.current;
    if (!el || isPreview || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(entrees => entrees.forEach(e => {
      if (e.isIntersecting) { e.target.classList.remove('tp-attente'); obs.unobserve(e.target); }
    }), { threshold: 0.08 });
    el.querySelectorAll('.tp-r').forEach(n => {
      if (n.getBoundingClientRect().top > window.innerHeight) { n.classList.add('tp-attente'); obs.observe(n); }
    });
    return () => obs.disconnect();
  }, [clefReveal, isPreview]);

  const sec = c.sections;
  const liens = [
    sec.galerie && oeuvres.length > 0 ? { id: 'tp-galerie', nom: c.titreGalerie } : null,
    sec.apropos ? { id: 'tp-apropos', nom: c.titreApropos } : null,
    sec.services && c.services.length > 0 ? { id: 'tp-services', nom: c.titreServices } : null,
    reservationActive ? { id: 'tp-reserver', nom: 'Réserver' } : null,
    abonnementActif ? { id: 'tp-abonnements', nom: 'Abonnements' } : null,
    sec.contact ? { id: 'tp-contact', nom: 'Contact' } : null,
  ].filter(Boolean) as { id: string; nom: string }[];

  const allerA = (id: string) => {
    setMenuOuvert(false);
    document.body.style.overflow = '';
    racine.current?.querySelector(`#${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const reseaux = [
    { nom: 'Instagram', url: lienReseau(c.instagram, 'https://instagram.com/') },
    { nom: 'Facebook', url: lienReseau(c.facebook, 'https://facebook.com/') },
    { nom: 'LinkedIn', url: lienReseau(c.linkedin, 'https://linkedin.com/in/') },
    { nom: 'TikTok', url: lienReseau(c.tiktok, 'https://tiktok.com/@') },
    { nom: 'Site web', url: lienWeb(c.siteWeb) },
  ].filter(r => r.url);

  const marge = mobile ? '0 18px' : '0 40px';
  const paddingSection = mobile ? '72px 0' : '120px 0';
  const barrePleine = defile;

  const titreSection = (surtitre: string, titre: string) => (
    <div className="tp-r" style={{ textAlign: 'center', marginBottom: mobile ? 36 : 56 }}>
      <p className="tp-sur">{surtitre}</p>
      <h2 style={{ fontFamily: police.titre, fontSize: mobile ? 36 : 54, fontWeight: 500, lineHeight: 1.1, margin: 0 }}>{titre}</h2>
    </div>
  );

  return (
    <div ref={racine} className="tp" style={{ background: fond, color: texte, fontFamily: police.texte, minHeight: isPreview ? undefined : '100vh', position: 'relative' }}>
      <link rel="stylesheet" href={police.url} />
      <style>{`
        .tp *, .tp *::before, .tp *::after { box-sizing: border-box; }
        .tp a { color: inherit; }
        .tp img { max-width: 100%; }
        .tp-sur { font-size: 11px; font-weight: 600; letter-spacing: .28em; text-transform: uppercase; color: ${accent}; margin: 0 0 14px; }
        .tp-r { transition: opacity .8s ease, transform .8s ease; }
        .tp-attente { opacity: 0; transform: translateY(26px); }
        .tp-btn { display: inline-block; background: ${accent}; color: ${texteSur(accent)}; border: 1px solid ${accent}; border-radius: 999px; padding: 14px 32px; font: 600 13px ${police.texte}; letter-spacing: .06em; cursor: pointer; text-decoration: none; transition: transform .25s, box-shadow .25s; }
        .tp-btn:hover { transform: translateY(-2px); box-shadow: 0 10px 30px ${voile(accent, '55')}; }
        .tp-lien { background: none; border: none; color: inherit; cursor: pointer; font: 500 13px ${police.texte}; letter-spacing: .08em; padding: 8px 0; border-bottom: 1px solid transparent; transition: border-color .2s; }
        .tp-lien:hover { border-bottom-color: ${accent}; }
        .tp-filtre { border: 1px solid ${trait}; background: transparent; color: ${doux}; border-radius: 999px; padding: 9px 20px; font: 500 12px ${police.texte}; cursor: pointer; transition: all .2s; }
        .tp-filtre[aria-pressed="true"] { background: ${accent}; border-color: ${accent}; color: ${texteSur(accent)}; }
        .tp-oeuvre { display: block; width: 100%; padding: 0; border: none; background: ${voile(texte, '0d')}; cursor: zoom-in; position: relative; overflow: hidden; break-inside: avoid; border-radius: 4px; }
        .tp-oeuvre img { display: block; width: 100%; height: auto; transition: transform .7s cubic-bezier(.2,.7,.2,1), filter .4s; }
        .tp-legende { position: absolute; inset: 0; display: flex; flex-direction: column; justify-content: flex-end; padding: 18px; text-align: left; color: #fff; background: linear-gradient(to top, rgba(0,0,0,.78), rgba(0,0,0,0) 55%); opacity: 0; transition: opacity .35s; }
        @media (hover: hover) {
          .tp-oeuvre:hover img { transform: scale(1.05); }
          .tp-oeuvre:hover .tp-legende, .tp-oeuvre:focus-visible .tp-legende { opacity: 1; }
        }
        .tp-carte { border: 1px solid ${trait}; border-radius: 14px; padding: 32px 28px; transition: border-color .3s, transform .3s; }
        .tp-carte:hover { border-color: ${accent}; transform: translateY(-4px); }
        .tp-zoom { animation: tpZoom 18s ease-out both; }
        @keyframes tpZoom { from { transform: scale(1.12); } to { transform: scale(1); } }
        @keyframes tpMonte { from { opacity: 0; transform: translateY(22px); } to { opacity: 1; transform: none; } }
        .tp-monte { animation: tpMonte 1s ease both; }
        .tp-rond { background: rgba(255,255,255,.12); border: none; color: #fff; width: 46px; height: 46px; border-radius: 50%; font-size: 24px; line-height: 1; cursor: pointer; }
        .tp-contact .evend-addon-contact .ea-btn { color: ${texteSur(accent)}; }
        .tp-contact .evend-addon-contact .ea-inp { border-radius: 8px; background: ${voile(texte, '0a')}; }
        @media (prefers-reduced-motion: reduce) {
          .tp-zoom, .tp-monte { animation: none; }
          .tp-r { transition: none; }
          .tp-attente { opacity: 1; transform: none; }
        }
      `}</style>

      {/* ── BARRE DE MENU ── */}
      <header style={{
        position: isPreview ? 'absolute' : 'fixed', top: 0, left: 0, right: 0, zIndex: 200,
        background: barrePleine ? voile(fond, 'ee') : 'transparent',
        backdropFilter: barrePleine ? 'blur(12px)' : 'none',
        borderBottom: `1px solid ${barrePleine ? trait : 'transparent'}`,
        color: barrePleine ? texte : '#fff', transition: 'background .3s, color .3s',
      }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', padding: marge, height: 68, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
          {c.logo
            ? <img src={c.logo} alt={c.nom} style={{ height: 38, maxWidth: 180, objectFit: 'contain' }} />
            : <span style={{ fontFamily: police.titre, fontSize: mobile ? 20 : 24, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{c.nom}</span>}
          {menuReduit ? (
            <button type="button" aria-label="Ouvrir le menu" aria-expanded={menuOuvert} onClick={() => setMenuOuvert(true)}
              style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', width: 44, height: 44, fontSize: 26, flexShrink: 0 }}>☰</button>
          ) : (
            <nav style={{ display: 'flex', gap: 30 }}>
              {liens.map(l => <button key={l.id} type="button" className="tp-lien" onClick={() => allerA(l.id)}>{l.nom}</button>)}
            </nav>
          )}
        </div>
      </header>

      {menuReduit && menuOuvert && (
        <div role="dialog" aria-modal="true" aria-label="Menu" style={{ position: 'fixed', inset: 0, zIndex: 900, background: fond, color: texte, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 26 }}>
          <button type="button" aria-label="Fermer le menu" onClick={() => setMenuOuvert(false)}
            style={{ position: 'absolute', top: 14, right: 14, background: 'none', border: 'none', color: texte, fontSize: 28, width: 44, height: 44, cursor: 'pointer' }}>✕</button>
          {liens.map(l => (
            <button key={l.id} type="button" onClick={() => allerA(l.id)}
              style={{ background: 'none', border: 'none', color: texte, fontFamily: police.titre, fontSize: 32, cursor: 'pointer' }}>{l.nom}</button>
          ))}
        </div>
      )}

      {/* ── COUVERTURE ── */}
      <section style={{ position: 'relative', overflow: 'hidden', minHeight: isPreview ? 560 : '100vh', display: 'flex', alignItems: 'flex-end', background: '#151515' }}>
        {c.photoHero && <img className={isPreview ? undefined : 'tp-zoom'} src={c.photoHero} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />}
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,.82) 0%, rgba(0,0,0,.25) 55%, rgba(0,0,0,.45) 100%)' }} />
        <div className="tp-monte" style={{ position: 'relative', width: '100%', maxWidth: 1280, margin: '0 auto', padding: mobile ? '120px 18px 56px' : '140px 40px 90px', color: '#fff' }}>
          <p className="tp-sur" style={{ color: texteSur(accent) === '#111' ? accent : 'rgba(255,255,255,.85)' }}>{c.metier}</p>
          <h1 style={{ fontFamily: police.titre, fontSize: mobile ? 52 : largeur < 1100 ? 84 : 112, fontWeight: 500, lineHeight: 0.98, margin: '0 0 20px', overflowWrap: 'anywhere' }}>{c.nom}</h1>
          {c.accroche && <p style={{ fontFamily: police.titre, fontStyle: 'italic', fontSize: mobile ? 20 : 28, margin: '0 0 30px', color: 'rgba(255,255,255,.86)', maxWidth: 640 }}>{c.accroche}</p>}
          <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', alignItems: 'center' }}>
            {liens.length > 0 && c.boutonHero && <button type="button" className="tp-btn" onClick={() => allerA(liens[0].id)}>{c.boutonHero}</button>}
            {c.ville && <span style={{ fontSize: 13, letterSpacing: '.06em', color: 'rgba(255,255,255,.75)' }}>📍 {c.ville}</span>}
          </div>
        </div>
      </section>

      {/* ── GALERIE ── */}
      {sec.galerie && oeuvres.length > 0 && (
        <section id="tp-galerie" style={{ padding: paddingSection, scrollMarginTop: 68 }}>
          <div style={{ maxWidth: 1280, margin: '0 auto', padding: marge }}>
            {titreSection('Galerie', c.titreGalerie)}
            {categories.length > 1 && (
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center', marginBottom: 36 }}>
                <button type="button" className="tp-filtre" aria-pressed={!filtreActif} onClick={() => setFiltre('')}>Tout</button>
                {categories.map(cat => (
                  <button key={cat} type="button" className="tp-filtre" aria-pressed={filtreActif === cat} onClick={() => setFiltre(cat)}>{cat}</button>
                ))}
              </div>
            )}
            <div style={{ columnCount: Math.min(colonnes, Math.max(1, visibles.length)), columnGap: mobile ? 8 : 18, maxWidth: visibles.length < colonnes ? visibles.length * 420 : undefined, margin: '0 auto' }}>
              {visibles.map((o, i) => (
                <div key={`${o.url}-${i}`} className="tp-r" style={{ breakInside: 'avoid', marginBottom: mobile ? 8 : 18 }}>
                  <button type="button" className="tp-oeuvre" onClick={() => setVue(i)} aria-label={`Agrandir : ${o.titre || 'photo'}`}>
                    <img src={o.url} alt={o.titre} loading="lazy" />
                    <span className="tp-legende">
                      {o.titre && <span style={{ fontFamily: police.titre, fontSize: 22 }}>{o.titre}</span>}
                      {o.categorie && <span style={{ fontSize: 11, letterSpacing: '.18em', textTransform: 'uppercase', color: 'rgba(255,255,255,.75)', marginTop: 4 }}>{o.categorie}</span>}
                    </span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── À PROPOS ── */}
      {sec.apropos && (
        <section id="tp-apropos" style={{ padding: paddingSection, borderTop: `1px solid ${trait}`, scrollMarginTop: 68 }}>
          <div style={{ maxWidth: 1100, margin: '0 auto', padding: marge, display: 'flex', flexDirection: mobile ? 'column' : 'row', gap: mobile ? 36 : 80, alignItems: 'center' }}>
            {c.photoPortrait && (
              <div className="tp-r" style={{ flex: mobile ? undefined : '0 0 40%', width: mobile ? '100%' : undefined, maxWidth: 420 }}>
                <img src={c.photoPortrait} alt={c.nom} loading="lazy" style={{ display: 'block', width: '100%', aspectRatio: '4 / 5', objectFit: 'cover', borderRadius: '220px 220px 6px 6px', border: `1px solid ${voile(accent, '66')}`, padding: 8 }} />
              </div>
            )}
            <div className="tp-r" style={{ flex: 1, minWidth: 0 }}>
              <p className="tp-sur">{c.metier}</p>
              <h2 style={{ fontFamily: police.titre, fontSize: mobile ? 36 : 54, fontWeight: 500, margin: '0 0 24px', lineHeight: 1.1 }}>{c.titreApropos}</h2>
              <p style={{ whiteSpace: 'pre-line', fontSize: 16, lineHeight: 1.85, color: doux, margin: 0, overflowWrap: 'anywhere' }}>{c.bio}</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 28 }}>
                {c.specialites.map(s => s.trim()).filter(Boolean).map((s, i) => (
                  <span key={i} style={{ border: `1px solid ${voile(accent, '66')}`, borderRadius: 999, padding: '7px 16px', fontSize: 12 }}>{s}</span>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ── PRESTATIONS ── */}
      {sec.services && c.services.length > 0 && (
        <section id="tp-services" style={{ padding: paddingSection, borderTop: `1px solid ${trait}`, scrollMarginTop: 68 }}>
          <div style={{ maxWidth: 1100, margin: '0 auto', padding: marge }}>
            {titreSection('Ce que j’offre', c.titreServices)}
            <div style={{ display: 'grid', gridTemplateColumns: mobile ? '1fr' : 'repeat(auto-fit, minmax(260px, 1fr))', gap: 20 }}>
              {c.services.map((s, i) => (
                <div key={i} className="tp-r" style={{ display: 'flex' }}>
                  <div className="tp-carte" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                    <span style={{ fontSize: 12, color: accent, letterSpacing: '.2em' }}>{String(i + 1).padStart(2, '0')}</span>
                    <h3 style={{ fontFamily: police.titre, fontSize: 28, fontWeight: 500, margin: '14px 0 12px' }}>{s.titre}</h3>
                    <p style={{ fontSize: 14, lineHeight: 1.75, color: doux, margin: 0 }}>{s.desc}</p>
                    {s.prix && <p style={{ marginTop: 'auto', paddingTop: 22, marginBottom: 0, fontWeight: 600, fontSize: 14, color: accent }}>{s.prix}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── RÉSERVATION ET ABONNEMENT (add-ons) ── */}
      <AddonsReservationVitrine siteId={siteId} reservationActive={reservationActive} abonnementActif={abonnementActif}
        idReservation="tp-reserver" idAbonnement="tp-abonnements"
        theme={{ primary: accent, bg: fond, cardBg: voile(texte, '0a'), border: trait, text: texte, textDim: doux, fontTitre: police.titre, fontTexte: police.texte }} />

      {/* ── PUB SPONSOR (add-on) ── */}
      {pubActive && !!vendeurId && (
        <AddonPubSponsor
          theme={{ primary: accent, bg: fond, cardBg: voile(texte, '0a'), border: trait, text: texte, textDim: doux, fontTitre: police.titre, fontTexte: police.texte }}
          data={{ siteId: vendeurId, gestionnaireId: vendeurId, pubActive, categorieSite: 'general', titreLabel: 'Nos partenaires' }}
        />
      )}

      {/* ── CONTACT ── */}
      {sec.contact && (
        <section id="tp-contact" style={{ padding: paddingSection, borderTop: `1px solid ${trait}`, scrollMarginTop: 68 }}>
          <div style={{ maxWidth: 1100, margin: '0 auto', padding: marge, display: 'grid', gridTemplateColumns: mobile ? '1fr' : '1fr 1.2fr', gap: mobile ? 36 : 70, alignItems: 'start' }}>
            <div className="tp-r" style={{ minWidth: 0 }}>
              <p className="tp-sur">Contact</p>
              <h2 style={{ fontFamily: police.titre, fontSize: mobile ? 36 : 54, fontWeight: 500, margin: '0 0 20px', lineHeight: 1.1 }}>{c.titreContact}</h2>
              <p style={{ fontSize: 16, lineHeight: 1.75, color: doux }}>{c.texteContact}</p>
              {c.courriel && <p style={{ margin: '26px 0 8px', overflowWrap: 'anywhere' }}>✉️ <a href={`mailto:${c.courriel}`}>{c.courriel}</a></p>}
              {c.telephone && <p style={{ margin: '8px 0' }}>📞 <a href={`tel:${c.telephone.replace(/[^\d+]/g, '')}`}>{c.telephone}</a></p>}
              {c.ville && <p style={{ margin: '8px 0' }}>📍 {c.ville}</p>}
              {reseaux.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 26 }}>
                  {reseaux.map(r => (
                    <a key={r.nom} href={r.url} target="_blank" rel="noopener noreferrer" style={{ border: `1px solid ${trait}`, borderRadius: 999, padding: '9px 18px', fontSize: 13, textDecoration: 'none' }}>{r.nom}</a>
                  ))}
                </div>
              )}
            </div>
            <div className="tp-r tp-contact" style={{ minWidth: 0 }}>
              <AddonContactVitrine
                isMobile={mobile}
                theme={{ primary: accent, bg: 'transparent', text: texte, textDim: doux, border: trait, fontTitre: police.titre, fontTexte: police.texte }}
                data={{
                  titre: 'Envoyez-moi un message',
                  champs: [
                    { id: 'nom', type: 'text', label: 'Nom', requis: true },
                    { id: 'email', type: 'email', label: 'Courriel', requis: true },
                    { id: 'telephone', type: 'tel', label: 'Téléphone' },
                    { id: 'sujet', type: 'text', label: 'Sujet' },
                    { id: 'message', type: 'textarea', label: 'Message', requis: true, largeurPleine: true },
                  ],
                  boutonTexte: 'Envoyer',
                  messageSuccesTitre: 'Message envoyé',
                  messageSuccesTexte: 'Merci ! Je vous réponds dès que possible.',
                  endpoint: '/api/vitrines-contact',
                  vendeurId: vendeurId || 0,
                  templateId: 'vitrine-portfolio',
                }}
              />
            </div>
          </div>
        </section>
      )}

      {/* ── PIED DE PAGE ── */}
      <footer style={{ borderTop: `1px solid ${trait}`, padding: '34px 18px', textAlign: 'center', fontSize: 12, color: doux }}>
        {!!vendeurId && (
          <div style={{ maxWidth: 900, margin: '0 auto', textAlign: 'left' }}>
            <BoutiqueInfolettre gestionnaireId={vendeurId} couleur={accent}
              theme={{ titre: texte, doux, bord: trait, champFond: voile(texte, '0d'), champBord: voile(texte, '40'), champTexte: texte, boutonTexte: texteSur(accent) }} />
          </div>
        )}
        <p style={{ margin: 0 }}>© {new Date().getFullYear()} {c.nom}</p>
        {!cacherBadge && <p style={{ margin: '8px 0 0' }}>Propulsé par <span style={{ color: accent }}>e-Vend Studio</span></p>}
      </footer>

      {/* ── VISIONNEUSE ── */}
      {ouverte && (
        <div role="dialog" aria-modal="true" aria-label="Photo agrandie" onClick={fermer}
          onTouchStart={e => { toucheX.current = e.touches[0].clientX; }}
          onTouchEnd={e => {
            if (toucheX.current === null) return;
            const d = e.changedTouches[0].clientX - toucheX.current;
            toucheX.current = null;
            if (Math.abs(d) > 50) aller(d < 0 ? 1 : -1);
          }}
          style={{ position: 'fixed', inset: 0, zIndex: 1000, background: 'rgba(5,5,7,.95)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: mobile ? '64px 10px' : '40px 90px', color: '#fff' }}>
          <span style={{ position: 'absolute', top: 24, left: 20, fontSize: 12, letterSpacing: '.12em' }}>{(vue as number) + 1} / {visibles.length}</span>
          <button type="button" className="tp-rond" aria-label="Fermer" onClick={fermer} style={{ position: 'absolute', top: 10, right: 12, fontSize: 18 }}>✕</button>
          <img src={ouverte.url} alt={ouverte.titre} onClick={e => e.stopPropagation()} style={{ maxWidth: '100%', maxHeight: '76vh', objectFit: 'contain', borderRadius: 4 }} />
          <div style={{ textAlign: 'center', marginTop: 16 }}>
            {ouverte.titre && <p style={{ fontFamily: police.titre, fontSize: 24, margin: 0 }}>{ouverte.titre}</p>}
            {ouverte.desc && <p style={{ fontSize: 13, color: 'rgba(255,255,255,.65)', margin: '6px 0 0' }}>{ouverte.desc}</p>}
          </div>
          {visibles.length > 1 && (
            <>
              <button type="button" className="tp-rond" aria-label="Photo précédente" onClick={e => { e.stopPropagation(); aller(-1); }}
                style={{ position: 'absolute', left: mobile ? 12 : 20, ...(mobile ? { bottom: 12 } : { top: '50%', marginTop: -23 }) }}>‹</button>
              <button type="button" className="tp-rond" aria-label="Photo suivante" onClick={e => { e.stopPropagation(); aller(1); }}
                style={{ position: 'absolute', right: mobile ? 12 : 20, ...(mobile ? { bottom: 12 } : { top: '50%', marginTop: -23 }) }}>›</button>
            </>
          )}
        </div>
      )}
    </div>
  );
}