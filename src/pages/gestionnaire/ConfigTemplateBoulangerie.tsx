// src/pages/gestionnaire/ConfigTemplateBoulangerie.tsx
// e-Vend Studio — Page config du template « Boulangerie & Pâtisserie » (vitrine-boulangerie)
// Le contenu est enregistré dans config.boulangerie du site (les anciens réglages « à plat » sont repris au chargement).

import { useEffect, useState } from 'react';
import TemplateBoulangerie, { CONFIG_BOULANGERIE_DEFAUT, completerBoulangerie, lireConfigBoulangerie } from '../../templates/TemplateBoulangerie';
import type { ConfigBoulangerie, SectionConfig, ProduitBoulangerie, AvisBoulangerie } from '../../templates/TemplateBoulangerie';
import CadreEditeurVitrine, { Champ, ChampPhoto, Liste, Titre, styleBouton, styleChamp } from './CadreEditeurVitrine';

const ONGLETS = [
  { id: 'identite', nom: '🥐 Identité' },
  { id: 'apparence', nom: '🎨 Couleurs' },
  { id: 'sections', nom: '📐 Sections' },
  { id: 'photos', nom: '📸 Photos' },
  { id: 'horaires', nom: '⏰ Horaires' },
  { id: 'stats', nom: '📊 Stats' },
  { id: 'produits', nom: '🍞 Produits' },
  { id: 'specialites', nom: '🔥 Spécialités' },
  { id: 'commande', nom: '🎂 Commande' },
  { id: 'evenements', nom: '📅 Ateliers' },
  { id: 'avis', nom: '💬 Avis' },
  { id: 'contact', nom: '📍 Contact' },
];

type Maj = <K extends keyof ConfigBoulangerie>(champ: K, valeur: ConfigBoulangerie[K]) => void;
type CleTexte = { [K in keyof ConfigBoulangerie]-?: ConfigBoulangerie[K] extends string ? K : never }[keyof ConfigBoulangerie];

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

export default function ConfigTemplateBoulangerie({ vendeurId, onSauvegarde }: Props) {
  return (
    <CadreEditeurVitrine<ConfigBoulangerie>
      vendeurId={vendeurId}
      cle="boulangerie"
      nom="votre site"
      defaut={CONFIG_BOULANGERIE_DEFAUT}
      completer={completerBoulangerie}
      lire={lireConfigBoulangerie}
      onSauvegarde={onSauvegarde}
      onglets={ONGLETS}
      apercu={config => <TemplateBoulangerie config={config} vendeurId={Number(vendeurId)} isPreview />}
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
                <Titre>Boulangerie</Titre>
                {champ('nomBoulangerie', 'Nom', 50)}
                {champ('etiquette', 'Petite ligne sous le nom', 40)}
                {champ('boutonNavTexte', 'Bouton de la barre du haut', 40)}
                {champ('fondee', 'Année de fondation', 10)}
                {champ('citation', 'Citation', 150)}
                <Titre>Accueil</Titre>
                {champ('tagline', 'Grand titre', 40)}
                {champ('sousTagline', 'Deuxième titre (italique doré)', 60)}
                {champ('description', 'Description', 350, 3)}
                {champ('badgeFourTexte', 'Badge du four (l’heure suit)', 60)}
                {champ('temperatureFour', 'Température affichée', 12)}
                {champ('boutonProduitsTexte', 'Bouton vers les produits', 40)}
                {champ('boutonCommanderTexte', 'Bouton « commander »', 40)}
                {champ('fraisTexte', 'Texte sous le croissant', 60)}
                <Titre>Notre histoire</Titre>
                {champ('histoireSurtitre', 'Petit titre', 40)}
                {titreAccent('histoireTitre', 'histoireAccent')}
                {champ('descriptionAPropos', 'Description', 500, 4)}
                {champ('histoire', 'Histoire complète', 600, 4)}
                {champ('fondeeTexte', 'Mot sous l’année (pastille)', 20)}
                {champ('boutonVisiterTexte', 'Bouton (mène à « Contact »)', 40)}
                <Titre>Bas de page</Titre>
                {champ('piedTexte', 'Texte (l’année suit)', 60)}
                <Reinitialiser onConfirmer={() => (Object.keys(CONFIG_BOULANGERIE_DEFAUT) as (keyof ConfigBoulangerie)[]).forEach(k => maj(k, CONFIG_BOULANGERIE_DEFAUT[k]))} />
              </>
            )}

            {onglet === 'apparence' && (
              <>
                <Titre>Couleurs</Titre>
                {([['couleurPrimaire', 'Brun principal'], ['couleurAccent', 'Or doré'], ['couleurFond', 'Fond crème'], ['couleurFondSombre', 'Fond sombre'], ['couleurTexte', 'Texte']] as const).map(([cle, libelle]) => (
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
                {photo('photoFour', 'Four / boulangerie')}
                {photo('photoEquipe', 'Équipe')}
                {photo('photoBanner', 'Fond des spécialités')}
                <Note>Les photos des produits et des avis se changent dans leurs onglets.</Note>
              </>
            )}

            {onglet === 'horaires' && (
              <>
                <Note>Le badge « sortie du four » s’affiche seul, selon l’heure du Québec.</Note>
                {config.horaires.map((h, i) => {
                  const changer = (m: Partial<ConfigBoulangerie['horaires'][number]>) => maj('horaires', config.horaires.map((x, n) => (n === i ? { ...x, ...m } : x)));
                  return (
                    <div key={h.jour} style={{ background: '#f7f7f5', borderRadius: 10, padding: 10, marginBottom: 10 }}>
                      <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, fontSize: 13, fontWeight: 700, marginBottom: h.ouvert ? 10 : 0, cursor: 'pointer' }}>
                        {h.jour}
                        <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 400 }}>
                          <input type="checkbox" checked={h.ouvert} onChange={e => changer({ ouvert: e.target.checked, heures: e.target.checked && h.heures === 'Fermé' ? '' : h.heures })} style={{ width: 18, height: 18 }} />
                          {h.ouvert ? 'Ouvert' : 'Fermé'}
                        </span>
                      </label>
                      {h.ouvert && (
                        <>
                          <Champ label="Heures" valeur={h.heures} onChange={v => changer({ heures: v })} placeholder="6h30 – 19h" max={40} />
                          <ChampVirgules label="Sorties du four (séparées par des virgules)" valeurs={h.sortiesFour || []} onChange={v => changer({ sortiesFour: v })} placeholder="7h00, 11h00, 15h00" />
                        </>
                      )}
                    </div>
                  );
                })}
              </>
            )}

            {onglet === 'stats' && (
              <>
                <Note>Les 3 premiers apparaissent aussi en haut de la page.</Note>
                <Liste<ConfigBoulangerie['stats'][number]> elements={config.stats} onChange={l => maj('stats', l)} max={4} ajouter="+ Ajouter un chiffre" vide={{ icone: '🥖', valeur: '', label: '' }}
                  rendu={(x, m) => (
                    <>
                      <Champ label="Icône (emoji)" valeur={x.icone} onChange={v => m({ icone: v })} max={8} />
                      <Champ label="Valeur" valeur={x.valeur} onChange={v => m({ valeur: v })} max={12} />
                      <Champ label="Libellé" valeur={x.label} onChange={v => m({ label: v })} max={40} />
                    </>
                  )} />
              </>
            )}

            {onglet === 'produits' && (
              <>
                <Titre>Textes</Titre>
                {champ('vitrineSurtitre', 'Petit titre', 40)}
                {titreAccent('creationsTitre', 'creationsAccent')}
                {champ('boutonSurMesureTexte', 'Bouton « sur mesure »', 50)}
                <Titre>Catégories (filtres)</Titre>
                <ChampVirgules label="Séparées par des virgules" valeurs={config.categoriesProduits} onChange={v => maj('categoriesProduits', v)} />
                <Titre>Produits</Titre>
                <Liste<ProduitBoulangerie> elements={config.produits} onChange={l => maj('produits', l)} max={40} ajouter="+ Ajouter un produit"
                  vide={{ nom: 'Nouveau produit', description: '', prix: '0$', photo: '', categorie: config.categoriesProduits[0] || '', badge: '', nouveaute: false, allergenes: [] }}
                  rendu={(x, m) => (
                    <>
                      <Champ label="Nom" valeur={x.nom} onChange={v => m({ nom: v })} max={60} />
                      <Champ label="Prix" valeur={x.prix} onChange={v => m({ prix: v })} max={30} />
                      <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#555', marginBottom: 12 }}>
                        Catégorie
                        <select value={x.categorie} onChange={e => m({ categorie: e.target.value })} style={{ ...styleChamp, marginTop: 4 }}>
                          {config.categoriesProduits.map((c, n) => <option key={n} value={c}>{c}</option>)}
                          {!config.categoriesProduits.includes(x.categorie) && <option value={x.categorie}>{x.categorie || '—'}</option>}
                        </select>
                      </label>
                      <Champ label="Badge (ex. SIGNATURE, NOUVEAU)" valeur={x.badge || ''} onChange={v => m({ badge: v })} max={20} />
                      <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, marginBottom: 12, cursor: 'pointer' }}>
                        <input type="checkbox" checked={!!x.nouveaute} onChange={e => m({ nouveaute: e.target.checked })} style={{ width: 18, height: 18 }} />
                        Mettre en évidence (nouveauté)
                      </label>
                      <Champ label="Description" valeur={x.description} onChange={v => m({ description: v })} max={250} lignes={3} />
                      <ChampVirgules label="Allergènes (séparés par des virgules)" valeurs={x.allergenes || []} onChange={v => m({ allergenes: v })} placeholder="Gluten, Lactose, Oeufs" />
                      <ChampPhoto label="Photo" valeur={x.photo} onChange={v => m({ photo: v })} outils={outils} />
                    </>
                  )} />
              </>
            )}

            {onglet === 'specialites' && (
              <>
                <Titre>Textes</Titre>
                {champ('specialitesSurtitre', 'Petit titre', 40)}
                {titreAccent('specialitesTitre', 'specialitesAccent')}
                {photo('photoBanner', 'Photo de fond')}
                <Titre>Spécialités</Titre>
                <Liste<ConfigBoulangerie['specialites'][number]> elements={config.specialites} onChange={l => maj('specialites', l)} max={8} ajouter="+ Ajouter une spécialité" vide={{ icone: '🌾', nom: 'Nouvelle spécialité', description: '' }}
                  rendu={(x, m) => (
                    <>
                      <Champ label="Icône (emoji)" valeur={x.icone} onChange={v => m({ icone: v })} max={8} />
                      <Champ label="Nom" valeur={x.nom} onChange={v => m({ nom: v })} max={60} />
                      <Champ label="Description" valeur={x.description} onChange={v => m({ description: v })} max={250} lignes={2} />
                    </>
                  )} />
              </>
            )}

            {onglet === 'commande' && (
              <>
                <Note>
                  Les demandes arrivent dans <strong>MESSAGERIE › Messages via formulaire contact</strong>.
                  Aucun courriel n’est envoyé.
                </Note>
                {champ('commandeSurtitre', 'Petit titre', 40)}
                {titreAccent('commandeTitre', 'commandeAccent')}
                {champ('commandeTexte', 'Texte', 250, 3)}
                {champ('commandeDelai', 'Délai (en gras)', 60)}
                {champ('occasionExemple', 'Exemple dans « Occasion »', 80)}
                {champ('souhaitsExemple', 'Exemple dans « Souhaits »', 150, 2)}
                {champ('commandeBouton', 'Texte du bouton', 40)}
                {champ('commandeNote', 'Note sous le formulaire', 80)}
                {champ('succesTitre', 'Titre après l’envoi', 60)}
                {champ('succesTexte', 'Message après l’envoi', 150)}
              </>
            )}

            {onglet === 'evenements' && (
              <>
                <Note>Les add-ons <strong>Vitrine Réservation</strong> et <strong>Vitrine Abonnement</strong>, s’ils sont actifs, s’affichent sous cette section.</Note>
                {champ('evenementsSurtitre', 'Petit titre', 40)}
                {titreAccent('evenementsTitre', 'evenementsAccent')}
                <Liste<ConfigBoulangerie['evenements'][number]> elements={config.evenements} onChange={l => maj('evenements', l)} max={20} ajouter="+ Ajouter un atelier" vide={{ titre: 'Nouvel atelier', date: '', description: '' }}
                  rendu={(x, m) => (
                    <>
                      <Champ label="Titre" valeur={x.titre} onChange={v => m({ titre: v })} max={80} />
                      <Champ label="Date et heure" valeur={x.date} onChange={v => m({ date: v })} placeholder="28 juin 2027 — 10h à 13h" max={60} />
                      <Champ label="Description" valeur={x.description} onChange={v => m({ description: v })} max={300} lignes={3} />
                    </>
                  )} />
              </>
            )}

            {onglet === 'avis' && (
              <>
                {champ('avisSurtitre', 'Petit titre', 40)}
                {titreAccent('avisTitre', 'avisAccent')}
                <Liste<AvisBoulangerie> elements={config.avis} onChange={l => maj('avis', l)} max={12} ajouter="+ Ajouter un avis" vide={{ texte: '', auteur: '', note: 5, photo: '', produitFavori: '' }}
                  rendu={(x, m) => (
                    <>
                      <Champ label="Texte" valeur={x.texte} onChange={v => m({ texte: v })} max={400} lignes={3} />
                      <Champ label="Auteur" valeur={x.auteur} onChange={v => m({ auteur: v })} max={60} />
                      <Champ label="Produit favori" valeur={x.produitFavori} onChange={v => m({ produitFavori: v })} max={60} />
                      <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#555', marginBottom: 12 }}>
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

            {onglet === 'contact' && (
              <>
                <Titre>Textes</Titre>
                {champ('contactSurtitre', 'Petit titre', 40)}
                {titreAccent('contactTitre', 'contactAccent')}
                {champ('horairesTitre', 'Titre des horaires', 40)}
                <Titre>Coordonnées</Titre>
                {champ('adresse', 'Adresse (sert à placer la carte)', 120)}
                {champ('ville', 'Ville et code postal', 80)}
                {champ('telephone', 'Téléphone', 30)}
                {champ('email', 'Courriel', 120)}
                <Titre>Réseaux sociaux (vide = masqué, # = icône sans lien)</Titre>
                {(['instagram', 'facebook'] as const).map(r => (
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