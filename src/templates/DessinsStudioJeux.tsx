// CHEMIN : src/templates/DessinsStudioJeux.tsx
// e-Vend Studio — Dessins SVG du template « Studio de jeux » (vitrine-studiojeux)
// Ville futuriste dans la brume (accueil), couvertures de jeux (motifs originaux) et avatars en hexagone.
// Aucune photo requise : le gestionnaire peut remplacer chaque dessin par sa propre image.

import React from 'react';

export type MotifJeu = 'foret' | 'citadelle' | 'orbe' | 'vaisseau' | 'aucun';
export const MOTIFS_JEU: [MotifJeu, string][] = [
  ['foret', 'Forêt lumineuse'], ['citadelle', 'Citadelle sous les aurores'], ['orbe', 'Orbe et anneaux'], ['vaisseau', 'Soucoupe et faisceau'], ['aucun', 'Aucun (couleurs seulement)'],
];

// Nombre pseudo-aléatoire stable (le dessin ne change jamais d'un affichage à l'autre)
export const alea = (i: number, k: number) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

interface PropsVille { neon: string; brume: string; fond: string; texte: string; }

// Ville de nuit (1600 × 900). Remplie en largeur et collée en bas de l'écran d'accueil.
export function Ville({ neon, brume, fond, texte }: PropsVille) {
  const ciel = 'sj-vl';
  const loin = Array.from({ length: 22 }, (_, i) => ({ x: i * 78 - 20 + alea(i, 1) * 30, w: 46 + alea(i, 2) * 52, h: 230 + alea(i, 3) * 250 }));
  const milieu = Array.from({ length: 13 }, (_, i) => ({ x: i * 135 - 30 + alea(i, 4) * 40, w: 78 + alea(i, 5) * 66, h: 330 + alea(i, 6) * 330, antenne: alea(i, 7) > 0.55 }));
  const proche = Array.from({ length: 7 }, (_, i) => ({ x: i * 250 - 60 + alea(i, 8) * 60, w: 130 + alea(i, 9) * 110, h: 150 + alea(i, 10) * 230 }));
  return (
    <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block' }}>
      <defs>
        <linearGradient id={ciel + 'c'} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={fond} />
          <stop offset="0.55" stopColor={brume} stopOpacity="0.55" />
          <stop offset="1" stopColor={brume} stopOpacity="0.85" />
        </linearGradient>
        <radialGradient id={ciel + 'a'} cx="0.68" cy="0.28" r="0.55">
          <stop offset="0" stopColor={neon} stopOpacity="0.5" />
          <stop offset="0.5" stopColor={brume} stopOpacity="0.25" />
          <stop offset="1" stopColor={brume} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={ciel + 'f'} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={brume} stopOpacity="0.0" />
          <stop offset="1" stopColor={fond} stopOpacity="0.9" />
        </linearGradient>
        <pattern id={ciel + 'w1'} width="16" height="22" patternUnits="userSpaceOnUse"><rect x="4" y="5" width="6" height="10" fill={neon} opacity="0.75" /></pattern>
        <pattern id={ciel + 'w2'} width="25" height="31" patternUnits="userSpaceOnUse"><rect x="8" y="9" width="7" height="12" fill={texte} opacity="0.8" /></pattern>
        <pattern id={ciel + 'w3'} width="37" height="43" patternUnits="userSpaceOnUse"><rect x="14" y="14" width="9" height="14" fill={fond} opacity="0.95" /></pattern>
      </defs>
      <rect width="1600" height="900" fill={`url(#${ciel}c)`} />
      <rect width="1600" height="900" fill={`url(#${ciel}a)`} />
      {/* étoiles */}
      {Array.from({ length: 46 }, (_, i) => (
        <circle key={i} cx={alea(i, 11) * 1600} cy={alea(i, 12) * 380} r={0.6 + alea(i, 13) * 1.4} fill={texte} opacity={0.25 + alea(i, 14) * 0.5} />
      ))}
      {/* soucoupe au loin */}
      <g opacity="0.8">
        <ellipse cx="1090" cy="560" rx="190" ry="22" fill={fond} opacity="0.85" />
        <path d="M930 560 C 960 470, 1220 470, 1250 560 Z" fill={brume} opacity="0.65" />
        <path d="M930 560 C 960 470, 1220 470, 1250 560" fill="none" stroke={neon} strokeWidth="2" opacity="0.7" />
        <ellipse cx="1090" cy="566" rx="150" ry="8" fill={neon} opacity="0.35" />
      </g>
      {/* rangée lointaine */}
      <g fill={brume} opacity="0.5">
        {loin.map((b, i) => <rect key={i} x={b.x} y={900 - b.h} width={b.w} height={b.h} />)}
      </g>
      <g opacity="0.55">
        {loin.map((b, i) => <rect key={i} x={b.x} y={900 - b.h} width={b.w} height={b.h} fill={`url(#${ciel}w2)`} />)}
      </g>
      {/* rangée du milieu : tours éclairées */}
      <g>
        {milieu.map((b, i) => (
          <g key={i}>
            <rect x={b.x} y={900 - b.h} width={b.w} height={b.h} fill={fond} opacity="0.9" />
            <rect x={b.x} y={900 - b.h} width={b.w} height={b.h} fill={`url(#${ciel}w1)`} opacity="0.7" />
            <rect x={b.x} y={900 - b.h} width={b.w} height={b.h} fill={`url(#${ciel}w3)`} />
            <rect x={b.x} y={900 - b.h} width={3} height={b.h} fill={neon} opacity="0.35" />
            {b.antenne && <rect x={b.x + b.w / 2 - 1.5} y={900 - b.h - 70} width={3} height={70} fill={fond} />}
          </g>
        ))}
      </g>
      {/* rangée proche : silhouettes très sombres */}
      <g fill={fond}>
        {proche.map((b, i) => <rect key={i} x={b.x} y={900 - b.h} width={b.w} height={b.h} />)}
        <rect x="0" y="860" width="1600" height="40" />
      </g>
      <rect width="1600" height="900" fill={`url(#${ciel}f)`} />
    </svg>
  );
}

interface PropsCouverture { motif: MotifJeu; c1: string; c2: string; fond: string; }

// Couverture de jeu (300 × 420). Le titre est ajouté par-dessus en HTML pour rester modifiable.
export function Couverture({ motif, c1, c2, fond }: PropsCouverture) {
  const id = `sj-cv-${motif}-${c1.slice(1)}-${c2.slice(1)}`;
  return (
    <svg viewBox="0 0 300 420" preserveAspectRatio="xMidYMid slice" aria-hidden="true" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block' }}>
      <defs>
        <linearGradient id={id + 'g'} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c1} />
          <stop offset="1" stopColor={fond} />
        </linearGradient>
        <radialGradient id={id + 'r'} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor={c2} stopOpacity="1" />
          <stop offset="0.45" stopColor={c2} stopOpacity="0.4" />
          <stop offset="1" stopColor={c2} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id + 'b'} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c2} stopOpacity="0.8" />
          <stop offset="1" stopColor={c2} stopOpacity="0" />
        </linearGradient>
        <pattern id={id + 'w'} width="12" height="16" patternUnits="userSpaceOnUse"><rect x="3" y="4" width="5" height="7" fill={c2} opacity="0.8" /></pattern>
      </defs>
      <rect width="300" height="420" fill={`url(#${id}g)`} />
      {motif === 'foret' && (
        <g>
          <circle cx="210" cy="120" r="90" fill={`url(#${id}r)`} />
          <circle cx="210" cy="120" r="34" fill={c2} opacity="0.9" />
          {[0, 1, 2].map(r => (
            <g key={r} fill={fond} opacity={0.5 + r * 0.25}>
              {Array.from({ length: 9 }, (_, i) => {
                const x = i * 40 - 10 + alea(i + r * 9, 20) * 22;
                const h = 90 + r * 38 + alea(i + r * 9, 21) * 50;
                const y = 330 + r * 30;
                return <path key={i} d={`M${x} ${y} L${x + 24} ${y - h} L${x + 48} ${y} Z`} />;
              })}
            </g>
          ))}
          {Array.from({ length: 16 }, (_, i) => <circle key={i} cx={20 + alea(i, 22) * 260} cy={220 + alea(i, 23) * 150} r={1.4 + alea(i, 24) * 1.6} fill={c2} opacity="0.9" />)}
          <rect y="372" width="300" height="48" fill={fond} />
        </g>
      )}
      {motif === 'citadelle' && (
        <g>
          {Array.from({ length: 30 }, (_, i) => <circle key={i} cx={alea(i, 30) * 300} cy={alea(i, 31) * 200} r={0.7 + alea(i, 32) * 1.2} fill={c2} opacity="0.7" />)}
          <path d="M-20 140 C 70 60, 160 190, 320 90" fill="none" stroke={c2} strokeWidth="26" opacity="0.18" />
          <path d="M-20 175 C 80 100, 170 220, 320 130" fill="none" stroke={c2} strokeWidth="12" opacity="0.28" />
          <path d="M112 420 L124 110 L142 70 L158 70 L176 110 L188 420 Z" fill={fond} />
          <path d="M112 420 L124 110 L142 70 L158 70 L176 110 L188 420 Z" fill={`url(#${id}w)`} opacity="0.8" />
          <rect x="148" y="30" width="4" height="46" fill={fond} />
          <circle cx="150" cy="30" r="4" fill="#ff3b4a" />
          <path d="M60 420 L72 260 L96 260 L108 420 Z M192 420 L204 280 L228 280 L240 420 Z" fill={fond} opacity="0.9" />
        </g>
      )}
      {motif === 'orbe' && (
        <g>
          <circle cx="150" cy="190" r="120" fill={`url(#${id}r)`} />
          {[0, 1, 2].map(i => (
            <ellipse key={i} cx="150" cy="190" rx={70 + i * 34} ry={20 + i * 12} fill="none" stroke={c2} strokeWidth={2.4 - i * 0.5} opacity={0.85 - i * 0.2} transform={`rotate(${-24 + i * 22} 150 190)`} />
          ))}
          <circle cx="150" cy="190" r="44" fill={fond} opacity="0.55" />
          <circle cx="150" cy="190" r="40" fill={`url(#${id}r)`} />
          <circle cx="232" cy="150" r="6" fill={c2} /><circle cx="64" cy="236" r="4" fill={c2} /><circle cx="196" cy="262" r="3" fill={c2} />
        </g>
      )}
      {motif === 'vaisseau' && (
        <g>
          <path d="M120 200 L180 200 L230 420 L70 420 Z" fill={`url(#${id}b)`} opacity="0.7" />
          <ellipse cx="150" cy="196" rx="92" ry="16" fill={fond} />
          <path d="M92 192 C 108 130, 192 130, 208 192 Z" fill={c2} opacity="0.5" />
          <path d="M92 192 C 108 130, 192 130, 208 192" fill="none" stroke={c2} strokeWidth="2" />
          {[0, 1, 2, 3, 4].map(i => <circle key={i} cx={96 + i * 27} cy="198" r="3" fill={c2} />)}
          {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M0 ${340 + i * 14} H300`} stroke={c2} strokeWidth="1" opacity={0.3 - i * 0.04} />)}
        </g>
      )}
    </svg>
  );
}

// Avatar d'un membre de l'équipe : hexagone néon avec les initiales
export function Avatar({ nom, neon, fond, taille }: { nom: string; neon: string; fond: string; taille: number }) {
  const mots = nom.trim().split(/\s+/).filter(Boolean);
  const ini = ((mots[0] || '?').charAt(0) + (mots.length > 1 ? mots[mots.length - 1].charAt(0) : '')).toUpperCase();
  return (
    <svg viewBox="0 0 100 100" width={taille} height={taille} aria-hidden="true" style={{ display: 'block' }}>
      <polygon points="50,4 91,27 91,73 50,96 9,73 9,27" fill={fond} stroke={neon} strokeWidth="2.5" />
      <polygon points="50,14 82,32 82,68 50,86 18,68 18,32" fill="none" stroke={neon} strokeWidth="1" opacity="0.4" />
      <text x="50" y="62" textAnchor="middle" fontSize="30" fontFamily="'Share Tech Mono', ui-monospace, Menlo, monospace" fill={neon}>{ini}</text>
    </svg>
  );
}