// Liste des tenues composées.

import { h, clear, plural, fmtDate } from '../../core/dom.js';
import { outfits as outfitRepo, items as itemRepo } from '../../data/repo.js';
import { itemIdsOf } from '../../domain/outfit.js';
import { fold } from '../../domain/search.js';
import { pageHead, btn, sheet, fillPhoto } from '../components/ui.js';
import { navigate } from '../../core/router.js';
import { icon } from '../../core/icons.js';
import { pickItem } from '../components/item-picker.js';

let onlyFav = false;
let query = '';

export function outfitCard(o, itemsById) {
  const ph = h('div.ph.ph-outfit', h('div.swatch-ph.light', h('span', o.name || 'Tenue')));
  if (o.previewPhotoId) fillPhoto(ph, o.previewPhotoId, { alt: o.name });
  const names = itemIdsOf(o).map((i) => itemsById.get(i)?.name).filter(Boolean);
  return h('a.item-card', { href: `#/tenues/${encodeURIComponent(o.id)}` },
    ph,
    o.favorite ? h('span.fav', { html: icon('heartFill') }) : null,
    o.parentId ? h('span.badge-status', h('span.badge', 'variante')) : null,
    h('div.body', h('div.name', o.name || 'Sans nom'),
      h('div.meta', names.length ? plural(names.length, 'pièce') + ' · ' + (o.mode === 'flatlay' ? 'flat lay' : 'mannequin') : 'vide')));
}

export async function newOutfitSheet() {
  const r = await sheet((close) => [
    h('h2', 'Nouvelle tenue'),
    h('div.action-list',
      btn('Sur le mannequin', () => close({ mode: 'mannequin' }), { variant: 'primary', iconName: 'shirt' }),
      btn('En flat lay (à plat)', () => close({ mode: 'flatlay' }), { iconName: 'grid' }),
      btn('Autour d\'une pièce imposée…', () => close({ around: true }), { iconName: 'sparkle' })),
  ]);
  if (!r) return;
  if (r.around) {
    const it = await pickItem({ title: 'Quelle pièce imposer ?' });
    if (it) navigate(`/tenues/nouvelle?item=${encodeURIComponent(it.id)}`);
    return;
  }
  navigate(`/tenues/nouvelle?mode=${r.mode}`);
}

export async function outfitsView() {
  const [all, items] = await Promise.all([outfitRepo.list(), itemRepo.list()]);
  const itemsById = new Map(items.map((i) => [i.id, i]));
  const grid = h('div.grid-items');
  const render = () => {
    const terms = fold(query).split(/\s+/).filter(Boolean);
    const list = all
      .filter((o) => !onlyFav || o.favorite)
      .filter((o) => !terms.length || terms.every((t) => fold(`${o.name} ${o.tags.join(' ')} ${itemIdsOf(o).map((i) => itemsById.get(i)?.name || '').join(' ')}`).includes(t)))
      .sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));
    clear(grid);
    if (!list.length) {
      grid.append(h('div.empty', { style: { gridColumn: '1 / -1' } },
        all.length ? h('p', 'Aucune tenue ne correspond.') : [h('h2', 'Aucune tenue pour le moment'), h('p', 'Compose ta première tenue sur le mannequin ou à plat.')]));
      return;
    }
    grid.append(...list.map((o) => outfitCard(o, itemsById)));
  };
  const search = h('input.input', { type: 'search', placeholder: 'Rechercher (nom, pièce…)', value: query, 'aria-label': 'Rechercher une tenue' });
  search.addEventListener('input', () => { query = search.value; render(); });
  const fav = h('button.chip', { type: 'button', class: onlyFav ? 'on' : '' }, '♥ Favorites');
  fav.addEventListener('click', () => { onlyFav = !onlyFav; fav.classList.toggle('on', onlyFav); render(); });
  render();
  return h('div.view',
    pageHead('Mes tenues', plural(all.length, 'tenue'), btn('Nouvelle tenue', newOutfitSheet, { variant: 'primary', iconName: 'plus', small: true })),
    h('div', { style: { marginBottom: '10px' } }, search),
    h('div.filters', fav),
    grid);
}
