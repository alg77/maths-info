// Logique métier des vêtements : normalisation, validation, ports, coût par port.
// Module pur (testable sous Node).

import { SCHEMA_VERSION, CATEGORY_BY_KEY, STATUS_BY_KEY, COLOR_BY_KEY, SEASON_BY_KEY } from './schema.js';

export const newId = () =>
  (globalThis.crypto && crypto.randomUUID ? crypto.randomUUID()
    : 'id-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10));

export const nowIso = () => new Date().toISOString();

const str = (v) => (v === undefined || v === null ? '' : String(v).trim());
const strOrNull = (v) => { const s = str(v); return s === '' ? null : s; };

export function toNumberOrNull(v) {
  if (v === undefined || v === null || v === '') return null;
  if (typeof v === 'number') return Number.isFinite(v) ? v : null;
  const n = Number(String(v).replace(/\s/g, '').replace('€', '').replace(',', '.'));
  return Number.isFinite(n) ? n : null;
}

function level(v) {
  const n = toNumberOrNull(v);
  if (n === null) return null;
  return Math.min(5, Math.max(1, Math.round(n)));
}

const list = (v) => {
  if (v === undefined || v === null || v === '') return [];
  const arr = Array.isArray(v) ? v : String(v).split('|');
  return [...new Set(arr.map((x) => str(x)).filter(Boolean))];
};

export function normalizeComposition(v) {
  if (!v) return [];
  let arr = v;
  if (typeof v === 'string') {
    // « 70% laine, 30% soie » ou « laine 70 | soie 30 »
    arr = v.split(/[|,;]/).map((part) => {
      const m = part.match(/(\d+(?:[.,]\d+)?)\s*%?/);
      const material = part.replace(/(\d+(?:[.,]\d+)?)\s*%?/, '').trim();
      return { material, percent: m ? m[1] : null };
    });
  }
  return arr
    .map((c) => ({ material: str(c.material).toLowerCase(), percent: toNumberOrNull(c.percent) }))
    .filter((c) => c.material);
}

export function compositionToString(comp) {
  return (comp || []).map((c) => (c.percent !== null && c.percent !== undefined ? `${c.percent} % ${c.material}` : c.material)).join(', ');
}

/** Renvoie un enregistrement complet et propre à partir de données partielles. */
export function normalizeItem(input = {}, { keepTimestamps = true } = {}) {
  const now = nowIso();
  const status = STATUS_BY_KEY[input.status] ? input.status : 'disponible';
  const category = CATEGORY_BY_KEY[input.category] ? input.category : null;
  const colorsIn = input.colors || {};
  return {
    id: str(input.id) || newId(),
    schemaVersion: SCHEMA_VERSION,
    name: str(input.name),
    brand: str(input.brand),
    category,
    subcategory: str(input.subcategory),
    size: str(input.size),
    colorName: str(input.colorName),
    colors: {
      primary: list(colorsIn.primary).filter((k) => COLOR_BY_KEY[k]),
      secondary: list(colorsIn.secondary).filter((k) => COLOR_BY_KEY[k]),
    },
    pattern: str(input.pattern),
    fit: str(input.fit),
    composition: normalizeComposition(input.composition),
    madeIn: str(input.madeIn),
    priceInitial: toNumberOrNull(input.priceInitial),
    pricePaid: toNumberOrNull(input.pricePaid),
    purchaseDate: strOrNull(input.purchaseDate),
    productUrl: str(input.productUrl),
    condition: strOrNull(input.condition),
    seasons: list(input.seasons).filter((k) => SEASON_BY_KEY[k]),
    warmth: level(input.warmth),
    breathability: level(input.breathability),
    comfort: level(input.comfort),
    formality: level(input.formality),
    styles: list(input.styles),
    occasions: list(input.occasions),
    tags: list(input.tags),
    details: str(input.details),
    notes: str(input.notes),
    care: str(input.care),
    status,
    favorite: Boolean(input.favorite),
    rating: level(input.rating),
    photoIds: list(input.photoIds),
    coverPhotoId: strOrNull(input.coverPhotoId),
    wearsBefore: Math.max(0, Math.round(toNumberOrNull(input.wearsBefore) || 0)),
    wearHistoryComplete: Boolean(input.wearHistoryComplete),
    createdAt: keepTimestamps && input.createdAt ? input.createdAt : now,
    updatedAt: keepTimestamps && input.updatedAt ? input.updatedAt : now,
  };
}

export function validateItem(item) {
  const errors = [];
  if (!item.name) errors.push('Le nom est obligatoire.');
  if (item.priceInitial !== null && item.priceInitial < 0) errors.push('Le prix initial ne peut pas être négatif.');
  if (item.pricePaid !== null && item.pricePaid < 0) errors.push('Le prix payé ne peut pas être négatif.');
  const total = item.composition.reduce((s, c) => s + (c.percent || 0), 0);
  if (item.composition.some((c) => c.percent !== null) && Math.round(total) > 100) {
    errors.push(`La composition dépasse 100 % (${total} %).`);
  }
  if (item.productUrl && !/^https?:\/\//i.test(item.productUrl)) errors.push('Le lien doit commencer par http:// ou https://.');
  if (item.purchaseDate && !/^\d{4}-\d{2}-\d{2}$/.test(item.purchaseDate)) errors.push("La date d'achat doit être au format AAAA-MM-JJ.");
  return errors;
}

/** Champs utiles encore vides, pour l'enrichissement progressif. */
export function missingFields(item) {
  const checks = [
    ['category', 'catégorie'], ['brand', 'marque'], ['colorName', 'couleur'],
    ['size', 'taille'], ['composition', 'composition'], ['pricePaid', 'prix payé'],
    ['seasons', 'saison'], ['photoIds', 'photo'], ['warmth', 'niveau de chaleur'],
  ];
  return checks.filter(([k]) => {
    const v = item[k];
    return v === null || v === '' || (Array.isArray(v) && v.length === 0);
  }).map(([, label]) => label);
}

export const isAvailable = (item) => Boolean(STATUS_BY_KEY[item.status]?.available);
export const isGone = (item) => Boolean(STATUS_BY_KEY[item.status]?.gone);

/**
 * Statistiques de port d'un vêtement.
 * wears : événements de port de CE vêtement ({date}). Un même jour ne compte qu'une fois
 * (plusieurs photos ou saisies le même jour ≠ plusieurs ports).
 */
export function wearStats(item, wears = []) {
  const days = [...new Set(wears.map((w) => w.date))].sort();
  const logged = days.length;
  const count = (item.wearsBefore || 0) + logged;
  const lastWorn = days.length ? days[days.length - 1] : null;
  let costPerWear = null;
  let cpwReason = '';
  if (item.pricePaid === null || item.pricePaid === undefined) cpwReason = 'prix payé inconnu';
  else if (count === 0) cpwReason = 'jamais porté';
  else if (!item.wearHistoryComplete) cpwReason = 'historique de port incomplet';
  else costPerWear = Math.round((item.pricePaid / count) * 100) / 100;
  return { count, logged, lastWorn, costPerWear, cpwReason };
}

export function daysBetween(isoA, isoB) {
  const a = Date.parse(isoA.slice(0, 10));
  const b = Date.parse(isoB.slice(0, 10));
  return Math.round((b - a) / 86400000);
}

export const todayIso = (d = new Date()) => {
  const z = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
};

/** Copie d'un vêtement pour une autre couleur : on garde modèle, marque, matière… */
export function duplicateForColor(item, { colorName = '', primary = [] } = {}) {
  const copy = normalizeItem({
    ...item,
    id: undefined,
    colorName,
    colors: { primary, secondary: [] },
    photoIds: [], coverPhotoId: null,
    pricePaid: null, priceInitial: item.priceInitial, purchaseDate: null,
    wearsBefore: 0, wearHistoryComplete: true,
    favorite: false, rating: null, status: 'disponible', condition: null,
    notes: '', createdAt: undefined, updatedAt: undefined,
  }, { keepTimestamps: false });
  return copy;
}
