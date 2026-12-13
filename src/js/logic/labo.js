// Les calculs des outils de matière, sans interface : tout est testé.

const EXP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
export const exposant = (n) => String(n).replace(/-/g, '⁻').replace(/\d/g, (c) => EXP[c]);
export const indice = (n) => String(n).replace(/\d/g, (c) => '₀₁₂₃₄₅₆₇₈₉'[c]);
/** Un nombre, écrit comme au lycée : 12,5 ou 3,2 × 10⁻⁵. */
export function nb(v, chiffres = 5) {
  if (!Number.isFinite(v)) return '–';
  const a = Math.abs(v);
  if (a < 1e-300) return '0';
  if (a >= 1e7 || a < 1e-4) { const [m, e] = v.toExponential(chiffres - 1).split('e'); const mm = Number(m).toLocaleString('fr-FR', { maximumFractionDigits: chiffres }); return `${mm === '1' ? '' : mm === '-1' ? '-' : `${mm} × `}10${exposant(Number(e))}`; }
  const p = Math.max(chiffres, Math.ceil(Math.log10(a)));
  return Number(v.toPrecision(p)).toLocaleString('fr-FR', { maximumFractionDigits: 10 });
}

/** Résout y = fn(x) pour n'importe quelle inconnue. x : les valeurs connues. */
export function resoudre(fn, y, x, inconnue) {
  if (inconnue === y) { const v = fn(x); return Number.isFinite(v) ? v : null; }
  const g = (v) => fn({ ...x, [inconnue]: v }) - x[y];
  const ech = Math.max(1e-300, Math.abs(x[y]));
  const propre = (v) => { const r = Number(v.toPrecision(12)); return Math.abs(g(r)) <= Math.abs(g(v)) + ech * 1e-12 ? r : v; };
  if (Math.abs(g(0)) < ech * 1e-12 && x[y] === 0) return 0;
  for (const sg of [1, -1]) {
    let pa = null;
    let pg = null;
    for (let k = -160; k <= 160; k++) {
      const a = k / 4;
      const v = g(sg * 10 ** a);
      if (v === 0) return propre(sg * 10 ** a);
      if (Number.isFinite(v) && pg !== null && Math.sign(v) !== Math.sign(pg)) {
        let lo = pa;
        let hi = a;
        for (let i = 0; i < 90; i++) { const m = (lo + hi) / 2; if (Math.sign(g(sg * 10 ** m)) === Math.sign(pg)) lo = m; else hi = m; }
        const r = sg * 10 ** ((lo + hi) / 2);
        if (Math.abs(g(r)) < ech * 1e-6) return propre(r);
      }
      if (Number.isFinite(v)) { pa = a; pg = v; } else { pa = null; pg = null; }
    }
  }
  return null;
}

// ── nombres ──
export const pgcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
export function facteurs(n) { const out = []; for (let p = 2; p * p <= n; p++) { let k = 0; while (n % p === 0) { n /= p; k++; } if (k) out.push([p, k]); } if (n > 1) out.push([n, 1]); return out; }
export const diviseurs = (n) => { const l = []; for (let i = 1; i * i <= n; i++) if (n % i === 0) { l.push(i); if (i * i !== n) l.push(n / i); } return l.sort((a, b) => a - b); };
/** Racine simplifiée : √n = a√b. */
export function racine(n) { let a = 1; let b = n; for (let p = 2; p * p <= b; p++) while (b % (p * p) === 0) { a *= p; b /= p * p; } return [a, b]; }
export function statistiques(liste) {
  const l = [...liste].sort((a, b) => a - b);
  const n = l.length;
  const m = l.reduce((a, b) => a + b, 0) / n;
  const v = l.reduce((a, b) => a + (b - m) ** 2, 0) / n;
  const compte = new Map();
  for (const x of l) compte.set(x, (compte.get(x) || 0) + 1);
  const max = Math.max(...compte.values());
  // Quartiles à la française : la plus petite valeur de la série telle qu'au moins 25 % (75 %) lui soient inférieures ou égales.
  return { n, min: l[0], max: l[n - 1], somme: m * n, moyenne: m, mediane: n % 2 ? l[(n - 1) / 2] : (l[n / 2 - 1] + l[n / 2]) / 2, q1: l[Math.ceil(n / 4) - 1], q3: l[Math.ceil((3 * n) / 4) - 1], variance: v, ecart: Math.sqrt(v), etendue: l[n - 1] - l[0], mode: max > 1 ? [...compte].filter(([, k]) => k === max).map(([x]) => x) : [], compte };
}
export const binome = (n, k) => { if (k < 0 || k > n) return 0; let r = 1; for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i; return Math.round(r) < 9e15 ? Math.round(r) : r; };
export function loiBinomiale(n, p) {
  if (p <= 0 || p >= 1) return Array.from({ length: n + 1 }, (_, k) => (k === (p <= 0 ? 0 : n) ? 1 : 0));
  const lf = [0];
  for (let i = 1; i <= n; i++) lf[i] = lf[i - 1] + Math.log(i);
  return Array.from({ length: n + 1 }, (_, k) => Math.exp(lf[n] - lf[k] - lf[n - k] + k * Math.log(p) + (n - k) * Math.log(1 - p)));
}

// ── chimie ──
/** « Ca(OH)2 » → { Ca: 1, O: 2, H: 2 } ; null si la formule est illisible. Charge acceptée : SO4^2-, Na+. */
export function lireFormule(src) {
  let t = src.replace(/[₀-₉]/g, (c) => '₀₁₂₃₄₅₆₇₈₉'.indexOf(c)).replace(/\s/g, '').replace(/\((aq|s|l|g)\)$/, '');
  let charge = 0;
  const q = /(?:\^?(\d*)([+-])|\^([+-])(\d*))$/.exec(t);
  if (q) {
    let n = q[1] || q[4] || '';
    let corps = t.slice(0, q.index);
    // « Fe3+ » : charge 3 ; « NH4+ » : le 4 appartient à la formule ; « SO42- » : le 2 est la charge ; « ^2- » : sans ambiguïté
    if (n && q[1] && t[q.index] !== '^' && !/^[A-Z][a-z]?$/.test(corps)) { corps += n.length > 1 ? n.slice(0, -1) : n; n = n.length > 1 ? n.at(-1) : ''; }
    charge = (n ? Number(n) : 1) * ((q[2] || q[3]) === '+' ? 1 : -1);
    t = corps;
  }
  if (t === 'e') return { atomes: {}, charge: charge || -1 };
  const pile = [{}];
  const re = /([A-Z][a-z]?)(\d*)|(\()|(\))(\d*)/y;
  let i = 0;
  while (i < t.length) {
    re.lastIndex = i;
    const m = re.exec(t);
    if (!m) return null;
    i = re.lastIndex;
    if (m[1]) pile.at(-1)[m[1]] = (pile.at(-1)[m[1]] || 0) + Number(m[2] || 1);
    else if (m[3]) pile.push({});
    else { if (pile.length < 2) return null; const x = pile.pop(); for (const [k, v] of Object.entries(x)) pile.at(-1)[k] = (pile.at(-1)[k] || 0) + v * Number(m[5] || 1); }
  }
  return pile.length === 1 && Object.keys(pile[0]).length ? { atomes: pile[0], charge } : null;
}
/** « H2 + O2 -> H2O » → coefficients entiers, ou une erreur claire. */
export function equilibrer(src) {
  const c = src.split(/->|→|⟶|=/);
  if (c.length !== 2) throw new Error('Écris la réaction avec une flèche : H2 + O2 -> H2O');
  const cote = (t) => t.split(/\s+\+\s+|(?<=[\w)])\+(?=[A-Z(])/).map((x) => x.trim().replace(/^\d+\s*(?=[A-Z(])/, '')).filter(Boolean);
  const G = cote(c[0]);
  const D = cote(c[1]);
  const tout = [...G, ...D];
  if (!G.length || !D.length) throw new Error('Il manque des molécules d’un côté.');
  const f = tout.map((x) => lireFormule(x) || (() => { throw new Error(`Je ne comprends pas « ${x} ».`); })());
  const el = [...new Set(f.flatMap((x) => Object.keys(x.atomes)))];
  const lignes = [...el.map((e) => f.map((x, j) => (j < G.length ? 1 : -1) * (x.atomes[e] || 0))), f.map((x, j) => (j < G.length ? 1 : -1) * x.charge)].filter((l) => l.some(Boolean));
  // élimination de Gauss en fractions [n, d]
  const red = ([a, b]) => { const g = pgcd(a, b) || 1; return b < 0 ? [-a / g, -b / g] : [a / g, b / g]; };
  const M = lignes.map((l) => l.map((v) => [v, 1]));
  const n = tout.length;
  const piv = [];
  let r = 0;
  for (let k = 0; k < n && r < M.length; k++) {
    const p = M.findIndex((l, i) => i >= r && l[k][0] !== 0);
    if (p < 0) continue;
    [M[r], M[p]] = [M[p], M[r]];
    const d = M[r][k];
    M[r] = M[r].map(([a, b]) => red([a * d[1], b * d[0]]));
    for (let i = 0; i < M.length; i++) if (i !== r && M[i][k][0] !== 0) { const q = M[i][k]; M[i] = M[i].map(([a, b], j) => red([a * q[1] * M[r][j][1] - q[0] * M[r][j][0] * b, b * q[1] * M[r][j][1]])); }
    piv.push(k);
    r++;
  }
  const libres = [...Array(n).keys()].filter((k) => !piv.includes(k));
  if (!libres.length) throw new Error('Impossible à équilibrer : vérifie les formules.');
  if (libres.length > 1) throw new Error('Plusieurs solutions possibles : sépare la réaction en deux.');
  const sol = Array.from({ length: n }, () => [0, 1]);
  sol[libres[0]] = [1, 1];
  piv.forEach((k, i) => { const [a, b] = M[i][libres[0]]; sol[k] = red([-a, b]); });
  const ppcm = sol.reduce((a, [, d]) => (a * d) / pgcd(a, d), 1);
  let co = sol.map(([a, d]) => (a * ppcm) / d);
  const g = co.reduce((a, b) => pgcd(a, b), 0);
  co = co.map((x) => x / g);
  if (co.some((x) => x <= 0)) throw new Error('Impossible à équilibrer : vérifie les formules.');
  return { gauche: G.map((x, i) => [co[i], x]), droite: D.map((x, i) => [co[G.length + i], x]) };
}
export const joliFormule = (t) => t.replace(/\^?(\d*)([+-])$/, (m, n, sg, pos) => {
  const sgn = sg === '+' ? '⁺' : '⁻';
  if (m[0] === '^' || !n || /^[A-Z][a-z]?$/.test(t.slice(0, pos))) return exposant(n) + sgn;
  return n.length > 1 ? n.slice(0, -1) + exposant(n.at(-1)) + sgn : n + sgn;
}).replace(/(?<=[A-Za-z)])\d+/g, indice);

// ── SVT ──
/** Croisement : « Aa » × « Aa » ou « AaBb » × « aaBb ». */
export function croiser(p1, p2) {
  const couples = (g) => g.match(/../g) || [];
  const gametes = (g) => couples(g).reduce((acc, c) => acc.flatMap((a) => [...c].map((x) => a + x)), ['']);
  const g1 = [...new Set(gametes(p1))];
  const g2 = [...new Set(gametes(p2))];
  const unir = (a, b) => [...a].map((x, i) => [x, b[i]].sort((u, v) => (u === u.toUpperCase() ? 0 : 1) - (v === v.toUpperCase() ? 0 : 1)).join('')).join('');
  const grille = g1.map((a) => g2.map((b) => unir(a, b)));
  const geno = {};
  const pheno = {};
  for (const x of grille.flat()) { geno[x] = (geno[x] || 0) + 1; const ph = couples(x).map((c) => `[${c[0] === c[0].toUpperCase() ? c[0] : c[0]}]`).join(''); pheno[ph] = (pheno[ph] || 0) + 1; }
  return { g1, g2, grille, geno, pheno, total: g1.length * g2.length };
}
const AA = 'FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG';
export const ACIDES = { F: 'Phe', L: 'Leu', S: 'Ser', Y: 'Tyr', '*': 'STOP', C: 'Cys', W: 'Trp', P: 'Pro', H: 'His', Q: 'Gln', R: 'Arg', I: 'Ile', M: 'Met', T: 'Thr', N: 'Asn', K: 'Lys', V: 'Val', A: 'Ala', D: 'Asp', E: 'Glu', G: 'Gly' };
export const codon = (c) => ACIDES[AA['UCAG'.indexOf(c[0]) * 16 + 'UCAG'.indexOf(c[1]) * 4 + 'UCAG'.indexOf(c[2])]];
/** Brin transcrit (3'→5') → ARN messager. */
export const transcrire = (adn) => adn.toUpperCase().replace(/[^ATGC]/g, '').replace(/[ATGC]/g, (b) => ({ A: 'U', T: 'A', G: 'C', C: 'G' }[b]));
export function traduire(arn) {
  const d = arn.indexOf('AUG');
  if (d < 0) return { debut: -1, acides: [] };
  const acides = [];
  for (let i = d; i + 3 <= arn.length; i += 3) { const a = codon(arn.slice(i, i + 3)); acides.push([arn.slice(i, i + 3), a]); if (a === 'STOP') break; }
  return { debut: d, acides };
}

// ── NSI ──
/** Table de vérité d'une expression : « a et (b ou non c) ». */
export function verite(src) {
  const t = src.toLowerCase().replace(/&&|∧|\*/g, ' et ').replace(/\|\||∨|\+/g, ' ou ').replace(/!|¬/g, ' non ').replace(/⊕|\^/g, ' xor ').match(/\(|\)|[a-zà-ÿ0-9]+/g) || [];
  const ALIAS = { and: 'et', or: 'ou', not: 'non', vrai: '1', faux: '0', true: '1', false: '0' };
  const j = t.map((x) => ALIAS[x] || x);
  const vars = [...new Set(j.filter((x) => /^[a-z]$/.test(x)))].sort();
  if (vars.length > 5) throw new Error('Cinq variables au maximum.');
  let i = 0;
  const atome = () => { const x = j[i++]; if (x === 'non') { const a = atome(); return (e) => !a(e); } if (x === '(') { const a = ou(); if (j[i++] !== ')') throw new Error('Il manque une parenthèse.'); return a; } if (x === '1' || x === '0') return () => x === '1'; if (/^[a-z]$/.test(x || '')) return (e) => e[x]; throw new Error(x ? `Je ne comprends pas « ${x} ».` : 'L’expression n’est pas finie.'); };
  const bin = (mot, sous, op) => () => { let a = sous(); while (j[i] === mot) { i++; const b = sous(); const g = a; a = (e) => op(g(e), b(e)); } return a; };
  const et = bin('et', atome, (a, b) => a && b);
  const xor = bin('xor', et, (a, b) => a !== b);
  const ou = bin('ou', xor, (a, b) => a || b);
  const f = ou();
  if (i < j.length) throw new Error(`Je ne comprends pas « ${j[i]} ».`);
  const lignes = Array.from({ length: 2 ** vars.length }, (_, n) => { const e = Object.fromEntries(vars.map((v, k) => [v, !!(n & (1 << (vars.length - 1 - k)))])); return [...vars.map((v) => e[v]), f(e)]; });
  return { vars, lignes };
}
export const cesar = (t, k) => t.replace(/[a-z]/gi, (c) => { const b = c <= 'Z' ? 65 : 97; return String.fromCharCode(((c.charCodeAt(0) - b + k + 26000) % 26) + b); });
export function vigenere(t, cle, sens = 1) { const k = cle.toUpperCase().replace(/[^A-Z]/g, ''); if (!k) return t; let i = 0; return t.replace(/[a-z]/gi, (c) => cesar(c, sens * (k.charCodeAt(i++ % k.length) - 65))); }
export function reseau(ip, masque) {
  const o = ip.split('.').map(Number);
  if (o.length !== 4 || o.some((x) => !Number.isInteger(x) || x < 0 || x > 255) || /(^|\.)(\.|$)/.test(ip)) return null;
  const n = o.reduce((a, x) => a * 256 + x, 0);
  const t = 2 ** (32 - masque);
  const base = Math.floor(n / t) * t;
  const s = (v) => [24, 16, 8, 0].map((k) => Math.floor(v / 2 ** k) % 256).join('.');
  return { reseau: s(base), diffusion: s(base + t - 1), masque: s(2 ** 32 - t), premiere: t > 2 ? s(base + 1) : '–', derniere: t > 2 ? s(base + t - 2) : '–', machines: Math.max(0, t - 2), binaire: o.map((x) => x.toString(2).padStart(8, '0')).join('.') };
}
/** Toutes les étapes d'un tri : [{ t, a, b }] (a et b : indices regardés). */
export function etapesTri(nom, liste) {
  const t = [...liste];
  const out = [];
  const note = (a, b) => out.push({ t: [...t], a, b });
  const ech = (a, b) => { [t[a], t[b]] = [t[b], t[a]]; };
  if (nom === 'bulles') for (let i = t.length - 1; i > 0; i--) for (let k = 0; k < i; k++) { if (t[k] > t[k + 1]) ech(k, k + 1); note(k, k + 1); }
  else if (nom === 'selection') for (let i = 0; i < t.length - 1; i++) { let m = i; for (let k = i + 1; k < t.length; k++) { note(m, k); if (t[k] < t[m]) m = k; } ech(i, m); note(i, m); } else if (nom === 'insertion') for (let i = 1; i < t.length; i++) for (let k = i; k > 0 && t[k] < t[k - 1]; k--) { ech(k, k - 1); note(k - 1, k); } else { const qs = (a, b) => { if (a >= b) return; let p = a; for (let k = a; k < b; k++) { note(k, b); if (t[k] < t[b]) { ech(k, p); p++; } } ech(p, b); note(p, b); qs(a, p - 1); qs(p + 1, b); }; qs(0, t.length - 1); }
  out.push({ t: [...t], a: -1, b: -1 });
  return out;
}

// ── SES ──
/** Coefficient de Gini à partir de la part de chaque groupe (du plus pauvre au plus riche). */
export function gini(parts) { const l = [...parts].sort((a, b) => a - b); const s = l.reduce((a, b) => a + b, 0); const n = l.length; let c = 0; let aire = 0; for (const x of l) { const p = c; c += x / s; aire += (p + c) / 2 / n; } return 1 - 2 * aire; }

// ── EPS ──
export const allure = (kmh) => { const t = Math.round(3600 / kmh); return `${Math.floor(t / 60)}′${String(t % 60).padStart(2, '0')}″`; };
export const duree = (sec) => { const t = Math.round(sec); const hh = Math.floor(t / 3600); const m = Math.floor((t % 3600) / 60); const ss = String(t % 60).padStart(2, '0'); return hh ? `${hh} h ${String(m).padStart(2, '0')} min ${ss} s` : m ? `${m} min ${ss} s` : `${t} s`; };

// ── langues ──
export const normer = (t) => t.toLowerCase().replace(/[’`]/g, "'").replace(/[.,;:!?¿¡«»"…()]/g, ' ').replace(/(^|\s)[-–—]+(?=\s|$)/g, ' ').replace(/\s+/g, ' ').trim();
/** Compare une dictée au modèle : [[mot, juste]] dans l'ordre du modèle. */
export function dictee(modele, saisi) {
  const a = modele.split(/\s+/);
  const A = a.map(normer);
  const B = normer(saisi).split(' ').filter(Boolean);
  const L = Array.from({ length: A.length + 1 }, () => new Array(B.length + 1).fill(0));
  for (let i = A.length - 1; i >= 0; i--) for (let k = B.length - 1; k >= 0; k--) L[i][k] = A[i] === B[k] ? L[i + 1][k + 1] + 1 : Math.max(L[i + 1][k], L[i][k + 1]);
  const out = [];
  let i = 0;
  let k = 0;
  while (i < A.length) { if (!A[i]) { out.push([a[i], true]); i++; } else if (k < B.length && A[i] === B[k]) { out.push([a[i], true]); i++; k++; } else if (k < B.length && L[i][k + 1] > L[i + 1][k]) k++; else { out.push([a[i], false]); i++; } }
  return out;
}
