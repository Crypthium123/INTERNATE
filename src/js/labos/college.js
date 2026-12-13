// Les outils du collège : le brevet et les fractions.
import { h, fill, icon, saisie, choix, rendreLigne, nb, btn, carte, curseur, resultat, s } from './kit.js';
import { pgcd } from '../logic/labo.js';

// ═══ Le brevet ═══
import { EPREUVES, MENTIONS, SOCLE, NIVEAUX_SOCLE, noteBrevet, mentionDe, ilFaut } from '../logic/brevet.js';

export function brevet(zone, ctx) {
  const mem = ctx.memoire('brevet', { bareme: 'nouveau', cc: 12, n: {}, socle: {}, date: '' });
  const v = mem.v;
  const corps = h('div', {});
  const res = h('div', {});
  const rendre = () => {
    mem.ecrire();
    if (v.bareme === 'ancien') {
      const pts = SOCLE.reduce((t, [, k]) => t + (v.socle[k] ?? 40), 0) + v.n.francais * 5 + v.n.maths * 5 + v.n.hg * 2.5 + v.n.sciences * 2.5 + v.n.oral * 5;
      const note = pts / 40;
      fill(res, resultat('Ton total', `${nb(Math.round(pts))} / 800`, `${mentionDe(note)} : il faut 400 points pour l’avoir, 480 pour assez bien, 560 pour bien, 640 pour très bien.`, note >= 10 ? 't-vert' : 't-rouge'));
      return;
    }
    const note = noteBrevet(v.cc, v.n);
    const m = mentionDe(note);
    fill(res, resultat('Ta note au brevet', `${nb(Math.round(note * 100) / 100)} / 20`, m, note >= 10 ? (note >= 14 ? 't-vert' : 't-jaune') : 't-rouge'),
      carte('Ce qu’il te faut aux épreuves', h('p', { class: 'discret' }, `Avec ${nb(v.cc)} de moyenne en 3e, la moyenne à obtenir aux épreuves finales :`),
        h('ul', { class: 'lab-c-notions' }, MENTIONS.slice().reverse().map(([seuil, nom]) => { const f = ilFaut(v.cc, seuil); return h('li', {}, h('strong', {}, nom), f <= 0 ? ' : déjà assuré' : f > 20 ? ' : impossible cette année' : ` : ${nb(Math.round(f * 10) / 10)} sur 20`); }))));
  };
  const notes = () => EPREUVES.map(([k, nom]) => curseur(nom, { min: 0, max: 20, pas: 0.5, val: v.n[k] ?? 10, unite: '/ 20' }, (x) => { v.n[k] = x; rendre(); }));
  for (const [k] of EPREUVES) v.n[k] ??= 10;
  const voir = () => {
    if (v.bareme === 'ancien') fill(corps, carte('Le socle (contrôle continu, 400 points)', SOCLE.map(([nom, k]) => h('div', { class: 'lab-ligne-socle' }, h('span', {}, nom), choix(NIVEAUX_SOCLE.map(([p, t]) => [String(p), t]), String(v.socle[k] ?? 40), (x) => { v.socle[k] = Number(x); rendre(); }, nom)))), carte('Les épreuves finales', notes()));
    else fill(corps, carte('Ma moyenne de 3e (40 %)', curseur('Moyenne générale', { min: 0, max: 20, pas: 0.1, val: v.cc, unite: '/ 20' }, (x) => { v.cc = x; rendre(); })), carte('Les épreuves finales (60 %)', notes()));
    rendre();
  };
  const jours = h('div', {});
  const date = saisie({ type: 'date', value: v.date, 'aria-label': 'Date du brevet', onchange: () => { v.date = date.value; mem.ecrire(); compte(); } });
  const compte = () => { const j = v.date ? Math.ceil((new Date(`${v.date}T08:00`) - Date.now()) / 864e5) : null; fill(jours, j === null ? h('p', { class: 'discret' }, 'Mets la date de ton brevet pour voir le compte à rebours.') : j > 0 ? h('p', { class: 'grand-nombre' }, `J − ${j}`) : h('p', {}, j === 0 ? 'C’est aujourd’hui. Bon courage !' : 'Le brevet est passé.')); };
  compte();
  fill(zone, h('div', { class: 'lab-barre' }, choix([['nouveau', 'Barème 2026'], ['ancien', 'Ancien barème (800 points)']], v.bareme, (x) => { v.bareme = x; mem.ecrire(); voir(); }, 'Barème')),
    h('div', { class: 'deux', style: 'margin-top:16px' }, h('div', { class: 'pile-v' }, corps), h('div', { class: 'pile-v' }, res, carte('Le compte à rebours', date, jours),
      h('p', { class: 'discret petit' }, 'Les règles du brevet changent souvent : vérifie le barème de ton année auprès de ton collège.'))));
  voir();
}

// ═══ Les fractions ═══
const reduire = (a, b) => { const g = pgcd(a, b) || 1; return b < 0 ? [-a / g, -b / g] : [a / g, b / g]; };
const tex = (a, b) => (b === 1 ? `${a}` : `${a < 0 ? '-' : ''}\\dfrac{${Math.abs(a)}}{${b}}`);
const txt = (a, b) => (b === 1 ? `${a}` : `${a} / ${b}`);
const COUL = ['#ffd43b', '#4dabf7', '#ff8787', '#69db7c'];

/** Des parts de pizza : n parts colorées sur des pizzas coupées en d. */
function pizzas(num, den, coul = COUL[0]) {
  const nbP = Math.max(1, Math.ceil(num / den));
  const R = 70;
  return h('div', { class: 'fr-pizzas', role: 'img', 'aria-label': `${num} parts sur des pizzas coupées en ${den}` }, Array.from({ length: Math.min(nbP, 6) }, (_, p) => s('svg', { viewBox: '-80 -80 160 160', width: 150, height: 150 },
    Array.from({ length: den }, (_, i) => {
      const a0 = (i / den) * 2 * Math.PI - Math.PI / 2;
      const a1 = ((i + 1) / den) * 2 * Math.PI - Math.PI / 2;
      const plein = p * den + i < num;
      const d = den === 1 ? `M ${R} 0 A ${R} ${R} 0 1 1 ${R - 0.01} -0.01 Z` : `M 0 0 L ${R * Math.cos(a0)} ${R * Math.sin(a0)} A ${R} ${R} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${R * Math.cos(a1)} ${R * Math.sin(a1)} Z`;
      return s('path', { d, fill: plein ? coul : 'transparent', stroke: 'currentColor', 'stroke-width': 2, opacity: plein ? 1 : 0.5 });
    }))));
}

export function fractions(zone, ctx) {
  const mem = ctx.memoire('fractions', { mode: 'voir', a: 3, b: 4, c: 1, d: 6, op: '+' });
  const v = mem.v;
  const corps = h('div', {});
  function voir() {
    const out = h('div', {});
    const maj = () => {
      mem.ecrire();
      const [p, q] = reduire(v.a, v.b);
      fill(out, pizzas(v.a, v.b), h('div', { class: 'duo trio', style: 'margin-top:16px' },
        resultat('Simplifiée', txt(p, q), p === v.a ? 'Elle est déjà irréductible.' : `On divise en haut et en bas par ${pgcd(v.a, v.b)}.`),
        resultat('En décimal', nb(Math.round((v.a / v.b) * 10000) / 10000), Number.isInteger((v.a / v.b) * 1e4) ? '' : 'Valeur arrondie.'),
        resultat('En pourcentage', `${nb(Math.round((v.a / v.b) * 1000) / 10)} %`, v.a > v.b ? 'Plus que le tout : plus de 100 %.' : '')));
    };
    fill(corps, carte('Ta fraction', h('div', { class: 'duo' }, curseur('Numérateur (les parts prises)', { min: 0, max: 24, val: v.a }, (x) => { v.a = x; maj(); }), curseur('Dénominateur (en combien on coupe)', { min: 1, max: 12, val: v.b }, (x) => { v.b = x; maj(); }))), out);
    maj();
  }
  function calculer() {
    const out = h('div', {});
    const champs = ['a', 'b', 'c', 'd'].map((k) => saisie({ type: 'number', value: v[k], step: 1, 'aria-label': { a: 'Numérateur 1', b: 'Dénominateur 1', c: 'Numérateur 2', d: 'Dénominateur 2' }[k], class: 'saisie fr-n', oninput: (e) => { const x = Math.round(Number(e.target.value)); if (Number.isFinite(x)) { v[k] = x; maj(); } } }));
    const maj = () => {
      mem.ecrire();
      const { a, b, c, d, op } = v;
      if (!b || !d || (op === '÷' && !c)) { fill(out, h('p', { class: 'alerte err' }, 'On ne peut pas diviser par zéro.')); return; }
      const pas = [];
      let r;
      if (op === '+' || op === '−') {
        const m = (b * d) / pgcd(b, d);
        const s1 = op === '+' ? 1 : -1;
        pas.push(`On met au même dénominateur, ${m} : $${tex(a, b)} ${op === '+' ? '+' : '-'} ${tex(c, d)} = \\dfrac{${a * (m / b)}}{${m}} ${op === '+' ? '+' : '-'} \\dfrac{${c * (m / d)}}{${m}}$`);
        r = [a * (m / b) + s1 * c * (m / d), m];
        pas.push(`On ajoute les numérateurs : $\\dfrac{${r[0]}}{${m}}$`);
      } else if (op === '×') {
        r = [a * c, b * d];
        pas.push(`On multiplie en haut et en bas : $\\dfrac{${a} \\times ${c}}{${b} \\times ${d}} = \\dfrac{${r[0]}}{${r[1]}}$`);
      } else {
        r = [a * d, b * c];
        pas.push(`Diviser, c’est multiplier par l’inverse : $${tex(a, b)} \\times \\dfrac{${d}}{${c}} = \\dfrac{${r[0]}}{${r[1]}}$`);
      }
      const f = reduire(...r);
      if (f[0] !== r[0] || f[1] !== r[1]) pas.push(`On simplifie par ${Math.abs(r[1] / f[1])} : $${tex(...f)}$`);
      fill(out, resultat('Le résultat', txt(...f), `Environ ${nb(Math.round((f[0] / f[1]) * 1000) / 1000)}`), carte('Les étapes', h('ol', { class: 'lab-c-pas' }, pas.map((x) => h('li', {}, rendreLigne(x))))));
    };
    fill(corps, carte('Ton calcul', h('div', { class: 'fr-calc' }, h('div', { class: 'fr-f' }, champs[0], h('i'), champs[1]), choix(['+', '−', '×', '÷'].map((x) => [x, x]), v.op, (x) => { v.op = x; maj(); }, 'Opération'), h('div', { class: 'fr-f' }, champs[2], h('i'), champs[3]))), out);
    maj();
  }
  function comparer() {
    const out = h('div', {});
    const maj = () => {
      mem.ecrire();
      const x = v.a / v.b; const y = v.c / v.d;
      const sgn = x === y ? '=' : x < y ? '<' : '>';
      fill(out, h('div', { class: 'duo' }, h('div', {}, pizzas(v.a, v.b, COUL[0])), h('div', {}, pizzas(v.c, v.d, COUL[1]))), resultat('Comparaison', `${txt(v.a, v.b)}  ${sgn}  ${txt(v.c, v.d)}`, `Produits en croix : ${v.a} × ${v.d} = ${v.a * v.d} et ${v.c} × ${v.b} = ${v.c * v.b}.`));
    };
    fill(corps, carte('Deux fractions', h('div', { class: 'duo' }, curseur('Numérateur 1', { min: 0, max: 24, val: v.a }, (x) => { v.a = x; maj(); }), curseur('Dénominateur 1', { min: 1, max: 12, val: v.b }, (x) => { v.b = x; maj(); }), curseur('Numérateur 2', { min: 0, max: 24, val: v.c }, (x) => { v.c = x; maj(); }), curseur('Dénominateur 2', { min: 1, max: 12, val: v.d }, (x) => { v.d = x; maj(); }))), out);
    maj();
  }
  const MODES = { voir, calculer, comparer };
  fill(zone, h('div', { class: 'lab-barre' }, choix([['voir', 'Voir une fraction', 'eye'], ['calculer', 'Calculer', 'calc'], ['comparer', 'Comparer', 'swap']], v.mode, (x) => { v.mode = x; mem.ecrire(); MODES[x](); }, 'Mode')), h('div', { style: 'margin-top:16px' }, corps));
  (MODES[v.mode] || voir)();
}
export { icon, btn };
