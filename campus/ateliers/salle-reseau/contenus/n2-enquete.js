// Niveau 2 — Enquête (2de / 1re). Jouée au Centre de sécurité (ateliers/centre-securite).
// Suite du niveau 1. Heures, comptes et postes sont fictifs ; un compte de jeu n'est pas une personne.
const ROLES = [{ id: 'lecture', icone: '🔎', nom: 'Lecture des indices' }, { id: 'carte', icone: '🗺️', nom: 'Carte du réseau' }, { id: 'decision', icone: '⚖️', nom: 'Décision et justification' }];
export default {
  id: 'reseau-n2', version: '1.0.0', statut: 'pret', niveau: 2, titre: 'La minute 12 h 42', sousTitre: 'Enquête', guide: 'kori',
  niveaux: ['2de', '1re', 'Tle'], prerequis: ['reseau-n1'], duree: [20, 25], difficulte: 3,
  objectifs: [
    { id: 'croiser-sources', libelle: 'Croiser un journal, un historique et des permissions' },
    { id: 'ordonner-evenements', libelle: 'Remettre des événements dans l’ordre' },
    { id: 'prouver-suggerer', libelle: 'Distinguer ce qu’un indice prouve de ce qu’il suggère' },
  ],
  competences: ['Lire un journal d’événements', 'Raisonner à partir de plusieurs sources', 'Écarter une hypothèse avec un indice'],
  modes: ['entrainement', 'mission'], tentatives: { aideApres: 2 }, validation: 'auto',
  recompense: { palier: 2, tampon: { titre: 'Enquête réseau', jp: '調査', icone: '🧭' } }, roles: ROLES,
  resume: ['À 12 h 42, le site du campus a annoncé que la fête était annulée. Personne n’avait validé ce message.', 'Un message « URGENT », reçu à 12 h 31 par le club journal, se faisait passer pour le service réseau et réclamait un mot de passe.'],
  intro: { dit: 'La bonne annonce est affichée, ouf ! Mais comment la fausse est-elle arrivée sur le site ? J’ai récupéré trois sources. À nous d’enquêter, sans accuser personne trop vite.' },
  aide: { type: 'memo', titre: '🗺️ Mémo de l’enquêteur', lignes: [['Journal de connexion', 'Qui se connecte, quand, et depuis quel poste. Il parle de comptes, pas de personnes.'], ['Historique du site', 'Ce qui a été changé sur le site, et avec quel compte.'], ['Permissions', 'Ce que chaque compte a le droit de faire.'], ['Un bon réflexe', 'Une seule source ne suffit pas. On cherche deux sources qui se confirment.']] },
  etapes: [
    {
      id: 'explorer', type: 'carte-reseau', objectif: 'croiser-sources', fragment: '4', titre: 'Explorer la carte', consigne: 'Ouvre les trois sources sur la carte du réseau, puis réponds aux deux questions.',
      roles: { lecture: 'lit chaque ligne à voix haute', carte: 'ouvre les sources et suit les liens', decision: 'répond après avoir vu les trois sources' },
      donnees: {
        noeuds: [
          { id: 'exterieur', nom: 'Extérieur', icone: '🌍', x: 11, y: 24 }, { id: 'journal', nom: 'Journal de connexion', icone: '📒', x: 40, y: 24, source: true }, { id: 'historique', nom: 'Historique du site', icone: '📰', x: 72, y: 24, source: true },
          { id: 'poste3', nom: 'Poste 3, club journal', icone: '🖥️', x: 24, y: 76 }, { id: 'poste5', nom: 'Poste 5, club photo', icone: '📷', x: 54, y: 76 }, { id: 'permissions', nom: 'Permissions', icone: '🔑', x: 87, y: 76, source: true },
        ],
        liens: [['exterieur', 'journal'], ['journal', 'historique'], ['poste3', 'journal'], ['poste5', 'journal'], ['permissions', 'historique']],
        sources: {
          journal: { entete: ['Heure', 'Poste', 'Événement'], lignes: [['12 h 31', 'Boîte du club journal', 'Message « URGENT » reçu'], ['12 h 36', 'Poste 3', 'Page extérieure « compte-verif.example » ouverte'], ['12 h 39', 'Appareil inconnu, hors du campus', 'Connexion au compte « club-journal »'], ['12 h 41', 'Poste 5', 'Connexion au compte « club-photo »'], ['12 h 50', 'Salle réseau', 'Ficelle signale une annonce non validée']] },
          historique: { entete: ['Heure', 'Compte', 'Changement'], lignes: [['12 h 41', 'club-photo', 'Trois images ajoutées à la galerie'], ['12 h 42', 'club-journal', 'Annonce publiée : « La fête du campus est annulée ! » Relecture : aucune']] },
          permissions: { entete: ['Compte', 'Peut', 'Ne peut pas'], lignes: [['club-journal', 'Ajouter des images, publier une annonce', 'Relire une annonce'], ['club-photo', 'Ajouter des images', 'Publier une annonce'], ['vie-du-campus', 'Publier et relire une annonce', '']] },
        },
        questions: [
          { id: 'publie', texte: 'Quel compte a publié la fausse annonce ?', choix: [['photo', 'club-photo'], ['journal', 'club-journal'], ['vie', 'vie-du-campus']] },
          { id: 'ecarte', texte: 'Le compte « club-photo » s’est connecté une minute avant l’annonce. Pourquoi peut-on l’écarter ?', choix: [['campus', 'Il s’est connecté depuis un poste du campus'], ['droits', 'Il n’a pas le droit de publier une annonce'], ['minute', 'Une minute, c’est trop court pour écrire une annonce'], ['garder', 'On ne peut pas l’écarter : il était là juste avant']] },
        ],
      },
      solution: { publie: 'journal', ecarte: 'droits' },
      retours: {
        publie: { photo: 'L’historique dit autre chose : regarde ce que ce compte a ajouté à 12 h 41.', journal: 'L’historique le montre : l’annonce de 12 h 42 vient du compte « club-journal ».', vie: 'Ce compte en aurait le droit, mais il n’apparaît pas dans l’historique.' },
        ecarte: { campus: 'Être sur le campus ne prouve rien : le poste 3 y est aussi.', droits: 'La fiche des permissions le montre, et l’historique confirme : il a seulement ajouté trois images.', minute: 'C’est possible si le texte était prêt. Cherche un indice plus solide.', garder: 'Être là au même moment ne prouve rien. Que pouvait faire ce compte ?' },
      },
      indices: ['Commence par l’heure de l’annonce, puis remonte le temps.', 'L’historique du site donne le compte qui a publié.', 'Une connexion juste avant l’annonce ne suffit pas : ce compte avait-il le droit de publier ?', 'Le compte « club-journal » a publié. Le compte « club-photo » est écarté : il peut seulement ajouter des images.'],
      suite: 'C’était une fausse piste ! Deux événements proches ne sont pas forcément liés.',
    },
    {
      id: 'ordre', type: 'chronologie', objectif: 'ordonner-evenements', fragment: '1', titre: 'Reconstituer les faits', consigne: 'Remets les événements dans l’ordre, du plus ancien au plus récent.',
      roles: { lecture: 'retrouve les heures dans les sources', carte: 'déplace les événements', decision: 'relit l’histoire complète' },
      donnees: {
        evenements: [{ id: 'annonce', texte: 'L’annonce est publiée sans relecture.' }, { id: 'page', texte: 'La page extérieure est ouverte au poste 3.' }, { id: 'appel', texte: 'Ficelle donne l’alerte.' }, { id: 'message', texte: 'Le message « URGENT » arrive.' }, { id: 'connexion', texte: 'Un appareil inconnu utilise le compte du club.' }],
        rappel: ['12 h 31, 12 h 36, 12 h 39, 12 h 41 et 12 h 50 dans le journal de connexion', '12 h 41 et 12 h 42 dans l’historique du site'],
      },
      solution: ['message', 'page', 'connexion', 'annonce', 'appel'],
      retours: { message: '12 h 31 : le message « URGENT » arrive.', page: '12 h 36 : la page extérieure est ouverte au poste 3.', connexion: '12 h 39 : un appareil inconnu utilise le compte du club.', annonce: '12 h 42 : l’annonce est publiée sans relecture.', appel: '12 h 50 : Ficelle donne l’alerte.' },
      indices: ['Chaque événement a une heure dans une des sources.', 'La page extérieure s’ouvre avec le lien du message : le message est donc arrivé avant.', 'L’appareil inconnu se connecte à 12 h 39, l’annonce est publiée à 12 h 42.', 'Message, page extérieure, appareil inconnu, annonce, alerte de Ficelle.'],
      suite: 'L’histoire se tient. Attention : « après » ne veut pas toujours dire « à cause de ».',
    },
    {
      id: 'preuves', type: 'classer', objectif: 'prouver-suggerer', fragment: '8', titre: 'Prouvé ou suggéré ?', consigne: 'Pour chaque phrase, décide : les sources le prouvent, le suggèrent seulement, ou ne permettent pas de le dire.',
      roles: { lecture: 'relit chaque phrase, mot à mot', carte: 'cherche la source qui en parle', decision: 'choisit et justifie' },
      donnees: { choix: [['prouve', 'Prouvé'], ['suggere', 'Suggéré'], ['rien', 'On ne sait pas']], phrases: [{ id: 'compte', texte: 'L’annonce a été publiée avec le compte « club-journal ».' }, { id: 'vol', texte: 'Le mot de passe du club a été donné sur la page extérieure.' }, { id: 'membre', texte: 'Un membre du club journal a voulu annuler la fête.' }, { id: 'photo', texte: 'Le compte « club-photo » ne pouvait pas publier l’annonce.' }, { id: 'auteur', texte: 'La personne qui utilisait l’appareil inconnu habite loin du campus.' }] },
      solution: { compte: 'prouve', vol: 'suggere', membre: 'rien', photo: 'prouve', auteur: 'rien' },
      retours: { compte: 'Prouvé : c’est écrit dans l’historique du site.', vol: 'Suggéré : la page est ouverte, puis le compte sert ailleurs. C’est très probable, mais aucune source ne montre la saisie.', membre: 'On ne sait pas : un compte n’est pas une personne, et rien ne parle d’une intention.', photo: 'Prouvé : c’est écrit dans la fiche des permissions.', auteur: 'On ne sait pas : « hors du campus » peut vouloir dire juste à côté.' },
      indices: ['« Prouvé » veut dire qu’une source le montre directement.', 'Un compte n’est pas une personne : quelqu’un d’autre peut s’en servir.', 'Page ouverte, puis connexion inconnue : cela rend une idée très probable. Est-elle écrite quelque part ?', 'Prouvé : le compte utilisé, et la limite de « club-photo ». Suggéré : le mot de passe donné. Pour les deux autres, on ne sait pas.'],
      suite: 'Tu as séparé les faits des suppositions. C’est ce qui évite d’accuser quelqu’un à tort.',
    },
  ],
  poste: { ouvrir: 'Ouvrir le poste de réponse', titre: 'Poste de réponse ouvert', texte: 'L’enquête est solide. Le compte « club-journal » est encore utilisable depuis l’extérieur : il faut maintenant protéger le site.' },
  bilan: {
    sait: ['L’annonce a été publiée avec le compte « club-journal », sans relecture.', 'Ce compte a servi depuis un appareil inconnu à 12 h 39.', '« club-photo » est hors de cause.'],
    ignore: ['Qui utilisait l’appareil inconnu.', 'Qui était au poste 3 à 12 h 36.', 'Si le mot de passe a vraiment été saisi.'], ensuite: ['Protéger le compte du club.', 'Remettre le site en service avec méthode.', 'Parler au club journal sans accuser.'],
    question: 'Pour finir, à l’oral : quel indice aurait pu faire accuser quelqu’un à tort, et qu’est-ce qui l’a écarté ?',
  },
};
