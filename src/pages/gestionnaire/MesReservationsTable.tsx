// CHEMIN : src/pages/gestionnaire/MesReservationsTable.tsx
// e-Vend Studio — VITRINE → « Réservations » (Réservation de table), à onglets : réservations reçues,
// horaires et capacité, réglages. Le visuel du site reste dans « Modifier mon site ».
// À l'enregistrement, la configuration est relue et SEULS les réglages de réservation sont remplacés.

import { useCallback, useEffect, useState } from 'react';
import { CLES_RESERVATION, HEURE_VALIDE, NOMS_JOURS, completerTable, enMinutes, lignesHoraires, lireConfigTable } from '../../templates/tableCommun';
import type { ConfigTable, JourHoraire, PlageHoraire } from '../../templates/tableCommun';
import { Titre, styleBouton, styleChamp } from './CadreEditeurVitrine';

const API = '/api';
const entetes = () => ({ 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token') || ''}` });

const C = { bg: '#0f0d1a', carte: '#1a1b23', bord: '#2e2f3a', texte: '#fff', doux: 'rgba(255,255,255,0.6)', ambre: '#f59e0b' };
const bouton: React.CSSProperties = { padding: '8px 12px', borderRadius: 8, border: `1px solid ${C.bord}`, background: C.carte, color: C.texte, fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' };
const champSombre: React.CSSProperties = { width: '100%', minWidth: 0, boxSizing: 'border-box', padding: '10px 12px', borderRadius: 8, border: `1px solid ${C.bord}`, background: '#fff', color: '#1a1a1a', fontSize: 15, fontFamily: 'inherit' };

const dateLongue = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString('fr-CA', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const heureAff = (h: string) => h.replace(':', 'h');

// Le site n'existe pas encore (404) = configuration de départ ; toute autre erreur bloque l'enregistrement
async function lireConfig(gestionnaireId: number): Promise<ConfigTable> {
  const r = await fetch(`${API}/studio/sites/${gestionnaireId}`, { cache: 'no-store' });
  if (!r.ok && r.status !== 404) throw new Error('lecture');
  const site = r.ok ? await r.json() : null;
  return completerTable(lireConfigTable(site?.config));
}

// ═══ RÉSERVATIONS REÇUES ══════════════════════════════════════════════════════

interface Resa { id: number; nom_client: string; email_client: string | null; telephone: string | null; nb_personnes: number; notes: string | null; statut: string; date: string; heure: string; }
interface Donnees { courriel_actif: boolean; aujourdhui: string; capacite: number; reservations: Resa[]; }

const VIDE = { date: '', heure: '', personnes: '2', nom_client: '', telephone: '', email_client: '', notes: '' };

function Recues({ naviguerVers }: { naviguerVers: (page: string) => void }) {
  const [donnees, setDonnees] = useState<Donnees | null>(null);
  const [erreur, setErreur] = useState('');
  const [message, setMessage] = useState('');
  const [periode, setPeriode] = useState<'avenir' | 'passees'>('avenir');
  const [recherche, setRecherche] = useState('');
  const [aConfirmer, setAConfirmer] = useState(0);
  const [ajout, setAjout] = useState<typeof VIDE | null>(null);
  const [depasser, setDepasser] = useState('');
  const [envoi, setEnvoi] = useState(false);

  const charger = useCallback(async () => {
    try {
      const r = await fetch(`${API}/tables/gestion`, { headers: entetes() });
      const d = await r.json().catch(() => null);
      if (r.status === 404 && d?.message) { setErreur(`${d.message} Enregistrez d’abord votre site dans « Modifier mon site ».`); return; }
      if (!r.ok) throw new Error();
      setDonnees(d);
      setErreur('');
    } catch { setErreur('Impossible de charger les réservations.'); }
  }, []);
  useEffect(() => { charger(); }, [charger]);

  const annuler = async (id: number) => {
    if (aConfirmer !== id) { setAConfirmer(id); return; }
    setAConfirmer(0);
    const r = await fetch(`${API}/tables/gestion/${id}/annuler`, { method: 'PUT', headers: entetes() }).catch(() => null);
    const d = await r?.json().catch(() => null);
    setMessage(r?.ok ? `Réservation annulée.${d?.courriel_envoye ? ' Le client a été avisé par courriel.' : ' Aucun courriel envoyé : avisez le client.'}` : d?.message || 'L’annulation a échoué.');
    charger();
  };

  const ajouter = async (e: React.FormEvent | null, forcer: boolean) => {
    e?.preventDefault();
    if (!ajout) return;
    setEnvoi(true);
    setDepasser('');
    setMessage('');
    const r = await fetch(`${API}/tables/gestion`, { method: 'POST', headers: entetes(), body: JSON.stringify({ ...ajout, personnes: Number(ajout.personnes), forcer }) }).catch(() => null);
    const d = await r?.json().catch(() => null);
    setEnvoi(false);
    if (r?.ok) { setAjout(null); setMessage('Réservation ajoutée.'); charger(); }
    else if (r?.status === 409) setDepasser(d?.message || 'Capacité dépassée.');
    else setMessage(d?.message || 'L’ajout a échoué.');
  };

  if (!donnees) {
    return <p style={{ color: C.doux, textAlign: 'center', padding: 30 }}>{erreur || 'Chargement…'}{erreur && <><br /><button type="button" style={{ ...bouton, marginTop: 10 }} onClick={charger}>Réessayer</button></>}</p>;
  }

  const q = recherche.trim().toLowerCase();
  const liste = donnees.reservations
    .filter(r => (periode === 'avenir' ? r.date >= donnees.aujourdhui : r.date < donnees.aujourdhui))
    .filter(r => !q || `${r.nom_client} ${r.telephone || ''} ${r.email_client || ''}`.toLowerCase().includes(q));
  if (periode === 'passees') liste.reverse();
  const jours = liste.reduce<{ date: string; resas: Resa[] }[]>((acc, r) => {
    const dernier = acc[acc.length - 1];
    if (dernier && dernier.date === r.date) dernier.resas.push(r); else acc.push({ date: r.date, resas: [r] });
    return acc;
  }, []);
  const saisie = (cle: keyof typeof VIDE, nom: string, type = 'text', requis = false) => (
    <label style={{ fontSize: 12, color: C.doux, minWidth: 0 }}>
      {nom}{requis ? ' *' : ''}
      <input type={type} required={requis} min={type === 'number' ? 1 : undefined} value={ajout?.[cle] || ''} onChange={e => { const v = e.target.value; setDepasser(''); setAjout(a => (a ? { ...a, [cle]: v } : a)); }} style={{ ...champSombre, marginTop: 4 }} />
    </label>
  );

  return (
    <div>
      {!donnees.courriel_actif && (
        <p style={{ color: C.ambre, fontSize: 13, lineHeight: 1.5 }}>
          📮 Aucun courriel n’est envoyé à vos clients tant que votre serveur SMTP n’est pas configuré.{' '}
          <button type="button" style={{ ...bouton, marginLeft: 6 }} onClick={() => naviguerVers('vitrine-smtp')}>Configurer</button>
        </p>
      )}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12, alignItems: 'center' }}>
        {([['avenir', 'À venir'], ['passees', 'Passées (30 jours)']] as const).map(([id, nom]) => (
          <button key={id} type="button" style={{ ...bouton, borderColor: periode === id ? C.ambre : C.bord, color: periode === id ? C.ambre : C.texte }} onClick={() => setPeriode(id)}>{nom}</button>
        ))}
        <button type="button" style={bouton} onClick={charger}>↻ Actualiser</button>
        <button type="button" style={{ ...bouton, background: C.ambre, color: '#111', borderColor: C.ambre }} onClick={() => { setAjout(ajout ? null : { ...VIDE, date: donnees.aujourdhui }); setDepasser(''); }}>
          {ajout ? '✕ Fermer' : '+ Réservation téléphonique'}
        </button>
      </div>
      {ajout && (
        <form onSubmit={e => ajouter(e, false)} style={{ background: C.carte, border: `1px solid ${C.bord}`, borderRadius: 12, padding: 14, marginBottom: 14 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10 }}>
            {saisie('date', 'Date', 'date', true)}
            {saisie('heure', 'Heure', 'time', true)}
            {saisie('personnes', 'Personnes', 'number', true)}
            {saisie('nom_client', 'Nom', 'text', true)}
            {saisie('telephone', 'Téléphone', 'tel')}
            {saisie('email_client', 'Courriel', 'email')}
            {saisie('notes', 'Notes')}
          </div>
          {depasser && (
            <p role="alert" style={{ color: C.ambre, fontSize: 13 }}>
              ⚠️ {depasser} <button type="button" style={{ ...bouton, marginLeft: 6 }} disabled={envoi} onClick={() => ajouter(null, true)}>Ajouter quand même</button>
            </p>
          )}
          <button type="submit" disabled={envoi} style={{ ...bouton, marginTop: 12, padding: '10px 18px' }}>{envoi ? 'Ajout…' : 'Ajouter la réservation'}</button>
        </form>
      )}
      {message && <p role="status" style={{ fontSize: 13, color: C.ambre }}>{message}</p>}
      <input type="search" placeholder="Rechercher un nom, un téléphone, un courriel" aria-label="Rechercher" value={recherche} onChange={e => setRecherche(e.target.value)} style={{ ...champSombre, marginBottom: 14 }} />
      {!jours.length && <p style={{ color: C.doux, textAlign: 'center', padding: 24 }}>Aucune réservation.</p>}
      {jours.map(j => {
        const actives = j.resas.filter(r => r.statut !== 'annulee');
        return (
          <section key={j.date} style={{ marginBottom: 20 }}>
            <h2 style={{ fontSize: 15, margin: '0 0 8px', textTransform: 'capitalize' }}>
              {dateLongue(j.date)} <span style={{ color: C.doux, fontWeight: 400, textTransform: 'none' }}>— {actives.length} réservation{actives.length > 1 ? 's' : ''}, {actives.reduce((s, r) => s + (r.nb_personnes || 1), 0)} personne(s)</span>
            </h2>
            <div style={{ display: 'grid', gap: 8 }}>
              {j.resas.map(r => {
                const annulee = r.statut === 'annulee';
                return (
                  <div key={r.id} style={{ background: C.carte, border: `1px solid ${C.bord}`, borderRadius: 12, padding: 12, display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', opacity: annulee ? 0.5 : 1 }}>
                    <strong style={{ fontSize: 17, color: C.ambre, minWidth: 58 }}>{heureAff(r.heure)}</strong>
                    <div style={{ flex: '1 1 200px', minWidth: 0, overflowWrap: 'anywhere' }}>
                      <div style={{ fontWeight: 700, textDecoration: annulee ? 'line-through' : 'none' }}>{r.nom_client} · {r.nb_personnes} pers.</div>
                      <div style={{ fontSize: 12, color: C.doux }}>{[r.telephone, r.email_client].filter(Boolean).join(' · ')}</div>
                      {r.notes && <div style={{ fontSize: 12, color: C.doux }}>📝 {r.notes}</div>}
                    </div>
                    {annulee ? <span style={{ fontSize: 12, color: '#f87171' }}>Annulée</span> : (
                      <button type="button" style={{ ...bouton, color: '#f87171' }} onClick={() => annuler(r.id)}>{aConfirmer === r.id ? 'Confirmer l’annulation' : 'Annuler'}</button>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}

// ═══ HORAIRES, CAPACITÉ ET RÉGLAGES ═══════════════════════════════════════════

type Maj = <K extends keyof ConfigTable>(champ: K, valeur: ConfigTable[K]) => void;

const PLAGE: PlageHoraire = { ouverture: '17:30', derniere: '20:30', fermeture: '22:00' };

// Message si une plage ne peut pas fonctionner
function probleme(horaires: JourHoraire[]): string {
  for (let i = 0; i < horaires.length; i++) {
    if (!horaires[i].ouvert) continue;
    if (!horaires[i].plages.length) return `${NOMS_JOURS[i]} : ajoutez au moins une plage ou fermez la journée.`;
    for (const p of horaires[i].plages) {
      if (![p.ouverture, p.derniere, p.fermeture].every(h => HEURE_VALIDE.test(h))) return `${NOMS_JOURS[i]} : remplissez les trois heures.`;
      if (enMinutes(p.derniere) < enMinutes(p.ouverture)) return `${NOMS_JOURS[i]} : la dernière réservation est avant l’ouverture.`;
    }
  }
  return '';
}

function Nombre({ nom, valeur, min, max, onChange }: { nom: string; valeur: number; min: number; max: number; onChange: (n: number) => void }) {
  const [texte, setTexte] = useState(String(valeur));
  useEffect(() => { setTexte(String(valeur)); }, [valeur]);
  return (
    <label style={{ display: 'block', marginBottom: 12, fontSize: 12, fontWeight: 700 }}>
      {nom}
      <input type="number" min={min} max={max} value={texte} style={{ ...styleChamp, marginTop: 5 }}
        onChange={e => { setTexte(e.target.value); const n = Math.floor(Number(e.target.value)); if (e.target.value !== '' && n >= min && n <= max) onChange(n); }}
        onBlur={() => setTexte(String(valeur))} />
    </label>
  );
}

function Horaires({ config, maj }: { config: ConfigTable; maj: Maj }) {
  const [date, setDate] = useState('');
  const changer = (i: number, j: JourHoraire) => maj('horaires', config.horaires.map((x, n) => (n === i ? j : x)));
  const heure = (i: number, k: number, cle: keyof PlageHoraire, nom: string) => (
    <label style={{ fontSize: 11, color: '#666', minWidth: 0 }}>
      {nom}
      <input type="time" value={config.horaires[i].plages[k][cle]} aria-label={`${NOMS_JOURS[i]} : ${nom}`} style={{ ...styleChamp, marginTop: 3, padding: '8px 6px', minWidth: 0 }}
        onChange={e => changer(i, { ...config.horaires[i], plages: config.horaires[i].plages.map((p, n) => (n === k ? { ...p, [cle]: e.target.value } : p)) })} />
    </label>
  );
  const apercu = lignesHoraires(config.horaires);
  return (
    <>
      <Titre>Heures de réservation</Titre>
      <p style={{ fontSize: 12, color: '#666', lineHeight: 1.5 }}>Le site offre une heure aux 30 minutes, de l’ouverture à la dernière réservation. La section « Heures d’ouverture » affiche l’ouverture et la fermeture.</p>
      {config.horaires.map((j, i) => (
        <div key={i} style={{ background: '#f7f7f5', borderRadius: 10, padding: 10, marginBottom: 8 }}>
          <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 14, fontWeight: 700 }}>
            <input type="checkbox" checked={j.ouvert} onChange={e => changer(i, { ouvert: e.target.checked, plages: j.plages.length ? j.plages : [{ ...PLAGE }] })} />
            {NOMS_JOURS[i]} <span style={{ fontWeight: 400, color: '#888', fontSize: 12 }}>{j.ouvert ? 'ouvert' : 'fermé'}</span>
          </label>
          {j.ouvert && j.plages.map((_, k) => (
            <div key={k} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(105px, 1fr))', gap: 8, marginTop: 8, alignItems: 'end' }}>
              {heure(i, k, 'ouverture', 'Ouverture')}
              {heure(i, k, 'derniere', 'Dernière réservation')}
              {heure(i, k, 'fermeture', 'Fermeture')}
              {j.plages.length > 1 && <button type="button" style={{ ...styleBouton, color: '#dc2626' }} onClick={() => changer(i, { ...j, plages: j.plages.filter((__, n) => n !== k) })}>Retirer</button>}
            </div>
          ))}
          {j.ouvert && j.plages.length < 2 && (
            <button type="button" style={{ ...styleBouton, marginTop: 8 }} onClick={() => changer(i, { ...j, plages: [{ ouverture: '11:30', derniere: '13:30', fermeture: '14:30' }, ...j.plages] })}>+ Ajouter un service du midi</button>
          )}
        </div>
      ))}
      <p style={{ fontSize: 12, color: '#666' }}>Affiché sur le site : {apercu.length ? apercu.map(l => `${l.jour} ${l.heure}`).join(' | ') : 'rien (tout est fermé)'}</p>

      <Titre>Dates de fermeture</Titre>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
        <input type="date" value={date} aria-label="Date de fermeture" onChange={e => setDate(e.target.value)} style={{ ...styleChamp, width: 'auto' }} />
        <button type="button" style={styleBouton} disabled={!date || config.fermetures.includes(date)} onClick={() => { maj('fermetures', [...config.fermetures, date].sort()); setDate(''); }}>Ajouter</button>
      </div>
      {config.fermetures.map(d => (
        <div key={d} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, fontSize: 13, marginBottom: 6 }}>
          <span>{dateLongue(d)}</span>
          <button type="button" style={{ ...styleBouton, color: '#dc2626' }} onClick={() => maj('fermetures', config.fermetures.filter(x => x !== d))}>Retirer</button>
        </div>
      ))}
      <p style={{ fontSize: 12, color: '#666' }}>Les réservations déjà reçues à ces dates ne sont pas annulées.</p>

      <Titre>Capacité</Titre>
      <Nombre nom="Capacité totale (personnes en même temps)" valeur={config.capacite} min={1} max={5000} onChange={n => maj('capacite', n)} />
      <Nombre nom="Durée d’un repas (minutes)" valeur={config.dureeRepas} min={15} max={480} onChange={n => maj('dureeRepas', n)} />
      <Nombre nom="Délai minimum avant une réservation (heures)" valeur={config.delaiHeures} min={0} max={720} onChange={n => maj('delaiHeures', n)} />
      <Nombre nom="Taille minimale d’un groupe" valeur={config.groupeMin} min={1} max={100} onChange={n => maj('groupeMin', n)} />
      <Nombre nom="Taille maximale d’un groupe" valeur={config.groupeMax} min={1} max={100} onChange={n => maj('groupeMax', n)} />
    </>
  );
}

function Reglages({ config, maj }: { config: ConfigTable; maj: Maj }) {
  return (
    <>
      <Titre>Message de confirmation</Titre>
      <textarea rows={4} maxLength={600} aria-label="Message de confirmation" value={config.messageConfirmation} onChange={e => maj('messageConfirmation', e.target.value)} style={{ ...styleChamp, resize: 'vertical' }} />
      <p style={{ fontSize: 12, color: '#666', lineHeight: 1.5 }}>Affiché au client après sa réservation. La phrase sur le courriel s’ajoute seulement quand un courriel est envoyé.</p>
    </>
  );
}

// ═══ PAGE ═════════════════════════════════════════════════════════════════════

const ONGLETS = [['recues', '📋 Réservations reçues'], ['horaires', '🕑 Horaires et capacité'], ['reglages', '⚙️ Réglages']] as const;

export default function MesReservationsTable({ gestionnaireId, naviguerVers }: { gestionnaireId: number; naviguerVers: (page: string) => void }) {
  const [onglet, setOnglet] = useState<'recues' | 'horaires' | 'reglages'>('recues');
  const [config, setConfig] = useState<ConfigTable | null>(null);
  const [erreur, setErreur] = useState('');
  const [modifie, setModifie] = useState(false);
  const [envoi, setEnvoi] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; texte: string } | null>(null);
  const [quitter, setQuitter] = useState('');
  const [version, setVersion] = useState(0); // relire les réservations après un enregistrement

  const charger = useCallback(() => {
    setErreur('');
    lireConfig(gestionnaireId).then(setConfig).catch(() => setErreur('Impossible de charger vos réglages. Rien n’a été modifié.'));
  }, [gestionnaireId]);
  useEffect(() => { charger(); }, [charger]);

  useEffect(() => {
    if (!modifie) return;
    const avertir = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', avertir);
    return () => window.removeEventListener('beforeunload', avertir);
  }, [modifie]);

  const maj: Maj = (champ, valeur) => {
    setConfig(c => (c ? { ...c, [champ]: valeur } : c));
    setModifie(true);
    setMessage(null);
  };

  const enregistrer = async () => {
    if (!config) return;
    const souci = probleme(config.horaires) || (config.groupeMax < config.groupeMin ? 'La taille maximale d’un groupe est plus petite que la minimale.' : '');
    if (souci) { setMessage({ ok: false, texte: souci }); return; }
    setEnvoi(true);
    setMessage(null);
    try {
      const reservationTable: any = { ...(await lireConfig(gestionnaireId)) };
      CLES_RESERVATION.forEach(cle => { reservationTable[cle] = config[cle]; });
      const r = await fetch(`${API}/studio/sites/${gestionnaireId}/config`, {
        method: 'PUT', headers: entetes(), body: JSON.stringify({ config: { reservationTable }, template_id: 'reservation-restaurant' }),
      });
      if (!r.ok) throw new Error((await r.json().catch(() => null))?.message || '');
      setModifie(false);
      setMessage({ ok: true, texte: '✓ Enregistré' });
      setVersion(v => v + 1);
    } catch (e) {
      setMessage({ ok: false, texte: (e instanceof Error && e.message !== 'lecture' && e.message) || 'L’enregistrement a échoué. Réessayez.' });
    }
    setEnvoi(false);
  };

  // Avertit avant de quitter la page avec des changements non enregistrés
  const aller = (page: string) => { if (modifie && quitter !== page) setQuitter(page); else naviguerVers(page); };

  return (
    <div style={{ width: '100%', minHeight: 'calc(100vh - 96px)', background: C.bg, color: C.texte, fontFamily: "'Inter', sans-serif" }}>
      <div style={{ maxWidth: 1000, margin: '0 auto', padding: '24px 14px 40px', boxSizing: 'border-box' }}>
        <h1 style={{ fontSize: 22, margin: '0 0 14px' }}>📅 Réservations</h1>
        <div role="tablist" style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 18 }}>
          {ONGLETS.map(([id, nom]) => (
            <button key={id} type="button" role="tab" aria-selected={onglet === id} onClick={() => { setOnglet(id); setQuitter(''); }}
              style={{ ...bouton, fontSize: 13, padding: '10px 14px', borderColor: onglet === id ? C.ambre : C.bord, color: onglet === id ? C.ambre : C.texte }}>
              {nom}
            </button>
          ))}
        </div>
        {quitter && <p role="alert" style={{ color: C.ambre, fontSize: 13 }}>Changements non enregistrés. Cliquez de nouveau sur le bouton pour quitter sans enregistrer.</p>}
        {modifie && onglet === 'recues' && <p style={{ color: C.ambre, fontSize: 13 }}>Des changements ne sont pas encore enregistrés.</p>}
        {onglet === 'recues' ? <Recues key={version} naviguerVers={aller} /> : !config ? (
          <p style={{ color: C.doux, textAlign: 'center', padding: 30 }}>{erreur || 'Chargement…'}{erreur && <><br /><button type="button" style={{ ...bouton, marginTop: 10 }} onClick={charger}>Réessayer</button></>}</p>
        ) : (
          <div style={{ maxWidth: 760, background: '#fff', color: '#1a1a1a', borderRadius: 14, padding: '2px 16px 16px' }}>
            {onglet === 'horaires' ? <Horaires config={config} maj={maj} /> : <Reglages config={config} maj={maj} />}
            <div style={{ position: 'sticky', bottom: 0, background: '#fff', borderTop: '1px solid #eee', padding: '12px 0 2px', marginTop: 16, display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
              <button type="button" disabled={envoi || !modifie} onClick={enregistrer} style={{ ...styleBouton, border: 'none', color: '#fff', background: modifie ? '#a8873f' : '#bbb', padding: '11px 22px', fontSize: 14 }}>
                {envoi ? 'Enregistrement…' : 'Enregistrer'}
              </button>
              {message && <span role="status" style={{ fontSize: 13, color: message.ok ? '#16a34a' : '#dc2626' }}>{message.texte}</span>}
              {!message && modifie && <span style={{ fontSize: 12, color: '#b45309' }}>Modifications non enregistrées</span>}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}