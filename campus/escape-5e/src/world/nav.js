// Collisions 2D (plan XZ) et recherche de chemin A* pour le déplacement au clic / au toucher.

export function makeCollider(colliders, bounds) {
  return function collide(x, z, r = 0.5) {
    for (let it = 0; it < 2; it++) {
      for (const c of colliders) {
        if (c.type === 'rect') { x = Math.max(c.minX + r, Math.min(c.maxX - r, x)); z = Math.max(c.minZ + r, Math.min(c.maxZ - r, z)); continue; }
        if (c.type === 'circle') {
          const dx = x - c.x, dz = z - c.z, d = Math.hypot(dx, dz), m = c.r + r;
          if (d < m && d > 1e-6) { x = c.x + (dx / d) * m; z = c.z + (dz / d) * m; }
        } else {
          const cx = Math.max(c.minX, Math.min(x, c.maxX)), cz = Math.max(c.minZ, Math.min(z, c.maxZ));
          const dx = x - cx, dz = z - cz, d = Math.hypot(dx, dz);
          if (d < r) {
            if (d > 1e-6) { x = cx + (dx / d) * r; z = cz + (dz / d) * r; }
            else { // centre à l'intérieur : sortir par le côté le plus proche
              const opts = [[c.minX - r, z, x - c.minX], [c.maxX + r, z, c.maxX - x], [x, c.minZ - r, z - c.minZ], [x, c.maxZ + r, c.maxZ - z]];
              opts.sort((a, b) => a[2] - b[2]); x = opts[0][0]; z = opts[0][1];
            }
          }
        }
      }
    }
    if (bounds) { const d = Math.hypot(x, z); if (d > bounds) { x = (x / d) * bounds; z = (z / d) * bounds; } }
    return { x, z };
  };
}

export function buildNavGrid(colliders, bounds, cell = 1, inflate = 0.6, area = null) {
  // area : { minX, maxX, minZ, maxZ } pour une pièce rectangulaire ; sinon disque de rayon bounds centré en 0
  const A = area || { minX: -bounds, maxX: bounds, minZ: -bounds, maxZ: bounds };
  const N = Math.ceil(Math.max(A.maxX - A.minX, A.maxZ - A.minZ) / cell) + 1;
  const blocked = new Uint8Array(N * N);
  const toWx = (i) => A.minX + i * cell, toWz = (j) => A.minZ + j * cell;
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const x = toWx(i), z = toWz(j);
    if (area ? (x < A.minX + 0.4 || x > A.maxX - 0.4 || z < A.minZ + 0.4 || z > A.maxZ - 0.4) : Math.hypot(x, z) > bounds - 0.5) { blocked[i * N + j] = 1; continue; }
    for (const c of colliders) {
      if (c.type === 'rect') continue;
      if (c.type === 'circle' ? Math.hypot(x - c.x, z - c.z) < c.r + inflate : (x > c.minX - inflate && x < c.maxX + inflate && z > c.minZ - inflate && z < c.maxZ + inflate)) { blocked[i * N + j] = 1; break; }
    }
  }
  return { N, cell, bounds, blocked, toWx, toWz, toIx: (x) => Math.round((x - A.minX) / cell), toIz: (z) => Math.round((z - A.minZ) / cell) };
}

export function findPath(grid, sx, sz, tx, tz) {
  const { N, blocked, toWx, toWz, toIx, toIz } = grid;
  const clampI = (v) => Math.max(0, Math.min(N - 1, v));
  let si = clampI(toIx(sx)), sj = clampI(toIz(sz)), ti = clampI(toIx(tx)), tj = clampI(toIz(tz));
  // cible bloquée : chercher la cellule libre la plus proche
  if (blocked[ti * N + tj]) {
    let best = null, bd = 1e9;
    for (let r = 1; r < 6 && !best; r++) for (let di = -r; di <= r; di++) for (let dj = -r; dj <= r; dj++) {
      const i = ti + di, j = tj + dj; if (i < 0 || j < 0 || i >= N || j >= N || blocked[i * N + j]) continue;
      const d = di * di + dj * dj; if (d < bd) { bd = d; best = [i, j]; }
    }
    if (!best) return null; [ti, tj] = best;
  }
  const start = si * N + sj, goal = ti * N + tj;
  const g = new Float32Array(N * N).fill(Infinity), came = new Int32Array(N * N).fill(-1), closed = new Uint8Array(N * N);
  const open = [[0, start]]; g[start] = 0;
  const h = (k) => Math.hypot(Math.floor(k / N) - ti, (k % N) - tj);
  let iter = 0;
  while (open.length && iter++ < 20000) {
    let bi = 0; for (let k = 1; k < open.length; k++) if (open[k][0] < open[bi][0]) bi = k;
    const [, cur] = open.splice(bi, 1)[0];
    if (cur === goal) break;
    if (closed[cur]) continue; closed[cur] = 1;
    const ci = Math.floor(cur / N), cj = cur % N;
    for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) {
      if (!di && !dj) continue;
      const ni = ci + di, nj = cj + dj; if (ni < 0 || nj < 0 || ni >= N || nj >= N) continue;
      const nk = ni * N + nj; if (blocked[nk] && nk !== start) continue;
      if (di && dj && (blocked[ci * N + nj] || blocked[ni * N + cj])) continue;
      const ng = g[cur] + (di && dj ? 1.414 : 1);
      if (ng < g[nk]) { g[nk] = ng; came[nk] = cur; open.push([ng + h(nk), nk]); }
    }
  }
  if (came[goal] === -1 && goal !== start) return null;
  const pts = []; let k = goal;
  while (k !== -1 && k !== start) { pts.push({ x: toWx(Math.floor(k / N)), z: toWz(k % N) }); k = came[k]; }
  pts.reverse();
  // lissage par ligne de vue
  const free = (a, b) => { const d = Math.hypot(b.x - a.x, b.z - a.z); const n = Math.ceil(d / 0.4); for (let s = 1; s < n; s++) { const x = a.x + ((b.x - a.x) * s) / n, z = a.z + ((b.z - a.z) * s) / n; const i = clampI(toIx(x)), j = clampI(toIz(z)); if (blocked[i * N + j]) return false; } return true; };
  const out = []; let anchor = { x: sx, z: sz }, idx = 0;
  while (idx < pts.length) { let far = idx; for (let k2 = pts.length - 1; k2 > idx; k2--) if (free(anchor, pts[k2])) { far = k2; break; } out.push(pts[far]); anchor = pts[far]; idx = far + 1; }
  if (out.length) out[out.length - 1] = { x: tx, z: tz };
  return out;
}
