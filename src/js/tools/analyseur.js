import '../../css/outils.css';
import { h, fill, icon, saisie } from '../core/dom.js';
import { outil } from '../core/shell.js';
import { analyser } from '../logic/revision.js';
import { chargerLexique } from '../logic/conjugaison.js';

const { main } = await outil('analyseur');
const KEY = 'internate:analyseur';
const txt = saisie({ class: 'saisie texte-zone', rows: 14, placeholder: 'Colle ou écris ton texte ici.', 'aria-label': 'Texte à analyser', spellcheck: 'true', lang: 'fr', maxlength: 100000 });
txt.value = sessionStorage.getItem(KEY) || '';
const zone = h('div', { class: 'pile-v' });
let infinitifs;

const nb = (v, d = 0) => v.toLocaleString('fr-FR', { maximumFractionDigits: d });
const mesure = (v, t) => h('div', {}, h('b', { class: 'num' }, v), h('span', {}, t));
const niveauLecture = (n) => (n >= 80 ? 'très facile à lire' : n >= 60 ? 'facile à lire' : n >= 45 ? 'niveau lycée' : n >= 30 ? 'soutenu' : 'difficile à lire');
function aller(debut, fin) {
  txt.focus();
  txt.setSelectionRange(debut, fin);
  // fait défiler jusqu'à la sélection : on mesure la hauteur du texte qui précède
  const m = txt.cloneNode();
  m.style.cssText = `position:absolute;visibility:hidden;height:0;min-height:0;width:${txt.clientWidth}px`;
  m.value = txt.value.slice(0, debut);
  txt.after(m);
  txt.scrollTop = Math.max(0, m.scrollHeight - txt.clientHeight / 2);
  m.remove();
}
function rendre() {
  const t = txt.value;
  sessionStorage.setItem(KEY, t);
  if (!t.trim()) { fill(zone, h('section', { class: 'carte' }, h('h2', { style: 'margin-bottom:8px' }, 'En attente de ton texte'), h('p', { class: 'discret' }, 'Tu verras ici sa longueur, sa lisibilité, les mots répétés, les phrases trop longues et les fautes courantes. Rien ne quitte ton ordinateur.'))); return; }
  const a = analyser(t, infinitifs);
  const max = a.frequences[0]?.[1] || 1;
  const min = Math.max(1, Math.round(a.lecture));
  fill(zone,
    h('section', { class: 'carte' }, h('h2', { style: 'margin-bottom:14px' }, 'En bref'), h('div', { class: 'mesures' }, mesure(nb(a.mots), a.mots > 1 ? 'mots' : 'mot'), mesure(nb(a.phrases), a.phrases > 1 ? 'phrases' : 'phrase'), mesure(nb(a.caracteres), 'caractères'), mesure(nb(a.paragraphes), a.paragraphes > 1 ? 'paragraphes' : 'paragraphe'), mesure(nb(a.moyenne, 1), 'mots par phrase'), mesure(`${min} min`, 'de lecture')),
      a.lisibilite !== null ? h('div', { style: 'margin-top:18px' }, h('div', { class: 'rang', style: 'justify-content:space-between;margin-bottom:6px' }, h('span', {}, `Lisibilité : ${niveauLecture(a.lisibilite)}`), h('strong', { class: 'num' }, `${a.lisibilite}/100`)), h('div', { class: 'jauge' }, h('i', { style: `width:${a.lisibilite}%` }))) : null),
    h('section', { class: 'carte' }, h('h2', { style: 'margin-bottom:6px' }, 'À vérifier'), a.pieges.length ? h('div', { style: 'margin:0 -12px' }, a.pieges.slice(0, 30).map((p) => h('button', { class: 'piege', type: 'button', onclick: () => aller(p.debut, p.fin) }, h('strong', {}, p.extrait), h('span', {}, p.conseil)))) : h('p', { class: 'discret' }, 'Aucune faute courante repérée.'), h('p', { class: 'discret petit', style: 'margin-top:10px' }, 'Ce n’est pas un correcteur complet : relis-toi quand même.')),
    a.longues.length ? h('section', { class: 'carte' }, h('h2', { style: 'margin-bottom:6px' }, a.longues.length > 1 ? `${a.longues.length} phrases longues` : 'Une phrase longue'), h('p', { class: 'discret petit' }, 'Plus de 30 mots : essaie de les couper en deux.'), h('div', { style: 'margin:6px -12px 0' }, a.longues.slice(0, 6).map((p) => h('button', { class: 'piege', type: 'button', onclick: () => { const i = t.indexOf(p); if (i >= 0) aller(i, i + p.length); } }, h('span', { style: 'margin:0' }, p.length > 130 ? `${p.slice(0, 130)}…` : p))))) : null,
    a.repetitions.length ? h('section', { class: 'carte' }, h('h2', { style: 'margin-bottom:10px' }, 'Répétitions proches'), h('div', { class: 'rang' }, a.repetitions.slice(0, 14).map(([m, n]) => h('span', { class: 'etq' }, `${m} × ${n}`)))) : null,
    a.frequences.length ? h('section', { class: 'carte' }, h('h2', {}, 'Mots les plus utilisés'), h('ul', { class: 'barres' }, a.frequences.map(([m, n]) => h('li', {}, h('span', {}, m), h('span', {}, h('i', { style: `width:${(n / max) * 100}%` })), h('b', {}, n))))) : null);
}
let timer;
txt.oninput = () => { clearTimeout(timer); timer = setTimeout(rendre, 250); };
main.append(h('div', { class: 'deux' }, h('div', { style: 'position:sticky;top:76px' }, txt, h('div', { class: 'rang', style: 'margin-top:10px' }, h('button', { class: 'btn nu sm', type: 'button', onclick: () => { const avant = txt.value; txt.value = ''; rendre(); txt.focus(); if (avant.trim()) annuler.hidden = false; annuler.onclick = () => { txt.value = avant; annuler.hidden = true; rendre(); }; } }, icon('x'), 'Effacer'))), zone));
const annuler = h('button', { class: 'btn nu sm', type: 'button', hidden: true }, icon('undo'), 'Annuler');
main.querySelector('.deux .rang').append(annuler);
rendre();
// La liste des verbes affine la détection (« j'ai manger ») sans fausse alerte.
import('../../data/verbes.json').then((m) => { infinitifs = new Set(chargerLexique(m.default).index.keys()); rendre(); }).catch(() => {});
