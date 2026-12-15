// Mécaniques géométriques : reconnaissance de symétries, vitraux, sceau (constructions), droites remarquables.
import { h, svg } from '../ui/dom.js';
import { createBoard } from '../geometry/board.js';
import { dist, mid, sameLine, perpendicularFoot, circumcenter, centroid, bisector } from '../geometry/geo.js';

const S = 30;
function gridSvg(W, H, s = S) {
  const el = svg('svg', { class: 'board', viewBox: `${-10} ${-10} ${W * s + 20} ${H * s + 20}`, width: W * s + 20, height: H * s + 20 });
  for (let x = 0; x <= W; x++) el.append(svg('line', { x1: x * s, y1: 0, x2: x * s, y2: H * s, stroke: '#dde8f2' }));
  for (let y = 0; y <= H; y++) el.append(svg('line', { x1: 0, y1: y * s, x2: W * s, y2: y * s, stroke: '#dde8f2' }));
  return el;
}
const poly = (pts, s, attrs) => svg('polygon', { points: pts.map(p => `${p.x * s},${p.y * s}`).join(' '), ...attrs });

// ---------- G1-1 Reconnaître
export function symRecognize(ctx) {
  const { p, saved } = ctx; saved.item ??= 0;
  const root = h('div');
  const render = () => {
    root.innerHTML = '';
    if (saved.item >= p.data.items.length) return;
    const it = p.data.items[saved.item];
    let kind = null, el = null;
    const pic = gridSvg(p.data.W, p.data.H);
    pic.append(poly(it.F1, S, { fill: 'rgba(169,64,67,.35)', stroke: '#A94043', 'stroke-width': 3 }), poly(it.F2, S, { fill: 'rgba(82,125,173,.35)', stroke: '#527DAD', 'stroke-width': 3 }));
    pic.append(svg('text', { x: it.F1[0].x * S + 4, y: it.F1[0].y * S - 6, fill: '#A94043', 'font-size': 16 }, 'F1'), svg('text', { x: it.F2[0].x * S + 4, y: it.F2[0].y * S - 6, fill: '#527DAD', 'font-size': 16 }, 'F2'));
    const candEls = {};
    it.cands.forEach(c => {
      const g = svg('g', { style: 'cursor:pointer', role: 'button', 'aria-label': 'élément ' + c.id });
      if (c.type === 'line') { g.append(svg('line', { x1: c.x1 * S, y1: c.y1 * S, x2: c.x2 * S, y2: c.y2 * S, stroke: 'transparent', 'stroke-width': 22 }), svg('line', { x1: c.x1 * S, y1: c.y1 * S, x2: c.x2 * S, y2: c.y2 * S, stroke: '#8059AB', 'stroke-width': 2.5, 'stroke-dasharray': '8 5', class: 'vis' }), svg('text', { x: c.x2 * S + 4, y: Math.min(c.y2 * S, p.data.H * S) - 6, 'font-size': 15, fill: '#8059AB' }, '(' + c.id + ')')); }
      else { g.append(svg('circle', { cx: c.x * S, cy: c.y * S, r: 16, fill: 'transparent' }), svg('circle', { cx: c.x * S, cy: c.y * S, r: 6, fill: '#D5AC68', stroke: '#896347', class: 'vis' }), svg('text', { x: c.x * S + 9, y: c.y * S + 18, 'font-size': 15, fill: '#896347' }, c.id)); }
      g.addEventListener('click', () => { el = c.id; Object.entries(candEls).forEach(([k, x]) => x.querySelector('.vis').setAttribute('stroke-width', k === el ? 6 : 2.5)); selTxt.textContent = 'Élément choisi : ' + (c.type === 'line' ? 'droite (' + c.id + ')' : 'point ' + c.id); });
      candEls[c.id] = g; pic.append(g);
    });
    const selTxt = h('span', { class: 'muted' }, 'Touche l’axe ou le centre sur la figure.');
    const kinds = h('div', { class: 'row' }, ...[['axial', 'Symétrie axiale (pliage)'], ['central', 'Symétrie centrale (demi-tour)']].map(([k, l]) => { const b = h('button', { class: 'choice', onclick: () => { kind = k; kinds.querySelectorAll('button').forEach(x => x.classList.toggle('sel', x === b)); } }, l); return b; }));
    const fb = h('div', { class: 'feedback' });
    const go = () => {
      const ok = kind === it.answer.kind && el === it.answer.el;
      const r = { ok, feedback: !kind || !el ? 'Choisis le type de symétrie et l’élément (axe ou centre).' : kind !== it.answer.kind ? 'Ce n’est pas le bon type de symétrie : imagine un pliage, puis un demi-tour.' : !ok ? 'Bon type, mais pas le bon ' + (kind === 'axial' ? 'axe' : 'centre') + '. Vérifie avec un sommet et son image.' : 'Le portail s’ouvre !' };
      if (ctx.submit(r, fb)) {
        animateTransform(pic, it, S); saved.item++; ctx.persist();
        setTimeout(() => { if (saved.item >= p.data.items.length) ctx.solved(h('p', {}, 'Axiale : les figures se superposent par pliage le long de l’axe. Centrale : elles se superposent par un demi-tour autour du centre, qui est le milieu de chaque segment [MM′].')); else render(); }, 2400);
      }
    };
    root.append(h('div', { class: 'tag' }, `Portail ${saved.item + 1} / ${p.data.items.length}`), h('div', { style: { overflow: 'auto' } }, pic), kinds, selTxt, h('div', { class: 'row', style: { marginTop: '.5rem' } }, h('button', { class: 'validate', onclick: go }, 'Valider')), fb);
  };
  render();
  return root;
}
// Animation de correction : pliage (axe) ou demi-tour (centre) de F1 sur F2
function animateTransform(pic, it, s) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const g = svg('g', {}); g.append(poly(it.F1, s, { fill: 'rgba(246,215,123,.6)', stroke: '#D5AC68', 'stroke-width': 3 })); pic.append(g);
  if (reduce) { g.innerHTML = ''; g.append(poly(it.F2, s, { fill: 'rgba(246,215,123,.6)', stroke: '#D5AC68', 'stroke-width': 3 })); return; }
  const c = it.cands.find(x => x.id === it.answer.el);
  let t0 = null;
  const step = (ts) => {
    t0 ??= ts; const k = Math.min(1, (ts - t0) / 1600);
    if (it.answer.kind === 'central') g.setAttribute('transform', `rotate(${180 * k} ${c.x * s} ${c.y * s})`);
    else { const ax = c.x1 * s; const sx = 1 - 2 * k; g.setAttribute('transform', `translate(${ax} 0) scale(${sx} 1) translate(${-ax} 0)`); }
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// ---------- G1-2 Vitraux
export function stainedGlass(ctx) {
  const { p, saved } = ctx; saved.item ??= 0;
  const root = h('div');
  const render = () => {
    root.innerHTML = '';
    if (saved.item >= p.data.items.length) return;
    const v = p.data.items[saved.item]; const N = v.N, s = 42;
    saved.paint ??= {};
    const paint = saved.paint;
    let color = v.palette[0];
    const pic = svg('svg', { class: 'board', viewBox: `-6 -6 ${N * s + 12} ${N * s + 12}`, width: N * s + 12, height: N * s + 12 });
    const cells = {};
    const SYM = ['●', '▲', '■', '◆', '★'], NAMES = ['rouge', 'vert', 'doré', 'bleu', 'violet'];
    const symOf = (col) => SYM[v.palette.indexOf(col)] || '';
    const labels = {};
    const draw = () => { for (const k in cells) { const col = v.given[k] || paint[k]; cells[k].setAttribute('fill', col || '#F7F4EE'); cells[k].setAttribute('stroke', v.given[k] ? '#2b2433' : '#c9bfa8'); labels[k].textContent = col ? symOf(col) : ''; } };
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      const k = `${i},${j}`;
      const r = svg('rect', { x: i * s + 1, y: j * s + 1, width: s - 2, height: s - 2, rx: 6, 'stroke-width': 2, role: 'button', 'aria-label': `case colonne ${i + 1} ligne ${j + 1}` });
      r.addEventListener('click', () => { if (v.given[k]) return; if (paint[k] === color) delete paint[k]; else paint[k] = color; draw(); ctx.persist(); });
      cells[k] = r; pic.append(r);
      const t = svg('text', { x: i * s + s / 2, y: j * s + s / 2 + 6, 'text-anchor': 'middle', 'font-size': 16, fill: '#fff', 'pointer-events': 'none' }); labels[k] = t; pic.append(t);
    }
    if (v.kind === 'axial') { if (v.axisType === 'v') pic.append(svg('line', { x1: N / 2 * s, y1: -6, x2: N / 2 * s, y2: N * s + 6, stroke: '#A94043', 'stroke-width': 4 })); else pic.append(svg('line', { x1: -6, y1: N / 2 * s, x2: N * s + 6, y2: N / 2 * s, stroke: '#A94043', 'stroke-width': 4 })); }
    else pic.append(svg('circle', { cx: N / 2 * s, cy: N / 2 * s, r: 8, fill: '#D5AC68', stroke: '#896347', 'stroke-width': 2 }));
    draw();
    const pal = h('div', { class: 'row' }, h('span', {}, 'Cristal : '), ...v.palette.map((c, ci) => { const b = h('button', { class: 'swatch' + (c === color ? ' sel' : ''), style: { background: c, color: '#fff', fontSize: '1rem' }, 'aria-label': 'cristal ' + NAMES[ci] + ' ' + SYM[ci], onclick: () => { color = c; pal.querySelectorAll('.swatch').forEach(x => x.classList.toggle('sel', x === b)); } }, SYM[ci]); return b; }), h('button', { class: 'small secondary', onclick: () => { for (const k in paint) delete paint[k]; draw(); } }, 'Tout effacer'));
    const fb = h('div', { class: 'feedback' });
    const go = () => {
      const exp = v.expected; const missing = Object.keys(exp).filter(k => paint[k] !== exp[k]); const extra = Object.keys(paint).filter(k => !exp[k]);
      const ok = !missing.length && !extra.length;
      const r = { ok, feedback: ok ? 'Le vitrail brille de mille feux !' : `${missing.length} cristal(aux) manquant(s) ou de mauvaise couleur, ${extra.length} en trop.` };
      if (ctx.submit(r, fb)) { saved.item++; saved.paint = {}; ctx.persist(); setTimeout(() => { if (saved.item >= p.data.items.length) ctx.solved(h('p', {}, 'Chaque cristal et son image sont à la même distance de l’axe (ou le centre est le milieu du segment qui les joint).')); else render(); }, 900); }
    };
    root.append(h('div', { class: 'tag' }, `Vitrail ${saved.item + 1} / ${p.data.items.length} — symétrie ${v.kind === 'axial' ? 'axiale (axe rouge)' : 'centrale (centre doré)'}`), pal, h('div', { style: { overflow: 'auto' } }, pic), h('p', { class: 'muted' }, 'Les cases encadrées en noir sont fixes. Touche une case pour y poser le cristal choisi ; touche-la à nouveau pour l’enlever. Les couleurs sont aussi annoncées par leur nom au lecteur d’écran.'), h('div', { class: 'row' }, h('button', { class: 'validate', onclick: go }, 'Valider le vitrail')), fb);
  };
  render();
  return root;
}

// ---------- G1-3 Sceau magique (et sceaux experts)
export function seal(ctx) {
  const { p, saved } = ctx; saved.item ??= 0; saved.boards ??= {};
  const root = h('div');
  const render = () => {
    root.innerHTML = '';
    if (saved.item >= p.data.items.length) return;
    const s = p.data.items[saved.item];
    const given = { O: s.O }; s.P.forEach(q => { given[q.label] = { x: q.x, y: q.y }; });
    const tools = s.level === 1 ? ['point', 'erase'] : s.level === 3 ? ['ray', 'compass', 'point', 'segment', 'erase', 'code'] : ['point', 'segment', 'erase', 'code'];
    const b = createBoard({ W: s.W, H: s.H, grid: s.grid, given, polygons: [{ pts: s.P }], tools, labels: s.images.map(q => q.label), scale: 36, saved: saved.boards[saved.item] });
    saved.boards[saved.item] = b.state;
    const fb = h('div', { class: 'feedback' });
    const tol = s.grid ? 0.15 : 0.22;
    const go = () => {
      const pts = b.points();
      const wrong = s.images.filter(q => { const u = pts.find(x => x.label === q.label); return !u || dist(u, q) > tol; });
      let missingSeg = 0;
      if (s.level >= 2) missingSeg = s.segs.filter(([l1, l2]) => { const A = s.images.find(q => q.label === l1), B = s.images.find(q => q.label === l2); return !b.objects().some(o => o.type === 'segment' && ((dist(o.a, A) < tol && dist(o.b, B) < tol) || (dist(o.a, B) < tol && dist(o.b, A) < tol))); }).length;
      const ok = !wrong.length && !missingSeg;
      const r = { ok, feedback: wrong.length ? `Point(s) à revoir : ${wrong.map(q => q.label).join(', ')}. O doit être le milieu de [AA′].` : missingSeg ? `Les images des sommets sont justes ! Il manque ${missingSeg} côté(s) de la figure image.` : 'Le sceau est reconstitué !' };
      if (ctx.submit(r, fb)) {
        // correction animée : demi-tour de la figure autour de O
        const g = svg('g', {}); g.append(svg('polygon', { points: s.P.map(q => `${q.x * b.scale},${q.y * b.scale}`).join(' '), fill: 'rgba(246,215,123,.55)', stroke: '#D5AC68', 'stroke-width': 3 })); b.addOverlay(g);
        let t0 = null; const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
        const stepA = (ts) => { t0 ??= ts; const k = reduce ? 1 : Math.min(1, (ts - t0) / 1500); g.setAttribute('transform', `rotate(${180 * k} ${s.O.x * b.scale} ${s.O.y * b.scale})`); if (k < 1) requestAnimationFrame(stepA); };
        requestAnimationFrame(stepA);
        saved.item++; ctx.persist();
        setTimeout(() => { if (saved.item >= p.data.items.length) ctx.solved(h('p', {}, 'Pour chaque sommet M, O est le milieu de [MM′]. La figure image se superpose à la figure de départ par un demi-tour autour de O.')); else render(); }, 2200);
      }
    };
    root.append(h('div', { class: 'tag' }, `Niveau ${s.level}${s.level === 3 ? ' – fond blanc' : s.level === 4 ? ' – centre intérieur' : ''}`), h('p', {}, s.level === 1 ? 'Place les points ' + s.images.map(q => q.label).join(', ') + ' images des sommets par la symétrie de centre O.' : s.level === 3 ? 'Pour chaque sommet : demi-droite [AO), compas de centre O et de rayon OA, puis place A′ à l’intersection. Relie ensuite les images.' : 'Place les images des sommets puis trace les côtés de la figure image avec l’outil segment.'), b.el, h('div', { class: 'row', style: { marginTop: '.5rem' } }, h('button', { class: 'validate', onclick: go }, 'Valider la construction')), fb);
  };
  render();
  return root;
}

// ---------- G3 Droites remarquables
export function geoTask(ctx) {
  const { p, saved } = ctx; const d = p.data; const P = d.pts;
  const root = h('div');
  const labels = { mediatrice: ['M'], cercle: ['L'], hauteur: [], mediane: ['I'], gravite: ['G'] }[d.task];
  const polys = d.task === 'mediatrice' ? [{ pts: [P.A, P.B], fill: 'none' }] : [{ pts: [P.A, P.B, P.C], fill: 'rgba(197,141,98,.25)', stroke: '#896347' }];
  const b = createBoard({ W: d.W, H: d.H, grid: true, given: P, polygons: polys, tools: ['point', 'compass', 'line', 'segment', 'square', 'code', 'erase'], labels, scale: 36, saved: saved.board });
  saved.board = b.state;
  let prop = null;
  const propQ = d.task === 'mediatrice' ? h('div', { class: 'col' }, h('b', {}, 'Pourquoi la mangeoire M est-elle à égale distance de A et de B ?'), ...[
    ['ok', 'Car M appartient à la médiatrice de [AB] : tout point de la médiatrice est à égale distance des extrémités du segment.'],
    ['ko1', 'Car M est le milieu de [AB].'], ['ko2', 'Car la droite tracée est parallèle à [AB].']].map(([k, t]) => { const bt = h('button', { class: 'choice', style: { textAlign: 'left' }, onclick: () => { prop = k; propQ.querySelectorAll('.choice').forEach(x => x.classList.toggle('sel', x === bt)); } }, t); return bt; })) : null;
  const fb = h('div', { class: 'feedback' });
  const lines = () => b.objects().filter(o => o.type === 'line' || o.type === 'segment' || o.type === 'ray');
  const pt = (l) => b.points().find(x => x.label === l);
  const go = () => {
    let ok = false, msg = '';
    if (d.task === 'mediatrice') {
      const bi = bisector(P.A, P.B); const hasLine = lines().some(o => sameLine(o, bi.a, bi.b)); const M = pt('M');
      ok = hasLine && M && Math.abs(dist(M, P.A) - dist(M, P.B)) < 0.2 && prop === 'ok';
      msg = !hasLine ? 'La médiatrice n’est pas tracée : elle est perpendiculaire à [AB] et passe par son milieu. Avec le compas : deux arcs de même rayon centrés en A et B.' : !M ? 'Place la mangeoire M.' : Math.abs(dist(M, P.A) - dist(M, P.B)) >= 0.2 ? 'M doit être sur la médiatrice.' : prop !== 'ok' ? 'Choisis la bonne justification.' : '';
    } else if (d.task === 'cercle') {
      const O = circumcenter(P.A, P.B, P.C); const R = dist(O, P.A);
      const bis = [[P.A, P.B], [P.B, P.C], [P.A, P.C]].map(([u, v]) => bisector(u, v));
      const nb = bis.filter(bi => lines().some(o => sameLine(o, bi.a, bi.b))).length;
      const L = pt('L'); const circ = b.objects().some(o => o.type === 'circle' && dist(o.c, O) < 0.25 && Math.abs(o.r - R) < 0.25);
      ok = nb >= 2 && L && dist(L, O) < 0.25 && circ;
      msg = nb < 2 ? `Trace au moins deux médiatrices du triangle (${nb} trouvée(s)).` : !L || dist(L, O) >= 0.25 ? 'Place la lanterne L au point de concours des médiatrices.' : !circ ? 'Trace le cercle de centre L qui passe par les trois enclos.' : '';
    } else if (d.task === 'hauteur') {
      const H = perpendicularFoot(P.C, P.A, P.B); ok = lines().some(o => sameLine(o, P.C, H, 0.18)); msg = ok ? '' : 'La hauteur passe par C et coupe (AB) à angle droit. Prolonge (AB) si nécessaire et utilise l’équerre.';
    } else if (d.task === 'mediane') {
      const I0 = mid(P.A, P.B); const I = pt('I'); const hasL = lines().some(o => sameLine(o, P.C, I0, 0.18));
      ok = I && dist(I, I0) < 0.15 && hasL; msg = !I || dist(I, I0) >= 0.15 ? 'Place I, le milieu de [AB].' : !hasL ? 'Trace la droite (CI).' : '';
    } else if (d.task === 'gravite') {
      const G0 = centroid(P.A, P.B, P.C); const meds = [[P.A, mid(P.B, P.C)], [P.B, mid(P.A, P.C)], [P.C, mid(P.A, P.B)]].filter(([u, v]) => lines().some(o => sameLine(o, u, v, 0.18))).length;
      const G = pt('G'); ok = meds >= 2 && G && dist(G, G0) < 0.25; msg = meds < 2 ? `Trace au moins deux médianes (${meds} trouvée(s)).` : 'Place G à l’intersection des médianes.';
    }
    if (ctx.submit({ ok, feedback: ok ? 'Construction réussie !' : msg }, fb)) {
      if (d.task === 'gravite') { const g = svg('g'); g.append(svg('polygon', { points: [P.A, P.B, P.C].map(q => `${q.x * b.scale},${q.y * b.scale}`).join(' '), fill: 'rgba(246,215,123,.6)' })); const G0 = centroid(P.A, P.B, P.C); g.append(svg('animateTransform', { attributeName: 'transform', type: 'rotate', values: `8 ${G0.x * b.scale} ${G0.y * b.scale};-6 ${G0.x * b.scale} ${G0.y * b.scale};3 ${G0.x * b.scale} ${G0.y * b.scale};0 ${G0.x * b.scale} ${G0.y * b.scale}`, dur: '2s', fill: 'freeze' })); b.addOverlay(g); }
      ctx.solved(h('p', {}, { mediatrice: 'La médiatrice de [AB] est perpendiculaire à [AB] en son milieu ; tout point de la médiatrice est à égale distance de A et B (propriété caractéristique).', cercle: 'Les médiatrices sont concourantes au centre du cercle circonscrit, à égale distance des trois sommets.', hauteur: 'Une hauteur passe par un sommet et est perpendiculaire au côté opposé ; elle peut être extérieure au triangle.', mediane: 'La médiane (CI) partage le triangle en deux triangles de même aire : même hauteur, bases égales.', gravite: 'Les médianes sont concourantes au centre de gravité : le triangle tient en équilibre en ce point.' }[d.task]));
    }
  };
  root.append(b.el, propQ || '', h('div', { class: 'row', style: { marginTop: '.5rem' } }, h('button', { class: 'validate', onclick: go }, 'Valider la construction')), fb);
  return root;
}
