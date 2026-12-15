// Petits utilitaires DOM sans dépendance.
export function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else if (k === 'html') el.innerHTML = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const c of children.flat(Infinity)) { if (c == null || c === false) continue; el.append(c.nodeType ? c : document.createTextNode(String(c))); }
  return el;
}
export function svg(tag, attrs = {}, ...children) {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs || {})) { if (v == null) continue; if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v); else el.setAttribute(k, v); }
  for (const c of children.flat()) if (c != null) el.append(c.nodeType ? c : document.createTextNode(String(c)));
  return el;
}
export const $ = (s, r = document) => r.querySelector(s);

let modalStack = [];
export function openModal(content, { title, cls = '', onClose, closable = true, wide } = {}) {
  const overlay = h('div', { class: 'overlay', role: 'dialog', 'aria-modal': 'true' });
  const box = h('div', { class: 'modal ' + cls, style: wide ? { width: 'min(1250px, 100%)' } : null });
  if (title) box.append(h('h2', {}, title));
  const close = () => { overlay.remove(); modalStack = modalStack.filter(m => m !== api); onClose && onClose(); };
  if (closable) box.append(h('button', { class: 'close small', 'aria-label': 'Fermer', onclick: close }, '✕'));
  box.append(content);
  overlay.append(box);
  document.body.append(overlay);
  const api = { close, el: box, overlay, closable };
  modalStack.push(api);
  setTimeout(() => { const f = box.querySelector('input,button:not(.close)'); f && f.focus({ preventScroll: true }); }, 30);
  return api;
}
export function topModal() { return modalStack[modalStack.length - 1]; }
export function anyModal() { return modalStack.length > 0; }
export function closeTopModal() { const m = topModal(); if (m && m.closable) { m.close(); return true; } return false; }

export function toast(msg, ms = 2600) {
  const t = h('div', { class: 'toast', role: 'status' }, msg);
  document.body.append(t);
  setTimeout(() => { t.style.opacity = '0'; setTimeout(() => t.remove(), 450); }, ms);
}

export function download(name, text, type = 'text/plain') {
  const blob = new Blob([text], { type: type + ';charset=utf-8' });
  const a = h('a', { href: URL.createObjectURL(blob), download: name });
  document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}

export function frac(n, d) {
  return h('span', { class: 'math', style: { display: 'inline-flex', flexDirection: 'column', alignItems: 'center', verticalAlign: 'middle', lineHeight: '1.05', margin: '0 .15em' } },
    h('span', { style: { borderBottom: '2px solid currentColor', padding: '0 .2em' } }, String(n)), h('span', {}, String(d)));
}
// Rendu d'une chaîne contenant des fractions a/b
export function mathText(s) {
  const out = h('span', { class: 'math' });
  String(s).split(/(\d+\/\d+)/).forEach(part => { const m = part.match(/^(\d+)\/(\d+)$/); out.append(m ? frac(m[1], m[2]) : part); });
  return out;
}

// Glisser-déposer tactile/souris avec alternative par sélection (toucher puis toucher la zone)
export function draggable(el, { onDrop, zones }) {
  let ghost = null, id = null, sx = 0, sy = 0, moved = false;
  el.style.touchAction = 'none';
  el.addEventListener('pointerdown', (e) => { id = e.pointerId; sx = e.clientX; sy = e.clientY; moved = false; el.setPointerCapture(id); });
  el.addEventListener('pointermove', (e) => {
    if (e.pointerId !== id) return;
    if (!moved && Math.hypot(e.clientX - sx, e.clientY - sy) > 8) { moved = true; ghost = el.cloneNode(true); Object.assign(ghost.style, { position: 'fixed', pointerEvents: 'none', zIndex: 100, opacity: .85, transform: 'scale(1.05)' }); document.body.append(ghost); }
    if (ghost) { ghost.style.left = e.clientX - 30 + 'px'; ghost.style.top = e.clientY - 20 + 'px'; }
  });
  const end = (e, cancel) => {
    if (e.pointerId !== id) return; id = null;
    if (ghost) { ghost.remove(); ghost = null; if (!cancel) { const z = (zones() || []).find(z => { const r = z.getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; }); if (z) onDrop(z); } }
  };
  el.addEventListener('pointerup', (e) => end(e, false));
  el.addEventListener('pointercancel', (e) => end(e, true));
  return { wasDragged: () => moved };
}

// Confirmation intégrée à la page (confirm() est bloqué dans certains cadres d'intégration)
export function confirmModal(message, onYes, { yes = 'Oui', no = 'Annuler' } = {}) {
  const m = openModal(h('div', {}, h('p', {}, message), h('div', { class: 'row' }, h('button', { class: 'red', onclick: () => { m.close(); onYes(); } }, yes), h('button', { class: 'secondary', onclick: () => m.close() }, no))), { title: 'Confirmation' });
}
