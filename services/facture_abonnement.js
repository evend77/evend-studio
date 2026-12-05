// CHEMIN : services/facture_abonnement.js
// ============================================================
// Facture d'abonnement du gestionnaire (e-Vend Studio) — rendu HTML
// Utilise le modèle de l'admin (parametres.modele_abonnement_gestionnaire) ;
// à défaut, le modèle par défaut ci-dessous (identique à celui de l'admin).
// Les valeurs viennent des paiements réels (abonnements_paiements).
// ============================================================
const pool = require('../db');

const MODELE_DEFAUT = `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8">
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: 'Segoe UI', Arial, sans-serif; font-size: 13px; color: #1a2332; background: white; padding: 40px; }
  .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 32px; padding-bottom: 20px; border-bottom: 3px solid #4F46E5; }
  .logo { font-size: 24px; font-weight: 900; color: #4F46E5; }
  .logo span { color: #10b981; }
  .doc-title h1 { font-size: 26px; font-weight: 900; color: #4F46E5; text-align: right; text-transform: uppercase; }
  .doc-title .sub { font-size: 13px; color: #6b7280; text-align: right; margin-top: 4px; }
  .parties { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-bottom: 28px; }
  .partie { background: #f8fafc; border-radius: 10px; padding: 16px 20px; border-left: 4px solid #4F46E5; }
  .partie h3 { font-size: 10px; font-weight: 800; color: #4F46E5; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 10px; }
  .partie p { font-size: 13px; color: #374151; line-height: 1.7; }
  .partie .nom { font-weight: 800; font-size: 15px; }
  .periode-card { background: linear-gradient(135deg, #4F46E5 0%, #3730a3 100%); color: white; border-radius: 14px; padding: 20px 28px; margin-bottom: 28px; display: flex; justify-content: space-between; align-items: center; }
  .periode-card .label { font-size: 10px; opacity: 0.7; text-transform: uppercase; font-weight: 700; margin-bottom: 4px; }
  .periode-card .val { font-size: 15px; font-weight: 800; }
  .totaux { width: 320px; margin-left: auto; margin-bottom: 24px; }
  .totaux .ligne { display: flex; justify-content: space-between; padding: 9px 0; border-bottom: 1px solid #e1e4e8; font-size: 13px; }
  .totaux .ligne.total { background: #4F46E5; color: white; padding: 12px 16px; border-radius: 8px; font-size: 16px; font-weight: 900; border: none; margin-top: 8px; }
  .note-taxe { background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 8px; padding: 12px 16px; font-size: 11px; color: #1e40af; line-height: 1.6; margin-bottom: 20px; }
  .footer { margin-top: 28px; padding-top: 18px; border-top: 2px solid #e1e4e8; font-size: 11px; color: #6b7280; text-align: center; }
</style>
</head>
<body>

<div class="header">
  <div>
    <div class="logo">e<span>-</span>Vend Studio</div>
    <div style="font-size:11px; color:#6b7280; margin-top:4px;">Facture N° {$numero_facture}</div>
  </div>
  <div class="doc-title">
    <h1>Facture d'abonnement</h1>
    <div class="sub">Émise le {$date_facture}</div>
  </div>
</div>

<div class="parties">
  <div class="partie">
    <h3>Fournisseur</h3>
    <p class="nom">{$nom_boutique}</p>
    <p>Création de sites et boutiques en ligne<br>Québec, Canada</p>
  </div>
  <div class="partie" style="border-left-color:#10b981;">
    <h3>Client</h3>
    <p class="nom">{$nom_gestionnaire}</p>
    <p>{$email_gestionnaire}</p>
    <p style="margin-top:6px;">{$adresse_gestionnaire}</p>
  </div>
</div>

<div class="periode-card">
  <div>
    <div class="label">Période facturée</div>
    <div class="val">{$date_debut} — {$date_fin}</div>
  </div>
  <div style="text-align:right;">
    <div class="label">Renouvellement automatique</div>
    <div class="val">{$date_fin}</div>
  </div>
</div>

<table style="width:100%; border-collapse:collapse; margin-bottom:24px;">
  <thead>
    <tr style="background:#4F46E5; color:white;">
      <th style="padding:11px 14px; text-align:left; font-size:11px; font-weight:700; text-transform:uppercase;">Service</th>
      <th style="padding:11px 14px; text-align:left; font-size:11px; font-weight:700; text-transform:uppercase;">Type</th>
      <th style="padding:11px 14px; text-align:right; font-size:11px; font-weight:700; text-transform:uppercase;">Montant HT</th>
    </tr>
  </thead>
  <tbody>
    {$lignes_detail}
  </tbody>
</table>

<div class="totaux">
  <div class="ligne"><span>Sous-total</span><span>{$sous_total}</span></div>
  <div class="ligne"><span>TPS (5%)</span><span>{$tps}</span></div>
  <div class="ligne"><span>TVQ (9.975%)</span><span>{$tvq}</span></div>
  <div class="ligne total"><span>TOTAL</span><span>{$total}</span></div>
</div>

<div class="note-taxe">
  ℹ️ <strong>Note fiscale :</strong> Les frais d'abonnement à une plateforme de commerce électronique sont assujettis aux taxes (TPS 5% + TVQ 9.975%) conformément à la législation fiscale canadienne et québécoise en vigueur. e-Vend Studio est inscrit aux fichiers de la taxe au Québec.
</div>

<div style="font-size:12px; color:#374151; margin-bottom:16px;">
  <strong>Paiement :</strong> {$methode_paiement} — <span style="background:#dcfce7; color:#16a34a; padding:2px 10px; border-radius:20px; font-weight:700; font-size:11px;">PAYÉ</span>
</div>

<div class="footer">
  e-Vend Studio — Merci de votre confiance | Questions ? Contactez-nous via la messagerie interne.
</div>

</body>
</html>`;

const ECH = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const echapper = (v) => String(v === null || v === undefined ? '' : v).replace(/[&<>"']/g, (c) => ECH[c]);
const argent = (n) => new Intl.NumberFormat('fr-CA', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(parseFloat(n) || 0) + ' $';

const TYPES = { forfait: 'Forfait', addon: 'Option', option: 'Option', stockage: 'Stockage' };

async function chargerModele() {
  try {
    const r = await pool.query(`SELECT valeur FROM parametres WHERE cle = 'modele_abonnement_gestionnaire'`);
    const v = r.rows[0] && r.rows[0].valeur;
    if (v && String(v).trim().length > 50) return String(v);
  } catch (e) { console.error('facture_abonnement : modèle admin illisible, modèle par défaut utilisé :', e.message); }
  return MODELE_DEFAUT;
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
    methode_paiement: 'Carte de crédit (Stripe)',
  };
}

async function rendreFactureHtml(f, { imprimer = false } = {}) {
  let html = await chargerModele();
  const v = variables(f);
  html = html.split('{$lignes_detail}').join(lignesDetail(f));
  Object.keys(v).forEach((k) => { html = html.split('{$' + k + '}').join(echapper(v[k])); });
  html = html.replace(/\{\$[a-zA-Z_0-9]+\}/g, '');   // variable inconnue : retirée, jamais imprimée telle quelle
  if (imprimer) html = html.replace('</body>', '<script>window.onload=function(){setTimeout(function(){window.print();},300);};</script></body>');
  return html;
}

module.exports = { rendreFactureHtml, chargerFacture, MODELE_DEFAUT };