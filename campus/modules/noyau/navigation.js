// Navigation : destinations nommées et recherche de chemin qui évite les obstacles du campus.
// Sert aujourd'hui au guidage (« M'y conduire ») ; prêt pour le déplacement automatique, les téléporteurs et le petit train.
export const DESTINATIONS = {
  hall: { nom: 'Hall d’accueil', x: 0, z: 5 }, maths: { nom: 'Salle de mathématiques', x: -20, z: 2 }, nsi: { nom: 'Laboratoire NSI', x: 0, z: -20 }, jeux: { nom: 'Club de jeux', x: -20, z: -17 },
  dojo: { nom: 'Dojo', x: 15, z: 0 }, fablab: { nom: 'Fablab', x: 21, z: -19 }, jardin: { nom: 'Jardin japonais', x: 0, z: 14 }, cafe: { nom: 'Café Komorebi', x: 28, z: 22 }, matsuri: { nom: 'Jardin des lanternes', x: 21, z: 33 }, fete: { nom: 'Fête foraine', x: 0, z: 52 }, reseau: { nom: 'Sakura Cyber Lab', x: 13.4, z: -16.2 },
};
const PAS = 0.6, X0 = -32, X1 = 48, Z0 = -30, Z1 = 64, W = Math.ceil((X1 - X0) / PAS) + 1, H = Math.ceil((Z1 - Z0) / PAS) + 1, R2 = Math.SQRT2;

/** Grille des cases libres, calculée à partir des obstacles { t:'c', x, z, r } ou { t:'b', x0, x1, z0, z1 }. */
export function grille(obstacles, marge = 0.4) {
  const g = new Uint8Array(W * H);
  for (const o of obstacles) {
    const [a, b, c, d] = o.t === 'c' ? [o.x - o.r, o.x + o.r, o.z - o.r, o.z + o.r] : [o.x0, o.x1, o.z0, o.z1];
    for (let j = Math.max(0, Math.floor((c - marge - Z0) / PAS)); j <= Math.min(H - 1, Math.ceil((d + marge - Z0) / PAS)); j++)
      for (let i = Math.max(0, Math.floor((a - marge - X0) / PAS)); i <= Math.min(W - 1, Math.ceil((b + marge - X0) / PAS)); i++) {
        const x = X0 + i * PAS, z = Z0 + j * PAS;
        if (o.t === 'c' ? Math.hypot(x - o.x, z - o.z) < o.r + marge : x > a - marge && x < b + marge && z > c - marge && z < d + marge) g[j * W + i] = 1;
      }
  }
  return g;
}
const cellule = (x, z) => [Math.round((x - X0) / PAS), Math.round((z - Z0) / PAS)];
function libre(g, x, z) { // case libre la plus proche
  const [i, j] = cellule(x, z); let m = -1, d0 = 1e9;
  for (let b = -5; b <= 5; b++) for (let a = -5; a <= 5; a++) { const u = i + a, v = j + b; if (u >= 0 && v >= 0 && u < W && v < H && !g[v * W + u] && a * a + b * b < d0) { d0 = a * a + b * b; m = v * W + u; } }
  return m;
}
/** A* en huit directions, sans couper les angles. Retourne [{ x, z }, …] ou null. */
export function chemin(g, de, vers) {
  const s = libre(g, de.x, de.z), t = libre(g, vers.x, vers.z); if (s < 0 || t < 0) return null;
  const cout = new Float32Array(W * H).fill(Infinity), venu = new Int32Array(W * H).fill(-1), tas = [], ti = t % W, tj = (t / W) | 0;
  const h = (k) => { const a = Math.abs(k % W - ti), b = Math.abs(((k / W) | 0) - tj); return Math.max(a, b) + (R2 - 1) * Math.min(a, b); };
  const pousser = (k, f) => { let i = tas.push([f, k]) - 1; while (i) { const p = (i - 1) >> 1; if (tas[p][0] <= tas[i][0]) break; [tas[p], tas[i]] = [tas[i], tas[p]]; i = p; } };
  const tirer = () => { const r = tas[0], q = tas.pop(); if (tas.length) { tas[0] = q; for (let i = 0; ;) { let c = 2 * i + 1; if (c >= tas.length) break; if (c + 1 < tas.length && tas[c + 1][0] < tas[c][0]) c++; if (tas[i][0] <= tas[c][0]) break; [tas[c], tas[i]] = [tas[i], tas[c]]; i = c; } } return r[1]; };
  cout[s] = 0; pousser(s, h(s)); const vu = new Uint8Array(W * H);
  while (tas.length) {
    const k = tirer(); if (k === t) break; if (vu[k]) continue; vu[k] = 1; const i = k % W, j = (k / W) | 0;
    for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) {
      const u = i + a, v = j + b; if ((!a && !b) || u < 0 || v < 0 || u >= W || v >= H) continue; const n = v * W + u;
      if (g[n] || (a && b && (g[j * W + u] || g[v * W + i]))) continue;
      const c = cout[k] + (a && b ? R2 : 1); if (c < cout[n]) { cout[n] = c; venu[n] = k; pousser(n, c + h(n)); }
    }
  }
  if (venu[t] < 0 && s !== t) return null;
  const r = []; for (let k = t; k >= 0; k = venu[k]) r.push({ x: X0 + (k % W) * PAS, z: Z0 + ((k / W) | 0) * PAS }); return r.reverse();
}
