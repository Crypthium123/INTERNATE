// Arts, EPS, et ce qui sert dans toutes les matières.
import { h, fill, saisie, champ, choix, nb, alea, pris, melanger, btn, carte, lire, resultat, curseur, toile, trait, point, ecrit, repere, quiz, apprendre, ordre, parler, bip, horloge, chrono, tableau, toast, icon, pluriel } from './kit.js';
import { copier, confirmer, liste as select } from '../core/dom.js';
import { iso } from '../logic/agenda.js';
import { allure, duree } from '../logic/labo.js';
import { TABLEAUX, MOTS_ARTS, JURY } from '../../data/savoirs.js';

// ═══ Arts ═══
export function oeuvre(zone, ctx) {
  const E = [['Je présente', [['Titre et auteur', 'Qui, quoi ?'], ['Date et lieu', 'Quand ? Où la voir aujourd’hui ?'], ['Nature et technique', 'Huile sur toile, photo, sculpture, film…'], ['Contexte', 'Que se passait-il à l’époque ? Quel mouvement ?']]], ['Je décris', [['Ce que je vois', 'Premier plan, arrière-plan, personnages, objets'], ['Composition', 'Lignes, formes, point de vue, cadrage'], ['Couleurs et lumière', 'Chaudes, froides, contrastes, d’où vient la lumière ?'], ['Matière et geste', 'Lisse, épais, traces visibles ?']]], ['J’interprète', [['Le message', 'Que veut montrer l’artiste ?'], ['Les symboles', 'Quels détails ont un sens caché ?'], ['L’effet sur moi', 'Ce que je ressens, et pourquoi']]], ['Je conclus', [['Portée', 'Pourquoi cette œuvre compte-t-elle ?'], ['Lien', 'Une autre œuvre qui lui répond']]]];
  const mem = ctx.memoire('oeuvre', { t: {} });
  const ch = [];
  const txt = () => E.map(([p, l]) => `${p}\n${l.map(([n]) => (mem.v.t[n]?.trim() ? `- ${n} : ${mem.v.t[n].trim()}` : null)).filter(Boolean).join('\n')}`).join('\n\n');
  fill(zone, h('div', { class: 'deux' }, E.map(([p, l]) => h('div', { class: 'carte form' }, h('h2', { class: 'lab-h' }, p), l.map(([n, aide]) => { const i = saisie({ rows: 2, maxlength: 2000, placeholder: aide, oninput: () => { mem.v.t[n] = i.value; mem.ecrire(); } }); i.value = mem.v.t[n] || ''; ch.push(i); return champ(n, i); })))), h('div', { class: 'rang', style: 'margin-top:20px' }, btn('Copier mon analyse', () => copier(txt()), 'copy', 'plein lg'), btn('Nouvelle œuvre', async () => { if (await confirmer('Effacer cette analyse ?', 'Copie-la d’abord si tu veux la garder.', { ok: 'Effacer', danger: true })) { mem.v.t = {}; mem.ecrire(); for (const i of ch) i.value = ''; } }, 'trash', 'lg')));
}
export const tableaux = (zone, ctx) => {
  let mode = 'quiz';
  const z = h('div', {});
  const rendre = () => {
    if (mode === 'liste') { apprendre(z, ctx, { items: TABLEAUX.map(([t, a, m, d]) => [t, `${a}, ${m.toLowerCase()}, ${d}`, m]), nom: 'Œuvres célèbres', question: 'Quelle œuvre ?' }); return; }
    quiz(z, () => {
      const x = pris(TABLEAUX); const k = pris([1, 1, 2, 0]);
      const uniq = (i) => melanger([...new Set(TABLEAUX.map((y) => y[i]))].filter((y) => y !== x[i]));
      if (k === 0) { const faux = melanger(TABLEAUX.filter((y) => y[1] !== x[1])).slice(0, 3).map((y) => y[0]); return { q: `Quelle œuvre est de ${x[1]} ?`, reps: [x[0], ...faux], bon: x[0], exp: `${x[0]}, ${x[1]}, ${x[3]}` }; }
      return { q: k === 1 ? `Qui a créé « ${x[0]} » ?` : `« ${x[0]} », de ${x[1]} : quel mouvement ?`, reps: [x[k], ...uniq(k).slice(0, 3)], bon: x[k], exp: `${x[0]}, ${x[1]}, ${x[2].toLowerCase()}, ${x[3]}` };
    });
  };
  fill(zone, h('div', { style: 'margin-bottom:8px' }, choix([['quiz', 'M’interroger'], ['liste', 'Les œuvres']], mode, (v) => { mode = v; rendre(); }, 'Mode')), z);
  rendre();
};
export const motsarts = (zone, ctx) => apprendre(zone, ctx, { items: MOTS_ARTS, nom: 'Vocabulaire des arts', question: 'Quel est ce mot ?' });
export const friseart = (zone) => ordre(zone, [['Les mouvements', [['Renaissance', 'XVe et XVIe'], ['Baroque', 'XVIIe'], ['Rococo', 'XVIIIe'], ['Néoclassicisme', 'fin XVIIIe'], ['Romantisme', 'début XIXe'], ['Réalisme', 'vers 1850'], ['Impressionnisme', 'vers 1874'], ['Cubisme', 'vers 1907'], ['Dadaïsme', '1916'], ['Surréalisme', '1924'], ['Pop art', 'vers 1960']], 'Du plus ancien au plus récent.'], ['La musique', [['Chant grégorien', 'Moyen Âge'], ['Vivaldi', '1725, Les Quatre Saisons'], ['Mozart', '1791, Requiem'], ['Beethoven', '1824, 9e symphonie'], ['Debussy', '1905, La Mer'], ['Le jazz', 'années 1920'], ['Les Beatles', 'années 1960'], ['Daft Punk', 'années 1990']], 'Du plus ancien au plus récent.']]);
const hsl = (t, s, l) => { t = ((t % 360) + 360) % 360; const f = (n) => { const k = (n + t / 30) % 12; const a = (s / 100) * Math.min(l / 100, 1 - l / 100); return Math.round(255 * (l / 100 - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0'); }; return `#${f(0)}${f(8)}${f(4)}`; };
export function palette(zone) {
  let mode = 'comp';
  const M = { comp: ['Complémentaires', [0, 180]], ana: ['Voisines', [-40, -20, 0, 20, 40]], tri: ['Triade', [0, 120, 240]], car: ['Tétrade', [0, 90, 180, 270]], mono: ['Une seule teinte', null] };
  const T = curseur('Teinte', { min: 0, max: 359, val: 210, unite: '°' }, () => maj());
  const S = curseur('Saturation', { min: 0, max: 100, val: 75, unite: '%' }, () => maj());
  const K = curseur('Luminosité', { min: 10, max: 90, val: 55, unite: '%' }, () => maj());
  const out = h('div', { class: 'lab-palette' });
  function maj() { const l = M[mode][1] ? M[mode][1].map((d) => hsl(T.val + d, S.val, K.val)) : [20, 35, 50, 65, 80].map((x) => hsl(T.val, S.val, x)); fill(out, l.map((c) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); return h('button', { type: 'button', style: `background:${c};color:${0.2126 * (r / 255) ** 2.2 + 0.7152 * (g / 255) ** 2.2 + 0.0722 * (b / 255) ** 2.2 > 0.18 ? '#141417' : '#fff'}`, 'aria-label': `Copier ${c}`, onclick: () => copier(c.toUpperCase()) }, h('strong', {}, c.toUpperCase()), h('span', {}, `${r}, ${g}, ${b}`)); })); }
  fill(zone, h('div', { class: 'deux' }, h('div', { class: 'carte form' }, T, S, K, btn('Au hasard', () => { T.val = alea(0, 359); S.val = alea(40, 95); K.val = alea(40, 70); maj(); }, 'shuffle')), h('div', { class: 'pile-v' }, choix(Object.entries(M).map(([k, v]) => [k, v[0]]), mode, (v) => { mode = v; maj(); }, 'Harmonie'), out, h('p', { class: 'discret petit' }, 'Touche une couleur pour copier son code.'))));
  maj();
}
export function notes(zone) {
  const N = ['Do', 'Ré', 'Mi', 'Fa', 'Sol', 'La', 'Si'];
  const DEMI = [0, 2, 4, 5, 7, 9, 11];
  let cle = 'sol';
  let p;
  const z = h('div', {});
  const freq = (i) => 261.63 * 2 ** ((Math.floor(i / 7) * 12 + DEMI[((i % 7) + 7) % 7]) / 12);
  const jouer = () => quiz(z, () => {
    // i : numéro de note depuis le do du milieu (do4 = 0). Ligne du bas : mi4 (2) en clé de sol, sol2 (-10) en clé de fa.
    const base = cle === 'sol' ? 2 : -10;
    const i = base + alea(-2, 10);
    p = i - base;
    const d = toile((x, W, H, c) => { const L = 16; const y0 = H / 2 + 2 * L; for (let k = 0; k < 5; k++) trait(x, c('encre2'), 2, [[20, y0 - k * L], [W - 20, y0 - k * L]]); x.font = cle === 'sol' ? '105px "Segoe UI Symbol", "Noto Music", serif' : '68px "Segoe UI Symbol", "Noto Music", serif'; ecrit(x, c('encre'), cle === 'sol' ? '𝄞' : '𝄢', 30, cle === 'sol' ? y0 + 12 : y0 - 8); const X = W / 2 + 20; const Y = y0 - (p * L) / 2; for (let k = -2; k >= p; k -= 2) trait(x, c('encre2'), 2, [[X - 22, y0 - (k * L) / 2], [X + 22, y0 - (k * L) / 2]]); for (let k = 10; k <= p; k += 2) trait(x, c('encre2'), 2, [[X - 22, y0 - (k * L) / 2], [X + 22, y0 - (k * L) / 2]]); x.fillStyle = '#ffd43b'; x.beginPath(); x.ellipse(X, Y, 12, 9, -0.3, 0, 7); x.fill(); trait(x, '#ffd43b', 3, p < 4 ? [[X + 11, Y - 3], [X + 11, Y - 54]] : [[X - 11, Y + 3], [X - 11, Y + 54]]); }, { hauteur: 240, label: 'Une note sur une portée' });
    const bon = N[((i % 7) + 7) % 7];
    return { q: 'Quelle est cette note ?', reps: [bon, ...melanger(N.filter((n) => n !== bon)).slice(0, 3)], bon, visuel: h('div', { class: 'carte', style: 'margin-bottom:16px' }, d.el, btn('Écouter', () => bip(freq(i), 0.9), 'son', 'sm')) };
  });
  fill(zone, choix([['sol', 'Clé de sol'], ['fa', 'Clé de fa']], cle, (v) => { cle = v; jouer(); }, 'Clé'), z);
  jouer();
}
export function metronome(zone) {
  let temps = 4;
  let tic = null;
  let n = 0;
  let taps = [];
  const B = curseur('Tempo', { min: 40, max: 220, val: 100, unite: 'battements par minute' }, () => {});
  const pts = h('div', { class: 'lab-temps-forts', 'aria-hidden': 'true' });
  const b = btn('Démarrer', () => (tic ? arret() : go()), 'play', 'plein lg');
  const voir = () => fill(pts, Array.from({ length: temps }, () => h('i', {})));
  const arret = () => { clearTimeout(tic); tic = null; fill(b, icon('play'), 'Démarrer'); for (const x of pts.children) x.className = ''; };
  function go() { n = 0; fill(b, icon('square'), 'Arrêter'); let t = performance.now(); const pas = () => { if (!pts.isConnected) return; const k = n % temps; [...pts.children].forEach((x, i) => { x.className = i === k ? 'on' : ''; }); bip(k ? 900 : 1400, 0.06, 0, 0.5); n += 1; t = Math.max(t + 60000 / B.val, performance.now() - 50); tic = setTimeout(pas, Math.max(0, t - performance.now())); }; pas(); }
  voir();
  fill(zone, h('section', { class: 'carte form lab-centre' }, pts, B, h('div', { class: 'rang' }, b, btn('Taper le tempo', () => { const t = performance.now(); taps = [...taps.filter((x) => t - x < 4000), t].slice(-6); if (taps.length > 1) B.val = Math.max(40, Math.min(220, Math.round(60000 / ((taps.at(-1) - taps[0]) / (taps.length - 1))))); }, 'hand', 'lg')), choix([['2', '2 temps'], ['3', '3 temps'], ['4', '4 temps'], ['6', '6 temps']], '4', (v) => { temps = Number(v); voir(); if (tic) { arret(); go(); } }, 'Mesure')));
}

// ═══ EPS ═══
export function vma(zone) {
  let mode = 'dc';
  const v = saisie({ value: '14', inputmode: 'decimal', oninput: () => maj() });
  const d = saisie({ value: '3', inputmode: 'decimal', oninput: () => maj() });
  const cV = champ('VMA (km/h)', v);
  const cD = champ('Distance parcourue', d);
  const out = h('div', {});
  function maj() {
    cV.hidden = mode !== 'vma'; cD.hidden = mode === 'vma';
    fill(cD.querySelector('label'), mode === 'cooper' ? 'Distance en 12 minutes (m)' : 'Distance en 6 minutes (m)');
    const x = lire(mode === 'vma' ? v.value : d.value);
    const k = x === null ? null : mode === 'vma' ? x : mode === 'cooper' ? (x / 200) : x / 100;
    if (!k || k < 3 || k > 30) { fill(out, h('p', { class: 'lab-rendu' }, 'Entre une valeur réaliste.')); return; }
    fill(out, h('div', { class: 'resumes', style: 'margin:0 0 20px' }, resultat('Ta VMA', `${nb(k, 3)} km/h`, 'Vitesse maximale aérobie', 't-vert'), resultat('VO₂ max estimée', nb(k * 3.5, 3), 'ml d’oxygène par minute et par kilo', 't-bleu')), tableau(['Intensité', 'Vitesse', 'Allure au km', '100 m', '400 m', '1 000 m', 'Pour quoi faire'], [[60, 'Récupérer'], [70, 'Footing'], [80, 'Endurance'], [85, 'Course longue'], [90, 'Course de 5 à 10 km'], [100, 'Fractionné 30/30'], [110, 'Fractionné court']].map(([p, t]) => { const s = (k * p) / 100; return [`${p} %`, `${nb(s, 3)} km/h`, allure(s), duree(360 / s), duree(1440 / s), duree(3600 / s), t]; })));
  }
  fill(zone, h('div', { class: 'carte form', style: 'margin-bottom:20px' }, choix([['dc', 'Test de 6 minutes'], ['cooper', 'Test de Cooper'], ['vma', 'Je connais ma VMA']], mode, (x) => { mode = x; d.value = mode === 'cooper' ? '2600' : '1400'; maj(); }, 'Méthode'), h('div', { class: 'duo' }, cV, cD)), out);
  d.value = '1400';
  maj();
}
export function intervalles(zone) {
  const E = curseur('Effort', { min: 5, max: 300, pas: 5, val: 30, unite: 's' }, () => {});
  const R = curseur('Récupération', { min: 5, max: 300, pas: 5, val: 30, unite: 's' }, () => {});
  const N = curseur('Répétitions', { min: 2, max: 30, val: 10 }, () => {});
  const z = h('div', {});
  const pret = () => fill(z, chrono([{ nom: 'Prépare-toi', sec: 10 }, ...Array.from({ length: N.val }, (_, i) => [{ nom: `Effort ${i + 1}`, sec: E.val, aide: 'À fond !' }, ...(i < N.val - 1 ? [{ nom: 'Récupération', sec: R.val, aide: 'Respire, trottine.' }] : [])]).flat()], { fin: 'Séance terminée !' }));
  fill(zone, h('div', { class: 'deux' }, h('div', { class: 'carte form' }, h('div', { class: 'cats', style: 'margin:0' }, [['30/30', 30, 30, 10], ['15/15', 15, 15, 16], ['Tabata', 20, 10, 8], ['1 min / 1 min', 60, 60, 6], ['Gainage', 45, 15, 6]].map(([t, a, b, c]) => h('button', { type: 'button', onclick: () => { E.val = a; R.val = b; N.val = c; pret(); } }, t))), E, R, N, btn('Préparer cette séance', pret, 'check', 'plein')), z));
  pret();
}
export function perfs(zone, ctx) {
  const mem = ctx.memoire('perfs', { l: [] });
  const UN = { Course: ['s', false], Saut: ['m', true], Lancer: ['m', true], Natation: ['s', false], Musculation: ['kg', true], Autre: ['', true] };
  const a = saisie({ maxlength: 40, placeholder: '100 m', required: true, list: 'ep' });
  const t = select(Object.keys(UN).map((x) => [x, x]), 'Course');
  const v = saisie({ placeholder: '13,4', inputmode: 'decimal', required: true });
  const d = saisie({ type: 'date', value: iso(), max: iso(), required: true });
  const out = h('div', { class: 'lab-formules', style: 'margin-top:20px' });
  function rendre() {
    const g = Map.groupBy ? Map.groupBy(mem.v.l, (x) => `${x.a}|${x.t}`) : mem.v.l.reduce((m, x) => { const k = `${x.a}|${x.t}`; m.set(k, [...(m.get(k) || []), x]); return m; }, new Map());
    fill(out, [...g].map(([k, l]) => {
      const [nom, ty] = k.split('|'); const [u, haut] = UN[ty] || UN.Autre;
      l = [...l].sort((x, y) => x.d.localeCompare(y.d));
      const rec = l.reduce((m, x) => (haut ? x.v > m.v : x.v < m.v) ? x : m);
      const c = toile((x, W, H, co) => { const vs = l.map((p) => p.v); const [lo, hi] = [Math.min(...vs), Math.max(...vs)]; const m = (hi - lo || Math.abs(hi) || 1) * 0.25; const { X, Y } = repere(x, W, H, co, { x0: 0.5, x1: Math.max(l.length, 2) + 0.5, y0: lo - m, y1: hi + m, ny: u, nx: 'essai' }); trait(x, '#3ecf7f', 4, l.map((p, i) => [X(i + 1), Y(p.v)])); l.forEach((p, i) => point(x, p === rec ? '#ffd43b' : '#3ecf7f', X(i + 1), Y(p.v), p === rec ? 8 : 5)); }, { hauteur: 220, label: `Progression : ${nom}` });
      return h('section', { class: 'carte' }, h('h2', { class: 'lab-h' }, nom), h('p', { class: 'lab-rendu ok' }, `Record : ${nb(rec.v, 6)} ${u}`), c.el, h('ul', { class: 'lab-puces' }, l.slice(-5).reverse().map((x) => h('li', {}, h('span', {}, new Date(`${x.d}T12:00`).toLocaleDateString('fr-FR')), h('strong', {}, `${nb(x.v, 6)} ${u}`), h('button', { class: 'ico', type: 'button', 'aria-label': 'Supprimer cette performance', onclick: () => { mem.v.l.splice(mem.v.l.indexOf(x), 1); mem.ecrire(); rendre(); } }, icon('x'))))));
    }), mem.v.l.length ? null : h('p', { class: 'discret' }, 'Note ta première performance : tu verras ta progression et ton record.'));
  }
  fill(zone, h('form', { class: 'carte form', onsubmit: (e) => { e.preventDefault(); const x = lire(v.value); if (x === null || x < 0) { toast('Écris un nombre, par exemple 13,4.'); v.focus(); return; } if (mem.v.l.length >= 500) { toast('Cinq cents performances au maximum.'); return; } mem.v.l.push({ a: a.value.trim().replaceAll('|', ' ') || 'Épreuve', t: t.value, v: x, d: d.value || iso() }); mem.ecrire(); v.value = ''; rendre(); toast('C’est noté.', 'ok'); } }, h('div', { class: 'duo' }, champ('Épreuve', a), champ('Type', t), champ('Résultat (secondes, mètres ou kilos)', v), champ('Date', d)), h('div', {}, h('button', { class: 'btn plein' }, icon('plus'), 'Ajouter')), h('datalist', { id: 'ep' }, ['50 m', '100 m', '400 m', '800 m', '3 000 m', 'Saut en longueur', 'Saut en hauteur', 'Lancer de poids', '50 m nage libre', 'Développé couché'].map((x) => h('option', { value: x })))), out);
  rendre();
}
export function equipes(zone, ctx) {
  const mem = ctx.memoire('equipes', { noms: '' });
  const t = saisie({ rows: 8, maxlength: 4000, placeholder: 'Un prénom par ligne', oninput: () => { mem.v.noms = t.value; mem.ecrire(); } });
  t.value = mem.v.noms;
  const N = curseur('Nombre d’équipes', { min: 2, max: 10, val: 4 }, () => {});
  const out = h('div', {});
  const tirer = () => {
    const l = melanger([...new Set(t.value.split(/[\n,;]/).map((x) => x.trim()).filter(Boolean))]);
    if (l.length < N.val) { toast(`Il faut au moins ${N.val} prénoms.`); return; }
    const eq = Array.from({ length: N.val }, () => []);
    l.forEach((x, i) => eq[i % N.val].push(x));
    const T = ['bleu', 'jaune', 'rose', 'vert', 'orange', 'violet', 'cyan', 'rouge', 'menthe', 'ardoise'];
    const noms = eq.map((_, i) => (N.val % 2 && i === N.val ? null : i + 1));
    const r = N.val % 2 ? [...noms, null] : noms;
    const tours = Array.from({ length: r.length - 1 }, () => { const m = []; for (let i = 0; i < r.length / 2; i++) if (r[i] && r.at(-1 - i)) m.push(`${r[i]} contre ${r.at(-1 - i)}`); r.splice(1, 0, r.pop()); return m; });
    fill(out, h('div', { class: 'lab-equipes' }, eq.map((e, i) => h('section', { class: `tuile aplat t-${T[i]}` }, h('h2', {}, `Équipe ${i + 1}`), h('p', {}, e.join(', '))))), carte('Tous les matchs', h('ol', { class: 'lab-etapes' }, tours.map((m, i) => h('li', {}, h('strong', {}, `Tour ${i + 1} : `), m.join(', '))))));
  };
  fill(zone, h('div', { class: 'deux' }, h('div', { class: 'carte form' }, champ('Les joueurs', t), N, btn('Faire les équipes', tirer, 'shuffle', 'plein lg')), h('div', { class: 'pile-v' }, out)));
}
export const sante = (zone) => {
  const a = saisie({ value: '16', inputmode: 'numeric', oninput: () => maj() });
  const r = saisie({ value: '65', inputmode: 'numeric', oninput: () => maj() });
  const out = h('div', {});
  let t0 = 0; let n = 0;
  const b = btn('Taper à chaque battement', () => { const t = performance.now(); if (t - t0 > 3000) n = 0; if (!n) { b.deb = t; } n += 1; t0 = t; if (n > 4) { r.value = String(Math.round(((n - 1) * 60000) / (t - b.deb))); maj(); } }, 'hand', 'lg');
  function maj() { const x = lire(a.value); const f = lire(r.value); if (!x || x < 5 || x > 110 || !f || f < 30 || f > 150) { fill(out, h('p', { class: 'lab-rendu' }, 'Entre ton âge et ton pouls au repos.')); return; } const max = Math.round(208 - 0.7 * x); const z = (p) => Math.round(f + (max - f) * p); fill(out, resultat('Fréquence maximale estimée', `${max}`, 'battements par minute', 't-rouge'), h('div', { style: 'height:16px' }), tableau(['Zone', 'Battements par minute', 'Effet'], [['Échauffement', `${z(0.5)} à ${z(0.6)}`, 'On peut parler sans effort'], ['Endurance', `${z(0.6)} à ${z(0.75)}`, 'On tient longtemps'], ['Seuil', `${z(0.75)} à ${z(0.88)}`, 'Parler devient difficile'], ['Intense', `${z(0.88)} à ${max}`, 'Quelques minutes seulement']])); }
  fill(zone, h('div', { class: 'deux' }, h('div', { class: 'carte form' }, champ('Âge', a), champ('Pouls au repos', r, { aide: 'Ou pose deux doigts sur ton poignet et tape en rythme.' }), b), h('div', {}, out)), h('p', { class: 'discret petit', style: 'margin-top:14px' }, 'Ce sont des estimations. En cas de doute sur ta santé, demande à un médecin.'));
  maj();
};

// ═══ Pour toutes les matières ═══
export function grandoral(zone, ctx) {
  const mem = ctx.memoire('grandoral', { q: ['', ''] });
  const ch = [0, 1].map((i) => { const x = saisie({ rows: 2, maxlength: 400, placeholder: i ? 'Comment…' : 'En quoi…', oninput: () => { mem.v.q[i] = x.value; mem.ecrire(); } }); x.value = mem.v.q[i] || ''; return champ(`Question ${i + 1}`, x); });
  const z = h('div', { class: 'pile-v' });
  const jury = h('div', {});
  const tirer = () => { const [c, l] = pris(Object.entries(JURY)); const q = pris(l); fill(jury, h('section', { class: 'tuile aplat t-violet' }, h('p', {}, c), h('h2', {}, q), h('div', { class: 'rang', style: 'margin-top:16px' }, btn('Autre question', tirer, 'shuffle', 'plein'), btn('Écouter', () => parler(q), 'son')))); };
  const lancer = () => { const l = mem.v.q.filter((x) => x?.trim()); fill(z, l.length ? h('section', { class: 'tuile aplat t-jaune' }, h('p', {}, 'Le jury a choisi'), h('h2', {}, pris(l))) : null, chrono([{ nom: 'Préparation', sec: 1200, aide: 'Vingt minutes pour préparer, avec un brouillon.' }, { nom: 'Exposé', sec: 600, aide: 'Dix minutes debout, sans notes : ta question, pourquoi tu l’as choisie, ta réponse.' }, { nom: 'Échange', sec: 600, aide: 'Dix minutes de questions : utilise le tirage juste en dessous.' }]), jury); tirer(); };
  fill(zone, h('div', { class: 'deux' }, h('div', { class: 'carte form' }, h('h2', { class: 'lab-h' }, 'Mes deux questions'), ch, btn('Commencer l’oral', lancer, 'play', 'plein lg'), h('ul', { class: 'lab-etapes' }, ['Ouvre par un fait qui surprend ou une histoire vécue.', 'Annonce ton plan en une phrase.', 'Regarde chaque juré, parle lentement, fais des silences.', 'Termine par une phrase préparée par cœur.'].map((x) => h('li', {}, x)))), z));
  lancer();
}
export function parcoursup(zone, ctx) {
  const mem = ctx.memoire('parcoursup', { l: [{ nom: 'Mon premier vœu', t: '' }], i: 0 });
  const d = mem.v;
  if (!Array.isArray(d.l) || !d.l.length) d.l = [{ nom: 'Mon premier vœu', t: '' }];
  const t = saisie({ rows: 16, lang: 'fr', spellcheck: 'true', oninput: () => { cur().t = t.value; mem.ecrire(); maj(); } });
  const nom = saisie({ maxlength: 60, oninput: () => { cur().nom = nom.value; mem.ecrire(); menu(); } });
  const cpt = h('p', { class: 'lab-rendu', 'aria-live': 'polite' });
  const jauge = h('i', {});
  const avis = h('ul', { class: 'lab-puces' });
  const bar = h('div', { class: 'cats', role: 'group', 'aria-label': 'Vœux' });
  const cur = () => d.l[d.i] || d.l[d.i = 0];
  const menu = () => fill(bar, d.l.map((x, i) => h('button', { type: 'button', 'aria-pressed': String(i === d.i), onclick: () => { d.i = i; mem.ecrire(); ouvrir(); } }, x.nom || 'Sans nom')), d.l.length < 20 ? h('button', { type: 'button', onclick: () => { d.l.push({ nom: `Vœu ${d.l.length + 1}`, t: '' }); d.i = d.l.length - 1; mem.ecrire(); ouvrir(); nom.focus(); } }, icon('plus'), 'Nouveau vœu') : null);
  function maj() {
    const v = t.value; const n = v.length;
    cpt.textContent = `${n} sur 1 500 caractères${n > 1500 ? `, ${n - 1500} de trop` : ''}`; cpt.classList.toggle('ok', n > 0 && n <= 1500); cpt.classList.toggle('trop', n > 1500); jauge.style.width = `${Math.min(100, n / 15)}%`;
    const c = [[/\b(formation|licence|but|bts|école|cpge|prépa|master|iut|université)\b/i.test(v), 'Parle de la formation précise'], [/\b(stage|bénévol|job|association|journées? portes ouvertes|salon|club|projet|rencontr)/i.test(v), 'Donne une expérience concrète'], [/\b(spécialité|matière|maths|physique|svt|nsi|ses|hggsp|hlp|llcer|français|histoire)\b/i.test(v), 'Fais le lien avec tes spécialités'], [/\b(métier|devenir|carrière|plus tard|travailler|profession)\b/i.test(v), 'Dis où tu veux aller ensuite'], [/\b(sérieu|rigou|organis|curieu|persévér|autonom|équipe|motiv|travailleu)/i.test(v), 'Cite une qualité, avec une preuve'], [n >= 800 && n <= 1500, 'Reste entre 800 et 1 500 caractères'], [n > 0 && !/depuis (mon plus jeune âge|toujours|tout petit|toute petite)|passionnée? depuis/i.test(v), 'Évite les phrases toutes faites'], [n > 0 && !/[!]{2,}|\bcar car\b| ,|[a-zé]\.[A-Z]/.test(v), 'Soigne la ponctuation']];
    fill(avis, c.map(([ok, x]) => h('li', { class: ok ? 'ok' : '' }, icon(ok ? 'check' : 'circle'), h('span', {}, x))));
  }
  function ouvrir() { menu(); t.value = cur().t; nom.value = cur().nom; maj(); }
  const PLAN = 'Pourquoi cette formation : \n\nCe qui m’y a préparé (spécialités, projets) : \n\nUne expérience qui le prouve : \n\nMes qualités, avec un exemple : \n\nMon projet ensuite : ';
  fill(zone, bar, h('div', { class: 'deux g' }, h('div', { class: 'carte form' }, champ('Le vœu', nom), champ('Ma lettre', t), h('div', { class: 'jauge' }, jauge), cpt, h('div', { class: 'rang' }, btn('Copier', () => copier(t.value), 'copy', 'plein'), btn('Écouter', () => (t.value.trim() ? parler(t.value) : toast('Ta lettre est vide.')), 'son'), btn('Mettre le plan', async () => { if (!t.value.trim() || await confirmer('Remplacer ta lettre ?', 'Le plan prendra sa place.', { ok: 'Remplacer', danger: true })) { t.value = PLAN; cur().t = PLAN; mem.ecrire(); maj(); } }, 'outline'), btn('Supprimer', async () => { if (await confirmer('Supprimer cette lettre ?', cur().nom, { ok: 'Supprimer', danger: true })) { d.l.splice(d.i, 1); d.i = 0; if (!d.l.length) d.l.push({ nom: 'Mon premier vœu', t: '' }); mem.ecrire(); ouvrir(); } }, 'trash'))), carte('À vérifier', avis)));
  ouvrir();
}
export function mails(zone) {
  const M = { 'Demander un délai': ['Demande de délai', (x) => `Bonjour ${x.p || 'Madame, Monsieur'},\n\nJe vous écris au sujet du travail à rendre ${x.s || '(précise lequel)'}. Je n’ai pas pu le terminer à temps parce que ${x.d || '(donne la raison)'}.\n\nSerait-il possible de vous le rendre un peu plus tard ?\n\nJe vous remercie par avance.\n\nBien cordialement,\n${x.n || 'Prénom Nom, classe'}`], 'Prévenir d’une absence': ['Absence', (x) => `Bonjour ${x.p || 'Madame, Monsieur'},\n\nJe serai absent(e) ${x.s || '(date)'} pour la raison suivante : ${x.d || '(raison)'}.\n\nPourriez-vous m’indiquer ce qu’il faudra rattraper ?\n\nMerci d’avance.\n\nBien cordialement,\n${x.n || 'Prénom Nom, classe'}`], 'Chercher un stage': ['Demande de stage', (x) => `Bonjour ${x.p || 'Madame, Monsieur'},\n\nActuellement élève au lycée, je cherche un stage ${x.s || '(dates)'}. Votre structure m’intéresse parce que ${x.d || '(dis pourquoi, avec un détail précis)'}.\n\nSérieux(se) et curieux(se), je serais heureux(se) de découvrir votre métier à vos côtés. Je reste disponible pour un entretien.\n\nVous remerciant de votre attention,\nBien cordialement,\n${x.n || 'Prénom Nom, téléphone'}`], 'Demander une explication': ['Question sur le cours', (x) => `Bonjour ${x.p || 'Madame, Monsieur'},\n\nEn révisant ${x.s || '(le chapitre)'}, je n’ai pas compris le point suivant : ${x.d || '(précise)'}.\n\nAuriez-vous un moment pour me l’expliquer ?\n\nMerci beaucoup.\n\nBien cordialement,\n${x.n || 'Prénom Nom, classe'}`], 'Contester une note': ['Question sur ma copie', (x) => `Bonjour ${x.p || 'Madame, Monsieur'},\n\nEn relisant ma copie ${x.s || '(quel contrôle)'}, je me suis posé une question : ${x.d || '(précise le point)'}.\n\nSerait-il possible d’en parler à la fin d’un cours ?\n\nJe vous remercie.\n\nBien cordialement,\n${x.n || 'Prénom Nom, classe'}`], 'Demander une lettre de recommandation': ['Lettre de recommandation', (x) => `Bonjour ${x.p || 'Madame, Monsieur'},\n\nJe postule ${x.s || '(à quelle formation)'} et votre avis compterait beaucoup, car ${x.d || '(pourquoi ce professeur)'}.\n\nAccepteriez-vous d’écrire quelques lignes pour appuyer ma candidature ?\n\nAvec mes remerciements,\n${x.n || 'Prénom Nom, classe'}`] };
  let m = Object.keys(M)[0];
  const ch = { p: saisie({ placeholder: 'Madame Martin', oninput: () => maj() }), s: saisie({ placeholder: 'pour lundi 12', oninput: () => maj() }), d: saisie({ placeholder: 'j’étais malade', oninput: () => maj() }), n: saisie({ placeholder: 'Prénom Nom, classe', oninput: () => maj() }) };
  const t = saisie({ rows: 15, 'aria-label': 'Le message' });
  const obj = h('p', { class: 'lab-rendu ok' });
  const maj = () => { obj.textContent = `Objet : ${M[m][0]}`; t.value = M[m][1](Object.fromEntries(Object.entries(ch).map(([k, i]) => [k, i.value.trim()]))); };
  fill(zone, h('div', { class: 'cats', role: 'group', 'aria-label': 'Modèle' }, Object.keys(M).map((k) => h('button', { type: 'button', 'aria-pressed': String(k === m), onclick: (e) => { m = k; for (const b of e.currentTarget.parentElement.children) b.setAttribute('aria-pressed', String(b === e.currentTarget)); maj(); } }, k))), h('div', { class: 'deux' }, h('div', { class: 'carte form' }, champ('À qui', ch.p), champ('Quoi ou quand', ch.s), champ('Pourquoi', ch.d), champ('Ta signature', ch.n)), h('div', { class: 'carte form' }, obj, t, btn('Copier', () => copier(t.value), 'copy', 'plein lg'))));
  maj();
}
export function sources(zone, ctx) {
  const mem = ctx.memoire('sources', { l: [] });
  let type = 'site';
  const CH = { site: [['auteur', 'Auteur (Nom, Prénom)'], ['titre', 'Titre de la page'], ['lieu', 'Nom du site'], ['annee', 'Date de publication'], ['url', 'Adresse du site']], livre: [['auteur', 'Auteur (Nom, Prénom)'], ['titre', 'Titre du livre'], ['lieu', 'Éditeur'], ['annee', 'Année']], article: [['auteur', 'Auteur (Nom, Prénom)'], ['titre', 'Titre de l’article'], ['lieu', 'Journal ou revue'], ['annee', 'Date'], ['url', 'Adresse (si en ligne)']], video: [['auteur', 'Chaîne ou réalisateur'], ['titre', 'Titre de la vidéo'], ['lieu', 'Plateforme'], ['annee', 'Année'], ['url', 'Adresse']] };
  let ins = {};
  const f = h('div', { class: 'duo' });
  const out = h('div', {});
  const citer = (x) => { const c = [x.auteur && x.auteur.replace(/^[^,]+/, (n) => n.toUpperCase())].filter(Boolean); if (x.titre) c.push(x.type === 'article' ? `« ${x.titre} »` : x.titre); if (x.lieu) c.push(x.lieu); if (x.annee) c.push(x.annee); return `${c.join('. ')}.${x.url ? ` Disponible sur : ${x.url} (consulté le ${x.vu}).` : ''}`; };
  const champs = () => { ins = {}; fill(f, CH[type].map(([k, n]) => champ(n, ins[k] = saisie({ maxlength: 300 })))); };
  const rendre = () => { const l = [...mem.v.l].map(citer).sort((a, b) => a.localeCompare(b, 'fr')); fill(out, carte('Ma bibliographie', l.length ? h('ul', { class: 'lab-puces' }, [...mem.v.l].sort((a, b) => citer(a).localeCompare(citer(b), 'fr')).map((x) => h('li', {}, h('span', {}, citer(x)), h('button', { class: 'ico', type: 'button', 'aria-label': 'Retirer cette source', onclick: () => { mem.v.l.splice(mem.v.l.indexOf(x), 1); mem.ecrire(); rendre(); } }, icon('x'))))) : h('p', { class: 'discret' }, 'Ajoute une source : elle se met en forme toute seule, classée par ordre alphabétique.'), l.length ? btn('Tout copier', () => copier(l.join('\n')), 'copy', 'plein') : null)); };
  fill(zone, h('div', { class: 'deux' }, h('form', { class: 'carte form', onsubmit: (e) => { e.preventDefault(); const x = { type, vu: new Date().toLocaleDateString('fr-FR') }; for (const [k, i] of Object.entries(ins)) x[k] = i.value.trim(); if (!x.titre) { toast('Il faut au moins un titre.'); ins.titre.focus(); return; } if (mem.v.l.length >= 200) return; mem.v.l.push(x); mem.ecrire(); champs(); rendre(); } }, choix([['site', 'Site'], ['livre', 'Livre'], ['article', 'Article'], ['video', 'Vidéo']], type, (v) => { type = v; champs(); }, 'Type'), f, h('div', {}, h('button', { class: 'btn plein' }, icon('plus'), 'Ajouter'))), out));
  champs();
  rendre();
}
export function ambiance(zone) {
  let ac = null;
  const S = [['Pluie', 'pluie', 900, 0.5], ['Océan', 'ocean', 500, 0.12], ['Vent', 'vent', 350, 0.25], ['Bruit blanc', 'blanc', 8000, 0], ['Bruit brun', 'brun', 160, 0]];
  const noeuds = {};
  const bruit = () => { const b = ac.createBuffer(1, ac.sampleRate * 4, ac.sampleRate); const d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = ac.createBufferSource(); s.buffer = b; s.loop = true; return s; };
  const regler = (id, v) => {
    if (!ac) { try { ac = new AudioContext(); } catch { toast('Ton navigateur ne sait pas jouer ces sons.', 'err'); return; } }
    if (ac.state === 'suspended') ac.resume();
    if (!noeuds[id]) {
      const [, , f, lfo] = S.find((x) => x[1] === id);
      const src = bruit(); const fi = ac.createBiquadFilter(); fi.type = 'lowpass'; fi.frequency.value = f; const g = ac.createGain(); g.gain.value = 0;
      src.connect(fi).connect(g).connect(ac.destination); src.start();
      if (lfo) { const o = ac.createOscillator(); o.frequency.value = lfo; const k = ac.createGain(); k.gain.value = f * 0.4; o.connect(k).connect(fi.frequency); o.start(); }
      noeuds[id] = g;
    }
    noeuds[id].gain.setTargetAtTime((v / 100) * (id === 'brun' ? 0.9 : 0.35), ac.currentTime, 0.2);
  };
  const cs = S.map(([n, id]) => curseur(n, { min: 0, max: 100, val: 0, unite: '%' }, (v) => regler(id, v)));
  const tout = (l) => S.forEach(([, id], i) => { cs[i].val = l[id] || 0; if (l[id] || noeuds[id]) regler(id, l[id] || 0); });
  fill(zone, h('div', { class: 'carte form' }, h('div', { class: 'cats', style: 'margin:0' }, [['Orage au loin', { pluie: 60, brun: 50 }], ['Bord de mer', { ocean: 70, vent: 20 }], ['Cabane en forêt', { vent: 50, pluie: 20 }], ['Concentration', { brun: 60 }], ['Silence', {}]].map(([t, l]) => h('button', { type: 'button', onclick: () => tout(l) }, t))), cs, h('p', { class: 'discret petit' }, 'Fabriqué par ton appareil : aucun téléchargement. Le son s’arrête quand tu quittes la page.')));
}
export { horloge, pluriel };

export function hasard(zone, ctx) {
  const mem = ctx.memoire('hasard', { liste: '', hist: [] });
  const t = saisie({ rows: 6, maxlength: 4000, placeholder: 'Maths\nAnglais\nHistoire', 'aria-label': 'Les choix, un par ligne' });
  t.value = mem.v.liste;
  t.oninput = () => { mem.v.liste = t.value; mem.ecrire(); };
  const out = h('div', { 'aria-live': 'polite', class: 'pile-v' });
  const hist = h('ol', { class: 'lab-puces' });
  const dire = (titre, v, detail, c = 't-jaune') => { fill(out, resultat(titre, v, detail, c)); mem.v.hist.unshift(`${titre} : ${String(v).replace(/\n/g, ', ')}`); mem.v.hist = mem.v.hist.slice(0, 12); mem.ecrire(); voir(); };
  const voir = () => fill(hist, mem.v.hist.map((x) => h('li', {}, h('span', {}, x))));
  const lignes = () => { const l = t.value.split('\n').map((x) => x.trim()).filter(Boolean); if (l.length < 2) { toast('Donne au moins deux choix, un par ligne.'); return null; } return l; };
  const de = h('input', { type: 'number', min: 1, max: 1000, value: 1, class: 'saisie', 'aria-label': 'De' });
  const a = h('input', { type: 'number', min: 2, max: 100000, value: 100, class: 'saisie', 'aria-label': 'À' });
  const g = curseur('Groupes de', { min: 2, max: 8, val: 3, unite: 'personnes' });
  fill(zone, h('div', { class: 'deux' },
    h('div', { class: 'carte form' }, champ('Je n’arrive pas à choisir', t, { aide: 'Un choix par ligne : matières, noms, idées…' }), h('div', { class: 'rang' },
      btn('Choisir pour moi', () => { const l = lignes(); if (l) dire('C’est décidé', pris(l)); }, 'shuffle', 'plein'),
      btn('Mélanger l’ordre', () => { const l = lignes(); if (l) dire('Dans cet ordre', melanger(l).map((x, i) => `${i + 1}. ${x}`).join('\n'), null, 't-vert'); }, 'list'),
      btn('Faire des groupes', () => { const l = lignes(); if (!l) return; const m = melanger(l); const n = Math.max(1, Math.round(m.length / g.val)); const G = Array.from({ length: n }, (_, i) => m.filter((_, k) => k % n === i)); dire(`${n} groupe${n > 1 ? 's' : ''}`, G.map((x, i) => `${i + 1} : ${x.join(', ')}`).join('\n'), null, 't-bleu'); }, 'users')), g,
      h('div', { class: 'rang' }, btn('Un dé', () => dire('Dé', String(alea(1, 6))), 'dices'), btn('Deux dés', () => { const [x, y] = [alea(1, 6), alea(1, 6)]; dire('Deux dés', `${x} + ${y} = ${x + y}`); }, 'dices'), btn('Pile ou face', () => dire('Pièce', pris(['Pile', 'Face'])), 'refresh')),
      h('div', { class: 'duo' }, champ('Un nombre de', de), champ('à', a)), btn('Tirer un nombre', () => { const [x, y] = [Math.round(Number(de.value)), Math.round(Number(a.value))]; if (!(y > x)) { toast('Le second nombre doit être plus grand.'); return; } dire('Nombre', String(alea(x, y)), `entre ${x} et ${y}`); }, 'calc')),
    h('div', { class: 'pile-v' }, out, carte('Derniers tirages', hist))));
  fill(out, resultat('Le hasard décide', '?', 'Choisis un tirage.', 't-jaune'));
  voir();
}
