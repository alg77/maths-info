// Festival de fin d'année (mi-juin à début juillet) : un festival d'été inventé pour le campus.
// Bambous de Tanabata avec bandes de papier colorées (sans texte : rien n'est écrit au nom des élèves),
// clochettes fūrin au portail, lucioles au-dessus de l'étang, feux d'artifice au-dessus de la fête foraine.
import { pieces, decouverte } from '../decor.js';

const PANNEAU = { x: 5.6, z: 13.6 };
const BAMBOUS = [{ x: -5.2, z: 13.2 }, { x: 5.4, z: 11.9 }];

export function installer({ monde }) {
  const { T } = monde, D = pieces(monde);
  monde.imposerSaison('ete');

  // ---------------------------------------------------------------- bambous de Tanabata
  const tige = monde.matiere('#7fa865'), feuille = monde.matiere('#5f8f4e');
  const papiers = ['#f4b6c2', '#a9c9e8', '#f6d77b', '#b9dca6', '#d9b8e8', '#fffaf2'].map((c) => monde.matiere(c));
  const bandes = [];
  BAMBOUS.forEach(({ x, z }, b) => {
    const formes = [monde.forme('Cylinder', [0.07, 0.09, 3.6, 10], tige, [0, 1.8, 0])];
    for (let k = 1; k < 6; k++) formes.push(monde.forme('Torus', [0.08, 0.012, 4, 12], feuille, [0, k * 0.6, 0], [Math.PI / 2, 0, 0]));
    for (let i = 0; i < 16; i++) { // feuillage
      const a = i * 2.4, h = 2 + (i % 6) * 0.28, r = 0.35 + (i % 3) * 0.15;
      formes.push(monde.forme('Cone', [0.09, 0.55, 4], feuille, [Math.cos(a) * r, h, Math.sin(a) * r], [Math.sin(a) * 1.2, 0, Math.cos(a) * 1.2]));
    }
    const g = D.groupe(x, z, b * 0.8, formes);
    for (let i = 0; i < 14; i++) { // tanzaku : bandes accrochées par un fil, qui bougent dans le vent
      const a = i * 1.9 + b, h = 1.5 + (i % 5) * 0.3, r = 0.45 + (i % 3) * 0.12, p = new T.Group();
      p.position.set(Math.cos(a) * r, h, Math.sin(a) * r); p.rotation.y = -a;
      const m = monde.forme('Box', [0.09, 0.28, 0.01], papiers[i % papiers.length], [0, -0.17, 0]); if (m) { m.castShadow = false; p.add(m); }
      g.add(p); bandes.push({ p, ph: i * 0.9 });
    }
    monde.mur(x, z, 0.35);
  });

  // ---------------------------------------------------------------- clochettes fūrin sous le portail
  const verre = D.lumineuse('#cfe6f2', 0.25), languette = papiers[0], cloches = [];
  for (const x of [-2.4, -0.8, 0.8, 2.4]) {
    const g = new T.Group(); g.position.set(x, 2.45, 12.25);
    g.add(monde.forme('Sphere', [0.11, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2], verre, [0, -0.16, 0]),
      monde.forme('Cylinder', [0.004, 0.004, 0.36, 3], monde.matiere('#5b5560'), [0, -0.3, 0]),
      monde.forme('Box', [0.07, 0.2, 0.006], languette, [0, -0.55, 0]));
    monde.ajouter(g); cloches.push(g);
  }
  monde.animer((dt, t) => {
    cloches.forEach((g, i) => { g.rotation.z = Math.sin(t * 2.1 + i) * 0.12; g.rotation.x = Math.sin(t * 1.7 + i * 2) * 0.08; });
    bandes.forEach(({ p, ph }) => { p.rotation.x = Math.sin(t * 2 + ph) * 0.25; });
  });

  // ---------------------------------------------------------------- lucioles (hotaru) au-dessus de l'étang
  const NL = 40, lucioles = D.nuee(NL, 0.035, '#fff3a0');
  if (lucioles) {
    const o = new T.Group();
    monde.animer((dt, t) => {
      for (let i = 0; i < NL; i++) {
        const a = i * 2.39996, r = 2 + (i % 7) * 0.9, k = 0.5 + 0.5 * Math.sin(t * 2.2 + i * 1.3);
        o.position.set(3 + Math.cos(a + t * 0.08) * r, 0.5 + (i % 5) * 0.25 + Math.sin(t + i) * 0.2, 22 + Math.sin(a + t * 0.08) * r * 0.9);
        o.scale.setScalar(0.4 + k); o.updateMatrix(); lucioles.setMatrixAt(i, o.matrix);
      }
      lucioles.instanceMatrix.needsUpdate = true;
    });
  }

  // ---------------------------------------------------------------- feux d'artifice (hanabi) au-dessus de la fête foraine
  const NB = 5, NE = 48, etincelles = D.nuee(NB * NE, 0.16, '#ffffff');
  if (etincelles && etincelles.setColorAt && T.Color) {
    const o = new T.Group(), teintes = ['#ff8fa3', '#ffd36b', '#9fd3ff', '#c7f29a', '#e2b6ff'].map((c) => new T.Color(c));
    const dirs = []; for (let j = 0; j < NE; j++) { const y = 1 - 2 * (j + 0.5) / NE, r = Math.sqrt(1 - y * y), a = j * 2.39996; dirs.push([Math.cos(a) * r, y, Math.sin(a) * r]); } // points répartis sur une sphère
    const gerbes = Array.from({ length: NB }, (_, b) => ({ debut: -b * 1.3, x: 0, y: 0, z: 0, n: -1 }));
    monde.animer((dt, t) => {
      gerbes.forEach((g, b) => {
        const age = t - g.debut;
        if (age > 3.2 || g.n < 0) { // nouvelle gerbe, à un endroit et dans une couleur qui dépendent de son numéro (même spectacle pour tous)
          g.n = Math.floor(t / 1.3) * NB + b; g.debut = t; g.x = -12 + (g.n * 7.7 % 24); g.y = 10 + (g.n * 3.1 % 4); g.z = 46 + (g.n * 5.3 % 10);
          for (let j = 0; j < NE; j++) etincelles.setColorAt(b * NE + j, teintes[g.n % teintes.length]);
          etincelles.instanceColor.needsUpdate = true;
        }
        const u = Math.min(1, (t - g.debut) / 3.2), rayon = 4.5 * (1 - Math.pow(1 - u, 3)), chute = u * u * 2.5, s = u < 0.05 ? 0 : (1 - u) * 1.3;
        for (let j = 0; j < NE; j++) {
          const [dx, dy, dz] = dirs[j]; o.position.set(g.x + dx * rayon, g.y + dy * rayon - chute, g.z + dz * rayon); o.scale.setScalar(s); o.updateMatrix(); etincelles.setMatrixAt(b * NE + j, o.matrix);
        }
      });
      etincelles.instanceMatrix.needsUpdate = true;
    });
  }

  // ---------------------------------------------------------------- panneau
  D.panneau(PANNEAU.x, PANNEAU.z, -0.35, D.affiche('Festival de fin d’année', '夏祭り · なつまつり', ['Merci pour cette belle année !', 'Feux d’artifice au-dessus de la fête foraine'], '#2f5d7c'));
  monde.interaction({ id: 'ete', x: PANNEAU.x - 0.4, z: PANNEAU.z + 0.9, rayon: 2.2, texte: 'Découvrir le festival de fin d’année', icone: '🎆', salle: 'jardin', action: ouvrir });

  function ouvrir() {
    decouverte({
      id: 'finAnneeDlg', titre: '🎆 Festival de fin d’année', sousTitre: 'un festival d’été inventé pour le campus', couleur: '#2f5d7c',
      intro: 'L’année scolaire se termine ! Le campus se décore comme pour un natsu matsuri, une fête d’été japonaise. Avant les vacances, pense à sauvegarder ton passeport : il garde tout ce que tu as fait cette année.',
      traditions: [
        ['Tanabata', 'la fête des étoiles, le 7 juillet. On écrit un vœu sur une bande de papier coloré (tanzaku) et on l’accroche à un bambou. Il y en a deux à l’entrée du jardin.'],
        ['Fūrin', 'des clochettes de verre accrochées aux fenêtres. Leur tintement dans le vent donne une impression de fraîcheur.'],
        ['Hanabi', 'les grands feux d’artifice d’été. « Hanabi » veut dire « fleurs de feu ». Regarde au-dessus de la fête foraine !'],
        ['Hotaru', 'les lucioles, qu’on va admirer le soir au bord de l’eau au début de l’été. Approche-toi de l’étang.'],
      ],
      mot: { jp: 'はなび', romaji: 'hanabi', sens: 'feu d’artifice (« fleur de feu »)' },
      question: { texte: 'Tu vois un feu d’artifice exploser et tu entends le « boum » 2 secondes plus tard. Le son parcourt environ 340 mètres par seconde. À quelle distance est le feu d’artifice ?', reponse: '340 × 2 = 680. Il est à environ 680 mètres. La lumière, elle, arrive presque instantanément : c’est pour ça qu’on voit avant d’entendre.' },
      liens: [['💾 Sauvegarder mon passeport', () => import('../../identite/passeport.js').then((m) => m.sauvegarder()).catch(() => monde.message('Ouvre ton journal pour sauvegarder ton passeport.', '💾'))]],
    });
  }
}
