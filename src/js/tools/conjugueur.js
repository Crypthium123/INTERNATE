import '../../css/outils.css';
import { h, fill, icon, saisie, choix, erreur } from '../core/dom.js';
import { outil } from '../core/shell.js';
import { chargerLexique, trouver, suggestions, conjuguer, indexFormes } from '../logic/conjugaison.js';

const { main } = await outil('conjugueur');
let lex;
let formes = null;
const opt = { pronominal: false, feminin: false, auxiliaire: undefined };
let inf = null;

const champ = saisie({ type: 'search', placeholder: 'Un verbe : finir, se lever, mangeons…', 'aria-label': 'Verbe à conjuguer', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', maxlength: 40, role: 'combobox', 'aria-expanded': 'false', 'aria-controls': 'suggestions' });
const menu = h('div', { class: 'suggestions', id: 'suggestions', role: 'listbox', hidden: true });
const zone = h('div', { 'aria-live': 'polite' }, h('div', { class: 'squelette' }));
const EXEMPLES = ['être', 'avoir', 'aller', 'faire', 'pouvoir', 'prendre', 'finir', 'voir', 'se souvenir', 'résoudre', 'acquérir', 'vivre'];
const form = h('form', { class: 'rang', style: 'flex-wrap:nowrap;max-width:620px', onsubmit: (e) => { e.preventDefault(); chercher(champ.value); } }, h('div', { class: 'avec-ico', style: 'flex:1' }, icon('search'), champ, menu), h('button', { class: 'btn plein' }, 'Conjuguer'));
main.append(form, zone);

let sel = -1;
function fermer() { menu.hidden = true; sel = -1; champ.setAttribute('aria-expanded', 'false'); champ.removeAttribute('aria-activedescendant'); }
function marquer() { [...menu.children].forEach((b, i) => b.setAttribute('aria-selected', i === sel)); if (sel >= 0) champ.setAttribute('aria-activedescendant', `sug-${sel}`); else champ.removeAttribute('aria-activedescendant'); }
champ.oninput = () => {
  const l = lex && champ.value.trim().length > 1 ? suggestions(lex, champ.value, 7) : [];
  const se = /^\s*(se |s['’])/i.exec(champ.value);
  if (!l.length) { fermer(); return; }
  fill(menu, l.map((v, i) => h('button', { type: 'button', tabindex: '-1', role: 'option', id: `sug-${i}`, 'aria-selected': 'false', onpointerdown: (e) => { e.preventDefault(); chercher(se ? `${/^[aeiouyéèêâîh]/.test(v) ? 's’' : 'se '}${v}` : v); } }, v)));
  sel = -1;
  menu.hidden = false;
  champ.setAttribute('aria-expanded', 'true');
};
champ.onblur = fermer;
champ.onkeydown = (e) => {
  if (menu.hidden) return;
  const n = menu.children.length;
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sel = e.key === 'ArrowDown' ? (sel + 1) % n : (sel + n - 1) % n; marquer(); } else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); fermer(); } else if (e.key === 'Enter' && sel >= 0) { e.preventDefault(); chercher(menu.children[sel].textContent); }
};

function chercher(q) {
  fermer();
  if (!lex || !q.trim()) return;
  champ.value = q.trim();
  let r = trouver(lex, q);
  let note = null;
  if (!r) {
    formes ||= indexFormes(lex);
    const f = formes.get(q.trim().toLowerCase().replace(/’/g, "'"));
    if (f) { r = { inf: f, pronominal: false }; note = `« ${q.trim()} » est une forme du verbe ${f}.`; }
  }
  if (!r) {
    inf = null;
    const l = suggestions(lex, q.trim().slice(0, Math.max(2, q.trim().length - 2)), 6);
    fill(zone, h('p', { class: 'alerte err', style: 'margin-top:22px;max-width:620px' }, icon('warn'), h('span', {}, `« ${q.trim()} » n’est pas un verbe connu.`, l.length ? ' Tu voulais dire :' : ' Vérifie l’orthographe.')), l.length ? h('div', { class: 'cats', style: 'margin-top:14px' }, l.map((v) => h('button', { type: 'button', onclick: () => chercher(v) }, v))) : null);
    return;
  }
  inf = r.inf;
  opt.pronominal = r.pronominal;
  opt.feminin = false;
  opt.auxiliaire = undefined;
  history.replaceState(null, '', `?verbe=${encodeURIComponent(r.pronominal ? `se ${inf}` : inf)}`);
  rendre(note);
}
function rendre(note) {
  const c = conjuguer(lex, inf, opt);
  if (!c) return;
  fill(zone, h('div', { class: 'conj-tete' }, h('h2', {}, c.titre), h('span', { class: 'etq' }, c.groupe), h('span', { class: 'etq' }, `auxiliaire ${c.auxiliaire}`)),
    note ? h('p', { class: 'discret', style: 'margin-bottom:8px' }, note) : null,
    h('div', { class: 'rang', style: 'margin-top:12px' },
      choix([['m', 'Masculin'], ['f', 'Féminin']], opt.feminin ? 'f' : 'm', (v) => { opt.feminin = v === 'f'; rendre(); }, 'Genre'),
      choix([['n', 'Forme simple'], ['p', 'Pronominal']], opt.pronominal ? 'p' : 'n', (v) => { opt.pronominal = v === 'p'; rendre(); }, 'Forme'),
      c.double && !opt.pronominal ? choix([['être', 'Avec être'], ['avoir', 'Avec avoir']], c.auxiliaire, (v) => { opt.auxiliaire = v; rendre(); }, 'Auxiliaire') : null),
    c.modes.map((m) => h('section', {}, h('h3', { class: 'mode-titre' }, m.mode), h('div', { class: 'temps-grille' }, m.temps.map((t) => h('div', { class: 'temps-carte' }, h('h4', {}, t.nom), h('ul', {}, t.lignes.map(([s, f]) => h('li', {}, s ? h('span', {}, s) : null, f)))))))));
}
try {
  const raw = (await import('../../data/verbes.json')).default;
  lex = chargerLexique(raw);
  const v = new URLSearchParams(location.search).get('verbe');
  if (v) chercher(v);
  else {
    fill(zone, h('p', { class: 'discret', style: 'margin:26px 0 12px' }, 'Ou choisis un verbe courant :'), h('div', { class: 'cats' }, EXEMPLES.map((x) => h('button', { type: 'button', onclick: () => chercher(x) }, x))));
    champ.focus({ preventScroll: true });
  }
} catch (e) { fill(zone); erreur(e); }
