// src/pages/gestionnaire/ConfigTemplateCV.tsx
// e-Vend Studio — Page config du template « CV Professionnel » (vitrine-cv)
// Le contenu est enregistré dans config.cv du site.

import TemplateCV, { CONFIG_CV_DEFAUT, POLICES_CV, completerCV } from '../../templates/TemplateCV';
import type { ConfigCV, PoliceCV, SectionCV } from '../../templates/TemplateCV';
import CadreEditeurVitrine, { Champ, ChampPhoto, Liste, Titre, styleBouton, styleChamp } from './CadreEditeurVitrine';

const ONGLETS = [
  { id: 'profil', nom: '👤 Profil' },
  { id: 'experience', nom: '💼 Expérience' },
  { id: 'formation', nom: '🎓 Formation' },
  { id: 'competences', nom: '⭐ Compétences' },
  { id: 'realisations', nom: '🏆 Réalisations' },
  { id: 'avis', nom: '💬 Recommand.' },
  { id: 'contact', nom: '✉️ Contact' },
  { id: 'style', nom: '🎨 Style' },
];

const PALETTES = [
  { nom: 'Marine', fond: '#f3f2ef', carte: '#ffffff', texte: '#1b1f24', accent: '#1f4e79' },
  { nom: 'Graphite', fond: '#f2f2f2', carte: '#ffffff', texte: '#191919', accent: '#37424a' },
  { nom: 'Sauge', fond: '#f1f3ee', carte: '#ffffff', texte: '#20261f', accent: '#4d6b57' },
  { nom: 'Bourgogne', fond: '#f6f2f0', carte: '#ffffff', texte: '#231b1c', accent: '#7a2e3a' },
  { nom: 'Nuit', fond: '#0f1318', carte: '#181e26', texte: '#e8ecf1', accent: '#6fb1e4' },
];

const SECTIONS: [SectionCV, string][] = [
  ['apropos', 'À propos'], ['experiences', 'Expérience'], ['formations', 'Formation'], ['competences', 'Compétences'],
  ['langues', 'Langues'], ['realisations', 'Réalisations'], ['recommandations', 'Recommandations'], ['contact', 'Formulaire de contact'],
];

interface Props {
  vendeurId: string;
  onSauvegarde: (config: any) => Promise<void>;
}

export default function ConfigTemplateCV({ vendeurId, onSauvegarde }: Props) {
  return (
    <CadreEditeurVitrine<ConfigCV>
      vendeurId={vendeurId}
      cle="cv"
      nom="votre CV"
      defaut={CONFIG_CV_DEFAUT}
      completer={completerCV}
      onSauvegarde={onSauvegarde}
      onglets={ONGLETS}
      apercu={config => <TemplateCV config={config} vendeurId={Number(vendeurId)} isPreview />}
      panneau={(onglet, config, maj, outils) => (
        <>
          {onglet === 'profil' && (
            <>
              <Titre>Qui vous êtes</Titre>
              <Champ label="Nom" valeur={config.nom} onChange={v => maj('nom', v)} max={60} />
              <Champ label="Titre professionnel" valeur={config.titre} onChange={v => maj('titre', v)} max={120} />
              <Champ label="Ville" valeur={config.ville} onChange={v => maj('ville', v)} max={60} />
              <Champ label="Disponibilité (facultatif)" valeur={config.disponibilite} onChange={v => maj('disponibilite', v)} max={60} aide="Laissez vide pour masquer la pastille verte." />
              <Champ label="À propos" valeur={config.apropos} onChange={v => maj('apropos', v)} lignes={7} max={2500} />
              <Titre>Images</Titre>
              <ChampPhoto label="Photo de profil" valeur={config.photo} onChange={v => maj('photo', v)} outils={outils} />
              <ChampPhoto label="Bannière (facultatif)" valeur={config.banniere} onChange={v => maj('banniere', v)} outils={outils} />
            </>
          )}

          {onglet === 'experience' && (
            <>
              <Titre>Expérience (la plus récente en premier)</Titre>
              <Liste elements={config.experiences} onChange={l => maj('experiences', l)} max={20} ajouter="+ Ajouter une expérience"
                vide={{ poste: '', entreprise: '', lieu: '', debut: '', fin: '', desc: '' }}
                rendu={(x, m) => (
                  <>
                    <Champ valeur={x.poste} placeholder="Poste" max={80} onChange={v => m({ poste: v })} />
                    <Champ valeur={x.entreprise} placeholder="Entreprise" max={80} onChange={v => m({ entreprise: v })} />
                    <Champ valeur={x.lieu} placeholder="Lieu" max={60} onChange={v => m({ lieu: v })} />
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                      <Champ valeur={x.debut} placeholder="Début" max={30} onChange={v => m({ debut: v })} />
                      <Champ valeur={x.fin} placeholder="Fin" max={30} onChange={v => m({ fin: v })} />
                    </div>
                    <Champ valeur={x.desc} placeholder="Tâches et réussites" lignes={4} max={900} onChange={v => m({ desc: v })} />
                  </>
                )} />
            </>
          )}

          {onglet === 'formation' && (
            <>
              <Titre>Formation et certifications</Titre>
              <Liste elements={config.formations} onChange={l => maj('formations', l)} max={15} ajouter="+ Ajouter une formation"
                vide={{ diplome: '', ecole: '', annees: '', desc: '' }}
                rendu={(x, m) => (
                  <>
                    <Champ valeur={x.diplome} placeholder="Diplôme ou certification" max={100} onChange={v => m({ diplome: v })} />
                    <Champ valeur={x.ecole} placeholder="Établissement" max={100} onChange={v => m({ ecole: v })} />
                    <Champ valeur={x.annees} placeholder="Années" max={30} onChange={v => m({ annees: v })} />
                    <Champ valeur={x.desc} placeholder="Précisions (facultatif)" lignes={2} max={300} onChange={v => m({ desc: v })} />
                  </>
                )} />
            </>
          )}

          {onglet === 'competences' && (
            <>
              <Titre>Compétences</Titre>
              <Liste elements={config.competences} onChange={l => maj('competences', l)} max={20} ajouter="+ Ajouter une compétence"
                vide={{ nom: '', niveau: 4 }}
                rendu={(x, m) => (
                  <>
                    <Champ valeur={x.nom} placeholder="Compétence" max={50} onChange={v => m({ nom: v })} />
                    <select aria-label="Niveau" value={x.niveau} onChange={e => m({ niveau: Number(e.target.value) })} style={{ ...styleChamp, marginBottom: 10 }}>
                      <option value={0}>Sans barre de niveau</option>
                      <option value={1}>Notions</option>
                      <option value={2}>Débutant</option>
                      <option value={3}>Intermédiaire</option>
                      <option value={4}>Avancé</option>
                      <option value={5}>Expert</option>
                    </select>
                  </>
                )} />
              <Titre>Langues</Titre>
              <Liste elements={config.langues} onChange={l => maj('langues', l)} max={10} ajouter="+ Ajouter une langue"
                vide={{ nom: '', niveau: '' }}
                rendu={(x, m) => (
                  <>
                    <Champ valeur={x.nom} placeholder="Langue" max={30} onChange={v => m({ nom: v })} />
                    <Champ valeur={x.niveau} placeholder="Niveau" max={40} onChange={v => m({ niveau: v })} />
                  </>
                )} />
            </>
          )}

          {onglet === 'realisations' && (
            <>
              <Titre>Réalisations</Titre>
              <Liste elements={config.realisations} onChange={l => maj('realisations', l)} max={12} ajouter="+ Ajouter une réalisation"
                vide={{ titre: '', desc: '', image: '', lien: '' }}
                rendu={(x, m) => (
                  <>
                    <Champ valeur={x.titre} placeholder="Titre" max={80} onChange={v => m({ titre: v })} />
                    <Champ valeur={x.desc} placeholder="Description" lignes={3} max={300} onChange={v => m({ desc: v })} />
                    <Champ valeur={x.lien} placeholder="Lien vers le projet (facultatif)" onChange={v => m({ lien: v })} />
                    <ChampPhoto label="Image (facultatif)" valeur={x.image} onChange={v => m({ image: v })} outils={outils} />
                  </>
                )} />
            </>
          )}

          {onglet === 'avis' && (
            <>
              <Titre>Recommandations</Titre>
              <p style={{ fontSize: 12, color: '#777', marginTop: 0 }}>Inscrivez seulement des recommandations réellement reçues, avec l’accord de la personne. Retirez l’exemple avant de publier.</p>
              <Liste elements={config.recommandations} onChange={l => maj('recommandations', l)} max={8} ajouter="+ Ajouter une recommandation"
                vide={{ texte: '', auteur: '', role: '' }}
                rendu={(x, m) => (
                  <>
                    <Champ valeur={x.texte} placeholder="Texte" lignes={4} max={600} onChange={v => m({ texte: v })} />
                    <Champ valeur={x.auteur} placeholder="Nom de la personne" max={60} onChange={v => m({ auteur: v })} />
                    <Champ valeur={x.role} placeholder="Poste, entreprise" max={100} onChange={v => m({ role: v })} />
                  </>
                )} />
            </>
          )}

          {onglet === 'contact' && (
            <>
              <Titre>Coordonnées affichées</Titre>
              <Champ label="Courriel" valeur={config.courriel} onChange={v => maj('courriel', v)} max={120} />
              <Champ label="Téléphone" valeur={config.telephone} onChange={v => maj('telephone', v)} max={30} />
              <Champ label="LinkedIn" valeur={config.linkedin} onChange={v => maj('linkedin', v)} placeholder="prenom-nom ou adresse complète" />
              <Champ label="Site web" valeur={config.siteWeb} onChange={v => maj('siteWeb', v)} placeholder="https://…" />
              <Titre>CV à télécharger</Titre>
              <Champ label="Lien vers votre CV (facultatif)" valeur={config.cvUrl} onChange={v => maj('cvUrl', v)} placeholder="https://…" aide="Ex. un lien de partage vers votre PDF. Le bouton apparaît seulement si le lien est rempli." />
              <label style={{ display: 'flex', gap: 10, alignItems: 'center', fontSize: 14 }}>
                <input type="checkbox" checked={config.boutonImprimer} onChange={e => maj('boutonImprimer', e.target.checked)} />Bouton « Imprimer / PDF »
              </label>
            </>
          )}

          {onglet === 'style' && (
            <>
              <Titre>Palettes</Titre>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {PALETTES.map(p => (
                  <button key={p.nom} type="button" style={{ ...styleBouton, display: 'flex', alignItems: 'center', gap: 8 }}
                    onClick={() => { maj('couleurFond', p.fond); maj('couleurCarte', p.carte); maj('couleurTexte', p.texte); maj('couleurAccent', p.accent); }}>
                    <span style={{ width: 14, height: 14, borderRadius: '50%', background: p.fond, border: `3px solid ${p.accent}` }} />{p.nom}
                  </button>
                ))}
              </div>
              <Titre>Couleurs</Titre>
              {([['couleurFond', 'Fond'], ['couleurCarte', 'Cartes'], ['couleurTexte', 'Texte'], ['couleurAccent', 'Accent']] as const).map(([k, nom]) => (
                <label key={k} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, fontSize: 13, fontWeight: 600 }}>
                  {nom}
                  <input type="color" value={config[k]} onChange={e => maj(k, e.target.value)} style={{ width: 46, height: 34, border: '1px solid #ddd', borderRadius: 6, background: '#fff' }} />
                </label>
              ))}
              <Titre>Typographie</Titre>
              <select aria-label="Typographie" value={config.police} onChange={e => maj('police', e.target.value as PoliceCV)} style={styleChamp}>
                {(Object.keys(POLICES_CV) as PoliceCV[]).map(k => <option key={k} value={k}>{POLICES_CV[k].nom}</option>)}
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
      )}
    />
  );
}