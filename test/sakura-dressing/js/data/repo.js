// Dépôts : seule porte d'entrée de l'interface vers les données.

import * as db from './db.js';
import { normalizeItem, validateItem, newId, nowIso, todayIso } from '../domain/item.js';
import { normalizeWish, validateWish, wishToItem } from '../domain/wish.js';
import { emit } from '../core/events.js';

const reqP = (r) => new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });

export class ValidationError extends Error {
  constructor(errors) { super(errors.join('\n')); this.errors = errors; }
}

/* ---------- Vêtements ---------- */
export const items = {
  list: () => db.getAll('items'),
  get: (id) => db.get('items', id),
  async save(input) {
    const item = normalizeItem({ ...input, updatedAt: undefined });
    item.updatedAt = nowIso();
    const errors = validateItem(item);
    if (errors.length) throw new ValidationError(errors);
    await db.put('items', item);
    emit('data:changed', { store: 'items', id: item.id });
    return item;
  },
  async patch(id, changes) {
    const cur = await db.get('items', id);
    if (!cur) throw new Error('Vêtement introuvable');
    return items.save({ ...cur, ...changes });
  },
  /** Supprime le vêtement, ses photos et son historique de port. */
  async remove(id) {
    await db.tx(['items', 'photos', 'wears'], 'readwrite', async (t) => {
      t.objectStore('items').delete(id);
      const photoKeys = await reqP(t.objectStore('photos').index('ownerId').getAllKeys(id));
      photoKeys.forEach((k) => t.objectStore('photos').delete(k));
      const wearKeys = await reqP(t.objectStore('wears').index('itemId').getAllKeys(id));
      wearKeys.forEach((k) => t.objectStore('wears').delete(k));
    });
    emit('data:changed', { store: 'items', id });
  },
};

/* ---------- Photos (Blobs dans IndexedDB, jamais dans localStorage) ---------- */
export const photos = {
  get: (id) => db.get('photos', id),
  forOwner: (ownerId) => db.getAllByIndex('photos', 'ownerId', ownerId),
  all: () => db.getAll('photos'),
  /** @param p {ownerType, ownerId, kind, blob, thumb, width, height, originalName} */
  async add(p) {
    const photo = { id: newId(), createdAt: nowIso(), kind: 'perso', ...p };
    await db.put('photos', photo);
    return photo;
  },
  async setKind(id, kind) {
    const p = await db.get('photos', id);
    if (p) await db.put('photos', { ...p, kind });
  },
  remove: (id) => db.del('photos', id),
};

/* ---------- Ports ---------- */
export const wears = {
  list: () => db.getAll('wears'),
  forItem: (itemId) => db.getAllByIndex('wears', 'itemId', itemId),
  /** Un seul port par vêtement et par jour. Renvoie false si déjà enregistré. */
  async add(itemId, date = todayIso(), source = 'manuel') {
    const existing = await wears.forItem(itemId);
    if (existing.some((w) => w.date === date)) return false;
    await db.put('wears', { id: newId(), itemId, date, source, outfitId: null, createdAt: nowIso() });
    emit('data:changed', { store: 'wears', id: itemId });
    return true;
  },
  async remove(id) {
    await db.del('wears', id);
    emit('data:changed', { store: 'wears' });
  },
};

/* ---------- Wishlist ---------- */
export const wishlist = {
  list: () => db.getAll('wishlist'),
  get: (id) => db.get('wishlist', id),
  async save(input) {
    const w = normalizeWish({ ...input, updatedAt: undefined });
    w.updatedAt = nowIso();
    const errors = validateWish(w);
    if (errors.length) throw new ValidationError(errors);
    await db.put('wishlist', w);
    emit('data:changed', { store: 'wishlist', id: w.id });
    return w;
  },
  async remove(id) {
    await db.tx(['wishlist', 'photos'], 'readwrite', async (t) => {
      t.objectStore('wishlist').delete(id);
      const keys = await reqP(t.objectStore('photos').index('ownerId').getAllKeys(id));
      keys.forEach((k) => t.objectStore('photos').delete(k));
    });
    emit('data:changed', { store: 'wishlist', id });
  },
  /** Envie achetée : crée le vêtement, lui transfère les photos, marque l'envie « achetée ». */
  async convertToItem(id, { pricePaid = null, purchaseDate = todayIso() } = {}) {
    const w = await db.get('wishlist', id);
    if (!w) throw new Error('Article introuvable');
    const item = wishToItem(w, { pricePaid, purchaseDate });
    item.photoIds = [...w.photoIds];
    item.coverPhotoId = w.photoIds[0] || null;
    await db.tx(['items', 'wishlist', 'photos'], 'readwrite', async (t) => {
      t.objectStore('items').put(item);
      for (const pid of w.photoIds) {
        const p = await reqP(t.objectStore('photos').get(pid));
        if (p) t.objectStore('photos').put({ ...p, ownerType: 'item', ownerId: item.id });
      }
      t.objectStore('wishlist').put({ ...w, status: 'achete', convertedItemId: item.id, photoIds: [], updatedAt: nowIso() });
    });
    emit('data:changed', { store: 'items', id: item.id });
    return item;
  },
};

/* ---------- Réglages ---------- */
export const settings = {
  async get(key, fallback = null) {
    const r = await db.get('settings', key);
    return r ? r.value : fallback;
  },
  async set(key, value) {
    await db.put('settings', { key, value });
    emit('settings:changed', { key, value });
  },
};
