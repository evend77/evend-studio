// CHEMIN : src/pages/gestionnaire/MesRendezVous.tsx
// e-Vend Studio — VITRINE → « Rendez-vous » (Prise de rendez-vous), à onglets : rendez-vous reçus, services,
// équipe, horaires et réglages. Le visuel du site reste dans « Modifier mon site ».
// À l'enregistrement, la configuration est relue et SEULS les réglages de rendez-vous sont remplacés.

import { useCallback, useEffect, useState } from 'react';
import { CLES_RDV, HEURE_VALIDE, NOMS_JOURS, completerRdv, dureeTexte, enMinutes, lireConfigRdv, nouvelId } from '../../templates/rdvCommun';
import type { ConfigRdv, Employe, JourHoraire, PlageHoraire, ServiceRdv } from '../../templates/rdvCommun';
import { Titre, styleBouton, styleChamp } from './CadreEditeurVitrine';

const API = '/api';
const entetes = () => ({ 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token') || ''}` });

const C = { bg: '#0f0d1a', carte: '#1a1b23', bord: '#2e2f3a', texte: '#fff', doux: 'rgba(255,255,255,0.6)', ambre: '#f59e0b' };
const bouton: React.CSSProperties = { padding: '8px 12px', borderRadius: 8, border: `1px solid ${C.bord}`, background: C.carte, color: C.texte, fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' };
const champSombre: React.CSSProperties = { width: '100%', minWidth: 0, boxSizing: 'border-box', padding: '10px 12px', borderRadius: 8, border: `1px solid ${C.bord}`, background: '#fff', color: '#1a1a1a', fontSize: 15, fontFamily: 'inherit' };

const dateLongue = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString('fr-CA', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const heureAff = (h: string) => h.replace(':', 'h');

// Le site n'existe pas encore (404) = configuration de départ ; toute autre erreur bloque l'enregistrement
async function lireConfig(gestionnaireId: number): Promise<ConfigRdv> {
  const r = await fetch(`${API}/studio/sites/${gestionnaireId}`, { cache: 'no-store' });
  if (!r.ok && r.status !== 404) throw new Error('lecture');
  const site = r.ok ? await r.json() : null;
  return completerRdv(lireConfigRdv(site?.config));
}

// ═══ RENDEZ-VOUS REÇUS ════════════════════════════════════════════════════════

interface Rdv { id: number; nom_client: string; email_client: string | null; telephone: string | null; notes: string | null; statut: string; objet_reserve: string | null; employe_id: string | null; employe_nom: string | null; service_id: string | null; date: string; heure: string; heure_fin: string | null; }
interface Donnees { courriel_actif: boolean; aujourdhui: string; services: { id: string; nom: string; duree: number }[]; equipe: { id: string; nom: string }[]; rendez_vous: Rdv[]; }

const VIDE = { service: '', employe: '', date: '', heure: '', nom_client: '', telephone: '', email_client: '', notes: '' };

function Recus({ naviguerVers }: { naviguerVers: (page: string) => void }) {
  const [donnees, setDonnees] = useState<Donnees | null>(null);
  const [erreur, setErreur] = useState('');
  const [message, setMessage] = useState('');
  const [periode, setPeriode] = useState<'avenir' | 'passees'>('avenir');
  const [recherche, setRecherche] = useState('');
  const [personne, setPersonne] = useState('');
  const [aConfirmer, setAConfirmer] = useState(0);
  const [ajout, setAjout] = useState<typeof VIDE | null>(null);
  const [depasser, setDepasser] = useState('');
  const [envoi, setEnvoi] = useState(false);

  const charger = useCallback(async () => {
    try {
      const r = await fetch(`${API}/rendez-vous/gestion`, { headers: entetes() });
      const d = await r.json().catch(() => null);
      if (r.status === 404 && d?.message) { setErreur(`${d.message} Enregistrez d’abord votre site dans « Modifier mon site ».`); return; }
      if (!r.ok) throw new Error();
      setDonnees(d);
      setErreur('');
    } catch { setErreur('Impossible de charger les rendez-vous.'); }
  }, []);
  useEffect(() => { charger(); }, [charger]);

  const annuler = async (id: number) => {
    if (aConfirmer !== id) { setAConfirmer(id); return; }
    setAConfirmer(0);
    const r = await fetch(`${API}/rendez-vous/gestion/${id}/annuler`, { method: 'PUT', headers: entetes() }).catch(() => null);
    const d = await r?.json().catch(() => null);
    setMessage(r?.ok ? `Rendez-vous annulé.${d?.courriel_envoye ? ' Le client a été avisé par courriel.' : ' Aucun courriel envoyé : avisez le client.'}` : d?.message || 'L’annulation a échoué.');
    charger();
  };

  const ajouter = async (e: React.FormEvent | null, forcer: boolean) => {
    e?.preventDefault();
    if (!ajout) return;
    setEnvoi(true);
    setDepasser('');
    setMessage('');
    const r = await fetch(`${API}/rendez-vous/gestion`, { method: 'POST', headers: entetes(), body: JSON.stringify({ ...ajout, forcer }) }).catch(() => null);
    const d = await r?.json().catch(() => null);
    setEnvoi(false);
    if (r?.ok) { setAjout(null); setMessage('Rendez-vous ajouté.'); charger(); }
    else if (r?.status === 409) setDepasser(d?.message || 'Cette heure est déjà prise.');
    else setMessage(d?.message || 'L’ajout a échoué.');
  };

  if (!donnees) {
    return <p style={{ color: C.doux, textAlign: 'center', padding: 30 }}>{erreur || 'Chargement…'}{erreur && <><br /><button type="button" style={{ ...bouton, marginTop: 10 }} onClick={charger}>Réessayer</button></>}</p>;
  }

  const q = recherche.trim().toLowerCase();
  const liste = donnees.rendez_vous
    .filter(r => (periode === 'avenir' ? r.date >= donnees.aujourdhui : r.date < donnees.aujourdhui))
    .filter(r => !personne || r.employe_id === personne)
    .filter(r => !q || `${r.nom_client} ${r.telephone || ''} ${r.email_client || ''}`.toLowerCase().includes(q));
  if (periode === 'passees') liste.reverse();
  const jours = liste.reduce<{ date: string; rdv: Rdv[] }[]>((acc, r) => {
    const dernier = acc[acc.length - 1];
    if (dernier && dernier.date === r.date) dernier.rdv.push(r); else acc.push({ date: r.date, rdv: [r] });
    return acc;
  }, []);
  const changer = (cle: keyof typeof VIDE) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => { const v = e.target.value; setDepasser(''); setAjout(a => (a ? { ...a, [cle]: v } : a)); };
  const saisie = (cle: keyof typeof VIDE, nom: string, type = 'text', requis = false) => (
    <label style={{ fontSize: 12, color: C.doux, minWidth: 0 }}>
      {nom}{requis ? ' *' : ''}
      <input type={type} required={requis} value={ajout?.[cle] || ''} onChange={changer(cle)} style={{ ...champSombre, marginTop: 4 }} />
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
        {([['avenir', 'À venir'], ['passees', 'Passés (30 jours)']] as const).map(([id, nom]) => (
          <button key={id} type="button" style={{ ...bouton, borderColor: periode === id ? C.ambre : C.bord, color: periode === id ? C.ambre : C.texte }} onClick={() => setPeriode(id)}>{nom}</button>
        ))}
        <button type="button" style={bouton} onClick={charger}>↻ Actualiser</button>
        <button type="button" style={{ ...bouton, background: C.ambre, color: '#111', borderColor: C.ambre }} onClick={() => { setAjout(ajout ? null : { ...VIDE, date: donnees.aujourdhui }); setDepasser(''); }}>
          {ajout ? '✕ Fermer' : '+ Rendez-vous téléphonique'}
        </button>
      </div>
      {ajout && (
        <form onSubmit={e => ajouter(e, false)} style={{ background: C.carte, border: `1px solid ${C.bord}`, borderRadius: 12, padding: 14, marginBottom: 14 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10 }}>
            <label style={{ fontSize: 12, color: C.doux, minWidth: 0 }}>
              Service *
              <select required value={ajout.service} onChange={changer('service')} style={{ ...champSombre, marginTop: 4 }}>
                <option value="">Choisir…</option>
                {donnees.services.map(x => <option key={x.id} value={x.id}>{x.nom} — {dureeTexte(x.duree)}</option>)}
              </select>
            </label>
            {donnees.equipe.length > 0 && (
              <label style={{ fontSize: 12, color: C.doux, minWidth: 0 }}>
                Avec
                <select value={ajout.employe} onChange={changer('employe')} style={{ ...champSombre, marginTop: 4 }}>
                  <option value="">Peu importe</option>
                  {donnees.equipe.map(x => <option key={x.id} value={x.id}>{x.nom}</option>)}
                </select>
              </label>
            )}
            {saisie('date', 'Date', 'date', true)}
            {saisie('heure', 'Heure', 'time', true)}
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
          <button type="submit" disabled={envoi} style={{ ...bouton, marginTop: 12, padding: '10px 18px' }}>{envoi ? 'Ajout…' : 'Ajouter le rendez-vous'}</button>
        </form>
      )}
      {message && <p role="status" style={{ fontSize: 13, color: C.ambre }}>{message}</p>}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
        <input type="search" placeholder="Rechercher un nom, un téléphone, un courriel" aria-label="Rechercher" value={recherche} onChange={e => setRecherche(e.target.value)} style={{ ...champSombre, flex: '1 1 220px', width: 'auto' }} />
        {donnees.equipe.length > 0 && (
          <select aria-label="Filtrer par personne" value={personne} onChange={e => setPersonne(e.target.value)} style={{ ...champSombre, width: 'auto', flex: '0 1 200px' }}>
            <option value="">Toute l’équipe</option>
            {donnees.equipe.map(x => <option key={x.id} value={x.id}>{x.nom}</option>)}
          </select>
        )}
      </div>
      {!jours.length && <p style={{ color: C.doux, textAlign: 'center', padding: 24 }}>Aucun rendez-vous.</p>}
      {jours.map(j => (
        <section key={j.date} style={{ marginBottom: 20 }}>
          <h2 style={{ fontSize: 15, margin: '0 0 8px', textTransform: 'capitalize' }}>
            {dateLongue(j.date)} <span style={{ color: C.doux, fontWeight: 400, textTransform: 'none' }}>— {j.rdv.filter(r => r.statut !== 'annulee').length} rendez-vous</span>
          </h2>
          <div style={{ display: 'grid', gap: 8 }}>
            {j.rdv.map(r => {
              const annule = r.statut === 'annulee';
              return (
                <div key={r.id} style={{ background: C.carte, border: `1px solid ${C.bord}`, borderRadius: 12, padding: 12, display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', opacity: annule ? 0.5 : 1 }}>
                  <div style={{ minWidth: 70 }}>
                    <strong style={{ fontSize: 17, color: C.ambre }}>{heureAff(r.heure)}</strong>
                    {r.heure_fin && <div style={{ fontSize: 11, color: C.doux }}>à {heureAff(r.heure_fin)}</div>}
                  </div>
                  <div style={{ flex: '1 1 200px', minWidth: 0, overflowWrap: 'anywhere' }}>
                    <div style={{ fontWeight: 700, textDecoration: annule ? 'line-through' : 'none' }}>{r.nom_client}</div>
                    <div style={{ fontSize: 13 }}>{(() => { const x = donnees.services.find(v => v.id === r.service_id); return x ? `${x.nom}${r.employe_nom ? ` avec ${r.employe_nom}` : ''}` : r.objet_reserve; })()}</div>
                    <div style={{ fontSize: 12, color: C.doux }}>{[r.telephone, r.email_client].filter(Boolean).join(' · ')}</div>
                    {r.notes && <div style={{ fontSize: 12, color: C.doux }}>📝 {r.notes}</div>}
                  </div>
                  {annule ? <span style={{ fontSize: 12, color: '#f87171' }}>Annulé</span> : (
                    <button type="button" style={{ ...bouton, color: '#f87171' }} onClick={() => annuler(r.id)}>{aConfirmer === r.id ? 'Confirmer l’annulation' : 'Annuler'}</button>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}

// ═══ SERVICES, ÉQUIPE, HORAIRES ET RÉGLAGES ═══════════════════════════════════

type Maj = <K extends keyof ConfigRdv>(champ: K, valeur: ConfigRdv[K]) => void;

const PLAGE: PlageHoraire = { de: '09:00', a: '17:00' };
const carte: React.CSSProperties = { background: '#f7f7f5', borderRadius: 10, padding: 10, marginBottom: 8 };
const etiquette: React.CSSProperties = { display: 'block', fontSize: 12, fontWeight: 700, minWidth: 0 };
const retirer: React.CSSProperties = { ...styleBouton, color: '#dc2626' };

// Message si un réglage ne peut pas fonctionner
function probleme(c: ConfigRdv): string {
  if (!c.services.length) return 'Ajoutez au moins un service.';
  if (c.services.some(s => !s.nom.trim())) return 'Chaque service doit avoir un nom.';
  if (c.equipe.some(e => !e.nom.trim())) return 'Chaque personne de l’équipe doit avoir un nom.';
  for (let i = 0; i < c.horaires.length; i++) {
    const j = c.horaires[i];
    if (!j.ouvert) continue;
    if (!j.plages.length) return `${NOMS_JOURS[i]} : ajoutez au moins une plage ou fermez la journée.`;
    for (const p of j.plages) {
      if (!HEURE_VALIDE.test(p.de) || !HEURE_VALIDE.test(p.a)) return `${NOMS_JOURS[i]} : remplissez les deux heures.`;
      if (enMinutes(p.a) <= enMinutes(p.de)) return `${NOMS_JOURS[i]} : la fin doit être après le début.`;
    }
  }
  if (c.lienExterne.trim() && !/^(https?:\/\/)?[^\s]+\.[^\s]+$/i.test(c.lienExterne.trim())) return 'Le lien externe n’est pas une adresse valide.';
  return '';
}

function Nombre({ nom, valeur, min, max, onChange }: { nom: string; valeur: number; min: number; max: number; onChange: (n: number) => void }) {
  const [texte, setTexte] = useState(String(valeur));
  useEffect(() => { setTexte(String(valeur)); }, [valeur]);
  return (
    <label style={{ ...etiquette, marginBottom: 12 }}>
      {nom}
      <input type="number" min={min} max={max} value={texte} style={{ ...styleChamp, marginTop: 5 }}
        onChange={e => { setTexte(e.target.value); const n = Math.floor(Number(e.target.value)); if (e.target.value !== '' && n >= min && n <= max) onChange(n); }}
        onBlur={() => setTexte(String(valeur))} />
    </label>
  );
}

function Services({ config, maj }: { config: ConfigRdv; maj: Maj }) {
  const changer = (id: string, m: Partial<ServiceRdv>) => maj('services', config.services.map(s => (s.id === id ? { ...s, ...m } : s)));
  return (
    <>
      <Titre>Services offerts</Titre>
      {config.services.map(s => (
        <div key={s.id} style={carte}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 8 }}>
            <label style={etiquette}>Nom<input value={s.nom} maxLength={80} onChange={e => changer(s.id, { nom: e.target.value })} style={{ ...styleChamp, marginTop: 4 }} /></label>
            <label style={etiquette}>Prix affiché<input value={s.prix} maxLength={30} onChange={e => changer(s.id, { prix: e.target.value })} style={{ ...styleChamp, marginTop: 4 }} /></label>
            <Nombre nom="Durée (minutes)" valeur={s.duree} min={5} max={720} onChange={n => changer(s.id, { duree: n })} />
          </div>
          <label style={etiquette}>Description<textarea rows={2} value={s.desc} maxLength={300} onChange={e => changer(s.id, { desc: e.target.value })} style={{ ...styleChamp, marginTop: 4, resize: 'vertical' }} /></label>
          <button type="button" style={{ ...retirer, marginTop: 8 }} onClick={() => maj('services', config.services.filter(x => x.id !== s.id))}>Retirer ce service</button>
        </div>
      ))}
      {config.services.length < 40 && (
        <button type="button" style={styleBouton} onClick={() => maj('services', [...config.services, { id: nouvelId(), nom: '', prix: '', duree: 60, desc: '' }])}>+ Ajouter un service</button>
      )}
    </>
  );
}

function Dates({ nom, dates, onChange }: { nom: string; dates: string[]; onChange: (d: string[]) => void }) {
  const [date, setDate] = useState('');
  return (
    <>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
        <input type="date" value={date} aria-label={nom} onChange={e => setDate(e.target.value)} style={{ ...styleChamp, width: 'auto' }} />
        <button type="button" style={styleBouton} disabled={!date || dates.includes(date)} onClick={() => { onChange([...dates, date].sort()); setDate(''); }}>Ajouter</button>
      </div>
      {dates.map(d => (
        <div key={d} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, fontSize: 13, marginBottom: 6 }}>
          <span>{dateLongue(d)}</span>
          <button type="button" style={retirer} onClick={() => onChange(dates.filter(x => x !== d))}>Retirer</button>
        </div>
      ))}
    </>
  );
}

function Equipe({ config, maj }: { config: ConfigRdv; maj: Maj }) {
  const changer = (id: string, m: Partial<Employe>) => maj('equipe', config.equipe.map(e => (e.id === id ? { ...e, ...m } : e)));
  return (
    <>
      <Titre>Équipe</Titre>
      <p style={{ fontSize: 12, color: '#666', lineHeight: 1.5 }}>Inscrivez les personnes que le client peut choisir. Elles suivent les horaires de l’entreprise. Sans personne inscrite, aucun choix n’apparaît sur le site.</p>
      {config.equipe.map(e => (
        <div key={e.id} style={carte}>
          <label style={etiquette}>Nom<input value={e.nom} maxLength={60} onChange={x => changer(e.id, { nom: x.target.value })} style={{ ...styleChamp, marginTop: 4 }} /></label>
          <p style={{ fontSize: 12, fontWeight: 700, margin: '10px 0 6px' }}>Congé chaque semaine</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, fontSize: 13 }}>
            {NOMS_JOURS.map((j, i) => (
              <label key={j} style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
                <input type="checkbox" checked={e.joursConge.includes(i)} onChange={x => changer(e.id, { joursConge: x.target.checked ? [...e.joursConge, i] : e.joursConge.filter(n => n !== i) })} />{j}
              </label>
            ))}
          </div>
          <p style={{ fontSize: 12, fontWeight: 700, margin: '10px 0 6px' }}>Dates de congé (vacances, maladie…)</p>
          <Dates nom={`Congé de ${e.nom || 'la personne'}`} dates={e.conges} onChange={d => changer(e.id, { conges: d })} />
          <button type="button" style={{ ...retirer, marginTop: 6 }} onClick={() => maj('equipe', config.equipe.filter(x => x.id !== e.id))}>Retirer cette personne</button>
        </div>
      ))}
      {config.equipe.length < 30 && (
        <button type="button" style={styleBouton} onClick={() => maj('equipe', [...config.equipe, { id: nouvelId(), nom: '', joursConge: [], conges: [] }])}>+ Ajouter une personne</button>
      )}
      <p style={{ fontSize: 12, color: '#666', lineHeight: 1.5 }}>Un congé ajouté n’annule pas les rendez-vous déjà pris : vérifiez-les dans « Rendez-vous reçus ».</p>
    </>
  );
}

function Horaires({ config, maj }: { config: ConfigRdv; maj: Maj }) {
  const changer = (i: number, j: JourHoraire) => maj('horaires', config.horaires.map((x, n) => (n === i ? j : x)));
  const heure = (i: number, k: number, cle: keyof PlageHoraire, nom: string) => (
    <label style={{ fontSize: 11, color: '#666', minWidth: 0 }}>
      {nom}
      <input type="time" value={config.horaires[i].plages[k][cle]} aria-label={`${NOMS_JOURS[i]} : ${nom}`} style={{ ...styleChamp, marginTop: 3, padding: '8px 6px', minWidth: 0 }}
        onChange={e => changer(i, { ...config.horaires[i], plages: config.horaires[i].plages.map((p, n) => (n === k ? { ...p, [cle]: e.target.value } : p)) })} />
    </label>
  );
  return (
    <>
      <Titre>Heures de travail</Titre>
      <p style={{ fontSize: 12, color: '#666', lineHeight: 1.5 }}>Le site offre une heure aux 30 minutes. Le service doit se terminer avant la fin de la plage.</p>
      {config.horaires.map((j, i) => (
        <div key={i} style={carte}>
          <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 14, fontWeight: 700 }}>
            <input type="checkbox" checked={j.ouvert} onChange={e => changer(i, { ouvert: e.target.checked, plages: j.plages.length ? j.plages : [{ ...PLAGE }] })} />
            {NOMS_JOURS[i]} <span style={{ fontWeight: 400, color: '#888', fontSize: 12 }}>{j.ouvert ? 'ouvert' : 'fermé'}</span>
          </label>
          {j.ouvert && j.plages.map((_, k) => (
            <div key={k} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(105px, 1fr))', gap: 8, marginTop: 8, alignItems: 'end' }}>
              {heure(i, k, 'de', 'De')}
              {heure(i, k, 'a', 'À')}
              {j.plages.length > 1 && <button type="button" style={retirer} onClick={() => changer(i, { ...j, plages: j.plages.filter((__, n) => n !== k) })}>Retirer</button>}
            </div>
          ))}
          {j.ouvert && j.plages.length === 1 && (
            <button type="button" style={{ ...styleBouton, marginTop: 8 }} onClick={() => changer(i, { ...j, plages: [{ de: '09:00', a: '12:00' }, { de: '13:00', a: '17:00' }] })}>+ Pause du midi</button>
          )}
        </div>
      ))}
      <Titre>Dates de fermeture</Titre>
      <Dates nom="Date de fermeture" dates={config.fermetures} onChange={d => maj('fermetures', d)} />
      <p style={{ fontSize: 12, color: '#666' }}>Les rendez-vous déjà pris à ces dates ne sont pas annulés.</p>
      <Titre>Délai</Titre>
      <Nombre nom="Délai minimum avant un rendez-vous (heures)" valeur={config.delaiHeures} min={0} max={720} onChange={n => maj('delaiHeures', n)} />
    </>
  );
}

function Reglages({ config, maj }: { config: ConfigRdv; maj: Maj }) {
  return (
    <>
      <Titre>Message de confirmation</Titre>
      <textarea rows={4} maxLength={600} aria-label="Message de confirmation" value={config.messageConfirmation} onChange={e => maj('messageConfirmation', e.target.value)} style={{ ...styleChamp, resize: 'vertical' }} />
      <p style={{ fontSize: 12, color: '#666', lineHeight: 1.5 }}>Affiché au client après sa réservation. La phrase sur le courriel s’ajoute seulement quand un courriel est envoyé.</p>
      <Titre>Clients en même temps</Titre>
      {config.equipe.length
        ? <p style={{ fontSize: 12, color: '#666' }}>Calculé d’après l’équipe : une personne, un client à la fois.</p>
        : <Nombre nom="Nombre de clients servis en même temps" valeur={config.clientsSimultanes} min={1} max={500} onChange={n => maj('clientsSimultanes', n)} />}
      <Titre>Lien externe (optionnel)</Titre>
      <input type="url" maxLength={300} placeholder="https://calendly.com/votrenom" aria-label="Lien de réservation externe" value={config.lienExterne} onChange={e => maj('lienExterne', e.target.value)} style={styleChamp} />
      <p style={{ fontSize: 12, color: '#666', lineHeight: 1.5 }}>S’il est rempli, les boutons « Réserver » du site ouvrent ce lien à la place du formulaire. Ces rendez-vous n’apparaissent pas dans votre tableau de bord.</p>
    </>
  );
}

// ═══ PAGE ═════════════════════════════════════════════════════════════════════

const ONGLETS = [['recus', '📋 Rendez-vous reçus'], ['services', '✂️ Services'], ['equipe', '👥 Équipe'], ['horaires', '🕑 Horaires'], ['reglages', '⚙️ Réglages']] as const;

export default function MesRendezVous({ gestionnaireId, naviguerVers }: { gestionnaireId: number; naviguerVers: (page: string) => void }) {
  const [onglet, setOnglet] = useState<(typeof ONGLETS)[number][0]>('recus');
  const [config, setConfig] = useState<ConfigRdv | null>(null);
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
    const souci = probleme(config);
    if (souci) { setMessage({ ok: false, texte: souci }); return; }
    setEnvoi(true);
    setMessage(null);
    try {
      const priseRdv: any = { ...(await lireConfig(gestionnaireId)) };
      CLES_RDV.forEach(cle => { priseRdv[cle] = config[cle]; });
      const r = await fetch(`${API}/studio/sites/${gestionnaireId}/config`, {
        method: 'PUT', headers: entetes(), body: JSON.stringify({ config: { priseRdv }, template_id: 'reservation-service' }),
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
        <h1 style={{ fontSize: 22, margin: '0 0 14px' }}>📅 Rendez-vous</h1>
        <div role="tablist" style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 18 }}>
          {ONGLETS.map(([id, nom]) => (
            <button key={id} type="button" role="tab" aria-selected={onglet === id} onClick={() => { setOnglet(id); setQuitter(''); }}
              style={{ ...bouton, fontSize: 13, padding: '10px 14px', borderColor: onglet === id ? C.ambre : C.bord, color: onglet === id ? C.ambre : C.texte }}>
              {nom}
            </button>
          ))}
        </div>
        {quitter && <p role="alert" style={{ color: C.ambre, fontSize: 13 }}>Changements non enregistrés. Cliquez de nouveau sur le bouton pour quitter sans enregistrer.</p>}
        {modifie && onglet === 'recus' && <p style={{ color: C.ambre, fontSize: 13 }}>Des changements ne sont pas encore enregistrés.</p>}
        {onglet === 'recus' ? <Recus key={version} naviguerVers={aller} /> : !config ? (
          <p style={{ color: C.doux, textAlign: 'center', padding: 30 }}>{erreur || 'Chargement…'}{erreur && <><br /><button type="button" style={{ ...bouton, marginTop: 10 }} onClick={charger}>Réessayer</button></>}</p>
        ) : (
          <div style={{ maxWidth: 760, background: '#fff', color: '#1a1a1a', borderRadius: 14, padding: '2px 16px 16px' }}>
            {onglet === 'services' && <Services config={config} maj={maj} />}
            {onglet === 'equipe' && <Equipe config={config} maj={maj} />}
            {onglet === 'horaires' && <Horaires config={config} maj={maj} />}
            {onglet === 'reglages' && <Reglages config={config} maj={maj} />}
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