// Labo des algorithmes dans le fablab : une arène sur le grand tapis, où un petit robot fait sa ronde. Tout passe par la façade « monde ».
import { outillage } from '../lieux/formes.js';
import { creerFenetre } from '../cyberlab/fenetre.js';
const LIEU = { x: 20.5, z: -21.8 }, ESPACE = { id: 'labo-algo', titre: 'Labo des algorithmes', page: 'ateliers/labo-algo/' };
export function installerLaboAlgo(monde) {
  const O = outillage(monde), F = (...a) => monde.forme(...a), M = (c, x) => monde.matiere(c, x), bois = M('#a9764a'), clair = M('#fbf1e0'), sable = M('#e9d6b6'), haie = M('#6f9f88'), sauge = M('#4bb3b0'), nuit = M('#3b4a63'), calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cases = []; for (let x = 0; x < 6; x++) for (let z = 0; z < 4; z++) cases.push(F('Box', [0.47, 0.03, 0.47], (x + z) % 2 ? sable : clair, [-1.25 + x * 0.5, 0.79, -0.75 + z * 0.5]));
  const enseigne = O.tableau(O.enseigne('Labo des algorithmes', 'アルゴリズム', '#466955'), 1.9, 0.6, [0, 0.38, 1.11]), dos = O.tableau(O.enseigne('Labo des algorithmes', 'アルゴリズム', '#466955'), 1.9, 0.6, [0, 0.38, -1.11], Math.PI);
  const ceintures = ['#ffffff', '#ffd84d', '#f28c28', '#5cc081'].map((c, i) => F('Box', [0.5, 0.05, 0.12], M(c), [-0.9 + i * 0.6, 0.83, -0.0], [0, 0, 0])).map((m, i) => { m.position.set(-0.9 + i * 0.6, 0.72, 1.1); return m; });
  const lampes = [[-1.25, -0.75], [1.25, -0.75], [1.25, 0.75], [-1.25, 0.75]].map(([x, z]) => { const m = F('Sphere', [0.1, 12, 9], M('#ffe27a', { lueur: '#f2a33c', force: 0.2 }), [x, 0.95, z]); m.castShadow = false; return m; });
  O.poser(LIEU.x, 0, LIEU.z, 0, F('Box', [3.3, 0.7, 2.2], bois, [0, 0.4, 0]), F('Box', [3.4, 0.06, 2.3], M('#80603a'), [0, 0.75, 0]), ...cases, ...[[-0.25, 0.25], [0.25, 0.25], [0.25, -0.25]].map(([x, z]) => F('Sphere', [0.2, 10, 8], haie, [x, 0.93, z])), ...lampes, enseigne, dos, ...ceintures);
  const robot = O.poser(LIEU.x - 1.25, 0.88, LIEU.z - 0.75, 0, F('Box', [0.34, 0.2, 0.3], sauge, [0, 0.06, 0]), F('Box', [0.07, 0.13, 0.22], M('#eafaf8'), [0.17, 0.08, 0]), ...[-0.055, 0.055].map((z) => F('Sphere', [0.028, 8, 6], nuit, [0.21, 0.09, z])), F('Box', [0.26, 0.09, 0.07], nuit, [0, -0.02, 0.17]), F('Box', [0.26, 0.09, 0.07], nuit, [0, -0.02, -0.17]), F('Cylinder', [0.01, 0.01, 0.12, 6], nuit, [-0.08, 0.22, 0]), F('Sphere', [0.035, 8, 6], M('#f2a24a', { lueur: '#f2a24a', force: 0.6 }), [-0.08, 0.29, 0]));
  monde.bloc(LIEU.x - 1.7, LIEU.x + 1.7, LIEU.z - 1.15, LIEU.z + 1.15);
  // ronde : 5 cases, 3 cases, 5 cases, 3 cases ; une lampe s'allume à chaque coin
  const COINS = [[-1.25, -0.75, 0], [1.25, -0.75, -Math.PI / 2], [1.25, 0.75, Math.PI], [-1.25, 0.75, Math.PI / 2]]; let t = 0;
  monde.animer((dt) => { if (calme || monde.distance(LIEU.x, LIEU.z) > 20) return; t = (t + dt / 3.4) % 4; const i = Math.floor(t), f = Math.min(1, (t - i) / 0.82), [x, z, a] = COINS[i], [u, w, b] = COINS[(i + 1) % 4]; robot.position.set(LIEU.x + x + (u - x) * f, 0.88, LIEU.z + z + (w - z) * f); const r = Math.max(0, (t - i - 0.82) / 0.18); robot.rotation.y = a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * r; lampes.forEach((m, k) => { m.material.emissiveIntensity = k === i ? 1.1 : 0.15; }); });
  const fenetre = creerFenetre({ changement() {}, fermeture() {} }), ouvrir = () => fenetre.ouvrir(ESPACE);
  monde.interaction({ id: 'arene', x: LIEU.x, z: LIEU.z + 1.95, rayon: 1.8, texte: 'Labo des algorithmes : programmer Boulon', icone: '🤖', salle: 'fablab', action: ouvrir }); monde.quandRanger(() => fenetre.fermer());
  return { ouvrir, fermer: fenetre.fermer };
}
