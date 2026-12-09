// CHEMIN : src/pages/gestionnaire/ConfigTemplateLunetterie.tsx
// e-Vend Studio — Page config du template « Lunetterie » (vitrine-lunetterie)
// Le contenu est enregistré dans config.lunetterie du site.

import TemplateLunetterie, { CONFIG_LUNETTERIE_DEFAUT, FORMES_MONTURE, POLICES_LUNETTERIE, SECTIONS_LUNETTERIE, completerLunetterie } from '../../templates/TemplateLunetterie';
import type { ConfigLunetterie, MontureLq, PoliceLunetterie } from '../../templates/TemplateLunetterie';
import CadreEditeurVitrine, { Champ, ChampPhoto, Liste, Titre, styleBouton, styleChamp } from './CadreEditeurVitrine';
import type { OutilsPhoto } from './CadreEditeurVitrine';

const ONGLETS = [
  { id: 'accueil', nom: '🕶 Accueil et photo' },
  { id: 'effets', nom: '✨ Effets' },
  { id: 'promo', nom: '🏷 Promotion et bandeau' },
  { id: 'montures', nom: '👓 Montures' },
  { id: 'essayage', nom: '🪞 Essayage' },
  { id: 'examen', nom: '👁 Examen de la vue' },
  { id: 'services', nom: '🧰 Services' },
  { id: 'boutique', nom: '📸 Boutique (photos)' },
  { id: 'equipe', nom: '👥 Équipe' },
  { id: 'avis', nom: '⭐ Avis et FAQ' },
  { id: 'contact', nom: '✉️ Contact et horaires' },
  { id: 'infos', nom: '☎️ Coordonnées et liens' },
  { id: 'style', nom: '🎨 Style' },
];

const PALETTES = [
  { nom: 'Optique Pop', fond: '#7b72b8', surface: '#fff6ea', encre: '#241f4a', indigo: '#4f5aa8', peche: '#fdbf7b', bleu: '#7fb0c4', rose: '#ff3d6e' },
  { nom: 'Bonbon', fond: '#ff8fb3', surface: '#fff4f8', encre: '#3a1b3f', indigo: '#8a4fd1', peche: '#ffd7a8', bleu: '#8fd3e8', rose: '#e8267a' },
  { nom: 'Menthe et corail', fond: '#6fc9b5', surface: '#f4fff9', encre: '#12362f', indigo: '#1f8f84', peche: '#ffd09a', bleu: '#9ad7ea', rose: '#ff6b57' },
  { nom: 'Soleil', fond: '#ffc94d', surface: '#fffaf0', encre: '#2b2140', indigo: '#5c4bb8', peche: '#ffe3a8', bleu: '#8cc9e0', rose: '#f0457a' },
  { nom: 'Nuit néon', fond: '#2d2a5a', surface: '#f3f0ff', encre: '#14122e', indigo: '#5b4be0', peche: '#7ae0ff', bleu: '#9a8cff', rose: '#ff3dac' },
];

const COULEURS: [keyof ConfigLunetterie, string][] = [
  ['couleurFond', 'Fond de l’accueil et du contact'], ['couleurSurface', 'Fond clair (cartes, sections claires)'], ['couleurEncre', 'Contours et textes (couleur foncée)'],
  ['couleurIndigo', 'Menu et section Examen'], ['couleurPeche', 'Couleur chaude (étiquettes, essayage)'], ['couleurBleu', 'Couleur fraîche (collection, avis)'], ['couleurRose', 'Couleur d’accent (boutons, boutique)'],
];

type Maj = <K extends keyof ConfigLunetterie>(champ: K, valeur: ConfigLunetterie[K]) => void;
const styleSelect = { ...styleChamp, marginBottom: 12 } as const;

function panneau(onglet: string, config: ConfigLunetterie, maj: Maj, outils: OutilsPhoto) {
  const champ = (cle: keyof ConfigLunetterie, label: string, lignes?: number, max?: number) => (
    <Champ label={label} valeur={String(config[cle] ?? '')} onChange={v => maj(cle, v as any)} lignes={lignes} max={max} />
  );
  const sectionActive = (id: string) => {
    const s = SECTIONS_LUNETTERIE.find(x => x[0] === id);
    if (!s) return null;
    return (
      <label style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 14, fontSize: 14 }}>
        <input type="checkbox" checked={config.sections[s[0]]} onChange={e => maj('sections', { ...config.sections, [s[0]]: e.target.checked })} />Afficher la section « {s[1]} »
      </label>
    );
  };
  const interrupteur = (cle: keyof ConfigLunetterie, label: string) => (
    <label style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10, fontSize: 14 }}>
      <input type="checkbox" checked={!!config[cle]} onChange={e => maj(cle, e.target.checked as any)} />{label}
    </label>
  );
  const curseur = (cle: keyof ConfigLunetterie, label: string, mini: number, maxi: number, pas: number, unite: string) => (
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
          {champ('nom', 'Nom de la boutique (menu et bas de page)', undefined, 50)}
          {champ('surtitre', 'Ligne au-dessus du titre', undefined, 80)}
          {champ('titre', 'Grand titre (ligne 1)', undefined, 60)}
          {champ('titreAccent', 'Grand titre (ligne 2, en couleur)', undefined, 60)}
          {champ('intro', 'Texte d’introduction', 4, 320)}
          {champ('boutonPrincipal', 'Bouton principal (vide = aucun)', undefined, 40)}
          {champ('boutonSecondaire', 'Bouton « rendez-vous » (aussi dans le menu)', undefined, 40)}
          <Titre>Photo d’accueil</Titre>
          {aide('La photo fournie est un exemple libre de droits (Pexels) : remplacez-la par la vôtre. Elle est légèrement floue et une loupe la rend nette sous le curseur (ou le doigt). Sans photo, une paire de lunettes dessinée est affichée. Utilisez seulement des images dont vous avez les droits.')}
          <ChampPhoto label="Photo d’accueil" valeur={config.photoAccueil} outils={outils} onChange={v => maj('photoAccueil', v)} />
          <Titre>Chiffres clés (jusqu’à 4)</Titre>
          {aide('Les chiffres fournis sont des exemples : remplacez-les par vos vrais chiffres ou supprimez-les.')}
          <Liste elements={config.chiffres} onChange={l => maj('chiffres', l)} vide={{ valeur: '', nom: '' }} ajouter="+ Ajouter un chiffre" max={4}
            rendu={(x, m) => (
              <>
                <Champ label="Chiffre (ex. 500+)" valeur={x.valeur} onChange={t => m({ valeur: t })} max={14} />
                <Champ label="Légende" valeur={x.nom} onChange={t => m({ nom: t })} max={40} />
              </>
            )} />
        </>
      );
    case 'effets':
      return (
        <>
          <Titre>Réglage général</Titre>
          {aide('Le visiteur peut tout calmer avec le bouton « Effets », et tout s’arrête seul pour les personnes qui ont demandé moins d’animations sur leur appareil.')}
          {interrupteur('animations', 'Animations (si décoché : tout est fixe)')}
          {interrupteur('fxBoutonCalme', 'Montrer le bouton « Effets » aux visiteurs')}
          {interrupteur('fxCalmeDefaut', 'Démarrer en mode calme')}
          {interrupteur('fxApparition', 'Les blocs apparaissent avec un petit rebond au défilement')}
          {interrupteur('fxBandeau', 'Le bandeau de texte défile')}
          <Titre>Loupe sur la photo d’accueil</Titre>
          {interrupteur('fxLoupe', 'La photo est un peu floue et une loupe la rend nette sous le curseur (se promène seule sans curseur)')}
          {curseur('fxFlou', 'Flou de la photo', 0, 100, 5, '%')}
          {curseur('fxLoupeRayon', 'Taille de la loupe', 50, 150, 5, 'px')}
          <Titre>Formes et regards</Titre>
          {interrupteur('fxFormes', 'Formes colorées (étoiles, cercles, losanges…) qui flottent sur l’accueil')}
          {interrupteur('fxSuivi', 'Les formes suivent la souris et les yeux du visage d’essayage regardent le curseur')}
        </>
      );
    case 'promo':
      return (
        <>
          {interrupteur('promoActive', 'Afficher le bandeau de promotion sous l’accueil')}
          {aide('Les valeurs fournies sont des exemples : mettez votre vraie promotion ou décochez la case.')}
          {champ('promoTitre', 'Titre (ex. Gros solde)', undefined, 40)}
          {champ('promoTexte', 'Texte', 3, 200)}
          {champ('promoValeur', 'Étiquette en étoile (ex. -40 %)', undefined, 14)}
          {champ('promoBouton', 'Texte du bouton (vide = aucun)', undefined, 30)}
          <Champ label="Date de fin (AAAA-MM-JJ, vide = pas de compte à rebours)" valeur={config.promoFin} onChange={v => maj('promoFin', v.replace(/[^0-9-]/g, '').slice(0, 10))} max={10} />
          <Titre>Bandeau de texte qui défile</Titre>
          {champ('bandeau', 'Phrases (une par ligne, 8 maximum, vide = pas de bandeau)', 6, 500)}
        </>
      );
    case 'montures':
      return (
        <>
          {sectionActive('montures')}
          {champ('titreMontures', 'Titre', undefined, 60)}
          {champ('texteMontures', 'Texte d’introduction', 3, 260)}
          {champ('boutonMonture', 'Bouton de chaque monture (vide = aucun)', undefined, 30)}
          {champ('devise', 'Symbole de la devise', undefined, 4)}
          {aide('Les montures fournies sont des exemples avec des prix inventés et des photos libres de droits (Pexels). Remplacez-les. Sans photo, la monture est dessinée dans sa forme et sa couleur. Prix à 0 = aucun prix affiché.')}
          <Liste elements={config.montures} onChange={l => maj('montures', l)}
            vide={{ nom: '', forme: 'ronde', couleur: '#ff3d6e', prix: 0, badge: '', photo: '', description: '' } as MontureLq}
            ajouter="+ Ajouter une monture" max={12}
            rendu={(m, mj) => (
              <>
                <Champ label="Nom de la monture" valeur={m.nom} onChange={t => mj({ nom: t })} max={50} />
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#555', marginBottom: 4 }}>Forme</label>
                <select style={styleSelect} value={m.forme} onChange={e => mj({ forme: e.target.value as any })}>
                  {FORMES_MONTURE.map(([id, nom]) => <option key={id} value={id}>{nom}</option>)}
                </select>
                <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, fontSize: 12, fontWeight: 600, color: '#555' }}>Couleur de la monture
                  <input type="color" value={m.couleur} onChange={e => mj({ couleur: e.target.value })} style={{ width: 46, height: 32, border: '1px solid #ddd', borderRadius: 6, padding: 2, background: '#fff', cursor: 'pointer' }} />
                </label>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#555', marginBottom: 10 }}>Prix
                  <input type="number" min={0} max={99999} step={1} value={m.prix} onChange={e => { const n = Number(e.target.value); mj({ prix: isFinite(n) ? Math.max(0, Math.min(99999, n)) : 0 }); }} style={{ ...styleChamp, marginTop: 4 }} />
                </label>
                <Champ label="Étiquette (ex. Nouveau, Solde — vide = aucune)" valeur={m.badge} onChange={t => mj({ badge: t })} max={20} />
                <Champ label="Description courte" valeur={m.description} onChange={t => mj({ description: t })} lignes={2} max={160} />
                <ChampPhoto label="Photo (vide = monture dessinée)" valeur={m.photo} outils={outils} onChange={v => mj({ photo: v })} />
              </>
            )} />
        </>
      );
    case 'essayage':
      return (
        <>
          {sectionActive('essayage')}
          {aide('Le visiteur choisit une forme, une couleur et des verres sur un visage dessiné, puis envoie sa demande d’essayage dans votre messagerie. Les 6 formes et les teints du visage sont fixes.')}
          {champ('titreEssayage', 'Titre', undefined, 60)}
          {champ('texteEssayage', 'Texte d’introduction', 3, 260)}
          {champ('boutonEssayage', 'Texte du bouton d’envoi', undefined, 40)}
          <Titre>Couleurs de monture proposées (jusqu’à 10)</Titre>
          <Liste elements={config.couleursCadre} onChange={l => maj('couleursCadre', l)} vide={{ nom: '', hex: '#ff3d6e' }} ajouter="+ Ajouter une couleur" max={10}
            rendu={(k, mj) => (
              <>
                <Champ label="Nom de la couleur" valeur={k.nom} onChange={t => mj({ nom: t })} max={30} />
                <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12, fontWeight: 600, color: '#555' }}>Couleur
                  <input type="color" value={k.hex} onChange={e => mj({ hex: e.target.value })} style={{ width: 46, height: 32, border: '1px solid #ddd', borderRadius: 6, padding: 2, background: '#fff', cursor: 'pointer' }} />
                </label>
              </>
            )} />
        </>
      );
    case 'examen':
      return (
        <>
          {sectionActive('examen')}
          {champ('titreExamen', 'Titre', undefined, 60)}
          {champ('texteExamen', 'Texte d’introduction', 3, 260)}
          {champ('pointsExamen', 'Points forts (un par ligne, 6 maximum)', 6, 700)}
          {champ('boutonExamen', 'Texte du bouton (vide = aucun)', undefined, 40)}
          {aide('Le bouton mène à la réservation si l’add-on est actif, sinon au formulaire de contact.')}
          <ChampPhoto label="Photo (exemple libre de droits : remplacez-la)" valeur={config.photoExamen} outils={outils} onChange={v => maj('photoExamen', v)} />
        </>
      );
    case 'services':
      return (
        <>
          {sectionActive('services')}
          {champ('titreServices', 'Titre', undefined, 60)}
          {champ('texteServices', 'Texte d’introduction', 3, 260)}
          {champ('assurances', 'Message sur les assurances (vide = aucun)', 3, 220)}
          <Liste elements={config.services} onChange={l => maj('services', l)} vide={{ emoji: '👁', titre: '', texte: '' }} ajouter="+ Ajouter un service" max={9}
            rendu={(s, mj) => (
              <>
                <Champ label="Emoji" valeur={s.emoji} onChange={t => mj({ emoji: t })} max={4} />
                <Champ label="Titre" valeur={s.titre} onChange={t => mj({ titre: t })} max={50} />
                <Champ label="Texte" valeur={s.texte} onChange={t => mj({ texte: t })} lignes={3} max={200} />
              </>
            )} />
        </>
      );
    case 'boutique':
      return (
        <>
          {sectionActive('boutique')}
          {champ('titreBoutique', 'Titre', undefined, 60)}
          {champ('texteBoutique', 'Texte d’introduction', 3, 260)}
          {aide('Les photos fournies sont des exemples libres de droits (Pexels) : remplacez-les par des photos de votre boutique. Utilisez seulement des images dont vous avez les droits.')}
          <Liste elements={config.galerie} onChange={l => maj('galerie', l)} vide={{ photo: '', legende: '' }} ajouter="+ Ajouter une photo" max={8}
            rendu={(g, mj) => (
              <>
                <ChampPhoto label="Photo" valeur={g.photo} outils={outils} onChange={v => mj({ photo: v })} />
                <Champ label="Légende" valeur={g.legende} onChange={t => mj({ legende: t })} max={50} />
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
          {aide('L’équipe fournie est un exemple (noms et photos libres de droits) : remplacez-la par vos vrais employés avec leur accord.')}
          <Liste elements={config.equipe} onChange={l => maj('equipe', l)} vide={{ nom: '', role: '', texte: '', photo: '' }} ajouter="+ Ajouter une personne" max={6}
            rendu={(p, mj) => (
              <>
                <Champ label="Nom" valeur={p.nom} onChange={t => mj({ nom: t })} max={50} />
                <Champ label="Rôle (ex. Opticienne)" valeur={p.role} onChange={t => mj({ role: t })} max={40} />
                <Champ label="Petit texte" valeur={p.texte} onChange={t => mj({ texte: t })} lignes={2} max={160} />
                <ChampPhoto label="Photo" valeur={p.photo} outils={outils} onChange={v => mj({ photo: v })} />
              </>
            )} />
        </>
      );
    case 'avis':
      return (
        <>
          {sectionActive('avis')}
          {champ('titreAvis', 'Titre des avis', undefined, 60)}
          {champ('texteAvis', 'Texte d’introduction', 2, 200)}
          {aide('Les avis fournis sont des exemples : remplacez-les par ceux de vrais clients (avec leur accord) ou supprimez-les.')}
          <Liste elements={config.avis} onChange={l => maj('avis', l)} vide={{ citation: '', nom: '', detail: '', note: 5 }} ajouter="+ Ajouter un avis" max={9}
            rendu={(a, mj) => (
              <>
                <Champ label="Avis" valeur={a.citation} onChange={t => mj({ citation: t })} lignes={3} max={300} />
                <Champ label="Nom (ex. Marie L.)" valeur={a.nom} onChange={t => mj({ nom: t })} max={40} />
                <Champ label="Service ou précision" valeur={a.detail} onChange={t => mj({ detail: t })} max={50} />
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#555', marginBottom: 4 }}>Note</label>
                <select style={styleSelect} value={a.note} onChange={e => mj({ note: Number(e.target.value) })}>
                  {[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n} étoile{n > 1 ? 's' : ''}</option>)}
                </select>
              </>
            )} />
          <Titre>Questions fréquentes</Titre>
          {sectionActive('faq')}
          {champ('titreFaq', 'Titre', undefined, 60)}
          {champ('texteFaq', 'Texte d’introduction', 2, 200)}
          <Liste elements={config.faq} onChange={l => maj('faq', l)} vide={{ question: '', reponse: '' }} ajouter="+ Ajouter une question" max={12}
            rendu={(f, mj) => (
              <>
                <Champ label="Question" valeur={f.question} onChange={t => mj({ question: t })} max={140} />
                <Champ label="Réponse" valeur={f.reponse} onChange={t => mj({ reponse: t })} lignes={3} max={500} />
              </>
            )} />
        </>
      );
    case 'contact':
      return (
        <>
          {sectionActive('contact')}
          {aide('Les messages et les demandes d’essayage arrivent dans la messagerie de votre tableau de bord.')}
          {champ('titreContact', 'Titre', undefined, 60)}
          {champ('texteContact', 'Texte d’introduction', 3, 260)}
          {champ('boutonContact', 'Texte du bouton', undefined, 30)}
          {champ('succesTitre', 'Titre du message de remerciement', undefined, 50)}
          {champ('succesTexte', 'Texte du message de remerciement', 3, 200)}
          <Titre>Heures d’ouverture</Titre>
          {champ('horaires', 'Une ligne par jour ou groupe de jours (8 maximum, vide = aucune)', 5, 400)}
          <Titre>Sujets proposés (vide = pas de liste)</Titre>
          {[0, 1, 2, 3, 4, 5].map(i => (
            <Champ key={i} label={`Sujet ${i + 1}`} valeur={config.sujets[i] || ''} max={50}
              onChange={v => { const a = [0, 1, 2, 3, 4, 5].map(n => config.sujets[n] || ''); a[i] = v; maj('sujets', a.filter(x => x.trim())); }} />
          ))}
          <Titre>Bouton WhatsApp flottant</Titre>
          {aide('Entrez votre numéro avec l’indicatif (ex. +1 514 555 1234) ou un lien WhatsApp. Vide = aucun bouton.')}
          {champ('whatsapp', 'Numéro ou lien WhatsApp', undefined, 200)}
          {champ('messageWhatsapp', 'Message pré-écrit', 2, 200)}
        </>
      );
    case 'infos':
      return (
        <>
          <Titre>Coordonnées (contact et bas de page)</Titre>
          {champ('adresse', 'Adresse', 2, 140)}
          {champ('telephone', 'Téléphone', undefined, 30)}
          {champ('courriel', 'Courriel affiché', undefined, 120)}
          {champ('piedDePage', 'Texte du bas de page', undefined, 120)}
          <Titre>Liens « Nous suivre »</Titre>
          {aide('Collez l’adresse complète (https://…). Un lien sans adresse valide n’est pas affiché.')}
          <Liste elements={config.liens} onChange={l => maj('liens', l)} vide={{ nom: '', url: '' }} ajouter="+ Ajouter un lien" max={8}
            rendu={(x, mj) => (
              <>
                <Champ label="Nom (ex. Instagram)" valeur={x.nom} onChange={t => mj({ nom: t })} max={30} />
                <Champ label="Adresse web" valeur={x.url} onChange={t => mj({ url: t })} max={300} />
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
                  maj('couleurFond', p.fond); maj('couleurSurface', p.surface); maj('couleurEncre', p.encre); maj('couleurIndigo', p.indigo);
                  maj('couleurPeche', p.peche); maj('couleurBleu', p.bleu); maj('couleurRose', p.rose);
                }}>
                <span style={{ width: 14, height: 14, borderRadius: '50%', background: p.fond, border: `3px solid ${p.rose}` }} />{p.nom}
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
          {(Object.keys(POLICES_LUNETTERIE) as PoliceLunetterie[]).map(k => (
            <label key={k} style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10, fontSize: 14 }}>
              <input type="radio" name="police-lunetterie" checked={config.police === k} onChange={() => maj('police', k)} />
              <span style={{ fontFamily: POLICES_LUNETTERIE[k].famille, fontSize: 18 }}>{POLICES_LUNETTERIE[k].nom}</span>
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

export default function ConfigTemplateLunetterie({ vendeurId, onSauvegarde }: Props) {
  return (
    <CadreEditeurVitrine<ConfigLunetterie>
      vendeurId={vendeurId}
      cle="lunetterie"
      nom="votre site de lunetterie"
      defaut={CONFIG_LUNETTERIE_DEFAUT}
      completer={completerLunetterie}
      onSauvegarde={onSauvegarde}
      onglets={ONGLETS}
      apercu={config => <TemplateLunetterie config={config} vendeurId={Number(vendeurId)} isPreview />}
      panneau={panneau}
    />
  );
}