// La frise du temps : histoire, lettres, arts et sciences sur une même ligne, à faire glisser.
import { studio, h, fill, btn, bloc, toile, trait, saisie, champ, bascule, puces, boucle, calme } from './socle.js';
import { DATES, TABLEAUX } from '../../data/savoirs.js';
import { sansAccent } from '../core/texte.js';

const LETTRES = [[-750, 'L’Iliade et l’Odyssée d’Homère'], [-399, 'Mort de Socrate'], [-380, 'La République de Platon'], [1080, 'La Chanson de Roland'], [1532, 'Pantagruel de Rabelais'], [1580, 'Les Essais de Montaigne'], [1601, 'Hamlet de Shakespeare'], [1605, 'Don Quichotte de Cervantès'], [1637, 'Le Cid de Corneille et le Discours de la méthode'], [1664, 'Tartuffe de Molière'], [1668, 'Les Fables de La Fontaine'], [1677, 'Phèdre de Racine'], [1731, 'Manon Lescaut de l’abbé Prévost'], [1751, 'Début de l’Encyclopédie'], [1759, 'Candide de Voltaire'], [1781, 'Critique de la raison pure de Kant'], [1784, 'Le Mariage de Figaro de Beaumarchais'], [1791, 'Déclaration d’Olympe de Gouges'], [1830, 'Le Rouge et le Noir de Stendhal'], [1835, 'Le Père Goriot de Balzac'], [1857, 'Les Fleurs du mal et Madame Bovary'], [1862, 'Les Misérables de Hugo'], [1870, 'Cahier de Douai de Rimbaud'], [1885, 'Germinal de Zola'], [1897, 'Cyrano de Bergerac de Rostand'], [1913, 'Alcools d’Apollinaire'], [1932, 'Voyage au bout de la nuit de Céline'], [1942, 'L’Étranger de Camus'], [1949, 'Le Deuxième Sexe de Beauvoir'], [1952, 'En attendant Godot de Beckett'], [1982, 'Pour un oui ou pour un non de Sarraute']];
const SCIENCES = [[-300, 'Les Éléments d’Euclide'], [-250, 'Archimède et sa poussée'], [820, 'Al-Khwarizmi invente l’algèbre'], [1543, 'Copernic place le Soleil au centre'], [1609, 'Galilée observe le ciel à la lunette'], [1642, 'La Pascaline, machine à calculer'], [1687, 'Newton et la gravitation'], [1769, 'La machine à vapeur de Watt'], [1789, 'Lavoisier fonde la chimie'], [1796, 'Premier vaccin, par Jenner'], [1839, 'La photographie'], [1843, 'Ada Lovelace écrit le premier programme'], [1859, 'Darwin publie L’Origine des espèces'], [1865, 'Mendel et l’hérédité'], [1869, 'Le tableau périodique de Mendeleïev'], [1876, 'Le téléphone'], [1885, 'Pasteur vaccine contre la rage'], [1895, 'Le cinéma et les rayons X'], [1898, 'Marie Curie découvre le radium'], [1903, 'Premier vol en avion'], [1915, 'Einstein et la relativité générale'], [1928, 'La pénicilline'], [1936, 'La machine de Turing'], [1945, 'La première bombe atomique'], [1953, 'La structure de l’ADN'], [1957, 'Spoutnik, premier satellite'], [1969, 'Premiers pas sur la Lune'], [1989, 'Naissance du Web'], [1996, 'Dolly, la brebis clonée'], [2003, 'Le génome humain est lu'], [2012, 'Le boson de Higgs, et CRISPR'], [2015, 'Première détection d’ondes gravitationnelles'], [2019, 'Première image d’un trou noir'], [2022, 'ChatGPT ouvre au public']];
const PERIODES = [[-800, 476, 'Antiquité', '#ff9646'], [476, 1492, 'Moyen Âge', '#3ecf7f'], [1492, 1789, 'Temps modernes', '#6d8dff'], [1789, 2030, 'Époque contemporaine', '#ff84c0']];
const THEMES = { histoire: ['Histoire', '#ff9646'], lettres: ['Lettres et philo', '#ff6b5e'], arts: ['Arts', '#ff84c0'], sciences: ['Sciences', '#4cc3f7'], moi: ['Mes dates', '#ffd43b'] };
const an = (a) => (a < 0 ? `${-a} av. J.-C.` : String(a));

export default function frise(zone, ctx) {
  const mem = ctx.memoire('temps', { l: [] });
  const base = [...DATES.map(([a, t]) => ({ a, t, k: 'histoire' })), ...LETTRES.map(([a, t]) => ({ a, t, k: 'lettres' })), ...SCIENCES.map(([a, t]) => ({ a, t, k: 'sciences' })), ...TABLEAUX.map(([t, q, m, q2]) => ({ a: Number(/\d{3,4}/.exec(q2)?.[0]), t: `${t}, ${q}`, k: 'arts' })).filter((x) => x.a)];
  const miens = () => (Array.isArray(mem.v.l) ? mem.v.l : []).map(([a, t]) => ({ a, t, k: 'moi' }));
  const vus = new Set(Object.keys(THEMES));
  let vue = { c: 1860, e: 4.2 };
  let but = null;
  let sel = null;
  let poses = [];
  const tous = () => [...base, ...miens()].filter((x) => vus.has(x.k)).sort((a, b) => a.a - b.a);
  const X = (W, a) => W / 2 + (a - vue.c) * vue.e;
  const d = toile((x, W, H) => {
    const yA = H - 128;
    for (const [a, b, n, c] of PERIODES) { const p = Math.max(0, X(W, a)); const q = Math.min(W, X(W, b)); if (q <= p) continue; x.fillStyle = `${c}1c`; x.fillRect(p, 0, q - p, H); x.fillStyle = c; x.fillRect(p, yA - 5, q - p, 10); if (q - p > 130) { x.font = '800 17px "Gabarito Variable", sans-serif'; x.textAlign = 'left'; x.fillText(n, Math.max(p + 14, 20), yA + 58); } }
    const pas = [1, 5, 10, 25, 50, 100, 250, 500].find((p) => p * vue.e > 74) || 1000;
    x.font = '600 13px "Figtree Variable", sans-serif';
    for (let a = Math.ceil((vue.c - W / 2 / vue.e) / pas) * pas; X(W, a) < W; a += pas) { trait(x, 'rgba(255,255,255,.28)', 1, [[X(W, a), yA + 5], [X(W, a), yA + 16]]); x.fillStyle = '#c6c6cf'; x.textAlign = 'center'; x.fillText(a < 0 ? String(a) : String(a), X(W, a), yA + 33); }
    const rangs = [];
    poses = [];
    const nR = Math.max(2, Math.floor((yA - 100) / 52));
    for (const o of tous()) {
      const px = X(W, o.a);
      if (px < -260 || px > W + 40) continue;
      x.font = '700 15px "Figtree Variable", sans-serif';
      const l = Math.min(290, x.measureText(o.t).width + 24);
      let g = rangs.findIndex((f) => f < px - 6);
      if (g < 0 && rangs.length < nR) g = rangs.length;
      const c = THEMES[o.k][1];
      if (g < 0) { x.fillStyle = c; x.globalAlpha = 0.85; x.beginPath(); x.arc(px, yA, 5, 0, 7); x.fill(); x.globalAlpha = 1; poses.push({ o, x: px - 8, y: yA - 8, l: 16, h: 16 }); continue; }
      rangs[g] = px + l + 4;
      const y = yA - 62 - g * 52;
      trait(x, `${c}77`, 1.5, [[px, y + 40], [px, yA]]);
      x.fillStyle = c; x.beginPath(); x.arc(px, yA, 6, 0, 7); x.fill();
      x.fillStyle = sel && sel.t === o.t ? '#fff' : c; x.beginPath(); x.roundRect(px - 4, y, l, 44, 12); x.fill();
      x.fillStyle = '#141417'; x.textAlign = 'left'; x.font = '800 12px "Figtree Variable", sans-serif'; x.fillText(an(o.a), px + 8, y + 17); x.font = '700 15px "Figtree Variable", sans-serif';
      let t = o.t; while (x.measureText(t).width > l - 20 && t.length > 4) t = `${t.slice(0, -2).trimEnd()}…`; x.fillText(t, px + 8, y + 35);
      poses.push({ o, x: px - 4, y, l, h: 44 });
    }
  }, { hauteur: 560, label: 'Frise chronologique' });
  d.el.classList.add('st-2d');
  d.el.style.touchAction = 'none';
  d.el.tabIndex = 0;
  const legende = h('div', { 'aria-live': 'polite' });
  const dire = () => fill(legende, sel ? [h('strong', {}, an(sel.a)), h('span', {}, sel.t)] : h('span', {}, 'Glisse pour voyager dans le temps, deux doigts ou molette pour zoomer'));
  const aller = (c, e) => { but = { c, e: e || vue.e }; if (calme) { vue = but; but = null; d.redessine(); } };
  const choisir = (o) => { sel = o; aller(o.a, Math.max(vue.e, 5)); dire(); d.redessine(); };
  const doigts = new Map();
  let bouge = 0;
  let ecart = 0;
  let prise = false;
  const zoom = (k, px) => { const W = d.el.clientWidth; const a = vue.c + (px - W / 2) / vue.e; vue.e = Math.max(0.18, Math.min(60, vue.e * k)); vue.c = a - (px - W / 2) / vue.e; but = null; d.redessine(); };
  d.el.addEventListener('pointerdown', (e) => { prise = true; d.el.setPointerCapture(e.pointerId); doigts.set(e.pointerId, [e.offsetX, e.offsetY]); bouge = 0; ecart = 0; but = null; });
  d.el.addEventListener('pointermove', (e) => { const av = doigts.get(e.pointerId); if (!av) { d.el.style.cursor = poses.some((p) => e.offsetX > p.x && e.offsetX < p.x + p.l && e.offsetY > p.y && e.offsetY < p.y + p.h) ? 'pointer' : 'grab'; return; } doigts.set(e.pointerId, [e.offsetX, e.offsetY]); if (doigts.size === 2) { const [p, q] = [...doigts.values()]; const n = Math.abs(p[0] - q[0]) || 1; if (ecart) zoom(n / ecart, (p[0] + q[0]) / 2); ecart = n; } else { vue.c = Math.max(-900, Math.min(2060, vue.c - (e.offsetX - av[0]) / vue.e)); bouge += Math.abs(e.offsetX - av[0]); } d.redessine(); });
  d.el.addEventListener('pointerup', (e) => { doigts.delete(e.pointerId); ecart = 0; if (bouge < 5) { const p = poses.findLast((z) => e.offsetX > z.x && e.offsetX < z.x + z.l && e.offsetY > z.y && e.offsetY < z.y + z.h); if (p) choisir(p.o); else { sel = null; dire(); d.redessine(); } } });
  d.el.addEventListener('pointercancel', (e) => doigts.delete(e.pointerId));
  d.el.addEventListener('pointerleave', () => { prise = false; });
  d.el.addEventListener('wheel', (e) => { if (!prise && !e.ctrlKey && !document.fullscreenElement) return; e.preventDefault(); zoom(e.deltaY < 0 ? 1.15 : 0.87, e.offsetX); }, { passive: false });
  d.el.addEventListener('keydown', (e) => { const k = { ArrowLeft: -120, ArrowRight: 120 }[e.key]; if (k) { e.preventDefault(); aller(vue.c + k / vue.e); } if (e.key === '+') zoom(1.2, d.el.clientWidth / 2); if (e.key === '-') zoom(0.83, d.el.clientWidth / 2); });
  boucle(d.el, (dt) => { if (!but) return; const k = Math.min(1, dt * 6); vue.c += (but.c - vue.c) * k; vue.e += (but.e - vue.e) * k; if (Math.abs(but.c - vue.c) * vue.e < 0.5 && Math.abs(but.e - vue.e) < 0.01) but = null; d.redessine(); });
  const corps = h('div', { class: 'pile-v' });
  function panneau() {
    const trouves = h('div', { class: 'st-liste' });
    const cherche = saisie({ type: 'search', placeholder: 'Révolution, Hugo, ADN…', oninput: (e) => { const q = sansAccent(e.target.value.trim()); fill(trouves, q.length < 2 ? null : tous().filter((o) => sansAccent(`${o.t} ${o.a}`).includes(q)).slice(0, 8).map((o) => h('button', { type: 'button', onclick: () => choisir(o) }, h('b', {}, `${an(o.a)} `), o.t))); } });
    const annee = saisie({ inputmode: 'numeric', maxlength: 5, placeholder: '1789', required: true });
    const quoi = saisie({ maxlength: 90, placeholder: 'Ce qui s’est passé', required: true });
    fill(corps, champ('Chercher', cherche), trouves, bloc('Voyager', puces([['-200', 'Antiquité'], ['1000', 'Moyen Âge'], ['1650', 'Temps modernes'], ['1800', 'Révolution'], ['1860', 'XIXe'], ['1945', 'XXe'], ['2010', 'Aujourd’hui']], '', (v) => aller(Number(v), { '-200': 0.8, 1000: 0.9, 1650: 2.2, 1800: 6, 1860: 5, 1945: 6, 2010: 9 }[v]), 'Période')),
      bloc('Ce qu’on voit', Object.entries(THEMES).map(([k, v]) => bascule(v[0], vus.has(k), (o) => { if (o) vus.add(k); else vus.delete(k); d.redessine(); }))),
      bloc('Ajouter ma date', h('form', { class: 'form', onsubmit: (e) => { e.preventDefault(); const a = Number(annee.value); if (!Number.isInteger(a) || a < -900 || a > 2100) { annee.focus(); return; } mem.v.l = [...(mem.v.l || []), [a, quoi.value.trim()]].slice(-60); mem.ecrire(); vus.add('moi'); panneau(); choisir({ a, t: mem.v.l.at(-1)[1], k: 'moi' }); } }, champ('Année', annee, { aide: 'Négative avant J.-C.' }), champ('Événement', quoi), h('button', { class: 'btn plein' }, 'Ajouter'))),
      mem.v.l?.length ? bloc('Mes dates', h('ul', { class: 'lab-puces' }, mem.v.l.map(([a, t], i) => h('li', {}, h('span', {}, `${an(a)} : ${t}`), btn('Retirer', () => { mem.v.l.splice(i, 1); mem.ecrire(); panneau(); d.redessine(); }, null, 'sm'))))) : null);
  }
  studio(zone, { scene: d.el, cls: 'nuit', legende, panneau: [corps] });
  panneau();
  dire();
}
