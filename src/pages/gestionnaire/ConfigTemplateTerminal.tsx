// CHEMIN : src/pages/gestionnaire/ConfigTemplateTerminal.tsx
// e-Vend Studio — Page config du template « Terminal » (vitrine-terminal)
// Le contenu est enregistré dans config.terminal du site.

import TemplateTerminal, { CONFIG_TERMINAL_DEFAUT, POLICES_TERMINAL, SECTIONS_TERMINAL, completerTerminal } from '../../templates/TemplateTerminal';
import type { ConfigTerminal, PoliceTerminal } from '../../templates/TemplateTerminal';
import CadreEditeurVitrine, { Champ, ChampPhoto, Liste, Titre, styleBouton, styleChamp } from './CadreEditeurVitrine';
import type { OutilsPhoto } from './CadreEditeurVitrine';

const ONGLETS = [
  { id: 'accueil', nom: '💻 Accueil et terminal' },
  { id: 'effets', nom: '✨ Effets' },
  { id: 'services', nom: '🛠 Services' },
  { id: 'projets', nom: '📁 Projets' },
  { id: 'methode', nom: '🔀 Processus et outils' },
  { id: 'forfaits', nom: '💰 Forfaits' },
  { id: 'avis', nom: '💬 Avis et blogue' },
  { id: 'equipe', nom: '👥 Équipe et chiffres' },
  { id: 'contact', nom: '✉️ Contact' },
  { id: 'infos', nom: '📍 Coordonnées et liens' },
  { id: 'style', nom: '🎨 Thème' },
];

// Thèmes de couleurs : ils changent tout le site d'un seul clic
const THEMES = [
  { nom: 'Vert terminal', fond: '#030a05', surface: '#08140c', texte: '#d6f5dc', accent: '#3dff7a', accent2: '#ffd166' },
  { nom: 'Bleu', fond: '#040a14', surface: '#09162a', texte: '#dbe9ff', accent: '#4da3ff', accent2: '#7cf3ff' },
  { nom: 'Rose', fond: '#10040b', surface: '#1e0813', texte: '#ffe1ef', accent: '#ff4fa3', accent2: '#7df0ff' },
  { nom: 'Orange', fond: '#0e0703', surface: '#1b0f06', texte: '#ffe8cf', accent: '#ff9f1c', accent2: '#ffd166' },
  { nom: 'Violet', fond: '#08050f', surface: '#130b22', texte: '#ece1ff', accent: '#a77bff', accent2: '#ff8fd8' },
  { nom: 'Rouge', fond: '#0d0405', surface: '#1a0809', texte: '#ffe3e3', accent: '#ff4d4d', accent2: '#ffd166' },
];

const COULEURS: [keyof ConfigTerminal, string][] = [
  ['couleurFond', 'Fond de la page'], ['couleurSurface', 'Fond des sections et des cartes'], ['couleurTexte', 'Texte'],
  ['couleurAccent', 'Accent (pluie de code, boutons, lueurs)'], ['couleurAccent2', 'Second accent (invite, chaînes de texte du code)'],
];

type Maj = <K extends keyof ConfigTerminal>(champ: K, valeur: ConfigTerminal[K]) => void;

const styleSelect = { ...styleChamp, marginBottom: 12 } as const;

function panneau(onglet: string, config: ConfigTerminal, maj: Maj, outils: OutilsPhoto) {
  const champ = (cle: keyof ConfigTerminal, label: string, lignes?: number, max?: number) => (
    <Champ label={label} valeur={String(config[cle] ?? '')} onChange={v => maj(cle, v as any)} lignes={lignes} max={max} />
  );
  const sectionActive = (id: string) => {
    const s = SECTIONS_TERMINAL.find(x => x[0] === id);
    if (!s) return null;
    return (
      <label style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 14, fontSize: 14 }}>
        <input type="checkbox" checked={config.sections[s[0]]} onChange={e => maj('sections', { ...config.sections, [s[0]]: e.target.checked })} />Afficher la section « {s[1]} »
      </label>
    );
  };
  const interrupteur = (cle: keyof ConfigTerminal, label: string) => (
    <label style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10, fontSize: 14 }}>
      <input type="checkbox" checked={!!config[cle]} onChange={e => maj(cle, e.target.checked as any)} />{label}
    </label>
  );
  const curseur = (cle: keyof ConfigTerminal, label: string, mini: number, maxi: number, pas: number, unite: string) => (
    <label style={{ display: 'block', marginBottom: 14, fontSize: 13, fontWeight: 600, color: '#444' }}>
      <span style={{ display: 'flex', justifyContent: 'space-between', gap: 10, marginBottom: 4 }}>
        <span>{label}</span><span style={{ fontVariantNumeric: 'tabular-nums' }}>{String(config[cle])} {unite}</span>
      </span>
      <input type="range" min={mini} max={maxi} step={pas} value={Number(config[cle])} onChange={e => maj(cle, Number(e.target.value) as any)} style={{ width: '100%' }} />
    </label>
  );
  const vitesse = (cle: 'fxPluieVitesse' | 'fxTerminalVitesse' | 'fxDechiffreVitesse', label: string) => (
    <>
      <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#555', marginBottom: 4 }}>{label}</label>
      <select style={styleSelect} value={config[cle]} onChange={e => maj(cle, e.target.value as any)}>
        <option value="lente">Lente</option><option value="normale">Normale</option><option value="rapide">Rapide</option>
      </select>
    </>
  );
  const aide = (t: string) => <p style={{ fontSize: 12, color: '#666', marginTop: 0 }}>{t}</p>;

  switch (onglet) {
    case 'accueil':
      return (
        <>
          <Titre>L’écran d’accueil</Titre>
          {champ('nom', 'Nom de l’entreprise (menu et bas de page)', undefined, 50)}
          {champ('surtitre', 'Ligne au-dessus du titre', undefined, 100)}
          {champ('titre', 'Grand titre (il se déchiffre à l’arrivée)', 3, 90)}
          {champ('intro', 'Texte d’introduction', 4, 320)}
          {champ('boutonPrincipal', 'Bouton principal (vide = aucun)', undefined, 40)}
          {champ('boutonSecondaire', 'Bouton secondaire (vide = aucun)', undefined, 40)}
          <Titre>Le terminal</Titre>
          {aide('Le terminal tape ces lignes tout seul à l’arrivée. Ensuite, le visiteur peut y taper des commandes (aide, services, projets, forfaits, contact…) ou toucher les boutons de commandes. Les réponses viennent de vos autres onglets.')}
          {champ('terminalTitre', 'Titre de la fenêtre (ex. dev@atelier: ~/accueil)', undefined, 50)}
          {champ('terminalInvite', 'Invite de commande (ex. dev@atelier:~$)', undefined, 24)}
          <Liste elements={config.terminalLignes} onChange={l => maj('terminalLignes', l)} vide={{ type: 'sortie' as const, texte: '' }} ajouter="+ Ajouter une ligne" max={14}
            rendu={(l, m) => (
              <>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#555', marginBottom: 4 }}>Type de ligne</label>
                <select style={styleSelect} value={l.type} onChange={ev => m({ type: ev.target.value === 'cmd' ? 'cmd' : 'sortie' })}>
                  <option value="cmd">Commande tapée (avec l’invite)</option><option value="sortie">Réponse affichée</option>
                </select>
                <Champ label="Texte (commencez par ✓ pour une ligne de succès)" valeur={l.texte} onChange={t => m({ texte: t })} max={90} />
              </>
            )} />
        </>
      );
    case 'effets':
      return (
        <>
          <Titre>Réglage général</Titre>
          {aide('Tout est réglable ici. Le visiteur peut aussi tout calmer avec le bouton « effets », et les effets s’arrêtent seuls pour les personnes qui ont demandé moins d’animations sur leur appareil.')}
          {interrupteur('animations', 'Animations (si décoché : image fixe, sans mouvement)')}
          {interrupteur('fxBoutonCalme', 'Montrer le bouton « effets » aux visiteurs')}
          {interrupteur('fxCalmeDefaut', 'Démarrer en mode calme (les visiteurs peuvent réactiver les effets)')}
          {interrupteur('fxApparition', 'Les blocs apparaissent doucement au défilement')}

          <Titre>Pluie de code</Titre>
          {interrupteur('fxPluie', 'Activer la pluie de code derrière l’accueil')}
          {curseur('fxPluieForce', 'Visibilité de la pluie', 0, 100, 5, '%')}
          {curseur('fxPluieDensite', 'Nombre de colonnes (densité)', 10, 100, 5, '%')}
          {vitesse('fxPluieVitesse', 'Vitesse de la pluie')}
          {interrupteur('fxPluieCurseur', 'La pluie s’écarte et s’illumine sous la souris (ordinateur)')}
          {champ('fxPluieMots', 'Mots qui tombent dans la pluie (séparés par des virgules)', 2, 300)}
          {aide('Ajoutez vos langages et vos outils : React, Python, Docker… Les mots tombent lettre par lettre, en colonne.')}

          <Titre>Terminal</Titre>
          {interrupteur('fxTerminalAuto', 'Le terminal tape ses lignes tout seul à l’arrivée')}
          {vitesse('fxTerminalVitesse', 'Vitesse de frappe')}

          <Titre>Titres qui se déchiffrent</Titre>
          {interrupteur('fxDechiffre', 'Les titres se déchiffrent (symboles qui deviennent des lettres)')}
          {vitesse('fxDechiffreVitesse', 'Vitesse du déchiffrement')}
          {interrupteur('fxLueur', 'Lueur autour des titres et des chiffres')}
          {curseur('fxLueurForce', 'Force de la lueur', 0, 100, 5, '%')}
        </>
      );
    case 'services':
      return (
        <>
          {sectionActive('services')}
          {champ('titreServices', 'Titre', undefined, 60)}
          {champ('texteServices', 'Texte d’introduction', 2, 220)}
          <Liste elements={config.services} onChange={l => maj('services', l)} vide={{ emoji: '💡', titre: '', texte: '', tags: '' }} ajouter="+ Ajouter un service" max={8}
            rendu={(s, m) => (
              <>
                <Champ label="Emoji" valeur={s.emoji} onChange={t => m({ emoji: t })} max={8} />
                <Champ label="Titre du service" valeur={s.titre} onChange={t => m({ titre: t })} max={60} />
                <Champ label="Description" valeur={s.texte} onChange={t => m({ texte: t })} lignes={3} max={220} />
                <Champ label="Technologies (séparées par des virgules)" valeur={s.tags} onChange={t => m({ tags: t })} max={120} />
              </>
            )} />
        </>
      );
    case 'projets':
      return (
        <>
          {sectionActive('projets')}
          {champ('titreProjets', 'Titre', undefined, 60)}
          {champ('texteProjets', 'Texte d’introduction (les 3 projets fournis sont des exemples inventés)', 2, 220)}
          {aide('Pour l’extrait de code : les symboles < et > ne sont pas conservés à l’enregistrement (protection). Évitez-les.')}
          <Liste elements={config.projets} onChange={l => maj('projets', l)} vide={{ titre: '', client: '', texte: '', resultat: '', tags: '', code: '', photo: '', lien: '' }} ajouter="+ Ajouter un projet" max={9}
            rendu={(p, m) => (
              <>
                <Champ label="Titre du projet" valeur={p.titre} onChange={t => m({ titre: t })} max={70} />
                <Champ label="Client" valeur={p.client} onChange={t => m({ client: t })} max={60} />
                <Champ label="Description" valeur={p.texte} onChange={t => m({ texte: t })} lignes={3} max={260} />
                <Champ label="Résultat (ex. 40 % moins d’appels)" valeur={p.resultat} onChange={t => m({ resultat: t })} max={60} />
                <Champ label="Technologies (séparées par des virgules)" valeur={p.tags} onChange={t => m({ tags: t })} max={120} />
                <ChampPhoto label="Capture d’écran (remplace l’extrait de code)" valeur={p.photo} outils={outils} onChange={v => m({ photo: v })} />
                <Champ label="Extrait de code (affiché en couleur, 16 lignes maximum)" valeur={p.code} onChange={t => m({ code: t })} lignes={6} max={700} />
                <Champ label="Lien « Voir le projet » (adresse web, vide = aucun)" valeur={p.lien} onChange={t => m({ lien: t })} max={300} />
              </>
            )} />
        </>
      );
    case 'methode':
      return (
        <>
          {sectionActive('processus')}
          {champ('titreProcessus', 'Titre du processus', undefined, 60)}
          {champ('texteProcessus', 'Texte d’introduction', 2, 220)}
          <Liste elements={config.etapes} onChange={l => maj('etapes', l)} vide={{ titre: '', texte: '', duree: '' }} ajouter="+ Ajouter une étape" max={8}
            rendu={(e, m) => (
              <>
                <Champ label="Étape (ex. Conception)" valeur={e.titre} onChange={t => m({ titre: t })} max={50} />
                <Champ label="Description" valeur={e.texte} onChange={t => m({ texte: t })} lignes={3} max={220} />
                <Champ label="Durée (ex. 1 à 2 semaines)" valeur={e.duree} onChange={t => m({ duree: t })} max={30} />
              </>
            )} />
          <Titre>Technologies</Titre>
          {sectionActive('technologies')}
          {champ('titreTech', 'Titre des technologies', undefined, 60)}
          {champ('texteTech', 'Texte d’introduction', 2, 220)}
          <Liste elements={config.techs} onChange={l => maj('techs', l)} vide={{ categorie: '', items: '' }} ajouter="+ Ajouter un groupe" max={8}
            rendu={(t, m) => (
              <>
                <Champ label="Groupe (ex. Interface)" valeur={t.categorie} onChange={v => m({ categorie: v })} max={40} />
                <Champ label="Technologies (séparées par des virgules)" valeur={t.items} onChange={v => m({ items: v })} max={200} />
              </>
            )} />
        </>
      );
    case 'forfaits':
      return (
        <>
          {sectionActive('forfaits')}
          {champ('titreForfaits', 'Titre', undefined, 60)}
          {champ('texteForfaits', 'Texte d’introduction', 2, 220)}
          {champ('boutonForfait', 'Texte du bouton des forfaits (vide = aucun)', undefined, 40)}
          {champ('noteForfaits', 'Note sous les forfaits (vide = aucune)', undefined, 120)}
          {aide('Jusqu’à 4 forfaits. Sans lien, le bouton amène au formulaire de contact. Les 3 forfaits fournis sont des exemples : remplacez les prix par les vôtres.')}
          <Liste elements={config.forfaits} onChange={l => maj('forfaits', l)} vide={{ nom: '', prix: '', detail: '', texte: '', inclus: '', etiquette: '', vedette: false, lien: '' }} ajouter="+ Ajouter un forfait" max={4}
            rendu={(f, m) => (
              <>
                <Champ label="Nom du forfait" valeur={f.nom} onChange={t => m({ nom: t })} max={40} />
                <Champ label="Prix affiché (ex. 2 900 $ ou Sur devis)" valeur={f.prix} onChange={t => m({ prix: t })} max={24} />
                <Champ label="Précision (ex. projet unique)" valeur={f.detail} onChange={t => m({ detail: t })} max={40} />
                <Champ label="Description" valeur={f.texte} onChange={t => m({ texte: t })} lignes={2} max={160} />
                <Champ label="Ce qui est inclus (une ligne par élément, 8 maximum)" valeur={f.inclus} onChange={t => m({ inclus: t })} lignes={5} max={800} />
                <label style={{ display: 'flex', gap: 10, alignItems: 'center', margin: '0 0 10px', fontSize: 14 }}>
                  <input type="checkbox" checked={f.vedette} onChange={e => m({ vedette: e.target.checked })} />Mettre ce forfait en vedette (cadre lumineux)
                </label>
                <Champ label="Ruban (ex. Populaire, vide = aucun)" valeur={f.etiquette} onChange={t => m({ etiquette: t })} max={20} />
                <Champ label="Lien du bouton (adresse web, vide = formulaire de contact)" valeur={f.lien} onChange={t => m({ lien: t })} max={300} />
              </>
            )} />
        </>
      );
    case 'avis':
      return (
        <>
          {sectionActive('temoignages')}
          {champ('titreAvis', 'Titre des témoignages', undefined, 60)}
          {champ('texteAvis', 'Texte d’introduction (les 3 avis fournis sont des exemples inventés)', 2, 220)}
          <Liste elements={config.avis} onChange={l => maj('avis', l)} vide={{ citation: '', nom: '', role: '' }} ajouter="+ Ajouter un témoignage" max={9}
            rendu={(a, m) => (
              <>
                <Champ label="Citation" valeur={a.citation} onChange={t => m({ citation: t })} lignes={3} max={260} />
                <Champ label="Nom" valeur={a.nom} onChange={t => m({ nom: t })} max={50} />
                <Champ label="Fonction et entreprise" valeur={a.role} onChange={t => m({ role: t })} max={70} />
              </>
            )} />
          <Titre>Blogue</Titre>
          {sectionActive('blogue')}
          {champ('titreBlogue', 'Titre du blogue', undefined, 60)}
          {champ('texteBlogue', 'Texte d’introduction (les 3 articles fournis sont des exemples)', 2, 220)}
          <Liste elements={config.articles} onChange={l => maj('articles', l)} vide={{ etiquette: '', date: '', duree: '', titre: '', extrait: '', lien: '' }} ajouter="+ Ajouter un article" max={9}
            rendu={(a, m) => (
              <>
                <Champ label="Étiquette (ex. Conseils)" valeur={a.etiquette} onChange={t => m({ etiquette: t })} max={20} />
                <Champ label="Date (ex. 2 décembre)" valeur={a.date} onChange={t => m({ date: t })} max={30} />
                <Champ label="Durée de lecture (ex. 5 min)" valeur={a.duree} onChange={t => m({ duree: t })} max={20} />
                <Champ label="Titre de l’article" valeur={a.titre} onChange={t => m({ titre: t })} max={100} />
                <Champ label="Extrait" valeur={a.extrait} onChange={t => m({ extrait: t })} lignes={3} max={240} />
                <Champ label="Lien « Lire l’article » (adresse web, vide = aucun)" valeur={a.lien} onChange={t => m({ lien: t })} max={300} />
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
          {aide('Sans photo, un carré avec les initiales est affiché.')}
          <Liste elements={config.membres} onChange={l => maj('membres', l)} vide={{ nom: '', role: '', texte: '', photo: '' }} ajouter="+ Ajouter une personne" max={12}
            rendu={(x, m) => (
              <>
                <Champ label="Nom" valeur={x.nom} onChange={t => m({ nom: t })} max={50} />
                <Champ label="Rôle (ex. Développeur principal)" valeur={x.role} onChange={t => m({ role: t })} max={50} />
                <Champ label="Courte phrase (vide = aucune)" valeur={x.texte} onChange={t => m({ texte: t })} max={90} />
                <ChampPhoto label="Photo" valeur={x.photo} outils={outils} onChange={v => m({ photo: v })} />
              </>
            )} />
          <Titre>Chiffres clés (sous l’accueil, jusqu’à 4)</Titre>
          <Liste elements={config.chiffres} onChange={l => maj('chiffres', l)} vide={{ valeur: '', nom: '' }} ajouter="+ Ajouter un chiffre" max={4}
            rendu={(x, m) => (
              <>
                <Champ label="Chiffre (ex. 120+)" valeur={x.valeur} onChange={t => m({ valeur: t })} max={12} />
                <Champ label="Légende (ex. projets livrés)" valeur={x.nom} onChange={t => m({ nom: t })} max={40} />
              </>
            )} />
        </>
      );
    case 'contact':
      return (
        <>
          {sectionActive('contact')}
          {aide('Les messages arrivent dans la messagerie de votre tableau de bord.')}
          {champ('titreContact', 'Titre', undefined, 60)}
          {champ('texteContact', 'Texte d’introduction', 3, 260)}
          {champ('boutonContact', 'Texte du bouton', undefined, 30)}
          {champ('succesTitre', 'Titre du message de remerciement', undefined, 50)}
          {champ('succesTexte', 'Texte du message de remerciement', 3, 200)}
          <Titre>Sujets proposés dans le formulaire (vide = pas de liste)</Titre>
          {[0, 1, 2, 3, 4, 5].map(i => (
            <Champ key={i} label={`Sujet ${i + 1}`} valeur={config.sujets[i] || ''} max={50}
              onChange={v => { const a = [0, 1, 2, 3, 4, 5].map(n => config.sujets[n] || ''); a[i] = v; maj('sujets', a.filter(x => x.trim())); }} />
          ))}
          <Titre>Budgets proposés (vide = pas de liste « Budget estimé »)</Titre>
          {[0, 1, 2, 3, 4, 5].map(i => (
            <Champ key={i} label={`Budget ${i + 1}`} valeur={config.budgets[i] || ''} max={50}
              onChange={v => { const a = [0, 1, 2, 3, 4, 5].map(n => config.budgets[n] || ''); a[i] = v; maj('budgets', a.filter(x => x.trim())); }} />
          ))}
        </>
      );
    case 'infos':
      return (
        <>
          <Titre>Coordonnées (bas de page et commande « contact » du terminal)</Titre>
          {champ('adresse', 'Adresse', 2, 140)}
          {champ('telephone', 'Téléphone', undefined, 30)}
          {champ('courriel', 'Courriel affiché', undefined, 120)}
          {champ('piedDePage', 'Texte du bas de page', undefined, 120)}
          <Titre>Liens « Nous suivre » (GitHub, LinkedIn, X, YouTube…)</Titre>
          {aide('Collez l’adresse complète (https://…). Un lien sans adresse valide n’est pas affiché.')}
          <Liste elements={config.liens} onChange={l => maj('liens', l)} vide={{ nom: '', url: '' }} ajouter="+ Ajouter un lien" max={8}
            rendu={(x, m) => (
              <>
                <Champ label="Nom (ex. GitHub)" valeur={x.nom} onChange={t => m({ nom: t })} max={30} />
                <Champ label="Adresse web" valeur={x.url} onChange={t => m({ url: t })} max={300} />
              </>
            )} />
        </>
      );
    case 'style':
    default:
      return (
        <>
          <Titre>Thèmes de couleurs (changent tout le site)</Titre>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {THEMES.map(p => (
              <button key={p.nom} type="button" style={{ ...styleBouton, display: 'flex', alignItems: 'center', gap: 8 }}
                onClick={() => {
                  maj('couleurFond', p.fond); maj('couleurSurface', p.surface); maj('couleurTexte', p.texte);
                  maj('couleurAccent', p.accent); maj('couleurAccent2', p.accent2);
                }}>
                <span style={{ width: 14, height: 14, borderRadius: '50%', background: p.fond, border: `3px solid ${p.accent}` }} />{p.nom}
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
          {(Object.keys(POLICES_TERMINAL) as PoliceTerminal[]).map(k => (
            <label key={k} style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10, fontSize: 14 }}>
              <input type="radio" name="police-terminal" checked={config.police === k} onChange={() => maj('police', k)} />
              <span style={{ fontFamily: POLICES_TERMINAL[k].famille, fontSize: 17 }}>{POLICES_TERMINAL[k].nom}</span>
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

export default function ConfigTemplateTerminal({ vendeurId, onSauvegarde }: Props) {
  return (
    <CadreEditeurVitrine<ConfigTerminal>
      vendeurId={vendeurId}
      cle="terminal"
      nom="votre site de développement"
      defaut={CONFIG_TERMINAL_DEFAUT}
      completer={completerTerminal}
      onSauvegarde={onSauvegarde}
      onglets={ONGLETS}
      apercu={config => <TemplateTerminal config={config} vendeurId={Number(vendeurId)} isPreview />}
      panneau={panneau}
    />
  );
}