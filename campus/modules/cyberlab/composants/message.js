// Un message de la boîte mail fictive. Les liens et adresses sont du texte : rien ne s'ouvre jamais.
import { el } from '../../noyau/ui.js';
export function lettre(m, passage = (id, texte) => texte) {
  const p = (id, texte) => passage(`${m.id}.${id}`, texte);
  return el('article', { class: 'cyb-lettre', 'aria-label': `Message : ${m.objet}` },
    el('div', { class: 'cyb-entete' }, el('div', {}, el('b', {}, 'De '), p('nom', m.nom), ' ', p('adresse', m.adresse)), el('div', {}, el('b', {}, 'Objet '), p('objet', m.objet)), el('small', {}, `reçu à ${m.heure}`)),
    m.corps.map(([id, t]) => el('p', {}, p(id, t))));
}
