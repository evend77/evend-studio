// CHEMIN : src/templates/BlocsPagePerso.tsx
// e-Vend Studio — Les blocs de la « Page personnalisée ». Utilisés par le site public ET par l'aperçu de l'éditeur.
// Aucun code de Puck ici : les visiteurs ne le chargent pas.

import { createContext, useContext } from 'react';
import { lienWeb, voile } from './communVitrine';
import { REGLAGES_DEFAUT } from './pagePersoCommun';
import type { PropsGalerie, PropsTexteImage, PropsTitre, ReglagesPage, TypeBloc } from './pagePersoCommun';

export interface InfosPage {
  reglages: ReglagesPage;
  mobile: boolean;
  edition: boolean;   // dans l'éditeur : un bloc vide montre un repère, pour qu'on puisse le sélectionner
}

export const ContextePage = createContext<InfosPage>({ reglages: REGLAGES_DEFAUT, mobile: false, edition: false });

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

export function RenduBloc({ type, props }: { type: TypeBloc; props: any }) {
  if (type === 'Titre') return <BlocTitre {...props} />;
  if (type === 'TexteImage') return <BlocTexteImage {...props} />;
  if (type === 'Galerie') return <BlocGalerie {...props} />;
  return null;
}