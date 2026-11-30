// src/pages/gestionnaire/ConfigTemplateVitrineProBeaute.tsx
// e-Vend Studio — Page config du template « Pro Beauté » (vitrine-pro-beaute)
// Le contenu est enregistré dans config.proBeaute du site (les anciens réglages « à plat » sont repris au chargement).

import TemplateVitrineProBeaute, { CONFIG_VITRINE_PRO_BEAUTE_DEFAUT, completerProBeaute, lireConfigProBeaute } from '../../templates/TemplateVitrineProBeaute';
import type { ConfigVitrineProBeaute } from '../../templates/TemplateVitrineProBeaute';
import CadreEditeurVitrine, { Champ, ChampPhoto, Liste, Titre, styleBouton, styleChamp } from './CadreEditeurVitrine';

const ONGLETS = [
  { id: 'accueil', nom: '🌸 Accueil' },
  { id: 'animations', nom: '🦋 Animations' },
  { id: 'presentation', nom: '🌿 Présentation' },
  { id: 'badges', nom: '🏷️ Badges' },
  { id: 'collection', nom: '🛍️ Collection' },
  { id: 'avis', nom: '⭐ Avis' },
  { id: 'fleur', nom: '🌹 Fleur' },
  { id: 'contact', nom: '✉️ Contact' },
  { id: 'style', nom: '🎨 Style' },
];

const PALETTES = [
  { nom: 'Pêche', cp: '#f4a5a0', cs: '#d8b4fe', fond: '#fff8f8', texte: '#3d1a4a', hero: ['#fce4dc', '#f9d5e5', '#fde8c8'], badges: ['#fce4dc', '#e8d5c4', '#d4c5e2', '#c9d5f0'], collection: '#c4b5fd' },
  { nom: 'Sauge', cp: '#9dbfa4', cs: '#d9c9a3', fond: '#fafaf5', texte: '#22382b', hero: ['#e4efe3', '#f2ecdc', '#dfeae2'], badges: ['#e4efe3', '#f2ecdc', '#d5e3d6', '#cfe0dc'], collection: '#b9d3bd' },
  { nom: 'Doré', cp: '#d4a857', cs: '#e8cfc4', fond: '#fffaf3', texte: '#3a2a18', hero: ['#f8ead2', '#f6ddd2', '#fbf0dc'], badges: ['#f8ead2', '#ecd9c2', '#e8cfc4', '#f3e4cd'], collection: '#e6c88f' },
];

const HEX = /#[0-9a-fA-F]{6}/g;
const degrade = (angle: number, couleurs: string[]) => `linear-gradient(${angle}deg, ${couleurs.map((c, i) => `${c} ${Math.round(i * 100 / (couleurs.length - 1))}%`).join(', ')})`;

// Chaque couleur du dégradé enregistré se change avec un sélecteur : rien à taper
function ChampDegrade({ label, valeur, defaut, onChange }: { label: string; valeur: string; defaut: string; onChange: (v: string) => void }) {
  const couleurs = valeur.match(HEX) || [];
  return (
    <div style={{ marginBottom: 16 }}>
      <span style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#333', marginBottom: 6 }}>{label}</span>
      <div style={{ height: 36, borderRadius: 8, border: '1px solid #e5e7eb', background: valeur, marginBottom: 8 }} />
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {couleurs.map((c, n) => (
          <input key={n} type="color" value={c} aria-label={`${label}, couleur ${n + 1}`} style={{ width: 46, height: 36, border: '1.5px solid #e5e7eb', borderRadius: 8, padding: 2, cursor: 'pointer' }}
            onChange={e => { let i = 0; onChange(valeur.replace(HEX, m => (i++ === n ? e.target.value : m))); }} />
        ))}
        <button type="button" style={styleBouton} onClick={() => onChange(defaut)}>Remettre l’original</button>
      </div>
    </div>
  );
}

const case_ = { display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10, fontSize: 14 } as const;
const etiquette = { display: 'block', fontSize: 12, fontWeight: 700, color: '#333', marginBottom: 5 } as const;

interface Props {
  vendeurId: string;
  onSauvegarde: (config: any) => Promise<void>;
}

export default function ConfigTemplateVitrineProBeaute({ vendeurId, onSauvegarde }: Props) {
  return (
    <CadreEditeurVitrine<ConfigVitrineProBeaute>
      vendeurId={vendeurId}
      cle="proBeaute"
      nom="votre site"
      defaut={CONFIG_VITRINE_PRO_BEAUTE_DEFAUT}
      completer={completerProBeaute}
      lire={lireConfigProBeaute}
      onSauvegarde={onSauvegarde}
      onglets={ONGLETS}
      apercu={config => <TemplateVitrineProBeaute config={config} vendeurId={Number(vendeurId)} isPreview />}
      panneau={(onglet, config, maj, outils) => {
        const curseur = (champ: 'petalesVitesse' | 'papillonsNb' | 'papillonsVitesse' | 'fleurVitesse' | 'fleurTaille', libelle: string, min: number, max: number, pas: number) => (
          <div style={{ marginBottom: 14 }}>
            <label style={etiquette}>{libelle}</label>
            <input type="range" min={min} max={max} step={pas} aria-label={libelle} value={config[champ]} onChange={e => maj(champ, Number(e.target.value))} style={{ width: '100%' }} />
          </div>
        );
        const couleur = (champ: 'couleurPrimaire' | 'couleurSecondaire' | 'couleurFond' | 'couleurTexte' | 'petalesCouleur' | 'collectionFond', libelle: string) => (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
            <input type="color" aria-label={libelle} value={config[champ]} onChange={e => maj(champ, e.target.value)} style={{ width: 46, height: 36, border: '1.5px solid #e5e7eb', borderRadius: 8, padding: 2, cursor: 'pointer' }} />
            <span style={{ fontSize: 14 }}>{libelle}</span>
          </div>
        );
        return (
          <>
            {onglet === 'accueil' && (
              <>
                <Titre>Votre entreprise</Titre>
                <Champ label="Nom de la boutique" valeur={config.nomBoutique} onChange={v => maj('nomBoutique', v)} max={40} />
                <ChampPhoto label="Logo (facultatif)" valeur={config.logoUrl} onChange={v => maj('logoUrl', v)} outils={outils} />
                <Titre>Grand titre</Titre>
                <Champ label="Ligne 1" valeur={config.heroTitreLigne1} onChange={v => maj('heroTitreLigne1', v)} max={30} />
                <Champ label="Ligne 2" valeur={config.heroTitreLigne2} onChange={v => maj('heroTitreLigne2', v)} max={30} />
                <Champ label="Bouton" valeur={config.heroBouton} onChange={v => maj('heroBouton', v)} max={30} />
                <ChampPhoto label="Photo du produit" valeur={config.heroProduitPhoto} onChange={v => maj('heroProduitPhoto', v)} outils={outils} />
                <ChampDegrade label="Fond de l’accueil" valeur={config.heroBgGradient} defaut={CONFIG_VITRINE_PRO_BEAUTE_DEFAUT.heroBgGradient} onChange={v => maj('heroBgGradient', v)} />
              </>
            )}

            {onglet === 'animations' && (
              <>
                <Titre>Pétales</Titre>
                <label style={case_}><input type="checkbox" checked={config.petalesActifs} onChange={e => maj('petalesActifs', e.target.checked)} />Afficher les pétales</label>
                {couleur('petalesCouleur', 'Couleur des pétales')}
                {curseur('petalesVitesse', `Chute en ${config.petalesVitesse} secondes`, 3, 15, 0.5)}
                <Titre>Papillons</Titre>
                <label style={case_}><input type="checkbox" checked={config.papillonsActifs} onChange={e => maj('papillonsActifs', e.target.checked)} />Afficher les papillons</label>
                {curseur('papillonsNb', `Nombre : ${config.papillonsNb}`, 1, 6, 1)}
                {curseur('papillonsVitesse', `Battement d’ailes : ${config.papillonsVitesse} s`, 0.5, 5, 0.5)}
                <ChampPhoto label="Votre propre papillon (image à fond transparent)" valeur={config.papillonsPhoto} onChange={v => maj('papillonsPhoto', v)} outils={outils} />
              </>
            )}

            {onglet === 'presentation' && (
              <>
                <Titre>Présentation</Titre>
                <Champ label="Titre" valeur={config.sousTitreSection} onChange={v => maj('sousTitreSection', v)} max={60} />
                <Champ label="Texte" valeur={config.textePresentation} onChange={v => maj('textePresentation', v)} lignes={6} max={600} aide="Le début de ce texte paraît aussi au bas de la page." />
              </>
            )}

            {onglet === 'badges' && (
              <>
                <Titre>Caractéristiques (6 maximum)</Titre>
                <Liste elements={config.caracteristiques} onChange={v => maj('caracteristiques', v)} vide={{ label: '' }} ajouter="+ Ajouter un badge" max={6}
                  rendu={(el, m) => <Champ label="Badge" valeur={el.label} onChange={v => m({ label: v })} max={30} />} />
                <ChampPhoto label="Photo au centre" valeur={config.produitCentrePhoto} onChange={v => maj('produitCentrePhoto', v)} outils={outils} />
                <ChampDegrade label="Fond de la section" valeur={config.fondCaracteristiques} defaut={CONFIG_VITRINE_PRO_BEAUTE_DEFAUT.fondCaracteristiques} onChange={v => maj('fondCaracteristiques', v)} />
              </>
            )}

            {onglet === 'collection' && (
              <>
                <Titre>Collection</Titre>
                <Champ label="Titre" valeur={config.collectionTitre} onChange={v => maj('collectionTitre', v)} max={60} />
                <Champ label="Texte" valeur={config.collectionTexte} onChange={v => maj('collectionTexte', v)} lignes={4} max={300} />
                <Champ label="Bouton (mène au formulaire de contact)" valeur={config.collectionBouton} onChange={v => maj('collectionBouton', v)} max={30} />
                <ChampPhoto label="Photo" valeur={config.collectionPhoto} onChange={v => maj('collectionPhoto', v)} outils={outils} />
                {couleur('collectionFond', 'Couleur du fond')}
              </>
            )}

            {onglet === 'avis' && (
              <>
                <Titre>Témoignages</Titre>
                <p style={{ fontSize: 12, color: '#777', marginTop: 0 }}>Remplacez les exemples par de vrais témoignages, ou retirez-les tous pour masquer la section.</p>
                <Liste elements={config.temoignages} onChange={v => maj('temoignages', v)} vide={{ texte: '', auteur: '' }} ajouter="+ Ajouter un témoignage" max={8}
                  rendu={(el, m) => (
                    <>
                      <Champ label="Témoignage" valeur={el.texte} onChange={v => m({ texte: v })} lignes={4} max={300} />
                      <Champ label="Auteur" valeur={el.auteur} onChange={v => m({ auteur: v })} max={50} />
                    </>
                  )} />
                <ChampPhoto label="Photo de fond de la section" valeur={config.temoignagesFond} onChange={v => maj('temoignagesFond', v)} outils={outils} />
              </>
            )}

            {onglet === 'fleur' && (
              <>
                <Titre>Fleur qui tourne</Titre>
                <label style={case_}><input type="checkbox" checked={config.fleurActif} onChange={e => maj('fleurActif', e.target.checked)} />Afficher la fleur</label>
                {curseur('fleurVitesse', `Un tour en ${config.fleurVitesse} secondes`, 5, 120, 5)}
                {curseur('fleurTaille', `Taille : ${config.fleurTaille} px`, 100, 500, 20)}
                <ChampPhoto label="Photo (découpée en cercle ; sans photo, une fleur dessinée)" valeur={config.fleurPhoto} onChange={v => maj('fleurPhoto', v)} outils={outils} />
              </>
            )}

            {onglet === 'contact' && (
              <>
                <Titre>Formulaire de contact</Titre>
                <Champ label="Titre" valeur={config.contactTitre} onChange={v => maj('contactTitre', v)} max={60} />
                <Champ label="Texte" valeur={config.contactTexte} onChange={v => maj('contactTexte', v)} lignes={2} max={200} />
                <Titre>Coordonnées</Titre>
                <Champ label="Courriel" valeur={config.email} onChange={v => maj('email', v)} max={120} />
                <Champ label="Téléphone" valeur={config.telephone} onChange={v => maj('telephone', v)} max={30} />
                <Champ label="Adresse" valeur={config.adresse} onChange={v => maj('adresse', v)} max={150} />
                <Champ label="Instagram (nom ou adresse)" valeur={config.instagram} onChange={v => maj('instagram', v)} max={200} />
                <Champ label="Facebook (nom ou adresse)" valeur={config.facebook} onChange={v => maj('facebook', v)} max={200} />
                <Champ label="TikTok (nom ou adresse)" valeur={config.tiktok} onChange={v => maj('tiktok', v)} max={200} />
                <Champ label="Mention au bas de la page" valeur={config.copyright} onChange={v => maj('copyright', v)} max={120} />
              </>
            )}

            {onglet === 'style' && (
              <>
                <Titre>Palettes</Titre>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
                  {PALETTES.map(p => (
                    <button key={p.nom} type="button"
                      onClick={() => {
                        maj('couleurPrimaire', p.cp); maj('couleurSecondaire', p.cs); maj('couleurFond', p.fond); maj('couleurTexte', p.texte);
                        maj('petalesCouleur', p.cs); maj('collectionFond', p.collection);
                        maj('heroBgGradient', degrade(135, p.hero)); maj('fondCaracteristiques', degrade(160, p.badges));
                      }}
                      style={{ background: p.fond, color: p.texte, border: `2px solid ${p.cp}`, borderRadius: 8, padding: '8px 14px', fontWeight: 700, fontSize: 12, cursor: 'pointer' }}>
                      {p.nom}
                    </button>
                  ))}
                </div>
                {couleur('couleurPrimaire', 'Couleur principale')}
                {couleur('couleurSecondaire', 'Couleur secondaire (menu, papillons)')}
                {couleur('couleurFond', 'Couleur du fond')}
                {couleur('couleurTexte', 'Couleur du texte')}
                <Titre>Police des titres</Titre>
                <select aria-label="Police des titres" value={config.police} onChange={e => maj('police', e.target.value as ConfigVitrineProBeaute['police'])} style={styleChamp}>
                  <option value="manuscrite">Manuscrite (Dancing Script)</option>
                  <option value="elegant">Élégante (Cormorant)</option>
                  <option value="moderne">Moderne (Inter)</option>
                </select>
              </>
            )}
          </>
        );
      }}
    />
  );
}