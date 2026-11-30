// Export / import du dressing en ZIP lisible (photos nommées), avec IndexedDB.

import * as db from './db.js';
import { items as itemRepo, photos as photoRepo } from './repo.js';
import { buildDressingZip, parseDressingZip } from '../services/dressing-export.js';
import { processImage } from '../services/images.js';
import { normalizeItem } from '../domain/item.js';
import { CATEGORY_BY_KEY } from '../domain/schema.js';
import { emit } from '../core/events.js';

const stamp = (d = new Date()) => `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;

export async function exportDressing() {
  const [items, photos] = await Promise.all([db.getAll('items'), db.getAll('photos')]);
  const blob = await buildDressingZip(items, new Map(photos.map((p) => [p.id, p])));
  return { blob, filename: `sakura-dressing-vetements-${stamp()}.zip` };
}

/** Nom lisible quand le fichier ne suit pas la convention. */
export function fallbackName(parsed, fileName) {
  if (parsed?.name) return parsed.name;
  const cat = parsed?.category ? CATEGORY_BY_KEY[parsed.category].label.replace(/s$/, '') : '';
  const label = [cat, parsed?.colorName].filter(Boolean).join(' ');
  return label || `À nommer — ${String(fileName).replace(/\.[^.]+$/, '')}`;
}

async function storePhoto(itemId, f) {
  const file = new File([f.bytes], f.name, { type: f.type });
  const processed = await processImage(file);
  const extra = f.cutout ? { cutout: new Blob([f.cutout.bytes], { type: f.cutout.type }) } : {};
  return photoRepo.add({ ownerType: 'item', ownerId: itemId, kind: f.kind || 'perso', ...processed, ...extra });
}

/**
 * @param onProgress (fait, total)
 * @returns {{ created, updated, photos, errors }}
 */
export async function importDressing(file, onProgress = () => {}) {
  const { rows, errors } = await parseDressingZip(file);
  const existing = new Map((await db.getAll('items')).map((it) => [it.id, it]));
  let created = 0, updated = 0, photos = 0;
  for (const [i, row] of rows.entries()) {
    try {
      let item;
      if (row.fromFileName) {
        item = normalizeItem({ ...(row.item || {}), name: fallbackName(row.item, row.photos[0].name), tags: row.item ? [] : ['import'] });
      } else {
        const cur = existing.get(row.item.id);
        item = cur ? { ...row.item, photoIds: cur.photoIds, coverPhotoId: cur.coverPhotoId, createdAt: cur.createdAt } : row.item;
        if (cur) updated++;
      }
      const isNew = !existing.has(item.id);
      // Les photos ne sont ajoutées qu'aux fiches qui n'en ont pas (pas de doublons à la réimportation).
      if (!item.photoIds?.length) {
        const ids = [];
        for (const f of row.photos) {
          try { ids.push((await storePhoto(item.id, f)).id); photos++; } catch (e) { errors.push(`${f.name} : ${e.message}`); }
        }
        item = { ...item, photoIds: ids, coverPhotoId: ids[0] || null };
      }
      await itemRepo.save(item);
      if (isNew) { created++; existing.set(item.id, item); }
    } catch (e) { errors.push(e.message); }
    onProgress(i + 1, rows.length);
  }
  emit('data:changed', { store: 'items' });
  return { created, updated, photos, errors };
}
