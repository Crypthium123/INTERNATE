// Les calculs du troisième lot d'outils, sans affichage (testés à part).
const RAD = Math.PI / 180;

// ═══ Probabilités : expériences aléatoires ═══
/** Loi théorique de la somme de deux dés : tableau des probabilités de 2 à 12. */
export const deuxDes = () => Array.from({ length: 11 }, (_, i) => (6 - Math.abs(i + 2 - 7)) / 36);
/** Un tirage : 'piece' → 0/1, 'de' → 1..6, 'deux' → 2..12, 'urne' (r rouges sur n) → 1 si rouge. */
export function tirer(type, rng = Math.random, urne = [3, 5]) {
  const d = () => 1 + Math.floor(rng() * 6);
  if (type === 'piece') return rng() < 0.5 ? 1 : 0;
  if (type === 'de') return d();
  if (type === 'deux') return d() + d();
  return rng() < urne[0] / urne[1] ? 1 : 0;
}

// ═══ Énergie électrique ═══
export const APPAREILS = [
  { nom: 'Box Internet', P: 10, h: 24 }, { nom: 'Réfrigérateur', P: 40, h: 24 }, { nom: 'Ordinateur portable', P: 50, h: 4 },
  { nom: 'Télévision', P: 100, h: 3 }, { nom: 'Console de jeu', P: 150, h: 2 }, { nom: 'Lampe LED', P: 8, h: 5 },
  { nom: 'Lave-linge', P: 2000, h: 0.5 }, { nom: 'Four', P: 2500, h: 0.3 }, { nom: 'Radiateur électrique', P: 1500, h: 6 },
  { nom: 'Sèche-cheveux', P: 1800, h: 0.1 }, { nom: 'Chargeur de téléphone', P: 5, h: 3 }, { nom: 'Bouilloire', P: 2200, h: 0.1 },
];
/** Énergie consommée par jour (kWh) et par an. */
export const kWhJour = (P, h) => (P * h) / 1000;

// ═══ Trigonométrie du triangle rectangle ═══
/** Connaît un angle aigu (degrés) et un côté ('hyp', 'adj' ou 'opp') : renvoie les trois côtés. */
export function triangle(angle, cote, val) {
  const a = angle * RAD;
  const hyp = cote === 'hyp' ? val : cote === 'adj' ? val / Math.cos(a) : val / Math.sin(a);
  return { hyp, adj: hyp * Math.cos(a), opp: hyp * Math.sin(a) };
}

// ═══ Réfraction ═══
export const MILIEUX = { air: ['Air', 1], eau: ['Eau', 1.33], verre: ['Verre', 1.5], plexi: ['Plexiglas', 1.49], diamant: ['Diamant', 2.42], huile: ['Huile', 1.47] };
/** Angle réfracté (degrés), ou null en cas de réflexion totale. */
export function snell(n1, n2, i) {
  const s = (n1 * Math.sin(i * RAD)) / n2;
  return Math.abs(s) > 1 ? null : Math.asin(s) / RAD;
}
export const angleLimite = (n1, n2) => (n1 > n2 ? Math.asin(n2 / n1) / RAD : null);

// ═══ Plan incliné ═══
export function planIncline(m, alpha, mu, g = 9.81) {
  const a = alpha * RAD;
  const P = m * g; const Px = P * Math.sin(a); const Py = P * Math.cos(a);
  const glisse = Math.tan(a) > mu;
  const f = glisse ? mu * Py : Px;
  return { P, Px, Py, R: Py, f, glisse, acc: glisse ? g * (Math.sin(a) - mu * Math.cos(a)) : 0 };
}

// ═══ Beer-Lambert et couleurs ═══
/** Couleur (r, g, b de 0 à 255) d'une lumière de longueur d'onde λ (nm), entre 380 et 780. */
export function couleurLambda(l) {
  let r = 0; let g = 0; let b = 0;
  if (l < 440) { r = (440 - l) / 60; b = 1; } else if (l < 490) { g = (l - 440) / 50; b = 1; } else if (l < 510) { g = 1; b = (510 - l) / 20; } else if (l < 580) { r = (l - 510) / 70; g = 1; } else if (l < 645) { r = 1; g = (645 - l) / 65; } else r = 1;
  const k = l < 420 ? 0.3 + (0.7 * (l - 380)) / 40 : l > 700 ? 0.3 + (0.7 * (780 - l)) / 80 : 1;
  return [r, g, b].map((v) => Math.round(255 * Math.max(0, Math.min(1, v * k))));
}
/** La couleur perçue d'une solution qui absorbe autour de λ : la couleur complémentaire. */
export const complementaire = ([r, g, b]) => [255 - r, 255 - g, 255 - b];
export const absorbance = (eps, l, c) => eps * l * c;

// ═══ Incertitudes ═══
export function lireMesures(t) { return String(t).split(/[\s;]+/).map((x) => Number(x.replace(',', '.'))).filter(Number.isFinite); }
export function mesures(L) {
  const n = L.length;
  if (n < 2) return null;
  const m = L.reduce((s, x) => s + x, 0) / n;
  const s = Math.sqrt(L.reduce((a, x) => a + (x - m) ** 2, 0) / (n - 1));
  return { n, m, s, u: s / Math.sqrt(n) };
}
/** Arrondit u à 2 chiffres significatifs et m au même rang. */
export function ecrire(m, u) {
  if (!(u > 0)) return { m: String(m), u: '0', dec: 0 };
  const e = Math.floor(Math.log10(u)) - 1;
  const dec = Math.max(0, -e);
  const r = (x) => (Math.round(x / 10 ** e) * 10 ** e).toFixed(dec);
  return { m: r(m), u: r(u), dec };
}
export const zscore = (m, ref, u) => Math.abs(m - ref) / u;

// ═══ Méthode d'Euler ═══
export const EDO = {
  croissance: { nom: "y' = 0,5 y (croissance)", f: (t, y) => 0.5 * y, exacte: (t, y0) => y0 * Math.exp(0.5 * t), y0: 1, tf: 5 },
  refroid: { nom: "y' = −0,3 (y − 20) (refroidissement)", f: (t, y) => -0.3 * (y - 20), exacte: (t, y0) => 20 + (y0 - 20) * Math.exp(-0.3 * t), y0: 90, tf: 15 },
  logistique: { nom: "y' = y (1 − y/10) (logistique)", f: (t, y) => y * (1 - y / 10), exacte: (t, y0) => 10 / (1 + ((10 - y0) / y0) * Math.exp(-t)), y0: 0.5, tf: 10 },
  chute: { nom: "v' = 9,81 − 0,5 v (chute avec frottement)", f: (t, v) => 9.81 - 0.5 * v, exacte: (t, v0) => 19.62 + (v0 - 19.62) * Math.exp(-0.5 * t), y0: 0, tf: 10 },
};
export function euler(f, y0, tf, h) {
  const P = [[0, y0]];
  let t = 0; let y = y0;
  const n = Math.max(1, Math.round(tf / h));
  for (let k = 0; k < n; k++) { y += h * f(t, y); t += h; P.push([t, y]); }
  return P;
}

// ═══ Génétique des populations ═══
export const hardy = (p) => ({ AA: p * p, Aa: 2 * p * (1 - p), aa: (1 - p) ** 2 });
/** Dérive génétique : N individus diploïdes, fréquence de départ p0, avec sélection s contre aa. */
export function derive(N, p0, gen, rng = Math.random, s = 0) {
  const P = [p0];
  let p = p0;
  for (let g = 0; g < gen; g++) {
    if (p > 0 && p < 1 && s) { const w = 1 - s * (1 - p) ** 2; p = (p * p + p * (1 - p)) / w; }
    let k = 0;
    for (let i = 0; i < 2 * N; i++) if (rng() < p) k++;
    p = k / (2 * N);
    P.push(p);
  }
  return P;
}

// ═══ Graphes ═══
export const VILLES = {
  noeuds: { A: [0.1, 0.5], B: [0.3, 0.18], C: [0.33, 0.78], D: [0.55, 0.42], E: [0.62, 0.12], F: [0.7, 0.8], G: [0.9, 0.45] },
  aretes: [['A', 'B', 4], ['A', 'C', 3], ['B', 'D', 5], ['C', 'D', 2], ['B', 'E', 7], ['D', 'E', 3], ['D', 'F', 4], ['C', 'F', 8], ['E', 'G', 4], ['F', 'G', 3], ['D', 'G', 6]],
};
export function voisins(g) {
  const v = Object.fromEntries(Object.keys(g.noeuds).map((k) => [k, []]));
  for (const [a, b, w] of g.aretes) { v[a].push([b, w]); v[b].push([a, w]); }
  for (const k in v) v[k].sort((x, y) => x[0].localeCompare(y[0]));
  return v;
}
export function largeur(g, s) { const v = voisins(g); const vu = new Set([s]); const ordre = []; const file = [s]; while (file.length) { const x = file.shift(); ordre.push(x); for (const [y] of v[x]) if (!vu.has(y)) { vu.add(y); file.push(y); } } return ordre; }
export function profondeur(g, s) { const v = voisins(g); const vu = new Set(); const ordre = []; const go = (x) => { vu.add(x); ordre.push(x); for (const [y] of v[x]) if (!vu.has(y)) go(y); }; go(s); return ordre; }
export function dijkstra(g, s) {
  const v = voisins(g); const dist = Object.fromEntries(Object.keys(g.noeuds).map((k) => [k, Infinity])); const prec = {}; const fait = new Set(); const ordre = [];
  dist[s] = 0;
  while (fait.size < Object.keys(dist).length) {
    const x = Object.keys(dist).filter((k) => !fait.has(k)).sort((a, b) => dist[a] - dist[b] || a.localeCompare(b))[0];
    if (dist[x] === Infinity) break;
    fait.add(x); ordre.push(x);
    for (const [y, w] of v[x]) if (dist[x] + w < dist[y]) { dist[y] = dist[x] + w; prec[y] = x; }
  }
  return { dist, prec, ordre };
}
export function chemin(prec, s, t) { const c = [t]; while (c[0] !== s && prec[c[0]]) c.unshift(prec[c[0]]); return c[0] === s ? c : []; }

// ═══ Indices et taux ═══
export const indice = (v, v0) => (100 * v) / v0;
export const taux = (vd, va) => ((va - vd) / vd) * 100;
export const tcam = (vd, va, n) => ((va / vd) ** (1 / n) - 1) * 100;
/** Valeur réelle : ce que vaut une somme nominale une fois l'inflation retirée (en %). */
export const reel = (tNominal, inflation) => ((1 + tNominal / 100) / (1 + inflation / 100) - 1) * 100;

// ═══ Climat : bilan radiatif à une couche ═══
const SIGMA = 5.67e-8;
/** Température de surface (K) : constante solaire S, albédo, effet de serre ε (0 à 1), CO₂ (ppm). */
export function climat(S = 1361, albedo = 0.3, eps = 0.78, co2 = 280) {
  const Te = ((S * (1 - albedo)) / (4 * SIGMA)) ** 0.25;
  const base = Te * (2 / (2 - eps)) ** 0.25;
  const forcage = 5.35 * Math.log(co2 / 280);
  return { Te, Ts: base + 0.8 * forcage, forcage };
}
