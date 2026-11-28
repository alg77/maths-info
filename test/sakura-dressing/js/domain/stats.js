// Indicateurs du tableau de bord. Module pur.

import { wearStats, isAvailable, isGone, daysBetween, todayIso } from './item.js';

/** Map itemId -> wearStats, à partir de tous les ports. */
export function buildWearIndex(items, wears) {
  const byItem = new Map();
  for (const w of wears) {
    if (!byItem.has(w.itemId)) byItem.set(w.itemId, []);
    byItem.get(w.itemId).push(w);
  }
  return new Map(items.map((it) => [it.id, wearStats(it, byItem.get(it.id) || [])]));
}

export function summary(items, wearIndex) {
  const owned = items.filter((it) => !isGone(it));
  const priced = owned.filter((it) => it.pricePaid !== null);
  return {
    count: owned.length,
    available: owned.filter(isAvailable).length,
    unavailable: owned.filter((it) => !isAvailable(it)).length,
    totalPaid: Math.round(priced.reduce((s, it) => s + it.pricePaid, 0) * 100) / 100,
    pricedCount: priced.length,
    neverWorn: owned.filter((it) => (wearIndex.get(it.id)?.count || 0) === 0).length,
    favorites: owned.filter((it) => it.favorite).length,
  };
}

/** Vêtements disponibles les moins portés (et dont l'ajout date d'au moins `minAgeDays`). */
export function leastWorn(items, wearIndex, { limit = 8, today = todayIso() } = {}) {
  return items
    .filter((it) => isAvailable(it))
    .map((it) => ({ it, s: wearIndex.get(it.id) || { count: 0 } }))
    .sort((a, b) => a.s.count - b.s.count || String(a.it.createdAt).localeCompare(String(b.it.createdAt)))
    .slice(0, limit)
    .map((x) => x.it);
}

/**
 * À redécouvrir : disponibles, déjà portés, mais pas depuis `days` jours.
 * Les vêtements jamais portés sont dans leastWorn ; on ne les répète pas ici.
 */
export function toRediscover(items, wearIndex, { days = 60, limit = 8, today = todayIso() } = {}) {
  return items
    .filter((it) => isAvailable(it))
    .map((it) => ({ it, s: wearIndex.get(it.id) }))
    .filter(({ s }) => s && s.lastWorn && daysBetween(s.lastWorn, today) >= days)
    .sort((a, b) => a.s.lastWorn.localeCompare(b.s.lastWorn))
    .slice(0, limit)
    .map((x) => x.it);
}

export function recentPurchases(items, { limit = 8 } = {}) {
  return items
    .filter((it) => it.purchaseDate && !isGone(it))
    .sort((a, b) => b.purchaseDate.localeCompare(a.purchaseDate))
    .slice(0, limit);
}

export function favorites(items, { limit = 8 } = {}) {
  return items.filter((it) => it.favorite && !isGone(it)).slice(0, limit);
}
