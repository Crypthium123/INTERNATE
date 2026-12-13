// Troisième lot d'outils : expériences, simulations et calculs qui réagissent tout de suite.
import { h, fill, choix, saisie, champ, nb, btn, carte, curseur, resultat, toile, trait, point, ecrit, repere, rendreLigne } from './kit.js';
import * as M from '../logic/lot3.js';

const ar = (v, c = 3) => (Number.isFinite(v) ? nb(Number(v.toPrecision(c))) : '–');
const K = (t) => rendreLigne(t);
const rangee = (...c) => h('div', { class: 'duo trio' }, ...c);
const petit = (t) => h('span', { class: 'gn-petit' }, t);
const calme = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.anim === 'non';
const rgb = (c) => `rgb(${c.join(',')})`;
function num(label, val, fn) {
  const i = saisie({ type: 'text', inputmode: 'decimal', value: String(val).replace('.', ','), autocomplete: 'off' });
  i.oninput = () => { const v = Number(i.value.trim().replace(/,/g, '.')); i.setAttribute('aria-invalid', String(!Number.isFinite(v) || i.value.trim() === '')); if (Number.isFinite(v) && i.value.trim() !== '') fn(v); };
  return champ(label, i);
}
function parties(zone, mem, liste, MODES) {
  const corps = h('div', {});
  const lancer = (k) => { mem.v.mode = k; mem.ecrire(); MODES[k](corps); };
  const k0 = MODES[mem.v.mode] ? mem.v.mode : liste[0][0];
  fill(zone, h('div', { class: 'lab-barre' }, choix(liste, k0, lancer, 'Partie')), h('div', { style: 'margin-top:16px' }, corps));
  lancer(k0);
}
/** Une boucle d'animation qui s'arrête quand l'élément quitte la page. */
function boucle(el, fn) { const tour = () => { if (!el.isConnected) return; if (!document.hidden) fn(); requestAnimationFrame(tour); }; requestAnimationFrame(tour); }

// ═══ Probabilités ═══
const EXPERIENCES = { piece: ['Pile ou face', 'Pile'], de: ['Un dé', 'Faire 6'], deux: ['Somme de deux dés', 'Faire 7'], urne: ['Une urne', 'Tirer une boule rouge'] };
export function probas(zone, ctx) {
  const mem = ctx.memoire('probas', { exp: 'de', urne: [3, 5] });
  const v = mem.v;
  let tirs = []; let enCours = 0;
  const res = h('div', {});
  const succes = (x) => (v.exp === 'piece' ? x === 1 : v.exp === 'de' ? x === 6 : v.exp === 'deux' ? x === 7 : x === 1);
  const pTheo = () => (v.exp === 'piece' ? 0.5 : v.exp === 'de' ? 1 / 6 : v.exp === 'deux' ? 1 / 6 : v.urne[0] / v.urne[1]);
  const valeurs = () => (v.exp === 'piece' ? [0, 1] : v.exp === 'de' ? [1, 2, 3, 4, 5, 6] : v.exp === 'deux' ? Array.from({ length: 11 }, (_, i) => i + 2) : [1, 0]);
  const nomV = (x) => (v.exp === 'piece' ? (x ? 'Pile' : 'Face') : v.exp === 'urne' ? (x ? 'Rouge' : 'Bleue') : String(x));
  const theo = (x) => (v.exp === 'piece' ? 0.5 : v.exp === 'de' ? 1 / 6 : v.exp === 'deux' ? M.deuxDes()[x - 2] : x ? v.urne[0] / v.urne[1] : 1 - v.urne[0] / v.urne[1]);
  const histo = toile((x, W, H, c) => {
    const V = valeurs(); const n = tirs.length || 1; const bw = (W - 50) / V.length;
    const max = Math.max(...V.map(theo)) * 1.6;
    const Y = (p) => H - 28 - (p / max) * (H - 50);
    V.forEach((val, i) => {
      const f = tirs.filter((t) => t === val).length / n;
      x.fillStyle = succes(val) ? '#ffd43b' : '#6d8dff'; x.fillRect(40 + i * bw + bw * 0.15, Y(f), bw * 0.7, H - 28 - Y(f));
      trait(x, '#ff6b5e', 2.5, [[40 + i * bw + bw * 0.08, Y(theo(val))], [40 + i * bw + bw * 0.92, Y(theo(val))]]);
      ecrit(x, c('encre'), nomV(val), 40 + i * bw + bw / 2, H - 10, 'center');
    });
    ecrit(x, c('encre2'), 'fréquence (barres) et probabilité (traits rouges)', 6, 14);
  }, { hauteur: 280, label: 'Fréquences observées et probabilités théoriques' });
  const conv = toile((x, W, H, c) => {
    const n = tirs.length; const p = pTheo();
    const { X, Y } = repere(x, W, H, c, { x0: 0, x1: Math.max(10, n), y0: 0, y1: Math.min(1, p * 2.6), nx: 'nombre de lancers', ny: 'fréquence du succès' });
    trait(x, '#ff6b5e', 2, [[X(0), Y(p)], [X(Math.max(10, n)), Y(p)]], [6, 6]);
    if (n > 0) {
      const pas = Math.max(1, Math.floor(n / 400)); const pts = []; let k = 0;
      for (let i = 0; i < n; i++) { if (succes(tirs[i])) k++; if (i % pas === 0 || i === n - 1) pts.push([X(i + 1), Y(k / (i + 1))]); }
      trait(x, '#3ecf7f', 2.5, pts);
      // l'intervalle de fluctuation à 95 %
      const e = 1 / Math.sqrt(Math.max(n, 1)); trait(x, c('encre3'), 1, [[X(n), Y(Math.max(0, p - e))], [X(n), Y(Math.min(1, p + e))]]);
    }
  }, { hauteur: 280, label: 'La fréquence se rapproche de la probabilité quand on lance beaucoup' });
  const maj = () => {
    histo.redessine(); conv.redessine();
    const n = tirs.length; const k = tirs.filter(succes).length; const p = pTheo();
    fill(res, rangee(resultat('Lancers', nb(n), n ? `Dernier : ${nomV(tirs.at(-1))}` : 'Lance pour commencer !'), resultat(`Fréquence « ${EXPERIENCES[v.exp][1]} »`, n ? ar(k / n, 3) : '–', `${k} succès sur ${n}`, 't-vert'), resultat('Probabilité théorique', ar(p, 3), v.exp === 'urne' ? `${v.urne[0]} rouges sur ${v.urne[1]} boules` : v.exp === 'deux' ? '6 cas favorables sur 36 : (1,6), (2,5)… (6,1)' : 'Cas favorables ÷ cas possibles', 't-orange')),
      h('p', { class: 'discret' }, 'Plus on lance, plus la fréquence se rapproche de la probabilité : c’est la loi des grands nombres. Le petit trait gris montre l’intervalle de fluctuation à 95 % (environ ± 1/√n).'));
  };
  const lancer = (k) => {
    if (calme() || k <= 10) { for (let i = 0; i < k; i++) tirs.push(M.tirer(v.exp, Math.random, v.urne)); maj(); return; }
    enCours += k;
  };
  const etat = h('div', {});
  boucle(etat, () => { if (!enCours) return; const k = Math.min(enCours, Math.max(5, Math.ceil(enCours / 25))); for (let i = 0; i < k; i++) tirs.push(M.tirer(v.exp, Math.random, v.urne)); enCours -= k; maj(); });
  const reglagesUrne = h('div', {});
  const dessinerUrne = () => fill(reglagesUrne, v.exp === 'urne' ? h('div', { class: 'duo', style: 'margin-top:10px' }, curseur('Boules rouges', { min: 0, max: 20, val: v.urne[0] }, (x) => { v.urne[0] = Math.min(x, v.urne[1]); mem.ecrire(); tirs = []; maj(); }), curseur('Boules en tout', { min: 1, max: 20, val: v.urne[1] }, (x) => { v.urne[1] = x; v.urne[0] = Math.min(v.urne[0], x); mem.ecrire(); tirs = []; maj(); })) : null);
  fill(zone, h('div', { class: 'lab-barre' }, choix(Object.entries(EXPERIENCES).map(([k, e]) => [k, e[0]]), v.exp, (x) => { v.exp = x; mem.ecrire(); tirs = []; enCours = 0; dessinerUrne(); maj(); }, 'Expérience')), reglagesUrne, etat,
    h('div', { class: 'rang', style: 'margin:14px 0' }, [1, 10, 100, 1000, 10000].map((k) => btn(`× ${nb(k)}`, () => lancer(k), k === 1 ? 'dices' : null, k === 100 ? 'plein sm' : 'sm')), btn('Effacer', () => { tirs = []; enCours = 0; maj(); }, 'reset', 'sm')),
    h('div', { class: 'deux' }, carte('Les résultats', histo.el), carte('La loi des grands nombres', conv.el)), res);
  dessinerUrne(); maj(); lancer(100);
}

// ═══ Énergie électrique ═══
export function energie(zone, ctx) {
  const mem = ctx.memoire('energie', { app: M.APPAREILS.map((a) => ({ ...a, on: ['Box Internet', 'Réfrigérateur', 'Ordinateur portable', 'Télévision', 'Lampe LED', 'Lave-linge'].includes(a.nom) })), prix: 0.25 });
  const v = mem.v;
  const res = h('div', {});
  const liste = h('div', { class: 'en-liste' });
  const g = toile((x, W, H, c) => {
    const L = v.app.filter((a) => a.on).map((a) => [a.nom, M.kWhJour(a.P, a.h) * 365]).sort((a, b) => b[1] - a[1]);
    if (!L.length) { ecrit(x, c('encre2'), 'Allume au moins un appareil.', W / 2, H / 2, 'center'); return; }
    const max = L[0][1]; const lh = Math.min(30, (H - 10) / L.length); const gauche = Math.min(170, W * 0.38);
    L.forEach(([nom, e], i) => { const y = 6 + i * lh; x.fillStyle = i === 0 ? '#ff6b5e' : '#ffd43b'; x.beginPath(); x.roundRect(gauche, y + 3, Math.max(2, (e / max) * (W - gauche - 90)), lh - 8, 5); x.fill(); ecrit(x, c('encre'), nom, gauche - 8, y + lh / 2 + 3, 'right'); ecrit(x, c('encre2'), `${ar(e)} kWh`, gauche + (e / max) * (W - gauche - 90) + 6, y + lh / 2 + 3); });
  }, { hauteur: 340, label: 'Consommation par an de chaque appareil' });
  const maj = () => {
    mem.ecrire(); g.redessine();
    const on = v.app.filter((a) => a.on); const jour = on.reduce((s, a) => s + M.kWhJour(a.P, a.h), 0);
    const top = [...on].sort((a, b) => M.kWhJour(b.P, b.h) - M.kWhJour(a.P, a.h))[0];
    fill(res, rangee(resultat('Par jour', `${ar(jour)} kWh`, K('$E = P \\times t$ : W × h ÷ 1000 = kWh')), resultat('Par an', `${ar(jour * 365 * v.prix)} €`, `${ar(jour * 365)} kWh à ${nb(v.prix)} € le kWh`, 't-orange'), resultat('Le plus gourmand', petit(top ? top.nom : '–'), top ? `${ar(M.kWhJour(top.P, top.h) * 365 * v.prix)} € par an` : '', 't-rouge')));
  };
  fill(liste, v.app.map((a) => h('div', { class: 'en-ligne' }, h('label', { class: 'bascule-ligne' }, h('input', { type: 'checkbox', checked: a.on, onchange: (e) => { a.on = e.target.checked; maj(); } }), h('span', {}, a.nom)), curseur('Puissance', { min: 1, max: 3000, val: a.P, unite: 'W' }, (x) => { a.P = x; maj(); }), curseur('Heures par jour', { min: 0, max: 24, pas: 0.1, val: a.h, unite: 'h' }, (x) => { a.h = x; maj(); }))));
  fill(zone, h('div', { class: 'deux' }, carte('Tes appareils', liste), h('div', {}, carte('Sur un an', g.el), carte('Le prix', curseur('Prix du kWh', { min: 0.1, max: 0.5, pas: 0.01, val: v.prix, unite: '€' }, (x) => { v.prix = x; maj(); }), h('p', { class: 'discret' }, 'Une puissance en watts (W), c’est la vitesse à laquelle l’énergie est consommée. Un appareil puissant utilisé peu de temps peut consommer moins qu’un petit appareil allumé toute la journée.')))), res);
  maj();
}

// ═══ Trigonométrie (triangle rectangle) ═══
export function sohcahtoa(zone, ctx) {
  const mem = ctx.memoire('sohcahtoa', { angle: 35, cote: 'hyp', val: 10 });
  const v = mem.v;
  const res = h('div', {});
  const g = toile((x, W, H, c) => {
    const t = M.triangle(v.angle, v.cote, v.val);
    const s = Math.min((W - 190) / t.adj, (H - 70) / t.opp);
    const A = [60, H - 35]; const B = [A[0] + t.adj * s, A[1]]; const C = [B[0], A[1] - t.opp * s];
    x.fillStyle = 'rgba(109,141,255,.12)'; x.beginPath(); x.moveTo(...A); x.lineTo(...B); x.lineTo(...C); x.fill();
    trait(x, '#4cc3f7', 4, [A, B]); trait(x, '#3ecf7f', 4, [B, C]); trait(x, '#ff6b5e', 4, [A, C]);
    trait(x, c('encre'), 1.5, [[B[0] - 14, B[1]], [B[0] - 14, B[1] - 14], [B[0], B[1] - 14]]);
    x.strokeStyle = '#ffd43b'; x.lineWidth = 2.5; x.beginPath(); x.arc(A[0], A[1], 38, -v.angle * Math.PI / 180, 0); x.stroke();
    x.font = '600 13px system-ui';
    ecrit(x, '#ffd43b', `${v.angle}°`, A[0] + 44, A[1] - 8);
    ecrit(x, '#4cc3f7', `adjacent ${ar(t.adj)}`, (A[0] + B[0]) / 2, A[1] + 22, 'center');
    ecrit(x, '#3ecf7f', `opposé ${ar(t.opp)}`, B[0] + 8, (B[1] + C[1]) / 2);
    ecrit(x, '#ff6b5e', `hypoténuse ${ar(t.hyp)}`, (A[0] + C[0]) / 2 - 10, (A[1] + C[1]) / 2 - 10, 'right');
    x.font = '12px system-ui';
  }, { hauteur: 340, label: 'Un triangle rectangle avec l’angle, le côté adjacent, le côté opposé et l’hypoténuse' });
  const maj = () => {
    mem.ecrire(); g.redessine();
    const t = M.triangle(v.angle, v.cote, v.val); const a = v.angle;
    fill(res, rangee(resultat('cos', ar(Math.cos(a * Math.PI / 180), 4), K(`$\\cos ${a}° = \\dfrac{\\text{adj}}{\\text{hyp}} = \\dfrac{${ar(t.adj)}}{${ar(t.hyp)}}$`), 't-bleu'), resultat('sin', ar(Math.sin(a * Math.PI / 180), 4), K(`$\\sin ${a}° = \\dfrac{\\text{opp}}{\\text{hyp}} = \\dfrac{${ar(t.opp)}}{${ar(t.hyp)}}$`), 't-vert'), resultat('tan', ar(Math.tan(a * Math.PI / 180), 4), K(`$\\tan ${a}° = \\dfrac{\\text{opp}}{\\text{adj}} = \\dfrac{${ar(t.opp)}}{${ar(t.adj)}}$`), 't-orange')),
      carte('Pour retenir : SOH CAH TOA', h('p', {}, 'Sinus = Opposé ÷ Hypoténuse · Cosinus = Adjacent ÷ Hypoténuse · Tangente = Opposé ÷ Adjacent.'), h('p', { class: 'discret' }, 'Pour retrouver un angle à partir d’un rapport, on utilise la touche inverse de la calculatrice : arccos, arcsin ou arctan (souvent cos⁻¹, sin⁻¹, tan⁻¹).')));
  };
  fill(zone, h('div', { class: 'deux' }, carte('Ce que tu connais', curseur('Angle aigu', { min: 5, max: 85, val: v.angle, unite: '°' }, (x) => { v.angle = x; maj(); }), choix([['hyp', 'Hypoténuse'], ['adj', 'Côté adjacent'], ['opp', 'Côté opposé']], v.cote, (x) => { v.cote = x; maj(); }, 'Côté connu'), curseur('Sa longueur', { min: 1, max: 20, pas: 0.5, val: v.val, unite: 'cm' }, (x) => { v.val = x; maj(); })), carte('Le triangle', g.el)), res);
  maj();
}

// ═══ Réfraction ═══
export function refraction(zone, ctx) {
  const mem = ctx.memoire('refraction', { m1: 'air', m2: 'eau', i: 40 });
  const v = mem.v;
  const res = h('div', {});
  const g = toile((x, W, H, c) => {
    const n1 = M.MILIEUX[v.m1][1]; const n2 = M.MILIEUX[v.m2][1]; const r = M.snell(n1, n2, v.i);
    const O = [W / 2, H / 2]; const L = Math.min(W, H) * 0.48; const rad = Math.PI / 180;
    x.fillStyle = `rgba(76,195,247,${Math.min(0.5, (n1 - 1) * 0.3 + 0.03)})`; x.fillRect(0, 0, W, H / 2);
    x.fillStyle = `rgba(76,195,247,${Math.min(0.5, (n2 - 1) * 0.3 + 0.03)})`; x.fillRect(0, H / 2, W, H / 2);
    trait(x, c('encre3'), 1.5, [[0, H / 2], [W, H / 2]]); trait(x, c('encre3'), 1.2, [[W / 2, 10], [W / 2, H - 10]], [6, 6]);
    ecrit(x, c('encre'), `${M.MILIEUX[v.m1][0]} (n = ${nb(n1)})`, 12, 22); ecrit(x, c('encre'), `${M.MILIEUX[v.m2][0]} (n = ${nb(n2)})`, 12, H - 12);
    const S = [O[0] - L * Math.sin(v.i * rad), O[1] - L * Math.cos(v.i * rad)];
    const halo = (P, Q, a) => { x.save(); x.shadowColor = '#ff2a2a'; x.shadowBlur = 14; trait(x, `rgba(255,60,60,${a})`, 3.5, [P, Q]); x.restore(); };
    halo(S, O, 1);
    const reflet = r === null ? 1 : 0.25;
    halo(O, [O[0] + L * Math.sin(v.i * rad), O[1] - L * Math.cos(v.i * rad)], reflet);
    if (r !== null) halo(O, [O[0] + L * Math.sin(r * rad), O[1] + L * Math.cos(r * rad)], 0.95);
    x.strokeStyle = '#ffd43b'; x.lineWidth = 2; x.beginPath(); x.arc(O[0], O[1], 46, -Math.PI / 2 - v.i * rad, -Math.PI / 2); x.stroke(); ecrit(x, '#ffd43b', `i = ${v.i}°`, O[0] - 60, O[1] - 52, 'right');
    if (r !== null) { x.strokeStyle = '#3ecf7f'; x.beginPath(); x.arc(O[0], O[1], 46, Math.PI / 2 - r * rad, Math.PI / 2); x.stroke(); ecrit(x, '#3ecf7f', `r = ${ar(r)}°`, O[0] + 24, O[1] + 66); }
  }, { hauteur: 380, label: 'Un rayon laser qui passe d’un milieu à l’autre' });
  const maj = () => {
    mem.ecrire(); g.redessine();
    const n1 = M.MILIEUX[v.m1][1]; const n2 = M.MILIEUX[v.m2][1]; const r = M.snell(n1, n2, v.i); const lim = M.angleLimite(n1, n2);
    fill(res, rangee(resultat('Angle réfracté', r === null ? 'Aucun' : `${ar(r)}°`, r === null ? 'Réflexion totale : toute la lumière repart !' : n2 > n1 ? 'Le rayon se rapproche de la normale.' : n2 < n1 ? 'Le rayon s’écarte de la normale.' : 'Même milieu : pas de déviation.', r === null ? 't-rouge' : 't-vert'), resultat('Angle limite', lim ? `${ar(lim)}°` : '–', lim ? 'Au-delà, réflexion totale (c’est le principe de la fibre optique).' : 'Pas de réflexion totale de ce côté.', 't-bleu'), resultat('Loi de Snell-Descartes', petit(K(`$n_1 \\sin i = n_2 \\sin r$`)), `${nb(n1)} × sin ${v.i}° = ${ar(n1 * Math.sin(v.i * Math.PI / 180))}`, 't-orange')));
  };
  const opts = Object.entries(M.MILIEUX).map(([k, m]) => [k, m[0]]);
  fill(zone, h('div', { class: 'deux' }, carte('Le laser', curseur('Angle d’incidence i', { min: 0, max: 89, val: v.i, unite: '°' }, (x) => { v.i = x; maj(); }), h('p', { class: 'lab-h3' }, 'Milieu du haut'), choix(opts, v.m1, (x) => { v.m1 = x; maj(); }, 'Milieu 1'), h('p', { class: 'lab-h3' }, 'Milieu du bas'), choix(opts, v.m2, (x) => { v.m2 = x; maj(); }, 'Milieu 2'), h('p', { class: 'discret' }, 'Essaie verre en haut, air en bas, et monte l’angle au-delà de 42° !')), carte('Le rayon', g.el)), res);
  maj();
}

// ═══ Plan incliné ═══
export function forces(zone, ctx) {
  const mem = ctx.memoire('forces', { m: 2, alpha: 25, mu: 0.3 });
  const v = mem.v;
  let pos = 0; let vit = 0; let t0 = 0;
  const res = h('div', {});
  const g = toile((x, W, H, c) => {
    const f = M.planIncline(v.m, v.alpha, v.mu); const a = v.alpha * Math.PI / 180;
    const L = Math.min(W * 0.8, (H - 60) / Math.max(0.2, Math.sin(a)) * 0.9);
    const bas = [W * 0.1 + L * Math.cos(a), H - 30]; const haut = [W * 0.1, H - 30 - L * Math.sin(a)];
    x.fillStyle = c('feuille2'); x.beginPath(); x.moveTo(...haut); x.lineTo(...bas); x.lineTo(haut[0], bas[1]); x.fill(); trait(x, c('encre3'), 2, [haut, bas, [haut[0], bas[1]], haut]);
    const d = Math.min(L - 60, 40 + pos * 40);
    const u = [Math.cos(a), Math.sin(a)]; const nrm = [Math.sin(a), -Math.cos(a)];
    const G = [haut[0] + u[0] * d + nrm[0] * 22, haut[1] + u[1] * d + nrm[1] * 22];
    x.save(); x.translate(...G); x.rotate(a); x.fillStyle = '#6d8dff'; x.fillRect(-26, -22, 52, 44); x.restore();
    const k = 3.2; const fl = (vec, coul, nom) => { const Q = [G[0] + vec[0] * k, G[1] + vec[1] * k]; trait(x, coul, 3, [G, Q]); const an = Math.atan2(vec[1], vec[0]); trait(x, coul, 3, [[Q[0] - 10 * Math.cos(an - 0.4), Q[1] - 10 * Math.sin(an - 0.4)], Q, [Q[0] - 10 * Math.cos(an + 0.4), Q[1] - 10 * Math.sin(an + 0.4)]]); ecrit(x, coul, nom, Q[0] + 6, Q[1] - 4); };
    fl([0, f.P], '#ff6b5e', 'P'); fl([nrm[0] * f.R, nrm[1] * f.R], '#3ecf7f', 'R'); if (f.f > 0.01) fl([-u[0] * f.f, -u[1] * f.f], '#ffd43b', 'f');
    if (d >= L - 60.5 && f.glisse) ecrit(x, c('encre'), 'Arrivé en bas !', bas[0] - 10, bas[1] - 14, 'right');
  }, { hauteur: 360, label: 'Un bloc sur un plan incliné avec ses forces' });
  boucle(g.el, () => { const f = M.planIncline(v.m, v.alpha, v.mu); if (!f.glisse || calme()) { if (pos) { pos = 0; vit = 0; g.redessine(); } return; } const t = performance.now(); const dt = t0 ? Math.min(0.05, (t - t0) / 1000) : 0; t0 = t; vit += f.acc * dt; pos += vit * dt; if (40 + pos * 40 > 2000) { pos = 0; vit = 0; } g.redessine(); });
  const maj = () => {
    mem.ecrire(); pos = 0; vit = 0; g.redessine();
    const f = M.planIncline(v.m, v.alpha, v.mu);
    fill(res, rangee(resultat('Poids P = mg', `${ar(f.P)} N`, `Composante le long de la pente : ${ar(f.Px)} N`, 't-rouge'), resultat(f.glisse ? 'Le bloc glisse' : 'Le bloc reste immobile', f.glisse ? `a = ${ar(f.acc)} m/s²` : 'a = 0', f.glisse ? K('$a = g(\\sin\\alpha - \\mu\\cos\\alpha)$') : `tan ${v.alpha}° = ${ar(Math.tan(v.alpha * Math.PI / 180))} ≤ μ = ${nb(v.mu)} : le frottement compense.`, f.glisse ? 't-vert' : 't-bleu'), resultat('Frottement f', `${ar(f.f)} N`, `Réaction normale R = ${ar(f.R)} N`, 't-orange')),
      carte('La deuxième loi de Newton', K('$\\vec P + \\vec R + \\vec f = m\\,\\vec a$'), h('p', { class: 'discret' }, 'La masse ne change pas l’accélération : un bloc lourd et un bloc léger glissent pareil, car le poids et le frottement sont tous les deux proportionnels à m.')));
  };
  fill(zone, h('div', { class: 'deux' }, carte('Les réglages', curseur('Masse', { min: 0.5, max: 10, pas: 0.5, val: v.m, unite: 'kg' }, (x) => { v.m = x; maj(); }), curseur('Inclinaison α', { min: 0, max: 60, val: v.alpha, unite: '°' }, (x) => { v.alpha = x; maj(); }), curseur('Coefficient de frottement μ', { min: 0, max: 1, pas: 0.05, val: v.mu }, (x) => { v.mu = x; maj(); }), btn('Relancer', () => { pos = 0; vit = 0; t0 = 0; }, 'refresh', 'sm')), carte('Le plan incliné', g.el)), res);
  maj();
}

// ═══ Spectrophotométrie ═══
export function beerlambert(zone, ctx) {
  const mem = ctx.memoire('beerlambert', { lambda: 620, eps: 150, l: 1, c: 2, inconnue: 3.6 });
  const v = mem.v;
  const res = h('div', {});
  const etal = [0.5, 1, 2, 3, 4, 5];
  const tube = toile((x, W, H) => {
    const coul = M.complementaire(M.couleurLambda(v.lambda)); const A = M.absorbance(v.eps, v.l, v.c / 1000);
    const grad = x.createLinearGradient(0, 0, W, 0);
    for (let l = 380; l <= 780; l += 10) grad.addColorStop((l - 380) / 400, rgb(M.couleurLambda(l)));
    x.fillStyle = grad; x.fillRect(16, 14, W - 32, 22);
    const px = 16 + ((v.lambda - 380) / 400) * (W - 32); trait(x, '#fff', 3, [[px, 8], [px, 42]]);
    const tw = Math.min(70, W * 0.18); const tx = W / 2 - tw / 2;
    x.fillStyle = rgb(coul); x.globalAlpha = Math.min(0.95, 0.12 + A * 0.55); x.beginPath(); x.roundRect(tx, 70, tw, H - 90, [0, 0, tw / 2, tw / 2]); x.fill(); x.globalAlpha = 1;
    x.strokeStyle = 'rgba(255,255,255,.6)'; x.lineWidth = 2; x.beginPath(); x.roundRect(tx, 62, tw, H - 82, [0, 0, tw / 2, tw / 2]); x.stroke();
  }, { hauteur: 260, label: 'Le spectre, la longueur d’onde choisie et la couleur de la solution' });
  const g = toile((x, W, H, c) => {
    const { X, Y } = repere(x, W, H, c, { x0: 0, x1: 6, y0: 0, y1: Math.max(1, M.absorbance(v.eps, v.l, 0.006)), nx: 'c (mmol/L)', ny: 'A' });
    trait(x, '#3ecf7f', 2.5, [[X(0), Y(0)], [X(6), Y(M.absorbance(v.eps, v.l, 0.006))]]);
    for (const cc of etal) point(x, '#ffd43b', X(cc), Y(M.absorbance(v.eps, v.l, cc / 1000)), 5);
    const Ai = M.absorbance(v.eps, v.l, v.inconnue / 1000);
    trait(x, '#ff6b5e', 1.5, [[X(0), Y(Ai)], [X(v.inconnue), Y(Ai)], [X(v.inconnue), Y(0)]], [5, 5]); point(x, '#ff6b5e', X(v.inconnue), Y(Ai), 6);
  }, { hauteur: 300, label: 'Droite d’étalonnage A = k × c' });
  const maj = () => {
    mem.ecrire(); tube.redessine(); g.redessine();
    const A = M.absorbance(v.eps, v.l, v.c / 1000); const Ai = M.absorbance(v.eps, v.l, v.inconnue / 1000);
    fill(res, rangee(resultat('Absorbance', ar(A, 3), K(`$A = \\varepsilon\\,\\ell\\,c = ${nb(v.eps)} \\times ${nb(v.l)} \\times ${ar(v.c / 1000)}$`)), resultat('Transmis', `${ar(100 * 10 ** -A, 3)} %`, 'De la lumière traverse la cuve.', 't-bleu'), resultat('Solution inconnue', `${ar(v.inconnue, 3)} mmol/L`, `Son absorbance ${ar(Ai, 3)} se lit sur la droite.`, 't-rouge')),
      h('p', { class: 'discret' }, 'Une solution absorbe une couleur et laisse passer le reste : on la voit de la couleur complémentaire. On règle le spectrophotomètre sur la longueur d’onde la plus absorbée.'));
  };
  fill(zone, h('div', { class: 'deux' }, carte('Le spectrophotomètre', tube.el, curseur('Longueur d’onde absorbée', { min: 380, max: 780, val: v.lambda, unite: 'nm' }, (x) => { v.lambda = x; maj(); }), curseur('Concentration', { min: 0, max: 6, pas: 0.1, val: v.c, unite: 'mmol/L' }, (x) => { v.c = x; maj(); })), carte('L’étalonnage', g.el, curseur('Coefficient ε', { min: 20, max: 400, val: v.eps, unite: 'L/(mol·cm)' }, (x) => { v.eps = x; maj(); }), curseur('Concentration inconnue (à retrouver)', { min: 0.2, max: 6, pas: 0.1, val: v.inconnue, unite: 'mmol/L' }, (x) => { v.inconnue = x; maj(); }))), res);
  maj();
}

// ═══ Incertitudes de mesure ═══
export function incertitudes(zone, ctx) {
  const mem = ctx.memoire('incertitudes', { txt: '9,79 9,84 9,77 9,86 9,81 9,80 9,83 9,78 9,85 9,82', ref: 9.81, unite: 'm/s²' });
  const v = mem.v;
  const res = h('div', {});
  const g = toile((x, W, H, c) => {
    const L = M.lireMesures(v.txt); const r = M.mesures(L); if (!r) return;
    const lo = Math.min(...L, v.ref) - r.s; const hi = Math.max(...L, v.ref) + r.s;
    const X = (val) => 30 + ((val - lo) / (hi - lo)) * (W - 60);
    trait(x, c('encre3'), 1.5, [[20, H / 2 + 30], [W - 20, H / 2 + 30]]);
    x.fillStyle = 'rgba(62,207,127,.18)'; x.fillRect(X(r.m - 2 * r.u), 30, X(r.m + 2 * r.u) - X(r.m - 2 * r.u), H - 70);
    L.forEach((val, i) => point(x, '#ffd43b', X(val), H / 2 + 30 - 12 - (i % 4) * 12, 5));
    trait(x, '#3ecf7f', 3, [[X(r.m), 30], [X(r.m), H - 40]]); ecrit(x, '#3ecf7f', `moyenne ${ar(r.m, 5)}`, X(r.m), 22, 'center');
    trait(x, '#ff6b5e', 2, [[X(v.ref), 40], [X(v.ref), H - 40]], [5, 5]); ecrit(x, '#ff6b5e', `référence ${nb(v.ref)}`, X(v.ref), H - 22, 'center');
  }, { hauteur: 240, label: 'Les mesures, leur moyenne et la valeur de référence' });
  const maj = () => {
    mem.ecrire(); g.redessine();
    const r = M.mesures(M.lireMesures(v.txt));
    if (!r) { fill(res, resultat('Il faut au moins 2 mesures', '–', 'Sépare-les par des espaces.', 't-orange')); return; }
    const e = M.ecrire(r.m, r.u); const z = M.zscore(r.m, v.ref, r.u); const f = (s) => s.replace('.', ',');
    fill(res, rangee(resultat('Le résultat', petit(`${f(e.m)} ± ${f(e.u)} ${v.unite}`), `u = s / √n, avec s = ${ar(r.s, 3)} et n = ${r.n}`), resultat('Écart normalisé z', ar(z, 3), K('$z = \\dfrac{|m - m_{ref}|}{u}$'), z <= 2 ? 't-vert' : 't-rouge'), resultat('Conclusion', z <= 2 ? 'Compatible' : 'Pas compatible', z <= 2 ? 'z ≤ 2 : la mesure est en accord avec la référence.' : 'z > 2 : erreur systématique ou incertitude sous-estimée ?', z <= 2 ? 't-vert' : 't-orange')),
      h('p', { class: 'discret' }, 'On garde 1 ou 2 chiffres significatifs pour l’incertitude, et on arrondit la valeur au même rang.'));
  };
  const zt = saisie({ rows: 4, value: v.txt, 'aria-label': 'Tes mesures, séparées par des espaces', spellcheck: 'false' }); zt.oninput = () => { v.txt = zt.value; maj(); };
  const un = saisie({ value: v.unite, 'aria-label': 'Unité' }); un.oninput = () => { v.unite = un.value; maj(); };
  fill(zone, h('div', { class: 'deux' }, carte('Tes mesures', zt, h('div', { class: 'duo', style: 'margin-top:10px' }, num('Valeur de référence', v.ref, (x) => { v.ref = x; maj(); }), champ('Unité', un))), carte('Les mesures sur un axe', g.el)), res);
  maj();
}

// ═══ Méthode d'Euler ═══
export function euler(zone, ctx) {
  const mem = ctx.memoire('euler', { edo: 'croissance', hp: 0.5 });
  const v = mem.v;
  const res = h('div', {});
  const g = toile((x, W, H, c) => {
    const e = M.EDO[v.edo]; const P = M.euler(e.f, e.y0, e.tf, v.hp);
    const ex = Array.from({ length: 201 }, (_, i) => [(i * e.tf) / 200, e.exacte((i * e.tf) / 200, e.y0)]);
    const ys = [...P, ...ex].map((p) => p[1]).filter(Number.isFinite);
    const y0 = Math.min(0, ...ys); const y1 = Math.max(...ys) * 1.08;
    const { X, Y } = repere(x, W, H, c, { x0: 0, x1: e.tf, y0, y1, nx: 't', ny: 'y' });
    trait(x, '#3ecf7f', 3, ex.map(([t, y]) => [X(t), Y(y)]));
    trait(x, '#ff6b5e', 2, P.map(([t, y]) => [X(t), Y(y)]));
    if (P.length < 80) for (const [t, y] of P) point(x, '#ff6b5e', X(t), Y(y), 4);
  }, { hauteur: 360, label: 'Solution exacte en vert, approximation d’Euler en rouge' });
  const maj = () => {
    mem.ecrire(); g.redessine();
    const e = M.EDO[v.edo]; const P = M.euler(e.f, e.y0, e.tf, v.hp); const yf = P.at(-1)[1]; const ye = e.exacte(e.tf, e.y0);
    fill(res, rangee(resultat('Euler à la fin', ar(yf, 4), `${P.length - 1} pas de ${nb(v.hp)}`, 't-rouge'), resultat('Valeur exacte', ar(ye, 4), 'Avec la vraie solution.', 't-vert'), resultat('Erreur', `${ar(Math.abs(yf - ye) / Math.abs(ye) * 100, 3)} %`, 'Divise le pas par 2 : l’erreur est à peu près divisée par 2.', 't-bleu')),
      carte('Le principe', K('$y(t + h) \\approx y(t) + h \\times y\'(t)$'), h('p', { class: 'discret' }, 'On avance par petits pas en suivant la tangente. Plus le pas h est petit, plus on colle à la vraie courbe : c’est ce que font les ordinateurs et les calculatrices.')));
  };
  fill(zone, h('div', { class: 'lab-barre' }, choix(Object.entries(M.EDO).map(([k, e]) => [k, e.nom]), v.edo, (x) => { v.edo = x; maj(); }, 'Équation')), h('div', { class: 'deux', style: 'margin-top:16px' }, carte('Le pas', curseur('Pas h', { min: 0.05, max: 2, pas: 0.05, val: v.hp }, (x) => { v.hp = x; maj(); })), carte('Les courbes', g.el)), res);
  maj();
}

// ═══ Génétique des populations ═══
export function populations(zone, ctx) {
  const mem = ctx.memoire('populations', { mode: 'hw', p: 0.6, N: 50, p0: 0.5, gen: 100, s: 0, nb: 6 });
  const v = mem.v;
  parties(zone, mem, [['hw', 'Hardy-Weinberg'], ['derive', 'Dérive génétique']], {
    hw(corps) {
      const res = h('div', {});
      const g = toile((x, W, H, c) => {
        const { X, Y } = repere(x, W, H, c, { x0: 0, x1: 1, y0: 0, y1: 1, nx: 'p (fréquence de A)', ny: 'génotypes' });
        const C = [['AA', '#ffd43b', (p) => p * p], ['Aa', '#3ecf7f', (p) => 2 * p * (1 - p)], ['aa', '#6d8dff', (p) => (1 - p) ** 2]];
        for (const [nom, coul, f] of C) { trait(x, coul, 3, Array.from({ length: 101 }, (_, i) => [X(i / 100), Y(f(i / 100))])); point(x, coul, X(v.p), Y(f(v.p)), 6); ecrit(x, coul, nom, X(v.p) + 8, Y(f(v.p)) - 6); }
      }, { hauteur: 320, label: 'Fréquences des génotypes selon la fréquence de l’allèle A' });
      const maj = () => { mem.ecrire(); g.redessine(); const r = M.hardy(v.p); fill(res, rangee(resultat('AA', `${ar(100 * r.AA, 3)} %`, K(`$p^2 = ${ar(v.p)}^2$`)), resultat('Aa', `${ar(100 * r.Aa, 3)} %`, K(`$2pq = 2 \\times ${ar(v.p)} \\times ${ar(1 - v.p)}$`), 't-vert'), resultat('aa', `${ar(100 * r.aa, 3)} %`, K(`$q^2 = ${ar(1 - v.p)}^2$`), 't-bleu')), h('p', { class: 'discret' }, 'Ces proportions restent stables de génération en génération si la population est grande, sans sélection, sans mutation, sans migration, et si les couples se forment au hasard.')); };
      fill(corps, h('div', { class: 'deux' }, carte('L’allèle A', curseur('Fréquence p de A', { min: 0, max: 1, pas: 0.01, val: v.p }, (x) => { v.p = x; maj(); }), h('p', { class: 'discret' }, K('$p + q = 1$ et $p^2 + 2pq + q^2 = 1$'))), carte('Les génotypes', g.el)), res);
      maj();
    },
    derive(corps) {
      const res = h('div', {});
      let courbes = [];
      const g = toile((x, W, H, c) => {
        const { X, Y } = repere(x, W, H, c, { x0: 0, x1: v.gen, y0: 0, y1: 1, nx: 'générations', ny: 'fréquence de A' });
        const cols = ['#ffd43b', '#3ecf7f', '#6d8dff', '#ff6b5e', '#4cc3f7', '#e83cb4', '#f3a33a', '#b48cff', '#9be15d', '#ff9a8b'];
        courbes.forEach((P, k) => trait(x, cols[k % cols.length], 2, P.map((p, i) => [X(i), Y(p)])));
      }, { hauteur: 340, label: 'Plusieurs populations qui dérivent au hasard' });
      const relancer = () => {
        mem.ecrire(); courbes = Array.from({ length: v.nb }, () => M.derive(v.N, v.p0, v.gen, Math.random, v.s)); g.redessine();
        const fix = courbes.filter((P) => P.at(-1) === 1).length; const perdu = courbes.filter((P) => P.at(-1) === 0).length;
        fill(res, rangee(resultat('A s’est fixé', `${fix} / ${v.nb}`, 'Fréquence 1 : tout le monde a A.', 't-vert'), resultat('A a disparu', `${perdu} / ${v.nb}`, 'Fréquence 0 : l’allèle est perdu.', 't-rouge'), resultat('Encore les deux', `${v.nb - fix - perdu} / ${v.nb}`, v.N <= 20 ? 'Petite population : le hasard pèse lourd.' : 'Grande population : la dérive est plus lente.', 't-bleu')));
      };
      fill(corps, h('div', { class: 'deux' }, carte('Les réglages', curseur('Taille de la population N', { min: 5, max: 500, val: v.N }, (x) => { v.N = x; relancer(); }), curseur('Fréquence de départ', { min: 0.05, max: 0.95, pas: 0.05, val: v.p0 }, (x) => { v.p0 = x; relancer(); }), curseur('Générations', { min: 20, max: 300, val: v.gen }, (x) => { v.gen = x; relancer(); }), curseur('Sélection contre aa', { min: 0, max: 0.5, pas: 0.01, val: v.s }, (x) => { v.s = x; relancer(); }), curseur('Nombre de populations', { min: 1, max: 10, val: v.nb }, (x) => { v.nb = x; relancer(); }), btn('Relancer le hasard', relancer, 'dices', 'plein sm')), carte('Les populations', g.el)), res);
      relancer();
    },
  });
}

// ═══ Graphes ═══
export function graphes(zone, ctx) {
  const mem = ctx.memoire('graphes', { algo: 'dijkstra', s: 'A', t: 'G' });
  const v = mem.v;
  const G = M.VILLES;
  let etape = 0; let lecture = null;
  const res = h('div', {});
  const calcul = () => (v.algo === 'largeur' ? { ordre: M.largeur(G, v.s) } : v.algo === 'profondeur' ? { ordre: M.profondeur(G, v.s) } : M.dijkstra(G, v.s));
  const g = toile((x, W, H, c) => {
    const r = calcul(); const vus = new Set(r.ordre.slice(0, etape));
    const P = (k) => [30 + G.noeuds[k][0] * (W - 60), 24 + G.noeuds[k][1] * (H - 48)];
    const chem = v.algo === 'dijkstra' && etape >= r.ordre.length ? M.chemin(r.prec, v.s, v.t) : [];
    const surChem = (a, b) => chem.some((n, i) => i && ((chem[i - 1] === a && n === b) || (chem[i - 1] === b && n === a)));
    for (const [a, b, w] of G.aretes) { const A = P(a); const B = P(b); trait(x, surChem(a, b) ? '#ff6b5e' : c('encre3'), surChem(a, b) ? 5 : 2, [A, B]); if (v.algo === 'dijkstra') { const m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]; x.fillStyle = c('feuille'); x.beginPath(); x.arc(m[0], m[1], 11, 0, 7); x.fill(); ecrit(x, c('encre'), String(w), m[0], m[1] + 4, 'center'); } }
    for (const k of Object.keys(G.noeuds)) {
      const [px, py] = P(k); const i = r.ordre.indexOf(k); const vu = vus.has(k); const courant = r.ordre[etape - 1] === k;
      x.fillStyle = courant ? '#ffd43b' : vu ? '#3ecf7f' : c('feuille2'); x.beginPath(); x.arc(px, py, 20, 0, 7); x.fill();
      x.strokeStyle = k === v.s ? '#ffd43b' : c('encre3'); x.lineWidth = k === v.s ? 3 : 1.5; x.stroke();
      x.font = '700 14px system-ui'; ecrit(x, vu ? '#111' : c('encre'), k, px, py + 5, 'center'); x.font = '12px system-ui';
      if (vu && v.algo !== 'dijkstra') ecrit(x, c('encre2'), `n°${i + 1}`, px, py - 26, 'center');
      if (vu && v.algo === 'dijkstra') ecrit(x, '#ffd43b', `d = ${r.dist[k]}`, px, py - 26, 'center');
    }
  }, { hauteur: 400, label: 'Un graphe de villes reliées par des routes' });
  const maj = () => {
    mem.ecrire(); g.redessine();
    const r = calcul(); const fini = etape >= r.ordre.length;
    const lignes = [];
    lignes.push(resultat('Ordre de visite', petit(r.ordre.slice(0, etape).join(' → ') || '…'), `${etape} / ${r.ordre.length} sommets visités`));
    if (v.algo === 'dijkstra') { const c = M.chemin(r.prec, v.s, v.t); lignes.push(resultat(`Plus court chemin ${v.s} → ${v.t}`, fini ? petit(c.join(' → ')) : '…', fini ? `Longueur totale : ${r.dist[v.t]}` : 'Va jusqu’au bout pour le voir.', 't-rouge')); }
    lignes.push(resultat('Structure utilisée', v.algo === 'largeur' ? 'Une file' : v.algo === 'profondeur' ? 'Une pile' : petit('Une file de priorité'), v.algo === 'largeur' ? 'Premier arrivé, premier servi : on explore couche par couche.' : v.algo === 'profondeur' ? 'On va le plus loin possible, puis on revient en arrière.' : 'On traite toujours le sommet le plus proche du départ.', 't-bleu'));
    fill(res, rangee(...lignes));
  };
  const suivant = () => { const n = calcul().ordre.length; if (etape < n) { etape++; maj(); } else if (lecture) { clearInterval(lecture); lecture = null; } };
  const noeuds = Object.keys(G.noeuds).map((k) => [k, k]);
  fill(zone, h('div', { class: 'lab-barre' }, choix([['largeur', 'Parcours en largeur'], ['profondeur', 'Parcours en profondeur'], ['dijkstra', 'Dijkstra (plus court chemin)']], v.algo, (x) => { v.algo = x; etape = 0; maj(); }, 'Algorithme')),
    h('div', { class: 'deux', style: 'margin-top:16px' }, carte('Le graphe', g.el), carte('Les commandes', h('p', { class: 'lab-h3' }, 'Départ'), choix(noeuds, v.s, (x) => { v.s = x; etape = 0; maj(); }, 'Départ'), h('p', { class: 'lab-h3' }, 'Arrivée (Dijkstra)'), choix(noeuds, v.t, (x) => { v.t = x; maj(); }, 'Arrivée'),
      h('div', { class: 'rang', style: 'margin-top:12px' }, btn('Étape suivante', suivant, 'right', 'plein sm'), btn('Lecture', () => { if (lecture) return; lecture = setInterval(() => { if (!g.el.isConnected) { clearInterval(lecture); lecture = null; return; } suivant(); }, calme() ? 50 : 700); }, 'play', 'sm'), btn('Tout', () => { etape = calcul().ordre.length; maj(); }, 'skip', 'sm'), btn('Recommencer', () => { etape = 0; maj(); }, 'reset', 'sm')))), res);
  maj();
}

// ═══ Indices et taux (SES) ═══
export function indices(zone, ctx) {
  const mem = ctx.memoire('indices', { serie: '2015 100\n2016 101,2\n2017 102,3\n2018 104,1\n2019 105,2\n2020 105,7\n2021 107,4\n2022 113,1\n2023 118,6\n2024 121,1', base: 0, sal: 3, inf: 5 });
  const v = mem.v;
  const res = h('div', {});
  const lire = () => v.serie.split('\n').map((l) => l.trim().split(/[\s;\t]+/)).filter((p) => p.length >= 2).map(([a, b]) => [a, Number(b.replace(',', '.'))]).filter(([, b]) => Number.isFinite(b) && b > 0);
  const g = toile((x, W, H, c) => {
    const S = lire(); if (S.length < 2) return; const b = S[Math.min(v.base, S.length - 1)][1];
    const I = S.map(([, y]) => M.indice(y, b));
    const ann = S.every(([a]) => /^\d{4}$/.test(a)); const xs = S.map(([a], i) => (ann ? Number(a) : i));
    const { X, Y } = repere(x, W, H, c, { x0: xs[0], x1: xs.at(-1), y0: Math.min(...I, 100) * 0.97, y1: Math.max(...I, 100) * 1.03, nx: ann ? 'année' : 'rang', ny: `indice (base 100 en ${S[Math.min(v.base, S.length - 1)][0]})` });
    trait(x, c('encre3'), 1.5, [[X(xs[0]), Y(100)], [X(xs.at(-1)), Y(100)]], [6, 6]);
    trait(x, '#6d8dff', 3.5, I.map((y, i) => [X(xs[i]), Y(y)]));
    S.forEach((_, i) => point(x, i === v.base ? '#ffd43b' : '#6d8dff', X(xs[i]), Y(I[i]), i === v.base ? 7 : 4));
  }, { hauteur: 320, label: 'La série en indices base 100' });
  const maj = () => {
    mem.ecrire(); g.redessine();
    const S = lire();
    if (S.length < 2) { fill(res, resultat('Il faut au moins 2 lignes', '–', 'Une ligne par année : « année valeur ».', 't-orange')); return; }
    const b = S[Math.min(v.base, S.length - 1)]; const [d, f] = [S[0], S.at(-1)];
    fill(res, rangee(resultat(`Indice ${f[0]}`, ar(M.indice(f[1], b[1]), 4), `Base 100 en ${b[0]}`), resultat(`Variation ${d[0]} → ${f[0]}`, `${ar(M.taux(d[1], f[1]), 3)} %`, K('$\\dfrac{V_A - V_D}{V_D} \\times 100$'), 't-bleu'), resultat('Taux annuel moyen', `${ar(M.tcam(d[1], f[1], S.length - 1), 3)} %`, `Sur ${S.length - 1} ans`, 't-orange')),
      carte('Pouvoir d’achat', h('div', { class: 'duo' }, curseur('Hausse du salaire', { min: -5, max: 15, pas: 0.5, val: v.sal, unite: '%' }, (x) => { v.sal = x; maj(); }), curseur('Inflation', { min: -2, max: 15, pas: 0.5, val: v.inf, unite: '%' }, (x) => { v.inf = x; maj(); })), resultat('Pouvoir d’achat réel', `${M.reel(v.sal, v.inf) >= 0 ? '+' : ''}${ar(M.reel(v.sal, v.inf), 3)} %`, K(`$\\dfrac{1 + ${ar(v.sal / 100)}}{1 + ${ar(v.inf / 100)}} - 1$ : si les prix montent plus vite que le salaire, on s’appauvrit.`), M.reel(v.sal, v.inf) >= 0 ? 't-vert' : 't-rouge')));
  };
  const zt = saisie({ rows: 8, value: v.serie, 'aria-label': 'La série : une année et une valeur par ligne', spellcheck: 'false' });
  const base = h('div', {});
  const dessinerBase = () => fill(base, champ('Année de base', h('select', { class: 'saisie', onchange: (e) => { v.base = Number(e.target.value); maj(); } }, lire().map(([a], i) => h('option', { value: String(i), selected: i === v.base }, a)))));
  zt.oninput = () => { v.serie = zt.value; dessinerBase(); maj(); };
  fill(zone, h('div', { class: 'deux' }, carte('Ta série', zt, h('p', { class: 'discret' }, 'Exemple : un indice des prix (valeurs indicatives). Colle tes propres données depuis un tableur.'), base), carte('En indices', g.el)), res);
  dessinerBase(); maj();
}

// ═══ Climat ═══
export function climat(zone, ctx) {
  const mem = ctx.memoire('climat', { albedo: 0.3, eps: 0.78, co2: 420, S: 1361 });
  const v = mem.v;
  const res = h('div', {});
  const g = toile((x, W, H, c) => {
    const r = M.climat(v.S, v.albedo, v.eps, v.co2);
    const sol = H - 50; const atm = 70;
    x.fillStyle = r.Ts > 293 ? '#a35b3b' : r.Ts < 273 ? '#d9e6f2' : '#3f7d4e'; x.fillRect(0, sol, W, 50);
    x.fillStyle = `rgba(120,160,255,${0.08 + v.eps * 0.18})`; x.fillRect(0, atm, W, sol - atm);
    ecrit(x, c('encre2'), 'atmosphère', W * 0.2, atm + 16);
    const fl = (x0, y0, x1, y1, coul, ep, nom) => { trait(x, coul, ep, [[x0, y0], [x1, y1]]); const an = Math.atan2(y1 - y0, x1 - x0); trait(x, coul, ep, [[x1 - 12 * Math.cos(an - 0.4), y1 - 12 * Math.sin(an - 0.4)], [x1, y1], [x1 - 12 * Math.cos(an + 0.4), y1 - 12 * Math.sin(an + 0.4)]]); if (nom) ecrit(x, coul, nom, (x0 + x1) / 2 + 8, (y0 + y1) / 2); };
    const k = 0.03;
    fl(W * 0.12, 10, W * 0.12, sol - 4, '#ffd43b', Math.max(2, 340 * k * (1 - v.albedo) * 0.6));
    fl(W * 0.16, sol - 6, W * 0.3, 10, '#fff7c2', Math.max(1.5, 340 * v.albedo * k * 0.6));
    fl(W * 0.55, sol - 4, W * 0.55, 10, '#ff6b5e', Math.max(2, 6 * (1 - v.eps) + 1));
    fl(W * 0.75, atm + 10, W * 0.75, sol - 6, '#ff9a8b', Math.max(2, 9 * v.eps));
    [['#ffd43b', 'lumière du Soleil'], ['#fff7c2', 'réfléchie (albédo)'], ['#ff6b5e', 'infrarouge vers l’espace'], ['#ff9a8b', 'renvoyé par l’effet de serre']].forEach(([coul, nom], i) => { x.fillStyle = coul; x.fillRect(W - 190, 10 + i * 16, 10, 10); ecrit(x, c('encre'), nom, W - 174, 19 + i * 16); });
    x.font = '700 22px system-ui'; ecrit(x, '#fff', `${ar(r.Ts - 273.15, 3)} °C`, W - 14, sol + 34, 'right'); x.font = '12px system-ui';
  }, { hauteur: 340, label: 'Le bilan radiatif de la Terre' });
  const maj = () => {
    mem.ecrire(); g.redessine();
    const r = M.climat(v.S, v.albedo, v.eps, v.co2); const ref = M.climat(1361, 0.3, 0.78, 280).Ts;
    fill(res, rangee(resultat('Température moyenne', `${ar(r.Ts - 273.15, 3)} °C`, `Écart avec l’ère préindustrielle : ${r.Ts - ref >= 0 ? '+' : ''}${ar(r.Ts - ref, 2)} °C`, r.Ts - ref > 2 ? 't-rouge' : r.Ts - ref > 0.5 ? 't-orange' : 't-vert'), resultat('Sans effet de serre', `${ar(r.Te - 273.15, 3)} °C`, 'Une Terre gelée : l’effet de serre naturel est vital.', 't-bleu'), resultat('Forçage du CO₂', `${ar(r.forcage, 3)} W/m²`, K('$\\Delta F = 5{,}35 \\ln\\dfrac{C}{280}$'), 't-orange')),
      h('p', { class: 'discret' }, 'Modèle très simplifié à une couche, pour comprendre les mécanismes : il ne remplace pas les modèles du GIEC (qui tiennent compte de la vapeur d’eau, des nuages, des océans…).'));
  };
  fill(zone, h('div', { class: 'deux' }, carte('Les réglages', curseur('CO₂ dans l’air', { min: 180, max: 1200, val: v.co2, unite: 'ppm' }, (x) => { v.co2 = x; maj(); }), h('div', { class: 'rang' }, [[180, 'Ère glaciaire'], [280, '1850'], [420, 'Aujourd’hui'], [560, 'Doublé']].map(([k, n]) => btn(n, () => { v.co2 = k; mem.ecrire(); climat(zone, ctx); }, null, 'sm'))), curseur('Albédo (part réfléchie)', { min: 0.1, max: 0.7, pas: 0.01, val: v.albedo }, (x) => { v.albedo = x; maj(); }), curseur('Effet de serre naturel ε', { min: 0, max: 1, pas: 0.01, val: v.eps }, (x) => { v.eps = x; maj(); }), curseur('Puissance du Soleil', { min: 1200, max: 1500, val: v.S, unite: 'W/m²' }, (x) => { v.S = x; maj(); })), carte('Le bilan radiatif', g.el)), res);
  maj();
}
