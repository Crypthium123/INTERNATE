import test from 'node:test';
import assert from 'node:assert/strict';
import * as S from '../../src/js/logic/sup.js';
import { resoudreCircuit } from '../../src/js/logic/circuit.js';
import { syllabes } from '../../src/js/logic/texte-analyse.js';
import * as R from '../../src/data/referentiel.js';
import { LABOS, labosDe } from '../../src/data/labos.js';
import { existsSync } from 'node:fs';

const pres = (a, b, e = 0.002) => assert.ok(Math.abs(a - b) < e, `${a} ≠ ${b}`);
const M = (l) => l.map((x) => x.map((v) => S.fraction(String(v))));
test('matrices exactes', () => {
  assert.equal(S.ecrire(S.determinant(M([[2, 0], [0, 4]]))), '8');
  assert.equal(S.inverse(M([[1, 2], [2, 4]])), null);
  const A = M([[2, 1], [1, 3]]);
  assert.deepEqual(S.produit(A, S.inverse(A)).map((l) => l.map(S.ecrire)), [['1', '0'], ['0', '1']]);
});
test('lois et tests', () => {
  pres(S.normale(1.96), 0.975); pres(S.student(2.228, 10), 0.975); pres(S.khi2(3.841, 1), 0.95); pres(S.poisson(2, 3), 0.224); pres(S.qNormale(0.975), 1.96);
});
test('finance', () => {
  pres(S.mensualite(20000, 0.06, 60), 386.66, 0.01);
  pres(S.van(S.tri(1000, [500, 500, 500]), 1000, [500, 500, 500]), 0);
});
test('semestre : la compensation', () => {
  const ue = (n, ects) => ({ ects, mats: [{ coef: 1, notes: [{ n, c: 1 }] }] });
  const r = S.semestre([ue(14, 15), ue(8, 15)]);
  assert.equal(r.valide, true); assert.equal(r.ects, 30);
  assert.equal(S.semestre([ue(14, 15), ue(8, 15)], { compense: false }).ects, 15);
});
test('circuit en série', () => {
  const r = resoudreCircuit([{ type: 'pile', a: 'a', b: 'b', val: 9 }, { type: 'lampe', a: 'b', b: 'c' }, { type: 'lampe', a: 'c', b: 'a' }]);
  pres(Math.abs(r.l[1].i), 9 / 20.5);
});
test('un alexandrin a douze syllabes', () => { const n = syllabes('Demain, dès l’aube, à l’heure où blanchit la campagne'); assert.equal(Array.isArray(n) ? n.length : n.n ?? n, 12); });
test('études : filières, matières et affichage', () => {
  assert.equal(R.parcours('1ere', 'generale'), 'Première générale');
  assert.equal(R.parcours('bac2', 'droit'), 'Bac +2, Droit');
  assert.equal(R.accorde('bac1', 'generale'), false);
  for (const f of Object.keys(R.DOMAINES)) assert.ok(R.matieresDe({ annee: 'bac1', filiere: f }).length >= 3, f);
  assert.ok(R.matieresDe({ annee: '1ere' }).every((m) => m.cycle !== 'sup'));
  assert.equal(R.matieresTriees({ annee: 'bac1', filiere: 'droit' }).length, R.MATIERES.length);
  assert.equal(new Set(R.MATIERES.map((m) => m.id)).size, R.MATIERES.length);
});
test('outils : identifiants uniques, matières connues, images et fichiers présents', () => {
  assert.equal(new Set(LABOS.map((l) => l.id)).size, LABOS.length);
  for (const l of LABOS) { for (const m of l.mats) assert.ok(R.MATIERES.some((x) => x.id === m), `${l.id} ${m}`); if (l.grand) { assert.ok(existsSync(`static/vitrine/${l.id}.webp`), l.id); assert.ok(existsSync(`src/js/studios/${l.fichier}.js`), l.id); } }
  for (const m of R.MATIERES) if (!['autre', 'langues'].includes(m.id)) assert.ok(labosDe(m.id).length >= 2, m.id);
});
