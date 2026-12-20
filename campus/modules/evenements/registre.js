// Registre des saisons et événements. Ajouter un événement = ajouter une entrée ici et un dossier à côté.
//
//  id         identifiant court, sans accent ; sert aussi à l'aperçu : eleves.html?evenement=noel
//  titre      nom affiché dans l'interface professeur
//  periode    { du: 'MM-JJ', au: 'MM-JJ' } chaque année, ou { du: 'AAAA-MM-JJ', au: 'AAAA-MM-JJ' } une seule fois
//             null : pas de date, l'événement s'ouvre et se ferme par réglage
//  editions   ['eleves'], ['famille'] ou les deux
//  priorite   en cas de saisons qui se chevauchent, la plus grande donne l'ambiance (facultatif)
//  statut     'pret' ou 'brouillon' (un brouillon ne s'affiche qu'en aperçu, jamais aux élèves)
//  charger    () => import(...)  module qui exporte installer(api) ; null tant qu'il n'existe pas
export default [
  {
    id: 'noel', titre: 'Noël et Sakura Escape', icone: '🎄', statut: 'pret',
    periode: { du: '12-01', au: '01-03' }, editions: ['eleves', 'famille'], priorite: 10,
    charger: () => import('./noel/noel.js'),
  },

  {
    // Pas de date : visible tant que config.js (evenements) ou l'interface professeur le demande.
    id: 'matsuri', titre: 'Ateliers Matsuri (lanternes et pixels)', icone: '🏮', statut: 'pret',
    periode: null, editions: ['eleves', 'famille'], charger: () => import('./matsuri/matsuri.js'),
  },
  {
    id: 'coeurs', titre: 'Festival des cœurs', icone: '💗', statut: 'pret',
    periode: { du: '02-01', au: '02-28' }, editions: ['eleves', 'famille'], priorite: 5, charger: () => import('./coeurs/coeurs.js'),
  },
  // Festivals à venir : dates et titres prévus, contenu à créer. Rien ne s'affiche, même en aperçu.
  { id: 'nouvel-an', titre: 'Nouvel An japonais', icone: '🎍', statut: 'brouillon', periode: { du: '01-01', au: '01-07' }, editions: ['eleves', 'famille'], charger: null },
  { id: 'hanami', titre: 'Hanami', icone: '🌸', statut: 'brouillon', periode: { du: '03-25', au: '04-15' }, editions: ['eleves', 'famille'], charger: null },
  { id: 'fin-annee', titre: 'Festival de fin d’année', icone: '🎆', statut: 'brouillon', periode: { du: '06-15', au: '07-05' }, editions: ['eleves', 'famille'], charger: null },
];
