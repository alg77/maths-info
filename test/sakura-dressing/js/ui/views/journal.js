// Journal de style : galerie des looks, filtres, comparaison côte à côte.

import { h, clear, fmtDate, plural } from '../../core/dom.js';
import { icon } from '../../core/icons.js';
import { looks as lookRepo, items as itemRepo, outfits as outfitRepo, photos as photoRepo } from '../../data/repo.js';
import { seasonOf, lookColors } from '../../domain/look.js';
import { SEASONS, COLORS, COMFORT, COLOR_BY_KEY } from '../../domain/schema.js';
import { fold } from '../../domain/search.js';
import { pageHead, btn, fillPhoto, objectUrl, colorDots } from '../components/ui.js';
import { navigate, queryParams } from '../../core/router.js';
import { weatherText } from './look.js';

const state = { season: '', color: '', item: '', fav: false, q: '', order: 'desc' };
const COMFORT_LABEL = Object.fromEntries(COMFORT.map((c) => [c.key, c.label]));

export function lookCard(l, { outfitsById, onPick, picked } = {}) {
  const ph = h('div.ph', h('div.swatch-ph.light', h('span', fmtDate(l.date, { day: 'numeric', month: 'short' }))));
  const cover = l.coverPhotoId || l.photoIds[0];
  if (cover) fillPhoto(ph, cover, { alt: '' });
  else if (l.outfitId && outfitsById?.get(l.outfitId)?.previewPhotoId) fillPhoto(ph, outfitsById.get(l.outfitId).previewPhotoId);
  const attrs = onPick
    ? { type: 'button', onclick: () => onPick(l), class: picked ? 'picked' : '' }
    : { href: `#/looks/${encodeURIComponent(l.id)}` };
  return h(onPick ? 'button.item-card.look-card' : 'a.item-card.look-card', attrs,
    ph,
    l.favorite ? h('span.fav', { html: icon('heartFill') }) : null,
    l.photoIds.length > 1 ? h('span.badge-status', h('span.badge', `${l.photoIds.length} photos`)) : null,
    h('div.body', h('div.name', fmtDate(l.date, { weekday: 'short', day: 'numeric', month: 'short' })),
      h('div.meta', [l.rating ? '★'.repeat(l.rating) : null, plural(l.itemIds.length, 'pièce')].filter(Boolean).join(' · '))));
}

async function comparePanel(a, b, itemsById) {
  const col = async (l) => {
    const recs = await photoRepo.forOwner(l.id);
    const cover = recs.find((r) => r.id === (l.coverPhotoId || l.photoIds[0]));
    return h('div.compare-col',
      h('div.compare-ph', cover ? h('img', { src: objectUrl(cover.blob || cover.thumb), alt: '' }) : h('div.swatch-ph.light', h('span', 'Sans photo'))),
      h('h3', fmtDate(l.date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })),
      l.rating ? h('div', '★'.repeat(l.rating)) : null,
      l.weather ? h('div.small.muted', weatherText(l.weather)) : null,
      l.comfortOut !== null ? h('div.small', `Extérieur : ${COMFORT_LABEL[l.comfortOut]}`) : null,
      l.comfortIn !== null ? h('div.small', `Intérieur : ${COMFORT_LABEL[l.comfortIn]}`) : null,
      h('ul.small', { style: { paddingLeft: '18px' } }, l.itemIds.map((i) => itemsById.get(i)).filter(Boolean).map((it) => h('li', it.name)), l.extras.map((x) => h('li', x))),
      h('a.small', { href: `#/looks/${encodeURIComponent(l.id)}` }, 'Ouvrir le look'));
  };
  const common = a.itemIds.filter((i) => b.itemIds.includes(i)).map((i) => itemsById.get(i)?.name).filter(Boolean);
  return h('section.card.compare',
    h('div.section-head', h('h2', 'Comparaison'), h('span.small.muted', common.length ? `En commun : ${common.join(', ')}` : 'Aucune pièce en commun')),
    h('div.compare-grid', await col(a), await col(b)));
}

export async function journalView() {
  const q = queryParams();
  const [all, items, outfits] = await Promise.all([lookRepo.list(), itemRepo.list(), outfitRepo.list()]);
  const itemsById = new Map(items.map((i) => [i.id, i]));
  const outfitsById = new Map(outfits.map((o) => [o.id, o]));
  let compare = q.get('compare') ? [q.get('compare')] : null;
  if (q.get('item')) state.item = q.get('item');

  const grid = h('div.grid-items');
  const comparePlace = h('div');
  const countEl = h('span.muted.small');

  const filtered = () => {
    const terms = fold(state.q).split(/\s+/).filter(Boolean);
    return all.filter((l) => {
      if (state.fav && !l.favorite) return false;
      if (state.season && seasonOf(l.date) !== state.season) return false;
      if (state.item && !l.itemIds.includes(state.item)) return false;
      if (state.color && !lookColors(l, itemsById).includes(state.color)) return false;
      if (terms.length) {
        const hay = fold([l.comment, ...l.extras, ...l.itemIds.map((i) => itemsById.get(i)?.name || ''), outfitsById.get(l.outfitId)?.name || '', fmtDate(l.date)].join(' '));
        if (!terms.every((t) => hay.includes(t))) return false;
      }
      return true;
    }).sort((a, b) => (state.order === 'desc' ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date)) || String(b.createdAt).localeCompare(String(a.createdAt)));
  };

  const render = async () => {
    const list = filtered();
    countEl.textContent = plural(list.length, 'look');
    clear(grid);
    clear(comparePlace);
    if (compare) {
      comparePlace.append(h('div.notice.small', { style: { marginBottom: '12px' } },
        compare.length < 2 ? `Choisis ${compare.length ? 'un second look' : 'deux looks'} à comparer.` : '',
        ' ', btn('Arrêter la comparaison', () => { compare = null; render(); }, { small: true, variant: 'ghost' })));
      if (compare.length === 2) {
        const [a, b] = compare.map((cid) => all.find((l) => l.id === cid));
        if (a && b) comparePlace.append(await comparePanel(a, b, itemsById));
      }
    }
    if (!list.length) {
      grid.append(h('div.empty', { style: { gridColumn: '1 / -1' } },
        all.length ? h('p', 'Aucun look ne correspond aux filtres.') : [h('h2', 'Ton journal est vide'), h('p', 'Enregistre ton premier OOTD : une ou plusieurs photos et les pièces portées.')]));
      return;
    }
    const onPick = compare ? (l) => {
      if (compare.includes(l.id)) compare = compare.filter((x) => x !== l.id);
      else compare = [...compare, l.id].slice(-2);
      render();
    } : null;
    grid.append(...list.map((l) => lookCard(l, { outfitsById, onPick, picked: compare?.includes(l.id) })));
  };

  const sel = (label, key, options) => {
    const s = h('select.select', { 'aria-label': label, class: state[key] ? 'on' : '' }, h('option', { value: '' }, label), options.map((o) => h('option', { value: o.key }, o.label)));
    s.value = state[key];
    s.addEventListener('change', () => { state[key] = s.value; s.classList.toggle('on', !!s.value); render(); });
    return s;
  };
  const order = h('select.select', { 'aria-label': 'Ordre' }, h('option', { value: 'desc' }, 'Plus récents'), h('option', { value: 'asc' }, 'Plus anciens'));
  order.value = state.order;
  order.addEventListener('change', () => { state.order = order.value; render(); });
  const fav = h('button.chip', { type: 'button', class: state.fav ? 'on' : '' }, '♥ Favoris');
  fav.addEventListener('click', () => { state.fav = !state.fav; fav.classList.toggle('on', state.fav); render(); });
  const cmp = h('button.chip', { type: 'button' }, 'Comparer deux looks');
  cmp.addEventListener('click', () => { compare = compare ? null : []; render(); });
  const search = h('input.input', { type: 'search', value: state.q, placeholder: 'Rechercher (pièce, commentaire, date…)', 'aria-label': 'Rechercher un look' });
  search.addEventListener('input', () => { state.q = search.value; render(); });
  const usedItems = items.filter((it) => all.some((l) => l.itemIds.includes(it.id))).sort((a, b) => a.name.localeCompare(b.name, 'fr'));
  const usedColors = COLORS.filter((c) => all.some((l) => lookColors(l, itemsById).includes(c.key)));

  await render();
  return h('div.view',
    pageHead('Journal de style', countEl,
      btn('Calendrier', () => navigate('/calendrier'), { small: true, iconName: 'calendar' }),
      btn('Mon look du jour', () => navigate('/looks/nouveau'), { small: true, variant: 'primary', iconName: 'camera' })),
    h('div', { style: { marginBottom: '10px' } }, search),
    h('div.filters', order, sel('Saison', 'season', SEASONS), sel('Couleur', 'color', usedColors), sel('Vêtement', 'item', usedItems.map((i) => ({ key: i.id, label: i.name }))), fav, cmp),
    comparePlace,
    grid);
}
