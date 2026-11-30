// src/pages/gestionnaire/ConfigTemplateEcoleCuisine.tsx
// e-Vend Studio — Page config du template « École de Cuisine » (cours-cuisine)
// Le contenu est enregistré dans config.ecoleCuisine du site (les anciens réglages « à plat » sont repris au chargement).

import { useEffect, useState } from 'react';
import TemplateEcoleCuisine, { CONFIG_CUISINE_DEFAUT, completerCuisine, lireConfigCuisine } from '../../templates/TemplateEcoleCuisine';
import type { ConfigEcoleCuisine, SectionConfig, PlatSignature, CoursAtelier, ChefFormateur, AvisCuisine } from '../../templates/TemplateEcoleCuisine';
import CadreEditeurVitrine, { Champ, ChampPhoto, Liste, Titre, styleBouton, styleChamp } from './CadreEditeurVitrine';

const ONGLETS = [
  { id: 'identite', nom: '🏷️ Identité' },
  { id: 'apparence', nom: '🎨 Couleurs' },
  { id: 'sections', nom: '📐 Sections' },
  { id: 'photos', nom: '📸 Photos' },
  { id: 'bandeau', nom: '🔪 Bandeau' },
  { id: 'stats', nom: '📊 Chiffres' },
  { id: 'plats', nom: '🍽️ Plats' },
  { id: 'apropos', nom: '📖 À propos' },
  { id: 'cours', nom: '👨‍🍳 Ateliers' },
  { id: 'chefs', nom: '⭐ Chefs' },
  { id: 'avis', nom: '💬 Avis' },
  { id: 'formules', nom: '💰 Tarifs' },
  { id: 'faq', nom: '❓ FAQ' },
  { id: 'coordonnees', nom: '📍 Coordonnées' },
  { id: 'menus', nom: '🔤 Menus et bas de page' },
];

const PALETTES = [
  { nom: 'Ivoire & Brique (défaut)', cf: '#faf8f3', cb: '#c0392b', co: '#d4a017', cfs: '#1a0f0a' },
  { nom: 'Crème & Olive', cf: '#f8f6ef', cb: '#556b2f', co: '#8b7355', cfs: '#0f1208' },
  { nom: 'Blanc & Bordeaux', cf: '#fafafa', cb: '#8b0000', co: '#c9a84c', cfs: '#0f0508' },
  { nom: 'Sable & Turquoise', cf: '#fdf6e3', cb: '#1a8a7a', co: '#d4a017', cfs: '#0a1410' },
  { nom: 'Ivoire & Indigo', cf: '#f8f8f2', cb: '#3730a3', co: '#c9a84c', cfs: '#05080f' },
  { nom: 'Blanc & Brun Chaud', cf: '#fffef9', cb: '#92400e', co: '#d97706', cfs: '#120800' },
];

const COULEURS: [keyof ConfigEcoleCuisine, string][] = [
  ['couleurFond', 'Fond clair'], ['couleurFondAlt', 'Fond des sections alternées'], ['couleurCarte', 'Fond des cartes et du formulaire'], ['couleurTexte', 'Texte sur fond clair'],
  ['couleurBrique', 'Accent principal (brique)'], ['couleurOr', 'Accent or'], ['couleurFondSombre', 'Fond sombre'], ['couleurPied', 'Fond du bas de page'],
  ['couleurTexteSombre', 'Texte sur fond sombre'], ['couleurTexteBouton', 'Texte sur les boutons'], ['couleurDebutant', 'Thermomètre : débutant'], ['couleurIntermediaire', 'Thermomètre : intermédiaire'],
];

type Maj = <K extends keyof ConfigEcoleCuisine>(champ: K, valeur: ConfigEcoleCuisine[K]) => void;
type CleTexte = { [K in keyof ConfigEcoleCuisine]-?: ConfigEcoleCuisine[K] extends string ? K : never }[keyof ConfigEcoleCuisine];
type Formule = ConfigEcoleCuisine['formules'][number];

// Liste saisie avec des virgules : le texte tapé reste tel quel pendant la saisie
const decouper = (t: string) => t.split(',').map(x => x.trim()).filter(Boolean);

function ChampVirgules({ label, valeurs, onChange, placeholder }: { label: string; valeurs: string[]; onChange: (v: string[]) => void; placeholder?: string }) {
  const [texte, setTexte] = useState(valeurs.join(', '));
  const cle = valeurs.join('\n');
  useEffect(() => {
    setTexte(t => (decouper(t).join('\n') === cle ? t : cle.split('\n').join(', ')));
  }, [cle]);
  return <Champ label={label} valeur={texte} placeholder={placeholder} max={300} onChange={v => { setTexte(v); onChange(decouper(v)); }} />;
}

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
      <Note>Ces réglages touchent la page d’accueil.</Note>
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

interface Props {
  vendeurId: string;
  onSauvegarde: (config: any) => Promise<void>;
}

const styleLibelle: React.CSSProperties = { display: 'block', fontSize: 12, fontWeight: 700, color: '#555', marginBottom: 12 };

function Couleur({ label, valeur, onChange }: { label: string; valeur: string; onChange: (v: string) => void }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
      <input type="color" aria-label={label} value={valeur || '#c0392b'} onChange={e => onChange(e.target.value)} style={{ width: 46, height: 36, border: '1.5px solid #e5e7eb', borderRadius: 8, padding: 2, cursor: 'pointer' }} />
      <span style={{ fontSize: 14 }}>{label}</span>
    </div>
  );
}

function Choix({ label, valeur, options, onChange }: { label: string; valeur: string | number; options: [string | number, string][]; onChange: (v: string) => void }) {
  return (
    <label style={styleLibelle}>
      {label}
      <select value={valeur} onChange={e => onChange(e.target.value)} style={{ ...styleChamp, marginTop: 4 }}>
        {options.map(([v, nom]) => <option key={v} value={v}>{nom}</option>)}
      </select>
    </label>
  );
}

const nombre = (v: string, max: number) => Math.min(max, Number(v.replace(/\D/g, '')) || 0);

// Liste de lignes de texte
function Lignes({ valeurs, onChange, ajouter, max }: { valeurs: string[]; onChange: (v: string[]) => void; ajouter: string; max: number }) {
  return (
    <Liste<{ ligne: string }> elements={valeurs.map(ligne => ({ ligne }))} onChange={l => onChange(l.map(x => x.ligne))} max={max} ajouter={ajouter} vide={{ ligne: '' }}
      rendu={(x, m) => <Champ label="Ligne" valeur={x.ligne} onChange={v => m({ ligne: v })} max={100} />} />
  );
}

export default function ConfigTemplateEcoleCuisine({ vendeurId, onSauvegarde }: Props) {
  return (
    <CadreEditeurVitrine<ConfigEcoleCuisine>
      vendeurId={vendeurId}
      cle="ecoleCuisine"
      nom="votre site"
      defaut={CONFIG_CUISINE_DEFAUT}
      completer={completerCuisine}
      lire={lireConfigCuisine}
      onSauvegarde={onSauvegarde}
      onglets={ONGLETS}
      apercu={config => <TemplateEcoleCuisine config={config} vendeurId={Number(vendeurId)} isPreview />}
      panneau={(onglet, config, maj: Maj, outils) => {
        const champ = (cle: CleTexte, label: string, max = 80, lignes?: number) => (
          <Champ key={cle} label={label} valeur={config[cle] as string} onChange={v => maj(cle, v)} max={max} lignes={lignes} />
        );
        const photo = (cle: CleTexte, label: string) => <ChampPhoto label={label} valeur={config[cle] as string} onChange={v => maj(cle, v)} outils={outils} />;
        // titre en deux parties : la seconde est en couleur et en italique
        const titres = (base: string, cles: [CleTexte, CleTexte, CleTexte]) => (
          <>
            <Titre>{base}</Titre>
            {champ(cles[0], 'Petit titre', 40)}
            {champ(cles[1], 'Titre', 60)}
            {champ(cles[2], 'Titre (partie en couleur)', 60)}
          </>
        );

        return (
          <>
            {onglet === 'identite' && (
              <>
                <Titre>Votre école</Titre>
                {champ('nomEcole', 'Nom de l’école', 50)}
                {champ('surNom', 'Mention au-dessus du nom', 40)}
                {champ('tagline', 'Grand titre (1re ligne)', 40)}
                {champ('sousTagline', 'Grand titre (2e ligne, en italique)', 40)}
                {champ('philosophie', 'Citation', 150)}
                {champ('descriptionHero', 'Texte d’accueil', 600, 4)}
                {champ('boutonAteliersTexte', 'Bouton vers les ateliers', 40)}
                {champ('boutonSurpriseTexte', 'Bouton « surprise » (vide = masqué)', 40)}
                <ChampVirgules label="Émojis de la pluie d’épices" valeurs={config.epices} onChange={v => maj('epices', v)} />
                {champ('defilerTexte', 'Mention « Défiler » (vide = masquée)', 20)}
                <Reinitialiser onConfirmer={() => (Object.keys(CONFIG_CUISINE_DEFAUT) as (keyof ConfigEcoleCuisine)[]).forEach(k => maj(k, CONFIG_CUISINE_DEFAUT[k]))} />
              </>
            )}

            {onglet === 'apparence' && (
              <>
                <Titre>Palettes prêtes</Titre>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 16 }}>
                  {PALETTES.map(p => (
                    <button key={p.nom} type="button" onClick={() => { maj('couleurFond', p.cf); maj('couleurBrique', p.cb); maj('couleurOr', p.co); maj('couleurFondSombre', p.cfs); }}
                      style={{ padding: 8, borderRadius: 8, cursor: 'pointer', fontSize: 11, fontWeight: 700, color: p.cb, background: p.cf, border: `2px solid ${config.couleurBrique === p.cb && config.couleurFond === p.cf ? p.cb : '#e5e7eb'}` }}>
                      <span style={{ display: 'flex', justifyContent: 'center', gap: 3, marginBottom: 4 }}>
                        {[p.cf, p.cb, p.co, p.cfs].map((c, i) => <span key={i} style={{ width: 14, height: 14, borderRadius: 3, background: c, border: '1px solid rgba(0,0,0,.15)' }} />)}
                      </span>
                      {p.nom}
                    </button>
                  ))}
                </div>
                <Titre>Couleurs une à une</Titre>
                {COULEURS.map(([cle, label]) => <Couleur key={cle} label={label} valeur={config[cle] as string} onChange={v => maj(cle, v)} />)}
                <Note>Si vous choisissez un fond foncé, pensez à mettre un texte pâle (et un fond foncé pour les cartes).</Note>
              </>
            )}

            {onglet === 'sections' && <Sections sections={config.sections} onChange={(l: SectionConfig[]) => maj('sections', l)} />}

            {onglet === 'photos' && (
              <>
                {photo('photoHero', 'Grande photo du haut')}
                {photo('photoAPropos1', 'À propos (grande)')}
                {photo('photoAPropos2', 'À propos (2e)')}
                {photo('photoAPropos3', 'À propos (3e, avec bordure)')}
              </>
            )}

            {onglet === 'bandeau' && (
              <>
                <Titre>Messages du bandeau défilant</Titre>
                <Lignes valeurs={config.ticker} onChange={v => maj('ticker', v)} ajouter="+ Ajouter un message" max={30} />
              </>
            )}

            {onglet === 'stats' && (
              <Liste<ConfigEcoleCuisine['stats'][number]> elements={config.stats} onChange={l => maj('stats', l)} max={8} ajouter="+ Ajouter un chiffre" vide={{ icone: '⭐', valeur: '', label: '' }}
                rendu={(x, m) => (
                  <>
                    <Champ label="Icône" valeur={x.icone} onChange={v => m({ icone: v })} max={8} />
                    <Champ label="Valeur" valeur={x.valeur} onChange={v => m({ valeur: v })} max={20} />
                    <Champ label="Libellé" valeur={x.label} onChange={v => m({ label: v })} max={50} />
                  </>
                )} />
            )}

            {onglet === 'plats' && (
              <>
                {champ('platsSurtitre', 'Petit titre', 40)}
                {champ('chefLabel', 'Mot « Chef »', 20)}
                {champ('tempsLabel', 'Mot « Temps »', 20)}
                {champ('niveauLabel', 'Mot « Niveau »', 20)}
                <Titre>Plats</Titre>
                <Liste<PlatSignature> elements={config.plats} onChange={l => maj('plats', l)} max={12} ajouter="+ Ajouter un plat" vide={{ nom: 'Nouveau plat', description: '', photo: '', chef: '', difficulte: 3, temps: '30 min', categorie: 'Plat' }}
                  rendu={(x, m) => (
                    <>
                      <Champ label="Nom" valeur={x.nom} onChange={v => m({ nom: v })} max={80} />
                      <Champ label="Catégorie (bouton)" valeur={x.categorie} onChange={v => m({ categorie: v })} max={30} />
                      <ChampPhoto label="Photo" valeur={x.photo} onChange={v => m({ photo: v })} outils={outils} />
                      <Champ label="Description" valeur={x.description} onChange={v => m({ description: v })} max={300} lignes={3} />
                      <Champ label="Chef" valeur={x.chef} onChange={v => m({ chef: v })} max={60} />
                      <Champ label="Temps" valeur={x.temps} onChange={v => m({ temps: v })} max={20} />
                      <Choix label="Difficulté" valeur={x.difficulte} options={[1, 2, 3, 4, 5].map(n => [n, `${n} ★`])} onChange={v => m({ difficulte: Number(v) })} />
                    </>
                  )} />
              </>
            )}

            {onglet === 'apropos' && (
              <>
                {titres('Titres', ['aproposSurtitre', 'aproposTitre', 'aproposTitreAccent'])}
                {champ('descriptionAPropos', 'Texte', 1500, 6)}
                {champ('pastilleChiffre', 'Pastille : chiffre (vide = pastille masquée)', 10)}
                {champ('pastilleTexte', 'Pastille : texte', 30)}
                {champ('boutonSavoirTexte', 'Bouton vers les chefs (vide = masqué)', 40)}
              </>
            )}

            {onglet === 'cours' && (
              <>
                {titres('Titres', ['coursSurtitre', 'coursTitre', 'coursTitreAccent'])}
                {champ('coursBouton', 'Bouton à droite du titre', 40)}
                {champ('reserverTexte', 'Bouton de chaque atelier', 30)}
                {champ('placesTexte', 'Mot « places »', 20)}
                <Titre>Ateliers</Titre>
                <Liste<CoursAtelier> elements={config.cours} onChange={l => maj('cours', l)} max={12} ajouter="+ Ajouter un atelier" vide={{ titre: 'Nouvel atelier', description: '', photo: '', duree: '4h', niveau: 'Débutant', places: 8, prix: '120$', inclus: [], themes: [] }}
                  rendu={(x, m) => (
                    <>
                      <Champ label="Titre" valeur={x.titre} onChange={v => m({ titre: v })} max={80} />
                      <ChampPhoto label="Photo" valeur={x.photo} onChange={v => m({ photo: v })} outils={outils} />
                      <Choix label="Niveau" valeur={x.niveau} options={['Débutant', 'Intermédiaire', 'Expert'].map(n => [n, n])} onChange={v => m({ niveau: v as CoursAtelier['niveau'] })} />
                      <Champ label="Durée" valeur={x.duree} onChange={v => m({ duree: v })} max={30} />
                      <Champ label="Prix" valeur={x.prix} onChange={v => m({ prix: v })} max={20} />
                      <Champ label="Nombre de places" valeur={String(x.places || '')} onChange={v => m({ places: nombre(v, 999) })} max={3} />
                      <Champ label="Description" valeur={x.description} onChange={v => m({ description: v })} max={400} lignes={4} />
                      <ChampVirgules label="Thèmes (séparés par des virgules)" valeurs={x.themes} onChange={v => m({ themes: v })} />
                      <ChampVirgules label="Inclus (séparés par des virgules)" valeurs={x.inclus} onChange={v => m({ inclus: v })} />
                    </>
                  )} />
                <Titre>Horaire (add-on Réservation)</Titre>
                <Note>La section d’horaire s’affiche avec l’add-on <strong>Réservation</strong> actif.</Note>
                {champ('planningSurtitre', 'Petit titre', 40)}
                {champ('planningTitre', 'Titre', 60)}
                {champ('planningTitreAccent', 'Titre (partie en couleur)', 60)}
                {champ('planningBouton', 'Bouton vers le formulaire', 40)}
              </>
            )}

            {onglet === 'chefs' && (
              <>
                {titres('Titres', ['chefsSurtitre', 'chefsTitre', 'chefsTitreAccent'])}
                {champ('prefixeChef', 'Mot devant le nom', 20)}
                {champ('anneesTexte', 'Texte après le nombre d’années', 40)}
                <Titre>Chefs</Titre>
                <Liste<ChefFormateur> elements={config.chefs} onChange={l => maj('chefs', l)} max={12} ajouter="+ Ajouter un chef" vide={{ nom: 'Nouveau chef', titre: '', specialite: '', bio: '', photo: '', etoiles: 0, annees: 10, signature: '' }}
                  rendu={(x, m) => (
                    <>
                      <Champ label="Nom" valeur={x.nom} onChange={v => m({ nom: v })} max={60} />
                      <ChampPhoto label="Photo" valeur={x.photo} onChange={v => m({ photo: v })} outils={outils} />
                      <Champ label="Titre" valeur={x.titre} onChange={v => m({ titre: v })} max={80} />
                      <Champ label="Spécialité" valeur={x.specialite} onChange={v => m({ specialite: v })} max={80} />
                      <Champ label="Plat signature" valeur={x.signature} onChange={v => m({ signature: v })} max={60} />
                      <Champ label="Années d’expérience" valeur={String(x.annees || '')} onChange={v => m({ annees: nombre(v, 99) })} max={2} />
                      <Choix label="Étoiles" valeur={x.etoiles || 0} options={[[0, 'Aucune'], [1, '1 ⭐'], [2, '2 ⭐⭐'], [3, '3 ⭐⭐⭐']]} onChange={v => m({ etoiles: Number(v) })} />
                      <Champ label="Biographie" valeur={x.bio} onChange={v => m({ bio: v })} max={600} lignes={4} />
                    </>
                  )} />
              </>
            )}

            {onglet === 'avis' && (
              <>
                {titres('Titres', ['avisSurtitre', 'avisTitre', 'avisTitreAccent'])}
                <Titre>Avis</Titre>
                <Liste<AvisCuisine> elements={config.avis} onChange={l => maj('avis', l)} max={12} ajouter="+ Ajouter un avis" vide={{ texte: '', auteur: '', cours: '', photo: '', note: 5 }}
                  rendu={(x, m) => (
                    <>
                      <Champ label="Texte" valeur={x.texte} onChange={v => m({ texte: v })} max={500} lignes={4} />
                      <Champ label="Auteur" valeur={x.auteur} onChange={v => m({ auteur: v })} max={60} />
                      <Champ label="Atelier suivi" valeur={x.cours} onChange={v => m({ cours: v })} max={60} />
                      <Choix label="Note" valeur={x.note} options={[5, 4, 3, 2, 1].map(n => [n, `${n} ★`])} onChange={v => m({ note: Number(v) })} />
                      <ChampPhoto label="Photo" valeur={x.photo} onChange={v => m({ photo: v })} outils={outils} />
                    </>
                  )} />
              </>
            )}

            {onglet === 'formules' && (
              <>
                <Note>Avec l’add-on <strong>Abonnement</strong> actif, vos vrais forfaits (<strong>Mes Abonnements › Mes forfaits</strong>) remplacent les formules ci-dessous sur le site.</Note>
                <Titre>Titres</Titre>
                {champ('formulesSurtitre', 'Petit titre', 40)}
                {champ('formulesTitre', 'Début du titre', 40)}
                {champ('formulesTitreAccent', 'Mot en couleur', 40)}
                {champ('formulesTitreFin', 'Fin du titre', 40)}
                {champ('formuleEtiquette', 'Mot au-dessus de chaque formule', 30)}
                {champ('recommandeTexte', 'Étiquette de la formule mise en avant', 30)}
                {champ('commencerTexte', 'Bouton de la formule mise en avant', 30)}
                {champ('selectionnerTexte', 'Bouton des autres formules', 30)}
                <Titre>Formules</Titre>
                <Liste<Formule> elements={config.formules} onChange={l => maj('formules', l)} max={6} ajouter="+ Ajouter une formule" vide={{ nom: 'Nouvelle formule', prix: '0$', periode: '/ atelier', description: '', inclus: [], populaire: false }}
                  rendu={(x, m) => (
                    <>
                      <Champ label="Nom" valeur={x.nom} onChange={v => m({ nom: v })} max={40} />
                      <Champ label="Prix" valeur={x.prix} onChange={v => m({ prix: v })} max={20} />
                      <Champ label="Période" valeur={x.periode} onChange={v => m({ periode: v })} max={30} />
                      <Champ label="Description" valeur={x.description} onChange={v => m({ description: v })} max={200} lignes={2} />
                      <ChampVirgules label="Inclus (séparés par des virgules)" valeurs={x.inclus} onChange={v => m({ inclus: v })} />
                      <label style={{ ...styleLibelle, display: 'flex', alignItems: 'center', gap: 8 }}>
                        <input type="checkbox" checked={!!x.populaire} onChange={e => m({ populaire: e.target.checked })} />
                        Mettre en avant
                      </label>
                    </>
                  )} />
              </>
            )}

            {onglet === 'faq' && (
              <>
                {titres('Titres', ['faqSurtitre', 'faqTitre', 'faqTitreAccent'])}
                <Titre>Questions</Titre>
                <Liste<ConfigEcoleCuisine['faq'][number]> elements={config.faq} onChange={l => maj('faq', l)} max={20} ajouter="+ Ajouter une question" vide={{ question: 'Nouvelle question ?', reponse: '' }}
                  rendu={(x, m) => (
                    <>
                      <Champ label="Question" valeur={x.question} onChange={v => m({ question: v })} max={150} />
                      <Champ label="Réponse" valeur={x.reponse} onChange={v => m({ reponse: v })} max={800} lignes={4} />
                    </>
                  )} />
              </>
            )}

            {onglet === 'coordonnees' && (
              <>
                <Note>Les demandes arrivent dans <strong>MESSAGERIE › Messages via formulaire contact</strong>. Les champs du formulaire se règlent aussi dans l’onglet <strong>✉️ Formulaire</strong>.</Note>
                <Titre>Coordonnées</Titre>
                {champ('adresse', 'Adresse', 120)}
                {champ('ville', 'Ville', 120)}
                {champ('telephone', 'Téléphone', 30)}
                {champ('email', 'Courriel', 120)}
                <Titre>Heures d’ouverture</Titre>
                <Lignes valeurs={config.horaires} onChange={v => maj('horaires', v)} ajouter="+ Ajouter une ligne" max={10} />
                <Titre>Réseaux sociaux (vide = masqué, # = icône sans lien)</Titre>
                {(['instagram', 'facebook', 'youtube'] as const).map(r => (
                  <Champ key={r} label={r.charAt(0).toUpperCase() + r.slice(1)} valeur={config.reseaux?.[r] || ''} onChange={v => maj('reseaux', { ...config.reseaux, [r]: v })} placeholder="https://…" max={200} />
                ))}
                <Titre>Carte</Titre>
                {champ('coordGoogleMaps', 'Lien Google Maps (facultatif)', 1000, 3)}
                <Note>Vide : la carte suit votre adresse et votre ville. Seul un lien Google Maps est accepté.</Note>
                {titres('Textes de la section', ['contactSurtitre', 'contactTitre', 'contactTitreAccent'])}
                {champ('adresseLabel', 'Libellé de l’adresse', 30)}
                {champ('telephoneLabel', 'Libellé du téléphone', 30)}
                {champ('courrielLabel', 'Libellé du courriel', 30)}
                {champ('horairesLabel', 'Libellé des heures', 30)}
                <Titre>Textes du formulaire</Titre>
                {champ('formulaireTitre', 'Titre du formulaire', 60)}
                {champ('champNom', 'Champ « nom »', 40)}
                {champ('champNomExemple', 'Exemple pour le nom', 60)}
                {champ('champEmail', 'Champ « courriel »', 40)}
                {champ('champAtelier', 'Liste des ateliers', 40)}
                {champ('champAtelierChoix', 'Texte avant le choix d’atelier', 60)}
                {champ('champFormule', 'Liste des formules', 40)}
                {champ('champDate', 'Champ « date »', 40)}
                {champ('champPersonnes', 'Liste du nombre de personnes', 40)}
                <ChampVirgules label="Choix de personnes (vide = champ masqué)" valeurs={config.choixPersonnes} onChange={v => maj('choixPersonnes', v)} />
                {champ('champMessage', 'Champ « message »', 40)}
                {champ('champMessageExemple', 'Exemple pour le message', 100)}
                {champ('formulaireBouton', 'Bouton d’envoi', 60)}
                {champ('succesTitre', 'Titre après l’envoi', 60)}
                {champ('succesTexte', 'Message après l’envoi', 150, 2)}
              </>
            )}

            {onglet === 'menus' && (
              <>
                <Titre>Menu du haut</Titre>
                {champ('navAccueil', 'Accueil', 30)}
                {champ('navAteliers', 'Ateliers', 30)}
                {champ('navChefs', 'Chefs', 30)}
                {champ('navMenu', 'Menu', 30)}
                {champ('navReserver', 'Réserver', 30)}
                {champ('navBouton', 'Bouton du menu (vide = masqué)', 40)}
                <Titre>Bas de page</Titre>
                {champ('piedNavigation', 'Titre de la colonne navigation', 30)}
                {champ('piedAteliers', 'Titre de la colonne ateliers', 30)}
                {champ('piedContact', 'Titre de la colonne contact', 30)}
                {champ('piedDroits', 'Mention après le nom', 60)}
                {champ('partenairesTitre', 'Titre des partenaires (add-on Pub sponsor)', 60)}
                <Note>La politique de confidentialité se rédige dans <strong>Mes politiques</strong>.</Note>
              </>
            )}
          </>
        );
      }}
    />
  );
}