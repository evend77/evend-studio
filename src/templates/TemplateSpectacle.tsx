// CHEMIN : src/templates/TemplateSpectacle.tsx
// e-Vend Studio — Template Spectacle : plusieurs représentations et salles, plan de salle interactif,
// billet imprimable et « Retrouver mon billet ».
// Contenu : sites.config.spectacle · Sièges et billets : /api/sieges (routes/sieges.js)

import { useState, useEffect, useRef } from 'react';
import AddonContactVitrine from '../addons/contact/AddonContactVitrine';
import type { ChampFormulaire } from '../addons/contact/AddonContactVitrine';
import AddonAbonnementEcole from '../addons/abonnement-ecole/AddonAbonnementEcole';
import AddonPubSponsor from '../addons/pub-sponsor/AddonPubSponsor';
import BoutiqueInfolettre from '../components/BoutiqueInfolettre';
import PolitiquesVitrine from '../components/PolitiquesVitrine';
import { texteSur, useCacherBadge, useLargeur, voile } from './communVitrine';
import BilletSpectacle from './BilletSpectacle';
import {
  argent, cleSiege, completerSpectacle, dateLongue, genererNumeros, heureCourte, lireConfigSpectacle, lirePrix, momentDe, zonesDe,
} from './spectacleCommun';
import type { Billet, ConfigSpectacle, Moyens, Representation, Salle } from './spectacleCommun';

export { CONFIG_SPECTACLE_DEFAUT, completerSpectacle, lireConfigSpectacle } from './spectacleCommun';
export type { ConfigSpectacle, ConfigRangee, Salle, Representation } from './spectacleCommun';

const API = '/api/sieges';

// ─── HELPERS ──────────────────────────────────────────────────────────────────

function getPoliceCSS(police: string): string {
  switch (police) {
    case 'classique':  return "'Playfair Display', Georgia, serif";
    case 'manuscrite': return "'Dancing Script', cursive";
    default:           return "'Inter', sans-serif";
  }
}

function getGoogleFonts(police: string): string {
  switch (police) {
    case 'classique':  return 'https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700;800&family=Inter:wght@300;400;500&display=swap';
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

// Billets mémorisés sur l'appareil, seulement si le visiteur l'a demandé
const cleMemoire = (siteId: number | string) => `evend_billets_${siteId}`;
function lireMemoire(siteId?: number | string): string[] {
  if (!siteId) return [];
  try {
    const l = JSON.parse(localStorage.getItem(cleMemoire(siteId)) || '[]');
    return Array.isArray(l) ? l.filter(x => typeof x === 'string').slice(-10) : [];
  } catch { return []; }
}
function ecrireMemoire(siteId: number | string, liste: string[]) {
  try {
    if (liste.length) localStorage.setItem(cleMemoire(siteId), JSON.stringify(liste.slice(-10)));
    else localStorage.removeItem(cleMemoire(siteId));
  } catch { /* stockage indisponible */ }
}

type Moyen = 'sur_place' | 'stripe' | 'paypal';
const NOMS_MOYENS: Record<Moyen, string> = { stripe: '💳 Carte (paiement en ligne)', paypal: '🅿️ PayPal', sur_place: '🏛️ Payer sur place' };
const moyensPour = (m: Moyens, total: number | null): Moyen[] => {
  if (total === 0) return m.sur_place || m.stripe || m.paypal ? ['sur_place'] : [];
  const l: Moyen[] = total === null ? [] : (['stripe', 'paypal'] as const).filter(x => m[x]);
  return m.sur_place ? [...l, 'sur_place'] : l;
};

const adresseBillet = (jeton: string) => `${window.location.origin}${window.location.pathname}?billet=${jeton}`;

function useCompteur(cible: number) {
  const calc = () => {
    const diff = Math.max(0, cible - Date.now()) || 0;
    return {
      jours:    Math.floor(diff / 86400000),
      heures:   Math.floor((diff % 86400000) / 3600000),
      minutes:  Math.floor((diff % 3600000) / 60000),
      secondes: Math.floor((diff % 60000) / 1000),
    };
  };
  const [, setTic] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setTic(n => n + 1), 1000);
    return () => clearInterval(id);
  }, []);
  return calc();
}

// ─── PLAN DE SALLE ────────────────────────────────────────────────────────────

function PlanSalle({ config, salle, occupes, selection, onToggle, inactif }: {
  config: ConfigSpectacle; salle: Salle; occupes: Set<string>; selection: string[]; onToggle: (cle: string) => void; inactif: boolean;
}) {
  const cp = config.couleurPrincipale;
  const ct = config.couleurTexte;
  const cr = config.couleurReserve;
  const rangees = salle.orientationScene === 'haut' ? salle.rangees : [...salle.rangees].reverse();

  const scene = (
    <div style={{ display: 'inline-block', background: voile(cp, '30'), border: `2px solid ${cp}`, borderRadius: 8, padding: '10px 60px', fontSize: 13, fontWeight: 800, color: cp, letterSpacing: '4px' }}>
      {salle.labelScene}
    </div>
  );
  const barre = <div style={{ width: '80%', height: 4, background: `linear-gradient(to right, transparent, ${voile(cp, '60')}, transparent)`, margin: '8px auto' }} />;
  const legende = (nom: string, fond: string, bord: string) => (
    <div key={nom} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12 }}>
      <div style={{ width: 14, height: 14, borderRadius: 3, background: fond, border: `1px solid ${bord}` }} />
      <span style={{ color: voile(ct, 'aa') }}>{nom}</span>
    </div>
  );

  return (
    <div style={{ userSelect: 'none' }}>
      {/* La salle défile de gauche à droite sur les petits écrans */}
      <div className="spk-defile" style={{ overflowX: 'auto', paddingBottom: 8 }}>
        <div style={{ width: 'max-content', minWidth: '100%', padding: '4px 6px' }}>
          {salle.orientationScene === 'haut' && <div style={{ textAlign: 'center', marginBottom: 16 }}>{scene}{barre}</div>}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'center' }}>
            {rangees.map(rangee => {
              const numeros = genererNumeros(rangee);
              const moitie = rangee.allee_centrale ? Math.floor(numeros.length / 2) : -1;
              const etiquette = <div style={{ width: 24, textAlign: 'center', fontSize: 11, fontWeight: 700, color: rangee.couleur_zone, flexShrink: 0 }}>{rangee.label}</div>;
              return (
                <div key={rangee.label} style={{ display: 'flex', alignItems: 'center', gap: 6, justifyContent: 'center' }}>
                  {etiquette}
                  <div style={{ display: 'flex', gap: 3, alignItems: 'center' }}>
                    {numeros.map((num, idx) => {
                      const cle = cleSiege(rangee.label, num);
                      const pris = occupes.has(cle);
                      const choisi = selection.includes(cle);
                      return (
                        <button
                          type="button" key={num} className="spk-siege"
                          disabled={pris || inactif}
                          aria-pressed={choisi}
                          aria-label={`Rangée ${rangee.label}, siège ${num}, ${rangee.zone}${pris ? ', réservé' : ''}`}
                          title={pris ? config.legendeReserve : `${rangee.label}${num} — ${rangee.zone}`}
                          onClick={() => onToggle(cle)}
                          style={{
                            marginLeft: idx === moitie ? 14 : 0,
                            width: 22, height: 20, borderRadius: '4px 4px 0 0', padding: 0, flexShrink: 0,
                            background: pris ? cr : choisi ? cp : voile(rangee.couleur_zone, '80'),
                            border: pris ? `2px solid ${cr}` : choisi ? `2px solid ${cp}` : `1px solid ${voile(rangee.couleur_zone, '60')}`,
                            cursor: pris || inactif ? 'not-allowed' : 'pointer',
                            fontSize: 8, color: '#fff', fontWeight: 700,
                            transform: choisi ? 'scale(1.15)' : 'none',
                          }}
                        >
                          {choisi ? '✓' : pris ? '✗' : ''}
                        </button>
                      );
                    })}
                  </div>
                  {etiquette}
                </div>
              );
            })}
          </div>
          {salle.orientationScene === 'bas' && <div style={{ textAlign: 'center', marginTop: 16 }}>{barre}{scene}</div>}
        </div>
      </div>
      <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap', marginTop: 16 }}>
        {zonesDe(salle).map(z => legende(z.zone, voile(z.couleur, '80'), z.couleur))}
        {legende(config.legendeSelection, cp, cp)}
        {legende(config.legendeReserve, cr, cr)}
      </div>
    </div>
  );
}

// ─── CHAMP DE FORMULAIRE ──────────────────────────────────────────────────────

function Saisie({ label, config, ...props }: { label: string; config: ConfigSpectacle } & React.InputHTMLAttributes<HTMLInputElement>) {
  const ct = config.couleurTexte;
  return (
    <label style={{ display: 'block', minWidth: 0 }}>
      <span style={{ fontSize: 11, fontWeight: 700, color: voile(ct, '88'), textTransform: 'uppercase', letterSpacing: '0.08em', display: 'block', marginBottom: 6 }}>{label}</span>
      <input {...props} style={{ width: '100%', padding: '9px 12px', border: `1.5px solid ${voile(config.couleurPrincipale, '40')}`, borderRadius: 8, fontSize: 16, background: voile(ct, '0d'), color: ct, boxSizing: 'border-box', fontFamily: 'inherit' }} />
    </label>
  );
}

// ─── FORMULAIRE DE RÉSERVATION ────────────────────────────────────────────────

function FormulaireReservation({ config, siteId, rep, sieges, total, moyens, courrielActif, onReserve, onPayer, onEchec }: {
  config: ConfigSpectacle; siteId: number | string; rep: Representation; sieges: { rangee: string; numero: number }[];
  total: number | null; moyens: Moyens; onPayer: (b: Billet, souvenir: boolean, adresse: string) => void;
  courrielActif: boolean; onReserve: (b: Billet, souvenir: boolean, courrielEnvoye: boolean) => void; onEchec: () => void;
}) {
  const [form, setForm] = useState({ nom: '', email: '', telephone: '', code: '', honeypot: '' });
  const [souvenir, setSouvenir] = useState(false);
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState('');
  const debut = useRef(Date.now());
  const [choisi, setChoisi] = useState<Moyen | ''>('');
  const offerts = moyensPour(moyens, total);
  const moyen: Moyen | undefined = offerts.find(m => m === choisi) || offerts[0];
  const enLigne = moyen === 'stripe' || moyen === 'paypal';
  const cp = config.couleurPrincipale;
  const ct = config.couleurTexte;
  const maj = (champ: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm(f => ({ ...f, [champ]: e.target.value }));

  const envoyer = async (e: React.FormEvent) => {
    e.preventDefault();
    setErreur('');
    if (!moyen) return;
    if (!/^\d{6}$/.test(form.code)) { setErreur('Choisissez un code secret de 6 chiffres.'); return; }
    setEnvoi(true);
    try {
      const data = await appel(`${API}/reserver`, {
        site_id: siteId, representation_id: rep.id, sieges,
        nom_client: form.nom, email_client: form.email, telephone: form.telephone, code: form.code,
        honeypot: form.honeypot, duree_ms: Date.now() - debut.current, moyen,
      });
      if (data.redirection) onPayer(data.billet, souvenir, data.redirection);
      else onReserve(data.billet, souvenir, data.courriel_envoye);
    } catch (err) {
      setErreur(err instanceof Error ? err.message : 'Une erreur est survenue.');
      setEnvoi(false);
      onEchec();
    }
  };

  return (
    <form onSubmit={envoyer} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 12 }}>
        <Saisie config={config} label="Nom complet *" required maxLength={100} autoComplete="name" placeholder="Marie Dupont" value={form.nom} onChange={maj('nom')} />
        <Saisie config={config} label="Courriel *" required type="email" maxLength={160} autoComplete="email" placeholder="marie@exemple.com" value={form.email} onChange={maj('email')} />
      </div>
      <Saisie config={config} label="Téléphone" type="tel" maxLength={30} autoComplete="tel" placeholder="(514) 555-0123" value={form.telephone} onChange={maj('telephone')} />
      <Saisie config={config} label="Code secret (6 chiffres) *" required inputMode="numeric" pattern="\d{6}" maxLength={6} autoComplete="off" placeholder="123456" value={form.code}
        onChange={e => setForm(f => ({ ...f, code: e.target.value.replace(/\D/g, '') }))} />
      <p style={{ fontSize: 11, color: voile(ct, '88'), lineHeight: 1.5, marginTop: -8 }}>Notez-le : avec votre courriel et la date, il permet de retrouver votre billet.</p>
      <input type="text" name="site_web" tabIndex={-1} autoComplete="off" aria-hidden="true" value={form.honeypot} onChange={maj('honeypot')} style={{ position: 'absolute', left: -9999, width: 1, height: 1, opacity: 0 }} />
      <label style={{ display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: 12, color: voile(ct, 'bb'), cursor: 'pointer' }}>
        <input type="checkbox" checked={souvenir} onChange={e => setSouvenir(e.target.checked)} style={{ marginTop: 2 }} />
        Se souvenir de ce billet sur cet appareil
      </label>
      {offerts.length > 1 && (
        <fieldset style={{ border: 'none', display: 'flex', flexDirection: 'column', gap: 8, minWidth: 0 }}>
          <legend style={{ fontSize: 11, fontWeight: 700, color: voile(ct, '88'), textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8 }}>Mode de paiement</legend>
          {offerts.map(m => (
            <label key={m} style={{ display: 'flex', gap: 10, alignItems: 'center', padding: '10px 12px', borderRadius: 8, cursor: 'pointer', fontSize: 13, border: `1.5px solid ${m === moyen ? cp : voile(cp, '30')}`, background: m === moyen ? voile(cp, '18') : 'transparent' }}>
              <input type="radio" name="spk-moyen" checked={m === moyen} onChange={() => setChoisi(m)} />{NOMS_MOYENS[m]}
            </label>
          ))}
        </fieldset>
      )}
      {!offerts.length && <p role="alert" style={{ color: '#f87171', fontSize: 13, lineHeight: 1.5 }}>Réservation en ligne impossible pour ces sièges. Contactez-nous.</p>}
      {erreur && <p role="alert" style={{ color: '#f87171', fontSize: 13, lineHeight: 1.5 }}>{erreur}</p>}
      <button type="submit" disabled={!sieges.length || envoi || !moyen}
        style={{ padding: 13, background: sieges.length ? cp : '#444', border: 'none', borderRadius: 10, color: config.couleurTexteBouton, fontSize: 15, fontWeight: 700, cursor: sieges.length ? 'pointer' : 'not-allowed', fontFamily: 'inherit' }}>
        {envoi ? (enLigne ? '⏳ Ouverture du paiement...' : '⏳ Réservation en cours...') : enLigne ? `💳 Payer ${sieges.length} siège(s)` : `🎫 Confirmer ${sieges.length} siège(s)`}
      </button>
      <p style={{ fontSize: 11, color: voile(ct, '77'), textAlign: 'center' }}>
        {total === 0 ? '' : enLigne ? `${config.mentionPaiementLigne}${moyens.taxes ? ' Les taxes s’ajoutent à la page de paiement.' : ''}` : config.mentionPaiement}{courrielActif ? ' Votre billet sera aussi envoyé par courriel.' : ''}
      </p>
    </form>
  );
}

// ─── RETROUVER MON BILLET ─────────────────────────────────────────────────────

function RetrouverBillet({ config, siteId, courrielActif, memorises, onOuvrir, onOublier }: {
  config: ConfigSpectacle; siteId?: number | string; courrielActif: boolean; memorises: Billet[];
  onOuvrir: (b: Billet) => void; onOublier: () => void;
}) {
  const [form, setForm] = useState({ courriel: '', date: '', code: '' });
  const [resultats, setResultats] = useState<Billet[]>([]);
  const [message, setMessage] = useState<{ ok: boolean; texte: string } | null>(null);
  const [attente, setAttente] = useState(false);
  const cp = config.couleurPrincipale;
  const ct = config.couleurTexte;

  const agir = async (action: () => Promise<void>) => {
    if (!siteId) { setMessage({ ok: false, texte: 'Disponible sur le site publié.' }); return; }
    setAttente(true);
    setMessage(null);
    try { await action(); }
    catch (err) { setMessage({ ok: false, texte: err instanceof Error ? err.message : 'Une erreur est survenue.' }); }
    setAttente(false);
  };

  const chercher = (e: React.FormEvent) => {
    e.preventDefault();
    agir(async () => {
      setResultats([]);
      const data = await appel(`${API}/retrouver`, { site_id: siteId, ...form });
      setResultats(data.billets);
      if (data.billets.length === 1) onOuvrir(data.billets[0]);
    });
  };

  const recevoir = () => agir(async () => {
    const data = await appel(`${API}/envoyer-lien`, { site_id: siteId, courriel: form.courriel, date: form.date });
    setMessage({ ok: true, texte: data.message });
  });

  const ligne = (b: Billet) => (
    <button type="button" key={b.jeton} onClick={() => onOuvrir(b)}
      style={{ display: 'block', width: '100%', textAlign: 'left', padding: '10px 14px', marginTop: 8, borderRadius: 8, border: `1px solid ${voile(cp, '40')}`, background: voile(cp, '14'), color: ct, cursor: 'pointer', fontSize: 13, fontFamily: 'inherit', overflowWrap: 'anywhere' }}>
      🎫 <strong>{b.titre}</strong> — {dateLongue(b.date)} · {b.statut === 'annulee' ? 'annulée' : b.attente ? 'paiement à compléter' : b.sieges.map(s => `${s.rangee}${s.numero}`).join(', ')}
    </button>
  );

  return (
    <div style={{ maxWidth: 460, margin: '0 auto' }}>
      {memorises.length > 0 && (
        <div style={{ marginBottom: 24 }}>
          <p style={{ fontSize: 12, color: voile(ct, '88') }}>Billets enregistrés sur cet appareil</p>
          {memorises.map(ligne)}
          <button type="button" onClick={onOublier} style={{ marginTop: 8, background: 'transparent', border: 'none', color: cp, fontSize: 12, cursor: 'pointer', textDecoration: 'underline', fontFamily: 'inherit', padding: '6px 0' }}>Effacer de cet appareil</button>
        </div>
      )}
      <form onSubmit={chercher} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <Saisie config={config} label="Courriel *" required type="email" maxLength={160} value={form.courriel} onChange={e => setForm(f => ({ ...f, courriel: e.target.value }))} />
        <Saisie config={config} label="Date du spectacle *" required type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} />
        <Saisie config={config} label="Code secret (6 chiffres) *" required inputMode="numeric" pattern="\d{6}" maxLength={6} autoComplete="off" value={form.code} onChange={e => setForm(f => ({ ...f, code: e.target.value.replace(/\D/g, '') }))} />
        <button type="submit" disabled={attente} className="btn-or" style={{ width: '100%' }}>{attente ? '⏳ Recherche...' : 'Retrouver mon billet'}</button>
      </form>
      {courrielActif && (
        <button type="button" onClick={recevoir} disabled={attente || !form.courriel || !form.date}
          style={{ width: '100%', marginTop: 10, padding: 10, background: 'transparent', border: `1px solid ${voile(cp, '40')}`, borderRadius: 8, color: cp, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit', opacity: form.courriel && form.date ? 1 : 0.55 }}>
          ✉️ Code oublié ? Recevoir mon lien par courriel
        </button>
      )}
      {!courrielActif && <p style={{ fontSize: 12, color: voile(ct, '77'), textAlign: 'center', marginTop: 12 }}>Code oublié ? Contactez-nous.</p>}
      {message && <p role="status" style={{ fontSize: 13, textAlign: 'center', marginTop: 12, color: message.ok ? cp : '#f87171' }}>{message.texte}</p>}
      {resultats.length > 1 && resultats.map(ligne)}
    </div>
  );
}

// ─── COMPOSANT PRINCIPAL ──────────────────────────────────────────────────────

interface Props {
  config?: any;                 // sites.config au complet (ou { spectacle })
  isPreviewMobile?: boolean;
  siteId?: number | string;
  vendeurId?: number | string;
  abonnementActive?: boolean;
  pubActive?: boolean;
}

export default function TemplateSpectacle({ config: configSite, isPreviewMobile = false, siteId, vendeurId, abonnementActive, pubActive }: Props) {
  const config: ConfigSpectacle = completerSpectacle(lireConfigSpectacle(configSite));
  const { racine, largeur } = useLargeur();
  const mobile = isPreviewMobile || largeur <= 768;
  const vid = Number(vendeurId || 0);
  const cacherBadge = useCacherBadge(vid || undefined);
  const police = getPoliceCSS(config.police);
  const cp = config.couleurPrincipale;
  const cs = config.couleurSecondaire;
  const cf = config.couleurFond;
  const ct = config.couleurTexte;
  const surCs = texteSur(cs);

  const maintenant = Date.now();
  const aVenir = config.representations
    .filter(r => r.actif && config.salles.some(s => s.id === r.salleId) && (momentDe(r.date, r.heure || '23:59')?.getTime() ?? 0) > maintenant)
    .sort((a, b) => `${a.date} ${a.heure}`.localeCompare(`${b.date} ${b.heure}`));

  const [repId, setRepId] = useState('');
  const rep: Representation | undefined = aVenir.find(r => r.id === repId) || aVenir[0];
  const salle = config.salles.find(s => s.id === rep?.salleId);

  const [ouvertes, setOuvertes] = useState<string[] | null>(null);
  const [courrielActif, setCourrielActif] = useState(false);
  const [moyens, setMoyens] = useState<Moyens>({ sur_place: true, stripe: false, paypal: false });
  const [paiement, setPaiement] = useState(false);
  const [occupes, setOccupes] = useState<Set<string>>(new Set());
  const [selection, setSelection] = useState<string[]>([]);
  const [showFormulaire, setShowFormulaire] = useState(false);
  const [confirmation, setConfirmation] = useState('');
  const [billet, setBillet] = useState<{ b: Billet; message?: string } | null>(null);
  const [memorises, setMemorises] = useState<Billet[]>([]);
  const [menu, setMenu] = useState(false);
  const [rafraichir, setRafraichir] = useState(0);
  const [annulation, setAnnulation] = useState<'' | 'confirmer' | 'envoi'>('');
  const [erreurBillet, setErreurBillet] = useState('');

  useEffect(() => {
    if (!siteId) return;
    appel(`${API}/public/${siteId}`)
      .then(d => { setOuvertes(d.ouvertes || []); setCourrielActif(!!d.courriel_actif); if (d.moyens) setMoyens(d.moyens); })
      .catch(() => setOuvertes([]));
  }, [siteId]);

  useEffect(() => {
    setOccupes(new Set());
    if (!siteId || !rep) return;
    let annule = false;
    const charger = () => appel(`${API}/public/${siteId}/places/${encodeURIComponent(rep.id)}`)
      .then(d => {
        if (annule) return;
        const pris = new Set<string>((d.occupes || []).map((p: any) => cleSiege(p.rangee, p.numero)));
        setOccupes(pris);
        setSelection(s => s.filter(c => !pris.has(c)));
      })
      .catch(() => {});
    charger();
    const id = setInterval(charger, 30000);
    return () => { annule = true; clearInterval(id); };
  }, [siteId, rep?.id, rafraichir]);

  // Lien privé « ?billet=… » et billets mémorisés sur l'appareil
  useEffect(() => {
    if (!siteId) return;
    const params = new URLSearchParams(window.location.search);
    const jeton = params.get('billet');
    const retour = params.get('paiement');
    if (jeton && /^[a-f0-9]{48}$/.test(jeton)) {
      const lire = (message?: string) => appel(`${API}/billet/${jeton}`).then(d => setBillet({ b: d.billet, message: d.billet.attente ? message : undefined })).catch(() => {});
      if (retour === 'stripe' || retour === 'paypal') verifier(jeton);
      else lire(retour === 'annule' ? 'Le paiement n’a pas été complété. Vos sièges sont encore retenus pour quelques minutes.' : undefined);
      if (retour) nettoyerAdresse(false);
    }
    Promise.all(lireMemoire(siteId).map(j => appel(`${API}/billet/${j}`).then(d => d.billet as Billet).catch(() => null)))
      .then(l => setMemorises(l.filter((x): x is Billet => !!x)));
  }, [siteId]);

  function nettoyerAdresse(toutEnlever: boolean) {
    const url = new URL(window.location.href);
    if (!url.searchParams.has('billet')) return;
    ['paiement', 'token', 'PayerID', ...(toutEnlever ? ['billet'] : [])].forEach(p => url.searchParams.delete(p));
    window.history.replaceState(null, '', url.toString());
  }

  // Le serveur demande à Stripe / PayPal si le paiement est bien fait
  async function verifier(jeton: string) {
    setPaiement(true);
    setErreurBillet('');
    try {
      const d = await appel(`${API}/billet/${jeton}/verifier`, {});
      const b: Billet = d.billet;
      const message = b.statut === 'annulee' ? undefined
        : b.paye ? `Paiement reçu. ${config.messageConfirmation}`
        : d.etat === 'en_traitement' ? 'Votre paiement est en traitement. Vos sièges restent retenus.'
        : d.etat === 'refusee' ? 'Le paiement a été refusé. Essayez un autre moyen.'
        : 'Le paiement n’est pas encore confirmé.';
      setBillet({ b, message });
      setMemorises(l => l.map(x => (x.jeton === b.jeton ? b : x)));
      setRafraichir(n => n + 1);
    } catch (err) {
      const d = await appel(`${API}/billet/${jeton}`).catch(() => null);
      if (d) setBillet({ b: d.billet });
      setErreurBillet(err instanceof Error ? err.message : 'Une erreur est survenue.');
    }
    setPaiement(false);
  }

  const payer = async (moyen: 'stripe' | 'paypal') => {
    if (!billet) return;
    setPaiement(true);
    setErreurBillet('');
    try {
      const d = await appel(`${API}/billet/${billet.b.jeton}/payer`, { moyen });
      window.location.assign(d.redirection);
    } catch (err) {
      setErreurBillet(err instanceof Error ? err.message : 'Une erreur est survenue.');
      setPaiement(false);
    }
  };

  // Retour avec le bouton « précédent » du navigateur : réactiver les boutons
  useEffect(() => {
    const revenu = (e: PageTransitionEvent) => { if (e.persisted) window.location.reload(); };
    window.addEventListener('pageshow', revenu);
    return () => window.removeEventListener('pageshow', revenu);
  }, []);

  const partirPayer = (b: Billet, souvenir: boolean, adresse: string) => {
    if (siteId && souvenir) ecrireMemoire(siteId, [...lireMemoire(siteId).filter(j => j !== b.jeton), b.jeton]);
    window.location.assign(adresse);
  };

  const choisirRep = (id: string) => {
    setRepId(id);
    setSelection([]);
    setShowFormulaire(false);
    setConfirmation('');
  };

  const basculer = (cle: string) => {
    setConfirmation('');
    setSelection(s => (s.includes(cle) ? s.filter(x => x !== cle) : s.length >= config.maxSiegesParSelection ? s : [...s, cle]));
  };

  const sieges = selection.map(c => { const [rangee, numero] = c.split('|'); return { rangee, numero: Number(numero) }; });
  const prixSelection = sieges.map(s => {
    const zone = salle?.rangees.find(r => r.label === s.rangee)?.zone || '';
    return lirePrix(rep?.prix?.[zone]);
  });
  const total = sieges.length && prixSelection.every(p => p !== null) ? prixSelection.reduce((t: number, p) => t + (p as number), 0) : null;
  const ouverte = !!rep && !!siteId && !!ouvertes?.includes(rep.id);

  const reserve = (b: Billet, souvenir: boolean, courrielEnvoye: boolean) => {
    if (siteId && souvenir) {
      ecrireMemoire(siteId, [...lireMemoire(siteId).filter(j => j !== b.jeton), b.jeton]);
      setMemorises(l => [...l, b]);
    }
    setSelection([]);
    setShowFormulaire(false);
    setConfirmation(config.messageConfirmation);
    setRafraichir(n => n + 1);
    setBillet({ b, message: `${config.messageConfirmation}${courrielEnvoye ? ' Il vous a aussi été envoyé par courriel.' : ''}` });
  };

  const oublier = () => {
    if (siteId) ecrireMemoire(siteId, []);
    setMemorises([]);
  };

  const fermerBillet = () => {
    setBillet(null);
    setAnnulation('');
    setErreurBillet('');
    nettoyerAdresse(true);
  };

  const annulerBillet = async () => {
    if (!billet) return;
    if (annulation !== 'confirmer') { setAnnulation('confirmer'); return; }
    setAnnulation('envoi');
    try {
      const d = await appel(`${API}/billet/${billet.b.jeton}/annuler`, {});
      setBillet({ b: d.billet });
      setMemorises(l => l.map(x => (x.jeton === d.billet.jeton ? d.billet : x)));
      setRafraichir(n => n + 1);
    } catch (err) {
      setErreurBillet(err instanceof Error ? err.message : 'Une erreur est survenue.');
    }
    setAnnulation('');
  };

  const aller = (id: string) => {
    setMenu(false);
    racine.current?.querySelector(`[data-ancre="${id}"]`)?.scrollIntoView({ behavior: 'smooth' });
  };

  const premiere = momentDe(rep?.date || '', rep?.heure || '00:00')?.getTime() ?? 0;
  const temps = useCompteur(premiere);

  const photo = rep?.photoEvenement ?? '';
  const artiste = rep?.artiste || '';
  const quand = rep ? `${dateLongue(rep.date)}${rep.heure ? ` à ${heureCourte(rep.heure)}` : ''}` : '';
  const lieu = rep?.lieu || salle?.nom || '';

  const liens: [string, string][] = [
    ...(config.evenementActif && rep ? [['evenement', config.menuEvenement] as [string, string]] : []),
    ['plan', config.menuPlan],
    ['billets', config.menuBillets],
    ...(config.contactActif ? [['contact', config.contactSurtitre] as [string, string]] : []),
  ];

  const surtitre = (texte: string) => <p style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.16em', textTransform: 'uppercase', color: cp, marginBottom: 12 }}>{texte}</p>;
  const titre = (texte: string) => <h2 style={{ fontSize: 'clamp(22px, 3.5vw, 36px)', fontWeight: 700, color: ct, marginBottom: 8 }}>{texte}</h2>;
  const trait = <div style={{ width: 48, height: 3, background: cp, borderRadius: 2, margin: '0 auto 16px' }} />;
  const marge = mobile ? '56px 16px' : '80px 24px';

  const champsContact: ChampFormulaire[] = [
    { id: 'nom', type: 'text', label: 'Nom', placeholder: 'Votre nom', requis: true },
    { id: 'email', type: 'email', label: 'Courriel', placeholder: 'votre@courriel.ca', requis: true },
    { id: 'telephone', type: 'tel', label: 'Téléphone', largeurPleine: true },
    { id: 'message', type: 'textarea', label: 'Message', requis: true, largeurPleine: true },
  ];
  const themeAddon = { primary: cp, bg: cf, cardBg: voile(cs, '99'), border: voile(cp, '30'), text: ct, textDim: voile(ct, '99'), fontTitre: police, fontTexte: police };

  return (
    <div ref={racine} className="spk" style={{ fontFamily: police, background: cf, color: ct, minHeight: '100vh', overflowX: 'hidden', position: 'relative' }}>
      <link rel="stylesheet" href={getGoogleFonts(config.police)} />
      <style>{`
        :where(.spk) *, :where(.spk) *::before, :where(.spk) *::after { margin: 0; padding: 0; box-sizing: border-box; }
        .spk [data-ancre] { scroll-margin-top: 60px; }
        .spk .nav-link { transition: color 0.2s; background: none; border: none; cursor: pointer; font-family: inherit; }
        .spk .nav-link:hover { color: ${cp} !important; }
        .spk .btn-or {
          background: linear-gradient(135deg, ${cp}, ${voile(cp, 'cc')});
          color: ${config.couleurTexteBouton}; border: none; padding: 13px 32px; font-family: inherit;
          border-radius: 6px; font-size: 15px; font-weight: 700;
          cursor: pointer; text-decoration: none; display: inline-block;
          transition: transform 0.2s, box-shadow 0.2s;
          box-shadow: 0 4px 20px ${voile(cp, '44')};
        }
        .spk .btn-or:hover { transform: translateY(-2px); box-shadow: 0 8px 28px ${voile(cp, '66')}; }
        .spk .spk-siege:not(:disabled):hover { transform: scale(1.2) !important; }
        @keyframes spkBounce { 0%,100%{transform:translateX(-50%) translateY(0)}50%{transform:translateX(-50%) translateY(8px)} }
        .spk .spk-defile::-webkit-scrollbar { height: 6px; }
        .spk .spk-defile::-webkit-scrollbar-thumb { background: ${voile(cp, '60')}; border-radius: 3px; }
      `}</style>

      {/* NAV */}
      <nav style={{ position: siteId ? 'fixed' : 'sticky', top: 0, left: 0, right: 0, zIndex: 200, background: voile(cf, 'ee'), backdropFilter: 'blur(14px)', borderBottom: `1px solid ${voile(cp, '22')}` }}>
        <div style={{ maxWidth: 1100, margin: '0 auto', padding: mobile ? '0 16px' : '0 24px', height: 60, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <span style={{ fontSize: 18, fontWeight: 700, color: ct, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {config.logoUrl ? <img src={config.logoUrl} alt={config.nomEntreprise} style={{ height: 34, objectFit: 'contain', verticalAlign: 'middle' }} /> : config.nomEntreprise}
          </span>
          {mobile ? (
            <button type="button" aria-label="Menu" aria-expanded={menu} onClick={() => setMenu(m => !m)} style={{ background: 'none', border: 'none', color: ct, fontSize: 24, cursor: 'pointer', padding: 8, flexShrink: 0 }}>{menu ? '✕' : '☰'}</button>
          ) : (
            <div style={{ display: 'flex', gap: 24, alignItems: 'center', flexShrink: 0 }}>
              {liens.map(([id, nom]) => <button type="button" key={id} className="nav-link" onClick={() => aller(id)} style={{ color: ct, fontSize: 14, fontWeight: 500 }}>{nom}</button>)}
              <button type="button" className="btn-or" onClick={() => aller('plan')} style={{ padding: '8px 20px', fontSize: 13 }}>{config.menuBouton}</button>
            </div>
          )}
        </div>
        {mobile && menu && (
          <div style={{ background: cf, borderTop: `1px solid ${voile(cp, '22')}`, padding: '8px 16px 16px' }}>
            {liens.map(([id, nom]) => <button type="button" key={id} className="nav-link" onClick={() => aller(id)} style={{ display: 'block', width: '100%', textAlign: 'left', padding: '13px 0', color: ct, fontSize: 15 }}>{nom}</button>)}
            <button type="button" className="btn-or" onClick={() => aller('plan')} style={{ width: '100%', marginTop: 8 }}>{config.menuBouton}</button>
          </div>
        )}
      </nav>

      {/* HERO */}
      <section style={{ minHeight: siteId ? '100vh' : 560, backgroundImage: config.photoHeroUrl ? `url("${config.photoHeroUrl}")` : undefined, backgroundColor: cs, backgroundSize: 'cover', backgroundPosition: 'center', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
        <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(180deg, ${voile(cs, 'bb')} 0%, ${voile(cs, 'ee')} 100%)` }} />
        <div style={{ position: 'relative', zIndex: 2, maxWidth: 700, padding: '80px 24px', minWidth: 0 }}>
          <p style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.2em', textTransform: 'uppercase', color: cp, marginBottom: 16 }}>{config.heroSurtitre}</p>
          <h1 style={{ fontSize: 'clamp(36px, 7vw, 72px)', fontWeight: 700, color: surCs, lineHeight: 1.08, marginBottom: 12, overflowWrap: 'anywhere' }}>{config.nomEntreprise}</h1>
          {artiste && <p style={{ fontSize: 'clamp(16px, 2.5vw, 22px)', color: cp, fontWeight: 600, marginBottom: 8 }}>{artiste}</p>}
          <p style={{ fontSize: 14, color: voile(surCs === '#fff' ? '#ffffff' : '#111111', 'a6'), marginBottom: 36 }}>
            {rep ? <><span style={{ textTransform: 'capitalize' }}>📅 {quand}</span>{lieu && <> &nbsp;|&nbsp; 📍 {lieu}</>}</> : config.messageAucune}
          </p>
          <button type="button" className="btn-or" onClick={() => aller('plan')} style={{ fontSize: 16, padding: '14px 40px' }}>{config.heroBouton}</button>
        </div>
        <div style={{ position: 'absolute', bottom: 32, left: '50%', color: voile(surCs === '#fff' ? '#ffffff' : '#111111', '66'), fontSize: 20, animation: 'spkBounce 2s infinite' }}>↓</div>
      </section>

      {/* PROGRAMMATION (seulement s'il y a au moins deux représentations) */}
      {aVenir.length > 1 && (
        <section style={{ padding: mobile ? '40px 16px' : '56px 24px', background: cf }}>
          <div style={{ maxWidth: 1000, margin: '0 auto', textAlign: 'center' }}>
            {surtitre(config.programmeSurtitre)}
            {titre(config.programmeTitre)}
            {trait}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 12, textAlign: 'left' }}>
              {aVenir.map(r => {
                const actif = r.id === rep?.id;
                return (
                  <button type="button" key={r.id} aria-pressed={actif} onClick={() => choisirRep(r.id)}
                    style={{ padding: 16, borderRadius: 12, border: `2px solid ${actif ? cp : voile(cp, '30')}`, background: actif ? voile(cp, '22') : voile(cs, '66'), color: ct, cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left', minWidth: 0, overflowWrap: 'anywhere' }}>
                    <div style={{ fontSize: 12, color: cp, fontWeight: 700, textTransform: 'capitalize' }}>{dateLongue(r.date)}</div>
                    <div style={{ fontSize: 12, color: voile(ct, '99'), marginTop: 2 }}>{heureCourte(r.heure)}</div>
                    <div style={{ fontSize: 16, fontWeight: 700, marginTop: 8 }}>{r.artiste}</div>
                    <div style={{ fontSize: 12, color: voile(ct, '88'), marginTop: 4 }}>📍 {r.lieu || config.salles.find(s => s.id === r.salleId)?.nom}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* COMPTEUR */}
      {config.compteurActif && rep && (
        <section style={{ padding: mobile ? '44px 16px' : '60px 24px', background: voile(cp, '12'), borderBottom: `1px solid ${voile(cp, '20')}` }}>
          <div style={{ maxWidth: 700, margin: '0 auto', textAlign: 'center' }}>
            <p style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.16em', textTransform: 'uppercase', color: cp, marginBottom: 20 }}>{config.compteurTitre}</p>
            <div style={{ display: 'flex', gap: mobile ? 8 : 24, justifyContent: 'center' }}>
              {[
                { v: temps.jours,    l: config.compteurJours },
                { v: temps.heures,   l: config.compteurHeures },
                { v: temps.minutes,  l: config.compteurMinutes },
                { v: temps.secondes, l: config.compteurSecondes },
              ].map((item, i) => (
                <div key={i} style={{ textAlign: 'center', background: voile(cs, '80'), borderRadius: 10, padding: mobile ? '12px 4px' : '18px 28px', border: `1px solid ${voile(cp, '30')}`, minWidth: mobile ? 0 : 80, flex: mobile ? 1 : undefined }}>
                  <div style={{ fontSize: mobile ? 28 : 44, fontWeight: 800, color: cp, fontVariantNumeric: 'tabular-nums', lineHeight: 1 }}>{String(item.v).padStart(2, '0')}</div>
                  <div style={{ fontSize: mobile ? 9 : 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: mobile ? 0 : '0.1em', color: voile(ct, '66'), marginTop: 6 }}>{item.l}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* L'ÉVÉNEMENT */}
      {config.evenementActif && rep && (
        <section data-ancre="evenement" style={{ padding: marge, background: cf }}>
          <div style={{ maxWidth: 900, margin: '0 auto', display: 'flex', flexDirection: mobile ? 'column' : 'row', gap: mobile ? 28 : 48, alignItems: 'center' }}>
            {photo && (
              <div style={{ flexShrink: 0, width: mobile ? '100%' : 380 }}>
                <img src={photo} alt={artiste || 'événement'} style={{ width: '100%', height: 280, objectFit: 'cover', borderRadius: 12, boxShadow: `0 20px 60px ${voile(cs, '40')}`, display: 'block' }} />
              </div>
            )}
            <div style={{ minWidth: 0, width: mobile ? '100%' : undefined }}>
              {surtitre(config.aproposSurtitre)}
              <h2 style={{ fontSize: 'clamp(22px, 3.5vw, 36px)', fontWeight: 700, color: ct, marginBottom: 16 }}>{artiste}</h2>
              <div style={{ width: 48, height: 3, background: cp, borderRadius: 2, marginBottom: 20 }} />
              <p style={{ fontSize: 15, color: voile(ct, '88'), lineHeight: 1.75, marginBottom: 24, whiteSpace: 'pre-line' }}>{rep.descriptionEvenement}</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {[
                  { icone: '📅', label: config.labelDate, val: quand },
                  { icone: '📍', label: config.labelLieu, val: [lieu, config.ville].filter(Boolean).join(', ') },
                  { icone: '⏱',  label: config.labelDuree, val: rep.duree },
                ].filter(i => i.val).map((item, i) => (
                  <div key={i} style={{ display: 'flex', gap: 12, alignItems: 'center', fontSize: 14 }}>
                    <span style={{ fontSize: 18, flexShrink: 0 }}>{item.icone}</span>
                    <span style={{ color: voile(ct, '66'), minWidth: 50 }}>{item.label} :</span>
                    <span style={{ fontWeight: 600, color: ct, minWidth: 0 }}>{item.val}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* PLAN DE SALLE */}
      <section data-ancre="plan" style={{ padding: marge, background: cs, color: ct }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: mobile ? 28 : 48 }}>
            {surtitre(config.planSurtitre)}
            {titre(config.planTitre)}
            {trait}
            {rep && salle ? (
              <>
                <p style={{ fontSize: 14, color: voile(ct, '88') }}>{config.planAide} (max {config.maxSiegesParSelection}).</p>
                <p style={{ fontSize: 14, color: cp, fontWeight: 700, marginTop: 8 }}>{rep.artiste} — {quand} · {salle.nom}</p>
                {Object.values(rep.prix || {}).some(p => lirePrix(p) !== null) && (
                  <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap', marginTop: 10, fontSize: 13 }}>
                    {zonesDe(salle).map(z => {
                      const p = lirePrix(rep.prix?.[z.zone]);
                      return p === null ? null : <span key={z.zone} style={{ color: ct }}><span style={{ color: z.couleur }}>●</span> {z.zone} : <strong>{argent(p)}</strong></span>;
                    })}
                  </div>
                )}
              </>
            ) : <p style={{ fontSize: 15, color: voile(ct, '99') }}>{config.messageAucune}</p>}
          </div>

          {rep && salle && (
            <div style={{ display: 'flex', gap: mobile ? 20 : 32, flexDirection: mobile || largeur < 960 ? 'column' : 'row', alignItems: 'stretch' }}>
              <div style={{ flex: 1, minWidth: 0, background: voile(cf, '22'), borderRadius: 16, padding: mobile ? 12 : 32, border: `1px solid ${voile(cp, '20')}` }}>
                {mobile && <p style={{ fontSize: 11, color: voile(ct, '77'), textAlign: 'center', marginBottom: 8 }}>← Glissez pour voir toute la salle →</p>}
                <PlanSalle config={config} salle={salle} occupes={occupes} selection={selection} onToggle={basculer} inactif={!siteId} />
              </div>

              <div style={{ width: mobile || largeur < 960 ? '100%' : 340, flexShrink: 0, background: voile(cf, '44'), borderRadius: 16, padding: mobile ? 18 : 24, border: `1px solid ${voile(cp, '20')}`, alignSelf: 'flex-start' }}>
                <h3 style={{ fontSize: 16, fontWeight: 700, color: ct, marginBottom: 20 }}>
                  {config.panneauTitre} {selection.length > 0 ? `(${selection.length} siège${selection.length > 1 ? 's' : ''})` : ''}
                </h3>
                {siteId && ouvertes && !ouverte && <p style={{ fontSize: 13, color: voile(ct, '99'), lineHeight: 1.6 }}>{config.messageBientot}</p>}
                {confirmation && selection.length === 0 && (
                  <div style={{ textAlign: 'center', padding: '8px 0 16px' }}>
                    <div style={{ fontSize: 44, marginBottom: 8 }}>🎭</div>
                    <p style={{ fontSize: 18, fontWeight: 800, color: cp, marginBottom: 8 }}>{config.succesTitre}</p>
                    <p style={{ fontSize: 13, color: voile(ct, '99'), lineHeight: 1.6 }}>{confirmation}</p>
                  </div>
                )}
                {!confirmation && selection.length === 0 && (!siteId || ouverte) && (
                  <p style={{ fontSize: 13, color: voile(ct, '77'), lineHeight: 1.6 }}>{config.panneauAide}</p>
                )}
                {selection.length > 0 && (
                  <div style={{ background: voile(cp, '20'), border: `1px solid ${voile(cp, '40')}`, borderRadius: 8, padding: '10px 14px', marginBottom: 16, fontSize: 13, color: cp, fontWeight: 700 }}>
                    🎫 {sieges.map(s => `${s.rangee}${s.numero}`).join(', ')}
                    {total !== null && <div style={{ marginTop: 4 }}>Total : {argent(total)}</div>}
                  </div>
                )}
                {selection.length > 0 && !showFormulaire && ouverte && (
                  <>
                    <button type="button" onClick={() => setShowFormulaire(true)} className="btn-or" style={{ width: '100%', padding: 12 }}>{config.boutonContinuer}</button>
                    <button type="button" onClick={() => setSelection([])} style={{ width: '100%', marginTop: 8, padding: 9, background: 'transparent', border: `1px solid ${voile(cp, '40')}`, borderRadius: 8, color: cp, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit' }}>{config.boutonEffacer}</button>
                  </>
                )}
                {selection.length > 0 && showFormulaire && ouverte && siteId && (
                  <>
                    <FormulaireReservation config={config} siteId={siteId} rep={rep} sieges={sieges} total={total} moyens={moyens} courrielActif={courrielActif} onReserve={reserve} onPayer={partirPayer} onEchec={() => setRafraichir(n => n + 1)} />
                    <button type="button" onClick={() => setShowFormulaire(false)} style={{ width: '100%', marginTop: 8, padding: 8, background: 'transparent', border: `1px solid ${voile(cp, '30')}`, borderRadius: 8, color: voile(ct, '88'), fontSize: 12, cursor: 'pointer', fontFamily: 'inherit' }}>← Modifier la sélection</button>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* MES BILLETS */}
      <section data-ancre="billets" style={{ padding: marge, background: cf, borderTop: `1px solid ${voile(cp, '20')}` }}>
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          {surtitre(config.billetsSurtitre)}
          {titre(config.billetsTitre)}
          {trait}
          <p style={{ fontSize: 14, color: voile(ct, '88'), maxWidth: 460, margin: '0 auto', lineHeight: 1.6 }}>{config.billetsAide}</p>
        </div>
        <RetrouverBillet config={config} siteId={siteId} courrielActif={courrielActif} memorises={memorises} onOuvrir={b => setBillet({ b })} onOublier={oublier} />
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
        <section data-ancre="contact" style={{ padding: mobile ? '44px 16px' : '60px 24px', background: cf, borderTop: `1px solid ${voile(cp, '20')}` }}>
          <div style={{ maxWidth: 600, margin: '0 auto', textAlign: 'center' }}>
            <p style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.16em', textTransform: 'uppercase', color: cp, marginBottom: 16 }}>{config.contactSurtitre}</p>
            <h2 style={{ fontSize: 26, fontWeight: 700, color: ct, marginBottom: 20 }}>{config.contactTitre}</h2>
            <div style={{ display: 'flex', gap: 20, justifyContent: 'center', flexWrap: 'wrap' }}>
              {config.adresse && <p style={{ color: voile(ct, '77'), fontSize: 14 }}>📍 {config.adresse}, {config.ville}</p>}
              {config.telephone && <a href={`tel:${config.telephone.replace(/[^+\d]/g, '')}`} style={{ color: voile(ct, '77'), fontSize: 14, textDecoration: 'none' }}>📞 {config.telephone}</a>}
              {config.email && <a href={`mailto:${config.email}`} style={{ color: cp, fontSize: 14, textDecoration: 'none', fontWeight: 600, overflowWrap: 'anywhere' }}>✉️ {config.email}</a>}
            </div>
            {config.formulaireActif && !!vid && (
              <div style={{ marginTop: 32, textAlign: 'left' }}>
                <AddonContactVitrine
                  isMobile={mobile}
                  theme={{ primary: cp, primaryText: config.couleurTexteBouton, bg: cf, text: ct, textDim: voile(ct, '99'), border: voile(cp, '30'), fontTitre: police, fontTexte: police }}
                  data={{
                    titre: config.formulaireTitre, champs: champsContact, boutonTexte: config.formulaireBouton,
                    messageSuccesTitre: config.formulaireSuccesTitre, messageSuccesTexte: config.formulaireSuccesTexte,
                    endpoint: '/api/vitrines-contact', vendeurId: vid, templateId: 'reservation-spectacle',
                  }}
                />
              </div>
            )}
          </div>
        </section>
      )}

      <footer style={{ padding: 20, background: cs, borderTop: `1px solid ${voile(cp, '15')}`, textAlign: 'center' }}>
        {!!vid && (
          <div style={{ maxWidth: 900, margin: '0 auto 16px' }}>
            <BoutiqueInfolettre gestionnaireId={vid} couleur={cp}
              theme={{ titre: ct, doux: voile(ct, '99'), bord: 'transparent', champFond: cf, champBord: voile(cp, '40'), champTexte: ct, boutonTexte: config.couleurTexteBouton }} />
          </div>
        )}
        <p style={{ fontSize: 12, color: voile(surCs === '#fff' ? '#ffffff' : '#111111', '40') }}>
          {config.nomEntreprise}
          {!cacherBadge && <> — Propulsé par <a href="https://e-vendstudio.ca" target="_blank" rel="noopener noreferrer" style={{ color: cp, textDecoration: 'none' }}>e-Vend Studio</a></>}
        </p>
        {!!vid && (
          <div style={{ fontSize: 12, color: voile(surCs === '#fff' ? '#ffffff' : '#111111', '8c'), marginTop: 10 }}>
            <PolitiquesVitrine gestionnaireId={vid} toujours={[{ slug: 'confidentialite', nom: 'Politique de confidentialité' }]} />
          </div>
        )}
      </footer>

      {billet && (
        <BilletSpectacle
          billet={billet.b} nomSalle={config.nomEntreprise} logoUrl={config.logoUrl}
          adresse={[config.adresse, config.ville, config.telephone].filter(Boolean).join(' · ')}
          lien={adresseBillet(billet.b.jeton)} message={billet.message} onFermer={fermerBillet}
        >
          {billet.b.attente && billet.b.statut !== 'annulee' && (
            <>
              {(['stripe', 'paypal'] as const).filter(m => moyens[m]).map(m => (
                <button key={m} type="button" disabled={paiement} onClick={() => payer(m)}
                  style={{ flex: '1 1 150px', padding: '11px 16px', borderRadius: 8, border: 'none', background: cp, color: config.couleurTexteBouton, fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>
                  {m === 'stripe' ? '💳 Payer par carte' : '🅿️ Payer par PayPal'}
                </button>
              ))}
              <button type="button" disabled={paiement} onClick={() => verifier(billet.b.jeton)}
                style={{ flex: '1 1 150px', padding: '11px 16px', borderRadius: 8, border: '1.5px solid #d1d5db', background: '#fff', color: '#1a1a1a', fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>
                {paiement ? '⏳ Un instant...' : '↻ Vérifier le paiement'}
              </button>
            </>
          )}
          {billet.b.annulable && (
            <button type="button" onClick={annulerBillet} disabled={annulation === 'envoi'}
              style={{ flex: '1 1 150px', padding: '11px 16px', borderRadius: 8, border: '1.5px solid #fca5a5', background: annulation === 'confirmer' ? '#dc2626' : '#fff', color: annulation === 'confirmer' ? '#fff' : '#dc2626', fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>
              {annulation === 'confirmer' ? 'Confirmer l’annulation' : billet.b.attente ? 'Annuler et libérer mes sièges' : 'Annuler ma réservation'}
            </button>
          )}
          {erreurBillet && <p role="alert" style={{ color: '#fecaca', fontSize: 13, width: '100%' }}>{erreurBillet}</p>}
        </BilletSpectacle>
      )}
    </div>
  );
}