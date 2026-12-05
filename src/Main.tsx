// CHEMIN : src/Main.tsx

import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import PageAccueil         from './pages/PageAccueil';
import PageTemplates         from './pages/PageTemplates';
import PageTemplateDetail    from './pages/PageTemplateDetail';
import LoginPage             from './pages/LoginPage';
import AppGestionnaireStudio  from './AppGestionnaireStudio';
import AppAdminStudio        from './AppAdminStudio';
import SitePreview           from './pages/SitePreview';
import PagePaiement          from './pages/PagePaiement';
import BlogPlateforme        from './pages/BlogPlateforme';
import BlogArticle           from './pages/BlogArticle';
import FaqPlateforme         from './pages/FaqPlateforme';
import ContactPlateforme     from './pages/ContactPlateforme';
import PagePolitique              from './pages/PagePolitique';
import PageDocumentsPlateforme    from './pages/PageDocumentsPlateforme';
import DesabonnementInfolettre    from './pages/DesabonnementInfolettre';
import InscriptionGestionnaire from './pages/gestionnaire/InscriptionGestionnaire';
import MonDomaine            from './pages/gestionnaire/MonDomaine';
import DomaineSucces         from './pages/DomaineSucces';
import DomaineAnnule         from './pages/DomaineAnnule';
import PageVerifierEmail     from './pages/PageVerifierEmail';
import PageReinitialiserMotDePasse from './pages/PageReinitialiserMotDePasse';
import SiteSuspendu          from './pages/SiteSuspendu';
import SiteMaintenanceBoutique from './pages/SiteMaintenanceBoutique';
// 👇 NOUVEAUX IMPORTS POUR COMMANDITAIRE
import InscriptionCommanditaire from './pages/commanditaire/InscriptionCommanditaire';
import AppSponsors from './AppSponsors';
import MesPhotosSponsor from './pages/commanditaire/MesPhotosSponsor';
import SponsorPubsCreer from './pages/commanditaire/SponsorPubsCreer';


const AnyLoginPage = LoginPage        as any;
const AnyGestionnaire = AppGestionnaireStudio as any;
const AnyAdmin     = AppAdminStudio   as any;
const API_BASE     = '/api';

export default function Main() {
  const [user, setUser]       = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // ── Détection d'un sous-domaine client (xxx.e-vendstudio.ca) ───────────────
  const [sousDomaineCheck, setSousDomaineCheck] = useState<{
    verifie: boolean;
    gestionnaireId: number | null;
    suspendu: boolean;
    maintenance: boolean;
    messageMaintenance: string | null;
    pageMaintenance: any;
    nomBoutique: string;
  }>({ verifie: false, gestionnaireId: null, suspendu: false, maintenance: false, messageMaintenance: null, pageMaintenance: null, nomBoutique: '' });

  const SOUS_DOMAINES_NON_CLIENTS = ['www', 'e-vendstudio', 'localhost'];

  useEffect(() => {
    const hostname = window.location.hostname;
    const parties = hostname.split('.');

    const estSousDomaineClient =
      parties.length === 3 &&
      hostname.endsWith('.e-vendstudio.ca') &&
      !SOUS_DOMAINES_NON_CLIENTS.includes(parties[0]);

    if (estSousDomaineClient) {
      const slug = parties[0];
      fetch(`${API_BASE}/studio/sites/sous-domaine/public/${encodeURIComponent(slug)}`)
        .then(r => r.ok ? r.json() : null)
        .then(data => {
          if (data?.success && data?.gestionnaire_id) {
            setSousDomaineCheck({ verifie: true, gestionnaireId: data.gestionnaire_id, suspendu: !!data.site_suspendu, maintenance: !!data.maintenance, messageMaintenance: data.message_maintenance || null, pageMaintenance: data.page_maintenance || null, nomBoutique: data.nom_boutique || '' });
          } else {
            setSousDomaineCheck({ verifie: true, gestionnaireId: null, suspendu: false, maintenance: false, messageMaintenance: null, pageMaintenance: null, nomBoutique: '' });
          }
        })
        .catch(() => setSousDomaineCheck({ verifie: true, gestionnaireId: null, suspendu: false, maintenance: false, messageMaintenance: null, pageMaintenance: null, nomBoutique: '' }));
      return;
    }

    const estNotreDomaine =
      hostname.endsWith('e-vendstudio.ca') ||
      hostname === 'localhost' ||
      hostname.endsWith('.onrender.com');

    if (!estNotreDomaine) {
      fetch(`${API_BASE}/studio/sites/domaine-perso/public/${encodeURIComponent(hostname)}`)
        .then(r => r.ok ? r.json() : null)
        .then(data => {
          if (data?.success && data?.gestionnaire_id) {
            setSousDomaineCheck({ verifie: true, gestionnaireId: data.gestionnaire_id, suspendu: !!data.site_suspendu, maintenance: !!data.maintenance, messageMaintenance: data.message_maintenance || null, pageMaintenance: data.page_maintenance || null, nomBoutique: data.nom_boutique || '' });
          } else {
            setSousDomaineCheck({ verifie: true, gestionnaireId: null, suspendu: false, maintenance: false, messageMaintenance: null, pageMaintenance: null, nomBoutique: '' });
          }
        })
        .catch(() => setSousDomaineCheck({ verifie: true, gestionnaireId: null, suspendu: false, maintenance: false, messageMaintenance: null, pageMaintenance: null, nomBoutique: '' }));
      return;
    }

    setSousDomaineCheck({ verifie: true, gestionnaireId: null, suspendu: false, maintenance: false, messageMaintenance: null, pageMaintenance: null, nomBoutique: '' });
  }, []);

  useEffect(() => {
    // Rétrocompatibilité : un onglet resté ouvert depuis avant la migration
    // peut encore avoir un token en localStorage — on l'envoie en plus, au cas
    // où. Mais on ne conditionne plus l'appel à sa présence : le cookie
    // httpOnly (posé par le serveur au login) est illisible en JS, donc la
    // seule façon de savoir si la session est valide est de demander au serveur.
    const token = localStorage.getItem('token');
    fetch(`${API_BASE}/auth/verify`, {
      credentials: 'include',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        if (data?.valid && data?.user) setUser(data.user);
        else { localStorage.removeItem('token'); localStorage.removeItem('user'); }
      })
      .catch(() => { localStorage.removeItem('token'); localStorage.removeItem('user'); })
      .finally(() => setLoading(false));
  }, []);

  const handleLogin = (_type: string, userData: any, _token: string) => {
    // Le cookie httpOnly est déjà posé par le serveur via Set-Cookie sur la
    // réponse de /login — on ne stocke plus le JWT ici. On garde seulement
    // les infos d'affichage (non sensibles) pour éviter un flash "pas connecté"
    // au prochain chargement, le temps que /auth/verify reconfirme la session.
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
  };

  const handleLogout = () => {
    fetch(`${API_BASE}/auth/logout`, { method: 'POST', credentials: 'include' }).catch(() => {});
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  // ── Impersonation admin → gestionnaire ──────────────────────────────────────
  // Le cookie httpOnly a déjà été remplacé par le serveur (Set-Cookie sur la
  // réponse de /impersonate) — plus besoin de manipuler de JWT ici. On garde
  // juste un indicateur non sensible pour savoir afficher le bandeau
  // "retour au compte admin".
  const handleImpersonateGestionnaire = (gestionnaire: any, _token: string) => {
    localStorage.setItem('impersonation_active', 'true');
    localStorage.setItem('user', JSON.stringify(gestionnaire));
    setUser(gestionnaire);
  };

  const handleStopImpersonationGestionnaire = () => {
    fetch(`${API_BASE}/admin/gestionnaires/stop-impersonation`, {
      method: 'POST',
      credentials: 'include',
    })
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        localStorage.removeItem('impersonation_active');
        if (data?.user) {
          localStorage.setItem('user', JSON.stringify(data.user));
          setUser(data.user);
          window.location.href = '/admin';
        } else {
          handleLogout();
        }
      })
      .catch(() => handleLogout());
  };

  // Page d'accueil selon le rôle de la session. null = rôle non reconnu (ex. commanditaire) :
  // on ne redirige pas, sinon /dashboard et /admin se renvoient la balle sans fin.
  const pageDuRole = (u: any): string | null => {
    if (u && u.role === 'admin') return '/admin';
    if (u && u.role === 'gestionnaire') return '/dashboard';
    return null;
  };

  if (!sousDomaineCheck.verifie || loading) {
    return (
      <div style={{ minHeight: '100vh', background: '#0f0f0f', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 40, fontWeight: 800, background: 'linear-gradient(135deg,#c9a96e,#e8c87a)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: 16 }}>
            e-Vend Studio
          </div>
          <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: 14 }}>Chargement...</div>
        </div>
      </div>
    );
  }

  if (sousDomaineCheck.gestionnaireId) {
    if (sousDomaineCheck.suspendu) {
      return <SiteSuspendu />;
    }
    if (sousDomaineCheck.maintenance) {
      return <SiteMaintenanceBoutique nomBoutique={sousDomaineCheck.nomBoutique} page={sousDomaineCheck.pageMaintenance} messageFallback={sousDomaineCheck.messageMaintenance} />;
    }
    return (
      <BrowserRouter>
        <SitePreview vendeurIdProp={sousDomaineCheck.gestionnaireId} hidePreviewBar />
      </BrowserRouter>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/"             element={<PageAccueil />} />
        <Route path="/templates"    element={<PageTemplates />} />
        <Route path="/templates/:id" element={<PageTemplateDetail />} />
        <Route path="/site-preview" element={<SitePreview />} />
        <Route path="/verifier-email" element={<PageVerifierEmail />} />
        <Route path="/reinitialiser-mot-de-passe" element={<PageReinitialiserMotDePasse />} />
        <Route path="/paiement"          element={<PagePaiement mode="payer" />} />
        <Route path="/paiement-confirme" element={<PagePaiement mode="confirme" />} />
        <Route path="/paiement-annule"   element={<PagePaiement mode="annule" />} />

        <Route path="/blog"         element={<BlogPlateforme />} />
        <Route path="/blog/:slug"   element={<BlogArticle />} />

        <Route path="/faq"                element={<FaqPlateforme />} />
        <Route path="/contact"            element={<ContactPlateforme />} />
        <Route path="/politiques/:slug"   element={<PagePolitique />} />
        <Route path="/documents"           element={<PageDocumentsPlateforme />} />
        <Route path="/documents/:slug"     element={<PageDocumentsPlateforme />} />
        <Route path="/desabonnement"       element={<DesabonnementInfolettre />} />
        <Route path="/sponsor/photos" element={<MesPhotosSponsor />} />
        <Route path="/sponsor/pubs/creer" element={<SponsorPubsCreer />} />
        

        {/* 👇 ROUTES COMMANDITAIRES */}
        <Route path="/commanditaire/inscription" element={<InscriptionCommanditaire />} />
        <Route path="/commanditaire/login" element={
          <div style={{ minHeight: '100vh', background: '#1a0a0a', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>
            <div style={{ textAlign: 'center' }}>
              <h2 style={{ color: '#f59e0b' }}>⭐ Connexion commanditaire</h2>
              <p style={{ color: 'rgba(255,255,255,0.5)' }}>Utilisez le modal "Commanditaire" sur la page d'accueil</p>
              <button 
                onClick={() => window.location.href = '/'}
                style={{ marginTop: '20px', padding: '10px 20px', background: '#f59e0b', border: 'none', borderRadius: '8px', color: '#000', fontWeight: '700', cursor: 'pointer' }}
              >
                ← Retour à l'accueil
              </button>
            </div>
          </div>
        } />
        <Route path="/sponsor-dashboard" element={
          <AppSponsors />
        } />

        <Route path="/inscription"  element={
          pageDuRole(user) ? <Navigate to={pageDuRole(user) as string} replace /> :
          <InscriptionGestionnaire />
        } />

        <Route path="/login" element={
          pageDuRole(user) ? <Navigate to={pageDuRole(user) as string} replace /> : <AnyLoginPage onLogin={handleLogin} />
        } />

        <Route path="/dashboard" element={
          !user ? <Navigate to="/login" replace /> :
          user.role === 'gestionnaire' ? (
            <AnyGestionnaire
              onLogout={localStorage.getItem('impersonation_active') ? handleStopImpersonationGestionnaire : handleLogout}
              gestionnaireUser={user}
              isAdminImpersonation={!!localStorage.getItem('impersonation_active')}
            />
          ) :
          user.role === 'admin' ? <Navigate to="/admin" replace /> :
          <Navigate to="/login" replace />
        } />

        <Route path="/admin" element={
          !user ? <Navigate to="/login" replace /> :
          user.role === 'admin' ? <AnyAdmin onLogout={handleLogout} onImpersonateGestionnaire={handleImpersonateGestionnaire} /> :
          user.role === 'gestionnaire' ? <Navigate to="/dashboard" replace /> :
          <Navigate to="/login" replace />
        } />

        <Route path="/mon-domaine" element={
          !user ? <Navigate to="/login" replace /> :
          user.premiere_verification_faite === false ? <Navigate to="/dashboard" replace /> :
          <MonDomaine gestionnaireId={user.id} />
        } />

        <Route path="/domaine-succes" element={
          !user ? <Navigate to="/login" replace /> :
          <DomaineSucces gestionnaireId={user.id} />
        } />

        <Route path="/domaine-annule" element={
          !user ? <Navigate to="/login" replace /> :
          <DomaineAnnule />
        } />

        <Route path="*" element={
          pageDuRole(user) ? <Navigate to={pageDuRole(user) as string} replace /> : <PageAccueil />
        } />
      </Routes>
    </BrowserRouter>
  );
}