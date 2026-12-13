// Captures du cadre commun : node scripts/essai-cadre.mjs <dossier> [outil:matière …]
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import { mkdtempSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const OUT = process.argv[2];
mkdirSync(OUT, { recursive: true });
const liste = process.argv.slice(3).length ? process.argv.slice(3) : ['ph:physique-chimie', 'figures:francais', 'binomiale:mathematiques'];
const PORT = 3296;
const srv = spawn(process.execPath, ['server/index.js', '--port', String(PORT)], { env: { ...process.env, INTERNATE_DATA: mkdtempSync(join(tmpdir(), 'int-cadre-')) }, stdio: 'ignore' });
for (let i = 0; i < 60; i++) { try { await fetch(`http://localhost:${PORT}`); break; } catch { await new Promise((r) => { setTimeout(r, 100); }); } }
const br = await chromium.launch({ channel: 'chrome', headless: true });
const pb = [];
for (const [nomV, vp] of [['l', { width: 1360, height: 900 }], ['m', { width: 380, height: 800 }]]) {
  const p = await br.newPage({ viewport: vp, baseURL: `http://localhost:${PORT}` });
  p.on('pageerror', (e) => pb.push(e.message));
  p.on('console', (m) => m.type() === 'error' && pb.push(m.text()));
  for (const x of liste) {
    const [o, m] = x.split(':');
    await p.goto(`/labo?o=${o}&m=${m}`);
    await p.locator('.lab-onglets').waitFor({ timeout: 8000 });
    await p.waitForTimeout(400);
    await p.screenshot({ path: join(OUT, `${o}-${nomV}-outil.png`) });
    for (const t of ['cours', 'jeu']) {
      if (!(await p.locator(`#onglet-${t}`).count())) continue;
      await p.click(`#onglet-${t}`);
      await p.waitForTimeout(500);
      await p.screenshot({ path: join(OUT, `${o}-${nomV}-${t}.png`), fullPage: nomV === 'l' });
    }
    if (nomV === 'l' && await p.locator('#onglet-jeu').count()) {
      await p.locator('.lab-jeu').first().click();
      for (let i = 0; i < 10; i++) {
        const q = p.locator('#panneau-jeu .qcm-reps button:enabled').first();
        if (await q.count()) await q.click(); else { const f = p.locator('#panneau-jeu .lab-rep'); if (!(await f.count())) break; await f.fill('3'); await f.press('Enter'); }
        await p.waitForTimeout(80);
        if (i === 0) await p.screenshot({ path: join(OUT, `${o}-${nomV}-q.png`) });
        await p.locator('#panneau-jeu .lab-suite .btn').click();
      }
      await p.waitForTimeout(300);
      await p.screenshot({ path: join(OUT, `${o}-${nomV}-bilan.png`), fullPage: true });
    }
  }
  await p.close();
}
console.log(pb.length ? pb.join('\n') : 'aucune erreur');
await br.close();
srv.kill();
