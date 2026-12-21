// Éléments graphiques du Cyber Lab : plan, site fictif, tampon, visage de Nagi. Aucune logique de jeu.
import { el } from '../noyau/ui.js';
const NS = 'http://www.w3.org/2000/svg';
const svg = (balise, a = {}, ...c) => { const e = document.createElementNS(NS, balise); for (const [k, v] of Object.entries(a)) e.setAttribute(k, v); for (const x of c.flat()) if (x != null) e.append(x); return e; };
const mot = (x, y, t, a = {}) => svg('text', { x, y, 'text-anchor': 'middle', fill: '#3d3934', 'font-size': 14, 'font-weight': 700, ...a }, t);

/** Le site fictif du campus, avec l'annonce que personne n'a validée. */
export const siteFictif = (a) => el('figure', { class: 'cyb-site', 'aria-label': 'Site fictif du campus' }, el('div', { class: 'cyb-barre' }, 'imagine-campus.example'), el('div', { class: 'cyb-annonce' }, el('b', {}, a.titre), el('span', {}, a.texte), el('small', {}, `${a.heure} · relecture : aucune`)));

/** Plan : ce qui est dans le campus et ce qui est dehors, puis l'annuaire. */
export function planEtAnnuaire(p) {
  const L = 108, dessin = svg('svg', { viewBox: '0 0 520 150', role: 'img', 'aria-label': `Plan. Dans le campus : ${p.dedans.join(', ')}. Le reste est à l’extérieur.` },
    svg('rect', { x: 132, y: 10, width: 380, height: 130, rx: 16, fill: '#dfe8d9', stroke: '#466955', 'stroke-width': 2 }), mot(322, 34, 'Réseau du campus', { fill: '#355041' }),
    svg('path', { d: 'M100 92 H150', stroke: '#80603a', 'stroke-width': 3, 'stroke-dasharray': '6 5' }), svg('ellipse', { cx: 54, cy: 92, rx: 48, ry: 27, fill: '#f0e2c8', stroke: '#80603a', 'stroke-width': 2 }), mot(54, 97, 'Extérieur'),
    p.dedans.flatMap((t, i) => [i ? svg('path', { d: `M${150 + (i - 1) * 121 + L} 92 h13`, stroke: '#466955', 'stroke-width': 3 }) : null, svg('rect', { x: 150 + i * 121, y: 66, width: L, height: 52, rx: 10, fill: '#fffdf8', stroke: '#466955', 'stroke-width': 2 }), mot(150 + i * 121 + L / 2, 97, t)]));
  return el('details', { class: 'cyb-plan' }, el('summary', {}, '🗺️ Plan et annuaire'), dessin, el('p', {}, el('b', {}, 'Adresses du campus : '), p.adresses.join(' et ')), el('p', {}, p.regle), el('table', {}, el('caption', {}, 'Annuaire du campus'), el('tbody', {}, p.annuaire.map(([qui, poste]) => el('tr', {}, el('th', { scope: 'row' }, qui), el('td', {}, poste))))));
}
export const tampon = (t) => el('div', { class: 'cyb-tampon', role: 'img', 'aria-label': `Tampon ${t.titre}` }, el('span', {}, t.icone), el('b', {}, t.jp), el('small', {}, t.titre));
export const nagi = () => el('span', { class: 'cyb-nagi', 'aria-hidden': 'true' }, '🐱');
