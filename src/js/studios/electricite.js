// Le labo d'électricité : poser des pièces sur une grille, le courant se calcule en direct.
import { studio, h, fill, btn, puces, bloc, toile, trait, ecrit, nb, curseur, boucle, chiffre, calme, fiche } from './socle.js';
import { resoudreCircuit } from '../logic/circuit.js';

const NOM = { fil: 'Fil', pile: 'Pile', lampe: 'Lampe', resistance: 'Résistance', inter: 'Interrupteur', del: 'DEL', ampere: 'Ampèremètre', volt: 'Voltmètre', gomme: 'Gomme' };
const L = 9;
const Hh = 6;
const p = (type, x, y, x2, y2, val) => ({ type, a: `${x},${y}`, b: `${x2},${y2}`, val, ...(type === 'inter' ? { ouvert: true } : {}) });
const fils = (...l) => { const o = []; for (let i = 0; i < l.length - 1; i++) { let [x, y] = l[i]; const [X, Y] = l[i + 1]; while (x !== X || y !== Y) { const nx = x + Math.sign(X - x); const ny = y + Math.sign(Y - y); o.push(p('fil', x, y, nx, ny)); x = nx; y = ny; } } return o; };
const MODELES = {
  Simple: () => [p('pile', 2, 4, 2, 3, 9), ...fils([2, 3], [2, 1], [4, 1]), p('inter', 4, 1, 5, 1), ...fils([5, 1], [6, 1], [6, 2]), p('lampe', 6, 2, 6, 3), ...fils([6, 3], [6, 5], [4, 5]), p('ampere', 4, 5, 3, 5), ...fils([3, 5], [2, 5], [2, 4])],
  'En série': () => [p('pile', 1, 4, 1, 3, 9), ...fils([1, 3], [1, 1], [2, 1]), p('lampe', 2, 1, 3, 1), ...fils([3, 1], [4, 1]), p('lampe', 4, 1, 5, 1), ...fils([5, 1], [6, 1]), p('lampe', 6, 1, 7, 1), ...fils([7, 1], [7, 5], [5, 5]), p('ampere', 5, 5, 4, 5), ...fils([4, 5], [1, 5], [1, 4])],
  'En dérivation': () => [p('pile', 1, 4, 1, 3, 9), ...fils([1, 3], [1, 1], [7, 1]), ...fils([7, 1], [7, 2]), p('lampe', 7, 2, 7, 3), ...fils([7, 3], [7, 5]), ...fils([3, 1], [3, 2]), p('lampe', 3, 2, 3, 3), p('inter', 3, 3, 3, 4), ...fils([3, 4], [3, 5]), ...fils([5, 1], [5, 2]), p('lampe', 5, 2, 5, 3), ...fils([5, 3], [5, 5]), ...fils([7, 5], [2, 5]), p('ampere', 2, 5, 1, 5), ...fils([1, 5], [1, 4])],
  'DEL protégée': () => [p('pile', 2, 4, 2, 3, 9), ...fils([2, 3], [2, 1], [3, 1]), p('resistance', 3, 1, 4, 1, 330), ...fils([4, 1], [6, 1], [6, 2]), p('del', 6, 2, 6, 3), ...fils([6, 3], [6, 5], [2, 5], [2, 4])],
};
export default function electricite(zone, ctx) {
  const mem = ctx.memoire('electricite', { l: null });
  let l = Array.isArray(mem.v.l) && mem.v.l.length ? mem.v.l : MODELES.Simple().map((x) => ({ ...x, ouvert: x.type === 'inter' ? false : undefined }));
  let outil = 'lampe';
  let sel = -1;
  let depart = null;
  let vise = null;
  let res = { l: [] };
  let t = 0;
  const hist = [];
  const garder = () => { mem.v.l = l.slice(0, 200); mem.ecrire(); };
  const calculer = () => { res = resoudreCircuit(l); };
  const G = { e: 60, x: 0, y: 0 };
  const xy = (s) => { const [a, b] = s.split(',').map(Number); return [G.x + a * G.e, G.y + b * G.e]; };
  const d = toile((x, W, H) => {
    G.e = Math.min((W - 40) / (L - 1), (H - 190) / (Hh - 1), 120);
    G.x = (W - G.e * (L - 1)) / 2;
    G.y = 86 + (H - 190 - G.e * (Hh - 1)) / 2;
    for (let a = 0; a < L; a++) for (let b = 0; b < Hh; b++) { x.fillStyle = 'rgba(255,255,255,.22)'; x.beginPath(); x.arc(G.x + a * G.e, G.y + b * G.e, 3, 0, 7); x.fill(); }
    if (depart && vise && depart !== vise) trait(x, '#ffd43b', 5, [xy(depart), xy(vise)], [4, 9]);
    l.forEach((c, k) => {
      const [x1, y1] = xy(c.a);
      const [x2, y2] = xy(c.b);
      const { i = 0 } = res.l[k] || {};
      const e = G.e / 60;
      x.save();
      x.translate((x1 + x2) / 2, (y1 + y2) / 2);
      x.rotate(Math.atan2(y2 - y1, x2 - x1));
      const D = G.e / 2;
      const li = (...q) => trait(x, '#c9c9d6', 4 * e, q);
      if (k === sel) { x.fillStyle = 'rgba(255,212,59,.2)'; x.beginPath(); x.roundRect(-D, -20 * e, D * 2, 40 * e, 14); x.fill(); }
      const bouts = (r) => { li([-D, 0], [-r, 0]); li([r, 0], [D, 0]); };
      if (c.type === 'fil') li([-D, 0], [D, 0]);
      else if (c.type === 'pile') { bouts(6 * e); trait(x, '#ffd43b', 4 * e, [[6 * e, -20 * e], [6 * e, 20 * e]]); trait(x, '#ffd43b', 9 * e, [[-6 * e, -9 * e], [-6 * e, 9 * e]]); x.font = `700 ${14 * e}px sans-serif`; ecrit(x, '#ffd43b', '+', 16 * e, -10 * e, 'center'); } else if (c.type === 'lampe') {
        bouts(15 * e);
        const f = Math.min(1, (i * i * 10) / 6);
        if (f > 0.01) { const g = x.createRadialGradient(0, 0, 0, 0, 0, 70 * e); g.addColorStop(0, `rgba(255,220,90,${0.75 * f})`); g.addColorStop(1, 'rgba(255,220,90,0)'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 70 * e, 0, 7); x.fill(); }
        x.fillStyle = `rgba(255,${200 + 40 * f},${80 + 60 * f},${0.1 + f * 0.9})`; x.beginPath(); x.arc(0, 0, 15 * e, 0, 7); x.fill(); x.lineWidth = 3 * e; x.strokeStyle = '#f7f7f5'; x.stroke();
        const q = 10.6 * e; trait(x, f > 0.4 ? '#141417' : '#f7f7f5', 2 * e, [[-q, -q], [q, q]]); trait(x, f > 0.4 ? '#141417' : '#f7f7f5', 2 * e, [[-q, q], [q, -q]]);
      } else if (c.type === 'resistance') { bouts(18 * e); x.fillStyle = '#ff9646'; x.beginPath(); x.roundRect(-18 * e, -9 * e, 36 * e, 18 * e, 5 * e); x.fill(); x.font = `700 ${11 * e}px sans-serif`; ecrit(x, '#141417', `${c.val || 100} Ω`, 0, 4 * e, 'center'); } else if (c.type === 'inter') { bouts(16 * e); trait(x, '#4fd6c0', 5 * e, c.ouvert ? [[-16 * e, 0], [12 * e, -18 * e]] : [[-16 * e, 0], [16 * e, 0]]); x.fillStyle = '#4fd6c0'; for (const s of [-16, 16]) { x.beginPath(); x.arc(s * e, 0, 5 * e, 0, 7); x.fill(); } } else if (c.type === 'del') {
        bouts(11 * e);
        const on = i > 0.001;
        if (on) { const g = x.createRadialGradient(0, 0, 0, 0, 0, 46 * e); g.addColorStop(0, 'rgba(255,80,70,.85)'); g.addColorStop(1, 'rgba(255,80,70,0)'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 46 * e, 0, 7); x.fill(); }
        x.fillStyle = on ? '#ff6b5e' : '#7a3a36'; x.beginPath(); x.moveTo(-11 * e, -13 * e); x.lineTo(11 * e, 0); x.lineTo(-11 * e, 13 * e); x.fill(); trait(x, '#f7f7f5', 3 * e, [[11 * e, -13 * e], [11 * e, 13 * e]]);
      } else { bouts(16 * e); x.fillStyle = c.type === 'ampere' ? '#3ecf7f' : '#6d8dff'; x.beginPath(); x.arc(0, 0, 16 * e, 0, 7); x.fill(); x.rotate(-Math.atan2(y2 - y1, x2 - x1)); x.font = `800 ${17 * e}px sans-serif`; ecrit(x, '#141417', c.type === 'ampere' ? 'A' : 'V', 0, 6 * e, 'center'); }
      x.restore();
      // les électrons, plus vite quand le courant est fort
      if (Math.abs(i) > 0.0008 && !res.court) { const v = Math.sign(i) * Math.min(1.6, 0.25 + Math.abs(i) * 1.6); for (let n = 0; n < 2; n++) { const f = ((((t * v + n / 2) % 1) + 1) % 1); x.fillStyle = '#7fd0ff'; x.beginPath(); x.arc(x1 + (x2 - x1) * f, y1 + (y2 - y1) * f, 4 * e, 0, 7); x.fill(); } }
      if (c.type === 'ampere' || c.type === 'volt') { x.font = `800 ${15 * e}px sans-serif`; ecrit(x, '#fff', c.type === 'ampere' ? mesure(Math.abs(i), 'A') : mesure(Math.abs(res.l[k]?.u || 0), 'V'), (x1 + x2) / 2, (y1 + y2) / 2 - 24 * e, 'center'); }
    });
    if (vise) { const [a, b] = xy(vise); x.strokeStyle = '#ffd43b'; x.lineWidth = 3; x.beginPath(); x.arc(a, b, 11, 0, 7); x.stroke(); }
  }, { hauteur: 560, label: 'Plan de travail du circuit' });
  const mesure = (v, u) => (v < 1 && v > 0 ? `${nb(v * 1000, 3)} m${u}` : `${nb(v, 3)} ${u}`);
  d.el.classList.add('st-2d');
  d.el.style.touchAction = 'none';
  const proche = (e) => { const a = Math.round((e.offsetX - G.x) / G.e); const b = Math.round((e.offsetY - G.y) / G.e); return a >= 0 && b >= 0 && a < L && b < Hh ? `${a},${b}` : null; };
  const piece = (e) => { let m = -1; let dm = G.e * 0.28; l.forEach((c, k) => { const [x1, y1] = xy(c.a); const [x2, y2] = xy(c.b); const q = Math.hypot(e.offsetX - (x1 + x2) / 2, e.offsetY - (y1 + y2) / 2); if (q < dm) { dm = q; m = k; } }); return m; };
  const noter = () => { hist.push(JSON.stringify(l)); if (hist.length > 40) hist.shift(); };
  const fini = () => { garder(); calculer(); panneau(); d.redessine(); };
  function poser(a, b) {
    const [ax, ay] = a.split(',').map(Number);
    const [bx, by] = b.split(',').map(Number);
    if (ax !== bx && ay !== by) return false;
    noter();
    const pas = outil === 'fil' ? fils([ax, ay], [bx, by]) : [...fils([ax, ay], [bx, by])];
    const milieu = Math.floor(pas.length / 2);
    pas.forEach((s, i) => { const type = outil !== 'fil' && i === milieu ? outil : 'fil'; l = l.filter((c) => !((c.a === s.a && c.b === s.b) || (c.a === s.b && c.b === s.a))); l.push({ ...s, type, val: { pile: 9, resistance: 100 }[type], ouvert: type === 'inter' ? false : undefined }); });
    sel = l.findLastIndex((c) => c.type === outil);
    return true;
  }
  d.el.addEventListener('pointerdown', (e) => { d.el.setPointerCapture(e.pointerId); depart = proche(e); vise = depart; });
  d.el.addEventListener('pointermove', (e) => { vise = proche(e); if (depart && vise) { const [a, b] = depart.split(',').map(Number); const [x, y] = vise.split(',').map(Number); vise = Math.abs(x - a) >= Math.abs(y - b) ? `${x},${b}` : `${a},${y}`; } d.redessine(); });
  d.el.addEventListener('pointerup', (e) => {
    if (depart && vise && depart !== vise && outil !== 'gomme') { poser(depart, vise); } else {
      const k = piece(e);
      if (k >= 0) { if (outil === 'gomme') { noter(); l.splice(k, 1); sel = -1; } else if (l[k].type === 'inter' && sel === k) { noter(); l[k].ouvert = !l[k].ouvert; } else { sel = k; if (l[k].type === 'inter') l[k].ouvert = !l[k].ouvert; } } else sel = -1;
    }
    depart = null;
    vise = null;
    fini();
  });
  d.el.addEventListener('pointercancel', () => { depart = null; vise = null; });
  d.el.addEventListener('pointerleave', () => { if (!depart) { vise = null; d.redessine(); } });
  const corps = h('div', { class: 'pile-v' });
  const legende = h('div', { 'aria-live': 'polite' });
  function panneau() {
    const c = l[sel];
    const r = res.l[sel];
    const lampes = l.map((x, k) => (x.type === 'lampe' && Math.abs(res.l[k]?.i || 0) > 0.05 ? 1 : 0)).reduce((a, b) => a + b, 0);
    const gen = l.findIndex((x) => x.type === 'pile');
    fill(legende, res.court ? [h('strong', {}, 'Court-circuit !'), h('span', {}, 'Un fil relie directement les deux bornes de la pile. En vrai, ça chauffe et c’est dangereux.')] : [h('strong', {}, gen < 0 ? 'Pose une pile' : Math.abs(res.l[gen].i) < 0.0005 ? 'Le courant ne passe pas' : 'Le courant passe'), h('span', {}, gen < 0 ? 'Choisis une pièce, puis glisse d’un point à un autre' : Math.abs(res.l[gen].i) < 0.0005 ? 'Le circuit doit former une boucle fermée' : lampes ? `${lampes} lampe${lampes > 1 ? 's' : ''} allumée${lampes > 1 ? 's' : ''}` : 'Touche un interrupteur pour le basculer')]);
    fill(corps, bloc('Pose une pièce', puces(Object.entries(NOM), outil, (v) => { outil = v; }, 'Pièce'), h('p', { class: 'discret petit' }, 'Glisse d’un point à un autre. Touche une pièce pour la régler.')),
      c ? bloc(NOM[c.type] || c.type, fiche({ Tension: mesure(Math.abs(r?.u || 0), 'V'), Intensité: mesure(Math.abs(r?.i || 0), 'A'), Puissance: c.type === 'lampe' || c.type === 'resistance' ? mesure(Math.abs((r?.u || 0) * (r?.i || 0)), 'W') : '' }),
        c.type === 'pile' ? curseur('Tension', { min: 1, max: 24, val: c.val || 9, unite: 'V' }, (v) => { c.val = v; calculer(); garder(); }) : null,
        c.type === 'resistance' ? curseur('Résistance', { min: 10, max: 1000, pas: 10, val: c.val || 100, unite: 'Ω' }, (v) => { c.val = v; calculer(); garder(); d.redessine(); }) : null,
        h('div', { class: 'rang' }, c.type === 'inter' ? btn(c.ouvert ? 'Fermer' : 'Ouvrir', () => { c.ouvert = !c.ouvert; fini(); }, 'zap', 'sm') : null, c.type === 'pile' || c.type === 'del' ? btn('Retourner', () => { [c.a, c.b] = [c.b, c.a]; fini(); }, 'swap', 'sm') : null, btn('Retirer', () => { noter(); l.splice(sel, 1); sel = -1; fini(); }, 'trash', 'sm'))) : null,
      bloc('Modèles', puces(Object.keys(MODELES).map((m) => [m, m]), '', (m) => { noter(); l = MODELES[m]().map((x) => (x.type === 'inter' ? { ...x, ouvert: false } : x)); sel = -1; fini(); }, 'Modèles')),
      h('div', { class: 'rang' }, btn('Annuler', () => { if (hist.length) { l = JSON.parse(hist.pop()); sel = -1; fini(); } }, 'undo', 'sm'), btn('Tout vider', () => { noter(); l = []; sel = -1; fini(); }, 'trash', 'sm')));
  }
  boucle(d.el, (dt) => { if (calme) return; t += dt; d.redessine(); });
  studio(zone, { scene: d.el, legende, panneau: [corps] });
  fini();
}
