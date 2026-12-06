// CHEMIN : src/components/BandeauEssai.tsx
// e-Vend Studio — Bandeau d'abonnement affiché en haut du tableau de bord ET de chaque page « Mon plan » (une seule fois, dans AppGestionnaireStudio).
// Tout vient de GET /api/abonnements-studio/mon-etat (source unique : calculerAbonnement + abonnements_studio).
//   essai      → jaune (12 premiers jours), rouge (2 derniers) · « Configurer le paiement »
//   grace      → orange : période terminée, le site reste actif jusqu'à la date indiquée · « Ajouter ma carte »
//   annule     → « Votre abonnement prend fin le … » (le site reste actif jusqu'à cette date) · « Réactiver »
//   impaye     → rouge : paiement refusé · « Mettre à jour la carte »
//   expire     → rouge : site suspendu (invisible du public), tableau de bord gardé · « Réactiver »
//   gratuit    → bleu, seulement quand une gratuité TEMPORAIRE se termine dans 14 jours ou moins
//   rabais e-Vend en danger → orange, SEULEMENT quand aucun des bandeaux ci-dessus n'est affiché (GET /api/liens-evend/mon-lien) · « Voir » ouvre la page Rabais e-Vend
// Les boutons appellent POST /configurer-paiement ou POST /reactiver (Stripe Checkout, portail Stripe, ou reprise sans paiement).
// PayPal : quand la plateforme l'offre (mon-etat.choix_moyen), une fenêtre laisse choisir carte ou PayPal ; PayPal → POST /api/abonnements-paypal/demarrer (ou /reactiver { moyen:'paypal' }).
//   Retour de PayPal (?paypal=succes&subscription_id=…) → POST /api/abonnements-paypal/confirmer ; nouveau montant à réapprouver → bandeau « Approuver chez PayPal ».

import React, { useState, useEffect, useCallback } from 'react';

interface Props {
  gestionnaireId: number;
  isMobile: boolean;
  offsetTop?: number; // top de la top-bar (défaut: 56px)
  onHauteur?: (h: number) => void; // notifie le parent de la hauteur occupée
  onNaviguer?: (page: string) => void; // ouvre une page du tableau de bord (ex. « profil-rabais-evend »)
}

interface LienEvendEtat { statut: string; motif_texte?: string; grace_fin?: string | null; }

interface EtatAbo {
  etat: string;
  jours_essai_restants: number | null;
  grace_fin: string | null;
  jours_grace_restants: number | null;
  fin_acces: string | null;
  suppression_prevue: string | null;
  peut_etre_supprime: boolean;
  gratuite: { type?: string; date_fin?: string | null } | null;
  moyen_paiement?: 'stripe' | 'paypal' | null;
  paypal_courriel?: string | null;
  paypal_attente?: { montant: number } | null;
  paypal_disponible?: boolean;
  choix_moyen?: boolean;
}

const API = '/api/abonnements-studio';
const API_PAYPAL = '/api/abonnements-paypal';

const dateFr = (d: string | null | undefined): string => {
  if (!d) return '';
  const x = new Date(d);
  if (isNaN(x.getTime())) return '';
  return x.toLocaleDateString('fr-CA', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'America/Toronto' });
};
const joursAvant = (d: string | null | undefined): number | null => {
  if (!d) return null;
  const x = new Date(d).getTime();
  return isNaN(x) ? null : Math.ceil((x - Date.now()) / 86400000);
};

type Action = 'configurer' | 'reactiver' | 'evend' | 'approuver';
interface Rendu { message: string; bouton: string; action: Action; bg: string; brd: string; txt: string; btn: string; }

const argent = (n: number): string => n.toLocaleString('fr-CA', { style: 'currency', currency: 'CAD' });

function decrire(e: EtatAbo): Rendu | null {
  const j = e.jours_essai_restants;
  // Nouveau montant à approuver chez PayPal : prioritaire (tant que ce n'est pas fait, PayPal facture l'ancien montant)
  if (e.paypal_attente && (e.etat === 'actif' || e.etat === 'gratuit' || e.etat === 'impaye')) {
    return {
      message: `🅿️ Le montant de votre abonnement a changé (${argent(e.paypal_attente.montant)} par mois). Approuvez-le chez PayPal pour qu'il soit appliqué.`,
      bouton: 'Approuver chez PayPal →', action: 'approuver',
      bg: '#eff6ff', brd: '#93c5fd', txt: '#1e40af', btn: '#0070ba',
    };
  }
  switch (e.etat) {
    case 'essai': {
      if (j === null || j === undefined) return null;
      const urgent = j <= 2;
      return {
        message: urgent
          ? `🚨 Plus que ${j} jour${j !== 1 ? 's' : ''} d'essai ! Configurez votre paiement pour ne pas perdre votre site.`
          : `⏳ Période d'essai gratuite — ${j} jour${j !== 1 ? 's' : ''} restant${j !== 1 ? 's' : ''}`,
        bouton: 'Configurer le paiement →', action: 'configurer',
        bg: urgent ? '#fef2f2' : '#fffbeb', brd: urgent ? '#fca5a5' : '#fcd34d', txt: urgent ? '#991b1b' : '#92400e', btn: urgent ? '#dc2626' : '#f59e0b',
      };
    }
    case 'grace': {
      const fin = dateFr(e.grace_fin);
      return {
        message: `⏳ Votre période gratuite est terminée. Votre site reste actif${fin ? ` jusqu'au ${fin}` : ' quelques jours'} : ajoutez votre carte pour le conserver.`,
        bouton: 'Ajouter ma carte →', action: 'configurer',
        bg: '#fff7ed', brd: '#fdba74', txt: '#9a3412', btn: '#ea580c',
      };
    }
    case 'annule': {
      const fin = dateFr(e.fin_acces);
      return {
        message: `Votre abonnement prend fin${fin ? ` le ${fin}` : ' bientôt'}. Votre site reste actif jusqu'à cette date, puis il sera suspendu.`,
        bouton: 'Réactiver', action: 'reactiver',
        bg: '#fffbeb', brd: '#fcd34d', txt: '#92400e', btn: '#f59e0b',
      };
    }
    case 'impaye':
      if (e.moyen_paiement === 'paypal') {
        return {
          message: '⚠️ Votre dernier paiement PayPal a été refusé. Vérifiez votre moyen de paiement dans PayPal pour garder votre site actif.',
          bouton: 'Ouvrir PayPal →', action: 'reactiver',
          bg: '#fef2f2', brd: '#fca5a5', txt: '#991b1b', btn: '#dc2626',
        };
      }
      return {
        message: '⚠️ Votre dernier paiement a été refusé. Mettez votre carte à jour pour garder votre site actif.',
        bouton: 'Mettre à jour la carte →', action: 'reactiver',
        bg: '#fef2f2', brd: '#fca5a5', txt: '#991b1b', btn: '#dc2626',
      };
    case 'expire': {
      const sup = e.peut_etre_supprime && e.suppression_prevue ? ` Sans réactivation avant le ${dateFr(e.suppression_prevue)}, votre compte sera supprimé définitivement.` : ' Vos données sont conservées.';
      return {
        message: `🔒 Votre site est suspendu : il n'est plus visible du public et les achats sont bloqués.${sup}`,
        bouton: 'Réactiver', action: 'reactiver',
        bg: '#fef2f2', brd: '#fca5a5', txt: '#991b1b', btn: '#dc2626',
      };
    }
    case 'gratuit': {
      const g = e.gratuite;
      const fin = g && g.type === 'temporaire' ? g.date_fin : null;
      const jr = joursAvant(fin);
      if (!fin || jr === null || jr > 14 || jr < 0) return null;
      return {
        message: `🎁 Votre période gratuite se termine le ${dateFr(fin)}. Ajoutez votre carte pour que votre site reste actif ensuite.`,
        bouton: 'Ajouter ma carte →', action: 'configurer',
        bg: '#eff6ff', brd: '#93c5fd', txt: '#1e40af', btn: '#2563eb',
      };
    }
    default:
      return null;
  }
}

export default function BandeauEssai({ gestionnaireId, isMobile, offsetTop = 56, onHauteur, onNaviguer }: Props) {
  const [etat, setEtat] = useState<EtatAbo | null>(null);
  const [lienEvend, setLienEvend] = useState<LienEvendEtat | null>(null);
  const [occupe, setOccupe] = useState(false);
  const [info, setInfo] = useState<string>('');       // succès (ex. « Votre abonnement est réactivé »)
  const [erreur, setErreur] = useState<string>('');   // échec : remplace le texte du bandeau, le bouton reste
  const [choix, setChoix] = useState<'configurer' | 'reactiver' | null>(null);   // fenêtre « Carte ou PayPal ? »

  const entetes = useCallback((): Record<string, string> => {
    const h: Record<string, string> = { 'Content-Type': 'application/json' };
    const token = localStorage.getItem('token');
    if (token) h.Authorization = `Bearer ${token}`;
    return h;
  }, []);

  const charger = useCallback(() => {
    fetch(`${API}/mon-etat`, { headers: entetes(), credentials: 'include' })
      .then(r => (r.ok ? r.json() : null))
      .then(d => { if (d && d.success) setEtat(d as EtatAbo); })
      .catch(() => {});
    fetch('/api/liens-evend/mon-lien', { headers: entetes(), credentials: 'include' })
      .then(r => (r.ok ? r.json() : null))
      .then(d => { if (d && d.success) setLienEvend(d.lien || null); })
      .catch(() => {});
  }, [entetes]);

  useEffect(() => { charger(); }, [charger, gestionnaireId]);

  // Mise à jour quand une autre page change l'abonnement, quand l'onglet reprend le focus, et après un retour de Stripe (?abo=succes)
  useEffect(() => {
    const maj = () => charger();
    window.addEventListener('abonnement-modifie', maj);
    window.addEventListener('focus', maj);
    let minuterie: number | undefined;
    try {
      if (new URLSearchParams(window.location.search).get('abo') === 'succes') minuterie = window.setTimeout(maj, 3000);   // le webhook Stripe peut prendre quelques secondes
    } catch (e) { /* ignore */ }
    return () => {
      window.removeEventListener('abonnement-modifie', maj);
      window.removeEventListener('focus', maj);
      if (minuterie) window.clearTimeout(minuterie);
    };
  }, [charger]);

  // Retour de PayPal : on demande à PayPal (via notre serveur) si l'abonnement est approuvé ; le navigateur n'est jamais cru
  useEffect(() => {
    let params: URLSearchParams;
    try { params = new URLSearchParams(window.location.search); } catch (e) { return; }
    const retour = params.get('paypal');
    if (!retour) return;
    const nettoyer = () => {
      try {
        ['paypal', 'subscription_id', 'ba_token', 'token'].forEach(k => params.delete(k));
        const q = params.toString();
        window.history.replaceState({}, '', window.location.pathname + (q ? `?${q}` : ''));
      } catch (e) { /* ignore */ }
    };
    if (retour === 'succes') {
      const id = params.get('subscription_id');
      nettoyer();
      if (!id) return;
      fetch(`${API_PAYPAL}/confirmer`, { method: 'POST', headers: entetes(), credentials: 'include', body: JSON.stringify({ subscription_id: id }) })
        .then(r => r.json().catch(() => ({})).then(j => ({ ok: r.ok, j })))
        .then(({ ok, j }) => {
          if (ok && j.actif) setInfo('✅ Votre abonnement PayPal est activé. Merci !');
          else if (ok) setErreur('PayPal n\'a pas encore confirmé votre abonnement. Vérifiez dans quelques minutes.');
          else setErreur(j.error || 'Impossible de confirmer l\'abonnement PayPal.');
          charger();
          window.dispatchEvent(new CustomEvent('abonnement-modifie'));
        })
        .catch(() => setErreur('Connexion impossible. Réessayez.'));
    } else if (retour === 'revision') {
      nettoyer();
      setInfo('Merci ! PayPal appliquera le nouveau montant au prochain prélèvement.');
      window.setTimeout(charger, 3000);
    } else if (retour === 'annule') {
      nettoyer();
      setInfo('Paiement PayPal annulé : rien n\'a été changé.');
    }
  }, [entetes, charger]);

  let rendu: Rendu | null = etat ? decrire(etat) : null;
  if (!rendu && etat && lienEvend && lienEvend.statut === 'en_danger') {
    const fin = dateFr(lienEvend.grace_fin);
    rendu = {
      message: `⚠️ Votre rabais e-Vend sera retiré${fin ? ` le ${fin}` : ' bientôt'}${lienEvend.motif_texte ? ` — ${lienEvend.motif_texte}` : ''}`,
      bouton: 'Voir →', action: 'evend',
      bg: '#fff7ed', brd: '#fdba74', txt: '#9a3412', btn: '#ea580c',
    };
  }
  const hauteur = rendu || info ? (isMobile ? 92 : 44) : 0;

  useEffect(() => { onHauteur?.(hauteur); }, [hauteur, onHauteur]);

  // Appel au serveur puis redirection (Stripe Checkout, portail Stripe, PayPal) ou message
  const appeler = async (url: string, corps?: Record<string, unknown>) => {
    setOccupe(true);
    setInfo('');
    setErreur('');
    try {
      const r = await fetch(url, { method: 'POST', headers: entetes(), credentials: 'include', body: corps ? JSON.stringify(corps) : undefined });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) {
        setErreur(j.error || j.message || 'Une erreur est survenue. Réessayez.');
        if (j.code === 'GRATUIT') charger();
      } else if (j.url) {
        window.location.href = String(j.url);   // Stripe Checkout, portail Stripe ou PayPal
        return;
      } else {
        setInfo(j.message || 'Abonnement mis à jour.');
        charger();
        window.dispatchEvent(new CustomEvent('abonnement-modifie'));
      }
    } catch (e) {
      setErreur('Connexion impossible. Réessayez.');
    }
    setOccupe(false);
  };

  const agir = async (action: Action) => {
    if (occupe) return;
    if (action === 'evend') { if (onNaviguer) onNaviguer('profil-rabais-evend'); return; }
    if (action === 'approuver') { await appeler(`${API_PAYPAL}/approbation`); return; }
    // Carte ou PayPal ? (seulement quand la plateforme offre PayPal et qu'aucun moyen de paiement n'est en service)
    if (etat && etat.choix_moyen && (action === 'configurer' || action === 'reactiver')) { setChoix(action); return; }
    await appeler(`${API}/${action === 'configurer' ? 'configurer-paiement' : 'reactiver'}`);
  };

  const choisirMoyen = async (moyen: 'stripe' | 'paypal') => {
    const action = choix;
    setChoix(null);
    if (!action) return;
    if (moyen === 'paypal') {
      if (action === 'configurer') await appeler(`${API_PAYPAL}/demarrer`);
      else await appeler(`${API}/reactiver`, { moyen: 'paypal' });
    } else {
      await appeler(`${API}/${action === 'configurer' ? 'configurer-paiement' : 'reactiver'}`);
    }
  };

  // Message d'information après une action (ex. « Votre abonnement est réactivé ») : affiché même si le bandeau d'état disparaît
  useEffect(() => {
    if (!info) return;
    const t = window.setTimeout(() => setInfo(''), 6000);
    return () => window.clearTimeout(t);
  }, [info]);

  if (!rendu && !info) return null;

  const r: Rendu = rendu || { message: '', bouton: '', action: 'reactiver', bg: '#ecfdf5', brd: '#6ee7b7', txt: '#065f46', btn: '#059669' };
  const boutonChoix: React.CSSProperties = { display: 'flex', alignItems: 'center', gap: 12, width: '100%', padding: '14px 16px', borderRadius: 10, border: '1.5px solid #e5e7eb', background: '#fff', cursor: 'pointer', fontSize: 14, fontWeight: 700, color: '#111827', textAlign: 'left', marginBottom: 10 };
  const texte = info || erreur || r.message;
  const messageInfo = !!info;

  return (
    <>
    {choix && (
      <div onClick={() => setChoix(null)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
        <div onClick={e => e.stopPropagation()} role="dialog" aria-label="Choisir le moyen de paiement" style={{ background: '#fff', borderRadius: 14, maxWidth: 400, width: '100%', padding: '24px 22px', boxShadow: '0 20px 50px rgba(0,0,0,0.3)' }}>
          <p style={{ margin: '0 0 4px', fontSize: 17, fontWeight: 800, color: '#111827' }}>Comment voulez-vous payer ?</p>
          <p style={{ margin: '0 0 16px', fontSize: 13, color: '#6b7280' }}>Le paiement est mensuel et vous pouvez annuler en tout temps.</p>
          <button style={boutonChoix} onClick={() => choisirMoyen('stripe')}><span style={{ fontSize: 22 }}>💳</span><span>Carte de crédit ou de débit</span></button>
          <button style={boutonChoix} onClick={() => choisirMoyen('paypal')}><span style={{ fontSize: 22 }}>🅿️</span><span>PayPal</span></button>
          <button onClick={() => setChoix(null)} style={{ width: '100%', padding: 10, border: 'none', background: 'transparent', color: '#6b7280', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>Annuler</button>
        </div>
      </div>
    )}
    <div
      role="status"
      style={{
        position:       'fixed',
        top:            `${offsetTop}px`,
        left:           isMobile ? '0px' : '280px',
        right:          0,
        zIndex:         898,
        height:         `${hauteur}px`,
        boxSizing:      'border-box',
        background:     messageInfo ? '#ecfdf5' : r.bg,
        borderBottom:   `2px solid ${messageInfo ? '#6ee7b7' : r.brd}`,
        color:          messageInfo ? '#065f46' : (erreur ? '#991b1b' : r.txt),
        display:        'flex',
        flexDirection:  isMobile ? 'column' : 'row',
        alignItems:     'center',
        justifyContent: 'center',
        gap:            isMobile ? 6 : 12,
        fontSize:       isMobile ? 12 : 13,
        fontWeight:     600,
        lineHeight:     1.3,
        padding:        isMobile ? '6px 12px' : '0 16px',
        textAlign:      'center',
        overflow:       'hidden',
        transition:     'left 0.3s ease',
      }}
    >
      <span>{texte}</span>
      {!messageInfo && (
        <button
          onClick={() => agir(r.action)}
          disabled={occupe}
          style={{
            padding:    '4px 14px',
            background: r.btn,
            border:     'none',
            borderRadius: 6,
            color:      '#fff',
            fontWeight: 700,
            fontSize:   12,
            cursor:     occupe ? 'wait' : 'pointer',
            opacity:    occupe ? 0.7 : 1,
            whiteSpace: 'nowrap',
            flexShrink: 0,
          }}
        >
          {occupe ? 'Un instant…' : r.bouton}
        </button>
      )}
    </div>
    </>
  );
}