// src/addons/vitrine/AddonsReservationVitrine.tsx
// e-Vend Studio — « Vitrine Réservation » et « Vitrine Abonnement » dans un site vitrine.
// Une seule ligne à ajouter dans un template : mots neutres, thème du template, rien d'affiché si les add-ons sont désactivés.
// ⚠️ Tout nouveau template branché ici doit aussi être ajouté à TEMPLATES_ADDON_RESERVATION dans routes/reservations.js.

import AddonReservationEcole, { AddonReservationTheme, AddonReservationData } from '../reservation-ecole/AddonReservationEcole';
import AddonAbonnementEcole from '../abonnement-ecole/AddonAbonnementEcole';

export interface PropsReservationVitrine {
  siteId?: number | string;
  reservationActive?: boolean;
  abonnementActif?: boolean;
}

export default function AddonsReservationVitrine({ siteId, reservationActive, abonnementActif, theme, idReservation, idAbonnement, choix }:
  PropsReservationVitrine & { theme: AddonReservationTheme; idReservation: string; idAbonnement: string; choix?: AddonReservationData['choix'] }) {
  if (!siteId) return null;
  return (
    <>
      {reservationActive && (
        <div id={idReservation} style={{ scrollMarginTop: 68, textAlign: 'left' }}>
          <AddonReservationEcole theme={theme}
            data={{ siteId, reservationActive, generique: true, titreLabel: 'Disponibilités', titre: 'Réservez', titreAccent: 'en ligne', labelBoutonHeader: '', choix }} />
        </div>
      )}
      {abonnementActif && (
        <div id={idAbonnement} style={{ scrollMarginTop: 68 }}>
          <AddonAbonnementEcole theme={theme} data={{ siteId, abonnementActif, titreLabel: 'Forfaits', titre: 'Nos', titreAccent: 'abonnements' }} />
        </div>
      )}
    </>
  );
}