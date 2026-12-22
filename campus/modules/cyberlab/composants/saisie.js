// Réponse à écrire, après des documents à étudier. blocs : ['message', t], ['texte', t], ['code', t, nom], ['table', [entetes], [lignes]].
import { el } from '../../noyau/ui.js';
import { normaliser } from '../moteur/cesar.js';
export function copier(texte) { const b = el('button', { type: 'button', class: 'b leger', onclick: async () => { try { await navigator.clipboard.writeText(texte); b.textContent = 'Copié !'; } catch { b.textContent = 'Sélectionne le texte pour le copier'; } } }, '📋 Copier'); return b; }
export const blocs = (l = []) => l.map(([genre, a, b]) => genre === 'message' ? el('div', { class: 'cyb-copie' }, el('p', { class: 'cyb-message' }, a), copier(a))
  : genre === 'code' ? el('div', { class: 'cyb-copie' }, b ? el('h3', {}, b) : null, el('pre', { class: 'cyb-code-source', tabindex: 0 }, a), copier(a))
    : genre === 'table' ? el('div', { class: 'cyb-defile', tabindex: 0 }, el('table', { class: 'cyb-table' }, el('thead', {}, el('tr', {}, a.map((t) => el('th', { scope: 'col' }, t)))), el('tbody', {}, b.map((r) => el('tr', {}, r.map((c) => el('td', {}, c)))))))
      : el('p', {}, a));
export function champReponse({ etape, reponse, changer, fige }) {
  const d = etape.donnees, champ = el('input', { class: 'cyb-champ', type: 'text', inputmode: d.nombre ? 'numeric' : 'text', autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', maxlength: 60, disabled: fige, value: (reponse?.texte || '').toUpperCase(), oninput: () => { champ.classList.remove('ok', 'non'); changer({ texte: normaliser(champ.value.replace(/^\s*sakura\s*\{(.*)\}\s*$/i, '$1')) }); } });
  return { noeud: el('label', { class: 'cyb-saisie' }, el('h3', {}, d.champ || 'Ta réponse'), champ), montrer(x) { champ.classList.toggle('ok', !!x[0]?.juste); champ.classList.toggle('non', !x[0]?.juste); } };
}
export function saisie(p) { const c = champReponse(p); return { noeud: el('div', {}, blocs(p.etape.donnees.blocs), c.noeud), montrer: c.montrer }; }
