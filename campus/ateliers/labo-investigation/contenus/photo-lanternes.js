// Mission « La photo des lanternes » : une vraie photo, une fausse légende (4e à Terminale).
// Fichiers, dates et messages sont fictifs. Aucun fichier réel n'est lu ni analysé.
import { SCENE } from './scene.js';
export default {
  id: 'photo-lanternes', version: '1.0.0', statut: 'pret', niveau: 1, titre: 'La photo des lanternes', sousTitre: 'Investigation', guide: 'kori',
  niveaux: ['4e', '3e', '2de', '1re', 'Tle'], prerequis: [], duree: [15, 20], difficulte: 2,
  objectifs: [
    { id: 'observer-image', libelle: 'Comparer une image et sa légende' },
    { id: 'lire-metadonnees', libelle: 'Lire les propriétés d’un fichier et connaître leurs limites' },
    { id: 'retracer-image', libelle: 'Retracer le trajet d’une image' },
    { id: 'conclure', libelle: 'Conclure sans dire plus que ce que l’on sait' },
  ],
  competences: ['Vérifier la source et le contexte d’une image', 'Interpréter des métadonnées avec prudence', 'Croiser plusieurs sources'],
  modes: ['entrainement', 'mission'], tentatives: { aideApres: 2 }, validation: 'auto',
  recompense: { palier: 2, tampon: { titre: 'Œil de lynx', jp: '鑑識', icone: '🔍' } },
  roles: [{ id: 'observation', icone: '🔎', nom: 'Observation' }, { id: 'fichiers', icone: '🗂️', nom: 'Fichiers et dates' }, { id: 'decision', icone: '⚖️', nom: 'Décision et justification' }],
  intro: { dit: 'Une photo circule depuis ce matin : « La tempête a détruit les lanternes de la fête ! » Tout le monde la partage. Moi, quelque chose me chiffonne. Tu m’aides à vérifier ?' },
  aide: { type: 'memo', titre: '🔍 Mémo de l’enquêteur', lignes: [['Légende', 'Le texte qui accompagne une image. Une vraie photo peut avoir une fausse légende.'], ['Métadonnées', 'Des informations rangées dans le fichier : date, appareil, dimensions. Elles aident, mais on peut les effacer ou les modifier.'], ['Prise de vue et création', 'La prise de vue est le moment où l’on prend la photo. La création est le moment où ce fichier apparaît sur un appareil, par exemple quand on fait une copie.'], ['Un bon réflexe', 'Un seul indice ne suffit pas. On cherche plusieurs sources qui disent la même chose.']] },
  etapes: [
    {
      id: 'observer', type: 'inspecter', objectif: 'observer-image', fragment: '2', titre: 'Observer la photo', consigne: 'Regarde les détails à la loupe. Garde trois détails qui contredisent la légende.',
      roles: { observation: 'décrit ce qu’on voit vraiment', fichiers: 'compare avec la légende', decision: 'choisit les trois détails' },
      donnees: {
        nombre: 3, image: SCENE, description: 'Dessin d’une place avec un arbre, une horloge, une banderole, des lanternes posées au sol, une caisse, un chat et une flaque.',
        legende: { qui: 'Message reçu le 12 décembre, à 8 h 10', texte: '« Photo prise ce matin : la tempête a détruit les lanternes de la fête ! »' },
        zones: [
          { id: 'arbre', nom: 'L’arbre', x: 17, y: 30, vue: [10, 20, 210, 170], vu: 'Un cerisier couvert de fleurs roses. Quelques pétales sont tombés.' },
          { id: 'nuage', nom: 'Le ciel', x: 42, y: 12, vue: [190, 4, 160, 100], vu: 'Un petit nuage blanc dans un ciel clair.' },
          { id: 'horloge', nom: 'L’horloge', x: 51.6, y: 55, vue: [270, 100, 120, 100], vu: 'Une horloge à aiguilles. Il fait grand jour.' },
          { id: 'banderole', nom: 'La banderole', x: 92, y: 32, vue: [390, 50, 240, 90], vu: 'Une banderole rose, bien accrochée, avec un texte.' },
          { id: 'lanternes', nom: 'Les lanternes', x: 45, y: 82, vue: [176, 270, 230, 120], vu: 'Cinq lanternes sont posées sur une bâche bleue.' },
          { id: 'caisse', nom: 'La caisse', x: 72.8, y: 67, vue: [405, 225, 122, 88], vu: 'Une caisse en bois, à côté de la bâche, avec une étiquette.' },
          { id: 'chat', nom: 'Le chat', x: 91, y: 86, vue: [525, 275, 110, 90], vu: 'Un chat gris est assis et regarde l’objectif.' },
          { id: 'flaque', nom: 'La flaque', x: 18, y: 88, vue: [40, 310, 150, 85], vu: 'Un peu d’eau sur le sol, au pied de l’arbre.' },
        ],
      },
      solution: { nombre: 3, pertinents: ['arbre', 'horloge', 'banderole', 'caisse'] },
      retours: {
        arbre: 'L’arbre : un cerisier ne se couvre pas de fleurs comme ça en décembre.', horloge: 'L’horloge : il est 3 h 40 et il fait jour, donc c’est l’après-midi. Le message date de 8 h 10. Une horloge peut être mal réglée : il faut d’autres détails.',
        banderole: 'La banderole : elle annonce la fête du printemps, pas une fête de décembre.', caisse: 'La caisse : « À ranger ». Quelqu’un rangeait les lanternes, ce n’est pas une tempête.',
        nuage: 'Le ciel : un ciel clair est possible après une tempête. Cela ne contredit pas la légende.', lanternes: 'Les lanternes : elles sont au sol, mais cela irait aussi avec la légende. Regarde plutôt autour.',
        chat: 'Le chat : très mignon, mais il ne dit rien sur la date.', flaque: 'La flaque : pluie ou arrosage ? Elle ne permet pas de choisir.',
      },
      indices: ['La légende donne deux informations : un moment (ce matin, en décembre) et une cause (une tempête).', 'Cherche la saison : quels détails ne vont pas avec décembre ?', 'Lis aussi ce qui est écrit sur l’image, et regarde l’heure.', 'Quatre détails conviennent : l’arbre en fleurs, l’horloge, la banderole et l’étiquette de la caisse. Choisis-en trois.'],
      suite: 'La photo ne raconte pas ce que dit la légende. Allons voir d’où elle vient !',
    },
    {
      id: 'fichiers', type: 'choisir', objectif: 'lire-metadonnees', fragment: '7', titre: 'Comparer les fichiers', consigne: 'Frissou a trouvé trois fichiers avec la même scène. Compare leurs propriétés, puis réponds.',
      roles: { observation: 'lit les propriétés à voix haute', fichiers: 'compare les dates et les dimensions', decision: 'répond et justifie' },
      donnees: {
        fiches: [
          { titre: 'lanternes-tempete.jpg', heure: 'Reçu par message', lignes: ['Prise de vue : non renseignée', 'Création : 12 décembre, 8 h 02', 'Dimensions : 1200 × 750', 'Appareil : non renseigné'] },
          { titre: 'IMG_0412.jpg', heure: 'Album du club photo', lignes: ['Prise de vue : 4 avril, 15 h 40', 'Création : 4 avril, 15 h 40', 'Dimensions : 4000 × 2500', 'Appareil : appareil du club photo'] },
          { titre: 'affiche-final.jpg', heure: 'Dossier des affiches', lignes: ['Prise de vue : 4 avril, 15 h 40', 'Création : 6 avril, 10 h 15', 'Dimensions : 2000 × 1250', 'Logiciel : retouche d’images'] },
        ],
        questions: [
          { id: 'original', texte: 'Quel fichier est le plus proche de la photo d’origine ?', choix: [['recu', 'lanternes-tempete.jpg'], ['img', 'IMG_0412.jpg'], ['affiche', 'affiche-final.jpg']] },
          { id: 'creation', texte: 'Le fichier reçu a été créé le 12 décembre. Que peut-on en déduire ?', choix: [['prise', 'La photo a été prise le 12 décembre'], ['tempete', 'Il y a eu une tempête ce jour-là'], ['copie', 'Ce fichier est apparu ce jour-là, la photo peut être plus ancienne'], ['faux', 'L’image est forcément truquée']] },
          { id: 'limite', texte: 'Peut-on faire entièrement confiance à la date de prise de vue ?', choix: [['oui', 'Oui, un appareil photo ne se trompe jamais'], ['croiser', 'Non, elle peut être fausse ou modifiée : on la compare à d’autres indices'], ['jamais', 'Non, les métadonnées ne servent à rien']] },
        ],
      },
      solution: { original: 'img', creation: 'copie', limite: 'croiser' },
      retours: {
        original: { recu: 'Ce fichier est plus petit, et sa prise de vue a disparu : c’est le signe d’une copie.', img: 'C’est le plus grand, et le seul où la prise de vue et la création tombent au même moment.', affiche: 'La date de prise de vue est là, mais le fichier est passé par un logiciel deux jours plus tard.' },
        creation: { prise: 'Attention : une copie faite aujourd’hui a une date de création d’aujourd’hui.', tempete: 'Le nom du fichier parle de tempête, mais n’importe qui peut renommer un fichier.', copie: 'Copier ou enregistrer une image crée un nouveau fichier, avec une nouvelle date.', faux: 'Une copie n’est pas un trucage. Rien ne montre ici que la scène a été changée.' },
        limite: { oui: 'Un appareil mal réglé enregistre une mauvaise date, et cette date peut être modifiée.', croiser: 'Ici, les fleurs, l’horloge et l’album racontent la même histoire que la date.', jamais: 'Elles restent utiles : ce sont des indices, à croiser avec d’autres.' },
      },
      indices: ['Lis la différence entre « prise de vue » et « création » dans le mémo.', 'Une copie est souvent plus petite que l’original, et perd parfois des informations.', 'Que se passe-t-il si tu enregistres aujourd’hui une photo de l’an dernier ?', 'L’original est IMG_0412.jpg. La date de création est celle de la copie. La date de prise de vue est un indice à croiser.'],
      suite: 'On a retrouvé la source ! Il reste à comprendre comment la photo est arrivée jusqu’à toi.',
    },
    {
      id: 'trajet', type: 'chronologie', objectif: 'retracer-image', fragment: '5', titre: 'Retracer le trajet', consigne: 'Remets le trajet de l’image dans l’ordre, du plus ancien au plus récent.',
      roles: { observation: 'lit chaque événement', fichiers: 'retrouve la date dans le carnet', decision: 'relit l’histoire complète' },
      donnees: {
        evenements: [{ id: 'message', texte: 'L’image est envoyée avec la légende sur la tempête.' }, { id: 'album', texte: 'La photo est rangée dans l’album du club.' }, { id: 'doute', texte: 'Frissou décide de vérifier.' }, { id: 'prise', texte: 'Le club photo prend la photo.' }, { id: 'copie', texte: 'Une copie plus petite est enregistrée sous un nouveau nom.' }],
        titreRappel: '🗂️ Carnet des dates', rappel: ['IMG_0412.jpg, prise de vue : 4 avril, 15 h 40', 'Album du club photo, dernier ajout : 5 avril, 17 h 10', 'lanternes-tempete.jpg, création : 12 décembre, 8 h 02', 'Messagerie, image reçue : 12 décembre, 8 h 10', 'Carnet de Frissou, première note : 12 décembre, 8 h 25'],
      },
      solution: ['prise', 'album', 'copie', 'message', 'doute'],
      retours: { prise: '4 avril, 15 h 40 : le club photo prend la photo.', album: '5 avril, 17 h 10 : la photo est rangée dans l’album du club.', copie: '12 décembre, 8 h 02 : une copie est enregistrée sous un nouveau nom.', message: '12 décembre, 8 h 10 : l’image est envoyée avec la légende.', doute: '12 décembre, 8 h 25 : Frissou décide de vérifier.' },
      indices: ['Ouvre le carnet des dates sous la liste.', 'Commence par séparer avril et décembre.', 'En décembre, il faut d’abord avoir la copie pour pouvoir l’envoyer.', 'Prise de la photo, album, copie, message, vérification de Frissou.'],
      suite: 'Huit mois séparent la photo et le message. La même image a changé d’histoire en route.',
    },
    {
      id: 'conclure', type: 'classer', objectif: 'conclure', fragment: '3', titre: 'Conclure avec prudence', consigne: 'Pour chaque phrase, décide : nos indices la confirment, la contredisent, ou ne permettent pas de le dire.',
      roles: { observation: 'relit chaque phrase, mot à mot', fichiers: 'cite les indices qui en parlent', decision: 'choisit et justifie' },
      donnees: { choix: [['confirme', 'Confirmé'], ['contredit', 'Contredit'], ['rien', 'On ne sait pas']], phrases: [{ id: 'date', texte: 'La photo a été prise bien avant le 12 décembre.' }, { id: 'tempete', texte: 'La photo montre les dégâts d’une tempête de ce matin.' }, { id: 'inventee', texte: 'La scène a été inventée pour le message du 12 décembre.' }, { id: 'intention', texte: 'La personne qui a envoyé l’image voulait faire peur.' }, { id: 'aujourdhui', texte: 'Aujourd’hui, les lanternes de la fête sont en bon état.' }] },
      solution: { date: 'confirme', tempete: 'contredit', inventee: 'contredit', intention: 'rien', aujourdhui: 'rien' },
      retours: { date: 'Confirmé : les fleurs, la banderole, la date et l’album vont dans le même sens.', tempete: 'Contredit : la photo date d’avril, et les lanternes étaient en train d’être rangées.', inventee: 'Contredit : la même scène est dans l’album du club depuis avril. L’image est vraie, c’est la légende qui est fausse.', intention: 'On ne sait pas : cette personne a pu se tromper, ou croire quelqu’un d’autre.', aujourdhui: 'On ne sait pas : une photo d’avril ne dit rien sur aujourd’hui. Il faut aller voir !' },
      indices: ['« Confirmé » demande plusieurs indices qui vont dans le même sens.', 'Une vraie photo peut avoir une fausse légende : ce sont deux questions différentes.', 'Une vieille photo peut-elle montrer l’état des lanternes aujourd’hui ? Peut-elle montrer une intention ?', 'Confirmé : la date ancienne. Contredit : la tempête, et la scène inventée. On ne sait pas : l’intention, et l’état des lanternes aujourd’hui.'],
      suite: 'Tu as démonté la rumeur sans en créer une autre. C’est très fort !',
    },
  ],
  poste: { ouvrir: 'Ouvrir le dossier', titre: 'Dossier résolu', texte: 'L’image est vraie, la légende est fausse. Frissou part vérifier les lanternes sur place, et prévient tout le monde.' },
  bilan: {
    sait: ['La photo a été prise en avril, par le club photo.', 'Elle montre un rangement, pas une tempête.', 'Une copie renommée a circulé le 12 décembre.'],
    ignore: ['Qui a écrit la fausse légende.', 'Si c’était une erreur ou une mauvaise blague.', 'L’état des lanternes aujourd’hui.'],
    ensuite: ['Aller voir les lanternes, ou demander à quelqu’un sur place.', 'Ne plus partager l’image, et expliquer pourquoi.', 'Si on l’a partagée, le dire simplement et corriger.'],
    question: 'Pour finir, à l’oral : quel est le premier réflexe à avoir devant une photo surprenante, avant de la partager ?',
  },
};
