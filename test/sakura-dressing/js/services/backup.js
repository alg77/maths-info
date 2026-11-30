// Format de sauvegarde (pur, testable sous Node).
//
// Archive ZIP :
//   manifest.json   { format, formatVersion, app, dbVersion, schemaVersion, exportedAt, counts }
//   data.json       { items, wears, wishlist, settings, photos (métadonnées sans binaire) }
//   photos/<id>.full.<ext>   photo compressée
//   photos/<id>.thumb.<ext>  miniature
//   photos/<id>.cutout.<ext> version détourée (fond transparent), si elle existe
// Export JSON seul = même contenu que data.json + manifest, sans les photos.

import { createZip, readZip, zipText } from './zip.js';
import { migrateRecord, DB_VERSION, DATA_STORES } from '../data/migrations.js';
import { SCHEMA_VERSION } from '../domain/schema.js';

export const BACKUP_FORMAT = 'sakura-dressing-backup';
export const BACKUP_FORMAT_VERSION = 1;

export const EXT = { 'image/webp': 'webp', 'image/jpeg': 'jpg', 'image/png': 'png' };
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
      ...Object.fromEntries(DATA_STORES.filter((s) => s !== 'settings').map((s) => [s, (data[s] || []).length])),
      photos: (data.photos || []).length,
    },
  };
}

const VARIANTS = ['blob', 'thumb', 'cutout'];
const FILE_VARIANT = { blob: 'full', thumb: 'thumb', cutout: 'cutout' };
const photoMeta = ({ blob, thumb, cutout, ...meta }) => ({
  ...meta,
  blobType: blob?.type || null,
  thumbType: thumb?.type || null,
  cutoutType: cutout?.type || null,
});
const pickStores = (data) => Object.fromEntries(DATA_STORES.map((s) => [s, data[s] || []]));

/** data = { items, wears, wishlist, settings, photos: [{...meta, blob, thumb}] } */
export async function buildZipBackup(data) {
  const photos = data.photos || [];
  const json = { ...pickStores(data), photos: photos.map(photoMeta) };
  const files = [
    { name: 'manifest.json', data: JSON.stringify(manifest(data, true), null, 2) },
    { name: 'data.json', data: JSON.stringify(json, null, 1) },
  ];
  for (const p of photos) {
    for (const v of VARIANTS) {
      if (p[v]) files.push({ name: `photos/${p.id}.${FILE_VARIANT[v]}.${EXT[p[v].type] || 'bin'}`, data: p[v] });
    }
  }
  return createZip(files);
}

export function buildJsonBackup(data) {
  const photos = (data.photos || []).map(photoMeta);
  return JSON.stringify({
    manifest: manifest({ ...data, photos }, false),
    data: { ...pickStores(data), photos: [] },
  }, null, 1);
}

function checkManifest(m) {
  if (!m || m.format !== BACKUP_FORMAT) throw new Error("Ce fichier n'est pas une sauvegarde Sakura Dressing.");
  if (m.formatVersion > BACKUP_FORMAT_VERSION) throw new Error('Sauvegarde créée par une version plus récente de l\'application.');
}

function migrateData(d) {
  const out = Object.fromEntries(DATA_STORES.map((s) => [s, (d[s] || []).map((r) => migrateRecord(s, r))]));
  // Ports d'une sauvegarde antérieure au lot 2 : saisis à la main.
  out.wears = out.wears.map((w) => (w.source && w.source !== 'manuel' ? w : { ...w, source: 'manuel', lookId: w.lookId || null }));
  out.photos = d.photos || [];
  return out;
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
  data.photos = data.photos.map(({ blobType, thumbType, cutoutType, ...meta }) => {
    const types = { blob: blobType, thumb: thumbType, cutout: cutoutType };
    const mime = (f, t) => t || MIME[f?.split('.').pop()] || 'application/octet-stream';
    const out = { ...meta };
    for (const v of VARIANTS) {
      const f = findFile(meta.id, FILE_VARIANT[v]);
      if (f) out[v] = new Blob([entries.get(f)], { type: mime(f, types[v]) });
      else if (v !== 'cutout') out[v] = null;
    }
    return out;
  }).filter((p) => p.blob || p.thumb);
  return { manifest: m, data };
}

/** Fusion : conserve la version la plus récente (updatedAt) de chaque enregistrement. */
export function mergeRecords(current, incoming) {
  const keyOf = (r) => r.id ?? r.key ?? r.date;
  const map = new Map(current.map((r) => [keyOf(r), r]));
  for (const r of incoming) {
    const k = keyOf(r);
    const cur = map.get(k);
    if (!cur || !cur.updatedAt || (r.updatedAt && r.updatedAt > cur.updatedAt)) map.set(k, r);
  }
  return [...map.values()];
}
