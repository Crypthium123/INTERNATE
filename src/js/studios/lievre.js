// La piste : un lièvre virtuel court à ton allure, sur un vrai tour de 400 mètres.
import { studio, h, fill, icon, btn, curseur, puces, bloc, toile, point, ecrit, boucle, fiche, bip, nb } from './socle.js';

const DIST = [400, 800, 1500, 3000, 5000, 10000];
const REC = { 400: [43.03, 47.6], 800: [100.91, 113.28], 1500: [206, 228.68], 3000: [437.55, 486.11], 5000: [755.36, 833.95], 10000: [1571, 1734.14] };
const t2 = (s) => { const m = Math.floor(s / 60); const r = s % 60; return s >= 3600 ? `${Math.floor(s / 3600)} h ${String(m % 60).padStart(2, '0')}` : m ? `${m} min ${String(Math.floor(r)).padStart(2, '0')} s` : `${r.toFixed(1).replace('.', ',')} s`; };
export default function lievre(zone, ctx) {
  const mem = ctx.memoire('lievre', { d: 1500, v: 13, vma: 15 });
  const M = mem.v;
  let d = 0;
  let t = 0;
  let va = false;
  let bips = true;
  let acc = 1;
  let der = 0;
  const fini = () => d >= M.d;
  const cv = toile((x, W, H) => {
    const bas = 120; const haut = 60;
    const k = Math.min((W - 60) / 178, (H - bas - haut) / 93);
    const cx = W / 2; const cy = haut + (H - bas - haut) / 2;
    const L = 84.39 * k; const R = 36.5 * k;
    const couloir = (r) => { x.beginPath(); x.moveTo(cx - L / 2, cy + r); x.lineTo(cx + L / 2, cy + r); x.arc(cx + L / 2, cy, r, Math.PI / 2, -Math.PI / 2, true); x.lineTo(cx - L / 2, cy - r); x.arc(cx - L / 2, cy, r, -Math.PI / 2, Math.PI / 2, true); x.closePath(); };
    couloir(R + 9.8 * k); x.fillStyle = '#d4533a'; x.fill();
    couloir(R); x.fillStyle = '#2c8f4e'; x.fill();
    for (let i = 0; i < 8; i++) { couloir(R + i * 1.22 * k); x.strokeStyle = 'rgba(255,255,255,.65)'; x.lineWidth = 1.2; x.stroke(); }
    for (let i = 0; i < 12; i += 2) { x.fillStyle = 'rgba(255,255,255,.07)'; x.fillRect(cx - L / 2 + (i * L) / 12, cy - R, L / 12, R * 2); }
    const pos = (m, r = R + 0.6 * k) => { const droit = 84.39; const vir = Math.PI * 36.5; let q = ((m % 400) + 400) % 400; q *= (2 * droit + 2 * vir) / 400; if (q < vir) { const a = Math.PI / 2 - (q / vir) * Math.PI; return [cx + L / 2 + Math.cos(a) * r, cy + Math.sin(a) * r]; } q -= vir; if (q < droit) return [cx + L / 2 - q * k, cy - r]; q -= droit; if (q < vir) { const a = -Math.PI / 2 - (q / vir) * Math.PI; return [cx - L / 2 + Math.cos(a) * r, cy + Math.sin(a) * r]; } q -= vir; return [cx - L / 2 + q * k, cy + r]; };
    const [ax, ay] = pos(0, R); x.fillStyle = '#fff'; x.fillRect(ax - 2, ay, 4, 9.8 * k);
    x.font = '800 13px "Figtree Variable", sans-serif';
    for (const m of [100, 200, 300]) { const [a, b] = pos(m, R - 14); ecrit(x, 'rgba(255,255,255,.85)', `${m} m`, a, b + 4, 'center'); }
    x.textAlign = 'center'; x.font = `900 ${Math.max(30, R * 0.62)}px "Gabarito Variable", sans-serif`; ecrit(x, '#fff', t2(t), cx, cy + 4, 'center');
    x.font = '700 17px "Figtree Variable", sans-serif'; ecrit(x, '#e6ffe9', `${Math.floor(Math.min(d, M.d)).toLocaleString('fr-FR')} m sur ${M.d.toLocaleString('fr-FR')}`, cx, cy + Math.max(34, R * 0.3), 'center');
    const coureurs = [[(REC[M.d][1] ? (t / REC[M.d][1]) * M.d : 0), '#ff84c0', 3], [(t / REC[M.d][0]) * M.d, '#6d8dff', 2], [d, '#ffd43b', 0]];
    for (const [m, c, l] of coureurs) { const [a, b] = pos(Math.min(m, M.d), R + (0.6 + l * 1.22) * k); point(x, 'rgba(0,0,0,.35)', a + 2, b + 4, 9); point(x, c, a, b, l ? 8 : 12); if (!l) point(x, '#141417', a, b, 4); }
  }, { hauteur: 560, label: 'Piste d’athlétisme' });
  cv.el.classList.add('st-2d');
  const legende = h('div', {});
  const det = h('div', {});
  const dire = () => {
    const v = M.v / 3.6;
    fill(legende, h('strong', {}, fini() ? `Arrivée en ${t2(M.d / v)}` : `${t2(1000 / v)} au kilomètre`), h('span', {}, 'Jaune : toi. Bleu et rose : le rythme des records du monde.'));
    fill(det, fiche({ [`Temps visé sur ${M.d} m`]: t2(M.d / v), 'Au tour (400 m)': t2(400 / v), 'Aux 200 m': t2(200 / v), 'Aux 100 m': t2(100 / v), 'De ta VMA': `${nb((M.v / M.vma) * 100, 3)} %` }));
  };
  const bp = btn('Partir', () => { if (fini()) raz(); va = !va; fill(bp, icon(va ? 'pause' : 'play'), va ? 'Pause' : 'Partir'); if (va && bips) bip(880, 0.4); }, 'play', 'plein lg');
  function raz() { d = 0; t = 0; der = 0; va = false; fill(bp, icon('play'), 'Partir'); cv.redessine(); dire(); }
  boucle(cv.el, (dt) => {
    if (!va) return;
    for (let i = 0; i < acc; i++) { if (fini()) break; t += dt; d += (dt * M.v) / 3.6; }
    const p = Math.floor(d / 100);
    if (p > der) { der = p; if (bips && acc === 1) bip(p % 4 ? 660 : 990, 0.14); }
    if (fini()) { t = M.d / (M.v / 3.6); va = false; fill(bp, icon('reset'), 'Recommencer'); if (bips) bip(1200, 0.6); dire(); }
    cv.redessine();
  });
  const garder = () => { mem.ecrire(); raz(); };
  studio(zone, { scene: cv.el, legende, panneau: [h('div', { class: 'pile-v' }, h('div', { class: 'rang' }, bp, btn('Remettre à zéro', raz, 'reset')), bloc('Distance', puces(DIST.map((x) => [x, `${x.toLocaleString('fr-FR')} m`]), M.d, (x) => { M.d = Number(x); garder(); }, 'Distance')), curseur('Ton allure', { min: 6, max: 24, pas: 0.5, val: M.v, unite: 'km/h' }, (v) => { if (v !== M.v) { M.v = v; garder(); } else dire(); }), curseur('Ta VMA', { min: 8, max: 24, pas: 0.5, val: M.vma, unite: 'km/h' }, (v) => { M.vma = v; mem.ecrire(); dire(); }), bloc('Tes temps de passage', det), bloc('Vitesse du film', puces([[1, 'En vrai'], [5, '× 5'], [20, '× 20']], 1, (v) => { acc = Number(v); }, 'Vitesse')), h('p', { class: 'discret' }, 'En vitesse réelle, un bip sonne tous les 100 mètres : emporte le téléphone sur la piste et cale-toi dessus.'))] });
  dire();
}
