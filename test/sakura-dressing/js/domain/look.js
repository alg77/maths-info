// Looks (OOTD) : une tenue réellement portée un jour donné, avec ses photos.
// Plusieurs photos d'un même look ne comptent jamais comme plusieurs ports. Module pur.

import { SCHEMA_VERSION, COLOR_BY_KEY } from './schema.js';
import { newId, nowIso, todayIso } from './item.js';

const level = (v, min, max) => {
  if (v === null || v === undefined || v === '') return null;
  const n = Math.round(Number(v));
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : null;
};

export function normalizeLook(l = {}) {
  const now = nowIso();
  return {
    id: l.id || newId(),
    schemaVersion: SCHEMA_VERSION,
    date: /^\d{4}-\d{2}-\d{2}$/.test(l.date || '') ? l.date : todayIso(),
    outfitId: l.outfitId || null,
    itemIds: [...new Set((l.itemIds || []).filter(Boolean))],
    extras: (l.extras || []).map((s) => String(s).trim()).filter(Boolean),
    photoIds: (l.photoIds || []).filter(Boolean),
    coverPhotoId: l.coverPhotoId || null,
    rating: level(l.rating, 1, 5),
    favorite: Boolean(l.favorite),
    comment: String(l.comment || ''),
    comfortOut: level(l.comfortOut, -2, 2),
    comfortIn: level(l.comfortIn, -2, 2),
    weather: l.weather || null,
    tags: Array.isArray(l.tags) ? l.tags.filter(Boolean) : [],
    createdAt: l.createdAt || now,
    updatedAt: l.updatedAt || now,
  };
}

export function validateLook(l) {
  const errors = [];
  if (!l.itemIds.length && !l.extras.length && !l.photoIds.length && !l.outfitId) {
    errors.push('Ajoute au moins une photo, une pièce ou une tenue.');
  }
  return errors;
}

export function seasonOf(date) {
  const m = Number(String(date).slice(5, 7));
  if (m === 12 || m <= 2) return 'hiver';
  if (m <= 5) return 'printemps';
  if (m <= 8) return 'ete';
  return 'automne';
}

/**
 * Synchronise les ports d'une date avec les looks de cette date.
 * - un port « look » par vêtement présent dans au moins un look du jour ;
 * - les ports saisis à la main ne sont jamais touchés et évitent les doublons.
 * @returns {{ add: string[] (itemIds), remove: string[] (wearIds) }}
 */
export function syncDateWears(looksOnDate, wearsOnDate) {
  const wanted = new Set(looksOnDate.flatMap((l) => l.itemIds));
  const manual = new Set(wearsOnDate.filter((w) => w.source !== 'look').map((w) => w.itemId));
  const lookWears = wearsOnDate.filter((w) => w.source === 'look');
  const remove = [];
  const kept = new Set();
  for (const w of lookWears) {
    if (!wanted.has(w.itemId) || manual.has(w.itemId) || kept.has(w.itemId)) remove.push(w.id);
    else kept.add(w.itemId);
  }
  const add = [...wanted].filter((id) => !manual.has(id) && !kept.has(id));
  return { add, remove };
}

/** Couleurs dominantes d'un look, d'après ses pièces. */
export function lookColors(look, itemsById) {
  const counts = new Map();
  for (const id of look.itemIds) {
    const it = itemsById.get(id);
    (it?.colors?.primary || []).forEach((k) => counts.set(k, (counts.get(k) || 0) + 1));
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([k]) => k).filter((k) => COLOR_BY_KEY[k]);
}
