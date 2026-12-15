// Tableau de construction géométrique (SVG) : quadrillage ou fond blanc, points, segments,
// demi-droites, droites, compas, équerre, codage, gomme, annulation, zoom. Souris et tactile.
import { h, svg } from '../ui/dom.js';
import { intersect, dist, perpendicularFoot } from './geo.js';

const TOOLS = {
  point: { label: '• Point', hint: 'Touche un emplacement pour placer un point nommé.' },
  segment: { label: '⟋ Segment', hint: 'Touche deux points (extrémités).' },
  ray: { label: '↗ Demi-droite', hint: 'Touche l’origine puis un second point.' },
  line: { label: '↔ Droite', hint: 'Touche deux points de la droite.' },
  compass: { label: '◯ Compas', hint: 'Touche le centre, puis un point qui donne l’écartement (rayon).' },
  square: { label: '⊾ Équerre', hint: 'Touche une droite ou un segment, puis le point par lequel passe la perpendiculaire.' },
  code: { label: '〃 Codage', hint: 'Touche un segment pour ajouter un codage de longueur.' },
  erase: { label: '⌫ Gomme', hint: 'Touche un tracé ou un point placé pour l’effacer.' },
};

export function createBoard({ W = 16, H = 12, grid = true, given = {}, polygons = [], tools = ['point', 'segment', 'ray', 'line', 'compass', 'square', 'code', 'erase'], labels = [], scale = 40, saved = null, onChange }) {
  const st = saved && saved.objects ? saved : { objects: [], undo: [] };
  let tool = tools[0], pending = [], zoom = 1, hover = null, labelIdx = 0;
  const pad = 0.6;
  const root = h('div', { class: 'col' });
  const toolbar = h('div', { class: 'row', role: 'toolbar', 'aria-label': 'Instruments' });
  const labelBar = h('div', { class: 'row' });
  const hintEl = h('div', { class: 'muted' });
  const board = svg('svg', { class: 'board', 'aria-label': 'Zone de construction', width: (W + pad * 2) * scale, height: (H + pad * 2) * scale });
  const setVB = () => { const cw = (W + 2 * pad), chh = (H + 2 * pad); const vw = cw / zoom, vh = chh / zoom; const cx = (W / 2), cy = (H / 2); board.setAttribute('viewBox', `${(cx - vw / 2) * scale} ${(cy - vh / 2) * scale} ${vw * scale} ${vh * scale}`); };
  setVB();
  const L = { grid: svg('g'), fig: svg('g'), obj: svg('g'), pts: svg('g'), prev: svg('g') };
  Object.values(L).forEach(g => board.append(g));
  if (grid) { for (let x = 0; x <= W; x++) L.grid.append(svg('line', { x1: x * scale, y1: 0, x2: x * scale, y2: H * scale, stroke: '#cfe0ef', 'stroke-width': 1 })); for (let y = 0; y <= H; y++) L.grid.append(svg('line', { x1: 0, y1: y * scale, x2: W * scale, y2: y * scale, stroke: '#cfe0ef', 'stroke-width': 1 })); }
  else L.grid.append(svg('rect', { x: -pad * scale, y: -pad * scale, width: (W + 2 * pad) * scale, height: (H + 2 * pad) * scale, fill: '#fff' }));
  polygons.forEach(pg => L.fig.append(svg('polygon', { points: pg.pts.map(p => `${p.x * scale},${p.y * scale}`).join(' '), fill: pg.fill || 'rgba(128,89,171,.18)', stroke: pg.stroke || '#8059AB', 'stroke-width': 3 })));

  const givenPts = Object.entries(given).map(([label, p]) => ({ ...p, label, given: true }));
  const allPts = () => givenPts.concat(st.objects.filter(o => o.type === 'point'));
  const curves = () => st.objects.filter(o => o.type !== 'point' && o.type !== 'code');
  function snapCandidates() {
    const c = allPts().map(p => ({ x: p.x, y: p.y, k: 'pt' }));
    const cv = curves();
    for (let i = 0; i < cv.length; i++) for (let j = i + 1; j < cv.length; j++) intersect(cv[i], cv[j]).forEach(p => c.push({ ...p, k: 'x' }));
    return c;
  }
  function toUnits(ev) { const pt = board.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY; const m = board.getScreenCTM().inverse(); const q = pt.matrixTransform(m); return { x: q.x / scale, y: q.y / scale }; }
  function snap(p, coarse) {
    const R = coarse ? 0.55 : 0.35;
    let best = null, bd = R;
    for (const c of snapCandidates()) { const d = dist(c, p); if (d < bd) { bd = d; best = c; } }
    if (best) return { x: best.x, y: best.y, snapped: best.k };
    if (grid) return { x: Math.round(p.x * 2) / 2 === Math.round(p.x) ? Math.round(p.x) : Math.round(p.x), y: Math.round(p.y), snapped: 'grid' };
    return { x: p.x, y: p.y, snapped: null };
  }
  function nearestObject(p) {
    let best = null, bd = 0.4;
    for (const o of st.objects) {
      let d;
      if (o.type === 'point') d = dist(o, p);
      else if (o.type === 'circle') d = Math.abs(dist(o.c, p) - o.r);
      else if (o.type === 'code') continue;
      else { const f = perpendicularFoot(p, o.a, o.b); const dd = { x: o.b.x - o.a.x, y: o.b.y - o.a.y }; const t = ((f.x - o.a.x) * dd.x + (f.y - o.a.y) * dd.y) / (dd.x ** 2 + dd.y ** 2); const tc = o.type === 'segment' ? Math.max(0, Math.min(1, t)) : o.type === 'ray' ? Math.max(0, t) : t; d = dist(p, { x: o.a.x + tc * dd.x, y: o.a.y + tc * dd.y }); }
      if (d < bd) { bd = d; best = o; }
    }
    return best;
  }
  const push = (o) => { st.undo.push(JSON.stringify(st.objects)); st.objects.push(o); draw(); onChange && onChange(st); };
  const remaining = () => labels.filter(l => !st.objects.some(o => o.type === 'point' && o.label === l));

  function onTap(ev) {
    const coarse = ev.pointerType === 'touch';
    const raw = toUnits(ev); const p = snap(raw, coarse);
    if (tool === 'point') {
      const rem = remaining(); const lab = rem.includes(labels[labelIdx]) ? labels[labelIdx] : rem[0];
      if (labels.length && !lab) { hintEl.textContent = 'Tous les points demandés sont placés. Utilise la gomme pour en déplacer un.'; return; }
      push({ type: 'point', x: p.x, y: p.y, label: lab || '' });
      labelIdx = Math.max(0, labels.indexOf(remaining()[0]));
      drawLabels();
    } else if (tool === 'erase') {
      const o = nearestObject(raw); if (o) { st.undo.push(JSON.stringify(st.objects)); st.objects = st.objects.filter(x => x !== o && !(x.type === 'code' && x.of === st.objects.indexOf(o))); draw(); drawLabels(); onChange && onChange(st); }
    } else if (tool === 'code') {
      const o = nearestObject(raw); if (o && o.type === 'segment') { const idx = st.objects.indexOf(o); const n = st.objects.filter(x => x.type === 'code' && x.of === idx).length; push({ type: 'code', of: idx, n: (n % 3) + 1 }); }
    } else if (tool === 'square') {
      if (!pending.length) { const o = nearestObject(raw); if (o && o.type !== 'point' && o.type !== 'circle') { pending = [o]; hintEl.textContent = 'Touche maintenant le point par lequel passe la perpendiculaire.'; } }
      else { const o = pending[0]; pending = []; const d = { x: o.b.x - o.a.x, y: o.b.y - o.a.y }; push({ type: 'line', a: { x: p.x, y: p.y }, b: { x: p.x - d.y, y: p.y + d.x }, perp: true }); hintEl.textContent = TOOLS.square.hint; }
    } else {
      pending.push({ x: p.x, y: p.y });
      if (pending.length === 2) {
        const [a, b] = pending; pending = [];
        if (dist(a, b) < 0.05) return;
        if (tool === 'compass') push({ type: 'circle', c: a, r: dist(a, b) });
        else push({ type: tool, a, b });
      }
    }
    drawPreview();
  }
  function draw() {
    L.obj.innerHTML = ''; L.pts.innerHTML = '';
    const S = scale, far = 60;
    st.objects.forEach((o, i) => {
      if (o.type === 'segment') L.obj.append(svg('line', { x1: o.a.x * S, y1: o.a.y * S, x2: o.b.x * S, y2: o.b.y * S, stroke: '#243653', 'stroke-width': 2.5 }));
      else if (o.type === 'ray' || o.type === 'line') { const d = { x: o.b.x - o.a.x, y: o.b.y - o.a.y }; const n = Math.hypot(d.x, d.y); const u = { x: d.x / n, y: d.y / n }; const s = o.type === 'line' ? -far : 0; L.obj.append(svg('line', { x1: (o.a.x + u.x * s) * S, y1: (o.a.y + u.y * s) * S, x2: (o.a.x + u.x * far) * S, y2: (o.a.y + u.y * far) * S, stroke: o.perp ? '#355D48' : '#243653', 'stroke-width': 2 })); }
      else if (o.type === 'circle') L.obj.append(svg('circle', { cx: o.c.x * S, cy: o.c.y * S, r: o.r * S, fill: 'none', stroke: '#8059AB', 'stroke-width': 1.6, 'stroke-dasharray': '6 4' }));
      else if (o.type === 'code') { const s = st.objects[o.of]; if (!s) return; const m = { x: (s.a.x + s.b.x) / 2, y: (s.a.y + s.b.y) / 2 }; const d = { x: s.b.x - s.a.x, y: s.b.y - s.a.y }; const n = Math.hypot(d.x, d.y); const nx = -d.y / n * 0.18, ny = d.x / n * 0.18; for (let k = 0; k < o.n; k++) { const off = (k - (o.n - 1) / 2) * 0.12; L.obj.append(svg('line', { x1: (m.x + d.x / n * off - nx) * S, y1: (m.y + d.y / n * off - ny) * S, x2: (m.x + d.x / n * off + nx) * S, y2: (m.y + d.y / n * off + ny) * S, stroke: '#A94043', 'stroke-width': 2 })); } }
    });
    allPts().forEach(p => { L.pts.append(svg('path', { d: `M${p.x * S - 6} ${p.y * S - 6} L${p.x * S + 6} ${p.y * S + 6} M${p.x * S + 6} ${p.y * S - 6} L${p.x * S - 6} ${p.y * S + 6}`, stroke: p.given ? '#A94043' : '#355D48', 'stroke-width': 2.5 }), svg('text', { x: p.x * S + 8, y: p.y * S - 8, 'font-size': 18, 'font-family': 'Cambria Math, serif', fill: p.given ? '#A94043' : '#355D48' }, p.label)); });
  }
  function drawPreview() {
    L.prev.innerHTML = '';
    if (hover) L.prev.append(svg('circle', { cx: hover.x * scale, cy: hover.y * scale, r: 7, fill: hover.snapped && hover.snapped !== 'grid' ? 'rgba(246,215,123,.9)' : 'rgba(112,216,200,.6)' }));
    if (pending.length === 1 && hover && tool !== 'square') {
      const a = pending[0];
      if (tool === 'compass') L.prev.append(svg('circle', { cx: a.x * scale, cy: a.y * scale, r: dist(a, hover) * scale, fill: 'none', stroke: '#C5A3ED', 'stroke-dasharray': '4 4' }));
      else L.prev.append(svg('line', { x1: a.x * scale, y1: a.y * scale, x2: hover.x * scale, y2: hover.y * scale, stroke: '#70D8C8', 'stroke-width': 2, 'stroke-dasharray': '5 4' }));
    }
  }
  // Pointeurs : un toucher bref = action ; le survol n'est jamais nécessaire
  let down = null;
  board.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY, id: e.pointerId }; e.preventDefault(); });
  board.addEventListener('pointermove', (e) => { hover = snap(toUnits(e), e.pointerType === 'touch'); drawPreview(); });
  board.addEventListener('pointerup', (e) => { if (down && down.id === e.pointerId && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 12) onTap(e); down = null; });
  board.addEventListener('pointercancel', () => { down = null; });
  board.addEventListener('pointerleave', () => { hover = null; drawPreview(); });

  const toolBtns = {};
  tools.forEach(t => { const b = h('button', { class: 'small ' + (t === tool ? 'gold' : 'secondary'), onclick: () => { tool = t; pending = []; Object.entries(toolBtns).forEach(([k, x]) => x.className = 'small ' + (k === tool ? 'gold' : 'secondary')); hintEl.textContent = TOOLS[t].hint; drawPreview(); } }, TOOLS[t].label); toolBtns[t] = b; toolbar.append(b); });
  toolbar.append(h('button', { class: 'small secondary', onclick: () => { if (!st.undo.length) return; st.objects = JSON.parse(st.undo.pop()); pending = []; draw(); drawLabels(); onChange && onChange(st); } }, '↶ Annuler'),
    h('button', { class: 'small secondary', 'aria-label': 'Zoom avant', onclick: () => { zoom = Math.min(2.5, zoom * 1.25); setVB(); } }, '🔍+'),
    h('button', { class: 'small secondary', 'aria-label': 'Zoom arrière', onclick: () => { zoom = Math.max(0.8, zoom / 1.25); setVB(); } }, '🔍−'));
  function drawLabels() {
    labelBar.innerHTML = '';
    if (!labels.length || !tools.includes('point')) return;
    labelBar.append(h('span', { class: 'muted' }, 'Nom du prochain point : '));
    remaining().forEach(l => labelBar.append(h('button', { class: 'small ' + (labels[labelIdx] === l ? 'violet' : 'secondary'), onclick: () => { labelIdx = labels.indexOf(l); tool = 'point'; Object.entries(toolBtns).forEach(([k, x]) => x.className = 'small ' + (k === tool ? 'gold' : 'secondary')); drawLabels(); } }, l)));
  }
  hintEl.textContent = TOOLS[tool].hint;
  draw(); drawLabels();
  root.append(toolbar, labelBar, hintEl, h('div', { style: { overflow: 'auto', maxWidth: '100%' } }, board));
  return { el: root, state: st, svg: board, scale, points: () => st.objects.filter(o => o.type === 'point'), objects: () => st.objects, redraw: draw, addOverlay: (node) => L.fig.append(node), givenPts };
}
