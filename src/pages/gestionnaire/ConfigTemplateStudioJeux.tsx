// CHEMIN : src/pages/gestionnaire/ConfigTemplateStudioJeux.tsx
// e-Vend Studio — Page config du template « Studio de jeux » (vitrine-studiojeux)
// Le contenu est enregistré dans config.studiojeux du site.

import TemplateStudioJeux, { CONFIG_STUDIOJEUX_DEFAUT, POLICES_STUDIOJEUX, SECTIONS_STUDIOJEUX, STATUTS_JEU, completerStudioJeux } from '../../templates/TemplateStudioJeux';
import type { ConfigStudioJeux, PoliceStudioJeux, StatutJeu } from '../../templates/TemplateStudioJeux';
import { MOTIFS_JEU } from '../../templates/DessinsStudioJeux';
import type { MotifJeu } from '../../templates/DessinsStudioJeux';
import CadreEditeurVitrine, { Champ, ChampPhoto, Liste, Titre, styleBouton, styleChamp } from './CadreEditeurVitrine';
import type { OutilsPhoto } from './CadreEditeurVitrine';

const ONGLETS = [
  { id: 'accueil', nom: '🏙 Accueil' },
  { id: 'effets', nom: '✨ Effets' },
  { id: 'jeux', nom: '🎮 Jeux' },
  { id: 'studio', nom: '👥 Le studio' },
  { id: 'actus', nom: '📰 Actualités et presse' },
  { id: 'carrieres', nom: '💼 Carrières' },
  { id: 'contact', nom: '✉️ Contact' },
  { id: 'infos', nom: '📍 Coordonnées et liens' },
  { id: 'style', nom: '🎨 Style' },
];

const PALETTES = [
  { nom: 'Forge verte', fond: '#020605', surface: '#07130e', texte: '#d3f9a8', neon: '#46f08a', rouge: '#ff3b4a', brume: '#1f9d62' },
  { nom: 'Cyber magenta', fond: '#08040f', surface: '#120a1e', texte: '#f3d6ff', neon: '#ff3df0', rouge: '#ffe14d', brume: '#8a2be2' },
  { nom: 'Ambre rétro-futur', fond: '#0a0603', surface: '#170e07', texte: '#ffe2b3', neon: '#ffa63d', rouge: '#ff4d3d', brume: '#b4561a' },
  { nom: 'Glace bleue', fond: '#030812', surface: '#08121f', texte: '#d6efff', neon: '#4dc8ff', rouge: '#ff4d6a', brume: '#1f6fb4' },
];

const COULEURS: [keyof ConfigStudioJeux, string][] = [
  ['couleurFond', 'Fond de la page'], ['couleurSurface', 'Fond des sections et des cartes'], ['couleurTexte', 'Texte et titres'],
  ['couleurNeon', 'Néon (accents, lueurs, boutons contour)'], ['couleurRouge', 'Voyants clignotants'], ['couleurBrume', 'Brume'],
];

type Maj = <K extends keyof ConfigStudioJeux>(champ: K, valeur: ConfigStudioJeux[K]) => void;

const styleSelect = { ...styleChamp, marginBottom: 12 } as const;

function panneau(onglet: string, config: ConfigStudioJeux, maj: Maj, outils: OutilsPhoto) {
  const champ = (cle: keyof ConfigStudioJeux, label: string, lignes?: number, max?: number) => (
    <Champ label={label} valeur={String(config[cle] ?? '')} onChange={v => maj(cle, v as any)} lignes={lignes} max={max} />
  );
  const sectionActive = (id: string) => {
    const s = SECTIONS_STUDIOJEUX.find(x => x[0] === id);
    if (!s) return null;
    return (
      <label style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 14, fontSize: 14 }}>
        <input type="checkbox" checked={config.sections[s[0]]} onChange={e => maj('sections', { ...config.sections, [s[0]]: e.target.checked })} />Afficher la section « {s[1]} »
      </label>
    );
  };
  const interrupteur = (cle: keyof ConfigStudioJeux, label: string) => (
    <label style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10, fontSize: 14 }}>
      <input type="checkbox" checked={!!config[cle]} onChange={e => maj(cle, e.target.checked as any)} />{label}
    </label>
  );
  const curseur = (cle: keyof ConfigStudioJeux, label: string, mini: number, maxi: number, pas: number, unite: string) => (
    <label style={{ display: 'block', marginBottom: 14, fontSize: 13, fontWeight: 600, color: '#444' }}>
      <span style={{ display: 'flex', justifyContent: 'space-between', gap: 10, marginBottom: 4 }}>
        <span>{label}</span><span style={{ fontVariantNumeric: 'tabular-nums' }}>{String(config[cle])} {unite}</span>
      </span>
      <input type="range" min={mini} max={maxi} step={pas} value={Number(config[cle])} onChange={e => maj(cle, Number(e.target.value) as any)} style={{ width: '100%' }} />
    </label>
  );
  const vitesse = (cle: 'fxBrumeVitesse' | 'fxTitreVitesse', label: string) => (
    <>
      <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#555', marginBottom: 4 }}>{label}</label>
      <select style={styleSelect} value={config[cle]} onChange={e => maj(cle, e.target.value as any)}>
        <option value="lente">Lente</option><option value="normale">Normale</option><option value="rapide">Rapide</option>
      </select>
    </>
  );
  const aide = (t: string) => <p style={{ fontSize: 12, color: '#666', marginTop: 0 }}>{t}</p>;

  switch (onglet) {
    case 'accueil':
      return (
        <>
          <Titre>L’écran d’accueil</Titre>
          {champ('nom', 'Nom du studio (menu et bas de page)', undefined, 50)}
          {champ('surtitre', 'Ligne au-dessus du titre', undefined, 100)}
          {champ('titre', 'Grand titre (il se forge lettre par lettre)', 3, 90)}
          {champ('accroche', 'Phrase en bas à droite', 3, 200)}
          {champ('boutonPrincipal', 'Bouton principal (vide = aucun)', undefined, 40)}
          {champ('boutonSecondaire', 'Bouton secondaire (vide = aucun)', undefined, 40)}
          <ChampPhoto label="Photo de fond (vide = la ville dessinée dans la brume)" valeur={config.photoAccueil} outils={outils} onChange={v => maj('photoAccueil', v)} />
          {aide('Avec votre propre photo, la brume et les lucioles restent par-dessus. Les voyants rouges ont des positions fixes : coupez-les dans l’onglet Effets s’ils tombent mal.')}
        </>
      );
    case 'effets':
      return (
        <>
          <Titre>Réglage général</Titre>
          {aide('Tout est réglable ici. Le visiteur peut aussi tout calmer avec le bouton « Effets », et les effets s’arrêtent seuls pour les personnes qui ont demandé moins d’animations sur leur appareil.')}
          {interrupteur('animations', 'Animations (si décoché : image fixe, sans mouvement)')}
          {interrupteur('fxBoutonCalme', 'Montrer le bouton « Effets » aux visiteurs')}
          {interrupteur('fxCalmeDefaut', 'Démarrer en mode calme (les visiteurs peuvent réactiver les effets)')}
          {interrupteur('fxApparition', 'Les blocs apparaissent doucement au défilement')}

          <Titre>Brume vivante</Titre>
          {interrupteur('fxBrume', 'Activer la brume qui dérive sur l’accueil')}
          {curseur('fxBrumeForce', 'Épaisseur de la brume', 0, 100, 5, '%')}
          {vitesse('fxBrumeVitesse', 'Vitesse de la brume')}

          <Titre>Lucioles et voyants</Titre>
          {interrupteur('fxParticules', 'Activer les lucioles (petites lumières qui flottent)')}
          {curseur('fxParticulesNombre', 'Nombre de lucioles (réduit de moitié sur téléphone)', 0, 60, 2, '')}
          {interrupteur('fxVoyants', 'Activer les voyants rouges qui clignotent')}
          {curseur('fxVoyantsNombre', 'Nombre de voyants', 0, 6, 1, '')}

          <Titre>Titre forgé</Titre>
          {interrupteur('fxTitre', 'Le titre se forge lettre par lettre à l’arrivée')}
          {vitesse('fxTitreVitesse', 'Vitesse de la forge')}
          {interrupteur('fxTitreEtincelles', 'Étincelles pendant la forge')}
          {interrupteur('fxLueur', 'Lueur néon autour des titres')}
          {curseur('fxLueurForce', 'Force de la lueur', 0, 100, 5, '%')}

          <Titre>Cartes de jeux holographiques</Titre>
          {interrupteur('fxCartes', 'Activer les reflets holographiques sur les cartes')}
          {interrupteur('fxCartesInclinaison', 'Les cartes s’inclinent en 3D sous la souris (ordinateur seulement)')}
          {curseur('fxCartesIrise', 'Force des reflets irisés', 0, 100, 5, '%')}
          {aide('Sur téléphone, les cartes ne s’inclinent pas : on les touche pour les retourner. Elles se retournent toujours, même si les effets sont coupés.')}
        </>
      );
    case 'jeux':
      return (
        <>
          {sectionActive('jeux')}
          {champ('titreJeux', 'Titre', undefined, 60)}
          {champ('texteJeux', 'Texte d’introduction', 2, 220)}
          <Titre>Vos jeux (une carte chacun)</Titre>
          {aide('Les 4 jeux fournis sont des exemples inventés : modifiez-les ou supprimez-les.')}
          <Liste elements={config.jeux} onChange={l => maj('jeux', l)} ajouter="+ Ajouter un jeu" max={12}
            vide={{ titre: '', genre: '', statut: 'bientot' as StatutJeu, plateformes: '', date: '', resume: '', motif: 'foret' as MotifJeu, photo: '', stats: [], lien: '', texteLien: 'En savoir plus' }}
            rendu={(j, m) => (
              <>
                <Champ label="Titre du jeu" valeur={j.titre} onChange={t => m({ titre: t })} max={50} />
                <Champ label="Genre (ex. Aventure et exploration)" valeur={j.genre} onChange={t => m({ genre: t })} max={50} />
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#555', marginBottom: 4 }}>Statut</label>
                <select style={styleSelect} value={j.statut} onChange={ev => m({ statut: ev.target.value as StatutJeu })}>
                  {STATUTS_JEU.map(v => <option key={v[0]} value={v[0]}>{v[1]}</option>)}
                </select>
                <Champ label="Plateformes (ex. PC · Switch)" valeur={j.plateformes} onChange={t => m({ plateformes: t })} max={60} />
                <Champ label="Date de sortie (ex. Hiver 2027)" valeur={j.date} onChange={t => m({ date: t })} max={40} />
                <Champ label="Résumé (au dos de la carte)" valeur={j.resume} onChange={t => m({ resume: t })} lignes={3} max={220} />
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#555', marginBottom: 4 }}>Dessin de couverture</label>
                <select style={styleSelect} value={j.motif} onChange={ev => m({ motif: ev.target.value as MotifJeu })}>
                  {MOTIFS_JEU.map(v => <option key={v[0]} value={v[0]}>{v[1]}</option>)}
                </select>
                <ChampPhoto label="Image de couverture (remplace le dessin)" valeur={j.photo} outils={outils} onChange={v => m({ photo: v })} />
                <Champ label="Lien du bouton (adresse web, ex. https://…)" valeur={j.lien} onChange={t => m({ lien: t })} max={300} />
                <Champ label="Texte du bouton (ex. Jouer maintenant)" valeur={j.texteLien} onChange={t => m({ texteLien: t })} max={30} />
                <Titre>Barres de la fiche (0 à 100)</Titre>
                <Liste elements={j.stats} onChange={l => m({ stats: l })} vide={{ nom: '', valeur: 50 }} ajouter="+ Ajouter une barre" max={5}
                  rendu={(s, ms) => (
                    <>
                      <Champ label="Nom (ex. Exploration)" valeur={s.nom} onChange={t => ms({ nom: t })} max={24} />
                      <label style={{ display: 'block', marginBottom: 10, fontSize: 13, fontWeight: 600, color: '#444' }}>
                        <span style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}><span>Valeur</span><span>{s.valeur}</span></span>
                        <input type="range" min={0} max={100} step={5} value={s.valeur} onChange={ev => ms({ valeur: Number(ev.target.value) })} style={{ width: '100%' }} />
                      </label>
                    </>
                  )} />
              </>
            )} />
        </>
      );
    case 'studio':
      return (
        <>
          {sectionActive('equipe')}
          {champ('titreEquipe', 'Titre', undefined, 60)}
          {champ('texteEquipe', 'Présentation du studio', 5, 500)}
          <Titre>Chiffres clés</Titre>
          <Liste elements={config.chiffres} onChange={l => maj('chiffres', l)} vide={{ valeur: '', nom: '' }} ajouter="+ Ajouter un chiffre" max={4}
            rendu={(x, m) => (
              <>
                <Champ label="Chiffre (ex. 12)" valeur={x.valeur} onChange={t => m({ valeur: t })} max={10} />
                <Champ label="Légende (ex. personnes passionnées)" valeur={x.nom} onChange={t => m({ nom: t })} max={40} />
              </>
            )} />
          <Titre>L’équipe</Titre>
          {aide('Sans photo, un hexagone avec les initiales est affiché.')}
          <Liste elements={config.membres} onChange={l => maj('membres', l)} vide={{ nom: '', role: '', photo: '' }} ajouter="+ Ajouter une personne" max={12}
            rendu={(x, m) => (
              <>
                <Champ label="Nom" valeur={x.nom} onChange={t => m({ nom: t })} max={50} />
                <Champ label="Rôle (ex. Programmation)" valeur={x.role} onChange={t => m({ role: t })} max={50} />
                <ChampPhoto label="Photo" valeur={x.photo} outils={outils} onChange={v => m({ photo: v })} />
              </>
            )} />
        </>
      );
    case 'actus':
      return (
        <>
          {sectionActive('actualites')}
          {champ('titreActus', 'Titre des actualités', undefined, 60)}
          {champ('texteActus', 'Texte d’introduction', 2, 200)}
          <Liste elements={config.actualites} onChange={l => maj('actualites', l)} vide={{ etiquette: '', date: '', titre: '', texte: '', lien: '' }} ajouter="+ Ajouter une nouvelle" max={12}
            rendu={(a, m) => (
              <>
                <Champ label="Étiquette (ex. Annonce, Mise à jour)" valeur={a.etiquette} onChange={t => m({ etiquette: t })} max={24} />
                <Champ label="Date (ex. 12 novembre)" valeur={a.date} onChange={t => m({ date: t })} max={30} />
                <Champ label="Titre" valeur={a.titre} onChange={t => m({ titre: t })} max={80} />
                <Champ label="Texte" valeur={a.texte} onChange={t => m({ texte: t })} lignes={3} max={300} />
                <Champ label="Lien « Lire la suite » (adresse web, vide = aucun)" valeur={a.lien} onChange={t => m({ lien: t })} max={300} />
              </>
            )} />
          <Titre>Presse</Titre>
          {sectionActive('presse')}
          {champ('titrePresse', 'Titre de la presse', undefined, 60)}
          {champ('textePresse', 'Texte d’introduction (les 3 avis fournis sont des exemples inventés)', 2, 200)}
          <Liste elements={config.presse} onChange={l => maj('presse', l)} vide={{ media: '', date: '', citation: '', lien: '' }} ajouter="+ Ajouter un article" max={9}
            rendu={(p, m) => (
              <>
                <Champ label="Média (ex. Le Pixel Quotidien)" valeur={p.media} onChange={t => m({ media: t })} max={50} />
                <Champ label="Date (ex. Novembre)" valeur={p.date} onChange={t => m({ date: t })} max={30} />
                <Champ label="Citation" valeur={p.citation} onChange={t => m({ citation: t })} lignes={3} max={260} />
                <Champ label="Lien vers l’article (adresse web, vide = aucun)" valeur={p.lien} onChange={t => m({ lien: t })} max={300} />
              </>
            )} />
          <Titre>Kit de presse</Titre>
          {champ('texteKit', 'Texte du bouton du kit (ex. Télécharger le kit de presse)', undefined, 40)}
          {champ('lienKit', 'Adresse du kit de presse (vide = pas de bouton)', undefined, 300)}
          {champ('courrielPresse', 'Courriel pour la presse (vide = aucun)', undefined, 120)}
        </>
      );
    case 'carrieres':
      return (
        <>
          {sectionActive('carrieres')}
          {champ('titreCarrieres', 'Titre', undefined, 60)}
          {champ('texteCarrieres', 'Texte d’introduction', 3, 260)}
          {champ('texteSpontanee', 'Phrase sous la liste (candidature spontanée, vide = aucune)', 2, 200)}
          <Titre>Postes ouverts</Titre>
          {aide('Sans lien, le bouton « Postuler » amène au formulaire de contact. Avec un lien, il ouvre cette adresse.')}
          <Liste elements={config.postes} onChange={l => maj('postes', l)} vide={{ titre: '', lieu: '', type: '', texte: '', lien: '' }} ajouter="+ Ajouter un poste" max={12}
            rendu={(p, m) => (
              <>
                <Champ label="Titre du poste" valeur={p.titre} onChange={t => m({ titre: t })} max={80} />
                <Champ label="Type (ex. Temps plein, Stage)" valeur={p.type} onChange={t => m({ type: t })} max={30} />
                <Champ label="Lieu (ex. Télétravail)" valeur={p.lieu} onChange={t => m({ lieu: t })} max={50} />
                <Champ label="Description" valeur={p.texte} onChange={t => m({ texte: t })} lignes={3} max={260} />
                <Champ label="Lien pour postuler (adresse web, vide = formulaire de contact)" valeur={p.lien} onChange={t => m({ lien: t })} max={300} />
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
          <Titre>Coordonnées (bas de page)</Titre>
          {champ('adresse', 'Adresse', 2, 140)}
          {champ('telephone', 'Téléphone', undefined, 30)}
          {champ('courriel', 'Courriel affiché', undefined, 120)}
          {champ('piedDePage', 'Texte du bas de page', undefined, 120)}
          <Titre>Liens « Nous suivre » (Instagram, Discord, Steam, YouTube…)</Titre>
          {aide('Collez l’adresse complète (https://…). Un lien sans adresse valide n’est pas affiché.')}
          <Liste elements={config.liens} onChange={l => maj('liens', l)} vide={{ nom: '', url: '' }} ajouter="+ Ajouter un lien" max={8}
            rendu={(x, m) => (
              <>
                <Champ label="Nom (ex. Discord)" valeur={x.nom} onChange={t => m({ nom: t })} max={30} />
                <Champ label="Adresse web" valeur={x.url} onChange={t => m({ url: t })} max={300} />
              </>
            )} />
        </>
      );
    case 'style':
    default:
      return (
        <>
          <Titre>Police des titres</Titre>
          {(Object.keys(POLICES_STUDIOJEUX) as PoliceStudioJeux[]).map(k => (
            <label key={k} style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10, fontSize: 14 }}>
              <input type="radio" name="police-studiojeux" checked={config.police === k} onChange={() => maj('police', k)} />
              <span style={{ fontFamily: POLICES_STUDIOJEUX[k].famille, fontSize: 20 }}>{POLICES_STUDIOJEUX[k].nom}</span>
            </label>
          ))}
          <Titre>Palettes</Titre>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {PALETTES.map(p => (
              <button key={p.nom} type="button" style={{ ...styleBouton, display: 'flex', alignItems: 'center', gap: 8 }}
                onClick={() => {
                  maj('couleurFond', p.fond); maj('couleurSurface', p.surface); maj('couleurTexte', p.texte);
                  maj('couleurNeon', p.neon); maj('couleurRouge', p.rouge); maj('couleurBrume', p.brume);
                }}>
                <span style={{ width: 14, height: 14, borderRadius: '50%', background: p.fond, border: `3px solid ${p.neon}` }} />{p.nom}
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

export default function ConfigTemplateStudioJeux({ vendeurId, onSauvegarde }: Props) {
  return (
    <CadreEditeurVitrine<ConfigStudioJeux>
      vendeurId={vendeurId}
      cle="studiojeux"
      nom="votre site de studio de jeux"
      defaut={CONFIG_STUDIOJEUX_DEFAUT}
      completer={completerStudioJeux}
      onSauvegarde={onSauvegarde}
      onglets={ONGLETS}
      apercu={config => <TemplateStudioJeux config={config} vendeurId={Number(vendeurId)} isPreview />}
      panneau={panneau}
    />
  );
}