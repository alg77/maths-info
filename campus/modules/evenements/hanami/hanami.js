// Hanami (花見), fin mars et avril : les cerisiers du campus fleurissent.
// Lanternes bonbori le long de l'allée, nappes de pique-nique avec bentō et dango, pétales qui tombent,
// guirlande de lanternes au portail et panneau de découverte.
import { pieces, decouverte } from '../decor.js';

const PANNEAU = { x: 5.6, z: 13.6 };
// Nappes au pied des cerisiers du jardin, sur des pelouses libres (vérifiées avec la grille des obstacles)
const NAPPES = [{ x: 9.5, z: 33, a: -0.3, c: '#f4c6cb' }, { x: -10.5, z: 26.5, a: 0.5, c: '#dfe8d9' }, { x: -18, z: 25.5, a: 0.2, c: '#e9d5b5' }];

export function installer({ monde }) {
  const { T } = monde, D = pieces(monde);
  monde.imposerSaison('printemps');

  // ---------------------------------------------------------------- lanternes le long de l'allée du portail
  for (const z of [13.4, 15.6]) for (const x of [-2.7, 2.7]) D.bonbori(x, z, z > 14 ? '#fbf6ec' : '#f7e1df');
  const papier = [D.lumineuse('#f4b6c2', 0.5), D.lumineuse('#fff4e6', 0.5)];
  D.guirlande([-3.7, 2.62, 12.25], [3.7, 2.62, 12.25], 8, 0.3, (i) => monde.forme('Sphere', [0.15, 10, 8], papier[i % 2]));

  // ---------------------------------------------------------------- nappes, bentō, dango tricolores et théière
  const boite = monde.matiere('#8c2b31'), riz = monde.matiere('#fbf7ee'), theiere = monde.matiere('#6f8f6a'), tasse = monde.matiere('#fffaf2'), baton = monde.matiere('#c9a26b');
  const dango = ['#f4b6c2', '#fffaf2', '#a9c77f'].map((c) => monde.matiere(c));
  for (const n of NAPPES) {
    const formes = [monde.forme('Box', [2.4, 0.03, 1.8], monde.matiere(n.c), [0, 0.02, 0])];
    for (let i = 0; i < 4; i++) formes.push(monde.forme('Box', [2.4, 0.032, 0.12], monde.matiere('#fffaf2'), [0, 0.022, -0.75 + i * 0.5]));
    formes.push(monde.forme('Box', [0.42, 0.12, 0.3], boite, [-0.5, 0.1, 0.1]), monde.forme('Box', [0.36, 0.02, 0.24], riz, [-0.5, 0.17, 0.1]),
      monde.forme('Cylinder', [0.14, 0.16, 0.2, 12], theiere, [0.45, 0.13, -0.2]), monde.forme('Sphere', [0.05, 8, 6], theiere, [0.45, 0.26, -0.2]),
      monde.forme('Cylinder', [0.05, 0.04, 0.08, 10], tasse, [0.7, 0.07, 0.05]), monde.forme('Cylinder', [0.05, 0.04, 0.08, 10], tasse, [0.25, 0.07, 0.25]));
    for (let k = 0; k < 2; k++) { // brochettes de dango posées sur une assiette
      formes.push(monde.forme('Cylinder', [0.01, 0.01, 0.4, 4], baton, [0.05 + k * 0.12, 0.08, 0.45], [0, 0, Math.PI / 2]));
      dango.forEach((m, j) => formes.push(monde.forme('Sphere', [0.05, 10, 8], m, [-0.07 + j * 0.1 + k * 0.12, 0.09, 0.45])));
    }
    formes.push(monde.forme('Cylinder', [0.2, 0.2, 0.015, 16], tasse, [0.11, 0.04, 0.45]));
    D.groupe(n.x, n.z, n.a, formes);
  }

  // ---------------------------------------------------------------- pétales qui tombent en tournant, autour de l'allée et des nappes
  const N = 140, petales = D.nuee(N, 0.09, '#f7c5cf', 'Plane');
  if (petales) {
    const o = new T.Group(), graines = [];
    for (let i = 0; i < N; i++) { const z = i % 3 === 0 ? NAPPES[i % NAPPES.length] : { x: (i * 7.3 % 10) - 5, z: 12 + (i * 3.7 % 8) }; graines.push([z.x + (i * 13 % 9) / 3 - 1.5, z.z + (i * 17 % 9) / 3 - 1.5, (i * 0.37) % 1, i * 0.77]); }
    monde.animer((dt, t) => {
      for (let i = 0; i < N; i++) {
        const [x, z, d, p] = graines[i], v = ((t * 0.09 + d) % 1);
        o.position.set(x + Math.sin(t * 0.8 + p) * 0.6, 4.2 - v * 4.1, z + Math.cos(t * 0.6 + p) * 0.5);
        o.rotation.set(t * 1.3 + p, t * 0.9 + p, p); o.updateMatrix(); petales.setMatrixAt(i, o.matrix);
      }
      petales.instanceMatrix.needsUpdate = true;
    });
  }

  // ---------------------------------------------------------------- panneau
  D.panneau(PANNEAU.x, PANNEAU.z, -0.35, D.affiche('Hanami', '花見 · はなみ', ['Admirer les cerisiers en fleurs', 'Pique-nique sous les arbres du jardin'], '#a23a52'));
  monde.interaction({ id: 'hanami', x: PANNEAU.x - 0.4, z: PANNEAU.z + 0.9, rayon: 2.2, texte: 'Découvrir le hanami', icone: '🌸', salle: 'jardin', action: ouvrir });

  function ouvrir() {
    decouverte({
      id: 'hanamiDlg', titre: '🌸 Hanami', sousTitre: '花見 : « regarder les fleurs »', couleur: '#a23a52',
      intro: 'Au printemps, les Japonais se retrouvent sous les cerisiers (sakura) pour pique-niquer et admirer les fleurs. La floraison ne dure qu’une dizaine de jours : il ne faut pas la manquer !',
      traditions: [
        ['Le front des cerisiers', 'chaque année, la météo japonaise prévoit les dates de floraison. Les fleurs s’ouvrent d’abord dans le sud, à Okinawa, puis la vague remonte vers le nord du pays.'],
        ['Le pique-nique', 'on étale une nappe sous les arbres et l’on partage des bentō, des boîtes-repas. Il y a trois nappes dans le jardin.'],
        ['Les hanami dango', 'des brochettes de trois boulettes de riz : rose, blanche et verte, comme les saisons autour du printemps.'],
        ['Yozakura', 'le hanami du soir, quand des lanternes (bonbori) éclairent les arbres. Il y en a le long de l’allée.'],
      ],
      mot: { jp: 'さくら', romaji: 'sakura', sens: 'cerisier, fleur de cerisier' },
      question: { texte: 'Une fleur de cerisier a 5 pétales identiques. De quel angle faut-il la faire tourner autour de son centre pour qu’elle se superpose exactement à elle-même ?', reponse: '360° ÷ 5 = 72°. En tournant de 72°, chaque pétale prend la place du suivant. Ça marche aussi avec 144°, 216° et 288°.' },
    });
  }
}
