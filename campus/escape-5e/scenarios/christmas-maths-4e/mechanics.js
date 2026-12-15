// Nouveau type d'énigme enregistré par le scénario 4e, sans modifier le moteur.
import { registerMechanic } from '../../src/puzzles/index.js';
import { h } from '../../src/ui/dom.js';
import { mathInput } from '../../src/ui/mathinput.js';
import { validate } from '../../src/math/validators.js';
registerMechanic('thermostat', (ctx) => {
  const { p, saved } = ctx; saved.item ??= 0;
  const root = h('div');
  const render = () => {
    root.innerHTML = '';
    const it = p.data.items[saved.item]; if (!it) return;
    const inp = mathInput({ mode: 'expr', letters: [] }); const fb = h('div', { class: 'feedback' });
    root.append(h('p', {}, `Température : ${it.t0} °C. Variation : ${it.d > 0 ? '+' : ''}${it.d} °C. Nouvelle température ?`), inp.el, h('button', { class: 'validate', onclick: () => { if (ctx.submit(validate('number', inp.value, { expected: it.t1 }), fb)) { saved.item++; if (saved.item >= p.data.items.length) ctx.solved(h('p', {}, 'Bravo !')); else render(); } } }, 'Valider'), fb);
  };
  render(); return root;
});
