// Looks / OOTD : fiche et formulaire.

import { h, clear, fmtDate, fmtDayShort } from '../../core/dom.js';
import { icon } from '../../core/icons.js';
import { looks as lookRepo, items as itemRepo, outfits as outfitRepo, photos as photoRepo, settings, ValidationError } from '../../data/repo.js';
import { normalizeLook, validateLook } from '../../domain/look.js';
import { itemIdsOf } from '../../domain/outfit.js';
import { todayIso } from '../../domain/item.js';
import { LOOK_PHOTO_KINDS, COMFORT } from '../../domain/schema.js';
import { WMO } from '../../services/weather.js';
import { pageHead, btn, iconBtn, toast, toastError, confirmDialog, objectUrl, lightbox, itemCard, fillPhoto } from '../components/ui.js';
import { photoManager, loadPhotoState, persistPhotos } from './item-form.js';
import { pickItems } from '../components/item-picker.js';
import { navigate, queryParams } from '../../core/router.js';

const KIND_LABEL = Object.fromEntries(LOOK_PHOTO_KINDS.map((k) => [k.key, k.label]));
const COMFORT_LABEL = Object.fromEntries(COMFORT.map((c) => [c.key, c.label]));

function scale(state, key, options, { allowNull = true } = {}) {
  const wrap = h('div.chips');
  const render = () => {
    clear(wrap);
    options.forEach((o) => wrap.append(h('button.chip', {
      type: 'button', class: state[key] === o.key ? 'on' : '',
      onclick: () => { state[key] = allowNull && state[key] === o.key ? null : o.key; render(); },
    }, o.label)));
  };
  render();
  return wrap;
}

async function weatherSnapshot(date) {
  if (date !== todayIso()) return null;
  const cache = await settings.get('weatherCache');
  const t = cache?.forecast?.today;
  if (!t || t.date !== date) return null;
  return { min: t.min, max: t.max, feelsMin: t.feelsMin, feelsMax: t.feelsMax, code: t.code, rainProb: t.rainProb };
}

export const weatherText = (w) => (w ? `${(WMO[w.code] || ['', ''])[1]} ${Math.round(w.min)}° / ${Math.round(w.max)}° (ressenti ${Math.round(w.feelsMin)}° à ${Math.round(w.feelsMax)}°)` : '');

/* ---------- Formulaire ---------- */
export async function lookFormView({ id } = {}) {
  const q = queryParams();
  const existing = id ? await lookRepo.get(id) : null;
  if (id && !existing) return h('div.view.empty', h('h2', 'Look introuvable'));
  const [allItems, allOutfits] = await Promise.all([itemRepo.list(), outfitRepo.list()]);
  const itemsById = new Map(allItems.map((i) => [i.id, i]));
  const state = structuredClone(existing || normalizeLook({ date: q.get('date') || todayIso(), outfitId: q.get('outfit') || null }));
  if (!existing && state.outfitId) {
    const o = allOutfits.find((x) => x.id === state.outfitId);
    if (o) state.itemIds = itemIdsOf(o).filter((i) => itemsById.has(i));
  }
  const photoState = await loadPhotoState({ id: state.id, photoIds: state.photoIds, coverPhotoId: state.coverPhotoId });
  const errorsBox = h('div');

  const piecesWrap = h('div');
  const renderPieces = () => {
    clear(piecesWrap);
    const chips = h('div.chips', state.itemIds.map((iid) => {
      const it = itemsById.get(iid);
      return h('span.chip.on', it ? it.name : 'Pièce supprimée',
        h('button', { type: 'button', class: 'chip-x', 'aria-label': 'Retirer', onclick: () => { state.itemIds = state.itemIds.filter((x) => x !== iid); renderPieces(); } }, '×'));
    }));
    piecesWrap.append(state.itemIds.length ? chips : h('p.small.muted', 'Aucune pièce : ajoute celles que tu portes pour suivre les ports.'),
      h('div.btn-row', { style: { marginTop: '8px' } },
        btn('Choisir les pièces…', async () => {
          const r = await pickItems({ selected: state.itemIds });
          if (r) { state.itemIds = r; renderPieces(); }
        }, { small: true, iconName: 'hanger' })));
  };
  renderPieces();

  const outfitSel = h('select.input', h('option', { value: '' }, '— Aucune —'),
    allOutfits.sort((a, b) => a.name.localeCompare(b.name, 'fr')).map((o) => h('option', { value: o.id }, o.name || 'Sans nom')));
  outfitSel.value = state.outfitId || '';
  outfitSel.addEventListener('change', () => {
    state.outfitId = outfitSel.value || null;
    const o = allOutfits.find((x) => x.id === state.outfitId);
    if (o) {
      const ids = itemIdsOf(o).filter((i) => itemsById.has(i));
      state.itemIds = [...new Set([...state.itemIds, ...ids])];
      renderPieces();
    }
  });

  const extras = h('input.input', { type: 'text', value: state.extras.join(', '), placeholder: 'ex. broche panda roux, collier perle (séparer par des virgules)' });
  extras.addEventListener('input', () => { state.extras = extras.value.split(',').map((s) => s.trim()).filter(Boolean); });
  const date = h('input.input', { type: 'date', value: state.date, max: todayIso() });
  date.addEventListener('input', () => { state.date = date.value || todayIso(); });
  const comment = h('textarea.input', { value: state.comment, placeholder: 'Ressenti, compliments reçus, à retenter…' });
  comment.addEventListener('input', () => { state.comment = comment.value; });

  const form = h('form', { novalidate: true },
    errorsBox,
    h('section.card',
      h('div.row2',
        h('div.field', h('label', 'Date'), date),
        h('div.field', h('label', 'Tenue composée (facultatif)'), outfitSel)),
      h('div.field', h('div.label', 'Photos du look'), h('div.hint', 'Plusieurs vues d\'une même tenue (avec ou sans manteau, détails) : un seul port compté.'),
        photoManager(photoState, { kinds: LOOK_PHOTO_KINDS, defaultKind: 'ensemble' }))),
    h('section.card',
      h('h3', { style: { marginBottom: '8px' } }, 'Pièces portées'), piecesWrap,
      h('div.field', { style: { marginTop: '12px' } }, h('label', 'Pièces hors dressing'), extras)),
    h('section.card',
      h('div.field', h('div.label', 'Ma note'), scale(state, 'rating', [1, 2, 3, 4, 5].map((n) => ({ key: n, label: '★'.repeat(n) })))),
      h('div.field', h('div.label', 'Confort à l\'extérieur'), scale(state, 'comfortOut', COMFORT)),
      h('div.field', h('div.label', 'Confort à l\'intérieur'), scale(state, 'comfortIn', COMFORT)),
      h('label.check', h('input', { type: 'checkbox', checked: state.favorite, onchange: (e) => { state.favorite = e.target.checked; } }), 'Look favori'),
      h('div.field', h('label', 'Commentaire'), comment)),
    h('div.form-actions',
      existing ? btn('Supprimer', async () => {
        if (!(await confirmDialog('Supprimer ce look ?', 'Ses photos et les ports qu\'il a ajoutés seront retirés.', { ok: 'Supprimer', danger: true }))) return;
        await lookRepo.remove(existing.id); toast('Look supprimé.'); navigate('/journal', { replace: true });
      }, { variant: 'danger', iconName: 'trash' }) : null,
      btn('Annuler', () => (history.length > 1 ? history.back() : navigate('/journal'))),
      btn('Enregistrer', null, { type: 'submit', variant: 'primary', iconName: 'check' })));

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    clear(errorsBox);
    const candidate = normalizeLook({ ...state, photoIds: photoState.entries.map((p) => p.id) });
    const errors = validateLook(candidate);
    if (errors.length) { errorsBox.append(h('div.errors', errors.join('\n'))); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    try {
      const ph = await persistPhotos('look', candidate.id, photoState);
      if (!candidate.weather) candidate.weather = await weatherSnapshot(candidate.date);
      const saved = await lookRepo.save({ ...candidate, ...ph });
      toast(existing ? 'Look mis à jour.' : `Look du ${fmtDate(saved.date)} enregistré.`);
      navigate(`/looks/${encodeURIComponent(saved.id)}`, { replace: true });
    } catch (err) {
      if (err instanceof ValidationError) errorsBox.append(h('div.errors', err.message)); else toastError(err);
    }
  });

  return h('div.view', pageHead(existing ? 'Modifier le look' : 'Mon look du jour', existing ? fmtDayShort(existing.date) : 'OOTD : photos, pièces portées et ressenti'), form);
}

/* ---------- Fiche ---------- */
export async function lookDetailView({ id }) {
  const look = await lookRepo.get(id);
  if (!look) return h('div.view.empty', h('h2', 'Look introuvable'), h('a', { href: '#/journal' }, 'Retour au journal'));
  const [allItems, outfit, recs] = await Promise.all([itemRepo.list(), look.outfitId ? outfitRepo.get(look.outfitId) : null, photoRepo.forOwner(look.id)]);
  const itemsById = new Map(allItems.map((i) => [i.id, i]));
  const photos = look.photoIds.map((pid) => recs.find((r) => r.id === pid)).filter(Boolean);

  const gallery = h('div.look-gallery', photos.map((p) => {
    const url = objectUrl(p.blob || p.thumb);
    return h('figure', h('button', { type: 'button', onclick: () => lightbox(url), 'aria-label': 'Agrandir' }, h('img', { src: url, alt: KIND_LABEL[p.kind] || '' })),
      h('figcaption.small.muted', KIND_LABEL[p.kind] || ''));
  }));

  const favBtn = iconBtn(look.favorite ? 'heartFill' : 'heart', 'Favori', async () => {
    await lookRepo.save({ ...look, favorite: !look.favorite });
    lookDetailView({ id }).then((v) => document.querySelector('.view')?.replaceWith(v));
  }, { class: look.favorite ? 'on' : '' });

  const info = [
    look.rating ? ['Note', '★'.repeat(look.rating)] : null,
    look.comfortOut !== null ? ['Confort extérieur', COMFORT_LABEL[look.comfortOut]] : null,
    look.comfortIn !== null ? ['Confort intérieur', COMFORT_LABEL[look.comfortIn]] : null,
    look.weather ? ['Météo', weatherText(look.weather)] : null,
    look.extras.length ? ['Hors dressing', look.extras.join(', ')] : null,
    look.comment ? ['Commentaire', look.comment] : null,
  ].filter(Boolean);

  let outfitBlock = null;
  if (outfit) {
    const ph = h('div.mini-outfit');
    if (outfit.previewPhotoId) fillPhoto(ph, outfit.previewPhotoId);
    outfitBlock = h('a.outfit-link', { href: `#/tenues/${encodeURIComponent(outfit.id)}` }, ph, h('span', 'Tenue : ', h('strong', outfit.name)));
  }

  return h('div.view',
    h('div', { style: { marginBottom: '8px' } }, iconBtn('back', 'Retour', () => (history.length > 1 ? history.back() : navigate('/journal')))),
    pageHead(`Look du ${fmtDate(look.date, { day: 'numeric', month: 'long' })}`, fmtDayShort(look.date),
      favBtn, iconBtn('edit', 'Modifier', () => navigate(`/looks/${encodeURIComponent(id)}/modifier`)),
      iconBtn('compare', 'Comparer avec un autre look', () => navigate(`/journal?compare=${encodeURIComponent(id)}`))),
    photos.length ? gallery : h('p.muted', 'Pas de photo pour ce look.'),
    outfitBlock,
    info.length ? h('section.card', { style: { marginTop: '16px' } }, h('dl.kv', info.flatMap(([k, v]) => [h('dt', k), h('dd', { style: { whiteSpace: 'pre-line' } }, v)]))) : null,
    h('section.section', h('div.section-head', h('h2', 'Pièces portées'), h('span.small.muted', look.itemIds.length ? `${look.itemIds.length} port(s) comptés ce jour` : '')),
      look.itemIds.length ? h('div.scroller', look.itemIds.map((i) => itemsById.get(i)).filter(Boolean).map((it) => itemCard(it))) : h('p.small.muted', 'Aucune pièce associée.')));
}
