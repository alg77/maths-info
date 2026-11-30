// Import / export CSV des vêtements (séparateur « ; » pour Excel français, BOM UTF-8).
// Module pur.

import { normalizeItem, compositionToString } from '../domain/item.js';

export const CSV_COLUMNS = [
  ['id', 'id'], ['name', 'nom'], ['brand', 'marque'], ['category', 'categorie'],
  ['subcategory', 'sous_categorie'], ['size', 'taille'], ['colorName', 'couleur_commerciale'],
  ['colors.primary', 'couleurs_principales'], ['colors.secondary', 'couleurs_secondaires'],
  ['pattern', 'motif'], ['fit', 'coupe'], ['composition', 'composition'], ['madeIn', 'pays_fabrication'],
  ['priceInitial', 'prix_initial'], ['pricePaid', 'prix_paye'], ['purchaseDate', 'date_achat'],
  ['productUrl', 'lien'], ['condition', 'etat'], ['seasons', 'saisons'],
  ['warmth', 'chaleur'], ['breathability', 'respirabilite'], ['comfort', 'confort'], ['formality', 'formalite'],
  ['styles', 'styles'], ['occasions', 'occasions'], ['tags', 'tags'], ['details', 'details'],
  ['notes', 'notes'], ['care', 'entretien'], ['status', 'statut'], ['favorite', 'favori'],
  ['rating', 'note'], ['wearsBefore', 'ports_anterieurs'], ['wearHistoryComplete', 'historique_complet'],
];

const get = (obj, path) => path.split('.').reduce((o, k) => (o == null ? o : o[k]), obj);

function cell(v) {
  let s;
  if (v === null || v === undefined) s = '';
  else if (Array.isArray(v)) s = v.join('|');
  else if (typeof v === 'boolean') s = v ? 'oui' : 'non';
  else if (typeof v === 'number') s = String(v).replace('.', ',');
  else s = String(v);
  return /[;"\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** @param extra colonnes supplémentaires { entête: (item) => valeur } (ex. photos) */
export function itemsToCsv(items, extra = {}) {
  const extraCols = Object.entries(extra);
  const header = [...CSV_COLUMNS.map(([, h]) => h), ...extraCols.map(([h]) => h)].join(';');
  const rows = items.map((it) => [
    ...CSV_COLUMNS.map(([path]) => cell(path === 'composition' ? compositionToString(it.composition) : get(it, path))),
    ...extraCols.map(([, fn]) => cell(fn(it))),
  ].join(';'));
  return '﻿' + [header, ...rows].join('\r\n') + '\r\n';
}

/** Analyseur CSV (guillemets, retours à la ligne dans les cellules). Détecte « ; » ou « , ». */
export function parseCsv(text) {
  text = text.replace(/^﻿/, '');
  const firstLine = text.split(/\r?\n/, 1)[0] || '';
  const sep = (firstLine.match(/;/g) || []).length >= (firstLine.match(/,/g) || []).length ? ';' : ',';
  const rows = [];
  let row = [], field = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; } else quoted = false;
      } else field += c;
    } else if (c === '"') quoted = true;
    else if (c === sep) { row.push(field); field = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field); rows.push(row); row = []; field = '';
    } else field += c;
  }
  if (field !== '' || row.length) { row.push(field); rows.push(row); }
  return rows.filter((r) => r.some((x) => x.trim() !== ''));
}

const truthy = (s) => /^(oui|true|1|x|yes)$/i.test(String(s).trim());

const KNOWN_EXTRA = new Set(['photos']);

/** @returns {{ items, errors, extras }} extras[i] = colonnes non standard de la ligne de items[i] */
export function csvToItems(text) {
  const rows = parseCsv(text);
  if (rows.length < 2) return { items: [], errors: ['Le fichier ne contient aucune ligne de données.'], extras: [] };
  const header = rows[0].map((h) => h.trim().toLowerCase());
  const pathFor = Object.fromEntries(CSV_COLUMNS.map(([path, h]) => [h, path]));
  const unknown = header.filter((h) => !pathFor[h] && !KNOWN_EXTRA.has(h));
  if (!header.includes('nom')) return { items: [], errors: ['Colonne « nom » introuvable.'], extras: [] };
  const items = [];
  const extras = [];
  const errors = unknown.length ? [`Colonnes ignorées : ${unknown.join(', ')}`] : [];
  rows.slice(1).forEach((r, i) => {
    const raw = { colors: {} };
    const extra = {};
    header.forEach((h, j) => {
      const path = pathFor[h];
      if (!path) { if (KNOWN_EXTRA.has(h)) extra[h] = (r[j] ?? '').trim(); return; }
      const v = (r[j] ?? '').trim();
      if (path.startsWith('colors.')) raw.colors[path.split('.')[1]] = v;
      else if (path === 'favorite' || path === 'wearHistoryComplete') raw[path] = truthy(v);
      else raw[path] = v;
    });
    if (!raw.name) { errors.push(`Ligne ${i + 2} ignorée : nom vide.`); return; }
    items.push(normalizeItem(raw));
    extras.push(extra);
  });
  return { items, errors, extras };
}
