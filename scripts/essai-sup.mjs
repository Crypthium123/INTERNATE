import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const srv = spawn(process.execPath, ['server/index.js', '--port', '3295'], { env: { ...process.env, INTERNATE_DATA: mkdtempSync(join(tmpdir(), 'internate-sup-')) }, stdio: 'ignore' });
const U = 'http://localhost:3295';
for (let i = 0; i < 60; i++) { try { await fetch(U); break; } catch { await new Promise((r) => { setTimeout(r, 100); }); } }
const br = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=d3d11'] });
const p = await (await br.newContext({ baseURL: U, viewport: { width: 1440, height: 900 }, locale: 'fr-FR' })).newPage();
p.on('pageerror', (e) => console.log('ERREUR', p.url(), e.message));
try {
  await p.goto('/'); await p.locator('.monde').scrollIntoViewIfNeeded(); await p.waitForTimeout(4000); await p.screenshot({ path: '../vit/a-globe.png' });
  await p.locator('#outils').evaluate((e) => e.scrollIntoView()); await p.waitForTimeout(1200); await p.screenshot({ path: '../vit/a-outils.png' });
  await p.setViewportSize({ width: 375, height: 800 }); await p.locator('.monde').evaluate((e) => e.scrollIntoView()); await p.waitForTimeout(1500); await p.screenshot({ path: '../vit/a-mobile.png' }); console.log('large', await p.evaluate(() => document.documentElement.scrollWidth)); await p.setViewportSize({ width: 1440, height: 900 });
  await p.goto('/inscription'); await p.getByLabel('Prénom').fill('Ana'); await p.getByLabel('Nom', { exact: true }).fill('Test'); await p.getByLabel('Email').fill('ana@test.fr'); await p.getByLabel('Mot de passe', { exact: true }).fill('motdepasse1');
  await p.getByLabel(/Tu es en/).selectOption('bac2'); await p.getByLabel('Dans quoi ?').selectOption('droit'); await p.screenshot({ path: '../vit/b0.png' }); await p.getByRole('button', { name: 'Créer mon compte' }).click(); await p.waitForTimeout(1500);
  for (const [n, u] of [['b1', '/tableau-de-bord'], ['b2', '/matieres'], ['b3', '/matieres?m=droit'], ['b4', '/cours?nouveau'], ['b5', '/outils'], ['b6', '/profil'], ['b7', '/sites']]) { await p.goto(u); await p.waitForTimeout(1300); await p.screenshot({ path: `../vit/${n}.png` }); }
  await p.goto('/parametres'); await p.getByLabel('Année').selectOption('1ere'); await p.waitForTimeout(700); console.log(JSON.stringify(await p.evaluate(async () => { const { user } = await (await fetch('/api/me')).json(); return [user.annee, user.filiere]; })), await p.getByLabel('Filière').locator('option').allTextContents());
  await p.goto('/aide'); console.log((await p.locator('main').innerText()).match(/lycé[^.]*\./gi));
} catch (e) { console.log(e.message); }
await br.close(); srv.kill();
