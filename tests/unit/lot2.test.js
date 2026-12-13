import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../../src/js/logic/lot2.js';

const proche = (a, b, tol = 1e-6) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} ≠ ${b}`);

test('proportionnalité et pourcentages', () => {
  proche(M.quatrieme(4, 6, 10), 15);
  proche(M.global([10, -10]), -1);
  proche(M.global([20, 20]), 44);
  proche(M.reciproque(25), -20);
});
test('Pythagore', () => {
  proche(M.hypotenuse(3, 4), 5); proche(M.cote(13, 5), 12); assert.ok(Number.isNaN(M.cote(3, 5)));
  assert.ok(M.rectangle(5, 3, 4).rect); assert.ok(!M.rectangle(4, 5, 6).rect);
});
test('calcul littéral', () => {
  const d = M.developper(2, 3, 1, -5);
  assert.deepEqual([d.p, d.q, d.r], [2, -7, -15]);
  assert.equal(M.trinome(2, -7, -15), '2x^2 - 7x - 15');
  assert.equal(M.trinome(1, 0, -9), 'x^2 - 9');
  assert.equal(M.trinome(0, -1, 0), '-x');
  assert.equal(M.factoriser(1, 6, 9).forme, '(x + 3)^2');
  assert.equal(M.factoriser(4, -12, 9).forme, '(2x - 3)^2');
  assert.equal(M.factoriser(1, 0, -16).forme, '(x - 4)(x + 4)');
  assert.equal(M.factoriser(3, 6, 0).forme, 'x(3x + 6)');
  assert.equal(M.factoriser(2, 4, 6).forme, '2(x^2 + 2x + 3)');
  for (const s of d.etapes) assert.equal((s.match(/\$/g) || []).length % 2, 0, s);
});
test('titrage : acide fort à pH 1, équivalence à 7, acide faible à la demi-équivalence = pKa', () => {
  proche(M.phTitrage(0.1, 20, 0.1, 0, -10), 1, 1e-3);
  proche(M.phTitrage(0.1, 20, 0.1, 20, -10), 7, 1e-3);
  proche(M.phTitrage(0.1, 20, 0.1, 10, 4.8), 4.8, 1e-2);
  assert.ok(M.phTitrage(0.1, 20, 0.1, 20, 4.8) > 8);
  assert.ok(M.phTitrage(0.1, 20, 0.1, 30, -10) > 12);
  proche(M.volumeEquivalence(0.1, 20, 0.05), 40);
});
test('avancement', () => {
  const r = M.avancement([[1, 2], [2, 3]], [[1, 0], [2, 0]]);
  proche(r.xmax, 1.5); assert.deepEqual(r.limitants, [1]); proche(r.finR[0], 0.5); proche(r.finP[1], 3);
});
test('RC, complexes, espace', () => {
  proche(M.charge(5, 1, 1), 5 * (1 - 1 / Math.E)); proche(M.decharge(5, 2, 0), 5);
  assert.deepEqual(M.operer([1, 2], [3, -1], '×'), [5, 5]);
  const q = M.operer([1, 1], [1, -1], '÷'); proche(q[0], 0); proche(q[1], 1);
  assert.equal(M.ecrireZ(3, -2), '3 - 2i'); assert.equal(M.ecrireZ(0, 1), 'i'); assert.equal(M.ecrireZ(0, -1), '-i');
  assert.equal(M.enPi(Math.PI / 4), '\\pi/4'); assert.equal(M.enPi(-Math.PI / 2), '-\\pi/2'); assert.equal(M.enPi((2 * Math.PI) / 3), '2\\pi/3');
  proche(M.distance([0, 0, 0], [1, 2, 2]), 3); assert.deepEqual(M.milieu([0, 0, 0], [2, 4, 6]), [1, 2, 3]);
});
test('datation et enzymes', () => {
  proche(M.restant(5730, 5730), 0.5); proche(M.ageFraction(5730, 0.25), 11460); proche(M.ageRapport(100, 1), 100);
  proche(M.michaelis(10, 2, 2), 5); assert.ok(M.michaelis(10, 2, 2, 1, 1) < 5);
  const e = M.ENZYMES.amylase; proche(M.activite(e, e.pH, e.T), 1); assert.ok(M.activite(e, 2, 37) < 0.1); assert.ok(M.activite(e, e.pH, 60) < M.activite(e, e.pH, 20));
});
test('régression', () => {
  const r = M.regression(M.lirePoints('1;3\n2;5\n3 7\n4,5\t10'));
  proche(r.a, 2); proche(r.b, 1); proche(r.r, 1); assert.equal(r.n, 4);
  assert.equal(M.regression([[1, 1]]), null);
});
test('Gantt : dates au plus tôt et chemin critique', () => {
  const p = M.planifier([{ nom: 'A', duree: 3 }, { nom: 'B', duree: 2, apres: [0] }, { nom: 'C', duree: 1, apres: [0] }, { nom: 'D', duree: 2, apres: [1, 2] }]);
  assert.deepEqual(p.debut, [0, 3, 3, 5]); assert.equal(p.total, 7); assert.deepEqual(p.critique, [true, true, false, true]);
  assert.throws(() => M.planifier([{ duree: 1, apres: [1] }, { duree: 1, apres: [0] }]));
});
test('planificateur : chaque chapitre est appris puis revu, sans dépasser la charge', () => {
  const ch = ['Suites', 'Dérivées', 'Probas', 'Mitose', 'Guerre froide'].map((nom, i) => ({ nom, matiere: 'x', poids: (i % 3) + 1 }));
  const r = M.planRevisions(ch, { depuis: '2026-05-01', examen: '2026-06-10', parJour: 2, repos: [0] });
  assert.equal(r.jours.length, 40);
  for (const j of r.jours) { assert.ok(j.items.length <= 2); if (!j.libre) assert.equal(j.items.length, 0); }
  for (const c of ch) { const l = r.jours.flatMap((j) => j.items).filter((x) => x.nom === c.nom); assert.equal(l.filter((x) => x.type === 'apprendre').length, 1); assert.ok(l.length >= 3, c.nom); }
  assert.ok(M.planRevisions(ch, { depuis: '2026-06-10', examen: '2026-06-01' }).erreur);
});
