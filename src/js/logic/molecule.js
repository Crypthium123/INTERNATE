// D'une écriture courte (SMILES simple) à une molécule en 3D : on cherche la forme qui respecte les longueurs et les angles.
const VAL = { C: 4, N: 3, O: 2, S: 2, P: 3, B: 3, F: 1, Cl: 1, Br: 1, I: 1, H: 1 };
const RAYON = { H: 0.31, C: 0.76, N: 0.71, O: 0.66, F: 0.57, P: 1.07, S: 1.05, Cl: 1.02, Br: 1.2, I: 1.39, B: 0.84 };
export function lireSmiles(src) {
  const at = [];
  const li = [];
  const pile = [];
  const anneaux = {};
  let av = -1;
  let ordre = 0;
  const lier = (a, b, o) => li.push([a, b, o || 1]);
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (c === '(') pile.push(av);
    else if (c === ')') { if (!pile.length) throw new Error('Parenthèse en trop'); av = pile.pop(); } else if ('-=#'.includes(c)) ordre = { '-': 1, '=': 2, '#': 3 }[c];
    else if (/\d/.test(c)) {
      if (av < 0) throw new Error('Chiffre mal placé');
      if (anneaux[c]) { if (anneaux[c][0] === av) throw new Error('Un cycle est mal fermé'); lier(anneaux[c][0], av, ordre || anneaux[c][1]); delete anneaux[c]; } else anneaux[c] = [av, ordre];
      ordre = 0;
    } else if (/[A-Z]/.test(c)) {
      let e = c;
      if ((c === 'C' && src[i + 1] === 'l') || (c === 'B' && src[i + 1] === 'r')) e += src[++i];
      if (!VAL[e]) throw new Error(`Je ne connais pas « ${e} »`);
      at.push({ e });
      if (av >= 0) lier(av, at.length - 1, ordre);
      av = at.length - 1;
      ordre = 0;
    } else if (!/\s/.test(c)) throw new Error(`« ${c} » n’est pas compris ici`);
  }
  if (!at.length) throw new Error('Écris au moins un atome');
  if (Object.keys(anneaux).length) throw new Error('Un cycle n’est pas refermé');
  if (pile.length) throw new Error('Il manque une parenthèse fermante');
  const lourds = at.length;
  for (let i = 0; i < lourds; i++) {
    const a = at[i];
    const somme = li.reduce((s, [x, y, o]) => s + (x === i || y === i ? o : 0), 0);
    let v = VAL[a.e];
    if (a.e === 'S' && somme > 2) v = somme <= 4 ? 4 : 6;
    if (a.e === 'P' && somme > 3) v = 5;
    if (somme > v) throw new Error(`Trop de liaisons sur un atome ${a.e}`);
    for (let k = somme; k < v; k++) { at.push({ e: 'H' }); lier(i, at.length - 1, 1); }
  }
  if (at.length > 60) throw new Error('Molécule trop grosse (60 atomes au plus)');
  return { at, li };
}
export const voisins = ({ at, li }) => { const v = at.map(() => []); for (const [a, b, o] of li) { v[a].push([b, o]); v[b].push([a, o]); } return v; };
function steric(m, v, i) {
  const t = v[i].some(([, o]) => o === 3);
  const d = v[i].filter(([, o]) => o === 2).length;
  const e = m.at[i].e;
  if (e === 'S' && d === 2) return v[i].length === 4 ? 4 : 3;
  if (t || d >= 2) return 2;
  if (d) return v[i].length === 4 ? 4 : 3;
  if (e === 'B') return 3;
  if ((e === 'N' || e === 'O') && v[i].length > 1 && v[i].some(([j]) => m.at[j].e === 'C' && v[j].some(([k, o]) => o === 2 && k !== i))) return 3;
  return 4;
}
/** Plus court chemin de i à j en évitant a et b. */
function detour(v, i, j, a, b) {
  let f = [i];
  const vus = new Set([i, a, b]);
  for (let d = 1; d < 5; d++) { const s = []; for (const x of f) for (const [y] of v[x]) { if (y === j) return d; if (!vus.has(y)) { vus.add(y); s.push(y); } } f = s; }
  return 9;
}
/** Calcule les positions. Change m et le renvoie. */
export function placer(m) {
  const v = voisins(m);
  const n = m.at.length;
  const st = m.at.map((_, i) => steric(m, v, i));
  const L = (a, b, o) => (RAYON[m.at[a].e] + RAYON[m.at[b].e]) * ({ 2: 0.87, 3: 0.79 }[o] || 1);
  const but = new Map();
  const cle = (a, b) => (a < b ? a * 100 + b : b * 100 + a);
  const pose = (a, b, d, k) => { if (a !== b && !but.has(cle(a, b))) but.set(cle(a, b), [a, b, d, k]); };
  const ordreDe = (a, b) => v[a].find(([x]) => x === b)[1];
  for (const [a, b, o] of m.li) pose(a, b, L(a, b, o), 1);
  for (let i = 0; i < n; i++) {
    for (let p = 0; p < v[i].length; p++) {
      for (let q = p + 1; q < v[i].length; q++) {
        const a = v[i][p][0];
        const b = v[i][q][0];
        const e = m.at[i].e;
        let ang = { 2: 180, 3: 120, 4: 109.5 }[st[i]];
        if (st[i] === 4) ang = { N: 107, O: 104.5, S: 97 }[e] || 109.5;
        if (st[i] === 3 && detour(v, a, b, i, -1) === 3) ang = 108; // cycle à cinq
        else if (st[i] === 3 && v[i].length === 3) { const autre = v[i].find(([x]) => x !== a && x !== b)[0]; if (detour(v, a, autre, i, -1) === 3 || detour(v, b, autre, i, -1) === 3) ang = 126; }
        const A = L(i, a, ordreDe(i, a));
        const B = L(i, b, ordreDe(i, b));
        pose(a, b, Math.sqrt(A * A + B * B - 2 * A * B * Math.cos((ang * Math.PI) / 180)), 0.6);
      }
    }
  }
  // Doubles liaisons et cycles plats : les distances cis et trans sont fixées.
  for (const [a, b, o] of m.li) {
    if (o === 3 || st[a] !== 3 || st[b] !== 3) continue;
    const I = v[a].map((x) => x[0]).filter((x) => x !== b);
    const J = v[b].map((x) => x[0]).filter((x) => x !== a);
    if (!I.length || !J.length || I.length > 2 || J.length > 2) continue;
    let cis = null;
    for (const i of I) for (const j of J) if (!cis && i !== j && detour(v, i, j, a, b) <= 3) cis = [i, j];
    if (!cis && o !== 2 && !(m.at[a].e === 'N' || m.at[b].e === 'N' || m.at[a].e === 'O' || m.at[b].e === 'O' || m.at[a].e === 'C')) continue;
    if (!cis) { const lourd = (l) => l.find((x) => m.at[x].e !== 'H') ?? l[0]; const i = lourd(I); const j = lourd(J); cis = [I.find((x) => x !== i) ?? -1, j]; }
    for (const i of I) {
      for (const j of J) {
        if (i === j) continue;
        const enCis = cis[0] === -1 ? j !== cis[1] : (i === cis[0]) === (j === cis[1]);
        const l = L(a, b, o);
        const p = L(a, i, ordreDe(a, i));
        const q = L(b, j, ordreDe(b, j));
        pose(i, j, Math.hypot(l + (p + q) * 0.5, (enCis ? p - q : p + q) * 0.866), 0.35);
      }
    }
  }
  const ressorts = [...but.values()];
  let g = 12345;
  const al = () => { g = (g * 16807) % 2147483647; return g / 2147483647 - 0.5; };
  let mieux = null;
  for (let essai = 0; essai < (n > 30 ? 8 : 14); essai++) {
    const p = Array.from({ length: n }, () => [al() * 5, al() * 5, al() * 5]);
    let en = 0;
    for (let t = 0; t < 700; t++) {
      const f = p.map(() => [0, 0, 0]);
      en = 0;
      const tirer = (a, b, d0, k, seul) => {
        const x = p[b][0] - p[a][0];
        const y = p[b][1] - p[a][1];
        const z = p[b][2] - p[a][2];
        const d = Math.hypot(x, y, z) || 0.01;
        if (seul && d > d0) return;
        const u = d - d0;
        const w = (k * u) / d;
        en += k * u * u;
        f[a][0] += w * x; f[a][1] += w * y; f[a][2] += w * z;
        f[b][0] -= w * x; f[b][1] -= w * y; f[b][2] -= w * z;
      };
      for (const [a, b, d, k] of ressorts) tirer(a, b, d, k);
      for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) if (!but.has(cle(a, b))) tirer(a, b, m.at[a].e === 'H' || m.at[b].e === 'H' ? 2.4 : 2.9, t < 150 ? 0.01 : 0.06, true);
      for (let a = 0; a < n; a++) for (let c = 0; c < 3; c++) p[a][c] += Math.max(-0.3, Math.min(0.3, f[a][c] * 0.3));
    }
    if (!mieux || en < mieux.en) mieux = { en, p };
  }
  const c = [0, 1, 2].map((k) => mieux.p.reduce((s, q) => s + q[k], 0) / n);
  m.at.forEach((a, i) => { a.p = mieux.p[i].map((x, k) => x - c[k]); });
  m.energie = mieux.en;
  return m;
}
export function brute(m) {
  const n = {};
  for (const a of m.at) n[a.e] = (n[a.e] || 0) + 1;
  return ['C', 'H', ...Object.keys(n).filter((e) => e !== 'C' && e !== 'H').sort()].filter((e) => n[e]).map((e) => `${e}${n[e] > 1 ? n[e] : ''}`).join('');
}
export function angle(m, a, o, b) {
  const u = m.at[a].p.map((x, k) => x - m.at[o].p[k]);
  const w = m.at[b].p.map((x, k) => x - m.at[o].p[k]);
  return (Math.acos(Math.max(-1, Math.min(1, (u[0] * w[0] + u[1] * w[1] + u[2] * w[2]) / Math.hypot(...u) / Math.hypot(...w)))) * 180) / Math.PI;
}
export const distance = (m, a, b) => Math.hypot(...m.at[a].p.map((x, k) => x - m.at[b].p[k]));
export function familles(m) {
  const v = voisins(m);
  const f = new Set();
  const E = (j) => m.at[j].e;
  m.at.forEach((a, i) => {
    if (a.e !== 'C') return;
    const dO = v[i].some(([j, o]) => E(j) === 'O' && o === 2);
    const os = v[i].filter(([j, o]) => E(j) === 'O' && o === 1);
    const oh = os.some(([j]) => v[j].some(([k]) => E(k) === 'H'));
    const N = v[i].some(([j, o]) => E(j) === 'N' && o === 1);
    if (dO && oh) f.add('acide carboxylique');
    else if (dO && os.length) f.add('ester');
    else if (dO && N) f.add('amide');
    else if (dO && v[i].some(([j]) => E(j) === 'H')) f.add('aldéhyde');
    else if (dO && v[i].filter(([j]) => E(j) === 'C').length === 2) f.add('cétone');
    else if (oh && !v[i].some(([j, o]) => o === 2 && E(j) === 'C')) f.add('alcool');
    else if (oh) f.add('phénol ou énol');
    if (N && !dO && v[i].some(([j, o]) => E(j) === 'N' && o === 1 && !v[j].some(([k]) => E(k) === 'C' && v[k].some(([z, q]) => E(z) === 'O' && q === 2)) && !v[i].some(([, q]) => q === 2))) f.add('amine');
    if (v[i].some(([j, o]) => E(j) === 'C' && o === 2) && !aromatique(m, v, i)) f.add('alcène');
    if (aromatique(m, v, i)) f.add('aromatique');
    if (v[i].some(([j, o]) => E(j) === 'C' && o === 3)) f.add('alcyne');
    if (os.some(([j]) => !dO && v[j].filter(([k]) => E(k) === 'C' && !v[k].some(([z, q]) => E(z) === 'O' && q === 2)).length === 2)) f.add('éther');
  });
  if (!f.size && m.at.every((a) => 'CH'.includes(a.e)) && m.at.some((a) => a.e === 'C')) f.add('alcane');
  return [...f];
}
function aromatique(m, v, i) { const d = (x) => v[x].some(([j, o]) => o === 2 && m.at[j].e === 'C') && m.at[x].e === 'C'; const voie = (x, av, n) => (n === 6 ? x === i : d(x) && v[x].some(([j]) => j !== av && (j !== i || n === 5) && voie(j, x, n + 1))); return d(i) && voie(i, -1, 0); }
