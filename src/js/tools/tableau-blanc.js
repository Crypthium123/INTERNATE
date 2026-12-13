import '../../css/outils.css';
import { h, icon, confirmer, telecharger, toast } from '../core/dom.js';
import { outil } from '../core/shell.js';
import { ouvrir } from '../core/store.js';

const { main, user } = await outil('tableau-blanc');
const store = await ouvrir('tableau', user, null);
// Chaque forme : { o: outil, c: couleur, e: épaisseur, p: [x,y,…] } ; coordonnées dans le monde, indépendantes de l'écran.
let formes = Array.isArray(store.data?.formes) ? store.data.formes : [];
let fond = store.data?.fond ?? 'seyes';
let vue = { x: 0, y: 0, z: 1 };
let passe = [];
let futur = [];
let o = 'stylo';
let coul = '#1b2257';
let ep = 3;

const OUTILS = [['stylo', 'pen', 'Stylo', 'p'], ['surligneur', 'hl', 'Surligneur', 's'], ['gomme', 'eraser', 'Gomme', 'e'], ['ligne', 'minus', 'Ligne', 'l'], ['fleche', 'arrow', 'Flèche', 'a'], ['rect', 'square', 'Rectangle', 'r'], ['ellipse', 'circle', 'Ellipse', 'o'], ['texte', 'type', 'Texte', 't'], ['main', 'hand', 'Se déplacer', 'h']];
const COULEURS = [['#1b2257', 'Noir'], ['#2742e0', 'Bleu'], ['#d02048', 'Rouge'], ['#0c8a5c', 'Vert'], ['#e8890c', 'Orange'], ['#8b3fd1', 'Violet']];
const FONDS = ['seyes', 'uni', 'points'];

const cv = h('canvas', { 'aria-label': 'Zone de dessin', tabindex: '0' });
const ctx = cv.getContext('2d');
const boutons = OUTILS.map(([id, ic, nom, k]) => h('button', { class: 'ico', type: 'button', 'aria-pressed': String(id === o), 'aria-label': nom, title: `${nom} (${k.toUpperCase()})`, onclick: () => choisir(id) }, icon(ic)));
const pastilles = COULEURS.map(([c, n]) => h('button', { class: 'couleur', type: 'button', style: `--c:${c}`, 'aria-pressed': String(c === coul), 'aria-label': n, title: n, onclick: () => { coul = c; pastilles.forEach((b, i) => b.setAttribute('aria-pressed', COULEURS[i][0] === c)); if (o === 'gomme' || o === 'main') choisir('stylo'); } }));
const bU = h('button', { class: 'ico', type: 'button', 'aria-label': 'Annuler', title: 'Annuler (Ctrl Z)', onclick: () => remonter(passe, futur) }, icon('undo'));
const bR = h('button', { class: 'ico', type: 'button', 'aria-label': 'Rétablir', title: 'Rétablir (Ctrl Y)', onclick: () => remonter(futur, passe) }, icon('redo'));
const tb = h('div', { class: 'tb' }, h('div', { class: 'tb-barre', role: 'toolbar', 'aria-label': 'Outils de dessin' }, boutons, h('i', { class: 'sep' }), pastilles, h('i', { class: 'sep' }), h('input', { type: 'range', min: 1, max: 16, value: ep, 'aria-label': 'Épaisseur', title: 'Épaisseur', oninput: (e) => { ep = Number(e.target.value); } }), h('span', { class: 'pousse' }), bU, bR,
  h('button', { class: 'ico', type: 'button', 'aria-label': 'Changer le fond', title: 'Changer le fond', onclick: () => { fond = FONDS[(FONDS.indexOf(fond) + 1) % FONDS.length]; garder(); dessiner(); } }, icon('grid')), h('button', { class: 'ico', type: 'button', 'aria-label': 'Recentrer', title: 'Recentrer', onclick: () => { vue = { x: 0, y: 0, z: 1 }; dessiner(); } }, icon('reset')),
  h('button', { class: 'ico', type: 'button', 'aria-label': 'Télécharger en image', title: 'Télécharger en image', onclick: exporter }, icon('download')), h('button', { class: 'ico danger', type: 'button', 'aria-label': 'Tout effacer', title: 'Tout effacer', onclick: async () => { if (!formes.length || !(await confirmer('Tout effacer ?', 'Le dessin sera effacé. Tu pourras encore annuler juste après.', { ok: 'Effacer', danger: true }))) return; avant(); formes = []; apres(); } }, icon('trash'))), cv);
main.querySelector('.entete').style.marginBottom = '16px';
main.append(tb);

function choisir(id) { o = id; boutons.forEach((b, i) => b.setAttribute('aria-pressed', OUTILS[i][0] === id)); cv.style.cursor = { main: 'grab', texte: 'text', gomme: 'cell' }[id] || 'crosshair'; }
// ── historique : les formes ne sont jamais modifiées sur place, on peut donc garder de simples copies du tableau ──
let depart = null;
const avant = () => { depart = formes; };
function garder() {
  const d = { formes, fond };
  if (JSON.stringify(d).length > 1.9e6) { toast('Ce dessin est très grand : il ne sera plus enregistré. Télécharge-le en image.', 'err'); return; }
  store.save(d);
}
function apres() { if (depart && depart !== formes) { passe.push(depart); if (passe.length > 100) passe.shift(); futur = []; } depart = null; garder(); majB(); dessiner(); }
function remonter(de, vers) { if (!de.length) return; vers.push(formes); formes = de.pop(); garder(); majB(); dessiner(); }
const majB = () => { bU.disabled = !passe.length; bR.disabled = !futur.length; };
majB();

// ── dessin ──
const POLICE = '"Instrument Sans Variable", sans-serif';
function tracer(g, f) {
  g.strokeStyle = g.fillStyle = f.c;
  g.lineWidth = f.e;
  g.lineCap = g.lineJoin = 'round';
  g.globalAlpha = 1;
  const p = f.p;
  if (f.o === 'texte') { g.font = `500 ${f.e}px ${POLICE}`; g.textBaseline = 'top'; f.t.split('\n').forEach((l, i) => g.fillText(l, p[0], p[1] + i * f.e * 1.25)); return; }
  g.beginPath();
  if (f.o === 'stylo' || f.o === 'surligneur') {
    if (f.o === 'surligneur') { g.globalAlpha = 0.35; g.lineWidth = f.e * 5; g.globalCompositeOperation = 'multiply'; }
    g.moveTo(p[0], p[1]);
    if (p.length === 2) g.lineTo(p[0] + 0.01, p[1]);
    for (let i = 2; i < p.length - 2; i += 2) g.quadraticCurveTo(p[i], p[i + 1], (p[i] + p[i + 2]) / 2, (p[i + 1] + p[i + 3]) / 2);
    if (p.length >= 4) g.lineTo(p.at(-2), p.at(-1));
  } else {
    const [x1, y1, x2, y2] = p;
    if (f.o === 'rect') g.rect(Math.min(x1, x2), Math.min(y1, y2), Math.abs(x2 - x1), Math.abs(y2 - y1));
    else if (f.o === 'ellipse') g.ellipse((x1 + x2) / 2, (y1 + y2) / 2, Math.abs(x2 - x1) / 2, Math.abs(y2 - y1) / 2, 0, 0, 7);
    else { g.moveTo(x1, y1); g.lineTo(x2, y2); if (f.o === 'fleche') { const a = Math.atan2(y2 - y1, x2 - x1); const t = 8 + f.e * 2.5; g.moveTo(x2 - t * Math.cos(a - 0.5), y2 - t * Math.sin(a - 0.5)); g.lineTo(x2, y2); g.lineTo(x2 - t * Math.cos(a + 0.5), y2 - t * Math.sin(a + 0.5)); } }
  }
  g.stroke();
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
}
function peindreFond(g, x0, y0, w, hh) {
  g.fillStyle = '#fdfdff';
  g.fillRect(x0, y0, w, hh);
  if (fond === 'uni') return;
  if (fond === 'points') { g.fillStyle = 'rgba(80,96,210,.3)'; for (let x = Math.floor(x0 / 24) * 24; x < x0 + w; x += 24) for (let y = Math.floor(y0 / 24) * 24; y < y0 + hh; y += 24) g.fillRect(x - 1, y - 1, 2, 2); return; }
  g.lineWidth = 1;
  for (let y = Math.floor(y0 / 8) * 8; y < y0 + hh; y += 8) { g.strokeStyle = y % 32 === 0 ? 'rgba(80,96,210,.22)' : 'rgba(80,96,210,.1)'; g.beginPath(); g.moveTo(x0, y); g.lineTo(x0 + w, y); g.stroke(); }
  g.strokeStyle = 'rgba(80,96,210,.22)';
  for (let x = Math.floor(x0 / 32) * 32; x < x0 + w; x += 32) { g.beginPath(); g.moveTo(x, y0); g.lineTo(x, y0 + hh); g.stroke(); }
}
let enCours = null;
let prevu = false;
function dessiner() {
  if (prevu) return;
  prevu = true;
  requestAnimationFrame(() => {
    prevu = false;
    const W = cv.clientWidth;
    const H = cv.clientHeight;
    const dpr = devicePixelRatio || 1;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    ctx.setTransform(dpr * vue.z, 0, 0, dpr * vue.z, -vue.x * dpr * vue.z, -vue.y * dpr * vue.z);
    peindreFond(ctx, vue.x, vue.y, W / vue.z, H / vue.z);
    for (const f of formes) tracer(ctx, f);
    if (enCours) tracer(ctx, enCours);
  });
}
function boite(f) {
  if (f.o === 'texte') { ctx.font = `500 ${f.e}px ${POLICE}`; const l = f.t.split('\n'); return [f.p[0], f.p[1], f.p[0] + Math.max(...l.map((x) => ctx.measureText(x).width)), f.p[1] + l.length * f.e * 1.25]; }
  let b = [Infinity, Infinity, -Infinity, -Infinity];
  for (let i = 0; i < f.p.length; i += 2) b = [Math.min(b[0], f.p[i]), Math.min(b[1], f.p[i + 1]), Math.max(b[2], f.p[i]), Math.max(b[3], f.p[i + 1])];
  const m = f.o === 'surligneur' ? f.e * 3 : f.e + (f.o === 'fleche' ? 12 : 0);
  return [b[0] - m, b[1] - m, b[2] + m, b[3] + m];
}
const dSeg = (x, y, x1, y1, x2, y2) => { const l = (x2 - x1) ** 2 + (y2 - y1) ** 2; const t = l ? Math.max(0, Math.min(1, ((x - x1) * (x2 - x1) + (y - y1) * (y2 - y1)) / l)) : 0; return Math.hypot(x - x1 - t * (x2 - x1), y - y1 - t * (y2 - y1)); };
function touche(f, x, y, r) {
  const b = boite(f);
  if (x < b[0] - r || x > b[2] + r || y < b[1] - r || y > b[3] + r) return false;
  if (f.o === 'texte') return true;
  const d = r + (f.o === 'surligneur' ? f.e * 2.5 : f.e / 2);
  const p = f.p;
  if (f.o === 'rect') { const [a, c, e, g] = p; return [[a, c, e, c], [e, c, e, g], [e, g, a, g], [a, g, a, c]].some((s) => dSeg(x, y, ...s) < d); }
  if (f.o === 'ellipse') { const [a, c, e, g] = p; const rx = Math.abs(e - a) / 2 || 1; const ry = Math.abs(g - c) / 2 || 1; return Math.abs(Math.hypot((x - (a + e) / 2) / rx, (y - (c + g) / 2) / ry) - 1) * Math.min(rx, ry) < d; }
  if (p.length === 2) return Math.hypot(x - p[0], y - p[1]) < d;
  for (let i = 0; i < p.length - 2; i += 2) if (dSeg(x, y, p[i], p[i + 1], p[i + 2], p[i + 3]) < d) return true;
  return false;
}

// ── souris, doigt, stylet ──
const doigts = new Map();
let geste = null;
const monde = (e) => [Math.round((e.offsetX / vue.z + vue.x) * 10) / 10, Math.round((e.offsetY / vue.z + vue.y) * 10) / 10];
function gommer(x, y) { const r = formes.filter((f) => !touche(f, x, y, 9 / vue.z)); if (r.length !== formes.length) { formes = r; dessiner(); } }
cv.addEventListener('pointerdown', (e) => {
  if (e.button === 2) return;
  valider?.();
  cv.setPointerCapture(e.pointerId);
  doigts.set(e.pointerId, [e.offsetX, e.offsetY]);
  if (doigts.size === 2) { if (enCours) { enCours = null; depart = null; } const [a, b] = [...doigts.values()]; geste = { t: 'pince', d: Math.hypot(a[0] - b[0], a[1] - b[1]), m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] }; dessiner(); return; }
  if (doigts.size > 1) return;
  if (o === 'main' || e.button === 1 || espace) { e.preventDefault(); geste = { t: 'main' }; return; }
  const [x, y] = monde(e);
  if (o === 'texte') { geste = null; doigts.delete(e.pointerId); e.preventDefault(); ecrire(x, y); return; }
  avant();
  if (o === 'gomme') { geste = { t: 'gomme' }; gommer(x, y); return; }
  geste = { t: 'trait' };
  enCours = { o, c: coul, e: ep, p: o === 'stylo' || o === 'surligneur' ? [x, y] : [x, y, x, y] };
  dessiner();
});
cv.addEventListener('pointermove', (e) => {
  const av = doigts.get(e.pointerId);
  if (!av) return;
  doigts.set(e.pointerId, [e.offsetX, e.offsetY]);
  if (geste?.t === 'pince' && doigts.size === 2) {
    const [a, b] = [...doigts.values()];
    const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
    const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    vue.x -= (m[0] - geste.m[0]) / vue.z;
    vue.y -= (m[1] - geste.m[1]) / vue.z;
    zoomer(d / geste.d, ...m);
    geste.d = d;
    geste.m = m;
  } else if (geste?.t === 'main') { vue.x -= (e.offsetX - av[0]) / vue.z; vue.y -= (e.offsetY - av[1]) / vue.z; dessiner(); } else if (geste?.t === 'gomme') gommer(...monde(e));
  else if (geste?.t === 'trait' && enCours) {
    if (enCours.o === 'stylo' || enCours.o === 'surligneur') {
      for (const ev of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) { const [x, y] = monde(ev); if (Math.hypot(x - enCours.p.at(-2), y - enCours.p.at(-1)) > 1.2 / vue.z) enCours.p.push(x, y); }
    } else {
      let [x, y] = monde(e);
      const [x1, y1] = enCours.p;
      if (e.shiftKey) { if (enCours.o === 'rect' || enCours.o === 'ellipse') { const c = Math.max(Math.abs(x - x1), Math.abs(y - y1)); x = x1 + Math.sign(x - x1) * c; y = y1 + Math.sign(y - y1) * c; } else { const a = Math.round(Math.atan2(y - y1, x - x1) / (Math.PI / 12)) * (Math.PI / 12); const l = Math.hypot(x - x1, y - y1); x = x1 + l * Math.cos(a); y = y1 + l * Math.sin(a); } }
      enCours.p = [x1, y1, x, y];
    }
    dessiner();
  }
});
function finir(e) {
  if (!doigts.delete(e.pointerId)) return;
  if (geste?.t === 'trait' && enCours) { const f = enCours; enCours = null; const libre = f.o === 'stylo' || f.o === 'surligneur'; if (libre || Math.hypot(f.p[2] - f.p[0], f.p[3] - f.p[1]) > 3) formes = [...formes, f]; apres(); } else if (geste?.t === 'gomme') apres();
  if (!doigts.size) geste = null;
}
cv.addEventListener('pointerup', finir);
cv.addEventListener('pointercancel', finir);
function zoomer(k, px, py) { const z = Math.min(6, Math.max(0.2, vue.z * k)); vue.x += px / vue.z - px / z; vue.y += py / vue.z - py / z; vue.z = z; dessiner(); }
cv.addEventListener('wheel', (e) => { e.preventDefault(); valider?.(); if (e.ctrlKey || e.metaKey) zoomer(e.deltaY < 0 ? 1.12 : 1 / 1.12, e.offsetX, e.offsetY); else { vue.x += (e.shiftKey ? e.deltaY : e.deltaX) / vue.z; vue.y += (e.shiftKey ? 0 : e.deltaY) / vue.z; dessiner(); } }, { passive: false });

// ── texte ──
let valider = null;
function ecrire(x, y) {
  const taille = 14 + ep * 3;
  const t = h('textarea', { class: 'tb-texte', rows: 1, 'aria-label': 'Texte', style: `left:${(x - vue.x) * vue.z - 8}px;top:${cv.offsetTop + (y - vue.y) * vue.z - 4}px;font-size:${taille * vue.z}px;color:${coul};font-weight:500` });
  tb.append(t);
  const ajuster = () => { t.style.height = 'auto'; t.style.height = `${t.scrollHeight}px`; t.style.width = '120px'; t.style.width = `${Math.min(t.scrollWidth + 14, cv.clientWidth - t.offsetLeft - 8)}px`; };
  t.oninput = ajuster;
  t.wrap = 'off';
  const couleur = coul;
  valider = () => { valider = null; const v = t.value.trimEnd(); t.remove(); if (v.trim()) { avant(); formes = [...formes, { o: 'texte', c: couleur, e: taille, p: [x, y], t: v }]; apres(); } };
  t.onblur = () => valider?.();
  t.onkeydown = (e) => { e.stopPropagation(); if (e.key === 'Escape') { t.value = ''; valider?.(); } else if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); valider?.(); } };
  setTimeout(() => t.focus());
}

// ── clavier ──
let espace = false;
addEventListener('keydown', (e) => {
  if (e.target.closest('input:not([type=range]),textarea,select,dialog')) return;
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); if (e.shiftKey) remonter(futur, passe); else remonter(passe, futur); } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') { e.preventDefault(); remonter(futur, passe); } else if (!e.ctrlKey && !e.metaKey && !e.altKey) {
    if (e.key === ' ' && e.target === cv) { e.preventDefault(); espace = true; cv.style.cursor = 'grab'; }
    const x = OUTILS.find((z) => z[3] === e.key.toLowerCase());
    if (x) choisir(x[0]);
  }
});
addEventListener('keyup', (e) => { if (e.key === ' ') { espace = false; choisir(o); } });

function exporter() {
  valider?.();
  if (!formes.length) { toast('Le tableau est vide.', 'err'); return; }
  const b = formes.map(boite).reduce((a, x) => [Math.min(a[0], x[0]), Math.min(a[1], x[1]), Math.max(a[2], x[2]), Math.max(a[3], x[3])]);
  const m = 40;
  const w = b[2] - b[0] + 2 * m;
  const hh = b[3] - b[1] + 2 * m;
  const k = Math.min(2, 8000 / Math.max(w, hh));
  const c = h('canvas');
  c.width = Math.ceil(w * k);
  c.height = Math.ceil(hh * k);
  const g = c.getContext('2d');
  g.setTransform(k, 0, 0, k, -(b[0] - m) * k, -(b[1] - m) * k);
  peindreFond(g, b[0] - m, b[1] - m, w, hh);
  for (const f of formes) tracer(g, f);
  c.toBlob((x) => { if (x) telecharger('tableau-internate.png', x); else toast('Impossible de créer l’image.', 'err'); }, 'image/png');
}
new ResizeObserver(dessiner).observe(cv);
document.fonts?.ready.then(dessiner);
