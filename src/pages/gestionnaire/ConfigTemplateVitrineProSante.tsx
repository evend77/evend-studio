// src/pages/gestionnaire/ConfigTemplateVitrineProSante.tsx
// e-Vend Studio — Page config du template « Pro Santé / Clinique » (vitrine-pro-sante)
// Le contenu est enregistré dans config.proSante du site (les anciens réglages « à plat » sont repris au chargement).

import TemplateVitrineProSante, { CONFIG_VITRINE_PRO_SANTE_DEFAUT, adresseCarte, completerProSante, lireConfigProSante } from '../../templates/TemplateVitrineProSante';
import type { ConfigVitrineProSante, ServiceSante, AvantageClinik, MedecinSante, TemoignageSante, FAQSante, StatSante } from '../../templates/TemplateVitrineProSante';
import CadreEditeurVitrine, { Champ, ChampPhoto, Liste, Titre, styleBouton } from './CadreEditeurVitrine';

const ONGLETS = [
  { id: 'accueil', nom: '🏥 Accueil' },
  { id: 'services', nom: '➕ Services' },
  { id: 'avantages', nom: '💙 Avantages' },
  { id: 'equipe', nom: '👨‍⚕️ Équipe' },
  { id: 'temoignages', nom: '⭐ Témoignages' },
  { id: 'faq', nom: '❓ FAQ' },
  { id: 'contact', nom: '📍 Contact' },
  { id: 'apparence', nom: '🎨 Apparence' },
];

const COULEURS = [
  { champ: 'couleurPrincipale', libelle: 'Couleur principale (boutons, accents)' },
  { champ: 'couleurSecondaire', libelle: 'Couleur secondaire (fond du contact)' },
  { champ: 'couleurFond', libelle: 'Fond des sections alternées' },
  { champ: 'couleurTexte', libelle: 'Texte' },
] as const;

const POLICES = [
  { v: 'moderne', nom: 'Inter', famille: "'Inter', sans-serif" },
  { v: 'classique', nom: 'Playfair', famille: "'Playfair Display', serif" },
  { v: 'sans', nom: 'DM Sans', famille: "'DM Sans', sans-serif" },
] as const;

const avis = { fontSize: 13, color: '#555', background: '#f7f7f5', borderRadius: 8, padding: 12, lineHeight: 1.55 } as const;

interface Props {
  vendeurId: string;
  onSauvegarde: (config: any) => Promise<void>;
}

export default function ConfigTemplateVitrineProSante({ vendeurId, onSauvegarde }: Props) {
  return (
    <CadreEditeurVitrine<ConfigVitrineProSante>
      vendeurId={vendeurId}
      cle="proSante"
      nom="votre site"
      defaut={CONFIG_VITRINE_PRO_SANTE_DEFAUT}
      completer={completerProSante}
      lire={lireConfigProSante}
      onSauvegarde={onSauvegarde}
      onglets={ONGLETS}
      apercu={config => <TemplateVitrineProSante config={config} vendeurId={Number(vendeurId)} isPreview />}
      panneau={(onglet, config, maj, outils) => (
        <>
          {onglet === 'accueil' && (
            <>
              <Titre>Votre clinique</Titre>
              <Champ label="Nom de la clinique" valeur={config.nomClinique} onChange={v => maj('nomClinique', v)} max={60} />
              <Champ label="Slogan (au-dessus du grand titre)" valeur={config.sloganClinique} onChange={v => maj('sloganClinique', v)} max={100} />
              <ChampPhoto label="Logo (facultatif)" valeur={config.logoUrl} onChange={v => maj('logoUrl', v)} outils={outils} />
              <Titre>Grand titre</Titre>
              <Champ label="Première ligne" valeur={config.heroTitre1} onChange={v => maj('heroTitre1', v)} max={50} />
              <Champ label="Mot en couleur (dans la 1re ligne)" valeur={config.heroAccent} onChange={v => maj('heroAccent', v)} max={30} />
              <Champ label="Deuxième ligne" valeur={config.heroTitre2} onChange={v => maj('heroTitre2', v)} max={60} />
              <Champ label="Description" valeur={config.heroDescription} onChange={v => maj('heroDescription', v)} max={300} lignes={3} />
              <Champ label="Texte du bouton" valeur={config.heroBouton} onChange={v => maj('heroBouton', v)} max={30} aide="Mène à la réservation si l’add-on est actif, sinon au formulaire." />
              <ChampPhoto label="Grande photo" valeur={config.heroPhoto} onChange={v => maj('heroPhoto', v)} outils={outils} />
              <Champ label="Pastille sur la photo (facultatif)" valeur={config.badgeHero} onChange={v => maj('badgeHero', v)} max={50} placeholder="Nouveaux patients acceptés" aide="Texte fixe : il ne change pas selon l’heure. Vide = rien." />
              <Titre>À propos et statistiques</Titre>
              <Champ label="Phrase d’impact" valeur={config.phraseImpact} onChange={v => maj('phraseImpact', v)} max={300} lignes={3} />
              <Liste<StatSante> elements={config.stats} onChange={l => maj('stats', l)} max={6} ajouter="+ Ajouter une statistique" vide={{ valeur: '', label: '' }}
                rendu={(s, m) => (
                  <>
                    <Champ label="Chiffre" valeur={s.valeur} onChange={v => m({ valeur: v })} max={12} />
                    <Champ label="Libellé" valeur={s.label} onChange={v => m({ label: v })} max={40} />
                  </>
                )} />
            </>
          )}

          {onglet === 'services' && (
            <>
              <Champ label="Titre (en couleur)" valeur={config.servicesTitre1} onChange={v => maj('servicesTitre1', v)} max={50} />
              <Champ label="Suite du titre" valeur={config.servicesTitre2} onChange={v => maj('servicesTitre2', v)} max={60} />
              <Liste<ServiceSante> elements={config.services} onChange={l => maj('services', l)} max={15} ajouter="+ Ajouter un service" vide={{ icone: '➕', titre: '', description: '' }}
                rendu={(s, m) => (
                  <>
                    <Champ label="Icône (emoji)" valeur={s.icone} onChange={v => m({ icone: v })} max={4} />
                    <Champ label="Titre" valeur={s.titre} onChange={v => m({ titre: v })} max={50} />
                    <Champ label="Description" valeur={s.description} onChange={v => m({ description: v })} max={300} lignes={3} />
                  </>
                )} />
            </>
          )}

          {onglet === 'avantages' && (
            <>
              <Champ label="Début du titre" valeur={config.avantagesTitre1} onChange={v => maj('avantagesTitre1', v)} max={60} />
              <Champ label="Suite (2 premiers mots en couleur)" valeur={config.avantagesTitre2} onChange={v => maj('avantagesTitre2', v)} max={80} />
              <Liste<AvantageClinik> elements={config.avantages} onChange={l => maj('avantages', l)} max={6} ajouter="+ Ajouter un avantage" vide={{ icone: '🏥', titre: '', description: '', photo: '', bouton: 'En savoir plus' }}
                rendu={(a, m) => (
                  <>
                    <Champ label="Icône (emoji)" valeur={a.icone} onChange={v => m({ icone: v })} max={4} />
                    <Champ label="Titre" valeur={a.titre} onChange={v => m({ titre: v })} max={50} />
                    <Champ label="Description" valeur={a.description} onChange={v => m({ description: v })} max={300} lignes={3} />
                    <Champ label="Texte du bouton" valeur={a.bouton} onChange={v => m({ bouton: v })} max={40} />
                    <ChampPhoto label="Photo" valeur={a.photo} onChange={v => m({ photo: v })} outils={outils} />
                  </>
                )} />
            </>
          )}

          {onglet === 'equipe' && (
            <>
              <Champ label="Titre (2 premiers mots en couleur)" valeur={config.equipeTitre1} onChange={v => maj('equipeTitre1', v)} max={60} />
              <Champ label="Suite du titre" valeur={config.equipeTitre2} onChange={v => maj('equipeTitre2', v)} max={60} />
              <Liste<MedecinSante> elements={config.equipe} onChange={l => maj('equipe', l)} max={16} ajouter="+ Ajouter un membre" vide={{ nom: '', specialite: '', photo: '' }}
                rendu={(x, m) => (
                  <>
                    <Champ label="Nom" valeur={x.nom} onChange={v => m({ nom: v })} max={60} />
                    <Champ label="Spécialité" valeur={x.specialite} onChange={v => m({ specialite: v })} max={60} />
                    <ChampPhoto label="Photo" valeur={x.photo} onChange={v => m({ photo: v })} outils={outils} />
                  </>
                )} />
            </>
          )}

          {onglet === 'temoignages' && (
            <>
              <div role="note" style={{ ...avis, background: '#fef3c7', border: '1px solid #f59e0b', color: '#78350f', marginBottom: 14 }}>
                <strong>⚠️ Avant de publier un témoignage</strong><br />
                En santé, la publicité est encadrée par les ordres professionnels. Chez les médecins du Québec, un règlement interdit d’utiliser un témoignage d’appui « de façon intempestive ».
                Vérifiez les règles à jour de votre ordre. Publiez seulement de vrais témoignages, avec le consentement écrit de la personne, sans renseignement sur sa santé qu’elle n’a pas accepté de rendre public.
                Cet avertissement n’est pas un avis juridique.
                <br />Sans témoignage, la section est masquée.
              </div>
              <Champ label="Titre (2 derniers mots en couleur)" valeur={config.temoignagesTitre} onChange={v => maj('temoignagesTitre', v)} max={60} />
              <Liste<TemoignageSante> elements={config.temoignages} onChange={l => maj('temoignages', l)} max={10} ajouter="+ Ajouter un témoignage" vide={{ nom: '', role: 'Patient', photo: '', texte: '' }}
                rendu={(t, m) => (
                  <>
                    <Champ label="Nom" valeur={t.nom} onChange={v => m({ nom: v })} max={60} />
                    <Champ label="Rôle" valeur={t.role} onChange={v => m({ role: v })} max={40} />
                    <Champ label="Témoignage" valeur={t.texte} onChange={v => m({ texte: v })} max={500} lignes={4} />
                    <ChampPhoto label="Photo (facultatif)" valeur={t.photo} onChange={v => m({ photo: v })} outils={outils} />
                  </>
                )} />
            </>
          )}

          {onglet === 'faq' && (
            <>
              <Champ label="Titre (dernier mot en couleur)" valeur={config.faqTitre} onChange={v => maj('faqTitre', v)} max={60} />
              <Liste<FAQSante> elements={config.faq} onChange={l => maj('faq', l)} max={20} ajouter="+ Ajouter une question" vide={{ question: '', reponse: '' }}
                rendu={(f, m) => (
                  <>
                    <Champ label="Question" valeur={f.question} onChange={v => m({ question: v })} max={150} />
                    <Champ label="Réponse" valeur={f.reponse} onChange={v => m({ reponse: v })} max={800} lignes={4} />
                  </>
                )} />
            </>
          )}

          {onglet === 'contact' && (
            <>
              <p style={avis}>Les messages arrivent dans <strong>MESSAGERIE › Messages via formulaire contact</strong>. Aucun courriel n’est envoyé.</p>
              <Champ label="Titre de la section" valeur={config.contactTitre} onChange={v => maj('contactTitre', v)} max={60} />
              <Champ label="Description" valeur={config.contactDescription} onChange={v => maj('contactDescription', v)} max={200} lignes={2} />
              <Titre>Coordonnées affichées (vide = masqué)</Titre>
              <Champ label="Courriel" valeur={config.email} onChange={v => maj('email', v)} max={120} />
              <Champ label="Téléphone" valeur={config.telephone} onChange={v => maj('telephone', v)} max={30} />
              <Champ label="Adresse" valeur={config.adresse} onChange={v => maj('adresse', v)} max={160} />
              <Champ label="Heures d’ouverture" valeur={config.heures} onChange={v => maj('heures', v)} max={200} lignes={2} />
              <Titre>Carte Google Maps</Titre>
              <Champ label="Adresse à montrer sur la carte" valeur={config.carteAdresseQuery.replace(/\+/g, ' ')} onChange={v => maj('carteAdresseQuery', v)} max={160} aide="Vide = l’adresse ci-dessus." />
              {adresseCarte(config) && <iframe src={adresseCarte(config)} title="Aperçu de la carte" loading="lazy" style={{ width: '100%', height: 180, border: 0, borderRadius: 8, marginBottom: 12 }} />}
              <ChampPhoto label="Photo de la clinique (à côté de la carte)" valeur={config.photoClinik} onChange={v => maj('photoClinik', v)} outils={outils} />
              <Titre>Réseaux sociaux (vide = masqué)</Titre>
              <Champ label="Instagram" valeur={config.instagram} onChange={v => maj('instagram', v)} placeholder="nom du compte ou adresse" max={200} />
              <Champ label="Facebook" valeur={config.facebook} onChange={v => maj('facebook', v)} placeholder="nom du compte ou adresse" max={200} />
              <Champ label="YouTube" valeur={config.youtube} onChange={v => maj('youtube', v)} placeholder="nom de la chaîne ou adresse" max={200} />
              <Titre>Bas de page</Titre>
              <Champ label="Slogan" valeur={config.slogan} onChange={v => maj('slogan', v)} max={160} />
              <Champ label="Droits d’auteur" valeur={config.copyright} onChange={v => maj('copyright', v)} max={100} />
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
              <button type="button" style={styleBouton} onClick={() => COULEURS.forEach(({ champ }) => maj(champ, CONFIG_VITRINE_PRO_SANTE_DEFAUT[champ]))}>Remettre les couleurs d’origine</button>
              <Titre>Police</Titre>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {POLICES.map(p => (
                  <button key={p.v} type="button" aria-pressed={config.police === p.v} onClick={() => maj('police', p.v)}
                    style={{ ...styleBouton, flex: '1 1 90px', fontFamily: p.famille, fontSize: 15, borderWidth: 2, borderColor: config.police === p.v ? '#1e6fa8' : '#e5e7eb' }}>{p.nom}</button>
                ))}
              </div>
            </>
          )}
        </>
      )}
    />
  );
}