// CHEMIN : src/pages/gestionnaire/ConfigTemplateEgypte.tsx
// e-Vend Studio — Page config du template « Égypte » (vitrine-egypte)
// Le contenu est enregistré dans config.egypte du site.

import TemplateEgypte, { CONFIG_EGYPTE_DEFAUT, POLICES_EGYPTE, SECTIONS_EGYPTE, STATUTS_EXPO, completerEgypte } from '../../templates/TemplateEgypte';
import type { ConfigEgypte, PoliceEgypte, StatutExpo } from '../../templates/TemplateEgypte';
import CadreEditeurVitrine, { Champ, ChampPhoto, Liste, Titre, styleBouton, styleChamp } from './CadreEditeurVitrine';
import type { OutilsPhoto } from './CadreEditeurVitrine';

const ONGLETS = [
  { id: 'accueil', nom: '🏺 Accueil et photos' },
  { id: 'effets', nom: '✨ Effets' },
  { id: 'histoire', nom: '📜 Histoire' },
  { id: 'collection', nom: '🗿 Collection' },
  { id: 'expos', nom: '🖼 Expositions' },
  { id: 'cartouche', nom: '✍️ Cartouche' },
  { id: 'visite', nom: '🎟 Horaires et billets' },
  { id: 'actus', nom: '📰 Actualités' },
  { id: 'equipe', nom: '👥 Équipe et chiffres' },
  { id: 'contact', nom: '✉️ Contact' },
  { id: 'infos', nom: '📍 Coordonnées et liens' },
  { id: 'style', nom: '🎨 Style' },
];

const PALETTES = [
  { nom: 'Sable et or', fond: '#120c07', surface: '#1d140b', texte: '#f1e4cb', or: '#d9a441', lapis: '#3a86a8' },
  { nom: 'Lapis et or', fond: '#070d18', surface: '#0e1830', texte: '#e8eefc', or: '#e0b250', lapis: '#5aa0e6' },
  { nom: 'Rouge de Thèbes', fond: '#140806', surface: '#241009', texte: '#f6e3d3', or: '#e08a4a', lapis: '#d85a3c' },
  { nom: 'Malachite', fond: '#07120d', surface: '#0e1f17', texte: '#e4f3e8', or: '#cfae5a', lapis: '#3fae86' },
  { nom: 'Basalte et argent', fond: '#0d0d10', surface: '#17171c', texte: '#eceaf0', or: '#c9ccd6', lapis: '#8d9bd6' },
];

const COULEURS: [keyof ConfigEgypte, string][] = [
  ['couleurFond', 'Fond de la page'], ['couleurSurface', 'Fond des sections et des cartes'], ['couleurTexte', 'Texte'],
  ['couleurOr', 'Or (titres gravés, boutons, poussière)'], ['couleurLapis', 'Lapis (petits titres)'],
];

type Maj = <K extends keyof ConfigEgypte>(champ: K, valeur: ConfigEgypte[K]) => void;
const styleSelect = { ...styleChamp, marginBottom: 12 } as const;

function panneau(onglet: string, config: ConfigEgypte, maj: Maj, outils: OutilsPhoto) {
  const champ = (cle: keyof ConfigEgypte, label: string, lignes?: number, max?: number) => (
    <Champ label={label} valeur={String(config[cle] ?? '')} onChange={v => maj(cle, v as any)} lignes={lignes} max={max} />
  );
  const photo = (cle: keyof ConfigEgypte, label: string) => (
    <ChampPhoto label={label} valeur={String(config[cle] ?? '')} outils={outils} onChange={v => maj(cle, v as any)} />
  );
  const sectionActive = (id: string) => {
    const s = SECTIONS_EGYPTE.find(x => x[0] === id);
    if (!s) return null;
    return (
      <label style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 14, fontSize: 14 }}>
        <input type="checkbox" checked={config.sections[s[0]]} onChange={e => maj('sections', { ...config.sections, [s[0]]: e.target.checked })} />Afficher la section « {s[1]} »
      </label>
    );
  };
  const interrupteur = (cle: keyof ConfigEgypte, label: string) => (
    <label style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10, fontSize: 14 }}>
      <input type="checkbox" checked={!!config[cle]} onChange={e => maj(cle, e.target.checked as any)} />{label}
    </label>
  );
  const curseur = (cle: keyof ConfigEgypte, label: string, mini: number, maxi: number, pas: number, unite: string) => (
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
          {champ('nom', 'Nom du musée ou de la collection (menu et bas de page)', undefined, 50)}
          {champ('surtitre', 'Ligne au-dessus du titre', undefined, 80)}
          {champ('titre', 'Grand titre', 3, 100)}
          {champ('intro', 'Texte d’introduction', 4, 320)}
          {champ('boutonPrincipal', 'Bouton principal (vide = aucun)', undefined, 40)}
          {champ('boutonSecondaire', 'Bouton secondaire (vide = aucun)', undefined, 40)}
          <Titre>Les photos du site</Titre>
          {aide('Prenez de grandes photos horizontales (1920 px ou plus), idéalement compressées sous 400 Ko. Sans photo d’accueil, un désert dessiné est affiché. Utilisez seulement des images dont vous avez les droits.')}
          {photo('photoAccueil', 'Photo d’accueil (plein écran)')}
          {curseur('voileAccueil', 'Voile sombre sur la photo d’accueil (pour lire le texte)', 0, 90, 5, '%')}
          {photo('photoTrone', 'Photo de la section Histoire (vide = pas de photo)')}
          {photo('photoSalle', 'Photo de fond de la section Cartouche')}
          {photo('photoNil', 'Photo de fond de la section Horaires et billets')}
          <Titre>Hiéroglyphes décoratifs (au-dessus des titres)</Titre>
          {champ('glyphesBandeau', 'Jusqu’à 9 signes, séparés par des espaces (ex. 𓂀 𓋹 𓆣 𓇳 𓊽, vide = aucun)', undefined, 40)}
        </>
      );
    case 'effets':
      return (
        <>
          <Titre>Réglage général</Titre>
          {aide('Les effets sont discrets pour rester fidèles à vos photos. Le visiteur peut tout calmer avec le bouton « Effets », et tout s’arrête seul pour les personnes qui ont demandé moins d’animations sur leur appareil.')}
          {interrupteur('animations', 'Animations (si décoché : image fixe, sans mouvement)')}
          {interrupteur('fxBoutonCalme', 'Montrer le bouton « Effets » aux visiteurs')}
          {interrupteur('fxCalmeDefaut', 'Démarrer en mode calme (les visiteurs peuvent réactiver les effets)')}
          {interrupteur('fxApparition', 'Les blocs apparaissent doucement au défilement')}
          {interrupteur('fxParallaxe', 'La photo d’accueil défile plus lentement que le texte (profondeur)')}

          <Titre>Lumière du jour</Titre>
          {interrupteur('fxSoleil', 'La lumière change pendant qu’on défile (aube, plein soleil, couchant, crépuscule) et le soleil glisse dans le ciel d’accueil')}
          {curseur('fxSoleilForce', 'Force de la lumière', 0, 100, 5, '%')}

          <Titre>Poussière d’or</Titre>
          {interrupteur('fxPoussiere', 'Fines particules dorées qui flottent dans les rayons, sur l’accueil')}
          {curseur('fxPoussiereForce', 'Visibilité', 0, 100, 5, '%')}
          {curseur('fxPoussiereDensite', 'Quantité', 10, 100, 5, '%')}

          <Titre>Titres gravés</Titre>
          {interrupteur('fxGravure', 'Les titres se gravent dans la pierre, avec des hiéroglyphes qui apparaissent un à un')}
          <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#555', marginBottom: 4 }}>Vitesse de la gravure</label>
          <select style={styleSelect} value={config.fxGravureVitesse} onChange={e => maj('fxGravureVitesse', e.target.value as any)}>
            <option value="lente">Lente</option><option value="normale">Normale</option><option value="rapide">Rapide</option>
          </select>
        </>
      );
    case 'histoire':
      return (
        <>
          {sectionActive('histoire')}
          {champ('titreHistoire', 'Titre', undefined, 60)}
          {champ('texteHistoire', 'Texte d’introduction (les dates fournies sont des exemples à valider)', 3, 260)}
          <Liste elements={config.epoques} onChange={l => maj('epoques', l)} vide={{ periode: '', dates: '', texte: '' }} ajouter="+ Ajouter une époque" max={8}
            rendu={(e, m) => (
              <>
                <Champ label="Époque (ex. Nouvel Empire)" valeur={e.periode} onChange={t => m({ periode: t })} max={50} />
                <Champ label="Dates (ex. 1550 – 1070 av. J.-C.)" valeur={e.dates} onChange={t => m({ dates: t })} max={50} />
                <Champ label="Description" valeur={e.texte} onChange={t => m({ texte: t })} lignes={3} max={260} />
              </>
            )} />
        </>
      );
    case 'collection':
      return (
        <>
          {sectionActive('collection')}
          {champ('titreCollection', 'Titre', undefined, 60)}
          {champ('texteCollection', 'Texte d’introduction (les 6 pièces fournies sont des exemples)', 3, 260)}
          {champ('noteCollection', 'Note sous la collection (vide = aucune)', 2, 200)}
          {aide('Chaque pièce se retourne pour montrer sa fiche d’inventaire. Sans photo, un grand hiéroglyphe sur fond de pierre est affiché.')}
          <Liste elements={config.pieces} onChange={l => maj('pieces', l)} vide={{ nom: '', glyphe: '𓂀', epoque: '', provenance: '', matiere: '', dimensions: '', inventaire: '', texte: '', photo: '' }} ajouter="+ Ajouter une pièce" max={12}
            rendu={(p, m) => (
              <>
                <Champ label="Nom de la pièce" valeur={p.nom} onChange={t => m({ nom: t })} max={60} />
                <ChampPhoto label="Photo de la pièce" valeur={p.photo} outils={outils} onChange={v => m({ photo: v })} />
                <Champ label="Hiéroglyphe affiché sans photo (un seul signe, ex. 𓂀)" valeur={p.glyphe} onChange={t => m({ glyphe: t })} max={4} />
                <Champ label="Époque" valeur={p.epoque} onChange={t => m({ epoque: t })} max={40} />
                <Champ label="Provenance" valeur={p.provenance} onChange={t => m({ provenance: t })} max={40} />
                <Champ label="Matière" valeur={p.matiere} onChange={t => m({ matiere: t })} max={50} />
                <Champ label="Dimensions" valeur={p.dimensions} onChange={t => m({ dimensions: t })} max={40} />
                <Champ label="Numéro d’inventaire" valeur={p.inventaire} onChange={t => m({ inventaire: t })} max={30} />
                <Champ label="Description" valeur={p.texte} onChange={t => m({ texte: t })} lignes={3} max={240} />
              </>
            )} />
        </>
      );
    case 'expos':
      return (
        <>
          {sectionActive('expositions')}
          {champ('titreExpos', 'Titre', undefined, 60)}
          {champ('texteExpos', 'Texte d’introduction (les 3 expositions fournies sont des exemples)', 2, 220)}
          <Liste elements={config.expos} onChange={l => maj('expos', l)} vide={{ titre: '', dates: '', lieu: '', statut: 'en-cours' as StatutExpo, texte: '', photo: '', bouton: '', lien: '' }} ajouter="+ Ajouter une exposition" max={6}
            rendu={(e, m) => (
              <>
                <Champ label="Titre de l’exposition" valeur={e.titre} onChange={t => m({ titre: t })} max={80} />
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#555', marginBottom: 4 }}>Statut</label>
                <select style={styleSelect} value={e.statut} onChange={ev => m({ statut: ev.target.value as StatutExpo })}>
                  {STATUTS_EXPO.map(s => <option key={s[0]} value={s[0]}>{s[1]}</option>)}
                </select>
                <Champ label="Dates (ex. Du 14 septembre au 30 juin)" valeur={e.dates} onChange={t => m({ dates: t })} max={60} />
                <Champ label="Lieu dans le musée" valeur={e.lieu} onChange={t => m({ lieu: t })} max={50} />
                <Champ label="Description" valeur={e.texte} onChange={t => m({ texte: t })} lignes={4} max={300} />
                <ChampPhoto label="Photo" valeur={e.photo} outils={outils} onChange={v => m({ photo: v })} />
                <Champ label="Texte du bouton (vide = aucun)" valeur={e.bouton} onChange={t => m({ bouton: t })} max={40} />
                <Champ label="Lien du bouton (adresse web, vide = réservation ou formulaire)" valeur={e.lien} onChange={t => m({ lien: t })} max={300} />
              </>
            )} />
        </>
      );
    case 'cartouche':
      return (
        <>
          {sectionActive('cartouche')}
          {aide('Le visiteur écrit son prénom et le voit gravé en hiéroglyphes dans un cartouche royal. La transcription est phonétique et simplifiée.')}
          {champ('titreCartouche', 'Titre', undefined, 60)}
          {champ('texteCartouche', 'Texte d’introduction', 2, 220)}
          {champ('nomCartouche', 'Prénom affiché au départ (exemple)', undefined, 14)}
          {champ('boutonCartouche', 'Texte du bouton', undefined, 30)}
          {champ('noteCartouche', 'Petite note sous le formulaire (vide = aucune)', 2, 160)}
        </>
      );
    case 'visite':
      return (
        <>
          {sectionActive('visite')}
          {champ('titreVisite', 'Titre', undefined, 60)}
          {champ('texteVisite', 'Texte d’introduction (horaires et tarifs fournis : exemples)', 2, 220)}
          <Titre>Horaires</Titre>
          <Liste elements={config.horaires} onChange={l => maj('horaires', l)} vide={{ jour: '', heures: '' }} ajouter="+ Ajouter une ligne" max={8}
            rendu={(h, m) => (
              <>
                <Champ label="Jour (ex. Mardi au vendredi)" valeur={h.jour} onChange={t => m({ jour: t })} max={40} />
                <Champ label="Heures (ex. 10 h – 17 h, ou Fermé)" valeur={h.heures} onChange={t => m({ heures: t })} max={40} />
              </>
            )} />
          <Titre>Billets</Titre>
          <Liste elements={config.billets} onChange={l => maj('billets', l)} vide={{ nom: '', prix: '', detail: '' }} ajouter="+ Ajouter un billet" max={8}
            rendu={(b, m) => (
              <>
                <Champ label="Type de billet" valeur={b.nom} onChange={t => m({ nom: t })} max={50} />
                <Champ label="Prix (ex. 18 $ ou Gratuit)" valeur={b.prix} onChange={t => m({ prix: t })} max={20} />
                <Champ label="Précision (vide = aucune)" valeur={b.detail} onChange={t => m({ detail: t })} max={80} />
              </>
            )} />
          <Titre>Bas de la section</Titre>
          {champ('boutonVisite', 'Texte du bouton (vide = aucun)', undefined, 40)}
          {champ('noteVisite', 'Note (vide = aucune)', 2, 200)}
          {aide('Le bouton amène à la réservation si l’add-on Réservation est actif, sinon au formulaire de contact.')}
        </>
      );
    case 'actus':
      return (
        <>
          {sectionActive('actualites')}
          {champ('titreActus', 'Titre', undefined, 60)}
          {champ('texteActus', 'Texte d’introduction', 2, 220)}
          <Liste elements={config.actus} onChange={l => maj('actus', l)} vide={{ date: '', etiquette: '', titre: '', texte: '', lien: '' }} ajouter="+ Ajouter une nouvelle" max={9}
            rendu={(a, m) => (
              <>
                <Champ label="Date (ex. 2 décembre)" valeur={a.date} onChange={t => m({ date: t })} max={30} />
                <Champ label="Étiquette (ex. Exposition)" valeur={a.etiquette} onChange={t => m({ etiquette: t })} max={24} />
                <Champ label="Titre" valeur={a.titre} onChange={t => m({ titre: t })} max={100} />
                <Champ label="Texte" valeur={a.texte} onChange={t => m({ texte: t })} lignes={3} max={260} />
                <Champ label="Lien « Lire la suite » (adresse web, vide = aucun)" valeur={a.lien} onChange={t => m({ lien: t })} max={300} />
              </>
            )} />
        </>
      );
    case 'equipe':
      return (
        <>
          {sectionActive('equipe')}
          {champ('titreEquipe', 'Titre', undefined, 60)}
          {champ('texteEquipe', 'Texte d’introduction', 3, 260)}
          {aide('Sans photo, un cercle avec les initiales est affiché.')}
          <Liste elements={config.membres} onChange={l => maj('membres', l)} vide={{ nom: '', role: '', texte: '', photo: '' }} ajouter="+ Ajouter une personne" max={12}
            rendu={(x, m) => (
              <>
                <Champ label="Nom" valeur={x.nom} onChange={t => m({ nom: t })} max={50} />
                <Champ label="Rôle" valeur={x.role} onChange={t => m({ role: t })} max={50} />
                <Champ label="Courte phrase (vide = aucune)" valeur={x.texte} onChange={t => m({ texte: t })} max={90} />
                <ChampPhoto label="Photo" valeur={x.photo} outils={outils} onChange={v => m({ photo: v })} />
              </>
            )} />
          <Titre>Chiffres clés (sous l’accueil, jusqu’à 4)</Titre>
          <Liste elements={config.chiffres} onChange={l => maj('chiffres', l)} vide={{ valeur: '', nom: '' }} ajouter="+ Ajouter un chiffre" max={4}
            rendu={(x, m) => (
              <>
                <Champ label="Chiffre (ex. 2 400)" valeur={x.valeur} onChange={t => m({ valeur: t })} max={14} />
                <Champ label="Légende (ex. objets exposés)" valeur={x.nom} onChange={t => m({ nom: t })} max={40} />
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
          <Titre>Liens « Nous suivre »</Titre>
          {aide('Collez l’adresse complète (https://…). Un lien sans adresse valide n’est pas affiché.')}
          <Liste elements={config.liens} onChange={l => maj('liens', l)} vide={{ nom: '', url: '' }} ajouter="+ Ajouter un lien" max={8}
            rendu={(x, m) => (
              <>
                <Champ label="Nom (ex. Facebook)" valeur={x.nom} onChange={t => m({ nom: t })} max={30} />
                <Champ label="Adresse web" valeur={x.url} onChange={t => m({ url: t })} max={300} />
              </>
            )} />
        </>
      );
    case 'style':
    default:
      return (
        <>
          <Titre>Palettes</Titre>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {PALETTES.map(p => (
              <button key={p.nom} type="button" style={{ ...styleBouton, display: 'flex', alignItems: 'center', gap: 8 }}
                onClick={() => {
                  maj('couleurFond', p.fond); maj('couleurSurface', p.surface); maj('couleurTexte', p.texte);
                  maj('couleurOr', p.or); maj('couleurLapis', p.lapis);
                }}>
                <span style={{ width: 14, height: 14, borderRadius: '50%', background: p.fond, border: `3px solid ${p.or}` }} />{p.nom}
              </button>
            ))}
          </div>
          <Titre>Couleurs libres</Titre>
          {COULEURS.map(([k, nom]) => (
            <label key={k} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, fontSize: 13, fontWeight: 600 }}>
              {nom}
              <input type="color" value={String(config[k])} onChange={e => maj(k, e.target.value as any)} style={{ width: 46, height: 34, border: '1px solid #ddd', borderRadius: 6, padding: 2, background: '#fff', cursor: 'pointer' }} />
            </label>
          ))}
          <Titre>Police des titres</Titre>
          {(Object.keys(POLICES_EGYPTE) as PoliceEgypte[]).map(k => (
            <label key={k} style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10, fontSize: 14 }}>
              <input type="radio" name="police-egypte" checked={config.police === k} onChange={() => maj('police', k)} />
              <span style={{ fontFamily: POLICES_EGYPTE[k].famille, fontSize: 18 }}>{POLICES_EGYPTE[k].nom}</span>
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

export default function ConfigTemplateEgypte({ vendeurId, onSauvegarde }: Props) {
  return (
    <CadreEditeurVitrine<ConfigEgypte>
      vendeurId={vendeurId}
      cle="egypte"
      nom="votre site égyptien"
      defaut={CONFIG_EGYPTE_DEFAUT}
      completer={completerEgypte}
      onSauvegarde={onSauvegarde}
      onglets={ONGLETS}
      apercu={config => <TemplateEgypte config={config} vendeurId={Number(vendeurId)} isPreview />}
      panneau={panneau}
    />
  );
}