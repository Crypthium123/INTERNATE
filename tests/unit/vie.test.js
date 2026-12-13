import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../../src/js/logic/generer.js';
import * as P from '../../src/js/logic/planning.js';
import * as B from '../../src/js/logic/bac.js';

const COURS = `# La cellule
Mitose : division d’une cellule mère en deux cellules filles identiques.
Le noyau est un organite qui contient l’ADN de la cellule.
En 1953, Watson et Crick découvrent la structure de l’ADN.
Les étapes de la mitose :
- prophase
- métaphase
- anaphase
Exemple : un truc sans intérêt
La photosynthèse transforme le **dioxyde de carbone** en matière organique.
Quelle est l’unité de base du vivant ? La cellule.
| Organite | Rôle |
|---|---|
| Ribosome | fabrique les protéines |
On appelle génome l’ensemble des gènes d’un individu.`;
test('fiches automatiques : chaque tournure de cours est reconnue', () => {
  const f = G.fiches(COURS);
  const de = (q) => f.find((x) => x.q.toLowerCase().includes(q.toLowerCase()))?.r;
  assert.match(de('Mitose'), /^Division/);
  assert.match(de('Qu’est-ce que le noyau'), /^Un organite/);
  assert.match(de('1953'), /Watson/);
  assert.match(de('étapes'), /^Prophase, métaphase/);
  assert.match(de('……'), /Dioxyde de carbone/);
  assert.equal(de('unité de base'), 'La cellule.');
  assert.match(de('Ribosome'), /protéines/);
  assert.match(de('génome'), /ensemble des gènes/);
  assert.equal(f.some((x) => /^Exemple/.test(x.q) || x.q === 'Organite'), false);
  assert.equal(new Set(f.map((x) => x.q)).size, f.length);
});
test('fiches automatiques : textes difficiles', () => {
  assert.deepEqual(G.fiches(''), []);
  assert.deepEqual(G.fiches('https://lycee.fr/cours'), []);
  assert.equal(G.nettoyer('La photo-\nsynthèse est\nun processus.'), 'La photosynthèse est un processus.');
  assert.ok(G.fiches(Array.from({ length: 200 }, (_, i) => `Mot${i} : définition numéro ${i}`).join('\n')).length <= 60);
  const t = Date.now();
  G.fiches('Le a '.repeat(20000));
  G.fiches(`${'x'.repeat(50000)} : ${'y'.repeat(50000)}`);
  assert.ok(Date.now() - t < 1500, 'reste rapide');
});
test('QCM automatiques', () => {
  const q = G.questions(G.fiches(COURS), () => 0.5);
  assert.ok(q.length >= 4);
  for (const x of q) { assert.equal(x.reps.length, 4); assert.equal(x.reps.filter((r) => r.ok).length, 1); assert.equal(new Set(x.reps.map((r) => r.t)).size, 4); }
  assert.deepEqual(G.questions([]), []);
});
const D = (x) => ({ id: x.titre, fait: false, type: 'controle', ...x });
test('planning : séances espacées avant la veille, sans dépasser les disponibilités', () => {
  const { jours, trop } = P.planifier([D({ titre: 'A', date: '2026-12-18' }), D({ titre: 'B', date: '2026-12-14', type: 'devoir' })], P.DISPO, '2026-12-10');
  const a = jours.filter((j) => j.seances.some((s) => s.d.titre === 'A'));
  assert.equal(a.length, 4);
  assert.ok(a.every((j) => j.date < '2026-12-18'));
  assert.deepEqual(a.flatMap((j) => j.seances.filter((s) => s.d.titre === 'A').map((s) => s.n)), [1, 2, 3, 4]);
  assert.ok(jours.every((j) => j.total <= j.dispo));
  assert.equal(trop.length, 0);
  assert.equal(jours[0].seances.some((s) => s.d.titre === 'B'), true);
});
test('planning : débordement, travail déjà fait, jours fermés', () => {
  assert.equal(P.planifier([D({ titre: 'A', date: '2026-12-12' })], [0, 0, 0, 0, 0, 0, 0], '2026-12-10').trop.length, 1);
  assert.equal(P.planifier([D({ titre: 'A', date: '2026-12-11' })], [0, 0, 0, 0, 0, 0, 0], '2026-12-10').jours[0].seances[0].urgent, true);
  assert.equal(P.planifier([D({ titre: 'A', date: '2026-12-18', minutes: 100 })], P.DISPO, '2026-12-10').jours.flatMap((j) => j.seances).length, 0);
  assert.equal(P.planifier([D({ titre: 'A', date: '2026-12-18', minutes: 50 })], P.DISPO, '2026-12-10').jours.flatMap((j) => j.seances)[0].n, 3);
  assert.deepEqual(P.dispoDe({ dispo: ['x'] }), P.DISPO);
});
test('planning : un contrôle pressé n’apparaît qu’une fois', () => {
  const { jours } = P.planifier([D({ titre: 'A', date: '2026-12-11' })], P.DISPO, '2026-12-10');
  assert.equal(jours[0].seances.length, 1);
  assert.equal(jours[0].seances[0].minutes, 100);
});
test('bac : coefficients et calculs', () => {
  for (const v of ['generale', 'technologique']) { const s = (g) => B.EPREUVES[v].filter((e) => !g || e[3] === g).reduce((a, e) => a + e[2], 0); assert.equal(s(), 100); assert.equal(s('cc'), 40); }
  const b = B.bilan('generale', { fre: 12, fro: 14 });
  assert.equal(b.moyenne, 13);
  assert.ok(Math.abs(B.necessaire(b, 12) - (1200 - 130) / 90) < 1e-9);
  assert.equal(B.bilan('generale', {}).moyenne, null);
  assert.equal(B.mention(16), 'Mention très bien');
  assert.equal(B.mention(9.99), 'Rattrapage');
});
