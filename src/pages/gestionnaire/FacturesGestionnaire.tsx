// CHEMIN : src/pages/gestionnaire/FacturesGestionnaire.tsx
/**
 * FacturesGestionnaire.tsx
 * Page « 🧾 Factures » (menu PROFIL) du gestionnaire e-Vend Studio.
 * Factures d'abonnement à la plateforme uniquement — aucune commission, aucun envoi par courriel :
 * le gestionnaire les consulte, les ouvre (PDF) ou les imprime ici.
 * Données réelles : GET /api/abonnements-studio/mes-factures ; document : /factures/:id/document
 */
import React, { useState, useEffect, useCallback } from 'react';

const API = '';

interface FactureAbo {
  id: number;
  numero_facture: string;
  statut: string;
  montant_ht: number | string;
  tps: number | string;
  tvq: number | string;
  montant_total: number | string;
  date_emission: string;   // AAAA-MM-JJ
  debut: string | null;    // AAAA-MM-JJ
  fin: string | null;      // AAAA-MM-JJ
  rabais_ht: number | string;
  rabais_description: string | null;
}

const C = {
  bg: 'var(--e-page-bg, #f4f6f8)',
  card: '#ffffff',
  border: '#e1e4e8',
  accent: 'var(--e-accent, #4F46E5)',
  accentL: 'var(--e-accent-light, #eef2ff)',
  blue: '#2d6a9f',
  blueL: '#e8f2fb',
  text: '#1a2332',
  textL: '#6b7280',
  green: '#16a34a',
  greenL: '#f0fdf4',
  red: '#dc2626',
  radius: 'var(--e-radius, 12px)',
};

const FACTURES_PAR_PAGE = 50;

const nombre = (n: any) => parseFloat(String(n)) || 0;
const fmt = (n: any) => new Intl.NumberFormat('fr-CA', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(nombre(n)) + ' $';
const fmtDate = (iso?: string | null) => (iso ? iso.split('-').reverse().join('/') : '—');

function useIsMobile(breakpoint = 768) {
  const [mobile, setMobile] = useState(typeof window !== 'undefined' ? window.innerWidth <= breakpoint : false);
  useEffect(() => {
    const f = () => setMobile(window.innerWidth <= breakpoint);
    window.addEventListener('resize', f);
    return () => window.removeEventListener('resize', f);
  }, [breakpoint]);
  return mobile;
}

function ouvrirFacture(f: FactureAbo, imprimer: boolean) {
  const w = window.open(`${API}/api/abonnements-studio/factures/${f.id}/document${imprimer ? '?imprimer=1' : ''}`, '_blank');
  if (!w) alert('Votre navigateur a bloqué l\'ouverture de la facture. Autorisez les fenêtres pour ce site.');
}

function exportCSV(factures: FactureAbo[]) {
  const header = ['N° Facture', 'Date', 'Période du', 'au', 'Rabais', 'Avant taxes', 'TPS', 'TVQ', 'Total', 'Statut'];
  const rows = factures.map(f => [
    f.numero_facture, fmtDate(f.date_emission), fmtDate(f.debut), fmtDate(f.fin),
    nombre(f.rabais_ht).toFixed(2), nombre(f.montant_ht).toFixed(2), nombre(f.tps).toFixed(2),
    nombre(f.tvq).toFixed(2), nombre(f.montant_total).toFixed(2), f.statut === 'paye' ? 'Payée' : f.statut,
  ]);
  const csv = [header, ...rows].map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
  const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `factures-abonnement-${new Date().toISOString().split('T')[0]}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

function Pagination({ page, totalPages, onPageChange }: { page: number; totalPages: number; onPageChange: (p: number) => void }) {
  if (totalPages <= 1) return null;
  const pages: (number | '...')[] = [];
  if (totalPages <= 7) { for (let i = 1; i <= totalPages; i++) pages.push(i); }
  else {
    pages.push(1);
    if (page > 3) pages.push('...');
    for (let i = Math.max(2, page - 1); i <= Math.min(totalPages - 1, page + 1); i++) pages.push(i);
    if (page < totalPages - 2) pages.push('...');
    pages.push(totalPages);
  }
  const btn = (active: boolean, disabled = false): React.CSSProperties => ({
    padding: '6px 12px', borderRadius: '6px', border: `1px solid ${active ? C.accent : C.border}`,
    background: active ? C.accent : '#fff', color: active ? '#fff' : disabled ? '#aaa' : C.text,
    fontWeight: active ? 700 : 500, fontSize: '13px', cursor: disabled ? 'not-allowed' : 'pointer',
    opacity: disabled ? 0.5 : 1, minWidth: '36px', textAlign: 'center',
  });
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', flexWrap: 'wrap' }}>
      <button style={btn(false, page === 1)} disabled={page === 1} onClick={() => onPageChange(page - 1)}>←</button>
      {pages.map((p, i) => p === '...'
        ? <span key={`d${i}`} style={{ padding: '6px 4px', color: C.textL, fontSize: '13px' }}>…</span>
        : <button key={p} style={btn(p === page)} onClick={() => onPageChange(p as number)}>{p}</button>)}
      <button style={btn(false, page === totalPages)} disabled={page === totalPages} onClick={() => onPageChange(page + 1)}>→</button>
    </div>
  );
}

export default function FacturesGestionnaire({ naviguerVers }: { naviguerVers?: (page: string) => void }) {
  const isMobile = useIsMobile();
  const [factures, setFactures] = useState<FactureAbo[]>([]);
  const [loading, setLoading] = useState(true);
  const [erreur, setErreur] = useState('');
  const [recherche, setRecherche] = useState('');
  const [dateDebut, setDateDebut] = useState('');
  const [dateFin, setDateFin] = useState('');
  const [page, setPage] = useState(1);

  const charger = useCallback(async () => {
    setLoading(true);
    setErreur('');
    try {
      const res = await fetch(`${API}/api/abonnements-studio/mes-factures`, { credentials: 'include', cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setFactures(data.factures || []);
    } catch (e) {
      console.error('Erreur chargement factures:', e);
      setErreur('Impossible de charger vos factures pour le moment. Réessayez dans un instant.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { charger(); }, [charger]);
  useEffect(() => { setPage(1); }, [recherche, dateDebut, dateFin]);

  const filtrees = factures.filter(f => {
    if (recherche && !f.numero_facture.toLowerCase().includes(recherche.trim().toLowerCase())) return false;
    if (dateDebut && f.date_emission < dateDebut) return false;   // AAAA-MM-JJ se compare tel quel
    if (dateFin && f.date_emission > dateFin) return false;
    return true;
  });

  const totalPages = Math.max(1, Math.ceil(filtrees.length / FACTURES_PAR_PAGE));
  const pageCourante = Math.min(page, totalPages);
  const debut = (pageCourante - 1) * FACTURES_PAR_PAGE;
  const dePage = filtrees.slice(debut, debut + FACTURES_PAR_PAGE);
  const totalAffiche = filtrees.reduce((s, f) => s + nombre(f.montant_total), 0);

  const entete = (couleurTexte: string, sousTexte: string) => (
    <>
      <h1 style={{ margin: '0 0 4px', fontSize: '22px', fontWeight: 800, color: couleurTexte }}>🧾 Factures</h1>
      <p style={{ margin: 0, fontSize: '13px', color: sousTexte }}>Vos factures d'abonnement e-Vend Studio, générées automatiquement à chaque paiement.</p>
    </>
  );

  return (
    <div style={{ background: C.bg, minHeight: '100vh', paddingBottom: '80px', fontFamily: 'system-ui, sans-serif' }}>
      <div style={{ padding: isMobile ? '16px' : '24px' }}>

        <div className="e-hero-classique" style={{ marginBottom: '24px' }}>{entete(C.text, C.textL)}</div>
        <div className="e-hero-vibrant" style={{ marginBottom: '24px' }}>
          <div style={{ background: 'linear-gradient(135deg, var(--e-hero-start, #4F46E5) 0%, var(--e-hero-end, #3730a3) 100%)', borderRadius: C.radius, padding: '18px 22px', position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', top: '-30px', right: '-30px', width: '130px', height: '130px', borderRadius: '50%', background: 'rgba(255,255,255,0.1)' }} />
            <div style={{ position: 'relative', zIndex: 2 }}>{entete('#fff', 'rgba(255,255,255,0.8)')}</div>
          </div>
        </div>

        <div style={{ background: C.card, borderRadius: C.radius, border: `1px solid ${C.border}`, overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>

          {/* Filtres */}
          <div style={{ padding: '12px 16px', borderBottom: `2px solid ${C.accent}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', background: '#f9fafb' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '12px', color: C.textL }}>Du</span>
              <input type="date" value={dateDebut} onChange={e => setDateDebut(e.target.value)} style={{ border: `1px solid ${C.border}`, borderRadius: '6px', padding: '5px 8px', fontSize: '12px', outline: 'none' }} />
              <span style={{ fontSize: '12px', color: C.textL }}>au</span>
              <input type="date" value={dateFin} onChange={e => setDateFin(e.target.value)} style={{ border: `1px solid ${C.border}`, borderRadius: '6px', padding: '5px 8px', fontSize: '12px', outline: 'none' }} />
              {(dateDebut || dateFin) && (
                <button onClick={() => { setDateDebut(''); setDateFin(''); }} style={{ background: 'none', border: 'none', color: C.red, fontSize: '12px', cursor: 'pointer' }}>✕ Effacer</button>
              )}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', ...(isMobile ? { width: '100%' } : {}) }}>
              <input type="text" placeholder="🔍 Rechercher un numéro de facture…" value={recherche} onChange={e => setRecherche(e.target.value)}
                style={{ border: `1px solid ${C.border}`, borderRadius: '20px', padding: '6px 14px', fontSize: '12px', outline: 'none', width: isMobile ? '100%' : '240px', maxWidth: '100%', boxSizing: 'border-box', background: 'white' }} />
              {filtrees.length > 0 && (
                <button onClick={() => exportCSV(filtrees)}
                  style={{ background: C.accent, color: 'white', border: 'none', borderRadius: '8px', padding: '7px 14px', fontSize: '12px', fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap' }}>📤 CSV</button>
              )}
            </div>
          </div>

          {!loading && totalPages > 1 && (
            <div style={{ padding: '12px 16px', borderBottom: `1px solid ${C.border}` }}>
              <Pagination page={pageCourante} totalPages={totalPages} onPageChange={setPage} />
            </div>
          )}

          {loading ? (
            <div style={{ padding: '60px', textAlign: 'center', color: C.textL }}>
              <div style={{ fontSize: '32px', marginBottom: '12px' }}>⏳</div>Chargement des factures…
            </div>
          ) : erreur ? (
            <div style={{ padding: '50px 20px', textAlign: 'center', color: C.textL }}>
              <div style={{ fontSize: '36px', marginBottom: '10px' }}>⚠️</div>
              <p style={{ margin: '0 0 14px', fontSize: '14px' }}>{erreur}</p>
              <button onClick={charger} style={{ background: C.accent, color: '#fff', border: 'none', borderRadius: '8px', padding: '8px 18px', fontSize: '13px', fontWeight: 700, cursor: 'pointer' }}>Réessayer</button>
            </div>
          ) : factures.length === 0 ? (
            <div style={{ padding: '60px 20px', textAlign: 'center', color: C.textL }}>
              <div style={{ fontSize: '40px', marginBottom: '12px' }}>📭</div>
              <p style={{ fontSize: '14px', margin: 0 }}>Aucune facture pour le moment.</p>
              <p style={{ fontSize: '12px', margin: '8px 0 0' }}>Votre première facture apparaîtra ici dès votre premier paiement d'abonnement.</p>
              {naviguerVers && (
                <button onClick={() => naviguerVers('mes-services')} style={{ marginTop: '16px', background: C.accentL, color: C.accent, border: `1px solid ${C.accent}`, borderRadius: '8px', padding: '8px 18px', fontSize: '13px', fontWeight: 700, cursor: 'pointer' }}>💼 Voir mes services</button>
              )}
            </div>
          ) : filtrees.length === 0 ? (
            <div style={{ padding: '60px', textAlign: 'center', color: C.textL }}>
              <div style={{ fontSize: '40px', marginBottom: '12px' }}>🔎</div>
              <p style={{ fontSize: '14px', margin: 0 }}>Aucune facture ne correspond à votre recherche.</p>
            </div>
          ) : (
            <div style={{ overflowX: isMobile ? 'auto' : 'visible', WebkitOverflowScrolling: 'touch' as any }}>
              <table style={{ width: '100%', minWidth: isMobile ? '760px' : undefined, borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: C.accent }}>
                    {['N° Facture', 'Date', 'Période facturée', 'Avant taxes', 'Taxes', 'Total', 'Statut', 'Actions'].map((col, i) => (
                      <th key={i} style={{ padding: '11px 14px', textAlign: 'left', fontSize: '11px', fontWeight: 700, color: 'white', borderRight: '1px solid rgba(255,255,255,0.15)', whiteSpace: 'nowrap' }}>{col}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {dePage.map((f, idx) => (
                    <tr key={f.id} style={{ background: idx % 2 === 0 ? 'white' : '#fafafa' }}
                      onMouseEnter={e => (e.currentTarget.style.background = C.accentL)}
                      onMouseLeave={e => (e.currentTarget.style.background = idx % 2 === 0 ? 'white' : '#fafafa')}>
                      <td style={{ padding: '12px 14px', borderBottom: `1px solid ${C.border}` }}>
                        <span style={{ fontWeight: 700, color: C.accent, fontSize: '13px' }}>{f.numero_facture}</span>
                      </td>
                      <td style={{ padding: '12px 14px', borderBottom: `1px solid ${C.border}` }}>
                        <span style={{ background: C.blueL, color: C.blue, border: '1px solid #bfdbfe', padding: '3px 10px', borderRadius: '12px', fontSize: '12px', fontWeight: 600, whiteSpace: 'nowrap' }}>📅 {fmtDate(f.date_emission)}</span>
                      </td>
                      <td style={{ padding: '12px 14px', borderBottom: `1px solid ${C.border}`, fontSize: '12px', color: C.textL, whiteSpace: 'nowrap' }}>
                        {fmtDate(f.debut)} → {fmtDate(f.fin)}
                      </td>
                      <td style={{ padding: '12px 14px', borderBottom: `1px solid ${C.border}`, fontSize: '13px', color: C.text, whiteSpace: 'nowrap' }}>
                        {fmt(f.montant_ht)}
                        {nombre(f.rabais_ht) > 0 && <div style={{ fontSize: '10px', color: C.green, fontWeight: 600 }}>dont rabais − {fmt(f.rabais_ht)}</div>}
                      </td>
                      <td style={{ padding: '12px 14px', borderBottom: `1px solid ${C.border}`, fontSize: '12px', color: C.textL, whiteSpace: 'nowrap' }}>
                        {fmt(nombre(f.tps) + nombre(f.tvq))}
                      </td>
                      <td style={{ padding: '12px 14px', borderBottom: `1px solid ${C.border}`, fontSize: '14px', fontWeight: 800, color: C.text, whiteSpace: 'nowrap' }}>{fmt(f.montant_total)}</td>
                      <td style={{ padding: '12px 14px', borderBottom: `1px solid ${C.border}` }}>
                        <span style={{ background: f.statut === 'paye' ? C.greenL : '#fef3c7', color: f.statut === 'paye' ? C.green : '#d97706', border: `1px solid ${f.statut === 'paye' ? '#bbf7d0' : '#fde68a'}`, padding: '3px 10px', borderRadius: '12px', fontSize: '12px', fontWeight: 600, whiteSpace: 'nowrap' }}>
                          {f.statut === 'paye' ? '✅ Payée' : f.statut}
                        </span>
                      </td>
                      <td style={{ padding: '12px 14px', borderBottom: `1px solid ${C.border}` }}>
                        <div style={{ display: 'flex', gap: '6px' }}>
                          <button onClick={() => ouvrirFacture(f, false)} title="Ouvrir la facture"
                            style={{ background: C.blue, color: '#fff', border: 'none', borderRadius: '6px', padding: '5px 10px', fontSize: '12px', cursor: 'pointer', fontWeight: 600, whiteSpace: 'nowrap' }}>📄 PDF</button>
                          <button onClick={() => ouvrirFacture(f, true)} title="Imprimer"
                            style={{ background: '#f3f4f6', color: C.text, border: `1px solid ${C.border}`, borderRadius: '6px', padding: '5px 9px', fontSize: '12px', cursor: 'pointer' }}>🖨️</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {!loading && totalPages > 1 && (
            <div style={{ padding: '12px 16px', borderTop: `1px solid ${C.border}` }}>
              <Pagination page={pageCourante} totalPages={totalPages} onPageChange={setPage} />
            </div>
          )}

          {!loading && filtrees.length > 0 && (
            <div style={{ padding: '12px 16px', borderTop: `1px solid ${C.border}`, background: '#f9fafb', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '6px' }}>
              <span style={{ fontSize: '12px', color: C.textL }}>
                {debut + 1}–{Math.min(debut + FACTURES_PAR_PAGE, filtrees.length)} sur {filtrees.length} facture{filtrees.length > 1 ? 's' : ''}
                {totalPages > 1 && ` — Page ${pageCourante} / ${totalPages}`}
              </span>
              <span style={{ fontSize: '12px', color: C.textL }}>
                Total {totalPages > 1 ? `des ${filtrees.length} factures` : 'affiché'} : <strong style={{ color: C.text }}>{fmt(totalAffiche)}</strong>
              </span>
            </div>
          )}
        </div>

        <p style={{ margin: '14px 4px 0', fontSize: '12px', color: C.textL, lineHeight: 1.6 }}>
          Les factures s'ouvrent dans un nouvel onglet : utilisez « 🖨️ » ou l'impression de votre navigateur pour les enregistrer en PDF.
        </p>
      </div>
    </div>
  );
}