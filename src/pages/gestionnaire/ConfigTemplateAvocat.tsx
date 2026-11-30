// src/pages/gestionnaire/ConfigTemplateAvocat.tsx
// e-Vend Studio — Page config du template « Bureau d'Avocat » (vitrine-avocat)
// Le contenu est enregistré dans config.avocat du site (les anciens réglages « à plat » sont repris au chargement).

import { useState } from 'react';
import TemplateAvocat, { CONFIG_AVOCAT_DEFAUT, completerAvocat, lireConfigAvocat } from '../../templates/TemplateAvocat';
import type { ConfigAvocat, SectionConfig, DomaineJuridique, MembreEquipe, FaqItem } from '../../templates/TemplateAvocat';
import CadreEditeurVitrine, { Champ, ChampPhoto, Liste, Titre, styleBouton } from './CadreEditeurVitrine';

const ONGLETS = [
  { id: 'identite', nom: '🏷️ Accueil' },
  { id: 'apparence', nom: '🎨 Apparence' },
  { id: 'sections', nom: '📐 Sections' },
  { id: 'apropos', nom: '📖 À propos' },
  { id: 'domaines', nom: '⚖️ Domaines' },
  { id: 'equipe', nom: '👥 Équipe' },
  { id: 'faq', nom: '❓ FAQ' },
  { id: 'consultation', nom: '📅 Consultation' },
  { id: 'contact', nom: '📍 Contact' },
];

const PALETTES = [
  { nom: 'Marine & or', cf: '#0d1b2e', cfc: '#162035', cfl: '#f9f6f0', co: '#c9a84c' },
  { nom: 'Charbon & bordeaux', cf: '#1a0e0e', cfc: '#2a1818', cfl: '#fdf5f5', co: '#b04040' },
  { nom: 'Ardoise & émeraude', cf: '#0d1f1f', cfc: '#163030', cfl: '#f0faf8', co: '#2e9b7e' },
  { nom: 'Nuit & argent', cf: '#0f0f1a', cfc: '#18182a', cfl: '#f5f5ff', co: '#a0a0c8' },
  { nom: 'Bois & bronze', cf: '#1a1208', cfc: '#2a1e10', cfl: '#fdf8f0', co: '#b87c3a' },
  { nom: 'Ardoise & or rose', cf: '#1a1520', cfc: '#251e30', cfl: '#fdf5f8', co: '#c9806a' },
];

const COULEURS = [
  { champ: 'couleurFond', libelle: 'Fond principal' },
  { champ: 'couleurFondCarte', libelle: 'Fond des cartes' },
  { champ: 'couleurFondClair', libelle: 'Fond des sections claires' },
  { champ: 'couleurOr', libelle: 'Accent (boutons, titres)' },
] as const;

type Maj = <K extends keyof ConfigAvocat>(champ: K, valeur: ConfigAvocat[K]) => void;
type CleTexte = { [K in keyof ConfigAvocat]: ConfigAvocat[K] extends string ? K : never }[keyof ConfigAvocat];

function Avis({ children }: { children: React.ReactNode }) {
  return <p role="note" style={{ fontSize: 13, background: '#fef3c7', border: '1px solid #f59e0b', color: '#78350f', borderRadius: 8, padding: 12, marginTop: 0 }}>{children}</p>;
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

function Sections({ sections, onChange }: { sections: SectionConfig[]; onChange: (s: SectionConfig[]) => void }) {
  const numeroter = (l: SectionConfig[]) => onChange(l.map((s, i) => ({ ...s, ordre: i + 1 })));
  const deplacer = (i: number, pas: number) => { const a = [...sections]; [a[i], a[i + pas]] = [a[i + pas], a[i]]; numeroter(a); };
  return (
    <>
      <p style={{ fontSize: 13, color: '#555', marginTop: 0 }}>Cochez les sections de la page d’accueil et changez leur ordre. Une section sans contenu ne s’affiche pas.</p>
      {sections.map((s, i) => (
        <div key={s.id} style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#f7f7f5', borderRadius: 10, padding: 10, marginBottom: 8 }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1, minWidth: 0, fontSize: 14, cursor: 'pointer' }}>
            <input type="checkbox" checked={s.actif} onChange={() => numeroter(sections.map(x => (x.id === s.id ? { ...x, actif: !x.actif } : x)))} style={{ width: 18, height: 18 }} />
            {s.label}
          </label>
          <button type="button" style={styleBouton} aria-label={`Monter ${s.label}`} disabled={i === 0} onClick={() => deplacer(i, -1)}>↑</button>
          <button type="button" style={styleBouton} aria-label={`Descendre ${s.label}`} disabled={i === sections.length - 1} onClick={() => deplacer(i, 1)}>↓</button>
        </div>
      ))}
    </>
  );
}

interface Props {
  vendeurId: string;
  onSauvegarde: (config: any) => Promise<void>;
}

export default function ConfigTemplateAvocat({ vendeurId, onSauvegarde }: Props) {
  return (
    <CadreEditeurVitrine<ConfigAvocat>
      vendeurId={vendeurId}
      cle="avocat"
      nom="votre site"
      defaut={CONFIG_AVOCAT_DEFAUT}
      completer={completerAvocat}
      lire={lireConfigAvocat}
      onSauvegarde={onSauvegarde}
      onglets={ONGLETS}
      apercu={config => <TemplateAvocat config={config} vendeurId={Number(vendeurId)} isPreview />}
      panneau={(onglet, config, maj: Maj, outils) => {
        const champ = (cle: CleTexte, label: string, max = 80, lignes?: number, aide?: string) => (
          <Champ key={cle} label={label} valeur={config[cle]} onChange={v => maj(cle, v)} max={max} lignes={lignes} aide={aide} />
        );
        const photo = (cle: CleTexte, label: string) => <ChampPhoto label={label} valeur={config[cle]} onChange={v => maj(cle, v)} outils={outils} />;
        return (
          <>
            {onglet === 'identite' && (
              <>
                <Avis>
                  Code de déontologie des avocats : aucun témoignage dans la publicité (art. 145). Ce que vous avancez sur votre cabinet doit être vrai et pouvoir être justifié.
                </Avis>
                <Titre>Votre cabinet</Titre>
                {champ('nomCabinet', 'Nom du cabinet', 60)}
                {photo('logoUrl', 'Logo (facultatif)')}
                <Titre>Accueil</Titre>
                {champ('heroSurtitre', 'Ligne au-dessus du titre', 60)}
                {champ('slogan', 'Slogan (1re partie)', 60)}
                {champ('sloganAccent', 'Slogan (2e partie, en couleur)', 40)}
                {champ('description', 'Description', 300, 3)}
                {champ('boutonsContact', 'Texte du bouton principal', 40)}
                {photo('photoHero', 'Grande photo')}
                <Titre>Chiffres clés (le 1er apparaît aussi sur la photo)</Titre>
                {champ('statsTexte', 'Phrase d’introduction (facultative)', 120, 2)}
                <Liste<{ valeur: string; label: string }> elements={config.stats} onChange={l => maj('stats', l)} max={4} ajouter="+ Ajouter un chiffre" vide={{ valeur: '', label: '' }}
                  rendu={(s, m) => (
                    <>
                      <Champ label="Chiffre" valeur={s.valeur} onChange={v => m({ valeur: v })} placeholder="30 min" max={12} />
                      <Champ label="Libellé" valeur={s.label} onChange={v => m({ label: v })} max={40} />
                    </>
                  )} />
                <Titre>Bas de la page d’accueil</Titre>
                {champ('titreCTA', 'Titre de l’appel à l’action (vide = masqué)', 80)}
                {champ('footerTexte', 'Phrase du pied de page (vide = description)', 200, 2)}
                <Reinitialiser onConfirmer={() => (Object.keys(CONFIG_AVOCAT_DEFAUT) as (keyof ConfigAvocat)[]).forEach(k => maj(k, CONFIG_AVOCAT_DEFAUT[k]))} />
              </>
            )}

            {onglet === 'apparence' && (
              <>
                <Titre>Palettes</Titre>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {PALETTES.map(p => (
                    <button key={p.nom} type="button" aria-pressed={config.couleurFond === p.cf && config.couleurOr === p.co}
                      onClick={() => { maj('couleurFond', p.cf); maj('couleurFondCarte', p.cfc); maj('couleurFondClair', p.cfl); maj('couleurOr', p.co); }}
                      style={{ ...styleBouton, flex: '1 1 130px', display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ width: 20, height: 20, borderRadius: 5, background: p.cf, border: `4px solid ${p.co}`, flexShrink: 0 }} />{p.nom}
                    </button>
                  ))}
                </div>
                <Titre>Couleurs</Titre>
                {COULEURS.map(({ champ: c, libelle }) => (
                  <div key={c} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                    <input type="color" aria-label={libelle} value={config[c]} onChange={e => maj(c, e.target.value)} style={{ width: 46, height: 36, border: '1.5px solid #e5e7eb', borderRadius: 8, padding: 2, cursor: 'pointer' }} />
                    <span style={{ fontSize: 14 }}>{libelle}</span>
                  </div>
                ))}
                <p style={{ fontSize: 12, color: '#888' }}>La couleur du texte s’ajuste seule au fond choisi.</p>
              </>
            )}

            {onglet === 'sections' && <Sections sections={config.sections} onChange={s => maj('sections', s)} />}

            {onglet === 'apropos' && (
              <>
                {champ('aproposSurtitre', 'Petit titre', 40)}
                {champ('aproposTitre', 'Titre (1re partie)', 60)}
                {champ('aproposTitreAccent', 'Titre (2e partie, en couleur)', 50)}
                {champ('aproposTexte', 'Texte (vide = description de l’accueil)', 700, 5)}
                {champ('aproposAccroche', 'Phrase en italique (facultative)', 200, 2)}
                {photo('photoAPropos', 'Photo')}
              </>
            )}

            {onglet === 'domaines' && (
              <>
                {champ('domainesSurtitre', 'Petit titre', 40)}
                {champ('domainesTitre', 'Titre', 80, 2)}
                {champ('domainesTexte', 'Texte', 250, 2)}
                {champ('listeTitre', 'Titre de la liste complète (plus de 4 domaines)', 60)}
                <Liste<DomaineJuridique> elements={config.domaines} onChange={l => maj('domaines', l)} max={12} ajouter="+ Ajouter un domaine" vide={{ nom: '', description: '', icone: '⚖️' }}
                  rendu={(d, m) => (
                    <>
                      <Champ label="Nom" valeur={d.nom} onChange={v => m({ nom: v })} max={50} />
                      <Champ label="Icône (emoji)" valeur={d.icone} onChange={v => m({ icone: v })} max={8} />
                      <Champ label="Description" valeur={d.description} onChange={v => m({ description: v })} max={250} lignes={3} />
                    </>
                  )} />
              </>
            )}

            {onglet === 'equipe' && (
              <>
                {champ('equipeSurtitre', 'Petit titre', 40)}
                {champ('equipeTitre', 'Titre (1re partie)', 50)}
                {champ('equipeTitreAccent', 'Titre (2e partie, en couleur)', 40)}
                <Liste<MembreEquipe> elements={config.equipe} onChange={l => maj('equipe', l)} max={12} ajouter="+ Ajouter une personne" vide={{ nom: '', titre: '', description: '', photo: '', barreaux: '' }}
                  rendu={(p, m) => (
                    <>
                      <Champ label="Nom complet" valeur={p.nom} onChange={v => m({ nom: v })} max={60} />
                      <Champ label="Titre" valeur={p.titre} onChange={v => m({ titre: v })} max={60} />
                      <Champ label="Barreau (facultatif)" valeur={p.barreaux} onChange={v => m({ barreaux: v })} placeholder="Barreau du Québec, année" max={60} />
                      <Champ label="Présentation" valeur={p.description} onChange={v => m({ description: v })} max={400} lignes={3} />
                      <ChampPhoto label="Photo" valeur={p.photo} onChange={v => m({ photo: v })} outils={outils} />
                    </>
                  )} />
              </>
            )}

            {onglet === 'faq' && (
              <>
                <Avis>Relisez les réponses d’exemple : elles parlent d’honoraires, de consultation gratuite et de services à distance.</Avis>
                {champ('faqTitre', 'Titre', 60)}
                <Liste<FaqItem> elements={config.faq} onChange={l => maj('faq', l)} max={20} ajouter="+ Ajouter une question" vide={{ question: '', reponse: '' }}
                  rendu={(f, m) => (
                    <>
                      <Champ label="Question" valeur={f.question} onChange={v => m({ question: v })} max={150} />
                      <Champ label="Réponse" valeur={f.reponse} onChange={v => m({ reponse: v })} max={900} lignes={4} />
                    </>
                  )} />
              </>
            )}

            {onglet === 'consultation' && (
              <>
                <Avis>N’annoncez une consultation gratuite que si vous l’offrez. Les honoraires annoncés doivent être respectés au moins 90 jours (art. 148).</Avis>
                <p style={{ fontSize: 13, color: '#555', background: '#f7f7f5', borderRadius: 8, padding: 12 }}>
                  Les demandes arrivent dans <strong>MESSAGERIE › Messages via formulaire contact</strong>. Aucun courriel n’est envoyé.
                </p>
                {champ('titreConsultation', 'Titre', 80)}
                {champ('descConsultation', 'Description', 300, 3)}
                {champ('formConsultationTitre', 'Titre du formulaire', 50)}
                {champ('typeConsultation', 'Type de consultation', 60)}
                {champ('dureeConsultation', 'Durée (vide = masquée)', 20)}
                {photo('photoConsultation', 'Photo')}
              </>
            )}

            {onglet === 'contact' && (
              <>
                {champ('contactSurtitre', 'Petit titre', 40)}
                {champ('contactTitre', 'Titre', 50)}
                {champ('formContactTitre', 'Titre du formulaire', 50)}
                <Titre>Coordonnées (vide = masqué)</Titre>
                {champ('adresse', 'Adresse', 120)}
                {champ('ville', 'Ville et code postal', 80)}
                {champ('telephone', 'Téléphone', 30)}
                {champ('email', 'Courriel', 120)}
                <label style={{ display: 'flex', gap: 10, alignItems: 'center', fontSize: 14, margin: '4px 0 12px', cursor: 'pointer' }}>
                  <input type="checkbox" checked={config.carteActive} onChange={e => maj('carteActive', e.target.checked)} style={{ width: 18, height: 18 }} />
                  Afficher la carte Google (créée à partir de l’adresse)
                </label>
                <Titre>Horaires</Titre>
                <Liste<{ v: string }> elements={config.horaires.map(v => ({ v }))} onChange={l => maj('horaires', l.map(x => x.v))} max={8} ajouter="+ Ajouter une plage" vide={{ v: '' }}
                  rendu={(h, m) => <Champ label="Plage horaire" valeur={h.v} onChange={v => m({ v })} max={60} />} />
              </>
            )}
          </>
        );
      }}
    />
  );
}