// CHEMIN : src/templates/BlocsBoutiquePerso.tsx
// e-Vend Studio — Les blocs propres à la « Boutique personnalisée » (accueil, à propos, blogue, contact...).
// Utilisés par le site public ET par l'aperçu de l'éditeur. Aucun code de Puck ici.
// Les blocs libres (Titre, TexteImage, Galerie, FAQ...) viennent de BlocsPagePerso.tsx.
// Les données (produits, articles, navigation) arrivent par ContexteBoutique : le site public et l'éditeur n'ont pas les mêmes.

import { createContext, useContext, useRef, useState } from 'react';
import BoutiqueInfolettre from '../components/BoutiqueInfolettre';
import { voile } from './communVitrine';
import { ContextePage, Habillage, RenduBloc } from './BlocsPagePerso';
import { PAGE_VERS_ID, paletteBoutique, PRODUITS_DEMO, px, REGLAGES_BOUTIQUE_DEFAUT } from './boutiquePersoCommun';
import type { ArticleBlog, PaletteBoutique, Produit, ReglagesBoutique } from './boutiquePersoCommun';

// ─── Données partagées par les blocs ───
export interface DonneesBoutique {
  reglages: ReglagesBoutique;
  palette: PaletteBoutique;
  produits: Produit[];
  categories: string[];
  articles: ArticleBlog[];
  blogCharge: boolean;
  demo: boolean;                                   // vrai tant que seuls des exemples sont affichés
  vendeurId: number;
  naviguer: (dest: string) => void;                // identifiant de page du template : « catalogue », « a-propos »...
  choisirCategorie: (cat: string) => void;
  voirArticle: (a: ArticleBlog) => void;
  rendreCarte?: (p: Produit, opts: { prix: boolean; stock: boolean }) => React.ReactNode;   // carte complète du site (add-ons) ; absente dans l'éditeur
}
const CATEGORIES_DEMO = PRODUITS_DEMO.map(p => p.categorie || '').filter((c, i, l) => c && l.indexOf(c) === i);
export const DONNEES_VIDES: DonneesBoutique = {
  reglages: REGLAGES_BOUTIQUE_DEFAUT, palette: paletteBoutique(REGLAGES_BOUTIQUE_DEFAUT),
  produits: PRODUITS_DEMO, categories: CATEGORIES_DEMO, articles: [], blogCharge: true, demo: true, vendeurId: 0,
  naviguer: () => {}, choisirCategorie: () => {}, voirArticle: () => {},
};
export const ContexteBoutique = createContext<DonneesBoutique>(DONNEES_VIDES);

// ─── Petits outils (mêmes réglages de taille que les blocs libres) ───
const coupure: React.CSSProperties = { overflowWrap: 'anywhere' };
const tPx = (n: number | string) => `calc(${typeof n === 'number' ? `${n}px` : n} * var(--pp-ts, 1))`;
const xPx = (n: number | string) => `calc(${typeof n === 'number' ? `${n}px` : n} * var(--pp-xs, 1))`;
const adresseImage = (u: any): string => (typeof u === 'string' && /^(https?:\/\/|\/)/.test(u) ? u : '');
const LARGEUR = 1300;
const lisible = (liste: any, ...champs: string[]) => (Array.isArray(liste) ? liste : []).filter((x: any) => x && typeof x === 'object' && champs.some(c => x[c]));

function Repere({ texte }: { texte: string }) {
  const { reglages: r, edition } = useContext(ContextePage);
  if (!edition) return null;
  return <div style={{ margin: 16, padding: 24, textAlign: 'center', border: `2px dashed ${voile(r.couleurTexte, '44')}`, borderRadius: 8, fontSize: 14, color: voile(r.couleurTexte, '99') }}>{texte}</div>;
}

function EnTete({ surtitre, titre, centre = false, droite }: { surtitre?: string; titre?: string; centre?: boolean; droite?: React.ReactNode }) {
  const { reglages: r, mobile } = useContext(ContextePage);
  const { palette: c } = useContext(ContexteBoutique);
  if (!surtitre && !titre) return null;
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: centre ? 'center' : 'space-between', textAlign: centre ? 'center' : 'left', gap: 16, marginBottom: mobile ? 28 : 44 }}>
      <div style={{ minWidth: 0 }}>
        {surtitre && <div style={{ fontSize: 11, color: c.cp, fontWeight: 700, letterSpacing: '0.2em', textTransform: 'uppercase', marginBottom: 10, ...coupure }}>✦ {surtitre}</div>}
        {titre && <h2 className="pp-t" style={{ fontSize: tPx(mobile ? 28 : 40), fontWeight: 900, color: r.couleurTexte, margin: 0, lineHeight: 1.1, ...coupure }}>{titre}</h2>}
      </div>
      {droite}
    </div>
  );
}

// Bouton plein (dégradé ou couleur unie, selon les réglages)
export function styleBoutonPlein(r: ReglagesBoutique, c: PaletteBoutique, extra?: React.CSSProperties): React.CSSProperties {
  return { background: r.boutonsDegrade ? `linear-gradient(135deg,${c.cp},${c.cp2})` : c.cp, color: c.texteBtn, border: 'none', borderRadius: 10, padding: '14px 28px', fontSize: 14, fontWeight: 800, cursor: 'pointer', letterSpacing: '0.05em', textDecoration: 'none', display: 'inline-block', fontFamily: 'inherit', ...extra };
}

// Bouton qui mène à une page du site ou à une adresse web écrite par le gestionnaire
function BoutonCible({ texte, cible, url, plein, couleur }: { texte: string; cible: string; url: string; plein: boolean; couleur?: string }) {
  const B = useContext(ContexteBoutique);
  if (!texte) return null;
  const st: React.CSSProperties = plein
    ? styleBoutonPlein(B.reglages, B.palette, { padding: '16px 40px', fontSize: 15 })
    : { padding: '16px 32px', background: 'none', border: `1px solid ${B.palette.bord}`, borderRadius: 10, color: couleur || 'inherit', fontSize: 15, cursor: 'pointer', textDecoration: 'none', display: 'inline-block', fontFamily: 'inherit' };
  if (cible === 'url') return /^https?:\/\//i.test(url || '') ? <a className="pp-bouton" href={url} target="_blank" rel="noopener noreferrer" style={st}>{texte}</a> : null;
  const dest = PAGE_VERS_ID[cible];
  if (!dest) return null;
  return <button type="button" className="pp-bouton" onClick={() => B.naviguer(dest)} style={st}>{texte}</button>;
}

function CarteSimple({ p, opts }: { p: Produit; opts: { prix: boolean; stock: boolean } }) {
  const { palette: c } = useContext(ContexteBoutique);
  const promo = !!p.prix_promo && p.prix_promo < p.prix;
  const photo = adresseImage(p.photo_principale);
  return (
    <div style={{ background: c.cartes, border: `1px solid ${c.bordNeutre}`, borderRadius: 14, overflow: 'hidden' }}>
      <div style={{ aspectRatio: '1', background: c.fond, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, overflow: 'hidden', position: 'relative' }}>
        {photo ? <img src={photo} alt={p.titre} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span style={{ opacity: 0.35 }}>{p.emoji || '📦'}</span>}
        {promo && <span style={{ position: 'absolute', top: 10, left: 10, background: c.promo, color: '#fff', fontSize: 10, fontWeight: 800, padding: '3px 8px', borderRadius: 6 }}>SOLDE</span>}
      </div>
      <div style={{ padding: '14px 16px' }}>
        {p.categorie && <span style={{ fontSize: 9, color: c.cp, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em' }}>{p.categorie}</span>}
        <h3 style={{ fontSize: 14, fontWeight: 600, margin: '4px 0 6px', lineHeight: 1.3 }}>{p.titre}</h3>
        {opts.prix && (promo
          ? <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}><span style={{ fontSize: 17, fontWeight: 800, color: c.promo }}>{px(p.prix_promo!)}</span><span style={{ fontSize: 12, color: c.doux, textDecoration: 'line-through' }}>{px(p.prix)}</span></div>
          : <span style={{ fontSize: 17, fontWeight: 800, color: c.cp }}>{px(p.prix)}</span>)}
      </div>
    </div>
  );
}

// ─── Accueil : bannière ───
const HAUTEURS_PX: Record<string, number> = { grand: 560, moyen: 420, petit: 300, ecran: 640 };
const HAUTEURS_VH: Record<string, [string, string]> = { grand: ['90vh', '80vh'], moyen: ['60vh', '55vh'], petit: ['40vh', '38vh'], ecran: ['100vh', '100vh'] };

export function BlocHeroBoutique(p: any) {
  const { reglages: r, mobile, edition } = useContext(ContextePage);
  const { palette: c } = useContext(ContexteBoutique);
  const photo = adresseImage(p.photoUrl);
  const haut = Object.prototype.hasOwnProperty.call(HAUTEURS_PX, p.hauteur) ? p.hauteur : 'grand';
  const hauteur = edition ? HAUTEURS_PX[haut] : HAUTEURS_VH[haut][mobile ? 1 : 0];
  const gauche = p.alignement === 'gauche';
  const couleur = photo ? '#ffffff' : r.couleurTexte;
  const voileFonce = Math.max(0, Math.min(90, Number(p.voile) || 0)) / 100;
  if (!p.titre && !p.surtitre && !p.slogan && !p.bouton1Texte && !p.bouton2Texte && !photo) return <Repere texte="Bannière vide" />;
  return (
    <section style={{ position: 'relative', minHeight: haut === 'petit' ? 260 : 360, height: hauteur, overflow: 'hidden', background: c.fond, color: couleur }}>
      <style>{`@keyframes bp-lueur{0%,100%{opacity:.4}50%{opacity:.8}}@keyframes bp-entre{from{opacity:0;transform:translateX(-40px)}to{opacity:1;transform:none}}@media (prefers-reduced-motion: reduce){.bp-etincelle,.bp-hero-texte{animation:none!important}}`}</style>
      {photo
        ? <><img src={photo} alt={p.photoAlt || ''} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} /><div style={{ position: 'absolute', inset: 0, background: `rgba(0,0,0,${voileFonce})` }} /></>
        : <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(ellipse at 20% 50%,${c.cp}26 0%,transparent 60%),radial-gradient(ellipse at 80% 20%,${c.cp2}1a 0%,transparent 50%),${c.fond}` }} />}
      {p.etincelles !== false && [0, 1, 2, 3, 4, 5, 6, 7].map(i => <div key={i} className="bp-etincelle" style={{ position: 'absolute', width: 2, height: 2, background: c.cp, borderRadius: '50%', top: `${10 + i * 12}%`, left: `${5 + i * 11}%`, animation: `bp-lueur ${2 + i * 0.3}s ease-in-out infinite`, opacity: 0.4 }} />)}
      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: gauche ? 'flex-start' : 'center', padding: mobile ? '0 16px' : '0 24px' }}>
        <div className="bp-hero-texte" style={{ width: '100%', maxWidth: gauche ? LARGEUR : 800, margin: gauche ? '0 auto' : undefined, textAlign: gauche ? 'left' : 'center', animation: edition ? undefined : 'bp-entre 0.8s ease' }}>
          <div style={gauche ? { maxWidth: 700 } : undefined}>
            {p.surtitre && <div style={{ display: 'inline-block', fontSize: 11, fontWeight: 700, color: c.cp, letterSpacing: '0.2em', textTransform: 'uppercase', borderBottom: `1px solid ${c.bord}`, paddingBottom: 8, marginBottom: 24, ...coupure }}>✦ {p.surtitre} ✦</div>}
            {p.titre && <h1 className="pp-t" style={{ fontSize: tPx(mobile ? 'clamp(36px,10vw,56px)' : 'clamp(48px,6vw,80px)'), fontWeight: 900, lineHeight: 1.05, margin: '0 0 24px', letterSpacing: '-0.02em', color: couleur, ...coupure }}>{p.titre}</h1>}
            {p.slogan && <p className="pp-x" style={{ fontSize: xPx(mobile ? 16 : 20), color: voile(couleur, 'a6'), lineHeight: 1.6, margin: gauche ? '0 0 40px' : '0 auto 40px', maxWidth: 560, whiteSpace: 'pre-line', ...coupure }}>{p.slogan}</p>}
            <div style={{ display: 'flex', gap: 16, justifyContent: gauche ? 'flex-start' : 'center', flexWrap: 'wrap' }}>
              <BoutonCible texte={p.bouton1Texte} cible={p.bouton1Cible} url={p.bouton1Url} plein />
              <BoutonCible texte={p.bouton2Texte} cible={p.bouton2Cible} url={p.bouton2Url} plein={false} couleur={voile(couleur, 'b3')} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── Accueil : produits en vedette ───
export function BlocProduitsVedette(p: any) {
  const { mobile, edition } = useContext(ContextePage);
  const B = useContext(ContexteBoutique);
  const n = Math.max(1, Math.min(12, Number(p.nombre) || 8));
  let liste = B.produits;
  if (p.source === 'promo') liste = liste.filter(x => !!x.prix_promo && x.prix_promo < x.prix);
  else if (p.source === 'categorie' && p.categorie) liste = liste.filter(x => x.categorie === p.categorie);
  liste = liste.slice(0, n);
  if (!liste.length) return <Repere texte="Produits en vedette : aucun produit à montrer (choisissez une autre source)" />;
  const cols = p.colonnes === '3' ? 3 : p.colonnes === '2' ? 2 : 4;
  const opts = { prix: p.afficherPrix !== false, stock: p.afficherStock !== false };
  return (
    <section style={{ padding: mobile ? '48px 16px' : '72px 24px' }}>
      <div style={{ maxWidth: LARGEUR, margin: '0 auto' }}>
        <EnTete surtitre={p.surtitre} titre={p.titre} droite={p.boutonTexte && !mobile
          ? <button type="button" className="pp-bouton" onClick={() => B.naviguer('catalogue')} style={{ background: 'none', border: `1px solid ${B.palette.bord}`, borderRadius: 8, padding: '10px 20px', color: B.palette.cp, fontSize: 13, fontWeight: 600, cursor: 'pointer', flexShrink: 0, fontFamily: 'inherit' }}>{p.boutonTexte}</button> : undefined} />
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${mobile ? 2 : cols},minmax(0,1fr))`, gap: mobile ? 12 : 20, pointerEvents: edition ? 'none' : undefined }}>
          {liste.map(x => <div key={x.id} className="pp-item" style={{ minWidth: 0 }}>{B.rendreCarte ? B.rendreCarte(x, opts) : <CarteSimple p={x} opts={opts} />}</div>)}
        </div>
        {p.boutonTexte && mobile && <div style={{ textAlign: 'center', marginTop: 24 }}><button type="button" className="pp-bouton" onClick={() => B.naviguer('catalogue')} style={{ background: 'none', border: `1px solid ${B.palette.bord}`, borderRadius: 8, padding: '10px 20px', color: B.palette.cp, fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>{p.boutonTexte}</button></div>}
      </div>
    </section>
  );
}

// ─── Accueil : catégories ───
export function BlocCategories(p: any) {
  const { reglages: r, mobile, fond } = useContext(ContextePage);
  const B = useContext(ContexteBoutique);
  const c = B.palette;
  const cats = B.categories;
  if (!cats.length) return <Repere texte="Catégories : elles apparaissent quand vos produits ont une catégorie" />;
  const propre = !fond;   // fond de la section choisi : on le laisse paraître
  return (
    <section style={{ padding: mobile ? '48px 16px' : '72px 24px', background: propre ? c.cartes : undefined, borderTop: propre ? `1px solid ${c.bord}` : undefined, borderBottom: propre ? `1px solid ${c.bord}` : undefined }}>
      <style>{`.bp-pilule:hover{background:${c.cp}!important;color:${c.texteBtn}!important}.bp-cat:hover{border-color:${c.cp}!important}`}</style>
      <div style={{ maxWidth: LARGEUR, margin: '0 auto' }}>
        <EnTete surtitre={p.surtitre} titre={p.titre} centre />
        {p.style === 'cartes'
          ? <div style={{ display: 'grid', gridTemplateColumns: `repeat(${mobile ? 2 : 4},minmax(0,1fr))`, gap: mobile ? 12 : 20 }}>
              {cats.map(cat => {
                const dedans = B.produits.filter(x => x.categorie === cat);
                const photo = adresseImage((dedans.filter(x => x.photo_principale)[0] || ({} as Produit)).photo_principale);
                return (
                  <button key={cat} type="button" className="bp-cat pp-item" onClick={() => B.choisirCategorie(cat)} style={{ textAlign: 'left', background: c.fond, border: `1px solid ${c.bord}`, borderRadius: 14, overflow: 'hidden', cursor: 'pointer', padding: 0, color: r.couleurTexte, fontFamily: 'inherit', transition: 'border-color 0.2s' }}>
                    <div style={{ aspectRatio: '4/3', background: c.cartes2, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40, overflow: 'hidden' }}>{photo ? <img src={photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span style={{ opacity: 0.35 }}>🛍</span>}</div>
                    <div style={{ padding: '14px 16px' }}><div style={{ fontSize: 15, fontWeight: 700, ...coupure }}>{cat}</div><div style={{ fontSize: 12, color: c.doux, marginTop: 2 }}>{dedans.length} produit{dedans.length > 1 ? 's' : ''}</div></div>
                  </button>
                );
              })}
            </div>
          : <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
              {cats.map(cat => <button key={cat} type="button" className="bp-pilule pp-bouton" onClick={() => B.choisirCategorie(cat)} style={{ padding: '12px 28px', background: c.fond, border: `1px solid ${c.bord}`, borderRadius: 50, fontSize: 14, fontWeight: 600, color: r.couleurTexte, cursor: 'pointer', transition: 'all 0.2s', letterSpacing: '0.04em', fontFamily: 'inherit' }}>{cat}</button>)}
            </div>}
      </div>
    </section>
  );
}

// ─── Accueil : avantages ───
export function BlocAvantages(p: any) {
  const { reglages: r, mobile, fond } = useContext(ContextePage);
  const c = useContext(ContexteBoutique).palette;
  const liste = lisible(p.elements, 'titre', 'desc').slice(0, 6);
  if (!liste.length) return <Repere texte="Avantages : ajoutez un avantage" />;
  const bandeau = p.style !== 'cartes';
  const propre = !fond && bandeau;
  return (
    <section style={{ padding: bandeau ? (mobile ? '20px 16px' : '20px 24px') : (mobile ? '48px 16px' : '72px 24px'), background: propre ? `linear-gradient(135deg,${c.cartes},${c.cartes2})` : undefined, borderTop: propre ? `1px solid ${c.bord}` : undefined, borderBottom: propre ? `1px solid ${c.bord}` : undefined }}>
      <div style={{ maxWidth: LARGEUR, margin: '0 auto' }}>
        {(p.surtitre || p.titre) && <EnTete surtitre={p.surtitre} titre={p.titre} centre />}
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${mobile ? 2 : Math.min(4, liste.length)},minmax(0,1fr))`, gap: bandeau ? 20 : 16 }}>
          {liste.map((a: any, i: number) => (
            <div key={i} className="pp-item" style={{ ['--pp-i' as any]: i, display: 'flex', alignItems: bandeau ? 'center' : 'flex-start', gap: 12, minWidth: 0, ...(bandeau ? {} : { background: c.cartes, border: `1px solid ${c.bordNeutre}`, borderRadius: 14, padding: 20 }) }}>
              <div style={{ width: 44, height: 44, borderRadius: 10, background: `${c.cp}26`, border: `1px solid ${c.bord}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0 }}>{a.ico}</div>
              <div style={{ minWidth: 0 }}><div className="pp-x" style={{ fontSize: xPx(13), fontWeight: 700, color: r.couleurTexte, ...coupure }}>{a.titre}</div><div className="pp-x" style={{ fontSize: xPx(11), color: c.doux, ...coupure }}>{a.desc}</div></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Accueil : infolettre (add-on « Infolettre » : le formulaire n'apparaît que si l'add-on est actif) ───
export function BlocInfolettre(p: any) {
  const { reglages: r, mobile, edition, fond } = useContext(ContextePage);
  const B = useContext(ContexteBoutique);
  const c = B.palette;
  const propre = !fond;
  return (
    <section className={`bp-infolettre${edition ? ' bp-ifl-edition' : ''}`} style={{ padding: mobile ? '48px 16px' : '72px 24px', background: propre ? `linear-gradient(135deg,${c.cartes},${c.fond})` : undefined, borderTop: propre ? `1px solid ${c.bord}` : undefined }}>
      <style>{`.bp-infolettre:not(:has(.bp-ifl-forme > *)):not(.bp-ifl-edition){display:none}`}</style>
      <div style={{ maxWidth: 560, margin: '0 auto', textAlign: 'center' }}>
        <EnTete surtitre={p.surtitre} titre={p.titre} centre />
        {p.texte && <p className="pp-x" style={{ fontSize: xPx(15), color: c.doux, marginBottom: 28, lineHeight: 1.6, whiteSpace: 'pre-line', ...coupure }}>{p.texte}</p>}
        <div className="bp-ifl-forme">
          {edition
            ? <div style={{ padding: 16, border: `1px dashed ${c.bord}`, borderRadius: 10, fontSize: 13, color: c.doux }}>Le formulaire d’inscription s’affiche ici quand l’add-on Infolettre est actif.</div>
            : B.vendeurId > 0 && !B.demo && <BoutiqueInfolettre gestionnaireId={B.vendeurId} couleur={c.cp}
                theme={{ titre: r.couleurTexte, doux: c.doux, bord: 'transparent', champFond: c.cartes, champBord: c.bord, champTexte: r.couleurTexte, boutonTexte: c.texteBtn }} />}
        </div>
      </div>
    </section>
  );
}

// ─── Liste des articles du blogue ───
export function BlocListeBlog(p: any) {
  const { reglages: r, mobile, edition } = useContext(ContextePage);
  const B = useContext(ContexteBoutique);
  const c = B.palette;
  const n = Math.max(1, Math.min(12, Number(p.nombre) || 6));
  const liste = B.articles.slice(0, n);
  const cols = p.colonnes === '2' ? 2 : p.colonnes === '4' ? 4 : 3;
  const ouvre = (a: ArticleBlog) => { if (!edition) B.voirArticle(a); };
  return (
    <section style={{ padding: mobile ? '48px 16px' : '72px 24px' }}>
      <style>{`.bp-article:hover{border-color:${c.cp}!important;transform:translateY(-4px)}@media (prefers-reduced-motion: reduce){.bp-article:hover{transform:none!important}}`}</style>
      <div style={{ maxWidth: LARGEUR, margin: '0 auto' }}>
        <EnTete surtitre={p.surtitre} titre={p.titre} />
        {!liste.length
          ? (B.blogCharge ? (edition ? <Repere texte="Blogue : vos articles s’affichent ici quand vous en publiez" /> : <div style={{ textAlign: 'center', padding: '60px 0', color: c.doux }}><div style={{ fontSize: 56, marginBottom: 16 }}>📝</div><h3 style={{ fontWeight: 600 }}>Aucun article</h3></div>) : <div style={{ textAlign: 'center', padding: '60px 0', color: c.doux }}>…</div>)
          : <div style={{ display: 'grid', gridTemplateColumns: `repeat(${mobile ? 1 : cols},minmax(0,1fr))`, gap: 24 }}>
              {liste.map(a => {
                const photo = adresseImage(a.photo);
                return (
                  <div key={a.id} className="bp-article pp-item" role="button" tabIndex={0} onClick={() => ouvre(a)} onKeyDown={e => { if (e.key === 'Enter') ouvre(a); }}
                    style={{ background: c.cartes, border: `1px solid ${c.bordNeutre}`, borderRadius: 14, overflow: 'hidden', cursor: 'pointer', transition: 'all 0.2s', minWidth: 0 }}>
                    <div style={{ height: 200, background: c.fond, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, overflow: 'hidden' }}>{photo ? <img src={photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : '📰'}</div>
                    <div style={{ padding: '20px 22px' }}>
                      {a.categorie && <span style={{ fontSize: 10, color: c.cp, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em' }}>{a.categorie}</span>}
                      <h3 style={{ fontSize: 17, fontWeight: 700, color: r.couleurTexte, margin: '8px 0 10px', lineHeight: 1.3, ...coupure }}>{a.titre}</h3>
                      {a.resume && <p className="pp-x" style={{ fontSize: xPx(13), color: c.doux, lineHeight: 1.6, marginBottom: 14, ...coupure }}>{a.resume}</p>}
                      <div style={{ display: 'flex', gap: 14, fontSize: 11, color: c.doux, flexWrap: 'wrap' }}>
                        {a.auteur && p.afficherAuteur !== false && <span>✍️ {a.auteur}</span>}
                        {a.date_publication && p.afficherDate !== false && <span>📅 {new Date(a.date_publication).toLocaleDateString('fr-CA')}</span>}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>}
      </div>
    </section>
  );
}

// ─── À propos : chiffres et équipe ───
export function BlocChiffres(p: any) {
  const { reglages: r, mobile, fond } = useContext(ContextePage);
  const c = useContext(ContexteBoutique).palette;
  const liste = lisible(p.elements, 'nb', 'label').slice(0, 6);
  if (!liste.length) return <Repere texte="Chiffres : ajoutez un chiffre" />;
  const propre = !fond;
  return (
    <section style={{ padding: mobile ? '40px 16px' : '56px 24px', background: propre ? `linear-gradient(135deg,${c.cartes},${c.cartes2})` : undefined, borderTop: propre ? `1px solid ${c.bord}` : undefined, borderBottom: propre ? `1px solid ${c.bord}` : undefined }}>
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        {p.titre && <EnTete titre={p.titre} centre />}
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${mobile ? 2 : Math.min(4, liste.length)},minmax(0,1fr))`, gap: 32, textAlign: 'center' }}>
          {liste.map((x: any, i: number) => (
            <div key={i} className="pp-item" style={{ ['--pp-i' as any]: i, minWidth: 0 }}>
              <div className="pp-t" style={{ fontSize: tPx(mobile ? 32 : 44), fontWeight: 900, color: c.cp, marginBottom: 8, letterSpacing: '-0.02em', ...coupure }}>{x.nb}</div>
              <div className="pp-x" style={{ fontSize: xPx(13), color: c.doux, fontWeight: 500, ...coupure }}>{x.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function BlocEquipe(p: any) {
  const { reglages: r, mobile } = useContext(ContextePage);
  const c = useContext(ContexteBoutique).palette;
  const liste = lisible(p.membres, 'prenom', 'poste').slice(0, 12);
  if (!liste.length) return <Repere texte="Équipe : ajoutez un membre" />;
  const teintes = [c.cp, '#818cf8', '#34d399'];
  return (
    <section style={{ padding: mobile ? '48px 16px' : '72px 24px' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        <EnTete surtitre={p.surtitre} titre={p.titre} centre />
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${mobile ? 1 : 3},minmax(0,1fr))`, gap: 20 }}>
          {liste.map((m: any, i: number) => {
            const col = teintes[i % 3];
            const photo = adresseImage(m.photoUrl);
            return (
              <div key={i} className="pp-item" style={{ ['--pp-i' as any]: i, background: c.cartes, border: `1px solid ${c.bordNeutre}`, borderRadius: 16, padding: '28px 24px', textAlign: 'center', minWidth: 0 }}>
                {photo
                  ? <img src={photo} alt={m.prenom || ''} style={{ width: 72, height: 72, borderRadius: '50%', objectFit: 'cover', margin: '0 auto 16px', display: 'block', boxShadow: `0 4px 20px ${col}30` }} />
                  : <div style={{ width: 72, height: 72, borderRadius: '50%', background: `linear-gradient(135deg,${col},${col}88)`, margin: '0 auto 16px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, fontWeight: 900, color: col === c.cp ? c.texteBtn : '#ffffff' }}>{(m.prenom || '?').charAt(0).toUpperCase()}</div>}
                <div style={{ fontSize: 17, fontWeight: 700, color: r.couleurTexte, marginBottom: 6, ...coupure }}>{m.prenom}</div>
                <div style={{ fontSize: 13, color: col, fontWeight: 600, ...coupure }}>{m.poste}</div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// ─── Contact : coordonnées (carte seulement Google Maps ou OpenStreetMap) ───
const CARTE_OK = /^https:\/\/(www\.google\.com\/maps\/embed|www\.openstreetmap\.org\/export\/embed\.html)/;

export function BlocCoordonnees(p: any) {
  const { reglages: r, mobile } = useContext(ContextePage);
  const c = useContext(ContexteBoutique).palette;
  const lignes = ([['📍', 'Adresse', p.adresse], ['📞', 'Téléphone', p.telephone], ['✉️', 'Courriel', p.courriel], ['⏰', 'Heures', p.heures]] as [string, string, any][]).filter(l => typeof l[2] === 'string' && l[2].trim());
  const carte = p.afficherCarte === true && typeof p.urlCarte === 'string' && CARTE_OK.test(p.urlCarte) ? p.urlCarte : '';
  if (!lignes.length && !carte) return <Repere texte="Coordonnées : ajoutez une adresse, un téléphone ou un courriel" />;
  return (
    <section style={{ padding: mobile ? '40px 16px' : '56px 24px' }}>
      <div style={{ maxWidth: 700, margin: '0 auto' }}>
        {p.titre && <h2 className="pp-t" style={{ fontSize: tPx(24), fontWeight: 700, color: r.couleurTexte, marginBottom: 24, ...coupure }}>{p.titre}</h2>}
        {lignes.map(([ico, label, val]) => (
          <div key={label} style={{ display: 'flex', gap: 14, marginBottom: 20, alignItems: 'flex-start' }}>
            <div style={{ width: 40, height: 40, borderRadius: 10, background: `${c.cp}26`, border: `1px solid ${c.bord}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, flexShrink: 0 }}>{ico}</div>
            <div style={{ minWidth: 0 }}><div style={{ fontSize: 12, fontWeight: 700, color: c.doux, marginBottom: 2, textTransform: 'uppercase', letterSpacing: '0.08em' }}>{label}</div><div className="pp-x" style={{ fontSize: xPx(14), color: r.couleurTexte, whiteSpace: 'pre-line', ...coupure }}>{val}</div></div>
          </div>
        ))}
        {carte && <iframe src={carte} title="Carte" loading="lazy" referrerPolicy="no-referrer" sandbox="allow-scripts allow-same-origin" style={{ width: '100%', height: 260, border: 0, borderRadius: 12, marginTop: 8 }} />}
      </div>
    </section>
  );
}

// ─── Contact : formulaire (même route que les autres boutiques : /api/studio/contact) ───
const limiter = (v: any, max = 200): string => String(v == null ? '' : v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').slice(0, max);
const nettoyer = (v: any, max = 200): string => limiter(v, max * 2).replace(/<[^>]*>/g, '').replace(/[<>]/g, '').trim().slice(0, max);
const COURRIEL_OK = /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']{2,}$/;

export function BlocContactBoutique({ titre, introduction, boutonTexte, confirmation }: any) {
  const { reglages: r, mobile, edition } = useContext(ContextePage);
  const B = useContext(ContexteBoutique);
  const c = B.palette;
  const [f, setF] = useState({ nom: '', courriel: '', sujet: '', message: '' });
  const [statut, setStatut] = useState<'idle' | 'loading' | 'ok' | 'err'>('idle');
  const [erreur, setErreur] = useState('');
  const [piege, setPiege] = useState('');   // anti-bot : champ piège
  const debut = useRef(Date.now());
  const fin = (e: 'ok' | 'err') => { setStatut(e); setTimeout(() => setStatut('idle'), 4000); };
  const champ: React.CSSProperties = { width: '100%', padding: '12px 16px', background: c.cartes, border: `1px solid ${c.bordNeutre}`, borderRadius: 10, fontSize: 14, outline: 'none', color: r.couleurTexte, fontFamily: 'inherit', boxSizing: 'border-box' };
  const etiquette: React.CSSProperties = { fontSize: 11, fontWeight: 600, color: c.doux, textTransform: 'uppercase', letterSpacing: '0.08em', display: 'block', marginBottom: 8 };
  const envoyer = async () => {
    const nom = nettoyer(f.nom, 100), courriel = nettoyer(f.courriel, 254), sujet = nettoyer(f.sujet, 200), message = nettoyer(f.message, 5000);
    setErreur('');
    if (!nom || !COURRIEL_OK.test(courriel)) { fin('err'); return; }
    if (message.length < 10) { setErreur('Message trop court (minimum 10 caractères).'); fin('err'); return; }
    if (piege) { setF({ nom: '', courriel: '', sujet: '', message: '' }); fin('ok'); return; }   // champ piège rempli = robot : on fait semblant que c'est envoyé
    if (Date.now() - debut.current < 3000) { setErreur('Veuillez patienter quelques secondes avant d’envoyer.'); fin('err'); return; }
    if (!B.vendeurId || B.demo) { setErreur('Aperçu : l’envoi est désactivé.'); fin('err'); return; }
    setStatut('loading');
    try {
      const res = await fetch('/api/studio/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ nom_expediteur: nom, email_expediteur: courriel, sujet, message, vendeur_id: B.vendeurId, template_id: 'boutique-perso', honeypot: '', form_start_time: debut.current }) });
      if (!res.ok) { try { const j = await res.json(); if (j && typeof j.message === 'string') setErreur(j.message.slice(0, 200)); } catch (e) { /* message du serveur illisible */ } throw new Error('refus'); }
      setF({ nom: '', courriel: '', sujet: '', message: '' }); fin('ok');
    } catch (e) { fin('err'); }
  };
  const vide = !f.nom || !f.courriel || !f.message;
  return (
    <section style={{ padding: mobile ? '40px 16px' : '56px 24px' }}>
      <div style={{ maxWidth: 700, margin: '0 auto' }}>
        {titre && <h2 className="pp-t" style={{ fontSize: tPx('clamp(22px, 3.5vw, 34px)'), fontWeight: 700, color: r.couleurTexte, lineHeight: 1.2, textAlign: 'center', marginBottom: 24, ...coupure }}>{titre}</h2>}
        {introduction && <p className="pp-x" style={{ fontSize: xPx(16), textAlign: 'center', color: c.doux, lineHeight: 1.7, marginBottom: 24, whiteSpace: 'pre-line', ...coupure }}>{introduction}</p>}
        <div style={{ pointerEvents: edition ? 'none' : undefined }}>
          {statut === 'ok'
            ? <div style={{ background: 'rgba(74,222,128,0.1)', border: '1px solid rgba(74,222,128,0.3)', borderRadius: 16, padding: 40, textAlign: 'center' }}><div style={{ fontSize: 48, marginBottom: 16 }}>✅</div><p style={{ color: '#4ade80', fontWeight: 700 }}>{confirmation || 'Merci, nous vous répondrons bientôt.'}</p></div>
            : <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div style={{ display: 'grid', gridTemplateColumns: mobile ? '1fr' : '1fr 1fr', gap: 14 }}>
                  <div><label style={etiquette}>Nom</label><input value={f.nom} onChange={e => setF(x => ({ ...x, nom: limiter(e.target.value, 100) }))} maxLength={100} style={champ} placeholder="Votre nom" /></div>
                  <div><label style={etiquette}>Courriel</label><input type="email" value={f.courriel} onChange={e => setF(x => ({ ...x, courriel: limiter(e.target.value, 254) }))} maxLength={254} style={champ} placeholder="votre@courriel.com" /></div>
                </div>
                <div><label style={etiquette}>Sujet</label><input value={f.sujet} onChange={e => setF(x => ({ ...x, sujet: limiter(e.target.value, 200) }))} maxLength={200} style={champ} placeholder="Sujet de votre message" /></div>
                <div><label style={etiquette}>Message</label><textarea value={f.message} onChange={e => setF(x => ({ ...x, message: limiter(e.target.value, 5000) }))} maxLength={5000} rows={5} style={{ ...champ, resize: 'vertical' }} placeholder="Votre message..." /></div>
                <div style={{ position: 'absolute', left: -9999, top: -9999, opacity: 0, pointerEvents: 'none' }} aria-hidden="true"><input type="text" name="website" value={piege} maxLength={100} onChange={e => setPiege(e.target.value)} tabIndex={-1} autoComplete="off" /></div>
                {statut === 'err' && <p style={{ color: c.erreur, fontSize: 13 }}>❌ {erreur || 'Erreur. Veuillez réessayer.'}</p>}
                <button type="button" className="pp-bouton" onClick={envoyer} disabled={statut === 'loading' || vide} style={styleBoutonPlein(B.reglages, c, { padding: 16, fontSize: 15, opacity: vide ? 0.5 : 1, cursor: vide ? 'not-allowed' : 'pointer' })}>{statut === 'loading' ? '⏳ Envoi...' : (boutonTexte || 'Envoyer')}</button>
              </div>}
        </div>
      </div>
    </section>
  );
}

// ─── Choix du rendu selon le type de bloc ───
const BLOCS_BOUTIQUE: Record<string, (p: any) => React.ReactElement | null> = {
  HeroBoutique: BlocHeroBoutique, ProduitsVedette: BlocProduitsVedette, Categories: BlocCategories, Avantages: BlocAvantages, Infolettre: BlocInfolettre,
  ListeBlog: BlocListeBlog, Chiffres: BlocChiffres, Equipe: BlocEquipe, Coordonnees: BlocCoordonnees, Contact: BlocContactBoutique,
};

// ─── Aperçu des blocs de la fiche produit (éditeur seulement : sur le site, la fiche est dessinée par le template avec le vrai produit) ───
const NOMS_FICHE: Record<string, string> = {
  FicheFil: 'Fil d’Ariane', FicheGalerie: 'Galerie de photos', FicheEntete: 'Titre du produit', FichePrix: 'Prix et stock', FicheOptions: 'Options et quantité',
  FicheAchat: 'Bouton d’achat', FicheReassurance: 'Réassurance', FichePartage: 'Partage', FicheOnglets: 'Onglets (description, avis, livraison)',
  FicheQuestions: 'Questions sur le produit (add-on)', FicheSimilaires: 'Produits similaires',
  CatalogueEntete: 'Titre du catalogue', CatalogueOutils: 'Recherche, tri et filtres', CatalogueGrille: 'Grille de produits',
};
export function ApercuFiche({ type, props }: { type: string; props: any }) {
  const { palette: c, reglages } = useContext(ContexteBoutique);
  const col: string = props.colonne || 'pleine';   // les blocs du catalogue n'ont pas de colonne : toute la largeur
  const p0 = PRODUITS_DEMO[0];
  const tg = (t: string) => (t === 'petit' ? 20 : t === 'grand' ? 34 : 26);
  const boite: React.CSSProperties = { background: c.cartes, border: `1px solid ${c.bordNeutre}`, borderRadius: 10, padding: 12, color: c.texte };
  let corps: React.ReactNode = null;
  if (type === 'FicheFil') corps = <div style={{ fontSize: 12, color: c.doux }}>Accueil › Catalogue › {p0.categorie} › {p0.titre}</div>;
  else if (type === 'FicheGalerie') corps = <div style={{ ...boite, aspectRatio: props.ratio === 'portrait' ? '3 / 4' : props.ratio === 'paysage' ? '4 / 3' : '1', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, maxHeight: 260 }}>📦</div>;
  else if (type === 'FicheEntete') corps = (<div>{props.afficherCategorie && <div style={{ fontSize: 10, color: c.cp, fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase' }}>{p0.categorie}</div>}<div style={{ fontSize: tg(props.taille), fontWeight: 900, lineHeight: 1.15 }}>{p0.titre}</div>{props.afficherAvis && <div style={{ fontSize: 12, color: c.doux, marginTop: 6 }}>★★★★★ 4,8 (124 avis)</div>}</div>);
  else if (type === 'FichePrix') corps = (<div><div style={{ fontSize: props.taille === 'petit' ? 24 : props.taille === 'grand' ? 40 : 32, fontWeight: 900, color: c.promo }}>{px(p0.prix_promo || p0.prix)} <span style={{ fontSize: 16, color: c.doux, textDecoration: 'line-through' }}>{px(p0.prix)}</span></div>{props.afficherStock && <div style={{ fontSize: 12, color: '#f59e0b' }}>⚠️ Plus que 5 !</div>}{props.afficherSku && <div style={{ fontSize: 11, color: c.doux }}>SKU: EXEMPLE-01</div>}</div>);
  else if (type === 'FicheOptions') corps = (<div><div style={{ fontSize: 12, fontWeight: 700, color: c.doux, marginBottom: 6 }}>VARIANTE (si le produit en a)</div>{props.afficherQuantite && <div style={{ fontSize: 12, color: c.doux }}>QUANTITÉ  [ − ] 1 [ + ]</div>}</div>);
  else if (type === 'FicheAchat') corps = (<div style={{ ...styleBoutonPlein(reglages, c, {}), textAlign: 'center', padding: '14px 20px', borderRadius: 10, fontWeight: 800, ...(/^#[0-9a-fA-F]{6}$/.test(props.boutonCouleur || '') ? { background: props.boutonCouleur } : {}) }}>🛒 {String(props.boutonTexte || 'Ajouter au panier').toUpperCase()}</div>);
  else if (type === 'FicheReassurance') corps = (<div style={boite}>{(props.elements || []).filter((e: any) => e && e.texte).slice(0, 5).map((e: any, i: number) => <div key={i} style={{ fontSize: 13, color: c.doux, padding: '4px 0' }}>{e.ico} {e.texte}</div>)}{!(props.elements || []).some((e: any) => e && e.texte) && <div style={{ fontSize: 12, color: c.doux }}>Ajoutez vos points forts (livraison, retours…). Vide = rien d’affiché sur le site.</div>}</div>);
  else if (type === 'FichePartage') corps = <div style={{ fontSize: 12, color: c.doux }}>Partager : Facebook · Pinterest · X</div>;
  else if (type === 'FicheOnglets') corps = (<div><div style={{ fontSize: 14, fontWeight: 700, color: c.cp, borderBottom: `2px solid ${c.cp}`, display: 'inline-block', paddingBottom: 6, marginRight: 18 }}>Description</div>{props.afficherAvis && <span style={{ fontSize: 14, color: c.doux, marginRight: 18 }}>Avis</span>}{props.afficherLivraison && <span style={{ fontSize: 14, color: c.doux }}>Livraison</span>}<div style={{ fontSize: 13, color: c.doux, marginTop: 12 }}>{p0.description}</div></div>);
  else if (type === 'FicheQuestions') corps = <div style={{ ...boite, fontSize: 12, color: c.doux }}>S’affiche seulement si l’add-on « Questions sur le produit » est actif.</div>;
  else if (type === 'FicheSimilaires') corps = (<div>{props.surtitre && <div style={{ fontSize: 11, color: c.cp, fontWeight: 700, letterSpacing: '0.2em', textTransform: 'uppercase' }}>✦ {props.surtitre}</div>}{props.titre && <div style={{ fontSize: 24, fontWeight: 900 }}>{props.titre}</div>}<div style={{ fontSize: 12, color: c.doux, marginTop: 6 }}>{props.nombre || 4} produit(s) de la même catégorie</div></div>);
  else if (type === 'CatalogueEntete') corps = (<div>{props.surtitre && <div style={{ fontSize: 11, color: c.cp, fontWeight: 700, letterSpacing: '0.2em', textTransform: 'uppercase' }}>✦ {props.surtitre}</div>}{props.titre && <div style={{ fontSize: 30, fontWeight: 900 }}>{props.titre}</div>}</div>);
  else if (type === 'CatalogueOutils') corps = (<div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', fontSize: 12, color: c.doux }}>{props.afficherRecherche && <span style={{ ...boite, flex: 1, minWidth: 120 }}>🔍 Rechercher…</span>}{props.afficherTri && <span style={boite}>Plus récents ▾</span>}{props.afficherVue && <span style={boite}>⊞ ≡</span>}{props.afficherColonnes && <span style={boite}>2 3 4</span>}{props.afficherFiltres && <span style={boite}>⚡ Filtres</span>}</div>);
  else if (type === 'CatalogueGrille') corps = (<div>{props.afficherCompteur && <div style={{ fontSize: 12, color: c.doux, marginBottom: 6 }}><strong style={{ color: c.texte }}>8</strong> produits</div>}<div style={{ display: 'flex', gap: 10 }}>{props.afficherFiltres && <div style={{ ...boite, width: 90, fontSize: 11, color: c.doux }}>Filtres (catégories, prix)</div>}<div style={{ flex: 1, display: 'grid', gridTemplateColumns: `repeat(${Number(props.colonnes) || 3},1fr)`, gap: 8 }}>{PRODUITS_DEMO.slice(0, (Number(props.colonnes) || 3) * 2).map(pr => <div key={pr.id} style={{ ...boite, padding: 6, fontSize: 10 }}><div style={{ height: 40, textAlign: 'center', fontSize: 20 }}>📦</div>{pr.titre}{props.afficherPrix && <div style={{ color: c.cp, fontWeight: 800 }}>{px(pr.prix)}</div>}</div>)}</div></div></div>);
  return (
    <div style={{ padding: '10px 24px', width: col === 'pleine' ? 'auto' : '50%', marginLeft: col === 'droite' ? 'auto' : 0, boxSizing: 'border-box', color: c.texte }}>
      <div style={{ fontSize: 9, fontWeight: 800, color: c.cp, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 4, opacity: 0.8 }}>{NOMS_FICHE[type] || type}{type.indexOf('Fiche') === 0 ? ` · ${col === 'pleine' ? 'pleine largeur' : `colonne ${col}`}` : ''}</div>
      {corps}
    </div>
  );
}

export function RenduBlocBoutique({ type, props, suivantFond }: { type: string; props: any; suivantFond?: string }) {
  if (type.indexOf('Fiche') === 0 || type.indexOf('Catalogue') === 0) return <ApercuFiche type={type} props={props} />;   // blocs de la fiche produit : aperçu dans l'éditeur seulement
  const Bloc = Object.prototype.hasOwnProperty.call(BLOCS_BOUTIQUE, type) ? BLOCS_BOUTIQUE[type] : null;
  if (!Bloc) return <RenduBloc type={type as any} props={props} suivantFond={suivantFond} />;   // blocs libres (Titre, Galerie, FAQ, Bandeau...)
  return <Habillage props={props} suivantFond={suivantFond}><Bloc {...props} /></Habillage>;
}