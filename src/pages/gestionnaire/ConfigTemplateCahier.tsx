// CHEMIN : src/pages/gestionnaire/ConfigTemplateCahier.tsx
// e-Vend Studio — Page config du template « Cahier de notes » (vitrine-cahier)
// Le contenu est enregistré dans config.cahier du site.

import TemplateCahier, { CONFIG_CAHIER_DEFAUT, POLICES_CAHIER, SECTIONS_CAHIER, completerCahier } from '../../templates/TemplateCahier';
import type { ConfigCahier, PoliceCahier } from '../../templates/TemplateCahier';
import CadreEditeurVitrine, { Champ, ChampPhoto, Liste, Titre, styleBouton } from './CadreEditeurVitrine';
import type { OutilsPhoto } from './CadreEditeurVitrine';

const ONGLETS = [
  { id: 'accueil', nom: '🏠 Accueil' },
  { id: 'matieres', nom: '✅ Matières' },
  { id: 'seances', nom: '🗓 Horaire' },
  { id: 'equipe', nom: '🧑‍🏫 Équipe' },
  { id: 'pile', nom: '📌 Post-it photos' },
  { id: 'tarifs', nom: '💲 Tarifs' },
  { id: 'inscription', nom: '📝 Inscription' },
  { id: 'contact', nom: '📍 Contact' },
  { id: 'style', nom: '🎨 Style' },
];

const PALETTES = [
  { nom: 'Stylo bleu', encre: '#22308c', marge: '#e0474c', lignes: '#a9c7ec', accent: '#2f6fe0', bureau: '#d9c9a8', postit: ['#ffe45c', '#ffb3c7', '#a8e6a1', '#a9d8ff'] },
  { nom: 'Stylo noir', encre: '#1f2328', marge: '#d6423f', lignes: '#c9d3df', accent: '#3a3f47', bureau: '#cfd3d6', postit: ['#fff17a', '#ffc2d1', '#bdeab5', '#bfe0ff'] },
  { nom: 'Stylo vert', encre: '#1f5a3a', marge: '#c8553d', lignes: '#b6dcc4', accent: '#2f8a57', bureau: '#d6d0b4', postit: ['#ffe45c', '#ffb98f', '#a8e6a1', '#a9d8ff'] },
  { nom: 'Stylo bordeaux', encre: '#7a1f3d', marge: '#2f6fe0', lignes: '#e6c4d0', accent: '#b02a54', bureau: '#d8c3b8', postit: ['#ffe45c', '#ffb3c7', '#d6c1ff', '#a9d8ff'] },
];

const COULEURS: [keyof ConfigCahier, string][] = [
  ['couleurBureau', 'Bureau (fond de la page)'], ['couleurPapier', 'Papier de la feuille'], ['couleurEncre', 'Encre du stylo (textes)'],
  ['couleurMarge', 'Marge, cercle et tampon (rouge)'], ['couleurLignes', 'Lignes du cahier'], ['couleurSurligneur', 'Surligneur'], ['couleurAccent', 'Boutons'],
];

type Maj = <K extends keyof ConfigCahier>(champ: K, valeur: ConfigCahier[K]) => void;

function panneau(onglet: string, config: ConfigCahier, maj: Maj, outils: OutilsPhoto) {
  const champ = (cle: keyof ConfigCahier, label: string, lignes?: number, max?: number) => (
    <Champ label={label} valeur={String(config[cle] ?? '')} onChange={v => maj(cle, v as any)} lignes={lignes} max={max} />
  );
  const sectionActive = (id: string) => {
    const s = SECTIONS_CAHIER.find(x => x[0] === id);
    if (!s) return null;
    return (
      <label style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 14, fontSize: 14 }}>
        <input type="checkbox" checked={config.sections[s[0]]} onChange={e => maj('sections', { ...config.sections, [s[0]]: e.target.checked })} />Afficher la section « {s[1]} »
      </label>
    );
  };

  switch (onglet) {
    case 'accueil':
      return (
        <>
          <Titre>En haut du site</Titre>
          {champ('nom', 'Nom (dans le menu)', undefined, 60)}
          {champ('surtitre', 'Petite ligne rouge au-dessus du titre', undefined, 90)}
          {champ('titre', 'Titre (début de phrase)', 2, 80)}
          {champ('titreMot', 'Mot surligné et encerclé', undefined, 30)}
          {champ('slogan', 'Slogan', 3, 220)}
          {champ('boutonPrincipal', 'Bouton principal (mène à l’inscription)', undefined, 40)}
          {champ('boutonSecondaire', '2e bouton (mène aux matières)', undefined, 40)}
          <Titre>Post-it et tampon</Titre>
          {champ('notePostit', 'Texte du post-it jaune (vide = aucun)', 2, 60)}
          {champ('tampon', 'Texte du tampon rouge (vide = aucun)', undefined, 6)}
        </>
      );
    case 'matieres':
      return (
        <>
          {sectionActive('programmes')}
          {champ('titreProgrammes', 'Titre', undefined, 70)}
          {champ('texteProgrammes', 'Texte d’introduction', 2, 300)}
          <Titre>Les matières (liste à cocher, aussi proposées dans le formulaire)</Titre>
          <Liste elements={config.programmes} onChange={l => maj('programmes', l)} vide={{ titre: '', texte: '' }} ajouter="+ Ajouter une matière" max={16}
            rendu={(p, m) => (
              <>
                <Champ label="Titre" valeur={p.titre} onChange={t => m({ titre: t })} max={60} />
                <Champ label="Texte" valeur={p.texte} onChange={t => m({ texte: t })} lignes={2} max={200} />
              </>
            )} />
        </>
      );
    case 'seances':
      return (
        <>
          {sectionActive('seances')}
          {champ('titreSeances', 'Titre', undefined, 70)}
          {champ('texteSeances', 'Texte d’introduction', 2, 300)}
          <Titre>Les séances</Titre>
          <Liste elements={config.seances} onChange={l => maj('seances', l)} vide={{ jour: '', heures: '', matiere: '' }} ajouter="+ Ajouter une ligne" max={14}
            rendu={(s, m) => (
              <>
                <Champ label="Jour" valeur={s.jour} onChange={t => m({ jour: t })} max={40} />
                <Champ label="Heures" valeur={s.heures} onChange={t => m({ heures: t })} max={40} />
                <Champ label="Matière ou note" valeur={s.matiere} onChange={t => m({ matiere: t })} max={80} />
              </>
            )} />
        </>
      );
    case 'equipe':
      return (
        <>
          {sectionActive('equipe')}
          {champ('titreEquipe', 'Titre', undefined, 70)}
          {champ('texteEquipe', 'Texte d’introduction', 2, 300)}
          <Titre>Les tuteurs (un post-it chacun)</Titre>
          <Liste elements={config.equipe} onChange={l => maj('equipe', l)} vide={{ nom: '', role: '', texte: '', photo: '' }} ajouter="+ Ajouter une personne" max={12}
            rendu={(e, m) => (
              <>
                <Champ label="Prénom" valeur={e.nom} onChange={t => m({ nom: t })} max={60} />
                <Champ label="Spécialité" valeur={e.role} onChange={t => m({ role: t })} max={80} />
                <Champ label="Petit texte" valeur={e.texte} onChange={t => m({ texte: t })} lignes={3} max={250} />
                <ChampPhoto label="Photo (facultative)" valeur={e.photo} outils={outils} onChange={v => m({ photo: v })} />
              </>
            )} />
        </>
      );
    case 'pile':
      return (
        <>
          {sectionActive('pile')}
          {champ('titrePile', 'Titre', undefined, 80)}
          {champ('textePile', 'Texte d’introduction', 2, 300)}
          <Titre>Les post-it (le premier est celui du dessus)</Titre>
          <p style={{ fontSize: 12, color: '#9a3412', background: '#fff7ed', padding: 10, borderRadius: 8, marginTop: 0 }}>
            ⚠️ Avant de publier une photo où l’on reconnaît un élève, obtenez l’autorisation écrite de ses parents. Les photos de démonstration sont à remplacer par les vôtres.
          </p>
          <Liste elements={config.pile} onChange={l => maj('pile', l)} vide={{ photo: '', legende: '' }} ajouter="+ Ajouter un post-it" max={14}
            rendu={(p, m) => (
              <>
                <ChampPhoto label="Photo" valeur={p.photo} outils={outils} onChange={v => m({ photo: v })} />
                <Champ label="Légende" valeur={p.legende} onChange={t => m({ legende: t })} max={80} />
              </>
            )} />
        </>
      );
    case 'tarifs':
      return (
        <>
          {sectionActive('tarifs')}
          {champ('titreTarifs', 'Titre', undefined, 70)}
          {champ('texteTarifs', 'Texte d’introduction', 2, 300)}
          <Titre>Les tarifs</Titre>
          <Liste elements={config.tarifs} onChange={l => maj('tarifs', l)} vide={{ nom: '', prix: '', detail: '' }} ajouter="+ Ajouter un tarif" max={8}
            rendu={(t, m) => (
              <>
                <Champ label="Nom" valeur={t.nom} onChange={v => m({ nom: v })} max={60} />
                <Champ label="Prix" valeur={t.prix} onChange={v => m({ prix: v })} max={40} />
                <Champ label="Détail" valeur={t.detail} onChange={v => m({ detail: v })} lignes={2} max={200} />
              </>
            )} />
          <Titre>Note sous les tarifs</Titre>
          {champ('noteTarifs', 'Note', 2, 250)}
        </>
      );
    case 'inscription':
      return (
        <>
          {sectionActive('inscription')}
          {champ('titreInscription', 'Titre', undefined, 70)}
          {champ('texteInscription', 'Texte d’introduction', 3, 300)}
          {champ('boutonInscription', 'Texte du bouton', undefined, 40)}
          {champ('succesTitre', 'Message après envoi : titre', undefined, 60)}
          {champ('succesTexte', 'Message après envoi : texte', 3, 250)}
          <p style={{ fontSize: 12, color: '#666' }}>Les demandes arrivent dans la messagerie de votre tableau de bord. Les champs du formulaire se règlent dans l’onglet « ✉️ Formulaire ».</p>
        </>
      );
    case 'contact':
      return (
        <>
          {sectionActive('horaires')}
          {champ('titreHoraires', 'Titre', undefined, 70)}
          <Titre>Heures d’ouverture</Titre>
          <Liste elements={config.horaires} onChange={l => maj('horaires', l)} vide={{ jour: '', heures: '' }} ajouter="+ Ajouter une ligne" max={10}
            rendu={(h, m) => (
              <>
                <Champ label="Jours" valeur={h.jour} onChange={v => m({ jour: v })} max={60} />
                <Champ label="Heures" valeur={h.heures} onChange={v => m({ heures: v })} max={60} />
              </>
            )} />
          <Titre>Coordonnées</Titre>
          {champ('adresse', 'Adresse', 2, 200)}
          {champ('telephone', 'Téléphone', undefined, 40)}
          {champ('courriel', 'Courriel affiché sur le site', undefined, 120)}
          {champ('piedDePage', 'Texte du bas de page', undefined, 120)}
        </>
      );
    case 'style':
    default:
      return (
        <>
          <Titre>Animations</Titre>
          <label style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 6, fontSize: 14 }}>
            <input type="checkbox" checked={config.animations} onChange={e => maj('animations', e.target.checked)} />Animations (texte qui s’écrit, pages, post-it, tampon, clic)
          </label>
          <p style={{ fontSize: 12, color: '#666', marginTop: 0 }}>Elles s’arrêtent d’elles-mêmes chez les visiteurs qui demandent « moins de mouvement ».</p>
          <Titre>Écriture</Titre>
          {(Object.keys(POLICES_CAHIER) as PoliceCahier[]).map(k => (
            <label key={k} style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10, fontSize: 14 }}>
              <input type="radio" name="police-cahier" checked={config.police === k} onChange={() => maj('police', k)} />
              <span style={{ fontFamily: POLICES_CAHIER[k].famille, fontSize: 20 }}>{POLICES_CAHIER[k].nom}</span>
            </label>
          ))}
          <Titre>Palettes</Titre>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {PALETTES.map(p => (
              <button key={p.nom} type="button" style={{ ...styleBouton, display: 'flex', alignItems: 'center', gap: 8 }}
                onClick={() => { maj('couleurEncre', p.encre); maj('couleurMarge', p.marge); maj('couleurLignes', p.lignes); maj('couleurAccent', p.accent); maj('couleurBureau', p.bureau); maj('couleursPostit', p.postit); }}>
                <span style={{ width: 14, height: 14, borderRadius: '50%', background: p.encre, border: `3px solid ${p.marge}` }} />{p.nom}
              </button>
            ))}
          </div>
          <Titre>Couleurs</Titre>
          {COULEURS.map(([k, nom]) => (
            <label key={k} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, fontSize: 13, fontWeight: 600 }}>
              {nom}
              <input type="color" value={String(config[k])} onChange={e => maj(k, e.target.value as any)} style={{ width: 46, height: 34, border: '1px solid #ddd', borderRadius: 6, background: '#fff' }} />
            </label>
          ))}
          <Titre>Couleurs des post-it</Titre>
          {[0, 1, 2, 3].map(i => (
            <label key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, fontSize: 13, fontWeight: 600 }}>
              Post-it {i + 1}
              <input type="color" value={config.couleursPostit[i]} onChange={e => maj('couleursPostit', config.couleursPostit.map((x, n) => (n === i ? e.target.value : x)))} style={{ width: 46, height: 34, border: '1px solid #ddd', borderRadius: 6, background: '#fff' }} />
            </label>
          ))}
        </>
      );
  }
}

interface Props {
  vendeurId: string;
  onSauvegarde: (config: any) => Promise<void>;
}

export default function ConfigTemplateCahier({ vendeurId, onSauvegarde }: Props) {
  return (
    <CadreEditeurVitrine<ConfigCahier>
      vendeurId={vendeurId}
      cle="cahier"
      nom="votre site de tutorat"
      defaut={CONFIG_CAHIER_DEFAUT}
      completer={completerCahier}
      onSauvegarde={onSauvegarde}
      onglets={ONGLETS}
      apercu={config => <TemplateCahier config={config} vendeurId={Number(vendeurId)} isPreview />}
      panneau={panneau}
    />
  );
}