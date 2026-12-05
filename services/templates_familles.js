// CHEMIN : services/templates_familles.js
// e-Vend Studio — Famille de facturation de chaque template. Sert à calculerAbonnement (services/abonnement_calcul.js).
//
// Le lien « template → groupe » n'existait que dans le navigateur (liste TEMPLATES de src/pages/PageTemplates.tsx). Cette table en est une copie
// pour que le SERVEUR sache quel prix lire. ⚠️ Quand un template VITRINE est ajouté dans PageTemplates.tsx, l'ajouter aussi ici : sinon il est
// facturé 0 $ avec un avertissement « template inconnu » (jamais un prix au hasard). Les boutiques, annonces, enchères, cagnottes et
// multivendeur sont reconnus par leur préfixe, donc un nouveau template de ces familles n'a rien à ajouter ici.
//
// Familles : 'boutique' · 'mv' · 'vitrine' · 'locations' · 'cagnotte' · 'encheres' · 'annonces' · 'inconnue' (template absent de la liste).

'use strict';

// id du template → groupe (Template.groupe de PageTemplates.tsx)
const GROUPE_DE = {
  'boutique-simplisse': 'boutique-generique',
  'boutique-premium': 'boutique-generique',
  'boutique-perso': 'boutique-perso',
  'boutique-simple': 'boutique-generique',
  'boutique-complete': 'boutique-generique',
  'boutique-catalogue': 'boutique-generique',
  'boutique-simplisse-mode': 'boutique-industrie',
  'boutique-artisan': 'boutique-industrie',
  'boutique-auto': 'boutique-industrie',
  'boutique-jouets': 'boutique-industrie',
  'boutique-gothique': 'boutique-industrie',
  'boutique-bd': 'boutique-industrie',
  'boutique-futuriste': 'boutique-industrie',
  'boutique-tech': 'boutique-industrie',
  'boutique-rose': 'boutique-industrie',
  'boutique-bonbon': 'boutique-industrie',
  'boutique-soleil': 'boutique-industrie',
  'boutique-sentier': 'boutique-industrie',
  'boutique-chantier': 'boutique-industrie',
  'boutique-cafe': 'boutique-industrie',
  'boutique-sakura': 'boutique-generique',
  'boutique-sport': 'boutique-industrie',
  'boutique-joyau': 'boutique-generique',
  'boutique-ecume': 'boutique-generique',
  'boutique-audace': 'boutique-generique',
  'boutique-carnaval': 'boutique-generique',
  'boutique-patchwork': 'boutique-generique',
  'boutique-vigie': 'boutique-generique',
  'boutique-aurore': 'boutique-generique',
  'boutique-galerie': 'boutique-generique',
  'boutique-rallye': 'boutique-generique',
  'boutique-paon': 'boutique-generique',
  'boutique-pop': 'boutique-generique',
  'boutique-nocturne': 'boutique-generique',
  'boutique-orbite': 'boutique-generique',
  'boutique-retro': 'boutique-generique',
  'boutique-arcade': 'boutique-generique',
  'boutique-vapeur': 'boutique-generique',
  'boutique-agricole': 'boutique-industrie',
  'multi-vendeur-premium': 'multi-vendeur',
  'multi-vendeur-local': 'multi-vendeur',
  'vitrine-perso': 'vitrine-perso',
  'vitrine-carte': 'vitrine-contact',
  'vitrine-evenementiel': 'vitrine-contact',
  'vitrine-portfolio': 'vitrine-contact',
  'vitrine-retro': 'vitrine-contact',
  'vitrine-bureau92': 'vitrine-contact',
  'vitrine-gameretro': 'vitrine-contact',
  'vitrine-cv': 'vitrine-contact',
  'vitrine-pro-entrepreneur': 'vitrine-contact',
  'vitrine-pro-tech': 'vitrine-contact',
  'vitrine-pro-beaute': 'vitrine-contact',
  'vitrine-pro-mariage': 'vitrine-contact',
  'vitrine-pro-sante': 'vitrine-contact',
  'vitrine-paysager': 'vitrine-contact',
  'cours-danse': 'cours',
  'cours-peinture': 'cours',
  'cours-equitation': 'cours',
  'cours-yoga': 'cours',
  'cours-cuisine': 'cours',
  'cours-web': 'cours',
  'cours-langues': 'cours',
  'cours-piano': 'cours',
  'cours-coach': 'cours',
  'vitrine-boulangerie': 'resto',
  'vitrine-foodtruck': 'resto',
  'vitrine-resto': 'resto',
  'vitrine-bistro': 'resto',
  'agricole': 'vitrine-contact',
  'vitrine-avocat': 'profession',
  'salon-coiffure': 'profession',
  'reservation-restaurant': 'reservation',
  'reservation-location': 'reservation',
  'reservation-location-astro': 'reservation',
  'reservation-service': 'reservation',
  'reservation-spectacle': 'reservation',
  'cagnotte-classique': 'cagnotte',
  'cagnotte-cause': 'cagnotte',
  'cagnotte-horizon': 'cagnotte',
  'enchere-galerie': 'enchere',
  'enchere-live': 'enchere',
  'annonces-classique': 'annonces',
  'annonces-auto-classique': 'annonces',
  'annonces-auto-showroom': 'annonces',
  'annonces-auto-lease': 'annonces',
  'annonces-volt': 'annonces',
  'annonces-neon': 'annonces',
  'annonces-allegro': 'annonces',
  'annonces-services-neo': 'annonces',
  'annonces-chalet': 'annonces',
  'annonces-immeuble': 'annonces',
  'annonces-immo-classique': 'annonces',
};

const FAMILLE_DE_GROUPE = {
  'boutique-perso': 'boutique',
  'boutique-generique': 'boutique',
  'boutique-industrie': 'boutique',
  'multi-vendeur': 'mv',
  'vitrine-perso': 'vitrine',
  'vitrine': 'vitrine',
  'vitrine-contact': 'vitrine',
  'cours': 'vitrine',
  'resto': 'vitrine',
  'profession': 'vitrine',
  'reservation': 'vitrine',
  'cagnotte': 'cagnotte',
  'enchere': 'encheres',
  'annonces': 'annonces',
};

// Location de biens : famille à part (grille de paliers), même si leur groupe est « reservation »
const estLocation = (id) => String(id || '').indexOf('reservation-location') === 0;

/** { famille, groupe, connu } pour un id de template. famille = null quand le gestionnaire n'a pas encore de template. */
function familleDe(templateId) {
  const id = String(templateId || '').trim();
  if (!id) return { famille: null, groupe: null, connu: false };
  if (estLocation(id)) return { famille: 'locations', groupe: GROUPE_DE[id] || 'reservation', connu: true };
  if (Object.prototype.hasOwnProperty.call(GROUPE_DE, id)) {
    const groupe = GROUPE_DE[id];
    return { famille: FAMILLE_DE_GROUPE[groupe] || 'inconnue', groupe, connu: !!FAMILLE_DE_GROUPE[groupe] };
  }
  // Alias déjà utilisé côté multivendeur (services/studio_addons.js : SITE_TEMPLATES_MV)
  if (id === 'multivendeur-premium') return { famille: 'mv', groupe: 'multi-vendeur', connu: true };
  // Nouveaux templates de ces familles : reconnus par préfixe (même règle que le reste du code)
  if (id.indexOf('boutique-') === 0) return { famille: 'boutique', groupe: null, connu: true };
  if (id.indexOf('enchere-') === 0) return { famille: 'encheres', groupe: 'enchere', connu: true };
  if (id.indexOf('annonces-') === 0) return { famille: 'annonces', groupe: 'annonces', connu: true };
  if (id.indexOf('cagnotte-') === 0) return { famille: 'cagnotte', groupe: 'cagnotte', connu: true };
  if (id.indexOf('multi-vendeur') === 0 || id.indexOf('multivendeur') === 0) return { famille: 'mv', groupe: 'multi-vendeur', connu: true };
  return { famille: 'inconnue', groupe: null, connu: false };
}

module.exports = { GROUPE_DE, FAMILLE_DE_GROUPE, familleDe, estLocation };