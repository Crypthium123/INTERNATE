import { h, champ, saisie } from '../core/dom.js';
import { api } from '../core/api.js';
import { acces, envoi, champNouveau, montrerCode } from './acces.js';

const zone = await acces('Mot de passe oublié', 'Utilise le code de secours reçu à ton inscription.', { phrase: 'Ça arrive aux meilleurs.', note: 'Même aux premiers de la classe.' });
const email = saisie({ type: 'email', required: true, autocomplete: 'email' });
const code = saisie({ required: true, maxlength: 20, autocomplete: 'off', spellcheck: 'false', class: 'saisie code', placeholder: 'XXXX-XXXX-XXXX' });
const pass = champNouveau('Nouveau mot de passe');
const form = h('form', { class: 'form' }, champ('Email', email), champ('Code de secours', code, { aide: 'Perdu aussi ? L’administrateur de ton Internate peut t’en donner un nouveau.' }), pass.champ, h('button', { class: 'btn plein lg large' }, 'Changer mon mot de passe'),
  h('p', {}, h('a', { class: 'lien', href: '/connexion' }, 'Retour à la connexion')));
envoi(form, async () => {
  const r = await api.post('/auth/reset', { email: email.value, recovery: code.value, password: pass.input.value });
  montrerCode(zone, r.recovery, { titre: 'Mot de passe changé', vers: '/tableau-de-bord' });
});
zone.append(form);
email.focus();
