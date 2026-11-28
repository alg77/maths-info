// Garde-fous de non-régression sur la structure du projet.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { APP_VERSION } from '../js/version.js';

const root = new URL('..', import.meta.url).pathname;
const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });

test('le service worker met en cache tous les modules JS et CSS', () => {
  const sw = readFileSync(join(root, 'sw.js'), 'utf8');
  const files = [...walk(join(root, 'js')), ...walk(join(root, 'css'))].map((p) => './' + relative(root, p));
  const missing = files.filter((f) => !sw.includes(`'${f}'`));
  assert.deepEqual(missing, []);
});

test('version du cache = version de l\'application', () => {
  const sw = readFileSync(join(root, 'sw.js'), 'utf8');
  assert.ok(sw.includes(`sakura-dressing-v${APP_VERSION}`), 'Mettre à jour CACHE dans sw.js');
  const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  assert.equal(pkg.version, APP_VERSION);
});

test('aucune photo stockée dans localStorage', () => {
  const offenders = walk(join(root, 'js')).filter((p) => /localStorage\s*[.[]/.test(readFileSync(p, 'utf8')));
  assert.deepEqual(offenders, []);
});
