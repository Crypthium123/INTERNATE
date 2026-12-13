// Les couvertures de cahier : un dessin géométrique par matière, varié selon le cours.
// Tout est fabriqué ici à partir de nombres : aucun texte venant d'un utilisateur n'entre dans ce SVG.
import { h } from './dom.js';
import { matiere } from '../../data/referentiel.js';

const N = '#141417'; // encre
const B = '#fff';
const O = 'rgba(20,20,23,.15)'; // ombre de la couleur
const L = 'rgba(255,255,255,.5)'; // lumière de la couleur
const C = 'var(--c)';

/** Hasard reproductible : le même cours garde toujours la même couverture. */
function hasard(graine) {
  let s = 7;
  for (const c of String(graine)) s = (s * 31 + c.charCodeAt(0)) % 2147483647;
  s = s || 1;
  return () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
}
const cercle = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
const anneau = (x, y, r, w, f, plus = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${f}" stroke-width="${w}" ${plus}/>`;
const bulleDe = (lettre) => `<path d="M60 70h170a26 26 0 0 1 26 26v84a26 26 0 0 1-26 26h-96l-46 46v-46H60a26 26 0 0 1-26-26V96a26 26 0 0 1 26-26Z" fill="${O}" transform="translate(-14 22)"/><path d="M196 46h150a28 28 0 0 1 28 28v104a28 28 0 0 1-28 28h-4v50l-52-50h-94a28 28 0 0 1-28-28V74a28 28 0 0 1 28-28Z" fill="${N}"/><text x="271" y="166" text-anchor="middle" font-size="116" font-weight="800" fill="${C}" style="font-family:var(--titre)">${lettre}</text>`;

const DESSINS = {
  sigma: (r) => { const x = 400; const y = 300; return [[310, O], [246, L], [184, N], [122, B], [62, C]].map(([k, f]) => cercle(x, y, k, f)).join('') + (r() > 0.5 ? `<path d="M40 300 120 180l80 120Z" fill="${O}"/>` : `<rect x="50" y="200" width="100" height="100" fill="${O}"/>`) + cercle(130, 130, 20, N); },
  flask: (r) => { const a = Math.round(r() * 60); return cercle(270, 160, 168, L) + [a, a + 60, a + 120].map((d) => `<ellipse cx="270" cy="160" rx="142" ry="50" fill="none" stroke="${N}" stroke-width="11" transform="rotate(${d} 270 160)"/>`).join('') + cercle(270, 160, 30, B) + [a, a + 60, a + 120].map((d, i) => `<circle cx="${i % 2 ? 412 : 128}" cy="160" r="16" fill="${N}" transform="rotate(${d} 270 160)"/>`).join(''); },
  leaf: (r) => { const t = Math.round(r() * 10); const f = 'M0 0C62-64 62-168 0-236-62-168-62-64 0 0Z'; return cercle(270, 320, 250, O) + [[-72, O], [-48, N], [-24, L], [0, B], [24, N], [48, L], [72, O]].map(([d, c]) => `<path d="${f}" fill="${c}" transform="translate(270 316) rotate(${d + t})"/>`).join(''); },
  code: (r) => { let s = ''; for (let y = 0; y < 8; y++) for (let x = 2; x < 10; x++) { const k = r(); if (k < x / 13) s += `<rect x="${x * 40}" y="${y * 40}" width="40" height="40" fill="${[N, N, B, O, L][Math.floor(r() * 5)]}"/>`; } return s; },
  cog: () => `<g transform="translate(270 190)">${anneau(0, 0, 128, 40, N, 'stroke-dasharray="50.270 50.270"')}${cercle(0, 0, 118, N)}${cercle(0, 0, 58, C)}${cercle(0, 0, 26, B)}</g><g transform="translate(112 246)">${anneau(0, 0, 64, 28, B, 'stroke-dasharray="33.510 33.510"')}${cercle(0, 0, 58, B)}${cercle(0, 0, 24, C)}</g>`,
  feather: (r) => Array.from({ length: 7 }, (_, i) => `<rect x="40" y="${24 + i * 40}" width="${180 + Math.round(r() * 160)}" height="14" rx="7" fill="${O}"/>`).join('') + `<g fill="none" stroke-width="42"><path d="m262 64-86 86 86 86" stroke="${N}"/><path d="m362 64-86 86 86 86" stroke="${B}"/></g>`,
  bulb: () => `${cercle(270, 160, 200, O)}<path d="M270 20a130 130 0 0 0 0 260Z" fill="${N}"/><path d="M270 60a130 130 0 0 1 0 260Z" fill="${B}"/>${cercle(218, 130, 24, C)}${cercle(322, 190, 24, N)}`,
  globe: (r) => { const x = 280 + Math.round(r() * 30); return `${cercle(x, 130, 96, B)}${[96, 56, 18].map((k) => `<ellipse cx="${x}" cy="130" rx="${k}" ry="96" fill="none" stroke="${C}" stroke-width="6"/>`).join('')}<path d="M${x - 96} 130h192" stroke="${C}" stroke-width="6"/><path d="M0 240Q90 150 190 226T400 190V300H0Z" fill="${O}"/><path d="M0 286Q150 190 270 262T400 236V300H0Z" fill="${N}"/>`; },
  trend: (r) => cercle(300, 90, 150, L) + Array.from({ length: 6 }, (_, i) => { const k = 46 + i * 38 + Math.round(r() * 22); return `<rect x="${88 + i * 53}" y="${300 - k}" width="43" height="${k + 8}" rx="8" fill="${i === 5 ? B : i % 2 ? N : O}"/>`; }).join(''),
  palette: (r) => `<g transform="rotate(${Math.round(r() * 20 - 10)} 260 150)"><path d="M150 60c70-60 120 20 180-10s90 80 40 120 20 110-60 110-60-60-120-40-110-40-90-90 10-60 50-90Z" fill="${N}"/>${cercle(300, 120, 46, B)}<path d="M170 250 240 130l66 120Z" fill="${C}"/></g>${cercle(96, 220, 40, L)}<path d="M30 130q24-34 48 0t48 0" fill="none" stroke="${N}" stroke-width="12" stroke-linecap="round"/>`,
  dumbbell: () => [330, 282, 234, 186, 138].map((k, i) => anneau(400, 300, k, 48, [O, L, O, L, N][i])).join('') + [354, 306, 258, 210, 162, 114].map((k) => anneau(400, 300, k, 4, B)).join('') + cercle(214, 118, 30, N),
  folder: (r) => { let s = ''; for (let y = 0; y < 3; y++) for (let x = 1; x < 4; x++) { const q = Math.floor(r() * 4); s += `<path d="M0 0h100a100 100 0 0 1-100 100Z" fill="${[N, B, O, L][Math.floor(r() * 4)]}" transform="translate(${x * 100 + 50} ${y * 100 + 50}) rotate(${q * 90}) translate(-50 -50)"/>`; } return s; },
};
Object.assign(DESSINS, {
  scale: () => `${cercle(270, 150, 170, O)}<path d="M262 40h16v220h-16Z" fill="${N}"/><rect x="200" y="252" width="140" height="18" rx="9" fill="${N}"/><rect x="130" y="64" width="280" height="16" rx="8" fill="${N}"/><path d="M76 180h128a64 64 0 0 1-128 0Z" fill="${B}"/><path d="M336 180h128a64 64 0 0 1-128 0Z" fill="${B}"/><path d="m140 76-58 104M140 76l58 104M400 76l-58 104" stroke="${N}" stroke-width="7"/>`,
  heart: () => `${cercle(290, 160, 180, O)}<path d="M280 270C120 170 140 50 220 50c40 0 60 34 60 34s20-34 60-34c80 0 100 120-60 220Z" fill="${N}"/><path d="M60 170h130l26-50 40 110 34-84 18 24h130" fill="none" stroke="${B}" stroke-width="14" stroke-linejoin="round" stroke-linecap="round"/>`,
  dna: (r) => { const k = r() * 2; let s = cercle(300, 150, 170, L); for (let i = 0; i < 12; i++) { const y = 12 + i * 26; const a = Math.sin(i * 0.62 + k) * 92; s += `<path d="M${280 - a} ${y}H${280 + a}" stroke="${O}" stroke-width="10"/>` + cercle(280 - a, y, 15, N) + cercle(280 + a, y, 15, B); } return s; },
  calc: (r) => Array.from({ length: 5 }, (_, i) => { const k = 3 + Math.floor(r() * 6); return Array.from({ length: k }, (_x, j) => `<rect x="${110 + i * 58}" y="${276 - j * 28}" width="50" height="22" rx="11" fill="${[N, B, O, N, L][(i + (j === k - 1 ? 1 : 0)) % 5]}"/>`).join(''); }).join(''),
  rocket: () => `${cercle(300, 120, 150, O)}<g transform="rotate(38 280 150)"><path d="M280-10c60 50 70 130 50 210H230c-20-80-10-160 50-210Z" fill="${N}"/><path d="m230 130-50 80 54-10ZM330 130l50 80-54-10Z" fill="${B}"/>${cercle(280, 100, 26, C)}<path d="M250 212h60l-30 70Z" fill="${B}"/></g>`,
  network: (r) => { const p = [[280, 150], [130, 80], [160, 230], [350, 50], [380, 220], [60, 170]].map(([x, y]) => [x + r() * 20, y + r() * 20]); return cercle(280, 150, 140, O) + p.slice(1).map(([x, y]) => `<path d="M${p[0][0]} ${p[0][1]}L${x} ${y}" stroke="${N}" stroke-width="10"/>`).join('') + p.slice(1).map(([x, y], i) => cercle(x, y, 28, i % 2 ? B : N)).join('') + cercle(...p[0], 54, N) + cercle(...p[0], 22, C); },
  users: () => [[140, O], [390, L], [265, N]].map(([x, f]) => `${cercle(x, f === N ? 140 : 160, f === N ? 58 : 44, f)}<path d="M${x - (f === N ? 110 : 84)} 310a${f === N ? 110 : 84} ${f === N ? 100 : 80} 0 0 1 ${f === N ? 220 : 168} 0Z" fill="${f}"/>`).join('') + cercle(265, 140, 24, B),
  mic: () => `${[190, 150, 110].map((k) => anneau(270, 140, k, 14, O)).join('')}<rect x="226" y="36" width="88" height="170" rx="44" fill="${N}"/><path d="M190 150a80 80 0 0 0 160 0M270 230v50M220 284h100" fill="none" stroke="${N}" stroke-width="14" stroke-linecap="round"/><path d="M248 86h44M248 116h44M248 146h44" stroke="${B}" stroke-width="9" stroke-linecap="round"/>`,
  activity: () => `${cercle(310, 110, 120, L)}<path d="M20 220h90l40-120 60 190 54-250 44 180h92" fill="none" stroke="${N}" stroke-width="22" stroke-linejoin="round" stroke-linecap="round"/>${cercle(90, 90, 40, B)}`,
});
const LETTRES = { langues: 'ç', anglais: 'A', espagnol: 'ñ', allemand: 'ß' };

/** Le dessin seul, calé en bas à droite. */
export function dessin(idMatiere, graine = '') {
  const m = matiere(idMatiere);
  const corps = LETTRES[m.id] ? bulleDe(LETTRES[m.id]) : (DESSINS[m.icon] || DESSINS.folder)(hasard(`${m.id}${graine}`));
  const t = document.createElement('template');
  t.innerHTML = `<svg class="art" viewBox="0 0 400 300" preserveAspectRatio="xMaxYMax slice" aria-hidden="true" focusable="false">${corps}</svg>`;
  return t.content.firstChild;
}

/** Une couverture complète : couleur, dessin, dos du cahier, étiquette. */
export const couverture = (idMatiere, graine, titre = '') => h('span', { class: `couv t-${matiere(idMatiere).teinte}` }, dessin(idMatiere, graine),
  h('span', { class: 'titre-couv' }, h('b', {}, matiere(idMatiere).court), titre ? h('i', {}, titre) : null));

/** Un mur de cahiers qui défile, pour l'accueil et la connexion (décoratif). */
const CAHIERS = [['mathematiques', 'Les suites'], ['svt', 'La cellule'], ['histoire-geo', 'La Révolution'], ['francais', 'Le Cid'], ['anglais', 'Macbeth'], ['physique-chimie', 'L’atome'], ['nsi', 'Les boucles'], ['ses', 'Le marché'], ['philosophie', 'La liberté'], ['droit', 'Les contrats'], ['medecine', 'Le cœur'], ['gestion', 'Le bilan'], ['psychologie', 'La mémoire'], ['biologie', 'L’ADN'], ['eps', 'Demi-fond'], ['arts', 'Matisse'], ['espagnol', 'El pasado'], ['sciences-ingenieur', 'Engrenages'], ['autre', 'Brouillon']];
export function mur(colonnes = 3) {
  const cols = Array.from({ length: colonnes }, (_, i) => CAHIERS.filter((_c, j) => j % colonnes === i));
  return h('div', { class: 'mur', 'aria-hidden': 'true' }, h('div', { class: 'mur-in' }, cols.map((l) => h('div', { class: 'mur-col' }, [...l, ...l, ...l].map(([m, t]) => couverture(m, t, t))))));
}

/** Une couleur stable pour une classe. */
export const teinteDe = (id) => ['bleu', 'orange', 'vert', 'violet', 'cyan', 'rose'][[...String(id)].reduce((a, x) => a + x.charCodeAt(0), 0) % 6];
