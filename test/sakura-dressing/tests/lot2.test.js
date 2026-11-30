import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseFileName, baseFileName, uniqueNames, slugPart, colorFamilies } from '../js/domain/naming.js';
import { removeBackground, opaqueBounds, borderColor } from '../js/services/cutout.js';
import { defaultRect, normalizeOutfit, reorder, duplicateOutfit, itemIdsOf, autoName, suggestAccessories, zForCategory } from '../js/domain/outfit.js';
import { normalizeLook, validateLook, syncDateWears, seasonOf, lookColors } from '../js/domain/look.js';
import { normalizeItem } from '../js/domain/item.js';
import { buildZipBackup, parseBackup, mergeRecords } from '../js/services/backup.js';

/* ---------- Nommage ---------- */
test('lecture du nom de fichier : exemple du cahier des charges', () => {
  const r = parseFileName('sézane_jupe_peter_taupe.png');
  assert.deepEqual(r, { brand: 'Sézane', category: 'jupes', name: 'Peter', colorName: 'Taupe', colors: { primary: ['taupe'], secondary: [] } });
});

test('lecture : sans accents, marque composée, couleur composée, numéro d\'export', () => {
  const r = parseFileName('sezane_gilet_othello_bois-de-rose-fonce.jpg');
  assert.equal(r.brand, 'Sézane');
  assert.equal(r.category, 'gilets');
  assert.equal(r.colorName, 'Bois de rose fonce');
  assert.deepEqual(r.colors.primary, ['bois-de-rose']);
  const s = parseFileName('soeur_sac_bellissima-mini_kaki-doré-2.webp');
  assert.equal(s.brand, 'Sœur');
  assert.equal(s.name, 'Bellissima mini');
  assert.equal(s.colorName, 'Kaki doré');
  assert.deepEqual(s.colors, { primary: ['kaki'], secondary: ['dore'] });
  assert.equal(parseFileName('maison-123_robe_lou_ecru.jpg').brand, 'Maison 123');
});

test('lecture : synonymes, champs manquants, noms non conformes ignorés', () => {
  assert.equal(parseFileName('uniqlo_heattech_extra-warm_noir.jpg').category, 'sous-pulls');
  assert.equal(parseFileName('Mango_cardigan_x_ecru.JPG').category, 'gilets');
  const r = parseFileName('sezane_jupe_taupe.jpg');
  assert.equal(r.name, '');
  assert.equal(r.colorName, 'Taupe');
  assert.equal(parseFileName('IMG_1234.jpg'), null);
  assert.equal(parseFileName('photo.jpg'), null);
  assert.equal(parseFileName('Sézane_Peter_taupe.jpg').brand, 'Sézane'); // marque connue sans type
});

test('écriture du nom de fichier et aller-retour', () => {
  const it = normalizeItem({ brand: 'Sézane', category: 'jupes', name: 'Peter', colorName: 'Taupe' });
  assert.equal(baseFileName(it), 'sézane_jupe_peter_taupe');
  const back = parseFileName(baseFileName(it) + '.webp');
  assert.equal(back.brand, 'Sézane'); assert.equal(back.name, 'Peter'); assert.equal(back.category, 'jupes');
  assert.equal(baseFileName(normalizeItem({ name: 'Jupe_à "carreaux"' })), 'jupe-à-carreaux');
  assert.equal(baseFileName(normalizeItem({})), 'vetement');
  assert.deepEqual(uniqueNames(['a', 'b', 'a', 'a']), ['a', 'b', 'a-2', 'a-3']);
  assert.equal(slugPart("  L'Écru  doux "), 'lécru-doux');
  assert.deepEqual(colorFamilies('Marron et beige').primary, ['chocolat']);
});

/* ---------- Détourage ---------- */
function makeImg(w, h, bg, fg, box) {
  const data = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const inBox = x >= box.x && x < box.x + box.w && y >= box.y && y < box.y + box.h;
    const c = inBox ? fg : bg;
    const i = (y * w + x) * 4;
    data[i] = c[0]; data[i + 1] = c[1]; data[i + 2] = c[2]; data[i + 3] = 255;
  }
  return { data, width: w, height: h };
}

test('détourage : fond uni retiré, vêtement conservé, recadrage', () => {
  const img = makeImg(40, 50, [245, 242, 236], [120, 59, 76], { x: 10, y: 12, w: 20, h: 25 });
  assert.deepEqual(borderColor(img), [245, 242, 236]);
  const r = removeBackground(img, 15);
  assert.equal(r.removed, 40 * 50 - 20 * 25);
  assert.equal(img.data[(20 * 40 + 20) * 4 + 3], 255); // centre opaque
  assert.equal(img.data[3], 0); // coin transparent
  assert.deepEqual(opaqueBounds(img), { x: 10, y: 12, w: 20, h: 25 });
});

test('détourage : une zone claire enfermée dans le vêtement est préservée', () => {
  const img = makeImg(30, 30, [250, 250, 250], [60, 80, 60], { x: 5, y: 5, w: 20, h: 20 });
  // trou blanc au centre, non relié au bord (ex. col blanc)
  for (let y = 12; y < 18; y++) for (let x = 12; x < 18; x++) { const i = (y * 30 + x) * 4; img.data[i] = img.data[i + 1] = img.data[i + 2] = 250; }
  removeBackground(img, 10);
  assert.equal(img.data[(15 * 30 + 15) * 4 + 3], 255);
});

/* ---------- Tenues ---------- */
test('placement par défaut selon la catégorie, proportions conservées', () => {
  const skirt = defaultRect('jupes', 1);
  assert.ok(skirt.y > 300 && skirt.y < 400);
  assert.equal(Math.round(skirt.w / skirt.h * 100) / 100, 1);
  const boots = defaultRect('bottes', 0.5);
  assert.ok(boots.y + boots.h > 780);
  const coat = defaultRect('manteaux', 0.6);
  assert.ok(coat.h > 350);
  assert.ok(zForCategory('manteaux') > zForCategory('pulls'));
  assert.ok(zForCategory('pulls') > zForCategory('jupes'));
  assert.ok(zForCategory('jupes') > zForCategory('collants'));
});

test('calques, duplication, variante', () => {
  const o = normalizeOutfit({ name: 'Rentrée', pieces: [{ id: 'a', itemId: 'i1', z: 10 }, { id: 'b', itemId: 'i2', z: 20 }, { id: 'c', label: 'broche', z: 30 }] });
  assert.deepEqual(reorder(o.pieces, 'a', 'front').sort((p, q) => p.z - q.z).map((p) => p.id), ['b', 'c', 'a']);
  assert.deepEqual(reorder(o.pieces, 'c', 'down').sort((p, q) => p.z - q.z).map((p) => p.id), ['a', 'c', 'b']);
  assert.deepEqual(itemIdsOf(o), ['i1', 'i2']);
  const v = duplicateOutfit(o, { variant: true });
  assert.equal(v.parentId, o.id);
  assert.notEqual(v.pieces[0].id, 'a');
  assert.equal(v.pieces[2].label, 'broche');
});

test('nom automatique et accessoires suggérés', () => {
  const items = [
    normalizeItem({ id: 'j', name: 'Jupe tartan', category: 'jupes', colors: { primary: ['bordeaux'] } }),
    normalizeItem({ id: 'g', name: 'Othello', category: 'gilets', colors: { primary: ['bois-de-rose'] } }),
  ];
  assert.equal(autoName(items), 'Othello + Jupe tartan');
  const cands = [
    normalizeItem({ id: 's1', name: 'Sac kaki', category: 'sacs', colors: { primary: ['kaki'] } }),
    normalizeItem({ id: 's2', name: 'Écharpe bordeaux', category: 'echarpes', colors: { primary: ['bordeaux'] } }),
    normalizeItem({ id: 'b', name: 'Bottes camel', category: 'bottes', colors: { primary: ['camel'] } }),
    normalizeItem({ id: 'p', name: 'Pull', category: 'pulls', colors: { primary: ['bordeaux'] } }),
  ];
  const s = suggestAccessories(items, cands);
  assert.deepEqual(s.map((x) => x.item.id), ['s2', 'b', 's1']);
  assert.match(s[0].reason, /bordeaux/);
});

/* ---------- Looks et ports ---------- */
test('looks : normalisation et validation', () => {
  const l = normalizeLook({ date: '2026-11-30', itemIds: ['a', 'a', 'b'], comfortOut: '-3', rating: 9 });
  assert.deepEqual(l.itemIds, ['a', 'b']);
  assert.equal(l.comfortOut, -2);
  assert.equal(l.rating, 5);
  assert.ok(validateLook(normalizeLook({})).length);
  assert.equal(seasonOf('2026-12-03'), 'hiver');
  assert.equal(seasonOf('2026-10-03'), 'automne');
});

test('ports : un look = un port par pièce, quelles que soient les photos', () => {
  const looksOn = [{ id: 'L1', itemIds: ['a', 'b'] }, { id: 'L2', itemIds: ['b', 'c'] }]; // 2 looks le même jour
  let r = syncDateWears(looksOn, []);
  assert.deepEqual(r.add.sort(), ['a', 'b', 'c']);
  // port manuel existant pour « a » : pas de doublon
  r = syncDateWears(looksOn, [{ id: 'w1', itemId: 'a', source: 'manuel' }]);
  assert.deepEqual(r.add.sort(), ['b', 'c']);
  // pièce retirée du look : son port « look » disparaît, le manuel reste
  r = syncDateWears([{ id: 'L1', itemIds: ['a'] }], [
    { id: 'w1', itemId: 'a', source: 'look' }, { id: 'w2', itemId: 'b', source: 'look' }, { id: 'w3', itemId: 'z', source: 'manuel' },
  ]);
  assert.deepEqual(r, { add: [], remove: ['w2'] });
  // doublon de port « look » nettoyé
  r = syncDateWears([{ id: 'L1', itemIds: ['a'] }], [{ id: 'w1', itemId: 'a', source: 'look' }, { id: 'w2', itemId: 'a', source: 'look' }]);
  assert.deepEqual(r.remove, ['w2']);
});

test('couleurs dominantes d\'un look', () => {
  const by = new Map([['a', { colors: { primary: ['camel'] } }], ['b', { colors: { primary: ['camel', 'bordeaux'] } }]]);
  assert.deepEqual(lookColors({ itemIds: ['a', 'b'] }, by), ['camel', 'bordeaux']);
});

/* ---------- Sauvegarde v2 ---------- */
test('sauvegarde : tenues, looks, journées et détourages inclus', async () => {
  const blob = (b, type) => new Blob([new Uint8Array(b)], { type });
  const data = {
    items: [normalizeItem({ id: 'i1', name: 'Othello' })], wears: [], wishlist: [], settings: [],
    outfits: [normalizeOutfit({ id: 'o1', name: 'T', pieces: [{ itemId: 'i1' }] })],
    looks: [normalizeLook({ id: 'l1', date: '2026-11-30', itemIds: ['i1'] })],
    days: [{ date: '2026-11-30', plannedOutfitId: 'o1' }],
    photos: [{ id: 'p1', ownerId: 'i1', blob: blob([1], 'image/webp'), thumb: blob([2], 'image/webp'), cutout: blob([3, 3], 'image/png') }],
  };
  const zip = await buildZipBackup(data);
  const { manifest, data: back } = await parseBackup(Object.assign(zip, { name: 's.zip' }));
  assert.equal(manifest.counts.outfits, 1);
  assert.equal(back.looks[0].id, 'l1');
  assert.equal(back.days[0].plannedOutfitId, 'o1');
  assert.equal(back.photos[0].cutout.type, 'image/png');
  assert.deepEqual(new Uint8Array(await back.photos[0].cutout.arrayBuffer()), new Uint8Array([3, 3]));
});

test('restauration d\'une sauvegarde du lot 1 : ports marqués manuels, nouveaux magasins vides', async () => {
  const zip = await buildZipBackup({ items: [], wears: [{ id: 'w', itemId: 'x', date: '2026-01-01', source: 'manuel', outfitId: null }], wishlist: [], settings: [], photos: [] });
  const { data } = await parseBackup(Object.assign(zip, { name: 'old.zip' }));
  assert.equal(data.wears[0].source, 'manuel');
  assert.deepEqual(data.outfits, []);
  assert.deepEqual(mergeRecords([{ date: 'd', a: 1 }], [{ date: 'd', a: 2 }]).length, 1);
});
