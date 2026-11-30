// Sélecteur de vêtements (un ou plusieurs) dans une feuille modale.

import { h, clear } from '../../core/dom.js';
import { items as itemRepo } from '../../data/repo.js';
import { CATEGORIES } from '../../domain/schema.js';
import { fold } from '../../domain/search.js';
import { isGone } from '../../domain/item.js';
import { sheet, btn, swatchPlaceholder, fillPhoto } from './ui.js';

async function pickerSheet({ title, multiple, selected = [] }) {
  const all = (await itemRepo.list()).filter((it) => !isGone(it) || selected.includes(it.id))
    .sort((a, b) => a.name.localeCompare(b.name, 'fr'));
  const chosen = new Set(selected);
  let q = '', cat = '';
  const grid = h('div.palette-grid', { style: { maxHeight: '52dvh', overflowY: 'auto' } });
  const counter = h('span.small.muted');
  return sheet((close) => {
    const render = () => {
      clear(grid);
      const terms = fold(q).split(/\s+/).filter(Boolean);
      const list = all.filter((it) => (!cat || it.category === cat) && (!terms.length || terms.every((t) => fold(`${it.name} ${it.brand} ${it.colorName}`).includes(t))));
      for (const it of list) {
        const ph = h('div.pal-ph', swatchPlaceholder(it));
        fillPhoto(ph, it.coverPhotoId || it.photoIds[0]);
        const b = h('button.pal-item', { type: 'button', class: chosen.has(it.id) ? 'picked' : '' }, ph, h('span.pal-name', it.name));
        b.addEventListener('click', () => {
          if (!multiple) { close(it); return; }
          chosen.has(it.id) ? chosen.delete(it.id) : chosen.add(it.id);
          b.classList.toggle('picked');
          counter.textContent = `${chosen.size} sélectionnée(s)`;
        });
        grid.append(b);
      }
      if (!list.length) grid.append(h('p.small.muted', 'Aucune pièce.'));
    };
    const search = h('input.input', { type: 'search', placeholder: 'Chercher…', 'aria-label': 'Chercher une pièce' });
    search.addEventListener('input', () => { q = search.value; render(); });
    const catSel = h('select.select', h('option', { value: '' }, 'Toutes catégories'), CATEGORIES.map((c) => h('option', { value: c.key }, c.label)));
    catSel.addEventListener('change', () => { cat = catSel.value; render(); });
    counter.textContent = multiple ? `${chosen.size} sélectionnée(s)` : '';
    render();
    return [h('h2', title), h('div', { style: { display: 'flex', gap: '8px', margin: '10px 0' } }, search, catSel), grid,
      h('div.btn-row', { style: { justifyContent: 'flex-end', marginTop: '12px', alignItems: 'center' } }, counter,
        btn('Annuler', () => close(null)),
        multiple ? btn('Valider', () => close([...chosen]), { variant: 'primary' }) : null)];
  });
}

export const pickItem = (opts = {}) => pickerSheet({ title: 'Choisir une pièce', ...opts, multiple: false });
export const pickItems = (opts = {}) => pickerSheet({ title: 'Pièces portées', ...opts, multiple: true });
