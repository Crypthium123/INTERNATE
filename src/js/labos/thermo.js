// La thermodynamique et la cinétique chimique : des molécules qui bougent, des courbes qui se tracent.
import { h, fill, choix, nb, btn, carte, curseur, resultat, toile, trait, point, ecrit, repere, rendreLigne } from './kit.js';
import { MATERIAUX, PAROIS, gazParfait, chauffer, refroidir, flux, concentration, demiVie, arrhenius } from '../logic/thermo.js';

const R = 8.314;
const arrondi = (v, c = 3) => nb(Number(v.toPrecision(c)));
const calme = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.anim === 'non';

/** Une boîte de molécules animées. etat() donne { n, vitesse, largeur (0 à 1), couleurs, reagir } à chaque image. */
function boite(etat, { hauteur = 300, label } = {}) {
  let P = [];
  const d = toile((x, W, H, c) => {
    const e = etat();
    const L = Math.max(60, W * e.largeur);
    while (P.length < e.n) P.push({ x: Math.random() * L, y: Math.random() * H, a: Math.random() * 6.283, s: 0 });
    P.length = Math.min(P.length, e.n);
    x.fillStyle = c('feuille2');
    x.fillRect(0, 0, L, H);
    if (e.largeur < 1) { x.fillStyle = c('encre3'); x.fillRect(L, 0, 10, H); x.fillRect(L + 10, H / 2 - 4, W - L - 10, 8); }
    for (const p of P) {
      if (p.s === 3) continue;
      const v = e.vitesse * (0.6 + 0.8 * ((p.a * 7) % 1));
      if (!calme()) { p.x += Math.cos(p.a) * v; p.y += Math.sin(p.a) * v; }
      if (p.x < 4) { p.x = 4; p.a = Math.PI - p.a; } if (p.x > L - 4) { p.x = L - 4; p.a = Math.PI - p.a; }
      if (p.y < 4) { p.y = 4; p.a = -p.a; } if (p.y > H - 4) { p.y = H - 4; p.a = -p.a; }
    }
    e.reagir?.(P);
    for (const p of P) if (p.s !== 3) point(x, e.couleurs[p.s] || e.couleurs[0], p.x, p.y, p.s === 2 ? 7 : 5);
  }, { hauteur, label });
  const tour = () => { if (!d.el.isConnected) return; if (!document.hidden) d.redessine(); requestAnimationFrame(tour); };
  requestAnimationFrame(tour);
  return d;
}

// ═══ Thermodynamique ═══
export function thermo(zone, ctx) {
  const mem = ctx.memoire('thermo', { mode: 'gaz', n: 1, T: 293, V: 24, mat: 'eau', m: 1, T1: -20, T2: 120, T0: 90, Ta: 20, tau: 12, paroi: 'laine', e: 10, S: 20, ti: 20, te: 0, prix: 0.25 });
  const v = mem.v;
  const corps = h('div', {});
  const MODES = {
    gaz() {
      const res = h('div', {});
      const b = boite(() => ({ n: Math.round(12 + v.n * 28), vitesse: Math.sqrt(v.T / 293) * 2.2, largeur: 0.25 + (v.V / 60) * 0.7, couleurs: ['#ffd43b'] }), { label: 'Des molécules de gaz dans un cylindre fermé par un piston' });
      const maj = () => { mem.ecrire(); const P = gazParfait(v.n, v.T, v.V / 1000); fill(res, h('div', { class: 'duo trio' }, resultat('Pression', `${arrondi(P / 1e5)} bar`, `${arrondi(P / 1000)} kPa`), resultat('Température', `${arrondi(v.T - 273.15)} °C`, `${v.T} K`, 't-orange'), resultat('Volume', `${v.V} L`, `${arrondi(v.V / 1000)} m³`, 't-bleu')), h('p', { class: 'discret', style: 'margin-top:10px' }, rendreLigne(`$PV = nRT$ : ${arrondi(P)} Pa × ${arrondi(v.V / 1000)} m³ = ${v.n} mol × 8,314 × ${v.T} K. Plus c’est chaud, plus les molécules frappent fort le piston.`))); };
      fill(corps, h('div', { class: 'deux' }, carte('Le cylindre', b.el), carte('Les réglages', curseur('Quantité de gaz', { min: 0.2, max: 3, pas: 0.1, val: v.n, unite: 'mol' }, (x) => { v.n = x; maj(); }), curseur('Température', { min: 100, max: 800, pas: 1, val: v.T, unite: 'K' }, (x) => { v.T = x; maj(); }), curseur('Volume', { min: 2, max: 60, pas: 1, val: v.V, unite: 'L' }, (x) => { v.V = x; maj(); }))), res);
      maj();
    },
    chauffer() {
      const res = h('div', {});
      const g = toile((x, W, H, c) => {
        const r = chauffer(v.mat, v.m, v.T1, v.T2);
        const E = r.points.at(-1)[0] / 1000 || 1;
        const tmin = Math.min(v.T1, v.T2); const tmax = Math.max(v.T1, v.T2);
        const { X, Y } = repere(x, W, H, c, { x0: 0, x1: E * 1.05, y0: Math.min(0, tmin) - 10, y1: tmax + 15, nx: 'énergie (kJ)', ny: 'température (°C)' });
        trait(x, '#ff6b5e', 3.5, r.points.map(([q, t]) => [X(q / 1000), Y(t)]));
        for (const [q, t, nom] of r.paliers) ecrit(x, c('encre'), nom, X(q / 1000) + 6, Y(t) - 8);
      }, { hauteur: 320, label: 'Température en fonction de l’énergie reçue' });
      const maj = () => {
        mem.ecrire(); g.redessine();
        const r = chauffer(v.mat, v.m, v.T1, v.T2);
        fill(res, resultat(v.T2 >= v.T1 ? 'Énergie à fournir' : 'Énergie libérée', `${arrondi(Math.abs(r.Q) / 1000)} kJ`, `Soit ${arrondi(Math.abs(r.Q) / 3.6e6)} kWh.`, 't-orange'), carte('Le calcul, étape par étape', h('ol', { class: 'lab-c-pas' }, r.etapes.map((e) => h('li', {}, e)))));
      };
      fill(corps, h('div', { class: 'deux' }, carte('Les réglages', h('div', { class: 'cats' }, Object.entries(MATERIAUX).map(([k, m]) => h('button', { type: 'button', 'aria-pressed': String(v.mat === k), onclick: (e) => { v.mat = k; for (const b of e.currentTarget.parentElement.children) b.setAttribute('aria-pressed', String(b === e.currentTarget)); maj(); } }, m.nom))),
        curseur('Masse', { min: 0.1, max: 10, pas: 0.1, val: v.m, unite: 'kg' }, (x) => { v.m = x; maj(); }), curseur('Température de départ', { min: -50, max: 200, val: v.T1, unite: '°C' }, (x) => { v.T1 = x; maj(); }), curseur('Température d’arrivée', { min: -50, max: 200, val: v.T2, unite: '°C' }, (x) => { v.T2 = x; maj(); })), carte('La courbe de chauffe', g.el)), res);
      maj();
    },
    refroidir() {
      const res = h('div', {});
      const g = toile((x, W, H, c) => {
        const tf = v.tau * 5;
        const { X, Y } = repere(x, W, H, c, { x0: 0, x1: tf, y0: Math.min(v.Ta, v.T0) - 5, y1: Math.max(v.Ta, v.T0) + 5, nx: 'temps (min)', ny: 'température (°C)' });
        trait(x, c('encre3'), 1.5, [[X(0), Y(v.Ta)], [X(tf), Y(v.Ta)]], [6, 6]);
        trait(x, '#4cc3f7', 3.5, Array.from({ length: 121 }, (_, i) => [X((i * tf) / 120), Y(refroidir(v.T0, v.Ta, v.tau, (i * tf) / 120))]));
        point(x, '#ffd43b', X(v.tau), Y(refroidir(v.T0, v.Ta, v.tau, v.tau)));
        ecrit(x, c('encre'), `τ = ${v.tau} min : 63 % de l’écart est fait`, X(v.tau) + 10, Y(refroidir(v.T0, v.Ta, v.tau, v.tau)) - 10);
      }, { hauteur: 320, label: 'Refroidissement selon la loi de Newton' });
      const maj = () => { mem.ecrire(); g.redessine(); const t40 = v.T0 > 40 && v.Ta < 40 ? -v.tau * Math.log((40 - v.Ta) / (v.T0 - v.Ta)) : null; fill(res, h('div', { class: 'duo trio' }, resultat('Après 10 min', `${arrondi(refroidir(v.T0, v.Ta, v.tau, 10))} °C`, ''), resultat('Après 30 min', `${arrondi(refroidir(v.T0, v.Ta, v.tau, 30))} °C`, '', 't-bleu'), resultat('Buvable (40 °C)', t40 === null ? '–' : `${arrondi(t40, 2)} min`, 'Le temps pour descendre à 40 °C.', 't-vert'))); };
      fill(corps, h('div', { class: 'deux' }, carte('Un café qui refroidit', curseur('Température de départ', { min: 30, max: 100, val: v.T0, unite: '°C' }, (x) => { v.T0 = x; maj(); }), curseur('Température de la pièce', { min: -10, max: 35, val: v.Ta, unite: '°C' }, (x) => { v.Ta = x; maj(); }), curseur('Temps caractéristique τ', { min: 2, max: 60, val: v.tau, unite: 'min' }, (x) => { v.tau = x; maj(); }), h('p', { class: 'discret' }, rendreLigne('Loi de Newton : $T(t) = T_a + (T_0 - T_a)\\,e^{-t/\\tau}$'))), carte('La courbe', g.el)), res);
      maj();
    },
    isoler() {
      const res = h('div', {});
      const maj = () => { mem.ecrire(); const r = flux(v.paroi, v.e / 100, v.S, v.ti - v.te); fill(res, h('div', { class: 'duo trio' }, resultat('Résistance thermique', `${arrondi(r.Rth)} K/W`, `R = e ÷ (λ × S), avec λ = ${nb(PAROIS[v.paroi].l)} W/(m·K)`), resultat('Flux qui s’échappe', `${arrondi(r.phi)} W`, 'Φ = ΔT ÷ R', 't-orange'), resultat('Coût par jour', `${arrondi((r.phi * 24 / 1000) * v.prix)} €`, `${arrondi(r.phi * 24 / 1000)} kWh à ${nb(v.prix)} €`, 't-rouge'))); };
      fill(corps, carte('Le mur', h('div', { class: 'cats' }, Object.entries(PAROIS).map(([k, p]) => h('button', { type: 'button', 'aria-pressed': String(v.paroi === k), onclick: (e) => { v.paroi = k; for (const b of e.currentTarget.parentElement.children) b.setAttribute('aria-pressed', String(b === e.currentTarget)); maj(); } }, p.nom))),
        h('div', { class: 'duo' }, curseur('Épaisseur', { min: 1, max: 50, val: v.e, unite: 'cm' }, (x) => { v.e = x; maj(); }), curseur('Surface', { min: 1, max: 100, val: v.S, unite: 'm²' }, (x) => { v.S = x; maj(); }), curseur('Dedans', { min: 10, max: 25, val: v.ti, unite: '°C' }, (x) => { v.ti = x; maj(); }), curseur('Dehors', { min: -15, max: 20, val: v.te, unite: '°C' }, (x) => { v.te = x; maj(); }))), res);
      maj();
    },
  };
  fill(zone, h('div', { class: 'lab-barre' }, choix([['gaz', 'Gaz parfait'], ['chauffer', 'Chauffer, fondre, bouillir'], ['refroidir', 'Refroidissement'], ['isoler', 'Isolation']], v.mode, (x) => { v.mode = x; mem.ecrire(); MODES[x](); }, 'Partie')), h('div', { style: 'margin-top:16px' }, corps));
  (MODES[v.mode] || MODES.gaz)();
}

// ═══ Cinétique chimique ═══
export function cinetique(zone, ctx) {
  const mem = ctx.memoire('cinetique', { mode: 'courbe', ordre: 1, k: 0.1, A0: 1, lin: false, T: 293, Ea: 50, cat: false });
  const v = mem.v;
  const corps = h('div', {});
  const MODES = {
    courbe() {
      const res = h('div', {});
      const g = toile((x, W, H, c) => {
        const t12 = demiVie(v.ordre, v.k, v.A0);
        const tf = Math.min(t12 * 5, 500);
        const f = (t) => concentration(v.ordre, v.k, v.A0, t);
        const lin = v.lin && v.ordre === 1;
        const y = (t) => (lin ? Math.log(Math.max(f(t), 1e-9)) : f(t));
        const { X, Y } = repere(x, W, H, c, { x0: 0, x1: tf, y0: lin ? Math.log(f(tf)) - 0.3 : 0, y1: lin ? Math.log(v.A0) + 0.3 : v.A0 * 1.1, nx: 'temps (s)', ny: lin ? 'ln [A]' : '[A] (mol/L)' });
        trait(x, '#3ecf7f', 3.5, Array.from({ length: 151 }, (_, i) => [X((i * tf) / 150), Y(y((i * tf) / 150))]));
        if (!lin && t12 < tf) { trait(x, c('encre3'), 1.5, [[X(0), Y(v.A0 / 2)], [X(t12), Y(v.A0 / 2)], [X(t12), Y(0)]], [5, 5]); point(x, '#ffd43b', X(t12), Y(v.A0 / 2)); ecrit(x, c('encre'), `t½ = ${arrondi(t12)} s`, X(t12) + 8, Y(v.A0 / 2) - 8); }
        if (!lin) { const t = t12; const pente = (f(t + 1e-3) - f(t - 1e-3)) / 2e-3; trait(x, '#ff6b5e', 2, [[X(Math.max(0, t - tf / 6)), Y(f(t) - pente * Math.min(t, tf / 6))], [X(t + tf / 6), Y(f(t) + pente * tf / 6)]]); }
      }, { hauteur: 340, label: 'Concentration du réactif au cours du temps' });
      const maj = () => { mem.ecrire(); g.redessine(); const t12 = demiVie(v.ordre, v.k, v.A0); fill(res, h('div', { class: 'duo trio' }, resultat('Temps de demi-réaction', `${arrondi(t12)} s`, v.ordre === 1 ? 't½ = ln 2 ÷ k : il ne dépend pas de [A]₀.' : 'Il dépend de la concentration de départ.'), resultat('Vitesse au départ', `${arrondi(v.k * v.A0 ** v.ordre)} mol/(L·s)`, `v = k[A]${v.ordre === 1 ? '' : v.ordre === 0 ? '⁰' : '²'}`, 't-vert'), resultat('Après 3 t½', `${arrondi(concentration(v.ordre, v.k, v.A0, 3 * t12))} mol/L`, v.ordre === 1 ? 'Il reste 1/8 du réactif.' : '', 't-bleu'))); };
      fill(corps, h('div', { class: 'deux' }, carte('Les réglages', choix([['0', 'Ordre 0'], ['1', 'Ordre 1'], ['2', 'Ordre 2']], String(v.ordre), (x) => { v.ordre = Number(x); maj(); }, 'Ordre'), curseur('Constante de vitesse k', { min: 0.01, max: 1, pas: 0.01, val: v.k, unite: '' }, (x) => { v.k = x; maj(); }), curseur('[A]₀', { min: 0.1, max: 2, pas: 0.1, val: v.A0, unite: 'mol/L' }, (x) => { v.A0 = x; maj(); }), h('label', { class: 'bascule-ligne' }, h('input', { type: 'checkbox', checked: v.lin, onchange: (e) => { v.lin = e.target.checked; maj(); } }), 'Linéariser (ln [A], ordre 1)'), h('p', { class: 'discret' }, 'La tangente rouge donne la vitesse à t½ : plus elle est raide, plus la réaction va vite.')), carte('La courbe', g.el)), res);
      maj();
    },
    molecules() {
      // A (jaune) + B (bleu) → C (vert). Une rencontre réagit si son énergie dépasse la barrière.
      const res = h('div', {});
      const compte = [];
      const t0 = performance.now();
      const proba = () => Math.min(1, 40 * Math.exp((-(v.cat ? v.Ea * 0.55 : v.Ea) * 1000) / (R * v.T)) * 1e5);
      const b = boite(() => ({
        n: 70, vitesse: Math.sqrt(v.T / 293) * 2.4, largeur: 1, couleurs: ['#ffd43b', '#6d8dff', '#3ecf7f'],
        reagir: (P) => {
          if (!P.init) { P.forEach((p, i) => { p.s = i % 2; }); P.init = true; }
          for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
            const a = P[i]; const c = P[j];
            if (a.s + c.s !== 1 || Math.abs(a.x - c.x) > 10 || Math.abs(a.y - c.y) > 10) continue;
            if (Math.random() < proba()) { a.s = 2; c.s = 3; c.x = -50; c.y = -50; c.a = 0; }
          }
          const n = P.filter((p) => p.s === 2).length;
          const t = (performance.now() - t0) / 1000;
          if (!compte.length || t - compte.at(-1)[0] > 0.25) { compte.push([t, n]); if (compte.length > 240) compte.shift(); g.redessine(); }
        },
      }), { label: 'Des molécules A et B qui se rencontrent et forment C', hauteur: 300 });
      const g = toile((x, W, H, c) => { const tm = Math.max(10, compte.at(-1)?.[0] || 0); const { X, Y } = repere(x, W, H, c, { x0: Math.max(0, tm - 60), x1: tm, y0: 0, y1: 36, nx: 'temps (s)', ny: 'molécules de C' }); trait(x, '#3ecf7f', 3, compte.filter(([t]) => t >= tm - 60).map(([t, n]) => [X(t), Y(n)])); }, { hauteur: 300, label: 'Nombre de molécules C formées' });
      const maj = () => { mem.ecrire(); const r = arrhenius(v.cat ? v.Ea * 0.55 : v.Ea, v.T); fill(res, resultat('Vitesse par rapport à 20 °C', `× ${arrondi(r, 3)}`, `Loi d’Arrhenius : k = A·e^(−Ea/RT). Barrière : ${arrondi(v.cat ? v.Ea * 0.55 : v.Ea)} kJ/mol${v.cat ? ', abaissée par le catalyseur' : ''}.`, 't-vert')); };
      fill(corps, h('div', { class: 'deux' }, carte('A + B → C', b.el, h('div', { class: 'rang', style: 'margin-top:12px' }, btn('Recommencer', () => MODES.molecules(), 'refresh', 'sm'))), carte('C au cours du temps', g.el)),
        carte('Les facteurs cinétiques', h('div', { class: 'duo' }, curseur('Température', { min: 250, max: 450, val: v.T, unite: 'K' }, (x) => { v.T = x; maj(); }), curseur('Énergie d’activation', { min: 20, max: 80, val: v.Ea, unite: 'kJ/mol' }, (x) => { v.Ea = x; maj(); })), h('label', { class: 'bascule-ligne' }, h('input', { type: 'checkbox', checked: v.cat, onchange: (e) => { v.cat = e.target.checked; maj(); } }), 'Ajouter un catalyseur')), res);
      maj();
    },
  };
  fill(zone, h('div', { class: 'lab-barre' }, choix([['courbe', 'Les courbes'], ['molecules', 'Les molécules en direct']], v.mode, (x) => { v.mode = x; mem.ecrire(); MODES[x](); }, 'Partie')), h('div', { style: 'margin-top:16px' }, corps));
  (MODES[v.mode] || MODES.courbe)();
}
