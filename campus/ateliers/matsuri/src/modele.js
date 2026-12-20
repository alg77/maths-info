const shapes = [
  [
    [10, 130],
    [150, 130],
    [80, 130 - 70 * Math.sqrt(3)],
  ],
  [
    [20, 130],
    [140, 130],
    [80, 25],
  ],
  [
    [15, 130],
    [145, 130],
    [15, 20],
  ],
  [
    [8, 121],
    [153, 131],
    [58, 12],
  ],
]
const ids = [0, 1, 2],
  add = (a, b) => a.map((x, i) => x + b[i]),
  mul = (a, k) => a.map((x) => x * k),
  sub = (a, b) => add(a, mul(b, -1)),
  norm = (a) => Math.hypot(...a),
  dist = (a, b) => norm(sub(a, b)),
  mean = (a) => mul(a.reduce(add), 1 / a.length)
function geometry(v) {
  const mids = ids.map((i) => mean([v[(i + 1) % 3], v[(i + 2) % 3]])),
    lengths = ids.map((i) => dist(v[i], v[(i + 1) % 3]))
  const [x, y] = sub(v[1], v[0]),
    [u, w] = sub(v[2], v[0])
  return { mids, lengths, g: mean(v), area: Math.abs(x * w - y * u) / 2 }
}
function valid(v) {
  const { area, lengths } = geometry(v)
  return (
    v.length === 3 &&
    v.every(([x, y]) => x >= 5 && x <= 155 && y >= 5 && y <= 135) &&
    area > 1300 &&
    Math.max(...lengths) <= 175 &&
    Math.min(...lengths) >= 35
  )
}
// Modèle d'Astra, étendu : dessus et dessous de grammages différents (calque et carton), centre de masse en hauteur calculé.
// Masses en g, longueurs en mm. z descend depuis le dessus, où le fil est fixé.
function physics(h) {
  const { g, mids, lengths, area } = geometry(h.v),
    H = h.height
  // [position vue de dessus, masse, profondeur]
  let items = [
    [g, (area * (h.top ?? h.card)) / 1e6, 0],
    [g, (area * h.card) / 1e6, H],
  ]
  ids.forEach((i) => {
    items.push([h.v[i], h.rod, H / 2])
    if (h.faces)
      items.push([mids[(i + 2) % 3], (lengths[i] * H * h.paper) / 1e6, H / 2])
  })
  items.push([h.v[h.corner], h.weight, H / 2])
  const total = items.reduce((s, [, m]) => s + m, 0)
  const c = mul(items.map(([p, m]) => mul(p, m)).reduce(add), 1 / total)
  const z = items.reduce((s, [, m, t]) => s + m * t, 0) / total
  const d = sub(c, h.pin),
    r = norm(d),
    angle = Math.atan2(r, z)
  // Rotation dans le plan (déport horizontal, verticale) envoyant SC vers le bas.
  function rotate(p) {
    let [x, y, t] = sub(p, [...h.pin, 0])
    if (!r) return [x, y, t]
    let [a, b] = mul(d, 1 / r),
      l = x * a + y * b,
      k = l * (Math.cos(angle) - 1) - t * Math.sin(angle)
    return [x + k * a, y + k * b, t * Math.cos(angle) + l * Math.sin(angle)]
  }
  return { c, z, total, angle: (angle * 180) / Math.PI, rotate }
}
function counts(a) {
  let m = {}
  for (let c of a) if (c) m[c] = (m[c] || 0) + 1
  return m
}
function zones(p) {
  let out = []
  for (let j = 0; j < p.rows; j++)
    for (let i = 0; i < p.cols; i++) {
      let x = Math.floor((i * p.n) / p.cols),
        y = Math.floor((j * p.n) / p.rows),
        w = Math.floor(((i + 1) * p.n) / p.cols) - x,
        h = Math.floor(((j + 1) * p.n) / p.rows) - y
      let cells = Array.from(
        { length: w * h },
        (_, k) => p.cells[(y + Math.floor(k / w)) * p.n + x + (k % w)],
      )
      out.push({ x, y, w, h, cells, id: 'ABCDEFGH'[i] + (j + 1) })
    }
  return out
}
function metrics(p) {
  let m = counts(p.cells),
    side = p.n * p.mm,
    qty = Object.values(m).reduce((a, b) => a + b, 0)
  return [
    p.mm / 5,
    side / 10,
    qty,
    (qty * p.mm * p.mm) / 100,
    (side * side) / 100,
  ]
}
/** Les six morceaux découpés par les médianes, dans l'ordre en tournant autour de G. */
function morceaux(v) {
  const {
      g,
      mids: [I, J, K],
    } = geometry(v),
    [A, B, C] = v
  return [
    [A, K, g],
    [K, B, g],
    [B, I, g],
    [I, C, g],
    [C, J, g],
    [J, A, g],
  ]
}
const couleurEnNombre = (c) => parseInt(c.slice(1), 16)
const nombreEnCouleur = (n) =>
  '#' +
  Math.max(0, Math.min(0xffffff, Math.round(n)))
    .toString(16)
    .padStart(6, '0')
/** Description d'une lanterne en 19 nombres : c'est tout ce qui accompagne l'image validée. */
function encoder(h) {
  return [1, ...h.v.flat(), ...h.pin, h.height, h.card, h.top, h.rod, h.paper, h.weight, h.corner, +h.faces, couleurEnNombre(h.tint), +h.calque]
    .map((x) => Math.round(x * 1000) / 1000)
}
function decoder(m) {
  if (!Array.isArray(m) || m.length !== 19 || m[0] !== 1 || !m.every(Number.isFinite)) return null
  const h = {
    v: [m.slice(1, 3), m.slice(3, 5), m.slice(5, 7)],
    pin: m.slice(7, 9),
    height: m[9], card: m[10], top: m[11], rod: m[12], paper: m[13], weight: m[14], corner: m[15],
    faces: !!m[16], tint: nombreEnCouleur(m[17]), calque: !!m[18], yaw: -43,
  }
  return valid(h.v) && h.height >= 40 && h.height <= 160 && [0, 1, 2].includes(h.corner) && h.card > 0 && h.card <= 600 && h.top > 0 && h.top <= 600 && h.rod > 0 && h.rod <= 50 && h.paper > 0 && h.paper <= 250 && h.weight >= 0 && h.weight <= 50 && h.pin.every((x) => x >= 0 && x <= 160) ? h : null
}
export { ids, add, mul, sub, norm, dist, mean, geometry, valid, physics, counts, zones, metrics, shapes, morceaux, encoder, decoder }
