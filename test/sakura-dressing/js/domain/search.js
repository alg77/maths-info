// Recherche, filtres et tris du dressing. Module pur.

import { CATEGORY_BY_KEY, COLOR_BY_KEY, labelOf } from './schema.js';
import { isGone } from './item.js';

export const fold = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

function haystack(item) {
  return fold([
    item.name, item.brand, item.colorName, item.subcategory, item.pattern, item.fit,
    item.details, item.notes, labelOf(CATEGORY_BY_KEY, item.category),
    ...(item.colors?.primary || []).map((k) => COLOR_BY_KEY[k]?.label),
    ...(item.composition || []).map((c) => c.material),
    ...(item.styles || []), ...(item.occasions || []), ...(item.tags || []),
  ].join(' '));
}

export const DEFAULT_FILTERS = Object.freeze({
  q: '', category: '', color: '', status: '', season: '', favorite: false, showGone: false, incomplete: false,
});

/**
 * @param items vêtements
 * @param filters voir DEFAULT_FILTERS
 * @param stats  Map id -> wearStats (facultatif, pour les tris par port)
 * @param missing fonction item -> champs manquants (filtre « à compléter »)
 */
export function filterItems(items, filters = {}, missing = null) {
  const f = { ...DEFAULT_FILTERS, ...filters };
  const terms = fold(f.q).split(/\s+/).filter(Boolean);
  return items.filter((it) => {
    if (!f.showGone && !f.status && isGone(it)) return false;
    if (f.category && it.category !== f.category) return false;
    if (f.status && it.status !== f.status) return false;
    if (f.color && !(it.colors?.primary || []).concat(it.colors?.secondary || []).includes(f.color)) return false;
    if (f.season && !(it.seasons || []).includes(f.season)) return false;
    if (f.favorite && !it.favorite) return false;
    if (f.incomplete && missing && missing(it).length === 0) return false;
    if (terms.length) {
      const h = haystack(it);
      if (!terms.every((t) => h.includes(t))) return false;
    }
    return true;
  });
}

export const SORTS = [
  { key: 'recent', label: 'Ajout récent' },
  { key: 'name', label: 'Nom (A → Z)' },
  { key: 'most-worn', label: 'Plus portés' },
  { key: 'least-worn', label: 'Moins portés' },
  { key: 'last-worn', label: 'Porté il y a longtemps' },
  { key: 'price', label: 'Prix payé décroissant' },
];

export function sortItems(items, sortKey = 'recent', stats = new Map()) {
  const s = (it) => stats.get(it.id) || { count: 0, lastWorn: null };
  const byName = (a, b) => a.name.localeCompare(b.name, 'fr', { sensitivity: 'base' });
  const arr = [...items];
  switch (sortKey) {
    case 'name': return arr.sort(byName);
    case 'most-worn': return arr.sort((a, b) => s(b).count - s(a).count || byName(a, b));
    case 'least-worn': return arr.sort((a, b) => s(a).count - s(b).count || byName(a, b));
    case 'last-worn': return arr.sort((a, b) => String(s(a).lastWorn || '').localeCompare(String(s(b).lastWorn || '')) || byName(a, b));
    case 'price': return arr.sort((a, b) => (b.pricePaid ?? -1) - (a.pricePaid ?? -1) || byName(a, b));
    default: return arr.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)) || byName(a, b));
  }
}
