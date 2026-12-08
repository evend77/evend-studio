// CHEMIN : src/templates/DessinsGarderie.tsx
// e-Vend Studio — Dessins « d'enfant » du template Garderie (vitrine-garderie).
// Tous les dessins sont originaux, faits en SVG. Le trait est légèrement tremblé par un filtre (voir FiltreGribouille).

import React from 'react';

export type DessinNom = 'soleil' | 'maison' | 'fleur' | 'arcenciel' | 'chenille' | 'papillon' | 'bonhomme' | 'etoile' | 'coeur' | 'poisson' | 'nuage';

export const DESSINS: [DessinNom, string][] = [
  ['soleil', 'Soleil'], ['maison', 'Maison'], ['fleur', 'Fleur'], ['arcenciel', 'Arc-en-ciel'], ['chenille', 'Chenille'], ['papillon', 'Papillon'],
  ['bonhomme', 'Bonhomme'], ['etoile', 'Étoile'], ['coeur', 'Cœur'], ['poisson', 'Poisson'], ['nuage', 'Nuage'],
];

// Couleurs des crayons : orange, bleu, vert, rose
export type Crayons = [string, string, string, string];

const TRAIT = '#3b302a';
const JAUNE = '#ffd54a';
const PEAU = '#ffdcb5';
const BLANC = '#fffdf7';

// À placer une seule fois dans le site : le filtre qui fait trembler le trait
export function FiltreGribouille() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
      <defs>
        <filter id="gd-gribouille" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves={2} seed={3} result="bruit" />
          <feDisplacementMap in="SourceGraphic" in2="bruit" scale={2.6} xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
    </svg>
  );
}

const NUAGE = 'M6 84 Q1 78 9 75 Q10 66 19 69 Q25 62 32 70 Q40 71 37 80 Q40 86 31 86 L10 86 Q4 89 6 84 Z';

function contenu(nom: DessinNom, [c1, c2, c3, c4]: Crayons): React.ReactNode {
  const p = { stroke: TRAIT, strokeWidth: 3, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  const sans = { fill: 'none', stroke: TRAIT, strokeWidth: 2.6, strokeLinecap: 'round' as const };
  switch (nom) {
    case 'soleil':
      return (
        <>
          <g className="gd-tourne">{Array.from({ length: 12 }, (_, i) => {
            const a = (i * Math.PI) / 6;
            const r1 = 24 + (i % 2) * 2;
            const r2 = 38 - (i % 3);
            return <line key={i} x1={50 + r1 * Math.cos(a)} y1={50 + r1 * Math.sin(a)} x2={50 + r2 * Math.cos(a)} y2={50 + r2 * Math.sin(a)} stroke={c1} strokeWidth={4.5} strokeLinecap="round" />;
          })}</g>
          <circle cx="50" cy="50" r="17" fill={JAUNE} {...p} />
          <circle cx="44" cy="46" r="2" fill={TRAIT} />
          <circle cx="56" cy="46" r="2" fill={TRAIT} />
          <path d="M42 54 Q50 62 58 54" {...sans} />
        </>
      );
    case 'maison':
      return (
        <>
          <line x1="6" y1="85" x2="94" y2="85" stroke={c3} strokeWidth={5} strokeLinecap="round" />
          <rect x="66" y="22" width="9" height="16" fill={c1} {...p} />
          <path className="gd-fumee" d="M70 18 Q65 13 70 9 Q75 5 71 1" fill="none" stroke="#a9a29b" strokeWidth={2} strokeLinecap="round" />
          <path d="M22 84 L22 48 L78 48 L78 84 Z" fill="#fff3d6" {...p} />
          <path d="M15 50 L50 18 L85 50 Z" fill={c4} {...p} />
          <rect x="43" y="62" width="14" height="22" rx="2" fill={c2} {...p} />
          <circle cx="53" cy="74" r="1.4" fill={TRAIT} />
          <rect x="27" y="56" width="11" height="11" fill="#cfe9ff" {...p} />
          <line x1="32.5" y1="56" x2="32.5" y2="67" stroke={TRAIT} strokeWidth={1.6} />
          <rect x="62" y="56" width="11" height="11" fill="#cfe9ff" {...p} />
          <line x1="67.5" y1="56" x2="67.5" y2="67" stroke={TRAIT} strokeWidth={1.6} />
        </>
      );
    case 'fleur':
      return (
        <g className="gd-balance">
          <path d="M50 96 Q45 72 50 46" fill="none" stroke={c3} strokeWidth={4.5} strokeLinecap="round" />
          <path d="M48 80 Q32 76 28 62 Q46 62 48 80 Z" fill={c3} {...p} />
          <path d="M51 70 Q66 66 72 52 Q54 52 51 70 Z" fill={c3} {...p} />
          {Array.from({ length: 6 }, (_, i) => {
            const a = (i * Math.PI) / 3;
            return <circle key={i} cx={50 + 15 * Math.cos(a)} cy={34 + 15 * Math.sin(a)} r="10" fill={c4} {...p} />;
          })}
          <circle cx="50" cy="34" r="9" fill={JAUNE} {...p} />
        </g>
      );
    case 'arcenciel':
      return (
        <>
          {[c1, JAUNE, c3, c2].map((c, i) => (
            <path key={i} className="gd-trace" pathLength={1} style={{ animationDelay: `${0.2 + i * 0.25}s` }} d={`M${12 + i * 7} 78 A${38 - i * 7} ${38 - i * 7} 0 0 1 ${88 - i * 7} 78`} fill="none" stroke={c} strokeWidth={7} strokeLinecap="round" />
          ))}
          <path d={NUAGE} fill={BLANC} {...p} />
          <path d={NUAGE} fill={BLANC} {...p} transform="translate(100 0) scale(-1 1)" />
        </>
      );
    case 'chenille':
      return (
        <>
          {[14, 29, 44, 59, 74].map((x, i) => (
            <g key={x} className="gd-onde" style={{ animationDelay: `${i * 0.16}s` }}>
              <line x1={x - 3} y1={(i % 2 ? 56 : 64) + 10} x2={x - 4} y2={(i % 2 ? 56 : 64) + 18} {...sans} />
              <line x1={x + 3} y1={(i % 2 ? 56 : 64) + 10} x2={x + 4} y2={(i % 2 ? 56 : 64) + 18} {...sans} />
              <circle cx={x} cy={i % 2 ? 56 : 64} r="11" fill={i % 2 ? JAUNE : c3} {...p} />
            </g>
          ))}
          <circle cx="85" cy="54" r="13" fill={c1} {...p} />
          <circle cx="80" cy="51" r="2" fill={TRAIT} />
          <circle cx="90" cy="51" r="2" fill={TRAIT} />
          <path d="M80 58 Q85 63 90 58" {...sans} />
          <path d="M80 43 Q77 34 73 31 M90 43 Q93 34 97 31" {...sans} />
          <circle cx="73" cy="30" r="2.4" fill={c4} stroke={TRAIT} strokeWidth={1.6} />
          <circle cx="97" cy="30" r="2.4" fill={c4} stroke={TRAIT} strokeWidth={1.6} />
        </>
      );
    case 'papillon':
      return (
        <>
          <g className="gd-bat">
          <path d="M50 52 Q20 6 11 33 Q9 52 50 53 Z" fill={c4} {...p} />
          <path d="M50 52 Q80 6 89 33 Q91 52 50 53 Z" fill={c4} {...p} />
          <path d="M50 56 Q21 62 24 82 Q37 94 50 64 Z" fill={c2} {...p} />
          <path d="M50 56 Q79 62 76 82 Q63 94 50 64 Z" fill={c2} {...p} />
          <circle cx="26" cy="33" r="4" fill={BLANC} />
          <circle cx="74" cy="33" r="4" fill={BLANC} />
          <circle cx="34" cy="76" r="3" fill={BLANC} />
          <circle cx="66" cy="76" r="3" fill={BLANC} />
          </g>
          <ellipse cx="50" cy="56" rx="4" ry="20" fill={TRAIT} />
          <path d="M49 37 Q43 24 37 21 M51 37 Q57 24 63 21" {...sans} />
        </>
      );
    case 'bonhomme':
      return (
        <>
          <path d="M50 44 L35 74 L65 74 Z" fill={c2} {...p} />
          <path d="M50 46 L31 58 M50 46 L69 34" {...p} fill="none" />
          <path d="M45 74 L38 92 M55 74 L62 92" {...p} fill="none" />
          <circle cx="50" cy="28" r="14" fill={PEAU} {...p} />
          <path d="M37 22 Q41 8 50 13 Q58 7 63 22" fill="none" stroke={c1} strokeWidth={4.5} strokeLinecap="round" />
          <circle cx="45" cy="28" r="2" fill={TRAIT} />
          <circle cx="55" cy="28" r="2" fill={TRAIT} />
          <path d="M44 34 Q50 40 56 34" {...sans} />
        </>
      );
    case 'etoile':
      return <g className="gd-brille"><polygon points="50,9 61,37 91,38 67,56 76,87 50,69 24,87 33,56 9,38 39,37" fill={JAUNE} {...p} /></g>;
    case 'coeur':
      return <g className="gd-coeur"><path d="M50 84 C6 56 20 18 50 40 C80 18 94 56 50 84 Z" fill={c4} {...p} /></g>;
    case 'poisson':
      return (
        <>
          <g className="gd-nage">
          <path d="M68 50 L92 30 L92 70 Z" fill={c1} {...p} />
          <path d="M18 50 Q42 22 72 50 Q42 78 18 50 Z" fill={c2} {...p} />
          <path d="M44 31 Q50 20 58 29" fill="none" stroke={TRAIT} strokeWidth={2.6} strokeLinecap="round" />
          <circle cx="32" cy="46" r="3" fill={BLANC} stroke={TRAIT} strokeWidth={1.8} />
          <circle cx="32" cy="46" r="1.2" fill={TRAIT} />
          <path d="M22 54 Q27 57 31 54" {...sans} />
          </g>
          <circle className="gd-bulle" cx="12" cy="30" r="4" fill="none" stroke={c2} strokeWidth={2.2} />
          <circle className="gd-bulle" style={{ animationDelay: '1.1s' }} cx="20" cy="18" r="2.6" fill="none" stroke={c2} strokeWidth={2.2} />
        </>
      );
    case 'nuage':
    default:
      return <path d={NUAGE} fill="#e6f2ff" {...p} transform="translate(-6 -22) scale(1.18)" />;
  }
}

export function Dessin({ nom, crayons, taille = 120, titre }: { nom: DessinNom; crayons: Crayons; taille?: number | '100%'; titre?: string }) {
  const pleine = taille === '100%';
  return (
    <svg data-dessin="1" viewBox="0 0 100 100" width={pleine ? undefined : taille} height={pleine ? undefined : taille}
      role={titre ? 'img' : undefined} aria-label={titre || undefined} aria-hidden={titre ? undefined : true}
      style={{ display: 'block', maxWidth: '100%', width: pleine ? '100%' : undefined, height: pleine ? 'auto' : undefined, overflow: 'visible' }}>
      <g filter="url(#gd-gribouille)">{contenu(nom, crayons)}</g>
    </svg>
  );
}

// Trait souligné à la main, sous un mot ou un titre
export function Souligne({ couleur, epaisseur = 5 }: { couleur: string; epaisseur?: number }) {
  return (
    <svg className="gd-trace-s" viewBox="0 0 200 14" preserveAspectRatio="none" width="100%" height="14" aria-hidden="true" style={{ display: 'block' }}>
      <path d="M3 9 Q40 3 80 8 T160 7 T197 5" fill="none" stroke={couleur} strokeWidth={epaisseur} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

// Trois petits traits obliques, comme un enfant qui griffonne
export function Traits({ couleur, taille = 44 }: { couleur: string; taille?: number }) {
  return (
    <svg viewBox="0 0 44 44" width={taille} height={taille} aria-hidden="true" style={{ display: 'block' }}>
      <path d="M8 38 L16 8 M20 40 L28 8 M33 38 L40 12" fill="none" stroke={couleur} strokeWidth={4} strokeLinecap="round" />
    </svg>
  );
}