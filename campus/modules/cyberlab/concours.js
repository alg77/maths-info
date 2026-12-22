// Borne « Concours » du Cyber Lab. Ces fiches sont indépendantes des missions du jeu.
// debut et fin (AAAA-MM-JJ, facultatifs) donnent l'étiquette « À venir », « En ce moment » ou « Terminé », sans rien retoucher.
// tours : [nom, début, fin, dates en toutes lettres] pour un concours en plusieurs étapes, à la place de debut et fin. details : [titre, texte], dans un volet « Comment ça marche ? ».
// enCours : remplace « En ce moment ». liens : [texte du bouton, adresse en https://]. Un champ vide n'apparaît pas.
// Pour retirer une fiche : visible: false. Si aucune fiche n'est visible, la borne disparaît.
export const CONCOURS = [
  { id: 'castor', visible: true, titre: '🦫 Castor Informatique', public: 'Collège et lycée', dates: 'Terminé depuis le 19 décembre 2026', fin: '2026-12-18', note: 'Résultats en attente.' },
  { id: 'algorea', visible: true, titre: '🚀 Algoréa', public: 'Du CM1 à la Terminale, même sans avoir jamais programmé',
    tours: [['1er tour', '2027-01-04', '2027-02-26', 'du 4 janvier au 26 février 2027'], ['2e tour', '2027-03-01', '2027-05-02', 'du 1er mars au 2 mai 2027'], ['Quart de finale', '2027-05-06', '2027-05-21', 'du 6 au 21 mai 2027'], ['Demi-finale', '2027-05-24', '2027-06-06', 'du 24 mai au 6 juin 2027']],
    details: [
      ['Le principe', 'Tu programmes un robot sur une grille, en Scratch, Blockly ou Python. Une épreuve dure 45 minutes.'],
      ['Des couleurs, comme au judo', 'Blanche, jaune, orange, puis verte. Atteins le score demandé et la couleur suivante s’ouvre : tu peux la tenter dès l’heure suivante.'],
      ['Ta couleur de départ', 'Blanche ou jaune, selon ton score au Castor. On peut aussi commencer sans avoir fait le Castor.'],
      ['Seul ou à deux', 'Le binôme est possible en blanche et en jaune.'],
      ['Ton code personnel', 'Garde-le secret et conserve-le jusqu’à la fin. N’utilise jamais deux codes différents : c’est éliminatoire.'],
      ['2e tour', 'Du 1er mars au 2 mai 2027.'],
      ['Quart de finale', 'Du 6 au 21 mai, 2 heures. Pour y aller : un bon score en orange, ou le niveau 3 validé sur france-ioi.org.'],
      ['Demi-finale et finale', 'Demi-finale du 24 mai au 6 juin, 3 heures. Finale début juillet : un stage de 6 jours, jusqu’en 1re.'],
    ],
    liens: [['Site officiel', 'https://www.algorea.org/'], ['S’entraîner', 'https://concours.castor-informatique.fr/?team=prepalgo'], ['Entrer mon code', 'https://concours.castor-informatique.fr/']] },
  { id: 'passe-ton-hack', visible: true, titre: '🔐 Passe ton Hack d’abord !', public: 'Lycée', dates: 'Du 18 janvier au 5 février 2027', debut: '2027-01-18', fin: '2027-02-05', note: 'Inscriptions des équipes closes.' },
  { id: 'trophees-nsi', visible: true, titre: '🏆 Trophées NSI', public: 'Lycée, spécialité NSI', dates: 'Inscriptions jusqu’à mi-mars 2027. Dépôt des projets jusqu’au 23 mars, 20 h.', debut: '2026-10-12', fin: '2027-03-23', liens: [['Se préparer', 'https://trophees-nsi.fr/se-preparer']] },
  { id: 'nuit-du-code', visible: true, titre: '🌙 Nuit du Code', public: 'Lycée', dates: 'Une journée en mai 2027', debut: '2027-05-01', fin: '2027-05-31', enCours: 'Ce mois-ci', liens: [['Tutos Python', 'https://nuitducode.forge.apps.education.fr/docs/PYTHON/'], ['Tutos Scratch', 'https://nuitducode.forge.apps.education.fr/docs/SCRATCH/']] },
  { id: 'alkindi', visible: false, titre: 'Concours Alkindi', public: '', dates: '', liens: [] },
];
