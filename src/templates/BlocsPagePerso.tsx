// CHEMIN : src/templates/BlocsPagePerso.tsx
// e-Vend Studio — Les blocs de la « Page personnalisée ». Utilisés par le site public ET par l'aperçu de l'éditeur.
// Aucun code de Puck ici : les visiteurs ne le chargent pas.

import { createContext, useContext, useEffect, useRef, useState } from 'react';
import AddonContactVitrine from '../addons/contact/AddonContactVitrine';
import AddonReservationEcole from '../addons/reservation-ecole/AddonReservationEcole';
import AddonAbonnementEcole from '../addons/abonnement-ecole/AddonAbonnementEcole';
import AddonPubSponsor from '../addons/pub-sponsor/AddonPubSponsor';
import { lienWeb, voile } from './communVitrine';
import { AUCUN_ADDON, COLONNE_VIDE, contraste, couleurValide, hauteurForme, lecteurVideo, policeCSS, policeConnue, REGLAGES_DEFAUT, textePourFond, bandeauVisible, dateHeure, texteAuto } from './pagePersoCommun';
import type { AddonsPage, AnnonceBandeau, PropsBandeau, PropsCarrousel, PropsColonnes, PropsSeparateur, PropsContact, PropsSectionAddon, PropsSponsors, PropsFAQ, PropsGalerie, PropsHoraires, PropsServices, PropsTemoignages, PropsTexteImage, PropsTitre, PropsVideo, ReglagesPage, TypeBloc } from './pagePersoCommun';

export interface InfosPage {
  reglages: ReglagesPage;
  mobile: boolean;
  edition: boolean;   // dans l'éditeur : un bloc vide montre un repère, pour qu'on puisse le sélectionner
  addons: AddonsPage;
  fond?: string;      // fond de la section en cours (vide = fond de la page)
  siteId?: number;
  vendeurId?: number;
}

export const ContextePage = createContext<InfosPage>({ reglages: REGLAGES_DEFAUT, mobile: false, edition: false, addons: AUCUN_ADDON });

const marge = (mobile: boolean) => (mobile ? '40px 16px' : '64px 24px');
const coupure: React.CSSProperties = { overflowWrap: 'anywhere' };

// Tailles du titre (T) et du texte (X) : multipliées par un réglage du bloc (--pp-ts / --pp-xs, 1 = taille d'origine)
const px = (n: number | string) => (typeof n === 'number' ? `${n}px` : n);
const tT = (n: number | string) => `calc(${px(n)} * var(--pp-ts, 1))`;
const tX = (n: number | string) => `calc(${px(n)} * var(--pp-xs, 1))`;

// Mise en forme du titre et du texte d'un bloc : seulement des valeurs de listes fermées. ⚠️ Mêmes listes dans services/nettoyage_page_perso.js
const TAILLES_TITRE: Record<string, number> = { petit: 0.8, grand: 1.25, tres: 1.55 };
const TAILLES_TEXTE: Record<string, number> = { petit: 0.88, grand: 1.15, tres: 1.35 };
const INTERLIGNES: Record<string, number> = { serre: 1.4, aere: 2 };
function formatSection(p: any): { attrs: Record<string, string>; vars: Record<string, string | number> } {
  const attrs: Record<string, string> = {};
  const vars: Record<string, string | number> = {};
  const groupe = (l: string, perso: any, police: any, poids: any, italique: any, souligne: any, coul: any, tailles: Record<string, number>, taille: any) => {
    if (perso !== true) return;
    if (policeConnue(police)) { attrs[`data-${l}f`] = '1'; vars[`--pp-${l}f`] = policeCSS(police); }
    if (poids === 'normal' || poids === 'gras') { attrs[`data-${l}p`] = '1'; vars[`--pp-${l}p`] = poids === 'gras' ? 700 : 400; }
    if (italique === true) attrs[`data-${l}i`] = '1';
    if (souligne === true) attrs[`data-${l}d`] = '1';
    if (couleurValide(coul)) { attrs[`data-${l}c`] = '1'; vars[`--pp-${l}c`] = coul; }
    if (Object.prototype.hasOwnProperty.call(tailles, taille)) vars[`--pp-${l}s`] = tailles[taille];
  };
  groupe('t', p.titrePerso, p.titrePolice, p.titrePoids, p.titreItalique, p.titreSouligne, p.titreCouleur, TAILLES_TITRE, p.titreTaille);
  groupe('x', p.textePerso, p.textePolice, p.textePoids, p.texteItalique, p.texteSouligne, p.texteCouleur, TAILLES_TEXTE, p.texteTaille);
  if (p.textePerso === true && Object.prototype.hasOwnProperty.call(INTERLIGNES, p.texteInterligne)) { attrs['data-xl'] = '1'; vars['--pp-xl'] = INTERLIGNES[p.texteInterligne]; }
  return { attrs, vars };
}

function Repere({ texte }: { texte: string }) {
  const { reglages: r, edition } = useContext(ContextePage);
  if (!edition) return null;
  return <div style={{ margin: 16, padding: 24, textAlign: 'center', border: `2px dashed ${voile(r.couleurTexte, '44')}`, borderRadius: 8, fontSize: 14, color: voile(r.couleurTexte, '99') }}>{texte}</div>;
}

function TitreSection({ children }: { children: string }) {
  const { reglages: r } = useContext(ContextePage);
  return <h2 className="pp-t" style={{ fontSize: tT('clamp(22px, 3.5vw, 34px)'), fontWeight: 700, color: r.couleurTexte, lineHeight: 1.2, ...coupure }}>{children}</h2>;
}

export function BlocTitre({ surtitre, titre, sousTitre, alignement }: PropsTitre) {
  const { reglages: r, mobile } = useContext(ContextePage);
  if (!surtitre && !titre && !sousTitre) return <Repere texte="Titre vide" />;
  const aligne = alignement === 'gauche' ? 'left' : alignement === 'droite' ? 'right' : 'center';
  return (
    <section style={{ padding: marge(mobile) }}>
      <div style={{ maxWidth: 900, margin: '0 auto', textAlign: aligne }}>
        {surtitre && <p style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase', color: r.couleurPrincipale, marginBottom: 12, ...coupure }}>{surtitre}</p>}
        {titre && <h2 className="pp-t" style={{ fontSize: tT('clamp(30px, 6vw, 56px)'), fontWeight: 700, color: r.couleurTexte, lineHeight: 1.1, ...coupure }}>{titre}</h2>}
        {sousTitre && <p className="pp-x" style={{ fontSize: tX('clamp(15px, 2.4vw, 19px)'), color: voile(r.couleurTexte, 'bb'), lineHeight: 1.6, marginTop: 16, whiteSpace: 'pre-line', ...coupure }}>{sousTitre}</p>}
      </div>
    </section>
  );
}

export function BlocTexteImage({ titre, texte, photoUrl, photoAlt, position, boutonTexte, boutonLien, coins, ombre, grosseur }: PropsTexteImage) {
  const { mobile, reglages: r } = useContext(ContextePage);
  const lien = lienWeb(boutonLien);
  const bouton = !!boutonTexte && !!lien;
  if (!titre && !texte && !photoUrl && !bouton) return <Repere texte="Texte et image : bloc vide" />;
  const deux = !mobile && !!photoUrl;
  return (
    <section style={{ padding: marge(mobile) }}>
      <div style={{ maxWidth: 1000, margin: '0 auto', display: 'grid', gridTemplateColumns: deux ? 'repeat(2, minmax(0, 1fr))' : 'minmax(0, 1fr)', gap: mobile ? 20 : 48, alignItems: 'center' }}>
        {photoUrl && (
          <CadrePhoto coins={coins} standard={10} ombre={ombre} style={{ width: '100%', maxWidth: largeurPhoto(grosseur, mobile), justifySelf: 'center', margin: mobile ? '0 auto' : undefined, order: deux && position !== 'gauche' ? 2 : 0 }}>
            <img src={photoUrl} alt={photoAlt} loading="lazy" style={{ display: 'block', width: '100%', aspectRatio: '4 / 3', objectFit: 'cover' }} />
          </CadrePhoto>
        )}
        <div style={{ minWidth: 0, order: 1 }}>
          {titre && <TitreSection>{titre}</TitreSection>}
          {texte && <p className="pp-x" style={{ fontSize: tX(16), color: voile(r.couleurTexte, 'cc'), lineHeight: 1.75, marginTop: titre ? 16 : 0, whiteSpace: 'pre-line', ...coupure }}>{texte}</p>}
          {bouton && <a className="pp-btn pp-bouton" href={lien} target="_blank" rel="noopener noreferrer" style={{ marginTop: 24 }}>{boutonTexte}</a>}
        </div>
      </div>
    </section>
  );
}

export function BlocGalerie({ titre, photos, coins, ombre, grosseur }: PropsGalerie) {
  const { mobile, reglages: r } = useContext(ContextePage);
  const visibles = (photos || []).filter(p => p && p.url);
  if (!visibles.length) return <Repere texte="Galerie : ajoutez des photos" />;
  return (
    <section style={{ padding: marge(mobile) }}>
      <div style={{ maxWidth: 1000, margin: '0 auto' }}>
        {titre && <div style={{ textAlign: 'center', marginBottom: 24 }}><TitreSection>{titre}</TitreSection></div>}
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${mobile ? (grosseur === 'petit' ? 3 : 2) : (grosseur === 'petit' ? 5 : grosseur === 'moyen' ? 4 : 3)}, minmax(0, 1fr))`, gap: mobile ? 8 : 14, alignItems: 'start' }}>
          {visibles.map((p, i) => (
            <figure key={i} className="pp-item" style={{ minWidth: 0, ['--pp-i' as any]: i }}>
              <CadrePhoto coins={coins} standard={8} ombre={ombre}>
                <img src={p.url} alt={p.legende} loading="lazy" style={{ display: 'block', width: '100%', aspectRatio: '1 / 1', objectFit: 'cover' }} />
              </CadrePhoto>
              {p.legende && <figcaption style={{ fontSize: 13, color: voile(r.couleurTexte, '99'), marginTop: 6, textAlign: 'center', ...coupure }}>{p.legende}</figcaption>}
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

// Section avec titre centré, commune aux blocs ci-dessous
function Section({ titre, largeur, children }: { titre: string; largeur: number; children: React.ReactNode }) {
  const { mobile } = useContext(ContextePage);
  return (
    <section style={{ padding: marge(mobile) }}>
      <div style={{ maxWidth: largeur, margin: '0 auto' }}>
        {titre && <div style={{ textAlign: 'center', marginBottom: 24 }}><TitreSection>{titre}</TitreSection></div>}
        {children}
      </div>
    </section>
  );
}

export function BlocServices({ titre, introduction, services }: PropsServices) {
  const { reglages: r } = useContext(ContextePage);
  const liste = (services || []).filter(s => s && (s.nom || s.description || s.prix));
  if (!liste.length) return <Repere texte="Services et prix : ajoutez un service" />;
  return (
    <Section titre={titre} largeur={800}>
      {introduction && <p className="pp-x" style={{ fontSize: tX(16), textAlign: 'center', color: voile(r.couleurTexte, 'bb'), lineHeight: 1.7, marginBottom: 24, whiteSpace: 'pre-line', ...coupure }}>{introduction}</p>}
      {liste.map((s, i) => (
        <div key={i} className="pp-item" style={{ ['--pp-i' as any]: i, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, padding: '16px 0', borderBottom: `1px solid ${voile(r.couleurTexte, '1f')}` }}>
          <div style={{ minWidth: 0 }}>
            <p className="pp-x" style={{ fontSize: tX(17), fontWeight: 600, ...coupure }}>{s.nom}</p>
            {s.description && <p className="pp-x" style={{ fontSize: tX(14), color: voile(r.couleurTexte, '99'), lineHeight: 1.6, marginTop: 4, whiteSpace: 'pre-line', ...coupure }}>{s.description}</p>}
          </div>
          {s.prix && <span style={{ fontSize: 17, fontWeight: 700, color: r.couleurPrincipale, textAlign: 'right', flexShrink: 0, maxWidth: '45%', ...coupure }}>{s.prix}</span>}
        </div>
      ))}
    </Section>
  );
}

export function BlocHoraires({ titre, jours, note }: PropsHoraires) {
  const { reglages: r } = useContext(ContextePage);
  const liste = (jours || []).filter(j => j && j.heures);   // un jour sans heures n'est pas affiché
  if (!liste.length && !note) return <Repere texte="Horaires : inscrivez les heures (ou « Fermé »)" />;
  return (
    <Section titre={titre} largeur={500}>
      {liste.map((j, i) => (
        <div key={i} style={{ display: 'flex', justifyContent: 'space-between', gap: 16, padding: '11px 0', borderBottom: `1px solid ${voile(r.couleurTexte, '1f')}` }}>
          <span className="pp-x" style={{ fontSize: tX(16), fontWeight: 600, minWidth: 0, ...coupure }}>{j.jour}</span>
          <span className="pp-x" style={{ fontSize: tX(16), color: voile(r.couleurTexte, 'bb'), textAlign: 'right', minWidth: 0, ...coupure }}>{j.heures}</span>
        </div>
      ))}
      {note && <p className="pp-x" style={{ fontSize: tX(13), color: voile(r.couleurTexte, '99'), textAlign: 'center', marginTop: 16, whiteSpace: 'pre-line', ...coupure }}>{note}</p>}
    </Section>
  );
}

export function BlocTemoignages({ titre, temoignages }: PropsTemoignages) {
  const { reglages: r, mobile } = useContext(ContextePage);
  const liste = (temoignages || []).filter(t => t && t.texte);
  if (!liste.length) return <Repere texte="Témoignages : ajoutez le commentaire d’un client" />;
  return (
    <Section titre={titre} largeur={1000}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 16 }}>
        {liste.map((t, i) => (
          <figure key={i} className="pp-item" style={{ ['--pp-i' as any]: i, flex: mobile ? '1 1 100%' : '0 1 310px', minWidth: 0, padding: 24, borderRadius: 10, border: `1px solid ${voile(r.couleurPrincipale, '55')}` }}>
            <blockquote className="pp-x" style={{ fontSize: tX(15), lineHeight: 1.7, color: voile(r.couleurTexte, 'dd'), whiteSpace: 'pre-line', ...coupure }}>{t.texte}</blockquote>
            {(t.nom || t.precision) && (
              <figcaption style={{ marginTop: 14, fontSize: 14, ...coupure }}>
                <strong style={{ color: r.couleurPrincipale }}>{t.nom}</strong>
                {t.precision && <span style={{ display: 'block', fontSize: 12, color: voile(r.couleurTexte, '99') }}>{t.precision}</span>}
              </figcaption>
            )}
          </figure>
        ))}
      </div>
    </Section>
  );
}

export function BlocFAQ({ titre, questions }: PropsFAQ) {
  const { reglages: r } = useContext(ContextePage);
  const liste = (questions || []).filter(q => q && q.question);
  if (!liste.length) return <Repere texte="FAQ : ajoutez une question" />;
  return (
    <Section titre={titre} largeur={800}>
      {liste.map((q, i) => (
        <details key={i} style={{ borderBottom: `1px solid ${voile(r.couleurTexte, '1f')}` }}>
          <summary className="pp-x" style={{ cursor: 'pointer', padding: '15px 0', fontSize: tX(16), fontWeight: 600, ...coupure }}>{q.question}</summary>
          {q.reponse && <p className="pp-x" style={{ paddingBottom: 16, fontSize: tX(15), lineHeight: 1.7, color: voile(r.couleurTexte, 'bb'), whiteSpace: 'pre-line', ...coupure }}>{q.reponse}</p>}
        </details>
      ))}
    </Section>
  );
}

export function BlocVideo({ titre, lien, legende }: PropsVideo) {
  const { reglages: r, edition } = useContext(ContextePage);
  const lecteur = lecteurVideo(lien);
  if (!lecteur) return <Repere texte="Vidéo : collez un lien YouTube ou Vimeo" />;
  return (
    <Section titre={titre} largeur={900}>
      <div style={{ position: 'relative', width: '100%', aspectRatio: '16 / 9', background: '#000', borderRadius: 10, overflow: 'hidden' }}>
        {edition
          // Dans l'éditeur, le lecteur n'est pas chargé : le clic sélectionne le bloc
          ? <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 15 }}>▶ Vidéo (visible sur votre site)</div>
          : <iframe src={lecteur} title={titre || 'Vidéo'} loading="lazy" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 'none' }} />}
      </div>
      {legende && <p className="pp-x" style={{ fontSize: tX(13), color: voile(r.couleurTexte, '99'), textAlign: 'center', marginTop: 10, ...coupure }}>{legende}</p>}
    </Section>
  );
}

// ─── ADD-ONS ──────────────────────────────────────────────────────────────────

// Catégorie des publicités commanditaires demandées par ce site
const CATEGORIE_PUB = 'general';   // comme les autres vitrines

// Couleurs de la page, au format attendu par les add-ons
function themeAddon(r: ReglagesPage, fond?: string) {
  const police = policeCSS(r.police);
  return {
    primary: r.couleurPrincipale, bg: fond || r.couleurFond, cardBg: voile(r.couleurTexte, '08'), border: voile(r.couleurTexte, '1f'),
    text: r.couleurTexte, textDim: voile(r.couleurTexte, '99'), fontTitre: police, fontTexte: police,
  };
}

export function BlocContact({ titre, introduction, boutonTexte, confirmation }: PropsContact) {
  const { reglages: r, mobile, edition, vendeurId, fond } = useContext(ContextePage);
  const theme = themeAddon(r, fond);
  return (
    <Section titre={titre} largeur={700}>
      {introduction && <p className="pp-x" style={{ fontSize: tX(16), textAlign: 'center', color: theme.textDim, lineHeight: 1.7, marginBottom: 24, whiteSpace: 'pre-line', ...coupure }}>{introduction}</p>}
      {/* Dans l'éditeur, le formulaire est montré sans être utilisable : le clic sélectionne le bloc */}
      <div style={{ textAlign: 'left', pointerEvents: edition ? 'none' : undefined }}>
        <AddonContactVitrine isMobile={mobile}
          theme={{ ...theme, primaryText: r.couleurTexteBouton, border: voile(r.couleurPrincipale, '30') }}
          data={{
            titre: 'Écrivez-nous',
            champs: [
              { id: 'nom', type: 'text', label: 'Nom', requis: true },
              { id: 'telephone', type: 'tel', label: 'Téléphone' },
              { id: 'email', type: 'email', label: 'Courriel', requis: true, largeurPleine: true },
              { id: 'message', type: 'textarea', label: 'Message', requis: true, largeurPleine: true },
            ],
            boutonTexte: boutonTexte || 'Envoyer', messageSuccesTitre: 'Message envoyé', messageSuccesTexte: confirmation,
            endpoint: '/api/vitrines-contact', vendeurId: vendeurId || 0, templateId: 'vitrine-perso',
          }} />
      </div>
    </Section>
  );
}

// Dans l'éditeur, les add-ons ne sont jamais chargés (aucune réservation d'essai, aucun clic de publicité)
function CarteAddon({ icone, nom, actif, siActif }: { icone: string; nom: string; actif: boolean; siActif: string }) {
  const { reglages: r } = useContext(ContextePage);
  return (
    <div style={{ margin: 16, padding: '28px 16px', textAlign: 'center', borderRadius: 10, border: `2px dashed ${voile(actif ? r.couleurPrincipale : r.couleurTexte, '66')}` }}>
      <p style={{ fontSize: 28 }}>{icone}</p>
      <p style={{ fontWeight: 700, marginTop: 6 }}>{nom}</p>
      <p style={{ fontSize: 13, color: voile(r.couleurTexte, '99'), lineHeight: 1.6, marginTop: 4 }}>
        {actif ? siActif : 'Add-on non activé : ce bloc n’est pas visible sur votre site. Activez-le dans « Mon plan & add-ons ».'}
      </p>
    </div>
  );
}

export function BlocReservation({ surtitre, titre }: PropsSectionAddon) {
  const { reglages: r, edition, addons, siteId, fond } = useContext(ContextePage);
  if (edition) return <CarteAddon icone="📅" nom={titre || 'Réservation'} actif={addons.reservation} siActif="Vos disponibilités s’affichent ici sur votre site." />;
  if (!addons.reservation || !siteId) return null;
  return <AddonReservationEcole theme={themeAddon(r, fond)} data={{ siteId, reservationActive: true, generique: true, titreLabel: surtitre, titre, labelBoutonHeader: '' }} />;
}

export function BlocAbonnement({ surtitre, titre }: PropsSectionAddon) {
  const { reglages: r, edition, addons, siteId, fond } = useContext(ContextePage);
  if (edition) return <CarteAddon icone="💳" nom={titre || 'Abonnement'} actif={addons.abonnement} siActif="Vos forfaits s’affichent ici sur votre site." />;
  if (!addons.abonnement || !siteId) return null;
  return <AddonAbonnementEcole theme={themeAddon(r, fond)} data={{ siteId, abonnementActif: true, titreLabel: surtitre, titre }} />;
}

export function BlocSponsors({ titre }: PropsSponsors) {
  const { reglages: r, edition, addons, vendeurId, fond } = useContext(ContextePage);
  if (edition) return <CarteAddon icone="⭐" nom={titre || 'Sponsors'} actif={addons.sponsors} siActif="La publicité d’un commanditaire s’affiche ici quand il y en a une." />;
  if (!addons.sponsors || !vendeurId) return null;
  return <AddonPubSponsor theme={themeAddon(r, fond)} data={{ siteId: vendeurId, gestionnaireId: vendeurId, pubActive: true, categorieSite: CATEGORIE_PUB, titreLabel: titre }} />;
}

// Coins et ombre des photos. « standard » (ou absent) garde l'arrondi d'origine du bloc.
function rayon(coins: string | undefined, standard: number): number {
  return coins === 'aucun' ? 0 : coins === 'arrondi' ? 20 : coins === 'tres' ? 40 : standard;
}
// Largeur maximale d'une photo ou d'un groupe de photos selon la grosseur choisie
function largeurPhoto(grosseur: string | undefined, mobile: boolean): string {
  if (grosseur === 'petit') return mobile ? '65%' : '45%';
  if (grosseur === 'moyen') return mobile ? '82%' : '70%';
  return '100%';
}
// Cadre d'une photo : il porte l'arrondi, l'ombre et les effets au survol (le zoom reste à l'intérieur)
function CadrePhoto({ coins, standard, ombre, style, children }: { coins?: string; standard: number; ombre?: string; style?: React.CSSProperties; children: React.ReactNode }) {
  return <div className="pp-cadre" style={{ overflow: 'hidden', borderRadius: rayon(coins, standard), boxShadow: ombrePhoto(ombre), ...style }}>{children}</div>;
}
function ombrePhoto(ombre: string | undefined): string | undefined {
  return ombre === 'oui' ? '0 8px 24px rgba(0,0,0,0.18)' : undefined;
}

const RATIOS: Record<string, string> = { '16-9': '16 / 9', '4-3': '4 / 3', '1-1': '1 / 1' };

// Une photo à la fois, avec flèches et points
function CarrouselUnique({ titre, photos, ratio, lecture, delai, coins, ombre, grosseur }: PropsCarrousel) {
  const { reglages: r, mobile, edition } = useContext(ContextePage);
  const visibles = (photos || []).filter(p => p && p.url);
  const n = visibles.length;
  const [i, setI] = useState(0);
  const [pause, setPause] = useState(false);
  const departX = useRef<number | null>(null);
  const courant = n ? Math.min(i, n - 1) : 0;
  const auto = lecture === 'oui' && !edition && n > 1 && !pause;

  // Lecture automatique : éteinte dans l'éditeur, au survol, et si l'appareil demande moins de mouvement
  useEffect(() => {
    if (!auto) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = window.setInterval(() => setI(k => (k + 1) % n), (Number(delai) || 6) * 1000);
    return () => window.clearInterval(t);
  }, [auto, n, delai]);

  if (!n) return <Repere texte="Carrousel : ajoutez des photos" />;
  const va = (k: number) => setI((k + n) % n);
  const fleche = (cote: 'g' | 'd'): React.CSSProperties => ({
    position: 'absolute', top: '50%', [cote === 'g' ? 'left' : 'right']: 10, transform: 'translateY(-50%)', width: 40, height: 40, borderRadius: '50%',
    border: 'none', background: 'rgba(0,0,0,0.5)', color: '#fff', fontSize: 22, lineHeight: '40px', cursor: 'pointer', padding: 0,
  });
  return (
    <Section titre={titre} largeur={900}>
      <div role="region" aria-roledescription="carrousel" aria-label={titre || 'Carrousel de photos'} style={{ position: 'relative', maxWidth: largeurPhoto(grosseur, mobile), margin: '0 auto' }}
        onMouseEnter={() => setPause(true)} onMouseLeave={() => setPause(false)}
        onTouchStart={e => { departX.current = e.touches[0].clientX; }}
        onTouchEnd={e => {
          if (departX.current === null) return;
          const dx = e.changedTouches[0].clientX - departX.current;
          departX.current = null;
          if (Math.abs(dx) > 50) va(courant + (dx < 0 ? 1 : -1));
        }}>
        <div className="pp-cadre" style={{ overflow: 'hidden', borderRadius: rayon(coins, 10), boxShadow: ombrePhoto(ombre), touchAction: 'pan-y' }}>
          <div style={{ display: 'flex', transition: 'transform 0.45s ease', transform: `translateX(-${courant * 100}%)` }}>
            {visibles.map((p, k) => (
              <figure key={k} aria-hidden={k !== courant} style={{ flex: '0 0 100%', minWidth: 0 }}>
                <img src={p.url} alt={p.legende} loading={k === 0 ? 'eager' : 'lazy'} draggable={false}
                  style={{ display: 'block', width: '100%', aspectRatio: RATIOS[ratio] || RATIOS['16-9'], objectFit: 'cover' }} />
              </figure>
            ))}
          </div>
        </div>
        {n > 1 && (
          <>
            <button type="button" aria-label="Photo précédente" style={fleche('g')} onClick={() => va(courant - 1)}>‹</button>
            <button type="button" aria-label="Photo suivante" style={fleche('d')} onClick={() => va(courant + 1)}>›</button>
          </>
        )}
      </div>
      {visibles[courant].legende && <p style={{ fontSize: 13, color: voile(r.couleurTexte, '99'), textAlign: 'center', marginTop: 10, ...coupure }}>{visibles[courant].legende}</p>}
      {n > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: mobile ? 4 : 6, marginTop: 12 }}>
          {visibles.map((_, k) => (
            <button key={k} type="button" aria-label={`Photo ${k + 1} sur ${n}`} aria-current={k === courant} onClick={() => va(k)}
              style={{ width: 24, height: 24, padding: 0, border: 'none', background: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ width: 10, height: 10, borderRadius: '50%', background: k === courant ? r.couleurPrincipale : voile(r.couleurTexte, '33') }} />
            </button>
          ))}
        </div>
      )}
    </Section>
  );
}

// Plusieurs photos à la fois : elles défilent en continu, sans coupure
function CarrouselDefilant({ titre, photos, ratio, vitesse, direction, espace, coins, ombre, grosseur, survol, shown }: PropsCarrousel & { shown: number }) {
  const { reglages: r, edition, mobile } = useContext(ContextePage);
  const visibles = (photos || []).filter(p => p && p.url);
  const n = visibles.length;
  const ecart = espace === 'petit' ? 8 : espace === 'grand' ? 24 : 14;
  const base = `((100% - ${ecart * (shown - 1)}px) / ${shown})`;
  const defile = n > shown;
  const liste = defile ? visibles.concat(visibles) : visibles;   // la 2e série referme la boucle
  const secondes = ({ lente: 6, moyenne: 4, rapide: 2.5 } as Record<string, number>)[vitesse || 'moyenne'] || 4;
  const piste: React.CSSProperties = {
    display: 'flex', width: '100%', justifyContent: defile ? undefined : 'center', columnGap: defile ? undefined : ecart,
    ['--pp-decal' as any]: `calc(-1 * ${n} * (${base} + ${ecart}px))`,
    ...(defile && !edition ? { animation: `${direction === 'gauche' ? 'pp-defile-g' : 'pp-defile-d'} ${n * secondes}s linear infinite`, willChange: 'transform' } : {}),
  };
  return (
    <Section titre={titre} largeur={1100}>
      <div role="region" aria-roledescription="carrousel" aria-label={titre || 'Carrousel de photos'} style={{ overflow: 'hidden', padding: ombre === 'oui' || (survol && survol !== 'aucune') ? '14px 0 26px' : 0, maxWidth: largeurPhoto(grosseur, mobile), margin: '0 auto' }}>
        <div className={defile ? 'pp-defile' : undefined} style={piste}>
          {liste.map((p, k) => (
            <figure key={k} aria-hidden={k >= n && defile} style={{ flex: `0 0 calc${base}`, minWidth: 0, marginRight: defile ? ecart : 0 }}>
              <CadrePhoto coins={coins} standard={10} ombre={ombre}>
                <img src={p.url} alt={p.legende} draggable={false} style={{ display: 'block', width: '100%', aspectRatio: RATIOS[ratio] || RATIOS['16-9'], objectFit: 'cover' }} />
              </CadrePhoto>
              {p.legende && <figcaption style={{ fontSize: 13, color: voile(r.couleurTexte, '99'), marginTop: 6, textAlign: 'center', ...coupure }}>{p.legende}</figcaption>}
            </figure>
          ))}
        </div>
      </div>
    </Section>
  );
}

export function BlocCarrousel(p: PropsCarrousel) {
  const { mobile } = useContext(ContextePage);
  const voulu = Math.max(1, Math.min(4, parseInt(p.visibles || '1', 10) || 1));
  const shown = mobile ? Math.min(voulu, 2) : voulu;   // 2 photos au maximum sur cellulaire
  const aDesPhotos = (p.photos || []).some(x => x && x.url);
  if (shown === 1 || !aDesPhotos) return <CarrouselUnique {...p} />;
  return <CarrouselDefilant {...p} shown={shown} />;
}

// 2 ou 3 colonnes : chacune avec sa photo, son texte, son bouton et ses couleurs
export function BlocColonnes(p: PropsColonnes) {
  const { reglages: r, mobile, fond: fondSection } = useContext(ContextePage);
  const n = p.nombre === '2' ? 2 : 3;
  const colonnes = (Array.isArray(p.colonnes) ? p.colonnes : []).slice(0, n).map(c => ({ ...COLONNE_VIDE, ...c }))
    .filter(c => c.photoUrl || c.titre || c.texte || (c.boutonTexte && lienWeb(c.boutonLien)));
  if (!colonnes.length) return <Repere texte="Colonnes : ajoutez du texte ou une photo" />;
  const rayonCarte = rayon(p.coins, 12);
  const ecart = p.ecart === 'petit' ? 12 : p.ecart === 'grand' ? 40 : 24;
  const centre = p.alignement !== 'gauche';
  const rayonBouton = p.coinsBouton === 'droit' ? 0 : p.coinsBouton === 'pilule' ? 999 : 6;
  return (
    <Section titre={p.titre} largeur={1100}>
      <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : `repeat(${colonnes.length}, minmax(0, 1fr))`, gap: mobile ? Math.min(ecart, 20) : ecart }}>
        {colonnes.map((c, i) => {
          const fondCarte = couleurValide(c.fond) ? c.fond : '';
          const texte = couleurValide(c.couleurTexte) ? c.couleurTexte : (fondCarte ? textePourFond(fondCarte, r.couleurTexte) : r.couleurTexte);
          const lien = lienWeb(c.boutonLien);
          const bouton = !!c.boutonTexte && !!lien;
          // Un bouton de la même couleur que sa colonne serait invisible : il prend alors la couleur du texte
          const choisi = couleurValide(c.couleurBouton) ? c.couleurBouton : r.couleurPrincipale;
          const fondBouton = contraste(choisi, fondCarte || fondSection || r.couleurFond) < 1.5 ? texte : choisi;
          const plein = p.formeBouton !== 'contour';
          const contenu = !!(c.titre || c.texte || bouton);
          return (
            <div key={i} className="pp-cadre pp-item" style={{
              ['--pp-i' as any]: i, display: 'flex', flexDirection: 'column', minWidth: 0, overflow: 'hidden', borderRadius: rayonCarte, color: texte,
              background: fondCarte || voile(r.couleurTexte, '0d'), textAlign: centre ? 'center' : 'left',
              border: p.bordure === 'oui' ? `1px solid ${voile(texte, '44')}` : undefined, boxShadow: ombrePhoto(p.ombre),
            }}>
              {c.photoUrl && <img src={c.photoUrl} alt={c.photoAlt} loading="lazy" style={{ display: 'block', width: '100%', aspectRatio: RATIOS[p.ratio] || RATIOS['4-3'], objectFit: 'cover', order: c.ordre === 'photoBas' ? 2 : 0, flex: contenu ? undefined : 1 }} />}
              {contenu && (
                <div style={{ order: 1, flex: 1, display: 'flex', flexDirection: 'column', alignItems: centre ? 'center' : 'flex-start', padding: 24, minWidth: 0 }}>
                  {c.titre && <h3 className="pp-t" style={{ fontSize: tT(20), fontWeight: 700, lineHeight: 1.3, color: texte, ...coupure }}>{c.titre}</h3>}
                  {c.texte && <p className="pp-x" style={{ fontSize: tX(15), lineHeight: 1.7, color: voile(texte, 'dd'), marginTop: c.titre ? 12 : 0, whiteSpace: 'pre-line', ...coupure }}>{c.texte}</p>}
                  {bouton && (
                    <div style={{ marginTop: 'auto', paddingTop: 20 }}>
                      <a href={lien} target="_blank" rel="noopener noreferrer" className="pp-bouton"
                        style={{ display: 'inline-block', padding: '12px 24px', borderRadius: rayonBouton, fontSize: 15, fontWeight: 600, textDecoration: 'none', ...coupure,
                          background: plein ? fondBouton : 'transparent', color: plein ? textePourFond(fondBouton, r.couleurTexteBouton) : fondBouton, border: `2px solid ${fondBouton}` }}>
                        {c.boutonTexte}
                      </a>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </Section>
  );
}

function ContenuBloc({ type, props }: { type: TypeBloc; props: any }) {
  if (type === 'Titre') return <BlocTitre {...props} />;
  if (type === 'TexteImage') return <BlocTexteImage {...props} />;
  if (type === 'Galerie') return <BlocGalerie {...props} />;
  if (type === 'Services') return <BlocServices {...props} />;
  if (type === 'Horaires') return <BlocHoraires {...props} />;
  if (type === 'Temoignages') return <BlocTemoignages {...props} />;
  if (type === 'FAQ') return <BlocFAQ {...props} />;
  if (type === 'Video') return <BlocVideo {...props} />;
  if (type === 'Carrousel') return <BlocCarrousel {...props} />;
  if (type === 'Colonnes') return <BlocColonnes {...props} />;
  if (type === 'Contact') return <BlocContact {...props} />;
  if (type === 'Reservation') return <BlocReservation {...props} />;
  if (type === 'Abonnement') return <BlocAbonnement {...props} />;
  if (type === 'Sponsors') return <BlocSponsors {...props} />;
  return null;
}

// ─── FORMES, SECTIONS ET SÉPARATEURS ──────────────────────────────────────────

function rep(n: number, f: (i: number) => string): string {
  let t = '';
  for (let i = 0; i < n; i++) t += f(i);
  return t;
}

// Dessins sur une grille de 1200 x 100 : la partie remplie monte depuis le bas
// ⚠️ Même liste de noms dans FORMES (pagePersoCommun.ts) et dans services/nettoyage_page_perso.js
const FORMES_DESSIN: Record<string, { d: string; o: number }[]> = {
  inclinaison: [{ d: 'M0 100L1200 0V100Z', o: 1 }],
  courbe: [{ d: 'M0 100Q600 -100 1200 100Z', o: 1 }],
  courbeAsym: [{ d: 'M0 100C100 0 600 -60 1200 100Z', o: 1 }],
  triangle: [{ d: 'M0 100L600 0L1200 100Z', o: 1 }],
  fleche: [{ d: 'M0 100V75H565L600 40L635 75H1200V100Z', o: 1 }],
  livre: [{ d: 'M0 100V45Q300 5 600 45Q900 5 1200 45V100Z', o: 1 }],
  vague: [{ d: 'M0 100V55C300 -5 600 110 1200 35V100Z', o: 1 }],
  vagues: [{ d: 'M0 100V50Q100 0 200 50T400 50T600 50T800 50T1000 50T1200 50V100Z', o: 1 }],
  nuages: [{ d: 'M0 100V60' + rep(12, () => 'a50 40 0 0 1 100 0') + 'V100Z', o: 1 }],
  zigzag: [{ d: 'M0 100V70' + rep(24, i => `L${i * 50 + 25} 40L${i * 50 + 50} 70`) + 'V100Z', o: 1 }],
  pointes: [{ d: 'M0 100V70' + rep(40, i => `L${i * 30 + 15} 25L${i * 30 + 30} 70`) + 'V100Z', o: 1 }],
  pyramides: [{ d: 'M0 100' + rep(8, i => `L${i * 150 + 75} 10L${i * 150 + 150} 100`) + 'Z', o: 1 }],
  courbesSup: [{ d: 'M0 100Q600 -120 1200 100Z', o: 0.3 }, { d: 'M0 100Q600 -40 1200 100Z', o: 1 }],
  vaguesSup: [{ d: 'M0 100V40Q150 -10 300 40T600 40T900 40T1200 40V100Z', o: 0.3 }, { d: 'M0 100V70Q150 20 300 70T600 70T900 70T1200 70V100Z', o: 1 }],
  eventail: [{ d: 'M0 100L1200 0V100Z', o: 0.3 }, { d: 'M0 100L1200 45V100Z', o: 0.6 }, { d: 'M0 100L1200 80V100Z', o: 1 }],
  montagnes: [{ d: 'M0 100V60L150 20L300 55L450 10L620 60L780 25L950 65L1100 30L1200 55V100Z', o: 0.4 }, { d: 'M0 100V80L200 45L380 75L560 40L760 80L940 50L1200 85V100Z', o: 1 }],
};

export function FormeSVG({ forme, hauteur, retourner, couleur }: { forme: string; hauteur: number; retourner?: boolean; couleur: string }) {
  if (!Object.prototype.hasOwnProperty.call(FORMES_DESSIN, forme)) return null;
  return (
    <svg viewBox="0 0 1200 100" preserveAspectRatio="none" aria-hidden="true" focusable="false"
      style={{ display: 'block', width: '100%', height: hauteur, marginBottom: -1, transform: retourner ? 'scaleX(-1)' : undefined }}>
      {FORMES_DESSIN[forme].map((c, i) => <path key={i} d={c.d} fill={couleur} fillOpacity={c.o} />)}
    </svg>
  );
}

// Styles communs au site et à l'aperçu : espacement des sections, et section sans contenu masquée
export const CSS_SECTIONS = `
  .pp .pp-sec:has(> .pp-corps:empty) { display: none; }
  /* Mise en forme du titre (.pp-t) et du texte (.pp-x) d'un bloc : seulement quand elle est personnalisée */
  .pp .pp-sec[data-tf] .pp-t { font-family: var(--pp-tf) !important; }
  .pp .pp-sec[data-tp] .pp-t { font-weight: var(--pp-tp) !important; }
  .pp .pp-sec[data-ti] .pp-t { font-style: italic !important; }
  .pp .pp-sec[data-td] .pp-t { text-decoration: underline !important; }
  .pp .pp-sec[data-tc] .pp-t { color: var(--pp-tc) !important; }
  .pp .pp-sec[data-xf] .pp-x { font-family: var(--pp-xf) !important; }
  .pp .pp-sec[data-xp] .pp-x { font-weight: var(--pp-xp) !important; }
  .pp .pp-sec[data-xi] .pp-x { font-style: italic !important; }
  .pp .pp-sec[data-xd] .pp-x { text-decoration: underline !important; }
  .pp .pp-sec[data-xc] .pp-x { color: var(--pp-xc) !important; }
  .pp .pp-sec[data-xl] .pp-x { line-height: var(--pp-xl) !important; }
  @keyframes pp-defile-g { from { transform: translateX(0); } to { transform: translateX(var(--pp-decal)); } }
  @keyframes pp-defile-d { from { transform: translateX(var(--pp-decal)); } to { transform: translateX(0); } }
  .pp .pp-defile:hover { animation-play-state: paused !important; }
  /* Effets au survol (ordinateur seulement) */
  .pp .pp-cadre { transition: transform 0.35s ease, box-shadow 0.35s ease; }
  .pp .pp-cadre img { transition: transform 0.6s ease, filter 0.35s ease; }
  .pp .pp-bouton { transition: transform 0.3s ease, box-shadow 0.3s ease; }
  .pp .pp-sf-legere { --pp-f: 0.5; }
  .pp .pp-sf-moyenne { --pp-f: 1; }
  .pp .pp-sf-forte { --pp-f: 1.7; }
  .pp .pp-sv-voile .pp-cadre { position: relative; }
  .pp .pp-sv-voile .pp-cadre::after { content: ''; position: absolute; inset: 0; background: var(--pp-sv-couleur, #c9a96e); opacity: 0; transition: opacity 0.35s ease; pointer-events: none; }
  .pp .pp-sb-brille .pp-bouton, .pp .pp-sb-fleche .pp-bouton { position: relative; overflow: hidden; }
  .pp .pp-sb-brille .pp-bouton::after { content: ''; position: absolute; top: 0; left: -75%; width: 50%; height: 100%; background: linear-gradient(100deg, transparent, rgba(255,255,255,0.55), transparent); transform: skewX(-20deg); }
  .pp .pp-sb-fleche .pp-bouton::after { content: '\\2192'; display: inline-block; max-width: 0; margin-left: 0; opacity: 0; overflow: hidden; vertical-align: bottom; transition: max-width 0.3s ease, margin-left 0.3s ease, opacity 0.3s ease; }
  @media (hover: hover) and (prefers-reduced-motion: no-preference) {
    .pp .pp-sv-soulevement .pp-cadre:hover { transform: translateY(calc(-7px * var(--pp-f, 1))); box-shadow: 0 calc(12px * var(--pp-f, 1)) calc(26px * var(--pp-f, 1)) rgba(0,0,0,0.22) !important; }
    .pp .pp-sv-agrandissement .pp-cadre:hover { transform: scale(calc(1 + 0.05 * var(--pp-f, 1))); }
    .pp .pp-sv-inclinaison .pp-cadre:hover { transform: rotate(calc(-2deg * var(--pp-f, 1))) scale(1.03); }
    .pp .pp-sv-ombre .pp-cadre:hover { box-shadow: 0 calc(14px * var(--pp-f, 1)) calc(34px * var(--pp-f, 1)) rgba(0,0,0,0.32) !important; }
    .pp .pp-sv-zoom .pp-cadre:hover img { transform: scale(calc(1 + 0.1 * var(--pp-f, 1))); }
    .pp .pp-sv-eclaircir .pp-cadre:hover img { filter: brightness(calc(1 + 0.12 * var(--pp-f, 1))); }
    .pp .pp-sv-assombrir .pp-cadre:hover img { filter: brightness(calc(1 - 0.15 * var(--pp-f, 1))); }
    .pp .pp-sv-lueur .pp-cadre:hover { box-shadow: 0 0 calc(22px * var(--pp-f, 1)) calc(3px * var(--pp-f, 1)) var(--pp-sv-couleur, #c9a96e) !important; }
    .pp .pp-sv-voile .pp-cadre:hover::after { opacity: calc(0.12 + 0.12 * var(--pp-f, 1)); }
    .pp .pp-sv-3d .pp-cadre:hover { transform: perspective(800px) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg)) scale(1.03); transition: transform 0.12s linear, box-shadow 0.35s ease; box-shadow: 0 16px 36px rgba(0,0,0,0.28) !important; }
    .pp .pp-sb-soulevement .pp-bouton:hover { transform: translateY(calc(-3px * var(--pp-f, 1))); box-shadow: 0 8px 18px rgba(0,0,0,0.25); }
    .pp .pp-sb-agrandissement .pp-bouton:hover { transform: scale(calc(1 + 0.06 * var(--pp-f, 1))); }
    .pp .pp-sb-ombre .pp-bouton:hover { box-shadow: 0 10px 24px rgba(0,0,0,0.35); }
    .pp .pp-sb-lueur .pp-bouton:hover { box-shadow: 0 0 calc(18px * var(--pp-f, 1)) calc(2px * var(--pp-f, 1)) var(--pp-sv-couleur, #c9a96e); }
    .pp .pp-sb-brille .pp-bouton:hover::after { left: 130%; transition: left 0.6s ease; }
    .pp .pp-sb-fleche .pp-bouton:hover::after { max-width: 1.5em; margin-left: 8px; opacity: 1; }
  }
  /* Animation à l'apparition (site public) */
  .pp .pp-sec { overflow-x: clip; }
  .pp .pp-app { --pp-d: 0.7s; transition: opacity var(--pp-d) ease, transform var(--pp-d) ease; }
  .pp .pp-app.pp-vit-lente { --pp-d: 1.2s; }
  .pp .pp-app.pp-vit-rapide { --pp-d: 0.4s; }
  .pp .pp-app-fondu:not(.pp-vu), .pp .pp-app-bas:not(.pp-vu), .pp .pp-app-gauche:not(.pp-vu), .pp .pp-app-droite:not(.pp-vu), .pp .pp-app-zoom:not(.pp-vu) { opacity: 0; }
  .pp .pp-app-bas:not(.pp-vu) { transform: translateY(44px); }
  .pp .pp-app-gauche:not(.pp-vu) { transform: translateX(-48px); }
  .pp .pp-app-droite:not(.pp-vu) { transform: translateX(48px); }
  .pp .pp-app-zoom:not(.pp-vu) { transform: scale(0.92); }
  .pp .pp-app-cascade:not(.pp-vu):not(:has(.pp-item)) { opacity: 0; }
  .pp .pp-app-cascade:not(.pp-vu) .pp-item { opacity: 0; }
  .pp .pp-app-cascade.pp-vu .pp-item { animation: pp-cascade var(--pp-d) ease backwards; animation-delay: calc(var(--pp-i, 0) * 120ms); }
  @keyframes pp-cascade { from { opacity: 0; transform: translateY(36px); } to { opacity: 1; transform: none; } }
  @media (prefers-reduced-motion: reduce) {
    .pp .pp-app, .pp .pp-app .pp-item { opacity: 1 !important; transform: none !important; transition: none !important; animation: none !important; }
    .pp .pp-cadre, .pp .pp-cadre img, .pp .pp-bouton { transition: none !important; }
  }
  @keyframes pp-ban-fondu { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
  @media (prefers-reduced-motion: reduce) { .pp .pp-ban-anim { animation: none !important; } }
  @media (prefers-reduced-motion: reduce) { .pp .pp-defile { animation: none !important; } }
  .pp .pp-esp-petit > .pp-corps > section { padding-top: 20px !important; padding-bottom: 20px !important; }
  .pp .pp-esp-grand > .pp-corps > section { padding-top: 64px !important; padding-bottom: 64px !important; }
  @media (min-width: 769px) {
    .pp .pp-esp-petit > .pp-corps > section { padding-top: 32px !important; padding-bottom: 32px !important; }
    .pp .pp-esp-grand > .pp-corps > section { padding-top: 104px !important; padding-bottom: 104px !important; }
  }
`;

// Fond, espacement et forme du bas d'une section. « suivantFond » : couleur du bloc qui suit.
const LISTE_SURVOL = ['soulevement', 'agrandissement', 'inclinaison', 'ombre', 'zoom', 'eclaircir', 'assombrir', 'lueur', 'voile', '3d'];
const LISTE_SURVOL_BOUTON = ['soulevement', 'agrandissement', 'ombre', 'lueur', 'brille', 'fleche'];
const LISTE_APPARITION = ['fondu', 'bas', 'gauche', 'droite', 'zoom', 'cascade'];
const parmi = (v: any, liste: string[]) => (typeof v === 'string' && liste.indexOf(v) >= 0 ? v : '');

// Largeur maximale d'une photo ou d'un groupe de photos selon la grosseur choisie
export function Habillage({ props: p, suivantFond, children }: { props: any; suivantFond?: string; children: React.ReactNode }) {
  const ctx = useContext(ContextePage);
  const r = ctx.reglages;
  const sv = parmi(p.survol, LISTE_SURVOL);
  const sb = parmi(p.survolBouton, LISTE_SURVOL_BOUTON);
  const force = p.survolForce === 'legere' || p.survolForce === 'forte' ? p.survolForce : 'moyenne';
  const app = ctx.edition ? '' : parmi(p.apparition, LISTE_APPARITION);
  const vit = p.apparitionVitesse === 'lente' || p.apparitionVitesse === 'rapide' ? p.apparitionVitesse : 'moyenne';
  const [vu, setVu] = useState(!app);
  const refCorps = useRef<HTMLDivElement>(null);
  // Le bloc apparaît quand le visiteur arrive dessus (une seule fois)
  useEffect(() => {
    if (!app) { setVu(true); return; }
    const el = refCorps.current;
    if (!el || typeof IntersectionObserver === 'undefined' || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) { setVu(true); return; }
    const obs = new IntersectionObserver(entrees => { if (entrees.some(e => e.isIntersecting)) { setVu(true); obs.disconnect(); } }, { rootMargin: '0px 0px -8% 0px' });
    obs.observe(el);
    return () => obs.disconnect();
  }, [app]);
  // Effet 3D : la photo se penche vers la souris
  const penche = (e: React.MouseEvent) => {
    const c = (e.target as HTMLElement).closest ? (e.target as HTMLElement).closest('.pp-cadre') as HTMLElement | null : null;
    if (!c) return;
    const b = c.getBoundingClientRect();
    const f = force === 'legere' ? 0.5 : force === 'forte' ? 1.7 : 1;
    c.style.setProperty('--rx', `${(-((e.clientY - b.top) / b.height - 0.5) * 12 * f).toFixed(2)}deg`);
    c.style.setProperty('--ry', `${(((e.clientX - b.left) / b.width - 0.5) * 14 * f).toFixed(2)}deg`);
  };
  const redresse = (e: React.MouseEvent) => {
    const c = (e.target as HTMLElement).closest ? (e.target as HTMLElement).closest('.pp-cadre') as HTMLElement | null : null;
    if (c && !c.contains(e.relatedTarget as Node)) { c.style.removeProperty('--rx'); c.style.removeProperty('--ry'); }
  };
  const classesCorps = ['pp-corps', sv && `pp-sv-${sv}`, sb && `pp-sb-${sb}`, (sv || sb) && `pp-sf-${force}`, app && `pp-app pp-app-${app} pp-vit-${vit}`, app && vu && 'pp-vu'].filter(Boolean).join(' ');
  const styleCorps = sv || sb ? ({ ['--pp-sv-couleur' as any]: couleurValide(p.survolCouleur) ? p.survolCouleur : r.couleurPrincipale } as React.CSSProperties) : undefined;
  const fond = couleurValide(p.fond) ? p.fond : '';
  const texte = fond ? textePourFond(fond, r.couleurTexte) : r.couleurTexte;
  const forme = typeof p.forme === 'string' && p.forme !== 'aucune' && Object.prototype.hasOwnProperty.call(FORMES_DESSIN, p.forme) ? p.forme : '';
  const esp = p.espacement === 'petit' || p.espacement === 'grand' ? p.espacement : 'moyen';
  const fmt = formatSection(p);
  return (
    <ContextePage.Provider value={{ ...ctx, fond, reglages: texte === r.couleurTexte ? r : { ...r, couleurTexte: texte } }}>
      <div className={`pp-sec pp-esp-${esp}`} style={{ ...(fond ? { background: fond } : {}), ...(fmt.vars as React.CSSProperties) }} {...fmt.attrs}>
        <div ref={refCorps} className={classesCorps} style={styleCorps} onMouseMove={sv === '3d' ? penche : undefined} onMouseOut={sv === '3d' ? redresse : undefined}>{children}</div>
        {forme && <FormeSVG forme={forme} hauteur={hauteurForme(p.formeHauteur)} retourner={p.formeRetourner === true} couleur={couleurValide(suivantFond) ? (suivantFond as string) : r.couleurFond} />}
      </div>
    </ContextePage.Provider>
  );
}

export function BlocSeparateur({ forme, hauteur, retourner, couleurHaut, couleurBas }: PropsSeparateur) {
  const { reglages: r } = useContext(ContextePage);
  return (
    <div aria-hidden="true" style={{ background: couleurValide(couleurHaut) ? couleurHaut : r.couleurFond, lineHeight: 0 }}>
      <FormeSVG forme={forme} hauteur={hauteurForme(hauteur)} retourner={retourner === true} couleur={couleurValide(couleurBas) ? couleurBas : r.couleurFond} />
    </div>
  );
}

// ─── BANDEAU D'ANNONCE ────────────────────────────────────────────────────────

const BANDEAU_HAUTEUR: Record<string, number> = { petit: 40, moyen: 56, grand: 80 };
const BANDEAU_TEXTE: Record<string, number> = { petit: 14, moyen: 17, grand: 22 };
const BANDEAU_LOGO: Record<string, number> = { petit: 22, moyen: 34, grand: 52 };
const BANDEAU_CHIFFRES: Record<string, number> = { petit: 14, moyen: 20, grand: 30 };
const BANDEAU_BORDURE: Record<string, number> = { fine: 1, moyenne: 3, epaisse: 6 };
const BANDEAU_VITESSE: Record<string, number> = { lente: 40, moyenne: 80, rapide: 160 };   // pixels par seconde

// Le visiteur ferme le bandeau (si permis) : on s'en souvient le temps de sa visite
function lireFerme(id: string | undefined): boolean {
  try { return !!id && window.sessionStorage.getItem(`pp-bandeau-${id}`) === '1'; } catch (e) { return false; }
}
function noterFerme(id: string | undefined) {
  try { if (id) window.sessionStorage.setItem(`pp-bandeau-${id}`, '1'); } catch (e) { /* stockage indisponible : le bandeau reviendra au prochain chargement */ }
}

// Police, graisse et italique du texte des annonces (listes fermées)
function varsBandeau(p: any): React.CSSProperties {
  const v: any = {};
  if (policeConnue(p.police)) v['--pp-bf'] = policeCSS(p.police);
  if (p.poids === 'normal') v['--pp-bp'] = 400; else if (p.poids === 'gras') v['--pp-bp'] = 700;
  if (p.italique === true) v['--pp-bi'] = 'italic';
  return v;
}

function AnnonceVue({ a, couleur, taille, hLogo, enLigne, copie, auChargement }: { a: AnnonceBandeau; couleur: string; taille: number; hLogo: number; enLigne: boolean; copie?: boolean; auChargement?: () => void }) {
  const lien = lienWeb(a.lien);
  const img = a.photoUrl
    ? <img src={a.photoUrl} alt={a.photoAlt || ''} draggable={false} onLoad={auChargement} style={{ display: 'block', height: hLogo, width: 'auto', maxWidth: '45vw', objectFit: 'contain', flexShrink: 0 }} />
    : null;
  const contenu = (
    <>
      {a.place !== 'droite' && img}
      {a.texte && <span style={{ fontSize: taille, fontFamily: 'var(--pp-bf, inherit)', fontWeight: 'var(--pp-bp, 600)', fontStyle: 'var(--pp-bi, normal)', lineHeight: 1.3, whiteSpace: enLigne ? 'nowrap' : 'normal', ...coupure }}>{a.texte}</span>}
      {a.place === 'droite' && img}
    </>
  );
  const style: React.CSSProperties = { display: 'inline-flex', alignItems: 'center', gap: 12, color: couleur, textDecoration: 'none', minWidth: 0, maxWidth: enLigne ? undefined : '100%' };
  return lien
    ? <a href={lien} target="_blank" rel="noopener noreferrer" tabIndex={copie ? -1 : undefined} style={style}>{contenu}</a>
    : <span style={style}>{contenu}</span>;
}

const deuxChiffres = (n: number) => (n < 10 ? `0${n}` : `${n}`);

function CompteRebours({ reste, p, couleur, mobile }: { reste: number; p: PropsBandeau; couleur: string; mobile: boolean }) {
  const taille = Math.round((BANDEAU_CHIFFRES[p.compteGrosseur] || 20) * (mobile ? 0.8 : 1));
  const chiffres = couleurValide(p.compteCouleur) ? p.compteCouleur : couleur;
  if (reste <= 0) {
    return p.compteApres === 'message' && p.compteMessage
      ? <span style={{ fontWeight: 700, fontSize: Math.max(14, taille), color: chiffres }}>{p.compteMessage}</span>
      : null;
  }
  const s = Math.floor(reste / 1000);
  const unites: [number, string][] = [];
  if (Math.floor(s / 86400) > 0) unites.push([Math.floor(s / 86400), 'j']);
  unites.push([Math.floor((s % 86400) / 3600), 'h'], [Math.floor((s % 3600) / 60), 'min'], [s % 60, 's']);
  const fondBoite = couleurValide(p.compteFondBoite) ? p.compteFondBoite : voile(couleur, '33');
  const lecture = unites.map(([v, u]) => `${v} ${u}`).join(' ');
  return (
    <span role="timer" aria-label={`${p.compteTexte || ''} ${lecture}`.trim()} style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap', gap: 8 }}>
      {p.compteTexte && <span style={{ fontWeight: 600, fontSize: Math.max(13, (BANDEAU_TEXTE[p.tailleTexte] || 17) - (mobile ? 2 : 0)) }}>{p.compteTexte}</span>}
      {p.compteStyle === 'texte'
        ? <b aria-hidden="true" style={{ fontSize: taille, color: chiffres, fontVariantNumeric: 'tabular-nums' }}>{unites.map(([v, u]) => `${deuxChiffres(v)} ${u}`).join('  ')}</b>
        : unites.map(([v, u]) => (
          <span key={u} aria-hidden="true" style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', minWidth: Math.round(taille * 1.9), padding: '3px 6px', borderRadius: 6, background: fondBoite, color: chiffres, lineHeight: 1.1 }}>
            <b style={{ fontSize: taille, fontVariantNumeric: 'tabular-nums' }}>{deuxChiffres(v)}</b>
            <span style={{ fontSize: Math.max(9, Math.round(taille * 0.42)), opacity: 0.85 }}>{u}</span>
          </span>
        ))}
    </span>
  );
}

export function BlocBandeau(p: PropsBandeau) {
  const { reglages: r, mobile, edition } = useContext(ContextePage);
  const annonces = (p.annonces || []).filter(a => a && (a.texte || a.photoUrl));
  const n = annonces.length;
  const fin = dateHeure(p.compte === 'oui' ? p.compteFin : '');
  const suivreHeure = fin !== null || dateHeure(p.debut) !== null || dateHeure(p.fin) !== null;
  const mode = p.mode === 'change' || p.mode === 'fixe' ? p.mode : 'defilant';
  const defile = mode === 'defilant' && n > 0 && !edition;
  const [maintenant, setMaintenant] = useState(() => Date.now());
  const [ferme, setFerme] = useState(() => lireFerme(p.id));
  const [i, setI] = useState(0);
  const [pause, setPause] = useState(false);
  const [rev, setRev] = useState(0);
  const [mesure, setMesure] = useState({ jeu: 0, zone: 0 });
  const refZone = useRef<HTMLDivElement>(null);
  const refJeu = useRef<HTMLDivElement>(null);
  const auto = mode === 'change' && n > 1 && !edition && !pause;
  const delai = Math.max(2, Number(p.delai) || 5);
  const cleAffichage = JSON.stringify([annonces, p.tailleTexte, p.grosseurLogos, p.hauteur, mobile, rev, p.police, p.poids, p.italique]);

  // Heure du visiteur : seulement si un compte à rebours ou des dates sont réglés
  useEffect(() => {
    if (!suivreHeure) return;
    setMaintenant(Date.now());
    const t = window.setInterval(() => setMaintenant(Date.now()), fin !== null ? 1000 : 30000);
    return () => window.clearInterval(t);
  }, [suivreHeure, fin]);

  // Annonces qui changent : éteint dans l'éditeur, au survol, et si l'appareil demande moins de mouvement
  useEffect(() => {
    if (!auto) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = window.setInterval(() => setI(k => (k + 1) % n), delai * 1000);
    return () => window.clearInterval(t);
  }, [auto, n, delai]);

  // Défilement continu : on mesure une série d'annonces pour la répéter jusqu'à remplir la largeur
  useEffect(() => {
    if (!defile) return;
    const mesurer = () => {
      const jeu = refJeu.current ? refJeu.current.offsetWidth : 0;
      const zone = refZone.current ? refZone.current.clientWidth : 0;
      setMesure(m => (m.jeu === jeu && m.zone === zone ? m : { jeu, zone }));
    };
    mesurer();
    window.addEventListener('resize', mesurer);
    return () => window.removeEventListener('resize', mesurer);
  }, [defile, cleAffichage]);

  const dansPeriode = bandeauVisible(p, maintenant);
  if (!edition && (ferme || !dansPeriode)) return null;
  if (!n && fin === null) return edition ? <Repere texte="Bandeau d’annonce : ajoutez une annonce" /> : null;

  const fond1 = couleurValide(p.fond) ? p.fond : '#1f2937';
  const fond2 = couleurValide(p.fond2) ? p.fond2 : fond1;
  const degrade = p.fondType === 'degrade';
  const sens = p.sens === 'vertical' ? 'to bottom' : p.sens === 'diagonal' ? '135deg' : 'to right';
  const fondCss = degrade ? `linear-gradient(${sens}, ${fond1}, ${fond2})` : fond1;
  const couleur = couleurValide(p.couleurTexte) ? p.couleurTexte : texteAuto(fond1, degrade ? fond2 : fond1);
  const hMin = BANDEAU_HAUTEUR[p.hauteur] || 56;
  const taille = Math.max(12, (BANDEAU_TEXTE[p.tailleTexte] || 17) - (mobile ? 2 : 0));
  const hLogo = Math.max(16, Math.min(Math.round((BANDEAU_LOGO[p.grosseurLogos] || 34) * (mobile ? 0.8 : 1)), hMin - 8));
  const bPx = BANDEAU_BORDURE[p.bordure] || 0;
  const bCouleur = couleurValide(p.couleurBordure) ? p.couleurBordure : r.couleurPrincipale;
  const marge = mobile ? 12 : 24;
  const espace = mobile ? 32 : 56;
  const fermable = p.fermable === 'oui';
  const reste = fin !== null ? fin - maintenant : 0;
  const compteVisible = fin !== null && (reste > 0 || (p.compteApres === 'message' && !!p.compteMessage));
  const compte = compteVisible
    ? <div style={{ display: 'flex', justifyContent: 'center', flex: mobile ? '1 1 100%' : '0 0 auto' }}><CompteRebours reste={reste} p={p} couleur={couleur} mobile={mobile} /></div>
    : null;

  const fleche = (cote: 'g' | 'd'): React.CSSProperties => ({
    position: 'absolute', top: '50%', [cote === 'g' ? 'left' : 'right']: 0, transform: 'translateY(-50%)', width: 32, height: 32, border: 'none', background: 'transparent',
    color: couleur, fontSize: 24, lineHeight: '32px', cursor: 'pointer', padding: 0,
  });

  let zone: React.ReactNode = null;
  if (n && mode === 'defilant') {
    if (defile) {
      const reps = mesure.jeu > 0 ? Math.min(40, Math.max(1, Math.ceil(mesure.zone / mesure.jeu))) : 1;
      const secondes = mesure.jeu > 0 ? (mesure.jeu * reps) / (BANDEAU_VITESSE[p.vitesse] || 80) : 0;
      const jeux: React.ReactNode[] = [];
      for (let k = 0; k < 2 * reps; k++) {
        jeux.push(
          <div key={k} ref={k === 0 ? refJeu : undefined} aria-hidden={k > 0 ? true : undefined} style={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>
            {annonces.map((a, j) => (
              <div key={j} style={{ display: 'flex', alignItems: 'center', marginRight: espace }}>
                <AnnonceVue a={a} couleur={couleur} taille={taille} hLogo={hLogo} enLigne copie={k > 0} auChargement={() => setRev(x => x + 1)} />
              </div>
            ))}
          </div>
        );
      }
      zone = (
        <div className={secondes ? 'pp-defile' : undefined}
          style={{ display: 'flex', alignItems: 'center', width: 'max-content', ['--pp-decal' as any]: '-50%', ...(secondes ? { animation: `${p.direction === 'droite' ? 'pp-defile-d' : 'pp-defile-g'} ${secondes}s linear infinite`, willChange: 'transform' } : {}) }}>
          {jeux}
        </div>
      );
    } else {
      zone = <div style={{ display: 'flex', alignItems: 'center' }}>{annonces.map((a, j) => <div key={j} style={{ marginRight: espace, flexShrink: 0 }}><AnnonceVue a={a} couleur={couleur} taille={taille} hLogo={hLogo} enLigne /></div>)}</div>;
    }
  } else if (n && mode === 'change') {
    const cour = Math.min(i, n - 1);
    zone = (
      <div style={{ position: 'relative', display: 'flex', justifyContent: 'center', padding: n > 1 && p.fleches !== 'non' ? '0 36px' : 0 }}>
        {n > 1 && p.fleches !== 'non' && <button type="button" aria-label="Annonce précédente" style={fleche('g')} onClick={() => setI((cour - 1 + n) % n)}>‹</button>}
        <div key={cour} className="pp-ban-anim" style={{ display: 'flex', justifyContent: 'center', textAlign: 'center', minWidth: 0, animation: edition ? undefined : 'pp-ban-fondu 0.5s ease' }}>
          <AnnonceVue a={annonces[cour]} couleur={couleur} taille={taille} hLogo={hLogo} enLigne={false} />
        </div>
        {n > 1 && p.fleches !== 'non' && <button type="button" aria-label="Annonce suivante" style={fleche('d')} onClick={() => setI((cour + 1) % n)}>›</button>}
      </div>
    );
  } else if (n) {
    zone = <div style={{ display: 'flex', justifyContent: 'center', textAlign: 'center' }}><AnnonceVue a={annonces[0]} couleur={couleur} taille={taille} hLogo={hLogo} enLigne={false} /></div>;
  }

  return (
    <div role="region" aria-label="Annonce" onMouseEnter={() => setPause(true)} onMouseLeave={() => setPause(false)}
      style={{ ...varsBandeau(p), position: 'relative', width: '100%', boxSizing: 'border-box', background: fondCss, color: couleur, minHeight: hMin, display: 'flex', alignItems: 'center', justifyContent: 'center', flexWrap: mobile ? 'wrap' : 'nowrap', gap: mobile ? 6 : 24, padding: `${mobile ? 6 : 0}px ${fermable ? 44 : marge}px ${mobile ? 6 : 0}px ${marge}px`, borderBottom: bPx ? `${bPx}px solid ${bCouleur}` : undefined }}>
      {p.comptePlace === 'gauche' && compte}
      {zone && <div ref={refZone} style={{ flex: mobile && compteVisible ? '1 1 100%' : '1 1 0', minWidth: 0, overflow: 'hidden' }}>{zone}</div>}
      {p.comptePlace !== 'gauche' && compte}
      {fermable && (
        <button type="button" aria-label="Fermer le bandeau" onClick={() => { if (edition) return; noterFerme(p.id); setFerme(true); }}
          style={{ position: 'absolute', right: 6, top: mobile ? 6 : '50%', transform: mobile ? undefined : 'translateY(-50%)', width: 32, height: 32, border: 'none', background: 'transparent', color: couleurValide(p.fermeCouleur) ? p.fermeCouleur : couleur, fontSize: 20, lineHeight: '32px', cursor: 'pointer', padding: 0 }}>✕</button>
      )}
      {edition && !dansPeriode && <span style={{ position: 'absolute', left: 6, top: 2, fontSize: 11, background: '#fff', color: '#b45309', padding: '1px 6px', borderRadius: 4 }}>Caché sur le site (hors des dates)</span>}
    </div>
  );
}

// Polices des titres, du menu et des boutons (réglées dans « Page et couleurs »)
export function cssTypo(r: ReglagesPage): string {
  const out: string[] = [];
  if (policeConnue(r.policeTitres)) out.push(`.pp h1, .pp h2, .pp h3 { font-family: ${policeCSS(r.policeTitres)}; }`);
  const lien: string[] = [];
  if (policeConnue(r.menuPolice)) lien.push(`font-family: ${policeCSS(r.menuPolice)} !important;`);
  if (r.menuPoids === 'normal' || r.menuPoids === 'gras') lien.push(`font-weight: ${r.menuPoids === 'gras' ? 700 : 400} !important;`);
  const tm = ({ petit: 13, grand: 16, tres: 18 } as Record<string, number>)[r.menuTaille];
  if (tm) lien.push(`font-size: ${tm}px !important;`);
  if (lien.length) out.push(`.pp .pp-lien { ${lien.join(' ')} }`);
  const bou: string[] = [];
  if (r.boutonsPoids === 'normal' || r.boutonsPoids === 'gras') bou.push(`font-weight: ${r.boutonsPoids === 'gras' ? 700 : 400} !important;`);
  if (r.boutonsMajuscules === true) bou.push('text-transform: uppercase !important; letter-spacing: 0.06em;');
  if (bou.length) out.push(`.pp .pp-btn, .pp .pp-bouton { ${bou.join(' ')} }`);
  return out.join('\n');
}

// Effets au survol des liens du menu (réglés dans « Page et couleurs »)
export function cssMenu(r: ReglagesPage): string {
  const nb = (v: any, min: number, max: number, def: number) => { const x = Number(v); return isFinite(x) ? Math.min(max, Math.max(min, x)) : def; };
  const t = r.menuVitesse === 'lente' ? '0.5s' : r.menuVitesse === 'rapide' ? '0.15s' : '0.28s';
  const cp = r.couleurPrincipale;
  const cSurvol = couleurValide(r.menuCouleurSurvol) ? r.menuCouleurSurvol : cp;
  const cPast = couleurValide(r.menuCouleurPastille) ? r.menuCouleurPastille : cp;
  const cPast2 = r.menuPastilleDegrade && couleurValide(r.menuCouleurPastille2) ? r.menuCouleurPastille2 : cPast;
  const cLueur = couleurValide(r.menuCouleurLueur) ? r.menuCouleurLueur : cp;
  // Mouvements combinables : grossir, incliner, soulever
  const transf: string[] = [];
  if (r.menuGrossir) transf.push(`scale(${(nb(r.menuGrossirForce, 102, 160, 114) / 100).toFixed(2)})`);
  if (r.menuIncliner) transf.push(`rotate(${-nb(r.menuInclinerAngle, 1, 15, 4)}deg)`);
  if (r.menuSoulevement) transf.push(`translateY(-${nb(r.menuSoulevementHauteur, 1, 12, 3)}px)`);
  const base = transf.join(' ');
  const regles: string[] = [];
  const ombres: string[] = [];
  if (base) regles.push(`transform: ${base};`);
  if (r.menuPastille) {
    regles.push(r.menuPastilleDegrade ? `background-image: linear-gradient(135deg, ${cPast}, ${cPast2});` : `background-color: ${cPast};`, `color: ${texteAuto(cPast, cPast2)} !important;`);
    if (r.menuPastilleOmbre) ombres.push('0 6px 14px rgba(0,0,0,0.28)');
  } else if (r.menuCouleur) regles.push(`color: ${cSurvol} !important;`);
  if (r.menuBordure) ombres.push(`inset 0 0 0 ${nb(r.menuBordureEpaisseur, 1, 4, 2)}px ${cSurvol}`);
  if (ombres.length) regles.push(`box-shadow: ${ombres.join(', ')};`);
  if (r.menuLueur) { const f = nb(r.menuLueurForce, 1, 10, 5); regles.push(`text-shadow: 0 0 ${f * 2}px ${cLueur}, 0 0 ${f * 4}px ${cLueur};`); }
  // Secousse : 1 à 5 fois, ou en continu tant que la souris reste dessus
  let secousse = '';
  let animation = '';
  if (r.menuSecouer) {
    const force = nb(r.menuSecouerForce, 1, 10, 3);
    const duree = (0.95 - (nb(r.menuSecouerVitesse, 1, 10, 5) - 1) * 0.085).toFixed(2);
    const fois = Math.round(nb(r.menuSecouerNombre, 0, 5, 3));
    const axe = r.menuSecouerSens === 'vertical' ? 'Y' : 'X';
    const pos = (d: number) => `transform: ${base ? `${base} ` : ''}translate${axe}(${d}px);`;
    secousse = `@keyframes pp-menu-secoue { 0%, 100% { ${pos(0)} } 20% { ${pos(-force)} } 40% { ${pos(force)} } 60% { ${pos(-force)} } 80% { ${pos(force)} } }`;
    animation = `animation: pp-menu-secoue ${duree}s ease-in-out ${fois === 0 ? 'infinite' : fois};`;
  }
  const epaisseur = nb(r.menuSouligneEpaisseur, 1, 6, 2);
  const avecPadding = r.menuPastille || r.menuBordure;
  return `
        .pp .pp-lien { position: relative; transition: transform ${t} ease, color ${t} ease, background-color ${t} ease, box-shadow ${t} ease, text-shadow ${t} ease;${avecPadding ? ' border-radius: 999px;' : ''} }
        ${r.menuSouligne ? `.pp .pp-lien::after { content: ''; position: absolute; left: 0; bottom: 0; width: 0; height: ${epaisseur}px; background: currentColor; transition: width ${t} ease; }` : ''}
        ${avecPadding ? '@media (min-width: 769px) { .pp .pp-lien { padding: 6px 14px !important; } }' : ''}
        ${secousse}
        @media (hover: hover) { .pp .pp-lien:hover, .pp .pp-lien:focus-visible { ${regles.join(' ')} } ${r.menuSouligne ? '.pp .pp-lien:hover::after, .pp .pp-lien:focus-visible::after { width: 100%; }' : ''} }
        ${animation ? `@media (hover: hover) and (prefers-reduced-motion: no-preference) { .pp .pp-lien:hover { ${animation} } }` : ''}`;
}

export function RenduBloc({ type, props, suivantFond }: { type: TypeBloc; props: any; suivantFond?: string }) {
  if (type === 'Separateur') return <BlocSeparateur {...props} />;
  if (type === 'Bandeau') return <BlocBandeau {...props} />;
  return <Habillage props={props} suivantFond={suivantFond}><ContenuBloc type={type} props={props} /></Habillage>;
}