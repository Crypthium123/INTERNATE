// Le grapheur : plusieurs fonctions, des curseurs, le zoom, et les surfaces en 3D.
import { studio, h, fill, icon, btn, choix, puces, bloc, saisie, curseur, toile, trait, point, ecrit, nb, toast, bascule, champ, boucle } from './socle.js';
import { compiler } from '../logic/calcul.js';

const COUL = ['#6d8dff', '#ff6b5e', '#3ecf7f', '#ffd43b', '#b08cff', '#ff84c0', '#4cc3f7', '#ff9646'];
const IDEES = [['Parabole', ['a(x - b)^2 + c']], ['Sinus qui bouge', ['a sin(b x + c)']], ['Une courbe et sa dérivée', ['x^3 - 3x', '3x^2 - 3']], ['Exponentielle et ln', ['exp(x)', 'ln(x)', 'x']], ['Cloche de Gauss', ['exp(-(x - a)^2 / (2 b^2))']], ['Amorti', ['exp(-a x) cos(5x)', 'exp(-a x)', '-exp(-a x)']]];
const SURF = [['Vague', 'sin(x) cos(y)'], ['Selle', '(x^2 - y^2) / 6'], ['Goutte d’eau', 'cos(2 sqrt(x^2 + y^2)) exp(-0.3 sqrt(x^2 + y^2)) 2'], ['Bol', '(x^2 + y^2) / 8'], ['Cloche', '3 exp(-(x^2 + y^2) / 3)'], ['Montagnes', 'sin(x) + cos(1.3 y) + sin(x y / 3)']];

export default async function grapheur(zone, ctx) {
  const mem = ctx.memoire('grapheur', { l: ['x^2 - 2', 'sin(x)'], p: {} });
  const D = Array.isArray(mem.v.l) && mem.v.l.length ? mem.v.l.slice(0, 8).map(String) : ['x^2 - 2'];
  let f = [];
  let P = {};
  for (const [k, v] of Object.entries(mem.v.p || {})) if (/^[abckmn]$/.test(k) && Number.isFinite(v)) P[k] = v;
  let vue = { x: 0, y: 0, e: 46 };
  let souris = null;
  let tangente = true;
  let aire = false;
  let dim = 2;
  let anim = null;
  const garder = () => { mem.v.l = D; mem.v.p = P; mem.ecrire(); };
  const eq = h('div', { class: 'st-eqs' });
  const params = h('div', { class: 'pile-v' });
  const lu = h('div', { 'aria-live': 'polite' });
  const ev = (k, x) => { try { const v = f[k].fn({ ...P, x }); return Number.isFinite(v) ? v : NaN; } catch { return NaN; } };
  const der = (k, x) => (ev(k, x + 1e-5) - ev(k, x - 1e-5)) / 2e-5;
  function compilerTout() {
    f = D.map((t) => { const src = t.replace(/^\s*(f\(x\)|y)\s*=/, '').trim(); if (!src) return null; try { const fn = compiler(src, { variables: ['x', 'a', 'b', 'c', 'k', 'm', 'n'] }); fn({ x: 1.23, a: 1, b: 1, c: 1, k: 1, m: 1, n: 1 }); const vars = new Set(src.replace(/[a-zéè]{2,}/gi, ' ').match(/[abckmn]/g) || []); return { fn, vars }; } catch { return { mal: true, vars: new Set() }; } });
    const v = [...new Set(f.flatMap((x) => (x ? [...x.vars] : [])))].sort();
    const avant = [...params.querySelectorAll('[data-p]')].map((x) => x.dataset.p).join();
    for (const k of v) P[k] ??= 1;
    if (avant !== v.join()) fill(params, v.length ? bloc('Les paramètres', v.map((k) => h('div', { class: 'st-param', 'data-p': k }, curseur(k, { min: -5, max: 5, pas: 0.05, val: P[k] }, (x) => { P[k] = x; garder(); t.redessine(); lire(); }), h('button', { class: 'ico', type: 'button', 'aria-label': `Animer ${k}`, onclick: () => { anim = anim === k ? null : k; } }, icon('play'))))) : null);
    t.redessine();
  }
  function lignes() {
    fill(eq, D.map((v, i) => { const s = saisie({ value: v, autocomplete: 'off', spellcheck: 'false', autocapitalize: 'off', 'aria-label': `Fonction ${i + 1}`, placeholder: 'x^2 - 4', maxlength: 80, oninput: (e) => { D[i] = e.target.value; compilerTout(); s.setAttribute('aria-invalid', String(!!f[i]?.mal)); garder(); lire(); } }); return h('div', { class: 'st-eq', style: `--q:${COUL[i]}` }, h('i', {}), s, D.length > 1 ? h('button', { class: 'ico', type: 'button', 'aria-label': 'Retirer cette fonction', onclick: () => { D.splice(i, 1); garder(); lignes(); } }, icon('x')) : null); }),
      D.length < 8 ? btn('Ajouter une fonction', () => { D.push(''); lignes(); eq.querySelectorAll('input')[D.length - 1].focus(); }, 'plus', 'sm') : null);
    compilerTout();
    lire();
  }
  const X = (W, x) => W / 2 + (x - vue.x) * vue.e;
  const Y = (H, y) => H / 2 - (y - vue.y) * vue.e;
  const t = toile((x, W, H, c) => {
    const pas = () => { const b = 80 / vue.e; const p = 10 ** Math.floor(Math.log10(b)); return [1, 2, 5, 10].map((k) => k * p).find((k) => k >= b); };
    const p = pas();
    const x0 = vue.x - W / 2 / vue.e;
    const x1 = vue.x + W / 2 / vue.e;
    const y0 = vue.y - H / 2 / vue.e;
    const y1 = vue.y + H / 2 / vue.e;
    for (let k = Math.floor(x0 / (p / 5)); k <= x1 / (p / 5); k++) trait(x, k % 5 ? 'rgba(255,255,255,.035)' : 'rgba(255,255,255,.1)', 1, [[X(W, (k * p) / 5), 0], [X(W, (k * p) / 5), H]]);
    for (let k = Math.floor(y0 / (p / 5)); k <= y1 / (p / 5); k++) trait(x, k % 5 ? 'rgba(255,255,255,.035)' : 'rgba(255,255,255,.1)', 1, [[0, Y(H, (k * p) / 5)], [W, Y(H, (k * p) / 5)]]);
    const ax = Math.max(0, Math.min(W, X(W, 0)));
    const ay = Math.max(0, Math.min(H, Y(H, 0)));
    trait(x, '#8d8d9c', 1.6, [[0, ay], [W, ay]]);
    trait(x, '#8d8d9c', 1.6, [[ax, 0], [ax, H]]);
    const fm = (v) => Number(v.toPrecision(6)).toLocaleString('fr-FR', { maximumFractionDigits: 6 });
    for (let k = Math.ceil(x0 / p); k <= x1 / p; k++) if (k) ecrit(x, '#a5a5b4', fm(k * p), X(W, k * p), Math.min(H - 8, ay + 18), 'center');
    for (let k = Math.ceil(y0 / p); k <= y1 / p; k++) if (k) ecrit(x, '#a5a5b4', fm(k * p), Math.max(34, ax - 8), Y(H, k * p) + 4, 'right');
    f.forEach((g, i) => {
      if (!g || g.mal) return;
      if (aire && i === 0) { x.fillStyle = `${COUL[0]}33`; x.beginPath(); const [u, v] = bornes(); const n = 160; x.moveTo(X(W, u), Y(H, 0)); for (let k = 0; k <= n; k++) { const z = u + ((v - u) * k) / n; const w = ev(0, z); x.lineTo(X(W, z), Y(H, Number.isFinite(w) ? w : 0)); } x.lineTo(X(W, v), Y(H, 0)); x.fill(); }
      let seg = [];
      let av = null;
      for (let px = -2; px <= W + 2; px += 1.5) {
        const v = ev(i, vue.x + (px - W / 2) / vue.e);
        const py = Y(H, v);
        if (Number.isNaN(v) || Math.abs(py) > 9e4 || (av !== null && Math.abs(py - av) > H * 1.5)) { if (seg.length > 1) trait(x, COUL[i], 3.4, seg); seg = []; av = null; if (Number.isNaN(v) || Math.abs(py) > 9e4) continue; }
        seg.push([px, py]);
        av = py;
      }
      if (seg.length > 1) trait(x, COUL[i], 3.4, seg);
    });
    if (souris) {
      const u = vue.x + (souris - W / 2) / vue.e;
      trait(x, 'rgba(255,255,255,.35)', 1, [[souris, 0], [souris, H]], [4, 5]);
      f.forEach((g, i) => { if (!g || g.mal) return; const v = ev(i, u); if (!Number.isFinite(v)) return; if (tangente && i === 0) { const m = der(0, u); if (Number.isFinite(m)) trait(x, '#fff', 2, [[0, Y(H, v + m * (x0 - u))], [W, Y(H, v + m * (x1 - u))]], [8, 6]); } point(x, '#0b0b12', souris, Y(H, v), 8); point(x, COUL[i], souris, Y(H, v), 5.5); });
    }
  }, { hauteur: 560, label: 'Courbes des fonctions' });
  t.el.classList.add('st-2d');
  let b1 = -1;
  let b2 = 1;
  const bornes = () => [Math.min(b1, b2), Math.max(b1, b2)];
  const integrale = () => { const [u, v] = bornes(); let s = 0; const n = 2000; for (let k = 0; k < n; k++) { const w = ev(0, u + ((v - u) * (k + 0.5)) / n); if (!Number.isFinite(w)) return NaN; s += w; } return (s * (v - u)) / n; };
  function lire() {
    const u = souris === null ? null : vue.x + (souris - t.el.clientWidth / 2) / vue.e;
    const un = f[0] && !f[0].mal;
    fill(lu, u !== null ? [h('strong', {}, `x = ${nb(u, 4)}`), h('span', {}, f.map((g, i) => (g && !g.mal ? `${i ? ', ' : ''}f${f.length > 1 ? i + 1 : ''}(x) = ${Number.isFinite(ev(i, u)) ? nb(ev(i, u), 4) : 'non défini'}` : '')).join('') + (tangente && un && Number.isFinite(der(0, u)) ? `, pente ${nb(der(0, u), 3)}` : ''))] : [h('strong', {}, un ? `f(x) = ${D[0]}` : 'Écris une fonction'), h('span', {}, 'Glisse pour te déplacer, deux doigts ou molette pour zoomer')]);
  }
  // déplacer, zoomer, lire
  const doigts = new Map();
  let ecart = 0;
  let prise = false;
  const zoomer = (k, px, py) => { const W = t.el.clientWidth; const H = t.el.clientHeight; const ux = vue.x + (px - W / 2) / vue.e; const uy = vue.y - (py - H / 2) / vue.e; vue.e = Math.max(0.5, Math.min(5000, vue.e * k)); vue.x = ux - (px - W / 2) / vue.e; vue.y = uy + (py - H / 2) / vue.e; t.redessine(); };
  t.el.style.touchAction = 'none';
  t.el.addEventListener('pointerdown', (e) => { prise = true; t.el.setPointerCapture(e.pointerId); doigts.set(e.pointerId, [e.offsetX, e.offsetY]); ecart = 0; });
  t.el.addEventListener('pointermove', (e) => {
    const av = doigts.get(e.pointerId);
    if (av) {
      doigts.set(e.pointerId, [e.offsetX, e.offsetY]);
      if (doigts.size === 2) { const [p, q] = [...doigts.values()]; const d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (ecart) zoomer(d / ecart, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); ecart = d; } else { vue.x -= (e.offsetX - av[0]) / vue.e; vue.y += (e.offsetY - av[1]) / vue.e; }
    }
    souris = e.offsetX;
    t.redessine();
    lire();
  });
  for (const n of ['pointerup', 'pointercancel']) t.el.addEventListener(n, (e) => { doigts.delete(e.pointerId); ecart = 0; });
  t.el.addEventListener('pointerleave', () => { prise = false; souris = null; t.redessine(); lire(); });
  t.el.addEventListener('wheel', (e) => { if (!prise && !e.ctrlKey && !document.fullscreenElement) return; e.preventDefault(); zoomer(e.deltaY < 0 ? 1.12 : 0.89, e.offsetX, e.offsetY); }, { passive: false });
  boucle(t.el, (dt) => { if (!anim || P[anim] === undefined) return; P[anim] = P[anim] >= 5 ? -5 : Math.min(5, P[anim] + dt * 1.4); const i = params.querySelector(`[data-p="${anim}"] .curseur`); if (i) i.val = P[anim]; t.redessine(); });

  // La 3D, chargée seulement si on la demande.
  const scene = h('div', { class: 'st-pile' }, t.el);
  let s3 = null;
  let expr = 'sin(x) cos(y)';
  const err3 = h('p', { class: 'lab-rendu', 'aria-live': 'polite' });
  async function ouvrir3D() {
    if (!s3) {
      const { scene3d, THREE } = await import('./socle3d.js');
      const s = scene3d({ label: 'Surface en trois dimensions', distance: 11, haut: 7, tourne: 0.7, min: 4, max: 30 });
      const g = new THREE.Group();
      s.scene.add(g, new THREE.GridHelper(10, 10, 0x8d8d9c, 0x33333f));
      s3 = { s, g, THREE };
    }
    fill(scene, s3.s.el);
    surface();
  }
  function surface() {
    const { s, g, THREE } = s3;
    let fn;
    try { fn = compiler(expr, { variables: ['x', 'y'] }); fn({ x: 1.1, y: 0.7 }); err3.textContent = ''; } catch (e) { err3.textContent = `${e.message}.`; return; }
    s.vider(g);
    const n = 90;
    const geo = new THREE.PlaneGeometry(10, 10, n, n);
    const pos = geo.attributes.position;
    const c = new Float32Array(pos.count * 3);
    const zs = [];
    for (let i = 0; i < pos.count; i++) { let z; try { z = fn({ x: pos.getX(i), y: pos.getY(i) }); } catch { z = 0; } zs.push(Number.isFinite(z) ? Math.max(-4, Math.min(4, z)) : 0); pos.setZ(i, zs[i]); }
    const lo = Math.min(...zs);
    const hi = Math.max(...zs);
    const k = new THREE.Color();
    zs.forEach((z, i) => { const u = hi - lo < 1e-9 ? 0.5 : (z - lo) / (hi - lo); k.setHSL(0.64 - u * 0.52, 0.85, 0.5 + u * 0.1); c.set([k.r, k.g, k.b], i * 3); });
    geo.setAttribute('color', new THREE.BufferAttribute(c, 3));
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.45 }));
    const w = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0x000000, wireframe: true, transparent: true, opacity: 0.1 }));
    m.rotation.x = -Math.PI / 2;
    w.rotation.x = -Math.PI / 2;
    g.add(m, w);
    fill(lu, h('strong', {}, `z = ${expr}`), h('span', {}, `Entre ${nb(lo, 3)} et ${nb(hi, 3)} sur le carré affiché`));
  }
  const corps = h('div', { class: 'pile-v' });
  function panneau() {
    if (dim === 3) { const i = saisie({ value: expr, spellcheck: 'false', autocomplete: 'off', oninput: (e) => { expr = e.target.value; surface(); } }); fill(corps, champ('z =', i, { aide: 'Une fonction de x et de y' }), err3, bloc('Idées', puces(SURF.map(([n, e]) => [e, n]), expr, (v) => { expr = v; i.value = v; surface(); }, 'Surfaces'))); return; }
    const res = h('p', { class: 'lab-rendu ok' });
    const borne = (v, fn) => saisie({ value: String(v), inputmode: 'decimal', oninput: (e) => { const x = Number(e.target.value.replace(',', '.')); if (Number.isFinite(x)) { fn(x); calc(); t.redessine(); } } });
    const calc = () => { const v = integrale(); res.textContent = Number.isFinite(v) ? `Intégrale ≈ ${nb(v, 5)}` : 'Pas calculable ici.'; };
    const bb = h('div', { hidden: !aire }, h('div', { class: 'duo' }, champ('De', borne(b1, (x) => { b1 = x; })), champ('à', borne(b2, (x) => { b2 = x; }))), res);
    fill(corps, bloc('Les fonctions', eq), params, bloc('Sur la première courbe', bascule('Tangente sous le curseur', tangente, (v) => { tangente = v; }), bascule('Aire sous la courbe', aire, (v) => { aire = v; bb.hidden = !v; calc(); t.redessine(); }), bb), bloc('Idées', puces(IDEES.map((x, i) => [i, x[0]]), '', (i) => { D.splice(0, 8, ...IDEES[i][1]); P = { a: 1, b: 1, c: 0 }; fill(params); garder(); lignes(); }, 'Exemples')), h('div', { class: 'rang' }, btn('', () => zoomer(1.3, t.el.clientWidth / 2, t.el.clientHeight / 2), 'plus', 'sm'), btn('', () => zoomer(0.77, t.el.clientWidth / 2, t.el.clientHeight / 2), 'minus', 'sm'), btn('Recentrer', () => { vue = { x: 0, y: 0, e: 46 }; t.redessine(); }, 'reset', 'sm'), btn('Image', () => { const k = h('canvas', { width: t.el.width, height: t.el.height }); const x = k.getContext('2d'); x.fillStyle = '#0d0d14'; x.fillRect(0, 0, k.width, k.height); x.drawImage(t.el, 0, 0); k.toBlob((b) => { const u = URL.createObjectURL(b); h('a', { href: u, download: 'courbe.png' }).click(); setTimeout(() => URL.revokeObjectURL(u), 2000); toast('Image enregistrée.', 'ok'); }); }, 'download', 'sm')));
    const [zp, zm] = corps.querySelectorAll('.rang:last-child button');
    zp.setAttribute('aria-label', 'Zoomer');
    zm.setAttribute('aria-label', 'Dézoomer');
    lignes();
  }
  studio(zone, { scene, cls: 'nuit', legende: lu, barre: [choix([['2', 'Courbes'], ['3', 'Surfaces 3D']], '2', async (v) => { dim = Number(v); panneau(); if (dim === 3) { try { await ouvrir3D(); } catch (e) { toast(e.message, 'err'); } } else fill(scene, t.el); }, 'Mode')], panneau: [corps] });
  panneau();
}
