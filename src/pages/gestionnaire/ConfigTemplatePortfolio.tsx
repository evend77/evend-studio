// src/pages/gestionnaire/ConfigTemplatePortfolio.tsx
// e-Vend Studio — Éditeur du template « Portfolio » (vitrine-portfolio)
// Le contenu est enregistré dans config.portfolio du site.
// Photos : téléversement par /api/studio/photos/:gestionnaireId (25 photos par site),
// réduites dans le navigateur avant l'envoi.

import { useEffect, useRef, useState } from 'react';
import OngletFormulaireContact from './OngletFormulaireContact';
import { FormulairePersoContext, completerFormulaire, lireFormulaire } from '../../addons/contact/formulairePersoVitrine';
import TemplatePortfolio, { CONFIG_PORTFOLIO_DEFAUT, POLICES_PORTFOLIO, completerPortfolio } from '../../templates/TemplatePortfolio';
import type { ConfigPortfolio, Oeuvre, PolicePortfolio, SectionPortfolio } from '../../templates/TemplatePortfolio';

const API = '/api';
const MAX_OEUVRES = 40;
const COTE_MAX = 2000;
const token = () => localStorage.getItem('token') || '';
const entetes = () => ({ Authorization: `Bearer ${token()}` });

type Onglet = 'identite' | 'galerie' | 'prestations' | 'contact' | 'style';
const ONGLETS: { id: Onglet; nom: string }[] = [
  { id: 'identite', nom: '👤 Identité' },
  { id: 'galerie', nom: '🖼 Galerie' },
  { id: 'prestations', nom: '💼 Prestations' },
  { id: 'contact', nom: '✉️ Contact' },
  { id: 'style', nom: '🎨 Style' },
];

const PALETTES = [
  { nom: 'Galerie noire', fond: '#0f0f11', texte: '#f4f1ea', accent: '#c9a96e' },
  { nom: 'Ivoire', fond: '#f7f3ec', texte: '#1d1b18', accent: '#9a6b3f' },
  { nom: 'Blanc épuré', fond: '#ffffff', texte: '#141414', accent: '#141414' },
  { nom: 'Ardoise', fond: '#141a22', texte: '#e8edf3', accent: '#7fb3d5' },
  { nom: 'Forêt', fond: '#101a15', texte: '#eef2ea', accent: '#9fbf8a' },
];

// ─── RÉDUCTION D'UNE PHOTO DANS LE NAVIGATEUR ─────────────────────────────────
// Les GIF (animés) et les petites photos sont envoyés tels quels.
async function reduirePhoto(fichier: File): Promise<Blob> {
  if (!/^image\/(jpeg|png|webp)$/i.test(fichier.type)) return fichier;
  const adresse = URL.createObjectURL(fichier);
  try {
    const img = new Image();
    await new Promise<void>((ok, echec) => { img.onload = () => ok(); img.onerror = () => echec(new Error('image')); img.src = adresse; });
    const ratio = Math.min(1, COTE_MAX / Math.max(img.naturalWidth, img.naturalHeight));
    if (ratio === 1 && fichier.size < 1.5 * 1024 * 1024) return fichier;
    const toile = document.createElement('canvas');
    toile.width = Math.max(1, Math.round(img.naturalWidth * ratio));
    toile.height = Math.max(1, Math.round(img.naturalHeight * ratio));
    const ctx = toile.getContext('2d');
    if (!ctx) return fichier;
    ctx.drawImage(img, 0, 0, toile.width, toile.height);
    const type = /jpeg/i.test(fichier.type) ? 'image/jpeg' : 'image/webp'; // webp garde la transparence
    const blob = await new Promise<Blob | null>(ok => toile.toBlob(ok, type, 0.85));
    return blob && blob.size < fichier.size ? blob : fichier;
  } catch {
    return fichier;
  } finally {
    URL.revokeObjectURL(adresse);
  }
}

async function televerser(gestionnaireId: string, fichier: File): Promise<string> {
  const donnees = new FormData();
  donnees.append('photo', await reduirePhoto(fichier), fichier.name);
  const res = await fetch(`${API}/studio/photos/${gestionnaireId}/upload`, { method: 'POST', headers: entetes(), body: donnees });
  const corps = await res.json().catch(() => null);
  if (!res.ok || !corps?.photo?.url) throw new Error(corps?.error || corps?.message || 'Le téléversement a échoué.');
  return corps.photo.url;
}

// ─── PETITS COMPOSANTS ────────────────────────────────────────────────────────

const styleChamp = { width: '100%', padding: '9px 12px', border: '1.5px solid #e5e7eb', borderRadius: 8, fontSize: 14, color: '#1a1a1a', background: '#fff', boxSizing: 'border-box', fontFamily: 'inherit' } as const;
const styleBouton = { padding: '8px 14px', border: '1.5px solid #e5e7eb', borderRadius: 8, background: '#fff', color: '#333', fontSize: 12, fontWeight: 600, cursor: 'pointer' } as const;

function Champ({ label, valeur, onChange, placeholder, aide, lignes, max }: { label?: string; valeur: string; onChange: (v: string) => void; placeholder?: string; aide?: string; lignes?: number; max?: number }) {
  return (
    <label style={{ display: 'block', marginBottom: 14 }}>
      {label && <span style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#333', marginBottom: 5 }}>{label}</span>}
      {lignes
        ? <textarea value={valeur} rows={lignes} maxLength={max} placeholder={placeholder} onChange={e => onChange(e.target.value)} style={{ ...styleChamp, resize: 'vertical' }} />
        : <input type="text" value={valeur} maxLength={max} placeholder={placeholder} aria-label={label ? undefined : placeholder} onChange={e => onChange(e.target.value)} style={styleChamp} />}
      {aide && <span style={{ display: 'block', fontSize: 11, color: '#888', marginTop: 4 }}>{aide}</span>}
    </label>
  );
}

const Titre = ({ children }: { children: React.ReactNode }) => (
  <h3 style={{ fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.12em', color: '#999', margin: '22px 0 12px', paddingBottom: 8, borderBottom: '1px solid #eee' }}>{children}</h3>
);

function ChampPhoto({ label, valeur, onChange, envoyer, choisir }: { label: string; valeur: string; onChange: (v: string) => void; envoyer: (f: File) => Promise<string | null>; choisir: () => void }) {
  const ref = useRef<HTMLInputElement>(null);
  const [envoi, setEnvoi] = useState(false);
  return (
    <div style={{ marginBottom: 16 }}>
      <span style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#333', marginBottom: 6 }}>{label}</span>
      {valeur && <img src={valeur} alt="" style={{ width: '100%', height: 130, objectFit: 'cover', borderRadius: 8, marginBottom: 8, display: 'block' }} />}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 6 }}>
        <button type="button" style={{ ...styleBouton, background: '#1a1a1a', color: '#fff', borderColor: '#1a1a1a' }} disabled={envoi} onClick={() => ref.current?.click()}>{envoi ? 'Envoi…' : '⬆️ Téléverser'}</button>
        <button type="button" style={styleBouton} onClick={choisir}>Mes photos</button>
        {valeur && <button type="button" style={{ ...styleBouton, color: '#dc2626' }} onClick={() => onChange('')}>Retirer</button>}
      </div>
      <input ref={ref} type="file" accept="image/jpeg,image/png,image/webp,image/gif" style={{ display: 'none' }}
        onChange={async e => {
          const f = e.target.files?.[0];
          e.target.value = '';
          if (!f) return;
          setEnvoi(true);
          const url = await envoyer(f);
          setEnvoi(false);
          if (url) onChange(url);
        }} />
      <input type="text" value={valeur} placeholder="ou collez l’adresse d’une image" aria-label={`Adresse : ${label}`} onChange={e => onChange(e.target.value)} style={{ ...styleChamp, fontSize: 12 }} />
    </div>
  );
}

// ─── « MES PHOTOS » ───────────────────────────────────────────────────────────

interface PhotoStockee { id: number; url: string; nom?: string; }

function ModalePhotos({ gestionnaireId, onChoisir, onFermer }: { gestionnaireId: string; onChoisir: (url: string) => void; onFermer: () => void }) {
  const [photos, setPhotos] = useState<PhotoStockee[] | null>(null);
  const [max, setMax] = useState(25);
  const [aSupprimer, setASupprimer] = useState<number | null>(null);
  const [erreur, setErreur] = useState('');

  useEffect(() => {
    fetch(`${API}/studio/photos/${gestionnaireId}`, { headers: entetes() })
      .then(r => (r.ok ? r.json() : Promise.reject(new Error())))
      .then(d => { setPhotos(d.photos || []); if (d.max) setMax(d.max); })
      .catch(() => { setPhotos([]); setErreur('Impossible de charger vos photos.'); });
  }, [gestionnaireId]);

  const supprimer = async (id: number) => {
    setErreur('');
    const res = await fetch(`${API}/studio/photos/${gestionnaireId}/${id}`, { method: 'DELETE', headers: entetes() }).catch(() => null);
    if (res && res.ok) setPhotos(p => (p || []).filter(x => x.id !== id));
    else setErreur('La suppression a échoué.');
    setASupprimer(null);
  };

  return (
    <div onClick={onFermer} style={{ position: 'fixed', inset: 0, zIndex: 3000, background: 'rgba(0,0,0,.65)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 14 }}>
      <div role="dialog" aria-modal="true" aria-label="Mes photos" onClick={e => e.stopPropagation()} style={{ background: '#fff', color: '#1a1a1a', borderRadius: 14, width: '100%', maxWidth: 720, maxHeight: '86vh', display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 18px', borderBottom: '1px solid #eee' }}>
          <strong>Mes photos {photos ? `(${photos.length} / ${max})` : ''}</strong>
          <button type="button" onClick={onFermer} aria-label="Fermer" style={{ ...styleBouton, border: 'none', fontSize: 16 }}>✕</button>
        </div>
        <div style={{ padding: 18, overflowY: 'auto' }}>
          {erreur && <p style={{ color: '#dc2626', fontSize: 13, marginTop: 0 }}>{erreur}</p>}
          {!photos && <p style={{ color: '#888' }}>Chargement…</p>}
          {photos && photos.length === 0 && !erreur && <p style={{ color: '#888' }}>Aucune photo pour l’instant. Utilisez « Téléverser ».</p>}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: 10 }}>
            {(photos || []).map(p => (
              <div key={p.id} style={{ border: '1px solid #eee', borderRadius: 8, overflow: 'hidden' }}>
                <button type="button" onClick={() => onChoisir(p.url)} aria-label={`Choisir ${p.nom || 'cette photo'}`} style={{ display: 'block', width: '100%', padding: 0, border: 'none', cursor: 'pointer', background: '#f3f4f6' }}>
                  <img src={p.url} alt={p.nom || ''} loading="lazy" style={{ width: '100%', height: 100, objectFit: 'cover', display: 'block' }} />
                </button>
                {aSupprimer === p.id ? (
                  <button type="button" onClick={() => supprimer(p.id)} style={{ ...styleBouton, width: '100%', border: 'none', borderRadius: 0, background: '#dc2626', color: '#fff' }}>Confirmer</button>
                ) : (
                  <button type="button" onClick={() => setASupprimer(p.id)} style={{ ...styleBouton, width: '100%', border: 'none', borderRadius: 0, color: '#dc2626' }}>Supprimer</button>
                )}
              </div>
            ))}
          </div>
          <p style={{ fontSize: 11, color: '#888', marginBottom: 0 }}>Supprimer une photo libère une place, mais elle disparaît partout où elle est utilisée sur votre site.</p>
        </div>
      </div>
    </div>
  );
}

// ─── ÉDITEUR ──────────────────────────────────────────────────────────────────

interface Props {
  vendeurId: string;
  onSauvegarde: (config: any) => Promise<void>;
}

export default function ConfigTemplatePortfolio({ vendeurId, onSauvegarde }: Props) {
  const [config, setConfig] = useState<ConfigPortfolio>(CONFIG_PORTFOLIO_DEFAUT);
  const [chargement, setChargement] = useState<'en-cours' | 'ok' | 'erreur'>('en-cours');
  const [essai, setEssai] = useState(0);
  const [etat, setEtat] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [modifie, setModifie] = useState(false);
  const [message, setMessage] = useState('');
  const [onglet, setOnglet] = useState<Onglet | '_formulaire'>('identite');
  // Onglet « Formulaire » commun aux vitrines
  const [formulaire, setFormulaire] = useState<any>(null);
  const [formulaireModifie, setFormulaireModifie] = useState(false);
  const [largeur, setLargeur] = useState(typeof window !== 'undefined' ? window.innerWidth : 1200);
  const [apercu, setApercu] = useState(false);
  const [telephone, setTelephone] = useState(false);
  const [choix, setChoix] = useState<((url: string) => void) | null>(null);
  const [envois, setEnvois] = useState('');
  const refGalerie = useRef<HTMLInputElement>(null);
  const version = useRef(0);
  const petit = largeur < 900;

  useEffect(() => {
    const r = () => setLargeur(window.innerWidth);
    window.addEventListener('resize', r);
    return () => window.removeEventListener('resize', r);
  }, []);

  // Chargement du contenu enregistré. Tant qu'il n'a pas réussi, on ne permet pas
  // d'enregistrer (sinon les valeurs par défaut écraseraient le vrai contenu).
  useEffect(() => {
    let annule = false;
    setChargement('en-cours');
    fetch(`${API}/studio/sites/${vendeurId}`)
      .then(async r => {
        if (r.status === 404) return null; // aucun site encore
        if (!r.ok) throw new Error();
        return r.json();
      })
      .then(site => {
        if (annule) return;
        setConfig(completerPortfolio(site?.config?.portfolio));
        setFormulaire(lireFormulaire(site?.config) ?? null);
        setFormulaireModifie(false);
        setChargement('ok');
      })
      .catch(() => { if (!annule) setChargement('erreur'); });
    return () => { annule = true; };
  }, [vendeurId, essai]);

  useEffect(() => {
    if (!modifie) return;
    const avertir = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', avertir);
    return () => window.removeEventListener('beforeunload', avertir);
  }, [modifie]);

  const modifier = (f: (c: ConfigPortfolio) => ConfigPortfolio) => {
    version.current += 1;
    setConfig(f);
    setModifie(true);
    setEtat('idle');
  };
  const maj = <K extends keyof ConfigPortfolio>(champ: K, valeur: ConfigPortfolio[K]) => modifier(c => ({ ...c, [champ]: valeur }));
  const majOeuvre = (i: number, morceau: Partial<Oeuvre>) => modifier(c => ({ ...c, oeuvres: c.oeuvres.map((o, n) => (n === i ? { ...o, ...morceau } : o)) }));
  const deplacer = (i: number, pas: number) => modifier(c => {
    const a = [...c.oeuvres];
    const j = i + pas;
    if (j < 0 || j >= a.length) return c;
    [a[i], a[j]] = [a[j], a[i]];
    return { ...c, oeuvres: a };
  });

  const sauvegarder = async () => {
    const envoyee = version.current;
    setEtat('saving');
    try {
      await onSauvegarde({ portfolio: config, ...(formulaireModifie ? { formulaireVitrine: formulaire } : {}) });
      if (version.current === envoyee) { setModifie(false); setEtat('saved'); }
      else setEtat('idle'); // modifié pendant l'envoi : il reste à enregistrer
    } catch {
      setEtat('error');
    }
  };

  const envoyer = async (f: File): Promise<string | null> => {
    setMessage('');
    try {
      return await televerser(vendeurId, f);
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'Le téléversement a échoué.');
      return null;
    }
  };

  const ajouterPhotos = async (fichiers: File[]) => {
    const places = MAX_OEUVRES - config.oeuvres.length;
    const lot = fichiers.slice(0, Math.max(0, places));
    for (let i = 0; i < lot.length; i++) {
      setEnvois(`Envoi ${i + 1} / ${lot.length}…`);
      const url = await envoyer(lot[i]);
      if (!url) break;
      modifier(c => ({ ...c, oeuvres: [...c.oeuvres, { url, titre: '', categorie: '', desc: '' }] }));
    }
    setEnvois('');
  };

  const ouvrirMesPhotos = (appliquer: (url: string) => void) => setChoix(() => appliquer);
  const categories = Array.from(new Set(config.oeuvres.map(o => o.categorie.trim()).filter(Boolean)));

  if (chargement !== 'ok') {
    return (
      <div style={{ padding: 40, textAlign: 'center', fontFamily: "'Inter', sans-serif", color: '#666' }}>
        {chargement === 'en-cours' ? 'Chargement de votre portfolio…' : (
          <>
            <p>Impossible de charger votre portfolio. Rien n’a été modifié.</p>
            <button type="button" style={styleBouton} onClick={() => setEssai(n => n + 1)}>Réessayer</button>
          </>
        )}
      </div>
    );
  }

  const panneau = (
    <div style={{ width: petit ? '100%' : 390, flexShrink: 0, background: '#fff', color: '#1a1a1a', borderRight: petit ? 'none' : '1px solid #ebebeb', display: 'flex', flexDirection: 'column', minHeight: 0 }}>
      {petit ? (
        <div style={{ padding: 10, borderBottom: '1px solid #ebebeb' }}>
          <select aria-label="Section à modifier" value={onglet} onChange={e => setOnglet(e.target.value as Onglet | '_formulaire')} style={{ ...styleChamp, fontWeight: 700 }}>
            {[...ONGLETS, { id: '_formulaire' as const, nom: '✉️ Formulaire' }].map(o => <option key={o.id} value={o.id}>{o.nom}</option>)}
          </select>
        </div>
      ) : (
        <div style={{ display: 'flex', flexWrap: 'wrap', borderBottom: '1px solid #ebebeb' }}>
          {[...ONGLETS, { id: '_formulaire' as const, nom: '✉️ Formulaire' }].map(o => (
            <button key={o.id} type="button" onClick={() => setOnglet(o.id)}
              style={{ flex: '1 0 33%', padding: '11px 4px', border: 'none', background: 'transparent', borderBottom: `2px solid ${onglet === o.id ? '#c9a96e' : 'transparent'}`, color: onglet === o.id ? '#9a7b45' : '#777', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>
              {o.nom}
            </button>
          ))}
        </div>
      )}

      <div style={{ flex: 1, overflowY: 'auto', padding: '4px 18px 40px' }}>
        {onglet === '_formulaire' && <OngletFormulaireContact cle="portfolio" valeur={completerFormulaire(formulaire)} onChange={v => { version.current += 1; setFormulaire(v); setFormulaireModifie(true); setModifie(true); setEtat('idle'); }} />}
        {onglet === 'identite' && (
          <>
            <Titre>Qui vous êtes</Titre>
            <Champ label="Nom" valeur={config.nom} onChange={v => maj('nom', v)} max={60} />
            <Champ label="Métier" valeur={config.metier} onChange={v => maj('metier', v)} max={80} />
            <Champ label="Phrase d’accroche" valeur={config.accroche} onChange={v => maj('accroche', v)} max={120} />
            <Champ label="Ville" valeur={config.ville} onChange={v => maj('ville', v)} max={60} />
            <Champ label="Biographie" valeur={config.bio} onChange={v => maj('bio', v)} lignes={6} max={2000} />
            <Champ label="Spécialités (une par ligne)" valeur={config.specialites.join('\n')} onChange={v => maj('specialites', v.split('\n'))} lignes={4} />
            <Titre>Images</Titre>
            <ChampPhoto label="Photo de couverture" valeur={config.photoHero} onChange={v => maj('photoHero', v)} envoyer={envoyer} choisir={() => ouvrirMesPhotos(u => maj('photoHero', u))} />
            <ChampPhoto label="Votre portrait" valeur={config.photoPortrait} onChange={v => maj('photoPortrait', v)} envoyer={envoyer} choisir={() => ouvrirMesPhotos(u => maj('photoPortrait', u))} />
            <ChampPhoto label="Logo (facultatif, remplace le nom dans le menu)" valeur={config.logo} onChange={v => maj('logo', v)} envoyer={envoyer} choisir={() => ouvrirMesPhotos(u => maj('logo', u))} />
            <Champ label="Texte du bouton de couverture" valeur={config.boutonHero} onChange={v => maj('boutonHero', v)} max={30} />
          </>
        )}

        {onglet === 'galerie' && (
          <>
            <Titre>Vos œuvres ({config.oeuvres.length} / {MAX_OEUVRES})</Titre>
            <Champ label="Titre de la section" valeur={config.titreGalerie} onChange={v => maj('titreGalerie', v)} max={40} />
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 6 }}>
              <button type="button" style={{ ...styleBouton, background: '#1a1a1a', color: '#fff', borderColor: '#1a1a1a' }} disabled={!!envois || config.oeuvres.length >= MAX_OEUVRES} onClick={() => refGalerie.current?.click()}>{envois || '⬆️ Téléverser des photos'}</button>
              <button type="button" style={styleBouton} disabled={config.oeuvres.length >= MAX_OEUVRES} onClick={() => ouvrirMesPhotos(u => modifier(c => ({ ...c, oeuvres: [...c.oeuvres, { url: u, titre: '', categorie: '', desc: '' }] })))}>Mes photos</button>
              <button type="button" style={styleBouton} disabled={config.oeuvres.length >= MAX_OEUVRES} onClick={() => modifier(c => ({ ...c, oeuvres: [...c.oeuvres, { url: '', titre: '', categorie: '', desc: '' }] }))}>+ Par adresse</button>
            </div>
            <input ref={refGalerie} type="file" multiple accept="image/jpeg,image/png,image/webp,image/gif" style={{ display: 'none' }}
              onChange={e => { const f = Array.from(e.target.files || []); e.target.value = ''; if (f.length) ajouterPhotos(f); }} />
            <p style={{ fontSize: 11, color: '#888', margin: '0 0 14px' }}>25 photos téléversées au maximum par site. La catégorie crée les filtres de la galerie.</p>
            <datalist id="tp-categories">{categories.map(c => <option key={c} value={c} />)}</datalist>
            {config.oeuvres.map((o, i) => (
              <div key={i} style={{ background: '#f7f7f5', borderRadius: 10, padding: 10, marginBottom: 10 }}>
                <div style={{ display: 'flex', gap: 10 }}>
                  {o.url
                    ? <img src={o.url} alt="" style={{ width: 70, height: 70, objectFit: 'cover', borderRadius: 8, flexShrink: 0 }} />
                    : <div style={{ width: 70, height: 70, borderRadius: 8, background: '#e5e7eb', flexShrink: 0 }} />}
                  <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <input value={o.titre} placeholder="Titre" aria-label="Titre" maxLength={80} onChange={e => majOeuvre(i, { titre: e.target.value })} style={styleChamp} />
                    <input value={o.categorie} placeholder="Catégorie" aria-label="Catégorie" list="tp-categories" maxLength={30} onChange={e => majOeuvre(i, { categorie: e.target.value })} style={styleChamp} />
                  </div>
                </div>
                <input value={o.desc} placeholder="Description (facultatif)" aria-label="Description" maxLength={160} onChange={e => majOeuvre(i, { desc: e.target.value })} style={{ ...styleChamp, marginTop: 6 }} />
                {(!o.url || !o.url.startsWith('https://media.e-vend.ca/')) && (
                  <input value={o.url} placeholder="Adresse de l’image" aria-label="Adresse de l’image" onChange={e => majOeuvre(i, { url: e.target.value })} style={{ ...styleChamp, marginTop: 6, fontSize: 12 }} />
                )}
                <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
                  <button type="button" style={styleBouton} aria-label="Monter" disabled={i === 0} onClick={() => deplacer(i, -1)}>↑</button>
                  <button type="button" style={styleBouton} aria-label="Descendre" disabled={i === config.oeuvres.length - 1} onClick={() => deplacer(i, 1)}>↓</button>
                  <button type="button" style={{ ...styleBouton, marginLeft: 'auto', color: '#dc2626' }} onClick={() => modifier(c => ({ ...c, oeuvres: c.oeuvres.filter((_, n) => n !== i) }))}>Retirer</button>
                </div>
              </div>
            ))}
          </>
        )}

        {onglet === 'prestations' && (
          <>
            <Titre>Prestations</Titre>
            <Champ label="Titre de la section" valeur={config.titreServices} onChange={v => maj('titreServices', v)} max={40} />
            {config.services.map((s, i) => (
              <div key={i} style={{ background: '#f7f7f5', borderRadius: 10, padding: 10, marginBottom: 10 }}>
                <Champ valeur={s.titre} placeholder="Nom de la prestation" max={60} onChange={v => maj('services', config.services.map((x, n) => (n === i ? { ...x, titre: v } : x)))} />
                <Champ valeur={s.desc} placeholder="Description" lignes={3} max={300} onChange={v => maj('services', config.services.map((x, n) => (n === i ? { ...x, desc: v } : x)))} />
                <Champ valeur={s.prix} placeholder="Prix (facultatif)" max={40} onChange={v => maj('services', config.services.map((x, n) => (n === i ? { ...x, prix: v } : x)))} />
                <button type="button" style={{ ...styleBouton, color: '#dc2626' }} onClick={() => maj('services', config.services.filter((_, n) => n !== i))}>Retirer</button>
              </div>
            ))}
            {config.services.length < 9 && <button type="button" style={{ ...styleBouton, width: '100%' }} onClick={() => maj('services', [...config.services, { titre: '', desc: '', prix: '' }])}>+ Ajouter une prestation</button>}
          </>
        )}

        {onglet === 'contact' && (
          <>
            <Titre>Section contact</Titre>
            <Champ label="Titre" valeur={config.titreContact} onChange={v => maj('titreContact', v)} max={60} />
            <Champ label="Texte" valeur={config.texteContact} onChange={v => maj('texteContact', v)} lignes={3} max={300} />
            <Champ label="Courriel affiché" valeur={config.courriel} onChange={v => maj('courriel', v)} max={120} />
            <Champ label="Téléphone affiché" valeur={config.telephone} onChange={v => maj('telephone', v)} max={30} />
            <Titre>Réseaux</Titre>
            <Champ label="Instagram" valeur={config.instagram} onChange={v => maj('instagram', v)} placeholder="nom d’utilisateur" />
            <Champ label="Facebook" valeur={config.facebook} onChange={v => maj('facebook', v)} placeholder="nom de la page" />
            <Champ label="LinkedIn" valeur={config.linkedin} onChange={v => maj('linkedin', v)} placeholder="prenom-nom" />
            <Champ label="TikTok" valeur={config.tiktok} onChange={v => maj('tiktok', v)} placeholder="nom d’utilisateur" />
            <Champ label="Site web" valeur={config.siteWeb} onChange={v => maj('siteWeb', v)} placeholder="https://…" />
          </>
        )}

        {onglet === 'style' && (
          <>
            <Titre>Palettes</Titre>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {PALETTES.map(p => (
                <button key={p.nom} type="button" style={{ ...styleBouton, display: 'flex', alignItems: 'center', gap: 8 }} onClick={() => modifier(c => ({ ...c, couleurFond: p.fond, couleurTexte: p.texte, couleurAccent: p.accent }))}>
                  <span style={{ width: 14, height: 14, borderRadius: '50%', background: p.fond, border: `3px solid ${p.accent}` }} />{p.nom}
                </button>
              ))}
            </div>
            <Titre>Couleurs</Titre>
            {([['couleurFond', 'Fond'], ['couleurTexte', 'Texte'], ['couleurAccent', 'Accent (boutons, détails)']] as const).map(([k, nom]) => (
              <label key={k} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, fontSize: 13, fontWeight: 600 }}>
                {nom}
                <input type="color" value={config[k]} onChange={e => maj(k, e.target.value)} style={{ width: 46, height: 34, border: '1px solid #ddd', borderRadius: 6, background: '#fff' }} />
              </label>
            ))}
            <Titre>Typographie</Titre>
            <select aria-label="Typographie" value={config.police} onChange={e => maj('police', e.target.value as PolicePortfolio)} style={styleChamp}>
              {(Object.keys(POLICES_PORTFOLIO) as PolicePortfolio[]).map(k => <option key={k} value={k}>{POLICES_PORTFOLIO[k].nom}</option>)}
            </select>
            <Titre>Sections affichées</Titre>
            {([['galerie', 'Galerie'], ['apropos', 'À propos'], ['services', 'Prestations'], ['contact', 'Contact']] as [SectionPortfolio, string][]).map(([k, nom]) => (
              <label key={k} style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10, fontSize: 14 }}>
                <input type="checkbox" checked={config.sections[k]} onChange={e => maj('sections', { ...config.sections, [k]: e.target.checked })} />{nom}
              </label>
            ))}
            <Champ label="Titre « À propos »" valeur={config.titreApropos} onChange={v => maj('titreApropos', v)} max={40} />
          </>
        )}
      </div>
    </div>
  );

  const vueApercu = (
    <div style={{ flex: 1, minWidth: 0, overflow: 'auto', background: '#e7e7e7', padding: petit ? 0 : 18 }}>
      <div style={{ maxWidth: telephone && !petit ? 390 : undefined, margin: '0 auto', overflow: 'hidden', borderRadius: petit ? 0 : 10, boxShadow: '0 8px 30px rgba(0,0,0,.18)' }}>
        <FormulairePersoContext.Provider value={formulaire}>
          <TemplatePortfolio config={config} vendeurId={Number(vendeurId)} isPreview />
        </FormulairePersoContext.Provider>
      </div>
    </div>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 130px)', minHeight: 560, fontFamily: "'Inter', sans-serif", background: '#f7f7f5' }}>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', justifyContent: 'flex-end', flexWrap: 'wrap', padding: '8px 12px', background: '#1a1a1a' }}>
        {message && <span role="alert" style={{ color: '#fca5a5', fontSize: 12, marginRight: 'auto' }}>{message}</span>}
        {!message && modifie && <span style={{ color: '#fbbf24', fontSize: 12, marginRight: 'auto' }}>Modifications non enregistrées</span>}
        {petit
          ? <button type="button" style={styleBouton} onClick={() => setApercu(a => !a)}>{apercu ? '✏️ Modifier' : '👁 Aperçu'}</button>
          : <button type="button" style={styleBouton} onClick={() => setTelephone(t => !t)}>{telephone ? '🖥 Bureau' : '📱 Téléphone'}</button>}
        <button type="button" onClick={sauvegarder} disabled={etat === 'saving' || !!envois}
          style={{ ...styleBouton, border: 'none', color: '#fff', background: etat === 'saved' ? '#16a34a' : etat === 'error' ? '#dc2626' : '#a8873f' }}>
          {etat === 'saving' ? 'Enregistrement…' : etat === 'saved' ? '✓ Enregistré' : etat === 'error' ? '✕ Erreur, réessayer' : 'Enregistrer'}
        </button>
      </div>
      <div style={{ flex: 1, display: 'flex', minHeight: 0 }}>
        {(!petit || !apercu) && panneau}
        {(!petit || apercu) && vueApercu}
      </div>
      {choix && <ModalePhotos gestionnaireId={vendeurId} onFermer={() => setChoix(null)} onChoisir={url => { choix(url); setChoix(null); }} />}
    </div>
  );
}