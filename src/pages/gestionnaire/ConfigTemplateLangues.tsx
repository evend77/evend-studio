// src/pages/gestionnaire/ConfigTemplateLangues.tsx
// e-Vend Studio — Page config du template « École de Langues » (cours-langues)
// Le contenu est enregistré dans config.ecoleLangues du site (les anciens réglages « à plat » sont repris au chargement).

import { useState } from 'react';
import TemplateLangues, { CONFIG_LANGUES_DEFAUT, completerLangues, lireConfigLangues } from '../../templates/TemplateLangues';
import type { ConfigLangues, SectionConfig, Langue, Formule, Professeur, PourquoiItem, Evenement, Article, FAQItem } from '../../templates/TemplateLangues';
import CadreEditeurVitrine, { Champ, ChampPhoto, Liste, Titre, styleBouton, styleChamp } from './CadreEditeurVitrine';

const ONGLETS = [
  { id: 'identite', nom: '🏷️ Identité' },
  { id: 'apparence', nom: '🎨 Couleurs' },
  { id: 'sections', nom: '📐 Sections' },
  { id: 'stats', nom: '📊 Stats' },
  { id: 'langues', nom: '🌍 Langues' },
  { id: 'formules', nom: '💰 Formules' },
  { id: 'professeurs', nom: '👩‍🏫 Professeurs' },
  { id: 'pourquoi', nom: '💡 Points forts' },
  { id: 'evenements', nom: '📅 Événements' },
  { id: 'blog', nom: '📝 Blog' },
  { id: 'faq', nom: '❓ FAQ' },
  { id: 'infolettre', nom: '📧 Infolettre' },
  { id: 'contact', nom: '✉️ Contact' },
  { id: 'menus', nom: '🔤 Menus' },
];

const PALETTES = [
  { nom: 'Violet & Orange (défaut)', p: '#4F46E5', s: '#F97316', fond: '#FAFAFA' },
  { nom: 'Océan & Corail', p: '#0EA5E9', s: '#FF6B6B', fond: '#F8FAFC' },
  { nom: 'Forêt & Or', p: '#10B981', s: '#F59E0B', fond: '#FEFCE8' },
  { nom: 'Sakura (Rose & Lavande)', p: '#EC4899', s: '#A855F7', fond: '#FFF5F6' },
  { nom: 'Nuit & Argent', p: '#1E293B', s: '#94A3B8', fond: '#F1F5F9' },
  { nom: 'Bordeaux & Champagne', p: '#991B1B', s: '#D4A574', fond: '#FFF8F0' },
];

type Maj = <K extends keyof ConfigLangues>(champ: K, valeur: ConfigLangues[K]) => void;
type CleTexte = { [K in keyof ConfigLangues]-?: ConfigLangues[K] extends string ? K : never }[keyof ConfigLangues];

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
      <input type="color" aria-label={label} value={valeur || '#4f46e5'} onChange={e => onChange(e.target.value)} style={{ width: 46, height: 36, border: '1.5px solid #e5e7eb', borderRadius: 8, padding: 2, cursor: 'pointer' }} />
      <span style={{ fontSize: 14 }}>{label}</span>
    </div>
  );
}

function Afficher({ valeur, onChange }: { valeur: boolean; onChange: (v: boolean) => void }) {
  return (
    <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, marginBottom: 12, cursor: 'pointer' }}>
      <input type="checkbox" checked={valeur} onChange={e => onChange(e.target.checked)} style={{ width: 18, height: 18 }} />
      Affiché sur le site
    </label>
  );
}

export default function ConfigTemplateLangues({ vendeurId, onSauvegarde }: Props) {
  return (
    <CadreEditeurVitrine<ConfigLangues>
      vendeurId={vendeurId}
      cle="ecoleLangues"
      nom="votre site"
      defaut={CONFIG_LANGUES_DEFAUT}
      completer={completerLangues}
      lire={lireConfigLangues}
      onSauvegarde={onSauvegarde}
      onglets={ONGLETS}
      apercu={config => <TemplateLangues config={config} vendeurId={Number(vendeurId)} isPreview />}
      panneau={(onglet, config, maj: Maj, outils) => {
        const champ = (cle: CleTexte, label: string, max = 80, lignes?: number) => (
          <Champ key={cle} label={label} valeur={config[cle] as string} onChange={v => maj(cle, v)} max={max} lignes={lignes} />
        );
        const entete = (surtitre: CleTexte, titre: CleTexte) => <>{champ(surtitre, 'Petit titre', 50)}{champ(titre, 'Titre', 90)}</>;

        return (
          <>
            {onglet === 'identite' && (
              <>
                <Titre>École</Titre>
                {champ('nomEcole', 'Nom de l’école (les 2 premières lettres forment le logo)', 50)}
                {champ('descFooter', 'Description au bas de page', 300, 3)}
                <Titre>Haut de page</Titre>
                {champ('slogan', 'Slogan', 80)}
                {champ('heroTitre', 'Grand titre', 80)}
                {champ('heroSousTitre', 'Sous-titre', 250, 3)}
                {champ('boutonHeroTexte', 'Bouton d’essai gratuit', 40)}
                {champ('boutonContactTexte', 'Bouton « contact »', 40)}
                <Titre>Fond du haut de page</Titre>
                <label style={styleLibelle}>
                  Type
                  <select value={config.heroType} onChange={e => maj('heroType', e.target.value as ConfigLangues['heroType'])} style={{ ...styleChamp, marginTop: 4 }}>
                    <option value="video">Vidéo (la photo s’affiche si elle ne charge pas)</option>
                    <option value="photo">Photo</option>
                  </select>
                </label>
                <ChampPhoto label="Photo" valeur={config.heroPhoto} onChange={v => maj('heroPhoto', v)} outils={outils} />
                {config.heroType === 'video' && <Champ label="Adresse de la vidéo (fichier .mp4)" valeur={config.heroVideo} onChange={v => maj('heroVideo', v)} placeholder="https://…" max={500} />}
                <Reinitialiser onConfirmer={() => (Object.keys(CONFIG_LANGUES_DEFAUT) as (keyof ConfigLangues)[]).forEach(k => maj(k, CONFIG_LANGUES_DEFAUT[k]))} />
              </>
            )}

            {onglet === 'apparence' && (
              <>
                <Titre>Palettes</Titre>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {PALETTES.map(x => (
                    <button key={x.nom} type="button" aria-pressed={config.couleurPrimaire === x.p && config.couleurSecondaire === x.s}
                      onClick={() => { maj('couleurPrimaire', x.p); maj('couleurSecondaire', x.s); maj('couleurFond', x.fond); }}
                      style={{ ...styleBouton, flex: '1 1 130px', display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ width: 20, height: 20, borderRadius: 5, background: x.p, border: `4px solid ${x.s}`, flexShrink: 0 }} />{x.nom}
                    </button>
                  ))}
                </div>
                <Note>La couleur de chaque langue, formule et point fort se choisit dans son onglet.</Note>
                <Titre>Couleurs</Titre>
                {([['couleurPrimaire', 'Principale (boutons, accents)'], ['couleurSecondaire', 'Secondaire (slogan, dégradés)'], ['couleurFond', 'Fond principal'], ['couleurTexte', 'Texte'], ['couleurBlanc', 'Menu, cartes et formulaire'], ['couleurTexteClair', 'Texte sur les fonds colorés'], ['couleurVoile', 'Voile sur la photo ou la vidéo du haut'], ['couleurBordure', 'Lignes de séparation'], ['couleurChamp', 'Contour des champs du formulaire'], ['couleurPied', 'Fond du bas de page'], ['couleurTextePied', 'Texte du bas de page'], ['couleurChiffres', 'Chiffres du haut de page'], ['couleurLibelles', 'Libellés sous les chiffres']] as const).map(([cle, label]) => (
                  <Couleur key={cle} label={label} valeur={config[cle]} onChange={v => maj(cle, v)} />
                ))}
              </>
            )}

            {onglet === 'sections' && <Sections sections={config.sections} onChange={(l: SectionConfig[]) => maj('sections', l)} />}

            {onglet === 'stats' && (
              <Liste<ConfigLangues['stats'][number]> elements={config.stats} onChange={l => maj('stats', l)} max={4} ajouter="+ Ajouter un chiffre" vide={{ icone: '⭐', valeur: 0, label: '', suffixe: '+' }}
                rendu={(x, m) => (
                  <>
                    <Champ label="Icône (emoji)" valeur={x.icone} onChange={v => m({ icone: v })} max={8} />
                    <Champ label="Nombre" valeur={String(x.valeur)} onChange={v => m({ valeur: Number(v.replace(/\D/g, '')) || 0 })} max={9} />
                    <Champ label="Signe après le nombre (ex : + ou %)" valeur={x.suffixe} onChange={v => m({ suffixe: v })} max={4} />
                    <Champ label="Libellé" valeur={x.label} onChange={v => m({ label: v })} max={40} />
                  </>
                )} />
            )}

            {onglet === 'langues' && (
              <>
                {entete('languesSurtitre', 'languesTitre')}
                <Titre>Langues</Titre>
                <Liste<Langue> elements={config.langues} onChange={l => maj('langues', l)} max={30} ajouter="+ Ajouter une langue" vide={{ nom: 'Nouvelle langue', icone: '🌍', couleur: '#4F46E5', actif: true }}
                  rendu={(x, m) => (
                    <>
                      <Champ label="Nom" valeur={x.nom} onChange={v => m({ nom: v })} max={40} />
                      <Champ label="Drapeau ou emoji" valeur={x.icone} onChange={v => m({ icone: v })} max={8} />
                      <Couleur label="Couleur" valeur={x.couleur} onChange={v => m({ couleur: v })} />
                      <Afficher valeur={x.actif} onChange={v => m({ actif: v })} />
                    </>
                  )} />
              </>
            )}

            {onglet === 'formules' && (
              <>
                {entete('formulesSurtitre', 'formulesTitre')}
                {champ('inscrireTexte', 'Bouton de chaque formule', 40)}
                {champ('essaiTexte', 'Bouton d’essai sous les formules', 60)}
                <Titre>Formules</Titre>
                <Liste<Formule> elements={config.formules} onChange={l => maj('formules', l)} max={12} ajouter="+ Ajouter une formule" vide={{ titre: 'Nouvelle formule', description: '', prix: '', icone: '📚', couleur: '#4F46E5', caracteristiques: [], actif: true }}
                  rendu={(x, m) => (
                    <>
                      <Champ label="Titre" valeur={x.titre} onChange={v => m({ titre: v })} max={60} />
                      <Champ label="Prix" valeur={x.prix} onChange={v => m({ prix: v })} max={20} />
                      <Champ label="Icône (emoji)" valeur={x.icone} onChange={v => m({ icone: v })} max={8} />
                      <Champ label="Description" valeur={x.description} onChange={v => m({ description: v })} max={250} lignes={3} />
                      <Champ label="Caractéristiques (une par ligne)" valeur={x.caracteristiques.join('\n')} onChange={v => m({ caracteristiques: v.split('\n') })} max={600} lignes={5} />
                      <Couleur label="Couleur" valeur={x.couleur} onChange={v => m({ couleur: v })} />
                      <Afficher valeur={x.actif} onChange={v => m({ actif: v })} />
                    </>
                  )} />
              </>
            )}

            {onglet === 'professeurs' && (
              <>
                {entete('profsSurtitre', 'profsTitre')}
                {champ('profsTexte', 'Texte', 200, 2)}
                <Titre>Professeurs</Titre>
                <Liste<Professeur> elements={config.professeurs} onChange={l => maj('professeurs', l)} max={24} ajouter="+ Ajouter un professeur" vide={{ nom: '', prenom: 'Nouveau', langue: '', bio: '', photo: '', diplome: '', actif: true }}
                  rendu={(x, m) => (
                    <>
                      <Champ label="Prénom" valeur={x.prenom} onChange={v => m({ prenom: v })} max={40} />
                      <Champ label="Nom" valeur={x.nom} onChange={v => m({ nom: v })} max={40} />
                      <Champ label="Langue enseignée" valeur={x.langue} onChange={v => m({ langue: v })} max={40} />
                      <Champ label="Diplôme ou certificat" valeur={x.diplome} onChange={v => m({ diplome: v })} max={80} />
                      <Champ label="Présentation" valeur={x.bio} onChange={v => m({ bio: v })} max={300} lignes={3} />
                      <ChampPhoto label="Photo" valeur={x.photo} onChange={v => m({ photo: v })} outils={outils} />
                      <Afficher valeur={x.actif} onChange={v => m({ actif: v })} />
                    </>
                  )} />
              </>
            )}

            {onglet === 'pourquoi' && (
              <>
                {entete('pourquoiSurtitre', 'pourquoiTitre')}
                <Titre>Points forts</Titre>
                <Liste<PourquoiItem> elements={config.pourquoiItems} onChange={l => maj('pourquoiItems', l)} max={12} ajouter="+ Ajouter un point fort" vide={{ titre: 'Nouvel atout', description: '', icone: '✨', couleur: '#4F46E5', actif: true }}
                  rendu={(x, m) => (
                    <>
                      <Champ label="Titre" valeur={x.titre} onChange={v => m({ titre: v })} max={50} />
                      <Champ label="Icône (emoji)" valeur={x.icone} onChange={v => m({ icone: v })} max={8} />
                      <Champ label="Description" valeur={x.description} onChange={v => m({ description: v })} max={200} lignes={3} />
                      <Couleur label="Couleur" valeur={x.couleur} onChange={v => m({ couleur: v })} />
                      <Afficher valeur={x.actif} onChange={v => m({ actif: v })} />
                    </>
                  )} />
              </>
            )}

            {onglet === 'evenements' && (
              <>
                {entete('evenSurtitre', 'evenTitre')}
                {champ('rsvpTexte', 'Bouton d’inscription', 40)}
                <Note>Sans lien d’inscription, le bouton mène au formulaire de contact avec l’événement déjà choisi.</Note>
                <Titre>Événements</Titre>
                <Liste<Evenement> elements={config.evenements} onChange={l => maj('evenements', l)} max={20} ajouter="+ Ajouter un événement" vide={{ titre: 'Nouvel événement', date: '', langue: '', type: 'webinaire', lienRSVP: '', actif: true }}
                  rendu={(x, m) => (
                    <>
                      <Champ label="Titre" valeur={x.titre} onChange={v => m({ titre: v })} max={120} />
                      <label style={styleLibelle}>
                        Date et heure
                        <input type="datetime-local" value={x.date.slice(0, 16)} onChange={e => m({ date: e.target.value })} style={{ ...styleChamp, marginTop: 4 }} />
                      </label>
                      <label style={styleLibelle}>
                        Type
                        <select value={x.type} onChange={e => m({ type: e.target.value as Evenement['type'] })} style={{ ...styleChamp, marginTop: 4 }}>
                          <option value="webinaire">Webinaire</option>
                          <option value="atelier">Atelier</option>
                          <option value="meetup">Meetup</option>
                        </select>
                      </label>
                      <Champ label="Langue" valeur={x.langue} onChange={v => m({ langue: v })} max={40} />
                      <Champ label="Lien d’inscription (facultatif)" valeur={x.lienRSVP === '#' ? '' : x.lienRSVP} onChange={v => m({ lienRSVP: v })} placeholder="https://…" max={500} />
                      <Afficher valeur={x.actif} onChange={v => m({ actif: v })} />
                    </>
                  )} />
              </>
            )}

            {onglet === 'blog' && (
              <>
                {entete('blogSurtitre', 'blogTitre')}
                {champ('blogBouton', 'Bouton « tous les articles »', 50)}
                <Note>La page d’accueil montre les 3 premiers articles, la page Blog les montre tous.</Note>
                <Titre>Articles</Titre>
                <Liste<Article> elements={config.articles} onChange={l => maj('articles', l)} max={30} ajouter="+ Ajouter un article" vide={{ titre: 'Nouvel article', date: '', extrait: '', image: '', lien: '', actif: true }}
                  rendu={(x, m) => (
                    <>
                      <Champ label="Titre" valeur={x.titre} onChange={v => m({ titre: v })} max={120} />
                      <label style={styleLibelle}>
                        Date
                        <input type="date" value={x.date.slice(0, 10)} onChange={e => m({ date: e.target.value })} style={{ ...styleChamp, marginTop: 4 }} />
                      </label>
                      <Champ label="Extrait" valeur={x.extrait} onChange={v => m({ extrait: v })} max={300} lignes={3} />
                      <ChampPhoto label="Photo" valeur={x.image} onChange={v => m({ image: v })} outils={outils} />
                      <Champ label="Lien de l’article (vide = carte non cliquable)" valeur={x.lien === '#' ? '' : x.lien} onChange={v => m({ lien: v })} placeholder="https://…" max={500} />
                      <Afficher valeur={x.actif} onChange={v => m({ actif: v })} />
                    </>
                  )} />
              </>
            )}

            {onglet === 'faq' && (
              <>
                {entete('faqSurtitre', 'faqTitre')}
                <Titre>Questions</Titre>
                <Liste<FAQItem> elements={config.faq} onChange={l => maj('faq', l)} max={30} ajouter="+ Ajouter une question" vide={{ question: 'Nouvelle question', reponse: '', actif: true }}
                  rendu={(x, m) => (
                    <>
                      <Champ label="Question" valeur={x.question} onChange={v => m({ question: v })} max={200} />
                      <Champ label="Réponse" valeur={x.reponse} onChange={v => m({ reponse: v })} max={800} lignes={4} />
                      <Afficher valeur={x.actif} onChange={v => m({ actif: v })} />
                    </>
                  )} />
              </>
            )}

            {onglet === 'infolettre' && (
              <>
                <Note>
                  La section s’affiche sur le vrai site seulement si l’add-on <strong>Infolettre</strong> est actif.
                  Le texte du champ, du bouton et du consentement se règle dans l’add-on.
                </Note>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, marginBottom: 12, cursor: 'pointer' }}>
                  <input type="checkbox" checked={config.newsletterActif} onChange={e => maj('newsletterActif', e.target.checked)} style={{ width: 18, height: 18 }} />
                  Afficher la section Infolettre
                </label>
                {champ('newsletterTexte', 'Titre', 100, 2)}
                {champ('newsletterSousTexte', 'Texte', 200, 2)}
              </>
            )}

            {onglet === 'contact' && (
              <>
                <Note>
                  Les demandes arrivent dans <strong>MESSAGERIE › Messages via formulaire contact</strong>.
                  Aucun courriel n’est envoyé.
                </Note>
                <Titre>Coordonnées</Titre>
                {champ('adresse', 'Adresse (sert à placer la carte)', 120)}
                {champ('ville', 'Ville', 80)}
                {champ('telephone', 'Téléphone', 30)}
                {champ('email', 'Courriel', 120)}
                <Champ label="Horaires (une ligne par jour)" valeur={config.horaires.join('\n')} onChange={v => maj('horaires', v ? v.split('\n') : [])} max={500} lignes={5} />
                <Titre>Textes</Titre>
                {entete('contactSurtitre', 'contactTitre')}
                {champ('coordTitre', 'Titre des coordonnées', 50)}
                {champ('horairesTitre', 'Titre des horaires', 50)}
                {champ('champNom', 'Champ « nom »', 40)}
                {champ('champEmail', 'Champ « courriel »', 40)}
                {champ('champTelephone', 'Champ « téléphone »', 40)}
                {champ('champMessage', 'Champ « message »', 60)}
                {champ('choixLabel', 'Libellé du choix « intérêt »', 50)}
                {champ('essaiChoix', 'Nom de l’essai gratuit dans le formulaire', 60)}
                {champ('formulaireBouton', 'Texte du bouton', 40)}
                {champ('succesTitre', 'Titre après l’envoi', 60)}
                {champ('succesTexte', 'Message après l’envoi', 150, 2)}
                <Titre>Réseaux sociaux (vide = masqué)</Titre>
                {(['facebook', 'twitter', 'instagram', 'linkedin', 'youtube'] as const).map(r => (
                  <Champ key={r} label={r.charAt(0).toUpperCase() + r.slice(1)} valeur={config.reseaux?.[r] === '#' ? '' : config.reseaux?.[r] || ''} onChange={v => maj('reseaux', { ...config.reseaux, [r]: v })} placeholder="https://…" max={200} />
                ))}
              </>
            )}

            {onglet === 'menus' && (
              <>
                <Titre>Menu du haut</Titre>
                {champ('navAccueil', 'Accueil', 30)}
                {champ('navFormules', 'Formules', 30)}
                {champ('navProfs', 'Professeurs', 30)}
                {champ('navBlog', 'Blog', 30)}
                {champ('navContact', 'Contact', 30)}
                {champ('navEssai', 'Bouton d’essai gratuit', 30)}
                {champ('navReserver', 'Réserver (add-on Réservation)', 30)}
                {champ('navAbonnements', 'Abonnements (add-on Abonnement)', 30)}
                <Titre>Bas de page</Titre>
                {champ('piedNavTitre', 'Titre « navigation »', 30)}
                {champ('piedAccueil', 'Accueil', 30)}
                {champ('piedFormules', 'Formules', 30)}
                {champ('piedProfs', 'Professeurs', 30)}
                {champ('piedBlog', 'Blog', 30)}
                {champ('piedContact', 'Contact', 30)}
                {champ('piedContactTitre', 'Titre « contact »', 30)}
                {champ('piedSuivezTitre', 'Titre « suivez-nous »', 30)}
                {champ('piedBouton', 'Bouton d’essai gratuit', 30)}
              </>
            )}
          </>
        );
      }}
    />
  );
}