// Stéganographie : un mot est caché dans les bits de poids faible d'une image. La réglette choisit le bit affiché.
import { el } from '../../noyau/ui.js';
import { depuisBase64 } from '../moteur/codages.js';
import { champReponse } from './saisie.js';
const L = 320, H = 180;
/** Dessine le décor, puis remplace le bit 0 de chaque pixel par le masque du mot. */
function image(mot) {
  const c = document.createElement('canvas'); c.width = L; c.height = H; const x = c.getContext('2d', { willReadFrequently: true }), rond = (a, b, r, k) => { x.fillStyle = k; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); };
  x.fillStyle = '#fff'; x.fillRect(0, 0, L, H); x.fillStyle = '#000'; x.font = '900 46px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(mot, L / 2, H / 2, L - 24); const masque = x.getImageData(0, 0, L, H).data;
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#f4c9d8'); g.addColorStop(0.62, '#fbe9dc'); g.addColorStop(1, '#8fb8a4'); x.fillStyle = g; x.fillRect(0, 0, L, H); x.fillStyle = '#7f93b8'; x.beginPath(); x.moveTo(60, 122); x.lineTo(160, 34); x.lineTo(260, 122); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(133, 58); x.lineTo(160, 34); x.lineTo(187, 58); x.lineTo(172, 66); x.lineTo(160, 57); x.lineTo(147, 67); x.fill();
  x.fillStyle = '#7a5038'; x.fillRect(36, 88, 9, 60); for (const [a, b, r] of [[40, 78, 27], [20, 92, 18], [62, 92, 19], [44, 60, 17]]) rond(a, b, r, '#e58fae'); rond(276, 34, 15, '#f2a24a'); x.fillStyle = '#5f8f79'; x.fillRect(0, 140, L, 40);
  const d = x.getImageData(0, 0, L, H); for (let i = 0; i < d.data.length; i += 4) for (let k = 0; k < 3; k++) d.data[i + k] = (d.data[i + k] & 254) | (masque[i] < 128 ? 0 : 1); return d;
}
export function calques(p) {
  const mot = depuisBase64(p.etape.donnees.cache), donnees = image(mot), vue = el('canvas', { width: L, height: H, class: 'cyb-calque', role: 'img', 'aria-label': 'Dessin du campus : une montagne et un cerisier' }), x = vue.getContext('2d'), dit = el('p', { class: 'cyb-compte', role: 'status' }), c = champReponse(p);
  const reglette = el('input', { type: 'range', min: 0, max: 8, step: 1, value: 0, 'aria-label': 'Calque affiché', oninput: () => peindre() });
  function peindre() {
    const v = Number(reglette.value), bit = 8 - v, r = new ImageData(new Uint8ClampedArray(donnees.data), L, H); if (v) for (let i = 0; i < r.data.length; i += 4) for (let k = 0; k < 3; k++) r.data[i + k] = (donnees.data[i + k] >> bit) & 1 ? 255 : 0; x.putImageData(r, 0, 0);
    dit.textContent = !v ? 'Image normale' : `Bit numéro ${v} sur 8, ${v === 1 ? 'celui qui compte le plus' : v === 8 ? `celui qui compte le moins. On y lit : ${mot}` : 'un calque intermédiaire'}`; reglette.setAttribute('aria-valuetext', dit.textContent);
  } peindre();
  return { noeud: el('div', { class: 'cyb-stegano' }, el('div', {}, vue, el('div', { class: 'cyb-reglage' }, reglette), dit), el('div', {}, el('p', {}, 'Chaque couleur est un nombre écrit sur 8 bits. La réglette affiche un seul de ces bits à la fois, en noir et blanc.'), c.noeud)), montrer: c.montrer };
}
