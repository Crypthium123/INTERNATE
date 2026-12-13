import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { lireGuides } from '../../src/js/logic/guides.js';
import { EXERCICES } from '../../src/js/labos/exercices.js';
import { LABOS } from '../../src/data/labos.js';
import { MATIERES } from '../../src/data/referentiel.js';
import { lienVideo, recherchesVideo } from '../../src/js/logic/video.js';
const MATS = new Set(MATIERES.map((m) => m.id));

const D = new URL('../../src/data/guides/', import.meta.url);
const G = lireGuides(readdirSync(D).map((f) => readFileSync(new URL(f, D), 'utf8')).join('\n'));
const IDS = new Set(LABOS.map((l) => l.id));

test('chaque fiche de cours vise un outil, chaque outil a sa fiche', () => {
  for (const k of Object.keys(G)) assert.ok(k.startsWith('fiche:') ? MATS.has(k.split(':')[1]) && k.split(':')[2] : IDS.has(k.split(':')[0]), k);
  const dits = new Set(Object.keys(G).map((k) => k.split(':')[0]));
  for (const id of IDS) assert.ok(['minifiches', 'comprendre'].includes(id) || dits.has(id), `${id} sans fiche`);
});
test('les questions ont trois choix ou plus, tous différents', () => {
  for (const [k, g] of Object.entries(G)) for (const x of g.questions) { assert.ok(x.q && x.reps.length >= 3, `${k} : ${x.q}`); assert.equal(new Set(x.reps).size, x.reps.length, `${k} : ${x.q}`); assert.ok(x.reps.every(Boolean), `${k} : ${x.q}`); }
});
test('les exercices tirés au hasard sont toujours justes', () => {
  for (const [id, l] of Object.entries(EXERCICES)) {
    assert.ok(IDS.has(id), id);
    for (const f of l) for (let i = 0; i < 300; i++) {
      const x = f();
      const ou = `${id} : ${JSON.stringify(x)}`;
      assert.doesNotMatch(`${x.q}${x.exp}`, /NaN|undefined|Infinity|null|\+ -|- -|\+ \+/, ou);
      assert.ok(x.q, ou);
      assert.equal((`${x.q}${x.exp}`.match(/\$/g) || []).length % 2, 0, ou);
      if (x.reps) { assert.ok(x.reps.includes(x.bon) && x.reps.length >= 2 && new Set(x.reps).size === x.reps.length, ou); } else if (x.ok) assert.ok(x.montre && x.ok(x.montre) && !x.ok('zzz'), ou); else assert.ok(Number.isFinite(x.attendu) && x.tol > 0, ou);
    }
  }
});
test('la vidéo : une recherche YouTube en français, sans formule ni caractère cassé', () => {
  const u = new URL(lienVideo('Le pH $[H_3O^+]$', 'physique-chimie'));
  assert.equal(u.hostname, 'www.youtube.com');
  assert.equal(u.searchParams.get('hl'), 'fr');
  assert.doesNotMatch(u.searchParams.get('search_query'), /[$\\{}^]/);
  assert.match(u.searchParams.get('search_query'), /^Le pH \[H3O\+\] explication cours$/);
  assert.ok(recherchesVideo('Les vecteurs', 'mathematiques').some(([n]) => n === 'Yvan Monka'));
});
