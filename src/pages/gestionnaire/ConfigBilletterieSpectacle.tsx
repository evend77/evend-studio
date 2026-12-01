// CHEMIN : src/pages/gestionnaire/ConfigBilletterieSpectacle.tsx
// e-Vend Studio — Réglages de la billetterie (onglets de VITRINE → « Billets de spectacle ») :
// représentations, salles et mode de paiement. Le visuel du site reste dans « Modifier mon site ».
// À l'enregistrement, la configuration est relue et SEULS ces réglages sont remplacés.

import { useCallback, useEffect, useState } from 'react';
import { CLES_BILLETTERIE, CONFIG_SPECTACLE_DEFAUT, completerSpectacle, dateLongue, genererNumeros, lireConfigSpectacle, momentDe, nbSieges, zonesDe } from '../../templates/spectacleCommun';
import type { ConfigSpectacle, ConfigRangee, Salle, Representation } from '../../templates/spectacleCommun';
import { Champ, ChampPhoto, ModalePhotos, Titre, styleBouton, styleChamp, televerser } from './CadreEditeurVitrine';
import type { OutilsPhoto } from './CadreEditeurVitrine';

const API = '/api';
const entetes = () => ({ 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token') || ''}` });

export type OngletBilletterie = 'representations' | 'salles' | 'paiement';
export interface EtatPaiement { addon: boolean; stripe: boolean; paypal: boolean; }

// Le site n'existe pas encore (404) = configuration de départ ; toute autre erreur bloque l'enregistrement
async function lireConfig(gestionnaireId: number): Promise<ConfigSpectacle> {
  const r = await fetch(`${API}/studio/sites/${gestionnaireId}`, { cache: 'no-store' });
  if (!r.ok && r.status !== 404) throw new Error('lecture');
  const site = r.ok ? await r.json() : null;
  return completerSpectacle(lireConfigSpectacle(site?.config));
}

const TYPES_NUM: [ConfigRangee['type_num'], string][] = [
  ['sequentiel', '1, 2, 3, 4… (de gauche à droite)'], ['impair_pair', 'Impairs à gauche, pairs à droite'],
  ['centre_ext', 'Centre → extérieur'], ['allee', 'Avec allée centrale (1 à N)'],
];

const nouvelId = (prefixe: string) => `${prefixe}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
const sansChevrons = (v: string) => v.replace(/[<>|]/g, '');
const entre = (v: string, min: number, max: number) => Math.min(max, Math.max(min, parseInt(v, 10) || min));

const Etiquette = ({ nom, children }: { nom: string; children: React.ReactNode }) => (
  <label style={{ display: 'block', marginBottom: 10, minWidth: 0 }}>
    <span style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#333', marginBottom: 5 }}>{nom}</span>
    {children}
  </label>
);
const Avis = ({ children }: { children: React.ReactNode }) => (
  <p style={{ fontSize: 12, color: '#92400e', background: '#fef3c7', borderRadius: 8, padding: '9px 11px', lineHeight: 1.5 }}>{children}</p>
);

type Maj = <K extends keyof ConfigSpectacle>(champ: K, valeur: ConfigSpectacle[K]) => void;

// Aperçu du plan : suit les changements faits aux rangées
function ApercuSalle({ salle }: { salle: Salle }) {
  const rangees = salle.orientationScene === 'bas' ? salle.rangees.slice().reverse() : salle.rangees;
  const scene = <div style={{ background: '#1a1a1a', color: '#fff', fontSize: 10, letterSpacing: '0.2em', textAlign: 'center', borderRadius: 6, padding: 5, margin: '6px 0' }}>{salle.labelScene || 'SCÈNE'}</div>;
  return (
    <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, padding: 8, marginBottom: 10, overflowX: 'auto' }}>
      <div style={{ width: 'max-content', minWidth: '100%' }}>
        {salle.orientationScene !== 'bas' && scene}
        {rangees.map((r, i) => {
          const numeros = genererNumeros(r);
          return (
            <div key={i} style={{ display: 'flex', gap: 3, justifyContent: 'center', alignItems: 'center', marginBottom: 3 }}>
              <span style={{ width: 22, fontSize: 10, color: '#888' }}>{r.label}</span>
              {numeros.map((n, k) => (
                <span key={n} title={`${r.label}${n} — ${r.zone}`} style={{ width: 17, height: 17, borderRadius: 4, background: r.couleur_zone, color: '#fff', fontSize: 8, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginLeft: r.allee_centrale && k === Math.ceil(numeros.length / 2) ? 14 : 0 }}>{n}</span>
              ))}
            </div>
          );
        })}
        {salle.orientationScene === 'bas' && scene}
      </div>
    </div>
  );
}

function Rangees({ salle, maj }: { salle: Salle; maj: (m: Partial<Salle>) => void }) {
  const dernier = salle.rangees[salle.rangees.length - 1];
  const modifier = (i: number, m: Partial<ConfigRangee>) => maj({ rangees: salle.rangees.map((r, n) => (n === i ? { ...r, ...m } : r)) });
  const doublon = new Set(salle.rangees.map(r => r.label)).size !== salle.rangees.length;
  return (
    <>
      {doublon && <Avis>⚠️ Deux rangées portent le même nom. Donnez un nom différent à chaque rangée.</Avis>}
      {salle.rangees.map((r, i) => (
        <details key={i} style={{ background: '#fff', border: `1px solid ${r.couleur_zone}55`, borderRadius: 8, padding: '8px 10px', marginBottom: 6 }}>
          <summary style={{ cursor: 'pointer', fontSize: 13, fontWeight: 600 }}>
            <span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 3, background: r.couleur_zone, marginRight: 6 }} />
            Rangée {r.label} — {r.nb_sieges} sièges — {r.zone}
          </summary>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 10 }}>
            <Etiquette nom="Nom de la rangée"><input style={styleChamp} maxLength={6} value={r.label} onChange={e => modifier(i, { label: sansChevrons(e.target.value) })} /></Etiquette>
            <Etiquette nom="Nombre de sièges"><input style={styleChamp} type="number" min={1} max={60} value={r.nb_sieges} onChange={e => modifier(i, { nb_sieges: entre(e.target.value, 1, 60) })} /></Etiquette>
            <Etiquette nom="Zone / catégorie"><input style={styleChamp} maxLength={30} value={r.zone} onChange={e => modifier(i, { zone: sansChevrons(e.target.value) })} /></Etiquette>
            <Etiquette nom="Couleur de la zone"><input type="color" value={r.couleur_zone} onChange={e => modifier(i, { couleur_zone: e.target.value })} style={{ width: 56, height: 36 }} /></Etiquette>
          </div>
          <Etiquette nom="Numérotation">
            <select style={styleChamp} value={r.type_num} onChange={e => modifier(i, { type_num: e.target.value as ConfigRangee['type_num'] })}>
              {TYPES_NUM.map(([v, n]) => <option key={v} value={v}>{n}</option>)}
            </select>
          </Etiquette>
          {(r.type_num === 'sequentiel' || r.type_num === 'allee') && (
            <Etiquette nom="Premier numéro"><input style={styleChamp} type="number" min={1} max={999} value={r.debut_numero} onChange={e => modifier(i, { debut_numero: entre(e.target.value, 1, 999) })} /></Etiquette>
          )}
          <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 12, marginBottom: 10 }}>
            <input type="checkbox" checked={r.allee_centrale} onChange={e => modifier(i, { allee_centrale: e.target.checked })} />
            Allée centrale (divise la rangée en 2)
          </label>
          <button type="button" style={{ ...styleBouton, color: '#dc2626' }} onClick={() => maj({ rangees: salle.rangees.filter((_, n) => n !== i) })}>Retirer la rangée</button>
        </details>
      ))}
      {salle.rangees.length < 40 && (
        <button type="button" style={{ ...styleBouton, width: '100%', marginBottom: 8 }} onClick={() => {
          let code = (dernier?.label || '@').charCodeAt(0) + 1;
          while (salle.rangees.some(r => r.label === String.fromCharCode(code))) code += 1;
          maj({ rangees: [...salle.rangees, { label: String.fromCharCode(code), nb_sieges: 12, debut_numero: 1, type_num: 'sequentiel', allee_centrale: false, zone: dernier?.zone || 'Parterre', couleur_zone: dernier?.couleur_zone || '#6366f1' }] });
        }}>+ Ajouter une rangée</button>
      )}
    </>
  );
}

function Representations({ config, maj, outils }: { config: ConfigSpectacle; maj: Maj; outils: OutilsPhoto }) {
  const liste = config.representations;
  const changer = (i: number, m: Partial<Representation>) => maj('representations', liste.map((r, n) => (n === i ? { ...r, ...m } : r)));
  const ajouter = (modele?: Representation) => {
    const base = modele || liste[liste.length - 1];
    maj('representations', [...liste, {
      ...(base || CONFIG_SPECTACLE_DEFAUT.representations[0]),
      id: nouvelId('rep'), date: '', salleId: base?.salleId || config.salles[0]?.id || '', prix: { ...(base?.prix || {}) }, actif: true,
    }]);
  };
  return (
    <>
      <Titre>Représentations ({liste.length})</Titre>
      <p style={{ fontSize: 12, color: '#666', lineHeight: 1.5 }}>Chaque représentation a ses propres sièges. Les dates passées disparaissent du site.</p>
      <Avis>⚠️ Retirer une représentation déjà réservée ne supprime pas les billets vendus. Annulez-les dans l’onglet « Billets vendus ».</Avis>
      {liste.map((r, i) => {
        const salle = config.salles.find(s => s.id === r.salleId);
        const passee = r.date && (momentDe(r.date, r.heure || '23:59')?.getTime() ?? 0) <= Date.now();
        return (
          <details key={r.id} open={!r.date} style={{ background: '#f7f7f5', borderRadius: 10, padding: 10, marginBottom: 10 }}>
            <summary style={{ cursor: 'pointer', fontSize: 13, fontWeight: 700, overflowWrap: 'anywhere' }}>
              {r.artiste || 'Sans titre'} — {r.date ? dateLongue(r.date) : 'date à choisir'} {r.heure}
              {!r.actif ? ' (masquée)' : passee ? ' (passée)' : ''}
            </summary>
            <div style={{ marginTop: 10 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <Etiquette nom="Date"><input style={styleChamp} type="date" value={r.date} onChange={e => changer(i, { date: e.target.value })} /></Etiquette>
                <Etiquette nom="Heure"><input style={styleChamp} type="time" value={r.heure} onChange={e => changer(i, { heure: e.target.value })} /></Etiquette>
              </div>
              <Etiquette nom="Salle">
                <select style={styleChamp} value={r.salleId} onChange={e => changer(i, { salleId: e.target.value })}>
                  {!salle && <option value={r.salleId}>— Choisissez —</option>}
                  {config.salles.map(s => <option key={s.id} value={s.id}>{s.nom || 'Salle sans nom'} ({nbSieges(s)} sièges)</option>)}
                </select>
              </Etiquette>
              <Champ label="Nom de l’artiste / du spectacle" valeur={r.artiste} max={120} onChange={v => changer(i, { artiste: v })} />
              <Champ label="Description" valeur={r.descriptionEvenement} lignes={4} max={2000} onChange={v => changer(i, { descriptionEvenement: v })} />
              <ChampPhoto label="Photo" valeur={r.photoEvenement} outils={outils} onChange={v => changer(i, { photoEvenement: v })} />
              <Champ label="Lieu affiché" valeur={r.lieu} max={120} onChange={v => changer(i, { lieu: v })} aide="Vide = nom de la salle" />
              <Champ label="Durée" valeur={r.duree} max={80} onChange={v => changer(i, { duree: v })} />
              <Titre>Prix par zone</Titre>
              {zonesDe(salle).map(z => (
                <Etiquette key={z.zone} nom={`${z.zone} ($)`}>
                  <input style={styleChamp} inputMode="decimal" maxLength={10} placeholder="ex. : 45 — 0 = gratuit — vide = non affiché" value={r.prix[z.zone] || ''}
                    onChange={e => changer(i, { prix: { ...r.prix, [z.zone]: e.target.value.replace(/[^\d.,]/g, '') } })} />
                </Etiquette>
              ))}
              <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 13, margin: '10px 0' }}>
                <input type="checkbox" checked={r.actif} onChange={e => changer(i, { actif: e.target.checked })} />
                Affichée sur le site
              </label>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {liste.length < 200 && <button type="button" style={styleBouton} onClick={() => ajouter(r)}>Dupliquer</button>}
                <button type="button" style={{ ...styleBouton, marginLeft: 'auto', color: '#dc2626' }} onClick={() => { if (window.confirm('Retirer cette représentation ?')) maj('representations', liste.filter((_, n) => n !== i)); }}>Retirer</button>
              </div>
            </div>
          </details>
        );
      })}
      {liste.length < 200 && <button type="button" style={{ ...styleBouton, width: '100%' }} onClick={() => ajouter()}>+ Ajouter une représentation</button>}
    </>
  );
}

function Salles({ config, maj }: { config: ConfigSpectacle; maj: Maj }) {
  const changer = (i: number, m: Partial<Salle>) => maj('salles', config.salles.map((s, n) => (n === i ? { ...s, ...m } : s)));
  return (
    <>
      <Titre>Salles ({config.salles.length})</Titre>
      <Avis>⚠️ Modifiez le plan d’une salle avec prudence après des réservations : les billets déjà émis gardent leurs numéros de sièges.</Avis>
      {config.salles.map((s, i) => {
        const utilisee = config.representations.some(r => r.salleId === s.id);
        return (
          <details key={s.id} open={config.salles.length === 1} style={{ background: '#f7f7f5', borderRadius: 10, padding: 10, marginBottom: 10 }}>
            <summary style={{ cursor: 'pointer', fontSize: 13, fontWeight: 700 }}>{s.nom || 'Salle sans nom'} — {nbSieges(s)} sièges</summary>
            <div style={{ marginTop: 10 }}>
              <Champ label="Nom de la salle" valeur={s.nom} max={80} onChange={v => changer(i, { nom: v })} />
              <Champ label="Texte de la scène" valeur={s.labelScene} max={30} onChange={v => changer(i, { labelScene: v })} />
              <Etiquette nom="Position de la scène">
                <select style={styleChamp} value={s.orientationScene} onChange={e => changer(i, { orientationScene: e.target.value as Salle['orientationScene'] })}>
                  <option value="haut">⬆️ En haut (première rangée devant)</option>
                  <option value="bas">⬇️ En bas (première rangée derrière la dernière)</option>
                </select>
              </Etiquette>
              <ApercuSalle salle={s} />
              <Rangees salle={s} maj={m => changer(i, m)} />
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <button type="button" style={styleBouton} onClick={() => maj('salles', [...config.salles, { ...s, id: nouvelId('salle'), nom: `${s.nom} (copie)`, rangees: s.rangees.map(r => ({ ...r })) }])}>Dupliquer la salle</button>
                <button type="button" disabled={utilisee} title={utilisee ? 'Utilisée par une représentation' : ''} style={{ ...styleBouton, marginLeft: 'auto', color: utilisee ? '#aaa' : '#dc2626' }}
                  onClick={() => { if (window.confirm('Retirer cette salle ?')) maj('salles', config.salles.filter((_, n) => n !== i)); }}>Retirer la salle</button>
              </div>
              {utilisee && <p style={{ fontSize: 11, color: '#888' }}>Cette salle est utilisée par au moins une représentation.</p>}
            </div>
          </details>
        );
      })}
      {config.salles.length < 20 && (
        <button type="button" style={{ ...styleBouton, width: '100%' }} onClick={() => maj('salles', [...config.salles, { id: nouvelId('salle'), nom: 'Nouvelle salle', labelScene: 'SCÈNE', orientationScene: 'haut', rangees: [{ label: 'A', nb_sieges: 10, debut_numero: 1, type_num: 'sequentiel', allee_centrale: false, zone: 'Parterre', couleur_zone: '#6366f1' }] }])}>+ Ajouter une salle</button>
      )}
      <Titre>Réservation</Titre>
      <Etiquette nom="Maximum de sièges par personne et par représentation">
        <input style={styleChamp} type="number" min={1} max={20} value={config.maxSiegesParSelection} onChange={e => maj('maxSiegesParSelection', entre(e.target.value, 1, 20))} />
      </Etiquette>
    </>
  );
}

const MODES = [
  ['sur_place', 'Réservation seulement', 'Le client réserve en ligne et paie sur place.'],
  ['en_ligne', 'Paiement en ligne obligatoire', 'Les sièges sont confirmés seulement après le paiement.'],
  ['choix', 'Au choix du client', 'Payer en ligne ou sur place.'],
] as const;

function Paiement({ config, maj, etat, aller }: { config: ConfigSpectacle; maj: Maj; etat: EtatPaiement | null; aller: (page: string) => void }) {
  const addon = !!etat?.addon;
  return (
    <>
      <Titre>Comment le client paie-t-il ?</Titre>
      {etat && !addon && (
        <>
          <Avis>Le paiement en ligne demande l’add-on « Vitrine Réservation ». Sans lui, vos clients réservent et paient sur place.</Avis>
          <button type="button" style={{ ...styleBouton, marginBottom: 12 }} onClick={() => aller('vitrine-plan')}>📊 Mon plan &amp; add-ons</button>
        </>
      )}
      {MODES.map(([valeur, nom, aide]) => {
        const bloque = valeur !== 'sur_place' && !addon;
        return (
          <label key={valeur} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', marginBottom: 10, padding: 10, borderRadius: 10, cursor: bloque ? 'default' : 'pointer', opacity: bloque ? 0.5 : 1, border: `1.5px solid ${config.modePaiement === valeur ? '#111' : '#ddd'}` }}>
            <input type="radio" name="modePaiement" disabled={bloque} checked={config.modePaiement === valeur} onChange={() => maj('modePaiement', valeur)} style={{ marginTop: 3 }} />
            <span style={{ fontSize: 13 }}><strong>{nom}</strong><br /><span style={{ color: '#666', fontSize: 12 }}>{aide}</span></span>
          </label>
        );
      })}
      {addon && etat && (
        <>
          <Titre>Vos comptes de paiement</Titre>
          <p style={{ fontSize: 13, margin: '0 0 6px' }}>{etat.stripe ? '✅' : '❌'} Stripe {etat.stripe ? 'connecté' : 'non connecté'}</p>
          <p style={{ fontSize: 13, margin: '0 0 10px' }}>{etat.paypal ? '✅' : '❌'} PayPal {etat.paypal ? 'configuré' : 'non configuré'}</p>
          <button type="button" style={{ ...styleBouton, marginBottom: 12 }} onClick={() => aller('config-paiements')}>💳 Config paiement</button>
          {config.modePaiement !== 'sur_place' && !etat.stripe && !etat.paypal && (
            <Avis>⚠️ Connectez Stripe ou PayPal. {config.modePaiement === 'en_ligne' ? 'En attendant, les réservations sont fermées sur le site.' : 'En attendant, seul le paiement sur place est offert.'}</Avis>
          )}
          {config.modePaiement !== 'sur_place' && (
            <p style={{ fontSize: 12, color: '#666', lineHeight: 1.5 }}>Chaque zone doit avoir un prix. Les taxes de votre configuration s’ajoutent au paiement. Les sièges sont retenus environ 30 minutes. Les remboursements se font dans votre compte Stripe ou PayPal.</p>
          )}
        </>
      )}
    </>
  );
}

interface Props {
  gestionnaireId: number;
  onglet: OngletBilletterie | null;      // null = caché (le brouillon est gardé)
  etatPaiement: EtatPaiement | null;
  aller: (page: string) => void;
  onEnregistre: () => void;
  onModifie: (modifie: boolean) => void;
}

export default function ConfigBilletterieSpectacle({ gestionnaireId, onglet, etatPaiement, aller, onEnregistre, onModifie }: Props) {
  const [config, setConfig] = useState<ConfigSpectacle | null>(null);
  const [erreur, setErreur] = useState('');
  const [modifie, setModifie] = useState(false);
  const [envoi, setEnvoi] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; texte: string } | null>(null);
  const [choix, setChoix] = useState<((url: string) => void) | null>(null);

  const charger = useCallback(() => {
    setErreur('');
    lireConfig(gestionnaireId).then(setConfig).catch(() => setErreur('Impossible de charger vos réglages. Rien n’a été modifié.'));
  }, [gestionnaireId]);
  useEffect(() => { charger(); }, [charger]);

  useEffect(() => {
    onModifie(modifie);
    if (!modifie) return;
    const avertir = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', avertir);
    return () => window.removeEventListener('beforeunload', avertir);
  }, [modifie, onModifie]);

  const maj: Maj = (champ, valeur) => {
    setConfig(c => (c ? { ...c, [champ]: valeur } : c));
    setModifie(true);
    setMessage(null);
  };

  const outils: OutilsPhoto = {
    envoyer: async f => {
      setMessage(null);
      try {
        return await televerser(String(gestionnaireId), f);
      } catch (e) {
        setMessage({ ok: false, texte: e instanceof Error ? e.message : 'Le téléversement a échoué.' });
        return null;
      }
    },
    mesPhotos: appliquer => setChoix(() => appliquer),
  };

  const enregistrer = async () => {
    if (!config) return;
    setEnvoi(true);
    setMessage(null);
    try {
      const spectacle: any = { ...(await lireConfig(gestionnaireId)) };
      CLES_BILLETTERIE.forEach(cle => { spectacle[cle] = config[cle]; });
      const r = await fetch(`${API}/studio/sites/${gestionnaireId}/config`, {
        method: 'PUT', headers: entetes(), body: JSON.stringify({ config: { spectacle }, template_id: 'reservation-spectacle' }),
      });
      if (!r.ok) throw new Error((await r.json().catch(() => null))?.message || '');
      setModifie(false);
      setMessage({ ok: true, texte: '✓ Enregistré' });
      onEnregistre();
    } catch (e) {
      setMessage({ ok: false, texte: (e instanceof Error && e.message !== 'lecture' && e.message) || 'L’enregistrement a échoué. Réessayez.' });
    }
    setEnvoi(false);
  };

  if (!onglet) return null;
  if (!config) {
    return (
      <p style={{ color: 'rgba(255,255,255,0.6)', textAlign: 'center', padding: 30 }}>
        {erreur || 'Chargement…'}
        {erreur && <><br /><button type="button" style={{ ...styleBouton, marginTop: 10 }} onClick={charger}>Réessayer</button></>}
      </p>
    );
  }

  return (
    <div style={{ maxWidth: 760, background: '#fff', color: '#1a1a1a', borderRadius: 14, padding: '2px 16px 16px' }}>
      {onglet === 'representations' && <Representations config={config} maj={maj} outils={outils} />}
      {onglet === 'salles' && <Salles config={config} maj={maj} />}
      {onglet === 'paiement' && <Paiement config={config} maj={maj} etat={etatPaiement} aller={aller} />}
      <div style={{ position: 'sticky', bottom: 0, background: '#fff', borderTop: '1px solid #eee', padding: '12px 0 2px', marginTop: 16, display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
        <button type="button" disabled={envoi || !modifie} onClick={enregistrer}
          style={{ ...styleBouton, border: 'none', color: '#fff', background: modifie ? '#a8873f' : '#bbb', padding: '11px 22px', fontSize: 14 }}>
          {envoi ? 'Enregistrement…' : 'Enregistrer'}
        </button>
        {message && <span role="status" style={{ fontSize: 13, color: message.ok ? '#16a34a' : '#dc2626' }}>{message.texte}</span>}
        {!message && modifie && <span style={{ fontSize: 12, color: '#b45309' }}>Modifications non enregistrées</span>}
      </div>
      {choix && <ModalePhotos gestionnaireId={String(gestionnaireId)} onFermer={() => setChoix(null)} onChoisir={url => { choix(url); setChoix(null); }} />}
    </div>
  );
}