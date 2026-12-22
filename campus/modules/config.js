// Imagine Campus — réglages généraux des modules.
// C'est le seul fichier à modifier pour brancher ou débrancher une fonction.
export default {
  version: '3.1.0-rc.1',

  // Adresse de la collecte « Campus » (Google Apps Script, se termine par /exec).
  // Tant qu'elle est vide, rien n'apparaît côté élève : ni connexion, ni espace, ni galerie.
  serveur: '',

  // Portique du Petit Campus dans le hall (édition famille uniquement, jamais dans eleves.html).
  petitCampus: true,

  // Réglage des événements sans passer par l'interface professeur : 'ouvert', 'ferme', ou rien (les dates décident).
  evenements: { matsuri: 'ouvert' },

  // Adresse du jeu Sakura Escape, relative au dossier campus/.
  escape: 'escape/',

  // Sakura Cyber Lab, entre le labo NSI et le fablab. false le retire partout (porte, carte, tableau), sans effacer la progression.
  cyberLab: true,

  // Labo des algorithmes (préparation Algoréa), dans le fablab. false le retire partout, sans effacer la progression.
  laboAlgo: true,
};
