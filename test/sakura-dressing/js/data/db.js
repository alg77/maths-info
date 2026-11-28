// Accès bas niveau à IndexedDB (promesses), avec migrations versionnées.

import { DB_NAME, DB_VERSION, SCHEMA_MIGRATIONS } from './migrations.js';

let dbPromise = null;

const req = (r) => new Promise((resolve, reject) => {
  r.onsuccess = () => resolve(r.result);
  r.onerror = () => reject(r.error);
});

export function openDb() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    if (!('indexedDB' in globalThis)) {
      reject(new Error("IndexedDB n'est pas disponible (navigation privée ?)."));
      return;
    }
    const r = indexedDB.open(DB_NAME, DB_VERSION);
    r.onupgradeneeded = (ev) => {
      const db = r.result;
      for (let v = ev.oldVersion; v < DB_VERSION; v++) SCHEMA_MIGRATIONS[v](db, r.transaction);
    };
    r.onsuccess = () => {
      const db = r.result;
      db.onversionchange = () => { db.close(); location.reload(); };
      resolve(db);
    };
    r.onerror = () => reject(r.error);
    r.onblocked = () => reject(new Error("Base bloquée : ferme les autres onglets de Sakura Dressing."));
  });
  return dbPromise;
}

export async function tx(stores, mode, fn) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const t = db.transaction(stores, mode);
    let result;
    Promise.resolve(fn(t)).then((r) => { result = r; }, (e) => { t.abort(); reject(e); });
    t.oncomplete = () => resolve(result);
    t.onerror = () => reject(t.error);
    t.onabort = () => reject(t.error || new Error('Transaction annulée'));
  });
}

export const getAll = (store) => tx([store], 'readonly', (t) => req(t.objectStore(store).getAll()));
export const get = (store, key) => tx([store], 'readonly', (t) => req(t.objectStore(store).get(key)));
export const getAllByIndex = (store, index, value) =>
  tx([store], 'readonly', (t) => req(t.objectStore(store).index(index).getAll(value)));
export const put = (store, value) => tx([store], 'readwrite', (t) => { t.objectStore(store).put(value); return value; });
export const del = (store, key) => tx([store], 'readwrite', (t) => { t.objectStore(store).delete(key); });
export const count = (store) => tx([store], 'readonly', (t) => req(t.objectStore(store).count()));

export function putMany(store, values) {
  return tx([store], 'readwrite', (t) => {
    const os = t.objectStore(store);
    values.forEach((v) => os.put(v));
    return values.length;
  });
}

export function clearStores(stores) {
  return tx(stores, 'readwrite', (t) => { stores.forEach((s) => t.objectStore(s).clear()); });
}

/** Demande au navigateur de ne pas effacer les données (important sur iOS). */
export async function requestPersistence() {
  if (!navigator.storage?.persist) return null;
  if (await navigator.storage.persisted()) return true;
  return navigator.storage.persist();
}

export async function storageEstimate() {
  if (!navigator.storage?.estimate) return null;
  const { usage, quota } = await navigator.storage.estimate();
  const persisted = navigator.storage.persisted ? await navigator.storage.persisted() : null;
  return { usage, quota, persisted };
}
