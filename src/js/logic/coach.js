// Le Coach : une mémoire de ce que tu sais, outil par outil, et la séance de révision du jour.
// Modèle de l'oubli : la probabilité de se souvenir décroît avec le temps, p = 2^(−t/S),
// où S (en jours) est la « solidité » du souvenir. Chaque bonne réponse la renforce, d'autant
// plus que le souvenir était fragile (effet de test, répétition espacée) ; une erreur l'affaiblit.

export const JOUR = 864e5;
export const S_MIN = 0.25;
export const S_MAX = 365;
export const SEUIL = 0.8; // en dessous : notion à revoir

/** Clé locale du jour « AAAA-MM-JJ ». */
export const cleJour = (t) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

export const vierge = () => ({ outils: {}, jours: {}, examen: null, objectif: 10 });

/** Probabilité de se souvenir d'un outil à l'instant t (entre 0 et 1). Jamais travaillé : 0. */
export function rappel(o, t) {
  if (!o || !o.n) return 0;
  const jours = Math.max(0, (t - o.dernier) / JOUR);
  return 2 ** (-jours / o.S);
}

/** Maîtrise affichée (0 à 100) : mémoire actuelle, pondérée par le taux de réussite et l'expérience. */
export function maitrise(o, t) {
  if (!o || !o.n) return 0;
  const reussite = (o.bons + 1) / (o.n + 2);
  const experience = Math.min(1, o.n / 6);
  return Math.round(100 * rappel(o, t) * (0.35 + 0.65 * reussite) * (0.5 + 0.5 * experience));
}

/**
 * Enregistre une réponse. Renvoie un nouvel état (l'ancien n'est pas modifié).
 * outil : identifiant ; mat : matière ; juste : booléen ; t : instant (ms).
 */
export function noter(etat, outil, mat, juste, t) {
  const e = structuredClone(etat || vierge());
  e.outils ||= {}; e.jours ||= {};
  const o = e.outils[outil] || { S: 0, dernier: t, n: 0, bons: 0, mat };
  const p = rappel(o, t);
  // Plusieurs réponses le même quart d'heure comptent comme une seule révision espacée.
  const rapproche = o.n && t - o.dernier < 15 * 60e3;
  if (!o.n) o.S = juste ? 1.5 : 0.5;
  else if (juste) { if (!rapproche) o.S = Math.min(S_MAX, o.S * (1.6 + 1.8 * (1 - p))); }
  else o.S = Math.max(S_MIN, o.S * (rapproche ? 0.85 : 0.5));
  o.n += 1; if (juste) o.bons += 1;
  o.dernier = t; o.mat = mat || o.mat;
  o.derniers = [...(o.derniers || []), juste ? 1 : 0].slice(-10);
  e.outils[outil] = o;
  const k = cleJour(t);
  const j = e.jours[k] || { q: 0, bons: 0 };
  j.q += 1; if (juste) j.bons += 1;
  e.jours[k] = j;
  // On garde un an d'historique au plus.
  const ks = Object.keys(e.jours).sort();
  for (const x of ks.slice(0, Math.max(0, ks.length - 370))) delete e.jours[x];
  return e;
}

/** Jours d'affilée avec au moins une question, en comptant aujourd'hui (ou hier si rien encore aujourd'hui). */
export function serieJours(etat, t) {
  let n = 0;
  let d = new Date(t);
  if (!etat?.jours?.[cleJour(d)]) d = new Date(d.getFullYear(), d.getMonth(), d.getDate() - 1);
  while (etat?.jours?.[cleJour(d)]) { n += 1; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() - 1); }
  return n;
}

/** Outils à revoir, du plus urgent au moins urgent : { id, p, m }. */
export function aRevoir(etat, t, seuil = SEUIL) {
  return Object.entries(etat?.outils || {}).map(([id, o]) => ({ id, p: rappel(o, t), m: maitrise(o, t), mat: o.mat })).filter((x) => x.p < seuil).sort((a, b) => a.p - b.p);
}

/** Pour les 7 prochains jours : combien de notions passeront sous le seuil (si on ne révise pas). */
export function previsions(etat, t, jours = 7) {
  const L = Object.values(etat?.outils || {});
  return Array.from({ length: jours }, (_, i) => {
    const tt = t + (i + 1) * JOUR;
    return { jour: i + 1, n: L.filter((o) => rappel(o, tt) < SEUIL).length, moyenne: L.length ? L.reduce((s, o) => s + rappel(o, tt), 0) / L.length : 0 };
  });
}

/** Prochaine date (ms) où un outil passera sous le seuil. */
export const echeance = (o) => o.dernier + o.S * Math.log2(1 / SEUIL) * JOUR;

/**
 * Compose une séance : la liste des outils d'où tirer les n questions.
 * candidats : [{ id, mat }] (outils avec des questions, dans tes matières).
 * Mélange : d'abord les notions qui s'effacent, puis les fragiles, puis de la nouveauté ;
 * on alterne les matières (l'entrelacement aide à mémoriser).
 */
export function composer(etat, candidats, n, t, hasard = Math.random) {
  const connus = new Set(Object.keys(etat?.outils || {}));
  const dispo = new Map(candidats.map((c) => [c.id, c]));
  const urgents = aRevoir(etat, t).filter((x) => dispo.has(x.id)).map((x) => x.id);
  const fragiles = Object.entries(etat?.outils || {}).filter(([id, o]) => dispo.has(id) && !urgents.includes(id) && (o.bons + 1) / (o.n + 2) < 0.7).map(([id]) => id);
  const nouveaux = candidats.filter((c) => !connus.has(c.id)).map((c) => c.id);
  for (let i = nouveaux.length - 1; i > 0; i--) { const j = Math.floor(hasard() * (i + 1)); [nouveaux[i], nouveaux[j]] = [nouveaux[j], nouveaux[i]]; }
  const solides = candidats.filter((c) => connus.has(c.id) && !urgents.includes(c.id) && !fragiles.includes(c.id)).map((c) => c.id);
  // Chaque notion choisie donne 2 questions (ou 1 s'il en manque), au plus 3 nouveautés par séance.
  const choix = [];
  const prendre = (l, max) => { for (const id of l) { if (choix.length * 2 >= n || max <= 0) break; if (!choix.includes(id)) { choix.push(id); max -= 1; } } };
  prendre(urgents, Infinity);
  prendre(fragiles, Infinity);
  prendre(nouveaux, Math.max(1, Math.min(3, Math.ceil(n / 6))));
  prendre(solides, Infinity);
  prendre(nouveaux, Infinity);
  if (!choix.length) return [];
  const liste = [];
  for (let i = 0; liste.length < n; i++) liste.push(choix[i % choix.length]);
  return entrelacer(liste.map((id) => dispo.get(id)), hasard).map((c) => c.id);
}

/** Réordonne pour éviter deux questions de la même matière d'affilée, quand c'est possible. */
export function entrelacer(liste, hasard = Math.random) {
  const reste = [...liste];
  const out = [];
  while (reste.length) {
    const prec = out.at(-1);
    const ok = reste.map((c, i) => [c, i]).filter(([c]) => !prec || c.mat !== prec.mat || c.id === undefined);
    const pool = ok.length ? ok : reste.map((c, i) => [c, i]);
    // On privilégie l'outil le plus représenté parmi ce qui reste, pour ne pas finir sur un bloc.
    const compte = (c) => reste.filter((x) => x.mat === c.mat).length;
    const max = Math.max(...pool.map(([c]) => compte(c)));
    const meilleurs = pool.filter(([c]) => compte(c) === max);
    const [, i] = meilleurs[Math.floor(hasard() * meilleurs.length)];
    out.push(reste.splice(i, 1)[0]);
  }
  return out;
}

/** Objectif du jour en questions, selon l'examen (date ms) et le nombre de notions à revoir. */
export function objectifDuJour(etat, t) {
  const base = etat?.objectif || 10;
  const urg = aRevoir(etat, t).length;
  let k = base + Math.min(10, urg);
  if (etat?.examen) {
    const j = Math.ceil((etat.examen - t) / JOUR);
    if (j >= 0 && j <= 7) k = Math.round(k * 1.6);
    else if (j > 7 && j <= 30) k = Math.round(k * 1.25);
  }
  return Math.min(40, k);
}

/** Bilan d'une matière : { n, maitrise moyenne }. */
export function parMatiere(etat, t) {
  const R = {};
  for (const o of Object.values(etat?.outils || {})) { const m = o.mat || 'autre'; (R[m] ||= { n: 0, total: 0 }); R[m].n += 1; R[m].total += maitrise(o, t); }
  return Object.fromEntries(Object.entries(R).map(([m, x]) => [m, { n: x.n, maitrise: Math.round(x.total / x.n) }]));
}
