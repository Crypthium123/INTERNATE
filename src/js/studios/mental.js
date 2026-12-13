// La carte mentale : des idées reliées, à déplacer, à colorier, à garder.
import { studio, h, fill, icon, btn, bloc, s, saisie, champ, toast, liste as menu, versFiches } from './socle.js';
import { telecharger } from '../core/dom.js';

const COUL = ['#6d8dff', '#ff6b5e', '#3ecf7f', '#ffd43b', '#b08cff', '#ff84c0', '#4cc3f7', '#ff9646', '#4fd6c0'];
const id = () => Math.random().toString(36).slice(2, 8);
const ligne = (nom, br) => { const c = id(); const l = [{ id: c, t: nom, x: 0, y: 0, p: null, c: 3 }]; br.forEach(([t, ...f], i) => { const g = (i / br.length) * Math.PI * 2 - Math.PI / 2; const n = { id: id(), t, x: Math.cos(g) * 300, y: Math.sin(g) * 200, p: c, c: i % 9 }; l.push(n); f.forEach((u, k) => { const z = g + (k - (f.length - 1) / 2) * 0.42; l.push({ id: id(), t: u, x: n.x + Math.cos(z) * 250, y: n.y + Math.sin(z) * 125 + (k - (f.length - 1) / 2) * 26, p: n.id, c: i % 9 }); }); }); return l; };
const MODELES = { 'Vide': () => ligne('Mon idée', []), 'Un chapitre': () => ligne('Mon chapitre', [['Définitions', 'Mot 1', 'Mot 2'], ['À retenir', 'L’essentiel'], ['Exemples', 'Un cas'], ['Pièges', 'À ne pas confondre'], ['Formules ou dates']]), 'Dissertation': () => ligne('Mon sujet', [['Introduction', 'Accroche', 'Problématique', 'Plan'], ['Thèse', 'Argument', 'Exemple'], ['Antithèse', 'Argument', 'Exemple'], ['Synthèse', 'Dépasser'], ['Conclusion', 'Réponse', 'Ouverture']]), 'Un projet': () => ligne('Mon projet', [['Pourquoi', 'Objectif'], ['Qui', 'Moi', 'Le groupe'], ['Étapes', 'D’abord', 'Ensuite'], ['Quand', 'Date de rendu'], ['Risques']]) };

export default function mental(zone, ctx) {
  const mem = ctx.memoire('mental', { cartes: [] });
  const ok = (c) => c && Array.isArray(c.n) && c.n.length && c.n.every((o) => o && typeof o.id === 'string' && Number.isFinite(o.x) && Number.isFinite(o.y));
  let cartes = (Array.isArray(mem.v.cartes) ? mem.v.cartes : []).filter(ok);
  if (!cartes.length) cartes = [{ nom: 'Ma première carte', n: MODELES['Un chapitre']() }];
  let cur = cartes[0];
  let sel = cur.n[0].id;
  let vue = { x: 0, y: 0, k: 1 };
  const hist = [];
  let der = '';
  const garder = () => { mem.v.cartes = cartes.slice(0, 20); mem.ecrire(); };
  const noter = () => { const j = JSON.stringify(cur.n); if (j !== der) { hist.push(der || j); if (hist.length > 50) hist.shift(); der = j; } garder(); };
  const g = s('g');
  const svg = s('svg', { class: 'st-mental', tabindex: '0', role: 'application', 'aria-label': 'Carte mentale. Tab pour ajouter une branche, flèches pour déplacer, Suppr pour retirer.' }, g);
  const ctx2 = document.createElement('canvas').getContext('2d');
  const taille = (n) => { ctx2.font = `${n.p ? 700 : 900} ${n.p ? 18 : 25}px "Gabarito Variable", sans-serif`; const mots = n.t.split(/\s+/); const l = ['']; for (const m of mots) { const t = `${l.at(-1)} ${m}`.trim(); if (ctx2.measureText(t).width > 210 && l.at(-1)) l.push(m); else l[l.length - 1] = t; } const w = Math.max(60, ...l.map((t) => ctx2.measureText(t).width)) + (n.p ? 36 : 54); const ht = l.length * (n.p ? 24 : 32) + (n.p ? 20 : 30); return { l, w, h: ht }; };
  function cadre() { const W = svg.clientWidth || 900; const H = svg.clientHeight || 560; svg.setAttribute('viewBox', `${vue.x - W / 2 / vue.k} ${vue.y - H / 2 / vue.k} ${W / vue.k} ${H / vue.k}`); }
  function dessiner() {
    const L = []; const N = [];
    for (const n of cur.n) {
      const p = cur.n.find((z) => z.id === n.p);
      const c = COUL[n.c] || COUL[0];
      if (p) { const dx = (n.x - p.x) * 0.5; L.push(s('path', { d: `M${p.x} ${p.y}C${p.x + dx} ${p.y} ${n.x - dx} ${n.y} ${n.x} ${n.y}`, fill: 'none', stroke: c, 'stroke-width': p.p ? 4 : 7, 'stroke-linecap': 'round' })); }
      const t = taille(n);
      const gn = s('g', { class: 'noeud', transform: `translate(${n.x} ${n.y})` }, s('rect', { x: -t.w / 2, y: -t.h / 2, width: t.w, height: t.h, rx: n.p ? 16 : 26, fill: c, stroke: n.id === sel ? '#141417' : 'none', 'stroke-width': 4, 'paint-order': 'stroke' }), ...t.l.map((u, i) => { const e = s('text', { x: 0, y: (i - (t.l.length - 1) / 2) * (n.p ? 24 : 32) + (n.p ? 6 : 9), 'text-anchor': 'middle', 'font-size': n.p ? 18 : 25, 'font-weight': n.p ? 700 : 900, fill: '#141417' }); e.textContent = u; return e; }));
      gn.dataset.id = n.id;
      N.push(gn);
    }
    g.replaceChildren(...L, ...N);
    cadre();
  }
  const noeud = () => cur.n.find((n) => n.id === sel);
  function ajouter(parent = noeud() || cur.n[0], t = 'Nouvelle idée') {
    const fr = cur.n.filter((n) => n.p === parent.id);
    const gp = cur.n.find((n) => n.id === parent.p);
    const a = gp ? Math.atan2(parent.y - gp.y, parent.x - gp.x) : -Math.PI / 2;
    let x; let y; let k = 0;
    do { const z = a + (gp ? ((fr.length + k) % 2 ? 1 : -1) * Math.ceil((fr.length + k) / 2) * 0.5 : (fr.length + k) * 0.9); const r = gp ? 220 : 280; x = parent.x + Math.cos(z) * r; y = parent.y + Math.sin(z) * r * 0.65; k += 1; } while (k < 14 && cur.n.some((n) => Math.abs(n.x - x) < 170 && Math.abs(n.y - y) < 54));
    const n = { id: id(), t, x, y, p: parent.id, c: parent.p ? parent.c : fr.length % 9 };
    cur.n.push(n);
    sel = n.id;
    noter(); dessiner(); panneau(true);
  }
  function retirer() { const n = noeud(); if (!n || !n.p) { toast('L’idée centrale ne s’enlève pas.'); return; } const aller = new Set([n.id]); let av; do { av = aller.size; for (const z of cur.n) if (aller.has(z.p)) aller.add(z.id); } while (aller.size !== av); cur.n = cur.n.filter((z) => !aller.has(z.id)); sel = n.p; noter(); dessiner(); panneau(); }
  function ranger() { const r = cur.n[0]; const enf = (n) => cur.n.filter((z) => z.p === n.id); const poids = (n) => Math.max(1, enf(n).reduce((a, z) => a + poids(z), 0)); r.x = 0; r.y = 0; const pose = (n, x, y0, y1, sens) => { n.x = x; n.y = (y0 + y1) / 2; let y = y0; const tot = poids(n); for (const z of enf(n)) { const dy = ((y1 - y0) * poids(z)) / tot; pose(z, x + sens * 225, y, y + dy, sens); y += dy; } }; const l = enf(r); const m = Math.ceil(l.length / 2); for (const [bl, sens] of [[l.slice(0, m), 1], [l.slice(m), -1]]) { const tot = bl.reduce((a, z) => a + poids(z), 0); const H = Math.max(tot * 78, 130); let y = -H / 2; for (const z of bl) { const dy = (H * poids(z)) / tot; pose(z, sens * 255, y, y + dy, sens); y += dy; } } noter(); tout(); }
  function tout() { const X = cur.n.map((n) => n.x); const Y = cur.n.map((n) => n.y); const W = svg.clientWidth || 900; const H = svg.clientHeight || 560; vue.k = Math.max(0.25, Math.min(1.15, W / (Math.max(...X) - Math.min(...X) + 320), (H - 60) / (Math.max(...Y) - Math.min(...Y) + 150))); vue.x = (Math.max(...X) + Math.min(...X)) / 2; vue.y = (Math.max(...Y) + Math.min(...Y)) / 2; dessiner(); }
  // gestes
  let prise = null;
  let dedans = false;
  const doigts = new Map();
  svg.addEventListener('pointerdown', (e) => { dedans = true; doigts.set(e.pointerId, [e.clientX, e.clientY]); svg.setPointerCapture(e.pointerId); const el = e.target.closest?.('.noeud'); prise = { el: el?.dataset.id, x: e.clientX, y: e.clientY, bouge: false, e: 0 }; if (el) { sel = el.dataset.id; dessiner(); panneau(); } svg.focus({ preventScroll: true }); });
  svg.addEventListener('pointermove', (e) => {
    if (!prise || !doigts.has(e.pointerId)) return;
    doigts.set(e.pointerId, [e.clientX, e.clientY]);
    if (doigts.size === 2) { const [p, q] = [...doigts.values()]; const d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (prise.e) vue.k = Math.max(0.25, Math.min(2.5, (vue.k * d) / prise.e)); prise.e = d; cadre(); return; }
    const dx = (e.clientX - prise.x) / vue.k; const dy = (e.clientY - prise.y) / vue.k;
    prise.x = e.clientX; prise.y = e.clientY; prise.bouge = true;
    if (prise.el) { const aller = new Set([prise.el]); let av; do { av = aller.size; for (const z of cur.n) if (aller.has(z.p)) aller.add(z.id); } while (aller.size !== av); for (const n of cur.n) if (aller.has(n.id)) { n.x += dx; n.y += dy; } dessiner(); } else { vue.x -= dx; vue.y -= dy; cadre(); }
  });
  for (const t of ['pointerup', 'pointercancel']) svg.addEventListener(t, (e) => { doigts.delete(e.pointerId); if (prise?.bouge && prise.el) noter(); prise = null; });
  svg.addEventListener('pointerleave', () => { dedans = false; });
  svg.addEventListener('dblclick', (e) => { if (e.target.closest?.('.noeud')) corps.querySelector('input')?.select(); });
  svg.addEventListener('wheel', (e) => { if (!dedans && !e.ctrlKey && !document.fullscreenElement) return; e.preventDefault(); vue.k = Math.max(0.25, Math.min(2.5, vue.k * (e.deltaY < 0 ? 1.1 : 0.9))); cadre(); }, { passive: false });
  svg.addEventListener('keydown', (e) => { const n = noeud(); const f = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] }[e.key]; if (f && n) { e.preventDefault(); n.x += f[0]; n.y += f[1]; noter(); dessiner(); } else if (e.key === 'Enter' && n) { e.preventDefault(); ajouter(); } else if (e.key === 'Delete') { e.preventDefault(); retirer(); } else if (e.key === 'n' && n) { const i = cur.n.indexOf(n); sel = cur.n[(i + 1) % cur.n.length].id; dessiner(); panneau(); } });
  new ResizeObserver(cadre).observe(svg);
  const corps = h('div', { class: 'pile-v' });
  const texte = () => { const l = []; const voir = (n, p) => { l.push(`${'  '.repeat(p)}- ${n.t}`); for (const z of cur.n.filter((x) => x.p === n.id)) voir(z, p + 1); }; voir(cur.n[0], 0); return l.join('\n'); };
  function image() { const X = cur.n.map((n) => n.x); const Y = cur.n.map((n) => n.y); const x = Math.min(...X) - 170; const y = Math.min(...Y) - 80; const W = Math.max(...X) + 170 - x; const H = Math.max(...Y) + 80 - y; const c = svg.cloneNode(true); c.setAttribute('viewBox', `${x} ${y} ${W} ${H}`); c.setAttribute('width', W); c.setAttribute('height', H); c.setAttribute('font-family', 'Segoe UI, sans-serif'); c.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); const im = new Image(); im.onload = () => { const k = h('canvas', { width: W * 2, height: H * 2 }); const z = k.getContext('2d'); z.fillStyle = '#f4f1ea'; z.fillRect(0, 0, k.width, k.height); z.drawImage(im, 0, 0, k.width, k.height); k.toBlob((b) => { const u = URL.createObjectURL(b); h('a', { href: u, download: `${cur.nom || 'carte'}.png` }).click(); setTimeout(() => URL.revokeObjectURL(u), 2000); }); }; im.onerror = () => toast('L’image n’a pas pu être faite.', 'err'); im.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(c))}`; }
  function panneau(ecrire) {
    const n = noeud();
    const i = n ? saisie({ value: n.t, maxlength: 80, oninput: (e) => { n.t = e.target.value || ' '; dessiner(); }, onchange: noter, onkeydown: (e) => { if (e.key === 'Enter') { e.preventDefault(); noter(); if (e.shiftKey && n.p) ajouter(cur.n.find((z) => z.id === n.p)); else ajouter(); } } }) : null;
    const nom = saisie({ value: cur.nom, maxlength: 50, oninput: (e) => { cur.nom = e.target.value; garder(); } });
    const choixCarte = menu(cartes.map((c, k) => [String(k), c.nom || 'Sans nom']), String(cartes.indexOf(cur)), { onchange: (e) => ouvrir(cartes[Number(e.target.value)]) });
    fill(corps, n ? bloc('Cette idée', champ('Texte', i, { aide: 'Entrée : une branche. Maj + Entrée : une idée à côté.' }), h('div', { class: 'lab-couleurs' }, COUL.map((c, k) => h('button', { type: 'button', style: `background:${c}`, 'aria-label': `Couleur ${k + 1}`, 'aria-pressed': String(k === n.c), onclick: () => { const p = (z) => { z.c = k; for (const e of cur.n.filter((y) => y.p === z.id)) p(e); }; if (n.p) p(n); else n.c = k; noter(); dessiner(); panneau(); } }))), h('div', { class: 'rang' }, btn('Ajouter', () => ajouter(), 'plus', 'plein sm'), n.p ? btn('Retirer', retirer, 'trash', 'sm') : null)) : null,
      bloc('La carte', h('div', { class: 'rang' }, btn('Ranger', ranger, 'network', 'sm'), btn('Tout voir', tout, 'max', 'sm'), btn('Annuler', () => { if (!hist.length) return; cur.n = JSON.parse(hist.pop()); der = JSON.stringify(cur.n); if (!noeud()) sel = cur.n[0].id; garder(); dessiner(); panneau(); }, 'undo', 'sm')), h('div', { class: 'rang' }, btn('Image', image, 'image', 'sm'), btn('Texte', () => telecharger(`${cur.nom || 'carte'}.txt`, texte()), 'download', 'sm'), btn('Fiches', () => { const l = cur.n.filter((z) => cur.n.some((y) => y.p === z.id)).map((z) => [z.t, cur.n.filter((y) => y.p === z.id).map((y) => y.t).join(', ')]); versFiches(ctx.user, cur.nom || 'Carte mentale', ctx.m.id, l); }, 'layers', 'sm'))),
      bloc('Mes cartes', champ('Nom', nom), cartes.length > 1 ? champ('Ouvrir', choixCarte) : null, h('div', { class: 'rang' }, Object.keys(MODELES).map((m) => h('button', { class: 'btn sm', type: 'button', onclick: () => { if (cartes.length >= 20) { toast('Vingt cartes au plus.'); return; } const c = { nom: m === 'Vide' ? 'Nouvelle carte' : m, n: MODELES[m]() }; cartes.unshift(c); ouvrir(c); ranger(); garder(); } }, icon('plus'), m))), cartes.length > 1 ? btn('Supprimer cette carte', () => { const k = cartes.indexOf(cur); const c = cur; cartes.splice(k, 1); ouvrir(cartes[0]); garder(); toast('Carte supprimée.', 'info', { label: 'Annuler', fn: () => { cartes.splice(k, 0, c); ouvrir(c); garder(); } }); }, 'trash', 'sm') : null));
    if (ecrire && i) { i.focus(); i.select(); }
  }
  function ouvrir(c) { cur = c; sel = c.n[0].id; hist.length = 0; der = JSON.stringify(c.n); tout(); panneau(); }
  studio(zone, { scene: svg, cls: 'papier', panneau: [corps] });
  ouvrir(cur);
  requestAnimationFrame(() => (cur.n.length > 1 && !mem.v.cartes?.length ? ranger() : tout()));
}
