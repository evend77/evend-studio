// CHEMIN : src/pages/gestionnaire/ConfigTemplateComptable.tsx
// e-Vend Studio — Page config du template « Bureau de comptable » (vitrine-comptable)
// Le contenu est enregistré dans config.comptable du site.

import TemplateComptable, { CONFIG_COMPTABLE_DEFAUT, POLICES_COMPTABLE, SECTIONS_COMPTABLE, completerComptable } from '../../templates/TemplateComptable';
import type { ConfigComptable, PoliceComptable } from '../../templates/TemplateComptable';
import CadreEditeurVitrine, { Champ, ChampPhoto, Liste, Titre, styleBouton, styleChamp } from './CadreEditeurVitrine';
import type { OutilsPhoto } from './CadreEditeurVitrine';

const ONGLETS = [
  { id: 'accueil', nom: '🏠 Accueil et photos' },
  { id: 'effets', nom: '✨ Effets' },
  { id: 'services', nom: '🧾 Services' },
  { id: 'forfaits', nom: '💰 Forfaits' },
  { id: 'echeances', nom: '📅 Échéances' },
  { id: 'documents', nom: '📎 Documents à apporter' },
  { id: 'equipe', nom: '👥 Équipe' },
  { id: 'avis', nom: '⭐ Avis et FAQ' },
  { id: 'contact', nom: '✉️ Contact et horaires' },
  { id: 'infos', nom: '☎️ Coordonnées et liens' },
  { id: 'style', nom: '🎨 Style' },
];

const PALETTES = [
  { nom: 'Papier découpé', menthe: '#5fa9a1', marine: '#1c2b3b', rose: '#ee6f80', jaune: '#ffd84d', creme: '#f7f2e9' },
  { nom: 'Sérieux et sobre', menthe: '#4a7fa5', marine: '#142235', rose: '#d9695f', jaune: '#f2c14e', creme: '#f3f5f7' },
  { nom: 'Forêt', menthe: '#4f9a77', marine: '#16302a', rose: '#e07a5f', jaune: '#f4d35e', creme: '#f4f1e6' },
  { nom: 'Prune', menthe: '#7a6fb0', marine: '#241a3a', rose: '#f06a8f', jaune: '#ffd166', creme: '#f6f1f8' },
  { nom: 'Corail et nuit', menthe: '#e08a6a', marine: '#1d2433', rose: '#4db6ac', jaune: '#ffe08a', creme: '#fbf3ec' },
];

const COULEURS: [keyof ConfigComptable, string][] = [
  ['couleurMenthe', 'Bleu-vert (bande de l’accueil, sections, boutons)'], ['couleurMarine', 'Marine (fond de l’accueil, textes, bandes foncées)'],
  ['couleurRose', 'Rose (boutons, pastille, papier déchiré)'], ['couleurJaune', 'Jaune (anneaux, menu actif, surligneur)'], ['couleurCreme', 'Crème (fond des sections claires)'],
];

type Maj = <K extends keyof ConfigComptable>(champ: K, valeur: ConfigComptable[K]) => void;

function panneau(onglet: string, config: ConfigComptable, maj: Maj, outils: OutilsPhoto) {
  const champ = (cle: keyof ConfigComptable, label: string, lignes?: number, max?: number) => (
    <Champ label={label} valeur={String(config[cle] ?? '')} onChange={v => maj(cle, v as any)} lignes={lignes} max={max} />
  );
  const sectionActive = (id: string) => {
    const s = SECTIONS_COMPTABLE.find(x => x[0] === id);
    if (!s) return null;
    return (
      <label style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 14, fontSize: 14 }}>
        <input type="checkbox" checked={config.sections[s[0]]} onChange={e => maj('sections', { ...config.sections, [s[0]]: e.target.checked })} />Afficher la section « {s[1]} »
      </label>
    );
  };
  const interrupteur = (cle: keyof ConfigComptable, label: string) => (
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

  switch (onglet) {
    case 'accueil':
      return (
        <>
          <Titre>L’écran d’accueil</Titre>
          {champ('nom', 'Nom du bureau (menu et bas de page)', undefined, 50)}
          {champ('surtitre', 'Ligne au-dessus du titre', undefined, 80)}
          {champ('titre', 'Grand titre', undefined, 60)}
          {champ('intro', 'Texte d’introduction', 4, 320)}
          {champ('boutonPrincipal', 'Bouton principal (vide = aucun)', undefined, 40)}
          {champ('boutonSecondaire', 'Bouton « rendez-vous » (aussi dans le menu)', undefined, 40)}
          <Titre>Photos</Titre>
          {aide('Les photos fournies sont des exemples libres de droits (Pexels) : remplacez-les par les vôtres. Sans photo, un dégradé est affiché. Utilisez seulement des images dont vous avez les droits.')}
          <ChampPhoto label="Grande photo d’accueil (dans le cadre blanc)" valeur={config.photoAccueil} outils={outils} onChange={v => maj('photoAccueil', v)} />
          <ChampPhoto label="Petite photo sur le papier rose (vide = papier uni)" valeur={config.photoPapier} outils={outils} onChange={v => maj('photoPapier', v)} />
          <Titre>Étiquette et pastille</Titre>
          {aide('L’étiquette (bande bleu-vert en haut de la photo) et la pastille rose sont des exemples : mettez votre vraie offre, ou videz-les pour les retirer.')}
          {champ('etiquette', 'Étiquette (ex. Première consultation gratuite)', undefined, 50)}
          {champ('pastilleHaut', 'Pastille — ligne du haut (ex. Déclaration)', undefined, 20)}
          {champ('pastilleBas', 'Pastille — ligne du bas (ex. dès 99 $)', undefined, 20)}
          <Titre>Calculatrice</Titre>
          {aide('Décorative : le total monte jusqu’au nombre indiqué. Mettez un chiffre qui vous représente vraiment (ou gardez l’exemple).')}
          {champ('calcTotal', 'Total affiché (ex. 12 480 $)', undefined, 16)}
          {champ('calcLegende', 'Légende', undefined, 30)}
          <Titre>Chiffres clés (jusqu’à 4)</Titre>
          {aide('Les chiffres fournis sont des exemples : remplacez-les par vos vrais chiffres ou supprimez-les. Un nombre simple (ex. 800 ou 15 ans) monte en comptant.')}
          <Liste elements={config.chiffres} onChange={l => maj('chiffres', l)} vide={{ valeur: '', nom: '' }} ajouter="+ Ajouter un chiffre" max={4}
            rendu={(x, m) => (
              <>
                <Champ label="Chiffre (ex. 15 ans)" valeur={x.valeur} onChange={t => m({ valeur: t })} max={14} />
                <Champ label="Légende" valeur={x.nom} onChange={t => m({ nom: t })} max={40} />
              </>
            )} />
          <Titre>Bandeau jaune qui défile</Titre>
          {champ('bandeau', 'Phrases (une par ligne, 8 maximum, vide = pas de bandeau)', 6, 500)}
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
          {interrupteur('fxApparition', 'Les blocs apparaissent doucement au défilement')}
          {interrupteur('fxBandeau', 'Le bandeau jaune défile')}
          <Titre>Sur l’accueil</Titre>
          {interrupteur('fxFlottant', 'Les anneaux et les points flottent et suivent la souris')}
          {interrupteur('fxInclinaison', 'La photo s’incline avec la souris')}
          {interrupteur('fxCalculatrice', 'La calculatrice compte et ses touches s’allument')}
          <Titre>Dans le reste du site</Titre>
          {interrupteur('fxCompteur', 'Les chiffres clés comptent jusqu’à leur valeur')}
          {interrupteur('fxCartes3d', 'Les cartes de services et de forfaits s’inclinent au survol (ordinateur)')}
        </>
      );
    case 'services':
      return (
        <>
          {sectionActive('services')}
          {champ('titreServices', 'Titre', undefined, 60)}
          {champ('texteServices', 'Texte d’introduction', 3, 260)}
          {aide('Les services et prix fournis sont des exemples : remplacez-les. Le prix est un petit texte libre (ex. dès 99 $, sur mesure).')}
          <Liste elements={config.services} onChange={l => maj('services', l)} vide={{ emoji: '🧾', titre: '', texte: '', prix: '' }} ajouter="+ Ajouter un service" max={12}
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
                <Champ label="Pour qui (ex. Pigiste, consultant)" valeur={f.pour} onChange={t => mj({ pour: t })} max={60} />
                {nombre('Prix', f.prix, n => mj({ prix: n }))}
                <Champ label="Unité (ex. par année)" valeur={f.unite} onChange={t => mj({ unite: t })} max={30} />
                <Champ label="Étiquette (ex. Le plus populaire — vide = aucune)" valeur={f.badge} onChange={t => mj({ badge: t })} max={24} />
                <Champ label="Ce qui est inclus (une ligne par élément, 8 maximum)" valeur={f.inclus} onChange={t => mj({ inclus: t })} lignes={5} max={600} />
              </>
            )} />
        </>
      );
    case 'echeances':
      return (
        <>
          {sectionActive('echeances')}
          {champ('titreEcheances', 'Titre', undefined, 60)}
          {champ('texteEcheances', 'Texte d’introduction', 3, 260)}
          {aide('IMPORTANT : rien n’est écrit à votre place sur les dates fiscales. Indiquez vous-même les dates qui s’appliquent. Une date future affiche « Dans X jours » et devient rose à moins de 30 jours. Sans date, aucun compte à rebours.')}
          <Liste elements={config.echeances} onChange={l => maj('echeances', l)} vide={{ titre: '', date: '', note: '' }} ajouter="+ Ajouter une échéance" max={10}
            rendu={(e, mj) => (
              <>
                <Champ label="Titre (ex. Remise des taxes de vente)" valeur={e.titre} onChange={t => mj({ titre: t })} max={80} />
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#555', marginBottom: 10 }}>Date (vide = aucune)
                  <input type="date" value={e.date} onChange={ev => mj({ date: /^\d{4}-\d{2}-\d{2}$/.test(ev.target.value) ? ev.target.value : '' })} style={{ ...styleChamp, marginTop: 4 }} />
                </label>
                <Champ label="Précision" valeur={e.note} onChange={t => mj({ note: t })} lignes={2} max={200} />
              </>
            )} />
        </>
      );
    case 'documents':
      return (
        <>
          {sectionActive('documents')}
          {champ('titreDocuments', 'Titre', undefined, 60)}
          {champ('texteDocuments', 'Texte d’introduction', 2, 260)}
          {champ('noteDocuments', 'Note sous la liste (vide = aucune)', 2, 400)}
          {aide('Un onglet par profil de client. Les listes fournies sont des exemples : mettez ce que vous demandez vraiment. Une ligne par document, 14 maximum.')}
          <Liste elements={config.profils} onChange={l => maj('profils', l)} vide={{ emoji: '🧑', nom: '', docs: '' }} ajouter="+ Ajouter un profil" max={5}
            rendu={(p, mj) => (
              <>
                <Champ label="Emoji" valeur={p.emoji} onChange={t => mj({ emoji: t })} max={4} />
                <Champ label="Profil (ex. Particulier)" valeur={p.nom} onChange={t => mj({ nom: t })} max={40} />
                <Champ label="Documents (une ligne par élément)" valeur={p.docs} onChange={t => mj({ docs: t })} lignes={7} max={1200} />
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
                <Champ label="Précision (ex. Travailleur autonome)" valeur={a.detail} onChange={t => mj({ detail: t })} max={50} />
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
          {aide('Les demandes arrivent dans la messagerie de votre tableau de bord (avec le forfait choisi, le sujet et la date souhaitée).')}
          {champ('titreContact', 'Titre', undefined, 60)}
          {champ('texteContact', 'Texte d’introduction', 3, 260)}
          {champ('boutonContact', 'Texte du bouton', undefined, 30)}
          {champ('succesTitre', 'Titre du message de remerciement', undefined, 50)}
          {champ('succesTexte', 'Texte du message de remerciement', 3, 200)}
          <Titre>Heures d’ouverture</Titre>
          {champ('horaires', 'Une ligne par information (8 maximum, vide = aucune)', 5, 400)}
          <Titre>Sujets proposés dans le formulaire (vide = pas de liste)</Titre>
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
                onClick={() => { maj('couleurMenthe', p.menthe); maj('couleurMarine', p.marine); maj('couleurRose', p.rose); maj('couleurJaune', p.jaune); maj('couleurCreme', p.creme); }}>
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
          {(Object.keys(POLICES_COMPTABLE) as PoliceComptable[]).map(k => (
            <label key={k} style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10, fontSize: 14 }}>
              <input type="radio" name="police-comptable" checked={config.police === k} onChange={() => maj('police', k)} />
              <span style={{ fontFamily: POLICES_COMPTABLE[k].famille, fontSize: 18 }}>{POLICES_COMPTABLE[k].nom}</span>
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

export default function ConfigTemplateComptable({ vendeurId, onSauvegarde }: Props) {
  return (
    <CadreEditeurVitrine<ConfigComptable>
      vendeurId={vendeurId}
      cle="comptable"
      nom="votre site de bureau de comptable"
      defaut={CONFIG_COMPTABLE_DEFAUT}
      completer={completerComptable}
      onSauvegarde={onSauvegarde}
      onglets={ONGLETS}
      apercu={config => <TemplateComptable config={config} vendeurId={Number(vendeurId)} isPreview />}
      panneau={panneau}
    />
  );
}