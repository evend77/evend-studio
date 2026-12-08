// CHEMIN : src/pages/gestionnaire/ConfigTemplateGarderie.tsx
// e-Vend Studio — Page config du template « Garderie » (vitrine-garderie)
// Le contenu est enregistré dans config.garderie du site.

import TemplateGarderie, { CONFIG_GARDERIE_DEFAUT, POLICES_GARDERIE, SECTIONS_GARDERIE, completerGarderie } from '../../templates/TemplateGarderie';
import type { ConfigGarderie, PoliceGarderie } from '../../templates/TemplateGarderie';
import { DESSINS } from '../../templates/DessinsGarderie';
import type { DessinNom } from '../../templates/DessinsGarderie';
import CadreEditeurVitrine, { Champ, ChampPhoto, Liste, Titre, styleBouton, styleChamp } from './CadreEditeurVitrine';
import type { OutilsPhoto } from './CadreEditeurVitrine';

const ONGLETS = [
  { id: 'accueil', nom: '🏠 Accueil' },
  { id: 'approche', nom: '💛 Approche' },
  { id: 'journee', nom: '🕗 Journée' },
  { id: 'groupes', nom: '🧸 Groupes' },
  { id: 'equipe', nom: '👩‍🏫 Équipe' },
  { id: 'galerie', nom: '🖍️ Dessins' },
  { id: 'tarifs', nom: '💲 Tarifs' },
  { id: 'inscription', nom: '📝 Inscription' },
  { id: 'contact', nom: '📍 Contact' },
  { id: 'style', nom: '🎨 Style' },
];

const PALETTES = [
  { nom: 'Crayons', tableau: '#2f4a3a', fond: '#fffaf0', texte: '#3b302a', accent: '#ff8a3d', bleu: '#3fa7e0', vert: '#6cc04a', rose: '#f06a9b' },
  { nom: 'Pastel', tableau: '#3d4f6b', fond: '#fff8fb', texte: '#4a3b4f', accent: '#f4a6c0', bleu: '#8ec9f0', vert: '#a6dba0', rose: '#c9a3ee' },
  { nom: 'Forêt', tableau: '#27402f', fond: '#f7f6ea', texte: '#2f3a2b', accent: '#e08a2e', bleu: '#4a9ab8', vert: '#5a9e3c', rose: '#d4688a' },
  { nom: 'Océan', tableau: '#1f3d55', fond: '#f4fbff', texte: '#1f3446', accent: '#ff9d4d', bleu: '#2d8fd0', vert: '#3fb8a0', rose: '#ee7d9c' },
];

const COULEURS: [keyof ConfigGarderie, string][] = [
  ['couleurFond', 'Couleur du papier'], ['couleurTableau', 'Couleur du tableau d’école'], ['couleurTexte', 'Couleur du texte'], ['couleurAccent', 'Crayon orange (boutons)'],
  ['couleurBleu', 'Crayon bleu'], ['couleurVert', 'Crayon vert'], ['couleurRose', 'Crayon rose'],
];

type Maj = <K extends keyof ConfigGarderie>(champ: K, valeur: ConfigGarderie[K]) => void;

function ChoixDessin({ valeur, onChange }: { valeur: string; onChange: (v: any) => void }) {
  return (
    <label style={{ display: 'block', marginBottom: 12 }}>
      <span style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#333', marginBottom: 5 }}>Dessin</span>
      <select value={valeur} aria-label="Dessin" onChange={e => onChange(e.target.value)} style={styleChamp}>
        {DESSINS.map(([id, nom]) => <option key={id} value={id}>{nom}</option>)}
      </select>
    </label>
  );
}

function panneau(onglet: string, config: ConfigGarderie, maj: Maj, outils: OutilsPhoto) {
  const champ = (cle: keyof ConfigGarderie, label: string, lignes?: number, max?: number) => (
    <Champ label={label} valeur={String(config[cle] ?? '')} onChange={v => maj(cle, v as any)} lignes={lignes} max={max} />
  );
  const sectionActive = (id: string) => {
    const s = SECTIONS_GARDERIE.find(x => x[0] === id);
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
          {champ('nom', 'Nom de la garderie', undefined, 60)}
          {champ('surtitre', 'Petit mot écrit au-dessus du titre', undefined, 60)}
          {champ('titre', 'Gros titre', 2, 80)}
          {champ('slogan', 'Slogan', 3, 200)}
          {champ('boutonPrincipal', 'Texte du bouton principal (mène à l’inscription)', undefined, 40)}
          {champ('boutonSecondaire', 'Texte du 2e bouton (mène à la journée type)', undefined, 40)}
          <Titre>Photo d’accueil (facultative)</Titre>
          <ChampPhoto label="Photo (sans photo : dessins d’enfants)" valeur={config.photoHero} outils={outils} onChange={v => maj('photoHero', v)} />
          <p style={{ fontSize: 12, color: '#9a3412', background: '#fff7ed', padding: 10, borderRadius: 8, margin: 0 }}>
            ⚠️ Avant de publier une photo où l’on reconnaît un enfant, obtenez l’autorisation écrite de ses parents. Les dessins fournis n’en demandent pas.
          </p>
        </>
      );
    case 'approche':
      return (
        <>
          {sectionActive('approche')}
          {champ('titreApproche', 'Titre', undefined, 60)}
          {champ('texteApproche', 'Texte d’introduction', 3, 400)}
          <Titre>Nos valeurs</Titre>
          <Liste elements={config.valeurs} onChange={l => maj('valeurs', l)} vide={{ dessin: 'etoile' as DessinNom, titre: '', texte: '' }} ajouter="+ Ajouter une valeur" max={8}
            rendu={(v, m) => (
              <>
                <ChoixDessin valeur={v.dessin} onChange={d => m({ dessin: d })} />
                <Champ label="Titre" valeur={v.titre} onChange={t => m({ titre: t })} max={60} />
                <Champ label="Texte" valeur={v.texte} onChange={t => m({ texte: t })} lignes={3} max={250} />
              </>
            )} />
        </>
      );
    case 'journee':
      return (
        <>
          {sectionActive('journee')}
          {champ('titreJournee', 'Titre', undefined, 60)}
          {champ('texteJournee', 'Texte d’introduction', 2, 300)}
          <Titre>Les moments de la journée</Titre>
          <Liste elements={config.journee} onChange={l => maj('journee', l)} vide={{ heure: '', titre: '', texte: '' }} ajouter="+ Ajouter un moment" max={14}
            rendu={(x, m) => (
              <>
                <Champ label="Heure" valeur={x.heure} onChange={t => m({ heure: t })} max={20} />
                <Champ label="Titre" valeur={x.titre} onChange={t => m({ titre: t })} max={60} />
                <Champ label="Texte" valeur={x.texte} onChange={t => m({ texte: t })} lignes={2} max={250} />
              </>
            )} />
        </>
      );
    case 'groupes':
      return (
        <>
          {sectionActive('groupes')}
          {champ('titreGroupes', 'Titre', undefined, 60)}
          {champ('texteGroupes', 'Texte d’introduction', 2, 300)}
          <Titre>Les groupes (aussi proposés dans le formulaire d’inscription)</Titre>
          <Liste elements={config.groupes} onChange={l => maj('groupes', l)} vide={{ nom: '', age: '', texte: '', dessin: 'etoile' as DessinNom }} ajouter="+ Ajouter un groupe" max={8}
            rendu={(g, m) => (
              <>
                <ChoixDessin valeur={g.dessin} onChange={d => m({ dessin: d })} />
                <Champ label="Nom du groupe" valeur={g.nom} onChange={t => m({ nom: t })} max={50} />
                <Champ label="Âge" valeur={g.age} onChange={t => m({ age: t })} max={40} />
                <Champ label="Texte" valeur={g.texte} onChange={t => m({ texte: t })} lignes={3} max={300} />
              </>
            )} />
        </>
      );
    case 'equipe':
      return (
        <>
          {sectionActive('equipe')}
          {champ('titreEquipe', 'Titre', undefined, 60)}
          {champ('texteEquipe', 'Texte d’introduction', 2, 300)}
          <Titre>Les membres de l’équipe</Titre>
          <Liste elements={config.equipe} onChange={l => maj('equipe', l)} vide={{ nom: '', role: '', texte: '', photo: '' }} ajouter="+ Ajouter une personne" max={12}
            rendu={(e, m) => (
              <>
                <Champ label="Prénom" valeur={e.nom} onChange={t => m({ nom: t })} max={60} />
                <Champ label="Rôle" valeur={e.role} onChange={t => m({ role: t })} max={80} />
                <Champ label="Petit texte" valeur={e.texte} onChange={t => m({ texte: t })} lignes={3} max={300} />
                <ChampPhoto label="Photo (sans photo : un bonhomme dessiné)" valeur={e.photo} outils={outils} onChange={v => m({ photo: v })} />
              </>
            )} />
        </>
      );
    case 'galerie':
      return (
        <>
          {sectionActive('galerie')}
          {champ('titreGalerie', 'Titre', undefined, 60)}
          {champ('texteGalerie', 'Texte d’introduction', 2, 300)}
          <Titre>Les dessins</Titre>
          <p style={{ fontSize: 12, color: '#666', marginTop: 0 }}>
            Téléversez la photo d’un vrai dessin d’enfant, ou laissez vide pour garder le dessin fourni. Pour un dessin signé ou une photo d’enfant, obtenez l’autorisation des parents.
          </p>
          <Liste elements={config.galerie} onChange={l => maj('galerie', l)} vide={{ photo: '', dessin: 'soleil' as DessinNom, legende: '' }} ajouter="+ Ajouter un dessin" max={24}
            rendu={(g, m) => (
              <>
                <ChampPhoto label="Photo du dessin" valeur={g.photo} outils={outils} onChange={v => m({ photo: v })} />
                <ChoixDessin valeur={g.dessin} onChange={d => m({ dessin: d })} />
                <Champ label="Légende" valeur={g.legende} onChange={t => m({ legende: t })} max={80} />
              </>
            )} />
        </>
      );
    case 'tarifs':
      return (
        <>
          {sectionActive('tarifs')}
          {champ('titreTarifs', 'Titre', undefined, 60)}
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
          {champ('noteTarifs', 'Note (places limitées, liste d’attente…)', 3, 300)}
        </>
      );
    case 'inscription':
      return (
        <>
          {sectionActive('inscription')}
          {champ('titreInscription', 'Titre', undefined, 60)}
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
          {champ('titreHoraires', 'Titre', undefined, 60)}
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
            <input type="checkbox" checked={config.animations} onChange={e => maj('animations', e.target.checked)} />Animations (apparition au défilement, dessins animés, clic)
          </label>
          <p style={{ fontSize: 12, color: '#666', marginTop: 0 }}>Elles s’arrêtent d’elles-mêmes chez les visiteurs qui demandent « moins de mouvement ».</p>
          <Titre>Fond de la page</Titre>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
            {([['kraft', 'Papier craft'], ['blanc', 'Papier uni']] as const).map(([id, nom]) => (
              <button key={id} type="button" onClick={() => maj('fond', id)} style={{ ...styleBouton, ...(config.fond === id ? { background: '#1a1a1a', color: '#fff', borderColor: '#1a1a1a' } : {}) }}>{nom}</button>
            ))}
          </div>
          <Titre>Écriture</Titre>
          {(Object.keys(POLICES_GARDERIE) as PoliceGarderie[]).map(k => (
            <label key={k} style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10, fontSize: 14 }}>
              <input type="radio" name="police-garderie" checked={config.police === k} onChange={() => maj('police', k)} />
              <span style={{ fontFamily: POLICES_GARDERIE[k].famille, fontSize: 18 }}>{POLICES_GARDERIE[k].nom}</span>
            </label>
          ))}
          <Titre>Palettes</Titre>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {PALETTES.map(p => (
              <button key={p.nom} type="button" style={{ ...styleBouton, display: 'flex', alignItems: 'center', gap: 8 }}
                onClick={() => { maj('couleurFond', p.fond); maj('couleurTableau', p.tableau); maj('couleurTexte', p.texte); maj('couleurAccent', p.accent); maj('couleurBleu', p.bleu); maj('couleurVert', p.vert); maj('couleurRose', p.rose); }}>
                <span style={{ width: 14, height: 14, borderRadius: '50%', background: p.accent, border: `3px solid ${p.bleu}` }} />{p.nom}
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
        </>
      );
  }
}

interface Props {
  vendeurId: string;
  onSauvegarde: (config: any) => Promise<void>;
}

export default function ConfigTemplateGarderie({ vendeurId, onSauvegarde }: Props) {
  return (
    <CadreEditeurVitrine<ConfigGarderie>
      vendeurId={vendeurId}
      cle="garderie"
      nom="votre garderie"
      defaut={CONFIG_GARDERIE_DEFAUT}
      completer={completerGarderie}
      onSauvegarde={onSauvegarde}
      onglets={ONGLETS}
      apercu={config => <TemplateGarderie config={config} vendeurId={Number(vendeurId)} isPreview />}
      panneau={panneau}
    />
  );
}