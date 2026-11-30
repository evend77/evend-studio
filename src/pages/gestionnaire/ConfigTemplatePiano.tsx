// src/pages/gestionnaire/ConfigTemplatePiano.tsx
// e-Vend Studio — Page config du template « Cours de Piano » (cours-piano)
// Le contenu est enregistré dans config.piano du site (les anciens réglages « à plat » sont repris au chargement).

import { useEffect, useState } from 'react';
import TemplatePiano, { CONFIG_PIANO_DEFAUT, completerPiano, lireConfigPiano } from '../../templates/TemplatePiano';
import type { ConfigPiano, SectionConfig, Recompense, PrixCours, PrixPrestations } from '../../templates/TemplatePiano';
import CadreEditeurVitrine, { Champ, ChampPhoto, Liste, Titre, styleBouton, styleChamp } from './CadreEditeurVitrine';
import type { OutilsPhoto } from './CadreEditeurVitrine';

const ONGLETS = [
  { id: 'identite', nom: '🎹 Identité' },
  { id: 'apparence', nom: '🎨 Couleurs' },
  { id: 'sections', nom: '📐 Sections' },
  { id: 'photos', nom: '📸 Photos' },
  { id: 'bio', nom: '📖 Biographie' },
  { id: 'recompenses', nom: '🏆 Récompenses' },
  { id: 'lecons', nom: '🎵 Cours' },
  { id: 'tarifs', nom: '💰 Tarifs' },
  { id: 'contact', nom: '✉️ Contact' },
  { id: 'menus', nom: '🔤 Menus' },
];

const PALETTES = [
  { nom: 'Pêche & Noir (défaut)', ca: '#e8a87c', cf: '#000000' },
  { nom: 'Bleu & Noir', ca: '#6ea8fe', cf: '#000000' },
  { nom: 'Vert Sauge & Noir', ca: '#7eb87e', cf: '#000000' },
  { nom: 'Mauve & Noir', ca: '#b87eb8', cf: '#000000' },
  { nom: 'Or & Noir', ca: '#c9a84c', cf: '#000000' },
  { nom: 'Rouge Rosé & Noir', ca: '#e87c8a', cf: '#000000' },
];

type Maj = <K extends keyof ConfigPiano>(champ: K, valeur: ConfigPiano[K]) => void;
type CleTexte = { [K in keyof ConfigPiano]-?: ConfigPiano[K] extends string ? K : never }[keyof ConfigPiano];

function ListePhotos({ photos, onChange, max, nom, outils }: { photos: string[]; onChange: (p: string[]) => void; max: number; nom: string; outils: OutilsPhoto }) {
  return (
    <>
      {photos.map((url, i) => (
        <div key={i} style={{ borderBottom: '1px solid #eee', marginBottom: 12, paddingBottom: 8 }}>
          <ChampPhoto label={`${nom} ${i + 1}`} valeur={url} onChange={v => onChange(photos.map((x, j) => (j === i ? v : x)))} outils={outils} />
          <button type="button" aria-label={`Retirer ${nom} ${i + 1}`} style={{ ...styleBouton, color: '#dc2626' }} onClick={() => onChange(photos.filter((_, j) => j !== i))}>Retirer</button>
        </div>
      ))}
      {photos.length < max && <button type="button" style={{ ...styleBouton, width: '100%' }} onClick={() => onChange([...photos, ''])}>+ Ajouter une photo</button>}
    </>
  );
}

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
      <input type="color" aria-label={label} value={valeur || '#e8a87c'} onChange={e => onChange(e.target.value)} style={{ width: 46, height: 36, border: '1.5px solid #e5e7eb', borderRadius: 8, padding: 2, cursor: 'pointer' }} />
      <span style={{ fontSize: 14 }}>{label}</span>
    </div>
  );
}

export default function ConfigTemplatePiano({ vendeurId, onSauvegarde }: Props) {
  return (
    <CadreEditeurVitrine<ConfigPiano>
      vendeurId={vendeurId}
      cle="piano"
      nom="votre site"
      defaut={CONFIG_PIANO_DEFAUT}
      completer={completerPiano}
      lire={lireConfigPiano}
      onSauvegarde={onSauvegarde}
      onglets={ONGLETS}
      apercu={config => <TemplatePiano config={config} vendeurId={Number(vendeurId)} isPreview />}
      panneau={(onglet, config, maj: Maj, outils) => {
        const champ = (cle: CleTexte, label: string, max = 80, lignes?: number) => (
          <Champ key={cle} label={label} valeur={config[cle] as string} onChange={v => maj(cle, v)} max={max} lignes={lignes} />
        );
        const photo = (cle: CleTexte, label: string) => <ChampPhoto label={label} valeur={config[cle] as string} onChange={v => maj(cle, v)} outils={outils} />;

        return (
          <>
            {onglet === 'identite' && (
              <>
                <Titre>Identité artistique</Titre>
                {champ('nomArtiste', 'Nom de l’artiste', 50)}
                {champ('initiales', 'Initiales (logo en haut à gauche)', 4)}
                {champ('titre', 'Titre sous le nom (ex : PIANISTE)', 40)}
                {champ('slogan', 'Slogan', 200, 2)}
                {champ('piedDroits', 'Mention au bas de page', 60)}
                <Reinitialiser onConfirmer={() => (Object.keys(CONFIG_PIANO_DEFAUT) as (keyof ConfigPiano)[]).forEach(k => maj(k, CONFIG_PIANO_DEFAUT[k]))} />
              </>
            )}

            {onglet === 'apparence' && (
              <>
                <Titre>Palettes</Titre>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {PALETTES.map(p => (
                    <button key={p.nom} type="button" aria-pressed={config.couleurAccent === p.ca && config.couleurFond === p.cf}
                      onClick={() => { maj('couleurAccent', p.ca); maj('couleurFond', p.cf); maj('couleurTexte', '#ffffff'); }}
                      style={{ ...styleBouton, flex: '1 1 130px', display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ width: 20, height: 20, borderRadius: 5, background: p.cf, border: `4px solid ${p.ca}`, flexShrink: 0 }} />{p.nom}
                    </button>
                  ))}
                </div>
                <Titre>Couleurs</Titre>
                {([['couleurAccent', 'Accent'], ['couleurFond', 'Fond'], ['couleurTexte', 'Texte'], ['couleurNav', 'Barre du haut'], ['couleurTexteNav', 'Texte de la barre du haut'], ['couleurTexteHero', 'Texte sur la grande photo'], ['couleurDessin', 'Dessin des récompenses']] as const).map(([cle, label]) => (
                  <Couleur key={cle} label={label} valeur={config[cle]} onChange={v => maj(cle, v)} />
                ))}
                <Note>Avec un fond pâle, choisissez un texte foncé.</Note>
              </>
            )}

            {onglet === 'sections' && <Sections sections={config.sections} onChange={(l: SectionConfig[]) => maj('sections', l)} />}

            {onglet === 'photos' && (
              <>
                <Titre>Photos principales</Titre>
                {photo('photoHero', 'Grande photo du haut')}
                {photo('photoBio', 'Biographie (grande)')}
                {photo('photoBio2', 'Biographie (petite, par-dessus)')}
                {photo('photoLecons', 'Cours 1')}
                {photo('photoLecons2', 'Cours 2')}
                <Titre>Grille de la page d’accueil (9 max)</Titre>
                <ListePhotos photos={config.photosGalerieHero} onChange={l => maj('photosGalerieHero', l)} max={9} nom="Photo grille" outils={outils} />
                <Titre>Galerie</Titre>
                <Note>Les 5 premières forment la mosaïque, les autres se placent en rangées de 3.</Note>
                <ListePhotos photos={config.photosGalerie} onChange={l => maj('photosGalerie', l)} max={23} nom="Photo galerie" outils={outils} />
              </>
            )}

            {onglet === 'bio' && (
              <>
                {champ('bioSurtitre', 'Petit titre', 40)}
                {champ('descriptionBio', 'Biographie', 1500, 8)}
                {champ('boutonCoursTexte', 'Bouton', 40)}
              </>
            )}

            {onglet === 'recompenses' && (
              <>
                {champ('recSurtitre', 'Petit titre', 40)}
                {champ('recTexte', 'Texte d’introduction ({nom} = nom de l’artiste)', 400, 4)}
                <Titre>Récompenses</Titre>
                <Liste<Recompense> elements={config.recompenses} onChange={l => maj('recompenses', l)} max={12} ajouter="+ Ajouter une récompense" vide={{ icone: '🏆', titre: 'Nouveau prix', description: '', affichage: 'dessin' }}
                  rendu={(x, m) => (
                    <>
                      <label style={styleLibelle}>
                        Image
                        <select value={x.affichage || 'dessin'} onChange={e => m({ affichage: e.target.value as Recompense['affichage'] })} style={{ ...styleChamp, marginTop: 4 }}>
                          <option value="dessin">Dessin</option>
                          <option value="emoji">Emoji</option>
                        </select>
                      </label>
                      {x.affichage === 'emoji' && <Champ label="Emoji" valeur={x.icone} onChange={v => m({ icone: v })} max={8} />}
                      <Champ label="Titre" valeur={x.titre} onChange={v => m({ titre: v })} max={80} />
                      <Champ label="Description" valeur={x.description} onChange={v => m({ description: v })} max={300} lignes={3} />
                    </>
                  )} />
              </>
            )}

            {onglet === 'lecons' && (
              <>
                {champ('leconsSurtitre', 'Petit titre', 40)}
                {champ('leconsTitre', 'Titre', 60)}
                {champ('leconsTexte', 'Premier texte', 500, 5)}
                {champ('boutonSavoirTexte', 'Bouton (mène aux tarifs)', 40)}
                {champ('leconsTexte2', 'Deuxième texte', 500, 4)}
              </>
            )}

            {onglet === 'tarifs' && (
              <>
                {champ('tarifsSurtitre', 'Petit titre', 40)}
                {champ('coursTitre', 'Titre des formules', 60)}
                {champ('reserverTexte', 'Bouton de chaque formule', 40)}
                <Note>Add-on <strong>Vitrine Réservation</strong> actif : le bouton mène à vos disponibilités. Sinon : au formulaire.</Note>
                <Titre>Formules</Titre>
                <Liste<PrixCours> elements={config.prix.cours} onChange={l => maj('prix', { ...config.prix, cours: l })} max={12} ajouter="+ Ajouter une formule" vide={{ formule: 'Nouveau cours', prix: '', duree: '60 min', description: '', inclus: [] }}
                  rendu={(x, m) => (
                    <>
                      <Champ label="Nom de la formule" valeur={x.formule} onChange={v => m({ formule: v })} max={50} />
                      <Champ label="Prix" valeur={x.prix} onChange={v => m({ prix: v })} max={30} />
                      <Champ label="Durée" valeur={x.duree} onChange={v => m({ duree: v })} max={30} />
                      <Champ label="Description" valeur={x.description} onChange={v => m({ description: v })} max={250} lignes={3} />
                      <ChampVirgules label="Inclus (séparés par des virgules)" valeurs={x.inclus} onChange={v => m({ inclus: v })} />
                    </>
                  )} />
                <Titre>Prestations</Titre>
                {champ('prestationsTitre', 'Titre des prestations', 60)}
                <Liste<PrixPrestations> elements={config.prix.prestations} onChange={l => maj('prix', { ...config.prix, prestations: l })} max={20} ajouter="+ Ajouter une prestation" vide={{ type: 'Nouvelle prestation', prix: '', description: '' }}
                  rendu={(x, m) => (
                    <>
                      <Champ label="Type" valeur={x.type} onChange={v => m({ type: v })} max={60} />
                      <Champ label="Prix" valeur={x.prix} onChange={v => m({ prix: v })} max={40} />
                      <Champ label="Description" valeur={x.description} onChange={v => m({ description: v })} max={200} lignes={2} />
                    </>
                  )} />
                <Titre>Galerie</Titre>
                {champ('galerieSurtitre', 'Petit titre de la galerie', 40)}
              </>
            )}

            {onglet === 'contact' && (
              <>
                <Note>
                  Les demandes arrivent dans <strong>MESSAGERIE › Messages via formulaire contact</strong>.
                  Aucun courriel n’est envoyé.
                </Note>
                <Titre>Coordonnées</Titre>
                {champ('telephone', 'Téléphone', 30)}
                {champ('email', 'Courriel', 120)}
                <Titre>Textes</Titre>
                {champ('contactSurtitre', 'Petit titre', 40)}
                {champ('descriptionCTA', 'Grand texte', 300, 4)}
                {champ('boutonContactTexte', 'Bouton sous le grand texte', 40)}
                {champ('telTitre', 'Libellé du téléphone', 30)}
                {champ('courrielTitre', 'Libellé du courriel', 30)}
                {champ('champNom', 'Champ « nom »', 40)}
                {champ('champTelephone', 'Champ « téléphone »', 40)}
                {champ('champEmail', 'Champ « courriel »', 40)}
                {champ('champMessage', 'Champ « message »', 60)}
                {champ('choixLabel', 'Libellé du choix « intérêt »', 50)}
                {champ('formulaireBouton', 'Texte du bouton d’envoi', 40)}
                {champ('succesTitre', 'Titre après l’envoi', 60)}
                {champ('succesTexte', 'Message après l’envoi', 150, 2)}
                <Titre>Réseaux sociaux (vide = masqué, # = icône sans lien)</Titre>
                {(['facebook', 'instagram'] as const).map(r => (
                  <Champ key={r} label={r.charAt(0).toUpperCase() + r.slice(1)} valeur={config.reseaux?.[r] || ''} onChange={v => maj('reseaux', { ...config.reseaux, [r]: v })} placeholder="https://…" max={200} />
                ))}
              </>
            )}

            {onglet === 'menus' && (
              <>
                {champ('navAccueil', 'Accueil', 30)}
                {champ('navLecons', 'Cours', 30)}
                {champ('navGalerie', 'Galerie', 30)}
                {champ('navContact', 'Contact', 30)}
                {champ('navReserver', 'Réserver (add-on Réservation)', 30)}
                {champ('navAbonnements', 'Abonnements (add-on Abonnement)', 30)}
              </>
            )}
          </>
        );
      }}
    />
  );
}