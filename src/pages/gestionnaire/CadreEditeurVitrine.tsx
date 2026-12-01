// src/pages/gestionnaire/CadreEditeurVitrine.tsx
// e-Vend Studio — Cadre commun des pages config des vitrines (CV, Carte, Événementiel) :
// chargement, enregistrement, onglets, aperçu ordi / téléphone, photos.
// Photos : /api/studio/photos/:gestionnaireId (25 par site), réduites avant l'envoi.

import { useEffect, useRef, useState } from 'react';
import OngletFormulaireContact from './OngletFormulaireContact';
import { FormulairePersoContext, completerFormulaire, lireFormulaire } from '../../addons/contact/formulairePersoVitrine';

const API = '/api';
const COTE_MAX = 2000;
const entetes = () => ({ Authorization: `Bearer ${localStorage.getItem('token') || ''}` });

export const styleChamp = { width: '100%', padding: '9px 12px', border: '1.5px solid #e5e7eb', borderRadius: 8, fontSize: 14, color: '#1a1a1a', background: '#fff', boxSizing: 'border-box', fontFamily: 'inherit' } as const;
export const styleBouton = { padding: '8px 14px', border: '1.5px solid #e5e7eb', borderRadius: 8, background: '#fff', color: '#333', fontSize: 12, fontWeight: 600, cursor: 'pointer' } as const;

// ─── PHOTOS ───────────────────────────────────────────────────────────────────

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

export async function televerser(gestionnaireId: string, fichier: File): Promise<string> {
  const donnees = new FormData();
  donnees.append('photo', await reduirePhoto(fichier), fichier.name);
  const res = await fetch(`${API}/studio/photos/${gestionnaireId}/upload`, { method: 'POST', headers: entetes(), body: donnees });
  const corps = await res.json().catch(() => null);
  if (!res.ok || !corps?.photo?.url) throw new Error(corps?.error || corps?.message || 'Le téléversement a échoué.');
  return corps.photo.url;
}

export interface OutilsPhoto {
  envoyer: (f: File) => Promise<string | null>;
  mesPhotos: (appliquer: (url: string) => void) => void;
}

// ─── CHAMPS ───────────────────────────────────────────────────────────────────

export function Champ({ label, valeur, onChange, placeholder, aide, lignes, max }: { label?: string; valeur: string; onChange: (v: string) => void; placeholder?: string; aide?: string; lignes?: number; max?: number }) {
  return (
    <label style={{ display: 'block', marginBottom: 12 }}>
      {label && <span style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#333', marginBottom: 5 }}>{label}</span>}
      {lignes
        ? <textarea value={valeur} rows={lignes} maxLength={max} placeholder={placeholder} aria-label={label || placeholder} onChange={e => onChange(e.target.value)} style={{ ...styleChamp, resize: 'vertical' }} />
        : <input type="text" value={valeur} maxLength={max} placeholder={placeholder} aria-label={label || placeholder} onChange={e => onChange(e.target.value)} style={styleChamp} />}
      {aide && <span style={{ display: 'block', fontSize: 11, color: '#888', marginTop: 4 }}>{aide}</span>}
    </label>
  );
}

export const Titre = ({ children }: { children: React.ReactNode }) => (
  <h3 style={{ fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.12em', color: '#999', margin: '22px 0 12px', paddingBottom: 8, borderBottom: '1px solid #eee' }}>{children}</h3>
);

export function ChampPhoto({ label, valeur, onChange, outils }: { label: string; valeur: string; onChange: (v: string) => void; outils: OutilsPhoto }) {
  const ref = useRef<HTMLInputElement>(null);
  const [envoi, setEnvoi] = useState(false);
  return (
    <div style={{ marginBottom: 16 }}>
      <span style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#333', marginBottom: 6 }}>{label}</span>
      {valeur && <img src={valeur} alt="" style={{ width: '100%', height: 120, objectFit: 'cover', borderRadius: 8, marginBottom: 8, display: 'block' }} />}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 6 }}>
        <button type="button" style={{ ...styleBouton, background: '#1a1a1a', color: '#fff', borderColor: '#1a1a1a' }} disabled={envoi} onClick={() => ref.current?.click()}>{envoi ? 'Envoi…' : '⬆️ Téléverser'}</button>
        <button type="button" style={styleBouton} onClick={() => outils.mesPhotos(onChange)}>Mes photos</button>
        {valeur && <button type="button" style={{ ...styleBouton, color: '#dc2626' }} onClick={() => onChange('')}>Retirer l’image</button>}
      </div>
      <input ref={ref} type="file" accept="image/jpeg,image/png,image/webp,image/gif" style={{ display: 'none' }}
        onChange={async e => {
          const f = e.target.files?.[0];
          e.target.value = '';
          if (!f) return;
          setEnvoi(true);
          const url = await outils.envoyer(f);
          setEnvoi(false);
          if (url) onChange(url);
        }} />
      <input type="text" value={valeur} placeholder="ou collez l’adresse d’une image" aria-label={`Adresse : ${label}`} onChange={e => onChange(e.target.value)} style={{ ...styleChamp, fontSize: 12 }} />
    </div>
  );
}

// Liste répétable : ajouter, retirer, monter, descendre
export function Liste<T>({ elements, onChange, vide, ajouter, max, rendu }: {
  elements: T[]; onChange: (liste: T[]) => void; vide: T; ajouter: string; max: number;
  rendu: (element: T, maj: (morceau: Partial<T>) => void) => React.ReactNode;
}) {
  const deplacer = (i: number, pas: number) => {
    const a = [...elements];
    [a[i], a[i + pas]] = [a[i + pas], a[i]];
    onChange(a);
  };
  return (
    <>
      {elements.map((el, i) => (
        <div key={i} style={{ background: '#f7f7f5', borderRadius: 10, padding: 10, marginBottom: 10 }}>
          {rendu(el, morceau => onChange(elements.map((x, n) => (n === i ? { ...x, ...morceau } : x))))}
          <div style={{ display: 'flex', gap: 6 }}>
            <button type="button" style={styleBouton} aria-label="Monter" disabled={i === 0} onClick={() => deplacer(i, -1)}>↑</button>
            <button type="button" style={styleBouton} aria-label="Descendre" disabled={i === elements.length - 1} onClick={() => deplacer(i, 1)}>↓</button>
            <button type="button" style={{ ...styleBouton, marginLeft: 'auto', color: '#dc2626' }} onClick={() => onChange(elements.filter((_, n) => n !== i))}>Retirer</button>
          </div>
        </div>
      ))}
      {elements.length < max && <button type="button" style={{ ...styleBouton, width: '100%' }} onClick={() => onChange([...elements, { ...vide }])}>{ajouter}</button>}
    </>
  );
}

// ─── « MES PHOTOS » ───────────────────────────────────────────────────────────

interface PhotoStockee { id: number; url: string; nom?: string; }

export function ModalePhotos({ gestionnaireId, onChoisir, onFermer }: { gestionnaireId: string; onChoisir: (url: string) => void; onFermer: () => void }) {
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
                {aSupprimer === p.id
                  ? <button type="button" onClick={() => supprimer(p.id)} style={{ ...styleBouton, width: '100%', border: 'none', borderRadius: 0, background: '#dc2626', color: '#fff' }}>Confirmer</button>
                  : <button type="button" onClick={() => setASupprimer(p.id)} style={{ ...styleBouton, width: '100%', border: 'none', borderRadius: 0, color: '#dc2626' }}>Supprimer</button>}
              </div>
            ))}
          </div>
          <p style={{ fontSize: 11, color: '#888', marginBottom: 0 }}>Supprimer une photo libère une place, mais elle disparaît partout où elle est utilisée sur votre site.</p>
        </div>
      </div>
    </div>
  );
}

// ─── CADRE ────────────────────────────────────────────────────────────────────

interface PropsCadre<C extends object> {
  vendeurId: string;
  cle: string;                          // clé dans sites.config (ex. « cv »)
  nom: string;                          // pour les messages (ex. « votre CV »)
  defaut: C;
  completer: (c: any) => C;
  lire?: (configSite: any) => any;      // pour relire une ancienne clé (sinon sites.config[cle])
  onSauvegarde: (config: any) => Promise<void>;
  onglets: { id: string; nom: string }[];
  panneau: (onglet: string, config: C, maj: <K extends keyof C>(champ: K, valeur: C[K]) => void, outils: OutilsPhoto) => React.ReactNode;
  apercu: (config: C) => React.ReactNode;
}

export default function CadreEditeurVitrine<C extends object>({ vendeurId, cle, nom, defaut, completer, lire, onSauvegarde, onglets: ongletsTemplate, panneau, apercu }: PropsCadre<C>) {
  const [config, setConfig] = useState<C>(defaut);
  // Onglet « Formulaire » commun à toutes les vitrines (sauf Rétro : son « Livre d'or » reste tel quel)
  const [formulaire, setFormulaire] = useState<any>(null);
  const [formulaireModifie, setFormulaireModifie] = useState(false);
  const onglets = cle === 'vitrineRetro' ? ongletsTemplate : [...ongletsTemplate, { id: '_formulaire', nom: '✉️ Formulaire' }];
  const [chargement, setChargement] = useState<'en-cours' | 'ok' | 'erreur'>('en-cours');
  const [essai, setEssai] = useState(0);
  const [etat, setEtat] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [modifie, setModifie] = useState(false);
  const [message, setMessage] = useState('');
  const [onglet, setOnglet] = useState(ongletsTemplate[0].id);
  const [largeur, setLargeur] = useState(typeof window !== 'undefined' ? window.innerWidth : 1200);
  const [voirApercu, setVoirApercu] = useState(false);
  const [telephone, setTelephone] = useState(false);
  const [choix, setChoix] = useState<((url: string) => void) | null>(null);
  const version = useRef(0);
  const petit = largeur < 900;

  useEffect(() => {
    const r = () => setLargeur(window.innerWidth);
    window.addEventListener('resize', r);
    return () => window.removeEventListener('resize', r);
  }, []);

  // Tant que le chargement n'a pas réussi, on ne permet pas d'enregistrer
  // (sinon les valeurs par défaut écraseraient le vrai contenu).
  useEffect(() => {
    let annule = false;
    setChargement('en-cours');
    fetch(`${API}/studio/sites/${vendeurId}`)
      .then(async r => {
        if (r.status === 404) return null;
        if (!r.ok) throw new Error();
        return r.json();
      })
      .then(site => {
        if (annule) return;
        setConfig(completer(lire ? lire(site?.config) : site?.config?.[cle]));
        setFormulaire(lireFormulaire(site?.config) ?? null);
        setFormulaireModifie(false);
        setChargement('ok');
      })
      .catch(() => { if (!annule) setChargement('erreur'); });
    return () => { annule = true; };
  }, [vendeurId, cle, completer, lire, essai]);

  useEffect(() => {
    if (!modifie) return;
    const avertir = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', avertir);
    return () => window.removeEventListener('beforeunload', avertir);
  }, [modifie]);

  const maj = <K extends keyof C>(champ: K, valeur: C[K]) => {
    version.current += 1;
    setConfig(c => ({ ...c, [champ]: valeur }));
    setModifie(true);
    setEtat('idle');
  };

  const outils: OutilsPhoto = {
    envoyer: async f => {
      setMessage('');
      try {
        return await televerser(vendeurId, f);
      } catch (e) {
        setMessage(e instanceof Error ? e.message : 'Le téléversement a échoué.');
        return null;
      }
    },
    mesPhotos: appliquer => setChoix(() => appliquer),
  };

  const sauvegarder = async () => {
    const envoyee = version.current;
    setEtat('saving');
    try {
      await onSauvegarde({ [cle]: config, ...(formulaireModifie ? { formulaireVitrine: formulaire } : {}) });
      if (version.current === envoyee) { setModifie(false); setEtat('saved'); }
      else setEtat('idle');
    } catch {
      setEtat('error');
    }
  };

  if (chargement !== 'ok') {
    return (
      <div style={{ padding: 40, textAlign: 'center', fontFamily: "'Inter', sans-serif", color: '#666' }}>
        {chargement === 'en-cours' ? `Chargement de ${nom}…` : (
          <>
            <p>Impossible de charger {nom}. Rien n’a été modifié.</p>
            <button type="button" style={styleBouton} onClick={() => setEssai(n => n + 1)}>Réessayer</button>
          </>
        )}
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 130px)', minHeight: 560, fontFamily: "'Inter', sans-serif", background: '#f7f7f5' }}>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', justifyContent: 'flex-end', flexWrap: 'wrap', padding: '8px 12px', background: '#1a1a1a' }}>
        {message && <span role="alert" style={{ color: '#fca5a5', fontSize: 12, marginRight: 'auto' }}>{message}</span>}
        {!message && modifie && <span style={{ color: '#fbbf24', fontSize: 12, marginRight: 'auto' }}>Modifications non enregistrées</span>}
        {petit
          ? <button type="button" style={styleBouton} onClick={() => setVoirApercu(a => !a)}>{voirApercu ? '✏️ Modifier' : '👁 Aperçu'}</button>
          : <button type="button" style={styleBouton} onClick={() => setTelephone(t => !t)}>{telephone ? '🖥 Bureau' : '📱 Téléphone'}</button>}
        <button type="button" onClick={sauvegarder} disabled={etat === 'saving'}
          style={{ ...styleBouton, border: 'none', color: '#fff', background: etat === 'saved' ? '#16a34a' : etat === 'error' ? '#dc2626' : '#a8873f' }}>
          {etat === 'saving' ? 'Enregistrement…' : etat === 'saved' ? '✓ Enregistré' : etat === 'error' ? '✕ Erreur, réessayer' : 'Enregistrer'}
        </button>
      </div>

      <div style={{ flex: 1, display: 'flex', minHeight: 0 }}>
        {(!petit || !voirApercu) && (
          <div style={{ width: petit ? '100%' : 390, flexShrink: 0, background: '#fff', color: '#1a1a1a', borderRight: petit ? 'none' : '1px solid #ebebeb', display: 'flex', flexDirection: 'column', minHeight: 0 }}>
            {petit ? (
              <div style={{ padding: 10, borderBottom: '1px solid #ebebeb' }}>
                <select aria-label="Section à modifier" value={onglet} onChange={e => setOnglet(e.target.value)} style={{ ...styleChamp, fontWeight: 700 }}>
                  {onglets.map(o => <option key={o.id} value={o.id}>{o.nom}</option>)}
                </select>
              </div>
            ) : (
              <div style={{ display: 'flex', flexWrap: 'wrap', borderBottom: '1px solid #ebebeb' }}>
                {onglets.map(o => (
                  <button key={o.id} type="button" onClick={() => setOnglet(o.id)}
                    style={{ flex: '1 0 33%', padding: '11px 4px', border: 'none', background: 'transparent', borderBottom: `2px solid ${onglet === o.id ? '#c9a96e' : 'transparent'}`, color: onglet === o.id ? '#9a7b45' : '#777', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>
                    {o.nom}
                  </button>
                ))}
              </div>
            )}
            <div style={{ flex: 1, overflowY: 'auto', padding: '4px 18px 40px' }}>{onglet === '_formulaire'
              ? <OngletFormulaireContact cle={cle} valeur={completerFormulaire(formulaire)} onChange={v => { version.current += 1; setFormulaire(v); setFormulaireModifie(true); setModifie(true); setEtat('idle'); }} />
              : panneau(onglet, config, maj, outils)}</div>
          </div>
        )}
        {(!petit || voirApercu) && (
          <div style={{ flex: 1, minWidth: 0, overflow: 'auto', background: '#e2e2e2', padding: petit ? 0 : 18 }}>
            <div style={{ maxWidth: telephone && !petit ? 390 : undefined, margin: '0 auto', overflow: 'hidden', borderRadius: petit ? 0 : 10, boxShadow: '0 8px 30px rgba(0,0,0,.18)' }}>
              <FormulairePersoContext.Provider value={formulaire}>{apercu(config)}</FormulairePersoContext.Provider>
            </div>
          </div>
        )}
      </div>
      {choix && <ModalePhotos gestionnaireId={vendeurId} onFermer={() => setChoix(null)} onChoisir={url => { choix(url); setChoix(null); }} />}
    </div>
  );
}