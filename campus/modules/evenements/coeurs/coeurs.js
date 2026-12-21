// Festival des cœurs : amitié, créativité, bienveillance. Guirlandes, stand, exposition temporaire.
// Les cartes exposées ici ont toutes été validées et exposées par l'enseignante ; rien n'est échangé entre élèves.
import { el, dialogue } from '../../noyau/ui.js';
import * as session from '../../identite/session.js';
import { outillage, imageSure } from '../../lieux/formes.js';
const STAND = { x: 4.4, z: 2.8, angle: -0.75 };
export function installer({ monde, edition, eleve }) {
  const { T } = monde, O = outillage(monde), rose = monde.matiere('#d9566f', { lueur: '#d9566f', force: 0.35 }), pale = monde.matiere('#f4c6cb', { lueur: '#f4c6cb', force: 0.25 }), or = monde.matiere('#e7b34a'), bois = monde.matiere('#8a5a3c'), coeurs = []; let fini = false; monde.quandRanger(() => { fini = true; });
  const coeur = (x, y, z, r, m) => { const g = new T.Group(); g.position.set(x, y, z); g.add(monde.forme('Sphere', [r, 12, 10], m, [-r * 0.72, 0, 0]), monde.forme('Sphere', [r, 12, 10], m, [r * 0.72, 0, 0]), monde.forme('Cone', [r * 1.57, r * 1.95, 18], m, [0, -r * 1.47, 0], [Math.PI, 0, 0])); g.children.forEach((c) => { c.scale.z = 0.55; }); coeurs.push(g); return g; };
  /** Guirlande entre deux points, avec un creux régulier. */
  const guirlande = ([x0, y0, z0], [x1, y1, z1], n) => { const G = [], p = (t) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t - Math.sin(Math.PI * t) * 0.55, z0 + (z1 - z0) * t]; for (let i = 0; i <= n * 3; i++) { const q = p(i / (n * 3)); G.push(i % 3 === 1 ? coeur(q[0], q[1] - 0.16, q[2], 0.11, [rose, pale][(i / 3 | 0) % 2]) : monde.forme('Sphere', [0.035, 8, 6], or, q)); } O.poser(0, 0, 0, 0, G); };
  guirlande([-8.6, 3.5, 10.4], [8.6, 3.5, 10.4], 12); guirlande([-8.6, 3.1, -9.2], [8.6, 3.1, -9.2], 12); guirlande([-8.7, 3.1, -9], [-8.7, 3.1, 8.4], 10);
  // place centrale, à la sortie du hall vers le jardin
  const arche = []; for (let i = 0; i <= 14; i++) { const a = Math.PI * i / 14; arche.push(coeur(Math.cos(a) * 2.7, 1.9 + Math.sin(a) * 1.5, 0, 0.17, i % 2 ? pale : rose)); } O.poser(0, 0, 13.2, 0, arche, [-2.7, 2.7].map((x) => monde.forme('Cylinder', [0.06, 0.08, 1.9, 10], bois, [x, 0.95, 0]))); monde.mur(-2.7, 13.2, 0.2); monde.mur(2.7, 13.2, 0.2);
  // stand
  const enseigne = O.tableau(O.enseigne('Festival des cœurs', 'amitié · créativité · bienveillance', '#a23a52'), 2.2, 0.69, [0, 2.5, 0.06]);
  const stand = O.poser(STAND.x, 0, STAND.z, STAND.angle, monde.forme('Box', [2.3, 0.08, 0.7], bois, [0, 0.85, 0.35]), monde.forme('Box', [2.2, 0.8, 0.6], monde.matiere('#f7e1df'), [0, 0.42, 0.35]), monde.forme('Box', [2.5, 1.15, 0.06], monde.matiere('#e8cfae'), [0, 1.62, 0]), [-1.25, 1.25].map((x) => monde.forme('Cylinder', [0.05, 0.05, 2.9, 10], bois, [x, 1.45, 0])), enseigne, [-0.7, 0, 0.7].map((x, i) => coeur(x, 1.04, 0.45, 0.1, [rose, pale, rose][i]))); monde.mur(STAND.x, STAND.z, 1.15);
  monde.interaction({ id: 'stand', x: STAND.x, z: STAND.z, rayon: 2.6, texte: 'Festival des cœurs', icone: '💗', action: ouvrir });
  async function exposer() {
    let l = []; if (edition === 'eleves' && session.estActif() && eleve()) { try { l = (await session.requete('galerie', { portee: 'classe', atelier: 'cartes-coeurs' })).oeuvres.filter((o) => imageSure(o.contenu)).slice(0, 3); } catch { /* hors ligne */ } } if (fini) return;
    for (let i = 0; i < 3; i++) { const x = (i - 1) * 0.8, o = l[i]; let g; if (o) { const img = await O.image(o.contenu); if (fini) return; g = O.cadre(img, 0.86); } else g = O.tableau(O.toile(200, 250, (c) => { c.fillStyle = '#fffdf8'; c.fillRect(0, 0, 200, 250); c.setLineDash([8, 7]); c.strokeStyle = '#d98a97'; c.lineWidth = 4; c.strokeRect(10, 10, 180, 230); O.ecrire(c, 'Place libre', 100, 132, 26, 170, '#8a4a58'); }), 0.66, 0.83); g.position.set(x, 1.62, 0.08); stand.add(g); }
  }
  exposer().catch((e) => console.warn('[campus:coeurs] exposition', e)); monde.animer((_, t) => coeurs.forEach((c, i) => { c.rotation.y = Math.sin(t * 0.8 + i) * 0.45; }));
  function ouvrir() {
    const page = edition === 'eleves' ? 'index.html' : 'famille.html', lien = (p, t, s, f) => el('a', { class: 'imc-b ' + (f ? 'fort' : ''), 'data-partie': p, href: `ateliers/cartes-coeurs/?partie=${p}&retour=../../${page}` }, t, el('small', {}, s)), d = dialogue({ id: 'coeursDlg', titre: '💗 Festival des cœurs', sousTitre: 'Amitié, créativité, bienveillance' }, el('p', {}, 'Un festival inventé pour le campus. Une carte peut dire merci, bravo, ou simplement bonne journée.'),
      el('div', { class: 'imc-grille' }, lien('carte', 'Créer une carte', 'compléter un motif par symétrie', true), lien('defis', 'Défis de géométrie', 'axes, aires, agrandissements'), lien('origami', 'Cœur en origami', 'huit étapes à suivre')), el('div', { class: 'imc-rang' }, el('button', { class: 'imc-b', onclick: () => { d.fermer(); window.campusModules?.lieux?.musee.entrer(); } }, 'Voir l’exposition au musée'), el('button', { class: 'imc-b leger', onclick: () => d.fermer() }, 'Fermer')));
  }
}
