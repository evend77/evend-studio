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
import { lienWeb, useLargeur, voile } from '../../templates/communVitrine';
import { adressePolice, BLOCS_DEFAUT, completerPage, policeCSS, REGLAGES_DEFAUT } from '../../templates/pagePersoCommun';
import type { PagePerso, PhotoGalerie, ReglagesPage } from '../../templates/pagePersoCommun';
import { BlocGalerie, BlocTexteImage, BlocTitre, ContextePage } from '../../templates/BlocsPagePerso';

const API = '/api';
const MAX_BLOCS = 30;   // mêmes limites que le serveur
const MAX_PHOTOS = 12;

const usePuckPage = createUsePuck();

const OutilsContext = createContext<OutilsPhoto>({ envoyer: async () => null, mesPhotos: () => {} });

// ─── CHAMPS ───────────────────────────────────────────────────────────────────

const texte = (label: string, max: number, lignes?: number, aide?: string): any => ({
  type: 'custom',
  label,
  render: ({ value, onChange }: any) => <Champ label={label} valeur={value || ''} max={max} lignes={lignes} aide={aide} onChange={onChange} />,
});

const choix = (label: string, options: [string, string][]): any => ({
  type: 'select',
  label,
  options: options.map(([value, nom]) => ({ value, label: nom })),
});

function ChampImage({ label, valeur, onChange }: { label: string; valeur: string; onChange: (v: string) => void }) {
  const outils = useContext(OutilsContext);
  return <ChampPhoto label={label} valeur={valeur} onChange={onChange} outils={outils} />;
}

const photo = (label: string): any => ({
  type: 'custom',
  label,
  render: ({ value, onChange }: any) => <ChampImage label={label} valeur={value || ''} onChange={onChange} />,
});

function ChampLien({ valeur, onChange }: { valeur: string; onChange: (v: string) => void }) {
  const invalide = !!valeur.trim() && (!lienWeb(valeur) || /[\s"'<>\\`]/.test(valeur.trim()));
  return (
    <div>
      <Champ label="Lien du bouton" valeur={valeur} max={1000} placeholder="monsite.ca/page" onChange={onChange} />
      {invalide
        ? <p role="alert" style={{ fontSize: 12, color: '#dc2626', margin: '-6px 0 0' }}>Adresse non valide : le bouton ne sera pas affiché.</p>
        : <p style={{ fontSize: 11, color: '#888', margin: '-6px 0 0' }}>Adresse web seulement. Le bouton apparaît avec un texte et un lien.</p>}
    </div>
  );
}

function ChampCouleur({ label, valeur, defaut, onChange }: { label: string; valeur: string; defaut: string; onChange: (v: string) => void }) {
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
  render: ({ value, onChange }: any) => <ChampCouleur label={label} valeur={value || ''} defaut={REGLAGES_DEFAUT[cle]} onChange={onChange} />,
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

// ─── APERÇU DE LA PAGE ────────────────────────────────────────────────────────

function ApercuPage({ reglages: r, children }: { reglages: ReglagesPage; children: React.ReactNode }) {
  const { racine, largeur } = useLargeur();
  const mobile = largeur <= 768;
  const content = usePuckPage(s => s.appState.data.content) as any[];
  const liens = content.filter(b => b.type !== 'Titre' && b.props.titre).slice(0, 5);
  return (
    <div ref={racine} className="pp" style={{ fontFamily: policeCSS(r.police), background: r.couleurFond, color: r.couleurTexte }}>
      <link rel="stylesheet" href={adressePolice(r.police)} />
      {/* Mêmes styles que le site public (TemplatePagePerso) */}
      <style>{`
        :where(.pp) *, :where(.pp) *::before, :where(.pp) *::after { margin: 0; padding: 0; box-sizing: border-box; }
        .pp .pp-btn { display: inline-block; background: ${r.couleurPrincipale}; color: ${r.couleurTexteBouton}; padding: 12px 28px; border-radius: 6px; font-size: 15px; font-weight: 600; text-decoration: none; }
        body { margin: 0; background: ${r.couleurFond}; }
        ${COULEURS_EDITEUR}
      `}</style>
      <div style={{ borderBottom: `1px solid ${voile(r.couleurPrincipale, '33')}`, padding: mobile ? '0 16px' : '0 24px', height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
        <span style={{ fontSize: 20, fontWeight: 700, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {r.logoUrl ? <img src={r.logoUrl} alt={r.nom} style={{ height: 36, maxWidth: '100%', objectFit: 'contain', verticalAlign: 'middle' }} /> : r.nom}
        </span>
        {liens.length > 0 && (mobile
          ? <span style={{ fontSize: 24 }}>☰</span>
          : <span style={{ display: 'flex', gap: 24, fontSize: 14, fontWeight: 500, minWidth: 0, overflow: 'hidden', whiteSpace: 'nowrap' }}>{liens.map(b => <span key={b.props.id}>{b.props.titre}</span>)}</span>
        )}
      </div>
      <ContextePage.Provider value={{ reglages: r, mobile, edition: true }}>
        <div style={{ minHeight: 240 }}>{children}</div>
      </ContextePage.Provider>
      <div style={{ padding: '20px 16px', background: r.couleurSecondaire, textAlign: 'center', fontSize: 12, color: '#999' }}>
        Pied de page automatique : infolettre et politiques
      </div>
    </div>
  );
}

// ─── CONFIGURATION DE PUCK : les blocs permis ─────────────────────────────────

const CONFIG: Config<any> = {
  root: {
    fields: {
      nom: texte('Nom de l’entreprise', 100),
      logoUrl: photo('Logo (facultatif)'),
      police: choix('Police', [['moderne', 'Moderne'], ['classique', 'Classique'], ['manuscrite', 'Manuscrite']]),
      couleurPrincipale: couleur('Couleur principale (accents, boutons)', 'couleurPrincipale'),
      couleurSecondaire: couleur('Couleur du pied de page', 'couleurSecondaire'),
      couleurFond: couleur('Couleur du fond', 'couleurFond'),
      couleurTexte: couleur('Couleur du texte', 'couleurTexte'),
      couleurTexteBouton: couleur('Texte des boutons', 'couleurTexteBouton'),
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
      },
      defaultProps: BLOCS_DEFAUT.Titre,
      render: (props: any) => <BlocTitre {...props} />,
    },
    TexteImage: {
      label: 'Texte et image',
      fields: {
        titre: texte('Titre (aussi affiché dans le menu)', 150),
        texte: texte('Texte', 3000, 7),
        photoUrl: photo('Photo'),
        photoAlt: texte('Description de la photo (accessibilité)', 150),
        position: choix('Photo placée', [['droite', 'À droite'], ['gauche', 'À gauche']]),
        boutonTexte: texte('Texte du bouton', 40),
        boutonLien: { type: 'custom', label: 'Lien du bouton', render: ({ value, onChange }: any) => <ChampLien valeur={value || ''} onChange={onChange} /> },
      },
      defaultProps: BLOCS_DEFAUT.TexteImage,
      render: (props: any) => <BlocTexteImage {...props} />,
    },
    Galerie: {
      label: 'Galerie',
      fields: {
        titre: texte('Titre (aussi affiché dans le menu)', 150),
        photos: { type: 'custom', label: 'Photos', render: ({ value, onChange }: any) => <ChampGalerie photos={value || []} onChange={onChange} /> },
      },
      defaultProps: BLOCS_DEFAUT.Galerie,
      render: (props: any) => <BlocGalerie {...props} />,
    },
  },
};

// ─── FRANÇAIS ET COULEURS e-Vend ──────────────────────────────────────────────

const FRANCAIS = {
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
const COULEURS_EDITEUR = `:root {
  --puck-color-azure-01: #2b2210; --puck-color-azure-02: #45371a; --puck-color-azure-03: #5f4c24; --puck-color-azure-04: #7d6430;
  --puck-color-azure-05: #a8873f; --puck-color-azure-06: #c9a96e; --puck-color-azure-07: #d8c093; --puck-color-azure-08: #e6d6b6;
  --puck-color-azure-09: #f1e8d5; --puck-color-azure-10: #f6f0e3; --puck-color-azure-11: #faf6ee; --puck-color-azure-12: #fdfbf7;
}`;

const ECRANS = [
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
        setDepart(page);
        setModifie(false);
      })
      .catch(() => { if (!annule) setErreurChargement(true); });
    return () => { annule = true; };
  }, [vendeurId, essai]);

  useEffect(() => {
    if (!modifie) return;
    const avertir = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', avertir);
    return () => window.removeEventListener('beforeunload', avertir);
  }, [modifie]);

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
    try {
      const res = await fetch(`${API}/studio/sites/${vendeurId}/config`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token') || ''}` },
        credentials: 'include',
        body: JSON.stringify({ config: { pagePerso: page }, template_id: 'vitrine-perso' }),
      });
      if (!res.ok) {
        const corps = await res.json().catch(() => null);
        throw new Error(res.status === 401 ? 'Votre session a expiré : reconnectez-vous.' : corps?.message || corps?.error || 'L’enregistrement a échoué.');
      }
      enregistree.current = JSON.stringify(page);
      const encore = empreinte(donnees.current) !== enregistree.current;
      setModifie(encore);
      setEtat(encore ? 'idle' : 'saved');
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
        <span role="status" style={{ fontSize: 12, color: message ? '#fca5a5' : modifie ? '#fbbf24' : '#bbb' }}>
          {message || (modifie ? 'Modifications non enregistrées' : 'Glissez un bloc dans la page, puis cliquez dessus pour le modifier.')}
        </span>
        <button type="button" onClick={sauvegarder} disabled={etat === 'saving' || envoi}
          style={{ ...styleBouton, marginLeft: 'auto', border: 'none', color: '#fff', background: etat === 'saved' ? '#16a34a' : etat === 'error' ? '#dc2626' : '#a8873f' }}>
          {etat === 'saving' ? 'Enregistrement…' : etat === 'saved' ? '✓ Enregistré' : etat === 'error' ? '✕ Erreur, réessayer' : 'Enregistrer'}
        </button>
      </div>

      <div style={{ flex: 1, minHeight: 0, overflow: 'hidden' }}>
        <OutilsContext.Provider value={outils}>
          <Puck config={CONFIG} data={depart as any} onChange={surChangement} dictionary={FRANCAIS} viewports={ECRANS}
            overrides={REMPLACEMENTS} headerTitle="Ma page personnalisée" height="100%" />
        </OutilsContext.Provider>
      </div>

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