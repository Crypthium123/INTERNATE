// La fenêtre de signalement, partout la même.
import { h, icon, fenetre, champ, saisie, toast, occupe } from './dom.js';
import { api } from './api.js';

export const MOTIFS = ['Insultes ou moqueries', 'Harcèlement', 'Contenu choquant', 'Triche ou sujet volé', 'Pub ou arnaque', 'Infos privées'];
const TITRES = { cours: 'Signaler ce cours', commentaire: 'Signaler ce commentaire', message: 'Signaler ce message', personne: 'Signaler cette personne' };

export function signaler(kind, target) {
  const i = saisie({ required: true, minlength: 3, maxlength: 300, autocomplete: 'off' });
  const ok = h('button', { class: 'btn plein' }, 'Envoyer');
  const form = h('form', { class: 'form', id: 'form-signaler', onsubmit: (e) => { e.preventDefault(); occupe(ok, async () => { await api.post('/reports', { kind, target: String(target), reason: i.value.trim() }); f.fermer(); toast('Merci, la modération va regarder.', 'ok'); }); } },
    h('div', { class: 'cats', style: 'margin:0' }, MOTIFS.map((m) => h('button', { type: 'button', onclick: () => { i.value = m; i.focus(); } }, m))),
    champ('Qu’est-ce qui ne va pas ?', i, { aide: 'Seule la modération le verra.' }),
    h('p', { class: 'discret' }, 'Tu subis du harcèlement ? Appelle le ', h('a', { class: 'lien', href: 'tel:3018' }, '3018'), ', c’est gratuit et anonyme.'));
  ok.setAttribute('form', form.id);
  const f = fenetre(TITRES[kind], form, { pied: [h('button', { class: 'btn', type: 'button', onclick: () => f.fermer() }, 'Annuler'), ok] });
  i.focus();
}
