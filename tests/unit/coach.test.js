import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../../src/js/logic/coach.js';

const T0 = new Date(2026, 0, 10, 18, 0).getTime();
const J = C.JOUR;

test('noter : la solidité monte avec les bonnes réponses espacées, baisse avec les erreurs', () => {
  let e = C.vierge();
  e = C.noter(e, 'derivees', 'mathematiques', true, T0);
  assert.equal(e.outils.derivees.S, 1.5);
  const s1 = e.outils.derivees.S;
  e = C.noter(e, 'derivees', 'mathematiques', true, T0 + 2 * J);
  assert.ok(e.outils.derivees.S > s1 * 1.6);
  const s2 = e.outils.derivees.S;
  e = C.noter(e, 'derivees', 'mathematiques', false, T0 + 10 * J);
  assert.ok(e.outils.derivees.S < s2);
  assert.ok(e.outils.derivees.S >= C.S_MIN);
  assert.equal(e.outils.derivees.n, 3);
  assert.equal(e.outils.derivees.bons, 2);
});

test('noter : des réponses rapprochées ne gonflent pas artificiellement la mémoire', () => {
  let e = C.vierge();
  e = C.noter(e, 'x', 'svt', true, T0);
  for (let i = 1; i <= 20; i++) e = C.noter(e, 'x', 'svt', true, T0 + i * 1000);
  assert.equal(e.outils.x.S, 1.5);
});

test('noter ne modifie pas l’état reçu', () => {
  const e = C.vierge();
  C.noter(e, 'x', 'svt', true, T0);
  assert.deepEqual(e.outils, {});
});

test('rappel et maîtrise restent entre 0 et 1 / 0 et 100', () => {
  let e = C.vierge();
  for (let i = 0; i < 12; i++) e = C.noter(e, 'x', 'svt', i % 3 !== 0, T0 + i * 3 * J);
  for (const dt of [0, 1, 10, 100, 1000]) {
    const p = C.rappel(e.outils.x, T0 + 36 * J + dt * J); const m = C.maitrise(e.outils.x, T0 + 36 * J + dt * J);
    assert.ok(p >= 0 && p <= 1); assert.ok(m >= 0 && m <= 100 && Number.isInteger(m));
  }
  assert.equal(C.rappel(undefined, T0), 0);
  assert.equal(C.maitrise({ n: 0 }, T0), 0);
});

test('série de jours', () => {
  let e = C.vierge();
  for (const d of [0, 1, 2, 4]) e = C.noter(e, 'x', 'svt', true, T0 - d * J);
  assert.equal(C.serieJours(e, T0), 3);
  assert.equal(C.serieJours(e, T0 + J), 3);
  assert.equal(C.serieJours(e, T0 + 3 * J), 0);
});

test('aRevoir et prévisions', () => {
  let e = C.vierge();
  e = C.noter(e, 'a', 'svt', true, T0);
  e = C.noter(e, 'b', 'mathematiques', false, T0);
  const r = C.aRevoir(e, T0 + 2 * J);
  assert.deepEqual(r.map((x) => x.id), ['b', 'a']);
  const p = C.previsions(e, T0);
  assert.equal(p.length, 7);
  assert.ok(p.every((x, i) => i === 0 || x.n >= p[i - 1].n));
  assert.ok(Math.abs(C.rappel(e.outils.a, C.echeance(e.outils.a)) - C.SEUIL) < 1e-9);
});

test('composer : urgences d’abord, nouveautés limitées, matières alternées', () => {
  let e = C.vierge();
  e = C.noter(e, 'm1', 'mathematiques', false, T0 - 5 * J);
  e = C.noter(e, 's1', 'svt', true, T0 - 9 * J);
  const cands = [['m1', 'mathematiques'], ['m2', 'mathematiques'], ['s1', 'svt'], ['s2', 'svt'], ['h1', 'histoire-geo'], ['h2', 'histoire-geo'], ['f1', 'francais']].map(([id, mat]) => ({ id, mat }));
  let k = 0.123; const hasard = () => { k = (k * 9301 + 0.49297) % 1; return k; };
  const l = C.composer(e, cands, 10, T0, hasard);
  assert.equal(l.length, 10);
  assert.ok(l.includes('m1') && l.includes('s1'));
  const nouveaux = new Set(l.filter((id) => !['m1', 's1'].includes(id)));
  assert.ok(nouveaux.size <= 3);
  const mats = l.map((id) => cands.find((c) => c.id === id).mat);
  let collees = 0; for (let i = 1; i < mats.length; i++) if (mats[i] === mats[i - 1]) collees += 1;
  assert.ok(collees <= 2, mats.join(' '));
  assert.deepEqual(C.composer(C.vierge(), [], 10, T0), []);
  assert.equal(C.composer(C.vierge(), [{ id: 'z', mat: 'svt' }], 6, T0).length, 6);
});

test('objectif du jour et bilan par matière', () => {
  let e = C.vierge();
  assert.equal(C.objectifDuJour(e, T0), 10);
  e.examen = T0 + 3 * J;
  assert.equal(C.objectifDuJour(e, T0), 16);
  e = C.noter(e, 'a', 'svt', true, T0); e = C.noter(e, 'b', 'svt', false, T0);
  const pm = C.parMatiere(e, T0);
  assert.equal(pm.svt.n, 2);
  assert.ok(pm.svt.maitrise > 0 && pm.svt.maitrise <= 100);
});

test('historique limité à un an', () => {
  let e = C.vierge();
  for (let i = 0; i < 400; i++) e = C.noter(e, 'x', 'svt', true, T0 + i * J);
  assert.ok(Object.keys(e.jours).length <= 370);
});
