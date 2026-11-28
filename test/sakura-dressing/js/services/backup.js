// Format de sauvegarde (pur, testable sous Node).
//
// Archive ZIP :
//   manifest.json   { format, formatVersion, app, dbVersion, schemaVersion, exportedAt, counts }
//   data.json       { items, wears, wishlist, settings, photos (métadonnées sans binaire) }
//   photos/<id>.full.<ext>   photo compressée
//   photos/<id>.thumb.<ext>  miniature
// Export JSON seul = même contenu que data.json + manifest, sans les photos.

import { createZip, readZip, zipText } from './zip.js';
import { migrateRecord, DB_VERSION } from '../data/migrations.js';
import { SCHEMA_VERSION } from '../domain/schema.js';

export const BACKUP_FORMAT = 'sakura-dressing-backup';
export const BACKUP_FORMAT_VERSION = 1;

const EXT = { 'image/webp': 'webp', 'image/jpeg': 'jpg', 'image/png': 'png' };
const MIME = { webp: 'image/webp', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png' };

export function manifest(data, withPhotos) {
  return {
    format: BACKUP_FORMAT,
    formatVersion: BACKUP_FORMAT_VERSION,
    app: 'Sakura Dressing',
    dbVersion: DB_VERSION,
    schemaVersion: SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    withPhotos,
    counts: {
      items: data.items.length, wears: data.wears.length,
      wishlist: data.wishlist.length, photos: (data.photos || []).length,
    },
  };
}

const photoMeta = ({ blob, thumb, ...meta }) => ({
  ...meta,
  blobType: blob?.type || null,
  thumbType: thumb?.type || null,
});

/** data = { items, wears, wishlist, settings, photos: [{...meta, blob, thumb}] } */
export async function buildZipBackup(data) {
  const photos = data.photos || [];
  const json = { items: data.items, wears: data.wears, wishlist: data.wishlist, settings: data.settings, photos: photos.map(photoMeta) };
  const files = [
    { name: 'manifest.json', data: JSON.stringify(manifest(data, true), null, 2) },
    { name: 'data.json', data: JSON.stringify(json, null, 1) },
  ];
  for (const p of photos) {
    if (p.blob) files.push({ name: `photos/${p.id}.full.${EXT[p.blob.type] || 'bin'}`, data: p.blob });
    if (p.thumb) files.push({ name: `photos/${p.id}.thumb.${EXT[p.thumb.type] || 'bin'}`, data: p.thumb });
  }
  return createZip(files);
}

export function buildJsonBackup(data) {
  const photos = (data.photos || []).map(photoMeta);
  return JSON.stringify({
    manifest: manifest({ ...data, photos }, false),
    data: { items: data.items, wears: data.wears, wishlist: data.wishlist, settings: data.settings, photos: [] },
  }, null, 1);
}

function checkManifest(m) {
  if (!m || m.format !== BACKUP_FORMAT) throw new Error("Ce fichier n'est pas une sauvegarde Sakura Dressing.");
  if (m.formatVersion > BACKUP_FORMAT_VERSION) throw new Error('Sauvegarde créée par une version plus récente de l\'application.');
}

function migrateData(d) {
  return {
    items: (d.items || []).map((r) => migrateRecord('items', r)),
    wears: d.wears || [],
    wishlist: (d.wishlist || []).map((r) => migrateRecord('wishlist', r)),
    settings: d.settings || [],
    photos: d.photos || [],
  };
}

/** Lit une sauvegarde ZIP ou JSON. Renvoie { manifest, data } où data.photos contient les Blobs. */
export async function parseBackup(file) {
  const name = (file.name || '').toLowerCase();
  const head = new Uint8Array(await file.slice(0, 2).arrayBuffer());
  const isZip = head[0] === 0x50 && head[1] === 0x4b; // « PK »
  if (!isZip) {
    if (name && !name.endsWith('.json')) throw new Error('Format de fichier non reconnu (ZIP ou JSON attendu).');
    let parsed;
    try { parsed = JSON.parse(await file.text()); } catch { throw new Error('JSON illisible.'); }
    checkManifest(parsed.manifest);
    return { manifest: parsed.manifest, data: migrateData(parsed.data || {}) };
  }
  const entries = await readZip(file);
  if (!entries.has('manifest.json') || !entries.has('data.json')) throw new Error('Archive incomplète (manifest.json ou data.json manquant).');
  const m = JSON.parse(zipText(entries.get('manifest.json')));
  checkManifest(m);
  const data = migrateData(JSON.parse(zipText(entries.get('data.json'))));
  const byName = new Map([...entries.keys()].map((k) => [k, k]));
  const findFile = (id, variant) => [...byName.keys()].find((k) => k.startsWith(`photos/${id}.${variant}.`));
  data.photos = data.photos.map(({ blobType, thumbType, ...meta }) => {
    const full = findFile(meta.id, 'full');
    const th = findFile(meta.id, 'thumb');
    const mime = (f, t) => t || MIME[f?.split('.').pop()] || 'application/octet-stream';
    return {
      ...meta,
      blob: full ? new Blob([entries.get(full)], { type: mime(full, blobType) }) : null,
      thumb: th ? new Blob([entries.get(th)], { type: mime(th, thumbType) }) : null,
    };
  }).filter((p) => p.blob || p.thumb);
  return { manifest: m, data };
}

/** Fusion : conserve la version la plus récente (updatedAt) de chaque enregistrement. */
export function mergeRecords(current, incoming) {
  const map = new Map(current.map((r) => [r.id ?? r.key, r]));
  for (const r of incoming) {
    const k = r.id ?? r.key;
    const cur = map.get(k);
    if (!cur || !cur.updatedAt || (r.updatedAt && r.updatedAt > cur.updatedAt)) map.set(k, r);
  }
  return [...map.values()];
}
