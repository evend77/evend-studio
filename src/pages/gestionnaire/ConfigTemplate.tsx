// src/pages/gestionnaire/ConfigTemplate.tsx
// e-Vend Studio — Page "Modifier mon site" (router de config templates)
// Extrait de AppVendeurStudio.tsx pour alléger le fichier principal

import React from 'react';
import ConfigTemplateVitrine            from '../studio/ConfigTemplateVitrine';
import ConfigTemplateReservation        from '../studio/ConfigTemplateReservation';
import ConfigTemplateLocationAstro      from './ConfigTemplateLocationAstro';
import ConfigTemplateSpectacle          from './ConfigTemplateSpectacle';
import ConfigTemplateReservationTable   from './ConfigTemplateReservationTable';
import ConfigTemplatePriseRdv           from './ConfigTemplatePriseRdv';
import ConfigTemplateCagnottePro        from '../studio/ConfigTemplateCagnottePro';
import ConfigTemplateBoutiqueSimple     from '../studio/ConfigTemplateBoutiqueSimple';
import ConfigTemplateAgricole           from './ConfigTemplateAgricole';
import ConfigTemplateVitrineProSante    from './ConfigTemplateVitrineProSante';
import ConfigTemplateVitrineProMariage  from './ConfigTemplateVitrineProMariage';
import ConfigTemplateVitrineProBeaute   from './ConfigTemplateVitrineProBeaute';
import ConfigTemplateVitrineProTech     from './ConfigTemplateVitrineProTech';
import ConfigTemplateVitrineProEntrepreneur from './ConfigTemplateVitrineProEntrepreneur';
import MesEncheresSite                 from './MesEncheresSite';
import MesAnnoncesSite                 from './MesAnnoncesSite';
import ConfigTemplateSalon              from './ConfigTemplateSalon';
import ConfigTemplatePaysager           from './ConfigTemplatePaysager';
import ConfigTemplateAvocat             from './ConfigTemplateAvocat';
import ConfigTemplateResto              from './ConfigTemplateResto';
import ConfigTemplateBistro             from './ConfigTemplateBistro';
import ConfigTemplatePiano            from './ConfigTemplatePiano';
import ConfigTemplateLangues          from './ConfigTemplateLangues';
import ConfigTemplateFormationWeb       from './ConfigTemplateFormationWeb';
import ConfigTemplateEcoleCuisine       from './ConfigTemplateEcoleCuisine';
import ConfigTemplateStudioYoga         from './ConfigTemplateStudioYoga';
import ConfigTemplateEquitation         from './ConfigTemplateEquitation';
import ConfigTemplateEcolePeinture      from './ConfigTemplateEcolePeinture';
import ConfigTemplateEcoleDanse         from './ConfigTemplateEcoleDanse';
import ConfigTemplateFoodTruck          from './ConfigTemplateFoodTruck';
import ConfigTemplateBoulangerie        from './ConfigTemplateBoulangerie';
import ConfigTemplateCoachVie          from './ConfigTemplateCoachVie';
import ConfigTemplatePortfolio          from './ConfigTemplatePortfolio';
import ConfigTemplateCV                 from './ConfigTemplateCV';
import ConfigTemplateCarte              from './ConfigTemplateCarte';
import ConfigTemplateEvenementiel       from './ConfigTemplateEvenementiel';
import ConfigTemplateRetro              from './ConfigTemplateRetro';
import ConfigTemplateBureau92           from './ConfigTemplateBureau92';
import ConfigTemplateGameRetro          from './ConfigTemplateGameRetro';
import ConfigTemplateGarderie           from './ConfigTemplateGarderie';
import ConfigTemplateCahier             from './ConfigTemplateCahier';
import ConfigTemplateIngenierie         from './ConfigTemplateIngenierie';
import ConfigTemplateCinema             from './ConfigTemplateCinema';
import ConfigTemplateStudioJeux         from './ConfigTemplateStudioJeux';
import ConfigTemplateTerminal           from './ConfigTemplateTerminal';
import ConfigTemplateEgypte             from './ConfigTemplateEgypte';
import ConfigTemplateNettoyage          from './ConfigTemplateNettoyage';
import ConfigTemplateLunetterie         from './ConfigTemplateLunetterie';
import ConfigTemplatePourvoirie         from './ConfigTemplatePourvoirie';
import ConfigTemplateVoyage             from './ConfigTemplateVoyage';
import ConfigTemplateComptable          from './ConfigTemplateComptable';
import ConfigTemplateInformatique       from './ConfigTemplateInformatique';
import ConfigTemplateElectricien        from './ConfigTemplateElectricien';
import ConfigTemplateFete               from './ConfigTemplateFete';
import ConfigTemplateFriperie           from './ConfigTemplateFriperie';
import ConfigTemplatePlombier           from './ConfigTemplatePlombier';
import ConfigTemplateSerrurier          from './ConfigTemplateSerrurier';
import ConfigTemplateResidence          from './ConfigTemplateResidence';
import ConfigTemplateMagicien           from './ConfigTemplateMagicien';
import ConfigTemplateTransporteur       from './ConfigTemplateTransporteur';

// Page personnalisée : l'éditeur (Puck) n'est téléchargé que lorsqu'on l'ouvre
const ConfigTemplatePagePerso = React.lazy(() => import('./ConfigTemplatePagePerso'));

// Si le téléchargement de l'éditeur échoue (ex. : mise à jour du site pendant la visite), le tableau de bord reste affiché
class GardeChargement extends React.Component<{ children: React.ReactNode }, { erreur: boolean }> {
  state = { erreur: false };
  static getDerivedStateFromError() { return { erreur: true }; }
  render() {
    if (!this.state.erreur) return this.props.children as React.ReactElement;
    return (
      <div style={{ padding: 40, textAlign: 'center', fontFamily: "'Inter',sans-serif", color: '#666' }}>
        <p>L'éditeur n'a pas pu s'ouvrir.</p>
        <button type="button" onClick={() => window.location.reload()} style={{ padding: '8px 16px', borderRadius: 8, border: '1.5px solid #e5e7eb', background: '#fff', cursor: 'pointer' }}>Recharger la page</button>
      </div>
    );
  }
}

const API_BASE = '/api';

interface Props {
  vendeurId: number;
  templateId: string;
  resetConfirm: boolean;
  resetLoading: boolean;
  resetDone: boolean;
  setResetConfirm: (v: boolean) => void;
  onResetConfig: () => void;
}

function BoutonResetConfig({ resetDone, resetConfirm, resetLoading, setResetConfirm, onResetConfig }: Omit<Props, 'vendeurId' | 'templateId'>) {
  if (resetDone) return (
    <div style={{ background: '#ecfdf5', border: '1px solid #10b981', borderRadius: 8, padding: '8px 14px', display: 'flex', alignItems: 'center', gap: 8, fontFamily: "'Inter',sans-serif", fontSize: 12, color: '#065f46' }}>
      ✅ Config réinitialisée! Rechargement...
    </div>
  );
  if (resetConfirm) return (
    <div style={{ background: '#fef2f2', border: '1px solid #fca5a5', borderRadius: 8, padding: '10px 14px', fontFamily: "'Inter',sans-serif", display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
      <span style={{ fontSize: 12, color: '#991b1b', fontWeight: 600 }}>⚠️ Effacer toute la config? Cette action est irréversible.</span>
      <div style={{ display: 'flex', gap: 6 }}>
        <button onClick={onResetConfig} disabled={resetLoading}
          style={{ padding: '6px 14px', borderRadius: 6, background: '#dc2626', border: 'none', color: '#fff', fontSize: 11, fontWeight: 700, cursor: 'pointer' }}>
          {resetLoading ? '⏳...' : '✓ Confirmer'}
        </button>
        <button onClick={() => setResetConfirm(false)}
          style={{ padding: '6px 12px', borderRadius: 6, background: '#f3f4f6', border: 'none', color: '#555', fontSize: 11, fontWeight: 600, cursor: 'pointer' }}>
          Annuler
        </button>
      </div>
    </div>
  );
  return (
    <button onClick={() => setResetConfirm(true)}
      style={{ padding: '7px 14px', borderRadius: 8, background: 'transparent', border: '1.5px solid #fca5a5', color: '#dc2626', fontSize: 11, fontWeight: 600, cursor: 'pointer', fontFamily: "'Inter',sans-serif", display: 'flex', alignItems: 'center', gap: 6, whiteSpace: 'nowrap' }}
      onMouseEnter={e => (e.currentTarget as HTMLButtonElement).style.background = '#fef2f2'}
      onMouseLeave={e => (e.currentTarget as HTMLButtonElement).style.background = 'transparent'}>
      🗑️ Réinitialiser la config
    </button>
  );
}

function BarreTemplate({ nom, couleur, resetProps }: { nom: string; couleur: string; resetProps: Omit<Props, 'vendeurId' | 'templateId'> }) {
  return (
    <div style={{ padding: '8px 16px', background: '#fff', borderBottom: '1px solid #f0f0f0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
      <span style={{ fontFamily: "'Inter',sans-serif", fontSize: 12, color: '#888', fontWeight: 500 }}>
        Template : <strong style={{ color: couleur }}>{nom}</strong>
      </span>
      <BoutonResetConfig {...resetProps} />
    </div>
  );
}

export default function ConfigTemplate({ vendeurId, templateId, ...resetProps }: Props) {
  const apiBase = API_BASE;

  const onSauvegarde = async (cfg: any) => {
    const token = localStorage.getItem('token');
    const res = await fetch(`${apiBase}/studio/sites/${vendeurId}/config`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      credentials: 'include',
      body: JSON.stringify({ config: cfg, template_id: templateId }),
    });
    if (!res.ok) throw new Error('Erreur sauvegarde');
  };

  const wrapper = (nom: string, couleur: string, enfant: React.ReactNode) => (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <BarreTemplate nom={nom} couleur={couleur} resetProps={resetProps} />
      <div style={{ flex: 1, overflow: 'hidden' }}>{enfant}</div>
    </div>
  );

  // ── Groupes ──
  const groupeVitrinePro  = ['vitrine-pro-entrepreneur','vitrine-pro-tech','vitrine-pro-beaute','vitrine-pro-mariage','vitrine-pro-sante','salon-coiffure','vitrine-paysager','vitrine-avocat','vitrine-resto','vitrine-bistro','cours-piano','cours-langues','cours-web','cours-cuisine','cours-yoga','cours-equitation','cours-peinture','cours-danse','vitrine-foodtruck','vitrine-boulangerie','cours-coach'];
  const groupeCagnotte    = ['cagnotte-personnel','cagnotte-projet','cagnotte-communaute','cagnotte-environnement','cagnotte-urgence'];
  const groupeReservation = ['reservation-restaurant','reservation-location','reservation-service','reservation-spectacle'];
  const groupeBoutique    = ['boutique-simple','boutique-complete','agricole'];
  const groupeEnchere     = ['enchere-galerie','enchere-live'];

  // ── Page personnalisée (blocs) ──
  if (templateId === 'vitrine-perso') {
    return wrapper('Page personnalisée', '#a8873f', (
      <GardeChargement>
        <React.Suspense fallback={<div style={{ padding: 40, textAlign: 'center', fontFamily: "'Inter',sans-serif", color: '#666' }}>Ouverture de l'éditeur…</div>}>
          <ConfigTemplatePagePerso key={templateId} vendeurId={vendeurId.toString()} />
        </React.Suspense>
      </GardeChargement>
    ));
  }

  // ── Portfolio ──
  if (templateId === 'vitrine-portfolio') {
    return wrapper('Portfolio', '#c9a96e', <ConfigTemplatePortfolio key={templateId} vendeurId={vendeurId.toString()} onSauvegarde={onSauvegarde} />);
  }

  // ── CV Professionnel ──
  if (templateId === 'vitrine-cv') {
    return wrapper('CV Professionnel', '#1f4e79', <ConfigTemplateCV key={templateId} vendeurId={vendeurId.toString()} onSauvegarde={onSauvegarde} />);
  }

  // ── Carte & Présentation ──
  if (templateId === 'vitrine-carte') {
    return wrapper('Carte & Présentation', '#6b4f38', <ConfigTemplateCarte key={templateId} vendeurId={vendeurId.toString()} onSauvegarde={onSauvegarde} />);
  }

  // ── Événementiel ──
  if (templateId === 'vitrine-evenementiel') {
    return wrapper('Événementiel', '#c9a45c', <ConfigTemplateEvenementiel key={templateId} vendeurId={vendeurId.toString()} onSauvegarde={onSauvegarde} />);
  }

  // ── Rétro ──
  if (templateId === 'vitrine-retro') {
    return wrapper('Rétro', '#008080', <ConfigTemplateRetro key={templateId} vendeurId={vendeurId.toString()} onSauvegarde={onSauvegarde} />);
  }

  // ── Bureau 92 ──
  if (templateId === 'vitrine-bureau92') {
    return wrapper('Bureau 92', '#46286e', <ConfigTemplateBureau92 key={templateId} vendeurId={vendeurId.toString()} onSauvegarde={onSauvegarde} />);
  }

  // ── Game Rétro ──
  if (templateId === 'vitrine-gameretro') {
    return wrapper('Game Rétro', '#ff3b4e', <ConfigTemplateGameRetro key={templateId} vendeurId={vendeurId.toString()} onSauvegarde={onSauvegarde} />);
  }

  // ── Bureau d'ingénierie ──
  if (templateId === 'vitrine-ingenierie') {
    return wrapper("Bureau d'ingénierie", '#ff7a1a', <ConfigTemplateIngenierie key={templateId} vendeurId={vendeurId.toString()} onSauvegarde={onSauvegarde} />);
  }

  // ── Cinéma rétro ──
  if (templateId === 'vitrine-cinema') {
    return wrapper('Cinéma rétro', '#e63946', <ConfigTemplateCinema key={templateId} vendeurId={vendeurId.toString()} onSauvegarde={onSauvegarde} />);
  }

  // ── Studio de jeux ──
  if (templateId === 'vitrine-studiojeux') {
    return wrapper('Studio de jeux', '#46f08a', <ConfigTemplateStudioJeux key={templateId} vendeurId={vendeurId.toString()} onSauvegarde={onSauvegarde} />);
  }

  // ── Terminal (développeur) ──
  if (templateId === 'vitrine-terminal') {
    return wrapper('Terminal', '#3dff7a', <ConfigTemplateTerminal key={templateId} vendeurId={vendeurId.toString()} onSauvegarde={onSauvegarde} />);
  }

  // ── Égypte (musée, exposition) ──
  if (templateId === 'vitrine-egypte') {
    return wrapper('Égypte', '#d9a441', <ConfigTemplateEgypte key={templateId} vendeurId={vendeurId.toString()} onSauvegarde={onSauvegarde} />);
  }
  if (templateId === 'vitrine-nettoyage') {
    return wrapper('Nettoyage', '#12b5c8', <ConfigTemplateNettoyage key={templateId} vendeurId={vendeurId.toString()} onSauvegarde={onSauvegarde} />);
  }
  if (templateId === 'vitrine-lunetterie') {
    return wrapper('Lunetterie', '#ff3d6e', <ConfigTemplateLunetterie key={templateId} vendeurId={vendeurId.toString()} onSauvegarde={onSauvegarde} />);
  }
  if (templateId === 'vitrine-pourvoirie') {
    return wrapper('Pourvoirie', '#e0742b', <ConfigTemplatePourvoirie key={templateId} vendeurId={vendeurId.toString()} onSauvegarde={onSauvegarde} />);
  }
  if (templateId === 'vitrine-voyage') {
    return wrapper('Agence de voyages', '#ff6a3d', <ConfigTemplateVoyage key={templateId} vendeurId={vendeurId.toString()} onSauvegarde={onSauvegarde} />);
  }
  if (templateId === 'vitrine-comptable') {
    return wrapper('Bureau de comptable', '#5fa9a1', <ConfigTemplateComptable key={templateId} vendeurId={vendeurId.toString()} onSauvegarde={onSauvegarde} />);
  }
  if (templateId === 'vitrine-informatique') {
    return wrapper('Services informatiques', '#ff7a2f', <ConfigTemplateInformatique key={templateId} vendeurId={vendeurId.toString()} onSauvegarde={onSauvegarde} />);
  }
  if (templateId === 'vitrine-electricien') {
    return wrapper('Électricien', '#1fd39b', <ConfigTemplateElectricien key={templateId} vendeurId={vendeurId.toString()} onSauvegarde={onSauvegarde} />);
  }
  if (templateId === 'vitrine-fete') {
    return wrapper('Fêtes d\'enfants', '#b9a6f2', <ConfigTemplateFete key={templateId} vendeurId={vendeurId.toString()} onSauvegarde={onSauvegarde} />);
  }
  if (templateId === 'vitrine-friperie') {
    return wrapper('Friperie', '#e2492f', <ConfigTemplateFriperie key={templateId} vendeurId={vendeurId.toString()} onSauvegarde={onSauvegarde} />);
  }
  if (templateId === 'vitrine-magicien') {
    return wrapper('Magicien / Artiste de scène', '#7c3aed', <ConfigTemplateMagicien key={templateId} vendeurId={vendeurId.toString()} onSauvegarde={onSauvegarde} />);
  }
  if (templateId === 'vitrine-residence') {
    return wrapper('Résidence pour aînés', '#4f7a5a', <ConfigTemplateResidence key={templateId} vendeurId={vendeurId.toString()} onSauvegarde={onSauvegarde} />);
  }
  if (templateId === 'vitrine-serrurier') {
    return wrapper('Serrurier 24/7', '#e2a93b', <ConfigTemplateSerrurier key={templateId} vendeurId={vendeurId.toString()} onSauvegarde={onSauvegarde} />);
  }

  if (templateId === 'vitrine-plombier') {
    return wrapper('Plombier', '#1f8fe0', <ConfigTemplatePlombier key={templateId} vendeurId={vendeurId.toString()} onSauvegarde={onSauvegarde} />);
  }
  if (templateId === 'vitrine-transporteur') {
    return wrapper('Transporteur', '#f5b82e', <ConfigTemplateTransporteur key={templateId} vendeurId={vendeurId.toString()} onSauvegarde={onSauvegarde} />);
  }

  // ── Cahier de notes ──
  if (templateId === 'vitrine-cahier') {
    return wrapper('Cahier de notes', '#2f6fe0', <ConfigTemplateCahier key={templateId} vendeurId={vendeurId.toString()} onSauvegarde={onSauvegarde} />);
  }

  // ── Garderie ──
  if (templateId === 'vitrine-garderie') {
    return wrapper('Garderie', '#ff8a3d', <ConfigTemplateGarderie key={templateId} vendeurId={vendeurId.toString()} onSauvegarde={onSauvegarde} />);
  }

  // ── Agricole ──
  if (templateId === 'agricole') {
    return <ConfigTemplateAgricole key="agricole" vendeurId={vendeurId.toString()} onSauvegarde={onSauvegarde} />;
  }

  // ── Boutique ──
  if (groupeBoutique.includes(templateId)) {
    return <ConfigTemplateBoutiqueSimple key={templateId} vendeurId={vendeurId.toString()} templateId={templateId} onSauvegarde={onSauvegarde} />;
  }

  // ── Vitrine Pro & Cours ──
  if (groupeVitrinePro.includes(templateId)) {
    if (templateId === 'vitrine-pro-sante')
      return wrapper('Pro Santé', '#1e6fa8', <ConfigTemplateVitrineProSante key={templateId} vendeurId={vendeurId.toString()} onSauvegarde={onSauvegarde} />);
    if (templateId === 'vitrine-pro-mariage')
      return wrapper('Pro Mariage', '#8b6914', <ConfigTemplateVitrineProMariage key={templateId} vendeurId={vendeurId.toString()} onSauvegarde={onSauvegarde} />);
    if (templateId === 'vitrine-pro-beaute')
      return wrapper('Pro Beauté', '#f4a5a0', <ConfigTemplateVitrineProBeaute key={templateId} vendeurId={vendeurId.toString()} onSauvegarde={onSauvegarde} />);
    if (templateId === 'vitrine-pro-tech')
      return wrapper('Pro Tech / SaaS', '#c026d3', <ConfigTemplateVitrineProTech key={templateId} vendeurId={vendeurId.toString()} onSauvegarde={onSauvegarde} />);
    if (templateId === 'salon-coiffure')
      return wrapper('Salon de Coiffure', '#e8820a', <ConfigTemplateSalon key={templateId} vendeurId={vendeurId.toString()} onSauvegarde={onSauvegarde} />);
    if (templateId === 'vitrine-paysager')
      return wrapper('Entretien Paysager', '#b5e24a', <ConfigTemplatePaysager key={templateId} vendeurId={vendeurId.toString()} onSauvegarde={onSauvegarde} />);
    if (templateId === 'vitrine-avocat')
      return wrapper("Bureau d'Avocat", '#c9a84c', <ConfigTemplateAvocat key={templateId} vendeurId={vendeurId.toString()} onSauvegarde={onSauvegarde} />);
    if (templateId === 'vitrine-resto')
      return wrapper('Restaurant & Fast Food', '#e8820a', <ConfigTemplateResto key={templateId} vendeurId={vendeurId.toString()} onSauvegarde={onSauvegarde} />);
    if (templateId === 'vitrine-bistro')
      return wrapper('Bistro & Café', '#8b6914', <ConfigTemplateBistro key={templateId} vendeurId={vendeurId.toString()} onSauvegarde={onSauvegarde} />);
    if (templateId === 'cours-piano')
      return <ConfigTemplatePiano key={templateId} vendeurId={vendeurId.toString()} onSauvegarde={onSauvegarde} />;
    if (templateId === 'cours-langues')
      return <ConfigTemplateLangues key={templateId} vendeurId={vendeurId.toString()} onSauvegarde={onSauvegarde} />;
    if (templateId === 'cours-web')
      return <ConfigTemplateFormationWeb key={templateId} vendeurId={vendeurId.toString()} onSauvegarde={onSauvegarde} />;
    if (templateId === 'cours-cuisine')
      return <ConfigTemplateEcoleCuisine key={templateId} vendeurId={vendeurId.toString()} onSauvegarde={onSauvegarde} />;
    if (templateId === 'cours-yoga')
      return wrapper('Studio Yoga & Pilates', '#c17f5a', <ConfigTemplateStudioYoga key={templateId} vendeurId={vendeurId.toString()} onSauvegarde={onSauvegarde} />);
    if (templateId === 'cours-equitation')
      return <ConfigTemplateEquitation key={templateId} vendeurId={vendeurId.toString()} onSauvegarde={onSauvegarde} />;
    if (templateId === 'cours-peinture')
      return <ConfigTemplateEcolePeinture key={templateId} vendeurId={vendeurId.toString()} onSauvegarde={onSauvegarde} />;
    if (templateId === 'cours-danse')
      return <ConfigTemplateEcoleDanse key={templateId} vendeurId={vendeurId.toString()} onSauvegarde={onSauvegarde} />;
    if (templateId === 'vitrine-foodtruck')
      return wrapper('Food Truck', '#ff6b00', <ConfigTemplateFoodTruck key={templateId} vendeurId={vendeurId.toString()} onSauvegarde={onSauvegarde} />);
    if (templateId === 'vitrine-boulangerie')
      return wrapper('Boulangerie & Pâtisserie', '#8b4513', <ConfigTemplateBoulangerie key={templateId} vendeurId={vendeurId.toString()} onSauvegarde={onSauvegarde} />);
    if (templateId === 'cours-coach')
      return <ConfigTemplateCoachVie key={templateId} vendeurId={vendeurId.toString()} onSauvegarde={onSauvegarde} />;
    return wrapper('Pro Entrepreneur', '#b45309', <ConfigTemplateVitrineProEntrepreneur key={templateId} vendeurId={vendeurId.toString()} onSauvegarde={onSauvegarde} />);
  }

  // ── Enchères ──
  if (templateId.startsWith('annonces-')) {
    return <MesAnnoncesSite key={templateId} gestionnaireId={vendeurId} templateId={templateId} />;
  }

  if (groupeEnchere.includes(templateId)) {
    // Lots, apparence et réglages : page « Mes enchères » (les lots sont dans la base, plus dans la config du site)
    return <MesEncheresSite key={templateId} gestionnaireId={vendeurId} templateId={templateId} />;
  }

  // ── Cagnotte ──
  if (groupeCagnotte.includes(templateId)) {
    return <ConfigTemplateCagnottePro key={templateId} vendeurId={vendeurId.toString()} onSauvegarde={onSauvegarde} />;
  }

  // ── Location d'astronomie (avant le groupe Réservation) ──
  if (templateId === 'reservation-location-astro') {
    return <ConfigTemplateLocationAstro key={templateId} vendeurId={vendeurId.toString()} templateId={templateId} onSauvegarde={onSauvegarde} />;
  }

  // ── Réservation ──
  if (groupeReservation.includes(templateId)) {
    if (templateId === 'reservation-service')
      return <ConfigTemplatePriseRdv key={templateId} vendeurId={vendeurId.toString()} onSauvegarde={onSauvegarde} />;
    if (templateId === 'reservation-restaurant')
      return <ConfigTemplateReservationTable key={templateId} vendeurId={vendeurId.toString()} onSauvegarde={onSauvegarde} />;
    if (templateId === 'reservation-spectacle')
      return <ConfigTemplateSpectacle key={templateId} vendeurId={vendeurId.toString()} onSauvegarde={onSauvegarde} />;
    return <ConfigTemplateReservation key={templateId} vendeurId={vendeurId.toString()} templateId={templateId} onSauvegarde={onSauvegarde} />;
  }

  // ── Défaut → Vitrine Simple ──
  return (
    <ConfigTemplateVitrine
      vendeurId={vendeurId.toString()}
      onSauvegarde={async (config) => {
        const token = localStorage.getItem('token');
        const res = await fetch(`${apiBase}/studio/sites/${vendeurId}/config`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          credentials: 'include',
          body: JSON.stringify(config),
        });
        if (!res.ok) throw new Error('Erreur sauvegarde');
      }}
    />
  );
}