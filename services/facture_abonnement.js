// CHEMIN : services/facture_abonnement.js
// ============================================================
// Facture d'abonnement du gestionnaire (e-Vend Studio) — rendu HTML
// Utilise UNIQUEMENT le modèle de l'admin (parametres.modele_abonnement_gestionnaire,
// Admin → Modèles de documents → « Facture abonnement »). Aucun modèle n'est écrit dans le code.
// Les valeurs viennent des paiements réels (abonnements_paiements).
// ============================================================
const pool = require('../db');

const ECH = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const echapper = (v) => String(v === null || v === undefined ? '' : v).replace(/[&<>"']/g, (c) => ECH[c]);
const argent = (n) => new Intl.NumberFormat('fr-CA', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(parseFloat(n) || 0) + ' $';

const TYPES = { forfait: 'Forfait', addon: 'Option', option: 'Option', stockage: 'Stockage' };

// Renvoie le modèle enregistré par l'admin, ou null s'il n'a jamais été sauvegardé
async function chargerModele() {
  try {
    const r = await pool.query(`SELECT valeur FROM parametres WHERE cle = 'modele_abonnement_gestionnaire'`);
    const v = r.rows[0] && r.rows[0].valeur;
    if (v && String(v).trim().length > 50) return String(v);
  } catch (e) { console.error('facture_abonnement : modèle admin illisible :', e.message); }
  return null;
}

// Charge une facture payée ; renvoie null si introuvable ou si elle n'appartient pas au gestionnaire (sauf admin)
async function chargerFacture(factureId, gestionnaireId, estAdmin) {
  const r = await pool.query(
    `SELECT p.*, g.nom AS g_nom, g.nom_boutique AS g_boutique, g.email AS g_email,
            CONCAT_WS(', ', NULLIF(TRIM(CONCAT_WS(' ', g.num_civique, g.rue)), ''), NULLIF(g.ville, ''), NULLIF(g.province, ''), NULLIF(g.code_postal, '')) AS g_adresse,
            to_char(p.created_at AT TIME ZONE 'America/Toronto', 'DD/MM/YYYY') AS date_emission_fr,
            to_char(p.periode_debut AT TIME ZONE 'America/Toronto', 'DD/MM/YYYY') AS periode_debut_fr,
            to_char(p.periode_fin AT TIME ZONE 'America/Toronto', 'DD/MM/YYYY') AS periode_fin_fr
     FROM abonnements_paiements p
     JOIN gestionnaires g ON g.id = p.gestionnaire_id
     WHERE p.id = $1`, [factureId]);
  const f = r.rows[0];
  if (!f) return null;
  if (!estAdmin && f.gestionnaire_id !== gestionnaireId) return null;
  return f;
}

function lignesDetail(f) {
  let lignes = f.detail_lignes;
  if (typeof lignes === 'string') { try { lignes = JSON.parse(lignes); } catch (e) { lignes = null; } }
  const td = 'padding:11px 14px; border-bottom:1px solid #e1e4e8;';
  let html = '';
  if (Array.isArray(lignes) && lignes.length) {
    html = lignes.map((l) =>
      `<tr><td style="${td}">${echapper(l.libelle || l.nom || l.code)}</td><td style="${td} color:#6b7280;">${echapper(TYPES[l.type] || 'Service')}</td><td style="${td} text-align:right; font-weight:700;">${argent(l.prix_ht)}</td></tr>`).join('');
    const rabais = parseFloat(f.rabais_ht) || 0;
    if (rabais > 0) {
      html += `<tr><td style="${td} color:#16a34a;">${echapper(f.rabais_description || 'Rabais')}</td><td style="${td} color:#16a34a;">Rabais</td><td style="${td} text-align:right; font-weight:700; color:#16a34a;">− ${argent(rabais)}</td></tr>`;
    }
  } else {
    // Anciennes factures sans détail enregistré : une seule ligne avec le montant avant taxes réellement facturé
    html = `<tr><td style="${td}">Abonnement e-Vend Studio</td><td style="${td} color:#6b7280;">Abonnement</td><td style="${td} text-align:right; font-weight:700;">${argent(f.montant_ht)}</td></tr>`;
  }
  return html;
}

// Sous-total affiché = ce qui reste avant taxes (après rabais), pour que Sous-total + TPS + TVQ = TOTAL
function variables(f) {
  const adresse = f.g_adresse || '';
  return {
    nom_boutique: 'e-Vend Studio',
    logo_boutique: '',
    nom_gestionnaire: f.g_boutique || f.g_nom || '',
    email_gestionnaire: f.g_email || '',
    adresse_gestionnaire: adresse,
    numero_facture: f.numero_facture || '',
    date_facture: f.date_emission_fr || '',
    date_debut: f.periode_debut_fr || '',
    date_fin: f.periode_fin_fr || '',
    sous_total: argent(f.montant_ht),
    tps: argent(f.tps),
    tvq: argent(f.tvq),
    total: argent(f.montant_total),
    // Les paiements PayPal sont enregistrés avec un identifiant « paypal:… » (voir services/paypal_abonnement.js)
    methode_paiement: String(f.stripe_invoice_id || '').startsWith('paypal:') ? 'PayPal' : 'Carte de crédit (Stripe)',
  };
}

async function rendreFactureHtml(f, { imprimer = false } = {}) {
  let html = await chargerModele();
  if (!html) return null;   // modèle jamais sauvegardé par l'admin : l'appelant affiche un message
  const v = variables(f);
  html = html.split('{$lignes_detail}').join(lignesDetail(f));
  Object.keys(v).forEach((k) => { html = html.split('{$' + k + '}').join(echapper(v[k])); });
  html = html.replace(/\{\$[a-zA-Z_0-9]+\}/g, '');   // variable inconnue : retirée, jamais imprimée telle quelle
  if (imprimer) html = html.replace('</body>', '<script>window.onload=function(){setTimeout(function(){window.print();},300);};</script></body>');
  return html;
}

module.exports = { rendreFactureHtml, chargerFacture };