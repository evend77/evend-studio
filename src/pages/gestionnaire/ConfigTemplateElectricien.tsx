// CHEMIN : src/pages/gestionnaire/ConfigTemplateElectricien.tsx
// e-Vend Studio — Page config du template « Électricien » (vitrine-electricien)
// Le contenu est enregistré dans config.electricien du site.

import TemplateElectricien, { CONFIG_ELECTRICIEN_DEFAUT, POLICES_ELECTRICIEN, SECTIONS_ELECTRICIEN, completerElectricien } from '../../templates/TemplateElectricien';
import type { ConfigElectricien, PoliceElectricien } from '../../templates/TemplateElectricien';
import CadreEditeurVitrine, { Champ, ChampPhoto, Liste, Titre, styleBouton, styleChamp } from './CadreEditeurVitrine';
import type { OutilsPhoto } from './CadreEditeurVitrine';

const ONGLETS = [
  { id: 'accueil', nom: '⚡ Accueil et photo' },
  { id: 'effets', nom: '✨ Effets' },
  { id: 'services', nom: '🔌 Services' },
  { id: 'economies', nom: '☀️ Calculateur d’économies' },
  { id: 'panneau', nom: '🎚 Panneau de disjoncteurs' },
  { id: 'projets', nom: '🏗 Réalisations' },
  { id: 'etapes', nom: '🪜 Étapes' },
  { id: 'equipe', nom: '👥 Équipe' },
  { id: 'avis', nom: '⭐ Avis et FAQ' },
  { id: 'contact', nom: '✉️ Contact et horaires' },
  { id: 'infos', nom: '☎️ Coordonnées et liens' },
  { id: 'style', nom: '🎨 Style' },
];

const PALETTES = [
  { nom: 'Émeraude et charbon', fond: '#14181a', vert: '#1fd39b', vertFonce: '#0b5a45', clair: '#f2f7f4' },
  { nom: 'Bleu électrique', fond: '#0f1620', vert: '#38bdf8', vertFonce: '#0a4a6b', clair: '#eef6fb' },
  { nom: 'Ambre', fond: '#17140f', vert: '#f5b83d', vertFonce: '#6b4a0a', clair: '#fbf5e8' },
  { nom: 'Violet nuit', fond: '#15121f', vert: '#a78bfa', vertFonce: '#3d2a7a', clair: '#f3effc' },
  { nom: 'Corail', fond: '#181212', vert: '#ff6b5b', vertFonce: '#6b1f17', clair: '#fbf0ee' },
];

const COULEURS: [keyof ConfigElectricien, string][] = [
  ['couleurFond', 'Fond (le charbon, derrière tout le site)'], ['couleurVert', 'Couleur vive (boutons, lueur, accents, éclair)'],
  ['couleurVertFonce', 'Couleur foncée (coins lumineux, bandeau)'], ['couleurClair', 'Texte et traits clairs'],
];

type Maj = <K extends keyof ConfigElectricien>(champ: K, valeur: ConfigElectricien[K]) => void;

function panneau(onglet: string, config: ConfigElectricien, maj: Maj, outils: OutilsPhoto) {
  const champ = (cle: keyof ConfigElectricien, label: string, lignes?: number, max?: number) => (
    <Champ label={label} valeur={String(config[cle] ?? '')} onChange={v => maj(cle, v as any)} lignes={lignes} max={max} />
  );
  const sectionActive = (id: string) => {
    const s = SECTIONS_ELECTRICIEN.find(x => x[0] === id);
    if (!s) return null;
    return (
      <label style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 14, fontSize: 14 }}>
        <input type="checkbox" checked={config.sections[s[0]]} onChange={e => maj('sections', { ...config.sections, [s[0]]: e.target.checked })} />Afficher la section « {s[1]} »
      </label>
    );
  };
  const interrupteur = (cle: keyof ConfigElectricien, label: string) => (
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
  const listeSimple = (cle: 'sujets' | 'batiments' | 'urgences', n: number, nom: string) => (
    <>
      {Array.from({ length: n }).map((_, i) => (
        <Champ key={i} label={`${nom} ${i + 1}`} valeur={config[cle][i] || ''} max={50}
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
          {champ('surtitre', 'Ligne au-dessus du titre', undefined, 80)}
          {champ('titre', 'Titre (la phrase avant le mot encerclé)', undefined, 60)}
          {champ('motCercle', 'Mot encerclé à la main (vide = aucun)', undefined, 24)}
          {champ('intro', 'Texte d’introduction', 4, 320)}
          {champ('boutonPrincipal', 'Bouton principal (aussi dans le menu — vide = aucun)', undefined, 40)}
          {champ('boutonSecondaire', 'Bouton « voir les services » (vide = aucun)', undefined, 40)}
          <Titre>Photo de l’accueil</Titre>
          {aide('La photo fournie est un exemple libre de droits (Pexels) : remplacez-la par la vôtre. Sans photo, un éclair est affiché. Utilisez seulement des images dont vous avez les droits.')}
          <ChampPhoto label="Photo de l’accueil (coin supérieur droit coupé)" valeur={config.photoAccueil} outils={outils} onChange={v => maj('photoAccueil', v)} />
          <Titre>Chiffres clés (jusqu’à 4)</Titre>
          {aide('Les chiffres fournis sont des exemples : remplacez-les par vos vrais chiffres ou supprimez-les. Un nombre simple (ex. 1200 ou 15 ans) monte en comptant.')}
          <Liste elements={config.chiffres} onChange={l => maj('chiffres', l)} vide={{ valeur: '', nom: '' }} ajouter="+ Ajouter un chiffre" max={4}
            rendu={(x, m) => (
              <>
                <Champ label="Chiffre (ex. 15 ans)" valeur={x.valeur} onChange={t => m({ valeur: t })} max={14} />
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
          <Titre>Accueil</Titre>
          {interrupteur('fxLueur', 'Une lueur verte suit la souris sur l’accueil')}
          {interrupteur('fxInclinaison', 'La photo s’incline avec la souris')}
          {interrupteur('fxCompteur', 'Les chiffres clés comptent jusqu’à leur valeur')}
        </>
      );
    case 'services':
      return (
        <>
          {sectionActive('services')}
          {champ('titreServices', 'Titre', undefined, 60)}
          {champ('texteServices', 'Texte d’introduction', 3, 260)}
          {champ('boutonService', 'Texte du lien de chaque service', undefined, 30)}
          {aide('Les services fournis sont des exemples : remplacez-les. L’étiquette est un petit texte libre (ex. Résidentiel). Le lien de chaque service mène au formulaire avec le service choisi.')}
          <Liste elements={config.services} onChange={l => maj('services', l)} vide={{ emoji: '⚡', titre: '', texte: '', etiquette: '', photo: '' }} ajouter="+ Ajouter un service" max={12}
            rendu={(s, mj) => (
              <>
                <Champ label="Emoji" valeur={s.emoji} onChange={t => mj({ emoji: t })} max={4} />
                <Champ label="Titre" valeur={s.titre} onChange={t => mj({ titre: t })} max={60} />
                <Champ label="Texte" valeur={s.texte} onChange={t => mj({ texte: t })} lignes={3} max={200} />
                <Champ label="Étiquette (vide = aucune)" valeur={s.etiquette} onChange={t => mj({ etiquette: t })} max={40} />
                <ChampPhoto label="Photo" valeur={s.photo} outils={outils} onChange={v => mj({ photo: v })} />
              </>
            )} />
        </>
      );
    case 'economies':
      return (
        <>
          {sectionActive('economies')}
          {aide('Le visiteur glisse sa facture mensuelle et voit une estimation. Le pourcentage est VOTRE estimation : mettez le chiffre que vous pouvez défendre. Le calcul n’est qu’un ordre de grandeur, le bouton envoie le résultat dans votre messagerie.')}
          {champ('titreEconomies', 'Titre', undefined, 60)}
          {champ('texteEconomies', 'Texte d’introduction', 3, 260)}
          {champ('libelleFacture', 'Phrase au-dessus du curseur', undefined, 80)}
          {nombre('Pourcentage d’économie estimé (1 à 90)', config.pourcentage, 1, 90, n => maj('pourcentage', Math.round(n)))}
          {nombre('Nombre d’années du calcul (1 à 30)', config.annees, 1, 30, n => maj('annees', Math.round(n)))}
          {nombre('Facture minimale du curseur', config.factureMin, 10, 5000, n => maj('factureMin', Math.round(n)))}
          {nombre('Facture maximale du curseur', config.factureMax, 20, 20000, n => maj('factureMax', Math.round(n)))}
          {nombre('Facture affichée au départ', config.factureDefaut, 10, 20000, n => maj('factureDefaut', Math.round(n)))}
          {champ('devise', 'Symbole de la devise', undefined, 4)}
          {champ('boutonEconomies', 'Texte du bouton (vide = aucun)', undefined, 50)}
          {champ('noteEconomies', 'Note sous le curseur (à vous de la rédiger, vide = aucune)', 3, 300)}
        </>
      );
    case 'panneau':
      return (
        <>
          {sectionActive('panneau')}
          {champ('titrePanneau', 'Titre', undefined, 60)}
          {champ('textePanneau', 'Texte d’introduction', 3, 260)}
          {champ('boutonBesoin', 'Bouton du résultat', undefined, 40)}
          {aide('Le visiteur bascule un disjoncteur et reçoit votre conseil. Les conseils fournis sont des exemples généraux : écrivez ceux que vous donnez vraiment. Le « service conseillé » est un simple texte, il est envoyé dans la demande.')}
          <Liste elements={config.besoins} onChange={l => maj('besoins', l)} vide={{ emoji: '⚡', titre: '', conseil: '', service: '' }} ajouter="+ Ajouter un disjoncteur" max={8}
            rendu={(s, mj) => (
              <>
                <Champ label="Emoji" valeur={s.emoji} onChange={t => mj({ emoji: t })} max={4} />
                <Champ label="Situation (ex. Mon disjoncteur saute souvent)" valeur={s.titre} onChange={t => mj({ titre: t })} max={80} />
                <Champ label="Votre conseil" valeur={s.conseil} onChange={t => mj({ conseil: t })} lignes={4} max={400} />
                <Champ label="Service conseillé (ex. Dépannage)" valeur={s.service} onChange={t => mj({ service: t })} max={60} />
              </>
            )} />
        </>
      );
    case 'projets':
      return (
        <>
          {sectionActive('projets')}
          {champ('titreProjets', 'Titre', undefined, 60)}
          {champ('texteProjets', 'Texte d’introduction', 3, 260)}
          {aide('Les projets fournis sont des exemples avec des photos libres de droits : remplacez-les par vos vrais chantiers. Si vous ajoutez aussi une photo « avant », le visiteur compare avant et après en glissant un curseur. Si au moins deux catégories sont écrites, des filtres apparaissent.')}
          <Liste elements={config.projets} onChange={l => maj('projets', l)} vide={{ titre: '', lieu: '', categorie: '', texte: '', photo: '', photoAvant: '' }} ajouter="+ Ajouter une réalisation" max={9}
            rendu={(p, mj) => (
              <>
                <Champ label="Titre" valeur={p.titre} onChange={t => mj({ titre: t })} max={80} />
                <Champ label="Lieu (ex. Maison de ville — vide = aucun)" valeur={p.lieu} onChange={t => mj({ lieu: t })} max={60} />
                <Champ label="Catégorie (ex. Solaire — sert aux filtres)" valeur={p.categorie} onChange={t => mj({ categorie: t })} max={24} />
                <Champ label="Texte" valeur={p.texte} onChange={t => mj({ texte: t })} lignes={3} max={240} />
                <ChampPhoto label="Photo (« après » si vous ajoutez l’avant)" valeur={p.photo} outils={outils} onChange={v => mj({ photo: v })} />
                <ChampPhoto label="Photo « avant » (vide = pas de comparaison)" valeur={p.photoAvant} outils={outils} onChange={v => mj({ photoAvant: v })} />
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
          {aide('Les avis fournis sont des exemples : remplacez-les par ceux de vrais clients (avec leur accord) ou supprimez-les.')}
          <Liste elements={config.avis} onChange={l => maj('avis', l)} vide={{ citation: '', nom: '', detail: '', note: 5 }} ajouter="+ Ajouter un avis" max={9}
            rendu={(a, mj) => (
              <>
                <Champ label="Avis" valeur={a.citation} onChange={t => mj({ citation: t })} lignes={3} max={300} />
                <Champ label="Nom (ex. Marc)" valeur={a.nom} onChange={t => mj({ nom: t })} max={40} />
                <Champ label="Précision (ex. Propriétaire)" valeur={a.detail} onChange={t => mj({ detail: t })} max={50} />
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
          {aide('Les demandes arrivent dans la messagerie de votre tableau de bord (avec le type de projet, le bâtiment, le moment souhaité et la date).')}
          {champ('titreContact', 'Titre', undefined, 60)}
          {champ('texteContact', 'Texte d’introduction', 3, 260)}
          {champ('boutonContact', 'Texte du bouton', undefined, 30)}
          {champ('succesTitre', 'Titre du message de remerciement', undefined, 50)}
          {champ('succesTexte', 'Texte du message de remerciement', 3, 200)}
          <Titre>Heures d’ouverture</Titre>
          {champ('horaires', 'Une ligne par information (8 maximum, vide = aucune)', 5, 400)}
          {champ('zone', 'Zone de service (ex. Montréal et la Rive-Sud — vide = aucune)', 2, 200)}
          <Titre>Types de projet proposés dans le formulaire (vide = pas de liste)</Titre>
          {listeSimple('sujets', 10, 'Choix')}
          <Titre>Types de bâtiment proposés (vide = pas de liste)</Titre>
          {listeSimple('batiments', 6, 'Bâtiment')}
          <Titre>« Quand ? » proposé (vide = pas de liste)</Titre>
          {listeSimple('urgences', 4, 'Choix')}
          <Titre>Bouton WhatsApp flottant</Titre>
          {aide('Entrez votre numéro avec l’indicatif (ex. +1 514 555 1234) ou un lien WhatsApp. Vide = aucun bouton.')}
          {champ('whatsapp', 'Numéro ou lien WhatsApp', undefined, 200)}
          {champ('messageWhatsapp', 'Message pré-écrit', 2, 200)}
        </>
      );
    case 'infos':
      return (
        <>
          <Titre>Coordonnées (contact, accueil et bas de page)</Titre>
          {aide('L’adresse apparaît en bas à gauche de l’accueil, les liens en bas à droite (sans lien, le téléphone prend leur place).')}
          {champ('adresse', 'Adresse', 2, 140)}
          {champ('telephone', 'Téléphone', undefined, 30)}
          {champ('courriel', 'Courriel affiché', undefined, 120)}
          {champ('piedDePage', 'Texte du bas de page', undefined, 120)}
          <Titre>Mention professionnelle (écrite par vous)</Titre>
          {aide('Ex. : vos numéros de licence ou d’assurance, tels que vous devez les afficher. Le template n’écrit rien à votre place. Vide = rien d’affiché.')}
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
                onClick={() => { maj('couleurFond', p.fond); maj('couleurVert', p.vert); maj('couleurVertFonce', p.vertFonce); maj('couleurClair', p.clair); }}>
                <span style={{ width: 16, height: 16, borderRadius: '50%', background: p.vert, border: `3px solid ${p.fond}` }} />{p.nom}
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
          <Titre>Police</Titre>
          {(Object.keys(POLICES_ELECTRICIEN) as PoliceElectricien[]).map(k => (
            <label key={k} style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10, fontSize: 14 }}>
              <input type="radio" name="police-electricien" checked={config.police === k} onChange={() => maj('police', k)} />
              <span style={{ fontFamily: POLICES_ELECTRICIEN[k].famille, fontSize: 18 }}>{POLICES_ELECTRICIEN[k].nom}</span>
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

export default function ConfigTemplateElectricien({ vendeurId, onSauvegarde }: Props) {
  return (
    <CadreEditeurVitrine<ConfigElectricien>
      vendeurId={vendeurId}
      cle="electricien"
      nom="votre site d’électricien"
      defaut={CONFIG_ELECTRICIEN_DEFAUT}
      completer={completerElectricien}
      onSauvegarde={onSauvegarde}
      onglets={ONGLETS}
      apercu={config => <TemplateElectricien config={config} vendeurId={Number(vendeurId)} isPreview />}
      panneau={panneau}
    />
  );
}