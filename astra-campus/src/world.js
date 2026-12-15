import { venues, stops } from "../scenarios/campus.js";
import { monitor } from "./performance.js";
import * as T from "three";
import { rides, discoveries } from "../scenarios/interiors.js";
import { places } from "../scenarios/noel.js";
export function solid(x, z) {
  return (
    Math.abs(x) > 48 ||
    Math.abs(z) > 54 ||
    Math.hypot(x, z) < 2 ||
    Object.entries(places).some(
      ([id, [, , a, b]]) =>
        id != "T" && Math.abs(x - a) < 3.45 && Math.abs(z - b) < 3,
    )
  );
}
export function move(p, x, z) {
  if (!solid(p.x + x, p.z)) p.x += x;
  if (!solid(p.x, p.z + z)) p.z += z;
}
export function init(canvas, state, update) {
  const boot = performance.now(),
    perf = monitor(state);
  let r = new T.WebGLRenderer({ canvas, antialias: false, alpha: true }),
    s = new T.Scene(),
    cam = new T.PerspectiveCamera(43, 1, 0.1, 150);
  s.fog = new T.FogExp2(0x869bce, 0.018);
  s.add(new T.HemisphereLight(0xfffaff, 0x9284cb, 1.88));
  let sun = new T.DirectionalLight(0xffe6c6, 2.1);
  sun.position.set(-15, 30, 18);
  s.add(sun);
  let cube = new T.BoxGeometry(),
    ball = new T.SphereGeometry(1, 9, 6),
    cone = new T.ConeGeometry(1, 1, 8),
    tube = new T.CylinderGeometry(1, 1, 1, 10),
    mats = {},
    snow = "#eef6ff",
    wood = "#794141",
    cream = "#ffe7bc",
    gold = "!#ffcf60",
    dark = "#292138";
  function group(p, x = 0, y = 0, z = 0) {
    let g = new T.Group();
    p.add(g);
    g.position.set(x, y, z);
    return g;
  }
  function shape(g, geo, col, x, y, z, w, h, d) {
    let m = (mats[col] ??=
      col[0] == "!"
        ? new T.MeshBasicMaterial({ color: col.slice(1) })
        : new T.MeshLambertMaterial({ color: col }));
    let o = new T.Mesh(geo, m);
    o.scale.set(w, h, d);
    o.position.set(x, y, z);
    g.add(o);
    return o;
  }
  let box = (g, c, ...a) => shape(g, cube, c, ...a),
    orb = (g, c, x, y, z, w, h = w, d = w) =>
      shape(g, ball, c, x, y, z, w, h, d),
    peak = (g, c, x, y, z, w, h) => shape(g, cone, c, x, y, z, w, h, w);
  let seed = 541,
    rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const fixed = group(s);
  box(fixed, "#c7ddff", 0, -0.28, 0, 130, 0.55, 130);
  for (let i = 0; i < 55; i++) {
    let a = i * 2.4,
      x = Math.cos(a),
      z = Math.sin(a),
      l = 45 + rnd() * 19;
    peak(fixed, "#6483bd", x * 53, 4, z * 53, 12, 10 + 20 * rnd());
    let g = group(fixed, x * l, 0, z * l);
    g.scale.setScalar(0.55 + rnd());
    tree(g, false);
  }
  function tree(g, main) {
    shape(g, tube, wood, 0, 0.8, 0, 0.45, 1.6, 0.45);
    for (let i = 0; i < 4; i++) {
      let R = 2.3 - i * 0.39,
        y = 2 + i * 1.25;
      peak(g, main ? "#126051" : "#295674", 0, y, 0, R, 3.55);
      peak(g, snow, 0, y + 0.34, 0, R * 0.89, 3.25);
      if (main)
        for (let j = 0; j < 20; j++) {
          let a = j * 0.314,
            r = R * 0.94;
          orb(
            g,
            [gold, "!#f75443", "!#ffe796", "!#70e1de"][j % 4],
            Math.sin(a) * r,
            y - 1.42 + 0.12 * Math.cos(4 * a),
            Math.cos(a) * r,
            j % 2 ? 0.15 : 0.1,
          );
        }
    }
  }
  let centerTree = group(s);
  tree(centerTree, true);
  const stars = new Map();
  function star(g, x, y, z, r) {
    let path = new T.Shape();
    for (let i = 0; i < 10; i++) {
      let a = (i * Math.PI) / 5,
        l = i % 2 ? r * 0.49 : r;
      path[i ? "lineTo" : "moveTo"](Math.sin(a) * l, Math.cos(a) * l);
    }
    let o = shape(
      g,
      stars.get(r) ||
        new T.ExtrudeGeometry(path, {
          depth: 0.13,
          bevelSize: 0.05,
          bevelThickness: 0.05,
          bevelSegments: 1,
        }),
      gold,
      x,
      y,
      z,
      1,
      1,
      1,
    );
    stars.set(r, o.geometry);
    return o;
  }
  let top = star(s, 0, 7.85, 0, 0.83);
  function gift(g, x, z, c) {
    box(g, c, x, 0.39, z, 0.82, 0.78, 0.82);
    box(g, cream, x, 0.4, z, 0.15, 0.83, 0.85);
    box(g, cream, x, 0.4, z, 0.85, 0.83, 0.15);
    for (let k of [-1, 1])
      orb(g, cream, x + 0.12 * k, 0.9, z, 0.14, 0.08, 0.08);
  }
  for (let i = 0; i < 10; i++)
    gift(
      fixed,
      1.65 * Math.sin(i * 2),
      1.65 * Math.cos(i * 2),
      ["#be3645", "#e48641", "#287a81"][i % 3],
    );
  let lights = {},
    people = {},
    houses = {};
  function elf(parent, x, z, c, skin = "#ffcfad", hat = 0, hair = "#69333b") {
    let g = group(parent, x, 0, z);
    for (let d of [-1, 1]) {
      orb(g, dark, 0.19 * d, 0.15, 0.07, 0.155, 0.16, 0.22);
      orb(g, c, 0.37 * d, 0.63, 0, 0.139, 0.234, 0.16);
      orb(g, cream, 0.397 * d, 0.48, 0.06, 0.12);
    }
    orb(g, c, 0, 0.61, 0, 0.39, 0.5, 0.34);
    orb(g, cream, 0, 0.95, 0, 0.44, 0.12, 0.38);
    orb(g, hair, 0, 1.39, -0.06, 0.59, 0.56, 0.52);
    orb(g, skin, 0, 1.36, 0.1, 0.56, 0.49, 0.5);
    for (let d of [-1, 1]) {
      orb(g, dark, d * 0.21, 1.37, 0.567, 0.052, 0.082, 0.04);
      orb(g, snow, d * 0.2, 1.4, 0.606, 0.017);
      orb(g, "#f28a88", d * 0.34, 1.255, 0.49, 0.092, 0.046, 0.038);
      orb(g, hair, d * 0.44, 1.61, 0.3, 0.113, 0.19, 0.09);
    }
    orb(g, wood, 0, 1.225, 0.588, 0.05, 0.024, 0.02);
    if (hat == 1) orb(g, c, 0, 1.91, 0, 0.55, 0.42, 0.55);
    else peak(g, c, 0, 2.16, 0, 0.66, 1.05);
    orb(g, cream, 0, 1.8, 0, 0.673, 0.15, 0.66);
    orb(g, snow, 0, hat == 1 ? 2.33 : 2.66, 0, 0.17);
    return g;
  }
  for (let [id, [, , x, z, c]] of Object.entries(places)) {
    people[id] = elf(s, x, id == "T" ? z : z + 3.26, c);
    if (id == "T") continue;
    let g = (houses[id] = group(s, x, 0, z));
    box(g, c, 0, 1.75, 0, 5.8, 3.5, 4.7);
    for (let d of [-1, 1]) {
      box(g, wood, d * 2.78, 1.8, 2.35, 0.24, 3.6, 0.21);
      for (let j = -1; j < 2; j++) {
        box(g, cream, d * 2.91, 1.8, j * 1.44, 0.08, 1.47, 1.05);
        box(g, gold, d * 2.97, 1.8, j * 1.44, 0.08, 1.24, 0.82);
      }
      box(g, "#3b4e70", d * 1.9, 1.73, 2.38, 1.19, 1.56, 0.16);
      box(g, wood, d * 1.9, 1.73, 2.52, 0.11, 1.5, 0.1);
      box(g, wood, d * 1.9, 1.73, 2.52, 1.14, 0.11, 0.1);
      for (let i = 0; i < 2; i++)
        box(
          g,
          i ? snow : wood,
          d * 1.58,
          4.61 + i * 0.25,
          0,
          4.2,
          0.36,
          5.7,
        ).rotation.z = -d * 0.59;
    }
    let tri = new T.Shape();
    tri.moveTo(-3, 3.4);
    tri.lineTo(3, 3.4);
    tri.lineTo(0, 5.65);
    shape(
      g,
      new T.ExtrudeGeometry(tri, { depth: 4.7, bevelEnabled: false }),
      c,
      0,
      0,
      -2.35,
      1,
      1,
      1,
    );
    box(g, cream, 0, 1.34, 2.43, 1.68, 2.68, 0.22);
    box(g, wood, 0, 1.28, 2.56, 1.42, 2.56, 0.13);
    orb(g, gold, 0.45, 1.21, 2.67, 0.1);
    star(g, 0, 4.4, 2.43, 0.56);
    box(g, wood, 1.8, 5, -1, 0.86, 2, 0.81);
    box(g, snow, 1.8, 6, -1, 1.05, 0.34, 1.03);
    lights[id] = group(s, x, 0, z);
    for (let d of [-1, 1])
      box(lights[id], gold, 1.9 * d, 1.73, 2.475, 1, 1.36, 0.06);
    for (let j = -6; j <= 6; j++)
      orb(
        g,
        j % 2 ? gold : "!#ff8070",
        j * 0.445,
        3.07 + 0.012 * j * j,
        2.68,
        0.107,
      );
    if (id == "G1")
      for (let d of [-1, 1]) {
        shape(g, tube, c, 3 * d, 2, 0, 1, 5, 1);
        peak(g, snow, 3 * d, 6, 0, 1.33, 3.7);
      }
    if (id == "G2" || id == "F")
      for (let j = 0; j < 4; j++) gift(g, j - 1.5, 3.9, c);
    if (id == "N3" || id == "D1")
      for (let j = -4; j <= 4; j++)
        orb(g, j % 2 ? cream : "#ec6888", j * 0.55, 3.49, 2.77, 0.31);
  }
  let sled = group(s);
  box(sled, "#ba3042", 0, 0.6, 0, 3.8, 1, 1.8);
  box(sled, "#bf3241", -1.6, 1.35, 0, 0.5, 1.15, 1.8);
  for (let d of [-1, 1]) {
    box(sled, gold, 0, 0, 0.77 * d, 4.6, 0.14, 0.12);
    orb(sled, gold, 2.2, 0.12, 0.77 * d, 0.22);
  }
  elf(sled, 0.35, 1, "#b23346").position.set(0.5, 0.8, 0);
  gift(sled, -1, 0, "#36745b");
  let spark = star(s, 0, 0, 0, 0.48);
  let shadowGeo = new T.CircleGeometry(1, 20),
    shadowMat = new T.MeshBasicMaterial({
      color: 0x365992,
      transparent: true,
      opacity: 0.18,
      depthWrite: false,
    });
  function shadow(g, x, z, a, b) {
    let o = new T.Mesh(shadowGeo, shadowMat);
    g.add(o);
    o.rotation.x = -Math.PI / 2;
    o.position.set(x, 0.025, z);
    o.scale.set(a, b, 1);
    return o;
  }
  shadow(s, 0, 0, 3.2, 2.6);
  for (let [id, [, , x, z]] of Object.entries(places)) {
    if (id != "T") shadow(s, x, z + 0.2, 4.4, 3.4);
    let X = x,
      Z = z + (id == "T" ? 0 : 4.2),
      length = Math.hypot(X, Z - 4);
    for (let i = 1; i < length; i += 1.2)
      orb(
        fixed,
        "#e1edff",
        (X * i) / length,
        -0.05,
        4 + ((Z - 4) * i) / length,
        0.78,
        0.08,
        0.56,
      );
    shadow(s, X, Z - (id == "T" ? 0 : 0.94), 0.7, 0.45);
  }
  for (let [x, z] of [
    [-5, -2],
    [6, -2],
    [-7, 6],
    [7, 7],
    [-4, 10],
    [4, 10],
    [-5, -10],
    [5, -10],
  ]) {
    box(fixed, dark, x, 1.15, z, 0.14, 2.3, 0.14);
    box(fixed, gold, x, 2.37, z, 0.49, 0.68, 0.49);
    peak(fixed, "#453a5b", x, 2.93, z, 0.56, 0.47);
    orb(fixed, snow, x, 3.05, z, 0.25, 0.13, 0.25);
    shadow(s, x, z, 0.59, 0.35);
  }
  const extras = group(s),
    secret = group(s),
    wheel = group(extras, 16, 5.1, 12),
    train = group(extras),
    cabins = [];
  const flat = new T.MeshBasicMaterial(),
    lit = new T.MeshLambertMaterial();
  const rail = 38;
  const districts = [];
  for (let n = 0; n < 4; n++) {
    let g = group(s);
    g.rotation.y = (n * Math.PI) / 2;
    let side = group(g, 0, 0, -38);
    for (let d of [-1, 1]) box(side, wood, d * 3, 1.52, 1.75, 0.22, 3, 0.22);
    box(side, "#387674", 0, 0.14, 1.8, 7.4, 0.28, 1.8);
    box(side, snow, 0, 3.18, 1.9, 7.6, 0.34, 2.1);
    for (let j = -3; j <= 3; j++) orb(side, gold, j, 2.95, 2.9, 0.13);
    for (let x = -35; x < 36; x += 1.3)
      box(side, "#987b6b", x, 0.015, 0, 0.26, 0.05, 1.47);
    batch(side);
    districts.push({
      g,
      x: -38 * Math.sin(g.rotation.y),
      z: -38 * Math.cos(g.rotation.y),
    });
    const garden = group(s);
    garden.rotation.y = (n * Math.PI) / 2;
    for (let d of [-1, 1]) {
      box(garden, "#e1edff", d * 14, 0.008, -26, 24, 0.013, 1.9);
      box(garden, "#e1edff", d * 27, 0.008, 0, 2, 0.014, 54);
      for (let j = -3; j < 4; j++) {
        let x = d * 32,
          z = j * 9;
        peak(garden, "#316c65", x, 1.45, z, 1.43, 3.35);
        peak(garden, snow, x, 2.11, z, 1.22, 2.8);
        box(garden, wood, x * 0.75, 1, z, 0.15, 2, 0.15);
        orb(garden, gold, x * 0.75, 2.2, z, 0.24);
      }
    }
    batch(garden);
    districts.push({
      g: garden,
      x: -30 * Math.sin(g.rotation.y),
      z: -30 * Math.cos(g.rotation.y),
    });
  }
  // Grande horloge et panneau de mission, face à la place.
  let clock = group(s, -4, 0, -2.4);
  box(clock, wood, 0, 1.63, 0, 1.85, 3.26, 0.66);
  box(clock, cream, 0, 1.14, 0.36, 1.6, 1.83, 0.07);
  shape(clock, tube, cream, 0, 2.8, 0.4, 0.82, 0.18, 0.82).rotation.x = 1.57;
  for (let i = 0; i < 12; i++)
    orb(
      clock,
      dark,
      0.67 * Math.sin((i * Math.PI) / 6),
      2.8 + 0.67 * Math.cos((i * Math.PI) / 6),
      0.5,
      0.047,
    );
  box(clock, dark, 0, 3.02, 0.52, 0.06, 0.5, 0.04);
  box(clock, dark, 0.21, 2.8, 0.52, 0.44, 0.06, 0.04);
  for (let j = 0; j < 7; j++)
    box(clock, "#437b65", 0, 0.48 + j * 0.21, 0.44, 1.17, 0.105, 0.04);
  batch(clock);
  for (let i = 0; i < 4; i++) {
    let side = group(extras);
    side.rotation.y = (i * Math.PI) / 2;
    for (let d of [-1, 1])
      box(side, wood, 0, 0.03, rail + d * 0.51, rail * 2 + 0.9, 0.08, 0.08);
    for (let j = 0; j < 2; j++)
      box(side, wood, dummy(j), 2.1, rail, 0.12, 4.2, 0.12);
    function dummy(j) {
      return j ? 14 : -14;
    }
  }
  for (let j = 0; j < 3; j++) {
    const g = group(train, -j * 2.35, 0, 0);
    box(g, j ? "#178273" : "#c33445", 0, 0.85, 0, 2.14, 1.05, 1.32);
    box(g, gold, 0, 1.32, 0, 1.85, 0.56, 1.34);
    if (j !== 1) box(g, snow, 0, 1.69, 0, 2.21, 0.17, 1.58);
    else box(g, wood, 0, 1.47, 0, 1.7, 0.35, 1.41);
    for (let a of [-1, 1])
      for (let b of [-1, 1])
        orb(g, dark, a * 0.63, 0.33, b * 0.66, 0.32, 0.32, 0.13);
    if (!j) shape(g, tube, dark, 0.72, 1.97, 0, 0.23, 0.61, 0.23);
  }
  for (let d of [-1, 1])
    box(extras, "#405876", 16 + 1.36 * d, 2.6, 11.8, 0.26, 6, 0.22).rotation.z =
      d * 0.48;
  const ring = new T.TorusGeometry(4, 0.12, 6, 40);
  shape(wheel, ring, gold, 0, 0, 0, 1, 1, 1);
  for (let j = 0; j < 10; j++) {
    let arm = group(wheel);
    arm.rotation.z = (j * Math.PI) / 5;
    box(arm, "#b24a55", 0, 2, 0, 0.11, 4, 0.11);
    let g = group(arm, 0, 4, 0.35);
    cabins.push(g);
    box(
      g,
      ["#bd3c4b", "#36736c", "#bc709d"][j % 3],
      0,
      -0.28,
      0,
      1.22,
      0.69,
      1.15,
    );
    box(g, gold, 0, 0.2, 0, 1.08, 0.38, 1.04);
    orb(g, snow, 0, 0.43, 0, 0.85, 0.23, 0.75);
  }
  star(wheel, 0, 0, 0.42, 0.71);
  let lake = group(extras, -6, 0, -14);
  shape(lake, tube, "#75cbe1", 0, 0.018, 0, 3.54, 0.06, 3.54);
  for (let j = 0; j < 22; j++)
    orb(
      lake,
      snow,
      3.42 * Math.cos(j * 0.286),
      0,
      3.42 * Math.sin(j * 0.286),
      0.64,
      0.27,
      0.64,
    );
  for (let [i, [, x, z]] of Object.entries(discoveries)) {
    let g = group(secret, x, 0, z);
    if (i === "X4") {
      orb(g, snow, 0, 0.62, 0, 0.8);
      orb(g, snow, 0, 1.6, 0, 0.58);
      orb(g, "#f68531", 0, 1.56, 0.54, 0.12);
      for (let d of [-1, 1]) orb(g, dark, 0.19 * d, 1.72, 0.52, 0.06);
      shape(g, tube, dark, 0, 2.25, 0, 0.4, 0.5, 0.4);
    } else if (i === "X2") {
      for (let d of [-1, 1]) {
        box(g, wood, d, 1.4, 0, 0.22, 2.8, 0.21);
        orb(g, gold, d, 2.8, 0, 0.32);
      }
      box(g, wood, 0, 2.4, 0, 2.8, 0.24, 0.31);
      gift(g, 0, 0, "#207569");
    } else {
      for (let j of [-1, 0, 1])
        peak(
          g,
          i === "X1" ? "#74e3e3" : "#b579e9",
          j * 0.7,
          1,
          -0.5,
          0.7,
          3.7 - Math.abs(j) * 1.5,
        ).rotation.z = -j * 0.3;
      gift(g, 0, 0.4, "#be3655");
    }
    star(g, 0, 3.35, 0, 0.38);
  }
  let party = group(s);
  for (let j = 0; j < 8; j++) {
    let a = (j * Math.PI) / 4;
    let guest = elf(
      party,
      Math.cos(a) * 4.3,
      Math.sin(a) * 4.3,
      ["#b53848", "#287264", "#994a9c", "#3773a9"][j % 4],
    );
    guest.rotation.y = -a + Math.PI / 2;
  }
  let fairy = group(party, 0, 3, 3);
  orb(fairy, "#9867cb", 0, 0, 0, 0.67);
  for (let d of [-1, 1]) {
    orb(fairy, dark, d * 0.21, 0.04, 0.62, 0.06);
    orb(fairy, "!#fcc2f0", d * 0.77, 0.15, 0, 0.35, 0.47, 0.13);
  }
  star(fairy, 0, 0.76, 0, 0.24);
  // Regroup static parts into instanced batches.
  fixed.updateMatrixWorld(true);
  let batches = {};
  fixed.traverse((o) => {
    if (o.isMesh) (batches[o.geometry.id + "-" + o.material.id] ??= []).push(o);
  });
  for (let a of Object.values(batches)) {
    let mesh = new T.InstancedMesh(a[0].geometry, a[0].material, a.length);
    a.forEach((o, i) => mesh.setMatrixAt(i, o.matrixWorld));
    s.add(mesh);
  }
  s.remove(fixed);
  function batch(g) {
    const groups = new Map();
    for (let o of [...g.children]) {
      if (!o.isMesh || o.isInstancedMesh || o.material.transparent) continue;
      let key = o.geometry.id + "-" + o.material.type;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(o);
      o.updateMatrix();
      g.remove(o);
    }
    for (let a of groups.values()) {
      let m = new T.InstancedMesh(
        a[0].geometry,
        a[0].material.isMeshBasicMaterial ? flat : lit,
        a.length,
      );
      for (let i = 0; i < a.length; i++) {
        m.setMatrixAt(i, a[i].matrix);
        m.setColorAt(i, a[i].material.color);
      }
      m.matrixAutoUpdate = false;
      g.add(m);
    }
  }
  for (const g of [
    secret,
    ...secret.children,
    ...extras.children,
    ...train.children,
    ...cabins,
    ...Object.values(lights),
  ])
    batch(g);
  for (let g of [
    ...Object.values(houses),
    centerTree,
    ...Object.values(people),
    ...party.children,
  ])
    batch(g);
  let player,
    pet,
    inside = null;
  const progressGems = {};
  const gem = new T.OctahedronGeometry(0.42);
  for (let [id, g] of Object.entries(houses))
    progressGems[id] = shape(
      s,
      gem,
      gold,
      g.position.x,
      4.4,
      g.position.z + 3.1,
      0.85,
      1.45,
      0.85,
    );
  const fragments = Object.keys(places)
    .filter((i) => !["F", "T"].includes(i))
    .map((i) => shape(s, gem, places[i][4], 0, 0, 0, 1.15, 1.6, 1.15));
  const parcels = [],
    team = [];
  for (let i = 0; i < 5; i++) {
    let g = group(sled);
    gift(g, 0, 0, i % 2 ? "#28857a" : "#ea9355");
    batch(g);
    parcels.push(g);
  }
  for (let j = 0; j < 4; j++) {
    let g = group(sled);
    team.push(g);
    orb(g, "#a65736", 0, 0.66, 0, 0.81, 0.48, 0.42);
    orb(g, "#b66c45", 0.63, 1.2, 0, 0.46);
    orb(g, cream, 1, 1.09, 0, 0.27, 0.25, 0.3);
    orb(g, "!#ff5e50", 1.24, 1.14, 0, 0.13);
    for (let d of [-1, 1]) {
      orb(g, dark, 0.84, 1.32, d * 0.34, 0.066);
      box(g, wood, 0.55, 1.82, d * 0.23, 0.085, 0.64, 0.08).rotation.x =
        0.38 * d;
      box(g, wood, 0.71, 1.93, d * 0.32, 0.34, 0.08, 0.08);
      for (let k of [-1, 1])
        box(g, wood, 0.4 * d, 0.25, 0.23 * k, 0.15, 0.65, 0.14).rotation.z =
          d * 0.22;
    }
    batch(g);
  }
  let flightTime = 0,
    flightStamp = null;
  function victory(p, dt) {
    if (flightStamp !== p.flight) {
      flightStamp = p.flight;
      flightTime = 0;
    }
    const t = (flightTime += dt);
    const sat = (x) => Math.min(1, Math.max(0, x)),
      ease = (x) => sat(x) ** 2 * (3 - 2 * sat(x));
    let join = ease((t - 1.6) / 3.3),
      up = ease((t - 10) / 7),
      travel = sat((t - 10) / 12),
      fall = ease((t - 20) / 3.4);
    for (let j = 0; j < fragments.length; j++) {
      let g = fragments[j],
        i = p.cfg.active[j],
        a = (Math.PI * 2 * j) / p.cfg.active.length + t * 0.76;
      g.visible = !!i && t < 5;
      if (g.visible) {
        g.material = mats[places[i][4]];
        g.position.set(
          Math.cos(a) * 4.5 * (1 - join),
          7.85 + Math.sin(a) * 3 * (1 - join),
          1 + Math.sin(2 * a) * (1 - join),
        );
        g.rotation.y = t * 3;
      }
    }
    top.scale.setScalar(
      0.1 + ease((t - 4) / 0.8) * (1 + 0.7 * (1 - ease((t - 5) / 2))),
    );
    sled.position.set(
      -5 + travel * 36,
      0.44 + up * 12,
      6 + Math.sin(travel * 6) * 4,
    );
    for (let [i, g] of parcels.entries()) {
      let k = ease((t - 5 - i * 0.43) / 1.4);
      g.position.set(
        -1.6 + (i % 3) * 0.56 - 4 * (1 - k),
        0.98 + Math.floor(i / 3) * 0.65 + Math.sin(k * 3.14) * 2.1,
        1 - k,
      );
      g.scale.setScalar(0.65);
      g.visible = k > 0;
    }
    for (let [i, g] of team.entries()) {
      let k = ease((t - 6 - i * 0.35) / 2);
      g.position.set(
        3.2 + Math.floor(i / 2) * 2.4 + 6 * (1 - k),
        0.13 + 0.14 * Math.sin(t * 7 + i),
        i % 2 ? 0.72 : -0.72,
      );
      g.visible = k > 0;
    }
    spark.position.copy(sled.position);
    spark.position.y += 2.2;
    spark.position.x += 2;
    spark.rotation.y = t * 2;
    let close = ease((t - 4) / 2.8),
      follow = up * (1 - fall);
    cam.position.set(
      -4 + close * 5 + follow * (sled.position.x + 3),
      10 - close * 5 + follow * 14 + fall * 5,
      12 + close * 8 + follow * 7,
    );
    cam.lookAt(
      -close * 3 + follow * (sled.position.x + 5.3),
      7.8 - close * 6 + follow * 11 + fall,
      close * 6 + follow * (sled.position.z - 6) - fall * 6,
    );
    const title =
      t < 4
        ? p.cfg.active.length + " cristaux réunis"
        : t < 7
          ? {
              "4e": "La machine à cadeaux redémarre !",
              "1re": "Les robots livrent les commandes !",
              Tle: "Les files de commandes sont rétablies !",
            }[p.cfg.level] || "L’étoile illumine les ateliers"
          : t < 10
            ? "Les rennes sont prêts. Merci, les lutins !"
            : t < 20
              ? "En route pour la tournée de Noël !"
              : "Retrouve tes amis sur la place !";
    let caption = document.querySelector("#caption");
    if (caption && caption.textContent !== title) caption.textContent = title;
    if (t > 24) document.querySelector('[data-a="end"]')?.click();
  }
  const aurora = new T.Group();
  s.add(aurora);
  for (let j = 0; j < 3; j++) {
    let points = [];
    for (let i = 0; i < 65; i++)
      points.push(
        new T.Vector3(
          (i - 32) * 1.4,
          10 + Math.sin(i * 0.22 + j * 0.52) * 2 + j * 1.45,
          -42 + Math.cos(i * 0.32) * 3,
        ),
      );
    let ribbon = new T.Mesh(
      new T.TubeGeometry(new T.CatmullRomCurve3(points), 80, 0.7, 5, false),
      new T.MeshBasicMaterial({
        color: [0x68ffe0, 0x93caff, 0xcd97fd][j],
        transparent: true,
        opacity: 0.32,
        depthWrite: false,
      }),
    );
    aurora.add(ribbon);
  }
  function dress() {
    let p = state();
    for (let o of [player, pet])
      if (o) {
        o.traverse((m) => {
          if (m.isInstancedMesh) m.dispose();
        });
        o.removeFromParent();
      }
    player = elf(s, p.x, p.z, p.color, p.skin, p.hat, p.hair);
    for (let side of [-1, 1]) {
      orb(
        player,
        p.eyes || dark,
        0.21 * side,
        1.37,
        0.581,
        0.055,
        0.077,
        0.037,
      );
      if (p.glasses)
        shape(
          player,
          ring,
          dark,
          0.21 * side,
          1.37,
          0.626,
          0.044,
          0.044,
          0.105,
        );
      if (p.braid)
        for (let k = 0; k < 4; k++)
          orb(player, p.hair, side * 0.5, 1.4 - k * 0.14, 0.16, 0.135);
    }
    if (p.glasses) box(player, dark, 0, 1.38, 0.626, 0.09, 0.024, 0.028);
    orb(player, p.scarf || cream, 0, 0.95, 0, 0.45, 0.126, 0.39);
    box(player, p.scarf || cream, 0.19, 0.77, 0.33, 0.15, 0.41, 0.068);
    shadow(player, 0, 0, 0.59, 0.42);
    pet = group(s, p.x + 1, 0, p.z + 1);
    let c = ["#ba7044", snow, dark, snow][p.pet];
    if (p.special)
      c = ["#ecaf31", "#a8e2ff", "#b9502a", "#d88f43"][p.special - 1];
    orb(pet, c, 0, 0.42, 0, 0.42, 0.47, 0.4);
    orb(pet, c, 0, 0.84, 0, 0.5, 0.45, 0.44);
    orb(pet, p.pet === 2 ? snow : cream, 0, 0.72, 0.28, 0.37, 0.27, 0.2);
    for (let d of [-1, 1]) {
      orb(pet, dark, d * 0.19, 0.87, 0.413, 0.05);
      if (p.pet < 2) peak(pet, c, d * 0.31, 1.24, 0, 0.18, 0.44);
      if (!p.pet)
        box(pet, wood, d * 0.22, 1.34, 0, 0.08, 0.47, 0.07).rotation.z =
          -d * 0.31;
    }
    orb(pet, p.pet > 1 ? "#ee7733" : "#ab2535", 0, 0.72, 0.48, 0.09);
    if (p.pet == 3) shape(pet, tube, dark, 0, 1.32, 0, 0.32, 0.32, 0.32);
    if (p.accessory === "Écharpe")
      orb(pet, "#cc263e", 0, 0.55, 0, 0.46, 0.095, 0.43);
    if (p.accessory === "Couronne") star(pet, 0, 1.43, 0.2, 0.24);
    if (p.accessory === "Bonnet") {
      peak(pet, "#b4233b", 0, 1.5, 0, 0.51, 0.71);
      orb(pet, snow, 0, 1.86, 0, 0.11);
    }
    if (p.accessory === "Lunettes")
      for (let d of [-1, 1])
        shape(pet, ring, dark, d * 0.19, 0.87, 0.49, 0.038, 0.038, 0.089);
    if (p.special) {
      for (let sign of [-1, 1]) {
        if (p.special === 1) {
          box(
            pet,
            "#8d512d",
            sign * 0.32,
            1.47,
            0,
            0.12,
            0.74,
            0.1,
          ).rotation.z = -sign * 0.31;
          box(pet, gold, sign * 0.5, 1.52, 0, 0.29, 0.07, 0.07);
        } else {
          peak(pet, c, sign * 0.34, 1.23, 0, 0.19, 0.52);
          orb(pet, cream, 0.32 * sign, 0.87, 0.39, 0.122, 0.11, 0.08);
        }
      }
      if (p.special === 2) star(pet, 0, 1.66, 0, 0.22);
      if (p.special === 3)
        for (let k = 0; k < 6; k++)
          orb(
            pet,
            k % 2 ? c : wood,
            0.1 * k,
            0.45 + k * 0.09,
            -0.42 - 0.15 * k,
            0.207,
          );
      if (p.special === 4) {
        peak(pet, "#d0323a", 0, 1.47, 0, 0.38, 0.54);
        orb(pet, snow, 0, 1.78, 0, 0.13);
      }
    }
    if (p.souvenir) star(player, 0.49, 1.12, 0.32, 0.18);
    batch(player);
    batch(pet);
    if (inside) inside.scene.add(player, pet);
  }
  dress();
  let flakes = new T.BufferGeometry(),
    pts = Float32Array.from(
      { length: 2700 },
      (_, i) => rnd() * (i % 3 == 1 ? 26 : 56) - (i % 3 == 1 ? 0 : 28),
    );
  flakes.setAttribute("position", new T.BufferAttribute(pts, 3));
  let fl = new T.Points(
    flakes,
    new T.PointsMaterial({ color: 0xffffff, size: 0.085 }),
  );
  s.add(fl);
  let last = 0,
    keys = {},
    yaw = 0,
    zoom = 14,
    stick = [0, 0],
    path = [],
    jump = 0;
  function go(x, z) {
    let p = state(),
      q = [[Math.round(p.x), Math.round(p.z), []]],
      seen = new Set();
    path = [];
    for (let [a, b, steps] of q) {
      if (seen.has(a + "," + b) || (steps.length && blocked(a, b))) continue;
      seen.add(a + "," + b);
      if (Math.hypot(a - x, b - z) < 0.8) {
        path = steps;
        return;
      }
      for (let [u, v] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ])
        q.push([a + u, b + v, [...steps, [a + u, b + v]]]);
    }
  }
  let pointers = new Map(),
    pinch = 0;
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, [e.clientX, e.clientY, false]);
    if (pointers.size > 1) for (let v of pointers.values()) v[2] = true;
  };
  canvas.onpointermove = (e) => {
    let v = pointers.get(e.pointerId);
    if (!v) return;
    let dx = e.clientX - v[0];
    if (!v[2] && Math.abs(dx) < 4) return;
    v[2] = true;
    v[0] = e.clientX;
    v[1] = e.clientY;
    if (pointers.size == 1) yaw -= dx * 0.008;
    else {
      let [a, b] = pointers.values(),
        dist = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (pinch) scale((pinch - dist) * 0.035);
      pinch = dist;
    }
  };
  canvas.onpointercancel = (e) => {
    pointers.delete(e.pointerId);
    pinch = 0;
  };
  canvas.onpointerup = (e) => {
    let v = pointers.get(e.pointerId);
    canvas.onpointercancel(e);
    if (!v || v[2]) return;
    let ray = new T.Raycaster(),
      pt = new T.Vector3();
    ray.setFromCamera(
      {
        x: (e.clientX / innerWidth) * 2 - 1,
        y: 1 - (e.clientY / innerHeight) * 2,
      },
      cam,
    );
    if (ray.ray.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), 0), pt))
      go(pt.x, pt.z);
  };
  function scale(d) {
    zoom = Math.max(6, Math.min(25, zoom + d));
  }
  canvas.onwheel = (e) => scale(e.deltaY * 0.01);
  let speedX = 0,
    speedZ = 0,
    lastWalk = 0,
    rideStart = 0,
    villageClock = 0;
  let due = 0,
    mode = null,
    request = 0,
    loadRoom,
    sceneID = "",
    clockTime = 0;
  const vec = new T.Vector3(),
    yAxis = new T.Vector3(0, 1, 0),
    markers = Object.entries({ ...discoveries, ...rides }),
    dialog = document.querySelector("dialog");
  function wake() {
    if (request || document.hidden || state().flat || dialog.open) return;
    request = requestAnimationFrame(frame);
  }
  function suspend() {
    if (request) cancelAnimationFrame(request);
    request = 0;
    last = 0;
    perf.reset();
    pointers.clear();
    stick.fill(0);
  }
  function refresh() {
    suspend();
    wake();
  }
  function handleVisibility() {
    if (document.hidden) suspend();
    else refresh();
  }
  document.addEventListener("visibilitychange", handleVisibility);
  window.addEventListener("resize", refresh);
  function paint(scene, ms, npc, motion) {
    const t0 = performance.now();
    r.render(scene, cam);
    const cpu = performance.now() - t0;
    perf.record(r, cpu, ms, npc, motion);
    window.sample?.(r.info, cpu);
  }
  perf.load("Village", performance.now() - boot, s);
  const blocked = (x, z) => (inside ? inside.solid(x, z) : solid(x, z));
  function unload() {
    if (!inside) return;
    s.add(player, pet);
    inside.dispose();
    inside = null;
    sceneID = "";
    r.renderLists.dispose();
    perf.load("Village", 0, s);
  }
  function switchScene(id) {
    if (id === sceneID) return;
    unload();
    if (!id) return;
    const start = performance.now();
    inside = loadRoom(id, state(), {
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
    });
    inside.scene.add(player, pet);
    sceneID = id;
    perf.load(id, performance.now() - start, inside.scene);
  }

  function frame(ms) {
    request = 0;
    let p = state();
    if (document.hidden || p.flat || dialog.open) return;
    if (p.screen === "play") wake();
    const settings = perf.select(p);
    if (last && ms < due - 1) return;
    const period = 1000 / settings.limit;
    due = last && due && ms - due < period * 0.85 ? due + period : ms + period;
    let dt = last ? Math.min(0.085, (ms - last) / 1000) : 1 / 60;
    last = ms;
    clockTime += dt;
    if (!inside) villageClock += dt;
    let t = inside ? clockTime : villageClock;
    let ratio =
      p.screen === "play" ? settings.scale : Math.min(devicePixelRatio, 1);
    if (
      canvas.width != Math.floor(innerWidth * ratio) ||
      canvas.height != Math.floor(innerHeight * ratio)
    ) {
      r.setPixelRatio(ratio);
      r.setSize(innerWidth, innerHeight, false);
      cam.aspect = innerWidth / innerHeight;
      cam.updateProjectionMatrix();
    }
    let play = p.screen === "play",
      active = play && !p.flight && !document.querySelector("dialog").open;
    if (p.ride !== mode) {
      mode = p.ride;
      rideStart = t;
    }
    if (!inside) {
      let progress = play
        ? Object.keys(p.done).length / Math.max(1, p.cfg.active.length)
        : 0;
      extras.visible = p.cfg.attractions;
      secret.visible = p.cfg.bonus;
      party.visible = !!p.win && play;
      if (party.visible && !p.eco)
        party.children.forEach(
          (g, i) =>
            (g.position.y = (i === 8 ? 3 : 0.1) + 0.2 * Math.sin(t * 5 + i)),
        );
      const night = play ? progress : 0.55;
      sun.intensity = 2.12 - night * 0.53;
      s.fog.color.setRGB(
        0.25 - 0.16 * night,
        0.36 - 0.17 * night,
        0.61 - 0.25 * night,
      );
      aurora.visible = night > 0.28 && !p.eco;
      if (extras.visible) {
        let trip = t - rideStart;
        const riding = mode === "R2",
          phase = riding ? trip : t;
        let leg = Math.floor(phase / 12),
          localTime = phase % 12,
          from = stops.indexOf(p.origin || "R2");
        const stop = ((riding ? from : 0) + leg) % 4;
        let a = Math.max(0, (localTime - 2.8) / 9.2),
          travel = a * a * (3 - 2 * a);
        let railDist = (rail + 2 * rail * (stop + travel)) % (8 * rail);
        if (riding) {
          p.stop = stops[(stop + (travel > 0.5 ? 1 : 0)) % 4];
          let now = document.getElementById("stopName");
          if (now) {
            let name =
              localTime < 2.8
                ? "À quai · " + rides[stops[stop]][0]
                : "Prochain arrêt · " + rides[stops[(stop + 1) % 4]][0];
            if (now.textContent !== name) now.textContent = name;
          }
        }
        let side = Math.floor(railDist / (rail * 2)),
          loc = (railDist % (rail * 2)) - rail;
        let pos = vec
          .set(loc, 0, -rail)
          .applyAxisAngle(yAxis, (-side * Math.PI) / 2);
        train.position.copy(pos);
        train.rotation.y = (-side * Math.PI) / 2;
        if ((progress > 0 && !p.eco) || mode === "R3")
          wheel.rotation.z += dt * 0.32;
        cabins.forEach(
          (o, j) => (o.rotation.z = -wheel.rotation.z - (j * Math.PI) / 5),
        );
      }
    }
    if (active && !mode) {
      let down = (...ks) => +ks.some((k) => keys[k]);
      let u = down("d", "arrowright") - down("q", "a", "arrowleft") + stick[0],
        v = down("s", "arrowdown") - down("w", "z", "arrowup") + stick[1];
      let x = Math.cos(yaw) * u + Math.sin(yaw) * v,
        z = Math.cos(yaw) * v - Math.sin(yaw) * u;
      if (u || v) path = [];
      else if (path.length) {
        x = path[0][0] - p.x;
        z = path[0][1] - p.z;
        if (Math.hypot(x, z) < 0.28) path.shift();
      }
      let len = Math.hypot(x, z);
      if (len) {
        let f = Math.min(1, (dt * (keys.shift || p.run ? 8 : 4.8)) / len);
        let slide =
          !inside && p.cfg.attractions && Math.hypot(p.x + 6, p.z + 14) < 3.5
            ? 0.71
            : 0;
        speedX = speedX * slide + x * f * (1 - slide);
        speedZ = speedZ * slide + z * f * (1 - slide);
        if (inside) {
          if (!blocked(p.x + speedX, p.z)) p.x += speedX;
          if (!blocked(p.x, p.z + speedZ)) p.z += speedZ;
        } else move(p, speedX, speedZ);
        lastWalk = t;
        player.rotation.y = Math.atan2(x, z);
      }
      if (
        !len &&
        !inside &&
        p.cfg.attractions &&
        Math.hypot(p.x + 6, p.z + 14) < 3.5
      )
        move(p, (speedX *= 0.85), (speedZ *= 0.85));
      jump = Math.max(0, jump - dt);
      player.position.set(
        p.x,
        Math.sin(jump * 5) * 1.3 +
          (len ? 0.11 * Math.abs(Math.sin(t * 11)) : 0),
        p.z,
      );
      pet.position.lerp(
        vec.set(p.x + 1, 0.05 + 0.08 * Math.sin(t * 6), p.z + 0.64),
        dt * 6,
      );
      pet.rotation.y = player.rotation.y;
      if (pet.position.distanceTo(player.position) > 5)
        pet.position.copy(player.position).add(vec.set(1, 0, 0.6));
      pet.rotation.z = !p.eco && t - lastWalk > 8 ? 0.41 : 0;
      if (p.gesture && ms - p.gesture < 2600 && !p.eco) {
        player.rotation.y += dt * 6;
        pet.position.y += 0.21 * Math.abs(Math.sin(t * 5));
      }
    }
    player.visible = pet.visible = play;
    if (inside) {
      const zoomIn = Math.min(16, Math.max(7, zoom * 0.85)),
        cx = p.x * 0.51,
        cz = p.z * 0.53;
      cam.position.set(
        cx + zoomIn * Math.sin(yaw),
        zoomIn * 0.93,
        cz + zoomIn * Math.cos(yaw),
      );
      cam.lookAt(cx, 1.25, cz);
      cam.updateMatrixWorld();
      const { people, animated } = inside.update(
        p,
        t,
        dt,
        cam,
        update,
        settings.level,
      );
      paint(inside.scene, ms, people, animated);
      return;
    }
    let a = play ? yaw : 0.29 + 0.04 * Math.sin(t * 0.15),
      l = play ? zoom : 25,
      x = play ? p.x : -5.5,
      z = play ? p.z : 0;
    cam.position.set(
      x + l * Math.sin(a),
      play ? l * 1.1 : 12,
      z + l * Math.cos(a),
    );
    cam.lookAt(x, play ? 1 : 3.3, z);
    sled.visible = spark.visible = !!p.flight;
    if (p.flight) victory(p, dt);
    else {
      flightTime = 0;
      top.scale.setScalar(1);
      for (let f of fragments) f.visible = false;
    }
    if (mode && play) {
      let chair = mode === "R3";
      let target = chair
        ? cabins[0].getWorldPosition(new T.Vector3())
        : train.children[1].getWorldPosition(new T.Vector3());
      target.y += chair ? 0.54 : 1.75;
      player.position.copy(target);
      pet.position.copy(target);
      if (chair) pet.position.x += 0.73;
      else {
        player.position.y -= 0.53;
        pet.position.add(
          vec.set(0.76, -0.13, 0).applyAxisAngle(yAxis, train.rotation.y),
        );
        player.rotation.y = train.rotation.y;
        pet.rotation.y = train.rotation.y;
      }
      let toward = new T.Vector3(target.x, 0, target.z).normalize();
      cam.position.copy(target).addScaledVector(toward, chair ? 7 : 9);
      cam.position.y += chair ? 4 : 6;
      cam.lookAt(target.x * 0.82, target.y + 0.8, target.z * 0.82);
    }
    let alongTree = -x * Math.sin(a) - z * Math.cos(a);
    centerTree.visible = top.visible =
      !!p.flight ||
      !play ||
      !!mode ||
      alongTree < 1 ||
      alongTree > 8 ||
      Math.abs(x * Math.cos(a) - z * Math.sin(a)) > 2.2;
    cam.updateMatrixWorld();
    for (let area of districts)
      area.g.visible =
        !!mode || !!p.flight || Math.hypot(area.x - x, area.z - z) < 26;
    for (let [id, g] of Object.entries(houses)) {
      let dx = g.position.x - x,
        dz = g.position.z - z,
        along = dx * Math.sin(a) + dz * Math.cos(a),
        side = dx * Math.cos(a) - dz * Math.sin(a);
      g.visible =
        !!p.flight ||
        !!mode ||
        !play ||
        along < 1 ||
        along > 9 ||
        Math.abs(side) > 3.6;
      const remote =
        venues[id] && Math.hypot(dx, dz) > 28 && !mode && !p.flight;
      if (remote) g.visible = false;
      let crystal = progressGems[id];
      crystal.visible = play && g.visible && p.at[id] != null && !p.done[id];
      if (crystal.visible && !p.eco) {
        crystal.rotation.y = t;
        crystal.position.y = 4.4 + 0.22 * Math.sin(2 * t);
      }
      lights[id].visible =
        g.visible &&
        (p.flight
          ? flightTime > 4 + Math.hypot(dx, dz) * 0.11
          : !play || !!p.done[id] || p.win);
    }
    let activeNPC = 0;
    for (let id in people) {
      let o = people[id];
      if (venues[id] && Math.hypot(o.position.x - x, o.position.z - z) > 26) {
        o.visible = false;
        update(id, vec.set(2, 2, 2));
        continue;
      }
      const view = vec.copy(o.position).project(cam);
      o.visible =
        Math.abs(view.x) < 1.12 && Math.abs(view.y) < 1.35 && view.z <= 1;
      if (o.visible) {
        activeNPC++;
        o.position.y = p.eco ? 0 : 0.065 * Math.sin(t * 3 + o.position.x);
      }

      if (play && !mode) {
        let v = vec.copy(o.position);
        v.y += 3;
        v.project(cam);
        update(id, v);
      }
    }
    if (play && !mode)
      for (let [id, [, x, z]] of markers) {
        update(id, vec.set(x, 3.8, z).project(cam));
      }
    if (!p.eco) {
      top.rotation.y = 0.5 * Math.sin(t);
      fl.position.y = -t % 7;
    }
    fl.visible = !p.eco;
    flakes.setDrawRange(
      0,
      Math.min(
        900,
        [165, 480, 900][settings.level] *
          (p.cfg.density === "Réduite"
            ? 0.4
            : p.cfg.density === "Dense"
              ? 1.5
              : 1),
      ),
    );
    aurora.visible &&= settings.level > 0 || !play || !!p.flight;
    paint(
      s,
      ms,
      activeNPC + (party.visible ? 9 : 0),
      Number(!p.eco) * (activeNPC + 2) +
        Number(extras.visible) * 2 +
        Number(!!p.flight) +
        Number(party.visible),
    );
  }
  wake();
  return {
    wake,
    suspend,
    refresh,
    perf,
    switchScene,
    unload,
    setRoomFactory(fn) {
      loadRoom = fn;
    },
    dispose() {
      suspend();
      unload();
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("resize", refresh);
      perf.dispose();
      stars.forEach((geo) => geo.dispose());
      s.traverse((o) => {
        if (o.isInstancedMesh) o.dispose();
        o.geometry?.dispose();
        o.material?.dispose();
      });
      Object.values(mats).forEach((m) => m.dispose());
      r.dispose();
    },
    dress,
    go,
    keys,
    stick,
    jump: () => {
      if (!jump) jump = 0.63;
    },
    reset() {
      speedX = speedZ = 0;
      lastWalk = inside ? clockTime : villageClock;
      jump = 0;
      yaw = 0;
      path = [];
      zoom = 14;
    },
  };
}
