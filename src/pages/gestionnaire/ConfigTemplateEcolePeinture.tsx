// src/pages/gestionnaire/ConfigTemplateEcolePeinture.tsx
// e-Vend Studio — Page config du template « École de Peinture » (cours-peinture)
// Le contenu est enregistré dans config.ecolePeinture du site (les anciens réglages « à plat » sont repris au chargement).

import { useEffect, useState } from 'react';
import TemplateEcolePeinture, { CONFIG_PEINTURE_DEFAUT, completerPeinture, lireConfigPeinture } from '../../templates/TemplateEcolePeinture';
import type { ConfigEcolePeinture, SectionConfig, CoursArt, ArtisteProfesseur, OeuvreEleve, AvisArt } from '../../templates/TemplateEcolePeinture';
import CadreEditeurVitrine, { Champ, ChampPhoto, Liste, Titre, styleBouton, styleChamp } from './CadreEditeurVitrine';

const ONGLETS = [
  { id: 'identite', nom: '🎨 Identité' },
  { id: 'apparence', nom: '🌈 Couleurs' },
  { id: 'sections', nom: '📐 Sections' },
  { id: 'photos', nom: '📸 Photos' },
  { id: 'stats', nom: '📊 Chiffres' },
  { id: 'cours', nom: '🖌️ Ateliers' },
  { id: 'galerie', nom: '🖼️ Galerie' },
  { id: 'apropos', nom: '📖 À propos' },
  { id: 'professeurs', nom: '⭐ Artistes' },
  { id: 'evenements', nom: '📅 Événements' },
  { id: 'avis', nom: '💬 Avis' },
  { id: 'abonnements', nom: '💳 Abonnements' },
  { id: 'faq', nom: '❓ FAQ' },
  { id: 'coordonnees', nom: '📍 Coordonnées' },
  { id: 'menus', nom: '🔤 Menus et bas de page' },
];

const PALETTE: [keyof ConfigEcolePeinture, string][] = [
  ['couleur1', 'Couleur 1 (rouge)'], ['couleur2', 'Couleur 2 (bleu)'], ['couleur3', 'Couleur 3 (jaune)'], ['couleur4', 'Couleur 4 (vert)'], ['couleur5', 'Couleur 5 (violet)'],
];
const AUTRES: [keyof ConfigEcolePeinture, string][] = [
  ['couleurFond', 'Fond clair'], ['couleurFondAlt', 'Fond des sections alternées'], ['couleurCarte', 'Fond des cartes et du formulaire'], ['couleurTexte', 'Texte sur fond clair'],
  ['couleurSombre', 'Fond sombre (haut, galerie, bas)'], ['couleurNav', 'Barre du haut'], ['couleurTexteSombre', 'Texte sur fond sombre'], ['couleurTexteBouton', 'Texte sur les couleurs vives'],
];

type Maj = <K extends keyof ConfigEcolePeinture>(champ: K, valeur: ConfigEcolePeinture[K]) => void;
type CleTexte = { [K in keyof ConfigEcolePeinture]-?: ConfigEcolePeinture[K] extends string ? K : never }[keyof ConfigEcolePeinture];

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
      <input type="color" aria-label={label} value={valeur || '#e63946'} onChange={e => onChange(e.target.value)} style={{ width: 46, height: 36, border: '1.5px solid #e5e7eb', borderRadius: 8, padding: 2, cursor: 'pointer' }} />
      <span style={{ fontSize: 14 }}>{label}</span>
    </div>
  );
}

export default function ConfigTemplateEcolePeinture({ vendeurId, onSauvegarde }: Props) {
  return (
    <CadreEditeurVitrine<ConfigEcolePeinture>
      vendeurId={vendeurId}
      cle="ecolePeinture"
      nom="votre site"
      defaut={CONFIG_PEINTURE_DEFAUT}
      completer={completerPeinture}
      lire={lireConfigPeinture}
      onSauvegarde={onSauvegarde}
      onglets={ONGLETS}
      apercu={config => <TemplateEcolePeinture config={config} vendeurId={Number(vendeurId)} isPreview />}
      panneau={(onglet, config, maj: Maj, outils) => {
        const champ = (cle: CleTexte, label: string, max = 80, lignes?: number) => (
          <Champ key={cle} label={label} valeur={config[cle] as string} onChange={v => maj(cle, v)} max={max} lignes={lignes} />
        );
        const photo = (cle: CleTexte, label: string) => <ChampPhoto label={label} valeur={config[cle] as string} onChange={v => maj(cle, v)} outils={outils} />;

        return (
          <>
            {onglet === 'identite' && (
              <>
                <Titre>Votre école</Titre>
                {champ('nomEcole', 'Nom de l’école', 50)}
                {champ('surNom', 'Petite mention sous le nom', 40)}
                {champ('heroSurtitre', 'Mot de bienvenue ({nom} = nom de l’école)', 80)}
                {champ('tagline', 'Grand titre (1re ligne)', 40)}
                {champ('sousTagline', 'Grand titre (2e ligne, arc-en-ciel)', 40)}
                {champ('descriptionHero', 'Texte d’accueil', 600, 4)}
                {champ('citation', 'Citation', 150)}
                {champ('auteurCitation', 'Auteur de la citation', 80)}
                {champ('boutonAteliersTexte', 'Bouton vers les ateliers', 40)}
                {champ('boutonEssaiTexte', 'Deuxième bouton (vide = masqué)', 40)}
                {champ('indiceEclaboussure', 'Phrase sur les éclaboussures (vide = masquée)', 100)}
                {champ('legendeCube', 'Texte sous le cube (vide = masqué)', 60)}
                <Reinitialiser onConfirmer={() => (Object.keys(CONFIG_PEINTURE_DEFAUT) as (keyof ConfigEcolePeinture)[]).forEach(k => maj(k, CONFIG_PEINTURE_DEFAUT[k]))} />
              </>
            )}

            {onglet === 'apparence' && (
              <>
                <Titre>Palette (5 couleurs)</Titre>
                {PALETTE.map(([cle, label]) => <Couleur key={cle} label={label} valeur={config[cle] as string} onChange={v => maj(cle, v)} />)}
                <Titre>Fonds et texte</Titre>
                {AUTRES.map(([cle, label]) => <Couleur key={cle} label={label} valeur={config[cle] as string} onChange={v => maj(cle, v)} />)}
                <Note>La couleur de chaque atelier se règle dans l’onglet Ateliers.</Note>
              </>
            )}

            {onglet === 'sections' && <Sections sections={config.sections} onChange={(l: SectionConfig[]) => maj('sections', l)} />}

            {onglet === 'photos' && (
              <>
                {photo('photoHero', 'Grande photo du haut')}
                {photo('photoAPropos1', 'À propos (grande)')}
                {photo('photoAPropos2', 'À propos (petite)')}
                {photo('photoBanner', 'Fond discret des témoignages')}
                <Note>Le cube montre les 6 premières photos de l’onglet Galerie.</Note>
              </>
            )}

            {onglet === 'stats' && (
              <Liste<ConfigEcolePeinture['stats'][number]> elements={config.stats} onChange={l => maj('stats', l)} max={8} ajouter="+ Ajouter un chiffre" vide={{ icone: '⭐', valeur: '', label: '' }}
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
                {champ('coursSurtitre', 'Petit titre', 40)}
                {champ('coursTitre', 'Titre', 60)}
                {champ('coursBouton', 'Bouton à droite du titre', 40)}
                {champ('reserverCoursTexte', 'Bouton de chaque atelier', 40)}
                <Titre>Ateliers</Titre>
                <Liste<CoursArt> elements={config.cours} onChange={l => maj('cours', l)} max={12} ajouter="+ Ajouter un atelier" vide={{ titre: 'Nouvel atelier', description: '', photo: '', medium: 'Acrylique', niveau: 'Débutant', duree: '3h', prix: '55$', inclus: [], couleurAccent: config.couleur1 }}
                  rendu={(x, m) => (
                    <>
                      <Champ label="Titre" valeur={x.titre} onChange={v => m({ titre: v })} max={80} />
                      <Couleur label="Couleur de l’atelier" valeur={x.couleurAccent} onChange={v => m({ couleurAccent: v })} />
                      <Champ label="Médium" valeur={x.medium} onChange={v => m({ medium: v })} max={30} />
                      <label style={styleLibelle}>
                        Niveau
                        <select value={x.niveau} onChange={e => m({ niveau: e.target.value as CoursArt['niveau'] })} style={{ ...styleChamp, marginTop: 4 }}>
                          {['Débutant', 'Intermédiaire', 'Avancé', 'Tous niveaux'].map(n => <option key={n} value={n}>{n}</option>)}
                        </select>
                      </label>
                      <Champ label="Durée" valeur={x.duree} onChange={v => m({ duree: v })} max={30} />
                      <Champ label="Prix" valeur={x.prix} onChange={v => m({ prix: v })} max={20} />
                      <Champ label="Description" valeur={x.description} onChange={v => m({ description: v })} max={400} lignes={4} />
                      <ChampPhoto label="Photo" valeur={x.photo} onChange={v => m({ photo: v })} outils={outils} />
                      <ChampVirgules label="Inclus (séparés par des virgules)" valeurs={x.inclus} onChange={v => m({ inclus: v })} />
                    </>
                  )} />
              </>
            )}

            {onglet === 'galerie' && (
              <>
                {champ('galerieSurtitre', 'Petit titre', 40)}
                {champ('galerieTitre', 'Titre', 60)}
                <Titre>Œuvres</Titre>
                <Liste<OeuvreEleve> elements={config.oeuvresEleves} onChange={l => maj('oeuvresEleves', l)} max={20} ajouter="+ Ajouter une œuvre" vide={{ titre: 'Nouvelle œuvre', eleve: '', photo: '', medium: '', cours: '', annee: '2027' }}
                  rendu={(x, m) => (
                    <>
                      <ChampPhoto label="Photo" valeur={x.photo} onChange={v => m({ photo: v })} outils={outils} />
                      <Champ label="Titre" valeur={x.titre} onChange={v => m({ titre: v })} max={80} />
                      <Champ label="Élève" valeur={x.eleve} onChange={v => m({ eleve: v })} max={60} />
                      <Champ label="Médium" valeur={x.medium} onChange={v => m({ medium: v })} max={30} />
                      <Champ label="Atelier" valeur={x.cours} onChange={v => m({ cours: v })} max={60} />
                      <Champ label="Année" valeur={x.annee} onChange={v => m({ annee: v })} max={10} />
                    </>
                  )} />
              </>
            )}

            {onglet === 'apropos' && (
              <>
                {champ('aproposSurtitre', 'Petit titre', 40)}
                {champ('aproposTitre', 'Titre', 60)}
                {champ('descriptionAPropos', 'Texte', 1500, 7)}
                {champ('fondee', 'Année de fondation (vide = pastille masquée)', 10)}
                {champ('fondeeLabel', 'Mot sous l’année', 20)}
                {champ('boutonVisiterTexte', 'Bouton vers l’adresse et la carte (vide = masqué)', 40)}
                <Titre>Valeurs</Titre>
                <Liste<ConfigEcolePeinture['atouts'][number]> elements={config.atouts} onChange={l => maj('atouts', l)} max={8} ajouter="+ Ajouter une valeur" vide={{ icone: '⭐', titre: '', description: '' }}
                  rendu={(x, m) => (
                    <>
                      <Champ label="Icône" valeur={x.icone} onChange={v => m({ icone: v })} max={8} />
                      <Champ label="Titre" valeur={x.titre} onChange={v => m({ titre: v })} max={60} />
                      <Champ label="Description" valeur={x.description} onChange={v => m({ description: v })} max={150} />
                    </>
                  )} />
              </>
            )}

            {onglet === 'professeurs' && (
              <>
                {champ('profsSurtitre', 'Petit titre', 40)}
                {champ('profsTitre', 'Titre', 60)}
                {champ('anneesTexte', 'Texte après le nombre d’années', 60)}
                {champ('masquerTexte', 'Texte pour refermer la fiche', 30)}
                <Titre>Artistes</Titre>
                <Liste<ArtisteProfesseur> elements={config.professeurs} onChange={l => maj('professeurs', l)} max={12} ajouter="+ Ajouter un artiste" vide={{ nom: 'Nouvel artiste', titre: '', specialite: '', bio: '', photo: '', oeuvreSignature: '', expositions: [], citation: '', annees: 5 }}
                  rendu={(x, m) => (
                    <>
                      <Champ label="Nom" valeur={x.nom} onChange={v => m({ nom: v })} max={60} />
                      <Champ label="Titre" valeur={x.titre} onChange={v => m({ titre: v })} max={80} />
                      <Champ label="Spécialité" valeur={x.specialite} onChange={v => m({ specialite: v })} max={80} />
                      <ChampPhoto label="Photo" valeur={x.photo} onChange={v => m({ photo: v })} outils={outils} />
                      <Champ label="Années d’expérience" valeur={String(x.annees || '')} onChange={v => m({ annees: Math.min(99, Number(v.replace(/\D/g, '')) || 0) })} max={2} />
                      <Champ label="Biographie" valeur={x.bio} onChange={v => m({ bio: v })} max={800} lignes={5} />
                      <Champ label="Citation" valeur={x.citation} onChange={v => m({ citation: v })} max={150} />
                      <Champ label="Œuvre signature" valeur={x.oeuvreSignature} onChange={v => m({ oeuvreSignature: v })} max={100} />
                      <ChampVirgules label="Expositions (séparées par des virgules)" valeurs={x.expositions} onChange={v => m({ expositions: v })} />
                    </>
                  )} />
              </>
            )}

            {onglet === 'evenements' && (
              <>
                {champ('evSurtitre', 'Petit titre', 40)}
                {champ('evTitre', 'Titre', 60)}
                {champ('evBouton', 'Bouton à droite du titre', 40)}
                {champ('evInscrireTexte', 'Bouton de chaque événement', 40)}
                <Titre>Événements</Titre>
                <Liste<ConfigEcolePeinture['evenements'][number]> elements={config.evenements} onChange={l => maj('evenements', l)} max={12} ajouter="+ Ajouter un événement" vide={{ titre: 'Nouvel événement', date: '1 janvier 2027', description: '', type: 'Vernissage' }}
                  rendu={(x, m) => (
                    <>
                      <Champ label="Titre" valeur={x.titre} onChange={v => m({ titre: v })} max={80} />
                      <Champ label="Date (le jour, une espace, puis le mois et l’année)" valeur={x.date} onChange={v => m({ date: v })} max={40} />
                      <Champ label="Type (ex : Vernissage, Atelier spécial, Soirée, Stage)" valeur={x.type} onChange={v => m({ type: v })} max={30} />
                      <Champ label="Description" valeur={x.description} onChange={v => m({ description: v })} max={300} lignes={3} />
                    </>
                  )} />
              </>
            )}

            {onglet === 'avis' && (
              <>
                {champ('avisSurtitre', 'Petit titre', 40)}
                {champ('avisTitre', 'Titre', 60)}
                <Titre>Avis</Titre>
                <Liste<AvisArt> elements={config.avis} onChange={l => maj('avis', l)} max={12} ajouter="+ Ajouter un avis" vide={{ texte: '', auteur: '', cours: '', photo: '', note: 5 }}
                  rendu={(x, m) => (
                    <>
                      <Champ label="Texte" valeur={x.texte} onChange={v => m({ texte: v })} max={500} lignes={4} />
                      <Champ label="Auteur" valeur={x.auteur} onChange={v => m({ auteur: v })} max={60} />
                      <Champ label="Atelier suivi" valeur={x.cours} onChange={v => m({ cours: v })} max={60} />
                      <label style={styleLibelle}>
                        Note
                        <select value={x.note} onChange={e => m({ note: Number(e.target.value) })} style={{ ...styleChamp, marginTop: 4 }}>
                          {[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n} ★</option>)}
                        </select>
                      </label>
                      <ChampPhoto label="Photo" valeur={x.photo} onChange={v => m({ photo: v })} outils={outils} />
                    </>
                  )} />
              </>
            )}

            {onglet === 'abonnements' && (
              <>
                <Note>Vos forfaits se créent dans <strong>Mes Abonnements › Mes forfaits</strong>. La section s’affiche avec l’add-on <strong>Abonnement</strong> actif. L’horaire s’affiche avec l’add-on <strong>Réservation</strong> actif.</Note>
                <Titre>Abonnements</Titre>
                {champ('abonnementsSurtitre', 'Petit titre', 40)}
                {champ('titreAbonnements', 'Titre', 60)}
                {champ('titreAbonnementsAccent', 'Titre (partie en couleur)', 60)}
                <Titre>Horaire des ateliers (add-on Réservation)</Titre>
                {champ('planningSurtitre', 'Petit titre', 40)}
                {champ('planningTitre', 'Titre', 60)}
                {champ('planningTitreAccent', 'Titre (partie en couleur)', 60)}
                {champ('planningBouton', 'Bouton vers le formulaire', 40)}
                <Titre>Partenaires (add-on Pub sponsor)</Titre>
                {champ('partenairesTitre', 'Titre', 60)}
              </>
            )}

            {onglet === 'faq' && (
              <>
                {champ('faqSurtitre', 'Petit titre', 40)}
                {champ('faqTitre', 'Titre', 60)}
                {champ('faqPuce', 'Emoji devant chaque question', 8)}
                <Titre>Questions</Titre>
                <Liste<ConfigEcolePeinture['faq'][number]> elements={config.faq} onChange={l => maj('faq', l)} max={20} ajouter="+ Ajouter une question" vide={{ question: 'Nouvelle question ?', reponse: '' }}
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
                <Liste<{ ligne: string }> elements={config.horaires.map(ligne => ({ ligne }))} onChange={l => maj('horaires', l.map(x => x.ligne))} max={10} ajouter="+ Ajouter une ligne" vide={{ ligne: '' }}
                  rendu={(x, m) => <Champ label="Ligne" valeur={x.ligne} onChange={v => m({ ligne: v })} max={80} />} />
                <Titre>Réseaux sociaux (vide = masqué, # = icône sans lien)</Titre>
                {(['instagram', 'facebook', 'youtube'] as const).map(r => (
                  <Champ key={r} label={r.charAt(0).toUpperCase() + r.slice(1)} valeur={config.reseaux?.[r] || ''} onChange={v => maj('reseaux', { ...config.reseaux, [r]: v })} placeholder="https://…" max={200} />
                ))}
                <Titre>Carte</Titre>
                {champ('coordGoogleMaps', 'Lien Google Maps (facultatif)', 1000, 3)}
                <Note>Vide : la carte suit votre adresse et votre ville. Seul un lien Google Maps est accepté.</Note>
                <Titre>Textes de la section</Titre>
                {champ('contactSurtitre', 'Petit titre', 40)}
                {champ('contactTitre', 'Titre', 60)}
                {champ('adresseLabel', 'Libellé de l’adresse', 30)}
                {champ('courrielLabel', 'Libellé du courriel', 30)}
                {champ('telephoneLabel', 'Libellé du téléphone', 30)}
                {champ('horairesLabel', 'Libellé des heures', 30)}
                <Titre>Textes du formulaire</Titre>
                {champ('formulaireTitre', 'Titre du formulaire', 60)}
                {champ('champPrenom', 'Champ « prénom »', 40)}
                {champ('champNom', 'Champ « nom »', 40)}
                {champ('champEmail', 'Champ « courriel »', 40)}
                {champ('champAtelier', 'Liste des ateliers', 40)}
                {champ('champAtelierChoix', 'Texte avant le choix d’atelier', 60)}
                {champ('champEvenement', 'Liste des événements', 40)}
                {champ('champExperience', 'Liste d’expérience', 40)}
                {champ('champExperienceChoix', 'Texte avant le choix d’expérience', 60)}
                <ChampVirgules label="Choix d’expérience (séparés par des virgules ; vide = champ masqué)" valeurs={config.experiences} onChange={v => maj('experiences', v)} />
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
                {champ('navGalerie', 'Galerie', 30)}
                {champ('navArtistes', 'Artistes', 30)}
                {champ('navContact', 'Contact', 30)}
                {champ('navBouton', 'Bouton du menu (vide = masqué)', 40)}
                <Titre>Bas de page</Titre>
                {champ('piedNavigation', 'Titre de la colonne navigation', 30)}
                {champ('piedContactLien', 'Lien vers le contact', 30)}
                {champ('piedAteliers', 'Titre de la colonne ateliers', 30)}
                {champ('piedContact', 'Titre de la colonne contact', 30)}
                {champ('piedSlogan', 'Slogan du bas', 80)}
              </>
            )}
          </>
        );
      }}
    />
  );
}