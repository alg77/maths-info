// Détourage local d'un vêtement photographié sur fond uni (blanc, beige, gris…).
// Remplissage par diffusion depuis les bords : tout pixel connecté au bord et proche
// de la couleur du fond devient transparent. Aucune IA, aucun envoi en ligne.
// Fonctions pures sur un objet { data: Uint8ClampedArray RGBA, width, height } (testées sous Node).

/** Couleur de fond estimée : médiane des pixels du pourtour. */
export function borderColor({ data, width, height }) {
  const rs = [], gs = [], bs = [];
  const push = (x, y) => { const i = (y * width + x) * 4; rs.push(data[i]); gs.push(data[i + 1]); bs.push(data[i + 2]); };
  for (let x = 0; x < width; x++) { push(x, 0); push(x, height - 1); }
  for (let y = 1; y < height - 1; y++) { push(0, y); push(width - 1, y); }
  const med = (a) => { a.sort((p, q) => p - q); return a[a.length >> 1]; };
  return [med(rs), med(gs), med(bs)];
}

/**
 * @param img ImageData-like (modifié sur place)
 * @param tolerance 0–100 (distance de couleur acceptée par rapport au fond)
 * @returns {{ removed: number, ratio: number, bg: number[] }}
 */
export function removeBackground(img, tolerance = 18) {
  const { data, width, height } = img;
  const bg = borderColor(img);
  const max = (tolerance / 100) * 441.7; // 441,7 = distance RVB maximale
  const max2 = max * max;
  const n = width * height;
  const mask = new Uint8Array(n); // 1 = fond
  const close = (p) => {
    const i = p * 4;
    const dr = data[i] - bg[0], dg = data[i + 1] - bg[1], db = data[i + 2] - bg[2];
    return dr * dr + dg * dg + db * db <= max2 || data[i + 3] < 10;
  };
  const stack = [];
  const seed = (p) => { if (!mask[p] && close(p)) { mask[p] = 1; stack.push(p); } };
  for (let x = 0; x < width; x++) { seed(x); seed((height - 1) * width + x); }
  for (let y = 0; y < height; y++) { seed(y * width); seed(y * width + width - 1); }
  while (stack.length) {
    const p = stack.pop();
    const x = p % width, y = (p / width) | 0;
    if (x > 0) seed(p - 1);
    if (x < width - 1) seed(p + 1);
    if (y > 0) seed(p - width);
    if (y < height - 1) seed(p + width);
  }
  let removed = 0;
  for (let p = 0; p < n; p++) {
    if (mask[p]) { data[p * 4 + 3] = 0; removed++; continue; }
    // Bord adouci : un pixel conservé voisin du fond devient semi-transparent s'il ressemble au fond.
    const x = p % width, y = (p / width) | 0;
    const nearBg = (x > 0 && mask[p - 1]) || (x < width - 1 && mask[p + 1]) || (y > 0 && mask[p - width]) || (y < height - 1 && mask[p + width]);
    if (nearBg) {
      const i = p * 4;
      const d = Math.sqrt((data[i] - bg[0]) ** 2 + (data[i + 1] - bg[1]) ** 2 + (data[i + 2] - bg[2]) ** 2);
      if (d < max * 2) data[i + 3] = Math.round(data[i + 3] * Math.min(1, 0.4 + d / (max * 2)));
    }
  }
  return { removed, ratio: removed / n, bg };
}

/** Rectangle englobant des pixels visibles (pour recadrer au plus juste). */
export function opaqueBounds({ data, width, height }, alphaMin = 16) {
  let x0 = width, y0 = height, x1 = -1, y1 = -1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (data[(y * width + x) * 4 + 3] >= alphaMin) {
        if (x < x0) x0 = x; if (x > x1) x1 = x;
        if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
  }
  if (x1 < 0) return null;
  return { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}
