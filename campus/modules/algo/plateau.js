// Dessin de la grille et de Boulon, le robot. Le plateau rejoue une trace (monde.js), image par image.
import { Monde } from './monde.js';
const NS = 'http://www.w3.org/2000/svg', C = 64, svg = (b, a = {}, ...c) => { const e = document.createElementNS(NS, b); for (const [k, v] of Object.entries(a)) e.setAttribute(k, v); e.append(...c.flat().filter((x) => x != null)); return e; };
const rond = (x, y, r, f, a = {}) => svg('circle', { cx: x, cy: y, r, fill: f, ...a }), mot = (x, y, t, a = {}) => svg('text', { x, y, 'text-anchor': 'middle', 'font-weight': 900, 'font-size': 26, fill: '#3d3934', ...a }, t);
const DESSINS = {
  '#': (x, y) => [rond(x + 22, y + 38, 17, '#5f8f79'), rond(x + 42, y + 38, 17, '#6f9f88'), rond(x + 32, y + 24, 17, '#7fae97'), ...[[20, 32], [40, 20], [46, 40], [29, 42]].map(([a, b]) => rond(x + a, y + b, 4, '#f6b6c9'))],
  A: (x, y) => [svg('path', { d: `M${x + 22} ${y + 54}V${y + 12}`, stroke: '#7a5038', 'stroke-width': 5, 'stroke-linecap': 'round' }), svg('path', { d: `M${x + 24} ${y + 12}L${x + 50} ${y + 21}L${x + 24} ${y + 31}Z`, fill: '#c0392b' })],
  d: (x, y) => [svg('rect', { x: x + 9, y: y + 9, width: 46, height: 46, rx: 10, fill: 'none', stroke: '#80603a', 'stroke-width': 4, 'stroke-dasharray': '8 6' })],
  c: (x, y) => [svg('rect', { x: x + 16, y: y + 18, width: 32, height: 28, rx: 5, fill: '#c79a62', stroke: '#80603a', 'stroke-width': 3 }), svg('path', { d: `M${x + 32} ${y + 18}V${y + 46}`, stroke: '#f0e2c8', 'stroke-width': 5 })],
};
const lanterne = (x, y) => svg('g', { class: 'alg-lanterne' }, rond(x + 32, y + 33, 25, '#ffe27a', { class: 'halo' }), svg('ellipse', { cx: x + 32, cy: y + 33, rx: 16, ry: 18, class: 'verre' }), svg('rect', { x: x + 23, y: y + 12, width: 18, height: 6, rx: 2, fill: '#5a4636' }), svg('rect', { x: x + 23, y: y + 48, width: 18, height: 6, rx: 2, fill: '#5a4636' }));
const borne = (x, y, n) => svg('g', { class: 'alg-borne' }, svg('rect', { x: x + 12, y: y + 12, width: 40, height: 40, rx: 11, class: 'socle' }), mot(x + 32, y + 42, n));
const boulon = () => svg('g', { class: 'alg-corps' }, svg('rect', { x: -19, y: -25, width: 26, height: 9, rx: 4, fill: '#3b4a63' }), svg('rect', { x: -19, y: 16, width: 26, height: 9, rx: 4, fill: '#3b4a63' }), svg('rect', { x: -23, y: -20, width: 46, height: 40, rx: 16, fill: '#4bb3b0', stroke: '#24706e', 'stroke-width': 3 }), svg('rect', { x: 4, y: -14, width: 15, height: 28, rx: 7, fill: '#eafaf8' }), rond(12, -7, 4.4, '#22304a'), rond(12, 7, 4.4, '#22304a'), rond(13.4, -8.2, 1.4, '#fff'), rond(13.4, 5.8, 1.4, '#fff'), rond(1, -13, 3.2, '#f5a9bd'), rond(1, 13, 3.2, '#f5a9bd'), svg('path', { d: 'M-8 0H-15', stroke: '#24706e', 'stroke-width': 3 }), rond(-15, 0, 4.5, '#f2a24a'), svg('rect', { x: -14, y: -9, width: 18, height: 18, rx: 4, fill: '#c79a62', stroke: '#80603a', 'stroke-width': 2, class: 'charge' }));
const LEGENDE = { '#': 'buisson', A: 'drapeau', o: 'lanterne', c: 'colis', d: 'dépôt' };

export function plateau() {
  const racine = svg('svg', { class: 'alg-plateau', role: 'img' }), bulle = document.createElement('div'); bulle.className = 'alg-bulle'; bulle.hidden = true; const noeud = document.createElement('div'); noeud.className = 'alg-terrain'; noeud.append(racine, bulle);
  let robot, corps, objets = new Map(), l = 1, h = 1;
  function poser(g) {
    const m = new Monde(g); l = m.l; h = m.h; racine.setAttribute('viewBox', `-4 -4 ${l * C + 8} ${h * C + 8}`); racine.style.maxWidth = `${Math.min(640, l * 78)}px`; objets = new Map(); const sol = [], choses = [];
    m.carte.forEach((li, y) => li.forEach((c, x) => { sol.push(svg('rect', { x: x * C + 1.5, y: y * C + 1.5, width: C - 3, height: C - 3, rx: 10, fill: (x + y) % 2 ? '#f3e6d0' : '#fbf1e0' })); const e = c === 'o' ? lanterne(x * C, y * C) : /\d/.test(c) ? borne(x * C, y * C, c) : DESSINS[c] ? svg('g', {}, DESSINS[c](x * C, y * C)) : null; if (e) { choses.push(e); objets.set(x + ',' + y, e); } }));
    corps = boulon(); robot = svg('g', { class: 'alg-robot' }, corps); racine.replaceChildren(svg('rect', { x: -4, y: -4, width: l * C + 8, height: h * C + 8, rx: 16, fill: '#d9c4a0' }), ...sol, ...choses, robot);
    const liste = [...objets].map(([k, e]) => { const [x, y] = k.split(',').map(Number), c = m.carte[y][x]; return c === '#' ? null : `${LEGENDE[c] || `borne ${c}`} colonne ${x + 1}, ligne ${y + 1}`; }).filter(Boolean); racine.setAttribute('aria-label', `Terrain de ${l} colonnes et ${h} lignes. Boulon : colonne ${m.x + 1}, ligne ${m.y + 1}, tourné vers ${['la droite', 'le bas', 'la gauche', 'le haut'][m.d]}. ${liste.join(' ; ')}. Buissons : ${m.carte.flat().filter((c) => c === '#').length}.`);
    image(m.trace[0]);
  }
  /** Affiche un instant de la trace. */
  function image(t) {
    robot.style.transform = `translate(${t.x * C + C / 2}px, ${t.y * C + C / 2}px)`; corps.style.transform = `rotate(${t.angle}deg)`; robot.classList.toggle('charge', !!t.porte); robot.classList.toggle('rate', t.quoi === 'erreur'); if (t.quoi === 'allumer') objets.get(t.cle)?.classList.add('allumee'); if (t.quoi === 'ramasser') objets.get(t.cle)?.classList.add('parti'); if (t.quoi === 'deposer') objets.get(t.cle)?.classList.add('livre');
    bulle.hidden = !(t.quoi === 'annoncer'); if (t.quoi === 'annoncer') { bulle.textContent = `📣 ${t.texte}`; bulle.style.left = `${((t.x + 0.5) / l) * 100}%`; bulle.style.top = `${((t.y + 0.1) / h) * 100}%`; }
  }
  return { noeud, poser, image };
}
