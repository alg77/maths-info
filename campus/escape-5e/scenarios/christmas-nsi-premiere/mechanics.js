// Composant « prédiction de sortie » avec coloration syntaxique Python minimale (aucune exécution de code).
import { registerMechanic } from '../../src/puzzles/index.js';
import { h } from '../../src/ui/dom.js';
import { validate } from '../../src/math/validators.js';
const KW = /\b(for|in|range|print|if|else|elif|while|def|return|True|False|and|or|not)\b/g;
export function highlight(code) {
  const esc = code.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  return esc.replace(KW, '<b style="color:#8059AB">$1</b>').replace(/\b(\d+)\b/g, '<span style="color:#A94043">$1</span>');
}
registerMechanic('codePredict', (ctx) => {
  const { p } = ctx; const inp = h('input', { type: 'text' }); const fb = h('div', { class: 'feedback' });
  return h('div', {}, h('pre', { html: highlight(p.data.code), style: { background: '#243653', color: '#F7EAD4', padding: '1rem', borderRadius: '12px', fontSize: '1.1rem' } }), inp, h('button', { class: 'validate', onclick: () => { if (ctx.submit(validate('number', inp.value, { expected: p.data.expected }), fb)) ctx.solved(h('p', {}, 'Sortie : ' + p.data.expected)); } }, 'Valider'), fb);
});
