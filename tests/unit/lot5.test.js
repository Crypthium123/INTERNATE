import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../../src/js/logic/lot5.js';

const proche = (a, b, tol = 1e-6) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} ≠ ${b}`);

test('formules chimiques', () => {
  assert.deepEqual(M.atomes('Ca(OH)2'), { Ca: 1, O: 2, H: 2 });
  assert.deepEqual(M.atomes('H₂O'), { H: 2, O: 1 });
  assert.deepEqual(M.atomes('Al2(SO4)3'), { Al: 2, S: 3, O: 12 });
  for (const f of ['Xx2', '((', 'H0', '', 'h2o', 'Ca(OH']) assert.equal(M.atomes(f), null, f);
});

test('équilibrer : toutes les équations proposées, et le bilan est juste', () => {
  assert.deepEqual(M.equilibrer(M.lireEquation('C8H18 + O2 -> CO2 + H2O')), [2, 25, 16, 18]);
  assert.deepEqual(M.equilibrer(M.lireEquation('Fe + O2 → Fe2O3')), [4, 3, 2]);
  for (const e of M.EQUATIONS) {
    const q = M.lireEquation(e); const c = M.equilibrer(q);
    assert.ok(c, e);
    assert.ok(M.bilanAtomes(q, c).every((x) => x.ok), e);
  }
  assert.equal(M.equilibrer(M.lireEquation('H2O -> H2O2')), null);
  assert.equal(M.lireEquation('H2 + O2'), null);
  assert.equal(M.lireEquation('2H2 + O2 -> 2H2O').reactifs[0], 'H2');
});

test('dilution et verrerie', () => {
  assert.deepEqual(M.dilution({ C1: 0.1, V1: 10, C2: null, V2: 100 }), { C1: 0.1, V1: 10, C2: 0.01, V2: 100 });
  proche(M.dilution({ C1: 2, V1: null, C2: 0.1, V2: 100 }).V1, 5);
  assert.equal(M.dilution({ C1: 1, V1: 1, C2: 1, V2: 1 }), null);
  assert.ok(M.verrerie(10).some((x) => x.pipette === 10 && x.fiole === 100));
});

test('champ électrique et satellites', () => {
  const c = M.champ([{ x: 0, y: 0, q: 1e-9 }], 1, 0);
  proche(c.E, 8.99); proche(c.V, 8.99);
  const d = M.champ([{ x: -1, y: 0, q: 1e-9 }, { x: 1, y: 0, q: 1e-9 }], 0, 0);
  proche(d.E, 0);
  const r = M.rayonPourPeriode(M.ASTRES.terre.M, 86164);
  proche((r - M.ASTRES.terre.R) / 1e3, 35792, 1e-3);
  proche(M.orbite(M.ASTRES.terre.M, r).T, 86164);
});

test('décibels', () => {
  proche(M.niveau(1e-12), 0);
  proche(M.somme([60, 60]), 63.0103, 1e-5);
  proche(M.aDistance(80, 1, 10), 60);
  proche(M.dureeSure(83), 4);
  assert.equal(M.dureeSure(70), Infinity);
});

test('résolution numérique', () => {
  const f = (x) => x * x - 2;
  const d = M.dichotomie(f, 1, 2, 1e-3);
  assert.ok(Math.abs(d.x - Math.SQRT2) < 1e-3 && d.etapes.length === 10);
  assert.equal(M.dichotomie(f, 2, 3), null);
  proche(M.newton(f, 1).x, Math.SQRT2, 1e-9);
  const b = M.balayage(f, 0, 3, 0.1);
  assert.ok(b.a <= Math.SQRT2 && b.b >= Math.SQRT2);
});

test('image numérique', () => {
  assert.equal(M.hex(255, 128, 0), '#FF8000');
  assert.deepEqual(M.rgb('#f80'), [255, 136, 0]);
  assert.equal(M.rgb('zz'), null);
  assert.equal(M.binaire(5), '00000101');
  assert.equal(M.taille(M.poidsImage(1920, 1080)), '6,22 Mo');
  assert.equal(M.nbCouleurs(24), 16777216);
});

test('participe passé', () => {
  assert.equal(M.accorder('pris', 'm', 'p'), 'pris');
  assert.equal(M.accorder('pris', 'f', 'p'), 'prises');
  assert.equal(M.accorder('mangé', 'f', 's'), 'mangée');
  assert.equal(M.accorder('fini', 'm', 'p'), 'finis');
  assert.equal(M.regleAccord({ aux: 'avoir', cod: 'apres' }).avec, null);
  assert.equal(M.regleAccord({ aux: 'avoir', cod: 'avant' }).avec, 'cod');
  assert.equal(M.regleAccord({ aux: 'etre' }).avec, 'sujet');
  for (const [, base, , rep] of M.PHRASES_PP) assert.ok(rep.startsWith(base.slice(0, -1)), rep);
});

test('fuseaux horaires', () => {
  assert.equal(M.decalage('Asia/Tokyo', new Date(Date.UTC(2026, 0, 1))), 540);
  assert.equal(M.decalage('Europe/Paris', new Date(Date.UTC(2026, 0, 1))), 60);
  assert.equal(M.decalage('Europe/Paris', new Date(Date.UTC(2026, 6, 1))), 120);
  assert.equal(M.decalage('Asia/Kolkata'), 330);
  assert.deepEqual(M.heureLocale('Asia/Tokyo', new Date(Date.UTC(2026, 0, 1, 20, 0))), { h: 5, m: 0, jour: 1 });
  assert.deepEqual(M.heureLocale('America/Los_Angeles', new Date(Date.UTC(2026, 0, 1, 3, 30))), { h: 19, m: 30, jour: -1 });
  assert.equal(M.ecartTexte(-330), '−5 h 30');
  for (const [, z] of M.VILLES) assert.ok(Number.isFinite(M.decalage(z)), z);
});

test('échelles et rentabilité', () => {
  assert.equal(M.longueur(M.reelle(4, 25000)), '1 km');
  assert.equal(M.longueur(M.surCarte(5e5, 1e6)), '5 mm');
  const r = M.rentabilite({ CF: 30000, p: 50, cvu: 30, q: 2000 });
  assert.equal(r.seuilQ, 1500); assert.equal(r.seuilCA, 75000); assert.equal(r.resultat, 10000); assert.equal(r.pointMort, 270);
  assert.equal(M.rentabilite({ CF: 100, p: 10, cvu: 12 }).seuilQ, Infinity);
});

test('glycémie : un modèle cohérent', () => {
  const repas = [{ t: 420, glucides: 60 }, { t: 750, glucides: 90 }, { t: 1170, glucides: 80 }];
  const ext = (r) => [Math.min(...r.map((q) => q.G)), Math.max(...r.map((q) => q.G))];
  const [a, b] = ext(M.glycemie({ profil: 'sain', repas }));
  assert.ok(a >= 0.7 && b <= 1.6, `${a} ${b}`);
  const [, t1] = ext(M.glycemie({ profil: 'type1', repas }));
  assert.ok(t1 > 2.5);
  const [c, d] = ext(M.glycemie({ profil: 'type1', repas, injections: [{ t: 410, unites: 6 }, { t: 740, unites: 9 }, { t: 1160, unites: 8 }] }));
  assert.ok(c > 0.7 && d < 1.8, `${c} ${d}`);
  const [, t2] = ext(M.glycemie({ profil: 'type2', repas }));
  assert.ok(t2 > b + 0.2);
});
