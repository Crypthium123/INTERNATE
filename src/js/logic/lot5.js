// Calculs du cinquième lot : chimie, physique, maths, informatique, français, géographie, gestion, SVT.

// ═══ Équations chimiques ═══
export const ELEMENTS = new Set('H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og'.split(' '));
/** Compte les atomes d'une formule : « Ca(OH)2 » → { Ca: 1, O: 2, H: 2 }. Renvoie null si illisible. */
export function atomes(formule) {
  const s = String(formule).replace(/\s/g, '').replace(/[₀-₉]/g, (c) => String(c.charCodeAt(0) - 0x2080));
  if (!s || !/^[A-Za-z0-9()[\]]+$/.test(s)) return null;
  let i = 0;
  const groupe = () => {
    const tot = {};
    while (i < s.length && s[i] !== ')' && s[i] !== ']') {
      let part;
      if (s[i] === '(' || s[i] === '[') { const ferme = s[i] === '(' ? ')' : ']'; i++; part = groupe(); if (s[i] !== ferme) return null; i++; } else {
        const m = /^[A-Z][a-z]?/.exec(s.slice(i));
        if (!m || !ELEMENTS.has(m[0])) return null;
        i += m[0].length; part = { [m[0]]: 1 };
      }
      if (part === null) return null;
      const n = /^\d+/.exec(s.slice(i));
      const k = n ? Number(n[0]) : 1;
      if (n) i += n[0].length;
      if (k === 0) return null;
      for (const [e, q] of Object.entries(part)) tot[e] = (tot[e] || 0) + q * k;
    }
    return tot;
  };
  const r = groupe();
  return r && i === s.length && Object.keys(r).length ? r : null;
}

/** Sépare « CH4 + O2 -> CO2 + H2O » en { reactifs, produits } (formules sans coefficient). */
export function lireEquation(txt) {
  const parts = String(txt).split(/->|→|=>|⟶|=/);
  if (parts.length !== 2) return null;
  const cote = (t) => t.split('+').map((f) => f.trim().replace(/^\d+\s*/, '')).filter(Boolean);
  const reactifs = cote(parts[0]); const produits = cote(parts[1]);
  if (!reactifs.length || !produits.length) return null;
  if ([...reactifs, ...produits].some((f) => !atomes(f))) return null;
  return { reactifs, produits };
}

const pgcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
const ppcm = (a, b) => (a / pgcd(a, b)) * b;

/** Coefficients entiers les plus petits qui équilibrent l'équation, ou null. */
export function equilibrer(eq) {
  const especes = [...eq.reactifs, ...eq.produits].map(atomes);
  const elements = [...new Set(especes.flatMap((a) => Object.keys(a)))];
  const n = especes.length;
  // Matrice éléments × espèces (produits comptés négativement), en fractions [num, den].
  const M = elements.map((e) => especes.map((a, j) => [(a[e] || 0) * (j < eq.reactifs.length ? 1 : -1), 1]));
  const red = ([p, q]) => { if (p === 0) return [0, 1]; const g = pgcd(p, q); return q < 0 ? [-p / g, -q / g] : [p / g, q / g]; };
  const sub = (a, b) => red([a[0] * b[1] - b[0] * a[1], a[1] * b[1]]);
  const mul = (a, b) => red([a[0] * b[0], a[1] * b[1]]);
  const div = (a, b) => red([a[0] * b[1], a[1] * b[0]]);
  const pivots = [];
  let r = 0;
  for (let c = 0; c < n && r < M.length; c++) {
    const p = M.findIndex((ligne, i) => i >= r && ligne[c][0] !== 0);
    if (p < 0) continue;
    [M[r], M[p]] = [M[p], M[r]];
    const piv = M[r][c];
    M[r] = M[r].map((x) => div(x, piv));
    for (let i = 0; i < M.length; i++) if (i !== r && M[i][c][0] !== 0) { const f = M[i][c]; M[i] = M[i].map((x, j) => sub(x, mul(f, M[r][j]))); }
    pivots.push(c); r++;
  }
  const libres = [...Array(n).keys()].filter((c) => !pivots.includes(c));
  if (libres.length !== 1) return null; // aucune solution, ou plusieurs familles indépendantes
  const L = libres[0];
  const x = Array(n).fill([0, 1]);
  x[L] = [1, 1];
  pivots.forEach((c, i) => { x[c] = red([-M[i][L][0], M[i][L][1]]); });
  const den = x.reduce((a, [, q]) => ppcm(a, q), 1);
  let ent = x.map(([p, q]) => (p * den) / q);
  if (ent.every((v) => v <= 0)) ent = ent.map((v) => -v);
  if (ent.some((v) => v <= 0 || !Number.isInteger(v))) return null;
  const g = ent.reduce(pgcd);
  return ent.map((v) => v / g);
}

/** Atomes de chaque élément à gauche et à droite pour des coefficients donnés. */
export function bilanAtomes(eq, coefs) {
  const especes = [...eq.reactifs, ...eq.produits].map(atomes);
  const elements = [...new Set(especes.flatMap((a) => Object.keys(a)))];
  return elements.map((e) => {
    let g = 0; let d = 0;
    especes.forEach((a, j) => { const v = (a[e] || 0) * (coefs[j] || 0); if (j < eq.reactifs.length) g += v; else d += v; });
    return { e, g, d, ok: g === d };
  });
}

export const EQUATIONS = [
  'H2 + O2 -> H2O', 'CH4 + O2 -> CO2 + H2O', 'Fe + O2 -> Fe2O3', 'C3H8 + O2 -> CO2 + H2O', 'Al + O2 -> Al2O3', 'N2 + H2 -> NH3',
  'C6H12O6 + O2 -> CO2 + H2O', 'Na + H2O -> NaOH + H2', 'Cu + O2 -> CuO', 'C2H6O + O2 -> CO2 + H2O', 'Fe2O3 + C -> Fe + CO2', 'Ca(OH)2 + HCl -> CaCl2 + H2O',
  'KClO3 -> KCl + O2', 'C8H18 + O2 -> CO2 + H2O', 'Zn + HCl -> ZnCl2 + H2', 'Mg + O2 -> MgO', 'CO2 + H2O -> C6H12O6 + O2', 'Al + HCl -> AlCl3 + H2',
];

// ═══ Dilution ═══
/** Résout C₁V₁ = C₂V₂ : passer exactement une valeur manquante (null). */
export function dilution({ C1, V1, C2, V2 }) {
  const m = [C1, V1, C2, V2].filter((v) => v == null).length;
  if (m !== 1) return null;
  if (C1 == null) return { C1: (C2 * V2) / V1, V1, C2, V2 };
  if (V1 == null) return { C1, V1: (C2 * V2) / C1, C2, V2 };
  if (C2 == null) return { C1, V1, C2: (C1 * V1) / V2, V2 };
  return { C1, V1, C2, V2: (C1 * V1) / C2 };
}
export const PIPETTES = [1, 2, 5, 10, 20, 25, 50];
export const FIOLES = [25, 50, 100, 200, 250, 500, 1000];
/** Choix de verrerie pour diluer F fois : la pipette et la fiole jaugées qui conviennent. */
export function verrerie(F) {
  const out = [];
  for (const p of PIPETTES) for (const f of FIOLES) if (Math.abs(f / p - F) < 1e-9) out.push({ pipette: p, fiole: f });
  return out;
}

// ═══ Champ électrique ═══
export const K_COULOMB = 8.99e9;
/** Champ (V/m) et potentiel (V) créés en (x, y) par des charges { x, y, q } (positions en m, q en C). */
export function champ(charges, x, y) {
  let Ex = 0; let Ey = 0; let V = 0;
  for (const c of charges) {
    const dx = x - c.x; const dy = y - c.y; const r2 = dx * dx + dy * dy;
    if (r2 < 1e-12) return { Ex: NaN, Ey: NaN, E: Infinity, V: NaN };
    const r = Math.sqrt(r2);
    Ex += (K_COULOMB * c.q * dx) / (r2 * r); Ey += (K_COULOMB * c.q * dy) / (r2 * r); V += (K_COULOMB * c.q) / r;
  }
  return { Ex, Ey, E: Math.hypot(Ex, Ey), V };
}
/** Force de Coulomb entre deux charges (N), positive si répulsive. */
export const coulomb = (q1, q2, d) => (K_COULOMB * q1 * q2) / (d * d);

// ═══ Satellites ═══
export const G = 6.674e-11;
export const ASTRES = {
  terre: { nom: 'la Terre', M: 5.972e24, R: 6.371e6, jour: 86164 },
  lune: { nom: 'la Lune', M: 7.342e22, R: 1.737e6, jour: 2360592 },
  mars: { nom: 'Mars', M: 6.417e23, R: 3.39e6, jour: 88643 },
  jupiter: { nom: 'Jupiter', M: 1.898e27, R: 6.9911e7, jour: 35730 },
  soleil: { nom: 'le Soleil', M: 1.989e30, R: 6.957e8, jour: 2192832 },
};
/** Orbite circulaire de rayon r (m) autour d'une masse M : vitesse (m/s) et période (s). */
export function orbite(M, r) { const v = Math.sqrt((G * M) / r); return { v, T: (2 * Math.PI * r) / v }; }
/** Rayon de l'orbite de période T (troisième loi de Kepler). */
export const rayonPourPeriode = (M, T) => Math.cbrt((G * M * T * T) / (4 * Math.PI * Math.PI));
/** Constante de Kepler T²/r³ = 4π²/(GM). */
export const kepler = (M) => (4 * Math.PI * Math.PI) / (G * M);

// ═══ Décibels ═══
export const I0 = 1e-12;
export const niveau = (I) => 10 * Math.log10(I / I0);
export const intensite = (L) => I0 * 10 ** (L / 10);
/** Niveau total de plusieurs sources (on additionne les intensités, pas les décibels). */
export const somme = (niveaux) => (niveaux.length ? niveau(niveaux.reduce((s, L) => s + intensite(L), 0)) : -Infinity);
/** Niveau à la distance d2 quand on connaît L1 à d1 (source ponctuelle, sans obstacle). */
export const aDistance = (L1, d1, d2) => L1 - 20 * Math.log10(d2 / d1);
/** Durée d'exposition sans risque (h) : 8 h à 80 dB, divisée par 2 tous les 3 dB. */
export const dureeSure = (L) => (L <= 80 ? Infinity : 8 / 2 ** ((L - 80) / 3));
export const SONS = [[0, 'Seuil d’audition'], [20, 'Bruissement de feuilles'], [40, 'Bibliothèque'], [60, 'Conversation'], [70, 'Salle de classe bruyante'], [80, 'Rue animée'], [90, 'Tondeuse'], [100, 'Écouteurs à fond'], [110, 'Concert'], [120, 'Seuil de douleur'], [140, 'Avion au décollage (proche)']];

// ═══ Résolution numérique ═══
/** Dichotomie sur [a, b] : liste des étapes { a, b, m, fm }. f(a) et f(b) doivent être de signes contraires. */
export function dichotomie(f, a, b, eps = 1e-3, max = 60) {
  let fa = f(a); const fb = f(b);
  if (!Number.isFinite(fa) || !Number.isFinite(fb) || fa * fb > 0) return null;
  const etapes = [];
  for (let k = 0; k < max && b - a > eps; k++) {
    const m = (a + b) / 2; const fm = f(m);
    if (!Number.isFinite(fm)) return null;
    etapes.push({ a, b, m, fm });
    if (fm === 0) { a = m; b = m; break; }
    if (fa * fm < 0) b = m; else { a = m; fa = fm; }
  }
  return { etapes, a, b, x: (a + b) / 2 };
}
/** Méthode de Newton : x ← x − f(x)/f'(x), dérivée approchée. */
export function newton(f, x0, eps = 1e-10, max = 30) {
  const etapes = []; let x = x0;
  for (let k = 0; k < max; k++) {
    const fx = f(x); const h = 1e-6 * Math.max(1, Math.abs(x)); const d = (f(x + h) - f(x - h)) / (2 * h);
    if (!Number.isFinite(fx) || !Number.isFinite(d) || d === 0) return { etapes, x: NaN, ok: false };
    const nx = x - fx / d; etapes.push({ x, fx, d, nx });
    if (Math.abs(nx - x) < eps) return { etapes, x: nx, ok: true };
    x = nx;
  }
  return { etapes, x, ok: false };
}
/** Balayage avec un pas : premier intervalle [x, x+pas] où f change de signe. */
export function balayage(f, a, b, pas) {
  const etapes = [];
  for (let x = a; x < b - 1e-12; x += pas) { const y0 = f(x); const y1 = f(x + pas); etapes.push({ x, y0 }); if (y0 * y1 <= 0) return { etapes, a: x, b: x + pas }; }
  return { etapes, a: null, b: null };
}

// ═══ Image numérique ═══
export const hex = (r, g, b) => `#${[r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase()}`;
export function rgb(h) { const m = /^#?([0-9a-f]{6}|[0-9a-f]{3})$/i.exec(String(h).trim()); if (!m) return null; let s = m[1]; if (s.length === 3) s = [...s].map((c) => c + c).join(''); return [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16)); }
export const binaire = (v, n = 8) => Math.round(v).toString(2).padStart(n, '0');
/** Poids d'une image non compressée, en octets. */
export const poidsImage = (l, hauteur, bits = 24) => (l * hauteur * bits) / 8;
/** « 1,5 Mo » : unités décimales (1 ko = 1000 octets), comme au programme de SNT. */
export function taille(o) {
  const U = ['octets', 'ko', 'Mo', 'Go', 'To'];
  let i = 0; let v = o;
  while (v >= 1000 && i < U.length - 1) { v /= 1000; i++; }
  return `${Number(v.toPrecision(3)).toLocaleString('fr-FR')} ${U[i]}`;
}
export const nbCouleurs = (bits) => 2 ** bits;
/** Niveau de gris perçu (luminance) d'une couleur. */
export const gris = (r, g, b) => Math.round(0.299 * r + 0.587 * g + 0.114 * b);
export const negatif = (r, g, b) => [255 - r, 255 - g, 255 - b];

// ═══ Accord du participe passé ═══
/** Ajoute la marque du féminin et du pluriel à un participe (« pris » → « prises »). */
export function accorder(base, genre, nombre) {
  let s = base;
  if (genre === 'f') s += 'e';
  if (nombre === 'p' && !(genre !== 'f' && /[sx]$/.test(base))) s += 's';
  return s;
}
/**
 * Règle à appliquer. cas : { aux: 'etre' | 'avoir' | 'seul', cod: 'avant' | 'apres' | 'aucun', sujet: {genre, nombre}, codGN: {genre, nombre} }.
 * Renvoie { avec: 'sujet' | 'cod' | 'nom' | null, regle }.
 */
export function regleAccord({ aux, cod }) {
  if (aux === 'seul') return { avec: 'nom', regle: 'Employé sans auxiliaire, le participe passé s’accorde comme un adjectif avec le nom auquel il se rapporte.' };
  if (aux === 'etre') return { avec: 'sujet', regle: 'Avec l’auxiliaire être, le participe passé s’accorde avec le sujet.' };
  if (cod === 'avant') return { avec: 'cod', regle: 'Avec avoir, le participe s’accorde avec le COD seulement s’il est placé avant le verbe.' };
  return { avec: null, regle: cod === 'apres' ? 'Avec avoir, le COD est placé après le verbe : pas d’accord.' : 'Avec avoir et sans COD : pas d’accord.' };
}
/** Phrases d'entraînement : [début, participe de base, fin, réponse, explication]. */
export const PHRASES_PP = [
  ['Les filles sont', 'parti', 'tôt ce matin.', 'parties', 'Auxiliaire être : accord avec le sujet « les filles » (féminin pluriel).'],
  ['Elle a', 'mangé', 'une pomme.', 'mangé', 'Avoir, COD « une pomme » placé après : pas d’accord.'],
  ['La pomme qu’elle a', 'mangé', 'était délicieuse.', 'mangée', 'Avoir, COD « qu’ » (= la pomme) placé avant : accord au féminin singulier.'],
  ['Nous avons', 'fini', 'nos devoirs.', 'fini', 'Avoir, COD placé après : pas d’accord.'],
  ['Les devoirs que nous avons', 'fini', 'étaient longs.', 'finis', 'Avoir, COD « que » (= les devoirs) placé avant : masculin pluriel.'],
  ['Mes cousines sont', 'venu', 'hier.', 'venues', 'Être : accord avec « mes cousines ».'],
  ['Ces lettres, je les ai', 'écrit', 'moi-même.', 'écrites', 'Avoir, COD « les » (= ces lettres) placé avant.'],
  ['Ils ont', 'couru', 'pendant une heure.', 'couru', 'Avoir, pas de COD : pas d’accord.'],
  ['Les décisions', 'pris', 'hier sont importantes.', 'prises', 'Sans auxiliaire : accord avec « les décisions », comme un adjectif.'],
  ['La voiture a été', 'réparé', 'rapidement.', 'réparée', 'Être (forme passive) : accord avec le sujet « la voiture ».'],
  ['Les chansons qu’il a', 'chanté', 'm’ont ému.', 'chantées', 'Avoir, COD « qu’ » (= les chansons) placé avant.'],
  ['Elles ont', 'chanté', 'toute la soirée.', 'chanté', 'Avoir, pas de COD : pas d’accord.'],
  ['Une fois la porte', 'fermé', ', il partit.', 'fermée', 'Sans auxiliaire : accord avec « la porte ».'],
  ['Les élèves sont', 'arrivé', 'en retard.', 'arrivés', 'Être : accord avec « les élèves » (masculin pluriel par défaut).'],
  ['Quels livres as-tu', 'lu', '?', 'lus', 'Avoir, COD « quels livres » placé avant.'],
  ['Ma sœur a', 'pris', 'le train.', 'pris', 'Avoir, COD « le train » placé après.'],
];

// ═══ Fuseaux horaires ═══
export const VILLES = [
  ['Paris', 'Europe/Paris'], ['Londres', 'Europe/London'], ['New York', 'America/New_York'], ['Los Angeles', 'America/Los_Angeles'], ['Mexico', 'America/Mexico_City'],
  ['São Paulo', 'America/Sao_Paulo'], ['Dakar', 'Africa/Dakar'], ['Abidjan', 'Africa/Abidjan'], ['Le Caire', 'Africa/Cairo'], ['Nairobi', 'Africa/Nairobi'], ['Moscou', 'Europe/Moscow'],
  ['Dubaï', 'Asia/Dubai'], ['New Delhi', 'Asia/Kolkata'], ['Pékin', 'Asia/Shanghai'], ['Tokyo', 'Asia/Tokyo'], ['Sydney', 'Australia/Sydney'], ['Nouméa', 'Pacific/Noumea'],
  ['La Réunion', 'Indian/Reunion'], ['Pointe-à-Pitre', 'America/Guadeloupe'], ['Cayenne', 'America/Cayenne'], ['Papeete', 'Pacific/Tahiti'], ['Montréal', 'America/Toronto'],
];
/** Décalage d'un fuseau par rapport à UTC, en minutes, à une date donnée (heure d'été comprise). */
export function decalage(zone, date = new Date()) {
  const t = new Intl.DateTimeFormat('en-US', { timeZone: zone, timeZoneName: 'longOffset' }).formatToParts(date).find((p) => p.type === 'timeZoneName')?.value || 'GMT';
  const m = /GMT([+-])(\d{1,2})(?::?(\d{2}))?/.exec(t);
  return m ? (m[1] === '-' ? -1 : 1) * (Number(m[2]) * 60 + Number(m[3] || 0)) : 0;
}
/** Heure locale { h, m, jour } dans un fuseau, jour = −1, 0 ou +1 par rapport à la date de référence d'UTC. */
export function heureLocale(zone, date) {
  const tot = date.getUTCHours() * 60 + date.getUTCMinutes() + decalage(zone, date);
  const jour = Math.floor(tot / 1440);
  const r = ((tot % 1440) + 1440) % 1440;
  return { h: Math.floor(r / 60), m: r % 60, jour };
}
export const ecartTexte = (min) => { if (min === 0) return 'même heure'; const s = min > 0 ? '+' : '−'; const a = Math.abs(min); return `${s}${Math.floor(a / 60)} h${a % 60 ? ` ${String(a % 60).padStart(2, '0')}` : ''}`; };

// ═══ Échelles ═══
/** Distance réelle (cm) pour une distance sur la carte (cm) à l'échelle 1/E. */
export const reelle = (dCarte, E) => dCarte * E;
export const surCarte = (dReelle, E) => dReelle / E;
/** Écrit une longueur en cm avec l'unité la plus lisible. */
export function longueur(cm) {
  if (!Number.isFinite(cm)) return '–';
  if (cm === 0) return '0';
  const f = (v) => Number(v.toPrecision(4)).toLocaleString('fr-FR');
  if (cm >= 1e5) return `${f(cm / 1e5)} km`;
  if (cm >= 100) return `${f(cm / 100)} m`;
  if (cm >= 1) return `${f(cm)} cm`;
  return `${f(cm * 10)} mm`;
}
export const ECHELLES = [[1000, 'Plan de quartier'], [25000, 'Carte de randonnée (IGN)'], [100000, 'Carte départementale'], [1000000, 'Carte routière de France'], [10000000, 'Carte d’un continent'], [50000000, 'Planisphère']];

// ═══ Seuil de rentabilité ═══
/** CF : charges fixes, p : prix de vente unitaire, cvu : coût variable unitaire, q : quantité vendue (pour le résultat). */
export function rentabilite({ CF, p, cvu, q = 0 }) {
  const mcvu = p - cvu;
  if (!(mcvu > 0)) return { mcvu, taux: mcvu / p, seuilQ: Infinity, seuilCA: Infinity, resultat: q * mcvu - CF };
  const seuilQ = CF / mcvu;
  const taux = mcvu / p;
  const CA = q * p;
  return { mcvu, taux, seuilQ, seuilCA: CF / taux, resultat: q * mcvu - CF, pointMort: CA > 0 ? (CF / taux / CA) * 360 : Infinity, levier: q * mcvu - CF > 0 ? (q * mcvu) / (q * mcvu - CF) : null };
}

// ═══ Glycémie ═══
/**
 * Modèle pédagogique simplifié (g/L, minutes). profil : 'sain' | 'type1' | 'type2'.
 * repas : [{ t (min), glucides (g) }], injections : [{ t, unites }] (insuline rapide, type 1).
 * Renvoie des points { t, G, I } toutes les 5 min sur 24 h.
 */
export function glycemie({ profil = 'sain', repas = [], injections = [], effort = [] }) {
  const Gb = profil === 'sain' ? 0.9 : profil === 'type2' ? 1.25 : 1.4;
  const sens = profil === 'type2' ? 0.35 : 1; // sensibilité à l'insuline
  const secretion = profil === 'type1' ? 0 : profil === 'type2' ? 0.6 : 1;
  let G = Gb; let I = profil === 'type1' ? 0 : 1; let D = 0; // D : glucose en cours de digestion (g)
  const dt = 1; const out = [];
  for (let t = 0; t <= 1440; t += dt) {
    for (const r of repas) if (Math.abs(r.t - t) < dt / 2) D += r.glucides;
    for (const j of injections) if (Math.abs(j.t - t) < dt / 2) I += j.unites * 1.2;
    const sport = effort.some((e) => t >= e.t && t < e.t + e.duree) ? 0.004 : 0;
    const absorbe = 0.025 * D; D -= absorbe * dt;
    const apport = absorbe / 50; // 50 g de sucre font monter d'environ 1 g/L (dilution dans ~5 L de sang et de liquides)
    const foie = profil === 'type1' ? 0.0004 * (1.0 - Math.min(G, 1.0)) * 10 : 0.008 * (Gb - G);
    const captation = (0.0012 + 0.0016 * sens * I) * Math.max(0, G - 0.35) + sport * G;
    G += (apport + foie - captation) * dt;
    G = Math.max(0.3, G);
    const cible = profil === 'type1' ? 0 : 1 + secretion * 20 * Math.max(0, G - Gb);
    I += (profil === 'type1' ? -0.012 * I : 0.1 * (cible - I)) * dt;
    I = Math.max(0, I);
    if (t % 5 === 0) out.push({ t, G, I });
  }
  return out;
}
export const SEUILS_G = { hypo: 0.7, normalJeun: [0.7, 1.1], hyper: 1.8, diabeteJeun: 1.26 };
