// CHEMIN : src/pages/gestionnaire/ConfigTemplatePlombier.tsx
// e-Vend Studio — Page config du template « Plombier » (vitrine-plombier)
// Le contenu est enregistré dans config.plombier du site.

import { useState } from 'react';
import TemplatePlombier, { CONFIG_PLOMBIER_DEFAUT, POLICES_PL, SECTIONS_PL, completerPlombier } from '../../templates/TemplatePlombier';
import type { ConfigPlombier, PolicePl, SectionConfig } from '../../templates/TemplatePlombier';
import CadreEditeurVitrine, { Champ, ChampPhoto, Liste, Titre, styleBouton, styleChamp } from './CadreEditeurVitrine';
import type { OutilsPhoto } from './CadreEditeurVitrine';

const ONGLETS = [
  { id: 'accueil', nom: '💧 Accueil et urgence' },
  { id: 'sections', nom: '📐 Sections (ordre)' },
  { id: 'effets', nom: '✨ Effets' },
  { id: 'services', nom: '🔧 Services' },
  { id: 'maison', nom: '🏠 Maison en coupe' },
  { id: 'diag', nom: '🧭 Manomètre (problèmes)' },
  { id: 'projets', nom: '📸 Réalisations' },
  { id: 'valve', nom: '🚰 Valve' },
  { id: 'etapes', nom: '🪜 Étapes' },
  { id: 'equipe', nom: '👥 Équipe' },
  { id: 'avis', nom: '⭐ Avis et FAQ' },
  { id: 'contact', nom: '✉️ Contact et horaires' },
  { id: 'infos', nom: '☎️ Coordonnées et liens' },
  { id: 'style', nom: '🎨 Style' },
  { id: 'menus', nom: '🔤 Menus et bas de page' },
];

const PALETTES = [
  { nom: 'Eau et cuivre', eau: '#1f8fe0', cuivre: '#c8773a', fond: '#f3f9fd', nuit: '#0f2a44', tuyau: '#2b8be0', haut: '#2f9ae6', bas: '#0f2a44', a: '#e8f4fc', b: '#fbeee2' },
  { nom: 'Turquoise', eau: '#12a3a3', cuivre: '#d98a3d', fond: '#f2fafa', nuit: '#0c3438', tuyau: '#17b0b0', haut: '#1fb7b7', bas: '#0c3438', a: '#e6f6f6', b: '#fcf0e2' },
  { nom: 'Marine et rouge', eau: '#2b62c4', cuivre: '#d4543a', fond: '#f4f7fc', nuit: '#0e1f45', tuyau: '#3a73d6', haut: '#3b78d9', bas: '#0e1f45', a: '#e8eefa', b: '#fbe9e4' },
  { nom: 'Vert eau', eau: '#2a9d6f', cuivre: '#c98532', fond: '#f3faf6', nuit: '#12342a', tuyau: '#33b07c', haut: '#38b783', bas: '#12342a', a: '#e6f6ee', b: '#fbf0e0' },
  { nom: 'Ardoise', eau: '#3f7fb5', cuivre: '#b8774a', fond: '#f5f7f9', nuit: '#1f2a33', tuyau: '#4f8fc4', haut: '#5a96c8', bas: '#1f2a33', a: '#eaf0f5', b: '#f6ebe2' },
];

const COULEURS: [keyof ConfigPlombier, string][] = [
  ['couleurEau', 'Eau (boutons, eau qui coule, accents)'], ['couleurCuivre', 'Cuivre (tuyaux, pastilles, ombres)'], ['couleurFond', 'Fond de la page'], ['couleurNuit', 'Bleu nuit (textes, contours, bandeau)'],
  ['couleurTuyau', 'Tuyaux rétro de chaque côté de l’accueil'], ['couleurAccueilHaut', 'Fond de l’accueil : couleur du haut'], ['couleurAccueilBas', 'Fond de l’accueil : couleur du bas'], ['couleurFondA', 'Sections : fond A (une sur deux)'], ['couleurFondB', 'Sections : fond B (l’autre)'],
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

type Maj = <K extends keyof ConfigPlombier>(champ: K, valeur: ConfigPlombier[K]) => void;

function panneau(onglet: string, config: ConfigPlombier, maj: Maj, outils: OutilsPhoto) {
  const champ = (cle: keyof ConfigPlombier, label: string, lignes?: number, max?: number) => (
    <Champ label={label} valeur={String(config[cle] ?? '')} onChange={v => maj(cle, v as any)} lignes={lignes} max={max} />
  );
  const interrupteur = (cle: keyof ConfigPlombier, label: string) => (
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
          {champ('boutonPrincipal', 'Bouton principal (mène au contact — vide = aucun)', undefined, 40)}
          {champ('boutonSecondaire', 'Bouton « voir les services » (vide = aucun)', undefined, 40)}
          <Titre>Photo de l’accueil</Titre>
          {aide('La photo fournie est un exemple libre de droits (Pexels) : remplacez-la par la vôtre. Utilisez seulement des images dont vous avez les droits. Sans photo, une icône de robinet est affichée.')}
          <ChampPhoto label="Photo de l’accueil" valeur={config.photoAccueil} outils={outils} onChange={v => maj('photoAccueil', v)} />
          <Titre>Pastille « Une urgence ? »</Titre>
          {aide('Si vous écrivez un numéro dans « Coordonnées », il s’affiche ici. Sinon, un bouton mène au formulaire. Le template n’écrit aucune promesse (aucun « 24 h sur 24 ») : écrivez seulement ce qui est vrai.')}
          {champ('urgenceTitre', 'Titre de la pastille', undefined, 40)}
          {champ('urgenceTexte', 'Texte sous le titre (vide = aucun)', 3, 140)}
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
          <Reinitialiser onConfirmer={() => (Object.keys(CONFIG_PLOMBIER_DEFAUT) as (keyof ConfigPlombier)[]).forEach(k => (maj as any)(k, CONFIG_PLOMBIER_DEFAUT[k]))} />
        </>
      );
    case 'sections':
      return <Sections sections={config.sections} onChange={l => maj('sections', l)} />;
    case 'menus':
      return (
        <>
          <Titre>Menu du haut</Titre>
          {champ('navAccueil', 'Accueil', undefined, 30)}
          {SECTIONS_PL.map(([id, nom]) => (
            <Champ key={id} label={`Section « ${nom} »`} valeur={config.nomsMenu[id]} max={30} onChange={v => maj('nomsMenu', { ...config.nomsMenu, [id]: v })} />
          ))}
          <Titre>Bas de page</Titre>
          {champ('libelleSuivre', 'Titre de la colonne des liens', undefined, 40)}
          {champ('libelleHoraires', 'Titre des heures d’ouverture', undefined, 40)}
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
          <Titre>Plomberie</Titre>
          {interrupteur('fxEau', 'L’eau coule dans les tuyaux (cadre, séparateurs, maison, valve)')}
          {interrupteur('fxGoutte', 'Un robinet goutte sur le bouton principal')}
          {interrupteur('fxTuyaux', 'Tuyaux rétro de chaque côté de l’accueil (bulles et eau qui coule)')}
          {interrupteur('fxBulles', 'Des bulles montent dans le cadre de l’accueil')}
          {interrupteur('fxJauge', 'Le tuyau du menu se remplit quand on défile la page')}
          {interrupteur('fxBandeau', 'Le bandeau défile')}
          {interrupteur('fxCompteur', 'Les chiffres clés comptent jusqu’à leur valeur')}
        </>
      );
    case 'services':
      return (
        <>
          {champ('titreServices', 'Titre', undefined, 60)}
          {champ('texteServices', 'Texte d’introduction', 3, 260)}
          {aide('Les services fournis sont des exemples : écrivez les vôtres. Au survol, la carte se remplit d’eau. Les photos fournies sont libres de droits (Pexels) : remplacez-les par les vôtres.')}
          <Liste elements={config.services} onChange={l => maj('services', l)} vide={{ emoji: '🔧', titre: '', texte: '', etiquette: '', photo: '' }} ajouter="+ Ajouter un service" max={9}
            rendu={(s, mj) => (
              <>
                <Champ label="Emoji" valeur={s.emoji} onChange={v => mj({ emoji: v })} max={4} />
                <Champ label="Titre" valeur={s.titre} onChange={v => mj({ titre: v })} max={60} />
                <Champ label="Texte" valeur={s.texte} onChange={v => mj({ texte: v })} lignes={3} max={200} />
                <Champ label="Étiquette (vide = aucune)" valeur={s.etiquette} onChange={v => mj({ etiquette: v })} max={24} />
                <ChampPhoto label="Photo (vide = emoji sur fond de couleur)" valeur={s.photo} outils={outils} onChange={v => mj({ photo: v })} />
              </>
            )} />
        </>
      );
    case 'maison':
      return (
        <>
          {aide('Le visiteur touche une pièce de la maison dessinée : l’eau suit les tuyaux de cette pièce et il voit vos services. Les 4 pièces suivent le dessin dans cet ordre : 1) Cuisine, 2) Salle de bain, 3) Sous-sol, 4) Extérieur. Vous pouvez changer leur nom et leur texte. Le conseil est écrit par vous (vide = aucun conseil affiché) : le template ne donne aucun conseil technique.')}
          {champ('titreMaison', 'Titre', undefined, 60)}
          {champ('texteMaison', 'Texte d’introduction', 3, 260)}
          {champ('boutonMaison', 'Bouton sous la fiche (ouvre le formulaire avec la pièce — vide = aucun)', undefined, 60)}
          <Liste elements={config.pieces} onChange={l => maj('pieces', l)} vide={{ nom: '', emoji: '', texte: '', services: '', conseil: '' }} ajouter="+ Ajouter une pièce" max={4}
            rendu={(p, mj) => (
              <>
                <Champ label="Nom de la pièce" valeur={p.nom} onChange={v => mj({ nom: v })} max={40} />
                <Champ label="Emoji" valeur={p.emoji} onChange={v => mj({ emoji: v })} max={4} />
                <Champ label="Texte" valeur={p.texte} onChange={v => mj({ texte: v })} lignes={3} max={200} />
                <Champ label="Services dans cette pièce (une ligne par service, 8 maximum)" valeur={p.services} onChange={v => mj({ services: v })} lignes={4} max={500} />
                <Champ label="Votre conseil (vide = aucun)" valeur={p.conseil} onChange={v => mj({ conseil: v })} lignes={3} max={300} />
              </>
            )} />
        </>
      );
    case 'diag':
      return (
        <>
          {aide('Le visiteur choisit son problème : l’aiguille du manomètre se place sur le niveau que vous avez choisi pour ce problème. Les niveaux sont votre jugement de plombier, pas celui du template. Le conseil est écrit par vous (vide = aucun conseil affiché).')}
          {champ('titreDiag', 'Titre', undefined, 60)}
          {champ('texteDiag', 'Texte d’introduction', 3, 260)}
          {champ('boutonDiag', 'Bouton (envoie le problème dans le formulaire — vide = aucun)', undefined, 40)}
          <Titre>Noms des 3 niveaux</Titre>
          <Champ label="Niveau 1 — le plus pressant (côté rouge)" valeur={config.niveaux[0] || ''} onChange={v => maj('niveaux', [v, config.niveaux[1], config.niveaux[2]])} max={30} />
          <Champ label="Niveau 2 — intermédiaire (côté cuivre)" valeur={config.niveaux[1] || ''} onChange={v => maj('niveaux', [config.niveaux[0], v, config.niveaux[2]])} max={30} />
          <Champ label="Niveau 3 — peut attendre (côté bleu)" valeur={config.niveaux[2] || ''} onChange={v => maj('niveaux', [config.niveaux[0], config.niveaux[1], v])} max={30} />
          <Titre>Problèmes proposés</Titre>
          <Liste elements={config.problemes} onChange={l => maj('problemes', l)} vide={{ emoji: '💧', nom: '', niveau: 1, conseil: '' }} ajouter="+ Ajouter un problème" max={10}
            rendu={(p, mj) => (
              <>
                <Champ label="Emoji" valeur={p.emoji} onChange={v => mj({ emoji: v })} max={4} />
                <Champ label="Nom du problème" valeur={p.nom} onChange={v => mj({ nom: v })} max={50} />
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#555', marginBottom: 4 }}>Niveau</label>
                <select style={{ ...styleChamp, marginBottom: 12 }} value={p.niveau} onChange={e => mj({ niveau: Number(e.target.value) })}>
                  {[0, 1, 2].map(n => <option key={n} value={n}>{n + 1} — {config.niveaux[n]}</option>)}
                </select>
                <Champ label="Votre conseil (vide = aucun)" valeur={p.conseil} onChange={v => mj({ conseil: v })} lignes={3} max={300} />
              </>
            )} />
        </>
      );
    case 'projets':
      return (
        <>
          {champ('titreProjets', 'Titre', undefined, 60)}
          {champ('texteProjets', 'Texte d’introduction', 3, 260)}
          {aide('Les photos fournies sont des exemples libres de droits (Pexels) : remplacez-les par vos vrais chantiers, avec l’accord des clients. Ajoutez une photo « avant » pour afficher un curseur avant / après. Si au moins deux catégories sont écrites, des filtres apparaissent.')}
          <Liste elements={config.projets} onChange={l => maj('projets', l)} vide={{ titre: '', categorie: '', texte: '', photo: '', photoAvant: '' }} ajouter="+ Ajouter une réalisation" max={12}
            rendu={(p, mj) => (
              <>
                <Champ label="Titre" valeur={p.titre} onChange={v => mj({ titre: v })} max={60} />
                <Champ label="Catégorie (sert aux filtres)" valeur={p.categorie} onChange={v => mj({ categorie: v })} max={24} />
                <Champ label="Texte (vide = aucun)" valeur={p.texte} onChange={v => mj({ texte: v })} lignes={2} max={200} />
                <ChampPhoto label="Photo (après)" valeur={p.photo} outils={outils} onChange={v => mj({ photo: v })} />
                <ChampPhoto label="Photo « avant » (facultative)" valeur={p.photoAvant} outils={outils} onChange={v => mj({ photoAvant: v })} />
              </>
            )} />
        </>
      );
    case 'valve':
      return (
        <>
          {aide('Une grosse valve que le visiteur tourne : l’eau se met à couler dans le tuyau et le bouton apparaît.')}
          {champ('titreValve', 'Titre', undefined, 60)}
          {champ('texteValveFerme', 'Texte quand la valve est fermée', 2, 160)}
          {champ('texteValveOuvert', 'Texte quand la valve est ouverte', 2, 160)}
          {champ('boutonValve', 'Bouton qui apparaît (mène au contact — vide = aucun)', undefined, 40)}
        </>
      );
    case 'etapes':
      return (
        <>
          {champ('titreEtapes', 'Titre', undefined, 60)}
          {champ('texteEtapes', 'Texte d’introduction', 2, 200)}
          <Liste elements={config.etapes} onChange={l => maj('etapes', l)} vide={{ titre: '', texte: '' }} ajouter="+ Ajouter une étape" max={6}
            rendu={(e, mj) => (
              <>
                <Champ label="Titre" valeur={e.titre} onChange={t => mj({ titre: t })} max={50} />
                <Champ label="Texte" valeur={e.texte} onChange={t => mj({ texte: t })} lignes={3} max={180} />
              </>
            )} />
        </>
      );
    case 'equipe':
      return (
        <>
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
          {champ('titreAvis', 'Titre des avis', undefined, 60)}
          {champ('texteAvis', 'Texte d’introduction', 2, 200)}
          {aide('Les avis fournis sont des exemples : remplacez-les par ceux de vrais clients (avec leur accord) ou supprimez-les.')}
          <Liste elements={config.avis} onChange={l => maj('avis', l)} vide={{ citation: '', nom: '', detail: '', note: 5 }} ajouter="+ Ajouter un avis" max={9}
            rendu={(a, mj) => (
              <>
                <Champ label="Avis" valeur={a.citation} onChange={t => mj({ citation: t })} lignes={3} max={300} />
                <Champ label="Nom (ex. Marc)" valeur={a.nom} onChange={t => mj({ nom: t })} max={40} />
                <Champ label="Précision (ex. Salle de bain)" valeur={a.detail} onChange={t => mj({ detail: t })} max={50} />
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
          {aide('Les demandes arrivent dans la messagerie de votre tableau de bord, avec la pièce de la maison ou le problème du manomètre si le visiteur est passé par ces sections.')}
          {champ('titreContact', 'Titre', undefined, 60)}
          {champ('texteContact', 'Texte d’introduction', 3, 260)}
          {champ('boutonContact', 'Texte du bouton', undefined, 30)}
          {champ('succesTitre', 'Titre du message de remerciement', undefined, 50)}
          {champ('succesTexte', 'Texte du message de remerciement', 3, 200)}
          <Titre>Heures d’ouverture</Titre>
          {champ('horaires', 'Une ligne par information (8 maximum, vide = aucune)', 5, 400)}
          {champ('zone', 'Zone de service (vide = aucune)', 2, 200)}
          <Titre>Types de service proposés dans le formulaire (vide = pas de liste)</Titre>
          {listeSimple('types', 8, 'Type', 50)}
          <Titre>Choix « Quand ? » du formulaire (vide = pas de liste)</Titre>
          {listeSimple('urgences', 5, 'Choix', 40)}
          <Titre>Bouton WhatsApp flottant</Titre>
          {aide('Entrez votre numéro avec l’indicatif (ex. +1 514 555 1234) ou un lien WhatsApp. Vide = aucun bouton.')}
          {champ('whatsapp', 'Numéro ou lien WhatsApp', undefined, 200)}
          {champ('messageWhatsapp', 'Message pré-écrit', 2, 200)}
        </>
      );
    case 'infos':
      return (
        <>
          <Titre>Coordonnées (menu, accueil, contact et bas de page)</Titre>
          {aide('Le téléphone s’affiche dans le menu et dans la pastille « Une urgence ? ». Le courriel et les liens s’affichent sous la pastille.')}
          {champ('adresse', 'Adresse', 2, 140)}
          {champ('telephone', 'Téléphone', undefined, 30)}
          {champ('courriel', 'Courriel affiché', undefined, 120)}
          {champ('piedDePage', 'Texte du bas de page', undefined, 120)}
          <Titre>Mention professionnelle (écrite par vous)</Titre>
          {aide('Ex. : votre numéro de licence ou toute mention que vous devez afficher. Le template n’écrit rien à votre place. Vide = rien d’affiché.')}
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
                onClick={() => { maj('couleurEau', p.eau); maj('couleurCuivre', p.cuivre); maj('couleurFond', p.fond); maj('couleurNuit', p.nuit); maj('couleurTuyau', p.tuyau); maj('couleurAccueilHaut', p.haut); maj('couleurAccueilBas', p.bas); maj('couleurFondA', p.a); maj('couleurFondB', p.b); }}>
                <span style={{ width: 16, height: 16, borderRadius: '50%', background: p.eau, border: `3px solid ${p.cuivre}` }} />{p.nom}
              </button>
            ))}
          </div>
          <Titre>Couleurs libres</Titre>
          {aide('Les sections alternent entre les fonds A et B. Choisissez des couleurs claires pour A et B : une couleur trop foncée est éclaircie automatiquement pour que les textes restent lisibles. Le fond de l’accueil est un dégradé du haut vers le bas.')}
          {COULEURS.map(([k, nom]) => (
            <label key={k} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, fontSize: 13, fontWeight: 600 }}>
              {nom}
              <input type="color" value={String(config[k])} onChange={e => maj(k, e.target.value as any)} style={{ width: 46, height: 34, border: '1px solid #ddd', borderRadius: 6, padding: 2, background: '#fff', cursor: 'pointer' }} />
            </label>
          ))}
          <Titre>Police des titres</Titre>
          {(Object.keys(POLICES_PL) as PolicePl[]).map(k => (
            <label key={k} style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10, fontSize: 14 }}>
              <input type="radio" name="police-plombier" checked={config.police === k} onChange={() => maj('police', k)} />
              <span style={{ fontFamily: POLICES_PL[k].famille, fontSize: 18 }}>{POLICES_PL[k].nom}</span>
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

export default function ConfigTemplatePlombier({ vendeurId, onSauvegarde }: Props) {
  return (
    <CadreEditeurVitrine<ConfigPlombier>
      vendeurId={vendeurId}
      cle="plombier"
      nom="votre site de plomberie"
      defaut={CONFIG_PLOMBIER_DEFAUT}
      completer={completerPlombier}
      onSauvegarde={onSauvegarde}
      onglets={ONGLETS}
      apercu={config => <TemplatePlombier config={config} vendeurId={Number(vendeurId)} isPreview />}
      panneau={panneau}
    />
  );
}