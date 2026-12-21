// Éléments graphiques du Cyber Lab : plan, site fictif, tampon, visage de Nagi. Aucune logique de jeu.
import { el } from '../noyau/ui.js';
const NS = 'http://www.w3.org/2000/svg';
const svg = (balise, a = {}, ...c) => { const e = document.createElementNS(NS, balise); for (const [k, v] of Object.entries(a)) e.setAttribute(k, v); for (const x of c.flat()) if (x != null) e.append(x); return e; };
const mot = (x, y, t, a = {}) => svg('text', { x, y, 'text-anchor': 'middle', fill: '#3d3934', 'font-size': 14, 'font-weight': 700, ...a }, t);

/** Le site fictif du campus, avec l'annonce que personne n'a validée. */
export const siteFictif = (a) => el('figure', { class: 'cyb-site' + (a.relue ? ' relue' : ''), 'aria-label': 'Site fictif du campus' }, el('div', { class: 'cyb-barre' }, 'imagine-campus.example'), el('div', { class: 'cyb-annonce' }, el('b', {}, a.decor ? `${a.decor} ${a.titre}` : a.titre), el('span', {}, a.texte), a.titreEn ? el('span', { class: 'cyb-anglais', lang: 'en' }, `${a.titreEn} ${a.texteEn}`) : null, el('small', {}, a.relue ? `${a.heure} · relecture : faite` : `${a.heure} · relecture : aucune`)));

/** Plan : ce qui est dans le campus et ce qui est dehors, puis l'annuaire. */
export function planEtAnnuaire(p) {
  const L = 108, dessin = svg('svg', { viewBox: '0 0 520 150', role: 'img', 'aria-label': `Plan. Dans le campus : ${p.dedans.join(', ')}. Le reste est à l’extérieur.` },
    svg('rect', { x: 132, y: 10, width: 380, height: 130, rx: 16, fill: '#dfe8d9', stroke: '#466955', 'stroke-width': 2 }), mot(322, 34, 'Réseau du campus', { fill: '#355041' }),
    svg('path', { d: 'M100 92 H150', stroke: '#80603a', 'stroke-width': 3, 'stroke-dasharray': '6 5' }), svg('ellipse', { cx: 54, cy: 92, rx: 48, ry: 27, fill: '#f0e2c8', stroke: '#80603a', 'stroke-width': 2 }), mot(54, 97, 'Extérieur'),
    p.dedans.flatMap((t, i) => [i ? svg('path', { d: `M${150 + (i - 1) * 121 + L} 92 h13`, stroke: '#466955', 'stroke-width': 3 }) : null, svg('rect', { x: 150 + i * 121, y: 66, width: L, height: 52, rx: 10, fill: '#fffdf8', stroke: '#466955', 'stroke-width': 2 }), mot(150 + i * 121 + L / 2, 97, t)]));
  return el('details', { class: 'cyb-plan' }, el('summary', {}, '🗺️ Plan et annuaire'), dessin, el('p', {}, el('b', {}, 'Adresses du campus : '), p.adresses.join(' et ')), el('p', {}, p.regle), el('table', {}, el('caption', {}, 'Annuaire du campus'), el('tbody', {}, p.annuaire.map(([qui, poste]) => el('tr', {}, el('th', { scope: 'row' }, qui), el('td', {}, poste))))));
}
export const tampon = (t) => el('div', { class: 'cyb-tampon', role: 'img', 'aria-label': `Tampon ${t.titre}` }, el('span', {}, t.icone), el('b', {}, t.jp), el('small', {}, t.titre));
/** Frissou, manchot pygmée : bleu comme les vrais, sweat à capuche turquoise et lunettes rondes. */
export const kori = () => { const e = svg, d = e('svg', { viewBox: '0 0 120 124', width: 84, height: 87 },
  e('ellipse', { cx: 43, cy: 118, rx: 14, ry: 5, fill: '#f29a86' }), e('ellipse', { cx: 77, cy: 118, rx: 14, ry: 5, fill: '#f29a86' }), e('path', { d: 'M22 80q-15 14-9 30q12-4 17-18z', fill: '#4775ab' }), e('path', { d: 'M98 80q15 14 9 30q-12-4-17-18z', fill: '#4775ab' }),
  e('rect', { x: 24, y: 66, width: 72, height: 52, rx: 28, fill: '#25b5a8' }), e('path', { d: 'M38 96h44l-5 14H43z', fill: '#1a938a' }), e('ellipse', { cx: 60, cy: 72, rx: 38, ry: 13, fill: '#1a938a' }),
  e('ellipse', { cx: 60, cy: 42, rx: 41, ry: 38, fill: '#5688bf' }), e('path', { d: 'M60 30q12-13 25-3q12 11 5 27q-8 18-30 18t-30-18q-7-16 5-27q13-10 25 3z', fill: '#fff' }), e('path', { d: 'M54 5q3-7 6 0q5-6 6 2', fill: 'none', stroke: '#3c669b', 'stroke-width': 4, 'stroke-linecap': 'round' }),
  ...[43, 77].flatMap((x) => [e('circle', { cx: x, cy: 44, r: 6.5, fill: '#22304a' }), e('circle', { cx: x + 2.3, cy: 41.5, r: 2.2, fill: '#fff' }), e('circle', { cx: x, cy: 44, r: 13, fill: 'rgba(190,240,240,.25)', stroke: '#22304a', 'stroke-width': 3 }), e('ellipse', { cx: x + (x < 60 ? -7 : 7), cy: 60, rx: 5, ry: 3, fill: '#ffb9c6' })]),
  e('path', { d: 'M56 43h8', stroke: '#22304a', 'stroke-width': 3 }), e('path', { d: 'M52 54q8-6 16 0q-8 10-16 0z', fill: '#f2a33c' }), e('path', { d: 'M51 78v14M69 78v14', stroke: '#fff', 'stroke-width': 2.5, 'stroke-linecap': 'round' }), e('text', { x: 60, y: 107, 'text-anchor': 'middle', 'font-size': 10, 'font-weight': 800, fill: '#fff' }, '</>')); return el('span', { class: 'cyb-nagi cyb-kori', 'aria-hidden': 'true' }, d); };
export const GUIDES = { nagi: { nom: 'Nagi, gardienne du réseau', dessin: () => el('span', { class: 'cyb-nagi', 'aria-hidden': 'true' }, '🐱') }, kori: { nom: 'Frissou, manchot pygmée et geek du labo', dessin: kori } };
/** Mémo repliable, avec le tableau des lettres quand il sert. */
export function memo(a) {
  return el('details', { class: 'cyb-plan' }, el('summary', {}, a.titre), el('dl', { class: 'cyb-memo' }, a.lignes.flatMap(([t, d]) => [el('dt', {}, t), el('dd', {}, d)])),
    a.type === 'ascii' ? el('div', { class: 'cyb-ascii', role: 'table', 'aria-label': 'Nombre associé à chaque lettre' }, [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map((c, i) => el('span', { role: 'cell' }, el('b', {}, c), ' ', 65 + i))) : null);
}
