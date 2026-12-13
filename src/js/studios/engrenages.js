// Le train d'engrenages : ajouter des roues, lire les vitesses et les couples.
import { studio, h, fill, btn, bloc, toile, curseur, boucle, fiche, nb, puces, calme } from './socle.js';

const COUL = ['#ffd43b', '#6d8dff', '#ff84c0', '#3ecf7f', '#ff9646', '#b08cff'];
export default function engrenages(zone, ctx) {
  const mem = ctx.memoire('engrenages', { z: [12, 30, 18, 36], v: 60 });
  const M = mem.v;
  if (!Array.isArray(M.z) || M.z.length < 2 || M.z.some((z) => !(z >= 8 && z <= 60))) M.z = [12, 30, 18, 36];
  let a = 0;
  let sel = 0;
  const angles = [0, -0.55, 0.5, -0.45, 0.5, -0.4];
  const roue = (x, R, n, rot, c, e) => {
    const m = (2 * R) / n;
    x.fillStyle = c;
    x.beginPath();
    for (let i = 0; i < n; i++) { const p = (i * 2 * Math.PI) / n + rot; const w = Math.PI / n; for (const [r, d] of [[R - m * 1.15, -0.95], [R - m * 0.2, -0.56], [R + m * 0.95, -0.27], [R + m * 0.95, 0.27], [R - m * 0.2, 0.56], [R - m * 1.15, 0.95]]) x.lineTo(Math.cos(p + w * d) * r, Math.sin(p + w * d) * r); }
    x.closePath();
    x.fill();
    if (e) { x.strokeStyle = '#fff'; x.lineWidth = 4; x.stroke(); }
    x.save(); x.rotate(rot); x.fillStyle = 'rgba(13,13,20,.82)'; const t = R > 60 ? 5 : 0; for (let i = 0; i < t; i++) { x.beginPath(); x.arc(Math.cos((i * 2 * Math.PI) / t) * R * 0.55, Math.sin((i * 2 * Math.PI) / t) * R * 0.55, R * 0.16, 0, 7); x.fill(); } x.beginPath(); x.arc(0, 0, Math.max(6, R * 0.16), 0, 7); x.fill(); x.fillStyle = c; x.fillRect(-R * 0.04, -R * 0.2, R * 0.08, R * 0.2); x.restore();
  };
  let pos = [];
  const d = toile((x, W, H) => {
    const P = [[0, 0]];
    for (let i = 1; i < M.z.length; i++) { const r = M.z[i - 1] + M.z[i]; P.push([P[i - 1][0] + Math.cos(angles[i]) * r, P[i - 1][1] + Math.sin(angles[i]) * r]); }
    const x0 = Math.min(...P.map((p, i) => p[0] - M.z[i] - 2)); const x1 = Math.max(...P.map((p, i) => p[0] + M.z[i] + 2)); const y0 = Math.min(...P.map((p, i) => p[1] - M.z[i] - 2)); const y1 = Math.max(...P.map((p, i) => p[1] + M.z[i] + 2));
    const k = Math.min((W - 60) / (x1 - x0), (H - 230) / (y1 - y0), 7);
    let rot = a;
    pos = [];
    P.forEach(([px, py], i) => {
      const X = W / 2 + (px - (x0 + x1) / 2) * k; const Y = (H - 60) / 2 + (py - (y0 + y1) / 2) * k;
      if (i) { const t = angles[i]; const g = M.z[i - 1] / M.z[i]; rot = -(rot - t) * g + t + Math.PI + Math.PI / M.z[i]; }
      x.save(); x.translate(X, Y); roue(x, M.z[i] * k, M.z[i], rot, COUL[i % 6], i === sel); x.restore();
      pos.push([X, Y, M.z[i] * k]);
      x.font = '800 16px "Gabarito Variable", sans-serif'; x.fillStyle = '#fff'; x.textAlign = 'center'; x.fillText(`${M.z[i]} dents`, X, Y + M.z[i] * k + 30);
    });
  }, { hauteur: 560, label: 'Train d’engrenages' });
  d.el.classList.add('st-2d');
  d.el.addEventListener('click', (e) => { const i = pos.findIndex(([x, y, r]) => Math.hypot(e.offsetX - x, e.offsetY - y) < r); if (i >= 0) { sel = i; panneau(); } });
  const legende = h('div', {});
  const corps = h('div', { class: 'pile-v' });
  const det = h('div', {});
  const garder = () => mem.ecrire();
  function dire() {
    const n = M.z.length;
    const r = M.z[0] / M.z[n - 1];
    const s = M.v * r;
    fill(legende, h('strong', {}, `Rapport ${nb(r, 4)}`), h('span', {}, `${r < 1 ? 'Réducteur : plus lent, mais plus de force' : r > 1 ? 'Multiplicateur : plus vite, mais moins de force' : 'Même vitesse'}, sens ${n % 2 ? 'identique' : 'inverse'}`));
    fill(det, fiche({ 'Vitesse d’entrée': `${nb(M.v, 4)} tr/min`, 'Vitesse de sortie': `${nb(s, 4)} tr/min`, 'Force de rotation (couple)': `× ${nb(1 / r, 4)}`, Sens: n % 2 ? 'identique' : 'inverse', 'Roue choisie': `${nb((M.v * M.z[0]) / M.z[sel], 4)} tr/min` }));
  }
  function panneau() {
    sel = Math.min(sel, M.z.length - 1);
    fill(corps, curseur('Vitesse de la première roue', { min: 5, max: 200, val: M.v, unite: 'tr/min' }, (v) => { M.v = v; garder(); dire(); }), bloc('Les roues', puces(M.z.map((_, i) => [i, `Roue ${i + 1}`]), sel, (i) => { sel = Number(i); panneau(); d.redessine(); }, 'Roue'), curseur(`Dents de la roue ${sel + 1}`, { min: 8, max: 60, val: M.z[sel] }, (v) => { M.z[sel] = v; garder(); dire(); d.redessine(); }), h('div', { class: 'rang' }, M.z.length < 6 ? btn('Ajouter une roue', () => { M.z.push(20); sel = M.z.length - 1; garder(); panneau(); d.redessine(); }, 'plus', 'sm') : null, M.z.length > 2 ? btn('Retirer', () => { M.z.splice(sel, 1); garder(); panneau(); d.redessine(); }, 'trash', 'sm') : null)), bloc('Résultat', det),
      bloc('Exemples', puces([['44,16', 'Vélo, grande vitesse'], ['22,34', 'Vélo, montée'], ['8,60', 'Réducteur de moteur'], ['20,12,20', 'Roue folle'], ['12,40,12,50', 'Boîte de vitesses']], '', (v) => { M.z = v.split(',').map(Number); sel = 0; garder(); panneau(); d.redessine(); }, 'Exemples')), bloc('À retenir', h('p', {}, 'Les roues du milieu changent seulement le sens de rotation : seules la première et la dernière comptent pour le rapport.')));
    dire();
  }
  boucle(d.el, (dt) => { if (!calme) a += (dt * M.v * 2 * Math.PI) / 60 / 4; d.redessine(); });
  studio(zone, { scene: d.el, legende, panneau: [corps], aide: 'Animation quatre fois ralentie' });
  panneau();
}
