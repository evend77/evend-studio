// CHEMIN : src/pages/gestionnaire/ConfigTemplatePagePerso.tsx
// e-Vend Studio — La page de construction de la « Page personnalisée » (vitrine-perso), avec Puck.
// Chargée seulement quand on l'ouvre : les visiteurs des sites ne téléchargent pas Puck.
// Enregistre sites.config.pagePerso ; le serveur nettoie tout (services/nettoyage_page_perso.js).

import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Puck, createUsePuck } from '@puckeditor/core';
import type { Config, Data } from '@puckeditor/core';
import '@puckeditor/core/no-external.css';
import { Champ, ChampPhoto, Liste, ModalePhotos, styleBouton, styleChamp, televerser } from './CadreEditeurVitrine';
import type { OutilsPhoto } from './CadreEditeurVitrine';
import OngletFormulaireContact from './OngletFormulaireContact';
import { FormulairePersoContext, completerFormulaire, lireFormulaire } from '../../addons/contact/formulairePersoVitrine';
import { lienWeb, useLargeur, voile } from '../../templates/communVitrine';
import { adressePolices, ANNONCE_VIDE, AUCUN_ADDON, BLOCS_DEFAUT, blocsDuMenu, choixPolices, COLONNE_VIDE, completerPage, couleurSuivante, FORMES, lecteurVideo, MAX_ANNONCES, policeCSS, REGLAGES_DEFAUT } from '../../templates/pagePersoCommun';
import type { AddonsPage, AnnonceBandeau, BlocPage, Colonne, PagePerso, PhotoGalerie, ReglagesPage, TypeBloc } from '../../templates/pagePersoCommun';
import { BlocBandeau, BlocSeparateur, ContextePage, CSS_SECTIONS, cssMenu, cssTypo, FormeSVG, RenduBloc } from '../../templates/BlocsPagePerso';

const API = '/api';
const MAX_BLOCS = 30;   // mêmes limites que le serveur
const MAX_PHOTOS = 12;

export const usePuckPage = createUsePuck();

export const OutilsContext = createContext<OutilsPhoto>({ envoyer: async () => null, mesPhotos: () => {} });

// ─── CHAMPS ───────────────────────────────────────────────────────────────────

export const texte = (label: string, max: number, lignes?: number, aide?: string): any => ({
  type: 'custom',
  label,
  render: ({ value, onChange }: any) => <Champ label={label} valeur={value || ''} max={max} lignes={lignes} aide={aide} onChange={onChange} />,
});

export const choix = (label: string, options: [string, string][]): any => ({
  type: 'select',
  label,
  options: options.map(([value, nom]) => ({ value, label: nom })),
});

export function ChampImage({ label, valeur, onChange }: { label: string; valeur: string; onChange: (v: string) => void }) {
  const outils = useContext(OutilsContext);
  return <ChampPhoto label={label} valeur={valeur} onChange={onChange} outils={outils} />;
}

export const photo = (label: string): any => ({
  type: 'custom',
  label,
  render: ({ value, onChange }: any) => <ChampImage label={label} valeur={value || ''} onChange={onChange} />,
});

export function ChampLien({ valeur, onChange, label = 'Lien du bouton', aide = 'Adresse web seulement. Le bouton apparaît avec un texte et un lien.' }: { valeur: string; onChange: (v: string) => void; label?: string; aide?: string }) {
  const invalide = !!valeur.trim() && (!lienWeb(valeur) || /[\s"'<>\\`]/.test(valeur.trim()));
  return (
    <div>
      <Champ label={label} valeur={valeur} max={1000} placeholder="monsite.ca/page" onChange={onChange} />
      {invalide
        ? <p role="alert" style={{ fontSize: 12, color: '#dc2626', margin: '-6px 0 0' }}>Adresse non valide : le lien ne sera pas utilisé.</p>
        : <p style={{ fontSize: 11, color: '#888', margin: '-6px 0 0' }}>{aide}</p>}
    </div>
  );
}

export function ChampCouleur({ label, valeur, defaut, onChange }: { label: string; valeur: string; defaut: string; onChange: (v: string) => void }) {
  const [saisie, setSaisie] = useState(valeur);
  useEffect(() => { setSaisie(valeur); }, [valeur]);
  const valide = /^#[0-9a-fA-F]{6}$/.test(valeur);
  return (
    <div>
      <span style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#333', marginBottom: 5 }}>{label}</span>
      <div style={{ display: 'flex', gap: 8 }}>
        <input type="color" value={valide ? valeur : defaut} aria-label={label} onChange={e => onChange(e.target.value)}
          style={{ width: 46, height: 38, padding: 2, border: '1.5px solid #e5e7eb', borderRadius: 8, background: '#fff', cursor: 'pointer', flexShrink: 0 }} />
        <input type="text" value={saisie} maxLength={7} aria-label={`${label} (code)`}
          onChange={e => { setSaisie(e.target.value); if (/^#[0-9a-fA-F]{6}$/.test(e.target.value)) onChange(e.target.value); }}
          onBlur={() => setSaisie(valeur)} style={{ ...styleChamp, minWidth: 0 }} />
      </div>
    </div>
  );
}

const couleur = (label: string, cle: keyof ReglagesPage): any => ({
  type: 'custom',
  label,
  render: ({ value, onChange }: any) => <ChampCouleur label={label} valeur={value || ''} defaut={REGLAGES_DEFAUT[cle] as string} onChange={onChange} />,
});

function ChampGalerie({ photos, onChange }: { photos: PhotoGalerie[]; onChange: (liste: PhotoGalerie[]) => void }) {
  return (
    <div>
      <span style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#333', marginBottom: 8 }}>Photos ({photos.length} / {MAX_PHOTOS})</span>
      <Liste<PhotoGalerie> elements={photos} onChange={onChange} vide={{ url: '', legende: '' }} ajouter="+ Ajouter une photo" max={MAX_PHOTOS}
        rendu={(p, maj) => (
          <>
            <ChampImage label="Photo" valeur={p.url} onChange={url => maj({ url })} />
            <Champ label="Légende (facultative)" valeur={p.legende} max={150} onChange={legende => maj({ legende })} />
          </>
        )} />
    </div>
  );
}

// Liste répétable (services, jours, témoignages, questions) : ajouter, retirer, monter, descendre
export function listeChamp(label: string, ajouter: string, max: number, vide: Record<string, string>, colonnes: [string, string, number, number?][], aide?: string): any {
  return {
    type: 'custom',
    label,
    render: ({ value, onChange }: any) => {
      const elements: Record<string, string>[] = value || [];
      return (
        <div>
          <span style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#333', marginBottom: aide ? 2 : 8 }}>{label} ({elements.length} / {max})</span>
          {aide && <span style={{ display: 'block', fontSize: 11, color: '#888', marginBottom: 8 }}>{aide}</span>}
          <Liste<Record<string, string>> elements={elements} onChange={onChange} vide={vide} ajouter={ajouter} max={max}
            rendu={(el, maj) => (
              <>
                {colonnes.map(([cle, nom, taille, lignes]) => <Champ key={cle} label={nom} valeur={el[cle] || ''} max={taille} lignes={lignes} onChange={v => maj({ [cle]: v })} />)}
              </>
            )} />
        </div>
      );
    },
  };
}

function ChampVideo({ valeur, onChange }: { valeur: string; onChange: (v: string) => void }) {
  const invalide = !!valeur.trim() && !lecteurVideo(valeur);
  return (
    <div>
      <Champ label="Lien de la vidéo" valeur={valeur} max={1000} placeholder="https://www.youtube.com/watch?v=..." onChange={onChange} />
      {invalide
        ? <p role="alert" style={{ fontSize: 12, color: '#dc2626', margin: '-6px 0 0' }}>Lien non reconnu : YouTube ou Vimeo seulement.</p>
        : <p style={{ fontSize: 11, color: '#888', margin: '-6px 0 0' }}>YouTube ou Vimeo seulement.</p>}
    </div>
  );
}

// Fond : une couleur au choix, ou « comme la page »
function ChampFond({ label, valeur, vide, depart = '#f3efe6', onChange }: { label: string; valeur: string; vide: string; depart?: string; onChange: (v: string) => void }) {
  if (valeur) {
    return (
      <div>
        <ChampCouleur label={label} valeur={valeur} defaut="#ffffff" onChange={onChange} />
        <button type="button" style={{ ...styleBouton, marginTop: 6 }} onClick={() => onChange('')}>Retirer la couleur ({vide.toLowerCase()})</button>
      </div>
    );
  }
  return (
    <div>
      <span style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#333', marginBottom: 5 }}>{label}</span>
      <p style={{ fontSize: 13, color: '#666', margin: '0 0 6px' }}>{vide}</p>
      <button type="button" style={styleBouton} onClick={() => onChange(depart)}>Choisir une couleur</button>
    </div>
  );
}

export const fond = (label: string, vide: string, depart?: string): any => ({
  type: 'custom',
  label,
  render: ({ value, onChange }: any) => <ChampFond label={label} valeur={value || ''} vide={vide} depart={depart} onChange={onChange} />,
});

// Choix d'une forme, avec un petit dessin de chacune
function ChampForme({ valeur, avecAucune, onChange }: { valeur: string; avecAucune: boolean; onChange: (v: string) => void }) {
  return (
    <div role="group" aria-label="Forme" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 6 }}>
      {FORMES.filter(([cle]) => avecAucune || cle !== 'aucune').map(([cle, nom]) => {
        const choisie = valeur === cle;
        return (
          <button key={cle} type="button" aria-pressed={choisie} onClick={() => onChange(cle)}
            style={{ padding: '6px 4px', border: `2px solid ${choisie ? '#a8873f' : '#e5e7eb'}`, borderRadius: 8, background: choisie ? '#f6f0e3' : '#fff', cursor: 'pointer', fontSize: 11, color: '#333', fontFamily: 'inherit' }}>
            <span style={{ display: 'block', height: 22, marginBottom: 4 }}>
              {cle === 'aucune' ? <span style={{ display: 'block', height: 22, borderBottom: '2px solid #bbb' }} /> : <FormeSVG forme={cle} hauteur={22} couleur="#8a8f99" />}
            </span>
            {nom}
          </button>
        );
      })}
    </div>
  );
}

// Couleur toujours choisie (avec une valeur de départ)
export const couleurObl = (label: string, defaut: string): any => ({
  type: 'custom',
  label,
  render: ({ value, onChange }: any) => <ChampCouleur label={label} valeur={value || defaut} defaut={defaut} onChange={onChange} />,
});

// Date et heure (heure de l'appareil du visiteur)
const dateHeureChamp = (label: string, aide: string): any => ({
  type: 'custom',
  label,
  render: ({ value, onChange }: any) => (
    <div>
      <span style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#333', marginBottom: 5 }}>{label}</span>
      <input type="datetime-local" value={typeof value === 'string' ? value : ''} aria-label={label} onChange={e => onChange(e.target.value)} style={styleChamp} />
      <span style={{ display: 'block', fontSize: 11, color: '#888', marginTop: 4 }}>{aide}</span>
      {!!value && <button type="button" style={{ ...styleBouton, marginTop: 6 }} onClick={() => onChange('')}>Effacer la date</button>}
    </div>
  ),
});

// Les annonces du bandeau (5 au maximum)
function ChampAnnonces({ annonces, onChange }: { annonces: AnnonceBandeau[]; onChange: (liste: AnnonceBandeau[]) => void }) {
  return (
    <div>
      <span style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#333', marginBottom: 8 }}>Annonces ({annonces.length} / {MAX_ANNONCES})</span>
      <Liste<AnnonceBandeau> elements={annonces} onChange={onChange} vide={ANNONCE_VIDE} ajouter="+ Ajouter une annonce" max={MAX_ANNONCES}
        rendu={(a, maj) => (
          <>
            <Champ label="Texte" valeur={a.texte} max={150} onChange={texte => maj({ texte })} />
            <ChampImage label="Photo ou logo (facultatif)" valeur={a.photoUrl} onChange={photoUrl => maj({ photoUrl })} />
            {a.photoUrl && <Champ label="Description de la photo (accessibilité)" valeur={a.photoAlt} max={150} onChange={photoAlt => maj({ photoAlt })} />}
            {a.photoUrl && a.texte && (
              <label style={{ display: 'block' }}>
                <span style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#333', marginBottom: 5 }}>Place de la photo</span>
                <select aria-label="Place de la photo" value={a.place} onChange={e => maj({ place: e.target.value })} style={styleChamp}>
                  <option value="gauche">À gauche du texte</option>
                  <option value="droite">À droite du texte</option>
                </select>
              </label>
            )}
            <ChampLien valeur={a.lien} onChange={lien => maj({ lien })} label="Lien de l’annonce (facultatif)" aide="Adresse web seulement. Toute l’annonce devient cliquable." />
          </>
        )} />
    </div>
  );
}

export const curseur = (label: string, min: number, max: number, defaut: number): any => ({
  type: 'custom',
  label,
  render: ({ value, onChange }: any) => {
    const v = typeof value === 'number' ? value : defaut;
    return (
      <label style={{ display: 'block' }}>
        <span style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#333', marginBottom: 5 }}>{label} : {v} px</span>
        <input type="range" min={min} max={max} step={5} value={v} aria-label={label} onChange={e => onChange(Number(e.target.value))} style={{ width: '100%' }} />
      </label>
    );
  },
});

// Barre à glisser (réglage d'intensité)
export const barre = (label: string, min: number, max: number, defaut: number, unite: string): any => ({
  type: 'custom',
  label,
  render: ({ value, onChange }: any) => {
    const v = typeof value === 'number' ? value : defaut;
    return (
      <label style={{ display: 'block' }}>
        <span style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#333', marginBottom: 5 }}>{label} : {v}{unite}</span>
        <input type="range" min={min} max={max} step={1} value={v} aria-label={label} onChange={e => onChange(Number(e.target.value))} style={{ width: '100%' }} />
      </label>
    );
  },
});

export const coche = (label: string): any => ({
  type: 'custom',
  label,
  render: ({ value, onChange }: any) => (
    <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 13, fontWeight: 700, color: '#333', cursor: 'pointer' }}>
      <input type="checkbox" checked={value === true} onChange={e => onChange(e.target.checked)} />{label}
    </label>
  ),
});

// Les colonnes : 3 emplacements gardés en mémoire, seuls les premiers (selon « Nombre de colonnes ») sont montrés
function ChampColonnes({ valeur, onChange }: { valeur: Colonne[]; onChange: (v: Colonne[]) => void }) {
  const nombre = usePuckPage(s => (s.selectedItem as any)?.props?.nombre);
  const n = nombre === '2' ? 2 : 3;
  const liste: Colonne[] = [0, 1, 2].map(i => ({ ...COLONNE_VIDE, ...(valeur[i] || {}) }));
  const maj = (i: number, morceau: Partial<Colonne>) => onChange(liste.map((c, k) => (k === i ? { ...c, ...morceau } : c)));
  return (
    <div style={{ display: 'grid', gap: 12 }}>
      {liste.slice(0, n).map((c, i) => (
        <div key={i} style={{ border: '1.5px solid #e5e7eb', borderRadius: 10, padding: 12, display: 'grid', gap: 12, background: '#fafafa' }}>
          <strong style={{ fontSize: 13 }}>Colonne {i + 1}</strong>
          <ChampImage label="Photo (facultative)" valeur={c.photoUrl} onChange={v => maj(i, { photoUrl: v })} />
          {c.photoUrl && <Champ label="Description de la photo (accessibilité)" valeur={c.photoAlt} max={150} onChange={v => maj(i, { photoAlt: v })} />}
          {c.photoUrl && (c.titre || c.texte || c.boutonTexte) && (
            <label style={{ display: 'block' }}>
              <span style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#333', marginBottom: 5 }}>Place de la photo</span>
              <select aria-label="Place de la photo" value={c.ordre} onChange={e => maj(i, { ordre: e.target.value })} style={styleChamp}>
                <option value="photoHaut">Photo en haut, texte en bas</option>
                <option value="photoBas">Texte en haut, photo en bas</option>
              </select>
            </label>
          )}
          <Champ label="Titre" valeur={c.titre} max={100} onChange={v => maj(i, { titre: v })} />
          <Champ label="Texte" valeur={c.texte} max={600} lignes={4} onChange={v => maj(i, { texte: v })} />
          <Champ label="Texte du bouton" valeur={c.boutonTexte} max={40} onChange={v => maj(i, { boutonTexte: v })} />
          <ChampLien valeur={c.boutonLien} onChange={v => maj(i, { boutonLien: v })} />
          <ChampFond label="Couleur de la colonne" valeur={c.fond} vide="Automatique" onChange={v => maj(i, { fond: v })} />
          <ChampFond label="Couleur du texte" valeur={c.couleurTexte} vide="Automatique (lisible sur le fond)" onChange={v => maj(i, { couleurTexte: v })} />
          <ChampFond label="Couleur du bouton" valeur={c.couleurBouton} vide="Couleur principale de la page" onChange={v => maj(i, { couleurBouton: v })} />
        </div>
      ))}
    </div>
  );
}

// Coins et ombre des photos
// Effets au survol (ordinateur) : photos, colonnes, boutons
const CHAMPS_SURVOL: Record<string, any> = {
  survol: choix('Animation au survol des photos', [['aucune', 'Aucune'], ['soulevement', 'Soulèvement'], ['agrandissement', 'Agrandissement'], ['inclinaison', 'Inclinaison'], ['ombre', 'Ombre'], ['zoom', 'Zoom dans la photo'], ['eclaircir', 'Photo plus claire'], ['assombrir', 'Photo plus foncée'], ['lueur', 'Lueur colorée'], ['voile', 'Voile de couleur'], ['3d', 'Effet 3D (suit la souris)']]),
  survolForce: choix('Force des effets au survol', [['moyenne', 'Moyenne'], ['legere', 'Légère'], ['forte', 'Forte']]),
  survolCouleur: fond('Couleur de la lueur ou du voile', 'Couleur principale de la page'),
};
const CHAMPS_BOUTON: Record<string, any> = {
  survolBouton: choix('Animation au survol du bouton', [['aucune', 'Aucune'], ['soulevement', 'Soulèvement'], ['agrandissement', 'Agrandissement'], ['ombre', 'Ombre'], ['lueur', 'Lueur colorée'], ['brille', 'Reflet qui brille'], ['fleche', 'Flèche qui apparaît']]),
};

// Coins et ombre des photos
const CHAMPS_PHOTO: Record<string, any> = {
  ...CHAMPS_SURVOL,
  coins: choix('Coins des photos', [['standard', 'Standard'], ['aucun', 'Droits (sans arrondi)'], ['arrondi', 'Arrondis'], ['tres', 'Très arrondis']]),
  ombre: choix('Ombre sous les photos', [['non', 'Sans ombre'], ['oui', 'Avec ombre']]),
  grosseur: choix('Grosseur des photos', [['grand', 'Grand'], ['moyen', 'Moyen'], ['petit', 'Petit']]),
};

// Mise en forme du titre et du texte d'un bloc : les réglages n'apparaissent que si « personnaliser » est coché
export const POIDS: [string, string][] = [['auto', 'Standard'], ['normal', 'Normal'], ['gras', 'Gras']];
export const GROSSEURS: [string, string][] = [['moyen', 'Standard'], ['petit', 'Plus petit'], ['grand', 'Plus grand'], ['tres', 'Très grand']];
const CHAMPS_TITRE: Record<string, any> = {
  titrePerso: coche('Personnaliser la mise en forme du titre'),
  titrePolice: choix('Titre : police', choixPolices('Comme la page')),
  titreTaille: choix('Titre : grosseur', GROSSEURS),
  titrePoids: choix('Titre : graisse', POIDS),
  titreItalique: coche('Titre : italique'),
  titreSouligne: coche('Titre : souligné'),
  titreCouleur: fond('Titre : couleur', 'Couleur du texte de la page', '#222222'),
};
const CHAMPS_TEXTE: Record<string, any> = {
  textePerso: coche('Personnaliser la mise en forme du texte'),
  textePolice: choix('Texte : police', choixPolices('Comme la page')),
  texteTaille: choix('Texte : grosseur', GROSSEURS),
  textePoids: choix('Texte : graisse', POIDS),
  texteItalique: coche('Texte : italique'),
  texteSouligne: coche('Texte : souligné'),
  texteCouleur: fond('Texte : couleur', 'Couleur du texte de la page', '#222222'),
  texteInterligne: choix('Texte : espace entre les lignes', [['auto', 'Standard'], ['serre', 'Serré'], ['aere', 'Aéré']]),
};
export const CHAMPS_FORMAT = { ...CHAMPS_TITRE, ...CHAMPS_TEXTE };

// Réglages ajoutés à chaque section (sauf le séparateur)
export const CHAMPS_SECTION: Record<string, any> = {
  fond: fond('Fond de la section', 'Comme la page'),
  espacement: choix('Espacement en haut et en bas', [['moyen', 'Moyen'], ['petit', 'Petit'], ['grand', 'Grand']]),
  apparition: choix('Animation à l’apparition (sur le site)', [['aucune', 'Aucune'], ['fondu', 'Apparition en fondu'], ['bas', 'Monte du bas'], ['gauche', 'Arrive de la gauche'], ['droite', 'Arrive de la droite'], ['zoom', 'Zoom doux'], ['cascade', 'En cascade (élément par élément)']]),
  apparitionVitesse: choix('Vitesse de l’animation', [['moyenne', 'Moyenne'], ['lente', 'Lente'], ['rapide', 'Rapide']]),
  forme: { type: 'custom', label: 'Forme du bas de la section', render: ({ value, onChange }: any) => <ChampForme valeur={value || 'aucune'} avecAucune onChange={onChange} /> },
  formeHauteur: curseur('Hauteur de la forme', 20, 200, 60),
  formeRetourner: coche('Retourner la forme'),
};

// Une section dans l'éditeur : elle a besoin de la couleur du bloc qui la suit
export function BlocEditeur({ type, props }: { type: TypeBloc; props: any }) {
  const content = usePuckPage(s => s.appState.data.content) as any[];
  const { reglages } = useContext(ContextePage);
  const i = content.findIndex(c => c && c.props && c.props.id === props.id);
  return <RenduBloc type={type} props={props} suivantFond={couleurSuivante(i >= 0 ? content[i + 1] : undefined, reglages)} />;
}

// Add-ons actifs et formulaire de contact, pour l'aperçu et les réglages
const SiteContext = createContext<{ addons: AddonsPage; formulaire: any; ouvrirFormulaire: () => void }>({ addons: AUCUN_ADDON, formulaire: null, ouvrirFormulaire: () => {} });

function BoutonFormulaire() {
  const { ouvrirFormulaire } = useContext(SiteContext);
  return (
    <div>
      <button type="button" style={styleBouton} onClick={ouvrirFormulaire}>📨 Champs et couleurs du formulaire</button>
      <p style={{ fontSize: 11, color: '#888', margin: '6px 0 0' }}>Les messages arrivent dans MESSAGERIE. Si vous personnalisez le formulaire, ses textes remplacent ceux ci-dessus.</p>
    </div>
  );
}

// ─── APERÇU DE LA PAGE ────────────────────────────────────────────────────────

function ApercuPage({ reglages: r, children }: { reglages: ReglagesPage; children: React.ReactNode }) {
  const { racine, largeur } = useLargeur();
  const mobile = largeur <= 768;
  const content = usePuckPage(s => s.appState.data.content) as any[];
  const { addons, formulaire } = useContext(SiteContext);
  const liens = blocsDuMenu(content as BlocPage[], addons);
  const urlPolices = adressePolices(r, content as BlocPage[]);
  return (
    <div ref={racine} className="pp" style={{ fontFamily: policeCSS(r.police), background: r.couleurFond, color: r.couleurTexte }}>
      {!!urlPolices && <link rel="stylesheet" href={urlPolices} />}
      {/* Mêmes styles que le site public (TemplatePagePerso) */}
      <style>{`
        :where(.pp) *, :where(.pp) *::before, :where(.pp) *::after { margin: 0; padding: 0; box-sizing: border-box; }
        .pp .pp-btn { display: inline-block; background: ${r.couleurPrincipale}; color: ${r.couleurTexteBouton}; padding: 12px 28px; border-radius: 6px; font-size: 15px; font-weight: 600; text-decoration: none; }
        body { margin: 0; background: ${r.couleurFond}; }
        ${cssMenu(r)}
        ${cssTypo(r)}
        ${CSS_SECTIONS}
        ${COULEURS_EDITEUR}
      `}</style>
      <div style={{ borderBottom: `1px solid ${voile(r.couleurPrincipale, '33')}`, padding: mobile ? '0 16px' : '0 24px', height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
        <span style={{ fontSize: 20, fontWeight: 700, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {r.logoUrl ? <img src={r.logoUrl} alt={r.nom} style={{ height: 36, maxWidth: '100%', objectFit: 'contain', verticalAlign: 'middle' }} /> : r.nom}
        </span>
        {liens.length > 0 && (mobile
          ? <span style={{ fontSize: 24 }}>☰</span>
          : <span style={{ display: 'flex', gap: 24, fontSize: 14, fontWeight: 500, minWidth: 0, overflow: 'hidden', whiteSpace: 'nowrap' }}>{liens.map(b => <span key={b.props.id} className="pp-lien">{b.props.titre}</span>)}</span>
        )}
      </div>
      <FormulairePersoContext.Provider value={formulaire}>
        <ContextePage.Provider value={{ reglages: r, mobile, edition: true, addons }}>
          <div style={{ minHeight: 240, position: 'relative' }}>
          {content.length === 0 && (
            <div style={{ position: 'absolute', inset: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: 16, border: `2px dashed ${voile(r.couleurTexte, '55')}`, borderRadius: 10, fontSize: 15, color: voile(r.couleurTexte, '99'), pointerEvents: 'none' }}>
              Glissez un bloc ici depuis la liste « Blocs »
            </div>
          )}
          {children}
        </div>
        </ContextePage.Provider>
      </FormulairePersoContext.Provider>
      <div style={{ padding: '20px 16px', background: r.couleurSecondaire, textAlign: 'center', fontSize: 12, color: '#999' }}>
        Pied de page automatique : infolettre et politiques
      </div>
    </div>
  );
}

// ─── CONFIGURATION DE PUCK : les blocs permis ─────────────────────────────────

export const CONFIG: Config<any> = {
  root: {
    fields: {
      nom: texte('Nom de l’entreprise', 100),
      logoUrl: photo('Logo (facultatif)'),
      police: choix('Police de la page (textes)', choixPolices()),
      policeTitres: choix('Police des titres', choixPolices('Comme la page')),
      boutonsPoids: choix('Boutons : graisse du texte', POIDS),
      boutonsMajuscules: coche('Boutons : texte en majuscules'),
      couleurPrincipale: couleur('Couleur principale (accents, boutons)', 'couleurPrincipale'),
      couleurSecondaire: couleur('Couleur du pied de page', 'couleurSecondaire'),
      couleurFond: couleur('Couleur du fond', 'couleurFond'),
      couleurTexte: couleur('Couleur du texte', 'couleurTexte'),
      couleurTexteBouton: couleur('Texte des boutons', 'couleurTexteBouton'),
      menuCouleur: coche('Menu : le lien change de couleur au survol'),
      menuCouleurSurvol: fond('Menu : couleur du lien au survol', 'Couleur principale de la page'),
      menuGrossir: coche('Menu : le lien grossit au survol'),
      menuGrossirForce: barre('Menu : grosseur au survol', 102, 160, 114, ' %'),
      menuIncliner: coche('Menu : le lien s’incline au survol'),
      menuInclinerAngle: barre('Menu : angle d’inclinaison', 1, 15, 4, '°'),
      menuSoulevement: coche('Menu : le lien se soulève au survol'),
      menuSoulevementHauteur: barre('Menu : hauteur du soulèvement', 1, 12, 3, ' px'),
      menuSecouer: coche('Menu : le lien secoue au survol'),
      menuSecouerForce: barre('Menu : force de la secousse', 1, 10, 3, ' px'),
      menuSecouerVitesse: barre('Menu : vitesse de la secousse (1 lente, 10 rapide)', 1, 10, 5, ''),
      menuSecouerNombre: barre('Menu : nombre de secousses (0 = en continu)', 0, 5, 3, ' fois'),
      menuSecouerSens: choix('Menu : sens de la secousse', [['horizontal', 'De gauche à droite'], ['vertical', 'De haut en bas']]),
      menuPastille: coche('Menu : une pastille de fond apparaît au survol'),
      menuCouleurPastille: fond('Menu : couleur de la pastille', 'Couleur principale de la page'),
      menuPastilleDegrade: coche('Menu : pastille en dégradé de deux couleurs'),
      menuCouleurPastille2: fond('Menu : deuxième couleur du dégradé', 'Même couleur que la pastille'),
      menuPastilleOmbre: coche('Menu : ombre sous la pastille'),
      menuSouligne: coche('Menu : un soulignement s’anime au survol'),
      menuSouligneEpaisseur: barre('Menu : épaisseur du soulignement', 1, 6, 2, ' px'),
      menuLueur: coche('Menu : lueur colorée autour du texte au survol'),
      menuLueurForce: barre('Menu : intensité de la lueur', 1, 10, 5, ''),
      menuCouleurLueur: fond('Menu : couleur de la lueur', 'Couleur principale de la page'),
      menuBordure: coche('Menu : une bordure apparaît autour du lien au survol'),
      menuBordureEpaisseur: barre('Menu : épaisseur de la bordure', 1, 4, 2, ' px'),
      menuPolice: choix('Menu : police', choixPolices('Comme la page')),
      menuTaille: choix('Menu : grosseur du texte', [['moyen', 'Standard'], ['petit', 'Plus petit'], ['grand', 'Plus grand'], ['tres', 'Très grand']]),
      menuPoids: choix('Menu : graisse du texte', POIDS),
      menuVitesse: choix('Menu : vitesse de l’effet', [['moyenne', 'Moyenne'], ['lente', 'Lente'], ['rapide', 'Rapide']]),
    },
    // Les réglages d'un effet du menu n'apparaissent que si l'effet est coché
    resolveFields: (data: any, { fields }: any) => {
      const f = { ...fields };
      const p = data.props || {};
      const retirer: string[] = [];
      if (!p.menuCouleur && !p.menuBordure) retirer.push('menuCouleurSurvol');
      if (!p.menuGrossir) retirer.push('menuGrossirForce');
      if (!p.menuIncliner) retirer.push('menuInclinerAngle');
      if (!p.menuSoulevement) retirer.push('menuSoulevementHauteur');
      if (!p.menuSecouer) retirer.push('menuSecouerForce', 'menuSecouerVitesse', 'menuSecouerNombre', 'menuSecouerSens');
      if (!p.menuPastille) retirer.push('menuCouleurPastille', 'menuPastilleDegrade', 'menuPastilleOmbre', 'menuCouleurPastille2');
      else if (!p.menuPastilleDegrade) retirer.push('menuCouleurPastille2');
      if (!p.menuSouligne) retirer.push('menuSouligneEpaisseur');
      if (!p.menuLueur) retirer.push('menuLueurForce', 'menuCouleurLueur');
      if (!p.menuBordure) retirer.push('menuBordureEpaisseur');
      retirer.forEach(k => { delete f[k]; });
      return f;
    },
    defaultProps: REGLAGES_DEFAUT,
    render: ({ children, ...props }: any) => <ApercuPage reglages={{ ...REGLAGES_DEFAUT, ...props }}>{children}</ApercuPage>,
  },
  components: {
    Titre: {
      label: 'Titre',
      fields: {
        surtitre: texte('Petit texte au-dessus', 80),
        titre: texte('Titre', 150),
        sousTitre: texte('Sous-titre', 300, 3),
        alignement: choix('Alignement', [['centre', 'Centré'], ['gauche', 'À gauche'], ['droite', 'À droite']]),
        ...CHAMPS_FORMAT, ...CHAMPS_SECTION,
      },
      defaultProps: BLOCS_DEFAUT.Titre,
      render: (props: any) => <BlocEditeur type="Titre" props={props} />,
    },
    TexteImage: {
      label: 'Texte et image',
      fields: {
        titre: texte('Titre (aussi affiché dans le menu)', 150),
        texte: texte('Texte', 3000, 7),
        photoUrl: photo('Photo'),
        ...CHAMPS_PHOTO,
        photoAlt: texte('Description de la photo (accessibilité)', 150),
        position: choix('Photo placée', [['droite', 'À droite'], ['gauche', 'À gauche']]),
        boutonTexte: texte('Texte du bouton', 40),
        boutonLien: { type: 'custom', label: 'Lien du bouton', render: ({ value, onChange }: any) => <ChampLien valeur={value || ''} onChange={onChange} /> },
        ...CHAMPS_BOUTON,
        ...CHAMPS_FORMAT, ...CHAMPS_SECTION,
      },
      defaultProps: BLOCS_DEFAUT.TexteImage,
      render: (props: any) => <BlocEditeur type="TexteImage" props={props} />,
    },
    Galerie: {
      label: 'Galerie',
      fields: {
        titre: texte('Titre (aussi affiché dans le menu)', 150),
        photos: { type: 'custom', label: 'Photos', render: ({ value, onChange }: any) => <ChampGalerie photos={value || []} onChange={onChange} /> },
        ...CHAMPS_PHOTO,
        ...CHAMPS_TITRE, ...CHAMPS_SECTION,
      },
      defaultProps: BLOCS_DEFAUT.Galerie,
      render: (props: any) => <BlocEditeur type="Galerie" props={props} />,
    },
    Colonnes: {
      label: 'Colonnes (2 ou 3)',
      fields: {
        titre: texte('Titre du bloc (aussi affiché dans le menu)', 150),
        nombre: choix('Nombre de colonnes', [['3', '3 colonnes'], ['2', '2 colonnes']]),
        colonnes: { type: 'custom', label: 'Colonnes', render: ({ value, onChange }: any) => <ChampColonnes valeur={value || []} onChange={onChange} /> },
        ratio: choix('Forme des photos', [['4-3', 'Standard (4:3)'], ['16-9', 'Large (16:9)'], ['1-1', 'Carrée']]),
        alignement: choix('Alignement du texte', [['centre', 'Centré'], ['gauche', 'À gauche']]),
        coins: choix('Coins des colonnes', [['standard', 'Standard'], ['aucun', 'Droits (sans arrondi)'], ['arrondi', 'Arrondis'], ['tres', 'Très arrondis']]),
        bordure: choix('Bordure', [['non', 'Sans bordure'], ['oui', 'Avec bordure']]),
        ombre: choix('Ombre', [['non', 'Sans ombre'], ['oui', 'Avec ombre']]),
        ecart: choix('Espace entre les colonnes', [['moyen', 'Moyen'], ['petit', 'Petit'], ['grand', 'Grand']]),
        formeBouton: choix('Style des boutons', [['plein', 'Plein'], ['contour', 'Contour seulement']]),
        coinsBouton: choix('Coins des boutons', [['standard', 'Standard'], ['droit', 'Droits'], ['pilule', 'Très arrondis']]),
        ...CHAMPS_SURVOL,
        ...CHAMPS_BOUTON,
        ...CHAMPS_FORMAT, ...CHAMPS_SECTION,
      },
      defaultProps: BLOCS_DEFAUT.Colonnes,
      render: (props: any) => <BlocEditeur type="Colonnes" props={props} />,
    },
    Carrousel: {
      label: 'Carrousel de photos',
      fields: {
        titre: texte('Titre (aussi affiché dans le menu)', 150),
        photos: { type: 'custom', label: 'Photos', render: ({ value, onChange }: any) => <ChampGalerie photos={value || []} onChange={onChange} /> },
        visibles: choix('Photos visibles en même temps', [['1', '1 photo (flèches)'], ['2', '2 photos (défilement continu)'], ['3', '3 photos (défilement continu)'], ['4', '4 photos (défilement continu)']]),
        ratio: choix('Forme des photos', [['16-9', 'Large (16:9)'], ['4-3', 'Standard (4:3)'], ['1-1', 'Carrée']]),
        vitesse: choix('Vitesse du défilement', [['moyenne', 'Moyenne'], ['lente', 'Lente'], ['rapide', 'Rapide']]),
        direction: choix('Direction', [['droite', 'Vers la droite'], ['gauche', 'Vers la gauche']]),
        espace: choix('Espace entre les photos', [['moyen', 'Moyen'], ['petit', 'Petit'], ['grand', 'Grand']]),
        lecture: choix('Défilement automatique', [['non', 'Non'], ['oui', 'Oui']]),
        delai: choix('Temps par photo', [['4', '4 secondes'], ['6', '6 secondes'], ['8', '8 secondes'], ['10', '10 secondes']]),
        ...CHAMPS_PHOTO,
        ...CHAMPS_TITRE, ...CHAMPS_SECTION,
      },
      // Une seule photo : flèches et défilement automatique. Plusieurs : vitesse, direction, espace.
      resolveFields: (data: any, { fields }: any) => {
        const f = { ...fields };
        const plusieurs = !!data.props.visibles && data.props.visibles !== '1';
        (plusieurs ? ['lecture', 'delai'] : ['vitesse', 'direction', 'espace']).forEach(k => { delete f[k]; });
        return f;
      },
      defaultProps: BLOCS_DEFAUT.Carrousel,
      render: (props: any) => <BlocEditeur type="Carrousel" props={props} />,
    },
    Services: {
      label: 'Services et prix',
      fields: {
        titre: texte('Titre (aussi affiché dans le menu)', 150),
        introduction: texte('Introduction (facultative)', 500, 3),
        services: listeChamp('Services', '+ Ajouter un service', 20, { nom: '', description: '', prix: '' },
          [['nom', 'Nom', 100], ['description', 'Description', 300, 2], ['prix', 'Prix (ex. : 25 $)', 40]]),
        ...CHAMPS_FORMAT, ...CHAMPS_SECTION,
      },
      defaultProps: BLOCS_DEFAUT.Services,
      render: (props: any) => <BlocEditeur type="Services" props={props} />,
    },
    Horaires: {
      label: 'Horaires',
      fields: {
        titre: texte('Titre (aussi affiché dans le menu)', 150),
        jours: listeChamp('Jours', '+ Ajouter une ligne', 10, { jour: '', heures: '' },
          [['jour', 'Jour', 40], ['heures', 'Heures (ex. : 9 h à 17 h, ou Fermé)', 60]], 'Une ligne sans heures n’est pas affichée.'),
        note: texte('Note (facultative)', 200, 2),
        ...CHAMPS_FORMAT, ...CHAMPS_SECTION,
      },
      defaultProps: BLOCS_DEFAUT.Horaires,
      render: (props: any) => <BlocEditeur type="Horaires" props={props} />,
    },
    Temoignages: {
      label: 'Témoignages',
      fields: {
        titre: texte('Titre (aussi affiché dans le menu)', 150),
        temoignages: listeChamp('Témoignages', '+ Ajouter un témoignage', 8, { texte: '', nom: '', precision: '' },
          [['texte', 'Commentaire', 600, 4], ['nom', 'Nom du client', 80], ['precision', 'Précision (ville, service...)', 80]], 'Inscrivez de vrais commentaires de vos clients, avec leur accord.'),
        ...CHAMPS_FORMAT, ...CHAMPS_SECTION,
      },
      defaultProps: BLOCS_DEFAUT.Temoignages,
      render: (props: any) => <BlocEditeur type="Temoignages" props={props} />,
    },
    FAQ: {
      label: 'FAQ',
      fields: {
        titre: texte('Titre (aussi affiché dans le menu)', 150),
        questions: listeChamp('Questions', '+ Ajouter une question', 20, { question: '', reponse: '' },
          [['question', 'Question', 200], ['reponse', 'Réponse', 1000, 4]]),
        ...CHAMPS_FORMAT, ...CHAMPS_SECTION,
      },
      defaultProps: BLOCS_DEFAUT.FAQ,
      render: (props: any) => <BlocEditeur type="FAQ" props={props} />,
    },
    Video: {
      label: 'Vidéo',
      fields: {
        titre: texte('Titre (aussi affiché dans le menu)', 150),
        lien: { type: 'custom', label: 'Lien de la vidéo', render: ({ value, onChange }: any) => <ChampVideo valeur={value || ''} onChange={onChange} /> },
        legende: texte('Légende (facultative)', 200),
        ...CHAMPS_FORMAT, ...CHAMPS_SECTION,
      },
      defaultProps: BLOCS_DEFAUT.Video,
      render: (props: any) => <BlocEditeur type="Video" props={props} />,
    },
    Contact: {
      label: 'Formulaire de contact',
      fields: {
        titre: texte('Titre (aussi affiché dans le menu)', 150),
        introduction: texte('Introduction (facultative)', 500, 3),
        boutonTexte: texte('Texte du bouton', 40),
        confirmation: texte('Message après l’envoi', 200, 2),
        reglagesFormulaire: { type: 'custom', label: 'Formulaire', render: () => <BoutonFormulaire /> },
        ...CHAMPS_FORMAT, ...CHAMPS_SECTION,
      },
      defaultProps: BLOCS_DEFAUT.Contact,
      render: (props: any) => <BlocEditeur type="Contact" props={props} />,
    },
    Reservation: {
      label: 'Réservation (add-on)',
      fields: { surtitre: texte('Petit texte au-dessus', 80), titre: texte('Titre (aussi affiché dans le menu)', 150), ...CHAMPS_TITRE, ...CHAMPS_SECTION },
      defaultProps: BLOCS_DEFAUT.Reservation,
      render: (props: any) => <BlocEditeur type="Reservation" props={props} />,
    },
    Abonnement: {
      label: 'Abonnement (add-on)',
      fields: { surtitre: texte('Petit texte au-dessus', 80), titre: texte('Titre (aussi affiché dans le menu)', 150), ...CHAMPS_TITRE, ...CHAMPS_SECTION },
      defaultProps: BLOCS_DEFAUT.Abonnement,
      render: (props: any) => <BlocEditeur type="Abonnement" props={props} />,
    },
    Sponsors: {
      label: 'Sponsors (add-on)',
      fields: { titre: texte('Titre', 150) },
      defaultProps: BLOCS_DEFAUT.Sponsors,
      render: (props: any) => <BlocEditeur type="Sponsors" props={props} />,
    },
    Bandeau: {
      label: 'Bandeau d’annonce',
      fields: {
        annonces: { type: 'custom', label: 'Annonces', render: ({ value, onChange }: any) => <ChampAnnonces annonces={value || []} onChange={onChange} /> },
        mode: choix('Affichage', [['defilant', 'Texte qui défile en continu'], ['change', 'Une annonce à la fois (elles changent)'], ['fixe', 'Fixe (première annonce seulement)']]),
        vitesse: choix('Vitesse du défilement', [['moyenne', 'Moyenne'], ['lente', 'Lente'], ['rapide', 'Rapide']]),
        direction: choix('Direction', [['gauche', 'Vers la gauche'], ['droite', 'Vers la droite']]),
        delai: choix('Temps par annonce', [['5', '5 secondes'], ['3', '3 secondes'], ['8', '8 secondes'], ['10', '10 secondes']]),
        fleches: choix('Flèches', [['oui', 'Avec flèches'], ['non', 'Sans flèches']]),
        hauteur: choix('Hauteur du bandeau', [['moyen', 'Moyenne'], ['petit', 'Petite'], ['grand', 'Grande']]),
        fondType: choix('Fond', [['uni', 'Une couleur'], ['degrade', 'Dégradé de deux couleurs']]),
        fond: couleurObl('Couleur du fond', '#1f2937'),
        fond2: couleurObl('Deuxième couleur du dégradé', '#4b5563'),
        sens: choix('Sens du dégradé', [['horizontal', 'De gauche à droite'], ['vertical', 'De haut en bas'], ['diagonal', 'En diagonale']]),
        couleurTexte: fond('Couleur du texte', 'Automatique (lisible sur le fond)'),
        tailleTexte: choix('Grosseur du texte', [['moyen', 'Moyenne'], ['petit', 'Petite'], ['grand', 'Grande']]),
        police: choix('Police du texte', choixPolices('Comme la page')),
        poids: choix('Graisse du texte', POIDS),
        italique: coche('Texte en italique'),
        grosseurLogos: choix('Grosseur des photos et logos (limitée par la hauteur du bandeau)', [['moyen', 'Moyenne'], ['petit', 'Petite'], ['grand', 'Grande']]),
        bordure: choix('Bordure en bas', [['non', 'Aucune'], ['fine', 'Fine'], ['moyenne', 'Moyenne'], ['epaisse', 'Épaisse']]),
        couleurBordure: fond('Couleur de la bordure', 'Couleur principale de la page'),
        compte: choix('Compte à rebours', [['non', 'Sans compte à rebours'], ['oui', 'Avec compte à rebours']]),
        compteFin: dateHeureChamp('Fin du compte à rebours', 'Heure de l’appareil du visiteur.'),
        compteTexte: texte('Texte avant les chiffres', 60),
        comptePlace: choix('Place du compte à rebours', [['droite', 'À droite'], ['gauche', 'À gauche']]),
        compteStyle: choix('Style des chiffres', [['boites', 'Dans des boîtes'], ['texte', 'En texte simple']]),
        compteGrosseur: choix('Grosseur des chiffres', [['moyen', 'Moyenne'], ['petit', 'Petite'], ['grand', 'Grande']]),
        compteCouleur: fond('Couleur des chiffres', 'Même couleur que le texte'),
        compteFondBoite: fond('Couleur du fond des boîtes', 'Automatique'),
        compteApres: choix('Quand le temps est écoulé', [['masquer', 'Cacher le compte à rebours'], ['message', 'Afficher un message'], ['bandeau', 'Cacher tout le bandeau']]),
        compteMessage: texte('Message de fin', 100),
        fermable: choix('Bouton ✕ pour fermer', [['non', 'Sans bouton'], ['oui', 'Avec bouton (le visiteur peut fermer)']]),
        fermeCouleur: fond('Couleur du ✕', 'Même couleur que le texte'),
        fixe: choix('Fixer en haut de l’écran', [['non', 'Non'], ['oui', 'Oui : reste visible sous le menu quand on défile (sur le site)']]),
        debut: dateHeureChamp('Afficher à partir du (facultatif)', 'Avant cette date, le bandeau est caché sur le site.'),
        fin: dateHeureChamp('Cacher après le (facultatif)', 'Après cette date, le bandeau est caché sur le site.'),
      },
      // N'affiche que les réglages utiles au choix fait
      resolveFields: (data: any, { fields }: any) => {
        const f = { ...fields };
        const p = data.props || {};
        const retirer: string[] = [];
        if (p.mode !== 'defilant') retirer.push('vitesse', 'direction');
        if (p.mode !== 'change') retirer.push('delai', 'fleches');
        if (p.fondType !== 'degrade') retirer.push('fond2', 'sens');
        if (!p.bordure || p.bordure === 'non') retirer.push('couleurBordure');
        if (p.compte !== 'oui') retirer.push('compteFin', 'compteTexte', 'comptePlace', 'compteStyle', 'compteGrosseur', 'compteCouleur', 'compteFondBoite', 'compteApres', 'compteMessage');
        else {
          if (p.compteStyle === 'texte') retirer.push('compteFondBoite');
          if (p.compteApres !== 'message') retirer.push('compteMessage');
        }
        if (p.fermable !== 'oui') retirer.push('fermeCouleur');
        retirer.forEach(k => { delete f[k]; });
        return f;
      },
      defaultProps: BLOCS_DEFAUT.Bandeau,
      render: (props: any) => <BlocBandeau {...props} />,
    },
    Separateur: {
      label: 'Séparateur',
      fields: {
        forme: { type: 'custom', label: 'Forme', render: ({ value, onChange }: any) => <ChampForme valeur={value || 'vague'} avecAucune={false} onChange={onChange} /> },
        hauteur: curseur('Hauteur', 20, 200, 80),
        retourner: coche('Retourner la forme'),
        couleurHaut: fond('Couleur du dessus', 'Comme la page'),
        couleurBas: fond('Couleur du dessous (la forme)', 'Comme la page'),
      },
      defaultProps: BLOCS_DEFAUT.Separateur,
      render: (props: any) => <BlocSeparateur {...props} />,
    },
  },
};

// Cache les réglages d'effets qui ne servent pas selon les choix faits
Object.keys(CONFIG.components).forEach(nom => {
  const c: any = (CONFIG.components as any)[nom];
  if (!c.fields || !c.fields.apparition) return;
  const ancien = c.resolveFields;
  c.resolveFields = (data: any, o: any) => {
    const f = ancien ? ancien(data, o) : { ...o.fields };
    const p = data.props || {};
    if (!p.apparition || p.apparition === 'aucune') delete f.apparitionVitesse;
    if (!p.titrePerso) ['titrePolice', 'titreTaille', 'titrePoids', 'titreItalique', 'titreSouligne', 'titreCouleur'].forEach(k => { delete f[k]; });
    if (!p.textePerso) ['textePolice', 'texteTaille', 'textePoids', 'texteItalique', 'texteSouligne', 'texteCouleur', 'texteInterligne'].forEach(k => { delete f[k]; });
    const photos = !!f.survol && !!p.survol && p.survol !== 'aucune';
    const bouton = !!f.survolBouton && !!p.survolBouton && p.survolBouton !== 'aucune';
    if (!photos && !bouton) delete f.survolForce;
    if (!(p.survol === 'lueur' || p.survol === 'voile' || p.survolBouton === 'lueur')) delete f.survolCouleur;
    return f;
  };
});

// ─── FRANÇAIS ET COULEURS e-Vend ──────────────────────────────────────────────

export const FRANCAIS = {
  'header-publish': 'Publier',
  'header-undo': 'Annuler la modification',
  'header-redo': 'Rétablir',
  'header-toggle-leftsidebar': 'Afficher ou masquer les blocs',
  'header-toggle-rightsidebar': 'Afficher ou masquer les réglages',
  'header-toggle-menubar': 'Afficher ou masquer le menu',
  'action-selectparent': 'Sélectionner le parent',
  'action-drag': 'Glisser pour déplacer',
  'action-duplicate': 'Dupliquer',
  'action-delete': 'Supprimer',
  'label-page': 'Page',
  'label-component': 'Bloc',
  'outline-empty': 'Aucun bloc',
  'outline-item-collapse': 'Réduire',
  'outline-item-expand': 'Développer',
  'outline-header-title': 'Plan de la page',
  'outline-header-collapseall': 'Tout réduire',
  'outline-item-duplicate': 'Dupliquer',
  'outline-item-delete': 'Supprimer',
  'drawer-category-collapse': 'Réduire {title}',
  'drawer-category-expand': 'Développer {title}',
  'drawer-category-other': 'Autres',
  'canvas-noconfig': 'Bloc inconnu : {type}',
  'field-readonly': 'Lecture seule',
  'viewport-zoom-in': 'Agrandir',
  'viewport-zoom-out': 'Réduire',
  'viewport-zoom-auto': '{zoom} % (auto)',
  'viewport-toggle-menu': 'Choix de l’écran',
  'viewport-switch': 'Voir en format {label}',
  'viewport-switch-default': 'Changer de format',
  'plugin-blocks': 'Blocs',
  'plugin-outline': 'Plan',
  'plugin-fields': 'Réglages',
  'plugin-components': 'Blocs',
  'layout-maximize': 'agrandir',
  'layout-minimize': 'réduire',
  'loader-loading': 'chargement',
};

// Remplace le bleu de Puck par l'or d'e-Vend
export const COULEURS_EDITEUR = `:root {
  --puck-color-azure-01: #2b2210; --puck-color-azure-02: #45371a; --puck-color-azure-03: #5f4c24; --puck-color-azure-04: #7d6430;
  --puck-color-azure-05: #a8873f; --puck-color-azure-06: #c9a96e; --puck-color-azure-07: #d8c093; --puck-color-azure-08: #e6d6b6;
  --puck-color-azure-09: #f1e8d5; --puck-color-azure-10: #f6f0e3; --puck-color-azure-11: #faf6ee; --puck-color-azure-12: #fdfbf7;
}`;

export const ECRANS = [
  { width: 375, height: 'auto' as const, label: 'cellulaire', icon: 'Smartphone' as const },
  { width: 1200, height: 'auto' as const, label: 'ordinateur', icon: 'Monitor' as const },
];

// Bouton placé dans la barre de Puck : ouvre les réglages communs (nom, logo, police, couleurs)
function BoutonReglages() {
  const dispatch = usePuckPage(s => s.dispatch);
  return (
    <button type="button" style={{ ...styleBouton, whiteSpace: 'nowrap' }}
      onClick={() => dispatch({
        type: 'setUi',
        // Sur cellulaire, les réglages sont un onglet du bas ; sur ordinateur, le panneau de droite.
        ui: window.innerWidth < 638
          ? { itemSelector: null, plugin: { current: 'fields' }, leftSideBarVisible: true }
          : { itemSelector: null, rightSideBarVisible: true },
      })}>
      🎨 Page et couleurs
    </button>
  );
}

const REMPLACEMENTS = { headerActions: () => <BoutonReglages /> };

// Même forme pour comparer « enregistré » et « à l'écran »
const empreinte = (d: any) => JSON.stringify(completerPage(d));

// ─── L'ÉDITEUR ────────────────────────────────────────────────────────────────

export default function ConfigTemplatePagePerso({ vendeurId }: { vendeurId: string }) {
  const [depart, setDepart] = useState<PagePerso | null>(null);
  const [erreurChargement, setErreurChargement] = useState(false);
  const [essai, setEssai] = useState(0);
  const [etat, setEtat] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [modifie, setModifie] = useState(false);
  const [message, setMessage] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const [choisir, setChoisir] = useState<((url: string) => void) | null>(null);
  const donnees = useRef<any>(null);
  const enregistree = useRef('');
  const [aide, setAide] = useState(true);
  const [addons, setAddons] = useState<AddonsPage>(AUCUN_ADDON);
  const [formulaire, setFormulaire] = useState<any>(null);
  const [formulaireModifie, setFormulaireModifie] = useState(false);
  const [formulaireOuvert, setFormulaireOuvert] = useState(false);
  const versionFormulaire = useRef(0);

  useEffect(() => {
    let annule = false;
    fetch(`${API}/gestionnaires/${vendeurId}/options`)
      .then(r => (r.ok ? r.json() : {}))
      .then((o: any) => { if (!annule) setAddons({ reservation: !!o?.reservation_ecole, abonnement: !!o?.abonnement_ecole, sponsors: !!o?.pub_sponsor }); })
      .catch(() => {});
    return () => { annule = true; };
  }, [vendeurId]);

  const contexteSite = useMemo(() => ({ addons, formulaire, ouvrirFormulaire: () => setFormulaireOuvert(true) }), [addons, formulaire]);

  // Tant que le chargement n'a pas réussi, rien ne peut être enregistré
  // (sinon la page de départ écraserait le vrai contenu).
  useEffect(() => {
    let annule = false;
    setDepart(null);
    setErreurChargement(false);
    fetch(`${API}/studio/sites/${vendeurId}`)
      .then(async r => {
        if (r.status === 404) return null;
        if (!r.ok) throw new Error();
        return r.json();
      })
      .then(site => {
        if (annule) return;
        const page = completerPage(site?.config?.pagePerso);
        donnees.current = page;
        enregistree.current = empreinte(page);
        setFormulaire(lireFormulaire(site?.config) ?? null);
        setFormulaireModifie(false);
        setDepart(page);
        setModifie(false);
      })
      .catch(() => { if (!annule) setErreurChargement(true); });
    return () => { annule = true; };
  }, [vendeurId, essai]);

  useEffect(() => {
    if (!modifie && !formulaireModifie) return;
    const avertir = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', avertir);
    return () => window.removeEventListener('beforeunload', avertir);
  }, [modifie, formulaireModifie]);

  const outils = useMemo<OutilsPhoto>(() => ({
    envoyer: async f => {
      setMessage('');
      setEnvoi(true);   // bloque l'écran : la photo ne peut pas aboutir dans un autre bloc
      try {
        return await televerser(vendeurId, f);
      } catch (e) {
        setMessage(e instanceof Error ? e.message : 'Le téléversement a échoué.');
        return null;
      } finally {
        setEnvoi(false);
      }
    },
    mesPhotos: appliquer => setChoisir(() => appliquer),
  }), [vendeurId]);

  const surChangement = (d: Data) => {
    donnees.current = d;
    const change = empreinte(d) !== enregistree.current;
    setModifie(change);
    if (change) { setEtat('idle'); setMessage(''); }
  };

  const sauvegarder = async () => {
    const page = completerPage(donnees.current);
    if (page.content.length > MAX_BLOCS) {
      setMessage(`Maximum ${MAX_BLOCS} blocs : retirez-en ${page.content.length - MAX_BLOCS}.`);
      return;
    }
    setMessage('');
    setEtat('saving');
    const version = versionFormulaire.current;
    try {
      const res = await fetch(`${API}/studio/sites/${vendeurId}/config`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token') || ''}` },
        credentials: 'include',
        body: JSON.stringify({ config: { pagePerso: page, ...(formulaireModifie ? { formulaireVitrine: formulaire } : {}) }, template_id: 'vitrine-perso' }),
      });
      if (!res.ok) {
        const corps = await res.json().catch(() => null);
        throw new Error(res.status === 401 ? 'Votre session a expiré : reconnectez-vous.' : corps?.message || corps?.error || 'L’enregistrement a échoué.');
      }
      enregistree.current = JSON.stringify(page);
      const encore = empreinte(donnees.current) !== enregistree.current;
      setModifie(encore);
      const formulaireChange = versionFormulaire.current !== version;
      if (!formulaireChange) setFormulaireModifie(false);
      setEtat(encore || formulaireChange ? 'idle' : 'saved');
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'L’enregistrement a échoué.');
      setEtat('error');
    }
  };

  if (!depart) {
    return (
      <div style={{ padding: 40, textAlign: 'center', fontFamily: "'Inter', sans-serif", color: '#666' }}>
        {!erreurChargement ? 'Chargement de votre page…' : (
          <>
            <p>Impossible de charger votre page. Rien n’a été modifié.</p>
            <button type="button" style={styleBouton} onClick={() => setEssai(n => n + 1)}>Réessayer</button>
          </>
        )}
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 130px)', minHeight: 560, fontFamily: "'Inter', sans-serif", background: '#fff', color: '#1a1a1a' }}>
      <style>{COULEURS_EDITEUR}</style>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', padding: '8px 12px', background: '#1a1a1a', flexShrink: 0 }}>
        <span role="status" style={{ fontSize: 12, color: message ? '#fca5a5' : modifie || formulaireModifie ? '#fbbf24' : '#bbb' }}>
          {message || (modifie || formulaireModifie ? 'Modifications non enregistrées' : 'Glissez un bloc dans la page, puis cliquez dessus pour le modifier.')}
        </span>
        <button type="button" onClick={sauvegarder} disabled={etat === 'saving' || envoi}
          style={{ ...styleBouton, marginLeft: 'auto', border: 'none', color: '#fff', background: etat === 'saved' ? '#16a34a' : etat === 'error' ? '#dc2626' : '#a8873f' }}>
          {etat === 'saving' ? 'Enregistrement…' : etat === 'saved' ? '✓ Enregistré' : etat === 'error' ? '✕ Erreur, réessayer' : 'Enregistrer'}
        </button>
      </div>

      {aide && (
        <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', padding: '9px 12px', background: '#faf6ee', borderBottom: '1px solid #e6d6b6', color: '#5f4c24', fontSize: 13, lineHeight: 1.5, flexShrink: 0 }}>
          <span aria-hidden="true">💡</span>
          <span style={{ flex: 1, minWidth: 0 }}>
            <strong>Comment faire :</strong> glissez un bloc de la liste <strong>« Blocs »</strong> (à gauche) dans la page, à l’endroit où vous le voulez. Cliquez ensuite sur le bloc pour le modifier. Sur cellulaire : onglet « Blocs » en bas, puis glissez la poignée ⠿.
          </span>
          <button type="button" aria-label="Fermer l’aide" onClick={() => setAide(false)} style={{ ...styleBouton, border: 'none', background: 'transparent', padding: '0 6px' }}>✕</button>
        </div>
      )}

      <div style={{ flex: 1, minHeight: 0, overflow: 'hidden' }}>
        <OutilsContext.Provider value={outils}>
          <SiteContext.Provider value={contexteSite}>
            <Puck config={CONFIG} data={depart as any} onChange={surChangement} dictionary={FRANCAIS} viewports={ECRANS}
              overrides={REMPLACEMENTS} headerTitle="Ma page personnalisée" height="100%" />
          </SiteContext.Provider>
        </OutilsContext.Provider>
      </div>

      {formulaireOuvert && (
        <div onClick={() => setFormulaireOuvert(false)} style={{ position: 'fixed', inset: 0, zIndex: 3000, background: 'rgba(0,0,0,.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 12 }}>
          <div role="dialog" aria-modal="true" aria-label="Formulaire de contact" onClick={e => e.stopPropagation()} style={{ background: '#fff', borderRadius: 14, width: '100%', maxWidth: 520, maxHeight: '88vh', display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', borderBottom: '1px solid #eee' }}>
              <strong>Formulaire de contact</strong>
              <button type="button" style={styleBouton} onClick={() => setFormulaireOuvert(false)}>Terminé</button>
            </div>
            <div style={{ padding: 16, overflowY: 'auto' }}>
              <OngletFormulaireContact cle="pagePerso" valeur={completerFormulaire(formulaire)}
                onChange={v => { versionFormulaire.current += 1; setFormulaire(v); setFormulaireModifie(true); setEtat('idle'); setMessage(''); }} />
              <p style={{ fontSize: 12, color: '#888' }}>Fermez, puis cliquez sur « Enregistrer ».</p>
            </div>
          </div>
        </div>
      )}

      {envoi && (
        <div role="alert" style={{ position: 'fixed', inset: 0, zIndex: 3100, background: 'rgba(0,0,0,.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 16, fontWeight: 700 }}>
          Envoi de la photo…
        </div>
      )}
      {choisir && (
        <OutilsContext.Provider value={outils}>
          <ModalePhotos gestionnaireId={vendeurId} onFermer={() => setChoisir(null)} onChoisir={url => { choisir(url); setChoisir(null); }} />
        </OutilsContext.Provider>
      )}
    </div>
  );
}