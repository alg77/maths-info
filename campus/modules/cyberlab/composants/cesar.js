// Roue de César. Trois usages : chiffrer un mot, déchiffrer avec une clé connue, retrouver la clé.
import { el } from '../../noyau/ui.js';
import { ALPHABET, decaler, normaliser } from '../moteur/cesar.js';
const NS = 'http://www.w3.org/2000/svg', svg = (b, a = {}, ...c) => { const e = document.createElementNS(NS, b); for (const [k, v] of Object.entries(a)) e.setAttribute(k, v); e.append(...c); return e; };

export function cesar({ etape, reponse, changer, fige }) {
  const { sens, message } = etape.donnees, casser = sens === 'casser'; let cle = casser ? Number(reponse?.cle) || 0 : fige ? etape.donnees.cle ?? (sens === 'chiffrer' ? 3 : 5) : 0, vue = null;
  const claires = [], secretes = [], lettres = (r, liste, couleur, taille, choisir) => [...ALPHABET].map((_, i) => {
    const a = (i / 26) * 2 * Math.PI - Math.PI / 2, x = 170 + r * Math.cos(a), y = 170 + r * Math.sin(a), rond = svg('circle', { cx: x, cy: y, r: 15, fill: 'transparent' }), t = svg('text', { x, y: y + taille * 0.35, 'text-anchor': 'middle', 'font-size': taille, 'font-weight': 800, fill: couleur });
    const g = svg('g', { class: 'cyb-lettre-roue' }, rond, t); g.addEventListener('click', () => choisir(i)); liste.push([rond, t]); return g;
  });
  const choisir = (i) => { vue = i; dessiner(); };
  const roue = svg('svg', { viewBox: '0 0 340 340', class: 'cyb-roue', role: 'img', 'aria-label': 'Roue de César : lettres claires à l’extérieur, lettres secrètes à l’intérieur' },
    svg('circle', { cx: 170, cy: 170, r: 166, fill: '#17335c' }), svg('circle', { cx: 170, cy: 170, r: 128, fill: '#d5f1ee' }), svg('circle', { cx: 170, cy: 170, r: 84, fill: '#fff' }), ...lettres(147, claires, '#fff', 19, choisir), ...lettres(106, secretes, '#0b5f63', 19, choisir));
  const centre = svg('text', { x: 170, y: 168, 'text-anchor': 'middle', 'font-size': 44, 'font-weight': 900, fill: '#17335c' }), sous = svg('text', { x: 170, y: 196, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: '#4a5a75' }); roue.append(centre, sous);
  const reglette = el('input', { type: 'range', min: 0, max: 25, step: 1, value: cle, disabled: fige, 'aria-label': 'Clé, de 0 à 25', oninput: () => regler(Number(reglette.value)) }), dit = el('p', { class: 'cyb-paire-lettres', role: 'status' }), sortie = casser ? el('p', { class: 'cyb-message clair', 'aria-live': 'polite' }) : null;
  const pas = (d, t, nom) => el('button', { type: 'button', class: 'b', disabled: fige, 'aria-label': nom, onclick: () => regler((cle + d + 26) % 26) }, t);
  const effacer = () => (champ || sortie).classList.remove('ok', 'non');
  function regler(k) { cle = k; if (casser) effacer(); reglette.value = k; dessiner(); if (casser) changer({ cle: String(k) }); }
  function dessiner() {
    centre.textContent = cle; sous.textContent = 'clé'; reglette.setAttribute('aria-valuetext', `clé ${cle}`);
    [...ALPHABET].forEach((c, i) => { const s = decaler(c, cle), on = i === vue; claires[i][1].textContent = c; secretes[i][1].textContent = s; claires[i][0].setAttribute('fill', on ? '#e2557b' : 'transparent'); secretes[i][0].setAttribute('fill', on ? '#ffd3de' : 'transparent'); });
    dit.textContent = vue == null ? (casser ? 'Avec la clé 0, rien ne change.' : 'Touche une lettre de la roue pour voir sa voisine.') : `${ALPHABET[vue]} (clair) ↔ ${decaler(ALPHABET[vue], cle)} (secret)`; if (casser && vue == null && cle) dit.textContent = `Clé essayée : ${cle}`;
    if (sortie) sortie.textContent = decaler(message, -cle);
  }
  const champ = casser ? null : el('input', { class: 'cyb-champ', type: 'text', autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', maxlength: 40, disabled: fige, value: (reponse?.texte || '').toUpperCase(), 'aria-label': sens === 'chiffrer' ? 'Message secret' : 'Message clair', oninput: () => { effacer(); changer({ texte: normaliser(champ.value) }); } }); dessiner();
  const noeud = el('div', { class: 'cyb-cesar' }, el('div', {}, roue, el('div', { class: 'cyb-reglage' }, pas(-1, '−', 'Clé précédente'), reglette, pas(1, '+', 'Clé suivante')), dit),
    el('div', {}, el('h3', {}, sens === 'chiffrer' ? 'Message clair' : 'Message secret'), el('p', { class: 'cyb-message' }, message), casser ? [el('h3', {}, 'Texte décodé avec cette clé'), sortie] : el('label', {}, el('h3', {}, sens === 'chiffrer' ? 'Ton message secret' : 'Ton message clair'), champ)));
  return { noeud, montrer(d) { (champ || sortie).classList.toggle('ok', d[0]?.juste); (champ || sortie).classList.toggle('non', !d[0]?.juste); } };
}
