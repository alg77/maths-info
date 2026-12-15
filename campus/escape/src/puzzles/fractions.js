// Mécaniques sur les fractions : tablettes équivalentes, rangement, addition/soustraction.
import { h, svg, draggable, frac } from '../ui/dom.js';
import { mathInput } from '../ui/mathinput.js';
import { validate } from '../math/validators.js';
import { Q } from '../math/rational.js';
import { createRng } from '../core/rng.js';

// Tablette de chocolat : d carreaux dont n colorés, disposés en grille
export function tablet(n, d, { w = 150 } = {}) {
  let cols = d, rows = 1;
  for (let c = Math.ceil(Math.sqrt(d)); c <= d; c++) if (d % c === 0) { cols = c; rows = d / c; break; }
  const cw = w / cols, ch = Math.min(28, 90 / rows);
  const s = svg('svg', { viewBox: `0 0 ${w + 8} ${rows * ch + 8}`, width: w + 8, height: rows * ch + 8, role: 'img', 'aria-label': `tablette : ${n} carreaux colorés sur ${d}` });
  let k = 0;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { s.append(svg('rect', { x: 4 + c * cw, y: 4 + r * ch, width: cw - 2, height: ch - 2, rx: 3, fill: k < n ? '#80513C' : '#F4D6AD', stroke: '#5a3a2a', 'stroke-width': 1 })); k++; }
  return s;
}

export function fractionMatch(ctx) {
  const { p, saved, app } = ctx;
  saved.stage ??= 0;
  const root = h('div');
  const render = () => {
    root.innerHTML = '';
    if (saved.stage === 0) {
      const cards = [];
      p.data.pairs.forEach((pr, i) => { cards.push({ id: 'a' + i, pair: i, f: pr.a }); cards.push({ id: 'b' + i, pair: i, f: pr.b }); });
      // ordre d'affichage déterministe (graine) : mélange stocké
      saved.order ??= createRng(app.state.seed + '|' + p.id).shuffle(cards.map(c => c.id));
      const ordered = saved.order.map(id => cards.find(c => c.id === id));
      const links = {}; let sel = null; const colors = ['#C5A3ED', '#70D8C8', '#F6D77B', '#D78895'];
      const grid = h('div', { class: 'cards' });
      const redraw = () => {
        grid.innerHTML = '';
        ordered.forEach(c => {
          const linkedTo = links[c.id];
          const pairKey = linkedTo ? [c.id, linkedTo].sort().join('|') : null;
          const allPairs = [...new Set(Object.keys(links).map(k => [k, links[k]].sort().join('|')))];
          const b = h('button', { class: 'card col' + (sel === c.id ? ' sel' : ''), style: { background: pairKey ? colors[allPairs.indexOf(pairKey) % 4] : '#fff', alignItems: 'center' }, 'aria-label': `tablette ${c.f.n} sur ${c.f.d}` + (linkedTo ? ', associée' : ''), onclick: () => {
            if (links[c.id]) { const o = links[c.id]; delete links[o]; delete links[c.id]; sel = null; redraw(); return; }
            if (!sel) { sel = c.id; } else if (sel === c.id) { sel = null; } else { links[sel] = c.id; links[c.id] = sel; sel = null; }
            redraw();
          } }, tablet(c.f.n, c.f.d), h('span', { class: 'muted' }, app.state.config.showFractionsOnTablets === false ? '' : `${c.f.n}/${c.f.d}`));
          grid.append(b);
        });
      };
      redraw();
      const fb = h('div', { class: 'feedback' });
      const go = () => {
        const ok = ordered.every(c => links[c.id] && ordered.find(x => x.id === links[c.id]).pair === c.pair);
        const linked = Object.keys(links).length;
        if (ctx.submit({ ok, feedback: linked < ordered.length ? 'Associe toutes les tablettes deux par deux.' : ok ? 'Toutes les tablettes sont bien rangées !' : 'Au moins une association est fausse : compare la part colorée.' }, fb)) { saved.stage = 1; ctx.persist(); setTimeout(render, 600); }
      };
      root.append(h('p', {}, 'Touche une tablette puis celle qui représente la même quantité. Touche une tablette associée pour la libérer.'), grid, h('div', { class: 'row', style: { marginTop: '.5rem' } }, h('button', { class: 'validate', onclick: go }, 'Valider les associations')), fb);
    } else {
      const ex = p.data.extra;
      const ins = ex.map(() => mathInput({ mode: 'number', width: '4.5em' }));
      const fb = h('div', { class: 'feedback' });
      const go = () => {
        const ok = ex.every((e, i) => validate('number', ins[i].value, { expected: String(e.given.n * e.den / e.given.d) }).ok);
        if (ctx.submit({ ok, feedback: ok ? 'Bons de commande complétés !' : 'Multiplie le numérateur par le même nombre que le dénominateur.' }, fb)) ctx.solved(h('div', {}, ...p.data.pairs.map(pr => h('p', {}, frac(pr.a.n, pr.a.d), ' = ', frac(pr.b.n, pr.b.d), ` (on multiplie numérateur et dénominateur par ${pr.b.d / pr.a.d})`)), ...ex.map(e => h('p', {}, frac(e.given.n, e.given.d), ' = ', frac(e.given.n * e.den / e.given.d, e.den)))));
      };
      root.append(h('p', {}, 'Complète les bons de commande avec des fractions égales :'), ...ex.map((e, i) => h('div', { class: 'row', style: { margin: '.4rem 0', fontSize: '1.3rem' } }, frac(e.given.n, e.given.d), ' = ', h('span', { class: 'col', style: { alignItems: 'center', gap: '2px' } }, ins[i].el, h('span', { style: { borderTop: '2px solid', padding: '0 .5em' } }, String(e.den))))), h('div', { class: 'row' }, h('button', { class: 'validate', onclick: go }, 'Valider')), fb);
    }
  };
  render();
  return root;
}

export function fractionOrder(ctx) {
  const { p, saved } = ctx; saved.item ??= 0;
  const root = h('div');
  const render = () => {
    root.innerHTML = '';
    if (saved.item >= p.data.items.length) return;
    const it = p.data.items[saved.item];
    const seq = []; const seqZone = h('div', { class: 'cards puzzle-zone', style: { minHeight: '80px', background: '#fbf6ea' } }); const pool = h('div', { class: 'cards' });
    const key = f => `${f.n}/${f.d}`;
    const redraw = () => {
      seqZone.innerHTML = '';
      seq.forEach((f, i) => { if (i) seqZone.append(h('span', { style: { fontSize: '1.6rem', alignSelf: 'center' } }, '<')); seqZone.append(h('button', { class: 'card sel', onclick: () => { seq.splice(i, 1); redraw(); } }, frac(f.n, f.d))); });
      if (!seq.length) seqZone.append(h('span', { class: 'muted' }, 'Place les commandes de la plus petite à la plus grande (toucher ou glisser).'));
      pool.innerHTML = '';
      it.shuffled.filter(f => !seq.includes(f)).forEach(f => { const b = h('button', { class: 'card' }, frac(f.n, f.d)); const d = draggable(b, { zones: () => [seqZone], onDrop: () => { seq.push(f); redraw(); } }); b.addEventListener('click', () => { if (!d.wasDragged()) { seq.push(f); redraw(); } }); pool.append(b); });
    };
    redraw();
    const fb = h('div', { class: 'feedback' });
    const go = () => {
      const ok = validate('order', seq.map(key), { expected: it.sorted.map(key) }).ok;
      if (ctx.submit({ ok, feedback: seq.length < it.sorted.length ? 'Place toutes les commandes.' : ok ? 'Commandes livrées dans l’ordre !' : 'L’ordre n’est pas croissant : réduis au même dénominateur pour comparer.' }, fb)) {
        saved.item++; ctx.persist();
        setTimeout(() => { if (saved.item >= p.data.items.length) { const D = p.data.items.map(x => x.sorted.reduce((a, f) => a * f.d / gcd(a, f.d), 1)); ctx.solved(h('div', {}, ...p.data.items.map((x, k) => h('p', {}, ...x.sorted.flatMap((f, i) => [i ? ' < ' : '', frac(f.n, f.d)]), `  (au dénominateur ${D[k]} : `, x.sorted.map(f => `${f.n * D[k] / f.d}/${D[k]}`).join(' < '), ')')))); } else render(); }, 600);
      }
    };
    root.append(h('div', { class: 'tag' }, `Lot ${saved.item + 1} / ${p.data.items.length}`), h('p', {}, 'Commandes reçues :'), pool, seqZone, h('div', { class: 'row' }, h('button', { class: 'validate', onclick: go }, 'Valider l’ordre')), fb);
  };
  render();
  return root;
}
const gcd = (a, b) => { while (b) [a, b] = [b, a % b]; return a; };

export function fractionCalc(ctx) {
  const { p, saved } = ctx; saved.item ??= 0;
  const root = h('div');
  const render = () => {
    root.innerHTML = '';
    if (saved.item >= p.data.items.length) return;
    const it = p.data.items[saved.item];
    const den = mathInput({ mode: 'number', width: '4.5em', placeholder: 'dén.' });
    const na = mathInput({ mode: 'number', width: '4em' }), nb = mathInput({ mode: 'number', width: '4em' });
    const res = mathInput({ mode: 'fraction', width: '6em', placeholder: 'ex. 7/12' });
    const denLbl1 = h('span', {}, '?'), denLbl2 = h('span', {}, '?');
    den.input.addEventListener('input', () => { denLbl1.textContent = denLbl2.textContent = den.raw || '?'; });
    const fb = h('div', { class: 'feedback' });
    const verb = it.op === '+' ? 'utilisée au total' : 'restante';
    const go = () => {
      const D = parseInt(den.value, 10);
      const okD = Number.isInteger(D) && D > 0 && D % it.a.d === 0 && D % it.b.d === 0;
      const okA = okD && validate('number', na.value, { expected: String(it.a.n * D / it.a.d) }).ok;
      const okB = okD && validate('number', nb.value, { expected: String(it.b.n * D / it.b.d) }).ok;
      const r3 = validate('fraction', res.value, { expected: it.result });
      const ok = okD && okA && okB && r3.ok;
      if (ctx.submit({ ok, feedback: !okD ? 'Le dénominateur commun doit être un multiple des deux dénominateurs.' : !(okA && okB) ? 'Une des fractions équivalentes est fausse.' : !r3.ok ? (r3.feedback || 'Le résultat final est faux.') : 'La machine à chocolat est réparée !' }, fb)) {
        saved.item++; ctx.persist();
        setTimeout(() => { if (saved.item >= p.data.items.length) ctx.solved(h('div', {}, ...p.data.items.map(x => h('p', {}, frac(x.a.n, x.a.d), ` ${x.op} `, frac(x.b.n, x.b.d), ' = ', frac(x.ea.n, x.den), ` ${x.op} `, frac(x.eb.n, x.den), ' = ', frac(x.raw.n, x.den), x.result !== `${x.raw.n}/${x.den}` ? [' = ', frac(...x.result.split('/'))] : '')), h('p', { class: 'muted' }, 'Toute fraction égale au résultat était acceptée.'))); else render(); }, 700);
      }
    };
    root.append(h('div', { class: 'tag' }, `Calcul ${saved.item + 1} / ${p.data.items.length}`), h('div', { class: 'puzzle-zone' },
      h('p', {}, it.op === '+' ? `Praline utilise ${it.a.n}/${it.a.d} de la cuve de chocolat noir puis ${it.b.n}/${it.b.d} de plus. Quelle fraction de la cuve est ${verb} ?` : `La cuve contient ${it.a.n}/${it.a.d} de chocolat. Praline en utilise ${it.b.n}/${it.b.d}. Quelle fraction est ${verb} ?`),
      h('div', { class: 'row', style: { fontSize: '1.4rem' } }, frac(it.a.n, it.a.d), it.op, frac(it.b.n, it.b.d)),
      h('div', { class: 'row' }, '1) Dénominateur commun : ', den.el),
      h('div', { class: 'row', style: { fontSize: '1.2rem' } }, '2) ', frac(it.a.n, it.a.d), ' = ', h('span', { class: 'col', style: { alignItems: 'center' } }, na.el, h('span', { style: { borderTop: '2px solid', padding: '0 .4em' } }, denLbl1)), '  et  ', frac(it.b.n, it.b.d), ' = ', h('span', { class: 'col', style: { alignItems: 'center' } }, nb.el, h('span', { style: { borderTop: '2px solid', padding: '0 .4em' } }, denLbl2))),
      h('div', { class: 'row' }, '3) Résultat : ', res.el),
      h('div', { class: 'row', style: { marginTop: '.5rem' } }, h('button', { class: 'validate', onclick: go }, 'Valider')), fb));
  };
  render();
  return root;
}
