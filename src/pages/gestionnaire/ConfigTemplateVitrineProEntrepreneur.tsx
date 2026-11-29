// src/pages/gestionnaire/ConfigTemplateVitrineProEntrepreneur.tsx
// e-Vend Studio — Page config du template « Pro Entrepreneur » (vitrine-pro-entrepreneur)
// Le contenu est enregistré dans config.proEntrepreneur du site (les anciens réglages « à plat » sont repris au chargement).

import TemplateVitrineProEntrepreneur, { CONFIG_VITRINE_PRO_ENTREPRENEUR_DEFAUT, completerProEntrepreneur, lireConfigProEntrepreneur } from '../../templates/TemplateVitrineProEntrepreneur';
import type { ConfigVitrineProEntrepreneur } from '../../templates/TemplateVitrineProEntrepreneur';
import CadreEditeurVitrine, { Champ, ChampPhoto, Liste, Titre, styleChamp } from './CadreEditeurVitrine';

const ONGLETS = [
  { id: 'accueil', nom: '🏠 Accueil' },
  { id: 'badge', nom: '⭕ Badge' },
  { id: 'chiffres', nom: '📊 Chiffres' },
  { id: 'apropos', nom: '🏢 À propos' },
  { id: 'services', nom: '🔧 Services' },
  { id: 'equipe', nom: '👥 Équipe' },
  { id: 'avis', nom: '⭐ Avis' },
  { id: 'blog', nom: '📝 Blog' },
  { id: 'soumission', nom: '📋 Soumission' },
  { id: 'contact', nom: '✉️ Coordonnées' },
  { id: 'style', nom: '🎨 Style' },
];

const PALETTES = [
  { nom: 'Chantier', principale: '#f59e0b', secondaire: '#111827' },
  { nom: 'Brique', principale: '#f97316', secondaire: '#1c1917' },
  { nom: 'Acier', principale: '#38bdf8', secondaire: '#0f172a' },
  { nom: 'Forêt', principale: '#84cc16', secondaire: '#14231a' },
];

const MENU: ['lienAbout' | 'lienServices' | 'lienEquipe' | 'lienBlog' | 'lienContact', string][] = [
  ['lienAbout', 'À propos'], ['lienServices', 'Services'], ['lienEquipe', 'Équipe'], ['lienBlog', 'Blog'], ['lienContact', 'Contact'],
];

const case_ = { display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10, fontSize: 14 } as const;
const etiquette = { display: 'block', fontSize: 12, fontWeight: 700, color: '#333', marginBottom: 5 } as const;

interface Props {
  vendeurId: string;
  onSauvegarde: (config: any) => Promise<void>;
}

export default function ConfigTemplateVitrineProEntrepreneur({ vendeurId, onSauvegarde }: Props) {
  return (
    <CadreEditeurVitrine<ConfigVitrineProEntrepreneur>
      vendeurId={vendeurId}
      cle="proEntrepreneur"
      nom="votre site"
      defaut={CONFIG_VITRINE_PRO_ENTREPRENEUR_DEFAUT}
      completer={completerProEntrepreneur}
      lire={lireConfigProEntrepreneur}
      onSauvegarde={onSauvegarde}
      onglets={ONGLETS}
      apercu={config => <TemplateVitrineProEntrepreneur config={config} vendeurId={Number(vendeurId)} isPreview />}
      panneau={(onglet, config, maj, outils) => {
        const photoApropos = (i: number, url: string) => maj('aproposPhotos', [0, 1, 2].map(n => (n === i ? url : config.aproposPhotos[n] || '')));
        return (
          <>
            {onglet === 'accueil' && (
              <>
                <Titre>Votre entreprise</Titre>
                <Champ label="Nom de l’entreprise" valeur={config.nomEntreprise} onChange={v => maj('nomEntreprise', v)} max={50} />
                <ChampPhoto label="Logo (haut et bas de page)" valeur={config.logoUrl} onChange={v => maj('logoUrl', v)} outils={outils} />
                <Champ label="Description courte (bas de page)" valeur={config.description} onChange={v => maj('description', v)} lignes={3} max={200} />
                <Titre>Grande image d’accueil</Titre>
                <ChampPhoto label="Photo" valeur={config.heroPhoto} onChange={v => maj('heroPhoto', v)} outils={outils} />
                <Champ label="Petite ligne au-dessus du titre" valeur={config.heroSurtitre} onChange={v => maj('heroSurtitre', v)} max={50} />
                <Champ label="Grand titre" valeur={config.heroTitre.replace(/\\n/g, '\n')} onChange={v => maj('heroTitre', v)} lignes={3} max={100} aide="La touche Entrée change de ligne." />
                <Champ label="Texte sous le titre" valeur={config.heroSousTitre} onChange={v => maj('heroSousTitre', v)} lignes={3} max={250} />
                <Champ label="Bouton principal" valeur={config.heroBouton1Texte} onChange={v => maj('heroBouton1Texte', v)} max={30} />
                <Champ label="Bouton de contact" valeur={config.heroBouton2Texte} onChange={v => maj('heroBouton2Texte', v)} max={30} />
                <Titre>Liens du menu</Titre>
                {MENU.map(([k, nom]) => (
                  <label key={k} style={case_}><input type="checkbox" checked={config[k]} onChange={e => maj(k, e.target.checked)} />{nom}</label>
                ))}
              </>
            )}

            {onglet === 'badge' && (
              <>
                <Titre>Badge qui tourne</Titre>
                <p style={{ fontSize: 12, color: '#777', marginTop: 0 }}>Il apparaît à droite du grand titre, sur les écrans larges seulement.</p>
                <label style={case_}><input type="checkbox" checked={config.badgeActif} onChange={e => maj('badgeActif', e.target.checked)} />Afficher le badge</label>
                <Champ label="Texte en cercle" valeur={config.badgeTexte} onChange={v => maj('badgeTexte', v)} max={50} aide="Séparez les mots avec ★ ou ·" />
                <ChampPhoto label="Logo au centre (facultatif)" valeur={config.badgeLogoUrl} onChange={v => maj('badgeLogoUrl', v)} outils={outils} />
                <label style={etiquette}>Un tour en {config.badgeVitesse} secondes</label>
                <input type="range" min={5} max={30} aria-label="Secondes pour un tour" value={config.badgeVitesse} onChange={e => maj('badgeVitesse', Number(e.target.value))} style={{ width: '100%' }} />
              </>
            )}

            {onglet === 'chiffres' && (
              <>
                <Titre>Chiffres animés</Titre>
                <p style={{ fontSize: 12, color: '#777', marginTop: 0 }}>Inscrivez vos vrais chiffres. Retirez tout pour cacher la section.</p>
                <Liste elements={config.stats} onChange={l => maj('stats', l)} max={4} ajouter="+ Ajouter un chiffre"
                  vide={{ valeur: 0, suffixe: '+', label: '' }}
                  rendu={(x, m) => (
                    <>
                      <input type="number" min={0} aria-label="Nombre" value={x.valeur} onChange={e => m({ valeur: Math.max(0, Math.round(Number(e.target.value) || 0)) })} style={{ ...styleChamp, marginBottom: 12 }} />
                      <Champ valeur={x.suffixe} placeholder="Après le nombre (+, ans…)" max={6} onChange={v => m({ suffixe: v })} />
                      <Champ valeur={x.label} placeholder="Libellé" max={40} onChange={v => m({ label: v })} />
                    </>
                  )} />
                <div style={{ marginTop: 18 }}>
                  <ChampPhoto label="Photo de fond de la section" valeur={config.statsBackground} onChange={v => maj('statsBackground', v)} outils={outils} />
                </div>
              </>
            )}

            {onglet === 'apropos' && (
              <>
                <Titre>À propos</Titre>
                <Champ label="Petite ligne" valeur={config.aproposSousTitre} onChange={v => maj('aproposSousTitre', v)} max={50} />
                <Champ label="Titre" valeur={config.aproposTitre} onChange={v => maj('aproposTitre', v)} max={80} />
                <Champ label="Texte" valeur={config.aproposTexte} onChange={v => maj('aproposTexte', v)} lignes={6} max={700} />
                <Champ label="Encadré sur les photos" valeur={config.aproposNbClients} onChange={v => maj('aproposNbClients', v)} max={40} aide="Le premier mot est écrit en gros. Laissez vide pour le cacher." />
                {['Grande photo (gauche)', 'Photo en haut à droite', 'Photo en bas à droite'].map((nom, i) => (
                  <ChampPhoto key={nom} label={nom} valeur={config.aproposPhotos[i] || ''} onChange={v => photoApropos(i, v)} outils={outils} />
                ))}
              </>
            )}

            {onglet === 'services' && (
              <>
                <Titre>Services</Titre>
                <Champ label="Petite ligne" valeur={config.servicesSousTitre} onChange={v => maj('servicesSousTitre', v)} max={50} />
                <Champ label="Titre de la section" valeur={config.servicesTitre} onChange={v => maj('servicesTitre', v)} max={80} />
                <p style={{ fontSize: 12, color: '#777', marginTop: 0 }}>Les titres des services se retrouvent aussi dans la liste du formulaire de soumission.</p>
                <Liste elements={config.services} onChange={l => maj('services', l)} max={9} ajouter="+ Ajouter un service"
                  vide={{ titre: '', description: '', photo: '', icone: '🏠' }}
                  rendu={(x, m) => (
                    <>
                      <Champ valeur={x.titre} placeholder="Titre du service" max={60} onChange={v => m({ titre: v })} />
                      <Champ valeur={x.description} placeholder="Description" lignes={3} max={250} onChange={v => m({ description: v })} />
                      <Champ valeur={x.icone} placeholder="Icône (emoji)" max={4} onChange={v => m({ icone: v })} />
                      <ChampPhoto label="Photo" valeur={x.photo} onChange={v => m({ photo: v })} outils={outils} />
                    </>
                  )} />
              </>
            )}

            {onglet === 'equipe' && (
              <>
                <Titre>Équipe</Titre>
                <Champ label="Petite ligne" valeur={config.equipeSousTitre} onChange={v => maj('equipeSousTitre', v)} max={50} />
                <Champ label="Titre de la section" valeur={config.equipeTitre} onChange={v => maj('equipeTitre', v)} max={80} />
                <Liste elements={config.equipe} onChange={l => maj('equipe', l)} max={12} ajouter="+ Ajouter une personne"
                  vide={{ nom: '', role: '', photo: '' }}
                  rendu={(x, m) => (
                    <>
                      <Champ valeur={x.nom} placeholder="Nom" max={50} onChange={v => m({ nom: v })} />
                      <Champ valeur={x.role} placeholder="Poste" max={40} onChange={v => m({ role: v })} />
                      <ChampPhoto label="Photo" valeur={x.photo} onChange={v => m({ photo: v })} outils={outils} />
                    </>
                  )} />
              </>
            )}

            {onglet === 'avis' && (
              <>
                <Titre>Témoignages</Titre>
                <p style={{ fontSize: 12, color: '#777', marginTop: 0 }}>Inscrivez seulement des avis réellement reçus. Retirez les exemples avant de publier.</p>
                <Champ label="Petite ligne" valeur={config.temoignagesSousTitre} onChange={v => maj('temoignagesSousTitre', v)} max={50} />
                <Champ label="Titre de la section" valeur={config.temoignagesTitre} onChange={v => maj('temoignagesTitre', v)} max={80} />
                <Liste elements={config.temoignages} onChange={l => maj('temoignages', l)} max={6} ajouter="+ Ajouter un avis"
                  vide={{ nom: '', note: 5, texte: '', photo: '' }}
                  rendu={(x, m) => (
                    <>
                      <Champ valeur={x.nom} placeholder="Nom du client" max={50} onChange={v => m({ nom: v })} />
                      <select aria-label="Note" value={x.note} onChange={e => m({ note: Number(e.target.value) })} style={{ ...styleChamp, marginBottom: 12 }}>
                        {[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{'★'.repeat(n)}</option>)}
                      </select>
                      <Champ valeur={x.texte} placeholder="Témoignage" lignes={3} max={300} onChange={v => m({ texte: v })} />
                      <ChampPhoto label="Photo (facultatif)" valeur={x.photo} onChange={v => m({ photo: v })} outils={outils} />
                    </>
                  )} />
              </>
            )}

            {onglet === 'blog' && (
              <>
                <Titre>Actualités</Titre>
                <Champ label="Petite ligne" valeur={config.blogSousTitre} onChange={v => maj('blogSousTitre', v)} max={50} />
                <Champ label="Titre de la section" valeur={config.blogTitre} onChange={v => maj('blogTitre', v)} max={80} />
                <p style={{ fontSize: 12, color: '#777', marginTop: 0 }}>Ces cartes présentent un résumé ; elles n’ouvrent pas de page d’article.</p>
                <Liste elements={config.articles} onChange={l => maj('articles', l)} max={6} ajouter="+ Ajouter une actualité"
                  vide={{ titre: '', extrait: '', photo: '', categorie: '', date: '' }}
                  rendu={(x, m) => (
                    <>
                      <Champ valeur={x.titre} placeholder="Titre" max={90} onChange={v => m({ titre: v })} />
                      <Champ valeur={x.categorie} placeholder="Catégorie" max={30} onChange={v => m({ categorie: v })} />
                      <input type="date" aria-label="Date" value={x.date} onChange={e => m({ date: e.target.value })} style={{ ...styleChamp, marginBottom: 12 }} />
                      <Champ valeur={x.extrait} placeholder="Résumé" lignes={3} max={200} onChange={v => m({ extrait: v })} />
                      <ChampPhoto label="Photo" valeur={x.photo} onChange={v => m({ photo: v })} outils={outils} />
                    </>
                  )} />
              </>
            )}

            {onglet === 'soumission' && (
              <>
                <Titre>Formulaire de soumission</Titre>
                <p style={{ fontSize: 12, color: '#777', marginTop: 0 }}>Les demandes arrivent à l’adresse courriel de votre compte et dans votre messagerie.</p>
                <Champ label="Petite ligne" valeur={config.devisTitre} onChange={v => maj('devisTitre', v)} max={60} />
                <Champ label="Titre" valeur={config.devisSousTitre} onChange={v => maj('devisSousTitre', v)} max={60} />
              </>
            )}

            {onglet === 'contact' && (
              <>
                <Titre>Coordonnées affichées</Titre>
                <Champ label="Courriel" valeur={config.email} onChange={v => maj('email', v)} max={120} />
                <Champ label="Téléphone" valeur={config.telephone} onChange={v => maj('telephone', v)} max={30} />
                <Champ label="Adresse" valeur={config.adresse} onChange={v => maj('adresse', v)} max={150} />
                <Titre>Réseaux sociaux</Titre>
                <Champ label="Instagram" valeur={config.instagram} onChange={v => maj('instagram', v)} placeholder="nom d’utilisateur" />
                <Champ label="Facebook" valeur={config.facebook} onChange={v => maj('facebook', v)} placeholder="nom de la page" />
                <Champ label="LinkedIn" valeur={config.linkedin} onChange={v => maj('linkedin', v)} placeholder="nom de l’entreprise" />
              </>
            )}

            {onglet === 'style' && (
              <>
                <Titre>Palettes</Titre>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
                  {PALETTES.map(p => (
                    <button key={p.nom} type="button" onClick={() => { maj('couleurPrincipale', p.principale); maj('couleurSecondaire', p.secondaire); }}
                      style={{ border: '1.5px solid #e5e7eb', borderRadius: 8, padding: '8px 12px', cursor: 'pointer', background: p.secondaire, color: p.principale, fontWeight: 700, fontSize: 12 }}>{p.nom}</button>
                  ))}
                </div>
                {([['couleurPrincipale', 'Couleur principale (boutons, accents)'], ['couleurSecondaire', 'Couleur foncée (fonds, textes)']] as const).map(([k, nom]) => (
                  <label key={k} style={case_}><input type="color" value={config[k]} onChange={e => maj(k, e.target.value)} style={{ width: 44, height: 34, padding: 2 }} />{nom}</label>
                ))}
                <Titre>Police</Titre>
                <select aria-label="Police" value={config.police} onChange={e => maj('police', e.target.value as ConfigVitrineProEntrepreneur['police'])} style={styleChamp}>
                  <option value="moderne">Moderne (Inter)</option>
                  <option value="classique">Classique (Playfair)</option>
                  <option value="bold">Impact (Oswald)</option>
                </select>
                <Titre>Fond de la section soumission</Titre>
                <ChampPhoto label="Photo" valeur={config.devisBackground} onChange={v => maj('devisBackground', v)} outils={outils} />
              </>
            )}
          </>
        );
      }}
    />
  );
}