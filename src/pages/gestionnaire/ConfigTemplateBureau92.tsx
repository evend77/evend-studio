// src/pages/gestionnaire/ConfigTemplateBureau92.tsx
// e-Vend Studio — Page config du template « Bureau 92 » (vitrine-bureau92)
// Le contenu est enregistré dans config.bureau92 du site.

import TemplateBureau92, { CONFIG_BUREAU92_DEFAUT, completerBureau92 } from '../../templates/TemplateBureau92';
import type { ConfigBureau92 } from '../../templates/TemplateBureau92';
import CadreEditeurVitrine, { Champ, ChampPhoto, Liste, Titre, styleBouton } from './CadreEditeurVitrine';

const ONGLETS = [
  { id: 'accueil', nom: '🏠 Accueil' },
  { id: 'programmes', nom: '🧩 Services' },
  { id: 'projets', nom: '📁 Réalisations' },
  { id: 'forfaits', nom: '📦 Forfaits' },
  { id: 'contact', nom: '✉️ Contact' },
  { id: 'style', nom: '🎨 Style' },
];

const PALETTES = [
  { nom: 'Prune', bureau: '#5b6b8c', fenetre: '#d9d5cc', barre: '#46286e', accent: '#e2a600' },
  { nom: 'Forêt', bureau: '#3f6b57', fenetre: '#ddd8c4', barre: '#1f4a38', accent: '#d9822b' },
  { nom: 'Brique', bureau: '#8a5a52', fenetre: '#e4ddd2', barre: '#7a2e2e', accent: '#e7b44c' },
  { nom: 'Ardoise', bureau: '#2f3a45', fenetre: '#cfd3d8', barre: '#14202b', accent: '#3fb7a4' },
];

const SECTIONS = [
  ['programmes', 'Services'], ['projets', 'Réalisations'], ['forfaits', 'Forfaits'], ['apropos', 'À propos'], ['contact', 'Contact (formulaire)'],
] as const;

interface Props {
  vendeurId: string;
  onSauvegarde: (config: any) => Promise<void>;
}

export default function ConfigTemplateBureau92({ vendeurId, onSauvegarde }: Props) {
  return (
    <CadreEditeurVitrine<ConfigBureau92>
      vendeurId={vendeurId}
      cle="bureau92"
      nom="votre Bureau 92"
      defaut={CONFIG_BUREAU92_DEFAUT}
      completer={completerBureau92}
      onSauvegarde={onSauvegarde}
      onglets={ONGLETS}
      apercu={config => <TemplateBureau92 config={config} vendeurId={Number(vendeurId)} isPreview />}
      panneau={(onglet, config, maj, outils) => (
        <>
          {onglet === 'accueil' && (
            <>
              <Titre>Votre entreprise</Titre>
              <Champ label="Nom" valeur={config.nom} onChange={v => maj('nom', v)} max={40} />
              <Champ label="Nom de votre « système »" valeur={config.nomSysteme} onChange={v => maj('nomSysteme', v)} max={24} aide="Affiché au démarrage et dans le bas de l’écran." />
              <Titre>Fenêtre de bienvenue</Titre>
              <Champ label="Titre" valeur={config.titreAccueil} onChange={v => maj('titreAccueil', v)} max={30} />
              <Champ label="Texte" valeur={config.accueil} onChange={v => maj('accueil', v)} lignes={5} max={600} />
              <Champ label="Texte du bouton" valeur={config.boutonAccueil} onChange={v => maj('boutonAccueil', v)} max={30} />
              <Titre>À propos (bloc-notes)</Titre>
              <Champ label="Titre" valeur={config.titreApropos} onChange={v => maj('titreApropos', v)} max={30} />
              <Champ label="Texte" valeur={config.apropos} onChange={v => maj('apropos', v)} lignes={10} max={2000} />
            </>
          )}

          {onglet === 'programmes' && (
            <>
              <Titre>Vos services</Titre>
              <Champ label="Titre de la fenêtre" valeur={config.titreProgrammes} onChange={v => maj('titreProgrammes', v)} max={30} />
              <Liste elements={config.programmes} onChange={l => maj('programmes', l)} max={12} ajouter="+ Ajouter un service"
                vide={{ nom: '', desc: '' }}
                rendu={(x, m) => (
                  <>
                    <Champ valeur={x.nom} placeholder="Nom du service" max={40} onChange={v => m({ nom: v })} />
                    <Champ valeur={x.desc} placeholder="Description" lignes={2} max={180} onChange={v => m({ desc: v })} />
                  </>
                )} />
            </>
          )}

          {onglet === 'projets' && (
            <>
              <Titre>Vos réalisations</Titre>
              <Champ label="Titre de la fenêtre" valeur={config.titreProjets} onChange={v => maj('titreProjets', v)} max={30} />
              <Liste elements={config.projets} onChange={l => maj('projets', l)} max={12} ajouter="+ Ajouter une réalisation"
                vide={{ nom: '', desc: '', annee: '', photo: '', url: '' }}
                rendu={(x, m) => (
                  <>
                    <Champ valeur={x.nom} placeholder="Nom du projet" max={40} onChange={v => m({ nom: v })} />
                    <Champ valeur={x.desc} placeholder="Description" lignes={2} max={220} onChange={v => m({ desc: v })} />
                    <Champ valeur={x.annee} placeholder="Année" max={10} onChange={v => m({ annee: v })} />
                    <Champ valeur={x.url} placeholder="Adresse du site (facultatif)" onChange={v => m({ url: v })} />
                    <ChampPhoto label="Capture d’écran (facultatif)" valeur={x.photo} onChange={v => m({ photo: v })} outils={outils} />
                  </>
                )} />
            </>
          )}

          {onglet === 'forfaits' && (
            <>
              <Titre>Vos forfaits</Titre>
              <Champ label="Titre de la fenêtre" valeur={config.titreForfaits} onChange={v => maj('titreForfaits', v)} max={30} />
              <Liste elements={config.forfaits} onChange={l => maj('forfaits', l)} max={3} ajouter="+ Ajouter un forfait"
                vide={{ nom: '', prix: '', details: '', vedette: false }}
                rendu={(x, m) => (
                  <>
                    <Champ valeur={x.nom} placeholder="Nom du forfait" max={24} onChange={v => m({ nom: v })} />
                    <Champ valeur={x.prix} placeholder="Prix" max={20} onChange={v => m({ prix: v })} />
                    <Champ valeur={x.details} placeholder="Un élément inclus par ligne" lignes={5} max={400} onChange={v => m({ details: v })} />
                    <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 13, marginBottom: 10 }}>
                      <input type="checkbox" checked={x.vedette} onChange={e => m({ vedette: e.target.checked })} />Étiquette « Populaire »
                    </label>
                  </>
                )} />
              <Champ label="Note sous les forfaits" valeur={config.noteForfaits} onChange={v => maj('noteForfaits', v)} max={120} />
            </>
          )}

          {onglet === 'contact' && (
            <>
              <Titre>Formulaire de contact</Titre>
              <p style={{ fontSize: 12, color: '#777', marginTop: 0 }}>Les messages arrivent à l’adresse courriel de votre compte.</p>
              <Champ label="Titre de la fenêtre" valeur={config.titreContact} onChange={v => maj('titreContact', v)} max={30} />
              <Champ label="Texte d’introduction" valeur={config.texteContact} onChange={v => maj('texteContact', v)} lignes={2} max={200} />
              <Champ label="Téléphone affiché" valeur={config.telephone} onChange={v => maj('telephone', v)} max={30} />
              <Champ label="Courriel affiché" valeur={config.courriel} onChange={v => maj('courriel', v)} max={120} />
              <Champ label="Adresse" valeur={config.adresse} onChange={v => maj('adresse', v)} max={150} />
            </>
          )}

          {onglet === 'style' && (
            <>
              <Titre>Palettes</Titre>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {PALETTES.map(p => (
                  <button key={p.nom} type="button" style={{ ...styleBouton, display: 'flex', alignItems: 'center', gap: 8 }}
                    onClick={() => { maj('couleurBureau', p.bureau); maj('couleurFenetre', p.fenetre); maj('couleurBarre', p.barre); maj('couleurAccent', p.accent); }}>
                    <span style={{ width: 14, height: 14, borderRadius: '50%', background: p.barre, border: `3px solid ${p.bureau}` }} />{p.nom}
                  </button>
                ))}
              </div>
              <Titre>Couleurs</Titre>
              {([['couleurBureau', 'Fond du bureau'], ['couleurFenetre', 'Fenêtres'], ['couleurBarre', 'Barres de titre'], ['couleurAccent', 'Accent']] as const).map(([k, nom]) => (
                <label key={k} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, fontSize: 13, fontWeight: 600 }}>
                  {nom}
                  <input type="color" value={config[k]} onChange={e => maj(k, e.target.value)} style={{ width: 46, height: 34, border: '1px solid #ddd', borderRadius: 6, background: '#fff' }} />
                </label>
              ))}
              <Titre>Effets</Titre>
              <label style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10, fontSize: 14 }}>
                <input type="checkbox" checked={config.trame} onChange={e => maj('trame', e.target.checked)} />Trame pointillée sur le bureau
              </label>
              <label style={{ display: 'flex', gap: 10, alignItems: 'center', fontSize: 14 }}>
                <input type="checkbox" checked={config.demarrage} onChange={e => maj('demarrage', e.target.checked)} />Écran de démarrage (visible sur le site, pas dans cet aperçu)
              </label>
              <Titre>Fenêtres affichées</Titre>
              {SECTIONS.map(([k, nom]) => (
                <label key={k} style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10, fontSize: 14 }}>
                  <input type="checkbox" checked={config.sections[k]} onChange={e => maj('sections', { ...config.sections, [k]: e.target.checked })} />{nom}
                </label>
              ))}
            </>
          )}
        </>
      )}
    />
  );
}