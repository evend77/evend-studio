// src/pages/gestionnaire/ConfigTemplateSalon.tsx
// e-Vend Studio — Page config du template « Salon de Coiffure & Beauté » (salon-coiffure)
// Le contenu est enregistré dans config.salon du site (les anciens réglages « à plat » sont repris au chargement).

import { useState } from 'react';
import TemplateSalon, { CONFIG_SALON_DEFAUT, completerSalon, lireConfigSalon } from '../../templates/TemplateSalon';
import type { ConfigSalon, ServiceSalon, MembreSalon, ValeurSalon } from '../../templates/TemplateSalon';
import CadreEditeurVitrine, { Champ, ChampPhoto, Liste, Titre, styleBouton } from './CadreEditeurVitrine';

const ONGLETS = [
  { id: 'identite', nom: '🏷️ Accueil' },
  { id: 'apparence', nom: '🎨 Apparence' },
  { id: 'apropos', nom: '📖 À propos' },
  { id: 'services', nom: '✂️ Services' },
  { id: 'equipe', nom: '👥 Équipe' },
  { id: 'galerie', nom: '📸 Galerie' },
  { id: 'espace', nom: '🛋️ L’espace' },
  { id: 'reservations', nom: '📅 Réservations' },
  { id: 'contact', nom: '📍 Contact' },
];

const PALETTES = [
  { nom: 'Violet & Citron', cp: '#7b7cb6', ca: '#d4e44a', cf: '#f5f0e8', cs: '#5c5ca0', ct: '#1a1a1a' },
  { nom: 'Olive & Sable', cp: '#8b7355', ca: '#e8d5a3', cf: '#faf7f2', cs: '#6b5b40', ct: '#1a1a1a' },
  { nom: 'Rose & Or', cp: '#c9738a', ca: '#f5d47a', cf: '#fdf8f6', cs: '#a85b70', ct: '#1a1a1a' },
  { nom: 'Noir & Crème', cp: '#1a1a1a', ca: '#f5f0e8', cf: '#f5f0e8', cs: '#0d0d0d', ct: '#1a1a1a' },
  { nom: 'Vert Sauge', cp: '#6b8c7a', ca: '#d4e8a3', cf: '#f2f7f4', cs: '#4a6b58', ct: '#1a1a1a' },
  { nom: 'Bleu Ardoise', cp: '#5b7fa6', ca: '#d4e4f5', cf: '#f0f5fa', cs: '#3a5c80', ct: '#1a1a1a' },
];

const COULEURS = [
  { champ: 'couleurPrimaire', libelle: 'Primaire (barre du haut, sections)' },
  { champ: 'couleurAccent', libelle: 'Accent (boutons, pastilles)' },
  { champ: 'couleurFond', libelle: 'Fond des pages' },
  { champ: 'couleurTexte', libelle: 'Texte' },
] as const;

type Maj = <K extends keyof ConfigSalon>(champ: K, valeur: ConfigSalon[K]) => void;
type CleTexte = { [K in keyof ConfigSalon]-?: ConfigSalon[K] extends string ? K : never }[keyof ConfigSalon];

function Note({ children }: { children: React.ReactNode }) {
  return <p style={{ fontSize: 13, color: '#555', background: '#f7f7f5', borderRadius: 8, padding: 12, marginTop: 0 }}>{children}</p>;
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

export default function ConfigTemplateSalon({ vendeurId, onSauvegarde }: Props) {
  return (
    <CadreEditeurVitrine<ConfigSalon>
      vendeurId={vendeurId}
      cle="salon"
      nom="votre site"
      defaut={CONFIG_SALON_DEFAUT}
      completer={completerSalon}
      lire={lireConfigSalon}
      onSauvegarde={onSauvegarde}
      onglets={ONGLETS}
      apercu={config => <TemplateSalon config={config} vendeurId={Number(vendeurId)} isPreview />}
      panneau={(onglet, config, maj: Maj, outils) => {
        const champ = (cle: CleTexte, label: string, max = 80, lignes?: number, aide?: string) => (
          <Champ key={cle} label={label} valeur={config[cle]} onChange={v => maj(cle, v)} max={max} lignes={lignes} aide={aide} />
        );
        const photo = (cle: CleTexte, label: string) => <ChampPhoto label={label} valeur={config[cle]} onChange={v => maj(cle, v)} outils={outils} />;

        return (
          <>
            {onglet === 'identite' && (
              <>
                <Titre>Votre salon</Titre>
                {champ('nomSalon', 'Nom du salon', 50)}
                {photo('logoUrl', 'Logo en image (facultatif)')}
                {champ('slogan', 'Slogan (le dernier mot est en italique)', 100)}
                {champ('description', 'Description', 300, 3)}
                {photo('photoHero', 'Grande photo du haut (aussi sur la page Contact)')}
                {champ('boutonReservationTexte', 'Texte du bouton réserver', 40)}
                {champ('boutonServicesTexte', 'Texte du bouton services', 40)}
                {champ('bandeau', 'Bandeau défilant (séparer par des virgules)', 250, 2, 'Vide = pas de bandeau.')}
                <Titre>Appel à réserver (bas de l’accueil)</Titre>
                {champ('ctaTitre', 'Titre (le nom du salon suit)', 80)}
                <Reinitialiser onConfirmer={() => (Object.keys(CONFIG_SALON_DEFAUT) as (keyof ConfigSalon)[]).forEach(k => maj(k, CONFIG_SALON_DEFAUT[k]))} />
              </>
            )}

            {onglet === 'apparence' && (
              <>
                <Titre>Palettes</Titre>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {PALETTES.map(p => (
                    <button key={p.nom} type="button" aria-pressed={config.couleurPrimaire === p.cp && config.couleurAccent === p.ca}
                      onClick={() => { maj('couleurPrimaire', p.cp); maj('couleurAccent', p.ca); maj('couleurFond', p.cf); maj('couleurFondSombre', p.cs); maj('couleurTexte', p.ct); }}
                      style={{ ...styleBouton, flex: '1 1 130px', display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ width: 20, height: 20, borderRadius: 5, background: p.cp, border: `4px solid ${p.ca}`, flexShrink: 0 }} />{p.nom}
                    </button>
                  ))}
                </div>
                <Titre>Couleurs</Titre>
                {COULEURS.map(({ champ: c, libelle }) => (
                  <div key={c} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                    <input type="color" aria-label={libelle} value={config[c]} onChange={e => maj(c, e.target.value)} style={{ width: 46, height: 36, border: '1.5px solid #e5e7eb', borderRadius: 8, padding: 2, cursor: 'pointer' }} />
                    <span style={{ fontSize: 14 }}>{libelle}</span>
                  </div>
                ))}
              </>
            )}

            {onglet === 'apropos' && (
              <>
                {champ('aproposSurtitre', 'Petit titre (accueil)', 40)}
                {champ('histoireSurtitre', 'Petit titre (page À propos)', 40)}
                {champ('aPropsTitre', 'Titre (à partir du 4e mot : en couleur)', 80)}
                {champ('aPropsTexte1', 'Paragraphe 1 (aussi en bas de page)', 500, 3)}
                {champ('aPropsTexte2', 'Paragraphe 2 (italique)', 300, 2)}
                {photo('photoAPropos1', 'Photo 1 (page de livre, avant)')}
                {photo('photoAPropos2', 'Photo 2 (page de livre, arrière)')}
                <Titre>Nos valeurs (page À propos)</Titre>
                <Liste<ValeurSalon> elements={config.valeurs} onChange={l => maj('valeurs', l)} max={3} ajouter="+ Ajouter une valeur" vide={{ icone: '✨', titre: '', texte: '' }}
                  rendu={(v, m) => (
                    <>
                      <Champ label="Emoji" valeur={v.icone} onChange={x => m({ icone: x })} max={8} />
                      <Champ label="Titre" valeur={v.titre} onChange={x => m({ titre: x })} max={50} />
                      <Champ label="Texte" valeur={v.texte} onChange={x => m({ texte: x })} max={250} lignes={2} />
                    </>
                  )} />
              </>
            )}

            {onglet === 'services' && (
              <>
                <Titre>Textes de la section</Titre>
                {champ('servicesSurtitre', 'Petit titre', 40)}
                {champ('servicesTitre', 'Titre (1re partie)', 40)}
                {champ('servicesTitreAccent', 'Titre (2e partie, italique)', 40)}
                {champ('servicesTexte', 'Texte ({nom} = nom du salon)', 300, 3)}
                {champ('pageServicesTitre', 'Titre de la page Services (1re partie)', 40)}
                {champ('pageServicesTitreAccent', 'Titre de la page Services (2e partie)', 40)}
                <Titre>Services</Titre>
                <Liste<ServiceSalon> elements={config.services} onChange={l => maj('services', l)} max={20} ajouter="+ Ajouter un service" vide={{ nom: '', sousNom: '', description: '', prix: '', duree: '', photo: '', categorie: '' }}
                  rendu={(s, m) => (
                    <>
                      <Champ label="Nom" valeur={s.nom} onChange={v => m({ nom: v })} max={60} />
                      <Champ label="Sous-titre (techniques)" valeur={s.sousNom} onChange={v => m({ sousNom: v })} max={80} />
                      <Champ label="Catégorie (filtre)" valeur={s.categorie} onChange={v => m({ categorie: v })} max={30} />
                      <Champ label="Description" valeur={s.description} onChange={v => m({ description: v })} max={300} lignes={2} />
                      <Champ label="Prix" valeur={s.prix} onChange={v => m({ prix: v })} max={30} />
                      <Champ label="Durée" valeur={s.duree} onChange={v => m({ duree: v })} max={20} />
                      <ChampPhoto label="Photo" valeur={s.photo} onChange={v => m({ photo: v })} outils={outils} />
                    </>
                  )} />
              </>
            )}

            {onglet === 'equipe' && (
              <>
                <Note>Les noms de l’équipe forment aussi la liste « Styliste » lors d’une réservation.</Note>
                {champ('equipeSurtitre', 'Petit titre', 40)}
                {champ('equipeTitre', 'Titre (1re partie)', 40)}
                {champ('equipeTitreAccent', 'Titre (2e partie, italique)', 40)}
                <Liste<MembreSalon> elements={config.equipe} onChange={l => maj('equipe', l)} max={12} ajouter="+ Ajouter un membre" vide={{ nom: '', role: '', photo: '' }}
                  rendu={(x, m) => (
                    <>
                      <Champ label="Nom" valeur={x.nom} onChange={v => m({ nom: v })} max={50} />
                      <Champ label="Rôle" valeur={x.role} onChange={v => m({ role: v })} max={50} />
                      <ChampPhoto label="Photo" valeur={x.photo} onChange={v => m({ photo: v })} outils={outils} />
                    </>
                  )} />
              </>
            )}

            {onglet === 'galerie' && (
              <>
                {champ('galerieTitre', 'Titre (1re partie)', 40)}
                {champ('galerieTitreAccent', 'Titre (2e partie, italique)', 40)}
                {champ('galerieTexte', 'Texte', 250, 2)}
                <Liste<{ url: string }> elements={config.galerie.map(url => ({ url }))} onChange={l => maj('galerie', l.map(x => x.url))} max={20} ajouter="+ Ajouter une photo" vide={{ url: '' }}
                  rendu={(p, m) => <ChampPhoto label="Photo" valeur={p.url} onChange={v => m({ url: v })} outils={outils} />} />
              </>
            )}

            {onglet === 'espace' && (
              <>
                {champ('espaceSurtitre', 'Petit titre', 40)}
                {champ('espaceTitre', 'Titre (1re partie)', 40)}
                {champ('espaceTitreAccent', 'Titre (2e partie, italique)', 40)}
                {champ('espaceTexte1', 'Paragraphe 1', 400, 3)}
                {champ('espaceTexte2', 'Paragraphe 2', 400, 3)}
                <Note>Les 2 photos de cette section sont celles de l’onglet « À propos ».</Note>
              </>
            )}

            {onglet === 'reservations' && (
              <>
                <Note>
                  La réservation en ligne demande l’add-on <strong>Vitrine Réservation</strong> : vos disponibilités se créent dans <strong>VITRINE › Vitrine Réservation</strong>.
                  Sans l’add-on, les visiteurs envoient une demande de rendez-vous dans <strong>MESSAGERIE › Messages via formulaire contact</strong>.
                  Aucun courriel n’est envoyé tant que votre serveur SMTP n’est pas configuré.
                </Note>
                {champ('messageReservation', 'Message d’introduction', 300, 3)}
              </>
            )}

            {onglet === 'contact' && (
              <>
                {champ('adresse', 'Adresse', 120)}
                {champ('ville', 'Ville et code postal', 80)}
                {champ('telephone', 'Téléphone', 30)}
                {champ('email', 'Courriel', 120)}
                {champ('horaires', 'Heures d’ouverture', 120)}
                {champ('instagramHandle', 'Instagram (affiché en texte, vide = masqué)', 60)}
              </>
            )}
          </>
        );
      }}
    />
  );
}