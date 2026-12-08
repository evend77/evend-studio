// CHEMIN : src/templates/DessinsCinema.tsx
// e-Vend Studio — Dessins SVG du template « Cinéma rétro » (vitrine-cinema)
// Affiches illustrées (motifs originaux), scène de salle de cinéma et bobine. Aucune photo requise.

import React from 'react';

export type MotifAffiche = 'soleil' | 'fusee' | 'ville' | 'oeil' | 'aucun';
export const MOTIFS: [MotifAffiche, string][] = [
  ['soleil', 'Soleil du désert'], ['fusee', 'Fusée et étoiles'], ['ville', 'Ville de nuit'], ['oeil', 'Grand œil'], ['aucun', 'Aucun (couleurs seulement)'],
];

interface PropsAffiche { motif: MotifAffiche; c1: string; c2: string; fond: string; }

// Affiche de film (300 × 420). Le titre est ajouté par-dessus en HTML pour rester modifiable.
export function Affiche({ motif, c1, c2, fond }: PropsAffiche) {
  const id = `cr-af-${motif}-${c1.slice(1)}-${c2.slice(1)}`;
  return (
    <svg viewBox="0 0 300 420" preserveAspectRatio="xMidYMid slice" aria-hidden="true" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block' }}>
      <defs>
        <linearGradient id={id + 'g'} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c1} />
          <stop offset="1" stopColor={fond} />
        </linearGradient>
        <pattern id={id + 'p'} width="6" height="6" patternUnits="userSpaceOnUse">
          <circle cx="3" cy="3" r="1.1" fill="#000" opacity=".16" />
        </pattern>
      </defs>
      <rect width="300" height="420" fill={`url(#${id}g)`} />
      {motif === 'soleil' && (
        <g>
          <circle cx="150" cy="170" r="84" fill={c2} />
          {[0, 1, 2, 3, 4, 5].map(i => <rect key={i} x="60" y={170 + i * 14} width="180" height={2 + i * 1.6} fill={c1} />)}
          <path d="M0 300 Q70 250 140 290 T300 280 V420 H0Z" fill={fond} opacity=".92" />
          <path d="M0 340 Q90 300 170 335 T300 325 V420 H0Z" fill="#000" opacity=".55" />
        </g>
      )}
      {motif === 'fusee' && (
        <g>
          {[[40, 50], [90, 120], [250, 70], [220, 150], [30, 210], [270, 230], [130, 40], [190, 30]].map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={i % 3 === 0 ? 2.6 : 1.6} fill="#fff" opacity=".85" />)}
          <circle cx="215" cy="290" r="62" fill={c2} />
          <ellipse cx="215" cy="290" rx="100" ry="14" fill="none" stroke={fond} strokeWidth="6" transform="rotate(-18 215 290)" />
          <g transform="translate(110 70) rotate(18 40 120)">
            <path d="M40 0 C70 40 72 120 64 170 H16 C8 120 10 40 40 0Z" fill="#f4efe2" />
            <circle cx="40" cy="80" r="14" fill={c1} stroke={fond} strokeWidth="4" />
            <path d="M16 140 L-12 190 L16 170Z M64 140 L92 190 L64 170Z" fill={c2} />
            <path d="M24 172 Q40 240 56 172Z" fill={c2} opacity=".9" />
          </g>
        </g>
      )}
      {motif === 'ville' && (
        <g>
          <circle cx="215" cy="95" r="38" fill={c2} />
          {[[10, 250, 50, 170], [62, 200, 44, 220], [108, 270, 40, 150], [150, 180, 56, 240], [208, 240, 46, 180], [256, 210, 44, 210]].map((b, i) => (
            <g key={i}>
              <rect x={b[0]} y={b[1]} width={b[2]} height={b[3]} fill="#000" opacity=".82" />
              {[0, 1, 2, 3, 4, 5].map(r => [0, 1].map(k => ((r * 3 + k + i) % 4 !== 0) && (
                <rect key={r + '-' + k} x={b[0] + 8 + k * 16} y={b[1] + 10 + r * 20} width="8" height="10" fill={c2} opacity=".8" />
              )))}
            </g>
          ))}
        </g>
      )}
      {motif === 'oeil' && (
        <g>
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(i => <path key={i} d="M150 190 L140 -10 L160 -10Z" fill="#fff" opacity=".12" transform={`rotate(${i * 30} 150 190)`} />)}
          <path d="M20 190 Q150 70 280 190 Q150 310 20 190Z" fill="#f4efe2" stroke={fond} strokeWidth="6" />
          <circle cx="150" cy="190" r="50" fill={c2} stroke={fond} strokeWidth="6" />
          <circle cx="150" cy="190" r="22" fill={fond} />
          <circle cx="138" cy="176" r="8" fill="#fff" />
        </g>
      )}
      <rect width="300" height="420" fill={`url(#${id}p)`} />
    </svg>
  );
}

// Scène de salle : rideaux, faisceau du projecteur qui vacille, poussière, silhouettes de spectateurs.
export function SceneSalle({ rouge, jaune }: { rouge: string; jaune: string }) {
  const poussiere = [[300, 420, 0], [420, 330, 1], [520, 460, 2], [640, 300, 0], [740, 410, 1], [830, 340, 2], [450, 250, 1], [700, 230, 2], [560, 380, 0], [380, 200, 2]];
  return (
    <svg viewBox="0 0 1200 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block' }}>
      <defs>
        <linearGradient id="cr-sc-fond" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#12101a" /><stop offset="1" stopColor="#050509" /></linearGradient>
        <linearGradient id="cr-sc-rid" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor={rouge} stopOpacity=".95" /><stop offset="1" stopColor={rouge} stopOpacity=".55" /></linearGradient>
        <linearGradient id="cr-sc-rid2" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stopColor={rouge} stopOpacity=".95" /><stop offset="1" stopColor={rouge} stopOpacity=".55" /></linearGradient>
        <linearGradient id="cr-sc-bte" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#fff" stopOpacity=".34" /><stop offset="1" stopColor="#fff" stopOpacity=".04" /></linearGradient>
        <pattern id="cr-sc-plis" width="44" height="10" patternUnits="userSpaceOnUse"><rect width="22" height="10" fill="#000" opacity=".22" /></pattern>
      </defs>
      <rect width="1200" height="600" fill="url(#cr-sc-fond)" />
      <path className="cr-faisceau" d="M570 600 L630 600 L1010 70 L190 70Z" fill="url(#cr-sc-bte)" />
      <rect x="250" y="70" width="700" height="300" fill="#fff" opacity=".05" />
      <path d="M0 0 H230 Q170 200 200 420 Q170 520 0 560Z" fill="url(#cr-sc-rid)" />
      <path d="M0 0 H230 Q170 200 200 420 Q170 520 0 560Z" fill="url(#cr-sc-plis)" />
      <path d="M1200 0 H970 Q1030 200 1000 420 Q1030 520 1200 560Z" fill="url(#cr-sc-rid2)" />
      <path d="M1200 0 H970 Q1030 200 1000 420 Q1030 520 1200 560Z" fill="url(#cr-sc-plis)" />
      <rect width="1200" height="38" fill={rouge} opacity=".9" />
      <rect y="38" width="1200" height="5" fill={jaune} opacity=".85" />
      {poussiere.map((p, i) => <circle key={i} className={'cr-poussiere cr-p' + p[2]} cx={p[0]} cy={p[1]} r={i % 2 ? 2 : 3} fill="#fff" opacity=".55" />)}
      {[0, 1].map(r => (
        <g key={r} fill="#000" opacity={r ? 0.96 : 0.82} transform={`translate(0 ${r * 46})`}>
          {[60, 150, 250, 340, 440, 700, 790, 880, 990, 1090].map((x, i) => (
            <g key={i}>
              <circle cx={x + 20 + (i % 3) * 4} cy={470 + (i % 2) * 6} r="21" />
              <path d={`M${x - 14} 600 V520 Q${x + 20} 486 ${x + 54} 520 V600Z`} />
            </g>
          ))}
        </g>
      ))}
      <rect y="560" width="1200" height="40" fill="#000" />
    </svg>
  );
}

// Bobine de film (tourne quand on lui donne la classe cr-tourne)
export function Bobine({ couleur, taille = 160 }: { couleur: string; taille?: number }) {
  return (
    <svg viewBox="0 0 200 200" width={taille} height={taille} aria-hidden="true" style={{ display: 'block' }}>
      <g className="cr-tourne" style={{ transformOrigin: '100px 100px' }}>
        <circle cx="100" cy="100" r="92" fill="#15151d" stroke={couleur} strokeWidth="8" />
        <circle cx="100" cy="100" r="14" fill={couleur} />
        {[0, 1, 2, 3, 4, 5].map(i => <circle key={i} cx="100" cy="44" r="17" fill="#050509" stroke={couleur} strokeWidth="3" transform={`rotate(${i * 60} 100 100)`} />)}
      </g>
    </svg>
  );
}