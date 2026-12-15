import * as T from "three";
// Un seul canevas réutilisé. Il ne dessine que les images de l’action courante.
let renderer, models, materials;
const palette = [
  "#ff9477",
  "#7bdcca",
  "#fcca61",
  "#bd96ec",
  "#80baff",
  "#da7794",
];
export function player(box, kind, events, esc, flat) {
  let frame,
    timer,
    i = -1,
    delay = 680,
    playing = false,
    view = box.querySelector(".stage"),
    log = box.querySelector(".log"),
    ins = box.querySelector(".inspect");
  let scene, camera;
  if (!flat)
    try {
      if (!renderer) {
        renderer = new T.WebGLRenderer({ antialias: true });
        renderer.setSize(756, 304, false);
        models = {
          box: new T.BoxGeometry(),
          ball: new T.SphereGeometry(0.5, 16, 12),
          disk: new T.CylinderGeometry(0.5, 0.5, 1, 24),
          ear: new T.ConeGeometry(0.5, 1, 7),
        };
        materials = new Map();
      }
      view.replaceChildren(renderer.domElement);
      scene = new T.Scene();
      scene.background = new T.Color("#163253");
      camera = new T.OrthographicCamera(-6, 6, 2.4, -2.4, 0.01, 50);
      camera.position.set(0, 5, 14);
      camera.lookAt(0, 1.3, 0);
    } catch {
      renderer = null;
      scene = null;
    }
  function obj(parent, shape, col, x, y, z, w, h = w, d = w) {
    if (!materials.has(col))
      materials.set(
        col,
        new T.MeshStandardMaterial({ color: col, roughness: 0.7 }),
      );
    let m = new T.Mesh(models[shape], materials.get(col));
    m.position.set(x, y, z);
    m.scale.set(w, h, d);
    parent.add(m);
    return m;
  }
  function gift(g, x, y, z, c, s = 0.76) {
    obj(g, "box", c, x, y, z, s, 0.55, s);
    obj(g, "box", "#fff1ac", x, y, z, s + 0.05, 0.1, s + 0.05);
    obj(g, "box", "#fff1ac", x, y, z, 0.1, 0.59, s + 0.07);
  }
  function cookie(g, x, z, state) {
    obj(
      g,
      "disk",
      state === "cru"
        ? "#ffe09b"
        : state === "cuit" || state === "décoré"
          ? "#b96b35"
          : "#aaaaaa",
      x,
      0.52,
      z,
      1.28,
      0.34,
      1.28,
    );
    if (state === "décoré")
      for (let j = 0; j < 5; j++)
        obj(
          g,
          "ball",
          j % 2 ? "#fa667a" : "#fff7dd",
          x + 0.37 * Math.sin(j * 1.257),
          0.71,
          z + 0.37 * Math.cos(j * 1.257),
          0.22,
        );
  }
  function draw(n, animate = true) {
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    i = n;
    let [action, state] = events[i],
      prev = events[i - 1]?.[1] || [],
      actor = Number(action.match(/^#(\d+)/)?.[1]) - 1;
    log.textContent = events
      .slice(0, i + 1)
      .map(([v], j) => String(j + 1).padStart(2, "0") + "  " + v)
      .join("\n");
    log.scrollTop = log.scrollHeight;
    let delta = state.map((s, k) => s?.[1] - prev[k]?.[1] || 0);
    let desc =
      kind === "arena"
        ? state
            .map(
              ([name, p, m, f], k) =>
                `<div><b>#${k + 1} ${esc(name)}</b> · force ${esc(f)}<br><meter min="0" max="${Math.max(+m || 0, 1)}" value="${+p || 0}"></meter> ${esc(p)} / ${esc(m)} PV <strong style="color:${delta[k] < 0 ? "#bc2749" : "#167052"}">${delta[k] ? (delta[k] > 0 ? "+" : "") + delta[k] : ""}</strong></div>`,
            )
            .join("")
        : kind === "robot"
          ? ["Pâte", "Crus", "Cuits", "Emballés"]
              .map((k, j) => k + " " + state[j])
              .join(" · ")
          : kind === "hanoi"
            ? state
                .map((s, k) => "ABC"[k] + " [" + s.join(", ") + "]")
                .join("  •  ")
            : kind === "sort"
              ? "Bacs [masse, bac] · " + esc(JSON.stringify(state))
              : kind === "fuel"
                ? "Distances · " + esc(JSON.stringify(state))
                : state
                    .map((s, j) => "#" + (j + 1) + " " + esc(JSON.stringify(s)))
                    .join(" · ");
    ins.innerHTML = desc;
    box.querySelector(".current").textContent =
      i + 1 + " / " + events.length + " · " + action;
    if (!scene) {
      view.textContent = "Lecture des états · " + action;
      return;
    }
    scene.clear();
    let sun = new T.DirectionalLight(0xffefd7, 2.45);
    sun.position.set(-5, 10, 5);
    scene.add(sun, new T.HemisphereLight(0xffffff, 0x88aaee, 1.8));
    obj(scene, "box", "#4479a0", 0, 0.04, 0, 12, 0.3, 7);
    let moving = [],
      effects = [];
    for (let k = 0; k < 23; k++)
      obj(
        scene,
        "ball",
        k % 2 ? "#89ccef" : "#ffd87b",
        k * 0.52 - 5.7,
        2 + 0.4 * Math.cos(k * 0.8),
        -3,
        0.08,
      );
    function group(x, y, z) {
      let g = new T.Group();
      scene.add(g);
      g.position.set(x, y, z);
      return g;
    }
    if (kind === "arena") {
      for (let [k, s] of state.slice(0, 8).entries()) {
        let x =
          state.length < 3
            ? state.length === 1
              ? 0
              : k
                ? 2.45
                : -2.45
            : (k - (state.length - 1) / 2) * Math.min(2.5, 10 / state.length);
        let g = group(x, 0.32, 0),
          color = palette[k % 6],
          w = state.length >= 5 ? 0.57 : 1;
        g.scale.setScalar(w);
        g.rotation.y = -x * 0.125;
        obj(g, "disk", "#8ec9db", 0, 0, 0, 2.75, 0.22, 2.15);
        obj(g, "ball", color, 0, 0.98, 0, 1.88, 1.78, 1.61);
        for (let d of [-1, 1]) {
          obj(
            g,
            k % 2 ? "ball" : "ear",
            color,
            0.6 * d,
            1.75,
            0,
            0.62,
            0.9,
            0.55,
          ).rotation.z = -d * 0.35;
          obj(g, "ball", "#fff6d8", 0.54 * d, 0.24, 0.46, 0.54, 0.34, 0.69);
          obj(g, "ball", "#213453", 0.36 * d, 1.11, 0.75, 0.19, 0.3, 0.14);
          obj(g, "ball", "#ffffff", 0.36 * d - 0.02, 1.18, 0.81, 0.065);
          obj(g, "ball", "#ee7488", 0.56 * d, 0.94, 0.61, 0.22, 0.11, 0.14);
        }
        obj(g, "ball", "#fff4da", 0, 0.54, 0.57, 0.97, 0.64, 0.39);
        obj(g, "ball", "#47294c", 0, 0.97, 0.81, 0.18, 0.12, 0.1);
        obj(g, "box", "#ffec85", 0, 1.51, 0.59, 0.22, 0.22, 0.11).rotation.z =
          0.785;
        if (delta[k])
          for (let j = 0; j < 8; j++)
            effects.push([
              obj(
                scene,
                "ball",
                delta[k] > 0 ? "#69fca3" : "#ff8b67",
                x,
                1,
                0,
                0.18,
              ),
              x,
              j,
            ]);
        moving.push([g, k, x]);
      }
    } else if (kind === "hanoi") {
      state.forEach((s, j) => {
        let x = (j - 1) * 3.65;
        obj(scene, "disk", "#a4d5e0", x, 1.74, 0, 0.17, 3.2, 0.17);
        s.forEach((v, k) =>
          gift(scene, x, 0.49 + k * 0.62, 0, palette[v % 6], 0.56 + v * 0.49),
        );
      });
    } else if (kind === "stack" || kind === "queue") {
      for (let [j, [s]] of state.slice(0, 4).entries())
        if (Array.isArray(s))
          s.slice(0, 12).forEach((v, k) =>
            gift(
              scene,
              kind === "stack"
                ? (j - (state.length - 1) / 2) * 2
                : k * 0.95 - 4.9,
              kind === "stack" ? 0.5 + k * 0.6 : 0.53 + j * 0.65,
              0,
              palette[(String(v).charCodeAt(0) || 0) % 6],
              kind === "stack" ? 1.5 : 0.85,
            ),
          );
    } else if (kind === "cookie")
      state
        .slice(0, 10)
        .forEach(([name, s], k) =>
          cookie(
            scene,
            ((k % 5) - Math.min(4, state.length - 1) / 2) * 1.8,
            Math.floor(k / 5) * 2,
            s,
          ),
        );
    else if (kind === "robot") {
      let [, a, b, c] = state;
      for (let j = 0; j < a + b + c; j++) {
        let x = (j % 6) * 1.62 - 4,
          z = Math.floor(j / 6) * 2 - 1;
        if (j < c) gift(scene, x, 0.55, z, palette[j % 6], 1.2);
        else cookie(scene, x, z, j < b + c ? "cuit" : "cru");
      }
      let x = ((a + b + c) % 6) * 1.62 - 4;
      obj(scene, "box", "#a9d8e2", x, 2.54, -1, 1, 0.75, 0.84);
      obj(scene, "box", "#3a5771", x, 2.54, -0.54, 0.8, 0.42, 0.1);
      for (let d of [-1, 1])
        obj(scene, "ball", "#fbd97a", x + d * 0.23, 2.54, -0.45, 0.14);
    } else
      state
        .slice(0, 12)
        .forEach((v, j) =>
          gift(
            scene,
            j * 0.93 - 4.8,
            0.58 + (v[1] || 0) * 1.2,
            0,
            palette[j % 6],
          ),
        );
    const start = performance.now();
    function tick(now) {
      const f = animate ? Math.min(1, (now - start) / (delay * 0.82)) : 1,
        q = Math.sin(Math.PI * f);
      for (let [g, k, x] of moving) {
        g.position.x =
          x +
          (k === actor && action.includes("attaque")
            ? -Math.sign(x) * q * 0.97
            : 0);
        g.position.y =
          0.32 + (delta[k] > 0 ? 0.6 : delta[k] < 0 ? 0.11 : 0.18) * q;
        g.rotation.z = delta[k] < 0 ? 0.17 * Math.sin(f * 16) * q : 0;
      }
      for (let [s, x, j] of effects) {
        s.position.set(
          x + Math.cos(j * 0.785) * 1.14,
          1.2 + Math.sin(j * 0.785) * 0.65 + f * 1.7,
          1,
        );
        s.scale.setScalar(0.18 * q);
      }
      renderer.render(scene, camera);
      if (f < 1 && moving.length) frame = requestAnimationFrame(tick);
    }
    tick(start);
  }
  function play() {
    if (i === events.length - 1) i = -1;
    playing = true;
    draw(i + 1);
    if (i + 1 < events.length) timer = setTimeout(play, delay);
    else playing = false;
  }
  const actions = {
    pause: () => {
      if (playing) {
        clearTimeout(timer);
        cancelAnimationFrame(frame);
        playing = false;
      } else play();
    },
    step: () => {
      playing = false;
      draw((i + 1) % events.length, false);
    },
    again: () => {
      i = -1;
      play();
    },
    speed: () => {
      delay = delay === 680 ? 175 : 680;
      box.querySelector("#speed").textContent = delay === 680 ? "× 1" : "× 4";
    },
  };
  for (let k in actions) box.querySelector("#" + k).onclick = actions[k];
  play();
  return () => {
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    scene?.clear();
    for (let k in actions) box.querySelector("#" + k).onclick = null;
  };
}
