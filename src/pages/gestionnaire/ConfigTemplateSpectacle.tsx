// CHEMIN : src/pages/gestionnaire/ConfigTemplateSpectacle.tsx
// e-Vend Studio — Page config du template « Spectacle & Billets » (reservation-spectacle)
// Le contenu est enregistré dans config.spectacle du site (les anciens réglages « à plat » sont repris au chargement).

import TemplateSpectacle, { CONFIG_SPECTACLE_DEFAUT, completerSpectacle, lireConfigSpectacle } from '../../templates/TemplateSpectacle';
import type { ConfigSpectacle, ConfigRangee, Salle, Representation } from '../../templates/TemplateSpectacle';
import { dateLongue, momentDe, nbSieges, zonesDe } from '../../templates/spectacleCommun';
import CadreEditeurVitrine, { Champ, ChampPhoto, Liste, Titre, styleBouton, styleChamp } from './CadreEditeurVitrine';
import type { OutilsPhoto } from './CadreEditeurVitrine';

const ONGLETS = [
  { id: 'identite', nom: '🏠 Identité' },
  { id: 'salles', nom: '🗺️ Salles' },
  { id: 'representations', nom: '🎭 Représentations' },
  { id: 'paiement', nom: '💳 Paiement' },
  { id: 'apparence', nom: '🎨 Style' },
  { id: 'sections', nom: '📐 Sections' },
  { id: 'textes', nom: '🔤 Textes' },
  { id: 'contact', nom: '📲 Contact' },
];

const PALETTES = [
  { nom: 'Doré',     cp: '#c9a96e', cs: '#0d0d0d', cf: '#0d0d0d', ct: '#f0f0f0' },
  { nom: 'Rubis',    cp: '#dc2626', cs: '#0a0a0a', cf: '#0a0a0a', ct: '#f5f5f5' },
  { nom: 'Saphir',   cp: '#3b82f6', cs: '#050d1a', cf: '#050d1a', ct: '#e8f0ff' },
  { nom: 'Émeraude', cp: '#10b981', cs: '#021a10', cf: '#021a10', ct: '#e0fff0' },
  { nom: 'Violet',   cp: '#8b5cf6', cs: '#0d0520', cf: '#0d0520', ct: '#f0ebff' },
  { nom: 'Blanc',    cp: '#c9a96e', cs: '#f8f8f8', cf: '#ffffff', ct: '#1a1a1a' },
];

const COULEURS: [keyof ConfigSpectacle, string][] = [
  ['couleurPrincipale', 'Couleur principale (boutons, sièges sélectionnés)'], ['couleurSecondaire', 'Couleur secondaire (accueil, plan, bas de page)'],
  ['couleurFond', 'Couleur de fond'], ['couleurTexte', 'Couleur du texte'], ['couleurTexteBouton', 'Texte des boutons'], ['couleurReserve', 'Sièges réservés'],
];

const TYPES_NUM: [ConfigRangee['type_num'], string][] = [
  ['sequentiel', '1, 2, 3, 4… (de gauche à droite)'], ['impair_pair', 'Impairs à gauche, pairs à droite'],
  ['centre_ext', 'Centre → extérieur'], ['allee', 'Avec allée centrale (1 à N)'],
];

const SECTIONS: [keyof ConfigSpectacle, string][] = [
  ['compteurActif', 'Compte à rebours'], ['evenementActif', 'À propos du spectacle'], ['contactActif', 'Contact'],
  ['formulaireActif', 'Formulaire de contact (messagerie du tableau de bord)'],
  ['abonnementsActifs', 'Abonnements (si l’add-on est actif)'], ['partenairesActifs', 'Partenaires (si l’add-on Sponsors est actif)'],
];

const TEXTES: [string, [keyof ConfigSpectacle, string][]][] = [
  ['Menu et accueil', [['menuEvenement', 'Menu : événement'], ['menuPlan', 'Menu : plan'], ['menuBillets', 'Menu : billets'], ['menuBouton', 'Bouton du menu'], ['heroSurtitre', 'Petit texte de l’accueil'], ['heroBouton', 'Bouton de l’accueil']]],
  ['Programmation et compte à rebours', [['programmeSurtitre', 'Petit titre'], ['programmeTitre', 'Titre'], ['compteurTitre', 'Titre du compte à rebours'], ['compteurJours', 'Jours'], ['compteurHeures', 'Heures'], ['compteurMinutes', 'Minutes'], ['compteurSecondes', 'Secondes']]],
  ['À propos', [['aproposSurtitre', 'Petit titre'], ['labelDate', 'Date'], ['labelLieu', 'Lieu'], ['labelDuree', 'Durée']]],
  ['Plan et réservation', [['planSurtitre', 'Petit titre'], ['planTitre', 'Titre'], ['planAide', 'Consigne'], ['legendeSelection', 'Légende : sélectionné'], ['legendeReserve', 'Légende : réservé'], ['panneauTitre', 'Titre du panneau'], ['panneauAide', 'Aide du panneau'], ['boutonContinuer', 'Bouton continuer'], ['boutonEffacer', 'Bouton effacer'], ['mentionPaiement', 'Mention : paiement sur place'], ['mentionPaiementLigne', 'Mention : paiement en ligne'], ['succesTitre', 'Titre après réservation'], ['messageConfirmation', 'Message de confirmation'], ['messageAucune', 'Aucune représentation à venir'], ['messageBientot', 'Réservations pas encore ouvertes']]],
  ['Mes billets', [['billetsSurtitre', 'Petit titre'], ['billetsTitre', 'Titre'], ['billetsAide', 'Explication']]],
  ['Contact et add-ons', [['contactSurtitre', 'Petit titre (et menu)'], ['contactTitre', 'Titre'], ['formulaireTitre', 'Titre du formulaire'], ['formulaireBouton', 'Bouton du formulaire'], ['formulaireSuccesTitre', 'Message envoyé : titre'], ['formulaireSuccesTexte', 'Message envoyé : texte'], ['abonnementsSurtitre', 'Abonnements : petit titre'], ['abonnementsTitre', 'Abonnements : titre'], ['abonnementsAccent', 'Abonnements : mot en couleur'], ['partenairesTitre', 'Partenaires : titre']]],
];

const nouvelId = (prefixe: string) => `${prefixe}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
const sansChevrons = (v: string) => v.replace(/[<>|]/g, '');
const entre = (v: string, min: number, max: number) => Math.min(max, Math.max(min, parseInt(v, 10) || min));

const Etiquette = ({ nom, children }: { nom: string; children: React.ReactNode }) => (
  <label style={{ display: 'block', marginBottom: 10, minWidth: 0 }}>
    <span style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#333', marginBottom: 5 }}>{nom}</span>
    {children}
  </label>
);
const Avis = ({ children }: { children: React.ReactNode }) => (
  <p style={{ fontSize: 12, color: '#92400e', background: '#fef3c7', borderRadius: 8, padding: '9px 11px', lineHeight: 1.5 }}>{children}</p>
);

type Maj = <K extends keyof ConfigSpectacle>(champ: K, valeur: ConfigSpectacle[K]) => void;

function Rangees({ salle, maj }: { salle: Salle; maj: (m: Partial<Salle>) => void }) {
  const dernier = salle.rangees[salle.rangees.length - 1];
  const modifier = (i: number, m: Partial<ConfigRangee>) => maj({ rangees: salle.rangees.map((r, n) => (n === i ? { ...r, ...m } : r)) });
  const doublon = new Set(salle.rangees.map(r => r.label)).size !== salle.rangees.length;
  return (
    <>
      {doublon && <Avis>⚠️ Deux rangées portent le même nom. Donnez un nom différent à chaque rangée.</Avis>}
      {salle.rangees.map((r, i) => (
        <details key={i} style={{ background: '#fff', border: `1px solid ${r.couleur_zone}55`, borderRadius: 8, padding: '8px 10px', marginBottom: 6 }}>
          <summary style={{ cursor: 'pointer', fontSize: 13, fontWeight: 600 }}>
            <span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 3, background: r.couleur_zone, marginRight: 6 }} />
            Rangée {r.label} — {r.nb_sieges} sièges — {r.zone}
          </summary>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 10 }}>
            <Etiquette nom="Nom de la rangée"><input style={styleChamp} maxLength={6} value={r.label} onChange={e => modifier(i, { label: sansChevrons(e.target.value) })} /></Etiquette>
            <Etiquette nom="Nombre de sièges"><input style={styleChamp} type="number" min={1} max={60} value={r.nb_sieges} onChange={e => modifier(i, { nb_sieges: entre(e.target.value, 1, 60) })} /></Etiquette>
            <Etiquette nom="Zone / catégorie"><input style={styleChamp} maxLength={30} value={r.zone} onChange={e => modifier(i, { zone: sansChevrons(e.target.value) })} /></Etiquette>
            <Etiquette nom="Couleur de la zone"><input type="color" value={r.couleur_zone} onChange={e => modifier(i, { couleur_zone: e.target.value })} style={{ width: 56, height: 36 }} /></Etiquette>
          </div>
          <Etiquette nom="Numérotation">
            <select style={styleChamp} value={r.type_num} onChange={e => modifier(i, { type_num: e.target.value as ConfigRangee['type_num'] })}>
              {TYPES_NUM.map(([v, n]) => <option key={v} value={v}>{n}</option>)}
            </select>
          </Etiquette>
          {(r.type_num === 'sequentiel' || r.type_num === 'allee') && (
            <Etiquette nom="Premier numéro"><input style={styleChamp} type="number" min={1} max={999} value={r.debut_numero} onChange={e => modifier(i, { debut_numero: entre(e.target.value, 1, 999) })} /></Etiquette>
          )}
          <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 12, marginBottom: 10 }}>
            <input type="checkbox" checked={r.allee_centrale} onChange={e => modifier(i, { allee_centrale: e.target.checked })} />
            Allée centrale (divise la rangée en 2)
          </label>
          <button type="button" style={{ ...styleBouton, color: '#dc2626' }} onClick={() => maj({ rangees: salle.rangees.filter((_, n) => n !== i) })}>Retirer la rangée</button>
        </details>
      ))}
      {salle.rangees.length < 40 && (
        <button type="button" style={{ ...styleBouton, width: '100%', marginBottom: 8 }} onClick={() => {
          let code = (dernier?.label || '@').charCodeAt(0) + 1;
          while (salle.rangees.some(r => r.label === String.fromCharCode(code))) code += 1;
          maj({ rangees: [...salle.rangees, { label: String.fromCharCode(code), nb_sieges: 12, debut_numero: 1, type_num: 'sequentiel', allee_centrale: false, zone: dernier?.zone || 'Parterre', couleur_zone: dernier?.couleur_zone || '#6366f1' }] });
        }}>+ Ajouter une rangée</button>
      )}
    </>
  );
}

function Representations({ config, maj, outils }: { config: ConfigSpectacle; maj: Maj; outils: OutilsPhoto }) {
  const liste = config.representations;
  const changer = (i: number, m: Partial<Representation>) => maj('representations', liste.map((r, n) => (n === i ? { ...r, ...m } : r)));
  const ajouter = (modele?: Representation) => {
    const base = modele || liste[liste.length - 1];
    maj('representations', [...liste, {
      ...(base || CONFIG_SPECTACLE_DEFAUT.representations[0]),
      id: nouvelId('rep'), date: '', salleId: base?.salleId || config.salles[0]?.id || '', prix: { ...(base?.prix || {}) }, actif: true,
    }]);
  };
  return (
    <>
      <Titre>Représentations ({liste.length})</Titre>
      <p style={{ fontSize: 12, color: '#666', lineHeight: 1.5 }}>Chaque représentation a ses propres sièges. Les dates passées disparaissent du site.</p>
      <Avis>⚠️ Retirer une représentation déjà réservée ne supprime pas les billets vendus. Annulez-les dans « Billets de spectacle ».</Avis>
      {liste.map((r, i) => {
        const salle = config.salles.find(s => s.id === r.salleId);
        const passee = r.date && (momentDe(r.date, r.heure || '23:59')?.getTime() ?? 0) <= Date.now();
        return (
          <details key={r.id} open={!r.date} style={{ background: '#f7f7f5', borderRadius: 10, padding: 10, marginBottom: 10 }}>
            <summary style={{ cursor: 'pointer', fontSize: 13, fontWeight: 700, overflowWrap: 'anywhere' }}>
              {r.artiste || 'Sans titre'} — {r.date ? dateLongue(r.date) : 'date à choisir'} {r.heure}
              {!r.actif ? ' (masquée)' : passee ? ' (passée)' : ''}
            </summary>
            <div style={{ marginTop: 10 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <Etiquette nom="Date"><input style={styleChamp} type="date" value={r.date} onChange={e => changer(i, { date: e.target.value })} /></Etiquette>
                <Etiquette nom="Heure"><input style={styleChamp} type="time" value={r.heure} onChange={e => changer(i, { heure: e.target.value })} /></Etiquette>
              </div>
              <Etiquette nom="Salle">
                <select style={styleChamp} value={r.salleId} onChange={e => changer(i, { salleId: e.target.value })}>
                  {!salle && <option value={r.salleId}>— Choisissez —</option>}
                  {config.salles.map(s => <option key={s.id} value={s.id}>{s.nom || 'Salle sans nom'} ({nbSieges(s)} sièges)</option>)}
                </select>
              </Etiquette>
              <Champ label="Nom de l’artiste / du spectacle" valeur={r.artiste} max={120} onChange={v => changer(i, { artiste: v })} />
              <Champ label="Description" valeur={r.descriptionEvenement} lignes={4} max={2000} onChange={v => changer(i, { descriptionEvenement: v })} />
              <ChampPhoto label="Photo" valeur={r.photoEvenement} outils={outils} onChange={v => changer(i, { photoEvenement: v })} />
              <Champ label="Lieu affiché" valeur={r.lieu} max={120} onChange={v => changer(i, { lieu: v })} aide="Vide = nom de la salle" />
              <Champ label="Durée" valeur={r.duree} max={80} onChange={v => changer(i, { duree: v })} />
              <Titre>Prix par zone</Titre>
              {zonesDe(salle).map(z => (
                <Etiquette key={z.zone} nom={`${z.zone} ($)`}>
                  <input style={styleChamp} inputMode="decimal" maxLength={10} placeholder="ex. : 45 — 0 = gratuit — vide = non affiché" value={r.prix[z.zone] || ''}
                    onChange={e => changer(i, { prix: { ...r.prix, [z.zone]: e.target.value.replace(/[^\d.,]/g, '') } })} />
                </Etiquette>
              ))}
              <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 13, margin: '10px 0' }}>
                <input type="checkbox" checked={r.actif} onChange={e => changer(i, { actif: e.target.checked })} />
                Affichée sur le site
              </label>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {liste.length < 200 && <button type="button" style={styleBouton} onClick={() => ajouter(r)}>Dupliquer</button>}
                <button type="button" style={{ ...styleBouton, marginLeft: 'auto', color: '#dc2626' }} onClick={() => { if (window.confirm('Retirer cette représentation ?')) maj('representations', liste.filter((_, n) => n !== i)); }}>Retirer</button>
              </div>
            </div>
          </details>
        );
      })}
      {liste.length < 200 && <button type="button" style={{ ...styleBouton, width: '100%' }} onClick={() => ajouter()}>+ Ajouter une représentation</button>}
    </>
  );
}

function panneau(onglet: string, config: ConfigSpectacle, maj: Maj, outils: OutilsPhoto) {
  const champ = (cle: keyof ConfigSpectacle, label: string, lignes?: number) => (
    <Champ key={cle} label={label} valeur={String(config[cle] ?? '')} lignes={lignes} max={lignes ? 1000 : 200} onChange={v => maj(cle, v as never)} />
  );

  if (onglet === 'identite') return (
    <>
      <Titre>Votre organisation</Titre>
      {champ('nomEntreprise', 'Nom de l’organisation / producteur')}
      {champ('slogan', 'Slogan')}
      {champ('description', 'Description générale', 3)}
      <Titre>Photos</Titre>
      <ChampPhoto label="Photo de couverture (1600 × 900 recommandé)" valeur={config.photoHeroUrl} outils={outils} onChange={v => maj('photoHeroUrl', v)} />
      <ChampPhoto label="Logo (optionnel)" valeur={config.logoUrl} outils={outils} onChange={v => maj('logoUrl', v)} />
    </>
  );

  if (onglet === 'salles') {
    const changer = (i: number, m: Partial<Salle>) => maj('salles', config.salles.map((s, n) => (n === i ? { ...s, ...m } : s)));
    return (
      <>
        <Titre>Salles ({config.salles.length})</Titre>
        <Avis>⚠️ Modifiez le plan d’une salle avec prudence après des réservations : les billets déjà émis gardent leurs numéros de sièges.</Avis>
        {config.salles.map((s, i) => {
          const utilisee = config.representations.some(r => r.salleId === s.id);
          return (
            <details key={s.id} open={config.salles.length === 1} style={{ background: '#f7f7f5', borderRadius: 10, padding: 10, marginBottom: 10 }}>
              <summary style={{ cursor: 'pointer', fontSize: 13, fontWeight: 700 }}>{s.nom || 'Salle sans nom'} — {nbSieges(s)} sièges</summary>
              <div style={{ marginTop: 10 }}>
                <Champ label="Nom de la salle" valeur={s.nom} max={80} onChange={v => changer(i, { nom: v })} />
                <Champ label="Texte de la scène" valeur={s.labelScene} max={30} onChange={v => changer(i, { labelScene: v })} />
                <Etiquette nom="Position de la scène">
                  <select style={styleChamp} value={s.orientationScene} onChange={e => changer(i, { orientationScene: e.target.value as Salle['orientationScene'] })}>
                    <option value="haut">⬆️ En haut (première rangée devant)</option>
                    <option value="bas">⬇️ En bas (première rangée derrière la dernière)</option>
                  </select>
                </Etiquette>
                <Rangees salle={s} maj={m => changer(i, m)} />
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  <button type="button" style={styleBouton} onClick={() => maj('salles', [...config.salles, { ...s, id: nouvelId('salle'), nom: `${s.nom} (copie)`, rangees: s.rangees.map(r => ({ ...r })) }])}>Dupliquer la salle</button>
                  <button type="button" disabled={utilisee} title={utilisee ? 'Utilisée par une représentation' : ''} style={{ ...styleBouton, marginLeft: 'auto', color: utilisee ? '#aaa' : '#dc2626' }}
                    onClick={() => { if (window.confirm('Retirer cette salle ?')) maj('salles', config.salles.filter((_, n) => n !== i)); }}>Retirer la salle</button>
                </div>
                {utilisee && <p style={{ fontSize: 11, color: '#888' }}>Cette salle est utilisée par au moins une représentation.</p>}
              </div>
            </details>
          );
        })}
        {config.salles.length < 20 && (
          <button type="button" style={{ ...styleBouton, width: '100%' }} onClick={() => maj('salles', [...config.salles, { id: nouvelId('salle'), nom: 'Nouvelle salle', labelScene: 'SCÈNE', orientationScene: 'haut', rangees: [{ label: 'A', nb_sieges: 10, debut_numero: 1, type_num: 'sequentiel', allee_centrale: false, zone: 'Parterre', couleur_zone: '#6366f1' }] }])}>+ Ajouter une salle</button>
        )}
        <Titre>Réservation</Titre>
        <Etiquette nom="Maximum de sièges par personne et par représentation">
          <input style={styleChamp} type="number" min={1} max={20} value={config.maxSiegesParSelection} onChange={e => maj('maxSiegesParSelection', entre(e.target.value, 1, 20))} />
        </Etiquette>
      </>
    );
  }

  if (onglet === 'representations') return <Representations config={config} maj={maj} outils={outils} />;

  if (onglet === 'paiement') return (
    <>
      <Titre>Comment le client paie-t-il ?</Titre>
      {([
        ['sur_place', 'Réservation seulement', 'Le client réserve en ligne et paie sur place.'],
        ['en_ligne', 'Paiement en ligne obligatoire', 'Les sièges sont confirmés seulement après le paiement.'],
        ['choix', 'Au choix du client', 'Payer en ligne ou sur place.'],
      ] as const).map(([valeur, nom, aide]) => (
        <label key={valeur} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', marginBottom: 10, padding: 10, borderRadius: 10, cursor: 'pointer', border: `1.5px solid ${config.modePaiement === valeur ? '#111' : '#ddd'}` }}>
          <input type="radio" name="modePaiement" checked={config.modePaiement === valeur} onChange={() => maj('modePaiement', valeur)} style={{ marginTop: 3 }} />
          <span style={{ fontSize: 13 }}><strong>{nom}</strong><br /><span style={{ color: '#666', fontSize: 12 }}>{aide}</span></span>
        </label>
      ))}
      {config.modePaiement !== 'sur_place' && (
        <>
          <Avis>Pour que le paiement en ligne fonctionne : 1) activez l’add-on « Vitrine Réservation » dans « Mon plan &amp; add-ons » ; 2) dans « Vitrine Réservation », activez les réservations et « Activer le paiement en ligne » ; 3) dans CONFIGURATION → « Config paiement », connectez Stripe et/ou PayPal.</Avis>
          {config.modePaiement === 'en_ligne' && <Avis>⚠️ Si une de ces étapes manque, les réservations sont fermées sur le site (rien n’est donné gratuitement).</Avis>}
          <p style={{ fontSize: 12, color: '#666', lineHeight: 1.5 }}>Chaque zone doit avoir un prix. Les taxes de votre configuration s’ajoutent au paiement. Les sièges sont retenus environ 30 minutes. Les remboursements se font dans votre compte Stripe ou PayPal.</p>
        </>
      )}
    </>
  );

  if (onglet === 'apparence') return (
    <>
      <Titre>Palettes prédéfinies</Titre>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {PALETTES.map(p => (
          <button key={p.nom} type="button" onClick={() => { maj('couleurPrincipale', p.cp); maj('couleurSecondaire', p.cs); maj('couleurFond', p.cf); maj('couleurTexte', p.ct); }}
            style={{ ...styleBouton, display: 'flex', alignItems: 'center', gap: 6, background: p.cf, color: p.ct, borderRadius: 20 }}>
            <span style={{ width: 12, height: 12, borderRadius: '50%', background: p.cp }} />{p.nom}
          </button>
        ))}
      </div>
      <Titre>Couleurs personnalisées</Titre>
      {COULEURS.map(([cle, nom]) => (
        <label key={cle} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 12, fontSize: 13 }}>
          {nom}
          <input type="color" value={String(config[cle])} onChange={e => maj(cle, e.target.value as never)} style={{ width: 48, height: 34, flexShrink: 0 }} />
        </label>
      ))}
      <Titre>Typographie</Titre>
      <select style={styleChamp} aria-label="Typographie" value={config.police} onChange={e => maj('police', e.target.value as ConfigSpectacle['police'])}>
        <option value="classique">Classique — élégant, idéal pour le théâtre</option>
        <option value="moderne">Moderne — contemporain, polyvalent</option>
        {config.police === 'manuscrite' && <option value="manuscrite">Manuscrite</option>}
      </select>
    </>
  );

  if (onglet === 'sections') return (
    <>
      <Titre>Sections affichées</Titre>
      {SECTIONS.map(([cle, nom]) => (
        <label key={cle} style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 12, fontSize: 13 }}>
          <input type="checkbox" checked={!!config[cle]} onChange={e => maj(cle, e.target.checked as never)} />{nom}
        </label>
      ))}
    </>
  );

  if (onglet === 'textes') return (
    <>
      {TEXTES.map(([groupe, champs]) => (
        <div key={groupe}>
          <Titre>{groupe}</Titre>
          {champs.map(([cle, nom]) => champ(cle, nom, cle === 'messageConfirmation' || cle === 'panneauAide' || cle === 'billetsAide' ? 3 : undefined))}
        </div>
      ))}
    </>
  );

  return (
    <>
      <Titre>Coordonnées</Titre>
      {champ('adresse', 'Adresse')}
      {champ('ville', 'Ville')}
      {champ('telephone', 'Téléphone')}
      {champ('email', 'Courriel')}
    </>
  );
}

interface Props {
  vendeurId: string;
  onSauvegarde: (config: any) => Promise<void>;
}

export default function ConfigTemplateSpectacle({ vendeurId, onSauvegarde }: Props) {
  return (
    <CadreEditeurVitrine<ConfigSpectacle>
      vendeurId={vendeurId} cle="spectacle" nom="votre site de spectacle"
      defaut={CONFIG_SPECTACLE_DEFAUT} completer={completerSpectacle} lire={lireConfigSpectacle}
      onSauvegarde={onSauvegarde} onglets={ONGLETS} panneau={panneau}
      apercu={c => <TemplateSpectacle config={{ spectacle: c }} vendeurId={vendeurId} />}
    />
  );
}