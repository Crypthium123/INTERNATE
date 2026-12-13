import { h, champ, saisie, fill } from '../core/dom.js';
import { ANNEES_COLLEGE, ANNEES_LYCEE, ANNEES_SUP, filieresDe } from '../../data/referentiel.js';
import { api } from '../core/api.js';
import { acces, envoi, champNouveau, montrerCode } from './acces.js';

const zone = await acces('Créer un compte', 'Une minute, et c’est gratuit.', { phrase: 'Plus jamais « fichier introuvable ».', note: 'Nom, prénom, date : comme sur une copie.' });
const prenom = saisie({ required: true, maxlength: 40, autocomplete: 'given-name' });
const nom = saisie({ required: true, maxlength: 40, autocomplete: 'family-name' });
const email = saisie({ type: 'email', required: true, maxlength: 120, autocomplete: 'email' });
const pass = champNouveau();
const groupe = (t, o) => h('optgroup', { label: t }, Object.entries(o).map(([k, n]) => h('option', { value: k }, n)));
const annee = h('select', { class: 'saisie' }, h('option', { value: '' }, 'Choisir…'), groupe('Collège', ANNEES_COLLEGE), groupe('Lycée', ANNEES_LYCEE), groupe('Études supérieures', ANNEES_SUP));
const filiere = h('select', { class: 'saisie' });
const champFil = champ('Dans quoi ?', filiere);
annee.onchange = () => { champFil.hidden = !annee.value || Object.keys(filieresDe(annee.value)).length < 2; fill(filiere, Object.entries(filieresDe(annee.value)).map(([k, n]) => h('option', { value: k }, n))); };
champFil.hidden = true;
const form = h('form', { class: 'form' }, h('div', { class: 'duo' }, champ('Prénom', prenom), champ('Nom', nom)), champ('Email', email, { aide: 'Il sert seulement à te connecter.' }), pass.champ, h('div', { class: 'duo' }, champ('Tu es en', annee, { optionnel: true }), champFil), h('button', { class: 'btn plein lg large' }, 'Créer mon compte'),
  h('p', { class: 'discret petit' }, 'En créant un compte, tu acceptes les ', h('a', { class: 'lien', href: '/legal' }, 'conditions d’utilisation'), '.'),
  h('p', { class: 'discret' }, 'Déjà un compte ? ', h('a', { class: 'lien', href: `/connexion${location.search}` }, 'Connecte-toi')));
envoi(form, async () => {
  const r = await api.post('/auth/register', { prenom: prenom.value, nom: nom.value, email: email.value, password: pass.input.value });
  if (annee.value) await api.patch('/me', { ...r.user, annee: annee.value, filiere: filiere.value }).catch(() => {});
  montrerCode(zone, r.recovery, { titre: `Bienvenue, ${r.user.prenom} !` });
});
zone.append(form);
prenom.focus();
