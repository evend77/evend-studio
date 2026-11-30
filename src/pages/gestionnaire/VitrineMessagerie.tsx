// CHEMIN : src/pages/gestionnaire/VitrineMessagerie.tsx
// e-Vend Studio — MESSAGERIE des sites VITRINE (système parallèle). Messages et demandes reçus par le site, sans courriel ni plafond.
// Le gestionnaire répond avec son propre logiciel de courriel. API : /api/vitrines-contact (routes/vitrines_contact.js)

import { useState, useEffect, useCallback, useRef } from 'react';

const API = '/api/vitrines-contact';
const BLEU = '#2563eb';

interface Message {
  id: number;
  nom: string | null;
  email: string | null;
  telephone: string | null;
  sujet: string | null;
  message: string;
  champs_supplementaires?: Record<string, string> | null;
  lu: boolean;
  created_at: string;
}
type Filtre = 'tous' | 'non_lus' | 'lus';

const entetes = (): Record<string, string> => ({ Authorization: `Bearer ${localStorage.getItem('token')}`, 'Content-Type': 'application/json' });
const appel = (url: string, options: RequestInit = {}) => fetch(API + url, { ...options, headers: entetes(), credentials: 'include' });
const dateHeure = (d: string) => new Date(d).toLocaleString('fr-CA', { dateStyle: 'medium', timeStyle: 'short' });
const lienReponse = (m: Message) => `mailto:${encodeURIComponent(m.email || '').replace(/%40/g, '@')}?subject=${encodeURIComponent('Re : ' + (m.sujet || 'votre message'))}`;

export default function VitrineMessagerie() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [filtre, setFiltre] = useState<Filtre>('tous');
  const [recherche, setRecherche] = useState('');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [nonLus, setNonLus] = useState(0);
  const [ouvert, setOuvert] = useState<Message | null>(null);
  const [confirmer, setConfirmer] = useState(false);
  const [copie, setCopie] = useState(false);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState('');
  const demande = useRef(0);

  const charger = useCallback(async () => {
    const numero = ++demande.current;
    try {
      const r = await appel(`/messages?page=${page}&filtre=${filtre}&q=${encodeURIComponent(q)}`);
      if (!r.ok) throw new Error();
      const d = await r.json();
      if (numero !== demande.current) return;
      setMessages(d.messages); setPages(d.pages); setTotal(d.total); setNonLus(d.non_lus); setErreur('');
      if (page > d.pages) setPage(d.pages);
    } catch {
      if (numero === demande.current) setErreur('Impossible de charger les messages.');
    }
    if (numero === demande.current) setChargement(false);
  }, [page, filtre, q]);

  useEffect(() => { charger(); const t = setInterval(charger, 30000); return () => clearInterval(t); }, [charger]);
  useEffect(() => { const t = setTimeout(() => { setQ(recherche.trim()); setPage(1); }, 350); return () => clearTimeout(t); }, [recherche]);

  const apresChangement = async () => { await charger(); window.dispatchEvent(new Event('vitrine-contact-maj')); };

  const agir = async (url: string, options: RequestInit) => {
    try {
      const r = await appel(url, options);
      if (!r.ok) throw new Error();
      await apresChangement();
      return true;
    } catch { setErreur('L’action n’a pas fonctionné. Réessayez.'); return false; }
  };

  const ouvrir = (m: Message) => {
    setOuvert(m); setConfirmer(false); setCopie(false);
    if (!m.lu) agir(`/messages/${m.id}/lu`, { method: 'PUT', body: JSON.stringify({ lu: true }) });
  };
  const marquerNonLu = async (m: Message) => { if (await agir(`/messages/${m.id}/lu`, { method: 'PUT', body: JSON.stringify({ lu: false }) })) setOuvert(null); };
  const supprimer = async (m: Message) => { if (await agir(`/messages/${m.id}`, { method: 'DELETE' })) setOuvert(null); };
  const copier = async (courriel: string) => { try { await navigator.clipboard.writeText(courriel); setCopie(true); } catch { setCopie(false); } };

  const champs = Object.entries(ouvert?.champs_supplementaires || {});

  return (
    <div className="vmsg">
      <style>{`
        .vmsg { max-width: 900px; margin: 0 auto; padding: 20px 16px 32px; color: #1a2332; }
        .vmsg * { box-sizing: border-box; }
        .vmsg h2 { margin: 0 0 4px; font-size: 20px; }
        .vmsg .doux { color: #6b7280; font-size: 13px; margin: 0; }
        .vmsg .barre { display: flex; flex-wrap: wrap; gap: 8px; margin: 16px 0; align-items: center; }
        .vmsg .b { border: 1px solid #d1d5db; background: #fff; color: #374151; border-radius: 8px; padding: 9px 14px; font-size: 13px; font-weight: 700; cursor: pointer; text-decoration: none; font-family: inherit; }
        .vmsg .b.actif, .vmsg .b.plein { background: ${BLEU}; border-color: ${BLEU}; color: #fff; }
        .vmsg .b.rouge { color: #dc2626; border-color: #fca5a5; }
        .vmsg .b:disabled { opacity: .45; cursor: default; }
        .vmsg input { flex: 1; min-width: 180px; border: 1px solid #d1d5db; border-radius: 8px; padding: 9px 12px; font-size: 16px; font-family: inherit; }
        .vmsg .carte { display: block; width: 100%; text-align: left; background: #fff; border: 1px solid #e1e4e8; border-left: 4px solid #cbd5e1; border-radius: 10px; padding: 14px; margin-bottom: 8px; cursor: pointer; font-family: inherit; color: inherit; }
        .vmsg .carte.neuf { border-left-color: ${BLEU}; background: #f5f9ff; }
        .vmsg .tete { display: flex; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
        .vmsg .extrait { margin: 6px 0 0; font-size: 13px; color: #6b7280; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .vmsg .coupe { overflow-wrap: anywhere; }
        .vmsg .fond { position: fixed; inset: 0; background: rgba(0,0,0,.55); z-index: 3000; display: flex; align-items: center; justify-content: center; padding: 16px; }
        .vmsg .fiche { background: #fff; border-radius: 14px; width: 100%; max-width: 600px; max-height: 90vh; overflow-y: auto; padding: 20px; }
        @media (max-width: 640px) { .vmsg .fond { padding: 0; } .vmsg .fiche { max-width: none; max-height: 100%; height: 100%; border-radius: 0; } }
      `}</style>

      <h2>📋 Messages de votre site</h2>
      <p className="doux">Les messages arrivent ici seulement (aucun courriel). {nonLus > 0 ? `${nonLus} non lu${nonLus > 1 ? 's' : ''}.` : ''}</p>

      <div className="barre">
        {([['tous', 'Tous'], ['non_lus', 'Non lus'], ['lus', 'Lus']] as [Filtre, string][]).map(([id, nom]) => (
          <button key={id} className={'b' + (filtre === id ? ' actif' : '')} onClick={() => { setFiltre(id); setPage(1); }}>{nom}</button>
        ))}
        <input type="search" value={recherche} maxLength={100} onChange={e => setRecherche(e.target.value)} placeholder="Rechercher…" aria-label="Rechercher un message" />
        {nonLus > 0 && <button className="b" onClick={() => agir('/messages/lire-tous', { method: 'PUT' })}>✓ Tout marquer lu</button>}
      </div>

      {erreur && <p role="alert" style={{ color: '#dc2626', fontWeight: 700, fontSize: 13 }}>⚠️ {erreur}</p>}
      {chargement ? <p className="doux">Chargement…</p> : messages.length === 0 && !erreur ? <p className="doux">📭 Aucun message.</p> : messages.map(m => (
        <button key={m.id} className={'carte' + (m.lu ? '' : ' neuf')} onClick={() => ouvrir(m)}>
          <div className="tete">
            <strong className="coupe">{m.lu ? '' : '● '}{m.nom || 'Anonyme'}{m.sujet ? ` — ${m.sujet}` : ''}</strong>
            <span className="doux">{dateHeure(m.created_at)}</span>
          </div>
          <p className="extrait">{m.message}</p>
        </button>
      ))}

      {pages > 1 && (
        <div className="barre" style={{ justifyContent: 'center' }}>
          <button className="b" disabled={page <= 1} onClick={() => setPage(page - 1)}>← Précédent</button>
          <span className="doux">Page {page} / {pages} ({total})</span>
          <button className="b" disabled={page >= pages} onClick={() => setPage(page + 1)}>Suivant →</button>
        </div>
      )}

      {ouvert && (
        <div className="fond" onClick={e => { if (e.target === e.currentTarget) setOuvert(null); }}>
          <div className="fiche" role="dialog" aria-modal="true" aria-label="Message">
            <div className="tete" style={{ flexWrap: 'nowrap', alignItems: 'flex-start' }}>
              <strong className="coupe" style={{ fontSize: 17, minWidth: 0 }}>{ouvert.nom || 'Anonyme'}</strong>
              <button className="b" onClick={() => setOuvert(null)} aria-label="Fermer">✕</button>
            </div>
            <p className="doux coupe">{ouvert.email}{ouvert.telephone && <> · <a href={`tel:${ouvert.telephone.replace(/[^0-9+]/g, '')}`}>{ouvert.telephone}</a></>}</p>
            <p className="doux">{dateHeure(ouvert.created_at)}</p>
            {ouvert.sujet && <p className="coupe" style={{ fontWeight: 700, color: BLEU }}>📌 {ouvert.sujet}</p>}
            <p className="coupe" style={{ whiteSpace: 'pre-wrap', background: '#f8fafc', borderRadius: 10, padding: 14, lineHeight: 1.6, fontSize: 14 }}>{ouvert.message}</p>
            {champs.map(([k, v]) => <p key={k} className="coupe" style={{ fontSize: 13, margin: '4px 0' }}><strong>{k} :</strong> {String(v)}</p>)}

            <div className="barre">
              {ouvert.email && <a className="b plein" href={lienReponse(ouvert)}>✉️ Répondre</a>}
              {ouvert.email && <button className="b" onClick={() => copier(ouvert.email as string)}>{copie ? '✓ Copiée' : 'Copier l’adresse'}</button>}
              <button className="b" onClick={() => marquerNonLu(ouvert)}>Marquer non lu</button>
              {confirmer
                ? <button className="b rouge" onClick={() => supprimer(ouvert)}>Confirmer la suppression</button>
                : <button className="b rouge" onClick={() => setConfirmer(true)}>🗑️ Supprimer</button>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}