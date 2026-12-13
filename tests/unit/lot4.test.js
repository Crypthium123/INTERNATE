import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../../src/js/logic/lot4.js';

const proche = (a, b, tol = 1e-6) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} ≠ ${b}`);

test('arbre de probabilités et Bayes', () => {
  const r = M.arbre(0.01, 0.99, 0.05);
  proche(r.AB + r.AnB + r.nAB + r.nAnB, 1); proche(r.B, 0.0099 + 0.0495); proche(r.AsiB, 0.0099 / 0.0594);
});
test('complexité', () => {
  assert.equal(M.lisible(1), '1 seconde'); assert.equal(M.lisible(120), '2 minutes'); assert.equal(M.lisible(2e-9), '2 nanosecondes');
  assert.match(M.lisible(1e30), /Univers/); proche(M.duree(M.COMPLEXITES[4][1], 1e5), 10);
});
test('expressions régulières', () => {
  const r = M.tester('\\d+', '', 'a12 b3 c'); assert.deepEqual(r.res.map((x) => x.t), ['12', '3']);
  assert.ok(M.tester('(', '', 'x').erreur);
  assert.equal(M.tester('x*', '', 'abc').res.length, 4);
  assert.deepEqual(M.tester('(\\w+)@(\\w+)', '', 'moi@site').res[0].groupes, ['moi', 'site']);
});
test('modes de scrutin', () => {
  const v = [41000, 29000, 17000, 13000];
  assert.deepEqual(M.plusFortReste(v, 10), [4, 3, 2, 1]);
  assert.deepEqual(M.dHondt(v, 10), [4, 3, 2, 1]);
  assert.deepEqual(M.dHondt([100000, 80000, 30000, 20000], 8), [4, 3, 1, 0]);
  assert.deepEqual(M.plusFortReste([100000, 80000, 30000, 20000], 8), [3, 3, 1, 1]);
  assert.deepEqual(M.majoritaire(v, 10), [10, 0, 0, 0]);
  const p = M.prime(v, 10); assert.equal(p.reduce((s, x) => s + x, 0), 10); assert.ok(p[0] >= 6);
  assert.deepEqual(M.avecSeuil([90, 4, 6], 5), [90, 0, 6]);
  for (const f of [M.plusFortReste, M.dHondt]) assert.equal(f([1, 2, 3, 4, 5], 17).reduce((s, x) => s + x, 0), 17);
});
test('pyramide des âges', () => {
  const jeune = M.pyramide(6, 80, 60); const vieux = M.pyramide(1.4, 3, 85);
  proche(jeune.reduce((s, x) => s + x, 0), 100); assert.equal(jeune.length, 20);
  const a = M.indicateurs(jeune); const b = M.indicateurs(vieux);
  assert.ok(a.moins20 > 45 && b.moins20 < 25, `${a.moins20} ${b.moins20}`); assert.ok(b.plus65 > a.plus65); assert.ok(b.mediane > a.mediane + 15);
});
test('dire l’heure', () => {
  assert.equal(M.direHeure('en', 15, 15).usuel, 'It’s a quarter past three.');
  assert.equal(M.direHeure('en', 15, 45).usuel, 'It’s a quarter to four.');
  assert.equal(M.direHeure('en', 9, 0).usuel, 'It’s nine o’clock.');
  assert.equal(M.direHeure('en', 9, 5).autre, 'It’s nine oh five.');
  assert.equal(M.direHeure('en', 23, 55).usuel, 'It’s five to twelve.');
  assert.equal(M.direHeure('es', 13, 30).usuel, 'Es la una y media.');
  assert.equal(M.direHeure('es', 12, 45).usuel, 'Es la una menos cuarto.');
  assert.equal(M.direHeure('es', 8, 0).usuel, 'Son las ocho en punto.');
  assert.equal(M.direHeure('de', 3, 30).usuel, 'Es ist halb vier.');
  assert.equal(M.direHeure('de', 1, 0).usuel, 'Es ist ein Uhr.');
  assert.equal(M.direHeure('de', 12, 25).usuel, 'Es ist fünf vor halb eins.');
  assert.equal(M.direHeure('fr', 14, 45).usuel, 'Il est trois heures moins le quart.');
  assert.equal(M.direHeure('fr', 12, 30).usuel, 'Il est midi et demie.');
  for (const l of ['en', 'es', 'de', 'fr']) for (let h = 0; h < 24; h++) for (let m = 0; m < 60; m += 5) { const r = M.direHeure(l, h, m); assert.ok(r.usuel && !/undefined|NaN/.test(r.usuel + r.autre), `${l} ${h}:${m} ${r.usuel}`); }
});
test('sport, médicaments, sommeil, oscillateur', () => {
  proche(M.fcMax(20, 'classique'), 200); proche(M.fcMax(20), 194); proche(M.karvonen(60, 200, 50), 130);
  const p = { D: 500, tau: 8, V: 50, t12: 4 };
  proche(M.concentration(0, p), 10); proche(M.concentration(4, p), 5); proche(M.concentration(800, p), M.picEquilibre(500, 50, 8, 4) * Math.exp(-Math.LN2 * 0) , 1e-3);
  assert.ok(M.concentration(2, { ...p, ka: 1.5 }) > 0); assert.equal(M.concentration(0, { ...p, ka: 1.5 }), 0);
  assert.deepEqual(M.coucher(7, 0).map((x) => [x.h, x.m]), [[21, 45], [23, 15], [0, 45]]);
  assert.deepEqual(M.reveil(23, 0).map((x) => [x.h, x.m]), [[5, 15], [6, 45], [8, 15]]);
  proche(M.periode(1, 4 * Math.PI ** 2), 1); proche(M.position(2, 1, 0, 1), 2);
});
test('paragraphe argumenté', () => {
  const t = 'D’abord, le sport est utile car il protège la santé. Par exemple, courir renforce le cœur. Cependant, il faut éviter les excès. Donc il faut doser. Enfin, bref, c’est bien.';
  const b = M.bilanParagraphe(t);
  assert.deepEqual(b.connecteurs.map((x) => x.mot), ['d’abord', 'car', 'par exemple', 'cependant', 'donc', 'enfin', 'bref']);
  assert.equal(b.phrases, 5); assert.ok(b.types.has('opposition'));
  assert.equal(M.connecteurs('Le mais pousse. Jamais.').length, 1);
  assert.equal(M.connecteurs("D'abord").length, 1);
});
