// 📁 src/addons/contact/formulairePersoVitrine.ts
// e-Vend Studio — Formulaire de contact personnalisé des sites VITRINE (onglet « Formulaire » de la config).
// Enregistré dans sites.config.formulaireVitrine (à défaut : l'ancien réglage config.addons.contact).

import { createContext } from 'react';
import type { AddonContactData, AddonTheme, ChampFormulaire, ChampType } from './AddonContactVitrine';

export interface FormulairePerso {
  actif: boolean;
  titre: string;            // textes vides = ceux du template
  sousTitre: string;
  boutonTexte: string;
  messageSuccesTitre: string;
  messageSuccesTexte: string;
  couleurTexte: string;     // vide = couleurs du template
  couleurAccent: string;
  police: string;
  tailleTexte: '' | 'petit' | 'moyen' | 'grand';
  champs: ChampFormulaire[];
}

// Contenu brut enregistré, fourni au formulaire par SitePreview et par l'aperçu de la config
export const FormulairePersoContext = createContext<any>(null);
export const lireFormulaire = (configSite: any) => configSite?.formulaireVitrine ?? configSite?.addons?.contact;

// Toujours présents et obligatoires : le serveur les exige
export const CHAMPS_FIXES: ChampFormulaire[] = [
  { id: 'nom', type: 'text', label: 'Nom', requis: true },
  { id: 'email', type: 'email', label: 'Courriel', requis: true, largeurPleine: true },
  { id: 'message', type: 'textarea', label: 'Message', requis: true, largeurPleine: true },
];
export const estFixe = (id: string) => CHAMPS_FIXES.some(c => c.id === id);

export const POLICES_FORMULAIRE: [string, string][] = [
  ['', 'Police du template'],
  ["'Inter',sans-serif", 'Inter (moderne)'],
  ["'Poppins',sans-serif", 'Poppins (rond)'],
  ["'Georgia',serif", 'Georgia (classique)'],
  ["'Cormorant Garamond',serif", 'Cormorant Garamond (élégant)'],
  ["'Courier New',monospace", 'Courier New (machine à écrire)'],
];

const TYPES: ChampType[] = ['text', 'email', 'tel', 'select', 'textarea', 'checkbox', 'date', 'time'];
const chaine = (v: any) => (typeof v === 'string' ? v : '');
const couleur = (v: any) => (/^#[0-9a-fA-F]{6}$/.test(chaine(v)) ? v : '');

export function completerFormulaire(brut: any): FormulairePerso {
  const b = brut && typeof brut === 'object' ? brut : null;
  const champs: ChampFormulaire[] = [];
  for (const c of Array.isArray(b?.champs) ? b.champs : []) {
    if (!c || typeof c !== 'object') continue;
    let id = chaine(c.id) || `champ_${champs.length}`;
    // L'ancienne page ajoutait un numéro aux champs connus (« email_171… ») : ils n'étaient plus reconnus
    const connu = id.match(/^(nom|prenom|email|telephone|sujet|message)_\d+$/)?.[1];
    if (connu && !b.champs.some((x: any) => x?.id === connu) && !champs.some(x => x.id === connu)) id = connu;
    if (champs.some(x => x.id === id)) id = `${id}_${champs.length}`;
    const fixe = CHAMPS_FIXES.find(x => x.id === id);
    champs.push({
      id,
      type: fixe ? fixe.type : (TYPES.includes(c.type) ? c.type : 'text'),
      label: chaine(c.label) || fixe?.label || '',
      placeholder: chaine(c.placeholder),
      requis: fixe ? true : !!c.requis,
      largeurPleine: !!c.largeurPleine,
      options: Array.isArray(c.options) ? c.options.filter((o: any) => typeof o === 'string') : undefined,
    });
  }
  if (!champs.length) champs.push(CHAMPS_FIXES[0], { id: 'telephone', type: 'tel', label: 'Téléphone' }, CHAMPS_FIXES[1], CHAMPS_FIXES[2]);
  for (const f of CHAMPS_FIXES) if (!champs.some(c => c.id === f.id)) champs.push({ ...f });
  return {
    actif: !!b && b.actif !== false,
    titre: chaine(b?.titre),
    sousTitre: chaine(b?.sousTitre),
    boutonTexte: chaine(b?.boutonTexte),
    messageSuccesTitre: chaine(b?.messageSuccesTitre),
    messageSuccesTexte: chaine(b?.messageSuccesTexte),
    couleurTexte: couleur(b?.couleurTexte),
    couleurAccent: couleur(b?.couleurAccent),
    police: POLICES_FORMULAIRE.some(([v]) => v === b?.police) ? b.police : '',
    tailleTexte: ['petit', 'moyen', 'grand'].includes(b?.tailleTexte) ? b.tailleTexte : '',
    champs,
  };
}

const texteLisible = (c: string) => {
  const n = parseInt(c.slice(1), 16);
  return 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255) > 160 ? '#111111' : '#ffffff';
};

export function appliquerFormulaire(brut: any, theme: AddonTheme, data: AddonContactData): { theme: AddonTheme; data: AddonContactData; css: string } {
  const p = completerFormulaire(brut);
  // « Livre d'or » du template Rétro : jamais modifié
  if (!p.actif || data.templateId === 'vitrine-retro') return { theme, data, css: '' };

  // Apparence
  const t: AddonTheme = { ...theme };
  const regles: string[] = [];
  const ici = '.evend-addon-contact.ea-perso';
  if (p.couleurTexte) {
    t.text = p.couleurTexte;
    t.textDim = `${p.couleurTexte}b3`;
    regles.push(`${ici} .ea-inp, ${ici} h3, ${ici} span { color:${p.couleurTexte} !important; }`,
      `${ici} .ea-label { color:${p.couleurTexte}b3 !important; }`,
      `${ici} .ea-inp::placeholder { color:${p.couleurTexte}80 !important; }`);
  }
  if (p.couleurAccent) {
    t.primary = p.couleurAccent;
    t.primaryText = texteLisible(p.couleurAccent);
    t.border = `${p.couleurAccent}55`;
    regles.push(`${ici} .ea-btn { background:${p.couleurAccent} !important; color:${t.primaryText} !important; border-color:${p.couleurAccent} !important; }`,
      `${ici} .ea-inp:focus { border-color:${p.couleurAccent} !important; }`);
  }
  if (p.police) {
    t.fontTitre = p.police;
    t.fontTexte = p.police;
    regles.push(`${ici} * { font-family:${p.police} !important; }`);
  }
  if (p.tailleTexte) {
    t.taille = p.tailleTexte;
    regles.push(`${ici} .ea-inp { font-size:${p.tailleTexte === 'petit' ? 13 : p.tailleTexte === 'grand' ? 17 : 14}px !important; }`);
  }
  const css = regles.join('\n') || ' ';

  // Réservation de table, rendez-vous, commande spéciale (formulaires avec une date) : seulement l'apparence
  if (data.champs.some(c => c.type === 'date')) return { theme: t, data, css };

  // Champs du gestionnaire + choix automatiques et consentement propres au template
  const champs: ChampFormulaire[] = p.champs.filter(c => c.label).map(c => ({
    ...c,
    placeholder: c.placeholder || `${c.label}${c.requis ? ' *' : ''}`,
  }));
  const duTemplate = data.champs.filter(c => (c.type === 'select' || c.type === 'checkbox') && !champs.some(x => x.id === c.id));
  champs.splice(champs.findIndex(c => c.id === 'message'), 0, ...duTemplate.filter(c => c.type === 'select'));
  champs.push(...duTemplate.filter(c => c.type === 'checkbox'));

  const composer = data.composerMessage;
  return {
    theme: t,
    css,
    data: {
      ...data,
      champs,
      titre: p.titre || data.titre,
      sousTitre: p.sousTitre || data.sousTitre,
      boutonTexte: p.boutonTexte || data.boutonTexte,
      boutonTexteEnvoi: p.boutonTexte ? undefined : data.boutonTexteEnvoi,
      messageSuccesTitre: p.messageSuccesTitre || data.messageSuccesTitre,
      messageSuccesTexte: p.messageSuccesTexte || data.messageSuccesTexte,
      composerMessage: composer && (f => {
        const r = composer({ ...f, precisions: f.message || '' }); // « precisions » : le champ message du Studio Yoga
        return { sujet: f.sujet || r.sujet, message: r.message };
      }),
    },
  };
}