import { monter, entete, tuilesOutils, tuilesLabos, vitrine } from '../core/shell.js';
import { h, fill, icon, sansAccent } from '../core/dom.js';
import { prefs, regler } from '../core/prefs.js';
import { LABOS as TOUS_LABOS, GRANDS as TOUS_GRANDS, labosDe as tousDe, lienLabo, pourMoi } from '../../data/labos.js';
import { OUTILS } from '../../data/outils.js';
import { MATIERES, matieresDe, matiere, cycleDe, CYCLES } from '../../data/referentiel.js';

const { main, user } = await monter('outils', { invite: true });
const cycle = cycleDe(user?.annee);
const filtre = (l) => pourMoi(l, cycle, prefs.niveauSeul);
const LABOS = filtre(TOUS_LABOS);
const GRANDS = filtre(TOUS_GRANDS);
const labosDe = (m) => filtre(tousDe(m));
const l = MATIERES.filter((m) => labosDe(m.id).length);
const miennes = user ? matieresDe(user, prefs.matieres).filter((m) => l.includes(m)) : l;
const ordre = [...miennes, ...l.filter((m) => !miennes.includes(m))];
const pour = (o) => (o.mats.some((x) => miennes.some((m) => m.id === x)) ? 0 : o.mats.length ? 2 : 1);
const grands = user ? [...GRANDS].sort((a, b) => pour(a) - pour(b)) : GRANDS;
const petits = (x) => x.filter((o) => !o.grand);
const sec = (id, titre, corps, lien) => h('section', { class: 'section', id }, h('div', { class: 'section-tete' }, h('h2', {}, titre), lien || null), corps);
const resultats = h('div', { 'aria-live': 'polite' });
// Les grands outils : six d'abord, le reste sur demande.
const zoneGrands = h('div', {});
const voirGrands = (tous) => fill(zoneGrands, vitrine(tous ? grands : grands.slice(0, 6)), !tous && grands.length > 6 ? h('div', { class: 'rang', style: 'margin-top:14px' }, h('button', { class: 'btn lg', type: 'button', onclick: () => voirGrands(true) }, icon('plus'), `Voir les ${grands.length} grands outils`)) : null);
voirGrands(false);
// Par matière : une barre de matières, une seule grille.
const partout = petits(LABOS.filter((x) => !x.mats.length));
const choixMat = [['partout', 'Toutes matières', 'jaune', partout.length], ...ordre.map((m) => [m.id, m.court, m.teinte, labosDe(m.id).length])];
let mat = choixMat.some(([v]) => v === location.hash.slice(1)) ? location.hash.slice(1) : user && miennes[0] ? miennes[0].id : 'partout';
const barre = h('div', { class: 'mat-barre', role: 'tablist', 'aria-label': 'Choisir une matière' });
const grille = h('div', { class: 'mat-grille', role: 'tabpanel' });
function voirMat(v, focus = false) {
  mat = v;
  fill(barre, choixMat.map(([id, nom, t, n]) => h('button', { type: 'button', role: 'tab', class: `mb t-${t}`, 'aria-selected': String(id === v), tabindex: id === v ? 0 : -1, onclick: () => { voirMat(id, true); history.replaceState(null, '', `#${id}`); } }, h('span', {}, nom), h('small', {}, n))));
  const m = v === 'partout' ? null : MATIERES.find((x) => x.id === v);
  const l = m ? labosDe(m.id) : partout;
  fill(grille, h('div', { class: 'mat-tete' }, h('h3', {}, m ? m.nom : 'Pour toutes les matières'), h('span', { class: 'discret' }, `${l.length} outil${l.length > 1 ? 's' : ''}`), m ? h('a', { class: 'lien', href: `/matieres?m=${m.id}` }, 'Ma page de matière') : null), vitrine(l.filter((o) => o.grand), m?.id), tuilesLabos(l.filter((o) => !o.grand), m?.id));
  if (focus) barre.querySelector('[aria-selected=true]')?.focus();
}
barre.addEventListener('keydown', (e) => { const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!k) return; const i = choixMat.findIndex(([v]) => v === mat); voirMat(choixMat[(i + k + choixMat.length) % choixMat.length][0], true); e.preventDefault(); });
voirMat(mat);
const tout = h('div', {}, sec('matieres-outils', 'Par matière', h('div', {}, barre, grille)), sec('grands', 'Les grands outils en 3D', zoneGrands), sec('base', 'Pour réviser et s’organiser', tuilesOutils()));
const cherche = h('input', { type: 'search', placeholder: 'Chercher un outil', 'aria-label': 'Chercher un outil', maxlength: 60, autocomplete: 'off', oninput: () => {
  const q = sansAccent(cherche.value.trim());
  tout.hidden = q.length > 1;
  const ok = (t) => q.split(/\s+/).every((x) => sansAccent(t).includes(x));
  const a = q.length > 1 ? [...OUTILS.filter((o) => ok(`${o.nom} ${o.desc || ''}`)).map((o) => [o.nom, o.desc, o.icon, o.teinte, `/outils/${o.id}`]), ...TOUS_LABOS.filter((o) => ok(`${o.nom} ${o.bref} ${o.mats.map((x) => matiere(x).nom).join(' ')}`)).map((o) => [o.nom, o.bref, o.icon, o.mats[0] ? matiere(o.mats[0]).teinte : 'jaune', lienLabo(o)])] : [];
  fill(resultats, q.length > 1 ? a.length ? h('div', { class: 'tuiles-labos' }, a.map(([n, d, i, t, u]) => h('a', { class: `tl t-${t}`, href: u }, h('span', { class: 'pic' }, icon(i)), h('span', {}, h('strong', {}, n), h('small', {}, d))))) : h('p', { class: 'discret' }, 'Aucun outil ne correspond.') : null);
} });
const niveau = cycle ? h('div', { class: 'rang', style: 'margin:-6px 0 22px' }, h('label', { class: 'bascule-ligne' }, h('input', { type: 'checkbox', checked: prefs.niveauSeul, onchange: (e) => { regler({ niveauSeul: e.target.checked }); location.reload(); } }), h('span', {}, `Seulement les outils du ${CYCLES[cycle].toLowerCase().replace('études supérieures', 'supérieur')}`)), prefs.niveauSeul ? h('span', { class: 'discret' }, `${TOUS_LABOS.length - LABOS.length} outils cachés, toujours trouvables avec la recherche.`) : null) : null;
main.append(...[entete('Outils', `${OUTILS.length + TOUS_LABOS.length} outils gratuits, du collège au master, utilisables même sans compte.`), h('div', { class: 'champ-geant cherche-outil' }, icon('search'), cherche), niveau, h('a', { class: 'tuile aplat t-violet co-bord', href: '/labo?o=coach' }, icon('bulb'), h('div', {}, h('h2', {}, 'Nouveau : le Coach de révision'), h('p', {}, 'Il retient ce que tu sais sur tous les outils et te prépare chaque jour la séance qui te fera le plus progresser.')), h('span', { class: 'btn plein' }, icon('play'), 'Essayer')), resultats, tout].filter(Boolean));
if (location.hash) document.getElementById('matieres-outils')?.scrollIntoView();
