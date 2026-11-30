// src/pages/gestionnaire/ConfigTemplateBistro.tsx
// e-Vend Studio — Page config du template « Bistro & Café » (vitrine-bistro)
// Le contenu est enregistré dans config.bistro du site (les anciens réglages « à plat » sont repris au chargement).

import { useState } from 'react';
import TemplateBistro, { CONFIG_BISTRO_DEFAUT, CATEGORIES_BISTRO, completerBistro, lireConfigBistro } from '../../templates/TemplateBistro';
import type { ConfigBistro, SectionConfig, ItemMenuBistro, CaracteristiqueBistro } from '../../templates/TemplateBistro';
import CadreEditeurVitrine, { Champ, ChampPhoto, Liste, Titre, styleBouton, styleChamp } from './CadreEditeurVitrine';

const ONGLETS = [
  { id: 'identite', nom: '🏷️ Identité' },
  { id: 'apparence', nom: '🎨 Apparence' },
  { id: 'sections', nom: '📐 Sections' },
  { id: 'photos', nom: '📸 Photos' },
  { id: 'menu', nom: '☕ Menu' },
  { id: 'caracteristiques', nom: '💡 Points forts' },
  { id: 'reservation', nom: '📅 Réservation' },
  { id: 'contact', nom: '📍 Contact' },
];

const PALETTES = [
  { nom: 'Brun Café (défaut)', cf: '#0d0d0d', cn: '#1a1410', ca: '#8b6914' },
  { nom: 'Noir & Menthe', cf: '#0a0f0a', cn: '#0f180f', ca: '#2d9e5f' },
  { nom: 'Noir & Bordeaux', cf: '#0d0508', cn: '#180810', ca: '#9e2d3f' },
  { nom: 'Ardoise & Bleu', cf: '#08080f', cn: '#100f1a', ca: '#3d5fa0' },
  { nom: 'Charbon & Rose', cf: '#0f0a0a', cn: '#1a1010', ca: '#b06080' },
  { nom: 'Noir & Ambre', cf: '#0d0b08', cn: '#1a1610', ca: '#c4830a' },
];

type Maj = <K extends keyof ConfigBistro>(champ: K, valeur: ConfigBistro[K]) => void;
type CleTexte = { [K in keyof ConfigBistro]-?: ConfigBistro[K] extends string ? K : never }[keyof ConfigBistro];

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

export default function ConfigTemplateBistro({ vendeurId, onSauvegarde }: Props) {
  return (
    <CadreEditeurVitrine<ConfigBistro>
      vendeurId={vendeurId}
      cle="bistro"
      nom="votre site"
      defaut={CONFIG_BISTRO_DEFAUT}
      completer={completerBistro}
      lire={lireConfigBistro}
      onSauvegarde={onSauvegarde}
      onglets={ONGLETS}
      apercu={config => <TemplateBistro config={config} vendeurId={Number(vendeurId)} isPreview />}
      panneau={(onglet, config, maj: Maj, outils) => {
        const champ = (cle: CleTexte, label: string, max = 80, lignes?: number) => (
          <Champ key={cle} label={label} valeur={config[cle]} onChange={v => maj(cle, v)} max={max} lignes={lignes} />
        );
        const photo = (cle: CleTexte, label: string) => <ChampPhoto label={label} valeur={config[cle]} onChange={v => maj(cle, v)} outils={outils} />;

        return (
          <>
            {onglet === 'identite' && (
              <>
                <Titre>Nom et accueil</Titre>
                {champ('nomBistro', 'Nom du bistro', 50)}
                {champ('sloganHero', 'Slogan géant (un saut de ligne sépare)', 60, 2)}
                {champ('sloganSub', 'Sous-slogan', 120)}
                {champ('descriptionCourte', 'Description courte', 350, 3)}
                {champ('boutonMenuTexte', 'Bouton vers le menu', 40)}
                {champ('boutonTableTexte', 'Bouton vers la réservation', 40)}
                <Titre>À propos</Titre>
                {champ('galerieSurtitre', 'Petit titre sous la galerie (le nom suit)', 40)}
                {champ('histoireSurtitre', 'Petit titre « histoire »', 40)}
                {champ('titreAPropos', 'Titre', 80)}
                {champ('descAPropos', 'Description', 500, 4)}
                {champ('boutonAProposTexte', 'Bouton « à propos »', 40)}
                {champ('boutonSavoirTexte', 'Bouton « en savoir plus »', 40)}
                <Titre>Spécialité</Titre>
                {champ('specialSurtitre', 'Petit titre', 40)}
                {champ('titreSpecial', 'Titre', 80)}
                {champ('descSpecial', 'Description', 500, 4)}
                <Titre>Bas de page</Titre>
                {champ('descFooter', 'Description', 300, 3)}
                <Reinitialiser onConfirmer={() => (Object.keys(CONFIG_BISTRO_DEFAUT) as (keyof ConfigBistro)[]).forEach(k => maj(k, CONFIG_BISTRO_DEFAUT[k]))} />
              </>
            )}

            {onglet === 'apparence' && (
              <>
                <Titre>Palettes</Titre>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {PALETTES.map(p => (
                    <button key={p.nom} type="button" aria-pressed={config.couleurAccent === p.ca && config.couleurFond === p.cf}
                      onClick={() => { maj('couleurFond', p.cf); maj('couleurNav', p.cn); maj('couleurAccent', p.ca); }}
                      style={{ ...styleBouton, flex: '1 1 130px', display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ width: 20, height: 20, borderRadius: 5, background: p.cf, border: `4px solid ${p.ca}`, flexShrink: 0 }} />{p.nom}
                    </button>
                  ))}
                </div>
                <Titre>Couleurs</Titre>
                {([['couleurFond', 'Fond principal'], ['couleurNav', 'Barre du haut'], ['couleurAccent', 'Accent']] as const).map(([cle, libelle]) => (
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
                {photo('photoAPropos1', 'À propos (grande)')}
                {photo('photoAPropos2', 'À propos (petite superposée)')}
                {photo('photoSpecial1', 'Spécialité (gauche)')}
                {photo('photoSpecial2', 'Spécialité (droite, aussi « Points forts »)')}
                {photo('photoReservation', 'Réservation')}
                <Titre>Galerie (3 en haut, la 4e en grand)</Titre>
                <Liste<{ url: string }> elements={config.photosGalerie.map(url => ({ url }))} onChange={l => maj('photosGalerie', l.map(x => x.url))} max={4} ajouter="+ Ajouter une photo" vide={{ url: '' }}
                  rendu={(p, m) => <ChampPhoto label="Photo" valeur={p.url} onChange={v => m({ url: v })} outils={outils} />} />
              </>
            )}

            {onglet === 'menu' && (
              <>
                {champ('menuSurtitre', 'Petit titre', 40)}
                {champ('menuTitre', 'Titre géant (un saut de ligne sépare)', 60, 2)}
                <Liste<ItemMenuBistro> elements={config.items} onChange={l => maj('items', l)} max={40} ajouter="+ Ajouter un article" vide={{ nom: 'Nouvel article', description: '', prix: '5.00$', photo: '', categorie: 'cafes' }}
                  rendu={(x, m) => (
                    <>
                      <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#555', marginBottom: 12 }}>
                        Catégorie
                        <select value={x.categorie} onChange={e => m({ categorie: e.target.value })} style={{ ...styleChamp, marginTop: 4 }}>
                          {Object.entries(CATEGORIES_BISTRO).map(([id, nom]) => <option key={id} value={id}>{nom}</option>)}
                          {x.categorie && !CATEGORIES_BISTRO[x.categorie] && <option value={x.categorie}>{x.categorie}</option>}
                        </select>
                      </label>
                      <Champ label="Nom" valeur={x.nom} onChange={v => m({ nom: v })} max={60} />
                      <Champ label="Description" valeur={x.description} onChange={v => m({ description: v })} max={200} lignes={2} />
                      <Champ label="Prix" valeur={x.prix} onChange={v => m({ prix: v })} max={30} />
                      <ChampPhoto label="Photo" valeur={x.photo} onChange={v => m({ photo: v })} outils={outils} />
                    </>
                  )} />
              </>
            )}

            {onglet === 'caracteristiques' && (
              <>
                {champ('pourquoiTitre', 'Titre de la section', 80)}
                <Liste<CaracteristiqueBistro> elements={config.caracteristiques} onChange={l => maj('caracteristiques', l)} max={8} ajouter="+ Ajouter un point fort" vide={{ icone: '☕', texte: '' }}
                  rendu={(x, m) => (
                    <>
                      <Champ label="Icône (emoji)" valeur={x.icone} onChange={v => m({ icone: v })} max={8} />
                      <Champ label="Texte" valeur={x.texte} onChange={v => m({ texte: v })} max={250} lignes={2} />
                    </>
                  )} />
              </>
            )}

            {onglet === 'reservation' && (
              <>
                <Note>
                  La réservation en ligne demande l’add-on <strong>Vitrine Réservation</strong> : vos plages se créent dans <strong>VITRINE › Vitrine Réservation</strong>.
                  Sans l’add-on, le visiteur envoie une demande de table dans <strong>MESSAGERIE › Messages via formulaire contact</strong>.
                  Aucun courriel n’est envoyé tant que votre serveur SMTP n’est pas configuré.
                </Note>
                {champ('reservationSurtitre', 'Petit titre', 40)}
                {champ('reservationTitre', 'Titre', 60)}
                {champ('reservationTexte', 'Texte', 200, 3)}
                {champ('reservationBouton', 'Texte du bouton', 40)}
                {photo('photoReservation', 'Photo')}
              </>
            )}

            {onglet === 'contact' && (
              <>
                <Titre>Textes</Titre>
                {champ('contactSurtitre', 'Petit titre', 40)}
                {champ('contactTitre', 'Titre géant (un saut de ligne sépare)', 60, 2)}
                {champ('formulaireTitre', 'Titre du formulaire', 60)}
                {champ('formulaireBouton', 'Bouton du formulaire', 40)}
                {champ('reponseTexte', 'Message après l’envoi', 150)}
                <Titre>Coordonnées</Titre>
                {champ('adresse', 'Adresse (sert à placer la carte)', 120)}
                {champ('ville', 'Ville et code postal', 80)}
                {champ('telephone', 'Téléphone', 30)}
                {champ('email', 'Courriel', 120)}
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, marginBottom: 12, cursor: 'pointer' }}>
                  <input type="checkbox" checked={config.carteActive} onChange={e => maj('carteActive', e.target.checked)} style={{ width: 18, height: 18 }} />
                  Afficher la carte Google
                </label>
                <Titre>Horaires</Titre>
                <Liste<{ v: string }> elements={config.horaires.map(v => ({ v }))} onChange={l => maj('horaires', l.map(x => x.v))} max={10} ajouter="+ Ajouter un horaire" vide={{ v: '' }}
                  rendu={(x, m) => <Champ label="Horaire" valeur={x.v} onChange={v => m({ v })} placeholder="Lun – Ven : 10h – 21h" max={60} />} />
                <Titre>Réseaux sociaux (vide = masqué, # = icône sans lien)</Titre>
                {(['facebook', 'twitter', 'youtube', 'instagram'] as const).map(r => (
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