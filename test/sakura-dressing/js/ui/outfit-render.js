// Rendu d'une tenue en image (aperçu enregistré et export PNG).

import { photos as photoRepo } from '../data/repo.js';
import { BOARD_W, BOARD_H, sortedPieces } from '../domain/outfit.js';
import { COLOR_BY_KEY } from '../domain/schema.js';
import { mannequinSvg, svgDataUrl } from './mannequin.js';

export const FLATLAY_BG = '#EFE6DA';
export const MANNEQUIN_BG = '#F8F4ED';

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Image non chargée'));
    img.src = src;
  });
}

async function blobImage(blob) {
  if ('createImageBitmap' in globalThis) return createImageBitmap(blob);
  const url = URL.createObjectURL(blob);
  try { return await loadImage(url); } finally { setTimeout(() => URL.revokeObjectURL(url), 1000); }
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

/**
 * @param outfit tenue normalisée
 * @param opts { width, mannequin (réglages), itemsById, title }
 * @returns {Promise<Blob>} PNG
 */
export async function renderOutfit(outfit, { width = 1200, mannequin = {}, itemsById = new Map(), caption = '' } = {}) {
  const k = width / BOARD_W;
  const capH = caption ? Math.round(70 * k) : 0;
  const canvas = document.createElement('canvas');
  canvas.width = width; canvas.height = Math.round(BOARD_H * k) + capH;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = outfit.mode === 'flatlay' ? (outfit.background || FLATLAY_BG) : MANNEQUIN_BG;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  if (outfit.mode === 'mannequin') {
    const img = await loadImage(svgDataUrl(mannequinSvg(mannequin)));
    ctx.drawImage(img, 0, 0, BOARD_W * k, BOARD_H * k);
  }
  for (const p of sortedPieces(outfit)) {
    ctx.save();
    ctx.translate((p.x + p.w / 2) * k, (p.y + p.h / 2) * k);
    ctx.rotate((p.rot * Math.PI) / 180);
    if (p.flip) ctx.scale(-1, 1);
    const w = p.w * k, hh = p.h * k;
    let drawn = false;
    if (p.photoId) {
      const rec = await photoRepo.get(p.photoId);
      const blob = rec && (rec.cutout || rec.blob || rec.thumb);
      if (blob) {
        try { ctx.drawImage(await blobImage(blob), -w / 2, -hh / 2, w, hh); drawn = true; } catch { /* repli ci-dessous */ }
      }
    }
    if (!drawn) {
      const it = p.itemId ? itemsById.get(p.itemId) : null;
      const col = COLOR_BY_KEY[it?.colors?.primary?.[0]]?.hex || '#D9C7B4';
      ctx.fillStyle = col; ctx.globalAlpha = 0.9;
      roundRect(ctx, -w / 2, -hh / 2, w, hh, 14 * k); ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#3B2B26';
      ctx.font = `${Math.round(18 * k)}px Georgia, serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText((p.label || it?.name || '').slice(0, 24), 0, 0, w - 10);
    }
    ctx.restore();
  }
  if (caption) {
    ctx.fillStyle = '#783B4C';
    ctx.font = `600 ${Math.round(30 * k)}px Georgia, serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(caption, canvas.width / 2, BOARD_H * k + capH / 2, canvas.width - 40);
  }
  return new Promise((r) => canvas.toBlob(r, 'image/png'));
}
