// src/pages/gestionnaire/ConfigTemplateCoachVie.tsx
// e-Vend Studio — Page config du template « Coach de Vie » (cours-coach)
// Le contenu est enregistré dans config.coach du site (les anciens réglages « à plat » sont repris au chargement).

import { useEffect, useState } from 'react';
import TemplateCoachVie, { CONFIG_COACH_DEFAUT, completerCoach, lireConfigCoach } from '../../templates/TemplateCoachVie';
import type { ConfigCoachVie, SectionConfig, ProgrammeCoach, TemoignageCoach } from '../../templates/TemplateCoachVie';
import CadreEditeurVitrine, { Champ, ChampPhoto, Liste, Titre, styleBouton, styleChamp } from './CadreEditeurVitrine';

const ONGLETS = [
  { id: 'identite', nom: '👤 Identité' },
  { id: 'apparence', nom: '🎨 Couleurs' },
  { id: 'sections', nom: '📐 Sections' },
  { id: 'photos', nom: '📸 Photos' },
  { id: 'stats', nom: '📊 Stats' },
  { id: 'piliers', nom: '🔄 Piliers' },
  { id: 'programmes', nom: '🎯 Programmes' },
  { id: 'processus', nom: '🪜 Processus' },
  { id: 'apropos', nom: '🌿 À propos' },
  { id: 'temoignages', nom: '💬 Témoignages' },
  { id: 'faq', nom: '❓ FAQ' },
  { id: 'contact', nom: '✉️ Contact' },
];

const PALETTES = [
  { nom: 'Sable & Forêt (défaut)', co: '#C9A96E', cv: '#2C3E35', cf: '#F7F3EE', cs: '#E8DDD0', cg: '#6B7B6E' },
  { nom: 'Or & Bleu nuit', co: '#D4AF37', cv: '#1B2A4A', cf: '#F5F2EA', cs: '#E2D9C8', cg: '#5A6B7E' },
  { nom: 'Terracotta & Sauge', co: '#C17B4A', cv: '#3D5A47', cf: '#FBF0E9', cs: '#ECD8C5', cg: '#7A8F80' },
  { nom: 'Bordeaux & Crème', co: '#8B3A3A', cv: '#4A1A1A', cf: '#FAF2F2', cs: '#EADADA', cg: '#8A6A6A' },
  { nom: 'Violet & Or', co: '#9B7FD4', cv: '#2D1B4E', cf: '#F5F2FB', cs: '#E5DCF5', cg: '#7B6A9B' },
  { nom: 'Teal & Sable', co: '#5BA8A0', cv: '#1C3D3A', cf: '#F0F8F7', cs: '#D5EDEB', cg: '#5A7F7C' },
];

type Maj = <K extends keyof ConfigCoachVie>(champ: K, valeur: ConfigCoachVie[K]) => void;
type CleTexte = { [K in keyof ConfigCoachVie]-?: ConfigCoachVie[K] extends string ? K : never }[keyof ConfigCoachVie];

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
      <input type="color" aria-label={label} value={valeur || '#c9a96e'} onChange={e => onChange(e.target.value)} style={{ width: 46, height: 36, border: '1.5px solid #e5e7eb', borderRadius: 8, padding: 2, cursor: 'pointer' }} />
      <span style={{ fontSize: 14 }}>{label}</span>
    </div>
  );
}

export default function ConfigTemplateCoachVie({ vendeurId, onSauvegarde }: Props) {
  return (
    <CadreEditeurVitrine<ConfigCoachVie>
      vendeurId={vendeurId}
      cle="coach"
      nom="votre site"
      defaut={CONFIG_COACH_DEFAUT}
      completer={completerCoach}
      lire={lireConfigCoach}
      onSauvegarde={onSauvegarde}
      onglets={ONGLETS}
      apercu={config => <TemplateCoachVie config={config} vendeurId={Number(vendeurId)} isPreview />}
      panneau={(onglet, config, maj: Maj, outils) => {
        const champ = (cle: CleTexte, label: string, max = 80, lignes?: number) => (
          <Champ key={cle} label={label} valeur={config[cle] as string} onChange={v => maj(cle, v)} max={max} lignes={lignes} />
        );
        const photo = (cle: CleTexte, label: string) => <ChampPhoto label={label} valeur={config[cle] as string} onChange={v => maj(cle, v)} outils={outils} />;

        return (
          <>
            {onglet === 'identite' && (
              <>
                <Titre>Coach</Titre>
                {champ('prenom', 'Prénom', 40)}
                {champ('nomCoach', 'Nom', 40)}
                {champ('etiquette', 'Petite ligne sous le nom', 40)}
                <Titre>Accueil</Titre>
                {champ('badgeHero', 'Pastille au-dessus du titre', 40)}
                {champ('tagline', 'Mot clé (ex : Transformez)', 30)}
                {champ('sousTagline', 'Complément (ex : Votre Vie.)', 40)}
                <Note>Autres mots qui défilent dans le grand titre :</Note>
                <Liste<ConfigCoachVie['motsHero'][number]> elements={config.motsHero} onChange={l => maj('motsHero', l)} max={5} ajouter="+ Ajouter un mot" vide={{ texte: '', sub: '' }}
                  rendu={(x, m) => (
                    <>
                      <Champ label="Mot clé" valeur={x.texte} onChange={v => m({ texte: v })} max={30} />
                      <Champ label="Complément" valeur={x.sub} onChange={v => m({ sub: v })} max={40} />
                    </>
                  )} />
                {champ('descriptionHero', 'Description', 350, 3)}
                {champ('boutonAppelTexte', 'Bouton d’appel (grand)', 50)}
                {champ('boutonNavTexte', 'Bouton d’appel (menu)', 30)}
                {champ('boutonMenuTexte', 'Bouton d’appel (menu téléphone)', 40)}
                {champ('boutonProgrammesTexte', 'Bouton vers les programmes', 40)}
                {champ('preuveTexte', 'Texte sous les étoiles', 60)}
                {champ('decouvrirTexte', 'Mot au bas de l’écran', 20)}
                <Titre>Bas de page</Titre>
                {champ('piedMention', 'Mention sous le nom', 60)}
                {champ('piedSlogan', 'Slogan', 80)}
                <Reinitialiser onConfirmer={() => (Object.keys(CONFIG_COACH_DEFAUT) as (keyof ConfigCoachVie)[]).forEach(k => maj(k, CONFIG_COACH_DEFAUT[k]))} />
              </>
            )}

            {onglet === 'apparence' && (
              <>
                <Titre>Palettes</Titre>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {PALETTES.map(p => (
                    <button key={p.nom} type="button" aria-pressed={config.couleurOr === p.co && config.couleurVert === p.cv}
                      onClick={() => { maj('couleurOr', p.co); maj('couleurVert', p.cv); maj('couleurFond', p.cf); maj('couleurSable', p.cs); maj('couleurSauge', p.cg); }}
                      style={{ ...styleBouton, flex: '1 1 130px', display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ width: 20, height: 20, borderRadius: 5, background: p.cv, border: `4px solid ${p.co}`, flexShrink: 0 }} />{p.nom}
                    </button>
                  ))}
                </div>
                <Note>La couleur de chaque pilier et de chaque programme se choisit dans son onglet.</Note>
                <Titre>Couleurs</Titre>
                {([['couleurOr', 'Or (accent principal)'], ['couleurVert', 'Vert forêt (titres et fonds foncés)'], ['couleurFond', 'Fond principal'], ['couleurSable', 'Sable (cartes)'], ['couleurSauge', 'Sauge (texte secondaire)'], ['couleurPied', 'Bas de page (choisir une couleur foncée)'], ['couleurCarte', 'Cartes et formulaire'], ['couleurTexteClair', 'Texte sur les fonds colorés'], ['couleurTexteCarte', 'Texte gris au verso des programmes'], ['couleurSaisie', 'Texte tapé dans le formulaire']] as const).map(([cle, label]) => (
                  <Couleur key={cle} label={label} valeur={config[cle]} onChange={v => maj(cle, v)} />
                ))}
              </>
            )}

            {onglet === 'sections' && <Sections sections={config.sections} onChange={l => maj('sections', l)} />}

            {onglet === 'photos' && (
              <>
                {photo('photoHero', 'Grande photo du haut')}
                {photo('photoAPropos', 'À propos (grande)')}
                {photo('photoSignature', 'À propos (petite)')}
                <Note>Les photos des programmes et des témoignages se changent dans leurs onglets.</Note>
              </>
            )}

            {onglet === 'stats' && (
              <Liste<ConfigCoachVie['stats'][number]> elements={config.stats} onChange={l => maj('stats', l)} max={4} ajouter="+ Ajouter un chiffre" vide={{ icone: '✨', valeur: '', label: '' }}
                rendu={(x, m) => (
                  <>
                    <Champ label="Icône (emoji)" valeur={x.icone} onChange={v => m({ icone: v })} max={8} />
                    <Champ label="Valeur" valeur={x.valeur} onChange={v => m({ valeur: v })} max={12} />
                    <Champ label="Libellé" valeur={x.label} onChange={v => m({ label: v })} max={40} />
                  </>
                )} />
            )}

            {onglet === 'piliers' && (
              <>
                {champ('methodeSurtitre', 'Petit titre', 40)}
                {champ('methodeTitre', 'Titre', 70)}
                {champ('methodeTexte', 'Texte', 200, 2)}
                {champ('roueMot1', 'Centre de la roue (ligne 1)', 10)}
                {champ('roueMot2', 'Centre de la roue (ligne 2)', 10)}
                <Titre>Piliers</Titre>
                <Liste<ConfigCoachVie['piliers'][number]> elements={config.piliers} onChange={l => maj('piliers', l)} max={6} ajouter="+ Ajouter un pilier" vide={{ icone: '✨', titre: '', description: '', couleur: '#C9A96E' }}
                  rendu={(x, m) => (
                    <>
                      <Champ label="Icône (emoji)" valeur={x.icone} onChange={v => m({ icone: v })} max={8} />
                      <Champ label="Titre" valeur={x.titre} onChange={v => m({ titre: v })} max={30} />
                      <Champ label="Description" valeur={x.description} onChange={v => m({ description: v })} max={250} lignes={3} />
                      <Couleur label="Couleur" valeur={x.couleur} onChange={v => m({ couleur: v })} />
                    </>
                  )} />
              </>
            )}

            {onglet === 'programmes' && (
              <>
                {champ('progSurtitre', 'Petit titre', 40)}
                {champ('progTitre', 'Titre', 70)}
                {champ('progTexte', 'Texte (ordinateur)', 150, 2)}
                {champ('progTexteMobile', 'Texte (téléphone)', 150, 2)}
                {champ('populaireTexte', 'Ruban « populaire »', 30)}
                {champ('boutonProgrammeTexte', 'Bouton (ordinateur)', 40)}
                {champ('commencerTexte', 'Bouton (téléphone, le prix suit)', 30)}
                <Titre>Programmes</Titre>
                <Liste<ProgrammeCoach> elements={config.programmes} onChange={l => maj('programmes', l)} max={12} ajouter="+ Ajouter un programme"
                  vide={{ id: `prog${Date.now()}`, nom: 'Nouveau programme', emoji: '🎯', description: '', duree: '', format: '', prix: '', inclus: [], couleur: '#C9A96E', populaire: false, photo: '' }}
                  rendu={(x, m) => (
                    <>
                      <Champ label="Nom" valeur={x.nom} onChange={v => m({ nom: v })} max={50} />
                      <Champ label="Emoji" valeur={x.emoji} onChange={v => m({ emoji: v })} max={8} />
                      <Champ label="Prix" valeur={x.prix} onChange={v => m({ prix: v })} max={20} />
                      <Champ label="Durée" valeur={x.duree} onChange={v => m({ duree: v })} max={30} />
                      <Champ label="Format" valeur={x.format} onChange={v => m({ format: v })} max={50} />
                      <Champ label="Description" valeur={x.description} onChange={v => m({ description: v })} max={300} lignes={3} />
                      <ChampVirgules label="Inclus (séparés par des virgules)" valeurs={x.inclus} onChange={v => m({ inclus: v })} />
                      <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, marginBottom: 12, cursor: 'pointer' }}>
                        <input type="checkbox" checked={!!x.populaire} onChange={e => m({ populaire: e.target.checked })} style={{ width: 18, height: 18 }} />
                        Programme populaire
                      </label>
                      <Couleur label="Couleur (contour au verso)" valeur={x.couleur} onChange={v => m({ couleur: v })} />
                      <ChampPhoto label="Photo" valeur={x.photo} onChange={v => m({ photo: v })} outils={outils} />
                    </>
                  )} />
              </>
            )}

            {onglet === 'processus' && (
              <>
                {champ('procSurtitre', 'Petit titre', 40)}
                {champ('procTitre', 'Titre', 70)}
                {champ('boutonParcoursTexte', 'Bouton', 40)}
                <Titre>Étapes</Titre>
                <Liste<ConfigCoachVie['processus'][number]> elements={config.processus} onChange={l => maj('processus', l)} max={8} ajouter="+ Ajouter une étape" vide={{ etape: '', titre: '', description: '' }}
                  rendu={(x, m) => (
                    <>
                      <Champ label="Numéro (ex : 01)" valeur={x.etape} onChange={v => m({ etape: v })} max={4} />
                      <Champ label="Titre" valeur={x.titre} onChange={v => m({ titre: v })} max={40} />
                      <Champ label="Description" valeur={x.description} onChange={v => m({ description: v })} max={200} lignes={3} />
                    </>
                  )} />
              </>
            )}

            {onglet === 'apropos' && (
              <>
                {champ('coachSurtitre', 'Petit titre', 40)}
                {champ('descriptionAPropos', 'Description', 900, 6)}
                {champ('anneesExp', 'Années d’expérience (vide = pastille masquée)', 6)}
                {champ('expTexte', 'Texte sous le nombre', 30)}
                {champ('citation', 'Citation', 250, 2)}
                {champ('auteurCitation', 'Auteur de la citation', 60)}
                <ChampVirgules label="Certifications (séparées par des virgules)" valeurs={config.certifications} onChange={v => maj('certifications', v)} />
              </>
            )}

            {onglet === 'temoignages' && (
              <>
                {champ('temSurtitre', 'Petit titre', 40)}
                {champ('temTitre', 'Titre', 70)}
                <Liste<TemoignageCoach> elements={config.temoignages} onChange={l => maj('temoignages', l)} max={12} ajouter="+ Ajouter un témoignage" vide={{ texte: '', auteur: '', titre: '', photo: '', note: 5, transformation: '' }}
                  rendu={(x, m) => (
                    <>
                      <Champ label="Témoignage" valeur={x.texte} onChange={v => m({ texte: v })} max={500} lignes={4} />
                      <Champ label="Nom" valeur={x.auteur} onChange={v => m({ auteur: v })} max={60} />
                      <Champ label="Titre ou profession" valeur={x.titre} onChange={v => m({ titre: v })} max={60} />
                      <Champ label="Transformation (pastille)" valeur={x.transformation} onChange={v => m({ transformation: v })} placeholder="Reconversion professionnelle" max={60} />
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

            {onglet === 'faq' && (
              <>
                {champ('faqSurtitre', 'Petit titre', 40)}
                {champ('faqTitre', 'Titre', 70)}
                <Liste<ConfigCoachVie['faq'][number]> elements={config.faq} onChange={l => maj('faq', l)} max={20} ajouter="+ Ajouter une question" vide={{ question: 'Nouvelle question?', reponse: '' }}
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
                <Titre>Boutons « Appel découverte »</Titre>
                <Champ label="Lien Calendly (facultatif)" valeur={config.calendlyUrl} onChange={v => maj('calendlyUrl', v)} placeholder="https://calendly.com/…" max={200} />
                <Note>Add-on <strong>Vitrine Réservation</strong> actif : les boutons mènent à vos disponibilités. Sinon : Calendly si le lien est rempli. Sinon : le formulaire.</Note>
                <Titre>Textes</Titre>
                {champ('contactSurtitre', 'Petit titre', 40)}
                {champ('contactTitre', 'Titre', 60)}
                {champ('contactAccent', 'Fin du titre (italique)', 40)}
                {champ('contactTexte', 'Texte', 250, 3)}
                {champ('formulaireTitre', 'Titre du formulaire', 60)}
                <ChampVirgules label="Choix « Votre principal objectif » (séparés par des virgules)" valeurs={config.objectifs} onChange={v => maj('objectifs', v)} />
                {champ('messageExemple', 'Exemple dans le message', 120, 2)}
                {champ('formulaireBouton', 'Texte du bouton', 50)}
                {champ('formulaireNote', 'Petite note sous le formulaire', 80)}
                {champ('succesTitre', 'Titre après l’envoi', 60)}
                {champ('succesTexte', 'Message après l’envoi', 150, 2)}
                <Titre>Coordonnées</Titre>
                {champ('adresse', 'Adresse (sert à placer la carte)', 120)}
                {champ('ville', 'Ville', 80)}
                {champ('telephone', 'Téléphone', 30)}
                {champ('email', 'Courriel', 120)}
                <Titre>Réseaux sociaux (vide = masqué, # = icône sans lien)</Titre>
                {(['instagram', 'facebook', 'linkedin', 'youtube'] as const).map(r => (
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