// CHEMIN : src/templates/TemplatePriseRdv.tsx
// e-Vend Studio — Template « Prise de rendez-vous » (reservation-service) : le site public.
// Heures libres calculées par le serveur (routes/rendezvous.js).

import { useEffect, useRef, useState } from 'react';
import AddonContactVitrine from '../addons/contact/AddonContactVitrine';
import type { ChampFormulaire } from '../addons/contact/AddonContactVitrine';
import AddonAbonnementEcole from '../addons/abonnement-ecole/AddonAbonnementEcole';
import AddonPubSponsor from '../addons/pub-sponsor/AddonPubSponsor';
import BoutiqueInfolettre from '../components/BoutiqueInfolettre';
import PolitiquesVitrine from '../components/PolitiquesVitrine';
import { lienReseau, lienWeb, texteSur, useCacherBadge, useLargeur, voile } from './communVitrine';
import { completerRdv, dureeTexte, lireConfigRdv } from './rdvCommun';
import type { ConfigRdv } from './rdvCommun';

export { CONFIG_RDV_DEFAUT, completerRdv, lireConfigRdv } from './rdvCommun';
export type { ConfigRdv } from './rdvCommun';

const API = '/api/rendez-vous';

function getPoliceCSS(police: string): string {
  switch (police) {
    case 'classique':  return "'Playfair Display', Georgia, serif";
    case 'manuscrite': return "'Dancing Script', cursive";
    default:           return "'Inter', 'Helvetica Neue', sans-serif";
  }
}
function getGoogleFonts(police: string): string {
  switch (police) {
    case 'classique':  return 'https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700&family=Inter:wght@300;400;500&display=swap';
    case 'manuscrite': return 'https://fonts.googleapis.com/css2?family=Dancing+Script:wght@600;700&family=Inter:wght@300;400;500&display=swap';
    default:           return 'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap';
  }
}

async function appel(url: string, corps?: unknown): Promise<any> {
  let res: Response;
  try {
    res = await fetch(url, corps === undefined ? undefined : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corps) });
  } catch {
    throw new Error('Impossible de joindre le serveur.');
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.message || 'Une erreur est survenue.');
  return data;
}

const dateLocale = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

// ─── FORMULAIRE DE RENDEZ-VOUS ───────────────────────────────────────────────

interface InfoSite { courriel_actif: boolean; jours_max: number; }

function FormulaireRdv({ config, siteId, info, mobile }: { config: ConfigRdv; siteId?: number | string; info: InfoSite; mobile: boolean }) {
  const [form, setForm] = useState({ service: '', employe: '', date: '', heure: '', nom: '', email: '', telephone: '', notes: '', honeypot: '' });
  const [heures, setHeures] = useState<string[] | null>(null);
  const [etat, setEtat] = useState<'form' | 'envoi' | 'succes'>('form');
  const [message, setMessage] = useState('');
  const [avec, setAvec] = useState('');
  const [erreur, setErreur] = useState('');
  const [essai, setEssai] = useState(0);
  const debut = useRef(Date.now());
  const cp = config.couleurPrincipale;
  const ct = config.couleurTexte;
  const services = config.services.filter(x => x.nom.trim());
  const equipe = config.equipe.filter(x => x.nom.trim());

  // Heures encore libres pour la date et le nombre de personnes choisis
  useEffect(() => {
    setHeures(null);
    if (!siteId || !form.date || !form.service) return;
    let annule = false;
    appel(`${API}/public/${siteId}/heures?service=${encodeURIComponent(form.service)}&employe=${encodeURIComponent(form.employe)}&date=${form.date}`)
      .then(d => {
        if (annule) return;
        setHeures(d.heures || []);
        setForm(f => ((d.heures || []).includes(f.heure) ? f : { ...f, heure: '' }));
      })
      .catch(e => { if (!annule) { setHeures([]); setErreur(e.message); } });
    return () => { annule = true; };
  }, [siteId, form.service, form.employe, form.date, essai]);

  const maj = (champ: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const valeur = e.target.value;
    setErreur('');
    setForm(f => ({ ...f, [champ]: valeur }));
  };

  const envoyer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!siteId) return;
    setErreur('');
    setEtat('envoi');
    try {
      const d = await appel(`${API}/reserver`, {
        site_id: siteId, service: form.service, employe: form.employe, date: form.date, heure: form.heure,
        nom_client: form.nom, email_client: form.email, telephone: form.telephone, notes: form.notes,
        honeypot: form.honeypot, duree_ms: Date.now() - debut.current,
      });
      setAvec(d.employe || '');
      setMessage(`${config.messageConfirmation}${d.courriel_envoye ? ' Un courriel de confirmation vous a été envoyé.' : ''}`);
      setEtat('succes');
    } catch (err) {
      setErreur(err instanceof Error ? err.message : 'Une erreur est survenue.');
      setEtat('form');
      setEssai(n => n + 1);
    }
  };

  if (etat === 'succes') {
    return (
      <div role="status" style={{ textAlign: 'center', padding: mobile ? '24px 0' : '48px 24px' }}>
        <div style={{ fontSize: 64, marginBottom: 20 }}>✅</div>
        <h3 style={{ fontSize: 22, fontWeight: 800, color: config.couleurSecondaire, marginBottom: 12 }}>{config.succesTitre}</h3>
        <p style={{ fontSize: 15, color: voile(ct, '88'), lineHeight: 1.6, maxWidth: 420, margin: '0 auto 8px' }}>{message}</p>
        <p style={{ fontSize: 14, color: ct, fontWeight: 700, marginBottom: 28 }}>{services.find(x => x.id === form.service)?.nom}{avec ? ` avec ${avec}` : ''} · {form.date.split('-').reverse().join('/')} à {form.heure.replace(':', 'h')}</p>
        <button type="button" className="rt-btn" onClick={() => { setForm(f => ({ ...f, date: '', heure: '', notes: '' })); debut.current = Date.now(); setEtat('form'); }}>{config.boutonNouvelle}</button>
      </div>
    );
  }

  const etiquette = (texte: string, requis?: boolean) => (
    <span style={{ fontSize: 12, fontWeight: 700, color: voile(ct, '88'), textTransform: 'uppercase', letterSpacing: '0.08em', display: 'block', marginBottom: 8 }}>
      {texte} {requis && <span style={{ color: '#ef4444' }}>*</span>}
    </span>
  );
  const champ: React.CSSProperties = { width: '100%', minWidth: 0, padding: '10px 12px', border: `1.5px solid ${voile(cp, '40')}`, borderRadius: 8, fontSize: 16, background: '#fff', color: '#1a1a1a', fontFamily: 'inherit' };
  const deux: React.CSSProperties = { display: 'grid', gridTemplateColumns: mobile ? '1fr' : '1fr 1fr', gap: 12 };
  const maxDate = new Date();
  maxDate.setDate(maxDate.getDate() + info.jours_max);

  return (
    <form onSubmit={envoyer} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <label>
        {etiquette('Service', true)}
        <select required value={form.service} onChange={maj('service')} style={champ}>
          <option value="">Choisir un service...</option>
          {services.map(x => <option key={x.id} value={x.id}>{[x.nom, dureeTexte(x.duree), x.prix].filter(Boolean).join(' — ')}</option>)}
        </select>
      </label>
      {equipe.length > 0 && (
        <label>
          {etiquette(config.etiquetteEmploye)}
          <select value={form.employe} onChange={maj('employe')} style={champ}>
            <option value="">{config.peuImporte}</option>
            {equipe.map(x => <option key={x.id} value={x.id}>{x.nom}</option>)}
          </select>
        </label>
      )}
      <div style={deux}>
        <label style={{ minWidth: 0 }}>
          {etiquette('Date', true)}
          <input type="date" required value={form.date} min={dateLocale(new Date())} max={dateLocale(maxDate)} onChange={maj('date')} style={champ} />
        </label>
        <label style={{ minWidth: 0 }}>
          {etiquette('Heure', true)}
          <select required value={form.heure} onChange={maj('heure')} style={champ} disabled={!!siteId && (!form.date || !form.service || !heures?.length)}>
            <option value="">{!form.service ? 'Choisissez un service' : !form.date ? 'Choisissez une date' : siteId && heures === null ? 'Un instant…' : 'Heure...'}</option>
            {(heures || []).map(h => <option key={h} value={h}>{h.replace(':', 'h')}</option>)}
          </select>
        </label>
      </div>
      {form.date && form.service && heures && !heures.length && !erreur && <p role="status" style={{ fontSize: 13, color: voile(ct, 'bb') }}>{config.messageComplet}</p>}
      <div style={deux}>
        <label style={{ minWidth: 0 }}>
          {etiquette('Nom complet', true)}
          <input type="text" required maxLength={100} autoComplete="name" placeholder="Marie Dupont" value={form.nom} onChange={maj('nom')} style={champ} />
        </label>
        <label style={{ minWidth: 0 }}>
          {etiquette('Courriel', true)}
          <input type="email" required maxLength={160} autoComplete="email" placeholder="marie@exemple.com" value={form.email} onChange={maj('email')} style={champ} />
        </label>
      </div>
      <label>
        {etiquette('Téléphone')}
        <input type="tel" maxLength={30} autoComplete="tel" placeholder="(514) 555-0123" value={form.telephone} onChange={maj('telephone')} style={champ} />
      </label>
      <label>
        {etiquette('Notes / Demandes spéciales')}
        <textarea rows={3} maxLength={500} placeholder="Allergie, occasion spéciale, préférences..." value={form.notes} onChange={maj('notes')} style={{ ...champ, resize: 'vertical' }} />
      </label>
      <input type="text" name="site_web" tabIndex={-1} autoComplete="off" aria-hidden="true" value={form.honeypot} onChange={maj('honeypot')} style={{ position: 'absolute', left: -9999, width: 1, height: 1, opacity: 0 }} />
      {erreur && <p role="alert" style={{ color: '#dc2626', fontSize: 13 }}>{erreur}</p>}
      <button type="submit" className="rt-btn" disabled={etat === 'envoi' || !siteId} style={{ width: '100%', padding: 14, fontSize: 16 }}>
        {etat === 'envoi' ? '⏳ Envoi en cours...' : config.boutonConfirmer}
      </button>
      {info.courriel_actif && <p style={{ fontSize: 11, color: voile(ct, '88'), textAlign: 'center' }}>{config.mentionCourriel}</p>}
    </form>
  );
}

// ─── COMPOSANT PRINCIPAL ─────────────────────────────────────────────────────

interface Props {
  config?: any;                       // sites.config au complet
  siteId?: number;
  vendeurId?: number;
  abonnementActive?: boolean;
  pubActive?: boolean;
}

export default function TemplatePriseRdv({ config: configSite, siteId, vendeurId, abonnementActive, pubActive }: Props) {
  const config = completerRdv(lireConfigRdv(configSite));
  const { racine, largeur } = useLargeur();
  const mobile = largeur <= 768;
  const vid = vendeurId || 0;
  const cacherBadge = useCacherBadge(vid || undefined);
  const [menu, setMenu] = useState(false);
  const [info, setInfo] = useState<InfoSite>({ courriel_actif: false, jours_max: 180 });
  const heroRef = useRef<HTMLElement>(null);
  const police = getPoliceCSS(config.police);
  const cp = config.couleurPrincipale;
  const cs = config.couleurSecondaire;
  const cf = config.couleurFond;
  const ct = config.couleurTexte;
  const surCs = texteSur(cs);
  const pale = (a: string) => voile(surCs === '#fff' ? '#ffffff' : '#111111', a);

  useEffect(() => {
    if (!siteId) return;
    appel(`${API}/public/${siteId}`).then(d => setInfo({ courriel_actif: !!d.courriel_actif, jours_max: d.jours_max || 180 })).catch(() => {});
  }, [siteId]);

  // Parallaxe de la grande photo
  useEffect(() => {
    const onScroll = () => { if (heroRef.current) heroRef.current.style.backgroundPositionY = `${window.scrollY * 0.25}px`; };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const aller = (id: string) => {
    setMenu(false);
    racine.current?.querySelector(`[data-ancre="${id}"]`)?.scrollIntoView({ behavior: 'smooth' });
  };

  const services = config.services.filter(x => x.nom.trim());
  const externe = lienWeb(config.lienExterne);
  // Avec un lien externe (Calendly ou autre), les boutons « Réserver » l'ouvrent
  const reserver = () => { if (externe) { setMenu(false); window.open(externe, '_blank', 'noopener,noreferrer'); } else aller('reserver'); };
  const galerie = config.galerie.filter(g => g.url);
  const voirServices = config.servicesActif && services.length > 0;
  const liens: [string, string][] = [
    ['reserver', config.menuReserver],
    ...(voirServices ? [['services', config.menuServices] as [string, string]] : []),
    ...(config.contactActif ? [['contact', config.menuContact] as [string, string]] : []),
  ];

  const surtitre = (texte: string) => <p style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.16em', textTransform: 'uppercase', color: cp, marginBottom: 12 }}>{texte}</p>;
  const titre = (texte: string, couleur = cs) => <h2 style={{ fontSize: 'clamp(22px, 3.5vw, 36px)', fontWeight: 700, color: couleur, marginBottom: 4, overflowWrap: 'anywhere' }}>{texte}</h2>;
  const trait = <div style={{ width: 48, height: 3, background: cp, borderRadius: 2, margin: '16px auto 22px' }} />;
  const marge = mobile ? '52px 16px' : '80px 24px';

  const champsContact: ChampFormulaire[] = [
    { id: 'nom', type: 'text', label: 'Nom', placeholder: 'Votre nom', requis: true },
    { id: 'email', type: 'email', label: 'Courriel', placeholder: 'votre@courriel.ca', requis: true },
    { id: 'telephone', type: 'tel', label: 'Téléphone', largeurPleine: true },
    { id: 'message', type: 'textarea', label: 'Message', requis: true, largeurPleine: true },
  ];
  const themeAddon = { primary: cp, bg: cf, cardBg: voile(cp, '10'), border: voile(cp, '30'), text: ct, textDim: voile(ct, '99'), fontTitre: police, fontTexte: police };

  const reseaux: [string, string][] = [
    [lienReseau(config.instagram, 'https://instagram.com/'), '📷 Instagram'],
    [lienReseau(config.facebook, 'https://facebook.com/'), '👥 Facebook'],
    [lienWeb(config.siteExterne), '🌐 Site web'],
  ];

  return (
    <div ref={racine} className="rt" style={{ fontFamily: police, background: cf, color: ct, minHeight: '100vh', overflowX: 'hidden', position: 'relative' }}>
      <link rel="stylesheet" href={getGoogleFonts(config.police)} />
      <style>{`
        :where(.rt) *, :where(.rt) *::before, :where(.rt) *::after { margin: 0; padding: 0; box-sizing: border-box; }
        .rt [data-ancre] { scroll-margin-top: 64px; }
        .rt .rt-lien { background: none; border: none; cursor: pointer; font-family: inherit; transition: color 0.2s; }
        .rt .rt-lien:hover { color: ${cp} !important; }
        .rt .rt-btn {
          background: ${cp}; color: ${config.couleurTexteBouton}; border: none; padding: 12px 28px; border-radius: 6px;
          font-size: 15px; font-weight: 600; font-family: inherit; cursor: pointer; display: inline-block;
          transition: opacity 0.2s, transform 0.2s;
        }
        .rt .rt-btn:hover { opacity: 0.88; transform: translateY(-2px); }
        .rt .rt-btn:disabled { opacity: 0.55; cursor: default; transform: none; }
        .rt .rt-carte { transition: transform 0.25s, box-shadow 0.25s; }
        .rt .rt-carte:hover { transform: translateY(-4px); box-shadow: 0 12px 32px rgba(0,0,0,0.08); }
        .rt .rt-photo img { transition: transform 0.4s; }
        .rt .rt-photo:hover img { transform: scale(1.05); }
        @keyframes rtBounce { 0%,100%{transform:translateX(-50%) translateY(0)}50%{transform:translateX(-50%) translateY(8px)} }
      `}</style>

      {/* NAVIGATION */}
      <nav style={{ position: siteId ? 'fixed' : 'sticky', top: 0, left: 0, right: 0, zIndex: 200, background: voile(cf, 'ee'), backdropFilter: 'blur(14px)', borderBottom: `1px solid ${voile(cp, '22')}` }}>
        <div style={{ maxWidth: 1100, margin: '0 auto', padding: mobile ? '0 16px' : '0 24px', height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <span style={{ fontSize: 20, fontWeight: 700, color: cs, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {config.logoUrl ? <img src={config.logoUrl} alt={config.nomEntreprise} style={{ height: 36, objectFit: 'contain', verticalAlign: 'middle' }} /> : config.nomEntreprise}
          </span>
          {mobile ? (
            <button type="button" aria-label="Menu" aria-expanded={menu} onClick={() => setMenu(m => !m)} style={{ background: 'none', border: 'none', color: ct, fontSize: 24, cursor: 'pointer', padding: 8, flexShrink: 0 }}>{menu ? '✕' : '☰'}</button>
          ) : (
            <div style={{ display: 'flex', gap: 28, alignItems: 'center', flexShrink: 0 }}>
              {liens.map(([id, nom]) => <button type="button" key={id} className="rt-lien" onClick={() => (id === 'reserver' ? reserver() : aller(id))} style={{ color: ct, fontSize: 14, fontWeight: 500 }}>{nom}</button>)}
              <button type="button" className="rt-btn" onClick={reserver} style={{ padding: '8px 20px', fontSize: 13 }}>{config.menuBouton}</button>
            </div>
          )}
        </div>
        {mobile && menu && (
          <div style={{ background: cf, borderTop: `1px solid ${voile(cp, '22')}`, padding: '8px 16px 16px' }}>
            {liens.map(([id, nom]) => <button type="button" key={id} className="rt-lien" onClick={() => (id === 'reserver' ? reserver() : aller(id))} style={{ display: 'block', width: '100%', textAlign: 'left', padding: '13px 0', color: ct, fontSize: 15 }}>{nom}</button>)}
            <button type="button" className="rt-btn" onClick={reserver} style={{ width: '100%', marginTop: 8 }}>{config.menuBouton}</button>
          </div>
        )}
      </nav>

      {/* ACCUEIL */}
      <section ref={heroRef} style={{ minHeight: siteId ? '100vh' : 560, backgroundImage: config.photoHeroUrl ? `url("${config.photoHeroUrl}")` : undefined, backgroundColor: cs, backgroundSize: 'cover', backgroundPosition: 'center', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
        <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(135deg, ${voile(cs, 'cc')}, ${voile(cs, '88')})` }} />
        <div style={{ position: 'relative', zIndex: 2, maxWidth: 700, padding: '80px 24px', minWidth: 0 }}>
          <p style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.18em', textTransform: 'uppercase', color: cp, marginBottom: 18 }}>{config.heroSurtitre}</p>
          <h1 style={{ fontSize: 'clamp(36px, 7vw, 68px)', fontWeight: 700, color: surCs, lineHeight: 1.08, marginBottom: 18, overflowWrap: 'anywhere' }}>{config.nomEntreprise}</h1>
          <p style={{ fontSize: 'clamp(15px, 2.5vw, 20px)', color: pale('c7'), fontWeight: 300, lineHeight: 1.5, marginBottom: 36 }}>{config.slogan}</p>
          <button type="button" className="rt-btn" onClick={reserver} style={{ fontSize: 16, padding: '14px 36px' }}>{config.heroBouton}</button>
        </div>
        <div style={{ position: 'absolute', bottom: 32, left: '50%', color: pale('80'), fontSize: 22, animation: 'rtBounce 2s infinite' }}>↓</div>
      </section>

      {/* À PROPOS */}
      {config.aproposActif && (
        <section style={{ padding: marge, background: cf }}>
          <div style={{ maxWidth: 780, margin: '0 auto', textAlign: 'center' }}>
            {surtitre(config.aproposSurtitre)}
            {titre(config.nomEntreprise)}
            {trait}
            <p style={{ fontSize: 16, color: voile(ct, '99'), lineHeight: 1.75, whiteSpace: 'pre-line' }}>{config.description}</p>
          </div>
        </section>
      )}

      {/* SERVICES */}
      {voirServices && (
        <section data-ancre="services" style={{ padding: marge, background: voile(cs, '06') }}>
          <div style={{ maxWidth: 900, margin: '0 auto' }}>
            <div style={{ textAlign: 'center', marginBottom: mobile ? 18 : 30 }}>
              {surtitre(config.servicesSurtitre)}
              {titre(config.servicesTitre)}
              {trait}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: mobile ? '1fr' : 'repeat(3, minmax(0, 1fr))', gap: 20 }}>
              {services.map(x => (
                <div key={x.id} className="rt-carte" style={{ background: cf, borderRadius: 10, padding: '24px 22px', border: `1px solid ${voile(cp, '20')}`, textAlign: 'center', overflowWrap: 'anywhere' }}>
                  <p style={{ fontSize: 16, fontWeight: 700, color: cs, marginBottom: 8 }}>{x.nom}</p>
                  {x.prix && <p style={{ fontSize: 22, fontWeight: 800, color: cp, marginBottom: 8 }}>{x.prix}</p>}
                  <p style={{ fontSize: 12, color: voile(ct, '66'), marginBottom: 12 }}>⏱ {dureeTexte(x.duree)}</p>
                  <p style={{ fontSize: 13, color: voile(ct, '88'), lineHeight: 1.55 }}>{x.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* GALERIE */}
      {config.galerieActif && galerie.length > 0 && (
        <section style={{ padding: marge, background: cf }}>
          <div style={{ maxWidth: 1000, margin: '0 auto' }}>
            <div style={{ textAlign: 'center', marginBottom: 18 }}>
              {surtitre(config.galerieSurtitre)}
              {titre(config.galerieTitre)}
              {trait}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'repeat(2, minmax(0, 1fr))' : 'repeat(3, minmax(0, 1fr))', gap: mobile ? 8 : 14 }}>
              {galerie.map((g, i) => (
                <div key={i} className="rt-photo" style={{ borderRadius: 8, overflow: 'hidden', aspectRatio: '1' }}>
                  <img src={g.url} alt={g.titre} loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* RÉSERVATION */}
      <section data-ancre="reserver" style={{ padding: marge, background: voile(cp, '10') }}>
        <div style={{ maxWidth: 820, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: mobile ? 24 : 40 }}>
            {surtitre(config.resaSurtitre)}
            {titre(config.titreSection)}
            {trait}
            <p style={{ fontSize: 15, color: voile(ct, '88'), lineHeight: 1.6, maxWidth: 520, margin: '0 auto' }}>{config.descriptionResa}</p>
          </div>
          <div style={{ background: cf, borderRadius: 16, padding: mobile ? '24px 16px' : '40px 48px', boxShadow: `0 8px 40px ${voile(cs, '18')}`, border: `1px solid ${voile(cp, '20')}` }}>
            {externe
              ? <div style={{ textAlign: 'center' }}><a className="rt-btn" href={externe} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none', fontSize: 16 }}>{config.boutonExterne}</a></div>
              : <FormulaireRdv config={config} siteId={siteId} info={info} mobile={mobile} />}
          </div>
        </div>
      </section>

      {/* Add-on « Vitrine Abonnement » */}
      {config.abonnementsActifs && abonnementActive && !!siteId && (
        <AddonAbonnementEcole theme={themeAddon} data={{ siteId, abonnementActif: true, titreLabel: config.abonnementsSurtitre, titre: config.abonnementsTitre, titreAccent: config.abonnementsAccent }} />
      )}

      {/* Add-on « Espace Sponsors » */}
      {config.partenairesActifs && pubActive && !!vid && (
        <AddonPubSponsor theme={themeAddon} data={{ siteId: vid, gestionnaireId: vid, pubActive: true, categorieSite: 'reservation', titreLabel: config.partenairesTitre }} />
      )}

      {/* CONTACT */}
      {config.contactActif && (
        <section data-ancre="contact" style={{ padding: marge, background: cs }}>
          <div style={{ maxWidth: 700, margin: '0 auto', textAlign: 'center' }}>
            {surtitre(config.contactSurtitre)}
            {titre(config.contactTitre, surCs)}
            {trait}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20, justifyContent: 'center', marginBottom: 28 }}>
              {config.adresse && <p style={{ color: pale('b3'), fontSize: 14 }}>📍 {config.adresse}, {config.ville}</p>}
              {config.telephone && <a href={`tel:${config.telephone.replace(/[^+\d]/g, '')}`} style={{ color: pale('b3'), fontSize: 14, textDecoration: 'none' }}>📞 {config.telephone}</a>}
              {config.email && <a href={`mailto:${config.email}`} style={{ color: cp, fontSize: 14, textDecoration: 'none', fontWeight: 500, overflowWrap: 'anywhere' }}>✉️ {config.email}</a>}
            </div>
            <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
              {reseaux.filter(([url]) => url).map(([url, nom]) => (
                <a key={nom} href={url} target="_blank" rel="noopener noreferrer" style={{ padding: '9px 18px', background: pale('1a'), borderRadius: 6, color: pale('cc'), textDecoration: 'none', fontSize: 13 }}>{nom}</a>
              ))}
            </div>
            {config.formulaireActif && !!vid && (
              <div style={{ marginTop: 32, textAlign: 'left', background: cf, borderRadius: 12, padding: mobile ? 14 : 24 }}>
                <AddonContactVitrine
                  isMobile={mobile}
                  theme={{ primary: cp, primaryText: config.couleurTexteBouton, bg: cf, text: ct, textDim: voile(ct, '99'), border: voile(cp, '30'), fontTitre: police, fontTexte: police }}
                  data={{
                    titre: config.formulaireTitre, champs: champsContact, boutonTexte: config.formulaireBouton,
                    messageSuccesTitre: config.formulaireSuccesTitre, messageSuccesTexte: config.formulaireSuccesTexte,
                    endpoint: '/api/vitrines-contact', vendeurId: vid, templateId: 'reservation-service',
                  }}
                />
              </div>
            )}
          </div>
        </section>
      )}

      <footer style={{ padding: 20, background: cs, borderTop: `1px solid ${pale('14')}`, textAlign: 'center' }}>
        {!!vid && (
          <div style={{ maxWidth: 900, margin: '0 auto 16px' }}>
            <BoutiqueInfolettre gestionnaireId={vid} couleur={cp}
              theme={{ titre: surCs, doux: pale('99'), bord: 'transparent', champFond: cf, champBord: voile(cp, '40'), champTexte: ct, boutonTexte: config.couleurTexteBouton }} />
          </div>
        )}
        <p style={{ fontSize: 12, color: pale('4d') }}>
          {config.nomEntreprise}
          {!cacherBadge && <> — Propulsé par <a href="https://e-vendstudio.ca" target="_blank" rel="noopener noreferrer" style={{ color: cp, textDecoration: 'none' }}>e-Vend Studio</a></>}
        </p>
        {!!vid && (
          <div style={{ fontSize: 12, color: pale('8c'), marginTop: 10 }}>
            <PolitiquesVitrine gestionnaireId={vid} toujours={[{ slug: 'confidentialite', nom: 'Politique de confidentialité' }]} />
          </div>
        )}
      </footer>
    </div>
  );
}