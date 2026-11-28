import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createZip, readZip, crc32, zipText } from '../js/services/zip.js';
import { itemsToCsv, csvToItems, parseCsv } from '../js/services/csv.js';
import { buildZipBackup, buildJsonBackup, parseBackup, mergeRecords } from '../js/services/backup.js';
import { parseForecast } from '../js/services/weather.js';
import { normalizeItem } from '../js/domain/item.js';
import { demoItems, demoWishlist } from '../js/seed/demo-data.js';

const asFile = (blob, name) => Object.assign(blob, { name });

test('crc32 de référence', () => {
  assert.equal(crc32(new TextEncoder().encode('123456789')), 0xcbf43926);
});

test('ZIP : aller-retour texte et binaire', async () => {
  const bin = new Uint8Array(1000).map((_, i) => i % 256);
  const zip = await createZip([{ name: 'a.txt', data: 'Écru & bois de rose 🌸' }, { name: 'photos/x.bin', data: new Blob([bin]) }]);
  const out = await readZip(zip);
  assert.equal(zipText(out.get('a.txt')), 'Écru & bois de rose 🌸');
  assert.deepEqual(out.get('photos/x.bin'), bin);
});

test('ZIP : lecture d\'une archive compressée (deflate) produite par un autre outil', async () => {
  // archive générée par Python zipfile (ZIP_DEFLATED) contenant hello.txt = "bonjour bonjour bonjour"
  const b64 = 'UEsDBBQAAAAIAAAAIQDUtKemDAAAABcAAAAJAAAAaGVsbG8udHh0S8rPy8ovLVJIQqUBUEsBAhQDFAAAAAgAAAAhANS0p6YMAAAAFwAAAAkAAAAAAAAAAAAAAIABAAAAAGhlbGxvLnR4dFBLBQYAAAAAAQABADcAAAAzAAAAAAA=';
  const out = await readZip(Buffer.from(b64, 'base64'));
  assert.equal(zipText(out.get('hello.txt')), 'bonjour bonjour bonjour');
});

test('ZIP invalide', async () => {
  await assert.rejects(readZip(new Uint8Array([1, 2, 3])), /ZIP/);
});

test('CSV : aller-retour avec guillemets, points-virgules et retours à la ligne', () => {
  const items = [normalizeItem({ name: 'Jupe "tartan"; nœuds', notes: 'ligne 1\nligne 2', pricePaid: 89.5, composition: '80% laine, 20% polyamide', seasons: ['automne', 'hiver'], favorite: true })];
  const csv = itemsToCsv(items);
  assert.ok(csv.startsWith('﻿'));
  const { items: back, errors } = csvToItems(csv);
  assert.deepEqual(errors, []);
  assert.equal(back[0].name, items[0].name);
  assert.equal(back[0].notes, 'ligne 1\nligne 2');
  assert.equal(back[0].pricePaid, 89.5);
  assert.deepEqual(back[0].composition, items[0].composition);
  assert.deepEqual(back[0].seasons, ['automne', 'hiver']);
  assert.equal(back[0].favorite, true);
  assert.equal(back[0].id, items[0].id);
});

test('CSV : séparateur virgule et colonnes minimales', () => {
  const { items, errors } = csvToItems('nom,marque,prix_paye\nOthello,Sézane,120\n,vide,\n');
  assert.equal(items.length, 1);
  assert.equal(items[0].brand, 'Sézane');
  assert.ok(errors.some((e) => e.includes('Ligne 3')));
  assert.equal(parseCsv('a;b\n"x;y";z').at(-1)[0], 'x;y');
});

test('Sauvegarde ZIP complète : aller-retour avec photos', async () => {
  const items = [normalizeItem({ id: 'i1', name: 'Othello', photoIds: ['p1'] })];
  const photo = { id: 'p1', ownerType: 'item', ownerId: 'i1', kind: 'perso', blob: new Blob([new Uint8Array([1, 2, 3])], { type: 'image/webp' }), thumb: new Blob([new Uint8Array([4])], { type: 'image/jpeg' }) };
  const zip = await buildZipBackup({ items, wears: [{ id: 'w1', itemId: 'i1', date: '2026-11-26' }], wishlist: [], settings: [{ key: 'theme', value: 'dark' }], photos: [photo] });
  const { manifest, data } = await parseBackup(asFile(zip, 'sauvegarde.zip'));
  assert.equal(manifest.counts.photos, 1);
  assert.equal(data.items[0].name, 'Othello');
  assert.equal(data.wears.length, 1);
  assert.equal(data.photos[0].blob.type, 'image/webp');
  assert.deepEqual(new Uint8Array(await data.photos[0].blob.arrayBuffer()), new Uint8Array([1, 2, 3]));
  assert.equal(data.photos[0].thumb.type, 'image/jpeg');
});

test('Sauvegarde JSON sans photos + rejet des fichiers étrangers', async () => {
  const json = buildJsonBackup({ items: [normalizeItem({ name: 'a' })], wears: [], wishlist: [], settings: [], photos: [] });
  const { data } = await parseBackup(asFile(new Blob([json]), 'd.json'));
  assert.equal(data.items[0].name, 'a');
  await assert.rejects(parseBackup(asFile(new Blob(['{"foo":1}']), 'x.json')), /pas une sauvegarde/);
});

test('mergeRecords : garde la version la plus récente', () => {
  const merged = mergeRecords([{ id: 'a', v: 1, updatedAt: '2026-01-02' }, { id: 'b', v: 1, updatedAt: '2026-01-01' }],
    [{ id: 'a', v: 2, updatedAt: '2026-01-01' }, { id: 'b', v: 2, updatedAt: '2026-05-01' }, { id: 'c', v: 2 }]);
  const by = Object.fromEntries(merged.map((r) => [r.id, r.v]));
  assert.deepEqual(by, { a: 1, b: 2, c: 2 });
});

test('Météo : analyse de la réponse Open-Meteo', () => {
  const f = parseForecast({
    current: { temperature_2m: 3.1, apparent_temperature: -0.4, weather_code: 3, relative_humidity_2m: 88, wind_speed_10m: 14 },
    daily: { time: ['2026-11-26', '2026-11-27'], weather_code: [3, 61], temperature_2m_min: [1, 2], temperature_2m_max: [7, 9],
      apparent_temperature_min: [-2, 0], apparent_temperature_max: [5, 7], precipitation_probability_max: [10, 80], precipitation_sum: [0, 4.2], wind_speed_10m_max: [20, 25] },
  });
  assert.equal(f.today.min, 1);
  assert.equal(f.tomorrow.rainProb, 80);
  assert.equal(f.current.feels, -0.4);
});

test('Données de démonstration : rien d\'inventé', () => {
  const items = demoItems();
  assert.equal(items.length, 20);
  assert.ok(items.every((i) => i.pricePaid === null && i.priceInitial === null && i.size === ''));
  assert.ok(items.every((i) => i.tags.includes('démo')));
  assert.ok(items.every((i) => !i.wearHistoryComplete));
  const noemie = items.find((i) => i.name === 'Noémie');
  assert.deepEqual(noemie.composition, [{ material: 'laine', percent: 100 }]);
  assert.equal(new Set(items.map((i) => i.id)).size, 20);
  const wl = demoWishlist();
  assert.equal(wl.length, 9);
  assert.equal(wl.reduce((s, w) => s + w.price, 0), 1200);
});
