// Niveau 3 — Réponse (1re / Terminale). Jouée au Centre de sécurité. Les actions ne changent que l'état du jeu.
const ROLES = [{ id: 'lecture', icone: '🔎', nom: 'Lecture des indices' }, { id: 'carte', icone: '🗺️', nom: 'Carte du réseau' }, { id: 'decision', icone: '⚖️', nom: 'Décision et justification' }];
export default {
  id: 'reseau-n3', version: '1.0.0', statut: 'pret', niveau: 3, titre: 'Remettre le site en service', sousTitre: 'Réponse', guide: 'nagi',
  niveaux: ['1re', 'Tle'], prerequis: ['reseau-n1', 'reseau-n2'], duree: [15, 20], difficulte: 4,
  objectifs: [
    { id: 'prioriser-actions', libelle: 'Choisir et justifier un ordre d’action' },
    { id: 'verifier-sauvegarde', libelle: 'Vérifier une sauvegarde avant de restaurer' },
    { id: 'rendre-compte', libelle: 'Séparer faits, inconnues et suites à donner' },
  ],
  competences: ['Gérer un incident avec méthode', 'Justifier une décision', 'Rendre compte sans accuser'],
  modes: ['entrainement', 'mission'], tentatives: { aideApres: 2 }, validation: 'auto',
  recompense: { palier: 3, tampon: { titre: 'Site rétabli', jp: '復旧', icone: '🛠️' } }, roles: ROLES,
  resume: ['À 12 h 42, une fausse annonce a été publiée sur le site avec le compte « club-journal ».', 'Ce compte avait servi à 12 h 39 depuis un appareil inconnu, hors du campus.', 'À 12 h 41, le club photo avait ajouté trois images à la galerie. Il est hors de cause.'],
  intro: { dit: 'Le grand écran est corrigé, mais le site garde la fausse annonce, et le compte du club est toujours ouvert ! À toi de décider quoi faire, et surtout dans quel ordre.' },
  aide: { type: 'memo', titre: '🛠️ Mémo de la réponse', lignes: [['Garder une trace', 'Copier les preuves avant de changer quoi que ce soit.'], ['Limiter les dégâts', 'Empêcher que cela recommence.'], ['Restaurer', 'Remettre une version saine, qu’on a contrôlée.'], ['Vérifier', 'Tester le résultat. Ne pas supposer que tout va bien.']] },
  etapes: [
    {
      id: 'priorites', type: 'prioriser', objectif: 'prioriser-actions', fragment: '5', titre: 'Choisir les priorités', consigne: 'Choisis cinq actions utiles et mets-les dans l’ordre. Puis explique ton premier choix en une phrase, sans écrire de nom.',
      roles: { lecture: 'lit chaque action et imagine son effet', carte: 'place les actions dans le plan', decision: 'écrit la justification de l’équipe' },
      donnees: {
        nombre: 5, actions: [
          { id: 'restaurer', texte: 'Restaurer la page de la fête', effet: 'La page revient à l’état de la sauvegarde.' }, { id: 'effacer', texte: 'Effacer le journal pour repartir à zéro' }, { id: 'suspendre', texte: 'Suspendre l’accès du compte « club-journal »', effet: 'Plus personne ne peut publier avec ce compte.' }, { id: 'verifier', texte: 'Vérifier la page, la galerie et les droits', effet: 'Le résultat est contrôlé, point par point.' },
          { id: 'accuser', texte: 'Afficher le nom des membres du club' }, { id: 'trace', texte: 'Copier le journal et la fausse annonce', effet: 'Les preuves sont gardées.' }, { id: 'controler', texte: 'Contrôler le contenu de la sauvegarde', effet: 'On sait ce que la sauvegarde contient.' },
        ], justification: 'Notre première action est… parce que…',
      },
      // Garder une trace et suspendre l'accès : les deux ordres se défendent.
      solution: { exclues: ['effacer', 'accuser'], avant: [['trace', 'controler'], ['suspendre', 'controler'], ['controler', 'restaurer'], ['restaurer', 'verifier']] },
      retours: {
        juste: 'Les preuves et le compte d’abord, puis la sauvegarde, la remise en service et le contrôle.', effacer: 'Effacer le journal détruit les indices : on ne pourrait plus comprendre ce qui s’est passé.', accuser: 'Afficher des noms n’aide pas : un compte n’est pas une personne, et rien ne prouve qui a agi.',
        'trace-controler': 'Garde une trace plus tôt : chaque changement peut effacer des preuves.', 'suspendre-controler': 'Tant que le compte est ouvert, une autre fausse annonce peut arriver. Suspends-le plus tôt.', 'controler-restaurer': 'On contrôle une sauvegarde avant de la restaurer, pas après.', 'restaurer-verifier': 'On vérifie le résultat après la restauration.',
      },
      indices: ['Qu’est-ce qui serait perdu pour toujours si on commençait mal ?', 'Deux actions n’aident pas du tout. Laquelle détruit des indices ? Laquelle accuse sans preuve ?', 'On ne restaure pas une sauvegarde qu’on n’a pas regardée.', 'Copier les preuves et suspendre l’accès, dans l’ordre que tu veux. Ensuite : contrôler la sauvegarde, restaurer, vérifier.'],
      suite: 'Garder une trace puis suspendre, ou l’inverse : les deux se défendent, si tu sais expliquer ton choix.',
    },
    {
      id: 'sauvegarde', type: 'choisir', objectif: 'verifier-sauvegarde', fragment: '2', titre: 'Choisir la sauvegarde', consigne: 'Trois sauvegardes existent. Laquelle restaurer, et que faudra-t-il refaire après ?',
      roles: { lecture: 'compare le contenu des sauvegardes', carte: 'replace chaque heure par rapport à 12 h 42', decision: 'choisit et prévoit la suite' },
      donnees: {
        fiches: [{ titre: 'Sauvegarde A', heure: 'hier, 18 h', lignes: ['Page de la fête : présente', 'Horaires de samedi : absents', 'Images du club photo : absentes'] }, { titre: 'Sauvegarde B', heure: 'aujourd’hui, 12 h 00', lignes: ['Page de la fête : présente', 'Horaires de samedi : présents', 'Images du club photo : absentes'] }, { titre: 'Sauvegarde C', heure: 'aujourd’hui, 12 h 45', lignes: ['Page de la fête : remplacée par la fausse annonce', 'Horaires de samedi : absents', 'Images du club photo : présentes'] }],
        questions: [
          { id: 'choix', texte: 'Quelle sauvegarde restaurer ?', choix: [['a', 'Sauvegarde A, hier à 18 h'], ['b', 'Sauvegarde B, aujourd’hui à 12 h 00'], ['c', 'Sauvegarde C, aujourd’hui à 12 h 45']] },
          { id: 'refaire', texte: 'Que faudra-t-il refaire ensuite ?', choix: [['rien', 'Rien, une sauvegarde contient tout'], ['images', 'Remettre les trois images du club photo'], ['horaires', 'Réécrire les horaires de samedi']] },
        ],
      },
      solution: { choix: 'b', refaire: 'images' },
      retours: {
        choix: { a: 'Elle est saine, mais il manquerait aussi les horaires de samedi.', b: 'C’est la dernière sauvegarde saine : elle date d’avant l’annonce et contient les horaires.', c: 'Elle est plus récente, mais elle contient la fausse annonce !' },
        refaire: { rien: 'Une sauvegarde s’arrête à son heure. Que s’est-il passé entre 12 h 00 et 12 h 42 ?', images: 'Le club photo les a ajoutées à 12 h 41, après la sauvegarde de 12 h 00.', horaires: 'Regarde la fiche de la sauvegarde B : les horaires y sont déjà.' },
      },
      indices: ['La plus récente n’est pas toujours la bonne.', 'Compare l’heure de chaque sauvegarde avec 12 h 42.', 'Cherche la dernière sauvegarde complète avant l’annonce. Puis demande-toi ce qui a été ajouté entre les deux.', 'La sauvegarde B, puis remettre les trois images ajoutées à 12 h 41 par le club photo.'],
      suite: 'La page de la fête est revenue, et les images aussi. Vérifié, point par point !',
    },
    {
      id: 'debrief', type: 'classer', objectif: 'rendre-compte', fragment: '6', titre: 'Rendre compte', consigne: 'Range chaque phrase du compte rendu : ce qu’on sait, ce qu’on ne sait pas, ce qu’on fait ensuite.',
      roles: { lecture: 'lit les phrases', carte: 'retrouve la source de chaque fait', decision: 'range et relit le compte rendu' },
      donnees: { choix: [['sait', 'On sait'], ['ignore', 'On ne sait pas'], ['ensuite', 'On fait ensuite']], phrases: [{ id: 'p1', texte: 'L’annonce est partie du compte « club-journal ».' }, { id: 'p3', texte: 'Qui utilisait l’appareil inconnu.' }, { id: 'p4', texte: 'Changer le mot de passe du compte et limiter qui peut publier.' }, { id: 'p2', texte: 'Le site affiche de nouveau la page de la fête.' }, { id: 'p5', texte: 'Demander une relecture avant chaque annonce.' }, { id: 'p6', texte: 'Pourquoi cette personne a fait cela.' }] },
      solution: { p1: 'sait', p2: 'sait', p3: 'ignore', p4: 'ensuite', p5: 'ensuite', p6: 'ignore' },
      retours: { p1: 'On le sait : l’historique du site le montre.', p2: 'On le sait : l’équipe vient de le vérifier.', p3: 'On ne le sait pas : aucune source ne donne de nom.', p4: 'À faire : c’est une protection pour la suite.', p5: 'À faire : une relecture aurait arrêté la fausse annonce.', p6: 'On ne le sait pas : aucune source ne parle d’une intention.' },
      indices: ['Une phrase qui commence par un verbe d’action parle souvent de la suite.', 'Un fait se retrouve dans une source, ou vient d’être vérifié.', 'Peut-on répondre avec les sources du jeu ? Si non, on ne sait pas.', 'On sait : le compte utilisé, le site rétabli. On ne sait pas : qui, et pourquoi. Ensuite : le mot de passe et la relecture.'],
      suite: 'Un bon compte rendu dit aussi ce qu’on ne sait pas.',
    },
  ],
  poste: { ouvrir: 'Clore l’incident', titre: 'Incident clos', texte: 'Le site est rétabli, le compte est protégé et le compte rendu est prêt. Ficelle peut enfin souffler !' },
  bilan: {
    sait: ['La page de la fête est rétablie et vérifiée.', 'Le compte du club est suspendu.', 'Les preuves sont gardées.'], ignore: ['Qui utilisait l’appareil inconnu.', 'Pourquoi cette personne a agi ainsi.'], ensuite: ['Changer le mot de passe du compte du club.', 'Relire chaque annonce avant publication.', 'Donner à chaque compte seulement les droits utiles.'],
    question: 'Pour finir, à l’oral : quelle règle simple aurait évité tout l’incident ?',
  },
};
