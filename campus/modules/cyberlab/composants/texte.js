// Réponse courte : lire des octets, puis écrire un nombre ou un mot.
import { el } from '../../noyau/ui.js';
import { normaliser } from '../moteur/cesar.js';
const POIDS = [128, 64, 32, 16, 8, 4, 2, 1];
export function texte({ etape, reponse, changer, fige }) {
  const d = etape.donnees, champ = el('input', { class: 'cyb-champ', type: 'text', inputmode: d.nombre ? 'numeric' : 'text', autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', maxlength: 20, disabled: fige, value: (reponse?.texte || '').toUpperCase(), 'aria-label': d.champ, oninput: () => { champ.classList.remove('ok', 'non'); changer({ texte: normaliser(champ.value) }); } });
  return { noeud: el('div', {}, el('div', { class: 'cyb-octets-lus' }, d.octets.map((o) => el('div', { class: 'cyb-lampes lues', role: 'img', 'aria-label': `Octet ${o}` }, [...o].map((b, i) => el('span', { class: 'cyb-lampe', 'data-on': b }, el('small', {}, POIDS[i]), el('span', {}), el('b', {}, b)))))), el('label', {}, el('h3', {}, d.champ), champ)), montrer(x) { champ.classList.toggle('ok', x[0]?.juste); champ.classList.toggle('non', !x[0]?.juste); } };
}
