// Parcours complet du Coach dans un vrai Chrome : node tests/e2e/coach.mjs
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { controler } from './controle.mjs';

const PORT = 3297;
const SHOTS = process.env.SHOTS || join(tmpdir(), 'internate-coach');
mkdirSync(SHOTS, { recursive: true });
const dir = mkdtempSync(join(tmpdir(), 'internate-coach-'));
const srv = spawn(process.execPath, ['server/index.js', '--port', String(PORT)], { env: { ...process.env, INTERNATE_DATA: dir }, stdio: 'ignore' });
const U = `http://localhost:${PORT}`;
for (let i = 0; i < 60; i++) { try { await fetch(U); break; } catch { await new Promise((r) => { setTimeout(r, 100); }); } }
const br = await chromium.launch({ channel: 'chrome', headless: true });
const pb = [];
const suivre = (p) => { p.on('pageerror', (e) => pb.push(`[${p.url()}] ${e.message}`)); p.on('console', (m) => { if (m.type() === 'error') pb.push(`[${p.url()}] console : ${m.text()}`); }); };

/** Répond à une série (au hasard : on clique ou on tape « 1 »). */
async function repondre(p, n) {
  let fait = 0;
  for (let i = 0; i < n; i++) {
    const q = p.locator('.lab-quiz').first();
    await p.locator('.lab-quiz, .lab-bilan').first().waitFor({ timeout: 5000 });
    if (await p.locator('.lab-bilan').count()) break;
    const b = q.locator('.qcm-reps button:enabled');
    if (await b.count()) await b.nth(i % 2).click();
    else { await q.locator('.lab-rep').fill('1'); await q.locator('.lab-form button').click(); }
    const suite = p.locator('.lab-suite .btn.plein');
    await suite.waitFor({ timeout: 5000 });
    await suite.click();
    fait += 1;
  }
  return fait;
}

let ok = 0;
let page;
let total = 0;
const etape = async (nom, fn) => { try { await fn(); ok += 1; console.log(`✔ ${nom}`); } catch (e) { await page?.screenshot({ path: join(SHOTS, `echec-${nom.replace(/[^a-z]+/gi, '-')}.png`) }).catch(() => {}); pb.push(`${nom} : ${e.message.split('\n')[0]}`); console.log(`✖ ${nom}`); } };

for (const [v, opt, theme] of [['nuit', { viewport: { width: 1440, height: 900 } }, 'nuit'], ['jour', { viewport: { width: 1180, height: 820 } }, 'jour'], ['mobile', { viewport: { width: 360, height: 780 }, hasTouch: true, isMobile: true }, 'nuit']]) {
  const ctx = await br.newContext({ baseURL: U, locale: 'fr-FR', ...opt });
  await ctx.addInitScript((t) => localStorage.setItem('internate:theme', t), theme);
  const p = await ctx.newPage();
  suivre(p);
  page = p;
  await etape(`${v} : Coach vide`, async () => {
    await p.goto('/labo?o=coach');
    await p.locator('.co-hero').waitFor({ timeout: 8000 });
    assert.match(await p.locator('.co-hero h2').innerText(), /première séance/);
    for (const x of await controler(p)) pb.push(`coach vide ${v} : ${x}`);
  });
  await etape(`${v} : un entraînement nourrit le Coach`, async () => {
    await p.goto('/labo?o=derivees&m=mathematiques');
    await p.locator('#onglet-jeu').click();
    await p.getByRole('button', { name: /Série rapide/ }).click();
    total = await repondre(p, 10);
    await p.locator('.lab-bilan').waitFor();
    await p.goto('/labo?o=coach');
    await p.locator('.co-hero').waitFor();
    assert.equal(await p.locator('.co-anneau b').innerText(), String(total));
    assert.ok(await p.locator('.co-notion').count() >= 1);
  });
  await etape(`${v} : une séance du Coach`, async () => {
    await p.getByRole('button', { name: 'Lancer ma séance' }).click();
    await p.locator('.co-tag').first().waitFor();
    total += await repondre(p, 10);
    await p.locator('.lab-bilan').waitFor();
    await p.getByRole('button', { name: 'Nouvelle série' }).click();
    await p.locator('.co-hero').waitFor();
    assert.equal(await p.locator('.co-anneau b').innerText(), String(total));
    await p.waitForTimeout(400);
    await p.screenshot({ path: join(SHOTS, `coach-${v}.png`), fullPage: v !== 'mobile' });
    for (const x of await controler(p)) pb.push(`coach ${v} : ${x}`);
  });
  await etape(`${v} : date d’examen et objectif`, async () => {
    const d = new Date(Date.now() + 3 * 864e5).toISOString().slice(0, 10);
    await p.getByLabel('Date de l’examen').fill(d);
    await p.getByLabel('Date de l’examen').dispatchEvent('change');
    await p.waitForTimeout(500);
    assert.match(await p.locator('.co-bas').innerText(), /J − 3/);
    await p.reload();
    await p.locator('.co-hero').waitFor();
    assert.match(await p.locator('.co-bas').innerText(), /J − 3/);
  });
  await ctx.close();
}
await br.close();
const fini = new Promise((r) => { srv.on('exit', r); });
srv.kill();
await fini;
try { rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { /* dossier temporaire : le système le nettoiera */ }
if (pb.length) { console.log(`\n${pb.length} problème(s) :`); for (const x of pb) console.log(` - ${x}`); process.exitCode = 1; } else console.log(`\n${ok} étapes réussies.`);
