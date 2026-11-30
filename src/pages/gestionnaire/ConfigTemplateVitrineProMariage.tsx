// src/pages/gestionnaire/ConfigTemplateVitrineProMariage.tsx
// e-Vend Studio — Page config du template « Pro Mariage » (vitrine-pro-mariage)
// Le contenu est enregistré dans config.proMariage du site (les anciens réglages « à plat » sont repris au chargement).

import TemplateVitrineProMariage, { CONFIG_VITRINE_PRO_MARIAGE_DEFAUT, completerProMariage, lireConfigProMariage } from '../../templates/TemplateVitrineProMariage';
import type { ConfigVitrineProMariage, EtapeHistoire, EtapeCeremonie, Temoin, FAQ } from '../../templates/TemplateVitrineProMariage';
import CadreEditeurVitrine, { Champ, ChampPhoto, Liste, Titre, styleBouton, styleChamp } from './CadreEditeurVitrine';

const ONGLETS = [
  { id: 'couple', nom: '💑 Couple' },
  { id: 'date', nom: '📅 Date et lieu' },
  { id: 'histoire', nom: '📖 Histoire' },
  { id: 'ceremonie', nom: '💍 Cérémonie' },
  { id: 'proches', nom: '👥 Proches' },
  { id: 'galerie', nom: '🖼️ Galerie' },
  { id: 'etiquette', nom: '📋 Étiquette' },
  { id: 'rsvp', nom: '💌 RSVP et contact' },
  { id: 'apparence', nom: '🎨 Apparence' },
];

const COULEURS = [
  { champ: 'couleurPrincipale', libelle: 'Couleur principale (boutons, cœur)' },
  { champ: 'couleurAccent', libelle: 'Couleur d’accent (petits titres)' },
  { champ: 'couleurFond', libelle: 'Fond de page' },
  { champ: 'couleurTexte', libelle: 'Texte' },
] as const;

const POLICES = [
  { v: 'manuscrite', nom: 'Manuscrite', famille: "'Dancing Script', cursive" },
  { v: 'classique', nom: 'Classique', famille: "'Cormorant Garamond', serif" },
  { v: 'moderne', nom: 'Moderne', famille: "'Inter', sans-serif" },
] as const;

const etiquette = { display: 'block', fontSize: 12, fontWeight: 700, color: '#333', marginBottom: 5 } as const;

interface Props {
  vendeurId: string;
  onSauvegarde: (config: any) => Promise<void>;
}

export default function ConfigTemplateVitrineProMariage({ vendeurId, onSauvegarde }: Props) {
  return (
    <CadreEditeurVitrine<ConfigVitrineProMariage>
      vendeurId={vendeurId}
      cle="proMariage"
      nom="votre site"
      defaut={CONFIG_VITRINE_PRO_MARIAGE_DEFAUT}
      completer={completerProMariage}
      lire={lireConfigProMariage}
      onSauvegarde={onSauvegarde}
      onglets={ONGLETS}
      apercu={config => <TemplateVitrineProMariage config={config} vendeurId={Number(vendeurId)} isPreview />}
      panneau={(onglet, config, maj, outils) => (
        <>
          {onglet === 'couple' && (
            <>
              <Titre>Les mariés</Titre>
              <Champ label="Prénom 1" valeur={config.prenomMarie1} onChange={v => maj('prenomMarie1', v)} max={30} />
              <Champ label="Prénom 2" valeur={config.prenomMarie2} onChange={v => maj('prenomMarie2', v)} max={30} />
              <Champ label="Annonce (haut et bas de page)" valeur={config.heroAnnonce} onChange={v => maj('heroAnnonce', v)} max={60} />
              <ChampPhoto label="Grande photo d’accueil" valeur={config.heroPhoto} onChange={v => maj('heroPhoto', v)} outils={outils} />
              <Titre>Section « Le couple »</Titre>
              <Champ label="Message d’accueil" valeur={config.coupleMessage} onChange={v => maj('coupleMessage', v)} max={140} lignes={2} />
              <ChampPhoto label="Photo de gauche" valeur={config.photo1} onChange={v => maj('photo1', v)} outils={outils} />
              <ChampPhoto label="Photo de droite" valeur={config.photo2} onChange={v => maj('photo2', v)} outils={outils} />
              <Champ label="Citation" valeur={config.citation} onChange={v => maj('citation', v)} max={300} lignes={3} />
              <Champ label="Description" valeur={config.coupleDescription} onChange={v => maj('coupleDescription', v)} max={400} lignes={3} />
            </>
          )}

          {onglet === 'date' && (
            <>
              <Titre>Le grand jour</Titre>
              <label style={{ display: 'block', marginBottom: 12 }}>
                <span style={etiquette}>Date et heure (compte à rebours)</span>
                <input type="datetime-local" value={config.dateMariage.slice(0, 16)} onChange={e => maj('dateMariage', e.target.value ? `${e.target.value}:00` : '')} style={styleChamp} />
              </label>
              <Champ label="Heure affichée" valeur={config.heureMariage} onChange={v => maj('heureMariage', v)} placeholder="14h00" max={30} />
              <Champ label="Nom du lieu" valeur={config.lieu} onChange={v => maj('lieu', v)} max={120} />
              <Champ label="Adresse (bas de page, lien vers la carte)" valeur={config.adresse} onChange={v => maj('adresse', v)} max={160} aide="Laissez vide pour ne rien afficher." />
              <Champ label="Téléphone" valeur={config.telephone} onChange={v => maj('telephone', v)} max={30} />
              <Champ label="Droits d’auteur" valeur={config.copyright} onChange={v => maj('copyright', v)} max={100} />
            </>
          )}

          {onglet === 'histoire' && (
            <>
              <Champ label="Titre de la section" valeur={config.histoireTitre} onChange={v => maj('histoireTitre', v)} max={120} lignes={2} />
              <Liste<EtapeHistoire> elements={config.histoire} onChange={l => maj('histoire', l)} max={8} ajouter="+ Ajouter une étape" vide={{ titre: '', description: '', date: '' }}
                rendu={(e, m) => (
                  <>
                    <Champ label="Titre" valeur={e.titre} onChange={v => m({ titre: v })} max={60} />
                    <Champ label="Date" valeur={e.date || ''} onChange={v => m({ date: v })} placeholder="Septembre 2021" max={40} />
                    <Champ label="Description" valeur={e.description} onChange={v => m({ description: v })} lignes={3} max={400} />
                  </>
                )} />
            </>
          )}

          {onglet === 'ceremonie' && (
            <>
              <Champ label="Titre de la section" valeur={config.ceremonieTitre} onChange={v => maj('ceremonieTitre', v)} max={120} lignes={2} />
              <Liste<EtapeCeremonie> elements={config.etapesCeremonie} onChange={l => maj('etapesCeremonie', l)} max={8} ajouter="+ Ajouter une étape" vide={{ numero: '', titre: '', description: '', heure: '', lieu: '', photo: '' }}
                rendu={(e, m) => (
                  <>
                    <Champ label="Titre" valeur={e.titre} onChange={v => m({ titre: v })} max={60} />
                    <Champ label="Heure" valeur={e.heure} onChange={v => m({ heure: v })} placeholder="14h00 — 15h00" max={40} />
                    <Champ label="Lieu" valeur={e.lieu} onChange={v => m({ lieu: v })} max={100} />
                    <Champ label="Description" valeur={e.description} onChange={v => m({ description: v })} lignes={3} max={400} />
                    <ChampPhoto label="Photo" valeur={e.photo} onChange={v => m({ photo: v })} outils={outils} />
                  </>
                )} />
            </>
          )}

          {onglet === 'proches' && (
            <>
              <Champ label="Petit titre" valeur={config.temoinsDescription} onChange={v => maj('temoinsDescription', v)} max={40} />
              <Champ label="Titre de la section" valeur={config.temoinsTitre} onChange={v => maj('temoinsTitre', v)} max={120} lignes={2} />
              <Liste<Temoin> elements={config.temoins} onChange={l => maj('temoins', l)} max={12} ajouter="+ Ajouter un proche" vide={{ nom: '', role: '', photo: '' }}
                rendu={(t, m) => (
                  <>
                    <Champ label="Nom" valeur={t.nom} onChange={v => m({ nom: v })} max={50} />
                    <Champ label="Rôle" valeur={t.role} onChange={v => m({ role: v })} max={50} />
                    <ChampPhoto label="Photo" valeur={t.photo} onChange={v => m({ photo: v })} outils={outils} />
                  </>
                )} />
            </>
          )}

          {onglet === 'galerie' && (
            <>
              <Champ label="Titre de la galerie" valeur={config.galerieTitre} onChange={v => maj('galerieTitre', v)} max={140} lignes={3} />
              <p style={{ fontSize: 12, color: '#888' }}>Les photos 1 et 4 s’affichent en plus grand sur ordinateur.</p>
              <Liste<{ url: string }> elements={config.galeriePhotos.map(url => ({ url }))} onChange={l => maj('galeriePhotos', l.map(x => x.url))} max={24} ajouter="+ Ajouter une photo" vide={{ url: '' }}
                rendu={(p, m) => <ChampPhoto label="Photo" valeur={p.url} onChange={v => m({ url: v })} outils={outils} />} />
            </>
          )}

          {onglet === 'etiquette' && (
            <>
              <Champ label="Titre de la section" valeur={config.faqTitre} onChange={v => maj('faqTitre', v)} max={120} lignes={2} />
              <ChampPhoto label="Photo" valeur={config.faqPhoto} onChange={v => maj('faqPhoto', v)} outils={outils} />
              <Liste<FAQ> elements={config.faq} onChange={l => maj('faq', l)} max={15} ajouter="+ Ajouter une question" vide={{ question: '', reponse: '' }}
                rendu={(f, m) => (
                  <>
                    <Champ label="Question" valeur={f.question} onChange={v => m({ question: v })} max={120} />
                    <Champ label="Réponse" valeur={f.reponse} onChange={v => m({ reponse: v })} lignes={4} max={800} />
                  </>
                )} />
            </>
          )}

          {onglet === 'rsvp' && (
            <>
              <p style={{ fontSize: 13, color: '#555', background: '#f7f7f5', borderRadius: 8, padding: 12 }}>
                Les réponses RSVP et les messages arrivent dans <strong>MESSAGERIE › Messages via formulaire contact</strong>. Aucun courriel n’est envoyé.
              </p>
              <Titre>RSVP</Titre>
              <Champ label="Texte du bouton" valeur={config.boutonRSVP} onChange={v => maj('boutonRSVP', v)} max={40} />
              <Champ label="Titre de la fenêtre" valeur={config.rsvpTitre} onChange={v => maj('rsvpTitre', v)} max={60} />
              <Champ label="Instructions (date limite)" valeur={config.rsvpDescription} onChange={v => maj('rsvpDescription', v)} max={300} lignes={3} />
              <Titre>Contact</Titre>
              <Champ label="Titre" valeur={config.contactTitre} onChange={v => maj('contactTitre', v)} max={60} />
              <Champ label="Texte" valeur={config.contactTexte} onChange={v => maj('contactTexte', v)} max={300} lignes={3} />
            </>
          )}

          {onglet === 'apparence' && (
            <>
              <Titre>Couleurs</Titre>
              {COULEURS.map(({ champ, libelle }) => (
                <div key={champ} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                  <input type="color" aria-label={libelle} value={config[champ]} onChange={e => maj(champ, e.target.value)} style={{ width: 46, height: 36, border: '1.5px solid #e5e7eb', borderRadius: 8, padding: 2, cursor: 'pointer' }} />
                  <span style={{ fontSize: 14 }}>{libelle}</span>
                </div>
              ))}
              <button type="button" style={styleBouton} onClick={() => COULEURS.forEach(({ champ }) => maj(champ, CONFIG_VITRINE_PRO_MARIAGE_DEFAUT[champ]))}>Remettre les couleurs d’origine</button>
              <Titre>Police des titres</Titre>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {POLICES.map(p => (
                  <button key={p.v} type="button" aria-pressed={config.police === p.v} onClick={() => maj('police', p.v)}
                    style={{ ...styleBouton, flex: '1 1 90px', fontFamily: p.famille, fontSize: 17, borderColor: config.police === p.v ? '#8b6914' : '#e5e7eb', borderWidth: 2 }}>{p.nom}</button>
                ))}
              </div>
            </>
          )}
        </>
      )}
    />
  );
}