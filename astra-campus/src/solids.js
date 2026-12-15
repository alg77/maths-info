// Orthographic projection and painter ordering also work without WebGL.
export function faces(kind, f) {
  let a = [],
    h = kind === "cyl" ? 4 : kind === "tri" ? 3.5 : kind === "cube" ? 2 : 3;
  let top = [],
    bottom = [],
    pt = (x, y, z) => [x, y, z];
  if (kind === "cyl") {
    let angle = Math.PI * f,
      R = 3 / (f || 1),
      width = 3 * Math.PI;
    for (let i = -32; i <= 32; i++) {
      let u = i / 32,
        x = f ? Math.sin(angle * u) * R : u * width,
        z = (Math.cos(angle * u) - 1) * R;
      top.push(pt(x, h, z));
      bottom.push(pt(x, -h, z));
    }
    for (let k of [-1, 1]) {
      let base = [];
      for (let j = 0; j < 64; j++) {
        let t = (j * Math.PI) / 32,
          d = 3 * (1 - Math.cos(t));
        base.push(
          pt(
            3 * Math.sin(t),
            k * (h + d * Math.cos(angle / 2)),
            -d * Math.sin(angle / 2),
          ),
        );
      }
      a.push([base, 1]);
    }
  } else if (kind === "tri") {
    let t = Math.PI * 0.5 * f,
      b = Math.acos(-0.8) * f;
    for (let [x, z] of [
      [-2 - 3 * Math.cos(t), -3 * Math.sin(t)],
      [-2, 0],
      [2, 0],
      [2 + 5 * Math.cos(b), -5 * Math.sin(b)],
    ]) {
      top.push(pt(x, h, z));
      bottom.push(pt(x, -h, z));
    }
    for (let k of [-1, 1])
      a.push([
        [
          [-2, k * h, 0],
          [2, k * h, 0],
          [-2, k * (h + 3 * Math.cos(t)), -3 * Math.sin(t)],
        ],
        1,
      ]);
  } else {
    let n = kind === "pent" ? 5 : 4;
    for (let i = 0; i <= n; i++) {
      let t = ((i + 0.5) * Math.PI * 2) / n,
        x = Math.sin(t) * (n === 4 ? Math.sqrt(8) : 2.5),
        z = Math.cos(t) * (kind === "box" ? 1.65 : Math.sqrt(8));
      top.push(pt(x, h, z));
      bottom.push(pt(x, -h, z));
    }
    a.push([top, 1], [bottom, 1]);
  }
  for (let j = 1; j < top.length; j++)
    a.push([[top[j - 1], top[j], bottom[j], bottom[j - 1]], 0]);
  return a;
}
export function project(kind, f, rx, ry, zoom = 1, selection = null) {
  let polys = faces(kind, f).map(([v, b], i) => {
    let pts = v.map(([x, y, z]) => {
      if (kind === "cyl" || kind === "tri") z += f * (kind === "cyl" ? 3 : 1.5);
      let u = x * Math.cos(ry) + z * Math.sin(ry),
        w = z * Math.cos(ry) - x * Math.sin(ry);
      return [
        u,
        y * Math.cos(rx) - w * Math.sin(rx),
        y * Math.sin(rx) + w * Math.cos(rx),
      ];
    });
    return {
      pts,
      b,
      i,
      ids: v.map((p) => p.map((c) => Math.round(c * 10000)).join("_")),
      depth: pts.reduce((a, p) => a + p[2], 0) / v.length,
    };
  });
  let scale =
    (zoom * 105) /
    Math.max(
      ...polys.flatMap((p) =>
        p.pts.map(([x, y]) => Math.max(Math.abs(x) * 0.68, Math.abs(y))),
      ),
    );
  const marked = (k) => !!selection?.has(k);
  function hotspots(pts, ids) {
    if (!selection || kind === "cyl") return "";
    let lines = "",
      points = "";
    for (let i = 0; i < pts.length; i++) {
      let [x, y] = pts[i],
        j = (i + 1) % pts.length,
        [a, b] = pts[j];
      if (ids[i] === ids[j]) continue;
      let edge = "e" + [ids[i], ids[j]].sort().join("/"),
        vertex = "v" + ids[i];
      lines +=
        '<path d="M' +
        x * scale +
        " " +
        -y * scale +
        " L" +
        a * scale +
        " " +
        -b * scale +
        '" stroke="' +
        (marked(edge) ? "#cb2a54" : "transparent") +
        '" stroke-width="' +
        (marked(edge) ? 5 : 12) +
        '" data-pick="' +
        edge +
        '"/>';
      points +=
        '<circle data-pick="' +
        vertex +
        '" r="7" cx="' +
        x * scale +
        '" cy="' +
        -y * scale +
        '" fill="' +
        (marked(vertex) ? "#af183c" : "#fefbf5") +
        '" stroke="#254063" stroke-width="1.5"/>';
    }
    return lines + points;
  }
  return (
    '<svg viewBox="-180 -115 360 230" class="solid">' +
    polys
      .sort((a, b) => a.depth - b.depth)
      .map(
        ({ pts, b, i, ids }) =>
          '<polygon data-pick="f' +
          (kind === "cyl" && !b ? "lat" : i) +
          '" points="' +
          pts.map(([x, y]) => x * scale + "," + -y * scale).join(" ") +
          '" fill="' +
          (marked("f" + (kind === "cyl" && !b ? "lat" : i))
            ? "#bf5da0"
            : b
              ? "#ffb358"
              : kind == "cyl"
                ? "hsl(184 48% " + (43 + 15 * Math.cos(i * 0.098 + ry)) + "%)"
                : ["#54c3bf", "#488dad", "#88d8de"][i % 3]) +
          '" stroke="' +
          (kind === "cyl" && !b
            ? marked("flat")
              ? "#bf5da0"
              : "hsl(184 48% " + (43 + 15 * Math.cos(i * 0.098 + ry)) + "%)"
            : "#254063") +
          '" stroke-width="1.25"/>' +
          hotspots(pts, ids),
      )
      .join("") +
    "</svg>"
  );
}
export function viewer(el, kind, net) {
  let x = net ? 0 : 0.44,
    y = net ? 0 : 0.68,
    f = net ? 0 : 1,
    z = 1,
    last,
    marks = null,
    anim;
  el.innerHTML =
    '<div class="turn"></div><nav><button aria-label="Tourner">↻</button><button aria-label="Incliner">↕</button><button>+</button><button>−</button>' +
    (net
      ? '<button>Plier</button><label>À plat <input type="range" min="0" max="100" value="0"> Plié</label>'
      : "<button>Mode repérage</button>") +
    '</nav><small aria-live="polite"></small>';
  const area = el.firstChild,
    info = el.lastChild,
    slider = el.querySelector("input"),
    switcher = el.querySelectorAll("button")[4];
  function paint() {
    area.innerHTML = project(kind, f, x, y, z, marks);
    const count = (k) => [...marks].filter((m) => m.startsWith(k)).length;
    if (net) switcher.textContent = f >= 0.5 ? "Déplier" : "Plier";
    else if (marks)
      info.textContent =
        kind === "cyl"
          ? "Touche les bases ou la surface latérale. Zones marquées · " +
            marks.size
          : "Touche un élément pour le marquer. Faces " +
            count("f") +
            " · Arêtes " +
            count("e") +
            " · Sommets " +
            count("v");
    else
      info.textContent =
        "Fais glisser le solide pour l’observer sous tous les angles.";
  }
  area.onpointerdown = (e) => {
    last = { x: e.clientX, y: e.clientY, key: e.target.dataset.pick, d: 0 };
    area.setPointerCapture(e.pointerId);
  };
  area.onpointermove = (e) => {
    if (!last) return;
    let dx = e.clientX - last.x,
      dy = e.clientY - last.y;
    last.d += Math.abs(dx) + Math.abs(dy);
    if (last.d > 5) {
      y += dx * 0.018;
      x += dy * 0.018;
      paint();
    }
    last.x = e.clientX;
    last.y = e.clientY;
  };
  area.onpointerup = () => {
    if (marks && last?.key && last.d <= 5) {
      const key = last.key;
      if (!marks.delete(key)) marks.add(key);
      paint();
    }
    last = null;
  };
  area.onlostpointercapture = () => (last = null);
  function fold(v) {
    f = v;
    slider.value = Math.round(v * 100);
    x = 0.48 * f;
    y = 0.68 * f;
    paint();
  }
  if (net)
    slider.oninput = () => {
      cancelAnimationFrame(anim);
      fold(slider.value / 100);
    };
  el.querySelectorAll("button").forEach(
    (b, i) =>
      (b.onclick = () => {
        cancelAnimationFrame(anim);
        if (i === 0) y += 0.5;
        if (i === 1) x += 0.4;
        if (i === 2) z = Math.min(2, z + 0.15);
        if (i === 3) z = Math.max(0.5, z - 0.15);
        if (i === 4) {
          if (net) {
            let to = f >= 0.5 ? 0 : 1,
              from = f,
              t0 = performance.now();
            if (matchMedia("(prefers-reduced-motion: reduce)").matches)
              return fold(to);
            function run(t) {
              if (
                !el.isConnected ||
                document.hidden ||
                !el.closest("dialog[open]")
              )
                return;
              let a = Math.max(0, Math.min(1, (t - t0) / 1450));
              fold(from + (to - from) * a * a * (3 - 2 * a));
              if (a < 1) anim = requestAnimationFrame(run);
            }
            anim = requestAnimationFrame(run);
          } else {
            marks = marks ? null : new Set();
            b.textContent = marks ? "Effacer les marques" : "Mode repérage";
          }
        }
        paint();
      }),
  );
  paint();
}
