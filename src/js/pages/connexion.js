import { h, champ, saisie } from '../core/dom.js';
import { api } from '../core/api.js';
import { acces, envoi, suite, champPasse } from './acces.js';

const zone = await acces('Connexion', 'Content de te revoir.', { phrase: 'On reprend où on s’était arrêté ?', note: 'Ouvrez vos cahiers.' });
const email = saisie({ type: 'email', required: true, autocomplete: 'email', maxlength: 120 });
const pass = champPasse('Mot de passe', { required: true, autocomplete: 'current-password' });
const form = h('form', { class: 'form' }, champ('Email', email), pass.champ, h('button', { class: 'btn plein lg large' }, 'Se connecter'),
  h('p', {}, h('a', { class: 'lien', href: '/mot-de-passe' }, 'Mot de passe oublié ?')), h('p', { class: 'discret' }, 'Pas encore de compte ? ', h('a', { class: 'lien', href: `/inscription${location.search}` }, 'Crée-le en une minute')));
envoi(form, async () => { await api.post('/auth/login', { email: email.value, password: pass.input.value }); location.href = suite(); });
zone.append(form);
email.focus();
