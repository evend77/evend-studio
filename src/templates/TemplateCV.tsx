// src/templates/TemplateCV.tsx
// e-Vend Studio — Template « CV Professionnel » (vitrine-cv)
// Profil à la manière d'un réseau professionnel : bannière, photo, parcours,
// formation, compétences, langues, réalisations, recommandations et contact.
// Version imprimable / PDF intégrée.
// Add-ons branchés ici : Contact, Pub sponsor, « Cacher Propulsé par », Infolettre.

import { useEffect, useState } from 'react';
import AddonContactVitrine from '../addons/contact/AddonContactVitrine';
import AddonPubSponsor from '../addons/pub-sponsor/AddonPubSponsor';
import AddonsReservationVitrine, { PropsReservationVitrine } from '../addons/vitrine/AddonsReservationVitrine';
import BoutiqueInfolettre from '../components/BoutiqueInfolettre';
import { completer, lienReseau, lienWeb, pex, texteSur, useCacherBadge, useLargeur, voile } from './communVitrine';

// ─── TYPES ────────────────────────────────────────────────────────────────────

export interface Experience { poste: string; entreprise: string; lieu: string; debut: string; fin: string; desc: string; }
export interface Formation { diplome: string; ecole: string; annees: string; desc: string; }
export interface Competence { nom: string; niveau: number; }
export interface Langue { nom: string; niveau: string; }
export interface Realisation { titre: string; desc: string; image: string; lien: string; }
export interface Recommandation { texte: string; auteur: string; role: string; }
export type PoliceCV = 'moderne' | 'classique' | 'elegante';
export type SectionCV = 'apropos' | 'experiences' | 'formations' | 'competences' | 'langues' | 'realisations' | 'recommandations' | 'contact';

export interface ConfigCV {
  nom: string;
  titre: string;
  ville: string;
  disponibilite: string;
  apropos: string;
  photo: string;
  banniere: string;
  experiences: Experience[];
  formations: Formation[];
  competences: Competence[];
  langues: Langue[];
  realisations: Realisation[];
  recommandations: Recommandation[];
  courriel: string;
  telephone: string;
  linkedin: string;
  siteWeb: string;
  cvUrl: string;
  couleurFond: string;
  couleurCarte: string;
  couleurTexte: string;
  couleurAccent: string;
  police: PoliceCV;
  sections: Record<SectionCV, boolean>;
  boutonImprimer: boolean;
}

// ─── CONTENU PAR DÉFAUT (démo, personnes et entreprises fictives) ─────────────

export const CONFIG_CV_DEFAUT: ConfigCV = {
  nom: 'Marie Dupont',
  titre: 'Chargée de projets | Marketing et communications',
  ville: 'Montréal, Québec',
  disponibilite: 'Ouverte aux nouveaux mandats',
  apropos: 'Professionnelle organisée et créative, je mène des projets de l’idée à la livraison : planification, budget, coordination d’équipe et suivi des résultats.\n\nCe qui me motive : des objectifs clairs, des équipes qui avancent ensemble et un travail bien fait.',
  photo: pex(5647688, 600),
  banniere: '',
  experiences: [
    { poste: 'Chargée de projets', entreprise: 'Entreprise Exemple', lieu: 'Montréal', debut: '2022', fin: 'Aujourd’hui', desc: 'Coordination de campagnes, suivi des échéanciers et des budgets, accompagnement d’une équipe de cinq personnes.' },
    { poste: 'Coordonnatrice marketing', entreprise: 'Agence Modèle', lieu: 'Laval', debut: '2019', fin: '2022', desc: 'Planification de contenu, organisation d’événements et production de rapports pour les clients.' },
    { poste: 'Adjointe aux communications', entreprise: 'Organisme Démonstration', lieu: 'Longueuil', debut: '2017', fin: '2019', desc: 'Rédaction, infolettre et réseaux sociaux.' },
  ],
  formations: [
    { diplome: 'Baccalauréat en communication', ecole: 'Université (exemple)', annees: '2014 – 2017', desc: '' },
    { diplome: 'Certificat en gestion de projet', ecole: 'Établissement (exemple)', annees: '2020', desc: '' },
  ],
  competences: [
    { nom: 'Gestion de projet', niveau: 5 },
    { nom: 'Communication', niveau: 5 },
    { nom: 'Marketing numérique', niveau: 4 },
    { nom: 'Gestion de budget', niveau: 4 },
    { nom: 'Design graphique', niveau: 3 },
  ],
  langues: [
    { nom: 'Français', niveau: 'Langue maternelle' },
    { nom: 'Anglais', niveau: 'Avancé' },
  ],
  realisations: [
    { titre: 'Lancement d’une nouvelle image', desc: 'Refonte de l’identité visuelle et déploiement sur tous les supports.', image: pex(6991226, 800), lien: '' },
    { titre: 'Événement annuel', desc: 'Organisation complète, du budget à la soirée.', image: pex(4491459, 800), lien: '' },
  ],
  recommandations: [
    { texte: 'Exemple : ajoutez ici une recommandation que vous avez réellement reçue.', auteur: 'Prénom Nom', role: 'Poste, entreprise' },
  ],
  courriel: '',
  telephone: '',
  linkedin: '',
  siteWeb: '',
  cvUrl: '',
  couleurFond: '#f3f2ef',
  couleurCarte: '#ffffff',
  couleurTexte: '#1b1f24',
  couleurAccent: '#1f4e79',
  police: 'moderne',
  sections: { apropos: true, experiences: true, formations: true, competences: true, langues: true, realisations: true, recommandations: true, contact: true },
  boutonImprimer: true,
};

export const completerCV = (c: any): ConfigCV => completer(CONFIG_CV_DEFAUT, c);

export const POLICES_CV: Record<PoliceCV, { nom: string; titre: string; texte: string; url: string }> = {
  moderne:   { nom: 'Moderne',   titre: "'Manrope', sans-serif",              texte: "'Inter', sans-serif",         url: 'https://fonts.googleapis.com/css2?family=Manrope:wght@600;700;800&family=Inter:wght@400;500;600&display=swap' },
  classique: { nom: 'Classique', titre: "'Source Serif 4', Georgia, serif",   texte: "'Source Sans 3', sans-serif", url: 'https://fonts.googleapis.com/css2?family=Source+Serif+4:wght@600;700&family=Source+Sans+3:wght@400;500;600&display=swap' },
  elegante:  { nom: 'Élégante',  titre: "'Playfair Display', Georgia, serif", texte: "'Inter', sans-serif",         url: 'https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&family=Inter:wght@400;500;600&display=swap' },
};

// ─── COMPOSANT ────────────────────────────────────────────────────────────────

interface Props extends PropsReservationVitrine {
  config?: Partial<ConfigCV>;
  vendeurId?: number;
  pubActive?: boolean;
  isPreview?: boolean;
}

export default function TemplateCV({ config: partiel, vendeurId, pubActive, isPreview, siteId, reservationActive, abonnementActif }: Props) {
  const c = completerCV(partiel);
  const police = POLICES_CV[c.police] || POLICES_CV.moderne;
  const fond = c.couleurFond, carte = c.couleurCarte, texte = c.couleurTexte, accent = c.couleurAccent;
  const doux = voile(texte, 'ad');
  const trait = voile(texte, '1c');

  const { racine, largeur } = useLargeur();
  const mobile = largeur < 820;
  // Avec Réserver / Abonnements, le menu a deux entrées de plus : il se replie plus tôt
  const menuReduit = mobile || ((!!reservationActive || !!abonnementActif) && largeur < 960);
  const cacherBadge = useCacherBadge(vendeurId);
  const [menuOuvert, setMenuOuvert] = useState(false);

  useEffect(() => {
    if (!menuOuvert) return;
    const clavier = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenuOuvert(false); };
    window.addEventListener('keydown', clavier);
    return () => window.removeEventListener('keydown', clavier);
  }, [menuOuvert]);

  // Barres de compétences : se remplissent à l'apparition
  const [anime, setAnime] = useState(false);
  useEffect(() => { const t = setTimeout(() => setAnime(true), 150); return () => clearTimeout(t); }, []);

  const sec = c.sections;
  const experiences = c.experiences.filter(x => x.poste || x.entreprise);
  const formations = c.formations.filter(x => x.diplome || x.ecole);
  const competences = c.competences.filter(x => x.nom.trim());
  const langues = c.langues.filter(x => x.nom.trim());
  const realisations = c.realisations.filter(x => x.titre || x.image);
  const recommandations = c.recommandations.filter(x => x.texte.trim());
  const voir = {
    apropos: sec.apropos && !!c.apropos.trim(),
    experiences: sec.experiences && experiences.length > 0,
    formations: sec.formations && formations.length > 0,
    competences: sec.competences && competences.length > 0,
    langues: sec.langues && langues.length > 0,
    realisations: sec.realisations && realisations.length > 0,
    recommandations: sec.recommandations && recommandations.length > 0,
    contact: sec.contact,
  };
  const liens = ([
    ['apropos', 'À propos'], ['experiences', 'Expérience'], ['formations', 'Formation'], ['competences', 'Compétences'],
    ['realisations', 'Réalisations'], ['contact', 'Contact'],
  ] as [SectionCV, string][]).filter(([id]) => voir[id]) as [string, string][];
  liens.splice(Math.max(0, liens.length - (voir.contact ? 1 : 0)), 0, ...([...(reservationActive ? [['reserver', 'Réserver']] : []), ...(abonnementActif ? [['abonnements', 'Abonnements']] : [])] as [string, string][]));

  const allerA = (id: string) => {
    setMenuOuvert(false);
    racine.current?.querySelector(`#cv-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const linkedin = lienReseau(c.linkedin, 'https://linkedin.com/in/');
  const siteWeb = lienWeb(c.siteWeb);
  const cvUrl = lienWeb(c.cvUrl);
  const initiales = c.nom.split(/\s+/).filter(Boolean).map(m => m[0]).slice(0, 2).join('').toUpperCase();
  const aColonne = voir.competences || voir.langues || c.courriel || c.telephone || linkedin || siteWeb;

  const boite = (id: string, titre: string, contenu: React.ReactNode) => (
    <section id={`cv-${id}`} className="cv-boite" style={{ padding: mobile ? '22px 18px' : '30px 34px' }}>
      <h2 className="cv-h2">{titre}</h2>
      {contenu}
    </section>
  );

  const coordonnee = (etiquette: string, valeur: React.ReactNode) => (
    <p style={{ margin: '0 0 12px', fontSize: 14, overflowWrap: 'anywhere' }}>
      <span style={{ display: 'block', fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.08em', color: doux }}>{etiquette}</span>
      {valeur}
    </p>
  );

  const ligneDuTemps = (elements: { titre: string; sous: string; dates: string; desc: string }[]) => (
    <ol style={{ listStyle: 'none', margin: 0, padding: 0 }}>
      {elements.map((e, i) => (
        <li key={i} style={{ position: 'relative', paddingLeft: 28, paddingBottom: i === elements.length - 1 ? 0 : 26 }}>
          {i < elements.length - 1 && <span style={{ position: 'absolute', left: 5, top: 18, bottom: 0, width: 2, background: trait }} />}
          <span style={{ position: 'absolute', left: 0, top: 6, width: 12, height: 12, borderRadius: '50%', border: `3px solid ${accent}`, background: carte, boxSizing: 'border-box' }} />
          <h3 style={{ fontFamily: police.titre, fontSize: 17, margin: 0 }}>{e.titre}</h3>
          {e.sous && <p style={{ margin: '3px 0 0', fontSize: 14, fontWeight: 500 }}>{e.sous}</p>}
          {e.dates && <p style={{ margin: '3px 0 0', fontSize: 12, color: accent, fontWeight: 600, letterSpacing: '.04em' }}>{e.dates}</p>}
          {e.desc && <p style={{ margin: '9px 0 0', fontSize: 14, lineHeight: 1.7, color: doux, whiteSpace: 'pre-line' }}>{e.desc}</p>}
        </li>
      ))}
    </ol>
  );

  return (
    <div ref={racine} className="cv" style={{ background: fond, color: texte, fontFamily: police.texte, minHeight: isPreview ? undefined : '100vh', overflowWrap: 'break-word' }}>
      <link rel="stylesheet" href={police.url} />
      <style>{`
        .cv *, .cv *::before, .cv *::after { box-sizing: border-box; }
        .cv a { color: ${accent}; }
        .cv-boite { background: ${carte}; border: 1px solid ${trait}; border-radius: 14px; scroll-margin-top: 76px; animation: cvMonte .7s ease both; }
        .cv-h2 { font-family: ${police.titre}; font-size: 21px; margin: 0 0 20px; padding-bottom: 10px; position: relative; }
        .cv-h2::after { content: ''; position: absolute; left: 0; bottom: 0; width: 36px; height: 3px; border-radius: 2px; background: ${accent}; }
        .cv a.cv-btn, .cv button.cv-btn { display: inline-block; border: 1.5px solid ${accent}; background: ${accent}; color: ${texteSur(accent)}; border-radius: 999px; padding: 10px 22px; font: 600 14px ${police.texte}; cursor: pointer; text-decoration: none; transition: transform .2s, box-shadow .2s; }
        .cv a.cv-btn2, .cv button.cv-btn2 { background: transparent; color: ${accent}; }
        .cv-btn:hover { transform: translateY(-2px); box-shadow: 0 8px 20px ${voile(accent, '40')}; }
        .cv-lien { background: none; border: none; color: ${texte}; cursor: pointer; font: 500 13px ${police.texte}; padding: 8px 0; border-bottom: 2px solid transparent; }
        .cv-lien:hover { border-bottom-color: ${accent}; }
        .cv-realisation { border: 1px solid ${trait}; border-radius: 10px; overflow: hidden; transition: transform .25s, box-shadow .25s; }
        .cv-realisation:hover { transform: translateY(-3px); box-shadow: 0 12px 28px rgba(0,0,0,.12); }
        .cv-contact .evend-addon-contact .ea-btn { color: ${texteSur(accent)}; }
        .cv-contact .evend-addon-contact .ea-inp { border-radius: 8px; }
        @keyframes cvMonte { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
        @media (prefers-reduced-motion: reduce) { .cv-boite { animation: none; } }
        @media print {
          body * { visibility: hidden; }
          .cv, .cv * { visibility: visible; }
          .cv { position: absolute; left: 0; top: 0; width: 100%; background: #fff !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          .cv .cv-hors-impression { display: none !important; }
          .cv .cv-boite { animation: none; }
          .cv .cv-corps { display: block !important; }
          .cv .cv-corps > * + * { margin-top: 18px; }
          .cv li, .cv article, .cv blockquote { break-inside: avoid; }
          .cv h2, .cv h3 { break-after: avoid; }
        }
      `}</style>

      {/* ── BARRE DE MENU ── */}
      <header className="cv-hors-impression" style={{ position: isPreview ? 'relative' : 'sticky', top: 0, zIndex: 200, background: carte, borderBottom: `1px solid ${trait}` }}>
        <div style={{ maxWidth: 1100, margin: '0 auto', padding: '0 18px', height: 60, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
          <strong style={{ fontFamily: police.titre, fontSize: 18, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{c.nom}</strong>
          {menuReduit ? (
            <button type="button" aria-label={menuOuvert ? 'Fermer le menu' : 'Ouvrir le menu'} aria-expanded={menuOuvert} onClick={() => setMenuOuvert(o => !o)}
              style={{ background: 'none', border: 'none', color: texte, cursor: 'pointer', width: 44, height: 44, fontSize: 24, flexShrink: 0 }}>{menuOuvert ? '✕' : '☰'}</button>
          ) : (
            <nav style={{ display: 'flex', gap: 24 }}>
              {liens.map(([id, nom]) => <button key={id} type="button" className="cv-lien" onClick={() => allerA(id)}>{nom}</button>)}
            </nav>
          )}
        </div>
        {menuReduit && menuOuvert && (
          <nav style={{ position: 'absolute', left: 0, right: 0, top: 60, background: carte, borderBottom: `1px solid ${trait}`, boxShadow: '0 14px 30px rgba(0,0,0,.14)', display: 'flex', flexDirection: 'column' }}>
            {liens.map(([id, nom]) => (
              <button key={id} type="button" onClick={() => allerA(id)} style={{ background: 'none', border: 'none', borderTop: `1px solid ${trait}`, color: texte, textAlign: 'left', padding: '15px 20px', font: `600 15px ${police.texte}`, cursor: 'pointer' }}>{nom}</button>
            ))}
          </nav>
        )}
      </header>

      <div style={{ maxWidth: 1100, margin: '0 auto', padding: mobile ? '12px 10px 30px' : '26px 18px 50px' }}>
        {/* ── PROFIL ── */}
        <div className="cv-boite" style={{ overflow: 'hidden', marginBottom: 18 }}>
          <div style={{ height: mobile ? 120 : 210, background: `linear-gradient(120deg, ${accent}, ${voile(accent, '99')} 60%, ${voile(accent, '55')})`, position: 'relative' }}>
            {c.banniere && <img src={c.banniere} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />}
          </div>
          <div style={{ padding: mobile ? '0 18px 24px' : '0 34px 30px', textAlign: mobile ? 'center' : 'left' }}>
            <div style={{ width: mobile ? 112 : 150, height: mobile ? 112 : 150, borderRadius: '50%', border: `5px solid ${carte}`, background: fond, margin: mobile ? '-58px auto 12px' : '-80px 0 14px', position: 'relative', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: police.titre, fontSize: 38, color: accent }}>
              {c.photo ? <img src={c.photo} alt={c.nom} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : initiales}
            </div>
            <h1 style={{ fontFamily: police.titre, fontSize: mobile ? 28 : 36, margin: 0, lineHeight: 1.15 }}>{c.nom}</h1>
            {c.titre && <p style={{ fontSize: mobile ? 15 : 18, margin: '8px 0 0' }}>{c.titre}</p>}
            {c.ville && <p style={{ fontSize: 13, color: doux, margin: '8px 0 0' }}>📍 {c.ville}</p>}
            {c.disponibilite && (
              <p style={{ display: 'inline-flex', alignItems: 'center', gap: 8, margin: '12px 0 0', padding: '6px 14px', borderRadius: 999, background: voile(accent, '14'), fontSize: 13, fontWeight: 600 }}>
                <span style={{ width: 9, height: 9, borderRadius: '50%', background: '#22a45d', flexShrink: 0 }} />{c.disponibilite}
              </p>
            )}
            <div className="cv-hors-impression" style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 18, justifyContent: mobile ? 'center' : 'flex-start' }}>
              {voir.contact && <button type="button" className="cv-btn" onClick={() => allerA('contact')}>Me contacter</button>}
              {cvUrl && <a className="cv-btn cv-btn2" href={cvUrl} target="_blank" rel="noopener noreferrer">Télécharger mon CV</a>}
              {c.boutonImprimer && <button type="button" className="cv-btn cv-btn2" onClick={() => { if (!isPreview) window.print(); }}>Imprimer / PDF</button>}
              {linkedin && <a className="cv-btn cv-btn2" href={linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>}
            </div>
          </div>
        </div>

        {/* ── CORPS : colonne principale + colonne latérale ── */}
        <div className="cv-corps" style={{ display: 'grid', gridTemplateColumns: mobile || !aColonne ? '1fr' : 'minmax(0, 1fr) 320px', gap: 18, alignItems: 'start' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18, minWidth: 0 }}>
            {voir.apropos && boite('apropos', 'À propos', <p style={{ margin: 0, fontSize: 15, lineHeight: 1.8, whiteSpace: 'pre-line' }}>{c.apropos}</p>)}
            {voir.experiences && boite('experiences', 'Expérience', ligneDuTemps(experiences.map(x => ({
              titre: x.poste, sous: [x.entreprise, x.lieu].filter(Boolean).join(' · '), dates: [x.debut, x.fin].filter(Boolean).join(' – '), desc: x.desc,
            }))))}
            {voir.formations && boite('formations', 'Formation', ligneDuTemps(formations.map(x => ({ titre: x.diplome, sous: x.ecole, dates: x.annees, desc: x.desc }))))}
            {voir.realisations && boite('realisations', 'Réalisations', (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))', gap: 14 }}>
                {realisations.map((r, i) => {
                  const url = lienWeb(r.lien);
                  return (
                    <article key={i} className="cv-realisation">
                      {r.image && <img src={r.image} alt={r.titre} loading="lazy" style={{ display: 'block', width: '100%', height: 150, objectFit: 'cover' }} />}
                      <div style={{ padding: 15 }}>
                        <h3 style={{ fontFamily: police.titre, fontSize: 16, margin: 0 }}>{r.titre}</h3>
                        {r.desc && <p style={{ fontSize: 13, lineHeight: 1.65, color: doux, margin: '7px 0 0' }}>{r.desc}</p>}
                        {url && <a href={url} target="_blank" rel="noopener noreferrer" style={{ display: 'inline-block', marginTop: 10, fontSize: 13, fontWeight: 600 }}>Voir le projet →</a>}
                      </div>
                    </article>
                  );
                })}
              </div>
            ))}
            {voir.recommandations && boite('recommandations', 'Recommandations', (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                {recommandations.map((r, i) => (
                  <blockquote key={i} style={{ margin: 0, padding: '2px 0 2px 18px', borderLeft: `3px solid ${accent}` }}>
                    <p style={{ margin: 0, fontSize: 15, lineHeight: 1.75, fontStyle: 'italic' }}>« {r.texte} »</p>
                    <footer style={{ marginTop: 8, fontSize: 13 }}><strong>{r.auteur}</strong>{r.role && <span style={{ color: doux }}> — {r.role}</span>}</footer>
                  </blockquote>
                ))}
              </div>
            ))}
          </div>

          {aColonne && (
            <aside style={{ display: 'flex', flexDirection: 'column', gap: 18, minWidth: 0 }}>
              {voir.competences && boite('competences', 'Compétences', (
                <div>
                  {competences.map((k, i) => {
                    const n = Math.max(0, Math.min(5, Math.round(Number(k.niveau) || 0)));
                    return (
                      <div key={i} style={{ marginBottom: i === competences.length - 1 ? 0 : 14 }}>
                        <span style={{ fontSize: 14, fontWeight: 500 }}>{k.nom}</span>
                        {n > 0 && (
                          <div role="img" aria-label={`Niveau ${n} sur 5`} style={{ height: 6, borderRadius: 3, background: voile(texte, '14'), marginTop: 6, overflow: 'hidden' }}>
                            <div style={{ width: anime ? `${n * 20}%` : 0, height: '100%', background: accent, borderRadius: 3, transition: 'width 1.1s cubic-bezier(.2,.7,.2,1)' }} />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ))}
              {voir.langues && boite('langues', 'Langues', (
                <div>
                  {langues.map((l, i) => (
                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, padding: '9px 0', borderTop: i ? `1px solid ${trait}` : 'none', fontSize: 14 }}>
                      <strong>{l.nom}</strong><span style={{ color: doux, textAlign: 'right' }}>{l.niveau}</span>
                    </div>
                  ))}
                </div>
              ))}
              {(c.courriel || c.telephone || linkedin || siteWeb) && boite('coordonnees', 'Coordonnées', (
                <div>
                  {c.courriel && coordonnee('Courriel', <a href={`mailto:${c.courriel}`}>{c.courriel}</a>)}
                  {c.telephone && coordonnee('Téléphone', <a href={`tel:${c.telephone.replace(/[^\d+]/g, '')}`}>{c.telephone}</a>)}
                  {linkedin && coordonnee('LinkedIn', <a href={linkedin} target="_blank" rel="noopener noreferrer">{linkedin.replace(/^https?:\/\/(www\.)?/, '')}</a>)}
                  {siteWeb && coordonnee('Site web', <a href={siteWeb} target="_blank" rel="noopener noreferrer">{siteWeb.replace(/^https?:\/\/(www\.)?/, '')}</a>)}
                </div>
              ))}
            </aside>
          )}
        </div>

        <div className="cv-hors-impression">
          {/* ── RÉSERVATION ET ABONNEMENT (add-ons) ── */}
          <AddonsReservationVitrine siteId={siteId} reservationActive={reservationActive} abonnementActif={abonnementActif}
            idReservation="cv-reserver" idAbonnement="cv-abonnements"
            theme={{ primary: accent, bg: fond, cardBg: carte, border: trait, text: texte, textDim: doux, fontTitre: police.titre, fontTexte: police.texte }} />
        </div>

        {/* ── PUB SPONSOR (add-on) ── */}
        {pubActive && !!vendeurId && (
          <div className="cv-hors-impression">
            <AddonPubSponsor
              theme={{ primary: accent, bg: fond, cardBg: carte, border: trait, text: texte, textDim: doux, fontTitre: police.titre, fontTexte: police.texte }}
              data={{ siteId: vendeurId, gestionnaireId: vendeurId, pubActive, categorieSite: 'general', titreLabel: 'Nos partenaires' }}
            />
          </div>
        )}

        {/* ── CONTACT ── */}
        {voir.contact && (
          <div id="cv-contact" className="cv-boite cv-contact cv-hors-impression" style={{ marginTop: 18, padding: mobile ? '10px 6px' : '20px 24px' }}>
            <AddonContactVitrine
              isMobile={mobile}
              theme={{ primary: accent, bg: 'transparent', text: texte, textDim: doux, border: trait, fontTitre: police.titre, fontTexte: police.texte }}
              data={{
                titre: 'Écrivez-moi',
                champs: [
                  { id: 'nom', type: 'text', label: 'Nom', requis: true },
                  { id: 'email', type: 'email', label: 'Courriel', requis: true },
                  { id: 'telephone', type: 'tel', label: 'Téléphone' },
                  { id: 'sujet', type: 'text', label: 'Sujet' },
                  { id: 'message', type: 'textarea', label: 'Message', requis: true, largeurPleine: true },
                ],
                boutonTexte: 'Envoyer',
                messageSuccesTitre: 'Message envoyé',
                messageSuccesTexte: 'Merci ! Je vous réponds dès que possible.',
                endpoint: '/api/vitrines-contact',
                vendeurId: vendeurId || 0,
                templateId: 'vitrine-cv',
              }}
            />
          </div>
        )}
      </div>

      <footer className="cv-hors-impression" style={{ borderTop: `1px solid ${trait}`, padding: '26px 18px', textAlign: 'center', fontSize: 12, color: doux }}>
        {!!vendeurId && (
          <div style={{ maxWidth: 900, margin: '0 auto', textAlign: 'left' }}>
            <BoutiqueInfolettre gestionnaireId={vendeurId} couleur={accent}
              theme={{ titre: texte, doux, bord: trait, champFond: voile(texte, '0d'), champBord: voile(texte, '40'), champTexte: texte, boutonTexte: texteSur(accent) }} />
          </div>
        )}
        <p style={{ margin: 0 }}>© {new Date().getFullYear()} {c.nom}</p>
        {!cacherBadge && <p style={{ margin: '8px 0 0' }}>Propulsé par <span style={{ color: accent, fontWeight: 600 }}>e-Vend Studio</span></p>}
      </footer>
    </div>
  );
}