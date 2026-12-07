// CHEMIN : src/pages/gestionnaire/ProgressionConfig.tsx
// e-Vend Studio — « Vos prochaines étapes » : barre de progression en haut du tableau de bord + fenêtre (modal) des étapes.
// Les étapes, leurs textes, leurs pages cibles et leurs vérifications viennent de l'admin (GET /api/gestionnaire/progression-config).
// Quand toutes les étapes obligatoires sont faites : un message de félicitations (une seule fois), puis tout disparaît.
import React, { useCallback, useEffect, useRef, useState } from 'react';

interface Etape {
  id: number;
  code: string | null;
  titre: string;
  description: string;
  instructions: string[];
  page: string | null;
  bouton: string;
  manuel: boolean;
  obligatoire: boolean;
  fait: boolean;
  verrouille: boolean;
  bloque_par_titre: string | null;
}
interface Progression {
  etapes: Etape[];
  faites: number;
  total: number;
  facultatives: number;
  pourcent: number;
  prochaine: number | null;
  terminee: boolean;
  afficher_merci: boolean;
  merci: { image_merci: string; image_attente: string; titre_merci: string; texte_merci: string };
}

interface Props {
  naviguerVers: (page: string) => void;
  /** Page affichée : sur « dashboard » on montre le bandeau ; ailleurs, une pastille flottante pour rouvrir les étapes. */
  pageActive?: string;
  /** Quand cette valeur change (ex. le template), la progression est rechargée. */
  rechargerCle?: string | number;
}

const BLEU = '#2563eb';
const VIOLET = '#7c3aed';
const VERT = '#16a34a';
const API = '/api/gestionnaire/progression-config';

const entetes = (): Record<string, string> => ({ Authorization: `Bearer ${localStorage.getItem('token')}`, 'Content-Type': 'application/json' });

// ── Confettis : un seul <canvas>, ~2,5 s, aucune bibliothèque, aucun appel serveur. Désactivé si l'appareil demande moins d'animations. ──
function lancerConfettis(canvas: HTMLCanvasElement) {
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};
  const L = (canvas.width = window.innerWidth);
  const H = (canvas.height = window.innerHeight);
  const couleurs = ['#2563eb', '#7c3aed', '#16a34a', '#f59e0b', '#ef4444', '#06b6d4'];
  const morceaux = Array.from({ length: 140 }, () => ({
    x: Math.random() * L, y: -20 - Math.random() * H * 0.5, w: 6 + Math.random() * 6, h: 8 + Math.random() * 8,
    vx: -2 + Math.random() * 4, vy: 2 + Math.random() * 4, r: Math.random() * Math.PI, vr: -0.2 + Math.random() * 0.4,
    c: couleurs[Math.floor(Math.random() * couleurs.length)],
  }));
  let raf = 0; const debut = performance.now();
  const image = (t: number) => {
    const ecoule = t - debut;
    ctx.clearRect(0, 0, L, H);
    for (const m of morceaux) {
      m.x += m.vx; m.y += m.vy; m.vy += 0.05; m.r += m.vr;
      ctx.save(); ctx.translate(m.x, m.y); ctx.rotate(m.r);
      ctx.globalAlpha = Math.max(0, 1 - Math.max(0, ecoule - 1800) / 900);
      ctx.fillStyle = m.c; ctx.fillRect(-m.w / 2, -m.h / 2, m.w, m.h); ctx.restore();
    }
    if (ecoule < 2700) raf = requestAnimationFrame(image); else ctx.clearRect(0, 0, L, H);
  };
  raf = requestAnimationFrame(image);
  return () => { cancelAnimationFrame(raf); ctx.clearRect(0, 0, L, H); };
}

export default function ProgressionConfig({ naviguerVers, pageActive, rechargerCle }: Props) {
  const [p, setP] = useState<Progression | null>(null);
  const [ouvert, setOuvert] = useState(false);
  const [deplie, setDeplie] = useState<number | null>(null);
  const [verif, setVerif] = useState(false);
  const [merciOuvert, setMerciOuvert] = useState(false);
  const [enCours, setEnCours] = useState<number | null>(null);   // étape sur laquelle le gestionnaire travaille (fenêtre réduite)
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const merciFerme = useRef(false);   // évite que le message se rouvre pendant que le serveur enregistre « vu »

  const charger = useCallback(async (): Promise<Progression | null> => {
    try {
      const r = await fetch(API, { headers: entetes(), credentials: 'include' });
      if (!r.ok) return null;
      const d = await r.json();
      if (d && Array.isArray(d.etapes)) { setP(d); return d; }
    } catch { /* silencieux : ce guide ne doit jamais bloquer le tableau de bord */ }
    return null;
  }, []);

  useEffect(() => { charger(); }, [charger, rechargerCle, pageActive]);
  useEffect(() => {
    const surFocus = () => { charger(); };
    window.addEventListener('focus', surFocus);
    return () => window.removeEventListener('focus', surFocus);
  }, [charger]);

  // Félicitations : une seule fois (le serveur retient que le message a été vu).
  useEffect(() => {
    if (p && p.afficher_merci && !merciOuvert && !merciFerme.current) setMerciOuvert(true);
  }, [p, merciOuvert]);
  useEffect(() => {
    if (!merciOuvert || !canvasRef.current) return;
    return lancerConfettis(canvasRef.current);
  }, [merciOuvert]);

  const fermerMerci = async () => {
    merciFerme.current = true;
    setMerciOuvert(false);
    setP((x) => (x ? { ...x, afficher_merci: false } : x));
    try { await fetch(`${API}/merci-vu`, { method: 'POST', headers: entetes(), credentials: 'include' }); } catch { /* sans conséquence */ }
    await charger();
  };

  const ouvrir = (id?: number | null) => {
    if (!p) return;
    setDeplie(id ?? p.prochaine ?? (p.etapes.find((e) => !e.fait) || p.etapes[0] || { id: null }).id);
    setOuvert(true);
  };

  const verifier = async () => { setVerif(true); await charger(); setTimeout(() => setVerif(false), 400); };

  const basculerManuel = async (e: Etape) => {
    try {
      const r = await fetch(`${API}/etapes/${e.id}/fait`, { method: e.fait ? 'DELETE' : 'POST', headers: entetes(), credentials: 'include' });
      if (r.ok) { const d = await r.json(); setP(d); if (!e.fait && d.prochaine) setDeplie(d.prochaine); }
    } catch { /* l'utilisateur peut réessayer */ }
  };

  const aller = (e: Etape) => {
    if (!e.page) return;
    setEnCours(e.id);
    setOuvert(false);
    naviguerVers(e.page);
  };

  if (!p) return null;
  if (p.terminee && !merciOuvert) return null;   // tout est fait et le message a été vu : la barre disparaît

  const prochaine = p.etapes.find((e) => e.id === p.prochaine) || null;
  const surTableauDeBord = !pageActive || pageActive === 'dashboard';
  const etapeEnCours = p.etapes.find((e) => e.id === enCours) || null;

  return (
    <>
      {/* ── Bandeau (tableau de bord) ── */}
      {!p.terminee && surTableauDeBord && (
        <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 14, padding: '14px 20px', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap', boxShadow: '0 1px 3px rgba(15,23,42,0.06)' }}>
          <div style={{ flex: '1 1 260px', minWidth: 220 }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: '#0f172a' }}>
              {p.faites} sur {p.total} terminées{p.facultatives > 0 ? <span style={{ fontWeight: 500, color: '#64748b' }}> · {p.facultatives} facultative{p.facultatives > 1 ? 's' : ''}</span> : null}
            </div>
            <div style={{ height: 8, borderRadius: 99, background: '#e2e8f0', marginTop: 8, overflow: 'hidden' }}>
              <div style={{ width: `${p.pourcent}%`, height: '100%', background: `linear-gradient(90deg, ${BLEU}, ${VIOLET})`, borderRadius: 99, transition: 'width 0.5s ease' }} />
            </div>
          </div>
          <button onClick={() => ouvrir(null)} style={{ background: `linear-gradient(135deg, ${BLEU}, ${VIOLET})`, color: '#fff', border: 'none', borderRadius: 10, padding: '11px 20px', fontSize: 14, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap' }}>
            {prochaine ? `Prochaine étape : ${prochaine.titre.length > 28 ? prochaine.titre.slice(0, 27) + '…' : prochaine.titre}` : 'Voir mes étapes'}
          </button>
          <button onClick={() => ouvrir(null)} title="Voir toutes les étapes" style={{ background: '#fff', color: '#0f172a', border: '1px solid #cbd5e1', borderRadius: 10, padding: '10px 14px', fontSize: 13.5, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap' }}>📋 Mes étapes</button>
        </div>
      )}

      {/* ── Pastille flottante (autres pages) : la fenêtre est réduite, un clic la rouvre ── */}
      {!p.terminee && !surTableauDeBord && !ouvert && (
        <div style={{ position: 'fixed', right: 20, bottom: 56, zIndex: 8000, background: '#ffffff', border: `1px solid ${BLEU}`, borderRadius: 14, boxShadow: '0 8px 28px rgba(15,23,42,0.25)', padding: '10px 12px', display: 'flex', alignItems: 'center', gap: 10, maxWidth: 'calc(100vw - 32px)', flexWrap: 'wrap' }}>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 800, color: '#0f172a' }}>🚀 Configuration : {p.faites} sur {p.total}</div>
            {etapeEnCours && (
              <div style={{ fontSize: 12, color: etapeEnCours.fait ? VERT : '#475569', marginTop: 2, maxWidth: 260, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {etapeEnCours.fait ? '✓ Terminée : ' : 'En cours : '}{etapeEnCours.titre}
              </div>
            )}
            <div style={{ height: 5, borderRadius: 99, background: '#e2e8f0', marginTop: 6, overflow: 'hidden', width: 200, maxWidth: '100%' }}>
              <div style={{ width: `${p.pourcent}%`, height: '100%', background: `linear-gradient(90deg, ${BLEU}, ${VIOLET})` }} />
            </div>
          </div>
          {etapeEnCours && etapeEnCours.manuel && !etapeEnCours.fait && (
            <button onClick={() => basculerManuel(etapeEnCours)} style={{ background: '#f0fdf4', color: '#166534', border: '1px solid #86efac', borderRadius: 9, padding: '8px 12px', fontSize: 12.5, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap' }}>✓ Marquer comme fait</button>
          )}
          <button onClick={() => ouvrir(etapeEnCours && !etapeEnCours.fait ? etapeEnCours.id : null)} style={{ background: `linear-gradient(135deg, ${BLEU}, ${VIOLET})`, color: '#fff', border: 'none', borderRadius: 9, padding: '8px 14px', fontSize: 12.5, fontWeight: 800, cursor: 'pointer', whiteSpace: 'nowrap' }}>📋 Mes étapes</button>
        </div>
      )}

      {/* ── Fenêtre des étapes ── */}
      {ouvert && (
        <div role="dialog" aria-modal="true" aria-label="Vos prochaines étapes" onClick={() => setOuvert(false)}
          style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.6)', zIndex: 9000, display: 'flex', alignItems: 'flex-start', justifyContent: 'center', overflowY: 'auto', padding: '40px 16px' }}>
          <div onClick={(ev) => ev.stopPropagation()} style={{ background: '#f8fafc', borderRadius: 18, width: '100%', maxWidth: 760, boxShadow: '0 25px 70px rgba(0,0,0,0.35)', overflow: 'hidden' }}>
            <div style={{ background: '#ffffff', padding: '22px 26px 18px', borderBottom: '1px solid #e2e8f0', position: 'relative' }}>
              <button onClick={() => setOuvert(false)} aria-label="Réduire" title="Réduire : vous pourrez la rouvrir avec « Mes étapes »" style={{ position: 'absolute', top: 14, right: 14, background: '#f1f5f9', border: '1px solid #e2e8f0', borderRadius: 9, padding: '6px 12px', fontSize: 13, fontWeight: 700, color: '#475569', cursor: 'pointer' }}>– Réduire</button>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, paddingRight: 110 }}>
                {p.merci.image_attente && <img src={p.merci.image_attente} alt="" loading="lazy" style={{ width: 56, height: 56, objectFit: 'contain', borderRadius: 12 }} />}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 22, fontWeight: 800, color: '#0f172a' }}>Vos prochaines étapes</div>
                  <div style={{ fontSize: 14, color: '#475569', marginTop: 3 }}>Suivez les guides à votre rythme : chaque étape rapproche votre site du lancement.</div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 16, flexWrap: 'wrap' }}>
                <div style={{ flex: '1 1 220px' }}>
                  <div style={{ fontSize: 14, fontWeight: 700, color: '#0f172a' }}>{p.faites} sur {p.total} terminées{p.facultatives > 0 ? ` · ${p.facultatives} facultative${p.facultatives > 1 ? 's' : ''}` : ''}</div>
                  <div style={{ height: 8, borderRadius: 99, background: '#e2e8f0', marginTop: 8, overflow: 'hidden' }}>
                    <div style={{ width: `${p.pourcent}%`, height: '100%', background: `linear-gradient(90deg, ${BLEU}, ${VIOLET})`, borderRadius: 99, transition: 'width 0.5s ease' }} />
                  </div>
                </div>
                <button onClick={verifier} disabled={verif} style={{ background: '#fff', border: '1px solid #cbd5e1', borderRadius: 10, padding: '9px 16px', fontSize: 13.5, fontWeight: 700, color: '#0f172a', cursor: 'pointer' }}>
                  {verif ? 'Vérification…' : 'Vérifier ma progression'}
                </button>
              </div>
            </div>

            <div style={{ padding: '16px 22px 24px', display: 'flex', flexDirection: 'column', gap: 10 }}>
              {p.etapes.map((e) => {
                const estOuverte = deplie === e.id;
                return (
                  <div key={e.id} style={{ background: '#fff', border: `1px solid ${e.id === p.prochaine ? BLEU : '#e2e8f0'}`, borderRadius: 12, opacity: e.verrouille ? 0.6 : 1 }}>
                    <button onClick={() => setDeplie(estOuverte ? null : e.id)} aria-expanded={estOuverte}
                      style={{ width: '100%', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', display: 'flex', alignItems: 'center', gap: 14, padding: '15px 18px' }}>
                      <span style={{ width: 24, height: 24, borderRadius: '50%', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 800, color: '#fff', background: e.fait ? VERT : 'transparent', border: e.fait ? 'none' : '2px solid #94a3b8' }}>
                        {e.fait ? '✓' : e.verrouille ? <span style={{ fontSize: 11 }}>🔒</span> : ''}
                      </span>
                      <span style={{ flex: 1, minWidth: 0 }}>
                        <span style={{ display: 'block', fontSize: 15.5, fontWeight: 700, color: '#0f172a' }}>{e.titre}</span>
                        <span style={{ display: 'block', fontSize: 12.5, color: '#64748b', marginTop: 2 }}>
                          {e.fait ? 'Terminée' : e.verrouille ? `Terminez d’abord : ${e.bloque_par_titre}` : e.id === p.prochaine ? 'À faire · Prochaine étape' : 'À faire'}
                          {!e.obligatoire ? ' · Facultative' : ''}
                        </span>
                      </span>
                      <span style={{ color: '#64748b', fontSize: 14, transform: estOuverte ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}>▾</span>
                    </button>

                    {estOuverte && (
                      <div style={{ padding: '2px 20px 20px 56px' }}>
                        {e.description && <p style={{ margin: '0 0 12px', fontSize: 14.5, color: '#334155', lineHeight: 1.55 }}>{e.description}</p>}
                        {e.instructions.length > 0 && (
                          <ol style={{ margin: '0 0 14px', paddingLeft: 20, fontSize: 14.5, color: '#1e293b', lineHeight: 1.6 }}>
                            {e.instructions.map((t, i) => <li key={i} style={{ marginBottom: 6 }}>{t}</li>)}
                          </ol>
                        )}
                        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                          {e.page && !e.verrouille && (
                            <button onClick={() => aller(e)} style={{ background: `linear-gradient(135deg, ${BLEU}, ${VIOLET})`, color: '#fff', border: 'none', borderRadius: 10, padding: '11px 20px', fontSize: 14, fontWeight: 700, cursor: 'pointer' }}>
                              {e.bouton || 'Ouvrir cette étape'} →
                            </button>
                          )}
                          {e.manuel && !e.verrouille && (
                            <button onClick={() => basculerManuel(e)} style={{ background: e.fait ? '#fff' : '#f0fdf4', color: e.fait ? '#475569' : '#166534', border: `1px solid ${e.fait ? '#cbd5e1' : '#86efac'}`, borderRadius: 10, padding: '11px 18px', fontSize: 14, fontWeight: 700, cursor: 'pointer' }}>
                              {e.fait ? 'Annuler « fait »' : '✓ Marquer comme fait'}
                            </button>
                          )}
                        </div>
                        {!e.manuel && !e.fait && <p style={{ margin: '12px 0 0', fontSize: 12.5, color: '#64748b' }}>Nous vérifions automatiquement votre configuration. Utilisez « Vérifier ma progression » après vos modifications.</p>}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ── Félicitations ── */}
      {merciOuvert && (
        <div role="dialog" aria-modal="true" aria-label="Configuration terminée" style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.65)', zIndex: 9500, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
          <canvas ref={canvasRef} style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 9600 }} />
          <div style={{ background: '#fff', borderRadius: 22, padding: '34px 32px 28px', maxWidth: 440, width: '100%', textAlign: 'center', boxShadow: '0 25px 70px rgba(0,0,0,0.4)', position: 'relative', zIndex: 9550 }}>
            <img src={p.merci.image_merci} alt="" style={{ width: 170, height: 170, objectFit: 'contain', borderRadius: 18, marginBottom: 14 }} />
            <div style={{ fontSize: 24, fontWeight: 800, color: '#0f172a', marginBottom: 8 }}>{p.merci.titre_merci}</div>
            <div style={{ fontSize: 15, color: '#475569', lineHeight: 1.55, marginBottom: 22 }}>{p.merci.texte_merci}</div>
            <button onClick={fermerMerci} style={{ background: `linear-gradient(135deg, ${BLEU}, ${VIOLET})`, color: '#fff', border: 'none', borderRadius: 12, padding: '13px 30px', fontSize: 15, fontWeight: 800, cursor: 'pointer' }}>Super, merci !</button>
          </div>
        </div>
      )}
    </>
  );
}