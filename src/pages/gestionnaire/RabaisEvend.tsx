// CHEMIN : src/pages/gestionnaire/RabaisEvend.tsx
/**
 * RabaisEvend.tsx
 * Page « 🔗 Rabais e-Vend » (menu PROFIL) du gestionnaire e-Vend Studio.
 * Le gestionnaire lie son compte e-Vend en prouvant qu'il le possède (code reçu par courriel — jamais de mot de passe).
 * Studio vérifie auprès d'e-Vend que le compte est actif et a le minimum d'annonces ; sinon le rabais n'est pas accordé et la RAISON est affichée.
 * Le pourcentage, le minimum d'annonces et le délai de grâce viennent de l'admin (Configuration générale) : rien n'est écrit en dur ici.
 * Données : GET /api/liens-evend/mon-lien · POST /demander-code · POST /verifier-code · POST /reverifier · DELETE /
 */
import React, { useState, useEffect, useCallback } from 'react';

const API = '/api/liens-evend';

interface Config { actif: boolean; pourcentage: number; min_annonces: number; jours_grace: number; }
interface Lien {
  statut: 'actif' | 'en_danger' | 'retire' | 'refuse';
  motif: string | null; motif_texte: string; courriel_masque: string; nb_annonces: number;
  derniere_verification: string | null; prochaine_verification: string | null;
  grace_fin: string | null; jours_restants: number | null;
}

const C = {
  card: '#ffffff', border: '#e1e4e8', text: '#1a2332', textL: '#6b7280', accent: 'var(--e-accent, #4F46E5)',
  green: '#16a34a', greenL: '#f0fdf4', greenB: '#86efac',
  orange: '#c2410c', orangeL: '#fff7ed', orangeB: '#fdba74',
  red: '#b91c1c', redL: '#fef2f2', redB: '#fca5a5',
  blue: '#1e40af', blueL: '#eff6ff', blueB: '#93c5fd',
  radius: 'var(--e-radius, 12px)',
};

const dateFr = (d?: string | null) => {
  if (!d) return '—';
  const x = new Date(d);
  return isNaN(x.getTime()) ? '—' : x.toLocaleDateString('fr-CA', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'America/Toronto' });
};

const entetes = (): Record<string, string> => {
  const h: Record<string, string> = { 'Content-Type': 'application/json' };
  const token = localStorage.getItem('token');
  if (token) h.Authorization = `Bearer ${token}`;
  return h;
};

const MESSAGES_EVENEMENT: Record<string, { texte: string; ok: boolean }> = {
  confirme:        { texte: '✅ Votre rabais e-Vend est confirmé.', ok: true },
  retabli:         { texte: '✅ Votre rabais e-Vend est rétabli.', ok: true },
  en_danger:       { texte: '⚠️ Votre compte e-Vend ne respecte pas encore les conditions.', ok: false },
  refuse_maintenu: { texte: 'Votre compte e-Vend ne respecte pas encore les conditions.', ok: false },
  retire:          { texte: 'Le délai est écoulé : le rabais e-Vend a été retiré.', ok: false },
  injoignable:     { texte: 'e-Vend est momentanément injoignable. Réessayez plus tard.', ok: false },
};

export default function RabaisEvend(_props: { naviguerVers?: (page: string) => void }) {
  const [config, setConfig] = useState<Config | null>(null);
  const [lien, setLien] = useState<Lien | null>(null);
  const [chargement, setChargement] = useState(true);
  const [occupe, setOccupe] = useState(false);
  const [courriel, setCourriel] = useState('');
  const [code, setCode] = useState('');
  const [etape, setEtape] = useState<'courriel' | 'code'>('courriel');
  const [message, setMessage] = useState<{ texte: string; ok: boolean } | null>(null);
  const [confirmerDelier, setConfirmerDelier] = useState(false);

  const appliquer = (d: any) => {
    if (d && d.config) setConfig(d.config as Config);
    if (d) setLien(d.lien || null);
  };

  const charger = useCallback(async () => {
    try {
      const r = await fetch(`${API}/mon-lien`, { headers: entetes(), credentials: 'include' });
      const d = await r.json().catch(() => ({}));
      if (r.ok && d.success) appliquer(d);
      else setMessage({ texte: d.message || 'Impossible de charger vos informations.', ok: false });
    } catch (e) { setMessage({ texte: 'Connexion impossible. Réessayez.', ok: false }); }
    setChargement(false);
  }, []);

  useEffect(() => { charger(); }, [charger]);

  const appeler = async (chemin: string, methode: string, corps?: object) => {
    setOccupe(true); setMessage(null);
    try {
      const r = await fetch(`${API}${chemin}`, { method: methode, headers: entetes(), credentials: 'include', body: corps ? JSON.stringify(corps) : undefined });
      const d = await r.json().catch(() => ({}));
      if (!r.ok || d.success === false) { setMessage({ texte: d.message || 'Une erreur est survenue. Réessayez.', ok: false }); return null; }
      return d;
    } catch (e) { setMessage({ texte: 'Connexion impossible. Réessayez.', ok: false }); return null; }
    finally { setOccupe(false); }
  };

  const prevenirBandeau = () => { try { window.dispatchEvent(new CustomEvent('abonnement-modifie')); } catch (e) { /* ignore */ } };

  const demanderCode = async () => {
    const d = await appeler('/demander-code', 'POST', { courriel });
    if (d) { setEtape('code'); setCode(''); setMessage({ texte: d.message, ok: true }); }
  };

  const verifierCode = async () => {
    const d = await appeler('/verifier-code', 'POST', { courriel, code });
    if (!d) return;
    appliquer(d);
    setEtape('courriel'); setCode(''); setCourriel('');
    setMessage(d.evenement === 'accepte'
      ? { texte: `✅ Compte e-Vend lié : votre rabais de ${d.config.pourcentage} % est appliqué.`, ok: true }
      : { texte: "Compte lié, mais il ne donne pas droit au rabais pour le moment. La raison est indiquée ci-dessous.", ok: false });
    prevenirBandeau();
  };

  const reverifier = async () => {
    const d = await appeler('/reverifier', 'POST');
    if (!d) return;
    appliquer(d);
    setMessage(MESSAGES_EVENEMENT[d.evenement] || null);
    prevenirBandeau();
  };

  const delier = async () => {
    const d = await appeler('', 'DELETE');
    setConfirmerDelier(false);
    if (!d) return;
    appliquer(d);
    setMessage({ texte: 'Votre compte e-Vend a été délié. Le rabais e-Vend est retiré.', ok: true });
    prevenirBandeau();
  };

  if (chargement) return <div style={{ padding: 24, color: C.textL }}>Chargement…</div>;

  const peutLier = !lien || lien.statut === 'retire' || lien.statut === 'refuse';
  const programmeOuvert = !config || config.actif;
  const bouton = (bg: string, desactive?: boolean): React.CSSProperties => ({
    background: desactive ? '#9ca3af' : bg, color: '#fff', border: 'none', borderRadius: 8, padding: '9px 16px',
    fontSize: 13, fontWeight: 700, cursor: desactive ? 'not-allowed' : 'pointer',
  });
  const champ: React.CSSProperties = { border: `1px solid ${C.border}`, borderRadius: 8, padding: '9px 12px', fontSize: 14, outline: 'none', boxSizing: 'border-box', minWidth: 0 };

  const carteEtat = (() => {
    if (!lien) return null;
    const infos: Record<string, { titre: string; bg: string; brd: string; txt: string }> = {
      actif:     { titre: `✅ Rabais e-Vend de ${config ? config.pourcentage : ''} % actif`, bg: C.greenL, brd: C.greenB, txt: C.green },
      en_danger: { titre: '⚠️ Votre rabais e-Vend est en danger', bg: C.orangeL, brd: C.orangeB, txt: C.orange },
      refuse:    { titre: 'Ce compte e-Vend ne donne pas droit au rabais', bg: C.orangeL, brd: C.orangeB, txt: C.orange },
      retire:    { titre: 'Votre rabais e-Vend a été retiré', bg: C.redL, brd: C.redB, txt: C.red },
    };
    const i = infos[lien.statut];
    if (!i) return null;
    return (
      <div style={{ background: i.bg, border: `1px solid ${i.brd}`, borderRadius: 12, padding: 18, marginBottom: 16 }}>
        <div style={{ fontSize: 15, fontWeight: 800, color: i.txt, marginBottom: 8 }}>{i.titre}</div>
        {lien.statut !== 'actif' && lien.motif_texte && (
          <p style={{ margin: '0 0 8px', fontSize: 13, color: C.text }}><strong>Raison :</strong> {lien.motif_texte}</p>
        )}
        {lien.statut === 'en_danger' && (
          <p style={{ margin: '0 0 8px', fontSize: 13, color: C.text }}>
            Corrigez la situation sur e-Vend avant le <strong>{dateFr(lien.grace_fin)}</strong>
            {lien.jours_restants !== null ? ` (${lien.jours_restants} jour${lien.jours_restants !== 1 ? 's' : ''} restant${lien.jours_restants !== 1 ? 's' : ''})` : ''}, sinon le rabais sera retiré.
          </p>
        )}
        <div style={{ fontSize: 12, color: C.textL, lineHeight: 1.8 }}>
          <div>Compte e-Vend lié : <strong style={{ color: C.text }}>{lien.courriel_masque}</strong></div>
          <div>Annonces actives sur e-Vend : <strong style={{ color: C.text }}>{lien.nb_annonces}</strong></div>
          <div>Dernière vérification : {dateFr(lien.derniere_verification)}</div>
          {(lien.statut === 'actif' || lien.statut === 'en_danger') && <div>Prochaine vérification : {dateFr(lien.prochaine_verification)}</div>}
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 14 }}>
          {lien.statut !== 'retire' && (
            <button onClick={reverifier} disabled={occupe} style={bouton(C.accent, occupe)}>{occupe ? 'Un instant…' : '🔄 Revérifier maintenant'}</button>
          )}
          {!confirmerDelier
            ? <button onClick={() => setConfirmerDelier(true)} disabled={occupe} style={{ ...bouton('#fff', occupe), color: C.red, border: `1px solid ${C.redB}` }}>Délier ce compte</button>
            : (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', fontSize: 12, color: C.text }}>
                Le rabais e-Vend sera retiré. Confirmer ?
                <button onClick={delier} disabled={occupe} style={bouton(C.red, occupe)}>Oui, délier</button>
                <button onClick={() => setConfirmerDelier(false)} style={{ ...bouton('#fff'), color: C.textL, border: `1px solid ${C.border}` }}>Annuler</button>
              </span>
            )}
        </div>
      </div>
    );
  })();

  return (
    <div style={{ maxWidth: 760, margin: '0 auto', padding: '20px 16px' }}>
      <h2 style={{ fontSize: 20, fontWeight: 800, color: C.text, margin: '0 0 6px' }}>🔗 Rabais e-Vend</h2>
      <p style={{ fontSize: 13, color: C.textL, margin: '0 0 18px', lineHeight: 1.6 }}>
        Vous vendez aussi sur e-Vend ? Liez votre compte e-Vend pour obtenir
        {config ? <strong style={{ color: C.text }}> {config.pourcentage} % de rabais </strong> : ' un rabais '}
        sur votre abonnement e-Vend Studio. Ce rabais se cumule avec les autres rabais qui pourraient vous être accordés.
      </p>

      <div style={{ background: C.blueL, border: `1px solid ${C.blueB}`, borderRadius: 12, padding: 14, marginBottom: 16, fontSize: 12, color: C.blue, lineHeight: 1.7 }}>
        <strong>Conditions :</strong> votre compte e-Vend doit être actif et avoir au moins {config ? config.min_annonces : 1} annonce{config && config.min_annonces > 1 ? 's' : ''} active{config && config.min_annonces > 1 ? 's' : ''}.
        Nous revérifions chaque mois. Si une condition n'est plus respectée, vous êtes averti et avez {config ? config.jours_grace : 7} jour{config && config.jours_grace > 1 ? 's' : ''} pour corriger avant que le rabais soit retiré.
        Nous ne demandons jamais votre mot de passe e-Vend : un code à 6 chiffres est envoyé à votre courriel e-Vend pour prouver que le compte est le vôtre.
      </div>

      {message && (
        <div role="status" style={{ background: message.ok ? C.greenL : C.orangeL, border: `1px solid ${message.ok ? C.greenB : C.orangeB}`, color: message.ok ? C.green : C.orange, borderRadius: 10, padding: '10px 14px', fontSize: 13, fontWeight: 600, marginBottom: 16 }}>
          {message.texte}
        </div>
      )}

      {carteEtat}

      {peutLier && (
        <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: 18 }}>
          <div style={{ fontSize: 14, fontWeight: 800, color: C.text, marginBottom: 12 }}>
            {lien ? 'Lier un compte e-Vend' : 'Lier mon compte e-Vend'}
          </div>
          {!programmeOuvert ? (
            <p style={{ margin: 0, fontSize: 13, color: C.textL }}>Le rabais e-Vend n'est pas offert pour le moment.</p>
          ) : etape === 'courriel' ? (
            <>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: C.textL, marginBottom: 6 }}>Courriel de votre compte e-Vend</label>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <input type="email" value={courriel} onChange={e => setCourriel(e.target.value)} placeholder="vous@exemple.com" autoComplete="off" style={{ ...champ, flex: 1, minWidth: 220 }}
                  onKeyDown={e => { if (e.key === 'Enter' && courriel.trim() && !occupe) demanderCode(); }} />
                <button onClick={demanderCode} disabled={occupe || !courriel.trim()} style={bouton(C.accent, occupe || !courriel.trim())}>{occupe ? 'Envoi…' : 'Envoyer le code'}</button>
              </div>
            </>
          ) : (
            <>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: C.textL, marginBottom: 6 }}>Code à 6 chiffres reçu à {courriel}</label>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <input inputMode="numeric" maxLength={6} value={code} onChange={e => setCode(e.target.value.replace(/\D/g, ''))} placeholder="123456" autoComplete="one-time-code"
                  style={{ ...champ, width: 140, letterSpacing: 4, fontSize: 18, fontWeight: 700, textAlign: 'center' }}
                  onKeyDown={e => { if (e.key === 'Enter' && code.length === 6 && !occupe) verifierCode(); }} />
                <button onClick={verifierCode} disabled={occupe || code.length !== 6} style={bouton(C.accent, occupe || code.length !== 6)}>{occupe ? 'Vérification…' : 'Vérifier et lier'}</button>
                <button onClick={() => { setEtape('courriel'); setCode(''); setMessage(null); }} disabled={occupe} style={{ ...bouton('#fff'), color: C.textL, border: `1px solid ${C.border}` }}>Changer de courriel</button>
              </div>
              <p style={{ fontSize: 11, color: C.textL, margin: '8px 0 0' }}>Le code est valide 10 minutes. Rien reçu ? Vérifiez vos courriels indésirables ou demandez un nouveau code.</p>
            </>
          )}
        </div>
      )}
    </div>
  );
}