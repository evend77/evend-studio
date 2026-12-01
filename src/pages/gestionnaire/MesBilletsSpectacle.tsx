// CHEMIN : src/pages/gestionnaire/MesBilletsSpectacle.tsx
// e-Vend Studio — VITRINE → « Billets de spectacle », à onglets : billets vendus (libérer, annuler, marquer payé,
// réimprimer, renvoyer), représentations, salles et paiement.

import { useCallback, useEffect, useState } from 'react';
import BilletSpectacle from '../../templates/BilletSpectacle';
import { argent, completerSpectacle, dateLongue, heureCourte, lireConfigSpectacle, nbSieges } from '../../templates/spectacleCommun';
import type { Billet, ConfigSpectacle } from '../../templates/spectacleCommun';
import ConfigBilletterieSpectacle from './ConfigBilletterieSpectacle';
import type { EtatPaiement, OngletBilletterie } from './ConfigBilletterieSpectacle';

const API = '/api';
const entetes = () => ({ 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token') || ''}` });

const C = {
  bg: '#0d0d12', carte: 'rgba(255,255,255,0.03)', bord: 'rgba(255,255,255,0.08)', champ: 'rgba(255,255,255,0.05)',
  texte: '#fff', doux: 'rgba(255,255,255,0.55)', rouge: '#ef4444', vert: '#22c55e', ambre: '#f59e0b',
};
const bouton: React.CSSProperties = { padding: '8px 12px', borderRadius: 8, border: `1px solid ${C.bord}`, background: C.champ, color: C.texte, fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' };
const champ: React.CSSProperties = { padding: '10px 12px', borderRadius: 8, border: `1px solid ${C.bord}`, background: '#16161c', color: C.texte, fontSize: 14, minWidth: 0, boxSizing: 'border-box', fontFamily: 'inherit' };

interface Ligne extends Billet { id: number; representation_id: string; courriel: string; telephone: string; notes: string; lien: string; }
interface Donnees {
  site_id: number | null; courriel_actif: boolean; billets: Ligne[];
  paiement: { mode: 'sur_place' | 'en_ligne' | 'choix'; addon: boolean; stripe: boolean; paypal: boolean } | null;
}
const aRembourser = (b: Ligne) => b.statut === 'annulee' && b.paye;

function BilletsVendus({ gestionnaireId }: { gestionnaireId: number }) {
  const [donnees, setDonnees] = useState<Donnees | null>(null);
  const [config, setConfig] = useState<ConfigSpectacle | null>(null);
  const [erreur, setErreur] = useState('');
  const [choix, setChoix] = useState('');
  const [recherche, setRecherche] = useState('');
  const [voirAnnulees, setVoirAnnulees] = useState(false);
  const [billet, setBillet] = useState<Ligne | null>(null);
  const [aConfirmer, setAConfirmer] = useState('');
  const [message, setMessage] = useState<{ ok: boolean; texte: string } | null>(null);

  const charger = useCallback(async () => {
    try {
      const [g, s] = await Promise.all([
        fetch(`${API}/sieges/gestion`, { headers: entetes() }).then(r => (r.ok ? r.json() : Promise.reject(new Error()))),
        fetch(`${API}/studio/sites/${gestionnaireId}`).then(r => (r.ok ? r.json() : null)),
      ]);
      setDonnees(g);
      setConfig(completerSpectacle(lireConfigSpectacle(s?.config)));
      setErreur('');
    } catch {
      setErreur('Impossible de charger les billets.');
    }
  }, [gestionnaireId]);

  useEffect(() => { charger(); }, [charger]);

  const agir = async (url: string, methode: string, corps: unknown, succes: string) => {
    setAConfirmer('');
    setMessage(null);
    try {
      const r = await fetch(`${API}/sieges/gestion/billet/${url}`, { method: methode, headers: entetes(), body: JSON.stringify(corps || {}) });
      const d = await r.json().catch(() => null);
      if (!r.ok) throw new Error(d?.message || 'Action impossible.');
      setMessage({ ok: true, texte: succes });
      await charger();
    } catch (e) {
      setMessage({ ok: false, texte: e instanceof Error ? e.message : 'Action impossible.' });
    }
  };

  // Deux clics pour les actions irréversibles
  const confirmer = (cle: string, action: () => void) => { if (aConfirmer === cle) action(); else setAConfirmer(cle); };

  if (!donnees || !config) {
    return (
      <div style={{ color: C.doux, padding: 40, textAlign: 'center' }}>
        {erreur || 'Chargement…'}
        {erreur && <div style={{ marginTop: 12 }}><button type="button" style={bouton} onClick={charger}>Réessayer</button></div>}
      </div>
    );
  }

  // Représentations : celles de la configuration, plus celles qui ont des billets mais n'y sont plus
  const reps = new Map<string, { id: string; titre: string; date: string; heure: string; capacite: number | null }>();
  config.representations.forEach(r => reps.set(r.id, { id: r.id, titre: r.artiste, date: r.date, heure: r.heure, capacite: nbSieges(config.salles.find(s => s.id === r.salleId)) }));
  donnees.billets.forEach(b => { if (!reps.has(b.representation_id)) reps.set(b.representation_id, { id: b.representation_id, titre: `${b.titre} (retirée)`, date: b.date, heure: b.heure, capacite: null }); });
  const listeReps = Array.from(reps.values()).sort((a, b) => `${a.date} ${a.heure}`.localeCompare(`${b.date} ${b.heure}`));
  const aujourdhui = new Date().toLocaleDateString('sv-SE');
  const rep = listeReps.find(r => r.id === choix) || listeReps.find(r => r.date >= aujourdhui) || listeReps[listeReps.length - 1];

  const deLaRep = donnees.billets.filter(b => b.representation_id === rep?.id);
  const actives = deLaRep.filter(b => b.statut !== 'annulee');
  const vendus = actives.reduce((t, b) => t + b.sieges.length, 0);
  const encaisse = actives.filter(b => b.paye).reduce((t, b) => t + (b.montant_en_ligne ?? b.total ?? 0), 0);
  const aRecevoir = actives.filter(b => !b.paye && !b.attente && !b.rembourse).reduce((t, b) => t + (b.total || 0), 0);
  const remboursements = donnees.billets.filter(aRembourser).length;
  const pay = donnees.paiement;
  const alertePaiement = !pay || pay.mode === 'sur_place' || (pay.addon && (pay.stripe || pay.paypal)) ? ''
    : !pay.addon ? '⚠️ L’add-on « Vitrine Réservation » n’est pas actif : vos clients réservent et paient sur place.'
    : `⚠️ Stripe ou PayPal à connecter (onglet « Paiement »).${pay.mode === 'en_ligne' ? ' Les réservations sont fermées sur le site.' : ' Seul le paiement sur place est offert.'}`;
  const q = recherche.trim().toLowerCase();
  const affichees = (voirAnnulees ? deLaRep : deLaRep.filter(b => b.statut !== 'annulee' || b.paye))
    .filter(b => !q || [b.nom, b.courriel, b.telephone, b.numero, b.sieges.map(s => `${s.rangee}${s.numero}`).join(' ')].join(' ').toLowerCase().includes(q));

  const stat = (nom: string, valeur: string) => (
    <div style={{ background: C.carte, border: `1px solid ${C.bord}`, borderRadius: 12, padding: '14px 16px' }}>
      <div style={{ fontSize: 11, color: C.doux, textTransform: 'uppercase', letterSpacing: '0.08em' }}>{nom}</div>
      <div style={{ fontSize: 22, fontWeight: 800, marginTop: 4 }}>{valeur}</div>
    </div>
  );

  return (
    <div>
      <div>
        <p style={{ fontSize: 13, color: C.doux, margin: '0 0 18px', lineHeight: 1.5 }}>
          {donnees.courriel_actif ? '✉️ Les billets sont envoyés par votre serveur de courriels (SMTP).' : 'ℹ️ Aucun SMTP configuré : le client imprime son billet à l’écran, aucun courriel n’est envoyé.'}
        </p>
        {alertePaiement && <p style={{ fontSize: 13, color: C.ambre, lineHeight: 1.5 }}>{alertePaiement}</p>}
        {remboursements > 0 && <p style={{ fontSize: 13, color: C.rouge, fontWeight: 700 }}>💸 {remboursements} paiement(s) à rembourser (réservations annulées).</p>}
        {message && <p role="status" style={{ color: message.ok ? C.vert : C.rouge, fontSize: 13 }}>{message.texte}</p>}

        {!rep ? (
          <p style={{ color: C.doux }}>Aucune représentation. Ajoutez-en dans l’onglet « Représentations ».</p>
        ) : (
          <>
            <select aria-label="Représentation" value={rep.id} onChange={e => { setChoix(e.target.value); setAConfirmer(''); }} style={{ ...champ, width: '100%', marginBottom: 14, fontWeight: 700 }}>
              {listeReps.map(r => <option key={r.id} value={r.id}>{r.date ? dateLongue(r.date) : 'date à choisir'} {heureCourte(r.heure)} — {r.titre}</option>)}
            </select>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 10, marginBottom: 18 }}>
              {stat('Sièges réservés', rep.capacite === null ? String(vendus) : `${vendus} / ${rep.capacite}`)}
              {stat('Réservations', String(actives.length))}
              {stat('Payé', argent(encaisse).replace('Gratuit', '0 $'))}
              {stat('À recevoir', argent(aRecevoir).replace('Gratuit', '0 $'))}
            </div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', marginBottom: 14 }}>
              <input aria-label="Rechercher" placeholder="Rechercher : nom, courriel, numéro, siège…" value={recherche} onChange={e => setRecherche(e.target.value)} style={{ ...champ, flex: '1 1 220px' }} />
              <label style={{ fontSize: 13, color: C.doux, display: 'flex', gap: 6, alignItems: 'center' }}>
                <input type="checkbox" checked={voirAnnulees} onChange={e => setVoirAnnulees(e.target.checked)} /> Voir les annulées
              </label>
              <button type="button" style={bouton} onClick={charger}>↻ Actualiser</button>
            </div>

            {affichees.length === 0 && <p style={{ color: C.doux, fontSize: 14 }}>Aucune réservation.</p>}
            {affichees.map(b => {
              const annulee = b.statut === 'annulee';
              return (
                <div key={b.id} style={{ background: C.carte, border: `1px solid ${aRembourser(b) ? C.rouge : C.bord}`, borderRadius: 12, padding: 14, marginBottom: 10, opacity: annulee && !b.paye ? 0.55 : 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
                    <div style={{ minWidth: 0, overflowWrap: 'anywhere' }}>
                      <strong>{b.nom}</strong> <span style={{ color: C.doux, fontSize: 12, fontFamily: 'monospace' }}>#{b.numero}</span>
                      <div style={{ fontSize: 12, color: C.doux, marginTop: 3 }}>{b.courriel}{b.telephone ? ` · ${b.telephone}` : ''}</div>
                      {b.notes && <div style={{ fontSize: 12, color: C.doux }}>{b.notes}</div>}
                    </div>
                    <div style={{ textAlign: 'right', fontSize: 13 }}>
                      {b.total !== null && <strong>{argent(b.total)}</strong>}
                      <div style={{ color: annulee ? C.rouge : b.paye ? C.vert : C.ambre, fontWeight: 700 }}>
                        {aRembourser(b) ? 'Annulée · à rembourser' : annulee ? (b.rembourse ? 'Annulée · remboursée' : 'Annulée') : b.rembourse ? 'Remboursé' : b.attente ? '⏳ Paiement en cours'
                          : b.paye ? (b.moyen_paye ? `Payé · ${b.moyen_paye === 'paypal' ? 'PayPal' : 'Stripe'}` : 'Payé') : b.total === 0 ? 'Gratuit' : 'À payer sur place'}
                      </div>
                      {b.moyen_paye && b.montant_en_ligne != null && <div style={{ color: C.doux, fontSize: 12 }}>{argent(b.montant_en_ligne)} avec taxes</div>}
                    </div>
                  </div>
                  {aRembourser(b) && (
                    <div style={{ marginTop: 10, fontSize: 12, color: C.doux, lineHeight: 1.5 }}>
                      Remboursez le client dans votre compte {b.moyen_paye === 'paypal' ? 'PayPal' : b.moyen_paye === 'stripe' ? 'Stripe' : 'de paiement'}, puis :
                      <button type="button" style={{ ...bouton, marginLeft: 8 }}
                        onClick={() => confirmer(`r-${b.id}`, () => agir(`${b.id}/paiement`, 'PUT', { rembourse: true }, 'Marqué remboursé.'))}>
                        {aConfirmer === `r-${b.id}` ? 'Confirmer' : 'Marquer remboursé'}
                      </button>
                    </div>
                  )}
                  {!annulee && (
                    <>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', margin: '10px 0' }}>
                        {b.sieges.map(s => {
                          if (b.attente) return <span key={`${s.rangee}${s.numero}`} style={{ ...bouton, cursor: 'default' }}>{s.rangee}{s.numero}</span>;
                          const cle = `s-${b.id}-${s.rangee}${s.numero}`;
                          return (
                            <button type="button" key={cle} title="Libérer ce siège" style={{ ...bouton, borderColor: aConfirmer === cle ? C.rouge : C.bord, color: aConfirmer === cle ? C.rouge : C.texte }}
                              onClick={() => confirmer(cle, () => agir(`${b.id}/liberer`, 'PUT', { rangee: s.rangee, numero: s.numero }, `Siège ${s.rangee}${s.numero} libéré.`))}>
                              {aConfirmer === cle ? `Libérer ${s.rangee}${s.numero} ?` : `${s.rangee}${s.numero} ✕`}
                            </button>
                          );
                        })}
                      </div>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {!b.attente && <button type="button" style={bouton} onClick={() => setBillet(b)}>🖨️ Billet</button>}
                        {!b.attente && !b.moyen_paye && <button type="button" style={bouton} onClick={() => agir(`${b.id}/paiement`, 'PUT', { paye: !b.paye }, b.paye ? 'Marqué non payé.' : 'Marqué payé.')}>{b.paye ? 'Marquer non payé' : '💵 Marquer payé'}</button>}
                        {!b.attente && donnees.courriel_actif && <button type="button" style={bouton} onClick={() => agir(`${b.id}/envoyer`, 'POST', null, `Billet envoyé à ${b.courriel}.`)}>✉️ Renvoyer</button>}
                        <button type="button" style={{ ...bouton, marginLeft: 'auto', color: C.rouge }}
                          onClick={() => confirmer(`a-${b.id}`, () => agir(`${b.id}/annuler`, 'PUT', null, 'Réservation annulée, sièges libérés.'))}>
                          {aConfirmer === `a-${b.id}` ? 'Confirmer l’annulation' : 'Annuler'}
                        </button>
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </>
        )}
      </div>
      {billet && (
        <BilletSpectacle
          billet={billet} nomSalle={config.nomEntreprise} logoUrl={config.logoUrl}
          adresse={[config.adresse, config.ville, config.telephone].filter(Boolean).join(' · ')}
          lien={billet.lien} onFermer={() => setBillet(null)}
        />
      )}
    </div>
  );
}

const ONGLETS = [
  ['billets', '🎫 Billets vendus'],
  ['representations', '🎭 Représentations'],
  ['salles', '🗺️ Salles'],
  ['paiement', '💳 Paiement'],
] as const;

export default function MesBilletsSpectacle({ gestionnaireId, naviguerVers }: { gestionnaireId: number; naviguerVers: (page: string) => void }) {
  const [onglet, setOnglet] = useState<'billets' | OngletBilletterie>('billets');
  const [etatPaiement, setEtatPaiement] = useState<EtatPaiement | null>(null);
  const [version, setVersion] = useState(0); // relire les billets après un enregistrement
  const [modifie, setModifie] = useState(false);
  const [quitter, setQuitter] = useState('');

  useEffect(() => {
    if (onglet !== 'paiement') return;
    fetch(`${API}/sieges/gestion`, { headers: entetes() })
      .then(r => (r.ok ? r.json() : null))
      .then(d => setEtatPaiement(d?.paiement || null))
      .catch(() => {});
  }, [onglet, version]);

  // Avertit avant de quitter la page avec des changements non enregistrés
  const aller = (page: string) => { if (modifie && quitter !== page) setQuitter(page); else naviguerVers(page); };

  return (
    <div style={{ width: '100%', minHeight: 'calc(100vh - 96px)', background: C.bg, color: C.texte, fontFamily: "'Inter', sans-serif" }}>
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '24px 14px 40px', boxSizing: 'border-box' }}>
        <h1 style={{ fontSize: 22, margin: '0 0 14px' }}>🎫 Billets de spectacle</h1>
        <div role="tablist" style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 18 }}>
          {ONGLETS.map(([id, nom]) => (
            <button key={id} type="button" role="tab" aria-selected={onglet === id} onClick={() => { setOnglet(id); setQuitter(''); }}
              style={{ ...bouton, fontSize: 13, padding: '10px 14px', borderColor: onglet === id ? C.ambre : C.bord, color: onglet === id ? C.ambre : C.texte }}>
              {nom}
            </button>
          ))}
        </div>
        {quitter && <p role="alert" style={{ color: C.ambre, fontSize: 13 }}>Changements non enregistrés. Cliquez de nouveau sur le bouton pour quitter sans enregistrer.</p>}
        {modifie && onglet === 'billets' && <p style={{ color: C.ambre, fontSize: 13 }}>Des changements ne sont pas encore enregistrés.</p>}
        {onglet === 'billets' && <BilletsVendus key={version} gestionnaireId={gestionnaireId} />}
        <ConfigBilletterieSpectacle gestionnaireId={gestionnaireId} onglet={onglet === 'billets' ? null : onglet}
          etatPaiement={etatPaiement} aller={aller} onEnregistre={() => setVersion(v => v + 1)} onModifie={setModifie} />
      </div>
    </div>
  );
}