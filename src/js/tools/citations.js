import '../../css/outils.css';
import { h, fill, icon, saisie, liste, copier, vide, pluriel, sansAccent } from '../core/dom.js';
import { outil } from '../core/shell.js';
import { ouvrir } from '../core/store.js';
import { CITATIONS, THEMES, duJour, source } from '../../data/citations.js';

const { main, user } = await outil('citations');
const store = await ouvrir('citations', user, { favoris: [] });
const favoris = new Set(Array.isArray(store.data?.favoris) ? store.data.favoris : []);
const copie = (c) => copier(`« ${c.texte} » (${source(c)})`, 'Citation copiée');
const coeur = (c) => h('button', { class: 'ico fav', type: 'button', 'aria-pressed': String(favoris.has(c.id)), 'aria-label': 'Mettre en favori', onclick: (e) => { const b = e.currentTarget; if (favoris.has(c.id)) favoris.delete(c.id); else favoris.add(c.id); b.setAttribute('aria-pressed', favoris.has(c.id)); store.save({ favoris: [...favoris] }); if (filtre === 'favoris') rendre(); } }, icon('star'));

let filtre = '';
let jour = duJour();
const bloc = h('section', { class: 'citation-jour aplat', style: 'margin-bottom:34px' });
function une(titre) {
  fill(bloc, h('p', { class: 'date' }, titre), h('figure', {}, h('blockquote', {}, `« ${jour.texte} »`), h('figcaption', {}, source(jour))),
    h('div', { class: 'rang' }, h('button', { class: 'btn', type: 'button', onclick: () => copie(jour) }, icon('copy'), 'Copier'), h('button', { class: 'btn', type: 'button', onclick: () => { let c; do c = CITATIONS[Math.floor(Math.random() * CITATIONS.length)]; while (c === jour); jour = c; une('Au hasard'); } }, icon('shuffle'), 'Au hasard'), coeur(jour)));
}
une('Citation du jour');

const q = saisie({ type: 'search', placeholder: 'Un mot, un auteur, une œuvre', 'aria-label': 'Rechercher une citation', oninput: () => rendre() });
const sel = liste([['', 'Tous les thèmes'], ['favoris', 'Mes favoris'], ...Object.entries(THEMES)], '', { 'aria-label': 'Thème', onchange: () => { filtre = sel.value; rendre(); } });
const compte = h('p', { class: 'discret', style: 'margin:14px 0', 'aria-live': 'polite' });
const zone = h('div', { class: 'citations' });
function rendre() {
  const mots = sansAccent(q.value.replace(/[’']/g, ' ')).split(/\s+/).filter(Boolean);
  const l = CITATIONS.filter((c) => (!filtre || (filtre === 'favoris' ? favoris.has(c.id) : c.theme === filtre)) && mots.every((m) => sansAccent(`${c.texte} ${source(c)} ${THEMES[c.theme]}`.replace(/[’']/g, ' ')).includes(m)));
  compte.textContent = pluriel(l.length, 'citation');
  fill(zone, l.length ? l.map((c) => h('figure', { class: 'citation' }, h('div', {}, h('blockquote', {}, `« ${c.texte} »`), h('figcaption', {}, source(c))), h('div', { class: 'rang', style: 'flex-wrap:nowrap;gap:0' }, h('button', { class: 'ico', type: 'button', 'aria-label': 'Copier la citation', onclick: () => copie(c) }, icon('copy')), coeur(c)))) : filtre === 'favoris' && !mots.length ? vide('star', 'Pas encore de favori', 'Clique sur l’étoile d’une citation pour la garder ici.') : vide('search', 'Aucune citation trouvée', 'Essaie un autre mot.'));
}
main.append(bloc, h('div', { class: 'duo', style: 'max-width:760px' }, h('div', { class: 'avec-ico' }, icon('search'), q), sel), compte, zone);
rendre();
