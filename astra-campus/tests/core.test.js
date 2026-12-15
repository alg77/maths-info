import test from "node:test";
import assert from "node:assert/strict";
import { generate, defaults, places, chapters } from "../scenarios/noel.js";
import { demos } from "../scenarios/extensions.js";
import { validate, solution } from "../src/validate.js";
import { equal, equivalent } from "../src/math.js";
import { faces } from "../src/solids.js";
import { move, solid } from "../src/world.js";
import { fullBooklet as booklet, crystals } from "../src/documents.js";
import { config, encode, decode, profiles } from "../src/config.js";
import { csv } from "../src/report.js";
test("fractions exactes, écritures décimales et dénominateurs nuls", () => {
  assert(equal("1/2", "0,500"));
  assert(equal("900000000000000/6", "150000000000000"));
  for (let x of ["", "1/0", "Infinity", "1+2", "0.3333333333"])
    assert(!equal(x, "1/3"));
  let task = generate(defaults).N3.find((e) => e.frac);
  assert(validate(task, { values: ["24", "8/24", "6/24", "14/24"] }));
  assert(!validate(task, { values: ["12", "8/24", "6/24", "14/24"] }));
});
test("forme polynomiale et syntaxe", () => {
  assert(equivalent("2x+x+2", "2+3*x"));
  assert(equivalent("3(x+1)", "3x+3"));
  assert(equivalent("ab²", "b*a*b"));
  for (let x of ["x^4", "x+", "alert(2);", "1/0", "(x+2", "4x+2"])
    assert(!equivalent(x, "3x+2"));
});
test("conservation des dimensions pendant le pliage", () => {
  let distance = ([x, y, z], [a, b, c]) => Math.hypot(x - a, y - b, z - c);
  let approx = (x, y) => assert(Math.abs(x - y) < 1e-8);
  for (let f of [0, 0.25, 0.5, 0.75, 1]) {
    let [bot, top, ...lat] = faces("tri", f).map((v) => v[0]);
    for (let [i, v] of lat.entries()) {
      approx(distance(v[0], v[1]), [3, 4, 5][i]);
      approx(distance(v[0], v[3]), 7);
    }
    approx(distance(top[0], top[2]), 3);
    approx(distance(top[1], top[2]), 5);
    if (f == 1) {
      approx(distance(lat[0][0], lat[2][1]), 0);
      approx(distance(top[2], lat[0][0]), 0);
      approx(distance(bot[2], lat[0][3]), 0);
    }
    let [a, b, ...band] = faces("cyl", f).map((v) => v[0]);
    approx(distance(a[0], a[32]), 6);
    approx(distance(b[0], a[0]), 8);
    if (!f) approx(distance(band[0][0], band.at(-1)[1]), 6 * Math.PI);
    if (f == 1) approx(distance(band[0][0], band.at(-1)[1]), 0);
  }
});
function solve(e) {
  let d = { values: e.answer.map(String) };
  if (e.type == "tiles") {
    let copy = e.tiles.slice();
    d.sel = e.answer.map((v) => {
      let i = copy.indexOf(v);
      assert(i >= 0);
      copy[i] = null;
      return i;
    });
    d.values = [String(e.result)];
  }
  if (e.type == "grid") {
    d.pts = e.answer;
    d.edges = e.lines
      ? e.answer.map((v, i) => [e.answer[(i + 1) % e.answer.length], v])
      : e.edges || [];
    d.circle = e.circle;
    if (e.axis)
      for (let [i, [x, y]] of e.v.entries()) {
        let [a, b] = e.answer[i];
        assert(e.axis == "y" ? x == a : x + a == 10);
        assert(e.axis == "x" ? y == b : y + b == 10);
      }
    assert(!validate(e, { ...d, pts: [] }));
  }
  if (e.type == "steps")
    for (let [i, op] of e.order.entries()) {
      d.step = i;
      d.op = op;
      d.values = [String(e.answer[i])];
      assert(!validate(e, { ...d, op: 99 }));
      assert(validate(e, d));
    }
  assert(validate(e, d), e.title);
}
test("profils, mêmes données papier/jeu, solutions réalisables", () => {
  for (let profile in profiles)
    for (let seed of ["A", "B", "C", "Noël 5I"]) {
      let cfg = {
        ...defaults,
        profile,
        seed,
        active: chapters,
        tri: [0, 1, 2, 3, 4, 5],
      };
      assert.deepEqual(decode(encode(cfg)), cfg);
      let bank = generate(cfg),
        paper = booklet(cfg, false, String),
        key = booklet(cfg, true, String);
      assert.deepEqual(bank, generate(cfg));
      for (let id of chapters)
        for (let e of bank[id]) {
          solve(e);
          assert(paper.includes(e.q));
          assert(key.includes(solution(e)));
        }
      assert.deepEqual(
        bank.N2.filter((e) => e.balance).map((e) => e.answer),
        [
          [14, 18, "Fausse"],
          [22, 22, "Vraie"],
        ],
      );
      for (let e of bank.D1) {
        let n = +e.q.match(/\d+/)[0];
        assert.deepEqual(
          e.answer,
          [180, 60, 40].map((v) => (v * n) / 12),
        );
      }
      assert.deepEqual(
        bank.G3.filter((t) => t.title === "Charpente").map((e) => e.answer[2]),
        ["Complet", "Libre"].includes(profile)
          ? ["Constructible", "Aplati", "Impossible"]
          : ["Constructible"],
      );
    }
});
test("toutes les combinaisons de cristaux", () => {
  for (let n = 1; n < 128; n++) {
    let active = chapters.filter((_, i) => n & (1 << i)),
      list = crystals({ ...defaults, active }, true);
    assert.equal(list.length, active.length);
    assert(
      list.every(
        (v, i) => active.includes(v[0]) && (!i || list[i - 1][2] < v[2]),
      ),
    );
  }
  assert.throws(() => config({ ...defaults, active: ["G3"], tri: [] }));
});
test("obstacles et arrivées rapides", () => {
  let p = { x: 0, z: 6 };
  for (let i = 0; i < 60; i++) move(p, 0, -0.15);
  assert(p.z >= 2);
  for (let [id, [, , x, z]] of Object.entries(places))
    if (id !== "T") {
      assert(solid(x, z));
      assert(!solid(x, z + 4.16), id);
    }
});
test("modèles des futurs niveaux", () => demos.forEach(solve));
test("export tableur protège les cellules de formule", () =>
  assert(csv([{ equipe: "=1", config: {}, rows: [{}] }]).includes("'=1")));
import { campaign } from "../scenarios/campaign.js";
import { verify } from "../src/campaign.js";
import { optional } from "../scenarios/bonus.js";
test("manifeste, fin de mission, septième cristal", () => {
  const session = campaign({ ...defaults, active: ["N1", "G3"] }),
    p = { at: {}, done: {} };
  assert.deepEqual(session.missing(p), ["N1", "G3"]);
  for (let i = 0; i < session.bank.N1.length; i++) session.next(p, "N1");
  assert.deepEqual(session.missing(p), ["G3"]);
  for (let t of session.bank.G3) session.next(p, "G3");
  assert.deepEqual(session.missing(p), []);
  let invalid = structuredClone(session.pack);
  invalid.missions[0].tasks[0].order = [];
  assert.throws(() => verify(invalid));
});
test("personnalisation, cohérence des codes et des fragments sur 100 graines", () => {
  for (let i = 0; i < 100; i++) {
    let c = config({
      ...defaults,
      profile: i % 2 ? "Standard" : "Express",
      seed: "équipe " + i,
      counts: {
        manual: 1 + (i % 2),
        steps: (i % 3) + 1,
        generator: i % 3,
        net: 1,
      },
    });
    let bank = campaign(c).bank;
    let clues = bank.N1.filter((t) => t.doc),
      lock = bank.N1.find((t) => t.reward);
    assert.equal(clues.map((t) => t.result).join(""), String(lock.answer[0]));
    assert.equal(
      bank.N1.filter((t) => t.type === "steps").length,
      c.counts.steps,
    );
    for (let ts of Object.values(bank)) ts.forEach(solve);
    assert.deepEqual(decode(encode(c)), c);
  }
  assert.throws(() =>
    config({ ...defaults, counts: { bars: 0, mix: 0, sort: 0 } }),
  );
  assert.throws(() => config({ ...defaults, counts: { manual: 3 } }));
});
test("défis secrets et diagonale", () => {
  for (let e of Object.values(optional)) {
    if (e.axis !== "diag") solve(e);
    else assert(validate(e, { pts: e.v.map(([x, y]) => [y, x]), edges: [] }));
  }
});
test("le cylindre est continu, même dans le mode repérage", async () => {
  const { project } = await import("../src/solids.js");
  let svg = project("cyl", 1, 0.4, 0.7, 1, new Set());
  assert(!svg.includes('data-pick="e'));
  assert(!svg.includes('data-pick="v'));
  assert(svg.includes('data-pick="flat"'));
});
import { booklet as journal } from "../src/documents.js";
import { errands, selected } from "../scenarios/errands.js";
import { code } from "../src/config.js";
test("Défis des lutins, sous-compétences et sélection papier", () => {
  for (let workers of [2, 3, 4])
    for (let i = 0; i < 7; i++) {
      const c = { ...defaults, active: chapters, tri: [i], workers },
        jobs = errands(c);
      assert.equal(Object.keys(jobs).length, 22);
      for (let q of Object.values(jobs)) {
        assert(q.worker < workers);
        assert(
          validate(q, {
            values: q.answer.map(String),
            pts: q.answer,
            edges: [],
          }),
          q.title,
        );
      }
      let full = { ...c, printBonus: ["N3-0", "G1-1", "G3-0"] };
      assert.equal(selected({ ...full, mini: false }).length, 0);
      assert.equal(selected({ ...full, miniRooms: ["N3"] }).length, 1);
      assert.equal(selected({ ...full, active: ["N3"] }).length, 1);
      assert.equal(selected(full).length, 3);
      assert(!validate(jobs["N3-0"], { values: ["5/8"] }));
      assert(validate(jobs["N3-0"], { values: ["6/16"] }));
    }
});
test("Synchronisation du carnet et du corrigé sur 100 graines", () => {
  for (let i = 0; i < 100; i++) {
    let c = {
      ...defaults,
      seed: "classe" + i,
      active: i % 2 ? chapters : defaults.active,
      profile: Object.keys(profiles)[i % 5],
    };
    const bank = generate(c);
    for (let teacher of [true, false]) {
      let doc = journal(c, teacher, String);
      assert(doc.includes(code(c)));
      assert(doc.includes(c.seed));
      assert(doc.includes(bank.N1.filter((t) => t.type === "steps").at(-1).q));
      assert(doc.includes(bank.D1[0].q.match(/\d+/)[0]));
      assert.equal((doc.match(/class="sheet /g) || []).length, 4);
      for (let q of selected(c)) assert(doc.includes(q.title));
      assert.equal(
        code({ ...c, mono: true, graphics: "Élevé", teamSize: 3 }),
        code(c),
      );
    }
  }
});
import { medianOK, midpoint, correctGrid } from "../src/geometry.js";
test("Médianes hors nœud, erreur hors segment, droite et tolérances", () => {
  for (let [b, c, m] of [
    [
      [0, 0],
      [5, 3],
      [2.5, 1.5],
    ],
    [
      [1, 1],
      [4, 1],
      [2.5, 1],
    ],
    [
      [1, 2],
      [2, 7],
      [1.5, 4.5],
    ],
  ]) {
    let a = [0, 8],
      wrong = [m[0] + 0.37, m[1] - 0.23],
      line = [a, [2 * m[0], 2 * m[1] - 8]];
    assert.deepEqual(midpoint(b, c), m);
    assert(medianOK(a, b, c, m, [m, a]));
    assert(!medianOK(a, b, c, m, [m, b]));
    assert(!medianOK(a, b, c, wrong, [a, wrong]));
    assert(medianOK(a, b, c, m, line, 0.12, true));
    assert(!medianOK(a, b, c, m, line));
    for (let size of [8, 10, 16])
      assert(
        correctGrid(
          { v: [a, b, c], answer: [m], median: [0, 1, 2], size },
          { pts: [m], edges: [[a, m]] },
        ),
      );
  }
});
import { getPack } from "../scenarios/catalog.js";
import { moveHanoi } from "../src/activities.js";
test("4e, signes et décimaux", () => {
  assert(equal("−4", "-4"));
  assert(equal("+2,5", "5/2"));
  assert(!equal("-2", "2"));
  for (let e of Object.values(getPack("4e").bank).flat())
    assert(validate(e, { values: e.answer.map(String) }), e.title);
});
test("Tous les sous-parcours ont un classement unique", () => {
  for (let l of ["4e", "1re", "Tle"]) {
    const { bank, gems } = getPack(l);
    assert.equal(new Set(Object.values(gems).map((v) => v[1])).size, 7);
    for (let id in bank) assert(gems[id] && bank[id].length);
  }
});
test("Hanoï manuel, coup illégal sans modification", () => {
  let t = [[3, 2, 1], [], []];
  assert(moveHanoi(t, 0, 2));
  assert(!moveHanoi(t, 0, 2));
  assert.deepEqual(t, [[3, 2], [], [1]]);
});
