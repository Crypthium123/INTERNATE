// Essai des vidéos : node scripts/essai-videos.mjs <dossier>
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import { mkdtempSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const OUT = process.argv[2];
mkdirSync(OUT, { recursive: true });
const PORT = 3297;
const srv = spawn(process.execPath, ['server/index.js', '--port', String(PORT)], { env: { ...process.env, INTERNATE_DATA: mkdtempSync(join(tmpdir(), 'int-vd-')) }, stdio: 'ignore' });
for (let i = 0; i < 60; i++) { try { await fetch(`http://localhost:${PORT}`); break; } catch { await new Promise((r) => { setTimeout(r, 100); }); } }
const br = await chromium.launch({ channel: 'chrome', headless: true });
const pb = [];
try {
  for (const [nomV, vp] of [['l', { width: 1360, height: 900 }], ['m', { width: 380, height: 800 }]]) {
    const p = await br.newPage({ viewport: vp, baseURL: `http://localhost:${PORT}` });
    p.on('pageerror', (e) => pb.push(e.message));
    p.on('console', (m) => m.type() === 'error' && !/youtube|ytimg|googlevideo|doubleclick|google/i.test(m.text() + (m.location()?.url || '')) && pb.push(m.text()));
    await p.goto('/labo?o=comprendre&m=svt&q=la%20mitose');
    await p.locator('.vd-carte').first().waitFor({ timeout: 20000 });
    await p.locator('.vd-wiki, .carte').first().waitFor({ timeout: 20000 });
    await p.waitForTimeout(1500);
    await p.screenshot({ path: join(OUT, `comprendre-${nomV}.png`), fullPage: nomV === 'l' });
    await p.locator('.vd-carte').first().click();
    await p.locator('.vd-cadre').waitFor({ timeout: 8000 });
    await p.waitForTimeout(3000);
    await p.locator('.vd-ajout .saisie').fill('Prophase : les chromosomes se condensent');
    await p.locator('.vd-ajout button').click();
    await p.screenshot({ path: join(OUT, `lecteur-${nomV}.png`) });
    if (nomV === 'l') {
      await p.goto('/labo?o=comprendre');
      await p.waitForTimeout(1500);
      await p.screenshot({ path: join(OUT, 'mes-videos.png'), fullPage: true });
      await p.goto('/labo?o=ph&m=physique-chimie');
      await p.click('#onglet-cours');
      await p.getByText('Voir les meilleures vidéos').click();
      await p.locator('#panneau-cours .vd-carte').first().waitFor({ timeout: 20000 });
      await p.waitForTimeout(1200);
      await p.screenshot({ path: join(OUT, 'cours-ph.png'), fullPage: true });
      await p.goto('/labo?o=minifiches');
      await p.locator('.mf-yt .saisie').fill('le théorème de Thalès');
      await p.locator('.mf-yt button').click();
      await p.locator('.vd-carte').first().waitFor({ timeout: 20000 });
      await p.waitForTimeout(1200);
      await p.screenshot({ path: join(OUT, 'minifiches.png') });
    }
    await p.close();
  }
} catch (e) { pb.push(`ÉCHEC : ${e.message.split('\n')[0]}`); }
await br.close();
srv.kill();
console.log(pb.length ? pb.join('\n') : 'aucune erreur');
