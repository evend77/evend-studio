// CHEMIN : src/pages/gestionnaire/ConfigTemplateIngenierie.tsx
// e-Vend Studio — Page config du template « Bureau d'ingénierie » (vitrine-ingenierie)
// Le contenu est enregistré dans config.ingenierie du site.

import TemplateIngenierie, { CONFIG_INGENIERIE_DEFAUT, POLICES_INGENIERIE, SECTIONS_INGENIERIE, completerIngenierie } from '../../templates/TemplateIngenierie';
import type { ConfigIngenierie, PoliceIngenierie } from '../../templates/TemplateIngenierie';
import { VISUELS } from '../../templates/DessinsIngenierie';
import type { VisuelEtape } from '../../templates/DessinsIngenierie';
import CadreEditeurVitrine, { Champ, ChampPhoto, Liste, Titre, styleBouton, styleChamp } from './CadreEditeurVitrine';
import type { OutilsPhoto } from './CadreEditeurVitrine';

const ONGLETS = [
  { id: 'accueil', nom: '🧻 Serviette' },
  { id: 'parcours', nom: '📐 Parcours' },
  { id: 'produit', nom: '🚁 Produit fini' },
  { id: 'services', nom: '🛠 Services' },
  { id: 'equipe', nom: '🧑‍🔧 Équipe' },
  { id: 'soumission', nom: '📝 Soumission' },
  { id: 'contact', nom: '📍 Contact' },
  { id: 'style', nom: '🎨 Style' },
];

const PALETTES = [
  { nom: 'Plan bleu classique', table: '#c9a97a', serviette: '#fbf6ea', encre: '#1f3b8f', plan: '#14437f', trait: '#dcecff', accent: '#ff7a1a', studio: '#f4f7fb', texte: '#14233c' },
  { nom: 'Table sombre et cyan', table: '#6b5744', serviette: '#f7f1e3', encre: '#16306b', plan: '#0c2f4a', trait: '#c9f1ff', accent: '#00b8d9', studio: '#f1f6f8', texte: '#0f2233' },
  { nom: 'Vert atelier', table: '#b9a37a', serviette: '#fbf7ec', encre: '#1d4a36', plan: '#16473a', trait: '#d9f5e6', accent: '#e4572e', studio: '#f3f7f4', texte: '#15281f' },
  { nom: 'Graphite et jaune', table: '#a8a29a', serviette: '#faf7f0', encre: '#2b2f38', plan: '#2a3140', trait: '#e6ebf5', accent: '#f2b705', studio: '#f5f6f8', texte: '#1a1d24' },
];

const COULEURS: [keyof ConfigIngenierie, string][] = [
  ['couleurTable', 'Table (fond de l’accueil)'], ['couleurServiette', 'Serviette (papier)'], ['couleurEncre', 'Stylo (écriture et croquis)'],
  ['couleurPlan', 'Plan bleu (fond du parcours)'], ['couleurTrait', 'Traits du plan'], ['couleurAccent', 'Accent (point lumineux, repères, boutons)'],
  ['couleurStudio', 'Fond clair (produit fini et sections)'], ['couleurTexte', 'Texte et bordures'],
];

type Maj = <K extends keyof ConfigIngenierie>(champ: K, valeur: ConfigIngenierie[K]) => void;

const styleSelect = { ...styleChamp, marginBottom: 12 } as const;

function panneau(onglet: string, config: ConfigIngenierie, maj: Maj, outils: OutilsPhoto) {
  const champ = (cle: keyof ConfigIngenierie, label: string, lignes?: number, max?: number) => (
    <Champ label={label} valeur={String(config[cle] ?? '')} onChange={v => maj(cle, v as any)} lignes={lignes} max={max} />
  );
  const sectionActive = (id: string) => {
    const s = SECTIONS_INGENIERIE.find(x => x[0] === id);
    if (!s) return null;
    return (
      <label style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 14, fontSize: 14 }}>
        <input type="checkbox" checked={config.sections[s[0]]} onChange={e => maj('sections', { ...config.sections, [s[0]]: e.target.checked })} />Afficher la section « {s[1]} »
      </label>
    );
  };
  const formule = (i: number) => (
    <Champ key={i} label={`Formule ${i + 1} écrite sur la serviette (vide = aucune)`} valeur={config.formules[i] || ''} max={40}
      onChange={v => { const a = [0, 1, 2, 3].map(n => config.formules[n] || ''); a[i] = v; maj('formules', a.filter((x, n) => x.trim() || n < i)); }} />
  );

  switch (onglet) {
    case 'accueil':
      return (
        <>
          <Titre>La serviette (en haut du site)</Titre>
          {champ('nom', 'Nom de la firme (menu, bas de la serviette)', undefined, 60)}
          {champ('surtitre', 'Petite ligne au stylo orange', undefined, 90)}
          {champ('titre', 'Titre écrit au stylo', 3, 120)}
          {champ('intro', 'Texte d’introduction', 4, 320)}
          {champ('noteHeure', 'Petite note en haut (vide = aucune)', undefined, 40)}
          {champ('motIdee', 'Mot encerclé à côté du croquis (vide = aucun)', undefined, 16)}
          <Titre>Formules griffonnées sous le croquis</Titre>
          {[0, 1, 2, 3].map(formule)}
          <Titre>Boutons</Titre>
          {champ('boutonPrincipal', 'Bouton principal (mène à la soumission)', undefined, 40)}
          {champ('boutonSecondaire', '2e bouton (mène au parcours)', undefined, 40)}
          <p style={{ fontSize: 12, color: '#666' }}>Le croquis du drone sur la serviette est un dessin intégré. Cliquer sur la table pose un cerne de café.</p>
        </>
      );
    case 'parcours':
      return (
        <>
          {sectionActive('parcours')}
          {champ('titreParcours', 'Titre', undefined, 80)}
          {champ('texteParcours', 'Texte d’introduction', 3, 300)}
          {champ('refPlan', 'Texte du bloc-titre des plans (ex. nom du projet, échelle)', undefined, 40)}
          <Titre>Les étapes de la chronologie (de 1 à 12)</Titre>
          <p style={{ fontSize: 12, color: '#666', marginTop: 0 }}>Chaque étape peut afficher un dessin intégré qui se trace tout seul, ou votre photo (la photo remplace le dessin).</p>
          <Liste elements={config.etapes} onChange={l => maj('etapes', l)} vide={{ etiquette: '', titre: '', texte: '', visuel: 'plan' as VisuelEtape, photo: '' }} ajouter="+ Ajouter une étape" max={12}
            rendu={(e, m) => (
              <>
                <Champ label="Repère de temps (ex. Semaine 3)" valeur={e.etiquette} onChange={t => m({ etiquette: t })} max={30} />
                <Champ label="Titre" valeur={e.titre} onChange={t => m({ titre: t })} max={70} />
                <Champ label="Texte" valeur={e.texte} onChange={t => m({ texte: t })} lignes={3} max={300} />
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#555', marginBottom: 4 }}>Dessin intégré</label>
                <select style={styleSelect} value={e.visuel} onChange={ev => m({ visuel: ev.target.value as VisuelEtape })}>
                  {VISUELS.map(v => <option key={v[0]} value={v[0]}>{v[1]}</option>)}
                </select>
                <ChampPhoto label="Photo (remplace le dessin)" valeur={e.photo} outils={outils} onChange={v => m({ photo: v })} />
              </>
            )} />
        </>
      );
    case 'produit':
      return (
        <>
          {sectionActive('produit')}
          {champ('surtitreProduit', 'Petite étiquette au-dessus du titre', undefined, 40)}
          {champ('titreProduit', 'Titre', undefined, 90)}
          {champ('texteProduit', 'Texte d’introduction', 3, 300)}
          <Titre>Image du produit fini</Titre>
          <p style={{ fontSize: 12, color: '#666', marginTop: 0 }}>Par défaut, un drone dessiné s’affiche. Ajoutez votre photo pour la remplacer, puis replacez les repères ci-dessous (en pourcentage).</p>
          <ChampPhoto label="Photo du produit fini (vide = drone dessiné)" valeur={config.photoProduit} outils={outils} onChange={v => maj('photoProduit', v)} />
          <Titre>Repères (traits fins vers les pièces)</Titre>
          <Liste elements={config.reperes} onChange={l => maj('reperes', l)} vide={{ texte: '', x: 50, y: 50, cote: 'g' as 'g' | 'd' }} ajouter="+ Ajouter un repère" max={10}
            rendu={(r, m) => (
              <>
                <Champ label="Texte du repère" valeur={r.texte} onChange={t => m({ texte: t })} max={50} />
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#555', marginBottom: 4 }}>Étiquette placée à…</label>
                <select style={styleSelect} value={r.cote} onChange={ev => m({ cote: ev.target.value === 'd' ? 'd' : 'g' })}>
                  <option value="g">Gauche</option><option value="d">Droite</option>
                </select>
                <label style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 600, color: '#555' }}>Position horizontale (gauche → droite)<span>{r.x} %</span></label>
                <input type="range" min={0} max={100} value={r.x} onChange={ev => m({ x: Number(ev.target.value) })} style={{ width: '100%', marginBottom: 10 }} />
                <label style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 600, color: '#555' }}>Position verticale (haut → bas)<span>{r.y} %</span></label>
                <input type="range" min={0} max={100} value={r.y} onChange={ev => m({ y: Number(ev.target.value) })} style={{ width: '100%', marginBottom: 10 }} />
              </>
            )} />
          <Titre>Fiche technique (chiffres qui montent)</Titre>
          <Liste elements={config.specs} onChange={l => maj('specs', l)} vide={{ nom: '', valeur: '' }} ajouter="+ Ajouter un chiffre" max={8}
            rendu={(s, m) => (
              <>
                <Champ label="Nom (ex. Autonomie)" valeur={s.nom} onChange={t => m({ nom: t })} max={30} />
                <Champ label="Valeur (ex. 45 min)" valeur={s.valeur} onChange={t => m({ valeur: t })} max={20} />
              </>
            )} />
        </>
      );
    case 'services':
      return (
        <>
          {sectionActive('services')}
          {champ('titreServices', 'Titre', undefined, 70)}
          {champ('texteServices', 'Texte d’introduction', 2, 250)}
          <Titre>Les services (légende du plan, aussi proposés dans le formulaire)</Titre>
          <Liste elements={config.services} onChange={l => maj('services', l)} vide={{ titre: '', texte: '' }} ajouter="+ Ajouter un service" max={14}
            rendu={(s, m) => (
              <>
                <Champ label="Titre" valeur={s.titre} onChange={t => m({ titre: t })} max={80} />
                <Champ label="Texte" valeur={s.texte} onChange={t => m({ texte: t })} lignes={2} max={220} />
              </>
            )} />
        </>
      );
    case 'equipe':
      return (
        <>
          {sectionActive('equipe')}
          {champ('titreEquipe', 'Titre', undefined, 70)}
          {champ('texteEquipe', 'Texte d’introduction', 2, 250)}
          <Titre>L’équipe (une cartouche chacun, signature écrite au stylo)</Titre>
          <p style={{ fontSize: 12, color: '#9a3412', background: '#fff7ed', padding: 10, borderRadius: 8, marginTop: 0 }}>
            ⚠️ Ajoutez une photo seulement avec l’accord de la personne. Sans photo, ses initiales s’affichent.
          </p>
          <Liste elements={config.equipe} onChange={l => maj('equipe', l)} vide={{ nom: '', role: '', texte: '', photo: '' }} ajouter="+ Ajouter une personne" max={12}
            rendu={(e, m) => (
              <>
                <Champ label="Nom" valeur={e.nom} onChange={t => m({ nom: t })} max={60} />
                <Champ label="Titre ou spécialité" valeur={e.role} onChange={t => m({ role: t })} max={80} />
                <Champ label="Petit texte" valeur={e.texte} onChange={t => m({ texte: t })} lignes={3} max={250} />
                <ChampPhoto label="Photo (facultative)" valeur={e.photo} outils={outils} onChange={v => m({ photo: v })} />
              </>
            )} />
        </>
      );
    case 'soumission':
      return (
        <>
          {sectionActive('soumission')}
          {champ('titreSoumission', 'Titre', undefined, 70)}
          {champ('texteSoumission', 'Texte d’introduction', 3, 300)}
          {champ('boutonSoumission', 'Texte du bouton', undefined, 40)}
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
            <input type="checkbox" checked={config.animations} onChange={e => maj('animations', e.target.checked)} />Animations (serviette, écriture au stylo, croquis qui se tracent, ligne du parcours, drone)
          </label>
          <p style={{ fontSize: 12, color: '#666', marginTop: 0 }}>Elles s’arrêtent d’elles-mêmes chez les visiteurs qui demandent « moins de mouvement ».</p>
          <Titre>Écriture au stylo</Titre>
          {(Object.keys(POLICES_INGENIERIE) as PoliceIngenierie[]).map(k => (
            <label key={k} style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10, fontSize: 14 }}>
              <input type="radio" name="police-ingenierie" checked={config.police === k} onChange={() => maj('police', k)} />
              <span style={{ fontFamily: POLICES_INGENIERIE[k].famille, fontSize: 20 }}>{POLICES_INGENIERIE[k].nom}</span>
            </label>
          ))}
          <Titre>Palettes</Titre>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {PALETTES.map(p => (
              <button key={p.nom} type="button" style={{ ...styleBouton, display: 'flex', alignItems: 'center', gap: 8 }}
                onClick={() => {
                  maj('couleurTable', p.table); maj('couleurServiette', p.serviette); maj('couleurEncre', p.encre); maj('couleurPlan', p.plan);
                  maj('couleurTrait', p.trait); maj('couleurAccent', p.accent); maj('couleurStudio', p.studio); maj('couleurTexte', p.texte);
                }}>
                <span style={{ width: 14, height: 14, borderRadius: '50%', background: p.plan, border: `3px solid ${p.accent}` }} />{p.nom}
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

export default function ConfigTemplateIngenierie({ vendeurId, onSauvegarde }: Props) {
  return (
    <CadreEditeurVitrine<ConfigIngenierie>
      vendeurId={vendeurId}
      cle="ingenierie"
      nom="votre site de bureau d’ingénierie"
      defaut={CONFIG_INGENIERIE_DEFAUT}
      completer={completerIngenierie}
      onSauvegarde={onSauvegarde}
      onglets={ONGLETS}
      apercu={config => <TemplateIngenierie config={config} vendeurId={Number(vendeurId)} isPreview />}
      panneau={panneau}
    />
  );
}