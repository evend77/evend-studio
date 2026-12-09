// CHEMIN : src/pages/gestionnaire/ConfigTemplateNettoyage.tsx
// e-Vend Studio — Page config du template « Nettoyage » (vitrine-nettoyage)
// Le contenu est enregistré dans config.nettoyage du site.

import TemplateNettoyage, { CONFIG_NETTOYAGE_DEFAUT, POLICES_NETTOYAGE, SECTIONS_NETTOYAGE, completerNettoyage } from '../../templates/TemplateNettoyage';
import type { ConfigNettoyage, PoliceNettoyage, ServiceNet, OptionNet } from '../../templates/TemplateNettoyage';
import CadreEditeurVitrine, { Champ, ChampPhoto, Liste, Titre, styleBouton, styleChamp } from './CadreEditeurVitrine';
import type { OutilsPhoto } from './CadreEditeurVitrine';

const ONGLETS = [
  { id: 'accueil', nom: '🏠 Accueil et photo' },
  { id: 'effets', nom: '✨ Effets' },
  { id: 'services', nom: '🧹 Services' },
  { id: 'estimateur', nom: '🧮 Estimateur et prix' },
  { id: 'avant', nom: '🔄 Avant / après' },
  { id: 'etapes', nom: '📋 Étapes et engagements' },
  { id: 'zones', nom: '📍 Zones desservies' },
  { id: 'avis', nom: '⭐ Avis et FAQ' },
  { id: 'contact', nom: '✉️ Contact et WhatsApp' },
  { id: 'infos', nom: '☎️ Coordonnées et liens' },
  { id: 'style', nom: '🎨 Style' },
];

const PALETTES = [
  { nom: 'Aqua et soleil', fond: '#f3f9fb', surface: '#ffffff', texte: '#0d2b3e', marine: '#0a2742', accent: '#12b5c8', etincelle: '#ffc933' },
  { nom: 'Vert frais', fond: '#f2f8f3', surface: '#ffffff', texte: '#10301f', marine: '#0d3b26', accent: '#2fb36a', etincelle: '#ffd24a' },
  { nom: 'Lavande propre', fond: '#f6f4fb', surface: '#ffffff', texte: '#251c3d', marine: '#241a4a', accent: '#7a5ce0', etincelle: '#ffc933' },
  { nom: 'Corail', fond: '#fdf5f2', surface: '#ffffff', texte: '#34201a', marine: '#2b1d3a', accent: '#f0654b', etincelle: '#ffd24a' },
  { nom: 'Citron et ardoise', fond: '#f6f7f2', surface: '#ffffff', texte: '#1f2933', marine: '#1f2933', accent: '#8bc12a', etincelle: '#ffcf33' },
];

const COULEURS: [keyof ConfigNettoyage, string][] = [
  ['couleurFond', 'Fond de la page'], ['couleurSurface', 'Fond des cartes'], ['couleurTexte', 'Texte'],
  ['couleurMarine', 'Couleur foncée (menu, accueil, bas de page)'], ['couleurAccent', 'Couleur principale (boutons, coches)'], ['couleurEtincelle', 'Étincelles et étoiles'],
];

type Maj = <K extends keyof ConfigNettoyage>(champ: K, valeur: ConfigNettoyage[K]) => void;
const styleSelect = { ...styleChamp, marginBottom: 12 } as const;

function panneau(onglet: string, config: ConfigNettoyage, maj: Maj, outils: OutilsPhoto) {
  const champ = (cle: keyof ConfigNettoyage, label: string, lignes?: number, max?: number) => (
    <Champ label={label} valeur={String(config[cle] ?? '')} onChange={v => maj(cle, v as any)} lignes={lignes} max={max} />
  );
  const sectionActive = (id: string) => {
    const s = SECTIONS_NETTOYAGE.find(x => x[0] === id);
    if (!s) return null;
    return (
      <label style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 14, fontSize: 14 }}>
        <input type="checkbox" checked={config.sections[s[0]]} onChange={e => maj('sections', { ...config.sections, [s[0]]: e.target.checked })} />Afficher la section « {s[1]} »
      </label>
    );
  };
  const interrupteur = (cle: keyof ConfigNettoyage, label: string) => (
    <label style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10, fontSize: 14 }}>
      <input type="checkbox" checked={!!config[cle]} onChange={e => maj(cle, e.target.checked as any)} />{label}
    </label>
  );
  const curseur = (cle: keyof ConfigNettoyage, label: string, mini: number, maxi: number, pas: number, unite: string) => (
    <label style={{ display: 'block', marginBottom: 14, fontSize: 13, fontWeight: 600, color: '#444' }}>
      <span style={{ display: 'flex', justifyContent: 'space-between', gap: 10, marginBottom: 4 }}>
        <span>{label}</span><span style={{ fontVariantNumeric: 'tabular-nums' }}>{String(config[cle])} {unite}</span>
      </span>
      <input type="range" min={mini} max={maxi} step={pas} value={Number(config[cle])} onChange={e => maj(cle, Number(e.target.value) as any)} style={{ width: '100%' }} />
    </label>
  );
  const aide = (t: string) => <p style={{ fontSize: 12, color: '#666', marginTop: 0 }}>{t}</p>;
  const nombre = (label: string, v: number, onChange: (n: number) => void, pas = 1, max = 99999) => (
    <label style={{ display: 'block', marginBottom: 10, fontSize: 12, fontWeight: 600, color: '#555' }}>{label}
      <input type="number" min={0} max={max} step={pas} value={v} onChange={e => { const n = Number(e.target.value); onChange(isFinite(n) ? Math.max(0, Math.min(max, n)) : 0); }} style={{ ...styleChamp, marginTop: 4 }} />
    </label>
  );
  const coche = (label: string, v: boolean, onChange: (b: boolean) => void) => (
    <label style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 6, fontSize: 13 }}>
      <input type="checkbox" checked={v} onChange={e => onChange(e.target.checked)} />{label}
    </label>
  );

  switch (onglet) {
    case 'accueil':
      return (
        <>
          <Titre>L’écran d’accueil</Titre>
          {champ('nom', 'Nom de l’entreprise (menu et bas de page)', undefined, 50)}
          {champ('surtitre', 'Ligne au-dessus du titre', undefined, 80)}
          {champ('titre', 'Grand titre', 3, 100)}
          {champ('introResidentiel', 'Texte d’introduction quand « Résidence » est choisi', 4, 320)}
          {champ('introCommercial', 'Texte d’introduction quand « Commerce » est choisi', 4, 320)}
          {champ('libelleResidentiel', 'Nom du premier choix (ex. Résidence)', undefined, 20)}
          {champ('libelleCommercial', 'Nom du second choix (ex. Commerce)', undefined, 20)}
          <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#555', marginBottom: 4 }}>Choix affiché au départ</label>
          <select style={styleSelect} value={config.modeDefaut} onChange={e => maj('modeDefaut', e.target.value as any)}>
            <option value="residentiel">Premier choix (résidence)</option><option value="commercial">Second choix (commerce)</option>
          </select>
          {champ('boutonPrincipal', 'Bouton principal (vide = aucun)', undefined, 40)}
          {champ('boutonSecondaire', 'Bouton secondaire (vide = aucun)', undefined, 40)}
          <Titre>Photo d’accueil (facultative)</Titre>
          {aide('Les photos fournies sont des exemples libres de droits (Pexels) : remplacez-les par les vôtres. Sans photo, un fond bleu brillant avec bulles est affiché. L’effet de buée passe par-dessus. Utilisez seulement des images dont vous avez les droits.')}
          <ChampPhoto label="Photo d’accueil (résidence)" valeur={config.photoAccueil} outils={outils} onChange={v => maj('photoAccueil', v)} />
          <ChampPhoto label="Photo d’accueil quand « Commerce » est choisi (vide = la même photo)" valeur={config.photoAccueilCommerce} outils={outils} onChange={v => maj('photoAccueilCommerce', v)} />
          {curseur('voileAccueil', 'Voile sombre sur la photo (pour lire le texte)', 0, 90, 5, '%')}
          <Titre>Chiffres clés (jusqu’à 4)</Titre>
          {aide('Les chiffres fournis sont des exemples : remplacez-les par vos vrais chiffres ou supprimez-les.')}
          <Liste elements={config.chiffres} onChange={l => maj('chiffres', l)} vide={{ valeur: '', nom: '' }} ajouter="+ Ajouter un chiffre" max={4}
            rendu={(x, m) => (
              <>
                <Champ label="Chiffre (ex. 2 500+)" valeur={x.valeur} onChange={t => m({ valeur: t })} max={14} />
                <Champ label="Légende" valeur={x.nom} onChange={t => m({ nom: t })} max={40} />
              </>
            )} />
        </>
      );
    case 'effets':
      return (
        <>
          <Titre>Réglage général</Titre>
          {aide('Le visiteur peut tout calmer avec le bouton « Effets », et tout s’arrête seul pour les personnes qui ont demandé moins d’animations sur leur appareil.')}
          {interrupteur('animations', 'Animations (si décoché : tout est fixe)')}
          {interrupteur('fxBoutonCalme', 'Montrer le bouton « Effets » aux visiteurs')}
          {interrupteur('fxCalmeDefaut', 'Démarrer en mode calme')}
          {interrupteur('fxApparition', 'Les blocs apparaissent doucement au défilement')}
          {interrupteur('fxCoche', 'Les coches ✓ des services se cochent une à une')}
          {interrupteur('fxBalai', 'Un coup de balai lumineux passe quand on change Résidence / Commerce')}
          <Titre>Buée sur la vitre</Titre>
          {aide('Au chargement, un coup de raclette dégage la vitre. Ensuite le visiteur l’essuie avec la souris ou le doigt.')}
          {interrupteur('fxBuee', 'Buée sur l’écran d’accueil')}
          {curseur('fxBueeForce', 'Épaisseur de la buée', 0, 100, 5, '%')}
          {interrupteur('fxEtincelles', 'Étincelles ✦ là où on essuie')}
          <Titre>Bulles</Titre>
          {interrupteur('fxBulles', 'Bulles de savon qui montent sur l’accueil')}
          {curseur('fxBullesNombre', 'Nombre de bulles', 0, 30, 1, '')}
        </>
      );
    case 'services':
      return (
        <>
          {sectionActive('services')}
          {champ('titreServices', 'Titre', undefined, 60)}
          {champ('texteServices', 'Texte d’introduction', 3, 260)}
          {champ('badgeEnLigne', 'Étiquette des services avec estimation', undefined, 30)}
          {champ('badgeSoumission', 'Étiquette des services sur soumission', undefined, 30)}
          {champ('boutonReserver', 'Bouton d’un service avec estimation', undefined, 30)}
          {champ('boutonSoumission', 'Bouton d’un service sur soumission', undefined, 30)}
          <Titre>Vos services (jusqu’à 16)</Titre>
          {aide('Les services fournis sont des exemples avec des prix inventés : modifiez-les. « Sur soumission » = aucun prix, le client décrit son besoin et vous répondez. « Estimation en ligne » = le prix se calcule avec les montants de l’onglet suivant.')}
          <Liste elements={config.services} onChange={l => maj('services', l)}
            vide={{ nom: '', emoji: '🧹', type: 'residentiel', description: '', inclus: '', mode: 'soumission', enLigne: false, prixBase: 0, prixChambre: 0, prixSdb: 0, prixPi2: 0, minimum: 0, qChambres: false, qSdb: false, qSuperficie: false, qFrequence: false, qOptions: false } as ServiceNet}
            ajouter="+ Ajouter un service" max={16}
            rendu={(s, m) => (
              <>
                <Champ label="Nom du service" valeur={s.nom} onChange={t => m({ nom: t })} max={60} />
                <Champ label="Emoji" valeur={s.emoji} onChange={t => m({ emoji: t })} max={4} />
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#555', marginBottom: 4 }}>Pour qui ?</label>
                <select style={styleSelect} value={s.type} onChange={e => m({ type: e.target.value as any })}>
                  <option value="residentiel">Premier choix (résidence)</option><option value="commercial">Second choix (commerce)</option>
                </select>
                <Champ label="Description courte" valeur={s.description} onChange={t => m({ description: t })} lignes={2} max={200} />
                <Champ label="Ce qui est inclus (une ligne par élément, 6 maximum)" valeur={s.inclus} onChange={t => m({ inclus: t })} lignes={5} max={700} />
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#555', marginBottom: 4 }}>Prix</label>
                <select style={styleSelect} value={s.mode} onChange={e => m({ mode: e.target.value as any })}>
                  <option value="calcule">Estimation en ligne (prix calculé)</option><option value="soumission">Sur soumission (aucun prix affiché)</option>
                </select>
                {s.mode === 'calcule' && (
                  <div style={{ background: '#f4f8fa', borderRadius: 8, padding: 10, marginBottom: 10 }}>
                    {nombre('Prix de base ($)', s.prixBase, n => m({ prixBase: n }), 1)}
                    {nombre('Prix minimum ($, avant les options)', s.minimum, n => m({ minimum: n }), 1)}
                    {coche('Demander le nombre de chambres', s.qChambres, b => m({ qChambres: b }))}
                    {s.qChambres && nombre('Prix par chambre ($)', s.prixChambre, n => m({ prixChambre: n }), 1)}
                    {coche('Demander le nombre de salles de bain', s.qSdb, b => m({ qSdb: b }))}
                    {s.qSdb && nombre('Prix par salle de bain ($)', s.prixSdb, n => m({ prixSdb: n }), 1)}
                    {coche('Demander la superficie (pi²)', s.qSuperficie, b => m({ qSuperficie: b }))}
                    {s.qSuperficie && nombre('Prix par 100 pi² ($)', s.prixPi2, n => m({ prixPi2: n }), 0.5)}
                    {coche('Demander la fréquence (ponctuel, hebdomadaire…)', s.qFrequence, b => m({ qFrequence: b }))}
                    {coche('Proposer les options à cocher', s.qOptions, b => m({ qOptions: b }))}
                  </div>
                )}
              </>
            )} />
        </>
      );
    case 'estimateur':
      return (
        <>
          {sectionActive('estimateur')}
          {aide('Le visiteur voit son estimation changer en direct. Sa demande arrive dans la messagerie de votre tableau de bord, avec le détail du calcul. Aucun paiement n’est pris ici. Les montants fournis sont des exemples.')}
          {champ('titreEstimateur', 'Titre', undefined, 60)}
          {champ('texteEstimateur', 'Texte d’introduction', 3, 260)}
          {champ('boutonEstimateur', 'Texte du bouton d’envoi', undefined, 40)}
          {champ('devise', 'Symbole de la devise', undefined, 4)}
          <Titre>Affichage du prix</Titre>
          <select style={styleSelect} value={config.affichage} onChange={e => maj('affichage', e.target.value as any)}>
            <option value="fourchette">Une fourchette (ex. 105 – 130 $)</option><option value="exact">Le prix exact</option><option value="apartir">« À partir de »</option>
          </select>
          {curseur('ecart', 'Écart de la fourchette (± autour du prix calculé)', 0, 40, 1, '%')}
          {interrupteur('detailEstimation', 'Montrer le détail du calcul (prix de base, chambres…)')}
          {champ('noteEstimation', 'Note sous le prix (ex. taxes en sus)', 3, 220)}
          {nombre('Superficie minimale du curseur (pi²)', config.superficieMin, n => maj('superficieMin', Math.max(100, n)), 100, 50000)}
          {nombre('Superficie maximale du curseur (pi²)', config.superficieMax, n => maj('superficieMax', Math.max(200, n)), 100, 500000)}
          <Titre>Fréquences</Titre>
          {aide('Un pourcentage négatif donne un rabais (ex. −15 pour le ménage chaque semaine), un positif ajoute un supplément.')}
          <Liste elements={config.frequences} onChange={l => maj('frequences', l)} vide={{ nom: '', ajustement: 0 }} ajouter="+ Ajouter une fréquence" max={8}
            rendu={(f, m) => (
              <>
                <Champ label="Nom (ex. Chaque semaine)" valeur={f.nom} onChange={t => m({ nom: t })} max={40} />
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#555' }}>Ajustement (%)
                  <input type="number" min={-60} max={100} step={1} value={f.ajustement} onChange={e => { const n = Number(e.target.value); m({ ajustement: isFinite(n) ? Math.max(-60, Math.min(100, n)) : 0 }); }} style={{ ...styleChamp, marginTop: 4 }} />
                </label>
              </>
            )} />
          <Titre>Options à cocher</Titre>
          <Liste elements={config.options} onChange={l => maj('options', l)} vide={{ nom: '', prix: 0, pour: 'tous' } as OptionNet} ajouter="+ Ajouter une option" max={12}
            rendu={(o, m) => (
              <>
                <Champ label="Nom (ex. Intérieur du four)" valeur={o.nom} onChange={t => m({ nom: t })} max={50} />
                {nombre('Prix ($)', o.prix, n => m({ prix: n }), 1)}
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#555', marginBottom: 4 }}>Proposée à</label>
                <select style={styleSelect} value={o.pour} onChange={e => m({ pour: e.target.value as any })}>
                  <option value="tous">Tout le monde</option><option value="residentiel">Premier choix seulement (résidence)</option><option value="commercial">Second choix seulement (commerce)</option>
                </select>
              </>
            )} />
        </>
      );
    case 'avant':
      return (
        <>
          {sectionActive('avantapres')}
          {champ('titreAvant', 'Titre', undefined, 60)}
          {champ('texteAvant', 'Texte d’introduction', 3, 260)}
          {aide('Sans photos, une illustration dessinée est affichée (exemple). Ajoutez vos vraies photos « avant » et « après » prises du même angle. Utilisez seulement vos propres images.')}
          <Liste elements={config.paires} onChange={l => maj('paires', l)} vide={{ titre: '', legende: '', photoAvant: '', photoApres: '' }} ajouter="+ Ajouter une comparaison" max={6}
            rendu={(p, m) => (
              <>
                <Champ label="Titre" valeur={p.titre} onChange={t => m({ titre: t })} max={60} />
                <Champ label="Légende" valeur={p.legende} onChange={t => m({ legende: t })} max={120} />
                <ChampPhoto label="Photo AVANT" valeur={p.photoAvant} outils={outils} onChange={v => m({ photoAvant: v })} />
                <ChampPhoto label="Photo APRÈS" valeur={p.photoApres} outils={outils} onChange={v => m({ photoApres: v })} />
              </>
            )} />
        </>
      );
    case 'etapes':
      return (
        <>
          {sectionActive('etapes')}
          {champ('titreEtapes', 'Titre « Comment ça marche »', undefined, 60)}
          {champ('texteEtapes', 'Texte d’introduction', 2, 200)}
          <Liste elements={config.etapes} onChange={l => maj('etapes', l)} vide={{ titre: '', texte: '' }} ajouter="+ Ajouter une étape" max={6}
            rendu={(e, m) => (
              <>
                <Champ label="Titre de l’étape" valeur={e.titre} onChange={t => m({ titre: t })} max={60} />
                <Champ label="Texte" valeur={e.texte} onChange={t => m({ texte: t })} lignes={3} max={220} />
              </>
            )} />
          <Titre>Engagements</Titre>
          {sectionActive('engagements')}
          {champ('titreEngagements', 'Titre', undefined, 60)}
          {champ('texteEngagements', 'Texte d’introduction', 2, 200)}
          <Liste elements={config.engagements} onChange={l => maj('engagements', l)} vide={{ emoji: '✓', titre: '', texte: '' }} ajouter="+ Ajouter un engagement" max={8}
            rendu={(e, m) => (
              <>
                <Champ label="Emoji" valeur={e.emoji} onChange={t => m({ emoji: t })} max={4} />
                <Champ label="Titre" valeur={e.titre} onChange={t => m({ titre: t })} max={50} />
                <Champ label="Texte" valeur={e.texte} onChange={t => m({ texte: t })} lignes={2} max={160} />
              </>
            )} />
        </>
      );
    case 'zones':
      return (
        <>
          {sectionActive('zones')}
          {champ('titreZones', 'Titre', undefined, 60)}
          {champ('texteZones', 'Texte d’introduction', 2, 200)}
          {champ('zones', 'Villes et secteurs (un par ligne, 24 maximum)', 10, 700)}
        </>
      );
    case 'avis':
      return (
        <>
          {sectionActive('avis')}
          {champ('titreAvis', 'Titre des avis', undefined, 60)}
          {champ('texteAvis', 'Texte d’introduction', 2, 200)}
          {aide('Les avis fournis sont des exemples : remplacez-les par ceux de vrais clients (avec leur accord) ou supprimez-les.')}
          <Liste elements={config.avis} onChange={l => maj('avis', l)} vide={{ citation: '', nom: '', detail: '', note: 5 }} ajouter="+ Ajouter un avis" max={9}
            rendu={(a, m) => (
              <>
                <Champ label="Avis" valeur={a.citation} onChange={t => m({ citation: t })} lignes={3} max={300} />
                <Champ label="Nom (ex. Marie L.)" valeur={a.nom} onChange={t => m({ nom: t })} max={40} />
                <Champ label="Service ou précision" valeur={a.detail} onChange={t => m({ detail: t })} max={50} />
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#555', marginBottom: 4 }}>Note</label>
                <select style={styleSelect} value={a.note} onChange={e => m({ note: Number(e.target.value) })}>
                  {[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n} étoile{n > 1 ? 's' : ''}</option>)}
                </select>
              </>
            )} />
          <Titre>Questions fréquentes</Titre>
          {sectionActive('faq')}
          {champ('titreFaq', 'Titre', undefined, 60)}
          {champ('texteFaq', 'Texte d’introduction', 2, 200)}
          <Liste elements={config.faq} onChange={l => maj('faq', l)} vide={{ question: '', reponse: '' }} ajouter="+ Ajouter une question" max={12}
            rendu={(f, m) => (
              <>
                <Champ label="Question" valeur={f.question} onChange={t => m({ question: t })} max={140} />
                <Champ label="Réponse" valeur={f.reponse} onChange={t => m({ reponse: t })} lignes={3} max={500} />
              </>
            )} />
        </>
      );
    case 'contact':
      return (
        <>
          {sectionActive('contact')}
          {aide('Les messages et les demandes d’estimation arrivent dans la messagerie de votre tableau de bord.')}
          {champ('titreContact', 'Titre', undefined, 60)}
          {champ('texteContact', 'Texte d’introduction', 3, 260)}
          {champ('boutonContact', 'Texte du bouton', undefined, 30)}
          {champ('succesTitre', 'Titre du message de remerciement', undefined, 50)}
          {champ('succesTexte', 'Texte du message de remerciement', 3, 200)}
          <Titre>Sujets proposés (vide = pas de liste)</Titre>
          {[0, 1, 2, 3, 4, 5].map(i => (
            <Champ key={i} label={`Sujet ${i + 1}`} valeur={config.sujets[i] || ''} max={50}
              onChange={v => { const a = [0, 1, 2, 3, 4, 5].map(n => config.sujets[n] || ''); a[i] = v; maj('sujets', a.filter(x => x.trim())); }} />
          ))}
          <Titre>Bouton WhatsApp flottant</Titre>
          {aide('Entrez votre numéro avec l’indicatif (ex. +1 514 555 1234) ou un lien WhatsApp. Vide = aucun bouton. Le client est dirigé vers WhatsApp avec le message ci-dessous déjà écrit.')}
          {champ('whatsapp', 'Numéro ou lien WhatsApp', undefined, 200)}
          {champ('messageWhatsapp', 'Message pré-écrit', 2, 200)}
        </>
      );
    case 'infos':
      return (
        <>
          <Titre>Coordonnées (bas de page)</Titre>
          {champ('adresse', 'Adresse', 2, 140)}
          {champ('telephone', 'Téléphone', undefined, 30)}
          {champ('courriel', 'Courriel affiché', undefined, 120)}
          {champ('piedDePage', 'Texte du bas de page', undefined, 120)}
          <Titre>Liens « Nous suivre »</Titre>
          {aide('Collez l’adresse complète (https://…). Un lien sans adresse valide n’est pas affiché.')}
          <Liste elements={config.liens} onChange={l => maj('liens', l)} vide={{ nom: '', url: '' }} ajouter="+ Ajouter un lien" max={8}
            rendu={(x, m) => (
              <>
                <Champ label="Nom (ex. Facebook)" valeur={x.nom} onChange={t => m({ nom: t })} max={30} />
                <Champ label="Adresse web" valeur={x.url} onChange={t => m({ url: t })} max={300} />
              </>
            )} />
        </>
      );
    case 'style':
    default:
      return (
        <>
          <Titre>Palettes</Titre>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {PALETTES.map(p => (
              <button key={p.nom} type="button" style={{ ...styleBouton, display: 'flex', alignItems: 'center', gap: 8 }}
                onClick={() => {
                  maj('couleurFond', p.fond); maj('couleurSurface', p.surface); maj('couleurTexte', p.texte);
                  maj('couleurMarine', p.marine); maj('couleurAccent', p.accent); maj('couleurEtincelle', p.etincelle);
                }}>
                <span style={{ width: 14, height: 14, borderRadius: '50%', background: p.marine, border: `3px solid ${p.accent}` }} />{p.nom}
              </button>
            ))}
          </div>
          <Titre>Couleurs libres</Titre>
          {COULEURS.map(([k, nom]) => (
            <label key={k} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, fontSize: 13, fontWeight: 600 }}>
              {nom}
              <input type="color" value={String(config[k])} onChange={e => maj(k, e.target.value as any)} style={{ width: 46, height: 34, border: '1px solid #ddd', borderRadius: 6, padding: 2, background: '#fff', cursor: 'pointer' }} />
            </label>
          ))}
          <Titre>Police</Titre>
          {(Object.keys(POLICES_NETTOYAGE) as PoliceNettoyage[]).map(k => (
            <label key={k} style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10, fontSize: 14 }}>
              <input type="radio" name="police-nettoyage" checked={config.police === k} onChange={() => maj('police', k)} />
              <span style={{ fontFamily: POLICES_NETTOYAGE[k].famille, fontSize: 18 }}>{POLICES_NETTOYAGE[k].nom}</span>
            </label>
          ))}
        </>
      );
  }
}

interface Props {
  vendeurId: string;
  onSauvegarde: (config: any) => Promise<void>;
}

export default function ConfigTemplateNettoyage({ vendeurId, onSauvegarde }: Props) {
  return (
    <CadreEditeurVitrine<ConfigNettoyage>
      vendeurId={vendeurId}
      cle="nettoyage"
      nom="votre site de nettoyage"
      defaut={CONFIG_NETTOYAGE_DEFAUT}
      completer={completerNettoyage}
      onSauvegarde={onSauvegarde}
      onglets={ONGLETS}
      apercu={config => <TemplateNettoyage config={config} vendeurId={Number(vendeurId)} isPreview />}
      panneau={panneau}
    />
  );
}