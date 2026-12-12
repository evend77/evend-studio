// CHEMIN : src/pages/gestionnaire/ConfigTemplateResidence.tsx
// e-Vend Studio — Page config du template « Résidence pour aînés » (vitrine-residence)
// Le contenu est enregistré dans config.residence du site.

import { useState } from 'react';
import TemplateResidence, { CONFIG_RESIDENCE_DEFAUT, PALETTES_RS, POLICES_RS, SECTIONS_RS, completerResidence } from '../../templates/TemplateResidence';
import type { ConfigResidence, PoliceRs, SectionConfig } from '../../templates/TemplateResidence';
import CadreEditeurVitrine, { Champ, ChampPhoto, Liste, Titre, styleBouton } from './CadreEditeurVitrine';
import type { OutilsPhoto } from './CadreEditeurVitrine';

const ONGLETS = [
  { id: 'accueil', nom: '🏡 Accueil' },
  { id: 'sections', nom: '📐 Sections (ordre)' },
  { id: 'mission', nom: '🤝 Mission et valeurs' },
  { id: 'logements', nom: '🛏️ Logements' },
  { id: 'services', nom: '🍽️ Services et journée' },
  { id: 'activites', nom: '🎲 Activités et menu' },
  { id: 'equipe', nom: '👥 Équipe' },
  { id: 'avis', nom: '💬 Témoignages et FAQ' },
  { id: 'visite', nom: '📅 Visite' },
  { id: 'infos', nom: '☎️ Contact et coordonnées' },
  { id: 'confort', nom: '🔎 Confort et effets' },
  { id: 'style', nom: '🎨 Style' },
  { id: 'menus', nom: '🔤 Menus et bas de page' },
];

const COULEURS: [keyof ConfigResidence, string][] = [
  ['couleurFond', 'Fond de la page'], ['couleurFondAlt', 'Fond des sections alternées'], ['couleurAccent', 'Accent (menu, boutons, bas de page)'], ['couleurTexte', 'Texte'],
];

function Note({ children }: { children: React.ReactNode }) {
  return <p style={{ fontSize: 13, color: '#555', background: '#f7f7f5', borderRadius: 8, padding: 12, marginTop: 0 }}>{children}</p>;
}

function Sections({ sections, onChange }: { sections: SectionConfig[]; onChange: (s: SectionConfig[]) => void }) {
  const tri = [...sections].sort((a, b) => a.ordre - b.ordre);
  const deplacer = (i: number, sens: -1 | 1) => {
    const l = [...tri];
    [l[i], l[i + sens]] = [l[i + sens], l[i]];
    onChange(l.map((s, n) => ({ ...s, ordre: n + 1 })));
  };
  return (
    <>
      <Note>Cochez pour afficher une section, et utilisez les flèches pour changer son ordre sur la page d’accueil. Le menu suit le même ordre. Une section sans contenu (ex. aucun menu écrit) n’est pas affichée même si elle est cochée.</Note>
      {tri.map((s, i) => (
        <div key={s.id} style={{ display: 'flex', alignItems: 'center', gap: 8, border: '1.5px solid #e5e7eb', borderRadius: 10, padding: 8, marginBottom: 6, opacity: s.actif ? 1 : 0.55 }}>
          <label style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, minWidth: 0, cursor: 'pointer' }}>
            <input type="checkbox" checked={s.actif} onChange={() => onChange(sections.map(x => (x.id === s.id ? { ...x, actif: !x.actif } : x)))} style={{ width: 18, height: 18 }} />
            {s.label}
          </label>
          <button type="button" aria-label={`Monter ${s.label}`} disabled={i === 0} onClick={() => deplacer(i, -1)} style={styleBouton}>▲</button>
          <button type="button" aria-label={`Descendre ${s.label}`} disabled={i === tri.length - 1} onClick={() => deplacer(i, 1)} style={styleBouton}>▼</button>
        </div>
      ))}
    </>
  );
}

function Reinitialiser({ onConfirmer }: { onConfirmer: () => void }) {
  const [confirmer, setConfirmer] = useState(false);
  if (!confirmer) return <button type="button" style={{ ...styleBouton, width: '100%', marginTop: 20, color: '#dc2626' }} onClick={() => setConfirmer(true)}>🗑️ Remettre tout le contenu d’exemple</button>;
  return (
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', background: '#fef2f2', borderRadius: 8, padding: 10, marginTop: 20 }}>
      <span style={{ flex: '1 1 160px', fontSize: 13, color: '#991b1b' }}>Tout votre contenu sera remplacé (après Enregistrer).</span>
      <button type="button" style={{ ...styleBouton, background: '#dc2626', borderColor: '#dc2626', color: '#fff' }} onClick={() => { onConfirmer(); setConfirmer(false); }}>Confirmer</button>
      <button type="button" style={styleBouton} onClick={() => setConfirmer(false)}>Annuler</button>
    </div>
  );
}

type Maj = <K extends keyof ConfigResidence>(champ: K, valeur: ConfigResidence[K]) => void;

function panneau(onglet: string, config: ConfigResidence, maj: Maj, outils: OutilsPhoto) {
  const champ = (cle: keyof ConfigResidence, label: string, lignes?: number, max?: number) => (
    <Champ label={label} valeur={String(config[cle] ?? '')} onChange={v => maj(cle, v as any)} lignes={lignes} max={max} />
  );
  const interrupteur = (cle: keyof ConfigResidence, label: string) => (
    <label style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10, fontSize: 14 }}>
      <input type="checkbox" checked={!!config[cle]} onChange={e => maj(cle, e.target.checked as any)} />{label}
    </label>
  );
  const aide = (t: string) => <p style={{ fontSize: 12, color: '#666', marginTop: 0 }}>{t}</p>;
  const listeSimple = (cle: 'relations' | 'moments', n: number, nom: string, max: number) => (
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
          {champ('nom', 'Nom de la résidence (menu et bas de page)', undefined, 50)}
          {champ('surtitre', 'Petite étiquette au-dessus du titre', undefined, 60)}
          {champ('titre', 'Titre', 2, 100)}
          {champ('texte', 'Texte d’introduction', 4, 320)}
          {champ('accroche', 'Phrase d’accroche (dans l’encadré de la photo)', 2, 90)}
          {champ('boutonPrincipal', 'Bouton principal (mène à la visite)', undefined, 40)}
          {champ('boutonSecondaire', 'Bouton « appeler » (avec un numéro : appelle ; vide = aucun)', undefined, 40)}
          <Titre>Grande photo de l’accueil</Titre>
          {aide('La photo fournie est un exemple libre de droits (Pexels) : remplacez-la par la vôtre. Utilisez seulement des images dont vous avez les droits, et seulement des personnes qui ont donné leur accord.')}
          <ChampPhoto label="Photo de l’accueil" valeur={config.photoAccueil} outils={outils} onChange={v => maj('photoAccueil', v)} />
          <Reinitialiser onConfirmer={() => (Object.keys(CONFIG_RESIDENCE_DEFAUT) as (keyof ConfigResidence)[]).forEach(k => (maj as any)(k, CONFIG_RESIDENCE_DEFAUT[k]))} />
        </>
      );
    case 'sections':
      return <Sections sections={config.sections} onChange={l => maj('sections', l)} />;
    case 'mission':
      return (
        <>
          {champ('titreMission', 'Titre', undefined, 60)}
          {champ('texteMission', 'Texte de bienvenue', 6, 900)}
          <Titre>Photo (facultative)</Titre>
          <ChampPhoto label="Photo à côté du texte" valeur={config.photoMission} outils={outils} onChange={v => maj('photoMission', v)} />
          <Titre>Valeurs (jusqu’à 6)</Titre>
          {aide('Écrivez seulement ce qui est vrai pour votre résidence. Les valeurs fournies sont des exemples.')}
          <Liste elements={config.valeurs} onChange={l => maj('valeurs', l)} vide={{ emoji: '💛', titre: '', texte: '' }} ajouter="+ Ajouter une valeur" max={6}
            rendu={(x, m) => (
              <>
                <Champ label="Emoji" valeur={x.emoji} onChange={t => m({ emoji: t })} max={8} />
                <Champ label="Titre" valeur={x.titre} onChange={t => m({ titre: t })} max={50} />
                <Champ label="Texte" valeur={x.texte} onChange={t => m({ texte: t })} lignes={3} max={200} />
              </>
            )} />
        </>
      );
    case 'logements':
      return (
        <>
          {aide('Aucun prix n’est écrit par le template. Si vous voulez afficher un tarif, écrivez-le vous-même dans le texte du logement.')}
          {champ('titreLogements', 'Titre', undefined, 60)}
          {champ('texteLogements', 'Texte d’introduction', 2, 200)}
          {champ('noteLogements', 'Note sous les logements (ex. « Demandez nos tarifs »)', 2, 300)}
          <Liste elements={config.logements} onChange={l => maj('logements', l)} vide={{ nom: '', etiquette: '', texte: '', photo: '' }} ajouter="+ Ajouter un logement" max={8}
            rendu={(x, m) => (
              <>
                <Champ label="Nom (ex. Studio)" valeur={x.nom} onChange={t => m({ nom: t })} max={60} />
                <Champ label="Étiquette (ex. Une personne — vide = aucune)" valeur={x.etiquette} onChange={t => m({ etiquette: t })} max={50} />
                <Champ label="Texte" valeur={x.texte} onChange={t => m({ texte: t })} lignes={3} max={260} />
                <ChampPhoto label="Photo" valeur={x.photo} outils={outils} onChange={v => m({ photo: v })} />
              </>
            )} />
        </>
      );
    case 'services':
      return (
        <>
          <Titre>Services et soins</Titre>
          {aide('Gardez seulement les services que vous offrez vraiment : supprimez les autres.')}
          {champ('titreServices', 'Titre', undefined, 60)}
          {champ('texteServices', 'Texte d’introduction', 2, 200)}
          <Liste elements={config.services} onChange={l => maj('services', l)} vide={{ emoji: '✔️', titre: '', texte: '' }} ajouter="+ Ajouter un service" max={12}
            rendu={(x, m) => (
              <>
                <Champ label="Emoji" valeur={x.emoji} onChange={t => m({ emoji: t })} max={8} />
                <Champ label="Titre" valeur={x.titre} onChange={t => m({ titre: t })} max={50} />
                <Champ label="Texte" valeur={x.texte} onChange={t => m({ texte: t })} lignes={3} max={200} />
              </>
            )} />
          <Titre>Une journée type</Titre>
          {champ('titreJournee', 'Titre', undefined, 60)}
          {champ('texteJournee', 'Texte d’introduction', 2, 200)}
          <Liste elements={config.journee} onChange={l => maj('journee', l)} vide={{ heure: '', titre: '', texte: '' }} ajouter="+ Ajouter un moment" max={10}
            rendu={(x, m) => (
              <>
                <Champ label="Heure (ex. 8 h)" valeur={x.heure} onChange={t => m({ heure: t })} max={14} />
                <Champ label="Titre" valeur={x.titre} onChange={t => m({ titre: t })} max={50} />
                <Champ label="Texte" valeur={x.texte} onChange={t => m({ texte: t })} lignes={2} max={180} />
              </>
            )} />
        </>
      );
    case 'activites':
      return (
        <>
          <Titre>Activités</Titre>
          {aide('Les photos fournies sont des exemples libres de droits (Pexels) : remplacez-les par les vôtres.')}
          {champ('titreActivites', 'Titre', undefined, 60)}
          {champ('texteActivites', 'Texte d’introduction', 2, 200)}
          <Liste elements={config.activites} onChange={l => maj('activites', l)} vide={{ titre: '', texte: '', photo: '' }} ajouter="+ Ajouter une activité" max={9}
            rendu={(x, m) => (
              <>
                <Champ label="Titre" valeur={x.titre} onChange={t => m({ titre: t })} max={50} />
                <Champ label="Texte" valeur={x.texte} onChange={t => m({ texte: t })} lignes={2} max={180} />
                <ChampPhoto label="Photo" valeur={x.photo} outils={outils} onChange={v => m({ photo: v })} />
              </>
            )} />
          <Titre>Menu de la semaine</Titre>
          {aide('Écrivez vos vrais plats. Vous pouvez changer les mots « Dîner » et « Souper ». Sans jour écrit, la section n’est pas affichée.')}
          {champ('titreMenu', 'Titre', undefined, 60)}
          {champ('texteMenu', 'Texte d’introduction', 2, 200)}
          {champ('libelleMidi', 'Mot pour le repas du midi', undefined, 30)}
          {champ('libelleSoir', 'Mot pour le repas du soir', undefined, 30)}
          <Liste elements={config.menu} onChange={l => maj('menu', l)} vide={{ jour: '', midi: '', soir: '' }} ajouter="+ Ajouter un jour" max={7}
            rendu={(x, m) => (
              <>
                <Champ label="Jour" valeur={x.jour} onChange={t => m({ jour: t })} max={20} />
                <Champ label="Repas du midi" valeur={x.midi} onChange={t => m({ midi: t })} max={120} />
                <Champ label="Repas du soir" valeur={x.soir} onChange={t => m({ soir: t })} max={120} />
              </>
            )} />
        </>
      );
    case 'equipe':
      return (
        <>
          {aide('Ne publiez une photo que si la personne est d’accord. Sans photo, la première lettre du nom est affichée.')}
          {champ('titreEquipe', 'Titre', undefined, 60)}
          {champ('texteEquipe', 'Texte d’introduction', 2, 200)}
          <Liste elements={config.equipe} onChange={l => maj('equipe', l)} vide={{ nom: '', role: '', texte: '', photo: '' }} ajouter="+ Ajouter une personne" max={8}
            rendu={(x, m) => (
              <>
                <Champ label="Nom" valeur={x.nom} onChange={t => m({ nom: t })} max={60} />
                <Champ label="Rôle" valeur={x.role} onChange={t => m({ role: t })} max={60} />
                <Champ label="Quelques mots" valeur={x.texte} onChange={t => m({ texte: t })} lignes={3} max={200} />
                <ChampPhoto label="Photo (facultative)" valeur={x.photo} outils={outils} onChange={v => m({ photo: v })} />
              </>
            )} />
        </>
      );
    case 'avis':
      return (
        <>
          <Titre>Témoignages</Titre>
          {aide('Les témoignages fournis sont des exemples : remplacez-les par de vrais avis (avec l’accord des personnes) ou supprimez-les.')}
          {champ('titreAvis', 'Titre', undefined, 60)}
          {champ('texteAvis', 'Texte d’introduction', 2, 200)}
          <Liste elements={config.avis} onChange={l => maj('avis', l)} vide={{ citation: '', nom: '', detail: '' }} ajouter="+ Ajouter un témoignage" max={9}
            rendu={(a, mj) => (
              <>
                <Champ label="Témoignage" valeur={a.citation} onChange={t => mj({ citation: t })} lignes={3} max={300} />
                <Champ label="Prénom" valeur={a.nom} onChange={t => mj({ nom: t })} max={40} />
                <Champ label="Précision (ex. Fille d’une résidente)" valeur={a.detail} onChange={t => mj({ detail: t })} max={60} />
              </>
            )} />
          <Titre>Questions fréquentes</Titre>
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
    case 'visite':
      return (
        <>
          {aide('Les demandes de visite arrivent dans la messagerie de votre tableau de bord (MESSAGERIE › Messages via formulaire contact). Les champs avancés se règlent aussi dans l’onglet « Formulaire ».')}
          {champ('titreVisite', 'Titre', 2, 80)}
          {champ('texteVisite', 'Texte d’introduction', 3, 260)}
          {champ('boutonVisite', 'Texte du bouton', undefined, 30)}
          {champ('succesTitre', 'Titre du message de remerciement', undefined, 50)}
          {champ('succesTexte', 'Texte du message de remerciement', 3, 200)}
          <Titre>Choix « Vous cherchez… » (vide = pas de liste)</Titre>
          {listeSimple('relations', 8, 'Choix', 50)}
          <Titre>Choix « Quand ? » (vide = pas de liste)</Titre>
          {listeSimple('moments', 6, 'Choix', 50)}
          {aide('Le choix « Type de logement » du formulaire reprend automatiquement les logements de l’onglet « Logements ».')}
        </>
      );
    case 'infos':
      return (
        <>
          <Titre>Section « Contact et accès »</Titre>
          {aide('Cette section n’est affichée que si au moins une information est écrite (adresse, téléphone, courriel, heures ou liens).')}
          {champ('titreContact', 'Titre', undefined, 60)}
          {champ('texteContact', 'Texte d’introduction (vide = aucun)', 2, 200)}
          {champ('horaires', 'Heures de visite (une ligne par information, 8 maximum)', 5, 400)}
          <Titre>Coordonnées (menu, accueil, contact et bas de page)</Titre>
          {aide('Le téléphone est le plus important : il s’affiche dans le menu et dans la barre « Appeler » du téléphone.')}
          {champ('adresse', 'Adresse', 2, 140)}
          {champ('telephone', 'Téléphone', undefined, 30)}
          {champ('courriel', 'Courriel affiché', undefined, 120)}
          {champ('piedDePage', 'Texte du bas de page', undefined, 120)}
          <Titre>Mention professionnelle (écrite par vous)</Titre>
          {aide('Ex. : un numéro de permis ou toute mention que vous devez afficher. Le template n’écrit rien à votre place. Vide = rien d’affiché.')}
          {champ('mention', 'Texte affiché dans le bas de page', 2, 200)}
          <Titre>Liens « Suivez-nous »</Titre>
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
    case 'confort':
      return (
        <>
          <Titre>Confort de lecture</Titre>
          {aide('Ce site est fait pour être lu facilement. Le bouton « A+ » en haut permet au visiteur d’agrandir le texte (3 tailles). Les apparitions sont très douces et sont coupées automatiquement si le visiteur a demandé « réduire les animations » sur son appareil. Aucun effet ne dépend du défilement : le site reste léger sur téléphone.')}
          {interrupteur('boutonTaille', 'Bouton « A+ » pour agrandir le texte (dans le menu)')}
          {interrupteur('animations', 'Animations activées (désactivez pour tout figer)')}
          {interrupteur('fxApparition', 'Apparition douce des blocs au défilement')}
          <Titre>Téléphone</Titre>
          {interrupteur('barreAppel', 'Barre « Appeler » collée en bas de l’écran (téléphone, si un numéro est écrit)')}
        </>
      );
    case 'menus':
      return (
        <>
          <Titre>Menu du haut</Titre>
          {champ('navAccueil', 'Accueil', undefined, 30)}
          {SECTIONS_RS.map(([id, label]) => (
            <Champ key={id} label={label} valeur={config.nomsMenu[id]} max={30} onChange={v => maj('nomsMenu', { ...config.nomsMenu, [id]: v })} />
          ))}
          {champ('libelleAppeler', 'Mot « Appeler » (boutons et barre du téléphone)', undefined, 40)}
          {champ('libelleTaille', 'Mot « Texte » (info-bulle du bouton A+)', undefined, 40)}
          <Titre>Bas de page</Titre>
          {champ('libelleSuivre', 'Titre de la colonne des liens', undefined, 40)}
          {champ('libelleHoraires', 'Titre des heures de visite', undefined, 40)}
        </>
      );
    case 'style':
    default:
      return (
        <>
          <Titre>Palettes</Titre>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {PALETTES_RS.map(p => (
              <button key={p.nom} type="button" style={{ ...styleBouton, display: 'flex', alignItems: 'center', gap: 8 }}
                onClick={() => { maj('couleurFond', p.fond); maj('couleurFondAlt', p.alt); maj('couleurAccent', p.accent); maj('couleurTexte', p.texte); }}>
                <span style={{ width: 16, height: 16, borderRadius: '50%', background: p.fond, border: `3px solid ${p.accent}` }} />{p.nom}
              </button>
            ))}
          </div>
          <Titre>Couleurs libres</Titre>
          {aide('Gardez un fond clair et un texte foncé pour que tout reste facile à lire. Les boutons choisissent seuls une écriture lisible.')}
          {COULEURS.map(([k, nom]) => (
            <label key={k} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, fontSize: 13, fontWeight: 600 }}>
              {nom}
              <input type="color" value={String(config[k])} onChange={e => maj(k, e.target.value as any)} style={{ width: 46, height: 34, border: '1px solid #ddd', borderRadius: 6, padding: 2, background: '#fff', cursor: 'pointer' }} />
            </label>
          ))}
          <Titre>Police des titres</Titre>
          {(Object.keys(POLICES_RS) as PoliceRs[]).map(k => (
            <label key={k} style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10, fontSize: 14 }}>
              <input type="radio" name="police-residence" checked={config.police === k} onChange={() => maj('police', k)} />
              <span style={{ fontFamily: POLICES_RS[k].famille, fontSize: 18 }}>{POLICES_RS[k].nom}</span>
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

export default function ConfigTemplateResidence({ vendeurId, onSauvegarde }: Props) {
  return (
    <CadreEditeurVitrine<ConfigResidence>
      vendeurId={vendeurId}
      cle="residence"
      nom="votre site de résidence"
      defaut={CONFIG_RESIDENCE_DEFAUT}
      completer={completerResidence}
      onSauvegarde={onSauvegarde}
      onglets={ONGLETS}
      apercu={config => <TemplateResidence config={config} vendeurId={Number(vendeurId)} isPreview />}
      panneau={panneau}
    />
  );
}