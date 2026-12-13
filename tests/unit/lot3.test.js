import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../../src/js/logic/lot3.js';

const proche = (a, b, tol = 1e-6) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} ≠ ${b}`);

test('probabilités', () => {
  const d = M.deuxDes(); proche(d.reduce((s, x) => s + x, 0), 1); proche(d[5], 6 / 36); proche(d[0], 1 / 36);
  let k = 0; for (let i = 0; i < 2000; i++) { const x = M.tirer('deux'); assert.ok(x >= 2 && x <= 12); k += M.tirer('urne', Math.random, [1, 4]); }
  assert.ok(k > 350 && k < 650);
});
test('énergie, trigonométrie, réfraction', () => {
  proche(M.kWhJour(2000, 0.5), 1);
  const t = M.triangle(30, 'hyp', 10); proche(t.opp, 5); proche(t.adj, 10 * Math.cos(Math.PI / 6));
  const u = M.triangle(45, 'adj', 3); proche(u.opp, 3);
  proche(M.snell(1, 1.5, 0), 0); proche(M.snell(1, 1, 37), 37);
  assert.equal(M.snell(1.5, 1, 60), null); proche(M.angleLimite(1.5, 1), 41.81, 1e-3); assert.equal(M.angleLimite(1, 1.5), null);
});
test('plan incliné', () => {
  const a = M.planIncline(2, 30, 0); assert.ok(a.glisse); proche(a.acc, 9.81 / 2);
  const b = M.planIncline(2, 10, 0.5); assert.ok(!b.glisse); proche(b.f, b.Px); assert.equal(b.acc, 0);
});
test('couleurs et Beer-Lambert', () => {
  assert.deepEqual(M.couleurLambda(530).slice(1), [255, 0]); assert.equal(M.couleurLambda(700)[0], 255);
  assert.deepEqual(M.complementaire([255, 0, 0]), [0, 255, 255]);
  proche(M.absorbance(100, 1, 0.005), 0.5);
});
test('incertitudes', () => {
  const r = M.mesures([9.8, 9.9, 9.7, 10.0, 9.85]);
  proche(r.m, 9.85); assert.equal(r.n, 5);
  assert.deepEqual(M.ecrire(9.8512, 0.0512), { m: '9.851', u: '0.051', dec: 3 });
  assert.deepEqual(M.ecrire(1234.5, 37), { m: '1235', u: '37', dec: 0 });
  proche(M.zscore(10, 9.81, 0.1), 1.9); assert.equal(M.mesures([1]), null);
  assert.deepEqual(M.lireMesures('9,8 9.9;10'), [9.8, 9.9, 10]);
});
test('Euler converge vers la solution exacte', () => {
  for (const e of Object.values(M.EDO)) { const P = M.euler(e.f, e.y0, e.tf, 0.001); proche(P.at(-1)[1], e.exacte(e.tf, e.y0), 1e-2); }
  assert.equal(M.euler((t, y) => y, 1, 1, 0.5).length, 3);
});
test('génétique des populations', () => {
  const h = M.hardy(0.3); proche(h.AA + h.Aa + h.aa, 1); proche(h.Aa, 0.42);
  const d = M.derive(50, 0.5, 100); assert.equal(d.length, 101); assert.ok(d.every((p) => p >= 0 && p <= 1));
  assert.deepEqual(M.derive(10, 1, 5), [1, 1, 1, 1, 1, 1]);
});
test('graphes', () => {
  const g = M.VILLES;
  assert.deepEqual(M.largeur(g, 'A'), ['A', 'B', 'C', 'D', 'E', 'F', 'G']);
  assert.equal(M.profondeur(g, 'A').length, 7); assert.equal(M.profondeur(g, 'A')[1], 'B');
  const d = M.dijkstra(g, 'A');
  assert.equal(d.dist.D, 5); assert.equal(d.dist.G, 11); assert.deepEqual(M.chemin(d.prec, 'A', 'G'), ['A', 'C', 'D', 'G']);
});
test('indices, taux et climat', () => {
  proche(M.indice(120, 80), 150); proche(M.taux(80, 100), 25); proche(M.tcam(100, 121, 2), 10); proche(M.reel(5, 5), 0);
  const c = M.climat(); proche(c.Te, 254.6, 2e-3); proche(c.Ts, 288.1, 2e-3);
  proche(M.climat(1361, 0.3, 0.78, 560).Ts - c.Ts, 0.8 * 5.35 * Math.LN2);
});
