import '../../css/outils.css';
import { h, fill, icon, saisie } from '../core/dom.js';
import { outil } from '../core/shell.js';
import { UNITES, convertir, lireNombre } from '../logic/revision.js';
import { formater } from '../logic/calcul.js';

const { main } = await outil('convertisseur');
let cat = localStorage.getItem('internate:conv') || 'longueur';
if (!Object.hasOwn(UNITES, cat)) cat = 'longueur';

const cats = h('div', { class: 'cats', role: 'group', 'aria-label': 'Grandeur' }, Object.entries(UNITES).map(([id, [nom]]) => h('button', { type: 'button', 'data-id': id, onclick: () => choisir(id) }, nom)));
const a = saisie({ class: 'saisie v', inputmode: 'decimal', 'aria-label': 'Valeur à convertir', value: '1', oninput: () => maj('a') });
const b = saisie({ class: 'saisie v', inputmode: 'decimal', 'aria-label': 'Valeur convertie', oninput: () => maj('b') });
const ua = h('select', { class: 'saisie', 'aria-label': 'Unité de départ', onchange: () => maj('a') });
const ub = h('select', { class: 'saisie', 'aria-label': 'Unité d’arrivée', onchange: () => maj('a') });
const phrase = h('p', { style: 'margin-top:18px;color:var(--encre2)', 'aria-live': 'polite' });
const tbody = h('tbody');
// La valeur tapée doit pouvoir être retapée telle quelle : pas d'espaces insécables ni de « × 10ⁿ » dans les champs.
const brut = (v) => (Math.abs(v) >= 1e15 || (v && Math.abs(v) < 1e-6) ? v.toExponential(6).replace(/\.?0+e/, 'e').replace('e+', 'e') : String(Number(v.toPrecision(10)))).replace('.', ',');

function choisir(id) {
  cat = id;
  localStorage.setItem('internate:conv', id);
  const [, l, d1, d2] = UNITES[id];
  for (const s of [ua, ub]) fill(s, l.map(([u, n]) => h('option', { value: u }, `${n} (${u})`)));
  ua.value = d1;
  ub.value = d2;
  for (const x of cats.children) x.setAttribute('aria-pressed', x.dataset.id === id);
  if (lireNombre(a.value) === null) a.value = '1';
  maj('a');
}
function maj(source) {
  const [x, y, ux, uy] = source === 'a' ? [a, b, ua.value, ub.value] : [b, a, ub.value, ua.value];
  const v = lireNombre(x.value);
  x.removeAttribute('aria-invalid');
  if (v === null) { y.value = ''; phrase.textContent = x.value.trim() ? 'Entre un nombre.' : ''; if (x.value.trim()) x.setAttribute('aria-invalid', 'true'); fill(tbody); return; }
  try {
    const r = convertir(v, cat, ux, uy);
    y.value = brut(r);
    phrase.textContent = `${formater(v)} ${ux} = ${formater(r)} ${uy}`;
    fill(tbody, UNITES[cat][1].map(([u, n]) => h('tr', {}, h('td', {}, n), h('td', {}, formater(Number(convertir(v, cat, ux, u).toPrecision(8))), h('small', {}, u)))));
  } catch (e) { y.value = ''; x.setAttribute('aria-invalid', 'true'); phrase.textContent = e.message; fill(tbody); }
}
main.append(cats, h('div', { class: 'deux g' }, h('section', { class: 'carte' }, h('div', { class: 'conv' }, h('div', { class: 'champ' }, a, ua), h('button', { class: 'ico', type: 'button', 'aria-label': 'Inverser les unités', onclick: () => { [ua.value, ub.value] = [ub.value, ua.value]; maj('a'); } }, icon('swap')), h('div', { class: 'champ' }, b, ub)), phrase),
  h('section', { class: 'carte' }, h('h2', { style: 'margin-bottom:10px' }, 'Dans toutes les unités'), h('table', { class: 'conv-table' }, tbody))));
choisir(cat);
