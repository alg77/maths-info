// Chargement / suppression des données de démonstration.

import * as db from '../data/db.js';
import { items as itemRepo, wishlist as wishRepo } from '../data/repo.js';
import { demoItems, demoWishlist, DEMO_TAG } from './demo-data.js';
import { emit } from '../core/events.js';

/** Ajoute les exemples absents (ne remplace jamais une fiche déjà modifiée). */
export async function loadDemo() {
  const [items, wishes] = await Promise.all([db.getAll('items'), db.getAll('wishlist')]);
  const haveItems = new Set(items.map((i) => i.id));
  const haveWishes = new Set(wishes.map((w) => w.id));
  const newItems = demoItems().filter((i) => !haveItems.has(i.id));
  const newWishes = demoWishlist().filter((w) => !haveWishes.has(w.id));
  await db.putMany('items', newItems);
  await db.putMany('wishlist', newWishes);
  emit('data:changed', { store: '*' });
  return { items: newItems.length, wishlist: newWishes.length };
}

/** Supprime toutes les fiches portant le tag « démo » (avec leurs photos et ports). */
export async function removeDemo() {
  const [items, wishes] = await Promise.all([db.getAll('items'), db.getAll('wishlist')]);
  const di = items.filter((i) => (i.tags || []).includes(DEMO_TAG));
  const dw = wishes.filter((w) => (w.tags || []).includes(DEMO_TAG) && w.status === 'envie');
  for (const i of di) await itemRepo.remove(i.id);
  for (const w of dw) await wishRepo.remove(w.id);
  return { items: di.length, wishlist: dw.length };
}
