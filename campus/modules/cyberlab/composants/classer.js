// Classer des phrases dans deux ou trois catégories.
import { el } from '../../noyau/ui.js';
export function classer({ etape, reponse, changer, fige }) {
  const { choix, phrases } = etape.donnees, r = { ...(reponse || {}) }, lignes = new Map();
  const noeud = el('div', { class: 'cyb-classer' }, phrases.map((p) => {
    const l = el('fieldset', { class: 'cyb-phrase', disabled: fige, 'data-phrase': p.id }, el('legend', {}, p.texte), el('div', { class: 'cyb-segments' }, choix.map(([id, t]) => el('label', {}, el('input', { type: 'radio', name: `${etape.id}-${p.id}`, value: id, checked: r[p.id] === id, onchange: () => { r[p.id] = id; l.classList.remove('ok', 'non'); changer({ ...r }); } }), el('span', {}, t))))); lignes.set(p.id, l); return l;
  }));
  return { noeud, montrer(details) { for (const d of details) { const l = lignes.get(d.cle); l.classList.toggle('ok', d.juste); l.classList.toggle('non', !d.juste); } } };
}
