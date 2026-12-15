// Tests des variantes générées, de la reproductibilité et de la correspondance jeu / carnet / corrigé.
import test from 'node:test';
import assert from 'node:assert/strict';
import { manifest } from '../scenarios/christmas-maths-5e/manifest.js';
import { buildInstance, defaultConfig, checkInstance, validateConfig, mergeConfig, configId } from '../src/quests/instance.js';
import { Q } from '../src/math/rational.js';
import { evalStr, equivalent } from '../src/math/expr.js';
import { computeSteps, structuralKey } from '../src/math/steps.js';
import { reflectPoint } from '../src/math/validators.js';
import { migrate, newState, SAVE_VERSION } from '../src/storage/save.js';
import { manifest4e } from '../scenarios/christmas-maths-4e/manifest.js';

const profiles = ['express', 'standard', 'complet', 'libre'];

test('reproductibilité : même graine + même configuration = mêmes exercices', () => {
  const c = defaultConfig(manifest);
  assert.equal(JSON.stringify(buildInstance(manifest, c)), JSON.stringify(buildInstance(manifest, c)));
  const c2 = { ...c, seed: 'autre' };
  assert.notEqual(JSON.stringify(buildInstance(manifest, c)), JSON.stringify(buildInstance(manifest, c2)));
});

test('variantes par équipe distinctes, graine commune par défaut', () => {
  const c = defaultConfig(manifest);
  assert.equal(JSON.stringify(buildInstance(manifest, c, 'A').missions), JSON.stringify(buildInstance(manifest, c, 'B').missions));
  c.teamVariant = true;
  assert.notEqual(JSON.stringify(buildInstance(manifest, c, 'A').missions), JSON.stringify(buildInstance(manifest, c, 'B').missions));
});

test('cohérence de 1 200 variantes générées (solutions, codes, dimensions, ambiguïtés)', () => {
  for (const profile of profiles.slice(0, 3)) for (let i = 0; i < 400; i++) {
    const c = defaultConfig(manifest); c.profile = profile; c.seed = 'graine-' + i; c.missions.G3.enabled = true;
    const inst = buildInstance(manifest, c);
    assert.deepEqual(checkInstance(inst), [], `${profile} / ${c.seed}`);
    for (const m of inst.missions) for (const p of m.puzzles) {
      if (p.mechanic === 'opsMachine') p.data.items.forEach(it => assert.equal(evalStr(it.start).toString(), it.value));
      if (p.mechanic === 'translateLock') { p.data.items.forEach(it => { assert.equal(evalStr(it.expr).toString(), it.value); assert.ok(Number.isInteger(+it.value) && +it.value > 0); }); assert.equal(p.data.code, p.data.items.map(i => i.value).join('')); }
      if (p.mechanic === 'stepAssembly') p.data.items.forEach(it => { const [k, mm] = it.start.split(' × ').map(Number); assert.equal(k * mm, it.value); it.order.forEach(id => assert.equal(evalStr(it.cards.find(cc => cc.id === id).text.replace(/ /g, '')).toNumber(), it.value)); });
      if (p.mechanic === 'garland') assert.equal(evalStr(p.data.expected, { x: p.data.xValue }).toNumber(), p.data.value);
      if (p.mechanic === 'simplify') p.data.items.forEach(it => assert.ok(equivalent(it.src, it.exp), it.src));
      if (p.mechanic === 'equalityTest') p.data.tests.forEach(t => { assert.equal(evalStr(p.data.left, { x: t.x }).toNumber(), t.L); assert.equal(evalStr(p.data.right, { x: t.x }).toNumber(), t.R); assert.equal(t.ok, t.L === t.R); });
      if (p.mechanic === 'seal') p.data.items.forEach(s => s.P.forEach((q, k) => assert.deepEqual({ x: s.images[k].x, y: s.images[k].y }, reflectPoint(q, s.O))));
      if (p.mechanic === 'fractionCalc') p.data.items.forEach(o => { const r = o.op === '+' ? new Q(o.a.n, o.a.d).add(new Q(o.b.n, o.b.d)) : new Q(o.a.n, o.a.d).sub(new Q(o.b.n, o.b.d)); assert.equal(r.toString(), o.result); assert.equal(new Q(o.raw.n, o.den).toString(), o.result); });
      if (p.mechanic === 'fractionMatch') p.data.pairs.forEach(pr => assert.ok(new Q(pr.a.n, pr.a.d).eq(new Q(pr.b.n, pr.b.d))));
      if (p.mechanic === 'customWrap') { const pool = p.data.prism.pool; assert.equal(pool.reduce((a, x) => a + x.need, 0), 5); }
    }
  }
});

test('pas de notion non étudiée : aucune multiplication/division de fractions, pas de relatifs dans les résultats', () => {
  for (let i = 0; i < 200; i++) {
    const c = defaultConfig(manifest); c.seed = 'n' + i; c.profile = 'complet';
    const inst = buildInstance(manifest, c);
    const n3 = inst.missions.find(m => m.id === 'N3');
    n3.puzzles.find(p => p.id === 'N3-3').data.items.forEach(o => assert.ok(o.op === '+' || o.op === '−'));
    inst.missions.find(m => m.id === 'N1').puzzles[0].data.items.forEach(it => it.steps.forEach(s => assert.ok(!s.result.startsWith('-'))));
    const sq = inst.missions.find(m => m.id === 'N2').puzzles.find(p => p.id === 'N2-B');
    sq.data.items.forEach(ch => assert.ok(ch.n >= 0 && ch.n <= 12));
  }
});

test('missions désactivées et profil de durée', () => {
  const c = defaultConfig(manifest); c.missions.G2.enabled = false; c.missions.G2.mandatory = false; c.missions.G3.enabled = false;
  const inst = buildInstance(manifest, c);
  assert.ok(!inst.missions.find(m => m.id === 'G2'));
  assert.equal(inst.final.runes.length, 5); // le nombre de cristaux suit les missions obligatoires activées
  assert.ok(!inst.final.runes.find(r => r.mission === 'G2'));
  const ex = buildInstance(manifest, { ...defaultConfig(manifest), profile: 'express' });
  const st = buildInstance(manifest, defaultConfig(manifest));
  assert.ok(ex.missions[0].puzzles[0].data.items.length < st.missions[0].puzzles[0].data.items.length);
});

test('sous-compétences G3 activables indépendamment', () => {
  const c = defaultConfig(manifest); c.missions.G3.enabled = true;
  c.subskills.G3 = { triangle: true, mediatrice: false, cercle: false, hauteur: true, mediane: false, gravite: false };
  const g3 = buildInstance(manifest, c).missions.find(m => m.id === 'G3');
  assert.deepEqual(g3.puzzles.map(p => p.id), ['G3-1', 'G3-4']);
  assert.equal(g3.mandatory, false);
});

test('énigme finale : solution unique (valeurs distinctes, ordre strict)', () => {
  for (let i = 0; i < 300; i++) {
    const c = defaultConfig(manifest); c.seed = 'f' + i;
    const F = buildInstance(manifest, c).final;
    const vals = F.solutionOrder.map(id => Q.parse(F.runes.find(r => r.mission === id).value.replace(',', '.')));
    for (let k = 1; k < vals.length; k++) assert.equal(vals[k - 1].cmp(vals[k]), -1);
  }
  // les contraintes de chronologie admettent l'ordre de référence
  const pos = Object.fromEntries(manifest.finale.events.map((e, i) => [e.id, i]));
  manifest.finale.constraints.forEach(([a, b]) => assert.ok(pos[a] < pos[b]));
});

test('correspondance jeu / carnet / corrigé : même instance de données', () => {
  const c = defaultConfig(manifest); const inst = buildInstance(manifest, c);
  for (const m of inst.missions) for (const p of m.puzzles) {
    if (p.mechanic === 'opsMachine') p.carnet.forEach((cc, k) => assert.equal(cc.a.value, p.data.items[k].value));
    if (p.mechanic === 'translateLock') assert.equal(p.carnet[p.carnet.length - 1].a, p.data.code);
    if (p.mechanic === 'stainedGlass') p.carnet.forEach((cc, k) => assert.equal(cc.grid, p.data.items[k]));
    if (p.mechanic === 'seal') p.carnet.forEach((cc, k) => assert.equal(cc.seal, p.data.items[k]));
    if (p.mechanic === 'recipe') p.carnet.forEach((cc, k) => assert.ok(cc.a.includes(String(p.data.items[k].farine))));
  }
});

test('configuration : validation par schéma et identifiant stable', () => {
  const c = defaultConfig(manifest);
  assert.deepEqual(validateConfig(c, manifest), []);
  assert.ok(validateConfig({ ...c, profile: 'turbo' }, manifest).length > 0);
  assert.ok(validateConfig({ ...c, scenario: 'autre' }, manifest).length > 0);
  assert.equal(configId(c), configId(mergeConfig(manifest, JSON.parse(JSON.stringify(c)))));
});

test('sauvegarde versionnée et migration', () => {
  const s = newState({ cfg: defaultConfig(manifest), instanceMeta: { seed: 'x', version: '1', configId: 'C' }, avatar: {}, companion: { kind: 'flocon' }, team: 'T' });
  assert.equal(s.saveVersion, SAVE_VERSION);
  const old = JSON.parse(JSON.stringify(s)); old.saveVersion = 1; delete old.world; delete old.unlockedByTeacher;
  const mig = migrate(old); assert.equal(mig.saveVersion, SAVE_VERSION); assert.ok(Array.isArray(mig.unlockedByTeacher));
  assert.equal(migrate({ saveVersion: 99 }), null);
  assert.equal(migrate('corrompu'), null);
});

test('extension : un scénario 4e minimal se construit avec le même moteur', () => {
  const c = defaultConfig(manifest4e);
  const inst = buildInstance(manifest4e, c);
  assert.ok(inst.missions.length >= 1);
  assert.deepEqual(checkInstance(inst), []);
});

test('carnet : même instance, réponses absentes du carnet élève et présentes dans le corrigé', async () => {
  const { buildCarnetHtml } = await import('../src/documents/carnet.js');
  const c = defaultConfig(manifest); const inst = buildInstance(manifest, c);
  const code = inst.missions.find(m => m.id === 'N1').puzzles.find(p => p.id === 'N1-2').data.code;
  const eleve = buildCarnetHtml({ manifest, instance: inst, config: c, team: '', teacher: false });
  const prof = buildCarnetHtml({ manifest, instance: inst, config: c, team: '', teacher: true });
  assert.ok(prof.includes(`<span class="ans" style="min-width:3em">${code}</span>`) || prof.includes(`>${code}</span>`));
  assert.ok(!eleve.includes(`>${code}<`));
  assert.ok(eleve.includes(inst.configId) && prof.includes(inst.configId));
});
