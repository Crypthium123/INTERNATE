import test from 'node:test';
import assert from 'node:assert/strict';
import { gazParfait, chauffer, refroidir, flux, concentration, demiVie, arrhenius } from '../../src/js/logic/thermo.js';

const proche = (a, b, tol = 1e-6) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} ≠ ${b}`);
test('gaz parfait : 1 mol à 273,15 K dans 22,4 L ≈ 1 atm', () => { proche(gazParfait(1, 273.15, 0.0224), 101383, 1e-3); });
test('chauffer de la glace jusqu’à la vapeur : trois morceaux et deux paliers', () => {
  const r = chauffer('eau', 1, -20, 120);
  const attendu = 1 * 2100 * 20 + 334e3 + 4180 * 100 + 2257e3 + 2010 * 20;
  proche(r.Q, attendu);
  assert.equal(r.paliers.length, 2);
  assert.deepEqual(r.paliers.map((p) => p[1]), [0, 100]);
  assert.equal(r.points.at(-1)[1], 120);
  for (let i = 1; i < r.points.length; i++) assert.ok(r.points[i][0] >= r.points[i - 1][0]);
});
test('refroidir est l’inverse de chauffer', () => { proche(chauffer('eau', 2, 80, 10).Q, -chauffer('eau', 2, 10, 80).Q); assert.equal(chauffer('eau', 1, 80, -5).paliers[0][2], 'solidification'); });
test('un seul état : Q = m c ΔT', () => { proche(chauffer('fer', 2, 20, 70).Q, 2 * 450 * 50); assert.equal(chauffer('fer', 1, 20, 20).Q, 0); });
test('Newton, flux, cinétique, Arrhenius', () => {
  proche(refroidir(90, 20, 10, 0), 90); proche(refroidir(90, 20, 10, 10), 20 + 70 / Math.E);
  proche(flux('laine', 0.1, 10, 20).phi, 20 / (0.1 / (0.04 * 10)));
  for (const o of [0, 1, 2]) proche(concentration(o, 0.1, 1, demiVie(o, 0.1, 1)), 0.5);
  proche(arrhenius(50, 293.15), 1); assert.ok(arrhenius(50, 303.15) > 1.9 && arrhenius(50, 303.15) < 2.1);
});
