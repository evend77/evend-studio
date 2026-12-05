// CHEMIN : routes/boutiques_prix_public.js
// e-Vend Studio — Templates boutique : prix publics (lecture seule, sans connexion). Monté sur : /api/boutiques/prix
//   GET / → { success, actif, paliers:[{label,limite,prix,prix_nombre}], devise, suffixe, a_partir_de,
//             perso:{ actif, paliers:[…même forme…], a_partir_de },
//             mono:{ actif, prix, prix_nombre } }
// « perso » = grille propre de la Boutique personnalisée (actif = false tant qu'elle est vide).
// « mono » = prix unique du Mono-produit (un seul produit : pas de paliers ; actif = false tant qu'il n'est pas saisi).
// Source unique : la grille réglée dans la page admin Templates → « Boutiques (tarifs) ». « actif » = false tant que la grille est vide
// (les pages gardent alors les prix de « Prix Template »).

'use strict';

const express = require('express');
const P = require('../services/boutiques_prix');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const rg = await P.reglages();
    const paliers = rg.paliers.map((p) => ({ label: p.nom, limite: p.limite, prix: P.formaterPrix(p.prix, rg.devise, rg.suffixe), prix_nombre: p.prix }));
    const min = rg.paliers.length ? Math.min(...rg.paliers.map((p) => p.prix)) : null;
    const palPerso = rg.paliers_perso.map((p) => ({ label: p.nom, limite: p.limite, prix: P.formaterPrix(p.prix, rg.devise, rg.suffixe), prix_nombre: p.prix }));
    const minPerso = rg.paliers_perso.length ? Math.min(...rg.paliers_perso.map((p) => p.prix)) : null;
    res.set('Cache-Control', 'public, max-age=60');
    res.json({
      success: true, actif: paliers.length > 0, paliers, devise: rg.devise, suffixe: rg.suffixe,
      a_partir_de: min === null ? '' : `À partir de ${P.formaterPrix(min, rg.devise, rg.suffixe)}`,
      perso: {
        actif: palPerso.length > 0, paliers: palPerso,
        a_partir_de: minPerso === null ? '' : `À partir de ${P.formaterPrix(minPerso, rg.devise, rg.suffixe)}`,
      },
      mono: {
        actif: rg.prix_mono !== null,
        prix: rg.prix_mono === null ? '' : P.formaterPrix(rg.prix_mono, rg.devise, rg.suffixe),
        prix_nombre: rg.prix_mono,
      },
    });
  } catch (e) {
    console.error('❌ GET /boutiques/prix :', e.message);
    res.status(500).json({ success: false });
  }
});

module.exports = router;