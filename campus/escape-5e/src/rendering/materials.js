import * as THREE from 'three';

const cache = new Map();
// Matériaux partagés (réutilisation = moins d'appels GPU)
export function mat(color, opts = {}) {
  const key = color + JSON.stringify(opts);
  if (!cache.has(key)) {
    const m = new THREE.MeshLambertMaterial({ color, ...opts });
    cache.set(key, m);
  }
  return cache.get(key);
}
export function basic(color, opts = {}) {
  const key = 'b' + color + JSON.stringify(opts);
  if (!cache.has(key)) cache.set(key, new THREE.MeshBasicMaterial({ color, ...opts }));
  return cache.get(key);
}

// Texture de texte (panneaux, enseignes)
export function textTexture(text, { w = 512, h = 128, bg = '#F7EAD4', fg = '#2b2433', font = 'Concert One', size = 58, border = '#896347' } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  g.fillStyle = border; roundRect(g, 0, 0, w, h, 28); g.fill();
  g.fillStyle = bg; roundRect(g, 8, 8, w - 16, h - 16, 22); g.fill();
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  let s = size; g.font = `${s}px "${font}", sans-serif`;
  while (g.measureText(text).width > w - 40 && s > 18) { s -= 2; g.font = `${s}px "${font}", sans-serif`; }
  g.fillText(text, w / 2, h / 2 + 3);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 2;
  return t;
}
export function roundRect(g, x, y, w, h, r) {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}
