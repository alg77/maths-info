// Composants d'interface partagés.

import { h, clear } from '../../core/dom.js';
import { icon } from '../../core/icons.js';
import { photos as photoRepo } from '../../data/repo.js';
import { COLOR_BY_KEY, STATUS_BY_KEY, CATEGORY_BY_KEY, labelOf } from '../../domain/schema.js';

/* ---------- Notifications ---------- */
let toastWrap;
export function toast(message, { error = false, ms = 3200 } = {}) {
  if (!toastWrap) { toastWrap = h('div.toast-wrap', { role: 'status', 'aria-live': 'polite' }); document.body.append(toastWrap); }
  const t = h('div.toast', { class: error ? 'error' : '' }, message);
  toastWrap.append(t);
  while (toastWrap.children.length > 2) toastWrap.firstChild.remove();
  setTimeout(() => t.remove(), error ? ms * 2 : ms);
  return t;
}
export const toastError = (e) => { console.error(e); toast(e?.message || String(e), { error: true }); };

/* ---------- Feuille modale ---------- */
/** build(close) renvoie le contenu ; close(valeur) ferme et résout la promesse. */
export function sheet(build) {
  return new Promise((resolve) => {
    const dlg = h('dialog.sheet');
    let value;
    const close = (v) => { value = v; dlg.close(); };
    dlg.append(h('div.sheet-body', build(close)));
    dlg.addEventListener('close', () => { dlg.remove(); resolve(value); });
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
    document.body.append(dlg);
    dlg.showModal();
  });
}

export function confirmDialog(title, message, { ok = 'Confirmer', danger = false } = {}) {
  return sheet((close) => [
    h('h2', title),
    message ? h('p.muted', message) : null,
    h('div.btn-row', { style: { justifyContent: 'flex-end', marginTop: '18px' } },
      h('button.btn', { type: 'button', onclick: () => close(false) }, 'Annuler'),
      h('button.btn', { type: 'button', class: danger ? 'danger' : 'primary', onclick: () => close(true) }, ok)),
  ]).then(Boolean);
}

export function lightbox(url) {
  const dlg = h('dialog.lightbox', h('img', { src: url, alt: '' }));
  dlg.addEventListener('click', () => dlg.close());
  dlg.addEventListener('close', () => dlg.remove());
  document.body.append(dlg);
  dlg.showModal();
}

/* ---------- URLs d'objets pour les photos (libérées à chaque changement de page) ---------- */
const urls = new Set();
export function objectUrl(blob) {
  const u = URL.createObjectURL(blob);
  urls.add(u);
  return u;
}
export function revokeAll() { urls.forEach((u) => URL.revokeObjectURL(u)); urls.clear(); }

/** Insère la photo (miniature par défaut) dans `container` de façon asynchrone. */
export async function fillPhoto(container, photoId, { full = false, alt = '' } = {}) {
  if (!photoId) return false;
  const p = await photoRepo.get(photoId);
  const blob = p && (full ? (p.blob || p.thumb) : (p.thumb || p.blob));
  if (!blob) return false;
  clear(container).append(h('img', { src: objectUrl(blob), alt, loading: 'lazy', decoding: 'async' }));
  return true;
}

/* ---------- Pastilles de couleur et vignette sans photo ---------- */
function isLight(hex) {
  const n = parseInt(hex.slice(1), 16);
  const r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  return (r * 299 + g * 587 + b * 114) / 1000 > 170;
}

export function swatchPlaceholder(item) {
  const keys = [...(item.colors?.primary || []), ...(item.colors?.secondary || [])];
  const hexes = keys.map((k) => COLOR_BY_KEY[k]?.hex).filter(Boolean);
  const bg = hexes.length === 0 ? 'linear-gradient(135deg, #E9DED0, #D9C7B4)'
    : hexes.length === 1 ? hexes[0] : `linear-gradient(135deg, ${hexes.join(', ')})`;
  const light = hexes.length ? isLight(hexes[0]) : true;
  return h('div.swatch-ph', { class: light ? 'light' : '', style: { background: bg } },
    h('span', item.name || '?'));
}

export function colorDots(keys = []) {
  return h('span.color-dots', keys.map((k) => COLOR_BY_KEY[k]
    ? h('i', { style: { background: COLOR_BY_KEY[k].hex }, title: COLOR_BY_KEY[k].label }) : null));
}

export function statusBadge(status) {
  if (!status || status === 'disponible') return null;
  const s = STATUS_BY_KEY[status];
  return h('span.badge', { class: s?.gone ? '' : 'warn' }, s?.label || status);
}

export function itemCard(item, { stats } = {}) {
  const ph = h('div.ph', swatchPlaceholder(item));
  fillPhoto(ph, item.coverPhotoId || item.photoIds?.[0], { alt: item.name });
  const metaBits = [item.brand, labelOf(CATEGORY_BY_KEY, item.category)].filter(Boolean);
  if (stats) metaBits.push(stats.count ? `porté ${stats.count}×` : 'jamais porté');
  return h('a.item-card', { href: `#/vetement/${encodeURIComponent(item.id)}` },
    ph,
    item.favorite ? h('span.fav', { html: icon('heartFill'), title: 'Favori' }) : null,
    h('span.badge-status', statusBadge(item.status)),
    h('div.body',
      h('div.name', item.name),
      h('div.meta', metaBits.join(' · ') || ' ')));
}

/* ---------- Fichiers ---------- */
export function pickFiles({ accept = '*/*', multiple = false, capture = null } = {}) {
  return new Promise((resolve) => {
    const input = h('input', { type: 'file', accept, style: { display: 'none' } });
    if (multiple) input.multiple = true;
    if (capture) input.setAttribute('capture', capture);
    input.addEventListener('change', () => { resolve([...input.files]); input.remove(); });
    input.addEventListener('cancel', () => { resolve([]); input.remove(); });
    document.body.append(input);
    input.click();
  });
}

export async function saveBlob(blob, filename) {
  // Sur mobile, le partage permet « Enregistrer dans Fichiers » / Drive.
  const file = new File([blob], filename, { type: blob.type });
  if (navigator.canShare && navigator.canShare({ files: [file] }) && matchMedia('(pointer: coarse)').matches) {
    try { await navigator.share({ files: [file], title: filename }); return 'shared'; }
    catch (e) { if (e.name === 'AbortError') return 'cancelled'; }
  }
  const a = h('a', { href: URL.createObjectURL(blob), download: filename, style: { display: 'none' } });
  document.body.append(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
  return 'downloaded';
}

export function pageHead(title, sub, ...actions) {
  return h('header.page-head',
    h('div', h('h1', title), sub ? h('div.sub.muted', sub) : null),
    actions.length ? h('div.btn-row', actions) : null);
}

export const iconBtn = (name, label, onclick, extra = {}) =>
  h('button.icon-btn', { type: 'button', 'aria-label': label, title: label, html: icon(name), onclick, ...extra });

export const btn = (label, onclick, { variant = '', iconName = null, type = 'button', small = false } = {}) => {
  const b = h('button.btn', { type, class: [variant, small ? 'small' : ''].join(' '), onclick });
  if (iconName) b.insertAdjacentHTML('afterbegin', icon(iconName));
  b.append(label);
  return b;
};
