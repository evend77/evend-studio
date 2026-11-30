// 📁 src/addons/contact/AddonContactVitrine.tsx
// e-Vend Studio — Formulaire de contact des sites VITRINE (système parallèle à AddonContact.tsx, qui reste aux autres catégories).
// Envoie vers /api/vitrines-contact : aucun courriel, le message arrive dans la MESSAGERIE du tableau de bord.

import { useContext, useState } from 'react';
import { FormulairePersoContext, appliquerFormulaire } from './formulairePersoVitrine';

// ─── CONTRAT DE THÈME ─────────────────────────────────────────────────────────
export interface AddonTheme {
  primary: string;
  primaryText?: string; // texte du bouton (défaut : blanc)
  secondary?: string;
  bg: string;
  text: string;
  textDim?: string;
  border?: string;
  fontTitre: string;
  fontTexte: string;
  taille?: 'petit' | 'moyen' | 'grand'; // défaut: moyen
}

// ─── CONTRAT DE CHAMPS ────────────────────────────────────────────────────────
export type ChampType = 'text' | 'email' | 'tel' | 'select' | 'textarea' | 'checkbox' | 'date' | 'time'; // checkbox = consentement (le libellé est la phrase)

export interface ChampFormulaire {
  id: string;
  type: ChampType;
  label: string;
  placeholder?: string;
  requis?: boolean;
  options?: string[];
  min?: string; // date minimale (champ 'date')
  defaut?: string; // valeur présélectionnée
  largeurPleine?: boolean;
}

// Champs à sens fixe pour le backend — tout champ dont l'id N'EST PAS dans cette
// liste est envoyé dans champs_extra (ex: 'style', 'age').
const CHAMPS_CONNUS = ['nom', 'prenom', 'email', 'telephone', 'sujet', 'message'];

// Mêmes limites que le serveur
const MAX: Record<string, number> = { nom: 60, prenom: 40, email: 254, telephone: 30, sujet: 200, message: 5000 };

// ─── DONNÉES FOURNIES PAR LE TEMPLATE ─────────────────────────────────────────
export interface AddonContactData {
  titre: string;
  sousTitre?: string;
  champs: ChampFormulaire[];
  boutonTexte: string;
  boutonTexteEnvoi?: string;
  messageSuccesTitre: string;
  messageSuccesTexte: string;
  messageSuccesEmoji?: string;
  endpoint: string;
  // ── Requis par le backend — sans vendeurId, le serveur refuse le message (400) ──
  vendeurId: number | string;
  templateId?: string;
  destinataireEmail?: string;
  // Formulaire sans champ « message » (ex. réservation) : le message est composé à partir des réponses
  composerMessage?: (form: Record<string, string>) => { sujet: string; message: string };
}

interface Props {
  theme: AddonTheme;
  data: AddonContactData;
  isMobile?: boolean;
}

export default function AddonContactVitrine({ theme: themeTemplate, data: dataTemplate, isMobile = false }: Props) {
  // Réglages de l'onglet « Formulaire » du gestionnaire, s'il y en a
  const { theme, data, css: cssPerso } = appliquerFormulaire(useContext(FormulairePersoContext), themeTemplate, dataTemplate);
  const [form, setForm]     = useState<Record<string, string>>(() =>
    Object.fromEntries(data.champs.filter(c => c.defaut !== undefined).map(c => [c.id, c.defaut as string])));
  const [envoye, setEnvoye] = useState(false);
  const [loading, setLoading] = useState(false);
  const [erreur, setErreur] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [debut] = useState(() => performance.now()); // durée mesurée sur place : l'heure de l'appareil ne compte pas

  const cp       = theme.primary;
  const textDim  = theme.textDim  || `${theme.text}99`;
  const border   = theme.border   || `${cp}30`;
  const tailleInp   = theme.taille === 'petit' ? 13 : theme.taille === 'grand' ? 16 : 14;
  const tailleTitre = theme.taille === 'petit' ? 18 : theme.taille === 'grand' ? 26 : 22;
  const tailleLabel = theme.taille === 'petit' ? 8  : theme.taille === 'grand' ? 10 : 9;

  const champsRequisManquants = data.champs.filter(c => c.requis && !form[c.id]?.trim());

  const handleChange = (id: string, v: string) => setForm(prev => ({ ...prev, [id]: v }));

  const handleSubmit = async () => {
    if (champsRequisManquants.length > 0) return;
    setLoading(true);
    setErreur('');
    try {
      const nomComplet = [form.prenom, form.nom].filter(Boolean).join(' ').trim() || form.nom || '';
      const champsExtra = data.champs
        .filter(c => !CHAMPS_CONNUS.includes(c.id))
        .map(c => ({ label: c.label, valeur: form[c.id] || '' }))
        .filter(c => c.valeur);

      const compose = data.composerMessage?.(form);
      const body = {
        vendeur_id: data.vendeurId,
        template_id: data.templateId || '',
        nom_expediteur: nomComplet,
        email_expediteur: form.email || '',
        telephone: form.telephone || '',
        sujet: compose?.sujet ?? (form.sujet || ''),
        message: compose?.message ?? (form.message || ''),
        champs_extra: champsExtra,
        honeypot,
        duree_ms: Math.round(performance.now() - debut),
      };

      const res = await fetch(data.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const resBody = await res.json().catch(() => null);
        throw new Error(resBody?.message || 'Réponse serveur non OK');
      }
      setEnvoye(true);
    } catch (err) {
      setErreur(err instanceof Error && err.message ? err.message : "Une erreur est survenue. Veuillez réessayer.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`evend-addon-contact${cssPerso ? ' ea-perso' : ''}`} style={{ background: theme.bg }}>
      <style>{`
        .evend-addon-contact .ea-inp {
          width: 100%; box-sizing: border-box;
          padding: 12px 14px;
          background: rgba(255,255,255,0.04);
          border: 1px solid ${border};
          color: ${theme.text};
          font-family: ${theme.fontTexte};
          font-size: ${tailleInp}px;
          outline: none;
          transition: border-color .2s;
        }
        .evend-addon-contact .ea-inp::placeholder { color: ${theme.text}55; }
        .evend-addon-contact .ea-inp:focus { border-color: ${cp}; }
        .evend-addon-contact .ea-label {
          font-family: ${theme.fontTexte};
          font-size: ${tailleLabel}px; font-weight: 700;
          color: ${textDim};
          letter-spacing: 0.15em; text-transform: uppercase;
          display: block; margin-bottom: 6px;
        }
        .evend-addon-contact .ea-btn {
          background: ${cp}; color: ${theme.primaryText || '#fff'}; border: none;
          font-family: ${theme.fontTexte}; font-weight: 700; font-size: 13px;
          letter-spacing: 0.05em; padding: 16px; width: 100%;
          cursor: pointer; transition: opacity .2s;
        }
        .evend-addon-contact .ea-btn:hover:not(:disabled) { opacity: 0.85; }
        .evend-addon-contact .ea-btn:disabled { opacity: 0.5; cursor: not-allowed; }
        @media (max-width: 640px) { .evend-addon-contact .ea-inp { font-size: 16px; } }
        .evend-addon-contact select.ea-inp { cursor: pointer; }
        .evend-addon-contact select.ea-inp option { background: #fff; color: #1a1a1a; }
        ${cssPerso}
      `}</style>

      <div style={{
        padding: isMobile ? '32px 20px' : '40px 36px',
        border: `2px solid ${border}`,
        borderTop: `4px solid ${cp}`,
      }}>
        {envoye ? (
          <div style={{ textAlign: 'center', padding: '60px 0' }}>
            <div style={{ fontSize: 56, marginBottom: 16 }}>{data.messageSuccesEmoji || '✅'}</div>
            <h3 style={{ fontFamily: theme.fontTitre, fontSize: 26, fontWeight: 600, color: theme.text, marginBottom: 10 }}>
              {data.messageSuccesTitre}
            </h3>
            <p style={{ fontFamily: theme.fontTexte, fontSize: 14, color: textDim }}>
              {data.messageSuccesTexte}
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <h3 style={{ fontFamily: theme.fontTitre, fontSize: tailleTitre, fontWeight: 600, color: theme.text, marginBottom: data.sousTitre ? 0 : 4 }}>
              {data.titre}
            </h3>
            {data.sousTitre && (
              <p style={{ fontFamily: theme.fontTexte, fontSize: 13, color: textDim, marginTop: -8 }}>
                {data.sousTitre}
              </p>
            )}

            <input
              type="text"
              name="website"
              value={honeypot}
              onChange={e => setHoneypot(e.target.value)}
              tabIndex={-1}
              autoComplete="off"
              style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, opacity: 0 }}
              aria-hidden="true"
            />

            <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: 14 }}>
              {data.champs.map(champ => (
                <div key={champ.id} style={{ gridColumn: (champ.largeurPleine || isMobile) ? '1 / -1' : undefined }}>
                  {champ.type !== 'checkbox' && <label className="ea-label">{champ.label}{champ.requis ? ' *' : ''}</label>}

                  {champ.type === 'checkbox' ? (
                    <label style={{ display: 'flex', gap: 10, alignItems: 'flex-start', cursor: 'pointer', fontFamily: theme.fontTexte, fontSize: 13, color: textDim, lineHeight: 1.5 }}>
                      <input type="checkbox" checked={form[champ.id] === 'Oui'} onChange={e => handleChange(champ.id, e.target.checked ? 'Oui' : '')} style={{ width: 18, height: 18, marginTop: 1, flexShrink: 0 }} />
                      <span>{champ.label}{champ.requis ? ' *' : ''}</span>
                    </label>
                  ) : champ.type === 'textarea' ? (
                    <>
                      <textarea
                        className="ea-inp" rows={3}
                        maxLength={MAX[champ.id] || 500}
                        placeholder={champ.placeholder}
                        value={form[champ.id] || ''}
                        onChange={e => handleChange(champ.id, e.target.value)}
                        style={{ resize: 'none' }}
                      />
                      {champ.id === 'message' && (
                        <p style={{
                          fontSize: 11, marginTop: 4, fontFamily: theme.fontTexte,
                          color: (form.message || '').length >= 10 ? textDim : '#f59e0b',
                        }}>
                          {(form.message || '').length}/10 caractères minimum
                        </p>
                      )}
                    </>
                  ) : champ.type === 'select' ? (
                    <select
                      className="ea-inp"
                      value={form[champ.id] || ''}
                      onChange={e => handleChange(champ.id, e.target.value)}
                    >
                      <option value="">{champ.placeholder || 'Choisir...'}</option>
                      {champ.options?.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                    </select>
                  ) : (
                    <input
                      className="ea-inp"
                      type={champ.type}
                      min={champ.min}
                      maxLength={MAX[champ.id] || 500}
                      placeholder={champ.placeholder}
                      value={form[champ.id] || ''}
                      onChange={e => handleChange(champ.id, e.target.value)}
                    />
                  )}
                </div>
              ))}
            </div>

            {erreur && (
              <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start', padding: '10px 14px', background: '#ef444415', border: '1px solid #ef444440', borderRadius: 6 }}>
                <span style={{ fontSize: 14, flexShrink: 0 }}>⚠️</span>
                <p style={{ color: '#ef4444', fontSize: 12, fontFamily: theme.fontTexte, margin: 0, lineHeight: 1.5 }}>{erreur}</p>
              </div>
            )}

            <button
              className="ea-btn"
              onClick={handleSubmit}
              disabled={loading || champsRequisManquants.length > 0}
            >
              {loading ? 'Envoi...' : (data.boutonTexteEnvoi || data.boutonTexte)}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}