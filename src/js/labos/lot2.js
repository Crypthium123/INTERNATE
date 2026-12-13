// Deuxième lot d'outils : on manipule, ça réagit tout de suite.
import { h, fill, icon, choix, saisie, champ, nb, btn, carte, curseur, resultat, toile, trait, point, ecrit, repere, rendreLigne, tableau, toast } from './kit.js';
import * as M from '../logic/lot2.js';

const ar = (v, c = 3) => (Number.isFinite(v) ? nb(Number(v.toPrecision(c))) : '–');
const K = (t) => rendreLigne(t);
/** Un champ numérique : accepte la virgule et les calculs (2/3, 1,5*4…). */
function num(label, val, fn, aide) {
  const i = saisie({ type: 'text', inputmode: 'decimal', value: String(val).replace('.', ','), autocomplete: 'off' });
  i.oninput = () => { const t = i.value.trim().replace(/,/g, '.'); const v = t === '' ? NaN : Number(t); i.setAttribute('aria-invalid', String(!Number.isFinite(v))); if (Number.isFinite(v)) fn(v); };
  return champ(label, i, aide ? { aide } : {});
}
/** Le cadre commun : une barre de parties, puis le corps. */
function parties(zone, mem, liste, MODES) {
  const corps = h('div', {});
  const lancer = (k) => { mem.v.mode = k; mem.ecrire(); (MODES[k] || MODES[liste[0][0]])(corps); };
  fill(zone, h('div', { class: 'lab-barre' }, choix(liste, MODES[mem.v.mode] ? mem.v.mode : liste[0][0], lancer, 'Partie')), h('div', { style: 'margin-top:16px' }, corps));
  lancer(MODES[mem.v.mode] ? mem.v.mode : liste[0][0]);
}
const rangee = (...c) => h('div', { class: 'duo trio' }, ...c);
const enlever = (nom, fn) => h('button', { class: 'btn sm ico', type: 'button', 'aria-label': nom, title: nom, onclick: fn }, icon('x'));
const petit = (t) => h('span', { class: 'gn-petit' }, t);

// ═══ Proportionnalité et pourcentages ═══
export function proportion(zone, ctx) {
  const mem = ctx.memoire('proportion', { mode: 'tableau', a: 4, b: 6, c: 10, prix: 80, taux: [20, -10] });
  const v = mem.v;
  parties(zone, mem, [['tableau', 'Produit en croix'], ['pourcent', 'Pourcentages'], ['evolutions', 'Évolutions successives']], {
    tableau(corps) {
      const res = h('div', {});
      const maj = () => {
        mem.ecrire();
        const x = M.quatrieme(v.a, v.b, v.c);
        fill(res, h('div', { class: 'deux' }, carte('Le tableau', tableau(['', 'Colonne 1', 'Colonne 2'], [['Grandeur 1', nb(v.a), nb(v.c)], ['Grandeur 2', nb(v.b), h('strong', { class: 'pc-x' }, `? = ${ar(x, 6)}`)]]), h('p', { class: 'discret', style: 'margin-top:10px' }, `Coefficient : × ${ar(v.b / v.a, 5)} pour passer de la ligne 1 à la ligne 2.`)),
          carte('Le produit en croix', K(`$? = \\dfrac{${nb(v.b)} \\times ${nb(v.c)}}{${nb(v.a)}} = ${ar(x, 6)}$`), h('p', { class: 'discret' }, 'On multiplie les deux nombres en diagonale, puis on divise par le troisième.'))));
      };
      fill(corps, carte('Si…', h('div', { class: 'duo trio' }, num('a', v.a, (x) => { if (x) { v.a = x; maj(); } }, 'correspond à…'), num('b', v.b, (x) => { v.b = x; maj(); }), num('alors c', v.c, (x) => { v.c = x; maj(); }, 'correspond à ?'))), res);
      maj();
    },
    pourcent(corps) {
      const res = h('div', {});
      const t = { val: v.taux[0] ?? 20 };
      const maj = () => {
        mem.ecrire();
        const k = M.coef(t.val); const apres = v.prix * k;
        fill(res, rangee(resultat('Après', `${ar(apres, 6)}`, `${nb(v.prix)} × ${ar(k, 5)}`), resultat('Différence', `${t.val >= 0 ? '+' : ''}${ar(apres - v.prix, 6)}`, `${ar(Math.abs(t.val))} % de ${nb(v.prix)}`, 't-orange'), resultat('Pour revenir', `${ar(M.reciproque(t.val), 4)} %`, 'Le taux inverse n’est pas l’opposé !', 't-bleu')),
          carte('Le coefficient multiplicateur', K(`$${t.val >= 0 ? 'Augmenter' : 'Baisser'} \\text{ de } ${ar(Math.abs(t.val))}\\,\\% \\;\\Leftrightarrow\\; \\times \\left(1 ${t.val >= 0 ? '+' : '-'} \\dfrac{${ar(Math.abs(t.val))}}{100}\\right) = \\times ${ar(k, 5)}$`)));
      };
      fill(corps, carte('Le calcul', h('div', { class: 'duo' }, num('Valeur de départ', v.prix, (x) => { v.prix = x; maj(); }), curseur('Taux', { min: -90, max: 200, val: t.val, unite: '%' }, (x) => { t.val = x; v.taux[0] = x; maj(); }))), res);
      maj();
    },
    evolutions(corps) {
      const res = h('div', {});
      const liste = h('div', { class: 'pc-liste' });
      const maj = () => {
        mem.ecrire();
        const g = M.global(v.taux);
        fill(res, rangee(resultat('Évolution globale', `${g >= 0 ? '+' : ''}${ar(g, 4)} %`, `Coefficient global : × ${ar(1 + g / 100, 5)}`), resultat('Somme des taux', `${ar(v.taux.reduce((s, x) => s + x, 0), 4)} %`, 'Ce n’est PAS l’évolution globale : on multiplie, on n’additionne pas.', 't-rouge'), resultat(`${nb(v.prix)} devient`, ar(v.prix * (1 + g / 100), 6), '', 't-vert')),
          carte('Pourquoi', K(`$${v.taux.map((x) => `(1 ${x >= 0 ? '+' : '-'} ${ar(Math.abs(x) / 100, 4)})`).join(' \\times ') || '1'} = ${ar(1 + g / 100, 5)}$`)));
      };
      const dessiner = () => fill(liste, v.taux.map((x, i) => h('div', { class: 'pc-ligne' }, curseur(`Évolution ${i + 1}`, { min: -90, max: 200, val: x, unite: '%' }, (y) => { v.taux[i] = y; maj(); }), v.taux.length > 1 ? enlever(`Enlever l’évolution ${i + 1}`, () => { v.taux.splice(i, 1); dessiner(); maj(); }) : null)), v.taux.length < 8 ? btn('Ajouter une évolution', () => { v.taux.push(10); dessiner(); maj(); }, 'plus', 'sm') : null);
      fill(corps, carte('Les évolutions, l’une après l’autre', num('Valeur de départ', v.prix, (x) => { v.prix = x; maj(); }), liste), res);
      dessiner(); maj();
    },
  });
}

// ═══ Pythagore et Thalès ═══
export function pythagore(zone, ctx) {
  const mem = ctx.memoire('pythagore', { mode: 'pyth', a: 3, b: 4, r: [5, 12, 13], k: 0.6 });
  const v = mem.v;
  parties(zone, mem, [['pyth', 'Pythagore'], ['reci', 'Est-il rectangle ?'], ['thales', 'Thalès']], {
    pyth(corps) {
      const res = h('div', {});
      const g = toile((x, W, H, c) => {
        // le triangle et les trois carrés construits vers l'extérieur (coordonnées en unités, puis mises à l'échelle)
        const { a, b } = v;
        const A = [0, 0]; const B = [b, 0]; const C = [0, a];
        const ext = (P, Q) => { const dx = Q[0] - P[0]; const dy = Q[1] - P[1]; return [P, Q, [Q[0] + dy, Q[1] - dx], [P[0] + dy, P[1] - dx]]; };
        const carres = [[ext(A, B), '#4cc3f7', b * b], [ext(C, A), '#ffd43b', a * a], [ext(B, C), '#ff6b5e', a * a + b * b]];
        const tous = carres.flatMap(([q]) => q);
        const xs = tous.map((p) => p[0]); const ys = tous.map((p) => p[1]);
        const x0 = Math.min(...xs); const x1 = Math.max(...xs); const y0 = Math.min(...ys); const y1 = Math.max(...ys);
        const s = Math.min((W - 30) / (x1 - x0), (H - 30) / (y1 - y0));
        const T = ([px, py]) => [W / 2 + (px - (x0 + x1) / 2) * s, H / 2 - (py - (y0 + y1) / 2) * s];
        for (const [q, coul, aire] of carres) {
          const Q = q.map(T); x.fillStyle = coul; x.globalAlpha = 0.25; x.beginPath(); Q.forEach((p, k) => (k ? x.lineTo(...p) : x.moveTo(...p))); x.fill(); x.globalAlpha = 1; trait(x, coul, 2, [...Q, Q[0]]);
          const m = Q.reduce((acc, p) => [acc[0] + p[0] / 4, acc[1] + p[1] / 4], [0, 0]); x.font = '700 15px system-ui'; ecrit(x, c('encre'), ar(aire, 4), m[0], m[1] + 5, 'center'); x.font = '12px system-ui';
        }
        const [tA, tB, tC] = [A, B, C].map(T);
        trait(x, c('encre'), 3, [tA, tB, tC, tA]);
        trait(x, c('encre'), 1.5, [[tA[0] + 12, tA[1]], [tA[0] + 12, tA[1] - 12], [tA[0], tA[1] - 12]]);
      }, { hauteur: 380, label: 'Un triangle rectangle et les carrés construits sur ses côtés' });
      const maj = () => { mem.ecrire(); g.redessine(); const c = Math.hypot(v.a, v.b); fill(res, rangee(resultat('Hypoténuse', ar(c, 5), 'Le côté opposé à l’angle droit.'), resultat('Le carré rouge', ar(c * c, 5), `= ${ar(v.a * v.a)} + ${ar(v.b * v.b)}`, 't-rouge'), resultat('Périmètre', ar(v.a + v.b + c, 5), `Aire : ${ar((v.a * v.b) / 2, 5)}`, 't-bleu')), carte('Le calcul', K(`$BC^2 = AB^2 + AC^2 = ${nb(v.a)}^2 + ${nb(v.b)}^2 = ${ar(c * c, 6)}$, donc $BC = \\sqrt{${ar(c * c, 6)}} \\approx ${ar(c, 5)}$`))); };
      fill(corps, h('div', { class: 'deux' }, carte('Les côtés de l’angle droit', curseur('Côté jaune', { min: 1, max: 12, pas: 0.5, val: v.a }, (x) => { v.a = x; maj(); }), curseur('Côté bleu', { min: 1, max: 12, pas: 0.5, val: v.b }, (x) => { v.b = x; maj(); }), h('p', { class: 'discret' }, 'L’aire du carré rouge est toujours égale à la somme des deux autres : c’est le théorème de Pythagore.')), carte('La figure', g.el)), res);
      maj();
    },
    reci(corps) {
      const res = h('div', {});
      const maj = () => {
        mem.ecrire();
        const [a, b, c] = v.r; const r = M.rectangle(a, b, c); const [p, q, z] = [a, b, c].sort((x, y) => x - y);
        fill(res, resultat(r.rect ? 'Oui, il est rectangle' : 'Non, il n’est pas rectangle', r.rect ? 'Rectangle ✓' : 'Pas rectangle', r.rect ? `L’angle droit est en face du côté ${nb(z)}.` : `${ar(r.grand, 6)} ≠ ${ar(r.somme, 6)}`, r.rect ? 't-vert' : 't-rouge'), carte('La rédaction', h('ol', { class: 'lab-c-pas' }, h('li', {}, `Le plus grand côté mesure ${nb(z)} : ${nb(z)}² = ${ar(r.grand, 6)}.`), h('li', {}, `${nb(p)}² + ${nb(q)}² = ${ar(p * p, 6)} + ${ar(q * q, 6)} = ${ar(r.somme, 6)}.`), h('li', {}, r.rect ? 'Les deux résultats sont égaux : d’après la réciproque du théorème de Pythagore, le triangle est rectangle.' : 'Les deux résultats sont différents : d’après la contraposée du théorème de Pythagore, le triangle n’est pas rectangle.'))));
      };
      fill(corps, carte('Les trois côtés', h('div', { class: 'duo trio' }, ...[0, 1, 2].map((i) => num(`Côté ${i + 1}`, v.r[i], (x) => { if (x > 0) { v.r[i] = x; maj(); } }))), h('div', { class: 'rang', style: 'margin-top:10px' }, [[3, 4, 5], [5, 12, 13], [8, 15, 17], [4, 5, 6]].map((t) => btn(t.join(' – '), () => { v.r = [...t]; corps.querySelectorAll('input.saisie').forEach((i, k) => { i.value = String(t[k]); }); maj(); }, null, 'sm')))), res);
      maj();
    },
    thales(corps) {
      const res = h('div', {});
      const AB = 8; const AC = 6; const BC = 7;
      const g = toile((x, W, H, c) => {
        const s = Math.min(W / 11, H / 7.5);
        const A = [W * 0.12, H * 0.85]; const B = [A[0] + AB * s, A[1]]; const C = [A[0] + 2.2 * s, A[1] - 5.6 * s];
        const k = v.k; const Mp = [A[0] + (B[0] - A[0]) * k, A[1]]; const N = [A[0] + (C[0] - A[0]) * k, A[1] + (C[1] - A[1]) * k];
        x.fillStyle = 'rgba(76,195,247,.15)'; x.beginPath(); x.moveTo(...A); x.lineTo(...B); x.lineTo(...C); x.fill();
        trait(x, c('encre'), 2.5, [A, B, C, A]);
        trait(x, '#ff6b5e', 3.5, [Mp, N]);
        for (const [P, n, dx, dy] of [[A, 'A', -14, 16], [B, 'B', 6, 16], [C, 'C', 0, -10], [Mp, 'M', 0, 18], [N, 'N', -16, -4]]) { point(x, n === 'M' || n === 'N' ? '#ff6b5e' : c('encre'), P[0], P[1], 4); ecrit(x, c('encre'), n, P[0] + dx, P[1] + dy); }
      }, { hauteur: 340, label: 'Configuration de Thalès : (MN) parallèle à (BC)' });
      const maj = () => { mem.ecrire(); g.redessine(); const k = v.k; fill(res, rangee(resultat('AM', ar(AB * k, 4), `AB = ${AB}`), resultat('AN', ar(AC * k, 4), `AC = ${AC}`, 't-bleu'), resultat('MN', ar(BC * k, 4), `BC = ${BC}`, 't-rouge')), carte('Les rapports égaux', K(`$\\dfrac{AM}{AB} = \\dfrac{AN}{AC} = \\dfrac{MN}{BC} = ${ar(k, 4)}$`), h('p', { class: 'discret' }, 'Ça marche parce que (MN) est parallèle à (BC). Si le rapport est plus grand que 1, M et N sortent du triangle : c’est un agrandissement.'))); };
      fill(corps, h('div', { class: 'deux' }, carte('Fais glisser (MN)', curseur('Rapport k = AM / AB', { min: 0.1, max: 1.3, pas: 0.05, val: v.k }, (x) => { v.k = x; maj(); })), carte('La figure', g.el)), res);
      maj();
    },
  });
}

// ═══ Calcul littéral ═══
export function litteral(zone, ctx) {
  const mem = ctx.memoire('litteral', { mode: 'dev', a: 2, b: 3, c: 1, d: -5, p: 1, q: 6, r: 9 });
  const v = mem.v;
  const mx = (k) => (k === 1 ? 'x' : k === -1 ? '-x' : `${k}x`);
  parties(zone, mem, [['dev', 'Développer'], ['fact', 'Factoriser']], {
    dev(corps) {
      const res = h('div', {});
      const maj = () => {
        mem.ecrire();
        const { a, b, c, d } = v; const r = M.developper(a, b, c, d);
        const cell = (t) => h('td', { class: 'lt-cel' }, K(`$${t}$`));
        fill(res, h('div', { class: 'deux' }, carte('Le tableau de la double distributivité', h('div', { class: 'lab-defile' }, h('table', { class: 'lab-table lt-grille' }, h('thead', {}, h('tr', {}, h('th', {}, K('$\\times$')), h('th', { scope: 'col' }, K(`$${mx(c)}$`)), h('th', { scope: 'col' }, K(`$${d}$`)))), h('tbody', {}, h('tr', {}, h('th', { scope: 'row' }, K(`$${mx(a)}$`)), cell(M.trinome(a * c, 0, 0)), cell(M.trinome(0, a * d, 0))), h('tr', {}, h('th', { scope: 'row' }, K(`$${b}$`)), cell(M.trinome(0, b * c, 0)), cell(String(b * d))))))),
          carte('Étape par étape', h('ol', { class: 'lab-c-pas' }, r.etapes.map((e) => h('li', {}, K(e)))))), resultat('Forme développée', petit(K(`$${M.trinome(r.p, r.q, r.r)}$`)), '', 't-vert'));
      };
      const cs = (n, k) => curseur(n, { min: -9, max: 9, val: v[k] }, (x) => { v[k] = x || (k === 'a' || k === 'c' ? 1 : 0); maj(); });
      fill(corps, carte(h('span', {}, 'Développe ', K('$(ax + b)(cx + d)$')), h('div', { class: 'duo' }, cs('a', 'a'), cs('b', 'b'), cs('c', 'c'), cs('d', 'd'))), res);
      maj();
    },
    fact(corps) {
      const res = h('div', {});
      const maj = () => {
        mem.ecrire();
        const f = M.factoriser(v.p, v.q, v.r);
        fill(res, f ? h('div', {}, resultat('Forme factorisée', petit(K(`$${f.forme}$`)), '', 't-vert'), carte('La règle utilisée', K(f.regle))) : resultat('Pas de factorisation simple', 'Rien d’évident', 'Ni facteur commun, ni identité remarquable. Au lycée, on passerait par le discriminant Δ.', 't-orange'));
      };
      fill(corps, carte(h('span', {}, 'Factorise ', K('$px^2 + qx + r$')), h('div', { class: 'duo trio' }, num('p', v.p, (x) => { v.p = Math.round(x); maj(); }), num('q', v.q, (x) => { v.q = Math.round(x); maj(); }), num('r', v.r, (x) => { v.r = Math.round(x); maj(); })), h('p', { class: 'discret', style: 'margin-top:10px' }, 'Essaie 1, 6, 9 puis 4, −12, 9 puis 1, 0, −16 puis 3, 6, 0.')), res);
      maj();
    },
  });
}

// ═══ Dosage par titrage ═══
const ACIDES = { hcl: ['Acide chlorhydrique (fort)', -10], ethan: ['Acide éthanoïque (vinaigre)', 4.76], methan: ['Acide méthanoïque', 3.75], nh4: ['Ion ammonium', 9.25] };
const INDIC = [['Hélianthine', 3.1, 4.4, '#e8453c', '#f3a33a'], ['Bleu de bromothymol', 6, 7.6, '#e8c83c', '#3c6fe8'], ['Phénolphtaléine', 8.2, 10, 'rgba(255,255,255,.15)', '#e83cb4']];
const teinte = (ind, pH) => (pH < ind[1] ? ind[3] : pH > ind[2] ? ind[4] : ind[1] === 6 ? '#3cb36b' : ind[0] === 'Hélianthine' ? '#f07a3a' : '#f3a0d8');
export function titrage(zone, ctx) {
  const mem = ctx.memoire('titrage', { acide: 'ethan', Ca: 0.1, Va: 20, Cb: 0.1, Vb: 10, ind: 2 });
  const v = mem.v;
  const res = h('div', {});
  const ph = (Vb) => M.phTitrage(v.Ca, v.Va, v.Cb, Vb, ACIDES[v.acide][1]);
  const bec = toile((x, W, H, c) => {
    const p = ph(v.Vb); const col = teinte(INDIC[v.ind], p);
    const cx = W / 2; const bw = Math.min(150, W * 0.5);
    // burette
    x.fillStyle = c('feuille2'); x.fillRect(cx - 9, 10, 18, H * 0.42); trait(x, c('encre3'), 2, [[cx - 9, 10], [cx - 9, H * 0.42 + 10], [cx - 3, H * 0.47], [cx + 3, H * 0.47], [cx + 9, H * 0.42 + 10], [cx + 9, 10]]);
    const reste = Math.max(0, 1 - v.Vb / 50); x.fillStyle = 'rgba(109,141,255,.55)'; x.fillRect(cx - 7, 12 + (1 - reste) * (H * 0.42 - 4), 14, reste * (H * 0.42 - 4));
    // bécher
    const by = H * 0.55; const bh = H * 0.4; const niv = Math.min(0.9, 0.35 + (v.Va + v.Vb) / 200);
    x.fillStyle = col; x.globalAlpha = 0.85; x.fillRect(cx - bw / 2 + 3, by + bh * (1 - niv), bw - 6, bh * niv - 3); x.globalAlpha = 1;
    trait(x, c('encre'), 2.5, [[cx - bw / 2, by], [cx - bw / 2, by + bh], [cx + bw / 2, by + bh], [cx + bw / 2, by]]);
    ecrit(x, c('encre'), `pH ${ar(p, 3)}`, cx + bw / 2 + 10, by + bh / 2);
  }, { hauteur: 300, label: 'La burette et le bécher, avec la couleur de l’indicateur' });
  const g = toile((x, W, H, c) => {
    const Ve = M.volumeEquivalence(v.Ca, v.Va, v.Cb); const vm = Math.min(50, Math.max(5, Ve * 2));
    const { X, Y } = repere(x, W, H, c, { x0: 0, x1: vm, y0: 0, y1: 14, nx: 'V soude (mL)', ny: 'pH' });
    const ind = INDIC[v.ind]; x.fillStyle = ind[4]; x.globalAlpha = 0.12; x.fillRect(X(0), Y(ind[2]), X(vm) - X(0), Y(ind[1]) - Y(ind[2])); x.globalAlpha = 1;
    trait(x, '#ff6b5e', 3.5, Array.from({ length: 241 }, (_, i) => [X((i * vm) / 240), Y(ph((i * vm) / 240))]));
    if (Ve <= vm) { trait(x, c('encre3'), 1.5, [[X(Ve), Y(0)], [X(Ve), Y(ph(Ve))]], [5, 5]); ecrit(x, c('encre'), `Véq = ${ar(Ve)} mL`, X(Ve) + 6, Y(1)); }
    if (ACIDES[v.acide][1] > 0 && Ve / 2 <= vm) { point(x, '#3ecf7f', X(Ve / 2), Y(ph(Ve / 2)), 5); ecrit(x, c('encre'), `pH = pKa`, X(Ve / 2) + 8, Y(ph(Ve / 2)) - 8); }
    if (v.Vb <= vm) point(x, '#ffd43b', X(v.Vb), Y(ph(v.Vb)), 7);
  }, { hauteur: 340, label: 'Courbe de titrage pH en fonction du volume versé' });
  let vb;
  const maj = () => {
    mem.ecrire(); bec.redessine(); g.redessine();
    const Ve = M.volumeEquivalence(v.Ca, v.Va, v.Cb); const p = ph(v.Vb); const pe = ph(Ve);
    const bon = INDIC.findIndex((i) => pe >= i[1] - 0.6 && pe <= i[2] + 0.6);
    fill(res, rangee(resultat('pH maintenant', ar(p, 3), v.Vb < Ve ? 'Avant l’équivalence : l’acide est en excès.' : v.Vb > Ve ? 'Après l’équivalence : la soude est en excès.' : 'Équivalence !'), resultat('Volume équivalent', `${ar(Ve)} mL`, K(`$C_a V_a = C_b V_E$`), 't-bleu'), resultat('Indicateur conseillé', petit(bon >= 0 ? INDIC[bon][0] : '–'), `pH à l’équivalence : ${ar(pe, 3)}`, bon === v.ind ? 't-vert' : 't-orange')));
  };
  const inds = choix(INDIC.map((i, k) => [String(k), i[0]]), String(v.ind), (x) => { v.ind = Number(x); maj(); }, 'Indicateur');
  vb = curseur('Soude versée', { min: 0, max: 50, pas: 0.1, val: v.Vb, unite: 'mL' }, (x) => { v.Vb = x; maj(); });
  fill(zone, h('div', { class: 'deux' }, carte('Le montage', bec.el, vb, h('div', { class: 'rang', style: 'margin-top:8px' }, btn('+ 1 mL', () => { v.Vb = Math.min(50, +(v.Vb + 1).toFixed(1)); vb.val = v.Vb; maj(); }, 'plus', 'sm'), btn('+ 0,1 mL', () => { v.Vb = Math.min(50, +(v.Vb + 0.1).toFixed(1)); vb.val = v.Vb; maj(); }, null, 'sm'), btn('Vider', () => { v.Vb = 0; vb.val = 0; maj(); }, 'reset', 'sm'))), carte('La courbe', g.el)),
    carte('Les réglages', choix(Object.entries(ACIDES).map(([k, a]) => [k, a[0]]), v.acide, (x) => { v.acide = x; maj(); }, 'Acide titré'), h('div', { class: 'duo trio', style: 'margin-top:10px' }, curseur('Concentration de l’acide', { min: 0.01, max: 0.5, pas: 0.01, val: v.Ca, unite: 'mol/L' }, (x) => { v.Ca = x; maj(); }), curseur('Volume d’acide', { min: 5, max: 50, val: v.Va, unite: 'mL' }, (x) => { v.Va = x; maj(); }), curseur('Concentration de la soude', { min: 0.01, max: 0.5, pas: 0.01, val: v.Cb, unite: 'mol/L' }, (x) => { v.Cb = x; maj(); })), h('div', { style: 'margin-top:10px' }, inds)), res);
  maj();
}

// ═══ Tableau d'avancement ═══
const REACTIONS = {
  methane: { nom: 'Combustion du méthane', r: [[1, 'CH₄'], [2, 'O₂']], p: [[1, 'CO₂'], [2, 'H₂O']] },
  eau: { nom: 'Synthèse de l’eau', r: [[2, 'H₂'], [1, 'O₂']], p: [[2, 'H₂O']] },
  fer: { nom: 'Rouille du fer', r: [[4, 'Fe'], [3, 'O₂']], p: [[2, 'Fe₂O₃']] },
  ammoniac: { nom: 'Synthèse de l’ammoniac', r: [[1, 'N₂'], [3, 'H₂']], p: [[2, 'NH₃']] },
  propane: { nom: 'Combustion du propane', r: [[1, 'C₃H₈'], [5, 'O₂']], p: [[3, 'CO₂'], [4, 'H₂O']] },
};
export function avancement(zone, ctx) {
  const mem = ctx.memoire('avancement', { reac: 'methane', n: { methane: [2, 3], eau: [3, 1], fer: [2, 2], ammoniac: [2, 3], propane: [1, 4] }, f: 1 });
  const v = mem.v;
  const corps = h('div', {});
  const dessiner = () => {
    const R = REACTIONS[v.reac]; const n0 = v.n[v.reac];
    const res = h('div', {});
    const g = toile((x, W, H, c) => {
      const r = M.avancement(R.r.map(([a], i) => [a, n0[i]]), R.p.map(([a]) => [a, 0])); const xx = r.xmax * v.f;
      const esp = [...R.r.map(([a, nom], i) => [nom, n0[i] - a * xx, '#ffd43b']), ...R.p.map(([a, nom]) => [nom, a * xx, '#3ecf7f'])];
      const max = Math.max(...R.r.map((_, i) => n0[i]), ...R.p.map(([a]) => a * r.xmax), 0.1);
      const bw = W / esp.length;
      esp.forEach(([nom, q, coul], i) => { const hh = (q / max) * (H - 60); x.fillStyle = coul; x.fillRect(i * bw + bw * 0.2, H - 30 - hh, bw * 0.6, hh); ecrit(x, c('encre'), nom, i * bw + bw / 2, H - 10, 'center'); ecrit(x, c('encre'), `${ar(q, 3)} mol`, i * bw + bw / 2, H - 36 - hh, 'center'); });
    }, { hauteur: 260, label: 'Quantités de chaque espèce' });
    const maj = () => {
      mem.ecrire(); g.redessine();
      const r = M.avancement(R.r.map(([a], i) => [a, n0[i]]), R.p.map(([a]) => [a, 0])); const xx = r.xmax * v.f;
      const lig = (nom, f) => [nom, ...R.r.map(([a], i) => ar(n0[i] - a * f, 4)), ...R.p.map(([a]) => ar(a * f, 4))];
      fill(res, carte('Le tableau d’avancement', tableau(['État', ...R.r.map(([, s]) => s), ...R.p.map(([, s]) => s)], [lig('Initial (x = 0)', 0), ['En cours (x)', ...R.r.map(([a], i) => `${ar(n0[i], 3)} − ${a === 1 ? '' : a}x`), ...R.p.map(([a]) => (a === 1 ? 'x' : `${a}x`))], lig(`Maintenant (x = ${ar(xx, 3)})`, xx), lig(`Final (xmax = ${ar(r.xmax, 3)})`, r.xmax)])),
        rangee(resultat('Avancement maximal', `${ar(r.xmax, 4)} mol`, `Le plus petit des n₀ ÷ coefficient.`), resultat('Réactif limitant', r.limitants.map((i) => R.r[i][1]).join(' et '), r.limitants.length > 1 ? 'Mélange stœchiométrique : tout est consommé.' : 'C’est lui qui s’épuise en premier.', 't-rouge'), resultat('Il reste', petit(R.r.map(([, s], i) => `${ar(r.finR[i], 3)} mol de ${s}`).join(', ')), 'À la fin de la réaction.', 't-bleu')));
    };
    fill(corps, h('div', { class: 'deux' }, carte(`${R.r.map(([a, s]) => `${a === 1 ? '' : a}${s}`).join(' + ')} → ${R.p.map(([a, s]) => `${a === 1 ? '' : a}${s}`).join(' + ')}`, ...R.r.map(([, s], i) => curseur(`${s} au départ`, { min: 0.1, max: 10, pas: 0.1, val: n0[i], unite: 'mol' }, (x) => { n0[i] = x; maj(); })), curseur('Avancement de la réaction', { min: 0, max: 1, pas: 0.01, val: v.f }, (x) => { v.f = x; maj(); })), carte('Les quantités', g.el)), res);
    maj();
  };
  fill(zone, h('div', { class: 'lab-barre' }, choix(Object.entries(REACTIONS).map(([k, r]) => [k, r.nom]), v.reac, (x) => { v.reac = x; dessiner(); }, 'Réaction')), h('div', { style: 'margin-top:16px' }, corps));
  dessiner();
}

// ═══ Circuit RC ═══
export function condensateur(zone, ctx) {
  const mem = ctx.memoire('condensateur', { E: 5, R: 10, C: 100, sens: 'charge' });
  const v = mem.v;
  const res = h('div', {});
  const tau = () => (v.R * 1e3 * v.C * 1e-6);
  const g = toile((x, W, H, c) => {
    const t = tau(); const tf = 6 * t; const f = v.sens === 'charge' ? M.charge : M.decharge;
    const { X, Y } = repere(x, W, H, c, { x0: 0, x1: tf * 1000, y0: 0, y1: v.E * 1.12, nx: 't (ms)', ny: 'uC (V)' });
    trait(x, c('encre3'), 1.5, [[X(0), Y(v.E)], [X(tf * 1000), Y(v.E)]], [6, 6]);
    if (v.sens === 'charge') trait(x, '#ff6b5e', 1.5, [[X(0), Y(0)], [X(t * 1000), Y(v.E)]], [4, 4]); else trait(x, '#ff6b5e', 1.5, [[X(0), Y(v.E)], [X(t * 1000), Y(0)]], [4, 4]);
    trait(x, '#6d8dff', 3.5, Array.from({ length: 201 }, (_, i) => [X((i * tf * 1000) / 200), Y(f(v.E, t, (i * tf) / 200))]));
    const y = f(v.E, t, t); point(x, '#ffd43b', X(t * 1000), Y(y)); ecrit(x, c('encre'), `τ : ${v.sens === 'charge' ? '63 %' : '37 %'} de E`, X(t * 1000) + 8, Y(y) - 8);
  }, { hauteur: 340, label: 'Tension aux bornes du condensateur au cours du temps' });
  const maj = () => { mem.ecrire(); g.redessine(); const t = tau(); fill(res, rangee(resultat('Constante de temps τ = RC', t < 1 ? `${ar(t * 1000)} ms` : `${ar(t)} s`, `${nb(v.R)} kΩ × ${nb(v.C)} µF`), resultat('Charge complète (5τ)', t * 5 < 1 ? `${ar(t * 5000)} ms` : `${ar(t * 5)} s`, 'On atteint 99 % de E.', 't-bleu'), resultat('Énergie stockée', `${ar(0.5 * v.C * 1e-6 * v.E ** 2 * 1000)} mJ`, K('$E = \\frac{1}{2} C U^2$'), 't-orange')), carte('L’équation', K(v.sens === 'charge' ? '$u_C(t) = E\\,\\left(1 - e^{-t/\\tau}\\right)$, solution de $RC\\,\\dfrac{du_C}{dt} + u_C = E$' : '$u_C(t) = E\\,e^{-t/\\tau}$, solution de $RC\\,\\dfrac{du_C}{dt} + u_C = 0$'), h('p', { class: 'discret' }, 'La tangente à l’origine (en rouge) coupe l’asymptote à t = τ : c’est la méthode pour lire τ sur un graphe.'))); };
  fill(zone, h('div', { class: 'deux' }, carte('Le circuit', choix([['charge', 'Charge'], ['decharge', 'Décharge']], v.sens, (x) => { v.sens = x; maj(); }, 'Sens'), curseur('Tension du générateur E', { min: 1, max: 24, pas: 0.5, val: v.E, unite: 'V' }, (x) => { v.E = x; maj(); }), curseur('Résistance R', { min: 0.1, max: 100, pas: 0.1, val: v.R, unite: 'kΩ' }, (x) => { v.R = x; maj(); }), curseur('Capacité C', { min: 1, max: 1000, val: v.C, unite: 'µF' }, (x) => { v.C = x; maj(); })), carte('La courbe', g.el)), res);
  maj();
}

// ═══ Nombres complexes ═══
export function complexes(zone, ctx) {
  const mem = ctx.memoire('complexes', { z1: [2, 1], z2: [1, -1], op: '×' });
  const v = mem.v;
  const res = h('div', {});
  const r = () => M.operer(v.z1, v.z2, v.op);
  const g = toile((x, W, H, c) => {
    const zs = [v.z1, v.z2, r()].filter((z) => z.every(Number.isFinite));
    const m = Math.max(3, ...zs.flatMap(([a, b]) => [Math.abs(a), Math.abs(b)])) * 1.15;
    const ra = W / H; const { X, Y } = repere(x, W, H, c, { x0: -m * Math.max(1, ra * 0.8), x1: m * Math.max(1, ra * 0.8), y0: -m, y1: m, nx: 'Re', ny: 'Im' });
    const fleche = ([a, b], coul, nom) => { if (![a, b].every(Number.isFinite)) return; trait(x, coul, 3, [[X(0), Y(0)], [X(a), Y(b)]]); point(x, coul, X(a), Y(b), 6); ecrit(x, coul, nom, X(a) + 8, Y(b) - 8); };
    const mod = Math.hypot(...v.z1); x.strokeStyle = c('trait'); x.setLineDash([4, 4]); x.beginPath(); x.ellipse(X(0), Y(0), Math.abs(X(mod) - X(0)), Math.abs(Y(mod) - Y(0)), 0, 0, 7); x.stroke(); x.setLineDash([]);
    fleche(v.z1, '#ffd43b', 'z₁'); fleche(v.z2, '#4cc3f7', 'z₂'); fleche(r(), '#ff6b5e', `z₁ ${v.op} z₂`);
  }, { hauteur: 380, label: 'Le plan complexe avec z1, z2 et le résultat' });
  const forme = ([a, b]) => { const m = M.module(a, b); const t = M.argument(a, b); return `${ar(m, 4)}\\,e^{i\\,${M.enPi(t)}}`; };
  const maj = () => {
    mem.ecrire(); g.redessine(); const z = r();
    fill(res, rangee(resultat(`z₁ ${v.op} z₂`, M.ecrireZ(...z), z.every(Number.isFinite) ? '' : 'Division par zéro !', 't-rouge'), resultat('Module de z₁', ar(M.module(...v.z1), 4), K(`$|z_1| = \\sqrt{${nb(v.z1[0])}^2 + ${nb(v.z1[1])}^2}$`)), resultat('Argument de z₁', petit(K(`$${M.enPi(M.argument(...v.z1))}$`)), `≈ ${ar((M.argument(...v.z1) * 180) / Math.PI, 4)}°`, 't-bleu')),
      carte('Toutes les formes', tableau(['', 'Algébrique', 'Exponentielle', 'Conjugué'], [['z₁', M.ecrireZ(...v.z1), K(`$${forme(v.z1)}$`), M.ecrireZ(v.z1[0], -v.z1[1])], ['z₂', M.ecrireZ(...v.z2), K(`$${forme(v.z2)}$`), M.ecrireZ(v.z2[0], -v.z2[1])], ['Résultat', M.ecrireZ(...z), z.every(Number.isFinite) && Math.hypot(...z) ? K(`$${forme(z)}$`) : '–', M.ecrireZ(z[0], -z[1])]]), h('p', { class: 'discret', style: 'margin-top:10px' }, v.op === '×' ? 'Multiplier : on multiplie les modules et on additionne les arguments. Regarde la flèche rouge tourner.' : v.op === '÷' ? 'Diviser : on divise les modules et on soustrait les arguments.' : 'Additionner : on ajoute les vecteurs bout à bout.')));
  };
  const cz = (k, nom) => h('div', {}, h('p', { class: 'lab-h3' }, nom), curseur('Partie réelle', { min: -5, max: 5, pas: 0.5, val: v[k][0] }, (x) => { v[k][0] = x; maj(); }), curseur('Partie imaginaire', { min: -5, max: 5, pas: 0.5, val: v[k][1] }, (x) => { v[k][1] = x; maj(); }));
  fill(zone, h('div', { class: 'deux' }, carte('Les nombres', cz('z1', 'z₁ (jaune)'), cz('z2', 'z₂ (bleu)'), choix([['+', '+'], ['−', '−'], ['×', '×'], ['÷', '÷']], v.op, (x) => { v.op = x; maj(); }, 'Opération')), carte('Le plan complexe', g.el)), res);
  maj();
}

// ═══ Géométrie dans l'espace ═══
const SOMMETS = { A: [0, 0, 0], B: [1, 0, 0], C: [1, 1, 0], D: [0, 1, 0], E: [0, 0, 1], F: [1, 0, 1], G: [1, 1, 1], H: [0, 1, 1], I: [0.5, 0.5, 0], J: [0.5, 0.5, 1], O: [0.5, 0.5, 0.5] };
const ARETES = ['AB', 'BC', 'CD', 'DA', 'EF', 'FG', 'GH', 'HE', 'AE', 'BF', 'CG', 'DH'];
export function espace(zone, ctx) {
  const mem = ctx.memoire('espace', { P: 'A', Q: 'G', R: 'C', cote: 4 });
  const v = mem.v;
  const vue = { a: -0.6, b: 0.45 };
  const res = h('div', {});
  const pt = (n) => SOMMETS[n].map((k) => k * v.cote);
  const g = toile((x, W, H, c) => {
    const s = Math.min(W, H) * 0.42 / v.cote;
    const proj = ([px, py, pz]) => { const cx = px - v.cote / 2; const cy = py - v.cote / 2; const cz = pz - v.cote / 2; const x1 = cx * Math.cos(vue.a) - cy * Math.sin(vue.a); const y1 = cx * Math.sin(vue.a) + cy * Math.cos(vue.a); const y2 = y1 * Math.sin(vue.b) + cz * Math.cos(vue.b); const z2 = y1 * Math.cos(vue.b) - cz * Math.sin(vue.b); return [W / 2 + x1 * s, H / 2 - y2 * s, z2]; };
    for (const a of ARETES) { const P = proj(pt(a[0])); const Q = proj(pt(a[1])); trait(x, c('encre3'), 2, [P, Q], (P[2] + Q[2]) / 2 > 0.3 * v.cote ? [5, 5] : null); }
    const [P, Q, R] = [v.P, v.Q, v.R].map((n) => proj(pt(n)));
    trait(x, '#ff6b5e', 3.5, [P, Q]); trait(x, '#4cc3f7', 3.5, [P, R]);
    for (const [n] of Object.entries(SOMMETS)) { const p = proj(pt(n)); const actif = [v.P, v.Q, v.R].includes(n); point(x, actif ? '#ffd43b' : c('encre2'), p[0], p[1], actif ? 6 : 3.5); ecrit(x, c('encre'), n, p[0] + 8, p[1] - 6); }
  }, { hauteur: 400, label: 'Un cube en perspective, à faire tourner avec la souris ou le doigt' });
  let tire = null;
  g.el.style.touchAction = 'none'; g.el.style.cursor = 'grab';
  g.el.addEventListener('pointerdown', (e) => { tire = [e.clientX, e.clientY]; g.el.setPointerCapture(e.pointerId); });
  g.el.addEventListener('pointermove', (e) => { if (!tire) return; vue.a += (e.clientX - tire[0]) / 120; vue.b = Math.max(-1.4, Math.min(1.4, vue.b + (e.clientY - tire[1]) / 120)); tire = [e.clientX, e.clientY]; g.redessine(); });
  g.el.addEventListener('pointerup', () => { tire = null; });
  const maj = () => {
    mem.ecrire(); g.redessine();
    const P = pt(v.P); const Q = pt(v.Q); const R = pt(v.R); const u = M.vecteur(P, Q); const w = M.vecteur(P, R); const ps = M.scalaire(u, w);
    const co = (p) => `(${p.map((k) => ar(k, 4)).join(' ; ')})`;
    fill(res, rangee(resultat(`Distance ${v.P}${v.Q}`, ar(M.distance(P, Q), 5), K(`$\\sqrt{${u.map((k) => `${ar(k, 3)}^2`).join(' + ')}}$`), 't-rouge'), resultat(`Milieu de [${v.P}${v.Q}]`, petit(co(M.milieu(P, Q))), ''), resultat(`${v.P}${v.Q} · ${v.P}${v.R}`, ar(ps, 5), Math.abs(ps) < 1e-9 && v.Q !== v.P && v.R !== v.P ? 'Produit scalaire nul : les deux droites sont orthogonales !' : 'Produit scalaire des deux vecteurs.', Math.abs(ps) < 1e-9 ? 't-vert' : 't-bleu')),
      carte('Les coordonnées (repère A, AB, AD, AE)', tableau(['Point', 'Coordonnées'], [[v.P, co(P)], [v.Q, co(Q)], [v.R, co(R)], [`Vecteur ${v.P}${v.Q}`, co(u)], [`Vecteur ${v.P}${v.R}`, co(w)]])));
  };
  const sel = (k, nom) => h('div', {}, h('p', { class: 'lab-h3' }, nom), choix(Object.keys(SOMMETS).map((n) => [n, n]), v[k], (x) => { v[k] = x; maj(); }, nom));
  fill(zone, h('div', { class: 'deux' }, carte('Le cube ABCDEFGH', g.el, h('p', { class: 'discret' }, 'Fais glisser pour tourner. I et J sont les centres des faces du bas et du haut, O le centre du cube.')), carte('Les points', sel('P', 'Point de départ'), sel('Q', 'Vers (rouge)'), sel('R', 'Et vers (bleu)'), curseur('Côté du cube', { min: 1, max: 10, val: v.cote }, (x) => { v.cote = x; maj(); }))), res);
  maj();
}

// ═══ Radiochronologie ═══
export function datation(zone, ctx) {
  const mem = ctx.memoire('datation', { iso: 'c14', n: 1, pct: 25, rap: 0.5 });
  const v = mem.v;
  const res = h('div', {});
  const graine = Array.from({ length: 100 }, (_, i) => ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1);
  const I = () => M.ISOTOPES[v.iso];
  const fmt = (t) => (t >= 1e9 ? `${ar(t / 1e9)} milliards d’années` : t >= 1e6 ? `${ar(t / 1e6)} millions d’années` : `${ar(t, 4)} ans`);
  const atomes = toile((x, W, H, c) => {
    const f = M.restant(1, v.n); const cote = Math.min(W, H) / 10.5;
    graine.forEach((g, i) => { const vivant = g < f; point(x, vivant ? '#ffd43b' : '#6d8dff', (W - cote * 10) / 2 + (i % 10 + 0.5) * cote, (H - cote * 10) / 2 + (Math.floor(i / 10) + 0.5) * cote, cote * 0.36); });
    void c;
  }, { hauteur: 300, label: '100 atomes : en jaune ceux qui ne se sont pas encore désintégrés' });
  const g = toile((x, W, H, c) => {
    const { X, Y } = repere(x, W, H, c, { x0: 0, x1: 6, y0: 0, y1: 105, nx: 'temps (en demi-vies)', ny: '%' });
    trait(x, '#ffd43b', 3.5, Array.from({ length: 121 }, (_, i) => [X(i / 20), Y(100 * M.restant(1, i / 20))]));
    trait(x, '#6d8dff', 3.5, Array.from({ length: 121 }, (_, i) => [X(i / 20), Y(100 - 100 * M.restant(1, i / 20))]));
    for (let k = 1; k <= 5; k++) trait(x, c('trait'), 1, [[X(k), Y(0)], [X(k), Y(100 / 2 ** k)]], [3, 4]);
    point(x, c('encre'), X(v.n), Y(100 * M.restant(1, v.n)), 6);
    ecrit(x, '#ffd43b', I().pere, X(0.2), Y(92)); ecrit(x, '#6d8dff', I().fils, X(5.2), Y(92));
  }, { hauteur: 300, label: 'Décroissance de l’isotope père et accumulation de l’isotope fils' });
  const maj = () => {
    mem.ecrire(); atomes.redessine(); g.redessine();
    const i = I();
    fill(res, rangee(resultat('Âge pour ce curseur', fmt(v.n * i.demi), `${ar(v.n)} demi-vie${v.n > 1 ? 's' : ''} de ${fmt(i.demi)}`), resultat(`S’il reste ${nb(v.pct)} % de ${i.pere}`, fmt(M.ageFraction(i.demi, v.pct / 100)), K('$t = \\dfrac{t_{1/2}}{\\ln 2}\\,\\ln\\dfrac{N_0}{N}$'), 't-bleu'), resultat(`Si ${i.fils} / ${i.pere} = ${nb(v.rap)}`, fmt(M.ageRapport(i.demi, v.rap)), K('$t = \\dfrac{t_{1/2}}{\\ln 2}\\,\\ln\\left(1 + \\dfrac{F}{P}\\right)$'), 't-vert')), carte('À quoi sert cette méthode', h('p', {}, `${i.nom} : ${i.pour}. Demi-vie : ${fmt(i.demi)}. ${v.iso === 'c14' ? 'Au-delà d’environ 50 000 ans, il reste trop peu de carbone 14 pour le mesurer.' : 'Le chronomètre démarre quand le minéral se ferme (cristallisation).'}`)));
  };
  fill(zone, h('div', { class: 'lab-barre' }, choix(Object.entries(M.ISOTOPES).map(([k, i]) => [k, i.nom]), v.iso, (x) => { v.iso = x; maj(); }, 'Méthode')),
    h('div', { class: 'deux', style: 'margin-top:16px' }, carte('100 atomes', atomes.el, curseur('Temps écoulé', { min: 0, max: 6, pas: 0.05, val: v.n, unite: 'demi-vies' }, (x) => { v.n = x; maj(); })), carte('Père et fils', g.el)),
    carte('Calculer un âge', h('div', { class: 'duo' }, curseur('Isotope père restant', { min: 1, max: 99, val: v.pct, unite: '%' }, (x) => { v.pct = x; maj(); }), curseur('Rapport fils / père', { min: 0.01, max: 5, pas: 0.01, val: v.rap }, (x) => { v.rap = x; maj(); }))), res);
  maj();
}

// ═══ Enzymes ═══
export function enzymes(zone, ctx) {
  const mem = ctx.memoire('enzymes', { e: 'amylase', pH: 6.8, T: 37, S: 2, inhib: false });
  const v = mem.v;
  const res = h('div', {});
  const E = () => M.ENZYMES[v.e];
  const courbe = (lab, x0, x1, f, cur, unite) => toile((x, W, H, c) => {
    const { X, Y } = repere(x, W, H, c, { x0, x1, y0: 0, y1: 105, nx: unite, ny: 'activité %' });
    trait(x, '#3ecf7f', 3.5, Array.from({ length: 161 }, (_, i) => { const t = x0 + ((x1 - x0) * i) / 160; return [X(t), Y(100 * f(t))]; }));
    point(x, '#ffd43b', X(cur()), Y(100 * f(cur())), 7);
  }, { hauteur: 230, label: lab });
  const gpH = courbe('Activité selon le pH', 0, 14, (p) => M.activite(E(), p, E().T), () => v.pH, 'pH');
  const gT = courbe('Activité selon la température', 0, 100, (t) => M.activite(E(), E().pH, t), () => v.T, '°C');
  const gS = toile((x, W, H, c) => {
    const { X, Y } = repere(x, W, H, c, { x0: 0, x1: 20, y0: 0, y1: 105, nx: '[substrat]', ny: 'vitesse %' });
    trait(x, c('encre3'), 1.5, [[X(0), Y(100)], [X(20), Y(100)]], [6, 6]);
    trait(x, '#3ecf7f', 3, Array.from({ length: 121 }, (_, i) => [X(i / 6), Y(M.michaelis(100, 2, i / 6))]));
    if (v.inhib) trait(x, '#ff6b5e', 3, Array.from({ length: 121 }, (_, i) => [X(i / 6), Y(M.michaelis(100, 2, i / 6, 2, 1))]));
    point(x, '#ffd43b', X(v.S), Y(M.michaelis(100, 2, v.S, v.inhib ? 2 : 0, 1)), 7);
  }, { hauteur: 230, label: 'Vitesse de la réaction selon la quantité de substrat' });
  const maj = () => {
    mem.ecrire(); gpH.redessine(); gT.redessine(); gS.redessine();
    const a = M.activite(E(), v.pH, v.T); const den = v.T > E().T + 12;
    fill(res, rangee(resultat('Activité de l’enzyme', `${ar(100 * a, 3)} %`, `Optimum : pH ${nb(E().pH)}, ${E().T} °C`, a > 0.7 ? 't-vert' : a > 0.3 ? 't-orange' : 't-rouge'), resultat('État', den ? 'Dénaturée' : v.T < 10 ? 'Ralentie par le froid' : 'Fonctionnelle', den ? 'La chaleur déforme le site actif : c’est irréversible.' : v.T < 10 ? 'Le froid ralentit, mais c’est réversible.' : 'Le site actif garde sa forme.', den ? 't-rouge' : 't-bleu'), resultat('Vitesse (substrat)', `${ar(M.michaelis(100, 2, v.S, v.inhib ? 2 : 0, 1), 3)} % de Vmax`, v.inhib ? 'Un inhibiteur occupe le site actif : il faut plus de substrat.' : 'Plus de substrat, plus vite… jusqu’à saturation.', 't-vert')));
  };
  fill(zone, h('div', { class: 'lab-barre' }, choix(Object.entries(M.ENZYMES).map(([k, e]) => [k, e.nom]), v.e, (x) => { v.e = x; maj(); }, 'Enzyme')),
    h('div', { class: 'deux', style: 'margin-top:16px' }, carte('Le pH', gpH.el, curseur('pH du milieu', { min: 0, max: 14, pas: 0.1, val: v.pH }, (x) => { v.pH = x; maj(); })), carte('La température', gT.el, curseur('Température', { min: 0, max: 100, val: v.T, unite: '°C' }, (x) => { v.T = x; maj(); }))),
    carte('Le substrat', h('div', { class: 'deux' }, gS.el, h('div', {}, curseur('Quantité de substrat', { min: 0, max: 20, pas: 0.1, val: v.S }, (x) => { v.S = x; maj(); }), h('label', { class: 'bascule-ligne' }, h('input', { type: 'checkbox', checked: v.inhib, onchange: (e) => { v.inhib = e.target.checked; maj(); } }), 'Ajouter un inhibiteur compétitif'), h('p', { class: 'discret' }, 'Une enzyme est un catalyseur biologique : une protéine dont le site actif reconnaît un seul substrat, comme une clé et sa serrure.')))), res);
  maj();
}

// ═══ Régression linéaire ═══
const EXEMPLE = '0 12,1\n1 14,8\n2 17,2\n3 20,1\n4 22,5\n5 25,3\n6 27,6';
export function regression(zone, ctx) {
  const mem = ctx.memoire('regression', { txt: EXEMPLE, x: 8 });
  const v = mem.v;
  const res = h('div', {});
  const g = toile((x, W, H, c) => {
    const P = M.lirePoints(v.txt); if (!P.length) return;
    const r = M.regression(P);
    const xs = P.map((p) => p[0]); const ys = P.map((p) => p[1]);
    let x0 = Math.min(...xs, v.x); let x1 = Math.max(...xs, v.x); const yp = r ? r.a * v.x + r.b : 0;
    let y0 = Math.min(...ys, r ? yp : Infinity); let y1 = Math.max(...ys, r ? yp : -Infinity);
    const mx = (x1 - x0) * 0.08 || 1; const my = (y1 - y0) * 0.1 || 1; x0 -= mx; x1 += mx; y0 -= my; y1 += my;
    const { X, Y } = repere(x, W, H, c, { x0, x1, y0, y1, nx: 'x', ny: 'y' });
    if (r) { trait(x, '#ff6b5e', 3, [[X(x0), Y(r.a * x0 + r.b)], [X(x1), Y(r.a * x1 + r.b)]]); for (const [a, b] of P) trait(x, 'rgba(255,107,94,.45)', 1.2, [[X(a), Y(b)], [X(a), Y(r.a * a + r.b)]]); point(x, '#3ecf7f', X(v.x), Y(yp), 7); point(x, c('encre'), X(r.mx), Y(r.my), 4); }
    for (const [a, b] of P) point(x, '#ffd43b', X(a), Y(b), 5.5);
  }, { hauteur: 380, label: 'Nuage de points et droite de régression' });
  const maj = () => {
    mem.ecrire(); g.redessine();
    const P = M.lirePoints(v.txt); const r = M.regression(P);
    if (!r) { fill(res, resultat('Il faut au moins 2 points', '–', 'Un point par ligne : x puis y, séparés par une espace ou un point-virgule.', 't-orange')); return; }
    const force = Math.abs(r.r) > 0.95 ? 'très forte' : Math.abs(r.r) > 0.8 ? 'forte' : Math.abs(r.r) > 0.5 ? 'moyenne' : 'faible';
    fill(res, rangee(resultat('Droite des moindres carrés', petit(K(`$y = ${ar(r.a, 4)}x ${r.b < 0 ? '-' : '+'} ${ar(Math.abs(r.b), 4)}$`)), `${r.n} points, point moyen (${ar(r.mx, 4)} ; ${ar(r.my, 4)})`), resultat('Corrélation r', ar(r.r, 4), `r² = ${ar(r.r * r.r, 4)} : corrélation ${force}${r.r < 0 ? ' et négative' : ''}.`, Math.abs(r.r) > 0.8 ? 't-vert' : 't-orange'), resultat(`Prévision pour x = ${nb(v.x)}`, ar(r.a * v.x + r.b, 5), v.x > Math.max(...P.map((p) => p[0])) || v.x < Math.min(...P.map((p) => p[0])) ? 'Attention : on sort des données (extrapolation).' : 'On reste dans les données (interpolation).', 't-bleu')),
      h('p', { class: 'discret' }, 'Corrélation ne veut pas dire causalité : deux grandeurs peuvent monter ensemble sans que l’une cause l’autre.'));
  };
  const zt = saisie({ rows: 9, value: v.txt, 'aria-label': 'Les points, un par ligne', spellcheck: 'false' });
  zt.oninput = () => { v.txt = zt.value; maj(); };
  fill(zone, h('div', { class: 'deux' }, carte('Tes données', zt, h('p', { class: 'discret' }, 'Une ligne par point : x puis y. Tu peux coller deux colonnes depuis un tableur.'), num('Prévoir y pour x =', v.x, (x) => { v.x = x; maj(); }), h('div', { class: 'rang', style: 'margin-top:8px' }, btn('Exemple', () => { zt.value = EXEMPLE; v.txt = EXEMPLE; maj(); }, 'refresh', 'sm'))), carte('Le graphique', g.el)), res);
  maj();
}

// ═══ Diagramme de Gantt ═══
const PROJET = [{ nom: 'Choisir le sujet', duree: 2, apres: [] }, { nom: 'Recherches', duree: 5, apres: [0] }, { nom: 'Plan', duree: 2, apres: [1] }, { nom: 'Expériences', duree: 4, apres: [0] }, { nom: 'Rédaction', duree: 6, apres: [2, 3] }, { nom: 'Relecture', duree: 2, apres: [4] }, { nom: 'Diaporama', duree: 3, apres: [2] }, { nom: 'Répétition de l’oral', duree: 1, apres: [5, 6] }];
export function gantt(zone, ctx) {
  const mem = ctx.memoire('gantt', { t: PROJET, debut: new Date().toISOString().slice(0, 10) });
  const v = mem.v;
  const res = h('div', {});
  const lignes = h('div', { class: 'gt-lignes' });
  let plan = null;
  const g = toile((x, W, H, c) => {
    if (!plan) return;
    const n = v.t.length; const gauche = Math.min(170, W * 0.32); const lh = (H - 34) / Math.max(1, n);
    const echelle = (W - gauche - 14) / Math.max(1, plan.total);
    const pas = plan.total > 40 ? 7 : plan.total > 15 ? 2 : 1;
    for (let j = 0; j <= plan.total; j += pas) { const X = gauche + j * echelle; trait(x, c('trait'), 1, [[X, 4], [X, H - 26]]); ecrit(x, c('encre3'), `J${j}`, X, H - 8, 'center'); }
    v.t.forEach((t, i) => {
      const y = 6 + i * lh; const crit = plan.critique[i];
      ecrit(x, c('encre'), (t.nom || `Tâche ${i + 1}`).slice(0, 22), 6, y + lh / 2 + 4);
      x.fillStyle = crit ? '#ff6b5e' : '#6d8dff'; x.beginPath(); x.roundRect(gauche + plan.debut[i] * echelle, y + lh * 0.18, Math.max(3, t.duree * echelle), lh * 0.64, 6); x.fill();
      for (const j of t.apres || []) if (v.t[j]) { const xa = gauche + plan.fin[j] * echelle; const ya = 6 + j * lh + lh / 2; trait(x, c('encre3'), 1.2, [[xa, ya], [xa + 6, ya], [xa + 6, y + lh / 2], [gauche + plan.debut[i] * echelle, y + lh / 2]]); }
    });
  }, { hauteur: 380, label: 'Diagramme de Gantt du projet' });
  const maj = () => {
    mem.ecrire();
    try { plan = M.planifier(v.t); } catch (e) { plan = null; fill(res, resultat('Impossible', 'Boucle !', e.message, 't-rouge')); g.redessine(); return; }
    g.el.style.height = `${Math.max(220, v.t.length * 38 + 40)}px`; g.redessine();
    const fin = new Date(`${v.debut}T12:00`); fin.setDate(fin.getDate() + plan.total);
    fill(res, rangee(resultat('Durée totale', `${plan.total} jour${plan.total > 1 ? 's' : ''}`, 'Si chaque tâche commence dès que possible.'), resultat('Fin du projet', petit(Number.isNaN(fin.getTime()) ? '–' : fin.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })), '', 't-bleu'), resultat('Chemin critique', petit(v.t.filter((_, i) => plan.critique[i]).map((t) => t.nom).join(' → ') || '–'), 'En rouge : le moindre retard sur ces tâches retarde tout le projet.', 't-rouge')));
  };
  const dessiner = () => {
    fill(lignes, v.t.map((t, i) => {
      const nom = saisie({ value: t.nom, 'aria-label': `Nom de la tâche ${i + 1}` }); nom.oninput = () => { t.nom = nom.value; maj(); };
      const d = saisie({ type: 'number', min: 0, max: 365, value: t.duree, 'aria-label': `Durée de la tâche ${i + 1} en jours` }); d.oninput = () => { t.duree = Math.max(0, Number(d.value) || 0); maj(); };
      const ap = saisie({ value: (t.apres || []).map((j) => j + 1).join(', '), placeholder: 'ex. 1, 2', 'aria-label': `La tâche ${i + 1} commence après les tâches numéro` }); ap.oninput = () => { t.apres = ap.value.split(/[^0-9]+/).filter(Boolean).map((k) => Number(k) - 1).filter((k) => k >= 0 && k !== i && k < v.t.length); maj(); };
      return h('div', { class: 'gt-ligne' }, h('span', { class: 'gt-num' }, String(i + 1)), nom, d, ap, enlever(`Supprimer la tâche ${i + 1}`, () => { v.t.splice(i, 1); v.t.forEach((x) => { x.apres = (x.apres || []).filter((k) => k !== i).map((k) => (k > i ? k - 1 : k)); }); dessiner(); maj(); }));
    }), h('div', { class: 'rang' }, btn('Ajouter une tâche', () => { v.t.push({ nom: '', duree: 1, apres: v.t.length ? [v.t.length - 1] : [] }); dessiner(); maj(); }, 'plus', 'sm'), btn('Exemple : un exposé', () => { v.t = JSON.parse(JSON.stringify(PROJET)); dessiner(); maj(); }, 'refresh', 'sm')));
  };
  const deb = saisie({ type: 'date', value: v.debut, 'aria-label': 'Date de début du projet' }); deb.onchange = () => { v.debut = deb.value; maj(); };
  fill(zone, carte('Les tâches', h('div', { class: 'gt-tete' }, h('span', {}, 'N°'), h('span', {}, 'Tâche'), h('span', {}, 'Jours'), h('span', {}, 'Après les tâches'), h('span', {})), lignes, champ('Début du projet', deb)), carte('Le diagramme', g.el), res);
  dessiner(); maj();
}

// ═══ Planificateur de révisions ═══
const ajd = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const dans = (j) => { const d = new Date(); d.setDate(d.getDate() + j); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const JOURS = ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'];
export function revisions(zone, ctx) {
  const mem = ctx.memoire('revisions', { examen: dans(30), parJour: 3, repos: [0], txt: 'Maths : Suites !\nMaths : Probabilités\nPhysique : Mécanique !\nSVT : Génétique\nHistoire : Guerre froide\nAnglais : Vocabulaire', fait: {} });
  const v = mem.v;
  const res = h('div', {});
  const lire = () => v.txt.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => { const dur = /!\s*$/.test(l); const t = l.replace(/!\s*$/, '').trim(); const [m, ...n] = t.includes(':') ? t.split(':') : ['', t]; return { nom: (n.join(':') || m).trim(), matiere: n.length ? m.trim() : '', poids: dur ? 3 : 1 }; });
  const maj = () => {
    mem.ecrire();
    const ch = lire();
    const r = M.planRevisions(ch, { depuis: ajd(), examen: v.examen, parJour: v.parJour, repos: v.repos });
    if (r.erreur) { fill(res, resultat('Oups', '–', r.erreur, 't-orange')); return; }
    const items = r.jours.flatMap((j) => j.items.map((it) => `${j.date}|${it.nom}|${it.type}`));
    const faits = items.filter((k) => v.fait[k]).length;
    const NOM = { apprendre: 'Apprendre', revoir: 'Revoir', bilan: 'Bilan' };
    const jour = (j) => {
      const d = new Date(`${j.date}T12:00`);
      return h('li', { class: `rv-jour${j.date === ajd() ? ' rv-auj' : ''}${j.libre ? '' : ' rv-repos'}` }, h('div', { class: 'rv-date' }, h('b', {}, JOURS[d.getDay()]), ` ${d.getDate()}/${d.getMonth() + 1}`), j.libre ? (j.items.length ? h('ul', {}, j.items.map((it) => { const k = `${j.date}|${it.nom}|${it.type}`; return h('li', { class: `rv-it rv-${it.type}` }, h('label', {}, h('input', { type: 'checkbox', checked: !!v.fait[k], onchange: (e) => { if (e.target.checked) v.fait[k] = 1; else delete v.fait[k]; maj(); } }), h('span', { class: 'rv-type' }, NOM[it.type]), h('span', { class: 'rv-nom' }, `${it.matiere ? `${it.matiere} · ` : ''}${it.nom}`))); })) : h('span', { class: 'discret' }, 'Libre')) : h('span', { class: 'discret' }, 'Repos'));
    };
    const semaines = []; r.jours.forEach((j, i) => { if (i % 7 === 0) semaines.push([]); semaines.at(-1).push(j); });
    fill(res, rangee(resultat('Jours avant l’examen', String(r.jours.length), `${r.jours.filter((j) => j.libre).length} jours de travail`), resultat('Séances', String(items.length), `En moyenne ${ar(r.charge, 2)} par jour travaillé`, 't-bleu'), resultat('Fait', `${items.length ? Math.round((100 * faits) / items.length) : 0} %`, `${faits} séance${faits > 1 ? 's' : ''} cochée${faits > 1 ? 's' : ''}`, 't-vert')),
      carte('Ton planning', h('p', { class: 'discret' }, 'Chaque chapitre est appris une fois, puis revu 2, 6 et 14 jours plus tard : c’est la répétition espacée, la méthode la plus efficace pour retenir.'), semaines.map((s, i) => h('section', { class: 'rv-sem' }, h('h3', { class: 'lab-h3' }, `Semaine ${i + 1}`), h('ol', { class: 'rv-grille' }, s.map(jour))))));
  };
  const zt = saisie({ rows: 8, value: v.txt, 'aria-label': 'Tes chapitres, un par ligne' });
  zt.oninput = () => { v.txt = zt.value; maj(); };
  const ex = saisie({ type: 'date', value: v.examen, min: ajd(), 'aria-label': 'Date de l’examen' }); ex.onchange = () => { v.examen = ex.value; maj(); };
  const repos = h('div', { class: 'cats' }, [1, 2, 3, 4, 5, 6, 0].map((d) => h('button', { type: 'button', 'aria-pressed': String(v.repos.includes(d)), onclick: (e) => { v.repos = v.repos.includes(d) ? v.repos.filter((k) => k !== d) : [...v.repos, d]; e.currentTarget.setAttribute('aria-pressed', String(v.repos.includes(d))); maj(); } }, JOURS[d])));
  fill(zone, h('div', { class: 'deux' }, carte('Tes chapitres', zt, h('p', { class: 'discret' }, 'Un par ligne, « Matière : chapitre ». Ajoute un ! à la fin pour un chapitre difficile : il passera en premier.')), carte('Le cadre', champ('Date de l’examen', ex), curseur('Séances par jour, au maximum', { min: 1, max: 6, val: v.parJour }, (x) => { v.parJour = x; maj(); }), h('p', { class: 'lab-h3' }, 'Jours de repos'), repos, h('div', { class: 'rang', style: 'margin-top:10px' }, btn('Tout décocher', () => { v.fait = {}; maj(); toast('Planning remis à zéro.'); }, 'reset', 'sm'), btn('Imprimer', () => print(), 'print', 'sm')))), res);
  maj();
}
