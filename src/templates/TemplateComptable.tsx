// CHEMIN : src/templates/TemplateComptable.tsx
// e-Vend Studio — Template « Bureau de comptable » (vitrine-comptable) — style « Papier découpé » (bleu-vert, marine, rose, jaune)
// Pour un bureau de comptables, un fiscaliste, un tenue de livres ou un conseiller en finances personnelles.
// Effets : anneaux et points qui flottent et suivent la souris, photo qui s'incline, calculatrice dont le total monte et dont les touches s'allument,
// morceaux de papier déchiré qui se soulèvent, cartes de services en 3D, chiffres qui comptent, échéances avec compte à rebours.
// Aucune date légale ni règle fiscale n'est écrite dans le template : les échéances et les documents sont rédigés par le gestionnaire.
// Le contenu est enregistré dans config.comptable du site.
// Les demandes arrivent dans la MESSAGERIE du tableau de bord (aucun courriel envoyé au nom de la plateforme).
// Add-ons branchés ici : Contact, Réservation/Abonnement, Pub sponsor, « Cacher Propulsé par », Infolettre.
// Les politiques sont ajoutées sous le site par SitePreview (PolitiquesVitrine).
// Tout le contenu est affiché comme du TEXTE (jamais en HTML), les nombres sont bornés et les adresses validées.

import React, { useEffect, useRef, useState } from 'react';
import AddonContactVitrine from '../addons/contact/AddonContactVitrine';
import AddonPubSponsor from '../addons/pub-sponsor/AddonPubSponsor';
import AddonsReservationVitrine, { PropsReservationVitrine } from '../addons/vitrine/AddonsReservationVitrine';
import BoutiqueInfolettre from '../components/BoutiqueInfolettre';
import { completer, lienWeb, pex, texteSur, useCacherBadge, useLargeur } from './communVitrine';

// ─── TYPES ─────────────────────────────────────────────────────────

export type PoliceComptable = 'fredoka' | 'baloo' | 'nunito';
export type SectionCp = 'services' | 'forfaits' | 'echeances' | 'documents' | 'equipe' | 'avis' | 'faq' | 'contact';

export interface ServiceCp { emoji: string; titre: string; texte: string; prix: string; }
export interface ForfaitCp { nom: string; pour: string; prix: number; unite: string; badge: string; inclus: string; }
export interface EcheanceCp { titre: string; date: string; note: string; }
export interface ProfilCp { emoji: string; nom: string; docs: string; }
export interface MembreCp { nom: string; role: string; texte: string; photo: string; }
export interface AvisCp { citation: string; nom: string; detail: string; note: number; }
export interface FaqCp { question: string; reponse: string; }
export interface ChiffreCp { valeur: string; nom: string; }
export interface LienCp { nom: string; url: string; }

export interface ConfigComptable {
  nom: string;
  surtitre: string;
  titre: string;
  intro: string;
  boutonPrincipal: string;
  boutonSecondaire: string;
  photoAccueil: string;
  photoPapier: string;
  etiquette: string;
  pastilleHaut: string;
  pastilleBas: string;
  calcTotal: string;
  calcLegende: string;
  chiffres: ChiffreCp[];
  bandeau: string;

  titreServices: string;
  texteServices: string;
  services: ServiceCp[];

  titreForfaits: string;
  texteForfaits: string;
  forfaits: ForfaitCp[];
  boutonForfait: string;
  devise: string;

  titreEcheances: string;
  texteEcheances: string;
  echeances: EcheanceCp[];

  titreDocuments: string;
  texteDocuments: string;
  profils: ProfilCp[];
  noteDocuments: string;

  titreEquipe: string;
  texteEquipe: string;
  equipe: MembreCp[];

  titreAvis: string;
  texteAvis: string;
  avis: AvisCp[];

  titreFaq: string;
  texteFaq: string;
  faq: FaqCp[];

  titreContact: string;
  texteContact: string;
  boutonContact: string;
  succesTitre: string;
  succesTexte: string;
  sujets: string[];
  horaires: string;

  whatsapp: string;
  messageWhatsapp: string;
  adresse: string;
  telephone: string;
  courriel: string;
  liens: LienCp[];

  // Effets (tout est réglable)
  animations: boolean;
  fxFlottant: boolean;
  fxInclinaison: boolean;
  fxCalculatrice: boolean;
  fxCompteur: boolean;
  fxCartes3d: boolean;
  fxBandeau: boolean;
  fxApparition: boolean;
  fxBoutonCalme: boolean;
  fxCalmeDefaut: boolean;

  police: PoliceComptable;
  couleurMenthe: string;
  couleurMarine: string;
  couleurRose: string;
  couleurJaune: string;
  couleurCreme: string;

  sections: Record<SectionCp, boolean>;
  piedDePage: string;
}

export const POLICES_COMPTABLE: Record<PoliceComptable, { nom: string; famille: string; lien: string; echelle: number }> = {
  fredoka: { nom: 'Fredoka (ronde et amicale, comme le modèle)', famille: "'Fredoka', 'Segoe UI', system-ui, sans-serif", lien: 'Fredoka:wght@300;400;600', echelle: 1 },
  baloo: { nom: 'Baloo 2 (chaleureuse)', famille: "'Baloo 2', 'Segoe UI', system-ui, sans-serif", lien: 'Baloo+2:wght@400;600;700', echelle: 1 },
  nunito: { nom: 'Nunito (sobre et lisible)', famille: "'Nunito', 'Segoe UI', system-ui, sans-serif", lien: 'Nunito:wght@300;400;700', echelle: 1.03 },
};

export const SECTIONS_COMPTABLE: [SectionCp, string][] = [
  ['services', 'Services'], ['forfaits', 'Forfaits'], ['echeances', 'Échéances'], ['documents', 'Documents à apporter'],
  ['equipe', 'Équipe'], ['avis', 'Témoignages'], ['faq', 'Questions fréquentes'], ['contact', 'Contact et horaires'],
];

export const CONFIG_COMPTABLE_DEFAUT: ConfigComptable = {
  nom: 'Cabinet Équilibre',
  surtitre: 'Bureau de comptables',
  titre: 'Vos chiffres en bonnes mains',
  intro: 'Déclarations, tenue de livres, paie et conseils : on s’occupe des chiffres pour que vous vous occupiez du reste. Une première rencontre sans frais pour faire connaissance.',
  boutonPrincipal: 'Voir nos services',
  boutonSecondaire: 'Prendre rendez-vous',
  // Photos d'exemple libres de droits (Pexels, usage commercial permis) : à remplacer par les vôtres
  photoAccueil: pex(8292880, 1100),
  photoPapier: pex(6929010, 600),
  etiquette: 'Première consultation gratuite',
  pastilleHaut: 'Déclaration',
  pastilleBas: 'dès 99 $',
  calcTotal: '12 480 $',
  calcLegende: 'Dossiers traités',
  chiffres: [{ valeur: '15 ans', nom: 'à vos côtés' }, { valeur: '800', nom: 'clients accompagnés' }, { valeur: '4,9 / 5', nom: 'satisfaction' }, { valeur: '48 h', nom: 'pour vous répondre' }],
  bandeau: 'Déclarations de revenus\nTenue de livres\nPaie et TPS/TVQ\nIncorporation\nConseils aux entrepreneurs',

  titreServices: 'Nos services',
  texteServices: 'Tout ce qu’il faut pour des finances en ordre. Services et prix d’exemple : remplacez-les par les vôtres.',
  services: [
    { emoji: '🧾', titre: 'Déclarations de revenus', texte: 'Particuliers et travailleurs autonomes : on prépare, on vérifie, on produit.', prix: 'dès 99 $' },
    { emoji: '📒', titre: 'Tenue de livres', texte: 'Vos factures et vos dépenses classées, mois après mois.', prix: 'dès 150 $ / mois' },
    { emoji: '💼', titre: 'Paie et taxes de vente', texte: 'Paie de vos employés, TPS et TVQ, sans oubli ni stress.', prix: 'sur mesure' },
    { emoji: '🏢', titre: 'Incorporation', texte: 'Vous lancez votre entreprise : on vous guide dans les bonnes étapes.', prix: 'dès 600 $' },
    { emoji: '📊', titre: 'États financiers', texte: 'Des états clairs pour votre banque, vos partenaires ou vous.', prix: 'sur mesure' },
    { emoji: '💡', titre: 'Conseils personnalisés', texte: 'Un regard neuf sur vos finances, à votre rythme.', prix: 'dès 120 $ / h' },
  ],

  titreForfaits: 'Des forfaits simples',
  texteForfaits: 'Choisissez celui qui vous ressemble, on l’ajuste ensemble. Prix d’exemple : mettez les vôtres.',
  forfaits: [
    { nom: 'Particulier', pour: 'Salarié, retraité, famille', prix: 99, unite: 'par déclaration', badge: '', inclus: 'Rencontre de départ\nDéclaration préparée et produite\nVérification des crédits\nCopie de votre dossier' },
    { nom: 'Travailleur autonome', pour: 'Pigiste, consultant, artisan', prix: 249, unite: 'par année', badge: 'Le plus populaire', inclus: 'Déclaration personnelle\nÉtat des revenus et dépenses\nTPS et TVQ\nSuivi par courriel' },
    { nom: 'PME', pour: 'Petite entreprise', prix: 450, unite: 'par mois', badge: '', inclus: 'Tenue de livres\nPaie et taxes de vente\nÉtats financiers\nRencontre trimestrielle' },
  ],
  boutonForfait: 'Choisir ce forfait',
  devise: '$',

  titreEcheances: 'Les dates à retenir',
  texteEcheances: 'Gardez le cap : voici les échéances qui vous concernent. Indiquez vos dates dans l’éditeur, rien n’est écrit à votre place.',
  echeances: [
    { titre: 'Déclaration des particuliers', date: '', note: 'Indiquez ici la date qui s’applique.' },
    { titre: 'Déclaration des travailleurs autonomes', date: '', note: 'Indiquez ici la date qui s’applique.' },
    { titre: 'Remise des taxes de vente', date: '', note: 'Indiquez ici la date qui s’applique.' },
  ],

  titreDocuments: 'Documents à apporter',
  texteDocuments: 'Choisissez votre profil et cochez au fur et à mesure : votre liste reste sur votre appareil.',
  profils: [
    { emoji: '🧑', nom: 'Particulier', docs: 'Pièce d’identité\nRelevés d’emploi et de revenus\nReçus de dons et de frais médicaux\nRelevés de placements\nAvis de cotisation de l’an dernier' },
    { emoji: '🛠', nom: 'Travailleur autonome', docs: 'Factures émises\nRelevés bancaires\nReçus de dépenses\nKilométrage et frais de bureau\nAvis de cotisation de l’an dernier' },
    { emoji: '🏢', nom: 'Entreprise', docs: 'Relevés bancaires et de cartes\nFactures de ventes et d’achats\nRelevés de paie\nContrats et prêts\nÉtats financiers de l’an dernier' },
  ],
  noteDocuments: 'Liste d’exemple : votre comptable vous confirme ce qui s’applique à votre situation.',

  titreEquipe: 'Votre équipe',
  texteEquipe: 'Des gens à l’écoute, qui parlent votre langue (et pas seulement celle des chiffres). Équipe d’exemple : présentez la vôtre.',
  equipe: [
    { nom: 'Comptable principal', role: 'Fiscalité et PME', texte: 'Il simplifie la fiscalité et trouve ce qui compte pour vous.', photo: '' },
    { nom: 'Technicienne comptable', role: 'Tenue de livres et paie', texte: 'Elle garde vos dossiers propres et à jour.', photo: '' },
  ],

  titreAvis: 'Ils nous font confiance',
  texteAvis: 'Ce qu’en disent nos clients. Témoignages d’exemple à remplacer par ceux de vrais clients.',
  avis: [
    { citation: 'Enfin quelqu’un qui m’explique mes chiffres sans me faire sentir perdu.', nom: 'Marc', detail: 'Travailleur autonome', note: 5 },
    { citation: 'Ma tenue de livres est impeccable, et je dors beaucoup mieux.', nom: 'Sophie', detail: 'Propriétaire de boutique', note: 5 },
    { citation: 'Rapide, clair et toujours disponible. Je recommande.', nom: 'Karim', detail: 'Particulier', note: 5 },
  ],

  titreFaq: 'Questions fréquentes',
  texteFaq: 'Questions d’exemple : adaptez-les à votre bureau.',
  faq: [
    { question: 'Comment se passe la première rencontre ?', reponse: 'On discute de votre situation, on répond à vos questions et on vous propose un forfait. Sans frais et sans engagement.' },
    { question: 'Puis-je envoyer mes documents à distance ?', reponse: 'Oui, par courriel ou en personne : on s’adapte à vous.' },
    { question: 'Les prix sont-ils définitifs ?', reponse: 'Ce sont des prix « à partir de ». Le prix final dépend de la complexité de votre dossier, et on vous l’indique avant de commencer.' },
    { question: 'Travaillez-vous avec les entreprises ?', reponse: 'Oui : tenue de livres, paie, taxes de vente et états financiers.' },
  ],

  titreContact: 'Parlons de vos chiffres',
  texteContact: 'Décrivez-nous votre situation en quelques lignes, on vous répond rapidement.',
  boutonContact: 'Envoyer ma demande',
  succesTitre: 'Merci !',
  succesTexte: 'Votre demande est bien reçue. On vous répond très bientôt.',
  sujets: ['Déclaration de revenus', 'Tenue de livres', 'Paie et taxes de vente', 'Incorporation', 'Conseils', 'Autre question'],
  horaires: 'Lundi au vendredi : 9 h à 17 h\nSur rendez-vous le soir et le samedi',

  whatsapp: '',
  messageWhatsapp: 'Bonjour ! J’aimerais des informations sur vos services.',
  adresse: '',
  telephone: '',
  courriel: '',
  liens: [],

  animations: true,
  fxFlottant: true,
  fxInclinaison: true,
  fxCalculatrice: true,
  fxCompteur: true,
  fxCartes3d: true,
  fxBandeau: true,
  fxApparition: true,
  fxBoutonCalme: true,
  fxCalmeDefaut: false,

  police: 'fredoka',
  couleurMenthe: '#5fa9a1',
  couleurMarine: '#1c2b3b',
  couleurRose: '#ee6f80',
  couleurJaune: '#ffd84d',
  couleurCreme: '#f7f2e9',

  sections: { services: true, forfaits: true, echeances: true, documents: true, equipe: true, avis: true, faq: true, contact: true },
  piedDePage: '',
};

const COULEURS: (keyof ConfigComptable)[] = ['couleurMenthe', 'couleurMarine', 'couleurRose', 'couleurJaune', 'couleurCreme'];
const estCouleur = (v: any) => typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v);
const texte = (v: any, d: string) => (typeof v === 'string' ? v : d);
const liste = (v: any): any[] => (Array.isArray(v) ? v.filter(x => x && typeof x === 'object') : []);
const borne = (v: any, mini: number, maxi: number, d: number) => (typeof v === 'number' && isFinite(v) ? Math.max(mini, Math.min(maxi, v)) : d);
const vrai = (v: any, d: boolean) => (typeof v === 'boolean' ? v : d);
const dateIso = (v: any) => (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : '');

export function completerComptable(c: any): ConfigComptable {
  const d = CONFIG_COMPTABLE_DEFAUT;
  const r = completer(d, c) as any;
  const s: any = { ...r };
  COULEURS.forEach(k => { if (!estCouleur(r[k])) s[k] = (d as any)[k]; });
  if (!(r.police in POLICES_COMPTABLE)) s.police = d.police;
  s.devise = texte(r.devise, d.devise).slice(0, 4);
  (['animations', 'fxFlottant', 'fxInclinaison', 'fxCalculatrice', 'fxCompteur', 'fxCartes3d', 'fxBandeau', 'fxApparition', 'fxBoutonCalme', 'fxCalmeDefaut'] as (keyof ConfigComptable)[])
    .forEach(k => { s[k] = vrai(r[k], (d as any)[k]); });
  s.bandeau = texte(r.bandeau, d.bandeau).slice(0, 500);
  s.noteDocuments = texte(r.noteDocuments, d.noteDocuments).slice(0, 400);
  s.horaires = texte(r.horaires, d.horaires).slice(0, 400);
  s.whatsapp = texte(r.whatsapp, '').slice(0, 200);
  s.messageWhatsapp = texte(r.messageWhatsapp, d.messageWhatsapp).slice(0, 200);
  s.etiquette = texte(r.etiquette, d.etiquette).slice(0, 50);
  s.pastilleHaut = texte(r.pastilleHaut, d.pastilleHaut).slice(0, 20);
  s.pastilleBas = texte(r.pastilleBas, d.pastilleBas).slice(0, 20);
  s.calcTotal = texte(r.calcTotal, d.calcTotal).slice(0, 16);
  s.calcLegende = texte(r.calcLegende, d.calcLegende).slice(0, 30);
  s.chiffres = liste(r.chiffres).slice(0, 4).map(x => ({ valeur: texte(x.valeur, '').slice(0, 14), nom: texte(x.nom, '').slice(0, 40) }));
  s.services = liste(r.services).slice(0, 12).map(x => ({ emoji: texte(x.emoji, '').slice(0, 8), titre: texte(x.titre, ''), texte: texte(x.texte, ''), prix: texte(x.prix, '').slice(0, 30) }));
  s.forfaits = liste(r.forfaits).slice(0, 6).map(x => ({ nom: texte(x.nom, ''), pour: texte(x.pour, '').slice(0, 60), prix: borne(x.prix, 0, 9999999, 0), unite: texte(x.unite, '').slice(0, 30), badge: texte(x.badge, '').slice(0, 24), inclus: texte(x.inclus, '').slice(0, 600) }));
  s.echeances = liste(r.echeances).slice(0, 10).map(x => ({ titre: texte(x.titre, ''), date: dateIso(x.date), note: texte(x.note, '').slice(0, 200) }));
  s.profils = liste(r.profils).slice(0, 5).map(x => ({ emoji: texte(x.emoji, '').slice(0, 8), nom: texte(x.nom, '').slice(0, 40), docs: texte(x.docs, '').slice(0, 1200) }));
  s.equipe = liste(r.equipe).slice(0, 8).map(x => ({ nom: texte(x.nom, ''), role: texte(x.role, ''), texte: texte(x.texte, ''), photo: texte(x.photo, '') }));
  s.avis = liste(r.avis).slice(0, 9).map(x => ({ citation: texte(x.citation, ''), nom: texte(x.nom, ''), detail: texte(x.detail, ''), note: Math.round(borne(x.note, 1, 5, 5)) }));
  s.faq = liste(r.faq).slice(0, 12).map(x => ({ question: texte(x.question, ''), reponse: texte(x.reponse, '') }));
  s.liens = liste(r.liens).slice(0, 8).map(x => ({ nom: texte(x.nom, ''), url: texte(x.url, '') }));
  s.sujets = (Array.isArray(r.sujets) ? r.sujets : []).filter((x: any) => typeof x === 'string' && x.trim()).slice(0, 10);
  return s as ConfigComptable;
}

// ─── OUTILS ────────────────────────────────────────────────────────────

const SANS = "'Segoe UI', system-ui, -apple-system, Roboto, Helvetica, Arial, sans-serif";
const lienTel = (t: string) => `tel:${t.replace(/[^\d+]/g, '')}`;
const alea = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const rgba = (hex: string, a: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
};
const melange = (a: string, b: string, t: number) => {
  const x = parseInt(a.slice(1), 16); const y = parseInt(b.slice(1), 16);
  const m = (s: number) => Math.round(((x >> s) & 255) * (1 - t) + ((y >> s) & 255) * t);
  return `#${[16, 8, 0].map(s => m(s).toString(16).padStart(2, '0')).join('')}`;
};
const lignes = (s: string, max: number, long = 90) => s.split('\n').map(x => x.trim()).filter(Boolean).slice(0, max).map(x => x.slice(0, long));
const argent = (n: number, devise: string) => `${String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} ${devise}`.trim();

// Bord de papier déchiré (polygone irrégulier, stable : même graine = même forme)
function papier(graine: number, dents = 14): string {
  const pts: string[] = [];
  for (let i = 0; i <= dents; i++) pts.push(`${((i * 100) / dents).toFixed(1)}% ${(alea(i, graine) * 3.2).toFixed(1)}%`);
  for (let i = 1; i <= dents; i++) pts.push(`${(100 - alea(i, graine + 3) * 2.2).toFixed(1)}% ${((i * 100) / dents).toFixed(1)}%`);
  for (let i = dents - 1; i >= 0; i--) pts.push(`${((i * 100) / dents).toFixed(1)}% ${(100 - alea(i, graine + 7) * 3.2).toFixed(1)}%`);
  for (let i = dents - 1; i >= 1; i--) pts.push(`${(alea(i, graine + 11) * 2.2).toFixed(1)}% ${((i * 100) / dents).toFixed(1)}%`);
  return `polygon(${pts.join(', ')})`;
}

function Anneau({ taille, epaisseur, couleur, ...rest }: { taille: number; epaisseur: number; couleur: string } & React.HTMLAttributes<HTMLSpanElement>) {
  return <span aria-hidden="true" {...rest} style={{ display: 'block', width: taille, height: taille, borderRadius: '50%', border: `${epaisseur}px solid ${couleur}`, ...(rest.style || {}) }} />;
}

function Points({ colonnes, lignes: lg, couleur, ecart = 11, ...rest }: { colonnes: number; lignes: number; couleur: string; ecart?: number } & React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span aria-hidden="true" {...rest} style={{ display: 'grid', gridTemplateColumns: `repeat(${colonnes}, 4px)`, gap: ecart, ...(rest.style || {}) }}>
      {Array.from({ length: colonnes * lg }).map((_, i) => <i key={i} style={{ width: 4, height: 4, borderRadius: '50%', background: couleur, display: 'block' }} />)}
    </span>
  );
}

function Vague({ couleur, largeur = 70 }: { couleur: string; largeur?: number }) {
  return (
    <svg viewBox="0 0 70 24" width={largeur} height={largeur * 24 / 70} aria-hidden="true" fill="none" stroke={couleur} strokeWidth="2.2" strokeLinecap="round">
      <path d="M2 5 Q9 0 16 5 T30 5 T44 5 T58 5 T68 5" /><path d="M2 12 Q9 7 16 12 T30 12 T44 12 T58 12 T68 12" /><path d="M2 19 Q9 14 16 19 T30 19 T44 19 T58 19 T68 19" />
    </svg>
  );
}

// Nombre qui monte jusqu'à sa valeur quand il devient visible (si la valeur n'est pas un simple nombre, elle reste fixe)
function Compte({ valeur, actif }: { valeur: string; actif: boolean }) {
  const m = valeur.match(/^(\D*?)(\d{1,3}(?:[  ]\d{3})+|\d+)(\D*)$/);
  const cible = m ? parseInt(m[2].replace(/\D/g, ''), 10) : 0;
  const [n, setN] = useState(actif && m ? 0 : cible);
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!m) return undefined;
    if (!actif || typeof IntersectionObserver === 'undefined') { setN(cible); return undefined; }
    setN(0);
    let raf = 0; let fini = false;
    const lancer = () => {
      if (fini) return; fini = true;
      const debut = performance.now(); const duree = 1500;
      const pas = (t: number) => {
        const p = Math.min(1, (t - debut) / duree);
        setN(Math.round(cible * (1 - Math.pow(1 - p, 3))));
        if (p < 1) raf = window.requestAnimationFrame(pas);
      };
      raf = window.requestAnimationFrame(pas);
    };
    const o = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { lancer(); o.disconnect(); } }, { threshold: 0.3 });
    if (ref.current) o.observe(ref.current);
    return () => { o.disconnect(); if (raf) window.cancelAnimationFrame(raf); };
  }, [valeur, actif]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!m) return <span ref={ref}>{valeur}</span>;
  return <span ref={ref}>{m[1]}{String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')}{m[3]}</span>;
}

// ─── COMPOSANT ──────────────────────────────────────────────────────────

interface Props extends PropsReservationVitrine {
  config?: Partial<ConfigComptable>;
  vendeurId?: number;
  pubActive?: boolean;
  isPreview?: boolean;
}

export default function TemplateComptable({ config: partiel, vendeurId, pubActive, isPreview, siteId, reservationActive, abonnementActif }: Props) {
  const c = completerComptable(partiel);
  const { racine, largeur } = useLargeur();
  const mobile = largeur < 760;
  const navCompact = largeur < 1020;
  const cacherBadge = useCacherBadge(vendeurId);
  const [menuOuvert, setMenuOuvert] = useState(false);

  const police = POLICES_COMPTABLE[c.police];
  const TITRE = police.famille;
  const px = (n: number) => Math.round(n * police.echelle);
  const menthe = c.couleurMenthe; const marine = c.couleurMarine; const rose = c.couleurRose; const jaune = c.couleurJaune; const creme = c.couleurCreme;
  const marineProf = melange(marine, '#000000', 0.25);
  const surMarine = '#ffffff';
  const doux = rgba(marine, 0.74);
  const bord = rgba(marine, 0.14);

  const [choixCalme, setChoixCalme] = useState<boolean | null>(null);
  useEffect(() => {
    if (isPreview) return;
    try {
      const v = window.localStorage.getItem('cp-calme');
      if (v === '1') setChoixCalme(true); else if (v === '0') setChoixCalme(false);
    } catch (e) { /* stockage indisponible */ }
  }, [isPreview]);
  const calme = choixCalme === null ? c.fxCalmeDefaut : choixCalme;
  const changerCalme = () => {
    const suite = !calme; setChoixCalme(suite);
    if (!isPreview) { try { window.localStorage.setItem('cp-calme', suite ? '1' : '0'); } catch (e) { /* ignoré */ } }
  };
  const [reduit, setReduit] = useState(false);
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduit(mq.matches);
    const f = () => setReduit(mq.matches);
    if (mq.addEventListener) { mq.addEventListener('change', f); return () => mq.removeEventListener('change', f); }
    return undefined;
  }, []);
  const fige = !c.animations || reduit || calme;

  // ── Apparition au défilement ──
  const avecRev = c.fxApparition && !fige;
  const obs = useRef<IntersectionObserver | null>(null);
  useEffect(() => {
    const el = racine.current;
    if (!el) return;
    const nouveaux: HTMLElement[] = Array.prototype.slice.call(el.querySelectorAll('.cp-rev:not([data-obs])'));
    const direct = !avecRev || typeof IntersectionObserver === 'undefined';
    if (!direct && !obs.current) {
      obs.current = new IntersectionObserver(entrees => {
        entrees.forEach(e => { if (e.isIntersecting) { (e.target as HTMLElement).classList.add('cp-vu'); if (obs.current) obs.current.unobserve(e.target); } });
      }, { threshold: 0.1 });
    }
    nouveaux.forEach(n => {
      n.setAttribute('data-obs', '1');
      const parent = n.parentElement;
      const rang = parent ? Array.prototype.indexOf.call(parent.children, n) : 0;
      n.style.setProperty('--d', `${Math.min(rang, 8) * 0.07}s`);
      if (direct) n.classList.add('cp-vu'); else if (obs.current) obs.current.observe(n);
    });
  });
  useEffect(() => () => {
    if (obs.current) { obs.current.disconnect(); obs.current = null; }
    if (racine.current) Array.prototype.forEach.call(racine.current.querySelectorAll('[data-obs]'), (n: Element) => n.removeAttribute('data-obs'));
  }, [racine]);

  useEffect(() => {
    if (!menuOuvert) return;
    const clavier = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenuOuvert(false); };
    window.addEventListener('keydown', clavier);
    return () => window.removeEventListener('keydown', clavier);
  }, [menuOuvert]);

  const aller = (id: string) => {
    setMenuOuvert(false);
    setTimeout(() => racine.current?.querySelector(`[data-ancre="${id}"]`)?.scrollIntoView({ behavior: fige ? 'auto' : 'smooth', block: 'start' }), 60);
  };

  // ── Anneaux et points qui suivent la souris, photo qui s'incline ──
  const accueil = useRef<HTMLElement>(null);
  useEffect(() => {
    const h = accueil.current;
    if (!h || fige) return;
    let raf = 0;
    const bouger = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        const r = h.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5; const y = (e.clientY - r.top) / r.height - 0.5;
        if (c.fxFlottant) { h.style.setProperty('--mx', x.toFixed(3)); h.style.setProperty('--my', y.toFixed(3)); }
        if (c.fxInclinaison) { h.style.setProperty('--rx', String((-y * 7).toFixed(2))); h.style.setProperty('--ry', String((x * 9).toFixed(2))); }
      });
    };
    h.addEventListener('pointermove', bouger);
    return () => { h.removeEventListener('pointermove', bouger); if (raf) window.cancelAnimationFrame(raf); };
  }, [fige, c.fxFlottant, c.fxInclinaison]);

  // Cartes de services en 3D
  const incliner = (e: React.PointerEvent<HTMLElement>) => {
    if (fige || !c.fxCartes3d || e.pointerType === 'touch') return;
    const el = e.currentTarget; const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5; const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty('--tx', String((x * 12).toFixed(2))); el.style.setProperty('--ty', String((-y * 12).toFixed(2)));
  };
  const redresser = (e: React.PointerEvent<HTMLElement>) => { e.currentTarget.style.setProperty('--tx', '0'); e.currentTarget.style.setProperty('--ty', '0'); };

  // ── Données affichées ──
  const services = c.services.filter(x => x.titre);
  const forfaits = c.forfaits.filter(x => x.nom);
  const echeances = c.echeances.filter(x => x.titre);
  const profils = c.profils.filter(x => x.nom && lignes(x.docs, 14).length > 0);
  const equipe = c.equipe.filter(x => x.nom);
  const avis = c.avis.filter(a => a.citation && a.nom);
  const faq = c.faq.filter(f => f.question);
  const chiffres = c.chiffres.filter(x => x.valeur || x.nom);
  const bandeau = lignes(c.bandeau, 8, 40);
  const horaires = lignes(c.horaires, 8, 60);
  const liens = c.liens.map(l => ({ nom: l.nom.trim(), url: lienWeb(l.url) })).filter(l => l.nom && l.url);
  const adresse = c.adresse.trim();

  const voir: Record<SectionCp, boolean> = {
    services: c.sections.services && services.length > 0,
    forfaits: c.sections.forfaits && forfaits.length > 0,
    echeances: c.sections.echeances && echeances.length > 0,
    documents: c.sections.documents && profils.length > 0,
    equipe: c.sections.equipe && equipe.length > 0,
    avis: c.sections.avis && avis.length > 0,
    faq: c.sections.faq && faq.length > 0,
    contact: c.sections.contact,
  };
  const ORDRE: [SectionCp, string][] = [
    ['services', 'Services'], ['forfaits', 'Forfaits'], ['echeances', 'Échéances'], ['documents', 'Documents'], ['equipe', 'Équipe'], ['avis', 'Avis'], ['faq', 'FAQ'], ['contact', 'Contact'],
  ];
  const menu = ORDRE.filter(([id]) => voir[id]);
  const aReservation = !!(reservationActive && siteId);
  const allerRdv = () => aller(aReservation ? 'cp-reserver' : voir.contact ? 'contact' : 'services');

  // Onglet du menu actif selon la section visible
  const [actif, setActif] = useState('accueil');
  const menuIds = menu.map(m => m[0]).join(',');
  useEffect(() => {
    const el = racine.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const o = new IntersectionObserver(es => { es.forEach(e => { if (e.isIntersecting) setActif(String((e.target as HTMLElement).getAttribute('data-ancre'))); }); }, { rootMargin: '-45% 0px -50% 0px' });
    Array.prototype.forEach.call(el.querySelectorAll('[data-ancre]'), (n: Element) => o.observe(n));
    return () => o.disconnect();
  }, [racine, menuIds]);

  const themeAddon = { primary: menthe, primaryText: texteSur(menthe), bg: creme, cardBg: '#ffffff', border: bord, text: marine, textDim: doux, fontTitre: TITRE, fontTexte: SANS };

  const [forfaitChoisi, setForfaitChoisi] = useState('');
  const choisirForfait = (nom: string) => { setForfaitChoisi(nom); aller(voir.contact ? 'contact' : aReservation ? 'cp-reserver' : 'forfaits'); };
  const [profil, setProfil] = useState(0);
  const profilActif = profils[Math.min(profil, Math.max(0, profils.length - 1))];
  const docs = profilActif ? lignes(profilActif.docs, 14, 90) : [];
  const [coches, setCoches] = useState<Record<string, boolean>>({});
  const cle = (i: number) => `${profil}-${i}`;
  const nbCoches = docs.filter((_, i) => coches[cle(i)]).length;

  const aujourdhui = (() => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; })();
  const champsContact = [
    { id: 'nom', type: 'text' as const, label: 'Votre nom', requis: true },
    { id: 'email', type: 'email' as const, label: 'Courriel', requis: true },
    { id: 'telephone', type: 'tel' as const, label: 'Téléphone' },
    { id: 'date', type: 'date' as const, label: 'Date souhaitée pour une rencontre', min: aujourdhui },
    ...(c.sujets.length ? [{ id: 'sujet', type: 'select' as const, label: 'Sujet', options: c.sujets }] : []),
    { id: 'message', type: 'textarea' as const, label: 'Votre situation en quelques lignes', requis: true, largeurPleine: true },
  ];
  const composerContact = (form: Record<string, string>) => {
    const l: string[] = [];
    if (forfaitChoisi) l.push(`Forfait souhaité : ${forfaitChoisi}`);
    if (form.sujet) l.push(`Sujet : ${form.sujet}`);
    if (form.date) l.push(`Rencontre souhaitée : ${form.date}`);
    l.push('', form.message || '');
    return { sujet: `Demande — ${forfaitChoisi || form.sujet || 'Rendez-vous'}`.slice(0, 190), message: l.join('\n').slice(0, 4900) };
  };

  // ── WhatsApp ──
  const wa = c.whatsapp.trim();
  const waChiffres = wa.replace(/\D/g, '');
  const lienWhatsapp = !wa ? '' : (/^[+\d\s().-]+$/.test(wa) && waChiffres.length >= 8 && waChiffres.length <= 15)
    ? `https://wa.me/${waChiffres}${c.messageWhatsapp ? `?text=${encodeURIComponent(c.messageWhatsapp)}` : ''}`
    : lienWeb(wa);

  const [faqOuverte, setFaqOuverte] = useState<number>(-1);
  const secPad = mobile ? '64px 16px' : '100px 40px';
  const classeRacine = ['cp', fige ? 'cp-fige' : '', avecRev ? 'cp-avecrev' : ''].filter(Boolean).join(' ');
  const nombreAnime = c.fxCompteur && !fige;

  const bouton = (creux = false, surFonce = true): React.CSSProperties => ({
    fontFamily: TITRE, fontWeight: 600, fontSize: px(mobile ? 14 : 15), letterSpacing: 1.5, textTransform: 'uppercase', cursor: 'pointer', padding: mobile ? '13px 22px' : '14px 28px', borderRadius: 4,
    border: `2px solid ${rose}`, background: creux ? 'transparent' : rose, color: creux ? (surFonce ? surMarine : marine) : texteSur(rose), display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 10, textDecoration: 'none', lineHeight: 1.15,
    boxShadow: creux ? 'none' : `0 5px 0 ${melange(rose, '#000000', 0.25)}`,
  });
  const titreSection = (surtitre: string, t: string, intro: string, fonce: boolean) => (
    <div className="cp-rev" style={{ marginBottom: mobile ? 30 : 48, maxWidth: 800, marginLeft: 'auto', marginRight: 'auto', textAlign: 'center' }}>
      <p style={{ margin: 0, display: 'inline-block', background: jaune, color: marine, fontSize: 13, fontWeight: 600, letterSpacing: 3, textTransform: 'uppercase', padding: '5px 14px', transform: 'rotate(-2deg)', clipPath: papier(5, 8) }}>{surtitre}</p>
      <h2 style={{ margin: '16px 0 0', fontFamily: TITRE, fontWeight: 600, fontSize: px(mobile ? 34 : 52), lineHeight: 1.1, color: fonce ? '#ffffff' : marine, overflowWrap: 'anywhere' }}>{t}</h2>
      {intro && <p style={{ margin: '14px 0 0', fontSize: mobile ? 16 : 18, lineHeight: 1.7, color: fonce ? 'rgba(255,255,255,.82)' : doux, fontWeight: 300 }}>{intro}</p>}
    </div>
  );
  const carte = (extra: React.CSSProperties = {}): React.CSSProperties => ({ background: '#ffffff', border: `1px solid ${bord}`, color: marine, borderRadius: 10, boxShadow: '0 18px 36px -22px rgba(0,0,0,.45)', ...extra });
  const etoiles = (n: number) => <span aria-label={`${n} étoiles sur 5`} style={{ color: jaune, letterSpacing: 2, fontSize: 19, textShadow: `0 0 1px ${marine}` }}>{'★'.repeat(n)}<span style={{ opacity: 0.3 }}>{'★'.repeat(5 - n)}</span></span>;
  const croix = (t: number, col: string, extra: React.CSSProperties = {}) => (
    <svg viewBox="0 0 20 20" width={t} height={t} aria-hidden="true" style={extra}><path d="M3 3 L17 17 M17 3 L3 17" stroke={col} strokeWidth="4" strokeLinecap="round" /></svg>
  );

  const iconeSiteLogo = (
    <span aria-hidden="true" style={{ width: mobile ? 28 : 32, height: mobile ? 28 : 32, borderRadius: '50%', background: '#ffffff', display: 'inline-block', flexShrink: 0, boxShadow: `inset -4px -4px 0 ${rgba(menthe, 0.5)}` }} />
  );

  // Fond de section en alternance
  const fondSection = (i: number): { fond: string; fonce: boolean } => {
    const sequence = [{ fond: creme, fonce: false }, { fond: menthe, fonce: true }, { fond: marine, fonce: true }];
    return sequence[i % 3];
  };
  const rang = (id: SectionCp) => menu.map(m => m[0]).indexOf(id);

  // ── Calculatrice du modèle (décorative) ──
  const calculatrice = (
    <div aria-hidden="true" className="cp-calc" style={{ position: 'absolute', left: mobile ? -6 : -34, bottom: mobile ? -22 : -26, width: mobile ? 118 : 150, background: marineProf, borderRadius: 14, padding: mobile ? 8 : 10, boxShadow: '0 20px 34px -12px rgba(0,0,0,.65)', border: `2px solid ${rgba('#ffffff', 0.15)}`, transform: 'rotate(-6deg)', zIndex: 4 }}>
      <div style={{ background: melange(menthe, '#ffffff', 0.7), color: marine, borderRadius: 6, padding: '6px 8px', textAlign: 'right', fontWeight: 600, fontSize: mobile ? 14 : 17, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap', overflow: 'hidden', lineHeight: 1.1 }}>
        <Compte valeur={c.calcTotal} actif={nombreAnime && c.fxCalculatrice} />
        <div style={{ fontSize: 9, fontWeight: 400, opacity: 0.7, letterSpacing: 1, textTransform: 'uppercase', marginTop: 2, overflow: 'hidden', textOverflow: 'ellipsis' }}>{c.calcLegende}</div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 4, marginTop: 7 }}>
        {Array.from({ length: 12 }).map((_, i) => (
          <i key={i} className={!fige && c.fxCalculatrice ? 'cp-touche' : undefined} style={{ display: 'block', height: mobile ? 10 : 13, borderRadius: 3, background: i % 4 === 3 ? rose : rgba('#ffffff', 0.85), animationDelay: `${i * 0.22}s` }} />
        ))}
      </div>
    </div>
  );

  const nomLignes = c.nom.trim();

  return (
    <div ref={racine} className={classeRacine}
      style={{ position: 'relative', fontFamily: TITRE, color: marine, background: creme, overflowX: 'clip', overflowWrap: 'break-word', minHeight: isPreview ? 700 : '100vh' } as React.CSSProperties}>
      <link rel="stylesheet" href={`https://fonts.googleapis.com/css2?family=${police.lien}&display=swap`} />
      <style>{`
        .cp *, .cp *::before, .cp *::after { box-sizing: border-box; }
        .cp a { color: inherit; }
        .cp button:focus-visible, .cp a:focus-visible, .cp input:focus-visible, .cp [role="button"]:focus-visible { outline: 3px solid ${jaune}; outline-offset: 3px; }
        .cp.cp-avecrev .cp-rev { opacity: 0; transform: translateY(26px); }
        .cp.cp-avecrev .cp-rev.cp-vu { opacity: 1; transform: none; transition: opacity .8s ease var(--d, 0s), transform .9s cubic-bezier(.2,.8,.2,1) var(--d, 0s); }
        .cp .cp-bouton { transition: transform .15s, box-shadow .15s, filter .15s; }
        .cp .cp-bouton:hover { transform: translateY(-3px); filter: brightness(1.08); }
        .cp .cp-bouton:active { transform: translateY(3px); }
        .cp .cp-lien:hover { color: ${jaune}; }
        .cp .cp-flot { animation: cp-flot 7s ease-in-out infinite; }
        @keyframes cp-flot { 0%, 100% { transform: translateY(0) rotate(0deg); } 50% { transform: translateY(-14px) rotate(6deg); } }
        .cp .cp-tourne { animation: cp-tourne 24s linear infinite; }
        @keyframes cp-tourne { to { transform: rotate(360deg); } }
        .cp .cp-touche { animation: cp-touche 3.6s ease-in-out infinite; }
        @keyframes cp-touche { 0%, 70%, 100% { background: #ffffff; transform: none; } 80% { background: ${jaune}; transform: translateY(2px) scale(.94); } }
        .cp .cp-papier { transition: transform .35s cubic-bezier(.3,.8,.3,1); }
        .cp .cp-papier:hover { transform: translateY(-8px) rotate(var(--r2, 0deg)) !important; }
        .cp .cp-3d { transform: perspective(900px) rotateX(calc(var(--ty, 0) * 1deg)) rotateY(calc(var(--tx, 0) * 1deg)); transition: transform .25s ease-out, box-shadow .25s; }
        .cp .cp-3d:hover { box-shadow: 0 28px 44px -18px rgba(0,0,0,.55); }
        .cp .cp-photo { transform: perspective(1000px) rotate(2deg) rotateX(calc(var(--rx, 0) * 1deg)) rotateY(calc(var(--ry, 0) * 1deg)); transition: transform .35s ease-out; }
        .cp .cp-px1 { transform: translate(calc(var(--mx, 0) * -34px), calc(var(--my, 0) * -28px)); transition: transform .5s ease-out; }
        .cp .cp-px2 { transform: translate(calc(var(--mx, 0) * 26px), calc(var(--my, 0) * 22px)); transition: transform .5s ease-out; }
        .cp .cp-surligne { background: linear-gradient(transparent 62%, ${rgba(jaune, 0.85)} 62%) no-repeat; background-size: 0% 100%; animation: cp-surligne 1.2s .5s ease forwards; }
        @keyframes cp-surligne { to { background-size: 100% 100%; } }
        .cp .cp-marq { display: flex; width: max-content; animation: cp-defile 38s linear infinite; }
        @keyframes cp-defile { to { transform: translateX(-50%); } }
        .cp .cp-entre { animation: cp-entre .5s ease both; }
        @keyframes cp-entre { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
        .cp .cp-pouls { animation: cp-pouls 2.4s ease-in-out infinite; }
        @keyframes cp-pouls { 0%, 100% { box-shadow: 0 0 0 0 ${rgba(rose, 0.55)}; } 50% { box-shadow: 0 0 0 14px ${rgba(rose, 0)}; } }
        .cp .cp-faq-q { width: 100%; text-align: left; background: none; border: none; cursor: pointer; display: flex; justify-content: space-between; align-items: center; gap: 16px; padding: 20px 0; font-family: ${TITRE}; font-weight: 600; color: ${marine}; font-size: ${px(mobile ? 17 : 20)}px; }
        .cp .cp-plus { transition: transform .3s; flex-shrink: 0; width: 32px; height: 32px; border-radius: 50%; background: ${jaune}; color: ${marine}; display: inline-flex; align-items: center; justify-content: center; font-size: 22px; line-height: 1; }
        .cp input[type="checkbox"].cp-case { appearance: none; -webkit-appearance: none; width: 24px; height: 24px; border: 2px solid ${menthe}; border-radius: 6px; background: #ffffff; cursor: pointer; flex-shrink: 0; position: relative; margin: 0; transition: background .15s; }
        .cp input[type="checkbox"].cp-case:checked { background: ${menthe}; }
        .cp input[type="checkbox"].cp-case:checked::after { content: '✓'; position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; color: ${texteSur(menthe)}; font-size: 15px; font-weight: 700; }
        .cp.cp-fige *, .cp.cp-fige *::before, .cp.cp-fige *::after { animation: none !important; }
        .cp.cp-fige .cp-3d, .cp.cp-fige .cp-photo, .cp.cp-fige .cp-px1, .cp.cp-fige .cp-px2, .cp.cp-fige .cp-papier { transition: none !important; }
        .cp.cp-fige .cp-surligne { background-size: 100% 100%; }
        .cp.cp-fige .cp-rev { opacity: 1 !important; transform: none !important; }
        .cp.cp-fige .cp-marq { width: auto; flex-wrap: wrap; justify-content: center; }
        .cp.cp-fige .cp-marq .cp-copie { display: none; }
        @media (prefers-reduced-motion: reduce) {
          .cp *, .cp *::before, .cp *::after { animation: none !important; transition: none !important; }
          .cp .cp-rev { opacity: 1 !important; transform: none !important; }
          .cp .cp-surligne { background-size: 100% 100%; }
        }
      `}</style>

      {/* ── MENU ── */}
      <nav aria-label="Menu principal" style={{ position: isPreview ? 'sticky' : 'fixed', top: 0, left: 0, right: 0, zIndex: 40, background: rgba(marineProf, 0.94), backdropFilter: 'blur(10px)', WebkitBackdropFilter: 'blur(10px)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14, maxWidth: 1400, margin: '0 auto', minHeight: mobile ? 62 : 78, padding: mobile ? '0 14px' : '0 40px' }}>
          <button type="button" onClick={() => { setMenuOuvert(false); racine.current?.scrollIntoView({ behavior: fige ? 'auto' : 'smooth', block: 'start' }); }}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ffffff', fontFamily: TITRE, padding: 0, display: 'flex', alignItems: 'center', gap: 12, minWidth: 0, textAlign: 'left' }}>
            {iconeSiteLogo}
            <span style={{ fontWeight: 600, fontSize: px(mobile ? 17 : 22), letterSpacing: 1, textTransform: 'uppercase', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{nomLignes}</span>
          </button>
          {!navCompact && (
            <div style={{ display: 'flex', alignItems: 'center', gap: largeur < 1250 ? 6 : 14, flexWrap: 'nowrap' }}>
              {menu.map(([id, nom]) => (
                <button key={id} type="button" onClick={() => aller(id)} aria-current={actif === id ? 'true' : undefined}
                  style={{ background: actif === id ? jaune : 'transparent', color: actif === id ? marine : '#ffffff', border: 'none', borderRadius: 999, cursor: 'pointer', fontFamily: TITRE, fontWeight: 600, fontSize: 14.5, letterSpacing: 1, textTransform: 'uppercase', padding: '8px 16px', transition: 'background .2s, color .2s', whiteSpace: 'nowrap' }}>{nom}</button>
              ))}
            </div>
          )}
          {navCompact && (
            <button type="button" aria-label={menuOuvert ? 'Fermer le menu' : 'Ouvrir le menu'} aria-expanded={menuOuvert} onClick={() => setMenuOuvert(o => !o)}
              style={{ background: 'none', border: `2px solid ${jaune}`, borderRadius: 8, width: 46, height: 42, cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 5, flexShrink: 0 }}>
              {[0, 1, 2].map(i => <span key={i} style={{ display: 'block', width: 20, height: 2.5, background: jaune, borderRadius: 2 }} />)}
            </button>
          )}
        </div>
        {navCompact && menuOuvert && (
          <div style={{ background: marineProf, borderTop: `1px solid ${rgba('#ffffff', 0.15)}`, padding: '8px 16px 18px', display: 'flex', flexDirection: 'column', maxHeight: '72vh', overflowY: 'auto' }}>
            {menu.map(([id, nom]) => (
              <button key={id} type="button" onClick={() => aller(id)}
                style={{ textAlign: 'left', background: 'none', border: 'none', borderBottom: `1px solid ${rgba('#ffffff', 0.12)}`, cursor: 'pointer', color: actif === id ? jaune : '#ffffff', fontFamily: TITRE, fontWeight: 600, letterSpacing: 1, textTransform: 'uppercase', fontSize: 16, padding: '14px 4px' }}>{nom}</button>
            ))}
            <button type="button" className="cp-bouton" onClick={() => { setMenuOuvert(false); allerRdv(); }} style={{ ...bouton(), marginTop: 14 }}>{c.boutonSecondaire || 'Nous contacter'}</button>
          </div>
        )}
      </nav>
      {!isPreview && <div style={{ height: mobile ? 62 : 78, background: marineProf }} />}

      {/* ── ACCUEIL ── */}
      <header ref={accueil} data-ancre="accueil" style={{ position: 'relative', overflow: 'hidden', background: marine, padding: mobile ? '44px 16px 80px' : '70px 40px 110px' } as React.CSSProperties}>
        {/* bande bleu-vert en diagonale, derrière le titre */}
        <div aria-hidden="true" style={{ position: 'absolute', left: mobile ? '-8%' : 0, top: mobile ? '2%' : '17%', width: mobile ? '116%' : '64%', height: mobile ? '52%' : '62%', background: menthe, clipPath: papier(3, 16), transform: mobile ? 'rotate(-3deg)' : 'rotate(-3.5deg)', transformOrigin: 'left center' }} />
        <div className="cp-px2" aria-hidden="true" style={{ position: 'absolute', left: mobile ? 12 : 40, top: mobile ? 14 : 34 }}><Points colonnes={mobile ? 4 : 7} lignes={mobile ? 4 : 4} couleur="#ffffff" /></div>
        <div className="cp-px1" aria-hidden="true" style={{ position: 'absolute', right: mobile ? -30 : -20, top: mobile ? -40 : -50 }}><Anneau taille={mobile ? 120 : 190} epaisseur={mobile ? 20 : 30} couleur="#ffffff" className={fige || !c.fxFlottant ? undefined : 'cp-flot'} /></div>
        <div className="cp-px1" aria-hidden="true" style={{ position: 'absolute', left: '40%', top: '30%', display: mobile ? 'none' : 'block' }}><Anneau taille={mobile ? 38 : 54} epaisseur={6} couleur={rose} className={fige || !c.fxFlottant ? undefined : 'cp-flot'} style={{ animationDelay: '-2s' }} /></div>
        <div className="cp-px2" aria-hidden="true" style={{ position: 'absolute', right: mobile ? '6%' : '3%', bottom: mobile ? 18 : -62 }}><Anneau taille={mobile ? 90 : 170} epaisseur={mobile ? 16 : 28} couleur={jaune} className={fige || !c.fxFlottant ? undefined : 'cp-flot'} style={{ animationDelay: '-4s' }} /></div>
        <div className="cp-px2" aria-hidden="true" style={{ position: 'absolute', left: '47%', top: mobile ? '56%' : '70%', display: mobile ? 'none' : 'block' }}><Points colonnes={5} lignes={4} couleur={melange(marine, '#ffffff', 0.55)} /></div>
        <span aria-hidden="true" className="cp-papier" style={{ position: 'absolute', left: mobile ? -10 : 28, bottom: mobile ? 8 : 6, width: mobile ? 120 : 230, height: mobile ? 80 : 130, background: rose, clipPath: papier(9, 10), transform: 'rotate(-3deg)', display: 'block', ['--r2' as any]: '-6deg', overflow: 'hidden', zIndex: 1 }}>
          {c.photoPapier && <img src={c.photoPapier} alt="" loading="lazy" style={{ position: 'absolute', inset: '8% 6%', width: '88%', height: '84%', objectFit: 'cover', display: 'block', opacity: 0.92, clipPath: papier(2, 8) }} />}
        </span>
        <div style={{ position: 'absolute', left: mobile ? 22 : 'auto', right: mobile ? 'auto' : '48%', bottom: mobile ? 6 : 16, zIndex: 3 }}>{croix(mobile ? 22 : 30, '#ffffff')}</div>

        <div style={{ position: 'relative', zIndex: 2, maxWidth: 1250, margin: '0 auto', display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'minmax(0, 1.05fr) minmax(0, 1fr)', gap: mobile ? 44 : 56, alignItems: 'center' }}>
          <div style={{ color: '#ffffff', minWidth: 0, paddingTop: mobile ? 26 : 30, paddingBottom: mobile ? 0 : 60 }}>
            <p style={{ margin: 0, fontSize: mobile ? 12.5 : 14, fontWeight: 600, letterSpacing: 3, textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: 12 }}><Vague couleur="#ffffff" largeur={46} />{c.surtitre}</p>
            <h1 style={{ margin: '16px 0 0', fontFamily: TITRE, fontWeight: 600, fontSize: px(Math.round(Math.max(36, Math.min(70, Math.min(largeur, 1300) * (mobile ? 0.105 : 0.047))))), lineHeight: 1.08, overflowWrap: 'anywhere', textShadow: `0 3px 0 ${rgba(marine, 0.35)}` }}>
              <span className="cp-surligne">{c.titre}</span>
            </h1>
            {c.intro && <p style={{ margin: '20px 0 0', maxWidth: 520, fontSize: mobile ? 15.5 : 17.5, lineHeight: 1.7, fontWeight: 400 }}>{c.intro}</p>}
            <div style={{ marginTop: 28, display: 'flex', gap: 14, flexWrap: 'wrap' }}>
              {c.boutonPrincipal && <button type="button" className="cp-bouton" style={bouton()} onClick={() => aller(voir.services ? 'services' : voir.contact ? 'contact' : 'accueil')}>{c.boutonPrincipal}</button>}
              {c.boutonSecondaire && <button type="button" className="cp-bouton" style={{ ...bouton(true), background: marine }} onClick={allerRdv}>{c.boutonSecondaire}</button>}
            </div>
          </div>
          <div style={{ position: 'relative', minWidth: 0, paddingBottom: mobile ? 16 : 0 }}>
            <div className="cp-photo" style={{ position: 'relative', background: '#ffffff', padding: mobile ? 8 : 12, borderRadius: 18, boxShadow: '0 30px 60px -24px rgba(0,0,0,.7)' }}>
              <div style={{ position: 'relative', height: mobile ? 250 : 420, borderRadius: 10, overflow: 'hidden', background: `linear-gradient(135deg, ${menthe}, ${marine})` }}>
                {c.photoAccueil
                  ? <img src={c.photoAccueil} alt="" loading="eager" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                  : <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80 }} aria-hidden="true">📊</div>}
                <span aria-hidden="true" style={{ position: 'absolute', left: '50%', bottom: 12, transform: 'translateX(-50%)', display: 'flex', gap: 8 }}>
                  {[0, 1, 2].map(i => <i key={i} style={{ width: 8, height: 8, borderRadius: '50%', background: i === 0 ? '#ffffff' : rgba('#ffffff', 0.55), display: 'block' }} />)}
                </span>
              </div>
              {c.etiquette && (
                <span className="cp-papier" style={{ position: 'absolute', left: mobile ? 14 : 26, top: mobile ? -16 : -22, background: menthe, color: texteSur(menthe), fontWeight: 600, fontSize: px(mobile ? 14 : 20), padding: mobile ? '8px 18px' : '10px 26px', clipPath: papier(12, 8), transform: 'rotate(-2deg)', boxShadow: '0 8px 20px rgba(0,0,0,.3)', display: 'block', ['--r2' as any]: '1deg', maxWidth: '82%' }}>{c.etiquette}</span>
              )}
              {(c.pastilleHaut || c.pastilleBas) && (
                <span className={fige ? undefined : 'cp-pouls'} style={{ position: 'absolute', right: mobile ? -10 : -26, bottom: mobile ? 26 : 42, width: mobile ? 92 : 128, height: mobile ? 92 : 128, borderRadius: '50%', background: rose, color: texteSur(rose), display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontWeight: 600, lineHeight: 1.05, transform: 'rotate(-8deg)', boxShadow: '0 12px 26px rgba(0,0,0,.4)' }}>
                  <span style={{ fontSize: px(mobile ? 12 : 15) }}>{c.pastilleHaut}</span>
                  <span style={{ fontSize: px(mobile ? 20 : 29) }}>{c.pastilleBas}</span>
                </span>
              )}
              {calculatrice}
            </div>
          </div>
        </div>
      </header>

      {/* ── BANDEAU DÉFILANT ── */}
      {c.fxBandeau && bandeau.length > 0 && (
        <div aria-hidden="true" style={{ background: jaune, overflow: 'hidden' }}>
          <div className="cp-marq" style={{ padding: '14px 0', color: marine, fontWeight: 600, fontSize: px(mobile ? 16 : 20), letterSpacing: 1.5, textTransform: 'uppercase' }}>
            {[0, 1].map(copie => (
              <div key={copie} className={copie ? 'cp-copie' : undefined} style={{ display: 'flex', flexShrink: 0 }}>
                {bandeau.concat(bandeau).map((t, i) => <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: 22, paddingRight: 22, whiteSpace: 'nowrap' }}>{t}{croix(14, marine)}</span>)}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── CHIFFRES ── */}
      {chiffres.length > 0 && (
        <div style={{ background: creme, padding: mobile ? '50px 16px 8px' : '80px 40px 12px' }}>
          <div style={{ maxWidth: 1200, margin: '0 auto', display: 'grid', gridTemplateColumns: mobile ? 'repeat(2, minmax(0, 1fr))' : `repeat(${chiffres.length}, minmax(0, 1fr))`, gap: mobile ? 22 : 26 }}>
            {chiffres.map((x, i) => (
              <div key={i} className="cp-rev" style={{ textAlign: 'center', minWidth: 0 }}>
                <p style={{ margin: 0, fontWeight: 600, fontSize: px(mobile ? 38 : 58), lineHeight: 1.05, color: [menthe, rose, marine, menthe][i % 4], fontVariantNumeric: 'tabular-nums' }}><Compte valeur={x.valeur} actif={nombreAnime} /></p>
                <p style={{ margin: '8px 0 0', fontSize: mobile ? 14 : 16, color: doux, fontWeight: 400 }}>{x.nom}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── SERVICES ── */}
      {voir.services && (() => { const f = fondSection(0); return (
        <section data-ancre="services" style={{ background: f.fond, padding: secPad }}>
          <div style={{ maxWidth: 1250, margin: '0 auto' }}>
            {titreSection('Services', c.titreServices, c.texteServices, f.fonce)}
            <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'repeat(auto-fit, minmax(300px, 1fr))', gap: mobile ? 20 : 28 }}>
              {services.map((s, i) => {
                const accent = [menthe, rose, jaune][i % 3];
                return (
                  <article key={i} className="cp-rev cp-3d" onPointerMove={incliner} onPointerLeave={redresser}
                    style={{ ...carte({ padding: mobile ? '26px 22px' : '34px 30px', minWidth: 0, position: 'relative', overflow: 'hidden' }) }}>
                    <span aria-hidden="true" style={{ position: 'absolute', right: -26, top: -26, width: 96, height: 96, borderRadius: '50%', background: rgba(accent, 0.35) }} />
                    {s.emoji && <div aria-hidden="true" style={{ position: 'relative', width: 62, height: 62, borderRadius: '50%', background: accent, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30, boxShadow: `0 5px 0 ${rgba(marine, 0.25)}` }}>{s.emoji}</div>}
                    <h3 style={{ margin: '18px 0 0', fontWeight: 600, fontSize: px(23), position: 'relative' }}>{s.titre}</h3>
                    {s.texte && <p style={{ margin: '8px 0 0', fontSize: 16, lineHeight: 1.65, color: doux, fontWeight: 400, position: 'relative' }}>{s.texte}</p>}
                    {s.prix && <p style={{ margin: '16px 0 0', display: 'inline-block', background: jaune, color: marine, fontWeight: 600, fontSize: 14, padding: '5px 14px', clipPath: papier(i + 20, 7), position: 'relative' }}>{s.prix}</p>}
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      ); })()}

      {/* ── FORFAITS ── */}
      {voir.forfaits && (
        <section data-ancre="forfaits" style={{ background: menthe, padding: secPad, position: 'relative', overflow: 'hidden' }}>
          <div className="cp-px2" aria-hidden="true" style={{ position: 'absolute', right: 30, top: 30 }}><Points colonnes={6} lignes={5} couleur="#ffffff" /></div>
          <div style={{ maxWidth: 1200, margin: '0 auto', position: 'relative' }}>
            {titreSection('Forfaits', c.titreForfaits, c.texteForfaits, true)}
            <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : `repeat(${Math.min(forfaits.length, 3)}, minmax(0, 1fr))`, gap: mobile ? 26 : 30, alignItems: 'stretch' }}>
              {forfaits.map((f, i) => {
                const vedette = !!f.badge;
                return (
                  <article key={i} className="cp-rev cp-3d" onPointerMove={incliner} onPointerLeave={redresser}
                    style={{ ...carte({ padding: mobile ? '30px 22px 24px' : '40px 30px 32px', display: 'flex', flexDirection: 'column', minWidth: 0, position: 'relative', background: vedette ? marine : '#ffffff', color: vedette ? '#ffffff' : marine, border: vedette ? `3px solid ${jaune}` : `1px solid ${bord}`, marginTop: vedette && !mobile ? -14 : 0 }) }}>
                    {f.badge && <span style={{ position: 'absolute', top: -16, left: '50%', transform: 'translateX(-50%) rotate(-2deg)', background: rose, color: texteSur(rose), fontWeight: 600, fontSize: 13, letterSpacing: 1.5, textTransform: 'uppercase', padding: '7px 22px', clipPath: papier(30 + i, 8), whiteSpace: 'nowrap' }}>{f.badge}</span>}
                    <h3 style={{ margin: 0, fontWeight: 600, fontSize: px(26) }}>{f.nom}</h3>
                    {f.pour && <p style={{ margin: '4px 0 0', fontSize: 15, opacity: 0.8 }}>{f.pour}</p>}
                    <p style={{ margin: '18px 0 0', lineHeight: 1 }}>
                      {f.prix > 0 ? <><strong style={{ fontWeight: 600, fontSize: px(52), color: vedette ? jaune : rose }}>{argent(f.prix, c.devise)}</strong>{f.unite && <span style={{ fontSize: 15, opacity: 0.8 }}> {f.unite}</span>}</> : <strong style={{ fontWeight: 600, fontSize: px(30), color: rose }}>Sur demande</strong>}
                    </p>
                    <ul style={{ listStyle: 'none', margin: '22px 0 24px', padding: 0, display: 'grid', gap: 10, fontSize: 16 }}>
                      {lignes(f.inclus, 8, 70).map((l, k) => <li key={k} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}><span aria-hidden="true" style={{ color: vedette ? jaune : menthe, fontWeight: 700 }}>✓</span>{l}</li>)}
                    </ul>
                    <button type="button" className="cp-bouton" onClick={() => choisirForfait(f.nom)} style={{ ...bouton(!vedette, vedette), marginTop: 'auto', color: vedette ? texteSur(rose) : marine, background: vedette ? rose : 'transparent', width: '100%' }}>{c.boutonForfait || 'Choisir'}</button>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ── ÉCHÉANCES ── */}
      {voir.echeances && (
        <section data-ancre="echeances" style={{ background: marine, padding: secPad, position: 'relative', overflow: 'hidden' }}>
          <div className="cp-px1" aria-hidden="true" style={{ position: 'absolute', left: -50, bottom: -50 }}><Anneau taille={200} epaisseur={26} couleur={rgba(jaune, 0.9)} className={fige ? undefined : 'cp-flot'} /></div>
          <div style={{ maxWidth: 980, margin: '0 auto', position: 'relative' }}>
            {titreSection('Échéances', c.titreEcheances, c.texteEcheances, true)}
            <div style={{ display: 'grid', gap: 16 }}>
              {echeances.map((e, i) => {
                const p = e.date ? e.date.split('-').map(Number) : null;
                const d = p ? new Date(p[0], p[1] - 1, p[2], 23, 59, 59) : null;
                const jours = d && isFinite(d.getTime()) ? Math.ceil((d.getTime() - Date.now()) / 86400000) : null;
                const bientot = jours !== null && jours >= 0 && jours <= 30;
                const dateTexte = d && isFinite(d.getTime()) ? d.toLocaleDateString('fr-CA', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
                return (
                  <div key={i} className="cp-rev" style={{ ...carte({ display: 'flex', alignItems: 'center', gap: mobile ? 14 : 24, padding: mobile ? '16px 14px' : '20px 26px', flexWrap: mobile ? 'wrap' : 'nowrap' }) }}>
                    <div aria-hidden="true" className={bientot && !fige ? 'cp-pouls' : undefined} style={{ width: mobile ? 56 : 70, height: mobile ? 56 : 70, borderRadius: '50%', background: bientot ? rose : jaune, color: marine, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600, fontSize: mobile ? 22 : 28, flexShrink: 0, transform: 'rotate(-6deg)' }}>{d && isFinite(d.getTime()) ? d.getDate() : '?'}</div>
                    <div style={{ flex: 1, minWidth: 160 }}>
                      <h3 style={{ margin: 0, fontWeight: 600, fontSize: px(mobile ? 18 : 22) }}>{e.titre}</h3>
                      <p style={{ margin: '4px 0 0', fontSize: 15, color: doux }}>{dateTexte ? `${dateTexte}${e.note ? ' — ' : ''}` : ''}{e.note}</p>
                    </div>
                    {jours !== null && (
                      <span style={{ background: jours < 0 ? rgba(marine, 0.12) : bientot ? rose : menthe, color: jours < 0 ? marine : texteSur(bientot ? rose : menthe), fontWeight: 600, fontSize: 14, padding: '7px 16px', borderRadius: 999, whiteSpace: 'nowrap' }}>
                        {jours < 0 ? 'Échéance passée' : jours === 0 ? 'Aujourd’hui' : jours === 1 ? 'Demain' : `Dans ${jours} jours`}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ── DOCUMENTS À APPORTER ── */}
      {voir.documents && profilActif && (
        <section data-ancre="documents" style={{ background: creme, padding: secPad }}>
          <div style={{ maxWidth: 940, margin: '0 auto' }}>
            {titreSection('Préparer', c.titreDocuments, c.texteDocuments, false)}
            <div className="cp-rev" role="tablist" aria-label="Votre profil" style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center', marginBottom: 22 }}>
              {profils.map((p, i) => {
                const a = i === Math.min(profil, profils.length - 1);
                return (
                  <button key={i} type="button" role="tab" aria-selected={a} onClick={() => setProfil(i)}
                    style={{ fontFamily: TITRE, fontWeight: 600, fontSize: 15, padding: '10px 20px', cursor: 'pointer', borderRadius: 999, border: `2px solid ${menthe}`, background: a ? menthe : 'transparent', color: a ? texteSur(menthe) : marine, transition: 'all .15s' }}>{p.emoji ? `${p.emoji} ` : ''}{p.nom}</button>
                );
              })}
            </div>
            <div key={profil} className={fige ? undefined : 'cp-entre'} style={{ ...carte({ padding: mobile ? '20px 16px' : '30px 34px' }) }}>
              <p style={{ margin: '0 0 12px', fontWeight: 600, color: rose, fontSize: 15 }}>{nbCoches} / {docs.length} prêt{nbCoches > 1 ? 's' : ''}</p>
              <div style={{ height: 8, background: rgba(marine, 0.1), borderRadius: 4, marginBottom: 12, overflow: 'hidden' }}><div style={{ height: '100%', width: `${docs.length ? (nbCoches / docs.length) * 100 : 0}%`, background: menthe, borderRadius: 4, transition: 'width .3s' }} /></div>
              <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
                {docs.map((l, i) => (
                  <li key={i} style={{ borderBottom: i === docs.length - 1 ? 'none' : `1px solid ${bord}` }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '13px 2px', cursor: 'pointer', fontSize: 17, textDecoration: coches[cle(i)] ? 'line-through' : 'none', opacity: coches[cle(i)] ? 0.5 : 1 }}>
                      <input type="checkbox" className="cp-case" checked={!!coches[cle(i)]} onChange={() => setCoches(o => ({ ...o, [cle(i)]: !o[cle(i)] }))} />
                      <span>{l}</span>
                    </label>
                  </li>
                ))}
              </ul>
              {c.noteDocuments.trim() && <p style={{ margin: '16px 0 0', fontSize: 14, color: doux, background: rgba(jaune, 0.35), padding: '10px 14px', borderRadius: 6 }}>{c.noteDocuments}</p>}
            </div>
          </div>
        </section>
      )}

      {/* ── ÉQUIPE ── */}
      {voir.equipe && (
        <section data-ancre="equipe" style={{ background: menthe, padding: secPad }}>
          <div style={{ maxWidth: 1100, margin: '0 auto' }}>
            {titreSection('Équipe', c.titreEquipe, c.texteEquipe, true)}
            <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'repeat(auto-fit, minmax(250px, 1fr))', gap: mobile ? 24 : 32 }}>
              {equipe.map((g, i) => (
                <div key={g.nom + i} className="cp-rev" style={{ ...carte({ padding: mobile ? '24px 20px' : '30px 24px', textAlign: 'center', minWidth: 0 }) }}>
                  <div className="cp-papier" style={{ width: 128, height: 128, margin: '0 auto 16px', background: [rose, jaune, marine][i % 3], clipPath: papier(40 + i, 10), transform: `rotate(${i % 2 ? 3 : -3}deg)`, position: 'relative', ['--r2' as any]: `${i % 2 ? -3 : 3}deg` }}>
                    <div style={{ position: 'absolute', inset: 7, clipPath: papier(50 + i, 9), background: `linear-gradient(135deg, ${menthe}, ${marine})`, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                      {g.photo
                        ? <img src={g.photo} alt="" loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                        : <span aria-hidden="true" style={{ fontWeight: 600, fontSize: 48, color: '#ffffff' }}>{g.nom.trim().charAt(0).toUpperCase()}</span>}
                    </div>
                  </div>
                  <h3 style={{ margin: 0, fontWeight: 600, fontSize: px(22) }}>{g.nom}</h3>
                  {g.role && <p style={{ margin: '6px 0 0', color: rose, fontWeight: 600, fontSize: 13.5, letterSpacing: 1.5, textTransform: 'uppercase' }}>{g.role}</p>}
                  {g.texte && <p style={{ margin: '12px 0 0', fontSize: 15.5, lineHeight: 1.65, color: doux }}>{g.texte}</p>}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── AVIS ── */}
      {voir.avis && (
        <section data-ancre="avis" style={{ background: creme, padding: secPad }}>
          <div style={{ maxWidth: 1250, margin: '0 auto' }}>
            {titreSection('Témoignages', c.titreAvis, c.texteAvis, false)}
            <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'repeat(auto-fit, minmax(300px, 1fr))', gap: mobile ? 20 : 28 }}>
              {avis.map((a, i) => (
                <figure key={i} className="cp-rev" style={{ ...carte({ margin: 0, padding: mobile ? '24px 20px' : '32px 28px', display: 'flex', flexDirection: 'column', minWidth: 0, borderTop: `6px solid ${[menthe, rose, jaune][i % 3]}` }) }}>
                  {etoiles(a.note)}
                  <blockquote style={{ margin: '14px 0 18px', fontSize: px(mobile ? 17 : 19), lineHeight: 1.6 }}>« {a.citation} »</blockquote>
                  <figcaption style={{ marginTop: 'auto', fontSize: 15 }}><strong style={{ fontWeight: 600, fontSize: 17 }}>{a.nom}</strong>{a.detail && <span style={{ color: doux }}> · {a.detail}</span>}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── FAQ ── */}
      {voir.faq && (
        <section data-ancre="faq" style={{ background: marine, padding: secPad }}>
          <div style={{ maxWidth: 880, margin: '0 auto' }}>
            {titreSection('FAQ', c.titreFaq, c.texteFaq, true)}
            <div className="cp-rev" style={{ ...carte({ padding: mobile ? '4px 18px' : '8px 34px' }) }}>
              {faq.map((f, i) => {
                const ouverte = faqOuverte === i;
                return (
                  <div key={i} style={{ borderBottom: i === faq.length - 1 ? 'none' : `1px solid ${bord}` }}>
                    <button type="button" className="cp-faq-q" aria-expanded={ouverte} aria-controls={`cp-faq-${i}`} onClick={() => setFaqOuverte(ouverte ? -1 : i)}>
                      <span>{f.question}</span><span className="cp-plus" aria-hidden="true" style={{ transform: ouverte ? 'rotate(45deg)' : 'none' }}>+</span>
                    </button>
                    {ouverte && f.reponse && <p id={`cp-faq-${i}`} className={fige ? undefined : 'cp-entre'} style={{ margin: '0 0 20px', fontSize: 16.5, lineHeight: 1.7, color: doux }}>{f.reponse}</p>}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ── CONTACT ET HORAIRES ── */}
      {voir.contact && (
        <section data-ancre="contact" style={{ background: menthe, padding: secPad, position: 'relative', overflow: 'hidden' }}>
          <div className="cp-px2" aria-hidden="true" style={{ position: 'absolute', left: 24, top: 24 }}><Points colonnes={6} lignes={5} couleur="#ffffff" /></div>
          <div style={{ maxWidth: 1200, margin: '0 auto', position: 'relative', zIndex: 1 }}>
            {titreSection('Contact', c.titreContact, c.texteContact, true)}
            {forfaitChoisi && (
              <div className="cp-rev" style={{ ...carte({ padding: '12px 18px', marginBottom: 22, display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }) }}>
                <strong style={{ fontWeight: 600 }}>Forfait souhaité :</strong>
                <span style={{ background: jaune, padding: '4px 6px 4px 14px', fontSize: 15, display: 'inline-flex', alignItems: 'center', gap: 6, borderRadius: 999 }}>{forfaitChoisi}
                  <button type="button" onClick={() => setForfaitChoisi('')} aria-label="Retirer le forfait" style={{ background: 'none', border: 'none', cursor: 'pointer', color: marine, fontSize: 16, lineHeight: 1, padding: '0 6px' }}>✕</button>
                </span>
              </div>
            )}
            <div style={{ display: 'grid', gridTemplateColumns: mobile || (horaires.length === 0 && !adresse && !c.telephone) ? 'minmax(0, 1fr)' : 'minmax(0, 1.2fr) minmax(0, 0.8fr)', gap: mobile ? 26 : 40, alignItems: 'start' }}>
              <div className="cp-rev" style={{ ...carte({ padding: mobile ? '22px 18px' : '34px 36px' }) }}>
                <AddonContactVitrine
                  isMobile={mobile}
                  theme={{ ...themeAddon, taille: 'grand' }}
                  data={{
                    titre: '',
                    champs: champsContact,
                    boutonTexte: c.boutonContact,
                    messageSuccesTitre: c.succesTitre,
                    messageSuccesTexte: c.succesTexte,
                    messageSuccesEmoji: '📒',
                    endpoint: '/api/vitrines-contact',
                    vendeurId: vendeurId || 0,
                    templateId: 'vitrine-comptable',
                    composerMessage: composerContact,
                  }}
                />
              </div>
              {(horaires.length > 0 || adresse || c.telephone) && (
                <div className="cp-rev" style={{ ...carte({ padding: mobile ? '22px 18px' : '30px 30px' }) }}>
                  {horaires.length > 0 && (
                    <>
                      <h3 style={{ margin: '0 0 12px', fontWeight: 600, fontSize: px(24) }}>Heures d’ouverture</h3>
                      <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 8, fontSize: 16 }}>{horaires.map((h, i) => <li key={i} style={{ borderBottom: `1px solid ${bord}`, paddingBottom: 8 }}>{h}</li>)}</ul>
                    </>
                  )}
                  {adresse && <p style={{ margin: horaires.length ? '18px 0 0' : 0, lineHeight: 1.6 }}>📍 {adresse}</p>}
                  {c.telephone && <p style={{ margin: '8px 0 0', fontWeight: 600 }}>📞 <a href={lienTel(c.telephone)}>{c.telephone}</a></p>}
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* ── RÉSERVATION ET ABONNEMENT (add-ons) ── */}
      <AddonsReservationVitrine siteId={siteId} reservationActive={reservationActive} abonnementActif={abonnementActif}
        idReservation="cp-reserver" idAbonnement="cp-abonnements" theme={themeAddon} />

      {/* ── PUB SPONSOR (add-on) ── */}
      {pubActive && !!vendeurId && (
        <div style={{ background: creme, padding: '10px 16px 34px' }}>
          <div style={{ maxWidth: 1100, margin: '0 auto', ...carte({ padding: 16 }) }}>
            <AddonPubSponsor theme={themeAddon} data={{ siteId: vendeurId, gestionnaireId: vendeurId, pubActive, categorieSite: 'general', titreLabel: 'Nos partenaires' }} />
          </div>
        </div>
      )}

      {/* ── PIED DE PAGE ── */}
      <footer style={{ background: marineProf, color: '#ffffff', padding: mobile ? '48px 16px 96px' : '64px 40px 90px' }}>
        <div style={{ maxWidth: 1300, margin: '0 auto' }}>
          {!!vendeurId && (
            <div style={{ maxWidth: 900, margin: '0 0 36px' }}>
              <BoutiqueInfolettre gestionnaireId={vendeurId} couleur={rose}
                theme={{ titre: '#ffffff', doux: 'rgba(255,255,255,.78)', bord: 'rgba(255,255,255,.4)', champFond: '#ffffff', champBord: 'rgba(255,255,255,.6)', champTexte: '#111111', boutonTexte: texteSur(rose) }} />
            </div>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr)' : 'minmax(0, 1.2fr) minmax(0, 1fr) minmax(0, 1fr)', gap: mobile ? 26 : 40, alignItems: 'start' }}>
            <div>
              <p style={{ margin: 0, fontWeight: 600, fontSize: px(mobile ? 22 : 26), letterSpacing: 1, textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: 12 }}>{iconeSiteLogo}{c.nom}</p>
              <div style={{ marginTop: 14, fontSize: 15.5, lineHeight: 1.7, color: 'rgba(255,255,255,.82)' }}>
                {adresse && <p style={{ margin: 0 }}>{adresse}</p>}
                {c.telephone && <p style={{ margin: 0 }}><a href={lienTel(c.telephone)} className="cp-lien">{c.telephone}</a></p>}
                {c.courriel && <p style={{ margin: 0, overflowWrap: 'anywhere' }}><a href={`mailto:${c.courriel}`} className="cp-lien">{c.courriel}</a></p>}
              </div>
            </div>
            {liens.length > 0 && (
              <div>
                <p style={{ margin: '0 0 10px', fontWeight: 600, fontSize: 13, letterSpacing: 2, textTransform: 'uppercase', color: jaune }}>Nous suivre</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 16 }}>
                  {liens.map((l, i) => <a key={i} href={l.url} target="_blank" rel="noopener noreferrer" className="cp-lien" style={{ textDecoration: 'none', color: '#ffffff' }}>{l.nom} ↗</a>)}
                </div>
              </div>
            )}
            <div style={{ fontSize: 14.5, lineHeight: 1.6, color: 'rgba(255,255,255,.78)' }}>
              <p style={{ margin: 0 }}>© {new Date().getFullYear()} {c.nom}{c.piedDePage ? ` — ${c.piedDePage}` : ''}</p>
              {!cacherBadge && <p style={{ margin: '6px 0 0', fontSize: 13, opacity: 0.8 }}>Propulsé par <strong>e-Vend Studio</strong></p>}
            </div>
          </div>
        </div>
      </footer>

      {/* ── WHATSAPP (bouton flottant) ET BOUTON « EFFETS » ── */}
      <div style={{ position: isPreview ? 'sticky' : 'fixed', bottom: 0, left: 0, right: 0, height: 0, zIndex: 70 }}>
        {c.fxBoutonCalme && (
          <button type="button" onClick={changerCalme} aria-pressed={calme} aria-label={calme ? 'Effets visuels désactivés. Toucher pour les réactiver.' : 'Effets visuels activés. Toucher pour les désactiver.'}
            style={{ position: 'absolute', left: 12, bottom: 12, background: jaune, color: marine, border: `2px solid ${marine}`, borderRadius: 999, padding: '8px 16px', cursor: 'pointer', fontFamily: TITRE, fontWeight: 600, fontSize: 13, whiteSpace: 'nowrap', boxShadow: '0 5px 14px rgba(0,0,0,.3)' }}>
            ✕ Effets : <span style={{ color: marine }}>{calme ? 'calmes' : 'actifs'}</span>
          </button>
        )}
        {lienWhatsapp && (
          <a href={lienWhatsapp} target="_blank" rel="noopener noreferrer" aria-label="Écrire sur WhatsApp"
            style={{ position: 'absolute', right: 14, bottom: 14, width: 58, height: 58, borderRadius: '50%', background: '#25d366', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 22px rgba(0,0,0,.35)' }}>
            <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true"><path fill="currentColor" d="M16 3C9.4 3 4 8.3 4 14.9c0 2.3.7 4.5 1.9 6.4L4 29l7.9-1.8c1.8 1 3.9 1.5 6.1 1.5 6.6 0 12-5.3 12-11.9S22.6 3 16 3zm0 21.8c-1.9 0-3.8-.5-5.4-1.5l-.4-.2-4.1.9.9-4-.3-.4a9.8 9.8 0 0 1-1.5-5.2C5.2 9.6 10 5 16 5s10.8 4.6 10.8 9.9S22 24.8 16 24.8zm5.4-7.3c-.3-.1-1.8-.9-2.1-1-.3-.1-.5-.1-.7.1-.2.3-.8 1-1 1.2-.2.2-.4.2-.7.1-.3-.1-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6.1-.1.3-.4.4-.5.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5-.1-.1-.7-1.6-.9-2.2-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.3-.7.3-1.3.2-1.4-.1-.1-.3-.2-.6-.3z" /></svg>
          </a>
        )}
      </div>
    </div>
  );
}