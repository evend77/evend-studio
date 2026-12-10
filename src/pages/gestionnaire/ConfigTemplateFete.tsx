// CHEMIN : src/pages/gestionnaire/ConfigTemplateFete.tsx
// e-Vend Studio — Page config du template « Fêtes d'enfants » (vitrine-fete)
// Le contenu est enregistré dans config.fete du site.

import TemplateFete, { CONFIG_FETE_DEFAUT, POLICES_FETE, SECTIONS_FETE, completerFete } from '../../templates/TemplateFete';
import type { ConfigFete, PoliceFete } from '../../templates/TemplateFete';
import CadreEditeurVitrine, { Champ, ChampPhoto, Liste, Titre, styleBouton, styleChamp } from './CadreEditeurVitrine';
import type { OutilsPhoto } from './CadreEditeurVitrine';

const ONGLETS = [
  { id: 'accueil', nom: '🎉 Accueil et photo' },
  { id: 'effets', nom: '✨ Effets' },
  { id: 'themes', nom: '🦄 Thèmes' },
  { id: 'forfaits', nom: '🎁 Formules' },
  { id: 'fete', nom: '📅 Construis ta fête' },
  { id: 'galerie', nom: '📸 Photos' },
  { id: 'etapes', nom: '🪜 Étapes' },
  { id: 'equipe', nom: '👥 Équipe' },
  { id: 'avis', nom: '⭐ Avis et FAQ' },
  { id: 'contact', nom: '✉️ Contact et horaires' },
  { id: 'infos', nom: '☎️ Coordonnées et liens' },
  { id: 'style', nom: '🎨 Style' },
];

const PALETTES = [
  { nom: 'Confettis', lilas: '#b9a6f2', peche: '#ffc2a1', citron: '#ffe86b', creme: '#fff8ec', encre: '#2e2450' },
  { nom: 'Bonbon', lilas: '#ff9ec4', peche: '#ffd0a8', citron: '#fff08a', creme: '#fff6f2', encre: '#4a1f3d' },
  { nom: 'Océan', lilas: '#8fd3f4', peche: '#ffd6a5', citron: '#fdf29a', creme: '#f4fbff', encre: '#14375a' },
  { nom: 'Menthe', lilas: '#9fe0c8', peche: '#ffcfb0', citron: '#fff2a0', creme: '#f6fff9', encre: '#1d4a3c' },
  { nom: 'Orange vif', lilas: '#ffb066', peche: '#ffd7bd', citron: '#ffee7a', creme: '#fffaf0', encre: '#4a2a12' },
];

const COULEURS: [keyof ConfigFete, string][] = [
  ['couleurLilas', 'Couleur principale (bandeaux, bulle, accents)'], ['couleurPeche', 'Pêche (cartes, barre de menu)'], ['couleurCitron', 'Citron (étiquettes, boutons vedettes)'],
  ['couleurCreme', 'Crème (fond de la page)'], ['couleurEncre', 'Encre (textes, contours, boutons foncés)'],
];

type Maj = <K extends keyof ConfigFete>(champ: K, valeur: ConfigFete[K]) => void;

function panneau(onglet: string, config: ConfigFete, maj: Maj, outils: OutilsPhoto) {
  const champ = (cle: keyof ConfigFete, label: string, lignes?: number, max?: number) => (
    <Champ label={label} valeur={String(config[cle] ?? '')} onChange={v => maj(cle, v as any)} lignes={lignes} max={max} />
  );
  const sectionActive = (id: string) => {
    const s = SECTIONS_FETE.find(x => x[0] === id);
    if (!s) return null;
    return (
      <label style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 14, fontSize: 14 }}>
        <input type="checkbox" checked={config.sections[s[0]]} onChange={e => maj('sections', { ...config.sections, [s[0]]: e.target.checked })} />Afficher la section « {s[1]} »
      </label>
    );
  };
  const interrupteur = (cle: keyof ConfigFete, label: string) => (
    <label style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10, fontSize: 14 }}>
      <input type="checkbox" checked={!!config[cle]} onChange={e => maj(cle, e.target.checked as any)} />{label}
    </label>
  );
  const aide = (t: string) => <p style={{ fontSize: 12, color: '#666', marginTop: 0 }}>{t}</p>;
  const nombre = (label: string, v: number, mini: number, maxi: number, f: (n: number) => void) => (
    <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#555', marginBottom: 10 }}>{label}
      <input type="number" min={mini} max={maxi} step={1} value={v} onChange={e => { const n = Number(e.target.value); f(isFinite(n) ? Math.max(mini, Math.min(maxi, n)) : mini); }} style={{ ...styleChamp, marginTop: 4 }} />
    </label>
  );
  const listeSimple = (cle: 'bulles' | 'options' | 'occasions' | 'lieux', n: number, nom: string, max: number) => (
    <>
      {Array.from({ length: n }).map((_, i) => (
        <Champ key={i} label={`${nom} ${i + 1}`} valeur={config[cle][i] || ''} max={max}
          onChange={v => { const a = Array.from({ length: n }).map((__, k) => config[cle][k] || ''); a[i] = v; maj(cle, a.filter(x => x.trim())); }} />
      ))}
    </>
  );

  switch (onglet) {
    case 'accueil':
      return (
        <>
          <Titre>L’accueil</Titre>
          {champ('nom', 'Nom de l’entreprise (menu et bas de page)', undefined, 50)}
          {champ('surtitre', 'Petite ligne au-dessus du titre', undefined, 60)}
          {champ('titre', 'Titre (dans le bandeau de couleur)', undefined, 50)}
          {champ('sousTitre', 'Titre de la carte pêche (vide = aucun)', undefined, 60)}
          {champ('intro', 'Texte d’introduction', 4, 320)}
          {champ('boutonPrincipal', 'Bouton principal (mène à « Construis ta fête » — vide = aucun)', undefined, 40)}
          {champ('boutonSecondaire', 'Bouton « voir les thèmes » (vide = aucun)', undefined, 40)}
          <Titre>Photo de l’accueil</Titre>
          {aide('La photo fournie est un exemple libre de droits (Pexels) : remplacez-la par la vôtre. Sans photo, un emoji de fête est affiché. Utilisez seulement des images dont vous avez les droits, et pour des enfants, seulement des photos prises avec l’accord des parents.')}
          <ChampPhoto label="Photo de l’accueil (les confettis éclatent quand on la touche)" valeur={config.photoAccueil} outils={outils} onChange={v => maj('photoAccueil', v)} />
          {champ('indiceConfettis', 'Petite étiquette sous la photo (vide = aucune)', undefined, 40)}
          <Titre>Messages de la bulle (jusqu’à 6)</Titre>
          {aide('La bulle change de message toutes les 3 secondes. Un seul message = la bulle reste fixe. Aucun message = pas de bulle.')}
          {listeSimple('bulles', 6, 'Message', 40)}
          <Titre>Chiffres clés (jusqu’à 4)</Titre>
          {aide('Les chiffres fournis sont des exemples : remplacez-les par vos vrais chiffres ou supprimez-les. Un nombre simple (ex. 600 ou 8 ans) monte en comptant.')}
          <Liste elements={config.chiffres} onChange={l => maj('chiffres', l)} vide={{ valeur: '', nom: '' }} ajouter="+ Ajouter un chiffre" max={4}
            rendu={(x, m) => (
              <>
                <Champ label="Chiffre (ex. 8 ans)" valeur={x.valeur} onChange={t => m({ valeur: t })} max={14} />
                <Champ label="Légende" valeur={x.nom} onChange={t => m({ nom: t })} max={40} />
              </>
            )} />
          <Titre>Bandeau qui défile</Titre>
          {champ('bandeau', 'Phrases (une par ligne, 8 maximum, vide = pas de bandeau)', 6, 500)}
        </>
      );
    case 'effets':
      return (
        <>
          <Titre>Réglage général</Titre>
          {aide('Le visiteur peut tout calmer avec l’interrupteur de l’accueil ou le bouton « Effets », et tout s’arrête seul pour les personnes qui ont demandé moins d’animations sur leur appareil.')}
          {interrupteur('animations', 'Animations (si décoché : tout est fixe)')}
          {interrupteur('fxBoutonCalme', 'Montrer l’interrupteur et le bouton « Effets » aux visiteurs')}
          {interrupteur('fxCalmeDefaut', 'Démarrer en mode calme')}
          {interrupteur('fxApparition', 'Les blocs apparaissent doucement au défilement')}
          {interrupteur('fxBandeau', 'Le bandeau défile')}
          <Titre>Fête</Titre>
          {interrupteur('fxPois', 'Des pois confettis flottent sur le fond')}
          {interrupteur('fxConfettis', 'Des confettis éclatent quand on touche la photo, la bulle ou le bouton')}
          {interrupteur('fxBulle', 'La bulle change de message et la flèche se dessine')}
          {interrupteur('fxInclinaison', 'La photo s’incline avec la souris')}
          {interrupteur('fxCompteur', 'Les chiffres clés comptent jusqu’à leur valeur')}
        </>
      );
    case 'themes':
      return (
        <>
          {sectionActive('themes')}
          {champ('titreThemes', 'Titre', undefined, 60)}
          {champ('texteThemes', 'Texte d’introduction', 3, 260)}
          {champ('boutonTheme', 'Texte du bouton de chaque thème', undefined, 30)}
          {aide('Les thèmes fournis sont des exemples génériques : n’utilisez pas de personnages protégés par des droits d’auteur sans autorisation. Si au moins deux catégories sont écrites, des filtres apparaissent. La recherche du menu cherche dans le nom, le texte, la catégorie et les âges. Sans photo, un emoji sur fond de couleur est affiché.')}
          <Liste elements={config.themes} onChange={l => maj('themes', l)} vide={{ emoji: '🎉', nom: '', ages: '', texte: '', categorie: '', photo: '' }} ajouter="+ Ajouter un thème" max={12}
            rendu={(t, mj) => (
              <>
                <Champ label="Emoji" valeur={t.emoji} onChange={v => mj({ emoji: v })} max={4} />
                <Champ label="Nom du thème" valeur={t.nom} onChange={v => mj({ nom: v })} max={60} />
                <Champ label="Âges (ex. 3 à 7 ans — vide = aucun)" valeur={t.ages} onChange={v => mj({ ages: v })} max={30} />
                <Champ label="Texte" valeur={t.texte} onChange={v => mj({ texte: v })} lignes={3} max={200} />
                <Champ label="Catégorie (ex. Aventure — sert aux filtres)" valeur={t.categorie} onChange={v => mj({ categorie: v })} max={24} />
                <ChampPhoto label="Photo (vide = emoji sur fond de couleur)" valeur={t.photo} outils={outils} onChange={v => mj({ photo: v })} />
              </>
            )} />
        </>
      );
    case 'forfaits':
      return (
        <>
          {sectionActive('forfaits')}
          {champ('titreForfaits', 'Titre', undefined, 60)}
          {champ('texteForfaits', 'Texte d’introduction', 3, 260)}
          {champ('boutonForfait', 'Bouton de chaque formule', undefined, 30)}
          {aide('Les formules fournies sont des exemples sans prix : écrivez les vôtres, avec vos prix, comme du texte libre (ex. dès 150 $ ou Sur demande). Une étiquette (ex. La plus choisie) met la formule en vedette. Le bouton mène à « Construis ta fête » avec la formule choisie.')}
          <Liste elements={config.forfaits} onChange={l => maj('forfaits', l)} vide={{ nom: '', pour: '', prix: '', badge: '', inclus: '' }} ajouter="+ Ajouter une formule" max={6}
            rendu={(f, mj) => (
              <>
                <Champ label="Nom de la formule" valeur={f.nom} onChange={t => mj({ nom: t })} max={60} />
                <Champ label="Pour qui" valeur={f.pour} onChange={t => mj({ pour: t })} max={60} />
                <Champ label="Prix (texte libre, vide = aucun)" valeur={f.prix} onChange={t => mj({ prix: t })} max={40} />
                <Champ label="Étiquette (vide = aucune)" valeur={f.badge} onChange={t => mj({ badge: t })} max={24} />
                <Champ label="Ce qui est inclus (une ligne par élément, 8 maximum)" valeur={f.inclus} onChange={t => mj({ inclus: t })} lignes={5} max={600} />
              </>
            )} />
        </>
      );
    case 'fete':
      return (
        <>
          {sectionActive('fete')}
          {aide('Le visiteur choisit un thème, une formule, le nombre d’enfants, des activités et une date. Son choix est envoyé avec sa demande dans la messagerie de votre tableau de bord. Les thèmes et les formules viennent des onglets du même nom.')}
          {champ('titreFete', 'Titre', undefined, 60)}
          {champ('texteFete', 'Texte d’introduction', 3, 260)}
          {champ('boutonFete', 'Bouton du résumé « Ta fête » (vide = aucun)', undefined, 50)}
          {nombre('Nombre maximal d’enfants (5 à 200)', config.enfantsMax, 5, 200, n => maj('enfantsMax', Math.round(n)))}
          <Titre>Activités proposées (vide = pas de liste)</Titre>
          {listeSimple('options', 10, 'Activité', 40)}
          <Titre>Calendrier</Titre>
          {aide('Écrivez une date prise par ligne, sous la forme 2027-03-14 (année-mois-jour). Les dates passées sont déjà grisées. Vide = toutes les dates à venir sont proposées.')}
          {champ('datesPrises', 'Dates déjà prises (une par ligne)', 6, 4000)}
          {champ('noteCalendrier', 'Note sous le calendrier (vide = aucune)', 3, 300)}
        </>
      );
    case 'galerie':
      return (
        <>
          {sectionActive('galerie')}
          {champ('titreGalerie', 'Titre', undefined, 60)}
          {champ('texteGalerie', 'Texte d’introduction', 3, 260)}
          {aide('Les photos fournies sont des exemples libres de droits (Pexels) : remplacez-les par vos propres photos, avec l’accord des familles pour les enfants. Elles s’affichent comme des polaroïds qui se redressent au survol.')}
          <Liste elements={config.galerie} onChange={l => maj('galerie', l)} vide={{ photo: '', legende: '' }} ajouter="+ Ajouter une photo" max={8}
            rendu={(g, mj) => (
              <>
                <ChampPhoto label="Photo" valeur={g.photo} outils={outils} onChange={v => mj({ photo: v })} />
                <Champ label="Légende (vide = aucune)" valeur={g.legende} onChange={t => mj({ legende: t })} max={50} />
              </>
            )} />
        </>
      );
    case 'etapes':
      return (
        <>
          {sectionActive('etapes')}
          {champ('titreEtapes', 'Titre', undefined, 60)}
          {champ('texteEtapes', 'Texte d’introduction', 2, 200)}
          <Liste elements={config.etapes} onChange={l => maj('etapes', l)} vide={{ titre: '', texte: '' }} ajouter="+ Ajouter une étape" max={6}
            rendu={(e, mj) => (
              <>
                <Champ label="Titre" valeur={e.titre} onChange={t => mj({ titre: t })} max={60} />
                <Champ label="Texte" valeur={e.texte} onChange={t => mj({ texte: t })} lignes={3} max={200} />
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
          {aide('L’équipe fournie est un exemple : présentez votre vraie équipe avec leur accord. Sans photo, l’initiale du prénom est affichée.')}
          <Liste elements={config.equipe} onChange={l => maj('equipe', l)} vide={{ nom: '', role: '', texte: '', photo: '' }} ajouter="+ Ajouter une personne" max={8}
            rendu={(g, mj) => (
              <>
                <Champ label="Nom" valeur={g.nom} onChange={t => mj({ nom: t })} max={50} />
                <Champ label="Rôle" valeur={g.role} onChange={t => mj({ role: t })} max={40} />
                <Champ label="Petit texte" valeur={g.texte} onChange={t => mj({ texte: t })} lignes={2} max={160} />
                <ChampPhoto label="Photo" valeur={g.photo} outils={outils} onChange={v => mj({ photo: v })} />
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
          {aide('Les avis fournis sont des exemples : remplacez-les par ceux de vraies familles (avec leur accord) ou supprimez-les.')}
          <Liste elements={config.avis} onChange={l => maj('avis', l)} vide={{ citation: '', nom: '', detail: '', note: 5 }} ajouter="+ Ajouter un avis" max={9}
            rendu={(a, mj) => (
              <>
                <Champ label="Avis" valeur={a.citation} onChange={t => mj({ citation: t })} lignes={3} max={300} />
                <Champ label="Nom (ex. Marc)" valeur={a.nom} onChange={t => mj({ nom: t })} max={40} />
                <Champ label="Précision (ex. Papa de Noah)" valeur={a.detail} onChange={t => mj({ detail: t })} max={50} />
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#555', marginBottom: 4 }}>Note</label>
                <select style={{ ...styleChamp, marginBottom: 12 }} value={a.note} onChange={e => mj({ note: Number(e.target.value) })}>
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
          {aide('Les demandes arrivent dans la messagerie de votre tableau de bord, avec l’occasion, le lieu, l’âge de l’enfant et le choix « Ta fête » du visiteur (thème, formule, nombre d’enfants, activités, date).')}
          {champ('titreContact', 'Titre', undefined, 60)}
          {champ('texteContact', 'Texte d’introduction', 3, 260)}
          {champ('boutonContact', 'Texte du bouton', undefined, 30)}
          {champ('succesTitre', 'Titre du message de remerciement', undefined, 50)}
          {champ('succesTexte', 'Texte du message de remerciement', 3, 200)}
          <Titre>Heures d’ouverture</Titre>
          {champ('horaires', 'Une ligne par information (8 maximum, vide = aucune)', 5, 400)}
          {champ('zone', 'Zone de service (ex. Montréal et la Rive-Sud — vide = aucune)', 2, 200)}
          <Titre>Occasions proposées dans le formulaire (vide = pas de liste)</Titre>
          {listeSimple('occasions', 8, 'Occasion', 50)}
          <Titre>Lieux proposés (vide = pas de liste)</Titre>
          {listeSimple('lieux', 6, 'Lieu', 50)}
          <Titre>Bouton WhatsApp flottant</Titre>
          {aide('Entrez votre numéro avec l’indicatif (ex. +1 514 555 1234) ou un lien WhatsApp. Vide = aucun bouton.')}
          {champ('whatsapp', 'Numéro ou lien WhatsApp', undefined, 200)}
          {champ('messageWhatsapp', 'Message pré-écrit', 2, 200)}
        </>
      );
    case 'infos':
      return (
        <>
          <Titre>Coordonnées (accueil, contact et bas de page)</Titre>
          {aide('Le courriel et les liens apparaissent à droite de l’accueil (sans courriel, le téléphone prend sa place). Chaque lien devient une pastille colorée.')}
          {champ('adresse', 'Adresse', 2, 140)}
          {champ('telephone', 'Téléphone', undefined, 30)}
          {champ('courriel', 'Courriel affiché', undefined, 120)}
          {champ('piedDePage', 'Texte du bas de page', undefined, 120)}
          <Titre>Mention professionnelle (écrite par vous)</Titre>
          {aide('Ex. : vos assurances ou autorisations, telles que vous devez les afficher. Le template n’écrit rien à votre place. Vide = rien d’affiché.')}
          {champ('mention', 'Texte affiché dans le bas de page', 2, 200)}
          <Titre>Liens « Nous suivre »</Titre>
          {aide('Collez l’adresse complète (https://…). Un lien sans adresse valide n’est pas affiché.')}
          <Liste elements={config.liens} onChange={l => maj('liens', l)} vide={{ nom: '', url: '' }} ajouter="+ Ajouter un lien" max={8}
            rendu={(x, mj) => (
              <>
                <Champ label="Nom (ex. Facebook)" valeur={x.nom} onChange={t => mj({ nom: t })} max={30} />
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
                onClick={() => { maj('couleurLilas', p.lilas); maj('couleurPeche', p.peche); maj('couleurCitron', p.citron); maj('couleurCreme', p.creme); maj('couleurEncre', p.encre); }}>
                <span style={{ width: 16, height: 16, borderRadius: '50%', background: p.lilas, border: `3px solid ${p.encre}` }} />{p.nom}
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
          {(Object.keys(POLICES_FETE) as PoliceFete[]).map(k => (
            <label key={k} style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10, fontSize: 14 }}>
              <input type="radio" name="police-fete" checked={config.police === k} onChange={() => maj('police', k)} />
              <span style={{ fontFamily: POLICES_FETE[k].famille, fontSize: 18 }}>{POLICES_FETE[k].nom}</span>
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

export default function ConfigTemplateFete({ vendeurId, onSauvegarde }: Props) {
  return (
    <CadreEditeurVitrine<ConfigFete>
      vendeurId={vendeurId}
      cle="fete"
      nom="votre site de fêtes d’enfants"
      defaut={CONFIG_FETE_DEFAUT}
      completer={completerFete}
      onSauvegarde={onSauvegarde}
      onglets={ONGLETS}
      apercu={config => <TemplateFete config={config} vendeurId={Number(vendeurId)} isPreview />}
      panneau={panneau}
    />
  );
}