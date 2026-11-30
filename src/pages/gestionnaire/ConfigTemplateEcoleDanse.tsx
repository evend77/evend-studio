// src/pages/gestionnaire/ConfigTemplateEcoleDanse.tsx
// e-Vend Studio — Page config du template « École de Danse » (cours-danse)
// Le contenu est enregistré dans config.ecoleDanse du site (les anciens réglages « à plat » sont repris au chargement).

import { useEffect, useState } from 'react';
import TemplateEcoleDanse, { CONFIG_DANSE_DEFAUT, completerDanse, lireConfigDanse } from '../../templates/TemplateEcoleDanse';
import type { ConfigEcoleDanse, SectionConfig, StyleDanse, ProfesseurDanse, AvisDanse } from '../../templates/TemplateEcoleDanse';
import CadreEditeurVitrine, { Champ, ChampPhoto, Liste, Titre, styleBouton, styleChamp } from './CadreEditeurVitrine';

const ONGLETS = [
  { id: 'identite', nom: '💃 Identité' },
  { id: 'apparence', nom: '🎨 Couleurs' },
  { id: 'sections', nom: '📐 Sections' },
  { id: 'photos', nom: '📸 Photos' },
  { id: 'stats', nom: '📊 Chiffres' },
  { id: 'styles', nom: '🩰 Styles' },
  { id: 'apropos', nom: '📖 À propos' },
  { id: 'professeurs', nom: '⭐ Professeurs' },
  { id: 'evenements', nom: '🎪 Événements' },
  { id: 'avis', nom: '💬 Avis' },
  { id: 'abonnements', nom: '💳 Abonnements' },
  { id: 'faq', nom: '❓ FAQ' },
  { id: 'coordonnees', nom: '📍 Coordonnées' },
  { id: 'menus', nom: '🔤 Menus et bas de page' },
];

const PALETTES = [
  { nom: 'Magenta & Or (défaut)', cm: '#e91e8c', co: '#ffd700', cv: '#7c3aed', cc: '#00d4ff', cf: '#0a0a0f' },
  { nom: 'Rose & Champagne', cm: '#e91e8c', co: '#c9a84c', cv: '#9c27b0', cc: '#ff80ab', cf: '#0a080f' },
  { nom: 'Violet & Turquoise', cm: '#7c3aed', co: '#00bcd4', cv: '#e91e8c', cc: '#00d4ff', cf: '#0a0814' },
  { nom: 'Bleu nuit & Or', cm: '#2196f3', co: '#ffd700', cv: '#7c3aed', cc: '#00d4ff', cf: '#05080f' },
  { nom: 'Rouge & Or', cm: '#f44336', co: '#ffd700', cv: '#9c27b0', cc: '#ff80ab', cf: '#0f0505' },
  { nom: 'Vert émeraude & Rose', cm: '#00bfa5', co: '#e91e8c', cv: '#7c3aed', cc: '#69f0ae', cf: '#05100c' },
];

type Maj = <K extends keyof ConfigEcoleDanse>(champ: K, valeur: ConfigEcoleDanse[K]) => void;
type CleTexte = { [K in keyof ConfigEcoleDanse]-?: ConfigEcoleDanse[K] extends string ? K : never }[keyof ConfigEcoleDanse];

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
      <input type="color" aria-label={label} value={valeur || '#e91e8c'} onChange={e => onChange(e.target.value)} style={{ width: 46, height: 36, border: '1.5px solid #e5e7eb', borderRadius: 8, padding: 2, cursor: 'pointer' }} />
      <span style={{ fontSize: 14 }}>{label}</span>
    </div>
  );
}

export default function ConfigTemplateEcoleDanse({ vendeurId, onSauvegarde }: Props) {
  return (
    <CadreEditeurVitrine<ConfigEcoleDanse>
      vendeurId={vendeurId}
      cle="ecoleDanse"
      nom="votre site"
      defaut={CONFIG_DANSE_DEFAUT}
      completer={completerDanse}
      lire={lireConfigDanse}
      onSauvegarde={onSauvegarde}
      onglets={ONGLETS}
      apercu={config => <TemplateEcoleDanse config={config} vendeurId={Number(vendeurId)} isPreview />}
      panneau={(onglet, config, maj: Maj, outils) => {
        const champ = (cle: CleTexte, label: string, max = 80, lignes?: number) => (
          <Champ key={cle} label={label} valeur={config[cle] as string} onChange={v => maj(cle, v)} max={max} lignes={lignes} />
        );
        const photo = (cle: CleTexte, label: string) => <ChampPhoto label={label} valeur={config[cle] as string} onChange={v => maj(cle, v)} outils={outils} />;
        const titres = (prefixe: 'styles' | 'profs' | 'ev' | 'avis' | 'faq') => (
          <>
            {champ(`${prefixe}Surtitre` as CleTexte, 'Petit titre', 40)}
            {champ(`${prefixe}Titre` as CleTexte, 'Titre', 60)}
            {champ(`${prefixe}TitreAccent` as CleTexte, 'Titre (partie en couleur)', 60)}
          </>
        );

        return (
          <>
            {onglet === 'identite' && (
              <>
                <Titre>Votre studio</Titre>
                {champ('nomEcole', 'Nom du studio', 50)}
                {champ('surNom', 'Petite mention au-dessus du nom', 40)}
                {champ('heroSurtitre', 'Mot de bienvenue ({nom} = nom du studio)', 80)}
                {champ('tagline', 'Grand titre (1re ligne)', 40)}
                {champ('sousTagline', 'Grand titre (2e ligne, en dégradé)', 40)}
                {champ('citation', 'Citation', 120)}
                {champ('auteurCitation', 'Auteur de la citation', 80)}
                {champ('descriptionHero', 'Texte d’accueil', 600, 4)}
                {champ('boutonStylesTexte', 'Bouton vers les styles', 40)}
                {champ('boutonPaillettesTexte', 'Bouton paillettes (vide = masqué)', 40)}
                <Reinitialiser onConfirmer={() => (Object.keys(CONFIG_DANSE_DEFAUT) as (keyof ConfigEcoleDanse)[]).forEach(k => maj(k, CONFIG_DANSE_DEFAUT[k]))} />
              </>
            )}

            {onglet === 'apparence' && (
              <>
                <Titre>Palettes</Titre>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {PALETTES.map(p => (
                    <button key={p.nom} type="button" aria-pressed={config.couleurMagenta === p.cm && config.couleurOr === p.co && config.couleurFond === p.cf}
                      onClick={() => { maj('couleurMagenta', p.cm); maj('couleurOr', p.co); maj('couleurViolet', p.cv); maj('couleurCyan', p.cc); maj('couleurFond', p.cf); }}
                      style={{ ...styleBouton, flex: '1 1 130px', display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ width: 20, height: 20, borderRadius: 5, background: p.cf, border: `4px solid ${p.cm}`, flexShrink: 0 }} />{p.nom}
                    </button>
                  ))}
                </div>
                <Titre>Couleurs</Titre>
                {([['couleurMagenta', 'Accent principal'], ['couleurOr', 'Accent or'], ['couleurViolet', 'Accent violet'], ['couleurCyan', 'Accent cyan'], ['couleurFond', 'Fond'], ['couleurFondAlt', 'Fond des sections alternées'], ['couleurFondSombre', 'Fond du bas de page'], ['couleurNav', 'Barre du haut'], ['couleurTexte', 'Texte'], ['couleurTexteBouton', 'Texte des boutons'], ['couleurTextePhoto', 'Texte sur les photos'], ['couleurRideau', 'Rideau de scène (foncé)'], ['couleurRideauClair', 'Rideau de scène (clair)']] as const).map(([cle, label]) => (
                  <Couleur key={cle} label={label} valeur={config[cle]} onChange={v => maj(cle, v)} />
                ))}
                <Note>La couleur de chaque style de danse se règle dans l’onglet Styles. Avec un fond pâle, choisissez un texte foncé.</Note>
              </>
            )}

            {onglet === 'sections' && <Sections sections={config.sections} onChange={(l: SectionConfig[]) => maj('sections', l)} />}

            {onglet === 'photos' && (
              <>
                {photo('photoHero', 'Grande photo du haut')}
                {photo('photoAPropos1', 'À propos (grande)')}
                {photo('photoAPropos2', 'À propos (petite)')}
                {photo('photoBanner', 'Fond de la section des avis')}
                <Note>Les photos des styles, professeurs, événements et avis se changent dans leur onglet.</Note>
              </>
            )}

            {onglet === 'stats' && (
              <Liste<ConfigEcoleDanse['stats'][number]> elements={config.stats} onChange={l => maj('stats', l)} max={8} ajouter="+ Ajouter un chiffre" vide={{ icone: '⭐', valeur: '', label: '' }}
                rendu={(x, m) => (
                  <>
                    <Champ label="Icône" valeur={x.icone} onChange={v => m({ icone: v })} max={8} />
                    <Champ label="Valeur" valeur={x.valeur} onChange={v => m({ valeur: v })} max={20} />
                    <Champ label="Libellé" valeur={x.label} onChange={v => m({ label: v })} max={50} />
                  </>
                )} />
            )}

            {onglet === 'styles' && (
              <>
                {titres('styles')}
                {champ('niveauxLabel', 'Libellé des niveaux', 40)}
                {champ('inscrireStyleTexte', 'Bouton d’inscription (le nom du style suit)', 40)}
                <Titre>Styles de danse</Titre>
                <Liste<StyleDanse> elements={config.stylesDanse} onChange={l => maj('stylesDanse', l)} max={12} ajouter="+ Ajouter un style" vide={{ id: '', nom: 'Nouveau style', emoji: '💃', description: '', photo: '', couleurAccent: config.couleurMagenta, niveaux: [] }}
                  rendu={(x, m) => (
                    <>
                      <Champ label="Nom" valeur={x.nom} onChange={v => m({ nom: v })} max={40} />
                      <Champ label="Emoji" valeur={x.emoji} onChange={v => m({ emoji: v })} max={8} />
                      <Couleur label="Couleur du style" valeur={x.couleurAccent} onChange={v => m({ couleurAccent: v })} />
                      <Champ label="Description" valeur={x.description} onChange={v => m({ description: v })} max={600} lignes={4} />
                      <ChampPhoto label="Photo" valeur={x.photo} onChange={v => m({ photo: v })} outils={outils} />
                      <ChampVirgules label="Niveaux (séparés par des virgules)" valeurs={x.niveaux} onChange={v => m({ niveaux: v })} />
                    </>
                  )} />
              </>
            )}

            {onglet === 'apropos' && (
              <>
                {champ('aproposSurtitre', 'Petit titre', 40)}
                {champ('aproposTitre', 'Titre', 60)}
                {champ('aproposTitreAccent', 'Titre (partie en couleur)', 60)}
                {champ('descriptionAPropos', 'Texte', 1500, 7)}
                {champ('fondee', 'Année de fondation (vide = pastille masquée)', 10)}
                {champ('fondeeLabel', 'Mot sous l’année', 20)}
                {champ('boutonVisiterTexte', 'Bouton vers l’adresse et la carte (vide = masqué)', 40)}
                <Titre>Atouts</Titre>
                <Liste<ConfigEcoleDanse['atouts'][number]> elements={config.atouts} onChange={l => maj('atouts', l)} max={8} ajouter="+ Ajouter un atout" vide={{ icone: '⭐', titre: '', description: '' }}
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
                {titres('profs')}
                {champ('anneesTexte', 'Texte après le nombre d’années', 40)}
                {champ('masquerTexte', 'Texte pour refermer la fiche', 30)}
                <Titre>Professeurs</Titre>
                <Liste<ProfesseurDanse> elements={config.professeurs} onChange={l => maj('professeurs', l)} max={12} ajouter="+ Ajouter un professeur" vide={{ nom: 'Nouveau professeur', titre: '', specialites: [], bio: '', photo: '', annees: 5, palmares: [], citation: '' }}
                  rendu={(x, m) => (
                    <>
                      <Champ label="Nom" valeur={x.nom} onChange={v => m({ nom: v })} max={60} />
                      <Champ label="Titre" valeur={x.titre} onChange={v => m({ titre: v })} max={80} />
                      <ChampPhoto label="Photo" valeur={x.photo} onChange={v => m({ photo: v })} outils={outils} />
                      <ChampVirgules label="Spécialités (séparées par des virgules)" valeurs={x.specialites} onChange={v => m({ specialites: v })} />
                      <Champ label="Années d’expérience" valeur={String(x.annees || '')} onChange={v => m({ annees: Math.min(99, Number(v.replace(/\D/g, '')) || 0) })} max={2} />
                      <Champ label="Biographie" valeur={x.bio} onChange={v => m({ bio: v })} max={800} lignes={5} />
                      <Champ label="Citation" valeur={x.citation} onChange={v => m({ citation: v })} max={150} />
                      <ChampVirgules label="Palmarès (séparés par des virgules)" valeurs={x.palmares} onChange={v => m({ palmares: v })} />
                    </>
                  )} />
              </>
            )}

            {onglet === 'evenements' && (
              <>
                {titres('ev')}
                {champ('evBoutonTexte', 'Bouton à droite du titre', 40)}
                {champ('evReserverTexte', 'Bouton de chaque événement', 40)}
                <Titre>Événements</Titre>
                <Liste<ConfigEcoleDanse['evenements'][number]> elements={config.evenements} onChange={l => maj('evenements', l)} max={12} ajouter="+ Ajouter un événement" vide={{ titre: 'Nouvel événement', date: '1 janvier 2027', description: '', type: 'Spectacle', photo: '' }}
                  rendu={(x, m) => (
                    <>
                      <Champ label="Titre" valeur={x.titre} onChange={v => m({ titre: v })} max={80} />
                      <Champ label="Date (le jour, une espace, puis le mois et l’année)" valeur={x.date} onChange={v => m({ date: v })} max={40} />
                      <Champ label="Type (ex : Spectacle, Stage, Soirée, Audition)" valeur={x.type} onChange={v => m({ type: v })} max={30} />
                      <Champ label="Description" valeur={x.description} onChange={v => m({ description: v })} max={300} lignes={3} />
                      <ChampPhoto label="Photo" valeur={x.photo} onChange={v => m({ photo: v })} outils={outils} />
                    </>
                  )} />
              </>
            )}

            {onglet === 'avis' && (
              <>
                {titres('avis')}
                <Titre>Avis</Titre>
                <Liste<AvisDanse> elements={config.avis} onChange={l => maj('avis', l)} max={12} ajouter="+ Ajouter un avis" vide={{ texte: '', auteur: '', style: '', photo: '', note: 5, depuis: '' }}
                  rendu={(x, m) => (
                    <>
                      <Champ label="Texte" valeur={x.texte} onChange={v => m({ texte: v })} max={500} lignes={4} />
                      <Champ label="Auteur" valeur={x.auteur} onChange={v => m({ auteur: v })} max={60} />
                      <Champ label="Style suivi" valeur={x.style} onChange={v => m({ style: v })} max={60} />
                      <Champ label="Depuis" valeur={x.depuis} onChange={v => m({ depuis: v })} max={40} />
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
                <Titre>Horaire des cours (add-on Réservation)</Titre>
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
                {titres('faq')}
                {champ('faqPuce', 'Emoji devant chaque question', 8)}
                <Titre>Questions</Titre>
                <Liste<ConfigEcoleDanse['faq'][number]> elements={config.faq} onChange={l => maj('faq', l)} max={20} ajouter="+ Ajouter une question" vide={{ question: 'Nouvelle question ?', reponse: '' }}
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
                <Liste<{ ligne: string }> elements={config.horairesStudio.map(ligne => ({ ligne }))} onChange={l => maj('horairesStudio', l.map(x => x.ligne))} max={10} ajouter="+ Ajouter une ligne" vide={{ ligne: '' }}
                  rendu={(x, m) => <Champ label="Ligne" valeur={x.ligne} onChange={v => m({ ligne: v })} max={80} />} />
                <Titre>Réseaux sociaux (vide = masqué, # = icône sans lien)</Titre>
                {(['instagram', 'facebook', 'youtube', 'tiktok'] as const).map(r => (
                  <Champ key={r} label={r.charAt(0).toUpperCase() + r.slice(1)} valeur={config.reseaux?.[r] || ''} onChange={v => maj('reseaux', { ...config.reseaux, [r]: v })} placeholder="https://…" max={200} />
                ))}
                <Titre>Carte</Titre>
                {champ('coordGoogleMaps', 'Lien Google Maps (facultatif)', 1000, 3)}
                <Note>Vide : la carte suit votre adresse et votre ville. Seul un lien Google Maps est accepté.</Note>
                <Titre>Textes de la section</Titre>
                {champ('contactSurtitre', 'Petit titre', 40)}
                {champ('contactTitre', 'Titre', 60)}
                {champ('contactTitreAccent', 'Titre (partie en couleur)', 60)}
                {champ('adresseLabel', 'Libellé de l’adresse', 30)}
                {champ('telephoneLabel', 'Libellé du téléphone', 30)}
                {champ('courrielLabel', 'Libellé du courriel', 30)}
                {champ('horairesLabel', 'Libellé des heures', 30)}
                <Titre>Textes du formulaire</Titre>
                {champ('formulaireTitre', 'Titre du formulaire', 60)}
                {champ('champPrenom', 'Champ « prénom »', 40)}
                {champ('champNom', 'Champ « nom »', 40)}
                {champ('champEmail', 'Champ « courriel »', 40)}
                {champ('champStyle', 'Liste des styles', 40)}
                {champ('champEvenement', 'Liste des événements', 40)}
                {champ('champAge', 'Champ « âge »', 40)}
                {champ('champAgeExemple', 'Exemple pour l’âge', 60)}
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
                {champ('navStyles', 'Styles', 30)}
                {champ('navHoraires', 'Horaires (add-on Réservation)', 30)}
                {champ('navProfesseurs', 'Professeurs', 30)}
                {champ('navContact', 'Contact', 30)}
                {champ('navBouton', 'Bouton du menu (vide = masqué)', 40)}
                <Titre>Bas de page</Titre>
                {champ('piedNavigation', 'Titre de la colonne navigation', 30)}
                {champ('piedStyles', 'Titre de la colonne styles', 30)}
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