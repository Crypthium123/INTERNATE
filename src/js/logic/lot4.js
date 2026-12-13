// Les calculs du quatrième lot d'outils, sans affichage (testés à part).

// ═══ Arbre de probabilités ═══
/** pA = P(A), pBA = P(B | A), pBnA = P(B | non A). */
export function arbre(pA, pBA, pBnA) {
  const AB = pA * pBA; const AnB = pA * (1 - pBA); const nAB = (1 - pA) * pBnA; const nAnB = (1 - pA) * (1 - pBnA);
  const B = AB + nAB;
  return { AB, AnB, nAB, nAnB, B, AsiB: B ? AB / B : NaN, AsinB: 1 - B ? AnB / (1 - B) : NaN };
}

// ═══ Complexité ═══
export const COMPLEXITES = [
  ['O(1)', () => 1, 'Accéder à une case d’un tableau'],
  ['O(log n)', (n) => Math.log2(Math.max(2, n)), 'Recherche dichotomique'],
  ['O(n)', (n) => n, 'Parcourir une liste'],
  ['O(n log n)', (n) => n * Math.log2(Math.max(2, n)), 'Tri fusion, tri rapide'],
  ['O(n²)', (n) => n * n, 'Tri à bulles, deux boucles imbriquées'],
  ['O(2ⁿ)', (n) => 2 ** n, 'Essayer tous les sous-ensembles'],
];
/** Durée (secondes) pour n données à ops opérations par seconde. */
export const duree = (f, n, ops = 1e9) => f(n) / ops;
export function lisible(s) {
  if (!Number.isFinite(s) || s > 3.15e16) return 'plus que l’âge de l’Univers…';
  const U = [[3.15e7, 'an'], [86400, 'jour'], [3600, 'heure'], [60, 'minute'], [1, 'seconde'], [1e-3, 'milliseconde'], [1e-6, 'microseconde'], [1e-9, 'nanoseconde']];
  for (const [k, nom] of U) if (s >= k) { const v = s / k; const r = v >= 100 ? Math.round(v) : Math.round(v * 10) / 10; return `${r.toLocaleString('fr-FR')} ${nom}${r >= 2 && !nom.endsWith('s') ? 's' : ''}`; }
  return 'moins d’une nanoseconde';
}

// ═══ Expressions régulières ═══
export function tester(motif, drapeaux, texte, max = 500) {
  let re;
  try { re = new RegExp(motif, drapeaux.includes('g') ? drapeaux : `${drapeaux}g`); } catch (e) { return { erreur: e.message.replace(/^Invalid regular expression: /, '') }; }
  const res = [];
  if (!motif) return { res };
  let m;
  while ((m = re.exec(texte)) && res.length < max) {
    res.push({ i: m.index, t: m[0], groupes: m.slice(1) });
    if (m[0] === '') re.lastIndex++;
  }
  return { res };
}

// ═══ Modes de scrutin ═══
/** Proportionnelle au plus fort reste (quotient de Hare). */
export function plusFortReste(voix, sieges) {
  const T = voix.reduce((s, v) => s + v, 0); if (!T) return voix.map(() => 0);
  const q = T / sieges; const r = voix.map((v) => Math.floor(v / q));
  let reste = sieges - r.reduce((s, v) => s + v, 0);
  const ordre = voix.map((v, i) => [v / q - r[i], i]).sort((a, b) => b[0] - a[0] || voix[b[1]] - voix[a[1]]);
  for (const [, i] of ordre) { if (reste <= 0) break; r[i]++; reste--; }
  return r;
}
/** Proportionnelle à la plus forte moyenne (méthode de D'Hondt). */
export function dHondt(voix, sieges) {
  const r = voix.map(() => 0);
  for (let k = 0; k < sieges; k++) { let best = -1; let bi = -1; voix.forEach((v, i) => { const m = v / (r[i] + 1); if (m > best) { best = m; bi = i; } }); if (bi < 0 || best <= 0) break; r[bi]++; }
  return r;
}
/** Le vainqueur prend tout. */
export const majoritaire = (voix, sieges) => { const m = Math.max(...voix); const i = voix.indexOf(m); return voix.map((_, k) => (k === i ? sieges : 0)); };
/** Prime majoritaire (comme les municipales) : la moitié des sièges à la liste en tête, le reste à la D'Hondt entre les listes au-dessus du seuil. */
export function prime(voix, sieges, seuil = 5) {
  const T = voix.reduce((s, v) => s + v, 0); const ok = voix.map((v) => (T ? (100 * v) / T >= seuil : false));
  const i = voix.indexOf(Math.max(...voix)); const p = Math.ceil(sieges / 2);
  const reste = dHondt(voix.map((v, k) => (ok[k] ? v : 0)), sieges - p);
  return reste.map((s, k) => s + (k === i ? p : 0));
}
/** Applique un seuil (en %) : les listes en dessous n'ont aucun siège. */
export const avecSeuil = (voix, seuil) => { const T = voix.reduce((s, v) => s + v, 0); return voix.map((v) => (T && (100 * v) / T >= seuil ? v : 0)); };

// ═══ Pyramide des âges (population stable) ═══
/**
 * Population d'équilibre selon la natalité (enfants par femme), la mortalité infantile (pour 1000) et l'espérance de vie.
 * Renvoie 20 tranches de 5 ans : effectifs relatifs (somme 100).
 */
export function pyramide(fecondite, mortInf, esperance) {
  const croissance = Math.log(Math.max(0.3, fecondite / 2.05)) / 28; // taux annuel de la population stable
  const survie = (a) => {
    const enfance = a < 5 ? 1 - (mortInf / 1000) * (1 - a / 5) : 1 - mortInf / 1000;
    const vieux = 1 / (1 + Math.exp((a - esperance) / 6));
    return Math.max(0, enfance * vieux);
  };
  const t = Array.from({ length: 20 }, (_, k) => { let s = 0; for (let a = k * 5; a < k * 5 + 5; a++) s += survie(a + 0.5) * Math.exp(-croissance * (a + 0.5)); return s; });
  const T = t.reduce((s, v) => s + v, 0);
  return t.map((v) => (100 * v) / T);
}
export function indicateurs(P) {
  const moins20 = P.slice(0, 4).reduce((s, v) => s + v, 0); const plus65 = P.slice(13).reduce((s, v) => s + v, 0);
  let c = 0; let med = 0;
  for (let k = 0; k < P.length; k++) { if (c + P[k] >= 50) { med = k * 5 + (5 * (50 - c)) / P[k]; break; } c += P[k]; }
  return { moins20, plus65, mediane: med };
}

// ═══ Dire l'heure ═══
const EN_H = ['twelve', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven'];
const EN_M = { 5: 'five', 10: 'ten', 15: 'a quarter', 20: 'twenty', 25: 'twenty-five', 30: 'half' };
const EN_D = { 0: 'o’clock', 5: 'oh five', 10: 'ten', 15: 'fifteen', 20: 'twenty', 25: 'twenty-five', 30: 'thirty', 35: 'thirty-five', 40: 'forty', 45: 'forty-five', 50: 'fifty', 55: 'fifty-five' };
const ES_H = ['doce', 'una', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once'];
const ES_M = { 5: 'cinco', 10: 'diez', 15: 'cuarto', 20: 'veinte', 25: 'veinticinco', 30: 'media' };
const DE_H = ['zwölf', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf'];
const FR_H = ['minuit', 'une heure', 'deux heures', 'trois heures', 'quatre heures', 'cinq heures', 'six heures', 'sept heures', 'huit heures', 'neuf heures', 'dix heures', 'onze heures', 'midi'];
/** L'heure en toutes lettres (minutes multiples de 5). */
export function direHeure(langue, h, m) {
  m = Math.round(m / 5) * 5 % 60;
  const h12 = h % 12; const suiv = (h + 1) % 12;
  if (langue === 'en') {
    if (m === 0) return { usuel: h === 0 ? 'It’s midnight.' : h === 12 ? 'It’s noon.' : `It’s ${EN_H[h12]} o’clock.`, autre: `It’s ${EN_H[h12]} ${EN_D[0]}.`.replace(' o’clock o’clock', ' o’clock') };
    const usuel = m <= 30 ? `It’s ${EN_M[m]} past ${EN_H[h12]}.` : `It’s ${EN_M[60 - m]} to ${EN_H[suiv]}.`;
    return { usuel, autre: `It’s ${EN_H[h12]} ${EN_D[m]}.` };
  }
  if (langue === 'es') {
    const heure = (k) => (k === 1 ? 'Es la una' : `Son las ${ES_H[k]}`);
    if (m === 0) return { usuel: `${heure(h12)} en punto.`, autre: '' };
    return { usuel: m <= 30 ? `${heure(h12)} y ${ES_M[m]}.` : `${heure(suiv)} menos ${ES_M[60 - m]}.`, autre: '' };
  }
  if (langue === 'de') {
    const H = (k) => DE_H[k];
    const usuel = {
      0: `Es ist ${h12 === 1 ? 'ein' : H(h12)} Uhr.`, 5: `Es ist fünf nach ${H(h12)}.`, 10: `Es ist zehn nach ${H(h12)}.`, 15: `Es ist Viertel nach ${H(h12)}.`, 20: `Es ist zwanzig nach ${H(h12)}.`, 25: `Es ist fünf vor halb ${H(suiv)}.`,
      30: `Es ist halb ${H(suiv)}.`, 35: `Es ist fünf nach halb ${H(suiv)}.`, 40: `Es ist zwanzig vor ${H(suiv)}.`, 45: `Es ist Viertel vor ${H(suiv)}.`, 50: `Es ist zehn vor ${H(suiv)}.`, 55: `Es ist fünf vor ${H(suiv)}.`,
    }[m];
    return { usuel, autre: `Es ist ${h} Uhr ${m || ''}.`.replace(' .', '.') };
  }
  const base = h === 0 ? 'minuit' : h === 12 ? 'midi' : FR_H[h % 12];
  const hFr = (k) => (k === 0 ? 'minuit' : k === 12 ? 'midi' : FR_H[k % 12]);
  const usuel = m === 0 ? `Il est ${base}.` : m === 15 ? `Il est ${hFr(h)} et quart.` : m === 30 ? `Il est ${hFr(h)} et demie.` : m === 45 ? `Il est ${hFr((h + 1) % 24)} moins le quart.` : m < 30 ? `Il est ${hFr(h)} ${m}.` : `Il est ${hFr((h + 1) % 24)} moins ${60 - m}.`;
  return { usuel, autre: `Il est ${h} h ${String(m).padStart(2, '0')}.` };
}

// ═══ Fréquence cardiaque ═══
export const fcMax = (age, formule = 'tanaka') => (formule === 'tanaka' ? 208 - 0.7 * age : 220 - age);
export const ZONES = [[50, 60, 'Récupération', 'Échauffement, retour au calme'], [60, 70, 'Endurance fondamentale', 'Brûler les graisses, footing long'], [70, 80, 'Aérobie', 'Améliorer le cardio'], [80, 90, 'Seuil', 'Allure de course, effort soutenu'], [90, 100, 'Maximale (VMA)', 'Fractionné court']];
/** Méthode de Karvonen : FC cible = repos + % × (max − repos). */
export const karvonen = (repos, max, pct) => repos + (pct / 100) * (max - repos);

// ═══ Pharmacocinétique ═══
/** Concentration (mg/L) à l'instant t (h) : dose D (mg) toutes les tau h, volume V (L), demi-vie t12 (h), absorption orale ka (/h) ou intraveineuse (ka = 0). */
export function concentration(t, { D, tau, V, t12, ka = 0, n = Infinity }) {
  const k = Math.LN2 / t12; let c = 0;
  for (let i = 0; i * tau <= t && i < n; i++) {
    const s = t - i * tau;
    c += ka && Math.abs(ka - k) > 1e-9 ? ((D / V) * ka / (ka - k)) * (Math.exp(-k * s) - Math.exp(-ka * s)) : (D / V) * Math.exp(-k * s);
  }
  return c;
}
/** Pic à l'équilibre pour l'intraveineuse. */
export const picEquilibre = (D, V, tau, t12) => D / V / (1 - Math.exp((-Math.LN2 / t12) * tau));

// ═══ Sommeil ═══
/** Heures de coucher conseillées pour se réveiller à l'heure h:m (n cycles de 90 min, plus l'endormissement). */
export function coucher(h, m, endormissement = 15) {
  return [6, 5, 4].map((n) => { const t = ((h * 60 + m - n * 90 - endormissement) % 1440 + 1440) % 1440; return { cycles: n, heures: (n * 90) / 60, h: Math.floor(t / 60), m: t % 60 }; });
}
export function reveil(h, m, endormissement = 15) {
  return [4, 5, 6].map((n) => { const t = (h * 60 + m + n * 90 + endormissement) % 1440; return { cycles: n, heures: (n * 90) / 60, h: Math.floor(t / 60), m: t % 60 }; });
}

// ═══ Oscillateur ═══
export const periode = (m, k) => 2 * Math.PI * Math.sqrt(m / k);
export const position = (A, T, lambda, t) => A * Math.exp(-lambda * t) * Math.cos((2 * Math.PI * t) / T);

// ═══ Paragraphe argumenté ═══
export const CONNECTEURS = {
  addition: ['de plus', 'en outre', 'par ailleurs', 'également', 'aussi', 'd’abord', 'ensuite', 'enfin', 'premièrement', 'deuxièmement', 'd’une part', 'd’autre part'],
  opposition: ['mais', 'cependant', 'pourtant', 'toutefois', 'néanmoins', 'en revanche', 'au contraire', 'or', 'bien que', 'alors que', 'tandis que', 'malgré'],
  cause: ['car', 'parce que', 'puisque', 'en effet', 'grâce à', 'à cause de', 'étant donné que', 'du fait que'],
  consequence: ['donc', 'ainsi', 'c’est pourquoi', 'par conséquent', 'si bien que', 'de sorte que', 'en conséquence', 'dès lors'],
  exemple: ['par exemple', 'notamment', 'comme le montre', 'ainsi que le montre', 'c’est le cas de', 'en témoigne', 'prenons l’exemple'],
  conclusion: ['en conclusion', 'en somme', 'finalement', 'pour conclure', 'en définitive', 'bref', 'en résumé'],
};
const normal = (s) => s.toLowerCase().replace(/'/g, '’');
/** Repère les connecteurs dans le texte : [{ i, fin, mot, type }] sans chevauchement, les plus longs d'abord. */
export function connecteurs(texte) {
  const t = normal(texte); const trouves = [];
  const tous = Object.entries(CONNECTEURS).flatMap(([type, L]) => L.map((mot) => [mot, type])).sort((a, b) => b[0].length - a[0].length);
  for (const [mot, type] of tous) {
    const re = new RegExp(`(^|[^\\p{L}])(${mot.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})(?=$|[^\\p{L}])`, 'gu');
    let m;
    while ((m = re.exec(t))) { const i = m.index + m[1].length; const fin = i + m[2].length; if (!trouves.some((x) => i < x.fin && fin > x.i)) trouves.push({ i, fin, mot, type }); }
  }
  return trouves.sort((a, b) => a.i - b.i);
}
export function bilanParagraphe(texte) {
  const phrases = texte.split(/[.!?…]+/).map((s) => s.trim()).filter((s) => s.length > 2);
  const mots = (texte.match(/\p{L}+/gu) || []).length;
  const c = connecteurs(texte); const types = new Set(c.map((x) => x.type));
  return { phrases: phrases.length, mots, connecteurs: c, types, moyenne: phrases.length ? mots / phrases.length : 0 };
}
