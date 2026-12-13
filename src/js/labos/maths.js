import { h, fill, saisie, champ, toast, choix, rendreLigne, nb, alea, pris, btn, carte, lire, resultat, curseur, toile, trait, point, ecrit, repere, quiz, apprendre, formules, tableau } from './kit.js';
import { compiler } from '../logic/calcul.js';
import { pgcd, facteurs, diviseurs, racine, statistiques, loiBinomiale, exposant } from '../logic/labo.js';
import { DERIVEES } from '../../data/savoirs.js';

const L = (v) => nb(v).replace(/,/g, '{,}').replace(/ /g, '\\,');
const sg = (v, terme = '') => (v < 0 ? `- ${L(-v)}${terme}` : `+ ${L(v)}${terme}`);
const co = (v, x = 'x') => (v === 1 ? x : v === -1 ? `-${x}` : `${L(v)}${x}`);
const sco = (v, x = 'x') => (v < 0 ? `- ${co(-v, x)}` : `+ ${co(v, x)}`);
const ent = (...l) => l.every(Number.isInteger);
/** Fraction simplifiée en LaTeX si tout est entier. */
const frac = (a, b) => { if (!ent(a, b)) return L(a / b); const g = pgcd(a, b) * (b < 0 ? -1 : 1) || 1; const [x, y] = [a / g, b / g]; return y === 1 ? L(x) : `${x < 0 ? '-' : ''}\\dfrac{${Math.abs(x)}}{${y}}`; };
const poly = (a, b, c) => [a ? co(a, 'x^2') : '', b ? (a ? sco(b) : co(b)) : '', c || (!a && !b) ? (a || b ? sg(c) : L(c)) : ''].filter(Boolean).join(' ');
const etapes = (l) => h('ol', { class: 'lab-etapes' }, l.map((x) => h('li', {}, rendreLigne(x))));
const nombre = (nom, val, fn) => { const i = saisie({ value: val, autocomplete: 'off', oninput: fn }); return { i, el: champ(nom, i), get v() { return lire(i.value); } }; };

// ═══ Étude de fonction ═══
export function etude(zone) {
  let f = null;
  let [x0, x1] = [-5, 5];
  let a = 1;
  const expr = saisie({ value: 'x^3 - 3x + 1', autocomplete: 'off', spellcheck: 'false', oninput: () => maj() });
  const g = saisie({ value: '-5', inputmode: 'text', oninput: () => maj() });
  const d = saisie({ value: '5', inputmode: 'text', oninput: () => maj() });
  const F = (x) => { try { const v = f({ x }); return Number.isFinite(v) ? v : NaN; } catch { return NaN; } };
  const D = (x) => { const e = 1e-5 * Math.max(1, Math.abs(x)); return (F(x + e) - F(x - e)) / (2 * e); };
  const infos = h('div', { class: 'pile-v' });
  const cur = curseur('Tangente en x =', { min: -5, max: 5, pas: 0.05, val: 1 }, (v) => { a = v; dessin.redessine(); tangente(); });
  const eq = h('p', { class: 'lab-rendu ok', 'aria-live': 'polite' });
  const dessin = toile((x, W, H, c) => {
    if (!f) return;
    const pts = [];
    for (let i = 0; i <= 600; i++) { const u = x0 + ((x1 - x0) * i) / 600; pts.push([u, F(u)]); }
    const ys = pts.map((p) => p[1]).filter(Number.isFinite).sort((p, q) => p - q);
    if (!ys.length) return;
    let lo = ys[Math.floor(ys.length * 0.02)];
    let hi = ys[Math.ceil(ys.length * 0.98) - 1];
    const m = (hi - lo) * 0.12 || 1;
    lo -= m; hi += m;
    const { X, Y } = repere(x, W, H, c, { x0, x1, y0: lo, y1: hi });
    x.save(); x.beginPath(); x.rect(0, 0, W, H - 29); x.clip();
    let seg = [];
    for (const [u, v] of pts) { if (!Number.isFinite(v) || (seg.length && Math.abs(v - seg.at(-1)[2]) > (hi - lo) * 3)) { if (seg.length > 1) trait(x, '#6d8dff', 3, seg); seg = []; } if (Number.isFinite(v)) seg.push([X(u), Y(Math.max(lo - (hi - lo) * 2, Math.min(hi + (hi - lo) * 2, v))), v]); }
    if (seg.length > 1) trait(x, '#6d8dff', 3, seg);
    const fa = F(a); const da = D(a);
    if (Number.isFinite(fa) && Number.isFinite(da)) { trait(x, '#ff6b5e', 2, [[X(x0), Y(fa + da * (x0 - a))], [X(x1), Y(fa + da * (x1 - a))]], [7, 6]); point(x, '#ff6b5e', X(a), Y(fa)); }
    x.restore();
  }, { hauteur: 420, label: 'Courbe de la fonction et sa tangente' });
  const tangente = () => { const fa = F(a); const m = D(a); eq.textContent = Number.isFinite(m) ? `f(${nb(a)}) = ${nb(fa)}, f′(${nb(a)}) = ${nb(m, 4)}, tangente : y = ${nb(m, 4)}x ${fa - m * a < 0 ? '−' : '+'} ${nb(Math.abs(fa - m * a), 4)}` : 'La fonction n’est pas définie ici.'; };
  const racines = (fn) => { const r = []; const n = 2000; let p = fn(x0); if (p === 0) r.push(x0); for (let i = 1; i <= n; i++) { const u = x0 + ((x1 - x0) * i) / n; const q = fn(u); if (q === 0) r.push(u); else if (p * q < 0) { let lo = x0 + ((x1 - x0) * (i - 1)) / n; let hi = u; for (let k = 0; k < 60; k++) { const mm = (lo + hi) / 2; if (fn(lo) * fn(mm) <= 0) hi = mm; else lo = mm; } const z = (lo + hi) / 2; if (Math.abs(fn(z)) < 1e-2 * (1 + Math.abs(p))) r.push(Math.abs(z) < 1e-9 ? 0 : Number(z.toFixed(6))); } p = q; } return r.slice(0, 12); };
  function maj() {
    try { f = compiler(expr.value.replace(/^\s*(f\(x\)|y)\s*=/, ''), { variables: ['x'] }); f({ x: 1.2345 }); expr.removeAttribute('aria-invalid'); } catch { f = null; expr.setAttribute('aria-invalid', 'true'); fill(infos, h('p', { class: 'discret' }, 'Écris une fonction de x, par exemple x^2 - 4 ou sin(x).')); return; }
    const u = lire(g.value); const v = lire(d.value);
    if (u !== null && v !== null && u < v) { [x0, x1] = [u, v]; const i = cur.querySelector('input'); i.min = u; i.max = v; i.step = (v - u) / 200; cur.val = Math.max(u, Math.min(v, a)); a = cur.val; }
    const z = racines(F);
    const ex = racines(D).filter((t) => Number.isFinite(F(t)));
    const bornes = [x0, ...ex.filter((t) => t > x0 && t < x1), x1];
    const li = [];
    for (let i = 0; i < bornes.length - 1; i++) { const s = D((bornes[i] + bornes[i + 1]) / 2); li.push([`de ${nb(bornes[i], 4)} à ${nb(bornes[i + 1], 4)}`, Number.isNaN(s) ? 'non définie' : s > 1e-9 ? 'croissante ↗' : s < -1e-9 ? 'décroissante ↘' : 'constante →', `${nb(F(bornes[i]), 4)} → ${nb(F(bornes[i + 1]), 4)}`]); }
    fill(infos, carte('Variations', tableau(['Intervalle', 'f est', 'Valeurs'], li)), carte('Points remarquables', h('p', {}, z.length ? `S’annule en x ≈ ${z.map((t) => nb(t, 4)).join(' ; ')}` : 'Ne s’annule pas sur cet intervalle.'), h('p', {}, ex.length ? `f′ s’annule en x ≈ ${ex.map((t) => nb(t, 4)).join(' ; ')}` : 'f′ ne s’annule pas.')));
    dessin.redessine(); tangente();
  }
  fill(zone, h('div', { class: 'carte form', style: 'margin-bottom:16px' }, champ('f(x) =', expr), h('div', { class: 'duo' }, champ('De x =', g), champ('à x =', d))), h('div', { class: 'deux g' }, h('div', { class: 'carte' }, dessin.el, cur, eq), infos));
  maj();
}

// ═══ Équations pas à pas ═══
export function equations(zone) {
  const corps = h('div', {});
  const out = h('div', { class: 'carte lab-sol', 'aria-live': 'polite' });
  const monter = (champs, avant, calc) => { const maj = () => { const v = champs.map((c) => c.v); fill(out, v.some((x) => x === null) ? h('p', { class: 'discret' }, 'Remplis toutes les cases.') : calc(...v)); }; for (const c of champs) c.i.oninput = maj; fill(corps, h('div', { class: 'deux' }, h('div', { class: 'carte form' }, h('p', { class: 'lab-eq' }, avant), h('div', { class: 'duo' }, champs.map((c) => c.el))), out)); maj(); };
  const T = {
    un: () => monter([nombre('a', '3'), nombre('b', '-5'), nombre('c', '1'), nombre('d', '7')], 'ax + b = cx + d', (a, b, c, d) => {
      const A = a - c; const B = d - b;
      const l = [`On part de $${poly(0, a, b)} = ${poly(0, c, d)}$`];
      if (c) l.push(`Les $x$ à gauche : $${A ? co(A) : '0'} ${b ? sg(b) : ''} = ${L(d)}$`);
      if (b) l.push(`Les nombres à droite : $${A ? co(A) : '0'} = ${L(B)}$`);
      l.push(A ? `On divise par $${L(A)}$ : $x = ${frac(B, A)}$` : B ? 'Impossible : **pas de solution**.' : 'Toujours vrai : **tous les réels** sont solutions.');
      return etapes(l);
    }),
    ineq: () => monter([nombre('a', '-2'), nombre('b', '3'), nombre('c', '11')], 'ax + b ≤ c', (a, b, c) => {
      const l = [`On part de $${poly(0, a, b)} \\le ${L(c)}$`, `On enlève $${L(b)}$ des deux côtés : $${a ? co(a) : '0'} \\le ${L(c - b)}$`];
      l.push(a > 0 ? `On divise par $${L(a)}$, positif, le sens ne change pas : $x \\le ${frac(c - b, a)}$` : a < 0 ? `On divise par $${L(a)}$, **négatif, donc on change le sens** : $x \\ge ${frac(c - b, a)}$` : c - b >= 0 ? 'Toujours vrai : **tous les réels**.' : '**Pas de solution**.');
      if (a) l.push(a > 0 ? `Solution : $\\left]-\\infty\\,;\\,${frac(c - b, a)}\\right]$` : `Solution : $\\left[${frac(c - b, a)}\\,;\\,+\\infty\\right[$`);
      return etapes(l);
    }),
    deux: () => monter([nombre('a', '2'), nombre('b', '-3'), nombre('c', '-5')], 'ax² + bx + c = 0', (a, b, c) => {
      if (!a) return h('p', {}, 'Avec a = 0, ce n’est plus du second degré.');
      const D = b * b - 4 * a * c;
      const l = [`On cherche les solutions de $${poly(a, b, c)} = 0$`, `$\\Delta = b^2 - 4ac = (${L(b)})^2 - 4 \\times (${L(a)}) \\times (${L(c)}) = ${L(D)}$`];
      if (D < -1e-12) l.push('$\\Delta < 0$ : **pas de solution réelle**.');
      else if (Math.abs(D) < 1e-12) l.push(`$\\Delta = 0$ : une seule solution, $x_0 = \\dfrac{-b}{2a} = ${frac(-b, 2 * a)}$`, `Forme factorisée : $${L(a)}\\left(x - ${frac(-b, 2 * a)}\\right)^2$`);
      else {
        const r = Math.sqrt(D);
        l.push('$\\Delta > 0$ : deux solutions, $x = \\dfrac{-b \\pm \\sqrt{\\Delta}}{2a}$');
        if (Number.isInteger(r) || !Number.isInteger(D)) { const [p, q] = [(-b - r) / (2 * a), (-b + r) / (2 * a)].sort((u, v) => u - v); const fx = (v) => (ent(b, r, a) ? frac(v === (-b - r) / (2 * a) ? -b - r : -b + r, 2 * a) : L(v)); l.push(`$x_1 = ${fx(p)}$ et $x_2 = ${fx(q)}$`); } else { const [m, n] = racine(D); l.push(`$\\sqrt{${D}} = ${m > 1 ? m : ''}\\sqrt{${n}}$`, `$x_1 = \\dfrac{${L(-b)} - ${m > 1 ? m : ''}\\sqrt{${n}}}{${L(2 * a)}} \\approx ${L((-b - r) / (2 * a))}$ et $x_2 = \\dfrac{${L(-b)} + ${m > 1 ? m : ''}\\sqrt{${n}}}{${L(2 * a)}} \\approx ${L((-b + r) / (2 * a))}$`); }
      }
      l.push(`Sommet de la parabole : $\\left(${frac(-b, 2 * a)}\\,;\\,${frac(-D, 4 * a)}\\right)$, ${a > 0 ? 'un minimum' : 'un maximum'}`);
      return etapes(l);
    }),
    syst: () => monter([nombre('a', '2'), nombre('b', '3'), nombre('c', '7'), nombre('d', '1'), nombre('e', '-1'), nombre('f', '1')], 'ax + by = c  et  dx + ey = f', (a, b, c, d, e, f) => {
      const D = a * e - b * d;
      const l = [`Le système : $\\begin{cases} ${co(a)} ${sco(b, 'y')} = ${L(c)} \\\\ ${co(d)} ${sco(e, 'y')} = ${L(f)} \\end{cases}$`, `Le déterminant : $ae - bd = ${L(D)}$`];
      if (!D) return etapes([...l, Math.abs(c * e - b * f) < 1e-12 && Math.abs(a * f - c * d) < 1e-12 ? 'Les deux équations disent la même chose : **une infinité de solutions**.' : 'Les droites sont parallèles : **pas de solution**.']);
      return etapes([...l, `On multiplie la 1re ligne par $${L(e)}$, la 2e par $${L(b)}$, et on soustrait pour faire disparaître $y$ : $${co(D)} = ${L(c * e - b * f)}$`, `Donc $x = ${frac(c * e - b * f, D)}$`, `De même en faisant disparaître $x$ : $y = ${frac(a * f - c * d, D)}$`]);
    }),
  };
  fill(zone, h('div', { style: 'margin-bottom:16px' }, choix([['un', '1er degré'], ['ineq', 'Inéquation'], ['deux', '2nd degré'], ['syst', 'Système']], 'deux', (v) => T[v](), 'Type d’équation')), corps);
  T.deux();
}

// ═══ Exercices sans fin ═══
const nz = (a, b) => { let v; do v = alea(a, b); while (!v); return v; };
const EXOS = {
  'Calcul mental': () => pris([
    () => { const [a, b] = [alea(6, 19), alea(3, 12)]; return { q: `$${a} \\times ${b}$`, attendu: a * b }; },
    () => { const [a, b] = [alea(120, 900), alea(30, 480)]; return { q: `$${a} - ${b}$`, attendu: a - b }; },
    () => { const [p, n] = [pris([5, 10, 15, 20, 25, 30, 40, 75]), alea(2, 30) * 20]; return { q: `${p} % de ${n}`, attendu: (p * n) / 100, exp: `$${n} \\times ${L(p / 100)} = ${L((p * n) / 100)}$` }; },
    () => { const a = alea(11, 25); return { q: `$${a}^2$`, attendu: a * a }; },
    () => { const [a, b, c] = [nz(-9, 9), nz(-9, 9), alea(2, 9)]; return { q: `$${a} ${sg(b)} \\times ${c}$`, attendu: a + b * c, exp: 'La multiplication d’abord.' }; },
  ])(),
  Fractions: () => { const [a, b, c, d] = [nz(-6, 7), alea(2, 9), nz(1, 7), alea(2, 9)]; const op = pris(['+', '-', '\\times', '\\div']); const [n, m] = { '+': [a * d + c * b, b * d], '-': [a * d - c * b, b * d], '\\times': [a * c, b * d], '\\div': [a * d, b * c] }[op]; return { q: `Calcule, en fraction : $${frac(a, b)} ${op} ${frac(c, d)}$`, attendu: n / m, montre: frac(n, m).replace(/\\dfrac\{(\d+)\}\{(\d+)\}/, '$1/$2'), exp: op === '\\div' ? `On multiplie par l’inverse : $${frac(a, b)} \\times ${frac(d, c)} = ${frac(n, m)}$` : op === '\\times' ? `En haut ensemble, en bas ensemble : $${frac(n, m)}$` : `Même dénominateur, $${b * d}$ : $\\dfrac{${a * d} ${op} ${c * b}}{${b * d}} = ${frac(n, m)}$` }; },
  Puissances: () => pris([
    () => { const [b, m, n] = [pris([2, 3, 5, 10]), alea(-4, 7), alea(-4, 7)]; return { q: `$${b}^{${m}} \\times ${b}^{${n}} = ${b}^{?}$ Trouve l’exposant.`, attendu: m + n, exp: 'On additionne les exposants.' }; },
    () => { const [b, m, n] = [pris([2, 3, 7, 10]), alea(-4, 7), alea(-4, 7)]; return { q: `$\\dfrac{${b}^{${m}}}{${b}^{${n}}} = ${b}^{?}$ Trouve l’exposant.`, attendu: m - n, exp: `On soustrait : $${m} - (${n}) = ${m - n}$` }; },
    () => { const [b, m, n] = [pris([2, 3, 7, 10]), alea(-4, 5), alea(2, 5)]; return { q: `$(${b}^{${m}})^{${n}} = ${b}^{?}$ Trouve l’exposant.`, attendu: m * n, exp: 'On multiplie les exposants.' }; },
    () => { const [a, n] = [alea(11, 99) / 10, alea(-5, 6)]; return { q: `$${L(a)} \\times 10^{${n}}$ en écriture décimale`, attendu: a * 10 ** n, tol: Math.abs(a * 10 ** n) * 1e-9 }; },
  ])(),
  'Développer, factoriser': () => pris([
    () => { const [a, b] = [alea(1, 4), nz(-7, 7)]; return qcm(`Développe $(${co(a)} ${sg(b)})^2$`, poly(a * a, 2 * a * b, b * b), [poly(a * a, 0, b * b), poly(a * a, a * b, b * b), poly(a * a, -2 * a * b, b * b)], '$(A + B)^2 = A^2 + 2AB + B^2$'); },
    () => { const [a, b] = [alea(1, 5), alea(2, 9)]; const A = co(a); return qcm(`Factorise $${poly(a * a, 0, -b * b)}$`, `(${A} - ${b})(${A} + ${b})`, [`(${A} - ${b})^2`, `(${A} + ${b})^2`, `(${a === 1 ? 'x' : co(a)} - ${b * b})(${A} + 1)`], '$A^2 - B^2 = (A - B)(A + B)$'); },
    () => { const [a, b, c] = [nz(-5, 5), nz(-6, 6), nz(-6, 6)]; return qcm(`Développe $(${co(a)} ${sg(b)})(x ${sg(c)})$`, poly(a, a * c + b, b * c), [poly(a, a * c - b, b * c), poly(a, a * c + b, -b * c), poly(a, b + c, b * c)], 'Chaque terme de la première parenthèse multiplie chaque terme de la seconde.'); },
  ])(),
  Équations: () => { const [a, x, c] = [nz(-9, 9), alea(-9, 9), alea(-6, 6)]; const aa = a === c ? a + 1 || 2 : a; const b = alea(-12, 12); const d = (aa - c) * x + b; return { q: `Résous $${poly(0, aa, b)} = ${poly(0, c, d)}$. Que vaut $x$ ?`, attendu: x, exp: `$${co(aa - c)} = ${d - b}$ donc $x = ${x}$` }; },
  'Second degré': () => pris([
    () => { const [a, b, c] = [nz(-4, 4), alea(-7, 7), nz(-6, 6)]; return { q: `Calcule le discriminant de $${poly(a, b, c)}$`, attendu: b * b - 4 * a * c, exp: `$\\Delta = (${b})^2 - 4 \\times (${a}) \\times (${c}) = ${b * b - 4 * a * c}$` }; },
    () => { const [u, v] = [alea(-6, 6), alea(-6, 6)]; return { q: `Donne une solution de $${poly(1, -u - v, u * v)} = 0$`, attendu: u, ok: (t) => [u, v].includes(lire(t)), montre: u === v ? `${u}` : `${u} ou ${v}`, exp: `$(x - (${u}))(x - (${v})) = 0$` }; },
    () => { const [a, x, y] = [nz(-3, 3), alea(-5, 5), alea(-5, 5)]; return { q: `Abscisse du sommet de la parabole $y = ${poly(a, -2 * a * x, a * x * x + y)}$ ?`, attendu: x, exp: `$x = \\dfrac{-b}{2a} = ${x}$` }; },
  ])(),
  Dérivées: () => pris([
    () => { const [a, n, b] = [nz(-6, 6), alea(3, 6), nz(-9, 9)]; return qcm(`Dérive $f(x) = ${co(a, `x^${n}`)} ${sco(b)}$`, `${co(a * n, `x^${n - 1}`)} ${sg(b)}`, [`${co(a * n, `x^${n}`)} ${sg(b)}`, `${co(a, `x^${n - 1}`)} ${sg(b)}`, `${co(a * n, `x^${n - 1}`)} ${sco(b)}`], `$(x^n)' = nx^{n-1}$`); },
    () => { const [a, b, c] = [nz(-5, 5), nz(-8, 8), alea(-9, 9)]; const x = alea(-3, 4); return { q: `$f(x) = ${poly(a, b, c)}$. Combien vaut $f'(${x})$ ?`, attendu: 2 * a * x + b, exp: `$f'(x) = ${poly(0, 2 * a, b)}$` }; },
    () => { const [a, b] = [nz(-5, 5), nz(-6, 6)]; return qcm(`Dérive $f(x) = e^{${poly(0, a, b)}}$`, `${a === 1 ? '' : co(a, '')}e^{${poly(0, a, b)}}`.replace(/^-e/, '-e'), [`e^{${poly(0, a, b)}}`, `(${poly(0, a, b)})e^{${poly(0, a, b)}}`, `${a === -1 ? '' : '-'}${Math.abs(a) === 1 ? '' : a}e^{x}`].map((t) => t.replace('--', '')), `$(e^u)' = u' e^u$`); },
    () => { const [a, b] = [alea(2, 7), alea(1, 9)]; return qcm(`Dérive $f(x) = \\ln(${a}x + ${b})$`, `\\dfrac{${a}}{${a}x + ${b}}`, [`\\dfrac{1}{${a}x + ${b}}`, `\\dfrac{1}{${a}}`, `\\dfrac{${b}}{${a}x + ${b}}`], `$(\\ln u)' = \\dfrac{u'}{u}$`); },
  ])(),
  Suites: () => pris([
    () => { const [u, r, n] = [alea(-9, 15), nz(-6, 8), alea(5, 25)]; return { q: `Suite arithmétique : $u_0 = ${u}$, raison $${r}$. Calcule $u_{${n}}$`, attendu: u + n * r, exp: `$u_n = u_0 + nr = ${u} + ${n} \\times (${r})$` }; },
    () => { const [u, q, n] = [nz(-5, 6), pris([2, 3, -2]), alea(3, 6)]; return { q: `Suite géométrique : $u_0 = ${u}$, raison $${q}$. Calcule $u_{${n}}$`, attendu: u * q ** n, exp: `$u_n = u_0 \\times q^n = ${u} \\times (${q})^{${n}}$` }; },
    () => { const n = alea(10, 60); return { q: `$1 + 2 + 3 + \\dots + ${n}$`, attendu: (n * (n + 1)) / 2, exp: '$\\dfrac{n(n+1)}{2}$' }; },
    () => { const [a, b, u] = [pris([2, 3, -1]), alea(-5, 6), alea(-3, 4)]; return { q: `$u_0 = ${u}$ et $u_{n+1} = ${co(a, 'u_n')} ${sg(b)}$. Calcule $u_3$`, attendu: a * (a * (a * u + b) + b) + b }; },
  ])(),
  Pourcentages: () => pris([
    () => { const [p, t] = [alea(2, 20) * 20, pris([5, 10, 15, 20, 25, 30, 40])]; const s = pris([1, -1]); return { q: `Un prix de ${p} € ${s > 0 ? 'augmente' : 'baisse'} de ${t} %. Nouveau prix ?`, attendu: p * (1 + (s * t) / 100), unite: '€', tol: 0.005, exp: `$${p} \\times ${L(1 + (s * t) / 100)}$` }; },
    () => { const [a, t] = [alea(2, 20) * 10, pris([-50, -40, -25, -20, -10, 10, 20, 25, 50, 80])]; return { q: `On passe de ${a} à ${nb(a * (1 + t / 100))}. Taux d’évolution ?`, attendu: t, unite: '%', tol: 0.01, exp: '$\\dfrac{V_A - V_D}{V_D} \\times 100$' }; },
    () => { const [a, b] = [pris([10, 20, 30, 50]), pris([10, 20, 25, 50])]; const g = ((1 + a / 100) * (1 - b / 100) - 1) * 100; return { q: `Hausse de ${a} % puis baisse de ${b} %. Évolution totale, en % ?`, attendu: g, unite: '%', tol: 0.05, exp: `$${L(1 + a / 100)} \\times ${L(1 - b / 100)} = ${L((1 + a / 100) * (1 - b / 100))}$` }; },
  ])(),
  Vecteurs: () => pris([
    () => { const [a, b, c, d] = [alea(-7, 7), alea(-7, 7), alea(-7, 7), alea(-7, 7)]; return { q: `Produit scalaire de $\\vec{u}(${a}\\,;\\,${b})$ et $\\vec{v}(${c}\\,;\\,${d})$`, attendu: a * c + b * d, exp: `$${a} \\times (${c}) + ${b} \\times (${d})$` }; },
    () => { const [x, y, z] = pris([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17]]); const [a, b] = [alea(-5, 5), alea(-5, 5)]; return { q: `Distance entre $A(${a}\\,;\\,${b})$ et $B(${a + x}\\,;\\,${b - y})$`, attendu: z, exp: `$\\sqrt{${x}^2 + ${y}^2} = ${z}$` }; },
    () => { const [a, b, c, d] = [alea(-5, 5), alea(-5, 5), alea(-5, 5), alea(-5, 5)]; return { q: `$A(${a}\\,;\\,${b})$ et $B(${c}\\,;\\,${d})$. Abscisse de $\\overrightarrow{AB}$ ?`, attendu: c - a, exp: `$x_B - x_A = ${c} - (${a})$` }; },
  ])(),
  Probabilités: () => pris([
    () => { const [a, b, c] = [alea(2, 9), alea(2, 9), alea(2, 9)]; return { q: `Une urne : ${a} boules rouges, ${b} vertes, ${c} bleues. Probabilité de tirer une verte ?`, attendu: b / (a + b + c), tol: 0.006, montre: `${b}/${a + b + c}` }; },
    () => { const [a, b] = [alea(2, 8) / 10, alea(2, 8) / 10]; return { q: `$P(A) = ${L(a)}$ et $P_A(B) = ${L(b)}$. Calcule $P(A \\cap B)$`, attendu: a * b, tol: 1e-6, exp: '$P(A \\cap B) = P(A) \\times P_A(B)$' }; },
    () => { const n = alea(2, 4); return { q: `On lance ${n} fois une pièce. Probabilité d’avoir que des « pile » ?`, attendu: 1 / 2 ** n, tol: 0.0006, montre: `1/${2 ** n}` }; },
  ])(),
};
function qcm(q, bon, faux, exp) { const b = `$${bon}$`; return { q, reps: [...new Set([b, ...faux.map((x) => `$${x}$`)])], bon: b, exp }; }
export function exos(zone) {
  const noms = Object.keys(EXOS);
  let n = noms[0];
  const corps = h('div', {});
  const barre = h('div', { class: 'cats', role: 'group', 'aria-label': 'Chapitre' });
  const rendre = () => { fill(barre, [...noms, 'Mélange'].map((x) => h('button', { type: 'button', 'aria-pressed': String(x === n), onclick: () => { n = x; rendre(); } }, x))); quiz(corps, () => EXOS[n === 'Mélange' ? pris(noms) : n]()); };
  fill(zone, barre, corps);
  rendre();
}
export { EXOS };

// ═══ Statistiques ═══
export function stats(zone) {
  const t = saisie({ rows: 3, 'aria-label': 'Les valeurs', oninput: () => maj() });
  t.value = '12 ; 14,5 ; 8 ; 16 ; 11 ; 13 ; 9,5 ; 17 ; 12 ; 10';
  const out = h('div', { class: 'deux' });
  function maj() {
    const l = t.value.split(/[;\n\t ]+/).map((x) => lire(x)).filter((x) => x !== null);
    if (!l.length) { fill(out, h('p', { class: 'discret' }, 'Entre tes valeurs, séparées par des points-virgules ou des espaces.')); return; }
    const s = statistiques(l);
    const d = toile((x, W, H, c) => {
      const m = 30; const X = (v) => (s.max === s.min ? W / 2 : m + ((v - s.min) / (s.max - s.min)) * (W - 2 * m));
      const y = 60;
      trait(x, c('encre2'), 2, [[X(s.min), y], [X(s.max), y]]);
      x.fillStyle = '#6d8dff'; x.fillRect(X(s.q1), y - 26, Math.max(2, X(s.q3) - X(s.q1)), 52);
      for (const v of [s.min, s.max]) trait(x, c('encre2'), 2, [[X(v), y - 14], [X(v), y + 14]]);
      trait(x, '#141417', 3, [[X(s.mediane), y - 26], [X(s.mediane), y + 26]]);
      point(x, '#ffd43b', X(s.moyenne), y, 6);
      ecrit(x, c('encre2'), nb(s.min), X(s.min), y + 52, 'center'); if (s.max !== s.min) ecrit(x, c('encre2'), nb(s.max), X(s.max), y + 52, 'center');
      const val = [...s.compte]; const kmax = Math.max(...s.compte.values()); const lb = Math.min(34, (W - 2 * m) / val.length - 4);
      for (const [v, k] of val) { const ht = (k / kmax) * 110; x.fillStyle = '#3ecf7f'; x.fillRect(X(v) - lb / 2, H - 14 - ht, lb, ht); }
    }, { hauteur: 270, label: 'Boîte à moustaches et effectifs' });
    fill(out, carte('Résultats', tableau(['Indicateur', 'Valeur'], [['Effectif', s.n], ['Moyenne', s.moyenne], ['Médiane', s.mediane], ['1er quartile Q1', s.q1], ['3e quartile Q3', s.q3], ['Écart interquartile', s.q3 - s.q1], ['Écart-type', s.ecart], ['Variance', s.variance], ['Étendue', s.etendue], ['Minimum', s.min], ['Maximum', s.max], ['Somme', s.somme]].map(([a, b]) => [a, nb(b)]).concat([['Mode', s.mode.length ? s.mode.map((x) => nb(x)).join(' ; ') : 'aucun']]))), carte('Boîte à moustaches et effectifs', d.el, h('p', { class: 'discret petit' }, 'La boîte va de Q1 à Q3, le trait est la médiane, le point jaune la moyenne.')));
  }
  fill(zone, h('div', { class: 'carte form', style: 'margin-bottom:16px' }, champ('Tes valeurs', t, { aide: 'Séparées par des points-virgules, des espaces ou des retours à la ligne.' })), out);
  maj();
}

// ═══ Loi binomiale ═══
export function binomiale(zone) {
  const n = nombre('n (nombre d’essais)', '10', () => maj());
  const p = nombre('p (probabilité de succès)', '0,3', () => maj());
  const k = nombre('k', '3', () => maj());
  const res = h('div', { class: 'resumes' });
  let P = [];
  const d = toile((x, W, H, c) => {
    if (!P.length) return;
    const max = Math.max(...P);
    const { X, Y } = repere(x, W, H, c, { x0: -0.5, x1: P.length - 0.5, y0: 0, y1: max * 1.1, nx: 'k', ny: 'P(X = k)' });
    const lb = Math.max(1, X(1) - X(0) - 2);
    P.forEach((v, i) => { x.fillStyle = i === k.v ? '#ff84c0' : i < k.v ? '#b08cff' : '#6d8dff'; x.fillRect(X(i) - lb / 2, Y(v), lb, Y(0) - Y(v)); });
  }, { hauteur: 340, label: 'Diagramme de la loi binomiale' });
  function maj() {
    const [a, b, c] = [n.v, p.v, k.v];
    if (!Number.isInteger(a) || a < 1 || a > 500 || b === null || b < 0 || b > 1 || !Number.isInteger(c) || c < 0 || c > a) { fill(res, h('p', { class: 'discret' }, 'n entier de 1 à 500, p entre 0 et 1, k entier entre 0 et n.')); P = []; d.redessine(); return; }
    P = loiBinomiale(a, b);
    const cum = P.slice(0, c + 1).reduce((u, v) => u + v, 0);
    fill(res, resultat(`P(X = ${c})`, nb(P[c], 4), null, 't-rose'), resultat(`P(X ≤ ${c})`, nb(cum, 4), null, 't-violet'), resultat(`P(X ≥ ${c})`, nb(Math.min(1, 1 - cum + P[c]), 4), null, 't-bleu'), resultat('Espérance', nb(a * b), `Écart-type ${nb(Math.sqrt(a * b * (1 - b)), 4)}`, 't-jaune'));
    d.redessine();
  }
  fill(zone, h('div', { class: 'carte', style: 'margin-bottom:16px' }, h('div', { class: 'duo trio' }, n.el, p.el, k.el)), res, h('div', { class: 'carte', style: 'margin-top:16px' }, d.el));
  maj();
}

// ═══ Suites ═══
export function suites(zone) {
  const u0 = nombre('u₀', '2', () => maj());
  const rec = saisie({ value: '0,5u + 3', autocomplete: 'off', oninput: () => maj() });
  const N = curseur('Nombre de termes', { min: 5, max: 50, val: 12 }, () => maj());
  let l = [];
  const out = h('div', {});
  const d = toile((x, W, H, c) => { if (l.length < 2) return; const lo = Math.min(...l); const hi = Math.max(...l); const m = (hi - lo) * 0.1 || 1; const { X, Y } = repere(x, W, H, c, { x0: 0, x1: l.length - 1, y0: lo - m, y1: hi + m, nx: 'n', ny: 'uₙ' }); trait(x, '#6d8dff', 1.5, l.map((v, i) => [X(i), Y(v)]), [4, 5]); l.forEach((v, i) => point(x, '#6d8dff', X(i), Y(v), 5)); }, { hauteur: 340, label: 'Termes de la suite' });
  function maj() {
    let f;
    try { f = compiler(rec.value.replace(/un\b/gi, 'u').replace(/^.*=/, ''), { variables: ['u', 'n'] }); f({ u: 1, n: 1 }); rec.removeAttribute('aria-invalid'); } catch { rec.setAttribute('aria-invalid', 'true'); return; }
    let u = u0.v;
    if (u === null) return;
    l = [u];
    for (let i = 0; i < N.val; i++) { try { u = f({ u, n: i }); } catch { break; } if (!Number.isFinite(u) || Math.abs(u) > 1e15) break; l.push(u); }
    const dif = l.slice(1).map((v, i) => v - l[i]);
    const quo = l.slice(1).map((v, i) => v / l[i]);
    const pareil = (t) => t.length > 2 && t.every((v) => Math.abs(v - t[0]) < 1e-9 * Math.max(1, Math.abs(t[0])));
    const nat = pareil(dif) ? `Arithmétique, de raison ${nb(dif[0])}` : pareil(quo) ? `Géométrique, de raison ${nb(quo[0])}` : dif.every((v) => v >= 0) ? 'Croissante' : dif.every((v) => v <= 0) ? 'Décroissante' : 'Ni croissante ni décroissante';
    const conv = l.length > 10 && Math.abs(dif.at(-1)) < 1e-3 * Math.max(1, Math.abs(l.at(-1)));
    fill(out, h('p', { class: 'lab-rendu ok' }, `${nat}.${conv ? ` Elle semble tendre vers ${nb(l.at(-1), 3)}.` : ''}`), tableau(['n', 'uₙ', 'Somme depuis u₀'], l.map((v, i) => [i, nb(v, 7), nb(l.slice(0, i + 1).reduce((a, b) => a + b, 0), 7)])));
    d.redessine();
  }
  fill(zone, h('div', { class: 'carte form', style: 'margin-bottom:16px' }, h('div', { class: 'duo' }, u0.el, champ('uₙ₊₁ = (écris u pour uₙ, n pour le rang)', rec)), N), h('div', { class: 'deux' }, carte(null, d.el), carte('Les termes', out)));
  maj();
}

// ═══ Cercle trigonométrique ═══
export function trigo(zone) {
  const EX = { 0: ['1', '0'], 30: ['√3/2', '1/2'], 45: ['√2/2', '√2/2'], 60: ['1/2', '√3/2'], 90: ['0', '1'] };
  const RAD = { 0: '0', 30: 'π/6', 45: 'π/4', 60: 'π/3', 90: 'π/2', 120: '2π/3', 135: '3π/4', 150: '5π/6', 180: 'π', 210: '7π/6', 225: '5π/4', 240: '4π/3', 270: '3π/2', 300: '5π/3', 315: '7π/4', 330: '11π/6', 360: '2π' };
  let a = 60;
  const out = h('div', { class: 'resumes' });
  const cur = curseur('Angle', { min: 0, max: 360, val: 60, unite: '°' }, (v) => { a = v; maj(); });
  const d = toile((x, W, H, c) => {
    const R = Math.min(W, H) / 2 - 36; const [X, Y] = [W / 2, H / 2]; const r = (a * Math.PI) / 180; const [px, py] = [X + R * Math.cos(r), Y - R * Math.sin(r)];
    trait(x, c('trait2'), 1.5, [[X - R - 20, Y], [X + R + 20, Y]]); trait(x, c('trait2'), 1.5, [[X, Y - R - 20], [X, Y + R + 20]]);
    x.strokeStyle = c('encre2'); x.lineWidth = 2; x.beginPath(); x.arc(X, Y, R, 0, 7); x.stroke();
    x.strokeStyle = '#ffd43b'; x.lineWidth = 4; x.beginPath(); x.arc(X, Y, R * 0.25, 0, -r, true); x.stroke();
    trait(x, c('encre'), 2.5, [[X, Y], [px, py]]); trait(x, '#6d8dff', 5, [[X, Y], [px, Y]]); trait(x, '#ff84c0', 5, [[px, Y], [px, py]]);
    point(x, '#ffd43b', px, py, 8);
    ecrit(x, '#6d8dff', 'cos', (X + px) / 2, Y + 18, 'center'); ecrit(x, '#ff84c0', 'sin', px + (px >= X ? 10 : -10), (Y + py) / 2, px >= X ? 'left' : 'right');
  }, { hauteur: 420, label: 'Cercle trigonométrique' });
  d.el.style.touchAction = 'none';
  const viser = (e) => { const b = d.el.getBoundingClientRect(); a = (Math.round((Math.atan2(b.height / 2 - (e.clientY - b.top), e.clientX - b.left - b.width / 2) * 180) / Math.PI) + 360) % 360; const p = Object.keys(RAD).map(Number).find((k) => Math.abs(k - a) <= 3); if (p !== undefined) a = p % 360; cur.val = a; maj(); };
  d.el.onpointerdown = (e) => { d.el.setPointerCapture(e.pointerId); viser(e); };
  d.el.onpointermove = (e) => { if (e.buttons) viser(e); };
  const val = (i) => { const q = a % 360; const ref = q <= 90 ? q : q <= 180 ? 180 - q : q <= 270 ? q - 180 : 360 - q; const v = i ? Math.sin((q * Math.PI) / 180) : Math.cos((q * Math.PI) / 180); if (!EX[ref]) return nb(v, 4); const t = EX[ref][i]; return v < -1e-9 ? `−${t}` : t; };
  function maj() { const c = Math.cos((a * Math.PI) / 180); fill(out, resultat('cos', val(0), null, 't-bleu'), resultat('sin', val(1), null, 't-rose'), resultat('tan', Math.abs(c) < 1e-9 ? '–' : nb(Math.tan((a * Math.PI) / 180), 4), null, 't-vert'), resultat('En radians', RAD[a] || nb((a * Math.PI) / 180, 4), `${a}°`, 't-jaune')); d.redessine(); }
  fill(zone, h('div', { class: 'deux' }, carte(null, d.el, cur, h('p', { class: 'discret petit' }, 'Tu peux aussi faire glisser le point.')), out));
  maj();
}

// ═══ Nombres ═══
export function nombres(zone) {
  const a = nombre('Nombre A', '84', () => maj());
  const b = nombre('Nombre B', '120', () => maj());
  const out = h('div', { class: 'deux' });
  function maj() {
    const [x, y] = [a.v, b.v];
    if (![x, y].every((v) => Number.isInteger(v) && v > 0 && v <= 1e9)) { fill(out, h('p', { class: 'discret' }, 'Deux nombres entiers entre 1 et un milliard.')); return; }
    const un = (n) => { const f = facteurs(n); return carte(nb(n, 10), h('p', {}, f.length === 1 && f[0][1] === 1 ? 'C’est un nombre premier.' : n === 1 ? '1 n’est pas premier.' : `= ${f.map(([p, k]) => p + (k > 1 ? exposant(k) : '')).join(' × ')}`), (() => { const dv = diviseurs(n); return h('p', { class: 'discret' }, `${dv.length} diviseurs : ${dv.slice(0, 40).join(', ')}${dv.length > 40 ? '…' : ''}`); })(), (() => { const [m, r] = racine(n); return h('p', {}, rendreLigne(r === 1 ? `$\\sqrt{${n}} = ${m}$` : m > 1 ? `$\\sqrt{${n}} = ${m}\\sqrt{${r}} \\approx ${L(Math.sqrt(n))}$` : `$\\sqrt{${n}} \\approx ${L(Math.sqrt(n))}$`)); })()); };
    const g = pgcd(x, y);
    const eu = []; let [p, q] = [Math.max(x, y), Math.min(x, y)]; while (q) { eu.push(`${p} = ${q} × ${Math.floor(p / q)} + ${p % q}`); [p, q] = [q, p % q]; }
    fill(out, un(x), un(y), carte('Ensemble', h('p', {}, `PGCD = ${g}, PPCM = ${nb((x / g) * y, 12)}`), h('p', {}, rendreLigne(`Fraction simplifiée : $${frac(x, y)}$`))), carte('Algorithme d’Euclide', h('ol', { class: 'lab-etapes' }, eu.map((t) => h('li', {}, t))), h('p', {}, `Le dernier reste non nul est le PGCD : ${g}.`)));
  }
  fill(zone, h('div', { class: 'carte', style: 'margin-bottom:16px' }, h('div', { class: 'duo' }, a.el, b.el)), out);
  maj();
}

// ═══ Géométrie ═══
const PI = Math.PI;
export const geometrie = (zone) => formules(zone, [
  ['Théorème de Pythagore', 'c² = a² + b²', 'c', (x) => Math.hypot(x.a, x.b), { a: 'Petit côté', b: 'Petit côté', c: 'Hypoténuse' }, 'Longueurs'],
  ['Théorème de Thalès', 'AM / AB = AN / AC', 'M', (x) => (x.N * x.B) / x.C, { M: 'AM', B: 'AB', N: 'AN', C: 'AC' }, 'Longueurs'],
  ['Cosinus', 'cos(α) = adjacent / hypoténuse', 'a', (x) => x.h * Math.cos((x.α * PI) / 180), { a: 'Côté adjacent', h: 'Hypoténuse', α: 'Angle (°)' }, 'Longueurs'],
  ['Sinus', 'sin(α) = opposé / hypoténuse', 'o', (x) => x.h * Math.sin((x.α * PI) / 180), { o: 'Côté opposé', h: 'Hypoténuse', α: 'Angle (°)' }, 'Longueurs'],
  ['Tangente', 'tan(α) = opposé / adjacent', 'o', (x) => x.a * Math.tan((x.α * PI) / 180), { o: 'Côté opposé', a: 'Côté adjacent', α: 'Angle (°)' }, 'Longueurs'],
  ['Périmètre du cercle', 'P = 2πr', 'P', (x) => 2 * PI * x.r, { P: 'Périmètre', r: 'Rayon' }, 'Longueurs'],
  ['Al-Kashi', 'c² = a² + b² − 2ab cos(γ)', 'c', (x) => Math.sqrt(x.a ** 2 + x.b ** 2 - 2 * x.a * x.b * Math.cos((x.γ * PI) / 180)), { a: 'Côté a', b: 'Côté b', γ: 'Angle entre a et b (°)', c: 'Côté c' }, 'Longueurs'],
  ['Rectangle', 'A = L × l', 'A', (x) => x.L * x.l, { A: 'Aire', L: 'Longueur', l: 'Largeur' }, 'Aires'],
  ['Triangle', 'A = b × h / 2', 'A', (x) => (x.b * x.h) / 2, { A: 'Aire', b: 'Base', h: 'Hauteur' }, 'Aires'],
  ['Disque', 'A = πr²', 'A', (x) => PI * x.r ** 2, { A: 'Aire', r: 'Rayon' }, 'Aires'],
  ['Trapèze', 'A = (B + b) × h / 2', 'A', (x) => ((x.B + x.b) * x.h) / 2, { A: 'Aire', B: 'Grande base', b: 'Petite base', h: 'Hauteur' }, 'Aires'],
  ['Sphère (aire)', 'A = 4πr²', 'A', (x) => 4 * PI * x.r ** 2, { A: 'Aire', r: 'Rayon' }, 'Aires'],
  ['Pavé droit', 'V = L × l × h', 'V', (x) => x.L * x.l * x.h, { V: 'Volume', L: 'Longueur', l: 'Largeur', h: 'Hauteur' }, 'Volumes'],
  ['Cylindre', 'V = πr²h', 'V', (x) => PI * x.r ** 2 * x.h, { V: 'Volume', r: 'Rayon', h: 'Hauteur' }, 'Volumes'],
  ['Cône', 'V = πr²h / 3', 'V', (x) => (PI * x.r ** 2 * x.h) / 3, { V: 'Volume', r: 'Rayon', h: 'Hauteur' }, 'Volumes'],
  ['Pyramide', 'V = B × h / 3', 'V', (x) => (x.B * x.h) / 3, { V: 'Volume', B: 'Aire de la base', h: 'Hauteur' }, 'Volumes'],
  ['Boule', 'V = 4πr³ / 3', 'V', (x) => (4 * PI * x.r ** 3) / 3, { V: 'Volume', r: 'Rayon' }, 'Volumes'],
]);

// ═══ Vecteurs et droites ═══
export function vecteurs(zone) {
  const c = [['xA', '-2'], ['yA', '1'], ['xB', '4'], ['yB', '3'], ['xC', '1'], ['yC', '-3']].map(([n, v]) => nombre(n, v, () => maj()));
  const out = h('div', {});
  let P = null;
  const d = toile((x, W, H, col) => {
    if (!P) return;
    const xs = P.map((p) => p[0]); const ys = P.map((p) => p[1]); const e = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys), 2) * 0.75; const [mx, my] = [(Math.max(...xs) + Math.min(...xs)) / 2, (Math.max(...ys) + Math.min(...ys)) / 2];
    const k = (W - 60) / (H - 52);
    const { X, Y } = repere(x, W, H, col, { x0: mx - e * Math.max(1, k), x1: mx + e * Math.max(1, k), y0: my - e * Math.max(1, 1 / k), y1: my + e * Math.max(1, 1 / k) });
    trait(x, '#6d8dff', 3, [[X(P[0][0]), Y(P[0][1])], [X(P[1][0]), Y(P[1][1])]]); trait(x, '#ff84c0', 3, [[X(P[0][0]), Y(P[0][1])], [X(P[2][0]), Y(P[2][1])]]);
    P.forEach(([u, v], i) => { point(x, '#ffd43b', X(u), Y(v)); ecrit(x, col('encre'), 'ABC'[i], X(u) + 10, Y(v) - 10); });
  }, { hauteur: 380, label: 'Les points dans le repère' });
  function maj() {
    const v = c.map((x) => x.v);
    if (v.includes(null)) return;
    const [xa, ya, xb, yb, xc, yc] = v;
    P = [[xa, ya], [xb, yb], [xc, yc]];
    const [u, w, p, q] = [xb - xa, yb - ya, xc - xa, yc - ya];
    const sc = u * p + w * q; const det = u * q - w * p; const n1 = Math.hypot(u, w); const n2 = Math.hypot(p, q);
    fill(out, tableau(['', 'Résultat'], [['Vecteur AB', `(${nb(u)} ; ${nb(w)})`], ['Vecteur AC', `(${nb(p)} ; ${nb(q)})`], ['Distance AB', nb(n1)], ['Milieu de [AB]', `(${nb((xa + xb) / 2)} ; ${nb((ya + yb) / 2)})`], ['Droite (AB)', u ? `y = ${nb(w / u)}x ${ya - (w / u) * xa < 0 ? '−' : '+'} ${nb(Math.abs(ya - (w / u) * xa))}` : w ? `x = ${nb(xa)}` : '–'], ['Produit scalaire AB · AC', nb(sc)], ['Déterminant (AB, AC)', nb(det)], ['Angle BAC', n1 && n2 ? `${nb((Math.acos(Math.max(-1, Math.min(1, sc / n1 / n2))) * 180) / PI, 4)}°` : '–'], ['Aire du triangle ABC', nb(Math.abs(det) / 2)]]), h('p', { class: 'lab-rendu ok' }, Math.abs(det) < 1e-9 ? 'A, B et C sont alignés.' : Math.abs(sc) < 1e-9 ? 'Le triangle est rectangle en A.' : 'Les points ne sont pas alignés.'));
    d.redessine();
  }
  fill(zone, h('div', { class: 'carte', style: 'margin-bottom:16px' }, h('div', { class: 'duo trio' }, c.map((x) => x.el))), h('div', { class: 'deux' }, carte(null, d.el), carte('Résultats', out)));
  maj();
}
export const derivees = (zone, ctx) => apprendre(zone, ctx, { items: DERIVEES, nom: 'Formules de maths', question: 'Quelle est la bonne case pour :' });
export { toast };
