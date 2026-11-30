// Actions réutilisées par plusieurs écrans.

import { h } from '../core/dom.js';
import { processImage } from '../services/images.js';
import { items as itemRepo, photos as photoRepo } from '../data/repo.js';
import { normalizeItem } from '../domain/item.js';
import { parseFileName } from '../domain/naming.js';
import { fallbackName, importDressing, exportDressing } from '../data/dressing-io.js';
import { saveBlob } from './components/ui.js';
import { fmtBytes } from '../core/dom.js';
import { pickFiles, sheet, toast, toastError } from './components/ui.js';

/** Import de plusieurs photos : une fiche « à compléter » par image. */
export async function bulkImportPhotos() {
  const files = await pickFiles({ accept: 'image/*', multiple: true });
  if (!files.length) return 0;
  const bar = h('i', { style: { width: '0%' } });
  const label = h('p.small.muted', `0 / ${files.length}`);
  let closeSheet;
  const done = sheet((close) => { closeSheet = close; return [h('h2', 'Import des photos'), h('p', 'Compression et création des miniatures, sur ton appareil…'), h('div.progress', bar), label]; });
  let ok = 0;
  const errors = [];
  for (const [i, f] of files.entries()) {
    try {
      const p = await processImage(f);
      // Nom de fichier « marque_type_modèle_couleur » : la fiche est pré-remplie.
      const parsed = parseFileName(f.name);
      const item = normalizeItem({ ...(parsed || {}), name: fallbackName(parsed, f.name), tags: parsed ? [] : ['import'] });
      const photo = await photoRepo.add({ ownerType: 'item', ownerId: item.id, kind: 'perso', ...p });
      await itemRepo.save({ ...item, photoIds: [photo.id], coverPhotoId: photo.id });
      ok++;
    } catch (e) { errors.push(`${f.name} : ${e.message}`); }
    bar.style.width = `${Math.round(((i + 1) / files.length) * 100)}%`;
    label.textContent = `${i + 1} / ${files.length}`;
  }
  closeSheet();
  await done;
  if (errors.length) toastError(new Error(`${errors.length} image(s) non importée(s) :\n${errors.slice(0, 3).join('\n')}`));
  if (ok) toast(`${ok} fiche(s) créée(s). Complète-les via le filtre « À compléter ».`);
  return ok;
}

/** Export ZIP lisible : vetements.csv + photos nommées. */
export async function exportDressingAction() {
  try {
    const { blob, filename } = await exportDressing();
    const r = await saveBlob(blob, filename);
    if (r !== 'cancelled') toast(`Dressing exporté : ${filename} (${fmtBytes(blob.size)}).`);
  } catch (e) { toastError(e); }
}

/** Import d'un ZIP de dressing ou d'un ZIP de photos nommées. */
export async function importDressingAction() {
  const [file] = await pickFiles({ accept: '.zip,application/zip' });
  if (!file) return null;
  const bar = h('i', { style: { width: '0%' } });
  const label = h('p.small.muted', 'Lecture de l\'archive…');
  let closeSheet;
  const done = sheet((close) => { closeSheet = close; return [h('h2', 'Import du dressing'), h('div.progress', bar), label]; });
  try {
    const r = await importDressing(file, (d, t) => { bar.style.width = `${Math.round((d / t) * 100)}%`; label.textContent = `${d} / ${t}`; });
    closeSheet(); await done;
    toast(`${r.created} fiche(s) créée(s), ${r.updated} mise(s) à jour, ${r.photos} photo(s).${r.errors.length ? `\n${r.errors.length} avertissement(s) : ${r.errors.slice(0, 2).join(' ; ')}` : ''}`, { ms: 6000 });
    return r;
  } catch (e) { closeSheet(); await done; toastError(e); return null; }
}
