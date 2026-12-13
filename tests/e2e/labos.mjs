// Ouvre chaque outil de matière dans un vrai Chrome : node tests/e2e/labos.mjs
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { controler } from './controle.mjs';
import { LABOS } from '../../src/data/labos.js';

const PORT = 3298;
const SHOTS = process.env.SHOTS || join(tmpdir(), 'internate-labos');
mkdirSync(SHOTS, { recursive: true });
const dir = mkdtempSync(join(tmpdir(), 'internate-labos-'));
const srv = spawn(process.execPath, ['server/index.js', '--port', String(PORT)], { env: { ...process.env, INTERNATE_DATA: dir }, stdio: 'ignore' });
const U = `http://localhost:${PORT}`;
for (let i = 0; i < 60; i++) { try { await fetch(U); break; } catch { await new Promise((r) => { setTimeout(r, 100); }); } }
const br = await chromium.launch({ channel: 'chrome', headless: true });
const pb = [];
const suivre = (p) => { p.on('pageerror', (e) => !e.message.includes('sandboxed') && pb.push(`[${p.url()}] ${e.message}`)); p.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('sandboxed')) pb.push(`[${p.url()}] ${m.text()}`); }); };
const seul = process.argv[2];
const VUES = [['nuit', { viewport: { width: 1440, height: 900 } }, 'nuit'], ['jour', { viewport: { width: 1180, height: 820 } }, 'jour'], ['mobile', { viewport: { width: 360, height: 780 }, hasTouch: true, isMobile: true }, 'nuit'], ['petit', { viewport: { width: 320, height: 700 } }, 'jour']];
const sujets = [];
for (const l of LABOS) for (const m of l.mats.length && l.module === 'langues' ? l.mats : [l.mats[0]]) sujets.push([l, m]);
for (const [v, opt, theme] of VUES) {
  const ctx = await br.newContext({ baseURL: U, locale: 'fr-FR', ...opt });
  await ctx.addInitScript((t) => localStorage.setItem('internate:theme', t), theme);
  const p = await ctx.newPage();
  suivre(p);
  for (const [l, m] of [...sujets, [{ id: 'outils' }]]) {
    if (seul && l.id !== seul) continue;

    const nom = `${l.id}${m ? `-${m}` : ''}-${v}`;
    try {
      await p.goto(l.id === 'outils' ? '/outils' : `/labo?o=${l.id}${m ? `&m=${m}` : ''}`);
      if (l.id !== 'outils') await p.locator('.lab-zone > *:not(.tournis)').first().waitFor({ timeout: 8000 });
      if (await p.locator('.lab-zone .vide').count()) throw new Error('outil en panne');
      await p.waitForTimeout(v === 'nuit' ? 500 : 250);
      if (v === 'nuit' || v === 'mobile') await p.screenshot({ path: join(SHOTS, `${nom}.png`), fullPage: v === 'nuit' });
      for (const x of await controler(p)) pb.push(`${nom} : ${x}`);
      // chaque choix et chaque curseur, sans plantage
      if (v === 'nuit' && l.id !== 'outils') {
        const n = Math.min(await p.locator('.lab-zone .choix button, .lab-zone .cats button').count(), 14);
        for (let i = 0; i < n; i++) { const b = p.locator('.lab-zone .choix button, .lab-zone .cats button').nth(i); if (await b.isVisible().catch(() => false)) await b.click({ timeout: 2000 }).catch((e) => pb.push(`${nom} bouton ${i} : ${e.message.split('\n')[0]}`)); await p.waitForTimeout(60); const d = p.locator('dialog[open]'); if (await d.count()) await p.keyboard.press('Escape'); }
        const r = p.locator('.lab-zone input[type=range]');
        for (let i = 0; i < await r.count(); i++) { if (!(await r.nth(i).isVisible())) continue; await r.nth(i).press('Home'); await r.nth(i).press('End'); }
        for (let i = 0; i < 3; i++) { const q = p.locator('.lab-zone .qcm-reps button:enabled').first(); if (await q.count()) { await q.click(); await p.locator('.lab-suite .btn').click(); } }
        for (const x of await controler(p)) pb.push(`${nom} après : ${x}`);
        const mauvais = await p.locator('.lab-zone').innerText();
        if (/NaN|undefined|\[object|Infinity/.test(mauvais)) pb.push(`${nom} : ${/.{0,40}(NaN|undefined|\[object|Infinity).{0,30}/.exec(mauvais)[0]}`);
      }
    } catch (e) { pb.push(`${nom} : ${e.message.split('\n')[0]}`); }
  }
  await ctx.close();
}
if (!seul) {
  const p = await (await br.newContext({ baseURL: U, viewport: { width: 1440, height: 900 }, acceptDownloads: true })).newPage();
  suivre(p);
  const etape = async (nom, fn) => { try { await fn(); console.log('✔', nom); } catch (e) { pb.push(`${nom} : ${e.message.split('\n').slice(0, 4).join(' ')}`); } };
  const T = (s, x) => p.locator(s).filter({ hasText: x }).first().waitFor({ timeout: 45000 });
  await etape('python : libre, entrées, erreur, boucle infinie, exercice', async () => {
    await p.goto('/labo?o=python&m=nsi');
    const c = p.locator('.lab-code');
    await p.getByRole('button', { name: 'Lancer' }).click(); await T('.lab-sortie', 'Salut Camille 2');
    await c.fill('n = int(input("Age ? "))\nprint(n * 2)\nimport math\nprint(math.sqrt(16))'); await p.getByLabel('Entrées').fill('21'); await p.getByRole('button', { name: 'Lancer' }).click(); await T('.lab-sortie', '42'); await T('.lab-sortie', '4.0');
    await c.fill('a = 1\nprint(b)'); await p.getByRole('button', { name: 'Lancer' }).click(); await T('.lab-sortie', 'Ligne 2 : NameError');
    await c.fill('while True:\n    pass'); await p.getByRole('button', { name: 'Lancer' }).click(); await T('.lab-sortie', 'boucle infinie');
    await c.fill('print("ok apres")'); await p.getByRole('button', { name: 'Lancer' }).click(); await T('.lab-sortie', 'ok apres');
    await p.getByRole('button', { name: 'Pair ou impair' }).click(); await c.fill('def est_pair(n):\n    return n % 2 == 0'); await p.getByRole('button', { name: 'Lancer' }).click(); await T('.lab-tests .ok', 'est_pair(4)'); assert.equal(await p.locator('.lab-tests .non').count(), 0);
    await c.fill('def est_pair(n):\n    return True'); await p.getByRole('button', { name: 'Lancer' }).click(); await T('.lab-tests .non', 'est_pair(7)');
    await p.reload(); await p.getByRole('button', { name: 'Pair ou impair' }).click(); assert.match(await c.inputValue(), /return True/);
    await p.screenshot({ path: join(SHOTS, 'z-python.png') });
  });
  await etape('sql : les 10 exercices', async () => {
    await p.goto('/labo?o=sql&m=nsi');
    for (let i = 1; i <= 10; i++) { await p.locator('.cats button').nth(i).click(); await p.getByRole('button', { name: 'Voir la solution' }).click(); await p.getByRole('button', { name: 'Exécuter' }).click(); await T('.alerte.ok', 'C’est bon'); }
    await p.locator('.lab-code').fill('SELECT prenom FROM rien'); await p.getByRole('button', { name: 'Exécuter' }).click(); await T('.alerte.err', 'Erreur SQL');
    await p.screenshot({ path: join(SHOTS, 'z-sql.png') });
  });
  await etape('correcteur', async () => { await p.goto('/labo?o=orthographe&m=francais'); await p.getByLabel('Ton texte').fill('Les élèves ont mangé des gateaux aujourd’hui. J’ai manger une pome avec Camille et l’ordinateur de grand-mère.'); await p.getByRole('button', { name: 'Vérifier' }).click(); await T('.lab-corrections', 'gateaux'); await T('.lab-corrections', 'participe passé'); const t = await p.locator('.lab-corrections').innerText(); console.log(t.replace(/\n/g, ' | ')); await p.getByRole('button', { name: 'gâteaux', exact: true }).click(); assert.match(await p.getByLabel('Ton texte').inputValue(), /gâteaux/); await p.screenshot({ path: join(SHOTS, 'z-ortho.png') }); });
  await etape('carte : jouer', async () => { await p.goto('/labo?o=cartes&m=histoire-geo'); await p.getByRole('button', { name: 'Apprendre' }).click(); await p.locator('.lab-carte .jouable').nth(5).click({ force: true }); await p.getByRole('button', { name: 'Régions' }).click(); await p.waitForTimeout(400); await p.screenshot({ path: join(SHOTS, 'z-regions.png') }); await p.getByRole('button', { name: 'Départements' }).click(); await p.waitForTimeout(400); await p.screenshot({ path: join(SHOTS, 'z-dep.png') }); });
  await etape('croquis : dessiner et enregistrer', async () => { await p.goto('/labo?o=croquis&m=histoire-geo'); const s = p.locator('.lab-croquis'); await s.scrollIntoViewIfNeeded(); await p.waitForTimeout(300); const b = await s.boundingBox(); await p.mouse.click(b.x + 200, b.y + 150); await p.getByRole('button', { name: 'Flèche' }).click(); await s.scrollIntoViewIfNeeded(); const d = await s.boundingBox(); await p.mouse.move(d.x + 250, d.y + 150); await p.mouse.down(); await p.mouse.move(d.x + 400, d.y + 200, { steps: 5 }); await p.mouse.up(); assert.equal(await p.locator('.lab-legendes input').count(), 2); const [dl] = await Promise.all([p.waitForEvent('download'), p.getByRole('button', { name: 'Enregistrer en image' }).click()]); await dl.saveAs(join(SHOTS, 'z-croquis.png')); await p.reload(); assert.equal(await p.locator('.lab-legendes input').count().then(async (n) => n || (await p.waitForTimeout(800), p.locator('.lab-legendes input').count())), 2); });
  await etape('parcoursup, sources, performances : gardés', async () => { await p.goto('/labo?o=parcoursup'); await p.getByLabel('Ma lettre').fill('a'.repeat(1600)); await T('.lab-rendu', '100 de trop'); await p.reload(); await p.waitForTimeout(400); assert.equal((await p.getByLabel('Ma lettre').inputValue()).length, 1600); await p.goto('/labo?o=sources'); await p.getByLabel('Auteur').fill('Hugo, Victor'); await p.getByLabel('Titre').fill('Les Misérables'); await p.getByRole('button', { name: 'Ajouter' }).click(); await T('.lab-puces', 'HUGO, Victor'); await p.goto('/labo?o=perfs&m=eps'); await p.getByLabel('Épreuve').fill('100 m'); for (const v of ['13,8', '13,2', '13,4']) { await p.getByLabel('Résultat').fill(v); await p.getByRole('button', { name: 'Ajouter' }).click(); } await T('.lab-rendu', 'Record : 13,2 s'); await p.screenshot({ path: join(SHOTS, 'z-perfs.png') }); });
}
await br.close();
const fin = new Promise((r) => { srv.on('exit', r); }); srv.kill(); await fin;
try { rmSync(dir, { recursive: true, force: true }); } catch { /* Windows */ }
console.log(`${sujets.length} écrans, ${[...new Set(pb)].length} problème(s)`);
for (const x of [...new Set(pb)]) console.log(' -', x.slice(0, 260));
if (pb.length) process.exit(1);
