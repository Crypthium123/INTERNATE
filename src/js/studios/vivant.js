// Simulations du vivant : sélection naturelle, épidémie, proies et prédateurs.
import { studio, h, fill, btn, choix, bloc, toile, trait, point, ecrit, curseur, boucle, chiffre, alea, icon } from './socle.js';

const TXT = {
  selection: ['Sélection naturelle', 'Le renard mange d’abord les lapins qu’il voit. Les survivants se reproduisent, avec leur couleur.', 'Change la couleur du sol : au bout de quelques générations, toute la population change. Personne ne l’a décidé, c’est la sélection naturelle.'],
  epidemie: ['Épidémie', 'Chaque point est une personne. Les malades contaminent ceux qu’ils frôlent.', 'Vaccine ou fais rester les gens chez eux, et regarde le pic s’aplatir : c’est ce qui évite de saturer les hôpitaux.'],
  proies: ['Proies et prédateurs', 'Les loups mangent les moutons. Sans mouton, ils meurent de faim.', 'Les deux courbes montent et descendent l’une après l’autre, sans fin : c’est le modèle de Lotka et Volterra.'],
};
const r = () => Math.random();
export default function vivant(zone) {
  let mode = 'selection';
  let vitesse = 1;
  let pause = false;
  let sol = 0.15;
  let vaccin = 0;
  let confine = 0;
  let contagion = 45;
  let monde = null;
  let hist = [];
  let tic = 0;
  const gris = (c, a = 1) => `hsla(${30 + c * 10}, ${30 - c * 12}%, ${20 + c * 68}%, ${a})`;
  function neuf() {
    hist = [];
    tic = 0;
    if (mode === 'selection') monde = { l: Array.from({ length: 60 }, () => ({ x: r(), y: r(), c: r(), v: r() * 7, vit: 0.02 + r() * 0.03 })), gen: 1, ren: { x: 0.5, y: 0.5, cible: null, manges: 0 } };
    else if (mode === 'epidemie') monde = { l: Array.from({ length: 220 }, (_, i) => ({ x: r(), y: r(), a: r() * 7, e: i < 3 ? 'malade' : r() * 100 < vaccin ? 'immune' : 'sain', t: 0, chez: r() * 100 < confine })), jour: 0 };
    else monde = { m: Array.from({ length: 90 }, () => ({ x: r(), y: r(), a: r() * 7 })), l: Array.from({ length: 14 }, () => ({ x: r(), y: r(), a: r() * 7, f: 1 })), jour: 0 };
  }
  const borne = (o) => { for (const k of ['x', 'y']) { if (o[k] < 0.01) { o[k] = 0.01; o.a = r() * 7; } if (o[k] > 0.99) { o[k] = 0.99; o.a = r() * 7; } } };
  function avancer(dt) {
    const M = monde;
    tic += dt;
    if (mode === 'selection') {
      for (const o of M.l) { o.v += (r() - 0.5) * 2 * dt * 4; o.x += Math.cos(o.v) * o.vit * dt; o.y += Math.sin(o.v) * o.vit * dt; if (o.x < 0.02 || o.x > 0.98 || o.y < 0.02 || o.y > 0.98) { o.v += 2; o.x = Math.max(0.02, Math.min(0.98, o.x)); o.y = Math.max(0.02, Math.min(0.98, o.y)); } }
      const F = M.ren;
      if (!F.cible || !M.l.includes(F.cible)) { let m = -1; for (const o of M.l) { const vu = Math.abs(o.c - sol) + 0.04; const s = (vu * (0.5 + r())) / (0.25 + Math.hypot(o.x - F.x, o.y - F.y)); if (s > m) { m = s; F.cible = o; } } }
      const o = F.cible;
      if (o) { const q = Math.hypot(o.x - F.x, o.y - F.y); F.x += ((o.x - F.x) / (q || 1)) * Math.min(q, dt * 1.3); F.y += ((o.y - F.y) / (q || 1)) * Math.min(q, dt * 1.3); if (q < 0.02) { M.l = M.l.filter((z) => z !== o); F.cible = null; F.manges += 1; } }
      if (M.l.length <= 30) { hist.push(M.l.reduce((s, z) => s + z.c, 0) / M.l.length); if (hist.length > 60) hist.shift(); M.gen += 1; M.l = M.l.flatMap((z) => [z, { ...z, x: Math.max(0.02, Math.min(0.98, z.x + (r() - 0.5) * 0.08)), y: Math.max(0.02, Math.min(0.98, z.y + (r() - 0.5) * 0.08)), v: r() * 7, c: Math.max(0, Math.min(1, z.c + (r() - 0.5) * 0.22)) }]); }
    } else if (mode === 'epidemie') {
      M.jour += dt * 2;
      for (const o of M.l) { if (!o.chez) { o.a += (r() - 0.5) * 6 * dt; o.x += Math.cos(o.a) * 0.09 * dt; o.y += Math.sin(o.a) * 0.09 * dt; borne(o); } if (o.e === 'malade') { o.t += dt * 2; if (o.t > 14) o.e = 'gueri'; } }
      const mal = M.l.filter((o) => o.e === 'malade');
      for (const o of M.l) if (o.e === 'sain') for (const z of mal) if (Math.abs(z.x - o.x) < 0.022 && Math.abs(z.y - o.y) < 0.03 && r() < (contagion / 100) * dt * 7) { o.e = 'malade'; break; }
      if (tic > 0.12) { tic = 0; if (mal.length || hist.length < 3) hist.push([M.l.filter((o) => o.e === 'sain').length, mal.length, M.l.filter((o) => o.e === 'gueri' || o.e === 'immune').length]); }
    } else {
      M.jour += dt;
      const naissances = [];
      for (const o of M.m) { o.a += (r() - 0.5) * 6 * dt; o.x += Math.cos(o.a) * 0.05 * dt; o.y += Math.sin(o.a) * 0.05 * dt; borne(o); if (r() < dt * 0.42 * (1 - M.m.length / 420)) naissances.push({ ...o, a: r() * 7 }); }
      M.m.push(...naissances);
      const petits = [];
      for (const o of M.l) {
        let c = null;
        let dm = 0.16;
        for (const z of M.m) { const q = Math.hypot(z.x - o.x, z.y - o.y); if (q < dm) { dm = q; c = z; } }
        if (c) o.a = Math.atan2(c.y - o.y, c.x - o.x); else o.a += (r() - 0.5) * 5 * dt;
        o.x += Math.cos(o.a) * 0.105 * dt; o.y += Math.sin(o.a) * 0.105 * dt; borne(o);
        o.f -= dt * 0.17;
        if (c && dm < 0.018) { M.m = M.m.filter((z) => z !== c); o.f = Math.min(1.6, o.f + 0.38); if (o.f > 1.15 && r() < 0.5) { o.f -= 0.45; petits.push({ ...o, f: 0.6, a: r() * 7 }); } }
      }
      M.l = [...M.l.filter((o) => o.f > 0), ...petits];
      if (M.m.length < 3) M.m.push({ x: r(), y: r(), a: 1 });
      if (M.l.length < 1) M.l.push({ x: r(), y: r(), a: 1, f: 1 });
      if (tic > 0.2) { tic = 0; hist.push([M.m.length, M.l.length]); if (hist.length > 320) hist.shift(); }
    }
  }
  const lapin = (x, X, Y, c, s) => { x.fillStyle = gris(c); x.beginPath(); x.ellipse(X, Y, 11 * s, 8 * s, 0, 0, 7); x.ellipse(X + 9 * s, Y - 6 * s, 6 * s, 5.5 * s, 0, 0, 7); x.fill(); x.beginPath(); x.ellipse(X + 7 * s, Y - 15 * s, 2.3 * s, 7 * s, -0.15, 0, 7); x.ellipse(X + 12 * s, Y - 14 * s, 2.3 * s, 7 * s, 0.25, 0, 7); x.fill(); x.fillStyle = c > 0.5 ? '#141417' : '#fff'; x.beginPath(); x.arc(X + 11 * s, Y - 7 * s, 1.2 * s, 0, 7); x.fill(); };
  const d = toile((x, W, H) => {
    const bas = 108;
    const haut = 78;
    const P = (o) => [24 + o.x * (W - 48), haut + o.y * (H - bas - haut - 12)];
    const M = monde;
    if (mode === 'selection') {
      x.fillStyle = gris(sol); x.fillRect(0, 0, W, H);
      for (let i = 0; i < 140; i++) { x.fillStyle = gris(Math.max(0, Math.min(1, sol + (((i * 37) % 10) - 5) / 60))); x.beginPath(); x.ellipse((i * 197) % W, (i * 83) % H, 14, 4, 0, 0, 7); x.fill(); }
      const s = Math.max(0.8, Math.min(1.7, W / 620));
      for (const o of [...M.l].sort((a, b) => a.y - b.y)) lapin(x, ...P(o), o.c, s);
      const [X, Y] = P(M.ren);
      x.fillStyle = '#ff7a2e'; x.beginPath(); x.ellipse(X, Y, 20 * s, 12 * s, 0, 0, 7); x.ellipse(X - 24 * s, Y - 4 * s, 13 * s, 6 * s, 0.5, 0, 7); x.ellipse(X + 18 * s, Y - 9 * s, 10 * s, 9 * s, 0, 0, 7); x.fill();
      x.beginPath(); x.moveTo(X + 10 * s, Y - 15 * s); x.lineTo(X + 13 * s, Y - 27 * s); x.lineTo(X + 19 * s, Y - 17 * s); x.lineTo(X + 24 * s, Y - 27 * s); x.lineTo(X + 27 * s, Y - 14 * s); x.fill(); point(x, '#141417', X + 21 * s, Y - 11 * s, 2 * s);
      const g = x.createLinearGradient(0, H - 190, 0, H); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.8)'); x.fillStyle = g; x.fillRect(0, H - 190, W, 190);
      const gx = W - 260; if (W > 620) { x.fillStyle = 'rgba(0,0,0,.45)'; x.beginPath(); x.roundRect(gx - 10, H - 130, 250, 110, 16); x.fill(); ecrit(x, '#fff', 'Couleur moyenne', gx, H - 108); trait(x, '#ffd43b', 1.5, [[gx, H - 35 - sol * 60], [gx + 230, H - 35 - sol * 60]], [4, 4]); if (hist.length > 1) trait(x, '#fff', 3, hist.map((v, i) => [gx + (i / Math.max(20, hist.length - 1)) * 230, H - 35 - v * 60])); }
    } else if (mode === 'epidemie') {
      for (const o of M.l) point(x, { sain: '#6d8dff', malade: '#ff6b5e', gueri: '#3ecf7f', immune: '#4fd6c0' }[o.e], ...P(o), o.e === 'malade' ? 7 : 5.5);
      const w = Math.min(420, W - 48); const gx = W - 24 - w;
      if (W > 620) { x.fillStyle = 'rgba(255,255,255,.07)'; x.beginPath(); x.roundRect(gx, H - 150, w, 130, 16); x.fill(); const n = Math.max(160, hist.length); hist.forEach(([s, m], i) => { const X = gx + (i / n) * w; const l = w / n + 1; x.fillStyle = '#3ecf7f'; x.fillRect(X, H - 150, l, 130); x.fillStyle = '#6d8dff'; x.fillRect(X, H - 150, l, (s / 220) * 130); x.fillStyle = '#ff6b5e'; x.fillRect(X, H - 20 - (m / 220) * 130, l, (m / 220) * 130); }); }
    } else {
      x.fillStyle = '#16301f'; x.fillRect(0, 0, W, H);
      for (const o of M.m) { const [X, Y] = P(o); point(x, '#f4f1ea', X, Y, 7); point(x, '#f4f1ea', X + 4, Y - 4, 5); point(x, '#3a3a44', X + 7, Y - 3, 3); }
      for (const o of M.l) { const [X, Y] = P(o); x.fillStyle = '#ff6b5e'; x.beginPath(); x.moveTo(X + Math.cos(o.a) * 14, Y + Math.sin(o.a) * 14); x.lineTo(X + Math.cos(o.a + 2.5) * 11, Y + Math.sin(o.a + 2.5) * 11); x.lineTo(X + Math.cos(o.a - 2.5) * 11, Y + Math.sin(o.a - 2.5) * 11); x.fill(); }
      const w = Math.min(460, W - 48); const gx = W - 24 - w;
      if (W > 620 && hist.length > 1) { x.fillStyle = 'rgba(0,0,0,.4)'; x.beginPath(); x.roundRect(gx, H - 150, w, 130, 16); x.fill(); const mx = Math.max(...hist.map((v) => v[0]), 60); trait(x, '#f4f1ea', 3, hist.map((v, i) => [gx + 10 + (i / 320) * (w - 20), H - 30 - (v[0] / mx) * 108])); trait(x, '#ff6b5e', 3, hist.map((v, i) => [gx + 10 + (i / 320) * (w - 20), H - 30 - (v[1] / mx) * 108])); }
    }
  }, { hauteur: 560, label: 'Simulation' });
  d.el.classList.add('st-2d');
  const corps = h('div', { class: 'pile-v' });
  const legende = h('div', {});
  const cpt = h('div', { class: 'st-chiffres' });
  const dire = () => {
    const M = monde;
    fill(legende, h('strong', {}, TXT[mode][0]), h('span', {}, mode === 'selection' ? `Génération ${M.gen}` : mode === 'epidemie' ? `Jour ${Math.floor(M.jour)}` : `${M.m.length} moutons, ${M.l.length} loups`));
    fill(cpt, mode === 'selection' ? [chiffre(M.gen, 'générations'), chiffre(`${Math.round((1 - Math.abs(M.l.reduce((s, z) => s + z.c, 0) / M.l.length - sol)) * 100)} %`, 'de camouflage')] : mode === 'epidemie' ? [chiffre(M.l.filter((o) => o.e === 'malade').length, 'malades'), chiffre(Math.max(0, ...hist.map((x) => x[1])), 'au pic'), chiffre(M.l.filter((o) => o.e === 'sain').length, 'épargnés')] : [chiffre(M.m.length, 'moutons'), chiffre(M.l.length, 'loups')]);
  };
  function panneau() {
    const bp = btn('Pause', () => { pause = !pause; fill(bp, icon(pause ? 'play' : 'pause'), pause ? 'Reprendre' : 'Pause'); }, 'pause');
    pause = false;
    fill(corps, h('p', {}, TXT[mode][1]), cpt,
      mode === 'selection' ? curseur('Couleur du sol', { min: 0, max: 100, val: sol * 100, unite: '% clair' }, (v) => { sol = v / 100; }) : null,
      mode === 'epidemie' ? [curseur('Contagion', { min: 5, max: 100, val: contagion, unite: '%' }, (v) => { contagion = v; }), curseur('Vaccinés au départ', { min: 0, max: 95, val: vaccin, unite: '%' }, (v) => { vaccin = v; neuf(); }), curseur('Restent chez eux', { min: 0, max: 95, val: confine, unite: '%' }, (v) => { confine = v; neuf(); })] : null,
      curseur('Vitesse', { min: 1, max: 8, val: vitesse }, (v) => { vitesse = v; }), h('div', { class: 'rang' }, bp, btn('Recommencer', () => { neuf(); d.redessine(); dire(); }, 'reset')), bloc('Ce qu’il faut comprendre', h('p', {}, TXT[mode][2])));
  }
  let der = 0;
  boucle(d.el, (dt, t) => { if (!pause) for (let i = 0; i < vitesse; i++) avancer(dt); d.redessine(); if (t - der > 0.3) { der = t; dire(); } });
  studio(zone, { scene: d.el, legende, barre: [choix(Object.entries(TXT).map(([k, v]) => [k, v[0]]), mode, (v) => { mode = v; neuf(); panneau(); dire(); d.redessine(); }, 'Simulation')], panneau: [corps] });
  neuf();
  panneau();
  dire();
}
