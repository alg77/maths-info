// Wishlist simple (lot 1) : envies d'achat hors dressing.
// L'analyse des doublons, la simulation et les paniers arrivent au lot 4.

import { h, clear, fmtPrice, fmtDate, plural } from '../../core/dom.js';
import { icon } from '../../core/icons.js';
import { wishlist as wishRepo, ValidationError } from '../../data/repo.js';
import { CATEGORIES, WISH_PRIORITIES, WISH_STATUSES, PRIORITY_BY_KEY, CATEGORY_BY_KEY, labelOf } from '../../domain/schema.js';
import { normalizeWish, validateWish } from '../../domain/wish.js';
import { todayIso, compositionToString } from '../../domain/item.js';
import { pageHead, btn, toast, toastError, confirmDialog, sheet, fillPhoto, swatchPlaceholder } from '../components/ui.js';
import { photoManager, loadPhotoState, persistPhotos } from './item-form.js';
import { navigate } from '../../core/router.js';

let statusFilter = 'envie';

function wishCard(w) {
  const ph = h('div.ph', swatchPlaceholder({ name: w.name, colors: { primary: [] } }));
  if (w.photoIds[0]) fillPhoto(ph, w.photoIds[0], { alt: w.name });
  const target = w.convertedItemId ? `#/vetement/${encodeURIComponent(w.convertedItemId)}` : `#/envies/${encodeURIComponent(w.id)}`;
  return h('a.item-card', { href: target },
    ph,
    w.priority ? h('span.badge-status', h('span.badge.accent', labelOf(PRIORITY_BY_KEY, w.priority))) : null,
    h('div.body',
      h('div.name', w.name),
      h('div.meta', [w.price !== null ? fmtPrice(w.price) : 'Prix ?', w.brand].filter(Boolean).join(' · '))));
}

export async function wishlistView() {
  const all = await wishRepo.list();
  const grid = h('div.grid-items');
  const totalEl = h('span.muted.small');
  const render = () => {
    const list = all.filter((w) => w.status === statusFilter)
      .sort((a, b) => String(b.addedAt).localeCompare(String(a.addedAt)) || a.name.localeCompare(b.name, 'fr'));
    const total = list.reduce((s, w) => s + (w.price || 0), 0);
    const unpriced = list.filter((w) => w.price === null).length;
    totalEl.textContent = `${plural(list.length, 'article')} · ${fmtPrice(total)}${unpriced ? ` (+ ${unpriced} sans prix)` : ''}`;
    clear(grid);
    if (!list.length) grid.append(h('div.empty', { style: { gridColumn: '1 / -1' } }, h('p', 'Aucun article ici.')));
    else grid.append(...list.map(wishCard));
  };
  const tabs = h('div.chips', { style: { marginBottom: '14px' } }, WISH_STATUSES.map((s) => {
    const c = h('button.chip', { type: 'button', class: s.key === statusFilter ? 'on' : '' }, s.label);
    c.addEventListener('click', () => { statusFilter = s.key; [...tabs.children].forEach((x) => x.classList.toggle('on', x === c)); render(); });
    return c;
  }));
  render();
  return h('div.view',
    pageHead('Mes envies', totalEl, btn('Ajouter une envie', () => navigate('/envies/ajouter'), { variant: 'primary', iconName: 'plus', small: true })),
    h('p.small.muted', { style: { marginTop: '-8px' } }, 'Les articles restent hors du dressing tant qu\'ils ne sont pas achetés. Analyse des doublons et simulation de tenues : lot 4.'),
    tabs, grid);
}

function input(state, key, attrs = {}) {
  const el = h('input.input', { type: 'text', value: state[key] ?? '', ...attrs });
  el.addEventListener('input', () => { state[key] = el.value; });
  return el;
}
function select(state, key, options) {
  const el = h('select.input', h('option', { value: '' }, '—'), options.map((o) => h('option', { value: o.key }, o.label)));
  el.value = state[key] ?? '';
  el.addEventListener('change', () => { state[key] = el.value || null; });
  return el;
}
const field = (label, control) => h('div.field', h('label', label), control);

async function askPurchase(w) {
  return sheet((close) => {
    const price = h('input.input', { type: 'text', inputmode: 'decimal', value: w.price ?? '', placeholder: 'Prix réellement payé' });
    const date = h('input.input', { type: 'date', value: todayIso() });
    return [h('h2', 'Article acheté'),
      h('p.muted.small', 'Une fiche est créée dans le dressing (avec les photos de l\'envie). L\'envie reste visible dans l\'onglet « Acheté ».'),
      field('Prix payé (€)', price), field("Date d'achat", date),
      h('div.btn-row', { style: { justifyContent: 'flex-end' } },
        btn('Annuler', () => close(null)),
        btn('Ajouter au dressing', () => close({ pricePaid: price.value, purchaseDate: date.value || null }), { variant: 'primary' }))];
  });
}

export async function wishFormView({ id } = {}) {
  const existing = id ? await wishRepo.get(id) : null;
  if (id && !existing) return h('div.view.empty', h('h2', 'Article introuvable'));
  const state = structuredClone(existing || normalizeWish({}));
  state.compositionText = compositionToString(state.composition);
  const photoState = await loadPhotoState({ id: state.id, photoIds: state.photoIds, coverPhotoId: state.photoIds[0] });
  const errorsBox = h('div');

  const form = h('form', { novalidate: true },
    errorsBox,
    h('section.card',
      field('Nom *', input(state, 'name', { placeholder: 'ex. Othello écru' })),
      h('div.row2', field('Marque', input(state, 'brand')), field('Taille souhaitée', input(state, 'size'))),
      h('div.row2', field('Catégorie', select(state, 'category', CATEGORIES)), field('Couleur', input(state, 'colorName'))),
      h('div.row2', field('Prix (€)', input(state, 'price', { inputmode: 'decimal' })), field('Priorité', select(state, 'priority', WISH_PRIORITIES))),
      field('Composition', input(state, 'compositionText', { placeholder: 'ex. 70 % laine, 30 % alpaga' })),
      field('Lien', input(state, 'url', { type: 'url', inputmode: 'url', placeholder: 'https://…' })),
      field('Disponibilité connue', input(state, 'availability', { placeholder: 'ex. rupture en S, réassort annoncé' })),
      field("Raison de l'envie", h('textarea.input', { value: state.reason, oninput: (e) => { state.reason = e.target.value; } })),
      field('Alternatives envisagées', h('textarea.input', { value: state.alternatives, oninput: (e) => { state.alternatives = e.target.value; } })),
      field('Notes', h('textarea.input', { value: state.notes, oninput: (e) => { state.notes = e.target.value; } })),
      existing ? field('Statut', select(state, 'status', WISH_STATUSES)) : null),
    h('section.card', h('h3', { style: { marginBottom: '10px' } }, 'Photos'), photoManager(photoState)),
    h('div.form-actions',
      existing ? btn('Supprimer', async () => {
        if (await confirmDialog('Supprimer cet article ?', `« ${existing.name} » sera retiré de la wishlist.`, { ok: 'Supprimer', danger: true })) {
          await wishRepo.remove(existing.id); toast('Article supprimé.'); navigate('/envies', { replace: true });
        }
      }, { variant: 'danger', iconName: 'trash' }) : null,
      btn('Annuler', () => navigate('/envies', { replace: true })),
      btn('Enregistrer', null, { variant: 'primary', type: 'submit', iconName: 'check' })));

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    clear(errorsBox);
    const candidate = normalizeWish({ ...state, composition: state.compositionText });
    const errors = validateWish(candidate);
    if (errors.length) { errorsBox.append(h('div.errors', errors.join('\n'))); return; }
    try {
      const ph = await persistPhotos('wishlist', candidate.id, photoState);
      await wishRepo.save({ ...candidate, photoIds: ph.coverPhotoId ? [ph.coverPhotoId, ...ph.photoIds.filter((x) => x !== ph.coverPhotoId)] : ph.photoIds });
      toast('Envie enregistrée.');
      navigate('/envies', { replace: true });
    } catch (err) {
      if (err instanceof ValidationError) errorsBox.append(h('div.errors', err.message)); else toastError(err);
    }
  });

  const head = pageHead(existing ? existing.name : 'Nouvelle envie',
    existing ? `Ajoutée le ${fmtDate(existing.addedAt)}${existing.category ? ' · ' + labelOf(CATEGORY_BY_KEY, existing.category) : ''}` : null,
    existing && existing.status === 'envie' ? btn('Acheté !', async () => {
      const r = await askPurchase(existing);
      if (!r) return;
      try {
        const item = await wishRepo.convertToItem(existing.id, r);
        toast('Ajouté au dressing.');
        navigate(`/vetement/${encodeURIComponent(item.id)}/modifier`, { replace: true });
      } catch (err) { toastError(err); }
    }, { variant: 'primary', iconName: 'cart', small: true }) : null);
  return h('div.view', head, form);
}
