// Mise en page commune à la connexion, l'inscription et au mot de passe oublié.
import '../../css/base.css';
import '../../css/app.css';
import { h, fill, icon, copier, telecharger, champMotDePasse, champ } from '../core/dom.js';
import { api } from '../core/api.js';
import { marque, boutonTheme } from '../core/shell.js';
import { prefs } from '../core/prefs.js';
import { mur } from '../core/couverture.js';

export const suite = () => { const s = new URLSearchParams(location.search).get('suite') || ''; return /^\/[a-z]/.test(s) ? s : prefs.demarrage; };

/** Monte la page ; renvoie la zone du formulaire. Quelqu'un de déjà connecté passe directement. */
export async function acces(titre, texte, { phrase, note }) {
  try { if ((await api.get('/me')).user) { location.replace(suite()); return new Promise(() => {}); } } catch { /* on affiche le formulaire, l'erreur viendra à l'envoi */ }
  const zone = h('div', { class: 'acces-form' }, h('h1', {}, titre), h('p', {}, texte));
  document.body.append(h('div', { class: 'acces' },
    h('div', { class: 'acces-gauche' }, mur(3), marque(), h('div', { class: 'mot-fort' }, h('h2', {}, phrase), h('p', { class: 'note' }, note))),
    h('main', { class: 'acces-droite' }, boutonTheme(), zone)));
  return zone;
}
export function afficherErreur(form, message) {
  form.querySelector('.alerte')?.remove();
  if (message) form.prepend(h('div', { class: 'alerte err', role: 'alert' }, icon('warn'), h('span', {}, message)));
}
/** Branche l'envoi d'un formulaire : bouton occupé, erreur lisible. */
export function envoi(form, fn) {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const b = form.querySelector('button.plein');
    if (b.disabled) return;
    const txt = [...b.childNodes];
    b.disabled = true;
    fill(b, h('span', { class: 'tournis' }), 'Un instant…');
    afficherErreur(form);
    try { await fn(); } catch (err) { afficherErreur(form, err.message); b.disabled = false; b.replaceChildren(...txt); }
  });
}
export function champNouveau(label = 'Mot de passe') {
  const { input, bloc } = champMotDePasse({ required: true, minlength: 8, maxlength: 200, autocomplete: 'new-password' });
  const jauge = h('div', { class: 'force', 'aria-hidden': 'true' }, h('i'), h('i'), h('i'));
  const txt = h('span', { class: 'aide', 'aria-live': 'polite' }, '8 caractères minimum.');
  input.addEventListener('input', () => {
    const v = input.value;
    const n = v.length < 8 ? (v ? 1 : 0) : v.length >= 14 || (v.length >= 10 && /\d/.test(v) && /\D/.test(v) && /[^\w]|[A-Z]/.test(v)) ? 3 : 2;
    jauge.dataset.n = n;
    txt.textContent = ['8 caractères minimum.', 'Trop court : 8 caractères minimum.', 'Correct. Plus long, ce serait mieux.', 'Solide.'][n];
  });
  const c = champ(label, input);
  bloc.prepend(input);
  c.replaceChildren(c.firstChild, bloc, jauge, txt);
  return { input, champ: c };
}
export const champPasse = (label, props) => { const { input, bloc } = champMotDePasse(props); const c = champ(label, input); bloc.prepend(input); c.append(bloc); return { input, champ: c }; };

/** Le code de secours, montré une seule fois. */
export function montrerCode(zone, code, { titre, vers = suite() } = {}) {
  const lisible = code.match(/.{1,4}/g).join('-');
  const ok = h('a', { class: 'btn plein lg large', href: vers, 'aria-disabled': 'true', style: 'opacity:.5;pointer-events:none', tabindex: '-1' }, 'Continuer', icon('right'));
  fill(zone, h('h1', {}, titre), h('p', {}, 'Garde ce code de secours : si tu oublies ton mot de passe, c’est le seul moyen de récupérer ton compte. Il ne sera plus affiché.'),
    h('div', { class: 'form' }, h('div', { class: 'secours', 'aria-label': 'Code de secours' }, lisible),
      h('div', { class: 'rang' }, h('button', { class: 'btn', type: 'button', onclick: () => copier(lisible, 'Code copié') }, icon('copy'), 'Copier'), h('button', { class: 'btn', type: 'button', onclick: () => telecharger('code-de-secours-internate.txt', `Code de secours Internate : ${lisible}\r\nIl permet de changer ton mot de passe si tu l'oublies. Garde-le pour toi.\r\n`) }, icon('download'), 'Télécharger')),
      h('label', { class: 'case' }, h('input', { type: 'checkbox', onchange: (e) => { const v = e.target.checked; ok.style.cssText = v ? '' : 'opacity:.5;pointer-events:none'; ok.setAttribute('aria-disabled', !v); ok.tabIndex = v ? 0 : -1; } }), h('span', {}, 'Je l’ai noté quelque part')), ok));
}
