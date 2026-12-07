// CHEMIN : services/progression.js
// e-Vend Studio — Progression de configuration d'un gestionnaire (« Vos prochaines étapes »).
//
// Les étapes sont stockées en BD (table progression_etapes) et gérées depuis l'admin : titre, texte, page cible, famille de template,
// obligatoire ou non, et mode de vérification. Ici : création des tables, étapes de départ, vérifications automatiques, calcul.
//
//   calculer(gid)            → { etapes[], faites, total, facultatives, pourcent, prochaine, terminee, afficher_merci, merci{} }
//   marquerFait(gid, id, v)  → coche / décoche une étape « manuelle »
//   marquerMerciVu(gid)      → le message de félicitations ne sera plus affiché
//
// Une vérification automatique = une fonction du CATALOGUE ci-dessous (lecture seule de la BD). Pour en ajouter une : l'ajouter au catalogue,
// elle apparaît ensuite dans le menu déroulant de l'admin. Aucune vérification ne peut faire planter le tableau de bord : en cas d'erreur, l'étape reste « à faire ».

'use strict';

const pool = require('../db');
const { familleDe } = require('./templates_familles');

const FAMILLES = ['boutique', 'mv', 'vitrine', 'annonces', 'encheres', 'locations', 'cagnotte'];
const IMAGE_MERCI_DEFAUT = 'https://admin-media.e-vend.ca/logos/1780672670010-ti-cast_merci.png';

// Pages vers lesquelles une étape peut envoyer le gestionnaire (mêmes identifiants que le menu de AppGestionnaireStudio.tsx).
const PAGES = [
  { id: 'studio-choisir-template', label: 'Choisir un template' },
  { id: 'studio-config-template',  label: 'Modifier mon site' },
  { id: 'studio-domaine',          label: 'Mon domaine' },
  { id: 'studio-mes-politiques',   label: 'Mes politiques' },
  { id: 'studio-mes-pages',        label: 'Mes pages' },
  { id: 'studio-photos-vendeur',   label: 'Mes photos de site' },
  { id: 'studio-seo-site',         label: 'Référencement SEO' },
  { id: 'config-generale',         label: 'Config générale' },
  { id: 'config-paiements',        label: 'Config paiement (recevoir mes ventes)' },
  { id: 'config-formulaire-contact', label: 'Formulaire de contact' },
  { id: 'profil-compte',           label: 'Mon compte (profil)' },
  { id: 'profil-paiement',         label: 'Détails de paiement' },
  { id: 'mes-services',            label: 'Mes services (abonnement)' },
  { id: 'annonces-liste',          label: 'Liste des produits / annonces' },
  { id: 'dashboard',               label: 'Tableau de bord' },
];
const ID_PAGE = /^[a-z0-9][a-z0-9\-]{1,59}$/;

// ── Tables ───────────────────────────────────────────────────────────────────────────────────────────────

const ETAPES_DEFAUT = [
  { code: 'courriel', ordre: 10, familles: '*', verification: 'courriel_verifie', obligatoire: true, page: null, bouton: 'Ouvrir cette étape',
    titre: 'Confirmer mon courriel',
    description: 'Nous vous avons envoyé un courriel de confirmation. Cette étape se coche automatiquement dès que c’est fait.',
    instructions: ['Ouvrez le courriel reçu de e-Vend Studio.', 'Cliquez sur le bouton de confirmation.', 'Pas de courriel ? Vérifiez vos courriers indésirables.'] },
  { code: 'template', ordre: 20, familles: '*', verification: 'template_choisi', obligatoire: true, page: 'studio-choisir-template', bouton: 'Choisir mon template',
    titre: 'Choisir mon template',
    description: 'Le template est le gabarit visuel de votre site. Les étapes suivantes s’adaptent à votre choix.',
    instructions: ['Parcourez les gabarits, selon votre type de commerce.', 'Sélectionnez celui qui vous ressemble.', 'Confirmez votre choix. Vous pourrez en changer plus tard.'] },
  { code: 'profil', ordre: 30, familles: '*', verification: 'profil_complet', obligatoire: true, page: 'profil-compte', bouton: 'Compléter mon profil',
    titre: 'Remplir mon profil',
    description: 'Vos coordonnées servent à vos factures, à votre site et à vos clients.',
    instructions: ['Ouvrez « Mon compte ».', 'Remplissez le nom, le nom de la boutique, le téléphone et l’adresse.', 'Enregistrez.'] },
  { code: 'logo', ordre: 35, familles: '*', verification: 'logo_ajoute', obligatoire: false, page: 'profil-compte', bouton: 'Ajouter mon logo',
    titre: 'Ajouter mon logo',
    description: 'Votre logo s’affiche sur votre site et sur vos courriels.',
    instructions: ['Ouvrez « Mon compte ».', 'Téléversez votre logo.', 'Enregistrez.'] },
  { code: 'config_site', ordre: 40, familles: '*', verification: 'manuel', obligatoire: true, page: 'studio-config-template', bouton: 'Modifier mon site', bloque_par: 'template',
    titre: 'Configurer mon site',
    description: 'Tant que vous ne l’avez pas fait, votre site affiche le contenu de démonstration du template.',
    instructions: ['Ouvrez « Modifier mon site ».', 'Remplacez les textes, les images et les couleurs de démonstration par les vôtres.', 'Enregistrez, puis vérifiez avec « Aperçu de mon site ».', 'Revenez ici et cliquez « Marquer comme fait ».'] },
  { code: 'domaine', ordre: 50, familles: '*', verification: 'domaine_configure', obligatoire: true, page: 'studio-domaine', bouton: 'Configurer mon domaine', bloque_par: 'template',
    titre: 'Configurer mon domaine',
    description: 'Votre adresse web (ex. : www.votre-entreprise.ca) plutôt qu’une adresse e-Vend Studio.',
    instructions: ['Ouvrez « Mon domaine ».', 'Entrez le domaine que vous possédez ou achetez-en un.', 'Suivez les instructions affichées pour le relier à votre site.'] },
  { code: 'politiques', ordre: 60, familles: 'boutique,mv,annonces,encheres,locations', verification: 'politiques_remplies', obligatoire: true, page: 'studio-mes-politiques', bouton: 'Rédiger mes politiques', bloque_par: 'template',
    titre: 'Rédiger mes politiques',
    description: 'Livraison et retours : vos clients les consultent avant d’acheter.',
    instructions: ['Ouvrez « Mes politiques ».', 'Remplissez la politique de livraison et la politique de retours.', 'Enregistrez.'] },
  { code: 'paiement_ventes', ordre: 70, familles: 'boutique,mv', verification: 'stripe_connect', obligatoire: true, page: 'config-paiements', bouton: 'Configurer mes paiements', bloque_par: 'template',
    titre: 'Recevoir les paiements de mes ventes',
    description: 'Connectez votre compte de paiement pour être payé quand un client achète chez vous.',
    instructions: ['Ouvrez « Config paiement ».', 'Connectez votre compte Stripe en suivant les étapes.', 'Revenez ici : l’étape se coche automatiquement.'] },
  { code: 'abonnement', ordre: 80, familles: '*', verification: 'paiement_abonnement', obligatoire: true, page: 'mes-services', bouton: 'Configurer mon abonnement', bloque_par: 'template',
    titre: 'Configurer le paiement de mon abonnement',
    description: 'Votre essai gratuit dure 14 jours. Sans moyen de paiement avant la fin, le travail accompli sera perdu.',
    instructions: ['Ouvrez « Mes services ».', 'Choisissez PayPal ou la carte.', 'Confirmez : aucun montant n’est prélevé pendant l’essai.'] },
];

const prete = (async () => {
  await pool.query(`CREATE TABLE IF NOT EXISTS progression_etapes (
    id           SERIAL PRIMARY KEY,
    code         TEXT UNIQUE,
    familles     TEXT NOT NULL DEFAULT '*',
    ordre        INTEGER NOT NULL DEFAULT 100,
    titre        TEXT NOT NULL,
    description  TEXT NOT NULL DEFAULT '',
    instructions TEXT NOT NULL DEFAULT '',
    page_cible   TEXT,
    texte_bouton TEXT NOT NULL DEFAULT 'Ouvrir cette étape',
    verification TEXT NOT NULL DEFAULT 'manuel',
    obligatoire  BOOLEAN NOT NULL DEFAULT true,
    actif        BOOLEAN NOT NULL DEFAULT true,
    bloque_par   TEXT,
    created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`);
  await pool.query(`CREATE TABLE IF NOT EXISTS progression_manuelles (
    gestionnaire_id INTEGER NOT NULL,
    etape_id        INTEGER NOT NULL REFERENCES progression_etapes(id) ON DELETE CASCADE,
    fait_le         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (gestionnaire_id, etape_id)
  )`);
  await pool.query(`CREATE TABLE IF NOT EXISTS progression_etat (
    gestionnaire_id INTEGER PRIMARY KEY,
    merci_vu_le     TIMESTAMPTZ
  )`);
  await pool.query(`CREATE TABLE IF NOT EXISTS parametres (
    cle TEXT PRIMARY KEY, valeur TEXT NOT NULL DEFAULT '', updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`);
  // Étapes de départ : seulement si la table est vide (l'admin peut ensuite tout modifier ou supprimer sans que ça revienne).
  const n = await pool.query('SELECT COUNT(*)::int AS n FROM progression_etapes');
  if (n.rows[0].n === 0) {
    for (const e of ETAPES_DEFAUT) {
      await pool.query(
        `INSERT INTO progression_etapes (code, familles, ordre, titre, description, instructions, page_cible, texte_bouton, verification, obligatoire, bloque_par)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) ON CONFLICT (code) DO NOTHING`,
        [e.code, e.familles, e.ordre, e.titre, e.description, e.instructions.join('\n'), e.page, e.bouton, e.verification, e.obligatoire, e.bloque_par || null]);
    }
  }
})().catch((e) => { console.error('❌ progression : création des tables :', e.message); });

// ── Lecture tolérante (ne fait jamais planter) ───────────────────────────────────────────────────────────

async function lire(sql, params) {
  try { return (await pool.query(sql, params)).rows; }
  catch (e) { console.error('⚠️ progression :', e.message); return []; }
}

/** Première ligne d'une table liée au gestionnaire, en essayant les noms de colonne usuels. Table absente → null. */
async function ligneLiee(table, gid) {
  for (const col of ['gestionnaire_id', 'vendeur_id', 'user_id']) {
    try {
      const r = await pool.query(`SELECT * FROM ${table} WHERE ${col} = $1 ORDER BY 1 DESC LIMIT 1`, [gid]);
      return r.rows[0] || null;
    } catch (e) {
      if (e.code === '42703') continue;   // colonne inconnue : on essaie le nom suivant
      return null;                        // table absente ou autre erreur
    }
  }
  return null;
}

const rempli = (v) => v !== null && v !== undefined && String(v).trim() !== '';
const vrai = (v) => v === true || v === 't' || v === 'true' || v === 1;

// ── Catalogue des vérifications automatiques ─────────────────────────────────────────────────────────────
// Chaque fonction reçoit { g (gestionnaires), site, abo (abonnements_studio), stripe (gestionnaire_stripe_config), opt (options_gestionnaire) }.

const CATALOGUE = {
  manuel:              { libelle: 'Manuelle : le gestionnaire clique « Marquer comme fait »', fn: null },
  courriel_verifie:    { libelle: 'Courriel confirmé', fn: (c) => !!c.g && vrai(c.g.email_verifie) },
  template_choisi:     { libelle: 'Template choisi', fn: (c) => !!c.site && rempli(c.site.template_id) },
  profil_complet:      { libelle: 'Profil rempli (nom, boutique, téléphone, ville, province)', fn: (c) => !!c.g && ['nom', 'nom_boutique', 'telephone', 'ville', 'province'].every((k) => rempli(c.g[k])) },
  logo_ajoute:         { libelle: 'Logo ajouté', fn: (c) => !!c.g && rempli(c.g.logo_url) },
  politiques_remplies: { libelle: 'Politiques de livraison et de retours remplies', fn: (c) => !!c.g && rempli(c.g.politique_livraison) && rempli(c.g.politique_retours) },
  domaine_configure:   { libelle: 'Domaine personnalisé configuré', fn: (c) => !!c.site && (rempli(c.site.domaine_perso) || rempli(c.site.domaine_custom)) },
  site_publie:         { libelle: 'Site publié', fn: (c) => !!c.site && vrai(c.site.publie) },
  site_configure:      { libelle: 'Site modifié (contenu enregistré). Attention : peut être rempli par défaut', fn: (c) => {
                           const cfg = c.site && c.site.config;
                           return !!cfg && typeof cfg === 'object' && Object.keys(cfg).length > 0;
                         } },
  paiement_abonnement: { libelle: 'Moyen de paiement de l’abonnement configuré (PayPal ou carte)', fn: (c) => !!c.abo && (vrai(c.abo.paypal_en_service) || rempli(c.abo.stripe_payment_method_id) || rempli(c.abo.stripe_subscription_id)) },
  stripe_connect:      { libelle: 'Compte Stripe connecté pour recevoir les ventes', fn: (c) => (!!c.stripe && (vrai(c.stripe.connect_actif_prod) || vrai(c.stripe.connect_actif_dev))) || (!!c.opt && rempli(c.opt.stripe_account_id)) },
};

const catalogue = () => Object.entries(CATALOGUE).map(([code, v]) => ({ code, libelle: v.libelle }));

// ── Calcul ───────────────────────────────────────────────────────────────────────────────────────────────

async function reglages() {
  const r = await lire(`SELECT cle, valeur FROM parametres WHERE cle LIKE 'progression\\_%'`);
  const m = {}; for (const x of r) m[x.cle] = x.valeur;
  return {
    image_merci: m.progression_image_merci || IMAGE_MERCI_DEFAUT,
    image_attente: m.progression_image_attente || '',
    titre_merci: m.progression_titre_merci || 'Bravo, votre configuration est terminée !',
    texte_merci: m.progression_texte_merci || 'Merci de nous faire confiance. Votre site est prêt à accueillir vos clients.',
  };
}

const appliqueA = (etape, famille) => {
  const liste = String(etape.familles || '*').split(',').map((s) => s.trim()).filter(Boolean);
  if (!liste.length || liste.includes('*')) return true;
  return !!famille && liste.includes(famille);
};

async function calculer(gid) {
  await prete;
  const [g] = await lire('SELECT * FROM gestionnaires WHERE id = $1', [gid]);
  const [site] = await lire('SELECT * FROM sites WHERE gestionnaire_id = $1 LIMIT 1', [gid]);
  const [abo] = await lire('SELECT * FROM abonnements_studio WHERE gestionnaire_id = $1 ORDER BY id DESC LIMIT 1', [gid]);
  const stripe = await ligneLiee('gestionnaire_stripe_config', gid);
  const opt = await ligneLiee('options_gestionnaire', gid);
  const ctx = { g, site, abo, stripe, opt };

  const templateId = (site && site.template_id) || (g && g.template_actif) || '';
  const famille = familleDe(templateId).famille;

  const toutes = await lire('SELECT * FROM progression_etapes WHERE actif = true ORDER BY ordre, id');
  const manuelles = new Set((await lire('SELECT etape_id FROM progression_manuelles WHERE gestionnaire_id = $1', [gid])).map((x) => x.etape_id));
  const etat = (await lire('SELECT merci_vu_le FROM progression_etat WHERE gestionnaire_id = $1', [gid]))[0];

  const applicables = toutes.filter((e) => appliqueA(e, famille));
  const faitPar = {};
  const etapes = applicables.map((e) => {
    const v = CATALOGUE[e.verification];
    let fait = false;
    if (e.verification === 'manuel') fait = manuelles.has(e.id);
    else if (v && v.fn) { try { fait = !!v.fn(ctx); } catch (err) { console.error('⚠️ progression, vérification', e.verification, ':', err.message); } }
    if (e.code) faitPar[e.code] = fait;
    return { e, fait };
  });

  const sortie = etapes.map(({ e, fait }) => {
    const parent = e.bloque_par ? applicables.find((x) => x.code === e.bloque_par) : null;
    const verrouille = !fait && !!parent && !faitPar[parent.code];
    return {
      id: e.id, code: e.code, titre: e.titre, description: e.description,
      instructions: String(e.instructions || '').split('\n').map((s) => s.trim()).filter(Boolean),
      page: e.page_cible || null, bouton: e.texte_bouton || 'Ouvrir cette étape',
      manuel: e.verification === 'manuel', obligatoire: !!e.obligatoire, fait, verrouille,
      bloque_par_titre: verrouille ? parent.titre : null,
    };
  });

  const oblig = sortie.filter((e) => e.obligatoire);
  const faites = oblig.filter((e) => e.fait).length;
  const total = oblig.length;
  const prochaine = (sortie.find((e) => !e.fait && !e.verrouille && e.obligatoire) || sortie.find((e) => !e.fait && !e.verrouille) || {}).id || null;
  const terminee = total > 0 && faites >= total;
  const merciVu = !!(etat && etat.merci_vu_le);
  return {
    etapes: sortie, faites, total, facultatives: sortie.length - total,
    pourcent: total ? Math.round((faites / total) * 100) : 100,
    prochaine, terminee, afficher_merci: terminee && !merciVu,
    famille: famille || null,
    merci: await reglages(),
  };
}

// ── Actions du gestionnaire ──────────────────────────────────────────────────────────────────────────────

/** Coche ou décoche une étape manuelle. Retourne false si l'étape n'existe pas, n'est pas manuelle ou n'est pas pour ce gestionnaire. */
async function marquerFait(gid, etapeId, fait) {
  await prete;
  const id = parseInt(etapeId, 10);
  if (!Number.isInteger(id)) return false;
  const p = await calculer(gid);
  const e = p.etapes.find((x) => x.id === id);
  if (!e || !e.manuel || e.verrouille) return false;
  if (fait) await pool.query('INSERT INTO progression_manuelles (gestionnaire_id, etape_id) VALUES ($1,$2) ON CONFLICT DO NOTHING', [gid, id]);
  else await pool.query('DELETE FROM progression_manuelles WHERE gestionnaire_id = $1 AND etape_id = $2', [gid, id]);
  return true;
}

async function marquerMerciVu(gid) {
  await prete;
  await pool.query(
    `INSERT INTO progression_etat (gestionnaire_id, merci_vu_le) VALUES ($1, NOW())
     ON CONFLICT (gestionnaire_id) DO UPDATE SET merci_vu_le = NOW()`, [gid]);
}

module.exports = { calculer, marquerFait, marquerMerciVu, reglages, catalogue, CATALOGUE, PAGES, ID_PAGE, FAMILLES, prete };