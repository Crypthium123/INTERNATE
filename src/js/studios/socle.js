// La mise en page des grands outils : une scène, un panneau, le plein écran.
import { h, icon, btn, choix, curseur, champ, saisie, fill, toast } from '../labos/kit.js';
import { liste } from '../core/dom.js';

export * from '../labos/kit.js';
export { liste, btn, choix, curseur, champ, saisie };
export const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;

/** studio(zone, { scene, barre: [], legende, panneau: [], cls, aide }) */
export function studio(zone, { scene, barre = [], legende, panneau = [], cls = '', aide }) {
  const plein = h('button', { class: 'ico', type: 'button', 'aria-label': 'Plein écran', onclick: () => (document.fullscreenElement ? document.exitFullscreen() : el.requestFullscreen?.()?.catch(() => toast('Le plein écran est bloqué par ton navigateur.'))) }, icon('max'));
  const cote = h('div', { class: 'st-cote' }, panneau);
  const boite = h('div', { class: 'st-scene' }, scene, barre.length ? h('div', { class: 'st-barre' }, barre) : null, legende ? h('div', { class: 'st-legende' }, legende) : null, aide ? h('p', { class: 'st-aide' }, aide) : null, h('div', { class: 'st-plein' }, plein));
  const el = h('div', { class: `st ${cls}${panneau.length ? '' : ' seul'}` }, boite, panneau.length ? cote : null);
  el.addEventListener('fullscreenchange', () => { const p = !!document.fullscreenElement; fill(plein, icon(p ? 'min' : 'max')); plein.setAttribute('aria-label', p ? 'Quitter le plein écran' : 'Plein écran'); });
  fill(zone, el);
  return { el, cote, boite };
}

/** Appelle fn(dt, t) à chaque image tant que el est dans la page et visible. */
export function boucle(el, fn) {
  let av = performance.now();
  let t = 0;
  let vu = false;
  let visible = true;
  new IntersectionObserver((e) => { visible = e.at(-1).isIntersecting; }).observe(el);
  const pas = (n) => {
    if (el.isConnected) vu = true; else if (vu) return;
    const dt = Math.min(0.05, Math.max(0, (n - av) / 1000));
    av = n;
    if (vu && visible && !document.hidden) { t += dt; fn(dt, t); }
    requestAnimationFrame(pas);
  };
  requestAnimationFrame(pas);
}
export const bloc = (titre, ...c) => h('section', { class: 'st-bloc' }, titre ? h('h2', {}, titre) : null, c);
export function puces(l, val, fn, label) {
  const el = h('div', { class: 'cats', role: 'group', 'aria-label': label });
  const voir = (v) => { for (const b of el.children) b.setAttribute('aria-pressed', String(b.dataset.v === String(v))); };
  el.append(...l.map(([v, t]) => h('button', { type: 'button', 'data-v': v, onclick: () => { voir(v); fn(v); } }, t)));
  voir(val);
  el.set = voir;
  return el;
}
export const chiffre = (v, t) => h('div', { class: 'st-chiffre' }, h('b', {}, v), h('span', {}, t));
export const fiche = (o) => h('dl', { class: 'st-fiche' }, Object.entries(o).filter(([, v]) => v || v === 0).map(([k, v]) => h('div', {}, h('dt', {}, k), h('dd', {}, v))));
/** Bascule oui/non. */
export function bascule(nom, val, fn) {
  const b = h('button', { class: 'st-bascule', type: 'button', role: 'switch', 'aria-checked': String(val), onclick: () => { val = !val; b.setAttribute('aria-checked', String(val)); fn(val); } }, h('span', {}, nom), h('i', {}));
  return b;
}
