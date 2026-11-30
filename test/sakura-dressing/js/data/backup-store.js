// Orchestration des sauvegardes / restaurations avec IndexedDB.

import * as db from './db.js';
import { DATA_STORES } from './migrations.js';
import { buildZipBackup, buildJsonBackup, parseBackup, mergeRecords } from '../services/backup.js';
import { itemsToCsv, csvToItems } from '../services/csv.js';
import { emit } from '../core/events.js';

async function collect(withPhotos) {
  const lists = await Promise.all(DATA_STORES.map((s) => db.getAll(s)));
  const photos = withPhotos ? await db.getAll('photos') : [];
  return { ...Object.fromEntries(DATA_STORES.map((s, i) => [s, lists[i]])), photos };
}

const stamp = (d = new Date()) => {
  const z = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${z(d.getMonth() + 1)}${z(d.getDate())}-${z(d.getHours())}${z(d.getMinutes())}`; // heure locale
};

export async function exportZip() {
  const blob = await buildZipBackup(await collect(true));
  return { blob, filename: `sakura-dressing-sauvegarde-${stamp()}.zip` };
}

export async function exportJson() {
  const text = buildJsonBackup(await collect(false));
  return { blob: new Blob([text], { type: 'application/json' }), filename: `sakura-dressing-donnees-${stamp()}.json` };
}

export async function exportCsv() {
  const items = await db.getAll('items');
  return { blob: new Blob([itemsToCsv(items)], { type: 'text/csv;charset=utf-8' }), filename: `sakura-dressing-vetements-${stamp()}.csv` };
}

/** Analyse le fichier sans rien modifier (pour afficher un résumé avant confirmation). */
export const inspectBackup = (file) => parseBackup(file);

/**
 * @param parsed résultat de inspectBackup
 * @param mode 'replace' (efface tout puis restaure) | 'merge' (garde le plus récent)
 */
export async function restoreBackup(parsed, mode = 'merge') {
  const { data } = parsed;
  const stores = [...DATA_STORES, 'photos'];
  let current = null;
  if (mode === 'merge') {
    const cur = await collect(false);
    current = { ...cur, photos: await db.getAll('photos') };
  }
  await db.tx(stores, 'readwrite', (t) => {
    if (mode === 'replace') stores.forEach((s) => t.objectStore(s).clear());
    for (const s of DATA_STORES) {
      const recs = mode === 'merge' ? mergeRecords(current[s], data[s]) : data[s];
      recs.forEach((r) => t.objectStore(s).put(r));
    }
    const existingPhotoIds = new Set((current?.photos || []).map((p) => p.id));
    data.photos.forEach((p) => { if (mode === 'replace' || !existingPhotoIds.has(p.id)) t.objectStore('photos').put(p); });
  });
  emit('data:changed', { store: '*' });
  emit('settings:changed', {});
}

export async function importCsv(file) {
  const { items, errors } = csvToItems(await file.text());
  const existing = new Map((await db.getAll('items')).map((it) => [it.id, it]));
  // Un id existant met à jour la fiche (sans toucher aux photos) ; sinon création.
  const toSave = items.map((it) => {
    const cur = existing.get(it.id);
    return cur ? { ...it, photoIds: cur.photoIds, coverPhotoId: cur.coverPhotoId, createdAt: cur.createdAt } : it;
  });
  await db.putMany('items', toSave);
  emit('data:changed', { store: 'items' });
  return { count: toSave.length, updated: toSave.filter((it) => existing.has(it.id)).length, errors };
}

export async function wipeAll() {
  await db.clearStores([...DATA_STORES, 'photos']);
  emit('data:changed', { store: '*' });
}
