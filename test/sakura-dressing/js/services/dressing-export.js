// Export « lisible » du dressing : un ZIP à ouvrir sur n'importe quel ordinateur.
//   vetements.csv                      tableau des fiches (+ colonne photos)
//   photos/sézane_jupe_peter_taupe.webp     photos nommées <marque>_<type>_<modèle>_<couleur>
//   detourees/sézane_jupe_peter_taupe.png   versions détourées
// Le même ZIP se réimporte (fiches mises à jour par identifiant, photos rattachées).
// Module pur (testé sous Node).

import { createZip, readZip, zipText } from './zip.js';
import { itemsToCsv, csvToItems } from './csv.js';
import { baseFileName, uniqueNames, parseFileName } from '../domain/naming.js';
import { EXT } from './backup.js';

const IMG = /\.(jpe?g|png|webp|gif|avif|heic|heif)$/i;
const MIME = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif', avif: 'image/avif', heic: 'image/heic', heif: 'image/heif' };

/**
 * @param items vêtements
 * @param photosById Map photoId -> enregistrement photo (avec blob, cutout)
 */
export async function buildDressingZip(items, photosById) {
  const entries = [];
  for (const it of items) for (const pid of it.photoIds) if (photosById.get(pid)?.blob) entries.push({ it, p: photosById.get(pid) });
  const names = uniqueNames(entries.map(({ it }) => baseFileName(it)));
  const filesByItem = new Map();
  const files = [];
  entries.forEach(({ it, p }, i) => {
    const ext = EXT[p.blob.type] || 'jpg';
    const path = `photos/${names[i]}.${ext}`;
    files.push({ name: path, data: p.blob });
    if (p.cutout) files.push({ name: `detourees/${names[i]}.${EXT[p.cutout.type] || 'png'}`, data: p.cutout });
    if (!filesByItem.has(it.id)) filesByItem.set(it.id, []);
    filesByItem.get(it.id).push(p.kind ? `${path}#${p.kind}` : path);
  });
  const csv = itemsToCsv(items, { photos: (it) => (filesByItem.get(it.id) || []).join('|') });
  files.unshift({ name: 'vetements.csv', data: csv }, {
    name: 'LISEZMOI.txt',
    data: 'Export Sakura Dressing.\r\nvetements.csv : une ligne par vêtement (séparateur ;, ouvrable dans Excel ou Numbers).\r\nphotos/ : photos nommées marque_type_modèle_couleur.\r\ndetourees/ : versions détourées pour le mannequin.\r\nPour tout restaurer (tenues, looks, ports), utilise plutôt la sauvegarde complète.\r\n',
  });
  return createZip(files);
}

/**
 * Analyse un ZIP de dressing (export ci-dessus) ou un simple ZIP de photos nommées.
 * @returns {{ rows: [{ item, photos: [{ name, kind, bytes, type, cutout? }] , fromFileName }], errors }}
 */
export async function parseDressingZip(input) {
  const entries = await readZip(input);
  const errors = [];
  const fileOf = (path) => {
    const bytes = entries.get(path);
    if (!bytes) return null;
    return { name: path.split('/').pop(), bytes, type: MIME[path.split('.').pop().toLowerCase()] || 'application/octet-stream' };
  };
  const cutoutFor = (path) => {
    const stem = path.split('/').pop().replace(/\.[^.]+$/, '');
    const hit = [...entries.keys()].find((k) => k.startsWith('detourees/') && k.split('/').pop().replace(/\.[^.]+$/, '') === stem);
    return hit ? fileOf(hit) : null;
  };
  const csvPath = [...entries.keys()].find((k) => /(^|\/)vetements\.csv$/i.test(k));
  const rows = [];
  if (csvPath) {
    const { items, errors: e, extras } = csvToItems(zipText(entries.get(csvPath)));
    errors.push(...e);
    items.forEach((item, i) => {
      const photos = (extras[i].photos || '').split('|').filter(Boolean).map((ref) => {
        const [path, kind] = ref.split('#');
        const f = fileOf(path);
        if (!f) { errors.push(`Photo absente de l'archive : ${path}`); return null; }
        return { ...f, kind: kind || 'perso', cutout: cutoutFor(path) };
      }).filter(Boolean);
      rows.push({ item, photos, fromFileName: false });
    });
  } else {
    for (const path of entries.keys()) {
      if (!IMG.test(path) || path.startsWith('detourees/') || path.split('/').pop().startsWith('.') || path.includes('__MACOSX')) continue;
      const f = fileOf(path);
      const parsed = parseFileName(f.name);
      rows.push({ item: parsed, photos: [{ ...f, kind: 'perso', cutout: cutoutFor(path) }], fromFileName: true });
    }
    if (!rows.length) errors.push('Aucune photo ni fichier vetements.csv dans cette archive.');
  }
  return { rows, errors };
}
