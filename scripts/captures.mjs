// Captures de pages : node scripts/captures.mjs <dossier> <url> [url…]
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import { mkdtempSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const OUT = process.argv[2];
mkdirSync(OUT, { recursive: true });
const PORT = 3299;
const srv = spawn(process.execPath, ['server/index.js', '--port', String(PORT)], { env: { ...process.env, INTERNATE_DATA: mkdtempSync(join(tmpdir(), 'int-cap-')) }, stdio: 'ignore' });
for (let i = 0; i < 60; i++) { try { await fetch(`http://localhost:${PORT}`); break; } catch { await new Promise((r) => { setTimeout(r, 100); }); } }
const br = await chromium.launch({ channel: 'chrome', headless: true });
const pb = [];
for (const [nomV, vp] of [['l', { width: 1440, height: 900 }], ['m', { width: 390, height: 844 }]]) {
  const p = await br.newPage({ viewport: vp, baseURL: `http://localhost:${PORT}` });
  if (process.env.THEME) await p.addInitScript((t) => localStorage.setItem('internate:prefs', JSON.stringify({ d: { theme: t }, t: Date.now() })), process.env.THEME);
  p.on('pageerror', (e) => pb.push(e.message));
  p.on('console', (m) => m.type() === 'error' && pb.push(m.text()));
  for (const [k, u] of process.argv.slice(3).entries()) {
    await p.goto(u);
    await p.waitForTimeout(1800);
    await p.screenshot({ path: join(OUT, `${k}-${nomV}.png`), fullPage: true });
  }
  await p.close();
}
await br.close();
srv.kill();
console.log(pb.length ? pb.join('\n') : 'aucune erreur');
