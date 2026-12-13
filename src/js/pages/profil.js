import { h, fill, icon, toast, champ, saisie, liste, occupe, avatar, nomComplet } from '../core/dom.js';
import { api, on } from '../core/api.js';
import { monter, entete } from '../core/shell.js';
import { ANNEES, filieresDe, parcours } from '../../data/referentiel.js';

const { main, user } = await monter('profil');

const id = h('section', { class: 'carte carte-id' });
function rendreId() {
  const s = user.stats;
  const chiffre = (n, t) => h('div', {}, h('b', { class: 'num' }, n), h('span', {}, t));
  fill(id, avatar(user), h('h2', {}, nomComplet(user)), h('p', { class: 'discret', style: 'overflow-wrap:anywhere' }, user.email),
    user.annee ? h('p', { class: 'discret' }, parcours(user.annee, user.filiere)) : null, user.bio ? h('p', { style: 'margin-top:8px;overflow-wrap:anywhere' }, user.bio) : null,
    user.admin ? h('span', { class: 'etq jaune', style: 'margin-top:8px' }, icon('shield'), 'Admin') : null,
    h('div', { class: 'chiffres' }, chiffre(s.niveau, 'niveau'), chiffre(s.xp.toLocaleString('fr-FR'), 'XP'), chiffre(s.streak, s.streak > 1 ? 'jours de suite' : 'jour de suite')),
    h('p', { class: 'discret petit', style: 'margin-top:14px' }, `Compte créé le ${new Date(user.created).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}`));
}
rendreId();
on('moi', rendreId);

// ── informations ──
const prenom = saisie({ required: true, maxlength: 40, value: user.prenom, autocomplete: 'given-name' });
const nom = saisie({ required: true, maxlength: 40, value: user.nom, autocomplete: 'family-name' });
const annee = liste([['', 'Non précisée'], ...Object.entries(ANNEES)], user.annee);
const filiere = h('select', { class: 'saisie' });
const majFil = (v) => { const o = filieresDe(annee.value); fill(filiere, h('option', { value: '' }, 'Non précisée'), Object.entries(o).map(([k, t]) => h('option', { value: k }, t))); filiere.value = v in o ? v : ''; };
majFil(user.filiere);
annee.onchange = () => majFil(filiere.value);
const bio = saisie({ rows: 3, maxlength: 300, placeholder: 'Deux mots sur toi' });
bio.value = user.bio;
const couleurs = h('div', { class: 'couleurs', role: 'radiogroup', 'aria-label': 'Couleur de l’avatar' }, ['Bleu', 'Jaune', 'Rose', 'Vert', 'Violet', 'Orange'].map((n, i) => h('label', { title: n }, h('input', { type: 'radio', name: 'couleur', value: i, checked: user.couleur === i, 'aria-label': n }), h('span', { class: `avatar av${i}` }))));
const bSave = h('button', { class: 'btn plein' }, 'Enregistrer');
const form = h('form', { class: 'form', onsubmit: (e) => {
  e.preventDefault();
  occupe(bSave, async () => {
    const r = await api.patch('/me', { prenom: prenom.value, nom: nom.value, annee: annee.value, filiere: filiere.value, bio: bio.value, couleur: Number(couleurs.querySelector(':checked').value) });
    Object.assign(user, r.user);
    prenom.value = user.prenom;
    nom.value = user.nom;
    rendreId();
    const moi = document.querySelector('.moi');
    moi.querySelector('.avatar').replaceWith(avatar(user));
    moi.querySelector('strong').textContent = nomComplet(user);
    toast('Profil enregistré.', 'ok');
  });
} }, h('div', { class: 'duo' }, champ('Prénom', prenom), champ('Nom', nom), champ('Année', annee), champ('Filière ou domaine', filiere)), champ('Présentation', bio, { optionnel: true }), h('div', { class: 'champ' }, h('span', { class: 'etiquette' }, 'Couleur'), couleurs), h('div', {}, bSave));

main.append(entete('Mon profil', null, h('a', { class: 'btn', href: '/parametres' }, icon('cog'), 'Paramètres')), h('div', { class: 'profil' }, id, h('section', { class: 'carte' }, h('h2', { style: 'margin-bottom:18px' }, 'Informations'), form)));
