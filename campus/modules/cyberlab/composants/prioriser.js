// Construire un plan d'action : choisir, ordonner, justifier. La justification reste à l'écran, elle n'est jamais enregistrée.
import { el } from '../../noyau/ui.js';
const textes = new Map(); // le temps de la page seulement
export function prioriser({ etape, reponse, changer, fige }) {
  const d = etape.donnees, n = d.nombre, plan = (Array.isArray(reponse) ? reponse : []).filter((i) => d.actions.some((a) => a.id === i)), action = (id) => d.actions.find((a) => a.id === id);
  const libres = el('div', { class: 'cyb-actions', role: 'group', 'aria-label': 'Actions possibles' }), liste = el('ol', { class: 'cyb-ordre' }), dit = el('p', { class: 'cyb-compte', role: 'status' });
  const maj = (focus) => { changer([...plan]); dessiner(focus); };
  function dessiner(focus) {
    libres.replaceChildren(...d.actions.filter((a) => !plan.includes(a.id)).map((a) => el('button', { type: 'button', class: 'b', disabled: fige || plan.length >= n, 'data-action': a.id, onclick: () => { plan.push(a.id); maj(a.id); } }, '＋ ', a.texte)));
    liste.replaceChildren(...(plan.length ? plan.map((id, i) => { const a = action(id), b = (t, nom, f, hors) => el('button', { type: 'button', class: 'b', disabled: fige || hors, 'aria-label': `${nom} : ${a.texte}`, onclick: f }, t), bouger = (p) => () => { [plan[i], plan[i + p]] = [plan[i + p], plan[i]]; maj(id); }; return el('li', { 'data-id': id, class: fige ? 'ok' : '' }, el('b', {}, i + 1), el('span', {}, a.texte, fige && a.effet ? el('small', {}, a.effet) : null), fige ? null : el('div', {}, b('▲', 'Monter', bouger(-1), !i), b('▼', 'Descendre', bouger(1), i === plan.length - 1), b('✕', 'Retirer', () => { plan.splice(i, 1); maj(); }))); }) : [el('li', { class: 'vide' }, 'Ton plan est vide. Choisis une première action.')]));
    dit.textContent = `Actions choisies : ${plan.length} sur ${n}`; if (focus) liste.querySelector(`[data-id="${focus}"] button:not([disabled])`)?.focus();
  }
  dessiner();
  const champ = el('textarea', { class: 'cyb-justifier', rows: 2, maxlength: 200, readonly: fige, placeholder: d.justification, value: textes.get(etape.id) || '', oninput: () => textes.set(etape.id, champ.value) });
  return {
    noeud: el('div', { class: 'cyb-prioriser' }, el('div', { hidden: fige }, el('h3', {}, 'Actions possibles'), libres), el('div', {}, el('h3', {}, 'Ton plan'), dit, liste), fige && !textes.get(etape.id) ? null : el('label', { class: 'cyb-large' }, el('h3', {}, 'Ta justification'), champ, el('small', { class: 'note' }, 'Cette phrase reste à l’écran pour en parler avec ton équipe. Elle n’est pas enregistrée.'))),
    manque: () => (champ.value.trim().length < 15 ? 'Écris une phrase pour expliquer ton premier choix.' : ''), montrer() {},
  };
}
