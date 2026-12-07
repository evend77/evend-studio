// CHEMIN : src/pages/admin/ConfigAideInscription.tsx
// e-Vend Studio — Admin → Plateforme → « Config aide inscription » : configure « Vos prochaines étapes » (guide de démarrage des gestionnaires).
// Étapes (titre, texte, instructions, page cible, famille de template, obligatoire, vérification automatique ou manuelle), ordre,
// et message de félicitations. Tout est enregistré en BD (/api/admin/progression) : aucun code à modifier pour ajouter une étape.
import React, { useCallback, useEffect, useState } from 'react';

const API = ''; // e-Vend Studio : appels relatifs (même origine)

const THEME = {
  accent: '#2d6a9f', accentLight: '#e8f2fb', bg: '#f0f2f5', card: '#ffffff', border: '#e1e4e8',
  text: '#1a2332', textLight: '#6b7280', danger: '#dc2626', success: '#16a34a', warning: '#d97706',
};

interface EtapeAdmin {
  id: number;
  code: string | null;
  familles: string;
  ordre: number;
  titre: string;
  description: string;
  instructions: string;
  page_cible: string | null;
  texte_bouton: string;
  verification: string;
  obligatoire: boolean;
  actif: boolean;
  bloque_par: string | null;
}
interface Reglages { image_merci: string; image_attente: string; titre_merci: string; texte_merci: string }
interface Donnees {
  etapes: EtapeAdmin[];
  catalogue: { code: string; libelle: string }[];
  pages: { id: string; label: string }[];
  familles: string[];
  reglages: Reglages;
}

const NOM_FAMILLE: Record<string, string> = {
  boutique: 'Boutique', mv: 'Multivendeur', vitrine: 'Vitrine', annonces: 'Annonces', encheres: 'Enchères', locations: 'Locations', cagnotte: 'Cagnotte',
};

const entetes = (): Record<string, string> => ({ Authorization: `Bearer ${localStorage.getItem('token')}`, 'Content-Type': 'application/json' });

const champ: React.CSSProperties = { width: '100%', padding: '9px 12px', border: `2px solid ${THEME.border}`, borderRadius: 8, fontSize: 14, color: THEME.text, background: '#fff', outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit' };
const etiquette: React.CSSProperties = { display: 'block', fontSize: 12.5, fontWeight: 700, color: THEME.text, marginBottom: 5, textTransform: 'uppercase', letterSpacing: 0.4 };
const aide: React.CSSProperties = { fontSize: 12, color: THEME.textLight, marginTop: 4, lineHeight: 1.4 };

const VIDE: Omit<EtapeAdmin, 'id' | 'code' | 'ordre'> = {
  familles: '*', titre: '', description: '', instructions: '', page_cible: null, texte_bouton: 'Ouvrir cette étape',
  verification: 'manuel', obligatoire: true, actif: true, bloque_par: null,
};

const libelleFamilles = (f: string) => (f === '*' || !f ? 'Toutes les familles' : f.split(',').map((x) => NOM_FAMILLE[x] || x).join(', '));

export default function ConfigAideInscription({ naviguerVers }: { naviguerVers?: (p: string) => void }) {
  void naviguerVers;
  const [d, setD] = useState<Donnees | null>(null);
  const [erreur, setErreur] = useState('');
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null);
  const [filtre, setFiltre] = useState<string>('*');          // aperçu par famille
  const [edition, setEdition] = useState<(Partial<EtapeAdmin> & typeof VIDE) | null>(null);
  const [idEdition, setIdEdition] = useState<number | null>(null);
  const [enregistre, setEnregistre] = useState(false);
  const [suppr, setSuppr] = useState<EtapeAdmin | null>(null);
  const [reg, setReg] = useState<Reglages | null>(null);
  const [regEnCours, setRegEnCours] = useState(false);

  const avis = (msg: string, ok = true) => { setToast({ msg, ok }); setTimeout(() => setToast(null), 3500); };

  const charger = useCallback(async () => {
    try {
      const r = await fetch(`${API}/api/admin/progression`, { headers: entetes() });
      if (!r.ok) throw new Error(r.status === 403 ? 'Accès refusé.' : 'Chargement impossible.');
      const j: Donnees = await r.json();
      setD(j); setReg(j.reglages); setErreur('');
    } catch (e: any) { setErreur(e.message || 'Chargement impossible.'); }
  }, []);
  useEffect(() => { charger(); }, [charger]);

  const appel = async (methode: string, url: string, corps?: any): Promise<any> => {
    const r = await fetch(`${API}/api/admin/progression${url}`, { method: methode, headers: entetes(), body: corps ? JSON.stringify(corps) : undefined });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error || 'Erreur serveur.');
    return j;
  };

  const visibles = (d?.etapes || []).filter((e) => {
    if (filtre === '*') return true;
    const l = e.familles.split(',').map((x) => x.trim());
    return l.includes('*') || l.includes(filtre);
  });

  const deplacer = async (e: EtapeAdmin, delta: -1 | 1) => {
    if (!d) return;
    const tous = d.etapes;
    const i = tous.findIndex((x) => x.id === e.id);
    // on échange avec la voisine VISIBLE (aperçu filtré) dans la liste complète
    const j = (() => { let k = i + delta; while (k >= 0 && k < tous.length && !visibles.some((v) => v.id === tous[k].id)) k += delta; return k; })();
    if (j < 0 || j >= tous.length) return;
    const ids = tous.map((x) => x.id); [ids[i], ids[j]] = [ids[j], ids[i]];
    try { await appel('POST', '/reordonner', { ids }); await charger(); } catch (er: any) { avis(er.message, false); }
  };

  const basculer = async (e: EtapeAdmin, cle: 'actif' | 'obligatoire') => {
    try { await appel('PUT', `/${e.id}`, { [cle]: !e[cle] }); await charger(); } catch (er: any) { avis(er.message, false); }
  };

  const ouvrirEdition = (e?: EtapeAdmin) => {
    if (e) { setIdEdition(e.id); setEdition({ ...e }); } else { setIdEdition(null); setEdition({ ...VIDE }); }
  };

  const sauver = async () => {
    if (!edition) return;
    if (!edition.titre.trim()) { avis('Le titre est requis.', false); return; }
    setEnregistre(true);
    try {
      const corps = {
        titre: edition.titre, description: edition.description, instructions: edition.instructions, page_cible: edition.page_cible || null,
        texte_bouton: edition.texte_bouton, verification: edition.verification, familles: edition.familles || '*',
        obligatoire: edition.obligatoire, actif: edition.actif, bloque_par: edition.bloque_par || null,
      };
      if (idEdition) await appel('PUT', `/${idEdition}`, corps); else await appel('POST', '', corps);
      setEdition(null); avis(idEdition ? 'Étape enregistrée.' : 'Étape créée.'); await charger();
    } catch (er: any) { avis(er.message, false); }
    setEnregistre(false);
  };

  const supprimer = async () => {
    if (!suppr) return;
    try { await appel('DELETE', `/${suppr.id}`); setSuppr(null); avis('Étape supprimée.'); await charger(); } catch (er: any) { avis(er.message, false); }
  };

  const sauverReglages = async () => {
    if (!reg) return;
    setRegEnCours(true);
    try { const j = await appel('PUT', '/reglages', reg); setReg(j.reglages); avis('Message de félicitations enregistré.'); } catch (er: any) { avis(er.message, false); }
    setRegEnCours(false);
  };

  const basculerFamille = (f: string) => {
    if (!edition) return;
    const actuelles = edition.familles === '*' ? [] : edition.familles.split(',').map((x) => x.trim()).filter(Boolean);
    const suivantes = actuelles.includes(f) ? actuelles.filter((x) => x !== f) : [...actuelles, f];
    setEdition({ ...edition, familles: suivantes.length ? suivantes.join(',') : '*' });
  };

  if (erreur) return <div style={{ padding: '28px 32px', color: THEME.danger, fontWeight: 700 }}>{erreur}</div>;
  if (!d || !reg) return <div style={{ padding: '28px 32px', color: THEME.textLight }}>Chargement…</div>;

  const nomVerif = (code: string) => (d.catalogue.find((c) => c.code === code) || { libelle: code }).libelle;
  const nomPage = (id: string | null) => (id ? (d.pages.find((p) => p.id === id) || { label: id }).label : '—');
  const parents = d.etapes.filter((e) => e.code && e.id !== idEdition);
  const selFamilles = edition ? (edition.familles === '*' ? [] : edition.familles.split(',').map((x) => x.trim())) : [];
  const bouton = (couleur: string): React.CSSProperties => ({ background: couleur, color: '#fff', border: 'none', borderRadius: 8, padding: '9px 16px', fontSize: 13.5, fontWeight: 700, cursor: 'pointer' });
  const petit: React.CSSProperties = { background: '#fff', border: `1px solid ${THEME.border}`, borderRadius: 7, padding: '5px 10px', fontSize: 13, fontWeight: 600, color: THEME.text, cursor: 'pointer' };

  return (
    <div style={{ padding: '28px 32px', maxWidth: 1100 }}>
      <h1 style={{ fontSize: 22, fontWeight: 800, margin: '0 0 4px', color: THEME.text, textTransform: 'uppercase', letterSpacing: 0.5 }}>🚀 Config aide inscription</h1>
      <p style={{ fontSize: 14, color: THEME.textLight, margin: '0 0 22px', maxWidth: 760, lineHeight: 1.5 }}>
        Les étapes que voit le gestionnaire dans « Vos prochaines étapes ». Les étapes s’adaptent à la famille de template choisie. Une étape « automatique » se coche toute seule quand la configuration est faite ; une étape « manuelle » se coche avec un bouton.
      </p>

      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14, flexWrap: 'wrap' }}>
        <button onClick={() => ouvrirEdition()} style={bouton(THEME.accent)}>+ Nouvelle étape</button>
        <label style={{ fontSize: 13, fontWeight: 700, color: THEME.text }}>
          Aperçu pour :{' '}
          <select value={filtre} onChange={(e) => setFiltre(e.target.value)} style={{ ...champ, width: 'auto', display: 'inline-block', padding: '7px 10px' }}>
            <option value="*">Toutes les familles</option>
            {d.familles.map((f) => <option key={f} value={f}>{NOM_FAMILLE[f] || f}</option>)}
          </select>
        </label>
        <span style={{ fontSize: 12.5, color: THEME.textLight }}>{visibles.length} étape{visibles.length > 1 ? 's' : ''}</span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {visibles.map((e, i) => (
          <div key={e.id} style={{ background: THEME.card, border: `1px solid ${THEME.border}`, borderRadius: 12, padding: '14px 18px', opacity: e.actif ? 1 : 0.55, display: 'flex', gap: 14, alignItems: 'flex-start' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <button onClick={() => deplacer(e, -1)} disabled={i === 0} aria-label="Monter" style={{ ...petit, padding: '3px 9px', opacity: i === 0 ? 0.35 : 1 }}>▲</button>
              <button onClick={() => deplacer(e, 1)} disabled={i === visibles.length - 1} aria-label="Descendre" style={{ ...petit, padding: '3px 9px', opacity: i === visibles.length - 1 ? 0.35 : 1 }}>▼</button>
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 12, fontWeight: 800, color: THEME.textLight }}>{i + 1}.</span>
                <span style={{ fontSize: 16, fontWeight: 800, color: THEME.text }}>{e.titre}</span>
                {!e.obligatoire && <span style={{ fontSize: 11, fontWeight: 700, background: '#fef3c7', color: '#92400e', borderRadius: 20, padding: '2px 9px' }}>Facultative</span>}
                {!e.actif && <span style={{ fontSize: 11, fontWeight: 700, background: '#f1f5f9', color: THEME.textLight, borderRadius: 20, padding: '2px 9px' }}>Désactivée</span>}
              </div>
              <div style={{ fontSize: 12.5, color: THEME.textLight, marginTop: 5, lineHeight: 1.6 }}>
                <b>Familles :</b> {libelleFamilles(e.familles)} · <b>Page :</b> {nomPage(e.page_cible)} · <b>Vérification :</b> {e.verification === 'manuel' ? 'manuelle' : `automatique (${nomVerif(e.verification)})`}
                {e.bloque_par ? <> · <b>Après :</b> {(d.etapes.find((x) => x.code === e.bloque_par) || { titre: e.bloque_par }).titre}</> : null}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'flex-end', maxWidth: 330 }}>
              <button onClick={() => basculer(e, 'actif')} style={petit}>{e.actif ? 'Désactiver' : 'Activer'}</button>
              <button onClick={() => basculer(e, 'obligatoire')} style={petit}>{e.obligatoire ? 'Rendre facultative' : 'Rendre obligatoire'}</button>
              <button onClick={() => ouvrirEdition(e)} style={{ ...petit, background: THEME.accentLight, borderColor: THEME.accent, color: THEME.accent }}>Modifier</button>
              <button onClick={() => setSuppr(e)} style={{ ...petit, color: THEME.danger }}>Supprimer</button>
            </div>
          </div>
        ))}
        {visibles.length === 0 && <div style={{ color: THEME.textLight, padding: 20 }}>Aucune étape pour cette famille.</div>}
      </div>

      {/* Message de félicitations */}
      <div style={{ background: '#f8fafc', border: `1px solid ${THEME.border}`, borderRadius: 12, padding: '20px 22px', marginTop: 28 }}>
        <div style={{ fontSize: 16, fontWeight: 800, color: THEME.text, marginBottom: 4 }}>🎉 Message de félicitations</div>
        <div style={{ ...aide, marginBottom: 14 }}>Affiché une seule fois, quand toutes les étapes obligatoires sont faites. Ensuite le bandeau et la pastille disparaissent. Les confettis sont dessinés dans le navigateur du gestionnaire : aucune charge pour le serveur.</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
          <div><label style={etiquette}>Titre</label><input style={champ} value={reg.titre_merci} maxLength={150} onChange={(e) => setReg({ ...reg, titre_merci: e.target.value })} /></div>
          <div><label style={etiquette}>Image du message (adresse https)</label><input style={champ} value={reg.image_merci} onChange={(e) => setReg({ ...reg, image_merci: e.target.value })} /></div>
          <div style={{ gridColumn: '1 / -1' }}><label style={etiquette}>Texte</label><textarea style={{ ...champ, minHeight: 60, resize: 'vertical' }} value={reg.texte_merci} maxLength={500} onChange={(e) => setReg({ ...reg, texte_merci: e.target.value })} /></div>
          <div><label style={etiquette}>Image d’accueil dans la fenêtre des étapes (facultatif)</label><input style={champ} value={reg.image_attente} placeholder="https://…" onChange={(e) => setReg({ ...reg, image_attente: e.target.value })} /><div style={aide}>Petite image affichée à côté du titre « Vos prochaines étapes ». Laisser vide pour ne rien afficher.</div></div>
          <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
            {reg.image_merci && <img src={reg.image_merci} alt="" style={{ width: 84, height: 84, objectFit: 'contain', borderRadius: 10, border: `1px solid ${THEME.border}`, background: '#fff' }} />}
            {reg.image_attente && <img src={reg.image_attente} alt="" style={{ width: 56, height: 56, objectFit: 'contain', borderRadius: 10, border: `1px solid ${THEME.border}`, background: '#fff' }} />}
          </div>
        </div>
        <div style={{ marginTop: 14 }}><button onClick={sauverReglages} disabled={regEnCours} style={bouton(THEME.success)}>{regEnCours ? 'Enregistrement…' : 'Enregistrer le message'}</button></div>
      </div>

      {/* Modale d'édition */}
      {edition && (
        <div onClick={() => setEdition(null)} style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.55)', zIndex: 9000, display: 'flex', justifyContent: 'center', alignItems: 'flex-start', overflowY: 'auto', padding: '32px 16px' }}>
          <div onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" style={{ background: '#fff', borderRadius: 14, width: '100%', maxWidth: 720, boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}>
            <div style={{ padding: '18px 24px', borderBottom: `1px solid ${THEME.border}`, fontSize: 18, fontWeight: 800, color: THEME.text }}>{idEdition ? 'Modifier l’étape' : 'Nouvelle étape'}</div>
            <div style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div><label style={etiquette}>Titre *</label><input style={champ} value={edition.titre} maxLength={200} onChange={(e) => setEdition({ ...edition, titre: e.target.value })} /></div>
              <div><label style={etiquette}>Texte d’introduction</label><textarea style={{ ...champ, minHeight: 64, resize: 'vertical' }} value={edition.description} onChange={(e) => setEdition({ ...edition, description: e.target.value })} /></div>
              <div>
                <label style={etiquette}>Instructions (une étape par ligne)</label>
                <textarea style={{ ...champ, minHeight: 110, resize: 'vertical' }} value={edition.instructions} onChange={(e) => setEdition({ ...edition, instructions: e.target.value })} />
                <div style={aide}>Chaque ligne devient un point numéroté (1., 2., 3.…) dans la fenêtre du gestionnaire.</div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div>
                  <label style={etiquette}>Page cible (bouton « Ouvrir cette étape »)</label>
                  <select style={champ} value={edition.page_cible || ''} onChange={(e) => setEdition({ ...edition, page_cible: e.target.value || null })}>
                    <option value="">Aucune (pas de bouton)</option>
                    {d.pages.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
                  </select>
                </div>
                <div><label style={etiquette}>Texte du bouton</label><input style={champ} value={edition.texte_bouton} maxLength={60} onChange={(e) => setEdition({ ...edition, texte_bouton: e.target.value })} /></div>
              </div>
              <div>
                <label style={etiquette}>Comment l’étape se coche</label>
                <select style={champ} value={edition.verification} onChange={(e) => setEdition({ ...edition, verification: e.target.value })}>
                  {d.catalogue.map((c) => <option key={c.code} value={c.code}>{c.code === 'manuel' ? c.libelle : `Automatique : ${c.libelle}`}</option>)}
                </select>
              </div>
              <div>
                <label style={etiquette}>Familles de template concernées</label>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button type="button" onClick={() => setEdition({ ...edition, familles: '*' })} style={{ ...petit, background: edition.familles === '*' ? THEME.accent : '#fff', color: edition.familles === '*' ? '#fff' : THEME.text }}>Toutes</button>
                  {d.familles.map((f) => (
                    <button type="button" key={f} onClick={() => basculerFamille(f)} style={{ ...petit, background: selFamilles.includes(f) ? THEME.accent : '#fff', color: selFamilles.includes(f) ? '#fff' : THEME.text }}>{NOM_FAMILLE[f] || f}</button>
                  ))}
                </div>
                <div style={aide}>« Toutes » : l’étape s’affiche pour tous les templates. Sinon, seulement pour les familles choisies.</div>
              </div>
              <div>
                <label style={etiquette}>À faire après (étape verrouillée tant que l’autre n’est pas faite)</label>
                <select style={champ} value={edition.bloque_par || ''} onChange={(e) => setEdition({ ...edition, bloque_par: e.target.value || null })}>
                  <option value="">Aucune : toujours accessible</option>
                  {parents.map((p) => <option key={p.id} value={p.code as string}>{p.titre}</option>)}
                </select>
              </div>
              <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
                <label style={{ fontSize: 14, fontWeight: 600, color: THEME.text, display: 'flex', gap: 8, alignItems: 'center' }}><input type="checkbox" checked={edition.obligatoire} onChange={(e) => setEdition({ ...edition, obligatoire: e.target.checked })} /> Obligatoire (compte dans la barre de progression)</label>
                <label style={{ fontSize: 14, fontWeight: 600, color: THEME.text, display: 'flex', gap: 8, alignItems: 'center' }}><input type="checkbox" checked={edition.actif} onChange={(e) => setEdition({ ...edition, actif: e.target.checked })} /> Active</label>
              </div>
            </div>
            <div style={{ padding: '14px 24px', borderTop: `1px solid ${THEME.border}`, background: '#f8fafc', display: 'flex', justifyContent: 'flex-end', gap: 10, borderRadius: '0 0 14px 14px' }}>
              <button onClick={() => setEdition(null)} style={{ ...petit, padding: '9px 16px' }}>Annuler</button>
              <button onClick={sauver} disabled={enregistre} style={bouton(THEME.accent)}>{enregistre ? 'Enregistrement…' : 'Enregistrer'}</button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation de suppression */}
      {suppr && (
        <div onClick={() => setSuppr(null)} style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.55)', zIndex: 9100, display: 'flex', justifyContent: 'center', alignItems: 'center', padding: 16 }}>
          <div onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" style={{ background: '#fff', borderRadius: 14, maxWidth: 440, width: '100%', padding: '24px 26px', boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}>
            <div style={{ fontSize: 17, fontWeight: 800, color: THEME.text, marginBottom: 8 }}>Supprimer cette étape ?</div>
            <div style={{ fontSize: 14, color: THEME.textLight, lineHeight: 1.5, marginBottom: 18 }}>« {suppr.titre} » disparaîtra pour tous les gestionnaires. Pour la cacher sans la perdre, utilisez plutôt « Désactiver ».</div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button onClick={() => setSuppr(null)} style={{ ...petit, padding: '9px 16px' }}>Annuler</button>
              <button onClick={supprimer} style={bouton(THEME.danger)}>Supprimer</button>
            </div>
          </div>
        </div>
      )}

      {toast && <div style={{ position: 'fixed', bottom: 28, right: 28, zIndex: 9500, background: toast.ok ? THEME.success : THEME.danger, color: '#fff', padding: '12px 20px', borderRadius: 10, fontSize: 14, fontWeight: 700, boxShadow: '0 8px 24px rgba(0,0,0,0.25)' }}>{toast.msg}</div>}
    </div>
  );
}