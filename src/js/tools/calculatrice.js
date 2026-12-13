import '../../css/outils.css';
import { h, fill, icon, choix, copier } from '../core/dom.js';
import { outil } from '../core/shell.js';
import { calculer, compiler, formater } from '../logic/calcul.js';

const { main } = await outil('calculatrice');
const mem = (k, d) => { try { return JSON.parse(localStorage.getItem(`internate:calc:${k}`)) ?? d; } catch { return d; } };
const garder = (k, v) => { try { localStorage.setItem(`internate:calc:${k}`, JSON.stringify(v)); } catch { /* plein */ } };
let degres = mem('deg', false);
let hist = mem('hist', []);
let ans = hist[0]?.v ?? 0;
let valide = false; // l'écran montre un résultat : le prochain chiffre recommence à zéro

const ecran = h('input', { type: 'text', inputmode: 'none', 'aria-label': 'Calcul', autocomplete: 'off', spellcheck: 'false', placeholder: '0' });
if (matchMedia('(hover: hover)').matches) ecran.removeAttribute('inputmode');
const res = h('output', { 'aria-live': 'polite' });

function apercu() {
  res.className = 'prev';
  if (!ecran.value.trim()) { res.textContent = ''; return; }
  try { res.textContent = `= ${formater(calculer(ecran.value, { degres, ans }))}`; } catch { res.textContent = ''; }
}
function egal() {
  const e = ecran.value.trim();
  if (!e) return;
  try {
    const v = calculer(e, { degres, ans });
    ans = v;
    res.className = '';
    res.textContent = formater(v);
    hist = [{ e, v }, ...hist.filter((x, i) => i || x.e !== e)].slice(0, 50);
    garder('hist', hist);
    valide = true;
    rendreHist();
  } catch (err) { res.className = 'err'; res.textContent = err.message; }
}
function inserer(t) {
  if (valide) { valide = false; if (/^[+\-×÷^!%²]/.test(t)) ecran.value = 'Ans'; else ecran.value = ''; ecran.selectionStart = ecran.value.length; }
  const a = ecran.selectionStart ?? ecran.value.length;
  const b = ecran.selectionEnd ?? a;
  ecran.setRangeText(t, a, b, 'end');
  ecran.scrollLeft = 1e6;
  apercu();
}
function effacer() {
  valide = false;
  const a = ecran.selectionStart;
  const b = ecran.selectionEnd;
  if (a !== b) ecran.setRangeText('', a, b, 'end');
  else if (a > 0) { const f = /(?:arc)?(?:sin|cos|tan)\(|ln\(|log\(|√\(|Ans$|\S|\s/; const g = new RegExp(`(?:${f.source.replace('Ans$', 'Ans')})$`).exec(ecran.value.slice(0, a)); ecran.setRangeText('', a - (g?.[0].length || 1), a, 'end'); }
  apercu();
}
const raz = () => { valide = false; ecran.value = ''; apercu(); };
ecran.addEventListener('input', () => { valide = false; apercu(); });
ecran.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === '=') { e.preventDefault(); egal(); } else if (e.key === 'Escape' && ecran.value) { e.preventDefault(); e.stopPropagation(); raz(); } else if (valide && e.key.length === 1 && !e.ctrlKey && !e.metaKey) { e.preventDefault(); inserer({ '*': '×', '/': '÷' }[e.key] || e.key); } else if (valide && e.key === 'Backspace') { valide = false; apercu(); }
});

const T = [['sin', 'sin(', 'fn'], ['cos', 'cos(', 'fn'], ['tan', 'tan(', 'fn'], ['ln', 'ln(', 'fn'], ['log', 'log(', 'fn'],
  ['arcsin', 'arcsin(', 'fn'], ['arccos', 'arccos(', 'fn'], ['arctan', 'arctan(', 'fn'], ['π', 'π', 'fn'], ['e', 'e', 'fn'],
  ['x²', '²', 'fn'], ['xʸ', '^', 'fn'], ['√', '√(', 'fn'], ['n!', '!', 'fn'], ['%', '%', 'fn'],
  ['7', '7', 'chiffre'], ['8', '8', 'chiffre'], ['9', '9', 'chiffre'], ['back', effacer, ''], ['C', raz, 'raz'],
  ['4', '4', 'chiffre'], ['5', '5', 'chiffre'], ['6', '6', 'chiffre'], ['×', '×', 'op'], ['÷', '÷', 'op'],
  ['1', '1', 'chiffre'], ['2', '2', 'chiffre'], ['3', '3', 'chiffre'], ['+', '+', 'op'], ['−', '-', 'op'],
  ['0', '0', 'chiffre'], [',', ',', 'chiffre'], ['(', '(', 'chiffre'], [')', ')', 'chiffre'], ['=', egal, 'eg']];
const LABEL = { back: 'Effacer', C: 'Tout effacer', 'x²': 'au carré', 'xʸ': 'puissance', '√': 'racine carrée', 'n!': 'factorielle', '×': 'multiplier', '÷': 'diviser', '+': 'plus', '−': 'moins', '=': 'égal' };
const clavier = h('div', { class: 'touches' }, T.map(([t, v, c]) => h('button', { type: 'button', class: c, 'aria-label': LABEL[t], onpointerdown: (e) => e.preventDefault(), onclick: () => (typeof v === 'function' ? v() : inserer(v)) }, t === 'back' ? icon('back') : t)));

const zoneHist = h('div', { class: 'calc-hist' });
function rendreHist() {
  fill(zoneHist, hist.length ? hist.map((x) => h('button', { type: 'button', title: 'Reprendre ce calcul', onclick: () => { ecran.value = x.e; valide = false; apercu(); ecran.focus(); } }, h('span', {}, x.e), `= ${formater(x.v)}`)) : h('p', { class: 'discret', style: 'padding:12px 0' }, 'Tes calculs apparaîtront ici.'));
  razHist.hidden = !hist.length;
}
const razHist = h('button', { class: 'btn nu sm', type: 'button', onclick: () => { hist = []; garder('hist', hist); rendreHist(); } }, 'Effacer');

main.append(h('div', { class: 'deux' },
  h('section', { class: 'carte' }, h('div', { class: 'rang' }, choix([['rad', 'Radians'], ['deg', 'Degrés']], degres ? 'deg' : 'rad', (v) => { degres = v === 'deg'; garder('deg', degres); if (!valide) apercu(); }, 'Unité d’angle'), h('button', { class: 'ico pousse', type: 'button', 'aria-label': 'Copier le résultat', onclick: () => { const t = res.textContent.replace(/^= /, ''); if (t && res.className !== 'err') copier(t, 'Résultat copié'); } }, icon('copy'))), h('div', { class: 'calc-ecran' }, ecran, res), clavier),
  h('div', { class: 'pile-v' }, h('section', { class: 'carte', id: 'courbes' }), h('section', { class: 'carte' }, h('div', { class: 'section-tete', style: 'margin:0' }, h('h2', { class: 'carte-titre' }, 'Historique'), razHist), zoneHist))));
rendreHist();
if (matchMedia('(hover: hover)').matches) ecran.focus({ preventScroll: true });

// ═══ Courbes ═══
const COULEURS = ['#4a5ff0', '#e5486b', '#12a06d'];
let fs = mem('courbes', ['x^2-2', '', '']);
let vue = { x: 0, y: 0, e: 40 }; // centre et pixels par unité
const cv = h('canvas', { class: 'courbe', role: 'img', 'aria-label': 'Tracé des courbes. Glisser pour se déplacer, molette pour zoomer.', tabindex: '0' });
const ctx = cv.getContext('2d');
const lecture = h('p', { class: 'discret petit num', style: 'min-height:1.5em;margin-top:8px' }, 'Glisse pour te déplacer, molette ou pincement pour zoomer. Angles en radians.');
const champs = fs.map((f, i) => h('label', { class: 'fonction' }, h('i', { style: `background:${COULEURS[i]}` }), h('span', { class: 'num' }, `${'fgh'[i]}(x) =`), h('input', { class: 'saisie', value: f, placeholder: ['x^2 - 2', 'sin(x)', '2x + 1'][i], autocomplete: 'off', spellcheck: 'false', 'aria-label': `Fonction ${'fgh'[i]}`, oninput: (e) => { fs[i] = e.target.value; garder('courbes', fs); preparer(); dessiner(); } })));
let fns = [];
function preparer() { fns = fs.map((s, i) => { champs[i].lastChild.removeAttribute('aria-invalid'); if (!s.trim()) return null; try { const f = compiler(s.replace(/^\s*(?:[fgh]\(x\)|y)\s*=/, ''), { variables: ['x'] }); f({ x: 1 }); return f; } catch { champs[i].lastChild.setAttribute('aria-invalid', 'true'); return null; } }); }
const pas = () => { const b = 70 / vue.e; const p = 10 ** Math.floor(Math.log10(b)); return [1, 2, 5, 10].map((k) => k * p).find((x) => x >= b); };
let souris = null;
function dessiner() {
  const W = cv.clientWidth;
  const H = cv.clientHeight;
  if (!W) return;
  preparer();
  const dpr = devicePixelRatio || 1;
  if (cv.width !== Math.round(W * dpr)) cv.width = Math.round(W * dpr);
  if (cv.height !== Math.round(H * dpr)) cv.height = Math.round(H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const st = getComputedStyle(document.documentElement);
  const coul = (n) => st.getPropertyValue(n).trim();
  ctx.clearRect(0, 0, W, H);
  const X = (x) => W / 2 + (x - vue.x) * vue.e;
  const Y = (y) => H / 2 - (y - vue.y) * vue.e;
  const p = pas();
  ctx.font = '12px "Instrument Sans Variable", sans-serif';
  ctx.lineWidth = 1;
  ctx.strokeStyle = coul('--carreau2');
  ctx.fillStyle = coul('--encre3');
  const aff = (v) => Number(v.toPrecision(6)).toLocaleString('fr-FR', { maximumFractionDigits: 8 });
  const y0 = Math.min(H - 6, Math.max(14, Y(0) + 15));
  for (let x = Math.ceil((vue.x - W / 2 / vue.e) / p) * p; x < vue.x + W / 2 / vue.e; x += p) { ctx.beginPath(); ctx.moveTo(X(x), 0); ctx.lineTo(X(x), H); ctx.stroke(); if (Math.abs(x) > p / 2) { ctx.textAlign = 'center'; ctx.fillText(aff(x), X(x), y0); } }
  for (let y = Math.ceil((vue.y - H / 2 / vue.e) / p) * p; y < vue.y + H / 2 / vue.e; y += p) { ctx.beginPath(); ctx.moveTo(0, Y(y)); ctx.lineTo(W, Y(y)); ctx.stroke(); if (Math.abs(y) > p / 2) { const g = X(0) < 44; ctx.textAlign = g ? 'left' : 'right'; ctx.fillText(aff(y), g ? Math.max(5, X(0) + 5) : Math.min(W - 5, X(0) - 6), Y(y) + 4); } }
  ctx.strokeStyle = coul('--encre3');
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, Y(0)); ctx.lineTo(W, Y(0)); ctx.moveTo(X(0), 0); ctx.lineTo(X(0), H);
  ctx.stroke();
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, W, H);
  ctx.clip();
  fns.forEach((f, i) => {
    if (!f) return;
    ctx.strokeStyle = COULEURS[i];
    ctx.lineWidth = 2.5;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    let prec = null;
    for (let px = 0; px <= W; px += 0.5) {
      let y;
      try { y = f({ x: vue.x + (px - W / 2) / vue.e }); } catch { y = NaN; }
      const py = Number.isFinite(y) ? Math.max(-4e4, Math.min(4e4, Y(y))) : null;
      if (py === null) prec = null;
      else { if (prec === null || (Math.abs(py - prec) > H * 1.2 && Math.sign(py - H / 2) !== Math.sign(prec - H / 2))) ctx.moveTo(px, py); else ctx.lineTo(px, py); prec = py; } // saut brutal : asymptote
    }
    ctx.stroke();
  });
  if (souris) {
    const x = vue.x + (souris - W / 2) / vue.e;
    const l = [`x = ${aff(x)}`];
    fns.forEach((f, i) => { if (!f) return; let y; try { y = f({ x }); } catch { return; } if (!Number.isFinite(y)) return; l.push(`${'fgh'[i]}(x) = ${aff(y)}`); ctx.fillStyle = COULEURS[i]; ctx.beginPath(); ctx.arc(souris, Y(y), 5, 0, 7); ctx.fill(); });
    lecture.textContent = l.join('   ');
  }
  ctx.restore();
}
const doigts = new Map();
let pince = 0;
const zoomer = (k, px, py) => { const W = cv.clientWidth; const H = cv.clientHeight; const e2 = Math.min(1e5, Math.max(1e-3, vue.e * k)); vue.x += (px - W / 2) * (1 / vue.e - 1 / e2); vue.y -= (py - H / 2) * (1 / vue.e - 1 / e2); vue.e = e2; dessiner(); };
cv.onpointerdown = (e) => { cv.setPointerCapture(e.pointerId); doigts.set(e.pointerId, [e.offsetX, e.offsetY]); pince = 0; };
cv.onpointermove = (e) => {
  const av = doigts.get(e.pointerId);
  if (av) {
    doigts.set(e.pointerId, [e.offsetX, e.offsetY]);
    if (doigts.size === 1) { vue.x -= (e.offsetX - av[0]) / vue.e; vue.y += (e.offsetY - av[1]) / vue.e; } else {
      const [a, b] = [...doigts.values()];
      const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (pince) zoomer(d / pince, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
      pince = d;
    }
  }
  souris = e.offsetX;
  dessiner();
};
cv.onpointerup = cv.onpointercancel = (e) => { doigts.delete(e.pointerId); pince = 0; };
cv.onpointerleave = () => { souris = null; dessiner(); };
cv.addEventListener('wheel', (e) => { e.preventDefault(); zoomer(e.deltaY < 0 ? 1.15 : 1 / 1.15, e.offsetX, e.offsetY); }, { passive: false });
cv.onkeydown = (e) => { const d = 40 / vue.e; const k = { ArrowLeft: [-d, 0], ArrowRight: [d, 0], ArrowUp: [0, d], ArrowDown: [0, -d] }[e.key]; if (k) { e.preventDefault(); vue.x += k[0]; vue.y += k[1]; dessiner(); } else if (e.key === '+' || e.key === '-') zoomer(e.key === '+' ? 1.2 : 1 / 1.2, cv.clientWidth / 2, cv.clientHeight / 2); };
const milieu = (k) => zoomer(k, cv.clientWidth / 2, cv.clientHeight / 2);
document.getElementById('courbes').append(h('div', { class: 'section-tete', style: 'margin:0 0 12px;align-items:center' }, h('h2', { class: 'carte-titre' }, 'Courbes'), h('div', { class: 'rang', style: 'gap:2px' }, h('button', { class: 'ico', type: 'button', 'aria-label': 'Dézoomer', onclick: () => milieu(1 / 1.4) }, icon('minus')), h('button', { class: 'ico', type: 'button', 'aria-label': 'Zoomer', onclick: () => milieu(1.4) }, icon('plus')), h('button', { class: 'ico', type: 'button', 'aria-label': 'Recentrer', onclick: () => { vue = { x: 0, y: 0, e: 40 }; dessiner(); } }, icon('reset')))),
  cv, lecture, h('div', { class: 'form', style: 'gap:8px;margin-top:8px' }, champs));
new ResizeObserver(dessiner).observe(cv);
addEventListener('theme', dessiner);
