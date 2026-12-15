// Validateurs pédagogiques. Chaque validateur renvoie { ok, feedback?, partial? }.
// Aucune comparaison naïve de chaînes, aucun eval.
import { Q } from './rational.js';
import { parse, evaluate, toPoly, polyEqual, simplificationIssues } from './expr.js';

function readNumber(input) {
  const s = String(input ?? '').trim().replace(/\s+/g, '').replace('−', '-');
  if (!s) return { err: 'Réponse vide.' };
  try {
    // accepte nombres, fractions et petites expressions numériques
    return { q: evaluate(parse(s)) };
  } catch (e) { return { err: 'Écriture non reconnue.' }; }
}

export const validators = {
  // Égalité numérique exacte, ou tolérance explicite { tol: 0.05 }
  number(input, spec) {
    const r = readNumber(input); if (r.err) return { ok: false, feedback: r.err };
    const exp = Q.of(spec.expected);
    if (spec.tol != null) return { ok: Math.abs(r.q.toNumber() - exp.toNumber()) <= spec.tol + 1e-12 };
    if (!spec.allowExpr) {
      // la réponse doit être écrite comme un nombre (pas un calcul)
      if (!/^-?\d+([.,]\d+)?(\/\d+)?$/.test(String(input).trim().replace(/\s+/g, '').replace('−', '-'))) return { ok: false, feedback: 'Donne le résultat sous forme d’un nombre (pas d’un calcul).' };
    }
    return { ok: r.q.eq(exp) };
  },
  // Fraction exacte ; form: 'any' | 'irreducible' | {den: n}
  fraction(input, spec) {
    const s = String(input ?? '').trim().replace(/\s+/g, '');
    const m = s.match(/^(-?\d+)\/(\d+)$/);
    const r = readNumber(s); if (r.err) return { ok: false, feedback: r.err };
    if (!r.q.eq(Q.of(spec.expected))) return { ok: false };
    if (spec.form === 'irreducible' && m && Q.of(s).n !== +m[1]) return { ok: false, feedback: 'La valeur est juste, mais la fraction peut être simplifiée.', partial: true };
    if (spec.form && spec.form.den) {
      if (!m || +m[2] !== spec.form.den) return { ok: false, feedback: `La valeur est juste, mais écris-la avec le dénominateur ${spec.form.den}.`, partial: true };
    }
    if (spec.requireFraction && !m && !/^-?\d+$/.test(s)) return { ok: false, feedback: 'Écris le résultat sous forme de fraction.', partial: true };
    return { ok: true };
  },
  // Expression littérale équivalente ; spec.simplified : forme simplifiée exigée
  expression(input, spec) {
    let p;
    try { p = toPoly(parse(input)); } catch (e) { return { ok: false, feedback: 'Écriture non reconnue : ' + e.message }; }
    if (spec.vars) {
      const used = new Set(String(input).match(/[a-zA-Z]/g) || []);
      for (const v of used) if (!spec.vars.includes(v)) return { ok: false, feedback: `La lettre ${v} n’est pas utilisée dans cette situation.` };
    }
    const ok = polyEqual(p, toPoly(parse(spec.expected)));
    if (!ok) return { ok: false };
    if (spec.simplified) {
      const issues = simplificationIssues(input);
      if (issues.length) return { ok: false, partial: true, feedback: 'Mathématiquement juste, mais pas encore simplifié : ' + issues[0] };
    }
    return { ok: true };
  },
  // Choix dans une liste
  choice(input, spec) { return { ok: input === spec.expected }; },
  // Ordre d'une liste d'identifiants
  order(input, spec) { return { ok: Array.isArray(input) && input.length === spec.expected.length && input.every((x, i) => x === spec.expected[i]) }; },
  // Ensemble d'associations {a: b}
  matching(input, spec) {
    const keys = Object.keys(spec.expected);
    const wrong = keys.filter(k => input?.[k] !== spec.expected[k]);
    return { ok: wrong.length === 0, feedback: wrong.length ? `${wrong.length} association(s) à revoir.` : undefined };
  },
  // Ensemble de points (géométrie sur quadrillage) : [{x,y}] comparés sans ordre, ou par étiquette
  points(input, spec) {
    const exp = spec.expected;
    if (!Array.isArray(input) || input.length !== exp.length) return { ok: false, feedback: `Il faut placer ${exp.length} point(s).` };
    const key = p => `${p.x},${p.y}`;
    const set = new Set(exp.map(key));
    const wrong = input.filter(p => !set.has(key(p))).length;
    return { ok: wrong === 0, feedback: wrong ? `${wrong} point(s) mal placé(s).` : undefined };
  },
};

export function validate(type, input, spec) {
  const v = validators[type];
  if (!v) throw new Error('Validateur inconnu : ' + type);
  return v(input, spec);
}

// Égalités géométriques utiles
export function reflectAxis(p, axis) {
  // axis: {type:'v', x} | {type:'h', y} | {type:'d1'} (y=x) | {type:'d2'} (y=-x+c) avec c
  if (axis.type === 'v') return { x: 2 * axis.x - p.x, y: p.y };
  if (axis.type === 'h') return { x: p.x, y: 2 * axis.y - p.y };
  if (axis.type === 'd1') return { x: p.y - axis.c, y: p.x + axis.c }; // y = x + c
  if (axis.type === 'd2') return { x: axis.c - p.y, y: axis.c - p.x }; // y = -x + c
  throw new Error('axe');
}
export const reflectPoint = (p, o) => ({ x: 2 * o.x - p.x, y: 2 * o.y - p.y });

export function triangleStatus(a, b, c) {
  const s = [a, b, c].map(x => Q.of(x)).sort((u, v) => u.cmp(v));
  const sum = s[0].add(s[1]);
  const k = s[2].cmp(sum);
  return k < 0 ? 'constructible' : k === 0 ? 'aplati' : 'impossible';
}
