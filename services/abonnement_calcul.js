// CHEMIN : services/abonnement_calcul.js
// e-Vend Studio — SOURCE UNIQUE du montant mensuel qu'un gestionnaire doit à e-Vend Studio (abonnement à la plateforme).
//
//   calculerAbonnement(gestionnaireId) → { famille, lignes[], sous_total_ht, rabais, gratuite, total_ht, taxes, total_ttc, avertissements[] }
//
// Rien n'est écrit en BD ici : c'est un calcul pur, relu à CHAQUE renouvellement (les prix décidés dans l'admin sont donc toujours à jour).
// Ordre : 1) forfait du template  2) add-ons actifs  3) rabais (un seul actif à la fois)  4) période gratuite (total = 0)  5) taxes.
// Sources de prix (jamais de prix écrit en dur) :
//   boutique  → palier choisi (grille admin ou « Prix Template ») ; Mono-produit → prix_mono (admin → Boutiques) ; add-ons = boutique_addons (prix du jour)
//   mv        → plans_multivendeur ; add-ons = options_studio (prix du jour), un add-on inclus au forfait = 0 $
//   vitrine   → vitrines_prix_reglages (prix du groupe, ou prix_perso) ; add-ons = vitrines_addons (prix du jour)
//   annonces / encheres / locations → grille de paliers, palier = gestionnaires.plan (le plus petit palier par défaut)
//   cagnotte  → AUCUN abonnement (paiement unique par campagne)
//   template inconnu ou absent → 0 $ + avertissement (jamais un prix au hasard)

'use strict';

const pool = require('../db');
const { familleDe } = require('./templates_familles');

const arrondi = (n) => Math.round((Number(n) || 0) * 100) / 100;
const nombre = (v) => { const n = parseFloat(v); return Number.isFinite(n) ? n : 0; };

/** « 14,99 $ / mois » → 14.99 ; « Gratuit » → 0 ; texte illisible → null (jamais 0 par erreur). */
function parsePrix(texte) {
  if (typeof texte === 'number') return Number.isFinite(texte) && texte >= 0 ? arrondi(texte) : null;
  const t = String(texte === null || texte === undefined ? '' : texte).trim();
  if (!t) return null;
  if (/^gratuit/i.test(t)) return 0;
  const m = t.replace(/[\s  ]/g, '').match(/\d+(?:[.,]\d+)?/);
  if (!m) return null;
  const n = Number(m[0].replace(',', '.'));
  return Number.isFinite(n) && n >= 0 ? arrondi(n) : null;
}

const ligne = (type, code, libelle, prix) => ({ type, code, libelle, prix_ht: arrondi(prix) });

// ── Une fonction par famille : retourne { lignes, avertissements } ────────────────────────────────────────

async function calculBoutique(gid, templateId, db) {
  const lignes = []; const av = [];
  const MONO = require('./boutique_mono');
  if (MONO.estTemplateMono(templateId)) {
    const PRIX = require('./boutiques_prix');
    const rg = await PRIX.reglages(db);
    if (rg.prix_mono === null || rg.prix_mono === undefined) av.push('Prix du Mono-produit non réglé (admin → Boutiques) : facturé 0 $.');
    lignes.push(ligne('forfait', 'boutique-simple', 'Boutique Mono-produit', rg.prix_mono || 0));
  } else {
    const BL = require('./boutique_limites');
    const e = await BL.etat(gid, db);
    const p = e.palier ? parsePrix(e.palier.prix) : null;
    if (!e.palier) av.push('Aucun palier de prix pour ce template boutique : facturé 0 $.');
    else if (p === null) av.push(`Prix du palier illisible (« ${String(e.palier.prix).slice(0, 40)} ») : facturé 0 $.`);
    lignes.push(ligne('forfait', e.palier ? BL.planId(templateId, e.palier.limite) : templateId,
      e.palier ? `Boutique — ${e.palier.label || e.palier.limite + ' produits'}` : 'Boutique', p || 0));
  }
  const BA = require('./boutique_addons');
  const a = await BA.etat(gid, db);
  for (const x of a.addons) if (x.achete) lignes.push(ligne('addon', x.code, x.nom, x.prix_ht));
  return { lignes, avertissements: av };
}

async function calculMV(gid, db) {
  const SA = require('./studio_addons');
  const { forfait, addons } = await SA.etatAddonsMV(gid, db);
  const av = [];
  if (!forfait) av.push('Aucun forfait multivendeur actif : facturé 0 $.');
  const lignes = [ligne('forfait', forfait ? forfait.plan_id : 'mv', forfait ? `Multivendeur — ${forfait.nom}` : 'Multivendeur', forfait ? forfait.prix : 0)];
  for (const x of addons) if (x.achete && !x.inclus) lignes.push(ligne('addon', x.code, x.nom, x.prix_ht));
  return { lignes, avertissements: av };
}

async function calculVitrine(gid, templateId, groupe, db) {
  const VP = require('./vitrines_prix');
  const rg = await VP.reglages(db);
  const av = [];
  const estPerso = groupe === 'vitrine-perso';
  const prix = estPerso ? rg.perso : rg.prix[groupe];
  if (prix === null || prix === undefined) av.push(`Aucun prix réglé pour ce type de vitrine (${estPerso ? 'page personnalisée' : groupe}) : facturé 0 $.`);
  const lignes = [ligne('forfait', groupe || templateId, estPerso ? 'Vitrine — page personnalisée' : `Vitrine — ${groupe}`, prix || 0)];
  const VA = require('./vitrines_addons');
  const a = await VA.etat(gid);
  for (const x of a.addons) if (x.achete && !x.revenu_partage) lignes.push(ligne('addon', x.code, x.nom, x.prix_ht));
  return { lignes, avertissements: av };
}

async function calculPalier(libelleFamille, etat, prixDuPalier) {
  const av = []; let prix = 0;
  if (!etat.palier) av.push(`Aucun palier de prix pour ${libelleFamille} : facturé 0 $.`);
  else {
    const p = prixDuPalier(etat.palier);
    if (p === null) av.push(`Prix du palier illisible pour ${libelleFamille} : facturé 0 $.`); else prix = p;
  }
  const BL = require('./boutique_limites');
  const lib = etat.palier ? `${libelleFamille} — ${etat.palier.label || etat.palier.limite}` : libelleFamille;
  return { lignes: [ligne('forfait', etat.palier ? (etat.palier.plan_id || BL.planId(etat.templateId || '', etat.palier.limite)) : libelleFamille, lib, prix)], avertissements: av };
}

// ── Rabais et gratuité ────────────────────────────────────────────────────────────────────────────────────

// Tous les rabais actifs du gestionnaire (plusieurs peuvent s'additionner : ex. rabais e-Vend + rabais accordé par l'admin).
// Le rabais e-Vend (source 'evend') est toujours calculé avec le pourcentage ACTUEL des réglages admin, et ignoré si le programme est désactivé.
async function rabaisActifs(gid, jour, db) {
  const r = await db.query(
    `SELECT id, type_rabais, valeur, application, date_debut, date_fin, nb_fois_restant, source, note_admin
       FROM abonnements_rabais
      WHERE gestionnaire_id = $1 AND actif = true
        AND ( application = 'permanent'
           OR (application = 'unique' AND COALESCE(nb_fois_restant, 1) > 0)
           OR (application = 'plage' AND (date_debut IS NULL OR date_debut <= $2::date) AND (date_fin IS NULL OR date_fin >= $2::date)) )
      ORDER BY created_at ASC, id ASC`, [gid, jour]);
  if (!r.rows.some((x) => x.source === 'evend')) return r.rows;
  const cfg = await require('./rabais_evend_config').lire(db);
  return r.rows
    .filter((x) => x.source !== 'evend' || cfg.actif)
    .map((x) => (x.source === 'evend' ? { ...x, type_rabais: 'pourcentage', valeur: cfg.pourcentage } : x));
}

async function gratuiteActive(gid, jour, db) {
  const r = await db.query(
    `SELECT id, type_gratuite, date_fin FROM abonnements_gratuite
      WHERE gestionnaire_id = $1 AND actif = true
        AND ( type_gratuite = 'permanente' OR (type_gratuite = 'temporaire' AND date_fin IS NOT NULL AND date_fin >= $2::date) )
      ORDER BY id DESC LIMIT 1`, [gid, jour]);
  return r.rows[0] || null;
}

function montantRabais(rb, sousTotal) {
  const v = nombre(rb.valeur);
  const brut = rb.type_rabais === 'pourcentage' ? sousTotal * (Math.min(v, 100) / 100) : v;
  return arrondi(Math.max(0, Math.min(brut, sousTotal)));
}

function descriptionRabais(rb) {
  const v = nombre(rb.valeur);
  if (rb.source === 'evend') return `Rabais e-Vend ${v} %`;
  const quoi = rb.type_rabais === 'pourcentage' ? `${v} %` : `${v.toFixed(2).replace('.', ',')} $`;
  const quand = rb.application === 'unique' ? 'prochaine facture' : rb.application === 'plage' ? 'période' : 'en tout temps';
  return `Rabais ${quoi} (${quand})`;
}

async function taxesDe(montantHT, options) {
  if (!(montantHT > 0)) return { tps: 0, tvq: 0 };
  const fn = options.calculerTaxes || require('../src/utils/monetisationPub').calculerTaxes;
  const t = await fn(montantHT);
  return { tps: arrondi(t && t.tps), tvq: arrondi(t && t.tvq) };
}

/**
 * Montant mensuel d'un gestionnaire. options : { db, jour (AAAA-MM-JJ), calculerTaxes } (pour les tests ; par défaut pool, aujourd'hui, taxes de l'admin).
 */
async function calculerAbonnement(gestionnaireId, options) {
  options = options || {};
  const db = options.db || pool;
  const gid = parseInt(gestionnaireId, 10);
  if (!Number.isInteger(gid) || gid <= 0) throw new Error('Gestionnaire invalide.');
  const jour = options.jour || new Date().toISOString().slice(0, 10);

  const s = await db.query('SELECT template_id FROM sites WHERE gestionnaire_id = $1', [gid]);
  const templateId = (s.rows[0] && s.rows[0].template_id) || '';
  const fam = familleDe(templateId);

  let corps = { lignes: [], avertissements: [] };
  let sansAbonnement = false;
  if (!templateId) corps.avertissements.push("Aucun site choisi : facturé 0 $.");
  else if (fam.famille === 'cagnotte') sansAbonnement = true;   // paiement unique par campagne : jamais d'abonnement mensuel
  else if (fam.famille === 'boutique') corps = await calculBoutique(gid, templateId, db);
  else if (fam.famille === 'mv') corps = await calculMV(gid, db);
  else if (fam.famille === 'vitrine') corps = await calculVitrine(gid, templateId, fam.groupe, db);
  else if (fam.famille === 'annonces') {
    const AL = require('./annonces_limites');
    corps = await calculPalier('Petites annonces', await AL.etat(gid, db), (p) => parsePrix(p.prix));
  } else if (fam.famille === 'encheres') {
    corps = await calculPalier('Enchères', await require('./encheres_limites').etat(gid, db), (p) => parsePrix(p.prix));
  } else if (fam.famille === 'locations') {
    corps = await calculPalier('Location de biens', await require('./locations_limites').etat(gid, db), (p) => (Number.isFinite(p.prix_nombre) ? arrondi(p.prix_nombre) : null));
  } else corps.avertissements.push(`Template « ${String(templateId).slice(0, 60)} » inconnu de la facturation : facturé 0 $.`);

  const lignes = corps.lignes;
  const sousTotal = arrondi(lignes.reduce((t, l) => t + l.prix_ht, 0));

  // Rabais : chacun est calculé sur le sous-total, puis additionné ; le total des rabais ne dépasse jamais le sous-total.
  const liste = []; let restant = sousTotal;
  const rbs = sansAbonnement ? [] : await rabaisActifs(gid, jour, db);
  for (const rb of rbs) {
    const m = Math.min(montantRabais(rb, sousTotal), restant);
    if (!(m > 0)) continue;
    restant = arrondi(restant - m);
    liste.push({ id: rb.id, type: rb.type_rabais, valeur: nombre(rb.valeur), application: rb.application, source: rb.source, montant_ht: m, description: descriptionRabais(rb) });
  }
  const rabaisHT = arrondi(liste.reduce((t, x) => t + x.montant_ht, 0));
  // « rabais » = résumé (identique à l'ancien format quand il n'y en a qu'un) ; « rabais_liste » = le détail de chacun
  const rabais = liste.length === 0 ? null : liste.length === 1 ? liste[0]
    : { id: null, type: 'cumul', valeur: null, application: 'cumul', source: 'cumul', montant_ht: rabaisHT, description: liste.map((x) => x.description).join(' + ') };

  const gr = sansAbonnement ? null : await gratuiteActive(gid, jour, db);
  const gratuite = gr ? { id: gr.id, type: gr.type_gratuite, date_fin: gr.date_fin } : null;

  const totalHT = gratuite ? 0 : arrondi(Math.max(0, sousTotal - rabaisHT));
  const t = await taxesDe(totalHT, options);

  return {
    gestionnaire_id: gid, template_id: templateId, famille: fam.famille, groupe: fam.groupe,
    sans_abonnement: sansAbonnement,
    lignes, sous_total_ht: sousTotal,
    rabais, rabais_liste: liste, gratuite,
    total_ht: totalHT, taxes: { tps: t.tps, tvq: t.tvq }, total_ttc: arrondi(totalHT + t.tps + t.tvq),
    avertissements: corps.avertissements,
  };
}

/** Après un paiement réussi : un rabais « unique » est consommé (il s'éteint quand il n'en reste plus). Sans effet sur les autres types. */
async function consommerRabaisUnique(rabaisId, db) {
  await (db || pool).query(
    `UPDATE abonnements_rabais
        SET nb_fois_restant = COALESCE(nb_fois_restant, 1) - 1,
            actif = CASE WHEN COALESCE(nb_fois_restant, 1) - 1 <= 0 THEN false ELSE actif END
      WHERE id = $1 AND application = 'unique'`, [parseInt(rabaisId, 10)]);
}

module.exports = { calculerAbonnement, consommerRabaisUnique, parsePrix };