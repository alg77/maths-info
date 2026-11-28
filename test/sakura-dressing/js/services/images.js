// Compression des photos et création des miniatures, 100 % locale (canvas).

export const FULL_MAX = 1600; // px, plus grand côté
export const THUMB_MAX = 480;

async function decode(file) {
  if ('createImageBitmap' in globalThis) {
    try { return await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch { /* repli ci-dessous */ }
  }
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error(`Image illisible : ${file.name || ''} (format non pris en charge par ce navigateur ?)`)); };
    img.src = url;
  });
}

function toBlob(canvas, type, quality) {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

async function render(source, max, quality) {
  const w0 = source.width, h0 = source.height;
  const scale = Math.min(1, max / Math.max(w0, h0));
  const w = Math.max(1, Math.round(w0 * scale)), h = Math.max(1, Math.round(h0 * scale));
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(source, 0, 0, w, h);
  // WebP si le navigateur sait l'encoder, sinon JPEG (Safari ancien).
  let blob = await toBlob(canvas, 'image/webp', quality);
  if (!blob || blob.type !== 'image/webp') blob = await toBlob(canvas, 'image/jpeg', quality);
  return { blob, width: w, height: h };
}

/** @returns {Promise<{blob, thumb, width, height, originalName, originalSize}>} */
export async function processImage(file) {
  if (!file.type.startsWith('image/') && !/\.(jpe?g|png|webp|heic|heif|gif|avif)$/i.test(file.name || '')) {
    throw new Error(`${file.name} n'est pas une image.`);
  }
  const src = await decode(file);
  const full = await render(src, FULL_MAX, 0.85);
  const thumb = await render(src, THUMB_MAX, 0.8);
  if (src.close) src.close();
  return { blob: full.blob, thumb: thumb.blob, width: full.width, height: full.height, originalName: file.name || '', originalSize: file.size };
}
