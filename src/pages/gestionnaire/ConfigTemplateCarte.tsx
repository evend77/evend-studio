// src/pages/gestionnaire/ConfigTemplateCarte.tsx
// e-Vend Studio — Page config du template « Carte & Présentation » (vitrine-carte)
// Le contenu est enregistré dans config.carte du site.

import TemplateCarte, { CONFIG_CARTE_DEFAUT, JOURS, POLICES_CARTE, completerCarte } from '../../templates/TemplateCarte';
import type { ConfigCarte, Journee, PoliceCarte, SectionCarte } from '../../templates/TemplateCarte';
import CadreEditeurVitrine, { Champ, ChampPhoto, Liste, Titre, styleBouton, styleChamp } from './CadreEditeurVitrine';

const ONGLETS = [
  { id: 'accueil', nom: '🏠 Accueil' },
  { id: 'atouts', nom: '⭐ Pourquoi' },
  { id: 'carte', nom: '🍽 Carte' },
  { id: 'photos', nom: '🖼 Photos' },
  { id: 'horaires', nom: '🕒 Horaires' },
  { id: 'adresse', nom: '📍 Adresse' },
  { id: 'avis', nom: '💬 Avis' },
  { id: 'style', nom: '🎨 Style' },
];

const PALETTES = [
  { nom: 'Chalet', fond: '#f4efe7', panneau: '#8a7a68', texte: '#2c2620', accent: '#6b4f38' },
  { nom: 'Olive', fond: '#f5f4ec', panneau: '#4f5b41', texte: '#23271d', accent: '#4f5b41' },
  { nom: 'Terracotta', fond: '#fbf3ec', panneau: '#a8553a', texte: '#2e201b', accent: '#a8553a' },
  { nom: 'Bord de mer', fond: '#f3f6f7', panneau: '#27536b', texte: '#17252d', accent: '#27536b' },
  { nom: 'Soirée', fond: '#14110f', panneau: '#241f1b', texte: '#f2ebe0', accent: '#c8a165' },
];

const SECTIONS: [SectionCarte, string][] = [
  ['atouts', 'Pourquoi nous'], ['carte', 'La carte'], ['photos', 'Photos'], ['avis', 'Avis'],
  ['infos', 'Nous trouver et horaires'], ['plan', 'Plan Google'], ['contact', 'Formulaire de contact'],
];

const heure = { ...styleChamp, padding: '6px 8px', fontSize: 13 } as const;

interface Props {
  vendeurId: string;
  onSauvegarde: (config: any) => Promise<void>;
}

export default function ConfigTemplateCarte({ vendeurId, onSauvegarde }: Props) {
  return (
    <CadreEditeurVitrine<ConfigCarte>
      vendeurId={vendeurId}
      cle="carte"
      nom="votre page"
      defaut={CONFIG_CARTE_DEFAUT}
      completer={completerCarte}
      onSauvegarde={onSauvegarde}
      onglets={ONGLETS}
      apercu={config => <TemplateCarte config={config} vendeurId={Number(vendeurId)} isPreview />}
      panneau={(onglet, config, maj, outils) => {
        const majJour = (i: number, morceau: Partial<Journee>) => maj('horaires', config.horaires.map((j, n) => (n === i ? { ...j, ...morceau } : j)));
        const champHeure = (i: number, k: keyof Journee, nom: string) => (
          <input type="time" aria-label={`${JOURS[i]} : ${nom}`} value={config.horaires[i][k]} onChange={e => majJour(i, { [k]: e.target.value })} style={heure} />
        );
        return (
          <>
            {onglet === 'accueil' && (
              <>
                <Titre>Votre établissement</Titre>
                <Champ label="Nom" valeur={config.nom} onChange={v => maj('nom', v)} max={50} />
                <Champ label="Genre (au-dessus du titre)" valeur={config.surtitre} onChange={v => maj('surtitre', v)} max={50} />
                <Champ label="Grand titre" valeur={config.titre} onChange={v => maj('titre', v)} lignes={2} max={100} />
                <Champ label="Présentation" valeur={config.intro} onChange={v => maj('intro', v)} lignes={3} max={250} />
                <ChampPhoto label="Grande photo" valeur={config.photoHero} onChange={v => maj('photoHero', v)} outils={outils} />
                <ChampPhoto label="Logo (facultatif, remplace le nom)" valeur={config.logo} onChange={v => maj('logo', v)} outils={outils} />
                <Titre>Réservation</Titre>
                <Champ label="Lien de réservation (facultatif)" valeur={config.reservationUrl} onChange={v => maj('reservationUrl', v)} placeholder="https://…" aide="Les boutons « Réserver » apparaissent seulement si le lien est rempli." />
                <Champ label="Texte du bouton" valeur={config.texteReserver} onChange={v => maj('texteReserver', v)} max={30} />
              </>
            )}

            {onglet === 'atouts' && (
              <>
                <Titre>Pourquoi nous (3 cartes)</Titre>
                <Champ label="Titre de la section" valeur={config.titreAtouts} onChange={v => maj('titreAtouts', v)} max={40} />
                <Liste elements={config.atouts} onChange={l => maj('atouts', l)} max={6} ajouter="+ Ajouter une carte"
                  vide={{ titre: '', desc: '', image: '' }}
                  rendu={(x, m) => (
                    <>
                      <Champ valeur={x.titre} placeholder="Titre" max={50} onChange={v => m({ titre: v })} />
                      <Champ valeur={x.desc} placeholder="Texte" lignes={3} max={200} onChange={v => m({ desc: v })} />
                      <ChampPhoto label="Photo" valeur={x.image} onChange={v => m({ image: v })} outils={outils} />
                    </>
                  )} />
              </>
            )}

            {onglet === 'carte' && (
              <>
                <Titre>Menu ou services</Titre>
                <Champ label="Titre de la section" valeur={config.titreCarte} onChange={v => maj('titreCarte', v)} max={40} />
                <Liste elements={config.categories} onChange={l => maj('categories', l)} max={8} ajouter="+ Ajouter une catégorie"
                  vide={{ nom: '', plats: [] }}
                  rendu={(k, m) => (
                    <div style={{ marginBottom: 8 }}>
                      <Champ label="Catégorie" valeur={k.nom} max={30} onChange={v => m({ nom: v })} />
                      <div style={{ borderLeft: '3px solid #ddd', paddingLeft: 8 }}>
                        <Liste elements={k.plats} onChange={l => m({ plats: l })} max={30} ajouter="+ Ajouter un item"
                          vide={{ nom: '', desc: '', prix: '' }}
                          rendu={(p, mp) => (
                            <>
                              <Champ valeur={p.nom} placeholder="Nom de l’item" max={60} onChange={v => mp({ nom: v })} />
                              <Champ valeur={p.desc} placeholder="Description (facultatif)" max={160} onChange={v => mp({ desc: v })} />
                              <Champ valeur={p.prix} placeholder="Prix" max={20} onChange={v => mp({ prix: v })} />
                            </>
                          )} />
                      </div>
                    </div>
                  )} />
                <div style={{ marginTop: 18 }}>
                  <Champ label="Note sous la carte" valeur={config.noteCarte} onChange={v => maj('noteCarte', v)} max={150} />
                  <Champ label="Lien vers la carte complète (facultatif)" valeur={config.carteUrl} onChange={v => maj('carteUrl', v)} placeholder="https://…" />
                </div>
              </>
            )}

            {onglet === 'photos' && (
              <>
                <Titre>Photos de l’endroit</Titre>
                <Champ label="Titre de la section" valeur={config.titrePhotos} onChange={v => maj('titrePhotos', v)} max={40} />
                <Liste elements={config.photos} onChange={l => maj('photos', l)} max={12} ajouter="+ Ajouter une photo"
                  vide={{ url: '', legende: '' }}
                  rendu={(x, m) => (
                    <>
                      <ChampPhoto label="Photo" valeur={x.url} onChange={v => m({ url: v })} outils={outils} />
                      <Champ valeur={x.legende} placeholder="Légende (facultatif)" max={60} onChange={v => m({ legende: v })} />
                    </>
                  )} />
              </>
            )}

            {onglet === 'horaires' && (
              <>
                <Titre>Heures d’ouverture</Titre>
                <p style={{ fontSize: 12, color: '#777', marginTop: 0 }}>Laissez vide pour « Fermé ». La 2ᵉ plage sert à une coupure (ex. midi et soir). Le badge Ouvert / Fermé suit l’heure du Québec.</p>
                {config.horaires.map((_, i) => (
                  <div key={i} style={{ background: '#f7f7f5', borderRadius: 10, padding: 10, marginBottom: 8 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                      <strong style={{ fontSize: 13 }}>{JOURS[i]}</strong>
                      <button type="button" style={{ ...styleBouton, padding: '3px 10px' }} onClick={() => majJour(i, { de: '', a: '', de2: '', a2: '' })}>Fermé</button>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                      {champHeure(i, 'de', 'ouverture')}{champHeure(i, 'a', 'fermeture')}
                      {champHeure(i, 'de2', '2e ouverture')}{champHeure(i, 'a2', '2e fermeture')}
                    </div>
                  </div>
                ))}
                <Champ label="Note (facultatif)" valeur={config.noteHoraires} onChange={v => maj('noteHoraires', v)} max={150} />
              </>
            )}

            {onglet === 'adresse' && (
              <>
                <Titre>Coordonnées</Titre>
                <Champ label="Adresse (numéro et rue)" valeur={config.adresse} onChange={v => maj('adresse', v)} max={120} />
                <Champ label="Ville, province, code postal" valeur={config.ville} onChange={v => maj('ville', v)} max={100} />
                <Champ label="Téléphone" valeur={config.telephone} onChange={v => maj('telephone', v)} max={30} />
                <Champ label="Courriel affiché" valeur={config.courriel} onChange={v => maj('courriel', v)} max={120} />
                <Champ label="Instagram" valeur={config.instagram} onChange={v => maj('instagram', v)} placeholder="nom d’utilisateur" />
                <Champ label="Facebook" valeur={config.facebook} onChange={v => maj('facebook', v)} placeholder="nom de la page" />
              </>
            )}

            {onglet === 'avis' && (
              <>
                <Titre>Avis de clients</Titre>
                <p style={{ fontSize: 12, color: '#777', marginTop: 0 }}>Inscrivez seulement des avis réellement reçus. Retirez l’exemple avant de publier.</p>
                <Liste elements={config.avis} onChange={l => maj('avis', l)} max={4} ajouter="+ Ajouter un avis"
                  vide={{ texte: '', auteur: '' }}
                  rendu={(x, m) => (
                    <>
                      <Champ valeur={x.texte} placeholder="Texte" lignes={3} max={300} onChange={v => m({ texte: v })} />
                      <Champ valeur={x.auteur} placeholder="Nom du client" max={50} onChange={v => m({ auteur: v })} />
                    </>
                  )} />
              </>
            )}

            {onglet === 'style' && (
              <>
                <Titre>Palettes</Titre>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {PALETTES.map(p => (
                    <button key={p.nom} type="button" style={{ ...styleBouton, display: 'flex', alignItems: 'center', gap: 8 }}
                      onClick={() => { maj('couleurFond', p.fond); maj('couleurPanneau', p.panneau); maj('couleurTexte', p.texte); maj('couleurAccent', p.accent); }}>
                      <span style={{ width: 14, height: 14, borderRadius: '50%', background: p.fond, border: `3px solid ${p.panneau}` }} />{p.nom}
                    </button>
                  ))}
                </div>
                <Titre>Couleurs</Titre>
                {([['couleurFond', 'Fond'], ['couleurPanneau', 'Fond de la carte'], ['couleurTexte', 'Texte'], ['couleurAccent', 'Accent (boutons)']] as const).map(([k, nom]) => (
                  <label key={k} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, fontSize: 13, fontWeight: 600 }}>
                    {nom}
                    <input type="color" value={config[k]} onChange={e => maj(k, e.target.value)} style={{ width: 46, height: 34, border: '1px solid #ddd', borderRadius: 6, background: '#fff' }} />
                  </label>
                ))}
                <Titre>Typographie</Titre>
                <select aria-label="Typographie" value={config.police} onChange={e => maj('police', e.target.value as PoliceCarte)} style={styleChamp}>
                  {(Object.keys(POLICES_CARTE) as PoliceCarte[]).map(k => <option key={k} value={k}>{POLICES_CARTE[k].nom}</option>)}
                </select>
                <Titre>Sections affichées</Titre>
                {SECTIONS.map(([k, nom]) => (
                  <label key={k} style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10, fontSize: 14 }}>
                    <input type="checkbox" checked={config.sections[k]} onChange={e => maj('sections', { ...config.sections, [k]: e.target.checked })} />{nom}
                  </label>
                ))}
              </>
            )}
          </>
        );
      }}
    />
  );
}