// src/pages/gestionnaire/ConfigTemplatePaysager.tsx
// e-Vend Studio — Page config du template « Entretien Paysager » (vitrine-paysager)
// Le contenu est enregistré dans config.paysager du site (les anciens réglages « à plat » sont repris au chargement).

import { useState } from 'react';
import TemplatePaysager, { CONFIG_PAYSAGER_DEFAUT, completerPaysager, lireConfigPaysager } from '../../templates/TemplatePaysager';
import type { ConfigPaysager, ServicePaysager, AvisPaysager, EtapeProcessus, SectionConfig } from '../../templates/TemplatePaysager';
import CadreEditeurVitrine, { Champ, ChampPhoto, Liste, Titre, styleBouton, styleChamp } from './CadreEditeurVitrine';

const ONGLETS = [
  { id: 'identite', nom: '🏷️ Accueil' },
  { id: 'apparence', nom: '🎨 Apparence' },
  { id: 'sections', nom: '📐 Sections' },
  { id: 'apropos', nom: '📊 À propos' },
  { id: 'services', nom: '🌿 Services' },
  { id: 'processus', nom: '⚙️ Processus' },
  { id: 'avis', nom: '⭐ Avis' },
  { id: 'galerie', nom: '📸 Galerie' },
  { id: 'devis', nom: '📋 Soumission' },
  { id: 'contact', nom: '📍 Contact' },
];

const PALETTES = [
  { nom: 'Vert citron', cf: '#0f1a0f', cfc: '#1a2e1a', ca: '#b5e24a' },
  { nom: 'Ardoise & cyan', cf: '#0d1a26', cfc: '#162035', ca: '#22d3ee' },
  { nom: 'Charbon & orange', cf: '#1a1210', cfc: '#2a1f1a', ca: '#f97316' },
  { nom: 'Nuit & violet', cf: '#120a20', cfc: '#1e1030', ca: '#a78bfa' },
  { nom: 'Forêt & or', cf: '#0d1a12', cfc: '#162418', ca: '#f59e0b' },
  { nom: 'Noir & blanc', cf: '#0a0a0a', cfc: '#141414', ca: '#f5f5f5' },
  { nom: 'Pâle & vert', cf: '#f7faf2', cfc: '#ffffff', ca: '#3f7d20' },
];

const COULEURS = [
  { champ: 'couleurFond', libelle: 'Fond principal' },
  { champ: 'couleurFondCarte', libelle: 'Fond des cartes' },
  { champ: 'couleurAccent', libelle: 'Accent (boutons, titres)' },
] as const;

type Maj = <K extends keyof ConfigPaysager>(champ: K, valeur: ConfigPaysager[K]) => void;
type CleTexte = { [K in keyof ConfigPaysager]: ConfigPaysager[K] extends string ? K : never }[keyof ConfigPaysager];

// Une ligne de texte par élément (bandeau, horaires, services du formulaire)
function ListeTextes({ valeurs, onChange, ajouter, max, nom }: { valeurs: string[]; onChange: (v: string[]) => void; ajouter: string; max: number; nom: string }) {
  return (
    <Liste<{ v: string }> elements={valeurs.map(v => ({ v }))} onChange={l => onChange(l.map(x => x.v))} max={max} ajouter={ajouter} vide={{ v: '' }}
      rendu={(x, m) => <Champ label={nom} valeur={x.v} onChange={v => m({ v })} max={60} />} />
  );
}

function Reinitialiser({ onConfirmer }: { onConfirmer: () => void }) {
  const [confirmer, setConfirmer] = useState(false);
  if (!confirmer) return <button type="button" style={{ ...styleBouton, width: '100%', marginTop: 20, color: '#dc2626' }} onClick={() => setConfirmer(true)}>🗑️ Remettre tout le contenu d’exemple</button>;
  return (
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', background: '#fef2f2', borderRadius: 8, padding: 10, marginTop: 20 }}>
      <span style={{ flex: '1 1 160px', fontSize: 13, color: '#991b1b' }}>Tout votre contenu sera remplacé (après Enregistrer).</span>
      <button type="button" style={{ ...styleBouton, background: '#dc2626', borderColor: '#dc2626', color: '#fff' }} onClick={() => { onConfirmer(); setConfirmer(false); }}>Confirmer</button>
      <button type="button" style={styleBouton} onClick={() => setConfirmer(false)}>Annuler</button>
    </div>
  );
}

function Sections({ sections, onChange }: { sections: SectionConfig[]; onChange: (s: SectionConfig[]) => void }) {
  const numeroter = (l: SectionConfig[]) => onChange(l.map((s, i) => ({ ...s, ordre: i + 1 })));
  const deplacer = (i: number, pas: number) => { const a = [...sections]; [a[i], a[i + pas]] = [a[i + pas], a[i]]; numeroter(a); };
  return (
    <>
      <p style={{ fontSize: 13, color: '#555', marginTop: 0 }}>Cochez les sections de la page d’accueil et changez leur ordre. Une section sans contenu ne s’affiche pas.</p>
      {sections.map((s, i) => (
        <div key={s.id} style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#f7f7f5', borderRadius: 10, padding: 10, marginBottom: 8 }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1, minWidth: 0, fontSize: 14, cursor: 'pointer' }}>
            <input type="checkbox" checked={s.actif} onChange={() => numeroter(sections.map(x => (x.id === s.id ? { ...x, actif: !x.actif } : x)))} style={{ width: 18, height: 18 }} />
            {s.label}
          </label>
          <button type="button" style={styleBouton} aria-label={`Monter ${s.label}`} disabled={i === 0} onClick={() => deplacer(i, -1)}>↑</button>
          <button type="button" style={styleBouton} aria-label={`Descendre ${s.label}`} disabled={i === sections.length - 1} onClick={() => deplacer(i, 1)}>↓</button>
        </div>
      ))}
    </>
  );
}

interface Props {
  vendeurId: string;
  onSauvegarde: (config: any) => Promise<void>;
}

export default function ConfigTemplatePaysager({ vendeurId, onSauvegarde }: Props) {
  return (
    <CadreEditeurVitrine<ConfigPaysager>
      vendeurId={vendeurId}
      cle="paysager"
      nom="votre site"
      defaut={CONFIG_PAYSAGER_DEFAUT}
      completer={completerPaysager}
      lire={lireConfigPaysager}
      onSauvegarde={onSauvegarde}
      onglets={ONGLETS}
      apercu={config => <TemplatePaysager config={config} vendeurId={Number(vendeurId)} isPreview />}
      panneau={(onglet, config, maj: Maj, outils) => {
        const champ = (cle: CleTexte, label: string, max = 80, lignes?: number, aide?: string) => (
          <Champ key={cle} label={label} valeur={config[cle]} onChange={v => maj(cle, v)} max={max} lignes={lignes} aide={aide} />
        );
        const photo = (cle: CleTexte, label: string) => <ChampPhoto label={label} valeur={config[cle]} onChange={v => maj(cle, v)} outils={outils} />;
        return (
          <>
            {onglet === 'identite' && (
              <>
                <Titre>Votre entreprise</Titre>
                {champ('nomEntreprise', 'Nom de l’entreprise', 50)}
                {photo('logoUrl', 'Logo (facultatif)')}
                <Titre>Accueil</Titre>
                {champ('heroSurtitre', 'Ligne au-dessus du titre', 80)}
                {champ('slogan', 'Slogan (1re partie)', 50)}
                {champ('sloganAccent', 'Slogan (2e partie, en couleur)', 40)}
                {champ('description', 'Description', 300, 3)}
                {champ('boutonsDevis', 'Texte du bouton de soumission', 40)}
                {champ('bandeau', 'Bandeau défilant (séparer par des virgules)', 200, 2, 'Vide = pas de bandeau.')}
                {photo('photoHero', 'Grande photo de fond')}
                <Titre>Appel à l’action final</Titre>
                {champ('titreCTA', 'Titre', 90, 2)}
                {photo('photoCTA', 'Photo de fond')}
                <Reinitialiser onConfirmer={() => (Object.keys(CONFIG_PAYSAGER_DEFAUT) as (keyof ConfigPaysager)[]).forEach(k => maj(k, CONFIG_PAYSAGER_DEFAUT[k]))} />
              </>
            )}

            {onglet === 'apparence' && (
              <>
                <Titre>Palettes</Titre>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {PALETTES.map(p => (
                    <button key={p.nom} type="button" aria-pressed={config.couleurFond === p.cf && config.couleurAccent === p.ca}
                      onClick={() => { maj('couleurFond', p.cf); maj('couleurFondCarte', p.cfc); maj('couleurAccent', p.ca); }}
                      style={{ ...styleBouton, flex: '1 1 130px', display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ width: 20, height: 20, borderRadius: 5, background: p.cf, border: `4px solid ${p.ca}`, flexShrink: 0 }} />{p.nom}
                    </button>
                  ))}
                </div>
                <Titre>Couleurs</Titre>
                {COULEURS.map(({ champ: c, libelle }) => (
                  <div key={c} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                    <input type="color" aria-label={libelle} value={config[c]} onChange={e => maj(c, e.target.value)} style={{ width: 46, height: 36, border: '1.5px solid #e5e7eb', borderRadius: 8, padding: 2, cursor: 'pointer' }} />
                    <span style={{ fontSize: 14 }}>{libelle}</span>
                  </div>
                ))}
                <p style={{ fontSize: 12, color: '#888' }}>La couleur du texte s’ajuste seule au fond choisi. Choisissez un accent qui contraste avec le fond.</p>
              </>
            )}

            {onglet === 'sections' && <Sections sections={config.sections} onChange={s => maj('sections', s)} />}

            {onglet === 'apropos' && (
              <>
                {champ('aproposSurtitre', 'Petit titre', 40)}
                {champ('aproposTitre1', 'Titre (1re partie)', 50)}
                {champ('aproposTitre2', 'Titre (2e partie, en couleur)', 50)}
                {champ('aproposTexte', 'Texte', 500, 4)}
                {photo('photoAPropos', 'Photo (aussi utilisée dans Processus)')}
                <Titre>Pastille sur la photo (facultative)</Titre>
                {champ('badgeTitre', 'Grand texte', 12)}
                {champ('badgeTexte', 'Petit texte', 40, undefined, 'N’annoncez une garantie que si vous l’offrez vraiment.')}
                <Titre>Statistiques</Titre>
                <Liste<{ valeur: string; label: string }> elements={config.stats} onChange={l => maj('stats', l)} max={4} ajouter="+ Ajouter une statistique" vide={{ valeur: '', label: '' }}
                  rendu={(s, m) => (
                    <>
                      <Champ label="Chiffre" valeur={s.valeur} onChange={v => m({ valeur: v })} placeholder="7+" max={12} />
                      <Champ label="Libellé" valeur={s.label} onChange={v => m({ label: v })} max={40} />
                    </>
                  )} />
              </>
            )}

            {onglet === 'services' && (
              <>
                {champ('servicesSurtitre', 'Petit titre', 40)}
                {champ('servicesTitre', 'Titre', 80, 2)}
                <Liste<ServicePaysager> elements={config.services} onChange={l => maj('services', l)} max={12} ajouter="+ Ajouter un service" vide={{ nom: '', description: '', photo: '', icone: '🌿' }}
                  rendu={(s, m) => (
                    <>
                      <Champ label="Nom" valeur={s.nom} onChange={v => m({ nom: v })} max={50} />
                      <Champ label="Icône (emoji)" valeur={s.icone} onChange={v => m({ icone: v })} max={4} />
                      <Champ label="Description" valeur={s.description} onChange={v => m({ description: v })} max={200} lignes={2} />
                      <ChampPhoto label="Photo" valeur={s.photo} onChange={v => m({ photo: v })} outils={outils} />
                    </>
                  )} />
              </>
            )}

            {onglet === 'processus' && (
              <>
                {champ('processusSurtitre', 'Petit titre', 40)}
                {champ('processusTitre', 'Titre', 60)}
                {champ('processusTexte', 'Texte', 300, 3)}
                <Liste<EtapeProcessus> elements={config.etapes} onChange={l => maj('etapes', l)} max={8} ajouter="+ Ajouter une étape" vide={{ numero: String(config.etapes.length + 1), titre: '', description: '' }}
                  rendu={(e, m) => (
                    <>
                      <Champ label="Numéro" valeur={e.numero} onChange={v => m({ numero: v })} max={3} />
                      <Champ label="Titre" valeur={e.titre} onChange={v => m({ titre: v })} max={50} />
                      <Champ label="Description" valeur={e.description} onChange={v => m({ description: v })} max={250} lignes={2} />
                    </>
                  )} />
              </>
            )}

            {onglet === 'avis' && (
              <>
                <p role="note" style={{ fontSize: 13, background: '#fef3c7', border: '1px solid #f59e0b', color: '#78350f', borderRadius: 8, padding: 12, marginTop: 0 }}>
                  Publiez seulement de vrais avis, avec l’accord de la personne. Sans avis, la section est masquée.
                </p>
                {champ('avisSurtitre', 'Petit titre', 40)}
                {champ('avisTitre1', 'Titre (1re partie)', 50)}
                {champ('avisTitre2', 'Titre (2e partie, en couleur)', 50)}
                {champ('avisTexte', 'Texte (facultatif)', 250, 2)}
                <Liste<AvisPaysager> elements={config.avis} onChange={l => maj('avis', l)} max={12} ajouter="+ Ajouter un avis" vide={{ texte: '', auteur: '', ville: '', photo: '', note: 5 }}
                  rendu={(a, m) => (
                    <>
                      <Champ label="Texte de l’avis" valeur={a.texte} onChange={v => m({ texte: v })} max={400} lignes={3} />
                      <Champ label="Auteur" valeur={a.auteur} onChange={v => m({ auteur: v })} max={50} />
                      <Champ label="Ville" valeur={a.ville} onChange={v => m({ ville: v })} max={50} />
                      <ChampPhoto label="Photo (facultative)" valeur={a.photo} onChange={v => m({ photo: v })} outils={outils} />
                      <label style={{ display: 'block', marginBottom: 12, fontSize: 12, fontWeight: 700 }}>Note
                        <select value={a.note} onChange={e => m({ note: Number(e.target.value) })} style={styleChamp}>
                          {[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n} étoile{n > 1 ? 's' : ''}</option>)}
                        </select>
                      </label>
                    </>
                  )} />
              </>
            )}

            {onglet === 'galerie' && (
              <>
                {champ('galerieSurtitre', 'Petit titre', 40)}
                {champ('galerieTitre1', 'Titre (1re partie)', 40)}
                {champ('galerieTitre2', 'Titre (2e partie, en couleur)', 40)}
                {champ('galerieTexte', 'Texte', 250, 2)}
                <Liste<{ url: string }> elements={config.galerie.map(url => ({ url }))} onChange={l => maj('galerie', l.map(x => x.url))} max={12} ajouter="+ Ajouter une photo" vide={{ url: '' }}
                  rendu={(p, m) => <ChampPhoto label="Photo" valeur={p.url} onChange={v => m({ url: v })} outils={outils} />} />
              </>
            )}

            {onglet === 'devis' && (
              <>
                <p style={{ fontSize: 13, color: '#555', background: '#f7f7f5', borderRadius: 8, padding: 12, marginTop: 0 }}>
                  Les demandes arrivent dans <strong>MESSAGERIE › Messages via formulaire contact</strong>. Aucun courriel n’est envoyé.
                </p>
                {champ('devisSurtitre', 'Petit titre (aussi le bouton du menu)', 30)}
                {champ('titreDevis', 'Titre (2 derniers mots en couleur)', 70)}
                {champ('sousTitreDevis', 'Description', 300, 3)}
                {champ('formTitre', 'Titre du formulaire', 50)}
                <Titre>Choix « Service souhaité »</Titre>
                <ListeTextes valeurs={config.servicesDevis} onChange={v => maj('servicesDevis', v)} ajouter="+ Ajouter un choix" max={15} nom="Service" />
              </>
            )}

            {onglet === 'contact' && (
              <>
                <Titre>Coordonnées (vide = masqué)</Titre>
                {champ('adresse', 'Adresse', 100)}
                {champ('ville', 'Ville et code postal', 80)}
                {champ('telephone', 'Téléphone', 30)}
                {champ('email', 'Courriel', 120)}
                <Titre>Horaires</Titre>
                <ListeTextes valeurs={config.horaires} onChange={v => maj('horaires', v)} ajouter="+ Ajouter une plage" max={8} nom="Plage horaire" />
                <Titre>Bas de page</Titre>
                {champ('footerTexte', 'Phrase sous le logo', 160, 2)}
              </>
            )}
          </>
        );
      }}
    />
  );
}