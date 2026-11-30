// src/pages/gestionnaire/ConfigTemplateFoodTruck.tsx
// e-Vend Studio — Page config du template « Food Truck » (vitrine-foodtruck)
// Le contenu est enregistré dans config.foodtruck du site (les anciens réglages « à plat » sont repris au chargement).

import { useState } from 'react';
import TemplateFoodTruck, { CONFIG_FOODTRUCK_DEFAUT, completerFoodTruck, lireConfigFoodTruck } from '../../templates/TemplateFoodTruck';
import type { ConfigFoodTruck, SectionConfig, PlatMenu, AvisFoodTruck, PointFort } from '../../templates/TemplateFoodTruck';
import CadreEditeurVitrine, { Champ, ChampPhoto, Liste, Titre, styleBouton, styleChamp } from './CadreEditeurVitrine';

const ONGLETS = [
  { id: 'identite', nom: '🚚 Identité' },
  { id: 'apparence', nom: '🎨 Couleurs' },
  { id: 'sections', nom: '📐 Sections' },
  { id: 'emplacement', nom: '📍 Emplacement' },
  { id: 'horaires', nom: '⏰ Horaires' },
  { id: 'stats', nom: '📊 Stats' },
  { id: 'menu', nom: '🍔 Menu' },
  { id: 'histoire', nom: '📖 Histoire' },
  { id: 'evenements', nom: '📅 Événements' },
  { id: 'avis', nom: '💬 Avis' },
  { id: 'contact', nom: '✉️ Contact' },
];

type Maj = <K extends keyof ConfigFoodTruck>(champ: K, valeur: ConfigFoodTruck[K]) => void;
type CleTexte = { [K in keyof ConfigFoodTruck]-?: ConfigFoodTruck[K] extends string ? K : never }[keyof ConfigFoodTruck];

function Note({ children }: { children: React.ReactNode }) {
  return <p style={{ fontSize: 13, color: '#555', background: '#f7f7f5', borderRadius: 8, padding: 12, marginTop: 0 }}>{children}</p>;
}

function Sections({ sections, onChange }: { sections: SectionConfig[]; onChange: (s: SectionConfig[]) => void }) {
  const tri = [...sections].sort((a, b) => a.ordre - b.ordre);
  const deplacer = (i: number, sens: -1 | 1) => {
    const l = [...tri];
    [l[i], l[i + sens]] = [l[i + sens], l[i]];
    onChange(l.map((s, n) => ({ ...s, ordre: n + 1 })));
  };
  return (
    <>
      <Note>Ces réglages touchent la page d’accueil.</Note>
      {tri.map((s, i) => (
        <div key={s.id} style={{ display: 'flex', alignItems: 'center', gap: 8, border: '1.5px solid #e5e7eb', borderRadius: 10, padding: 8, marginBottom: 6, opacity: s.actif ? 1 : 0.55 }}>
          <label style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, minWidth: 0, cursor: 'pointer' }}>
            <input type="checkbox" checked={s.actif} onChange={() => onChange(sections.map(x => (x.id === s.id ? { ...x, actif: !x.actif } : x)))} style={{ width: 18, height: 18 }} />
            {s.label}
          </label>
          <button type="button" aria-label={`Monter ${s.label}`} disabled={i === 0} onClick={() => deplacer(i, -1)} style={styleBouton}>▲</button>
          <button type="button" aria-label={`Descendre ${s.label}`} disabled={i === tri.length - 1} onClick={() => deplacer(i, 1)} style={styleBouton}>▼</button>
        </div>
      ))}
    </>
  );
}

function Reinitialiser({ onConfirmer }: { onConfirmer: () => void }) {
  const [confirmer, setConfirmer] = useState(false);
  if (!confirmer) return <button type="button" style={{ ...styleBouton, width: '100%', marginTop: 20, color: '#dc2626' }} onClick={() => setConfirmer(true)}>🗑️ Remettre tout le contenu d’exemple</button>;
  return (
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', background: '#fef2f2', borderRadius: 8, padding: 10, marginTop: 20 }}>
      <span style={{ flex: '1 1 160px', fontSize: 13, color: '#991b1b' }}>Tout votre contenu sera remplacé (après Enregistrer).</span>
      <button type="button" style={{ ...styleBouton, background: '#dc2626', borderColor: '#dc2626', color: '#fff' }} onClick={() => { onConfirmer(); setConfirmer(false); }}>Confirmer</button>
      <button type="button" style={styleBouton} onClick={() => setConfirmer(false)}>Annuler</button>
    </div>
  );
}

interface Props {
  vendeurId: string;
  onSauvegarde: (config: any) => Promise<void>;
}

export default function ConfigTemplateFoodTruck({ vendeurId, onSauvegarde }: Props) {
  return (
    <CadreEditeurVitrine<ConfigFoodTruck>
      vendeurId={vendeurId}
      cle="foodtruck"
      nom="votre site"
      defaut={CONFIG_FOODTRUCK_DEFAUT}
      completer={completerFoodTruck}
      lire={lireConfigFoodTruck}
      onSauvegarde={onSauvegarde}
      onglets={ONGLETS}
      apercu={config => <TemplateFoodTruck config={config} vendeurId={Number(vendeurId)} isPreview />}
      panneau={(onglet, config, maj: Maj, outils) => {
        const champ = (cle: CleTexte, label: string, max = 80, lignes?: number) => (
          <Champ key={cle} label={label} valeur={config[cle]} onChange={v => maj(cle, v)} max={max} lignes={lignes} />
        );
        const photo = (cle: CleTexte, label: string) => <ChampPhoto label={label} valeur={config[cle]} onChange={v => maj(cle, v)} outils={outils} />;

        // renommer une catégorie suit les plats qui la portent
        const majCategories = (l: { v: string }[]) => {
          const avant = config.categoriesMenu;
          const apres = l.map(x => x.v);
          if (apres.length === avant.length) {
            const i = apres.findIndex((v, n) => v !== avant[n]);
            if (i >= 0 && avant[i]) maj('plats', config.plats.map(p => (p.categorie === avant[i] ? { ...p, categorie: apres[i] } : p)));
          }
          maj('categoriesMenu', apres);
        };

        return (
          <>
            {onglet === 'identite' && (
              <>
                <Titre>Food truck</Titre>
                {champ('nomCamion', 'Nom du truck', 50)}
                {champ('etiquette', 'Mention sous le nom et sur le camion', 20)}
                {champ('tagline', 'Slogan 1', 40)}
                {champ('sousTagline', 'Slogan 2 (dégradé)', 40)}
                {champ('description', 'Description courte', 300, 3)}
                {champ('boutonMenuTexte', 'Bouton vers le menu', 40)}
                {champ('boutonTrouverTexte', 'Bouton « nous trouver »', 40)}
                {photo('photoHero', 'Photo de fond (haut de page)')}
                {champ('piedTexte', 'Phrase au bas de page', 100)}
                <Reinitialiser onConfirmer={() => (Object.keys(CONFIG_FOODTRUCK_DEFAUT) as (keyof ConfigFoodTruck)[]).forEach(k => maj(k, CONFIG_FOODTRUCK_DEFAUT[k]))} />
              </>
            )}

            {onglet === 'apparence' && (
              <>
                <Titre>Couleurs</Titre>
                {([['couleurPrimaire', 'Orange principal'], ['couleurSecondaire', 'Jaune accent'], ['couleurFond', 'Fond'], ['couleurTexte', 'Texte clair']] as const).map(([cle, libelle]) => (
                  <div key={cle} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                    <input type="color" aria-label={libelle} value={config[cle]} onChange={e => maj(cle, e.target.value)} style={{ width: 46, height: 36, border: '1.5px solid #e5e7eb', borderRadius: 8, padding: 2, cursor: 'pointer' }} />
                    <span style={{ fontSize: 14 }}>{libelle}</span>
                  </div>
                ))}
                <Note>« Texte clair » colore le bouton « nous trouver » sur fond sombre. Le reste du texte s’ajuste selon le fond.</Note>
              </>
            )}

            {onglet === 'sections' && <Sections sections={config.sections} onChange={l => maj('sections', l)} />}

            {onglet === 'emplacement' && (
              <>
                <Note>La carte affiche l’adresse inscrite ici. Changez-la, puis enregistrez.</Note>
                {champ('emplacementAujourdhui', 'Adresse du jour', 150)}
                {champ('emplacementSurtitre', 'Petit titre', 40)}
                {champ('emplacementTitre', 'Titre', 60)}
                {champ('lienCarteTexte', 'Lien sous l’adresse', 50)}
                {champ('suivezTexte', 'Message sous les horaires', 80)}
                {champ('avertissementTexte', 'Précision sous les horaires', 120)}
              </>
            )}

            {onglet === 'horaires' && (
              <>
                {champ('horairesTitre', 'Titre', 40)}
                <Note>Format des heures : <strong>11h – 21h</strong> ou <strong>11h30 – 21h</strong>. Le badge Ouvert/Fermé suit l’heure du Québec.</Note>
                {config.horairesOuverture.map((h, i) => {
                  const changer = (m: Partial<typeof h>) => maj('horairesOuverture', config.horairesOuverture.map((x, n) => (n === i ? { ...x, ...m } : x)));
                  return (
                    <div key={h.jour} style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
                      <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, width: 110, cursor: 'pointer' }}>
                        <input type="checkbox" checked={h.ouvert} onChange={e => changer({ ouvert: e.target.checked, ...(e.target.checked && /ferm/i.test(h.heures) ? { heures: '11h – 21h' } : {}) })} style={{ width: 18, height: 18 }} />
                        {h.jour}
                      </label>
                      {h.ouvert
                        ? <input type="text" aria-label={`Heures ${h.jour}`} value={h.heures} maxLength={30} onChange={e => changer({ heures: e.target.value })} style={{ ...styleChamp, flex: '1 1 120px', width: 'auto' }} />
                        : <span style={{ fontSize: 13, color: '#dc2626' }}>Fermé</span>}
                    </div>
                  );
                })}
              </>
            )}

            {onglet === 'stats' && (
              <Liste<{ icone: string; valeur: string; label: string }> elements={config.stats} onChange={l => maj('stats', l)} max={8} ajouter="+ Ajouter un chiffre" vide={{ icone: '⭐', valeur: '', label: '' }}
                rendu={(x, m) => (
                  <>
                    <Champ label="Icône" valeur={x.icone} onChange={v => m({ icone: v })} max={8} />
                    <Champ label="Valeur" valeur={x.valeur} onChange={v => m({ valeur: v })} max={12} />
                    <Champ label="Libellé" valeur={x.label} onChange={v => m({ label: v })} max={40} />
                  </>
                )} />
            )}

            {onglet === 'menu' && (
              <>
                {champ('menuSurtitre', 'Petit titre', 40)}
                {champ('menuTitre', 'Titre', 60)}
                <Titre>Catégories</Titre>
                <Liste<{ v: string }> elements={config.categoriesMenu.map(v => ({ v }))} onChange={majCategories} max={12} ajouter="+ Ajouter une catégorie" vide={{ v: 'Nouveau' }}
                  rendu={(x, m) => <Champ label="Catégorie" valeur={x.v} onChange={v => m({ v })} max={30} />} />
                <Titre>Plats</Titre>
                <Liste<PlatMenu> elements={config.plats} onChange={l => maj('plats', l)} max={40} ajouter="+ Ajouter un plat" vide={{ nom: 'Nouveau plat', description: '', prix: '0$', photo: '', categorie: config.categoriesMenu[0] || '', badge: '', couleurBadge: '', populaire: false }}
                  rendu={(x, m) => (
                    <>
                      <Champ label="Nom" valeur={x.nom} onChange={v => m({ nom: v })} max={60} />
                      <Champ label="Prix" valeur={x.prix} onChange={v => m({ prix: v })} max={20} />
                      <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#333', marginBottom: 12 }}>
                        Catégorie
                        <select value={x.categorie} onChange={e => m({ categorie: e.target.value })} style={{ ...styleChamp, marginTop: 4 }}>
                          {config.categoriesMenu.map((c, i) => <option key={i} value={c}>{c}</option>)}
                          {!config.categoriesMenu.includes(x.categorie) && <option value={x.categorie}>{x.categorie || '—'}</option>}
                        </select>
                      </label>
                      <Champ label="Badge (optionnel)" valeur={x.badge || ''} onChange={v => m({ badge: v })} max={20} />
                      <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, marginBottom: 12, cursor: 'pointer' }}>
                        <input type="checkbox" checked={!!x.populaire} onChange={e => m({ populaire: e.target.checked })} style={{ width: 18, height: 18 }} />
                        ⭐ Mettre en évidence
                      </label>
                      <Champ label="Description" valeur={x.description} onChange={v => m({ description: v })} max={250} lignes={2} />
                      <ChampPhoto label="Photo" valeur={x.photo} onChange={v => m({ photo: v })} outils={outils} />
                    </>
                  )} />
              </>
            )}

            {onglet === 'histoire' && (
              <>
                {champ('histoireSurtitre', 'Petit titre', 40)}
                {champ('histoireTitre', 'Titre', 80)}
                {champ('descriptionAPropos', 'Texte', 600, 5)}
                {photo('photoCamion', 'Photo du camion')}
                {champ('badgeAnnee', 'Pastille ronde : année', 8)}
                {champ('badgeTexte', 'Pastille ronde : texte', 20)}
                <Titre>Points forts</Titre>
                <Liste<PointFort> elements={config.points} onChange={l => maj('points', l)} max={6} ajouter="+ Ajouter un point fort" vide={{ icone: '🔥', titre: '', texte: '' }}
                  rendu={(x, m) => (
                    <>
                      <Champ label="Icône" valeur={x.icone} onChange={v => m({ icone: v })} max={8} />
                      <Champ label="Titre" valeur={x.titre} onChange={v => m({ titre: v })} max={50} />
                      <Champ label="Texte" valeur={x.texte} onChange={v => m({ texte: v })} max={150} lignes={2} />
                    </>
                  )} />
              </>
            )}

            {onglet === 'evenements' && (
              <>
                <Note>
                  La réservation en ligne et les abonnements apparaissent sous les événements quand ces add-ons sont actifs.
                  Aucun courriel n’est envoyé tant que votre serveur SMTP n’est pas configuré.
                </Note>
                {champ('evenementsSurtitre', 'Petit titre', 40)}
                {champ('evenementsTitre', 'Titre', 60)}
                <Liste<ConfigFoodTruck['evenements'][number]> elements={config.evenements} onChange={l => maj('evenements', l)} max={20} ajouter="+ Ajouter un événement" vide={{ titre: 'Nouvel événement', date: '', lieu: '', description: '' }}
                  rendu={(x, m) => (
                    <>
                      <Champ label="Titre" valeur={x.titre} onChange={v => m({ titre: v })} max={80} />
                      <Champ label="Date" valeur={x.date} onChange={v => m({ date: v })} placeholder="21 juin 2027" max={40} />
                      <Champ label="Lieu" valeur={x.lieu} onChange={v => m({ lieu: v })} max={100} />
                      <Champ label="Description" valeur={x.description} onChange={v => m({ description: v })} max={300} lignes={3} />
                    </>
                  )} />
              </>
            )}

            {onglet === 'avis' && (
              <>
                {champ('avisSurtitre', 'Petit titre', 40)}
                {champ('avisTitre', 'Titre', 60)}
                <Liste<AvisFoodTruck> elements={config.avis} onChange={l => maj('avis', l)} max={12} ajouter="+ Ajouter un avis" vide={{ texte: '', auteur: '', note: 5, photo: '', date: '' }}
                  rendu={(x, m) => (
                    <>
                      <Champ label="Texte" valeur={x.texte} onChange={v => m({ texte: v })} max={400} lignes={3} />
                      <Champ label="Auteur" valeur={x.auteur} onChange={v => m({ auteur: v })} max={50} />
                      <Champ label="Date" valeur={x.date} onChange={v => m({ date: v })} placeholder="Il y a 2 jours" max={40} />
                      <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#333', marginBottom: 12 }}>
                        Note
                        <select value={x.note} onChange={e => m({ note: Number(e.target.value) })} style={{ ...styleChamp, marginTop: 4 }}>
                          {[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n} ★</option>)}
                        </select>
                      </label>
                      <ChampPhoto label="Photo" valeur={x.photo} onChange={v => m({ photo: v })} outils={outils} />
                    </>
                  )} />
              </>
            )}

            {onglet === 'contact' && (
              <>
                <Note>Les messages arrivent dans <strong>MESSAGERIE › Messages via formulaire contact</strong>.</Note>
                {champ('telephone', 'Téléphone', 30)}
                {champ('email', 'Courriel', 120)}
                <Titre>Textes</Titre>
                {champ('contactSurtitre', 'Petit titre', 40)}
                {champ('contactTitre', 'Titre', 60)}
                {champ('reseauxTitre', 'Titre des réseaux', 40)}
                {champ('formulaireTitre', 'Titre du formulaire', 40)}
                {champ('messageExemple', 'Exemple dans la case message', 120)}
                {champ('formulaireBouton', 'Bouton', 30)}
                {champ('succesTitre', 'Après l’envoi : titre', 60)}
                {champ('succesTexte', 'Après l’envoi : texte', 120)}
                <Titre>Réseaux sociaux (vide = masqué, # = affiché sans lien)</Titre>
                {(['instagram', 'facebook', 'tiktok'] as const).map(r => (
                  <Champ key={r} label={r.charAt(0).toUpperCase() + r.slice(1)} valeur={config.reseaux?.[r] || ''} onChange={v => maj('reseaux', { ...config.reseaux, [r]: v })} placeholder="https://…" max={200} />
                ))}
              </>
            )}
          </>
        );
      }}
    />
  );
}