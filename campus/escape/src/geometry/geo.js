// Géométrie analytique élémentaire pour le tableau de construction (repère écran : y vers le bas).
export const EPS = 1e-9;
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });

// Paramètre t valide pour un objet rectiligne (segment : [0,1], demi-droite : [0,∞), droite : ℝ)
function tOk(o, t) { return o.type === 'line' || (o.type === 'ray' && t >= -1e-7) || (o.type === 'segment' && t >= -1e-7 && t <= 1 + 1e-7); }
const isLin = (o) => o.type === 'segment' || o.type === 'ray' || o.type === 'line';

export function intersect(o1, o2) {
  if (isLin(o1) && isLin(o2)) {
    const d1 = { x: o1.b.x - o1.a.x, y: o1.b.y - o1.a.y }, d2 = { x: o2.b.x - o2.a.x, y: o2.b.y - o2.a.y };
    const den = d1.x * d2.y - d1.y * d2.x; if (Math.abs(den) < EPS) return [];
    const t = ((o2.a.x - o1.a.x) * d2.y - (o2.a.y - o1.a.y) * d2.x) / den;
    const u = ((o2.a.x - o1.a.x) * d1.y - (o2.a.y - o1.a.y) * d1.x) / den;
    return tOk(o1, t) && tOk(o2, u) ? [{ x: o1.a.x + t * d1.x, y: o1.a.y + t * d1.y }] : [];
  }
  if (isLin(o1) && o2.type === 'circle') return lineCircle(o1, o2);
  if (o1.type === 'circle' && isLin(o2)) return lineCircle(o2, o1);
  if (o1.type === 'circle' && o2.type === 'circle') {
    const d = dist(o1.c, o2.c); if (d < EPS || d > o1.r + o2.r + 1e-7 || d < Math.abs(o1.r - o2.r) - 1e-7) return [];
    const a = (o1.r * o1.r - o2.r * o2.r + d * d) / (2 * d); const hh = Math.sqrt(Math.max(0, o1.r * o1.r - a * a));
    const px = o1.c.x + (a * (o2.c.x - o1.c.x)) / d, py = o1.c.y + (a * (o2.c.y - o1.c.y)) / d;
    return [{ x: px + (hh * (o2.c.y - o1.c.y)) / d, y: py - (hh * (o2.c.x - o1.c.x)) / d }, { x: px - (hh * (o2.c.y - o1.c.y)) / d, y: py + (hh * (o2.c.x - o1.c.x)) / d }];
  }
  return [];
}
function lineCircle(l, c) {
  const d = { x: l.b.x - l.a.x, y: l.b.y - l.a.y }; const f = { x: l.a.x - c.c.x, y: l.a.y - c.c.y };
  const A = d.x * d.x + d.y * d.y, B = 2 * (f.x * d.x + f.y * d.y), C = f.x * f.x + f.y * f.y - c.r * c.r;
  const disc = B * B - 4 * A * C; if (disc < 0) return [];
  const s = Math.sqrt(disc); const out = [];
  for (const t of [(-B - s) / (2 * A), (-B + s) / (2 * A)]) if (tOk(l, t)) out.push({ x: l.a.x + t * d.x, y: l.a.y + t * d.y });
  return out;
}

// Distance d'un point à une droite (AB)
export function distToLine(p, a, b) { const d = dist(a, b); return Math.abs((b.x - a.x) * (a.y - p.y) - (a.x - p.x) * (b.y - a.y)) / d; }
// Deux objets rectilignes portés par la même droite ?
export function sameLine(o, a, b, tol = 0.15) { return distToLine(o.a, a, b) < tol && distToLine(o.b, a, b) < tol; }
export function perpendicularFoot(p, a, b) { const d = { x: b.x - a.x, y: b.y - a.y }; const t = ((p.x - a.x) * d.x + (p.y - a.y) * d.y) / (d.x * d.x + d.y * d.y); return { x: a.x + t * d.x, y: a.y + t * d.y }; }
export function circumcenter(A, B, C) {
  const d = 2 * (A.x * (B.y - C.y) + B.x * (C.y - A.y) + C.x * (A.y - B.y));
  const ux = ((A.x ** 2 + A.y ** 2) * (B.y - C.y) + (B.x ** 2 + B.y ** 2) * (C.y - A.y) + (C.x ** 2 + C.y ** 2) * (A.y - B.y)) / d;
  const uy = ((A.x ** 2 + A.y ** 2) * (C.x - B.x) + (B.x ** 2 + B.y ** 2) * (A.x - C.x) + (C.x ** 2 + C.y ** 2) * (B.x - A.x)) / d;
  return { x: ux, y: uy };
}
export const centroid = (A, B, C) => ({ x: (A.x + B.x + C.x) / 3, y: (A.y + B.y + C.y) / 3 });
// Médiatrice de [AB] sous forme de deux points
export function bisector(A, B) { const M = mid(A, B); return { a: M, b: { x: M.x - (B.y - A.y), y: M.y + (B.x - A.x) } }; }
