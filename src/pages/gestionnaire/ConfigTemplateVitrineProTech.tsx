// src/pages/gestionnaire/ConfigTemplateVitrineProTech.tsx
// e-Vend Studio — Page config du template « Pro Tech / SaaS » (vitrine-pro-tech)
// Le contenu est enregistré dans config.proTech du site (les anciens réglages « à plat » sont repris au chargement).

import TemplateVitrineProTech, { CONFIG_VITRINE_PRO_TECH_DEFAUT, completerProTech, lireConfigProTech } from '../../templates/TemplateVitrineProTech';
import type { ConfigVitrineProTech } from '../../templates/TemplateVitrineProTech';
import CadreEditeurVitrine, { Champ, ChampPhoto, Liste, Titre, styleChamp } from './CadreEditeurVitrine';

const ONGLETS = [
  { id: 'accueil', nom: '🎬 Accueil' },
  { id: 'defilant', nom: '📜 Défilants' },
  { id: 'impact', nom: '💬 Impact' },
  { id: 'vision', nom: '👁 Vision' },
  { id: 'solutions', nom: '⬡ Solutions' },
  { id: 'fonctions', nom: '✅ Fonctions' },
  { id: 'partenaires', nom: '🤝 Partenaires' },
  { id: 'avis', nom: '⭐ Avis' },
  { id: 'tarifs', nom: '💰 Tarifs' },
  { id: 'contact', nom: '✉️ Contact' },
  { id: 'style', nom: '🎨 Style' },
];

const PALETTES = [
  { nom: 'Magenta', principale: '#c026d3', fond: '#0a0a0f', texte: '#ffffff' },
  { nom: 'Océan', principale: '#38bdf8', fond: '#07111f', texte: '#ffffff' },
  { nom: 'Émeraude', principale: '#34d399', fond: '#06140f', texte: '#ffffff' },
  { nom: 'Clair', principale: '#4f46e5', fond: '#ffffff', texte: '#111827' },
];

const case_ = { display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10, fontSize: 14 } as const;
const etiquette = { display: 'block', fontSize: 12, fontWeight: 700, color: '#333', marginBottom: 5 } as const;

interface Props {
  vendeurId: string;
  onSauvegarde: (config: any) => Promise<void>;
}

export default function ConfigTemplateVitrineProTech({ vendeurId, onSauvegarde }: Props) {
  return (
    <CadreEditeurVitrine<ConfigVitrineProTech>
      vendeurId={vendeurId}
      cle="proTech"
      nom="votre site"
      defaut={CONFIG_VITRINE_PRO_TECH_DEFAUT}
      completer={completerProTech}
      lire={lireConfigProTech}
      onSauvegarde={onSauvegarde}
      onglets={ONGLETS}
      apercu={config => <TemplateVitrineProTech config={config} vendeurId={Number(vendeurId)} isPreview />}
      panneau={(onglet, config, maj, outils) => {
        const media = (morceau: Partial<ConfigVitrineProTech['heroMedia']>) => maj('heroMedia', { ...config.heroMedia, ...morceau });
        const curseur = (champ: 'tickerVitesse' | 'tickerTaille', libelle: string, min: number, max: number, pas: number) => (
          <div style={{ marginBottom: 14 }}>
            <label style={etiquette}>{libelle}</label>
            <input type="range" min={min} max={max} step={pas} aria-label={libelle} value={config[champ]} onChange={e => maj(champ, Number(e.target.value))} style={{ width: '100%' }} />
          </div>
        );
        const couleur = (champ: 'couleurPrincipale' | 'couleurSecondaire' | 'couleurTexte', libelle: string) => (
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
                <Champ label="Nom de l’entreprise" valeur={config.nomEntreprise} onChange={v => maj('nomEntreprise', v)} max={50} />
                <ChampPhoto label="Logo (facultatif)" valeur={config.logoUrl} onChange={v => maj('logoUrl', v)} outils={outils} />
                <Titre>Fond de l’accueil</Titre>
                {(['photo', 'video'] as const).map(type => (
                  <label key={type} style={case_}>
                    <input type="radio" name="typeMedia" checked={config.heroMedia.type === type}
                      onChange={() => maj('heroMedia', type === config.heroMedia.type ? config.heroMedia : { type, url: '', poster: config.heroMedia.poster || '' })} />
                    {type === 'photo' ? 'Photo' : 'Vidéo'}
                  </label>
                ))}
                {config.heroMedia.type === 'photo'
                  ? <ChampPhoto label="Photo" valeur={config.heroMedia.url} onChange={v => media({ url: v })} outils={outils} />
                  : (
                    <>
                      <Champ label="Adresse de la vidéo (MP4)" valeur={config.heroMedia.url} onChange={v => media({ url: v })} placeholder="https://…" aide="Vidéo courte, en boucle et sans son." />
                      <ChampPhoto label="Image affichée avant la vidéo" valeur={config.heroMedia.poster || ''} onChange={v => media({ poster: v })} outils={outils} />
                    </>
                  )}
                <ChampPhoto label="Image de secours" valeur={config.heroCouverture} onChange={v => maj('heroCouverture', v)} outils={outils} />
                <Titre>Textes</Titre>
                <Champ label="Grand titre, ligne 1" valeur={config.heroTitre1} onChange={v => maj('heroTitre1', v)} max={30} />
                <Champ label="Grand titre, ligne 2" valeur={config.heroTitre2} onChange={v => maj('heroTitre2', v)} max={30} />
                <Champ label="Texte sous le titre" valeur={config.heroDescription} onChange={v => maj('heroDescription', v)} lignes={3} max={250} />
                <Champ label="Bouton principal" valeur={config.heroBouton1} onChange={v => maj('heroBouton1', v)} max={30} />
                <Champ label="Bouton secondaire" valeur={config.heroBouton2} onChange={v => maj('heroBouton2', v)} max={30} aide="Mène à la réservation si l’add-on est actif, sinon au formulaire de contact." />
              </>
            )}

            {onglet === 'defilant' && (
              <>
                <Titre>Texte défilant principal</Titre>
                <label style={case_}><input type="checkbox" checked={config.tickerActif} onChange={e => maj('tickerActif', e.target.checked)} />Afficher</label>
                <Champ label="Texte" valeur={config.tickerTexte} onChange={v => maj('tickerTexte', v)} max={60} />
                <Champ label="Symbole séparateur" valeur={config.tickerIcone} onChange={v => maj('tickerIcone', v)} max={4} />
                {curseur('tickerTaille', `Taille : ${config.tickerTaille} px`, 32, 120, 4)}
                {curseur('tickerVitesse', `Un tour en ${config.tickerVitesse} secondes`, 10, 80, 5)}
                <Titre>Texte défilant secondaire</Titre>
                <label style={case_}><input type="checkbox" checked={config.ticker2Actif} onChange={e => maj('ticker2Actif', e.target.checked)} />Afficher (sous la section Vision)</label>
                <Champ label="Texte" valeur={config.ticker2Texte} onChange={v => maj('ticker2Texte', v)} max={60} />
              </>
            )}

            {onglet === 'impact' && (
              <>
                <Titre>Grande phrase</Titre>
                <Champ label="Début (couleur principale)" valeur={config.phraseImpact1} onChange={v => maj('phraseImpact1', v)} lignes={2} max={150} />
                <Champ label="Milieu (couleur du texte)" valeur={config.phraseImpact2} onChange={v => maj('phraseImpact2', v)} lignes={2} max={150} />
                <Champ label="Fin (couleur principale)" valeur={config.phraseImpact3} onChange={v => maj('phraseImpact3', v)} lignes={2} max={150} />
                <Titre>Médias qui parlent de vous</Titre>
                <label style={case_}><input type="checkbox" checked={config.presseActif} onChange={e => maj('presseActif', e.target.checked)} />Afficher</label>
                <Champ label="Titre" valeur={config.presseTitre} onChange={v => maj('presseTitre', v)} max={30} />
                <Champ label="Noms des médias (un par ligne)" valeur={config.presseLogos.join('\n')} onChange={v => maj('presseLogos', v.split('\n').slice(0, 8))} lignes={4} />
                <Titre>Chiffres</Titre>
                <Liste elements={config.stats} onChange={v => maj('stats', v)} vide={{ valeur: '', label: '' }} ajouter="+ Ajouter un chiffre" max={6}
                  rendu={(el, m) => (
                    <>
                      <Champ label="Chiffre" valeur={el.valeur} onChange={v => m({ valeur: v })} max={12} />
                      <Champ label="Description" valeur={el.label} onChange={v => m({ label: v })} max={80} />
                    </>
                  )} />
              </>
            )}

            {onglet === 'vision' && (
              <>
                <Titre>Section À propos / Vision</Titre>
                <Champ label="Petite ligne au-dessus" valeur={config.visionTitre1} onChange={v => maj('visionTitre1', v)} max={30} />
                <Champ label="Titre" valeur={config.visionTitre2.replace(/\\n/g, '\n')} onChange={v => maj('visionTitre2', v)} lignes={2} max={80} aide="La touche Entrée change de ligne." />
                <Champ label="Texte" valeur={config.visionTexte} onChange={v => maj('visionTexte', v)} lignes={5} max={600} />
                <ChampPhoto label="Photo" valeur={config.visionPhoto} onChange={v => maj('visionPhoto', v)} outils={outils} />
              </>
            )}

            {onglet === 'solutions' && (
              <>
                <Titre>Section Solutions</Titre>
                <Champ label="Titre" valeur={config.solutionsTitre} onChange={v => maj('solutionsTitre', v)} max={60} />
                <Champ label="Bouton sur chaque carte" valeur={config.solutionsBouton} onChange={v => maj('solutionsBouton', v)} max={30} />
                <Liste elements={config.solutions} onChange={v => maj('solutions', v.map((s, i) => ({ ...s, id: s.id || `s${Date.now()}-${i}` })))} vide={{ id: '', nom: '', description: '', icone: '⬡' }} ajouter="+ Ajouter une solution" max={9}
                  rendu={(el, m) => (
                    <>
                      <Champ label="Nom" valeur={el.nom} onChange={v => m({ nom: v })} max={40} />
                      <Champ label="Symbole ou emoji" valeur={el.icone} onChange={v => m({ icone: v })} max={4} />
                      <Champ label="Description" valeur={el.description} onChange={v => m({ description: v })} lignes={3} max={250} />
                    </>
                  )} />
              </>
            )}

            {onglet === 'fonctions' && (
              <>
                <Titre>Section Fonctionnalités</Titre>
                <Champ label="Petite ligne au-dessus" valeur={config.featuresTitre1} onChange={v => maj('featuresTitre1', v)} max={30} />
                <Champ label="Titre" valeur={config.featuresTitre2.replace(/\\n/g, '\n')} onChange={v => maj('featuresTitre2', v)} lignes={2} max={80} />
                <Champ label="Texte" valeur={config.featuresTexte} onChange={v => maj('featuresTexte', v)} lignes={3} max={300} />
                <ChampPhoto label="Photo" valeur={config.featuresPhoto} onChange={v => maj('featuresPhoto', v)} outils={outils} />
                <Liste elements={config.features} onChange={v => maj('features', v)} vide={{ texte: '' }} ajouter="+ Ajouter un point" max={8}
                  rendu={(el, m) => <Champ label="Point" valeur={el.texte} onChange={v => m({ texte: v })} lignes={2} max={150} />} />
              </>
            )}

            {onglet === 'partenaires' && (
              <>
                <Titre>Section Partenaires</Titre>
                <Champ label="Petite ligne au-dessus" valeur={config.partenairesTitre1} onChange={v => maj('partenairesTitre1', v)} max={30} />
                <Champ label="Titre" valeur={config.partenairesTitre2.replace(/\\n/g, '\n')} onChange={v => maj('partenairesTitre2', v)} lignes={2} max={80} />
                <Champ label="Texte" valeur={config.partenairesTexte} onChange={v => maj('partenairesTexte', v)} lignes={3} max={300} />
                <Champ label="Bouton" valeur={config.partenairesBouton} onChange={v => maj('partenairesBouton', v)} max={30} />
                <Liste elements={config.partenaires} onChange={v => maj('partenaires', v)} vide={{ nom: '', logoUrl: '' }} ajouter="+ Ajouter un partenaire" max={12}
                  rendu={(el, m) => (
                    <>
                      <Champ label="Nom" valeur={el.nom} onChange={v => m({ nom: v })} max={40} />
                      <ChampPhoto label="Logo (sinon le nom est affiché)" valeur={el.logoUrl} onChange={v => m({ logoUrl: v })} outils={outils} />
                    </>
                  )} />
              </>
            )}

            {onglet === 'avis' && (
              <>
                <Titre>Témoignages</Titre>
                <p style={{ fontSize: 12, color: '#777', marginTop: 0 }}>Remplacez les exemples par de vrais témoignages, ou retirez-les tous pour masquer la section.</p>
                <Liste elements={config.temoignages} onChange={v => maj('temoignages', v)} vide={{ citation: '', nom: '', role: '', photo: '' }} ajouter="+ Ajouter un témoignage" max={8}
                  rendu={(el, m) => (
                    <>
                      <Champ label="Citation" valeur={el.citation} onChange={v => m({ citation: v })} lignes={4} max={300} />
                      <Champ label="Nom" valeur={el.nom} onChange={v => m({ nom: v })} max={50} />
                      <Champ label="Poste, entreprise" valeur={el.role} onChange={v => m({ role: v })} max={60} />
                      <ChampPhoto label="Photo" valeur={el.photo} onChange={v => m({ photo: v })} outils={outils} />
                    </>
                  )} />
              </>
            )}

            {onglet === 'tarifs' && (
              <>
                <Titre>Section Plans</Titre>
                <Champ label="Titre, ligne 1" valeur={config.tarifsTitre1} onChange={v => maj('tarifsTitre1', v)} max={50} />
                <Champ label="Titre, ligne 2" valeur={config.tarifsTitre2} onChange={v => maj('tarifsTitre2', v)} max={50} />
                <Liste elements={config.plans} onChange={v => maj('plans', v)} vide={{ prix: '', nom: '', fonctionnalites: [] as string[], cta: 'Commencer', vedette: false }} ajouter="+ Ajouter un plan" max={6}
                  rendu={(el, m) => (
                    <>
                      <Champ label="Nom du plan" valeur={el.nom} onChange={v => m({ nom: v })} max={40} />
                      <Champ label="Prix affiché" valeur={el.prix} onChange={v => m({ prix: v })} max={30} placeholder="79$/mois" />
                      <Champ label="Ce qui est inclus (une ligne par élément)" valeur={el.fonctionnalites.join('\n')} onChange={v => m({ fonctionnalites: v.split('\n').slice(0, 15) })} lignes={6} />
                      <Champ label="Texte du bouton" valeur={el.cta} onChange={v => m({ cta: v })} max={30} />
                      <label style={case_}><input type="checkbox" checked={el.vedette} onChange={e => m({ vedette: e.target.checked })} />⭐ Plan mis en vedette</label>
                    </>
                  )} />
              </>
            )}

            {onglet === 'contact' && (
              <>
                <Titre>Appel à l’action</Titre>
                <Champ label="Grand titre" valeur={config.ctaFinalTitre} onChange={v => maj('ctaFinalTitre', v)} max={80} />
                <Champ label="Sous-titre" valeur={config.ctaFinalSousTitre} onChange={v => maj('ctaFinalSousTitre', v)} max={80} />
                <Titre>Formulaire de contact</Titre>
                <Champ label="Titre" valeur={config.contactTitre} onChange={v => maj('contactTitre', v)} max={60} />
                <Champ label="Texte" valeur={config.contactTexte} onChange={v => maj('contactTexte', v)} lignes={2} max={200} />
                <Titre>Coordonnées (bas de page)</Titre>
                <Champ label="Courriel" valeur={config.email} onChange={v => maj('email', v)} max={120} />
                <Champ label="Téléphone" valeur={config.telephone} onChange={v => maj('telephone', v)} max={30} />
                <Champ label="Instagram (nom ou adresse)" valeur={config.instagram} onChange={v => maj('instagram', v)} max={200} />
                <Champ label="LinkedIn (nom de la page ou adresse)" valeur={config.linkedin} onChange={v => maj('linkedin', v)} max={200} />
              </>
            )}

            {onglet === 'style' && (
              <>
                <Titre>Palettes</Titre>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
                  {PALETTES.map(p => (
                    <button key={p.nom} type="button" onClick={() => { maj('couleurPrincipale', p.principale); maj('couleurSecondaire', p.fond); maj('couleurTexte', p.texte); }}
                      style={{ background: p.fond, color: p.principale, border: `2px solid ${p.principale}`, borderRadius: 8, padding: '8px 14px', fontWeight: 700, fontSize: 12, cursor: 'pointer' }}>
                      {p.nom}
                    </button>
                  ))}
                </div>
                {couleur('couleurPrincipale', 'Couleur principale')}
                {couleur('couleurSecondaire', 'Couleur du fond')}
                {couleur('couleurTexte', 'Couleur du texte')}
                <Titre>Police</Titre>
                <select aria-label="Police" value={config.police} onChange={e => maj('police', e.target.value as ConfigVitrineProTech['police'])} style={styleChamp}>
                  <option value="moderne">Moderne (Inter)</option>
                  <option value="bold">Impact (Oswald)</option>
                  <option value="elegant">Élégante (Playfair)</option>
                </select>
              </>
            )}
          </>
        );
      }}
    />
  );
}