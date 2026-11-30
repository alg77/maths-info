// Dépôts : seule porte d'entrée de l'interface vers les données.

import * as db from './db.js';
import { normalizeItem, validateItem, newId, nowIso, todayIso } from '../domain/item.js';
import { normalizeWish, validateWish, wishToItem } from '../domain/wish.js';
import { normalizeOutfit } from '../domain/outfit.js';
import { normalizeLook, validateLook, syncDateWears } from '../domain/look.js';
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
  /** Supprime le vêtement, ses photos et son historique de port (il reste visible sur les photos des looks). */
  async remove(id) {
    await db.tx(['items', 'photos', 'wears', 'looks'], 'readwrite', async (t) => {
      const looksAll = await reqP(t.objectStore('looks').getAll());
      looksAll.filter((l) => l.itemIds.includes(id)).forEach((l) => t.objectStore('looks').put({ ...l, itemIds: l.itemIds.filter((x) => x !== id) }));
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
  /** Version détourée (PNG/WebP transparent) ; null pour la retirer. L'original est conservé. */
  async setCutout(id, cutout) {
    const p = await db.get('photos', id);
    if (!p) throw new Error('Photo introuvable');
    const next = { ...p };
    if (cutout) next.cutout = cutout; else delete next.cutout;
    await db.put('photos', next);
    emit('data:changed', { store: 'photos', id });
  },
  removeForOwner: async (ownerId) => {
    const list = await db.getAllByIndex('photos', 'ownerId', ownerId);
    for (const p of list) await db.del('photos', p.id);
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
    await db.put('wears', { id: newId(), itemId, date, source, lookId: null, createdAt: nowIso() });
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

/* ---------- Tenues ---------- */
export const outfits = {
  list: () => db.getAll('outfits'),
  get: (id) => db.get('outfits', id),
  async save(input) {
    const o = normalizeOutfit({ ...input, updatedAt: undefined });
    o.updatedAt = nowIso();
    await db.put('outfits', o);
    emit('data:changed', { store: 'outfits', id: o.id });
    return o;
  },
  async remove(id) {
    await db.tx(['outfits', 'photos', 'looks', 'days'], 'readwrite', async (t) => {
      t.objectStore('outfits').delete(id);
      const keys = await reqP(t.objectStore('photos').index('ownerId').getAllKeys(id));
      keys.forEach((k) => t.objectStore('photos').delete(k));
      // Les looks gardent leurs pièces et photos ; seul le lien vers la tenue disparaît.
      const ls = await reqP(t.objectStore('looks').index('outfitId').getAll(id));
      ls.forEach((l) => t.objectStore('looks').put({ ...l, outfitId: null }));
      const days = await reqP(t.objectStore('days').getAll());
      days.filter((d) => d.plannedOutfitId === id).forEach((d) => t.objectStore('days').put({ ...d, plannedOutfitId: null }));
    });
    emit('data:changed', { store: 'outfits', id });
  },
};

/* ---------- Looks (OOTD) ---------- */
async function syncWearsForDates(t, dates) {
  for (const date of new Set(dates.filter(Boolean))) {
    const looksOn = await reqP(t.objectStore('looks').index('date').getAll(date));
    const wearsOn = await reqP(t.objectStore('wears').index('date').getAll(date));
    const { add, remove } = syncDateWears(looksOn, wearsOn);
    remove.forEach((id) => t.objectStore('wears').delete(id));
    add.forEach((itemId) => {
      const lk = looksOn.find((l) => l.itemIds.includes(itemId));
      t.objectStore('wears').put({ id: newId(), itemId, date, source: 'look', lookId: lk?.id || null, createdAt: nowIso() });
    });
  }
}

export const looks = {
  list: () => db.getAll('looks'),
  get: (id) => db.get('looks', id),
  forDate: (date) => db.getAllByIndex('looks', 'date', date),
  /** Enregistre le look et met à jour les ports du jour (et de l'ancienne date si elle a changé). */
  async save(input) {
    const l = normalizeLook({ ...input, updatedAt: undefined });
    l.updatedAt = nowIso();
    const errors = validateLook(l);
    if (errors.length) throw new ValidationError(errors);
    await db.tx(['looks', 'wears'], 'readwrite', async (t) => {
      const prev = await reqP(t.objectStore('looks').get(l.id));
      t.objectStore('looks').put(l);
      await syncWearsForDates(t, [l.date, prev?.date]);
    });
    emit('data:changed', { store: 'looks', id: l.id });
    return l;
  },
  async remove(id) {
    await db.tx(['looks', 'wears', 'photos'], 'readwrite', async (t) => {
      const prev = await reqP(t.objectStore('looks').get(id));
      t.objectStore('looks').delete(id);
      const keys = await reqP(t.objectStore('photos').index('ownerId').getAllKeys(id));
      keys.forEach((k) => t.objectStore('photos').delete(k));
      if (prev) await syncWearsForDates(t, [prev.date]);
    });
    emit('data:changed', { store: 'looks', id });
  },
};

/* ---------- Journées du calendrier ---------- */
export const days = {
  get: (date) => db.get('days', date),
  list: () => db.getAll('days'),
  async patch(date, changes) {
    const cur = (await db.get('days', date)) || { date, plannedOutfitId: null, notes: '', events: '' };
    const next = { ...cur, ...changes, date, updatedAt: nowIso() };
    await db.put('days', next);
    emit('data:changed', { store: 'days', id: date });
    return next;
  },
};
