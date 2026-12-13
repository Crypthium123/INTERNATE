// Petite boîte à outils d'interface. h() n'insère jamais de HTML : le texte des utilisateurs reste du texte.
import { icon } from './icons.js';

export function h(tag, props, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'value' || k === 'checked' || k === 'disabled' || k === 'selected' || k === 'indeterminate') el[k] = v;
    else if (k === 'style') el.style.cssText = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...flat(children));
  if (tag === 'select' && props?.value !== undefined) el.value = props.value;
  return el;
}
const flat = (c) => c.flat(Infinity).filter((x) => x !== null && x !== undefined && x !== false).map((x) => (x instanceof Node ? x : String(x)));
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
export function fill(el, ...children) { el.replaceChildren(...flat(children)); return el; }
export { icon };

let seq = 0;
export const newId = (p = 'x') => `${p}-${++seq}`;

/** Champ de formulaire étiqueté. */
export function champ(label, input, { aide, optionnel } = {}) {
  input.id ||= newId('champ');
  const a = aide ? h('span', { class: 'aide', id: `${input.id}-aide` }, aide) : null;
  if (a) input.setAttribute('aria-describedby', a.id);
  return h('div', { class: 'champ' }, h('label', { for: input.id }, label, optionnel ? h('span', { class: 'discret', style: 'font-weight:400' }, ' (facultatif)') : ''), input, a);
}
export const saisie = (props) => h(props?.rows ? 'textarea' : 'input', { class: 'saisie', ...props });
export function liste(options, value, props = {}) {
  const s = h('select', { class: 'saisie', ...props }, options.map(([v, t]) => h('option', { value: v }, t)));
  s.value = value ?? options[0]?.[0] ?? '';
  if (s.selectedIndex < 0) s.selectedIndex = 0;
  return s;
}
export function champMotDePasse(props = {}) {
  const input = h('input', { class: 'saisie', type: 'password', ...props });
  const btn = h('button', { type: 'button', class: 'ico', 'aria-label': 'Afficher le mot de passe', 'aria-pressed': 'false' }, icon('eye'));
  btn.addEventListener('click', () => {
    const vu = input.type === 'password';
    input.type = vu ? 'text' : 'password';
    btn.setAttribute('aria-pressed', vu);
    fill(btn, icon(vu ? 'eyeoff' : 'eye'));
  });
  return { input, bloc: h('div', { class: 'avec-ico fin' }, input, btn) };
}

/** Choix segmenté : choix([['a','Texte']], 'a', (v) => …). */
export function choix(options, value, onchange, label) {
  const wrap = h('div', { class: 'choix', role: 'group', 'aria-label': label });
  const set = (v) => { for (const b of wrap.children) b.setAttribute('aria-pressed', b.dataset.v === v); };
  for (const [v, t, ic] of options) wrap.append(h('button', { type: 'button', 'data-v': v, onclick: () => { set(v); onchange(v); } }, ic ? icon(ic) : '', t));
  set(value);
  wrap.set = set;
  return wrap;
}

// ── toasts ──
let zone;
export function toast(msg, type = 'info', action) {
  if (!zone) { zone = h('div', { class: 'toasts', role: 'status', 'aria-live': 'polite', popover: 'manual' }); document.body.append(zone); }
  if (zone.showPopover) { if (zone.matches(':popover-open')) zone.hidePopover(); zone.showPopover(); } // passe au-dessus des fenêtres ouvertes
  const el = h('div', { class: `toast ${type}` }, icon({ ok: 'check', err: 'warn', info: 'info' }[type]), h('span', {}, msg));
  if (action) el.append(h('button', { class: 'lien', style: 'margin-left:auto;color:inherit;white-space:nowrap', onclick: () => { el.remove(); action.fn(); } }, action.label));
  zone.append(el);
  while (zone.children.length > 3) zone.firstChild.remove();
  setTimeout(() => { el.classList.add('part'); setTimeout(() => el.remove(), 260); }, action ? 7000 : Math.max(3500, msg.length * 60));
}
export const erreur = (e) => toast(e?.message || String(e), 'err');
export const gain = (points, msg) => (points && !prefs.messagesXp) ? toast(msg, 'ok') : toast(points ? `${msg} +${points} XP` : msg, 'ok');

// ── fenêtres ──
export function fenetre(titre, corps, { pied, grande, avantFermeture, onclose } = {}) {
  const id = newId('fen');
  const fermer = async () => { if (avantFermeture && !(await avantFermeture())) return; d.close(); };
  const d = h('dialog', { class: `fen${grande ? ' grande' : ''}`, 'aria-labelledby': id },
    h('div', { class: 'fen-tete' }, h('h2', { id }, titre), h('button', { class: 'ico', type: 'button', 'aria-label': 'Fermer', onclick: fermer }, icon('x'))),
    h('div', { class: 'fen-corps' }, corps), pied ? h('div', { class: 'fen-pied' }, pied) : null);
  d.addEventListener('cancel', (e) => { if (e.target !== d) return; e.preventDefault(); fermer(); });
  let down = null;
  d.addEventListener('pointerdown', (e) => { down = e.target; });
  d.addEventListener('click', (e) => { if (e.target === d && down === d) fermer(); });
  d.addEventListener('close', () => { d.remove(); onclose?.(); });
  document.body.append(d);
  d.showModal();
  return { el: d, fermer: () => d.close() };
}
export function confirmer(titre, texte, { ok = 'Confirmer', danger = false } = {}) {
  return new Promise((resolve) => {
    let res = false;
    const f = fenetre(titre, h('p', {}, texte), {
      pied: [h('button', { class: 'btn', type: 'button', autofocus: true, onclick: () => f.fermer() }, 'Annuler'), h('button', { class: `btn ${danger ? 'rouge-plein' : 'plein'}`, type: 'button', onclick: () => { res = true; f.fermer(); } }, ok)],
      onclose: () => resolve(res),
    });
  });
}
/** Petite question à réponse libre. Renvoie null si on annule. */
export function demander(titre, label, { valeur = '', ok = 'Valider', max = 300, type = 'text', aide } = {}) {
  return new Promise((resolve) => {
    let res = null;
    const input = saisie({ value: valeur, maxlength: max, required: true, type, autocomplete: type === 'password' ? 'current-password' : 'off' });
    const form = h('form', { class: 'form', id: newId('form'), onsubmit: (e) => { e.preventDefault(); res = input.value.trim(); if (res) f.fermer(); } }, champ(label, input, { aide }));
    const f = fenetre(titre, form, { pied: [h('button', { class: 'btn', type: 'button', onclick: () => { res = null; f.fermer(); } }, 'Annuler'), h('button', { class: 'btn plein', form: form.id }, ok)], onclose: () => resolve(res) });
    input.focus();
    input.select();
  });
}

/** Désactive un bouton le temps d'une action, et affiche les erreurs. */
export async function occupe(btn, fn) {
  if (btn?.disabled) return undefined;
  const avant = btn ? [...btn.childNodes] : null;
  if (btn) { btn.disabled = true; btn.style.minWidth = `${btn.offsetWidth}px`; fill(btn, h('span', { class: 'tournis' })); }
  try { return await fn(); } catch (e) { erreur(e); return undefined; } finally { if (btn) { btn.disabled = false; btn.style.minWidth = ''; btn.replaceChildren(...avant); } }
}

export async function copier(texte, msg = 'Copié') {
  try { await navigator.clipboard.writeText(texte); } catch {
    // Sans HTTPS (accès par le réseau local), le presse-papiers moderne est bloqué.
    const t = h('textarea', { style: 'position:fixed;opacity:0' });
    t.value = texte;
    (document.querySelector('dialog[open]') || document.body).append(t);
    t.select();
    document.execCommand('copy');
    t.remove();
  }
  toast(msg, 'ok');
}
export function telecharger(nom, contenu, type = 'text/plain;charset=utf-8') {
  const url = URL.createObjectURL(contenu instanceof Blob ? contenu : new Blob([contenu], { type }));
  const a = h('a', { href: url, download: nom.replace(/[\\/:*?"<>|]+/g, '_') });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export const vide = (ic, titre, texte, action) => h('div', { class: 'vide' }, icon(ic), h('h3', {}, titre), texte ? h('p', {}, texte) : null, action);
export const initiales = (u) => ((u?.prenom?.[0] || '') + (u?.nom?.[0] || '')).toUpperCase() || '?';
export const avatar = (u) => h('span', { class: `avatar av${u?.couleur ?? 0}`, 'aria-hidden': 'true' }, initiales(u));
export const nomComplet = (u) => `${u.prenom} ${u.nom}`.trim();
export const pluriel = (n, mot, p = `${mot}s`) => `${n.toLocaleString('fr-FR')} ${n > 1 ? p : mot}`;
import { prefs } from './prefs.js';
export { sansAccent } from './texte.js';
export const taille = (o) => (o < 1024 ? `${o} o` : o < 1048576 ? `${Math.round(o / 1024)} Ko` : `${(o / 1048576).toFixed(1).replace('.', ',')} Mo`);

export function ilya(t) {
  const s = (Date.now() - t) / 1000;
  if (s < 45) return 'à l’instant';
  if (s < 3600) return `il y a ${Math.max(1, Math.round(s / 60))} min`;
  if (s < 86400) return `il y a ${Math.round(s / 3600)} h`;
  if (s < 86400 * 7) return `il y a ${pluriel(Math.round(s / 86400), 'jour')}`;
  return new Date(t).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: new Date(t).getFullYear() === new Date().getFullYear() ? undefined : 'numeric' });
}
