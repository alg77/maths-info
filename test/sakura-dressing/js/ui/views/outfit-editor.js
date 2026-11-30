// Atelier de tenues : planche sur mannequin ou flat lay.
// Glisser, redimensionner (poignée ou pincement), pivoter, calques, remplacer, dupliquer.
// Enregistrement automatique (avec aperçu) quelques instants après chaque modification.

import { h, clear, append, fmtDate } from '../../core/dom.js';
import { icon } from '../../core/icons.js';
import { items as itemRepo, outfits as outfitRepo, photos as photoRepo, settings, days as dayRepo } from '../../data/repo.js';
import {
  BOARD_W, BOARD_H, normalizeOutfit, normalizePiece, defaultRect, zForCategory, layerOf, LAYER_LABEL,
  reorder, duplicateOutfit, itemIdsOf, autoName, suggestAccessories, sortedPieces,
} from '../../domain/outfit.js';
import { LAYERS, CATEGORY_BY_KEY } from '../../domain/schema.js';
import { isAvailable, todayIso } from '../../domain/item.js';
import { fold } from '../../domain/search.js';
import { slugPart } from '../../domain/naming.js';
import { processImage } from '../../services/images.js';
import { mannequinSvg, SKINS, HAIR_COLORS, HAIR_STYLES, DEFAULT_MANNEQUIN } from '../mannequin.js';
import { renderOutfit, FLATLAY_BG, MANNEQUIN_BG } from '../outfit-render.js';
import { boardPhotoFor, boardBlob, imageAspect } from '../components/photo-source.js';
import { openCutoutEditor } from '../components/cutout-editor.js';
import {
  btn, iconBtn, toast, toastError, sheet, confirmDialog, objectUrl, swatchPlaceholder, saveBlob, pickFiles, fillPhoto,
} from '../components/ui.js';
import { navigate, queryParams } from '../../core/router.js';

const FLATLAY_COLORS = [
  { key: FLATLAY_BG, label: 'Lin' }, { key: '#FBF9F5', label: 'Blanc cassé' }, { key: '#DCE3D5', label: 'Sauge' },
  { key: '#F2DDE0', label: 'Rose poudré' }, { key: '#D9C3A8', label: 'Bois clair' }, { key: '#3B2E2A', label: 'Chocolat' },
];

export async function outfitEditorView({ id } = {}) {
  const q = queryParams();
  const existing = id ? await outfitRepo.get(id) : null;
  if (id && !existing) return h('div.view.empty', h('h2', 'Tenue introuvable'), h('a', { href: '#/tenues' }, 'Retour aux tenues'));
  const outfit = structuredClone(existing || normalizeOutfit({ mode: q.get('mode') === 'flatlay' ? 'flatlay' : 'mannequin' }));
  const allItems = await itemRepo.list();
  const itemsById = new Map(allItems.map((it) => [it.id, it]));
  let mannequin = { ...DEFAULT_MANNEQUIN, ...(await settings.get('mannequin', {})) };
  let persisted = Boolean(existing);
  let selectedId = null;
  let replacingId = null;
  let paletteFilter = '';
  let paletteQuery = '';

  /* ---------- Enregistrement automatique ---------- */
  const status = h('span.small.muted', persisted ? 'Enregistrée' : 'Ajoute une pièce pour commencer');
  let saveTimer = null;
  let saving = Promise.resolve();
  const doSave = async () => {
    if (!outfit.pieces.length && !persisted) return;
    status.textContent = 'Enregistrement…';
    try {
      if (!outfit.name.trim() || outfit.nameAuto) {
        outfit.name = autoName(itemIdsOf(outfit).map((i) => itemsById.get(i)).filter(Boolean));
        outfit.nameAuto = true;
        nameInput.value = outfit.name;
      }
      const png = await renderOutfit(outfit, { width: 400, mannequin, itemsById });
      const oldPreview = outfit.previewPhotoId;
      const prev = await photoRepo.add({ ownerType: 'outfit', ownerId: outfit.id, kind: 'apercu', blob: png, thumb: png, width: 400, height: 600 });
      outfit.previewPhotoId = prev.id;
      const saved = await outfitRepo.save(outfit);
      outfit.updatedAt = saved.updatedAt;
      if (oldPreview) await photoRepo.remove(oldPreview);
      if (!persisted) { persisted = true; history.replaceState(null, '', `#/tenues/${encodeURIComponent(outfit.id)}`); }
      status.textContent = 'Enregistrée';
    } catch (e) { status.textContent = 'Échec de l\'enregistrement'; toastError(e); }
  };
  const scheduleSave = () => {
    status.textContent = 'Modifications…';
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => { saving = saving.then(doSave); }, 900);
  };
  const flush = async () => { if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; saving = saving.then(doSave); } await saving; };

  /* ---------- Planche ---------- */
  const mq = h('div.board-mq');
  const layer = h('div.board-pieces');
  const board = h('div.board', mq, layer);
  const urlFor = new Map();
  async function pieceUrl(p) {
    if (!p.photoId) return null;
    if (urlFor.has(p.photoId)) return urlFor.get(p.photoId);
    const rec = await photoRepo.get(p.photoId);
    const b = boardBlob(rec);
    const u = b ? objectUrl(b) : null;
    urlFor.set(p.photoId, u);
    return u;
  }

  const paintBackground = () => {
    board.style.background = outfit.mode === 'flatlay' ? (outfit.background || FLATLAY_BG) : MANNEQUIN_BG;
    mq.innerHTML = outfit.mode === 'mannequin' ? mannequinSvg(mannequin) : '';
  };

  const pct = (v, total) => `${(v / total) * 100}%`;
  function placeEl(el, p) {
    if (!el) return;
    Object.assign(el.style, {
      left: pct(p.x, BOARD_W), top: pct(p.y, BOARD_H), width: pct(p.w, BOARD_W), height: pct(p.h, BOARD_H),
      transform: `rotate(${p.rot}deg) scaleX(${p.flip ? -1 : 1})`, zIndex: String(Math.round(p.z)),
    });
  }

  async function renderPieces() {
    const els = await Promise.all(sortedPieces(outfit).map(async (p) => {
      const el = h('div.piece', { dataset: { id: p.id }, class: p.id === selectedId ? 'sel' : '' });
      const url = await pieceUrl(p);
      const it = p.itemId ? itemsById.get(p.itemId) : null;
      if (url) el.append(h('img', { src: url, alt: it?.name || p.label, draggable: false }));
      else if (it) el.append(swatchPlaceholder(it));
      else el.append(h('div.piece-label', p.label || 'Pièce'));
      if (p.id === selectedId) {
        el.append(h('span.h-resize', { dataset: { handle: 'resize' }, 'aria-hidden': 'true' }),
          h('span.h-rotate', { dataset: { handle: 'rotate' }, 'aria-hidden': 'true' }));
      }
      placeEl(el, p);
      return el;
    }));
    clear(layer).append(...els);
    renderSelectionTools();
    renderLayers();
  }

  /* ---------- Interaction (souris, doigt, pincement) ---------- */
  const pointers = new Map();
  let gesture = null;
  const unitPerPx = () => BOARD_W / board.clientWidth;
  const centerPx = (p) => {
    const r = board.getBoundingClientRect();
    return { x: r.left + ((p.x + p.w / 2) / BOARD_W) * r.width, y: r.top + ((p.y + p.h / 2) / BOARD_H) * r.height };
  };
  const sel = () => outfit.pieces.find((p) => p.id === selectedId);
  const elOf = (pid) => layer.querySelector(`.piece[data-id="${CSS.escape(pid)}"]`);

  board.addEventListener('pointerdown', (e) => {
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    board.setPointerCapture(e.pointerId);
    const p0 = sel();
    if (pointers.size === 2 && p0) {
      const [a, b] = [...pointers.values()];
      gesture = { type: 'pinch', dist: Math.hypot(b.x - a.x, b.y - a.y), angle: Math.atan2(b.y - a.y, b.x - a.x), start: { ...p0 } };
      return;
    }
    const handle = e.target.closest('[data-handle]')?.dataset.handle;
    const pieceEl = e.target.closest('.piece');
    if (handle && p0) {
      const c = centerPx(p0);
      gesture = { type: handle, c, sx: e.clientX, sy: e.clientY, start: { ...p0 } };
      return;
    }
    if (pieceEl) {
      const pid = pieceEl.dataset.id;
      if (pid !== selectedId) { selectedId = pid; replacingId = null; renderPieces(); }
      const p = sel();
      gesture = { type: 'move', sx: e.clientX, sy: e.clientY, start: { ...p }, moved: false };
    } else if (selectedId) {
      selectedId = null; replacingId = null; renderPieces(); renderPalette();
    }
  });

  board.addEventListener('pointermove', (e) => {
    if (!pointers.has(e.pointerId) || !gesture) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const p = sel();
    if (!p) return;
    const s = gesture.start;
    if (gesture.type === 'move') {
      const k = unitPerPx();
      p.x = s.x + (e.clientX - gesture.sx) * k;
      p.y = s.y + (e.clientY - gesture.sy) * k;
      gesture.moved = true;
    } else if (gesture.type === 'resize' || gesture.type === 'pinch') {
      let f, dAngle = 0;
      if (gesture.type === 'pinch') {
        const [a, b] = [...pointers.values()];
        f = Math.hypot(b.x - a.x, b.y - a.y) / (gesture.dist || 1);
        dAngle = ((Math.atan2(b.y - a.y, b.x - a.x) - gesture.angle) * 180) / Math.PI;
      } else {
        const d0 = Math.hypot(gesture.sx - gesture.c.x, gesture.sy - gesture.c.y) || 1;
        f = Math.hypot(e.clientX - gesture.c.x, e.clientY - gesture.c.y) / d0;
      }
      f = Math.max(0.15, Math.min(6, f));
      const cx = s.x + s.w / 2, cy = s.y + s.h / 2;
      p.w = s.w * f; p.h = s.h * f; p.x = cx - p.w / 2; p.y = cy - p.h / 2;
      if (gesture.type === 'pinch') p.rot = s.rot + dAngle;
    } else if (gesture.type === 'rotate') {
      const a0 = Math.atan2(gesture.sy - gesture.c.y, gesture.sx - gesture.c.x);
      const a1 = Math.atan2(e.clientY - gesture.c.y, e.clientX - gesture.c.x);
      let r = s.rot + ((a1 - a0) * 180) / Math.PI;
      r = ((r + 540) % 360) - 180;
      if (Math.abs(r) < 4) r = 0; // aimantation à la verticale
      p.rot = r;
    }
    const el = elOf(p.id);
    if (el) placeEl(el, p);
  });

  const endPointer = (e) => {
    if (!pointers.has(e.pointerId)) return;
    pointers.delete(e.pointerId);
    if (gesture && (gesture.type !== 'move' || gesture.moved)) scheduleSave();
    if (pointers.size === 0 || gesture?.type === 'pinch') gesture = null;
  };
  board.addEventListener('pointerup', endPointer);
  board.addEventListener('pointercancel', endPointer);

  board.tabIndex = 0;
  board.addEventListener('keydown', (e) => {
    const p = sel();
    if (!p) return;
    const step = e.shiftKey ? 20 : 4;
    const moves = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    if (moves[e.key]) { p.x += moves[e.key][0]; p.y += moves[e.key][1]; placeEl(elOf(p.id), p); scheduleSave(); e.preventDefault(); }
    if (e.key === 'Delete' || e.key === 'Backspace') { removeSelected(); e.preventDefault(); }
  });

  /* ---------- Opérations ---------- */
  async function addItem(item) {
    const photo = await boardPhotoFor(item);
    const aspect = await imageAspect(boardBlob(photo));
    const rect = defaultRect(item.category, aspect, outfit.mode);
    if (outfit.mode === 'flatlay') {
      const n = outfit.pieces.length;
      rect.x = 40 + (n % 3) * 180; rect.y = 40 + (Math.floor(n / 3) % 4) * 210;
      const f = Math.min(170 / rect.w, 200 / rect.h);
      rect.w *= f; rect.h *= f;
    }
    const piece = normalizePiece({ ...rect, itemId: item.id, photoId: photo?.id || null, z: zForCategory(item.category) + outfit.pieces.length * 0.01 });
    outfit.pieces.push(piece);
    selectedId = piece.id;
    await renderPieces();
    renderPaletteGrid();
    board.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    scheduleSave();
  }

  async function replaceWith(item) {
    const old = outfit.pieces.find((p) => p.id === replacingId);
    if (!old) return;
    const photo = await boardPhotoFor(item);
    const aspect = await imageAspect(boardBlob(photo));
    const cx = old.x + old.w / 2, cy = old.y + old.h / 2;
    Object.assign(old, { itemId: item.id, photoId: photo?.id || null, label: '', w: old.h * aspect, h: old.h });
    old.x = cx - old.w / 2; old.y = cy - old.h / 2;
    replacingId = null;
    await renderPieces();
    renderPalette();
    scheduleSave();
    toast(`Remplacé par « ${item.name} ».`);
  }

  function removeSelected() {
    outfit.pieces = outfit.pieces.filter((p) => p.id !== selectedId);
    selectedId = null; replacingId = null;
    renderPieces(); renderPalette(); scheduleSave();
  }

  async function addFreePiece() {
    const r = await sheet((close) => {
      const label = h('input.input', { type: 'text', placeholder: 'ex. broche panda roux, ceinture marron' });
      let file = null;
      const fileInfo = h('span.small.muted', 'Aucune photo');
      return [h('h2', 'Pièce non référencée'),
        h('p.small.muted', 'Pour un élément qui n\'est pas (encore) dans ton dressing. Il n\'est pas compté dans les ports.'),
        h('div.field', h('label', 'Nom'), label),
        h('div.field', h('div.label', 'Photo (facultatif)'), h('div.btn-row', btn('Choisir une photo', async () => {
          [file] = await pickFiles({ accept: 'image/*' }); fileInfo.textContent = file ? file.name : 'Aucune photo';
        }, { small: true, iconName: 'images' }), fileInfo)),
        h('div.btn-row', { style: { justifyContent: 'flex-end' } }, btn('Annuler', () => close(null)),
          btn('Ajouter', () => close({ label: label.value.trim(), file }), { variant: 'primary' }))];
    });
    if (!r || (!r.label && !r.file)) return;
    let photoId = null, aspect = 1;
    if (r.file) {
      try {
        const pr = await processImage(r.file);
        const ph = await photoRepo.add({ ownerType: 'outfit', ownerId: outfit.id, kind: 'piece-libre', ...pr });
        photoId = ph.id; aspect = pr.width / pr.height;
      } catch (e) { toastError(e); return; }
    }
    const rect = defaultRect('accessoires', aspect, outfit.mode);
    if (!photoId) { rect.w = 150; rect.h = 60; }
    const piece = normalizePiece({ ...rect, label: r.label, photoId, z: 200 });
    outfit.pieces.push(piece);
    selectedId = piece.id;
    await renderPieces();
    scheduleSave();
  }

  /* ---------- Outils de la pièce sélectionnée ---------- */
  const selTools = h('div.sel-tools');
  function renderSelectionTools() {
    clear(selTools);
    const p = sel();
    if (!p) { selTools.append(h('span.small.muted', 'Touche une pièce pour la déplacer ; poignée ou deux doigts pour la taille et la rotation.')); return; }
    const it = p.itemId ? itemsById.get(p.itemId) : null;
    const tb = (iconName, label, fn) => {
      const b = h('button.tool', { type: 'button', title: label, onclick: fn });
      b.innerHTML = icon(iconName);
      b.append(h('span', label));
      return b;
    };
    const resize = (f) => () => { const cx = p.x + p.w / 2, cy = p.y + p.h / 2; p.w *= f; p.h *= f; p.x = cx - p.w / 2; p.y = cy - p.h / 2; placeEl(elOf(p.id), p); scheduleSave(); };
    append(selTools, [
      h('strong.small', { style: { marginRight: '6px' } }, it?.name || p.label || 'Pièce'),
      tb('up', 'Devant', () => { outfit.pieces = reorder(outfit.pieces, p.id, 'up'); renderPieces(); scheduleSave(); }),
      tb('down', 'Derrière', () => { outfit.pieces = reorder(outfit.pieces, p.id, 'down'); renderPieces(); scheduleSave(); }),
      tb('minus', 'Réduire', resize(0.9)),
      tb('plus', 'Agrandir', resize(1.1)),
      tb('flip', 'Miroir', () => { p.flip = !p.flip; placeEl(elOf(p.id), p); scheduleSave(); }),
      tb('copy', 'Dupliquer', () => { const c = normalizePiece({ ...p, id: undefined, x: p.x + 24, y: p.y + 24, z: p.z + 1 }); outfit.pieces.push(c); selectedId = c.id; renderPieces(); scheduleSave(); }),
      it ? tb('swap', 'Remplacer', () => { replacingId = p.id; paletteFilter = layerOf(it.category); renderPalette(); paletteEl.scrollIntoView({ behavior: 'smooth', block: 'start' }); }) : null,
      p.photoId && it ? tb('scissors', 'Détourer', async () => {
        if (await openCutoutEditor(p.photoId)) { urlFor.delete(p.photoId); await renderPieces(); scheduleSave(); }
      }) : null,
      tb('trash', 'Retirer', removeSelected),
    ]);
  }

  /* ---------- Couches ---------- */
  const layersEl = h('ul.list.layers');
  function renderLayers() {
    clear(layersEl);
    const ps = sortedPieces(outfit).reverse();
    if (!ps.length) { layersEl.append(h('li.small.muted', 'Aucune pièce pour le moment.')); return; }
    for (const p of ps) {
      const it = p.itemId ? itemsById.get(p.itemId) : null;
      layersEl.append(h('li', { class: p.id === selectedId ? 'on' : '', onclick: () => { selectedId = p.id; renderPieces(); } },
        h('span', it?.name || p.label || 'Pièce', it ? '' : h('span.badge', { style: { marginLeft: '6px' } }, 'hors dressing')),
        h('span.small.muted', it ? LAYER_LABEL[layerOf(it.category)] : '')));
    }
  }

  /* ---------- Palette ---------- */
  const paletteEl = h('section.palette');
  const paletteGrid = h('div.palette-grid');
  const searchInput = h('input.input', { type: 'search', placeholder: 'Chercher une pièce…', 'aria-label': 'Chercher une pièce' });
  searchInput.addEventListener('input', () => { paletteQuery = searchInput.value; renderPaletteGrid(); });
  const presentLayers = LAYERS.filter((l) => allItems.some((it) => layerOf(it.category) === l.key));
  function renderPalette() {
    clear(paletteEl);
    const p = replacingId ? outfit.pieces.find((x) => x.id === replacingId) : null;
    const title = p ? `Remplacer « ${itemsById.get(p.itemId)?.name || 'la pièce'} » par…` : 'Ajouter une pièce';
    const chips = h('div.filters',
      [{ key: '', label: 'Tout' }, { key: '__acc', label: '✦ Accessoires assortis' }, ...presentLayers].map((l) => {
        const c = h('button.chip', { type: 'button', class: paletteFilter === l.key ? 'on' : '' }, l.label);
        c.addEventListener('click', () => { paletteFilter = l.key; renderPalette(); });
        return c;
      }));
    paletteEl.append(
      h('div.section-head', h('h3', title), p ? btn('Annuler', () => { replacingId = null; renderPalette(); }, { small: true, variant: 'ghost' }) : null),
      searchInput, chips, paletteGrid,
      h('div.btn-row', { style: { marginTop: '10px' } }, btn('Pièce hors dressing…', addFreePiece, { small: true, iconName: 'plus' })));
    renderPaletteGrid();
  }

  function renderPaletteGrid() {
    clear(paletteGrid);
    const used = new Set(itemIdsOf(outfit));
    let list;
    let reasons = new Map();
    if (paletteFilter === '__acc') {
      const sug = suggestAccessories(itemIdsOf(outfit).map((i) => itemsById.get(i)).filter(Boolean), allItems.filter(isAvailable));
      list = sug.map((s) => s.item);
      reasons = new Map(sug.map((s) => [s.item.id, s.reason]));
    } else {
      list = allItems.filter((it) => !paletteFilter || layerOf(it.category) === paletteFilter);
    }
    const terms = fold(paletteQuery).split(/\s+/).filter(Boolean);
    if (terms.length) list = list.filter((it) => terms.every((t) => fold(`${it.name} ${it.brand} ${it.colorName} ${CATEGORY_BY_KEY[it.category]?.label || ''}`).includes(t)));
    list = list.filter((it) => !['vendu', 'retourne', 'archive'].includes(it.status));
    if (paletteFilter !== '__acc') list.sort((a, b) => Number(isAvailable(b)) - Number(isAvailable(a)) || a.name.localeCompare(b.name, 'fr'));
    if (!list.length) {
      paletteGrid.append(h('p.small.muted', paletteFilter === '__acc' ? 'Ajoute d\'abord des pièces, et renseigne les couleurs de tes accessoires.' : 'Aucune pièce.'));
      return;
    }
    for (const it of list.slice(0, 120)) {
      const ph = h('div.pal-ph', swatchPlaceholder(it));
      fillPhoto(ph, it.coverPhotoId || it.photoIds[0], { alt: '' });
      const card = h('button.pal-item', {
        type: 'button', class: [used.has(it.id) ? 'used' : '', isAvailable(it) ? '' : 'unavail'].join(' '),
        title: reasons.get(it.id) || it.name,
        onclick: () => (replacingId ? replaceWith(it) : addItem(it)),
      }, ph, h('span.pal-name', it.name), reasons.get(it.id) ? h('span.pal-reason', reasons.get(it.id)) : null,
        !isAvailable(it) ? h('span.badge.warn', 'indisponible') : null);
      paletteGrid.append(card);
    }
  }

  /* ---------- En-tête et actions ---------- */
  const nameInput = h('input.input.title-input', { type: 'text', value: outfit.name, placeholder: 'Nom de la tenue', 'aria-label': 'Nom de la tenue' });
  nameInput.addEventListener('input', () => { outfit.name = nameInput.value; outfit.nameAuto = !nameInput.value.trim(); scheduleSave(); });
  const favBtn = iconBtn(outfit.favorite ? 'heartFill' : 'heart', 'Favori', () => {
    outfit.favorite = !outfit.favorite;
    favBtn.innerHTML = icon(outfit.favorite ? 'heartFill' : 'heart');
    favBtn.classList.toggle('on', outfit.favorite);
    scheduleSave();
  }, { class: outfit.favorite ? 'on' : '' });

  const modeSel = h('select.select', { 'aria-label': 'Type de planche' }, h('option', { value: 'mannequin' }, 'Mannequin'), h('option', { value: 'flatlay' }, 'Flat lay'));
  modeSel.value = outfit.mode;
  modeSel.addEventListener('change', () => { outfit.mode = modeSel.value; paintBackground(); renderBgTools(); scheduleSave(); });

  const bgTools = h('div');
  function renderBgTools() {
    clear(bgTools);
    if (outfit.mode === 'flatlay') {
      bgTools.append(h('div.chips', FLATLAY_COLORS.map((c) => h('button.chip', {
        type: 'button', class: (outfit.background || FLATLAY_BG) === c.key ? 'on' : '',
        onclick: () => { outfit.background = c.key; paintBackground(); renderBgTools(); scheduleSave(); },
      }, h('span.dot', { style: { background: c.key } }), c.label))));
    } else {
      bgTools.append(btn('Personnaliser le mannequin', editMannequin, { small: true, iconName: 'settings' }));
    }
  }

  async function editMannequin() {
    const draft = { ...mannequin };
    const preview = h('div.mq-preview');
    const paint = () => { preview.innerHTML = mannequinSvg(draft); };
    const group = (label, list, key) => h('div.field', h('div.label', label), h('div.chips', list.map((o) => {
      const c = h('button.chip', { type: 'button', class: draft[key] === o.key ? 'on' : '' }, o.hex ? h('span.dot', { style: { background: o.hex } }) : null, o.label);
      c.addEventListener('click', () => { draft[key] = o.key; [...c.parentNode.children].forEach((x) => x.classList.toggle('on', x === c)); paint(); });
      return c;
    })));
    paint();
    const ok = await sheet((close) => [
      h('h2', 'Mon mannequin'), preview,
      group('Peau', SKINS, 'skin'), group('Coiffure', HAIR_STYLES, 'hair'), group('Couleur des cheveux', HAIR_COLORS, 'hairColor'),
      h('label.check', h('input', { type: 'checkbox', checked: draft.face, onchange: (e) => { draft.face = e.target.checked; paint(); } }), 'Afficher le visage'),
      h('div.btn-row', { style: { justifyContent: 'flex-end' } }, btn('Annuler', () => close(false)), btn('Enregistrer', () => close(true), { variant: 'primary' })),
    ]);
    if (!ok) return;
    mannequin = draft;
    await settings.set('mannequin', draft);
    paintBackground();
    if (persisted) scheduleSave();
  }

  async function exportPng() {
    await flush();
    try {
      const blob = await renderOutfit(outfit, { width: 1200, mannequin, itemsById, caption: outfit.name });
      const r = await saveBlob(blob, `tenue_${slugPart(outfit.name) || 'sans-nom'}.png`);
      if (r !== 'cancelled') toast('Image de la tenue prête.');
    } catch (e) { toastError(e); }
  }

  async function moreActions() {
    if (!outfit.pieces.length) { toast('Ajoute d\'abord une pièce.'); return; }
    await flush();
    const choice = await sheet((close) => [
      h('h2', outfit.name || 'Tenue'),
      h('div.action-list',
        btn('J\'ai porté cette tenue (OOTD)…', () => close('wear'), { iconName: 'camera' }),
        btn('Prévoir pour une date…', () => close('plan'), { iconName: 'calendar' }),
        btn('Créer une variante', () => close('variant'), { iconName: 'sparkle' }),
        btn('Dupliquer', () => close('dup'), { iconName: 'copy' }),
        btn('Exporter en image (PNG)', () => close('png'), { iconName: 'download' }),
        btn('Supprimer la tenue', () => close('delete'), { variant: 'danger', iconName: 'trash' })),
    ]);
    if (choice === 'wear') navigate(`/looks/nouveau?outfit=${encodeURIComponent(outfit.id)}`);
    if (choice === 'png') exportPng();
    if (choice === 'variant' || choice === 'dup') {
      const copy = duplicateOutfit(outfit, { variant: choice === 'variant' });
      // Les photos de pièces hors dressing appartiennent à la tenue : on les recopie.
      for (const p of copy.pieces) {
        if (p.photoId && !p.itemId) {
          const rec = await photoRepo.get(p.photoId);
          if (rec) { const { id: _old, ...rest } = rec; const np = await photoRepo.add({ ...rest, ownerId: copy.id }); p.photoId = np.id; }
        }
      }
      const png = await renderOutfit(copy, { width: 400, mannequin, itemsById });
      const prev = await photoRepo.add({ ownerType: 'outfit', ownerId: copy.id, kind: 'apercu', blob: png, thumb: png });
      await outfitRepo.save({ ...copy, previewPhotoId: prev.id });
      toast(choice === 'variant' ? 'Variante créée.' : 'Copie créée.');
      navigate(`/tenues/${encodeURIComponent(copy.id)}`);
    }
    if (choice === 'plan') {
      const date = await sheet((close) => {
        const input = h('input.input', { type: 'date', value: todayIso() });
        return [h('h2', 'Prévoir pour le…'), h('div.field', input),
          h('div.btn-row', { style: { justifyContent: 'flex-end' } }, btn('Annuler', () => close(null)), btn('Prévoir', () => close(input.value), { variant: 'primary' }))];
      });
      if (date) { await dayRepo.patch(date, { plannedOutfitId: outfit.id }); toast(`Prévue pour le ${fmtDate(date)}.`); }
    }
    if (choice === 'delete' && await confirmDialog('Supprimer cette tenue ?', 'Les looks déjà enregistrés sont conservés.', { ok: 'Supprimer', danger: true })) {
      clearTimeout(saveTimer);
      await outfitRepo.remove(outfit.id);
      toast('Tenue supprimée.');
      navigate('/tenues', { replace: true });
    }
  }

  /* ---------- Démarrage ---------- */
  paintBackground();
  renderBgTools();
  await renderPieces();
  renderPalette();
  if (!existing && q.get('item') && itemsById.get(q.get('item'))) await addItem(itemsById.get(q.get('item')));

  return h('div.view.outfit-editor',
    h('div.editor-head',
      iconBtn('back', 'Retour aux tenues', async () => { await flush(); navigate('/tenues'); }),
      nameInput, favBtn,
      iconBtn('download', 'Exporter en image', exportPng),
      iconBtn('more', 'Plus d\'actions', moreActions)),
    h('div.editor-grid',
      h('div.editor-board',
        board,
        selTools,
        h('div.editor-under', h('div.btn-row', modeSel, status), bgTools)),
      h('div.editor-side',
        paletteEl,
        h('section.section', h('h3', { style: { marginBottom: '6px' } }, 'Couches (du dessus vers le dessous)'), layersEl))));
}
