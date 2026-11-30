// Tenues (planches sur mannequin ou flat lay). Module pur.
// Repère de la planche : 600 × 900 unités (proportions 2:3), origine en haut à gauche.

import { SCHEMA_VERSION, CATEGORY_BY_KEY, COLOR_BY_KEY, LAYERS } from './schema.js';
import { newId, nowIso } from './item.js';

export const BOARD_W = 600;
export const BOARD_H = 900;

const LAYER_Z = Object.fromEntries([
  'collants', 'chaussettes', 'chaussures', 'bas', 'robe', 'base', 'haut', 'maille', 'manteau', 'echarpe', 'sac', 'accessoire',
].map((k, i) => [k, (i + 1) * 10]));

export const layerOf = (category) => CATEGORY_BY_KEY[category]?.layer || 'accessoire';
export const LAYER_LABEL = Object.fromEntries(LAYERS.map((l) => [l.key, l.label]));

/** Zone d'accueil d'une pièce sur le mannequin, selon sa catégorie. */
const ZONES = {
  base: { x: 222, y: 205, w: 156, h: 230 },
  haut: { x: 205, y: 200, w: 190, h: 250 },
  maille: { x: 195, y: 198, w: 210, h: 265 },
  robe: { x: 210, y: 200, w: 180, h: 420 },
  manteau: { x: 175, y: 190, w: 250, h: 470 },
  collants: { x: 238, y: 430, w: 124, h: 400 },
  chaussettes: { x: 248, y: 730, w: 104, h: 100 },
  echarpe: { x: 240, y: 175, w: 120, h: 170 },
  sac: { x: 120, y: 400, w: 120, h: 140 },
  accessoire: { x: 330, y: 40, w: 90, h: 90 },
};
const CATEGORY_ZONES = {
  jupes: { x: 220, y: 345, w: 160, h: 230 },
  pantalons: { x: 232, y: 345, w: 136, h: 470 },
  jeans: { x: 232, y: 345, w: 136, h: 470 },
  bottes: { x: 240, y: 600, w: 120, h: 235 },
  chaussures: { x: 240, y: 775, w: 120, h: 70 },
  bijoux: { x: 270, y: 185, w: 60, h: 60 },
};

/** Rectangle par défaut : la photo est inscrite (sans déformation) dans la zone, centrée. */
export function defaultRect(category, aspect = 0.8, mode = 'mannequin') {
  let z = CATEGORY_ZONES[category] || ZONES[layerOf(category)] || ZONES.accessoire;
  if (mode === 'flatlay') z = { x: 150, y: 250, w: 300, h: 360 };
  const a = aspect > 0 ? aspect : 0.8; // largeur / hauteur
  let w = z.w, h = z.w / a;
  if (h > z.h) { h = z.h; w = h * a; }
  return { x: Math.round(z.x + (z.w - w) / 2), y: Math.round(z.y + (z.h - h) / 2), w: Math.round(w), h: Math.round(h) };
}

export const zForCategory = (category) => LAYER_Z[layerOf(category)] ?? 100;

const num = (v, d) => (Number.isFinite(Number(v)) ? Number(v) : d);

export function normalizePiece(p = {}) {
  return {
    id: p.id || newId(),
    itemId: p.itemId || null,
    label: String(p.label || '').trim(),
    photoId: p.photoId || null,
    x: num(p.x, 200), y: num(p.y, 300), w: Math.max(10, num(p.w, 200)), h: Math.max(10, num(p.h, 250)),
    rot: num(p.rot, 0), flip: Boolean(p.flip), z: num(p.z, 50),
  };
}

export function normalizeOutfit(o = {}) {
  const now = nowIso();
  return {
    id: o.id || newId(),
    schemaVersion: SCHEMA_VERSION,
    name: String(o.name || '').trim(),
    nameAuto: o.nameAuto === undefined ? !o.name : Boolean(o.nameAuto), // nom proposé automatiquement, tant que tu ne l'as pas modifié
    mode: o.mode === 'flatlay' ? 'flatlay' : 'mannequin',
    background: o.background || null,
    pieces: (o.pieces || []).map(normalizePiece),
    favorite: Boolean(o.favorite),
    tags: Array.isArray(o.tags) ? o.tags.filter(Boolean) : [],
    notes: String(o.notes || ''),
    parentId: o.parentId || null,
    previewPhotoId: o.previewPhotoId || null,
    createdAt: o.createdAt || now,
    updatedAt: o.updatedAt || now,
  };
}

export const itemIdsOf = (outfit) => [...new Set(outfit.pieces.map((p) => p.itemId).filter(Boolean))];
export const sortedPieces = (outfit) => [...outfit.pieces].sort((a, b) => a.z - b.z);

/** Ordre des calques : renvoie de nouvelles valeurs z (entiers consécutifs). */
export function reorder(pieces, pieceId, direction) {
  const arr = [...pieces].sort((a, b) => a.z - b.z);
  const i = arr.findIndex((p) => p.id === pieceId);
  if (i < 0) return pieces;
  const [p] = arr.splice(i, 1);
  const j = direction === 'front' ? arr.length : direction === 'back' ? 0
    : direction === 'up' ? Math.min(arr.length, i + 1) : Math.max(0, i - 1);
  arr.splice(j, 0, p);
  return arr.map((q, k) => ({ ...q, z: (k + 1) * 10 }));
}

/** Copie indépendante (nouveaux identifiants), pour dupliquer ou créer une variante. */
export function duplicateOutfit(o, { variant = false } = {}) {
  return normalizeOutfit({
    ...o, id: undefined, previewPhotoId: null, favorite: false,
    name: variant ? `${o.name || 'Tenue'} (variante)` : `${o.name || 'Tenue'} (copie)`,
    nameAuto: false,
    parentId: variant ? o.id : null,
    pieces: o.pieces.map((p) => ({ ...p, id: undefined })),
    createdAt: undefined, updatedAt: undefined,
  });
}

/** Nom proposé à partir des pièces principales (ex. « Othello + Jupe tartan »). */
export function autoName(items) {
  const order = ['robe', 'maille', 'haut', 'bas', 'manteau'];
  const main = [...items].sort((a, b) => order.indexOf(layerOf(a.category)) - order.indexOf(layerOf(b.category)))
    .filter((it) => order.includes(layerOf(it.category)));
  const picked = (main.length ? main : items).slice(0, 2).map((it) => it.name);
  return picked.join(' + ') || 'Nouvelle tenue';
}

const NEUTRALS = new Set(['ecru', 'blanc', 'beige', 'camel', 'chocolat', 'taupe', 'noir', 'gris', 'dore', 'argente']);
const ACCESSORY_CATEGORIES = new Set(['echarpes', 'sacs', 'bijoux', 'accessoires', 'chaussures', 'bottes', 'collants', 'chaussettes']);

/**
 * Accessoires suggérés par simple accord de couleurs (pas encore le moteur du lot 3).
 * Renvoie [{ item, score, reason }] trié.
 */
export function suggestAccessories(outfitItems, candidates) {
  const colors = new Set(outfitItems.flatMap((it) => [...(it.colors?.primary || []), ...(it.colors?.secondary || [])]));
  const inOutfit = new Set(outfitItems.map((it) => it.id));
  return candidates
    .filter((c) => ACCESSORY_CATEGORIES.has(c.category) && !inOutfit.has(c.id))
    .map((c) => {
      const cc = [...(c.colors?.primary || []), ...(c.colors?.secondary || [])];
      const shared = cc.filter((k) => colors.has(k));
      const neutral = cc.filter((k) => NEUTRALS.has(k) && !colors.has(k));
      let score = shared.length * 2 + neutral.length;
      let reason = '';
      if (shared.length) reason = `Reprend le ${shared.map((k) => COLOR_BY_KEY[k].label.toLowerCase()).join(' et le ')} de la tenue`;
      else if (neutral.length) reason = `Couleur neutre (${COLOR_BY_KEY[neutral[0]].label.toLowerCase()})`;
      else if (!cc.length) { reason = 'Couleur non renseignée'; score = -1; }
      else reason = 'Contraste de couleur';
      return { item: c, score, reason };
    })
    .sort((a, b) => b.score - a.score || a.item.name.localeCompare(b.item.name, 'fr'));
}
