// Concours et palmarès du « Coin des champions » (labo NSI et Cyber Lab). Tout se modifie ici.
// accroche : une phrase sous le nom. couleurs : dégradé de la carte. icone : emoji.
// debut et fin (AAAA-MM-JJ) donnent l'étiquette « Dans 13 jours », « En ce moment » ou « Terminé », sans rien retoucher.
// tours : [nom, début, fin, dates en toutes lettres] pour un concours en plusieurs étapes, à la place de debut et fin.
// details : [titre, texte], dans le volet « Comment ça marche ? ». ceintures : couleurs dessinées en bandes.
// liens : [texte du bouton, adresse en https:// ou page du campus en ateliers/…]. Un champ vide n'apparaît pas.
// Pour retirer une fiche : visible: false.
export const CONCOURS = [
  { id: 'alkindi', visible: true, icone: '🗝️', titre: 'Alkindi', couleurs: ['#7a1f4b', '#c23a5e'], accroche: 'Casse des codes secrets\u00a0! Des défis de cryptographie, sans rien connaître au départ.', public: '4e, 3e et 2de. Les autres classes peuvent faire les deux premiers tours.',
    tours: [['1er tour', '2026-12-07', '2027-01-22', 'jusqu’au 22\u00a0janvier 2027'], ['2e tour', '2027-02-01', '2027-02-26', 'du 1er au 26\u00a0février 2027'], ['Préparation du 3e tour', '2027-03-01', '2027-03-21', 'à partir du 1er\u00a0mars 2027'], ['3e tour', '2027-03-22', '2027-04-09', 'du 22\u00a0mars au 9\u00a0avril 2027'], ['Finale', '2027-05-12', '2027-05-12', 'mercredi 12\u00a0mai 2027']],
    details: [
      ['1er\u00a0tour', '45\u00a0minutes, 8\u00a0défis, en classe, seul ou à deux. Chaque défi existe en trois niveaux de difficulté.'],
      ['2e\u00a0tour', '45\u00a0minutes et 3\u00a0défis plus corsés. Ouvert à tout le monde, sans sélection.'],
      ['3e\u00a0tour', 'En équipe, jusqu’à 4. On s’entraîne d’abord sur les sujets pour se qualifier, puis épreuve de 1\u00a0h\u00a030 en classe.'],
      ['Finale', 'Les 20\u00a0meilleures équipes de France, avec des ateliers animés par des chercheurs.'],
      ['Qui était Al-Kindi\u00a0?', 'Un savant du IXe\u00a0siècle. Il savait déjà casser un code en comptant les lettres les plus fréquentes\u00a0!'],
    ],
    liens: [['Site officiel', 'https://concours-alkindi.fr/'], ['Essayer les anciens défis', 'https://epreuve.concours-alkindi.fr/'], ['S’échauffer au campus\u00a0: le code César', 'ateliers/cabinet-crypto/']] },
  { id: 'algorea', visible: true, icone: '🤖', titre: 'Algoréa', couleurs: ['#1f3f8f', '#3f74d1'], accroche: 'Programme un robot et change de couleur à chaque victoire, comme au judo et au karaté\u00a0!', public: 'Du CM1 à la Terminale, même sans avoir jamais programmé', ceintures: [['Blanche', '#ffffff'], ['Jaune', '#ffd84d'], ['Orange', '#f28c28'], ['Verte', '#5cc081']],
    tours: [['1er tour', '2027-01-04', '2027-02-26', 'du 4\u00a0janvier au 26\u00a0février 2027'], ['2e tour', '2027-03-01', '2027-05-02', 'du 1er\u00a0mars au 2\u00a0mai 2027'], ['Quart de finale', '2027-05-06', '2027-05-21', 'du 6 au 21\u00a0mai 2027'], ['Demi-finale', '2027-05-24', '2027-06-06', 'du 24\u00a0mai au 6\u00a0juin 2027']],
    details: [
      ['Le principe', 'Tu guides un robot sur une grille, en Scratch, Blockly ou Python. Une épreuve dure 45\u00a0minutes.'],
      ['Des couleurs, comme les ceintures du dojo', 'Atteins le score demandé et la couleur suivante s’ouvre\u00a0: tu peux la tenter dès l’heure suivante.'],
      ['Ta couleur de départ', 'Blanche ou jaune, selon ton score au Castor. On peut aussi commencer sans avoir fait le Castor.'],
      ['Seul ou à deux', 'Le binôme est possible en blanche et en jaune.'],
      ['Ton code personnel', 'Garde-le secret et conserve-le jusqu’à la fin. N’utilise jamais deux codes différents\u00a0: c’est éliminatoire.'],
      ['Quart de finale', '2\u00a0heures. Pour y aller\u00a0: un bon score en orange, ou le niveau\u00a03 validé sur france-ioi.org.'],
      ['Demi-finale et finale', 'Demi-finale de 3\u00a0heures. Finale début juillet\u00a0: un stage de 6\u00a0jours, jusqu’en 1re.'],
    ],
    liens: [['Site officiel', 'https://www.algorea.org/'], ['S’entraîner', 'https://concours.castor-informatique.fr/?team=prepalgo'], ['S’échauffer au campus\u00a0: Boulon le robot', 'ateliers/labo-algo/'], ['Entrer mon code', 'https://concours.castor-informatique.fr/']] },
  { id: 'passe-ton-hack', visible: true, icone: '🛡️', titre: 'Passe ton Hack d’abord\u00a0!', couleurs: ['#0c3b45', '#12808a'], accroche: 'Des défis de cybersécurité en équipe, dans la peau des cybercombattants.', public: 'Lycée, équipes de 2 à 6', dates: 'du 18\u00a0janvier au 5\u00a0février 2027', debut: '2027-01-18', fin: '2027-02-05', note: 'Inscriptions des équipes closes.',
    details: [
      ['Le principe', 'Une quinzaine d’épreuves en ligne, sur trois semaines. À chaque réussite, tu captures un «\u00a0drapeau\u00a0»\u00a0: un code caché à trouver.'],
      ['Les thèmes', 'Sécurité du Web et des réseaux, programmation, cryptographie, recherche d’informations.'],
      ['La règle d’or', 'On s’entraîne seulement sur des sites prévus pour ça. Attaquer un vrai site est interdit par la loi.'],
      ['Par où commencer\u00a0?', 'Challenges Kids pour débuter, puis Hackropole et Root-Me pour aller plus loin.'],
    ],
    liens: [['Débuter\u00a0: Challenges Kids', 'https://www.challenges-kids.fr/'], ['Hackropole', 'https://hackropole.fr/fr/'], ['Root-Me', 'https://www.root-me.org/'], ['Le parcours express du campus', 'ateliers/parcours-cyber/']] },
  { id: 'trophees-nsi', visible: true, icone: '🏆', titre: 'Trophées NSI', couleurs: ['#7a4b08', '#9c6710'], accroche: 'Imagine et programme ton propre projet en équipe\u00a0: un jeu, une appli, un site…', public: 'Spécialité NSI, Première et Terminale', dates: 'inscriptions jusqu’à mi-mars, dépôt jusqu’au 23\u00a0mars 2027, 20\u00a0h', debut: '2026-10-12', fin: '2027-03-23',
    details: [['Le thème 2027', '«\u00a0Santé et informatique\u00a0». Il n’est pas obligatoire\u00a0: ton idée peut être complètement différente.'], ['Deux étapes', 'Les meilleurs projets de chaque territoire partent en finale nationale.'], ['Les prix', 'Meilleur projet, meilleur jeu, originalité, nature et informatique, prix du public…']],
    liens: [['Se préparer', 'https://trophees-nsi.fr/se-preparer'], ['Site officiel', 'https://trophees-nsi.fr/']] },
  { id: 'nuit-du-code', visible: true, icone: '🌙', titre: 'Nuit du Code', couleurs: ['#33206b', '#7048c4'], accroche: 'Un marathon de 6\u00a0heures, en une journée, pour créer ton jeu vidéo\u00a0!', public: 'Lycée, équipes de 2 ou 3', dates: 'une journée en mai 2027', debut: '2027-05-02', fin: '2027-05-28', enCours: 'Ce mois-ci',
    details: [['Le jour J', 'Tu découvres plusieurs univers, avec leurs images et leurs sons. Ton équipe en choisit un et invente le jeu.'], ['Les langages', 'Scratch ou Python, avec le moteur de jeu rétro Pyxel.'], ['Ce qui compte', 'Un jeu agréable à jouer, créatif et original.']],
    liens: [['Tutos Python', 'https://nuitducode.forge.apps.education.fr/docs/PYTHON/'], ['Tutos Scratch', 'https://nuitducode.forge.apps.education.fr/docs/SCRATCH/']] },
  { id: 'castor', visible: true, icone: '🦫', titre: 'Castor Informatique', couleurs: ['#5b3a1e', '#96612d'], accroche: '45\u00a0minutes d’énigmes et de logique pour découvrir l’informatique en s’amusant.', public: 'Collège et lycée', dates: 'terminé depuis le 19\u00a0décembre 2026', fin: '2026-12-18', note: 'Résultats en attente.' },
];
// Palmarès. objet : 'coupe' ou 'medailles' (nombre). noms : prénoms seulement ; laisser '' pour ne pas les afficher.
export const PALMARES = [
  { id: 'trophees-2024', objet: 'coupe', prix: 'Lauréat territorial', concours: 'Trophées NSI', annee: '2024', noms: 'Ambrine, Marie, Olivier et Rafael' },
  { id: 'algorea-2026', objet: 'medailles', nombre: 3, prix: 'Quart de finale', concours: 'Algoréa', annee: '2026', noms: 'Trois élèves de Première' },
];
