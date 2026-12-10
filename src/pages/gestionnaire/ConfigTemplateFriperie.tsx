// CHEMIN : src/pages/gestionnaire/ConfigTemplateFriperie.tsx
// e-Vend Studio — Page config du template « Friperie » (vitrine-friperie)
// Le contenu est enregistré dans config.friperie du site.

import TemplateFriperie, { CONFIG_FRIPERIE_DEFAUT, POLICES_FRIPERIE, SECTIONS_FRIPERIE, completerFriperie } from '../../templates/TemplateFriperie';
import type { ConfigFriperie, PoliceFriperie } from '../../templates/TemplateFriperie';
import CadreEditeurVitrine, { Champ, ChampPhoto, Liste, Titre, styleBouton } from './CadreEditeurVitrine';
import type { OutilsPhoto } from './CadreEditeurVitrine';

const ONGLETS = [
  { id: 'accueil', nom: '🏷 Accueil et photo' },
  { id: 'effets', nom: '✨ Effets' },
  { id: 'arrivages', nom: '👕 Arrivages' },
  { id: 'vente', nom: '🔥 Vente en cours' },
  { id: 'mission', nom: '♥ Impact et mission' },
  { id: 'boucle', nom: '♻ Seconde vie' },
  { id: 'partenaires', nom: '🤝 Partenaires et mots' },
  { id: 'don', nom: '🎁 Donner' },
  { id: 'faq', nom: '❓ Questions fréquentes' },
  { id: 'contact', nom: '✉️ Contact et horaires' },
  { id: 'infos', nom: '☎️ Coordonnées et liens' },
  { id: 'style', nom: '🎨 Style' },
];

const PALETTES = [
  { nom: 'Tomate et denim', tomate: '#e2492f', denim: '#2f5b8a', creme: '#f6ecd9', kraft: '#c9a574', encre: '#231a14' },
  { nom: 'Moutarde et marine', tomate: '#d99a1a', denim: '#1f3f66', creme: '#f8f0dc', kraft: '#c9a574', encre: '#1c1a14' },
  { nom: 'Forêt et rose', tomate: '#d8567e', denim: '#2f6b4f', creme: '#f7efe2', kraft: '#c8b38a', encre: '#1d2a22' },
  { nom: 'Prune et bleu', tomate: '#8a3768', denim: '#2b6f95', creme: '#f6ecdf', kraft: '#c9a57e', encre: '#2a1626' },
  { nom: 'Noir et rouge', tomate: '#c9302c', denim: '#33363b', creme: '#f1ebe0', kraft: '#bfa57a', encre: '#141414' },
];

const COULEURS: [keyof ConfigFriperie, string][] = [
  ['couleurTomate', 'Couleur vive (bannière, boutons, accents)'], ['couleurDenim', 'Couleur secondaire (colonne, impact)'], ['couleurCreme', 'Crème (fond de la page)'],
  ['couleurKraft', 'Kraft (étiquettes, bandeau)'], ['couleurEncre', 'Encre (textes, contours, tringle)'],
];

type Maj = <K extends keyof ConfigFriperie>(champ: K, valeur: ConfigFriperie[K]) => void;

function panneau(onglet: string, config: ConfigFriperie, maj: Maj, outils: OutilsPhoto) {
  const champ = (cle: keyof ConfigFriperie, label: string, lignes?: number, max?: number) => (
    <Champ label={label} valeur={String(config[cle] ?? '')} onChange={v => maj(cle, v as any)} lignes={lignes} max={max} />
  );
  const sectionActive = (id: string) => {
    const s = SECTIONS_FRIPERIE.find(x => x[0] === id);
    if (!s) return null;
    return (
      <label style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 14, fontSize: 14 }}>
        <input type="checkbox" checked={config.sections[s[0]]} onChange={e => maj('sections', { ...config.sections, [s[0]]: e.target.checked })} />Afficher la section « {s[1]} »
      </label>
    );
  };
  const interrupteur = (cle: keyof ConfigFriperie, label: string) => (
    <label style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10, fontSize: 14 }}>
      <input type="checkbox" checked={!!config[cle]} onChange={e => maj(cle, e.target.checked as any)} />{label}
    </label>
  );
  const aide = (t: string) => <p style={{ fontSize: 12, color: '#666', marginTop: 0 }}>{t}</p>;
  const listeSimple = (cle: 'sujets', n: number, nom: string, max: number) => (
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
          {champ('nom', 'Nom de la friperie (menu et bas de page)', undefined, 50)}
          {champ('surtitre', 'Petite phrase écrite à la main', undefined, 60)}
          {champ('titre', 'Titre', 2, 90)}
          {champ('texte', 'Texte d’introduction', 4, 320)}
          {champ('boutonPrincipal', 'Bouton principal (mène aux arrivages — vide = aucun)', undefined, 40)}
          {champ('boutonSecondaire', 'Bouton « nous écrire » (vide = aucun)', undefined, 40)}
          <Titre>Photo et étiquette</Titre>
          {aide('La photo fournie est un exemple libre de droits (Pexels) : remplacez-la par la vôtre. Utilisez seulement des images dont vous avez les droits. Sans photo, une icône de vêtement est affichée.')}
          <ChampPhoto label="Photo de l’accueil" valeur={config.photoAccueil} outils={outils} onChange={v => maj('photoAccueil', v)} />
          {champ('etiquetteMot', 'Mot écrit sur l’étiquette suspendue (vide = pas d’étiquette)', undefined, 16)}
          <Titre>Bannières qui défilent</Titre>
          {champ('banniere', 'Grande bannière (une phrase par ligne, 6 maximum, vide = aucune)', 4, 300)}
          {champ('bandeau', 'Petit bandeau du bas (une phrase par ligne, 8 maximum, vide = aucun)', 4, 400)}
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
          <Titre>Friperie</Titre>
          {interrupteur('fxCintres', 'Les cintres se balancent sur la tringle')}
          {interrupteur('fxBandeau', 'Les bannières défilent')}
          {interrupteur('fxBoucle', 'La boucle de la seconde vie tourne')}
          {interrupteur('fxCompteur', 'Les compteurs d’impact comptent jusqu’à leur valeur')}
          {interrupteur('fxInclinaison', 'La photo de l’accueil s’incline avec la souris')}
        </>
      );
    case 'arrivages':
      return (
        <>
          {sectionActive('arrivages')}
          {champ('titreArrivages', 'Titre', undefined, 60)}
          {champ('texteArrivages', 'Texte d’introduction', 3, 260)}
          {champ('boutonPiece', 'Bouton au dos de chaque pièce', undefined, 30)}
          {champ('indiceRetourner', 'Phrase sous la tringle (vide = aucune)', undefined, 60)}
          {aide('Cette section est une vitrine : il n’y a ni panier ni paiement. Le bouton ouvre le formulaire de contact avec le nom de la pièce, et la demande arrive dans votre messagerie. Les pièces fournies sont des exemples : remplacez-les par les vôtres. Écrivez vous-même le prix, la taille et l’état (rien n’est inventé). Si au moins deux catégories ou deux tailles sont écrites, des filtres apparaissent.')}
          <Liste elements={config.pieces} onChange={l => maj('pieces', l)} vide={{ nom: '', categorie: '', taille: '', etat: '', epoque: '', prix: '', note: '', photo: '' }} ajouter="+ Ajouter une pièce" max={24}
            rendu={(p, mj) => (
              <>
                <Champ label="Nom de la pièce" valeur={p.nom} onChange={v => mj({ nom: v })} max={60} />
                <Champ label="Catégorie (ex. Vestes — sert aux filtres)" valeur={p.categorie} onChange={v => mj({ categorie: v })} max={24} />
                <Champ label="Taille (vide = non affichée)" valeur={p.taille} onChange={v => mj({ taille: v })} max={16} />
                <Champ label="État (vide = non affiché)" valeur={p.etat} onChange={v => mj({ etat: v })} max={40} />
                <Champ label="Époque (vide = non affichée)" valeur={p.epoque} onChange={v => mj({ epoque: v })} max={30} />
                <Champ label="Prix, texte libre (vide = non affiché)" valeur={p.prix} onChange={v => mj({ prix: v })} max={30} />
                <Champ label="Petit mot écrit à la main (vide = aucun)" valeur={p.note} onChange={v => mj({ note: v })} lignes={2} max={140} />
                <ChampPhoto label="Photo" valeur={p.photo} outils={outils} onChange={v => mj({ photo: v })} />
              </>
            )} />
        </>
      );
    case 'vente':
      return (
        <>
          {sectionActive('vente')}
          {champ('titreVente', 'Titre', undefined, 60)}
          {champ('texteVente', 'Texte', 3, 260)}
          {champ('boutonVente', 'Bouton (mène aux arrivages — vide = aucun)', undefined, 40)}
          <Titre>Compte à rebours</Titre>
          {aide('Entrez le dernier jour de la vente sous la forme 2027-01-31 (année-mois-jour). Le compte à rebours se termine à la fin de cette journée. Vide = pas de compte à rebours. Une fois la date passée, le message ci-dessous est affiché.')}
          {champ('venteFin', 'Dernier jour de la vente (AAAA-MM-JJ)', undefined, 10)}
          {champ('venteFinie', 'Message quand la vente est terminée', 2, 160)}
          <Titre>Pastilles (jusqu’à 4)</Titre>
          {aide('Les pastilles fournies ne contiennent aucun pourcentage. Écrivez vos vraies offres, par exemple votre rabais, ou supprimez-les.')}
          <Liste elements={config.pastilles} onChange={l => maj('pastilles', l)} vide={{ valeur: '', nom: '' }} ajouter="+ Ajouter une pastille" max={4}
            rendu={(x, m) => (
              <>
                <Champ label="Texte principal (court)" valeur={x.valeur} onChange={t => m({ valeur: t })} max={14} />
                <Champ label="Petit texte" valeur={x.nom} onChange={t => m({ nom: t })} max={30} />
              </>
            )} />
        </>
      );
    case 'mission':
      return (
        <>
          <Titre>Bandeau « Chaque achat aide »</Titre>
          {aide('Une phrase sur ce que vos ventes permettent de faire (ex. l’organisme que vous soutenez). Écrivez seulement ce qui est vrai. Vide = pas de bandeau.')}
          {champ('bandeauCause', 'Phrase du bandeau', 2, 200)}
          <Titre>Notre impact</Titre>
          {sectionActive('impact')}
          {aide('Aucun chiffre n’est fourni : ajoutez les vôtres (ex. 1200 ou 3 500). Un nombre simple monte en comptant. Sans compteur, la section n’est pas affichée.')}
          {champ('titreImpact', 'Titre', undefined, 60)}
          {champ('texteImpact', 'Texte d’introduction', 2, 200)}
          <Liste elements={config.compteurs} onChange={l => maj('compteurs', l)} vide={{ valeur: '', nom: '', texte: '' }} ajouter="+ Ajouter un compteur" max={4}
            rendu={(x, m) => (
              <>
                <Champ label="Chiffre (ex. 1200)" valeur={x.valeur} onChange={t => m({ valeur: t })} max={14} />
                <Champ label="Légende (ex. pièces données)" valeur={x.nom} onChange={t => m({ nom: t })} max={40} />
                <Champ label="Petit texte (vide = aucun)" valeur={x.texte} onChange={t => m({ texte: t })} lignes={2} max={100} />
              </>
            )} />
        </>
      );
    case 'boucle':
      return (
        <>
          {sectionActive('boucle')}
          {champ('titreBoucle', 'Titre', undefined, 60)}
          {champ('texteBoucle', 'Texte d’introduction', 3, 260)}
          {aide('Les étapes fournies décrivent une boucle générale : adaptez-les à votre façon de faire. De 3 à 6 étapes.')}
          <Liste elements={config.etapes} onChange={l => maj('etapes', l)} vide={{ titre: '', texte: '' }} ajouter="+ Ajouter une étape" max={6}
            rendu={(e, mj) => (
              <>
                <Champ label="Titre" valeur={e.titre} onChange={t => mj({ titre: t })} max={40} />
                <Champ label="Texte" valeur={e.texte} onChange={t => mj({ texte: t })} lignes={3} max={160} />
              </>
            )} />
          <ChampPhoto label="Photo sous la liste (vide = aucune)" valeur={config.photoBoucle} outils={outils} onChange={v => maj('photoBoucle', v)} />
        </>
      );
    case 'partenaires':
      return (
        <>
          {sectionActive('partenaires')}
          {aide('Aucun partenaire n’est fourni : ajoutez vos vrais organismes, avec leur accord. Sans partenaire, la section n’est pas affichée.')}
          {champ('titrePartenaires', 'Titre', undefined, 60)}
          {champ('textePartenaires', 'Texte d’introduction', 2, 200)}
          <Liste elements={config.partenaires} onChange={l => maj('partenaires', l)} vide={{ nom: '', texte: '', photo: '', url: '' }} ajouter="+ Ajouter un partenaire" max={8}
            rendu={(p, mj) => (
              <>
                <Champ label="Nom de l’organisme" valeur={p.nom} onChange={t => mj({ nom: t })} max={60} />
                <Champ label="Texte" valeur={p.texte} onChange={t => mj({ texte: t })} lignes={3} max={200} />
                <Champ label="Adresse web (vide = pas de lien)" valeur={p.url} onChange={t => mj({ url: t })} max={300} />
                <ChampPhoto label="Photo ou logo (vide = aucune)" valeur={p.photo} outils={outils} onChange={v => mj({ photo: v })} />
              </>
            )} />
          <Titre>Mur de remerciements</Titre>
          {sectionActive('mots')}
          {aide('Aucun mot n’est fourni : ajoutez de vrais mots de bénévoles, de donateurs ou de familles, avec leur accord. Sans mot, la section n’est pas affichée.')}
          {champ('titreMots', 'Titre', undefined, 60)}
          {champ('texteMots', 'Texte d’introduction', 2, 200)}
          <Liste elements={config.mots} onChange={l => maj('mots', l)} vide={{ texte: '', nom: '' }} ajouter="+ Ajouter un mot" max={9}
            rendu={(m, mj) => (
              <>
                <Champ label="Mot" valeur={m.texte} onChange={t => mj({ texte: t })} lignes={3} max={260} />
                <Champ label="Signature (vide = aucune)" valeur={m.nom} onChange={t => mj({ nom: t })} max={50} />
              </>
            )} />
        </>
      );
    case 'don':
      return (
        <>
          {sectionActive('don')}
          {aide('Écrivez vous-même vos règles : ce que vous acceptez, ce que vous refusez, où et quand déposer. Le template n’écrit aucune condition à votre place. Une carte vide n’est pas affichée.')}
          {champ('titreDon', 'Titre', undefined, 60)}
          {champ('texteDon', 'Texte', 3, 260)}
          {champ('accepte', 'Nous acceptons (une ligne par élément, 8 maximum)', 5, 600)}
          {champ('refuse', 'Nous n’acceptons pas (une ligne par élément, 8 maximum)', 5, 600)}
          {champ('donHoraires', 'Où et quand déposer (une ligne par information, 6 maximum)', 4, 400)}
          {champ('boutonDon', 'Bouton (ouvre le formulaire avec le motif « don » — vide = aucun)', undefined, 40)}
        </>
      );
    case 'faq':
      return (
        <>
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
          {aide('Les messages arrivent dans la messagerie de votre tableau de bord, avec la pièce demandée ou le motif « don » si le visiteur est passé par ces boutons.')}
          {champ('titreContact', 'Titre', undefined, 60)}
          {champ('texteContact', 'Texte d’introduction', 3, 260)}
          {champ('boutonContact', 'Texte du bouton', undefined, 30)}
          {champ('succesTitre', 'Titre du message de remerciement', undefined, 50)}
          {champ('succesTexte', 'Texte du message de remerciement', 3, 200)}
          <Titre>Heures d’ouverture</Titre>
          {champ('horaires', 'Une ligne par information (8 maximum, vide = aucune)', 5, 400)}
          {champ('zone', 'Zone de service (vide = aucune)', 2, 200)}
          <Titre>Sujets proposés dans le formulaire (vide = pas de liste)</Titre>
          {listeSimple('sujets', 8, 'Sujet', 50)}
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
          {aide('Les liens apparaissent dans la colonne bleue de l’accueil. Sans lien, le courriel prend leur place.')}
          {champ('adresse', 'Adresse', 2, 140)}
          {champ('telephone', 'Téléphone', undefined, 30)}
          {champ('courriel', 'Courriel affiché', undefined, 120)}
          {champ('piedDePage', 'Texte du bas de page', undefined, 120)}
          <Titre>Mention professionnelle (écrite par vous)</Titre>
          {aide('Ex. : votre numéro d’organisme ou toute mention que vous devez afficher. Le template n’écrit rien à votre place. Vide = rien d’affiché.')}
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
                onClick={() => { maj('couleurTomate', p.tomate); maj('couleurDenim', p.denim); maj('couleurCreme', p.creme); maj('couleurKraft', p.kraft); maj('couleurEncre', p.encre); }}>
                <span style={{ width: 16, height: 16, borderRadius: '50%', background: p.tomate, border: `3px solid ${p.denim}` }} />{p.nom}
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
          {(Object.keys(POLICES_FRIPERIE) as PoliceFriperie[]).map(k => (
            <label key={k} style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10, fontSize: 14 }}>
              <input type="radio" name="police-friperie" checked={config.police === k} onChange={() => maj('police', k)} />
              <span style={{ fontFamily: POLICES_FRIPERIE[k].famille, fontSize: 18 }}>{POLICES_FRIPERIE[k].nom}</span>
            </label>
          ))}
          <p style={{ ...{ fontSize: 12, color: '#666' }, marginBottom: 0 }}>Les petites phrases écrites à la main utilisent toujours la police Caveat.</p>
        </>
      );
  }
}

interface Props {
  vendeurId: string;
  onSauvegarde: (config: any) => Promise<void>;
}

export default function ConfigTemplateFriperie({ vendeurId, onSauvegarde }: Props) {
  return (
    <CadreEditeurVitrine<ConfigFriperie>
      vendeurId={vendeurId}
      cle="friperie"
      nom="votre site de friperie"
      defaut={CONFIG_FRIPERIE_DEFAUT}
      completer={completerFriperie}
      onSauvegarde={onSauvegarde}
      onglets={ONGLETS}
      apercu={config => <TemplateFriperie config={config} vendeurId={Number(vendeurId)} isPreview />}
      panneau={panneau}
    />
  );
}