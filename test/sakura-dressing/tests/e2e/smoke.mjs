import { chromium, devices } from 'playwright';
import fs from 'node:fs';
const BASE = process.env.BASE_URL || 'http://localhost:8080/';
const CHROME = process.env.CHROME_PATH; // facultatif
const FIX = new URL('./fixtures/', import.meta.url).pathname;
const OUT = new URL('./out/', import.meta.url).pathname; fs.mkdirSync(OUT, { recursive: true });
const errors = [];
const browser = await chromium.launch(CHROME ? { executablePath: CHROME } : {});
const ctx = await browser.newContext({ ...devices['iPhone 13'], acceptDownloads: true, hasTouch: false, isMobile: true });
const page = await ctx.newPage();
page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
page.on('dialog', (d) => d.dismiss());
const step = (s) => console.log('▶', s);
const go = (path) => page.evaluate((p) => { location.hash = p; }, path);
const shot = (n) => page.screenshot({ path: OUT + `shot-${n}.png` });

step('accueil vide');
await page.goto(BASE);
await page.getByText('Bienvenue dans ton dressing').waitFor();
await shot('01-accueil-vide');

step('chargement démo');
await page.getByRole('button', { name: 'Charger les exemples' }).click();
await page.getByText('Peu portés').waitFor();
await shot('02-accueil-demo');

step('dressing + filtres');
await page.click('a[data-path="/dressing"]');
await page.getByText('20 pièces').waitFor();
await page.fill('input[type=search]', 'etienne');
await page.waitForTimeout(300);
const n1 = await page.locator('.grid-items .item-card').count();
if (n1 !== 1) throw new Error('recherche: ' + n1);
await page.fill('input[type=search]', ''); await page.waitForTimeout(300);
await page.selectOption('select[aria-label="Catégorie"]', 'jupes');
await page.waitForTimeout(100);
const n2 = await page.locator('.grid-items .item-card').count();
if (n2 !== 3) throw new Error('filtre jupes: ' + n2);
await page.selectOption('select[aria-label="Catégorie"]', '');
await shot('03-dressing');

step('ajout vêtement avec photos');
await page.click('a[data-path="/ajouter"]');
await page.getByRole('button', { name: 'Un vêtement', exact: true }).click();
await page.getByText('Ajouter un vêtement').first().waitFor();
// enregistrement sans nom -> erreur
await page.getByRole('button', { name: 'Ajouter au dressing' }).click();
await page.locator('.errors').waitFor();
await page.fill('input[placeholder="ex. Othello"]', 'Gilet test');
await page.fill('input[placeholder="ex. Sézane"]', 'Sézane');
const [fc] = await Promise.all([page.waitForEvent('filechooser'), page.getByRole('button', { name: /Galerie/ }).click()]);
await fc.setFiles([FIX + 'pull.jpg', FIX + 'jupe.png']);
await page.locator('.photo-tile img').nth(1).waitFor();
await page.locator('details.group summary', { hasText: 'Achat' }).click();
await page.fill('input[placeholder="ex. 108"]', '108,50');
await page.locator('details.group summary', { hasText: 'Matière' }).click();
await page.getByRole('button', { name: 'Ajouter une matière' }).click();
await page.fill('input[aria-label="Matière"]', 'laine');
await page.fill('input[aria-label="Pourcentage"]', '100');
await shot('04-formulaire');
await page.getByRole('button', { name: 'Ajouter au dressing' }).click();
await page.getByRole('button', { name: "Porté aujourd'hui" }).waitFor();
const imgSrc = await page.locator('.gallery-main img').getAttribute('src');
if (!imgSrc?.startsWith('blob:')) throw new Error('photo absente');
const dims = await page.locator('.gallery-main img').evaluate((i) => new Promise((r) => i.complete ? r([i.naturalWidth, i.naturalHeight]) : (i.onload = () => r([i.naturalWidth, i.naturalHeight]))));
console.log('  photo compressée :', dims);
if (Math.max(...dims) > 1600) throw new Error('compression');

step('port + coût par port');
await page.getByRole('button', { name: "Porté aujourd'hui" }).click();
await page.getByText('1 port').first().waitFor();
await page.getByRole('button', { name: "Porté aujourd'hui" }).click();
await page.getByText('Déjà enregistré').waitFor();
const cpw = await page.locator('.tile').nth(2).innerText();
console.log('  CPP :', cpw.replace(/\n/g, ' '));
if (!cpw.includes('108,50')) throw new Error('coût par port attendu 108,50 €');
await shot('05-fiche');

step('persistance après rechargement');
const url = page.url();
await page.reload();
await page.getByText('Gilet test').first().waitFor();
await page.locator('.gallery-main img').waitFor();

step('duplication couleur');
await page.getByRole('button', { name: 'Dupliquer dans une autre couleur' }).click();
await page.fill('input[aria-label="Couleur commerciale"]', 'Écru');
await page.getByRole('button', { name: 'Créer la copie' }).click();
await page.getByText('Modifier « Gilet test »').waitFor();
await page.getByRole('button', { name: 'Enregistrer' }).click();
await page.getByRole('button', { name: "Porté aujourd'hui" }).waitFor();

step('wishlist + achat');
await go('/envies');
await page.locator('.name', { hasText: 'Solène bois de rose strass' }).waitFor();
const total = await page.locator('.page-head .sub').innerText();
console.log('  ', total);
if (!/1.200,00/.test(total)) throw new Error('total wishlist');
await page.locator('.name', { hasText: 'Othello écru' }).click();
await page.getByRole('button', { name: 'Acheté !' }).click();
await page.fill('input[placeholder="Prix réellement payé"]', '96');
await page.getByRole('button', { name: 'Ajouter au dressing' }).click();
await page.getByText('Modifier « Othello écru »').waitFor();
await shot('06-envie-achetee');

step('export ZIP');
await go('/reglages');
const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Sauvegarde complète (ZIP)' }).click()]);
const zipPath = OUT + 'backup.zip';
await dl.saveAs(zipPath);
console.log('  ZIP :', dl.suggestedFilename(), fs.statSync(zipPath).size, 'octets');
const [dlc] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Tableau des vêtements (CSV)' }).click()]);
await dlc.saveAs(OUT + 'export.csv');
await shot('07-reglages');

step('effacement total puis restauration');
await page.getByRole('button', { name: 'Tout effacer sur cet appareil…' }).click();
await page.getByRole('button', { name: 'Tout effacer', exact: true }).click();
await page.getByText('Données effacées').waitFor();
await page.click('a[data-path="/dressing"]');
await page.getByText('Ton dressing est vide').waitFor();
await go('/reglages');
const [fc2] = await Promise.all([page.waitForEvent('filechooser'), page.getByRole('button', { name: 'Restaurer une sauvegarde…' }).click()]);
await fc2.setFiles(zipPath);
await page.getByText('Restaurer cette sauvegarde ?').waitFor();
const summaryTxt = await page.locator('dialog p').first().innerText();
console.log('  ', summaryTxt);
await page.getByRole('button', { name: 'Fusionner' }).click();
await page.getByText('Restauration terminée').waitFor();
await page.click('a[data-path="/dressing"]');
await page.getByText('23 pièces').waitFor();
await page.locator('.item-card', { hasText: 'Gilet test' }).filter({ has: page.locator('.ph img') }).first().click();
await page.locator('.gallery-main img').waitFor();
await page.getByText('1 port').first().waitFor();

step('mode sombre + bureau');
await go('/reglages');
await page.getByRole('button', { name: 'Sombre' }).click();
await page.click('a[data-path="/"]');
await page.getByText('Peu portés').waitFor();
await shot('08-sombre');

const desk = await browser.newContext({ viewport: { width: 1366, height: 860 } });
const p2 = await desk.newPage();
p2.on('pageerror', (e) => errors.push('pageerror(desk): ' + e.message));
await p2.goto(BASE);
await p2.getByRole('button', { name: 'Charger les exemples' }).click();
await p2.getByText('Peu portés').waitFor();
await p2.click('a[data-path="/dressing"]');
await p2.getByText('20 pièces').waitFor();
await p2.screenshot({ path: OUT + 'shot-09-bureau.png' });

await browser.close();
console.log(errors.length ? 'ERREURS:\n' + errors.join('\n') : 'Aucune erreur JS.');
if (errors.length) process.exit(1);
