// Photographie chaque grand outil pour la vitrine : node scripts/vitrine.mjs <dossier>
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import { mkdtempSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { GRANDS } from '../src/data/labos.js';

const out = process.argv[2];
const seuls = process.argv.slice(3);
mkdirSync(out, { recursive: true });
const PORT = 3296;
const srv = spawn(process.execPath, ['server/index.js', '--port', String(PORT)], { env: { ...process.env, INTERNATE_DATA: mkdtempSync(join(tmpdir(), 'internate-vit-')) }, stdio: 'ignore' });
const U = `http://localhost:${PORT}`;
for (let i = 0; i < 60; i++) { try { await fetch(U); break; } catch { await new Promise((r) => { setTimeout(r, 100); }); } }
const br = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=d3d11', '--enable-webgl'] });
const p = await (await br.newContext({ baseURL: U, viewport: { width: 1500, height: 1000 }, locale: 'fr-FR' })).newPage();
p.on('pageerror', (e) => console.log('ERREUR', p.url(), e.message));
const AVANT = {
  codeur: async () => { await p.getByRole('button', { name: 'Arbre' }).click(); await p.waitForTimeout(16000); },
  vivant: async () => { await p.waitForTimeout(9000); },
  ministre: async () => { for (let i = 0; i < 8; i++) { const b = p.getByRole('button', { name: /Lancer l’année/ }); if (await b.count()) await b.click(); } },
  lievre: async () => { await p.getByRole('button', { name: '× 20' }).click(); await p.getByRole('button', { name: 'Partir' }).click(); await p.waitForTimeout(6000); },
  scenes: async () => { await p.locator('.st-repliques button', { hasText: 'I’d like' }).click(); await p.waitForTimeout(1500); },
  electricite: async () => { await p.getByRole('button', { name: 'En dérivation' }).click(); await p.waitForTimeout(800); },
  musique: async () => { await p.getByRole('button', { name: 'House' }).click(); },
  molecules: async () => { await p.getByRole('button', { name: /Caféine/ }).first().click({ timeout: 3000 }); await p.waitForTimeout(2500); },
  squelette: async () => { await p.waitForTimeout(1500); },
};
for (const o of GRANDS) {
  if (seuls.length && !seuls.includes(o.id)) continue;
  try {
    await p.goto(`/labo?o=${o.id}${o.mats[0] ? `&m=${o.mats[0]}` : ''}`);
    await p.locator('.lab-zone > *:not(.tournis)').first().waitFor({ timeout: 15000 });
    await p.waitForTimeout(3500);
    if (seuls.length === 0 || process.env.PAGE) await p.screenshot({ path: join(out, `${o.id}-page.png`) });
    await AVANT[o.id]?.();
    await p.addStyleTag({ content: '.st-legende, .st-barre, .st-plein, .st-aide { visibility: hidden !important }' });
    await p.locator('.st-scene, .st-defi').first().screenshot({ path: join(out, `${o.id}.png`) });
  } catch (e) { console.log(o.id, e.message.split('\n')[0]); }
}
await br.close();
srv.kill();
