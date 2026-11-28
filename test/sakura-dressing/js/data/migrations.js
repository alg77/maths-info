// Migrations de la base IndexedDB.
//
// 1) STRUCTURE : SCHEMA_MIGRATIONS[n] fait passer la base de la version n à n+1
//    (création de magasins, d'index…). Elle reçoit (db, tx) pendant onupgradeneeded.
//    Ne JAMAIS modifier une migration publiée : en ajouter une nouvelle.
// 2) DONNÉES : RECORD_MIGRATIONS[store][v] transforme un enregistrement de
//    schemaVersion v vers v+1. Utilisé à l'ouverture d'une ancienne sauvegarde
//    et lors des migrations de structure. Fonctions pures (testées sous Node).

import { SCHEMA_VERSION } from '../domain/schema.js';

export const DB_NAME = 'sakura-dressing';

export const SCHEMA_MIGRATIONS = [
  // v0 -> v1 : MVP
  (db) => {
    const items = db.createObjectStore('items', { keyPath: 'id' });
    items.createIndex('category', 'category');
    items.createIndex('status', 'status');
    items.createIndex('updatedAt', 'updatedAt');

    const photos = db.createObjectStore('photos', { keyPath: 'id' });
    photos.createIndex('ownerId', 'ownerId');

    const wears = db.createObjectStore('wears', { keyPath: 'id' });
    wears.createIndex('itemId', 'itemId');
    wears.createIndex('date', 'date');

    const wishlist = db.createObjectStore('wishlist', { keyPath: 'id' });
    wishlist.createIndex('status', 'status');

    db.createObjectStore('settings', { keyPath: 'key' });
  },
  // Exemple pour la suite (lot 2) :
  // (db) => { const o = db.createObjectStore('outfits', { keyPath: 'id' }); … },
];

export const DB_VERSION = SCHEMA_MIGRATIONS.length;

// Stores sauvegardés dans les exports (les photos sont traitées à part).
export const DATA_STORES = ['items', 'wears', 'wishlist', 'settings'];

export const RECORD_MIGRATIONS = {
  items: [
    // index 0 : schemaVersion 0 (ou absent) -> 1
    (r) => ({ ...r, schemaVersion: 1 }),
  ],
  wishlist: [(r) => ({ ...r, schemaVersion: 1 })],
};

export function migrateRecord(store, record) {
  const steps = RECORD_MIGRATIONS[store];
  if (!steps) return record;
  let r = record;
  let v = Number.isInteger(r.schemaVersion) ? r.schemaVersion : 0;
  if (v > SCHEMA_VERSION) {
    throw new Error(`Données créées par une version plus récente de l'application (format ${v}). Mets l'application à jour.`);
  }
  while (v < SCHEMA_VERSION) {
    r = steps[v](r);
    v += 1;
  }
  return r;
}
