// CHEMIN : src/templates/DessinsIngenierie.tsx
// e-Vend Studio — Dessins du template « Bureau d'ingénierie » (vitrine-ingenierie).
// Tous les dessins sont originaux (SVG) : croquis au stylo, plan bleu, calculs, drone fini, tasse, stylo.
// Les traits se dessinent (classe ig-trace) lorsque le parent reçoit la classe ig-vu (voir TemplateIngenierie).

import React from 'react';

export type VisuelEtape = 'idee' | 'croquis' | 'plan' | 'calculs' | 'aucun';
export const VISUELS: [VisuelEtape, string][] = [
  ['idee', 'Idée (ampoule et serviette)'], ['croquis', 'Croquis au stylo'], ['plan', 'Plan bleu avec cotes'], ['calculs', 'Calculs et simulation'], ['aucun', 'Aucun dessin (photo seulement)'],
];

// Un trait qui se dessine tout seul (classe ig-trace)
function T({ d, delai = 0, duree, c, w = 2.4, op }: { d: string; delai?: number; duree?: number; c: string; w?: number; op?: number }) {
  return (
    <path className="ig-trace" pathLength={1} d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={op}
      style={{ animationDelay: `${delai}s`, animationDuration: duree ? `${duree}s` : undefined }} />
  );
}
// Un élément qui apparaît en fondu (pointillés, textes, flèches)
function F({ children, delai = 0 }: { children: React.ReactNode; delai?: number }) {
  return <g className="ig-fade" style={{ animationDelay: `${delai}s` }}>{children}</g>;
}
const ell = (x: number, y: number, rx: number, ry: number) => `M${x - rx} ${y} A${rx} ${ry} 0 1 1 ${x + rx} ${y} A${rx} ${ry} 0 1 1 ${x - rx} ${y}`;
const MONO = "'Courier New', ui-monospace, Menlo, monospace";

export function FiltresIngenierie() {
  return (
    <svg width="0" height="0" aria-hidden="true" style={{ position: 'absolute' }}>
      <defs>
        <filter id="ig-crayon" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="7" result="b" />
          <feDisplacementMap in="SourceGraphic" in2="b" scale="2.6" />
        </filter>
      </defs>
    </svg>
  );
}

// ─── CROQUIS SUR LA SERVIETTE (accueil) ────────────────────────────────────────
export function CroquisServiette({ encre, base = 2.3 }: { encre: string; base?: number }) {
  const props: [number, number][] = [[78, 72], [302, 72], [78, 222], [302, 222]];
  let t = base;
  const next = (d: number) => { const v = t; t += d; return v; };
  return (
    <svg viewBox="0 0 380 300" role="img" aria-label="Croquis d’un drone de livraison tracé au stylo" style={{ width: '100%', height: 'auto', display: 'block', overflow: 'visible', fontFamily: 'inherit' }}>
      <g filter="url(#ig-crayon)">
        <T c={encre} d="M150 118 Q190 108 232 120 Q242 148 230 176 Q190 186 150 174 Q140 146 150 118 Z" delai={next(0.5)} duree={0.9} />
        {[['M152 124 L86 78'], ['M230 124 L294 78'], ['M152 170 L86 216'], ['M230 170 L294 216']].map((a, i) => <T key={i} c={encre} d={a[0]} delai={next(0.22)} duree={0.6} />)}
        {props.map(([x, y], i) => <T key={i} c={encre} d={ell(x, y, 50, 17)} delai={next(0.3)} duree={0.9} w={2.2} />)}
        {props.map(([x, y], i) => <T key={i} c={encre} d={`M${x - 5} ${y} A5 5 0 1 1 ${x + 5} ${y} A5 5 0 1 1 ${x - 5} ${y}`} delai={next(0.08)} duree={0.4} w={2} />)}
        <T c={encre} d={ell(191, 147, 13, 13)} delai={next(0.3)} duree={0.5} />
        <T c={encre} d={ell(191, 147, 5, 5)} delai={next(0.1)} duree={0.3} w={2} />
        <T c={encre} d="M168 178 L168 214 M214 178 L214 214" delai={next(0.3)} duree={0.5} w={2} />
        <T c={encre} d="M158 214 L224 214 L224 262 L158 262 Z" delai={next(0.4)} duree={0.7} />
        <T c={encre} d="M191 214 L191 262" delai={next(0.2)} duree={0.3} w={2} />
      </g>
      <g fontSize="22" fill={encre} style={{ fontFamily: 'inherit', fontWeight: 700 }}>
        <F delai={next(0.2)}><text x="6" y="24">moteur ?</text></F>
        <g filter="url(#ig-crayon)"><T c={encre} d="M62 32 Q74 42 70 56 M64 48 L70 57 L78 50" delai={next(0.3)} duree={0.5} w={2} /></g>
        <F delai={next(0.2)}><text x="296" y="140">batterie</text></F>
        <g filter="url(#ig-crayon)"><T c={encre} d="M292 134 Q266 128 240 142 M250 132 L240 142 L252 148" delai={next(0.3)} duree={0.5} w={2} /></g>
        <F delai={next(0.2)}><text x="244" y="290">2 kg ?</text></F>
        <g filter="url(#ig-crayon)"><T c={encre} d="M240 280 Q230 274 228 264 M222 272 L228 263 L236 270" delai={next(0.3)} duree={0.5} w={2} /></g>
      </g>
    </svg>
  );
}

// ─── ÉTAPE 1 : L'IDÉE ──────────────────────────────────────────────────────────
export function CroquisIdee({ encre, accent }: { encre: string; accent: string }) {
  return (
    <svg viewBox="0 0 380 240" role="img" aria-label="Une ampoule dessinée au stylo : l’idée" style={{ width: '100%', height: 'auto', display: 'block', overflow: 'visible', fontFamily: 'inherit' }}>
      <g filter="url(#ig-crayon)">
        <T c={encre} d="M96 138 C70 118 66 78 96 56 C122 40 156 52 164 80 C170 104 150 122 142 138" delai={0.1} duree={1.1} />
        <T c={encre} d="M96 138 L142 138 M100 148 L138 148 M106 158 L134 158 M112 168 L128 168" delai={1.1} duree={0.7} w={2.2} />
        <T c={encre} d="M104 112 Q112 88 120 108 Q128 88 136 112" delai={1.6} duree={0.7} w={2.2} />
        {['M120 16 L120 32', 'M72 30 L82 42', 'M168 30 L158 42', 'M36 80 L52 84', 'M204 80 L188 84', 'M44 124 L58 118', 'M196 124 L182 118'].map((d, i) => (
          <T key={i} c={accent} d={d} delai={2 + i * 0.12} duree={0.35} w={3} />
        ))}
        <T c={encre} d={ell(300, 196, 28, 28)} delai={2.6} duree={0.9} w={3} op={0.4} />
      </g>
      <g fill={encre} fontSize="26" style={{ fontFamily: 'inherit', fontWeight: 700 }}>
        <F delai={3}><text x="196" y="124">Et si on livrait</text></F>
        <F delai={3.4}><text x="196" y="154">par les airs ?</text></F>
      </g>
    </svg>
  );
}

// ─── ÉTAPE 2 : CROQUIS EN PERSPECTIVE ──────────────────────────────────────────
export function CroquisIso({ encre }: { encre: string }) {
  const hach: string[] = [];
  for (let x = 158; x < 190; x += 7) hach.push(`M${x} ${128 + (x - 150) * 0.4 + 6} L${x} ${156 + (x - 150) * 0.4 - 3}`);
  return (
    <svg viewBox="0 0 380 260" role="img" aria-label="Croquis d’un drone en perspective" style={{ width: '100%', height: 'auto', display: 'block', overflow: 'visible', fontFamily: 'inherit' }}>
      <F delai={0}><path d="M16 118 L364 118 M190 8 L190 252" stroke={encre} strokeWidth="1" strokeDasharray="8 5 2 5" opacity="0.35" fill="none" /></F>
      <g filter="url(#ig-crayon)">
        <T c={encre} d="M150 128 L190 112 L230 128 L190 144 Z" delai={0.2} duree={0.8} />
        <T c={encre} d="M150 128 L150 156 L190 172 L190 144 M230 128 L230 156 L190 172" delai={0.8} duree={0.9} />
        <T c={encre} d={hach.join(' ')} delai={1.5} duree={0.8} w={1.6} />
        <T c={encre} d="M150 128 L76 120 M230 128 L304 120 M190 112 L190 58 M190 172 L190 208" delai={1.7} duree={1} />
        {([[70, 118], [310, 118], [190, 52], [190, 214]] as [number, number][]).map(([x, y], i) => (
          <React.Fragment key={i}>
            <T c={encre} d={ell(x, y, 46, 14)} delai={2.4 + i * 0.3} duree={0.9} w={2.2} />
            <T c={encre} d={ell(x, y, 5, 3)} delai={2.9 + i * 0.3} duree={0.3} w={2} />
          </React.Fragment>
        ))}
      </g>
      <g fill={encre} fontSize="21" style={{ fontFamily: 'inherit', fontWeight: 700 }}>
        <F delai={4}><text x="8" y="84">carbone</text></F>
        <F delai={4.3}><text x="288" y="82">Ø 88</text></F>
        <F delai={4.6}><text x="232" y="196">caméra</text></F>
      </g>
      <g filter="url(#ig-crayon)">
        <T c={encre} d="M40 90 Q52 100 62 108 M54 106 L63 109 L60 99" delai={4.1} duree={0.4} w={2} />
        <T c={encre} d="M296 90 Q300 102 304 110 M298 102 L304 111 L310 103" delai={4.4} duree={0.4} w={2} />
        <T c={encre} d="M228 198 Q214 196 202 182 M208 182 L201 181 L203 190" delai={4.7} duree={0.4} w={2} />
      </g>
    </svg>
  );
}

// ─── ÉTAPE 3 : PLAN BLEU (cotes) ───────────────────────────────────────────────
export function PlanBleu({ c, refPlan }: { c: string; refPlan: string }) {
  const hubs: [number, number][] = [[63, 61], [277, 61], [63, 239], [277, 239]];
  return (
    <svg viewBox="0 0 520 340" role="img" aria-label="Plan technique d’un drone : vue de dessus et vue de côté, avec cotes" style={{ width: '100%', height: 'auto', display: 'block', overflow: 'visible' }}>
      <F delai={0.1}><path d="M8 150 L332 150 M170 8 L170 292" stroke={c} strokeWidth="1" strokeDasharray="10 4 2 4" opacity="0.55" fill="none" /></F>
      {/* vue de dessus */}
      <T c={c} w={1.8} delai={0.3} duree={0.9} d="M144 126 H196 Q204 126 204 134 V166 Q204 174 196 174 H144 Q136 174 136 166 V134 Q136 126 144 126 Z" />
      <T c={c} w={1.6} delai={1} duree={0.8} d="M146 130 L70 54 L56 68 L134 144 M194 130 L270 54 L284 68 L206 144 M146 170 L70 246 L56 232 L134 156 M194 170 L270 246 L284 232 L206 156" />
      {hubs.map(([x, y], i) => (
        <React.Fragment key={i}>
          <F delai={1.6 + i * 0.15}><circle cx={x} cy={y} r="44" fill="none" stroke={c} strokeWidth="1.2" strokeDasharray="5 4" opacity="0.8" /></F>
          <T c={c} w={1.6} delai={1.7 + i * 0.15} duree={0.5} d={ell(x, y, 9, 9)} />
        </React.Fragment>
      ))}
      <T c={c} w={1.6} delai={2.3} duree={0.6} d={ell(170, 150, 14, 14)} />
      <T c={c} w={1.4} delai={2.5} duree={0.5} d={ell(170, 150, 7, 7)} />
      {/* vue de côté */}
      <T c={c} w={1.8} delai={2.6} duree={0.8} d="M392 146 H448 Q456 146 456 154 V170 Q456 178 448 178 H392 Q384 178 384 170 V154 Q384 146 392 146 Z" />
      <T c={c} w={1.6} delai={3.1} duree={0.7} d="M384 152 L346 140 M384 160 L346 148 M456 152 L494 140 M456 160 L494 148 M324 136 L368 136 M472 136 L516 136 M394 178 L384 226 L372 226 M384 226 L398 226 M446 178 L456 226 L468 226 M456 226 L442 226" />
      <T c={c} w={1.6} delai={3.6} duree={0.5} d="M400 186 L440 186 L440 220 L400 220 Z M420 186 L420 220" />
      {/* cotes */}
      <T c={c} w={1} delai={3.9} duree={0.6} d="M63 286 L63 314 M277 286 L277 314 M63 306 L277 306" />
      <F delai={4.4}>
        <path d="M63 306 l9 -3.5 v7 z M277 306 l-9 -3.5 v7 z" fill={c} />
        <text x="170" y="299" textAnchor="middle" fontSize="13" fill={c} fontFamily={MONO}>450</text>
        <text x="170" y="332" textAnchor="middle" fontSize="10.5" fill={c} fontFamily={MONO} letterSpacing="2">VUE DE DESSUS</text>
      </F>
      <T c={c} w={1} delai={4.2} duree={0.6} d="M308 136 L322 136 M308 226 L372 226 M308 136 L308 226 M324 140 L324 266 M516 140 L516 266 M324 258 L516 258" />
      <F delai={4.7}>
        <path d="M308 136 l-3.5 9 h7 z M308 226 l-3.5 -9 h7 z M324 258 l9 -3.5 v7 z M516 258 l-9 -3.5 v7 z" fill={c} />
        <text x="303" y="184" textAnchor="middle" fontSize="13" fill={c} fontFamily={MONO} transform="rotate(-90 303 184)">120</text>
        <text x="420" y="252" textAnchor="middle" fontSize="13" fill={c} fontFamily={MONO}>192</text>
      </F>
      <F delai={4.8}><text x="420" y="124" textAnchor="middle" fontSize="10.5" fill={c} fontFamily={MONO} letterSpacing="2">VUE DE CÔTÉ</text></F>
      <T c={c} w={1} delai={4.4} duree={0.5} d="M94 30 L118 12 L148 12" />
      <F delai={4.9}><text x="122" y="8" fontSize="12.5" fill={c} fontFamily={MONO}>Ø 88</text></F>
      {/* cartouche */}
      <T c={c} w={1.4} delai={5} duree={0.8} d="M330 284 H512 V336 H330 Z M330 304 H512 M418 304 V336" />
      <F delai={5.6}>
        <text x="338" y="298" fontSize="11.5" fontWeight="700" fill={c} fontFamily={MONO}>{(refPlan || '').slice(0, 30)}</text>
        <text x="338" y="320" fontSize="9.5" fill={c} fontFamily={MONO}>FEUILLE 1/3</text>
        <text x="426" y="320" fontSize="9.5" fill={c} fontFamily={MONO}>mm</text>
      </F>
    </svg>
  );
}

// ─── ÉTAPE 4 : CALCULS ET SIMULATION ───────────────────────────────────────────
export function Calculs({ c, accent }: { c: string; accent: string }) {
  const verts: string[] = [];
  for (let x = 312; x <= 474; x += 22) verts.push(`M${x} ${70 - (x - 290) * 0.0777} L${x} ${134 - (x - 290) * 0.0777}`);
  const hori = [1 / 3, 2 / 3].map(f => `M290 ${70 + 64 * f} L496 ${54 + 64 * f}`);
  return (
    <svg viewBox="0 0 520 320" role="img" aria-label="Courbe de poussée, simulation des contraintes et formules" style={{ width: '100%', height: 'auto', display: 'block', overflow: 'visible' }}>
      <defs>
        <linearGradient id="ig-fea" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#ff4d3d" /><stop offset=".3" stopColor="#ffb02e" /><stop offset=".55" stopColor="#d6e84a" /><stop offset=".78" stopColor="#4fd1a1" /><stop offset="1" stopColor="#3f8cff" />
        </linearGradient>
      </defs>
      <F delai={0.1}><path d="M44 62 H250 M44 112 H250 M44 162 H250 M44 212 H250 M94 40 V262 M144 40 V262 M194 40 V262 M244 40 V262" stroke={c} strokeWidth="1" opacity="0.18" fill="none" /></F>
      <T c={c} w={1.8} delai={0.2} duree={0.8} d="M44 262 L44 36 M38 46 L44 34 L50 46 M44 262 L254 262 M244 256 L256 262 L244 268" />
      <T c={accent} w={3} delai={1} duree={1.6} d="M44 258 C80 250 104 214 134 170 S 206 92 244 78" />
      <F delai={2.5}>
        <path d="M134 262 L134 170 L44 170" stroke={c} strokeWidth="1.2" strokeDasharray="4 4" fill="none" />
        <circle cx="134" cy="170" r="6" fill={accent} stroke="#fff" strokeWidth="1.5" />
        <text x="52" y="34" fontSize="12.5" fill={c} fontFamily={MONO}>T (N)</text>
        <text x="204" y="284" fontSize="12.5" fill={c} fontFamily={MONO}>v (m/s)</text>
        <text x="142" y="160" fontSize="12.5" fontWeight="700" fill={c} fontFamily={MONO}>point de vol</text>
      </F>
      <F delai={1.2}>
        <path d={`M290 70 L496 54 L496 118 L290 134 Z`} fill="url(#ig-fea)" opacity="0.92" />
      </F>
      <F delai={1.8}><path d={`${verts.join(' ')} ${hori.join(' ')}`} stroke="#fff" strokeWidth="1" opacity="0.4" fill="none" /></F>
      <T c={c} w={1.6} delai={1.4} duree={0.9} d="M290 70 L496 54 L496 118 L290 134 Z" />
      <T c={c} w={1} delai={2.8} duree={0.4} d="M304 118 L330 160" />
      <F delai={3.1}><text x="334" y="168" fontSize="13" fontWeight="700" fill={c} fontFamily={MONO}>σ max = 142 MPa</text></F>
      <F delai={3.2}>
        <rect x="290" y="184" width="206" height="9" fill="url(#ig-fea)" />
        <text x="290" y="208" fontSize="11" fill={c} fontFamily={MONO}>0</text>
        <text x="496" y="208" fontSize="11" textAnchor="end" fill={c} fontFamily={MONO}>142 MPa</text>
      </F>
      <g fontSize="13" fill={c} fontFamily={MONO}>
        <F delai={3.6}><text x="290" y="240">T = ½ ρ A v² Ct</text></F>
        <F delai={4}><text x="290" y="262">4 T ≥ m · g</text></F>
        <F delai={4.4}><text x="290" y="284">autonomie = E / P ≈ 45 min</text></F>
      </g>
    </svg>
  );
}

// ─── DRONE FINI (rendu studio, original et remplaçable par une photo) ──────────
function Helice({ cx, cy, R, anim }: { cx: number; cy: number; R: number; anim: boolean }) {
  return (
    <g transform={`translate(${cx} ${cy - 6})`}>
      <ellipse rx={R} ry={R * 0.15} fill="rgba(150,170,200,.16)" stroke="rgba(90,110,140,.45)" strokeWidth="1.2" />
      <g transform="scale(1 0.15)">
        <g className={anim ? 'ig-tourne' : undefined}>
          <path d={`M${-R} 0 Q${-R / 2} -10 0 -3 Q${R / 2} -10 ${R} 0 Q${R / 2} 10 0 3 Q${-R / 2} 10 ${-R} 0 Z`} fill="#232b38" opacity="0.8" />
        </g>
      </g>
      <circle cx="0" cy="6" r="7" fill="#1b2230" />
    </g>
  );
}

export function DroneFini({ accent, anim, mobile }: { accent: string; anim: boolean; mobile: boolean }) {
  return (
    <svg viewBox={mobile ? '100 40 800 420' : '-80 -36 1160 522'} role="img" aria-label="Rendu du drone de livraison terminé" preserveAspectRatio="xMidYMid meet" style={{ width: '100%', height: '100%', display: 'block' }}>
      <defs>
        <linearGradient id="ig-corps" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#cfd8e5" /></linearGradient>
        <linearGradient id="ig-bras" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#445066" /><stop offset="1" stopColor="#222a38" /></linearGradient>
        <radialGradient id="ig-lentille" cx=".35" cy=".3" r=".8"><stop offset="0" stopColor="#4a6a96" /><stop offset=".5" stopColor="#0f1d33" /><stop offset="1" stopColor="#05090f" /></radialGradient>
        <radialGradient id="ig-ombre-g" cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="rgba(20,30,50,.35)" /><stop offset="1" stopColor="rgba(20,30,50,0)" /></radialGradient>
      </defs>
      <ellipse className="ig-ombre" cx="500" cy="410" rx="200" ry="20" fill="url(#ig-ombre-g)" />
      <g className="ig-vol">
        {/* bras et hélices du fond */}
        <path d="M450 196 L312 134 M550 196 L688 134" stroke="url(#ig-bras)" strokeWidth="13" strokeLinecap="round" />
        <rect x="286" y="124" width="28" height="24" rx="8" fill="#232b38" /><rect x="686" y="124" width="28" height="24" rx="8" fill="#232b38" />
        <Helice cx={300} cy={124} R={92} anim={anim} /><Helice cx={700} cy={124} R={92} anim={anim} />
        {/* pattes et colis */}
        <path d="M452 246 Q440 300 428 336 M548 246 Q560 300 572 336 M416 338 H442 M558 338 H584" stroke="#2b3342" strokeWidth="7" strokeLinecap="round" fill="none" />
        <path d="M474 250 L466 294 M526 250 L534 294" stroke="#2b3342" strokeWidth="2.5" fill="none" />
        <rect x="462" y="292" width="76" height="58" rx="3" fill="#c79a5e" />
        <path d="M462 292 L476 280 H524 L538 292 Z" fill="#dcb67f" />
        <rect x="494" y="292" width="12" height="58" fill="#ead9b0" />
        <rect x="470" y="324" width="20" height="18" fill="#fff" opacity="0.9" /><path d="M473 330 H487 M473 335 H483" stroke="#7a828f" strokeWidth="1.6" />
        {/* corps */}
        <path d="M468 176 H532 Q570 176 570 214 Q570 252 532 252 H468 Q430 252 430 214 Q430 176 468 176 Z" fill="url(#ig-corps)" stroke="rgba(30,40,60,.25)" strokeWidth="1.5" />
        <path d="M446 190 Q500 170 554 190" stroke="#fff" strokeWidth="6" strokeLinecap="round" fill="none" opacity="0.8" />
        <path d="M440 228 H560" stroke={accent} strokeWidth="6" strokeLinecap="round" />
        <circle cx="462" cy="208" r="7" fill="#1b2230" /><circle cx="538" cy="208" r="7" fill="#1b2230" />
        <circle cx="460" cy="206" r="2" fill="#7fa0d0" /><circle cx="536" cy="206" r="2" fill="#7fa0d0" />
        <circle className="ig-clignote" cx="500" cy="190" r="3.4" fill={accent} />
        {/* caméra */}
        <circle cx="500" cy="262" r="22" fill="#1a2231" stroke={accent} strokeWidth="2.5" />
        <circle cx="500" cy="262" r="12" fill="url(#ig-lentille)" />
        <circle cx="495" cy="257" r="3" fill="#fff" opacity="0.85" />
        {/* bras et hélices avant */}
        <path d="M446 222 L240 258 M554 222 L760 258" stroke="url(#ig-bras)" strokeWidth="15" strokeLinecap="round" />
        <rect x="212" y="246" width="32" height="28" rx="9" fill="#232b38" /><rect x="756" y="246" width="32" height="28" rx="9" fill="#232b38" />
        <Helice cx={228} cy={250} R={108} anim={anim} /><Helice cx={772} cy={250} R={108} anim={anim} />
      </g>
    </svg>
  );
}

// ─── DÉCOR DE L'ACCUEIL : tasse vue de dessus et stylo ─────────────────────────
export function Tasse({ taille = 150 }: { taille?: number }) {
  return (
    <svg viewBox="0 0 160 160" width={taille} height={taille} aria-hidden="true" style={{ display: 'block', overflow: 'visible' }}>
      <defs>
        <radialGradient id="ig-cafe" cx=".4" cy=".35" r=".8"><stop offset="0" stopColor="#6a3b1e" /><stop offset="1" stopColor="#2c140a" /></radialGradient>
      </defs>
      <ellipse cx="82" cy="86" rx="72" ry="70" fill="rgba(0,0,0,.18)" />
      <circle cx="78" cy="80" r="70" fill="#f7f3ea" stroke="#d9d2c2" strokeWidth="2" />
      <rect x="116" y="68" width="40" height="24" rx="12" fill="#f7f3ea" stroke="#d9d2c2" strokeWidth="2" />
      <circle cx="78" cy="80" r="50" fill="#fffdf8" stroke="#d9d2c2" strokeWidth="2" />
      <circle cx="78" cy="80" r="40" fill="url(#ig-cafe)" />
      <ellipse className="ig-reflet" cx="62" cy="64" rx="14" ry="7" fill="#fff" opacity="0.28" transform="rotate(-30 62 64)" />
      <path d="M44 86 A34 34 0 0 0 100 108" stroke="#a8683a" strokeWidth="2" fill="none" opacity="0.5" />
    </svg>
  );
}

export function Stylo({ couleur, longueur = 230 }: { couleur: string; longueur?: number }) {
  return (
    <svg viewBox="0 0 230 26" width={longueur} height={(longueur * 26) / 230} aria-hidden="true" style={{ display: 'block', overflow: 'visible' }}>
      <rect x="22" y="6" width="150" height="14" rx="7" fill={couleur} />
      <rect x="22" y="6" width="150" height="5" rx="2.5" fill="#fff" opacity="0.28" />
      <rect x="168" y="5" width="30" height="16" rx="3" fill="#cfd5dd" />
      <path d="M198 8 L226 13 L198 18 Z" fill="#9aa3b0" />
      <path d="M222 12 L229 13 L222 14 Z" fill={couleur} />
      <rect x="4" y="9" width="22" height="8" rx="4" fill="#cfd5dd" />
      <rect x="34" y="1" width="3" height="10" rx="1.5" fill="#cfd5dd" />
    </svg>
  );
}