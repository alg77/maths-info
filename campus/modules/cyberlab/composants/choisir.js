// Questions à choix unique, avec de vrais boutons radio (flèches du clavier comprises).
import { el } from '../../noyau/ui.js';
export function choisir({ etape, reponse, changer, fige }) {
  const r = { ...(reponse || {}) }, lignes = new Map();
  const noeud = el('div', { class: 'cyb-questions' }, etape.donnees.fiches ? el('div', { class: 'cyb-fiches' }, etape.donnees.fiches.map((f) => el('div', {}, el('h3', {}, f.titre), el('b', {}, f.heure), el('ul', {}, f.lignes.map((t) => el('li', {}, t)))))) : null, etape.donnees.questions.map((q) => el('fieldset', { disabled: fige }, el('legend', {}, q.texte), q.choix.map(([id, t]) => {
    const l = el('label', { class: 'cyb-choix' }, el('input', { type: 'radio', name: `${etape.id}-${q.id}`, value: id, checked: r[q.id] === id, onchange: () => { r[q.id] = id; for (const [k, x] of lignes) if (k.startsWith(q.id + '.')) x.classList.remove('ok', 'non'); changer({ ...r }); } }), el('span', {}, t)); lignes.set(`${q.id}.${id}`, l); return l;
  }))));
  return { noeud, montrer(details) { for (const l of lignes.values()) l.classList.remove('ok', 'non'); for (const d of details) lignes.get(`${d.cle}.${r[d.cle]}`)?.classList.add(d.juste ? 'ok' : 'non'); } };
}
