// src/pages/gestionnaire/ConfigTemplateAgricole.tsx
// e-Vend Studio — Page config du template « Vitrine Agricole » (agricole)
// Le contenu est enregistré dans config.agricole du site (les anciens réglages « à plat » sont repris au chargement).

import { useState } from 'react';
import TemplateAgricole, { BOEUFS_DEFAUT, CONFIG_AGRICOLE_DEFAUT, completerAgricole, lireConfigAgricole } from '../../templates/TemplateAgricole';
import type { ConfigAgricole, SectionConfig, ProduitAgricole, EngagementFerme } from '../../templates/TemplateAgricole';
import CadreEditeurVitrine, { Champ, ChampPhoto, Liste, Titre, styleBouton, styleChamp } from './CadreEditeurVitrine';

const ONGLETS = [
  { id: 'identite', nom: '🌾 Identité' },
  { id: 'entete', nom: '🐂 Entête, bœufs et vidéo' },
  { id: 'apparence', nom: '🎨 Couleurs et police' },
  { id: 'sections', nom: '📐 Sections' },
  { id: 'produits', nom: '🧺 Produits' },
  { id: 'engagements', nom: '🌿 Accueil : engagements et philosophie' },
  { id: 'ferme', nom: '🏡 Notre ferme' },
  { id: 'visite', nom: '🗺️ Visite et carte' },
  { id: 'coordonnees', nom: '📍 Coordonnées' },
  { id: 'menus', nom: '🔤 Menus et bas de page' },
];

const COULEURS: [keyof ConfigAgricole, string][] = [
  ['couleurFond', 'Fond du site'], ['couleurTexte', 'Texte'], ['couleurAccent', 'Accent (doré)'],
  ['couleurCarte', 'Fond des fiches et du formulaire'], ['couleurPhotoVide', 'Fond derrière les photos'], ['couleurTexteBouton', 'Texte sur les boutons'],
];

const UNITES = ['kg', 'botte', 'pièce', 'litre', 'boîte', 'panier', 'sac', 'douzaine'];
const METHODES = ['Pleine Terre', 'Permaculture', 'Sous Serre', 'Biologique', 'Conventionnel'];

type Maj = <K extends keyof ConfigAgricole>(champ: K, valeur: ConfigAgricole[K]) => void;
type CleTexte = { [K in keyof ConfigAgricole]-?: ConfigAgricole[K] extends string ? K : never }[keyof ConfigAgricole];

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

const styleLibelle: React.CSSProperties = { display: 'block', fontSize: 12, fontWeight: 700, color: '#555', marginBottom: 12 };

function Couleur({ label, valeur, onChange }: { label: string; valeur: string; onChange: (v: string) => void }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
      <input type="color" aria-label={label} value={valeur || '#c9854a'} onChange={e => onChange(e.target.value)} style={{ width: 46, height: 36, border: '1.5px solid #e5e7eb', borderRadius: 8, padding: 2, cursor: 'pointer' }} />
      <span style={{ fontSize: 14 }}>{label}</span>
    </div>
  );
}

function Choix({ label, valeur, options, onChange }: { label: string; valeur: string; options: [string, string][]; onChange: (v: string) => void }) {
  return (
    <label style={styleLibelle}>
      {label}
      <select value={valeur} onChange={e => onChange(e.target.value)} style={{ ...styleChamp, marginTop: 4 }}>
        {options.map(([v, nom]) => <option key={v} value={v}>{nom}</option>)}
      </select>
    </label>
  );
}

function Case({ label, coche, onChange }: { label: string; coche: boolean; onChange: (v: boolean) => void }) {
  return (
    <label style={{ ...styleLibelle, display: 'flex', alignItems: 'center', gap: 10, fontSize: 14, cursor: 'pointer' }}>
      <input type="checkbox" checked={coche} onChange={e => onChange(e.target.checked)} style={{ width: 18, height: 18 }} />
      {label}
    </label>
  );
}

// Prix : le texte tapé reste tel quel pendant la saisie (virgule ou point)
function Curseur({ label, valeur, min, max, pas = 1, unite, onChange }: { label: string; valeur: number; min: number; max: number; pas?: number; unite: string; onChange: (v: number) => void }) {
  return (
    <label style={styleLibelle}>
      {label} : {valeur} {unite}
      <input type="range" aria-label={label} value={valeur} min={min} max={max} step={pas} onChange={e => onChange(Number(e.target.value))} style={{ width: '100%', display: 'block', marginTop: 6 }} />
    </label>
  );
}

function ChampPrix({ valeur, onChange }: { valeur: number; onChange: (v: number) => void }) {
  const [texte, setTexte] = useState(valeur ? String(valeur) : '');
  const lu = (t: string) => Number(t.replace(',', '.')) || 0;
  return <Champ label="Prix ($) — vide ou 0 : pas de prix affiché" valeur={lu(texte) === valeur ? texte : (valeur ? String(valeur) : '')} max={10}
    onChange={v => { const t = v.replace(/[^0-9.,]/g, ''); setTexte(t); onChange(lu(t)); }} />;
}

// avec la valeur actuelle même si elle n'est pas dans la liste
const options = (liste: string[], valeur: string): [string, string][] => (liste.includes(valeur) ? liste : [valeur, ...liste]).map(x => [x, x || '—']);

export default function ConfigTemplateAgricole({ vendeurId, onSauvegarde }: Props) {
  return (
    <CadreEditeurVitrine<ConfigAgricole>
      vendeurId={vendeurId}
      cle="agricole"
      nom="votre site"
      defaut={CONFIG_AGRICOLE_DEFAUT}
      completer={completerAgricole}
      lire={lireConfigAgricole}
      onSauvegarde={onSauvegarde}
      onglets={ONGLETS}
      apercu={config => <TemplateAgricole config={config} vendeurId={Number(vendeurId)} isPreview />}
      panneau={(onglet, config, maj: Maj, outils) => {
        const champ = (cle: CleTexte, label: string, max = 80, lignes?: number) => (
          <Champ key={cle} label={label} valeur={config[cle] as string} onChange={v => maj(cle, v)} max={max} lignes={lignes} />
        );
        const photo = (cle: CleTexte, label: string) => <ChampPhoto label={label} valeur={config[cle] as string} onChange={v => maj(cle, v)} outils={outils} />;
        const engagements = (cle: 'engagements' | 'fermeEngagements') => (
          <Liste<EngagementFerme> elements={config[cle]} onChange={l => maj(cle, l)} max={12} ajouter="+ Ajouter un engagement" vide={{ icone: '🌱', titre: '', description: '' }}
            rendu={(x, m) => (
              <>
                <Champ label="Icône" valeur={x.icone} onChange={v => m({ icone: v })} max={8} />
                <Champ label="Titre" valeur={x.titre} onChange={v => m({ titre: v })} max={60} />
                <Champ label="Description" valeur={x.description} onChange={v => m({ description: v })} max={500} lignes={3} />
              </>
            )} />
        );

        return (
          <>
            {onglet === 'identite' && (
              <>
                <Titre>Votre ferme</Titre>
                {champ('nomFerme', 'Nom de la ferme', 60)}
                {champ('sloganFerme', 'Slogan (affiché au bas de page)', 80)}
                <ChampPhoto label="Logo (facultatif, remplace le nom en haut et en bas)" valeur={config.logoUrl} onChange={v => maj('logoUrl', v)} outils={outils} />
                <Reinitialiser onConfirmer={() => (Object.keys(CONFIG_AGRICOLE_DEFAUT) as (keyof ConfigAgricole)[]).forEach(k => maj(k, CONFIG_AGRICOLE_DEFAUT[k]))} />
              </>
            )}

            {onglet === 'entete' && (
              <>
                <Titre>Attelage de bœufs</Titre>
                <Case label="Afficher les bœufs" coche={config.boeufsActif} onChange={v => maj('boeufsActif', v)} />
                <Curseur label="Grosseur" valeur={config.boeufsTaille} min={50} max={200} pas={5} unite="%" onChange={v => maj('boeufsTaille', v)} />
                <Curseur label="Hauteur à partir du bas" valeur={config.boeufsHauteur} min={0} max={200} pas={5} unite="px" onChange={v => maj('boeufsHauteur', v)} />
                <Curseur label="Durée d’une traversée (plus petit = plus vite)" valeur={config.boeufsDuree} min={5} max={40} unite="s" onChange={v => maj('boeufsDuree', v)} />
                <Case label="Les bœufs repassent" coche={config.boeufsRepete} onChange={v => maj('boeufsRepete', v)} />
                <Curseur label="Attente entre deux passages" valeur={config.boeufsPause} min={0} max={60} unite="s" onChange={v => maj('boeufsPause', v)} />
                <Case label="Aller-retour (ils reviennent en sens inverse)" coche={config.boeufsAllerRetour} onChange={v => maj('boeufsAllerRetour', v)} />

                <Titre>Lumière derrière les bœufs</Titre>
                <Choix label="Lumière" valeur={config.lueurStyle} options={[['doree', 'Lueur dorée'], ['aucune', 'Sans lumière']]} onChange={v => maj('lueurStyle', v)} />
                {config.lueurStyle === 'doree' && <Couleur label="Couleur de la lueur" valeur={config.couleurLueur} onChange={v => maj('couleurLueur', v)} />}

                <Titre>Poussière et herbe</Titre>
                <Case label="Poussière derrière la charrue" coche={config.poussiereActive} onChange={v => maj('poussiereActive', v)} />
                {config.poussiereActive && <Couleur label="Couleur de la poussière" valeur={config.couleurPoussiere} onChange={v => maj('couleurPoussiere', v)} />}
                <Case label="Herbe qui bouge au vent" coche={config.herbeActive} onChange={v => maj('herbeActive', v)} />
                {config.herbeActive && <Couleur label="Couleur de l’herbe" valeur={config.couleurPrairie} onChange={v => maj('couleurPrairie', v)} />}

                <Titre>Votre propre animation (facultatif)</Titre>
                <Note>Il faut une image <strong>animée à fond transparent</strong> (GIF, ou WebP de moins de 1,5 Mo et de 2000 px maximum), tournée vers la droite. Vide : les bœufs fournis.</Note>
                <ChampPhoto label="Image animée" valeur={config.boeufsImage} onChange={v => maj('boeufsImage', v)} outils={outils} />
                {!config.boeufsImage && <img src={BOEUFS_DEFAUT} alt="Bœufs fournis" style={{ width: 200, maxWidth: '100%', display: 'block', background: '#ddd5c5', borderRadius: 8, marginBottom: 16 }} />}

                <Titre>Vidéo de fond</Titre>
                <Case label="Jouer la vidéo (sans son, en boucle)" coche={config.videoActive} onChange={v => maj('videoActive', v)} />
                <Champ label="Adresse de la vidéo MP4" valeur={config.videoHero} onChange={v => maj('videoHero', v)} max={1000} placeholder="https://…/ma-video.mp4"
                  aide="Vide : la photo ci-dessous est affichée. La photo sert aussi pendant le chargement de la vidéo." />
                {photo('heroPhoto', 'Photo de l’entête')}
                <label style={styleLibelle}>
                  Noirceur par-dessus : {config.noirceurHero} %
                  <input type="range" aria-label="Noirceur" value={config.noirceurHero} min={0} max={90} onChange={e => maj('noirceurHero', Number(e.target.value))} style={{ width: '100%', display: 'block', marginTop: 6 }} />
                </label>
                <Titre>Textes</Titre>
                {champ('heroSousTitre', 'Petite ligne au-dessus', 80)}
                {champ('heroTitre1', 'Titre (1re ligne)', 40)}
                {champ('heroTitre2', 'Titre (2e ligne, en couleur)', 40)}
                {champ('heroDescription', 'Description', 400, 3)}
                {champ('heroBouton', 'Bouton (vide = masqué)', 40)}
              </>
            )}

            {onglet === 'apparence' && (
              <>
                <Titre>Couleurs</Titre>
                <Note>Avec un fond pâle, mettez un texte foncé et des fiches pâles.</Note>
                {COULEURS.map(([cle, label]) => <Couleur key={cle} label={label} valeur={config[cle] as string} onChange={v => maj(cle, v)} />)}
                <button type="button" style={{ ...styleBouton, width: '100%', marginBottom: 16 }} onClick={() => COULEURS.forEach(([cle]) => maj(cle, CONFIG_AGRICOLE_DEFAUT[cle]))}>Remettre les couleurs d’origine</button>
                <Titre>Police des titres</Titre>
                <Choix label="Police" valeur={config.police} options={[['cursive', 'Cursive (Dancing Script)'], ['serif', 'Serif (Cormorant Garamond)'], ['moderne', 'Moderne (Inter)']]} onChange={v => maj('police', v as ConfigAgricole['police'])} />
              </>
            )}

            {onglet === 'sections' && <Sections sections={config.sections} onChange={(l: SectionConfig[]) => maj('sections', l)} />}

            {onglet === 'produits' && (
              <>
                <Note>Les produits « vedettes » s’affichent à l’accueil ; tous les produits disponibles sont dans la page des produits. Aucune commande en ligne : le visiteur vous écrit.</Note>
                <Titre>Textes</Titre>
                {champ('produitsSousTitre', 'Petit titre', 60)}
                {champ('produitsTitre', 'Titre', 60)}
                {champ('voirToutTexte', 'Lien « voir tout » (vide = masqué)', 30)}
                {champ('filtreTousTexte', 'Nom du filtre qui montre tout', 30)}
                {champ('ecrireProduitTexte', 'Bouton dans la fiche (vide = masqué)', 60)}
                <Case label="Afficher les prix" coche={config.prixVisibles} onChange={v => maj('prixVisibles', v)} />
                <Titre>{`Produits (${config.produits.length})`}</Titre>
                <Liste<ProduitAgricole> elements={config.produits} max={60} ajouter="+ Ajouter un produit"
                  onChange={l => maj('produits', l.map((p, n) => (p.id ? p : { ...p, id: `p${Date.now()}-${n}` })))}
                  vide={{ id: '', nom: 'Nouveau produit', prix: 0, unite: 'kg', categorie: 'Légumes', methode: 'Pleine Terre', photo: '', description: '', disponible: true, vedette: false }}
                  rendu={(x, m) => (
                    <div key={x.id}>
                      <Champ label="Nom" valeur={x.nom} onChange={v => m({ nom: v })} max={80} />
                      <ChampPhoto label="Photo" valeur={x.photo} onChange={v => m({ photo: v })} outils={outils} />
                      <ChampPrix valeur={x.prix} onChange={v => m({ prix: v })} />
                      <Choix label="Unité" valeur={x.unite} options={options(UNITES, x.unite)} onChange={v => m({ unite: v })} />
                      <Champ label="Catégorie (sert aux filtres)" valeur={x.categorie} onChange={v => m({ categorie: v })} max={40} />
                      <Choix label="Méthode" valeur={x.methode} options={options(METHODES, x.methode)} onChange={v => m({ methode: v })} />
                      <Champ label="Description" valeur={x.description} onChange={v => m({ description: v })} max={500} lignes={3} />
                      <Case label="Disponible" coche={x.disponible} onChange={v => m({ disponible: v })} />
                      <Case label="Vedette (accueil)" coche={x.vedette} onChange={v => m({ vedette: v })} />
                    </div>
                  )} />
              </>
            )}

            {onglet === 'engagements' && (
              <>
                <Titre>Engagements à l’accueil</Titre>
                {engagements('engagements')}
                <Titre>Philosophie</Titre>
                {champ('philosophieSurtitre', 'Petit titre', 60)}
                {champ('philosophieTitre', 'Titre', 120)}
                {photo('philosophiePhoto', 'Photo de fond')}
              </>
            )}

            {onglet === 'ferme' && (
              <>
                <Titre>Notre histoire</Titre>
                {champ('fermeHistoireSousTitre', 'Petit titre', 60)}
                {champ('fermeHistoireTitre', 'Titre', 120)}
                {photo('fermeHistoirePhoto', 'Photo')}
                <Liste<{ texte: string }> elements={config.fermeHistoireTextes.map(texte => ({ texte }))} onChange={l => maj('fermeHistoireTextes', l.map(x => x.texte))} max={12} ajouter="+ Ajouter un paragraphe" vide={{ texte: '' }}
                  rendu={(x, m) => <Champ label="Paragraphe" valeur={x.texte} onChange={v => m({ texte: v })} max={1500} lignes={4} />} />
                <Titre>Nos engagements (page de la ferme)</Titre>
                {champ('fermeEngagementsSousTitre', 'Petit titre', 60)}
                {champ('fermeEngagementsTitre', 'Titre', 120)}
                {engagements('fermeEngagements')}
              </>
            )}

            {onglet === 'visite' && (
              <>
                <Titre>Visite à la ferme</Titre>
                {champ('visiteSurtitre', 'Petit titre', 60)}
                {champ('fermeVisiteTitre', 'Titre', 80)}
                {champ('fermeVisiteTexte', 'Texte d’invitation', 600, 4)}
                {champ('fermeAdresse', 'Adresse', 120)}
                {champ('fermeCp', 'Code postal', 12)}
                {champ('fermeVille', 'Ville, province', 80)}
                {champ('fermeHoraires', 'Heures de visite', 80)}
                {champ('visiteBouton', 'Bouton vers le formulaire (vide = masqué)', 40)}
                <Titre>Carte Google Maps</Titre>
                <Case label="Afficher la carte" coche={config.carteActive} onChange={v => maj('carteActive', v)} />
                {champ('coordGoogleMaps', 'Lien Google Maps (facultatif)', 1000, 3)}
                <Note>Vide : la carte suit l’adresse ci-dessus. Seul un lien Google Maps est accepté.</Note>
              </>
            )}

            {onglet === 'coordonnees' && (
              <>
                <Note>Les messages arrivent dans <strong>MESSAGERIE › Messages via formulaire contact</strong>. Les champs du formulaire se règlent aussi dans l’onglet <strong>✉️ Formulaire</strong>.</Note>
                <Titre>Coordonnées</Titre>
                {champ('contactSurtitre', 'Titre de la section', 60)}
                {champ('adresse', 'Adresse complète', 160)}
                {champ('telephone', 'Téléphone', 30)}
                {champ('email', 'Courriel', 120)}
                {champ('heures', 'Heures', 80)}
                <Titre>Textes du formulaire</Titre>
                {champ('formulaireTitre', 'Titre du formulaire', 60)}
                {champ('champPrenom', 'Champ « prénom »', 40)}
                {champ('champNom', 'Champ « nom »', 40)}
                {champ('champEmail', 'Champ « courriel »', 40)}
                {champ('champTelephone', 'Champ « téléphone »', 40)}
                {champ('champProduit', 'Liste des produits', 40)}
                {champ('champProduitChoix', 'Texte avant le choix du produit', 60)}
                {champ('champMessage', 'Champ « message »', 40)}
                {champ('champMessageExemple', 'Exemple pour le message', 100)}
                {champ('formulaireBouton', 'Bouton d’envoi', 60)}
                {champ('succesTitre', 'Titre après l’envoi', 60)}
                {champ('succesTexte', 'Message après l’envoi', 150, 2)}
              </>
            )}

            {onglet === 'menus' && (
              <>
                <Titre>Menu du haut</Titre>
                {champ('navAccueil', 'Accueil', 30)}
                {champ('navProduits', 'Produits', 30)}
                {champ('navFerme', 'Ferme', 30)}
                <Titre>Bas de page</Titre>
                {champ('sloganFooter', 'Texte sous le nom', 200, 2)}
                {champ('piedNavigation', 'Titre de la colonne navigation', 30)}
                {champ('piedAccueil', 'Lien accueil', 30)}
                {champ('piedProduits', 'Lien produits', 30)}
                {champ('piedFerme', 'Lien ferme', 30)}
                {champ('piedContact', 'Titre de la colonne contact', 30)}
                {champ('copyright', 'Mention de droits', 100)}
                <Titre>Add-ons</Titre>
                {champ('planningSurtitre', 'Réservation : petit titre', 40)}
                {champ('planningTitre', 'Réservation : titre', 60)}
                {champ('planningTitreAccent', 'Réservation : titre en couleur', 60)}
                {champ('planningBouton', 'Réservation : bouton vers le formulaire', 40)}
                {champ('abonnementSurtitre', 'Abonnements : petit titre', 40)}
                {champ('abonnementTitre', 'Abonnements : titre', 60)}
                {champ('abonnementTitreAccent', 'Abonnements : titre en couleur', 60)}
                {champ('partenairesTitre', 'Titre des partenaires', 60)}
                <Note>La politique de confidentialité se rédige dans <strong>Mes politiques</strong>.</Note>
              </>
            )}
          </>
        );
      }}
    />
  );
}