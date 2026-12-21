// Niveau 2 — Enquête (2de / 1re). BROUILLON : contenu complet, non affiché aux élèves.
// Composants à développer avant publication : 'carte-reseau', 'chronologie', 'preuves' (voir docs/CYBER-LAB-EXTENSIONS.md).
// Suite de l'histoire du niveau 1. Heures, comptes et postes sont fictifs ; un compte de jeu n'est pas une personne.
export default {
  id: 'reseau-n2', version: '0.1.0', statut: 'brouillon', niveau: 2, titre: 'La minute 12 h 42', sousTitre: 'Enquête',
  niveaux: ['2de', '1re'], prerequis: ['reseau-n1'], duree: [20, 25], difficulte: 3,
  objectifs: [
    { id: 'croiser-sources', libelle: 'Croiser un journal, un historique et des permissions' },
    { id: 'ordonner-evenements', libelle: 'Remettre des événements dans l’ordre' },
    { id: 'prouver-suggerer', libelle: 'Distinguer ce qu’un indice prouve de ce qu’il suggère' },
  ],
  competences: ['Lire un journal d’événements', 'Raisonner à partir de plusieurs sources', 'Écarter une hypothèse avec un indice'],
  modes: ['entrainement', 'mission'], tentatives: { aideApres: 2 }, validation: 'auto',
  recompense: { palier: 2, tampon: { titre: 'Enquête réseau', jp: '調査', icone: '🧭' } },
  roles: [{ id: 'lecture', icone: '🔎', nom: 'Lecture des indices' }, { id: 'carte', icone: '🗺️', nom: 'Carte du réseau' }, { id: 'decision', icone: '⚖️', nom: 'Décision et justification' }],
  etapes: [
    {
      id: 'explorer', type: 'carte-reseau', objectif: 'croiser-sources', fragment: '4', titre: 'Explorer la carte',
      consigne: 'Ouvre les trois sources sur la carte du réseau. Quel compte a publié l’annonce, et quel compte pouvait le faire ?',
      donnees: {
        noeuds: [{ id: 'exterieur', nom: 'Extérieur', x: 10, y: 20 }, { id: 'boite', nom: 'Boîte mail du club', x: 40, y: 20, source: 'journal' }, { id: 'poste3', nom: 'Poste 3, club journal', x: 40, y: 60, source: 'journal' }, { id: 'poste5', nom: 'Poste 5, club photo', x: 70, y: 60, source: 'journal' }, { id: 'site', nom: 'Site du campus', x: 70, y: 20, source: 'historique' }, { id: 'comptes', nom: 'Fiche des permissions', x: 90, y: 40, source: 'permissions' }],
        liens: [['exterieur', 'boite'], ['boite', 'poste3'], ['poste3', 'site'], ['poste5', 'site'], ['exterieur', 'site'], ['comptes', 'site']],
        journal: [
          { id: 'j1', heure: '12 h 31', texte: 'Boîte mail du club journal : message « URGENT » reçu.' },
          { id: 'j2', heure: '12 h 36', texte: 'Poste 3 : page extérieure « compte-verif.example » ouverte.' },
          { id: 'j3', heure: '12 h 39', texte: 'Compte « club-journal » : connexion depuis un appareil inconnu, hors du campus.' },
          { id: 'j4', heure: '12 h 41', texte: 'Compte « club-photo » : connexion depuis le poste 5.' },
        ],
        historique: [
          { id: 'h1', heure: '12 h 41', texte: '« club-photo » dépose trois images dans la galerie.' },
          { id: 'h2', heure: '12 h 42', texte: '« club-journal » publie l’annonce « La fête du campus est annulée ! ». Relecture : aucune.' },
        ],
        permissions: [{ compte: 'club-journal', droits: ['déposer des images', 'publier une annonce'] }, { compte: 'club-photo', droits: ['déposer des images'] }, { compte: 'vie-du-campus', droits: ['publier une annonce', 'relire une annonce'] }],
      },
      solution: { publie: 'club-journal', ecarte: 'club-photo' },
      faussePiste: { indice: 'j4', pourquoi: 'Le compte « club-photo » se connecte une minute avant l’annonce.', ecarteePar: 'permissions', explication: 'Ce compte peut seulement déposer des images. L’historique le confirme : il a déposé trois images, pas une annonce.' },
      indices: ['Commence par l’heure de l’annonce, puis remonte le temps.', 'Une connexion juste avant l’annonce ne suffit pas : ce compte avait-il le droit de publier ?', 'Compare la fiche des permissions avec l’historique de publication.', 'Le compte « club-journal » a publié. Le compte « club-photo » est écarté : il ne peut que déposer des images.'],
    },
    {
      id: 'ordre', type: 'chronologie', objectif: 'ordonner-evenements', fragment: '1', titre: 'Reconstituer les faits',
      consigne: 'Remets les événements dans l’ordre, du plus ancien au plus récent.',
      donnees: { evenements: [{ id: 'message', texte: 'Le message « URGENT » arrive.' }, { id: 'page', texte: 'La page extérieure est ouverte au poste 3.' }, { id: 'connexion', texte: 'Un appareil inconnu utilise le compte du club.' }, { id: 'annonce', texte: 'L’annonce est publiée sans relecture.' }, { id: 'appel', texte: 'Nagi appelle à l’aide.' }] },
      solution: ['message', 'page', 'connexion', 'annonce', 'appel'],
      indices: ['Chaque événement a une heure dans une des sources.', 'Le message est arrivé avant que la page soit ouverte.', 'La connexion inconnue est à 12 h 39, l’annonce à 12 h 42.', 'Message, page extérieure, connexion inconnue, annonce, appel de Nagi.'],
    },
    {
      id: 'preuves', type: 'preuves', objectif: 'prouver-suggerer', fragment: '8', titre: 'Prouvé ou suggéré ?',
      consigne: 'Pour chaque phrase, décide : les indices le prouvent, le suggèrent seulement, ou ne disent rien.',
      donnees: { choix: [['prouve', 'Prouvé'], ['suggere', 'Suggéré'], ['rien', 'On ne peut pas dire']], affirmations: [{ id: 'compte', texte: 'L’annonce a été publiée avec le compte « club-journal ».' }, { id: 'vol', texte: 'Le mot de passe du club a été donné sur la page extérieure.' }, { id: 'membre', texte: 'Un membre du club journal a voulu annuler la fête.' }, { id: 'photo', texte: 'Le compte « club-photo » ne pouvait pas publier l’annonce.' }, { id: 'auteur', texte: 'On sait qui utilisait l’appareil inconnu.' }] },
      solution: { compte: 'prouve', vol: 'suggere', membre: 'rien', photo: 'prouve', auteur: 'rien' },
      indices: ['« Prouvé » veut dire : une source le montre directement.', 'Un compte n’est pas une personne : quelqu’un d’autre peut s’en servir.', 'L’ordre « page ouverte, puis connexion inconnue » rend une idée probable. Est-elle montrée pour autant ?', 'Prouvé : le compte utilisé et la limite de « club-photo ». Suggéré : le mot de passe donné. Les deux autres ne peuvent pas être affirmés.'],
    },
  ],
  bilan: {
    sait: ['L’annonce a été publiée avec le compte « club-journal », sans relecture.', 'Ce compte a servi depuis un appareil inconnu à 12 h 39.', '« club-photo » est hors de cause.'],
    ignore: ['Qui utilisait l’appareil inconnu.', 'Qui était au poste 3 à 12 h 36.'], ensuite: ['Ouvrir le poste de réponse à l’incident.', 'Protéger le compte du club avant de rétablir la page.'],
    question: 'Quel indice aurait pu faire accuser quelqu’un à tort, et qu’est-ce qui l’a écarté ?',
  },
};
