// CHEMIN : src/pages/gestionnaire/ConfigTemplateVoyage.tsx
// e-Vend Studio — Page config du template « Agence de voyages » (vitrine-voyage)
// Le contenu est enregistré dans config.voyage du site.

import TemplateVoyage, { CONFIG_VOYAGE_DEFAUT, POLICES_VOYAGE, SECTIONS_VOYAGE, completerVoyage } from '../../templates/TemplateVoyage';
import type { ConfigVoyage, DestinationVy, PoliceVoyage } from '../../templates/TemplateVoyage';
import CadreEditeurVitrine, { Champ, ChampPhoto, Liste, Titre, styleBouton, styleChamp } from './CadreEditeurVitrine';
import type { OutilsPhoto } from './CadreEditeurVitrine';

const ONGLETS = [
  { id: 'accueil', nom: '🌅 Accueil et photos' },
  { id: 'effets', nom: '✨ Effets' },
  { id: 'destinations', nom: '🌍 Destinations' },
  { id: 'derniere', nom: '⏳ Dernière minute' },
  { id: 'types', nom: '🧭 Types de voyages' },
  { id: 'conseillers', nom: '👥 Conseillers' },
  { id: 'preparer', nom: '🧳 Avant de partir' },
  { id: 'avis', nom: '⭐ Avis et FAQ' },
  { id: 'contact', nom: '✉️ Contact et horaires' },
  { id: 'infos', nom: '☎️ Coordonnées et liens' },
  { id: 'style', nom: '🎨 Style' },
];

const PALETTES = [
  { nom: 'Soleil couchant', corail: '#ff6a3d', peche: '#fbd3c1', bleu: '#0b64b8', encre: '#17171c', rose: '#f4a6b8' },
  { nom: 'Lagon', corail: '#12b5a6', peche: '#d3f1ec', bleu: '#0a4f8f', encre: '#10202b', rose: '#9fd8e8' },
  { nom: 'Désert doré', corail: '#e8892b', peche: '#f8e1bd', bleu: '#7a3b1d', encre: '#2a1a10', rose: '#f0b77a' },
  { nom: 'Bleu nuit', corail: '#ff8a5c', peche: '#d9e2f5', bleu: '#1d3a8a', encre: '#0f1630', rose: '#b9a6f0' },
  { nom: 'Orchidée', corail: '#e0457b', peche: '#f9d5e3', bleu: '#5b2a9d', encre: '#241530', rose: '#f4a6d0' },
];

const COULEURS: [keyof ConfigVoyage, string][] = [
  ['couleurCorail', 'Corail (dégradé, accents, étincelles)'], ['couleurPeche', 'Pêche (fond clair du dégradé)'], ['couleurBleu', 'Bleu (boutons, fin du dégradé)'],
  ['couleurEncre', 'Encre (textes, bandeau et bas de page)'], ['couleurRose', 'Rose (fond de la photo centrale)'],
];

type Maj = <K extends keyof ConfigVoyage>(champ: K, valeur: ConfigVoyage[K]) => void;
const styleSelect = { ...styleChamp, marginBottom: 12 } as const;

function panneau(onglet: string, config: ConfigVoyage, maj: Maj, outils: OutilsPhoto) {
  const champ = (cle: keyof ConfigVoyage, label: string, lignes?: number, max?: number) => (
    <Champ label={label} valeur={String(config[cle] ?? '')} onChange={v => maj(cle, v as any)} lignes={lignes} max={max} />
  );
  const sectionActive = (id: string) => {
    const s = SECTIONS_VOYAGE.find(x => x[0] === id);
    if (!s) return null;
    return (
      <label style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 14, fontSize: 14 }}>
        <input type="checkbox" checked={config.sections[s[0]]} onChange={e => maj('sections', { ...config.sections, [s[0]]: e.target.checked })} />Afficher la section « {s[1]} »
      </label>
    );
  };
  const interrupteur = (cle: keyof ConfigVoyage, label: string) => (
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
          {champ('nom', 'Nom de l’agence (menu et bas de page ; coupé sur 2 lignes)', undefined, 50)}
          {champ('titre', 'Grand titre', undefined, 60)}
          {champ('intro', 'Texte d’introduction', 4, 320)}
          {champ('boutonPrincipal', 'Bouton principal (vide = aucun)', undefined, 40)}
          {champ('boutonSecondaire', 'Bouton « contact » (aussi dans le menu)', undefined, 40)}
          <Titre>Les 3 photos sous le titre</Titre>
          {aide('La photo du centre est la plus grande. Les photos fournies sont des exemples libres de droits (Pexels) : remplacez-les par les vôtres. Sans photo, un dégradé avec une étincelle est affiché. Utilisez seulement des images dont vous avez les droits.')}
          <Liste elements={config.vedettes} onChange={l => maj('vedettes', l)} vide={{ titre: '', texte: '', photo: '' }} ajouter="+ Ajouter une photo" max={3}
            rendu={(v, mj) => (
              <>
                <Champ label="Titre" valeur={v.titre} onChange={t => mj({ titre: t })} max={40} />
                <Champ label="Petit texte" valeur={v.texte} onChange={t => mj({ texte: t })} lignes={2} max={120} />
                <ChampPhoto label="Photo" valeur={v.photo} outils={outils} onChange={p => mj({ photo: p })} />
              </>
            )} />
          <Titre>Chiffres clés (jusqu’à 4)</Titre>
          {aide('Les chiffres fournis sont des exemples : remplacez-les par vos vrais chiffres ou supprimez-les.')}
          <Liste elements={config.chiffres} onChange={l => maj('chiffres', l)} vide={{ valeur: '', nom: '' }} ajouter="+ Ajouter un chiffre" max={4}
            rendu={(x, m) => (
              <>
                <Champ label="Chiffre (ex. 15 ans)" valeur={x.valeur} onChange={t => m({ valeur: t })} max={14} />
                <Champ label="Légende" valeur={x.nom} onChange={t => m({ nom: t })} max={40} />
              </>
            )} />
          <Titre>Bandeau de texte qui défile</Titre>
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
          {interrupteur('fxBandeau', 'Le bandeau de texte défile')}
          <Titre>Sur l’accueil</Titre>
          {interrupteur('fxDegrade', 'Le dégradé suit doucement la souris')}
          {interrupteur('fxInclinaison', 'Les 3 photos s’inclinent légèrement avec la souris')}
          {interrupteur('fxAvion', 'Un avion de papier traverse l’écran de temps en temps')}
          {interrupteur('fxEtincelles', 'Les étincelles ✦ scintillent')}
          <Titre>Destinations</Titre>
          {interrupteur('fxRetournement', 'Les cartes se retournent au survol (sur ordinateur)')}
        </>
      );
    case 'destinations':
      return (
        <>
          {sectionActive('destinations')}
          {champ('titreDestinations', 'Titre', undefined, 60)}
          {champ('texteDestinations', 'Texte d’introduction', 3, 260)}
          {champ('boutonAjouter', 'Bouton « ajouter à la liste »', undefined, 40)}
          {champ('libelleVoyage', 'Nom de la liste d’envies (ex. Mon voyage)', undefined, 30)}
          {champ('devise', 'Symbole de la devise', undefined, 4)}
          {aide('Les destinations fournies sont des exemples avec des prix inventés : remplacez-les. Prix à 0 = « Prix sur demande ». Si « Prix avant » est plus élevé que le prix, un rabais en % s’affiche. Le visiteur ajoute des destinations à sa liste (cœur) puis l’envoie : elle arrive dans votre messagerie, sans paiement. Les types servent de filtres.')}
          <Liste elements={config.destinations} onChange={l => maj('destinations', l)}
            vide={{ nom: '', pays: '', categorie: '', duree: '', prix: 0, prixAvant: 0, badge: '', derniereMinute: false, depart: '', description: '', inclus: '', photo: '' } as DestinationVy} ajouter="+ Ajouter une destination" max={24}
            rendu={(d, mj) => (
              <>
                <Champ label="Destination (ex. Santorin)" valeur={d.nom} onChange={t => mj({ nom: t })} max={60} />
                <Champ label="Pays ou région" valeur={d.pays} onChange={t => mj({ pays: t })} max={40} />
                <Champ label="Type de voyage (ex. Circuits — sert de filtre)" valeur={d.categorie} onChange={t => mj({ categorie: t })} max={30} />
                <Champ label="Durée (ex. 8 jours)" valeur={d.duree} onChange={t => mj({ duree: t })} max={40} />
                {nombre('Prix à partir de', d.prix, n => mj({ prix: n }))}
                {nombre('Prix avant rabais (0 = aucun)', d.prixAvant, n => mj({ prixAvant: n }))}
                <Champ label="Étiquette (ex. Populaire — vide = aucune)" valeur={d.badge} onChange={t => mj({ badge: t })} max={20} />
                <Champ label="Date de départ (ex. Départ le 12 mars)" valeur={d.depart} onChange={t => mj({ depart: t })} max={60} />
                <Champ label="Description (au dos de la carte)" valeur={d.description} onChange={t => mj({ description: t })} lignes={3} max={300} />
                <Champ label="Ce qui est inclus (une ligne par élément, 6 maximum)" valeur={d.inclus} onChange={t => mj({ inclus: t })} lignes={5} max={500} />
                <label style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10, fontSize: 14 }}>
                  <input type="checkbox" checked={d.derniereMinute} onChange={e => mj({ derniereMinute: e.target.checked })} />Offre de dernière minute
                </label>
                <ChampPhoto label="Photo" valeur={d.photo} outils={outils} onChange={p => mj({ photo: p })} />
              </>
            )} />
        </>
      );
    case 'derniere':
      return (
        <>
          {sectionActive('derniere')}
          {champ('titreDerniere', 'Titre', undefined, 60)}
          {champ('texteDerniere', 'Texte d’introduction', 3, 260)}
          {aide('Cette section affiche les destinations cochées « Offre de dernière minute » (onglet Destinations). Elle disparaît s’il n’y en a aucune.')}
          <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#555', marginBottom: 10 }}>Fin des offres (compte à rebours — vide = aucun)
            <input type="date" value={config.derniereFin} onChange={e => maj('derniereFin', /^\d{4}-\d{2}-\d{2}$/.test(e.target.value) ? e.target.value : '')} style={{ ...styleChamp, marginTop: 4 }} />
          </label>
        </>
      );
    case 'types':
      return (
        <>
          {sectionActive('types')}
          {champ('titreTypes', 'Titre', undefined, 60)}
          {champ('texteTypes', 'Texte d’introduction', 3, 260)}
          <Liste elements={config.types} onChange={l => maj('types', l)} vide={{ emoji: '✈️', titre: '', texte: '' }} ajouter="+ Ajouter un type" max={9}
            rendu={(t, mj) => (
              <>
                <Champ label="Emoji" valeur={t.emoji} onChange={v => mj({ emoji: v })} max={4} />
                <Champ label="Titre" valeur={t.titre} onChange={v => mj({ titre: v })} max={40} />
                <Champ label="Texte" valeur={t.texte} onChange={v => mj({ texte: v })} lignes={2} max={160} />
              </>
            )} />
        </>
      );
    case 'conseillers':
      return (
        <>
          {sectionActive('conseillers')}
          {champ('titreConseillers', 'Titre', undefined, 60)}
          {champ('texteConseillers', 'Texte d’introduction', 3, 260)}
          {aide('L’équipe fournie est un exemple : présentez vos vrais conseillers avec leur accord. Sans photo, l’initiale du prénom est affichée.')}
          <Liste elements={config.conseillers} onChange={l => maj('conseillers', l)} vide={{ nom: '', role: '', texte: '', photo: '' }} ajouter="+ Ajouter un conseiller" max={8}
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
    case 'preparer':
      return (
        <>
          {sectionActive('preparer')}
          {champ('titrePreparer', 'Titre', undefined, 60)}
          {champ('textePreparer', 'Texte d’introduction', 2, 260)}
          {champ('listePreparer', 'Liste à cocher (une ligne par élément, 14 maximum)', 8, 1200)}
          <Titre>Encadré « Documents de voyage »</Titre>
          {aide('Écrivez ici ce qui s’applique vraiment (passeport, visa, assurances…). Le texte fourni est un exemple neutre : rien n’est inventé à votre place sur les règles d’entrée des pays. Vide = l’encadré disparaît.')}
          {champ('titreDocuments', 'Titre de l’encadré', undefined, 60)}
          {champ('texteDocuments', 'Texte', 7, 1500)}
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
                <Champ label="Nom (ex. Marie)" valeur={a.nom} onChange={t => mj({ nom: t })} max={40} />
                <Champ label="Voyage ou précision" valeur={a.detail} onChange={t => mj({ detail: t })} max={50} />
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
          {aide('Les demandes arrivent dans la messagerie de votre tableau de bord, avec la liste « Mon voyage », la date et le nombre de voyageurs.')}
          {champ('titreContact', 'Titre', undefined, 60)}
          {champ('texteContact', 'Texte d’introduction', 3, 260)}
          {champ('boutonContact', 'Texte du bouton', undefined, 30)}
          {champ('succesTitre', 'Titre du message de remerciement', undefined, 50)}
          {champ('succesTexte', 'Texte du message de remerciement', 3, 200)}
          <Titre>Heures d’ouverture</Titre>
          {champ('horaires', 'Une ligne par information (8 maximum, vide = aucune)', 5, 400)}
          <Titre>Types de voyage proposés dans le formulaire (vide = pas de liste)</Titre>
          {[0, 1, 2, 3, 4, 5].map(i => (
            <Champ key={i} label={`Choix ${i + 1}`} valeur={config.sujets[i] || ''} max={50}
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
                onClick={() => { maj('couleurCorail', p.corail); maj('couleurPeche', p.peche); maj('couleurBleu', p.bleu); maj('couleurEncre', p.encre); maj('couleurRose', p.rose); }}>
                <span style={{ width: 14, height: 14, borderRadius: '50%', background: p.corail, border: `3px solid ${p.bleu}` }} />{p.nom}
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
          {(Object.keys(POLICES_VOYAGE) as PoliceVoyage[]).map(k => (
            <label key={k} style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10, fontSize: 14 }}>
              <input type="radio" name="police-voyage" checked={config.police === k} onChange={() => maj('police', k)} />
              <span style={{ fontFamily: POLICES_VOYAGE[k].famille, fontSize: 18 }}>{POLICES_VOYAGE[k].nom}</span>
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

export default function ConfigTemplateVoyage({ vendeurId, onSauvegarde }: Props) {
  return (
    <CadreEditeurVitrine<ConfigVoyage>
      vendeurId={vendeurId}
      cle="voyage"
      nom="votre site d’agence de voyages"
      defaut={CONFIG_VOYAGE_DEFAUT}
      completer={completerVoyage}
      onSauvegarde={onSauvegarde}
      onglets={ONGLETS}
      apercu={config => <TemplateVoyage config={config} vendeurId={Number(vendeurId)} isPreview />}
      panneau={panneau}
    />
  );
}