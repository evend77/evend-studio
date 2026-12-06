// CHEMIN : src/pages/admin/SectionRabaisEvend.tsx
/**
 * SectionRabaisEvend.tsx
 * Section « Rabais e-Vend » de Configuration générale → Généralité.
 * Réglages (modifiables ici, jamais écrits en dur) : programme actif, pourcentage du rabais, nombre minimum d'annonces, délai de grâce.
 * Elle a son PROPRE bouton « Enregistrer » (route /api/admin/rabais-evend) : elle ne dépend pas du bouton de sauvegarde de la page.
 * Affiche aussi les compteurs et la liste des gestionnaires liés à un compte e-Vend.
 */
import React, { useState, useEffect, useCallback } from 'react';

const T = { accent: '#2d6a9f', border: '#e1e4e8', text: '#1a2332', textLight: '#6b7280', success: '#16a34a', warning: '#d97706', danger: '#dc2626' };
const inputStyle: React.CSSProperties = { border: `1px solid ${T.border}`, borderRadius: '8px', padding: '8px 12px', fontSize: '13px', outline: 'none', backgroundColor: 'white', boxSizing: 'border-box', width: '120px' };

interface Reglages { actif: boolean; pourcentage: number; min_annonces: number; jours_grace: number; }
interface LigneLien { gestionnaire_id: number; nom: string | null; email: string; statut: string; motif: string | null; nb_annonces: number; derniere_verification: string | null; grace_fin: string | null; }

const MOTIFS: Record<string, string> = { COMPTE_INTROUVABLE: 'Compte introuvable', COMPTE_INACTIF: 'Compte inactif', ANNONCES_INSUFFISANTES: "Pas assez d'annonces" };
const STATUTS: Record<string, { label: string; bg: string; txt: string }> = {
  actif:     { label: 'Actif',      bg: '#dcfce7', txt: '#15803d' },
  en_danger: { label: 'En danger',  bg: '#ffedd5', txt: '#c2410c' },
  refuse:    { label: 'Refusé',     bg: '#fef3c7', txt: '#92400e' },
  retire:    { label: 'Retiré',     bg: '#fee2e2', txt: '#b91c1c' },
};
const dateFr = (d?: string | null) => {
  if (!d) return '—';
  const x = new Date(d);
  return isNaN(x.getTime()) ? '—' : x.toLocaleDateString('fr-CA', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'America/Toronto' });
};

export default function SectionRabaisEvend() {
  const [reglages, setReglages] = useState<Reglages | null>(null);
  const [stats, setStats] = useState<Record<string, number>>({});
  const [liens, setLiens] = useState<LigneLien[]>([]);
  const [serveurOk, setServeurOk] = useState(true);
  const [modifie, setModifie] = useState(false);
  const [occupe, setOccupe] = useState(false);
  const [msg, setMsg] = useState<{ texte: string; ok: boolean } | null>(null);

  const entetes = (): Record<string, string> => {
    const h: Record<string, string> = { 'Content-Type': 'application/json' };
    const token = localStorage.getItem('token');
    if (token) h.Authorization = `Bearer ${token}`;
    return h;
  };

  const charger = useCallback(async () => {
    try {
      const r = await fetch('/api/admin/rabais-evend', { headers: entetes() });
      const d = await r.json().catch(() => ({}));
      if (!r.ok || !d.success) { setMsg({ texte: d.message || 'Impossible de charger les réglages du rabais e-Vend.', ok: false }); return; }
      setReglages(d.config); setStats(d.stats || {}); setLiens(d.liens || []); setServeurOk(d.serveur_configure !== false); setModifie(false);
    } catch (e) { setMsg({ texte: 'Connexion impossible.', ok: false }); }
  }, []);

  useEffect(() => { charger(); }, [charger]);

  const maj = (champ: keyof Reglages, valeur: any) => { setReglages(prev => (prev ? { ...prev, [champ]: valeur } : prev)); setModifie(true); setMsg(null); };

  const enregistrer = async () => {
    if (!reglages || occupe) return;
    setOccupe(true); setMsg(null);
    try {
      const r = await fetch('/api/admin/rabais-evend', { method: 'PUT', headers: entetes(), body: JSON.stringify(reglages) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok || !d.success) { setMsg({ texte: d.message || 'Erreur lors de la sauvegarde.', ok: false }); }
      else { setReglages(d.config); setModifie(false); setMsg({ texte: '✅ Réglages du rabais e-Vend enregistrés. Les prix des gestionnaires liés suivent automatiquement.', ok: true }); }
    } catch (e) { setMsg({ texte: 'Connexion impossible.', ok: false }); }
    setOccupe(false);
  };

  const ligne = (label: string, description: string, enfant: React.ReactNode, derniere?: boolean) => (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '20px', paddingBottom: derniere ? 0 : '16px', marginBottom: derniere ? 0 : '16px', borderBottom: derniere ? 'none' : `1px solid ${T.border}` }}>
      <div style={{ flex: 1 }}>
        <p style={{ fontSize: '13px', fontWeight: 700, color: T.text, margin: '0 0 2px 0' }}>{label}</p>
        <p style={{ fontSize: '11px', color: T.textLight, margin: 0, lineHeight: 1.5 }}>{description}</p>
      </div>
      <div style={{ flexShrink: 0 }}>{enfant}</div>
    </div>
  );

  return (
    <div style={{ backgroundColor: '#fff', borderRadius: '14px', border: `1px solid ${T.border}`, overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.05)', marginBottom: '20px' }}>
      <div style={{ padding: '14px 20px', borderBottom: `2px solid ${T.accent}`, backgroundColor: '#f8fafc', display: 'flex', alignItems: 'center', gap: '10px' }}>
        <span style={{ fontSize: '18px' }}>🔗</span>
        <h3 style={{ fontSize: '13px', fontWeight: 800, color: T.accent, margin: 0, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Rabais e-Vend</h3>
      </div>
      <div style={{ padding: '20px' }}>
        {!serveurOk && (
          <div style={{ background: '#fffbeb', border: '1px solid #fcd34d', color: '#92400e', borderRadius: 8, padding: '10px 14px', fontSize: 12, marginBottom: 16 }}>
            ⚠️ La liaison avec e-Vend n'est pas configurée sur le serveur (variables EVEND_API_URL et EVEND_STUDIO_SECRET). Les gestionnaires ne pourront pas lier leur compte tant que ce n'est pas fait.
          </div>
        )}
        {!reglages ? (
          <p style={{ fontSize: 12, color: T.textLight, margin: 0 }}>{msg ? msg.texte : 'Chargement…'}</p>
        ) : (
          <>
            <p style={{ fontSize: '11px', color: T.textLight, margin: '0 0 16px', lineHeight: 1.6 }}>
              Un gestionnaire qui lie son compte e-Vend (actif, avec assez d'annonces) obtient ce rabais sur son abonnement. Il se cumule avec les rabais accordés manuellement.
              Ces réglages s'enregistrent avec le bouton de cette section.
            </p>

            {ligne('Programme actif', "Désactivé : personne ne peut lier de compte et les vérifications mensuelles sont suspendues (les rabais déjà accordés restent).",
              <div onClick={() => maj('actif', !reglages.actif)} role="switch" aria-checked={reglages.actif}
                style={{ width: '48px', height: '26px', borderRadius: '13px', backgroundColor: reglages.actif ? T.success : '#d1d5db', cursor: 'pointer', position: 'relative' }}>
                <div style={{ position: 'absolute', top: '3px', left: reglages.actif ? '25px' : '3px', width: '20px', height: '20px', borderRadius: '50%', backgroundColor: 'white', transition: 'left 0.2s' }} />
              </div>)}

            {ligne('Pourcentage du rabais (%)', "Rabais appliqué sur l'abonnement mensuel. Entre 0 et 100. Un changement s'applique aux gestionnaires déjà liés.",
              <input type="number" min={0} max={100} step="0.01" value={reglages.pourcentage}
                onChange={e => maj('pourcentage', e.target.value === '' ? '' : parseFloat(e.target.value))} style={inputStyle} />)}

            {ligne("Nombre minimum d'annonces", "Annonces actives que le compte e-Vend doit avoir pour donner droit au rabais.",
              <input type="number" min={1} max={1000} step={1} value={reglages.min_annonces}
                onChange={e => maj('min_annonces', e.target.value === '' ? '' : parseInt(e.target.value, 10))} style={inputStyle} />)}

            {ligne('Délai de grâce (jours)', "Jours accordés pour corriger la situation avant le retrait du rabais (0 = retrait immédiat). Le gestionnaire est averti par courriel.",
              <input type="number" min={0} max={90} step={1} value={reglages.jours_grace}
                onChange={e => maj('jours_grace', e.target.value === '' ? '' : parseInt(e.target.value, 10))} style={inputStyle} />, true)}

            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 18, flexWrap: 'wrap' }}>
              <button onClick={enregistrer} disabled={!modifie || occupe}
                style={{ background: !modifie || occupe ? '#9ca3af' : T.success, color: '#fff', border: 'none', borderRadius: 8, padding: '9px 18px', fontSize: 13, fontWeight: 800, cursor: !modifie || occupe ? 'not-allowed' : 'pointer' }}>
                {occupe ? '⏳ Enregistrement…' : '💾 Enregistrer le rabais e-Vend'}
              </button>
              {modifie && <span style={{ fontSize: 11, color: T.warning, fontWeight: 700 }}>Modifications non enregistrées</span>}
              {msg && <span style={{ fontSize: 12, fontWeight: 700, color: msg.ok ? T.success : T.danger }}>{msg.texte}</span>}
            </div>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', margin: '22px 0 12px' }}>
              {(['actif', 'en_danger', 'refuse', 'retire'] as const).map(s => (
                <span key={s} style={{ background: STATUTS[s].bg, color: STATUTS[s].txt, borderRadius: 20, padding: '4px 12px', fontSize: 12, fontWeight: 800 }}>
                  {STATUTS[s].label} : {stats[s] || 0}
                </span>
              ))}
            </div>

            {liens.length === 0 ? (
              <p style={{ fontSize: 12, color: T.textLight, margin: 0 }}>Aucun gestionnaire n'a encore lié de compte e-Vend.</p>
            ) : (
              <div style={{ overflowX: 'auto', border: `1px solid ${T.border}`, borderRadius: 10 }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                  <thead>
                    <tr style={{ background: '#f8fafc', textAlign: 'left', color: T.textLight }}>
                      {['Gestionnaire', 'Statut', 'Raison', 'Annonces', 'Dernière vérif.', 'Fin du délai'].map(h => <th key={h} style={{ padding: '8px 10px', fontWeight: 700, whiteSpace: 'nowrap' }}>{h}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {liens.map(l => {
                      const s = STATUTS[l.statut] || { label: l.statut, bg: '#f3f4f6', txt: T.text };
                      return (
                        <tr key={l.gestionnaire_id} style={{ borderTop: `1px solid ${T.border}` }}>
                          <td style={{ padding: '8px 10px' }}><div style={{ fontWeight: 700, color: T.text }}>{l.nom || '—'}</div><div style={{ color: T.textLight }}>{l.email}</div></td>
                          <td style={{ padding: '8px 10px' }}><span style={{ background: s.bg, color: s.txt, borderRadius: 12, padding: '2px 9px', fontWeight: 800 }}>{s.label}</span></td>
                          <td style={{ padding: '8px 10px', color: T.text }}>{l.motif ? (MOTIFS[l.motif] || l.motif) : '—'}</td>
                          <td style={{ padding: '8px 10px', color: T.text }}>{l.nb_annonces}</td>
                          <td style={{ padding: '8px 10px', color: T.text, whiteSpace: 'nowrap' }}>{dateFr(l.derniere_verification)}</td>
                          <td style={{ padding: '8px 10px', color: T.text, whiteSpace: 'nowrap' }}>{dateFr(l.grace_fin)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}