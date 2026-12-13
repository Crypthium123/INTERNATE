// Cinquième lot d'outils : chimie, physique, maths, informatique, français, géographie, gestion, SVT.
import { h, fill, choix, saisie, champ, nb, btn, carte, curseur, resultat, toile, trait, point, ecrit, repere, rendreLigne, tableau, quiz, pris, alea, toast } from './kit.js';
import { compiler } from '../logic/calcul.js';
import * as M from '../logic/lot5.js';

const ar = (v, c = 3) => (Number.isFinite(v) ? nb(Number(v.toPrecision(c))) : '–');
const K = (t) => rendreLigne(t);
const rangee = (...c) => h('div', { class: 'duo trio' }, ...c);
const petit = (t) => h('span', { class: 'gn-petit' }, t);
const calme = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.anim === 'non';
function boucle(el, fn) { const tour = () => { if (!el.isConnected) return; if (!document.hidden) fn(); requestAnimationFrame(tour); }; requestAnimationFrame(tour); }
function parties(zone, mem, liste, MODES) {
  const corps = h('div', {});
  const lancer = (k) => { mem.v.mode = k; mem.ecrire(); MODES[k](corps); };
  const k0 = MODES[mem.v.mode] ? mem.v.mode : liste[0][0];
  fill(zone, h('div', { class: 'lab-barre' }, choix(liste, k0, lancer, 'Partie')), h('div', { style: 'margin-top:16px' }, corps));
  lancer(k0);
}
const indice = (f) => String(f).replace(/(\d+)/g, (d) => [...d].map((c) => '₀₁₂₃₄₅₆₇₈₉'[c]).join(''));

// ═══ Équilibrer une équation chimique ═══
export function equilibrer(zone, ctx) {
  const mem = ctx.memoire('equilibrer', { eq: 'CH4 + O2 -> CO2 + H2O', coefs: [] });
  const v = mem.v;
  const ecran = h('div', {});
  const saisieEq = saisie({ value: v.eq, 'aria-label': 'Équation', spellcheck: 'false', autocomplete: 'off', class: 'saisie eq-saisie' });
  const charger = (txt, garder = false) => {
    const q = M.lireEquation(txt);
    if (!q) { fill(ecran, h('div', { class: 'alerte err' }, 'Équation illisible. Écris par exemple « CH4 + O2 -> CO2 + H2O » avec des symboles d’éléments existants (majuscule puis minuscule).')); return; }
    v.eq = txt; if (!garder || v.coefs.length !== q.reactifs.length + q.produits.length) v.coefs = Array(q.reactifs.length + q.produits.length).fill(1); mem.ecrire();
    const sol = M.equilibrer(q);
    const zoneEq = h('div', { class: 'eq-ligne' });
    const bilan = h('div', {});
    const dessine = () => {
      mem.ecrire();
      const B = M.bilanAtomes(q, v.coefs);
      const ok = B.every((x) => x.ok);
      fill(bilan, h('div', { class: 'eq-bilan' }, B.map((x) => h('div', { class: `eq-el ${x.ok ? 'juste' : 'faux'}` }, h('b', {}, x.e), h('span', {}, `${x.g} à gauche`), h('span', {}, `${x.d} à droite`)))),
        ok ? h('div', { class: 'alerte ok' }, h('strong', {}, sol && v.coefs.every((c, i) => c === sol[i]) ? 'Équilibrée, avec les plus petits coefficients !' : 'Équilibrée ! Peux-tu simplifier les coefficients ?'), h('p', {}, 'Chaque élément a autant d’atomes de chaque côté : la masse se conserve (Lavoisier).')) : h('p', { class: 'discret' }, 'Ajuste les nombres devant chaque formule : on ne change jamais les petits chiffres (indices) à l’intérieur des formules.'));
    };
    const bloc = (f, j) => {
      const out = h('output', { class: 'eq-coef' }, String(v.coefs[j]));
      const chg = (d) => { v.coefs[j] = Math.min(30, Math.max(1, v.coefs[j] + d)); out.textContent = String(v.coefs[j]); dessine(); };
      return h('span', { class: 'eq-esp' }, h('button', { type: 'button', class: 'ico', 'aria-label': `Augmenter le coefficient de ${f}`, onclick: () => chg(1) }, '+'), out, h('button', { type: 'button', class: 'ico', 'aria-label': `Diminuer le coefficient de ${f}`, onclick: () => chg(-1) }, '−'), h('b', { class: 'eq-f' }, indice(f)));
    };
    const parts = [];
    q.reactifs.forEach((f, j) => { if (j) parts.push(h('span', { class: 'eq-op' }, '+')); parts.push(bloc(f, j)); });
    parts.push(h('span', { class: 'eq-op' }, '→'));
    q.produits.forEach((f, j) => { if (j) parts.push(h('span', { class: 'eq-op' }, '+')); parts.push(bloc(f, q.reactifs.length + j)); });
    fill(zoneEq, parts);
    fill(ecran, carte('Ajuste les coefficients', zoneEq, bilan, h('div', { class: 'rang' }, btn('Voir la solution', () => { if (!sol) { toast('Pas de solution unique pour cette équation.'); return; } v.coefs = [...sol]; charger(v.eq, true); }, 'eye'), btn('Remettre à 1', () => { v.coefs = v.coefs.map(() => 1); charger(v.eq, true); }, 'reset'))));
    dessine();
  };
  fill(zone, carte('L’équation', h('form', { class: 'lab-form', onsubmit: (e) => { e.preventDefault(); charger(saisieEq.value.trim()); } }, saisieEq, h('button', { class: 'btn plein' }, 'Charger')),
    h('div', { class: 'rang' }, btn('Au hasard', () => { const e = pris(M.EQUATIONS.filter((x) => x !== v.eq)); saisieEq.value = e; charger(e); }, 'shuffle'))), ecran);
  charger(v.eq, true);
}

// ═══ Dilution ═══
export function dilution(zone, ctx) {
  const mem = ctx.memoire('dilution', { C1: 0.5, V1: 10, V2: 100 });
  const v = mem.v;
  const res = h('div', {});
  const g = toile((x, W, H, c) => {
    const r = M.dilution({ C1: v.C1, V1: v.V1, C2: null, V2: v.V2 });
    const teinte = (C) => `rgba(109,141,255,${Math.min(0.9, 0.08 + C * 1.6)})`;
    const becher = (cx, larg, haut, rempl, C, titre) => {
      const b = H - 40; x.fillStyle = teinte(C); x.fillRect(cx - larg / 2, b - haut * rempl, larg, haut * rempl);
      trait(x, c('encre2'), 2.5, [[cx - larg / 2, b - haut], [cx - larg / 2, b], [cx + larg / 2, b], [cx + larg / 2, b - haut]]);
      ecrit(x, c('encre'), titre, cx, H - 16, 'center');
    };
    becher(W * 0.2, 90, 150, 0.7, v.C1, `Mère : ${ar(v.C1)} mol/L`);
    // fiole jaugée
    const cx = W * 0.72; const b = H - 40; const C2 = r.C2;
    x.fillStyle = teinte(C2); x.beginPath(); x.ellipse(cx, b - 50, 70, 50, 0, 0, Math.PI * 2); x.fill(); x.fillRect(cx - 12, b - 210, 24, 160);
    trait(x, c('encre2'), 2.5, [[cx - 12, b - 230], [cx - 12, b - 95]]); trait(x, c('encre2'), 2.5, [[cx + 12, b - 230], [cx + 12, b - 95]]);
    x.strokeStyle = c('encre2'); x.lineWidth = 2.5; x.beginPath(); x.ellipse(cx, b - 50, 70, 50, 0, -Math.PI / 2 + 0.17, Math.PI * 1.5 - 0.17); x.stroke();
    trait(x, '#ff6b5e', 2, [[cx - 20, b - 200], [cx + 20, b - 200]]); ecrit(x, c('encre3'), 'trait de jauge', cx + 26, b - 196);
    ecrit(x, c('encre'), `Fille : ${ar(C2)} mol/L · ${v.V2} mL`, cx, H - 16, 'center');
    // pipette
    const px = W * 0.45; trait(x, c('encre2'), 3, [[px, 40], [px, 150]]); x.fillStyle = teinte(v.C1); x.fillRect(px - 3, 90, 6, 60);
    ecrit(x, c('encre'), `pipette ${v.V1} mL`, px, 30, 'center');
    trait(x, c('encre3'), 1.5, [[W * 0.2 + 50, 120], [px - 12, 100]], [5, 5]); trait(x, c('encre3'), 1.5, [[px + 12, 100], [cx - 24, 130]], [5, 5]);
  }, { hauteur: 300, label: 'Dilution : solution mère, pipette jaugée et fiole jaugée' });
  const maj = () => {
    if (v.V1 >= v.V2) v.V1 = M.PIPETTES.filter((p) => p < v.V2).at(-1);
    mem.ecrire(); g.redessine();
    const r = M.dilution({ C1: v.C1, V1: v.V1, C2: null, V2: v.V2 });
    const F = v.V2 / v.V1;
    fill(res, rangee(resultat('Concentration fille', petit(`${ar(r.C2)} mol/L`), K(`$C_2 = \\dfrac{C_1 V_1}{V_2} = \\dfrac{${ar(v.C1)} \\times ${v.V1}}{${v.V2}}$`), 't-bleu'), resultat('Facteur de dilution', petit(`F = ${ar(F)}`), K(`$F = \\dfrac{C_1}{C_2} = \\dfrac{V_2}{V_1}$`), 't-vert'), resultat('Eau ajoutée', petit(`${ar(v.V2 - v.V1)} mL`), 'Jusqu’au trait de jauge, puis on bouche et on agite.', 't-orange')),
      carte('Le protocole', h('ol', { class: 'lab-etapes' }, [`Verser un peu de solution mère dans un bécher (on ne pipette jamais dans le flacon).`, `Prélever ${v.V1} mL avec une pipette jaugée de ${v.V1} mL munie d’une propipette.`, `Les verser dans une fiole jaugée de ${v.V2} mL.`, 'Remplir d’eau distillée aux trois quarts, boucher et agiter.', 'Compléter jusqu’au trait de jauge (bas du ménisque), boucher et agiter.'].map((t) => h('li', {}, t)))));
  };
  const sel = (nom, liste, cle) => champ(nom, h('select', { class: 'saisie', 'aria-label': nom, onchange: (e) => { v[cle] = Number(e.target.value); maj(); } }, liste.map((p) => h('option', { value: p, selected: p === v[cle] }, `${p} mL`))));
  fill(zone, h('div', { class: 'deux' }, carte('La verrerie', g.el), carte('Les réglages', curseur('Concentration mère C₁', { min: 0.01, max: 1, pas: 0.01, val: v.C1, unite: 'mol/L' }, (y) => { v.C1 = y; maj(); }), h('div', { class: 'duo' }, sel('Pipette jaugée V₁', M.PIPETTES, 'V1'), sel('Fiole jaugée V₂', M.FIOLES, 'V2')),
    h('p', { class: 'discret' }, 'La quantité de matière de soluté ne change pas : on ajoute seulement de l’eau.'))), res);
  maj();
}

// ═══ Champ électrique ═══
export function champ_(zone, ctx) {
  const mem = ctx.memoire('champ', { charges: [{ x: -0.25, y: 0, q: 2 }, { x: 0.25, y: 0, q: -2 }], lignes: true, sel: 0 });
  const v = mem.v;
  const info = h('div', {});
  let sonde = null;
  const nC = 1e-9;
  const g = toile((x, W, H, c) => {
    const S = Math.min(W, H) / 1.2; const X = (u) => W / 2 + u * S; const Y = (u) => H / 2 - u * S; const U = (px) => (px - W / 2) / S; const V = (py) => (H / 2 - py) / S;
    const ch = v.charges.map((q) => ({ x: q.x, y: q.y, q: q.q * nC }));
    // couleur du potentiel
    const pas = 10;
    for (let py = 0; py < H; py += pas) for (let px = 0; px < W; px += pas) { const { V: pot } = M.champ(ch, U(px + pas / 2), V(py + pas / 2)); if (!Number.isFinite(pot)) continue; const t = Math.max(-1, Math.min(1, pot / 150)); x.fillStyle = t > 0 ? `rgba(255,107,94,${t * 0.35})` : `rgba(109,141,255,${-t * 0.35})`; x.fillRect(px, py, pas, pas); }
    if (v.lignes) {
      x.strokeStyle = c('encre2'); x.lineWidth = 1.3;
      for (const q of v.charges) {
        if (!q.q) continue;
        const n = Math.round(6 + Math.abs(q.q) * 2);
        for (let k = 0; k < n; k++) {
          let a = q.x + (0.02 * Math.cos((2 * Math.PI * k) / n)); let b = q.y + (0.02 * Math.sin((2 * Math.PI * k) / n));
          x.beginPath(); x.moveTo(X(a), Y(b));
          const sgn = q.q > 0 ? 1 : -1;
          for (let i = 0; i < 400; i++) {
            const e = M.champ(ch, a, b); if (!Number.isFinite(e.E) || e.E === 0) break;
            a += (sgn * 0.006 * e.Ex) / e.E; b += (sgn * 0.006 * e.Ey) / e.E;
            x.lineTo(X(a), Y(b));
            if (Math.abs(a) > 0.8 || Math.abs(b) > 0.6 || v.charges.some((o) => o !== q && Math.hypot(o.x - a, o.y - b) < 0.02)) break;
          }
          x.stroke();
        }
      }
    }
    v.charges.forEach((q, i) => { point(x, q.q > 0 ? '#ff6b5e' : q.q < 0 ? '#6d8dff' : '#999', X(q.x), Y(q.y), 13); x.fillStyle = '#fff'; x.font = '800 16px sans-serif'; ecrit(x, '#fff', q.q > 0 ? '+' : q.q < 0 ? '−' : '0', X(q.x), Y(q.y) + 5, 'center'); if (i === v.sel) { x.strokeStyle = '#ffd43b'; x.lineWidth = 3; x.beginPath(); x.arc(X(q.x), Y(q.y), 18, 0, 7); x.stroke(); } });
    x.font = '600 13px "Figtree Variable", sans-serif';
    if (sonde) {
      const e = M.champ(ch, sonde.x, sonde.y);
      if (Number.isFinite(e.E) && e.E > 0) { const l = 40; const ex = (e.Ex / e.E) * l; const ey = (e.Ey / e.E) * l; const ax = X(sonde.x); const ay = Y(sonde.y); trait(x, '#ffd43b', 3, [[ax, ay], [ax + ex, ay - ey]]); const ang = Math.atan2(-ey, ex); trait(x, '#ffd43b', 3, [[ax + ex - 10 * Math.cos(ang - 0.4), ay - ey - 10 * Math.sin(ang - 0.4)], [ax + ex, ay - ey], [ax + ex - 10 * Math.cos(ang + 0.4), ay - ey - 10 * Math.sin(ang + 0.4)]]); point(x, '#ffd43b', ax, ay, 4); }
    }
    ecrit(x, c('encre3'), 'Clique pour placer une sonde, glisse une charge pour la déplacer', 10, H - 10);
  }, { hauteur: 420, label: 'Lignes de champ électrique et potentiel autour de charges' });
  const pos = (e) => { const r = g.el.getBoundingClientRect(); const S = Math.min(r.width, r.height) / 1.2; return { x: (e.clientX - r.left - r.width / 2) / S, y: (r.height / 2 - (e.clientY - r.top)) / S }; };
  let tire = -1;
  g.el.onpointerdown = (e) => { const p = pos(e); const i = v.charges.findIndex((q) => Math.hypot(q.x - p.x, q.y - p.y) < 0.05); if (i >= 0) { tire = i; v.sel = i; g.el.setPointerCapture(e.pointerId); maj(); } else { sonde = p; maj(); } };
  g.el.onpointermove = (e) => { if (tire < 0) return; const p = pos(e); v.charges[tire].x = Math.max(-0.75, Math.min(0.75, p.x)); v.charges[tire].y = Math.max(-0.45, Math.min(0.45, p.y)); g.redessine(); };
  g.el.onpointerup = () => { if (tire >= 0) { tire = -1; maj(); } };
  const reglage = h('div', {});
  const maj = () => {
    mem.ecrire(); g.redessine();
    const q = v.charges[v.sel];
    fill(reglage, q ? h('div', {}, curseur(`Charge n° ${v.sel + 1}`, { min: -5, max: 5, pas: 1, val: q.q, unite: 'nC' }, (y) => { q.q = y; maj(); }), h('div', { class: 'rang' }, btn('Supprimer cette charge', () => { v.charges.splice(v.sel, 1); v.sel = Math.max(0, v.sel - 1); maj(); }, 'trash'))) : h('p', { class: 'discret' }, 'Aucune charge.'));
    const ch = v.charges.map((c) => ({ ...c, q: c.q * nC }));
    const e = sonde ? M.champ(ch, sonde.x, sonde.y) : null;
    const d = v.charges.length === 2 ? Math.hypot(v.charges[0].x - v.charges[1].x, v.charges[0].y - v.charges[1].y) : null;
    const F = d ? M.coulomb(ch[0].q, ch[1].q, d) : null;
    fill(info, rangee(resultat('Champ à la sonde', petit(e && Number.isFinite(e.E) ? `${ar(e.E)} V/m` : 'Clique sur le dessin'), K('$E = k\\dfrac{|q|}{r^2}$ pour chaque charge, puis on additionne les vecteurs'), 't-jaune'), resultat('Potentiel à la sonde', petit(e && Number.isFinite(e.V) ? `${ar(e.V)} V` : '–'), 'Rouge : potentiel positif. Bleu : négatif.', 't-violet'),
      resultat('Force entre les 2 charges', petit(F !== null ? `${ar(Math.abs(F))} N` : '2 charges nécessaires'), F !== null ? `${F > 0 ? 'Répulsion' : F < 0 ? 'Attraction' : 'Aucune force'} · distance ${ar(d * 100)} cm` : K('$F = k\\dfrac{|q_1 q_2|}{d^2}$'), 't-bleu')));
  };
  fill(zone, h('div', { class: 'deux' }, carte('Le champ', g.el), carte('Les charges', h('div', { class: 'rang' }, btn('Ajouter +', () => { v.charges.push({ x: (Math.random() - 0.5) * 0.8, y: (Math.random() - 0.5) * 0.6, q: 2 }); v.sel = v.charges.length - 1; maj(); }, 'plus'), btn('Ajouter −', () => { v.charges.push({ x: (Math.random() - 0.5) * 0.8, y: (Math.random() - 0.5) * 0.6, q: -2 }); v.sel = v.charges.length - 1; maj(); }, 'plus')),
    reglage, h('label', { class: 'bascule-ligne' }, h('input', { type: 'checkbox', checked: v.lignes, onchange: (e) => { v.lignes = e.target.checked; maj(); } }), 'Montrer les lignes de champ'),
    h('div', { class: 'rang' }, btn('Dipôle', () => { v.charges = [{ x: -0.25, y: 0, q: 2 }, { x: 0.25, y: 0, q: -2 }]; v.sel = 0; maj(); }), btn('Deux +', () => { v.charges = [{ x: -0.25, y: 0, q: 2 }, { x: 0.25, y: 0, q: 2 }]; v.sel = 0; maj(); }), btn('Condensateur', () => { v.charges = [-0.3, -0.15, 0, 0.15, 0.3].flatMap((a) => [{ x: a, y: 0.2, q: 1 }, { x: a, y: -0.2, q: -1 }]); v.sel = 0; maj(); })),
    h('p', { class: 'discret' }, 'Les lignes de champ partent des charges positives et arrivent sur les charges négatives. Le champ est plus intense là où elles se resserrent.'))), info);
  maj();
}

// ═══ Satellites et Kepler ═══
export function satellite(zone, ctx) {
  const mem = ctx.memoire('satellite', { astre: 'terre', alt: 400 });
  const v = mem.v;
  const res = h('div', {});
  let ang = 0; let t0 = 0;
  const g = toile((x, W, H, c) => {
    const A = M.ASTRES[v.astre]; const r = A.R + v.alt * 1e3;
    const geo = v.astre === 'terre' ? M.rayonPourPeriode(A.M, A.jour) : null;
    const ref = Math.max(r, geo || 0) * 1.1;
    const S = (Math.min(W, H) / 2 - 20) / ref;
    const cx = W / 2; const cy = H / 2;
    point(x, { terre: '#4c9bf7', lune: '#b8b8b8', mars: '#e0603c', jupiter: '#d9a066', soleil: '#ffc53b' }[v.astre], cx, cy, Math.max(3, A.R * S));
    if (geo) { x.strokeStyle = 'rgba(255,212,59,.5)'; x.setLineDash([5, 6]); x.lineWidth = 1.5; x.beginPath(); x.arc(cx, cy, geo * S, 0, 7); x.stroke(); x.setLineDash([]); ecrit(x, '#ffd43b', 'orbite géostationnaire', cx + geo * S * 0.72, cy - geo * S * 0.72 - 6); }
    x.strokeStyle = c('encre3'); x.lineWidth = 1.5; x.beginPath(); x.arc(cx, cy, r * S, 0, 7); x.stroke();
    point(x, '#3ecf7f', cx + r * S * Math.cos(ang), cy - r * S * Math.sin(ang), 6);
  }, { hauteur: 360, label: 'Un satellite en orbite circulaire' });
  boucle(g.el, () => { const n = performance.now(); const A = M.ASTRES[v.astre]; const o = M.orbite(A.M, A.R + v.alt * 1e3); if (t0 && !calme()) ang += (((n - t0) / 1000) * 2 * Math.PI) / Math.max(2, Math.min(30, o.T / 600)); t0 = n; g.redessine(); });
  const duree = (s) => (s < 3600 ? `${ar(s / 60)} min` : s < 86400 * 2 ? `${ar(s / 3600)} h` : `${ar(s / 86400)} jours`);
  const maj = () => {
    mem.ecrire();
    const A = M.ASTRES[v.astre]; const r = A.R + v.alt * 1e3; const o = M.orbite(A.M, r);
    fill(res, rangee(resultat('Période de révolution', petit(duree(o.T)), K('$T = 2\\pi\\sqrt{\\dfrac{r^3}{GM}}$'), 't-bleu'), resultat('Vitesse', petit(`${ar(o.v / 1000)} km/s`), K('$v = \\sqrt{\\dfrac{GM}{r}}$, indépendante de la masse du satellite'), 't-vert'), resultat('Troisième loi de Kepler', petit(`T²/r³ = ${ar(M.kepler(A.M))} s²/m³`), 'La même valeur pour tous les satellites du même astre.', 't-violet')),
      tableau(['Exemple', 'Altitude', 'Période'], (v.astre === 'terre' ? [['Station spatiale (ISS)', 400e3], ['GPS', 20200e3], ['Géostationnaire', M.rayonPourPeriode(A.M, A.jour) - A.R], ['La Lune', 384400e3 - A.R]] : [['Orbite basse', 200e3], ['Altitude = rayon', A.R]]).map(([n, al]) => [n, `${ar(al / 1000)} km`, duree(M.orbite(A.M, A.R + al).T)])));
  };
  const alt = curseur('Altitude', { min: 100, max: 400000, pas: 100, val: v.alt, unite: 'km' }, (y) => { v.alt = y; maj(); });
  fill(zone, h('div', { class: 'deux' }, carte('L’orbite', g.el), carte('Les réglages', choix(Object.entries(M.ASTRES).map(([k, a]) => [k, a.nom.replace(/^l[ae] /, '').replace(/^./, (s) => s.toUpperCase())]), v.astre, (y) => { v.astre = y; maj(); }, 'Astre'), alt,
    h('div', { class: 'rang' }, btn('ISS', () => { v.astre = 'terre'; v.alt = 400; alt.val = 400; maj(); }), btn('GPS', () => { v.astre = 'terre'; v.alt = 20200; alt.val = 20200; maj(); }), btn('Géostationnaire', () => { v.astre = 'terre'; v.alt = 35800; alt.val = 35800; maj(); })),
    h('p', { class: 'discret' }, 'Plus un satellite est haut, plus il va lentement et plus son tour est long. À 35 786 km, il tourne exactement en un jour sidéral : il paraît immobile dans le ciel.'))), res);
  maj();
}

// ═══ Décibels ═══
export function decibels(zone, ctx) {
  const mem = ctx.memoire('decibels', { sources: [70, 70], d1: 1, d2: 4 });
  const v = mem.v;
  const res = h('div', {});
  const liste = h('div', {});
  const g = toile((x, W, H, c) => {
    const L = M.somme(v.sources);
    const X = (dB) => 30 + (dB / 140) * (W - 60);
    const cols = ['#3ecf7f', '#3ecf7f', '#3ecf7f', '#ffd43b', '#ffd43b', '#f3a33a', '#ff6b5e', '#ff6b5e'];
    for (let k = 0; k < 7; k++) { x.fillStyle = cols[k]; x.globalAlpha = 0.25; x.fillRect(X(k * 20), 40, X(20) - X(0), 30); }
    x.globalAlpha = 1;
    for (const [dB, n] of M.SONS) { trait(x, c('trait'), 1, [[X(dB), 74], [X(dB), 84]]); x.save(); x.translate(X(dB), 92); x.rotate(Math.PI / 5); ecrit(x, c('encre3'), `${dB} · ${n}`, 0, 0); x.restore(); }
    if (Number.isFinite(L)) { x.fillStyle = '#6d8dff'; x.beginPath(); x.moveTo(X(L), 36); x.lineTo(X(L) - 9, 22); x.lineTo(X(L) + 9, 22); x.fill(); ecrit(x, c('encre'), `${ar(L)} dB`, X(L), 16, 'center'); }
  }, { hauteur: 210, label: 'Échelle des niveaux sonores' });
  // La liste n'est reconstruite qu'à l'ajout ou au retrait d'une source, jamais pendant qu'on glisse un curseur.
  const sources = () => fill(liste, v.sources.map((s, i) => h('div', { class: 'rang db-src' }, curseur(`Source ${i + 1}`, { min: 0, max: 130, val: s, unite: 'dB' }, (y) => { v.sources[i] = y; maj(); }), v.sources.length > 1 ? h('button', { type: 'button', class: 'ico', 'aria-label': `Retirer la source ${i + 1}`, onclick: () => { v.sources.splice(i, 1); sources(); maj(); } }, '×') : null)));
  const maj = () => {
    mem.ecrire(); g.redessine();
    const L = M.somme(v.sources);
    const sur = M.dureeSure(L);
    const L2 = M.aDistance(L, v.d1, v.d2);
    fill(res, rangee(resultat('Niveau total', petit(Number.isFinite(L) ? `${ar(L)} dB` : '–'), v.sources.length > 1 ? 'On additionne les intensités, pas les décibels : 2 sources égales = +3 dB.' : K('$L = 10\\log\\dfrac{I}{I_0}$'), 't-bleu'), resultat('Exposition sans risque', petit(sur === Infinity ? 'Sans limite' : sur >= 1 ? `${ar(sur)} h par jour` : `${ar(sur * 60)} min par jour`), 'Repère : 8 h à 80 dB, puis deux fois moins tous les 3 dB.', sur < 1 ? 't-rouge' : sur < 8 ? 't-orange' : 't-vert'), resultat(`À ${v.d2} m au lieu de ${v.d1} m`, petit(`${ar(L2)} dB`), 'Distance doublée : −6 dB (source ponctuelle, en plein air).', 't-violet')));
  };
  fill(zone, carte('L’échelle', g.el), h('div', { class: 'deux' }, carte('Les sources', liste, h('div', { class: 'rang' }, btn('Ajouter une source', () => { if (v.sources.length < 8) { v.sources.push(70); sources(); maj(); } }, 'plus'))), carte('La distance', curseur('Distance de mesure', { min: 1, max: 50, val: v.d1, unite: 'm' }, (y) => { v.d1 = y; maj(); }), curseur('Nouvelle distance', { min: 1, max: 100, val: v.d2, unite: 'm' }, (y) => { v.d2 = y; maj(); }), h('p', { class: 'discret' }, 'Au-delà de 85 dB, l’oreille fatigue ; au-delà de 120 dB, c’est douloureux. Les lésions de l’oreille interne ne se réparent pas : baisse le volume de tes écouteurs.'))), res);
  sources(); maj();
}

// ═══ Résolution numérique ═══
export function dichotomie(zone, ctx) {
  const mem = ctx.memoire('dichotomie', { f: 'x^3 - 2x - 5', a: 2, b: 3, eps: 0.001, methode: 'dicho', x0: 2, k: 0 });
  const v = mem.v;
  const res = h('div', {});
  let f = null;
  const compile = () => { try { const c = compiler(v.f, { variables: ['x'] }); f = (x) => c({ x }); f(1); return true; } catch { f = null; return false; } };
  const calcule = () => (v.methode === 'dicho' ? M.dichotomie(f, v.a, v.b, v.eps) : v.methode === 'newton' ? M.newton(f, v.x0) : M.balayage(f, v.a, v.b, Math.max(v.eps, (v.b - v.a) / 1000)));
  const g = toile((x, W, H, c) => {
    if (!f) return;
    const r = calcule();
    const x0 = Math.min(v.a, v.x0) - 1; const x1 = Math.max(v.b, v.x0) + 1;
    const ys = Array.from({ length: 201 }, (_, i) => f(x0 + ((x1 - x0) * i) / 200)).filter(Number.isFinite);
    if (!ys.length) return;
    let y0 = Math.min(0, ...ys); let y1 = Math.max(0, ...ys); if (y1 - y0 < 1e-9) { y0 -= 1; y1 += 1; }
    const { X, Y } = repere(x, W, H, c, { x0, x1, y0, y1, nx: 'x', ny: 'f(x)' });
    let prec = null;
    for (let i = 0; i <= 300; i++) { const t = x0 + ((x1 - x0) * i) / 300; const y = f(t); if (Number.isFinite(y)) { if (prec) trait(x, '#6d8dff', 2.5, [prec, [X(t), Y(y)]]); prec = [X(t), Y(y)]; } else prec = null; }
    if (!r) return;
    if (v.methode === 'dicho') { const e = r.etapes[Math.min(v.k, r.etapes.length - 1)]; if (e) { x.fillStyle = 'rgba(255,212,59,.18)'; x.fillRect(X(e.a), 22, X(e.b) - X(e.a), H - 52); trait(x, '#ffd43b', 2, [[X(e.m), 22], [X(e.m), H - 30]], [5, 5]); point(x, '#ffd43b', X(e.m), Y(e.fm), 5); } }
    if (v.methode === 'newton') r.etapes.slice(0, v.k + 1).forEach((e) => { trait(x, '#3ecf7f', 1.8, [[X(e.x), Y(0)], [X(e.x), Y(e.fx)], [X(e.nx), Y(0)]]); point(x, '#3ecf7f', X(e.x), Y(e.fx), 4); });
    if (v.methode === 'balayage' && r.a !== null) { x.fillStyle = 'rgba(62,207,127,.2)'; x.fillRect(X(r.a), 22, Math.max(2, X(r.b) - X(r.a)), H - 52); }
  }, { hauteur: 340, label: 'Courbe de la fonction et étapes de la méthode' });
  const pas = h('div', {});
  const maj = () => {
    mem.ecrire();
    if (!compile()) { fill(res, h('div', { class: 'alerte err' }, 'Fonction illisible. Exemple : x^3 - 2x - 5, ou cos(x) - x.')); g.redessine(); return; }
    const r = calcule();
    g.redessine();
    if (!r || (v.methode === 'balayage' && r.a === null)) { fill(res, h('div', { class: 'alerte err' }, v.methode === 'dicho' ? 'f(a) et f(b) doivent être de signes contraires : déplace l’intervalle.' : 'Aucun changement de signe trouvé sur l’intervalle.')); fill(pas, null); return; }
    const n = r.etapes.length;
    v.k = Math.min(v.k, Math.max(0, n - 1));
    fill(pas, h('div', { class: 'rang' }, btn('Étape précédente', () => { v.k = Math.max(0, v.k - 1); maj(); }, 'left'), h('span', { class: 'etq' }, `Étape ${v.k + 1} / ${n}`), btn('Étape suivante', () => { v.k = Math.min(n - 1, v.k + 1); maj(); }, 'right', 'plein')));
    const lignes = v.methode === 'dicho' ? r.etapes.map((e, i) => [i + 1, `[${ar(e.a, 6)} ; ${ar(e.b, 6)}]`, ar(e.m, 6), ar(e.fm, 4), ar(e.b - e.a, 3)]) : v.methode === 'newton' ? r.etapes.map((e, i) => [i + 1, ar(e.x, 10), ar(e.fx, 4), ar(e.d, 4), ar(e.nx, 10)]) : r.etapes.slice(-8).map((e) => [ar(e.x, 6), ar(e.y0, 4)]);
    const tetes = v.methode === 'dicho' ? ['n', 'Intervalle', 'Milieu m', 'f(m)', 'Largeur'] : v.methode === 'newton' ? ['n', 'x', 'f(x)', 'f′(x)', 'x suivant'] : ['x', 'f(x)'];
    const sol = v.methode === 'balayage' ? (r.a + r.b) / 2 : r.x;
    fill(res, rangee(resultat('Solution approchée', petit(v.methode === 'balayage' ? `entre ${ar(r.a, 6)} et ${ar(r.b, 6)}` : ar(sol, 10)), `f(x) ≈ ${ar(f(sol), 3)}`, 't-vert'), resultat('Étapes', petit(String(n)), v.methode === 'dicho' ? 'La largeur est divisée par 2 à chaque étape.' : v.methode === 'newton' ? 'Le nombre de bonnes décimales double environ à chaque étape.' : 'On avance pas à pas jusqu’au changement de signe.', 't-bleu'),
      resultat('En Python', petit(v.methode === 'dicho' ? 'while b - a > eps:' : v.methode === 'newton' ? 'x = x - f(x)/df(x)' : 'while f(x)*f(x+p) > 0:'), v.methode === 'dicho' ? 'm = (a+b)/2 ; on garde la moitié où f change de signe.' : v.methode === 'newton' ? 'On suit la tangente jusqu’à l’axe des abscisses.' : 'x = x + p', 't-violet')), tableau(tetes, lignes));
  };
  const fn = saisie({ value: v.f, 'aria-label': 'Fonction f(x)', spellcheck: 'false', autocomplete: 'off' });
  fn.oninput = () => { v.f = fn.value; v.k = 0; maj(); };
  fill(zone, h('div', { class: 'deux' }, carte('La courbe', g.el, pas), carte('Les réglages', champ('f(x) =', fn), choix([['dicho', 'Dichotomie'], ['newton', 'Newton'], ['balayage', 'Balayage']], v.methode, (y) => { v.methode = y; v.k = 0; maj(); }, 'Méthode'),
    curseur('a', { min: -10, max: 10, pas: 0.5, val: v.a }, (y) => { v.a = Math.min(y, v.b - 0.5); v.k = 0; maj(); }), curseur('b', { min: -10, max: 10, pas: 0.5, val: v.b }, (y) => { v.b = Math.max(y, v.a + 0.5); v.k = 0; maj(); }), curseur('Départ x₀ (Newton)', { min: -10, max: 10, pas: 0.5, val: v.x0 }, (y) => { v.x0 = y; v.k = 0; maj(); }),
    choix([['0.1', '0,1'], ['0.01', '0,01'], ['0.001', '0,001'], ['0.000001', '10⁻⁶']], String(v.eps), (y) => { v.eps = Number(y); v.k = 0; maj(); }, 'Précision'))), res);
  maj();
}

// ═══ Image numérique ═══
export function pixels(zone, ctx) {
  const mem = ctx.memoire('pixels', { r: 255, g: 140, b: 0, l: 1920, ht: 1080, bits: 24, filtre: 'normal' });
  const v = mem.v;
  const res = h('div', {});
  const apercu = h('div', { class: 'px-apercu' });
  const g = toile((x, W, H) => {
    const n = 12; const t = Math.min(W, H) / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const k = (i + j) / (2 * n - 2); let c = [v.r * (1 - k * 0.6), v.g * (1 - k * 0.6), v.b * (1 - k * 0.6)];
      if (v.filtre === 'gris') { const y = M.gris(...c); c = [y, y, y]; } else if (v.filtre === 'negatif') c = M.negatif(...c); else if (v.filtre === 'rouge') c = [c[0], 0, 0];
      x.fillStyle = `rgb(${c.map(Math.round).join(',')})`; x.fillRect((W - n * t) / 2 + i * t, j * t, t - 1, t - 1);
    }
  }, { hauteur: 300, label: 'Une image agrandie : chaque carré est un pixel' });
  const maj = () => {
    mem.ecrire(); g.redessine();
    apercu.style.background = M.hex(v.r, v.g, v.b);
    const p = M.poidsImage(v.l, v.ht, v.bits);
    fill(res, rangee(resultat('Code hexadécimal', petit(M.hex(v.r, v.g, v.b)), `rgb(${v.r}, ${v.g}, ${v.b})`, 't-orange'), resultat('En binaire', h('span', { class: 'gn-petit px-bin' }, [v.r, v.g, v.b].map((c) => M.binaire(c)).join(' ')), '3 octets = 24 bits par pixel.', 't-bleu'), resultat('Poids de l’image', petit(M.taille(p)), `${nb(v.l * v.ht)} pixels × ${v.bits} bits, sans compression. ${M.nbCouleurs(v.bits).toLocaleString('fr-FR')} couleurs possibles.`, 't-vert')));
  };
  const def = (l, ht) => () => { v.l = l; v.ht = ht; maj(); };
  fill(zone, h('div', { class: 'deux' }, carte('Les pixels', g.el, choix([['normal', 'Image'], ['gris', 'Niveaux de gris'], ['negatif', 'Négatif'], ['rouge', 'Canal rouge seul']], v.filtre, (y) => { v.filtre = y; maj(); }, 'Filtre')),
    carte('La couleur d’un pixel', apercu, curseur('Rouge', { min: 0, max: 255, val: v.r }, (y) => { v.r = y; maj(); }), curseur('Vert', { min: 0, max: 255, val: v.g }, (y) => { v.g = y; maj(); }), curseur('Bleu', { min: 0, max: 255, val: v.b }, (y) => { v.b = y; maj(); }),
      h('p', { class: 'discret' }, 'Synthèse additive : rouge + vert = jaune, les trois au maximum = blanc, tous à 0 = noir.'))),
  carte('La définition', h('div', { class: 'rang' }, btn('HD 1280 × 720', def(1280, 720)), btn('Full HD 1920 × 1080', def(1920, 1080)), btn('4K 3840 × 2160', def(3840, 2160)), btn('Photo 12 Mpx', def(4000, 3000))), choix([['1', '1 bit (noir et blanc)'], ['8', '8 bits (256 couleurs)'], ['24', '24 bits (couleurs vraies)']], String(v.bits), (y) => { v.bits = Number(y); maj(); }, 'Profondeur')), res);
  maj();
}

// ═══ Accord du participe passé ═══
export function accord(zone, ctx) {
  const mem = ctx.memoire('accord', { mode: 'regle', aux: 'avoir', cod: 'avant', genre: 'f', nombre: 'p', base: 'pris' });
  parties(zone, mem, [['regle', 'L’arbre de décision'], ['quiz', 'Entraîne-toi']], {
    regle(corps) {
      const v = mem.v;
      const sortie = h('div', {});
      const maj = () => {
        mem.ecrire();
        const r = M.regleAccord(v);
        const forme = r.avec ? M.accorder(v.base || 'pris', v.genre, v.nombre) : v.base;
        const avec = { sujet: 'le sujet', cod: 'le COD', nom: 'le nom' }[r.avec];
        fill(sortie, rangee(resultat('On écrit', petit(forme || '…'), r.avec ? `Accord avec ${avec} (${v.genre === 'f' ? 'féminin' : 'masculin'} ${v.nombre === 'p' ? 'pluriel' : 'singulier'}).` : 'Le participe reste invariable.', r.avec ? 't-vert' : 't-bleu'), resultat('La règle', h('span', { class: 'gn-petit' }, r.avec ? 'Accord' : 'Pas d’accord'), r.regle, 't-violet')),
          h('p', { class: 'discret' }, 'Astuce : pour trouver le COD, pose la question « quoi ? » ou « qui ? » après le verbe. Remplace un participe en -é par « pris » ou « fait » pour entendre l’accord : « la pomme qu’elle a prise ».'));
      };
      const base = saisie({ value: v.base, 'aria-label': 'Participe passé (masculin singulier)' });
      base.oninput = () => { v.base = base.value.trim(); maj(); };
      const codBloc = h('div', {});
      const majCod = () => { codBloc.hidden = v.aux !== 'avoir'; };
      fill(corps, h('div', { class: 'deux' }, carte('1. Quel auxiliaire ?', choix([['etre', 'Être'], ['avoir', 'Avoir'], ['seul', 'Aucun (employé seul)']], v.aux, (y) => { v.aux = y; majCod(); maj(); }, 'Auxiliaire'), codBloc,
        fill(codBloc, h('h3', { class: 'lab-h3' }, '2. Où est le COD ?'), choix([['avant', 'Avant le verbe'], ['apres', 'Après le verbe'], ['aucun', 'Pas de COD']], v.cod, (y) => { v.cod = y; maj(); }, 'COD'))),
      carte('3. Avec quoi accorder ?', champ('Participe au masculin singulier', base), choix([['m', 'Masculin'], ['f', 'Féminin']], v.genre, (y) => { v.genre = y; maj(); }, 'Genre'), choix([['s', 'Singulier'], ['p', 'Pluriel']], v.nombre, (y) => { v.nombre = y; maj(); }, 'Nombre'))), sortie);
      majCod(); maj();
    },
    quiz(corps) {
      let prec = -1;
      quiz(corps, () => {
        let i; do i = alea(0, M.PHRASES_PP.length - 1); while (i === prec); prec = i;
        const [deb, base, fin, rep, exp] = M.PHRASES_PP[i];
        const norm = (s) => s.trim().toLowerCase().replace(/[’']/g, '’');
        return { q: `Accorde le participe : « ${deb} ___ ${fin} » (${base})`, ok: (t) => norm(t) === norm(rep), montre: rep, exp };
      });
    },
  });
}

// ═══ Fuseaux horaires ═══
export function fuseaux(zone, ctx) {
  const mem = ctx.memoire('fuseaux', { villes: ['Paris', 'New York', 'Tokyo', 'La Réunion', 'Nouméa'], decal: 0 });
  const v = mem.v;
  const res = h('div', {});
  const g = toile((x, W, H, c) => {
    const d = new Date(Date.now() + v.decal * 3600e3);
    const u = d.getUTCHours() + d.getUTCMinutes() / 60;
    // bandes jour/nuit le long des longitudes (heure solaire approchée)
    for (let i = 0; i < W; i += 2) { const lon = -180 + (i / W) * 360; const hs = (((u + lon / 15) % 24) + 24) % 24; const jour = Math.cos(((hs - 12) / 12) * Math.PI); x.fillStyle = jour > 0 ? `rgba(255,212,59,${0.08 + jour * 0.25})` : `rgba(40,50,110,${0.2 - jour * 0.35})`; x.fillRect(i, 0, 2, H); }
    for (let k = -12; k <= 12; k++) { const px = ((k * 15 + 180) / 360) * W; trait(x, c('trait'), 1, [[px, 0], [px, H - 18]]); if (k % 3 === 0) ecrit(x, c('encre3'), `UTC${k >= 0 ? '+' : '−'}${Math.abs(k)}`, px, H - 4, 'center'); }
    const LON = { Paris: 2.35, Londres: -0.13, 'New York': -74, 'Los Angeles': -118, Mexico: -99, 'São Paulo': -46.6, Dakar: -17.4, Abidjan: -4, 'Le Caire': 31.2, Nairobi: 36.8, Moscou: 37.6, Dubaï: 55.3, 'New Delhi': 77.2, Pékin: 116.4, Tokyo: 139.7, Sydney: 151.2, Nouméa: 166.4, 'La Réunion': 55.5, 'Pointe-à-Pitre': -61.5, Cayenne: -52.3, Papeete: -149.6, Montréal: -73.6 };
    v.villes.forEach((n, i) => { const lon = LON[n]; if (lon === undefined) return; const px = ((lon + 180) / 360) * W; const py = 26 + (i % 5) * ((H - 60) / 5); point(x, '#ff6b5e', px, py, 5); ecrit(x, c('encre'), n, Math.min(W - 6, Math.max(6, px + (px > W - 90 ? -8 : 8))), py + 4, px > W - 90 ? 'right' : 'left'); });
  }, { hauteur: 240, label: 'Carte des fuseaux horaires avec le jour et la nuit' });
  let tic;
  const maj = () => {
    mem.ecrire(); g.redessine();
    const d = new Date(Date.now() + v.decal * 3600e3);
    const ref = M.decalage('Europe/Paris', d);
    fill(res, h('div', { class: 'fz-grille' }, v.villes.map((n) => { const z = M.VILLES.find((q) => q[0] === n)?.[1]; if (!z) return null; const hl = M.heureLocale(z, d); const dec = M.decalage(z, d); const jr = new Intl.DateTimeFormat('fr-FR', { timeZone: z, weekday: 'long' }).format(d);
      return h('div', { class: 'fz-ville' }, h('b', {}, n), h('span', { class: 'fz-h' }, `${String(hl.h).padStart(2, '0')}:${String(hl.m).padStart(2, '0')}`), h('span', { class: 'discret' }, `${jr} · UTC${dec ? M.ecartTexte(dec) : ''} · ${dec === ref ? 'même heure que Paris' : `Paris ${M.ecartTexte(dec - ref)}`}`), h('button', { type: 'button', class: 'ico', 'aria-label': `Retirer ${n}`, onclick: () => { v.villes = v.villes.filter((q) => q !== n); maj(); } }, '×')); })));
  };
  const ajout = h('select', { class: 'saisie', 'aria-label': 'Ajouter une ville', onchange: (e) => { if (e.target.value && !v.villes.includes(e.target.value) && v.villes.length < 12) { v.villes.push(e.target.value); maj(); } e.target.value = ''; } }, h('option', { value: '' }, 'Ajouter une ville…'), M.VILLES.map(([n]) => h('option', { value: n }, n)));
  const tps = curseur('Avancer dans le temps', { min: -24, max: 24, val: v.decal, unite: 'h' }, (y) => { v.decal = y; maj(); });
  fill(zone, carte('Le monde maintenant', g.el), carte('Les villes', h('div', { class: 'duo' }, ajout, tps), res, h('p', { class: 'discret' }, 'La Terre tourne de 15° par heure : 24 fuseaux de 15°. Les frontières des fuseaux suivent souvent celles des pays, et certains pays décalent leur heure en été.')));
  maj();
  clearInterval(tic); tic = setInterval(() => { if (!zone.isConnected) clearInterval(tic); else if (!document.hidden) maj(); }, 30e3);
}

// ═══ Échelles ═══
export function echelle(zone, ctx) {
  const mem = ctx.memoire('echelle', { E: 25000, d: 4, sens: 'carte' });
  const v = mem.v;
  const res = h('div', {});
  const g = toile((x, W, H, c) => {
    const unit = (W - 80) / 10; // 10 cm de carte dessinés
    const reel = M.reelle(1, v.E);
    trait(x, c('encre'), 2, [[40, 60], [40 + unit * 5, 60]]);
    for (let i = 0; i <= 5; i++) { x.fillStyle = i % 2 ? c('feuille') : c('encre'); if (i < 5) x.fillRect(40 + unit * i, 54, unit, 12); trait(x, c('encre'), 1.5, [[40 + unit * i, 50], [40 + unit * i, 70]]); ecrit(x, c('encre2'), M.longueur(reel * i), 40 + unit * i, 90, 'center'); }
    x.strokeRect(40, 54, unit * 5, 12);
    ecrit(x, c('encre3'), 'Échelle graphique : chaque case mesure 1 cm sur la carte', 40, 30);
    const dc = v.sens === 'carte' ? v.d : M.surCarte(v.d * 1e5, v.E);
    if (Number.isFinite(dc)) { const L = Math.min(W - 80, dc * unit); trait(x, '#ff6b5e', 4, [[40, 140], [40 + L, 140]]); point(x, '#ff6b5e', 40, 140, 6); point(x, '#ff6b5e', 40 + L, 140, 6); ecrit(x, c('encre'), `${ar(dc)} cm sur la carte${dc * unit > W - 80 ? ' (dépasse le dessin)' : ''}`, 40, 166); }
  }, { hauteur: 190, label: 'Échelle graphique' });
  const maj = () => {
    mem.ecrire(); g.redessine();
    const reel = v.sens === 'carte' ? M.reelle(v.d, v.E) : v.d * 1e5;
    const carteCm = v.sens === 'carte' ? v.d : M.surCarte(reel, v.E);
    fill(res, rangee(resultat(v.sens === 'carte' ? 'Distance réelle' : 'Sur la carte', petit(v.sens === 'carte' ? M.longueur(reel) : M.longueur(carteCm)), v.sens === 'carte' ? `${ar(v.d)} cm × ${nb(v.E)} = ${nb(reel)} cm` : `${nb(reel)} cm ÷ ${nb(v.E)}`, 't-vert'), resultat('L’échelle', petit(`1 / ${nb(v.E)}`), `1 cm sur la carte = ${M.longueur(v.E)} en vrai.`, 't-bleu'), resultat('Type de carte', petit(M.ECHELLES.reduce((a, b) => (Math.abs(Math.log(b[0] / v.E)) < Math.abs(Math.log(a[0] / v.E)) ? b : a))[1]), v.E <= 25000 ? 'Grande échelle : peu d’espace, beaucoup de détails.' : 'Petite échelle : beaucoup d’espace, peu de détails.', 't-violet')));
  };
  const E = h('select', { class: 'saisie', 'aria-label': 'Échelle', onchange: (e) => { v.E = Number(e.target.value); maj(); } }, M.ECHELLES.map(([k, n]) => h('option', { value: k, selected: k === v.E }, `1 / ${nb(k)} · ${n}`)));
  const dist = curseur('Distance', { min: 0.5, max: 100, pas: 0.5, val: v.d, unite: v.sens === 'carte' ? 'cm' : 'km' }, (y) => { v.d = y; maj(); });
  const sens = choix([['carte', 'Carte → réalité (cm)'], ['reel', 'Réalité → carte (km)']], v.sens, (y) => { v.sens = y; v.d = Math.min(v.d, 100); mem.ecrire(); echelle(zone, ctx); }, 'Sens');
  fill(zone, carte('L’échelle', g.el), carte('Le calcul', h('div', { class: 'duo' }, champ('Échelle', E), sens), dist), res);
  maj();
}

// ═══ Seuil de rentabilité ═══
export function rentabilite(zone, ctx) {
  const mem = ctx.memoire('rentabilite', { CF: 30000, p: 50, cvu: 30, q: 2000 });
  const v = mem.v;
  const res = h('div', {});
  const g = toile((x, W, H, c) => {
    const r = M.rentabilite(v);
    const qmax = Math.max(v.q, Number.isFinite(r.seuilQ) ? r.seuilQ : 0) * 1.5 || 100;
    const cmax = Math.max(qmax * v.p, v.CF + qmax * v.cvu) * 1.05;
    const k = cmax > 5000 ? 1000 : 1;
    const R = repere(x, W, H, c, { x0: 0, x1: qmax, y0: 0, y1: cmax / k, nx: 'quantités', ny: k > 1 ? 'milliers d’€' : '€' });
    const X = R.X; const Y = (e) => R.Y(e / k);
    trait(x, '#3ecf7f', 3, [[X(0), Y(0)], [X(qmax), Y(qmax * v.p)]]); ecrit(x, '#3ecf7f', 'chiffre d’affaires', X(qmax) - 4, Y(qmax * v.p) + 16, 'right');
    trait(x, '#ff6b5e', 3, [[X(0), Y(v.CF)], [X(qmax), Y(v.CF + qmax * v.cvu)]]); ecrit(x, '#ff6b5e', 'coût total', X(qmax) - 4, Y(v.CF + qmax * v.cvu) - 8, 'right');
    trait(x, c('encre3'), 1.5, [[X(0), Y(v.CF)], [X(qmax), Y(v.CF)]], [5, 5]); ecrit(x, c('encre3'), 'charges fixes', X(0) + 6, Y(v.CF) - 6);
    if (Number.isFinite(r.seuilQ)) { point(x, '#ffd43b', X(r.seuilQ), Y(r.seuilCA), 7); trait(x, '#ffd43b', 1.5, [[X(r.seuilQ), Y(r.seuilCA)], [X(r.seuilQ), Y(0)]], [4, 4]); ecrit(x, '#ffd43b', 'seuil', X(r.seuilQ) + 8, Y(r.seuilCA) + 18); }
    trait(x, '#6d8dff', 2, [[X(v.q), Y(0)], [X(v.q), Y(cmax)]], [2, 4]); ecrit(x, '#6d8dff', 'ventes prévues', X(v.q) + 6, 34);
  }, { hauteur: 340, label: 'Chiffre d’affaires et coût total selon les quantités' });
  const eu = (n) => `${nb(Math.round(n))} €`;
  const maj = () => {
    mem.ecrire(); g.redessine();
    const r = M.rentabilite(v);
    if (!(r.mcvu > 0)) { fill(res, h('div', { class: 'alerte err' }, 'Le prix de vente ne couvre pas le coût variable : chaque vente fait perdre de l’argent. Augmente le prix ou baisse le coût variable.')); return; }
    fill(res, rangee(resultat('Seuil de rentabilité', petit(`${nb(Math.ceil(r.seuilQ))} unités`), `soit ${eu(r.seuilCA)} de chiffre d’affaires`, 't-jaune'), resultat('Résultat prévu', petit(eu(r.resultat)), r.resultat >= 0 ? `Bénéfice avec ${nb(v.q)} unités vendues.` : `Perte : il manque ${nb(Math.ceil(r.seuilQ - v.q))} ventes.`, r.resultat >= 0 ? 't-vert' : 't-rouge'), resultat('Point mort', petit(Number.isFinite(r.pointMort) && r.pointMort <= 360 ? `jour ${Math.ceil(r.pointMort)}` : 'jamais atteint'), 'Sur une année de 360 jours, ventes régulières.', 't-bleu')),
      tableau(['Indicateur', 'Calcul', 'Valeur'], [['Marge sur coût variable unitaire', 'prix − coût variable', eu(r.mcvu)], ['Taux de marge sur coût variable', 'M/CV ÷ prix', `${ar(r.taux * 100)} %`], ['Seuil (quantité)', 'charges fixes ÷ M/CV unitaire', ar(r.seuilQ, 5)], ['Seuil (CA)', 'charges fixes ÷ taux de M/CV', eu(r.seuilCA)], ['Marge de sécurité', 'CA − seuil', eu(v.q * v.p - r.seuilCA)]]));
  };
  fill(zone, h('div', { class: 'deux' }, carte('Le graphique', g.el), carte('L’entreprise', curseur('Charges fixes (loyer, salaires…)', { min: 0, max: 200000, pas: 1000, val: v.CF, unite: '€' }, (y) => { v.CF = y; maj(); }), curseur('Prix de vente unitaire', { min: 1, max: 200, val: v.p, unite: '€' }, (y) => { v.p = y; maj(); }), curseur('Coût variable unitaire', { min: 0, max: 200, val: v.cvu, unite: '€' }, (y) => { v.cvu = y; maj(); }), curseur('Ventes prévues', { min: 0, max: 20000, pas: 100, val: v.q, unite: 'unités' }, (y) => { v.q = y; maj(); }))), res);
  maj();
}

// ═══ Glycémie ═══
export function glycemie(zone, ctx) {
  const mem = ctx.memoire('glycemie', { profil: 'sain', repas: [60, 90, 80], insuline: [6, 9, 8], sport: false });
  const v = mem.v;
  const res = h('div', {});
  const HEURES = [420, 750, 1170];
  const simu = () => M.glycemie({ profil: v.profil, repas: HEURES.map((t, i) => ({ t, glucides: v.repas[i] })), injections: v.profil === 'type1' ? HEURES.map((t, i) => ({ t: t - 10, unites: v.insuline[i] })) : [], effort: v.sport ? [{ t: 1020, duree: 60 }] : [] });
  const g = toile((x, W, H, c) => {
    const pts = simu();
    const ymax = Math.max(2.2, ...pts.map((p) => p.G)) * 1.05;
    const { X, Y } = repere(x, W, H, c, { x0: 0, x1: 24, y0: 0, y1: ymax, nx: 'heure', ny: 'glycémie (g/L)' });
    x.fillStyle = 'rgba(62,207,127,.12)'; x.fillRect(X(0), Y(1.4), X(24) - X(0), Y(0.7) - Y(1.4));
    trait(x, '#ff6b5e', 1.5, [[X(0), Y(M.SEUILS_G.hyper)], [X(24), Y(M.SEUILS_G.hyper)]], [6, 6]); ecrit(x, '#ff6b5e', 'hyperglycémie', X(24) - 4, Y(M.SEUILS_G.hyper) - 6, 'right');
    trait(x, '#f3a33a', 1.5, [[X(0), Y(M.SEUILS_G.hypo)], [X(24), Y(M.SEUILS_G.hypo)]], [6, 6]); ecrit(x, '#f3a33a', 'hypoglycémie', X(24) - 4, Y(M.SEUILS_G.hypo) + 15, 'right');
    const Imax = Math.max(1, ...pts.map((p) => p.I));
    if (v.profil !== 'type1' || v.insuline.some((u) => u > 0)) trait(x, 'rgba(180,140,255,.8)', 2, pts.map((p) => [X(p.t / 60), Y((p.I / Imax) * ymax * 0.4)]));
    trait(x, '#6d8dff', 3, pts.map((p) => [X(p.t / 60), Y(p.G)]));
    HEURES.forEach((t, i) => { if (v.repas[i]) { point(x, '#ffd43b', X(t / 60), Y(0) - 6, 6); } });
    if (v.sport) { x.fillStyle = 'rgba(62,207,127,.25)'; x.fillRect(X(17), Y(ymax), X(18) - X(17), Y(0) - Y(ymax)); }
  }, { hauteur: 340, label: 'Glycémie et insuline au cours d’une journée' });
  const maj = () => {
    mem.ecrire(); g.redessine();
    const pts = simu(); const G = pts.map((p) => p.G);
    const mn = Math.min(...G); const mx = Math.max(...G);
    const dans = Math.round((100 * G.filter((y) => y >= 0.7 && y <= 1.8).length) / G.length);
    fill(res, rangee(resultat('Glycémie maximale', petit(`${ar(mx)} g/L`), mx > M.SEUILS_G.hyper ? 'Hyperglycémie après les repas.' : 'Reste sous 1,8 g/L.', mx > M.SEUILS_G.hyper ? 't-rouge' : 't-vert'), resultat('Glycémie minimale', petit(`${ar(mn)} g/L`), mn < M.SEUILS_G.hypo ? 'Hypoglycémie : malaise, sueurs, il faut du sucre.' : 'Pas d’hypoglycémie.', mn < M.SEUILS_G.hypo ? 't-orange' : 't-vert'), resultat('Temps dans la cible', petit(`${dans} %`), 'Entre 0,7 et 1,8 g/L.', 't-bleu')),
      h('p', { class: 'discret' }, `${{ sain: 'Après un repas, le pancréas libère de l’insuline : les cellules (muscles, foie) captent le glucose et la glycémie redescend. Entre les repas, le glucagon fait libérer du glucose par le foie.', type1: 'Diabète de type 1 : le pancréas ne produit plus d’insuline. Sans injection, la glycémie monte et ne redescend pas. Trop d’insuline provoque une hypoglycémie.', type2: 'Diabète de type 2 : les cellules répondent mal à l’insuline (insulinorésistance). La glycémie redescend lentement. L’activité physique et l’alimentation aident beaucoup.' }[v.profil]} Courbe violette : insuline (unité arbitraire). Modèle pédagogique simplifié : ce n’est pas un outil médical.`));
  };
  const injections = h('div', {});
  const majInj = () => { injections.hidden = v.profil !== 'type1'; };
  fill(zone, h('div', { class: 'deux' }, carte('La journée', g.el), carte('Les réglages', choix([['sain', 'Personne en bonne santé'], ['type1', 'Diabète de type 1'], ['type2', 'Diabète de type 2']], v.profil, (y) => { v.profil = y; majInj(); maj(); }, 'Profil'),
    ['Petit-déjeuner (7 h)', 'Déjeuner (12 h 30)', 'Dîner (19 h 30)'].map((n, i) => curseur(n, { min: 0, max: 150, pas: 5, val: v.repas[i], unite: 'g de glucides' }, (y) => { v.repas[i] = y; maj(); })),
    fill(injections, h('h3', { class: 'lab-h3' }, 'Insuline rapide avant chaque repas'), ['Matin', 'Midi', 'Soir'].map((n, i) => curseur(n, { min: 0, max: 20, val: v.insuline[i], unite: 'unités' }, (y) => { v.insuline[i] = y; maj(); }))),
    h('label', { class: 'bascule-ligne' }, h('input', { type: 'checkbox', checked: v.sport, onchange: (e) => { v.sport = e.target.checked; maj(); } }), 'Une heure de sport à 17 h'))), res);
  majInj(); maj();
}
export { champ_ as champ };
