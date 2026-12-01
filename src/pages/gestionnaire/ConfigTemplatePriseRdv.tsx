// CHEMIN : src/pages/gestionnaire/ConfigTemplatePriseRdv.tsx
// e-Vend Studio — « Modifier mon site » pour Prise de rendez-vous : le visuel seulement.
// Les services, l'équipe et les horaires se règlent dans VITRINE → « Rendez-vous ».

import TemplatePriseRdv from '../../templates/TemplatePriseRdv';
import { CLES_RDV, CONFIG_RDV_DEFAUT, completerRdv, lireConfigRdv } from '../../templates/rdvCommun';
import type { ConfigRdv } from '../../templates/rdvCommun';
import CadreEditeurVitrine, { Champ, ChampPhoto, Liste, Titre, styleBouton, styleChamp } from './CadreEditeurVitrine';
import type { OutilsPhoto } from './CadreEditeurVitrine';

const ONGLETS = [
  { id: 'identite', nom: '🏠 Identité' },
  { id: 'apparence', nom: '🎨 Style' },
  { id: 'photos', nom: '🖼️ Galerie' },
  { id: 'sections', nom: '📐 Sections' },
  { id: 'textes', nom: '🔤 Textes' },
  { id: 'contact', nom: '📲 Contact' },
];

const PALETTES = [
  { nom: 'Doré',     cp: '#c9a96e', cs: '#1a1a1a', cf: '#fafaf8', ct: '#1a1a1a' },
  { nom: 'Bordeaux', cp: '#9b2335', cs: '#1a1a1a', cf: '#fff8f8', ct: '#1a1a1a' },
  { nom: 'Marine',   cp: '#1e40af', cs: '#0f172a', cf: '#f8fafc', ct: '#0f172a' },
  { nom: 'Forêt',    cp: '#16a34a', cs: '#14532d', cf: '#f0fdf4', ct: '#14532d' },
  { nom: 'Ardoise',  cp: '#6366f1', cs: '#1e1b4b', cf: '#f5f3ff', ct: '#1e1b4b' },
  { nom: 'Brique',   cp: '#ea580c', cs: '#1c1917', cf: '#fff7ed', ct: '#1c1917' },
];

const COULEURS: [keyof ConfigRdv, string][] = [
  ['couleurPrincipale', 'Couleur principale (boutons, accents)'], ['couleurSecondaire', 'Couleur secondaire (fonds foncés, titres)'],
  ['couleurFond', 'Couleur de fond'], ['couleurTexte', 'Couleur du texte'], ['couleurTexteBouton', 'Texte des boutons'],
];

const SECTIONS: [keyof ConfigRdv, string][] = [
  ['aproposActif', 'À propos'], ['servicesActif', 'Services'], ['galerieActif', 'Galerie'], ['contactActif', 'Contact'],
  ['formulaireActif', 'Formulaire de contact (messagerie du tableau de bord)'],
  ['abonnementsActifs', 'Abonnements (si l’add-on est actif)'], ['partenairesActifs', 'Partenaires (si l’add-on Sponsors est actif)'],
];

const TEXTES: [string, [keyof ConfigRdv, string][]][] = [
  ['Menu et accueil', [['menuReserver', 'Menu : réserver'], ['menuServices', 'Menu : services'], ['menuContact', 'Menu : contact'], ['menuBouton', 'Bouton du menu'], ['heroSurtitre', 'Petit texte de l’accueil'], ['heroBouton', 'Bouton de l’accueil']]],
  ['Sections', [['aproposSurtitre', 'À propos : petit titre'], ['servicesSurtitre', 'Services : petit titre'], ['servicesTitre', 'Services : titre'], ['galerieSurtitre', 'Galerie : petit titre'], ['galerieTitre', 'Galerie : titre']]],
  ['Réservation', [['resaSurtitre', 'Petit titre'], ['titreSection', 'Titre'], ['descriptionResa', 'Texte descriptif'], ['etiquetteEmploye', 'Choix de la personne : étiquette'], ['peuImporte', 'Choix « peu importe »'], ['boutonExterne', 'Bouton du lien externe'], ['boutonConfirmer', 'Bouton de confirmation'], ['succesTitre', 'Titre après la réservation'], ['boutonNouvelle', 'Bouton « nouvelle réservation »'], ['messageComplet', 'Quand aucune heure n’est libre'], ['mentionCourriel', 'Mention du courriel (affichée si le SMTP est configuré)']]],
  ['Contact et add-ons', [['contactSurtitre', 'Petit titre'], ['contactTitre', 'Titre'], ['formulaireTitre', 'Titre du formulaire'], ['formulaireBouton', 'Bouton du formulaire'], ['formulaireSuccesTitre', 'Message envoyé : titre'], ['formulaireSuccesTexte', 'Message envoyé : texte'], ['abonnementsSurtitre', 'Abonnements : petit titre'], ['abonnementsTitre', 'Abonnements : titre'], ['abonnementsAccent', 'Abonnements : mot en couleur'], ['partenairesTitre', 'Partenaires : titre']]],
];

const LONGS = ['descriptionResa', 'messageComplet', 'mentionCourriel', 'formulaireSuccesTexte'];

type Maj = <K extends keyof ConfigRdv>(champ: K, valeur: ConfigRdv[K]) => void;

function panneau(onglet: string, config: ConfigRdv, maj: Maj, outils: OutilsPhoto) {
  const champ = (cle: keyof ConfigRdv, label: string, lignes?: number) => (
    <Champ key={cle} label={label} valeur={String(config[cle] ?? '')} lignes={lignes} max={lignes ? 1000 : 200} onChange={v => maj(cle, v as never)} />
  );

  if (onglet === 'identite') return (
    <>
      <p style={{ fontSize: 12, color: '#92400e', background: '#fef3c7', borderRadius: 8, padding: '9px 11px', lineHeight: 1.5 }}>
        📅 Les services, l’équipe, les horaires et les rendez-vous se règlent dans VITRINE → « Rendez-vous ».
      </p>
      <Titre>Votre établissement</Titre>
      {champ('nomEntreprise', 'Nom / Titre principal')}
      {champ('slogan', 'Slogan / Sous-titre')}
      {champ('description', 'Description', 4)}
      <Titre>Photos</Titre>
      <ChampPhoto label="Photo de couverture (1600 × 900 recommandé)" valeur={config.photoHeroUrl} outils={outils} onChange={v => maj('photoHeroUrl', v)} />
      <ChampPhoto label="Logo (optionnel)" valeur={config.logoUrl} outils={outils} onChange={v => maj('logoUrl', v)} />
    </>
  );

  if (onglet === 'apparence') return (
    <>
      <Titre>Palettes prédéfinies</Titre>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {PALETTES.map(p => (
          <button key={p.nom} type="button" onClick={() => { maj('couleurPrincipale', p.cp); maj('couleurSecondaire', p.cs); maj('couleurFond', p.cf); maj('couleurTexte', p.ct); }}
            style={{ ...styleBouton, display: 'flex', alignItems: 'center', gap: 6, borderRadius: 20 }}>
            <span style={{ width: 12, height: 12, borderRadius: '50%', background: p.cp }} />{p.nom}
          </button>
        ))}
      </div>
      <Titre>Couleurs personnalisées</Titre>
      {COULEURS.map(([cle, nom]) => (
        <label key={cle} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 12, fontSize: 13 }}>
          {nom}
          <input type="color" value={String(config[cle])} onChange={e => maj(cle, e.target.value as never)} style={{ width: 48, height: 34, flexShrink: 0 }} />
        </label>
      ))}
      <Titre>Typographie</Titre>
      <select style={styleChamp} aria-label="Typographie" value={config.police} onChange={e => maj('police', e.target.value)}>
        <option value="classique">Classique — élégante et raffinée</option>
        <option value="moderne">Moderne — claire et contemporaine</option>
        <option value="manuscrite">Manuscrite — chaleureuse</option>
      </select>
    </>
  );

  if (onglet === 'photos') return (
    <>
      <Titre>Galerie photos</Titre>
      <Liste elements={config.galerie} onChange={l => maj('galerie', l)} vide={{ url: '', titre: '' }} ajouter="+ Ajouter une photo" max={9}
        rendu={(g, m) => (
          <>
            <ChampPhoto label="Photo" valeur={g.url} outils={outils} onChange={v => m({ url: v })} />
            <Champ label="Titre" valeur={g.titre} max={80} onChange={v => m({ titre: v })} />
          </>
        )} />
    </>
  );

  if (onglet === 'sections') return (
    <>
      <Titre>Sections affichées</Titre>
      {SECTIONS.map(([cle, nom]) => (
        <label key={cle} style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 12, fontSize: 13 }}>
          <input type="checkbox" checked={!!config[cle]} onChange={e => maj(cle, e.target.checked as never)} />{nom}
        </label>
      ))}
    </>
  );

  if (onglet === 'textes') return (
    <>
      {TEXTES.map(([groupe, champs]) => (
        <div key={groupe}>
          <Titre>{groupe}</Titre>
          {champs.map(([cle, nom]) => champ(cle, nom, LONGS.includes(cle) ? 3 : undefined))}
        </div>
      ))}
    </>
  );

  return (
    <>
      <Titre>Coordonnées</Titre>
      {champ('adresse', 'Adresse')}
      {champ('ville', 'Ville / Code postal')}
      {champ('telephone', 'Téléphone')}
      {champ('email', 'Courriel')}
      <Titre>Réseaux sociaux</Titre>
      {champ('instagram', '📷 Instagram (pseudo)')}
      {champ('facebook', '👥 Facebook (pseudo)')}
      {champ('siteExterne', '🌐 Site web externe (optionnel)')}
    </>
  );
}

interface Props {
  vendeurId: string;
  onSauvegarde: (config: any) => Promise<void>;
}

export default function ConfigTemplatePriseRdv({ vendeurId, onSauvegarde }: Props) {
  // Les réglages de « Rendez-vous » sont relus et gardés tels qu'enregistrés
  const sauvegarder = async (cfg: any) => {
    const r = await fetch(`/api/studio/sites/${vendeurId}`, { cache: 'no-store' });
    if (!r.ok && r.status !== 404) throw new Error('lecture');
    const site = r.ok ? await r.json() : null;
    const actuel: any = completerRdv(lireConfigRdv(site?.config));
    const priseRdv = { ...cfg.priseRdv };
    CLES_RDV.forEach(cle => { priseRdv[cle] = actuel[cle]; });
    await onSauvegarde({ ...cfg, priseRdv });
  };
  return (
    <CadreEditeurVitrine<ConfigRdv>
      vendeurId={vendeurId} cle="priseRdv" nom="votre site de rendez-vous"
      defaut={CONFIG_RDV_DEFAUT} completer={completerRdv} lire={lireConfigRdv}
      onSauvegarde={sauvegarder} onglets={ONGLETS} panneau={panneau}
      apercu={c => <TemplatePriseRdv config={{ priseRdv: c }} vendeurId={Number(vendeurId)} />}
    />
  );
}