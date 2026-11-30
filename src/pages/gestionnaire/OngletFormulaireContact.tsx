// src/pages/gestionnaire/OngletFormulaireContact.tsx
// e-Vend Studio — Onglet « Formulaire » des pages config des vitrines.

import { useState } from 'react';
import { POLICES_FORMULAIRE, estFixe } from '../../addons/contact/formulairePersoVitrine';
import type { FormulairePerso } from '../../addons/contact/formulairePersoVitrine';
import type { ChampFormulaire, ChampType } from '../../addons/contact/AddonContactVitrine';

const TYPES: [ChampType, string][] = [['text', 'Texte court'], ['tel', 'Téléphone'], ['textarea', 'Zone de texte'], ['select', 'Menu déroulant'], ['checkbox', 'Case à cocher'], ['date', 'Date'], ['time', 'Heure'], ['email', 'Courriel']];
// Pas de « date » : les formulaires avec une date sont traités comme des demandes spéciales
const TYPES_PERSO = TYPES.filter(([t]) => t !== 'date' && t !== 'email');

const style = { width: '100%', padding: '9px 12px', border: '1.5px solid #e5e7eb', borderRadius: 8, fontSize: 14, color: '#1a1a1a', background: '#fff', boxSizing: 'border-box', fontFamily: 'inherit' } as const;
const bouton = { padding: '7px 12px', border: '1.5px solid #e5e7eb', borderRadius: 8, background: '#fff', color: '#333', fontSize: 12, fontWeight: 600, cursor: 'pointer' } as const;
const titre = { fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.12em', color: '#999', margin: '22px 0 12px', paddingBottom: 8, borderBottom: '1px solid #eee' } as const;
const note = { fontSize: 12, color: '#666', background: '#f7f7f5', borderRadius: 8, padding: '9px 11px', lineHeight: 1.5, margin: '12px 0' } as const;
const coche = { display: 'flex', gap: 8, alignItems: 'center', fontSize: 13, cursor: 'pointer' } as const;

function Texte({ label, valeur, onChange, max = 80, placeholder }: { label: string; valeur: string; onChange: (v: string) => void; max?: number; placeholder?: string }) {
  return (
    <label style={{ display: 'block', marginBottom: 12 }}>
      <span style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#333', marginBottom: 5 }}>{label}</span>
      <input type="text" aria-label={label} value={valeur} maxLength={max} placeholder={placeholder} onChange={e => onChange(e.target.value)} style={style} />
    </label>
  );
}

// Garde le texte tel que tapé pour que la touche Entrée crée bien une nouvelle ligne
function Options({ valeurs, onChange }: { valeurs: string[]; onChange: (v: string[]) => void }) {
  const [texte, setTexte] = useState(valeurs.join('\n'));
  return (
    <label style={{ display: 'block', marginBottom: 10 }}>
      <span style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#333', marginBottom: 5 }}>Choix (un par ligne)</span>
      <textarea aria-label="Choix (un par ligne)" rows={4} value={texte} style={{ ...style, resize: 'vertical' }}
        onChange={e => { setTexte(e.target.value); onChange(e.target.value.split('\n').map(x => x.trim()).filter(Boolean)); }} />
    </label>
  );
}

export default function OngletFormulaireContact({ valeur, onChange, cle }: { valeur: FormulairePerso; onChange: (v: FormulairePerso) => void; cle: string }) {
  const maj = (morceau: Partial<FormulairePerso>) => onChange({ ...valeur, ...morceau });
  const majChamp = (i: number, morceau: Partial<ChampFormulaire>) => maj({ champs: valeur.champs.map((c, n) => (n === i ? { ...c, ...morceau } : c)) });
  const deplacer = (i: number, pas: number) => {
    const a = [...valeur.champs];
    [a[i], a[i + pas]] = [a[i + pas], a[i]];
    maj({ champs: a });
  };
  const ajouter = (champ: Omit<ChampFormulaire, 'id'> & { id?: string }) =>
    maj({ champs: [...valeur.champs, { ...champ, id: champ.id || `champ_${Date.now()}` }] });
  const absent = (id: string) => !valeur.champs.some(c => c.id === id);
  const special = cle === 'boulangerie';

  return (
    <>
      <p style={note}>Les messages arrivent dans <strong>MESSAGERIE</strong>. Ces réglages vous suivent si vous changez de template vitrine.</p>
      <label style={{ ...coche, fontWeight: 700, margin: '14px 0' }}>
        <input type="checkbox" checked={valeur.actif} onChange={e => maj({ actif: e.target.checked })} />
        Personnaliser le formulaire
      </label>

      {!valeur.actif && <p style={note}>Le formulaire d’origine de votre template est utilisé.</p>}

      {valeur.actif && (
        <>
          {special && <p style={note}>Ce template a un <strong>formulaire de commande spéciale</strong> : seules les couleurs, la police et la taille s’y appliquent.</p>}
          {['bistro', 'resto', 'salon'].includes(cle) && <p style={note}>La demande de table ou de rendez-vous garde ses champs et ses textes : seules les couleurs, la police et la taille s’y appliquent.</p>}

          {!special && (
            <>
              <h3 style={titre}>Textes (vide = texte du template)</h3>
              <Texte label="Titre du formulaire" valeur={valeur.titre} onChange={v => maj({ titre: v })} />
              <Texte label="Sous-titre" valeur={valeur.sousTitre} onChange={v => maj({ sousTitre: v })} max={160} />
              <Texte label="Texte du bouton" valeur={valeur.boutonTexte} onChange={v => maj({ boutonTexte: v })} max={40} />
              <Texte label="Titre après l’envoi" valeur={valeur.messageSuccesTitre} onChange={v => maj({ messageSuccesTitre: v })} max={60} />
              <Texte label="Message après l’envoi" valeur={valeur.messageSuccesTexte} onChange={v => maj({ messageSuccesTexte: v })} max={200} />

              <h3 style={titre}>Champs</h3>
              {valeur.champs.map((c, i) => {
                const fixe = estFixe(c.id);
                return (
                  <div key={c.id} data-champ={c.id} style={{ background: '#f7f7f5', borderRadius: 10, padding: 10, marginBottom: 10 }}>
                    <Texte label="Libellé" valeur={c.label} onChange={v => majChamp(i, { label: v })} max={c.type === 'checkbox' ? 200 : 60} />
                    <Texte label="Texte d’exemple dans la case" valeur={c.placeholder || ''} onChange={v => majChamp(i, { placeholder: v })} />
                    {!fixe && !['telephone', 'sujet', 'prenom'].includes(c.id) && (
                      <select aria-label="Type de champ" value={c.type} onChange={e => majChamp(i, { type: e.target.value as ChampType })} style={{ ...style, marginBottom: 10 }}>
                        {TYPES_PERSO.map(([v, nom]) => <option key={v} value={v}>{nom}</option>)}
                      </select>
                    )}
                    {c.type === 'select' && <Options valeurs={c.options || []} onChange={options => majChamp(i, { options })} />}
                    <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginBottom: 10 }}>
                      {fixe
                        ? <span style={{ fontSize: 12, color: '#888' }}>Toujours présent et obligatoire</span>
                        : <label style={coche}><input type="checkbox" checked={!!c.requis} onChange={e => majChamp(i, { requis: e.target.checked })} />Obligatoire</label>}
                      <label style={coche}><input type="checkbox" checked={!!c.largeurPleine} onChange={e => majChamp(i, { largeurPleine: e.target.checked })} />Pleine largeur</label>
                    </div>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button type="button" style={bouton} aria-label={`Monter ${c.label}`} disabled={i === 0} onClick={() => deplacer(i, -1)}>↑</button>
                      <button type="button" style={bouton} aria-label={`Descendre ${c.label}`} disabled={i === valeur.champs.length - 1} onClick={() => deplacer(i, 1)}>↓</button>
                      {!fixe && <button type="button" style={{ ...bouton, marginLeft: 'auto', color: '#dc2626' }} aria-label={`Retirer ${c.label}`} onClick={() => maj({ champs: valeur.champs.filter((_, n) => n !== i) })}>Retirer</button>}
                    </div>
                  </div>
                );
              })}
              {valeur.champs.length < 12 && (
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {absent('prenom') && <button type="button" style={bouton} onClick={() => ajouter({ id: 'prenom', type: 'text', label: 'Prénom' })}>+ Prénom</button>}
                  {absent('telephone') && <button type="button" style={bouton} onClick={() => ajouter({ id: 'telephone', type: 'tel', label: 'Téléphone' })}>+ Téléphone</button>}
                  {absent('sujet') && <button type="button" style={bouton} onClick={() => ajouter({ id: 'sujet', type: 'select', label: 'Sujet', options: ['Question générale', 'Devis', 'Autre'] })}>+ Sujet</button>}
                  {/* Le serveur garde au plus 10 réponses supplémentaires (on en réserve 3 aux choix du template) */}
                  {valeur.champs.filter(c => c.id.startsWith('champ_')).length < 7 && <button type="button" style={bouton} onClick={() => ajouter({ type: 'text', label: 'Nouveau champ' })}>+ Champ personnalisé</button>}
                </div>
              )}
              <p style={note}>Les choix automatiques du template (formule, service, objectif…) et sa case de consentement sont ajoutés d’eux-mêmes.</p>
            </>
          )}

          <h3 style={titre}>Apparence (vide = celle du template)</h3>
          {([['couleurTexte', 'Couleur du texte'], ['couleurAccent', 'Couleur d’accent (bouton, bordures)']] as const).map(([k, nom]) => (
            <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
              <input type="color" aria-label={nom} value={valeur[k] || '#888888'} onChange={e => maj({ [k]: e.target.value })} style={{ width: 46, height: 36, border: '1.5px solid #e5e7eb', borderRadius: 8, padding: 2, cursor: 'pointer' }} />
              <span style={{ fontSize: 13 }}>{nom}{!valeur[k] && ' : template'}</span>
              {valeur[k] && <button type="button" style={{ ...bouton, marginLeft: 'auto' }} onClick={() => maj({ [k]: '' })}>Réinitialiser</button>}
            </div>
          ))}
          <select aria-label="Police" value={valeur.police} onChange={e => maj({ police: e.target.value })} style={{ ...style, marginBottom: 10 }}>
            {POLICES_FORMULAIRE.map(([v, nom]) => <option key={v} value={v}>{nom}</option>)}
          </select>
          <select aria-label="Taille du texte" value={valeur.tailleTexte} onChange={e => maj({ tailleTexte: e.target.value as FormulairePerso['tailleTexte'] })} style={style}>
            <option value="">Taille du template</option>
            <option value="petit">Petit</option>
            <option value="moyen">Moyen</option>
            <option value="grand">Grand</option>
          </select>
        </>
      )}
    </>
  );
}