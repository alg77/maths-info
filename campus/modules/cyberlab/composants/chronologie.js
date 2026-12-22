// Remettre des événements dans l'ordre, avec des flèches : au doigt comme au clavier.
import { el } from '../../noyau/ui.js';
export function chronologie({ etape, reponse, changer, fige }) {
  const d = etape.donnees, connus = d.evenements.map((e) => e.id), l = Array.isArray(reponse) && reponse.length === connus.length && connus.every((i) => reponse.includes(i)) ? [...reponse] : [...connus]; let marques = {};
  const liste = el('ol', { class: 'cyb-ordre' }), dit = el('p', { class: 'cyb-compte', role: 'status' });
  function bouger(id, pas) { const i = l.indexOf(id), j = i + pas; if (j < 0 || j >= l.length) return; [l[i], l[j]] = [l[j], l[i]]; marques = {}; changer([...l]); dessiner(id, pas); dit.textContent = `Événement placé en position ${j + 1}.`; }
  function dessiner(focus, pas) {
    liste.replaceChildren(...l.map((id, i) => { const e = d.evenements.find((x) => x.id === id), b = (p, t, nom, hors) => el('button', { type: 'button', class: 'b', disabled: fige || hors, 'data-pas': p, 'aria-label': `${nom} : ${e.texte}`, onclick: () => bouger(id, p) }, t); return el('li', { 'data-id': id, class: marques[id] == null ? '' : marques[id] ? 'ok' : 'non' }, el('b', {}, i + 1), el('span', {}, e.texte), el('div', {}, b(-1, '▲', 'Monter', !i), b(1, '▼', 'Descendre', i === l.length - 1))); }));
    if (focus) { const ligne = liste.querySelector(`[data-id="${focus}"]`); (ligne.querySelector(`[data-pas="${pas}"]:not([disabled])`) || ligne.querySelector('button:not([disabled])'))?.focus(); }
  }
  dessiner();
  return { noeud: el('div', {}, liste, dit, d.rappel ? el('details', { class: 'cyb-plan' }, el('summary', {}, d.titreRappel || '🕰️ Où trouver les heures'), el('ul', {}, d.rappel.map((t) => el('li', {}, t)))) : null), depart: () => [...l], montrer(details) { marques = Object.fromEntries(details.map((x) => [x.cle, x.juste])); dessiner(); } };
}
