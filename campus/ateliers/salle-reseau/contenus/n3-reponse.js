// Niveau 3 — Réponse (1re / Terminale). BROUILLON : contenu complet, non affiché aux élèves.
// Composants à développer avant publication : 'prioriser', 'sauvegarde', 'debrief'. Les actions ne changent que l'état du jeu.
export default {
  id: 'reseau-n3', version: '0.1.0', statut: 'brouillon', niveau: 3, titre: 'Remettre le site en service', sousTitre: 'Réponse',
  niveaux: ['1re', 'Tle'], prerequis: ['reseau-n1', 'reseau-n2'], duree: [15, 20], difficulte: 4,
  objectifs: [
    { id: 'prioriser-actions', libelle: 'Choisir et justifier un ordre d’action' },
    { id: 'verifier-sauvegarde', libelle: 'Vérifier une sauvegarde avant de restaurer' },
    { id: 'rendre-compte', libelle: 'Séparer faits, inconnues et suites à donner' },
  ],
  competences: ['Gérer un incident avec méthode', 'Justifier une décision', 'Rendre compte sans accuser'],
  modes: ['entrainement', 'mission'], tentatives: { aideApres: 2 }, validation: 'enseignante', // la justification est relue par la professeure
  recompense: { palier: 2, tampon: { titre: 'Réponse à l’incident', jp: '復旧', icone: '🛠️' } },
  roles: [{ id: 'lecture', icone: '🔎', nom: 'Lecture des indices' }, { id: 'carte', icone: '🗺️', nom: 'Carte du réseau' }, { id: 'decision', icone: '⚖️', nom: 'Décision et justification' }],
  etapes: [
    {
      id: 'priorites', type: 'prioriser', objectif: 'prioriser-actions', fragment: '5', titre: 'Choisir les priorités',
      consigne: 'Choisis cinq actions et mets-les dans l’ordre. Justifie la première en une phrase, sans écrire de nom.',
      donnees: { actions: [
        { id: 'trace', texte: 'Copier le journal et l’annonce', effet: 'La trace est gardée.' }, { id: 'suspendre', texte: 'Suspendre l’accès du compte « club-journal »', effet: 'Le compte ne peut plus publier.' }, { id: 'controler', texte: 'Contrôler la sauvegarde', effet: 'Le contenu et l’heure de la sauvegarde s’affichent.' }, { id: 'restaurer', texte: 'Restaurer la page', effet: 'La page revient à l’état de la sauvegarde.' }, { id: 'verifier', texte: 'Vérifier le résultat', effet: 'La page, les droits et la galerie sont relus.' },
        { id: 'effacer', texte: 'Effacer le journal pour repartir à zéro', effet: 'Les indices disparaissent.', piege: 'On ne pourrait plus comprendre ce qui s’est passé.' }, { id: 'accuser', texte: 'Afficher le nom des membres du club', effet: 'La rumeur commence.', piege: 'Un compte n’est pas une personne, et rien ne prouve qui a agi.' },
      ], justification: { min: 15, max: 200, conservee: false } },
      // Deux premiers gestes dans un ordre ou dans l'autre : les deux se défendent.
      solution: { avant: [['trace', 'controler'], ['suspendre', 'controler'], ['controler', 'restaurer'], ['restaurer', 'verifier']], exclues: ['effacer', 'accuser'] },
      indices: ['Qu’est-ce qui serait perdu pour toujours si on commençait mal ?', 'Tant que l’accès n’est pas suspendu, l’annonce peut revenir.', 'On ne restaure pas une sauvegarde qu’on n’a pas regardée.', 'Trace et suspension d’abord, puis contrôler la sauvegarde, restaurer, vérifier.'],
    },
    {
      id: 'sauvegarde', type: 'sauvegarde', objectif: 'verifier-sauvegarde', fragment: '2', titre: 'Choisir la sauvegarde',
      consigne: 'Trois sauvegardes fictives existent. Laquelle restaurer, et que faut-il refaire ensuite ?',
      donnees: { sauvegardes: [{ id: 's0', heure: 'hier, 18 h', contenu: 'Page de la fête présente. Horaires de samedi absents.' }, { id: 's1', heure: '12 h 00', contenu: 'Page de la fête et horaires présents. Trois images de la galerie absentes.' }, { id: 's2', heure: '12 h 45', contenu: 'Annonce « La fête est annulée » présente.' }] },
      solution: { choix: 's1', refaire: 'images' },
      indices: ['La plus récente n’est pas toujours la bonne.', 'Compare chaque heure avec 12 h 42.', 'Cherche la dernière sauvegarde complète avant l’annonce.', 'Celle de 12 h 00, puis remettre les trois images déposées à 12 h 41 par le club photo.'],
    },
    {
      id: 'debrief', type: 'debrief', objectif: 'rendre-compte', fragment: '6', titre: 'Rendre compte',
      consigne: 'Range chaque phrase : ce qu’on sait, ce qu’on ne sait pas, ce qu’on fait ensuite.',
      donnees: { colonnes: [['sait', 'Ce qu’on sait'], ['ignore', 'Ce qu’on ne sait pas'], ['ensuite', 'Ce qu’on fait ensuite']], phrases: [{ id: 'p1', texte: 'L’annonce est partie du compte « club-journal ».' }, { id: 'p2', texte: 'Le site affiche de nouveau la page de la fête.' }, { id: 'p3', texte: 'La personne qui utilisait l’appareil inconnu.' }, { id: 'p4', texte: 'Changer le secret du compte et limiter qui peut publier.' }, { id: 'p5', texte: 'Demander une relecture avant chaque annonce.' }] },
      solution: { p1: 'sait', p2: 'sait', p3: 'ignore', p4: 'ensuite', p5: 'ensuite' },
      indices: ['Une phrase qui commence par un verbe d’action parle souvent de la suite.', 'Un fait se retrouve dans le journal, l’historique ou sur le site.', 'Peut-on répondre avec les sources du jeu ?', 'Sait : p1 et p2. Ne sait pas : l’appareil inconnu. Ensuite : le secret du compte et la relecture.'],
    },
  ],
  bilan: { sait: ['La page est rétablie et vérifiée.'], ignore: ['Qui utilisait l’appareil inconnu.'], ensuite: ['Relire chaque annonce avant publication.', 'Réviser les droits des comptes partagés.'], question: 'Quelle règle simple aurait évité l’incident ?' },
};
