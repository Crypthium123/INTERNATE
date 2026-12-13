import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { chargerLexique, conjuguer, trouver, suggestions, indexFormes } from '../../src/js/logic/conjugaison.js';

const lex = chargerLexique(JSON.parse(readFileSync(new URL('../../src/data/verbes.json', import.meta.url))));
const t = (inf, mode, nom, opt) => conjuguer(lex, inf, opt).modes.find((m) => m.mode === mode).temps.find((x) => x.nom === nom).lignes.map((l) => l.join(''));

test('le lexique contient plus de 7 000 verbes', () => assert.ok(lex.liste.length > 7000));

test('présents réguliers et irréguliers', () => {
  assert.deepEqual(t('finir', 'Indicatif', 'Présent'), ['je finis', 'tu finis', 'il finit', 'nous finissons', 'vous finissez', 'ils finissent']);
  assert.deepEqual(t('manger', 'Indicatif', 'Présent')[3], 'nous mangeons');
  assert.deepEqual(t('appeler', 'Indicatif', 'Présent')[0], "j'appelle");
  assert.deepEqual(t('dormir', 'Indicatif', 'Présent')[0], 'je dors');
  assert.deepEqual(t('courir', 'Indicatif', 'Futur simple')[0], 'je courrai');
  assert.deepEqual(t('finir', 'Indicatif', 'Passé simple')[3], 'nous finîmes');
  assert.deepEqual(t('asseoir', 'Indicatif', 'Présent')[0], "j'assieds");
});

test('élision et h aspiré', () => {
  assert.equal(t('habiter', 'Indicatif', 'Présent')[0], "j'habite");
  assert.equal(t('haïr', 'Indicatif', 'Présent')[0], 'je hais');
  assert.equal(t('hurler', 'Indicatif', 'Présent')[0], 'je hurle');
  assert.equal(t('écrire', 'Subjonctif', 'Présent')[0], "que j'écrive");
  assert.equal(t('écrire', 'Subjonctif', 'Présent')[2], "qu'il écrive");
});

test('temps composés et accords', () => {
  assert.equal(t('aller', 'Indicatif', 'Passé composé')[0], 'je suis allé');
  assert.equal(t('aller', 'Indicatif', 'Passé composé', { feminin: true })[5], 'elles sont allées');
  assert.equal(t('manger', 'Indicatif', 'Plus-que-parfait')[0], "j'avais mangé");
  assert.equal(t('monter', 'Indicatif', 'Passé composé', { auxiliaire: 'avoir' })[0], "j'ai monté");
  assert.equal(t('connaître', 'Conditionnel', 'Présent')[4], 'vous connaîtriez');
});

test('verbes pronominaux', () => {
  assert.equal(t('laver', 'Indicatif', 'Présent', { pronominal: true })[0], 'je me lave');
  assert.equal(t('habiller', 'Indicatif', 'Présent', { pronominal: true })[1], "tu t'habilles");
  assert.equal(t('laver', 'Indicatif', 'Passé composé', { pronominal: true })[2], "il s'est lavé");
  assert.equal(t('lever', 'Impératif', 'Présent', { pronominal: true })[0], 'lève-toi');
  assert.equal(conjuguer(lex, 'asseoir', { pronominal: true }).titre, "s'asseoir");
});

test('verbes impersonnels : seulement la 3e personne', () => {
  assert.deepEqual(t('falloir', 'Indicatif', 'Présent'), ['il faut']);
  assert.deepEqual(t('falloir', 'Indicatif', 'Passé composé'), ['il a fallu']);
});

test('recherche tolérante aux accents et au pronominal', () => {
  assert.equal(trouver(lex, 'etre').inf, 'être');
  assert.deepEqual(trouver(lex, 'se lever'), { inf: 'lever', pronominal: true });
  assert.deepEqual(trouver(lex, 's’asseoir'), { inf: 'asseoir', pronominal: true });
  assert.equal(trouver(lex, 'zzz'), null);
  assert.ok(suggestions(lex, 'mang').includes('manger'));
});

test('aucun verbe ne produit de forme vide ou « undefined »', () => {
  for (const v of lex.liste) {
    const c = conjuguer(lex, v);
    for (const m of c.modes) for (const tp of m.temps) for (const l of tp.lignes) {
      assert.ok(l[1] && !/undefined|\bnull\b/.test(l.join('')), `${v} / ${tp.nom} : ${l}`);
    }
  }
  assert.equal(indexFormes(lex).get('mangeons'), 'manger');
});
