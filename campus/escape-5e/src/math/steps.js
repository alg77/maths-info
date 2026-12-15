// Calcul pas à pas d'une expression numérique selon les priorités opératoires du livret.
// Produit, pour chaque étape, les calculs « candidats » (bons et pièges) et le calcul prioritaire.
import { parse } from './expr.js';
import { fmt } from './rational.js';

const SYM = { add: '+', sub: '−', mul: '×', div: '÷' };

function clone(n) { return JSON.parse(JSON.stringify(n, (k, v) => (v && v.constructor && v.constructor.name === 'Q') ? { __q: [v.n, v.d] } : v)); }

export function renderTokens(node, out = []) {
  switch (node.k) {
    case 'num': out.push({ t: 'num', text: fmt(node.v), node }); break;
    case 'group': out.push({ t: 'p', text: node.br }); renderTokens(node.a, out); out.push({ t: 'p', text: node.br === '[' ? ']' : ')' }); break;
    case 'neg': out.push({ t: 'p', text: '−' }); renderTokens(node.a, out); break;
    default: renderTokens(node.a, out); out.push({ t: 'op', text: SYM[node.k], node }); renderTokens(node.b, out);
  }
  return out;
}
export const renderExpr = (node) => renderTokens(node).map(t => t.text).join(' ').replace(/([(\[]) /g, '$1').replace(/ ([)\]])/g, '$1');

function compute(node) {
  const { a, b } = node;
  switch (node.k) { case 'add': return a.v.add(b.v); case 'sub': return a.v.sub(b.v); case 'mul': return a.v.mul(b.v); case 'div': return a.v.div(b.v); }
}

function candidates(tree) {
  const toks = renderTokens(tree);
  const res = [];
  toks.forEach((tk, i) => {
    if (tk.t !== 'op') return;
    let l = i - 1; while (l >= 0 && toks[l].t !== 'num') { if (toks[l].t === 'op') { l = -1; break; } l--; }
    let r = i + 1; while (r < toks.length && toks[r].t !== 'num') { if (toks[r].t === 'op') { r = toks.length; break; } r++; }
    if (l < 0 || r >= toks.length) return;
    const ok = tk.node.a === toks[l].node && tk.node.b === toks[r].node;
    res.push({ label: `${toks[l].text} ${tk.text} ${toks[r].text}`, ok, node: tk.node });
  });
  return res;
}

function replaceNode(tree, target, value) {
  // remplace target par un nombre ; dégroupe les parenthèses devenues inutiles
  function rec(n) {
    if (n === target) return { k: 'num', v: value };
    if (n.k === 'num') return n;
    if (n.k === 'group') { const inner = rec(n.a); return inner.k === 'num' ? inner : { ...n, a: inner }; }
    if (n.k === 'neg') return { ...n, a: rec(n.a) };
    return { ...n, a: rec(n.a), b: rec(n.b) };
  }
  return rec(tree);
}

// Renvoie { start, steps:[{expr, candidates:[{label,ok}], result, after}], value }
export function computeSteps(src) {
  let tree = parse(src);
  const steps = [];
  let guard = 0;
  while (tree.k !== 'num' && guard++ < 30) {
    if (tree.k === 'group') { tree = tree.a; continue; }
    const c = candidates(tree);
    const good = c.filter(x => x.ok);
    if (!good.length) throw new Error('Aucun calcul réductible');
    // le calcul « attendu » est le premier prioritaire de gauche à droite (crochets/parenthèses intérieures d'abord : garanti par l'arbre)
    const chosen = good[0];
    const value = compute(chosen.node);
    const before = renderExpr(tree);
    const nextTree = replaceNode(tree, chosen.node, value);
    steps.push({
      expr: before,
      candidates: c.map(x => ({ label: x.label, ok: x.ok })),
      expected: chosen.label,
      result: value.toString(),
      resultFr: fmt(value),
      after: renderExpr(nextTree),
    });
    tree = nextTree;
  }
  return { start: renderExpr(parse(src)), steps, value: tree.v.toString(), valueFr: fmt(tree.v) };
}

// Forme canonique structurelle (commutativité de + et ×, parenthèses superflues ignorées)
export function structuralKey(src) {
  function key(n) {
    switch (n.k) {
      case 'num': return n.v.toString();
      case 'var': return n.v;
      case 'group': return key(n.a);
      case 'neg': return `neg(${key(n.a)})`;
      case 'pow': return `pow(${key(n.a)},${n.e})`;
      case 'add': case 'mul': {
        const flat = []; (function f(x) { const y = x.k === 'group' ? x.a : x; if (y.k === n.k) { f(y.a); f(y.b); } else flat.push(key(y)); })(n);
        return `${n.k}(${flat.sort().join(',')})`;
      }
      default: return `${n.k}(${key(n.a)},${key(n.b)})`;
    }
  }
  return key(parse(src));
}
