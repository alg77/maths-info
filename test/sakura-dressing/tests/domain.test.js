import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeItem, validateItem, wearStats, duplicateForColor, missingFields, normalizeComposition, toNumberOrNull } from '../js/domain/item.js';
import { filterItems, sortItems } from '../js/domain/search.js';
import { buildWearIndex, summary, toRediscover, leastWorn } from '../js/domain/stats.js';
import { normalizeWish, wishToItem, validateWish } from '../js/domain/wish.js';
import { migrateRecord } from '../js/data/migrations.js';

test('normalizeItem : champs facultatifs, valeurs inconnues laissées vides', () => {
  const it = normalizeItem({ name: '  Othello ' });
  assert.equal(it.name, 'Othello');
  assert.equal(it.pricePaid, null);
  assert.equal(it.warmth, null);
  assert.equal(it.category, null);
  assert.equal(it.status, 'disponible');
  assert.deepEqual(it.composition, []);
  assert.ok(it.id);
});

test('normalizeItem : catégories, couleurs et saisons inconnues rejetées', () => {
  const it = normalizeItem({ name: 'x', category: 'fusées', colors: { primary: ['camel', 'licorne'] }, seasons: 'hiver|mousson' });
  assert.equal(it.category, null);
  assert.deepEqual(it.colors.primary, ['camel']);
  assert.deepEqual(it.seasons, ['hiver']);
});

test('nombres au format français', () => {
  assert.equal(toNumberOrNull('129,50 €'), 129.5);
  assert.equal(toNumberOrNull(''), null);
  assert.equal(toNumberOrNull('abc'), null);
});

test('composition : chaîne libre et pourcentages', () => {
  assert.deepEqual(normalizeComposition('70% Laine, 30 % soie'), [{ material: 'laine', percent: 70 }, { material: 'soie', percent: 30 }]);
  assert.deepEqual(normalizeComposition('laine|soie'), [{ material: 'laine', percent: null }, { material: 'soie', percent: null }]);
});

test('validateItem', () => {
  assert.deepEqual(validateItem(normalizeItem({ name: 'ok' })), []);
  assert.ok(validateItem(normalizeItem({})).length);
  assert.ok(validateItem(normalizeItem({ name: 'a', composition: [{ material: 'laine', percent: 80 }, { material: 'soie', percent: 30 }] })).some((e) => e.includes('100')));
  assert.ok(validateItem(normalizeItem({ name: 'a', productUrl: 'javascript:alert(1)' })).length);
});

test('wearStats : un port par jour, coût par port seulement si historique complet', () => {
  const it = normalizeItem({ name: 'a', pricePaid: 120, wearsBefore: 2, wearHistoryComplete: false });
  const wears = [{ date: '2026-11-02' }, { date: '2026-11-02' }, { date: '2026-11-10' }];
  const s = wearStats(it, wears);
  assert.equal(s.count, 4);
  assert.equal(s.lastWorn, '2026-11-10');
  assert.equal(s.costPerWear, null);
  assert.match(s.cpwReason, /incomplet/);
  const s2 = wearStats({ ...it, wearHistoryComplete: true }, wears);
  assert.equal(s2.costPerWear, 30);
  assert.equal(wearStats({ ...it, pricePaid: null, wearHistoryComplete: true }, wears).costPerWear, null);
  assert.equal(wearStats(normalizeItem({ name: 'b', pricePaid: 50, wearHistoryComplete: true }), []).cpwReason, 'jamais porté');
});

test('duplicateForColor : nouvel id, sans photos ni prix payé', () => {
  const src = normalizeItem({ name: 'Marianne', brand: 'Sézane', colorName: 'Blush', pricePaid: 95, photoIds: ['p1'], composition: '100% laine' });
  const d = duplicateForColor(src, { colorName: 'Camel', primary: ['camel'] });
  assert.notEqual(d.id, src.id);
  assert.equal(d.brand, 'Sézane');
  assert.equal(d.colorName, 'Camel');
  assert.deepEqual(d.photoIds, []);
  assert.equal(d.pricePaid, null);
  assert.deepEqual(d.composition, src.composition);
});

test('missingFields', () => {
  const m = missingFields(normalizeItem({ name: 'a', brand: 'b' }));
  assert.ok(m.includes('catégorie'));
  assert.ok(!m.includes('marque'));
});

const sample = () => [
  normalizeItem({ id: '1', name: 'Othello', brand: 'Sézane', category: 'gilets', colors: { primary: ['bois-de-rose'] }, details: 'boutons bijoux', favorite: true, createdAt: '2026-01-01' }),
  normalizeItem({ id: '2', name: 'Jupe tartan', category: 'jupes', seasons: ['hiver'], createdAt: '2026-02-01' }),
  normalizeItem({ id: '3', name: 'Blouse écrue', category: 'blouses', status: 'vendu', createdAt: '2026-03-01' }),
  normalizeItem({ id: '4', name: 'Étienne', status: 'lavage', composition: '100% mérinos', createdAt: '2026-04-01' }),
];

test('filterItems : recherche sans accents, filtres, pièces vendues masquées', () => {
  const items = sample();
  assert.deepEqual(filterItems(items, { q: 'etienne' }).map((i) => i.id), ['4']);
  assert.deepEqual(filterItems(items, { q: 'merinos' }).map((i) => i.id), ['4']);
  assert.deepEqual(filterItems(items, { q: 'bijoux sezane' }).map((i) => i.id), ['1']);
  assert.deepEqual(filterItems(items, { color: 'bois-de-rose' }).map((i) => i.id), ['1']);
  assert.equal(filterItems(items, {}).length, 3);
  assert.equal(filterItems(items, { showGone: true }).length, 4);
  assert.deepEqual(filterItems(items, { status: 'vendu' }).map((i) => i.id), ['3']);
  assert.deepEqual(filterItems(items, { favorite: true }).map((i) => i.id), ['1']);
  assert.deepEqual(filterItems(items, { season: 'hiver' }).map((i) => i.id), ['2']);
});

test('sortItems', () => {
  const items = sample();
  const stats = new Map([['1', { count: 5 }], ['2', { count: 1 }], ['4', { count: 3 }]]);
  assert.deepEqual(sortItems(items, 'most-worn', stats).map((i) => i.id).slice(0, 3), ['1', '4', '2']);
  assert.deepEqual(sortItems(items, 'recent').map((i) => i.id), ['4', '3', '2', '1']);
  assert.equal(sortItems(items, 'name')[0].name, 'Blouse écrue');
});

test('statistiques du tableau de bord', () => {
  const items = sample();
  items[0].pricePaid = 120; items[1].pricePaid = 80; items[2].pricePaid = 60;
  const wears = [{ itemId: '1', date: '2026-08-01' }, { itemId: '2', date: '2026-11-20' }];
  const idx = buildWearIndex(items, wears);
  const s = summary(items, idx);
  assert.equal(s.count, 3); // la blouse vendue est exclue
  assert.equal(s.totalPaid, 200);
  assert.equal(s.available, 2);
  assert.deepEqual(toRediscover(items, idx, { today: '2026-11-26', days: 60 }).map((i) => i.id), ['1']);
  assert.deepEqual(leastWorn(items, idx).map((i) => i.id), ['1', '2'].sort((a, b) => idx.get(a).count - idx.get(b).count));
});

test('wishlist : normalisation et conversion en vêtement', () => {
  const w = normalizeWish({ name: 'Othello écru', price: '120', category: 'gilets', priority: 'utile' });
  assert.equal(w.price, 120);
  assert.equal(w.status, 'envie');
  assert.deepEqual(validateWish(w), []);
  const it = wishToItem(w, { pricePaid: 96, purchaseDate: '2026-11-26' });
  assert.equal(it.priceInitial, 120);
  assert.equal(it.pricePaid, 96);
  assert.equal(it.wearHistoryComplete, true);
  assert.notEqual(it.id, w.id);
  assert.deepEqual(wishToItem({ ...w, tags: ['démo', 'hiver'] }).tags, ['hiver']);
});

test('migrations des enregistrements', () => {
  assert.equal(migrateRecord('items', { id: 'a', name: 'x' }).schemaVersion, 1);
  assert.throws(() => migrateRecord('items', { id: 'a', schemaVersion: 99 }), /plus récente/);
});
