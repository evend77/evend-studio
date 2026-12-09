// CHEMIN : src/pages/gestionnaire/ConfigTemplatePourvoirie.tsx
// e-Vend Studio — Page config du template « Pourvoirie » (vitrine-pourvoirie)
// Le contenu est enregistré dans config.pourvoirie du site.

import TemplatePourvoirie, { CONFIG_POURVOIRIE_DEFAUT, NOMS_MOIS, POLICES_POURVOIRIE, SECTIONS_POURVOIRIE, TYPES_OFFRE, completerPourvoirie } from '../../templates/TemplatePourvoirie';
import type { ConfigPourvoirie, EspecePv, ForfaitPv, PolicePourvoirie } from '../../templates/TemplatePourvoirie';
import CadreEditeurVitrine, { Champ, ChampPhoto, Liste, Titre, styleBouton, styleChamp } from './CadreEditeurVitrine';
import type { OutilsPhoto } from './CadreEditeurVitrine';

const ONGLETS = [
  { id: 'accueil', nom: '🏞 Accueil et photo' },
  { id: 'offres', nom: '🎯 Pêche et chasse' },
  { id: 'effets', nom: '✨ Effets' },
  { id: 'forfaits', nom: '🎣 Forfaits' },
  { id: 'saisons', nom: '📅 Calendrier des saisons' },
  { id: 'territoire', nom: '🗺 Territoire (lacs)' },
  { id: 'prises', nom: '📸 Prises du jour' },
  { id: 'hebergement', nom: '🛖 Hébergement' },
  { id: 'guides', nom: '🧭 Guides' },
  { id: 'preparer', nom: '🎒 Avant de partir' },
  { id: 'avis', nom: '⭐ Avis et FAQ' },
  { id: 'contact', nom: '✉️ Contact et horaires' },
  { id: 'infos', nom: '☎️ Coordonnées et liens' },
  { id: 'style', nom: '🎨 Style' },
];

const PALETTES = [
  { nom: 'Lac et forêt', fond: '#0b1f2e', surface: '#123446', creme: '#f3ead7', canard: '#1f8a8f', orange: '#e0742b' },
  { nom: 'Sapinage', fond: '#0f2a1d', surface: '#173b29', creme: '#f1ecd9', canard: '#3c8c5a', orange: '#d9822b' },
  { nom: 'Nuit d’automne', fond: '#241a2b', surface: '#35263f', creme: '#f6e9d8', canard: '#6a8f9c', orange: '#e3622b' },
  { nom: 'Granit', fond: '#1b232a', surface: '#2a353e', creme: '#eef0ec', canard: '#4f8fa3', orange: '#f0a030' },
  { nom: 'Brume du matin', fond: '#14303a', surface: '#1f4552', creme: '#f7f1e3', canard: '#2aa198', orange: '#ef8354' },
];

const COULEURS: [keyof ConfigPourvoirie, string][] = [
  ['couleurFond', 'Fond sombre (crépuscule) et texte (aube)'], ['couleurSurface', 'Fond des cartes (crépuscule)'], ['couleurCreme', 'Crème : texte (crépuscule) et fond (aube)'],
  ['couleurCanard', 'Bleu-vert (pêche, accents)'], ['couleurOrange', 'Orange (boutons, chasse, feu)'],
];

type Maj = <K extends keyof ConfigPourvoirie>(champ: K, valeur: ConfigPourvoirie[K]) => void;
const styleSelect = { ...styleChamp, marginBottom: 12 } as const;

function panneau(onglet: string, config: ConfigPourvoirie, maj: Maj, outils: OutilsPhoto) {
  const champ = (cle: keyof ConfigPourvoirie, label: string, lignes?: number, max?: number) => (
    <Champ label={label} valeur={String(config[cle] ?? '')} onChange={v => maj(cle, v as any)} lignes={lignes} max={max} />
  );
  const sectionActive = (id: string) => {
    const s = SECTIONS_POURVOIRIE.find(x => x[0] === id);
    if (!s) return null;
    return (
      <label style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 14, fontSize: 14 }}>
        <input type="checkbox" checked={config.sections[s[0]]} onChange={e => maj('sections', { ...config.sections, [s[0]]: e.target.checked })} />Afficher la section « {s[1]} »
      </label>
    );
  };
  const interrupteur = (cle: keyof ConfigPourvoirie, label: string) => (
    <label style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10, fontSize: 14 }}>
      <input type="checkbox" checked={!!config[cle]} onChange={e => maj(cle, e.target.checked as any)} />{label}
    </label>
  );
  const aide = (t: string) => <p style={{ fontSize: 12, color: '#666', marginTop: 0 }}>{t}</p>;

  switch (onglet) {
    case 'accueil':
      return (
        <>
          <Titre>L’écran d’accueil</Titre>
          {champ('nom', 'Nom de la pourvoirie (menu et bas de page)', undefined, 50)}
          {champ('surtitre', 'Ligne au-dessus du titre', undefined, 80)}
          {champ('titre', 'Grand titre (ligne 1)', undefined, 60)}
          {champ('titreAccent', 'Grand titre (ligne 2, en orange et en italique)', undefined, 60)}
          {champ('intro', 'Texte d’introduction', 4, 320)}
          {champ('boutonPrincipal', 'Bouton principal (vide = aucun)', undefined, 40)}
          {champ('boutonSecondaire', 'Bouton « réserver » (aussi dans le menu)', undefined, 40)}
          <Titre>Photo d’accueil</Titre>
          {aide('La photo fournie est un exemple libre de droits (Pexels) : remplacez-la par la vôtre (un lac ou un paysage de votre territoire). Sans photo, un ciel et un lac dessinés sont affichés. Utilisez seulement des images dont vous avez les droits.')}
          <ChampPhoto label="Photo d’accueil" valeur={config.photoAccueil} outils={outils} onChange={v => maj('photoAccueil', v)} />
          <Titre>Chiffres clés (jusqu’à 4)</Titre>
          {aide('Les chiffres fournis sont des exemples : remplacez-les par vos vrais chiffres ou supprimez-les.')}
          <Liste elements={config.chiffres} onChange={l => maj('chiffres', l)} vide={{ valeur: '', nom: '' }} ajouter="+ Ajouter un chiffre" max={4}
            rendu={(x, m) => (
              <>
                <Champ label="Chiffre (ex. 12)" valeur={x.valeur} onChange={t => m({ valeur: t })} max={14} />
                <Champ label="Légende" valeur={x.nom} onChange={t => m({ nom: t })} max={40} />
              </>
            )} />
          <Titre>Bandeau de texte qui défile</Titre>
          {champ('bandeau', 'Phrases (une par ligne, 8 maximum, vide = pas de bandeau)', 6, 500)}
        </>
      );
    case 'offres':
      return (
        <>
          <Titre>Ce que vous offrez</Titre>
          {aide('La pêche et la chasse sont deux offres séparées. Décochez celle que vous ne proposez pas : ses forfaits, ses espèces, ses lacs et ses prises disparaissent du site. Un forfait « séjour tout inclus » reste visible si l’une des deux est cochée.')}
          {interrupteur('offrePeche', 'Je propose de la pêche')}
          {interrupteur('offreChasse', 'Je propose de la chasse')}
          <Titre>Moment de la journée au départ</Titre>
          {aide('Le visiteur peut basculer entre Aube (clair, soleil) et Crépuscule (foncé, étoiles et lune) avec le bouton du menu.')}
          <label style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10, fontSize: 14 }}><input type="radio" name="moment-pv" checked={config.momentDefaut === 'crepuscule'} onChange={() => maj('momentDefaut', 'crepuscule')} />🌙 Crépuscule (foncé)</label>
          <label style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10, fontSize: 14 }}><input type="radio" name="moment-pv" checked={config.momentDefaut === 'aube'} onChange={() => maj('momentDefaut', 'aube')} />🌅 Aube (clair)</label>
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
          {interrupteur('fxBandeau', 'Le bandeau de texte défile')}
          <Titre>Sur l’accueil</Titre>
          {interrupteur('fxRides', 'Des ondes se forment sur l’eau quand on bouge la souris ou touche l’écran')}
          {interrupteur('fxPoisson', 'Un poisson saute de temps en temps')}
          {interrupteur('fxEtoiles', 'Étoiles qui scintillent (au crépuscule)')}
          <Titre>Avant de partir</Titre>
          {interrupteur('fxFeu', 'Petit feu de camp qui vacille à côté de l’encadré « permis »')}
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
          {aide('Les forfaits fournis sont des exemples avec des prix inventés : remplacez-les. Prix à 0 = « Sur demande ». Le bouton envoie le visiteur au formulaire de contact avec le forfait choisi (ou à la réservation si l’add-on est actif).')}
          <Liste elements={config.forfaits} onChange={l => maj('forfaits', l)}
            vide={{ nom: '', type: 'peche', duree: '', prix: 0, badge: '', inclus: '' } as ForfaitPv} ajouter="+ Ajouter un forfait" max={12}
            rendu={(f, mj) => (
              <>
                <Champ label="Nom du forfait" valeur={f.nom} onChange={t => mj({ nom: t })} max={60} />
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#555', marginBottom: 4 }}>Type</label>
                <select style={styleSelect} value={f.type} onChange={e => mj({ type: e.target.value as any })}>
                  {TYPES_OFFRE.map(([id, nom]) => <option key={id} value={id}>{nom}</option>)}
                </select>
                <Champ label="Durée (ex. 2 nuits)" valeur={f.duree} onChange={t => mj({ duree: t })} max={40} />
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#555', marginBottom: 10 }}>Prix
                  <input type="number" min={0} max={999999} step={1} value={f.prix} onChange={e => { const n = Number(e.target.value); mj({ prix: isFinite(n) ? Math.max(0, Math.min(999999, n)) : 0 }); }} style={{ ...styleChamp, marginTop: 4 }} />
                </label>
                <Champ label="Étiquette (ex. Populaire — vide = aucune)" valeur={f.badge} onChange={t => mj({ badge: t })} max={20} />
                <Champ label="Ce qui est inclus (une ligne par élément, 8 maximum)" valeur={f.inclus} onChange={t => mj({ inclus: t })} lignes={5} max={600} />
              </>
            )} />
        </>
      );
    case 'saisons':
      return (
        <>
          {sectionActive('saisons')}
          {champ('titreSaisons', 'Titre', undefined, 60)}
          {champ('texteSaisons', 'Texte d’introduction', 3, 260)}
          {aide('Pour chaque espèce, cochez les mois où elle est proposée. Le calendrier fourni est un EXEMPLE : mettez les périodes réelles de votre territoire. Rien n’est écrit à votre place sur la réglementation.')}
          {champ('noteSaisons', 'Note sous le calendrier (rappel de consulter la réglementation, etc.)', 3, 600)}
          <Liste elements={config.especes} onChange={l => maj('especes', l)} vide={{ nom: '', emoji: '🐟', type: 'peche', mois: [] } as EspecePv} ajouter="+ Ajouter une espèce" max={14}
            rendu={(e, mj) => (
              <>
                <Champ label="Espèce (ex. Truite mouchetée)" valeur={e.nom} onChange={t => mj({ nom: t })} max={40} />
                <Champ label="Emoji" valeur={e.emoji} onChange={t => mj({ emoji: t })} max={4} />
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#555', marginBottom: 4 }}>Pêche ou chasse</label>
                <select style={styleSelect} value={e.type} onChange={ev => mj({ type: ev.target.value === 'chasse' ? 'chasse' : 'peche' })}>
                  <option value="peche">Pêche</option><option value="chasse">Chasse</option>
                </select>
                <p style={{ fontSize: 12, fontWeight: 600, color: '#555', margin: '0 0 6px' }}>Mois proposés</p>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
                  {NOMS_MOIS.map((nom, i) => {
                    const actif = e.mois.indexOf(i + 1) >= 0;
                    return (
                      <button key={nom} type="button" aria-pressed={actif}
                        onClick={() => mj({ mois: actif ? e.mois.filter(m => m !== i + 1) : e.mois.concat([i + 1]).sort((a, b) => a - b) })}
                        style={{ ...styleBouton, padding: '6px 4px', fontSize: 12, background: actif ? '#e0742b' : '#fff', color: actif ? '#fff' : '#333', borderColor: actif ? '#e0742b' : '#ccc' }}>{nom.slice(0, 4)}{nom.length > 4 ? '.' : ''}</button>
                    );
                  })}
                </div>
              </>
            )} />
        </>
      );
    case 'territoire':
      return (
        <>
          {sectionActive('territoire')}
          {champ('titreTerritoire', 'Titre', undefined, 60)}
          {champ('texteTerritoire', 'Texte d’introduction', 3, 260)}
          {aide('Cette section s’affiche seulement si vous proposez de la pêche. Les lacs fournis sont des exemples (photos libres de droits) : remplacez-les. Sans photo, des courbes de niveau sont dessinées.')}
          <Liste elements={config.lacs} onChange={l => maj('lacs', l)} vide={{ nom: '', superficie: '', especes: '', texte: '', photo: '' }} ajouter="+ Ajouter un lac" max={10}
            rendu={(l, mj) => (
              <>
                <Champ label="Nom du lac" valeur={l.nom} onChange={t => mj({ nom: t })} max={50} />
                <Champ label="Superficie (ex. 420 hectares)" valeur={l.superficie} onChange={t => mj({ superficie: t })} max={40} />
                <Champ label="Espèces (séparées par des virgules, 6 maximum)" valeur={l.especes} onChange={t => mj({ especes: t })} max={200} />
                <Champ label="Description" valeur={l.texte} onChange={t => mj({ texte: t })} lignes={3} max={200} />
                <ChampPhoto label="Photo (vide = courbes de niveau dessinées)" valeur={l.photo} outils={outils} onChange={v => mj({ photo: v })} />
              </>
            )} />
        </>
      );
    case 'prises':
      return (
        <>
          {sectionActive('prises')}
          {champ('titrePrises', 'Titre', undefined, 60)}
          {champ('textePrises', 'Texte d’introduction', 3, 260)}
          {aide('Cette section s’affiche seulement si vous proposez de la pêche. Les prises fournies sont des exemples : mettez les vraies prises de vos clients, avec leur accord. Sans photo, un poisson dessiné est affiché.')}
          <Liste elements={config.prises} onChange={l => maj('prises', l)} vide={{ espece: '', poids: '', date: '', nom: '', photo: '' }} ajouter="+ Ajouter une prise" max={9}
            rendu={(p, mj) => (
              <>
                <Champ label="Espèce" valeur={p.espece} onChange={t => mj({ espece: t })} max={40} />
                <Champ label="Poids (ex. 2,1 kg)" valeur={p.poids} onChange={t => mj({ poids: t })} max={30} />
                <Champ label="Pêcheur (prénom)" valeur={p.nom} onChange={t => mj({ nom: t })} max={60} />
                <Champ label="Date ou mois (ex. Juin)" valeur={p.date} onChange={t => mj({ date: t })} max={40} />
                <ChampPhoto label="Photo" valeur={p.photo} outils={outils} onChange={v => mj({ photo: v })} />
              </>
            )} />
        </>
      );
    case 'hebergement':
      return (
        <>
          {sectionActive('hebergement')}
          {champ('titreHebergement', 'Titre', undefined, 60)}
          {champ('texteHebergement', 'Texte d’introduction', 3, 260)}
          {champ('unitePrix', 'Mention après le prix (ex. par nuit)', undefined, 30)}
          {aide('Les hébergements fournis sont des exemples avec des prix inventés. Prix à 0 = aucun prix affiché. Le bouton mène à la réservation si l’add-on est actif, sinon au formulaire de contact.')}
          <Liste elements={config.logements} onChange={l => maj('logements', l)} vide={{ nom: '', capacite: '', prix: 0, equipements: '', texte: '', photo: '' }} ajouter="+ Ajouter un hébergement" max={10}
            rendu={(l, mj) => (
              <>
                <Champ label="Nom (ex. Chalet du Lac)" valeur={l.nom} onChange={t => mj({ nom: t })} max={50} />
                <Champ label="Capacité (ex. 6 personnes)" valeur={l.capacite} onChange={t => mj({ capacite: t })} max={40} />
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#555', marginBottom: 10 }}>Prix à partir de
                  <input type="number" min={0} max={999999} step={1} value={l.prix} onChange={e => { const n = Number(e.target.value); mj({ prix: isFinite(n) ? Math.max(0, Math.min(999999, n)) : 0 }); }} style={{ ...styleChamp, marginTop: 4 }} />
                </label>
                <Champ label="Équipements (une ligne par élément, 8 maximum)" valeur={l.equipements} onChange={t => mj({ equipements: t })} lignes={4} max={500} />
                <Champ label="Description" valeur={l.texte} onChange={t => mj({ texte: t })} lignes={3} max={200} />
                <ChampPhoto label="Photo" valeur={l.photo} outils={outils} onChange={v => mj({ photo: v })} />
              </>
            )} />
        </>
      );
    case 'guides':
      return (
        <>
          {sectionActive('guides')}
          {champ('titreGuides', 'Titre', undefined, 60)}
          {champ('texteGuides', 'Texte d’introduction', 3, 260)}
          {aide('L’équipe fournie est un exemple : présentez vos vrais guides avec leur accord. Sans photo, l’initiale du prénom est affichée.')}
          <Liste elements={config.guides} onChange={l => maj('guides', l)} vide={{ nom: '', role: '', texte: '', photo: '' }} ajouter="+ Ajouter une personne" max={8}
            rendu={(g, mj) => (
              <>
                <Champ label="Nom" valeur={g.nom} onChange={t => mj({ nom: t })} max={50} />
                <Champ label="Rôle (ex. Guide de pêche)" valeur={g.role} onChange={t => mj({ role: t })} max={40} />
                <Champ label="Petit texte" valeur={g.texte} onChange={t => mj({ texte: t })} lignes={2} max={160} />
                <ChampPhoto label="Photo" valeur={g.photo} outils={outils} onChange={v => mj({ photo: v })} />
              </>
            )} />
        </>
      );
    case 'preparer':
      return (
        <>
          {sectionActive('preparer')}
          {champ('titrePreparer', 'Titre', undefined, 60)}
          {champ('textePreparer', 'Texte d’introduction', 2, 260)}
          {champ('listePreparer', 'Liste à cocher (une ligne par élément, 14 maximum)', 8, 1200)}
          <Titre>Encadré « Permis et réglementation »</Titre>
          {aide('Écrivez ici ce qui s’applique vraiment chez vous. Le texte fourni est un exemple neutre : rien n’est inventé à votre place sur les permis ou la loi. Vide = l’encadré disparaît.')}
          {champ('titrePermis', 'Titre de l’encadré', undefined, 60)}
          {champ('textePermis', 'Texte', 7, 1500)}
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
                <Champ label="Séjour ou précision" valeur={a.detail} onChange={t => mj({ detail: t })} max={50} />
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#555', marginBottom: 4 }}>Note</label>
                <select style={styleSelect} value={a.note} onChange={e => mj({ note: Number(e.target.value) })}>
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
          {aide('Les demandes de séjour arrivent dans la messagerie de votre tableau de bord (avec le forfait choisi, la date et le nombre de personnes).')}
          {champ('titreContact', 'Titre', undefined, 60)}
          {champ('texteContact', 'Texte d’introduction', 3, 260)}
          {champ('boutonContact', 'Texte du bouton', undefined, 30)}
          {champ('succesTitre', 'Titre du message de remerciement', undefined, 50)}
          {champ('succesTexte', 'Texte du message de remerciement', 3, 200)}
          <Titre>Heures et saison d’ouverture</Titre>
          {champ('horaires', 'Une ligne par information (8 maximum, vide = aucune)', 5, 400)}
          <Titre>Sujets proposés (vide = pas de liste)</Titre>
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
                onClick={() => {
                  maj('couleurFond', p.fond); maj('couleurSurface', p.surface); maj('couleurCreme', p.creme); maj('couleurCanard', p.canard); maj('couleurOrange', p.orange);
                }}>
                <span style={{ width: 14, height: 14, borderRadius: '50%', background: p.fond, border: `3px solid ${p.orange}` }} />{p.nom}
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
          {(Object.keys(POLICES_POURVOIRIE) as PolicePourvoirie[]).map(k => (
            <label key={k} style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10, fontSize: 14 }}>
              <input type="radio" name="police-pourvoirie" checked={config.police === k} onChange={() => maj('police', k)} />
              <span style={{ fontFamily: POLICES_POURVOIRIE[k].famille, fontSize: 18 }}>{POLICES_POURVOIRIE[k].nom}</span>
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

export default function ConfigTemplatePourvoirie({ vendeurId, onSauvegarde }: Props) {
  return (
    <CadreEditeurVitrine<ConfigPourvoirie>
      vendeurId={vendeurId}
      cle="pourvoirie"
      nom="votre site de pourvoirie"
      defaut={CONFIG_POURVOIRIE_DEFAUT}
      completer={completerPourvoirie}
      onSauvegarde={onSauvegarde}
      onglets={ONGLETS}
      apercu={config => <TemplatePourvoirie config={config} vendeurId={Number(vendeurId)} isPreview />}
      panneau={panneau}
    />
  );
}