export function grid(e, d = {}, sol = false) {
  const side = e.size || 10;
  let pts = sol ? e.answer : e.ghost || d.pts || [],
    edges = sol ? e.edges || [] : d.edges || [];
  let line = ([x, y], [a, b], c = "#297c90", w = 0.06) =>
    `<line x1="${x}" y1="${y}" x2="${a}" y2="${b}" stroke="${c}" stroke-width="${w}" ${c === "#b83b32" ? 'stroke-dasharray=".22 .09"' : ""}/>`;
  let dot = ([x, y], name, c) =>
    `<circle cx="${x}" cy="${y}" r=".14" fill="${c}"/><text x="${x + 0.12}" y="${y - 0.19}" font-size=".42" font-weight="bold" fill="${c}">${name}</text>`;
  let h = "";
  for (let i = 0; i <= side; i++)
    h +=
      line([i, 0], [i, side], "#b8cddd", 0.024) +
      line([0, i], [side, i], "#b8cddd", 0.024);
  if (e.axis === "diag") h += line([0, 0], [10, 10], "#b83b32");
  if (e.axis == "O") h += dot([5, 5], "O", "#b83b32");
  if (e.axis == "x") h += line([5, 0], [5, 10], "#b83b32");
  if (e.axis == "y") h += line([0, 5], [10, 5], "#b83b32");
  function poly(v, c) {
    return v.map((p, i) => line(p, v[(i + 1) % v.length], c)).join("");
  }
  if (e.lines || e.figure) h += poly(e.v, "#304c85");
  h += e.v.map((p, i) => dot(p, "ABCDE"[i], "#193963")).join("");
  h += '<g class="imagePts" style="transform-origin:50% 50%">';
  if (e.ghost || (e.lines && sol)) h += poly(pts, "#c24642");
  h += edges.map(([a, b]) => line(a, b, "#c24642")).join("");
  h += pts
    .map((p, i) => dot(p, e.labels?.[i] || "ABCDE"[i] + "′", "#ad2a49"))
    .join("");
  h += "</g>";
  if (d.marks) for (let m of d.marks) h += dot(m, "•", "#176248");
  if (d.first) h += dot(d.first, "•", "orange");
  if (d.circle && pts.length)
    h +=
      '<circle cx="' +
      pts[0][0] +
      '" cy="' +
      pts[0][1] +
      '" r="' +
      Math.hypot(pts[0][0] - 1, pts[0][1] - 5) +
      '" fill="none" stroke="#ad2a49" stroke-width=".06"/>';
  if (sol && e.circle)
    h +=
      '<circle cx="5" cy="5" r="4" fill="none" stroke="#ad2a49" stroke-width=".06"/>';
  return (
    '<svg class="board" viewBox="-.6 -.6 ' +
    (side + 1.2) +
    " " +
    (side + 1.2) +
    '">' +
    h +
    "</svg>"
  );
}
export const edgeKey = (pair) => pair.map(String).sort().join("|");
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const midpoint = (a, b) => a.map((x, i) => (x + b[i]) / 2);
function project(p, a, b, limit = true) {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1),
    s = limit ? Math.max(0, Math.min(1, t)) : t;
  return [a[0] + s * dx, a[1] + s * dy];
}
export function medianOK(a, b, c, m, edge, t = 0.12, line = false) {
  if (
    !m ||
    !edge ||
    dist(b, c) < t ||
    dist(m, project(m, b, c)) > t ||
    Math.abs(dist(b, m) - dist(c, m)) > 2 * t ||
    dist(m, midpoint(b, c)) > t
  )
    return false;
  const [u, v] = edge;
  if (line && dist(u, v) > t)
    return [a, m].every((p) => dist(p, project(p, u, v, false)) <= t);
  return (
    (dist(a, u) <= t && dist(m, v) <= t) || (dist(a, v) <= t && dist(m, u) <= t)
  );
}
export function correctGrid(e, d) {
  const t = e.tolerance ?? 0.12,
    pts = d.pts || [],
    given = d.edges || [];
  if (pts.length !== e.answer.length || (e.circle && !d.circle)) return false;
  if (e.median) {
    const [a, b, c] = e.median.map((i) => e.v[i]);
    return (
      given.length === 1 && medianOK(a, b, c, pts[0], given[0], t, e.allowLine)
    );
  }
  if (!e.answer.every((p, i) => dist(p, pts[i]) <= t)) return false;
  const edges = e.lines
    ? e.answer.map((p, i) => [p, e.answer[(i + 1) % e.answer.length]])
    : e.edges || [];
  if (given.length !== edges.length) return false;
  let left = given.slice();
  return edges.every(([a, b]) => {
    let i = left.findIndex(
      ([u, v]) =>
        (dist(a, u) <= t && dist(b, v) <= t) ||
        (dist(a, v) <= t && dist(b, u) <= t),
    );
    if (i < 0) return false;
    left.splice(i, 1);
    return true;
  });
}
export function remember(d) {
  (d.history ??= []).push(
    structuredClone({
      pts: d.pts,
      edges: d.edges,
      marks: d.marks || [],
      circle: !!d.circle,
    }),
  );
  if (d.history.length > 36) d.history.shift();
}
export function attachGrid(board, e, d, draw, midtool) {
  let size = e.size || 10;
  d.snap ??= e.figure ? "half" : "unit";
  d.mode ??= "point";
  d.marks ??= [];
  let clamp = (x) => Math.min(size, Math.max(0, x));
  let local = (ev) => {
    let a = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(
      board.getScreenCTM().inverse(),
    );
    return [clamp(a.x), clamp(a.y)];
  };
  let sides = e.v.map((a, i) => [a, e.v[(i + 1) % e.v.length]]),
    near = (p, list, max) =>
      list
        .filter((q) => dist(p, q) < max)
        .sort((a, b) => dist(p, a) - dist(p, b))[0];
  function snap(p) {
    if (d.snap === "free") return p;
    let existing = near(p, [...e.v, ...d.pts, ...d.marks], 0.21);
    if (existing) return existing.slice();
    if (d.snap === "edge")
      return (
        near(
          p,
          [...sides, ...d.edges].map(([a, b]) => project(p, a, b)),
          0.34,
        ) || p
      );
    let scale = d.snap === "half" ? 2 : 1;
    return p.map((x) => Math.round(x * scale) / scale);
  }
  function relocate(q, p) {
    let old = q.slice();
    for (let seg of d.edges)
      for (let k = 0; k < 2; k++)
        if (dist(old, seg[k]) < 0.001) seg[k] = p.slice();
    q.splice(0, 2, ...p);
  }
  function add(p) {
    if (d.pts.length < e.answer.length) d.pts.push(p);
    else d.marks.push(p);
  }
  function act(raw) {
    let p = snap(raw),
      m = d.mode;
    if (m === "move" || m === "rubber") {
      let q = near(raw, [...d.pts, ...d.marks], 0.36);
      if (m === "move") {
        if (d.moving) {
          remember(d);
          relocate(d.moving, p);
          delete d.moving;
        } else if (q) d.moving = q;
      } else {
        remember(d);
        if (q) {
          d.pts = d.pts.filter((x) => q !== x);
          d.marks = d.marks.filter((x) => q !== x);
        } else {
          let j = d.edges.findIndex(
            ([a, b]) => dist(raw, project(raw, a, b)) < 0.2,
          );
          if (j >= 0) d.edges.splice(j, 1);
        }
      }
    } else if (m === "line" || (m === "mid" && midtool)) {
      if (!d.first) d.first = p;
      else if (dist(d.first, p) > 0.02) {
        remember(d);
        if (m === "line") d.edges.push([d.first, p]);
        else add(midpoint(d.first, p));
        d.first = null;
      }
    } else {
      remember(d);
      add(p);
    }
    draw();
  }
  board.tabIndex = 0;
  board.style.touchAction = "none";
  board.setAttribute(
    "aria-label",
    "Grille. Flèches, Entrée pour poser. Maj pour le dixième.",
  );
  let start = null,
    last = -Infinity;
  board.onpointerdown = (ev) => {
    if (!ev.isPrimary) return;
    board.setPointerCapture(ev.pointerId);
    start = local(ev);
  };
  board.onpointercancel = () => {
    start = null;
  };
  board.onpointerup = (ev) => {
    if (!start || !ev.isPrimary) return;
    last = performance.now();
    let raw = local(ev),
      q = near(start, [...d.pts, ...d.marks], 0.34);
    if (q && dist(start, raw) > 0.16 && ["move", "point"].includes(d.mode)) {
      remember(d);
      relocate(q, snap(raw));
      delete d.moving;
      draw();
    } else if (d.mode === "line" && !d.first && dist(raw, start) > 0.4) {
      remember(d);
      d.edges.push([snap(start), snap(raw)]);
      draw();
    } else act(raw);
    start = null;
  };
  board.onclick = (ev) => {
    if (ev.detail === 0) act(local(ev));
  };
  const marker = document.createElementNS(
    "http://www.w3.org/2000/svg",
    "circle",
  );
  function cursor(p) {
    for (let [k, v] of Object.entries({
      cx: p[0],
      cy: p[1],
      fill: "none",
      stroke: "#176248",
      "stroke-width": 0.07,
      r: 0.28,
    }))
      marker.setAttribute(k, v);
    board.append(marker);
  }
  if (d.moving || d.cursor) cursor(d.moving || d.cursor);
  board.onkeydown = (ev) => {
    if (!/^(Arrow(Left|Right|Up|Down)|Enter)$/.test(ev.key)) return;
    ev.preventDefault();
    d.cursor ??= [size / 2, size / 2];
    if (ev.key === "Enter") {
      act(d.cursor.slice());
      document.querySelector("dialog .board")?.focus();
      return;
    }
    let k = /Left|Right/.test(ev.key) ? 0 : 1;
    d.cursor[k] = clamp(
      d.cursor[k] +
        (/Right|Down/.test(ev.key) ? 1 : -1) *
          (ev.shiftKey ? 0.1 : d.snap === "unit" ? 1 : 0.5),
    );
    cursor(d.cursor);
  };
}
