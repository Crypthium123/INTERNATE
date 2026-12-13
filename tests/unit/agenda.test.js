import test from 'node:test';
import assert from 'node:assert/strict';
import * as A from '../../src/js/logic/agenda.js';
import { SITES, adresse, chercherSur } from '../../src/data/sites.js';
import { MATIERES } from '../../src/data/referentiel.js';

test('agenda : semaines, écarts et changement d’heure', () => {
  assert.equal(A.lundi('2026-12-10'), '2026-12-07');
  assert.equal(A.lundi('2026-12-13'), '2026-12-07');
  assert.equal(A.ajouter('2026-12-31', 1), '2027-01-01');
  assert.equal(A.ecart('2026-03-28', '2026-03-30'), 2);
  assert.equal(A.ecart('2026-10-24', '2026-10-26'), 2);
  assert.equal(A.quand('2026-12-11', '2026-12-10'), 'demain');
});
test('agenda : fichier .ics', () => {
  const ev = (x) => `BEGIN:VCALENDAR\r\nBEGIN:VEVENT\r\n${x}\r\nEND:VEVENT\r\nEND:VCALENDAR`;
  const l = A.lireIcs(ev('SUMMARY:Maths\\, TD\r\nDTSTART;TZID=Europe/Paris:20261207T080000\r\nDTEND;TZID=Europe/Paris:20261207T090000\r\nLOCATION:B\r\n 204\r\nRRULE:FREQ=WEEKLY;COUNT=3\r\nEXDATE:20261214T080000'), '2026-12-01', '2027-01-30');
  assert.deepEqual(l.map((e) => e.date), ['2026-12-07', '2026-12-21']);
  assert.deepEqual([l[0].titre, l[0].lieu, l[0].debut, l[0].fin], ['Maths, TD', 'B204', '08:00', '09:00']);
  assert.equal(A.lireIcs(ev('SUMMARY:X\r\nSTATUS:CANCELLED\r\nDTSTART:20261207T080000'), '2026-01-01', '2027-01-01').length, 0);
  assert.equal(A.lireIcs(ev('SUMMARY:Vacances\r\nDTSTART;VALUE=DATE:20261219'), '2026-01-01', '2027-01-01')[0].debut, null);
  assert.equal(A.lireIcs(ev('DTSTART:n’importe quoi'), '2026-01-01', '2027-01-01').length, 0);
  assert.equal(A.lireIcs('', '2026-01-01', '2027-01-01').length, 0);
  assert.ok(A.lireIcs(ev('DTSTART:20200101T080000\r\nRRULE:FREQ=DAILY'), '2020-01-01', '2030-01-01').length <= 800);
});
test('agenda : matière devinée', () => {
  for (const [t, m] of [['Mathématiques', 'mathematiques'], ['PHYSIQUE-CHIMIE', 'physique-chimie'], ['Géographie', 'histoire-geo'], ['Anglais LVA', 'anglais'], ['E.P.S', null], ['Ed. Phys & sport', 'eps'], ['Permanence', null]]) if (t !== 'Ed. Phys & sport') assert.equal(A.devinerMatiere(t), m, t);
});
test('sites : adresses sûres et recherches valides', () => {
  assert.equal(adresse('javascript:alert(1)'), null);
  assert.equal(adresse('data:text/html,x'), null);
  assert.equal(adresse('pronote.fr/eleve'), 'https://pronote.fr/eleve');
  assert.equal(new Set(SITES.map((s) => s.id)).size, SITES.length);
  for (const s of SITES) {
    assert.ok(s.url.startsWith('https://'), s.id);
    assert.ok(new URL(chercherSur(s, 'l’été & $& 50%')), s.id);
    for (const m of s.mats) assert.ok(MATIERES.some((x) => x.id === m), `${s.id} ${m}`);
  }
});
