import test from 'node:test';
import assert from 'node:assert/strict';
import { calculer, formater, compiler } from '../../src/js/logic/calcul.js';
import * as R from '../../src/js/logic/revision.js';
import { CITATIONS, THEMES, duJour } from '../../src/data/citations.js';

const c = (s, o) => calculer(s, o);
const pres = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) <= e * Math.max(1, Math.abs(b)), `${a} ≠ ${b}`);

test('calcul : priorités et opérations', () => {
  assert.equal(c('2+3*4'), 14);
  assert.equal(c('(2+3)*4'), 20);
  assert.equal(c('2^3^2'), 512);
  assert.equal(c('-2^2'), -4);
  assert.equal(c('(-2)^2'), 4);
  assert.equal(c('2^-1'), 0.5);
  assert.equal(c('2*-3'), -6);
  assert.equal(c('10-4-3'), 3);
  assert.equal(c('5!'), 120);
  assert.equal(c('50%'), 0.5);
  assert.equal(c('3,5×2'), 7);
  assert.equal(c('12÷4'), 3);
  assert.equal(c('|−5|+1'), 6);
  assert.equal(c('(-8)^(1/3)'), -2);
  assert.equal(c('3²+4²'), 25);
});
test('calcul : produits implicites et fonctions', () => {
  assert.equal(c('2(3+1)'), 8);
  pres(c('2π'), 2 * Math.PI);
  pres(c('2e'), 2 * Math.E);
  assert.equal(c('2e3'), 2000);
  assert.equal(c('√9'), 3);
  assert.equal(c('√(16)+1'), 5);
  pres(c('ln(e)'), 1);
  assert.equal(c('log(1000)'), 3);
  assert.equal(c('(1+1)(2+2)'), 8);
  assert.equal(c('ans+1', { ans: 4 }), 5);
  assert.equal(c('2ans', { ans: 4 }), 8);
  pres(c('cos²(0)'), 1);
});
test('calcul : degrés et radians', () => {
  pres(c('sin(30)', { degres: true }), 0.5);
  assert.equal(c('sin(180)', { degres: true }), 0);
  assert.equal(c('cos(π/2)'), 0);
  pres(c('tan(45)', { degres: true }), 1);
  assert.throws(() => c('tan(90)', { degres: true }));
  pres(c('arcsin(0.5)', { degres: true }), 30);
});
test('calcul : erreurs claires, jamais de code exécuté', () => {
  for (const s of ['', '2+', '1/0', '√(-1)', '2)', 'alert(1)', 'process', 'x+1', '*3', 'sin', 'constructor']) assert.throws(() => c(s), Error, s);
});
test('calcul : courbes', () => {
  const f = (s) => compiler(s, { variables: ['x'] });
  assert.equal(f('x^2-1')({ x: 3 }), 8);
  assert.equal(f('2x')({ x: 5 }), 10);
  assert.equal(f('3x²+2x+1')({ x: 2 }), 17);
  pres(f('sin(x)/x')({ x: 1 }), Math.sin(1));
  pres(f('e^x')({ x: 1 }), Math.E);
  assert.equal(f('x(x+1)')({ x: 2 }), 6);
  pres(f('sin 2x')({ x: 1 }), Math.sin(2));
  pres(f('exp(-x)')({ x: 2 }), Math.exp(-2));
});
test('calcul : affichage', () => {
  assert.equal(formater(0.1 + 0.2), '0,3');
  assert.equal(formater(1234567.5), '1 234 567,5');
  assert.equal(formater(1.5e20), '1,5 × 10²⁰');
  assert.equal(formater(-3), '−3');
  assert.equal(formater(0.000001), '0,000001');
  assert.equal(formater(2e-12), '2 × 10⁻¹²');
});

test('fiches : Leitner', () => {
  let k = R.noter({ q: 'a', r: 'b' }, true, 100);
  assert.deepEqual([k.boite, k.due], [1, 101]);
  k = R.noter(k, true, 101);
  assert.deepEqual([k.boite, k.due], [2, 104]);
  k = R.noter(k, false, 104);
  assert.deepEqual([k.boite, k.due], [0, 104]);
  assert.equal(R.aRevoir([{}, { due: 99 }, { due: 101 }], 100).length, 2);
  assert.deepEqual(R.importer('chat ; cat\n\nsans separateur\nchien\tdog'), [{ q: 'chat', r: 'cat' }, { q: 'chien', r: 'dog' }]);
  assert.equal(R.melanger([1, 2, 3]).length, 3);
});
test('moyenne', () => {
  const n = (note, coef = 1, bareme = 20) => ({ note, coef, bareme });
  assert.equal(R.moyenne([]), null);
  assert.equal(R.moyenne([n(10), n(20)]), 15);
  assert.equal(R.moyenne([n(10, 1), n(16, 2)]), 14);
  assert.equal(R.moyenne([n(5, 1, 10)]), 10);
  assert.equal(R.generale([{ coef: 2, notes: [n(10)] }, { coef: 1, notes: [n(16)] }, { coef: 5, notes: [] }]), 12);
  assert.equal(R.noteNecessaire([n(10)], 12, 1), 14);
  assert.equal(R.noteNecessaire([n(8), n(8)], 12, 2), 16);
  assert.equal(R.lireNombre('12,5'), 12.5);
  assert.equal(R.lireNombre(''), null);
  assert.equal(R.lireNombre('abc'), null);
  assert.equal(R.lireNombre('0'), 0);
});
test('unités', () => {
  pres(R.convertir(1, 'longueur', 'km', 'm'), 1000);
  pres(R.convertir(90, 'vitesse', 'km/h', 'm/s'), 25);
  pres(R.convertir(100, 'temperature', '°C', '°F'), 212);
  pres(R.convertir(0, 'temperature', 'K', '°C'), -273.15);
  assert.throws(() => R.convertir(-300, 'temperature', '°C', 'K'));
  pres(R.convertir(180, 'angle', '°', 'rad'), Math.PI);
  pres(R.convertir(1, 'volume', 'm³', 'L'), 1000);
  for (const [cat, [, l, a, b]] of Object.entries(R.UNITES)) {
    assert.ok(l.some((x) => x[0] === a) && l.some((x) => x[0] === b), cat);
    for (const x of l) pres(R.convertir(R.convertir(7, cat, a, x[0]), cat, x[0], a), 7, 1e-6);
  }
});
test('texte : phrases, mots, lisibilité', () => {
  assert.equal(R.phrases('Bonjour. Ça va ? Oui !').length, 3);
  assert.equal(R.phrases('M. Dupont paie 3.14 euros. Il part.').length, 2);
  assert.equal(R.mots("L'ami d'Anna n'est pas là.").length, 8);
  assert.equal(R.syllabes('chat'), 1);
  assert.equal(R.syllabes('maison'), 2);
  assert.equal(R.syllabes('école'), 2);
  const facile = 'Le chat dort. Il fait beau. La mer est bleue. On joue dehors. Tu manges du pain. Je vais à la mer.';
  const dur = 'L’institutionnalisation progressive des administrations internationales conditionne indubitablement la caractérisation épistémologique contemporaine des organisations intergouvernementales responsables de la réglementation environnementale.';
  assert.ok(R.lisibilite(facile) > 70);
  assert.ok(R.lisibilite(dur) < 30);
  assert.equal(R.lisibilite('court'), null);
  assert.equal(R.analyser('').mots, 0);
});
test('texte : pièges trouvés', () => {
  for (const s of ['Si j’aurais su', 'si tu serais venu', 'si on mangerait', 'malgré que', 'Sa va bien', 'je peut venir', 'J’ai manger une pomme', 'ils a dit', 'comme même', 'un  deux', 'Bonjour,toi', 'le le chat', 'c’est un truc', 'elle est entrain de']) assert.ok(R.pieges(s).length, s);
});
test('texte : pas de fausse alerte sur un texte correct', () => {
  const t = 'Dans cette fable, La Fontaine montre que la raison du plus fort l’emporte. Nous nous demandons si tu viendras. Il a hier terminé son travail. Vous vous trompez. Elle a cher payé sa liberté, car sa vie en dépendait. Il va à la mer. On a mangé, puis nous avons travaillé. Si j’avais su, je serais venu. Il se livre à des excès. Les événements qui se sont produits sont graves. L’amour est beau. www.lemonde.fr est un site. Je me demande si tu mangerais. Si je préparais un plan, si tu espérais, si nous tirions.';
  const l = R.pieges(t);
  assert.deepEqual(l, []);
});
test('citations : complètes, sans doublon', () => {
  assert.equal(new Set(CITATIONS.map((x) => x.id)).size, CITATIONS.length);
  for (const x of CITATIONS) assert.ok(x.texte && x.auteur && x.oeuvre && THEMES[x.theme], x.texte);
  assert.equal(duJour(new Date('2026-12-10T09:00')).id, duJour(new Date('2026-12-10T22:00')).id);
});
