import { h, fill, saisie, champ, choix, nb, alea, pris, btn, carte, lire, resultat, curseur, toile, trait, point, ecrit, repere, quiz, apprendre, formules, ordre, legender, s, tableau, icon } from './kit.js';
import { equilibrer, joliFormule, lireFormule, croiser, transcrire, traduire } from '../logic/labo.js';
import { ELEMENTS, FAMILLES, masse } from '../../data/elements.js';
import { IONS, MOTS_SVT, ETAPES_SVT } from '../../data/savoirs.js';

const G = 6.674e-11;
const C = 299792458;
const HP = 6.626e-34;
export const physique = (zone) => formules(zone, [
  ['Vitesse', 'v = d / t', 'v', (x) => x.d / x.t, { v: 'Vitesse (m/s)', d: 'Distance (m)', t: 'Durée (s)' }, 'Mouvement'],
  ['Accélération', 'a = Δv / t', 'a', (x) => x.Δv / x.t, { a: 'Accélération (m/s²)', Δv: 'Variation de vitesse (m/s)', t: 'Durée (s)' }, 'Mouvement'],
  ['Poids', 'P = m × g', 'P', (x) => x.m * x.g, { P: 'Poids (N)', m: 'Masse (kg)', g: 'Pesanteur (N/kg)' }, 'Mouvement'],
  ['Deuxième loi de Newton', 'F = m × a', 'F', (x) => x.m * x.a, { F: 'Résultante (N)', m: 'Masse (kg)', a: 'Accélération (m/s²)' }, 'Mouvement'],
  ['Gravitation', 'F = G × m × M / d²', 'F', (x) => (G * x.m * x.M) / x.d ** 2, { F: 'Force (N)', m: 'Masse 1 (kg)', M: 'Masse 2 (kg)', d: 'Distance (m)' }, 'Mouvement'],
  ['Énergie cinétique', 'Ec = ½ m v²', 'E', (x) => 0.5 * x.m * x.v ** 2, { E: 'Énergie cinétique (J)', m: 'Masse (kg)', v: 'Vitesse (m/s)' }, 'Énergie'],
  ['Énergie potentielle', 'Ep = m × g × h', 'E', (x) => x.m * x.g * x.h, { E: 'Énergie potentielle (J)', m: 'Masse (kg)', g: 'Pesanteur (N/kg)', h: 'Hauteur (m)' }, 'Énergie'],
  ['Puissance et énergie', 'E = P × t', 'E', (x) => x.P * x.t, { E: 'Énergie (J)', P: 'Puissance (W)', t: 'Durée (s)' }, 'Énergie'],
  ['Travail d’une force', 'W = F × d × cos(α)', 'W', (x) => x.F * x.d * Math.cos((x.α * Math.PI) / 180), { W: 'Travail (J)', F: 'Force (N)', d: 'Distance (m)', α: 'Angle (°)' }, 'Énergie'],
  ['Chauffer un corps', 'Q = m × c × ΔT', 'Q', (x) => x.m * x.c * x.ΔT, { Q: 'Énergie (J)', m: 'Masse (kg)', c: 'Capacité thermique (J/kg/°C)', ΔT: 'Écart de température (°C)' }, 'Énergie'],
  ['Rendement', 'η = utile / reçue', 'η', (x) => x.U / x.R, { η: 'Rendement', U: 'Énergie utile (J)', R: 'Énergie reçue (J)' }, 'Énergie'],
  ['Loi d’Ohm', 'U = R × I', 'U', (x) => x.R * x.I, { U: 'Tension (V)', R: 'Résistance (Ω)', I: 'Intensité (A)' }, 'Électricité'],
  ['Puissance électrique', 'P = U × I', 'P', (x) => x.U * x.I, { P: 'Puissance (W)', U: 'Tension (V)', I: 'Intensité (A)' }, 'Électricité'],
  ['Effet Joule', 'P = R × I²', 'P', (x) => x.R * x.I ** 2, { P: 'Puissance (W)', R: 'Résistance (Ω)', I: 'Intensité (A)' }, 'Électricité'],
  ['Charge électrique', 'Q = I × t', 'Q', (x) => x.I * x.t, { Q: 'Charge (C)', I: 'Intensité (A)', t: 'Durée (s)' }, 'Électricité'],
  ['Condensateur', 'q = C × U', 'q', (x) => x.C * x.U, { q: 'Charge (C)', C: 'Capacité (F)', U: 'Tension (V)' }, 'Électricité'],
  ['Onde', 'v = λ × f', 'v', (x) => x.λ * x.f, { v: 'Célérité (m/s)', λ: 'Longueur d’onde (m)', f: 'Fréquence (Hz)' }, 'Ondes et lumière'],
  ['Période et fréquence', 'f = 1 / T', 'f', (x) => 1 / x.T, { f: 'Fréquence (Hz)', T: 'Période (s)' }, 'Ondes et lumière'],
  ['Lumière : λ et fréquence', 'λ = c / f', 'λ', (x) => C / x.f, { λ: 'Longueur d’onde (m)', f: 'Fréquence (Hz)' }, 'Ondes et lumière'],
  ['Énergie d’un photon', 'E = h × c / λ', 'E', (x) => (HP * C) / x.λ, { E: 'Énergie (J)', λ: 'Longueur d’onde (m)' }, 'Ondes et lumière'],
  ['Réfraction (Snell-Descartes)', 'n₁ sin(i) = n₂ sin(r)', 'n', (x) => (x.m * Math.sin((x.r * Math.PI) / 180)) / Math.sin((x.i * Math.PI) / 180), { n: 'Indice n₁', i: 'Angle d’incidence (°)', m: 'Indice n₂', r: 'Angle de réfraction (°)' }, 'Ondes et lumière'],
  ['Diffraction', 'θ = λ / a', 'θ', (x) => x.λ / x.a, { θ: 'Angle (rad)', λ: 'Longueur d’onde (m)', a: 'Largeur de la fente (m)' }, 'Ondes et lumière'],
  ['Niveau sonore', 'L = 10 log(I / I₀)', 'L', (x) => 10 * Math.log10(x.I / 1e-12), { L: 'Niveau (dB)', I: 'Intensité sonore (W/m²)' }, 'Ondes et lumière'],
  ['Quantité de matière', 'n = m / M', 'n', (x) => x.m / x.M, { n: 'Quantité (mol)', m: 'Masse (g)', M: 'Masse molaire (g/mol)' }, 'Chimie'],
  ['Concentration en quantité', 'C = n / V', 'C', (x) => x.n / x.V, { C: 'Concentration (mol/L)', n: 'Quantité (mol)', V: 'Volume (L)' }, 'Chimie'],
  ['Concentration en masse', 't = m / V', 't', (x) => x.m / x.V, { t: 'Concentration (g/L)', m: 'Masse de soluté (g)', V: 'Volume (L)' }, 'Chimie'],
  ['Dilution', 'C₁ × V₁ = C₂ × V₂', 'C', (x) => (x.D * x.W) / x.V, { C: 'C₁ mère (mol/L)', V: 'V₁ prélevé (mL)', D: 'C₂ fille (mol/L)', W: 'V₂ final (mL)' }, 'Chimie'],
  ['Volume de gaz', 'n = V / 24', 'n', (x) => x.V / 24, { n: 'Quantité (mol)', V: 'Volume à 20 °C (L)' }, 'Chimie'],
  ['Gaz parfait', 'P × V = n × R × T', 'P', (x) => (x.n * 8.314 * x.T) / x.V, { P: 'Pression (Pa)', V: 'Volume (m³)', n: 'Quantité (mol)', T: 'Température (K)' }, 'Chimie'],
  ['Masse volumique', 'ρ = m / V', 'ρ', (x) => x.m / x.V, { ρ: 'Masse volumique (kg/m³)', m: 'Masse (kg)', V: 'Volume (m³)' }, 'Chimie'],
  ['Beer-Lambert', 'A = k × C', 'A', (x) => x.k * x.C, { A: 'Absorbance', k: 'Coefficient (L/mol)', C: 'Concentration (mol/L)' }, 'Chimie'],
  ['pH', 'pH = −log[H₃O⁺]', 'p', (x) => -Math.log10(x.H), { p: 'pH', H: 'Concentration en H₃O⁺ (mol/L)' }, 'Chimie'],
  ['Pression', 'P = F / S', 'P', (x) => x.F / x.S, { P: 'Pression (Pa)', F: 'Force (N)', S: 'Surface (m²)' }, 'Fluides'],
  ['Loi de Mariotte', 'P₁V₁ = P₂V₂', 'P', (x) => (x.Q * x.W) / x.V, { P: 'P₁ (Pa)', V: 'V₁ (L)', Q: 'P₂ (Pa)', W: 'V₂ (L)' }, 'Fluides'],
  ['Statique des fluides', 'ΔP = ρ × g × h', 'D', (x) => x.ρ * x.g * x.h, { D: 'Différence de pression (Pa)', ρ: 'Masse volumique (kg/m³)', g: 'Pesanteur (N/kg)', h: 'Profondeur (m)' }, 'Fluides'],
  ['Poussée d’Archimède', 'F = ρ × V × g', 'F', (x) => x.ρ * x.V * x.g, { F: 'Poussée (N)', ρ: 'Masse volumique du fluide (kg/m³)', V: 'Volume immergé (m³)', g: 'Pesanteur (N/kg)' }, 'Fluides'],
]);
export const meca = (zone) => formules(zone, [
  ['Rapport de réduction', 'r = Z₁ / Z₂', 'r', (x) => x.Z / x.Y, { r: 'Rapport (N₂ / N₁)', Z: 'Dents de la roue menante', Y: 'Dents de la roue menée' }, 'Transmission'],
  ['Vitesse de sortie', 'N₂ = r × N₁', 'S', (x) => x.r * x.N, { S: 'Vitesse de sortie (tr/min)', r: 'Rapport', N: 'Vitesse d’entrée (tr/min)' }, 'Transmission'],
  ['Vitesse angulaire', 'ω = 2πN / 60', 'ω', (x) => (2 * Math.PI * x.N) / 60, { ω: 'Vitesse angulaire (rad/s)', N: 'Vitesse de rotation (tr/min)' }, 'Transmission'],
  ['Puissance mécanique', 'P = C × ω', 'P', (x) => x.C * x.ω, { P: 'Puissance (W)', C: 'Couple (N·m)', ω: 'Vitesse angulaire (rad/s)' }, 'Puissance'],
  ['Vitesse d’un point', 'v = R × ω', 'v', (x) => x.R * x.ω, { v: 'Vitesse (m/s)', R: 'Rayon (m)', ω: 'Vitesse angulaire (rad/s)' }, 'Transmission'],
  ['Puissance de translation', 'P = F × v', 'P', (x) => x.F * x.v, { P: 'Puissance (W)', F: 'Force (N)', v: 'Vitesse (m/s)' }, 'Puissance'],
  ['Rendement', 'η = Pu / Pa', 'η', (x) => x.U / x.A, { η: 'Rendement', U: 'Puissance utile (W)', A: 'Puissance absorbée (W)' }, 'Puissance'],
  ['Moment d’une force', 'M = F × d', 'M', (x) => x.F * x.d, { M: 'Moment (N·m)', F: 'Force (N)', d: 'Bras de levier (m)' }, 'Statique'],
  ['Contrainte', 'σ = F / S', 'σ', (x) => x.F / x.S, { σ: 'Contrainte (MPa)', F: 'Force (N)', S: 'Section (mm²)' }, 'Statique'],
  ['Autonomie d’une batterie', 't = Q / I', 't', (x) => x.Q / x.I, { t: 'Autonomie (h)', Q: 'Capacité (Ah)', I: 'Courant (A)' }, 'Énergie'],
  ['Résistance de protection', 'R = (E − U) / I', 'R', (x) => (x.E - x.U) / x.I, { R: 'Résistance (Ω)', E: 'Alimentation (V)', U: 'Tension de la DEL (V)', I: 'Courant (A)' }, 'Énergie'],
  ['Résolution d’un capteur', 'q = U / 2ⁿ', 'q', (x) => x.U / 2 ** x.n, { q: 'Quantum (V)', U: 'Pleine échelle (V)', n: 'Nombre de bits' }, 'Énergie'],
]);

// ═══ Tableau périodique ═══
export function periodique(zone) {
  const info = h('section', { class: 'tuile aplat lab-element', 'aria-live': 'polite' });
  const grille = h('div', { class: 'lab-periodique' });
  let sel = ELEMENTS[5];
  const montrer = (e) => { sel = e; info.className = `tuile aplat lab-element t-${FAMILLES[e.f][1]}`; fill(info, h('b', {}, e.s), h('div', {}, h('h2', {}, e.n), h('p', {}, FAMILLES[e.f][0])), h('dl', {}, [['Numéro atomique', e.z], ['Masse molaire', `${nb(e.m)} g/mol`], ['Période', e.p], ['Colonne', e.g || '–'], ['Électrons', e.z]].map(([a, b]) => h('div', {}, h('dt', {}, a), h('dd', {}, b))))); for (const b of grille.children) b.setAttribute('aria-pressed', String(b.dataset.z === String(e.z))); };
  for (const e of ELEMENTS) grille.append(h('button', { type: 'button', class: `t-${FAMILLES[e.f][1]}`, 'data-z': e.z, 'aria-label': e.n, style: `grid-column:${e.x};grid-row:${e.y}`, onclick: () => montrer(e) }, h('small', {}, e.z), h('b', {}, e.s)));
  const z2 = h('div', {});
  const tabl = h('div', {}, info, h('div', { class: 'lab-defile' }, grille), h('div', { class: 'lab-familles' }, Object.values(FAMILLES).map(([n, t]) => h('span', { class: `t-${t}` }, h('i', {}), n))));
  const quizz = () => quiz(z2, () => { const l = ELEMENTS.slice(0, 54); const e = pris(l); const f = []; while (f.length < 3) { const k = pris(l); if (k !== e && !f.includes(k)) f.push(k); } return Math.random() < 0.5 ? { q: `Quel est le symbole de : ${e.n.toLowerCase()} ?`, reps: [e, ...f].map((k) => k.s), bon: e.s, exp: `${e.n}, numéro ${e.z}` } : { q: `Quel élément a pour symbole ${e.s} ?`, reps: [e, ...f].map((k) => k.n), bon: e.n, exp: `${e.n}, numéro ${e.z}` }; });
  const corps = h('div', {}, tabl);
  fill(zone, h('div', { style: 'margin-bottom:16px' }, choix([['t', 'Le tableau'], ['q', 'M’interroger']], 't', (v) => { if (v === 'q') { fill(corps, z2); quizz(); } else fill(corps, tabl); }, 'Mode')), corps);
  montrer(sel);
}

// ═══ Équilibreur ═══
export function equilibre(zone) {
  const i = saisie({ value: 'C3H8 + O2 -> CO2 + H2O', autocomplete: 'off', spellcheck: 'false', oninput: () => maj() });
  const out = h('div', { 'aria-live': 'polite' });
  const cote = (l) => l.map(([k, f], n) => [n ? h('span', { class: 'plus' }, '+') : null, h('span', {}, k > 1 ? h('b', {}, k) : null, joliFormule(f))]);
  function maj() { try { const r = equilibrer(i.value); fill(out, h('section', { class: 'tuile aplat t-vert lab-reaction' }, cote(r.gauche), h('span', { class: 'plus' }, '→'), cote(r.droite)), h('p', { class: 'discret', style: 'margin-top:12px' }, 'Les atomes et les charges sont conservés.')); i.removeAttribute('aria-invalid'); } catch (e) { fill(out, h('p', { class: 'lab-rendu' }, e.message)); i.setAttribute('aria-invalid', 'true'); } }
  fill(zone, h('div', { class: 'carte form', style: 'margin-bottom:16px' }, champ('La réaction', i, { aide: 'Une flèche s’écrit ->. Pour un ion : Fe^3+, SO4^2-, H+.' }), h('div', { class: 'cats', style: 'margin:0' }, ['H2 + O2 -> H2O', 'Fe + O2 -> Fe2O3', 'CH4 + O2 -> CO2 + H2O', 'Cu + Ag+ -> Cu^2+ + Ag', 'MnO4- + Fe^2+ + H+ -> Mn^2+ + Fe^3+ + H2O', 'Al + HCl -> AlCl3 + H2'].map((t) => h('button', { type: 'button', onclick: () => { i.value = t; maj(); } }, t)))), out);
  maj();
}
export function molaire(zone) {
  const i = saisie({ value: 'C6H12O6', autocomplete: 'off', spellcheck: 'false', oninput: () => maj() });
  const m = saisie({ value: '10', autocomplete: 'off', oninput: () => maj() });
  const out = h('div', { class: 'deux', 'aria-live': 'polite' });
  function maj() {
    const f = lireFormule(i.value.trim());
    const inconnu = f && Object.keys(f.atomes).find((k) => !masse(k));
    if (!f || inconnu || !Object.keys(f.atomes).length) { fill(out, h('p', { class: 'lab-rendu' }, inconnu ? `L’élément « ${inconnu} » n’existe pas.` : 'Écris une formule, par exemple H2O ou Ca(OH)2.')); return; }
    const l = Object.entries(f.atomes).map(([k, n]) => [k, n, masse(k), n * masse(k)]);
    const M = l.reduce((a, x) => a + x[3], 0);
    const g = lire(m.value);
    fill(out, h('div', { class: 'pile-v' }, resultat(joliFormule(i.value.trim()), nb(M), 'g/mol', 't-vert'), g !== null && g > 0 ? h('div', { class: 'carte' }, h('p', {}, `${nb(g)} g, c’est ${nb(g / M)} mol, soit ${nb((g / M) * 6.022e23, 4)} entités.`)) : null), carte('Le détail', tableau(['Élément', 'Nombre', 'Masse molaire', 'Total', 'Part en masse'], l.map(([k, n, u, t]) => [k, n, nb(u), nb(t), `${nb((t / M) * 100, 3)} %`]))));
  }
  fill(zone, h('div', { class: 'carte', style: 'margin-bottom:16px' }, h('div', { class: 'duo' }, champ('Formule', i), champ('Masse, en grammes', m))), out);
  maj();
}

// ═══ Circuit ═══
export function circuit(zone) {
  let mode = 'serie';
  const U = curseur('Pile', { min: 1, max: 24, val: 12, unite: 'V' }, () => maj());
  const A = curseur('Résistance R₁', { min: 10, max: 1000, pas: 10, val: 100, unite: 'Ω' }, () => maj());
  const B = curseur('Résistance R₂', { min: 10, max: 1000, pas: 10, val: 220, unite: 'Ω' }, () => maj());
  const out = h('div', {});
  let t = 0;
  let I = 0;
  const d = toile((x, W, H, c) => {
    const [g, dr, hb, bb] = [60, W - 60, 50, H - 50];
    const fil = c('encre2');
    const res = (cx, cy, vert, nom) => { const [w, e] = vert ? [26, 64] : [64, 26]; x.fillStyle = '#ff9646'; x.beginPath(); x.roundRect(cx - w / 2, cy - e / 2, w, e, 6); x.fill(); ecrit(x, '#141417', nom, cx, cy + 5, 'center'); };
    trait(x, fil, 3, [[g, hb], [dr, hb], [dr, bb], [g, bb], [g, hb]]);
    if (mode === 'deriv') trait(x, fil, 3, [[W / 2, hb], [W / 2, bb]]);
    x.fillStyle = c('feuille'); x.fillRect(g - 24, H / 2 - 9, 48, 18);
    trait(x, '#ffd43b', 4, [[g - 22, H / 2 - 8], [g + 22, H / 2 - 8]]); trait(x, '#ffd43b', 8, [[g - 11, H / 2 + 9], [g + 11, H / 2 + 9]]);
    ecrit(x, c('encre'), `${U.val} V`, g + 30, H / 2 + 5);
    if (mode === 'serie') { res(W / 2, hb, false, 'R₁'); res(dr, H / 2, true, 'R₂'); } else { res(W / 2, H / 2, true, 'R₁'); res(dr, H / 2, true, 'R₂'); }
    const tour = [[g, H / 2 - 20], [g, hb], [dr, hb], [dr, bb], [g, bb], [g, H / 2 + 20]];
    const lg = tour.slice(1).map((p, i) => Math.hypot(p[0] - tour[i][0], p[1] - tour[i][1])); const tot = lg.reduce((a, b) => a + b, 0);
    for (let k = 0; k < 16; k++) { let u = ((k / 16) * tot + t) % tot; let i = 0; while (u > lg[i]) u -= lg[i++]; const [p, q] = [tour[i], tour[i + 1]]; point(x, '#6d8dff', p[0] + ((q[0] - p[0]) * u) / lg[i], p[1] + ((q[1] - p[1]) * u) / lg[i], 5); }
  }, { hauteur: 340, label: 'Circuit électrique' });
  const anime = () => { if (!d.el.isConnected) return; t += Math.min(6, 0.3 + I * 12); if (!document.hidden && !matchMedia('(prefers-reduced-motion: reduce)').matches) d.redessine(); requestAnimationFrame(anime); };
  function maj() {
    const [u, a, b] = [U.val, A.val, B.val];
    const R = mode === 'serie' ? a + b : (a * b) / (a + b);
    I = u / R;
    const m = (v) => `${nb(v * 1000, 4)} mA`;
    fill(out, tableau(['', 'R₁', 'R₂', 'Total'], [['Résistance', `${a} Ω`, `${b} Ω`, `${nb(R, 4)} Ω`], ['Tension', `${nb(mode === 'serie' ? I * a : u, 4)} V`, `${nb(mode === 'serie' ? I * b : u, 4)} V`, `${u} V`], ['Intensité', m(mode === 'serie' ? I : u / a), m(mode === 'serie' ? I : u / b), m(I)], ['Puissance', `${nb(mode === 'serie' ? I * I * a : (u * u) / a, 3)} W`, `${nb(mode === 'serie' ? I * I * b : (u * u) / b, 3)} W`, `${nb(u * I, 3)} W`]]), h('p', { class: 'lab-rendu ok' }, mode === 'serie' ? 'En série : l’intensité est la même partout, les tensions s’ajoutent.' : 'En dérivation : la tension est la même partout, les intensités s’ajoutent.'));
    d.redessine();
  }
  fill(zone, h('div', { style: 'margin-bottom:16px' }, choix([['serie', 'En série'], ['deriv', 'En dérivation']], mode, (v) => { mode = v; maj(); }, 'Montage')), h('div', { class: 'deux' }, carte(null, d.el), carte('Réglages', U, A, B, out)));
  maj();
  requestAnimationFrame(anime);
}

// ═══ Lentille ═══
export function lentille(zone) {
  const F = curseur('Distance focale f′', { min: 5, max: 30, val: 12, unite: 'cm' }, () => maj());
  const D = curseur('Distance de l’objet', { min: 2, max: 60, val: 30, unite: 'cm' }, () => maj());
  const T = curseur('Taille de l’objet', { min: 2, max: 12, val: 8, unite: 'cm' }, () => maj());
  const out = h('p', { class: 'lab-rendu ok', 'aria-live': 'polite' });
  const d = toile((x, W, H, c) => {
    const [X0, Y0] = [W / 2, H / 2]; const e = Math.min(W / 140, H / 60); const [f, o, t] = [F.val, D.val, T.val];
    trait(x, c('trait2'), 1.5, [[0, Y0], [W, Y0]]);
    trait(x, '#9db2ff', 3, [[X0, 18], [X0, H - 18]]); for (const [y, s1] of [[18, 1], [H - 18, -1]]) trait(x, '#9db2ff', 3, [[X0 - 9, y + 10 * s1], [X0, y], [X0 + 9, y + 10 * s1]]);
    for (const [k, n] of [[-f, 'F'], [f, 'F′']]) { point(x, '#ffd43b', X0 + k * e, Y0, 5); ecrit(x, c('encre'), n, X0 + k * e, Y0 + 20, 'center'); }
    const A = [X0 - o * e, Y0 - t * e];
    const fl = (a, b, coul, y, p) => { trait(x, coul, 4, [[a, b], [a, y]], p); const s1 = Math.sign(b - y) || 1; trait(x, coul, 4, [[a - 7, y + 10 * s1], [a, y], [a + 7, y + 10 * s1]], p); };
    fl(A[0], Y0, '#3ecf7f', A[1]);
    ecrit(x, c('encre2'), 'Objet', A[0], Y0 + 20, 'center');
    const g = o === f ? null : (f * o) / (o - f);
    const loin = W;
    const rayon = (y1, coul) => { trait(x, coul, 2, [A, [X0, y1]]); if (g === null) { const pente = (Y0 - A[1]) / (X0 - A[0]); trait(x, coul, 2, [[X0, y1], [loin, y1 + pente * (loin - X0)]]); return; } const im = [X0 + g * e, Y0 + (t * g * e) / o]; const pente = (im[1] - y1) / (im[0] - X0); trait(x, coul, 2, [[X0, y1], [loin, y1 + pente * (loin - X0)]]); if (g < 0) trait(x, coul, 1.5, [[X0, y1], im], [5, 5]); };
    rayon(A[1], '#ff6b5e'); rayon(Y0, '#ffd43b');
    if (g !== null && Math.abs(g) < 400) { const ix = X0 + g * e; const iy = Y0 + (t * g * e) / o; fl(ix, Y0, '#ff84c0', iy, g < 0 ? [6, 5] : undefined); ecrit(x, '#ff84c0', 'Image', ix, iy + (g > 0 ? 18 : -10), 'center'); }
  }, { hauteur: 380, label: 'Rayons à travers une lentille convergente' });
  function maj() { const [f, o] = [F.val, D.val]; const g = o === f ? null : (f * o) / (o - f); const gm = g === null ? 0 : g / o; out.textContent = g === null ? 'L’objet est au foyer : l’image est à l’infini.' : `Image ${g > 0 ? 'réelle et renversée' : 'virtuelle et droite'}, à ${nb(Math.abs(g), 4)} cm de la lentille, ${Math.abs(gm) > 1.001 ? `${nb(Math.abs(gm), 3)} fois plus grande` : Math.abs(gm) < 0.999 ? `${nb(1 / Math.abs(gm), 3)} fois plus petite` : 'de même taille'}.`; d.redessine(); }
  fill(zone, h('div', { class: 'carte' }, d.el, out, h('div', { class: 'duo trio' }, F, D, T)));
  maj();
}

// ═══ pH ═══
export function ph(zone) {
  const CH = [[0, '#ff6b5e', 'Acide de batterie'], [1, '#ff7f50', 'Suc gastrique'], [2, '#f47f2a', 'Jus de citron'], [3, '#f8a32a', 'Vinaigre, soda'], [4, '#fbc531', 'Jus de tomate'], [5, '#e8d93a', 'Café'], [6, '#b9d84a', 'Lait'], [7, '#6ccb5f', 'Eau pure'], [8, '#37b487', 'Eau de mer'], [9, '#2b9fb0', 'Bicarbonate'], [10, '#2f84c9', 'Savon'], [11, '#3d5bb8', 'Ammoniaque'], [12, '#5a50b4', 'Eau de chaux'], [13, '#6b3fa3', 'Eau de Javel'], [14, '#5c2d83', 'Soude']];
  const out = h('div', {});
  const cur = curseur('pH', { min: 0, max: 14, pas: 0.1, val: 3 }, () => maj());
  const tube = h('div', { class: 'lab-ph' }, CH.map(([v, c]) => h('button', { type: 'button', style: `background:${c}`, 'aria-label': `pH ${v}`, onclick: () => { cur.val = v; maj(); } }, v)));
  function maj() { const p = cur.val; const c = CH[Math.round(p)]; const n = p < 6.95 ? 'Acide' : p > 7.05 ? 'Basique' : 'Neutre'; fill(out, h('div', { class: 'resumes' }, resultat(n, `${nb(p)}`, `comme : ${c[2].toLowerCase()}`, n === 'Acide' ? 't-rouge' : n === 'Neutre' ? 't-vert' : 't-violet'), resultat('[H₃O⁺]', nb(10 ** -p, 3), 'mol/L', 't-jaune'), resultat('[HO⁻]', nb(10 ** (p - 14), 3), 'mol/L à 25 °C', 't-bleu')), tableau(['Indicateur coloré', 'Sa couleur ici'], [['Hélianthine (3,1 à 4,4)', p < 3.1 ? 'rouge' : p < 4.4 ? 'orange' : 'jaune'], ['BBT (6,0 à 7,6)', p < 6 ? 'jaune' : p < 7.6 ? 'vert' : 'bleu'], ['Phénolphtaléine (8,2 à 10)', p < 8.2 ? 'incolore' : p < 10 ? 'rose pâle' : 'rose vif']])); }
  fill(zone, h('div', { class: 'carte', style: 'margin-bottom:16px' }, tube, cur), out);
  maj();
}

// ═══ Tir ═══
export function projectile(zone) {
  const V = curseur('Vitesse de départ', { min: 5, max: 50, val: 25, unite: 'm/s' }, () => maj());
  const A = curseur('Angle', { min: 5, max: 90, val: 45, unite: '°' }, () => maj());
  const H0 = curseur('Hauteur de départ', { min: 0, max: 30, val: 0, unite: 'm' }, () => maj());
  let g = 9.81;
  const out = h('div', { class: 'resumes' });
  const calc = () => { const a = (A.val * Math.PI) / 180; const [vx, vy] = [V.val * Math.cos(a), V.val * Math.sin(a)]; const t = (vy + Math.sqrt(vy * vy + 2 * g * H0.val)) / g; return { vx, vy, t, x: vx * t, h: H0.val + (vy * vy) / (2 * g) }; };
  const d = toile((x, W, H, c) => { const r = calc(); const { X, Y } = repere(x, W, H, c, { x0: 0, x1: Math.max(r.x, 5) * 1.08, y0: 0, y1: Math.max(r.h, 3) * 1.15, nx: 'distance (m)', ny: 'hauteur (m)' }); const pts = []; for (let i = 0; i <= 120; i++) { const t = (r.t * i) / 120; pts.push([X(r.vx * t), Y(H0.val + r.vy * t - (g * t * t) / 2)]); } trait(x, '#ff6b5e', 4, pts); for (let i = 0; i <= 10; i++) point(x, '#ffd43b', ...pts[i * 12], 5); }, { hauteur: 380, label: 'Trajectoire' });
  function maj() { const r = calc(); fill(out, resultat('Portée', nb(r.x, 4), 'mètres', 't-rouge'), resultat('Hauteur max', nb(r.h, 4), 'mètres', 't-jaune'), resultat('Durée', nb(r.t, 3), 'secondes', 't-vert')); d.redessine(); }
  fill(zone, h('div', { style: 'margin-bottom:16px' }, choix([['9.81', 'Terre'], ['1.62', 'Lune'], ['3.71', 'Mars'], ['24.8', 'Jupiter']], '9.81', (v) => { g = Number(v); maj(); }, 'Où')), h('div', { class: 'deux g' }, carte(null, d.el), carte('Réglages', V, A, H0, h('p', { class: 'discret petit' }, 'Sans frottement de l’air.'))), h('div', { style: 'margin-top:16px' }, out));
  maj();
}

// ═══ Ondes ═══
export function ondes(zone) {
  const A = curseur('Amplitude', { min: 5, max: 100, val: 60, unite: '%' }, () => d.redessine());
  const L = curseur('Longueur d’onde', { min: 20, max: 200, val: 90, unite: 'cm' }, () => maj());
  const F = curseur('Fréquence', { min: 0.2, max: 3, pas: 0.1, val: 0.8, unite: 'Hz' }, () => maj());
  const out = h('p', { class: 'lab-rendu ok' });
  const t0 = performance.now();
  const d = toile((x, W, H, c) => { const t = (performance.now() - t0) / 1000; trait(x, c('trait2'), 1.5, [[0, H / 2], [W, H / 2]]); const y = (p) => H / 2 - Math.sin(2 * Math.PI * (p / (L.val * 2.4) - F.val * t)) * (H / 2 - 20) * (A.val / 100); const pts = []; for (let p = 0; p <= W; p += 3) pts.push([p, y(p)]); trait(x, '#6d8dff', 4, pts); point(x, '#ff84c0', W / 3, y(W / 3), 9); const l = L.val * 2.4; trait(x, '#ffd43b', 2, [[30, H - 14], [30 + l, H - 14]]); ecrit(x, c('encre'), 'λ', 30 + l / 2, H - 20, 'center'); }, { hauteur: 300, label: 'Onde progressive' });
  const anime = () => { if (!d.el.isConnected) return; if (!document.hidden) d.redessine(); if (!matchMedia('(prefers-reduced-motion: reduce)').matches) requestAnimationFrame(anime); };
  const maj = () => { out.textContent = `Période T = ${nb(1 / F.val, 3)} s, célérité v = λ × f = ${nb((L.val / 100) * F.val, 3)} m/s.`; d.redessine(); };
  fill(zone, h('div', { class: 'carte' }, d.el, out, h('div', { class: 'duo trio' }, A, L, F), h('p', { class: 'discret petit' }, 'Le point rose monte et descend sur place : une onde transporte de l’énergie, pas de matière.')));
  maj();
  requestAnimationFrame(anime);
}

// ═══ Radioactivité ═══
export function noyaux(zone) {
  const L = [['Carbone 14', 5730, 'ans'], ['Iode 131', 8.02, 'jours'], ['Césium 137', 30.1, 'ans'], ['Uranium 238', 4.468, 'milliards d’années'], ['Cobalt 60', 5.27, 'ans'], ['Radon 222', 3.82, 'jours'], ['Technétium 99m', 6.01, 'heures'], ['Plutonium 239', 24100, 'ans']];
  let n = L[0];
  const p = curseur('Ce qu’il reste', { min: 1, max: 100, val: 25, unite: '%' }, () => maj());
  const out = h('div', { class: 'pile-v' });
  const d = toile((x, W, H, c) => { const { X, Y } = repere(x, W, H, c, { x0: 0, x1: n[1] * 6, y0: 0, y1: 100, nx: n[2], ny: '% restant' }); const pts = []; for (let i = 0; i <= 200; i++) { const t = (n[1] * 6 * i) / 200; pts.push([X(t), Y(100 * 0.5 ** (t / n[1]))]); } trait(x, '#3ecf7f', 4, pts); const t = -n[1] * Math.log2(p.val / 100); if (t <= n[1] * 6) { trait(x, '#ff84c0', 2, [[X(0), Y(p.val)], [X(t), Y(p.val)], [X(t), Y(0)]], [6, 5]); point(x, '#ff84c0', X(t), Y(p.val), 7); } }, { hauteur: 360, label: 'Décroissance radioactive' });
  function maj() { const t = -n[1] * Math.log2(p.val / 100); fill(out, resultat('Temps écoulé', nb(Math.abs(t), 4), n[2], 't-vert'), carte(null, h('p', {}, `Demi-vie : ${nb(n[1])} ${n[2]}. Constante λ = ln(2) / t½ = ${nb(Math.LN2 / n[1], 3)} par unité de temps.`), p)); d.redessine(); }
  const sel = h('div', { class: 'cats' });
  const rendre = () => { fill(sel, L.map((x) => h('button', { type: 'button', 'aria-pressed': String(x === n), onclick: () => { n = x; rendre(); maj(); } }, x[0]))); };
  rendre();
  fill(zone, sel, h('div', { class: 'deux g' }, carte(null, d.el), out));
  maj();
}
export const ions = (zone, ctx) => apprendre(zone, ctx, { items: IONS, nom: 'Ions et molécules', question: 'Quelle est la formule ?' });

// ═══ SVT ═══
const el = (cx, cy, rx, ry, f, o = {}) => s('ellipse', { cx, cy, rx, ry, fill: f, ...o });
const ch = (d, f, o = {}) => s('path', { d, fill: f, ...o });
const tr = (d, c, w) => s('path', { d, fill: 'none', stroke: c, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
export const schemas = (zone, ctx) => legender(zone, ctx, [
  ['Cellule animale', { vue: [600, 420], formes: () => [el(300, 210, 275, 190, '#ffc9a3', { stroke: '#d96a1c', 'stroke-width': 8 }), el(330, 205, 88, 80, '#c8aefc', { stroke: '#6333c4', 'stroke-width': 5 }), el(345, 200, 26, 24, '#6333c4'), el(130, 170, 48, 22, '#ff8b80', { stroke: '#bd2619', 'stroke-width': 4, transform: 'rotate(-25 130 170)' }), tr('M98 182l12-14 12 12 14-18 12 12 14-16', '#bd2619', 4), el(200, 320, 46, 20, '#ff8b80', { stroke: '#bd2619', 'stroke-width': 4 }), tr('M170 320l14-10 14 12 14-12 14 10', '#bd2619', 4), tr('M440 120q40 10 60 45M430 145q40 10 56 45M420 170q38 12 48 42', '#1c8f88', 8), tr('M440 280q30-24 60 0M436 300q34-26 68 0M432 320q38-28 76 0', '#0f7a41', 9), ...[[240, 110], [265, 95], [230, 135], [400, 340], [375, 355], [350, 340], [110, 250], [130, 270]].map(([x, y]) => el(x, y, 5, 5, '#141417'))], points: [[575, 180, 'Membrane plasmique', 'Entoure la cellule et contrôle ce qui entre et ce qui sort'], [360, 240, 'Noyau', 'Contient l’ADN, l’information génétique'], [372, 178, 'Nucléole', 'Zone du noyau où se fabriquent les ribosomes'], [130, 130, 'Mitochondrie', 'Produit l’énergie de la cellule par la respiration'], [480, 145, 'Réticulum endoplasmique', 'Fabrique et transporte des protéines et des lipides'], [470, 262, 'Appareil de Golgi', 'Trie et expédie les protéines'], [250, 122, 'Ribosome', 'Assemble les protéines à partir de l’ARN messager'], [290, 350, 'Cytoplasme', 'Le milieu qui remplit la cellule']] }],
  ['Cellule végétale', { vue: [600, 420], formes: () => [s('rect', { x: 20, y: 20, width: 560, height: 380, rx: 22, fill: '#bfe3a0', stroke: '#2f6b1d', 'stroke-width': 14 }), s('rect', { x: 34, y: 34, width: 532, height: 352, rx: 16, fill: '#dff2c8', stroke: '#6aa84f', 'stroke-width': 4 }), ch('M180 120q130-60 250 0q50 90 0 180q-130 60-250 0q-40-90 0-180z', '#a8dcf5', { stroke: '#2f84c9', 'stroke-width': 4 }), el(500, 110, 48, 44, '#c8aefc', { stroke: '#6333c4', 'stroke-width': 5 }), el(508, 108, 15, 14, '#6333c4'), ...[[100, 90], [110, 220], [300, 355], [470, 340]].flatMap(([x, y]) => [el(x, y, 40, 22, '#3ecf7f', { stroke: '#0d6d39', 'stroke-width': 4 }), tr(`M${x - 20} ${y}h40M${x - 14} ${y - 9}h28M${x - 14} ${y + 9}h28`, '#0d6d39', 3)]), el(110, 330, 36, 18, '#ff8b80', { stroke: '#bd2619', 'stroke-width': 4 })], points: [[22, 200, 'Paroi', 'Enveloppe rigide en cellulose, autour de la membrane'], [566, 250, 'Membrane plasmique', 'Contrôle les échanges avec l’extérieur'], [300, 200, 'Vacuole', 'Grande réserve d’eau et de sels minéraux'], [100, 60, 'Chloroplaste', 'Fait la photosynthèse grâce à la chlorophylle'], [500, 145, 'Noyau', 'Contient l’ADN'], [110, 362, 'Mitochondrie', 'Produit l’énergie par la respiration']] }],
  ['Cœur', { vue: [560, 480], formes: () => [ch('M190 150V40h46v120z', '#6d8dff'), ch('M150 330V470h44V320z', '#6d8dff'), ch('M260 190Q250 40 340 44Q420 50 410 150L366 150Q372 90 340 88Q304 88 306 190z', '#ff6b5e'), ch('M290 190L350 70L470 90V130L370 120L330 200z', '#6d8dff', { opacity: '.85' }), ch('M130 170Q90 250 150 340Q220 440 300 460Q420 420 450 280Q460 190 400 160Q320 140 280 190Q200 120 130 170z', '#e98a8a', { stroke: '#8d2727', 'stroke-width': 6 }), ch('M150 190Q200 160 258 200L258 258Q200 270 146 250z', '#6d8dff'), ch('M150 276Q200 290 258 280L262 400Q190 380 150 310z', '#4a66d9'), ch('M300 200Q360 160 420 190Q440 220 430 250L302 258z', '#ff8b80'), ch('M302 280L428 272Q420 370 312 424z', '#d93a2e'), tr('M278 200V440', '#8d2727', 12), ...[200, 222].map((y) => tr(`M420 ${y}H520`, '#ff6b5e', 14))], points: [[200, 225, 'Oreillette droite', 'Reçoit le sang pauvre en dioxygène venu du corps'], [205, 335, 'Ventricule droit', 'Envoie le sang pauvre en dioxygène vers les poumons'], [365, 222, 'Oreillette gauche', 'Reçoit le sang riche en dioxygène venu des poumons'], [355, 335, 'Ventricule gauche', 'Envoie le sang riche en dioxygène dans tout le corps'], [340, 64, 'Aorte', 'Grosse artère qui part vers tous les organes'], [448, 108, 'Artère pulmonaire', 'Emmène le sang vers les poumons'], [212, 60, 'Veine cave supérieure', 'Ramène le sang du haut du corps'], [172, 450, 'Veine cave inférieure', 'Ramène le sang du bas du corps'], [508, 212, 'Veines pulmonaires', 'Ramènent des poumons le sang riche en dioxygène'], [278, 370, 'Cloison', 'Sépare le cœur droit du cœur gauche']] }],
  ['ADN', { vue: [520, 460], formes: () => { const out = []; const P = [['A', '#ff6b5e', 'T', '#ffd43b'], ['G', '#3ecf7f', 'C', '#6d8dff'], ['T', '#ffd43b', 'A', '#ff6b5e'], ['C', '#6d8dff', 'G', '#3ecf7f'], ['A', '#ff6b5e', 'T', '#ffd43b']]; P.forEach(([a, ca, b, cb], i) => { const y = 60 + i * 80; out.push(s('rect', { x: 130, y, width: 122, height: 44, fill: ca }), s('rect', { x: 262, y, width: 122, height: 44, fill: cb })); for (const [t, x] of [[a, 190], [b, 322]]) { const e = s('text', { x, y: y + 30, 'text-anchor': 'middle', class: 'lab-base' }); e.textContent = t; out.push(e); } for (let k = 0; k < (a === 'G' || a === 'C' ? 3 : 2); k++) out.push(tr(`M253 ${y + 10 + k * 12}h8`, '#141417', 3)); for (const x of [96, 384]) out.push(s('rect', { x, y: y + 2, width: 36, height: 40, rx: 8, fill: '#d9d9e0', stroke: '#5e5e69', 'stroke-width': 3 })); for (const x of [78, 436]) { out.push(el(x, y + 22, 16, 16, '#b08cff', { stroke: '#6333c4', 'stroke-width': 3 })); if (i < 4) out.push(tr(`M${x} ${y + 40}v42`, '#6333c4', 5)); } }); return out; }, points: [[322, 22, 'Nucléotide', 'L’unité de l’ADN : un phosphate, un sucre et une base'], [470, 162, 'Groupe phosphate', 'Relie les sucres entre eux'], [402, 82, 'Désoxyribose', 'Le sucre de l’ADN'], [160, 82, 'Adénine', 'Base qui s’associe toujours à la thymine'], [352, 82, 'Thymine', 'Base qui s’associe toujours à l’adénine'], [160, 162, 'Guanine', 'Base qui s’associe toujours à la cytosine'], [352, 162, 'Cytosine', 'Base qui s’associe toujours à la guanine'], [257, 282, 'Liaisons hydrogène', 'Tiennent les deux brins ensemble : 2 entre A et T, 3 entre G et C']] }],
  ['Neurone', { vue: [640, 340], formes: () => [tr('M120 170L40 70M120 170L30 170M120 170L50 280M70 108L30 120M62 170L30 205M85 220L90 270M120 170L140 60M140 60L110 25M140 60L175 30', '#ff9646', 12), el(130, 170, 66, 58, '#ffab6b', { stroke: '#9a4a05', 'stroke-width': 5 }), el(128, 168, 24, 22, '#6333c4'), tr('M190 170H520', '#ff9646', 14), ...[215, 300, 385, 470].map((x) => s('rect', { x, y: 148, width: 66, height: 44, rx: 22, fill: '#ffe27a', stroke: '#8a6a00', 'stroke-width': 4 })), tr('M536 170L590 110M536 170L600 170M536 170L590 235', '#ff9646', 10), ...[[596, 104], [608, 170], [596, 241]].map(([x, y]) => el(x, y, 14, 14, '#ff6b5e'))], points: [[50, 92, 'Dendrites', 'Reçoivent les messages des autres neurones'], [165, 205, 'Corps cellulaire', 'Contient le noyau et fait vivre le neurone'], [128, 150, 'Noyau', 'Contient l’ADN du neurone'], [292, 212, 'Axone', 'Prolongement qui conduit le message nerveux'], [420, 135, 'Gaine de myéline', 'Isole l’axone et accélère le message'], [566, 70, 'Terminaison synaptique', 'Transmet le message à la cellule suivante par des neurotransmetteurs']] }],
  ['Œil', { vue: [600, 420], formes: () => [ch('M470 190h130v60H470z', '#ffd43b', { stroke: '#8a6a00', 'stroke-width': 4 }), el(300, 210, 190, 180, '#f7f7f5', { stroke: '#5e5e69', 'stroke-width': 8 }), s('path', { d: 'M222 60A178 168 0 1 1 222 360', fill: 'none', stroke: '#ff6b5e', 'stroke-width': 10 }), el(310, 210, 150, 142, '#cfe6ff'), ch('M140 135Q60 210 140 285Q122 210 140 135z', '#a8dcf5', { stroke: '#2f84c9', 'stroke-width': 5 }), tr('M172 100V176M172 244V320', '#16864a', 14), el(196, 210, 26, 58, '#fff3c4', { stroke: '#8a6a00', 'stroke-width': 4 })], points: [[112, 210, 'Cornée', 'Surface transparente à l’avant de l’œil'], [172, 138, 'Iris', 'Partie colorée, règle la quantité de lumière'], [156, 210, 'Pupille', 'Le trou par où entre la lumière'], [214, 236, 'Cristallin', 'Lentille qui fait la mise au point'], [310, 300, 'Corps vitré', 'Gelée transparente qui remplit l’œil'], [440, 110, 'Rétine', 'Capte la lumière grâce aux cônes et aux bâtonnets'], [560, 220, 'Nerf optique', 'Emmène le message vers le cerveau']] }],
  ['Intérieur de la Terre', { vue: [480, 480], formes: () => [el(240, 240, 230, 230, '#7a5230'), el(240, 240, 216, 216, '#ff9646'), el(240, 240, 165, 165, '#ff6b5e'), el(240, 240, 110, 110, '#ffd43b'), el(240, 240, 52, 52, '#fff3c4')], points: [[240, 17, 'Croûte', 'La couche solide où nous vivons, de 7 à 70 km'], [240, 52, 'Manteau supérieur', 'Roche solide ; avec la croûte, son sommet forme la lithosphère'], [240, 103, 'Manteau inférieur', 'Roche solide mais déformable, agitée de lents mouvements'], [240, 162, 'Noyau externe', 'Fer liquide, à l’origine du champ magnétique'], [240, 240, 'Noyau interne', 'Fer solide, à plus de 5 000 °C']] }],
]);

export function genetique(zone) {
  let deux = false;
  const corps = h('div', {});
  const GEN = { un: ['AA', 'Aa', 'aa'], deux: ['AABB', 'AABb', 'AaBB', 'AaBb', 'AAbb', 'Aabb', 'aaBB', 'aaBb', 'aabb'] };
  const sel = (v) => h('select', { class: 'saisie', onchange: () => maj() }, GEN[deux ? 'deux' : 'un'].map((g) => h('option', { value: g, ...(g === v ? { selected: true } : {}) }, g)));
  let p1; let p2; const out = h('div', {});
  function maj() {
    const r = croiser(p1.value, p2.value);
    const pc = (o) => Object.entries(o).sort((a, b) => b[1] - a[1]).map(([k, n]) => [k, `${n} / ${r.total}`, `${nb((n / r.total) * 100, 4)} %`]);
    fill(out, h('div', { class: 'deux' }, carte('Tableau de croisement', h('div', { class: 'lab-defile' }, h('table', { class: 'lab-table lab-punnett' }, h('thead', {}, h('tr', {}, h('td', {}), r.g2.map((g) => h('th', { scope: 'col' }, g)))), h('tbody', {}, r.grille.map((l, i) => h('tr', {}, h('th', { scope: 'row' }, r.g1[i]), l.map((g) => h('td', { class: /[A-Z]/.test(g[0]) ? 'dom' : '' }, g)))))))), h('div', { class: 'pile-v' }, carte('Génotypes', tableau(['Génotype', 'Cas', 'Probabilité'], pc(r.geno))), carte('Phénotypes', tableau(['Phénotype', 'Cas', 'Probabilité'], pc(r.pheno))))));
  }
  function rendre() { p1 = sel(deux ? 'AaBb' : 'Aa'); p2 = sel(deux ? 'AaBb' : 'Aa'); fill(corps, h('div', { class: 'carte', style: 'margin-bottom:16px' }, h('div', { class: 'duo' }, champ('Parent 1', p1), champ('Parent 2', p2)), h('p', { class: 'discret petit', style: 'margin-top:12px' }, `Majuscule : allèle dominant. Minuscule : allèle récessif.${deux ? ' Les deux gènes sont sur des chromosomes différents.' : ''}`)), out); maj(); }
  fill(zone, h('div', { style: 'margin-bottom:16px' }, choix([['1', 'Un gène'], ['2', 'Deux gènes']], '1', (v) => { deux = v === '2'; rendre(); }, 'Nombre de gènes')), corps);
  rendre();
}
export function adn(zone) {
  const i = saisie({ rows: 2, value: '', spellcheck: 'false', autocapitalize: 'characters', oninput: () => maj() });
  const j = saisie({ rows: 2, spellcheck: 'false', placeholder: 'Facultatif : le même gène, modifié', oninput: () => maj() });
  i.value = 'TACGGACTTCAAGTACCCATT';
  const out = h('div', { class: 'pile-v' });
  const prot = (t) => { const arn = transcrire(t); return { arn, ...traduire(arn) }; };
  const ruban = (r) => h('div', { class: 'lab-codons' }, r.acides.map(([c, a]) => h('span', { class: a === 'STOP' ? 'stop' : a === 'Met' ? 'met' : '' }, h('small', {}, c), h('b', {}, a))));
  const bloc = (titre, t) => { const r = prot(t); return [carte(titre, h('p', { class: 'discret' }, 'ARN messager'), h('p', { class: 'lab-seq' }, r.arn || '–'), h('p', { class: 'discret' }, 'Protéine'), r.debut < 0 ? h('p', {}, 'Pas de codon de départ (AUG) : la traduction ne commence pas.') : ruban(r)), r]; };
  function maj() {
    const [a, r] = bloc('Gène', i.value);
    if (!j.value.trim()) { fill(out, a); return; }
    const [b, q] = bloc('Gène modifié', j.value);
    const A = r.acides.map((x) => x[1]).join(' '); const B = q.acides.map((x) => x[1]).join(' ');
    const sa = transcrire(i.value); const sb = transcrire(j.value);
    fill(out, a, b, h('p', { class: 'lab-rendu ok' }, sa === sb ? 'Les deux gènes sont identiques.' : A === B ? 'Mutation silencieuse : la protéine ne change pas.' : (sa.length - sb.length) % 3 ? 'Décalage du cadre de lecture : toute la suite de la protéine change.' : q.acides.length < r.acides.length && B.endsWith('STOP') ? 'Mutation non-sens : la protéine est raccourcie.' : 'Mutation faux-sens : un acide aminé change.'));
  }
  fill(zone, h('div', { class: 'carte form', style: 'margin-bottom:16px' }, champ('Brin transcrit de l’ADN', i, { aide: 'Uniquement A, T, G et C.' }), champ('Comparer avec une mutation', j, { optionnel: true })), out);
  maj();
}
export const etapesvt = (zone) => ordre(zone, ETAPES_SVT);
export const motsvt = (zone, ctx) => apprendre(zone, ctx, { items: MOTS_SVT, nom: 'Vocabulaire SVT', question: 'Quel est ce mot ?' });
export function sang(zone) {
  const G1 = ['O−', 'O+', 'A−', 'A+', 'B−', 'B+', 'AB−', 'AB+'];
  const peut = (d, r) => [...d.replace(/[−+O]/g, '')].every((x) => r.includes(x)) && !(d.includes('+') && r.includes('−'));
  let g = 'A+';
  const sel = h('div', { class: 'cats' });
  const out = h('div', { class: 'deux' });
  const rendre = () => { fill(sel, G1.map((x) => h('button', { type: 'button', 'aria-pressed': String(x === g), onclick: () => { g = x; rendre(); } }, x))); fill(out, carte(`${g} peut donner à`, h('p', { class: 'lab-gros' }, G1.filter((x) => peut(g, x)).join('  '))), carte(`${g} peut recevoir de`, h('p', { class: 'lab-gros' }, G1.filter((x) => peut(x, g)).join('  '))), carte('Pourquoi ?', h('p', {}, g.startsWith('O') ? 'Les globules O ne portent ni A ni B : le plasma contient des anticorps anti-A et anti-B.' : g.startsWith('AB') ? 'Les globules AB portent A et B : le plasma ne contient ni anti-A ni anti-B.' : `Les globules portent ${g[0]} : le plasma contient des anticorps anti-${g[0] === 'A' ? 'B' : 'A'}.`), h('p', {}, g.includes('+') ? 'Rhésus positif : peut recevoir des deux rhésus.' : 'Rhésus négatif : ne doit recevoir que du négatif.')), carte('Les pièges', h('p', {}, 'O− est le donneur universel de globules rouges, AB+ le receveur universel.'))); };
  fill(zone, sel, out);
  rendre();
}
export { alea, btn, icon };
