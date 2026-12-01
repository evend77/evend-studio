// src/pages/gestionnaire/ConfigTemplateEquitation.tsx
// e-Vend Studio — Page config du template « Centre d'Équitation » (cours-equitation)
// Le contenu est enregistré dans config.equitation du site (les anciens réglages « à plat » sont repris au chargement).

import { useEffect, useState } from 'react';
import TemplateEquitation, { CHEVAL_DEFAUT, CONFIG_EQUITATION_DEFAUT, completerEquitation, lireConfigEquitation } from '../../templates/TemplateEquitation';
import type { ConfigEquitation, SectionConfig, CoursEquitation, Cheval, Instructeur, AvisEquitation, FormulaireAbonnement, EvenementEquitation } from '../../templates/TemplateEquitation';
import CadreEditeurVitrine, { Champ, ChampPhoto, Liste, Titre, styleBouton, styleChamp } from './CadreEditeurVitrine';

const ONGLETS = [
  { id: 'identite', nom: '🏷️ Identité' },
  { id: 'entete', nom: '🐎 Cheval et entête' },
  { id: 'apparence', nom: '🎨 Couleurs' },
  { id: 'sections', nom: '📐 Sections' },
  { id: 'photos', nom: '📸 Photos' },
  { id: 'stats', nom: '📊 Chiffres' },
  { id: 'cours', nom: '🏇 Cours' },
  { id: 'chevaux', nom: '🐴 Chevaux' },
  { id: 'apropos', nom: '📖 À propos' },
  { id: 'instructeurs', nom: '⭐ Instructeurs' },
  { id: 'palmares', nom: '🏆 Palmarès' },
  { id: 'evenements', nom: '📅 Événements' },
  { id: 'avis', nom: '💬 Avis' },
  { id: 'abonnements', nom: '💰 Tarifs' },
  { id: 'faq', nom: '❓ FAQ' },
  { id: 'coordonnees', nom: '📍 Coordonnées' },
  { id: 'menus', nom: '🔤 Menus et bas de page' },
];

const PALETTES = [
  { nom: 'Bordeaux & Or (défaut)', cb: '#8b2635', co: '#c9a84c', cp: '#4a7c59', cf: '#faf8f3', cfs: '#1a0f0a' },
  { nom: 'Marine & Champagne', cb: '#1a3a5c', co: '#c9b07a', cp: '#4a7c59', cf: '#f8f9fa', cfs: '#0a0f18' },
  { nom: 'Vert Forêt & Or', cb: '#2d5a3d', co: '#c9a84c', cp: '#5a8a6a', cf: '#f5faf6', cfs: '#0a1510' },
  { nom: 'Brun & Caramel', cb: '#6b3a1f', co: '#d4874a', cp: '#6b8f59', cf: '#fdf8f5', cfs: '#150a05' },
  { nom: 'Noir & Or', cb: '#1a1a1a', co: '#c9a84c', cp: '#4a7c59', cf: '#fafafa', cfs: '#050505' },
  { nom: 'Bordeaux & Argent', cb: '#8b2635', co: '#b0b8c0', cp: '#4a7c59', cf: '#faf8f3', cfs: '#1a0f0a' },
];

const COULEURS: [keyof ConfigEquitation, string][] = [
  ['couleurFond', 'Fond clair'], ['couleurFondAlt', 'Fond des sections alternées'], ['couleurTexte', 'Texte sur fond clair'],
  ['couleurBordeaux', 'Accent principal (bordeaux)'], ['couleurOr', 'Accent or'], ['couleurOrFonce', 'Or foncé (médaillon, rubans)'], ['couleurPrairie', 'Herbe et prairie'],
  ['couleurFondSombre', 'Fond sombre (entête)'], ['couleurPied', 'Fond du bas de page'], ['couleurCarte', 'Cartes (haut)'], ['couleurCarte2', 'Cartes (bas)'], ['couleurFormulaire', 'Formulaire et formule mise en avant'],
  ['couleurTexteSombre', 'Texte sur fond sombre'], ['couleurTexteBouton', 'Texte sur les boutons'],
  ['couleurDebutant', 'Niveau débutant'], ['couleurIntermediaire', 'Niveau intermédiaire'], ['couleurAvance', 'Niveau avancé'], ['couleurCompetition', 'Niveau compétition'],
];

type Maj = <K extends keyof ConfigEquitation>(champ: K, valeur: ConfigEquitation[K]) => void;
type CleTexte = { [K in keyof ConfigEquitation]-?: ConfigEquitation[K] extends string ? K : never }[keyof ConfigEquitation];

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
      <input type="color" aria-label={label} value={valeur || '#8b2635'} onChange={e => onChange(e.target.value)} style={{ width: 46, height: 36, border: '1.5px solid #e5e7eb', borderRadius: 8, padding: 2, cursor: 'pointer' }} />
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

function Case({ label, coche, onChange }: { label: string; coche: boolean; onChange: (v: boolean) => void }) {
  return (
    <label style={{ ...styleLibelle, display: 'flex', alignItems: 'center', gap: 10, fontSize: 14, cursor: 'pointer' }}>
      <input type="checkbox" checked={coche} onChange={e => onChange(e.target.checked)} style={{ width: 18, height: 18 }} />
      {label}
    </label>
  );
}

function Curseur({ label, valeur, min, max, pas = 1, unite, onChange }: { label: string; valeur: number; min: number; max: number; pas?: number; unite: string; onChange: (v: number) => void }) {
  return (
    <label style={styleLibelle}>
      {label} : {valeur} {unite}
      <input type="range" aria-label={label} value={valeur} min={min} max={max} step={pas} onChange={e => onChange(Number(e.target.value))} style={{ width: '100%', display: 'block', marginTop: 6 }} />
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

export default function ConfigTemplateEquitation({ vendeurId, onSauvegarde }: Props) {
  return (
    <CadreEditeurVitrine<ConfigEquitation>
      vendeurId={vendeurId}
      cle="equitation"
      nom="votre site"
      defaut={CONFIG_EQUITATION_DEFAUT}
      completer={completerEquitation}
      lire={lireConfigEquitation}
      onSauvegarde={onSauvegarde}
      onglets={ONGLETS}
      apercu={config => <TemplateEquitation config={config} vendeurId={Number(vendeurId)} isPreview />}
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
                <Titre>Votre centre</Titre>
                {champ('nomCentre', 'Nom du centre', 50)}
                {champ('surNom', 'Mention au-dessus du nom', 40)}
                {champ('tagline', 'Grand titre (1re ligne)', 40)}
                {champ('sousTagline', 'Grand titre (2e ligne, en italique)', 40)}
                {champ('descriptionHero', 'Texte d’accueil', 600, 4)}
                {champ('boutonCoursTexte', 'Bouton vers les cours', 40)}
                {champ('boutonVisiteTexte', 'Bouton de visite (vide = masqué)', 40)}
                <Titre>Infos sous les boutons</Titre>
                {champ('fondee', 'Année de fondation', 10)}
                {champ('badgeFondee', 'Libellé de l’année', 30)}
                {champ('nbChevaux', 'Nombre de chevaux', 30)}
                {champ('badgeChevaux', 'Libellé des chevaux', 30)}
                {champ('superficie', 'Superficie', 30)}
                {champ('badgeSuperficie', 'Libellé de la superficie', 30)}
                <Reinitialiser onConfirmer={() => (Object.keys(CONFIG_EQUITATION_DEFAUT) as (keyof ConfigEquitation)[]).forEach(k => maj(k, CONFIG_EQUITATION_DEFAUT[k]))} />
              </>
            )}

            {onglet === 'entete' && (
              <>
                <Titre>Photo de fond</Titre>
                {photo('photoHero', 'Photo de fond de l’entête')}
                <Curseur label="Noirceur de la photo" valeur={config.noirceurPhoto} min={0} max={90} unite="%" onChange={v => maj('noirceurPhoto', v)} />

                <Titre>Cheval au galop</Titre>
                <Case label="Afficher le cheval" coche={config.chevalActif} onChange={v => maj('chevalActif', v)} />
                <Curseur label="Taille" valeur={config.chevalTaille} min={50} max={200} pas={5} unite="%" onChange={v => maj('chevalTaille', v)} />
                <Curseur label="Durée d’une traversée (plus petit = plus vite)" valeur={config.chevalDuree} min={3} max={20} unite="s" onChange={v => maj('chevalDuree', v)} />
                <Case label="Le cheval repasse" coche={config.chevalRepete} onChange={v => maj('chevalRepete', v)} />
                <Curseur label="Attente entre deux passages" valeur={config.chevalPause} min={0} max={60} unite="s" onChange={v => maj('chevalPause', v)} />
                <Case label="Aller-retour (il revient en sens inverse)" coche={config.chevalAllerRetour} onChange={v => maj('chevalAllerRetour', v)} />

                <Titre>Lumière derrière le cheval</Titre>
                <Choix label="Lumière" valeur={config.lueurStyle} options={[['doree', 'Lueur dorée'], ['aucune', 'Sans lumière']]} onChange={v => maj('lueurStyle', v)} />
                {config.lueurStyle === 'doree' && <Couleur label="Couleur de la lueur" valeur={config.couleurLueur} onChange={v => maj('couleurLueur', v)} />}

                <Titre>Herbe et poussière</Titre>
                <Case label="Herbe qui bouge au vent" coche={config.herbeActive} onChange={v => maj('herbeActive', v)} />
                {config.herbeActive && <Couleur label="Couleur de l’herbe" valeur={config.couleurPrairie} onChange={v => maj('couleurPrairie', v)} />}
                <Case label="Poussière sous les sabots" coche={config.poussiereActive} onChange={v => maj('poussiereActive', v)} />
                {config.poussiereActive && <Couleur label="Couleur de la poussière" valeur={config.couleurPoussiere} onChange={v => maj('couleurPoussiere', v)} />}

                <Titre>Votre propre cheval (facultatif)</Titre>
                <Note>Il faut une image <strong>animée à fond transparent</strong> (GIF, ou WebP de moins de 1,5 Mo et de 2000 px maximum), le cheval tourné vers la droite. Vide : le cheval fourni.</Note>
                <ChampPhoto label="Image du cheval" valeur={config.chevalImage} onChange={v => maj('chevalImage', v)} outils={outils} />
                {!config.chevalImage && <img src={CHEVAL_DEFAUT} alt="Cheval fourni" style={{ width: 160, display: 'block', background: '#ddd5c5', borderRadius: 8 }} />}
              </>
            )}

            {onglet === 'apparence' && (
              <>
                <Titre>Palettes prêtes</Titre>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 16 }}>
                  {PALETTES.map(p => (
                    <button key={p.nom} type="button" onClick={() => { maj('couleurFond', p.cf); maj('couleurBordeaux', p.cb); maj('couleurOr', p.co); maj('couleurPrairie', p.cp); maj('couleurFondSombre', p.cfs); }}
                      style={{ padding: 8, borderRadius: 8, cursor: 'pointer', fontSize: 11, fontWeight: 700, color: p.cb, background: p.cf, border: `2px solid ${config.couleurBordeaux === p.cb && config.couleurOr === p.co && config.couleurFond === p.cf ? p.cb : '#e5e7eb'}` }}>
                      <span style={{ display: 'flex', justifyContent: 'center', gap: 3, marginBottom: 4 }}>
                        {[p.cf, p.cb, p.co, p.cp, p.cfs].map((c, i) => <span key={i} style={{ width: 14, height: 14, borderRadius: 3, background: c, border: '1px solid rgba(0,0,0,.15)' }} />)}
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
                <Note>La grande photo de l’entête est dans l’onglet <strong>🐎 Cheval et entête</strong>. Les autres photos sont avec leur contenu (cours, chevaux, instructeurs, avis).</Note>
                {photo('photoAPropos1', 'À propos (grande)')}
                {photo('photoAPropos2', 'À propos (2e)')}
                {photo('photoAPropos3', 'À propos (3e)')}
                {photo('photoBanner', 'Fond discret du palmarès et des tarifs')}
              </>
            )}

            {onglet === 'stats' && (
              <Liste<ConfigEquitation['stats'][number]> elements={config.stats} onChange={l => maj('stats', l)} max={8} ajouter="+ Ajouter un chiffre" vide={{ icone: '⭐', valeur: '', label: '' }}
                rendu={(x, m) => (
                  <>
                    <Champ label="Icône" valeur={x.icone} onChange={v => m({ icone: v })} max={8} />
                    <Champ label="Valeur" valeur={x.valeur} onChange={v => m({ valeur: v })} max={20} />
                    <Champ label="Libellé" valeur={x.label} onChange={v => m({ label: v })} max={50} />
                  </>
                )} />
            )}

            {onglet === 'cours' && (
              <>
                {titres('Titres', ['coursSurtitre', 'coursTitre', 'coursTitreAccent'])}
                {champ('coursBouton', 'Bouton à droite du titre', 40)}
                {champ('reserverCoursTexte', 'Bouton de chaque cours', 30)}
                <Titre>Cours</Titre>
                <Liste<CoursEquitation> elements={config.cours} onChange={l => maj('cours', l)} max={12} ajouter="+ Ajouter un cours" vide={{ titre: 'Nouveau cours', description: '', photo: '', niveau: 'Débutant', age: 'Tous âges', duree: '60 min', prix: '65$', inclus: [], disciplines: [] }}
                  rendu={(x, m) => (
                    <>
                      <Champ label="Titre" valeur={x.titre} onChange={v => m({ titre: v })} max={80} />
                      <ChampPhoto label="Photo" valeur={x.photo} onChange={v => m({ photo: v })} outils={outils} />
                      <Choix label="Niveau" valeur={x.niveau} options={['Débutant', 'Intermédiaire', 'Avancé', 'Compétition'].map(n => [n, n])} onChange={v => m({ niveau: v as CoursEquitation['niveau'] })} />
                      <Champ label="Âge" valeur={x.age} onChange={v => m({ age: v })} max={30} />
                      <Champ label="Durée" valeur={x.duree} onChange={v => m({ duree: v })} max={30} />
                      <Champ label="Prix" valeur={x.prix} onChange={v => m({ prix: v })} max={20} />
                      <Champ label="Description" valeur={x.description} onChange={v => m({ description: v })} max={400} lignes={4} />
                      <ChampVirgules label="Disciplines (séparées par des virgules)" valeurs={x.disciplines} onChange={v => m({ disciplines: v })} />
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

            {onglet === 'chevaux' && (
              <>
                {titres('Titres', ['chevauxSurtitre', 'chevauxTitre', 'chevauxTitreAccent'])}
                {champ('ageTexte', 'Mot après l’âge', 20)}
                <Titre>Vos chevaux (carrousel)</Titre>
                <Liste<Cheval> elements={config.chevaux} onChange={l => maj('chevaux', l)} max={20} ajouter="+ Ajouter un cheval" vide={{ nom: 'Nouveau', race: '', age: 5, description: '', photo: '', discipline: 'Tous niveaux', caracteristiques: [] }}
                  rendu={(x, m) => (
                    <>
                      <Champ label="Nom" valeur={x.nom} onChange={v => m({ nom: v })} max={40} />
                      <ChampPhoto label="Photo" valeur={x.photo} onChange={v => m({ photo: v })} outils={outils} />
                      <Champ label="Race" valeur={x.race} onChange={v => m({ race: v })} max={40} />
                      <Champ label="Âge" valeur={String(x.age || '')} onChange={v => m({ age: nombre(v, 60) })} max={2} />
                      <Champ label="Discipline" valeur={x.discipline} onChange={v => m({ discipline: v })} max={60} />
                      <Champ label="Description" valeur={x.description} onChange={v => m({ description: v })} max={300} lignes={3} />
                      <ChampVirgules label="Caractéristiques (séparées par des virgules)" valeurs={x.caracteristiques} onChange={v => m({ caracteristiques: v })} />
                    </>
                  )} />
              </>
            )}

            {onglet === 'apropos' && (
              <>
                {titres('Titres', ['aproposSurtitre', 'aproposTitre', 'aproposTitreAccent'])}
                {champ('descriptionAPropos', 'Texte', 1500, 6)}
                {champ('citation', 'Citation', 150)}
                {champ('auteurCitation', 'Auteur de la citation', 60)}
                {champ('medaillonTexte', 'Mot sous l’année (médaillon)', 20)}
                {champ('boutonEcurieTexte', 'Bouton vers le formulaire (vide = masqué)', 40)}
              </>
            )}

            {onglet === 'instructeurs' && (
              <>
                {titres('Titres', ['equipeSurtitre', 'equipeTitre', 'equipeTitreAccent'])}
                {champ('anneesTexte', 'Texte après le nombre d’années', 40)}
                {champ('savoirTexte', 'Mention pour ouvrir', 30)}
                {champ('masquerTexte', 'Mention pour fermer', 30)}
                <Titre>Instructeurs</Titre>
                <Liste<Instructeur> elements={config.instructeurs} onChange={l => maj('instructeurs', l)} max={12} ajouter="+ Ajouter un instructeur" vide={{ nom: 'Nouveau', titre: '', specialite: '', bio: '', photo: '', palmares: [], annees: 5, citation: '' }}
                  rendu={(x, m) => (
                    <>
                      <Champ label="Nom" valeur={x.nom} onChange={v => m({ nom: v })} max={60} />
                      <ChampPhoto label="Photo" valeur={x.photo} onChange={v => m({ photo: v })} outils={outils} />
                      <Champ label="Titre" valeur={x.titre} onChange={v => m({ titre: v })} max={80} />
                      <Champ label="Spécialité" valeur={x.specialite} onChange={v => m({ specialite: v })} max={80} />
                      <Champ label="Années d’expérience" valeur={String(x.annees || '')} onChange={v => m({ annees: nombre(v, 80) })} max={2} />
                      <Champ label="Citation" valeur={x.citation} onChange={v => m({ citation: v })} max={200} />
                      <Champ label="Biographie" valeur={x.bio} onChange={v => m({ bio: v })} max={600} lignes={4} />
                      <ChampVirgules label="Palmarès (séparés par des virgules)" valeurs={x.palmares} onChange={v => m({ palmares: v })} />
                    </>
                  )} />
              </>
            )}

            {onglet === 'palmares' && (
              <>
                {titres('Titres', ['palmaresSurtitre', 'palmaresTitre', 'palmaresTitreAccent'])}
                <Titre>Titres remportés</Titre>
                <Liste<ConfigEquitation['palmares'][number]> elements={config.palmares} onChange={l => maj('palmares', l)} max={20} ajouter="+ Ajouter un titre" vide={{ annee: String(new Date().getFullYear()), titre: 'Nouveau titre', discipline: '' }}
                  rendu={(x, m) => (
                    <>
                      <Champ label="Année" valeur={x.annee} onChange={v => m({ annee: v })} max={10} />
                      <Champ label="Titre" valeur={x.titre} onChange={v => m({ titre: v })} max={100} />
                      <Champ label="Discipline" valeur={x.discipline} onChange={v => m({ discipline: v })} max={60} />
                    </>
                  )} />
              </>
            )}

            {onglet === 'evenements' && (
              <>
                {titres('Titres', ['agendaSurtitre', 'agendaTitre', 'agendaTitreAccent'])}
                {champ('agendaBouton', 'Bouton à droite du titre (vide = masqué)', 40)}
                {champ('inscrireTexte', 'Bouton de chaque événement (vide = masqué)', 30)}
                <Titre>Événements</Titre>
                <Liste<EvenementEquitation> elements={config.evenements} onChange={l => maj('evenements', l)} max={20} ajouter="+ Ajouter un événement" vide={{ titre: 'Nouvel événement', date: `1 janvier ${new Date().getFullYear() + 1}`, description: '', type: 'Stage' }}
                  rendu={(x, m) => (
                    <>
                      <Champ label="Titre" valeur={x.titre} onChange={v => m({ titre: v })} max={80} />
                      <Champ label="Date (jour mois année)" valeur={x.date} onChange={v => m({ date: v })} max={40} />
                      <Choix label="Type" valeur={x.type} options={['Portes ouvertes', 'Compétition', 'Stage', 'Atelier', 'Fête'].map(t => [t, t])} onChange={v => m({ type: v })} />
                      <Champ label="Description" valeur={x.description} onChange={v => m({ description: v })} max={400} lignes={3} />
                    </>
                  )} />
              </>
            )}

            {onglet === 'avis' && (
              <>
                {titres('Titres', ['avisSurtitre', 'avisTitre', 'avisTitreAccent'])}
                <Titre>Avis</Titre>
                <Liste<AvisEquitation> elements={config.avis} onChange={l => maj('avis', l)} max={12} ajouter="+ Ajouter un avis" vide={{ texte: '', auteur: '', cours: '', photo: '', note: 5, depuis: '' }}
                  rendu={(x, m) => (
                    <>
                      <Champ label="Texte" valeur={x.texte} onChange={v => m({ texte: v })} max={500} lignes={4} />
                      <Champ label="Auteur" valeur={x.auteur} onChange={v => m({ auteur: v })} max={60} />
                      <Champ label="Cours suivi" valeur={x.cours} onChange={v => m({ cours: v })} max={60} />
                      <Champ label="Depuis" valeur={x.depuis} onChange={v => m({ depuis: v })} max={60} />
                      <Choix label="Note" valeur={x.note} options={[5, 4, 3, 2, 1].map(n => [n, `${n} ★`])} onChange={v => m({ note: Number(v) })} />
                      <ChampPhoto label="Photo" valeur={x.photo} onChange={v => m({ photo: v })} outils={outils} />
                    </>
                  )} />
              </>
            )}

            {onglet === 'abonnements' && (
              <>
                <Note>Avec l’add-on <strong>Abonnement</strong> actif, vos vrais forfaits (<strong>Mes Abonnements › Mes forfaits</strong>) remplacent les formules ci-dessous sur le site.</Note>
                <Titre>Titres</Titre>
                {champ('formulesSurtitre', 'Petit titre', 40)}
                {champ('formulesTitre', 'Début du titre', 40)}
                {champ('formulesTitreAccent', 'Mot en couleur', 40)}
                {champ('formulesTitreFin', 'Fin du titre', 40)}
                {champ('formuleEtiquette', 'Mot au-dessus de chaque formule', 30)}
                {champ('populaireTexte', 'Étiquette de la formule mise en avant', 30)}
                {champ('abonnerTexte', 'Bouton de la formule mise en avant', 30)}
                {champ('selectionnerTexte', 'Bouton des autres formules', 30)}
                <Titre>Formules</Titre>
                <Liste<FormulaireAbonnement> elements={config.abonnements} onChange={l => maj('abonnements', l)} max={6} ajouter="+ Ajouter une formule" vide={{ nom: 'Nouvelle formule', prix: '0$', periode: '/ mois', description: '', inclus: [], populaire: false }}
                  rendu={(x, m) => (
                    <>
                      <Champ label="Nom" valeur={x.nom} onChange={v => m({ nom: v })} max={40} />
                      <Champ label="Prix" valeur={x.prix} onChange={v => m({ prix: v })} max={20} />
                      <Champ label="Période" valeur={x.periode} onChange={v => m({ periode: v })} max={30} />
                      <Champ label="Description" valeur={x.description} onChange={v => m({ description: v })} max={200} lignes={2} />
                      <ChampVirgules label="Inclus (séparés par des virgules)" valeurs={x.inclus} onChange={v => m({ inclus: v })} />
                      <Case label="Mettre en avant" coche={!!x.populaire} onChange={v => m({ populaire: v })} />
                    </>
                  )} />
              </>
            )}

            {onglet === 'faq' && (
              <>
                {titres('Titres', ['faqSurtitre', 'faqTitre', 'faqTitreAccent'])}
                <Titre>Questions</Titre>
                <Liste<ConfigEquitation['faq'][number]> elements={config.faq} onChange={l => maj('faq', l)} max={20} ajouter="+ Ajouter une question" vide={{ question: 'Nouvelle question ?', reponse: '' }}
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
                {champ('telephone', 'Téléphone (affiché sur le bouton du menu)', 30)}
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
                {champ('champPrenom', 'Champ « prénom »', 40)}
                {champ('champNom', 'Champ « nom »', 40)}
                {champ('champEmail', 'Champ « courriel »', 40)}
                {champ('champTelephone', 'Champ « téléphone »', 40)}
                {champ('champCours', 'Liste des cours', 40)}
                {champ('champCoursChoix', 'Texte avant le choix du cours', 60)}
                {champ('choixVisite', 'Choix « visite » dans la liste (vide = absent)', 60)}
                {champ('champNiveau', 'Liste des niveaux', 40)}
                {champ('champNiveauChoix', 'Texte avant le choix du niveau', 60)}
                <ChampVirgules label="Niveaux proposés (vide = champ masqué)" valeurs={config.choixNiveaux} onChange={v => maj('choixNiveaux', v)} />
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
                {champ('navCours', 'Cours', 30)}
                {champ('navChevaux', 'Chevaux', 30)}
                {champ('navInstructeurs', 'Instructeurs', 30)}
                {champ('navReserver', 'Réserver', 30)}
                <Titre>Bas de page</Titre>
                {champ('piedNavigation', 'Titre de la colonne navigation', 30)}
                {champ('piedLienCours', 'Lien vers les cours', 30)}
                {champ('piedLienContact', 'Lien vers le contact', 30)}
                {champ('piedCours', 'Titre de la colonne cours', 30)}
                {champ('piedContact', 'Titre de la colonne contact', 30)}
                {champ('piedDevise', 'Devise (vide = masquée)', 60)}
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