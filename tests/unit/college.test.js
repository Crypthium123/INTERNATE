import test from 'node:test';
import assert from 'node:assert/strict';
import { ANNEES, cycleDe, filieresDe, accorde, parcours, matieresDe } from '../../src/data/referentiel.js';
import { LABOS, cyclesDe, pourMoi } from '../../src/data/labos.js';
import { noteBrevet, mentionDe, ilFaut } from '../../src/js/logic/brevet.js';

test('le collège : quatre classes, une filière, ses matières', () => {
  for (const a of ['6e', '5e', '4e', '3e']) { assert.ok(a in ANNEES); assert.equal(cycleDe(a), 'college'); }
  assert.deepEqual(Object.keys(filieresDe('3e')), ['college']);
  assert.ok(accorde('4e', 'college') && !accorde('4e', 'generale') && !accorde('terminale', 'college'));
  assert.equal(parcours('3e', 'college'), 'Troisième');
  const m = matieresDe({ annee: '5e' }).map((x) => x.id);
  assert.ok(m.includes('technologie') && m.includes('svt') && !m.includes('philosophie') && !m.includes('droit'));
  assert.ok(!matieresDe({ annee: '1ere' }).some((x) => x.id === 'technologie'));
});
test('chaque outil sert à au moins un niveau, et le filtre garde le bon', () => {
  for (const o of LABOS) assert.ok(cyclesDe(o).length, o.id);
  const c = pourMoi(LABOS, 'college', true).map((o) => o.id);
  assert.ok(c.includes('brevet') && c.includes('fractions') && c.includes('comprendre'));
  assert.ok(!c.includes('integrales') && !c.includes('parcoursup') && !c.includes('compta'));
  const l = pourMoi(LABOS, 'lycee', true).map((o) => o.id);
  assert.ok(l.includes('parcoursup') && !l.includes('brevet') && !l.includes('compta'));
  assert.equal(pourMoi(LABOS, 'college', false).length, LABOS.length);
  assert.equal(pourMoi(LABOS, '', true).length, LABOS.length);
});
test('le brevet : note, mention, ce qu’il faut', () => {
  const n = { francais: 14, maths: 14, hg: 14, sciences: 14, oral: 14 };
  assert.equal(Math.round(noteBrevet(13, n) * 100) / 100, 13.6);
  assert.equal(mentionDe(13.6), 'Assez bien');
  assert.equal(mentionDe(9.99), 'Pas encore admis');
  assert.equal(mentionDe(18), 'Très bien avec félicitations');
  assert.equal(Math.round(ilFaut(10, 10) * 100) / 100, 10);
});
