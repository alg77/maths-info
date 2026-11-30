// Convention de nommage des photos : <marque>_<type>_<modèle>_<couleur>.<ext>
// ex. sézane_jupe_peter_taupe.png  ·  sœur_sac_bellissima-mini_kaki-doré.jpg
// Les espaces d'un même champ deviennent des tirets ; « _ » sépare les champs.
// Module pur (testé sous Node).

import { CATEGORY_WORD, CATEGORY_SYNONYMS, KNOWN_BRANDS, COLORS } from './schema.js';

const fold = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/œ/g, 'oe').replace(/æ/g, 'ae');

/** Segment de nom de fichier : minuscules, accents conservés, espaces → tirets. */
export function slugPart(s) {
  return String(s || '').trim().toLowerCase()
    .replace(/[\/\\:*?"<>|_]+/g, ' ')
    .replace(/['’]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export function baseFileName(item) {
  const parts = [item.brand, CATEGORY_WORD[item.category] || '', item.name, item.colorName].map(slugPart).filter(Boolean);
  return parts.length ? parts.join('_') : 'vetement';
}

/** Noms uniques (suffixe -2, -3…) pour une liste de bases. */
export function uniqueNames(bases) {
  const seen = new Map();
  return bases.map((b) => {
    const n = (seen.get(b) || 0) + 1;
    seen.set(b, n);
    return n === 1 ? b : `${b}-${n}`;
  });
}

const CATEGORY_LOOKUP = new Map(Object.entries(CATEGORY_SYNONYMS).flatMap(([cat, words]) => words.map((w) => [fold(w), cat])));
const BRAND_LOOKUP = new Map(KNOWN_BRANDS.map((b) => [fold(b).replace(/[\s&-]+/g, ''), b]));
const COLOR_LOOKUP = new Map(COLORS.flatMap((c) => [[fold(c.label).replace(/\s+/g, '-'), c.key], [c.key, c.key]]));
const COLOR_SYNONYMS = { creme: 'ecru', ivoire: 'ecru', naturel: 'ecru', marron: 'chocolat', brun: 'chocolat', cognac: 'camel', caramel: 'camel', blush: 'rose-blush', rose: 'rose-blush', grenat: 'rose-grenat', prune: 'raisin', violet: 'raisin', marine: 'bleu-marine', navy: 'bleu-marine', olive: 'kaki', vert: 'vert-parfait', or: 'dore', gold: 'dore', anthracite: 'gris', rouge: 'rouge', ecru: 'ecru' };

const pretty = (seg) => {
  const s = seg.replace(/-/g, ' ').trim();
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : '';
};

function brandOf(segs) {
  if (!segs.length) return '';
  const key = fold(segs.join('')).replace(/[\s&-]+/g, '');
  return BRAND_LOOKUP.get(key) || segs.map((s) => pretty(s)).join(' ');
}

/** Familles de couleur reconnues dans une couleur commerciale (« kaki-doré » → kaki, doré). */
export function colorFamilies(colorName) {
  const f = fold(colorName).replace(/\s+/g, '-');
  if (!f) return { primary: [], secondary: [] };
  if (COLOR_LOOKUP.has(f)) return { primary: [COLOR_LOOKUP.get(f)], secondary: [] };
  const words = f.split('-');
  const found = [];
  for (let i = 0; i < words.length; i++) {
    const two = words.slice(i, i + 3).join('-');
    const hit = COLOR_LOOKUP.get(two) || COLOR_LOOKUP.get(words.slice(i, i + 2).join('-')) || COLOR_LOOKUP.get(words[i]) || COLOR_SYNONYMS[words[i]];
    if (hit && !found.includes(hit)) found.push(hit);
  }
  return { primary: found.slice(0, 1), secondary: found.slice(1) };
}

/**
 * Lit un nom de fichier conforme à la convention. Renvoie null si rien n'est reconnu
 * (ex. « IMG_1234.jpg »), pour ne jamais pré-remplir avec des informations fantaisistes.
 */
export function parseFileName(filename) {
  const stem = String(filename || '').replace(/^.*[\/\\]/, '').replace(/\.[a-z0-9]{2,5}$/i, '').trim();
  const segs = stem.split(/_+/).map((s) => s.trim()).filter(Boolean);
  if (segs.length < 2) return null;
  const catIdx = segs.findIndex((s) => CATEGORY_LOOKUP.has(fold(s)));
  let brandSegs, category = null, model = '', colorSegs = [];
  if (catIdx >= 0) {
    category = CATEGORY_LOOKUP.get(fold(segs[catIdx]));
    brandSegs = segs.slice(0, catIdx);
    model = segs[catIdx + 1] || '';
    colorSegs = segs.slice(catIdx + 2);
    // « sezane_jupe_taupe » : un seul champ après le type, qui est une couleur connue.
    if (colorSegs.length === 0 && model && colorFamilies(model).primary.length && segs.length === catIdx + 2) {
      colorSegs = [model]; model = '';
    }
  } else {
    const bKey = fold(segs[0]).replace(/[\s&-]+/g, '');
    if (!BRAND_LOOKUP.has(bKey)) return null;
    brandSegs = [segs[0]];
    model = segs[1] || '';
    colorSegs = segs.slice(2);
  }
  // Ignore les suffixes de numérotation (« -2 », « 2 ») ajoutés à l'export.
  colorSegs = colorSegs.filter((s) => !/^\d+$/.test(s));
  const colorRaw = colorSegs.join('-').replace(/-\d+$/, '');
  const colorName = pretty(colorRaw);
  const brand = brandOf(brandSegs);
  const name = pretty(model.replace(/-\d+$/, ''));
  return { brand, category, name, colorName, colors: colorFamilies(colorRaw) };
}
