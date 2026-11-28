// Articles de la wishlist (envies d'achat, hors dressing). Module pur.

import { CATEGORY_BY_KEY, PRIORITY_BY_KEY, WISH_STATUS_BY_KEY, SCHEMA_VERSION } from './schema.js';
import { newId, nowIso, toNumberOrNull, normalizeComposition, normalizeItem } from './item.js';

const str = (v) => (v === undefined || v === null ? '' : String(v).trim());

export function normalizeWish(input = {}) {
  const now = nowIso();
  return {
    id: str(input.id) || newId(),
    schemaVersion: SCHEMA_VERSION,
    name: str(input.name),
    brand: str(input.brand),
    category: CATEGORY_BY_KEY[input.category] ? input.category : null,
    size: str(input.size),
    colorName: str(input.colorName),
    composition: normalizeComposition(input.composition),
    price: toNumberOrNull(input.price),
    url: str(input.url),
    priority: PRIORITY_BY_KEY[input.priority] ? input.priority : null,
    availability: str(input.availability),
    reason: str(input.reason),
    alternatives: str(input.alternatives),
    notes: str(input.notes),
    status: WISH_STATUS_BY_KEY[input.status] ? input.status : 'envie',
    photoIds: Array.isArray(input.photoIds) ? input.photoIds.filter(Boolean) : [],
    tags: Array.isArray(input.tags) ? input.tags.filter(Boolean) : [],
    addedAt: input.addedAt || now.slice(0, 10),
    convertedItemId: input.convertedItemId || null,
    createdAt: input.createdAt || now,
    updatedAt: input.updatedAt || now,
  };
}

export function validateWish(w) {
  const errors = [];
  if (!w.name) errors.push('Le nom est obligatoire.');
  if (w.price !== null && w.price < 0) errors.push('Le prix ne peut pas être négatif.');
  if (w.url && !/^https?:\/\//i.test(w.url)) errors.push('Le lien doit commencer par http:// ou https://.');
  return errors;
}

/** Crée le vêtement du dressing correspondant à une envie achetée. */
export function wishToItem(w, { pricePaid = null, purchaseDate = null } = {}) {
  return normalizeItem({
    name: w.name, brand: w.brand, category: w.category, size: w.size,
    colorName: w.colorName, composition: w.composition,
    priceInitial: w.price, pricePaid, purchaseDate, productUrl: w.url,
    notes: w.reason ? `Raison de l'achat : ${w.reason}` : '',
    wearHistoryComplete: true, // vêtement neuf : tous ses ports seront saisis dans l'appli
    // Un achat réel ne doit pas être supprimé avec les données d'exemple.
    tags: (w.tags || []).filter((t) => t !== 'démo'),
  }, { keepTimestamps: false });
}
