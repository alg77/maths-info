import * as T from "three";
import { places } from "../scenarios/noel.js";
import { trades } from "../scenarios/trades.js";
export const desks = [
  [-5, -2.6],
  [5, -2.6],
  [-5, 2.1],
  [5, 2.1],
];
export function stage(p, id) {
  if (id === "F")
    return p.win ? 1 : p.truth ? 0.75 : p.sequence?.length ? 0.45 : 0;
  if (!p.cfg.active.includes(id) || p.done[id]) return 1;
  if (p.preview && p.demoMid && p.sizes[id] === 1) return 0.5;
  return Math.min(
    0.95,
    ((p.at[id] || 0) + (id === "D1" && p.docs.Grimoire ? 0.42 : 0)) /
      Math.max(1, p.sizes[id]),
  );
}
export function points(p) {
  let id = p.room,
    t = trades[id],
    done = id === "F" ? p.win : p.done[id],
    task = p.needed;
  let list = [
    ["work", 0, -4.75, t.machine],
    ["chief", -2.65, -4.3, places[id][1]],
    ["exit", 0, 6.3, "Sortie"],
  ];
  for (let i = 0; i < 4; i++) {
    let [x, z] = desks[i];
    if (i < p.cfg.workers) list.push(["staff" + i, x, z - 0.74, t.names[i]]);
  }
  if (!done && task)
    for (let [j, [x, z]] of [
      [-2.1, 1],
      [2.1, 1],
      [2.55, -4.9],
    ].entries())
      list.push(["find" + j, x, z, ["Tiroir", "Caisse", "Étagère"][j]]);
  return list;
}
export function blocked(x, z) {
  return (
    Math.abs(x) > 7.55 ||
    Math.abs(z) > 6.3 ||
    (Math.abs(x) < 2.05 && z < -4.25) ||
    desks.some(
      ([a, b]) => Math.abs(x - a) < 1.86 && z > b - 1.42 && z < b + 1.12,
    ) ||
    (Math.abs(Math.abs(x) - 2.1) < 0.88 && Math.abs(z - 1) < 0.91) ||
    (x > 1.8 && x < 3.6 && z < -4.36)
  );
}
export function workshop(id, p, kit) {
  let {
    group,
    box,
    orb,
    peak,
    elf,
    batch,
    shape,
    tube,
    star,
    gift,
    shadow,
    gem,
    ring,
  } = kit;
  let scene = new T.Scene(),
    fixed = group(scene),
    trade = trades[id],
    color = trade.wall,
    red = trade.trim,
    cream = "#fff0cf",
    ink = "#322c46",
    brown = "#783e35",
    maple = "#ce8050",
    gold = "!#ffda80",
    dark = "#284358",
    snow = "#fffaf0";
  const fill = new T.HemisphereLight(0xfff8ef, 0xf5bdc0, 1.65),
    sun = new T.DirectionalLight(0xffecd4, 1.8);
  scene.add(fill, sun);
  sun.position.set(6, 15, 9);
  scene.background = new T.Color("#293d5c");
  let disc = (g, c, x, y, z, r, h) => shape(g, tube, c, x, y, z, r, h, r);
  let crystal = (g, c, x, y, z, r) => shape(g, gem, c, x, y, z, r, 1.6 * r, r);
  let detail = group(scene),
    walls = [],
    people = [],
    work = [],
    lamps = [],
    mess = [],
    goods = [],
    temp = new T.Vector3(),
    lights = [];
  box(fixed, brown, 0, -0.29, 0, 16.9, 0.5, 14.4);
  for (let j = 0; j < 20; j++)
    box(
      fixed,
      ["#db9765", "#e5a56e", "#e8ad77", "#db9765"][j % 4],
      0,
      -0.06,
      j * 0.7 - 6.65,
      16.46,
      0.12,
      0.685,
    );
  // Wainscoting and snowy windows. The near wall is open like a cutaway dollhouse.
  for (let k = 0; k < 4; k++) {
    let g = group(scene),
      L = k % 2 ? 14.1 : 16.55;
    g.rotation.y = (k * Math.PI) / 2;
    g.position.set(
      -Math.sin(g.rotation.y) * (k % 2 ? 8.21 : 7),
      0,
      -Math.cos(g.rotation.y) * (k % 2 ? 8.21 : 7),
    );
    walls.push(g);
    box(g, color, 0, 2.95, 0, L, 5.9, 0.33);
    box(g, brown, 0, 0.68, 0.2, L, 1.36, 0.16);
    for (let x = -L / 2 + 0.24; x < L / 2; x += 0.5)
      box(g, "#a46247", x, 0.68, 0.295, 0.46, 1.36, 0.08);
    for (let y of [0.14, 1.43, 5.8]) box(g, cream, 0, y, 0.31, L, 0.16, 0.28);
    for (let x of [-L * 0.31, L * 0.31]) {
      box(g, brown, x, 3.54, 0.25, 3.4, 3.55, 0.19);
      box(g, "#537fae", x, 3.52, 0.38, 3.08, 3.15, 0.18);
      for (let j = 0; j < 10; j++)
        orb(
          g,
          snow,
          x - 1.3 + ((j * 17) % 26) / 10,
          2.4 + ((j * 13) % 25) / 10,
          0.48,
          0.052,
        );
      for (let d of [-1, 1]) {
        peak(g, "#285572", x + d * 0.76, 2.78, 0.52, 0.57, 1.35);
        peak(g, snow, x + d * 0.76, 3.12, 0.52, 0.47, 1.04);
      }
      box(g, cream, x, 3.51, 0.94, 0.13, 3.3, 0.14);
      box(g, cream, x, 3.54, 0.94, 3.15, 0.14, 0.15);
      box(g, cream, x, 1.92, 0.86, 3.49, 0.18, 1.05);
      for (let d of [-1, 1])
        box(g, red, x + d * 1.52, 3.65, 0.88, 0.36, 3.2, 0.45);
    }
    for (let j = -7; j <= 7; j++) {
      orb(
        g,
        "#276653",
        (j * L) / 16,
        5.52 - 0.26 * Math.cos(j * 0.85),
        0.48,
        0.67,
        0.23,
        0.25,
      );
      orb(
        g,
        j % 2 ? gold : "!#ff8473",
        (j * L) / 16,
        5.36 - 0.26 * Math.cos(j * 0.85),
        0.65,
        0.106,
      );
    }
    if (k === 2) {
      box(g, brown, 0, 1.67, 0.42, 2.9, 3.38, 0.35);
      box(g, red, 0, 1.53, 0.65, 2.5, 3.05, 0.17);
      orb(g, gold, 0.78, 1.4, 0.8, 0.15);
    }
    batch(g);
  }
  for (let [x, z] of [
    [-7.45, -6.2],
    [7.45, -6.2],
    [-7.46, 6],
    [7.46, 6],
  ]) {
    disc(fixed, brown, x, 0.34, z, 0.45, 0.67);
    for (let i = 0; i < 3; i++)
      peak(fixed, "#226050", x, 1 + i * 0.7, z, 0.88 - i * 0.17, 1.6);
    star(fixed, x, 3.25, z, 0.29);
    for (let k = 0; k < 6; k++)
      orb(
        fixed,
        k % 2 ? gold : red,
        x + Math.sin(k * 2) * 0.49,
        1.14 + k * 0.2,
        z + Math.cos(k * 2) * 0.49,
        0.1,
      );
  }
  box(fixed, red, 0, 0.015, 2.05, 2.13, 0.027, 9.82);
  for (let d of [-1, 1])
    box(fixed, cream, d * 0.91, 0.035, 2.05, 0.065, 0.016, 9.72);
  for (let z = 0; z < 7; z++)
    box(fixed, cream, 0, 0.035, z, 0.21, 0.012, 0.21).rotation.y = Math.PI / 4;
  for (let [x, z] of [
    [-2.1, 1],
    [2.1, 1],
    [2.55, -5.27],
  ]) {
    box(fixed, brown, x, 0.55, z, 1.17, 1.09, 1.16);
    box(fixed, maple, x, 1.13, z, 1.31, 0.15, 1.23);
    for (let y of [0.33, 0.82]) {
      box(fixed, "#e59b5f", x, y, z + 0.59, 1.08, 0.42, 0.09);
      orb(fixed, gold, x, y, z + 0.68, 0.073);
    }
    box(fixed, red, x, 1.26, z, 0.75, 0.14, 0.73);
    box(fixed, cream, x, 1.35, z, 0.67, 0.05, 0.68);
  }
  const chief = elf(fixed, -2.65, -4.3, red, "#ffd1a2", 1);
  shadow(fixed, -2.65, -4.3, 0.69, 0.45);
  batch(chief);
  let machine = group(fixed, 0, 0, -5.56);
  // Décor lumineux et ombres de contact supplémentaires sur les profils supérieurs.
  for (const [x, z] of desks) {
    shadow(detail, x, z + 0.18, 2.14, 0.99);
    for (let d of [-1, 1])
      orb(detail, gold, x + 1.36 * d, 1.98, z - 0.12, 0.13);
  }
  batch(detail);
  box(machine, red, 0, 1.29, 0, 3.6, 2.6, 1.65);
  box(machine, cream, 0, 2.64, 0, 3.98, 0.17, 1.87);
  box(machine, ink, 0, 1.12, 0.88, 3.06, 1.59, 0.18);
  let core = group(scene, 0, 1.12, -4.55);
  box(
    core,
    id === "D1"
      ? "!#fc9555"
      : id === "G1"
        ? "!#e2f4ff"
        : id === "N2"
          ? "!#65d6ca"
          : id === "N3"
            ? "#d8a57e"
            : cream,
    0,
    0,
    0,
    2.77,
    1.28,
    0.07,
  );
  if (id === "D1") {
    disc(machine, cream, -1.23, 2.79, 0, 0.45, 0.16);
    disc(machine, ink, -1.23, 3.04, 0, 0.09, 0.38);
    disc(machine, maple, -1.23, 3.32, 0, 0.57, 0.11);
    disc(machine, cream, -1.23, 3.05, 0.14, 0.23, 0.09).rotation.x = 1.57;
    box(machine, red, -1.23, 3.08, 0.23, 0.035, 0.23, 0.05).rotation.z = -0.42;
  }
  for (let k = 0; k < 4; k++) {
    orb(machine, cream, k * 0.68 - 1.02, 2.22, 0.96, 0.16);
    let light = orb(scene, gold, k * 0.68 - 1.02, 2.22, -4.45, 0.115);
    lamps.push(light);
  }
  star(machine, 0, 3.51, 0.39, 0.61);
  const { wall } = trade;
  function biscuit(g, x, y, z, baked = true) {
    disc(g, baked ? "#be682a" : "#ffdd9e", x, y, z, 0.3, 0.103);
    if (baked)
      for (let d of [-1, 0, 1])
        orb(
          g,
          d ? brown : snow,
          x + d * 0.13,
          y + 0.063,
          z + 0.09 * Math.cos(3 * d),
          0.051,
        );
  }
  function jar(g, x, y, z, c) {
    disc(g, c, x, y + 0.31, z, 0.21, 0.6);
    disc(g, cream, x, y + 0.62, z, 0.23, 0.095);
    box(g, cream, x, y + 0.31, z + 0.19, 0.22, 0.21, 0.04);
  }
  const kit2 = {
    box,
    orb,
    group,
    disc,
    crystal,
    shape,
    tube,
    gem,
    ring,
    peak,
    gift,
    star,
    red,
    gold,
    cream,
    ink,
    brown,
    maple,
    snow,
    color,
    biscuit,
    jar,
    batch,
  };
  function kitchen(g, j) {
    const moving = group(g);
    if (j === 0) {
      disc(g, red, 0, 0.15, 0, 0.55, 0.3);
      orb(moving, "#ffe2a2", 0, 0.35, 0, 0.48, 0.22, 0.42);
      for (let d of [-1, 1]) orb(moving, cream, d * 0.24, 0.56, -0.1, 0.16);
      return (u) => {
        moving.scale.set(1 + 0.15 * u, 1 - 0.28 * u, 1);
        moving.position.z = u * 0.16;
      };
    }
    if (j === 1) {
      box(g, "#ffdfaa", 0, 0.04, 0, 1.51, 0.085, 0.88);
      shape(moving, ring, "#93878d", 0, 0, 0, 0.081, 0.081, 0.32).rotation.x =
        Math.PI / 2;
      return (u) => {
        moving.position.y = 0.2 + 0.55 * u;
      };
    }
    if (j === 2) {
      box(g, red, 0, 0.5, -0.35, 1.8, 1, 0.65);
      box(g, ink, 0, 0.52, 0, 1.5, 0.67, 0.05);
      box(moving, ink, 0, 0.28, 0.14, 1.48, 0.08, 0.91);
      for (let x of [-0.4, 0.4]) biscuit(moving, x, 0.39, 0.26, false);
      return (u) => {
        moving.position.z = u * 0.55 - 0.28;
      };
    }
    for (let x of [-0.44, 0.36]) biscuit(g, x, 0.11, 0);
    peak(moving, "#f290a1", 0, 0.5, 0, 0.19, 0.56).rotation.z = Math.PI;
    return (u) => {
      moving.position.x = u * 0.78 - 0.43;
      moving.position.y = 0.13 * Math.sin(u * Math.PI);
    };
  }
  for (let [j, [x, z]] of desks.entries()) {
    let table = group(fixed, x, 0, z),
      worker = group(scene, x, 0, z - 0.74);
    box(table, brown, 0, 0.58, 0, 3.18, 1.13, 1.23);
    box(table, cream, 0, 1.22, 0, 3.47, 0.22, 1.52);
    box(table, red, 0, 0.68, 0.64, 2.9, 0.61, 0.09);
    for (let d of [-1, 1]) {
      orb(table, gold, d * 0.69, 0.67, 0.72, 0.093);
      jar(table, d * 1.34, 1.33, -0.12, d < 0 ? color : red);
    }
    if (j < p.cfg.workers) {
      let head = elf(
        worker,
        0,
        0,
        [red, "#39877b", "#86549b", "#4879ac"][j],
        ["#f2bd8e", "#c58768", "#915c43", "#ffd2aa"][j],
        1,
      );
      head.position.y = 0.55;
      if (id === "D1" || id === "N3") {
        disc(head, cream, 0, 2.11, 0, 0.58, 0.48);
        for (let k = -1; k <= 1; k++)
          orb(head, snow, k * 0.35, 2.38, 0, 0.34, 0.31, 0.52);
      } else {
        for (let d of [-1, 1])
          shape(head, ring, ink, 0.21 * d, 1.36, 0.64, 0.043, 0.043, 0.09);
      }
      box(head, cream, 0, 0.67, 0.31, 0.5, 0.5, 0.07);
      batch(head);
      people.push(worker);
    }
    let tools = group(scene, x, 1.34, z + 0.2);
    let fn =
      id === "D1"
        ? kitchen(tools, j)
        : id === "L"
          ? printer(tools, j, kit2, p)
          : id === "A"
            ? cabinet(tools, j, kit2)
            : otherTrade(id, tools, j, kit2);

    const groups = [];
    tools.traverse((o) => {
      if (o.isGroup) groups.push(o);
    });
    groups.forEach(batch);
    work.push({ tools, fn });
    batch(table);
    let spill = group(scene, x + (x > 0 ? -1.5 : 1.5), 0.09, z + 1.2);
    if (id === "D1" || id === "N3") {
      orb(spill, id === "D1" ? cream : brown, 0, 0, 0, 0.72, 0.055, 0.47);
      box(spill, red, 0.19, 0.08, 0, 0.44, 0.28, 0.27).rotation.y = 0.43;
    } else if (id === "G3")
      box(spill, brown, 0, 0.03, 0, 1.6, 0.15, 0.23).rotation.y = 0.55;
    else if (id === "G2") {
      for (let h = 0; h < 3; h++)
        box(
          spill,
          h === 1 ? cream : red,
          h * 0.26,
          0.03 * h,
          0,
          0.66,
          0.03,
          0.69,
        ).rotation.y = h * 0.7;
    } else {
      product(id, spill, kit2);
      spill.rotation.z = Math.PI / 2;
      spill.position.y = 0.32;
    }
    batch(spill);
    mess.push(spill);
  }
  for (let k = 0; k < 12; k++) {
    let g = group(
      scene,
      -1.34 + (k % 4) * 0.88,
      k < 4 ? 2.82 : 1.45 + Math.floor((k - 4) / 4) * 0.42,
      k < 4 ? -5.3 : -4.27,
    );
    if (id === "D1") biscuit(g, 0, 0, 0, true);
    else product(id, g, kit2);
    if (id === "G1") {
      g.position.x = ((k % 4) - 1.5) * 0.81;
      g.position.z = -4.19;
      g.rotation.z = Math.PI / 4;
    }
    batch(g);
    goods.push(g);
  }
  if (id !== "D1") decorate(id, machine, kit2, scene, work);
  batch(machine);
  batch(core);
  batch(fixed);
  let lastTag = 0;
  let gauge = null,
    bridge = null,
    support = null;
  if (p.cfg.level === "4e" && id === "N1") {
    let unit = group(scene, 2.4, 0.15, -4.15);
    box(unit, ink, 0, 1.94, 0, 0.9, 3.8, 0.26);
    box(unit, cream, 0, 2, 0.15, 0.41, 3.33, 0.14);
    for (let n = 0; n < 11; n++)
      box(unit, cream, 0.32, 0.55 + n * 0.29, 0.16, 0.13, 0.033, 0.08);
    orb(unit, "!#ef5167", 0, 0.45, 0.26, 0.24);
    batch(unit);
    gauge = group(unit, 0, 0.45, 0.28);
    box(gauge, "!#ef5167", 0, 0.5, 0, 0.19, 1, 0.1);
    gauge.scale.y = 1.1;
  }
  if (p.cfg.level === "4e" && id === "G3") {
    bridge = group(scene, 2.6, 0.1, -3.3);
    for (let d of [-1, 1]) {
      box(bridge, maple, d * 0.65, 0.72, 0, 0.18, 1.44, 0.18);
      box(bridge, brown, d * 0.65, 0.69, 1.03, 0.16, 0.21, 2.64).rotation.x =
        0.64;
    }
    for (let i = 0; i < 8; i++)
      box(
        bridge,
        cream,
        0,
        1.55 - i * 0.19,
        i * 0.26,
        1.7,
        0.12,
        0.32,
      ).rotation.x = 0.64;
    support = group(scene, 0, 3.4, -3.25);
    for (let d of [-1, 1])
      box(support, maple, 1.64 * d, 0.89, 0, 3.84, 0.27, 0.25).rotation.z =
        -d * 0.51;
    box(support, brown, 0, 0, 0, 7, 0.25, 0.3);
    box(support, gold, 0, 0.9, 0, 0.15, 1.8, 0.15);
    batch(bridge);
    batch(support);
  }
  return {
    scene,
    solid: blocked,
    update(p, t, dt, cam, tag, quality) {
      let f = stage(p, id),
        count = 0,
        npc = 1;
      let pace =
        p.cfg.density === "Réduite" || p.eco
          ? 0.53
          : p.cfg.density === "Dense"
            ? 1.3
            : 1;
      if (bridge) {
        bridge.visible = f >= 0.5;
        support.visible = f === 1;
      }
      if (gauge) {
        let now = p.done[id]
          ? (p.tempTime = Math.min(3, (p.tempTime || 0) + dt))
          : 0;
        let steps = [-8, 5, -4, -11, -11],
          j = Math.floor(now);
        gauge.scale.y =
          (steps[j] + (steps[j + 1] - steps[j]) * (now - j) + 15) * 0.15;
      }
      detail.visible = quality > 0;
      sun.intensity =
        1.28 + f * 0.95 + (quality === 2 ? 0.14 + 0.08 * Math.sin(2 * t) : 0);
      for (let k = 0; k < 4; k++)
        walls[k].visible = walls[k].position.dot(cam.position) < 6;
      core.visible = f > 0;
      for (let j = 0; j < 4; j++) {
        lamps[j].visible = (j + 0.5) / 4 <= f;
        mess[j].visible = (j + 0.5) / 4 > f;
        const worker = people[j],
          cell = work[j],
          ready = f > j / 4;
        temp
          .set(cell.tools.position.x, 1.5, cell.tools.position.z)
          .project(cam);
        let visible = Math.abs(temp.x) < 1.25 && Math.abs(temp.y) < 1.4;
        if (!visible) continue;
        if (id === "L" && j === 0 && p.print && !p.print.finished) {
          p.print.t = Math.min(8, p.print.t + dt);
          p.print.finished = p.print.t >= 8;
        }
        let angle = t * pace * (j + 2) * 1.17 + j,
          u = 0.5 + 0.5 * Math.sin(angle);
        cell.tools.visible = true;
        if (ready) {
          cell.fn(u, t * pace);
          count++;
        }
        if (worker) {
          npc++;
          worker.rotation.y = ready
            ? 0.16 * Math.sin(angle)
            : 0.64 * Math.sin(angle);
          worker.position.y = ready
            ? -0.1 * u
            : 0.12 * Math.abs(Math.sin(angle));
          worker.rotation.x = ready ? 0.095 * u : 0.02;
          count++;
        }
      }
      for (let j = 0; j < goods.length; j++) {
        let g = goods[j];
        g.visible = j < Math.ceil(f * goods.length);
        if (id === "N1" && j < 4 && f > 0.24)
          g.position.x = ((t * 0.81 + j * 0.88) % 3.52) - 1.76;
        if (id === "F" && j < 4 && f > 0) {
          g.position.x = 2.3 - ((t * 0.85 + j) % 4);
          g.position.y = 3.24 - (0.66 * ((t * 0.85 + j) % 4)) / 4;
        } else if (g.visible && f === 1) {
          g.position.y =
            (j < 4 ? 2.82 : 1.45 + Math.floor((j - 4) / 4) * 0.42) +
            0.042 * Math.sin(3 * t + j);
        }
      }
      if (f === 1) count++;
      if (t - lastTag > 0.055 || !lastTag) {
        for (let [k, x, z] of points(p))
          tag(
            k,
            temp
              .set(
                x,
                k.startsWith("staff")
                  ? 3.5
                  : k === "chief"
                    ? 2.9
                    : k === "work"
                      ? 4.02
                      : 1.65,
                z,
              )
              .project(cam),
          );
        lastTag = t;
      }
      return { people: npc, animated: count };
    },
    dispose() {
      scene.traverse((o) => {
        if (o.isInstancedMesh) o.dispose();
      });
      scene.clear();
    },
  };
}
function product(i, g, k) {
  const { disc, box, orb, crystal, red, cream, ink, brown, gold } = k;
  if (i === "N1") {
    box(g, red, 0, 0, 0, 0.68, 0.27, 0.39);
    box(g, cream, -0.17, 0.23, 0, 0.27, 0.26, 0.38);
    for (let x of [-0.21, 0.21])
      disc(g, ink, x, -0.13, 0.19, 0.115, 0.09).rotation.x = 1.57;
  } else if (i === "G1") crystal(g, "!#80e4ff", 0, 0.14, 0, 0.6);
  else if (i === "N2") {
    disc(g, "#44bda0", 0, 0.08, 0, 0.22, 0.33);
    disc(g, cream, 0, 0.32, 0, 0.1, 0.16);
  } else if (i === "N3") {
    box(g, brown, 0, 0.08, 0, 0.7, 0.21, 0.45);
    for (let x of [-0.22, 0, 0.22])
      box(g, "#9b4e38", x, 0.21, 0, 0.185, 0.12, 0.37);
  } else if (i === "G3") {
    box(g, "#ecb642", 0, 0.12, 0, 0.74, 0.36, 0.45);
    for (let x of [-0.24, 0.24]) box(g, brown, x, 0.12, 0, 0.056, 0.38, 0.48);
  } else {
    box(g, red, 0, 0.19, 0, 0.56, 0.47, 0.47);
    box(g, gold, 0, 0.19, 0, 0.09, 0.49, 0.5);
    box(g, cream, 0, 0.19, 0, 0.59, 0.49, 0.09);
  }
}
function deer(g, k) {
  const { orb, box, cream, brown, ink, maple, red } = k;
  orb(g, maple, 0, 0.4, 0, 0.57, 0.45, 0.43);
  orb(g, maple, 0.36, 0.93, 0.12, 0.42);
  orb(g, cream, 0.38, 0.81, 0.41, 0.3, 0.2, 0.17);
  orb(g, "#e0443b", 0.38, 0.85, 0.58, 0.115);
  for (let d of [-1, 1]) {
    orb(g, ink, 0.38 + d * 0.18, 1.02, 0.48, 0.06);
    box(g, brown, 0.37 + d * 0.27, 1.4, 0.11, 0.08, 0.51, 0.08).rotation.z =
      -d * 0.35;
    box(g, brown, 0.37 + d * 0.42, 1.46, 0.11, 0.24, 0.07, 0.07);
    box(g, brown, d * 0.29, 0.16, 0.2, 0.14, 0.33, 0.15);
  }
}
function otherTrade(i, g, j, k) {
  const {
    group,
    box,
    orb,
    disc,
    peak,
    crystal,
    cream,
    ink,
    brown,
    maple,
    red,
    gold,
    snow,
  } = k;
  let m = group(g);
  const part = (where, x = 0, y = 0.2, z = 0) => {
    let item = group(where, x, y, z);
    product(i, item, k);
    return item;
  };
  let x = (u) => (m.position.x = 1.14 * u - 0.57),
    lift = (u) => (m.position.y = 0.54 * u);
  if (i === "N1") {
    box(g, ink, 0, 0.08, 0, 2.4, 0.12, 0.71);
    for (let a = -1; a <= 1; a += 0.25)
      box(g, "#8194a9", a, 0.15, 0, 0.13, 0.06, 0.65);
    if (j === 3) {
      part(m, 0, 0.4);
      return (_, t) => (m.position.x = (t % 2) - 1);
    }
    part(g, 0, 0.38).scale.setScalar(1.34);
    if (!j) {
      disc(m, ink, 0.21, 0.17, 0.32, 0.16, 0.07).rotation.x = 1.57;
      return (u) => (m.position.z = 0.42 * u);
    }
    if (j === 1) {
      box(m, maple, 0, 1.13, 0, 0.095, 0.8, 0.1);
      box(m, "#35a5ae", 0, 0.72, 0, 0.32, 0.21, 0.13);
      return x;
    }
    disc(m, "#6dcad9", 0, 0.62, 0.44, 0.28, 0.05).rotation.x = 1.57;
    box(m, ink, 0.3, 0.99, 0.43, 0.09, 0.6, 0.1).rotation.z = -0.66;
    return x;
  }
  if (i === "G1") {
    if (j === 1) {
      crystal(g, "#75dbff", 0, 0.53, 0, 1);
      box(m, ink, 0.28, 0.81, 0.08, 0.14, 0.69, 0.1).rotation.z = -0.53;
      return lift;
    }
    for (let a = -2; a <= 2; a++)
      box(
        g,
        a % 2 ? "#8ae5ff" : "#c89af1",
        a * 0.36,
        0.11,
        0,
        0.32,
        0.12,
        0.57,
      );
    box(m, gold, 0, 0.24, 0.04, 0.32, 0.1, 0.4);
    if (j > 1) crystal(m, "#9be9ff", 0, 0.56, 0, 0.49);
    return (u) => {
      x(u);
      m.position.y = 0.35 * Math.sin(u * Math.PI);
      m.rotation.y = j * u;
    };
  }
  if (i === "N2") {
    if (j % 2) {
      part(m).scale.setScalar(1.45);
      disc(g, ink, 0.39, 0.09, 0, 0.35, 0.17);
      return (u) => {
        m.rotation.z = -u * 0.93;
        m.position.y = 0.31 + u * 0.36;
      };
    }
    box(g, ink, 0, 0.34, 0, 2, 0.61, 0.41);
    for (let a = -2; a <= 2; a++)
      orb(
        m,
        ["!#ff8377", gold, "!#74e8bc"][Math.abs(a)],
        a * 0.36,
        0.42,
        0.29,
        0.135,
      );
    return (u) => (m.position.y = 0.21 * Math.sin(5 * u));
  }
  if (i === "G2" || (i === "F" && j === 0)) {
    if (j === 0 && i === "G2") {
      box(g, red, 0, 0.04, 0, 2, 0.07, 1);
      disc(m, ink, 0, 0.25, 0, 0.23, 0.09).rotation.x = 1.57;
      return x;
    }
    if (j === 1) {
      box(g, red, 0, 0.06, 0, 0.8, 0.1, 0.75);
      box(m, "#f89d66", 0.42, 0, 0, 0.83, 0.07, 0.75);
      m.position.set(0.4, 0.1, 0);
      return (u) => (m.rotation.z = u * 1.6);
    }
    part(g, 0, 0.05).scale.setScalar(1.46);
    if (j === 2) {
      for (let d of [-1, 1]) orb(m, gold, d * 0.15, 0.78, 0, 0.21, 0.13, 0.11);
      return lift;
    }
    part(m, 0, 0.75);
    return (u) => {
      x(u);
      m.position.y = 0.44 * Math.sin(Math.PI * u);
    };
  }
  if (i === "N3") {
    box(g, ink, 0, 0.08, 0, 1.56, 0.14, 0.81);
    if (!j) {
      disc(g, brown, 0, 1.02, 0, 0.42, 0.45);
      disc(m, "#692c27", 0, 0.41, 0, 0.09, 0.82);
      disc(g, brown, 0, 0.19, 0, 0.36, 0.1);
      return (u) => (m.scale.x = m.scale.z = 0.28 + u);
    }
    if (j === 1) {
      part(m, 0, 0.24).scale.setScalar(1.68);
      return lift;
    }
    if (j === 2) {
      part(g, 0, 0.22).scale.setScalar(1.7);
      peak(m, cream, 0, 0.93, 0, 0.21, 0.5).rotation.x = 3.14;
      return x;
    }
    part(m, 0, 0.22);
    box(g, red, 0.71, 0.3, 0, 0.72, 0.39, 0.74);
    return (u) => {
      x(u);
      m.position.y = 0.44 * u;
    };
  }
  if (j === 2 || (i === "F" && j === 1)) {
    deer(g, k);
    orb(m, "#f25242", 0.41, 0.63, 0.74, 0.15);
    return lift;
  }
  if (i === "G3" && j === 1) {
    part(m, 0, 0.21).scale.setScalar(1.82);
    return x;
  }
  if (i === "F") {
    box(g, ink, 0, 0.28, 0, 1.9, 0.55, 0.49);
    for (let a of [-1, 0, 1]) orb(g, cream, a * 0.58, 0.3, 0.29, 0.13);
    orb(m, gold, 0, 0.32, 0.38, 0.13);
    return x;
  }
  for (let d of [-1, 1]) box(g, maple, d * 0.72, 0.41, 0, 0.21, 0.82, 0.22);
  box(g, brown, 0, 0.35, 0, 1.95, 0.18, 0.17);
  box(m, cream, 0, 0.73, 0, 1.94, 0.18, 0.17);
  return lift;
}
function decorate(i, g, k, scene, work) {
  const {
    box,
    orb,
    disc,
    crystal,
    group,
    cream,
    ink,
    gold,
    red,
    brown,
    batch,
  } = k;
  if (i === "N1") {
    for (let j of [-1, 1]) {
      disc(g, ink, j, 2.94, 0, 0.5, 0.18).rotation.x = 1.57;
      for (let a = 0; a < 8; a++)
        box(
          g,
          ink,
          j + 0.53 * Math.cos(a * 0.785),
          2.94 + 0.53 * Math.sin(a * 0.785),
          0,
          0.19,
          0.19,
          0.17,
        );
    }
  }
  if (i === "G1") {
    for (let a = -3; a <= 3; a++)
      crystal(
        g,
        a % 2 ? "#71cefa" : "#d4c6ff",
        a * 0.53,
        3.05,
        0,
        1.45 - Math.abs(a) * 0.21,
      );
  }
  if (i === "N2") {
    for (let d of [-1, 1]) {
      disc(g, ink, 1.37 * d, 3.54, 0, 0.09, 1.96);
      orb(g, "!#75f8e1", 1.37 * d, 4.52, 0, 0.35);
    }
  }
  if (i === "G2")
    for (let j = -2; j <= 2; j++)
      disc(g, j % 2 ? red : cream, j * 0.74, 3.04, 0, 0.28, 0.85);
  if (i === "N3")
    for (let j = 0; j < 3; j++)
      disc(g, brown, 0, 2.78 + j * 0.57, -0.2, 1.42 - 0.43 * j, 0.5);
  if (i === "G3" || i === "F") {
    for (let d of [-1, 1]) {
      let a = group(g, d * 2.35, 2.2, -0.4);
      deer(a, k);
      batch(a);
      if (i === "G3")
        box(g, brown, d * 1.58, 4.35, -0.3, 4, 0.34, 0.33).rotation.z =
          -d * 0.51;
      else {
        box(g, gold, 0, 0.24, d * 0.69, 5.21, 0.16, 0.16);
        box(g, red, d * 1.89, 1.2, 0, 0.32, 2.01, 1.8).rotation.z = -d * 0.33;
      }
    }
  }
}
function cabinet(g, j, { box, orb, group, ink, red, cream, gold }) {
  let star = group(g);
  box(g, ink, 0, 0.62, 0, 1.66, 1.28, 0.6);
  box(g, red, 0, 1.28, 0, 1.79, 0.21, 0.76);
  box(g, "!#31547d", 0, 0.74, 0.34, 1.41, 0.78, 0.08);
  box(g, ink, 0, 0.24, 0.53, 1.72, 0.21, 0.63);
  orb(g, red, -0.55, 0.47, 0.69, 0.1);
  for (let i = 0; i < 5; i++)
    orb(g, i % 2 ? gold : cream, -0.5 + 0.25 * i, 1, 0.41, 0.068);
  orb(star, gold, 0, 0.63, 0.45, 0.097);
  return (u) => (star.position.x = u - 0.5);
}
function printer(g, j, k, p) {
  let { box, orb, group, disc, ink, cream, red, gold } = k;
  for (let d of [-1, 1]) box(g, ink, d * 0.96, 1, 0, 0.11, 2, 0.19);
  box(g, ink, 0, 2, 0, 2.1, 0.15, 0.25);
  disc(g, red, 0.8, 2.31, 0, 0.32, 0.36).rotation.x = 1.57;
  box(g, ink, 0, 0.09, 0, 2.1, 0.17, 1.09);
  let arm = group(g),
    nozzle = group(arm);
  box(arm, cream, 0, 0, 0, 1.96, 0.09, 0.13);
  box(nozzle, red, 0, 0, 0, 0.35, 0.3, 0.38);
  disc(nozzle, gold, 0, -0.2, 0, 0.08, 0.2);
  let model = group(g),
    layers = [];
  for (let i = 0; i < 23; i++) {
    let piece = group(model, 0, 0.21 + 0.06 * i, 0);
    layers.push(piece);
  }
  let last = -1;
  function build(index) {
    if (index === last) return;
    last = index;
    for (let [i, q] of layers.entries()) {
      q.traverse((o) => {
        if (o.isInstancedMesh) o.dispose();
      });
      q.clear();
      if (index === 0)
        disc(
          q,
          i < 4 ? "#84452f" : "#328864",
          0,
          0,
          0,
          i < 4 ? 0.13 : 0.6 * (1 - (i - 4) / 21) + 0.05 * (i % 4),
          0.065,
        );
      if (index === 1) {
        let r = i < 13 ? 6.6 : 5.2;
        disc(
          q,
          i === 13 ? red : cream,
          0,
          0,
          0,
          Math.sqrt(Math.max(0, r * r - (i - (i < 13 ? 6 : 18)) ** 2)) * 0.075,
          0.065,
        );
        if (i === 18) orb(q, "#e87933", 0, 0, 0.4, 0.09);
      }
      if (index === 2) {
        let w = [
          0.53, 0.5, 0.49, 0.43, 0.38, 0.35, 0.33, 0.32, 0.38, 0.44, 0.49, 0.54,
          0.6, 0.7, 0.69, 0.32, 0.28, 0.23, 0.18, 0.15, 0.1, 0.07, 0.03,
        ][i];
        box(q, gold, 0, 0, 0, 2 * w, 0.065, 0.35);
        if (i < 4) box(q, ink, 0, 0, 0.181, 0.42 - i * 0.1, 0.063, 0.01);
      }
      if (index === 3) {
        box(q, i === 12 ? gold : red, 0, 0, 0, 1.1, 0.063, 0.97);
        box(q, gold, 0, 0, 0, 0.15, 0.064, 1);
      }
      if (index === 4) {
        if (i < 6 || i >= 18) {
          for (let d of [-1, 1])
            box(q, "#91412e", d * 0.29, 0, 0, 0.12, 0.064, 0.23);
        } else disc(q, "#c38158", 0, 0, 0, i < 12 ? 0.54 : 0.4, 0.062);
        if (i === 14) orb(q, red, 0, 0, 0.41, 0.13);
      }
      if (index === 5) {
        let y = i - 11;
        box(q, "#69daff", 0, 0, 0, 0.09, 0.064, 0.12);
        for (let d of [-1, 1])
          box(q, cream, d * y * 0.055, 0, 0, 0.15, 0.064, 0.12);
        if (!y) box(q, cream, 0, 0, 0, 1.36, 0.063, 0.12);
      }
      k.batch(q);
    }
  }
  return (u, t) => {
    let task = j ? null : p.print;
    build(task?.index ?? j % 6);
    let f = j ? 1 : task ? task.t / 8 : 0;
    for (let i = 0; i < layers.length; i++)
      layers[i].visible = i < Math.ceil(f * layers.length);
    arm.position.y = 0.53 + 1.4 * f;
    nozzle.position.x = task && !task.finished ? 0.66 * Math.sin(t * 9) : 0.76;
  };
}
