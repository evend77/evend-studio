// src/pages/gestionnaire/ConfigTemplateStudioYoga.tsx
// e-Vend Studio — Page config du template « Studio Yoga & Pilates » (cours-yoga)
// Le contenu est enregistré dans config.yoga du site (les anciens réglages « à plat » sont repris au chargement).

import { useEffect, useState } from 'react';
import TemplateStudioYoga, { CONFIG_YOGA_DEFAUT, NIVEAUX, completerYoga, lireConfigYoga } from '../../templates/TemplateStudioYoga';
import type { ConfigStudioYoga, SectionConfig, CoursYoga, ProfesseurYoga, AvisYoga, FormulaireAbonnement, ValeurStudio } from '../../templates/TemplateStudioYoga';
import CadreEditeurVitrine, { Champ, ChampPhoto, Liste, Titre, styleBouton, styleChamp } from './CadreEditeurVitrine';

const ONGLETS = [
  { id: 'identite', nom: '🏷️ Identité' },
  { id: 'apparence', nom: '🎨 Couleurs' },
  { id: 'sections', nom: '📐 Sections' },
  { id: 'photos', nom: '📸 Photos' },
  { id: 'stats', nom: '📊 Stats' },
  { id: 'cours', nom: '🌿 Cours' },
  { id: 'espace', nom: '🪷 Studio' },
  { id: 'professeurs', nom: '⭐ Profs' },
  { id: 'avis', nom: '💬 Avis' },
  { id: 'abonnements', nom: '💰 Abonnements' },
  { id: 'horaires', nom: '📅 Horaires' },
  { id: 'faq', nom: '❓ FAQ' },
  { id: 'contact', nom: '✉️ Contact' },
];

const PALETTES = [
  { nom: 'Terracotta & Sauge (défaut)', ct: '#c17f5a', cs: '#6b8f71', cf: '#faf9f6', cc: '#f0ebe0', cfs: '#1c1f1a' },
  { nom: 'Rose & Lavande', ct: '#c06080', cs: '#8a7caa', cf: '#fdf8fa', cc: '#f5eff5', cfs: '#1a1520' },
  { nom: 'Sable & Bleu Ciel', ct: '#b8860b', cs: '#5b8fa8', cf: '#fafaf7', cc: '#f0ece0', cfs: '#0f1418' },
  { nom: 'Menthe & Champagne', ct: '#5a9070', cs: '#c8a86e', cf: '#f8faf8', cc: '#eef5ee', cfs: '#101810' },
  { nom: 'Prune & Or', ct: '#6b3a6b', cs: '#c8a030', cf: '#faf8fc', cc: '#f0ebf5', cfs: '#150a15' },
  { nom: 'Brun & Vert Forêt', ct: '#8b5e3c', cs: '#3d6b50', cf: '#faf8f5', cc: '#f0e8e0', cfs: '#0a100c' },
];

type Maj = <K extends keyof ConfigStudioYoga>(champ: K, valeur: ConfigStudioYoga[K]) => void;
type CleTexte = { [K in keyof ConfigStudioYoga]-?: ConfigStudioYoga[K] extends string ? K : never }[keyof ConfigStudioYoga];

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

export default function ConfigTemplateStudioYoga({ vendeurId, onSauvegarde }: Props) {
  return (
    <CadreEditeurVitrine<ConfigStudioYoga>
      vendeurId={vendeurId}
      cle="yoga"
      nom="votre site"
      defaut={CONFIG_YOGA_DEFAUT}
      completer={completerYoga}
      lire={lireConfigYoga}
      onSauvegarde={onSauvegarde}
      onglets={ONGLETS}
      apercu={config => <TemplateStudioYoga config={config} vendeurId={Number(vendeurId)} isPreview />}
      panneau={(onglet, config, maj: Maj, outils) => {
        const champ = (cle: CleTexte, label: string, max = 80, lignes?: number) => (
          <Champ key={cle} label={label} valeur={config[cle]} onChange={v => maj(cle, v)} max={max} lignes={lignes} />
        );
        const photo = (cle: CleTexte, label: string) => <ChampPhoto label={label} valeur={config[cle]} onChange={v => maj(cle, v)} outils={outils} />;
        const titreAccent = (a: CleTexte, b: CleTexte) => (<>{champ(a, 'Titre', 60)}{champ(b, 'Fin du titre (en italique coloré)', 40)}</>);

        return (
          <>
            {onglet === 'identite' && (
              <>
                <Titre>Studio</Titre>
                {champ('nomStudio', 'Nom du studio', 50)}
                {champ('etiquette', 'Petite ligne au-dessus du nom', 40)}
                {champ('boutonEssaiTexte', 'Bouton d’essai', 40)}
                <Titre>Accueil</Titre>
                {champ('bienvenueTexte', 'Mot de bienvenue (le nom suit)', 60)}
                {champ('tagline', 'Grand titre', 40)}
                {champ('sousTagline', 'Deuxième ligne (italique)', 40)}
                {champ('descriptionHero', 'Description', 350, 3)}
                {champ('boutonCoursTexte', 'Bouton vers les cours', 40)}
                {champ('citationPhilosophie', 'Citation', 250, 2)}
                {champ('auteurCitation', 'Auteur de la citation', 60)}
                <Titre>Minuteur de respiration</Titre>
                {champ('respirationSurtitre', 'Petit titre', 40)}
                {champ('respirationTitre', 'Titre', 60)}
                {champ('respirationTexte', 'Texte', 150, 2)}
                <Titre>Bas de page</Titre>
                {champ('piedTexte', 'Texte', 60)}
                <Reinitialiser onConfirmer={() => (Object.keys(CONFIG_YOGA_DEFAUT) as (keyof ConfigStudioYoga)[]).forEach(k => maj(k, CONFIG_YOGA_DEFAUT[k]))} />
              </>
            )}

            {onglet === 'apparence' && (
              <>
                <Titre>Palettes</Titre>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {PALETTES.map(p => (
                    <button key={p.nom} type="button" aria-pressed={config.couleurTerre === p.ct && config.couleurFond === p.cf}
                      onClick={() => { maj('couleurTerre', p.ct); maj('couleurSauge', p.cs); maj('couleurFond', p.cf); maj('couleurCreme', p.cc); maj('couleurFondSombre', p.cfs); }}
                      style={{ ...styleBouton, flex: '1 1 130px', display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ width: 20, height: 20, borderRadius: 5, background: p.cf, border: `4px solid ${p.ct}`, flexShrink: 0 }} />{p.nom}
                    </button>
                  ))}
                </div>
                <Titre>Couleurs</Titre>
                <Note>Le fond clair doit rester pâle, sinon le fond d’origine est utilisé.</Note>
                {([['couleurFond', 'Fond clair'], ['couleurCreme', 'Fond crème (sections alternées)'], ['couleurTerre', 'Accent terracotta'], ['couleurSauge', 'Accent vert sauge'], ['couleurFondSombre', 'Fond sombre'], ['couleurPied', 'Bas de page (choisir une couleur foncée)']] as const).map(([cle, libelle]) => (
                  <div key={cle} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                    <input type="color" aria-label={libelle} value={config[cle]} onChange={e => maj(cle, e.target.value)} style={{ width: 46, height: 36, border: '1.5px solid #e5e7eb', borderRadius: 8, padding: 2, cursor: 'pointer' }} />
                    <span style={{ fontSize: 14 }}>{libelle}</span>
                  </div>
                ))}
              </>
            )}

            {onglet === 'sections' && <Sections sections={config.sections} onChange={l => maj('sections', l)} />}

            {onglet === 'photos' && (
              <>
                {photo('photoHero', 'Grande photo du haut')}
                {photo('photoAPropos1', 'Studio (grande)')}
                {photo('photoAPropos2', 'Studio (petite)')}
                {photo('photoAtmosphere', 'Ambiance (avec le lotus)')}
                <Note>Les photos des cours, des profs et des avis se changent dans leurs onglets.</Note>
              </>
            )}

            {onglet === 'stats' && (
              <Liste<ConfigStudioYoga['stats'][number]> elements={config.stats} onChange={l => maj('stats', l)} max={4} ajouter="+ Ajouter un chiffre" vide={{ icone: '🧘', valeur: '', label: '' }}
                rendu={(x, m) => (
                  <>
                    <Champ label="Icône (emoji)" valeur={x.icone} onChange={v => m({ icone: v })} max={8} />
                    <Champ label="Valeur" valeur={x.valeur} onChange={v => m({ valeur: v })} max={12} />
                    <Champ label="Libellé" valeur={x.label} onChange={v => m({ label: v })} max={40} />
                  </>
                )} />
            )}

            {onglet === 'cours' && (
              <>
                <Titre>Textes</Titre>
                {champ('coursSurtitre', 'Petit titre', 40)}
                {titreAccent('coursTitre', 'coursAccent')}
                {champ('tousCoursTexte', 'Bouton « tous les cours »', 40)}
                {champ('reserverTexte', 'Bouton de chaque cours', 40)}
                <Note>Avec l’add-on <strong>Vitrine Réservation</strong>, le bouton mène à vos disponibilités. Sinon, au formulaire avec le cours choisi.</Note>
                <Titre>Cours</Titre>
                <Liste<CoursYoga> elements={config.cours} onChange={l => maj('cours', l)} max={24} ajouter="+ Ajouter un cours"
                  vide={{ titre: 'Nouveau cours', description: '', photo: '', style: 'Hatha', niveau: 'Tous niveaux', duree: '60 min', prix: '22$', horaires: [], bienfaits: [] }}
                  rendu={(x, m) => (
                    <>
                      <Champ label="Titre" valeur={x.titre} onChange={v => m({ titre: v })} max={80} />
                      <Champ label="Style (sert de filtre)" valeur={x.style} onChange={v => m({ style: v })} max={30} />
                      <label style={styleLibelle}>
                        Niveau
                        <select value={x.niveau} onChange={e => m({ niveau: e.target.value as CoursYoga['niveau'] })} style={{ ...styleChamp, marginTop: 4 }}>
                          {NIVEAUX.map(n => <option key={n} value={n}>{n}</option>)}
                        </select>
                      </label>
                      <Champ label="Durée" valeur={x.duree} onChange={v => m({ duree: v })} max={20} />
                      <Champ label="Prix" valeur={x.prix} onChange={v => m({ prix: v })} max={30} />
                      <Champ label="Description" valeur={x.description} onChange={v => m({ description: v })} max={300} lignes={3} />
                      <ChampVirgules label="Bienfaits (séparés par des virgules)" valeurs={x.bienfaits} onChange={v => m({ bienfaits: v })} />
                      <ChampVirgules label="Horaires (séparés par des virgules)" valeurs={x.horaires} onChange={v => m({ horaires: v })} placeholder="Lun 8h00, Mer 12h00" />
                      <ChampPhoto label="Photo" valeur={x.photo} onChange={v => m({ photo: v })} outils={outils} />
                    </>
                  )} />
              </>
            )}

            {onglet === 'espace' && (
              <>
                <Titre>Philosophie (lotus)</Titre>
                {champ('descriptionAPropos', 'Description du studio', 500, 4)}
                {champ('boutonHistoireTexte', 'Bouton (mène à « Notre espace »)', 40)}
                <Titre>Notre espace</Titre>
                {champ('espaceSurtitre', 'Petit titre', 40)}
                {titreAccent('espaceTitre', 'espaceAccent')}
                {champ('boutonVisiterTexte', 'Bouton (mène à « Contact »)', 40)}
                <Titre>Valeurs</Titre>
                <Liste<ValeurStudio> elements={config.valeurs} onChange={l => maj('valeurs', l)} max={8} ajouter="+ Ajouter une valeur" vide={{ icone: '🌿', titre: '', texte: '' }}
                  rendu={(x, m) => (
                    <>
                      <Champ label="Icône (emoji)" valeur={x.icone} onChange={v => m({ icone: v })} max={8} />
                      <Champ label="Titre" valeur={x.titre} onChange={v => m({ titre: v })} max={40} />
                      <Champ label="Texte" valeur={x.texte} onChange={v => m({ texte: v })} max={100} />
                    </>
                  )} />
              </>
            )}

            {onglet === 'professeurs' && (
              <>
                {champ('profsSurtitre', 'Petit titre', 40)}
                {titreAccent('profsTitre', 'profsAccent')}
                <Liste<ProfesseurYoga> elements={config.professeurs} onChange={l => maj('professeurs', l)} max={12} ajouter="+ Ajouter un professeur"
                  vide={{ nom: 'Nouveau professeur', titre: '', specialite: '', bio: '', photo: '', certifications: [], annees: 5, citation: '' }}
                  rendu={(x, m) => (
                    <>
                      <Champ label="Nom" valeur={x.nom} onChange={v => m({ nom: v })} max={60} />
                      <Champ label="Titre" valeur={x.titre} onChange={v => m({ titre: v })} max={80} />
                      <Champ label="Spécialité" valeur={x.specialite} onChange={v => m({ specialite: v })} max={60} />
                      <label style={styleLibelle}>
                        Années d’expérience
                        <input type="number" min={0} max={80} value={x.annees} onChange={e => m({ annees: Math.max(0, Math.min(80, Number(e.target.value) || 0)) })} style={{ ...styleChamp, marginTop: 4 }} />
                      </label>
                      <Champ label="Bio" valeur={x.bio} onChange={v => m({ bio: v })} max={400} lignes={4} />
                      <Champ label="Citation" valeur={x.citation} onChange={v => m({ citation: v })} max={150} />
                      <ChampVirgules label="Certifications (séparées par des virgules)" valeurs={x.certifications} onChange={v => m({ certifications: v })} />
                      <ChampPhoto label="Photo" valeur={x.photo} onChange={v => m({ photo: v })} outils={outils} />
                    </>
                  )} />
              </>
            )}

            {onglet === 'avis' && (
              <>
                {champ('avisSurtitre', 'Petit titre', 40)}
                {titreAccent('avisTitre', 'avisAccent')}
                <Liste<AvisYoga> elements={config.avis} onChange={l => maj('avis', l)} max={12} ajouter="+ Ajouter un avis" vide={{ texte: '', auteur: '', cours: '', photo: '', note: 5, depuis: '' }}
                  rendu={(x, m) => (
                    <>
                      <Champ label="Texte" valeur={x.texte} onChange={v => m({ texte: v })} max={400} lignes={3} />
                      <Champ label="Auteur" valeur={x.auteur} onChange={v => m({ auteur: v })} max={60} />
                      <Champ label="Cours suivi" valeur={x.cours} onChange={v => m({ cours: v })} max={60} />
                      <Champ label="Depuis" valeur={x.depuis} onChange={v => m({ depuis: v })} placeholder="Membre depuis 2 ans" max={60} />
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
                <Note>
                  Quand l’add-on <strong>Vitrine Abonnement</strong> est actif, ces formules sont <strong>cachées</strong> et seuls vos vrais forfaits s’affichent.
                </Note>
                {champ('abosSurtitre', 'Petit titre', 40)}
                {champ('abosTitre', 'Titre', 40)}
                {champ('abosAccent', 'Mot en italique coloré', 40)}
                {champ('abosFin', 'Fin du titre', 40)}
                {champ('formuleMot', 'Mot au-dessus de chaque formule', 30)}
                {champ('populaireTexte', 'Ruban de la formule populaire', 40)}
                {champ('commencerTexte', 'Bouton (formule populaire)', 30)}
                {champ('selectionnerTexte', 'Bouton (autres formules)', 30)}
                <Titre>Formules</Titre>
                <Liste<FormulaireAbonnement> elements={config.abonnements} onChange={l => maj('abonnements', l)} max={6} ajouter="+ Ajouter une formule"
                  vide={{ nom: 'Nouvelle formule', prix: '0$', periode: '/ mois', description: '', inclus: [], populaire: false }}
                  rendu={(x, m) => (
                    <>
                      <Champ label="Nom" valeur={x.nom} onChange={v => m({ nom: v })} max={40} />
                      <Champ label="Prix" valeur={x.prix} onChange={v => m({ prix: v })} max={20} />
                      <Champ label="Période" valeur={x.periode} onChange={v => m({ periode: v })} max={20} />
                      <Champ label="Description" valeur={x.description} onChange={v => m({ description: v })} max={200} lignes={2} />
                      <ChampVirgules label="Inclus (séparés par des virgules)" valeurs={x.inclus} onChange={v => m({ inclus: v })} />
                      <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, marginBottom: 12, cursor: 'pointer' }}>
                        <input type="checkbox" checked={!!x.populaire} onChange={e => m({ populaire: e.target.checked })} style={{ width: 18, height: 18 }} />
                        Formule populaire
                      </label>
                    </>
                  )} />
              </>
            )}

            {onglet === 'horaires' && (
              <>
                {champ('horairesSurtitre', 'Petit titre', 40)}
                {titreAccent('horairesTitre', 'horairesAccent')}
                {champ('reposTexte', 'Message pour un jour sans cours', 80)}
                <Note>Écrivez l’heure, un espace, puis le cours : « 8h00 Hatha ».</Note>
                {config.horairesStudio.map((h, i) => (
                  <ChampVirgules key={h.jour} label={`${h.jour} (séparés par des virgules)`} valeurs={h.horaires} placeholder="8h00 Hatha, 18h30 Yin"
                    onChange={v => maj('horairesStudio', config.horairesStudio.map((x, n) => (n === i ? { ...x, horaires: v } : x)))} />
                ))}
              </>
            )}

            {onglet === 'faq' && (
              <>
                {champ('faqSurtitre', 'Petit titre', 40)}
                {titreAccent('faqTitre', 'faqAccent')}
                <Liste<ConfigStudioYoga['faq'][number]> elements={config.faq} onChange={l => maj('faq', l)} max={20} ajouter="+ Ajouter une question" vide={{ question: 'Nouvelle question?', reponse: '' }}
                  rendu={(x, m) => (
                    <>
                      <Champ label="Question" valeur={x.question} onChange={v => m({ question: v })} max={200} />
                      <Champ label="Réponse" valeur={x.reponse} onChange={v => m({ reponse: v })} max={800} lignes={4} />
                    </>
                  )} />
              </>
            )}

            {onglet === 'contact' && (
              <>
                <Note>
                  Les demandes arrivent dans <strong>MESSAGERIE › Messages via formulaire contact</strong>.
                  Aucun courriel n’est envoyé.
                </Note>
                <Titre>Textes</Titre>
                {champ('contactSurtitre', 'Petit titre', 40)}
                {champ('contactTitre', 'Titre', 60)}
                {champ('contactAccent', 'Mot en italique coloré', 40)}
                {champ('formulaireTitre', 'Titre du formulaire', 60)}
                {champ('messageExemple', 'Exemple dans « Message »', 120, 2)}
                {champ('formulaireBouton', 'Texte du bouton', 50)}
                {champ('succesTitre', 'Titre après l’envoi', 60)}
                {champ('succesTexte', 'Message après l’envoi', 150)}
                <Titre>Coordonnées</Titre>
                {champ('adresse', 'Adresse (sert à placer la carte)', 120)}
                {champ('ville', 'Ville et code postal', 80)}
                {champ('telephone', 'Téléphone', 30)}
                {champ('email', 'Courriel', 120)}
                <Titre>Réseaux sociaux (vide = masqué, # = icône sans lien)</Titre>
                {(['instagram', 'facebook', 'youtube'] as const).map(r => (
                  <Champ key={r} label={r.charAt(0).toUpperCase() + r.slice(1)} valeur={config.reseaux?.[r] || ''} onChange={v => maj('reseaux', { ...config.reseaux, [r]: v })} placeholder="https://…" max={200} />
                ))}
              </>
            )}
          </>
        );
      }}
    />
  );
}