// src/components/PolitiquesVitrine.tsx
// e-Vend Studio — Politiques sur les sites VITRINE.
// Contenu rédigé par le gestionnaire dans « Mes politiques ». Seules les politiques rédigées
// sont affichées ; pour en retirer une, vider son texte et enregistrer.

import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

interface Politique { slug: string; titre: string; contenu: string; }

const NOMS: Record<string, string> = {
  'retour-remboursement': 'Retour & remboursement',
  'confidentialite': 'Confidentialité',
  'conditions-service': 'Conditions de service',
  'expedition': 'Expédition',
  'coordonnees': 'Coordonnées',
  'mentions-legales': 'Mentions légales',
};

const redigee = (html: string) => (html || '').replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim().length > 0;

// ─── Affichage sûr : seules ces balises sont reconstruites, sans aucun attribut (sauf l'adresse des liens) ───
const BALISES = new Set(['h1', 'h2', 'h3', 'h4', 'p', 'ul', 'ol', 'li', 'strong', 'b', 'em', 'i', 'u', 'a', 'br', 'hr', 'blockquote', 'table', 'thead', 'tbody', 'tr', 'th', 'td']);
const INTERDITES = new Set(['script', 'style', 'iframe', 'object', 'embed', 'template', 'noscript', 'svg', 'math']);

function convertir(noeud: Node, cle: number): React.ReactNode {
  if (noeud.nodeType === 3) return noeud.textContent;
  if (noeud.nodeType !== 1) return null;
  const el = noeud as Element;
  const nom = el.tagName.toLowerCase();
  if (INTERDITES.has(nom)) return null;
  const enfants = Array.from(el.childNodes).map(convertir);
  if (!BALISES.has(nom)) return <React.Fragment key={cle}>{enfants}</React.Fragment>;
  if (nom === 'br' || nom === 'hr') return React.createElement(nom, { key: cle });
  if (nom === 'a') {
    const href = (el.getAttribute('href') || '').trim();
    return /^(https?:\/\/|mailto:|tel:)/i.test(href)
      ? <a key={cle} href={href} target="_blank" rel="noopener noreferrer">{enfants}</a>
      : <React.Fragment key={cle}>{enfants}</React.Fragment>;
  }
  return React.createElement(nom, { key: cle }, enfants.length ? enfants : undefined);
}

function Contenu({ texte }: { texte: string }) {
  if (!/<[a-z][\s\S]*>/i.test(texte)) return <>{texte.split('\n').map((l, i) => (l.trim() ? <p key={i}>{l}</p> : <br key={i} />))}</>;
  const doc = new DOMParser().parseFromString(texte, 'text/html');
  return <>{Array.from(doc.body.childNodes).map(convertir)}</>;
}

function Fenetre({ titre, contenu, fermer }: { titre: string; contenu: string; fermer: () => void }) {
  const bouton = useRef<HTMLButtonElement>(null);
  const fermerRef = useRef(fermer);
  fermerRef.current = fermer;
  useEffect(() => {
    const avant = document.activeElement as HTMLElement | null;
    const defilement = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    bouton.current?.focus();
    const clavier = (e: KeyboardEvent) => { if (e.key === 'Escape') fermerRef.current(); };
    window.addEventListener('keydown', clavier);
    return () => { document.body.style.overflow = defilement; window.removeEventListener('keydown', clavier); avant?.focus?.(); };
  }, []);

  return createPortal(
    <div onClick={fermer} style={{ position: 'fixed', inset: 0, zIndex: 100000, background: 'rgba(0,0,0,.65)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 14 }}>
      <style>{`
        .epv-texte h1 { font-size:20px; margin:0 0 14px; } .epv-texte h2 { font-size:16px; margin:20px 0 8px; } .epv-texte h3, .epv-texte h4 { font-size:14px; margin:14px 0 6px; }
        .epv-texte p { margin:0 0 10px; } .epv-texte ul, .epv-texte ol { margin:0 0 10px; padding-left:22px; } .epv-texte li { margin-bottom:4px; }
        .epv-texte a { color:#1d4ed8; text-decoration:underline; } .epv-texte blockquote { border-left:3px solid #ccc; padding:6px 14px; margin:12px 0; }
        .epv-texte table { border-collapse:collapse; max-width:100%; } .epv-texte td, .epv-texte th { border:1px solid #ddd; padding:6px 8px; }
      `}</style>
      <div role="dialog" aria-modal="true" aria-label={titre} onClick={e => e.stopPropagation()}
        style={{ background: '#fff', color: '#1a1a1a', width: 'min(720px, 100%)', maxHeight: '88vh', borderRadius: 12, display: 'flex', flexDirection: 'column', overflow: 'hidden', fontFamily: 'system-ui, -apple-system, sans-serif', textAlign: 'left', textTransform: 'none', letterSpacing: 'normal', boxShadow: '0 20px 60px rgba(0,0,0,.4)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '10px 10px 10px 20px', borderBottom: '1px solid #e5e7eb' }}>
          <strong style={{ fontSize: 15, minWidth: 0 }}>{titre}</strong>
          <button ref={bouton} type="button" aria-label="Fermer" onClick={fermer} style={{ width: 40, height: 40, flexShrink: 0, border: 'none', background: '#f3f4f6', color: '#1a1a1a', borderRadius: 8, cursor: 'pointer', fontSize: 18 }}>✕</button>
        </div>
        <div className="epv-texte" style={{ padding: '20px', overflowY: 'auto', fontSize: 14, lineHeight: 1.7, overflowWrap: 'break-word' }}>
          {redigee(contenu) ? <Contenu texte={contenu} /> : <p>Cette politique n’est pas encore rédigée.</p>}
        </div>
      </div>
    </div>,
    document.body
  );
}

interface Props {
  gestionnaireId?: number | string;
  /** liens toujours visibles, avec leur libellé (pieds de page qui les avaient déjà) */
  toujours?: { slug: string; nom: string }[];
  /** bande autonome au bas du site ; sinon les liens s'insèrent dans le pied de page existant */
  bande?: boolean;
}

export default function PolitiquesVitrine({ gestionnaireId, toujours = [], bande }: Props) {
  const [politiques, setPolitiques] = useState<Politique[]>([]);
  const [ouverte, setOuverte] = useState<string | null>(null);
  const id = Number(gestionnaireId || 0);

  useEffect(() => {
    if (!id) return;
    let actif = true;
    fetch(`/api/studio/politiques/${id}/public`)
      .then(r => (r.ok ? r.json() : null))
      .then(d => { if (actif && Array.isArray(d?.politiques)) setPolitiques(d.politiques); })
      .catch(() => {});
    return () => { actif = false; };
  }, [id]);

  const liens = [
    ...toujours,
    ...politiques
      .filter(p => redigee(p.contenu) && !toujours.some(t => t.slug === p.slug))
      .map(p => ({ slug: p.slug, nom: NOMS[p.slug] || p.titre })),
  ];
  if (!liens.length) return null;

  const trouvee = politiques.find(p => p.slug === ouverte);
  const boutons = (
    <>
      {liens.map(l => (
        <button key={l.slug} type="button" onClick={() => setOuverte(l.slug)}
          style={{ background: 'none', border: 'none', padding: '6px 0', color: 'inherit', font: 'inherit', cursor: 'pointer', textDecoration: 'underline', textUnderlineOffset: 3 }}>
          {l.nom}
        </button>
      ))}
    </>
  );
  const fenetre = ouverte && (
    <Fenetre titre={liens.find(l => l.slug === ouverte)?.nom || NOMS[ouverte] || 'Politique'} contenu={trouvee?.contenu || ''} fermer={() => setOuverte(null)} />
  );

  if (bande) {
    return (
      <nav aria-label="Politiques du site" style={{ background: '#111', color: '#d4d4d4', display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: 24, rowGap: 4, padding: '12px 16px', fontSize: 12, fontFamily: 'system-ui, -apple-system, sans-serif' }}>
        {boutons}{fenetre}
      </nav>
    );
  }
  return <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: 20, rowGap: 4 }}>{boutons}{fenetre}</div>;
}