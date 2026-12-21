// Fréquence des lettres : choisir la barre qui cache le E et voir le texte se décoder.
import { el } from '../../noyau/ui.js';
import { ALPHABET, decaler, compter } from '../moteur/cesar.js';
export function frequences({ etape, reponse, changer, fige }) {
  const { message } = etape.donnees, n = compter(message), max = Math.max(...Object.values(n)); let choix = reponse?.lettre?.toUpperCase() || null;
  const clair = el('p', { class: 'cyb-message clair', 'aria-live': 'polite' }), barres = [...ALPHABET].map((c) => el('button', { type: 'button', class: 'cyb-barre-lettre', disabled: fige, 'aria-label': `${c}, ${n[c]} fois`, 'data-lettre': c, onclick: () => { choix = c; clair.classList.remove('ok', 'non'); dessiner(); changer({ lettre: c.toLowerCase() }); } }, el('small', {}, n[c] || ''), el('i', { style: { height: `${(n[c] / max) * 120 + 3}px` } }), c));
  function dessiner() { barres.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lettre === choix))); clair.textContent = choix ? decaler(message, -(ALPHABET.indexOf(choix) - 4)) : 'Touche une barre pour essayer.'; } dessiner();
  return { noeud: el('div', {}, el('h3', {}, 'Message secret'), el('p', { class: 'cyb-message' }, message), el('h3', {}, 'Combien de fois chaque lettre apparaît'), el('div', { class: 'cyb-barres', role: 'group', 'aria-label': 'Fréquence des lettres' }, barres), el('h3', {}, 'Texte décodé si cette lettre cache le E'), clair), montrer(d) { clair.classList.toggle('ok', d[0]?.juste); clair.classList.toggle('non', !d[0]?.juste); } };
}
