// Champ de saisie mathématique avec clavier intégré adaptatif (nombres, fractions, lettres, opérateurs…)
import { h } from './dom.js';

const LAYOUTS = {
  number: ['7', '8', '9', '⌫', '4', '5', '6', ',', '1', '2', '3', '0'],
  fraction: ['7', '8', '9', '/', '4', '5', '6', '⌫', '1', '2', '3', '0'],
  expr: ['7', '8', '9', '+', '−', '⌫', '4', '5', '6', '×', '÷', '(', '1', '2', '3', ',', '²', ')', '0', 'x', 'a', 'b', '³', 'y'],
  pi: ['7', '8', '9', 'π', '⌫', ',', '4', '5', '6', '×', '1', '2', '3', '0'],
};
const isTouch = () => matchMedia('(pointer: coarse)').matches;

export function mathInput({ mode = 'number', placeholder = '', width = '10em', onEnter, value = '', label, letters } = {}) {
  const input = h('input', { type: 'text', value, placeholder, autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-label': label || 'Réponse', style: { width, fontFamily: "'Cambria Math', serif" } });
  if (isTouch()) input.setAttribute('inputmode', 'none');
  input.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter' && onEnter) onEnter(); });
  input.addEventListener('keyup', (e) => e.stopPropagation());
  let keys = LAYOUTS[mode] || LAYOUTS.number;
  if (mode === 'expr' && letters) keys = keys.map(k => (k === 'x' || k === 'a' || k === 'b') ? null : k).filter(Boolean).concat(letters);
  const pad = h('div', { class: 'keypad', style: { gridTemplateColumns: `repeat(${mode === 'expr' ? 6 : 4}, minmax(44px, 1fr))` } });
  keys.forEach(k => pad.append(h('button', { type: 'button', onpointerdown: (e) => e.preventDefault(), onclick: () => press(k) }, k)));
  function press(k) {
    const s = input.selectionStart ?? input.value.length, e2 = input.selectionEnd ?? input.value.length;
    if (k === '⌫') { if (s === e2 && s > 0) { input.value = input.value.slice(0, s - 1) + input.value.slice(e2); input.setSelectionRange(s - 1, s - 1); } else { input.value = input.value.slice(0, s) + input.value.slice(e2); input.setSelectionRange(s, s); } }
    else { input.value = input.value.slice(0, s) + k + input.value.slice(e2); input.setSelectionRange(s + k.length, s + k.length); }
    input.dispatchEvent(new Event('input'));
  }
  const toggle = h('button', { type: 'button', class: 'small secondary', title: 'Clavier mathématique', 'aria-label': 'Afficher le clavier mathématique', onclick: () => pad.classList.toggle('hidden') }, '⌨');
  if (!isTouch()) pad.classList.add('hidden');
  const wrap = h('div', { class: 'col', style: { gap: '.35rem', display: 'inline-flex' } }, h('div', { class: 'row', style: { gap: '.35rem' } }, input, toggle), pad);
  // Normalisation de la saisie physique : * → ×, / reste /, - → −
  input.addEventListener('input', () => { const p = input.selectionStart; const v = input.value.replace(/\*/g, '×').replace(/:/g, '÷'); if (v !== input.value) { input.value = v; input.setSelectionRange(p, p); } });
  return { el: wrap, input, get value() { return input.value.replace(/π/g, 'p').replace(/−/g, '-'); }, get raw() { return input.value; }, set value(v) { input.value = v; }, focus() { input.focus(); } };
}
