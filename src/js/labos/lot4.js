// Quatrième lot d'outils : lettres, langues, histoire-géo, arts, sport, santé, informatique.
import { h, fill, choix, saisie, champ, nb, btn, carte, curseur, resultat, toile, trait, point, ecrit, repere, rendreLigne, tableau, parler } from './kit.js';
import * as M from '../logic/lot4.js';

const ar = (v, c = 3) => (Number.isFinite(v) ? nb(Number(v.toPrecision(c))) : '–');
const K = (t) => rendreLigne(t);
const rangee = (...c) => h('div', { class: 'duo trio' }, ...c);
const petit = (t) => h('span', { class: 'gn-petit' }, t);
const calme = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.anim === 'non';
const hm = (x) => `${String(x.h).padStart(2, '0')} h ${String(x.m).padStart(2, '0')}`;
function boucle(el, fn) { const tour = () => { if (!el.isConnected) return; if (!document.hidden) fn(); requestAnimationFrame(tour); }; requestAnimationFrame(tour); }
function parties(zone, mem, liste, MODES) {
  const corps = h('div', {});
  const lancer = (k) => { mem.v.mode = k; mem.ecrire(); MODES[k](corps); };
  const k0 = MODES[mem.v.mode] ? mem.v.mode : liste[0][0];
  fill(zone, h('div', { class: 'lab-barre' }, choix(liste, k0, lancer, 'Partie')), h('div', { style: 'margin-top:16px' }, corps));
  lancer(k0);
}

// ═══ Arbre de probabilités ═══
export function arbreproba(zone, ctx) {
  const mem = ctx.memoire('arbreproba', { pA: 0.01, pBA: 0.99, pBnA: 0.05, nA: 'malade', nB: 'test positif' });
  const v = mem.v;
  const res = h('div', {});
  const g = toile((x, W, H, c) => {
    const r = M.arbre(v.pA, v.pBA, v.pBnA);
    const R = [30, H / 2]; const A = [W * 0.36, H * 0.27]; const nA = [W * 0.36, H * 0.73];
    const F = [[W * 0.7, H * 0.12, 'B', r.AB], [W * 0.7, H * 0.4, 'non B', r.AnB], [W * 0.7, H * 0.6, 'B', r.nAB], [W * 0.7, H * 0.88, 'non B', r.nAnB]];
    const br = (P, Q, p, haut) => { trait(x, c('encre3'), Math.max(1.2, 1 + 5 * p), [P, Q]); const m = [(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2]; x.fillStyle = c('feuille'); x.fillRect(m[0] - 22, m[1] - 10, 44, 18); ecrit(x, '#ffd43b', ar(p, 3), m[0], m[1] + 4, 'center'); void haut; };
    br(R, A, v.pA); br(R, nA, 1 - v.pA);
    br(A, F[0], v.pBA); br(A, F[1], 1 - v.pBA); br(nA, F[2], v.pBnA); br(nA, F[3], 1 - v.pBnA);
    x.font = '700 14px system-ui';
    ecrit(x, c('encre'), 'A', A[0], A[1] - 12, 'center'); ecrit(x, c('encre'), 'non A', nA[0], nA[1] + 22, 'center');
    F.forEach(([fx, fy, n, p], i) => { ecrit(x, c('encre'), n, fx + 8, fy + 5); x.font = '12px system-ui'; ecrit(x, i === 0 ? '#3ecf7f' : c('encre2'), `P = ${ar(p, 3)}`, fx + 56, fy + 5); x.font = '700 14px system-ui'; });
    x.font = '12px system-ui';
  }, { hauteur: 340, label: 'Arbre pondéré à deux niveaux' });
  const maj = () => {
    mem.ecrire(); g.redessine();
    const r = M.arbre(v.pA, v.pBA, v.pBnA);
    fill(res, rangee(resultat(`P(${v.nB || 'B'})`, ar(r.B, 4), 'Formule des probabilités totales : on additionne les deux chemins qui mènent à B.'), resultat(`P(${v.nA || 'A'} sachant ${v.nB || 'B'})`, ar(r.AsiB, 4), K('$P_B(A) = \\dfrac{P(A \\cap B)}{P(B)}$ (Bayes)'), 't-rouge'), resultat('Sur 10 000 personnes', petit(`${Math.round(r.AB * 1e4)} vrais ${v.nB || 'B'} pour ${Math.round(r.nAB * 1e4)} faux`), 'Un test fiable peut donner surtout des faux positifs si la maladie est rare !', 't-orange')));
  };
  const ch = (k, ph) => { const i = saisie({ value: v[k], placeholder: ph, 'aria-label': ph }); i.oninput = () => { v[k] = i.value.trim(); maj(); }; return i; };
  fill(zone, h('div', { class: 'deux' }, carte('Les probabilités', h('div', { class: 'duo' }, champ('Événement A', ch('nA', 'A')), champ('Événement B', ch('nB', 'B'))), curseur('P(A)', { min: 0.001, max: 0.999, pas: 0.001, val: v.pA }, (x) => { v.pA = x; maj(); }), curseur('P(B sachant A)', { min: 0, max: 1, pas: 0.01, val: v.pBA }, (x) => { v.pBA = x; maj(); }), curseur('P(B sachant non A)', { min: 0, max: 1, pas: 0.01, val: v.pBnA }, (x) => { v.pBnA = x; maj(); })), carte('L’arbre', g.el)), res);
  maj();
}

// ═══ Complexité ═══
export function complexite(zone, ctx) {
  const mem = ctx.memoire('complexite', { n: 1000, ops: 9 });
  const v = mem.v;
  const res = h('div', {});
  const cols = ['#3ecf7f', '#4cc3f7', '#6d8dff', '#ffd43b', '#f3a33a', '#ff6b5e'];
  const g = toile((x, W, H, c) => {
    const nmax = 40;
    const { X, Y } = repere(x, W, H, c, { x0: 0, x1: nmax, y0: 0, y1: 400, nx: 'n', ny: 'opérations' });
    M.COMPLEXITES.forEach(([nom, f], i) => { const P = []; for (let n = 1; n <= nmax; n += 0.25) { const y = f(n); if (y > 420) break; P.push([X(n), Y(y)]); } trait(x, cols[i], 3, P); const d = P.at(-1); if (d) ecrit(x, cols[i], nom, d[0] + 4, Math.max(14, d[1])); });
  }, { hauteur: 320, label: 'Croissance des complexités usuelles' });
  const maj = () => {
    mem.ecrire(); g.redessine();
    const ops = 10 ** v.ops; const n = v.n;
    fill(res, carte(`Pour n = ${nb(n)} données, à ${nb(ops)} opérations par seconde`, tableau(['Complexité', 'Exemple', 'Opérations', 'Durée'], M.COMPLEXITES.map(([nom, f, ex]) => [nom, ex, f(n) > 1e15 ? `≈ 10^${Math.round(Math.log10(2) * n)}` : nb(Math.round(f(n))), M.lisible(M.duree(f, n, ops))]))),
      h('p', { class: 'discret' }, 'Un algorithme en O(n log n) traite un million de données en une fraction de seconde ; en O(n²), il lui faut mille fois plus. Un meilleur ordinateur ne rattrape jamais un mauvais algorithme.'));
  };
  fill(zone, h('div', { class: 'deux' }, carte('Les réglages', curseur('Taille des données n', { min: 1, max: 1000000, val: v.n }, (x) => { v.n = x; maj(); }), h('div', { class: 'rang' }, [10, 100, 1000, 1e6].map((k) => btn(nb(k), () => { v.n = k; mem.ecrire(); complexite(zone, ctx); }, null, 'sm'))), curseur('Vitesse de l’ordinateur (10^…)', { min: 3, max: 12, val: v.ops, unite: 'op/s' }, (x) => { v.ops = x; maj(); })), carte('Les courbes', g.el)), res);
  maj();
}

// ═══ Expressions régulières ═══
const MOTIFS = [['Nombres', '\\d+'], ['Mots en majuscule', '\\b[A-ZÉ]\\w*'], ['E-mails', '[\\w.+-]+@[\\w-]+\\.[\\w.]+'], ['Dates jj/mm/aaaa', '(\\d{2})/(\\d{2})/(\\d{4})'], ['Téléphones', '0\\d( ?\\d{2}){4}'], ['Mots de 7 lettres ou plus', '\\b\\p{L}{7,}\\b']];
export function regex(zone, ctx) {
  const mem = ctx.memoire('regex', { motif: '\\d+', drapeaux: 'u', texte: 'Le 14/07/1789, Paris comptait environ 600 000 habitants.\nÉcris à contact@exemple.fr ou appelle le 01 23 45 67 89.\nRendez-vous le 03/12/2026 à 18 h.' });
  const v = mem.v;
  const res = h('div', {});
  const vue = h('pre', { class: 'rx-vue', 'aria-live': 'polite' });
  const maj = () => {
    mem.ecrire();
    const t = v.texte.slice(0, 8000); const r = M.tester(v.motif, v.drapeaux, t);
    if (r.erreur) { fill(vue, t); fill(res, resultat('Motif invalide', petit(r.erreur), 'Vérifie les parenthèses, crochets et barres obliques.', 't-rouge')); return; }
    const morceaux = []; let k = 0;
    r.res.forEach((m, j) => { if (m.i > k) morceaux.push(t.slice(k, m.i)); morceaux.push(h('mark', { class: `rx-m rx-${j % 2}`, title: m.groupes.length ? `Groupes : ${m.groupes.join(' | ')}` : '' }, m.t || '∅')); k = m.i + m.t.length; });
    morceaux.push(t.slice(k));
    fill(vue, morceaux);
    fill(res, rangee(resultat('Correspondances', String(r.res.length), r.res.length >= 500 ? 'Arrêté à 500.' : ''), resultat('Première', petit(r.res[0]?.t || '–'), r.res[0]?.groupes.length ? `Groupes : ${r.res[0].groupes.join(' | ')}` : '', 't-bleu'), resultat('En JavaScript', petit(`/${v.motif}/${v.drapeaux}`), 'En Python : re.findall(r"…", texte)', 't-vert')),
      r.res.length ? carte('Liste', tableau(['N°', 'Trouvé', 'Position', 'Groupes'], r.res.slice(0, 30).map((m, j) => [String(j + 1), m.t || '(vide)', String(m.i), m.groupes.join(' | ') || '–']))) : null);
  };
  const mo = saisie({ value: v.motif, 'aria-label': 'Motif de l’expression régulière', spellcheck: 'false', class: 'saisie rx-motif' }); mo.oninput = () => { v.motif = mo.value; maj(); };
  const tx = saisie({ rows: 6, value: v.texte, 'aria-label': 'Texte à analyser', spellcheck: 'false' }); tx.oninput = () => { v.texte = tx.value; maj(); };
  const dr = h('div', { class: 'cats' }, [['i', 'i : majuscules = minuscules'], ['m', 'm : multiligne'], ['u', 'u : Unicode (accents)'], ['s', 's : le point prend les retours à la ligne']].map(([d, nom]) => h('button', { type: 'button', 'aria-pressed': String(v.drapeaux.includes(d)), onclick: (e) => { v.drapeaux = v.drapeaux.includes(d) ? v.drapeaux.replace(d, '') : v.drapeaux + d; e.currentTarget.setAttribute('aria-pressed', String(v.drapeaux.includes(d))); maj(); } }, nom)));
  fill(zone, h('div', { class: 'deux' }, carte('Le motif', mo, dr, h('p', { class: 'lab-h3' }, 'Exemples'), h('div', { class: 'rang' }, MOTIFS.map(([nom, m]) => btn(nom, () => { v.motif = m; mo.value = m; maj(); }, null, 'sm'))), h('p', { class: 'discret' }, '\\d chiffre · \\w lettre ou chiffre · \\s espace · . n’importe quoi · + une fois ou plus · * zéro ou plus · ? optionnel · {2,4} entre 2 et 4 fois · [abc] un des caractères · ( ) groupe · ^ début · $ fin.')), carte('Le texte', tx, h('p', { class: 'lab-h3' }, 'Ce qui est trouvé'), vue)), res);
  maj();
}

// ═══ Modes de scrutin ═══
const PARTIS = [['Bleu', '#6d8dff'], ['Rouge', '#ff6b5e'], ['Vert', '#3ecf7f'], ['Jaune', '#ffd43b'], ['Violet', '#b48cff']];
export function scrutins(zone, ctx) {
  const mem = ctx.memoire('scrutins', { voix: [38, 27, 18, 11, 6], sieges: 30, seuil: 5 });
  const v = mem.v;
  const res = h('div', {});
  const methodes = () => {
    const V = v.voix.map((x) => x * 1000);
    return [['Majoritaire (le premier prend tout)', M.majoritaire(V, v.sieges)], [`Proportionnelle, plus fort reste (seuil ${v.seuil} %)`, M.plusFortReste(M.avecSeuil(V, v.seuil), v.sieges)], [`Proportionnelle, D’Hondt (seuil ${v.seuil} %)`, M.dHondt(M.avecSeuil(V, v.seuil), v.sieges)], [`Prime majoritaire (municipales, seuil ${v.seuil} %)`, M.prime(V, v.sieges, v.seuil)]];
  };
  const g = toile((x, W, H, c) => {
    const L = methodes(); const lh = (H - 10) / L.length;
    L.forEach(([nom, s], k) => {
      const y = 6 + k * lh; ecrit(x, c('encre'), nom, 6, y + 14);
      // hémicycle en barre : un carré par siège
      let pos = 0; const larg = (W - 12) / v.sieges;
      s.forEach((n, i) => { x.fillStyle = PARTIS[i][1]; for (let j = 0; j < n; j++) { x.beginPath(); x.roundRect(6 + (pos + j) * larg + 1, y + 22, Math.max(2, larg - 2), lh - 34, 3); x.fill(); } pos += n; });
      const maj = v.sieges / 2; trait(x, c('encre'), 1.5, [[6 + maj * larg, y + 18], [6 + maj * larg, y + lh - 8]], [3, 3]);
    });
  }, { hauteur: 340, label: 'Répartition des sièges selon chaque mode de scrutin' });
  const maj = () => {
    mem.ecrire(); g.redessine();
    const T = v.voix.reduce((s, x) => s + x, 0); const L = methodes();
    fill(res, carte('Les sièges', tableau(['Liste', '% des voix', ...L.map(([n]) => n.split(' (')[0])], v.voix.map((x, i) => [PARTIS[i][0], `${ar((100 * x) / T, 3)} %`, ...L.map(([, s]) => String(s[i]))]))),
      h('p', { class: 'discret' }, `Majorité absolue : ${Math.floor(v.sieges / 2) + 1} sièges (le trait pointillé). Le même vote peut donner une assemblée très différente selon la règle : la proportionnelle représente mieux, le majoritaire dégage plus facilement une majorité.`));
  };
  fill(zone, h('div', { class: 'deux' }, carte('Les voix', v.voix.map((x, i) => curseur(`Liste ${PARTIS[i][0]}`, { min: 0, max: 100, val: x, unite: 'k voix' }, (y) => { v.voix[i] = y; maj(); })), h('div', { class: 'duo' }, curseur('Sièges à pourvoir', { min: 5, max: 100, val: v.sieges }, (y) => { v.sieges = y; maj(); }), curseur('Seuil', { min: 0, max: 15, val: v.seuil, unite: '%' }, (y) => { v.seuil = y; maj(); }))), carte('Les assemblées', g.el)), res);
  maj();
}

// ═══ Pyramide des âges ═══
const PROFILS = [['Stade 1-2 : forte natalité', 6.5, 90, 58], ['Stade 3 : transition', 3, 30, 70], ['Stade 4 : faible natalité', 1.8, 4, 82], ['Vieillissement marqué', 1.3, 2, 85]];
export function pyramide(zone, ctx) {
  const mem = ctx.memoire('pyramide', { f: 1.8, mi: 4, e: 82 });
  const v = mem.v;
  const res = h('div', {});
  const g = toile((x, W, H, c) => {
    const P = M.pyramide(v.f, v.mi, v.e); const max = Math.max(...P, 6); const lh = (H - 30) / 20; const mid = W / 2;
    P.forEach((p, k) => {
      const y = H - 24 - (k + 1) * lh; const w = (p / 2 / max) * (mid - 50);
      x.fillStyle = '#6d8dff'; x.fillRect(mid - 16 - w, y + 1, w, lh - 2);
      x.fillStyle = '#ff6b8a'; x.fillRect(mid + 16, y + 1, w * (k >= 13 ? 1.12 : 1), lh - 2);
      if (k % 2 === 0) ecrit(x, c('encre3'), String(k * 5), mid, y + lh - 2, 'center');
    });
    ecrit(x, '#6d8dff', 'Hommes', mid - 30, H - 6, 'right'); ecrit(x, '#ff6b8a', 'Femmes', mid + 30, H - 6);
  }, { hauteur: 400, label: 'Pyramide des âges' });
  const maj = () => {
    mem.ecrire(); g.redessine();
    const i = M.indicateurs(M.pyramide(v.f, v.mi, v.e));
    fill(res, rangee(resultat('Moins de 20 ans', `${ar(i.moins20, 3)} %`, i.moins20 > 40 ? 'Base large : population jeune.' : 'Base étroite.'), resultat('65 ans et plus', `${ar(i.plus65, 3)} %`, i.plus65 > 18 ? 'Sommet large : population vieillissante.' : '', 't-orange'), resultat('Âge médian', `${ar(i.mediane, 3)} ans`, 'La moitié de la population est plus jeune.', 't-bleu')),
      h('p', { class: 'discret' }, 'Pyramide calculée par un modèle de population stable (formes réalistes, pas les chiffres d’un pays précis). Au-delà de 2,05 enfants par femme environ, la population augmente sur le long terme. Les femmes vivent en moyenne plus longtemps : le sommet penche de leur côté.'));
  };
  fill(zone, h('div', { class: 'deux' }, carte('La population', h('div', { class: 'rang' }, PROFILS.map(([n, f, mi, e]) => btn(n, () => { Object.assign(v, { f, mi, e }); mem.ecrire(); pyramide(zone, ctx); }, null, 'sm'))), curseur('Enfants par femme', { min: 1, max: 7.5, pas: 0.1, val: v.f }, (y) => { v.f = y; maj(); }), curseur('Mortalité infantile', { min: 1, max: 150, val: v.mi, unite: '‰' }, (y) => { v.mi = y; maj(); }), curseur('Espérance de vie', { min: 40, max: 90, val: v.e, unite: 'ans' }, (y) => { v.e = y; maj(); })), carte('La pyramide', g.el)), res);
  maj();
}

// ═══ Dire l'heure ═══
const LANGUES = { en: ['Anglais', 'en-GB'], es: ['Espagnol', 'es-ES'], de: ['Allemand', 'de-DE'], fr: ['Français', 'fr-FR'] };
export function heure(zone, ctx) {
  const mem = ctx.memoire('heure', { l: 'en', h: 15, m: 15, score: 0, total: 0 });
  const v = mem.v;
  const res = h('div', {});
  let tire = false;
  const g = toile((x, W, H, c) => {
    const R = Math.min(W, H) / 2 - 14; const O = [W / 2, H / 2];
    x.fillStyle = c('feuille2'); x.beginPath(); x.arc(O[0], O[1], R, 0, 7); x.fill(); x.strokeStyle = c('encre3'); x.lineWidth = 3; x.stroke();
    x.font = '600 15px system-ui';
    for (let k = 1; k <= 12; k++) { const a = (k / 12) * 2 * Math.PI - Math.PI / 2; ecrit(x, c('encre'), String(k), O[0] + Math.cos(a) * (R - 22), O[1] + Math.sin(a) * (R - 22) + 5, 'center'); }
    for (let k = 0; k < 60; k++) { const a = (k / 60) * 2 * Math.PI; const r1 = k % 5 ? R - 6 : R - 11; trait(x, c('encre3'), k % 5 ? 1 : 2, [[O[0] + Math.cos(a) * r1, O[1] + Math.sin(a) * r1], [O[0] + Math.cos(a) * R, O[1] + Math.sin(a) * R]]); }
    const am = (v.m / 60) * 2 * Math.PI - Math.PI / 2; const ah = (((v.h % 12) + v.m / 60) / 12) * 2 * Math.PI - Math.PI / 2;
    trait(x, c('encre'), 7, [O, [O[0] + Math.cos(ah) * R * 0.5, O[1] + Math.sin(ah) * R * 0.5]]);
    trait(x, '#ffd43b', 4, [O, [O[0] + Math.cos(am) * R * 0.8, O[1] + Math.sin(am) * R * 0.8]]);
    point(x, '#ffd43b', O[0], O[1], 6);
    x.font = '12px system-ui';
  }, { hauteur: 320, label: 'Une horloge : fais tourner la grande aiguille' });
  const depuis = (e) => { const r = g.el.getBoundingClientRect(); const a = Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) + Math.PI / 2; const m = Math.round((((a / (2 * Math.PI)) * 60 + 60) % 60) / 5) * 5 % 60; if (m !== v.m) { if (v.m >= 45 && m <= 15) v.h = (v.h + 1) % 24; else if (v.m <= 15 && m >= 45) v.h = (v.h + 23) % 24; v.m = m; maj(); } };
  g.el.style.touchAction = 'none'; g.el.style.cursor = 'grab';
  g.el.addEventListener('pointerdown', (e) => { tire = true; g.el.setPointerCapture(e.pointerId); depuis(e); });
  g.el.addEventListener('pointermove', (e) => { if (tire) depuis(e); });
  g.el.addEventListener('pointerup', () => { tire = false; });
  const quiz = h('div', {});
  const question = () => {
    const hh = Math.floor(Math.random() * 24); const mm = Math.floor(Math.random() * 12) * 5; const bon = M.direHeure(v.l, hh, mm).usuel;
    const faux = new Set(); while (faux.size < 3) { const a = Math.floor(Math.random() * 24); const b = Math.floor(Math.random() * 12) * 5; const t = M.direHeure(v.l, a, b).usuel; if (t !== bon) faux.add(t); }
    const choixL = [bon, ...faux].sort(() => Math.random() - 0.5);
    fill(quiz, h('p', { class: 'lab-h3' }, `Quelle phrase pour ${String(hh).padStart(2, '0')} h ${String(mm).padStart(2, '0')} ? (score ${v.score} / ${v.total})`), h('div', { class: 'qcm-reps' }, choixL.map((t, i) => h('button', { type: 'button', 'data-r': t, onclick: (e) => { const ok = t === bon; v.total++; if (ok) v.score++; mem.ecrire(); if (!ok) e.currentTarget.classList.add('faux'); for (const b of e.currentTarget.parentElement.children) { b.disabled = true; if (b.dataset.r === bon) b.classList.add('juste'); } quiz.append(h('div', { class: 'lab-suite' }, h('p', {}, ok ? 'Bravo !' : `La bonne réponse : ${bon}`), btn('Question suivante', question, 'right', 'plein'))); } }, h('span', { class: 'lettre' }, 'ABCD'[i]), h('span', {}, t)))));
  };
  const maj = () => {
    mem.ecrire(); g.redessine();
    const r = M.direHeure(v.l, v.h, v.m);
    fill(res, resultat(`${String(v.h).padStart(2, '0')} h ${String(v.m).padStart(2, '0')} en ${LANGUES[v.l][0].toLowerCase()}`, petit(r.usuel), r.autre ? `Aussi : ${r.autre}` : '', 't-bleu'), h('div', { class: 'rang' }, btn('Écouter', () => parler(r.usuel, LANGUES[v.l][1], 0.9), 'son', 'sm plein')));
  };
  fill(zone, h('div', { class: 'lab-barre' }, choix(Object.entries(LANGUES).map(([k, l]) => [k, l[0]]), v.l, (y) => { v.l = y; maj(); question(); }, 'Langue')),
    h('div', { class: 'deux', style: 'margin-top:16px' }, carte('L’horloge', g.el, h('div', { class: 'rang' }, btn('− 1 h', () => { v.h = (v.h + 23) % 24; maj(); }, null, 'sm'), btn('+ 1 h', () => { v.h = (v.h + 1) % 24; maj(); }, null, 'sm'), btn('− 5 min', () => { v.m -= 5; if (v.m < 0) { v.m = 55; v.h = (v.h + 23) % 24; } maj(); }, null, 'sm'), btn('+ 5 min', () => { v.m += 5; if (v.m > 55) { v.m = 0; v.h = (v.h + 1) % 24; } maj(); }, null, 'sm'))), h('div', {}, res, carte('Entraîne-toi', quiz))));
  maj(); question();
}

// ═══ Perspective ═══
export function perspective(zone, ctx) {
  const mem = ctx.memoire('perspective', { mode: 2, horizon: 0.4, cx: 0.5, cy: 0.62, taille: 0.18, ecart: 0.9, aides: true });
  const v = mem.v;
  const g = toile((x, W, H, c) => {
    const hy = H * v.horizon; const cx = W * v.cx; const cy = H * v.cy; const t = Math.min(W, H) * v.taille;
    x.fillStyle = 'rgba(76,195,247,.08)'; x.fillRect(0, 0, W, hy); x.fillStyle = 'rgba(62,207,127,.08)'; x.fillRect(0, hy, W, H - hy);
    trait(x, '#4cc3f7', 2, [[0, hy], [W, hy]]); ecrit(x, '#4cc3f7', 'ligne d’horizon (hauteur des yeux)', 8, hy - 6);
    const fuite = (P, F, k) => [P[0] + (F[0] - P[0]) * k, P[1] + (F[1] - P[1]) * k];
    const aide = (P, F) => { if (v.aides) trait(x, 'rgba(255,107,94,.45)', 1, [P, F], [4, 4]); };
    if (v.mode === 1) {
      const F = [W / 2, hy]; point(x, '#ff6b5e', F[0], F[1], 6); ecrit(x, '#ff6b5e', 'F', F[0] + 8, F[1] - 8);
      const A = [cx - t / 2, cy - t / 2]; const B = [cx + t / 2, cy - t / 2]; const C = [cx + t / 2, cy + t / 2]; const D = [cx - t / 2, cy + t / 2];
      const k = 0.35; const [A2, B2, C2, D2] = [A, B, C, D].map((P) => fuite(P, F, k));
      [A, B, C, D].forEach((P) => aide(P, F));
      x.fillStyle = 'rgba(109,141,255,.25)'; x.beginPath(); [A, B, C, D].forEach((P, i) => (i ? x.lineTo(...P) : x.moveTo(...P))); x.fill();
      trait(x, c('encre'), 2.5, [A, B, C, D, A]); trait(x, c('encre'), 2, [A2, B2, C2, D2, A2]);
      for (let i = 0; i < 4; i++) trait(x, c('encre'), 2, [[A, B, C, D][i], [A2, B2, C2, D2][i]]);
    } else {
      const F1 = [W / 2 - W * v.ecart * 0.6, hy]; const F2 = [W / 2 + W * v.ecart * 0.6, hy];
      for (const [F, n] of [[F1, 'F1'], [F2, 'F2']]) if (F[0] > -5 && F[0] < W + 5) { point(x, '#ff6b5e', F[0], F[1], 6); ecrit(x, '#ff6b5e', n, F[0] + 8, F[1] - 8); }
      const haut = [cx, cy - t]; const bas = [cx, cy + t * 0.3];
      const k1 = 0.28; const k2 = 0.24;
      const g1 = fuite(haut, F1, k1); const g2 = fuite(bas, F1, k1); const d1 = fuite(haut, F2, k2); const d2 = fuite(bas, F2, k2);
      [haut, bas, g1, g2, d1, d2].forEach((P) => { aide(P, F1); aide(P, F2); });
      const inter = (P1, Q1, P2, Q2) => { const a1 = (Q1[1] - P1[1]) / (Q1[0] - P1[0]); const a2 = (Q2[1] - P2[1]) / (Q2[0] - P2[0]); const xx = (P2[1] - P1[1] + a1 * P1[0] - a2 * P2[0]) / (a1 - a2); return [xx, P1[1] + a1 * (xx - P1[0])]; };
      const dessus = cy - t < hy ? null : inter(g1, F2, d1, F1);
      x.fillStyle = 'rgba(109,141,255,.3)'; x.beginPath(); [haut, g1, g2, bas].forEach((P, i) => (i ? x.lineTo(...P) : x.moveTo(...P))); x.fill();
      x.fillStyle = 'rgba(109,141,255,.18)'; x.beginPath(); [haut, d1, d2, bas].forEach((P, i) => (i ? x.lineTo(...P) : x.moveTo(...P))); x.fill();
      trait(x, c('encre'), 2.5, [g1, haut, d1]); trait(x, c('encre'), 2.5, [g2, bas, d2]); trait(x, c('encre'), 2.5, [g1, g2]); trait(x, c('encre'), 2.5, [haut, bas]); trait(x, c('encre'), 2.5, [d1, d2]);
      if (dessus) { x.fillStyle = 'rgba(255,212,59,.25)'; x.beginPath(); [haut, g1, dessus, d1].forEach((P, i) => (i ? x.lineTo(...P) : x.moveTo(...P))); x.fill(); trait(x, c('encre'), 2, [g1, dessus, d1]); }
      const dessous = cy + t * 0.3 > hy ? null : inter(g2, F2, d2, F1);
      if (dessous) trait(x, c('encre'), 2, [g2, dessous, d2]);
    }
  }, { hauteur: 440, label: 'Un cube dessiné en perspective avec ses points de fuite' });
  const maj = () => { mem.ecrire(); g.redessine(); };
  fill(zone, h('div', { class: 'deux' }, carte('Le dessin', g.el), carte('Les réglages', choix([['1', 'Un point de fuite'], ['2', 'Deux points de fuite']], String(v.mode), (y) => { v.mode = Number(y); maj(); }, 'Perspective'), curseur('Hauteur de l’horizon', { min: 0.1, max: 0.9, pas: 0.01, val: v.horizon }, (y) => { v.horizon = y; maj(); }), curseur('Position horizontale', { min: 0.15, max: 0.85, pas: 0.01, val: v.cx }, (y) => { v.cx = y; maj(); }), curseur('Position verticale', { min: 0.2, max: 0.85, pas: 0.01, val: v.cy }, (y) => { v.cy = y; maj(); }), curseur('Taille', { min: 0.08, max: 0.3, pas: 0.01, val: v.taille }, (y) => { v.taille = y; maj(); }), curseur('Écart des points de fuite', { min: 0.3, max: 1.4, pas: 0.01, val: v.ecart }, (y) => { v.ecart = y; maj(); }), h('label', { class: 'bascule-ligne' }, h('input', { type: 'checkbox', checked: v.aides, onchange: (e) => { v.aides = e.target.checked; maj(); } }), 'Montrer les lignes de fuite'), h('p', { class: 'discret' }, 'Monte l’horizon au-dessus du cube : on le voit de dessus (vue plongeante). Descends-le dessous : on le voit d’en bas (contre-plongée). Les verticales restent verticales.'))));
  maj();
}

// ═══ Fréquence cardiaque ═══
export function cardio(zone, ctx) {
  const mem = ctx.memoire('cardio', { age: 16, repos: 65, formule: 'tanaka' });
  const v = mem.v;
  const res = h('div', {});
  const cols = ['#4cc3f7', '#3ecf7f', '#ffd43b', '#f3a33a', '#ff6b5e'];
  let bat = 0;
  const coeur = toile((x, W, H) => { const s = 1 + 0.12 * Math.max(0, Math.sin(bat)); const r = Math.min(W, H) * 0.22 * s; const cx = W / 2; const cy = H / 2; x.fillStyle = '#ff6b5e'; x.beginPath(); x.moveTo(cx, cy + r); x.bezierCurveTo(cx - r * 1.8, cy - r * 0.2, cx - r * 0.6, cy - r * 1.6, cx, cy - r * 0.5); x.bezierCurveTo(cx + r * 0.6, cy - r * 1.6, cx + r * 1.8, cy - r * 0.2, cx, cy + r); x.fill(); }, { hauteur: 140, label: 'Un cœur qui bat à ta fréquence de repos' });
  let t0 = 0;
  boucle(coeur.el, () => { if (calme()) return; const t = performance.now(); if (t0) bat += ((t - t0) / 1000) * (v.repos / 60) * 2 * Math.PI; t0 = t; coeur.redessine(); });
  const maj = () => {
    mem.ecrire();
    const max = M.fcMax(v.age, v.formule);
    fill(res, rangee(resultat('FC maximale estimée', `${Math.round(max)} bpm`, v.formule === 'tanaka' ? '208 − 0,7 × âge (Tanaka)' : '220 − âge (formule classique)', 't-rouge'), resultat('FC de réserve', `${Math.round(max - v.repos)} bpm`, 'FC max − FC de repos', 't-bleu'), resultat('Au repos', `${v.repos} bpm`, v.repos < 60 ? 'Cœur entraîné (ou très calme).' : 'Dans la moyenne.', 't-vert')),
      carte('Tes zones d’entraînement (méthode de Karvonen)', h('div', { class: 'cz-zones' }, M.ZONES.map(([a, b, nom, but], i) => h('div', { class: 'cz-zone', style: `--zc:${cols[i]}` }, h('b', {}, `${nom} · ${a}–${b} %`), h('span', { class: 'cz-bpm' }, `${Math.round(M.karvonen(v.repos, max, a))} à ${Math.round(M.karvonen(v.repos, max, b))} bpm`), h('span', { class: 'discret' }, but))))),
      h('p', { class: 'discret' }, 'Estimations moyennes : la vraie FC max varie beaucoup d’une personne à l’autre. En cas de douleur, malaise ou essoufflement anormal, on s’arrête et on en parle à un médecin.'));
  };
  fill(zone, carte('Toi', h('div', { class: 'deux' }, coeur.el, h('div', {}, curseur('Âge', { min: 10, max: 80, val: v.age, unite: 'ans' }, (y) => { v.age = y; maj(); }), curseur('FC au repos (le matin, allongé)', { min: 40, max: 100, val: v.repos, unite: 'bpm' }, (y) => { v.repos = y; maj(); }), choix([['tanaka', 'Formule de Tanaka'], ['classique', '220 − âge']], v.formule, (y) => { v.formule = y; maj(); }, 'Formule')))), res);
  maj();
}

// ═══ Pharmacocinétique ═══
export function pharmaco(zone, ctx) {
  const mem = ctx.memoire('pharmaco', { D: 500, tau: 8, V: 40, t12: 6, voie: 'orale', ka: 1.2, min: 5, max: 25, n: 6 });
  const v = mem.v;
  const res = h('div', {});
  const p = () => ({ D: v.D, tau: v.tau, V: v.V, t12: v.t12, ka: v.voie === 'orale' ? v.ka : 0, n: v.n });
  const g = toile((x, W, H, c) => {
    const tf = Math.max(v.tau * (v.n + 1), 24); const pts = Array.from({ length: 401 }, (_, i) => [(i * tf) / 400, M.concentration((i * tf) / 400, p())]);
    const ymax = Math.max(v.max * 1.25, ...pts.map((q) => q[1])) * 1.05;
    const { X, Y } = repere(x, W, H, c, { x0: 0, x1: tf, y0: 0, y1: ymax, nx: 'temps (h)', ny: 'concentration (mg/L)' });
    x.fillStyle = 'rgba(62,207,127,.12)'; x.fillRect(X(0), Y(v.max), X(tf) - X(0), Y(v.min) - Y(v.max));
    trait(x, '#ff6b5e', 1.5, [[X(0), Y(v.max)], [X(tf), Y(v.max)]], [6, 6]); ecrit(x, '#ff6b5e', 'seuil toxique', X(tf) - 4, Y(v.max) - 6, 'right');
    trait(x, '#3ecf7f', 1.5, [[X(0), Y(v.min)], [X(tf), Y(v.min)]], [6, 6]); ecrit(x, '#3ecf7f', 'seuil efficace', X(tf) - 4, Y(v.min) + 14, 'right');
    trait(x, '#6d8dff', 3, pts.map(([t, y]) => [X(t), Y(y)]));
    for (let i = 0; i < v.n; i++) point(x, '#ffd43b', X(i * v.tau), Y(0), 5);
  }, { hauteur: 340, label: 'Concentration du médicament dans le sang au cours du temps' });
  const maj = () => {
    mem.ecrire(); g.redessine();
    const tf = v.tau * v.n; let mx = 0; let dans = 0; const N = 600;
    for (let i = 0; i <= N; i++) { const y = M.concentration((i * tf) / N, p()); mx = Math.max(mx, y); if (y >= v.min && y <= v.max) dans++; }
    fill(res, rangee(resultat('Pic atteint', `${ar(mx, 3)} mg/L`, mx > v.max ? 'Au-dessus du seuil toxique !' : 'Sous le seuil toxique.', mx > v.max ? 't-rouge' : 't-vert'), resultat('Temps dans la zone efficace', `${Math.round((100 * dans) / (N + 1))} %`, 'Pendant la durée du traitement.', 't-bleu'), resultat('Élimination', `${ar(5 * v.t12, 3)} h`, 'Après 5 demi-vies, il reste environ 3 % du médicament.', 't-orange')),
      h('p', { class: 'discret' }, 'Modèle pédagogique à un compartiment. Ce n’est pas un outil de prescription : pour un vrai traitement, seuls le médecin et le pharmacien décident des doses.'));
  };
  fill(zone, h('div', { class: 'deux' }, carte('Le traitement', choix([['orale', 'Par la bouche'], ['iv', 'Intraveineuse']], v.voie, (y) => { v.voie = y; maj(); }, 'Voie'), curseur('Dose', { min: 50, max: 1500, pas: 50, val: v.D, unite: 'mg' }, (y) => { v.D = y; maj(); }), curseur('Une prise toutes les', { min: 2, max: 24, val: v.tau, unite: 'h' }, (y) => { v.tau = y; maj(); }), curseur('Nombre de prises', { min: 1, max: 12, val: v.n }, (y) => { v.n = y; maj(); }), curseur('Demi-vie', { min: 0.5, max: 24, pas: 0.5, val: v.t12, unite: 'h' }, (y) => { v.t12 = y; maj(); }), curseur('Volume de distribution', { min: 5, max: 200, val: v.V, unite: 'L' }, (y) => { v.V = y; maj(); }), h('div', { class: 'duo' }, curseur('Seuil efficace', { min: 1, max: 50, val: v.min, unite: 'mg/L' }, (y) => { v.min = y; maj(); }), curseur('Seuil toxique', { min: 5, max: 100, val: v.max, unite: 'mg/L' }, (y) => { v.max = y; maj(); }))), carte('La concentration', g.el)), res);
  maj();
}

// ═══ Sommeil ═══
export function sommeil(zone, ctx) {
  const mem = ctx.memoire('sommeil', { sens: 'coucher', h: 7, m: 0, endo: 15 });
  const v = mem.v;
  const res = h('div', {});
  const maj = () => {
    mem.ecrire();
    const L = v.sens === 'coucher' ? M.coucher(v.h, v.m, v.endo) : M.reveil(v.h, v.m, v.endo);
    fill(res, h('div', { class: 'duo trio' }, L.map((x, i) => resultat(v.sens === 'coucher' ? 'Couche-toi à' : 'Réveille-toi à', hm(x), `${x.cycles} cycles, soit ${nb(x.heures)} h de sommeil`, ['t-vert', 't-bleu', 't-orange'][i]))),
      carte('Un cycle de sommeil', h('div', { class: 'som-cycle' }, [['Endormissement', 1], ['Sommeil léger', 4], ['Sommeil profond', 3], ['Sommeil paradoxal (rêves)', 2]].map(([n, k]) => h('span', { style: `flex:${k}` }, n))), h('p', { class: 'discret' }, 'Un cycle dure environ 90 minutes, et on en enchaîne 4 à 6 par nuit. Se réveiller à la fin d’un cycle, c’est se réveiller moins groggy. À l’adolescence, on a besoin de 8 à 10 heures de sommeil : la mémoire se consolide pendant la nuit, révisions comprises !')));
  };
  const sel = saisie({ type: 'time', value: `${String(v.h).padStart(2, '0')}:${String(v.m).padStart(2, '0')}`, 'aria-label': 'Heure' });
  sel.onchange = () => { const [a, b] = sel.value.split(':').map(Number); if (Number.isFinite(a)) { v.h = a; v.m = b || 0; maj(); } };
  fill(zone, carte('Ton heure', h('div', { class: 'duo trio' }, choix([['coucher', 'Je dois me lever à…'], ['reveil', 'Je me couche à…']], v.sens, (y) => { v.sens = y; maj(); }, 'Je connais'), champ('Heure', sel), curseur('Temps pour s’endormir', { min: 0, max: 45, val: v.endo, unite: 'min' }, (y) => { v.endo = y; maj(); }))), res);
  maj();
}

// ═══ Oscillateur ═══
export function oscillateur(zone, ctx) {
  const mem = ctx.memoire('oscillateur', { m: 0.5, k: 20, A: 0.1, amort: 0.1 });
  const v = mem.v;
  const res = h('div', {});
  let t = 0; let t0 = 0; const trace = [];
  const g = toile((x, W, H, c) => {
    const T = M.periode(v.m, v.k); const pos = M.position(v.A, T, v.amort, t);
    const mur = 30; const repos = W * 0.32; const ech = (W * 0.18) / 0.15; const bx = repos + pos * ech;
    x.fillStyle = c('encre3'); x.fillRect(mur - 10, 30, 10, 110); trait(x, c('encre3'), 2, [[mur, 140], [W - 20, 140]]);
    const N = 14; const pts = [[mur, 85]]; for (let i = 1; i < N; i++) pts.push([mur + ((bx - 30 - mur) * i) / N, 85 + (i % 2 ? -14 : 14)]); pts.push([bx - 30, 85]); trait(x, '#ffd43b', 2.5, pts);
    x.fillStyle = '#6d8dff'; x.beginPath(); x.roundRect(bx - 30, 55, 60, 60, 8); x.fill();
    trait(x, c('encre3'), 1, [[repos, 40], [repos, 150]], [4, 4]);
    const gy = 180; const gh = H - gy - 10;
    trait(x, c('trait'), 1, [[20, gy + gh / 2], [W - 10, gy + gh / 2]]);
    trace.push(pos); if (trace.length > W - 30) trace.shift();
    trait(x, '#3ecf7f', 2.5, trace.map((p, i) => [20 + i, gy + gh / 2 - (p / 0.15) * (gh / 2)]));
    ecrit(x, c('encre2'), 'x(t)', 22, gy + 12);
  }, { hauteur: 330, label: 'Un ressort et une masse qui oscillent' });
  boucle(g.el, () => { const n = performance.now(); if (t0 && !calme()) t += Math.min(0.05, (n - t0) / 1000); t0 = n; g.redessine(); });
  const maj = () => {
    mem.ecrire(); t = 0; trace.length = 0;
    const T = M.periode(v.m, v.k); const Em = 0.5 * v.k * v.A ** 2;
    fill(res, rangee(resultat('Période propre', `${ar(T, 3)} s`, K('$T_0 = 2\\pi\\sqrt{\\dfrac{m}{k}}$')), resultat('Fréquence', `${ar(1 / T, 3)} Hz`, `${ar(60 / T, 3)} oscillations par minute`, 't-bleu'), resultat('Énergie mécanique', `${ar(Em * 1000, 3)} mJ`, K('$E_m = \\dfrac{1}{2} k A^2$, échangée entre $E_c$ et $E_p$'), 't-orange')),
      h('p', { class: 'discret' }, v.amort ? 'Avec frottements, l’amplitude diminue : l’énergie se perd en chaleur (oscillations amorties).' : 'Sans frottement, l’amplitude reste constante : l’énergie se conserve.'));
  };
  fill(zone, h('div', { class: 'deux' }, carte('Le ressort', g.el), carte('Les réglages', curseur('Masse m', { min: 0.1, max: 2, pas: 0.05, val: v.m, unite: 'kg' }, (y) => { v.m = y; maj(); }), curseur('Raideur k', { min: 2, max: 100, val: v.k, unite: 'N/m' }, (y) => { v.k = y; maj(); }), curseur('Amplitude A', { min: 0.02, max: 0.15, pas: 0.01, val: v.A, unite: 'm' }, (y) => { v.A = y; maj(); }), curseur('Frottements', { min: 0, max: 1, pas: 0.05, val: v.amort }, (y) => { v.amort = y; maj(); }), btn('Relâcher', () => maj(), 'refresh', 'sm'))), res);
  maj();
}

// ═══ Paragraphe argumenté ═══
const COUL = { addition: '#6d8dff', opposition: '#ff6b5e', cause: '#4cc3f7', consequence: '#3ecf7f', exemple: '#ffd43b', conclusion: '#b48cff' };
const NOMS = { addition: 'Ajout, ordre', opposition: 'Opposition', cause: 'Cause', consequence: 'Conséquence', exemple: 'Exemple', conclusion: 'Conclusion' };
export function paragraphe(zone, ctx) {
  const mem = ctx.memoire('paragraphe', { txt: 'Les réseaux sociaux peuvent nuire à la concentration des élèves. En effet, les notifications interrompent sans cesse le travail. Par exemple, une étude a montré qu’il faut plusieurs minutes pour se reconcentrer après une interruption. Cependant, ils permettent aussi de s’entraider. Ainsi, tout dépend de l’usage qu’on en fait.' });
  const v = mem.v;
  const res = h('div', {});
  const vue = h('p', { class: 'pa-vue' });
  const maj = () => {
    mem.ecrire();
    const b = M.bilanParagraphe(v.txt); const t = v.txt; const morceaux = []; let k = 0;
    for (const c of b.connecteurs) { if (c.i > k) morceaux.push(t.slice(k, c.i)); morceaux.push(h('mark', { class: 'pa-c', style: `--pc:${COUL[c.type]}`, title: NOMS[c.type] }, t.slice(c.i, c.fin))); k = c.fin; }
    morceaux.push(t.slice(k)); fill(vue, morceaux);
    const conseils = [];
    if (!b.types.has('exemple')) conseils.push('Ajoute un exemple précis (« par exemple », « notamment »…) : un argument sans exemple convainc moins.');
    if (!b.types.has('cause') && !b.types.has('consequence')) conseils.push('Explique ton argument avec une cause ou une conséquence (« car », « en effet », « donc »).');
    if (!b.types.has('opposition') && b.phrases >= 4) conseils.push('Nuance ton propos avec une concession (« certes… mais », « cependant »).');
    if (b.moyenne > 28) conseils.push('Tes phrases sont longues : coupe-en certaines pour gagner en clarté.');
    if (b.phrases && b.connecteurs.length / b.phrases < 0.4) conseils.push('Relie davantage tes phrases avec des connecteurs logiques.');
    if (!conseils.length) conseils.push('Bonne structure : idée, explication, exemple, et nuance. Relis l’orthographe et c’est prêt !');
    fill(res, rangee(resultat('Phrases', String(b.phrases), `${b.mots} mots, ${ar(b.moyenne, 3)} mots par phrase`), resultat('Connecteurs', String(b.connecteurs.length), `${b.types.size} sortes différentes sur 6`, 't-bleu'), resultat('Structure', b.types.has('exemple') && (b.types.has('cause') || b.types.has('consequence')) ? 'Solide' : 'À étoffer', 'Argument, explication, exemple.', b.types.has('exemple') ? 't-vert' : 't-orange')),
      carte('Les conseils', h('ul', { class: 'lab-c-pas' }, conseils.map((c) => h('li', {}, c)))),
      carte('Les connecteurs à connaître', h('div', { class: 'pa-liste' }, Object.entries(M.CONNECTEURS).map(([type, L]) => h('div', {}, h('b', { class: 'pa-titre', style: `--pc:${COUL[type]}` }, NOMS[type]), h('p', { class: 'discret' }, L.join(', ')))))));
  };
  const zt = saisie({ rows: 9, value: v.txt, 'aria-label': 'Ton paragraphe', spellcheck: 'true', lang: 'fr' }); zt.oninput = () => { v.txt = zt.value; maj(); };
  fill(zone, h('div', { class: 'deux' }, carte('Ton paragraphe', zt, h('p', { class: 'discret' }, 'Écris ou colle un paragraphe : les connecteurs logiques s’allument par couleur.')), carte('La lecture', vue, h('div', { class: 'pa-legende' }, Object.entries(NOMS).map(([k, n]) => h('span', { style: `--pc:${COUL[k]}` }, n))))), res);
  maj();
}
