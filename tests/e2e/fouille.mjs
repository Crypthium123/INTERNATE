// Fouille de fond en comble : chaque outil est malmené (curseurs aux extrêmes, tous les boutons,
// valeurs piégées dans les champs), et l'on traque les erreurs et les valeurs absurdes affichées.
// node tests/e2e/fouille.mjs [outil]
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { LABOS } from '../../src/data/labos.js';

const [part, parts] = (process.env.PART || '0/1').split('/').map(Number);
const PORT = 3296 - part;
const SHOTS = process.env.SHOTS || join(tmpdir(), 'internate-fouille');
mkdirSync(SHOTS, { recursive: true });
const dir = mkdtempSync(join(tmpdir(), 'internate-fouille-'));
const srv = spawn(process.execPath, ['server/index.js', '--port', String(PORT)], { env: { ...process.env, INTERNATE_DATA: dir }, stdio: 'ignore' });
const U = `http://localhost:${PORT}`;
for (let i = 0; i < 60; i++) { try { await fetch(U); break; } catch { await new Promise((r) => { setTimeout(r, 100); }); } }
const br = await chromium.launch({ channel: 'chrome', headless: true });
const ctx = await br.newContext({ baseURL: U, locale: 'fr-FR', viewport: { width: 1280, height: 860 } });
await ctx.addInitScript(() => { localStorage.setItem('internate:theme', 'nuit'); window.speechSynthesis && (window.speechSynthesis.speak = () => {}); });
const pb = [];
let ou = '';
let p;
// Une page neuve de temps en temps (et après un plantage), pour que chaque outil parte d'un navigateur propre.
async function nouvellePage() {
  await p?.close().catch(() => {});
  p = await ctx.newPage();
  p.setDefaultTimeout(2500);
  p.on('pageerror', (e) => pb.push(`${ou} : erreur JS : ${e.message.split('\n')[0]}`));
  p.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|net::ERR|favicon|youtube|wikimedia|ytimg/i.test(m.text())) pb.push(`${ou} : console : ${m.text().slice(0, 160)}`); });
  p.on('crash', () => pb.push(`${ou} : la page a planté`));
  p.on('dialog', (d) => d.dismiss().catch(() => {}));
  await p.route(/^https?:\/\/(?!localhost)/, (r) => r.abort());
}
await nouvellePage();

const PIEGES = ['', '0', '-1', '1e309', 'abc', '3,5', '((', 'x^2', '999999999999', 'é'.repeat(300), '<b>gras</b>'];
const ABSURDE = /\bNaN\b|\bundefined\b|\bnull\b|\[object Object\]|(?<![a-zé])Infinity(?![a-z])|\b-?Infinity\b/;

/** Texte visible de l'outil qui contient une valeur absurde. */
async function absurde() {
  return p.evaluate((src) => {
    const re = new RegExp(src);
    const z = document.querySelector('.lab-zone');
    if (!z) return null;
    const w = document.createTreeWalker(z, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      const el = n.parentElement;
      if (!el || el.closest('textarea, input, .katex-mathml, script, style, code, pre, .rx-vue, .lab-code, .lab-sortie') || !el.offsetParent) continue;
      if (re.test(n.textContent)) return n.textContent.trim().slice(0, 120);
    }
    return null;
  }, ABSURDE.source);
}

const verifier = async (quoi) => { const a = await absurde(); if (a) pb.push(`${ou} : valeur absurde après ${quoi} : « ${a} »`); };
const seul = process.argv[2];
let n = 0;
const t0 = Date.now();
for (const [k, l] of LABOS.entries()) {
  if (seul && l.id !== seul) continue;
  if (!seul && k % parts !== part) continue;
  if (n && n % 8 === 0) await nouvellePage();
  if (l.grand) continue; // les studios 3D sont couverts par run.mjs
  ou = l.id;
  const m = l.mats[0];
  try {
    await p.goto(`/labo?o=${l.id}${m ? `&m=${m}` : ''}`);
    await p.locator('.lab-zone > *:not(.tournis)').first().waitFor({ timeout: 8000 });
    await p.waitForTimeout(150);
    await verifier('l’ouverture');
    // 1. Curseurs : minimum, maximum, milieu.
    const curseurs = p.locator('.lab-zone input[type=range]');
    const nc = Math.min(await curseurs.count(), 12);
    for (const pos of ['min', 'max', 'mid']) {
      for (let i = 0; i < nc; i++) {
        const c = curseurs.nth(i);
        if (!(await c.isVisible().catch(() => false))) continue;
        await c.evaluate((el, ou2) => { const a = Number(el.min || 0); const b = Number(el.max || 100); el.value = ou2 === 'min' ? a : ou2 === 'max' ? b : (a + b) / 2; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); }, pos).catch(() => {});
      }
      await p.waitForTimeout(60);
      await verifier(`curseurs au ${pos}`);
    }
    // 2. Listes déroulantes : chaque option.
    const listes = p.locator('.lab-zone select');
    for (let i = 0; i < Math.min(await listes.count(), 6); i++) {
      const s = listes.nth(i);
      if (!(await s.isVisible().catch(() => false))) continue;
      const opts = await s.locator('option').evaluateAll((os) => os.map((o) => o.value)).catch(() => []);
      for (const v of opts.slice(0, 8)) { await s.selectOption(v).catch(() => {}); await p.waitForTimeout(30); }
      await verifier('les listes');
    }
    // 3. Champs de texte : valeurs piégées.
    const champs = p.locator('.lab-zone input[type=text], .lab-zone input:not([type]), .lab-zone input[type=number], .lab-zone textarea');
    const nchamps = Math.min(await champs.count(), 5);
    for (let i = 0; i < nchamps; i++) {
      const c = champs.nth(i);
      if (!(await c.isVisible().catch(() => false)) || !(await c.isEditable().catch(() => false))) continue;
      const avant = await c.inputValue().catch(() => '');
      for (const v of PIEGES) { await c.fill(v).catch(() => {}); await c.dispatchEvent('change').catch(() => {}); await c.press('Enter').catch(() => {}); await p.waitForTimeout(25); const a = await absurde(); if (a) { pb.push(`${ou} : valeur absurde avec « ${v.slice(0, 20)} » : « ${a} »`); break; } }
      await c.fill(avant).catch(() => {}); await c.dispatchEvent('change').catch(() => {});
    }
    // 4. Boutons (sauf ceux qui quittent la page) : on clique tout, deux fois.
    for (let tour = 0; tour < 2; tour++) {
      const boutons = p.locator('.lab-zone button:visible');
      const nb = Math.min(await boutons.count(), 40);
      for (let i = 0; i < nb; i++) {
        const b = boutons.nth(i);
        const txt = (await b.innerText().catch(() => '')).trim();
        if (/imprimer|télécharger|exporter|plein écran|micro|enregistrer ma voix/i.test(txt)) continue;
        if (!(await b.isEnabled().catch(() => false))) continue;
        await b.click({ timeout: 400 }).catch(() => {});
        if (!p.url().includes(`o=${l.id}`)) { await p.goBack().catch(() => {}); await p.locator('.lab-zone > *:not(.tournis)').first().waitFor({ timeout: 8000 }).catch(() => {}); break; }
      }
      await p.waitForTimeout(120);
      await verifier(`les boutons (tour ${tour + 1})`);
    }
    // 5. Les onglets du cadre : cours, entraînement, notes.
    for (const o of ['cours', 'jeu', 'notes']) {
      const b = p.locator(`#onglet-${o}`);
      if (await b.count()) { await b.click().catch(() => {}); await p.waitForTimeout(100); }
    }
    n += 1;
  } catch (e) {
    pb.push(`${ou} : ${e.message.split('\n')[0]}`);
    await p.screenshot({ path: join(SHOTS, `${l.id}.png`) }).catch(() => {});
    await nouvellePage();
  }
}
await br.close();
const fini = new Promise((r) => { srv.on('exit', r); });
srv.kill();
await fini;
try { rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { /* temporaire */ }
const uniques = [...new Set(pb)];
console.log(`${n} outils fouillés en ${Math.round((Date.now() - t0) / 1000)} s.`);
if (uniques.length) { console.log(`\n${uniques.length} problème(s) :`); for (const x of uniques) console.log(` - ${x}`); process.exitCode = 1; } else console.log('Aucun problème.');
