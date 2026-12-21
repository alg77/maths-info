// Nouvel An japonais (shōgatsu), du 1er au 7 janvier.
// Kadomatsu à l'entrée du jardin, shimenawa sur le portail, kagami mochi dans le hall, cerfs-volants au-dessus du jardin.
// Un panneau près des kadomatsu ouvre la fenêtre de découverte (traditions, vœux en japonais, question sur l'année).
import { pieces, decouverte, annee, facteurs, lienAtelier } from '../decor.js';

const ANIMAUX = [['rat', 'ね', 'ne'], ['bœuf', 'うし', 'ushi'], ['tigre', 'とら', 'tora'], ['lapin', 'う', 'u'], ['dragon', 'たつ', 'tatsu'], ['serpent', 'み', 'mi'],
  ['cheval', 'うま', 'uma'], ['mouton', 'ひつじ', 'hitsuji'], ['singe', 'さる', 'saru'], ['coq', 'とり', 'tori'], ['chien', 'いぬ', 'inu'], ['sanglier', 'い', 'i']];
export const animalDe = (a) => ANIMAUX[((a - 2020) % 12 + 12) % 12]; // 2020 : année du rat

const KAGAMI = { x: 8.05, z: -3.7 };   // contre le mur est du hall, entre l'affiche Matsuri et la porte du dojo ; Léo passe en x = 6
const PANNEAU = { x: 5.6, z: 13.6 };

export function installer({ monde }) {
  const { T } = monde, D = pieces(monde);
  monde.imposerSaison('hiver');

  // ---------------------------------------------------------------- kadomatsu : trois bambous coupés en biseau, du pin, un pied tressé
  const bambou = monde.matiere('#7fa865'), coupe = monde.matiere('#e9dfb8'), pin = monde.matiere('#3f6b4a'), paille = monde.matiere('#d8b77a'), corde = monde.matiere('#9a6b3c'), prune = D.lumineuse('#e7748a', 0.3);
  function kadomatsu(x, z) {
    const formes = [monde.forme('Cylinder', [0.42, 0.48, 0.62, 14], paille, [0, 0.31, 0])];
    for (let k = 0; k < 3; k++) formes.push(monde.forme('Torus', [0.45, 0.03, 6, 24], corde, [0, 0.12 + k * 0.2, 0], [Math.PI / 2, 0, 0]));
    [[0, 1.55, 0.06], [-0.15, 1.25, -0.08], [0.15, 1.05, -0.08]].forEach(([dx, h, dz]) => {
      formes.push(monde.forme('Cylinder', [0.085, 0.09, h, 10], bambou, [dx, h / 2 + 0.2, dz]));
      formes.push(monde.forme('Cylinder', [0.083, 0.083, 0.02, 10], coupe, [dx, h + 0.2, dz + 0.035], [0.75, 0, 0])); // la coupe en biseau
      for (const y of [0.55, 0.95]) if (y < h) formes.push(monde.forme('Torus', [0.088, 0.012, 4, 14], monde.matiere('#6c9356'), [dx, y + 0.2, dz], [Math.PI / 2, 0, 0]));
    });
    for (let i = 0; i < 9; i++) { const a = i * 0.7; formes.push(monde.forme('Cone', [0.16, 0.42, 6], pin, [Math.cos(a) * 0.32, 0.72 + (i % 3) * 0.08, Math.sin(a) * 0.32], [Math.cos(a) * 0.5, 0, -Math.sin(a) * 0.5])); }
    for (let i = 0; i < 4; i++) formes.push(monde.forme('Sphere', [0.05, 8, 6], prune, [Math.cos(i * 1.6) * 0.3, 0.9, Math.sin(i * 1.6) * 0.3 + 0.1]));
    monde.mur(x, z, 0.55);
    return D.groupe(x, z, 0, formes);
  }
  kadomatsu(-4.9, 12.9); kadomatsu(4.9, 12.9);

  // ---------------------------------------------------------------- shimenawa : corde tressée et papiers en zigzag (shide) sur le portail
  const tresse = monde.matiere('#e0c58c'), blanc = monde.matiere('#fffdf6');
  D.guirlande([-3.7, 2.58, 12.25], [3.7, 2.58, 12.25], 30, 0.28, () => monde.forme('Sphere', [0.1, 8, 6], tresse));
  for (const u of [0.18, 0.39, 0.61, 0.82]) {
    const x = -3.7 + 7.4 * u, y = 2.58 - Math.sin(Math.PI * u) * 0.28 - 0.1, g = new T.Group();
    for (let k = 0; k < 4; k++) g.add(monde.forme('Box', [0.12, 0.13, 0.01], blanc, [(k % 2 ? 0.05 : -0.03), -0.07 - k * 0.12, 0]));
    g.position.set(x, y, 12.3); monde.ajouter(g);
  }

  // ---------------------------------------------------------------- kagami mochi sur son plateau (sanbō), avec la petite orange daidai
  const laque = monde.matiere('#e7d3a8'), mochi = monde.matiere('#fbf7ee'), orange = monde.matiere('#e88a2c'), papierRouge = monde.matiere('#c8343b'), table = monde.matiere('#6a4a35');
  D.groupe(KAGAMI.x, KAGAMI.z, -Math.PI / 2,
    monde.forme('Box', [1, 0.6, 0.62], table, [0, 0.3, 0]),
    monde.forme('Box', [0.56, 0.2, 0.5], laque, [0, 0.7, 0]), monde.forme('Box', [0.62, 0.04, 0.56], laque, [0, 0.82, 0]),
    monde.forme('Box', [0.44, 0.01, 0.44], blanc, [0, 0.845, 0], [0, 0.785, 0]), monde.forme('Box', [0.5, 0.008, 0.1], papierRouge, [0, 0.85, 0]),
    monde.forme('Sphere', [0.22, 20, 12], mochi, [0, 0.93, 0]), monde.forme('Sphere', [0.16, 20, 12], mochi, [0, 1.1, 0]),
    monde.forme('Sphere', [0.075, 12, 10], orange, [0, 1.25, 0]), monde.forme('Cone', [0.045, 0.06, 5], pin, [0.04, 1.33, 0], [0, 0, -0.6]));
  monde.mur(KAGAMI.x, KAGAMI.z, 0.6);
  monde.interaction({ id: 'kagami', x: KAGAMI.x - 0.5, z: KAGAMI.z, rayon: 1.8, texte: 'Regarder le kagami mochi', icone: '🍡', action: ouvrir });

  // ---------------------------------------------------------------- cerfs-volants (tako) au-dessus du jardin
  const couleurs = ['#c8343b', '#3f6b8f', '#e7b34a'], cerfs = [];
  couleurs.forEach((c, i) => {
    const g = new T.Group(), voile = monde.forme('Box', [0.9, 1.1, 0.03], monde.matiere(c), [0, 0, 0]), cadre = monde.matiere('#fffaf0');
    g.add(voile, monde.forme('Box', [0.6, 0.6, 0.035], cadre, [0, 0.05, 0]), monde.forme('Sphere', [0.18, 10, 8], monde.matiere(c), [0, 0.05, 0.03]));
    for (let k = 0; k < 6; k++) g.add(monde.forme('Box', [0.08, 0.14, 0.02], monde.matiere(k % 2 ? '#fffaf0' : c), [0, -0.65 - k * 0.2, 0]));
    monde.ajouter(g); cerfs.push({ g, x: -8 + i * 8, z: 44 + (i % 2) * 4, y: 6.5 + i * 0.8, p: i * 2.1 }); // au-dessus de la fête foraine, visibles depuis le jardin
  });
  monde.animer((dt, t) => cerfs.forEach((c) => { c.g.position.set(c.x + Math.sin(t * 0.3 + c.p) * 1.2, c.y + Math.sin(t * 0.7 + c.p) * 0.5, c.z); c.g.rotation.set(0.25, Math.PI, Math.sin(t * 0.9 + c.p) * 0.18); }));

  // ---------------------------------------------------------------- panneau des vœux
  const a = annee(), [nom, kana, romaji] = animalDe(a);
  D.panneau(PANNEAU.x, PANNEAU.z, -0.35, D.affiche('Bonne année ' + a + ' !', 'あけましておめでとう', ['Nouvel An japonais (shōgatsu)', `Année du ${nom} (${kana})`], '#8c2b31'));
  monde.interaction({ id: 'voeux', x: PANNEAU.x - 0.4, z: PANNEAU.z + 0.9, rayon: 2.2, texte: 'Découvrir le Nouvel An japonais', icone: '🎍', salle: 'jardin', action: ouvrir });

  function ouvrir() {
    const f = facteurs(a), premier = f.length === 1;
    decouverte({
      id: 'nouvelAnDlg', titre: '🎍 Nouvel An japonais', sousTitre: 'shōgatsu (お正月), du 1er au 7 janvier', couleur: '#8c2b31',
      intro: `Au Japon, le Nouvel An est la fête la plus importante de l'année. On le célèbre le 1er janvier, en famille. ${a} est l'année du ${nom} (${kana}, ${romaji}) dans le calendrier des douze animaux.`,
      traditions: [
        ['Kadomatsu', 'deux décorations de bambou et de pin posées de chaque côté de la porte pour accueillir l’esprit de la nouvelle année. Regarde l’entrée du jardin !'],
        ['Shimenawa', 'une corde de paille tressée avec des papiers blancs en zigzag, accrochée au-dessus des portes.'],
        ['Kagami mochi', 'deux gâteaux de riz ronds empilés, surmontés d’une petite orange. On en trouve un dans le hall.'],
        ['Hatsumōde', 'la première visite de l’année à un sanctuaire ou à un temple, pour faire un vœu. On y tire souvent un omikuji, un petit papier qui prédit la chance.'],
        ['Nengajō', 'des cartes de vœux que la poste distribue le matin du 1er janvier.'],
        ['Kakizome', 'la première calligraphie de l’année, le 2 janvier.'],
      ],
      mot: { jp: 'あけましておめでとう', romaji: 'akemashite omedetō', sens: 'bonne année !' },
      question: { texte: `${a} est-il un nombre premier ?`, reponse: premier ? `Oui ! ${a} n’a que deux diviseurs : 1 et ${a}. Pour le vérifier, il suffit d’essayer de le diviser par les nombres premiers jusqu’à ${Math.floor(Math.sqrt(a))}, car ${Math.floor(Math.sqrt(a)) + 1} × ${Math.floor(Math.sqrt(a)) + 1} dépasse déjà ${a}.` : `Non : ${a} = ${f.join(' × ')}.` },
      liens: [['S’entraîner aux hiragana', () => { location.href = lienAtelier('hiragana'); }]],
    });
  }
}
