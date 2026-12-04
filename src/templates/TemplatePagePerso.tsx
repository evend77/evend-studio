// CHEMIN : src/templates/TemplatePagePerso.tsx
// e-Vend Studio — Template « Page personnalisée » (vitrine-perso) : le site public.
// Menu (hamburger sur mobile), blocs choisis par le gestionnaire, pied de page.

import { useState } from 'react';
import BoutiqueInfolettre from '../components/BoutiqueInfolettre';
import PolitiquesVitrine from '../components/PolitiquesVitrine';
import { texteSur, useCacherBadge, useLargeur, voile } from './communVitrine';
import { adressePolices, AUCUN_ADDON, bandeauVisible, blocsDuMenu, completerPage, couleurSuivante, policeCSS } from './pagePersoCommun';
import type { AddonsPage } from './pagePersoCommun';
import { ContextePage, CSS_SECTIONS, cssMenu, cssTypo, RenduBloc } from './BlocsPagePerso';

interface Props {
  config?: any;          // sites.config au complet
  siteId?: number;
  vendeurId?: number;
  addons?: AddonsPage;   // add-ons actifs (jamais en démo)
}

export default function TemplatePagePerso({ config: configSite, siteId, vendeurId, addons = AUCUN_ADDON }: Props) {
  const page = completerPage(configSite && configSite.pagePerso);
  const r = page.root.props;
  const { racine, largeur } = useLargeur();
  const mobile = largeur <= 768;
  const vid = vendeurId || 0;
  const cacherBadge = useCacherBadge(vid || undefined);
  const [menu, setMenu] = useState(false);
  const police = policeCSS(r.police);
  const urlPolices = adressePolices(r, page.content);
  const cp = r.couleurPrincipale;
  const cs = r.couleurSecondaire;
  const cf = r.couleurFond;
  const ct = r.couleurTexte;
  const surCs = texteSur(cs);
  const pale = (a: string) => voile(surCs === '#fff' ? '#ffffff' : '#111111', a);

  // Menu : les titres des blocs qui ont du contenu (5 au maximum)
  const liens = blocsDuMenu(page.content, addons);

  const aller = (id: string) => {
    setMenu(false);
    racine.current?.querySelector(`[data-ancre="${id}"]`)?.scrollIntoView({ behavior: 'smooth' });
  };

  const lienMenu = (id: string, nom: string, style: React.CSSProperties) => (
    <button type="button" key={id} className="pp-lien" onClick={() => aller(id)} style={{ color: ct, ...style }}>{nom}</button>
  );

  return (
    <div ref={racine} className="pp" style={{ fontFamily: police, background: cf, color: ct, minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {!!urlPolices && <link rel="stylesheet" href={urlPolices} />}
      <style>{`
        :where(.pp) *, :where(.pp) *::before, :where(.pp) *::after { margin: 0; padding: 0; box-sizing: border-box; }
        .pp [data-ancre] { scroll-margin-top: 64px; }
        .pp .pp-lien { background: none; border: none; cursor: pointer; font-family: inherit; }
        ${cssMenu(r)}
        ${cssTypo(r)}
        .pp .pp-btn { display: inline-block; background: ${cp}; color: ${r.couleurTexteBouton}; padding: 12px 28px; border-radius: 6px; font-size: 15px; font-weight: 600; text-decoration: none; }
        .pp .pp-btn:hover { opacity: 0.88; }
        ${CSS_SECTIONS}
      `}</style>

      {/* NAVIGATION */}
      <nav style={{ position: 'sticky', top: 0, zIndex: 200, background: cf, borderBottom: `1px solid ${voile(cp, '33')}` }}>
        <div style={{ maxWidth: 1100, margin: '0 auto', padding: mobile ? '0 16px' : '0 24px', height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
          <span style={{ fontSize: 20, fontWeight: 700, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {r.logoUrl ? <img src={r.logoUrl} alt={r.nom} style={{ height: 36, maxWidth: '100%', objectFit: 'contain', verticalAlign: 'middle' }} /> : r.nom}
          </span>
          {liens.length > 0 && (mobile
            ? <button type="button" aria-label="Menu" aria-expanded={menu} onClick={() => setMenu(m => !m)} style={{ background: 'none', border: 'none', color: ct, fontSize: 24, cursor: 'pointer', padding: 8, flexShrink: 0 }}>{menu ? '✕' : '☰'}</button>
            : <div style={{ display: 'flex', gap: 24, minWidth: 0 }}>
                {liens.map(b => lienMenu(b.props.id, b.props.titre, { fontSize: 14, fontWeight: 500, minWidth: 0, maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }))}
              </div>
          )}
        </div>
        {mobile && menu && (
          <div style={{ borderTop: `1px solid ${voile(cp, '22')}`, padding: '8px 16px 16px' }}>
            {liens.map(b => lienMenu(b.props.id, b.props.titre, { display: 'block', width: '100%', textAlign: 'left', padding: '13px 0', fontSize: 15 }))}
          </div>
        )}
      </nav>

      {/* BLOCS */}
      <main style={{ flex: 1 }}>
        <ContextePage.Provider value={{ reglages: r, mobile, edition: false, addons, siteId, vendeurId: vid }}>
          {page.content.map((b, i) => {
            // Le bloc qui suit : on saute ceux qui ne s'affichent pas (add-on éteint, publicité)
            let suivant: typeof page.content[number] | undefined;
            for (let j = i + 1; j < page.content.length && !suivant; j++) {
              const t = page.content[j].type;
              if (!((t === 'Reservation' && !addons.reservation) || (t === 'Abonnement' && !addons.abonnement) || t === 'Sponsors' || (t === 'Bandeau' && !bandeauVisible(page.content[j].props, Date.now())))) suivant = page.content[j];
            }
            return (
            <div key={b.props.id} data-ancre={b.props.id} style={b.type === 'Bandeau' && b.props.fixe === 'oui' ? { position: 'sticky', top: 65, zIndex: 150 } : undefined}>
              <RenduBloc type={b.type} props={b.props} suivantFond={couleurSuivante(suivant, r)} />
            </div>
            );
          })}
        </ContextePage.Provider>
      </main>

      {/* PIED DE PAGE */}
      <footer style={{ padding: '24px 16px', background: cs, textAlign: 'center' }}>
        {!!vid && !!siteId && (
          <div style={{ maxWidth: 900, margin: '0 auto 16px' }}>
            <BoutiqueInfolettre gestionnaireId={vid} couleur={cp}
              theme={{ titre: surCs, doux: pale('99'), bord: 'transparent', champFond: cf, champBord: voile(cp, '40'), champTexte: ct, boutonTexte: r.couleurTexteBouton }} />
          </div>
        )}
        <p style={{ fontSize: 12, color: pale('8c') }}>
          {r.nom}
          {!cacherBadge && <> — Propulsé par <a href="https://e-vendstudio.ca" target="_blank" rel="noopener noreferrer" style={{ color: cp, textDecoration: 'none' }}>e-Vend Studio</a></>}
        </p>
        {!!vid && (
          <div style={{ fontSize: 12, color: pale('8c'), marginTop: 10 }}>
            <PolitiquesVitrine gestionnaireId={vid} toujours={[{ slug: 'confidentialite', nom: 'Politique de confidentialité' }]} />
          </div>
        )}
      </footer>
    </div>
  );
}