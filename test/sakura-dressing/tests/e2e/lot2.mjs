// Parcours lot 2 : nommage, détourage, atelier, OOTD, journal, calendrier, exports.
import { chromium, devices } from 'playwright';
import fs from 'node:fs';
const BASE = process.env.BASE_URL || 'http://localhost:8080/';
const CHROME = process.env.CHROME_PATH;
const FIX = new URL('./fixtures/', import.meta.url).pathname;
const OUT = new URL('./out/', import.meta.url).pathname; fs.mkdirSync(OUT, { recursive: true });
const errors = [];
const browser = await chromium.launch(CHROME ? { executablePath: CHROME } : {});
const step = (s) => console.log('▶', s);
const assert = (c, m) => { if (!c) throw new Error('Échec : ' + m); };

async function newPage(opts = { ...devices['iPhone 13'], hasTouch: false }) {
  const ctx = await browser.newContext({ ...opts, acceptDownloads: true });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  await page.goto(BASE);
  return page;
}
const go = (page, p) => page.evaluate((x) => { location.hash = x; }, p);

const page = await newPage();
const shot = (n) => page.screenshot({ path: `${OUT}lot2-${n}.png` });
await page.getByRole('button', { name: 'Charger les exemples' }).click();
await page.getByText('Peu portés').waitFor();

step('pré-remplissage depuis le nom de fichier');
await go(page, '/ajouter');
await page.getByText('Ajouter un vêtement').first().waitFor();
const [fc] = await Promise.all([page.waitForEvent('filechooser'), page.getByRole('button', { name: /Galerie/ }).click()]);
// Nom accentué transmis en mémoire (Playwright gère mal les chemins accentués).
await fc.setFiles({ name: 'sézane_jupe_peter_taupe.png', mimeType: 'image/png', buffer: fs.readFileSync(FIX + 'sézane_jupe_peter_taupe.png') });
await page.getByText('Pré-rempli depuis le nom du fichier').waitFor();
const vals = await page.evaluate(() => Object.fromEntries([...document.querySelectorAll('[data-key]')].map((e) => [e.dataset.key, e.value])));
console.log('  ', JSON.stringify({ name: vals.name, brand: vals.brand, category: vals.category, colorName: vals.colorName }));
assert(vals.name === 'Peter' && vals.brand === 'Sézane' && vals.category === 'jupes' && vals.colorName === 'Taupe', 'pré-remplissage');
await page.selectOption('.photo-tile select', 'seule');
await page.getByRole('button', { name: 'Ajouter au dressing' }).click();
await page.getByRole('button', { name: "Porté aujourd'hui" }).waitFor();

step('détourage');
await page.getByRole('button', { name: 'Détourer pour le mannequin' }).click();
await page.getByText('Détourer pour le mannequin', { exact: false }).nth(1).waitFor();
await page.waitForTimeout(300);
const info = await page.locator('dialog p.small.muted').last().innerText();
console.log('  ', info);
await page.screenshot({ path: `${OUT}lot2-01-detourage.png` });
await page.getByRole('button', { name: 'Enregistrer' }).click();
await page.getByText('détourée ✓').waitFor();

step('import de photos nommées');
await go(page, '/dressing');
await page.getByText('Mon dressing').waitFor();
const [fc2] = await Promise.all([page.waitForEvent('filechooser'), page.getByRole('button', { name: 'Importer des photos' }).last().click()]);
await fc2.setFiles(FIX + 'sezane_gilet_othello_bois-de-rose.jpg');
await page.getByText('fiche(s) créée(s)').waitFor();
await go(page, '/dressing');
await page.fill('input[type=search]', 'othello');
await page.waitForTimeout(400);
assert(await page.locator('.grid-items .item-card').count() === 2, 'Othello importé');

step('atelier : mannequin');
await go(page, '/tenues');
await page.getByRole('button', { name: 'Nouvelle tenue' }).click();
await page.getByRole('button', { name: 'Sur le mannequin' }).click();
await page.locator('.board').waitFor();
await page.locator('.pal-item', { hasText: 'Peter' }).click();
await page.locator('.piece').first().waitFor();
await page.locator('.pal-item', { hasText: 'Othello' }).filter({ has: page.locator('img') }).first().click();
await page.locator('.pal-item', { hasText: 'Bottes hautes camel' }).click();
await page.waitForTimeout(300);
assert(await page.locator('.piece').count() === 3, '3 pièces');
// déplacement de la pièce sélectionnée (bottes)
await page.locator('.board').scrollIntoViewIfNeeded();
const sel = page.locator('.piece.sel');
const b0 = await sel.boundingBox();
await page.mouse.move(b0.x + b0.width / 2, b0.y + b0.height / 2);
await page.mouse.down();
await page.mouse.move(b0.x + b0.width / 2 + 30, b0.y + b0.height / 2 + 10, { steps: 5 });
await page.mouse.up();
const b1 = await page.locator('.piece.sel').boundingBox();
console.log('  b0', JSON.stringify(b0), 'b1', JSON.stringify(b1)); assert(Math.abs(b1.x - b0.x - 30) < 4, 'déplacement');
// redimensionnement par la poignée
const hnd = await page.locator('.h-resize').boundingBox();
await page.mouse.move(hnd.x + 13, hnd.y + 13); await page.mouse.down();
await page.mouse.move(hnd.x + 43, hnd.y + 43, { steps: 5 }); await page.mouse.up();
const b2 = await page.locator('.piece.sel').boundingBox();
assert(b2.width > b1.width * 1.1, 'redimensionnement');
await page.getByRole('button', { name: 'Derrière' }).click();
await page.getByText('Enregistrée', { exact: true }).waitFor({ timeout: 8000 });
await page.locator('.chip', { hasText: 'Accessoires assortis' }).click();
await page.waitForTimeout(200);
await shot('02-atelier');
const outfitUrl = page.url();
console.log('  tenue :', outfitUrl.split('#')[1]);

step('export PNG de la tenue');
const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Exporter en image' }).click()]);
await dl.saveAs(OUT + 'tenue.png');
console.log('  ', dl.suggestedFilename(), fs.statSync(OUT + 'tenue.png').size, 'octets');
assert(fs.statSync(OUT + 'tenue.png').size > 20000, 'PNG');

step('flat lay');
await page.selectOption('select[aria-label="Type de planche"]', 'flatlay');
await page.waitForTimeout(200);
await shot('03-flatlay');
await page.selectOption('select[aria-label="Type de planche"]', 'mannequin');
await page.getByText('Enregistrée', { exact: true }).waitFor({ timeout: 8000 });

step('OOTD depuis la tenue');
await page.getByRole('button', { name: "Plus d'actions" }).click();
await page.getByRole('button', { name: /J'ai porté cette tenue/ }).click();
await page.getByText('Mon look du jour').waitFor();
assert(await page.locator('span.chip.on').count() === 3, 'pièces reprises de la tenue');
const [fc3] = await Promise.all([page.waitForEvent('filechooser'), page.getByRole('button', { name: /Galerie/ }).click()]);
await fc3.setFiles([FIX + 'IMG_2041.jpg', FIX + 'IMG_2042.jpg']);
await page.locator('.photo-tile img').nth(1).waitFor();
await page.locator('.photo-tile select').nth(1).selectOption('sans-manteau');
await page.locator('.chip', { hasText: '★★★★★' }).click();
await page.locator('.field', { hasText: 'Confort à l\'extérieur' }).locator('.chip', { hasText: 'Idéal' }).click();
await page.getByRole('button', { name: 'Enregistrer' }).click();
await page.getByText('3 port(s) comptés ce jour').waitFor();
await shot('04-look');

step('ports : 2 photos = 1 port par pièce');
await page.locator('.item-card', { hasText: 'Peter' }).click();
await page.getByText('1 port', { exact: true }).waitFor();
await page.getByText('Vue dans 1 look').waitFor();

step('journal et calendrier');
await go(page, '/journal');
await page.getByText('1 look').waitFor();
await shot('05-journal');
await go(page, '/calendrier');
await page.locator('.cal-cell.today .cal-thumb.worn').waitFor();
await shot('06-calendrier');
await page.locator('.cal-cell.today').click();
await page.getByText('Looks du jour').waitFor();
// prévoir la tenue pour demain
await page.getByRole('button', { name: 'Jour suivant' }).click();
await page.getByRole('button', { name: 'Prévoir une tenue' }).click();
await page.locator('dialog .pal-item').first().click();
await page.getByRole('button', { name: "Je l'ai portée" }).waitFor();
await shot('07-jour');

step('export lisible du dressing');
await go(page, '/reglages');
const [dl2] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Exporter le dressing' }).click()]);
await dl2.saveAs(OUT + 'dressing.zip');
const [dl3] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Sauvegarde complète (ZIP)' }).click()]);
await dl3.saveAs(OUT + 'complet.zip');

step('restauration complète sur un nouvel appareil');
const p2 = await newPage();
await go(p2, '/reglages');
const [fc4] = await Promise.all([p2.waitForEvent('filechooser'), p2.getByRole('button', { name: 'Restaurer une sauvegarde…' }).click()]);
await fc4.setFiles(OUT + 'complet.zip');
const summary = await p2.locator('dialog p').first().innerText();
console.log('  ', summary);
assert(/1 tenue/.test(summary) && /1 look/.test(summary), 'tenue et look dans la sauvegarde');
await p2.getByRole('button', { name: 'Fusionner' }).click();
await p2.getByText('Restauration terminée').waitFor();
await go(p2, '/tenues');
await p2.locator('.item-card').first().waitFor();
await go(p2, '/journal');
await p2.getByText('1 look').waitFor();

step('import du dressing lisible sur un appareil vide');
const p3 = await newPage();
await go(p3, '/dressing');
await p3.getByRole('button', { name: 'Exporter / importer' }).click();
const [fc5] = await Promise.all([p3.waitForEvent('filechooser'), p3.getByRole('button', { name: /Importer un dressing/ }).click()]);
await fc5.setFiles(OUT + 'dressing.zip');
const t = await p3.locator('.toast', { hasText: 'fiche(s) créée(s)' }).innerText();
console.log('  ', t.replace(/\n/g, ' '));
await go(p3, '/dressing');
await p3.fill('input[type=search]', 'peter');
await p3.waitForTimeout(400);
await p3.locator('.item-card').first().click();
await p3.getByText('détourée ✓').waitFor();

step('restauration d\'une sauvegarde du lot 1');
const p4 = await newPage();
await go(p4, '/reglages');
const [fc6] = await Promise.all([p4.waitForEvent('filechooser'), p4.getByRole('button', { name: 'Restaurer une sauvegarde…' }).click()]);
await fc6.setFiles(FIX + 'sauvegarde-v0.1.0.zip');
await p4.getByRole('button', { name: 'Tout remplacer' }).click();
await p4.getByRole('button', { name: 'Remplacer' }).click();
await p4.getByText('Restauration terminée').waitFor();

step('bureau');
const d = await newPage({ viewport: { width: 1366, height: 900 } });
await go(d, '/reglages');
const [fc7] = await Promise.all([d.waitForEvent('filechooser'), d.getByRole('button', { name: 'Restaurer une sauvegarde…' }).click()]);
await fc7.setFiles(OUT + 'complet.zip');
await d.getByRole('button', { name: 'Fusionner' }).click();
await d.getByText('Restauration terminée').waitFor();
await go(d, outfitUrl.split('#')[1]);
await d.locator('.piece').first().waitFor();
await d.waitForTimeout(500);
await d.screenshot({ path: `${OUT}lot2-08-atelier-bureau.png` });
await go(d, '/');
await d.getByText('Derniers looks').waitFor();
await d.screenshot({ path: `${OUT}lot2-09-accueil-bureau.png` });

step('aucun « null » / « undefined » affiché');
for (const r of ['/', '/dressing', '/tenues', '/journal', '/calendrier', '/reglages', '/envies', outfitUrl.split('#')[1]]) {
  await go(d, r);
  await d.waitForTimeout(700);
  const txt = await d.evaluate(() => document.querySelector('#main').innerText);
  assert(!/\b(null|undefined|NaN)\b/.test(txt), `texte parasite sur ${r}`);
}
const firstLook = await d.evaluate(() => document.querySelector('a[href^="#/looks/"]')?.getAttribute('href'));
await go(d, '/journal'); await d.waitForTimeout(500);
await d.locator('a.look-card').first().click(); await d.waitForTimeout(700);
assert(!/\b(null|undefined|NaN)\b/.test(await d.evaluate(() => document.querySelector('#main').innerText)), 'texte parasite sur le look');

await browser.close();
console.log(errors.length ? 'ERREURS:\n' + errors.join('\n') : 'Aucune erreur JS.');
if (errors.length) process.exit(1);
