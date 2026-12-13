// Les calculs du deuxième lot d'outils, sans affichage (testés à part).
const fr = (v, c = 4) => Number(Number(v).toPrecision(c)).toLocaleString('fr-FR');

// ═══ Proportionnalité et pourcentages ═══
/** La quatrième proportionnelle : a → b, c → ? */
export const quatrieme = (a, b, c) => (b * c) / a;
/** Le coefficient multiplicateur d'une évolution de t %. */
export const coef = (t) => 1 + t / 100;
/** Le taux global de plusieurs évolutions successives (en %). */
export const global = (taux) => (taux.reduce((k, t) => k * coef(t), 1) - 1) * 100;
/** Le taux qui annule une évolution de t %. */
export const reciproque = (t) => (1 / coef(t) - 1) * 100;

// ═══ Pythagore et Thalès ═══
export const hypotenuse = (a, b) => Math.hypot(a, b);
export const cote = (c, a) => (c > a ? Math.sqrt(c * c - a * a) : NaN);
/** Le triangle est-il rectangle ? On compare le plus grand côté au carré avec la somme des deux autres. */
export function rectangle(a, b, c) {
  const [x, y, z] = [a, b, c].sort((p, q) => p - q);
  return { rect: Math.abs(z * z - (x * x + y * y)) < 1e-9 * Math.max(1, z * z), grand: z * z, somme: x * x + y * y };
}

// ═══ Calcul littéral : (ax + b)(cx + d) ═══
const sg = (v) => (v < 0 ? `- ${-v}` : `+ ${v}`);
const mono = (k, x, premier = false) => { if (!k) return ''; const a = Math.abs(k); const s = k < 0 ? (premier ? '-' : '- ') : premier ? '' : '+ '; return `${s}${a === 1 && x ? '' : a}${x}`; };
/** Écrit px² + qx + r proprement. */
export const trinome = (p, q, r) => [mono(p, 'x^2', true), mono(q, 'x', !p), r ? (p || q ? sg(r) : `${r}`) : ''].filter(Boolean).join(' ').trim() || '0';
export function developper(a, b, c, d) {
  const kx = (k) => { const t = `${k === 1 ? '' : k === -1 ? '-' : k}x`; return k < 0 ? `(${t})` : t; };
  const kn = (k) => (k < 0 ? `(${k})` : `${k}`);
  const etapes = [
    `$(${trinome(0, a, b)})(${trinome(0, c, d)})$`,
    `$= ${kx(a)} \\times ${kx(c)} + ${kx(a)} \\times ${kn(d)} + ${kn(b)} \\times ${kx(c)} + ${kn(b)} \\times ${kn(d)}$`,
    `$= ${trinome(a * c, 0, 0)} ${mono(a * d, 'x') || '+ 0'} ${mono(b * c, 'x') || '+ 0'} ${b * d ? sg(b * d) : '+ 0'}$`,
    `On regroupe les termes en $x$ : $${trinome(a * c, a * d + b * c, b * d)}$`,
  ];
  return { p: a * c, q: a * d + b * c, r: b * d, etapes };
}
/** Reconnaît une identité remarquable dans px² + qx + r (coefficients entiers). */
export function factoriser(p, q, r) {
  const ra = Math.sqrt(p); const rc = Math.sqrt(Math.abs(r));
  if (p > 0 && Number.isInteger(ra) && Number.isInteger(rc)) {
    if (r > 0 && Math.abs(q) === 2 * ra * rc) return { forme: `(${trinome(0, ra, q > 0 ? rc : -rc)})^2`, regle: q > 0 ? '$a^2 + 2ab + b^2 = (a + b)^2$' : '$a^2 - 2ab + b^2 = (a - b)^2$' };
    if (r < 0 && q === 0) return { forme: `(${trinome(0, ra, -rc)})(${trinome(0, ra, rc)})`, regle: '$a^2 - b^2 = (a - b)(a + b)$' };
  }
  // facteur commun
  const g = [p, q, r].filter(Boolean).reduce((x, y) => { x = Math.abs(x); y = Math.abs(y); while (y) [x, y] = [y, x % y]; return x; });
  if (!r && p && q) return { forme: `x(${trinome(0, p, q)})`, regle: 'On met $x$ en facteur.' };
  if (g > 1) return { forme: `${g}(${trinome(p / g, q / g, r / g)})`, regle: `On met ${g} en facteur.` };
  return null;
}

// ═══ Dosage par titrage : acide HA (pKa) dosé par la soude ═══
/** pH après ajout de Vb mL de soude Cb à Va mL d'acide Ca de pKa donné (acide fort : pKa = -10). Bilan des charges résolu par dichotomie. */
export function phTitrage(Ca, Va, Cb, Vb, pKa) {
  const V = (Va + Vb) / 1000;
  const Ct = (Ca * Va) / 1000 / V; const Na = (Cb * Vb) / 1000 / V; const Ka = 10 ** -pKa;
  const f = (pH) => { const hh = 10 ** -pH; return hh + Na - 1e-14 / hh - (Ct * Ka) / (Ka + hh); };
  let a = 0; let b = 14;
  for (let i = 0; i < 80; i++) { const m = (a + b) / 2; if (f(m) > 0) a = m; else b = m; }
  return (a + b) / 2;
}
export const volumeEquivalence = (Ca, Va, Cb) => (Ca * Va) / Cb;

// ═══ Tableau d'avancement ═══
/** reactifs/produits : [[coef, n0], …]. Renvoie xmax, le réactif limitant (indice) et l'état final. */
export function avancement(reactifs, produits) {
  const lim = reactifs.map(([a, n]) => n / a);
  const xmax = Math.min(...lim);
  return { xmax, limitants: lim.map((v, i) => (Math.abs(v - xmax) < 1e-12 ? i : -1)).filter((i) => i >= 0), finR: reactifs.map(([a, n]) => n - a * xmax), finP: produits.map(([a, n]) => n + a * xmax) };
}

// ═══ Circuit RC ═══
export const charge = (E, tau, t) => E * (1 - Math.exp(-t / tau));
export const decharge = (E, tau, t) => E * Math.exp(-t / tau);

// ═══ Nombres complexes ═══
export const module = (a, b) => Math.hypot(a, b);
export const argument = (a, b) => Math.atan2(b, a);
export function operer([a, b], [c, d], op) {
  if (op === '+') return [a + c, b + d];
  if (op === '−') return [a - c, b - d];
  if (op === '×') return [a * c - b * d, a * d + b * c];
  const m = c * c + d * d;
  return m ? [(a * c + b * d) / m, (b * c - a * d) / m] : [NaN, NaN];
}
/** a + ib écrit joliment. */
export function ecrireZ(a, b) {
  if (!Number.isFinite(a) || !Number.isFinite(b)) return 'non défini';
  const r = (v) => fr(Math.abs(v) < 1e-12 ? 0 : v);
  if (Math.abs(b) < 1e-12) return r(a);
  const im = `${Math.abs(b) === 1 ? '' : r(Math.abs(b))}i`;
  if (Math.abs(a) < 1e-12) return `${b < 0 ? '-' : ''}${im}`;
  return `${r(a)} ${b < 0 ? '-' : '+'} ${im}`;
}
/** L'argument en fraction de π quand c'est une valeur remarquable. */
export function enPi(t) {
  for (const d of [1, 2, 3, 4, 6]) { const n = Math.round((t / Math.PI) * d); if (Math.abs(t - (n * Math.PI) / d) < 1e-9) { if (!n) return '0'; const g = ((x, y) => { while (y) [x, y] = [y, x % y]; return x; })(Math.abs(n), d); const nn = n / g; const dd = d / g; return `${nn === 1 ? '' : nn === -1 ? '-' : nn}\\pi${dd === 1 ? '' : `/${dd}`}`; } }
  return `${fr(t, 3)} \\text{ rad}`;
}

// ═══ Géométrie dans l'espace ═══
export const distance = (A, B) => Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2]);
export const milieu = (A, B) => A.map((v, i) => (v + B[i]) / 2);
export const vecteur = (A, B) => B.map((v, i) => v - A[i]);
export const scalaire = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];

// ═══ Radiochronologie ═══
export const ISOTOPES = {
  c14: { nom: 'Carbone 14', pere: '¹⁴C', fils: '¹⁴N', demi: 5730, unite: 'ans', pour: 'Restes vivants de moins de 50 000 ans' },
  kar: { nom: 'Potassium-Argon', pere: '⁴⁰K', fils: '⁴⁰Ar', demi: 1.25e9, unite: 'ans', pour: 'Roches volcaniques' },
  rbsr: { nom: 'Rubidium-Strontium', pere: '⁸⁷Rb', fils: '⁸⁷Sr', demi: 4.88e10, unite: 'ans', pour: 'Roches magmatiques très anciennes' },
  upb: { nom: 'Uranium-Plomb', pere: '²³⁸U', fils: '²⁰⁶Pb', demi: 4.47e9, unite: 'ans', pour: 'Zircons, âge de la Terre' },
};
/** Fraction restante après t. */
export const restant = (demi, t) => Math.exp((-Math.LN2 / demi) * t);
/** Âge à partir de la fraction restante. */
export const ageFraction = (demi, f) => (-demi / Math.LN2) * Math.log(f);
/** Âge à partir du rapport fils/père (tout le fils vient de la désintégration). */
export const ageRapport = (demi, r) => (demi / Math.LN2) * Math.log(1 + r);

// ═══ Enzymes ═══
export const ENZYMES = { amylase: { nom: 'Amylase salivaire', pH: 6.8, T: 37 }, pepsine: { nom: 'Pepsine (estomac)', pH: 2, T: 37 }, trypsine: { nom: 'Trypsine (intestin)', pH: 8, T: 37 }, taq: { nom: 'Taq polymérase (bactérie des sources chaudes)', pH: 8.5, T: 72 } };
export const michaelis = (Vmax, Km, S, I = 0, Ki = 1) => (Vmax * S) / (Km * (1 + I / Ki) + S);
/** Activité relative (0 à 1) selon le pH et la température : une cloche, et la dénaturation au-delà de l'optimum. */
export function activite(e, pH, T) {
  const fpH = Math.exp(-((pH - e.pH) ** 2) / 2);
  const fT = T <= e.T ? Math.exp(-((T - e.T) ** 2) / (2 * 14 ** 2)) : Math.exp(-((T - e.T) ** 2) / (2 * 5 ** 2));
  return fpH * fT;
}

// ═══ Régression linéaire ═══
export function lirePoints(txt) {
  return String(txt).split(/\n+/).map((l) => l.trim().replace(/,(?=\d)/g, '.').split(/[\s;\t]+/).map(Number)).filter((p) => p.length >= 2 && p.every(Number.isFinite)).map(([x, y]) => [x, y]);
}
export function regression(P) {
  const n = P.length;
  if (n < 2) return null;
  const mx = P.reduce((s, [x]) => s + x, 0) / n; const my = P.reduce((s, [, y]) => s + y, 0) / n;
  const sxy = P.reduce((s, [x, y]) => s + (x - mx) * (y - my), 0); const sxx = P.reduce((s, [x]) => s + (x - mx) ** 2, 0); const syy = P.reduce((s, [, y]) => s + (y - my) ** 2, 0);
  if (!sxx) return null;
  const a = sxy / sxx; const b = my - a * mx;
  return { a, b, r: syy ? sxy / Math.sqrt(sxx * syy) : 1, mx, my, n };
}

// ═══ Gantt ═══
/** taches : [{ nom, duree (jours), apres: [indices] }]. Calcule début et fin au plus tôt, et le chemin critique. */
export function planifier(taches) {
  const debut = []; const fin = [];
  const calc = (i, pile = new Set()) => {
    if (fin[i] !== undefined) return fin[i];
    if (pile.has(i)) throw new Error('Les tâches dépendent les unes des autres en boucle.');
    pile.add(i);
    debut[i] = Math.max(0, ...(taches[i].apres || []).filter((j) => taches[j]).map((j) => calc(j, pile)));
    fin[i] = debut[i] + Math.max(0, taches[i].duree);
    pile.delete(i);
    return fin[i];
  };
  taches.forEach((_, i) => calc(i));
  const total = Math.max(0, ...fin);
  // au plus tard, en remontant
  const tard = taches.map(() => total);
  for (let k = 0; k < taches.length; k++) taches.forEach((t, i) => { for (const j of t.apres || []) if (taches[j]) tard[j] = Math.min(tard[j], tard[i] - t.duree); });
  return { debut, fin, total, critique: taches.map((t, i) => Math.abs(tard[i] - fin[i]) < 1e-9) };
}

// ═══ Planificateur de révisions ═══
const JOUR = 864e5;
const cle = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
/**
 * Répartit les chapitres jusqu'à l'examen : chaque chapitre est appris, puis revu à J+2, J+6 et J+14 (si le temps le permet).
 * chapitres : [{ nom, matiere, poids (1 à 3) }]. Renvoie { jours: [{ date, items: [{ nom, matiere, type }] }], charge }.
 */
export function planRevisions(chapitres, { depuis, examen, parJour = 3, repos = [] }) {
  const d0 = new Date(`${depuis}T12:00`); const d1 = new Date(`${examen}T12:00`);
  const n = Math.round((d1 - d0) / JOUR);
  if (!(n > 0)) return { jours: [], charge: 0, erreur: 'La date de l’examen doit être après aujourd’hui.' };
  const jours = Array.from({ length: n }, (_, i) => { const d = new Date(d0.getTime() + i * JOUR); return { date: cle(d), libre: !repos.includes(d.getDay()), items: [] }; });
  const libres = jours.filter((j) => j.libre);
  if (!libres.length) return { jours, charge: 0, erreur: 'Il faut au moins un jour de travail.' };
  // les chapitres les plus lourds d'abord, étalés sur la première moitié du temps disponible
  const L = [...chapitres].filter((c) => c.nom).sort((a, b) => (b.poids || 1) - (a.poids || 1));
  const fenetre = Math.max(1, Math.ceil(libres.length * 0.6));
  const place = (i0, item) => { for (let i = i0; i < jours.length; i++) { const j = jours[i]; if (j.libre && j.items.length < parJour) { j.items.push(item); return i; } } return -1; };
  L.forEach((c, k) => {
    const cible = jours.indexOf(libres[Math.min(libres.length - 1, Math.floor((k * fenetre) / Math.max(1, L.length)))]);
    const i = place(cible, { nom: c.nom, matiere: c.matiere, type: 'apprendre' });
    if (i < 0) return;
    for (const r of [2, 6, 14]) if (i + r < jours.length) place(i + r, { nom: c.nom, matiere: c.matiere, type: 'revoir' });
  });
  // les deux derniers jours : tout survoler
  for (const j of jours.slice(-2)) if (j.libre && j.items.length < parJour) j.items.push({ nom: 'Survol de tout + fiches', matiere: '', type: 'bilan' });
  const pleins = jours.filter((j) => j.items.length).length;
  return { jours, charge: pleins ? jours.reduce((s, j) => s + j.items.length, 0) / pleins : 0 };
}
export { fr };
