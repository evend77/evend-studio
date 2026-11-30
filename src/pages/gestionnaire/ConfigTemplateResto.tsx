// src/pages/gestionnaire/ConfigTemplateResto.tsx
// e-Vend Studio — Page config du template « Restaurant & Fast Food » (vitrine-resto)
// Le contenu est enregistré dans config.resto du site (les anciens réglages « à plat » sont repris au chargement).

import { useState } from 'react';
import TemplateResto, { CONFIG_RESTO_DEFAUT, completerResto, lireConfigResto } from '../../templates/TemplateResto';
import type { ConfigResto, SectionConfig, PlatMenu, AvisResto } from '../../templates/TemplateResto';
import CadreEditeurVitrine, { Champ, ChampPhoto, Liste, Titre, styleBouton, styleChamp } from './CadreEditeurVitrine';

const ONGLETS = [
  { id: 'identite', nom: '🏷️ Accueil' },
  { id: 'apparence', nom: '🎨 Apparence' },
  { id: 'sections', nom: '📐 Sections' },
  { id: 'photos', nom: '📸 Photos' },
  { id: 'menu', nom: '🍔 Plats' },
  { id: 'accompagnements', nom: '🍟 Accomp.' },
  { id: 'apropos', nom: '📖 À propos' },
  { id: 'avis', nom: '⭐ Avis' },
  { id: 'reservation', nom: '📅 Réservation' },
  { id: 'contact', nom: '📍 Contact' },
];

const PALETTES = [
  { nom: 'Noir & orange', cf: '#0a0a0a', cfc: '#141414', ca: '#e8820a' },
  { nom: 'Noir & rouge piment', cf: '#0a0505', cfc: '#140808', ca: '#dc2626' },
  { nom: 'Sombre & vert lime', cf: '#050a05', cfc: '#0a140a', ca: '#65a30d' },
  { nom: 'Marine & moutarde', cf: '#0a0d14', cfc: '#141820', ca: '#ca8a04' },
  { nom: 'Nuit & rose néon', cf: '#0a0510', cfc: '#14081a', ca: '#db2777' },
  { nom: 'Charbon & turquoise', cf: '#050f0f', cfc: '#0a1a1a', ca: '#0d9488' },
];

const COULEURS = [
  { champ: 'couleurFond', libelle: 'Fond principal' },
  { champ: 'couleurFondCarte', libelle: 'Fond des cartes' },
  { champ: 'couleurAccent', libelle: 'Accent (boutons, titres)' },
] as const;

type Maj = <K extends keyof ConfigResto>(champ: K, valeur: ConfigResto[K]) => void;
type CleTexte = { [K in keyof ConfigResto]: ConfigResto[K] extends string ? K : never }[keyof ConfigResto];

function Note({ children }: { children: React.ReactNode }) {
  return <p style={{ fontSize: 13, color: '#555', background: '#f7f7f5', borderRadius: 8, padding: 12, marginTop: 0 }}>{children}</p>;
}

function ListeTextes({ valeurs, onChange, ajouter, max, nom }: { valeurs: string[]; onChange: (v: string[]) => void; ajouter: string; max: number; nom: string }) {
  return (
    <Liste<{ v: string }> elements={valeurs.map(v => ({ v }))} onChange={l => onChange(l.map(x => x.v))} max={max} ajouter={ajouter} vide={{ v: '' }}
      rendu={(x, m) => <Champ label={nom} valeur={x.v} onChange={v => m({ v })} max={60} />} />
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

export default function ConfigTemplateResto({ vendeurId, onSauvegarde }: Props) {
  return (
    <CadreEditeurVitrine<ConfigResto>
      vendeurId={vendeurId}
      cle="resto"
      nom="votre site"
      defaut={CONFIG_RESTO_DEFAUT}
      completer={completerResto}
      lire={lireConfigResto}
      onSauvegarde={onSauvegarde}
      onglets={ONGLETS}
      apercu={config => <TemplateResto config={config} vendeurId={Number(vendeurId)} isPreview />}
      panneau={(onglet, config, maj: Maj, outils) => {
        const champ = (cle: CleTexte, label: string, max = 80, lignes?: number, aide?: string) => (
          <Champ key={cle} label={label} valeur={config[cle]} onChange={v => maj(cle, v)} max={max} lignes={lignes} aide={aide} />
        );
        const photo = (cle: CleTexte, label: string) => <ChampPhoto label={label} valeur={config[cle]} onChange={v => maj(cle, v)} outils={outils} />;
        const titres = (s: CleTexte, t: CleTexte, a: CleTexte) => <>{champ(s, 'Petit titre', 40)}{champ(t, 'Titre (1re partie)', 40)}{champ(a, 'Titre (2e partie, en couleur)', 40)}</>;

        // Liste des plats d'une catégorie ; les autres plats sont conservés
        const plats = (categorie: 'burgers' | 'accompagnements', ajouter: string) => {
          const ceux = config.plats.filter(p => p.categorie === categorie);
          const autres = config.plats.filter(p => p.categorie !== categorie);
          return (
            <Liste<PlatMenu> elements={ceux} onChange={l => maj('plats', categorie === 'burgers' ? [...l, ...autres] : [...autres, ...l])} max={30} ajouter={ajouter}
              vide={{ nom: '', description: '', ingredients: '', prix: '', photo: '', categorie, vedette: false }}
              rendu={(p, m) => (
                <>
                  <Champ label="Nom" valeur={p.nom} onChange={v => m({ nom: v })} max={60} />
                  <Champ label="Description courte" valeur={p.description} onChange={v => m({ description: v })} max={100} />
                  <Champ label="Ingrédients" valeur={p.ingredients} onChange={v => m({ ingredients: v })} max={250} lignes={2} />
                  <Champ label="Prix" valeur={p.prix} onChange={v => m({ prix: v })} placeholder="16,99 $" max={20} />
                  <ChampPhoto label="Photo" valeur={p.photo} onChange={v => m({ photo: v })} outils={outils} />
                  <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 13, marginBottom: 10, cursor: 'pointer' }}>
                    <input type="checkbox" checked={!!p.vedette} onChange={e => m({ vedette: e.target.checked })} style={{ width: 18, height: 18 }} />
                    Vedette (section « Offre spéciale »)
                  </label>
                </>
              )} />
          );
        };

        return (
          <>
            {onglet === 'identite' && (
              <>
                <Titre>Votre restaurant</Titre>
                {champ('nomResto', 'Nom du restaurant', 50)}
                {champ('logoEmoji', 'Emoji du logo', 8)}
                {photo('logoUrl', 'Logo en image (facultatif)')}
                <Titre>Accueil</Titre>
                {champ('heroSurtitre', 'Ligne au-dessus du titre', 50)}
                {champ('slogan', 'Slogan (1re partie)', 50)}
                {champ('sloganAccent', 'Slogan (2e partie, en couleur)', 40)}
                {champ('description', 'Description', 300, 3)}
                {champ('bandeau', 'Bandeau défilant (séparer par des virgules)', 250, 2, 'Vide = pas de bandeau.')}
                <Titre>Commander</Titre>
                {champ('lienCommande', 'Lien de commande (Uber Eats, DoorDash, autre)', 300, undefined, 'Vide = les boutons « Commander » deviennent « Réserver une table ».')}
                {champ('boutonsCommande', 'Texte du bouton commander', 40)}
                {champ('boutonsMenu', 'Texte du bouton menu', 40)}
                <Reinitialiser onConfirmer={() => (Object.keys(CONFIG_RESTO_DEFAUT) as (keyof ConfigResto)[]).forEach(k => maj(k, CONFIG_RESTO_DEFAUT[k]))} />
              </>
            )}

            {onglet === 'apparence' && (
              <>
                <Titre>Palettes</Titre>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {PALETTES.map(p => (
                    <button key={p.nom} type="button" aria-pressed={config.couleurFond === p.cf && config.couleurAccent === p.ca}
                      onClick={() => { maj('couleurFond', p.cf); maj('couleurFondCarte', p.cfc); maj('couleurAccent', p.ca); }}
                      style={{ ...styleBouton, flex: '1 1 130px', display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ width: 20, height: 20, borderRadius: 5, background: p.cf, border: `4px solid ${p.ca}`, flexShrink: 0 }} />{p.nom}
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
              </>
            )}

            {onglet === 'sections' && <Sections sections={config.sections} onChange={s => maj('sections', s)} />}

            {onglet === 'photos' && (
              <>
                <Titre>Photos qui défilent en haut</Titre>
                <Liste<{ url: string }> elements={config.photosHero.map(url => ({ url }))} onChange={l => maj('photosHero', l.map(x => x.url))} max={8} ajouter="+ Ajouter une photo" vide={{ url: '' }}
                  rendu={(p, m) => <ChampPhoto label="Photo" valeur={p.url} onChange={v => m({ url: v })} outils={outils} />} />
                <Titre>Autres photos</Titre>
                {photo('photoHero', 'Grande photo du haut (si aucune photo ci-dessus)')}
                {photo('photoQualite', 'Fond de la bannière « Qualité »')}
                {photo('photoAPropos1', 'À propos : gauche')}
                {photo('photoAPropos2', 'À propos : droite')}
                {photo('photoReservation', 'Fond de la réservation')}
                <Note>Les photos des plats et des avis se changent dans leurs onglets.</Note>
              </>
            )}

            {onglet === 'menu' && (
              <>
                <Titre>Offre spéciale</Titre>
                {titres('specialSurtitre', 'specialTitre', 'specialTitreAccent')}
                <Titre>Menu</Titre>
                {titres('menuSurtitre', 'menuTitre', 'menuTitreAccent')}
                <Titre>Plats principaux</Titre>
                {plats('burgers', '+ Ajouter un plat')}
                <Titre>Bannière « Qualité »</Titre>
                {champ('qualiteTitre', 'Titre (1re partie)', 40)}
                {champ('qualiteTitreAccent', 'Titre (2e partie, en couleur)', 40)}
              </>
            )}

            {onglet === 'accompagnements' && (
              <>
                {titres('accSurtitre', 'accTitre', 'accTitreAccent')}
                <Titre>Accompagnements</Titre>
                {plats('accompagnements', '+ Ajouter un accompagnement')}
              </>
            )}

            {onglet === 'apropos' && (
              <>
                {champ('aproposSurtitre', 'Petit titre', 40)}
                {champ('aPropsTitre', 'Titre', 60)}
                {champ('aPropsTexte1', 'Paragraphe 1', 600, 4)}
                {champ('aPropsTexte2', 'Paragraphe 2', 600, 4)}
              </>
            )}

            {onglet === 'avis' && (
              <>
                <p role="note" style={{ fontSize: 13, background: '#fef3c7', border: '1px solid #f59e0b', color: '#78350f', borderRadius: 8, padding: 12, marginTop: 0 }}>
                  Les avis fournis portent l’étiquette « Exemple » tant que leur texte n’est pas changé. Publiez seulement de vrais avis, avec l’accord de la personne. Sans avis, la section est masquée.
                </p>
                {titres('avisSurtitre', 'avisTitre', 'avisTitreAccent')}
                <Liste<AvisResto> elements={config.avis} onChange={l => maj('avis', l)} max={12} ajouter="+ Ajouter un avis" vide={{ texte: '', auteur: '', role: '', photo: '', note: 5 }}
                  rendu={(a, m) => (
                    <>
                      <Champ label="Texte de l’avis" valeur={a.texte} onChange={v => m({ texte: v })} max={400} lignes={3} />
                      <Champ label="Auteur" valeur={a.auteur} onChange={v => m({ auteur: v })} max={50} />
                      <Champ label="Rôle (facultatif)" valeur={a.role} onChange={v => m({ role: v })} max={50} />
                      <ChampPhoto label="Photo (facultative)" valeur={a.photo} onChange={v => m({ photo: v })} outils={outils} />
                      <label style={{ display: 'block', marginBottom: 12, fontSize: 12, fontWeight: 700 }}>Note
                        <select value={a.note} onChange={e => m({ note: Number(e.target.value) })} style={styleChamp}>
                          {[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n} étoile{n > 1 ? 's' : ''}</option>)}
                        </select>
                      </label>
                    </>
                  )} />
              </>
            )}

            {onglet === 'reservation' && (
              <>
                <Note>Les demandes arrivent dans <strong>MESSAGERIE › Messages via formulaire contact</strong>. Aucun courriel n’est envoyé : c’est à vous de confirmer la table au client.</Note>
                {champ('resaTitre', 'Titre du formulaire (1re partie)', 30)}
                {champ('resaTitreAccent', 'Titre du formulaire (2e partie)', 30)}
                {champ('resaSurtitre', 'Titre à côté du formulaire', 50)}
                {champ('descReservation', 'Texte à côté du formulaire', 400, 4)}
                {photo('photoReservation', 'Photo de fond')}
                <Titre>Chiffres (vide = masqué)</Titre>
                {champ('statsClients', 'Chiffre 1', 12, undefined, 'L’étiquette « Exemple » reste tant que le chiffre d’origine n’est pas changé.')}
                {champ('statsClientsLabel', 'Libellé 1', 40)}
                {champ('statsMoments', 'Chiffre 2', 12)}
                {champ('statsMomentsLabel', 'Libellé 2', 40)}
              </>
            )}

            {onglet === 'contact' && (
              <>
                {titres('contactSurtitre', 'contactTitre', 'contactTitreAccent')}
                {champ('contactTexte', 'Texte', 300, 3)}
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
                <ListeTextes valeurs={config.horaires} onChange={v => maj('horaires', v)} ajouter="+ Ajouter une plage" max={8} nom="Plage horaire" />
                <Titre>Réseaux sociaux (vide = masqué)</Titre>
                <Note>« # » affiche l’icône d’exemple sans lien. Remplacez-le par l’adresse de votre page.</Note>
                {(['facebook', 'instagram', 'twitter'] as const).map(r => (
                  <Champ key={r} label={r === 'twitter' ? 'X / Twitter' : r === 'facebook' ? 'Facebook' : 'Instagram'} valeur={config.reseaux[r] || ''} onChange={v => maj('reseaux', { ...config.reseaux, [r]: v })} placeholder="https://" max={300} />
                ))}
              </>
            )}
          </>
        );
      }}
    />
  );
}