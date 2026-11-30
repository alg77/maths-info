// Choix de la meilleure photo d'un vêtement pour la planche de tenue.
// Priorité : détourée (photo « seule » d'abord) > photo « seule » > photo principale.

import { photos as photoRepo } from '../../data/repo.js';

export async function boardPhotoFor(item) {
  if (!item?.photoIds?.length) return null;
  const recs = (await photoRepo.forOwner(item.id)).filter((p) => item.photoIds.includes(p.id));
  if (!recs.length) return null;
  const rank = (p) => (p.cutout ? (p.kind === 'seule' ? 0 : 1) : p.kind === 'seule' ? 2 : p.id === item.coverPhotoId ? 3 : 4);
  recs.sort((a, b) => rank(a) - rank(b));
  return recs[0];
}

/** Blob à afficher pour une photo sur la planche. */
export const boardBlob = (photo) => (photo ? photo.cutout || photo.blob || photo.thumb : null);

export async function imageAspect(blob) {
  if (!blob) return 0.8;
  try {
    const b = await createImageBitmap(blob);
    const a = b.width / b.height;
    b.close?.();
    return a;
  } catch { return 0.8; }
}
