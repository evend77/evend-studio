// src/pages/gestionnaire/ConfigTemplateRetro.tsx
// e-Vend Studio — Page config du template « Rétro » (vitrine-retro)
// Le contenu est enregistré dans config.vitrineRetro du site.

import TemplateRetro, { CONFIG_RETRO_DEFAUT, POLICES_RETRO, completerRetro, lireConfigRetro } from '../../templates/TemplateRetro';
import type { ConfigRetro, PoliceRetro, SectionRetro } from '../../templates/TemplateRetro';
import CadreEditeurVitrine, { Champ, ChampPhoto, Liste, Titre, styleBouton, styleChamp } from './CadreEditeurVitrine';

const ONGLETS = [
  { id: 'accueil', nom: '🏠 Accueil' },
  { id: 'services', nom: '📋 Spécialités' },
  { id: 'photos', nom: '🖼 Album' },
  { id: 'nouvelles', nom: '📰 Nouvelles' },
  { id: 'contact', nom: '✉️ Livre d’or' },
  { id: 'style', nom: '🎨 Style' },
];

const PALETTES = [
  { nom: 'Sarcelle 95', fond: '#008080', panneau: '#c0c0c0', texte: '#000000', titre: '#000080', lien: '#0000ee', etoiles: false },
  { nom: 'Nuit étoilée', fond: '#05031a', panneau: '#c9c6e0', texte: '#000000', titre: '#3b0a6b', lien: '#0000ee', etoiles: true },
  { nom: 'Bonbon', fond: '#ff99cc', panneau: '#fff4b8', texte: '#2b0030', titre: '#a0007a', lien: '#0033cc', etoiles: false },
  { nom: 'Papier gris', fond: '#d6d3ce', panneau: '#ececec', texte: '#111111', titre: '#800000', lien: '#0000ee', etoiles: false },
];

const SECTIONS: [SectionRetro, string][] = [
  ['bandeau', 'Bandeau défilant'], ['services', 'Spécialités'], ['photos', 'Album photos'], ['nouvelles', 'Nouvelles'],
  ['liens', 'Liens'], ['contact', 'Livre d’or (formulaire)'], ['compteur', 'Compteur de visiteurs'], ['construction', 'Bandes « en construction »'],
];

interface Props {
  vendeurId: string;
  onSauvegarde: (config: any) => Promise<void>;
}

export default function ConfigTemplateRetro({ vendeurId, onSauvegarde }: Props) {
  return (
    <CadreEditeurVitrine<ConfigRetro>
      vendeurId={vendeurId}
      cle="vitrineRetro"
      lire={lireConfigRetro}
      nom="votre site rétro"
      defaut={CONFIG_RETRO_DEFAUT}
      completer={completerRetro}
      onSauvegarde={onSauvegarde}
      onglets={ONGLETS}
      apercu={config => <TemplateRetro config={config} vendeurId={Number(vendeurId)} isPreview />}
      panneau={(onglet, config, maj, outils) => (
        <>
          {onglet === 'accueil' && (
            <>
              <Titre>En haut du site</Titre>
              <Champ label="Nom" valeur={config.nom} onChange={v => maj('nom', v)} max={40} />
              <Champ label="Slogan" valeur={config.slogan} onChange={v => maj('slogan', v)} max={120} />
              <Champ label="Texte du bandeau défilant" valeur={config.texteBandeau} onChange={v => maj('texteBandeau', v)} lignes={2} max={200} />
              <Titre>Mot de bienvenue</Titre>
              <Champ label="Titre" valeur={config.titreBienvenue} onChange={v => maj('titreBienvenue', v)} max={60} />
              <Champ label="Texte" valeur={config.bienvenue} onChange={v => maj('bienvenue', v)} lignes={6} max={900} />
              <ChampPhoto label="Photo d’accueil" valeur={config.photo} onChange={v => maj('photo', v)} outils={outils} />
              <Titre>Petits détails d’époque</Titre>
              <label style={{ display: 'block', marginBottom: 12 }}>
                <span style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#333', marginBottom: 5 }}>Chiffre du compteur de visiteurs</span>
                <input type="number" min={0} max={999999999} aria-label="Chiffre du compteur de visiteurs" value={config.compteur} onChange={e => maj('compteur', Math.max(0, Math.floor(Number(e.target.value) || 0)))} style={styleChamp} />
                <span style={{ display: 'block', fontSize: 11, color: '#888', marginTop: 4 }}>Décoratif : il ne compte pas les visites réelles.</span>
              </label>
              <Champ label="Texte des bandes jaunes" valeur={config.texteConstruction} onChange={v => maj('texteConstruction', v)} max={50} />
              <Champ label="Dernière mise à jour" valeur={config.miseAJour} onChange={v => maj('miseAJour', v)} max={40} />
            </>
          )}

          {onglet === 'services' && (
            <>
              <Titre>Produits ou services</Titre>
              <Champ label="Titre de la section" valeur={config.titreServices} onChange={v => maj('titreServices', v)} max={40} />
              <Liste elements={config.services} onChange={l => maj('services', l)} max={20} ajouter="+ Ajouter un élément"
                vide={{ nom: '', desc: '', prix: '', nouveau: false }}
                rendu={(x, m) => (
                  <>
                    <Champ valeur={x.nom} placeholder="Nom" max={60} onChange={v => m({ nom: v })} />
                    <Champ valeur={x.desc} placeholder="Description" max={160} onChange={v => m({ desc: v })} />
                    <Champ valeur={x.prix} placeholder="Prix (facultatif)" max={20} onChange={v => m({ prix: v })} />
                    <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 13, marginBottom: 10 }}>
                      <input type="checkbox" checked={x.nouveau} onChange={e => m({ nouveau: e.target.checked })} />Étiquette « NOUVEAU ! »
                    </label>
                  </>
                )} />
            </>
          )}

          {onglet === 'photos' && (
            <>
              <Titre>Album photos</Titre>
              <Champ label="Titre de la section" valeur={config.titrePhotos} onChange={v => maj('titrePhotos', v)} max={40} />
              <Liste elements={config.photos} onChange={l => maj('photos', l)} max={12} ajouter="+ Ajouter une photo"
                vide={{ url: '', legende: '' }}
                rendu={(x, m) => (
                  <>
                    <ChampPhoto label="Photo" valeur={x.url} onChange={v => m({ url: v })} outils={outils} />
                    <Champ valeur={x.legende} placeholder="Légende" max={60} onChange={v => m({ legende: v })} />
                  </>
                )} />
            </>
          )}

          {onglet === 'nouvelles' && (
            <>
              <Titre>Quoi de neuf</Titre>
              <Champ label="Titre de la section" valeur={config.titreNouvelles} onChange={v => maj('titreNouvelles', v)} max={40} />
              <Liste elements={config.nouvelles} onChange={l => maj('nouvelles', l)} max={10} ajouter="+ Ajouter une nouvelle"
                vide={{ date: '', texte: '' }}
                rendu={(x, m) => (
                  <>
                    <Champ valeur={x.date} placeholder="Date" max={30} onChange={v => m({ date: v })} />
                    <Champ valeur={x.texte} placeholder="Nouvelle" lignes={2} max={250} onChange={v => m({ texte: v })} />
                  </>
                )} />
              <Titre>Liens</Titre>
              <Champ label="Titre de la section des liens" valeur={config.titreLiens} onChange={v => maj('titreLiens', v)} max={40} />
              <Liste elements={config.liens} onChange={l => maj('liens', l)} max={12} ajouter="+ Ajouter un lien"
                vide={{ nom: '', url: '' }}
                rendu={(x, m) => (
                  <>
                    <Champ valeur={x.nom} placeholder="Nom du lien" max={60} onChange={v => m({ nom: v })} />
                    <Champ valeur={x.url} placeholder="https://…" onChange={v => m({ url: v })} />
                  </>
                )} />
            </>
          )}

          {onglet === 'contact' && (
            <>
              <Titre>Livre d’or (formulaire de contact)</Titre>
              <p style={{ fontSize: 12, color: '#777', marginTop: 0 }}>Les messages arrivent à l’adresse courriel de votre compte. Ils ne sont pas affichés sur le site.</p>
              <Champ label="Titre de la section" valeur={config.titreContact} onChange={v => maj('titreContact', v)} max={50} />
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
                    onClick={() => { maj('couleurFond', p.fond); maj('couleurPanneau', p.panneau); maj('couleurTexte', p.texte); maj('couleurTitre', p.titre); maj('couleurLien', p.lien); maj('etoiles', p.etoiles); }}>
                    <span style={{ width: 14, height: 14, borderRadius: '50%', background: p.panneau, border: `3px solid ${p.fond}` }} />{p.nom}
                  </button>
                ))}
              </div>
              <Titre>Couleurs</Titre>
              {([['couleurFond', 'Fond de page'], ['couleurPanneau', 'Fenêtres'], ['couleurTexte', 'Texte'], ['couleurTitre', 'Barres de titre'], ['couleurLien', 'Liens']] as const).map(([k, nom]) => (
                <label key={k} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, fontSize: 13, fontWeight: 600 }}>
                  {nom}
                  <input type="color" value={config[k]} onChange={e => maj(k, e.target.value)} style={{ width: 46, height: 34, border: '1px solid #ddd', borderRadius: 6, background: '#fff' }} />
                </label>
              ))}
              <label style={{ display: 'flex', gap: 10, alignItems: 'center', fontSize: 14 }}>
                <input type="checkbox" checked={config.etoiles} onChange={e => maj('etoiles', e.target.checked)} />Fond étoilé
              </label>
              <Titre>Écriture</Titre>
              <select aria-label="Écriture" value={config.police} onChange={e => maj('police', e.target.value as PoliceRetro)} style={styleChamp}>
                {(Object.keys(POLICES_RETRO) as PoliceRetro[]).map(k => <option key={k} value={k}>{POLICES_RETRO[k].nom}</option>)}
              </select>
              <Titre>Éléments affichés</Titre>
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