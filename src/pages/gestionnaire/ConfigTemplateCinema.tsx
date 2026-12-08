// CHEMIN : src/pages/gestionnaire/ConfigTemplateCinema.tsx
// e-Vend Studio — Page config du template « Cinéma rétro » (vitrine-cinema)
// Le contenu est enregistré dans config.cinema du site.

import TemplateCinema, { CONFIG_CINEMA_DEFAUT, POLICES_CINEMA, SECTIONS_CINEMA, completerCinema } from '../../templates/TemplateCinema';
import type { ConfigCinema, PoliceCinema } from '../../templates/TemplateCinema';
import { MOTIFS } from '../../templates/DessinsCinema';
import type { MotifAffiche } from '../../templates/DessinsCinema';
import CadreEditeurVitrine, { Champ, ChampPhoto, Liste, Titre, styleBouton, styleChamp } from './CadreEditeurVitrine';
import type { OutilsPhoto } from './CadreEditeurVitrine';

const ONGLETS = [
  { id: 'accueil', nom: '📺 Écran' },
  { id: 'effets', nom: '🎛 Effets télé' },
  { id: 'programme', nom: '🎬 À l’affiche' },
  { id: 'salle', nom: '🛋 La salle' },
  { id: 'tarifs', nom: '🎟 Billets' },
  { id: 'contact', nom: '✉️ Guichet' },
  { id: 'infos', nom: '📍 Infos' },
  { id: 'style', nom: '🎨 Style' },
];

const PALETTES = [
  { nom: 'Cinéma classique', fond: '#0b0b10', surface: '#15151e', texte: '#f3ecd9', rouge: '#e63946', jaune: '#ffd23f', cyan: '#35e0ff' },
  { nom: 'Soirée néon', fond: '#0a0414', surface: '#170a2b', texte: '#f6eaff', rouge: '#ff2e93', jaune: '#ffe14d', cyan: '#2ef2ff' },
  { nom: 'Drive-in années 50', fond: '#101820', surface: '#1b2733', texte: '#fdf1d6', rouge: '#ff6b35', jaune: '#ffc43d', cyan: '#7bdff2' },
  { nom: 'Argentique', fond: '#0c0c0c', surface: '#1a1a1a', texte: '#f2f2f2', rouge: '#c8c8c8', jaune: '#ffffff', cyan: '#9a9a9a' },
];

const COULEURS: [keyof ConfigCinema, string][] = [
  ['couleurFond', 'Fond de l’écran'], ['couleurSurface', 'Fond des sections claires-obscures'], ['couleurTexte', 'Texte et papier (crème)'],
  ['couleurRouge', 'Rouge (rideau, boutons, billets)'], ['couleurJaune', 'Jaune (ampoules, titres, séances)'], ['couleurCyan', 'Cyan (infos et compteur)'],
];

type Maj = <K extends keyof ConfigCinema>(champ: K, valeur: ConfigCinema[K]) => void;

const styleSelect = { ...styleChamp, marginBottom: 12 } as const;

function panneau(onglet: string, config: ConfigCinema, maj: Maj, outils: OutilsPhoto) {
  const champ = (cle: keyof ConfigCinema, label: string, lignes?: number, max?: number) => (
    <Champ label={label} valeur={String(config[cle] ?? '')} onChange={v => maj(cle, v as any)} lignes={lignes} max={max} />
  );
  const sectionActive = (id: string) => {
    const s = SECTIONS_CINEMA.find(x => x[0] === id);
    if (!s) return null;
    return (
      <label style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 14, fontSize: 14 }}>
        <input type="checkbox" checked={config.sections[s[0]]} onChange={e => maj('sections', { ...config.sections, [s[0]]: e.target.checked })} />Afficher la section « {s[1]} »
      </label>
    );
  };
  const interrupteur = (cle: keyof ConfigCinema, label: string) => (
    <label style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10, fontSize: 14 }}>
      <input type="checkbox" checked={!!config[cle]} onChange={e => maj(cle, e.target.checked as any)} />{label}
    </label>
  );
  const curseur = (cle: keyof ConfigCinema, label: string, mini: number, maxi: number, pas: number, unite: string) => (
    <label style={{ display: 'block', marginBottom: 14, fontSize: 13, fontWeight: 600, color: '#444' }}>
      <span style={{ display: 'flex', justifyContent: 'space-between', gap: 10, marginBottom: 4 }}>
        <span>{label}</span><span style={{ fontVariantNumeric: 'tabular-nums' }}>{String(config[cle])} {unite}</span>
      </span>
      <input type="range" min={mini} max={maxi} step={pas} value={Number(config[cle])} onChange={e => maj(cle, Number(e.target.value) as any)} style={{ width: '100%' }} />
    </label>
  );
  const aide = (t: string) => <p style={{ fontSize: 12, color: '#666', marginTop: 0 }}>{t}</p>;

  switch (onglet) {
    case 'accueil':
      return (
        <>
          <Titre>L’écran d’accueil</Titre>
          {champ('nom', 'Nom du cinéma (menu et bas de page)', undefined, 60)}
          {champ('surtitre', 'Ligne au-dessus du titre', undefined, 100)}
          {champ('titre', 'Titre dans le chapiteau', 3, 90)}
          {champ('intro', 'Texte d’introduction', 4, 320)}
          {champ('boutonPrincipal', 'Bouton principal (vide = aucun)', undefined, 40)}
          {champ('boutonSecondaire', 'Bouton secondaire (vide = aucun)', undefined, 40)}
          <ChampPhoto label="Photo de fond (vide = la salle dessinée avec son projecteur)" valeur={config.photoAccueil} outils={outils} onChange={v => maj('photoAccueil', v)} />
          <Titre>Affichage à l’écran (comme une télé)</Titre>
          {champ('osdEtat', 'Mot en haut à gauche (ex. LECTURE)', undefined, 14)}
          {champ('canal', 'Numéro de canal en haut à droite (vide = aucun)', undefined, 4)}
          {interrupteur('compteur', 'Afficher le compteur de temps en bas à gauche')}
        </>
      );
    case 'effets':
      return (
        <>
          <Titre>Réglage général</Titre>
          {aide('Tout est réglable ici. Pour un effet discret, baissez les forces. Le visiteur peut toujours choisir « Propre » (aucun effet) avec le bouton Signal.')}
          {interrupteur('animations', 'Animations (si décoché : image fixe, sans mouvement)')}
          {interrupteur('fxAllumage', 'Allumage de la télé à l’arrivée (la ligne qui s’ouvre)')}
          <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#555', marginBottom: 4 }}>Réglage de départ du bouton Signal</label>
          <select style={styleSelect} value={config.fxSignalDefaut} onChange={e => maj('fxSignalDefaut', e.target.value as any)}>
            <option value="normal">Normal</option><option value="fort">Fort (plus de parasites)</option><option value="propre">Propre (aucun effet)</option>
          </select>
          {interrupteur('fxBoutonSignal', 'Montrer le bouton « Signal » aux visiteurs')}

          <Titre>Perte de signal (flash horizontal)</Titre>
          {interrupteur('fxPerte', 'Activer la perte de signal')}
          {curseur('fxPerteIntervalle', 'Un flash toutes les…', 2, 120, 1, 's')}
          {curseur('fxPerteDuree', 'Durée du flash', 100, 2000, 50, 'ms')}
          {curseur('fxPerteForce', 'Force du flash', 0, 100, 5, '%')}
          {interrupteur('fxPerteHasard', 'Intervalle un peu aléatoire (plus naturel)')}
          {interrupteur('fxPerteDecalage', 'Décalage rouge / bleu sur les titres pendant le flash')}
          {interrupteur('fxPerteMire', 'Mire de barres de couleur au début du flash')}
          <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#555', marginBottom: 4 }}>Où se produit le flash</label>
          <select style={styleSelect} value={config.fxPerteZone} onChange={e => maj('fxPerteZone', e.target.value as any)}>
            <option value="page">Sur toute la page</option><option value="accueil">Seulement sur l’écran d’accueil</option>
          </select>

          <Titre>Neige (parasites)</Titre>
          {interrupteur('fxNeige', 'Activer la neige sur les images et les fonds')}
          {curseur('fxNeigeForce', 'Force de la neige', 0, 100, 5, '%')}
          <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#555', marginBottom: 4 }}>Vitesse de la neige</label>
          <select style={styleSelect} value={config.fxNeigeVitesse} onChange={e => maj('fxNeigeVitesse', e.target.value as any)}>
            <option value="lente">Lente</option><option value="normale">Normale</option><option value="rapide">Rapide</option>
          </select>

          <Titre>Écran de télé</Titre>
          {interrupteur('fxLignes', 'Fines lignes horizontales (balayage)')}
          {curseur('fxLignesForce', 'Force des lignes', 0, 100, 5, '%')}
          {interrupteur('fxBarre', 'Barre claire qui descend lentement sur l’écran d’accueil')}
          {curseur('fxBarreDuree', 'Temps pour traverser l’écran', 3, 40, 1, 's')}
          {interrupteur('fxVignette', 'Coins assombris (écran bombé)')}
          {curseur('fxVignetteForce', 'Force des coins sombres', 0, 100, 5, '%')}

          <Titre>Pendant la navigation</Titre>
          {interrupteur('fxFocus', 'Mise au point : chaque section arrive floue, puis nette')}
          {interrupteur('fxCanaux', 'Menu en « canaux » : un bref parasite quand on change de section')}
        </>
      );
    case 'programme':
      return (
        <>
          {sectionActive('programme')}
          {champ('titreProgramme', 'Titre', undefined, 60)}
          {champ('texteProgramme', 'Texte d’introduction', 3, 260)}
          <Titre>Les films (de 1 à 12)</Titre>
          {aide('Chaque film a une affiche dessinée, ou votre photo d’affiche (elle remplace le dessin). Les séances s’écrivent librement.')}
          <Liste elements={config.films} onChange={l => maj('films', l)} vide={{ titre: '', genre: '', duree: '', resume: '', seances: '', etiquette: '', motif: 'soleil' as MotifAffiche, photo: '' }} ajouter="+ Ajouter un film" max={12}
            rendu={(f, m) => (
              <>
                <Champ label="Titre du film" valeur={f.titre} onChange={t => m({ titre: t })} max={70} />
                <Champ label="Genre (ex. Drame · Nostalgie)" valeur={f.genre} onChange={t => m({ genre: t })} max={50} />
                <Champ label="Durée (ex. 1 h 54)" valeur={f.duree} onChange={t => m({ duree: t })} max={14} />
                <Champ label="Résumé" valeur={f.resume} onChange={t => m({ resume: t })} lignes={3} max={220} />
                <Champ label="Séances (ex. Ven 19 h 30 · Sam 14 h)" valeur={f.seances} onChange={t => m({ seances: t })} lignes={2} max={140} />
                <Champ label="Ruban sur l’affiche (ex. Nouveauté, vide = aucun)" valeur={f.etiquette} onChange={t => m({ etiquette: t })} max={22} />
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#555', marginBottom: 4 }}>Dessin de l’affiche</label>
                <select style={styleSelect} value={f.motif} onChange={ev => m({ motif: ev.target.value as MotifAffiche })}>
                  {MOTIFS.map(v => <option key={v[0]} value={v[0]}>{v[1]}</option>)}
                </select>
                <ChampPhoto label="Photo d’affiche (remplace le dessin)" valeur={f.photo} outils={outils} onChange={v => m({ photo: v })} />
              </>
            )} />
          <Titre>Prochainement (bande de pellicule qui défile)</Titre>
          {sectionActive('prochainement')}
          {champ('titreProchainement', 'Titre', undefined, 60)}
          {champ('texteProchainement', 'Texte d’introduction', 2, 200)}
          <Liste elements={config.prochainement} onChange={l => maj('prochainement', l)} vide={{ titre: '', date: '' }} ajouter="+ Ajouter une date" max={12}
            rendu={(p, m) => (
              <>
                <Champ label="Titre" valeur={p.titre} onChange={t => m({ titre: t })} max={70} />
                <Champ label="Date (ex. Dès le 12 janvier)" valeur={p.date} onChange={t => m({ date: t })} max={40} />
              </>
            )} />
        </>
      );
    case 'salle':
      return (
        <>
          {sectionActive('salle')}
          {champ('titreSalle', 'Titre', undefined, 60)}
          {champ('texteSalle', 'Texte', 4, 360)}
          <ChampPhoto label="Photo de la salle (vide = bobine de film qui tourne)" valeur={config.photoSalle} outils={outils} onChange={v => maj('photoSalle', v)} />
          <Titre>Les atouts de la salle</Titre>
          <Liste elements={config.atouts} onChange={l => maj('atouts', l)} vide={{ emoji: '🎬', titre: '', texte: '' }} ajouter="+ Ajouter un atout" max={8}
            rendu={(a, m) => (
              <>
                <Champ label="Emoji" valeur={a.emoji} onChange={t => m({ emoji: t })} max={8} />
                <Champ label="Titre" valeur={a.titre} onChange={t => m({ titre: t })} max={50} />
                <Champ label="Texte" valeur={a.texte} onChange={t => m({ texte: t })} lignes={3} max={200} />
              </>
            )} />
        </>
      );
    case 'tarifs':
      return (
        <>
          {sectionActive('tarifs')}
          {champ('titreTarifs', 'Titre', undefined, 60)}
          {champ('texteTarifs', 'Texte d’introduction', 2, 200)}
          <Titre>Les billets</Titre>
          <Liste elements={config.tarifs} onChange={l => maj('tarifs', l)} vide={{ nom: '', prix: '', detail: '' }} ajouter="+ Ajouter un billet" max={8}
            rendu={(t, m) => (
              <>
                <Champ label="Nom (ex. Adulte)" valeur={t.nom} onChange={v => m({ nom: v })} max={50} />
                <Champ label="Prix affiché (ex. 12 $)" valeur={t.prix} onChange={v => m({ prix: v })} max={14} />
                <Champ label="Précision (ex. Séance régulière)" valeur={t.detail} onChange={v => m({ detail: v })} max={80} />
              </>
            )} />
        </>
      );
    case 'contact':
      return (
        <>
          {sectionActive('contact')}
          {aide('Les messages arrivent dans la messagerie de votre tableau de bord.')}
          {champ('titreContact', 'Titre', undefined, 60)}
          {champ('texteContact', 'Texte d’introduction', 3, 260)}
          {champ('boutonContact', 'Texte du bouton', undefined, 30)}
          {champ('succesTitre', 'Titre du message de remerciement', undefined, 50)}
          {champ('succesTexte', 'Texte du message de remerciement', 3, 200)}
          <Titre>Sujets proposés dans le formulaire (vide = pas de liste)</Titre>
          {[0, 1, 2, 3, 4, 5].map(i => (
            <Champ key={i} label={`Sujet ${i + 1}`} valeur={config.sujets[i] || ''} max={50}
              onChange={v => { const a = [0, 1, 2, 3, 4, 5].map(n => config.sujets[n] || ''); a[i] = v; maj('sujets', a.filter(x => x.trim())); }} />
          ))}
        </>
      );
    case 'infos':
      return (
        <>
          {sectionActive('horaires')}
          {champ('titreHoraires', 'Titre', undefined, 60)}
          <Titre>Heures d’ouverture</Titre>
          <Liste elements={config.horaires} onChange={l => maj('horaires', l)} vide={{ jour: '', heures: '' }} ajouter="+ Ajouter une ligne" max={10}
            rendu={(h, m) => (
              <>
                <Champ label="Jour (ex. Mardi au jeudi)" valeur={h.jour} onChange={t => m({ jour: t })} max={40} />
                <Champ label="Heures (ex. 18 h – 22 h)" valeur={h.heures} onChange={t => m({ heures: t })} max={40} />
              </>
            )} />
          <Titre>Coordonnées</Titre>
          {champ('adresse', 'Adresse', 2, 140)}
          {champ('telephone', 'Téléphone', undefined, 30)}
          {champ('courriel', 'Courriel affiché', undefined, 120)}
          {champ('piedDePage', 'Texte du bas de page', undefined, 120)}
        </>
      );
    case 'style':
    default:
      return (
        <>
          <Titre>Titres des affiches</Titre>
          {(Object.keys(POLICES_CINEMA) as PoliceCinema[]).map(k => (
            <label key={k} style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10, fontSize: 14 }}>
              <input type="radio" name="police-cinema" checked={config.police === k} onChange={() => maj('police', k)} />
              <span style={{ fontFamily: POLICES_CINEMA[k].famille, fontSize: 20 }}>{POLICES_CINEMA[k].nom}</span>
            </label>
          ))}
          <Titre>Palettes</Titre>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {PALETTES.map(p => (
              <button key={p.nom} type="button" style={{ ...styleBouton, display: 'flex', alignItems: 'center', gap: 8 }}
                onClick={() => {
                  maj('couleurFond', p.fond); maj('couleurSurface', p.surface); maj('couleurTexte', p.texte);
                  maj('couleurRouge', p.rouge); maj('couleurJaune', p.jaune); maj('couleurCyan', p.cyan);
                }}>
                <span style={{ width: 14, height: 14, borderRadius: '50%', background: p.fond, border: `3px solid ${p.jaune}` }} />{p.nom}
              </button>
            ))}
          </div>
          <Titre>Couleurs</Titre>
          {COULEURS.map(([k, nom]) => (
            <label key={k} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, fontSize: 13, fontWeight: 600 }}>
              {nom}
              <input type="color" value={String(config[k])} onChange={e => maj(k, e.target.value as any)} style={{ width: 46, height: 34, border: '1px solid #ddd', borderRadius: 6, padding: 2, background: '#fff', cursor: 'pointer' }} />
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

export default function ConfigTemplateCinema({ vendeurId, onSauvegarde }: Props) {
  return (
    <CadreEditeurVitrine<ConfigCinema>
      vendeurId={vendeurId}
      cle="cinema"
      nom="votre site de cinéma"
      defaut={CONFIG_CINEMA_DEFAUT}
      completer={completerCinema}
      onSauvegarde={onSauvegarde}
      onglets={ONGLETS}
      apercu={config => <TemplateCinema config={config} vendeurId={Number(vendeurId)} isPreview />}
      panneau={panneau}
    />
  );
}