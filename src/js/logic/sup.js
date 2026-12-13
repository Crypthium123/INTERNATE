// Les calculs des études supérieures : matrices en fractions exactes, lois et tests, finance, semestres.
const pgcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
const F = (n, d = 1) => { if (!d) throw new Error('Division par zéro.'); if (d < 0) { n = -n; d = -d; } const g = pgcd(n, d); n /= g; d /= g; if (Math.abs(n) > 9e15 || d > 9e15) throw new Error('Les nombres deviennent trop grands.'); return [n, d]; };
const plus = (a, b) => F(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
const fois = (a, b) => F(a[0] * b[0], a[1] * b[1]);
const div = (a, b) => F(a[0] * b[1], a[1] * b[0]);
const opp = (a) => [-a[0], a[1]];
export const ecrire = (a) => (a[1] === 1 ? String(a[0] || 0) : `${a[0]}/${a[1]}`).replace('-', '−');
/** « 1/2 », « 0,5 », « -3 » → fraction ; null si illisible. */
export function fraction(s) {
  const t = String(s).trim().replace('−', '-').replace(',', '.') || '0';
  const m = /^(-?\d+(?:\.\d{1,6})?)(?:\/(-?\d+))?$/.exec(t);
  if (!m || m[2] === '0' || m[2] === '-0') return null;
  const dec = (m[1].split('.')[1] || '').length;
  return F(Math.round(Number(m[1]) * 10 ** dec), 10 ** dec * Number(m[2] || 1));
}
/** Forme échelonnée réduite. Renvoie { m, pivots, det } ; det n'a de sens que pour une matrice carrée. */
export function gauss(A, largeur = A[0].length) {
  const m = A.map((l) => l.map((x) => [...x]));
  const pivots = [];
  let det = F(1);
  let r = 0;
  for (let c = 0; c < largeur && r < m.length; c++) {
    const p = m.findIndex((l, i) => i >= r && l[c][0] !== 0);
    if (p < 0) { det = F(0); continue; }
    if (p !== r) { [m[p], m[r]] = [m[r], m[p]]; det = opp(det); }
    const v = m[r][c];
    det = fois(det, v);
    m[r] = m[r].map((x) => div(x, v));
    for (let i = 0; i < m.length; i++) { if (i === r || !m[i][c][0]) continue; const k = m[i][c]; m[i] = m[i].map((x, j) => plus(x, opp(fois(k, m[r][j])))); }
    pivots.push(c);
    r += 1;
  }
  if (r < m.length) det = F(0);
  return { m, pivots, det };
}
export const rang = (A) => gauss(A).pivots.length;
export const determinant = (A) => gauss(A).det;
export function inverse(A) { const n = A.length; const g = gauss(A.map((l, i) => [...l, ...l.map((_, j) => F(i === j ? 1 : 0))]), n); return g.pivots.length < n ? null : g.m.map((l) => l.slice(n)); }
export const produit = (A, B) => A.map((l) => B[0].map((_, j) => l.reduce((s, x, k) => plus(s, fois(x, B[k][j])), F(0))));
export const somme = (A, B) => A.map((l, i) => l.map((x, j) => plus(x, B[i][j])));
export const transposee = (A) => A[0].map((_, j) => A.map((l) => l[j]));
/** Système AX = B : { type: 'unique'|'infini'|'aucune', x } */
export function systeme(A, B) {
  const n = A[0].length;
  const g = gauss(A.map((l, i) => [...l, B[i]]), n);
  if (g.m.some((l) => l.slice(0, n).every((x) => !x[0]) && l[n][0])) return { type: 'aucune' };
  return g.pivots.length === n ? { type: 'unique', x: g.m.slice(0, n).map((l) => l[n]) } : { type: 'infini', libres: n - g.pivots.length };
}

// ── probabilités ──
function lgamma(x) { const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5]; let y = x; const t = x + 5.5 - (x + 0.5) * Math.log(x + 5.5); let s = 1.000000000190015; for (const k of c) s += k / ++y; return -t + Math.log((2.5066282746310005 * s) / x); }
/** Gamma incomplète régularisée P(a, x). */
function gammaP(a, x) {
  if (x <= 0) return 0;
  if (x < a + 1) { let s = 1 / a; let t = s; for (let n = a + 1; n < a + 600; n++) { t *= x / n; s += t; if (t < s * 1e-14) break; } return s * Math.exp(-x + a * Math.log(x) - lgamma(a)); }
  let b = x + 1 - a; let c = 1e300; let d = 1 / b; let f = d;
  for (let i = 1; i < 600; i++) { const an = -i * (i - a); b += 2; d = 1 / (an * d + b || 1e-300); c = b + an / c || 1e-300; const k = d * c; f *= k; if (Math.abs(k - 1) < 1e-14) break; }
  return 1 - f * Math.exp(-x + a * Math.log(x) - lgamma(a));
}
function betaI(x, a, b) {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const bt = Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log(1 - x));
  const cf = (y, p, q) => { let c = 1; let d = 1 / (1 - ((p + q) * y) / (p + 1) || 1e-300); let r = d; for (let m = 1; m < 400; m++) { let k = (m * (q - m) * y) / ((p + 2 * m - 1) * (p + 2 * m)); d = 1 / (1 + k * d || 1e-300); c = 1 + k / c || 1e-300; r *= d * c; k = (-(p + m) * (p + q + m) * y) / ((p + 2 * m) * (p + 2 * m + 1)); d = 1 / (1 + k * d || 1e-300); c = 1 + k / c || 1e-300; const z = d * c; r *= z; if (Math.abs(z - 1) < 1e-13) break; } return r; };
  return x < (a + 1) / (a + b + 2) ? (bt * cf(x, a, b)) / a : 1 - (bt * cf(1 - x, b, a)) / b;
}
export const normale = (x, m = 0, s = 1) => { const z = (x - m) / s; const p = 0.5 * gammaP(0.5, (z * z) / 2); return z < 0 ? 0.5 - p : 0.5 + p; };
export const student = (t, n) => { const p = 0.5 * betaI(n / (n + t * t), n / 2, 0.5); return t < 0 ? p : 1 - p; };
export const khi2 = (x, n) => gammaP(n / 2, x / 2);
export const poisson = (k, l) => Math.exp(-l + k * Math.log(l) - lgamma(k + 1));
const inverseDe = (f, p, a, b) => { for (let i = 0; i < 200; i++) { const m = (a + b) / 2; if (f(m) < p) a = m; else b = m; } return (a + b) / 2; };
export const qNormale = (p) => inverseDe((x) => normale(x), p, -12, 12);
export const qStudent = (p, n) => inverseDe((x) => student(x, n), p, -500, 500);
export const qKhi2 = (p, n) => inverseDe((x) => khi2(x, n), p, 0, 2000);
export const moy = (l) => l.reduce((a, b) => a + b, 0) / l.length;
export const varE = (l) => { const m = moy(l); return l.reduce((s, x) => s + (x - m) ** 2, 0) / (l.length - 1); };
/** Test de Welch : deux groupes indépendants. */
export function tTest(a, b) { const [va, vb] = [varE(a) / a.length, varE(b) / b.length]; const t = (moy(a) - moy(b)) / Math.sqrt(va + vb); const ddl = (va + vb) ** 2 / (va ** 2 / (a.length - 1) + vb ** 2 / (b.length - 1)); return { t, ddl, p: 2 * (1 - student(Math.abs(t), ddl)) }; }
/** Khi-deux d'indépendance sur un tableau d'effectifs. */
export function khi2Test(T) { const L = T.map((l) => l.reduce((a, b) => a + b, 0)); const C = T[0].map((_, j) => T.reduce((s, l) => s + l[j], 0)); const N = L.reduce((a, b) => a + b, 0); let x = 0; let mini = Infinity; T.forEach((l, i) => l.forEach((o, j) => { const e = (L[i] * C[j]) / N; mini = Math.min(mini, e); if (e) x += (o - e) ** 2 / e; })); const ddl = (T.length - 1) * (C.length - 1); return { x, ddl, p: 1 - khi2(x, ddl), mini }; }
export function correlation(a, b) { const [ma, mb] = [moy(a), moy(b)]; const s = a.reduce((t, x, i) => t + (x - ma) * (b[i] - mb), 0); const r = s / Math.sqrt(a.reduce((t, x) => t + (x - ma) ** 2, 0) * b.reduce((t, x) => t + (x - mb) ** 2, 0)); const n = a.length; const pente = s / a.reduce((t, x) => t + (x - ma) ** 2, 0); return { r, p: Math.abs(r) >= 1 ? 0 : 2 * (1 - student(Math.abs(r) * Math.sqrt((n - 2) / (1 - r * r)), n - 2)), pente, ord: mb - pente * ma }; }

// ── finance ──
export const van = (taux, invest, flux) => flux.reduce((s, f, i) => s + f / (1 + taux) ** (i + 1), -invest);
export function tri(invest, flux) { let a = -0.99; let b = 10; if (van(a, invest, flux) < 0 || van(b, invest, flux) > 0) return null; for (let i = 0; i < 200; i++) { const m = (a + b) / 2; if (van(m, invest, flux) > 0) a = m; else b = m; } return (a + b) / 2; }
export const mensualite = (C, tauxAn, mois) => { const t = tauxAn / 12; return t ? (C * t) / (1 - (1 + t) ** -mois) : C / mois; };
/** Amortissement linéaire ou dégressif : [{ an, dotation, cumul, vnc }]. */
export function amortir(valeur, duree, mode = 'lineaire', mois = 12) {
  const out = []; let vnc = valeur;
  const coef = duree <= 4 ? 1.25 : duree <= 6 ? 1.75 : 2.25;
  for (let an = 1; vnc > 0.005 && an < 60; an++) {
    const d = Math.min(vnc, mode === 'lineaire' ? (valeur / duree) * (an === 1 ? mois / 12 : 1) : Math.max(duree - an + 1 > 0 ? vnc / (duree - an + 1) : vnc, (vnc * coef) / duree) * (an === 1 ? mois / 12 : 1));
    vnc -= d; out.push({ an, dotation: d, cumul: valeur - vnc, vnc: Math.abs(vnc) < 0.005 ? 0 : vnc });
  }
  return out;
}

// ── semestre ──
/** ues : [{ nom, ects, mats: [{ coef, notes: [{ n, c }] }] }]. Compensation entre UE, avec une note plancher. */
export function semestre(ues, { compense = true, plancher = 0 } = {}) {
  const M = (l) => { const t = l.filter((x) => x.v !== null && x.c > 0); const c = t.reduce((s, x) => s + x.c, 0); return c ? t.reduce((s, x) => s + x.v * x.c, 0) / c : null; };
  const us = ues.map((u) => { const mats = u.mats.map((m) => M(m.notes.map((x) => ({ v: x.n, c: x.c })))); return { mats, moy: M(u.mats.map((m, i) => ({ v: mats[i], c: m.coef }))) }; });
  const moy = M(us.map((u, i) => ({ v: u.moy, c: ues[i].ects })));
  const basse = us.some((u) => u.moy !== null && u.moy < plancher);
  const valide = moy !== null && moy >= 10 && !basse;
  us.forEach((u) => { u.acquis = u.moy !== null && u.moy >= 10; u.compense = !u.acquis && u.moy !== null && compense && valide; });
  return { us, moy, ects: us.reduce((s, u, i) => s + (u.acquis || u.compense ? ues[i].ects : 0), 0), total: ues.reduce((s, u) => s + u.ects, 0), valide: compense ? valide : us.length > 0 && us.every((u) => u.acquis), basse };
}

/** Découpe un mot savant : [[morceau, sens]]. */
export function decouper(mot, { PREFIXES, RACINES, SUFFIXES }) {
  let w = mot.toLowerCase().trim();
  const pre = []; const fin = [];
  const suf = Object.keys(SUFFIXES).sort((a, b) => b.length - a.length).find((s) => w.length > s.length && w.endsWith(s));
  if (suf) { fin.push([`-${suf}`, SUFFIXES[suf]]); w = w.slice(0, -suf.length); }
  const milieu = [];
  let garde = 0;
  while (w && garde++ < 8) {
    const r = Object.keys(RACINES).sort((a, b) => b.length - a.length).find((x) => w.startsWith(x) && RACINES[x]);
    const p = Object.keys(PREFIXES).sort((a, b) => b.length - a.length).find((x) => w.startsWith(x) && (w.length > x.length || suf));
    if (r && (!p || r.length >= p.length)) { milieu.push([r, RACINES[r]]); w = w.slice(r.length); } else if (p) { (milieu.length ? milieu : pre).push([`${p}-`, PREFIXES[p]]); w = w.slice(p.length); } else w = w.slice(1);
    w = w.replace(/^[o]/, '');
  }
  return [...pre, ...milieu, ...fin];
}
