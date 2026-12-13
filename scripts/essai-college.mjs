// Essai collège et filtre de niveau : node scripts/essai-college.mjs <dossier>
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import { mkdtempSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const OUT = process.argv[2];
mkdirSync(OUT, { recursive: true });
const PORT = 3298;
const srv = spawn(process.execPath, ['server/index.js', '--port', String(PORT)], { env: { ...process.env, INTERNATE_DATA: mkdtempSync(join(tmpdir(), 'int-col-')) }, stdio: 'ignore' });
for (let i = 0; i < 60; i++) { try { await fetch(`http://localhost:${PORT}`); break; } catch { await new Promise((r) => { setTimeout(r, 100); }); } }
const br = await chromium.launch({ channel: 'chrome', headless: true });
const pb = [];
try {
  const p = await br.newPage({ viewport: { width: 1360, height: 900 }, baseURL: `http://localhost:${PORT}` });
  p.on('pageerror', (e) => pb.push(e.message));
  p.on('console', (m) => m.type() === 'error' && pb.push(m.text()));
  await p.goto('/');
  await p.locator('#comprendre').scrollIntoViewIfNeeded();
  await p.getByRole('button', { name: 'Collège' }).first().click();
  await p.waitForTimeout(400);
  await p.locator('#comprendre').screenshot({ path: join(OUT, 'accueil-comprendre.png') });
  for (const o of ['brevet', 'fractions']) {
    await p.goto(`/labo?o=${o}&m=mathematiques`);
    await p.locator('.lab-onglets').waitFor({ timeout: 8000 });
    await p.waitForTimeout(400);
    await p.screenshot({ path: join(OUT, `${o}.png`), fullPage: true });
  }
  await p.getByRole('button', { name: 'Calculer' }).click();
  await p.waitForTimeout(300);
  await p.screenshot({ path: join(OUT, 'fractions-calcul.png'), fullPage: true });
  await p.goto('/labo?o=brevet&m=francais');
  await p.getByRole('button', { name: 'Ancien barème (800 points)' }).click();
  await p.waitForTimeout(300);
  await p.screenshot({ path: join(OUT, 'brevet-ancien.png'), fullPage: true });
  // Un élève de 3e
  await p.goto('/inscription');
  await p.locator('input[autocomplete=given-name]').fill('Test');
  await p.locator('input[autocomplete=family-name]').fill('Collège');
  await p.locator('input[type=email]').fill('test-college@exemple.test');
  await p.locator('input[type=password]').first().fill('motdepasse-essai-123');
  await p.locator('select').first().selectOption('3e');
  await p.screenshot({ path: join(OUT, 'inscription.png') });
  await p.locator('form button.plein, form button[type=submit]').first().click();
  await p.waitForTimeout(1500);
  await p.goto('/outils');
  await p.waitForTimeout(800);
  const avant = await p.locator('.tl, .vitrine a').count();
  await p.locator('.bascule-ligne input').check();
  await p.waitForLoadState('load');
  await p.waitForTimeout(1200);
  const apres = await p.locator('.tl, .vitrine a').count();
  console.log('tuiles avant', avant, 'après', apres);
  await p.screenshot({ path: join(OUT, 'outils-3e.png') });
  await p.goto('/tableau-de-bord');
  await p.waitForTimeout(1200);
  await p.screenshot({ path: join(OUT, 'bord-3e.png') });
  await p.goto('/parametres#scolarite');
  await p.waitForTimeout(1000);
  await p.screenshot({ path: join(OUT, 'parametres.png'), fullPage: true });
} catch (e) { pb.push(`ÉCHEC : ${e.message.split('\n')[0]}`); }
await br.close();
srv.kill();
console.log(pb.length ? pb.join('\n') : 'aucune erreur');
