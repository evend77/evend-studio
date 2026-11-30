// src/pages/gestionnaire/SmtpVitrine.tsx
// e-Vend Studio — Site vitrine : serveur de courriel (SMTP) du gestionnaire, pour les courriels de réservation.
// Même réglage et même API que les boutiques (/api/studio/courriels/:gestionnaireId/smtp), écran séparé et mobile.

import { useEffect, useState } from 'react';

interface Smtp {
  host: string; port: number; utilisateur: string; mot_de_passe_defini: boolean;
  expediteur_email: string; expediteur_nom: string; actif: boolean; derniere_verification: string | null;
}

const champ: React.CSSProperties = { width: '100%', boxSizing: 'border-box', padding: '10px 12px', border: '1.5px solid #e5e7eb', borderRadius: 8, fontSize: 14, color: '#1a1a1a', background: '#fff', fontFamily: 'inherit', marginTop: 4 };
const bouton = (principal: boolean, inactif: boolean): React.CSSProperties => ({ padding: '11px 18px', borderRadius: 8, border: principal ? 'none' : '1.5px solid #e5e7eb', background: principal ? '#c9a96e' : '#fff', color: principal ? '#fff' : '#1a1a1a', fontWeight: 700, fontSize: 13, cursor: inactif ? 'not-allowed' : 'pointer', opacity: inactif ? 0.55 : 1 });
const VIDE = { host: '', port: 587, utilisateur: '', mot_de_passe: '', expediteur_email: '', expediteur_nom: '', actif: true };

function entetes(): Record<string, string> {
  let jeton: string | null = null;
  try { jeton = localStorage.getItem('token'); } catch { /* stockage indisponible */ }
  return { 'Content-Type': 'application/json', ...(jeton ? { Authorization: `Bearer ${jeton}` } : {}) };
}

export default function SmtpVitrine({ gestionnaireId }: { gestionnaireId: number }) {
  const base = `/api/studio/courriels/${gestionnaireId}/smtp`;
  const [smtp, setSmtp] = useState<Smtp | null>(null);
  const [f, setF] = useState(VIDE);
  const [etat, setEtat] = useState<'chargement' | 'pret' | 'erreur'>('chargement');
  const [occupe, setOccupe] = useState(false);
  const [dest, setDest] = useState('');
  const [message, setMessage] = useState<{ texte: string; ok: boolean } | null>(null);

  const appliquer = (s: Smtp | null) => {
    setSmtp(s);
    if (s) setF({ host: s.host, port: s.port, utilisateur: s.utilisateur, mot_de_passe: '', expediteur_email: s.expediteur_email, expediteur_nom: s.expediteur_nom, actif: s.actif });
  };

  useEffect(() => {
    fetch(base, { credentials: 'include', headers: entetes() })
      .then(async r => { if (!r.ok) throw new Error(); appliquer((await r.json()).smtp); setEtat('pret'); })
      .catch(() => setEtat('erreur')); // sans lecture réussie, on n'enregistre pas par-dessus les réglages
  }, [base]);

  const maj = (k: keyof typeof VIDE, v: string | number | boolean) => setF(x => ({ ...x, [k]: v }));

  const appeler = async (url: string, method: string, corps: unknown, succes: string, apres?: (d: any) => void) => {
    setOccupe(true); setMessage(null);
    try {
      const r = await fetch(url, { method, credentials: 'include', headers: entetes(), body: JSON.stringify(corps) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || 'Erreur.');
      apres?.(d);
      setMessage({ texte: succes, ok: true });
    } catch (e) {
      setMessage({ texte: e instanceof Error && e.message ? e.message : 'Erreur.', ok: false });
    }
    setOccupe(false);
  };

  const saisie = (k: 'host' | 'utilisateur' | 'mot_de_passe' | 'expediteur_email' | 'expediteur_nom', label: string, type = 'text', placeholder = '') => (
    <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#555', marginBottom: 12 }}>
      {label}
      <input type={type} value={f[k]} placeholder={placeholder} autoComplete={type === 'password' ? 'new-password' : 'off'} onChange={e => maj(k, e.target.value)} style={champ} />
    </label>
  );

  if (etat === 'chargement') return <p style={{ padding: 24 }}>Chargement…</p>;
  if (etat === 'erreur') return <p role="alert" style={{ padding: 24, color: '#b91c1c' }}>Impossible de lire vos réglages. Rechargez la page.</p>;

  return (
    <div style={{ padding: 16, maxWidth: 560, margin: '0 auto', color: '#1a1a1a' }}>
      <h2 style={{ fontSize: 20, margin: '0 0 6px' }}>📮 Serveur de courriel (SMTP)</h2>
      <p style={{ fontSize: 13, color: '#666', marginTop: 0 }}>
        Les confirmations et annulations de réservation partent de <strong>votre</strong> serveur. Sans réglage actif, <strong>aucun courriel n’est envoyé</strong> ; les réservations restent visibles dans « Vitrine Réservation ».
      </p>
      <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12, padding: 16 }}>
        {saisie('host', 'Serveur (ex. smtp.exemple.com)')}
        <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#555', marginBottom: 12 }}>
          Port
          <select value={f.port} onChange={e => maj('port', Number(e.target.value))} style={champ}>
            {[587, 465, 2525, 25].map(p => <option key={p} value={p}>{p}</option>)}
          </select>
        </label>
        {saisie('utilisateur', 'Utilisateur')}
        {saisie('mot_de_passe', 'Mot de passe', 'password', smtp?.mot_de_passe_defini ? '•••••••• (inchangé)' : '')}
        {saisie('expediteur_email', 'Adresse d’expédition', 'email')}
        {saisie('expediteur_nom', 'Nom d’expéditeur')}
        <label style={{ display: 'flex', gap: 10, alignItems: 'center', fontSize: 14, marginBottom: 16, cursor: 'pointer' }}>
          <input type="checkbox" checked={f.actif} onChange={e => maj('actif', e.target.checked)} style={{ width: 18, height: 18 }} />
          Activer l’envoi des courriels
        </label>
        <button type="button" disabled={occupe} style={bouton(true, occupe)}
          onClick={() => appeler(base, 'PUT', { ...f, port: Number(f.port) }, 'Réglages enregistrés ✅', d => appliquer(d.smtp))}>
          Enregistrer
        </button>
        {smtp && (
          <div style={{ borderTop: '1px solid #e5e7eb', marginTop: 18, paddingTop: 14, display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <input type="email" aria-label="Adresse pour le test" placeholder="Envoyer un test à…" value={dest} onChange={e => setDest(e.target.value)} style={{ ...champ, flex: '1 1 200px', width: 'auto', marginTop: 0 }} />
            <button type="button" disabled={occupe || !dest} style={bouton(false, occupe || !dest)}
              onClick={() => appeler(`${base}/tester`, 'POST', { destinataire: dest }, 'Courriel de test envoyé 📨')}>
              Tester
            </button>
          </div>
        )}
        {message && <p role="status" style={{ fontSize: 13, marginBottom: 0, color: message.ok ? '#047857' : '#b91c1c' }}>{message.texte}</p>}
      </div>
      <p style={{ fontSize: 12, color: '#888' }}>🔒 Votre mot de passe est chiffré et n’est jamais affiché.</p>
    </div>
  );
}