import '../../css/outils.css';
import { h, fill, icon, saisie, champ, confirmer, toast, vide } from '../core/dom.js';
import { outil } from '../core/shell.js';
import { ouvrir } from '../core/store.js';
import { moyenne, generale, noteNecessaire, lireNombre } from '../logic/revision.js';

const { main, user } = await outil('moyenne');
const store = await ouvrir('moyenne', user, { matieres: [] });
const data = Array.isArray(store.data?.matieres) ? store.data : { matieres: [] };
const sauver = () => store.save(data);
const uid = () => Math.random().toString(36).slice(2, 10);
const fr = (v) => (v === null ? '–' : (Math.round((v + Number.EPSILON) * 100) / 100).toLocaleString('fr-FR', { maximumFractionDigits: 2 }));
// Un champ vide vaut sa valeur par défaut ; un texte illisible vaut null.
const ouDefaut = (s, d) => (s.trim() === '' ? d : lireNombre(s));

const grand = h('p', { class: 'grand-nombre', 'aria-live': 'polite' });
const mention = h('p', { style: 'margin-top:8px;color:var(--encre2)' });
const listeM = h('div', { class: 'pile-v', style: 'gap:12px' });

function rendre() {
  if (!data.matieres.length) fill(listeM, vide('chart', 'Aucune matière', 'Ajoute ta première matière, puis entre tes notes.', h('button', { class: 'btn plein', type: 'button', onclick: () => nouvelle() }, icon('plus'), 'Ajouter une matière')));
  else fill(listeM, data.matieres.map(bloc), h('div', {}, h('button', { class: 'btn', type: 'button', onclick: () => nouvelle() }, icon('plus'), 'Ajouter une matière')));
  resume();
}
function nouvelle() {
  data.matieres.push({ id: uid(), nom: '', coef: 1, notes: [] });
  sauver();
  rendre();
  [...listeM.querySelectorAll('.matiere .nom')].at(-1).focus();
}
function bloc(m) {
  const nom = saisie({ class: 'saisie nom', value: m.nom, maxlength: 40, placeholder: 'Nom de la matière', 'aria-label': 'Nom de la matière', oninput: () => { m.nom = nom.value; sauver(); majChoix(); } });
  const coef = saisie({ class: 'saisie coef', inputmode: 'decimal', value: String(m.coef).replace('.', ','), 'aria-label': 'Coefficient de la matière', onchange: () => { const v = lireNombre(coef.value); if (v !== null && v >= 0 && v <= 100) m.coef = v; else toast('Le coefficient doit être un nombre positif.', 'err'); coef.value = String(m.coef).replace('.', ','); sauver(); resume(); } });
  const moy = h('span', { class: 'moy num' });
  const notes = h('div', { class: 'notes' });
  const note = saisie({ inputmode: 'decimal', placeholder: 'Note', 'aria-label': 'Note' });
  const bareme = saisie({ inputmode: 'decimal', placeholder: '20', 'aria-label': 'Barème', style: 'width:60px' });
  const cn = saisie({ inputmode: 'decimal', placeholder: '1', 'aria-label': 'Coefficient de la note', style: 'width:60px' });
  const ajout = h('form', { class: 'ajout-note', onsubmit: (e) => {
    e.preventDefault();
    const n = lireNombre(note.value);
    const b = ouDefaut(bareme.value, 20);
    const c = ouDefaut(cn.value, 1);
    if (n === null || n < 0) { toast('Entre une note, par exemple 14,5.', 'err'); note.focus(); return; }
    if (!(b > 0 && b <= 1000)) { toast('Le barème doit être un nombre positif.', 'err'); bareme.focus(); return; }
    if (!(c > 0 && c <= 100)) { toast('Le coefficient doit être un nombre positif.', 'err'); cn.focus(); return; }
    if (n > b * 1.5) { toast(`${fr(n)} sur ${fr(b)} ? Vérifie la note.`, 'err'); note.focus(); return; }
    m.notes.push({ note: n, bareme: b, coef: c });
    note.value = '';
    sauver();
    maj();
    note.focus();
  } }, note, h('span', {}, '/'), bareme, h('span', {}, 'coef.'), cn, h('button', { class: 'ico', 'aria-label': 'Ajouter la note' }, icon('plus')));
  function maj() {
    fill(notes, m.notes.map((n, i) => h('span', { class: 'note-puce' }, `${fr(n.note)}/${fr(n.bareme)}`, n.coef !== 1 ? h('small', {}, `coef. ${fr(n.coef)}`) : null, h('button', { class: 'ico danger', type: 'button', 'aria-label': `Supprimer la note ${fr(n.note)}`, onclick: () => { m.notes.splice(i, 1); sauver(); maj(); } }, icon('x')))), ajout);
    moy.textContent = fr(moyenne(m.notes));
    resume();
  }
  maj();
  return h('section', { class: 'matiere' }, h('div', { class: 'matiere-tete' }, nom, h('label', { class: 'ajout-note' }, h('span', {}, 'coef.'), coef), moy, h('button', { class: 'ico danger', type: 'button', 'aria-label': 'Supprimer la matière', onclick: async () => { if (m.notes.length && !(await confirmer('Supprimer cette matière ?', `${m.nom || 'Cette matière'} et ses notes seront effacées.`, { ok: 'Supprimer', danger: true }))) return; data.matieres.splice(data.matieres.indexOf(m), 1); sauver(); rendre(); } }, icon('trash'))), notes);
}
function resume() {
  const g = generale(data.matieres);
  grand.textContent = g === null ? '–' : fr(g);
  mention.textContent = g === null ? 'Entre des notes pour voir ta moyenne.' : g >= 18 ? 'Mention très bien, avec les félicitations.' : g >= 16 ? 'Mention très bien.' : g >= 14 ? 'Mention bien.' : g >= 12 ? 'Mention assez bien.' : g >= 10 ? 'Au-dessus de la moyenne.' : 'Pas encore à 10, ça se rattrape.';
  majChoix();
}

// ── objectif ──
const selM = h('select', { class: 'saisie', onchange: () => objectif() });
const cible = saisie({ inputmode: 'decimal', value: '12', oninput: () => objectif() });
const coefP = saisie({ inputmode: 'decimal', value: '1', oninput: () => objectif() });
const rep = h('p', { class: 'alerte', 'aria-live': 'polite' });
function majChoix() {
  const v = selM.value;
  fill(selM, data.matieres.map((m, i) => h('option', { value: m.id }, m.nom || `Matière ${i + 1}`)));
  if (data.matieres.some((m) => m.id === v)) selM.value = v;
  objectif();
}
function objectif() {
  const m = data.matieres.find((x) => x.id === selM.value);
  const o = lireNombre(cible.value);
  const c = lireNombre(coefP.value);
  rep.className = 'alerte';
  if (!m) { fill(rep, icon('info'), h('span', {}, 'Ajoute d’abord une matière.')); return; }
  if (o === null || o < 0 || o > 20 || !(c > 0)) { fill(rep, icon('info'), h('span', {}, 'Entre un objectif entre 0 et 20, et un coefficient positif.')); return; }
  const n = noteNecessaire(m.notes, o, c);
  const [cl, ic, t] = n > 20 ? ['err', 'warn', `Il faudrait ${fr(n)}/20 : pas possible en un seul devoir. Avec 20, tu arriverais à ${fr(moyenne([...m.notes, { note: 20, bareme: 20, coef: c }]))}.`] : n <= 0 ? ['ok', 'check', `Objectif déjà assuré, même avec un 0.`] : ['', 'info', h('span', {}, 'Il te faut au moins ', h('strong', {}, `${fr(Math.ceil(n * 100) / 100)}/20`), ' au prochain devoir.')];
  rep.className = `alerte ${cl}`;
  fill(rep, icon(ic), h('span', {}, t));
}

main.append(h('div', { class: 'deux g' }, listeM, h('div', { class: 'pile-v' }, h('section', { class: 'carte' }, h('h2', { style: 'margin-bottom:14px' }, 'Moyenne générale'), grand, mention),
  h('section', { class: 'carte form' }, h('h2', {}, 'Combien il me faut ?'), champ('Matière', selM), h('div', { class: 'duo' }, champ('Je vise', cible), champ('Coef. du devoir', coefP)), rep))));
rendre();
