// Dressing : grille, recherche, filtres, tris.

import { h, clear, plural } from '../../core/dom.js';
import { icon } from '../../core/icons.js';
import { items as itemRepo, wears as wearRepo } from '../../data/repo.js';
import { CATEGORIES, COLORS, STATUSES, SEASONS } from '../../domain/schema.js';
import { filterItems, sortItems, SORTS, DEFAULT_FILTERS } from '../../domain/search.js';
import { buildWearIndex } from '../../domain/stats.js';
import { missingFields } from '../../domain/item.js';
import { itemCard, pageHead, btn } from '../components/ui.js';
import { navigate, queryParams, refresh } from '../../core/router.js';
import { bulkImportPhotos, exportDressingAction, importDressingAction } from '../actions.js';
import { sheet } from '../components/ui.js';

// État conservé pendant la session (retour depuis une fiche).
const state = { filters: { ...DEFAULT_FILTERS }, sort: 'recent' };

function selectFilter(label, key, options, onChange) {
  const sel = h('select.select', { 'aria-label': label, class: state.filters[key] ? 'on' : '' },
    h('option', { value: '' }, label),
    options.map((o) => h('option', { value: o.key }, o.label)));
  sel.value = state.filters[key];
  sel.addEventListener('change', () => { state.filters[key] = sel.value; sel.classList.toggle('on', !!sel.value); onChange(); });
  return sel;
}

function toggleChip(label, key, onChange) {
  const c = h('button.chip', { type: 'button', class: state.filters[key] ? 'on' : '', 'aria-pressed': String(!!state.filters[key]) }, label);
  c.addEventListener('click', () => {
    state.filters[key] = !state.filters[key];
    c.classList.toggle('on', state.filters[key]);
    c.setAttribute('aria-pressed', String(state.filters[key]));
    onChange();
  });
  return c;
}

export async function wardrobeView() {
  const q = queryParams();
  if ([...q.keys()].length) {
    // Raccourcis depuis l'accueil : on repart de filtres propres.
    state.filters = { ...DEFAULT_FILTERS };
    if (q.get('incomplete')) state.filters.incomplete = true;
    if (q.get('favorite')) state.filters.favorite = true;
    if (q.get('sort')) state.sort = q.get('sort');
  }
  if (q.get('import')) {
    history.replaceState(null, '', '#/dressing');
    bulkImportPhotos().then((n) => { if (n) navigate('/dressing?incomplete=1', { replace: true }); });
  }

  const [all, wears] = await Promise.all([itemRepo.list(), wearRepo.list()]);
  const idx = buildWearIndex(all, wears);

  const grid = h('div.grid-items');
  const count = h('span.muted.small');
  const render = () => {
    const list = sortItems(filterItems(all, state.filters, missingFields), state.sort, idx);
    count.textContent = plural(list.length, 'pièce');
    clear(grid);
    if (!list.length) {
      grid.append(h('div.empty', { style: { gridColumn: '1 / -1' } },
        all.length ? [h('h2', 'Aucun résultat'), h('p', 'Essaie de retirer un filtre.')]
          : [h('h2', 'Ton dressing est vide'), h('p', 'Ajoute un vêtement ou importe plusieurs photos d\'un coup.')]));
      return;
    }
    grid.append(...list.map((it) => itemCard(it, { stats: idx.get(it.id) })));
  };

  const search = h('input.input', { type: 'search', placeholder: 'Rechercher (nom, marque, couleur, matière…)', value: state.filters.q, 'aria-label': 'Rechercher' });
  let t;
  search.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => { state.filters.q = search.value; render(); }, 150); });

  const sortSel = h('select.select', { 'aria-label': 'Trier' }, SORTS.map((s) => h('option', { value: s.key }, s.label)));
  sortSel.value = state.sort;
  sortSel.addEventListener('change', () => { state.sort = sortSel.value; render(); });

  const resetBtn = btn('Réinitialiser', () => {
    state.filters = { ...DEFAULT_FILTERS }; state.sort = 'recent';
    if (location.hash.includes('?')) navigate('/dressing', { replace: true }); else refresh();
  }, { variant: 'ghost', small: true });

  const view = h('div.view',
    pageHead('Mon dressing', count,
      btn('Exporter / importer', () => sheet((close) => [
        h('h2', 'Exporter ou importer le dressing'),
        h('p.small.muted', 'Export lisible : un ZIP avec le tableau des vêtements (CSV) et les photos nommées marque_type_modèle_couleur. Il se réimporte ici ou sur un autre appareil. Pour tout sauvegarder (tenues, looks, ports), utilise la sauvegarde complète des réglages.'),
        h('div.action-list',
          btn('Exporter le dressing (ZIP)', () => { close(); exportDressingAction(); }, { variant: 'primary', iconName: 'download' }),
          btn('Importer un dressing ou un ZIP de photos', async () => { close(); await importDressingAction(); }, { iconName: 'upload' }),
          btn('Importer des photos (une fiche par photo)', async () => { close(); const n = await bulkImportPhotos(); if (n) navigate('/dressing?incomplete=1', { replace: true }); }, { iconName: 'images' })),
      ]), { iconName: 'download', small: true }),
      btn('Importer des photos', () => bulkImportPhotos().then((n) => { if (n) { state.filters = { ...DEFAULT_FILTERS, incomplete: true }; navigate('/dressing?incomplete=1', { replace: true }); } }), { iconName: 'images', small: true })),
    h('div', { style: { position: 'relative', marginBottom: '10px' } }, search),
    h('div.filters',
      sortSel,
      selectFilter('Catégorie', 'category', CATEGORIES, render),
      selectFilter('Couleur', 'color', COLORS, render),
      selectFilter('Statut', 'status', STATUSES, render),
      selectFilter('Saison', 'season', SEASONS, render),
      toggleChip('♥ Favoris', 'favorite', render),
      toggleChip('À compléter', 'incomplete', render),
      toggleChip('Vendus/archivés', 'showGone', render),
      resetBtn),
    grid,
    h('button.fab', { type: 'button', 'aria-label': 'Ajouter un vêtement', html: icon('plus'), onclick: () => navigate('/ajouter') }));
  render();
  return view;
}
