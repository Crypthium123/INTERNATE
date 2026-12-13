// Actions sensibles du compte : mot de passe, code de secours, suppression.
import { h, icon, toast, champ, fenetre, occupe, copier, champMotDePasse } from './dom.js';
import { api } from './api.js';

function formulaire(titre, champs, ok, fn, danger) {
  const b = h('button', { class: `btn ${danger ? 'rouge-plein' : 'plein'}`, form: 'f-secu' }, ok);
  const f = fenetre(titre, h('form', { class: 'form', id: 'f-secu', onsubmit: (e) => { e.preventDefault(); occupe(b, async () => { await fn(); f.fermer(); }); } }, champs), { pied: [h('button', { class: 'btn', type: 'button', onclick: () => f.fermer() }, 'Annuler'), b] });
  f.el.querySelector('input').focus();
}
function passe(label, nouveau) {
  const { input, bloc } = champMotDePasse({ required: true, autocomplete: nouveau ? 'new-password' : 'current-password', ...(nouveau ? { minlength: 8, maxlength: 200 } : {}) });
  const c = champ(label, input, nouveau ? { aide: '8 caractères minimum.' } : {}); // déplace l'input : on remet le bloc complet à sa place
  bloc.prepend(input);
  c.firstChild.after(bloc);
  return { input, c };
}
export function changerPasse() {
  const a = passe('Mot de passe actuel');
  const n = passe('Nouveau mot de passe', true);
  formulaire('Changer mon mot de passe', [a.c, n.c], 'Changer', async () => { await api.post('/me/password', { current: a.input.value, next: n.input.value }); toast('Mot de passe changé. Tes autres appareils sont déconnectés.', 'ok'); });
}
export function nouveauCode() {
  const a = passe('Mot de passe');
  formulaire('Nouveau code de secours', [h('p', {}, 'L’ancien code ne marchera plus.'), a.c], 'Créer le code', async () => {
    const { recovery } = await api.post('/me/recovery', { current: a.input.value });
    const c = recovery.match(/.{1,4}/g).join('-');
    const f = fenetre('Ton nouveau code de secours', h('div', { class: 'form' }, h('p', {}, 'Note-le maintenant, il ne sera plus affiché.'), h('div', { class: 'secours' }, c)), { pied: [h('button', { class: 'btn', type: 'button', onclick: () => copier(c, 'Code copié') }, icon('copy'), 'Copier'), h('button', { class: 'btn plein', type: 'button', onclick: () => f.fermer() }, 'C’est noté')] });
  });
}
export function supprimer(user) {
  const a = passe('Ton mot de passe pour confirmer');
  formulaire('Supprimer mon compte', [h('p', {}, 'Tes cours, fichiers, commentaires, messages et ta progression seront effacés. C’est définitif.'), a.c], 'Supprimer définitivement', async () => {
    await api.post('/me/delete', { current: a.input.value });
    for (const k of Object.keys(localStorage)) if (k.startsWith(`internate:${user.id}:`)) localStorage.removeItem(k);
    location.href = '/';
  }, true);
}
