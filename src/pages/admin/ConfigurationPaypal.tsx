// CHEMIN : src/pages/admin/ConfigurationPaypal.tsx
import React, { useState, useEffect } from 'react';

// e-Vend Studio — Configuration PayPal de la PLATEFORME (pour encaisser les abonnements des gestionnaires).
// Parle au serveur de Studio (/api/admin/paypal-plateforme). Le Secret n'est jamais renvoyé par le serveur.

const THEME = {
  accent: '#2d6a9f', border: '#e1e4e8', card: '#ffffff', text: '#1a2332', textLight: '#6b7280',
  danger: '#dc2626', success: '#16a34a', warning: '#d97706',
};

interface ConfigPaypal {
  sandbox: boolean;
  client_id: string;
  secret_defini: boolean;
  configure: boolean;
  derniere_verif: string | null;
  derniere_verif_ok: boolean | null;
  derniere_verif_mode: string | null;
  derniere_verif_message: string | null;
  plan_pret: boolean;
  webhook_defini: boolean;
  webhook_url: string | null;
}

function Toggle({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) {
  return (
    <div onClick={() => onChange(!value)} style={{ width: '48px', height: '26px', borderRadius: '13px', cursor: 'pointer', background: value ? '#0d9488' : '#d1d5db', position: 'relative', transition: 'background 0.2s', flexShrink: 0 }}>
      <div style={{ position: 'absolute', top: '3px', left: value ? '25px' : '3px', width: '20px', height: '20px', borderRadius: '50%', background: '#fff', boxShadow: '0 1px 4px rgba(0,0,0,0.2)', transition: 'left 0.2s' }} />
    </div>
  );
}

function Boite({ type, children }: { type: 'warning' | 'info' | 'success' | 'danger'; children: React.ReactNode }) {
  const c = {
    warning: { bg: '#fffbeb', border: '#fde68a', text: '#92400e' },
    info: { bg: '#eff6ff', border: '#bfdbfe', text: '#1e40af' },
    success: { bg: '#f0fdf4', border: '#bbf7d0', text: '#166534' },
    danger: { bg: '#fef2f2', border: '#fecaca', text: '#991b1b' },
  }[type];
  return (
    <div style={{ background: c.bg, border: `1px solid ${c.border}`, borderRadius: '8px', padding: '14px 18px', marginBottom: '20px' }}>
      <div style={{ fontSize: '13px', color: c.text, lineHeight: 1.7 }}>{children}</div>
    </div>
  );
}

const etiquette: React.CSSProperties = { display: 'block', fontSize: '13px', fontWeight: 700, color: THEME.text, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '10px' };
const champ: React.CSSProperties = { width: '100%', padding: '10px 14px', border: `2px solid ${THEME.border}`, borderRadius: '8px', fontSize: '13px', color: THEME.text, background: '#fff', outline: 'none', boxSizing: 'border-box', fontFamily: 'monospace' };

export default function ConfigurationPaypal({ naviguerVers }: { naviguerVers?: (p: string) => void }) {
  const [config, setConfig] = useState<ConfigPaypal | null>(null);
  const [sandbox, setSandbox] = useState(true);
  const [clientId, setClientId] = useState('');
  const [secret, setSecret] = useState('');
  const [voirSecret, setVoirSecret] = useState(false);
  const [chargement, setChargement] = useState(true);
  const [enCours, setEnCours] = useState<'' | 'save' | 'test' | 'webhook'>('');
  const [message, setMessage] = useState<{ type: 'success' | 'danger' | 'info'; texte: string } | null>(null);

  const entetes = () => ({ 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token')}` });

  const appliquer = (c: ConfigPaypal) => { setConfig(c); setSandbox(c.sandbox); setClientId(c.client_id); setSecret(''); };

  useEffect(() => {
    (async () => {
      try {
        const r = await fetch('/api/admin/paypal-plateforme', { headers: entetes() });
        const d = await r.json();
        if (r.ok && d.config) appliquer(d.config); else setMessage({ type: 'danger', texte: 'Impossible de charger la configuration PayPal.' });
      } catch (e) { setMessage({ type: 'danger', texte: 'Impossible de joindre le serveur.' }); }
      finally { setChargement(false); }
    })();
  }, []);

  const modifie = !!config && (sandbox !== config.sandbox || clientId.trim() !== config.client_id || secret.trim() !== '');

  const enregistrer = async () => {
    setEnCours('save'); setMessage(null);
    try {
      const r = await fetch('/api/admin/paypal-plateforme', { method: 'PUT', headers: entetes(), body: JSON.stringify({ sandbox, client_id: clientId, secret }) });
      const d = await r.json();
      if (r.ok && d.config) { appliquer(d.config); setMessage({ type: 'success', texte: 'Identifiants enregistrés. Clique sur « Tester la connexion » pour les vérifier.' }); }
      else setMessage({ type: 'danger', texte: d.message || 'Erreur lors de l\'enregistrement.' });
    } catch (e) { setMessage({ type: 'danger', texte: 'Impossible de joindre le serveur.' }); }
    finally { setEnCours(''); }
  };

  const tester = async () => {
    setEnCours('test'); setMessage(null);
    try {
      const r = await fetch('/api/admin/paypal-plateforme/tester', { method: 'POST', headers: entetes() });
      const d = await r.json();
      if (d.config) setConfig(d.config);
      if (r.ok && d.resultat) setMessage({ type: d.resultat.ok ? 'success' : 'danger', texte: d.resultat.message });
      else setMessage({ type: 'danger', texte: 'Le test a échoué.' });
    } catch (e) { setMessage({ type: 'danger', texte: 'Impossible de joindre le serveur.' }); }
    finally { setEnCours(''); }
  };

  const enregistrerWebhook = async () => {
    setEnCours('webhook'); setMessage(null);
    try {
      const r = await fetch('/api/admin/paypal-plateforme/webhook', { method: 'POST', headers: entetes() });
      const d = await r.json();
      if (r.ok && d.config) { setConfig(d.config); setMessage({ type: 'success', texte: 'Webhook enregistré chez PayPal. Les paiements d\'abonnement seront reçus automatiquement.' }); }
      else setMessage({ type: 'danger', texte: d.message || 'Impossible d\'enregistrer le webhook.' });
    } catch (e) { setMessage({ type: 'danger', texte: 'Impossible de joindre le serveur.' }); }
    finally { setEnCours(''); }
  };

  if (chargement) return <div style={{ padding: '60px', textAlign: 'center', color: THEME.textLight }}>⏳ Chargement…</div>;

  // État de la connexion
  let etat: { type: 'info' | 'warning' | 'success' | 'danger'; titre: string; detail: string };
  if (!config || !config.configure) etat = { type: 'info', titre: 'Non configuré', detail: 'Entre le Client ID et le Secret de ton application PayPal.' };
  else if (config.derniere_verif_ok === true) etat = { type: 'success', titre: `✅ Connecté (${config.derniere_verif_mode === 'production' ? 'production' : 'sandbox'})`, detail: `Dernier test réussi le ${config.derniere_verif ? new Date(config.derniere_verif).toLocaleString('fr-CA') : ''}.` };
  else if (config.derniere_verif_ok === false) etat = { type: 'danger', titre: '❌ Le dernier test a échoué', detail: config.derniere_verif_message || '' };
  else etat = { type: 'warning', titre: '⏳ Identifiants enregistrés, pas encore vérifiés', detail: 'Clique sur « Tester la connexion ».' };

  return (
    <div style={{ padding: '28px 32px', maxWidth: '900px' }}>
      <h1 style={{ fontSize: '22px', fontWeight: 800, margin: '0 0 4px', color: THEME.text, textTransform: 'uppercase', letterSpacing: '0.5px' }}>🅿️ Configuration PayPal</h1>
      <p style={{ fontSize: '13px', color: THEME.textLight, margin: '0 0 24px' }}>
        Compte PayPal de la <strong>plateforme e-Vend Studio</strong> : c'est lui qui encaissera les abonnements des gestionnaires qui choisissent de payer par PayPal.
      </p>

      <Boite type={etat.type}><strong>{etat.titre}</strong>{etat.detail ? <div>{etat.detail}</div> : null}</Boite>
      {message && <Boite type={message.type}>{message.texte}</Boite>}

      <div style={{ backgroundColor: THEME.card, borderRadius: '12px', border: `1px solid ${THEME.border}`, padding: '24px 28px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', marginBottom: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '18px', borderBottom: `1px solid ${THEME.border}`, marginBottom: '24px' }}>
          <div style={{ paddingRight: '40px' }}>
            <p style={{ fontSize: '14px', fontWeight: 600, color: THEME.text, margin: '0 0 2px' }}>Mode test (Sandbox)</p>
            <p style={{ fontSize: '12px', color: THEME.textLight, margin: 0, lineHeight: 1.5 }}>Activé : aucun vrai paiement. Désactivé : production, de l'argent réel. Les deux modes ont des identifiants différents.</p>
          </div>
          <Toggle value={sandbox} onChange={setSandbox} />
        </div>

        {sandbox
          ? <Boite type="warning">⚠️ Mode Sandbox : utilise les identifiants de la section « Sandbox » de PayPal Developer.</Boite>
          : <Boite type="success">Mode production : utilise les identifiants de la section « Live ». Les vrais paiements seront traités.</Boite>}

        <div style={{ marginBottom: '24px' }}>
          <label style={etiquette}>Client ID <span style={{ color: THEME.danger }}>*</span></label>
          <input type="text" value={clientId} onChange={(e) => setClientId(e.target.value)} autoComplete="off" spellCheck={false} style={champ} />
        </div>

        <div style={{ marginBottom: '28px' }}>
          <label style={etiquette}>Secret <span style={{ color: THEME.danger }}>*</span></label>
          <div style={{ position: 'relative' }}>
            <input type={voirSecret ? 'text' : 'password'} value={secret} onChange={(e) => setSecret(e.target.value)} autoComplete="new-password" spellCheck={false}
              placeholder={config && config.secret_defini ? '•••••••• Secret enregistré — laisse vide pour le conserver' : 'Colle le Secret ici'}
              style={{ ...champ, paddingRight: '44px' }} />
            <button type="button" onClick={() => setVoirSecret(!voirSecret)} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', fontSize: '16px', padding: 0 }}>{voirSecret ? '🙈' : '👁️'}</button>
          </div>
          <p style={{ fontSize: '12px', color: THEME.textLight, margin: '6px 0 0' }}>Le Secret est chiffré à l'enregistrement et n'est plus jamais affiché.</p>
        </div>

        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <button onClick={enregistrer} disabled={enCours !== '' || !modifie}
            style={{ backgroundColor: THEME.accent, color: '#fff', border: 'none', borderRadius: '8px', padding: '11px 28px', fontSize: '14px', fontWeight: 700, cursor: enCours !== '' || !modifie ? 'not-allowed' : 'pointer', opacity: enCours !== '' || !modifie ? 0.5 : 1 }}>
            {enCours === 'save' ? '💾 Enregistrement…' : '💾 Enregistrer'}
          </button>
          <button onClick={tester} disabled={enCours !== '' || modifie || !config || !config.configure}
            title={modifie ? 'Enregistre d\'abord tes modifications' : ''}
            style={{ backgroundColor: '#0d9488', color: '#fff', border: 'none', borderRadius: '8px', padding: '11px 28px', fontSize: '14px', fontWeight: 700, cursor: enCours !== '' || modifie || !config || !config.configure ? 'not-allowed' : 'pointer', opacity: enCours !== '' || modifie || !config || !config.configure ? 0.5 : 1 }}>
            {enCours === 'test' ? '⏳ Test en cours…' : '🔌 Tester la connexion'}
          </button>
        </div>
        {modifie && <p style={{ fontSize: '12px', color: THEME.warning, margin: '10px 0 0' }}>Modifications non enregistrées : enregistre avant de tester.</p>}
      </div>

      <Boite type="info">
        <strong>Où trouver ces identifiants :</strong><br />
        1. Va sur <a href="https://developer.paypal.com/dashboard/applications" target="_blank" rel="noopener noreferrer" style={{ color: THEME.accent }}>developer.paypal.com → Apps &amp; Credentials</a> avec le compte PayPal Business de la plateforme.<br />
        2. Choisis « Sandbox » ou « Live » selon le mode, puis crée (ou ouvre) une application.<br />
        3. Dans l'application, la fonction <strong>Subscriptions</strong> doit être cochée.<br />
        4. Copie le <strong>Client ID</strong> et le <strong>Secret</strong> ici.
      </Boite>

      <div style={{ backgroundColor: THEME.card, borderRadius: '12px', border: `1px solid ${THEME.border}`, padding: '24px 28px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', marginBottom: '24px' }}>
        <p style={{ fontSize: '14px', fontWeight: 700, color: THEME.text, margin: '0 0 4px' }}>📡 Réception des paiements (webhook)</p>
        <p style={{ fontSize: '12px', color: THEME.textLight, margin: '0 0 16px', lineHeight: 1.6 }}>
          PayPal prévient Studio à chaque paiement, refus, annulation ou suspension d'abonnement. Sans cette étape, l'abonnement s'active au retour du gestionnaire, mais les renouvellements mensuels ne sont pas enregistrés.
        </p>
        {config && config.webhook_defini && config.plan_pret
          ? <Boite type="success">✅ Webhook enregistré et plan d'abonnement prêt.{config.webhook_url ? <div style={{ fontFamily: 'monospace', fontSize: '12px', marginTop: '4px', overflowWrap: 'anywhere' }}>{config.webhook_url}</div> : null}</Boite>
          : <Boite type="warning">⚠️ Pas encore enregistré : les gestionnaires ne doivent pas payer par PayPal avant cette étape.</Boite>}
        <button onClick={enregistrerWebhook} disabled={enCours !== '' || !config || !config.configure || config.derniere_verif_ok !== true}
          title={config && config.derniere_verif_ok === true ? '' : 'Teste d\'abord la connexion (elle doit réussir)'}
          style={{ backgroundColor: '#0070ba', color: '#fff', border: 'none', borderRadius: '8px', padding: '11px 28px', fontSize: '14px', fontWeight: 700,
            cursor: enCours !== '' || !config || config.derniere_verif_ok !== true ? 'not-allowed' : 'pointer', opacity: enCours !== '' || !config || config.derniere_verif_ok !== true ? 0.5 : 1 }}>
          {enCours === 'webhook' ? '⏳ Enregistrement…' : (config && config.webhook_defini ? '🔄 Réenregistrer le webhook' : '📡 Enregistrer le webhook chez PayPal')}
        </button>
        <p style={{ fontSize: '12px', color: THEME.textLight, margin: '12px 0 0' }}>Le webhook et le plan sont propres au mode (sandbox ou production) : à refaire si tu changes de mode ou d'identifiants.</p>
      </div>

      <Boite type="info">
        <strong>Une fois le test réussi et le webhook enregistré</strong>, les gestionnaires voient le choix « Payer par PayPal » dans leur bandeau d'abonnement (essai, période de grâce, réactivation).
      </Boite>
    </div>
  );
}