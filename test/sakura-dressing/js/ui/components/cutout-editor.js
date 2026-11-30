// Feuille de détourage : retire un fond uni, avec aperçu et réglage de tolérance.
// L'original est toujours conservé ; la version détourée est utilisée sur le mannequin.

import { h } from '../../core/dom.js';
import { photos as photoRepo } from '../../data/repo.js';
import { removeBackground, opaqueBounds } from '../../services/cutout.js';
import { sheet, btn, toast, toastError } from './ui.js';

const MAX = 1000;

async function loadBitmap(blob) {
  if ('createImageBitmap' in globalThis) return createImageBitmap(blob);
  return new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => res(img);
    img.onerror = () => rej(new Error('Image illisible'));
    img.src = URL.createObjectURL(blob);
  });
}

function toBlob(canvas, type, q) { return new Promise((r) => canvas.toBlob(r, type, q)); }

/** WebP transparent si le navigateur sait l'encoder, sinon PNG (Safari). */
async function encodeTransparent(canvas) {
  const webp = await toBlob(canvas, 'image/webp', 0.9);
  if (webp && webp.type === 'image/webp') return webp;
  return toBlob(canvas, 'image/png');
}

/** Ouvre l'éditeur ; renvoie true si une version détourée a été enregistrée ou retirée. */
export async function openCutoutEditor(photoId) {
  const photo = await photoRepo.get(photoId);
  if (!photo?.blob) { toastError(new Error('Photo introuvable.')); return false; }
  const bmp = await loadBitmap(photo.blob);
  const scale = Math.min(1, MAX / Math.max(bmp.width, bmp.height));
  const w = Math.round(bmp.width * scale), hgt = Math.round(bmp.height * scale);
  const src = document.createElement('canvas');
  src.width = w; src.height = hgt;
  src.getContext('2d').drawImage(bmp, 0, 0, w, hgt);
  const original = src.getContext('2d').getImageData(0, 0, w, hgt);

  const view = h('canvas.cutout-preview', { width: w, height: hgt });
  const info = h('p.small.muted');
  let result = null;
  const run = (tol) => {
    const img = new ImageData(new Uint8ClampedArray(original.data), w, hgt);
    const r = removeBackground(img, tol);
    view.getContext('2d').putImageData(img, 0, 0);
    result = img;
    info.textContent = r.ratio < 0.05
      ? 'Presque rien retiré : le fond n\'est peut-être pas uni. Augmente la tolérance ou utilise une photo « seule » sur fond clair.'
      : `${Math.round(r.ratio * 100)} % de l'image rendu transparent.`;
  };
  const slider = h('input', { type: 'range', min: 4, max: 45, value: 18, 'aria-label': 'Tolérance', style: { width: '100%' } });
  slider.addEventListener('input', () => run(Number(slider.value)));
  run(18);

  return sheet((close) => [
    h('h2', 'Détourer pour le mannequin'),
    h('p.small.muted', 'Fonctionne avec un fond uni (photo produit sur fond blanc ou beige, vêtement posé sur un drap). Tout est calculé sur ton appareil ; la photo d\'origine est conservée.'),
    h('div.checker', view),
    h('div.field', { style: { marginTop: '12px' } }, h('label', 'Tolérance'), slider, info),
    h('div.btn-row', { style: { justifyContent: 'flex-end' } },
      photo.cutout ? btn('Retirer le détourage', async () => {
        await photoRepo.setCutout(photoId, null); toast('Détourage retiré.'); close(true);
      }, { variant: 'danger', small: true }) : null,
      btn('Annuler', () => close(false)),
      btn('Enregistrer', async () => {
        try {
          const b = opaqueBounds(result) || { x: 0, y: 0, w, h: hgt };
          const out = document.createElement('canvas');
          out.width = b.w; out.height = b.h;
          const tmp = document.createElement('canvas');
          tmp.width = w; tmp.height = hgt;
          tmp.getContext('2d').putImageData(result, 0, 0);
          out.getContext('2d').drawImage(tmp, b.x, b.y, b.w, b.h, 0, 0, b.w, b.h);
          await photoRepo.setCutout(photoId, await encodeTransparent(out));
          toast('Version détourée enregistrée.');
          close(true);
        } catch (e) { toastError(e); }
      }, { variant: 'primary' })),
  ]).then(Boolean);
}
