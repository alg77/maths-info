// Huit lampes à allumer pour former un nombre.
import { el } from '../../noyau/ui.js';
const POIDS = [128, 64, 32, 16, 8, 4, 2, 1];
export const valeur = (bits) => [...bits].reduce((s, b, i) => s + (b === '1' ? POIDS[i] : 0), 0);
export function octet({ etape, reponse, changer, fige }) {
  const r = { ...(reponse || {}) }, blocs = new Map();
  const noeud = el('div', { class: 'cyb-octets' }, etape.donnees.cibles.map((c) => {
    r[c.id] = /^[01]{8}$/.test(r[c.id] || '') ? r[c.id] : '00000000'; const total = el('p', { class: 'cyb-total', role: 'status' });
    const lampes = POIDS.map((p, i) => el('button', { type: 'button', class: 'cyb-lampe', disabled: fige, 'aria-label': `Lampe ${p}`, 'data-poids': p, onclick: () => { const b = [...r[c.id]]; b[i] = b[i] === '1' ? '0' : '1'; r[c.id] = b.join(''); bloc.classList.remove('ok', 'non'); dessiner(); changer({ ...r }); } }, el('small', {}, p), el('span', { 'aria-hidden': 'true' }), el('b', {})));
    const dessiner = () => { lampes.forEach((l, i) => { const on = r[c.id][i] === '1'; l.setAttribute('aria-pressed', String(on)); l.lastChild.textContent = on ? '1' : '0'; }); total.textContent = c.total ? `Total des lampes allumées : ${valeur(r[c.id])}` : 'Cette fois, calcule le total de tête.'; };
    const bloc = el('div', { class: 'cyb-octet', 'data-cible': c.id }, el('h3', {}, `Forme le nombre ${c.nombre}`), el('div', { class: 'cyb-lampes', role: 'group', 'aria-label': `Lampes pour ${c.nombre}` }, lampes), total); blocs.set(c.id, bloc); dessiner(); return bloc;
  }));
  return { noeud, montrer(details) { for (const d of details) { const b = blocs.get(d.cle); b.classList.toggle('ok', d.juste); b.classList.toggle('non', !d.juste); } } };
}
