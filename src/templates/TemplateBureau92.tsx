// src/templates/TemplateBureau92.tsx
// e-Vend Studio — Template « Bureau 92 » (vitrine-bureau92)
// Un site présenté comme un bureau d'ordinateur du début des années 90 : icônes,
// fenêtres qu'on déplace, barre de menu, écran de démarrage. Pensé pour une agence
// qui fait des sites web. Dessins et couleurs originaux. Adapté au téléphone.
// Add-ons branchés ici : Contact, Pub sponsor, « Cacher Propulsé par », Infolettre.

import { useEffect, useRef, useState } from 'react';
import AddonContactVitrine from '../addons/contact/AddonContactVitrine';
import AddonPubSponsor from '../addons/pub-sponsor/AddonPubSponsor';
import AddonsReservationVitrine, { PropsReservationVitrine } from '../addons/vitrine/AddonsReservationVitrine';
import BoutiqueInfolettre from '../components/BoutiqueInfolettre';
import { completer, lienWeb, texteSur, useCacherBadge, useLargeur } from './communVitrine';

// ─── TYPES ────────────────────────────────────────────────────────────────────

export interface ProgrammeBureau { nom: string; desc: string; }
export interface ProjetBureau { nom: string; desc: string; annee: string; photo: string; url: string; }
export interface ForfaitBureau { nom: string; prix: string; details: string; vedette: boolean; }
export type FenetreBureau = 'accueil' | 'programmes' | 'projets' | 'forfaits' | 'apropos' | 'contact' | 'reserver' | 'abonnements';

export interface ConfigBureau92 {
  nom: string;
  nomSysteme: string;
  titreAccueil: string;
  accueil: string;
  boutonAccueil: string;
  titreProgrammes: string;
  programmes: ProgrammeBureau[];
  titreProjets: string;
  projets: ProjetBureau[];
  titreForfaits: string;
  forfaits: ForfaitBureau[];
  noteForfaits: string;
  titreApropos: string;
  apropos: string;
  titreContact: string;
  texteContact: string;
  telephone: string;
  courriel: string;
  adresse: string;
  couleurBureau: string;
  couleurFenetre: string;
  couleurBarre: string;
  couleurAccent: string;
  trame: boolean;
  demarrage: boolean;
  sections: Record<Exclude<FenetreBureau, 'accueil' | 'reserver' | 'abonnements'>, boolean>;
}

// ─── CONTENU PAR DÉFAUT (démo, agence fictive) ────────────────────────────────

export const CONFIG_BUREAU92_DEFAUT: ConfigBureau92 = {
  nom: 'Atelier Pixel',
  nomSysteme: 'PixelOS',
  titreAccueil: 'Bienvenue',
  accueil: 'Nous fabriquons des sites web clairs, rapides et faciles à gérer.\n\nDouble-clic non requis : un seul clic sur une icône suffit.',
  boutonAccueil: 'Démarrer un projet',
  titreProgrammes: 'Programmes',
  programmes: [
    { nom: 'Site vitrine', desc: 'Votre commerce présenté simplement, sur ordinateur et sur téléphone.' },
    { nom: 'Boutique en ligne', desc: 'Vos produits, votre panier et vos paiements.' },
    { nom: 'Hébergement', desc: 'On garde votre site en ligne et à jour.' },
    { nom: 'Identité visuelle', desc: 'Logo, couleurs et images qui vous ressemblent.' },
  ],
  titreProjets: 'Réalisations',
  projets: [
    { nom: 'Boulangerie', desc: 'Exemple de projet : menu du jour et heures d’ouverture.', annee: '2026', photo: '', url: '' },
    { nom: 'Garage', desc: 'Exemple de projet : services et demande de rendez-vous.', annee: '2026', photo: '', url: '' },
    { nom: 'Fleuriste', desc: 'Exemple de projet : boutique en ligne et cueillette.', annee: '2025', photo: '', url: '' },
  ],
  titreForfaits: 'Installation',
  forfaits: [
    { nom: 'Base', prix: '499 $', details: 'Une page\nFormulaire de contact\nVersion téléphone', vedette: false },
    { nom: 'Pro', prix: '999 $', details: 'Jusqu’à 5 pages\nGalerie photos\nFormulaire de contact\nVersion téléphone', vedette: true },
    { nom: 'Complet', prix: '1 999 $', details: 'Boutique en ligne\nPaiements\nFormation\nAccompagnement au lancement', vedette: false },
  ],
  noteForfaits: 'Prix d’exemple, avant taxes.',
  titreApropos: 'À propos',
  apropos: 'LISEZ-MOI.TXT\n\nAtelier Pixel, c’est une petite équipe qui aime le travail bien fait.\n\nOn parle français, pas jargon.\nOn répond à nos messages.\nOn vous montre le site avant de le mettre en ligne.',
  titreContact: 'Nous écrire',
  texteContact: 'Parlez-nous de votre projet.',
  telephone: '',
  courriel: '',
  adresse: '',
  couleurBureau: '#5b6b8c',
  couleurFenetre: '#d9d5cc',
  couleurBarre: '#46286e',
  couleurAccent: '#e2a600',
  trame: true,
  demarrage: true,
  sections: { programmes: true, projets: true, forfaits: true, apropos: true, contact: true },
};

export const completerBureau92 = (c: any): ConfigBureau92 => completer(CONFIG_BUREAU92_DEFAUT, c);

const POLICE = "Tahoma, 'DejaVu Sans', Verdana, sans-serif";
const MONO = "'Courier New', Courier, monospace";
const RELIEF = 'border-width: 2px; border-style: solid; border-color: #ffffff #4a4a4a #4a4a4a #ffffff';
const CREUX = 'border-width: 2px; border-style: solid; border-color: #4a4a4a #ffffff #ffffff #4a4a4a';

// ─── ICÔNES (dessins originaux) ───────────────────────────────────────────────

function Icone({ nom, taille = 40 }: { nom: FenetreBureau | 'dossier'; taille?: number }) {
  const n = '#1c1c1c';
  const dessins: Record<string, React.ReactNode> = {
    accueil: <><path d="M3 15 16 4l13 11v14H3z" fill="#f4e9c8" stroke={n} /><path d="M2 15 16 3l14 12" fill="none" stroke="#b23a48" strokeWidth="3" /><rect x="13" y="19" width="7" height="10" fill="#46286e" /></>,
    programmes: <><rect x="3" y="3" width="12" height="12" fill="#e2a600" stroke={n} /><rect x="18" y="6" width="11" height="11" fill="#2f8f83" stroke={n} /><rect x="6" y="18" width="11" height="11" fill="#b23a48" stroke={n} /><rect x="20" y="20" width="9" height="9" fill="#f4f1ea" stroke={n} /></>,
    projets: <><path d="M2 8h11l3 3h14v18H2z" fill="#c98f00" stroke={n} /><path d="M2 14h28v15H2z" fill="#f2c14e" stroke={n} /></>,
    forfaits: <><rect x="3" y="8" width="26" height="20" fill="#b98b5e" stroke={n} /><rect x="3" y="8" width="26" height="6" fill="#d3a877" stroke={n} /><rect x="13" y="8" width="6" height="20" fill="#f4e9c8" stroke={n} /><path d="M16 8c-9-9-9 3 0 0 9-9 9 3 0 0" fill="none" stroke="#b23a48" strokeWidth="2" /></>,
    apropos: <><path d="M6 2h15l6 6v22H6z" fill="#fff" stroke={n} /><path d="M21 2v6h6" fill="#d9d5cc" stroke={n} /><path d="M10 13h13M10 17h13M10 21h13M10 25h8" stroke="#46286e" strokeWidth="1.5" /></>,
    contact: <><rect x="2" y="7" width="28" height="19" fill="#fff" stroke={n} /><path d="m2 7 14 12L30 7" fill="none" stroke={n} /><rect x="22" y="19" width="5" height="4" fill="#b23a48" /></>,
  };
  dessins.dossier = dessins.projets;
  return <svg width={taille} height={taille} viewBox="0 0 32 32" shapeRendering="crispEdges" aria-hidden="true" style={{ display: 'block', margin: '0 auto' }}>{dessins[nom]}</svg>;
}

const heure = () => new Date().toLocaleTimeString('fr-CA', { hour: '2-digit', minute: '2-digit' });

// ─── COMPOSANT ────────────────────────────────────────────────────────────────

interface Props extends PropsReservationVitrine {
  config?: Partial<ConfigBureau92>;
  vendeurId?: number;
  pubActive?: boolean;
  isPreview?: boolean;
}

export default function TemplateBureau92({ config: partiel, vendeurId, pubActive, isPreview, siteId, reservationActive, abonnementActif }: Props) {
  const c = completerBureau92(partiel);
  const { racine, largeur } = useLargeur();
  const mobile = largeur < 760;
  // Avec Réserver / Abonnements, le menu a deux entrées de plus : il se replie plus tôt
  const menuReduit = mobile || ((!!reservationActive || !!abonnementActif) && largeur < 960);
  const cacherBadge = useCacherBadge(vendeurId);
  const bureau = useRef<HTMLDivElement>(null);

  // Fenêtres ouvertes : la dernière de « ordre » est au premier plan
  const [ordre, setOrdre] = useState<FenetreBureau[]>(['accueil']);
  const [positions, setPositions] = useState<Partial<Record<FenetreBureau, { x: number; y: number }>>>({});
  const [menuOuvert, setMenuOuvert] = useState(false);
  const [projet, setProjet] = useState(0);
  const [forfait, setForfait] = useState<number | null>(null);
  const [horloge, setHorloge] = useState(heure);
  const [demarre, setDemarre] = useState(() => !isPreview && c.demarrage);

  const noms: Record<FenetreBureau, string> = {
    accueil: c.titreAccueil, programmes: c.titreProgrammes, projets: c.titreProjets,
    forfaits: c.titreForfaits, apropos: c.titreApropos, contact: c.titreContact, reserver: 'Réserver', abonnements: 'Abonnements',
  };
  const programmes = c.programmes.filter(p => p.nom);
  const projets = c.projets.filter(p => p.nom);
  const forfaits = c.forfaits.filter(f => f.nom);
  const visible: Record<FenetreBureau, boolean> = {
    accueil: true,
    programmes: c.sections.programmes && programmes.length > 0,
    projets: c.sections.projets && projets.length > 0,
    forfaits: c.sections.forfaits && forfaits.length > 0,
    apropos: c.sections.apropos && !!c.apropos.trim(),
    reserver: !!reservationActive && !!siteId,
    abonnements: !!abonnementActif && !!siteId,
    contact: c.sections.contact,
  };
  const toutes = (Object.keys(visible) as FenetreBureau[]).filter(id => visible[id]);
  const ouvertes = ordre.filter(id => visible[id]);
  const dessus = ouvertes[ouvertes.length - 1];

  const ouvrir = (id: FenetreBureau) => { setMenuOuvert(false); setOrdre(o => [...o.filter(x => x !== id), id]); };
  const fermer = (id: FenetreBureau) => setOrdre(o => o.filter(x => x !== id));

  useEffect(() => {
    const t = setInterval(() => setHorloge(heure()), 20000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (!demarre) return;
    const reduit = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const t = setTimeout(() => setDemarre(false), reduit ? 0 : 2200);
    return () => clearTimeout(t);
  }, [demarre]);

  useEffect(() => {
    const clavier = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setDemarre(false);
      if (menuOuvert) setMenuOuvert(false);
      else if (!isPreview && dessus && !(e.target as HTMLElement)?.closest?.('input, textarea')) fermer(dessus);
    };
    window.addEventListener('keydown', clavier);
    return () => window.removeEventListener('keydown', clavier);
  }, [menuOuvert, dessus, isPreview]);

  // Position d'une fenêtre sur ordinateur (en cascade tant qu'on ne l'a pas déplacée)
  const position = (id: FenetreBureau) => {
    const i = toutes.indexOf(id);
    return positions[id] || { x: 136 + i * 26, y: 14 + i * 16 };
  };
  const largeurFenetre = Math.max(320, Math.min(640, largeur - 320));

  const deplacer = (id: FenetreBureau, e: React.PointerEvent<HTMLDivElement>) => {
    if (mobile || (e.target as HTMLElement).closest('button')) return;
    const zone = bureau.current;
    if (!zone) return;
    e.preventDefault();
    const depart = position(id);
    const x0 = e.clientX, y0 = e.clientY;
    const bouger = (ev: PointerEvent) => {
      const x = Math.min(Math.max(0, depart.x + ev.clientX - x0), Math.max(0, zone.clientWidth - 90));
      const y = Math.min(Math.max(0, depart.y + ev.clientY - y0), Math.max(0, zone.clientHeight - 40));
      setPositions(p => ({ ...p, [id]: { x, y } }));
    };
    const lacher = () => { window.removeEventListener('pointermove', bouger); window.removeEventListener('pointerup', lacher); window.removeEventListener('pointercancel', lacher); };
    window.addEventListener('pointermove', bouger);
    window.addEventListener('pointerup', lacher);
    window.addEventListener('pointercancel', lacher);
  };

  const p = projets[Math.min(projet, projets.length - 1)];
  const adresse = c.adresse.trim();

  const contenu: Record<FenetreBureau, () => React.ReactNode> = {
    accueil: () => (
      <>
        <h1 style={{ margin: '0 0 10px', fontSize: mobile ? 30 : 38, color: c.couleurBarre, lineHeight: 1.1 }}>{c.nom}</h1>
        <p style={{ margin: '0 0 16px', fontSize: 15, lineHeight: 1.6, whiteSpace: 'pre-line' }}>{c.accueil}</p>
        {visible.contact && c.boutonAccueil && <button type="button" className="b92-btn b92-principal" onClick={() => ouvrir('contact')}>{c.boutonAccueil}</button>}
        {pubActive && !!vendeurId && (
          <div style={{ marginTop: 18 }}>
            <AddonPubSponsor
              theme={{ primary: c.couleurBarre, bg: c.couleurFenetre, cardBg: '#ffffff', border: '#8a8a8a', text: '#111111', textDim: '#444444', fontTitre: POLICE, fontTexte: POLICE }}
              data={{ siteId: vendeurId, gestionnaireId: vendeurId, pubActive, categorieSite: 'general', titreLabel: 'Nos partenaires' }}
            />
          </div>
        )}
      </>
    ),
    reserver: () => (
      <AddonsReservationVitrine siteId={siteId} reservationActive={reservationActive} idReservation="b92-reserver" idAbonnement="b92-abonnements"
        theme={{ primary: c.couleurBarre, bg: c.couleurFenetre, cardBg: '#ffffff', border: '#8a8a8a', text: '#111111', textDim: '#444444', fontTitre: POLICE, fontTexte: POLICE }} />
    ),
    abonnements: () => (
      <AddonsReservationVitrine siteId={siteId} abonnementActif={abonnementActif} idReservation="b92-reserver" idAbonnement="b92-abonnements"
        theme={{ primary: c.couleurBarre, bg: c.couleurFenetre, cardBg: '#ffffff', border: '#8a8a8a', text: '#111111', textDim: '#444444', fontTitre: POLICE, fontTexte: POLICE }} />
    ),
    programmes: () => (
      <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 10 }}>
        {programmes.map((x, i) => (
          <li key={i} className="b92-blanc" style={{ padding: 12, display: 'flex', gap: 10 }}>
            <span style={{ flexShrink: 0 }}><Icone nom={(['programmes', 'forfaits', 'accueil', 'apropos'] as const)[i % 4]} taille={32} /></span>
            <span style={{ minWidth: 0 }}>
              <strong style={{ display: 'block', fontSize: 14 }}>{x.nom}</strong>
              <span style={{ display: 'block', fontSize: 13, marginTop: 4, lineHeight: 1.5 }}>{x.desc}</span>
            </span>
          </li>
        ))}
      </ul>
    ),
    projets: () => p && (
      <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : '160px minmax(0, 1fr)', gap: 10 }}>
        <div className="b92-blanc" style={{ padding: 4, display: mobile ? 'flex' : 'block', flexWrap: 'wrap' }}>
          {projets.map((x, i) => (
            <button key={i} type="button" className="b92-ligne" aria-pressed={x === p} onClick={() => setProjet(i)} style={{ width: mobile ? 'auto' : '100%' }}>
              <span style={{ flexShrink: 0 }}><Icone nom="dossier" taille={18} /></span>{x.nom}
            </button>
          ))}
        </div>
        <div className="b92-blanc" style={{ padding: 12 }}>
          {p.photo
            ? <img src={p.photo} alt={p.nom} style={{ display: 'block', width: '100%', aspectRatio: '16 / 10', objectFit: 'cover' }} />
            : (
              <div aria-hidden="true" style={{ aspectRatio: '16 / 10', border: '1px solid #777', display: 'flex', flexDirection: 'column', background: '#f2efe9' }}>
                <div style={{ background: c.couleurBarre, height: '13%' }} />
                <div style={{ background: c.couleurAccent, height: '34%', margin: '4% 5% 0' }} />
                <div style={{ display: 'flex', gap: '4%', margin: '4% 5%', flex: 1 }}>{[0, 1, 2].map(k => <div key={k} style={{ flex: 1, background: '#cfcabf' }} />)}</div>
              </div>
            )}
          <h3 style={{ margin: '12px 0 4px', fontSize: 16 }}>{p.nom}{p.annee && <span style={{ fontWeight: 400, color: '#555' }}> — {p.annee}</span>}</h3>
          <p style={{ margin: 0, fontSize: 13, lineHeight: 1.5 }}>{p.desc}</p>
          {lienWeb(p.url) && <p style={{ margin: '10px 0 0' }}><a className="b92-btn" href={lienWeb(p.url)} target="_blank" rel="noopener noreferrer">Voir le site</a></p>}
        </div>
      </div>
    ),
    forfaits: () => {
      const choisi = forfait ?? Math.max(0, forfaits.findIndex(f => f.vedette));
      return (
        <>
          <p style={{ margin: '0 0 10px', fontSize: 14 }}>Choisissez le type d’installation :</p>
          <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : `repeat(${Math.min(3, forfaits.length)}, minmax(0, 1fr))`, gap: 10 }}>
            {forfaits.map((f, i) => (
              <button key={i} type="button" className="b92-blanc b92-forfait" aria-pressed={i === choisi} onClick={() => setForfait(i)}>
                <span style={{ display: 'flex', gap: 8, alignItems: 'center', fontWeight: 700, fontSize: 15 }}>
                  <span aria-hidden="true" style={{ width: 13, height: 13, borderRadius: '50%', border: '1px solid #333', background: i === choisi ? 'radial-gradient(circle, #111 0 3px, #fff 4px)' : '#fff', flexShrink: 0 }} />
                  {f.nom}{f.vedette && <span style={{ marginLeft: 'auto', background: c.couleurAccent, color: texteSur(c.couleurAccent), fontSize: 10, padding: '2px 5px' }}>Populaire</span>}
                </span>
                {f.prix && <span style={{ display: 'block', fontSize: 22, fontWeight: 700, color: c.couleurBarre, margin: '8px 0' }}>{f.prix}</span>}
                <span style={{ display: 'block', fontSize: 13, lineHeight: 1.7 }}>
                  {f.details.split('\n').filter(l => l.trim()).map((l, k) => <span key={k} style={{ display: 'block' }}>✓ {l}</span>)}
                </span>
              </button>
            ))}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginTop: 12 }}>
            <span style={{ fontSize: 12 }}>{c.noteForfaits}</span>
            {visible.contact && <button type="button" className="b92-btn b92-principal" onClick={() => ouvrir('contact')}>Suivant ›</button>}
          </div>
        </>
      );
    },
    apropos: () => <div className="b92-blanc" style={{ padding: 14, fontFamily: MONO, fontSize: 14, lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>{c.apropos}</div>,
    contact: () => (
      <>
        {c.texteContact && <p style={{ margin: '0 0 8px', fontSize: 14 }}>{c.texteContact}</p>}
        {(c.telephone || c.courriel || adresse) && (
          <p style={{ margin: '0 0 12px', fontSize: 13, lineHeight: 1.8 }}>
            {c.telephone && <>☎ <a href={`tel:${c.telephone.replace(/[^\d+]/g, '')}`}>{c.telephone}</a><br /></>}
            {c.courriel && <>✉ <a href={`mailto:${c.courriel}`}>{c.courriel}</a><br /></>}
            {adresse && <>⌂ <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(adresse)}`} target="_blank" rel="noopener noreferrer">{adresse}</a></>}
          </p>
        )}
        <div className="b92-contact">
          <AddonContactVitrine
            isMobile={mobile}
            theme={{ primary: c.couleurBarre, bg: 'transparent', text: '#111111', textDim: '#333333', border: '#8a8a8a', fontTitre: POLICE, fontTexte: POLICE, taille: 'grand' }}
            data={{
              titre: 'Votre message',
              champs: [
                { id: 'nom', type: 'text', label: 'Nom', requis: true },
                { id: 'email', type: 'email', label: 'Courriel', requis: true },
                { id: 'telephone', type: 'tel', label: 'Téléphone' },
                { id: 'sujet', type: 'text', label: 'Sujet' },
                { id: 'message', type: 'textarea', label: 'Message', requis: true, largeurPleine: true },
              ],
              boutonTexte: 'OK — Envoyer',
              messageSuccesTitre: 'Message envoyé',
              messageSuccesTexte: 'Opération terminée. Nous vous répondons dès que possible.',
              endpoint: '/api/vitrines-contact',
              vendeurId: vendeurId || 0,
              templateId: 'vitrine-bureau92',
            }}
          />
        </div>
        {!!vendeurId && (
          <div style={{ maxWidth: 900, margin: '0 auto', textAlign: 'left' }}>
            <BoutiqueInfolettre gestionnaireId={vendeurId} couleur={c.couleurBarre}
              theme={{ titre: '#111111', doux: '#333333', bord: '#8a8a8a', champFond: '#ffffff', champBord: '#8a8a8a', champTexte: '#111111', boutonTexte: texteSur(c.couleurBarre), erreur: '#b91c1c' }} />
          </div>
        )}
        <div style={{ textAlign: 'right', marginTop: 8 }}><button type="button" className="b92-btn" onClick={() => fermer('contact')}>Annuler</button></div>
      </>
    ),
  };

  const trame = 'repeating-conic-gradient(rgba(255,255,255,.09) 0 25%, transparent 0 50%)';

  return (
    <div ref={racine} className="b92" style={{ position: 'relative', display: 'flex', flexDirection: 'column', height: isPreview ? 660 : '100dvh', minHeight: 480, overflow: 'hidden', background: c.couleurBureau, color: '#111', fontFamily: POLICE, overflowWrap: 'break-word' }}>
      <style>{`
        .b92 *, .b92 *::before, .b92 *::after { box-sizing: border-box; }
        .b92 a { color: #1b1b8f; }
        .b92-barre-outils { background: ${c.couleurFenetre}; ${RELIEF}; }
        .b92 button.b92-menu { background: none; border: none; padding: 6px 10px; font: 13px ${POLICE}; color: #111; cursor: pointer; }
        .b92 button.b92-menu:hover, .b92 button.b92-menu:focus-visible { background: ${c.couleurBarre}; color: ${texteSur(c.couleurBarre)}; }
        .b92 a.b92-btn, .b92 button.b92-btn { display: inline-block; background: ${c.couleurFenetre}; color: #111; ${RELIEF}; padding: 8px 18px; font: 14px ${POLICE}; text-decoration: none; cursor: pointer; }
        .b92 button.b92-principal { font-weight: 700; outline: 1px solid #111; }
        .b92 .b92-btn:active { border-color: #4a4a4a #ffffff #ffffff #4a4a4a; }
        .b92-blanc { background: #fff; ${CREUX}; min-width: 0; }
        .b92 button.b92-icone { width: 108px; max-width: 100%; background: none; border: 1px dotted transparent; padding: 8px 4px; cursor: pointer; font: 12px ${POLICE}; color: ${texteSur(c.couleurBureau)}; }
        .b92 button.b92-icone span { display: inline-block; margin-top: 5px; padding: 1px 4px; }
        .b92 button.b92-icone:hover span, .b92 button.b92-icone:focus-visible span { background: ${c.couleurBarre}; color: ${texteSur(c.couleurBarre)}; }
        .b92 button.b92-ligne { display: flex; gap: 7px; align-items: center; background: none; border: none; padding: 7px 8px; font: 13px ${POLICE}; color: #111; text-align: left; cursor: pointer; }
        .b92 button.b92-ligne[aria-pressed="true"] { background: ${c.couleurBarre}; color: ${texteSur(c.couleurBarre)}; }
        .b92 button.b92-forfait { display: block; text-align: left; padding: 12px; font-family: ${POLICE}; color: #111; cursor: pointer; }
        .b92 button.b92-forfait[aria-pressed="true"] { outline: 3px solid ${c.couleurAccent}; }
        .b92-contact .evend-addon-contact > div { padding: 0 !important; border: none !important; }
        .b92-contact .evend-addon-contact .ea-inp { background: #fff !important; color: #111 !important; ${CREUX} !important; border-radius: 0 !important; font-family: ${POLICE}; font-size: 16px; }
        .b92-contact .evend-addon-contact .ea-btn { background: ${c.couleurFenetre} !important; color: #111 !important; ${RELIEF} !important; outline: 1px solid #111; border-radius: 0 !important; font-family: ${POLICE}; }
        .b92-progres { height: 100%; background: repeating-linear-gradient(90deg, ${c.couleurAccent} 0 10px, transparent 10px 13px); animation: b92Charge 2s linear forwards; }
        @keyframes b92Charge { from { width: 0; } to { width: 100%; } }
      `}</style>

      {/* ── BARRE DE MENU ── */}
      <div className="b92-barre-outils" style={{ display: 'flex', alignItems: 'center', gap: 4, padding: 2, flexShrink: 0, position: 'relative', zIndex: 500 }}>
        <strong style={{ padding: '4px 10px', fontSize: 13, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', minWidth: 0 }}>◆ {c.nom}</strong>
        {menuReduit
          ? <button type="button" className="b92-btn" style={{ marginLeft: 'auto', padding: '5px 14px', flexShrink: 0 }} aria-label={menuOuvert ? 'Fermer le menu' : 'Ouvrir le menu'} aria-expanded={menuOuvert} onClick={() => setMenuOuvert(o => !o)}>{menuOuvert ? '✕' : '☰'}</button>
          : <nav aria-label="Menu" style={{ display: 'flex', flexWrap: 'wrap' }}>{toutes.map(id => <button key={id} type="button" className="b92-menu" onClick={() => ouvrir(id)}>{noms[id]}</button>)}</nav>}
        {menuReduit && menuOuvert && (
          <nav aria-label="Menu" className="b92-barre-outils" style={{ position: 'absolute', top: '100%', right: 0, left: 0, display: 'flex', flexDirection: 'column' }}>
            {toutes.map(id => <button key={id} type="button" className="b92-menu" style={{ textAlign: 'left', padding: '13px 14px', fontSize: 15 }} onClick={() => ouvrir(id)}>{noms[id]}</button>)}
          </nav>
        )}
      </div>

      {/* ── BUREAU ── */}
      <div ref={bureau} style={{ position: 'relative', flex: 1, minHeight: 0, overflow: 'hidden', backgroundImage: c.trame ? trame : 'none', backgroundSize: '4px 4px' }}>
        <div style={mobile
          ? { display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', justifyItems: 'center', alignContent: 'start', gap: 10, padding: 12, height: '100%', overflowY: 'auto' }
          : { display: 'flex', flexDirection: 'column', flexWrap: 'wrap', alignContent: 'flex-start', gap: 4, padding: 10, height: '100%' }}>
          {toutes.map(id => (
            <button key={id} type="button" className="b92-icone" onClick={() => ouvrir(id)}>
              <Icone nom={id === 'reserver' ? 'programmes' : id === 'abonnements' ? 'forfaits' : id} />
              <span>{noms[id]}</span>
            </button>
          ))}
        </div>

        {toutes.filter(id => ouvertes.includes(id)).map(id => {
          const avant = id === dessus;
          const pos = position(id);
          const x = Math.max(0, Math.min(pos.x, largeur - largeurFenetre - 8));
          return (
            <section key={id} aria-label={noms[id]} onPointerDown={() => { if (!avant) ouvrir(id); }}
              style={{
                position: 'absolute', zIndex: 10 + ouvertes.indexOf(id), flexDirection: 'column',
                display: mobile && !avant ? 'none' : 'flex',
                ...(mobile ? { inset: 4 } : { left: x, top: pos.y, width: largeurFenetre, maxHeight: `calc(100% - ${pos.y + 8}px)` }),
                background: c.couleurFenetre, padding: 3, border: '1px solid #111', boxShadow: '4px 4px 0 rgba(0,0,0,.28)',
              }}>
              <div onPointerDown={e => deplacer(id, e)} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '4px 4px 4px 8px', background: avant ? c.couleurBarre : '#8d8a84', color: avant ? texteSur(c.couleurBarre) : '#fff', cursor: mobile ? 'default' : 'move', touchAction: mobile ? 'auto' : 'none', userSelect: 'none', flexShrink: 0 }}>
                <h2 style={{ margin: 0, fontSize: 13, flex: 1, minWidth: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{noms[id]}</h2>
                <button type="button" className="b92-btn" aria-label={`Fermer ${noms[id]}`} onClick={e => { e.stopPropagation(); fermer(id); }} onPointerDown={e => e.stopPropagation()} style={{ padding: mobile ? '3px 12px' : '0 6px', fontSize: 13, lineHeight: '18px', flexShrink: 0 }}>✕</button>
              </div>
              <div style={{ overflowY: 'auto', padding: mobile ? 12 : 16, minHeight: 0 }}>{contenu[id]()}</div>
            </section>
          );
        })}
      </div>

      {/* ── BARRE DU BAS ── */}
      <footer className="b92-barre-outils" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, padding: '4px 8px', fontSize: 11, flexShrink: 0 }}>
        <span style={{ whiteSpace: 'nowrap' }}>{c.nomSysteme}</span>
        <span style={{ textAlign: 'center', minWidth: 0 }}>© {new Date().getFullYear()} {c.nom}{!cacherBadge && <> · Propulsé par <strong>e-Vend Studio</strong></>}</span>
        <span style={{ whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>{horloge}</span>
      </footer>

      {/* ── ÉCRAN DE DÉMARRAGE ── */}
      {demarre && (
        <div style={{ position: 'absolute', inset: 0, zIndex: 1000, background: '#101018', color: '#f2efe9', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18, padding: 20, textAlign: 'center', fontFamily: MONO }}>
          <p style={{ margin: 0, fontSize: 30, fontWeight: 700 }}>{c.nomSysteme}</p>
          <p style={{ margin: 0, fontSize: 14 }}>Chargement de {c.nom}…</p>
          <div style={{ width: 'min(280px, 80%)', height: 18, border: '2px solid #f2efe9', padding: 2 }}><div className="b92-progres" /></div>
          <button type="button" className="b92-btn" onClick={() => setDemarre(false)}>Passer</button>
        </div>
      )}
    </div>
  );
}