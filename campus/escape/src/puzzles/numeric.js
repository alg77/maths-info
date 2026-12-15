// Mécaniques numériques : priorités, traductions + cadenas, distributivité, expressions littérales,
// tests d'égalité, carrés parfaits, proportionnalité, inégalité triangulaire.
import { h, svg, draggable, mathText } from '../ui/dom.js';
import { mathInput } from '../ui/mathinput.js';
import { validate } from '../math/validators.js';
import { structuralKey, computeSteps } from '../math/steps.js';
import { Q, fmt } from '../math/rational.js';

const progressLine = (i, n, label = 'Étape') => h('div', { class: 'tag' }, `${label} ${i + 1} / ${n}`);

// ---------- N1-1 Machine à engrenages
export function opsMachine(ctx) {
  const { p, saved } = ctx;
  saved.item ??= 0; saved.step ??= 0;
  const root = h('div');
  const render = () => {
    root.innerHTML = '';
    if (saved.item >= p.data.items.length) { finish(); return; }
    const it = p.data.items[saved.item];
    const stp = it.steps[saved.step];
    const history = h('div', { class: 'col', style: { fontSize: '1.3rem' } }, h('div', { class: 'math' }, 'A = ' + it.start), ...it.steps.slice(0, saved.step).map(s => h('div', { class: 'math' }, 'A = ' + s.after)));
    let chosen = null;
    const cands = h('div', { class: 'cards' }, ...stp.candidates.map(c => { const b = h('button', { class: 'choice', onclick: () => { chosen = c; cands.querySelectorAll('button').forEach(x => x.classList.remove('sel')); b.classList.add('sel'); } }, c.label); return b; }));
    const fb = h('div', { class: 'feedback' });
    const inp = mathInput({ mode: 'number', placeholder: 'résultat', onEnter: () => go() });
    const go = () => {
      if (!chosen) { ctx.info('Choisis d’abord le calcul prioritaire.', fb); return; }
      const okOp = chosen.ok;
      const okVal = okOp && validate('number', inp.value, { expected: stp.result }).ok;
      const res = { ok: okOp && okVal, feedback: !okOp ? 'Ce calcul n’est pas prioritaire : regarde les parenthèses et l’ordre des opérations.' : !okVal ? `Le calcul ${chosen.label} est bien prioritaire, mais son résultat est faux.` : 'Engrenage en place !' };
      if (ctx.submit(res, fb)) { saved.step++; if (saved.step >= it.steps.length) { saved.item++; saved.step = 0; } ctx.persist(); setTimeout(render, 600); }
    };
    root.append(progressLine(saved.item, p.data.items.length, 'Expression'), h('div', { class: 'puzzle-zone' }, h('div', { class: 'row', style: { alignItems: 'flex-start', gap: '1.5rem' } },
      h('div', { style: { flex: 1 } }, history, h('p', {}, h('b', {}, '1. Quel calcul fais-tu en premier ?')), cands, h('p', {}, h('b', {}, '2. Son résultat : ')), inp.el, h('div', { class: 'row', style: { marginTop: '.5rem' } }, h('button', { class: 'validate', onclick: go }, 'Valider')), fb),
      gearSvg(saved.step / it.steps.length))));
  };
  const finish = () => {
    root.append(gearSvg(1, true));
    ctx.solved(h('div', {}, h('p', {}, 'Correction écrite :'), ...p.data.items.map(it => h('div', { class: 'math', style: { margin: '.3rem 0' } }, ['A = ' + it.start, ...it.steps.map(s => 'A = ' + s.after)].join(' → '))), h('p', {}, 'Tu reçois l’engrenage doré ⚙️ !')));
  };
  render();
  return root;
}
function gearSvg(frac, spin) {
  const s = svg('svg', { viewBox: '0 0 120 120', width: 120, height: 120 });
  const g = svg('g', { transform: 'translate(60 60)' });
  const teeth = 10; let d = '';
  for (let i = 0; i < teeth * 2; i++) { const a = (i / (teeth * 2)) * Math.PI * 2; const r = i % 2 ? 40 : 50; d += (i ? 'L' : 'M') + (Math.cos(a) * r).toFixed(1) + ' ' + (Math.sin(a) * r).toFixed(1); }
  g.append(svg('path', { d: d + 'Z', fill: frac >= 1 ? '#D5AC68' : '#b9b2bf', stroke: '#896347', 'stroke-width': 3 }), svg('circle', { r: 14, fill: '#F7EAD4' }));
  if (spin) g.append(svg('animateTransform', { attributeName: 'transform', type: 'rotate', from: '0', to: '360', dur: '3s', repeatCount: 'indefinite', additive: 'sum' }));
  s.append(g, svg('text', { x: 60, y: 116, 'text-anchor': 'middle', 'font-size': 12 }, Math.round(frac * 100) + ' %'));
  return s;
}

// ---------- N1-2 Coffre à outils : traduction avec tuiles puis cadenas
export function translateLock(ctx) {
  const { p, saved, app } = ctx;
  saved.item ??= 0;
  const root = h('div');
  const render = () => {
    root.innerHTML = '';
    if (saved.item < p.data.items.length) {
      const it = p.data.items[saved.item];
      const seq = saved.seq ?? []; saved.seq = seq;
      const line = h('div', { class: 'expr-line math', 'aria-live': 'polite' });
      const redraw = () => { line.innerHTML = ''; seq.forEach(t => line.append(h('span', {}, t))); if (!seq.length) line.append(h('span', { class: 'muted' }, 'Touche les tuiles pour écrire l’expression…')); };
      const tiles = [...it.tiles, '+', '−', '×', '÷', '(', ')'];
      const tileBar = h('div', { class: 'cards' }, ...tiles.map(t => h('button', { class: 'tile', onclick: () => { seq.push(t); redraw(); } }, t)), h('button', { class: 'small secondary', onclick: () => { seq.pop(); redraw(); } }, '⌫'), h('button', { class: 'small secondary', onclick: () => { seq.length = 0; redraw(); } }, 'Effacer'));
      const fb = h('div', { class: 'feedback' });
      const val = mathInput({ mode: 'number', placeholder: 'résultat' });
      const go = () => {
        let okStruct = false;
        try { okStruct = structuralKey(seq.join(' ')) === structuralKey(it.expr); } catch { okStruct = false; }
        const okVal = okStruct && validate('number', val.value, { expected: it.value }).ok;
        const res = { ok: okStruct && okVal, feedback: !okStruct ? 'L’expression ne traduit pas la phrase : quelle opération est faite en dernier ?' : !okVal ? 'L’expression est juste, mais le calcul est faux.' : 'Traduction parfaite !' };
        if (ctx.submit(res, fb)) { saved.item++; saved.seq = []; ctx.persist(); setTimeout(render, 600); }
      };
      redraw();
      root.append(progressLine(saved.item, p.data.items.length, 'Fragment'), h('div', { class: 'puzzle-zone' }, h('p', { style: { fontSize: '1.2rem' } }, '« ', h('i', {}, it.phrase), ' »'), line, tileBar, h('p', {}, 'Résultat du calcul : '), val.el, h('div', { class: 'row', style: { marginTop: '.5rem' } }, h('button', { class: 'validate', onclick: go }, 'Valider')), fb));
    } else {
      const hasRule = app.hasDoc('N1:manual3');
      const fb = h('div', { class: 'feedback' });
      const code = mathInput({ mode: 'number', placeholder: 'code', width: '8em' });
      const go = () => { const res = { ok: code.value.replace(/\s/g, '') === p.data.code, feedback: 'Le cadenas reste fermé. Relis la règle du code.' }; if (ctx.submit(res, fb)) ctx.solved(h('div', {}, h('p', {}, 'Correction :'), ...p.data.items.map(i => h('div', { class: 'math' }, `${i.phrase} → ${i.expr} = ${i.value}`)), h('p', {}, `Code : ${p.data.code}. Tu obtiens la clé mécanique 🔧 !`))); };
      root.append(h('div', { class: 'puzzle-zone' }, h('h3', {}, '🔒 Le cadenas du coffre'), h('p', {}, 'Résultats trouvés : ', p.data.items.map((i, k) => `fragment ${k + 1} → ${i.value}`).join(' ; ')),
        hasRule ? h('p', { class: 'hint-box' }, '📜 ' + p.data.codeRule) : h('p', { class: 'hint-box' }, 'La règle du code est écrite sur un fragment du manuel caché dans l’atelier. Cherche-le !'),
        code.el, h('div', { class: 'row', style: { marginTop: '.5rem' } }, h('button', { class: 'validate', onclick: go }, 'Ouvrir le cadenas')), fb));
    }
  };
  render();
  return root;
}

// ---------- N1-3 Générateur : assembler les étapes de la distributivité
export function stepAssembly(ctx) {
  const { p, saved } = ctx;
  saved.item ??= 0;
  const root = h('div');
  const render = () => {
    root.innerHTML = '';
    if (saved.item >= p.data.items.length) return;
    const it = p.data.items[saved.item];
    const seq = [];
    const seqZone = h('div', { class: 'col puzzle-zone', style: { minHeight: '140px', background: '#fbf6ea' } });
    const pool = h('div', { class: 'cards' });
    const redraw = () => {
      seqZone.innerHTML = ''; seqZone.append(h('div', { class: 'math', style: { fontSize: '1.3rem' } }, it.start));
      seq.forEach((c, i) => seqZone.append(h('button', { class: 'card sel math', onclick: () => { seq.splice(i, 1); redraw(); } }, '= ' + c.text)));
      if (!seq.length) seqZone.append(h('span', { class: 'muted' }, 'Touche (ou fais glisser) les étapes dans l’ordre. Touche une étape placée pour la retirer.'));
      pool.innerHTML = '';
      it.cards.filter(c => !seq.includes(c)).forEach(c => { const b = h('button', { class: 'card math' }, c.text); const d = draggable(b, { zones: () => [seqZone], onDrop: () => { seq.push(c); redraw(); } }); b.addEventListener('click', () => { if (!d.wasDragged()) { seq.push(c); redraw(); } }); pool.append(b); });
    };
    redraw();
    const fb = h('div', { class: 'feedback' });
    const res = mathInput({ mode: 'number', placeholder: 'résultat final' });
    const go = () => {
      const okOrder = seq.length === it.order.length && seq.every((c, i) => c.id === it.order[i]);
      const okVal = validate('number', res.value, { expected: it.value }).ok;
      const r = { ok: okOrder && okVal, feedback: !okOrder ? (seq.some(c => c.id.startsWith('X')) ? 'Une étape choisie n’est pas correcte : chaque terme doit être multiplié.' : 'Les étapes ne sont pas complètes ou pas dans le bon ordre.') : !okVal ? 'Les étapes sont justes mais le résultat final est faux.' : 'Le générateur ronronne !' };
      if (ctx.submit(r, fb)) { saved.item++; ctx.persist(); if (saved.item >= p.data.items.length) ctx.solved(h('div', {}, ...p.data.items.map(d => h('div', { class: 'math', style: { margin: '.3rem 0' } }, d.start + ' = ' + d.order.map(id => d.cards.find(c => c.id === id).text).join(' = ') + ' = ' + d.valueFr)), h('p', {}, 'Le générateur redémarre : le cristal rouge de l’énergie apparaît !'))); else setTimeout(render, 600); }
    };
    root.append(progressLine(saved.item, p.data.items.length, 'Calcul'), seqZone, h('p', {}, 'Étapes disponibles :'), pool, h('p', {}, 'Résultat final : '), res.el, h('div', { class: 'row', style: { marginTop: '.5rem' } }, h('button', { class: 'validate', onclick: go }, 'Valider')), fb);
  };
  render();
  return root;
}

// ---------- N2-1 Machine à guirlandes
export function garland(ctx) {
  const { p, saved } = ctx; const g = p.data;
  saved.stage ??= 0;
  const root = h('div');
  const pic = svg('svg', { viewBox: '0 0 520 200', class: 'board', width: 520 });
  if (g.kind === 'garland') {
    [1, 2, 3].forEach((n, row) => {
      const y = 35 + row * 60; let x = 20;
      pic.append(svg('text', { x: 4, y: y + 5, 'font-size': 13 }, `x=${n}`));
      x = 50;
      const star = (cx) => pic.append(svg('path', { d: starPath(cx, y, 9, 4), fill: '#D5AC68', stroke: '#896347' }));
      for (let e = 0; e < Math.ceil(g.m / 2); e++) { star(x); x += 22; }
      for (let s = 0; s < n; s++) { pic.append(svg('rect', { x: x - 6, y: y - 14, width: g.k * 22 + 2, height: 28, rx: 8, fill: 'none', stroke: '#8059AB', 'stroke-dasharray': '4 3' })); for (let k = 0; k < g.k; k++) { star(x + 6); x += 22; } x += 8; }
      for (let e = 0; e < Math.floor(g.m / 2); e++) { star(x); x += 22; }
      pic.append(svg('text', { x: 470, y: y + 5, 'font-size': 13 }, n === 3 ? '…' : ''));
    });
  } else {
    pic.append(svg('rect', { x: 120, y: 40, width: 280, height: 110, fill: '#F7EAD4', stroke: '#A94043', 'stroke-width': 4 }), svg('text', { x: 260, y: 32, 'text-anchor': 'middle', 'font-size': 18 }, 'x m'), svg('text', { x: 410, y: 100, 'font-size': 18 }, `${g.w} m`));
  }
  const fb = h('div', { class: 'feedback' });
  const expr = mathInput({ mode: 'expr', placeholder: 'expression en x', width: '12em', letters: ['x'] });
  const val = mathInput({ mode: 'number', placeholder: 'valeur' });
  const render = () => {
    root.innerHTML = '';
    root.append(h('p', {}, g.text), pic);
    if (saved.stage === 0) {
      const go = () => { const r = validate('expression', expr.value, { expected: g.expected, vars: ['x'] }); if (ctx.submit({ ...r, feedback: r.feedback || (r.ok ? 'Expression correcte !' : 'Cette expression ne donne pas le bon nombre pour toutes les valeurs de x. Teste-la avec x = 1 et x = 2.') }, fb)) { saved.stage = 1; saved.expr = expr.raw; ctx.persist(); setTimeout(render, 500); } };
      root.append(h('p', {}, h('b', {}, g.kind === 'garland' ? 'Exprime le nombre d’étoiles en fonction de x : ' : 'Exprime la longueur de guirlande (le périmètre) en fonction de x : ')), expr.el, h('div', { class: 'row', style: { marginTop: '.5rem' } }, h('button', { class: 'validate', onclick: go }, 'Valider l’expression')), fb);
    } else {
      const go = () => { const r = validate('number', val.value, { expected: g.value }); if (ctx.submit({ ...r, feedback: r.ok ? 'La machine produit exactement la bonne guirlande !' : `Remplace x par ${g.xValue} dans ton expression, sans oublier le × sous-entendu.` }, fb)) ctx.solved(h('div', {}, h('p', { class: 'math' }, `Expression : ${g.expected}. Pour x = ${g.xValue} : ${g.expected.replace('x', ' × ' + g.xValue)} = ${g.value}.`))); };
      root.append(h('p', { class: 'ok' }, `✔ Ton expression : ${saved.expr || g.expected}`), h('p', {}, h('b', {}, `La commande demande x = ${g.xValue}. ${g.kind === 'garland' ? 'Combien d’étoiles faut-il ?' : 'Quelle longueur de guirlande (en m) ?'}`)), val.el, h('div', { class: 'row', style: { marginTop: '.5rem' } }, h('button', { class: 'validate', onclick: go }, 'Lancer la machine')), fb);
    }
  };
  render();
  return root;
}
export function starPath(cx, cy, R, r) { let d = ''; for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 - Math.PI / 2; const rr = i % 2 ? r : R; d += (i ? 'L' : 'M') + (cx + Math.cos(a) * rr).toFixed(1) + ' ' + (cy + Math.sin(a) * rr).toFixed(1); } return d + 'Z'; }

// ---------- N2-2 Circuits littéraux
export function simplify(ctx) {
  const { p, saved } = ctx; saved.item ??= 0;
  const root = h('div');
  const render = () => {
    root.innerHTML = '';
    if (saved.item >= p.data.items.length) return;
    const it = p.data.items[saved.item];
    const letters = [...new Set((it.src.match(/[a-z]/g) || []))];
    const inp = mathInput({ mode: 'expr', placeholder: 'écriture simplifiée', width: '12em', letters: letters.length ? letters : ['a'], onEnter: () => go() });
    const fb = h('div', { class: 'feedback' });
    const go = () => {
      const r = validate('expression', inp.value, { expected: it.exp, simplified: true });
      if (ctx.submit({ ...r, feedback: r.feedback || (r.ok ? 'Circuit réparé !' : 'Cette écriture n’est pas égale à l’expression de départ.') }, fb)) { saved.item++; ctx.persist(); if (saved.item >= p.data.items.length) ctx.solved(h('div', {}, ...p.data.items.map(i => h('div', { class: 'math' }, `${i.src} = ${i.exp}`)))); else setTimeout(render, 600); }
    };
    root.append(progressLine(saved.item, p.data.items.length, 'Circuit'), h('div', { class: 'puzzle-zone' }, h('div', { class: 'expr-line math' }, it.src), h('p', {}, 'Écris l’expression la plus simple possible :'), inp.el, h('div', { class: 'row', style: { marginTop: '.5rem' } }, h('button', { class: 'validate', onclick: go }, 'Valider')), fb, h('p', { class: 'muted' }, 'Le jeu distingue une écriture juste mais non simplifiée d’une écriture fausse.')));
  };
  render();
  return root;
}

// ---------- N2-3 Synchronisation : tester une égalité
export function equalityTest(ctx) {
  const { p, saved } = ctx; saved.item ??= 0;
  const root = h('div');
  const render = () => {
    root.innerHTML = '';
    if (saved.item >= p.data.tests.length) return;
    const t = p.data.tests[saved.item];
    const L = mathInput({ mode: 'number', placeholder: 'membre de gauche' }), R = mathInput({ mode: 'number', placeholder: 'membre de droite' });
    let concl = null;
    const cb = h('div', { class: 'row' }, ...['vraie', 'fausse'].map(v => { const b = h('button', { class: 'choice', onclick: () => { concl = v; cb.querySelectorAll('button').forEach(x => x.classList.toggle('sel', x === b)); } }, 'L’égalité est ' + v); return b; }));
    const bal = balanceSvg(null);
    const fb = h('div', { class: 'feedback' });
    const go = () => {
      const okL = validate('number', L.value, { expected: t.L }).ok, okR = validate('number', R.value, { expected: t.R }).ok, okC = concl === (t.ok ? 'vraie' : 'fausse');
      const r = { ok: okL && okR && okC, feedback: !okL ? 'Le membre de gauche est mal calculé.' : !okR ? 'Le membre de droite est mal calculé.' : !concl ? 'Choisis ta conclusion.' : !okC ? 'Compare bien les deux résultats avant de conclure.' : 'Synchronisation réussie !' };
      if (ctx.submit(r, fb)) { bal.replaceWith(balanceSvg(t.L - t.R)); saved.item++; ctx.persist(); setTimeout(() => { if (saved.item >= p.data.tests.length) ctx.solved(h('div', {}, ...p.data.tests.map(x => h('p', { class: 'math' }, `Pour x = ${x.x} : d’une part ${p.data.left} = ${x.L}, d’autre part ${p.data.right} = ${x.R}. L’égalité est ${x.ok ? 'vraie' : 'fausse'}.`)), h('p', {}, 'On n’a pas résolu d’équation : on a seulement testé des valeurs.'))); else render(); }, 1400); }
    };
    root.append(progressLine(saved.item, p.data.tests.length, 'Test'), h('div', { class: 'puzzle-zone' }, h('div', { class: 'expr-line math' }, `${p.data.left} = ${p.data.right}`), h('p', {}, h('b', {}, `Teste pour x = ${t.x}`)),
      h('div', { class: 'row', style: { alignItems: 'flex-start', gap: '1.5rem' } }, h('div', { class: 'col' }, h('span', {}, 'D’une part : ' + p.data.left + ' ='), L.el, h('span', {}, 'D’autre part : ' + p.data.right + ' ='), R.el, cb, h('div', { class: 'row' }, h('button', { class: 'validate', onclick: go }, 'Valider')), fb), bal)));
  };
  render();
  return root;
}
function balanceSvg(diff) {
  const tilt = diff == null ? 0 : diff === 0 ? 0 : diff > 0 ? 10 : -10;
  const s = svg('svg', { viewBox: '0 0 200 150', width: 200, height: 150 });
  s.append(svg('rect', { x: 95, y: 40, width: 10, height: 95, fill: '#896347' }), svg('rect', { x: 60, y: 135, width: 80, height: 10, rx: 4, fill: '#896347' }));
  const g = svg('g', { transform: `rotate(${tilt} 100 40)` });
  g.append(svg('rect', { x: 20, y: 36, width: 160, height: 8, rx: 4, fill: '#D5AC68' }), svg('path', { d: 'M10 70 L50 70 L44 82 L16 82 Z', fill: '#C5A3ED' }), svg('path', { d: 'M150 70 L190 70 L184 82 L156 82 Z', fill: '#70D8C8' }), svg('line', { x1: 30, y1: 44, x2: 30, y2: 70, stroke: '#2b2433' }), svg('line', { x1: 170, y1: 44, x2: 170, y2: 70, stroke: '#2b2433' }));
  s.append(g);
  if (diff != null) s.append(svg('text', { x: 100, y: 20, 'text-anchor': 'middle', 'font-size': 14, fill: diff === 0 ? '#2f7a4f' : '#A94043' }, diff === 0 ? 'équilibre !' : 'déséquilibre'));
  return s;
}

// ---------- Défis rapides (carrés parfaits, automatismes)
export function quickChallenges(ctx) {
  const { p, saved } = ctx; saved.item ??= 0;
  const root = h('div');
  const render = () => {
    root.innerHTML = '';
    if (saved.item >= p.data.items.length) return;
    const it = p.data.items[saved.item];
    const fb = h('div', { class: 'feedback' });
    let ans = null; let inp = null;
    const zone = h('div', { class: 'puzzle-zone' }, h('p', { style: { fontSize: '1.3rem' } }, it.q));
    if (it.choices) zone.append(h('div', { class: 'row' }, ...it.choices.map(c => { const b = h('button', { class: 'choice', onclick: () => { ans = c; zone.querySelectorAll('.choice').forEach(x => x.classList.toggle('sel', x === b)); } }, c); return b; })));
    else { inp = mathInput({ mode: 'number', onEnter: () => go() }); zone.append(inp.el); }
    const go = () => { const v = it.choices ? ans : inp.value; const r = { ok: v != null && validate('number', v, { expected: it.a }).ok }; if (ctx.submit(r, fb)) { zone.append(squareGrid(it.n)); saved.item++; ctx.persist(); setTimeout(() => { if (saved.item >= p.data.items.length) ctx.solved(h('p', {}, 'Carrés parfaits à connaître : 0, 1, 4, 9, 16, 25, 36, 49, 64, 81, 100, 121, 144.')); else render(); }, 1300); } };
    zone.append(h('div', { class: 'row', style: { marginTop: '.5rem' } }, h('button', { class: 'validate', onclick: go }, 'Valider')), fb);
    root.append(progressLine(saved.item, p.data.items.length, 'Défi'), zone);
  };
  render();
  return root;
}
function squareGrid(n) {
  const s = svg('svg', { viewBox: `0 0 ${n * 12 + 4} ${n * 12 + 4}`, width: Math.min(160, n * 14), height: Math.min(160, n * 14) });
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) s.append(svg('rect', { x: 2 + i * 12, y: 2 + j * 12, width: 11, height: 11, fill: '#C5A3ED' }));
  return h('div', { class: 'row' }, s, h('span', { class: 'math' }, `${n} × ${n} = ${n * n} = ${n}²`));
}

// ---------- D1 Recette
export function recipe(ctx) {
  const { p, saved, app } = ctx; saved.item ??= 0;
  const root = h('div');
  const render = () => {
    root.innerHTML = '';
    const found = app.hasDoc('D1:grimoire'), orders = app.hasDoc('D1:orders');
    if (!found || !orders) { root.append(h('div', { class: 'hint-box' }, !found ? '📖 Il te manque la recette : cherche le grimoire dans la cuisine.' : '🧾 Il te manque les bons de commande : cherche-les dans la cuisine.')); return; }
    if (saved.item >= p.data.items.length) return;
    const it = p.data.items[saved.item];
    const ins = { farine: mathInput({ mode: 'number', width: '6em' }), beurre: mathInput({ mode: 'number', width: '6em' }), sucre: mathInput({ mode: 'number', width: '6em' }) };
    const fb = h('div', { class: 'feedback' });
    const method = h('textarea', { rows: 2, placeholder: 'Ton raisonnement (double, moitié, addition, passage à l’unité…) — à recopier dans le carnet', style: { width: '100%' } });
    const tbl = h('table', { class: 'report', style: { maxWidth: '520px' } }, h('tr', {}, h('th', {}, 'Biscuits'), h('th', {}, 'Farine (g)'), h('th', {}, 'Beurre (g)'), h('th', {}, 'Sucre (g)')), h('tr', {}, h('td', {}, '12'), h('td', {}, '180'), h('td', {}, '60'), h('td', {}, '40')), h('tr', {}, h('td', {}, String(it.n)), h('td', {}, ins.farine.el), h('td', {}, ins.beurre.el), h('td', {}, ins.sucre.el)));
    const go = () => {
      const bad = ['farine', 'beurre', 'sucre'].filter(k => !validate('number', ins[k].value, { expected: it[k] }).ok);
      const r = { ok: !bad.length, feedback: bad.length ? `Quantité à revoir : ${bad.join(', ')}. Les quantités doivent être proportionnelles au nombre de biscuits.` : 'La balance est parfaitement réglée !' };
      if (ctx.submit(r, fb)) { saved.item++; ctx.persist(); setTimeout(() => { if (saved.item >= p.data.items.length) ctx.solved(h('div', {}, ...p.data.items.map(x => h('p', {}, `Pour ${x.n} biscuits (${x.n / 12 >= 1 ? x.n / 12 + ' fois' : 'la moitié de'} 12, ou 15 g de farine par biscuit) : ${x.farine} g de farine, ${x.beurre} g de beurre, ${x.sucre} g de sucre.`)), h('p', {}, 'Toutes les méthodes justes sont acceptées : double, moitié, addition de colonnes, passage à l’unité…'))); else render(); }, 700); }
    };
    root.append(progressLine(saved.item, p.data.items.length, 'Commande'), h('div', { class: 'puzzle-zone' }, h('p', {}, h('b', {}, `Bon de commande : ${it.n} biscuits étoilés`)), tbl, method, h('div', { class: 'row', style: { marginTop: '.5rem' } }, h('button', { class: 'validate', onclick: go }, '⚖️ Régler la balance')), fb));
  };
  render();
  root.addEventListener('refresh', render);
  return root;
}

// ---------- G3-1 Charpente triangulaire
export function triangleBeams(ctx) {
  const { p, saved } = ctx; saved.item ??= 0;
  const root = h('div');
  const render = () => {
    root.innerHTML = '';
    if (saved.item >= p.data.items.length) return;
    const it = p.data.items[saved.item];
    const max = mathInput({ mode: 'number', width: '5em' }), sum = mathInput({ mode: 'number', width: '5em' });
    let ch = null;
    const choices = h('div', { class: 'row' }, ...[['constructible', 'constructible'], ['aplati', 'aplati'], ['impossible', 'non constructible']].map(([v, l]) => { const b = h('button', { class: 'choice', onclick: () => { ch = v; choices.querySelectorAll('button').forEach(x => x.classList.toggle('sel', x === b)); } }, 'Triangle ' + l); return b; }));
    const pic = svg('svg', { viewBox: '0 0 320 150', class: 'board', width: 320 });
    it.beams.forEach((b, i) => pic.append(svg('rect', { x: 10, y: 15 + i * 40, width: b * 30, height: 16, rx: 4, fill: '#C58D62', stroke: '#896347' }), svg('text', { x: 16 + b * 30, y: 28 + i * 40, 'font-size': 14 }, b + ' m')));
    const fb = h('div', { class: 'feedback' });
    const go = () => {
      const okM = validate('number', max.value, { expected: it.max }).ok, okS = validate('number', sum.value, { expected: it.sum }).ok, okC = ch === it.status;
      const r = { ok: okM && okS && okC, feedback: !okM ? 'Repère bien la plus grande longueur.' : !okS ? 'Calcule la somme des deux autres longueurs.' : !okC ? 'Compare la plus grande longueur à la somme des deux autres.' : 'Justification correcte !' };
      if (ctx.submit(r, fb)) { pic.replaceWith(triangleAnim(it)); saved.item++; ctx.persist(); setTimeout(() => { if (saved.item >= p.data.items.length) ctx.solved(h('div', {}, ...p.data.items.map(x => h('p', {}, `${x.beams.join(', ')} : ${x.max} ${x.status === 'constructible' ? '<' : x.status === 'aplati' ? '=' : '>'} ${x.sum} → ${x.status === 'impossible' ? 'non constructible' : x.status}.`)))); else render(); }, 1800); }
    };
    root.append(progressLine(saved.item, p.data.items.length, 'Lot de poutres'), h('div', { class: 'puzzle-zone' }, pic, h('div', { class: 'row' }, 'Plus grande longueur :', max.el, 'Somme des deux autres :', sum.el), choices, h('div', { class: 'row', style: { marginTop: '.5rem' } }, h('button', { class: 'validate', onclick: go }, 'Justifier et construire')), fb));
  };
  render();
  return root;
}
function triangleAnim(it) {
  const [a, b, c] = it.beams.slice().sort((x, y) => x - y); const sc = 25;
  const s = svg('svg', { viewBox: '0 0 320 170', class: 'board', width: 320 });
  const base = c * sc; const x0 = 40, y0 = 150;
  if (it.status === 'impossible') { s.append(svg('line', { x1: x0, y1: y0, x2: x0 + base, y2: y0, stroke: '#896347', 'stroke-width': 6 }), svg('line', { x1: x0, y1: y0, x2: x0 + a * sc * 0.7, y2: y0 - a * sc * 0.7, stroke: '#C58D62', 'stroke-width': 6 }), svg('line', { x1: x0 + base, y1: y0, x2: x0 + base - b * sc * 0.7, y2: y0 - b * sc * 0.7, stroke: '#C58D62', 'stroke-width': 6 }), svg('text', { x: 160, y: 30, 'text-anchor': 'middle', fill: '#A94043' }, 'Les poutres ne se rejoignent pas !')); return s; }
  const x = (a * a - b * b + c * c) / (2 * c); const yy = Math.sqrt(Math.max(0, a * a - x * x));
  s.append(svg('polygon', { points: `${x0},${y0} ${x0 + base},${y0} ${x0 + x * sc},${y0 - yy * sc}`, fill: '#F4D6AD', stroke: '#896347', 'stroke-width': 5 }), svg('text', { x: 160, y: 20, 'text-anchor': 'middle' }, it.status === 'aplati' ? 'Triangle aplati : les points sont alignés.' : 'La charpente tient !'));
  return s;
}
