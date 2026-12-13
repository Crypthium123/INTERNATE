import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { openDb } from '../../server/db.js';
import { createApp } from '../../server/app.js';

let dir, db, server, base;
before(async () => {
  dir = mkdtempSync(join(tmpdir(), 'internate-enligne-'));
  db = openDb(dir);
  server = createApp(db, { enLigne: { admin: 'chef@test.fr', hote: '' } }).server;
  await new Promise((r) => { server.listen(0, '127.0.0.1', r); });
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => { server.close(); server.closeAllConnections(); db.close(); rmSync(dir, { recursive: true, force: true }); });

const inscrire = (email, extra = {}) => fetch(`${base}/api/auth/register`, { method: 'POST', headers: { 'X-Internate': '1', 'Content-Type': 'application/json', ...extra }, body: JSON.stringify({ prenom: 'A', nom: 'B', email, password: 'unvrai-motdepasse' }) });

test('en ligne : le premier inscrit n’est pas admin, seul l’email choisi peut l’être', async () => {
  const r1 = await inscrire('inconnu@test.fr');
  assert.equal(r1.status, 200);
  assert.match(r1.headers.get('set-cookie'), /; Secure/);
  assert.equal((await r1.json()).user.admin, false);
  const r2 = await inscrire('chef@test.fr');
  assert.equal((await r2.json()).user.admin, true);
});

test('en ligne : origine https exigée, HSTS envoyé', async () => {
  const host = new URL(base).host;
  assert.equal((await inscrire('x1@test.fr', { Origin: `http://${host}` })).status, 403);
  assert.equal((await inscrire('x2@test.fr', { Origin: `https://${host}` })).status, 200);
  assert.ok((await fetch(`${base}/`)).headers.get('strict-transport-security'));
});

test('en ligne : la limite d’inscriptions vise l’adresse réelle du visiteur', async () => {
  const ip = { 'X-Forwarded-For': '1.2.3.4, 203.0.113.9' };
  for (let i = 0; i < 10; i++) assert.equal((await inscrire(`v${i}@test.fr`, ip)).status, 200);
  assert.equal((await inscrire('v10@test.fr', ip)).status, 429);
  assert.equal((await inscrire('autre@test.fr', { 'X-Forwarded-For': '203.0.113.10' })).status, 200);
});
