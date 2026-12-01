// CHEMIN : src/templates/BilletSpectacle.tsx
// e-Vend Studio — Billet de spectacle : affichage, impression / PDF, lien privé.
// Utilisé par le template (visiteur) et par le tableau de bord (gestionnaire).

import { useState } from 'react';
import { createPortal } from 'react-dom';
import { argent, dateLongue, heureCourte } from './spectacleCommun';
import type { Billet } from './spectacleCommun';

interface Props {
  billet: Billet;
  nomSalle: string;          // nom de l'organisation
  adresse?: string;
  logoUrl?: string;
  lien: string;              // adresse privée du billet ('' = pas affichée)
  message?: string;          // message au-dessus du billet (confirmation)
  onFermer: () => void;
  children?: React.ReactNode; // actions supplémentaires (annuler, oublier…)
}

const bouton: React.CSSProperties = { padding: '11px 16px', borderRadius: 8, border: '1.5px solid #d1d5db', background: '#fff', color: '#1a1a1a', fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', flex: '1 1 150px' };

export default function BilletSpectacle({ billet, nomSalle, adresse, logoUrl, lien, message, onFermer, children }: Props) {
  const [copie, setCopie] = useState<'' | 'ok' | 'echec'>('');
  const annule = billet.statut === 'annulee';
  const attente = !annule && !!billet.attente;

  const copier = async () => {
    try { await navigator.clipboard.writeText(lien); setCopie('ok'); }
    catch { setCopie('echec'); }
  };

  const ligne = (nom: string, valeur: React.ReactNode) => (
    <div style={{ display: 'flex', gap: 12, justifyContent: 'space-between', padding: '7px 0', borderBottom: '1px solid #f0f0f0', fontSize: 14 }}>
      <span style={{ color: '#6b7280', flexShrink: 0 }}>{nom}</span>
      <span style={{ fontWeight: 700, textAlign: 'right', overflowWrap: 'anywhere', minWidth: 0 }}>{valeur}</span>
    </div>
  );

  return createPortal(
    <div className="spk-portail" style={{ position: 'fixed', inset: 0, zIndex: 100000, background: 'rgba(0,0,0,.75)', overflowY: 'auto', padding: 12, fontFamily: 'Inter, Arial, sans-serif', boxSizing: 'border-box' }}>
      <style>{`
        @media print {
          body > *:not(.spk-portail) { display: none !important; }
          .spk-portail { position: static !important; background: #fff !important; padding: 0 !important; overflow: visible !important; }
          .spk-pas-imprime { display: none !important; }
          .spk-billet { box-shadow: none !important; border: 2px solid #111 !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        }
      `}</style>
      <div role="dialog" aria-modal="true" aria-label="Mon billet" style={{ maxWidth: 440, margin: '12px auto' }}>
        <div className="spk-billet" style={{ background: '#fff', color: '#1a1a1a', borderRadius: 14, padding: 22, boxShadow: '0 20px 60px rgba(0,0,0,.4)', position: 'relative' }}>
          <button type="button" className="spk-pas-imprime" onClick={onFermer} aria-label="Fermer" style={{ position: 'absolute', top: 8, right: 8, border: 'none', background: 'transparent', fontSize: 20, cursor: 'pointer', color: '#6b7280', padding: 8 }}>✕</button>
          {message && <p className="spk-pas-imprime" style={{ background: '#ecfdf5', color: '#065f46', borderRadius: 8, padding: '10px 12px', fontSize: 13, lineHeight: 1.5, margin: '26px 0 14px' }}>{message}</p>}
          <div style={{ textAlign: 'center', borderBottom: '2px dashed #d1d5db', paddingBottom: 14, marginBottom: 8, marginTop: message ? 0 : 18 }}>
            {logoUrl ? <img src={logoUrl} alt={nomSalle} style={{ maxHeight: 46, maxWidth: '80%', objectFit: 'contain' }} /> : <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: '0.12em', textTransform: 'uppercase' }}>{nomSalle}</div>}
            <div style={{ fontSize: 22, fontWeight: 800, marginTop: 8, lineHeight: 1.2, overflowWrap: 'anywhere' }}>{billet.titre}</div>
          </div>
          {annule && <p style={{ textAlign: 'center', color: '#dc2626', fontWeight: 800, fontSize: 18, margin: '8px 0' }}>RÉSERVATION ANNULÉE</p>}
          {annule && billet.paye && <p style={{ textAlign: 'center', color: '#dc2626', fontSize: 13, margin: '0 0 8px' }}>Un paiement a été reçu : contactez-nous pour le remboursement.</p>}
          {attente && <p style={{ textAlign: 'center', color: '#b45309', fontWeight: 800, fontSize: 16, margin: '8px 0' }}>PAIEMENT NON COMPLÉTÉ — ce n’est pas encore un billet</p>}
          {ligne('Date', dateLongue(billet.date).replace(/^./, c => c.toUpperCase()))}
          {billet.heure && ligne('Heure', heureCourte(billet.heure))}
          {billet.salle && ligne('Salle', billet.salle)}
          {ligne('Nom', billet.nom)}
          {!annule && ligne(billet.sieges.length > 1 ? 'Sièges' : 'Siège', billet.sieges.map(s => `${s.rangee}${s.numero}${s.zone ? ` (${s.zone})` : ''}`).join(', '))}
          {billet.total !== null && ligne('Total', argent(billet.total))}
          {billet.montant_en_ligne != null && (billet.paye || attente) && billet.montant_en_ligne !== billet.total && ligne(billet.paye ? 'Montant payé (taxes incluses)' : 'À payer (taxes incluses)', argent(billet.montant_en_ligne))}
          {!annule && billet.total !== 0 && ligne('Paiement', billet.rembourse ? 'Remboursé' : billet.paye ? '✅ Payé' : attente ? '⏳ En attente' : 'À payer sur place')}
          <div style={{ textAlign: 'center', marginTop: 14 }}>
            <div style={{ fontSize: 11, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.12em' }}>Numéro de réservation</div>
            <div style={{ fontSize: 26, fontWeight: 800, fontFamily: 'monospace' }}>{billet.numero}</div>
            {adresse && <div style={{ fontSize: 12, color: '#6b7280', marginTop: 6 }}>{adresse}</div>}
          </div>
        </div>

        <div className="spk-pas-imprime" style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
          {!attente && <button type="button" style={bouton} onClick={() => window.print()}>🖨️ Imprimer / PDF</button>}
          {lien && <button type="button" style={bouton} onClick={copier}>{copie === 'ok' ? '✓ Lien copié' : '🔗 Copier le lien'}</button>}
          {children}
          <button type="button" style={bouton} onClick={onFermer}>Fermer</button>
        </div>
        {copie === 'echec' && <p className="spk-pas-imprime" style={{ color: '#fff', fontSize: 12, wordBreak: 'break-all', userSelect: 'all' }}>{lien}</p>}
      </div>
    </div>,
    document.body,
  );
}