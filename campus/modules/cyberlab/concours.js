// Concours et palmarès du « Coin des champions » (labo NSI et Cyber Lab). Tout se modifie ici.
// accroche : une phrase sous le nom. couleurs : dégradé de la carte. icone : emoji.
// debut et fin (AAAA-MM-JJ) donnent l'étiquette « Dans 13 jours », « En ce moment » ou « Terminé », sans rien retoucher.
// tours : [nom, début, fin, dates en toutes lettres, étape] pour un concours en plusieurs étapes, à la place de debut et fin.
// Les dates de data/concours-public.json passent devant celles-ci, grâce à « étape » (tours) ou à officiel (debut, fin).
// entrainement : le bouton principal. conseil : le parcours conseillé, en trois pas [texte, adresse facultative].
// details : [titre, texte], dans le volet « Comment ça marche ? ». ceintures : couleurs dessinées en bandes.
// liens : [texte du bouton, adresse en https:// ou page du campus en ateliers/…]. Un champ vide n'apparaît pas.
// Pour retirer une fiche : visible: false.
export const CONCOURS = [
  { id: 'alkindi', visible: true, icone: '🗝️', titre: 'Alkindi', couleurs: ['#7a1f4b', '#c23a5e'], accroche: 'Casse des codes secrets\u00a0! Des défis de cryptographie, sans rien connaître au départ.', public: '4e, 3e et 2de. Les autres classes peuvent faire les deux premiers tours.',
    tours: [['1er tour', '2026-12-07', '2027-01-22', 'jusqu’au 22\u00a0janvier 2027', 'tour-1'], ['2e tour', '2027-02-01', '2027-02-26', 'du 1er au 26\u00a0février 2027', 'tour-2'], ['Préparation du 3e tour', '2027-03-01', '2027-03-21', 'à partir du 1er\u00a0mars 2027'], ['3e tour', '2027-03-22', '2027-04-09', 'du 22\u00a0mars au 9\u00a0avril 2027', 'tour-3'], ['Finale', '2027-05-12', '2027-05-12', 'mercredi 12\u00a0mai 2027', 'finale']],
    details: [
      ['1er\u00a0tour', '45\u00a0minutes, 8\u00a0défis, en classe, seul ou à deux. Chaque défi existe en trois niveaux de difficulté.'],
      ['2e\u00a0tour', '45\u00a0minutes et 3\u00a0défis plus corsés. Ouvert à tout le monde, sans sélection.'],
      ['3e\u00a0tour', 'En équipe, jusqu’à 4. On s’entraîne d’abord sur les sujets pour se qualifier, puis épreuve de 1\u00a0h\u00a030 en classe.'],
      ['Finale', 'Les 20\u00a0meilleures équipes de France, avec des ateliers animés par des chercheurs.'],
      ['Qui était Al-Kindi\u00a0?', 'Un savant du IXe\u00a0siècle. Il savait déjà casser un code en comptant les lettres les plus fréquentes\u00a0!'],
    ],
    entrainement: ['S’entraîner au campus\u00a0: le cabinet de cryptographie', 'ateliers/cabinet-crypto/'],
    conseil: [['Le code César et l’alphabet mélangé, au campus', 'ateliers/cabinet-crypto/'], ['Un ancien défi, version une étoile', 'https://epreuve.concours-alkindi.fr/'], ['Le même défi, version deux étoiles']],
    liens: [['Site officiel', 'https://concours-alkindi.fr/']] },
  { id: 'algorea', visible: true, icone: '🤖', titre: 'Algoréa', couleurs: ['#1f3f8f', '#3f74d1'], accroche: 'Programme un robot et change de couleur à chaque victoire, comme au judo et au karaté\u00a0!', public: 'Du CM1 à la Terminale, même sans avoir jamais programmé', ceintures: [['Blanche', '#ffffff'], ['Jaune', '#ffd84d'], ['Orange', '#f28c28'], ['Verte', '#5cc081']],
    tours: [['1er tour', '2027-01-04', '2027-02-26', 'du 4\u00a0janvier au 26\u00a0février 2027', 'tour-1'], ['2e tour', '2027-03-01', '2027-05-02', 'du 1er\u00a0mars au 2\u00a0mai 2027', 'tour-2'], ['Quart de finale', '2027-05-06', '2027-05-21', 'du 6 au 21\u00a0mai 2027', 'quart'], ['Demi-finale', '2027-05-24', '2027-06-06', 'du 24\u00a0mai au 6\u00a0juin 2027', 'demi-finale']],
    details: [
      ['Le principe', 'Tu guides un robot sur une grille, en Scratch, Blockly ou Python. Une épreuve dure 45\u00a0minutes.'],
      ['Des couleurs, comme les ceintures du dojo', 'Atteins le score demandé et la couleur suivante s’ouvre\u00a0: tu peux la tenter dès l’heure suivante.'],
      ['Ta couleur de départ', 'Blanche ou jaune, selon ton score au Castor. On peut aussi commencer sans avoir fait le Castor.'],
      ['Seul ou à deux', 'Le binôme est possible en blanche et en jaune.'],
      ['Ton code personnel', 'Garde-le secret et conserve-le jusqu’à la fin. N’utilise jamais deux codes différents\u00a0: c’est éliminatoire.'],
      ['Quart de finale', '2\u00a0heures. Pour y aller\u00a0: un bon score en orange, ou le niveau\u00a03 validé sur france-ioi.org.'],
      ['Demi-finale et finale', 'Demi-finale de 3\u00a0heures. Finale début juillet\u00a0: un stage de 6\u00a0jours, jusqu’en 1re.'],
    ],
    entrainement: ['S’entraîner au campus\u00a0: le Labo des algorithmes', 'ateliers/labo-algo/'],
    conseil: [['Quatre défis de la ceinture blanche, au campus', 'ateliers/labo-algo/'], ['Une ancienne épreuve, dans les conditions du concours', 'https://concours.castor-informatique.fr/?team=prepalgo'], ['La ceinture suivante']],
    liens: [['Site officiel', 'https://www.algorea.org/'], ['Entrer mon code', 'https://concours.castor-informatique.fr/']] },
  { id: 'passe-ton-hack', visible: true, icone: '🛡️', titre: 'Passe ton Hack d’abord\u00a0!', couleurs: ['#0c3b45', '#12808a'], accroche: 'Des défis de cybersécurité en équipe, dans la peau des cybercombattants.', public: 'Lycée, équipes de 2 à 6', dates: 'du 18\u00a0janvier au 5\u00a0février 2027', modele: '{periode}', officiel: { debut: 'challenge/debut', fin: 'challenge/fin' }, debut: '2027-01-18', fin: '2027-02-05', note: 'Vise le 5\u00a0février\u00a0: l’heure de fermeture est à vérifier. Inscriptions closes.',
    details: [
      ['Le principe', 'Une quinzaine d’épreuves en ligne, sur trois semaines. À chaque réussite, tu captures un «\u00a0drapeau\u00a0»\u00a0: un code caché à trouver.'],
      ['Les thèmes', 'Sécurité du Web et des réseaux, programmation, cryptographie, recherche d’informations.'],
      ['La règle d’or', 'On s’entraîne seulement sur des sites prévus pour ça. Attaquer un vrai site est interdit par la loi.'],
      ['Par où commencer\u00a0?', 'Challenges Kids pour débuter, puis Hackropole et Root-Me pour aller plus loin.'],
    ],
    entrainement: ['S’entraîner au campus\u00a0: le parcours express', 'ateliers/parcours-cyber/'],
    conseil: [['L’enquête de la salle réseau, pour repérer les indices', 'ateliers/salle-reseau/'], ['Les quatre modules du parcours express', 'ateliers/parcours-cyber/'], ['Un premier flag sur Challenges Kids', 'https://www.challenges-kids.fr/']],
    liens: [['Page officielle', 'https://eduscol.education.gouv.fr/6738/education-et-cybersecurite'], ['Hackropole', 'https://hackropole.fr/fr/'], ['Root-Me', 'https://www.root-me.org/']] },
  { id: 'trophees-nsi', visible: true, icone: '🏆', titre: 'Trophées NSI', couleurs: ['#7a4b08', '#9c6710'], accroche: 'Imagine et programme ton propre projet en équipe\u00a0: un jeu, une appli, un site…', public: 'Spécialité NSI, Première et Terminale', dates: 'dépôt des projets jusqu’au 23\u00a0mars 2027, 20\u00a0h', modele: 'dépôt des projets jusqu’au {fin}', officiel: { debut: 'inscription/debut', fin: 'depot/limite' }, debut: '2026-10-12', fin: '2027-03-23',
    details: [['Le thème 2027', '«\u00a0Santé et informatique\u00a0». Il n’est pas obligatoire\u00a0: ton idée peut être complètement différente.'], ['Deux étapes', 'Les meilleurs projets de chaque territoire partent en finale nationale.'], ['Les prix', 'Meilleur projet, meilleur jeu, originalité, nature et informatique, prix du public…']],
    entrainement: ['Se préparer sur le site des Trophées', 'https://trophees-nsi.fr/se-preparer'],
    conseil: [['Une idée simple, en équipe, racontée en deux phrases'], ['Une première version qui marche, même toute petite'], ['Le dossier et la vidéo, sans attendre la dernière semaine', 'https://trophees-nsi.fr/se-preparer']],
    liens: [['Site officiel', 'https://trophees-nsi.fr/']] },
  { id: 'nuit-du-code', visible: true, icone: '🌙', titre: 'Nuit du Code', couleurs: ['#33206b', '#7048c4'], accroche: 'Un marathon de 6\u00a0heures, en une journée, pour créer ton jeu vidéo\u00a0!', public: 'Lycée, équipes de 2 ou 3', dates: 'une journée entre le 3 et le 28\u00a0mai 2027', officiel: { debut: 'fenetre/debut', fin: 'fenetre/fin' }, modele: 'une journée, {periode}', debut: '2027-05-03', fin: '2027-05-28', enCours: 'Ce mois-ci',
    details: [['Le jour J', 'Tu découvres plusieurs univers, avec leurs images et leurs sons. Ton équipe en choisit un et invente le jeu.'], ['Les langages', 'Scratch ou Python, avec le moteur de jeu rétro Pyxel.'], ['Ce qui compte', 'Un jeu agréable à jouer, créatif et original.']],
    entrainement: ['Suivre les tutos Python', 'https://nuitducode.forge.apps.education.fr/docs/PYTHON/'],
    conseil: [['Dessiner un personnage au campus, dans Pixel Matsuri', 'ateliers/matsuri/?module=pixel'], ['Le faire bouger, avec un tuto', 'https://nuitducode.forge.apps.education.fr/docs/PYTHON/'], ['Un mini-jeu fini en une heure']],
    liens: [['Site officiel', 'https://www.nuitducode.net/'], ['Tutos Scratch', 'https://nuitducode.forge.apps.education.fr/docs/SCRATCH/']] },
  { id: 'castor', visible: true, icone: '🦫', titre: 'Castor Informatique', couleurs: ['#5b3a1e', '#96612d'], accroche: '45\u00a0minutes d’énigmes et de logique pour découvrir l’informatique en s’amusant.', public: 'Collège et lycée', dates: 'terminé depuis le 19\u00a0décembre 2026', officiel: { debut: 'epreuve/debut', fin: 'epreuve/fin' }, debut: '2026-11-08', fin: '2026-12-19', note: 'Résultats en attente.',
    entrainement: ['Essayer les anciens sujets', 'https://concours.castor-informatique.fr/'],
    conseil: [['Un ancien sujet, sans se presser', 'https://concours.castor-informatique.fr/'], ['Les défis de logique du Labo des algorithmes', 'ateliers/labo-algo/'], ['Algoréa, qui commence en janvier']],
    liens: [['Site officiel', 'https://castor-informatique.fr/']] },
];
// Palmarès. objet : 'coupe' ou 'medailles' (nombre). noms : laisser une description sans prénom, sauf accord écrit vérifié.
export const PALMARES = [
  { id: 'trophees-2024', objet: 'coupe', prix: 'Lauréat territorial', concours: 'Trophées NSI', annee: '2024', noms: 'Quatre élèves de NSI' },
  { id: 'algorea-2026', objet: 'medailles', nombre: 3, prix: 'Quart de finale', concours: 'Algoréa', annee: '2026', noms: 'Trois élèves de Première' },
];
