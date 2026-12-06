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
}

const API = '/api/abonnements-studio';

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

interface Rendu { message: string; bouton: string; action: 'configurer' | 'reactiver' | 'evend'; bg: string; brd: string; txt: string; btn: string; }

function decrire(e: EtatAbo): Rendu | null {
  const j = e.jours_essai_restants;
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

  const agir = async (action: 'configurer' | 'reactiver' | 'evend') => {
    if (occupe) return;
    if (action === 'evend') { if (onNaviguer) onNaviguer('profil-rabais-evend'); return; }
    setOccupe(true);
    setInfo('');
    setErreur('');
    try {
      const r = await fetch(`${API}/${action === 'configurer' ? 'configurer-paiement' : 'reactiver'}`, { method: 'POST', headers: entetes(), credentials: 'include' });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) {
        setErreur(j.error || j.message || 'Une erreur est survenue. Réessayez.');
        if (j.code === 'GRATUIT') charger();
      } else if (j.url) {
        window.location.href = String(j.url);   // Stripe Checkout ou portail Stripe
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

  // Message d'information après une action (ex. « Votre abonnement est réactivé ») : affiché même si le bandeau d'état disparaît
  useEffect(() => {
    if (!info) return;
    const t = window.setTimeout(() => setInfo(''), 6000);
    return () => window.clearTimeout(t);
  }, [info]);

  if (!rendu && !info) return null;

  const r: Rendu = rendu || { message: '', bouton: '', action: 'reactiver', bg: '#ecfdf5', brd: '#6ee7b7', txt: '#065f46', btn: '#059669' };
  const texte = info || erreur || r.message;
  const messageInfo = !!info;

  return (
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
  );
}