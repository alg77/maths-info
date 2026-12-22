// Registre des ateliers. L'équipe d'un atelier livre un dossier campus/ateliers/<id>/ ; l'ajouter ici le rend accessible.
// statut 'brouillon' : jamais visible des élèves. 'pret' : visible des classes choisies dans l'interface professeur.
import config from '../config.js';
export default [
  { id: 'hoshi-matsuri', titre: 'Hoshi Matsuri', icone: '🎋', statut: 'pret', page: 'ateliers/matsuri/?module=hoshi' },
  { id: 'pixel-matsuri', titre: 'Pixel Matsuri', icone: '👾', statut: 'pret', page: 'ateliers/matsuri/?module=pixel' },
  { id: 'imagine-create', titre: 'Imagine Create', icone: '🌸', statut: 'pret', libre:true, page:'ateliers/create/' },
  { id: 'cartes-coeurs', titre: 'Cartes du Festival des cœurs', icone: '💗', statut: 'pret', page: 'ateliers/cartes-coeurs/' },
  // libre : ouvert à toutes les classes, sans réglage (loisirs)
  { id: 'echecs', titre: 'École d’échecs', icone: '♞', statut: 'pret', libre: true, page: 'ateliers/echecs/' },
  ...(config.cyberLab ? [
    { id: 'salle-reseau', titre: 'Cyber Lab, Alerte au Campus', icone: '📧', statut: 'pret', libre: true, page: 'ateliers/salle-reseau/' },
    { id: 'cabinet-crypto', titre: 'Cyber Lab, Cabinet de cryptographie', icone: '🔐', statut: 'pret', libre: true, page: 'ateliers/cabinet-crypto/' },
    { id: 'labo-encodages', titre: 'Cyber Lab, Labo des encodages', icone: '💡', statut: 'pret', libre: true, page: 'ateliers/labo-encodages/' },
    { id: 'centre-securite', titre: 'Cyber Lab, Centre de sécurité', icone: '🚨', statut: 'pret', libre: true, page: 'ateliers/centre-securite/' },
    { id: 'labo-investigation', titre: 'Cyber Lab, Labo d’investigation', icone: '🔍', statut: 'pret', libre: true, page: 'ateliers/labo-investigation/' },
    { id: 'voyage-paquet', titre: 'Cyber Lab, Le voyage du paquet', icone: '📮', statut: 'pret', libre: true, page: 'ateliers/voyage-paquet/' },
    { id: 'parcours-cyber', titre: 'Cyber Lab, Parcours express', icone: '🗺️', statut: 'pret', libre: true, page: 'ateliers/parcours-cyber/' },
    { id: 'arene-ctf', titre: 'Cyber Lab, Le grand CTF', icone: '🚩', statut: 'pret', libre: true, page: 'ateliers/arene-ctf/' },
  ] : []),
  ...(config.laboAlgo ? [{ id: 'labo-algo', titre: 'Labo des algorithmes', icone: '🤖', statut: 'pret', libre: true, page: 'ateliers/labo-algo/' }] : []),
  { id: 'hiragana', titre: 'Atelier des hiragana', icone: 'あ', statut: 'pret', libre: true, page: 'ateliers/hiragana/' },

];
/** Modules au contrat commun (campus/contrat/v1), lancés par atelier.html?module=<id>&activite=<activityId>.
 *  Seuls les dossiers déclarés ici peuvent s'ouvrir. integration 'module' : réservé au code relu, il partage la page du campus. */
export const modulesCommuns = [

];
/** Ateliers ouverts à une classe. ouverts = { id: ['4C', 'TNSI'] } vient de l'interface professeur ; '*' = toutes. */
export const ateliersOuverts = (liste, ouverts, classe) => liste.filter((a) => a.statut === 'pret' && (a.libre || (ouverts?.[a.id] || []).some((c) => c === '*' || c === classe)));
