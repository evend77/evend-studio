// src/pages/gestionnaire/ConfigTemplateEvenementiel.tsx
// e-Vend Studio — Page config du template « Événementiel » (vitrine-evenementiel)
// Le contenu est enregistré dans config.evenement du site.

import TemplateEvenementiel, { CONFIG_EVENEMENT_DEFAUT, POLICES_EVENEMENT, completerEvenement } from '../../templates/TemplateEvenementiel';
import type { ConfigEvenement, PoliceEvenement, SectionEvenement } from '../../templates/TemplateEvenementiel';
import CadreEditeurVitrine, { Champ, ChampPhoto, Liste, Titre, styleBouton, styleChamp } from './CadreEditeurVitrine';

const ONGLETS = [
  { id: 'accueil', nom: '🎉 Accueil' },
  { id: 'programme', nom: '🗓 Programme' },
  { id: 'invites', nom: '🎤 Invités' },
  { id: 'billets', nom: '🎟 Billets' },
  { id: 'photos', nom: '🖼 Photos' },
  { id: 'lieu', nom: '📍 Lieu' },
  { id: 'contact', nom: '✉️ Contact' },
  { id: 'style', nom: '🎨 Style' },
];

const PALETTES = [
  { nom: 'Noir et or', fond: '#0b0b0c', texte: '#f3efe6', accent: '#c9a45c' },
  { nom: 'Minuit', fond: '#0a0e1f', texte: '#eef0fb', accent: '#8f9bff' },
  { nom: 'Néon', fond: '#0d0712', texte: '#f8eefc', accent: '#ff4fa3' },
  { nom: 'Ivoire et or', fond: '#f8f5ee', texte: '#1c1a16', accent: '#8f6f2f' },
  { nom: 'Émeraude', fond: '#07140f', texte: '#ecf5f0', accent: '#4fbf8f' },
];

const SECTIONS: [SectionEvenement, string][] = [
  ['rebours', 'Compte à rebours'], ['apropos', 'À propos'], ['programme', 'Programme'], ['invites', 'Invités'],
  ['billets', 'Billetterie'], ['photos', 'Photos'], ['lieu', 'Lieu et plan'], ['contact', 'Formulaire de contact'],
];

function ChampDate({ label, type, valeur, onChange }: { label: string; type: 'date' | 'time'; valeur: string; onChange: (v: string) => void }) {
  return (
    <label style={{ display: 'block', marginBottom: 12 }}>
      <span style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#333', marginBottom: 5 }}>{label}</span>
      <input type={type} aria-label={label} value={valeur} onChange={e => onChange(e.target.value)} style={styleChamp} />
    </label>
  );
}

interface Props {
  vendeurId: string;
  onSauvegarde: (config: any) => Promise<void>;
}

export default function ConfigTemplateEvenementiel({ vendeurId, onSauvegarde }: Props) {
  return (
    <CadreEditeurVitrine<ConfigEvenement>
      vendeurId={vendeurId}
      cle="evenement"
      nom="votre événement"
      defaut={CONFIG_EVENEMENT_DEFAUT}
      completer={completerEvenement}
      onSauvegarde={onSauvegarde}
      onglets={ONGLETS}
      apercu={config => <TemplateEvenementiel config={config} vendeurId={Number(vendeurId)} isPreview />}
      panneau={(onglet, config, maj, outils) => (
        <>
          {onglet === 'accueil' && (
            <>
              <Titre>L’événement</Titre>
              <Champ label="Nom" valeur={config.nom} onChange={v => maj('nom', v)} max={60} />
              <Champ label="Au-dessus du titre" valeur={config.surtitre} onChange={v => maj('surtitre', v)} max={50} />
              <Champ label="Phrase d’accroche" valeur={config.accroche} onChange={v => maj('accroche', v)} lignes={2} max={160} />
              <ChampDate label="Date" type="date" valeur={config.date} onChange={v => maj('date', v)} />
              <ChampDate label="Heure de début" type="time" valeur={config.heure} onChange={v => maj('heure', v)} />
              <ChampDate label="Date de fin (si plusieurs jours)" type="date" valeur={config.dateFin} onChange={v => maj('dateFin', v)} />
              <ChampPhoto label="Grande photo" valeur={config.photoHero} onChange={v => maj('photoHero', v)} outils={outils} />
              <ChampPhoto label="Logo (facultatif, remplace le nom dans le menu)" valeur={config.logo} onChange={v => maj('logo', v)} outils={outils} />
              <Titre>À propos</Titre>
              <Champ label="Titre de la section" valeur={config.titreApropos} onChange={v => maj('titreApropos', v)} max={40} />
              <Champ label="Texte" valeur={config.apropos} onChange={v => maj('apropos', v)} lignes={5} max={900} />
            </>
          )}

          {onglet === 'programme' && (
            <>
              <Titre>Programme</Titre>
              <Champ label="Titre de la section" valeur={config.titreProgramme} onChange={v => maj('titreProgramme', v)} max={40} />
              <p style={{ fontSize: 12, color: '#777', marginTop: 0 }}>Pour un événement sur plusieurs jours, inscrivez le jour (ex. « Jour 1 ») : des boutons apparaissent.</p>
              <Liste elements={config.programme} onChange={l => maj('programme', l)} max={40} ajouter="+ Ajouter une activité"
                vide={{ jour: '', heure: '', titre: '', desc: '' }}
                rendu={(x, m) => (
                  <>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                      <Champ valeur={x.jour} placeholder="Jour (facultatif)" max={20} onChange={v => m({ jour: v })} />
                      <Champ valeur={x.heure} placeholder="Heure" max={20} onChange={v => m({ heure: v })} />
                    </div>
                    <Champ valeur={x.titre} placeholder="Activité" max={80} onChange={v => m({ titre: v })} />
                    <Champ valeur={x.desc} placeholder="Description" lignes={2} max={250} onChange={v => m({ desc: v })} />
                  </>
                )} />
            </>
          )}

          {onglet === 'invites' && (
            <>
              <Titre>Invités, artistes ou conférenciers</Titre>
              <Champ label="Titre de la section" valeur={config.titreInvites} onChange={v => maj('titreInvites', v)} max={40} />
              <Liste elements={config.invites} onChange={l => maj('invites', l)} max={16} ajouter="+ Ajouter une personne"
                vide={{ nom: '', role: '', photo: '' }}
                rendu={(x, m) => (
                  <>
                    <Champ valeur={x.nom} placeholder="Nom" max={60} onChange={v => m({ nom: v })} />
                    <Champ valeur={x.role} placeholder="Rôle" max={80} onChange={v => m({ role: v })} />
                    <ChampPhoto label="Photo (facultatif)" valeur={x.photo} onChange={v => m({ photo: v })} outils={outils} />
                  </>
                )} />
            </>
          )}

          {onglet === 'billets' && (
            <>
              <Titre>Billetterie</Titre>
              <Champ label="Titre de la section" valeur={config.titreBillets} onChange={v => maj('titreBillets', v)} max={40} />
              <Champ label="Lien de votre billetterie" valeur={config.billetterieUrl} onChange={v => maj('billetterieUrl', v)} placeholder="https://…" aide="La vente se fait sur le site de ce lien. Sans lien, aucun bouton d’achat n’apparaît." />
              <Champ label="Texte du bouton principal" valeur={config.texteBillets} onChange={v => maj('texteBillets', v)} max={30} />
              <Liste elements={config.billets} onChange={l => maj('billets', l)} max={6} ajouter="+ Ajouter un type de billet"
                vide={{ nom: '', prix: '', desc: '', lien: '', vedette: false }}
                rendu={(x, m) => (
                  <>
                    <Champ valeur={x.nom} placeholder="Nom du billet" max={40} onChange={v => m({ nom: v })} />
                    <Champ valeur={x.prix} placeholder="Prix" max={20} onChange={v => m({ prix: v })} />
                    <Champ valeur={x.desc} placeholder="Ce qui est inclus (une ligne par élément)" lignes={4} max={300} onChange={v => m({ desc: v })} />
                    <Champ valeur={x.lien} placeholder="Lien propre à ce billet (facultatif)" onChange={v => m({ lien: v })} />
                    <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 13, marginBottom: 10 }}>
                      <input type="checkbox" checked={x.vedette} onChange={e => m({ vedette: e.target.checked })} />Mettre en vedette
                    </label>
                  </>
                )} />
            </>
          )}

          {onglet === 'photos' && (
            <>
              <Titre>Photos</Titre>
              <Champ label="Titre de la section" valeur={config.titrePhotos} onChange={v => maj('titrePhotos', v)} max={40} />
              <Liste elements={config.photos} onChange={l => maj('photos', l)} max={12} ajouter="+ Ajouter une photo"
                vide={{ url: '' }}
                rendu={(x, m) => <ChampPhoto label="Photo" valeur={x.url} onChange={v => m({ url: v })} outils={outils} />} />
            </>
          )}

          {onglet === 'lieu' && (
            <>
              <Titre>Lieu</Titre>
              <Champ label="Nom du lieu" valeur={config.lieu} onChange={v => maj('lieu', v)} max={80} />
              <Champ label="Adresse (numéro et rue)" valeur={config.adresse} onChange={v => maj('adresse', v)} max={120} />
              <Champ label="Ville, province, code postal" valeur={config.ville} onChange={v => maj('ville', v)} max={100} />
            </>
          )}

          {onglet === 'contact' && (
            <>
              <Titre>Coordonnées affichées</Titre>
              <Champ label="Courriel" valeur={config.courriel} onChange={v => maj('courriel', v)} max={120} />
              <Champ label="Téléphone" valeur={config.telephone} onChange={v => maj('telephone', v)} max={30} />
              <Champ label="Instagram" valeur={config.instagram} onChange={v => maj('instagram', v)} placeholder="nom d’utilisateur" />
              <Champ label="Facebook" valeur={config.facebook} onChange={v => maj('facebook', v)} placeholder="nom de la page" />
            </>
          )}

          {onglet === 'style' && (
            <>
              <Titre>Palettes</Titre>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {PALETTES.map(p => (
                  <button key={p.nom} type="button" style={{ ...styleBouton, display: 'flex', alignItems: 'center', gap: 8 }}
                    onClick={() => { maj('couleurFond', p.fond); maj('couleurTexte', p.texte); maj('couleurAccent', p.accent); }}>
                    <span style={{ width: 14, height: 14, borderRadius: '50%', background: p.fond, border: `3px solid ${p.accent}` }} />{p.nom}
                  </button>
                ))}
              </div>
              <Titre>Couleurs</Titre>
              {([['couleurFond', 'Fond'], ['couleurTexte', 'Texte'], ['couleurAccent', 'Accent']] as const).map(([k, nom]) => (
                <label key={k} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, fontSize: 13, fontWeight: 600 }}>
                  {nom}
                  <input type="color" value={config[k]} onChange={e => maj(k, e.target.value)} style={{ width: 46, height: 34, border: '1px solid #ddd', borderRadius: 6, background: '#fff' }} />
                </label>
              ))}
              <Titre>Typographie</Titre>
              <select aria-label="Typographie" value={config.police} onChange={e => maj('police', e.target.value as PoliceEvenement)} style={styleChamp}>
                {(Object.keys(POLICES_EVENEMENT) as PoliceEvenement[]).map(k => <option key={k} value={k}>{POLICES_EVENEMENT[k].nom}</option>)}
              </select>
              <Titre>Sections affichées</Titre>
              {SECTIONS.map(([k, nom]) => (
                <label key={k} style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10, fontSize: 14 }}>
                  <input type="checkbox" checked={config.sections[k]} onChange={e => maj('sections', { ...config.sections, [k]: e.target.checked })} />{nom}
                </label>
              ))}
            </>
          )}
        </>
      )}
    />
  );
}