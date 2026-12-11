// CHEMIN : src/pages/gestionnaire/ConfigTemplateSerrurier.tsx
// e-Vend Studio — Page config du template « Serrurier 24/7 » (vitrine-serrurier)
// Le contenu est enregistré dans config.serrurier du site.

import { useState } from 'react';
import TemplateSerrurier, { CONFIG_SERRURIER_DEFAUT, PALETTES_SR, POLICES_SR, SECTIONS_SR, completerSerrurier } from '../../templates/TemplateSerrurier';
import type { ConfigSerrurier, PoliceSr, SectionConfig } from '../../templates/TemplateSerrurier';
import CadreEditeurVitrine, { Champ, ChampPhoto, Liste, Titre, styleBouton, styleChamp } from './CadreEditeurVitrine';
import type { OutilsPhoto } from './CadreEditeurVitrine';

const ONGLETS = [
  { id: 'accueil', nom: '🔑 Accueil et urgence' },
  { id: 'sections', nom: '📐 Sections (ordre)' },
  { id: 'effets', nom: '✨ Effets' },
  { id: 'serrure', nom: '🔒 Serrure interactive' },
  { id: 'situations', nom: '🚪 Situations' },
  { id: 'services', nom: '🛠️ Services' },
  { id: 'etapes', nom: '🪜 Étapes' },
  { id: 'zones', nom: '🗺️ Zones et chiffres' },
  { id: 'avis', nom: '⭐ Avis et FAQ' },
  { id: 'contact', nom: '✉️ Contact et horaires' },
  { id: 'infos', nom: '☎️ Coordonnées et liens' },
  { id: 'style', nom: '🎨 Style' },
  { id: 'menus', nom: '🔤 Menus et bas de page' },
];

const COULEURS: [keyof ConfigSerrurier, string][] = [
  ['couleurFond', 'Fond de la page'], ['couleurFondAlt', 'Fond des sections alternées'], ['couleurAccent', 'Accent (laiton : boutons, titres, bandeau)'],
  ['couleurUrgence', 'Urgence (bouton d’appel, pastille)'], ['couleurTexte', 'Texte'],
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
      <Note>Cochez pour afficher une section, et utilisez les flèches pour changer son ordre sur la page d’accueil. Le menu suit le même ordre. Une section sans contenu (ex. aucune zone écrite) n’est pas affichée même si elle est cochée.</Note>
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

type Maj = <K extends keyof ConfigSerrurier>(champ: K, valeur: ConfigSerrurier[K]) => void;

function panneau(onglet: string, config: ConfigSerrurier, maj: Maj, outils: OutilsPhoto) {
  const champ = (cle: keyof ConfigSerrurier, label: string, lignes?: number, max?: number) => (
    <Champ label={label} valeur={String(config[cle] ?? '')} onChange={v => maj(cle, v as any)} lignes={lignes} max={max} />
  );
  const interrupteur = (cle: keyof ConfigSerrurier, label: string) => (
    <label style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10, fontSize: 14 }}>
      <input type="checkbox" checked={!!config[cle]} onChange={e => maj(cle, e.target.checked as any)} />{label}
    </label>
  );
  const aide = (t: string) => <p style={{ fontSize: 12, color: '#666', marginTop: 0 }}>{t}</p>;
  const listeSimple = (cle: 'types' | 'urgences', n: number, nom: string, max: number) => (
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
          {champ('surtitre', 'Petite étiquette au-dessus du titre', undefined, 60)}
          {champ('titre', 'Titre', 2, 90)}
          {champ('texte', 'Texte d’introduction', 4, 320)}
          {champ('boutonPrincipal', 'Bouton d’appel (avec votre numéro : appelle ; sans numéro : mène au formulaire)', undefined, 40)}
          {champ('boutonSecondaire', 'Bouton « voir les services » (vide = aucun)', undefined, 40)}
          <Titre>Pastilles d’urgence</Titre>
          {aide('Le template n’écrit aucune promesse : écrivez seulement ce qui est vrai pour votre entreprise (heures de service, délai). Les textes fournis sont des exemples.')}
          {champ('dispo', 'Pastille rouge (ex. vos heures de service — vide = aucune)', undefined, 40)}
          {champ('rapide', 'Deuxième pastille (ex. un délai — vide = aucune)', undefined, 60)}
          <Titre>Photo de fond de l’accueil (facultative)</Titre>
          {aide('Une photo sombre ou peu chargée donne le meilleur résultat : elle est affichée en fond, atténuée. Utilisez seulement des images dont vous avez les droits. Sans photo, la grande clé dessinée est affichée.')}
          <ChampPhoto label="Photo de fond" valeur={config.photoAccueil} outils={outils} onChange={v => maj('photoAccueil', v)} />
          <Titre>Bandeau qui défile</Titre>
          {champ('bandeau', 'Mots (un par ligne, 8 maximum, vide = pas de bandeau)', 4, 400)}
          <Reinitialiser onConfirmer={() => (Object.keys(CONFIG_SERRURIER_DEFAUT) as (keyof ConfigSerrurier)[]).forEach(k => (maj as any)(k, CONFIG_SERRURIER_DEFAUT[k]))} />
        </>
      );
    case 'sections':
      return <Sections sections={config.sections} onChange={l => maj('sections', l)} />;
    case 'effets':
      return (
        <>
          <Titre>Effets visuels</Titre>
          {aide('Les effets sont allégés pour le téléphone : sur un petit écran, la grande clé ne suit pas le défilement. Le visiteur peut aussi couper les effets avec le bouton en bas de page, et les effets sont coupés automatiquement s’il a demandé « réduire les animations » sur son appareil.')}
          {interrupteur('animations', 'Animations activées (désactivez pour tout figer)')}
          {interrupteur('fxCle', 'Grande clé qui tourne au défilement (ordinateur seulement)')}
          {interrupteur('fxApparition', 'Apparition des blocs au défilement')}
          {interrupteur('fxCompteur', 'Chiffres qui comptent')}
          {interrupteur('fxPulse', 'Pastille et bouton d’appel qui pulsent')}
          {interrupteur('fxBandeau', 'Bandeau qui défile')}
          {interrupteur('fxBoutonCalme', 'Bouton « Effets » en bas de page (le visiteur peut les couper)')}
          {interrupteur('fxCalmeDefaut', 'Effets calmes par défaut (le visiteur peut les réactiver)')}
          <Titre>Téléphone</Titre>
          {interrupteur('barreAppel', 'Barre « Appeler » collée en bas de l’écran (téléphone, si un numéro est écrit)')}
        </>
      );
    case 'serrure':
      return (
        <>
          {aide('Le visiteur glisse la clé : les goupilles s’alignent, puis le pêne se retire. À la fin, un bouton l’invite à vous appeler.')}
          {champ('titreSerrure', 'Titre', 2, 70)}
          {champ('texteSerrure', 'Texte d’introduction', 3, 220)}
          {champ('indiceSerrure', 'Indication sous la glissière', undefined, 40)}
          {champ('texteOuvert', 'Message quand la serrure est ouverte', 2, 120)}
          {champ('boutonOuvert', 'Bouton après l’ouverture', undefined, 40)}
          {champ('boutonRecommencer', 'Bouton « recommencer »', undefined, 30)}
          <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#555', marginBottom: 4 }}>Nombre de goupilles</label>
          <select style={{ ...styleChamp, marginBottom: 12 }} value={config.nbGoupilles} onChange={e => maj('nbGoupilles', Number(e.target.value))}>
            {[4, 5, 6, 7].map(n => <option key={n} value={n}>{n} goupilles</option>)}
          </select>
        </>
      );
    case 'situations':
      return (
        <>
          {aide('Le visiteur choisit sa situation (barré dehors, clé cassée…) : elle est ajoutée à sa demande dans la messagerie. « Type de service » doit être écrit comme dans la liste de l’onglet Contact pour être présélectionné.')}
          {champ('titreSituations', 'Titre', undefined, 60)}
          {champ('texteSituations', 'Texte d’introduction', 2, 200)}
          {champ('boutonSituation', 'Bouton qui mène au formulaire', undefined, 40)}
          <Liste elements={config.situations} onChange={l => maj('situations', l)} vide={{ emoji: '🔑', nom: '', texte: '', service: '' }} ajouter="+ Ajouter une situation" max={8}
            rendu={(x, m) => (
              <>
                <Champ label="Emoji" valeur={x.emoji} onChange={t => m({ emoji: t })} max={8} />
                <Champ label="Situation (ex. Barré dehors)" valeur={x.nom} onChange={t => m({ nom: t })} max={50} />
                <Champ label="Texte" valeur={x.texte} onChange={t => m({ texte: t })} lignes={3} max={240} />
                <Champ label="Type de service associé" valeur={x.service} onChange={t => m({ service: t })} max={60} />
              </>
            )} />
        </>
      );
    case 'services':
      return (
        <>
          {aide('Les photos fournies sont des exemples libres de droits (Pexels) : remplacez-les par les vôtres. Utilisez seulement des images dont vous avez les droits.')}
          {champ('titreServices', 'Titre', undefined, 60)}
          {champ('texteServices', 'Texte d’introduction', 2, 200)}
          <Liste elements={config.services} onChange={l => maj('services', l)} vide={{ emoji: '🔑', titre: '', texte: '', etiquette: '', photo: '' }} ajouter="+ Ajouter un service" max={9}
            rendu={(x, m) => (
              <>
                <Champ label="Emoji" valeur={x.emoji} onChange={t => m({ emoji: t })} max={8} />
                <Champ label="Titre" valeur={x.titre} onChange={t => m({ titre: t })} max={60} />
                <Champ label="Texte" valeur={x.texte} onChange={t => m({ texte: t })} lignes={3} max={200} />
                <Champ label="Étiquette (ex. Urgence — vide = aucune)" valeur={x.etiquette} onChange={t => m({ etiquette: t })} max={24} />
                <ChampPhoto label="Photo" valeur={x.photo} outils={outils} onChange={v => m({ photo: v })} />
              </>
            )} />
        </>
      );
    case 'etapes':
      return (
        <>
          {champ('titreEtapes', 'Titre', undefined, 60)}
          {champ('texteEtapes', 'Texte d’introduction (vide = aucun)', 2, 200)}
          <Liste elements={config.etapes} onChange={l => maj('etapes', l)} vide={{ titre: '', texte: '' }} ajouter="+ Ajouter une étape" max={6}
            rendu={(x, m) => (
              <>
                <Champ label="Titre de l’étape" valeur={x.titre} onChange={t => m({ titre: t })} max={50} />
                <Champ label="Texte" valeur={x.texte} onChange={t => m({ texte: t })} lignes={3} max={180} />
              </>
            )} />
        </>
      );
    case 'zones':
      return (
        <>
          <Titre>Zones desservies</Titre>
          {aide('Le visiteur tape sa ville : si elle correspond à l’une des zones ci-dessous, il voit un message positif ; sinon, on l’invite à vous appeler. Écrivez une ville ou un quartier par ligne. Dans les messages, {ville} est remplacé par ce que le visiteur a tapé.')}
          {champ('titreZones', 'Titre', undefined, 60)}
          {champ('texteZones', 'Texte d’introduction', 2, 200)}
          <Champ label="Villes et quartiers desservis (un par ligne, 40 maximum)" valeur={config.zones.join('\n')} lignes={8} max={1600}
            onChange={v => maj('zones', v.split('\n').map(x => x.trim()).filter(Boolean).slice(0, 40))} />
          {champ('libelleVille', 'Texte du champ « ville »', undefined, 40)}
          {champ('boutonVerifier', 'Bouton « vérifier »', undefined, 30)}
          {champ('texteOui', 'Message si la ville est desservie', 2, 120)}
          {champ('texteNon', 'Message sinon', 2, 120)}
          <Titre>Chiffres clés (jusqu’à 4)</Titre>
          {aide('Les chiffres fournis sont des exemples : remplacez-les par les vôtres ou supprimez-les. Un nombre simple monte en comptant. Sans chiffre, la section n’est pas affichée.')}
          {champ('titreChiffres', 'Titre (vide = aucun)', undefined, 60)}
          <Liste elements={config.chiffres} onChange={l => maj('chiffres', l)} vide={{ valeur: '', nom: '' }} ajouter="+ Ajouter un chiffre" max={4}
            rendu={(x, m) => (
              <>
                <Champ label="Chiffre" valeur={x.valeur} onChange={t => m({ valeur: t })} max={14} />
                <Champ label="Légende" valeur={x.nom} onChange={t => m({ nom: t })} max={40} />
              </>
            )} />
        </>
      );
    case 'avis':
      return (
        <>
          <Titre>Témoignages</Titre>
          {aide('Les témoignages fournis sont des exemples : remplacez-les par de vrais avis (avec l’accord de vos clients) ou supprimez-les.')}
          {champ('titreAvis', 'Titre', undefined, 60)}
          {champ('texteAvis', 'Texte d’introduction', 2, 200)}
          <Liste elements={config.avis} onChange={l => maj('avis', l)} vide={{ citation: '', nom: '', detail: '', note: 5 }} ajouter="+ Ajouter un avis" max={9}
            rendu={(a, mj) => (
              <>
                <Champ label="Avis" valeur={a.citation} onChange={t => mj({ citation: t })} lignes={3} max={300} />
                <Champ label="Nom (ex. Marc)" valeur={a.nom} onChange={t => mj({ nom: t })} max={40} />
                <Champ label="Précision (ex. Porte d’entrée)" valeur={a.detail} onChange={t => mj({ detail: t })} max={50} />
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#555', marginBottom: 4 }}>Note</label>
                <select style={{ ...styleChamp, marginBottom: 12 }} value={a.note} onChange={e => mj({ note: Number(e.target.value) })}>
                  {[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n} étoile{n > 1 ? 's' : ''}</option>)}
                </select>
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
    case 'contact':
      return (
        <>
          {aide('Les demandes arrivent dans la messagerie de votre tableau de bord (MESSAGERIE › Messages via formulaire contact), avec la situation choisie par le visiteur. Les champs du formulaire se règlent aussi dans l’onglet « Formulaire ».')}
          {champ('titreContact', 'Titre', 2, 80)}
          {champ('texteContact', 'Texte d’introduction', 3, 260)}
          {champ('boutonContact', 'Texte du bouton', undefined, 30)}
          {champ('succesTitre', 'Titre du message de remerciement', undefined, 50)}
          {champ('succesTexte', 'Texte du message de remerciement', 3, 200)}
          <Titre>Heures de service</Titre>
          {champ('horaires', 'Une ligne par information (8 maximum, vide = aucune)', 5, 400)}
          <Titre>Types de service proposés dans le formulaire (vide = pas de liste)</Titre>
          {listeSimple('types', 8, 'Type', 50)}
          <Titre>Choix « Quand ? » du formulaire (vide = pas de liste)</Titre>
          {listeSimple('urgences', 5, 'Choix', 40)}
          <Titre>Bouton WhatsApp</Titre>
          {aide('Entrez votre numéro avec l’indicatif (ex. +1 514 555 1234) ou un lien WhatsApp. Vide = aucun bouton.')}
          {champ('whatsapp', 'Numéro ou lien WhatsApp', undefined, 200)}
          {champ('messageWhatsapp', 'Message pré-écrit', 2, 200)}
        </>
      );
    case 'infos':
      return (
        <>
          <Titre>Coordonnées (menu, accueil, contact et bas de page)</Titre>
          {aide('Le téléphone est le plus important : il s’affiche dans le menu, sur le bouton de l’accueil, dans la serrure interactive et dans la barre d’appel du téléphone. Sans numéro, ces boutons mènent au formulaire.')}
          {champ('adresse', 'Adresse', 2, 140)}
          {champ('telephone', 'Téléphone', undefined, 30)}
          {champ('courriel', 'Courriel affiché', undefined, 120)}
          {champ('piedDePage', 'Texte du bas de page', undefined, 120)}
          <Titre>Mention professionnelle (écrite par vous)</Titre>
          {aide('Ex. : votre numéro de licence ou toute mention que vous devez afficher. Le template n’écrit rien à votre place. Vide = rien d’affiché.')}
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
    case 'menus':
      return (
        <>
          <Titre>Menu du haut</Titre>
          {champ('navAccueil', 'Accueil', undefined, 30)}
          {SECTIONS_SR.map(([id, label]) => (
            <Champ key={id} label={label} valeur={config.nomsMenu[id]} max={30} onChange={v => maj('nomsMenu', { ...config.nomsMenu, [id]: v })} />
          ))}
          {champ('libelleAppeler', 'Mot « Appeler » (boutons et barre du téléphone)', undefined, 40)}
          <Titre>Bas de page</Titre>
          {champ('libelleSuivre', 'Titre de la colonne des liens', undefined, 40)}
          {champ('libelleHoraires', 'Titre des heures de service', undefined, 40)}
          {champ('libelleEffets', 'Mot « Effets » du bouton', undefined, 40)}
        </>
      );
    case 'style':
    default:
      return (
        <>
          <Titre>Palettes</Titre>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {PALETTES_SR.map(p => (
              <button key={p.nom} type="button" style={{ ...styleBouton, display: 'flex', alignItems: 'center', gap: 8 }}
                onClick={() => { maj('couleurFond', p.fond); maj('couleurFondAlt', p.alt); maj('couleurAccent', p.accent); maj('couleurUrgence', p.urgence); maj('couleurTexte', p.texte); }}>
                <span style={{ width: 16, height: 16, borderRadius: '50%', background: p.fond, border: `3px solid ${p.accent}` }} />{p.nom}
              </button>
            ))}
          </div>
          <Titre>Couleurs libres</Titre>
          {aide('Fond sombre : choisissez un texte clair. Fond clair : un texte foncé. Les boutons choisissent seuls une écriture lisible.')}
          {COULEURS.map(([k, nom]) => (
            <label key={k} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, fontSize: 13, fontWeight: 600 }}>
              {nom}
              <input type="color" value={String(config[k])} onChange={e => maj(k, e.target.value as any)} style={{ width: 46, height: 34, border: '1px solid #ddd', borderRadius: 6, padding: 2, background: '#fff', cursor: 'pointer' }} />
            </label>
          ))}
          <Titre>Police des titres</Titre>
          {(Object.keys(POLICES_SR) as PoliceSr[]).map(k => (
            <label key={k} style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10, fontSize: 14 }}>
              <input type="radio" name="police-serrurier" checked={config.police === k} onChange={() => maj('police', k)} />
              <span style={{ fontFamily: POLICES_SR[k].famille, fontSize: 18 }}>{POLICES_SR[k].nom}</span>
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

export default function ConfigTemplateSerrurier({ vendeurId, onSauvegarde }: Props) {
  return (
    <CadreEditeurVitrine<ConfigSerrurier>
      vendeurId={vendeurId}
      cle="serrurier"
      nom="votre site de serrurerie"
      defaut={CONFIG_SERRURIER_DEFAUT}
      completer={completerSerrurier}
      onSauvegarde={onSauvegarde}
      onglets={ONGLETS}
      apercu={config => <TemplateSerrurier config={config} vendeurId={Number(vendeurId)} isPreview />}
      panneau={panneau}
    />
  );
}