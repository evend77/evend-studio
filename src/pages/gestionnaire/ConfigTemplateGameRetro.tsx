// src/pages/gestionnaire/ConfigTemplateGameRetro.tsx
// e-Vend Studio — Page config du template « Game Rétro » (vitrine-gameretro)
// Le contenu est enregistré dans config.gameretro du site.

import TemplateGameRetro, { CONFIG_GAMERETRO_DEFAUT, Sprite, completerGameRetro } from '../../templates/TemplateGameRetro';
import type { ConfigGameRetro, SectionJeu, SpriteRetro } from '../../templates/TemplateGameRetro';
import CadreEditeurVitrine, { Champ, ChampPhoto, Liste, Titre, styleBouton, styleChamp } from './CadreEditeurVitrine';

const ONGLETS = [
  { id: 'accueil', nom: '🏠 Accueil' },
  { id: 'rayons', nom: '🕹 Rayons' },
  { id: 'articles', nom: '🎮 Articles' },
  { id: 'services', nom: '🏆 Services' },
  { id: 'visite', nom: '📍 Nous voir' },
  { id: 'style', nom: '🎨 Style' },
];

const ICONES: [SpriteRetro, string][] = [
  ['manette', 'Manette'], ['cartouche', 'Cartouche'], ['piece', 'Pièce'], ['etoile', 'Étoile'], ['coeur', 'Cœur'],
  ['fusee', 'Fusée'], ['robot', 'Robot'], ['soucoupe', 'Soucoupe'], ['heros', 'Héros'],
];

const PALETTES = [
  { nom: 'Arcade', fond: '#0b0722', c1: '#ff3b4e', c2: '#2fa8ff', c3: '#ffd23f' },
  { nom: 'Néon rose', fond: '#12031f', c1: '#ff2fa8', c2: '#22e6e0', c3: '#fff25c' },
  { nom: 'Écran vert', fond: '#04130a', c1: '#39d353', c2: '#8cf29a', c3: '#e8ff6a' },
  { nom: 'Coucher de soleil', fond: '#1d0b2e', c1: '#ff6a3d', c2: '#b66bff', c3: '#ffcf4a' },
];

const SECTIONS: [SectionJeu, string][] = [
  ['rayons', 'Rayons'], ['vedettes', 'Articles en vedette'], ['services', 'Services'], ['apropos', 'Mot du patron'],
  ['visite', 'Nous voir'], ['contact', 'Contact (formulaire)'],
];

interface Props {
  vendeurId: string;
  onSauvegarde: (config: any) => Promise<void>;
}

export default function ConfigTemplateGameRetro({ vendeurId, onSauvegarde }: Props) {
  return (
    <CadreEditeurVitrine<ConfigGameRetro>
      vendeurId={vendeurId}
      cle="gameretro"
      nom="votre magasin rétro"
      defaut={CONFIG_GAMERETRO_DEFAUT}
      completer={completerGameRetro}
      onSauvegarde={onSauvegarde}
      onglets={ONGLETS}
      apercu={config => <TemplateGameRetro config={config} vendeurId={Number(vendeurId)} isPreview />}
      panneau={(onglet, config, maj, outils) => (
        <>
          {onglet === 'accueil' && (
            <>
              <Titre>En haut du site</Titre>
              <Champ label="Nom du magasin" valeur={config.nom} onChange={v => maj('nom', v)} max={30} />
              <Champ label="Petite phrase au-dessus du titre" valeur={config.surtitre} onChange={v => maj('surtitre', v)} max={70} />
              <Champ label="Gros titre, ligne 1" valeur={config.titreLigne1} onChange={v => maj('titreLigne1', v)} max={12} />
              <Champ label="Gros titre, ligne 2" valeur={config.titreLigne2} onChange={v => maj('titreLigne2', v)} max={12} />
              <Champ label="Slogan" valeur={config.slogan} onChange={v => maj('slogan', v)} lignes={2} max={160} />
              <Champ label="Texte du gros bouton" valeur={config.boutonStart} onChange={v => maj('boutonStart', v)} max={14} />
              <Titre>Mot du patron</Titre>
              <Champ label="Titre" valeur={config.titreApropos} onChange={v => maj('titreApropos', v)} max={40} />
              <Champ label="Texte" valeur={config.apropos} onChange={v => maj('apropos', v)} lignes={5} max={500} />
            </>
          )}

          {onglet === 'rayons' && (
            <>
              <Titre>Vos rayons</Titre>
              <p style={{ fontSize: 12, color: '#777', marginTop: 0 }}>Un clic sur un rayon montre seulement ses articles.</p>
              <Champ label="Titre de la section" valeur={config.titreRayons} onChange={v => maj('titreRayons', v)} max={40} />
              <Liste elements={config.rayons} onChange={l => maj('rayons', l)} max={8} ajouter="+ Ajouter un rayon"
                vide={{ nom: '', desc: '', icone: 'cartouche' as SpriteRetro }}
                rendu={(x, m) => (
                  <>
                    <Champ valeur={x.nom} placeholder="Nom du rayon" max={16}
                      onChange={v => {
                        // Les articles du rayon suivent son nouveau nom
                        if (x.nom && config.rayons.filter(r => r.nom === x.nom).length === 1 && v && !config.rayons.some(r => r.nom === v)) maj('articles', config.articles.map(a => a.rayon === x.nom ? { ...a, rayon: v } : a));
                        m({ nom: v });
                      }} />
                    <Champ valeur={x.desc} placeholder="Courte description" max={40} onChange={v => m({ desc: v })} />
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                      <span style={{ background: '#0b0722', padding: 6, borderRadius: 6 }}><Sprite nom={x.icone} couleurs={[config.couleurPrimaire, config.couleurSecondaire, config.couleurAccent]} taille={30} /></span>
                      <select aria-label="Dessin du rayon" value={x.icone} onChange={e => m({ icone: e.target.value as SpriteRetro })} style={styleChamp}>
                        {ICONES.map(([k, nom]) => <option key={k} value={k}>{nom}</option>)}
                      </select>
                    </div>
                  </>
                )} />
            </>
          )}

          {onglet === 'articles' && (
            <>
              <Titre>Articles en vedette</Titre>
              <p style={{ fontSize: 12, color: '#777', marginTop: 0 }}>Site vitrine : on présente les articles, sans panier ni paiement. Utilisez vos propres photos.</p>
              <Champ label="Titre de la section" valeur={config.titreVedettes} onChange={v => maj('titreVedettes', v)} max={30} />
              <Liste elements={config.articles} onChange={l => maj('articles', l)} max={20} ajouter="+ Ajouter un article"
                vide={{ nom: '', rayon: config.rayons[0]?.nom || '', etat: '', prix: '', photo: '' }}
                rendu={(x, m) => (
                  <>
                    <Champ valeur={x.nom} placeholder="Nom de l’article" max={40} onChange={v => m({ nom: v })} />
                    <select aria-label="Rayon" value={x.rayon} onChange={e => m({ rayon: e.target.value })} style={{ ...styleChamp, marginBottom: 10 }}>
                      <option value="">— Aucun rayon —</option>
                      {config.rayons.filter(r => r.nom).map((r, i) => <option key={i} value={r.nom}>{r.nom}</option>)}
                    </select>
                    <Champ valeur={x.etat} placeholder="État (neuf, usagé…)" max={30} onChange={v => m({ etat: v })} />
                    <Champ valeur={x.prix} placeholder="Prix" max={20} onChange={v => m({ prix: v })} />
                    <ChampPhoto label="Photo (facultatif)" valeur={x.photo} onChange={v => m({ photo: v })} outils={outils} />
                  </>
                )} />
              <Champ label="Note sous les articles" valeur={config.noteArticles} onChange={v => maj('noteArticles', v)} lignes={2} max={160} />
            </>
          )}

          {onglet === 'services' && (
            <>
              <Titre>Vos services</Titre>
              <Champ label="Titre de la section" valeur={config.titreServices} onChange={v => maj('titreServices', v)} max={30} />
              <Liste elements={config.services} onChange={l => maj('services', l)} max={10} ajouter="+ Ajouter un service"
                vide={{ nom: '', desc: '', prix: '' }}
                rendu={(x, m) => (
                  <>
                    <Champ valeur={x.nom} placeholder="Nom du service" max={40} onChange={v => m({ nom: v })} />
                    <Champ valeur={x.desc} placeholder="Description" lignes={2} max={140} onChange={v => m({ desc: v })} />
                    <Champ valeur={x.prix} placeholder="Prix (facultatif)" max={20} onChange={v => m({ prix: v })} />
                  </>
                )} />
            </>
          )}

          {onglet === 'visite' && (
            <>
              <Titre>Nous voir</Titre>
              <Champ label="Titre de la section" valeur={config.titreVisite} onChange={v => maj('titreVisite', v)} max={30} />
              <Liste elements={config.horaires} onChange={l => maj('horaires', l)} max={7} ajouter="+ Ajouter une plage"
                vide={{ jour: '', heures: '' }}
                rendu={(x, m) => (
                  <>
                    <Champ valeur={x.jour} placeholder="Jour(s)" max={30} onChange={v => m({ jour: v })} />
                    <Champ valeur={x.heures} placeholder="Heures ou « Fermé »" max={30} onChange={v => m({ heures: v })} />
                  </>
                )} />
              <Champ label="Adresse" valeur={config.adresse} onChange={v => maj('adresse', v)} max={150} />
              <Champ label="Téléphone affiché" valeur={config.telephone} onChange={v => maj('telephone', v)} max={30} />
              <Champ label="Courriel affiché" valeur={config.courriel} onChange={v => maj('courriel', v)} max={120} />
              <Titre>Formulaire de contact</Titre>
              <p style={{ fontSize: 12, color: '#777', marginTop: 0 }}>Les messages arrivent à l’adresse courriel de votre compte.</p>
              <Champ label="Titre de la section" valeur={config.titreContact} onChange={v => maj('titreContact', v)} max={40} />
              <Champ label="Texte d’introduction" valeur={config.texteContact} onChange={v => maj('texteContact', v)} lignes={2} max={200} />
            </>
          )}

          {onglet === 'style' && (
            <>
              <Titre>Palettes</Titre>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {PALETTES.map(p => (
                  <button key={p.nom} type="button" style={{ ...styleBouton, display: 'flex', alignItems: 'center', gap: 8 }}
                    onClick={() => { maj('couleurFond', p.fond); maj('couleurPrimaire', p.c1); maj('couleurSecondaire', p.c2); maj('couleurAccent', p.c3); }}>
                    <span style={{ width: 14, height: 14, borderRadius: '50%', background: p.c2, border: `3px solid ${p.c1}` }} />{p.nom}
                  </button>
                ))}
              </div>
              <Titre>Couleurs</Titre>
              {([['couleurFond', 'Fond (foncé)'], ['couleurPrimaire', 'Principale'], ['couleurSecondaire', 'Secondaire'], ['couleurAccent', 'Accent']] as const).map(([k, nom]) => (
                <label key={k} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, fontSize: 13, fontWeight: 600 }}>
                  {nom}
                  <input type="color" value={config[k]} onChange={e => maj(k, e.target.value)} style={{ width: 46, height: 34, border: '1px solid #ddd', borderRadius: 6, background: '#fff' }} />
                </label>
              ))}
              <Titre>Effets</Titre>
              <label style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10, fontSize: 14 }}>
                <input type="checkbox" checked={config.lignesEcran} onChange={e => maj('lignesEcran', e.target.checked)} />Lignes de vieux téléviseur
              </label>
              <label style={{ display: 'flex', gap: 10, alignItems: 'center', fontSize: 14 }}>
                <input type="checkbox" checked={config.animations} onChange={e => maj('animations', e.target.checked)} />Animations
              </label>
              <Titre>Sections affichées</Titre>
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