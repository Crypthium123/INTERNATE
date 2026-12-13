import { h, fill, saisie, champ, choix, nb, alea, pris, btn, carte, lire, resultat, curseur, toile, trait, point, ecrit, repere, quiz, apprendre, formules, ordre, s, tableau, toast, icon, pluriel, melanger } from './kit.js';
import { telecharger, confirmer } from '../core/dom.js';
import { gini } from '../logic/labo.js';
import { DATES, MOTS_HG, MOTS_SES } from '../../data/savoirs.js';

const an = (a) => (a < 0 ? `${-a} av. J.-C.` : String(a));
const themes = [...new Set(DATES.map((d) => d[2]))];
export const frise = (zone) => ordre(zone, [...themes.map((t) => [t, DATES.filter((d) => d[2] === t).map((d) => [d[1], an(d[0])]), 'Du plus ancien au plus récent.']), ['Toute l’histoire', DATES.map((d) => [d[1], an(d[0])]), 'Du plus ancien au plus récent.']]);
export const dates = (zone, ctx) => apprendre(zone, ctx, { items: DATES.map(([a, e, t]) => [an(a), e, t]), nom: 'Dates', question: 'En quelle année ?' });
export const mothg = (zone, ctx) => apprendre(zone, ctx, { items: MOTS_HG, nom: 'Vocabulaire histoire-géo', question: 'Quel est ce mot ?' });
export const motses = (zone, ctx) => apprendre(zone, ctx, { items: MOTS_SES, nom: 'Notions de SES', question: 'Quelle notion ?' });

// ═══ Cartes ═══
const VUES = [['monde', 'Monde'], ['Europe', 'Europe'], ['Afrique', 'Afrique'], ['Asie', 'Asie'], ['Amériques', 'Amériques'], ['regions', 'Régions'], ['departments', 'Départements']];
let GEO = null;
async function carteDe(v) {
  if (v === 'regions' || v === 'departments') { const d = (await (v === 'regions' ? import('../../data/geo/regions.json') : import('../../data/geo/departments.json'))).default; return { vue: d.vue, formes: d.l.map(([n, p]) => ({ nom: n, d: p, joue: !/^(Ville de Paris|Essonne|Hauts-de-Seine|Seine-Saint-Denis|Val-de-Marne|Val-d'Oise|Territoire de Belfort)$/.test(n) })) }; }
  GEO ||= (await import('../../data/geo/monde.json')).default;
  return { vue: '0 0 980 500', formes: GEO.vues[v].map(([k, d, j]) => ({ k, nom: GEO.pays[k]?.[0] || '', d, joue: !!j })) };
}
export async function cartes(zone) {
  let v = 'Europe';
  let mode = 'jeu';
  const corps = h('div', {});
  async function rendre() {
    const { vue, formes } = await carteDe(v);
    const jouables = melanger(formes.filter((f) => f.joue)).slice(0, 20);
    let cible = null;
    let essais = 0;
    let bons = 0;
    let n = 0;
    const consigne = h('p', { class: 'lab-consigne', 'aria-live': 'polite' });
    const chemins = formes.map((f) => { const p = s('path', { d: f.d, class: f.joue ? 'jouable' : '' }); f.el = p; if (f.joue || mode !== 'jeu') { p.addEventListener('click', () => clic(f)); } return p; });
    const suivant = () => {
      if (n >= jouables.length) { cible = null; fill(consigne, h('strong', {}, `${bons} sur ${jouables.length} du premier coup.`), ' ', btn('Rejouer', rendre, 'reset', 'sm')); return; }
      cible = jouables[n++]; essais = 0;
      fill(consigne, 'Où est : ', h('strong', {}, cible.nom), ` ? (${n}/${jouables.length})`);
    };
    const clic = (f) => {
      if (mode !== 'jeu') { for (const p of chemins) p.classList.toggle('choisi', p === f.el); fill(consigne, h('strong', {}, f.nom || 'Territoire'), f.k && GEO.pays[f.k][1] && GEO.pays[f.k][3] ? ` (capitale : ${GEO.pays[f.k][1]})` : ''); return; }
      if (!cible || f.el.classList.contains('ok') || f.el.classList.contains('vu')) return;
      if (f === cible) { f.el.classList.add(essais ? 'vu' : 'ok'); if (!essais) bons += 1; suivant(); } else { essais += 1; f.el.classList.remove('non'); void f.el.getBoundingClientRect(); f.el.classList.add('non'); if (essais >= 3) { cible.el.classList.add('vu'); const r = cible.nom; suivant(); consigne.prepend(`C’était ici : ${r}. `); } else fill(consigne, `Non, c’est ${f.nom}. Où est : `, h('strong', {}, cible.nom), ' ?'); }
    };
    const svg = s('svg', { viewBox: vue, class: 'lab-carte', role: 'group', 'aria-label': `Carte : ${VUES.find((x) => x[0] === v)[1]}` }, chemins);
    fill(corps, consigne, h('div', { class: 'lab-planche' }, svg), /^(reg|dep)/.test(v) ? h('p', { class: 'discret petit', style: 'margin-top:8px' }, 'Fond de carte : svg-maps, licence CC BY-NC 4.0. France métropolitaine.') : h('p', { class: 'discret petit', style: 'margin-top:8px' }, 'Fond de carte simplifié : Natural Earth. Les plus petits pays n’y sont pas.'));
    if (mode === 'jeu') suivant(); else consigne.textContent = 'Touche la carte pour lire le nom.';
  }
  fill(zone, h('div', { class: 'lab-barre' }, choix([['jeu', 'Me tester'], ['voir', 'Apprendre']], mode, (x) => { mode = x; rendre(); }, 'Mode')), h('div', { style: 'margin-bottom:16px' }, choix(VUES, v, (x) => { v = x; rendre(); }, 'Carte')), corps);
  await rendre();
}
export async function capitales(zone, ctx) {
  GEO ||= (await import('../../data/geo/monde.json')).default;
  const items = Object.values(GEO.pays).filter((p) => p[1] && p[2] && p[3]).map((p) => [p[1], p[0], p[2]]).sort((a, b) => a[1].localeCompare(b[1], 'fr'));
  apprendre(zone, ctx, { items, nom: 'Capitales', question: 'Quelle est la capitale de ce pays ?' });
}

// ═══ Croquis ═══
const COUL = ['#e8352b', '#f28c28', '#f5c518', '#2e9e5b', '#2f6fd0', '#7c3aed', '#141417', '#8a5a2b'];
export async function croquis(zone, ctx) {
  const mem = ctx.memoire('croquis', { titre: 'Mon croquis', fond: 'monde', objets: [], legende: {} });
  const d = mem.v;
  if (!Array.isArray(d.objets)) d.objets = [];
  let outil = 'point';
  let coul = COUL[0];
  let enCours = null;
  const couche = s('g', {});
  const svg = s('svg', { class: 'lab-croquis', role: 'img', 'aria-label': 'Croquis' });
  const leg = h('div', { class: 'lab-legendes' });
  const NOMS = { point: 'Point', zone: 'Zone', fleche: 'Flèche', texte: 'Texte' };
  const pos = (e) => { const m = svg.getScreenCTM().inverse(); const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m); return [Math.round(p.x), Math.round(p.y)]; };
  const forme = (o) => {
    const [a, b] = [o.p[0], o.p.at(-1)];
    if (o.t === 'point') return s('circle', { cx: a[0], cy: a[1], r: 9, fill: o.c, stroke: '#fff', 'stroke-width': 2 });
    if (o.t === 'zone') return s('path', { d: `M${o.p.map((x) => x.join(' ')).join('L')}Z`, fill: o.c, 'fill-opacity': 0.45, stroke: o.c, 'stroke-width': 2 });
    if (o.t === 'texte') { const e = s('text', { x: a[0], y: a[1], fill: o.c, 'font-size': 18, 'font-weight': 700, 'font-family': 'sans-serif', stroke: '#fff', 'stroke-width': 4, 'paint-order': 'stroke' }); e.textContent = o.x; return e; }
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]); const t = (k) => `${b[0] - 18 * Math.cos(ang + k)} ${b[1] - 18 * Math.sin(ang + k)}`;
    return s('path', { d: `M${a.join(' ')}L${b.join(' ')}M${t(0.5)}L${b.join(' ')}L${t(-0.5)}`, fill: 'none', stroke: o.c, 'stroke-width': 6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
  };
  const dessiner = () => couche.replaceChildren(...d.objets.map(forme), ...(enCours ? [forme(enCours)] : []));
  const cles = () => [...new Set(d.objets.filter((o) => o.t !== 'texte').map((o) => `${o.t}|${o.c}`))];
  const legendes = () => fill(leg, cles().map((k) => { const [t, c] = k.split('|'); const i = saisie({ maxlength: 80, value: d.legende[k] || '', placeholder: `${NOMS[t]} : sa signification`, 'aria-label': `Légende : ${NOMS[t]}`, oninput: () => { d.legende[k] = i.value; mem.ecrire(); } }); return h('div', { class: 'rang lab-ligne' }, h('span', { class: `lab-signe ${t}`, style: `--s:${c}` }, t === 'fleche' ? '→' : ''), i); }), cles().length ? null : h('p', { class: 'discret' }, 'La légende se crée toute seule quand tu dessines.'));
  const fini = () => { mem.ecrire(); dessiner(); legendes(); };
  svg.style.touchAction = 'none';
  svg.addEventListener('pointerdown', (e) => { const p = pos(e); if (outil === 'texte') { const x = window.prompt('Le texte à écrire :')?.trim(); if (x) { d.objets.push({ t: 'texte', c: coul, p: [p], x: x.slice(0, 60) }); fini(); } return; } if (outil === 'point') { d.objets.push({ t: 'point', c: coul, p: [p] }); fini(); return; } svg.setPointerCapture(e.pointerId); enCours = { t: outil, c: coul, p: [p, p] }; });
  svg.addEventListener('pointermove', (e) => { if (!enCours) return; const p = pos(e); if (enCours.t === 'fleche') enCours.p[1] = p; else { const q = enCours.p.at(-1); if (Math.hypot(p[0] - q[0], p[1] - q[1]) > 5) enCours.p.push(p); } dessiner(); });
  const lacher = () => { if (!enCours) return; const o = enCours; enCours = null; const l = o.p; if (o.t === 'fleche' ? Math.hypot(l[1][0] - l[0][0], l[1][1] - l[0][1]) > 12 : l.length > 4) d.objets.push(o); fini(); };
  svg.addEventListener('pointerup', lacher);
  svg.addEventListener('pointercancel', lacher);
  async function fond() { const { vue, formes } = await carteDe(d.fond); svg.setAttribute('viewBox', vue); svg.replaceChildren(s('rect', { x: -10, y: -10, width: 1100, height: 700, fill: '#eaf4fb' }), ...formes.map((f) => s('path', { d: f.d, fill: '#fff', stroke: '#9a9aa6', 'stroke-width': 0.8 })), couche); dessiner(); }
  async function exporter() {
    const [, , w, ht] = svg.getAttribute('viewBox').split(' ').map(Number);
    const c = svg.cloneNode(true); c.setAttribute('width', w * 2); c.setAttribute('height', ht * 2); c.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    const img = new Image();
    img.src = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(c)], { type: 'image/svg+xml' }));
    try { await img.decode(); } catch { toast('L’image n’a pas pu être créée.', 'err'); return; }
    const l = cles(); const cv = h('canvas', { width: w * 2, height: ht * 2 + 110 + Math.ceil(l.length / 2) * 50 }); const x = cv.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, cv.width, cv.height); x.fillStyle = '#141417'; x.font = 'bold 42px sans-serif'; x.fillText(d.titre, 30, 58); x.drawImage(img, 0, 80, w * 2, ht * 2); x.font = '28px sans-serif';
    l.forEach((k, i) => { const [t, co] = k.split('|'); const [a, b] = [30 + (i % 2) * w, ht * 2 + 125 + Math.floor(i / 2) * 50]; x.fillStyle = co; if (t === 'point') { x.beginPath(); x.arc(a + 16, b - 9, 13, 0, 7); x.fill(); } else if (t === 'zone') x.fillRect(a, b - 25, 36, 28); else { x.font = 'bold 40px sans-serif'; x.fillText('→', a, b + 2); x.font = '28px sans-serif'; } x.fillStyle = '#141417'; x.fillText(d.legende[k] || '', a + 54, b, w - 70); });
    cv.toBlob((b) => telecharger(`${d.titre || 'croquis'}.png`, b));
    URL.revokeObjectURL(img.src);
  }
  const titre = saisie({ value: d.titre, maxlength: 80, oninput: () => { d.titre = titre.value; mem.ecrire(); } });
  const pal = h('div', { class: 'lab-couleurs', role: 'group', 'aria-label': 'Couleur' }, COUL.map((c) => h('button', { type: 'button', style: `background:${c}`, 'aria-label': `Couleur ${c}`, 'aria-pressed': String(c === coul), onclick: (e) => { coul = c; for (const b of pal.children) b.setAttribute('aria-pressed', String(b === e.currentTarget)); } })));
  fill(zone, h('div', { class: 'carte form', style: 'margin-bottom:16px' }, champ('Titre', titre), choix(VUES.filter((x) => x[0] !== 'departments'), d.fond, async (v) => { if (d.objets.length && !(await confirmer('Changer de fond ?', 'Ton croquis sera effacé.', { ok: 'Changer', danger: true }))) { rangFond.set(d.fond); return; } d.fond = v; d.objets = []; d.legende = {}; fini(); fond(); }, 'Fond de carte'), h('div', { class: 'rang' }, choix([['point', 'Point'], ['zone', 'Zone'], ['fleche', 'Flèche'], ['texte', 'Texte']], outil, (v) => { outil = v; }, 'Outil'), pal)), h('div', { class: 'lab-planche' }, svg), h('div', { class: 'rang', style: 'margin:14px 0' }, btn('Annuler', () => { d.objets.pop(); fini(); }, 'undo'), btn('Tout effacer', async () => { if (await confirmer('Tout effacer ?', 'Ton croquis sera vide.', { ok: 'Effacer', danger: true })) { d.objets = []; d.legende = {}; fini(); } }, 'trash'), btn('Enregistrer en image', exporter, 'download', 'plein')), carte('Légende', leg));
  const rangFond = zone.querySelectorAll('.choix')[0];
  await fond();
  legendes();
}

// ═══ Marché ═══
export function marche(zone) {
  const D = curseur('Demande', { min: 60, max: 140, val: 100 }, () => maj());
  const O = curseur('Offre', { min: -20, max: 60, val: 10 }, () => maj());
  const T = curseur('Taxe par produit', { min: 0, max: 40, val: 0, unite: '€' }, () => maj());
  const out = h('div', { class: 'resumes' });
  const expl = h('p', { class: 'lab-rendu ok' });
  const eq = (t) => { const q = Math.max(0, (D.val - t - O.val) / 1.8); return { q, p: D.val - q, o: O.val + 0.8 * q }; };
  const d = toile((x, W, H, c) => {
    const { X, Y } = repere(x, W, H, c, { x0: 0, x1: 100, y0: 0, y1: 140, nx: 'quantité', ny: 'prix (€)' });
    const e = eq(T.val);
    x.save(); x.beginPath(); x.rect(44, 22, W - 60, H - 52); x.clip();
    trait(x, '#6d8dff', 4, [[X(0), Y(D.val)], [X(100), Y(D.val - 100)]]);
    trait(x, '#ff6b5e', 4, [[X(0), Y(O.val)], [X(100), Y(O.val + 80)]], T.val ? [8, 7] : undefined);
    if (T.val) trait(x, '#ff6b5e', 4, [[X(0), Y(O.val + T.val)], [X(100), Y(O.val + T.val + 80)]]);
    trait(x, c('encre2'), 1.5, [[X(0), Y(e.p)], [X(e.q), Y(e.p)], [X(e.q), Y(0)]], [5, 5]);
    x.restore();
    point(x, '#ffd43b', X(e.q), Y(e.p), 8);
    ecrit(x, '#6d8dff', 'Demande', X(Math.min(88, D.val - 8)), Y(Math.max(8, D.val - Math.min(88, D.val - 8))) - 10, 'center'); ecrit(x, '#ff6b5e', 'Offre', X(84), Math.max(34, Y(O.val + T.val + 67) - 12), 'center');
  }, { hauteur: 400, label: 'Courbes d’offre et de demande' });
  function maj() { const e = eq(T.val); const z = eq(0); fill(out, resultat('Prix', `${nb(e.p, 3)} €`, null, 't-jaune'), resultat('Quantité', nb(e.q, 3), null, 't-bleu'), T.val ? resultat('Recette de l’État', `${nb(T.val * e.q, 4)} €`, null, 't-vert') : null); expl.textContent = T.val ? `La taxe de ${T.val} € fait monter le prix de ${nb(e.p - z.p, 3)} € : les acheteurs paient cette part, les vendeurs le reste (${nb(T.val - (e.p - z.p), 3)} €).` : 'Là où les courbes se croisent : c’est l’équilibre. Bouge les curseurs pour voir le prix changer.'; d.redessine(); }
  fill(zone, h('div', { class: 'deux g' }, carte(null, d.el, expl), h('div', { class: 'pile-v' }, carte('Réglages', D, O, T), out)));
  maj();
}
export const variations = (zone) => formules(zone, [
  ['Taux de variation', 't = (VA − VD) / VD × 100', 't', (x) => ((x.A - x.D) / x.D) * 100, { t: 'Taux (%)', D: 'Valeur de départ', A: 'Valeur d’arrivée' }, 'Évolutions'],
  ['Coefficient multiplicateur', 'CM = VA / VD', 'c', (x) => x.A / x.D, { c: 'Coefficient', D: 'Valeur de départ', A: 'Valeur d’arrivée' }, 'Évolutions'],
  ['Du taux au coefficient', 'CM = 1 + t / 100', 'c', (x) => 1 + x.t / 100, { c: 'Coefficient', t: 'Taux (%)' }, 'Évolutions'],
  ['Deux évolutions de suite', 'T = (1 + t₁)(1 + t₂) − 1', 'T', (x) => ((1 + x.a / 100) * (1 + x.b / 100) - 1) * 100, { T: 'Taux global (%)', a: 'Premier taux (%)', b: 'Second taux (%)' }, 'Évolutions'],
  ['Évolution réciproque', 'pour revenir au départ', 'r', (x) => (1 / (1 + x.t / 100) - 1) * 100, { r: 'Taux réciproque (%)', t: 'Taux (%)' }, 'Évolutions'],
  ['Taux moyen', 'TCAM sur n années', 'm', (x) => ((x.A / x.D) ** (1 / x.n) - 1) * 100, { m: 'Taux moyen par an (%)', D: 'Valeur de départ', A: 'Valeur d’arrivée', n: 'Nombre d’années' }, 'Évolutions'],
  ['Indice base 100', 'I = VA / VD × 100', 'I', (x) => (x.A / x.D) * 100, { I: 'Indice', D: 'Valeur de l’année de base', A: 'Valeur de l’année' }, 'Parts et indices'],
  ['Part en pourcentage', 'p = partie / total × 100', 'p', (x) => (x.a / x.b) * 100, { p: 'Part (%)', a: 'Partie', b: 'Total' }, 'Parts et indices'],
  ['Valeur réelle', 'réelle = nominale / indice des prix × 100', 'r', (x) => (x.n / x.i) * 100, { r: 'Valeur réelle', n: 'Valeur nominale', i: 'Indice des prix' }, 'Parts et indices'],
  ['Élasticité-prix', 'e = variation demande / variation prix', 'e', (x) => x.q / x.p, { e: 'Élasticité', q: 'Variation de la demande (%)', p: 'Variation du prix (%)' }, 'Économie'],
  ['Valeur ajoutée', 'VA = production − consommations', 'V', (x) => x.P - x.C, { V: 'Valeur ajoutée', P: 'Production', C: 'Consommations intermédiaires' }, 'Économie'],
  ['Productivité', 'par tête', 'p', (x) => x.V / x.n, { p: 'Productivité', V: 'Valeur ajoutée', n: 'Nombre de travailleurs' }, 'Économie'],
  ['Taux de chômage', 'chômeurs / actifs × 100', 't', (x) => (x.c / x.a) * 100, { t: 'Taux (%)', c: 'Chômeurs', a: 'Population active' }, 'Économie'],
  ['Profit', 'π = recettes − coûts', 'p', (x) => x.P * x.q - x.C, { p: 'Profit', P: 'Prix', q: 'Quantité', C: 'Coût total' }, 'Économie'],
]);
export function graphiques(zone) {
  const SU = [['Population d’une ville', 'milliers d’habitants', 40, 220], ['Production d’une usine', 'milliers de pièces', 20, 150], ['Chômage dans une région', 'milliers de personnes', 30, 120], ['Émissions de CO₂ d’un pays', 'millions de tonnes', 100, 400], ['Ventes de vélos', 'milliers', 10, 90]];
  quiz(zone, () => {
    const [nom, un, lo, hi] = pris(SU);
    const a0 = alea(1990, 2010); const pas = pris([2, 5]);
    let v = alea(lo, hi);
    const l = Array.from({ length: 6 }, (_, i) => { if (i) v = Math.max(5, Math.round((v * (100 + pris([-25, -20, -10, -5, 5, 10, 20, 25, 30]))) / 100)); return [a0 + i * pas, v]; });
    const barres = Math.random() < 0.5;
    const d = toile((x, W, H, c) => { const { X, Y } = repere(x, W, H, c, { x0: a0 - pas * 0.6, x1: a0 + pas * 5.6, y0: 0, y1: Math.max(...l.map((p) => p[1])) * 1.15, ny: un }); if (barres) l.forEach(([a, b]) => { x.fillStyle = '#ff84c0'; const w = (X(a0 + pas) - X(a0)) * 0.6; x.beginPath(); x.roundRect(X(a) - w / 2, Y(b), w, Y(0) - Y(b), 6); x.fill(); }); else { trait(x, '#ff84c0', 4, l.map(([a, b]) => [X(a), Y(b)])); } l.forEach(([a, b]) => { if (!barres) point(x, '#ff84c0', X(a), Y(b)); ecrit(x, c('encre'), String(b), X(a), Y(b) - 11, 'center'); }); }, { hauteur: 320, label: `${nom} : ${l.map((p) => `${p[0]}, ${p[1]}`).join(' ; ')}` });
    const [i, j] = (() => { const p = alea(0, 4); return [p, alea(p + 1, 5)]; })();
    const [x, y] = [l[i], l[j]];
    const taux = ((y[1] - x[1]) / x[1]) * 100;
    const t = (q, att, tol, unite, exp) => ({ q: `${nom} (${un})\n${q}`, attendu: att, tol, unite, exp, montre: `${nb(att, 4)}${unite ? ` ${unite}` : ''}`, visuel: h('div', { class: 'carte', style: 'margin-bottom:16px' }, d.el), apres: d.redessine });
    return pris([
      () => t(`Quel est le taux de variation entre ${x[0]} et ${y[0]} ? (arrondi à l’unité)`, taux, 1, '%', `(${y[1]} − ${x[1]}) / ${x[1]} × 100 ≈ ${nb(taux, 4)} %`),
      () => t(`Par combien la valeur a-t-elle été multipliée entre ${x[0]} et ${y[0]} ? (au centième)`, y[1] / x[1], 0.011, '', `${y[1]} / ${x[1]} ≈ ${nb(y[1] / x[1], 3)}`),
      () => t(`De combien la valeur a-t-elle changé entre ${x[0]} et ${y[0]} ? (négatif si elle baisse)`, y[1] - x[1], 0.01, '', `${y[1]} − ${x[1]}`),
      () => t(`Base 100 en ${x[0]} : quel est l’indice en ${y[0]} ? (arrondi à l’unité)`, (y[1] / x[1]) * 100, 1, '', `${y[1]} / ${x[1]} × 100`),
    ])();
  });
}
export function lorenz(zone) {
  const t = saisie({ value: '3 ; 5 ; 6 ; 7 ; 8 ; 10 ; 11 ; 13 ; 15 ; 22', oninput: () => maj() });
  let l = [];
  const out = h('div', { class: 'pile-v' });
  const d = toile((x, W, H, c) => { if (l.length < 2) return; const { X, Y } = repere(x, W, H, c, { x0: 0, x1: 100, y0: 0, y1: 100, nx: '% de la population', ny: '% des revenus' }); const som = l.reduce((a, b) => a + b, 0); let cu = 0; const pts = [[0, 0], ...l.map((v, i) => { cu += v; return [((i + 1) / l.length) * 100, (cu / som) * 100]; })]; x.fillStyle = 'rgba(255,132,192,.3)'; x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(X(a), Y(b)) : x.moveTo(X(a), Y(b)))); x.closePath(); x.fill(); trait(x, c('encre2'), 2, [[X(0), Y(0)], [X(100), Y(100)]], [7, 6]); trait(x, '#ff84c0', 4, pts.map(([a, b]) => [X(a), Y(b)])); }, { hauteur: 400, label: 'Courbe de Lorenz' });
  function maj() { l = t.value.split(/[;\s]+/).map(lire).filter((v) => v !== null && v >= 0).sort((a, b) => a - b); if (l.length < 2 || !l.some(Boolean)) { l = []; fill(out, h('p', { class: 'discret' }, 'Entre au moins deux valeurs.')); d.redessine(); return; } const g = gini(l); fill(out, resultat('Indice de Gini', nb(g, 3), g < 0.25 ? 'Société très égalitaire' : g < 0.35 ? 'Inégalités modérées' : g < 0.45 ? 'Inégalités fortes' : 'Inégalités très fortes', 't-rose'), carte(null, h('p', {}, `Le groupe le plus riche touche ${nb((l.at(-1) / l.reduce((a, b) => a + b, 0)) * 100, 3)} % du total, le plus pauvre ${nb((l[0] / l.reduce((a, b) => a + b, 0)) * 100, 3)} %.`), h('p', { class: 'discret petit' }, '0 : tout le monde a pareil. 1 : une seule personne a tout. Plus la courbe s’éloigne de la diagonale, plus c’est inégal.'))); d.redessine(); }
  fill(zone, h('div', { class: 'carte', style: 'margin-bottom:16px' }, champ('Les parts de chaque groupe', t, { aide: 'Par exemple dix nombres pour dix déciles.' })), h('div', { class: 'deux g' }, carte(null, d.el), out));
  maj();
}
export { icon, pluriel, tableau };
