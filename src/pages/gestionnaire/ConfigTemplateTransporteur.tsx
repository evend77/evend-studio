// CHEMIN : src/pages/gestionnaire/ConfigTemplateTransporteur.tsx
// e-Vend Studio — Page config du template « Transporteur » (vitrine-transporteur)
// Le contenu est enregistré dans config.transporteur du site.
// Ce fichier est autonome : il contient sa propre copie des outils « Sections », « Note » et « Réinitialiser ».

import { useState } from 'react';
import TemplateTransporteur, { CONFIG_TRANSPORTEUR_DEFAUT, POLICES_TR, SECTIONS_TR, completerTransporteur } from '../../templates/TemplateTransporteur';
import type { ConfigTransporteur, PoliceTr, SectionConfig } from '../../templates/TemplateTransporteur';
import CadreEditeurVitrine, { Champ, ChampPhoto, Liste, Titre, styleBouton, styleChamp } from './CadreEditeurVitrine';
import type { OutilsPhoto } from './CadreEditeurVitrine';

const ONGLETS = [
  { id: 'accueil', nom: '🚚 Accueil' },
  { id: 'sections', nom: '📐 Sections (ordre)' },
  { id: 'effets', nom: '✨ Effets' },
  { id: 'services', nom: '📦 Services' },
  { id: 'route', nom: '🛣️ Route (étapes)' },
  { id: 'avantages', nom: '🔶 Avantages' },
  { id: 'departs', nom: '🗓️ Tableau des départs' },
  { id: 'flotte', nom: '🚛 Flotte' },
  { id: 'histoire', nom: '📜 Notre route (histoire)' },
  { id: 'appel', nom: '📣 Bandeau d’appel' },
  { id: 'avis', nom: '⭐ Avis et FAQ' },
  { id: 'contact', nom: '✉️ Contact et horaires' },
  { id: 'infos', nom: '☎️ Coordonnées et liens' },
  { id: 'style', nom: '🎨 Style' },
  { id: 'menus', nom: '🔤 Menus et bas de page' },
];

const PALETTES = [
  { nom: 'Asphalte et jaune', asphalte: '#1d2229', clair: '#2c343d', jaune: '#f5b82e', rouge: '#d9432f', fond: '#f6f4ee', a: '#f6f4ee', b: '#ebe7da' },
  { nom: 'Bleu nuit et orange', asphalte: '#14213d', clair: '#22325a', jaune: '#ff9f1c', rouge: '#e63946', fond: '#f5f7fb', a: '#f5f7fb', b: '#e6ebf5' },
  { nom: 'Graphite et vert', asphalte: '#1f2623', clair: '#2e3834', jaune: '#9bd13b', rouge: '#d9432f', fond: '#f5f7f2', a: '#f5f7f2', b: '#e8ede1' },
  { nom: 'Bordeaux et crème', asphalte: '#3a1420', clair: '#52202f', jaune: '#e8b04a', rouge: '#c0392b', fond: '#faf5ef', a: '#faf5ef', b: '#f1e7da' },
  { nom: 'Rouge et gris', asphalte: '#262626', clair: '#3a3a3a', jaune: '#e03a2f', rouge: '#f5b82e', fond: '#f4f4f2', a: '#f4f4f2', b: '#e7e7e3' },
];

const COULEURS: [keyof ConfigTransporteur, string][] = [
  ['couleurAsphalte', 'Asphalte (accueil, textes, contours)'], ['couleurAsphalteClair', 'Asphalte clair (route, bas de l’accueil)'], ['couleurJaune', 'Jaune (boutons, ligne de route, accents)'], ['couleurRouge', 'Rouge (panneaux, détails)'],
  ['couleurFond', 'Fond de la page'], ['couleurFondA', 'Sections : fond A (une sur deux)'], ['couleurFondB', 'Sections : fond B (l’autre)'],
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
      <Note>Cochez pour afficher une section, et utilisez les flèches pour changer son ordre sur la page d’accueil. Le menu suit le même ordre.</Note>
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

type Maj = <K extends keyof ConfigTransporteur>(champ: K, valeur: ConfigTransporteur[K]) => void;

function panneau(onglet: string, config: ConfigTransporteur, maj: Maj, outils: OutilsPhoto) {
  const champ = (cle: keyof ConfigTransporteur, label: string, lignes?: number, max?: number) => (
    <Champ label={label} valeur={String(config[cle] ?? '')} onChange={v => maj(cle, v as any)} lignes={lignes} max={max} />
  );
  const interrupteur = (cle: keyof ConfigTransporteur, label: string) => (
    <label style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10, fontSize: 14 }}>
      <input type="checkbox" checked={!!config[cle]} onChange={e => maj(cle, e.target.checked as any)} />{label}
    </label>
  );
  const aide = (t: string) => <p style={{ fontSize: 12, color: '#666', marginTop: 0 }}>{t}</p>;
  const listeSimple = (n: number, nom: string, max: number) => (
    <>
      {Array.from({ length: n }).map((_, i) => (
        <Champ key={i} label={`${nom} ${i + 1}`} valeur={config.types[i] || ''} max={max}
          onChange={v => { const a = Array.from({ length: n }).map((__, k) => config.types[k] || ''); a[i] = v; maj('types', a.filter(x => x.trim())); }} />
      ))}
    </>
  );

  switch (onglet) {
    case 'accueil':
      return (
        <>
          <Titre>L’accueil</Titre>
          {champ('nom', 'Nom de l’entreprise (menu et bas de page)', undefined, 50)}
          {champ('surtitre', 'Étiquette jaune au-dessus du titre', undefined, 60)}
          {champ('titre', 'Titre', 3, 100)}
          {champ('texte', 'Texte d’introduction', 4, 320)}
          {champ('boutonPrincipal', 'Bouton principal (mène à la soumission — vide = aucun)', undefined, 40)}
          {champ('boutonSecondaire', 'Bouton « voir les services » (vide = aucun)', undefined, 40)}
          <Titre>Photo de l’accueil</Titre>
          {aide('La photo fournie est un exemple libre de droits (Pexels) : remplacez-la par la vôtre. Utilisez seulement des images dont vous avez les droits. Sans photo, une icône de camion est affichée.')}
          <ChampPhoto label="Photo de l’accueil" valeur={config.photoAccueil} outils={outils} onChange={v => maj('photoAccueil', v)} />
          <Titre>Bandeau qui défile</Titre>
          {champ('bandeau', 'Mots (un par ligne, 8 maximum, vide = pas de bandeau)', 4, 400)}
          <Titre>Chiffres clés (jusqu’à 4)</Titre>
          {aide('Aucun chiffre n’est fourni : ajoutez les vôtres (ex. 15 ans ou 2 500). Un nombre simple monte en comptant. Sans chiffre, la bande n’est pas affichée.')}
          <Liste elements={config.chiffres} onChange={l => maj('chiffres', l)} vide={{ valeur: '', nom: '' }} ajouter="+ Ajouter un chiffre" max={4}
            rendu={(x, m) => (
              <>
                <Champ label="Chiffre" valeur={x.valeur} onChange={t => m({ valeur: t })} max={14} />
                <Champ label="Légende" valeur={x.nom} onChange={t => m({ nom: t })} max={40} />
              </>
            )} />
          <Titre>Bouton WhatsApp flottant</Titre>
          {aide('Entrez votre numéro avec l’indicatif (ex. +1 514 555 1234) ou un lien WhatsApp. Vide = aucun bouton.')}
          {champ('whatsapp', 'Numéro ou lien WhatsApp', undefined, 200)}
          {champ('messageWhatsapp', 'Message pré-écrit', 2, 200)}
          <Reinitialiser onConfirmer={() => (Object.keys(CONFIG_TRANSPORTEUR_DEFAUT) as (keyof ConfigTransporteur)[]).forEach(k => (maj as any)(k, CONFIG_TRANSPORTEUR_DEFAUT[k]))} />
        </>
      );
    case 'sections':
      return <Sections sections={config.sections} onChange={l => maj('sections', l)} />;
    case 'effets':
      return (
        <>
          {aide('Tous les effets se règlent ici. Les visiteurs peuvent aussi les calmer avec le bouton « Effets » de la page, et les personnes qui préfèrent moins de mouvement ne voient aucune animation.')}
          {interrupteur('animations', 'Animations en général (décocher = tout fixe)')}
          {interrupteur('fxCamion', 'Camion qui traverse la route sous l’accueil')}
          {interrupteur('fxPhares', 'Phares qui s’allument autour des gros boutons')}
          {interrupteur('fxRoute', 'Route qui se dessine avec un camion (étapes et histoire)')}
          {interrupteur('fxTableau', 'Lettres du tableau des départs qui basculent')}
          {interrupteur('fxBarre', 'Ligne jaune qui avance dans le menu')}
          {interrupteur('fxCompteur', 'Chiffres clés qui montent')}
          {interrupteur('fxBandeau', 'Bandeau défilant')}
          {interrupteur('fxApparition', 'Apparition des éléments en défilant')}
          {interrupteur('fxBoutonCalme', 'Afficher le bouton « Effets » aux visiteurs')}
          {interrupteur('fxCalmeDefaut', 'Effets calmes par défaut (le visiteur peut les réactiver)')}
        </>
      );
    case 'services':
      return (
        <>
          {champ('titreServices', 'Titre de la section', undefined, 60)}
          {champ('texteServices', 'Texte d’introduction', 2, 200)}
          {aide('Passez la souris sur une carte : les roues tournent. Les photos fournies sont des exemples libres de droits (Pexels) : remplacez-les par les vôtres.')}
          <Liste elements={config.services} onChange={l => maj('services', l)} vide={{ emoji: '🚚', titre: '', texte: '', etiquette: '', photo: '' }} ajouter="+ Ajouter un service" max={9}
            rendu={(s, mj) => (
              <>
                <Champ label="Emoji" valeur={s.emoji} onChange={t => mj({ emoji: t })} max={8} />
                <Champ label="Titre" valeur={s.titre} onChange={t => mj({ titre: t })} max={60} />
                <Champ label="Texte" valeur={s.texte} onChange={t => mj({ texte: t })} lignes={3} max={200} />
                <Champ label="Étiquette sur la photo (vide = aucune)" valeur={s.etiquette} onChange={t => mj({ etiquette: t })} max={24} />
                <ChampPhoto label="Photo" valeur={s.photo} outils={outils} onChange={v => mj({ photo: v })} />
              </>
            )} />
        </>
      );
    case 'route':
      return (
        <>
          {champ('titreRoute', 'Titre de la section', undefined, 60)}
          {champ('texteRoute', 'Texte d’introduction', 2, 200)}
          {aide('Les étapes sont placées sur une route qui se dessine pendant que le visiteur défile. 6 étapes maximum.')}
          <Liste elements={config.etapes} onChange={l => maj('etapes', l)} vide={{ titre: '', texte: '' }} ajouter="+ Ajouter une étape" max={6}
            rendu={(e, mj) => (
              <>
                <Champ label="Titre" valeur={e.titre} onChange={t => mj({ titre: t })} max={60} />
                <Champ label="Texte" valeur={e.texte} onChange={t => mj({ texte: t })} lignes={3} max={200} />
              </>
            )} />
        </>
      );
    case 'avantages':
      return (
        <>
          {champ('titreAvantages', 'Titre de la section', undefined, 60)}
          {champ('texteAvantages', 'Texte d’introduction', 2, 200)}
          {aide('Chaque avantage est présenté sur un panneau routier (losange, rond, carré ou triangle). Écrivez seulement ce qui est vrai pour votre entreprise : le template n’écrit aucune promesse.')}
          <Liste elements={config.avantages} onChange={l => maj('avantages', l)} vide={{ emoji: '🚚', titre: '', texte: '' }} ajouter="+ Ajouter un avantage" max={8}
            rendu={(a, mj) => (
              <>
                <Champ label="Emoji dans le panneau" valeur={a.emoji} onChange={t => mj({ emoji: t })} max={8} />
                <Champ label="Titre" valeur={a.titre} onChange={t => mj({ titre: t })} max={60} />
                <Champ label="Texte" valeur={a.texte} onChange={t => mj({ texte: t })} lignes={3} max={200} />
              </>
            )} />
        </>
      );
    case 'departs':
      return (
        <>
          {champ('titreDeparts', 'Titre de la section', undefined, 60)}
          {champ('texteDeparts', 'Texte d’introduction', 2, 200)}
          {champ('noteDeparts', 'Note sous le tableau (vide = aucune)', 2, 200)}
          {champ('boutonDepart', 'Texte du bouton de chaque ligne (vide = aucun bouton)', undefined, 40)}
          <Titre>Titres des colonnes</Titre>
          {champ('colDepart', 'Colonne 1', undefined, 14)}
          {champ('colDestination', 'Colonne 2', undefined, 14)}
          {champ('colJour', 'Colonne 3', undefined, 8)}
          {champ('colHeure', 'Colonne 4', undefined, 8)}
          <Titre>Les départs (12 maximum)</Titre>
          {aide('Les lettres du tableau basculent quand il apparaît. Le bouton d’une ligne remplit le formulaire de soumission avec ce trajet. Longueurs maximales : départ et destination 14 lettres, jour 8, heure 5 (ex. 08:00). Le tableau est entièrement rédigé par vous : aucun horaire n’est inventé.')}
          <Liste elements={config.departs} onChange={l => maj('departs', l)} vide={{ depart: '', destination: '', jour: '', heure: '' }} ajouter="+ Ajouter un départ" max={12}
            rendu={(x, mj) => (
              <>
                <Champ label="Départ" valeur={x.depart} onChange={t => mj({ depart: t })} max={14} />
                <Champ label="Destination" valeur={x.destination} onChange={t => mj({ destination: t })} max={14} />
                <Champ label="Jour (ex. Lundi)" valeur={x.jour} onChange={t => mj({ jour: t })} max={8} />
                <Champ label="Heure (ex. 08:00)" valeur={x.heure} onChange={t => mj({ heure: t })} max={5} />
              </>
            )} />
        </>
      );
    case 'flotte':
      return (
        <>
          {champ('titreFlotte', 'Titre de la section', undefined, 60)}
          {champ('texteFlotte', 'Texte d’introduction', 2, 200)}
          {aide('Les véhicules fournis sont des exemples : remplacez-les par les vôtres. Le template n’écrit aucune capacité ni aucune caractéristique.')}
          <Liste elements={config.vehicules} onChange={l => maj('vehicules', l)} vide={{ nom: '', type: '', texte: '', photo: '' }} ajouter="+ Ajouter un véhicule" max={8}
            rendu={(v, mj) => (
              <>
                <Champ label="Nom" valeur={v.nom} onChange={t => mj({ nom: t })} max={60} />
                <Champ label="Étiquette (ex. Longue distance)" valeur={v.type} onChange={t => mj({ type: t })} max={30} />
                <Champ label="Texte" valeur={v.texte} onChange={t => mj({ texte: t })} lignes={3} max={200} />
                <ChampPhoto label="Photo" valeur={v.photo} outils={outils} onChange={t => mj({ photo: t })} />
              </>
            )} />
        </>
      );
    case 'histoire':
      return (
        <>
          {champ('titreHistoire', 'Titre de la section', undefined, 60)}
          {champ('texteHistoire', 'Texte d’introduction', 2, 200)}
          {aide('Racontez l’évolution de votre entreprise : chaque jalon est une étape de la route. Un camion avance sur la route pendant que le visiteur défile. 12 jalons maximum. Les trois jalons fournis sont des exemples à remplacer.')}
          <Liste elements={config.jalons} onChange={l => maj('jalons', l)} vide={{ annee: '', titre: '', texte: '', photo: '' }} ajouter="+ Ajouter un jalon" max={12}
            rendu={(j, mj) => (
              <>
                <Champ label="Année ou date (ex. 2008 — vide = un numéro)" valeur={j.annee} onChange={t => mj({ annee: t })} max={12} />
                <Champ label="Titre" valeur={j.titre} onChange={t => mj({ titre: t })} max={60} />
                <Champ label="Texte" valeur={j.texte} onChange={t => mj({ texte: t })} lignes={4} max={300} />
                <ChampPhoto label="Photo (facultative)" valeur={j.photo} outils={outils} onChange={t => mj({ photo: t })} />
              </>
            )} />
        </>
      );
    case 'appel':
      return (
        <>
          {aide('Bandeau sur une grande photo, avec un bouton vers la soumission et votre téléphone s’il est écrit dans « Coordonnées ».')}
          {champ('titreAppel', 'Titre', 2, 90)}
          {champ('texteAppel', 'Texte', 3, 260)}
          {champ('boutonAppel', 'Texte du bouton (vide = aucun)', undefined, 40)}
          <ChampPhoto label="Photo du fond" valeur={config.photoAppel} outils={outils} onChange={v => maj('photoAppel', v)} />
        </>
      );
    case 'avis':
      return (
        <>
          <Titre>Témoignages</Titre>
          {champ('titreAvis', 'Titre', undefined, 60)}
          {champ('texteAvis', 'Texte d’introduction', 2, 200)}
          {aide('Les avis fournis sont des exemples : remplacez-les par ceux de vrais clients (avec leur accord) ou supprimez-les.')}
          <Liste elements={config.avis} onChange={l => maj('avis', l)} vide={{ citation: '', nom: '', detail: '', note: 5 }} ajouter="+ Ajouter un avis" max={9}
            rendu={(a, mj) => (
              <>
                <Champ label="Avis" valeur={a.citation} onChange={t => mj({ citation: t })} lignes={3} max={300} />
                <Champ label="Nom (ex. Marc)" valeur={a.nom} onChange={t => mj({ nom: t })} max={40} />
                <Champ label="Précision (ex. Livraison)" valeur={a.detail} onChange={t => mj({ detail: t })} max={50} />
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
          {aide('Les demandes arrivent dans la messagerie de votre tableau de bord, avec le service, le départ, la destination, la marchandise, le poids ou volume, la date souhaitée et le trajet choisi dans le tableau des départs.')}
          {champ('titreContact', 'Titre', undefined, 60)}
          {champ('texteContact', 'Texte d’introduction', 3, 260)}
          {champ('boutonContact', 'Texte du bouton', undefined, 30)}
          {champ('succesTitre', 'Titre du message de remerciement', undefined, 50)}
          {champ('succesTexte', 'Texte du message de remerciement', 3, 200)}
          <Titre>Heures d’ouverture</Titre>
          {champ('horaires', 'Une ligne par information (8 maximum, vide = aucune)', 5, 400)}
          {champ('zone', 'Zone de service (vide = aucune)', 2, 200)}
          <Titre>Types de service proposés dans le formulaire (vide = pas de liste)</Titre>
          {listeSimple(8, 'Type', 50)}
        </>
      );
    case 'infos':
      return (
        <>
          <Titre>Coordonnées (menu, appel, contact et bas de page)</Titre>
          {aide('Le téléphone s’affiche dans le menu, dans le bandeau d’appel et dans le bas de page. Le courriel et les liens s’affichent sous l’accueil.')}
          {champ('adresse', 'Adresse', 2, 140)}
          {champ('telephone', 'Téléphone', undefined, 30)}
          {champ('courriel', 'Courriel affiché', undefined, 120)}
          {champ('piedDePage', 'Texte du bas de page', undefined, 120)}
          <Titre>Mention professionnelle (écrite par vous)</Titre>
          {aide('Ex. : vos numéros de permis ou toute mention que vous devez afficher. Le template n’écrit rien à votre place. Vide = rien d’affiché.')}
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
    case 'menus':
      return (
        <>
          <Titre>Menu du haut</Titre>
          {champ('navAccueil', 'Accueil', undefined, 30)}
          {SECTIONS_TR.map(([id, nom]) => (
            <Champ key={id} label={`Section « ${nom} »`} valeur={config.nomsMenu[id]} max={30} onChange={v => maj('nomsMenu', { ...config.nomsMenu, [id]: v })} />
          ))}
          <Titre>Bas de page</Titre>
          {champ('libelleSuivre', 'Titre de la colonne des liens', undefined, 40)}
          {champ('libelleHoraires', 'Titre des heures d’ouverture', undefined, 40)}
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
                onClick={() => { maj('couleurAsphalte', p.asphalte); maj('couleurAsphalteClair', p.clair); maj('couleurJaune', p.jaune); maj('couleurRouge', p.rouge); maj('couleurFond', p.fond); maj('couleurFondA', p.a); maj('couleurFondB', p.b); }}>
                <span style={{ width: 16, height: 16, borderRadius: 4, background: p.asphalte, border: `3px solid ${p.jaune}` }} />{p.nom}
              </button>
            ))}
          </div>
          <Titre>Couleurs libres</Titre>
          {aide('Les sections claires alternent entre les fonds A et B. Choisissez des couleurs claires pour A et B : une couleur trop foncée est éclaircie automatiquement pour que les textes restent lisibles. Les sections « Avantages », « Départs » et « Bandeau d’appel » utilisent l’asphalte.')}
          {COULEURS.map(([k, nom]) => (
            <label key={k} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, fontSize: 13, fontWeight: 600 }}>
              {nom}
              <input type="color" value={String(config[k])} onChange={e => maj(k, e.target.value as any)} style={{ width: 46, height: 34, border: '1px solid #ddd', borderRadius: 6, padding: 2, background: '#fff', cursor: 'pointer' }} />
            </label>
          ))}
          <Titre>Police des titres</Titre>
          {(Object.keys(POLICES_TR) as PoliceTr[]).map(k => (
            <label key={k} style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10, fontSize: 14 }}>
              <input type="radio" name="police-transporteur" checked={config.police === k} onChange={() => maj('police', k)} />
              <span style={{ fontFamily: POLICES_TR[k].famille, fontSize: 18 }}>{POLICES_TR[k].nom}</span>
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

export default function ConfigTemplateTransporteur({ vendeurId, onSauvegarde }: Props) {
  return (
    <CadreEditeurVitrine<ConfigTransporteur>
      vendeurId={vendeurId}
      cle="transporteur"
      nom="votre site de transport"
      defaut={CONFIG_TRANSPORTEUR_DEFAUT}
      completer={completerTransporteur}
      onSauvegarde={onSauvegarde}
      onglets={ONGLETS}
      apercu={config => <TemplateTransporteur config={config} vendeurId={Number(vendeurId)} isPreview />}
      panneau={panneau}
    />
  );
}