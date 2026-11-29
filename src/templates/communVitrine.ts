// src/templates/communVitrine.ts
// e-Vend Studio — Outils partagés par les templates vitrine (CV, Carte, Événementiel)

import { useEffect, useRef, useState } from 'react';

export const pex = (id: number, w = 1200) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}`;

// Complète une configuration enregistrée (partielle ou absente) avec les valeurs par défaut
export function completer<T extends object>(defaut: T, c: any): T {
  const src: any = c && typeof c === 'object' ? c : {};
  const r: any = { ...defaut };
  Object.keys(defaut).forEach(k => {
    const def: any = (defaut as any)[k];
    const v = src[k];
    if (v === undefined || v === null) return;
    if (Array.isArray(def)) { if (Array.isArray(v)) r[k] = v; return; }
    if (typeof def === 'object') { r[k] = { ...def, ...v }; return; }
    if (typeof v === typeof def) r[k] = v;
  });
  return r as T;
}

const estHex = (c: string) => /^#[0-9a-fA-F]{6}$/.test(c);
export const voile = (c: string, alpha: string) => (estHex(c) ? c + alpha : c);
// Texte lisible sur un fond de couleur : foncé si la couleur est pâle
export const texteSur = (c: string) => {
  if (!estHex(c)) return '#fff';
  const n = parseInt(c.slice(1), 16);
  return 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255) > 150 ? '#111' : '#fff';
};

// Seules les adresses web sont acceptées pour les liens saisis par le gestionnaire
export const lienWeb = (v: string) => {
  const t = (v || '').trim();
  if (!t) return '';
  if (/^https?:\/\//i.test(t)) return t;
  return /^[a-z0-9.-]+\.[a-z]{2,}(\/.*)?$/i.test(t) ? `https://${t}` : '';
};
export const lienReseau = (v: string, base: string) => {
  const t = (v || '').trim();
  if (!t) return '';
  if (/^https?:\/\//i.test(t)) return t;
  return base + encodeURIComponent(t.replace(/^@/, ''));
};

// Largeur du conteneur : fonctionne sur le vrai site et dans l'aperçu de l'éditeur
export function useLargeur() {
  const racine = useRef<HTMLDivElement>(null);
  const [largeur, setLargeur] = useState(typeof window !== 'undefined' ? window.innerWidth : 1200);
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
  return { racine, largeur };
}

// Add-on « Cacher Propulsé par » — badge visible si l'appel échoue
export function useCacherBadge(vendeurId?: number) {
  const [cacher, setCacher] = useState(false);
  useEffect(() => {
    if (!vendeurId) return;
    fetch(`/api/branding-public/gestionnaire/${vendeurId}/cacher-propulse`)
      .then(r => (r.ok ? r.json() : null))
      .then(d => { if (d) setCacher(!!d.cacher_propulse); })
      .catch(() => {});
  }, [vendeurId]);
  return cacher;
}