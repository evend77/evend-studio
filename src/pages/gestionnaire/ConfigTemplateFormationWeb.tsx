// src/pages/gestionnaire/ConfigTemplateFormationWeb.tsx
// e-Vend Studio — Page config du template « Formation Web & Dev » (cours-web)
// Le contenu est enregistré dans config.formationWeb du site (les anciens réglages « à plat » sont repris au chargement).

import { useEffect, useState } from 'react';
import TemplateFormationWeb, { CONFIG_WEB_DEFAUT, completerFormationWeb, lireConfigFormationWeb } from '../../templates/TemplateFormationWeb';
import type { ConfigFormationWeb, SectionConfig, ModuleCours, FormateurWeb, TemoignageWeb, FormuleWeb, TechLogoItem } from '../../templates/TemplateFormationWeb';
import CadreEditeurVitrine, { Champ, ChampPhoto, Liste, Titre, styleBouton, styleChamp } from './CadreEditeurVitrine';

const ONGLETS = [
  { id: 'identite', nom: '🏷️ Identité' },
  { id: 'apparence', nom: '🎨 Couleurs' },
  { id: 'engrenages', nom: '⚙️ Engrenages' },
  { id: 'sections', nom: '📐 Sections' },
  { id: 'stats', nom: '📊 Stats' },
  { id: 'techno', nom: '💻 Tech' },
  { id: 'modules', nom: '📚 Modules' },
  { id: 'formateurs', nom: '👨‍💻 Formateurs' },
  { id: 'avis', nom: '💬 Avis' },
  { id: 'tarifs', nom: '💰 Tarifs' },
  { id: 'faq', nom: '❓ FAQ' },
  { id: 'coordonnees', nom: '📍 Coordonnées' },
  { id: 'menus', nom: '🔤 Menus et bas de page' },
];

const PALETTES = [
  { nom: 'Cyan & Violet (défaut)', couleurCyan: '#00d4ff', couleurViolet: '#7c3aed', couleurFond: '#050816', couleurCarte: '#0d1224' },
  { nom: 'Vert & Bleu électrique', couleurCyan: '#00ff88', couleurViolet: '#0066ff', couleurFond: '#050e12', couleurCarte: '#0a1a14' },
  { nom: 'Orange & Rose néon', couleurCyan: '#ff6b35', couleurViolet: '#ff2d9b', couleurFond: '#130808', couleurCarte: '#1a0d10' },
  { nom: 'Jaune & Violet sombre', couleurCyan: '#ffd700', couleurViolet: '#8b00ff', couleurFond: '#0d0a00', couleurCarte: '#141008' },
  { nom: 'Blanc & Cyan sombre', couleurCyan: '#e0e0e0', couleurViolet: '#00bcd4', couleurFond: '#050816', couleurCarte: '#0d1224' },
  { nom: 'Vert lime & Noir', couleurCyan: '#a3e635', couleurViolet: '#4ade80', couleurFond: '#050a05', couleurCarte: '#0a140a' },
];

const COULEURS: [keyof ConfigFormationWeb, string][] = [
  ['couleurFond', 'Fond principal'], ['couleurFondAlt', 'Fond des sections alternées'], ['couleurCarte', 'Fond des cartes'], ['couleurPied', 'Fond du bas de page'],
  ['couleurCyan', 'Accent principal (cyan)'], ['couleurViolet', 'Accent secondaire (violet)'], ['couleurTexteBouton', 'Texte des boutons colorés'],
];

type Maj = <K extends keyof ConfigFormationWeb>(champ: K, valeur: ConfigFormationWeb[K]) => void;
type CleTexte = { [K in keyof ConfigFormationWeb]-?: ConfigFormationWeb[K] extends string ? K : never }[keyof ConfigFormationWeb];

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
      <input type="color" aria-label={label} value={valeur || '#00d4ff'} onChange={e => onChange(e.target.value)} style={{ width: 46, height: 36, border: '1.5px solid #e5e7eb', borderRadius: 8, padding: 2, cursor: 'pointer' }} />
      <span style={{ fontSize: 14 }}>{label}</span>
    </div>
  );
}

export default function ConfigTemplateFormationWeb({ vendeurId, onSauvegarde }: Props) {
  return (
    <CadreEditeurVitrine<ConfigFormationWeb>
      vendeurId={vendeurId}
      cle="formationWeb"
      nom="votre site"
      defaut={CONFIG_WEB_DEFAUT}
      completer={completerFormationWeb}
      lire={lireConfigFormationWeb}
      onSauvegarde={onSauvegarde}
      onglets={ONGLETS}
      apercu={config => <TemplateFormationWeb config={config} vendeurId={Number(vendeurId)} isPreview />}
      panneau={(onglet, config, maj: Maj, outils) => {
        const champ = (cle: CleTexte, label: string, max = 80, lignes?: number) => (
          <Champ key={cle} label={label} valeur={config[cle] as string} onChange={v => maj(cle, v)} max={max} lignes={lignes} />
        );
        const titres = (prefixe: string, apres?: boolean) => (
          <>
            {champ(`${prefixe}Surtitre` as CleTexte, 'Petit titre', 40)}
            {champ(`${prefixe}Titre` as CleTexte, 'Titre (début)', 60)}
            {champ(`${prefixe}Accent` as CleTexte, 'Titre (mot en dégradé)', 40)}
            {apres && champ(`${prefixe}Apres` as CleTexte, 'Titre (fin)', 40)}
          </>
        );
        const coche = (cle: 'engrenagesActifs' | 'bandeActive' | 'engrenagesAnimes', label: string) => (
          <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 14, marginBottom: 12, cursor: 'pointer' }}>
            <input type="checkbox" checked={config[cle]} onChange={e => maj(cle, e.target.checked)} style={{ width: 18, height: 18 }} />
            {label}
          </label>
        );

        return (
          <>
            {onglet === 'identite' && (
              <>
                <Titre>Votre école</Titre>
                {champ('nomEcole', 'Nom de l’école', 50)}
                {champ('tagline', 'Grand titre (1re ligne)', 50)}
                {champ('sousTagline', 'Grand titre (2e ligne, dégradé)', 50)}
                {champ('descriptionCourte', 'Description courte (haut et bas de page)', 600, 4)}
                {champ('descriptionLongue', 'Description longue (sous les statistiques, vide = masquée)', 1500, 5)}
                <Titre>Haut de page</Titre>
                {champ('terminalTexte', 'Ligne de terminal, le « > » est ajouté (vide = masquée)', 80)}
                {champ('boutonFormations', 'Premier bouton (vide = masqué)', 40)}
                {champ('boutonEssai', 'Deuxième bouton (vide = masqué)', 40)}
                {champ('preuveAvant', 'Sous les boutons : début', 30)}
                {champ('preuveNombre', 'Sous les boutons : nombre en couleur', 20)}
                {champ('preuveApres', 'Sous les boutons : fin', 30)}
                <Reinitialiser onConfirmer={() => (Object.keys(CONFIG_WEB_DEFAUT) as (keyof ConfigFormationWeb)[]).forEach(k => maj(k, CONFIG_WEB_DEFAUT[k]))} />
              </>
            )}

            {onglet === 'apparence' && (
              <>
                <Titre>Palettes prédéfinies</Titre>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                  {PALETTES.map(({ nom, ...couleurs }) => (
                    <button key={nom} type="button" onClick={() => (Object.keys(couleurs) as (keyof typeof couleurs)[]).forEach(k => maj(k, couleurs[k]))}
                      style={{ ...styleBouton, background: couleurs.couleurFond, color: couleurs.couleurCyan, fontSize: 11 }}>{nom}</button>
                  ))}
                </div>
                <Titre>Couleurs</Titre>
                {COULEURS.map(([cle, label]) => <Couleur key={cle} label={label} valeur={config[cle] as string} onChange={v => maj(cle, v)} />)}
                <Note>Sur un fond pâle, le texte devient foncé automatiquement. Choisissez alors des accents assez foncés pour rester lisibles.</Note>
              </>
            )}

            {onglet === 'engrenages' && (
              <>
                <Titre>Engrenages</Titre>
                {coche('engrenagesActifs', 'Grands engrenages du haut de page')}
                {coche('bandeActive', 'Bande d’engrenages défilante')}
                {coche('engrenagesAnimes', 'Faire tourner les engrenages')}
                <label style={styleLibelle}>
                  Vitesse : {config.engrenagesVitesse} %
                  <input type="range" min={25} max={300} step={5} value={config.engrenagesVitesse} disabled={!config.engrenagesAnimes} onChange={e => maj('engrenagesVitesse', Number(e.target.value))} style={{ display: 'block', width: '100%', marginTop: 8 }} />
                </label>
                <Titre>Textes autour des engrenages</Titre>
                {champ('codeMot1', 'Bulle de code : 1er mot', 12)}
                {champ('codeMot2', 'Bulle de code : nom', 16)}
                {champ('codeValeur', 'Bulle de code : valeur (tout vide = bulle masquée)', 20)}
                {champ('mentionPowered', 'Mention au centre (vide = masquée)', 24)}
              </>
            )}

            {onglet === 'sections' && <Sections sections={config.sections} onChange={(l: SectionConfig[]) => maj('sections', l)} />}

            {onglet === 'stats' && (
              <>
                <Note>La description longue (onglet Identité) s’affiche sous ces chiffres, dans la même section.</Note>
                <Liste<ConfigFormationWeb['stats'][number]> elements={config.stats} onChange={l => maj('stats', l)} max={8} ajouter="+ Ajouter un chiffre" vide={{ icone: '⭐', valeur: '', label: '' }}
                  rendu={(x, m) => (
                    <>
                      <Champ label="Icône" valeur={x.icone} onChange={v => m({ icone: v })} max={8} />
                      <Champ label="Valeur (ex. 2,400+ ou 4.9★)" valeur={x.valeur} onChange={v => m({ valeur: v })} max={20} />
                      <Champ label="Libellé" valeur={x.label} onChange={v => m({ label: v })} max={50} />
                    </>
                  )} />
              </>
            )}

            {onglet === 'techno' && (
              <>
                {titres('techno')}
                <Titre>Technologies</Titre>
                <Liste<TechLogoItem> elements={config.technologies} onChange={l => maj('technologies', l)} max={30} ajouter="+ Ajouter une technologie" vide={{ nom: 'Nouveau', icone: '💡' }}
                  rendu={(x, m) => (
                    <>
                      <Champ label="Icône" valeur={x.icone} onChange={v => m({ icone: v })} max={8} />
                      <Champ label="Nom" valeur={x.nom} onChange={v => m({ nom: v })} max={30} />
                    </>
                  )} />
              </>
            )}

            {onglet === 'modules' && (
              <>
                {titres('modules')}
                {champ('modulesBouton', 'Bouton à droite du titre (vide = masqué)', 40)}
                {champ('voirSujets', 'Lien pour ouvrir les sujets', 40)}
                {champ('masquerSujets', 'Lien pour fermer les sujets', 40)}
                <Titre>Modules</Titre>
                <Liste<ModuleCours> elements={config.modules} onChange={l => maj('modules', l)} max={18} ajouter="+ Ajouter un module" vide={{ titre: 'Nouveau module', description: '', duree: '4 semaines', niveau: 'Débutant', icone: '📚', sujets: [] }}
                  rendu={(x, m) => (
                    <>
                      <Champ label="Icône" valeur={x.icone} onChange={v => m({ icone: v })} max={8} />
                      <Champ label="Titre" valeur={x.titre} onChange={v => m({ titre: v })} max={80} />
                      <Champ label="Durée" valeur={x.duree} onChange={v => m({ duree: v })} max={30} />
                      <label style={styleLibelle}>
                        Niveau
                        <select value={x.niveau} onChange={e => m({ niveau: e.target.value as ModuleCours['niveau'] })} style={{ ...styleChamp, marginTop: 4 }}>
                          {['Débutant', 'Intermédiaire', 'Avancé'].map(n => <option key={n} value={n}>{n}</option>)}
                        </select>
                      </label>
                      <Champ label="Description" valeur={x.description} onChange={v => m({ description: v })} max={400} lignes={3} />
                      <ChampVirgules label="Sujets (séparés par des virgules)" valeurs={x.sujets} onChange={v => m({ sujets: v })} />
                    </>
                  )} />
              </>
            )}

            {onglet === 'formateurs' && (
              <>
                {titres('equipe', true)}
                <Titre>Formateurs</Titre>
                <Liste<FormateurWeb> elements={config.formateurs} onChange={l => maj('formateurs', l)} max={12} ajouter="+ Ajouter un formateur" vide={{ nom: 'Nouveau formateur', titre: 'Développeur', bio: '', photo: '', competences: [] }}
                  rendu={(x, m) => (
                    <>
                      <Champ label="Nom" valeur={x.nom} onChange={v => m({ nom: v })} max={60} />
                      <Champ label="Titre / rôle" valeur={x.titre} onChange={v => m({ titre: v })} max={80} />
                      <Champ label="Bio" valeur={x.bio} onChange={v => m({ bio: v })} max={500} lignes={3} />
                      <ChampPhoto label="Photo" valeur={x.photo} onChange={v => m({ photo: v })} outils={outils} />
                      <ChampVirgules label="Compétences (séparées par des virgules)" valeurs={x.competences} onChange={v => m({ competences: v })} />
                    </>
                  )} />
              </>
            )}

            {onglet === 'avis' && (
              <>
                {titres('avis', true)}
                <Titre>Témoignages</Titre>
                <Liste<TemoignageWeb> elements={config.temoignages} onChange={l => maj('temoignages', l)} max={16} ajouter="+ Ajouter un témoignage" vide={{ texte: '', auteur: '', role: '', photo: '', note: 5, entreprise: '' }}
                  rendu={(x, m) => (
                    <>
                      <Champ label="Texte" valeur={x.texte} onChange={v => m({ texte: v })} max={600} lignes={4} />
                      <Champ label="Auteur" valeur={x.auteur} onChange={v => m({ auteur: v })} max={60} />
                      <Champ label="Rôle / poste" valeur={x.role} onChange={v => m({ role: v })} max={60} />
                      <Champ label="Entreprise (facultatif)" valeur={x.entreprise || ''} onChange={v => m({ entreprise: v })} max={60} />
                      <ChampPhoto label="Photo" valeur={x.photo} onChange={v => m({ photo: v })} outils={outils} />
                      <label style={styleLibelle}>
                        Note
                        <select value={x.note} onChange={e => m({ note: Number(e.target.value) })} style={{ ...styleChamp, marginTop: 4 }}>
                          {[5, 4, 3, 2, 1, 0].map(n => <option key={n} value={n}>{n} ★</option>)}
                        </select>
                      </label>
                    </>
                  )} />
              </>
            )}

            {onglet === 'tarifs' && (
              <>
                {titres('tarifs')}
                {champ('badgePopulaire', 'Ruban de la formule populaire', 20)}
                {champ('boutonFormule', 'Bouton de chaque formule (vide = masqué)', 40)}
                <Titre>Formules</Titre>
                <Liste<FormuleWeb> elements={config.formules} onChange={l => maj('formules', l)} max={9} ajouter="+ Ajouter une formule" vide={{ nom: 'Nouvelle formule', prix: '0$', periode: '/ mois', description: '', inclus: [], populaire: false }}
                  rendu={(x, m) => (
                    <>
                      <Champ label="Nom" valeur={x.nom} onChange={v => m({ nom: v })} max={60} />
                      <Champ label="Prix (ex. 199$)" valeur={x.prix} onChange={v => m({ prix: v })} max={20} />
                      <Champ label="Période (ex. / mois)" valeur={x.periode} onChange={v => m({ periode: v })} max={20} />
                      <Champ label="Description" valeur={x.description} onChange={v => m({ description: v })} max={300} lignes={2} />
                      <ChampVirgules label="Inclus (séparés par des virgules)" valeurs={x.inclus} onChange={v => m({ inclus: v })} />
                      <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, marginBottom: 12, cursor: 'pointer' }}>
                        <input type="checkbox" checked={!!x.populaire} onChange={e => m({ populaire: e.target.checked })} style={{ width: 18, height: 18 }} />
                        Formule populaire
                      </label>
                    </>
                  )} />
                <Titre>Add-ons (affichés s’ils sont actifs)</Titre>
                {champ('planningSurtitre', 'Horaire : petit titre', 40)}
                {champ('planningTitre', 'Horaire : titre', 40)}
                {champ('planningAccent', 'Horaire : mot en couleur', 40)}
                {champ('planningBouton', 'Horaire : bouton', 40)}
                {champ('abonnementsSurtitre', 'Abonnements : petit titre', 40)}
                {champ('abonnementsTitre', 'Abonnements : titre', 40)}
                {champ('abonnementsAccent', 'Abonnements : mot en couleur', 40)}
                {champ('partenairesTitre', 'Partenaires : titre', 40)}
              </>
            )}

            {onglet === 'faq' && (
              <>
                {titres('faq')}
                <Titre>Questions</Titre>
                <Liste<ConfigFormationWeb['faq'][number]> elements={config.faq} onChange={l => maj('faq', l)} max={20} ajouter="+ Ajouter une question" vide={{ question: 'Nouvelle question?', reponse: '' }}
                  rendu={(x, m) => (
                    <>
                      <Champ label="Question" valeur={x.question} onChange={v => m({ question: v })} max={150} />
                      <Champ label="Réponse" valeur={x.reponse} onChange={v => m({ reponse: v })} max={800} lignes={3} />
                    </>
                  )} />
              </>
            )}

            {onglet === 'coordonnees' && (
              <>
                <Titre>Coordonnées</Titre>
                {champ('adresse', 'Adresse', 120)}
                {champ('ville', 'Ville et code postal', 80)}
                {champ('telephone', 'Téléphone', 30)}
                {champ('email', 'Courriel affiché', 120)}
                <Titre>Heures de support</Titre>
                {champ('supportTitre', 'Titre de l’encadré', 40)}
                <Liste<{ texte: string }> elements={config.horaires.map(texte => ({ texte }))} onChange={l => maj('horaires', l.map(x => x.texte))} max={8} ajouter="+ Ajouter une ligne" vide={{ texte: '' }}
                  rendu={(x, m) => <Champ label="Ligne" valeur={x.texte} onChange={v => m({ texte: v })} max={80} />} />
                <Titre>Réseaux</Titre>
                {(['github', 'discord', 'linkedin', 'twitter'] as const).map(k => (
                  <Champ key={k} label={`${k.charAt(0).toUpperCase() + k.slice(1)} (adresse)`} valeur={config.reseaux?.[k] || ''} onChange={v => maj('reseaux', { ...config.reseaux, [k]: v })} max={200} aide={config.reseaux?.[k] === '#' ? '« # » : icône affichée sans lien. Vide = masquée.' : undefined} />
                ))}
                <Titre>Textes de la section contact</Titre>
                {titres('contact')}
                {champ('adresseLabel', 'Libellé « Adresse »', 30)}
                {champ('courrielLabel', 'Libellé « Courriel »', 30)}
                {champ('telephoneLabel', 'Libellé « Téléphone »', 30)}
                <Titre>Formulaire</Titre>
                <Note>Les messages arrivent dans la messagerie de votre tableau de bord. L’onglet « Formulaire » permet d’en changer l’apparence.</Note>
                {champ('formulaireTitre', 'Titre au-dessus du formulaire (vide = aucun)', 60)}
                {champ('champNom', 'Champ nom', 30)}
                {champ('champEmail', 'Champ courriel', 30)}
                {champ('champFormule', 'Champ formule', 40)}
                {champ('champFormuleChoix', 'Choix vide de la formule', 40)}
                {champ('champSujet', 'Champ sujet', 30)}
                {champ('champMessage', 'Champ message', 30)}
                {champ('champMessageExemple', 'Exemple dans le champ message', 100)}
                {champ('formulaireBouton', 'Bouton d’envoi', 40)}
                {champ('succesTitre', 'Après l’envoi : titre', 60)}
                {champ('succesTexte', 'Après l’envoi : texte', 150)}
              </>
            )}

            {onglet === 'menus' && (
              <>
                <Titre>Menu du haut</Titre>
                <Note>Un nom vide retire le lien.</Note>
                {champ('navAccueil', 'Accueil', 24)}
                {champ('navFormations', 'Formations', 24)}
                {champ('navFormateurs', 'Formateurs', 24)}
                {champ('navTarifs', 'Tarifs', 24)}
                {champ('navContact', 'Contact', 24)}
                {champ('boutonNav', 'Bouton à droite (vide = masqué)', 40)}
                <Titre>Bas de page</Titre>
                {champ('piedNavigation', 'Titre de la colonne navigation', 30)}
                {champ('piedFormations', 'Titre de la colonne formations', 30)}
                {champ('piedContact', 'Titre de la colonne contact', 30)}
                {champ('droits', 'Mention des droits', 60)}
              </>
            )}
          </>
        );
      }}
    />
  );
}