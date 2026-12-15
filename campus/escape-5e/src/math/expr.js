// Analyseur syntaxique d'expressions (sans eval) + évaluation exacte + forme polynomiale normalisée.
// Grammaire : expr := term (('+'|'-') term)* ; term := factor (('×'|'÷'|implicite) factor)* ;
// factor := ('-')? power ; power := atom ('^' int | '²' | '³')* ; atom := nombre | lettre | '(' expr ')' | '[' expr ']'
import { Q } from './rational.js';

const OPS = { '+': '+', '-': '-', '−': '-', '–': '-', '×': '*', '*': '*', '·': '*', 'x*': '*', '÷': '/', '/': '/', ':': '/' };

export function tokenize(src) {
  const s = String(src).replace(/ | /g, ' ');
  const out = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (c === ' ') { i++; continue; }
    if (/[0-9]/.test(c)) {
      let j = i; while (j < s.length && /[0-9]/.test(s[j])) j++;
      if ((s[j] === ',' || s[j] === '.') && /[0-9]/.test(s[j + 1] || '')) { j++; while (j < s.length && /[0-9]/.test(s[j])) j++; }
      out.push({ t: 'num', v: s.slice(i, j) }); i = j; continue;
    }
    if (/[a-zA-Z]/.test(c)) { out.push({ t: 'var', v: c }); i++; continue; }
    if (c === '²') { out.push({ t: 'pow', v: 2 }); i++; continue; }
    if (c === '³') { out.push({ t: 'pow', v: 3 }); i++; continue; }
    if (c === '^') {
      let j = i + 1; while (s[j] === ' ') j++;
      let k = j; while (k < s.length && /[0-9]/.test(s[k])) k++;
      if (k === j) throw new SyntaxError('Exposant manquant');
      out.push({ t: 'pow', v: parseInt(s.slice(j, k), 10) }); i = k; continue;
    }
    if (c in OPS) { out.push({ t: 'op', v: OPS[c], raw: c }); i++; continue; }
    if (c === '(' || c === '[') { out.push({ t: 'lp', v: c }); i++; continue; }
    if (c === ')' || c === ']') { out.push({ t: 'rp', v: c }); i++; continue; }
    throw new SyntaxError(`Caractère non reconnu : « ${c} »`);
  }
  return out;
}

export function parse(src) {
  const toks = tokenize(src);
  let p = 0;
  const peek = () => toks[p];
  const eat = () => toks[p++];
  function expr() {
    let node = term();
    while (peek() && peek().t === 'op' && (peek().v === '+' || peek().v === '-')) {
      const op = eat().v; node = { k: op === '+' ? 'add' : 'sub', a: node, b: term() };
    }
    return node;
  }
  function startsAtom(tk) { return tk && (tk.t === 'num' || tk.t === 'var' || tk.t === 'lp'); }
  function term() {
    let node = factor();
    for (;;) {
      const tk = peek();
      if (tk && tk.t === 'op' && (tk.v === '*' || tk.v === '/')) {
        eat(); node = { k: tk.v === '*' ? 'mul' : 'div', a: node, b: factor(), explicit: true };
      } else if (startsAtom(tk)) {
        node = { k: 'mul', a: node, b: power(), explicit: false };
      } else break;
    }
    return node;
  }
  function factor() {
    const tk = peek();
    if (tk && tk.t === 'op' && tk.v === '-') { eat(); return { k: 'neg', a: factor() }; }
    if (tk && tk.t === 'op' && tk.v === '+') { eat(); return factor(); }
    return power();
  }
  function power() {
    let node = atom();
    while (peek() && peek().t === 'pow') node = { k: 'pow', a: node, e: eat().v };
    return node;
  }
  function atom() {
    const tk = eat();
    if (!tk) throw new SyntaxError('Expression incomplète');
    if (tk.t === 'num') return { k: 'num', v: Q.fromDecimalString(tk.v), raw: tk.v };
    if (tk.t === 'var') return { k: 'var', v: tk.v };
    if (tk.t === 'lp') {
      const inner = expr();
      const close = eat();
      if (!close || close.t !== 'rp') throw new SyntaxError('Parenthèse non fermée');
      if ((tk.v === '(') !== (close.v === ')')) throw new SyntaxError('Crochets et parenthèses mal appariés');
      return { k: 'group', a: inner, br: tk.v };
    }
    throw new SyntaxError('Symbole inattendu : ' + (tk.raw || tk.v));
  }
  const tree = expr();
  if (p < toks.length) throw new SyntaxError('Symbole inattendu en fin d’expression');
  return tree;
}

export function evaluate(node, env = {}) {
  switch (node.k) {
    case 'num': return node.v;
    case 'var': if (!(node.v in env)) throw new Error('Variable sans valeur : ' + node.v); return Q.of(env[node.v]);
    case 'group': return evaluate(node.a, env);
    case 'neg': return evaluate(node.a, env).neg();
    case 'add': return evaluate(node.a, env).add(evaluate(node.b, env));
    case 'sub': return evaluate(node.a, env).sub(evaluate(node.b, env));
    case 'mul': return evaluate(node.a, env).mul(evaluate(node.b, env));
    case 'div': return evaluate(node.a, env).div(evaluate(node.b, env));
    case 'pow': return evaluate(node.a, env).pow(node.e);
  }
  throw new Error('Nœud inconnu');
}
export const evalStr = (s, env) => evaluate(parse(s), env);

// ---- Polynômes multivariés à coefficients rationnels : Map clé -> Q ; clé = "a2b1" triée
function monoKey(m) { return Object.keys(m).sort().filter(v => m[v]).map(v => v + m[v]).join(''); }
function parseKey(k) { const m = {}; for (const [, v, e] of k.matchAll(/([a-zA-Z])(\d+)/g)) m[v] = +e; return m; }
function polyAdd(A, B, sign = 1) {
  const R = new Map(A);
  for (const [k, c] of B) {
    const v = (R.get(k) || new Q(0)).add(sign > 0 ? c : c.neg());
    if (v.isZero()) R.delete(k); else R.set(k, v);
  }
  return R;
}
function polyMul(A, B) {
  let R = new Map();
  for (const [ka, ca] of A) for (const [kb, cb] of B) {
    const ma = parseKey(ka), mb = parseKey(kb);
    for (const v in mb) ma[v] = (ma[v] || 0) + mb[v];
    R = polyAdd(R, new Map([[monoKey(ma), ca.mul(cb)]]));
  }
  return R;
}
export function toPoly(node) {
  switch (node.k) {
    case 'num': return node.v.isZero() ? new Map() : new Map([['', node.v]]);
    case 'var': return new Map([[node.v + '1', new Q(1)]]);
    case 'group': return toPoly(node.a);
    case 'neg': return polyAdd(new Map(), toPoly(node.a), -1);
    case 'add': return polyAdd(toPoly(node.a), toPoly(node.b));
    case 'sub': return polyAdd(toPoly(node.a), toPoly(node.b), -1);
    case 'mul': return polyMul(toPoly(node.a), toPoly(node.b));
    case 'div': {
      const d = toPoly(node.b);
      if (d.size !== 1 || !d.has('')) throw new Error('Division par une expression littérale non prise en charge');
      return polyMul(toPoly(node.a), new Map([['', new Q(1).div(d.get(''))]]));
    }
    case 'pow': { let r = new Map([['', new Q(1)]]); const b = toPoly(node.a); for (let i = 0; i < node.e; i++) r = polyMul(r, b); return r; }
  }
  throw new Error('Nœud inconnu');
}
export function polyEqual(A, B) {
  if (A.size !== B.size) return false;
  for (const [k, c] of A) if (!B.has(k) || !B.get(k).eq(c)) return false;
  return true;
}
export function equivalent(s1, s2) {
  return polyEqual(toPoly(parse(s1)), toPoly(parse(s2)));
}

// Vérifie qu'une écriture respecte les conventions de simplification du livret :
// pas de « × » explicite devant/derrière une lettre ou une parenthèse, nombre devant la lettre,
// pas de facteur 1 ni 0 inutiles, pas de produit de nombres non effectué, pas de lettre répétée dans un produit.
export function simplificationIssues(src) {
  const issues = [];
  let tree;
  try { tree = parse(src); } catch (e) { return ['Écriture illisible : ' + e.message]; }
  function factors(n, acc) {
    if (n.k === 'mul') { factors(n.a, acc); factors(n.b, acc); if (n.explicit) acc.explicit = true; }
    else acc.list.push(n);
    return acc;
  }
  function visitTerm(n) {
    if (n.k === 'add' || n.k === 'sub') { visitTerm(n.a); visitTerm(n.b); return; }
    if (n.k === 'neg') { visitTerm(n.a); return; }
    if (n.k === 'mul' || n.k === 'pow' || n.k === 'var' || n.k === 'num' || n.k === 'group') {
      const { list, explicit } = factors(n, { list: [], explicit: false });
      const hasLetterOrGroup = list.some(f => f.k !== 'num');
      if (explicit && hasLetterOrGroup) issues.push('Le signe × peut être supprimé devant une lettre ou une parenthèse.');
      const nums = list.filter(f => f.k === 'num');
      if (nums.length > 1) issues.push('Le produit des nombres n’est pas effectué.');
      if (nums.length && list.indexOf(nums[0]) !== 0) issues.push('Par convention, le nombre se place avant la lettre.');
      if (list.length > 1 && nums.some(f => f.v.eq(1))) issues.push('Le facteur 1 est inutile.');
      if (list.length > 1 && nums.some(f => f.v.isZero())) issues.push('Un produit par 0 vaut 0.');
      const vars = list.filter(f => f.k === 'var' || (f.k === 'pow' && f.a.k === 'var')).map(f => f.k === 'var' ? f.v : f.a.v);
      if (new Set(vars).size !== vars.length) issues.push('Une même lettre apparaît plusieurs fois : utilise les carrés ou les cubes.');
      list.filter(f => f.k === 'group').forEach(g => visitTerm(g.a));
    }
  }
  visitTerm(tree);
  // termes semblables non regroupés (ex. 3a + 2a)
  const terms = [];
  (function collect(n, s) { if (n.k === 'add') { collect(n.a, s); collect(n.b, s); } else if (n.k === 'sub') { collect(n.a, s); collect(n.b, -s); } else terms.push(n); })(tree, 1);
  if (terms.length > 1) {
    const keys = terms.map(t => { try { const p = toPoly(t); return p.size === 1 ? [...p.keys()][0] : null; } catch { return null; } }).filter(k => k !== null && k !== '');
    if (new Set(keys).size !== keys.length) issues.push('Des termes semblables peuvent être regroupés.');
  }
  return [...new Set(issues)];
}

// Joli affichage pour l'interface (× et ÷, exposants)
export function pretty(src) {
  return String(src).replace(/\*/g, ' × ').replace(/\//g, ' ÷ ').replace(/\^2/g, '²').replace(/\^3/g, '³').replace(/-/g, ' − ').replace(/\+/g, ' + ').replace(/\s+/g, ' ').replace(/\( /g, '(').replace(/ \)/g, ')').trim();
}
