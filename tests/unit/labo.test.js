import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../../src/js/logic/labo.js';
import { ELEMENTS, masse } from '../../src/data/elements.js';
import { conjuguerEs, enLettres, vocabulaire, IRR, GRAMMAIRE, FAUX_AMIS, VERBES_ES } from '../../src/data/langues.js';
import { FAUTES, DATES, TABLEAUX, PHILO, SUJETS } from '../../src/data/savoirs.js';
import { LABOS } from '../../src/data/labos.js';

test('tableau périodique : 118 cases, aucune en double', () => {
  assert.equal(ELEMENTS.length, 118);
  assert.equal(new Set(ELEMENTS.map((e) => `${e.x},${e.y}`)).size, 118);
  const e = (s) => ELEMENTS.find((x) => x.s === s);
  assert.deepEqual([e('H').g, e('He').g, e('C').g, e('Fe').g, e('Au').g, e('Og').g], [1, 18, 14, 8, 11, 18]);
  assert.equal(e('Hf').g, 4); assert.equal(e('La').y, 9); assert.equal(e('Lu').y, 9);
  assert.equal(masse('O'), 15.999);
});
test('équilibrer', () => {
  const t = (s) => { const r = L.equilibrer(s); return [...r.gauche, ...r.droite].map((x) => x[0]).join(','); };
  assert.equal(t('C3H8 + O2 -> CO2 + H2O'), '1,5,3,4');
  assert.equal(t('Fe + O2 -> Fe2O3'), '4,3,2');
  assert.equal(t('MnO4- + Fe^2+ + H+ -> Mn^2+ + Fe^3+ + H2O'), '1,5,8,1,5,4');
  assert.throws(() => L.equilibrer('H2 -> O2'));
});
test('génétique, binaire, logique, tris, chiffres', () => {
  assert.equal(L.croiser('Aa', 'Aa').geno.Aa, 2);
  assert.equal(L.codon('AUG'), 'Met');
  assert.equal(L.cesar(L.cesar('Bonjour', 5), -5), 'Bonjour');
  assert.equal(L.vigenere(L.vigenere('Bonjour', 'CLE'), 'CLE', -1), 'Bonjour');
  assert.deepEqual(L.verite('a et non b').lignes.map((l) => l.at(-1)).map(Number), [0, 0, 1, 0]);
  for (const n of ['bulles', 'selection', 'insertion', 'rapide']) assert.deepEqual(L.etapesTri(n, [3, 1, 2, 5, 4, 1]).at(-1).t, [1, 1, 2, 3, 4, 5], n);
  const r = L.reseau('192.168.1.42', 24); assert.equal(r.reseau, '192.168.1.0'); assert.equal(Number(r.machines), 254);
  assert.equal(L.reseau('300.1.1.1', 24), null);
});
test('espagnol : réguliers, irréguliers, orthographe', () => {
  const c = (v, t) => conjuguerEs(v).temps[t].join(' ');
  assert.equal(c('hablar', 'Présent'), 'hablo hablas habla hablamos habláis hablan');
  assert.equal(c('vivir', 'Passé simple'), 'viví viviste vivió vivimos vivisteis vivieron');
  assert.equal(c('buscar', 'Subjonctif présent').split(' ')[0], 'busque');
  assert.equal(c('cruzar', 'Passé simple').split(' ')[0], 'crucé');
  assert.equal(c('tener', 'Futur').split(' ')[0], 'tendré');
  assert.equal(c('poder', 'Conditionnel').split(' ')[0], 'podría');
  assert.equal(c('ir', 'Imparfait').split(' ')[3], 'íbamos');
  assert.equal(conjuguerEs('escribir').pp, 'escrito');
  assert.equal(conjuguerEs('bonjour'), null);
  for (const v of VERBES_ES) for (const [t, f] of Object.entries(conjuguerEs(v).temps)) assert.equal(f.length, 6, `${v} ${t}`);
  assert.equal(conjuguerEs('coger').temps['Subjonctif présent'][0], 'coja');
  assert.equal(conjuguerEs('seguir').temps['Subjonctif présent'].length, 6);
});
test('nombres en toutes lettres', () => {
  assert.equal(enLettres(21, 'allemand'), 'einundzwanzig');
  assert.equal(enLettres(101, 'allemand'), 'einhunderteins');
  assert.equal(enLettres(342, 'anglais'), 'three hundred and forty-two');
  assert.equal(enLettres(56, 'espagnol'), 'cincuenta y seis');
  assert.equal(enLettres(100, 'espagnol'), 'cien');
  for (const l of ['anglais', 'espagnol', 'allemand']) for (let i = 0; i < 1000; i++) assert.ok(!/undefined|_/.test(enLettres(i, l)), `${l} ${i}`);
});
test('données complètes', () => {
  for (const l of ['anglais', 'espagnol', 'allemand']) { for (const x of vocabulaire(l)) assert.ok(x[0] && x[1], JSON.stringify(x)); for (const g of GRAMMAIRE[l]) assert.ok(g.q && g.bon && g.faux.every(Boolean) && g.r && !g.faux.includes(g.bon), g.q); for (const f of FAUX_AMIS[l]) assert.ok(f[1] && f[3]); }
  for (const v of [...IRR.anglais.l, ...IRR.allemand.l]) assert.equal(v.length, 4, v[0]);
  for (const f of FAUTES) { assert.ok(f.q.includes('___') && f.r && f.faux.length && !f.faux.includes(f.bon), f.q); }
  for (let i = 1; i < DATES.length; i++) assert.ok(DATES[i][0] > DATES[i - 1][0], DATES[i][1]);
  for (const t of TABLEAUX) assert.equal(t.length, 4);
  assert.deepEqual(PHILO.map((x) => x[0]).sort(), Object.keys(SUJETS).sort());
  assert.equal(new Set(LABOS.map((l) => l.id)).size, LABOS.length);
});
test('dictée et formules', () => {
  assert.equal(L.dictee('Il fait beau.', 'il fait beau').filter((x) => !x[1]).length, 0);
  assert.equal(L.dictee('Il fait très beau.', 'il fait beau').filter((x) => !x[1]).length, 1);
  assert.equal(L.dictee('quatre-vingts pages', 'quatre-vingts pages').filter((x) => !x[1]).length, 0);
  assert.equal(L.resoudre((x) => x.d / x.t, 'v', { v: 10, t: 2 }, 'd')?.toFixed(4), '20.0000');
});
