import '../../css/outils.css';
import { h, fill, saisie, choix, champ } from '../core/dom.js';
import { outil } from '../core/shell.js';
import { ouvrir } from '../core/store.js';
import { EPREUVES, GROUPES, bilan, necessaire, mention } from '../logic/bac.js';
import { lireNombre } from '../logic/revision.js';

const { main, user } = await outil('bac');
const store = await ouvrir('bac', user, {});
const data = { voie: store.data?.voie === 'technologique' || (!store.data?.voie && user?.filiere === 'technologique') ? 'technologique' : 'generale', notes: { ...(store.data?.notes || {}) } };
const sauver = () => store.save(data);
const fr = (v) => (Math.round(v * 100) / 100).toLocaleString('fr-FR');
const gauche = h('div', { class: 'pile-v', style: 'gap:14px' });
const resultat = h('section', { class: 'tuile aplat t-vert bac-res', 'aria-live': 'polite' });
const viser = h('section', { class: 'carte' });

function bilanVue() {
  const b = bilan(data.voie, data.notes);
  resultat.className = `tuile aplat bac-res t-${b.moyenne === null ? 'ardoise' : b.moyenne >= 12 ? 'vert' : b.moyenne >= 10 ? 'jaune' : 'orange'}`;
  fill(resultat, h('h2', {}, b.reste ? 'Pour l’instant' : 'Ta note au bac'), h('p', { class: 'grand-nombre' }, b.moyenne === null ? '–' : fr(b.moyenne)), h('p', {}, b.moyenne === null ? 'Entre tes premières notes.' : b.reste ? `${mention(b.moyenne)}, sur ${b.coef} % du bac.` : `${mention(b.moyenne)}.`));
  fill(viser, h('h2', { style: 'margin-bottom:8px' }, 'Ce qu’il te reste à avoir'), b.reste ? h('ul', { class: 'cibles' }, [[10, 'Avoir le bac'], [12, 'Assez bien'], [14, 'Bien'], [16, 'Très bien']].map(([o, n]) => { const x = necessaire(b, o); return h('li', {}, h('span', {}, n), h('b', { class: 'num' }, x <= 0 ? 'Déjà sûr' : x > 20 ? 'Hors de portée' : `${fr(Math.ceil(x * 100) / 100)} / 20`)); })) : h('p', {}, 'Toutes les notes sont là.'), b.reste && b.coef ? h('p', { class: 'discret petit', style: 'margin-top:12px' }, `C’est la moyenne à tenir sur les ${b.reste} % restants.`) : null);
}
function formulaire() {
  fill(gauche, Object.entries(GROUPES).map(([g, [nom, aide]]) => h('section', { class: 'carte' }, h('h2', { style: 'margin-bottom:4px' }, nom), aide ? h('p', { class: 'discret', style: 'margin-bottom:8px' }, aide) : null, h('div', { class: 'duo', style: 'margin-top:10px' }, EPREUVES[data.voie].filter((e) => e[3] === g).map(([k, n, c]) => {
    const i = saisie({ inputmode: 'decimal', maxlength: 5, placeholder: 'Note sur 20', value: Number.isFinite(data.notes[k]) ? String(data.notes[k]).replace('.', ',') : '', oninput: () => { const v = lireNombre(i.value); const ok = v !== null && v >= 0 && v <= 20; i.setAttribute('aria-invalid', String(i.value.trim() !== '' && !ok)); if (ok) data.notes[k] = v; else delete data.notes[k]; sauver(); bilanVue(); } });
    return champ(`${n}, coef. ${c}`, i);
  })))));
}
const voie = choix([['generale', 'Voie générale'], ['technologique', 'Voie technologique']], data.voie, (v) => { data.voie = v; sauver(); formulaire(); bilanVue(); }, 'Voie');
main.append(h('div', { style: 'margin-bottom:22px' }, voie), h('div', { class: 'bac-cadre' }, gauche, h('div', { class: 'bac-cote' }, resultat, viser, h('p', { class: 'discret petit' }, 'Coefficients officiels de la session 2027, sans les options. Le jury garde le dernier mot.'))));
formulaire();
bilanVue();
