// CHEMIN : src/templates/BlocsPagePerso.tsx
// e-Vend Studio — Les blocs de la « Page personnalisée ». Utilisés par le site public ET par l'aperçu de l'éditeur.
// Aucun code de Puck ici : les visiteurs ne le chargent pas.

import { createContext, useContext } from 'react';
import AddonContactVitrine from '../addons/contact/AddonContactVitrine';
import AddonReservationEcole from '../addons/reservation-ecole/AddonReservationEcole';
import AddonAbonnementEcole from '../addons/abonnement-ecole/AddonAbonnementEcole';
import AddonPubSponsor from '../addons/pub-sponsor/AddonPubSponsor';
import { lienWeb, voile } from './communVitrine';
import { AUCUN_ADDON, lecteurVideo, policeCSS, REGLAGES_DEFAUT } from './pagePersoCommun';
import type { AddonsPage, PropsContact, PropsSectionAddon, PropsSponsors, PropsFAQ, PropsGalerie, PropsHoraires, PropsServices, PropsTemoignages, PropsTexteImage, PropsTitre, PropsVideo, ReglagesPage, TypeBloc } from './pagePersoCommun';

export interface InfosPage {
  reglages: ReglagesPage;
  mobile: boolean;
  edition: boolean;   // dans l'éditeur : un bloc vide montre un repère, pour qu'on puisse le sélectionner
  addons: AddonsPage;
  siteId?: number;
  vendeurId?: number;
}

export const ContextePage = createContext<InfosPage>({ reglages: REGLAGES_DEFAUT, mobile: false, edition: false, addons: AUCUN_ADDON });

const marge = (mobile: boolean) => (mobile ? '40px 16px' : '64px 24px');
const coupure: React.CSSProperties = { overflowWrap: 'anywhere' };

function Repere({ texte }: { texte: string }) {
  const { reglages: r, edition } = useContext(ContextePage);
  if (!edition) return null;
  return <div style={{ margin: 16, padding: 24, textAlign: 'center', border: `2px dashed ${voile(r.couleurTexte, '44')}`, borderRadius: 8, fontSize: 14, color: voile(r.couleurTexte, '99') }}>{texte}</div>;
}

function TitreSection({ children }: { children: string }) {
  const { reglages: r } = useContext(ContextePage);
  return <h2 style={{ fontSize: 'clamp(22px, 3.5vw, 34px)', fontWeight: 700, color: r.couleurTexte, lineHeight: 1.2, ...coupure }}>{children}</h2>;
}

export function BlocTitre({ surtitre, titre, sousTitre, alignement }: PropsTitre) {
  const { reglages: r, mobile } = useContext(ContextePage);
  if (!surtitre && !titre && !sousTitre) return <Repere texte="Titre vide" />;
  const aligne = alignement === 'gauche' ? 'left' : alignement === 'droite' ? 'right' : 'center';
  return (
    <section style={{ padding: marge(mobile) }}>
      <div style={{ maxWidth: 900, margin: '0 auto', textAlign: aligne }}>
        {surtitre && <p style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase', color: r.couleurPrincipale, marginBottom: 12, ...coupure }}>{surtitre}</p>}
        {titre && <h2 style={{ fontSize: 'clamp(30px, 6vw, 56px)', fontWeight: 700, color: r.couleurTexte, lineHeight: 1.1, ...coupure }}>{titre}</h2>}
        {sousTitre && <p style={{ fontSize: 'clamp(15px, 2.4vw, 19px)', color: voile(r.couleurTexte, 'bb'), lineHeight: 1.6, marginTop: 16, whiteSpace: 'pre-line', ...coupure }}>{sousTitre}</p>}
      </div>
    </section>
  );
}

export function BlocTexteImage({ titre, texte, photoUrl, photoAlt, position, boutonTexte, boutonLien }: PropsTexteImage) {
  const { mobile, reglages: r } = useContext(ContextePage);
  const lien = lienWeb(boutonLien);
  const bouton = !!boutonTexte && !!lien;
  if (!titre && !texte && !photoUrl && !bouton) return <Repere texte="Texte et image : bloc vide" />;
  const deux = !mobile && !!photoUrl;
  return (
    <section style={{ padding: marge(mobile) }}>
      <div style={{ maxWidth: 1000, margin: '0 auto', display: 'grid', gridTemplateColumns: deux ? 'repeat(2, minmax(0, 1fr))' : 'minmax(0, 1fr)', gap: mobile ? 20 : 48, alignItems: 'center' }}>
        {photoUrl && <img src={photoUrl} alt={photoAlt} loading="lazy" style={{ display: 'block', width: '100%', aspectRatio: '4 / 3', objectFit: 'cover', borderRadius: 10, order: deux && position !== 'gauche' ? 2 : 0 }} />}
        <div style={{ minWidth: 0, order: 1 }}>
          {titre && <TitreSection>{titre}</TitreSection>}
          {texte && <p style={{ fontSize: 16, color: voile(r.couleurTexte, 'cc'), lineHeight: 1.75, marginTop: titre ? 16 : 0, whiteSpace: 'pre-line', ...coupure }}>{texte}</p>}
          {bouton && <a className="pp-btn" href={lien} target="_blank" rel="noopener noreferrer" style={{ marginTop: 24 }}>{boutonTexte}</a>}
        </div>
      </div>
    </section>
  );
}

export function BlocGalerie({ titre, photos }: PropsGalerie) {
  const { mobile, reglages: r } = useContext(ContextePage);
  const visibles = (photos || []).filter(p => p && p.url);
  if (!visibles.length) return <Repere texte="Galerie : ajoutez des photos" />;
  return (
    <section style={{ padding: marge(mobile) }}>
      <div style={{ maxWidth: 1000, margin: '0 auto' }}>
        {titre && <div style={{ textAlign: 'center', marginBottom: 24 }}><TitreSection>{titre}</TitreSection></div>}
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${mobile ? 2 : 3}, minmax(0, 1fr))`, gap: mobile ? 8 : 14, alignItems: 'start' }}>
          {visibles.map((p, i) => (
            <figure key={i} style={{ minWidth: 0 }}>
              <img src={p.url} alt={p.legende} loading="lazy" style={{ display: 'block', width: '100%', aspectRatio: '1 / 1', objectFit: 'cover', borderRadius: 8 }} />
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
      {introduction && <p style={{ textAlign: 'center', color: voile(r.couleurTexte, 'bb'), lineHeight: 1.7, marginBottom: 24, whiteSpace: 'pre-line', ...coupure }}>{introduction}</p>}
      {liste.map((s, i) => (
        <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, padding: '16px 0', borderBottom: `1px solid ${voile(r.couleurTexte, '1f')}` }}>
          <div style={{ minWidth: 0 }}>
            <p style={{ fontSize: 17, fontWeight: 600, ...coupure }}>{s.nom}</p>
            {s.description && <p style={{ fontSize: 14, color: voile(r.couleurTexte, '99'), lineHeight: 1.6, marginTop: 4, whiteSpace: 'pre-line', ...coupure }}>{s.description}</p>}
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
          <span style={{ fontWeight: 600, minWidth: 0, ...coupure }}>{j.jour}</span>
          <span style={{ color: voile(r.couleurTexte, 'bb'), textAlign: 'right', minWidth: 0, ...coupure }}>{j.heures}</span>
        </div>
      ))}
      {note && <p style={{ fontSize: 13, color: voile(r.couleurTexte, '99'), textAlign: 'center', marginTop: 16, whiteSpace: 'pre-line', ...coupure }}>{note}</p>}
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
          <figure key={i} style={{ flex: mobile ? '1 1 100%' : '0 1 310px', minWidth: 0, padding: 24, borderRadius: 10, border: `1px solid ${voile(r.couleurPrincipale, '55')}` }}>
            <blockquote style={{ fontSize: 15, lineHeight: 1.7, color: voile(r.couleurTexte, 'dd'), whiteSpace: 'pre-line', ...coupure }}>{t.texte}</blockquote>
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
          <summary style={{ cursor: 'pointer', padding: '15px 0', fontWeight: 600, ...coupure }}>{q.question}</summary>
          {q.reponse && <p style={{ paddingBottom: 16, fontSize: 15, lineHeight: 1.7, color: voile(r.couleurTexte, 'bb'), whiteSpace: 'pre-line', ...coupure }}>{q.reponse}</p>}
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
      {legende && <p style={{ fontSize: 13, color: voile(r.couleurTexte, '99'), textAlign: 'center', marginTop: 10, ...coupure }}>{legende}</p>}
    </Section>
  );
}

// ─── ADD-ONS ──────────────────────────────────────────────────────────────────

// Catégorie des publicités commanditaires demandées par ce site
const CATEGORIE_PUB = 'general';   // comme les autres vitrines

// Couleurs de la page, au format attendu par les add-ons
function themeAddon(r: ReglagesPage) {
  const police = policeCSS(r.police);
  return {
    primary: r.couleurPrincipale, bg: r.couleurFond, cardBg: voile(r.couleurTexte, '08'), border: voile(r.couleurTexte, '1f'),
    text: r.couleurTexte, textDim: voile(r.couleurTexte, '99'), fontTitre: police, fontTexte: police,
  };
}

export function BlocContact({ titre, introduction, boutonTexte, confirmation }: PropsContact) {
  const { reglages: r, mobile, edition, vendeurId } = useContext(ContextePage);
  const theme = themeAddon(r);
  return (
    <Section titre={titre} largeur={700}>
      {introduction && <p style={{ textAlign: 'center', color: theme.textDim, lineHeight: 1.7, marginBottom: 24, whiteSpace: 'pre-line', ...coupure }}>{introduction}</p>}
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
  const { reglages: r, edition, addons, siteId } = useContext(ContextePage);
  if (edition) return <CarteAddon icone="📅" nom={titre || 'Réservation'} actif={addons.reservation} siActif="Vos disponibilités s’affichent ici sur votre site." />;
  if (!addons.reservation || !siteId) return null;
  return <AddonReservationEcole theme={themeAddon(r)} data={{ siteId, reservationActive: true, generique: true, titreLabel: surtitre, titre, labelBoutonHeader: '' }} />;
}

export function BlocAbonnement({ surtitre, titre }: PropsSectionAddon) {
  const { reglages: r, edition, addons, siteId } = useContext(ContextePage);
  if (edition) return <CarteAddon icone="💳" nom={titre || 'Abonnement'} actif={addons.abonnement} siActif="Vos forfaits s’affichent ici sur votre site." />;
  if (!addons.abonnement || !siteId) return null;
  return <AddonAbonnementEcole theme={themeAddon(r)} data={{ siteId, abonnementActif: true, titreLabel: surtitre, titre }} />;
}

export function BlocSponsors({ titre }: PropsSponsors) {
  const { reglages: r, edition, addons, vendeurId } = useContext(ContextePage);
  if (edition) return <CarteAddon icone="⭐" nom={titre || 'Sponsors'} actif={addons.sponsors} siActif="La publicité d’un commanditaire s’affiche ici quand il y en a une." />;
  if (!addons.sponsors || !vendeurId) return null;
  return <AddonPubSponsor theme={themeAddon(r)} data={{ siteId: vendeurId, gestionnaireId: vendeurId, pubActive: true, categorieSite: CATEGORIE_PUB, titreLabel: titre }} />;
}

export function RenduBloc({ type, props }: { type: TypeBloc; props: any }) {
  if (type === 'Titre') return <BlocTitre {...props} />;
  if (type === 'TexteImage') return <BlocTexteImage {...props} />;
  if (type === 'Galerie') return <BlocGalerie {...props} />;
  if (type === 'Services') return <BlocServices {...props} />;
  if (type === 'Horaires') return <BlocHoraires {...props} />;
  if (type === 'Temoignages') return <BlocTemoignages {...props} />;
  if (type === 'FAQ') return <BlocFAQ {...props} />;
  if (type === 'Video') return <BlocVideo {...props} />;
  if (type === 'Contact') return <BlocContact {...props} />;
  if (type === 'Reservation') return <BlocReservation {...props} />;
  if (type === 'Abonnement') return <BlocAbonnement {...props} />;
  if (type === 'Sponsors') return <BlocSponsors {...props} />;
  return null;
}