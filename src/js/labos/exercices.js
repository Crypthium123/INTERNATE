// Des exercices tirés au hasard pour les outils de calcul. Chaque générateur rend { q, attendu, tol, unite, exp } ou { q, reps, bon, exp }.
import { pgcd, binome, reseau, nb } from '../logic/labo.js';

const alea = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pris = (l) => l[alea(0, l.length - 1)];
const melanger = (l) => l.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
/** Réponse chiffrée, à 1,5 % près. e : réponse exacte. */
const n = (q, attendu, unite = '', exp = '') => ({ q, attendu, unite, exp, tol: Math.max(Math.abs(attendu) * 0.015, 1e-9) });
const e = (q, attendu, unite = '', exp = '') => ({ q, attendu, unite, exp, tol: 1e-6 });
const c = (q, bon, faux, exp = '') => ({ q, reps: [bon, ...melanger([...new Set(faux)].filter((x) => x !== bon)).slice(0, 3)], bon, exp });
const L = (v) => nb(v).replace('−', '-').replace(',', '{,}').replace(/\s/g, '\\,');
const sg = (v) => (v < 0 ? `- ${-v}` : `+ ${v}`);
const co = (v, x) => (v === 1 ? x : v === -1 ? `-${x}` : `${v}${x}`);
const sco = (v, x) => (v < 0 ? `- ${co(-v, x)}` : `+ ${co(v, x)}`);
const nz = (a, b) => { let v; do v = alea(a, b); while (!v); return v; };
const MOLS = [['H₂O', 18, 'l’eau'], ['CO₂', 44, 'le dioxyde de carbone'], ['CH₄', 16, 'le méthane'], ['NH₃', 17, 'l’ammoniac'], ['C₆H₁₂O₆', 180, 'le glucose'], ['NaCl', 58.5, 'le sel'], ['C₂H₆O', 46, 'l’éthanol'], ['NaOH', 40, 'la soude']];

export const EXERCICES = {
  etude: [
    () => { const [a, b, k, x] = [nz(-3, 3), nz(-5, 5), alea(-6, 6), alea(-3, 3)]; return e(`$f(x) = ${co(a, 'x^2')} ${sco(b, 'x')} ${sg(k)}$\nCombien vaut $f(${x})$ ?`, a * x * x + b * x + k, '', `$${a}\\times(${x})^2 ${sg(b)}\\times(${x}) ${sg(k)}$`); },
    () => { const [a, b, x] = [nz(-4, 4), nz(-6, 6), alea(-3, 3)]; return e(`$f(x) = ${co(a, 'x^2')} ${sco(b, 'x')}$\nCombien vaut $f'(${x})$ ?`, 2 * a * x + b, '', `$f'(x) = ${2 * a}x ${sg(b)}$`); },
    () => { const [s, t] = [nz(-5, 5), alea(-6, 6)]; return e(`En quel $x$ est atteint le minimum de $x^2 ${sco(-2 * s, 'x')} ${sg(s * s + t)}$ ?`, s, '', `La dérivée $2x ${sg(-2 * s)}$ s'annule en $${s}$.`); },
  ],
  equations: [
    () => { const [a, x, b] = [alea(2, 9), alea(-9, 9), nz(-12, 12)]; return e(`Résous $${a}x ${sg(b)} = ${a * x + b}$`, x, '', `$${a}x = ${a * x}$`); },
    () => { const [x, y] = [nz(-6, 2), alea(3, 8)]; return e(`$x^2 ${x + y ? sco(-(x + y), 'x') : ''} ${sg(x * y)} = 0$\nQuelle est la plus grande solution ?`, y, '', `$(x ${sg(-x)})(x ${sg(-y)}) = 0$`); },
    () => { const [a, b, k] = [alea(1, 4), nz(-7, 7), nz(-5, 5)]; return e(`Calcule le discriminant de $${co(a, 'x^2')} ${sco(b, 'x')} ${sg(k)}$`, b * b - 4 * a * k, '', '$\\Delta = b^2 - 4ac$'); },
    () => { const [x, y] = [alea(1, 9), alea(1, 9)]; return e(`$x + y = ${x + y}$ et $x - y = ${x - y}$\nCombien vaut $x$ ?`, x, '', 'Ajoute les deux lignes : il reste $2x$.'); },
  ],
  stats: [
    () => { const l = Array.from({ length: 5 }, () => alea(4, 19)); return n(`Moyenne de ${l.join(' ; ')} ?`, l.reduce((a, b) => a + b) / 5, '', `Somme : ${l.reduce((a, b) => a + b)}, divisée par 5.`); },
    () => { const l = Array.from({ length: pris([5, 7]) }, () => alea(1, 30)); const t = [...l].sort((a, b) => a - b); return e(`Médiane de ${l.join(' ; ')} ?`, t[(t.length - 1) / 2], '', `Série triée : ${t.join(' ; ')}`); },
    () => { const [a, b, k] = [alea(6, 14), alea(8, 19), alea(2, 4)]; return n(`Une note de ${a} (coefficient 1) et une de ${b} (coefficient ${k}). La moyenne ?`, (a + k * b) / (1 + k), '', `$\\dfrac{${a} + ${k}\\times${b}}{${1 + k}}$`); },
  ],
  binomiale: [
    () => { const [N, p] = [alea(2, 20) * 5, pris([0.1, 0.2, 0.3, 0.4, 0.5])]; return n(`$X$ suit $B(${N}\\,;\\,${L(p)})$. Son espérance ?`, N * p, '', '$E(X) = np$'); },
    () => { const [a, b] = [alea(4, 9), alea(1, 3)]; return e(`Calcule $\\dbinom{${a}}{${b}}$`, binome(a, b), '', `Le nombre de façons de choisir ${b} parmi ${a}.`); },
    () => { const [N, k, p] = [alea(3, 6), alea(0, 2), pris([0.2, 0.3, 0.5])]; return n(`$X$ suit $B(${N}\\,;\\,${L(p)})$. Combien vaut $P(X = ${k})$ ?`, binome(N, k) * p ** k * (1 - p) ** (N - k), '', `$\\dbinom{${N}}{${k}}\\times ${L(p)}^{${k}}\\times ${L(1 - p)}^{${N - k}}$`); },
    () => { const [N, p] = [alea(3, 8), pris([0.1, 0.2, 0.25])]; return n(`$X$ suit $B(${N}\\,;\\,${L(p)})$. Combien vaut $P(X \\geq 1)$ ?`, 1 - (1 - p) ** N, '', `$1 - ${L(1 - p)}^{${N}}$`); },
  ],
  suites: [
    () => { const [u, r, k] = [alea(-5, 12), nz(-6, 8), alea(8, 30)]; return e(`Suite arithmétique : $u_0 = ${u}$, $r = ${r}$. Combien vaut $u_{${k}}$ ?`, u + k * r, '', `$u_n = ${u} ${sco(r, 'n')}$`); },
    () => { const [u, q, k] = [alea(1, 5), pris([2, 3, -2]), alea(3, 5)]; return e(`Suite géométrique : $u_0 = ${u}$, $q = ${q}$. Combien vaut $u_{${k}}$ ?`, u * q ** k, '', `$u_n = ${u}\\times(${q})^n$`); },
    () => { const k = alea(10, 60); return e(`$1 + 2 + \\dots + ${k}$, combien cela fait-il ?`, (k * (k + 1)) / 2, '', `$\\dfrac{${k}\\times${k + 1}}{2}$`); },
    () => { const [u, t, k] = [alea(5, 20) * 100, pris([2, 3, 5, 10]), alea(2, 6)]; return n(`${nb(u)} € placés à ${t} % par an. Combien après ${k} ans ?`, u * (1 + t / 100) ** k, '€', `$${L(u)}\\times ${L(1 + t / 100)}^{${k}}$`); },
  ],
  trigo: [
    () => { const d = pris([30, 45, 60, 90, 120, 135, 150, 210, 225, 270, 300]); const g = pgcd(d, 180); const f = (a, b) => `$\\dfrac{${a === 1 ? '' : a}\\pi}{${b}}$`; return c(`${d}° en radians ?`, f(d / g, 180 / g), [f(1, 3), f(3, 4), f(2, 3), f(5, 6), f(7, 6), f(1, 2), f(1, 6)], `$${d}\\times\\dfrac{\\pi}{180}$`); },
    () => { const V = ['$0$', '$\\dfrac12$', '$\\dfrac{\\sqrt2}{2}$', '$\\dfrac{\\sqrt3}{2}$', '$1$']; const A = ['0', '\\frac{\\pi}{6}', '\\frac{\\pi}{4}', '\\frac{\\pi}{3}', '\\frac{\\pi}{2}']; const i = alea(0, 4); const s = pris([true, false]); return c(`Combien vaut $\\${s ? 'sin' : 'cos'}\\left(${A[i]}\\right)$ ?`, V[s ? i : 4 - i], V, 'De $0$ à $\\frac{\\pi}{2}$, le sinus monte de 0 à 1 et le cosinus descend de 1 à 0.'); },
    () => { const [a, b] = pris([[3, 5], [5, 13], [8, 17], [7, 25]]); return n(`Dans un triangle rectangle, le côté opposé mesure ${a} et l'hypoténuse ${b}. L'angle, en degrés ?`, (Math.asin(a / b) * 180) / Math.PI, '°', `$\\sin^{-1}\\left(\\dfrac{${a}}{${b}}\\right)$`); },
  ],
  geometrie: [
    () => { const [a, b, x] = pris([[3, 4, 5], [5, 12, 13], [8, 15, 17], [6, 8, 10], [9, 12, 15]]); return e(`Triangle rectangle, côtés de l'angle droit ${a} et ${b}. L'hypoténuse ?`, x, '', `$\\sqrt{${a * a} + ${b * b}}$`); },
    () => { const r = alea(2, 12); return n(`Aire d'un disque de rayon ${r} cm ?`, Math.PI * r * r, 'cm²', `$\\pi\\times ${r}^2$`); },
    () => { const [r, x] = [alea(2, 8), alea(3, 15)]; return n(`Volume d'un cylindre de rayon ${r} cm et de hauteur ${x} cm ?`, Math.PI * r * r * x, 'cm³', '$\\pi r^2 h$'); },
    () => { const k = alea(2, 5); return e(`On multiplie toutes les longueurs par ${k}. Par combien est multiplié le volume ?`, k ** 3, '', `$${k}^3$`); },
    () => { const v = alea(2, 90) / 10; return e(`${nb(v)} m³, combien de litres ?`, v * 1000, 'L', '1 m³ = 1000 L'); },
  ],
  vecteurs: [
    () => { const [a, b, x, y] = [alea(-5, 5), alea(-5, 5), alea(-5, 5), alea(-5, 5)]; return e(`$\\vec u(${a}\\,;${b})$ et $\\vec v(${x}\\,;${y})$. Leur produit scalaire ?`, a * x + b * y, '', `$(${a})\\times(${x}) + (${b})\\times(${y})$`); },
    () => { const [x, y, r] = pris([[3, 4, 5], [6, 8, 10], [5, 12, 13], [-8, 15, 17]]); const [a, b] = [alea(-4, 4), alea(-4, 4)]; return e(`$A(${a}\\,;${b})$ et $B(${a + x}\\,;${b + y})$. La longueur $AB$ ?`, r, '', `$\\vec{AB}(${x}\\,;${y})$`); },
    () => { const [a, b, k] = [nz(-5, 5), nz(-5, 5), nz(-3, 3)]; return e(`$\\vec u(${a}\\,;${b})$ et $\\vec v(${a * k}\\,;m)$ sont colinéaires. Combien vaut $m$ ?`, b * k, '', `$\\vec v = ${k}\\,\\vec u$`); },
    () => { const [x, p, m, o] = [alea(1, 4), alea(-4, 4), nz(-3, 3), alea(0, 3)]; return e(`Pente de la droite qui passe par $(${o}\\,;${p})$ et $(${o + x}\\,;${p + m * x})$ ?`, m, '', '$\\dfrac{y_B - y_A}{x_B - x_A}$'); },
  ],
  nombres: [
    () => { const [g, a, b] = [alea(2, 12), pris([2, 3, 5]), pris([7, 11, 4])]; return e(`PGCD de ${g * a} et ${g * b} ?`, pgcd(g * a, g * b), '', 'Le plus grand nombre qui divise les deux.'); },
    () => { const [a, b, d, f] = [alea(1, 7), alea(2, 9), alea(1, 7), alea(2, 9)]; return e(`Calcule $\\dfrac{${a}}{${b}} + \\dfrac{${d}}{${f}}$ (écris une fraction)`, a / b + d / f, '', `$\\dfrac{${a * f + d * b}}{${b * f}}$`); },
    () => { const [a, x, y] = [pris([2, 3, 5]), alea(2, 5), alea(2, 5)]; return e(`$${a}^{${x}}\\times ${a}^{${y}} = ${a}^{n}$. Combien vaut $n$ ?`, x + y, '', 'On ajoute les exposants.'); },
    () => { const [a, b] = [alea(2, 9), pris([2, 3, 5, 6, 7])]; return e(`$\\sqrt{${a * a * b}} = k\\sqrt{${b}}$. Combien vaut $k$ ?`, a, '', `$${a * a * b} = ${a}^2\\times ${b}$`); },
  ],
  matrices: [
    () => { const [a, b, d, f] = [alea(-5, 5), alea(-5, 5), alea(-5, 5), alea(-5, 5)]; return e(`Calcule $\\begin{vmatrix}${a}&${b}\\\\${d}&${f}\\end{vmatrix}$`, a * f - b * d, '', '$ad - bc$'); },
    () => { const l = Array.from({ length: 6 }, () => alea(-3, 4)); return e(`Calcule $\\begin{pmatrix}${l[0]}&${l[1]}&${l[2]}\\end{pmatrix}\\begin{pmatrix}${l[3]}\\\\${l[4]}\\\\${l[5]}\\end{pmatrix}$`, l[0] * l[3] + l[1] * l[4] + l[2] * l[5], '', 'Ligne par colonne, puis on additionne.'); },
  ],
  integrales: [
    () => { const [a, b] = [alea(1, 6), alea(1, 4)]; return e(`Calcule $\\displaystyle\\int_0^{${b}} ${2 * a}x\\,dx$`, a * b * b, '', `$[${co(a, 'x^2')}]_0^{${b}}$`); },
    () => { const [k, b] = [alea(1, 4), alea(1, 3)]; return e(`Calcule $\\displaystyle\\int_0^{${b}} ${3 * k}x^2\\,dx$`, k * b ** 3, '', `$[${co(k, 'x^3')}]_0^{${b}}$`); },
    () => { const k = alea(2, 5); return n(`Calcule $\\displaystyle\\int_0^1 e^{${k}x}\\,dx$ (valeur approchée)`, (Math.exp(k) - 1) / k, '', `$\\dfrac{e^{${k}} - 1}{${k}}$`); },
  ],
  lois: [
    () => { const [m, s, k] = [alea(5, 12) * 10, alea(2, 8), pris([-2, -1, 1, 2])]; return e(`$X$ suit une loi normale de moyenne ${m} et d'écart type ${s}. Centre et réduis $x = ${m + k * s}$.`, k, '', `$\\dfrac{${m + k * s} - ${m}}{${s}}$`); },
    () => { const [l, k] = [alea(1, 4), alea(0, 3)]; return n(`$X$ suit une loi de Poisson de paramètre ${l}. Combien vaut $P(X = ${k})$ ?`, (Math.exp(-l) * l ** k) / [1, 1, 2, 6][k], '', `$e^{-${l}}\\dfrac{${l}^{${k}}}{${k}!}$`); },
  ],
  physique: [
    () => { const v = alea(4, 40); return n(`Convertis ${nb(v * 3.6)} km/h en m/s.`, v, 'm/s', 'On divise par 3,6.'); },
    () => { const [m, v] = [alea(2, 20) * 100, alea(5, 35)]; return n(`Énergie cinétique d'une voiture de ${nb(m)} kg à ${v} m/s ?`, 0.5 * m * v * v, 'J', `$\\frac12\\times ${m}\\times ${v}^2$`); },
    () => { const m = alea(2, 90); return n(`Poids d'un objet de ${m} kg sur Terre ? (g = 9,81 N/kg)`, m * 9.81, 'N', '$P = mg$'); },
    () => { const [m, x] = [alea(1, 80), alea(2, 30)]; return n(`Énergie potentielle de ${m} kg à ${x} m de haut ? (g = 9,81 N/kg)`, m * 9.81 * x, 'J', '$E_p = mgh$'); },
    () => { const [p, t] = [alea(1, 25) * 100, alea(1, 12)]; return n(`Un appareil de ${nb(p)} W tourne ${t} h. Son énergie en kWh ?`, (p * t) / 1000, 'kWh', `$\\dfrac{${p}\\times ${t}}{1000}$`); },
  ],
  periodique: [
    () => { const [nom, z, a] = pris([['carbone 14', 6, 14], ['uranium 235', 92, 235], ['oxygène 18', 8, 18], ['fer 56', 26, 56], ['chlore 37', 17, 37], ['sodium 23', 11, 23]]); return e(`Un noyau de ${nom} a ${z} protons. Combien de neutrons ?`, a - z, '', `$${a} - ${z}$`); },
    () => { const [s, z, f] = pris([['Na⁺', 11, 1], ['Mg²⁺', 12, 2], ['Cl⁻', 17, -1], ['O²⁻', 8, -2], ['Al³⁺', 13, 3], ['Ca²⁺', 20, 2]]); return e(`Combien d'électrons dans l'ion ${s} (Z = ${z}) ?`, z - f, '', f > 0 ? `Il a perdu ${f} électron${f > 1 ? 's' : ''}.` : `Il a gagné ${-f} électron${f < -1 ? 's' : ''}.`); },
  ],
  molaire: [
    () => { const [f, m, nom] = pris(MOLS); return n(`Masse molaire de ${nom} (${f}) ? C = 12, H = 1, O = 16, N = 14, Na = 23, Cl = 35,5`, m, 'g/mol', 'On additionne les masses de tous les atomes.'); },
    () => { const [f, m] = pris(MOLS); const k = alea(1, 20) / 4; return n(`Combien de moles dans ${nb(m * k)} g de ${f} (M = ${nb(m)} g/mol) ?`, k, 'mol', '$n = \\dfrac{m}{M}$'); },
    () => { const [q, v] = [alea(1, 20) / 10, pris([100, 200, 250, 500])]; return n(`${nb(q)} mol dans ${v} mL : quelle concentration ?`, (q * 1000) / v, 'mol/L', '$c = \\dfrac{n}{V}$, avec $V$ en litres'); },
    () => { const [c0, k] = [alea(2, 20) / 10, pris([2, 5, 10, 20])]; return n(`On dilue ${k} fois une solution à ${nb(c0)} mol/L. Sa nouvelle concentration ?`, c0 / k, 'mol/L', `On divise par ${k}.`); },
  ],
  ph: [
    () => { const p = alea(1, 6); return e(`$[H_3O^+] = 10^{-${p}}$ mol/L. Le pH ?`, p, '', '$pH = -\\log[H_3O^+]$'); },
    () => { const [k, p] = [alea(2, 8), alea(2, 6)]; return n(`$[H_3O^+] = ${k}\\times10^{-${p}}$ mol/L. Le pH ?`, p - Math.log10(k), '', `$-\\log(${k}\\times10^{-${p}})$`); },
    () => { const p = alea(1, 6); return e(`$[HO^-] = 10^{-${p}}$ mol/L. Le pH ?`, 14 - p, '', `$14 - ${p}$`); },
    () => { const [a, b] = [alea(1, 3), alea(1, 2)]; return e(`Un acide fort de pH ${a} est dilué ${nb(10 ** b)} fois. Le nouveau pH ?`, a + b, '', 'Le pH monte d’une unité à chaque dilution par 10.'); },
  ],
  circuit: [
    () => { const [r, i] = [alea(2, 60) * 5, alea(1, 20) / 10]; return n(`Tension aux bornes de ${r} Ω traversés par ${nb(i)} A ?`, r * i, 'V', '$U = RI$'); },
    () => { const [a, b] = [alea(1, 9) * 100, alea(1, 9) * 100]; return e(`${a} Ω et ${b} Ω en série. La résistance totale ?`, a + b, 'Ω', 'En série, on additionne.'); },
    () => { const [a, b] = pris([[100, 100], [60, 30], [300, 150], [120, 60], [200, 50], [40, 120]]); return n(`${a} Ω et ${b} Ω en dérivation. La résistance équivalente ?`, (a * b) / (a + b), 'Ω', `$\\dfrac{${a}\\times ${b}}{${a} + ${b}}$`); },
    () => { const [u, i] = [pris([6, 9, 12, 24, 230]), alea(1, 30) / 10]; return n(`Puissance d'un appareil sous ${u} V et ${nb(i)} A ?`, u * i, 'W', '$P = UI$'); },
  ],
  lentille: [
    () => { const f = pris([4, 5, 10, 20, 25, 50]); return n(`Vergence d'une lentille de distance focale ${f} cm ?`, 100 / f, 'δ', `$\\dfrac{1}{${L(f / 100)}}$`); },
    () => { const [f, d] = pris([[10, 30], [10, 20], [20, 60], [15, 30], [12, 36], [20, 100], [10, 15]]); return n(`Objet à ${d} cm devant une lentille de focale ${f} cm. À quelle distance est l'image ?`, (f * d) / (d - f), 'cm', `$\\dfrac{1}{OA'} = \\dfrac{1}{${f}} - \\dfrac{1}{${d}}$`); },
  ],
  projectile: [
    () => { const [v, a] = [alea(8, 40), pris([30, 45, 60])]; return n(`Lancer à ${v} m/s et ${a}°, depuis le sol. La portée ? (g = 9,81)`, (v * v * Math.sin((a * Math.PI) / 90)) / 9.81, 'm', '$\\dfrac{v^2\\sin 2\\alpha}{g}$'); },
    () => { const x = alea(2, 60); return n(`Chute libre de ${x} m. Combien de temps ? (g = 9,81)`, Math.sqrt((2 * x) / 9.81), 's', '$t = \\sqrt{\\dfrac{2h}{g}}$'); },
    () => { const v = alea(5, 30); return n(`On lance une balle vers le haut à ${v} m/s. Quelle hauteur atteint-elle ?`, (v * v) / 19.62, 'm', '$\\dfrac{v^2}{2g}$'); },
  ],
  ondes: [
    () => { const f = pris([20, 50, 100, 250, 440, 500, 1000]); return n(`Période d'une onde de ${f} Hz, en millisecondes ?`, 1000 / f, 'ms', '$T = \\dfrac{1}{f}$'); },
    () => { const f = pris([100, 170, 340, 440, 680, 1000]); return n(`Longueur d'onde d'un son de ${f} Hz dans l'air (340 m/s) ?`, 340 / f, 'm', '$\\lambda = \\dfrac{v}{f}$'); },
    () => { const t = alea(2, 15); return n(`Tu entends le tonnerre ${t} s après l'éclair. À quelle distance est l'orage ? (340 m/s)`, 340 * t, 'm', '$d = vt$'); },
  ],
  noyaux: [
    () => { const [t, k, q] = [pris([8, 6, 12, 30]), alea(1, 5), pris([80, 160, 320, 640])]; return n(`Un échantillon de ${q} g a une demi-vie de ${t} jours. Que reste-t-il après ${t * k} jours ?`, q / 2 ** k, 'g', `${k} demi-vie${k > 1 ? 's' : ''} : on divise par ${2 ** k}.`); },
    () => { const k = alea(1, 4); return n(`Un os contient ${nb(100 / 2 ** k)} % de son carbone 14 (demi-vie 5730 ans). Son âge ?`, 5730 * k, 'ans', `${k} demi-vie${k > 1 ? 's' : ''}.`); },
    () => { const [s, a, z] = pris([['uranium 238', 238, 92], ['radium 226', 226, 88], ['polonium 210', 210, 84]]); return e(`Le ${s} (Z = ${z}) émet une particule alpha. Le nombre de masse du nouveau noyau ?`, a - 4, '', 'Une particule alpha emporte 4 nucléons.'); },
  ],
  meca: [
    () => { const r = alea(3, 60) * 50; return n(`Convertis ${nb(r)} tr/min en rad/s.`, (r * 2 * Math.PI) / 60, 'rad/s', `$${r}\\times\\dfrac{2\\pi}{60}$`); },
    () => { const [f, d] = [alea(5, 200), alea(1, 12) / 10]; return n(`Couple d'une force de ${f} N au bout d'un bras de ${nb(d)} m ?`, f * d, 'N·m', '$C = F\\times d$'); },
    () => { const [a, b] = [alea(5, 9) / 10, alea(5, 9) / 10]; return n(`Deux étages de rendements ${nb(a)} et ${nb(b)}. Le rendement total ?`, a * b, '', 'On multiplie.'); },
    () => { const [p, r] = [alea(2, 20) * 100, alea(6, 9) / 10]; return n(`Un moteur absorbe ${p} W avec un rendement de ${nb(r)}. La puissance utile ?`, p * r, 'W', '$P_u = \\eta P_a$'); },
  ],
  engrenages: [
    () => { const [a, k, v] = [pris([10, 12, 15, 20]), alea(2, 5), alea(2, 20) * 60]; return e(`${a} dents entraînent ${a * k} dents. L'entrée tourne à ${v} tr/min. La sortie ?`, v / k, 'tr/min', `Rapport $\\dfrac{${a}}{${a * k}}$`); },
    () => { const [k, t] = [alea(2, 6), alea(2, 20)]; return e(`Un réducteur divise la vitesse par ${k}, sans perte. Le couple d'entrée est ${t} N·m. Celui de sortie ?`, t * k, 'N·m', 'La puissance reste la même.'); },
    () => { const k = alea(2, 7); return c(`${k} roues engrenées à la suite. La dernière tourne dans quel sens par rapport à la première ?`, k % 2 ? 'Le même sens' : 'Le sens contraire', ['Le même sens', 'Le sens contraire'], `${k - 1} contact${k > 2 ? 's' : ''} : chaque contact inverse le sens.`); },
  ],
  adn: [
    () => { const b = Array.from({ length: 6 }, () => pris('ATGC'.split(''))).join(''); const r = [...b].map((x) => ({ A: 'U', T: 'A', G: 'C', C: 'G' })[x]).join(''); return { q: `Transcris en ARN ce brin d'ADN : ${b}`, ok: (x) => x.toUpperCase().replace(/[^A-Z]/g, '') === r, montre: r, exp: 'A donne U, T donne A, G donne C, C donne G.' }; },
    () => { const a = alea(15, 40); return e(`Un ADN contient ${a} % de A. Quel pourcentage de G ?`, 50 - a, '%', `A = T = ${a} %, le reste se partage entre G et C.`); },
  ],
  genetique: [
    () => { const [q, b] = pris([['Aa × Aa', '25 %'], ['Aa × aa', '50 %'], ['AA × Aa', '0 %'], ['aa × aa', '100 %'], ['AA × aa', '0 %']]); return c(`Croisement ${q}. Quelle part d'enfants aa ?`, b, ['0 %', '25 %', '50 %', '75 %', '100 %'], 'Remplis le tableau de croisement.'); },
    () => { const [q, b] = pris([['Aa × Aa', '75 %'], ['Aa × aa', '50 %'], ['AA × Aa', '100 %'], ['AA × aa', '100 %']]); return c(`Croisement ${q}, A dominant. Quelle part montre le caractère A ?`, b, ['25 %', '50 %', '75 %', '100 %'], 'Un seul A suffit.'); },
  ],
  sang: [
    () => { const G = ['O−', 'O+', 'A−', 'A+', 'B−', 'B+', 'AB−', 'AB+']; const [d, r] = [pris(G), pris(G)]; const ok = [...d.replace(/[O−+]/g, '')].every((x) => r.includes(x)) && (d.includes('−') || r.includes('+')); return c(`Un donneur ${d} peut-il donner ses globules rouges à un receveur ${r} ?`, ok ? 'Oui' : 'Non', ['Oui', 'Non'], ok ? 'Le donneur n’apporte aucun antigène nouveau.' : 'Le donneur apporte un antigène que le receveur n’a pas.'); },
    () => { const [p, q, l, faux] = pris([['O', 'O', 'O', ['A', 'B', 'AB']], ['AB', 'O', 'A ou B', ['O', 'AB', 'O ou AB']], ['AB', 'AB', 'A, B ou AB', ['O seulement', 'AB seulement', 'Tous']]]); return c(`Parents de groupes ${p} et ${q}. Groupe possible des enfants ?`, l, faux, 'Chaque parent donne un seul de ses deux allèles.'); },
  ],
  vivant: [
    () => { const r = pris([2, 2.5, 4, 5, 10]); return n(`$R_0 = ${L(r)}$. Quelle part de la population faut-il immuniser ?`, (1 - 1 / r) * 100, '%', `$1 - \\dfrac{1}{${L(r)}}$`); },
    () => { const [p, k] = [alea(1, 9) * 100, alea(2, 4)]; return e(`Une population de ${p} double chaque jour. Combien après ${k} jours ?`, p * 2 ** k, '', `$${p}\\times 2^{${k}}$`); },
  ],
  bases: [
    () => { const v = alea(5, 200); return e(`$${v.toString(2)}_2$ en décimal ?`, v, '', 'Additionne les puissances de 2.'); },
    () => { const v = alea(5, 120); return { q: `${v} en binaire ?`, ok: (x) => x.replace(/\s/g, '').replace(/^0+/, '') === v.toString(2), montre: v.toString(2), exp: 'Divise par 2 et lis les restes à l’envers.' }; },
    () => { const v = alea(16, 255); const r = v.toString(16).toUpperCase(); return { q: `${v} en hexadécimal ?`, ok: (x) => x.trim().toUpperCase().replace(/^0X/, '') === r, montre: r, exp: `$${v} = ${v >> 4}\\times16 + ${v % 16}$` }; },
    () => { const v = alea(1, 100); const r = (256 - v).toString(2); return { q: `−${v} en complément à deux sur 8 bits ?`, ok: (x) => x.replace(/\s/g, '') === r, montre: r, exp: `C’est $256 - ${v} = ${256 - v}$, écrit en binaire.` }; },
  ],
  ip: [
    () => { const a = `192.168.${alea(0, 9)}.${alea(2, 250)}`; const k = pris([24, 25, 26, 27, 28]); const r = reseau(a, k); return { q: `Adresse du réseau de ${a}/${k} ?`, ok: (x) => x.trim() === r.reseau, montre: r.reseau, exp: `Masque ${r.masque}` }; },
    () => { const k = alea(20, 30); return e(`Combien de machines dans un /${k} ?`, 2 ** (32 - k) - 2, '', `$2^{${32 - k}} - 2$`); },
    () => { const [a, b, k] = [alea(1, 254), alea(1, 254), pris([24, 25, 26])]; const t = 2 ** (32 - k); return c(`192.168.1.${a} et 192.168.1.${b} sont-elles sur le même réseau /${k} ?`, Math.floor(a / t) === Math.floor(b / t) ? 'Oui' : 'Non', ['Oui', 'Non'], `Les réseaux /${k} vont de ${t} en ${t}.`); },
  ],
  logique: [
    () => { const [a, b] = [alea(0, 1), alea(0, 1)]; const [op, f] = pris([['ET', a & b], ['OU', a | b], ['XOR', a ^ b], ['NON-ET', 1 - (a & b)], ['NON-OU', 1 - (a | b)]]); return c(`${a} ${op} ${b} donne ?`, String(f), ['0', '1']); },
    () => { const [a, b, d] = [alea(0, 1), alea(0, 1), alea(0, 1)]; return c(`A = ${a}, B = ${b}, C = ${d}. Combien vaut (A ou B) et non C ?`, String((a | b) & (1 - d)), ['0', '1']); },
    () => { const k = alea(2, 6); return e(`Combien de lignes dans une table à ${k} variables ?`, 2 ** k, '', `$2^{${k}}$`); },
  ],
  chiffre: [
    () => { const m = pris(['BONJOUR', 'SECRET', 'LYCEE', 'CODE', 'AMIS', 'MATHS']); const k = alea(1, 9); return { q: `Déchiffre « ${decale(m, k)} », décalé de ${k}.`, ok: (x) => x.trim().toUpperCase() === m, montre: m, exp: `Recule chaque lettre de ${k}.` }; },
    () => { const m = pris(['CHAT', 'NSI', 'PILE', 'ARBRE']); const k = alea(1, 5); const r = decale(m, k); return { q: `Chiffre « ${m} » avec un décalage de ${k}.`, ok: (x) => x.trim().toUpperCase() === r, montre: r, exp: `Avance chaque lettre de ${k}.` }; },
  ],
  python: [
    () => { const [a, b, s] = [alea(10, 60), alea(3, 9), pris(['//', '%'])]; return e(`Que vaut \`${a} ${s} ${b}\` ?`, s === '%' ? a % b : Math.floor(a / b), '', s === '%' ? 'C’est le reste de la division.' : 'C’est le quotient entier.'); },
    () => { const [a, b, p] = [alea(0, 5), alea(8, 20), alea(1, 4)]; return e(`Combien de tours fait \`for i in range(${a}, ${b}, ${p})\` ?`, Math.ceil((b - a) / p), '', `De ${a} à ${b} exclu, de ${p} en ${p}.`); },
    () => { const k = alea(3, 8); return e(`\`s = 0\`\n\`for i in range(${k}): s = s + i\`\nQue vaut s à la fin ?`, (k * (k - 1)) / 2, '', `0 + 1 + … + ${k - 1}`); },
    () => { const l = Array.from({ length: 5 }, () => alea(1, 20)); const i = pris([0, 1, 2, -1, -2]); return e(`\`l = [${l.join(', ')}]\`\nQue vaut \`l[${i}]\` ?`, l.at(i), '', i < 0 ? 'Un indice négatif part de la fin.' : 'On compte à partir de 0.'); },
  ],
  tris: [
    () => { const k = alea(4, 20); return e(`Combien de comparaisons pour un tri par sélection de ${k} éléments ?`, (k * (k - 1)) / 2, '', `$\\dfrac{${k}\\times${k - 1}}{2}$`); },
    () => { const k = alea(4, 14); return e(`Au plus, combien d'étapes pour une recherche dichotomique dans ${2 ** k - 1} éléments ?`, k, '', `$2^{${k}} = ${2 ** k}$`); },
  ],
  marche: [
    () => { const [p, b, d] = [alea(5, 15), alea(1, 4), alea(1, 4)]; const a = p * (b + d) + alea(0, 6) * 5; const o = a - b * p - d * p; return n(`Demande : $Q = ${a} - ${co(b, 'P')}$. Offre : $Q = ${co(d, 'P')} ${sg(o)}$. Le prix d'équilibre ?`, p, '€', `$${a} - ${co(b, 'P')} = ${co(d, 'P')} ${sg(o)}$`); },
    () => c(...pris([['Une gelée détruit la récolte de pommes. Leur prix…', 'monte', ['baisse', 'ne bouge pas'], 'L’offre diminue.'], ['Les robots rendent la production moins chère. Le prix…', 'baisse', ['monte', 'ne bouge pas'], 'L’offre augmente.'], ['Le beurre devient cher. La demande de margarine…', 'augmente', ['diminue', 'ne bouge pas'], 'Ce sont des produits de remplacement.'], ['Les imprimantes sont moins chères. La demande d’encre…', 'augmente', ['diminue', 'ne bouge pas'], 'Les deux vont ensemble.']])),
  ],
  variations: [
    () => { const [a, t] = [alea(2, 30) * 10, nz(-6, 9) * 5]; return n(`De ${a} à ${nb(a * (1 + t / 100))}. Le taux de variation ?`, t, '%', '$\\dfrac{\\text{arrivée} - \\text{départ}}{\\text{départ}}\\times 100$'); },
    () => { const [a, b] = [pris([10, 20, 30, 50]), pris([-10, 10, 20, -20])]; return n(`+${a} %, puis ${b > 0 ? `+${b}` : `−${-b}`} %. Le taux global ?`, ((1 + a / 100) * (1 + b / 100) - 1) * 100, '%', `$${L(1 + a / 100)}\\times ${L(1 + b / 100)}$`); },
    () => { const [p, t] = [alea(2, 20) * 10, pris([10, 20, 25, 50])]; return n(`Après une hausse de ${t} %, un prix vaut ${nb(p * (1 + t / 100))} €. Le prix d'avant ?`, p, '€', `On divise par ${nb(1 + t / 100)}.`); },
    () => { const [v, a] = [alea(5, 40) * 10, alea(1, 4) * 10]; return e(`Chiffre d'affaires : ${v} M€. Consommations intermédiaires : ${a} M€. La valeur ajoutée ?`, v - a, 'M€', 'On soustrait.'); },
  ],
  graphiques: [
    () => { const [a, b] = [alea(20, 60), alea(61, 95)]; return e(`Un taux passe de ${a} % à ${b} %. De combien de points augmente-t-il ?`, b - a, 'points', 'Une différence de pourcentages se dit en points.'); },
    () => { const [t, p] = [alea(2, 12) * 100, alea(1, 9) * 10]; return e(`${p} % de ${t} personnes, combien cela fait-il ?`, (t * p) / 100, '', `$${t}\\times\\dfrac{${p}}{100}$`); },
  ],
  lorenz: [() => { const [a, b] = [alea(8, 15) * 100, alea(3, 6)]; return n(`D1 = ${a} €, D9 = ${a * b} €. Le rapport interdécile ?`, b, '', '$\\dfrac{D9}{D1}$'); }],
  vma: [
    () => { const d = alea(10, 19) * 100; return n(`${d} m en 6 minutes. La VMA ?`, d / 100, 'km/h', 'Distance divisée par 100.'); },
    () => { const [v, p] = [alea(10, 20), pris([60, 70, 80, 90])]; return n(`VMA de ${v} km/h. La vitesse à ${p} % ?`, (v * p) / 100, 'km/h', `$${v}\\times ${L(p / 100)}$`); },
    () => { const v = pris([8, 9, 10, 12, 15, 18, 20]); return n(`À ${v} km/h, combien de secondes pour 100 m ?`, 360 / v, 's', '$\\dfrac{360}{\\text{vitesse}}$'); },
  ],
  lievre: [
    () => { const v = pris([9, 10, 12, 15, 18]); return n(`À ${v} km/h, combien de secondes pour un tour de 400 m ?`, 1440 / v, 's', '$\\dfrac{1440}{\\text{vitesse}}$'); },
    () => { const [d, t] = pris([[400, 80], [800, 160], [1000, 240], [1500, 360], [3000, 720]]); return n(`${d} m en ${t} secondes : quelle vitesse ?`, (d / t) * 3.6, 'km/h', `$\\dfrac{${d}}{${t}}\\times 3{,}6$`); },
  ],
  sante: [
    () => { const a = alea(12, 60); return e(`Fréquence cardiaque maximale théorique à ${a} ans ?`, 220 - a, 'bpm', `$220 - ${a}$`); },
    () => { const [a, r, p] = [alea(14, 40), alea(50, 75), pris([60, 70, 80])]; return n(`À ${a} ans, avec ${r} battements au repos : le pouls à ${p} % de la réserve cardiaque ?`, r + ((220 - a - r) * p) / 100, 'bpm', `$${r} + ${L(p / 100)}\\times(${220 - a} - ${r})$`); },
  ],
  doses: [
    () => { const [v, x] = [pris([250, 500, 1000, 1500]), pris([2, 4, 6, 8, 12, 24])]; return n(`${v} mL à passer en ${x} h. Le débit ?`, v / x, 'mL/h', `$\\dfrac{${v}}{${x}}$`); },
    () => { const [v, x] = [pris([500, 1000]), pris([4, 6, 8, 12])]; return n(`${v} mL en ${x} h, 20 gouttes par mL. Combien de gouttes par minute ?`, (v * 20) / (x * 60), 'gouttes/min', `$\\dfrac{${v}\\times20}{${x}\\times60}$`); },
    () => { const [d, k] = [pris([5, 10, 15, 20]), alea(8, 70)]; return e(`Posologie de ${d} mg/kg pour ${k} kg. La dose ?`, d * k, 'mg', `$${d}\\times ${k}$`); },
    () => { const [m, v, k] = [pris([40, 80, 100]), pris([2, 4, 5]), pris([0.25, 0.5, 0.75])]; return n(`Une ampoule contient ${m} mg dans ${v} mL. Il faut ${nb(m * k)} mg. Quel volume prélever ?`, v * k, 'mL', 'Produit en croix.'); },
  ],
  compta: [
    () => { const [v, d] = [alea(2, 20) * 1000, pris([4, 5, 8, 10])]; return n(`Un matériel de ${nb(v)} € amorti sur ${d} ans en linéaire. L'annuité ?`, v / d, '€', `$\\dfrac{${v}}{${d}}$`); },
    () => { const [f, b] = [alea(5, 20) * 1000, alea(1, 15) * 1000]; return e(`FR = ${nb(f)} €, BFR = ${nb(b)} €. La trésorerie nette ?`, f - b, '€', '$FR - BFR$'); },
    () => { const p = alea(2, 40) * 10; return e(`${p} € HT avec une TVA à 20 %. Le prix TTC ?`, p * 1.2, '€', `$${p}\\times 1{,}2$`); },
    () => { const p = alea(2, 40) * 10; return e(`${nb(p * 1.2)} € TTC avec une TVA à 20 %. Le prix HT ?`, p, '€', 'On divise par 1,2.'); },
  ],
  investir: [
    () => { const [f, t] = [alea(2, 20) * 5000, pris([20, 25, 40, 50])]; return n(`Charges fixes : ${nb(f)} €. Taux de marge : ${t} %. Le seuil de rentabilité ?`, (f * 100) / t, '€', `$\\dfrac{${f}}{${L(t / 100)}}$`); },
    () => { const [v, t, k] = [alea(1, 9) * 1000, pris([3, 5, 8, 10]), alea(1, 4)]; return n(`${nb(v)} € reçus dans ${k} an${k > 1 ? 's' : ''}, au taux de ${t} %. La valeur aujourd'hui ?`, v / (1 + t / 100) ** k, '€', `$\\dfrac{${v}}{${L(1 + t / 100)}^{${k}}}$`); },
    () => { const [i, f] = [alea(4, 20) * 1000, alea(1, 4) * 1000]; return n(`Un investissement de ${nb(i)} € rapporte ${nb(f)} € par an. Le délai de récupération ?`, i / f, 'ans', `$\\dfrac{${i}}{${f}}$`); },
  ],
  semestre: [() => { const [a, b, x, y] = [alea(7, 16), alea(7, 16), pris([3, 6]), pris([4, 6, 9])]; return n(`Une UE à ${a} (${x} ECTS) et une à ${b} (${y} ECTS). La moyenne ?`, (a * x + b * y) / (x + y), '', `$\\dfrac{${a}\\times${x} + ${b}\\times${y}}{${x + y}}$`); }],
  budget: [() => { const [r, l, f] = [alea(7, 11) * 100, alea(3, 5) * 100, alea(5, 19) * 10]; return e(`Tu as ${r} €, le loyer est de ${l} € et les factures de ${f} €. Combien reste-t-il par semaine, sur 4 semaines ?`, (r - l - f) / 4, '€', `$\\dfrac{${r} - ${l} - ${f}}{4}$`); }],
  notes: [() => { const [a, b] = pris([['une blanche et deux noires', 4], ['une noire et deux croches', 2], ['une ronde et une noire', 5], ['quatre croches', 2], ['une blanche pointée', 3], ['une noire pointée et une croche', 2], ['deux blanches et une ronde', 8]]); return e(`Combien de temps dure : ${a} ?`, b, 'temps', 'Ronde 4, blanche 2, noire 1, croche un demi. Le point ajoute la moitié.'); }],
  musique: [
    () => { const N = ['do', 'do♯', 'ré', 'ré♯', 'mi', 'fa', 'fa♯', 'sol', 'sol♯', 'la', 'la♯', 'si']; const i = alea(0, 11); const maj = pris([true, false]); const a = (x, y) => `${N[i]}, ${N[(i + x) % 12]}, ${N[(i + y) % 12]}`; return c(`L'accord de ${N[i]} ${maj ? 'majeur' : 'mineur'} ?`, a(maj ? 4 : 3, 7), [a(maj ? 3 : 4, 7), a(5, 7), a(4, 8)], 'Majeur : 4 demi-tons puis 3. Mineur : 3 puis 4.'); },
    () => { const b = pris([60, 80, 100, 120, 150]); return n(`À ${b} battements par minute, combien de secondes dure un temps ?`, 60 / b, 's', `$\\dfrac{60}{${b}}$`); },
  ],
  grapheur: [
    () => { const [a, b] = [nz(-5, 5), alea(1, 6)]; return c(`Le sommet de $(x ${sg(-a)})^2 + ${b}$ ?`, `(${a} ; ${b})`, [`(${-a} ; ${b})`, `(${a} ; ${-b})`, `(${a + 1} ; ${b + 7})`, `(${a} ; ${b + 2})`]); },
    () => { const [a, b] = [nz(-5, 5), alea(-6, 6)]; return e(`La pente de $y = ${co(a, 'x')} ${sg(b)}$ ?`, a, '', 'C’est le nombre devant $x$.'); },
  ],
  electricite: [
    () => { const [u, d] = [pris([4.5, 6, 9, 12]), pris([1.8, 2, 3])]; return n(`Une DEL (${nb(d)} V, 20 mA) sur une pile de ${nb(u)} V. Quelle résistance de protection ?`, (u - d) / 0.02, 'Ω', `$\\dfrac{${L(u)} - ${L(d)}}{0{,}02}$`); },
    () => { const [u, r] = [pris([6, 9, 12]), pris([10, 20, 30, 60])]; return n(`${u} V sur ${r} Ω. L'intensité ?`, u / r, 'A', '$I = \\dfrac{U}{R}$'); },
  ],
};
function decale(m, k) { return [...m].map((x) => String.fromCharCode(((x.charCodeAt(0) - 65 + k) % 26) + 65)).join(''); }
EXERCICES.exos = [...EXERCICES.nombres, ...EXERCICES.equations];
EXERCICES.codeur = EXERCICES.python;
EXERCICES.molecules = EXERCICES.molaire.slice(0, 2);
EXERCICES.hypotheses = EXERCICES.stats;
EXERCICES.ministre = EXERCICES.variations.slice(0, 2);

// ── Collège : les fractions ──
const pg = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
const fr = (a, b) => { const g = pg(a, b) || 1; a /= g; b /= g; if (b < 0) { a = -a; b = -b; } return b === 1 ? `${a}` : `${a < 0 ? '-' : ''}\\dfrac{${Math.abs(a)}}{${b}}`; };
EXERCICES.fractions = [
  () => {
    const b = pris([2, 3, 4, 5, 6, 8, 10]); const d = pris([2, 3, 4, 5, 6, 8, 10].filter((x) => x !== b)); const a = alea(1, b - 1); const cc = alea(1, d - 1); const m = (b * d) / pg(b, d);
    return c(`$\\dfrac{${a}}{${b}} + \\dfrac{${cc}}{${d}} = \\;?$`, `$${fr(a * d + cc * b, b * d)}$`, [`$\\dfrac{${a + cc}}{${b + d}}$`, `$${fr(a * cc, b * d)}$`, `$${fr(a + cc, m)}$`, `$${fr(a * d + cc * b + 1, b * d)}$`], `On met au dénominateur ${m}, puis on ajoute les numérateurs.`);
  },
  () => {
    const a = alea(1, 9); const b = alea(2, 9); const cc = alea(1, 9); const d = alea(2, 9);
    return c(`$\\dfrac{${a}}{${b}} \\times \\dfrac{${cc}}{${d}} = \\;?$`, `$${fr(a * cc, b * d)}$`, [`$${fr(a * d, b * cc)}$`, `$\\dfrac{${a + cc}}{${b + d}}$`, `$${fr(a * cc + 1, b * d)}$`, `$${fr(a * cc, b + d)}$`], 'En haut fois en haut, en bas fois en bas, puis on simplifie.');
  },
  () => {
    const a = alea(1, 9); const b = alea(2, 9); const cc = alea(1, 9); const d = alea(2, 9);
    return c(`$\\dfrac{${a}}{${b}} \\div \\dfrac{${cc}}{${d}} = \\;?$`, `$${fr(a * d, b * cc)}$`, [`$${fr(a * cc, b * d)}$`, `$${fr(b * cc, a * d)}$`, `$${fr(a * d + 1, b * cc)}$`, `$${fr(a + d, b + cc)}$`], `On multiplie par l’inverse : $\\dfrac{${d}}{${cc}}$.`);
  },
  () => {
    const k = alea(2, 6); const a = alea(1, 9); let b; do b = alea(2, 11); while (pg(a, b) !== 1 || a === b);
    return c(`Simplifie $\\dfrac{${a * k}}{${b * k}}$.`, `$${fr(a, b)}$`, [`$\\dfrac{${a * k}}{${b}}$`, `$\\dfrac{${a}}{${b * k}}$`, `$\\dfrac{${a + 1}}{${b}}$`, `$\\dfrac{${b}}{${a}}$`], `On divise en haut et en bas par ${k}.`);
  },
  () => {
    const b = pris([2, 4, 5, 10, 20, 25]); const a = alea(1, b - 1); const p = Math.round((a / b) * 1000) / 10;
    return n(`Écris $\\dfrac{${a}}{${b}}$ en pourcentage.`, p, '%', `$${a} \\div ${b} = ${L(a / b)}$, soit ${nb(p)} %.`);
  },
];

// ── Thermodynamique et cinétique ──
EXERCICES.thermo = [
  () => { const m = pris([0.5, 1, 2, 3]); const t1 = alea(5, 30); const t2 = alea(50, 95); const q = (m * 4180 * (t2 - t1)) / 1000; return n(`Quelle énergie faut-il pour chauffer ${nb(m)} kg d’eau de ${t1} à ${t2} °C ? ($c = 4180$ J/(kg·K))`, Math.round(q * 10) / 10, 'kJ', `$Q = m\,c\,\Delta T = ${L(m)} \times 4180 \times ${t2 - t1} = ${L(Math.round(q * 10) / 10)}$ kJ.`); },
  () => { const t = alea(-40, 120); return e(`Convertis ${t} °C en kelvins.`, t + 273, 'K', `On ajoute 273 : ${t} + 273 = ${t + 273} K.`); },
  () => { const nn = pris([1, 2, 0.5]); const T = pris([273, 293, 300, 373]); const V = pris([10, 20, 22.4, 24]); const P = (nn * 8.314 * T) / (V / 1000) / 1000; return n(`Quelle est la pression de ${nb(nn)} mol de gaz parfait à ${T} K dans ${nb(V)} L ?`, Math.round(P * 10) / 10, 'kPa', `$P = \dfrac{nRT}{V} = \dfrac{${L(nn)} \times 8{,}314 \times ${T}}{${L(V / 1000)}}$ Pa, soit ${nb(Math.round(P * 10) / 10)} kPa.`); },
  () => { const m = pris([0.2, 0.5, 1, 2]); const q = m * 334; return n(`Quelle énergie faut-il pour faire fondre ${nb(m)} kg de glace à 0 °C ? ($L_f = 334$ kJ/kg)`, q, 'kJ', `$Q = m\,L_f = ${L(m)} \times 334 = ${L(q)}$ kJ.`); },
  () => c('Pendant l’ébullition de l’eau à pression normale, la température…', 'reste à 100 °C', ['monte au-delà de 100 °C', 'redescend', 'dépend du feu']),
];
EXERCICES.cinetique = [
  () => { const k = pris([0.01, 0.02, 0.05, 0.1, 0.2, 0.5]); const t = Math.log(2) / k; return n(`Réaction d’ordre 1 avec $k = ${L(k)}$ s⁻¹. Quel est le temps de demi-réaction ?`, Math.round(t * 10) / 10, 's', `$t_{1/2} = \dfrac{\ln 2}{k} = \dfrac{0{,}693}{${L(k)}} \approx ${L(Math.round(t * 10) / 10)}$ s.`); },
  () => { const nn = alea(1, 4); const r = 1 / 2 ** nn; return c(`Ordre 1 : quelle fraction du réactif reste-t-il après ${nn} temps de demi-réaction ?`, `1/${2 ** nn}`, ['1/2', '1/4', '1/8', '1/16', '0'].filter((x) => x !== `1/${2 ** nn}`), `On divise par 2 à chaque demi-vie : il reste ${nb(r)} du réactif.`); },
  () => c('Quel facteur NE modifie PAS la vitesse d’une réaction ?', 'La couleur du récipient', ['La température', 'La concentration des réactifs', 'La présence d’un catalyseur']),
  () => { const A0 = pris([0.5, 1, 2]); const k = pris([0.1, 0.2]); const t = pris([5, 10]); const v = A0 * Math.exp(-k * t); return n(`Ordre 1, $[A]_0 = ${L(A0)}$ mol/L, $k = ${L(k)}$ s⁻¹. Que vaut $[A]$ à $t = ${t}$ s ?`, Math.round(v * 1000) / 1000, 'mol/L', `$[A] = [A]_0\,e^{-kt} = ${L(A0)}\,e^{-${L(k * t)}} \approx ${L(Math.round(v * 1000) / 1000)}$ mol/L.`); },
];

// ── Lot 2 ──
EXERCICES.proportion = [
  () => { const a = alea(2, 9); const b = a * pris([2, 3, 5]) / 2 + alea(1, 4); const c = alea(10, 30); const x = Math.round(((b * c) / a) * 100) / 100; return n(`${a} objets coûtent ${nb(b)} €. Combien coûtent ${c} objets ?`, x, '€', `Produit en croix : $\\dfrac{${L(b)} \\times ${c}}{${a}} = ${L(x)}$ €.`); },
  () => { const t = pris([5, 10, 15, 20, 25, 30, 40]); const s = pris([1, -1]); return n(`${s > 0 ? 'Augmenter' : 'Baisser'} de ${t} %, c’est multiplier par… ?`, 1 + (s * t) / 100, '', `$1 ${s > 0 ? '+' : '-'} \\dfrac{${t}}{100} = ${L(1 + (s * t) / 100)}$.`); },
  () => { const p = pris([40, 60, 80, 120, 150, 200]); const t = pris([10, 20, 25, 30]); return n(`Un article à ${p} € est soldé à −${t} %. Quel est le nouveau prix ?`, (p * (100 - t)) / 100, '€', `$${p} \\times ${L(1 - t / 100)} = ${L((p * (100 - t)) / 100)}$ €.`); },
  () => { const t = pris([10, 20, 50]); const g = Math.round(((1 + t / 100) * (1 - t / 100) - 1) * 10000) / 100; return n(`Une hausse de ${t} % suivie d’une baisse de ${t} % donne une évolution globale de… (en %)`, g, '%', `$${L(1 + t / 100)} \\times ${L(1 - t / 100)} = ${L(1 + g / 100)}$, soit ${L(g)} %.`); },
];
EXERCICES.pythagore = [
  () => { const [a, b, c] = pris([[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17], [7, 24, 25], [9, 12, 15]]); return n(`Un triangle est rectangle ; les côtés de l’angle droit mesurent ${a} et ${b}. Que mesure l’hypoténuse ?`, c, '', `$\\sqrt{${a}^2 + ${b}^2} = \\sqrt{${a * a + b * b}} = ${c}$.`); },
  () => { const [a, b, c] = pris([[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17]]); return n(`L’hypoténuse mesure ${c} et un côté ${a}. Que mesure le troisième côté ?`, b, '', `$\\sqrt{${c}^2 - ${a}^2} = \\sqrt{${c * c - a * a}} = ${b}$.`); },
  () => { const t = pris([[5, 12, 13, true], [4, 5, 6, false], [6, 8, 10, true], [7, 8, 11, false]]); return c(`Un triangle a pour côtés ${t[0]}, ${t[1]} et ${t[2]}. Est-il rectangle ?`, t[3] ? 'Oui' : 'Non', [t[3] ? 'Non' : 'Oui', 'On ne peut pas savoir'], `$${t[2]}^2 = ${t[2] ** 2}$ et $${t[0]}^2 + ${t[1]}^2 = ${t[0] ** 2 + t[1] ** 2}$.`); },
  () => { const k = pris([2, 3, 4]); const AB = alea(2, 6) * k; const BC = alea(2, 6) * k; return n(`(MN) ∥ (BC), AM = ${AB / k}, AB = ${AB} et BC = ${BC}. Que vaut MN ?`, BC / k, '', `$MN = BC \\times \\dfrac{AM}{AB} = ${BC} \\times \\dfrac{${AB / k}}{${AB}} = ${L(BC / k)}$.`); },
];
EXERCICES.litteral = [
  () => { const a = alea(1, 6); return c(`Développe $(x + ${a})^2$`, `$x^2 + ${2 * a}x + ${a * a}$`, [`$x^2 + ${a * a}$`, `$x^2 + ${a}x + ${a * a}$`, `$2x + ${2 * a}$`], 'Identité $(a + b)^2 = a^2 + 2ab + b^2$.'); },
  () => { const a = alea(2, 9); return c(`Factorise $x^2 - ${a * a}$`, `$(x - ${a})(x + ${a})$`, [`$(x - ${a})^2$`, `$(x + ${a})^2$`, `$x(x - ${a * a})$`], 'Identité $a^2 - b^2 = (a - b)(a + b)$.'); },
  () => { const a = alea(2, 5); const b = alea(1, 6); const d = alea(1, 6); return n(`Dans le développement de $(${a}x + ${b})(x - ${d})$, quel est le coefficient de $x$ ?`, b - a * d, '', `$${a}x \\times (-${d}) + ${b} \\times x = ${b - a * d}x$.`); },
  () => { const k = alea(2, 6); const a = alea(2, 9); return c(`Factorise $${k}x^2 + ${k * a}x$`, `$${k}x(x + ${a})$`, [`$${k}(x^2 + ${a}x)$`, `$x(${k}x + ${a})$`, `$${k}x(x + ${k * a})$`], `Le plus grand facteur commun est $${k}x$.`); },
];
EXERCICES.titrage = [
  () => { const Cb = pris([0.05, 0.1, 0.2]); const Ve = pris([8, 10, 12, 15, 16, 20]); const Va = pris([10, 20, 25]); const Ca = Math.round(((Cb * Ve) / Va) * 10000) / 10000; return n(`On dose ${Va} mL d’acide par de la soude à ${nb(Cb)} mol/L. L’équivalence est à ${Ve} mL. Quelle est la concentration de l’acide ?`, Ca, 'mol/L', `$C_a = \\dfrac{C_b V_E}{V_a} = \\dfrac{${L(Cb)} \\times ${Ve}}{${Va}} = ${L(Ca)}$ mol/L.`); },
  () => c('À la demi-équivalence du titrage d’un acide faible, on a…', 'pH = pKa', ['pH = 7', 'pH = 14', 'pH = 0']),
  () => c('Le titrage d’un acide faible par une base forte donne à l’équivalence un pH…', 'supérieur à 7', ['égal à 7', 'inférieur à 7']),
];
EXERCICES.avancement = [
  () => { const n1 = alea(2, 8); const n2 = alea(2, 8); const x = Math.min(n1, n2 / 2); return n(`$CH_4 + 2O_2 \\to CO_2 + 2H_2O$ avec ${n1} mol de méthane et ${n2} mol de dioxygène. Quel est l’avancement maximal ?`, x, 'mol', `$x_{max} = \\min(${n1}/1 ; ${n2}/2) = ${L(x)}$ mol.`); },
  () => { const n1 = alea(1, 6); const n2 = alea(1, 6); const lim = n1 / 2 < n2 ? 'H₂' : n1 / 2 > n2 ? 'O₂' : 'aucun (stœchiométrique)'; return c(`$2H_2 + O_2 \\to 2H_2O$ avec ${n1} mol de $H_2$ et ${n2} mol de $O_2$. Le réactif limitant est…`, lim, ['H₂', 'O₂', 'aucun (stœchiométrique)'].filter((x) => x !== lim), `$${n1}/2 = ${L(n1 / 2)}$ et $${n2}/1 = ${n2}$.`); },
];
EXERCICES.condensateur = [
  () => { const R = pris([1, 2, 4.7, 10, 22]); const C = pris([10, 47, 100, 220]); const t = Math.round(R * C * 100) / 100; return n(`R = ${nb(R)} kΩ et C = ${C} µF. Que vaut τ = RC (en ms) ?`, t, 'ms', `$\\tau = ${L(R)} \\times 10^3 \\times ${C} \\times 10^{-6} = ${L(t)}$ ms.`); },
  () => { const E = pris([5, 6, 10, 12]); return n(`Un condensateur se charge sous E = ${E} V. Que vaut $u_C$ après une durée τ ? (arrondi au dixième)`, Math.round(E * (1 - Math.exp(-1)) * 10) / 10, 'V', `$E(1 - e^{-1}) \\approx 0{,}63 \\times ${E}$.`); },
  () => c('Après 5τ, la charge d’un condensateur est…', 'quasiment terminée (99 %)', ['à moitié faite', 'à 63 %', 'à 5 %']),
];
EXERCICES.complexes = [
  () => { const [a, b, m] = pris([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 6, 10]]); return n(`Quel est le module de $${a} + ${b}i$ ?`, m, '', `$\\sqrt{${a}^2 + ${b}^2} = ${m}$.`); },
  () => { const a = alea(1, 5); const b = alea(1, 5); return c(`Quel est le conjugué de $${a} + ${b}i$ ?`, `$${a} - ${b}i$`, [`$-${a} + ${b}i$`, `$-${a} - ${b}i$`, `$${b} + ${a}i$`]); },
  () => { const a = alea(1, 4); const b = alea(1, 4); return n(`Calcule la partie réelle de $(${a} + ${b}i)(${a} - ${b}i)$.`, a * a + b * b, '', `$z\\bar z = |z|^2 = ${a}^2 + ${b}^2$.`); },
  () => c('Un argument de $i$ est…', '$\\pi/2$', ['$0$', '$\\pi$', '$-\\pi/2$']),
];
EXERCICES.espace = [
  () => { const k = alea(1, 6); return c(`La grande diagonale d’un cube de côté ${k} mesure…`, `$${k === 1 ? '' : k}\\sqrt 3$`, [`$${k === 1 ? '' : k}\\sqrt 2$`, `$${3 * k}$`, `$${k * k}$`], `$\\sqrt{${k}^2 + ${k}^2 + ${k}^2}$.`); },
  () => { const u = [alea(-3, 3), alea(-3, 3), alea(-3, 3)]; const v = [alea(-3, 3), alea(-3, 3), alea(-3, 3)]; const p = u[0] * v[0] + u[1] * v[1] + u[2] * v[2]; return n(`Calcule $\\vec u \\cdot \\vec v$ avec $\\vec u(${u.join(' ; ')})$ et $\\vec v(${v.join(' ; ')})$.`, p, '', `$${u.map((k, i) => `${k < 0 ? `(${k})` : k} \\times ${v[i] < 0 ? `(${v[i]})` : v[i]}`).join(' + ')} = ${p}$.`); },
  () => { const [a, b, cc, d] = pris([[1, 2, 2, 3], [2, 3, 6, 7], [1, 4, 8, 9], [2, 6, 9, 11]]); return n(`Quelle est la distance entre $A(0 ; 0 ; 0)$ et $B(${a} ; ${b} ; ${cc})$ ?`, d, '', `$\\sqrt{${a * a} + ${b * b} + ${cc * cc}} = ${d}$.`); },
];
EXERCICES.datation = [
  () => { const k = alea(1, 4); return n(`Il reste ${L(100 / 2 ** k)} % du carbone 14 de départ. Quel âge a l’échantillon ? (demi-vie 5 730 ans)`, 5730 * k, 'ans', `${k} demi-vie(s) : $${k} \\times 5730 = ${5730 * k}$ ans.`); },
  () => { const k = alea(1, 5); return n(`Quelle fraction (en %) des noyaux reste-t-il après ${k} demi-vies ?`, 100 / 2 ** k, '%', `$100 / 2^${k} = ${L(100 / 2 ** k)}$ %.`); },
  () => c('Pour dater des os de mammouth de 20 000 ans, on utilise…', 'le carbone 14', ['l’uranium-plomb', 'le potassium-argon', 'le rubidium-strontium']),
];
EXERCICES.enzymes = [
  () => c('Une enzyme chauffée à 80 °C puis refroidie…', 'reste inactive : elle est dénaturée', ['retrouve son activité', 'devient plus active', 'change de substrat']),
  () => c('L’amylase salivaire agit le mieux à…', 'pH 7 et 37 °C', ['pH 2 et 37 °C', 'pH 7 et 80 °C', 'pH 12 et 0 °C']),
  () => c('Un inhibiteur compétitif…', 'occupe le site actif à la place du substrat', ['détruit l’enzyme', 'augmente la vitesse', 'est le produit de la réaction']),
];
EXERCICES.regression = [
  () => { const a = alea(1, 5); const b = alea(-5, 5); const x = alea(5, 15); return n(`La droite de régression est $y = ${a}x ${b < 0 ? '-' : '+'} ${Math.abs(b)}$. Quelle valeur prévoit-on pour $x = ${x}$ ?`, a * x + b, '', `$${a} \\times ${x} ${b < 0 ? '-' : '+'} ${Math.abs(b)} = ${a * x + b}$.`); },
  () => c('Un coefficient de corrélation r = 0,12 indique…', 'une corrélation très faible', ['une forte corrélation positive', 'une forte corrélation négative', 'une causalité']),
  () => c('La droite de régression passe toujours par…', 'le point moyen', ['l’origine', 'le premier point', 'le point le plus haut']),
];
EXERCICES.gantt = [
  () => { const a = alea(2, 5); const b = alea(2, 6); const cc = alea(1, 4); return n(`B dure ${b} jours et commence après A (${a} jours). C dure ${cc} jours et commence après B. Durée totale ?`, a + b + cc, 'jours', `Les trois tâches se suivent : ${a} + ${b} + ${cc}.`); },
  () => { const a = alea(2, 6); const b = alea(2, 6); return n(`A (${a} jours) et B (${b} jours) commencent en même temps ; C (2 jours) attend la fin des deux. Durée totale ?`, Math.max(a, b) + 2, 'jours', `On attend la plus longue : ${Math.max(a, b)} + 2.`); },
  () => c('Une tâche sur le chemin critique a…', 'une marge nulle', ['une grande marge', 'une durée nulle', 'aucune tâche avant elle']),
];

// ── Lot 3 ──
EXERCICES.probas = [
  () => { const r = alea(1, 9); const b = alea(1, 9); return n(`Une urne contient ${r} boules rouges et ${b} bleues. Quelle est la probabilité de tirer une rouge ? (en décimal)`, Math.round((r / (r + b)) * 1000) / 1000, '', `$\\dfrac{${r}}{${r + b}} \\approx ${L(Math.round((r / (r + b)) * 1000) / 1000)}$.`); },
  () => { const s = alea(2, 12); const k = 6 - Math.abs(s - 7); return c(`Avec deux dés, quelle est la probabilité que la somme fasse ${s} ?`, `${k}/36`, [`${k + 1}/36`, `1/${s}`, `${s}/36`].filter((x) => x !== `${k}/36`), `${k} couple(s) sur 36 donnent ${s}.`); },
  () => { const p = pris([0.2, 0.25, 0.3, 0.45, 0.6]); return n(`P(A) = ${L(p)}. Que vaut P(non A) ?`, Math.round((1 - p) * 100) / 100, '', `$1 - ${L(p)}$.`); },
];
EXERCICES.energie = [
  () => { const P = pris([60, 100, 500, 1000, 1500, 2000]); const t = pris([2, 3, 4, 5, 10]); return n(`Un appareil de ${P} W fonctionne ${t} h. Quelle énergie consomme-t-il ?`, (P * t) / 1000, 'kWh', `$E = P \\times t = ${L(P / 1000)} \\text{ kW} \\times ${t} \\text{ h}$.`); },
  () => { const E = pris([2, 5, 8, 10, 20]); const p = pris([0.2, 0.25]); return n(`${E} kWh à ${L(p)} € le kWh coûtent…`, Math.round(E * p * 100) / 100, '€', `$${E} \\times ${L(p)}$.`); },
  () => c('Quelle grandeur se mesure en kWh ?', 'L’énergie', ['La puissance', 'La tension', 'L’intensité']),
];
EXERCICES.sohcahtoa = [
  () => { const h = pris([4, 6, 8, 10, 12]); return n(`Hypoténuse ${h} cm, angle 30°. Que mesure le côté opposé ?`, h / 2, 'cm', `$${h} \\times \\sin 30° = ${h} \\times 0{,}5$.`); },
  () => { const a = pris([3, 5, 7, 9]); return n(`Côté adjacent ${a} cm, angle 45°. Que mesure le côté opposé ?`, a, 'cm', `$\\tan 45° = 1$, donc opposé = adjacent.`); },
  () => c('Pour calculer l’hypoténuse connaissant l’adjacent et l’angle, on utilise…', 'le cosinus', ['le sinus', 'la tangente', 'Pythagore seul']),
  () => { const h = pris([10, 20]); const a = pris([20, 40, 50, 70]); return n(`Hypoténuse ${h}, angle ${a}°. Côté adjacent ? (au dixième)`, Math.round(h * Math.cos((a * Math.PI) / 180) * 10) / 10, '', `$${h} \\times \\cos ${a}°$.`); },
];
EXERCICES.refraction = [
  () => { const i = pris([20, 30, 40, 50, 60]); const n2 = pris([1.33, 1.5]); const r = Math.round((Math.asin(Math.sin((i * Math.PI) / 180) / n2) * 180) / Math.PI); return n(`Un rayon passe de l’air (n = 1) dans un milieu d’indice ${L(n2)} avec i = ${i}°. Que vaut r ? (au degré près)`, r, '°', `$\\sin r = \\dfrac{\\sin ${i}°}{${L(n2)}}$.`); },
  () => c('L’angle d’incidence se mesure par rapport à…', 'la normale', ['la surface', 'l’horizontale', 'le rayon réfracté']),
  () => c('Quel phénomène est utilisé dans la fibre optique ?', 'La réflexion totale', ['La diffraction', 'L’absorption', 'La dispersion']),
];
EXERCICES.forces = [
  () => { const m = pris([0.5, 1, 2, 5, 10]); return n(`Quel est le poids d’un objet de ${L(m)} kg ? (g = 9,81 N/kg)`, Math.round(m * 9.81 * 100) / 100, 'N', `$P = mg = ${L(m)} \\times 9{,}81$.`); },
  () => { const a = pris([30, 45, 60]); return n(`Sans frottement, accélération sur une pente de ${a}° ? (g = 9,81, au centième)`, Math.round(9.81 * Math.sin((a * Math.PI) / 180) * 100) / 100, 'm/s²', `$a = g \\sin ${a}°$.`); },
  () => { const F = pris([10, 20, 30]); const m = pris([2, 5, 10]); return n(`Une force totale de ${F} N agit sur ${m} kg. Quelle est l’accélération ?`, F / m, 'm/s²', `$a = F / m = ${F} / ${m}$.`); },
];
EXERCICES.beerlambert = [
  () => { const k = pris([100, 150, 200, 250]); const c0 = pris([1, 2, 2.5, 4]); return n(`Droite d’étalonnage A = ${k} × c (c en mol/L). Une solution a A = ${L(k * c0 / 1000)}. Quelle est c en mmol/L ?`, c0, 'mmol/L', `$c = A / ${k} = ${L(c0 / 1000)}$ mol/L.`); },
  () => c('Une solution absorbe surtout le bleu. Elle apparaît…', 'jaune-orangé', ['bleue', 'violette', 'incolore']),
  () => { const A = pris([0.2, 0.3, 0.4]); return n(`Si l’absorbance vaut ${L(A)} et qu’on double la concentration, que vaut-elle ?`, 2 * A, '', 'Beer-Lambert : A est proportionnelle à c.'); },
];
EXERCICES.incertitudes = [
  () => { const s = pris([0.2, 0.4, 0.6, 0.8]); const n0 = pris([4, 16, 25]); return n(`Écart-type s = ${L(s)} sur ${n0} mesures. Que vaut u = s/√n ?`, s / Math.sqrt(n0), '', `$${L(s)} / \\sqrt{${n0}} = ${L(s / Math.sqrt(n0))}$.`); },
  () => { const ref = 9.81; const m = pris([9.7, 9.75, 9.9]); const u = pris([0.02, 0.05, 0.1]); return n(`m = ${L(m)}, u = ${L(u)}, référence ${L(ref)}. Que vaut z ? (au dixième)`, Math.round((Math.abs(m - ref) / u) * 10) / 10, '', `$z = |${L(m)} - ${L(ref)}| / ${L(u)}$.`); },
  () => c('Pour diviser l’incertitude-type par 3, il faut…', '9 fois plus de mesures', ['3 fois plus de mesures', '3 fois moins de mesures', 'un écart-type 3 fois plus grand']),
];
EXERCICES.euler = [
  () => { const y0 = pris([1, 2, 4]); const h0 = pris([0.1, 0.2, 0.5]); return n(`y' = y, y(0) = ${y0}, pas h = ${L(h0)}. Que donne Euler pour y(${L(h0)}) ?`, y0 * (1 + h0), '', `$y_1 = ${y0} + ${L(h0)} \\times ${y0}$.`); },
  () => { const h0 = pris([0.1, 0.5]); return n(`y' = 2, y(0) = 3, h = ${L(h0)}. Valeur de y après un pas ?`, 3 + 2 * h0, '', `$3 + ${L(h0)} \\times 2$.`); },
  () => c('Si on divise le pas par 10, la méthode d’Euler devient…', 'plus précise mais plus longue', ['moins précise', 'exacte', 'impossible']),
];
EXERCICES.populations = [
  () => { const p = pris([0.1, 0.2, 0.3, 0.4, 0.6, 0.7, 0.8]); return n(`p = ${L(p)}. Quelle est la fréquence attendue des hétérozygotes (2pq) ?`, Math.round(2 * p * (1 - p) * 100) / 100, '', `$2 \\times ${L(p)} \\times ${L(1 - p)}$.`); },
  () => { const q = pris([0.1, 0.2, 0.3]); return n(`${L(q * q * 100)} % de la population est aa. Que vaut q ?`, q, '', `$q = \\sqrt{${L(q * q)}}$.`); },
  () => c('La dérive génétique est un effet…', 'du hasard', ['de la sélection naturelle', 'des mutations seulement', 'de l’environnement']),
];
EXERCICES.graphes = [
  () => c('Quelle structure utilise le parcours en largeur ?', 'Une file', ['Une pile', 'Un arbre binaire de recherche', 'Une table de hachage']),
  () => c('Dijkstra ne fonctionne pas si…', 'des poids sont négatifs', ['le graphe a plus de 10 sommets', 'le graphe a des cycles', 'les poids sont entiers']),
  () => { const a = alea(1, 5); const b = alea(1, 5); const cc = alea(a + b + 1, 12); return n(`A–B vaut ${a}, B–C vaut ${b}, A–C vaut ${cc}. Plus courte distance de A à C ?`, a + b, '', `Par B : ${a} + ${b} = ${a + b} < ${cc}.`); },
];
EXERCICES.indices = [
  () => { const v0 = pris([40, 50, 80, 200]); const k = pris([1.1, 1.25, 1.5, 0.8]); return n(`Une valeur passe de ${v0} (base 100) à ${L(v0 * k)}. Quel est son indice ?`, Math.round(k * 100), '', `$${L(v0 * k)} / ${v0} \\times 100$.`); },
  () => { const a = pris([110, 120, 125]); const b = pris([132, 150, 140]); return n(`Un indice passe de ${a} à ${b}. Quel est le taux de variation ? (au dixième, en %)`, Math.round(((b - a) / a) * 1000) / 10, '%', `$(${b} - ${a}) / ${a} \\times 100$.`); },
  () => { const s = pris([2, 3, 4]); const i = pris([1, 2, 5, 6]); return n(`Salaires +${s} %, prix +${i} %. Évolution du pouvoir d’achat ? (au dixième, en %)`, Math.round(((1 + s / 100) / (1 + i / 100) - 1) * 1000) / 10, '%', `$${L(1 + s / 100)} / ${L(1 + i / 100)} - 1$.`); },
];
EXERCICES.climat = [
  () => c('Quel gaz n’est PAS un gaz à effet de serre ?', 'Le diazote', ['Le dioxyde de carbone', 'Le méthane', 'La vapeur d’eau']),
  () => c('Une surface couverte de neige a un albédo…', 'élevé', ['faible', 'nul', 'négatif']),
  () => c('L’effet de serre est dû à l’absorption…', 'du rayonnement infrarouge', ['de la lumière visible', 'des ultraviolets seulement', 'du vent']),
];

// ── Lot 4 ──
EXERCICES.arbreproba = [
  () => { const a = pris([0.2, 0.3, 0.4, 0.6]); const b = pris([0.5, 0.7, 0.9]); return n(`P(A) = ${L(a)} et P_A(B) = ${L(b)}. Que vaut P(A ∩ B) ?`, Math.round(a * b * 1000) / 1000, '', `$${L(a)} \\times ${L(b)}$.`); },
  () => { const a = pris([0.2, 0.4, 0.5]); const b = pris([0.6, 0.8]); const cc = pris([0.1, 0.3]); return n(`P(A) = ${L(a)}, P_A(B) = ${L(b)}, P_Ā(B) = ${L(cc)}. Que vaut P(B) ?`, Math.round((a * b + (1 - a) * cc) * 1000) / 1000, '', `$${L(a)} \\times ${L(b)} + ${L(1 - a)} \\times ${L(cc)}$.`); },
  () => { const a = pris([0.3, 0.45, 0.7]); return n(`Une branche vaut ${L(a)}. Que vaut l’autre branche partant du même nœud ?`, Math.round((1 - a) * 100) / 100, '', 'La somme fait 1.'); },
];
EXERCICES.complexite = [
  () => c('Une boucle simple sur n éléments est en…', 'O(n)', ['O(n²)', 'O(1)', 'O(log n)']),
  () => { const k = pris([2, 3, 10]); return n(`Un algorithme en O(n²) met 1 s pour n données. Combien de secondes pour ${k}n données ?`, k * k, 's', `$(${k}n)^2 = ${k * k}n^2$.`); },
  () => c('Quelle complexité est la meilleure pour de grandes données ?', 'O(log n)', ['O(n)', 'O(n²)', 'O(2ⁿ)']),
];
EXERCICES.regex = [
  () => c('Que signifie \\d ?', 'Un chiffre', ['Une lettre', 'Un espace', 'N’importe quel caractère']),
  () => c('Quel motif trouve « chat » et « chats » ?', 'chats?', ['chat+', 'chat*s', '[chats]']),
  () => { const t = pris(['a1b22c333', 'x9y88', '12 345 6']); const k = t.match(/\d+/g).length; return n(`Combien de correspondances pour \\d+ dans « ${t} » ?`, k, '', `Les groupes de chiffres : ${t.match(/\d+/g).join(', ')}.`); },
];
EXERCICES.scrutins = [
  () => { const s = pris([30, 49, 100, 577]); return n(`Combien faut-il de sièges pour la majorité absolue sur ${s} ?`, Math.floor(s / 2) + 1, 'sièges', 'La moitié plus un (arrondie à l’entier au-dessus de la moitié).'); },
  () => c('Quel mode de scrutin favorise le plus les grandes formations ?', 'Le scrutin majoritaire', ['La proportionnelle intégrale', 'La proportionnelle au plus fort reste', 'Le tirage au sort']),
  () => { const v = pris([[60, 40], [70, 30], [55, 45]]); const s = 10; return n(`Proportionnelle sur ${s} sièges : une liste a ${v[0]} % des voix. Combien de sièges ?`, (v[0] * s) / 100, 'sièges', `${v[0]} % de ${s}.`); },
];
EXERCICES.pyramide = [
  () => c('Une base large et un sommet étroit indiquent une population…', 'jeune', ['vieillissante', 'en baisse', 'stable et âgée']),
  () => c('Le seuil de renouvellement des générations est d’environ…', '2,1 enfants par femme', ['1,5 enfant par femme', '3 enfants par femme', '1 enfant par femme']),
  () => c('Pourquoi le sommet de la pyramide compte-t-il plus de femmes ?', 'Elles vivent plus longtemps en moyenne', ['Il naît plus de filles', 'Les hommes émigrent', 'C’est un hasard']),
];
EXERCICES.heure = [
  () => c('« It’s a quarter to five » veut dire…', '4 h 45', ['5 h 15', '4 h 15', '5 h 45']),
  () => c('« Son las tres y media » veut dire…', '3 h 30', ['2 h 30', '3 h 15', '3 h 45']),
  () => c('« Es ist halb sechs » veut dire…', '5 h 30', ['6 h 30', '6 h 15', '5 h 15']),
  () => c('Comment dit-on 1 h 10 en espagnol ?', 'Es la una y diez', ['Son las una y diez', 'Es la uno y diez', 'Son la una diez']),
];
EXERCICES.perspective = [
  () => c('Les points de fuite se placent…', 'sur la ligne d’horizon', ['au centre de l’objet', 'en bas de la feuille', 'hors de la feuille seulement']),
  () => c('En perspective à deux points de fuite, les arêtes verticales…', 'restent verticales', ['vont vers un point de fuite', 'deviennent horizontales', 'disparaissent']),
  () => c('Un objet placé sous la ligne d’horizon est vu…', 'par le dessus', ['par le dessous', 'de face uniquement', 'de profil uniquement']),
];
EXERCICES.cardio = [
  () => { const a = pris([14, 16, 18, 20, 30]); return n(`FC max avec 220 − âge pour ${a} ans ?`, 220 - a, 'bpm', `$220 - ${a}$.`); },
  () => { const r = pris([55, 60, 70]); const m = pris([190, 200]); const p = pris([60, 70, 80]); return n(`FC repos ${r}, FC max ${m}. FC cible à ${p} % (Karvonen) ?`, Math.round(r + (p / 100) * (m - r)), 'bpm', `$${r} + ${L(p / 100)} \\times (${m} - ${r})$.`); },
  () => { const r = pris([50, 60, 72]); const m = pris([190, 200, 205]); return n(`FC repos ${r}, FC max ${m}. Quelle est la FC de réserve ?`, m - r, 'bpm', `$${m} - ${r}$.`); },
];
EXERCICES.pharmaco = [
  () => { const k = alea(1, 5); return n(`Quel pourcentage du médicament reste-t-il après ${k} demi-vie(s) ?`, 100 / 2 ** k, '%', `$100 / 2^${k}$.`); },
  () => { const t = pris([2, 4, 6, 8]); const C = pris([16, 32, 40]); return n(`Concentration ${C} mg/L, demi-vie ${t} h. Concentration après ${2 * t} h ?`, C / 4, 'mg/L', 'Deux demi-vies : divisé par 4.'); },
  () => { const D = pris([200, 500, 1000]); const V = pris([20, 40, 50]); return n(`Dose ${D} mg injectée dans un volume de distribution de ${V} L. Concentration initiale ?`, D / V, 'mg/L', `$C_0 = D / V$.`); },
];
EXERCICES.sommeil = [
  () => { const n0 = pris([4, 5, 6]); return n(`Combien d’heures durent ${n0} cycles de 90 minutes ?`, n0 * 1.5, 'h', `$${n0} \\times 1{,}5$.`); },
  () => c('Pendant quel sommeil rêve-t-on surtout ?', 'Le sommeil paradoxal', ['Le sommeil léger', 'L’endormissement', 'Le sommeil profond']),
  () => c('Combien d’heures de sommeil faut-il environ à un adolescent ?', '8 à 10 heures', ['5 à 6 heures', '12 à 14 heures', '4 heures']),
];
EXERCICES.oscillateur = [
  () => { const m = pris([4, 9, 16]); return c(`Si on multiplie la masse par ${m}, la période est multipliée par…`, String(Math.sqrt(m)), [String(m), String(m * m), '1']); },
  () => { const k = pris([10, 20, 50]); const A = pris([0.1, 0.2]); return n(`k = ${k} N/m, amplitude ${L(A)} m. Énergie mécanique (en J) ?`, (k * A * A) / 2, 'J', `$\\frac{1}{2} \\times ${k} \\times ${L(A)}^2$.`); },
  () => c('À l’amplitude maximale, la vitesse de la masse est…', 'nulle', ['maximale', 'égale à la moitié du maximum', 'négative']),
];
EXERCICES.paragraphe = [
  () => { const [mot, bon] = pris([['donc', 'la conséquence'], ['car', 'la cause'], ['cependant', 'l’opposition'], ['par exemple', 'l’illustration'], ['en outre', 'l’ajout']]); return c(`Le connecteur « ${mot} » exprime…`, bon, ['la conséquence', 'la cause', 'l’opposition', 'l’illustration', 'l’ajout'].filter((x) => x !== bon).slice(0, 3)); },
  () => c('Quel connecteur introduit une concession ?', 'certes', ['donc', 'car', 'ensuite']),
  () => c('Dans un paragraphe argumenté, que vient après l’argument ?', 'son explication et un exemple', ['la conclusion de la dissertation', 'une nouvelle thèse', 'rien']),
];

// ── Lot 5 ──
EXERCICES.equilibrer = [
  () => { const [f, na] = pris([['CO2', 2], ['H2O', 1], ['O2', 2], ['Fe2O3', 3], ['C6H12O6', 6]]); const k = alea(2, 6); return n(`Combien d’atomes d’oxygène dans ${k} ${f} ?`, k * na, "atomes", `${k} × ${na}.`); },
  () => c('Pour équilibrer une équation, on modifie…', 'les coefficients devant les formules', ['les indices dans les formules', 'les symboles des éléments', 'l’ordre des produits']),
  () => { const [e, bon] = pris([['H2 + O2 → H2O', '2, 1, 2'], ['N2 + H2 → NH3', '1, 3, 2'], ['Mg + O2 → MgO', '2, 1, 2'], ['CH4 + O2 → CO2 + H2O', '1, 2, 1, 2']]); return c(`Quels coefficients équilibrent ${e} ?`, bon, ['1, 1, 1', '2, 2, 2', '1, 2, 3', '3, 1, 2', '1, 1, 1, 1', '2, 1, 1, 2'].filter((x) => x !== bon).slice(0, 3)); },
];
EXERCICES.dilution = [
  () => { const C1 = pris([0.5, 1, 2]); const F = pris([2, 5, 10, 20]); return n(`On dilue ${F} fois une solution à ${L(C1)} mol/L. Concentration fille ?`, C1 / F, 'mol/L', `$${L(C1)} \\div ${F}$.`); },
  () => { const V2 = pris([50, 100, 200]); const F = pris([5, 10]); return n(`Facteur de dilution ${F}, fiole de ${V2} mL. Volume à prélever ?`, V2 / F, 'mL', `$V_1 = V_2 / F$.`); },
  () => c('Pour prélever précisément 10 mL, on utilise…', 'une pipette jaugée', ['un bécher', 'une éprouvette graduée', 'un erlenmeyer']),
];
EXERCICES.champ = [
  () => { const k = pris([2, 3, 4]); return n(`La distance entre deux charges est multipliée par ${k}. La force est divisée par…`, k * k, '', `$F$ dépend de $1/d^2$ : $${k}^2 = ${k * k}$.`); },
  () => c('Une charge positive et une charge négative…', 's’attirent', ['se repoussent', 'n’interagissent pas', 's’annulent']),
  () => { const U = pris([100, 200, 500]); const d = pris([0.01, 0.02, 0.05]); return n(`Condensateur plan : U = ${U} V, d = ${L(d)} m. Champ E ?`, U / d, 'V/m', `$E = U/d$.`); },
];
EXERCICES.satellite = [
  () => c('Si un satellite monte plus haut, sa vitesse…', 'diminue', ['augmente', 'ne change pas', 'devient nulle']),
  () => c('La vitesse d’un satellite dépend de sa propre masse ?', 'Non', ['Oui, elle augmente avec la masse', 'Oui, elle diminue avec la masse', 'Seulement pour la Lune']),
  () => { const R = 6371; const h_ = pris([400, 800, 20200]); return n(`Altitude ${h_} km, rayon terrestre ${R} km. Rayon de l’orbite (km) ?`, R + h_, 'km', 'r = R + h.'); },
];
EXERCICES.decibels = [
  () => { const L0 = pris([50, 60, 70, 80]); return n(`Deux sources identiques de ${L0} dB. Niveau total ?`, L0 + 3, 'dB', 'Intensité doublée : environ +3 dB.', 0.1); },
  () => { const L0 = pris([80, 90, 100]); return n(`${L0} dB à 1 m. Niveau à 2 m ?`, L0 - 6, 'dB', 'Distance doublée : environ −6 dB.', 0.1); },
  () => { const k = pris([1, 2, 3]); return n(`L’intensité est multipliée par 10^${k}. De combien de dB augmente le niveau ?`, 10 * k, 'dB', `$10 \\log 10^${k} = ${10 * k}$.`); },
];
EXERCICES.dichotomie = [
  () => { const L0 = pris([1, 2, 4, 8]); const k = alea(2, 5); return n(`Intervalle de largeur ${L0}. Largeur après ${k} étapes de dichotomie ?`, L0 / 2 ** k, '', `$${L0} / 2^${k}$.`); },
  () => c('La dichotomie sur [a ; b] exige que…', 'f(a) et f(b) soient de signes contraires', ['f(a) = f(b)', 'f soit croissante', 'a soit positif']),
  () => { const a = pris([0, 1, 2]); const b = a + pris([2, 4]); return n(`Premier milieu calculé par la dichotomie sur [${a} ; ${b}] ?`, (a + b) / 2, '', `$m = (a + b)/2$.`); },
];
EXERCICES.pixels = [
  () => { const [l, hh] = pris([[100, 100], [200, 100], [1000, 1000]]); return n(`Image de ${l} × ${hh} pixels en 24 bits. Poids en octets ?`, l * hh * 3, 'octets', `${l} × ${hh} × 3 octets.`); },
  () => { const b = pris([1, 2, 4, 8]); return n(`Combien de couleurs avec ${b} bit(s) par pixel ?`, 2 ** b, 'couleurs', `$2^${b}$.`); },
  () => c('Quelle couleur code #000000 ?', 'Le noir', ['Le blanc', 'Le gris', 'Le rouge']),
  () => { const v = pris([255, 128, 16, 10]); return c(`Comment s’écrit ${v} en hexadécimal ?`, v.toString(16).toUpperCase().padStart(2, '0'), ['FE', '80', '10', '0A', '11', 'A0'].filter((x) => x !== v.toString(16).toUpperCase().padStart(2, '0')).slice(0, 3)); },
];
EXERCICES.accord = [
  () => { const [d, b, f, r] = pris([['Les filles sont', 'parti', '.', 'parties'], ['La lettre que j’ai', 'écrit', '.', 'écrite'], ['Elles ont', 'mangé', 'une pomme.', 'mangé'], ['Les robes que tu as', 'acheté', '.', 'achetées']]); return c(`« ${d} ___ ${f} » (${b})`, r, [b, `${b}e`, `${b}s`, `${b}es`].filter((x) => x !== r).slice(0, 3)); },
  () => c('Avec l’auxiliaire avoir, le participe s’accorde avec…', 'le COD s’il est placé avant', ['le sujet', 'le COD s’il est placé après', 'jamais']),
  () => c('Avec l’auxiliaire être, le participe s’accorde avec…', 'le sujet', ['le COD', 'le complément de lieu', 'jamais']),
];
EXERCICES.fuseaux = [
  () => { const h0 = alea(6, 14); const d = pris([[9, 'Tokyo (UTC+9)'], [-5, 'New York (UTC−5)'], [4, 'Dubaï (UTC+4)']]); const r = (((h0 - 1 + d[0]) % 24) + 24) % 24; return n(`Il est ${h0} h à Paris (UTC+1). Quelle heure est-il à ${d[1]} ?`, r, 'h', `${h0} − 1 ${d[0] >= 0 ? '+' : '−'} ${Math.abs(d[0])} = ${r} (modulo 24).`); },
  () => c('De combien de degrés la Terre tourne-t-elle en une heure ?', '15°', ['24°', '30°', '1°']),
  () => c('En allant vers l’est, l’heure locale…', 'avance', ['recule', 'ne change pas', 'dépend de la saison seulement']),
];
EXERCICES.echelle = [
  () => { const E = pris([25000, 50000, 100000]); const d = alea(2, 9); return n(`Carte au 1/${E.toLocaleString('fr-FR')}. ${d} cm sur la carte, combien de km en réalité ?`, (d * E) / 1e5, 'km', `${d} × ${E} cm = ${d * E} cm.`); },
  () => { const E = pris([100000, 1000000]); const km = pris([5, 10, 20]); return n(`Carte au 1/${E.toLocaleString('fr-FR')}. ${km} km en réalité font combien de cm sur la carte ?`, (km * 1e5) / E, 'cm', `${km} km = ${km * 1e5} cm, divisé par ${E}.`); },
  () => c('Quelle échelle est la plus grande ?', '1/5 000', ['1/50 000', '1/500 000', '1/5 000 000']),
];
EXERCICES.rentabilite = [
  () => { const CF = pris([10000, 20000, 60000]); const m = pris([10, 20, 40]); return n(`Charges fixes ${CF} €, marge sur coût variable unitaire ${m} €. Seuil en unités ?`, CF / m, 'unités', `${CF} ÷ ${m}.`); },
  () => { const p = pris([40, 50, 80]); const cv = pris([10, 20, 30]); return n(`Prix ${p} €, coût variable unitaire ${cv} €. Marge sur coût variable unitaire ?`, p - cv, '€', `${p} − ${cv}.`); },
  () => c('Au seuil de rentabilité, le résultat est…', 'nul', ['maximal', 'négatif', 'égal aux charges fixes']),
];
EXERCICES.glycemie = [
  () => c('Quelle hormone fait baisser la glycémie ?', 'L’insuline', ['Le glucagon', 'L’adrénaline', 'La testostérone']),
  () => c('Quel organe produit l’insuline ?', 'Le pancréas', ['Le foie', 'L’estomac', 'Les reins']),
  () => c('Dans le diabète de type 2…', 'les cellules répondent mal à l’insuline', ['le pancréas ne produit plus du tout d’insuline', 'la glycémie est trop basse', 'le foie ne stocke plus rien']),
  () => c('Une glycémie à jeun normale est d’environ…', '0,7 à 1,1 g/L', ['3 à 4 g/L', '0,1 à 0,2 g/L', '10 g/L']),
];
