// CHEMIN : src/AppGestionnaireStudio.tsx
import React, { useState, useCallback, useEffect, useRef } from 'react';
import Dashboard          from './pages/gestionnaire/Dashboard';
import PageChoisirTemplate        from './pages/gestionnaire/PageChoisirTemplate';
import ConfigTemplate          from './pages/gestionnaire/ConfigTemplate';
import MonDomaine          from './pages/gestionnaire/MonDomaine';
import MesServices         from './pages/gestionnaire/MesServices';
import ProgressionConfig     from './pages/gestionnaire/ProgressionConfig';
import ImportEvend          from './pages/gestionnaire/ImportEvend';
import ModalUnsplash from './components/ModalUnsplash';
import BandeauEssai  from './components/BandeauEssai';
import ConfigStoreEffects from './pages/gestionnaire/ConfigStoreEffects';

// ── Imports composants vendeur présents dans e-Vend Studio ──
const API_BASE = '/api';

// ── e-Vend Studio ──
import MaCagnotte                   from './pages/gestionnaire/MaCagnotte';
import MesEncheresSite from './pages/gestionnaire/MesEncheresSite';
import MesAnnoncesSite from './pages/gestionnaire/MesAnnoncesSite';
import { ouvrirApercu } from './utils/apercu';
import ConfigMesPagesCagnotte         from './pages/gestionnaire/ConfigMesPagesCagnotte';
import ModelesCourrielStudio from './pages/gestionnaire/ModelesCourrielStudio';
import GestionReservations   from './pages/studio/GestionReservations';
import MesBilletsSpectacle   from './pages/gestionnaire/MesBilletsSpectacle';
import MesReservationsTable  from './pages/gestionnaire/MesReservationsTable';
import MesRendezVous         from './pages/gestionnaire/MesRendezVous';
import MesReservationsEcole  from './pages/gestionnaire/MesReservationsEcole';
import MesAbonnementsEcole   from './pages/gestionnaire/MesAbonnementsEcole';
import MesSponsorsGestionnaire from './pages/gestionnaire/MesSponsorsGestionnaire';
import AnalytiqueGestionnaire from './pages/gestionnaire/AnalytiqueGestionnaire';
import ChatbotConfig from './pages/gestionnaire/ChatbotConfig';
import ConfigurationPaiements from './pages/gestionnaire/ConfigurationPaiements';
import MesAcheteurs                  from './pages/studio/MesAcheteurs';
import StudioConfigPage404   from './pages/gestionnaire/StudioConfigPage404';
import StudioConfigMaintenance from './pages/gestionnaire/StudioConfigMaintenance';
import StudioMesPolitiques  from './pages/gestionnaire/StudioMesPolitiques';
import StudioMesPages       from './pages/gestionnaire/StudioMesPages';
import StudioSeoSite        from './pages/gestionnaire/StudioSeoSite';
import StudioCookiesSite    from './pages/gestionnaire/StudioCookiesSite';
import StudioGestionPhotosVendeur from './pages/gestionnaire/StudioGestionPhotosGestionnaire';
import StudioConfigGenerale      from './pages/gestionnaire/StudioConfigGenerale';
import StudioConfigMultivendeur  from './pages/gestionnaire/StudioConfigMultivendeur';
import EbayGestionnaire         from './pages/gestionnaire/EbayGestionnaire';
import EtsyGestionnaire         from './pages/gestionnaire/EtsyGestionnaire';
import PwaGestionnaire         from './pages/gestionnaire/PwaGestionnaire';
import FaviconGestionnaire     from './pages/gestionnaire/FaviconGestionnaire';
import EffetsBoutiqueGestionnaire from './pages/gestionnaire/EffetsBoutiqueGestionnaire';
import StudioMonCompte          from './pages/gestionnaire/StudioMonCompte';
import StudioBlogSousVendeur    from './pages/gestionnaire/StudioBlogCollaborateur';
import StudioFaqSousVendeur     from './pages/gestionnaire/StudioFaqCollaborateur';
import StudioBlogCollabMV       from './pages/gestionnaire/StudioBlogCollabMV';
import StudioFaqCollabMV        from './pages/gestionnaire/StudioFaqCollabMV';
import SurveillanceChats        from './pages/gestionnaire/SurveillanceChats';
import ChatAvecCollaborateur    from './pages/gestionnaire/ChatAvecCollaborateur';
import StudioSignalements       from './pages/gestionnaire/StudioSignalements';
import StudioContactMessages   from './pages/gestionnaire/StudioContactMessages';
import StudioModelesCourriel   from './pages/gestionnaire/StudioModelesCourriel';
import StudioEncheres          from './pages/gestionnaire/StudioEncheres';
import StudioMVProduits        from './pages/gestionnaire/StudioMVProduits';
import StudioMVCommandes       from './pages/gestionnaire/StudioMVCommandes';
import StudioMVAvis            from './pages/gestionnaire/StudioMVAvis';
import StudioMVQuestions       from './pages/gestionnaire/StudioMVQuestions';
import StudioMVOffres          from './pages/gestionnaire/StudioMVOffres';
import StudioMVPlansCollab     from './pages/gestionnaire/StudioMVPlansCollab';
import StudioMVAcheteurs       from './pages/gestionnaire/StudioMVAcheteurs';
import StudioMVNegociations    from './pages/gestionnaire/StudioMVNegociations';
import StudioSousVendeurs       from './pages/gestionnaire/StudioCollaborateurs';
import StudioGestionBadges      from './pages/gestionnaire/StudioGestionBadges';
import StudioBadgesAttribues    from './pages/gestionnaire/StudioBadgesAttribues';
import AddOn                    from './pages/gestionnaire/AddOn';
import ConfigMesPagesSimplisse     from './pages/gestionnaire/ConfigMesPagesSimplisse';
import ConfigMesPagesComplete      from './pages/gestionnaire/ConfigMesPagesComplete';
import ConfigMesPagesCatalogue     from './pages/gestionnaire/ConfigMesPagesCatalogue';
import ConfigMesPagesAgricole      from './pages/gestionnaire/ConfigMesPagesAgricole';
import ConfigMesPagesArtisan       from './pages/gestionnaire/ConfigMesPagesArtisan';
import ConfigMesPagesAuto          from './pages/gestionnaire/ConfigMesPagesAuto';
import ConfigMesPagesJouets        from './pages/gestionnaire/ConfigMesPagesJouets';
import ConfigMesPagesGothique       from './pages/gestionnaire/ConfigMesPagesGothique';
import ConfigMesPagesBD from './pages/gestionnaire/ConfigMesPagesBD';
import ConfigMesPagesFuturiste from './pages/gestionnaire/ConfigMesPagesFuturiste';
import ConfigMesPagesTech from './pages/gestionnaire/ConfigMesPagesTech';
import ConfigMesPagesRose from './pages/gestionnaire/ConfigMesPagesRose';
import ConfigMesPagesBonbon from './pages/gestionnaire/ConfigMesPagesBonbon';
import ConfigMesPagesSoleil from './pages/gestionnaire/ConfigMesPagesSoleil';
import ConfigMesPagesSentier from './pages/gestionnaire/ConfigMesPagesSentier';
import ConfigMesPagesChantier from './pages/gestionnaire/ConfigMesPagesChantier';
import ConfigMesPagesCafe from './pages/gestionnaire/ConfigMesPagesCafe';
import ConfigMesPagesSakura from './pages/gestionnaire/ConfigMesPagesSakura';
import ConfigMesPagesSport from './pages/gestionnaire/ConfigMesPagesSport';
import ConfigMesPagesJoyau from './pages/gestionnaire/ConfigMesPagesJoyau';
import ConfigMesPagesEcume from './pages/gestionnaire/ConfigMesPagesEcume';
import ConfigMesPagesAudace from './pages/gestionnaire/ConfigMesPagesAudace';
import ConfigMesPagesCarnaval from './pages/gestionnaire/ConfigMesPagesCarnaval';
import ConfigMesPagesPatchwork from './pages/gestionnaire/ConfigMesPagesPatchwork';
import ConfigMesPagesVigie from './pages/gestionnaire/ConfigMesPagesVigie';
import ConfigMesPagesAurore from './pages/gestionnaire/ConfigMesPagesAurore';
import ConfigMesPagesGalerie from './pages/gestionnaire/ConfigMesPagesGalerie';
import ConfigMesPagesRallye from './pages/gestionnaire/ConfigMesPagesRallye';
import ConfigMesPagesPaon from './pages/gestionnaire/ConfigMesPagesPaon';
import ConfigMesPagesPop from './pages/gestionnaire/ConfigMesPagesPop';
import ConfigMesPagesNocturne from './pages/gestionnaire/ConfigMesPagesNocturne';
import ConfigMesPagesOrbite from './pages/gestionnaire/ConfigMesPagesOrbite';
import ConfigMesPagesRetro from './pages/gestionnaire/ConfigMesPagesRetro';
import ConfigMesPagesArcade from './pages/gestionnaire/ConfigMesPagesArcade';
import ConfigMesPagesVapeur from './pages/gestionnaire/ConfigMesPagesVapeur';
import ConfigMesPagesSimple        from './pages/gestionnaire/ConfigMesPagesSimple';
import BoutiqueMonoProduit         from './pages/gestionnaire/BoutiqueMonoProduit';
import ConfigMesPagesPremium       from './pages/gestionnaire/ConfigMesPagesPremium';
import ConfigMesPagesSimplisseMode from './pages/gestionnaire/ConfigMesPagesSimplisseMode';
import SimplissePlan               from './pages/gestionnaire/SimplissePlan';
import PremiumPlan                 from './pages/gestionnaire/PremiumPlan';
import BrandingEtOptions            from './pages/gestionnaire/BrandingEtOptions';
import CreerAnnonce                from './pages/gestionnaire/CreerAnnonce';
import ConfigMesPagesBeaute        from './pages/gestionnaire/ConfigMesPagesBeaute';
import BeautePlan                  from './pages/gestionnaire/BeautePlan';
import ConfigVerificateurAge        from './pages/gestionnaire/ConfigVerificateurAge';
import ConfigFormulaireContact      from './pages/gestionnaire/ConfigFormulaireContact';
import MessagerieFormulaireContact  from './pages/gestionnaire/MessagerieFormulaireContact';
import ConfigPopupAnnonce           from './pages/gestionnaire/ConfigPopupAnnonce';
import StudioConfigParutionFutur   from './pages/gestionnaire/StudioConfigParutionFutur';
import StudioConfigFavoris         from './pages/gestionnaire/StudioConfigFavoris';
import MVPremiumPlan               from './pages/gestionnaire/MVPremiumPlan';
import ConfigMultiVendeurPremium   from './pages/gestionnaire/ConfigMultiVendeurPremium';
// ── Templates boutique (solo) : système parallèle au MV, tout est préfixé Boutique ──
import BoutiqueListeProduits       from './pages/gestionnaire/BoutiqueListeProduits';
import BoutiqueCreerAnnonce        from './pages/gestionnaire/BoutiqueCreerAnnonce';
import BoutiquePlan                from './pages/gestionnaire/BoutiquePlan';
import BoutiqueEffets              from './pages/gestionnaire/BoutiqueEffets';
import BoutiqueOffres              from './pages/gestionnaire/BoutiqueOffres';
import BoutiqueNegociations        from './pages/gestionnaire/BoutiqueNegociations';
import BoutiqueEncheres            from './pages/gestionnaire/BoutiqueEncheres';
import BoutiqueQuestions           from './pages/gestionnaire/BoutiqueQuestions';
import BoutiqueBlog                from './pages/gestionnaire/BoutiqueBlog';
import BoutiqueChatbot             from './pages/gestionnaire/BoutiqueChatbot';
import BoutiquePopupAnnonce        from './pages/gestionnaire/BoutiquePopupAnnonce';
import BoutiqueFavorisConfig       from './pages/gestionnaire/BoutiqueFavorisConfig';
import BoutiqueAvis                 from './pages/gestionnaire/BoutiqueAvis';
import BoutiqueParutionFutur        from './pages/gestionnaire/BoutiqueParutionFutur';
import BoutiqueVerificateurAge     from './pages/gestionnaire/BoutiqueVerificateurAge';
import BoutiqueFavicon             from './pages/gestionnaire/BoutiqueFavicon';
import BoutiqueEbay                from './pages/gestionnaire/BoutiqueEbay';
import BoutiqueEtsy                from './pages/gestionnaire/BoutiqueEtsy';
import BoutiqueInfolettre          from './pages/gestionnaire/BoutiqueInfolettre';
import BoutiquePerso               from './pages/gestionnaire/BoutiquePerso';
import BoutiquePwa                from './pages/gestionnaire/BoutiquePwa';
import BoutiqueAnalytique         from './pages/gestionnaire/BoutiqueAnalytique';
import BoutiqueEtiquettes         from './pages/gestionnaire/BoutiqueEtiquettes';
import BoutiqueConfigEncheres      from './pages/gestionnaire/BoutiqueConfigEncheres';
import BoutiqueConfigPaiements     from './pages/gestionnaire/BoutiqueConfigPaiements';
import BoutiqueCommandes          from './pages/gestionnaire/BoutiqueCommandes';
import BoutiquePaiements          from './pages/gestionnaire/BoutiquePaiements';
import BoutiquePromos             from './pages/gestionnaire/BoutiquePromos';
import BoutiqueRetours            from './pages/gestionnaire/BoutiqueRetours';
import BoutiqueModale              from './pages/gestionnaire/BoutiqueModale';
import BoutiqueTaxes               from './pages/gestionnaire/BoutiqueTaxes';
import BoutiqueExpedition          from './pages/gestionnaire/BoutiqueExpedition';
// ── Sites VITRINE : menu « VITRINE » (système parallèle au MV et aux boutiques) ──
import VitrinePlan                 from './pages/gestionnaire/VitrinePlan';
import VitrineFavicon              from './pages/gestionnaire/VitrineFavicon';
import VitrinePwa                  from './pages/gestionnaire/VitrinePwa';
import VitrineEffets             from './pages/gestionnaire/VitrineEffets';
import VitrineMessagerie         from './pages/gestionnaire/VitrineMessagerie';
import SmtpVitrine               from './pages/gestionnaire/SmtpVitrine';
import { TEMPLATES, CATEGORIES, templatesDeCategorie } from './pages/PageTemplates';

// =====================================================================
// 🚧 PAGES EN CONSTRUCTION — placeholders compilables
// =====================================================================

function PageEnConstruction({ titre, icone = '🚧', description }: { titre: string; icone?: string; description?: string }) {
  return (
    <div style={{ maxWidth: 700, margin: '60px auto', padding: '0 24px', fontFamily: "'Inter', sans-serif", textAlign: 'center' }}>
      <div style={{ fontSize: 64, marginBottom: 20 }}>{icone}</div>
      <h1 style={{ fontSize: 26, fontWeight: 800, color: '#1a1a2e', marginBottom: 12 }}>{titre}</h1>
      <p style={{ fontSize: 15, color: '#888', marginBottom: 32, lineHeight: 1.6 }}>
        {description || 'Cette section est en cours de développement. Elle sera disponible très bientôt.'}
      </p>
      <div style={{ display: 'inline-block', padding: '10px 24px', background: '#f3f4f6', borderRadius: 20, fontSize: 13, color: '#666', fontWeight: 600 }}>
        🔨 En construction
      </div>
    </div>
  );
}

// ── Placeholders pages gestionnaire ────────────────────────────────────────────────

const MonCompte           = ({ vendeurId }: any) =>
  <PageEnConstruction titre="Mon compte" icone="👤" description="Gérez vos informations personnelles et votre profil gestionnaire." />;

const ListeCommandes      = ({ naviguerVers, vendeurId, onVoirCommande }: any) =>
  <PageEnConstruction titre="Liste des commandes" icone="📋" description="Toutes vos commandes clients apparaîtront ici." />;

const DetailCommande      = ({ commandeId, retourListe }: any) =>
  <PageEnConstruction titre="Détail de la commande" icone="🔍" />;

const PaiementsCommandes  = () =>
  <PageEnConstruction titre="Paiements & commissions" icone="💰" description="Consultez vos paiements reçus et commissions dues." />;

const RetourRemboursements = () =>
  <PageEnConstruction titre="Retours & remboursements" icone="🔄" description="Gérez les demandes de retour de vos clients." />;

const CommandesBrouillons = () =>
  <PageEnConstruction titre="Commandes brouillons" icone="📝" description="Créez des commandes manuelles pour vos clients." />;

const DocumentsVendeur    = () =>
  <PageEnConstruction titre="Documents gestionnaire" icone="📄" description="Vos bons de livraison, factures et autres documents." />;

const ConfigurationGenerale = () =>
  <PageEnConstruction titre="Configuration générale" icone="🔧" description="Paramètres de base de votre boutique : nom, adresse, Stripe Connect." />;

import ListeProduits from './pages/gestionnaire/ListeProduits';
import StudioCategories from './pages/gestionnaire/StudioCategories';
import BulkEditProduits from './pages/gestionnaire/BulkEditProduits';
const ConfigTemplateBoutiquePerso = React.lazy(() => import('./pages/gestionnaire/ConfigTemplateBoutiquePerso'));   // Boutique personnalisée : éditeur par blocs (chargé seulement à l'ouverture)

const Categories          = () =>
  <PageEnConstruction titre="Collections" icone="🗂️" description="Organisez vos produits en collections." />;

const MessagerieAdministration = () =>
  <PageEnConstruction titre="Messagerie administration" icone="🛡️" description="Vos échanges avec l'équipe e-Vend Studio." />;

const MessagerieNotifications  = () =>
  <PageEnConstruction titre="Notifications e-Vend" icone="🔔" description="Toutes vos notifications de la plateforme." />;

const MonForfait          = () =>
  <PageEnConstruction titre="Mon forfait" icone="📊" description="Consultez et modifiez votre plan d'abonnement." />;

const PlansMembership     = ({ naviguerVers }: any) =>
  <PageEnConstruction titre="Plans & membership" icone="💎" description="Comparez les différents forfaits disponibles." />;

const RapportVendeur      = ({ nomVendeur }: any) =>
  <PageEnConstruction titre="Rapport financier" icone="📈" description="Analysez vos performances de vente." />;

const MesAvis             = () =>
  <PageEnConstruction titre="Mes avis" icone="⭐" description="Les avis de vos clients apparaîtront ici." />;

const AvisProduits        = () =>
  <PageEnConstruction titre="Avis produits" icone="📝" description="Avis laissés sur vos produits spécifiques." />;

const MesBlogs            = () =>
  <PageEnConstruction titre="Mes blogs" icone="✍️" description="Créez du contenu pour attirer vos clients." />;

const MaFaq               = () =>
  <PageEnConstruction titre="Ma FAQ" icone="❓" description="Répondez aux questions fréquentes de vos clients." />;

const FacturesVendeur     = ({ naviguerVers }: any) =>
  <PageEnConstruction titre="Factures" icone="🧾" description="Vos factures d'abonnement e-Vend Studio." />;

const MesEncheres         = () =>
  <PageEnConstruction titre="Mes enchères" icone="🔨" description="Gérez vos ventes aux enchères." />;

const ReductionsRabais    = () =>
  <PageEnConstruction titre="Réductions & codes promo" icone="🏷️" description="Créez des codes de réduction pour vos clients." />;

const TagsProduits        = () =>
  <PageEnConstruction titre="Tags produits" icone="🏷️" description="Organisez vos produits avec des étiquettes." />;

const TypesProduits       = () =>
  <PageEnConstruction titre="Types de produits" icone="📑" description="Définissez les types de produits que vous vendez." />;

const ConnecterBoutique   = ({ onRetour, vendorId }: any) =>
  <PageEnConstruction titre="Connecter ma boutique" icone="🔗" description="Connectez votre compte Stripe pour recevoir des paiements." />;

const MesBadges           = () =>
  <PageEnConstruction titre="Mes badges" icone="🏅" description="Vos certifications et badges de confiance." />;

const MethodesExpedition  = ({ vendeurId, onRetour }: any) =>
  <PageEnConstruction titre="Méthodes d'expédition" icone="🚚" description="Configurez vos options de livraison." />;

const MesOffres           = () =>
  <PageEnConstruction titre="Mes offres reçues" icone="💬" description="Offres soumises par des acheteurs sur vos produits." />;

// =====================================================================
// TYPES
// =====================================================================
export interface GestionnaireUser {
  id:               number;
  email:            string;
  nom:              string;
  nom_boutique:     string | null;
  role:             string;
  seller_id?:       string;
  statut?:          string;
  plan?:            string;
  site_template_id?: string;
  email_verifie?:   boolean;
  premiere_verification_faite?: boolean;
  email_verification_expire?: string;
}

interface StatsVendeur {
  revenus: {
    total: number;
    mois: number;
    aujourdhui: number;
    croissance: number;
  };
  commandes: {
    total: number;
    enAttente: number;
    expediees: number;
    livrees: number;
    annulees: number;
    croissance: number;
  };
  produits: {
    total: number;
    actifs: number;
    enRupture: number;
    vues: number;
    vuesCroissance: number;
  };
  avis: {
    moyenne: number;
    total: number;
    cinqEtoiles: number;
    quatreEtoiles: number;
    troisEtoiles: number;
    deuxEtoiles: number;
    uneEtoile: number;
  };
  graphiques: {
    ventes30j: { date: string; ventes: number; commandes: number }[];
    topProduits: { nom: string; ventes: number; revenu: number }[];
    repartitionStatuts: { nom: string; valeur: number; couleur: string }[];
    visites: { date: string; vues: number }[];
  };
}

// Types pour le menu
interface SousMenuItem {
  id: string;
  label: string;
  icon: string;
  badge?: number;
  onClick?: () => void;
  href?: string;
  bloque?: boolean;
  cleAcces?: string;
}

interface MenuItem {
  id: string;
  label: string;
  icon: string;
  badge?: number;
  sousMenu?: SousMenuItem[];
  cleAcces?: string;
}

// =====================================================================
// COMPOSANTS UTILITAIRES
// =====================================================================
const tooltipStyle: React.CSSProperties = {
  position: 'absolute', bottom: '-32px', left: '50%',
  transform: 'translateX(-50%)',
  backgroundColor: 'rgba(0,0,0,0.75)', color: 'white',
  padding: '4px 8px', borderRadius: '4px', fontSize: '12px',
  whiteSpace: 'nowrap', pointerEvents: 'none', zIndex: 1000,
};

// =====================================================================
// COMPOSANT INDICATEUR DE SESSION
// =====================================================================
function SessionIndicator({ statut, isMobile }: { statut?: string; isMobile?: boolean }) {
  const [isConnected, setIsConnected] = useState<boolean | null>(null);
  const intervalRef = useRef<any>(null);

  const verifierSession = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/auth/verify', {
        credentials: 'include',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const data = await res.json().catch(() => null);
      setIsConnected(res.ok && data?.valid === true);
    } catch {
      setIsConnected(false);
    }
  };

  useEffect(() => {
    verifierSession();
    intervalRef.current = setInterval(verifierSession, 60000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  if (isConnected === null) {
    return <span style={{ color: '#aaa', fontSize: '12px' }}>{isMobile ? '⏳' : '⏳ Vérification...'}</span>;
  }

  // Version mobile : juste l'emoji, pour sauver de la place (comme chez le vendeur).
  // Le texte complet et l'encadré ne s'affichent que sur ordinateur et tablette.
  if (isMobile) {
    return <span title={isConnected ? 'Session connectée' : 'Session déconnectée'} style={{ fontSize: '16px', flexShrink: 0 }}>{isConnected ? '✅' : '❌'}</span>;
  }

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: '6px',
      marginLeft: '16px',
      padding: '4px 10px',
      borderRadius: '20px',
      backgroundColor: isConnected ? 'rgba(74,222,128,0.15)' : 'rgba(239,68,68,0.15)',
      border: `1px solid ${isConnected ? 'rgba(74,222,128,0.4)' : 'rgba(239,68,68,0.4)'}`,
    }}>
      <span style={{ fontSize: '14px' }}>{isConnected ? '✅' : '❌'}</span>
      <span style={{ 
        fontSize: '11px', 
        fontWeight: 600,
        color: isConnected ? '#4ade80' : '#f87171'
      }}>
        {isConnected ? 'Session connectée' : 'Session déconnectée'}
      </span>
      {statut && (() => {
        const cfg: Record<string, { color: string; label: string }> = {
          actif:      { color: '#4ade80', label: 'Actif' },
          vacances:   { color: '#38bdf8', label: 'Vacances' },
          suspendu:   { color: '#f87171', label: 'Suspendu' },
          banni:      { color: '#f87171', label: 'Banni' },
          rejected:   { color: '#f87171', label: 'Refusé' },
          pending:    { color: '#fb923c', label: 'En attente' },
          en_attente: { color: '#fb923c', label: 'En attente' },
        };
        const s = cfg[statut] || { color: '#aaa', label: statut };
        return (
          <span style={{ borderLeft: '1px solid rgba(255,255,255,0.15)', paddingLeft: '8px', marginLeft: '2px', fontSize: '11px', fontWeight: 600, color: s.color }}>
            Statut : {s.label}
          </span>
        );
      })()}
    </div>
  );
}

// Tous les templates de la catégorie « Sites Vitrine » (même liste que la page publique des templates)
const IDS_SITES_VITRINE = new Set(
  templatesDeCategorie(CATEGORIES.find(c => c.id === 'vitrines')!, TEMPLATES).map(t => t.id)
);

// =====================================================================
// APP GESTIONNAIRE PRINCIPALE
// =====================================================================
interface AppGestionnaireProps {
  isAdminImpersonation?: boolean;
  onLogout?:   () => void;
  gestionnaireUser?: GestionnaireUser | null;
}

function formaterDeadlineFr(iso: string): string {
  try {
    const d = new Date(iso);
    const date = d.toLocaleDateString('fr-CA', { day: 'numeric', month: 'long' });
    const heure = d.toLocaleTimeString('fr-CA', { hour: '2-digit', minute: '2-digit' });
    return `${date} à ${heure}`;
  } catch {
    return '';
  }
}

// Ajouter ici chaque vitrine refaite : son menu « Formulaire de contact » est remplacé par l'onglet de sa config
const VITRINES_FORMULAIRE_EN_ONGLET = [
  'vitrine-portfolio', 'vitrine-cv', 'vitrine-garderie', 'vitrine-cahier', 'vitrine-ingenierie', 'vitrine-cinema', 'vitrine-studiojeux', 'vitrine-terminal', 'vitrine-egypte', 'vitrine-nettoyage', 'vitrine-lunetterie', 'vitrine-pourvoirie', 'vitrine-voyage', 'vitrine-comptable', 'vitrine-informatique', 'vitrine-electricien', 'vitrine-fete', 'vitrine-friperie', 'vitrine-plombier', 'vitrine-serrurier', 'vitrine-residence', 'vitrine-magicien', 'vitrine-transporteur', 'vitrine-carte', 'vitrine-evenementiel', 'vitrine-retro', 'vitrine-bureau92', 'vitrine-gameretro',
  'vitrine-pro-entrepreneur', 'vitrine-pro-tech', 'vitrine-pro-beaute', 'vitrine-pro-mariage', 'vitrine-pro-sante', 'vitrine-paysager',
  'vitrine-avocat', 'vitrine-resto', 'vitrine-bistro', 'vitrine-foodtruck', 'vitrine-boulangerie', 'salon-coiffure',
  'cours-yoga', 'cours-coach', 'cours-langues', 'cours-piano', 'cours-danse', 'cours-peinture', 'cours-cuisine', 'cours-equitation', 'agricole', 'cours-web', 'reservation-spectacle', 'reservation-restaurant', 'reservation-service',
  'vitrine-perso',   // pas encore de bloc contact : l'ancien menu n'aurait aucun effet
];

function AppGestionnaire({ onLogout, gestionnaireUser, isAdminImpersonation = false }: AppGestionnaireProps) {
  const getToken = () => localStorage.getItem('token');

  const [pageActive, setPageActive]         = useState('dashboard');
  // Retour de la page de paiement d'une campagne de cagnotte (?cagnotte=paye|annule) : on ouvre « Ma Cagnotte »
  useEffect(() => { try { if (new URLSearchParams(window.location.search).get('cagnotte')) setPageActive('commandes-cagnotte'); } catch (e) { /* ignore */ } }, []);
  const [templateIdChoisi, setTemplateIdChoisi] = useState<string>('');
  // Message affiché quand le serveur refuse un changement de template (ex. trop d'annonces actives pour la limite du nouveau)
  const [erreurTemplate, setErreurTemplate] = useState<string>('');
  const [modalOuvert, setModalOuvert] = useState(false);
  const [message, setMessage] = useState('');
  const [nonLus, setNonLus] = useState({ acheteurs: 0, admin: 0, notifs: 0, contact: 0, total: 0 });
  const [modalPhotoOuvert, setModalPhotoOuvert] = useState(false);
  const [signalementsNouveaux, setSignalementsNouveaux] = useState(0);
  const [contactNonLus, setContactNonLus] = useState(0); // messages du formulaire Contact du site multi-vendeur
  const [avisAttente, setAvisAttente] = useState(0);     // avis clients en attente d'approbation
  const [questionsSignalees, setQuestionsSignalees] = useState(0);   // questions produit signalées par des acheteurs (add-on « Questions sur le produit »)

  useEffect(() => {
    const chargerNonLus = async () => {
      const token = localStorage.getItem('token');
      if (!token) return;
      try {
        const r = await fetch(`${API_BASE}/messagerie/gestionnaire/non-lus-total`, {
          credentials: 'include', headers: { Authorization: `Bearer ${token}` }
        });
        if (r.ok) setNonLus(await r.json());
      } catch {}
    };
    chargerNonLus();
    const interval = setInterval(chargerNonLus, 30000);
    return () => clearInterval(interval);
  }, []);
  
  const [menuMobileOuvert, setMenuMobileOuvert] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [menuOuvert, setMenuOuvert] = useState<string | null>(null);
  const [footerText, setFooterText] = useState(`© Copyright ${new Date().getFullYear()} e-Vend Studio, Tous droits réservés`);
  const [resetConfirm, setResetConfirm] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  const [resetDone,    setResetDone]    = useState(false);
  const [nomPlateforme, setNomPlateforme] = useState('e-Vend');
  const [banniereVendeurActive, setBanniereVendeurActive] = useState(false);
  const [hauteurBandeauEssai, setHauteurBandeauEssai] = useState(0);
  const [banniereVendeurMessage, setBanniereVendeurMessage] = useState('');
  const [banniereVendeurCouleurBg, setBanniereVendeurCouleurBg] = useState('#1e3a5f');
  const [banniereVendeurCouleurTx, setBanniereVendeurCouleurTx] = useState('#ffffff');
  const [banniereVendeurHauteur, setBanniereVendeurHauteur] = useState('36');
  const [banniereVendeurPolice, setBanniereVendeurPolice] = useState('13');
  const [commandeSelectionnee, setCommandeSelectionnee] = useState<number | null>(null);
  const [fonctionnalitesPlan, setFonctionnalitesPlan] = useState<Record<string, boolean> | null>(null);
  const [fonctsMaster, setFonctsMaster] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    // Retour d'eBay (add-on Connecteur eBay de la boutique) : on rouvre la page ; elle lit puis nettoie ?ebay=
    if (params.get('ebay')) { setPageActive('boutique-ebay'); setMenuOuvert('config-premium'); }
    // Retour d'Etsy (add-on Connecteur Etsy de la boutique) : on rouvre la page ; elle lit puis nettoie ?etsy=
    if (params.get('etsy')) { setPageActive('boutique-etsy'); setMenuOuvert('config-premium'); }
    if (params.get('stripe') === 'success' || params.get('stripe') === 'refresh') {
      setPageActive('config-generale');
      setMenuOuvert('config');
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, []);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
      if (window.innerWidth > 768) setMenuMobileOuvert(false);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    const aller = () => setPageActive('mes-services');
    window.addEventListener('naviguer-mes-services', aller);
    return () => window.removeEventListener('naviguer-mes-services', aller);
  }, []);

  useEffect(() => {
    fetch(`${API_BASE}/admin/configuration/config-publique`)
      .then(res => res.ok ? res.json() : null)
      .then(data => {
        if (data?.footer_text) setFooterText(data.footer_text);
        if (data?.nom_plateforme) setNomPlateforme(data.nom_plateforme);
        if (data?.banniere_vendeur_active !== undefined) setBanniereVendeurActive(data.banniere_vendeur_active);
        if (data?.banniere_vendeur_message) setBanniereVendeurMessage(data.banniere_vendeur_message);
        if (data?.banniere_vendeur_couleur_bg) setBanniereVendeurCouleurBg(data.banniere_vendeur_couleur_bg);
        if (data?.banniere_vendeur_couleur_tx) setBanniereVendeurCouleurTx(data.banniere_vendeur_couleur_tx);
        if (data?.banniere_vendeur_hauteur) setBanniereVendeurHauteur(data.banniere_vendeur_hauteur);
        if (data?.banniere_vendeur_police) setBanniereVendeurPolice(data.banniere_vendeur_police);
      })
      .catch(() => {});
  }, []);

  const [gestionnaire, setGestionnaire] = useState<GestionnaireUser>(() => {
    if (gestionnaireUser) return gestionnaireUser;
    try {
      const stored = localStorage.getItem('user');
      if (stored) return JSON.parse(stored);
    } catch {}
    return { id: 0, email: '', nom: 'Gestionnaire', nom_boutique: null, role: 'gestionnaire' };
  });

  // ── Bannière courriel non vérifié ────────────────────────────────────────
  const HAUTEUR_BANNIERE_EMAIL = 48;
  const [renvoiEnCours, setRenvoiEnCours] = useState(false);
  const [renvoiMessage, setRenvoiMessage] = useState<string | null>(null);
  const [renvoiCooldown, setRenvoiCooldown] = useState(0);
  const [deadlineVerifEmail, setDeadlineVerifEmail] = useState<string | null>(gestionnaire.email_verification_expire || null);

  const rafraichirStatutEmail = () => {
    if (!gestionnaire?.id) return;
    const token = localStorage.getItem('token');
    fetch(`${API_BASE}/gestionnaires/moi`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        if (data && typeof data.email_verifie === 'boolean') {
          setGestionnaire(prev => ({
            ...prev,
            email_verifie: data.email_verifie,
            premiere_verification_faite: data.premiere_verification_faite,
          }));
        }
        if (data?.email_verification_expire) {
          setDeadlineVerifEmail(data.email_verification_expire);
        }
      })
      .catch(() => {});
  };
  useEffect(() => {
    rafraichirStatutEmail();
    const onFocus = () => rafraichirStatutEmail();
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, [gestionnaire?.id]);

  useEffect(() => {
    if (renvoiCooldown <= 0) return;
    const t = setTimeout(() => setRenvoiCooldown(c => c - 1), 1000);
    return () => clearTimeout(t);
  }, [renvoiCooldown]);

  const renvoyerVerificationEmail = async () => {
    if (renvoiEnCours || renvoiCooldown > 0) return;
    setRenvoiEnCours(true);
    setRenvoiMessage(null);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_BASE}/gestionnaires/${gestionnaire.id}/renvoyer-verification`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) {
        setRenvoiMessage('✅ Courriel envoyé ! Vérifiez votre boîte de réception.');
        setRenvoiCooldown(60);
      } else {
        setRenvoiMessage(data.error || 'Erreur lors de l\'envoi.');
      }
    } catch {
      setRenvoiMessage('Erreur de connexion.');
    }
    setRenvoiEnCours(false);
  };

  // Options add-ons du gestionnaire
  const [options, setOptions] = useState<Record<string, any>>({});
  const rechargerOptions = () => {
    if (!gestionnaire?.id) return;
    const token = localStorage.getItem('token');
    fetch(`${API_BASE}/gestionnaires/${gestionnaire.id}/options`, {
      headers: { Authorization: `Bearer ${token}` }, credentials: 'include',
    }).then(r => r.ok ? r.json() : {}).then(data => { if (data) setOptions(data); }).catch(() => {});
  };
  useEffect(() => { rechargerOptions(); }, [gestionnaire?.id]);

  // Add-ons Multi-vendeur qui ajoutent une entrée de menu (Parution future) : actifs = activés ou inclus au forfait.
  const [addonsMV, setAddonsMV] = useState<Record<string, boolean>>({});
  // Add-ons des templates boutique solo qui ajoutent une entrée de menu (Effets de boutique) : { code: true } pour ceux activés.
  const [addonsBoutique, setAddonsBoutique] = useState<Record<string, boolean>>({});
  // Add-on « Faire une offre » : nombre d'offres qui attendent la réponse du gestionnaire (pastille du menu)
  const [nbOffresPrix, setNbOffresPrix] = useState(0);
  // Add-on « Questions sur le produit » : questions à traiter (en attente + signalées) = pastille du menu
  const [nbQuestions, setNbQuestions] = useState(0);
  // Add-on « Avis clients » : avis en attente d'approbation = pastille du menu
  const [nbAvis, setNbAvis] = useState(0);
  useEffect(() => {
    if (!gestionnaire?.id) return;
    let actif = true;
    const tk = localStorage.getItem('token');
    fetch(`${API_BASE}/boutique/gestionnaire/addons`, { headers: { Authorization: `Bearer ${tk}` }, credentials: 'include' })
      .then(r => (r.ok ? r.json() : null))
      .then((d: any) => {
        if (!actif) return;
        const m: Record<string, boolean> = {};
        if (d && Array.isArray(d.addons)) d.addons.forEach((a: any) => { if (a.achete && a.offert) m[a.code] = true; });
        setAddonsBoutique(m);
      })
      .catch(() => {});
    return () => { actif = false; };
  }, [gestionnaire?.id, pageActive]);
  useEffect(() => {
    if (!gestionnaire?.id || !addonsBoutique.faire_une_offre) { setNbOffresPrix(0); return; }
    let actif = true;
    const charger = () => {
      const tk = localStorage.getItem('token');
      fetch(`${API_BASE}/boutique/gestionnaire/negociations/compte`, { headers: { Authorization: `Bearer ${tk}` }, credentials: 'include' })
        .then(r => (r.ok ? r.json() : null))
        .then((d: any) => { if (actif && d && Number.isInteger(d.a_repondre)) setNbOffresPrix(d.a_repondre); })
        .catch(() => {});
    };
    charger();
    const t = setInterval(charger, 60000);
    window.addEventListener('negociations-boutique-maj', charger);
    return () => { actif = false; clearInterval(t); window.removeEventListener('negociations-boutique-maj', charger); };
  }, [gestionnaire?.id, addonsBoutique.faire_une_offre, pageActive]);
  useEffect(() => {
    if (!gestionnaire?.id || !addonsBoutique.questions_produit) { setNbQuestions(0); return; }
    let actif = true;
    const charger = () => {
      const tk = localStorage.getItem('token');
      fetch(`${API_BASE}/boutique/gestionnaire/questions/compte`, { headers: { Authorization: `Bearer ${tk}` }, credentials: 'include' })
        .then(r => (r.ok ? r.json() : null))
        .then((d: any) => { if (actif && d && Number.isInteger(d.a_traiter)) setNbQuestions(d.a_traiter); })
        .catch(() => {});
    };
    charger();
    const t = setInterval(charger, 60000);
    window.addEventListener('questions-boutique-maj', charger);
    return () => { actif = false; clearInterval(t); window.removeEventListener('questions-boutique-maj', charger); };
  }, [gestionnaire?.id, addonsBoutique.questions_produit, pageActive]);
  useEffect(() => {
    if (!gestionnaire?.id || !addonsBoutique.avis_clients) { setNbAvis(0); return; }
    let actif = true;
    const charger = () => {
      const tk = localStorage.getItem('token');
      fetch(`${API_BASE}/boutique/gestionnaire/avis/compte`, { headers: { Authorization: `Bearer ${tk}` }, credentials: 'include' })
        .then(r => (r.ok ? r.json() : null))
        .then((d: any) => { if (actif && d && Number.isInteger(d.a_traiter)) setNbAvis(d.a_traiter); })
        .catch(() => {});
    };
    charger();
    const t = setInterval(charger, 60000);
    window.addEventListener('avis-boutique-maj', charger);
    return () => { actif = false; clearInterval(t); window.removeEventListener('avis-boutique-maj', charger); };
  }, [gestionnaire?.id, addonsBoutique.avis_clients, pageActive]);
  useEffect(() => {
    if (!gestionnaire?.id) return;
    let actif = true;
    fetch(`${API_BASE}/studio-forfaits/public/${gestionnaire.id}/addons?t=${Date.now()}`)
      .then(r => (r.ok ? r.json() : {}))
      .then((d: any) => { if (actif && d) setAddonsMV(d); })
      .catch(() => {});
    return () => { actif = false; };
  }, [gestionnaire?.id, pageActive]);

  useEffect(() => {
    if (gestionnaireUser) setGestionnaire(gestionnaireUser);
  }, [gestionnaireUser]);

  // ── Charger le template_id du site Studio ──────────────────────────────
  const [templateCharge, setTemplateCharge] = useState(false);
  useEffect(() => {
    if (!gestionnaire?.id || templateCharge) return;
    setTemplateCharge(true);
    fetch(`${API_BASE}/studio/sites/${gestionnaire.id}`, {
      headers: { Authorization: `Bearer ${getToken()}` },
      credentials: 'include',
    })
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        if (data?.template_id && !templateIdChoisi) {
          setGestionnaire(prev => ({ ...prev, site_template_id: data.template_id }));
        }
      })
      .catch(() => {});
  }, [gestionnaire?.id]);

  useEffect(() => {
    if (!gestionnaire?.id) return;
    const chargerFonctionnalites = async () => {
      try {
        const res = await fetch(`${API_BASE}/fonctionnalites/vendeur/${gestionnaire.id}/resolues`, {
          credentials: 'include', headers: { Authorization: `Bearer ${getToken()}` }
        });
        if (!res.ok) {
          const res2 = await fetch(`${API_BASE}/plans/vendeur/${gestionnaire.id}/plan-actif`, {
            credentials: 'include', headers: { Authorization: `Bearer ${getToken()}` }
          });
          if (!res2.ok) return;
          const data2 = await res2.json();
          if (data2?.limites?.fonctionnalites) setFonctionnalitesPlan(data2.limites.fonctionnalites);
          return;
        }
        const data = await res.json();
        if (data?.fonctionnalites) setFonctionnalitesPlan(data.fonctionnalites);
      } catch (e) {
        console.error('Erreur chargement fonctionnalités plan:', e);
      }
    };
    chargerFonctionnalites();
  }, [gestionnaire?.id, gestionnaire?.plan]);

  useEffect(() => {
    const chargerMaster = async () => {
      try {
        const res = await fetch(`${API_BASE}/fonctionnalites`);
        if (!res.ok) return;
        const liste: Array<{ cle: string; actif: boolean }> = await res.json();
        const map: Record<string, boolean> = {};
        liste.forEach(f => { if (f.actif) map[f.cle] = true; });
        setFonctsMaster(map);
      } catch (e) {
        console.warn('⚠️ fonctionnalites_master non chargé:', e);
      }
    };
    chargerMaster();
    const interval = setInterval(chargerMaster, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const aAcces = (cle: string): boolean => {
    if (isAdminImpersonation) return true;
    if (Object.keys(fonctsMaster).length > 0 && !fonctsMaster[cle]) return false;
    if (fonctionnalitesPlan === null) return true;
    return fonctionnalitesPlan[cle] === true;
  };

  const ouvrirModal = useCallback(() => setModalOuvert(true), []);
  const fermerModal = useCallback(() => setModalOuvert(false), []);
  const envoyerMessage = useCallback(() => { setMessage(''); fermerModal(); }, [fermerModal]);

  const handleSelectPhoto = (photo) => {
    const url = photo.urls.regular;
    console.log('📷 Photo sélectionnée:', url);
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url).then(() => {
        alert('✅ URL de la photo copiée !');
      }).catch(() => {});
    }
    setModalPhotoOuvert(false);
  };

  const initialeAvatar = gestionnaire.nom?.charAt(0)?.toUpperCase() || 'V';

  const ouvrirBoutiqueNouvelOnglet = async () => {
    try {
      const res = await fetch(`/api/studio/sites/${gestionnaire.id}`);
      const data = res.ok ? await res.json() : null;
      if (data?.domaine_perso && data?.domaine_statut !== 'suspendu') {
        window.open(`https://${data.domaine_perso}`, '_blank', 'noopener,noreferrer');
      } else if (data?.sous_domaine) {
        window.open(`https://${data.sous_domaine}.e-vendstudio.ca`, '_blank', 'noopener,noreferrer');
      } else {
        ouvrirApercu(`/site-preview?vendeurId=${gestionnaire.id}`);
      }
    } catch {
      ouvrirApercu(`/site-preview?vendeurId=${gestionnaire.id}`);
    }
  };

  const handleMenuClick = (menuId: string) => setMenuOuvert(menuOuvert === menuId ? null : menuId);

  // ── Item page 404 — commun à tous les menus CONFIGURATION ───────────────
  const itemPage404: SousMenuItem = { id: 'studio-page-404', label: 'Page 404', icon: '🔍' };
  const itemMaintenance: SousMenuItem = { id: 'studio-maintenance', label: 'Page maintenance', icon: '🚧' };
  const itemPolitiques: SousMenuItem = { id: 'studio-mes-politiques', label: 'Mes politiques', icon: '📜' };
  // Templates boutique (solo) seulement : les articles du blog du site (jamais le MV ni les autres templates)
  const itemMesBlogs: SousMenuItem = { id: 'boutique-mes-blogs', label: 'Mes blogs', icon: '📝' };
  const itemPages: SousMenuItem      = { id: 'studio-mes-pages',      label: 'Mes pages',             icon: '📄' };
  const itemSeo: SousMenuItem        = { id: 'studio-seo-site',        label: 'Référencement SEO',     icon: '🔍' };
  const itemCookies: SousMenuItem    = { id: 'studio-cookies-site',    label: 'Gestion des cookies',   icon: '🍪' };
  const itemVerificateurAge = { id:'config-verificateur-age', label:'Vérificateur d\'âge 🔞', icon:'🔞' };
  const itemPopupAnnonce    = { id:'config-popup-annonce',    label:'Popup Annonce 📢',          icon:'📢' };
  const itemParutionFutur   = { id:'config-parution-futur',   label:'Parution future 📅',        icon:'📅' };
  const itemFavoris         = { id:'config-favoris',          label:'Favoris ❤️',                icon:'❤️' };
  const itemPhotos: SousMenuItem     = { id: 'studio-photos-vendeur',   label: 'Mes photos de site',    icon: '🖼️' };
  const itemFormulaireContact = { id: 'config-formulaire-contact', label: 'Formulaire de contact', icon: '📋' };
  const itemConfigGenerale: SousMenuItem = { id: 'config-generale',     label: 'Config générale',    icon: '⚙️' };
  const itemConfigMV: SousMenuItem       = { id: 'config-multivendeur', label: 'Config multivendeur', icon: '🏪' };
  const itemConfigPaiements: SousMenuItem = { id: 'config-paiements',   label: 'Config paiement',     icon: '💳' };

  // ── Groupe du template actif ──────────────────────────────────────────────
  const templateActif = templateIdChoisi || gestionnaire.site_template_id || '';
  const estVitrine       = templateActif.startsWith('vitrine-') || templateActif === 'vitrine';
  const estReservation   = templateActif.startsWith('reservation-');
  const estCagnotte      = templateActif.startsWith('cagnotte-');
  const estBoutiqueSimple   = templateActif === 'boutique-simple';
  const estBoutiqueComplete = templateActif === 'boutique-complete';
  const estBoutiqueCatalogue = templateActif === 'boutique-catalogue';
  const estBoutiqueAgricole  = templateActif === 'boutique-agricole';
  const estBoutiqueArtisan   = templateActif === 'boutique-artisan';
  const estBoutiqueAuto      = templateActif === 'boutique-auto';
  const estBoutiqueJouets    = templateActif === 'boutique-jouets';
  const estBoutiqueGothique    = templateActif === 'boutique-gothique';
  const estBoutiqueBD    = templateActif === 'boutique-bd';
  const estBoutiqueFuturiste    = templateActif === 'boutique-futuriste';
  const estBoutiqueTech    = templateActif === 'boutique-tech';
  const estBoutiqueRose    = templateActif === 'boutique-rose';
  const estBoutiqueBonbon    = templateActif === 'boutique-bonbon';
  const estBoutiqueSoleil    = templateActif === 'boutique-soleil';
  const estBoutiqueSentier    = templateActif === 'boutique-sentier';
  const estBoutiqueChantier    = templateActif === 'boutique-chantier';
  const estBoutiqueCafe    = templateActif === 'boutique-cafe';
  const estBoutiqueSakura    = templateActif === 'boutique-sakura';
  const estBoutiqueSport    = templateActif === 'boutique-sport';
  const estBoutiqueJoyau    = templateActif === 'boutique-joyau';
  const estBoutiqueEcume    = templateActif === 'boutique-ecume';
  const estBoutiqueAudace    = templateActif === 'boutique-audace';
  const estBoutiqueCarnaval    = templateActif === 'boutique-carnaval';
  const estBoutiquePatchwork    = templateActif === 'boutique-patchwork';
  const estBoutiqueVigie    = templateActif === 'boutique-vigie';
  const estBoutiqueAurore    = templateActif === 'boutique-aurore';
  const estBoutiqueGalerie    = templateActif === 'boutique-galerie';
  const estBoutiqueRallye    = templateActif === 'boutique-rallye';
  const estBoutiquePaon    = templateActif === 'boutique-paon';
  const estBoutiquePop    = templateActif === 'boutique-pop';
  const estBoutiqueNocturne    = templateActif === 'boutique-nocturne';
  const estBoutiqueOrbite    = templateActif === 'boutique-orbite';
  const estBoutiqueRetro     = templateActif === 'boutique-retro';
  const estBoutiqueArcade    = templateActif === 'boutique-arcade';
  const estBoutiqueVapeur    = templateActif === 'boutique-vapeur';
  const estBoutique      = estBoutiqueSimple || estBoutiqueComplete;
  const estEnchere       = ['enchere-galerie', 'enchere-live'].includes(templateActif);
  const estAnnonces      = templateActif.startsWith('annonces-');
  const estVitrinePro    = ['vitrine-pro-entrepreneur', 'vitrine-pro-tech', 'vitrine-pro-beaute', 'vitrine-pro-mariage', 'vitrine-pro-sante', 'vitrine-paysager', 'vitrine-avocat', 'vitrine-resto', 'vitrine-bistro', 'cours-piano', 'cours-langues', 'cours-web', 'cours-cuisine', 'cours-yoga', 'cours-equitation','cours-peinture','cours-danse','vitrine-foodtruck','vitrine-boulangerie','cours-coach','agricole'].includes(templateActif);
  const estSalon         = templateActif === 'salon-coiffure';
  const estSimplisse     = templateActif.startsWith('boutique-simplisse') && !templateActif.startsWith('boutique-simplisse-mode');
  const estPremium       = templateActif.startsWith('boutique-premium');
  const estBoutiquePerso = templateActif === 'boutique-perso';   // Boutique personnalisée : même menu que le Premium, mais ses pages se configurent par blocs
  const estSimplisseMode = templateActif.startsWith('boutique-simplisse-mode');
  const estBeaute        = templateActif.startsWith('boutique-beaute');
  const estMultiVendeur  = templateActif.startsWith('multi-vendeur-premium');
  const aucunTemplate    = !templateActif;
  // Templates boutique « solo » : le gestionnaire est son propre vendeur (pages Boutique*, API /api/boutique)
  // Mono-produit (boutique-simple, comparé EXACTEMENT) : même moteur et mêmes pages boutique que Simplisse, avec UN seul produit
  const estSolo          = estSimplisse || estPremium || estBoutiquePerso || estSimplisseMode || estBeaute || estBoutiqueSimple || estBoutiqueComplete || estBoutiqueCatalogue || estBoutiqueAgricole || estBoutiqueArtisan || estBoutiqueAuto || estBoutiqueJouets || estBoutiqueGothique || estBoutiqueBD || estBoutiqueFuturiste || estBoutiqueTech || estBoutiqueRose || estBoutiqueBonbon || estBoutiqueSoleil || estBoutiqueSentier || estBoutiqueChantier || estBoutiqueCafe || estBoutiqueSakura || estBoutiqueSport || estBoutiqueJoyau || estBoutiqueEcume || estBoutiqueAudace || estBoutiqueCarnaval || estBoutiquePatchwork || estBoutiqueVigie || estBoutiqueAurore || estBoutiqueGalerie || estBoutiqueRallye || estBoutiquePaon || estBoutiquePop || estBoutiqueNocturne || estBoutiqueOrbite || estBoutiqueRetro || estBoutiqueArcade || estBoutiqueVapeur;
  const pagePlanSolo     = estBoutiquePerso ? 'bperso-plan' : estBoutiqueVapeur ? 'vapeur-plan' : estBoutiqueArcade ? 'arcade-plan' : estBoutiqueRetro ? 'retro-plan' : estBoutiqueOrbite ? 'orbite-plan' : estBoutiqueNocturne ? 'nocturne-plan' : estBoutiquePop ? 'pop-plan' : estBoutiquePaon ? 'paon-plan' : estBoutiqueRallye ? 'rallye-plan' : estBoutiqueGalerie ? 'galerie-plan' : estBoutiqueAurore ? 'aurore-plan' : estBoutiqueVigie ? 'vigie-plan' : estBoutiquePatchwork ? 'patchwork-plan' : estBoutiqueCarnaval ? 'carnaval-plan' : estBoutiqueAudace ? 'audace-plan' : estBoutiqueEcume ? 'ecume-plan' : estBoutiqueJoyau ? 'joyau-plan' : estBoutiqueSport ? 'sport-plan' : estBoutiqueSakura ? 'sakura-plan' : estBoutiqueCafe ? 'cafe-plan' : estBoutiqueChantier ? 'chantier-plan' : estBoutiqueSentier ? 'sentier-plan' : estBoutiqueSoleil ? 'soleil-plan' : estBoutiqueBonbon ? 'bonbon-plan' : estBoutiqueRose ? 'rose-plan' : estBoutiqueTech ? 'tech-plan' : estBoutiqueFuturiste ? 'futuriste-plan' : estBoutiqueBD ? 'bd-plan' : estBoutiqueGothique ? 'gothique-plan' : estBoutiqueJouets ? 'jouets-plan' : estBoutiqueAuto ? 'auto-plan' : estBoutiqueArtisan ? 'artisan-plan' : estBoutiqueAgricole ? 'agricole-plan' : estBoutiqueCatalogue ? 'catalogue-plan' : estBoutiqueComplete ? 'complete-plan' : estPremium ? 'premium-plan' : estSimplisseMode ? 'mode-plan' : estBeaute ? 'beaute-plan' : 'simplisse-plan';
  const accentSolo       = estPremium || estBoutiquePerso ? '#c9a96e' : estBeaute ? '#ec4899' : estSimplisseMode ? '#722f37' : estBoutiqueSimple ? '#a855f7' : estBoutiqueComplete ? '#16a34a' : estBoutiqueCatalogue ? '#3b82f6' : estBoutiqueAgricole ? '#c9854a' : estBoutiqueArtisan ? '#111111' : estBoutiqueAuto ? '#d9670b' : estBoutiqueJouets ? '#de1b2d' : estBoutiqueGothique ? '#e8590c' : estBoutiqueBD ? '#1570e0' : estBoutiqueFuturiste ? '#1de48a' : estBoutiqueTech ? '#8b2cf5' : estBoutiqueRose ? '#e0147a' : estBoutiqueBonbon ? '#d81e7c' : estBoutiqueSoleil ? '#c95500' : estBoutiqueSentier ? '#5d7157' : estBoutiqueChantier ? '#1c1309' : estBoutiqueCafe ? '#2a1608' : estBoutiqueSakura ? '#e0525c' : estBoutiqueSport ? '#4de3c1' : estBoutiqueJoyau ? '#b4532a' : estBoutiqueEcume ? '#2c4fe6' : estBoutiqueAudace ? '#c8ff2e' : estBoutiqueCarnaval ? '#ffc933' : estBoutiquePatchwork ? '#f6d56a' : estBoutiqueVigie ? '#7d8bff' : estBoutiqueAurore ? '#22e65c' : estBoutiqueGalerie ? '#0a0a0a' : estBoutiqueRallye ? '#ff6a10' : estBoutiquePaon ? '#e3c9c4' : estBoutiquePop ? '#d93d23' : estBoutiqueNocturne ? '#b8a9f6' : estBoutiqueOrbite ? '#ffe9a3' : estBoutiqueRetro ? '#000080' : estBoutiqueArcade ? '#ff3b4e' : estBoutiqueVapeur ? '#cf4a0c' : '#4f46e5';
  // Ajoute « Effets de boutique » au menu CONFIG MES PAGES des templates boutique solo, seulement si l'add-on est activé
  // Add-on « Offres du jour » (boutique solo) : une entrée sous « Liste des produits » quand l'add-on est activé
  const avecOffres = (m: MenuItem): MenuItem => addonsBoutique.offres_du_jour ? { ...m, sousMenu: (m.sousMenu || []).flatMap(it => it.id === 'annonces-liste' ? [it, { id: 'annonces-offres', label: 'Offres du jour', icon: '🔥' }] : [it]) } : m;
  // Add-on « Faire une offre » (boutique solo) : « Offres des acheteurs » sous « Liste des produits » (après « Offres du jour »), avec pastille des offres à répondre
  const avecNegociations = (m: MenuItem): MenuItem => {
    if (!addonsBoutique.faire_une_offre) return m;
    const items = m.sousMenu || [];
    const apres = items.some(x => x.id === 'annonces-offres') ? 'annonces-offres' : 'annonces-liste';
    const pastille = nbOffresPrix > 0 ? nbOffresPrix : undefined;
    return { ...m, badge: pastille, sousMenu: items.flatMap(it => it.id === apres ? [it, { id: 'annonces-negociations', label: 'Offres des acheteurs', icon: '🤝', badge: pastille }] : [it]) };
  };
  // Add-on « Enchères » (boutique solo, Premium d'abord) : « Enchères » sous « Liste des produits » (après les entrées des autres add-ons de prix)
  const avecEncheres = (m: MenuItem): MenuItem => {
    if (!addonsBoutique.encheres) return m;
    const items = m.sousMenu || [];
    const apres = items.some(x => x.id === 'annonces-negociations') ? 'annonces-negociations' : items.some(x => x.id === 'annonces-offres') ? 'annonces-offres' : 'annonces-liste';
    return { ...m, sousMenu: items.flatMap(it => it.id === apres ? [it, { id: 'annonces-encheres', label: 'Enchères', icon: '🔨' }] : [it]) };
  };
  // Add-on « Questions sur le produit » (boutique solo, Premium d'abord) : « Questions des acheteurs » sous « Liste des produits » (après les entrées des autres add-ons), avec pastille des questions à traiter
  const avecQuestions = (m: MenuItem): MenuItem => {
    if (!addonsBoutique.questions_produit) return m;
    const items = m.sousMenu || [];
    const apres = ['annonces-encheres', 'annonces-negociations', 'annonces-offres'].find(id => items.some(x => x.id === id)) || 'annonces-liste';
    const pastille = nbQuestions > 0 ? nbQuestions : undefined;
    return { ...m, badge: ((m.badge || 0) + (pastille || 0)) || undefined, sousMenu: items.flatMap(it => it.id === apres ? [it, { id: 'annonces-questions', label: 'Questions des acheteurs', icon: '❓', badge: pastille }] : [it]) };
  };
  // Add-on « Avis clients » (boutique solo, Premium d'abord) : « Avis des acheteurs » sous « Liste des produits » (après les entrées des autres add-ons), avec pastille des avis à traiter
  const avecAvis = (m: MenuItem): MenuItem => {
    if (!addonsBoutique.avis_clients) return m;
    const items = m.sousMenu || [];
    const apres = ['annonces-questions', 'annonces-encheres', 'annonces-negociations', 'annonces-offres'].find(id => items.some(x => x.id === id)) || 'annonces-liste';
    const pastille = nbAvis > 0 ? nbAvis : undefined;
    return { ...m, badge: ((m.badge || 0) + (pastille || 0)) || undefined, sousMenu: items.flatMap(it => it.id === apres ? [it, { id: 'annonces-avis', label: 'Avis des acheteurs', icon: '⭐', badge: pastille }] : [it]) };
  };
  // Add-on « Enchères » : « Config enchère » dans CONFIG MES PAGES, juste sous « Mon plan & limites » (visible seulement si l'add-on est activé)
  const avecConfigEncheres = (m: MenuItem): MenuItem => {
    if (!addonsBoutique.encheres) return m;
    const items = m.sousMenu || [];
    const apres = items.findIndex(x => x.id === 'premium-plan' || x.id === 'bperso-plan');
    const entree = { id: 'boutique-config-encheres', label: 'Config enchère', icon: '⚙️' };
    return { ...m, sousMenu: apres >= 0 ? [...items.slice(0, apres + 1), entree, ...items.slice(apres + 1)] : [...items, entree] };
  };
  // Chatbot puis Popup Annonce : tout en bas de « CONFIG MES PAGES » (après « Mon plan & limites »), chacun seulement si son add-on est activé
  const avecChatbot = (m: MenuItem): MenuItem => addonsBoutique.chatbot ? { ...m, sousMenu: [...(m.sousMenu || []), { id: 'boutique-chatbot', label: 'Chatbot', icon: '🤖' }] } : m;
  const avecPopupAnnonce = (m: MenuItem): MenuItem => addonsBoutique.popup_annonce ? { ...m, sousMenu: [...(m.sousMenu || []), { id: 'boutique-popup-annonce', label: 'Popup Annonce', icon: '📢' }] } : m;
  const avecFavoris = (m: MenuItem): MenuItem => addonsBoutique.favoris ? { ...m, sousMenu: [...(m.sousMenu || []), { id: 'boutique-favoris', label: 'Favoris', icon: '❤️' }] } : m;
  const avecParutionFutur = (m: MenuItem): MenuItem => addonsBoutique.parution_future ? { ...m, sousMenu: [...(m.sousMenu || []), { id: 'boutique-parution-futur', label: 'Parution future', icon: '📅' }] } : m;
  const avecVerificateurAge = (m: MenuItem): MenuItem => addonsBoutique.verificateur_age ? { ...m, sousMenu: [...(m.sousMenu || []), { id: 'boutique-verificateur-age', label: "Vérificateur d'âge", icon: '🔞' }] } : m;
  const avecFavicon = (m: MenuItem): MenuItem => addonsBoutique.favicon_boutique ? { ...m, sousMenu: [...(m.sousMenu || []), { id: 'boutique-favicon', label: 'Favicon', icon: '🖼️' }] } : m;
  const avecAnalytique = (m: MenuItem): MenuItem => addonsBoutique.analytique ? { ...m, sousMenu: [...(m.sousMenu || []), { id: 'boutique-analytique', label: 'Analytique', icon: '📊' }] } : m;
  const avecEbay = (m: MenuItem): MenuItem => addonsBoutique.connecteur_ebay ? { ...m, sousMenu: [...(m.sousMenu || []), { id: 'boutique-ebay', label: 'Connecteur eBay', icon: '🏷️' }] } : m;
  const avecEtsy = (m: MenuItem): MenuItem => addonsBoutique.connecteur_etsy ? { ...m, sousMenu: [...(m.sousMenu || []), { id: 'boutique-etsy', label: 'Connecteur Etsy', icon: '🧶' }] } : m;
  const avecInfolettre = (m: MenuItem): MenuItem => addonsBoutique.infolettre ? { ...m, sousMenu: [...(m.sousMenu || []), { id: 'boutique-infolettre', label: 'Infolettre', icon: '📧' }] } : m;
  const avecPerso = (m: MenuItem): MenuItem => addonsBoutique.personnalisation ? { ...m, sousMenu: [...(m.sousMenu || []), { id: 'boutique-perso', label: 'Produits personnalisés', icon: '🎨' }] } : m;
  const avecPwa = (m: MenuItem): MenuItem => addonsBoutique.pwa_boutique ? { ...m, sousMenu: [...(m.sousMenu || []), { id: 'boutique-pwa', label: 'App installable', icon: '📲' }] } : m;
  const avecEffets = (m: MenuItem): MenuItem => addonsBoutique.effets_boutique ? { ...m, sousMenu: [...(m.sousMenu || []), { id: 'boutique-effets', label: 'Effets de boutique', icon: '✨' }] } : m;

  // « Importer mes annonces e-Vend » : boutiques et multivendeurs seulement
  const itemsImportEvend: SousMenuItem[] = templateActif.startsWith('boutique') || templateActif.startsWith('multi-vendeur')
    ? [{ id: 'studio-import-evend', label: 'Importer mes annonces e-Vend', icon: '📦' }] : [];

  // ── Menus Studio (communs à tous) ────────────────────────────────────────
  const menuStudio: MenuItem = {
    id: 'studio', label: 'MON SITE STUDIO', icon: '🎨',
    sousMenu: [
      { id: 'studio-apercu',            label: 'Aperçu de mon site',          icon: '👁',  onClick: () => ouvrirApercu(`/site-preview?vendeurId=${gestionnaire.id}`) },
      { id: 'studio-choisir-template',  label: 'Choisir un template',         icon: '🗂️' },
      { id: 'studio-config-template',   label: 'Modifier mon site',           icon: '✏️' },
      { id: 'studio-domaine',           label: 'Mon domaine',                 icon: '🌐' },
      ...itemsImportEvend,
    ]
  };

  // ── Mes réservations école ──────────────────────────────────────────────
  const menuMesReservations: MenuItem = {
    id: 'mes-reservations', label: 'MES RÉSERVATIONS ÉCOLES', icon: '📅',
  };

  // ── Mes abonnements clients ─────────────────────────────────────────────
  const menuMesAbonnements: MenuItem = {
    id: 'abonnements-clients', label: 'ABONNEMENTS CLIENTS', icon: '💳',
  };

  // ── Mes sponsors ─────────────────────────────────────────────────────────
  const menuMesSponsors: MenuItem = {
    id: 'mes-sponsors', label: 'MES SPONSORS', icon: '⭐',
  };

  const menuMesAnalytique: MenuItem = {
    id: 'mes-analytique', label: 'ANALYTIQUE', icon: '📈',
  };

  const menuMesChatbot: MenuItem = {
    id: 'mes-chatbot', label: 'CHAT BOT', icon: '💬',
  };

  // 🔥 NOUVEAU MENU EFFETS VISUELS
  const menuMesEffetsVisuels: MenuItem = {
    id: 'mes-effets-visuels', label: 'EFFETS VISUELS', icon: '✨',
  };

  // Signalements de boutiques non ouverts (pastille rouge du menu MES COLLABORATEURS)
  useEffect(() => {
    if (!gestionnaire?.id) return;
    const charger = async () => {
      const token = localStorage.getItem('token');
      try {
        const r = await fetch(`${API_BASE}/studio/collaborateurs/${gestionnaire.id}/signalements/count`, {
          credentials: 'include', headers: token ? { Authorization: `Bearer ${token}` } : {}
        });
        if (r.ok) { const d = await r.json(); setSignalementsNouveaux(Number(d.nouveaux) || 0); }
      } catch {}
    };
    charger();
    const interval = setInterval(charger, 30000);
    window.addEventListener('signalements-maj', charger);
    return () => { clearInterval(interval); window.removeEventListener('signalements-maj', charger); };
  }, [gestionnaire?.id]);

  // Messages non lus du formulaire Contact (pastille rouge du menu MULTI-VENDEUR › Contact)
  useEffect(() => {
    if (!gestionnaire?.id) return;
    const charger = async () => {
      const token = localStorage.getItem('token');
      try {
        const r = await fetch(`${API_BASE}/mv-contact/${gestionnaire.id}/count`, {
          credentials: 'include', headers: token ? { Authorization: `Bearer ${token}` } : {}
        });
        if (r.ok) { const d = await r.json(); setContactNonLus(Number(d.non_lus) || 0); }
      } catch {}
    };
    charger();
    const interval = setInterval(charger, 30000);
    window.addEventListener('contact-maj', charger);
    return () => { clearInterval(interval); window.removeEventListener('contact-maj', charger); };
  }, [gestionnaire?.id]);

  // Sites VITRINE : messages non lus de leur propre boîte (pastille de la MESSAGERIE)
  const estSiteVitrine = IDS_SITES_VITRINE.has(templateActif);
  const [vitrineNonLus, setVitrineNonLus] = useState(0);
  useEffect(() => {
    if (!gestionnaire?.id || !estSiteVitrine) { setVitrineNonLus(0); return; }
    let actif = true;
    const charger = async () => {
      const token = localStorage.getItem('token');
      try {
        const r = await fetch(`${API_BASE}/vitrines-contact/count`, { credentials: 'include', headers: token ? { Authorization: `Bearer ${token}` } : {} });
        if (r.ok) { const d = await r.json(); if (actif) setVitrineNonLus(Number(d.non_lus) || 0); }
      } catch {}
    };
    charger();
    const interval = setInterval(charger, 30000);
    window.addEventListener('vitrine-contact-maj', charger);
    return () => { actif = false; clearInterval(interval); window.removeEventListener('vitrine-contact-maj', charger); };
  }, [gestionnaire?.id, estSiteVitrine]);

  // Avis clients à approuver (pastille du menu MULTI-VENDEUR › Avis)
  useEffect(() => {
    if (!gestionnaire?.id) return;
    const charger = async () => {
      const token = localStorage.getItem('token');
      try {
        const r = await fetch(`${API_BASE}/studio/mv/${gestionnaire.id}/avis/compte`, {
          credentials: 'include', headers: token ? { Authorization: `Bearer ${token}` } : {}
        });
        if (r.ok) { const d = await r.json(); setAvisAttente(Number(d.attente) || 0); }
      } catch {}
    };
    charger();
    const interval = setInterval(charger, 60000);
    window.addEventListener('avis-maj', charger);
    return () => { clearInterval(interval); window.removeEventListener('avis-maj', charger); };
  }, [gestionnaire?.id]);

  // Questions produit signalées (pastille du menu MULTI-VENDEUR › Questions) — seulement si l'add-on est actif
  useEffect(() => {
    if (!gestionnaire?.id || !addonsMV.questions_produit) { setQuestionsSignalees(0); return; }
    const charger = async () => {
      const token = localStorage.getItem('token');
      try {
        const r = await fetch(`${API_BASE}/studio/mv/${gestionnaire.id}/questions/compte`, { credentials: 'include', headers: token ? { Authorization: `Bearer ${token}` } : {} });
        if (r.ok) { const d = await r.json(); setQuestionsSignalees(Number(d.signalees) || 0); }
      } catch {}
    };
    charger();
    const interval = setInterval(charger, 60000);
    window.addEventListener('questions-maj', charger);
    return () => { clearInterval(interval); window.removeEventListener('questions-maj', charger); };
  }, [gestionnaire?.id, addonsMV.questions_produit]);

  // ── Mes collaborateurs ──────────────────────────────────────────────────
  const menuSousVendeurs: MenuItem = {
    id: 'collaborateurs', label: 'MES COLLABORATEURS', icon: '🏪',
    sousMenu: [
      { id: 'collaborateurs-liste',  label: 'Liste des collaborateurs', icon: '👥' },
      ...(!estMultiVendeur || addonsMV.blog_collab ? [{ id: 'collaborateurs-blogs',  label: 'Blog collaborateurs',      icon: '📝' }] : []),
      ...(estMultiVendeur && addonsMV.faq_collab ? [{ id: 'faqs-collaborateurs', label: 'FAQ collaborateurs', icon: '❓' }] : []),
      ...(!estMultiVendeur || addonsMV.chat_collab ? [{ id: 'collaborateurs-messages', label: 'Messages collaborateurs', icon: '💬' }] : []),
      { id: 'collaborateurs-signalements', label: 'Signalements', icon: '🚩', badge: signalementsNouveaux > 0 ? signalementsNouveaux : undefined },
    ],
    badge: signalementsNouveaux > 0 ? signalementsNouveaux : undefined,
  };

  // ── Badges ────────────────────────────────────────────────────────────────
  const menuBadges: MenuItem = {
    id: 'badges', label: 'BADGES', icon: '🏅',
    sousMenu: [
      { id: 'badges-gestion',   label: 'Gérer les badges',  icon: '🏅' },
      { id: 'badges-attribues', label: 'Badges attribués',  icon: '🎖️' },
    ]
  };

  // ── Blog / FAQ collaborateurs (menus séparés, templates hors multi-vendeur) ──
  const menuBlogsSV: MenuItem = {
    id: 'blogs-collaborateurs', label: 'BLOGS COLLABORATEURS', icon: '📝',
  };

  const menuFaqsSV: MenuItem = {
    id: 'faqs-collaborateurs', label: 'FAQ COLLABORATEURS', icon: '❓',
  };

  const menuChatSV: MenuItem = {
    id: 'chat-acheteur-sv', label: 'CHAT ACHETEUR-COLLAB', icon: '💬',
  };

  // ── Profil ────────────────────────────────────────────────────────────────
  const menuProfil: MenuItem = {
    id: 'profil', label: 'PROFIL', icon: '👤',
    sousMenu: [
      { id: 'profil-compte',        label: 'Mon compte',        icon: '👤' },
      { id: 'profil-paiement',      label: 'Détails de paiement', icon: '💳' },
      { id: 'profil-forfait',       label: 'Mon forfait',       icon: '📊' },
      { id: 'mes-services',          label: 'Mes services',      icon: '💼' },
      { id: 'profil-rapport',       label: 'Rapport financier', icon: '📈' },
      { id: 'profil-factures',      label: 'Factures',          icon: '🧾' },
    ]
  };

  // ── Messagerie ────────────────────────────────────────────────────────────
  const contactMessagerie = estSiteVitrine ? vitrineNonLus : nonLus.contact;
  const totalMessagerie = estSiteVitrine ? Math.max(0, nonLus.total - nonLus.contact) + vitrineNonLus : nonLus.total;
  const menuMessagerie: MenuItem = {
    id: 'messagerie', label: 'MESSAGERIE', icon: '✉️',
    badge: totalMessagerie > 0 ? totalMessagerie : undefined,
    cleAcces: 'messagerie',
    sousMenu: [
      { id: 'messagerie-admin',         label: 'Message administration', icon: '🛡️', badge: nonLus.admin > 0 ? nonLus.admin : undefined },
      { id: 'messagerie-notifications', label: 'Notifications e-Vend',  icon: '🔔', badge: nonLus.notifs > 0 ? nonLus.notifs : undefined },
      { id: 'messagerie-contact',       label: 'Messages via formulaire contact', icon: '📋', badge: contactMessagerie > 0 ? contactMessagerie : undefined },
    ]
  };

  // ── Add-ons ───────────────────────────────────────────────────────────────
  const menuAddOn: MenuItem = {
    id: 'addon', label: 'ADD-ONS', icon: '🧩',
  };

  // 🟢 Branding & options
  const menuBrandingOptions: MenuItem = {
    id: 'branding-options', label: 'Branding & options', icon: '⚙️',
  };

  const menuStudioSimplisse: MenuItem = { id:'studio',label:'MON SITE STUDIO',icon:'🎨',sousMenu:[{ id:'studio-apercu',label:'Aperçu de mon site',icon:'👁',onClick:()=>ouvrirApercu(`/site-preview?vendeurId=${gestionnaire.id}`) },{ id:'studio-choisir-template',label:'Choisir un template',icon:'🗂️' },{ id:'studio-domaine',label:'Mon domaine',icon:'🌐' }, ...itemsImportEvend] };
  const menuVosAnnoncesSimplisse: MenuItem = { id:'annonces',label:'VOS ANNONCES',icon:'📦',sousMenu:[{ id:'annonces-liste',label:'Liste des produits',icon:'📋' },{ id:'annonces-encheres',label:'Mes enchères',icon:'🔨',cleAcces:'modeEncheres' },{ id:'annonces-make-offer',label:'Mes offres reçues',icon:'💬' },{ id:'annonces-tags',label:'Tags produits',icon:'🏷️' },{ id:'annonces-types',label:'Types produits',icon:'📑' },{ id:'annonces-categories',label:'Collections',icon:'🗂️',cleAcces:'collections' },{ id:'annonces-promos',label:'Réductions & codes',icon:'🏷️',cleAcces:'codesPromo' },{ id:'annonces-creer',label:'Ajouter un produit',icon:'➕' }] };
  // Mono-produit : UN produit. « Produit vendu » = choix de l'annonce affichée ; pas de tags, types, collections ni enchères (sans objet pour un seul produit)
  const menuVosAnnoncesMono: MenuItem = { id:'annonces',label:'VOS ANNONCES',icon:'📦',sousMenu:[{ id:'annonces-liste',label:'Liste des produits',icon:'📋' },{ id:'mono-produit',label:'Produit vendu',icon:'🎯' },{ id:'annonces-promos',label:'Réductions & codes',icon:'🏷️',cleAcces:'codesPromo' },{ id:'annonces-creer',label:'Ajouter un produit',icon:'➕' }] };
  const menuConfigMono: MenuItem = { id:'config-mes-pages',label:'CONFIG MES PAGES',icon:'🎨',sousMenu:[{ id:'simple-config-pages',label:'Configurer mes pages',icon:'✏️' },{ id:'simplisse-plan',label:'Mon plan & limites',icon:'📊' }] };
  const menuConfigCatalogue: MenuItem = { id:'config-mes-pages',label:'CONFIG MES PAGES',icon:'🏪',sousMenu:[{ id:'catalogue-config-pages',label:'Configurer mes pages',icon:'✏️' },{ id:'catalogue-plan',label:'Mon plan & limites',icon:'📊' }] };
  const menuConfigArtisan: MenuItem = { id:'config-mes-pages',label:'CONFIG MES PAGES',icon:'🎨',sousMenu:[{ id:'artisan-config-pages',label:'Configurer mes pages',icon:'✏️' },{ id:'artisan-plan',label:'Mon plan & limites',icon:'📊' }] };
  const menuConfigAuto: MenuItem = { id:'config-mes-pages',label:'CONFIG MES PAGES',icon:'🚗',sousMenu:[{ id:'auto-config-pages',label:'Configurer mes pages',icon:'✏️' },{ id:'auto-plan',label:'Mon plan & limites',icon:'📊' }] };
  const menuConfigJouets: MenuItem = { id:'config-mes-pages',label:'CONFIG MES PAGES',icon:'🧸',sousMenu:[{ id:'jouets-config-pages',label:'Configurer mes pages',icon:'✏️' },{ id:'jouets-plan',label:'Mon plan & limites',icon:'📊' }] };
  const menuConfigGothique: MenuItem = { id:'config-mes-pages',label:'CONFIG MES PAGES',icon:'🖤',sousMenu:[{ id:'gothique-config-pages',label:'Configurer mes pages',icon:'✏️' },{ id:'gothique-plan',label:'Mon plan & limites',icon:'📊' }] };
  const menuConfigBD: MenuItem = { id:'config-mes-pages',label:'CONFIG MES PAGES',icon:'💥',sousMenu:[{ id:'bd-config-pages',label:'Configurer mes pages',icon:'✏️' },{ id:'bd-plan',label:'Mon plan & limites',icon:'📊' }] };
  const menuConfigFuturiste: MenuItem = { id:'config-mes-pages',label:'CONFIG MES PAGES',icon:'⚡',sousMenu:[{ id:'futuriste-config-pages',label:'Configurer mes pages',icon:'✏️' },{ id:'futuriste-plan',label:'Mon plan & limites',icon:'📊' }] };
  const menuConfigTech: MenuItem = { id:'config-mes-pages',label:'CONFIG MES PAGES',icon:'🎮',sousMenu:[{ id:'tech-config-pages',label:'Configurer mes pages',icon:'✏️' },{ id:'tech-plan',label:'Mon plan & limites',icon:'📊' }] };
  const menuConfigRose: MenuItem = { id:'config-mes-pages',label:'CONFIG MES PAGES',icon:'🌸',sousMenu:[{ id:'rose-config-pages',label:'Configurer mes pages',icon:'✏️' },{ id:'rose-plan',label:'Mon plan & limites',icon:'📊' }] };
  const menuConfigBonbon: MenuItem = { id:'config-mes-pages',label:'CONFIG MES PAGES',icon:'🍬',sousMenu:[{ id:'bonbon-config-pages',label:'Configurer mes pages',icon:'✏️' },{ id:'bonbon-plan',label:'Mon plan & limites',icon:'📊' }] };
  const menuConfigSoleil: MenuItem = { id:'config-mes-pages',label:'CONFIG MES PAGES',icon:'☀️',sousMenu:[{ id:'soleil-config-pages',label:'Configurer mes pages',icon:'✏️' },{ id:'soleil-plan',label:'Mon plan & limites',icon:'📊' }] };
  const menuConfigSentier: MenuItem = { id:'config-mes-pages',label:'CONFIG MES PAGES',icon:'🚵',sousMenu:[{ id:'sentier-config-pages',label:'Configurer mes pages',icon:'✏️' },{ id:'sentier-plan',label:'Mon plan & limites',icon:'📊' }] };
  const menuConfigChantier: MenuItem = { id:'config-mes-pages',label:'CONFIG MES PAGES',icon:'🔨',sousMenu:[{ id:'chantier-config-pages',label:'Configurer mes pages',icon:'✏️' },{ id:'chantier-plan',label:'Mon plan & limites',icon:'📊' }] };
  const menuConfigCafe: MenuItem = { id:'config-mes-pages',label:'CONFIG MES PAGES',icon:'☕',sousMenu:[{ id:'cafe-config-pages',label:'Configurer mes pages',icon:'✏️' },{ id:'cafe-plan',label:'Mon plan & limites',icon:'📊' }] };
  const menuConfigSakura: MenuItem = { id:'config-mes-pages',label:'CONFIG MES PAGES',icon:'🌸',sousMenu:[{ id:'sakura-config-pages',label:'Configurer mes pages',icon:'✏️' },{ id:'sakura-plan',label:'Mon plan & limites',icon:'📊' }] };
  const menuConfigSport: MenuItem = { id:'config-mes-pages',label:'CONFIG MES PAGES',icon:'👟',sousMenu:[{ id:'sport-config-pages',label:'Configurer mes pages',icon:'✏️' },{ id:'sport-plan',label:'Mon plan & limites',icon:'📊' }] };
  const menuConfigJoyau: MenuItem = { id:'config-mes-pages',label:'CONFIG MES PAGES',icon:'💍',sousMenu:[{ id:'joyau-config-pages',label:'Configurer mes pages',icon:'✏️' },{ id:'joyau-plan',label:'Mon plan & limites',icon:'📊' }] };
  const menuConfigEcume: MenuItem = { id:'config-mes-pages',label:'CONFIG MES PAGES',icon:'🌊',sousMenu:[{ id:'ecume-config-pages',label:'Configurer mes pages',icon:'✏️' },{ id:'ecume-plan',label:'Mon plan & limites',icon:'📊' }] };
  const menuConfigAudace: MenuItem = { id:'config-mes-pages',label:'CONFIG MES PAGES',icon:'🔥',sousMenu:[{ id:'audace-config-pages',label:'Configurer mes pages',icon:'✏️' },{ id:'audace-plan',label:'Mon plan & limites',icon:'📊' }] };
  const menuConfigCarnaval: MenuItem = { id:'config-mes-pages',label:'CONFIG MES PAGES',icon:'🎪',sousMenu:[{ id:'carnaval-config-pages',label:'Configurer mes pages',icon:'✏️' },{ id:'carnaval-plan',label:'Mon plan & limites',icon:'📊' }] };
  const menuConfigPatchwork: MenuItem = { id:'config-mes-pages',label:'CONFIG MES PAGES',icon:'🧵',sousMenu:[{ id:'patchwork-config-pages',label:'Configurer mes pages',icon:'✏️' },{ id:'patchwork-plan',label:'Mon plan & limites',icon:'📊' }] };
  const menuConfigVigie: MenuItem = { id:'config-mes-pages',label:'CONFIG MES PAGES',icon:'🛡️',sousMenu:[{ id:'vigie-config-pages',label:'Configurer mes pages',icon:'✏️' },{ id:'vigie-plan',label:'Mon plan & limites',icon:'📊' }] };
  const menuConfigAurore: MenuItem = { id:'config-mes-pages',label:'CONFIG MES PAGES',icon:'🌌',sousMenu:[{ id:'aurore-config-pages',label:'Configurer mes pages',icon:'✏️' },{ id:'aurore-plan',label:'Mon plan & limites',icon:'📊' }] };
  const menuConfigGalerie: MenuItem = { id:'config-mes-pages',label:'CONFIG MES PAGES',icon:'🏛️',sousMenu:[{ id:'galerie-config-pages',label:'Configurer mes pages',icon:'✏️' },{ id:'galerie-plan',label:'Mon plan & limites',icon:'📊' }] };
  const menuConfigRallye: MenuItem = { id:'config-mes-pages',label:'CONFIG MES PAGES',icon:'🏁',sousMenu:[{ id:'rallye-config-pages',label:'Configurer mes pages',icon:'✏️' },{ id:'rallye-plan',label:'Mon plan & limites',icon:'📊' }] };
  const menuConfigPaon: MenuItem = { id:'config-mes-pages',label:'CONFIG MES PAGES',icon:'🦚',sousMenu:[{ id:'paon-config-pages',label:'Configurer mes pages',icon:'✏️' },{ id:'paon-plan',label:'Mon plan & limites',icon:'📊' }] };
  const menuConfigPop: MenuItem = { id:'config-mes-pages',label:'CONFIG MES PAGES',icon:'🎈',sousMenu:[{ id:'pop-config-pages',label:'Configurer mes pages',icon:'✏️' },{ id:'pop-plan',label:'Mon plan & limites',icon:'📊' }] };
  const menuConfigNocturne: MenuItem = { id:'config-mes-pages',label:'CONFIG MES PAGES',icon:'🌙',sousMenu:[{ id:'nocturne-config-pages',label:'Configurer mes pages',icon:'✏️' },{ id:'nocturne-plan',label:'Mon plan & limites',icon:'📊' }] };
  const menuConfigOrbite: MenuItem = { id:'config-mes-pages',label:'CONFIG MES PAGES',icon:'🪐',sousMenu:[{ id:'orbite-config-pages',label:'Configurer mes pages',icon:'✏️' },{ id:'orbite-plan',label:'Mon plan & limites',icon:'📊' }] };
  const menuConfigRetro: MenuItem = { id:'config-mes-pages',label:'CONFIG MES PAGES',icon:'🖥️',sousMenu:[{ id:'retro-config-pages',label:'Configurer mes pages',icon:'✏️' },{ id:'retro-plan',label:'Mon plan & limites',icon:'📊' }] };
  const menuConfigArcade: MenuItem = { id:'config-mes-pages',label:'CONFIG MES PAGES',icon:'🕹️',sousMenu:[{ id:'arcade-config-pages',label:'Configurer mes pages',icon:'✏️' },{ id:'arcade-plan',label:'Mon plan & limites',icon:'📊' }] };
  const menuConfigVapeur: MenuItem = { id:'config-mes-pages',label:'CONFIG MES PAGES',icon:'🌈',sousMenu:[{ id:'vapeur-config-pages',label:'Configurer mes pages',icon:'✏️' },{ id:'vapeur-plan',label:'Mon plan & limites',icon:'📊' }] };
  const menuConfigAgricole: MenuItem = { id:'config-mes-pages',label:'CONFIG MES PAGES',icon:'🌾',sousMenu:[{ id:'agricole-config-pages',label:'Configurer mes pages',icon:'✏️' },{ id:'agricole-plan',label:'Mon plan & limites',icon:'📊' }] };
  const menuConfigComplete: MenuItem = { id:'config-mes-pages',label:'CONFIG MES PAGES',icon:'🏪',sousMenu:[{ id:'complete-config-pages',label:'Configurer mes pages',icon:'✏️' },{ id:'complete-plan',label:'Mon plan & limites',icon:'📊' }] };
  const menuConfigMesPages: MenuItem = { id:'config-mes-pages',label:'CONFIG MES PAGES',icon:'🎨',sousMenu:[{ id:'simplisse-config-pages',label:'Configurer mes pages',icon:'✏️' },{ id:'simplisse-plan',label:'Mon plan & limites',icon:'📊' }] };

  const menuStudioPremium: MenuItem = { id:'studio',label:'MON SITE STUDIO',icon:'🎨',sousMenu:[{ id:'studio-apercu',label:'Aperçu de mon site',icon:'👁',onClick:()=>ouvrirApercu(`/site-preview?vendeurId=${gestionnaire.id}`) },{ id:'studio-choisir-template',label:'Choisir un template',icon:'🗂️' },{ id:'studio-domaine',label:'Mon domaine',icon:'🌐' }, ...itemsImportEvend] };
  const menuVosAnnoncesPremium: MenuItem = { id:'annonces',label:'VOS ANNONCES',icon:'📦',sousMenu:[{ id:'annonces-liste',label:'Liste des produits',icon:'📋' },{ id:'annonces-encheres',label:'Mes enchères',icon:'🔨',cleAcces:'modeEncheres' },{ id:'annonces-make-offer',label:'Mes offres reçues',icon:'💬' },{ id:'annonces-tags',label:'Tags produits',icon:'🏷️' },{ id:'annonces-types',label:'Types produits',icon:'📑' },{ id:'annonces-categories',label:'Collections',icon:'🗂️',cleAcces:'collections' },{ id:'annonces-promos',label:'Réductions & codes',icon:'🏷️',cleAcces:'codesPromo' },{ id:'annonces-creer',label:'Ajouter un produit',icon:'➕' }] };
  const menuConfigBoutiquePerso: MenuItem = { id:'config-bperso',label:'CONFIG MES PAGES',icon:'🛍️',sousMenu:[{ id:'bperso-config-pages',label:'Configurer mes pages',icon:'✏️' },{ id:'bperso-plan',label:'Mon plan & limites',icon:'📊' }] };
  const menuConfigPremium: MenuItem = { id:'config-premium',label:'CONFIG MES PAGES',icon:'💎',sousMenu:[{ id:'premium-config-pages',label:'Configurer mes pages',icon:'✏️' },{ id:'premium-plan',label:'Mon plan & limites',icon:'📊' }] };

  const menuStudioMode: MenuItem = { id:'studio',label:'MON SITE STUDIO',icon:'🎨',sousMenu:[{ id:'studio-apercu',label:'Aperçu de mon site',icon:'👁',onClick:()=>ouvrirApercu(`/site-preview?vendeurId=${gestionnaire.id}`) },{ id:'studio-choisir-template',label:'Choisir un template',icon:'🗂️' },{ id:'studio-domaine',label:'Mon domaine',icon:'🌐' }, ...itemsImportEvend] };
  const menuVosAnnoncesMode: MenuItem = { id:'annonces',label:'VOS ANNONCES',icon:'👗',sousMenu:[{ id:'annonces-liste',label:'Liste des produits',icon:'📋' },{ id:'annonces-tags',label:'Tags produits',icon:'🏷️' },{ id:'annonces-categories',label:'Collections',icon:'🗂️',cleAcces:'collections' },{ id:'annonces-promos',label:'Réductions & codes',icon:'🏷️',cleAcces:'codesPromo' },{ id:'annonces-creer',label:'Ajouter un produit',icon:'➕' }] };
  const menuConfigMode: MenuItem = { id:'config-mode',label:'CONFIG MES PAGES',icon:'👗',sousMenu:[{ id:'mode-config-pages',label:'Configurer mes pages',icon:'✏️' },{ id:'mode-plan',label:'Mon plan & limites',icon:'📊' }] };

  const menuStudioBeaute: MenuItem = { id:'studio',label:'MON SITE STUDIO',icon:'🎨',sousMenu:[{ id:'studio-apercu',label:'Aperçu de mon site',icon:'👁',onClick:()=>ouvrirApercu(`/site-preview?vendeurId=${gestionnaire.id}`) },{ id:'studio-choisir-template',label:'Choisir un template',icon:'🗂️' },{ id:'studio-domaine',label:'Mon domaine',icon:'🌐' }, ...itemsImportEvend] };
  const menuVosAnnoncesBeaute: MenuItem = { id:'annonces',label:'VOS PRODUITS',icon:'💄',sousMenu:[{ id:'annonces-liste',label:'Liste des produits',icon:'📋' },{ id:'annonces-categories',label:'Collections',icon:'🗂️',cleAcces:'collections' },{ id:'annonces-promos',label:'Réductions & codes',icon:'🏷️',cleAcces:'codesPromo' },{ id:'annonces-creer',label:'Ajouter un produit',icon:'➕' }] };
  const menuConfigBeaute: MenuItem = { id:'config-beaute',label:'CONFIG MES PAGES',icon:'💄',sousMenu:[{ id:'beaute-config-pages',label:'Configurer mes pages',icon:'✏️' },{ id:'beaute-plan',label:'Mon plan & limites',icon:'📊' }] };
  const menuStudioMV: MenuItem     = { id:'studio',label:'MON SITE STUDIO',icon:'🎨',sousMenu:[{ id:'studio-apercu',label:'Aperçu de mon site',icon:'👁',onClick:()=>ouvrirApercu(`/site-preview?vendeurId=${gestionnaire.id}`) },{ id:'studio-choisir-template',label:'Choisir un template',icon:'🗂️' },{ id:'studio-domaine',label:'Mon domaine',icon:'🌐' }, ...itemsImportEvend] };
  const menuConfigMV: MenuItem     = { id:'config-mv',label:'MULTI-VENDEUR',icon:'🏪',sousMenu:[{ id:'mv-contact',label:'Contact',icon:'✉️',badge: contactNonLus > 0 ? contactNonLus : undefined },{ id:'mv-premium-plan',label:'Mon plan & limites',icon:'📊' },{ id:'mv-premium-config-pages',label:'Configurer mes pages',icon:'✏️' },{ id:'config-multivendeur',label:'Config multi',icon:'⚙️' },{ id:'mv-produits',label:'Produits',icon:'📦' },{ id:'annonces-studio-categories',label:'Catégories',icon:'🗂️' },{ id:'mv-commandes',label:'Commandes',icon:'🛒' },{ id:'mv-avis',label:'Avis',icon:'⭐',badge: avisAttente > 0 ? avisAttente : undefined },...(addonsMV.questions_produit ? [{ id:'mv-questions',label:'Questions produits',icon:'💬',badge: questionsSignalees > 0 ? questionsSignalees : undefined }] : []),...(addonsMV.offres_du_jour ? [{ id:'mv-offres',label:'Offres du jour',icon:'🔥' }] : []),...(addonsMV.faire_une_offre ? [{ id:'mv-negociations',label:'Faire une offre',icon:'🤝' }] : []),...(addonsMV.plans_collab ? [{ id:'mv-plans-collab',label:'Plans collaborateurs',icon:'🧾' }] : []),...(addonsMV.encheres_visibles ? [{ id:'mv-encheres',label:'Enchères',icon:'🔨' }] : []),...(options?.verificateur_age ? [itemVerificateurAge] : []), ...(options?.popup_annonce ? [itemPopupAnnonce] : []), ...(addonsMV.parution_future ? [itemParutionFutur] : []), ...(addonsMV.favoris ? [itemFavoris] : []), ...(addonsMV.chatbot ? [{ id:'mes-chatbot', label:'Chatbot 💬', icon:'💬' }] : []),...(addonsMV.analytique ? [{ id:'mes-analytique', label:'Analytique 📈', icon:'📈' }] : []),...(addonsMV.connecteur_ebay ? [{ id:'mv-ebay', label:'Connecteur eBay', icon:'🏷️' }] : []),...(addonsMV.connecteur_etsy ? [{ id:'mv-etsy', label:'Connecteur Etsy', icon:'🧶' }] : []),...(addonsMV.pwa_boutique ? [{ id:'mv-pwa', label:'App installable', icon:'📲' }] : []),...(addonsMV.favicon_boutique ? [{ id:'mv-favicon', label:'Favicon', icon:'🖼️' }] : []),...(addonsMV.effets_boutique ? [{ id:'mv-effets', label:'Effets de boutique', icon:'🎃' }] : [])], badge: (contactNonLus + avisAttente + questionsSignalees) > 0 ? (contactNonLus + avisAttente + questionsSignalees) : undefined };

  // ── Construction du menu selon le template ────────────────────────────────
  let menuItems: MenuItem[];

  if (aucunTemplate) {
    menuItems = [
      { id: 'dashboard', label: 'TABLEAU DE BORD', icon: '📊' },
      menuSousVendeurs,
      menuBadges,
      menuBlogsSV,
      menuFaqsSV,
      menuChatSV,
      menuStudio,
      menuProfil,
      menuMessagerie,
      menuBrandingOptions,
      ...(options?.analytique ? [menuMesAnalytique] : []),
      ...(options?.chatbot ? [menuMesChatbot] : []),
      menuMesEffetsVisuels, // 🔥 AJOUT
      menuAddOn,
    ];
  } else if (estVitrine) {
    menuItems = [
      { id: 'dashboard', label: 'TABLEAU DE BORD', icon: '📊' },
      menuSousVendeurs,
      menuBadges,
      menuBlogsSV,
      menuFaqsSV,
      menuChatSV,
      menuStudio,
      {
        id: 'config', label: 'CONFIGURATION', icon: '⚙️',
        sousMenu: [
          itemConfigGenerale,
          itemConfigMV,
          itemConfigPaiements,
          { id: 'config-modeles-courriel', label: 'Modèles de courriel',    icon: '📧' },
          itemPage404, itemMaintenance,
          itemPolitiques,
          itemPages,
          itemSeo,
          itemCookies,
          itemPhotos, itemFormulaireContact, ...(options?.verificateur_age ? [itemVerificateurAge] : []), ...(options?.popup_annonce ? [itemPopupAnnonce] : []),
        ]
      },
      menuProfil,
      menuMessagerie,
      menuBrandingOptions,
      ...(options?.analytique ? [menuMesAnalytique] : []),
      ...(options?.chatbot ? [menuMesChatbot] : []),
      menuMesEffetsVisuels, // 🔥 AJOUT
      menuAddOn,
    ];
  } else if (estReservation) {
    menuItems = [
      { id: 'dashboard', label: 'TABLEAU DE BORD', icon: '📊' },
      {
        id: 'commandes', label: 'RÉSERVATIONS', icon: '📅',
        sousMenu: [
          { id: 'commandes-reservations', label: 'Gestion des réservations', icon: '📅' },
          { id: 'commandes-liste',        label: 'Liste des commandes',      icon: '📋' },
          { id: 'commandes-paiements',    label: 'Paiements',                icon: '💰' },
          { id: 'commandes-documents',    label: 'Documents',                icon: '📄' },
        ]
      },
      // Réservations : les menus Collaborateurs / Badges / Blogs / FAQ / Chat acheteur-collab ne s'appliquent pas à cette catégorie
      menuStudio,
      {
        id: 'config', label: 'CONFIGURATION', icon: '⚙️',
        sousMenu: [
          itemConfigGenerale,
          itemConfigMV,
          itemConfigPaiements,
          { id: 'config-modeles-courriel', label: 'Modèles de courriel',    icon: '📧' },
          itemPage404, itemMaintenance,
          itemPolitiques,
          itemPages,
          itemSeo,
          itemCookies,
          itemPhotos, itemFormulaireContact, ...(options?.verificateur_age ? [itemVerificateurAge] : []), ...(options?.popup_annonce ? [itemPopupAnnonce] : []),
        ]
      },
      menuProfil,
      menuMessagerie,
      menuBrandingOptions,
      ...(options?.analytique ? [menuMesAnalytique] : []),
      ...(options?.chatbot ? [menuMesChatbot] : []),
      menuMesEffetsVisuels, // 🔥 AJOUT
      menuAddOn,
    ];
  } else if (estCagnotte) {
    // Cagnotte : pas de collaborateurs, badges, blogs, FAQ, chat, branding, analytique, effets, add-ons
    menuItems = [
      { id: 'dashboard', label: 'TABLEAU DE BORD', icon: '📊' },
      {
        id: 'commandes', label: 'MA CAGNOTTE', icon: '💝',
        sousMenu: [
          { id: 'cagnotte-config',     label: 'Ma campagne',          icon: '✏️' },
          { id: 'commandes-cagnotte',  label: 'Ma Cagnotte',          icon: '💝' },
        ]
      },
      menuStudio,
      {
        id: 'config', label: 'CONFIGURATION', icon: '⚙️',
        sousMenu: [
          itemConfigGenerale,
          itemConfigPaiements,
          itemPolitiques,
          itemSeo,
          itemCookies,
        ]
      },
      menuProfil,
      menuMessagerie,
    ];
  } else if (estVitrinePro) {
    menuItems = [
      { id: 'dashboard', label: 'TABLEAU DE BORD', icon: '📊' },
      ...(options?.reservation_ecole ? [menuMesReservations] : []),
      ...(options?.abonnement_ecole ? [menuMesAbonnements] : []),
      ...(options?.pub_sponsor ? [menuMesSponsors] : []),
      ...(options?.analytique ? [menuMesAnalytique] : []),
      ...(options?.chatbot ? [menuMesChatbot] : []),
      menuMesEffetsVisuels, // 🔥 AJOUT ICI
      menuSousVendeurs,
      menuBadges,
      menuBlogsSV,
      menuFaqsSV,
      menuChatSV,
      menuStudio,
      {
        id: 'config', label: 'CONFIGURATION', icon: '⚙️',
        sousMenu: [
          itemConfigGenerale,
          itemConfigMV,
          itemConfigPaiements,
          { id: 'config-modeles-courriel', label: 'Modèles de courriel',    icon: '📧' },
          itemPage404, itemMaintenance,
          itemPolitiques,
          itemPages,
          itemSeo,
          itemCookies,
          itemPhotos, itemFormulaireContact, ...(options?.verificateur_age ? [itemVerificateurAge] : []), ...(options?.popup_annonce ? [itemPopupAnnonce] : []),
        ]
      },
      menuProfil,
      menuMessagerie,
      menuBrandingOptions,
      menuAddOn,
    ];
  } else if (estSalon) {
    menuItems = [
      { id: 'dashboard', label: 'TABLEAU DE BORD', icon: '📊' },
      {
        id: 'commandes', label: 'RÉSERVATIONS', icon: '📅',
        sousMenu: [
          { id: 'commandes-paiements',    label: 'Paiements reçus',          icon: '💰' },
          { id: 'commandes-documents',    label: 'Documents',                icon: '📄' },
        ]
      },
      menuSousVendeurs,
      menuBadges,
      menuBlogsSV,
      menuFaqsSV,
      menuChatSV,
      menuStudio,
      {
        id: 'config', label: 'CONFIGURATION', icon: '⚙️',
        sousMenu: [
          itemConfigGenerale,
          itemConfigMV,
          itemConfigPaiements,
          { id: 'config-modeles-courriel', label: 'Modèles de courriel',    icon: '📧' },
          itemPage404, itemMaintenance,
          itemPolitiques,
          itemPages,
          itemSeo,
          itemCookies,
          itemPhotos, itemFormulaireContact, ...(options?.verificateur_age ? [itemVerificateurAge] : []), ...(options?.popup_annonce ? [itemPopupAnnonce] : []),
        ]
      },
      menuProfil,
      menuMessagerie,
      menuBrandingOptions,
      ...(options?.analytique ? [menuMesAnalytique] : []),
      ...(options?.chatbot ? [menuMesChatbot] : []),
      menuMesEffetsVisuels, // 🔥 AJOUT
      menuAddOn,
    ];
  } else if (estEnchere) {
    // Enchère Galerie / Live : pas de collaborateurs, badges, blogs, FAQ, chat, branding, analytique, effets, add-ons
    menuItems = [
      { id: 'dashboard', label: 'TABLEAU DE BORD', icon: '📊' },
      {
        id: 'commandes', label: 'MES ENCHÈRES', icon: '🔨',
        sousMenu: [
          { id: 'encheres-site', label: 'Mes lots & enchères', icon: '🔨' },
        ]
      },
      menuStudio,
      {
        id: 'config', label: 'CONFIGURATION', icon: '⚙️',
        sousMenu: [
          itemConfigGenerale,
          itemConfigPaiements,
          { id: 'config-modeles-courriel', label: 'Modèles de courriel',    icon: '📧' },
          itemPage404, itemMaintenance,
          itemPolitiques,
          itemPages,
          itemSeo,
          itemCookies,
          itemPhotos, itemFormulaireContact, ...(options?.verificateur_age ? [itemVerificateurAge] : []), ...(options?.popup_annonce ? [itemPopupAnnonce] : []),
        ]
      },
      menuProfil,
      menuMessagerie,
    ];
  } else if (estAnnonces) {
    // Petites annonces : pas de collaborateurs, badges, blogs, FAQ, chat, branding, analytique, effets, add-ons
    menuItems = [
      { id: 'dashboard', label: 'TABLEAU DE BORD', icon: '📊' },
      {
        id: 'commandes', label: 'MES ANNONCES', icon: '📋',
        sousMenu: [
          { id: 'annonces-site', label: 'Mes annonces', icon: '📋' },
        ]
      },
      menuStudio,
      {
        id: 'config-mes-pages', label: 'CONFIG MES PAGES', icon: '🎨',
        sousMenu: [
          { id: 'annonces-config', label: 'Configurer mes pages', icon: '✏️' },
          { id: 'annonces-plan', label: 'Mon plan & limites', icon: '📊' },
        ]
      },
      {
        id: 'config', label: 'CONFIGURATION', icon: '⚙️',
        sousMenu: [
          itemConfigGenerale,
          itemConfigPaiements,
          { id: 'config-modeles-courriel', label: 'Modèles de courriel',    icon: '📧' },
          itemPage404, itemMaintenance,
          itemPolitiques,
          itemPages,
          itemSeo,
          itemCookies,
          itemPhotos, itemFormulaireContact, ...(options?.verificateur_age ? [itemVerificateurAge] : []), ...(options?.popup_annonce ? [itemPopupAnnonce] : []),
        ]
      },
      menuProfil,
      menuMessagerie,
    ];
  } else if (estSimplisse || estBoutiqueSimple || estBoutiqueComplete || estBoutiqueCatalogue || estBoutiqueAgricole || estBoutiqueArtisan || estBoutiqueAuto || estBoutiqueJouets || estBoutiqueGothique || estBoutiqueBD || estBoutiqueFuturiste || estBoutiqueTech || estBoutiqueRose || estBoutiqueBonbon || estBoutiqueSoleil || estBoutiqueSentier || estBoutiqueChantier || estBoutiqueCafe || estBoutiqueSakura || estBoutiqueSport || estBoutiqueJoyau || estBoutiqueEcume || estBoutiqueAudace || estBoutiqueCarnaval || estBoutiquePatchwork || estBoutiqueVigie || estBoutiqueAurore || estBoutiqueGalerie || estBoutiqueRallye || estBoutiquePaon || estBoutiquePop || estBoutiqueNocturne || estBoutiqueOrbite || estBoutiqueRetro || estBoutiqueArcade || estBoutiqueVapeur || estSimplisseMode) {
    menuItems = [
      { id:'dashboard',label:'TABLEAU DE BORD',icon:'📊' },
      avecAvis(avecQuestions(avecEncheres(avecNegociations(avecOffres(estBoutiqueSimple ? menuVosAnnoncesMono : menuVosAnnoncesSimplisse))))),
      { id:'commandes',label:'VOS COMMANDES',icon:'🛒',sousMenu:[
        { id:'commandes-liste',label:'Liste des commandes',icon:'📋' },
        { id:'commandes-paiements',label:'Paiements reçus',icon:'💰' },
        { id:'commandes-retours',label:'Retour & remboursement',icon:'🔄' },
        { id:'commandes-documents',label:'Documents gestionnaire',icon:'📄' }
      ]},
      { id:'acheteurs',label:'MES ACHETEURS',icon:'👥',sousMenu:[{ id:'acheteurs-liste',label:'Liste des acheteurs',icon:'👥' }]},
      menuStudioSimplisse,
      avecPerso(avecInfolettre(avecEtsy(avecEbay(avecAnalytique(avecPwa(avecFavicon(avecVerificateurAge(avecParutionFutur(avecFavoris(avecPopupAnnonce(avecChatbot(avecConfigEncheres(avecEffets(estSimplisseMode ? menuConfigMode : estBoutiqueOrbite ? menuConfigOrbite : estBoutiqueRetro ? menuConfigRetro : estBoutiqueArcade ? menuConfigArcade : estBoutiqueVapeur ? menuConfigVapeur : estBoutiqueNocturne ? menuConfigNocturne : estBoutiquePop ? menuConfigPop : estBoutiquePaon ? menuConfigPaon : estBoutiqueRallye ? menuConfigRallye : estBoutiqueGalerie ? menuConfigGalerie : estBoutiqueAurore ? menuConfigAurore : estBoutiqueVigie ? menuConfigVigie : estBoutiquePatchwork ? menuConfigPatchwork : estBoutiqueCarnaval ? menuConfigCarnaval : estBoutiqueAudace ? menuConfigAudace : estBoutiqueEcume ? menuConfigEcume : estBoutiqueJoyau ? menuConfigJoyau : estBoutiqueSport ? menuConfigSport : estBoutiqueSakura ? menuConfigSakura : estBoutiqueCafe ? menuConfigCafe : estBoutiqueChantier ? menuConfigChantier : estBoutiqueSentier ? menuConfigSentier : estBoutiqueSoleil ? menuConfigSoleil : estBoutiqueBonbon ? menuConfigBonbon : estBoutiqueRose ? menuConfigRose : estBoutiqueTech ? menuConfigTech : estBoutiqueFuturiste ? menuConfigFuturiste : estBoutiqueBD ? menuConfigBD : estBoutiqueGothique ? menuConfigGothique : estBoutiqueJouets ? menuConfigJouets : estBoutiqueAuto ? menuConfigAuto : estBoutiqueArtisan ? menuConfigArtisan : estBoutiqueAgricole ? menuConfigAgricole : estBoutiqueCatalogue ? menuConfigCatalogue : estBoutiqueComplete ? menuConfigComplete : estBoutiqueSimple ? menuConfigMono : menuConfigMesPages)))))))))))))),
      { id:'config',label:'CONFIGURATION',icon:'⚙️',sousMenu:[
        itemConfigGenerale,itemConfigMV,itemConfigPaiements,
        { id:'config-expedition',label:"Méthode d'expédition",icon:'🚚' },
        { id:'config-taxes',label:'Taxes',icon:'🧾' },
        { id:'config-modeles-courriel',label:'Modèles de courriel',icon:'📧' },
        itemPage404, itemMaintenance,itemPolitiques,itemMesBlogs,itemPages,itemSeo,itemCookies,itemPhotos,itemFormulaireContact,
        ...(options?.verificateur_age ? [itemVerificateurAge] : []),
        ...(options?.popup_annonce ? [itemPopupAnnonce] : [])
      ]},
      menuProfil,
      menuMessagerie,
      ...(options?.analytique ? [menuMesAnalytique] : []),
      ...(options?.chatbot ? [menuMesChatbot] : []),
      menuMesEffetsVisuels, // 🔥 AJOUT
      menuAddOn
    ];
  } else if (estPremium || estBoutiquePerso) {
    menuItems = [
      { id:'dashboard',label:'TABLEAU DE BORD',icon:'📊' },
      avecAvis(avecQuestions(avecEncheres(avecNegociations(avecOffres(menuVosAnnoncesPremium))))),
      { id:'commandes',label:'VOS COMMANDES',icon:'🛒',sousMenu:[
        { id:'commandes-liste',label:'Liste des commandes',icon:'📋' },
        { id:'commandes-paiements',label:'Paiements reçus',icon:'💰' },
        { id:'commandes-retours',label:'Retour & remboursement',icon:'🔄' },
        { id:'commandes-documents',label:'Documents gestionnaire',icon:'📄' }
      ]},
      { id:'acheteurs',label:'MES ACHETEURS',icon:'👥',sousMenu:[{ id:'acheteurs-liste',label:'Liste des acheteurs',icon:'👥' }]},
      menuStudioPremium,
      avecPerso(avecInfolettre(avecEtsy(avecEbay(avecAnalytique(avecPwa(avecFavicon(avecVerificateurAge(avecParutionFutur(avecFavoris(avecPopupAnnonce(avecChatbot(avecConfigEncheres(avecEffets(estBoutiquePerso ? menuConfigBoutiquePerso : menuConfigPremium)))))))))))))),
      { id:'config',label:'CONFIGURATION',icon:'⚙️',sousMenu:[
        itemConfigGenerale,itemConfigMV,itemConfigPaiements,
        { id:'config-expedition',label:"Méthode d'expédition",icon:'🚚' },
        { id:'config-taxes',label:'Taxes',icon:'🧾' },
        { id:'config-modeles-courriel',label:'Modèles de courriel',icon:'📧' },
        itemPage404, itemMaintenance,itemPolitiques,itemMesBlogs,itemPages,itemSeo,itemCookies,itemPhotos,itemFormulaireContact,
        ...(options?.verificateur_age ? [itemVerificateurAge] : []),
        ...(options?.popup_annonce ? [itemPopupAnnonce] : [])
      ]},
      menuProfil,
      menuMessagerie,
      ...(options?.analytique ? [menuMesAnalytique] : []),
      ...(options?.chatbot ? [menuMesChatbot] : []),
      menuMesEffetsVisuels, // 🔥 AJOUT
      menuAddOn
    ];
  } else if (estSimplisseMode) {
    menuItems = [
      { id:'dashboard',label:'TABLEAU DE BORD',icon:'📊' },
      avecNegociations(avecOffres(menuVosAnnoncesMode)),
      { id:'commandes',label:'VOS COMMANDES',icon:'🛒',sousMenu:[
        { id:'commandes-liste',label:'Liste des commandes',icon:'📋' },
        { id:'commandes-paiements',label:'Paiements reçus',icon:'💰' },
        { id:'commandes-retours',label:'Retour & remboursement',icon:'🔄' },
        { id:'commandes-documents',label:'Documents gestionnaire',icon:'📄' }
      ]},
      { id:'acheteurs',label:'MES ACHETEURS',icon:'👥',sousMenu:[{ id:'acheteurs-liste',label:'Liste des acheteurs',icon:'👥' }]},
      menuStudioMode,
      avecEffets(menuConfigMode),
      { id:'config',label:'CONFIGURATION',icon:'⚙️',sousMenu:[
        itemConfigGenerale,itemConfigMV,itemConfigPaiements,
        { id:'config-expedition',label:"Méthode d'expédition",icon:'🚚' },
        { id:'config-taxes',label:'Taxes',icon:'🧾' },
        { id:'config-modeles-courriel',label:'Modèles de courriel',icon:'📧' },
        itemPage404, itemMaintenance,itemPolitiques,itemMesBlogs,itemPages,itemSeo,itemCookies,itemPhotos,itemFormulaireContact,
        ...(options?.verificateur_age ? [itemVerificateurAge] : []),
        ...(options?.popup_annonce ? [itemPopupAnnonce] : [])
      ]},
      menuProfil,
      menuMessagerie,
      ...(options?.analytique ? [menuMesAnalytique] : []),
      ...(options?.chatbot ? [menuMesChatbot] : []),
      menuMesEffetsVisuels, // 🔥 AJOUT
      menuAddOn
    ];
  } else if (estMultiVendeur) {
    menuItems = [
      { id:'dashboard',label:'TABLEAU DE BORD',icon:'📊' },
      menuSousVendeurs,
      { id:'mv-acheteurs',label:'MES ACHETEURS',icon:'👥' },   // acheteurs de la marketplace (template MV seulement)
      ...(addonsMV.badges ? [menuBadges] : []),
      ...(addonsMV.chat_collab ? [menuChatSV] : []),
      menuStudioMV,
      menuConfigMV,
      { id:'config',label:'CONFIGURATION',icon:'⚙️',sousMenu:[
        itemConfigGenerale,itemConfigPaiements,
        { id:'config-expedition',label:"Méthode d'expédition",icon:'🚚' },
        { id:'config-courriels-boutique',label:'Modèles de courriel',icon:'📧' },
        itemPage404, itemMaintenance,itemPolitiques,itemPages,itemSeo,itemCookies,itemPhotos,
        ...(options?.verificateur_age ? [itemVerificateurAge] : []),
        ...(options?.popup_annonce ? [itemPopupAnnonce] : [])
      ]},
      menuProfil,
      menuMessagerie,
      // (« Effets visuels » retiré du menu MV : remplacé par l'add-on « Effets de boutique » dans MULTI-VENDEUR)
    ];
  } else if (estBeaute) {
    menuItems = [
      { id:'dashboard',label:'TABLEAU DE BORD',icon:'📊' },
      avecNegociations(avecOffres(menuVosAnnoncesBeaute)),
      { id:'commandes',label:'VOS COMMANDES',icon:'🛒',sousMenu:[
        { id:'commandes-liste',label:'Liste des commandes',icon:'📋' },
        { id:'commandes-paiements',label:'Paiements reçus',icon:'💰' },
        { id:'commandes-retours',label:'Retour & remboursement',icon:'🔄' },
        { id:'commandes-documents',label:'Documents gestionnaire',icon:'📄' }
      ]},
      { id:'acheteurs',label:'MES ACHETEURS',icon:'👥',sousMenu:[{ id:'acheteurs-liste',label:'Liste des acheteurs',icon:'👥' }]},
      menuStudioBeaute,
      avecEffets(menuConfigBeaute),
      { id:'config',label:'CONFIGURATION',icon:'⚙️',sousMenu:[
        itemConfigGenerale,itemConfigMV,itemConfigPaiements,
        { id:'config-expedition',label:"Méthode d'expédition",icon:'🚚' },
        { id:'config-taxes',label:'Taxes',icon:'🧾' },
        { id:'config-modeles-courriel',label:'Modèles de courriel',icon:'📧' },
        itemPage404, itemMaintenance,itemPolitiques,itemMesBlogs,itemPages,itemSeo,itemCookies,itemPhotos,itemFormulaireContact,
        ...(options?.verificateur_age ? [itemVerificateurAge] : []),
        ...(options?.popup_annonce ? [itemPopupAnnonce] : [])
      ]},
      menuProfil,
      menuMessagerie,
      ...(options?.analytique ? [menuMesAnalytique] : []),
      ...(options?.chatbot ? [menuMesChatbot] : []),
      menuMesEffetsVisuels, // 🔥 AJOUT
      menuAddOn
    ];
  } else {
    // boutique-complete + défaut → menu COMPLET e-Vend
    menuItems = [
      { id: 'dashboard', label: 'TABLEAU DE BORD', icon: '📊' },
      {
        id: 'annonces', label: 'VOS ANNONCES', icon: '📦',
        sousMenu: [
          { id: 'annonces-liste',      label: 'Liste des produits',    icon: '📋' },
          { id: 'annonces-encheres',   label: 'Mes enchères',          icon: '🔨', cleAcces: 'modeEncheres' },
          { id: 'annonces-make-offer', label: 'Mes offres reçues',     icon: '💬' },
          { id: 'annonces-tags',       label: 'Tags produits',         icon: '🏷️' },
          { id: 'annonces-types',      label: 'Types produits',        icon: '📑' },
          { id: 'annonces-categories', label: 'Collections',           icon: '🗂️', cleAcces: 'collections' },
          { id: 'annonces-promos',     label: 'Réductions & codes',    icon: '🏷️', cleAcces: 'codesPromo' },
        ]
      },
      {
        id: 'commandes', label: 'VOS COMMANDES', icon: '📦',
        sousMenu: [
          { id: 'commandes-liste',        label: 'Liste des commandes',      icon: '📋' },
          { id: 'commandes-cagnotte',     label: 'Ma Cagnotte',              icon: '💝' },
          { id: 'commandes-paiements',    label: 'Paiements & commissions',  icon: '💰' },
          { id: 'commandes-retours',      label: 'Retour & remboursement',   icon: '🔄' },
          { id: 'commandes-brouillon',    label: 'Commande brouillon',       icon: '📝', cleAcces: 'commandesBrouillon' },
          { id: 'commandes-documents',    label: 'Documents gestionnaire',       icon: '📄' },
          { id: 'commandes-reservations', label: 'Gestion des réservations', icon: '📅' },
        ]
      },
      {
        id: 'acheteurs', label: 'MES ACHETEURS', icon: '👥',
        sousMenu: [
          { id: 'acheteurs-liste', label: 'Liste des acheteurs', icon: '👥' },
        ]
      },
      {
        id: 'config', label: 'CONFIGURATION', icon: '⚙️',
        sousMenu: [
          itemConfigGenerale,
          itemConfigMV,
          itemConfigPaiements,
          { id: 'config-expedition',       label: "Méthode d'expédition",    icon: '🚚' },
          { id: 'config-modeles-courriel', label: 'Modèles de courriel',     icon: '📧' },
          { id: 'config-facture',          label: 'Modèle de facture',       icon: '🧾' },
        ]
      },
      {
        id: 'profil', label: 'PROFIL', icon: '👤',
        sousMenu: [
          { id: 'profil-compte',        label: 'Mon compte',          icon: '👤' },
          { id: 'ma-boutique',          label: 'Ma boutique',         icon: '🏪', onClick: ouvrirBoutiqueNouvelOnglet },
          { id: 'profil-paiement',      label: 'Détails de paiement', icon: '💳' },
          { id: 'profil-avis',          label: 'Mes avis',            icon: '⭐' },
          { id: 'profil-avis-produits', label: 'Mes avis produits',   icon: '📝' },
          { id: 'profil-blogs',         label: 'Mes Blogs',           icon: '📝', cleAcces: 'blog' },
          { id: 'profil-faq',           label: 'Ma FAQ',              icon: '❓', cleAcces: 'faq' },
          { id: 'profil-badges',        label: 'Mes badges',          icon: '🏅' },
          { id: 'profil-forfait',       label: 'Mon forfait',         icon: '📊' },
          { id: 'mes-services',          label: 'Mes services',        icon: '💼' },
          { id: 'profil-rapport',       label: 'Rapport financier',   icon: '📈' },
          { id: 'profil-factures',      label: 'Factures',            icon: '🧾' },
        ]
      },
      {
        id: 'guides', label: 'GUIDES', icon: '📚',
        sousMenu: [
          { id: 'guides-baisse-prix',  label: 'Alerte de baisse de prix',       icon: '🔔', href: 'https://e-vend.ca/documents/alerte-de-baisse-de-prix' },
          { id: 'guides-faq',          label: 'FAQ',                             icon: '❓', href: 'https://e-vend.ca/documents/faq-vendeur' },
          { id: 'guides-expedition',   label: "Frais et méthodes d'expédition", icon: '📦', href: 'https://e-vend.ca/documents/frais-expedition' },
          { id: 'guides-commandes',    label: 'Gestion des commandes',          icon: '🛒', href: 'https://e-vend.ca/documents/gestion-des-commandes' },
          { id: 'guides-vendeur',      label: 'Guide du gestionnaire',               icon: '📘', href: 'https://e-vend.ca/documents/tableau-bord-vendeur' },
          { id: 'guides-plans',        label: 'Les plans gestionnaires (Forfaits)',   icon: '💎', href: 'https://e-vend.ca/documents/les-vendeurs-e-vend' },
          { id: 'guides-score',        label: 'Score de confiance',             icon: '⭐', href: 'https://e-vend.ca/documents/guide-systeme-scores-confiances' },
          { id: 'guides-stripe',       label: 'Guide Stripe Connect',           icon: '💳', href: 'https://e-vend.ca/documents/introduction-compte-stripe' },
        ]
      },
      menuMessagerie,
      menuBrandingOptions,
      menuMesEffetsVisuels, // 🔥 AJOUT
      menuAddOn,
      menuSousVendeurs,
      menuBadges,
      menuBlogsSV,
      menuFaqsSV,
      menuChatSV,
      menuStudio,
      { id: 'creer', label: 'CRÉER UNE ANNONCE', icon: '➕' },
    ];
  }

  // ── Sites VITRINE : un menu « VITRINE » avec un sous-menu par add-on activé. Ces entrées sont retirées
  //    de leur ancienne place (menus du haut et CONFIGURATION) pour éviter les doublons.
  //    Les menus Collaborateurs / Badges / Blogs / FAQ / Chat acheteur-collab et « Config multivendeur » sont aussi cachés,
  //    ainsi que le menu ADD-ONS (remplacé par VITRINE → Mon plan & add-ons). ──
  if (IDS_SITES_VITRINE.has(templateActif)) {
    // Ces templates gèrent leurs réservations dans leur propre page, sous « Mon plan & add-ons »
    const aSaPage = ['reservation-spectacle', 'reservation-restaurant', 'reservation-service'].includes(templateActif);
    const menuVitrine: MenuItem = {
      id: 'vitrine-menu', label: 'VITRINE', icon: '🖼️',
      sousMenu: [
        { id: 'vitrine-plan', label: 'Mon plan & add-ons', icon: '📊' },
        ...(templateActif === 'vitrine-perso' ? [{ id: 'studio-config-template', label: 'Ma page personnalisée', icon: '🧱' }] : []),
        ...(templateActif === 'reservation-spectacle' ? [{ id: 'billets-spectacle', label: 'Billets de spectacle', icon: '🎫' }] : []),
        ...(templateActif === 'reservation-restaurant' ? [{ id: 'reservations-table', label: 'Réservations', icon: '📅' }] : []),
        ...(templateActif === 'reservation-service' ? [{ id: 'rendez-vous', label: 'Rendez-vous', icon: '📅' }] : []),
        ...(options?.verificateur_age ? [itemVerificateurAge] : []),
        ...(options?.popup_annonce ? [itemPopupAnnonce] : []),
        // Spectacle : l'add-on sert au paiement en ligne (réglé dans « Billets de spectacle »), pas à la page des cours
        ...(options?.reservation_ecole && !aSaPage ? [{ id: 'mes-reservations', label: 'Vitrine Réservation', icon: '📅' }] : []),
        ...(options?.abonnement_ecole ? [{ id: 'abonnements-clients', label: 'Vitrine Abonnement', icon: '💳' }] : []),
        ...(templateActif === 'reservation-restaurant' || templateActif === 'reservation-service' || options?.reservation_ecole || options?.abonnement_ecole ? [{ id: 'vitrine-smtp', label: 'Serveur de courriel (SMTP)', icon: '📮' }] : []),
        ...(options?.pub_sponsor ? [{ id: 'mes-sponsors', label: 'Mes sponsors', icon: '⭐' }] : []),
        ...(options?.analytique ? [{ id: 'mes-analytique', label: 'Analytique', icon: '📈' }] : []),
        ...(options?.chatbot ? [{ id: 'mes-chatbot', label: 'Chat bot', icon: '💬' }] : []),
        ...(options?.favicon_vitrine ? [{ id: 'vitrine-favicon', label: 'Favicon', icon: '🖼️' }] : []),
        ...(options?.pwa_vitrine ? [{ id: 'vitrine-pwa', label: 'App installable', icon: '📲' }] : []),
        ...(options?.effets_vitrine ? [{ id: 'vitrine-effets', label: 'Effets de boutique', icon: '🎃' }] : []),
        ...(options?.infolettre_vitrine ? [{ id: 'vitrine-infolettre', label: 'Infolettre', icon: '📧' }] : []),
      ],
    };
    const anciens = ['mes-reservations', 'abonnements-clients', 'mes-sponsors', 'mes-analytique', 'mes-chatbot', 'branding-options', menuMesEffetsVisuels.id,
      menuSousVendeurs.id, menuBadges.id, menuBlogsSV.id, menuFaqsSV.id, menuChatSV.id, menuAddOn.id];
    const anciensSousMenus = [itemVerificateurAge.id, itemPopupAnnonce.id, menuMesEffetsVisuels.id, itemConfigMV.id];
    menuItems = menuItems
      .filter(m => !anciens.includes(m.id))
      .map(m => m.sousMenu ? { ...m, sousMenu: m.sousMenu.filter(x => !anciensSousMenus.includes(x.id)) } : m);
    // Spectacle, table et rendez-vous : tout est dans VITRINE, la section RÉSERVATIONS ne sert pas
    if (aSaPage) menuItems = menuItems.filter(m => m.id !== 'commandes');
    menuItems.splice(1, 0, menuVitrine);   // juste sous « Tableau de bord »
  }

  // Vitrines refaites : le formulaire se règle dans l'onglet « Formulaire » de la config du template
  if (VITRINES_FORMULAIRE_EN_ONGLET.includes(templateActif)) {
    menuItems = menuItems.map(m => m.sousMenu ? { ...m, sousMenu: m.sousMenu.filter(x => x.id !== itemFormulaireContact.id) } : m);
  }

  // ... le reste du fichier (menuStyle, mainContentStyle, topBarFixedStyle, footerFixedStyle, renderPage, topBarContent, return)
  // ⚠️ Je continue avec la suite du fichier...

  const menuStyle: React.CSSProperties = {
    width: isMobile ? (menuMobileOuvert ? '280px' : '0px') : '280px',
    background: '#111111',
    backgroundImage: 'linear-gradient(180deg, #111111 0%, #1a1a1a 100%)',
    borderRight: '1px solid rgba(255,255,255,0.1)',
    position: 'fixed',
    left: 0,
    top: 0,
    bottom: 0,
    height: '100vh',
    display: 'flex',
    flexDirection: 'column',
    overflowY: 'auto',
    color: '#fff',
    boxShadow: '2px 0 10px rgba(0,0,0,0.3)',
    zIndex: 1000,
    transition: 'width 0.3s ease',
    overflowX: 'hidden'
  };

  const mainContentStyle: React.CSSProperties = {
    flex: 1,
    marginLeft: isMobile ? '0px' : '280px',
    display: 'flex',
    flexDirection: 'column',
    minHeight: '100vh',
    backgroundColor: '#f4f6f8',
    overflow: 'hidden',
    transition: 'margin-left 0.3s ease'
  };

  const topBarFixedStyle: React.CSSProperties = {
    position: 'fixed',
    top: 0,
    left: isMobile ? '0px' : '280px',
    right: 0,
    zIndex: 900,
    height: '56px',
    transition: 'left 0.3s ease'
  };

  const footerFixedStyle: React.CSSProperties = {
    position: 'fixed',
    bottom: 0,
    left: isMobile ? '0px' : '280px',
    right: 0,
    height: '40px',
    backgroundColor: '#2c3e50',
    borderTop: '1px solid #34495e',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: isMobile ? '10px' : '12px',
    color: '#ecf0f1',
    zIndex: 900,
    transition: 'left 0.3s ease'
  };

  const handleResetConfig = async () => {
    setResetLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_BASE}/studio/sites/${gestionnaire.id}/reset`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
        credentials: 'include',
      });
      if (!res.ok) throw new Error();
      setResetDone(true);
      setResetConfirm(false);
      setTimeout(() => window.location.reload(), 1500);
    } catch {
      alert('Erreur lors de la réinitialisation.');
    }
    setResetLoading(false);
  };

  // Onglet « Étiquettes d'expédition » de la Config générale : boutique solo seulement, si au moins un add-on d'étiquettes est acheté
  const ongletEtiquettesSolo = (estSolo && (addonsBoutique.etiquette_shippo || addonsBoutique.etiquette_easypost || addonsBoutique.etiquette_postescanada))
    ? <BoutiqueEtiquettes gestionnaireId={gestionnaire.id} accent={accentSolo} isMobile={isMobile} pagePlan={pagePlanSolo} naviguerVers={setPageActive} />
    : undefined;
  const renderPage = () => {
    // ── Templates boutique (solo) : pages Boutique*, jamais les anciennes pages e-Vend ni le MV ──
    if (estSolo) {
      const versListe = () => setPageActive('annonces-liste');
      const propsCreer = { gestionnaireId: gestionnaire.id, accent: accentSolo, isMobile, pagePlan: pagePlanSolo, naviguerVers: setPageActive, onRetour: versListe };
      if (pageActive === 'annonces-liste') return <BoutiqueListeProduits gestionnaireId={gestionnaire.id} accent={accentSolo} isMobile={isMobile} pagePlan={pagePlanSolo} offresActif={!!addonsBoutique.offres_du_jour} encheresActif={!!addonsBoutique.encheres} naviguerVers={setPageActive} />;
      if (pageActive === 'annonces-offres' || pageActive.startsWith('annonces-offres?id=')) {
        const idOffre = parseInt(pageActive.replace('annonces-offres?id=', ''), 10);
        const initial = Number.isInteger(idOffre) && idOffre > 0 ? idOffre : null;
        return <BoutiqueOffres key={`offres-${initial || 0}`} gestionnaireId={gestionnaire.id} accent={accentSolo} isMobile={isMobile} produitInitial={initial} pagePlan={pagePlanSolo} naviguerVers={setPageActive} />;
      }
      if (pageActive === 'mono-produit' && estBoutiqueSimple) return <BoutiqueMonoProduit gestionnaireId={gestionnaire.id} accent={accentSolo} isMobile={isMobile} naviguerVers={setPageActive} />;
      if (pageActive === 'annonces-encheres') return <BoutiqueEncheres gestionnaireId={gestionnaire.id} accent={accentSolo} isMobile={isMobile} pagePlan={pagePlanSolo} naviguerVers={setPageActive} />;
      if (pageActive === 'boutique-config-encheres') return <BoutiqueConfigEncheres gestionnaireId={gestionnaire.id} accent={accentSolo} isMobile={isMobile} pagePlan={pagePlanSolo} naviguerVers={setPageActive} />;
      if (pageActive === 'boutique-mes-blogs') return <BoutiqueBlog gestionnaireId={gestionnaire.id} accent={accentSolo} isMobile={isMobile} />;
      if (pageActive === 'boutique-chatbot' && addonsBoutique.chatbot) return <BoutiqueChatbot gestionnaireId={gestionnaire.id} accent={accentSolo} isMobile={isMobile} />;
      if (pageActive === 'boutique-popup-annonce' && addonsBoutique.popup_annonce) return <BoutiquePopupAnnonce gestionnaireId={gestionnaire.id} accent={accentSolo} isMobile={isMobile} />;
      if (pageActive === 'boutique-favoris' && addonsBoutique.favoris) return <BoutiqueFavorisConfig gestionnaireId={gestionnaire.id} accent={accentSolo} isMobile={isMobile} />;
      if (pageActive === 'boutique-parution-futur' && addonsBoutique.parution_future) return <BoutiqueParutionFutur gestionnaireId={gestionnaire.id} accent={accentSolo} isMobile={isMobile} pagePlan={pagePlanSolo} naviguerVers={setPageActive} />;
      if (pageActive === 'boutique-verificateur-age' && addonsBoutique.verificateur_age) return <BoutiqueVerificateurAge gestionnaireId={gestionnaire.id} accent={accentSolo} isMobile={isMobile} pagePlan={pagePlanSolo} naviguerVers={setPageActive} />;
      if (pageActive === 'boutique-favicon' && addonsBoutique.favicon_boutique) return <BoutiqueFavicon gestionnaireId={gestionnaire.id} accent={accentSolo} isMobile={isMobile} pagePlan={pagePlanSolo} naviguerVers={setPageActive} />;
      if (pageActive === 'boutique-analytique' && addonsBoutique.analytique) return <BoutiqueAnalytique gestionnaireId={gestionnaire.id} accent={accentSolo} isMobile={isMobile} pagePlan={pagePlanSolo} naviguerVers={setPageActive} />;
      if (pageActive === 'boutique-ebay' && addonsBoutique.connecteur_ebay) return <BoutiqueEbay gestionnaireId={gestionnaire.id} accent={accentSolo} isMobile={isMobile} pagePlan={pagePlanSolo} naviguerVers={setPageActive} />;
      if (pageActive === 'boutique-etsy' && addonsBoutique.connecteur_etsy) return <BoutiqueEtsy gestionnaireId={gestionnaire.id} accent={accentSolo} isMobile={isMobile} pagePlan={pagePlanSolo} naviguerVers={setPageActive} />;
      if (pageActive === 'boutique-infolettre' && addonsBoutique.infolettre) return <BoutiqueInfolettre gestionnaireId={gestionnaire.id} accent={accentSolo} isMobile={isMobile} pagePlan={pagePlanSolo} naviguerVers={setPageActive} />;
      if (pageActive === 'boutique-perso' && addonsBoutique.personnalisation) return <BoutiquePerso gestionnaireId={gestionnaire.id} accent={accentSolo} isMobile={isMobile} pagePlan={pagePlanSolo} naviguerVers={setPageActive} />;
      if (pageActive === 'boutique-pwa' && addonsBoutique.pwa_boutique) return <BoutiquePwa gestionnaireId={gestionnaire.id} accent={accentSolo} isMobile={isMobile} pagePlan={pagePlanSolo} naviguerVers={setPageActive} />;
      if (pageActive === 'annonces-avis' && addonsBoutique.avis_clients) return <BoutiqueAvis gestionnaireId={gestionnaire.id} accent={accentSolo} isMobile={isMobile} pagePlan={pagePlanSolo} naviguerVers={setPageActive} />;
      if (pageActive === 'annonces-questions') return <BoutiqueQuestions gestionnaireId={gestionnaire.id} accent={accentSolo} isMobile={isMobile} pagePlan={pagePlanSolo} naviguerVers={setPageActive} />;
      if (pageActive === 'annonces-negociations') return <BoutiqueNegociations gestionnaireId={gestionnaire.id} accent={accentSolo} isMobile={isMobile} pagePlan={pagePlanSolo} naviguerVers={setPageActive} />;
      if (pageActive === 'annonces-creer' || pageActive === 'creer') return <BoutiqueCreerAnnonce key="nouvelle" produitId={null} {...propsCreer} />;
      if (pageActive.startsWith('modifier-annonce?id=')) {
        const idModif = parseInt(pageActive.replace('modifier-annonce?id=', ''), 10);
        if (Number.isInteger(idModif) && idModif > 0) return <BoutiqueCreerAnnonce key={`modif-${idModif}`} produitId={idModif} {...propsCreer} />;
      }
      if (pageActive === 'premium-plan' || pageActive === 'bperso-plan' || pageActive === 'simplisse-plan' || pageActive === 'complete-plan' || pageActive === 'catalogue-plan' || pageActive === 'agricole-plan' || pageActive === 'artisan-plan' || pageActive === 'auto-plan' || pageActive === 'jouets-plan' || pageActive === 'gothique-plan' || pageActive === 'bd-plan' || pageActive === 'futuriste-plan' || pageActive === 'tech-plan' || pageActive === 'rose-plan' || pageActive === 'bonbon-plan' || pageActive === 'soleil-plan' || pageActive === 'sentier-plan' || pageActive === 'chantier-plan' || pageActive === 'cafe-plan' || pageActive === 'sakura-plan' || pageActive === 'sport-plan' || pageActive === 'joyau-plan' || pageActive === 'ecume-plan' || pageActive === 'audace-plan' || pageActive === 'carnaval-plan' || pageActive === 'patchwork-plan' || pageActive === 'vigie-plan' || pageActive === 'aurore-plan' || pageActive === 'galerie-plan' || pageActive === 'rallye-plan' || pageActive === 'paon-plan' || pageActive === 'pop-plan' || pageActive === 'nocturne-plan' || pageActive === 'orbite-plan' || pageActive === 'retro-plan' || pageActive === 'arcade-plan' || pageActive === 'vapeur-plan' || pageActive === 'mode-plan' || pageActive === 'beaute-plan') {
        return <BoutiquePlan gestionnaireId={gestionnaire.id} accent={accentSolo} naviguerVers={setPageActive} onAddonsChange={setAddonsBoutique} />;
      }
      if (pageActive === 'boutique-effets') return <BoutiqueEffets gestionnaireId={gestionnaire.id} accent={accentSolo} />;
      if (pageActive === 'config-paiements') return <BoutiqueConfigPaiements gestionnaireId={gestionnaire.id} accent={accentSolo} />;
      if (pageActive === 'config-expedition') return <BoutiqueExpedition gestionnaireId={gestionnaire.id} accent={accentSolo} />;
      if (pageActive === 'annonces-promos') return <BoutiquePromos gestionnaireId={gestionnaire.id} accent={accentSolo} isMobile={isMobile} />;
      if (pageActive === 'commandes-liste') return <BoutiqueCommandes gestionnaireId={gestionnaire.id} accent={accentSolo} isMobile={isMobile} naviguerVers={setPageActive} />;
      if (pageActive === 'commandes-retours') return <BoutiqueRetours gestionnaireId={gestionnaire.id} accent={accentSolo} isMobile={isMobile} />;
      if (pageActive === 'commandes-paiements') return <BoutiquePaiements gestionnaireId={gestionnaire.id} accent={accentSolo} isMobile={isMobile} naviguerVers={setPageActive} />;
      if (pageActive === 'config-taxes') return <BoutiqueTaxes gestionnaireId={gestionnaire.id} accent={accentSolo} naviguerVers={setPageActive} />;
    }
    if (pageActive === 'creer') return <CreerAnnonce onRetour={() => setPageActive('annonces-liste')} />;
    if (pageActive.startsWith('creer-annonce?dupliquer=')) {
      const dupliquerDeId = pageActive.replace('creer-annonce?dupliquer=', '');
      return <CreerAnnonce dupliquerDeId={dupliquerDeId} onRetour={() => setPageActive('annonces-liste')} gestionnaireId={gestionnaire.id} />;
    }
    if (pageActive.startsWith('modifier-annonce?id=')) {
      const produitId = pageActive.replace('modifier-annonce?id=', '');
      return <CreerAnnonce produitId={produitId} gestionnaireId={gestionnaire.id} onRetour={() => setPageActive('annonces-liste')} />;
    }
    if (pageActive.startsWith('modifier-annonce-')) {
      const produitId = pageActive.replace('modifier-annonce-', '');
      return <CreerAnnonce produitId={produitId} gestionnaireId={gestionnaire.id} onRetour={() => setPageActive('annonces-liste')} />;
    }
    if (pageActive === 'profil-compte')         return <StudioMonCompte           gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'commandes-liste') return <ListeCommandes naviguerVers={(page: string) => setPageActive(page)} gestionnaireId={gestionnaire.id} onVoirCommande={(id: number) => { setCommandeSelectionnee(id); setPageActive('commande-detail'); }} />;
    if (pageActive === 'commande-detail') {
      if (!commandeSelectionnee) { setPageActive('commandes-liste'); return null; }
      return <DetailCommande commandeId={commandeSelectionnee} retourListe={() => setPageActive('commandes-liste')} />;
    }
    if (pageActive === 'commandes-paiements') return <PaiementsCommandes />;
    if (pageActive === 'commandes-retours') return <RetourRemboursements />;
    if (pageActive === 'commandes-brouillon') return <CommandesBrouillons />;
    if (pageActive === 'commandes-documents') return <DocumentsVendeur />;
    if (pageActive === 'config-generale') return <StudioConfigGenerale gestionnaireId={gestionnaire.id} ongletEtiquettes={ongletEtiquettesSolo} />;
    if (pageActive === 'config-expedition') return <MethodesExpedition gestionnaireId={gestionnaire.id} onRetour={() => setPageActive('dashboard')} />;
    if (pageActive === 'config-modeles-courriel') return <ModelesCourrielStudio vendeurId={gestionnaire.id} />;
    if (pageActive === 'commandes-reservations') return <GestionReservations vendeurId={gestionnaire.id} />;
    if (pageActive === 'reservations-table') return <MesReservationsTable gestionnaireId={gestionnaire.id} naviguerVers={setPageActive} />;
    if (pageActive === 'rendez-vous') return <MesRendezVous gestionnaireId={gestionnaire.id} naviguerVers={setPageActive} />;
    if (pageActive === 'billets-spectacle') return <MesBilletsSpectacle gestionnaireId={gestionnaire.id} naviguerVers={setPageActive} />;
    if (pageActive === 'mes-reservations') return <MesReservationsEcole gestionnaireId={gestionnaire.id} vitrine={IDS_SITES_VITRINE.has(templateActif) && !templateActif.startsWith('cours-')} />;
    if (pageActive === 'abonnements-clients') return <MesAbonnementsEcole gestionnaireId={gestionnaire.id} vitrine={IDS_SITES_VITRINE.has(templateActif) && !templateActif.startsWith('cours-')} />;
    if (pageActive === 'mes-sponsors') return <MesSponsorsGestionnaire gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'mes-analytique') return <AnalytiqueGestionnaire gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'mes-chatbot') return <ChatbotConfig gestionnaireId={gestionnaire.id} modeMV={estMultiVendeur} />;
    if (pageActive === 'mes-effets-visuels') return <ConfigStoreEffects gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'config-paiements') return <ConfigurationPaiements gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'encheres-site') return <MesEncheresSite gestionnaireId={gestionnaire.id} templateId={templateActif} />;
    if (pageActive === 'annonces-site') return <MesAnnoncesSite key="annonces-liste" mode="liste" gestionnaireId={gestionnaire.id} templateId={templateActif} />;
    if (pageActive === 'annonces-config') return <MesAnnoncesSite key="annonces-config" mode="config" gestionnaireId={gestionnaire.id} templateId={templateActif} />;
    if (pageActive === 'annonces-plan') return <BoutiquePlan gestionnaireId={gestionnaire.id} accent="#0f766e" naviguerVers={setPageActive} base="/api/studio/annonces-site" sansAddons pageListe="annonces-site" />;
    if (pageActive === 'cagnotte-config') return <ConfigMesPagesCagnotte gestionnaireId={gestionnaire.id} naviguer={setPageActive} templateId={templateActif} />;
    if (pageActive === 'commandes-cagnotte') return <MaCagnotte vendeurId={gestionnaire.id} />;
    if (pageActive === 'acheteurs-liste') return <MesAcheteurs vendeurId={gestionnaire.id} />;
    if (pageActive === 'collaborateurs-liste') return <StudioSousVendeurs    gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'collaborateurs-blogs' || pageActive === 'blogs-collaborateurs')
      return estMultiVendeur ? <StudioBlogCollabMV gestionnaireId={gestionnaire.id} /> : <StudioBlogSousVendeur gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'faqs-collaborateurs')
      return estMultiVendeur ? <StudioFaqCollabMV gestionnaireId={gestionnaire.id} /> : <StudioFaqSousVendeur  gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'collaborateurs-messages')  return <ChatAvecCollaborateur gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'collaborateurs-signalements') return <StudioSignalements gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'mv-produits') return <StudioMVProduits gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'mv-commandes') return <StudioMVCommandes gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'mv-avis') return <StudioMVAvis gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'mv-questions') return <StudioMVQuestions gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'mv-offres') return <StudioMVOffres gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'mv-acheteurs' && estMultiVendeur) return <StudioMVAcheteurs gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'mv-plans-collab') return <StudioMVPlansCollab gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'mv-negociations') return <StudioMVNegociations gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'mv-encheres') return <StudioEncheres gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'config-courriels-boutique') return <StudioModelesCourriel gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'chat-acheteur-sv')         return <SurveillanceChats     gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'badges-gestion')      return <StudioGestionBadges   gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'badges-attribues')    return <StudioBadgesAttribues gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'addon')               return <AddOn />;
    if (pageActive === 'branding-options')     return <BrandingEtOptions gestionnaireId={gestionnaire.id} onOptionsUpdated={rechargerOptions} />;
    if (pageActive === 'annonces-liste') return <ListeProduits naviguerVers={setPageActive} gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'annonces-studio-categories') return <StudioCategories gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'annonces-encheres') return <MesEncheres />;
    if (pageActive === 'annonces-make-offer') return <MesOffres />;
    if (pageActive === 'annonces-categories') return <Categories />;
    if (pageActive === 'annonces-promos') return <ReductionsRabais />;
    if (pageActive === 'annonces-tags') return <TagsProduits />;
    if (pageActive === 'annonces-types') return <TypesProduits />;
    if (pageActive === 'messagerie-gestionnaire') return <MessagerieAdministration />;
    if (pageActive === 'messagerie-admin') return <MessagerieAdministration />;
    if (pageActive === 'messagerie-notifications') return <MessagerieNotifications />;
    if (pageActive === 'messagerie-contact' && estSiteVitrine) return <VitrineMessagerie />;
    if (pageActive === 'vitrine-smtp' && estSiteVitrine) return <SmtpVitrine gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'messagerie-contact') return <MessagerieFormulaireContact gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'profil-forfait') return <MonForfait />;
    if (pageActive === 'mes-services')   return <MesServices gestionnaireId={gestionnaire.id} templateId={templateActif} />;
    if (pageActive === 'plans-membership') return <PlansMembership naviguerVers={setPageActive} />;
    if (pageActive === 'profil-rapport') return <RapportVendeur nomVendeur={gestionnaire.nom_boutique || gestionnaire.nom} />;
    if (pageActive === 'profil-avis') return <MesAvis />;
    if (pageActive === 'profil-avis-produits') return <AvisProduits />;
    if (pageActive === 'profil-blogs') return <MesBlogs />;
    if (pageActive === 'profil-faq') return <MaFaq />;
    if (pageActive === 'profil-badges') return <MesBadges />;
    if (pageActive === 'profil-factures') return <FacturesVendeur naviguerVers={setPageActive} />;
    if (pageActive === 'connecter-boutique') return <ConnecterBoutique onRetour={() => setPageActive('dashboard')} vendorId={gestionnaire.id.toString()} />;

    // ── Routes e-Vend Studio ──
    if (pageActive === 'studio-choisir-template') return (
      <PageChoisirTemplate gestionnaireId={gestionnaire.id} onChoisir={async (templateId) => {
        const token = localStorage.getItem('token');
        // On attend la réponse du serveur : s'il refuse (ex. trop d'annonces actives pour la limite du nouveau template),
        // on n'affiche PAS le changement et on montre son message.
        let reponse: Response;
        try {
          reponse = await fetch(`/api/studio/sites/${gestionnaire.id}/config`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
            credentials: 'include',
            body: JSON.stringify({ template_id: templateId }),
          });
        } catch (err) {
          setErreurTemplate('Erreur réseau : le template n’a pas été changé. Réessayez.');
          return;
        }
        if (!reponse.ok) {
          let texte = 'Le template n’a pas pu être changé. Réessayez.';
          try { const d = await reponse.json(); if (d && (d.message || d.error)) texte = d.message || d.error; } catch (err) { /* garde le message par défaut */ }
          setErreurTemplate(texte);
          return;
        }
        setTemplateIdChoisi(templateId);
        setGestionnaire(prev => ({ ...prev, site_template_id: templateId }));
        if (templateId === 'cagnotte-classique' || templateId === 'cagnotte-cause' || templateId === 'cagnotte-horizon') {
          setPageActive('cagnotte-config');
        } else if (templateId === 'boutique-orbite') {
          setPageActive('orbite-config-pages');
        } else if (templateId === 'boutique-retro') {
          setPageActive('retro-config-pages');
        } else if (templateId === 'boutique-arcade') {
          setPageActive('arcade-config-pages');
        } else if (templateId === 'boutique-vapeur') {
          setPageActive('vapeur-config-pages');
        } else if (templateId === 'boutique-nocturne') {
          setPageActive('nocturne-config-pages');
        } else if (templateId === 'boutique-pop') {
          setPageActive('pop-config-pages');
        } else if (templateId === 'boutique-paon') {
          setPageActive('paon-config-pages');
        } else if (templateId === 'boutique-rallye') {
          setPageActive('rallye-config-pages');
        } else if (templateId === 'boutique-galerie') {
          setPageActive('galerie-config-pages');
        } else if (templateId === 'boutique-aurore') {
          setPageActive('aurore-config-pages');
        } else if (templateId === 'boutique-vigie') {
          setPageActive('vigie-config-pages');
        } else if (templateId === 'boutique-patchwork') {
          setPageActive('patchwork-config-pages');
        } else if (templateId === 'boutique-carnaval') {
          setPageActive('carnaval-config-pages');
        } else if (templateId === 'boutique-audace') {
          setPageActive('audace-config-pages');
        } else if (templateId === 'boutique-ecume') {
          setPageActive('ecume-config-pages');
        } else if (templateId === 'boutique-joyau') {
          setPageActive('joyau-config-pages');
        } else if (templateId === 'boutique-sport') {
          setPageActive('sport-config-pages');
        } else if (templateId === 'boutique-sakura') {
          setPageActive('sakura-config-pages');
        } else if (templateId === 'boutique-cafe') {
          setPageActive('cafe-config-pages');
        } else if (templateId === 'boutique-chantier') {
          setPageActive('chantier-config-pages');
        } else if (templateId === 'boutique-sentier') {
          setPageActive('sentier-config-pages');
        } else if (templateId === 'boutique-soleil') {
          setPageActive('soleil-config-pages');
        } else if (templateId === 'boutique-bonbon') {
          setPageActive('bonbon-config-pages');
        } else if (templateId === 'boutique-rose') {
          setPageActive('rose-config-pages');
        } else if (templateId === 'boutique-tech') {
          setPageActive('tech-config-pages');
        } else if (templateId === 'boutique-futuriste') {
          setPageActive('futuriste-config-pages');
        } else if (templateId === 'boutique-bd') {
          setPageActive('bd-config-pages');
        } else if (templateId === 'boutique-gothique') {
          setPageActive('gothique-config-pages');
        } else if (templateId === 'boutique-jouets') {
          setPageActive('jouets-config-pages');
        } else if (templateId === 'boutique-auto') {
          setPageActive('auto-config-pages');
        } else if (templateId === 'boutique-artisan') {
          setPageActive('artisan-config-pages');
        } else if (templateId === 'boutique-agricole') {
          setPageActive('agricole-config-pages');
        } else if (templateId === 'boutique-catalogue') {
          setPageActive('catalogue-config-pages');
        } else if (templateId === 'boutique-complete') {
          setPageActive('complete-config-pages');
        } else if (templateId === 'boutique-simple') {
          setPageActive('simple-config-pages');
        } else if (templateId.startsWith('boutique-simplisse-mode')) {
          setPageActive('mode-config-pages');
        } else if (templateId.startsWith('boutique-simplisse')) {
          setPageActive('simplisse-config-pages');
        } else if (templateId === 'boutique-perso') {
          setPageActive('bperso-config-pages');
        } else if (templateId.startsWith('boutique-premium')) {
          setPageActive('premium-config-pages');
        } else if (templateId.startsWith('boutique-beaute')) {
          setPageActive('beaute-config-pages');
        } else if (templateId.startsWith('multi-vendeur-premium')) {
          setPageActive('mv-premium-plan');
        } else if (['enchere-galerie', 'enchere-live'].includes(templateId)) {
          setPageActive('encheres-site');
        } else if (templateId.startsWith('annonces-')) {
          setPageActive('annonces-site');
        } else {
          setPageActive('studio-config-template');
        }
      }} />
    );
    if (pageActive === 'studio-config-template') {
      if (aucunTemplate) {
        return (
          <div style={{ maxWidth: 600, margin: '80px auto', padding: '0 24px', fontFamily: "'Inter', sans-serif", textAlign: 'center' }}>
            <div style={{ fontSize: 56, marginBottom: 16 }}>🎨</div>
            <h2 style={{ fontSize: 24, fontWeight: 800, color: '#1a1a1a', marginBottom: 10 }}>Aucun template selectionne</h2>
            <p style={{ fontSize: 15, color: '#666', marginBottom: 28, lineHeight: 1.6 }}>
              Vous devez d'abord choisir un template avant de pouvoir modifier votre site.
            </p>
            <button
              onClick={() => setPageActive('studio-choisir-template')}
              style={{ background: 'linear-gradient(135deg,#c9a96e,#a07840)', color: '#fff', border: 'none', borderRadius: 12, padding: '14px 36px', fontSize: 16, fontWeight: 800, cursor: 'pointer', boxShadow: '0 6px 20px rgba(201,169,110,0.35)' }}>
              Choisir un template →
            </button>
          </div>
        );
      }
      const templateId = templateIdChoisi || gestionnaire.site_template_id || 'vitrine';
      console.log('DEBUG templateIdChoisi:', templateIdChoisi, '| site_template_id:', gestionnaire.site_template_id);
      return (
        <ConfigTemplate
          vendeurId={gestionnaire.id}
          templateId={templateId}
          resetConfirm={resetConfirm}
          resetLoading={resetLoading}
          resetDone={resetDone}
          setResetConfirm={setResetConfirm}
          onResetConfig={handleResetConfig}
        />
      );
    }
    if (pageActive === 'studio-domaine') return <MonDomaine gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'studio-import-evend') return <ImportEvend gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'simplisse-config-pages') return <ConfigMesPagesSimplisse    gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'complete-config-pages')  return <ConfigMesPagesComplete     gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'catalogue-config-pages') return <ConfigMesPagesCatalogue    gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'agricole-config-pages')  return <ConfigMesPagesAgricole     gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'artisan-config-pages')   return <ConfigMesPagesArtisan      gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'auto-config-pages')      return <ConfigMesPagesAuto         gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'jouets-config-pages')    return <ConfigMesPagesJouets       gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'gothique-config-pages')    return <ConfigMesPagesGothique      gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'bd-config-pages')    return <ConfigMesPagesBD      gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'futuriste-config-pages')    return <ConfigMesPagesFuturiste      gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'tech-config-pages')    return <ConfigMesPagesTech      gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'rose-config-pages')    return <ConfigMesPagesRose      gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'bonbon-config-pages')    return <ConfigMesPagesBonbon      gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'soleil-config-pages')    return <ConfigMesPagesSoleil      gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'sentier-config-pages')    return <ConfigMesPagesSentier      gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'chantier-config-pages')    return <ConfigMesPagesChantier      gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'cafe-config-pages')    return <ConfigMesPagesCafe      gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'sakura-config-pages')    return <ConfigMesPagesSakura      gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'sport-config-pages')    return <ConfigMesPagesSport      gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'joyau-config-pages')    return <ConfigMesPagesJoyau      gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'ecume-config-pages')    return <ConfigMesPagesEcume      gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'audace-config-pages')    return <ConfigMesPagesAudace      gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'carnaval-config-pages')    return <ConfigMesPagesCarnaval      gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'patchwork-config-pages')    return <ConfigMesPagesPatchwork      gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'vigie-config-pages')    return <ConfigMesPagesVigie      gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'aurore-config-pages')    return <ConfigMesPagesAurore      gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'galerie-config-pages')    return <ConfigMesPagesGalerie      gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'rallye-config-pages')    return <ConfigMesPagesRallye      gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'paon-config-pages')    return <ConfigMesPagesPaon      gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'pop-config-pages')    return <ConfigMesPagesPop      gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'nocturne-config-pages')    return <ConfigMesPagesNocturne      gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'orbite-config-pages')    return <ConfigMesPagesOrbite      gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'retro-config-pages')    return <ConfigMesPagesRetro       gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'arcade-config-pages')    return <ConfigMesPagesArcade       gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'vapeur-config-pages')    return <ConfigMesPagesVapeur       gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'simple-config-pages')    return <ConfigMesPagesSimple       gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'simplisse-plan')         return <SimplissePlan              gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'simplisse-branding')     return <BrandingEtOptions          gestionnaireId={gestionnaire.id} onOptionsUpdated={rechargerOptions} />;
    if (pageActive === 'bperso-config-pages')    return <React.Suspense fallback={<div style={{ padding: 40, textAlign: 'center', color: '#666' }}>Chargement de l’éditeur…</div>}><ConfigTemplateBoutiquePerso vendeurId={String(gestionnaire.id)} /></React.Suspense>;
    if (pageActive === 'premium-config-pages')   return <ConfigMesPagesPremium      gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'premium-plan')           return <PremiumPlan                gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'premium-branding')       return <BrandingEtOptions          gestionnaireId={gestionnaire.id} onOptionsUpdated={rechargerOptions} />;
    if (pageActive === 'mode-config-pages')      return <ConfigMesPagesSimplisseMode gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'mode-plan')              return <SimplissePlan              gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'mode-branding')          return <BrandingEtOptions          gestionnaireId={gestionnaire.id} onOptionsUpdated={rechargerOptions} />;
    if (pageActive === 'beaute-config-pages')    return <ConfigMesPagesBeaute       gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'beaute-plan')            return <BeautePlan                 gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'mv-premium-config-pages') return <ConfigMultiVendeurPremium  gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'mv-premium-plan')        return <MVPremiumPlan              gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'vitrine-plan' && IDS_SITES_VITRINE.has(templateActif)) return <VitrinePlan gestionnaireId={gestionnaire.id} templateId={templateActif} onOptionsUpdated={rechargerOptions} />;
    if (pageActive === 'vitrine-favicon' && IDS_SITES_VITRINE.has(templateActif)) return <VitrineFavicon />;
    if (pageActive === 'vitrine-pwa' && IDS_SITES_VITRINE.has(templateActif)) return <VitrinePwa />;
    if (pageActive === 'vitrine-effets' && IDS_SITES_VITRINE.has(templateActif)) return <VitrineEffets />;
    if (pageActive === 'vitrine-infolettre' && IDS_SITES_VITRINE.has(templateActif)) return <BoutiqueInfolettre vitrine gestionnaireId={gestionnaire.id} isMobile={isMobile} pagePlan="vitrine-plan" naviguerVers={setPageActive} />;
    if (pageActive === 'mv-premium-branding')    return <AddOn />;
    if (pageActive === 'mv-contact')             return <StudioContactMessages gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'beaute-branding')        return <BrandingEtOptions          gestionnaireId={gestionnaire.id} onOptionsUpdated={rechargerOptions} />;
    if (pageActive === 'annonces-creer')         return <CreerAnnonce onRetour={() => setPageActive('annonces-liste')} gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'studio-apercu') return null;
    if (pageActive === 'studio-page-404') return <StudioConfigPage404 gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'studio-maintenance') return <StudioConfigMaintenance gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'studio-mes-politiques') return <StudioMesPolitiques gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'studio-mes-pages')      return <StudioMesPages      gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'studio-seo-site')       return <StudioSeoSite       gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'studio-cookies-site')   return <StudioCookiesSite   gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'config-verificateur-age') return <ConfigVerificateurAge gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'config-popup-annonce') return <ConfigPopupAnnonce gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'config-parution-futur') return <StudioConfigParutionFutur gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'config-favoris')        return <StudioConfigFavoris gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'config-formulaire-contact') return <ConfigFormulaireContact gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'studio-photos-vendeur') return <StudioGestionPhotosVendeur gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'config-generale')       return <StudioConfigGenerale      gestionnaireId={gestionnaire.id} ongletEtiquettes={ongletEtiquettesSolo} />;
    if (pageActive === 'config-multivendeur')   return <StudioConfigMultivendeur  gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'mv-ebay')               return <EbayGestionnaire gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'mv-etsy')               return <EtsyGestionnaire gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'mv-pwa')                return <PwaGestionnaire gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'mv-favicon')            return <FaviconGestionnaire gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'mv-effets')             return <EffetsBoutiqueGestionnaire gestionnaireId={gestionnaire.id} />;
    if (pageActive === 'profil-compte')         return <StudioMonCompte           gestionnaireId={gestionnaire.id} />;

    // ── Premier login : aucun template choisi → forcer le choix ────────────
    if (aucunTemplate && pageActive === 'dashboard') {
      return (
        <div style={{ maxWidth: 700, margin: '60px auto', padding: '0 24px', fontFamily: "'Inter', sans-serif", textAlign: 'center' }}>
          <div style={{ fontSize: 64, marginBottom: 20 }}>🎨</div>
          <h1 style={{ fontSize: 28, fontWeight: 800, color: '#1a1a2e', marginBottom: 12 }}>Bienvenue sur e-Vend Studio!</h1>
          <p style={{ fontSize: 16, color: '#666', marginBottom: 32, lineHeight: 1.6 }}>
            Pour commencer, choisissez le type de site qui correspond à votre activité.<br/>
            Votre dashboard sera adapté selon votre choix.
          </p>
          <button
            onClick={() => setPageActive('studio-choisir-template')}
            style={{ background: 'linear-gradient(135deg, #c9a96e, #a07840)', color: '#fff', border: 'none', borderRadius: 14, padding: '18px 48px', fontSize: 18, fontWeight: 800, cursor: 'pointer', boxShadow: '0 8px 28px rgba(201,169,110,0.4)' }}>
            Choisir mon template →
          </button>
          <p style={{ fontSize: 13, color: '#aaa', marginTop: 16 }}>Vous pourrez changer de template en tout temps depuis le menu <strong>MON SITE STUDIO</strong>.</p>
        </div>
      );
    }

    return <Dashboard vendeur={gestionnaire} naviguerVers={setPageActive} />;
  };

  const topBarContent = (
    <div style={{
      backgroundColor: '#0f0f0f',
      height: '56px',
      display: 'flex',
      alignItems: 'center',
      paddingLeft: isMobile ? '12px' : '24px',
      paddingRight: isMobile ? '12px' : '24px',
      gap: isMobile ? '8px' : '12px',
      width: '100%',
      borderBottom: '1px solid rgba(201,169,110,0.2)',
    }}>
      {isMobile && <button onClick={() => setMenuMobileOuvert(!menuMobileOuvert)} style={{ background: 'none', border: 'none', color: 'white', fontSize: '24px', cursor: 'pointer', padding: '8px' }}>☰</button>}
      <div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? '12px' : '20px', marginLeft: 'auto' }}>
        <button 
          onClick={() => setModalPhotoOuvert(true)}
          style={{
            background: 'linear-gradient(135deg, #c9a96e, #a07840)',
            border: 'none',
            borderRadius: '8px',
            padding: '6px 16px',
            color: '#fff',
            fontSize: '13px',
            fontWeight: 700,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            boxShadow: '0 2px 8px rgba(201,169,110,0.3)'
          }}
        >
          <span>📷</span> Photos
        </button>
        <button onClick={() => setPageActive(estSiteVitrine ? 'messagerie-contact' : 'messagerie')} title="Vos messages"
          style={{ position: 'relative', background: 'none', border: 'none', cursor: 'pointer', fontSize: 22, display: 'flex', alignItems: 'center' }}>
          🔔
          {totalMessagerie > 0 && (
            <span style={{ position: 'absolute', top: -6, left: 12, background: '#E74C3C', borderRadius: '50%', minWidth: 16, height: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px solid #1a1a1a', fontSize: 9, fontWeight: 800, color: '#fff', padding: '0 2px' }}>
              {totalMessagerie > 99 ? '99+' : totalMessagerie}
            </span>
          )}
        </button>
        <button onClick={() => ouvrirApercu(`/site-preview?vendeurId=${gestionnaire.id}`)} title="Voir mon site"
          style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 22 }}>
          👁️
        </button>
        {/* Sur mobile, le bouton texte est caché : icône 🏠 à la place */}
        {isMobile && (
          <button onClick={() => window.open('/', '_self')} title="Retour à la plateforme" aria-label="Retour à la plateforme"
            style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 22, padding: 0 }}>
            🏠
          </button>
        )}
        {!isMobile && (
          <button onClick={() => window.open('/', '_self')} style={{ backgroundColor: 'rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.75)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '8px', padding: '6px 14px', fontSize: '13px', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', transition: 'all 0.2s', flexShrink: 0 }}>
            🏠 Retour à la plateforme
          </button>
        )}
      </div>
      {!isMobile && (
        <div style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '16px' }}>
          <SessionIndicator statut={gestionnaire.statut} />
        </div>
      )}
      {isMobile && (
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <SessionIndicator statut={gestionnaire.statut} isMobile />
        </div>
      )}
    </div>
  );

  return (
    <>
      {gestionnaire.premiere_verification_faite === false && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 99999,
          background: 'rgba(10,10,10,0.92)', backdropFilter: 'blur(4px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px',
        }}>
          <div style={{
            background: '#fff', borderRadius: '20px', padding: '40px 32px',
            maxWidth: '440px', width: '100%', textAlign: 'center',
            boxShadow: '0 20px 60px rgba(0,0,0,0.4)',
          }}>
            <div style={{ fontSize: 48, marginBottom: 18 }}>📧</div>
            <h2 style={{ margin: '0 0 10px', fontSize: '19px', fontWeight: 800, color: '#1a2332' }}>
              Confirmez votre adresse courriel
            </h2>
            <p style={{ margin: '0 0 24px', fontSize: '14px', color: '#64748b', lineHeight: 1.6 }}>
              Un courriel a été envoyé à <strong>{gestionnaire.email}</strong>. Cliquez sur le lien
              qu'il contient pour accéder à votre tableau de bord — c'est nécessaire une seule fois,
              avant de commencer.
            </p>
            <button
              onClick={renvoyerVerificationEmail}
              disabled={renvoiEnCours || renvoiCooldown > 0}
              style={{
                width: '100%', padding: '12px', marginBottom: '12px',
                background: (renvoiEnCours || renvoiCooldown > 0) ? '#9ca3af' : 'linear-gradient(135deg, #c9a96e, #a07840)',
                border: 'none', borderRadius: '10px', color: '#fff', fontWeight: 700, fontSize: '14px',
                cursor: (renvoiEnCours || renvoiCooldown > 0) ? 'not-allowed' : 'pointer',
              }}
            >
              {renvoiEnCours ? '⏳ Envoi...' : renvoiCooldown > 0 ? `Renvoyer (${renvoiCooldown}s)` : '📧 Renvoyer le courriel'}
            </button>
            {renvoiMessage && <p style={{ margin: '0 0 12px', fontSize: '13px', color: renvoiMessage.startsWith('✅') ? '#16a34a' : '#dc2626' }}>{renvoiMessage}</p>}
            <button
              onClick={rafraichirStatutEmail}
              style={{ width: '100%', padding: '10px', background: 'transparent', border: '1px solid #e2e8f0', borderRadius: '10px', color: '#64748b', fontWeight: 600, fontSize: '13px', cursor: 'pointer', marginBottom: '16px' }}
            >
              🔄 J'ai vérifié, actualiser
            </button>
            {onLogout && (
              <button onClick={onLogout} style={{ background: 'transparent', border: 'none', color: '#94a3b8', fontSize: '12px', cursor: 'pointer', textDecoration: 'underline' }}>
                Se déconnecter
              </button>
            )}
          </div>
        </div>
      )}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&family=DM+Sans:wght@400;500;600&display=swap');
        html, body { margin: 0; padding: 0; }
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.2); border-radius: 3px; }
        
        .menu-item { 
          transition: all .2s ease; 
          border-radius: 8px; 
          margin: 2px 10px;
          color: rgba(255,255,255,0.9);
        }
        .menu-item:hover { 
          background: rgba(59,130,246,0.3); 
        }
        .menu-item.active { 
          background: linear-gradient(135deg, #2563eb, #1e40af);
          box-shadow: 0 4px 10px rgba(37,99,235,0.3);
        }
        .menu-item.active .menu-label { 
          color:#fff; 
          font-weight:700; 
        }
        .sous-menu-item { 
          transition: all .2s ease; 
          border-radius: 6px; 
          color: rgba(255,255,255,0.8);
        }
        .sous-menu-item:hover { 
          background: rgba(59,130,246,0.2); 
        }
        .sous-menu-item.active { 
          background: rgba(37,99,235,0.4); 
          border-left: 3px solid #60a5fa; 
        }
        .menu-header {
          padding: 10px 16px;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 14px;
          border-radius: 8px;
          margin: 2px 10px;
          transition: all .2s ease;
        }
        .menu-header:hover {
          background: rgba(59,130,246,0.3);
        }
        .menu-header.open {
          background: rgba(37,99,235,0.2);
          border-left: 3px solid #3b82f6;
        }
        
        .app-container {
          min-height: 100vh;
          font-family: 'DM Sans', sans-serif;
          display: flex;
          overflow: hidden;
        }
        
        .scrollable-area {
          flex: 1;
          overflow-y: auto;
          height: calc(100vh - 40px);
          color: #333;
          padding-bottom: 40px;
        }
        
        .mobile-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0,0,0,0.5);
          z-index: 999;
        }
      `}</style>

      <div className="app-container">
        <div style={menuStyle}>
          <div style={{ padding: isMobile ? '16px' : '20px', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span style={{ fontSize: isMobile ? '28px' : '32px' }}>🛍️</span>
              {(!isMobile || menuMobileOuvert) && (
                <span style={{ fontSize: isMobile ? '20px' : '24px', fontFamily: "'Sora', sans-serif", fontWeight: 800, color: '#fff' }}>
                  {nomPlateforme.includes('-') ? <>{nomPlateforme.slice(0, nomPlateforme.indexOf('-'))}<span style={{ color: '#60a5fa' }}>-</span>{nomPlateforme.slice(nomPlateforme.indexOf('-') + 1)}</> : nomPlateforme}
                </span>
              )}
            </div>
            {(!isMobile || menuMobileOuvert) && <p style={{ margin: '4px 0 0', fontSize: '11px', color: 'rgba(255,255,255,0.5)' }}>Espace gestionnaire</p>}
          </div>

          <div style={{ flex: 1, padding: '12px 0', overflowY: 'auto' }}>
            {menuItems.map((item) => (
              <div key={item.id}>
                {!item.sousMenu ? (
                  <div
                    className={`menu-item ${pageActive === item.id ? 'active' : ''}`}
                    onClick={() => {
                      if (item.cleAcces && !aAcces(item.cleAcces)) { setPageActive('profil-forfait'); if (isMobile) setMenuMobileOuvert(false); return; }
                      setPageActive(item.id); setMenuOuvert(null); if (isMobile) setMenuMobileOuvert(false);
                    }}
                    style={{ padding: isMobile ? '10px 12px' : '12px 16px', cursor: item.cleAcces && !aAcces(item.cleAcces) ? 'not-allowed' : 'pointer', opacity: item.cleAcces && !aAcces(item.cleAcces) ? 0.5 : 1, display: 'flex', alignItems: 'center', gap: '14px' }}
                  >
                    <span style={{ fontSize: isMobile ? '20px' : '22px', width: '28px' }}>{item.icon}</span>
                    {(!isMobile || menuMobileOuvert) && (
                      <>
                        <span className="menu-label" style={{ fontSize: isMobile ? '13px' : '15px', fontWeight: 600, color: 'rgba(255,255,255,0.9)' }}>{item.label}</span>
                        {item.cleAcces && !aAcces(item.cleAcces) ? <span style={{ marginLeft: 'auto', fontSize: '13px' }}>🔒</span> : item.badge ? <span style={{ marginLeft: 'auto', background: '#ef4444', color: '#fff', fontSize: '11px', fontWeight: 700, padding: '2px 6px', borderRadius: '12px' }}>{item.badge}</span> : null}
                      </>
                    )}
                  </div>
                ) : (
                  (!isMobile || menuMobileOuvert) && (
                    <>
                      <div
                        className={`menu-header ${menuOuvert === item.id ? 'open' : ''}`}
                        onClick={() => {
                          if (item.cleAcces && !aAcces(item.cleAcces)) { setPageActive('profil-forfait'); if (isMobile) setMenuMobileOuvert(false); return; }
                          handleMenuClick(item.id);
                        }}
                        style={{ 
                          padding: isMobile ? '10px 12px' : '12px 16px',
                          cursor: item.cleAcces && !aAcces(item.cleAcces) ? 'not-allowed' : 'pointer',
                          opacity: item.cleAcces && !aAcces(item.cleAcces) ? 0.5 : 1,
                          display: 'flex', 
                          alignItems: 'center', 
                          gap: '14px',
                          backgroundColor: menuOuvert === item.id ? 'rgba(201,169,110,0.15)' : 'transparent',
                          borderLeft: menuOuvert === item.id ? '3px solid #c9a96e' : '3px solid transparent'
                        }}
                      >
                        <span style={{ fontSize: isMobile ? '20px' : '22px', width: '28px' }}>{item.icon}</span>
                        <span style={{ fontSize: isMobile ? '13px' : '15px', fontWeight: 700, color: '#fff', textTransform: 'uppercase', letterSpacing: '0.5px', flex: 1 }}>
                          {item.label}
                        </span>
                        {item.badge && !(item.cleAcces && !aAcces(item.cleAcces)) ? <span style={{ background: '#ef4444', color: '#fff', fontSize: '11px', fontWeight: 700, minWidth: '20px', height: '20px', padding: '0 6px', borderRadius: '10px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box' }}>{Number(item.badge) > 99 ? '99+' : item.badge}</span> : null}
                        <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.6)' }}>
                          {item.cleAcces && !aAcces(item.cleAcces) ? '🔒' : menuOuvert === item.id ? '▼' : '▶'}
                        </span>
                      </div>
                      {menuOuvert === item.id && (
                        <div style={{ marginTop: '4px', marginBottom: '8px' }}>
                          {item.sousMenu.map((sousItem) => {
                            const estBloque = sousItem.cleAcces ? !aAcces(sousItem.cleAcces) : false;
                            const styleCommun: React.CSSProperties = { 
                              padding: isMobile ? '8px 10px' : '8px 12px', 
                              marginLeft: isMobile ? '32px' : '46px', 
                              marginRight: '10px', 
                              marginBottom: '2px', 
                              cursor: estBloque ? 'not-allowed' : 'pointer', 
                              display: 'flex', 
                              alignItems: 'center', 
                              gap: '12px', 
                              position: 'relative',
                              opacity: estBloque ? 0.5 : 1,
                              backgroundColor: pageActive === sousItem.id ? 'rgba(201,169,110,0.2)' : 'transparent',
                              borderRadius: '6px',
                              textDecoration: 'none',
                            };
                            const contenuSousItem = (
                              <>
                                <span style={{ fontSize: isMobile ? '16px' : '18px', width: '24px', flexShrink: 0 }}>{sousItem.icon}</span>
                                <span style={{ fontSize: isMobile ? '12px' : '14px', color: pageActive === sousItem.id ? '#fff' : 'rgba(255,255,255,0.9)', lineHeight: '1.3' }}>{sousItem.label}</span>
                                {estBloque ? <span style={{ marginLeft: 'auto', fontSize: '13px' }} title="Non inclus dans votre plan">🔒</span> : sousItem.href ? <span style={{ marginLeft: 'auto', fontSize: '11px', color: 'rgba(255,255,255,0.4)' }}>↗</span> : sousItem.badge ? <span style={{ marginLeft: 'auto', background: '#ef4444', color: '#fff', fontSize: '11px', fontWeight: 700, padding: '2px 6px', borderRadius: '12px' }}>{sousItem.badge}</span> : null}
                              </>
                            );
                            return sousItem.href ? (
                              <a key={sousItem.id} href={estBloque ? undefined : sousItem.href} target="_blank" rel="noopener noreferrer" className="sous-menu-item" onClick={() => { if (isMobile) setMenuMobileOuvert(false); }} style={styleCommun}>{contenuSousItem}</a>
                            ) : (
                              <div key={sousItem.id} className={`sous-menu-item ${pageActive === sousItem.id ? 'active' : ''}`} onClick={() => { if (estBloque) { setPageActive('profil-forfait'); if (isMobile) setMenuMobileOuvert(false); return; } if (sousItem.onClick) sousItem.onClick(); else setPageActive(sousItem.id); if (isMobile) setMenuMobileOuvert(false); }} style={styleCommun}>{contenuSousItem}</div>
                            );
                          })}
                        </div>
                      )}
                    </>
                  )
                )}
              </div>
            ))}
          </div>

          {(!isMobile || menuMobileOuvert) && (
            <div style={{ padding: '20px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '15px' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'linear-gradient(135deg,#c9a96e,#a07840)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px', fontWeight: 700, color: '#fff', flexShrink: 0, border: '2px solid rgba(201,169,110,0.3)' }}>{initialeAvatar}</div>
                <div style={{ minWidth: 0 }}>
                  <p style={{ margin: 0, fontSize: '16px', fontWeight: 600, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{gestionnaire.nom}</p>
                  <p style={{ margin: '4px 0 0', fontSize: '11px', color: '#c9a96e', fontWeight: 600 }}>ID: {gestionnaire?.id}</p>
                  <p style={{ margin: '2px 0 0', fontSize: '13px', color: 'rgba(255,255,255,0.5)' }}>{gestionnaire.nom_boutique || gestionnaire.nom || 'Gestionnaire'}</p>
                  {templateActif
                    ? <span style={{ display: 'inline-block', marginTop: 4, fontSize: 10, fontWeight: 700, background: 'rgba(201,169,110,0.2)', color: '#c9a96e', padding: '2px 8px', borderRadius: 12, letterSpacing: '0.05em' }}>
                        🎨 {templateActif}
                      </span>
                    : <span style={{ display: 'inline-block', marginTop: 4, fontSize: 10, fontWeight: 700, background: 'rgba(239,68,68,0.2)', color: '#f87171', padding: '2px 8px', borderRadius: 12, cursor: 'pointer' }}
                        onClick={() => setPageActive('studio-choisir-template')}>
                        ⚠️ Choisir un template
                      </span>
                  }
                </div>
              </div>
              {onLogout && (
                <button onClick={onLogout} style={{ width: '100%', padding: '12px', background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '8px', color: '#fca5a5', fontSize: '14px', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', transition: 'all 0.2s' }}>🚪 Déconnexion</button>
              )}
            </div>
          )}
        </div>

        {isMobile && menuMobileOuvert && <div className="mobile-overlay" onClick={() => setMenuMobileOuvert(false)} />}

        <div className="main-content" style={mainContentStyle}>
          <div className="top-bar-fixed" style={topBarFixedStyle}>{topBarContent}</div>
          {banniereVendeurActive && banniereVendeurMessage && (
            <div style={{ position: 'fixed', top: '56px', left: isMobile ? '0px' : '280px', right: 0, zIndex: 899, height: `${banniereVendeurHauteur}px`, backgroundColor: banniereVendeurCouleurBg, color: banniereVendeurCouleurTx, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: `${banniereVendeurPolice}px`, fontWeight: '600', padding: '0 16px', textAlign: 'center', transition: 'left 0.3s ease' }}>
              {banniereVendeurMessage}
            </div>
          )}
          {gestionnaire.premiere_verification_faite === true && gestionnaire.email_verifie === false && (
            <div style={{
              position: 'fixed',
              top: `${56 + (banniereVendeurActive && banniereVendeurMessage ? Number(banniereVendeurHauteur) : 0)}px`,
              left: isMobile ? '0px' : '280px', right: 0, zIndex: 898,
              minHeight: `${HAUTEUR_BANNIERE_EMAIL}px`,
              backgroundColor: '#dc2626', color: '#fff',
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap',
              gap: '10px', fontSize: '13px', fontWeight: 600, padding: '8px 16px', textAlign: 'center',
              transition: 'left 0.3s ease',
            }}>
              <span>
                🔒 Vous devez confirmer votre nouvelle adresse courriel
                {deadlineVerifEmail ? ` avant le ${formaterDeadlineFr(deadlineVerifEmail)}` : ''} — passé ce délai, votre site sera automatiquement suspendu.
              </span>
              <button
                onClick={renvoyerVerificationEmail}
                disabled={renvoiEnCours || renvoiCooldown > 0}
                style={{
                  background: 'rgba(255,255,255,0.2)', border: '1px solid rgba(255,255,255,0.5)',
                  borderRadius: '6px', color: '#fff', padding: '4px 12px', fontSize: '12px', fontWeight: 700,
                  cursor: (renvoiEnCours || renvoiCooldown > 0) ? 'not-allowed' : 'pointer', whiteSpace: 'nowrap',
                }}
              >
                {renvoiEnCours ? '⏳ Envoi...' : renvoiCooldown > 0 ? `Renvoyer (${renvoiCooldown}s)` : '📧 Renvoyer le courriel'}
              </button>
              {renvoiMessage && <span style={{ fontSize: '12px', fontWeight: 400 }}>{renvoiMessage}</span>}
            </div>
          )}
          <BandeauEssai
            gestionnaireId={gestionnaire.id}
            isMobile={isMobile}
            offsetTop={56 + (banniereVendeurActive && banniereVendeurMessage ? Number(banniereVendeurHauteur) : 0) + (gestionnaire.premiere_verification_faite === true && gestionnaire.email_verifie === false ? HAUTEUR_BANNIERE_EMAIL : 0)}
            onHauteur={setHauteurBandeauEssai}
          />
          <div className="scrollable-area" style={{ paddingTop: `${56 + (banniereVendeurActive && banniereVendeurMessage ? Number(banniereVendeurHauteur) : 0) + (gestionnaire.premiere_verification_faite === true && gestionnaire.email_verifie === false ? HAUTEUR_BANNIERE_EMAIL : 0) + hauteurBandeauEssai}px`, backgroundColor: pageActive === 'studio-choisir-template' ? '#0d0d12' : ((pageActive === 'mv-premium-plan' || pageActive === 'vitrine-plan' || (estSolo && (pageActive === 'premium-plan' || pageActive === 'simplisse-plan' || pageActive === 'mode-plan' || pageActive === 'beaute-plan')) || (pageActive === 'dashboard' && !aucunTemplate)) ? '#0c1328' : undefined) }}>
            <ProgressionConfig naviguerVers={setPageActive} pageActive={pageActive} rechargerCle={templateActif} />
            {renderPage()}
          </div>
          <div className="footer-fixed" style={footerFixedStyle}>{footerText}</div>
        </div>
      </div>

      <ModalUnsplash 
        isOpen={modalPhotoOuvert}
        onClose={() => setModalPhotoOuvert(false)}
        onSelectPhoto={handleSelectPhoto}
      />

      {erreurTemplate && (
        <BoutiqueModale type="erreur" titre="Changement de template impossible" message={erreurTemplate}
          actionSecondaire={/annonce/i.test(erreurTemplate) ? { texte: 'Voir mes annonces', onClick: () => { setErreurTemplate(''); setPageActive('annonces-liste'); } } : undefined}
          onFermer={() => setErreurTemplate('')} />
      )}

      {modalOuvert && (
        <div onClick={fermerModal} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
          <div onClick={e => e.stopPropagation()} style={{ background: '#fff', borderRadius: 14, width: '100%', maxWidth: 480, boxShadow: '0 20px 60px rgba(0,0,0,0.3)', overflow: 'hidden' }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>Contacter l'administration</h3>
              <button onClick={fermerModal} style={{ background: '#f3f4f6', border: 'none', borderRadius: 8, width: 32, height: 32, cursor: 'pointer', fontSize: 16 }}>✕</button>
            </div>
            <div style={{ padding: 20 }}>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6, color: '#374151' }}>Votre message</label>
              <textarea
                value={message} onChange={e => setMessage(e.target.value)} rows={5}
                placeholder="Écrivez votre message ici..."
                style={{ width: '100%', padding: '10px 12px', border: '1px solid #e5e7eb', borderRadius: 8, fontSize: 14, outline: 'none', fontFamily: 'inherit', resize: 'vertical', boxSizing: 'border-box' }}
              />
            </div>
            <div style={{ padding: '12px 20px', borderTop: '1px solid #e5e7eb', display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button onClick={fermerModal} style={{ padding: '8px 18px', border: '1px solid #e5e7eb', borderRadius: 8, background: '#fff', cursor: 'pointer', fontSize: 14 }}>Annuler</button>
              <button onClick={envoyerMessage} style={{ padding: '8px 18px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: 14, fontWeight: 700 }}>Envoyer</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default AppGestionnaire;