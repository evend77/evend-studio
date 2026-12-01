// CHEMIN : src/pages/gestionnaire/ConfigTemplateSpectacle.tsx
// e-Vend Studio — Page config du template « Spectacle & Billets » (reservation-spectacle)
// Le contenu est enregistré dans config.spectacle du site (les anciens réglages « à plat » sont repris au chargement).

import TemplateSpectacle, { CONFIG_SPECTACLE_DEFAUT, completerSpectacle, lireConfigSpectacle } from '../../templates/TemplateSpectacle';
import type { ConfigSpectacle } from '../../templates/TemplateSpectacle';
import { CLES_BILLETTERIE } from '../../templates/spectacleCommun';
import CadreEditeurVitrine, { Champ, ChampPhoto, Titre, styleBouton, styleChamp } from './CadreEditeurVitrine';
import type { OutilsPhoto } from './CadreEditeurVitrine';

const ONGLETS = [
  { id: 'identite', nom: '🏠 Identité' },
  { id: 'apparence', nom: '🎨 Style' },
  { id: 'sections', nom: '📐 Sections' },
  { id: 'textes', nom: '🔤 Textes' },
  { id: 'contact', nom: '📲 Contact' },
];

const PALETTES = [
  { nom: 'Doré',     cp: '#c9a96e', cs: '#0d0d0d', cf: '#0d0d0d', ct: '#f0f0f0' },
  { nom: 'Rubis',    cp: '#dc2626', cs: '#0a0a0a', cf: '#0a0a0a', ct: '#f5f5f5' },
  { nom: 'Saphir',   cp: '#3b82f6', cs: '#050d1a', cf: '#050d1a', ct: '#e8f0ff' },
  { nom: 'Émeraude', cp: '#10b981', cs: '#021a10', cf: '#021a10', ct: '#e0fff0' },
  { nom: 'Violet',   cp: '#8b5cf6', cs: '#0d0520', cf: '#0d0520', ct: '#f0ebff' },
  { nom: 'Blanc',    cp: '#c9a96e', cs: '#f8f8f8', cf: '#ffffff', ct: '#1a1a1a' },
];

const COULEURS: [keyof ConfigSpectacle, string][] = [
  ['couleurPrincipale', 'Couleur principale (boutons, sièges sélectionnés)'], ['couleurSecondaire', 'Couleur secondaire (accueil, plan, bas de page)'],
  ['couleurFond', 'Couleur de fond'], ['couleurTexte', 'Couleur du texte'], ['couleurTexteBouton', 'Texte des boutons'], ['couleurReserve', 'Sièges réservés'],
];

const SECTIONS: [keyof ConfigSpectacle, string][] = [
  ['compteurActif', 'Compte à rebours'], ['evenementActif', 'À propos du spectacle'], ['contactActif', 'Contact'],
  ['formulaireActif', 'Formulaire de contact (messagerie du tableau de bord)'],
  ['abonnementsActifs', 'Abonnements (si l’add-on est actif)'], ['partenairesActifs', 'Partenaires (si l’add-on Sponsors est actif)'],
];

const TEXTES: [string, [keyof ConfigSpectacle, string][]][] = [
  ['Menu et accueil', [['menuEvenement', 'Menu : événement'], ['menuPlan', 'Menu : plan'], ['menuBillets', 'Menu : billets'], ['menuBouton', 'Bouton du menu'], ['heroSurtitre', 'Petit texte de l’accueil'], ['heroBouton', 'Bouton de l’accueil']]],
  ['Programmation et compte à rebours', [['programmeSurtitre', 'Petit titre'], ['programmeTitre', 'Titre'], ['compteurTitre', 'Titre du compte à rebours'], ['compteurJours', 'Jours'], ['compteurHeures', 'Heures'], ['compteurMinutes', 'Minutes'], ['compteurSecondes', 'Secondes']]],
  ['À propos', [['aproposSurtitre', 'Petit titre'], ['labelDate', 'Date'], ['labelLieu', 'Lieu'], ['labelDuree', 'Durée']]],
  ['Plan et réservation', [['planSurtitre', 'Petit titre'], ['planTitre', 'Titre'], ['planAide', 'Consigne'], ['legendeSelection', 'Légende : sélectionné'], ['legendeReserve', 'Légende : réservé'], ['panneauTitre', 'Titre du panneau'], ['panneauAide', 'Aide du panneau'], ['boutonContinuer', 'Bouton continuer'], ['boutonEffacer', 'Bouton effacer'], ['mentionPaiement', 'Mention : paiement sur place'], ['mentionPaiementLigne', 'Mention : paiement en ligne'], ['succesTitre', 'Titre après réservation'], ['messageConfirmation', 'Message de confirmation'], ['messageAucune', 'Aucune représentation à venir'], ['messageBientot', 'Réservations pas encore ouvertes']]],
  ['Mes billets', [['billetsSurtitre', 'Petit titre'], ['billetsTitre', 'Titre'], ['billetsAide', 'Explication']]],
  ['Contact et add-ons', [['contactSurtitre', 'Petit titre (et menu)'], ['contactTitre', 'Titre'], ['formulaireTitre', 'Titre du formulaire'], ['formulaireBouton', 'Bouton du formulaire'], ['formulaireSuccesTitre', 'Message envoyé : titre'], ['formulaireSuccesTexte', 'Message envoyé : texte'], ['abonnementsSurtitre', 'Abonnements : petit titre'], ['abonnementsTitre', 'Abonnements : titre'], ['abonnementsAccent', 'Abonnements : mot en couleur'], ['partenairesTitre', 'Partenaires : titre']]],
];

const Avis = ({ children }: { children: React.ReactNode }) => (
  <p style={{ fontSize: 12, color: '#92400e', background: '#fef3c7', borderRadius: 8, padding: '9px 11px', lineHeight: 1.5 }}>{children}</p>
);

type Maj = <K extends keyof ConfigSpectacle>(champ: K, valeur: ConfigSpectacle[K]) => void;

function panneau(onglet: string, config: ConfigSpectacle, maj: Maj, outils: OutilsPhoto) {
  const champ = (cle: keyof ConfigSpectacle, label: string, lignes?: number) => (
    <Champ key={cle} label={label} valeur={String(config[cle] ?? '')} lignes={lignes} max={lignes ? 1000 : 200} onChange={v => maj(cle, v as never)} />
  );

  if (onglet === 'identite') return (
    <>
      <Avis>🎫 Les représentations, les salles et le paiement se règlent dans VITRINE → « Billets de spectacle ».</Avis>
      <Titre>Votre organisation</Titre>
      {champ('nomEntreprise', 'Nom de l’organisation / producteur')}
      {champ('slogan', 'Slogan')}
      {champ('description', 'Description générale', 3)}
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
            style={{ ...styleBouton, display: 'flex', alignItems: 'center', gap: 6, background: p.cf, color: p.ct, borderRadius: 20 }}>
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
      <select style={styleChamp} aria-label="Typographie" value={config.police} onChange={e => maj('police', e.target.value as ConfigSpectacle['police'])}>
        <option value="classique">Classique — élégant, idéal pour le théâtre</option>
        <option value="moderne">Moderne — contemporain, polyvalent</option>
        {config.police === 'manuscrite' && <option value="manuscrite">Manuscrite</option>}
      </select>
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
          {champs.map(([cle, nom]) => champ(cle, nom, cle === 'messageConfirmation' || cle === 'panneauAide' || cle === 'billetsAide' ? 3 : undefined))}
        </div>
      ))}
    </>
  );

  return (
    <>
      <Titre>Coordonnées</Titre>
      {champ('adresse', 'Adresse')}
      {champ('ville', 'Ville')}
      {champ('telephone', 'Téléphone')}
      {champ('email', 'Courriel')}
    </>
  );
}

interface Props {
  vendeurId: string;
  onSauvegarde: (config: any) => Promise<void>;
}

export default function ConfigTemplateSpectacle({ vendeurId, onSauvegarde }: Props) {
  // Représentations, salles et paiement appartiennent à « Billets de spectacle » : on garde ce qui est enregistré
  const sauvegarder = async (cfg: any) => {
    const r = await fetch(`/api/studio/sites/${vendeurId}`, { cache: 'no-store' });
    if (!r.ok && r.status !== 404) throw new Error('lecture');
    const site = r.ok ? await r.json() : null;
    const actuel: any = completerSpectacle(lireConfigSpectacle(site?.config));
    const spectacle = { ...cfg.spectacle };
    CLES_BILLETTERIE.forEach(cle => { spectacle[cle] = actuel[cle]; });
    await onSauvegarde({ ...cfg, spectacle });
  };
  return (
    <CadreEditeurVitrine<ConfigSpectacle>
      vendeurId={vendeurId} cle="spectacle" nom="votre site de spectacle"
      defaut={CONFIG_SPECTACLE_DEFAUT} completer={completerSpectacle} lire={lireConfigSpectacle}
      onSauvegarde={sauvegarder} onglets={ONGLETS} panneau={panneau}
      apercu={c => <TemplateSpectacle config={{ spectacle: c }} vendeurId={vendeurId} />}
    />
  );
}