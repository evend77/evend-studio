// src/templates/TemplateRetro.tsx
// e-Vend Studio — Template « Rétro » (vitrine-retro)
// L'allure des premiers sites de la fin des années 90 : bandeau défilant, menu à
// gauche aux liens bleus soulignés, fenêtres en relief, compteur de visiteurs,
// bandes « en construction ». Adapté au téléphone (menu hamburger).
// Add-ons branchés ici : Contact (« livre d'or »), Pub sponsor, « Cacher Propulsé par », Infolettre.

import { useEffect, useState } from 'react';
import AddonContactVitrine from '../addons/contact/AddonContactVitrine';
import AddonPubSponsor from '../addons/pub-sponsor/AddonPubSponsor';
import AddonsReservationVitrine, { PropsReservationVitrine } from '../addons/vitrine/AddonsReservationVitrine';
import BoutiqueInfolettre from '../components/BoutiqueInfolettre';
import { completer, lienWeb, pex, texteSur, useCacherBadge, useLargeur, voile } from './communVitrine';

// ─── TYPES ────────────────────────────────────────────────────────────────────

export interface ServiceRetro { nom: string; desc: string; prix: string; nouveau: boolean; }
export interface PhotoRetro { url: string; legende: string; }
export interface NouvelleRetro { date: string; texte: string; }
export interface LienRetro { nom: string; url: string; }
export type PoliceRetro = 'times' | 'comic' | 'courier';
export type SectionRetro = 'bandeau' | 'services' | 'photos' | 'nouvelles' | 'liens' | 'contact' | 'compteur' | 'construction';

export interface ConfigRetro {
  nom: string;
  slogan: string;
  texteBandeau: string;
  titreBienvenue: string;
  bienvenue: string;
  photo: string;
  titreServices: string;
  services: ServiceRetro[];
  titrePhotos: string;
  photos: PhotoRetro[];
  titreNouvelles: string;
  nouvelles: NouvelleRetro[];
  titreLiens: string;
  liens: LienRetro[];
  titreContact: string;
  telephone: string;
  courriel: string;
  adresse: string;
  compteur: number;
  texteConstruction: string;
  miseAJour: string;
  couleurFond: string;
  couleurPanneau: string;
  couleurTexte: string;
  couleurTitre: string;
  couleurLien: string;
  police: PoliceRetro;
  etoiles: boolean;
  sections: Record<SectionRetro, boolean>;
}

// ─── CONTENU PAR DÉFAUT (démo, commerce fictif) — photos Pexels ───────────────

export const CONFIG_RETRO_DEFAUT: ConfigRetro = {
  nom: 'Chez Gaston',
  slogan: 'Le petit café qui n’a pas changé (et c’est tant mieux)',
  texteBandeau: '★ BIENVENUE SUR NOTRE SITE WEB ★ Du bon café depuis toujours ★ Venez nous voir ! ★',
  titreBienvenue: 'Bienvenue, cher internaute !',
  bienvenue: 'Vous êtes sur la page officielle de Chez Gaston. Prenez le temps de visiter, de regarder nos photos et de signer notre livre d’or avant de partir.\n\nAucune connexion téléphonique ne sera interrompue.',
  photo: pex(12821604, 700),
  titreServices: 'Nos spécialités',
  services: [
    { nom: 'Café filtre', desc: 'Toujours chaud, toujours prêt.', prix: '2 $', nouveau: false },
    { nom: 'Croissants du matin', desc: 'Cuits sur place.', prix: '4 $', nouveau: false },
    { nom: 'Pâtisserie du jour', desc: 'Demandez à Gaston.', prix: '5 $', nouveau: true },
  ],
  titrePhotos: 'Album photos',
  photos: [
    { url: pex(1775034, 500), legende: 'Nos croissants' },
    { url: pex(6215300, 500), legende: 'La pause' },
    { url: pex(16716576, 500), legende: 'La salle' },
  ],
  titreNouvelles: 'Quoi de neuf ?',
  nouvelles: [
    { date: 'Cette semaine', texte: 'Notre site web est en ligne !' },
    { date: 'Bientôt', texte: 'Une nouvelle recette de tarte.' },
  ],
  titreLiens: 'Mes liens préférés',
  liens: [],
  titreContact: 'Signez notre livre d’or',
  telephone: '',
  courriel: '',
  adresse: '',
  compteur: 1284,
  texteConstruction: 'SITE EN CONSTRUCTION',
  miseAJour: 'novembre 2026',
  couleurFond: '#008080',
  couleurPanneau: '#c0c0c0',
  couleurTexte: '#000000',
  couleurTitre: '#000080',
  couleurLien: '#0000ee',
  police: 'times',
  etoiles: false,
  sections: { bandeau: true, services: true, photos: true, nouvelles: true, liens: true, contact: true, compteur: true, construction: true },
};

export const completerRetro = (c: any): ConfigRetro => completer(CONFIG_RETRO_DEFAUT, c);

// Contenu enregistré de la vitrine : config.vitrineRetro. La clé config.retro appartient à la boutique
// « Simplisse Rétro » ; on la relit seulement si elle contient une ancienne sauvegarde de CETTE vitrine
// (ces deux champs à la racine n'existent pas dans la boutique).
export const lireConfigRetro = (config: any): any => {
  if (config?.vitrineRetro) return config.vitrineRetro;
  const ancien = config?.retro;
  return typeof ancien?.couleurPanneau === 'string' && typeof ancien?.texteBandeau === 'string' ? ancien : undefined;
};

export const POLICES_RETRO: Record<PoliceRetro, { nom: string; texte: string }> = {
  times:   { nom: 'Times New Roman', texte: "'Times New Roman', Times, serif" },
  comic:   { nom: 'Comic Sans',      texte: "'Comic Sans MS', 'Comic Neue', cursive" },
  courier: { nom: 'Machine à écrire', texte: "'Courier New', Courier, monospace" },
};

const RELIEF = '2px solid; border-color: #ffffff #404040 #404040 #ffffff';
const CREUX = '2px solid; border-color: #404040 #ffffff #ffffff #404040';
const CIEL = [[12, 18], [48, 70], [83, 31], [130, 96], [164, 14], [27, 122], [101, 150], [175, 133], [66, 181], [148, 187]]
  .map(([x, y], i) => `radial-gradient(${i % 3 ? 1 : 2}px ${i % 3 ? 1 : 2}px at ${x}px ${y}px, #fff, transparent)`).join(',');

// ─── COMPOSANT ────────────────────────────────────────────────────────────────

interface Props extends PropsReservationVitrine {
  config?: Partial<ConfigRetro>;
  vendeurId?: number;
  pubActive?: boolean;
  isPreview?: boolean;
}

export default function TemplateRetro({ config: partiel, vendeurId, pubActive, isPreview, siteId, reservationActive, abonnementActif }: Props) {
  const c = completerRetro(partiel);
  const police = (POLICES_RETRO[c.police] || POLICES_RETRO.times).texte;
  const fond = c.couleurFond, panneau = c.couleurPanneau, texte = c.couleurTexte, titre = c.couleurTitre, lien = c.couleurLien;
  const surFond = texteSur(fond);

  const { racine, largeur } = useLargeur();
  const mobile = largeur < 760;
  const cacherBadge = useCacherBadge(vendeurId);
  const [menuOuvert, setMenuOuvert] = useState(false);

  useEffect(() => {
    if (!menuOuvert) return;
    const clavier = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenuOuvert(false); };
    window.addEventListener('keydown', clavier);
    return () => window.removeEventListener('keydown', clavier);
  }, [menuOuvert]);

  const sec = c.sections;
  const services = c.services.filter(s => s.nom);
  const photos = c.photos.filter(p => p.url);
  const nouvelles = c.nouvelles.filter(n => n.texte);
  const liensWeb = c.liens.map(l => ({ nom: l.nom || l.url, url: lienWeb(l.url) })).filter(l => l.url);
  const voir = {
    services: sec.services && services.length > 0,
    photos: sec.photos && photos.length > 0,
    nouvelles: sec.nouvelles && nouvelles.length > 0,
    liens: sec.liens && liensWeb.length > 0,
    contact: sec.contact,
  };
  const menu = ([
    ['accueil', 'Accueil'], ['services', c.titreServices], ['photos', c.titrePhotos], ['nouvelles', c.titreNouvelles],
    ['liens', c.titreLiens], ['contact', c.titreContact],
  ] as [string, string][]).filter(([id]) => id === 'accueil' || voir[id as keyof typeof voir]);
  menu.push(...([...(reservationActive ? [['reserver', 'Réserver']] : []), ...(abonnementActif ? [['abonnements', 'Abonnements']] : [])] as [string, string][]));

  const allerA = (id: string) => {
    setMenuOuvert(false);
    racine.current?.querySelector(`#rt-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const fenetre = (id: string, entete: string, contenu: React.ReactNode) => (
    <section id={`rt-${id}`} className="rt-fenetre">
      <h2 className="rt-barre"><span>{entete}</span><span aria-hidden="true" className="rt-boutons"><i>_</i><i>□</i><i>×</i></span></h2>
      <div style={{ padding: mobile ? 12 : 18 }}>{contenu}</div>
    </section>
  );

  const liensMenu = menu.map(([id, nom]) => (
    <button key={id} type="button" className="rt-lien" onClick={() => allerA(id)}>{nom}</button>
  ));

  const chiffres = String(Math.max(0, Math.floor(Number(c.compteur) || 0))).padStart(6, '0').slice(-9);
  const adresse = c.adresse.trim();

  return (
    <div ref={racine} className="rt" style={{ background: c.etoiles ? `${CIEL}, ${fond}` : fond, backgroundSize: c.etoiles ? '200px 200px' : undefined, color: texte, fontFamily: police, minHeight: isPreview ? undefined : '100vh', overflowWrap: 'break-word' }}>
      <style>{`
        .rt *, .rt *::before, .rt *::after { box-sizing: border-box; }
        .rt a { color: ${lien}; text-decoration: underline; }
        .rt section { scroll-margin-top: ${mobile ? 60 : 12}px; }
        .rt-fenetre { background: ${panneau}; border: ${RELIEF}; padding: 3px; }
        .rt .rt-barre { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin: 0; padding: 4px 6px; background: linear-gradient(90deg, ${titre}, #1084d0); color: #fff; font: bold 15px ${police}; }
        .rt-boutons { display: flex; gap: 2px; flex-shrink: 0; }
        .rt-boutons i { width: 17px; height: 15px; background: #c0c0c0; color: #000; border: ${RELIEF}; font: normal bold 11px/10px Arial, sans-serif; text-align: center; }
        .rt button.rt-lien { display: block; width: 100%; background: none; border: none; padding: ${mobile ? '13px 12px' : '5px 2px'}; text-align: left; color: ${lien}; text-decoration: underline; font: 16px ${police}; cursor: pointer; }
        .rt button.rt-lien:hover, .rt a:hover { color: #cc0000; }
        .rt a.rt-btn, .rt button.rt-btn { display: inline-block; background: #c0c0c0; color: #000; border: ${RELIEF}; padding: 9px 18px; font: bold 15px ${police}; text-decoration: none; cursor: pointer; }
        .rt .rt-btn:active { border-color: #404040 #ffffff #ffffff #404040; }
        .rt-defile { display: inline-block; white-space: nowrap; padding-left: 100%; animation: rtDefile 22s linear infinite; }
        .rt-defile:hover { animation-play-state: paused; }
        @keyframes rtDefile { from { transform: translateX(0); } to { transform: translateX(-100%); } }
        .rt-neuf { display: inline-block; margin-left: 8px; padding: 0 5px; background: #ffff00; color: #cc0000; font-weight: bold; font-size: 12px; animation: rtClignote 1.2s steps(1) infinite; }
        @keyframes rtClignote { 50% { visibility: hidden; } }
        .rt-bandes { background: repeating-linear-gradient(45deg, #ffd500 0 16px, #111 16px 32px); padding: 7px; text-align: center; }
        .rt-contact .evend-addon-contact > div { padding: 0 !important; border: none !important; }
        .rt-contact .evend-addon-contact .ea-inp { background: #fff !important; color: #000 !important; border: ${CREUX} !important; border-radius: 0 !important; font-family: ${police}; font-size: 16px; }
        .rt-contact .evend-addon-contact .ea-btn { background: #c0c0c0 !important; color: #000 !important; border: ${RELIEF} !important; border-radius: 0 !important; font-family: ${police}; }
        @media (prefers-reduced-motion: reduce) { .rt-defile { animation: none; padding-left: 0; white-space: normal; } .rt-neuf { animation: none; } }
      `}</style>

      {sec.bandeau && c.texteBandeau && (
        <div style={{ background: titre, color: '#ffff00', overflow: 'hidden', padding: '6px 0', fontWeight: 'bold', fontSize: 15 }}>
          <span className="rt-defile">{c.texteBandeau}</span>
        </div>
      )}

      {/* ── MENU TÉLÉPHONE ── */}
      {mobile && (
        <div style={{ position: isPreview ? 'relative' : 'sticky', top: 0, zIndex: 200, background: panneau, borderBottom: '2px solid #404040' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, padding: '6px 10px' }}>
            <strong style={{ color: titre, fontSize: 18, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{c.nom}</strong>
            <button type="button" className="rt-btn" aria-label={menuOuvert ? 'Fermer le menu' : 'Ouvrir le menu'} aria-expanded={menuOuvert} onClick={() => setMenuOuvert(o => !o)} style={{ padding: '6px 14px', flexShrink: 0 }}>{menuOuvert ? '✕' : '☰'}</button>
          </div>
          {menuOuvert && <nav style={{ borderTop: '1px solid #808080' }}>{liensMenu}</nav>}
        </div>
      )}

      <div style={{ maxWidth: 980, margin: '0 auto', padding: mobile ? 8 : 18 }}>
        {/* ── ENTÊTE ── */}
        <header style={{ textAlign: 'center', padding: mobile ? '18px 4px' : '26px 4px', color: surFond }}>
          <h1 style={{ margin: 0, fontSize: mobile ? 38 : 58, fontStyle: 'italic', textShadow: surFond === '#fff' ? '3px 3px 0 rgba(0,0,0,.55)' : '3px 3px 0 rgba(255,255,255,.7)', lineHeight: 1.1 }}>{c.nom}</h1>
          {c.slogan && <p style={{ margin: '10px 0 0', fontSize: mobile ? 16 : 19 }}>{c.slogan}</p>}
        </header>

        <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : '200px minmax(0, 1fr)', gap: mobile ? 10 : 16, alignItems: 'start' }}>
          {!mobile && (
            <nav aria-label="Menu" className="rt-fenetre" style={{ position: isPreview ? 'static' : 'sticky', top: 12 }}>
              <p className="rt-barre">Menu</p>
              <div style={{ padding: '8px 10px' }}>{liensMenu}</div>
            </nav>
          )}

          <main style={{ display: 'flex', flexDirection: 'column', gap: mobile ? 10 : 16, minWidth: 0 }}>
            {fenetre('accueil', c.titreBienvenue, (
              <div style={{ display: 'flex', flexDirection: mobile ? 'column' : 'row', gap: 16, alignItems: mobile ? 'stretch' : 'flex-start' }}>
                {c.photo && <img src={c.photo} alt={c.nom} style={{ width: mobile ? '100%' : 240, maxHeight: 260, objectFit: 'cover', border: '4px ridge #c0c0c0', flexShrink: 0 }} />}
                <p style={{ margin: 0, fontSize: 17, lineHeight: 1.6, whiteSpace: 'pre-line' }}>{c.bienvenue}</p>
              </div>
            ))}

            {voir.services && fenetre('services', c.titreServices, (
              <div style={{ background: '#fff', color: '#000', border: CREUX.split(';')[0] }}>
                {services.map((s, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, padding: '10px 12px', borderTop: i ? '1px dashed #808080' : 'none' }}>
                    <div style={{ minWidth: 0 }}>
                      <strong style={{ fontSize: 17 }}>► {s.nom}</strong>{s.nouveau && <span className="rt-neuf">NOUVEAU !</span>}
                      {s.desc && <p style={{ margin: '4px 0 0', fontSize: 15 }}>{s.desc}</p>}
                    </div>
                    {s.prix && <strong style={{ whiteSpace: 'nowrap' }}>{s.prix}</strong>}
                  </div>
                ))}
              </div>
            ))}

            {voir.photos && fenetre('photos', c.titrePhotos, (
              <div style={{ display: 'grid', gridTemplateColumns: `repeat(auto-fill, minmax(${mobile ? 130 : 180}px, 1fr))`, gap: 12 }}>
                {photos.map((p, i) => (
                  <figure key={i} style={{ margin: 0, textAlign: 'center' }}>
                    <a href={p.url} target="_blank" rel="noopener noreferrer" aria-label={`Agrandir : ${p.legende || 'photo'}`}>
                      <img src={p.url} alt={p.legende} loading="lazy" style={{ display: 'block', width: '100%', aspectRatio: '4 / 3', objectFit: 'cover', border: '4px ridge #c0c0c0' }} />
                    </a>
                    {p.legende && <figcaption style={{ fontSize: 14, marginTop: 5 }}>{p.legende}</figcaption>}
                  </figure>
                ))}
              </div>
            ))}

            {voir.nouvelles && fenetre('nouvelles', c.titreNouvelles, (
              <ul style={{ margin: 0, paddingLeft: 20, lineHeight: 1.7, fontSize: 16 }}>
                {nouvelles.map((n, i) => <li key={i}>{n.date && <strong style={{ color: titre }}>{n.date} : </strong>}{n.texte}</li>)}
              </ul>
            ))}

            {voir.liens && fenetre('liens', c.titreLiens, (
              <ul style={{ margin: 0, paddingLeft: 20, lineHeight: 1.9, fontSize: 16 }}>
                {liensWeb.map((l, i) => <li key={i}><a href={l.url} target="_blank" rel="noopener noreferrer">{l.nom}</a></li>)}
              </ul>
            ))}

            {voir.contact && fenetre('contact', c.titreContact, (
              <>
                {(c.telephone || c.courriel || adresse) && (
                  <p style={{ margin: '0 0 12px', fontSize: 16, lineHeight: 1.8 }}>
                    {c.telephone && <>☎ <a href={`tel:${c.telephone.replace(/[^\d+]/g, '')}`}>{c.telephone}</a><br /></>}
                    {c.courriel && <>✉ <a href={`mailto:${c.courriel}`}>{c.courriel}</a><br /></>}
                    {adresse && <>⌂ <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(adresse)}`} target="_blank" rel="noopener noreferrer">{adresse}</a></>}
                  </p>
                )}
                <div className="rt-contact">
                  <AddonContactVitrine
                    isMobile={mobile}
                    theme={{ primary: titre, bg: 'transparent', text: texte, textDim: texte, border: '#808080', fontTitre: police, fontTexte: police, taille: 'grand' }}
                    data={{
                      titre: 'Laissez-nous un message',
                      champs: [
                        { id: 'nom', type: 'text', label: 'Nom', requis: true },
                        { id: 'email', type: 'email', label: 'Courriel', requis: true },
                        { id: 'telephone', type: 'tel', label: 'Téléphone' },
                        { id: 'sujet', type: 'text', label: 'Sujet' },
                        { id: 'message', type: 'textarea', label: 'Message', requis: true, largeurPleine: true },
                      ],
                      boutonTexte: 'Envoyer',
                      messageSuccesTitre: 'Message envoyé',
                      messageSuccesTexte: 'Merci de votre visite ! Nous vous répondons dès que possible.',
                      endpoint: '/api/vitrines-contact',
                      vendeurId: vendeurId || 0,
                      templateId: 'vitrine-retro',
                    }}
                  />
                </div>
              </>
            ))}
          </main>
        </div>

        {/* ── RÉSERVATION ET ABONNEMENT (add-ons) ── */}
        <AddonsReservationVitrine siteId={siteId} reservationActive={reservationActive} abonnementActif={abonnementActif}
          idReservation="rt-reserver" idAbonnement="rt-abonnements"
          theme={{ primary: titre, bg: panneau, cardBg: '#ffffff', border: '#808080', text: texte, textDim: texte, fontTitre: police, fontTexte: police }} />

        {/* ── PUB SPONSOR (add-on) ── */}
        {pubActive && !!vendeurId && (
          <div className="rt-fenetre" style={{ marginTop: 16 }}>
            <AddonPubSponsor
              theme={{ primary: titre, bg: panneau, cardBg: '#ffffff', border: '#808080', text: texte, textDim: texte, fontTitre: police, fontTexte: police }}
              data={{ siteId: vendeurId, gestionnaireId: vendeurId, pubActive, categorieSite: 'general', titreLabel: 'Nos partenaires' }}
            />
          </div>
        )}

        {sec.construction && c.texteConstruction && (
          <div className="rt-bandes" style={{ marginTop: 16 }}>
            <span style={{ display: 'inline-block', background: '#ffd500', color: '#111', fontWeight: 'bold', padding: '3px 14px', fontSize: 15 }}>{c.texteConstruction}</span>
          </div>
        )}

        <footer style={{ textAlign: 'center', padding: '22px 6px', fontSize: 14, color: surFond }}>
          {!!vendeurId && (
            <div style={{ maxWidth: 900, margin: '0 auto', textAlign: 'left' }}>
              <BoutiqueInfolettre gestionnaireId={vendeurId} couleur={'#ffd500'}
                theme={{ titre: surFond, doux: surFond, bord: voile(surFond, '55'), champFond: '#ffffff', champBord: '#808080', champTexte: '#000000', boutonTexte: '#111111', erreur: surFond }} />
            </div>
          )}
          {sec.compteur && (
            <p style={{ margin: '0 0 12px' }}>
              Visiteurs :{' '}
              <span style={{ display: 'inline-block', background: '#000', color: '#39ff14', fontFamily: "'Courier New', monospace", fontWeight: 'bold', fontSize: 18, letterSpacing: 3, padding: '3px 8px', border: '2px inset #808080' }}>{chiffres}</span>
            </p>
          )}
          {c.miseAJour && <p style={{ margin: 0 }}>Dernière mise à jour : {c.miseAJour}</p>}
          <p style={{ margin: '6px 0 0', fontStyle: 'italic' }}>Meilleur affichage en 800 × 600… ou sur votre téléphone.</p>
          <p style={{ margin: '10px 0 0' }}>© {new Date().getFullYear()} {c.nom}</p>
          {!cacherBadge && <p style={{ margin: '6px 0 0' }}>Propulsé par <strong>e-Vend Studio</strong></p>}
        </footer>
      </div>
    </div>
  );
}