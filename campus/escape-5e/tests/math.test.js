// Tests pédagogiques du noyau mathématique : node --test tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import { Q, fmt } from '../src/math/rational.js';
import { evalStr, equivalent, simplificationIssues } from '../src/math/expr.js';
import { computeSteps, structuralKey } from '../src/math/steps.js';
import { validate, reflectAxis, reflectPoint, triangleStatus } from '../src/math/validators.js';
import { intersect, circumcenter, bisector, sameLine } from '../src/geometry/geo.js';

test('rationnels exacts', () => {
  assert.equal(new Q(1, 3).add(new Q(1, 4)).toString(), '7/12');
  assert.equal(new Q(5, 6).sub(new Q(1, 3)).toString(), '1/2');
  assert.equal(new Q(3, 7).sub(new Q(2, 5)).toString(), '1/35');
  assert.equal(Q.parse('0,75').toString(), '3/4');
  assert.equal(new Q(7, 4).toDecimalFr(), '1,75');
  assert.equal(new Q(1, 3).toDecimalFr(), null);
  assert.equal(fmt('42957'), '42 957');
});

test('priorités opératoires (exemples du cahier des charges et du livret)', () => {
  assert.equal(evalStr('24 − 3 × 5').toString(), '9');
  assert.equal(evalStr('2,5 × (8 − 2)').toString(), '15');
  assert.equal(evalStr('48 ÷ [2 × (3 + 1)]').toString(), '6');
  assert.equal(evalStr('25 + 6 − 7 − 12').toString(), '12');
  assert.equal(evalStr('10 × 6 ÷ 3 × 5 ÷ 4').toString(), '25');
  assert.equal(evalStr('2,5 × [7 − (5 − 3)]').toString(), '25/2');
  assert.equal(evalStr('12 × (5 + 2 × 3)').toString(), '132');
});

test('calcul pas à pas : calcul prioritaire et pièges', () => {
  const s = computeSteps('24 − 3 × 5');
  assert.equal(s.steps[0].expected, '3 × 5');
  assert.ok(s.steps[0].candidates.some(c => c.label === '24 − 3' && !c.ok));
  assert.equal(s.value, '9');
  const t = computeSteps('48 ÷ [2 × (3 + 1)]');
  assert.equal(t.steps[0].expected, '3 + 1');
  assert.ok(t.steps[0].candidates.some(c => c.label === '48 ÷ 2' && !c.ok));
  assert.equal(t.steps.length, 3);
  const u = computeSteps('10 × 6 ÷ 3');
  assert.equal(u.steps[0].expected, '10 × 6'); // gauche à droite
});

test('traductions : structure modulo commutativité', () => {
  assert.equal(structuralKey('3 + 2 × 2'), structuralKey('2 × 2 + 3'));
  assert.notEqual(structuralKey('(14 − 8) ÷ 2'), structuralKey('14 − 8 ÷ 2'));
  assert.equal(structuralKey('(14 − 8) ÷ 2'), structuralKey('((14 − 8)) ÷ 2'));
  assert.notEqual(structuralKey('3 + 2 × 2'), structuralKey('7'));
});

test('distributivité', () => {
  assert.equal(evalStr('37 × 100 + 37 × 2').toString(), '3774');
  assert.equal(evalStr('43 × 1000 − 43').toString(), '42957');
});

test('expressions littérales équivalentes et forme simplifiée', () => {
  assert.ok(equivalent('3x + 2', '2 + 3x'));
  assert.ok(equivalent('3x+2', 'x + x + x + 2'));
  assert.ok(!equivalent('3x + 2', '3(x + 2)'));
  assert.ok(equivalent('a × b × a', 'a²b'));
  assert.ok(equivalent('5(3 + a)', '15 + 5a'));
  assert.deepEqual(simplificationIssues('20a'), []);
  assert.deepEqual(simplificationIssues('3b²'), []);
  assert.deepEqual(simplificationIssues('5(3 + a)'), []);
  assert.ok(simplificationIssues('4 × a × 5').length > 0);
  assert.ok(simplificationIssues('a × 4').length > 0);
  assert.ok(simplificationIssues('3a + 2a').length > 0);
  assert.ok(simplificationIssues('1c').length > 0);
  assert.ok(simplificationIssues('aab').length > 0);
  const r = validate('expression', '4 × 5 × a', { expected: '20a', simplified: true });
  assert.equal(r.ok, false); assert.equal(r.partial, true);
  assert.equal(validate('expression', 'a²b', { expected: 'a²b', simplified: true }).ok, true);
  assert.equal(validate('expression', '0', { expected: '0', simplified: true }).ok, true);
});

test('tester une égalité (exemple du cahier des charges)', () => {
  const L = (x) => evalStr('4x + 2', { x }).toString(), R = (x) => evalStr('2x + 12', { x }).toString();
  assert.equal(L(3), '14'); assert.equal(R(3), '18');
  assert.equal(L(5), '22'); assert.equal(R(5), '22');
});

test('validateurs numériques et fractions', () => {
  assert.equal(validate('number', '15', { expected: '15' }).ok, true);
  assert.equal(validate('number', '15,0', { expected: '15' }).ok, true);
  assert.equal(validate('number', '7 + 8', { expected: '15' }).ok, false); // un calcul n'est pas un résultat
  assert.equal(validate('number', '18,8', { expected: 18.85, tol: 0.05 }).ok, true);
  assert.equal(validate('fraction', '14/24', { expected: '7/12' }).ok, true);
  assert.equal(validate('fraction', '14/24', { expected: '7/12', form: 'irreducible' }).ok, false);
  assert.equal(validate('fraction', '9/12', { expected: '3/4', form: { den: 12 } }).ok, true);
  assert.equal(validate('order', ['1/2', '2/3'], { expected: ['1/2', '2/3'] }).ok, true);
  assert.equal(validate('expression', '6p', { expected: '6p' }).ok, true); // 6π
});

test('transformations géométriques', () => {
  assert.deepEqual(reflectAxis({ x: 2, y: 3 }, { type: 'v', x: 8 }), { x: 14, y: 3 });
  assert.deepEqual(reflectAxis({ x: 2, y: 3 }, { type: 'h', y: 5 }), { x: 2, y: 7 });
  assert.deepEqual(reflectPoint({ x: 2, y: 3 }, { x: 5, y: 5 }), { x: 8, y: 7 });
  const p = { x: 1, y: 4 }; const r = reflectAxis(reflectAxis(p, { type: 'd1', c: 1 }), { type: 'd1', c: 1 }); assert.deepEqual(r, p);
});

test('triangles constructibles (trois cas)', () => {
  assert.equal(triangleStatus(4, 5, 6), 'constructible');
  assert.equal(triangleStatus(2, 3, 5), 'aplati');
  assert.equal(triangleStatus(3, 4, 8), 'impossible');
});

test('géométrie analytique du tableau de construction', () => {
  const A = { x: 0, y: 0 }, B = { x: 4, y: 0 };
  const c1 = { type: 'circle', c: A, r: 3 }, c2 = { type: 'circle', c: B, r: 3 };
  const I = intersect(c1, c2); assert.equal(I.length, 2);
  const bi = bisector(A, B); assert.ok(sameLine({ a: I[0], b: I[1] }, bi.a, bi.b));
  const O = circumcenter({ x: 0, y: 0 }, { x: 4, y: 0 }, { x: 0, y: 3 }); assert.ok(Math.abs(O.x - 2) < 1e-9 && Math.abs(O.y - 1.5) < 1e-9);
  assert.equal(intersect({ type: 'segment', a: { x: 0, y: 0 }, b: { x: 1, y: 0 } }, { type: 'segment', a: { x: 2, y: -1 }, b: { x: 2, y: 1 } }).length, 0);
  assert.equal(intersect({ type: 'line', a: { x: 0, y: 0 }, b: { x: 1, y: 0 } }, { type: 'segment', a: { x: 2, y: -1 }, b: { x: 2, y: 1 } }).length, 1);
});

test('proportionnalité (recette)', () => {
  const k = (n) => [180, 60, 40].map(v => v * n / 12);
  assert.deepEqual(k(6), [90, 30, 20]);
  assert.deepEqual(k(30), [450, 150, 100]);
});

test('patron du cylindre : dimensions', () => {
  const r = 3, h = 8; const L = 2 * Math.PI * r;
  assert.equal(Math.round(L * 10) / 10, 18.8);
  assert.ok(equivalent('6p', `${2 * r}p`));
  assert.equal(h, 8);
});
