// Mise en forme des cours : petit Markdown + formules LaTeX. Construit des nœuds, jamais de HTML brut.
import { h } from './dom.js';

const INLINE = /(`[^`\n]+`)|(\$(?!\s)(?:\\.|[^$\n\\])+?(?<!\s)\$(?!\d))|(\*\*(?=\S)(?:.|\n)+?\*\*)|(==(?=\S)[^\n]+?==)|(~~(?=\S)[^\n]+?~~)|(\*(?=[^\s*])[^*\n]+?\*)|(\[[^\]\n]+\]\((?:https?:\/\/|mailto:|\/)[^\s)]+\))|(https?:\/\/[^\s<>"]+[^\s<>".,;:!?)\]])/;

const tex = (src, bloc) => h(bloc ? 'div' : 'span', { class: 'tex', 'data-bloc': bloc }, src);
const lien = (href, ...c) => h('a', { href, ...(href.startsWith('/') && !href.startsWith('//') ? {} : { target: '_blank', rel: 'noopener noreferrer nofollow' }) }, c);

function inline(s) {
  const out = [];
  while (s) {
    const m = INLINE.exec(s);
    if (!m) { out.push(s); break; }
    if (m.index) out.push(s.slice(0, m.index));
    const t = m[0];
    if (m[1]) out.push(h('code', {}, t.slice(1, -1)));
    else if (m[2]) out.push(tex(t.slice(1, -1)));
    else if (m[3]) out.push(h('strong', {}, inline(t.slice(2, -2))));
    else if (m[4]) out.push(h('mark', {}, inline(t.slice(2, -2))));
    else if (m[5]) out.push(h('del', {}, inline(t.slice(2, -2))));
    else if (m[6]) out.push(h('em', {}, inline(t.slice(1, -1))));
    else if (m[7]) { const k = /^\[([^\]]+)\]\((.+)\)$/.exec(t); out.push(lien(k[2], inline(k[1]))); } else out.push(lien(t, t));
    s = s.slice(m.index + t.length);
  }
  return out;
}
const lignes = (arr) => arr.flatMap((l, i) => (i ? [h('br'), ...inline(l)] : inline(l)));

const PUCE = /^(\s*)([-*•]|\d{1,3}[.)])\s+(.*)$/;
function listeDe(items) {
  // items : [{ niveau, ordonne, texte }]
  const racine = [];
  let i = 0;
  while (i < items.length) {
    const { niveau, ordonne, debut } = items[i];
    const el = h(ordonne ? 'ol' : 'ul', ordonne && debut > 1 ? { start: debut } : {});
    while (i < items.length && items[i].niveau >= niveau && (items[i].niveau > niveau || items[i].ordonne === ordonne)) {
      if (items[i].niveau > niveau) {
        const sous = [];
        while (i < items.length && items[i].niveau > niveau) sous.push(items[i++]);
        (el.lastElementChild || el).append(...listeDe(sous));
      } else el.append(h('li', {}, inline(items[i++].texte)));
    }
    racine.push(el);
  }
  return racine;
}
const cellules = (l) => l.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());

/** Texte → élément mis en forme. */
export function rendre(src) {
  const L = String(src).replace(/\r\n?/g, '\n').split('\n');
  const out = h('div', { class: 'prose' });
  let i = 0;
  let maths = false;
  while (i < L.length) {
    const l = L[i];
    let m;
    if (!l.trim()) { i++; continue; }
    if ((m = /^```/.exec(l))) {
      const buf = [];
      i++;
      while (i < L.length && !/^```/.test(L[i])) buf.push(L[i++]);
      i++;
      out.append(h('pre', {}, h('code', {}, buf.join('\n'))));
    } else if (/^\s*\$\$/.test(l)) {
      const reste = l.trim().slice(2);
      if (reste.endsWith('$$') && reste.length > 2) { out.append(tex(reste.slice(0, -2), true)); i++; } else {
        const buf = [reste];
        i++;
        while (i < L.length && !L[i].includes('$$')) buf.push(L[i++]);
        if (i < L.length) buf.push(L[i++].replace('$$', ''));
        out.append(tex(buf.join('\n').trim(), true));
      }
    } else if ((m = /^(#{1,4})\s+(.+)$/.exec(l))) { out.append(h(`h${Math.min(4, m[1].length + 1)}`, {}, inline(m[2]))); i++; } else if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(l)) { out.append(h('hr')); i++; } else if (/^>/.test(l)) {
      const buf = [];
      while (i < L.length && /^>/.test(L[i])) buf.push(L[i++].replace(/^>\s?/, ''));
      out.append(h('blockquote', {}, h('p', {}, lignes(buf))));
    } else if (l.includes('|') && /^\s*\|?[\s:|-]*-[\s:|-]*\|[\s:|-]*$/.test(L[i + 1] || '')) {
      const tete = cellules(l);
      i += 2;
      const corps = [];
      while (i < L.length && L[i].includes('|') && L[i].trim()) corps.push(cellules(L[i++]));
      out.append(h('table', {}, h('thead', {}, h('tr', {}, tete.map((c) => h('th', {}, inline(c))))), h('tbody', {}, corps.map((r) => h('tr', {}, tete.map((_, k) => h('td', {}, inline(r[k] || ''))))))));
    } else if (PUCE.test(l)) {
      const items = [];
      while (i < L.length && (m = PUCE.exec(L[i]))) { items.push({ niveau: Math.floor(m[1].replace(/\t/g, '  ').length / 2), ordonne: /\d/.test(m[2]), debut: parseInt(m[2], 10), texte: m[3] }); i++; }
      out.append(...listeDe(items));
    } else {
      const buf = [];
      while (i < L.length && L[i].trim() && !/^(#{1,4}\s|```|>|\s*\$\$)/.test(L[i]) && !PUCE.test(L[i])) buf.push(L[i++]);
      if (!buf.length) buf.push(L[i++]);
      out.append(h('p', {}, lignes(buf)));
    }
  }
  maths = !!out.querySelector('.tex');
  if (maths) formules(out);
  return out;
}

/** Transforme les formules en vraies maths. KaTeX n'est chargé que s'il y en a. */
export async function formules(root) {
  const els = [...root.querySelectorAll('.tex')];
  if (!els.length) return;
  try {
    const [{ default: katex }] = await Promise.all([import('katex'), import('katex/dist/katex.min.css')]);
    for (const el of els) katex.render(el.textContent, el, { displayMode: el.hasAttribute('data-bloc'), throwOnError: false, errorColor: '#ff7a90' });
  } catch { /* la formule reste lisible en texte */ }
}
/** Une ligne de texte (fiche, question) avec formules et gras. */
export function rendreLigne(src) {
  const el = h('span', {}, lignes(String(src).split('\n')));
  formules(el);
  return el;
}
