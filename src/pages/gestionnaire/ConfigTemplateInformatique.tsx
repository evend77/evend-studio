// CHEMIN : src/pages/gestionnaire/ConfigTemplateInformatique.tsx
// e-Vend Studio — Page config du template « Services informatiques » (vitrine-informatique)
// Le contenu est enregistré dans config.informatique du site.

import TemplateInformatique, { CONFIG_INFORMATIQUE_DEFAUT, POLICES_INFORMATIQUE, SECTIONS_INFORMATIQUE, completerInformatique } from '../../templates/TemplateInformatique';
import type { ConfigInformatique, PoliceInformatique } from '../../templates/TemplateInformatique';
import CadreEditeurVitrine, { Champ, ChampPhoto, Liste, Titre, styleBouton, styleChamp } from './CadreEditeurVitrine';
import type { OutilsPhoto } from './CadreEditeurVitrine';

const ONGLETS = [
  { id: 'accueil', nom: '🖥 Accueil et photos' },
  { id: 'effets', nom: '✨ Effets' },
  { id: 'services', nom: '🔧 Services' },
  { id: 'forfaits', nom: '💰 Forfaits' },
  { id: 'diagnostic', nom: '🩺 Diagnostic express' },
  { id: 'etapes', nom: '🪜 Étapes' },
  { id: 'equipe', nom: '👥 Équipe' },
  { id: 'avis', nom: '⭐ Avis et FAQ' },
  { id: 'contact', nom: '✉️ Contact et horaires' },
  { id: 'infos', nom: '☎️ Coordonnées et liens' },
  { id: 'style', nom: '🎨 Style' },
];

const PALETTES = [
  { nom: 'Menthe et orange', menthe: '#7be8c4', peche: '#ffc9a0', marine: '#10204a', orange: '#ff7a2f', lilas: '#c9b8ff' },
  { nom: 'Citron et bleu', menthe: '#e8f46a', peche: '#bfe9ff', marine: '#0d2a52', orange: '#ff5d73', lilas: '#9fd0ff' },
  { nom: 'Rose et nuit', menthe: '#ffb3d1', peche: '#ffe3a8', marine: '#2a1650', orange: '#ff6a3d', lilas: '#b5e4ff' },
  { nom: 'Océan', menthe: '#7fd6f0', peche: '#d8f5e8', marine: '#08304a', orange: '#ff9a3c', lilas: '#c7b8ff' },
  { nom: 'Forêt tech', menthe: '#a6e6a0', peche: '#f5e6b3', marine: '#12332a', orange: '#f26a4b', lilas: '#b8d8ff' },
];

const COULEURS: [keyof ConfigInformatique, string][] = [
  ['couleurMenthe', 'Menthe (haut du dégradé, barres, accents)'], ['couleurPeche', 'Pêche (bas du dégradé)'], ['couleurMarine', 'Marine (contours, textes, bandes foncées)'],
  ['couleurOrange', 'Orange (boutons, barre de la fenêtre principale)'], ['couleurLilas', 'Lilas (menu, barres de fenêtres, étiquettes)'],
];

type Maj = <K extends keyof ConfigInformatique>(champ: K, valeur: ConfigInformatique[K]) => void;

function panneau(onglet: string, config: ConfigInformatique, maj: Maj, outils: OutilsPhoto) {
  const champ = (cle: keyof ConfigInformatique, label: string, lignes?: number, max?: number) => (
    <Champ label={label} valeur={String(config[cle] ?? '')} onChange={v => maj(cle, v as any)} lignes={lignes} max={max} />
  );
  const sectionActive = (id: string) => {
    const s = SECTIONS_INFORMATIQUE.find(x => x[0] === id);
    if (!s) return null;
    return (
      <label style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 14, fontSize: 14 }}>
        <input type="checkbox" checked={config.sections[s[0]]} onChange={e => maj('sections', { ...config.sections, [s[0]]: e.target.checked })} />Afficher la section « {s[1]} »
      </label>
    );
  };
  const interrupteur = (cle: keyof ConfigInformatique, label: string) => (
    <label style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10, fontSize: 14 }}>
      <input type="checkbox" checked={!!config[cle]} onChange={e => maj(cle, e.target.checked as any)} />{label}
    </label>
  );
  const aide = (t: string) => <p style={{ fontSize: 12, color: '#666', marginTop: 0 }}>{t}</p>;
  const nombre = (label: string, v: number, f: (n: number) => void) => (
    <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#555', marginBottom: 10 }}>{label}
      <input type="number" min={0} max={9999999} step={1} value={v} onChange={e => { const n = Number(e.target.value); f(isFinite(n) ? Math.max(0, Math.min(9999999, n)) : 0); }} style={{ ...styleChamp, marginTop: 4 }} />
    </label>
  );
  const listeSimple = (cle: 'sujets' | 'appareils' | 'modes', n: number, nom: string) => (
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
          <Titre>L’écran d’accueil</Titre>
          {champ('nom', 'Nom de l’entreprise (menu et bas de page)', undefined, 50)}
          {champ('surtitre', 'Ligne au-dessus du titre', undefined, 80)}
          {champ('titre', 'Titre (petite ligne)', undefined, 60)}
          {champ('titreGrand', 'Titre (grande ligne, avec l’ombre orange)', undefined, 40)}
          {champ('intro', 'Texte d’introduction', 4, 320)}
          {champ('boutonPrincipal', 'Bouton principal (vide = aucun)', undefined, 40)}
          {champ('boutonSecondaire', 'Bouton « demander de l’aide » (aussi dans le menu)', undefined, 40)}
          <Titre>Fenêtres de l’accueil</Titre>
          {aide('Les photos fournies sont des exemples libres de droits (Pexels) : remplacez-les par les vôtres. Sans photo, un dégradé est affiché. Utilisez seulement des images dont vous avez les droits.')}
          {champ('titreFenetre', 'Nom de la fenêtre principale (ex. bienvenue.exe)', undefined, 30)}
          <ChampPhoto label="Photo de la fenêtre principale" valeur={config.photoAccueil} outils={outils} onChange={v => maj('photoAccueil', v)} />
          <ChampPhoto label="Photo de la fenêtre derrière (vide = fenêtre vide)" valeur={config.photoArriere} outils={outils} onChange={v => maj('photoArriere', v)} />
          {champ('diagnosticTexte', 'Texte de la barre de progression (ex. Diagnostic en cours)', undefined, 40)}
          <Titre>Chiffres clés (jusqu’à 4)</Titre>
          {aide('Les chiffres fournis sont des exemples : remplacez-les par vos vrais chiffres ou supprimez-les. Un nombre simple (ex. 1500 ou 10 ans) monte en comptant.')}
          <Liste elements={config.chiffres} onChange={l => maj('chiffres', l)} vide={{ valeur: '', nom: '' }} ajouter="+ Ajouter un chiffre" max={4}
            rendu={(x, m) => (
              <>
                <Champ label="Chiffre (ex. 10 ans)" valeur={x.valeur} onChange={t => m({ valeur: t })} max={14} />
                <Champ label="Légende" valeur={x.nom} onChange={t => m({ nom: t })} max={40} />
              </>
            )} />
          <Titre>Bandeau foncé qui défile</Titre>
          {champ('bandeau', 'Phrases (une par ligne, 8 maximum, vide = pas de bandeau)', 6, 500)}
        </>
      );
    case 'effets':
      return (
        <>
          <Titre>Réglage général</Titre>
          {aide('Le visiteur peut tout calmer avec le bouton « Effets » (ou l’interrupteur de l’accueil), et tout s’arrête seul pour les personnes qui ont demandé moins d’animations sur leur appareil.')}
          {interrupteur('animations', 'Animations (si décoché : tout est fixe)')}
          {interrupteur('fxBoutonCalme', 'Montrer le bouton « Effets » et l’interrupteur aux visiteurs')}
          {interrupteur('fxCalmeDefaut', 'Démarrer en mode calme')}
          {interrupteur('fxApparition', 'Les blocs apparaissent doucement au défilement')}
          {interrupteur('fxBandeau', 'Le bandeau défile')}
          <Titre>Fenêtres et accueil</Titre>
          {interrupteur('fxDeplacer', 'Les fenêtres se déplacent à la souris (ordinateur) : barre de titre, double-clic pour les remettre en place')}
          {interrupteur('fxInclinaison', 'Les fenêtres de l’accueil s’inclinent avec la souris')}
          {interrupteur('fxDiagnostic', 'La barre de diagnostic progresse en boucle')}
          {interrupteur('fxCompteur', 'Les chiffres clés comptent jusqu’à leur valeur')}
        </>
      );
    case 'services':
      return (
        <>
          {sectionActive('services')}
          {champ('titreServices', 'Titre', undefined, 60)}
          {champ('texteServices', 'Texte d’introduction', 3, 260)}
          {aide('Les services et prix fournis sont des exemples : remplacez-les. Le prix est un petit texte libre (ex. dès 59 $, sur évaluation).')}
          <Liste elements={config.services} onChange={l => maj('services', l)} vide={{ emoji: '🔧', titre: '', texte: '', prix: '' }} ajouter="+ Ajouter un service" max={12}
            rendu={(s, mj) => (
              <>
                <Champ label="Emoji" valeur={s.emoji} onChange={t => mj({ emoji: t })} max={4} />
                <Champ label="Titre" valeur={s.titre} onChange={t => mj({ titre: t })} max={60} />
                <Champ label="Texte" valeur={s.texte} onChange={t => mj({ texte: t })} lignes={3} max={200} />
                <Champ label="Prix (texte libre, vide = aucun)" valeur={s.prix} onChange={t => mj({ prix: t })} max={30} />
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
          {champ('boutonForfait', 'Bouton de chaque forfait', undefined, 30)}
          {champ('devise', 'Symbole de la devise', undefined, 4)}
          {aide('Les forfaits fournis sont des exemples avec des prix inventés : remplacez-les. Une étiquette (ex. Le plus populaire) met le forfait en vedette. Prix à 0 = « Sur demande ». Le bouton mène au formulaire de contact avec le forfait choisi.')}
          <Liste elements={config.forfaits} onChange={l => maj('forfaits', l)} vide={{ nom: '', pour: '', prix: 0, unite: '', badge: '', inclus: '' }} ajouter="+ Ajouter un forfait" max={6}
            rendu={(f, mj) => (
              <>
                <Champ label="Nom du forfait" valeur={f.nom} onChange={t => mj({ nom: t })} max={60} />
                <Champ label="Pour qui" valeur={f.pour} onChange={t => mj({ pour: t })} max={60} />
                {nombre('Prix', f.prix, n => mj({ prix: n }))}
                <Champ label="Unité (ex. par mois)" valeur={f.unite} onChange={t => mj({ unite: t })} max={30} />
                <Champ label="Étiquette (ex. Le plus populaire — vide = aucune)" valeur={f.badge} onChange={t => mj({ badge: t })} max={24} />
                <Champ label="Ce qui est inclus (une ligne par élément, 8 maximum)" valeur={f.inclus} onChange={t => mj({ inclus: t })} lignes={5} max={600} />
              </>
            )} />
        </>
      );
    case 'diagnostic':
      return (
        <>
          {sectionActive('diagnostic')}
          {champ('titreDiagnostic', 'Titre', undefined, 60)}
          {champ('texteDiagnostic', 'Texte d’introduction', 3, 260)}
          {champ('boutonSymptome', 'Bouton du résultat', undefined, 40)}
          {aide('Le visiteur touche son problème et reçoit votre conseil. Les conseils fournis sont des exemples généraux : écrivez ceux que vous donnez vraiment. Le « service conseillé » est un simple texte, il est envoyé dans la demande.')}
          <Liste elements={config.symptomes} onChange={l => maj('symptomes', l)} vide={{ emoji: '💻', titre: '', conseil: '', service: '' }} ajouter="+ Ajouter un problème" max={9}
            rendu={(s, mj) => (
              <>
                <Champ label="Emoji" valeur={s.emoji} onChange={t => mj({ emoji: t })} max={4} />
                <Champ label="Problème (ex. Mon ordinateur est lent)" valeur={s.titre} onChange={t => mj({ titre: t })} max={80} />
                <Champ label="Votre conseil" valeur={s.conseil} onChange={t => mj({ conseil: t })} lignes={4} max={400} />
                <Champ label="Service conseillé (ex. Nettoyage et sécurité)" valeur={s.service} onChange={t => mj({ service: t })} max={60} />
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
                <Champ label="Précision (ex. Particulier)" valeur={a.detail} onChange={t => mj({ detail: t })} max={50} />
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
          {aide('Les demandes arrivent dans la messagerie de votre tableau de bord (avec le type de service, l’appareil, le mode d’intervention et la date souhaitée).')}
          {champ('titreContact', 'Titre', undefined, 60)}
          {champ('texteContact', 'Texte d’introduction', 3, 260)}
          {champ('boutonContact', 'Texte du bouton', undefined, 30)}
          {champ('succesTitre', 'Titre du message de remerciement', undefined, 50)}
          {champ('succesTexte', 'Texte du message de remerciement', 3, 200)}
          <Titre>Heures d’ouverture</Titre>
          {champ('horaires', 'Une ligne par information (8 maximum, vide = aucune)', 5, 400)}
          {champ('zone', 'Zone de service (ex. Montréal et la Rive-Sud — vide = aucune)', 2, 200)}
          <Titre>Types de service proposés dans le formulaire (vide = pas de liste)</Titre>
          {listeSimple('sujets', 6, 'Choix')}
          <Titre>Appareils proposés (vide = pas de liste)</Titre>
          {listeSimple('appareils', 6, 'Appareil')}
          <Titre>Modes d’intervention proposés (vide = pas de liste)</Titre>
          {listeSimple('modes', 4, 'Mode')}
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
          {aide('Le téléphone, le courriel, WhatsApp et le premier lien deviennent les petites icônes à côté de la fenêtre d’accueil.')}
          {champ('adresse', 'Adresse', 2, 140)}
          {champ('telephone', 'Téléphone', undefined, 30)}
          {champ('courriel', 'Courriel affiché', undefined, 120)}
          {champ('piedDePage', 'Texte du bas de page', undefined, 120)}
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
                onClick={() => { maj('couleurMenthe', p.menthe); maj('couleurPeche', p.peche); maj('couleurMarine', p.marine); maj('couleurOrange', p.orange); maj('couleurLilas', p.lilas); }}>
                <span style={{ width: 14, height: 14, borderRadius: '50%', background: p.menthe, border: `3px solid ${p.marine}` }} />{p.nom}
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
          {(Object.keys(POLICES_INFORMATIQUE) as PoliceInformatique[]).map(k => (
            <label key={k} style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10, fontSize: 14 }}>
              <input type="radio" name="police-informatique" checked={config.police === k} onChange={() => maj('police', k)} />
              <span style={{ fontFamily: POLICES_INFORMATIQUE[k].famille, fontSize: 18 }}>{POLICES_INFORMATIQUE[k].nom}</span>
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

export default function ConfigTemplateInformatique({ vendeurId, onSauvegarde }: Props) {
  return (
    <CadreEditeurVitrine<ConfigInformatique>
      vendeurId={vendeurId}
      cle="informatique"
      nom="votre site de services informatiques"
      defaut={CONFIG_INFORMATIQUE_DEFAUT}
      completer={completerInformatique}
      onSauvegarde={onSauvegarde}
      onglets={ONGLETS}
      apercu={config => <TemplateInformatique config={config} vendeurId={Number(vendeurId)} isPreview />}
      panneau={panneau}
    />
  );
}