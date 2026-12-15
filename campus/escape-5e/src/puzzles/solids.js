// Mécaniques 3D de G2 : visionneuse de solides, patrons (pliage réel), emballage sur mesure, perspective cavalière.
import * as THREE from 'three';
import { h, svg } from '../ui/dom.js';
import { mathInput } from '../ui/mathinput.js';
import { validate } from '../math/validators.js';

const FACE_COLORS = ['#F4D6AD', '#C5A3ED', '#9DD8E8', '#A6C7A8', '#D78895', '#F6D77B', '#C58D62', '#DCEBF5'];

// ------------------------------------------------------------------ Visionneuse 3D générique
export function viewer3d(ctx, { height = 320 } = {}) {
  const canvas = h('canvas', { class: 'solid-view', style: { height: height + 'px' }, 'aria-label': 'Vue 3D : fais glisser pour tourner, pince ou molette pour zoomer' });
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); } catch (e) { return { el: h('p', { class: 'ko' }, 'La 3D n’est pas disponible sur cet appareil : utilise les descriptions écrites.'), scene: new THREE.Scene(), add() { }, dispose() { }, ok: false }; }
  renderer.setPixelRatio(Math.min(2, devicePixelRatio));
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight('#ffffff', '#8899aa', 1.6)); const dl = new THREE.DirectionalLight('#ffffff', 1.2); dl.position.set(4, 8, 6); scene.add(dl);
  const cam = new THREE.PerspectiveCamera(40, 1, 0.1, 200);
  const pivot = new THREE.Group(); scene.add(pivot);
  let yaw = 0.7, pitch = 0.45, dist = 16, running = true, picks = [], onPick = null;
  const size = () => { const w = canvas.clientWidth || 600; renderer.setSize(w, height, false); cam.aspect = w / height; cam.updateProjectionMatrix(); };
  const place = () => { cam.position.set(Math.sin(yaw) * Math.cos(pitch) * dist, Math.sin(pitch) * dist, Math.cos(yaw) * Math.cos(pitch) * dist); cam.lookAt(0, 0, 0); };
  const ptrs = new Map(); let pinch = 0; let downAt = null;
  canvas.addEventListener('pointerdown', e => { canvas.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); downAt = { x: e.clientX, y: e.clientY }; if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch = Math.hypot(a.x - b.x, a.y - b.y); } });
  canvas.addEventListener('pointermove', e => { const p = ptrs.get(e.pointerId); if (!p) return; if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y); dist = Math.max(6, Math.min(40, dist + (pinch - d) * 0.05)); pinch = d; } else { yaw -= (e.clientX - p.x) * 0.01; pitch = Math.max(-1.3, Math.min(1.3, pitch + (e.clientY - p.y) * 0.01)); } p.x = e.clientX; p.y = e.clientY; });
  const up = e => { ptrs.delete(e.pointerId); if (downAt && Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) < 8 && onPick) { const r = canvas.getBoundingClientRect(); const ndc = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); const rc = new THREE.Raycaster(); rc.setFromCamera(ndc, cam); const hit = rc.intersectObjects(picks, false)[0]; if (hit) onPick(hit.object); } downAt = null; };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', e => ptrs.delete(e.pointerId));
  canvas.addEventListener('wheel', e => { dist = Math.max(6, Math.min(40, dist + Math.sign(e.deltaY))); e.preventDefault(); }, { passive: false });
  const ticks = [];
  const loop = () => { if (!running) return; size(); place(); ticks.forEach(f => f()); renderer.render(scene, cam); requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
  const api = { el: canvas, scene, pivot, ok: true, setPickables(list, fn) { picks = list; onPick = fn; }, tick(f) { ticks.push(f); }, setDist(d) { dist = d; }, dispose() { running = false; renderer.dispose(); scene.traverse(o => { if (o.geometry) o.geometry.dispose(); }); } };
  ctx.onClose(() => api.dispose());
  return api;
}

// Prisme droit : base polygonale (points 2D), hauteur h. Faces sélectionnables séparées.
function buildPrism(base, hgt, { lying = false } = {}) {
  const g = new THREE.Group(); const faces = [];
  const n = base.length;
  const top = base.map(p => new THREE.Vector3(p.x, hgt / 2, p.y)), bot = base.map(p => new THREE.Vector3(p.x, -hgt / 2, p.y));
  const mkFace = (pts, id, col) => {
    const geo = new THREE.BufferGeometry(); const pos = []; for (let i = 1; i < pts.length - 1; i++) pos.push(...pts[0].toArray(), ...pts[i].toArray(), ...pts[i + 1].toArray());
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: col, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1 }));
    m.userData = { id, baseColor: col }; g.add(m); faces.push(m);
  };
  mkFace(top, 'base1', FACE_COLORS[0]); mkFace(bot.slice().reverse(), 'base0', FACE_COLORS[0]);
  for (let i = 0; i < n; i++) mkFace([bot[i], bot[(i + 1) % n], top[(i + 1) % n], top[i]], 'lat' + i, FACE_COLORS[1 + (i % 6)]);
  const edges = []; for (let i = 0; i < n; i++) { edges.push(top[i], top[(i + 1) % n], bot[i], bot[(i + 1) % n], top[i], bot[i]); }
  g.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(edges), new THREE.LineBasicMaterial({ color: '#2b2433' })));
  if (lying) g.rotation.z = Math.PI / 2;
  return { group: g, faces };
}
const regular = (n, r, rot = 0) => Array.from({ length: n }, (_, i) => ({ x: Math.cos(rot + (i / n) * Math.PI * 2) * r, y: Math.sin(rot + (i / n) * Math.PI * 2) * r }));
function triFromSides(a, b, c) { // côtés BC=a (base), apex : on place le triangle de côtés a, b, c avec base a
  const x = (c * c - b * b + a * a) / (2 * a); const y = Math.sqrt(Math.max(0, c * c - x * x));
  const pts = [{ x: 0, y: 0 }, { x: a, y: 0 }, { x, y }]; const cx = (a + x) / 3, cy = y / 3; return pts.map(p => ({ x: p.x - cx, y: p.y - cy }));
}
function buildSolid(s) {
  if (s.type === 'cylinder') {
    const g = new THREE.Group(); const faces = [];
    const side = new THREE.Mesh(new THREE.CylinderGeometry(s.r, s.r, s.h, 40, 1, true), new THREE.MeshLambertMaterial({ color: FACE_COLORS[2], side: THREE.DoubleSide })); side.userData = { id: 'lat', baseColor: FACE_COLORS[2] }; g.add(side); faces.push(side);
    [-1, 1].forEach((sg, i) => { const d = new THREE.Mesh(new THREE.CircleGeometry(s.r, 40), new THREE.MeshLambertMaterial({ color: FACE_COLORS[0], side: THREE.DoubleSide })); d.rotation.x = -Math.PI / 2 * sg; d.position.y = sg * s.h / 2; d.userData = { id: 'base' + i, baseColor: FACE_COLORS[0] }; g.add(d); faces.push(d); const ring = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 48 }, (_, k) => new THREE.Vector3(Math.cos(k / 48 * Math.PI * 2) * s.r, sg * s.h / 2, Math.sin(k / 48 * Math.PI * 2) * s.r))), new THREE.LineBasicMaterial({ color: '#2b2433' })); g.add(ring); });
    // segments repères : rouge = rayon, bleu = hauteur, vert = diamètre
    const seg = (a, b, col) => g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([a, b]), new THREE.LineBasicMaterial({ color: col, linewidth: 3, depthTest: false })));
    seg(new THREE.Vector3(0, s.h / 2 + 0.01, 0), new THREE.Vector3(s.r, s.h / 2 + 0.01, 0), '#E05454');
    seg(new THREE.Vector3(0, -s.h / 2, 0), new THREE.Vector3(0, s.h / 2, 0), '#2f6fd6');
    seg(new THREE.Vector3(-s.r, -s.h / 2 - 0.01, 0.0), new THREE.Vector3(s.r, -s.h / 2 - 0.01, 0), '#2f9a4f');
    g.rotation.z = 0.35;
    return { group: g, faces };
  }
  if (s.id === 'cube') return buildPrism(regular(4, s.a / Math.SQRT2, Math.PI / 4), s.a);
  if (s.id === 'pave') return buildPrism([{ x: -2, y: -1 }, { x: 2, y: -1 }, { x: 2, y: 1 }, { x: -2, y: 1 }], 3);
  if (s.id === 'tri') return buildPrism(triFromSides(4, 3.2, 3.6), 5, { lying: true });
  if (s.id === 'hex') return buildPrism(regular(6, 1.8), 3.5, { lying: true });
  return buildPrism(regular(s.base, 2), s.h || 3);
}

// ------------------------------------------------------------------ G2-1 Identifier les solides
export function solidInspect(ctx) {
  const { p, saved } = ctx; saved.item ??= 0;
  const root = h('div');
  const v = viewer3d(ctx);
  const render = () => {
    root.innerHTML = '';
    if (saved.item >= p.data.items.length) return;
    const s = p.data.items[saved.item];
    v.pivot.clear(); const built = buildSolid(s); v.pivot.add(built.group); v.setDist(s.type === 'cylinder' ? 18 : 15);
    const sel = new Set();
    v.setPickables(built.faces, (m) => { const id = m.userData.id; if (sel.has(id)) sel.delete(id); else sel.add(id); built.faces.forEach(f => f.material.color.set(sel.has(f.userData.id) ? '#F6D77B' : f.userData.baseColor)); if (sel.has(id)) m.material.color.set('#E0A030'); selInfo.textContent = `Faces sélectionnées comme bases : ${sel.size}`; });
    const selInfo = h('span', { class: 'muted' }, 'Touche une face pour la sélectionner comme base.');
    const names = ['Cube', 'Pavé droit', 'Prisme droit à base triangulaire', 'Prisme droit à base hexagonale', 'Cylindre de révolution', 'Pyramide'];
    let name = null;
    const nameBar = h('div', { class: 'row' }, ...names.map(n => { const b = h('button', { class: 'choice small', onclick: () => { name = n; nameBar.querySelectorAll('button').forEach(x => x.classList.toggle('sel', x === b)); } }, n); return b; }));
    const fb = h('div', { class: 'feedback' });
    const inputs = {};
    const fiche = h('div', { class: 'row' });
    if (s.type === 'cylinder') { fiche.append(h('span', {}, `Segment rouge : ${s.r} cm, bleu : ${s.h} cm, vert : ${2 * s.r} cm.`), h('span', {}, 'Rayon ='), (inputs.r = mathInput({ mode: 'number', width: '4em' })).el, h('span', {}, 'cm ; hauteur ='), (inputs.h = mathInput({ mode: 'number', width: '4em' })).el, h('span', {}, 'cm')); }
    else { [['F', 'Faces'], ['S', 'Sommets'], ['A', 'Arêtes']].forEach(([k, l]) => { inputs[k] = mathInput({ mode: 'number', width: '4em' }); fiche.append(h('span', {}, l + ' :'), inputs[k].el); }); }
    const go = () => {
      const okName = name === s.name;
      const baseIds = [...sel];
      let okBases;
      if (s.bases === 'any') okBases = baseIds.length === 2 && (baseIds.every(id => id.startsWith('base')) || (baseIds.every(id => id.startsWith('lat')) && Math.abs(+baseIds[0].slice(3) - +baseIds[1].slice(3)) === 2));
      else okBases = baseIds.length === 2 && baseIds.every(id => id.startsWith('base'));
      let okFiche;
      if (s.type === 'cylinder') okFiche = validate('number', inputs.r.value, { expected: s.r }).ok && validate('number', inputs.h.value, { expected: s.h }).ok;
      else okFiche = ['F', 'S', 'A'].every(k => validate('number', inputs[k].value, { expected: s[k] }).ok);
      const r = { ok: okName && okBases && okFiche, feedback: !okName ? 'Ce n’est pas le bon nom de solide.' : !okBases ? 'Sélectionne exactement les deux bases (deux faces identiques et parallèles).' : !okFiche ? (s.type === 'cylinder' ? 'Le rayon va du centre au bord du disque ; la hauteur joint les centres des bases.' : 'Recompte les faces, sommets et arêtes en faisant tourner le solide.') : 'Fiche complète !' };
      if (ctx.submit(r, fb)) { saved.item++; ctx.persist(); setTimeout(() => { if (saved.item >= p.data.items.length) ctx.solved(h('div', {}, ...p.data.items.map(x => h('p', {}, x.type === 'cylinder' ? `Cylindre : deux bases qui sont des disques de rayon ${x.r} cm, une surface latérale ; hauteur ${x.h} cm. Il n’a ni sommet ni arête au sens des polyèdres.` : `${x.name} : ${x.F} faces, ${x.S} sommets, ${x.A} arêtes.`)))); else render(); }, 700); }
    };
    root.append(h('div', { class: 'tag' }, `Cadeau ${saved.item + 1} / ${p.data.items.length}`), v.el, selInfo, h('p', {}, h('b', {}, 'Nom du solide :')), nameBar, h('p', {}, h('b', {}, 'Fiche :')), fiche, h('div', { class: 'row', style: { marginTop: '.5rem' } }, h('button', { class: 'validate', onclick: go }, 'Valider la fiche')), fb);
  };
  render();
  return root;
}

// ------------------------------------------------------------------ Patrons : dessin SVG
function triApex(base, left, right) { const x = (left * left - right * right + base * base) / (2 * base); return { x, y: Math.sqrt(Math.max(0, left * left - x * x)) }; }
export function netSvg(net, size = 230) {
  const el = svg('svg', { viewBox: '0 0 260 230', width: size, height: size * 230 / 260, class: 'board' });
  if (net.kind === 'prism') {
    const [a, b, c] = net.tri; const H = net.h; const k = Math.min(200 / (a + b + c), 110 / (H + 2 * Math.max(a, b, c) * 0.8));
    const x0 = 130 - (a + b + c) * k / 2, y0 = 115 - H * k / 2;
    const rects = [[x0, a], [x0 + a * k, b], [x0 + (a + b) * k, c]];
    rects.forEach(([x, w], i) => { if (net.missing && i === 2) return; el.append(svg('rect', { x, y: y0, width: w * k, height: H * k, fill: '#F4D6AD', stroke: '#896347', 'stroke-width': 2 })); });
    const draw = (bx, by, base, l, r, up) => { const ap = triApex(base, l, r); const p = [[bx, by], [bx + base * k, by], [bx + ap.x * k, by + (up ? -1 : 1) * ap.y * k]]; el.append(svg('polygon', { points: p.map(q => q.join(',')).join(' '), fill: '#C5A3ED', stroke: '#8059AB', 'stroke-width': 2 })); };
    const tb = net.triDraw || net.tri;
    // base du triangle posée sur le côté b du rectangle du milieu ; les autres côtés a et c
    draw(x0 + a * k, y0, tb[1], tb[0], tb[2], true);
    if (net.sameSide) draw(x0, y0, tb[0], tb[1], tb[2], true); else draw(x0 + a * k, y0 + H * k, tb[1], tb[0], tb[2], false);
  } else {
    const r = net.r, H = net.h; const L = net.wrongLen ? 2 * r * 1.6 : 2 * Math.PI * r; const rr = net.wrongRadius ? r * 0.6 : r;
    const k = Math.min(220 / L, 200 / (H + 4 * r));
    const x0 = 130 - L * k / 2, y0 = 115 - H * k / 2;
    el.append(svg('rect', { x: x0, y: y0, width: L * k, height: H * k, fill: '#9DD8E8', stroke: '#527DAD', 'stroke-width': 2 }));
    el.append(svg('circle', { cx: 130, cy: y0 - rr * k, r: rr * k, fill: '#F4D6AD', stroke: '#896347', 'stroke-width': 2 }));
    if (net.sameSide) el.append(svg('circle', { cx: 130 + 2.2 * rr * k, cy: y0 - rr * k, r: rr * k, fill: '#F4D6AD', stroke: '#896347', 'stroke-width': 2 }));
    else el.append(svg('circle', { cx: 130, cy: y0 + H * k + rr * k, r: rr * k, fill: '#F4D6AD', stroke: '#896347', 'stroke-width': 2 }));
  }
  return el;
}

// ------------------------------------------------------------------ Pliage 3D réel
// Prisme : bande de 3 rectangles (côtés a, b, c) + 2 triangles accrochés au rectangle central.
export function foldablePrism(tri, H, k = 0.6) {
  const [a, b, c] = tri.map(x => x * k); const h = H * k;
  const root = new THREE.Group();
  const rectGeo = (w) => { const g = new THREE.PlaneGeometry(w, h); g.translate(w / 2, h / 2, 0); return g; };
  const mm = (col) => new THREE.MeshLambertMaterial({ color: col, side: THREE.DoubleSide });
  const edge = (geo) => new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: '#2b2433' }));
  const R2 = new THREE.Mesh(rectGeo(b), mm('#F4D6AD')); R2.add(edge(R2.geometry)); root.add(R2);
  // angles du triangle : côtés a (gauche), b (base), c (droite) ; θB entre b et a, θC entre b et c
  const cosB = (a * a + b * b - c * c) / (2 * a * b), cosC = (c * c + b * b - a * a) / (2 * c * b);
  const thB = Math.acos(cosB), thC = Math.acos(cosC);
  const pivL = new THREE.Group(); R2.add(pivL); const R1g = rectGeo(a); R1g.translate(-a, 0, 0); const R1 = new THREE.Mesh(R1g, mm('#9DD8E8')); R1.add(edge(R1g)); pivL.add(R1);
  const pivR = new THREE.Group(); pivR.position.x = b; R2.add(pivR); const R3 = new THREE.Mesh(rectGeo(c), mm('#A6C7A8')); R3.add(edge(R3.geometry)); pivR.add(R3);
  const triShape = () => { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(b, 0); s.lineTo(a * Math.cos(thB), a * Math.sin(thB)); s.closePath(); return new THREE.ShapeGeometry(s); };
  const pivT = new THREE.Group(); pivT.position.y = h; R2.add(pivT); const T1 = new THREE.Mesh(triShape(), mm('#C5A3ED')); T1.add(edge(T1.geometry)); pivT.add(T1);
  const pivB = new THREE.Group(); R2.add(pivB); const tg = triShape(); tg.scale(1, -1, 1); const T2 = new THREE.Mesh(tg, mm('#C5A3ED')); T2.add(edge(tg)); pivB.add(T2);
  root.position.set(-b / 2, -h / 2, 0);
  const set = (t) => { pivL.rotation.y = -(Math.PI - thB) * t; pivR.rotation.y = (Math.PI - thC) * t; pivT.rotation.x = -(Math.PI / 2) * t; pivB.rotation.x = (Math.PI / 2) * t; };
  set(0);
  return { group: root, set };
}
// Cylindre : la surface latérale s'enroule (rayon de courbure r/t), les disques pivotent autour de leurs points de contact.
export function foldableCylinder(r0, H, k = 0.6) {
  const r = r0 * k, h = H * k, L = 2 * Math.PI * r;
  const root = new THREE.Group();
  const seg = 48;
  const geo = new THREE.PlaneGeometry(L, h, seg, 1);
  const base = geo.attributes.position.array.slice();
  const lat = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: '#9DD8E8', side: THREE.DoubleSide })); root.add(lat);
  const disk = () => new THREE.Mesh(new THREE.CircleGeometry(r, 32), new THREE.MeshLambertMaterial({ color: '#F4D6AD', side: THREE.DoubleSide }));
  const pivT = new THREE.Group(); pivT.position.y = h / 2; root.add(pivT); const D1 = disk(); D1.position.y = r; pivT.add(D1);
  const pivB = new THREE.Group(); pivB.position.y = -h / 2; root.add(pivB); const D2 = disk(); D2.position.y = -r; pivB.add(D2);
  const set = (t) => {
    const pos = geo.attributes.position.array;
    for (let i = 0; i < pos.length; i += 3) {
      const s = base[i]; const y = base[i + 1];
      if (t < 1e-3) { pos[i] = s; pos[i + 2] = 0; }
      else { const R = r / t; const ang = s / R; pos[i] = R * Math.sin(ang); pos[i + 2] = R * (1 - Math.cos(ang)); }
      pos[i + 1] = y;
    }
    geo.attributes.position.needsUpdate = true; geo.computeVertexNormals();
    pivT.rotation.x = (Math.PI / 2) * t; pivB.rotation.x = -(Math.PI / 2) * t;
  };
  set(0);
  return { group: root, set };
}
function foldPanel(ctx, target) {
  const v = viewer3d(ctx, { height: 280 });
  const f = target.kind === 'prism' ? foldablePrism(target.tri, target.h) : foldableCylinder(target.r, target.h);
  v.pivot.add(f.group); v.setDist(12);
  let t = 0, dir = 0;
  const range = h('input', { type: 'range', min: 0, max: 100, value: 0, 'aria-label': 'Pliage', style: { width: '100%' } });
  range.addEventListener('input', () => { t = +range.value / 100; dir = 0; f.set(t); });
  v.tick(() => { if (dir) { t = Math.max(0, Math.min(1, t + dir * 0.008)); range.value = t * 100; f.set(t); if (t === 0 || t === 1) dir = 0; } });
  return h('div', { class: 'col' }, v.el, h('div', { class: 'row' }, h('button', { class: 'small gold', onclick: () => { dir = t >= 1 ? -1 : 1; } }, '▶ Plier / déplier'), h('span', { class: 'muted' }, 'ou fais glisser le curseur :')), range);
}

// ------------------------------------------------------------------ G2-2 Choisir le bon patron
export function netChoice(ctx) {
  const { p, saved } = ctx; saved.item ??= 0; saved.tried ??= {};
  const root = h('div');
  const render = () => {
    root.innerHTML = '';
    if (saved.item >= p.data.items.length) return;
    const it = p.data.items[saved.item];
    let choice = null;
    const desc = it.target.kind === 'prism' ? `Prisme droit : base triangle de côtés ${it.target.tri.join(' cm, ')} cm ; hauteur ${it.target.h} cm.` : `Cylindre de révolution : rayon ${it.target.r} cm ; hauteur ${it.target.h} cm.`;
    const grid = h('div', { class: 'cards' }, ...it.nets.map((n, i) => { const b = h('button', { class: 'card col', 'aria-label': 'patron ' + (i + 1), onclick: () => { choice = n; grid.querySelectorAll('.card').forEach(x => x.classList.toggle('sel', x === b)); } }, netSvg(n, 200), h('span', {}, 'Patron ' + (i + 1))); return b; }));
    const foldZone = h('div');
    const foldBtn = h('button', { class: 'small violet', disabled: !saved.tried[saved.item], onclick: () => { foldZone.innerHTML = ''; foldZone.append(foldPanel(ctx, it.target)); } }, '🎁 Voir le pliage du bon patron en 3D');
    const fb = h('div', { class: 'feedback' });
    const go = () => {
      if (!choice) { ctx.info('Choisis un patron.', fb); return; }
      saved.tried[saved.item] = true; foldBtn.disabled = false;
      const why = choice.missing ? 'Il manque une face latérale.' : choice.sameSide ? 'Les deux bases sont du même côté : elles se superposeraient au pliage.' : choice.wrongDim ? 'Une face latérale n’a pas la bonne dimension : les côtés ne se recollent pas.' : choice.wrongLen ? 'La longueur du rectangle n’est pas égale au périmètre du disque (2 × π × r).' : choice.wrongRadius ? 'Les disques sont trop petits pour fermer le cylindre.' : '';
      if (ctx.submit({ ok: choice.ok, feedback: choice.ok ? 'C’est le bon patron ! Regarde-le se plier.' : why }, fb)) { foldZone.innerHTML = ''; foldZone.append(foldPanel(ctx, it.target)); saved.item++; ctx.persist(); root.append(h('div', { class: 'row' }, saved.item >= p.data.items.length ? h('button', { class: 'gold', onclick: () => ctx.solved(h('p', {}, 'Patron du prisme : trois rectangles (hauteur × chaque côté de la base) et deux triangles de part et d’autre. Patron du cylindre : un rectangle (hauteur × 2πr) et deux disques de rayon r de part et d’autre.')) }, 'Terminer') : h('button', { class: 'gold', onclick: render }, 'Emballage suivant ➜'))); }
    };
    root.append(h('div', { class: 'tag' }, `Emballage ${saved.item + 1} / ${p.data.items.length}`), h('p', {}, h('b', {}, desc)), grid, h('div', { class: 'row', style: { marginTop: '.5rem' } }, h('button', { class: 'validate', onclick: go }, 'Valider ce patron'), foldBtn), fb, foldZone);
  };
  render();
  return root;
}

// ------------------------------------------------------------------ G2-3 Emballage sur mesure
export function customWrap(ctx) {
  const { p, saved } = ctx; saved.stage ??= 0;
  const root = h('div');
  const { cyl, prism } = p.data;
  const render = () => {
    root.innerHTML = '';
    const fb = h('div', { class: 'feedback' });
    if (saved.stage === 0) {
      const w = mathInput({ mode: 'number', width: '5em' }), l = mathInput({ mode: 'pi', width: '7em', placeholder: 'ex. 4π' });
      const go = () => {
        const okW = validate('number', w.value, { expected: cyl.h }).ok;
        let okL = false; try { okL = validate('expression', l.value, { expected: `${2 * cyl.r}p` }).ok; } catch { okL = false; }
        if (!okL) okL = validate('number', l.value, { expected: cyl.approx, tol: 0.05 }).ok;
        if (ctx.submit({ ok: okW && okL, feedback: !okW ? 'La largeur du rectangle est égale à la hauteur du cylindre.' : !okL ? 'La longueur est le périmètre du disque de base : 2 × π × r (valeur exacte avec π, ou arrondie au dixième).' : 'Dimensions parfaites : la découpeuse peut couper !' }, fb)) { saved.stage = 1; ctx.persist(); setTimeout(render, 700); }
      };
      root.append(h('div', { class: 'puzzle-zone' }, h('h3', {}, `Cadeau cylindrique : rayon ${cyl.r} cm, hauteur ${cyl.h} cm`), h('p', {}, `Il faut deux disques de rayon ${cyl.r} cm et un rectangle.`), h('div', { class: 'row' }, 'Largeur du rectangle :', w.el, 'cm'), h('div', { class: 'row' }, 'Longueur du rectangle (valeur exacte avec π, ou au dixième) :', l.el, 'cm'), h('div', { class: 'row', style: { marginTop: '.5rem' } }, h('button', { class: 'validate', onclick: go }, 'Découper')), fb));
    } else if (saved.stage === 1) {
      const counts = Object.fromEntries(prism.pool.map(x => [x.id, 0]));
      const lbl = (x) => x.kind === 'rect' ? `Rectangle ${x.w} cm × ${x.l} cm` : `Triangle ${x.sides.join(' – ')} cm`;
      const list = h('div', { class: 'col' }, ...prism.pool.map(x => { const n = h('b', {}, '0'); return h('div', { class: 'row' }, h('button', { class: 'small secondary', 'aria-label': 'retirer', onclick: () => { counts[x.id] = Math.max(0, counts[x.id] - 1); n.textContent = counts[x.id]; } }, '−'), n, h('button', { class: 'small secondary', 'aria-label': 'ajouter', onclick: () => { counts[x.id] = Math.min(3, counts[x.id] + 1); n.textContent = counts[x.id]; } }, '+'), h('span', {}, lbl(x))); }));
      const go = () => {
        const ok = prism.pool.every(x => counts[x.id] === x.need);
        const total = Object.values(counts).reduce((a, b) => a + b, 0);
        if (ctx.submit({ ok, feedback: ok ? 'Toutes les pièces sont là !' : total !== 5 ? `Un prisme à base triangulaire a 5 faces : tu en as choisi ${total}.` : 'Vérifie les dimensions : chaque face latérale mesure la hauteur du prisme sur un côté de la base.' }, fb)) { saved.stage = 2; ctx.persist(); setTimeout(render, 600); }
      };
      root.append(h('div', { class: 'puzzle-zone' }, h('h3', {}, `Prisme droit : base triangle ${prism.tri.join(', ')} cm ; hauteur ${prism.h} cm`), h('p', {}, 'Choisis exactement les faces nécessaires au patron :'), list, h('div', { class: 'row', style: { marginTop: '.5rem' } }, h('button', { class: 'validate', onclick: go }, 'Assembler le patron')), fb));
    } else {
      root.append(h('p', {}, 'Patron assemblé ! Plie-le pour vérifier :'), foldPanel(ctx, { kind: 'prism', tri: prism.tri, h: prism.h }), h('div', { class: 'row', style: { marginTop: '.5rem' } }, h('button', { class: 'gold', onclick: () => ctx.solved(h('div', {}, h('p', {}, `Cylindre : rectangle de ${cyl.h} cm sur ${2 * cyl.r}π cm (≈ ${String(cyl.approx).replace('.', ',')} cm) et deux disques de rayon ${cyl.r} cm.`), h('p', {}, `Prisme : trois rectangles ${prism.tri.map(s => prism.h + ' × ' + s).join(', ')} cm et deux triangles ${prism.tri.join(', ')} cm.`))) }, 'Emballer le cadeau !')));
    }
  };
  render();
  return root;
}

// ------------------------------------------------------------------ Perspective cavalière (bonus)
export function cavalier(ctx) {
  const { p } = ctx; const { w, h: H, d } = p.data.box;
  const k = 40, kx = 0.5 * Math.cos(Math.PI / 4) * k, ky = 0.5 * Math.sin(Math.PI / 4) * k;
  const P = (x, y, z) => ({ x: 40 + x * k + z * kx, y: 200 - y * k - z * ky });
  const V = { A: P(0, 0, 0), B: P(w, 0, 0), C: P(w, H, 0), D: P(0, H, 0), E: P(0, 0, d), F: P(w, 0, d), G: P(w, H, d), Hh: P(0, H, d) };
  const front = [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A']];
  const cands = [['B', 'F', 'solid'], ['C', 'G', 'solid'], ['D', 'Hh', 'solid'], ['F', 'G', 'solid'], ['G', 'Hh', 'solid'], ['A', 'E', 'dash'], ['E', 'F', 'dash'], ['E', 'Hh', 'dash']];
  const state = cands.map(() => 'none');
  const el = svg('svg', { viewBox: '0 0 320 240', width: 400, class: 'board' });
  front.forEach(([a, b]) => el.append(svg('line', { x1: V[a].x, y1: V[a].y, x2: V[b].x, y2: V[b].y, stroke: '#243653', 'stroke-width': 3 })));
  const lines = cands.map(([a, b], i) => {
    const vis = svg('line', { x1: V[a].x, y1: V[a].y, x2: V[b].x, y2: V[b].y, stroke: '#cfc6b8', 'stroke-width': 2, 'stroke-dasharray': '2 6' });
    const hit = svg('line', { x1: V[a].x, y1: V[a].y, x2: V[b].x, y2: V[b].y, stroke: 'transparent', 'stroke-width': 18, style: 'cursor:pointer', role: 'button', 'aria-label': `arête ${a}${b}` });
    hit.addEventListener('click', () => { state[i] = state[i] === 'none' ? 'solid' : state[i] === 'solid' ? 'dash' : 'none'; vis.setAttribute('stroke', state[i] === 'none' ? '#cfc6b8' : '#243653'); vis.setAttribute('stroke-width', state[i] === 'none' ? 2 : 3); vis.setAttribute('stroke-dasharray', state[i] === 'solid' ? '' : state[i] === 'dash' ? '8 6' : '2 6'); });
    el.append(vis, hit); return vis;
  });
  Object.entries(V).forEach(([n, q]) => el.append(svg('circle', { cx: q.x, cy: q.y, r: 3, fill: '#A94043' })));
  const fb = h('div', { class: 'feedback' });
  const go = () => { const ok = cands.every((c, i) => state[i] === c[2]); const bad = cands.filter((c, i) => state[i] !== c[2]).length; if (ctx.submit({ ok, feedback: ok ? 'Perspective cavalière parfaite !' : `${bad} arête(s) à revoir (absente, ou trait plein / pointillé inversé).` }, fb)) ctx.solved(h('p', {}, 'La face avant est en vraie grandeur, les fuyantes sont parallèles, et les trois arêtes cachées (issues du sommet arrière en bas à gauche) sont en pointillés.')); };
  return h('div', {}, h('p', {}, 'Touche une arête : 1 fois = trait plein, 2 fois = pointillés, 3 fois = effacer.'), el, h('div', { class: 'row', style: { marginTop: '.5rem' } }, h('button', { class: 'validate', onclick: go }, 'Valider le dessin')), fb);
}
