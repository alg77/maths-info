// Actions réutilisées par plusieurs écrans.

import { h } from '../core/dom.js';
import { processImage } from '../services/images.js';
import { items as itemRepo, photos as photoRepo } from '../data/repo.js';
import { normalizeItem } from '../domain/item.js';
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
      const item = normalizeItem({ name: `À nommer — ${f.name.replace(/\.[^.]+$/, '')}`, tags: ['import'] });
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
