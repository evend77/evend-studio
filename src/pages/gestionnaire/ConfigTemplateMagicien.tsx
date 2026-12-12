// CHEMIN : src/pages/gestionnaire/ConfigTemplateMagicien.tsx
// e-Vend Studio — Page config du template « Magicien / Artiste de scène » (vitrine-magicien)
// Le contenu est enregistré dans config.magicien du site.

import { useState } from 'react';
import TemplateMagicien, { CONFIG_MAGICIEN_DEFAUT, PALETTES_MG, POLICES_MG, SECTIONS_MG, completerMagicien } from '../../templates/TemplateMagicien';
import type { ConfigMagicien, PoliceMg, SectionConfig } from '../../templates/TemplateMagicien';
import CadreEditeurVitrine, { Champ, ChampPhoto, Liste, Titre, styleBouton } from './CadreEditeurVitrine';
import type { OutilsPhoto } from './CadreEditeurVitrine';

const ONGLETS = [
  { id: 'accueil', nom: '🕯️ Accueil et flamme' },
  { id: 'sections', nom: '📐 Sections (ordre)' },
  { id: 'spectacle', nom: '🎩 Le spectacle' },
  { id: 'carte', nom: '🃏 Jeu de cartes' },
  { id: 'apropos', nom: '👤 À propos' },
  { id: 'evenements', nom: '🥂 Événements' },
  { id: 'galerie', nom: '🖼️ Galerie et vidéo' },
  { id: 'avis', nom: '💬 Témoignages et FAQ' },
  { id: 'reserver', nom: '📅 Réservation' },
  { id: 'infos', nom: '☎️ Contact et liens' },
  { id: 'effets', nom: '✨ Effets' },
  { id: 'style', nom: '🎨 Style' },
  { id: 'menus', nom: '🔤 Menus et bas de page' },
];

const COULEURS: [keyof ConfigMagicien, string][] = [
  ['couleurFond', 'Fond de la page'], ['couleurFondAlt', 'Fond des sections alternées'], ['couleurAccent', 'Accent (boutons, titres secondaires)'], ['couleurTexte', 'Texte'],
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
      <Note>Cochez pour afficher une section, et utilisez les flèches pour changer son ordre sur la page. Le menu suit le même ordre. Une section sans contenu (ex. aucune vidéo) n’est pas affichée même si elle est cochée.</Note>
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

type Maj = <K extends keyof ConfigMagicien>(champ: K, valeur: ConfigMagicien[K]) => void;

function panneau(onglet: string, config: ConfigMagicien, maj: Maj, outils: OutilsPhoto) {
  const champ = (cle: keyof ConfigMagicien, label: string, lignes?: number, max?: number) => (
    <Champ label={label} valeur={String(config[cle] ?? '')} onChange={v => maj(cle, v as any)} lignes={lignes} max={max} />
  );
  const interrupteur = (cle: keyof ConfigMagicien, label: string) => (
    <label style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10, fontSize: 14 }}>
      <input type="checkbox" checked={!!config[cle]} onChange={e => maj(cle, e.target.checked as any)} />{label}
    </label>
  );
  const aide = (t: string) => <p style={{ fontSize: 12, color: '#666', marginTop: 0 }}>{t}</p>;
  const choixListe = (cle: 'moments' | 'points', n: number, nom: string, max: number) => (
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
          {aide('Au-dessus de la page, une flamme de bougie réaliste : le visiteur la touche pour l’allumer (elle s’allume seule après quelques secondes). Le nom et le titre apparaissent avec la lumière.')}
          {champ('surtitre', 'Étiquette (ex. Magicien, Mentaliste, Humoriste)', undefined, 40)}
          {champ('nom', 'Nom de l’artiste (grand titre, menu et bas de page)', undefined, 50)}
          {champ('titre', 'Phrase d’accroche', 2, 80)}
          {champ('texte', 'Texte d’introduction', 4, 320)}
          {champ('indice', 'Petit texte sous la flamme (avant l’allumage)', undefined, 50)}
          {champ('boutonPrincipal', 'Bouton principal (mène à la réservation)', undefined, 40)}
          {champ('boutonSecondaire', 'Bouton secondaire (mène au spectacle ; vide = aucun)', undefined, 40)}
          <Titre>Vidéo de flamme (facultatif)</Titre>
          {aide('Si vous trouvez une vidéo de flamme libre de droits, collez ici son adresse (https://… se terminant par .mp4 ou .webm). Choisissez une vidéo sur fond noir : elle remplace la flamme calculée. Sans adresse valide, la flamme calculée est utilisée. Attention : une vidéo est plus lourde sur téléphone.')}
          {champ('videoFlamme', 'Adresse de la vidéo (.mp4 ou .webm)', undefined, 400)}
          <Reinitialiser onConfirmer={() => (Object.keys(CONFIG_MAGICIEN_DEFAUT) as (keyof ConfigMagicien)[]).forEach(k => (maj as any)(k, CONFIG_MAGICIEN_DEFAUT[k]))} />
        </>
      );
    case 'sections':
      return <Sections sections={config.sections} onChange={l => maj('sections', l)} />;
    case 'spectacle':
      return (
        <>
          {aide('Les numéros fournis sont des exemples : gardez seulement ce que vous proposez vraiment.')}
          {champ('titreSpectacle', 'Titre', undefined, 60)}
          {champ('texteSpectacle', 'Texte d’introduction', 2, 200)}
          <Liste elements={config.numeros} onChange={l => maj('numeros', l)} vide={{ emoji: '✨', titre: '', texte: '' }} ajouter="+ Ajouter un numéro" max={9}
            rendu={(x, m) => (
              <>
                <Champ label="Emoji" valeur={x.emoji} onChange={t => m({ emoji: t })} max={8} />
                <Champ label="Titre" valeur={x.titre} onChange={t => m({ titre: t })} max={50} />
                <Champ label="Texte" valeur={x.texte} onChange={t => m({ texte: t })} lignes={3} max={200} />
              </>
            )} />
        </>
      );
    case 'carte':
      return (
        <>
          {aide('Un petit jeu : le visiteur touche l’une de 3 cartes face cachée, elle se retourne et affiche l’une des 3 cartes ci-dessous (au hasard). Pour ne pas du tout l’afficher, décochez-le dans « Sections (ordre) ».')}
          {champ('titreCarte', 'Titre', undefined, 60)}
          {champ('texteCarte', 'Texte d’introduction', 2, 200)}
          {champ('messageCarte', 'Message après le choix', undefined, 80)}
          {champ('boutonRejouer', 'Bouton « Rejouer »', undefined, 30)}
          {champ('boutonApresCarte', 'Bouton qui mène à la réservation', undefined, 40)}
          <Titre>Les 3 cartes possibles (ex. A♠, K♥, Q♦)</Titre>
          {[0, 1, 2].map(i => (
            <Champ key={i} label={`Carte ${i + 1}`} valeur={config.facesCartes[i] || ''} max={6}
              onChange={v => { const a = [0, 1, 2].map(k => config.facesCartes[k] || ''); a[i] = v; maj('facesCartes', a); }} />
          ))}
        </>
      );
    case 'apropos':
      return (
        <>
          {champ('titreApropos', 'Titre', undefined, 60)}
          {champ('texteApropos', 'Votre histoire', 6, 900)}
          <ChampPhoto label="Portrait (facultatif)" valeur={config.photoPortrait} outils={outils} onChange={v => maj('photoPortrait', v)} />
          {aide('La photo fournie est un exemple libre de droits (Pexels) : remplacez-la par la vôtre.')}
          <Titre>Points forts (6 maximum, écrivez seulement ce qui est vrai)</Titre>
          {choixListe('points', 6, 'Point', 60)}
        </>
      );
    case 'evenements':
      return (
        <>
          {aide('Quand le visiteur clique sur un événement, il est amené au formulaire et le choix est ajouté à sa demande. Le choix « Type d’événement » du formulaire reprend aussi cette liste.')}
          {champ('titreEvenements', 'Titre', undefined, 60)}
          {champ('texteEvenements', 'Texte d’introduction', 2, 200)}
          <Liste elements={config.evenements} onChange={l => maj('evenements', l)} vide={{ emoji: '🎉', nom: '', texte: '' }} ajouter="+ Ajouter un événement" max={8}
            rendu={(x, m) => (
              <>
                <Champ label="Emoji" valeur={x.emoji} onChange={t => m({ emoji: t })} max={8} />
                <Champ label="Nom" valeur={x.nom} onChange={t => m({ nom: t })} max={50} />
                <Champ label="Texte" valeur={x.texte} onChange={t => m({ texte: t })} lignes={2} max={160} />
              </>
            )} />
        </>
      );
    case 'galerie':
      return (
        <>
          <Titre>Galerie</Titre>
          {aide('Les photos fournies sont des exemples libres de droits (Pexels) : remplacez-les par les vôtres. Utilisez seulement des images dont vous avez les droits, et ne publiez la photo d’une personne qu’avec son accord.')}
          {champ('titreGalerie', 'Titre', undefined, 60)}
          {champ('texteGalerie', 'Texte d’introduction', 2, 200)}
          <Liste elements={config.galerie} onChange={l => maj('galerie', l)} vide={{ photo: '', legende: '' }} ajouter="+ Ajouter une photo" max={12}
            rendu={(x, m) => (
              <>
                <ChampPhoto label="Photo" valeur={x.photo} outils={outils} onChange={v => m({ photo: v })} />
                <Champ label="Description courte (pour les personnes qui ne voient pas l’image)" valeur={x.legende} onChange={t => m({ legende: t })} max={80} />
              </>
            )} />
          <Titre>Vidéo du spectacle</Titre>
          {aide('Collez l’adresse d’une vidéo YouTube ou Vimeo. Elle ne se charge que lorsque le visiteur clique (le site reste léger). Sans adresse valide, la section n’est pas affichée.')}
          {champ('titreVideo', 'Titre', undefined, 60)}
          {champ('texteVideo', 'Texte d’introduction', 2, 200)}
          {champ('lienVideo', 'Adresse YouTube ou Vimeo', undefined, 300)}
          {champ('boutonVideo', 'Texte du bouton de lecture', undefined, 40)}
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
                <Champ label="Précision (ex. Mariage)" valeur={a.detail} onChange={t => mj({ detail: t })} max={60} />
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
    case 'reserver':
      return (
        <>
          {aide('Les demandes de réservation arrivent dans la messagerie de votre tableau de bord (MESSAGERIE › Messages via formulaire contact). Les champs avancés se règlent aussi dans l’onglet « Formulaire ».')}
          {champ('titreReserver', 'Titre', 2, 80)}
          {champ('texteReserver', 'Texte d’introduction', 3, 260)}
          {champ('boutonReserver', 'Texte du bouton d’envoi', undefined, 30)}
          {champ('succesTitre', 'Titre du message de remerciement', undefined, 50)}
          {champ('succesTexte', 'Texte du message de remerciement', 3, 200)}
          <Titre>Choix « Moment de la journée » (vide = pas de liste)</Titre>
          {choixListe('moments', 6, 'Choix', 50)}
        </>
      );
    case 'infos':
      return (
        <>
          <Titre>Section « Contact »</Titre>
          {aide('Cette section n’est affichée que si au moins une information est écrite (région, téléphone, courriel ou liens).')}
          {champ('titreContact', 'Titre', undefined, 60)}
          {champ('texteContact', 'Texte d’introduction (vide = aucun)', 2, 200)}
          {champ('zone', 'Région où vous vous déplacez (texte libre)', 2, 200)}
          {champ('telephone', 'Téléphone', undefined, 30)}
          {champ('courriel', 'Courriel affiché', undefined, 120)}
          {champ('piedDePage', 'Texte du bas de page', undefined, 120)}
          <Titre>Mention professionnelle (écrite par vous)</Titre>
          {aide('Ex. : une assurance, un permis ou toute mention que vous devez afficher. Le template n’écrit rien à votre place. Vide = rien d’affiché.')}
          {champ('mention', 'Texte affiché dans le bas de page', 2, 200)}
          <Titre>Liens « Suivez-moi »</Titre>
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
    case 'effets':
      return (
        <>
          <Titre>Effets de la page</Titre>
          {aide('La flamme est calculée dans l’appareil du visiteur (jamais sur votre serveur). Elle est petite, s’arrête quand elle n’est plus visible et laisse place à une lueur fixe si l’appareil est économe, ne gère pas WebGL ou demande de « réduire les animations ». Aucun effet ne dépend du défilement.')}
          {interrupteur('animations', 'Animations activées (désactivez pour tout figer)')}
          {interrupteur('fxFlamme', 'Flamme animée à l’accueil (sinon : lueur fixe)')}
          {interrupteur('fxFlammeMobile', 'Flamme animée aussi sur téléphone (décochez pour une lueur fixe sur mobile)')}
          {interrupteur('fxApparition', 'Apparition douce des blocs au défilement')}
          {interrupteur('fxProjecteur', 'Faisceau de projecteur qui suit la souris (ordinateur seulement)')}
          <Titre>Visiteur</Titre>
          {interrupteur('fxBoutonCalme', 'Bouton « Effets : actifs / calmes » dans le bas de page')}
          {interrupteur('fxCalmeDefaut', 'Effets calmes par défaut (le visiteur peut les rallumer)')}
          <Titre>Téléphone</Titre>
          {interrupteur('barreMobile', 'Barre « Réserver » (et téléphone) collée en bas de l’écran')}
        </>
      );
    case 'menus':
      return (
        <>
          <Titre>Menu du haut</Titre>
          {champ('navAccueil', 'Accueil', undefined, 30)}
          {SECTIONS_MG.map(([id, label]) => (
            <Champ key={id} label={label} valeur={config.nomsMenu[id]} max={30} onChange={v => maj('nomsMenu', { ...config.nomsMenu, [id]: v })} />
          ))}
          {champ('libelleReserver', 'Mot « Réserver » (menu et barre du téléphone)', undefined, 40)}
          {champ('libelleAppeler', 'Mot « Appeler » (info-bulle du bouton téléphone)', undefined, 40)}
          <Titre>Bas de page</Titre>
          {champ('libelleSuivre', 'Titre de la colonne des liens', undefined, 40)}
          {champ('libelleEffets', 'Mot « Effets » (bouton du bas de page)', undefined, 40)}
        </>
      );
    case 'style':
    default:
      return (
        <>
          <Titre>Palettes</Titre>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {PALETTES_MG.map(p => (
              <button key={p.nom} type="button" style={{ ...styleBouton, display: 'flex', alignItems: 'center', gap: 8 }}
                onClick={() => { maj('couleurFond', p.fond); maj('couleurFondAlt', p.alt); maj('couleurAccent', p.accent); maj('couleurTexte', p.texte); }}>
                <span style={{ width: 16, height: 16, borderRadius: '50%', background: p.fond, border: `3px solid ${p.accent}` }} />{p.nom}
              </button>
            ))}
          </div>
          <Titre>Couleurs libres</Titre>
          {aide('Gardez un fond très sombre : la flamme y est lumineuse (elle se mélange à la lumière). Un fond clair l’efface.')}
          {COULEURS.map(([k, nom]) => (
            <label key={k} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, fontSize: 13, fontWeight: 600 }}>
              {nom}
              <input type="color" value={String(config[k])} onChange={e => maj(k, e.target.value as any)} style={{ width: 46, height: 34, border: '1px solid #ddd', borderRadius: 6, padding: 2, background: '#fff', cursor: 'pointer' }} />
            </label>
          ))}
          <Titre>Police des titres</Titre>
          {(Object.keys(POLICES_MG) as PoliceMg[]).map(k => (
            <label key={k} style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10, fontSize: 14 }}>
              <input type="radio" name="police-magicien" checked={config.police === k} onChange={() => maj('police', k)} />
              <span style={{ fontFamily: POLICES_MG[k].famille, fontSize: 18 }}>{POLICES_MG[k].nom}</span>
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

export default function ConfigTemplateMagicien({ vendeurId, onSauvegarde }: Props) {
  return (
    <CadreEditeurVitrine<ConfigMagicien>
      vendeurId={vendeurId}
      cle="magicien"
      nom="votre site de magicien"
      defaut={CONFIG_MAGICIEN_DEFAUT}
      completer={completerMagicien}
      onSauvegarde={onSauvegarde}
      onglets={ONGLETS}
      apercu={config => <TemplateMagicien config={config} vendeurId={Number(vendeurId)} isPreview />}
      panneau={panneau}
    />
  );
}