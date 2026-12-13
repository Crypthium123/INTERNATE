import '../../css/outils.css';
import { h, fill, icon, saisie, champ, confirmer, toast, gain, vide, pluriel, ilya } from '../core/dom.js';
import { outil } from '../core/shell.js';
import { ouvrir } from '../core/store.js';
import { api } from '../core/api.js';
import { rendreLigne } from '../core/md.js';
import { melanger } from '../logic/revision.js';

const { main, user } = await outil('qcm');
const store = await ouvrir('qcm', user, { qcm: [] });
const data = Array.isArray(store.data?.qcm) ? store.data : { qcm: [] };
const sauver = () => store.save(data);
const uid = () => Math.random().toString(36).slice(2, 10);
const zone = h('div');
main.append(zone);
const tete = main.querySelector('.entete');
const jouables = (q) => q.questions.map((x) => ({ ...x, reps: x.reps.filter((r) => r.t.trim()) })).filter((x) => x.t.trim() && x.reps.length >= 2 && x.reps.some((r) => r.ok));
const neuve = () => ({ t: '', exp: '', reps: [{ t: '', ok: true }, { t: '', ok: false }, { t: '', ok: false }, { t: '', ok: false }] });

// ═══ Liste ═══
function accueil() {
  tete.hidden = false;
  const creer = () => { const q = { id: uid(), titre: '', questions: [neuve()] }; data.qcm.unshift(q); editer(q); };
  fill(zone, h('div', { class: 'rang', style: 'margin-bottom:26px' }, h('button', { class: 'btn plein', type: 'button', onclick: creer }, icon('plus'), 'Nouveau QCM')),
    data.qcm.length ? h('div', { class: 'paquets' }, data.qcm.map((q) => h('button', { class: 'paquet aplat t-violet', type: 'button', onclick: () => fiche(q) }, h('h3', {}, q.titre || 'Sans titre'), h('p', {}, pluriel(q.questions.length, 'question')), q.dernier ? h('span', { class: `etq ${q.dernier.score === q.dernier.total ? 'ok' : ''}` }, `Dernier score : ${q.dernier.score}/${q.dernier.total}`) : h('span', { class: 'etq' }, 'Jamais joué'))))
      : vide('list', 'Ton premier QCM', 'Écris quelques questions pour te tester, ou pour tester les autres.', h('button', { class: 'btn plein', type: 'button', onclick: creer }, icon('plus'), 'Nouveau QCM')),
    scores);
}
const scores = h('section', { class: 'section', hidden: true });
async function chargerScores() {
  if (!user) return;
  try {
    const { results } = await api.get('/quiz-results');
    scores.hidden = !results.length;
    fill(scores, h('div', { class: 'section-tete' }, h('h2', {}, 'Derniers scores')), h('div', { class: 'carte defile', style: 'padding:6px 8px' }, h('table', {}, h('tbody', {}, results.slice(0, 8).map((r) => h('tr', {}, h('td', {}, r.title), h('td', { class: 'num', style: 'font-weight:600' }, `${r.score}/${r.total}`), h('td', { class: 'discret', style: 'text-align:right;white-space:nowrap' }, ilya(r.created))))))));
  } catch { /* facultatif */ }
}
function fiche(q) {
  if (!jouables(q).length) { editer(q); return; }
  tete.hidden = true;
  const n = jouables(q).length;
  fill(zone, h('button', { class: 'retour', type: 'button', onclick: accueil }, icon('left'), 'Tous les QCM'), h('div', { class: 'entete' }, h('div', {}, h('h1', {}, q.titre || 'Sans titre'), h('p', {}, `${pluriel(n, 'question prête', 'questions prêtes')}${n < q.questions.length ? ` sur ${q.questions.length}` : ''}.`))),
    h('div', { class: 'rang' }, h('button', { class: 'btn plein lg', type: 'button', onclick: () => jouer(q) }, icon('play'), 'Jouer'), h('button', { class: 'btn lg', type: 'button', onclick: () => editer(q) }, icon('edit'), 'Modifier'), h('button', { class: 'ico danger', type: 'button', 'aria-label': 'Supprimer ce QCM', onclick: async () => { if (!(await confirmer('Supprimer ce QCM ?', `« ${q.titre || 'Sans titre'} » sera perdu.`, { ok: 'Supprimer', danger: true }))) return; data.qcm.splice(data.qcm.indexOf(q), 1); sauver(); accueil(); } }, icon('trash'))));
}

// ═══ Éditeur ═══
function editer(q) {
  tete.hidden = true;
  const titre = saisie({ maxlength: 80, value: q.titre, placeholder: 'Les capitales d’Europe', oninput: () => { q.titre = titre.value; sauver(); } });
  const liste = h('div', { class: 'pile-v', style: 'margin:20px 0' });
  function rendre(focus) {
    fill(liste, q.questions.map((x, i) => {
      const t = saisie({ maxlength: 400, value: x.t, 'aria-label': `Question ${i + 1}`, placeholder: 'Ta question', oninput: () => { x.t = t.value; sauver(); } });
      const exp = saisie({ maxlength: 400, value: x.exp || '', 'aria-label': 'Explication', placeholder: 'Explication affichée après la réponse (facultatif)', oninput: () => { x.exp = exp.value; sauver(); } });
      return h('section', { class: 'question' }, h('div', { class: 'rang' }, h('strong', {}, `Question ${i + 1}`), h('span', { class: 'pousse' }), q.questions.length > 1 ? h('button', { class: 'ico danger', type: 'button', 'aria-label': `Supprimer la question ${i + 1}`, onclick: () => { q.questions.splice(i, 1); sauver(); rendre(); } }, icon('trash')) : null), t,
        h('div', { class: 'reps' }, x.reps.map((r, j) => { const it = saisie({ maxlength: 200, value: r.t, 'aria-label': `Réponse ${j + 1}`, placeholder: `Réponse ${j + 1}`, oninput: () => { r.t = it.value; sauver(); } }); return h('div', { class: 'rep' }, h('input', { type: 'checkbox', checked: r.ok, title: 'Bonne réponse', 'aria-label': `La réponse ${j + 1} est juste`, onchange: (e) => { r.ok = e.target.checked; sauver(); } }), it, x.reps.length > 2 ? h('button', { class: 'ico', type: 'button', 'aria-label': `Retirer la réponse ${j + 1}`, onclick: () => { x.reps.splice(j, 1); sauver(); rendre(); } }, icon('x')) : null); })),
        h('div', { class: 'rang' }, x.reps.length < 6 ? h('button', { class: 'btn nu sm', type: 'button', onclick: () => { x.reps.push({ t: '', ok: false }); sauver(); rendre(); } }, icon('plus'), 'Réponse') : null, h('span', { class: 'discret petit' }, 'Coche la ou les bonnes réponses.')), exp);
    }));
    if (focus) { const s = liste.lastElementChild; s.querySelector('.saisie').focus(); }
  }
  const fini = () => {
    const vides = q.questions.every((x) => !x.t.trim() && x.reps.every((r) => !r.t.trim()));
    if (vides && !q.titre.trim()) { data.qcm.splice(data.qcm.indexOf(q), 1); sauver(); accueil(); return; }
    q.questions = q.questions.filter((x) => x.t.trim() || x.reps.some((r) => r.t.trim()));
    if (!q.questions.length) q.questions.push(neuve());
    sauver();
    const n = q.questions.length - jouables(q).length;
    if (n) toast(`${pluriel(n, 'question incomplète', 'questions incomplètes')} : il faut un énoncé, deux réponses et une bonne réponse cochée.`, 'err');
    if (jouables(q).length) fiche(q); else accueil();
  };
  fill(zone, h('button', { class: 'retour', type: 'button', onclick: fini }, icon('left'), 'Retour'), h('h1', { class: 'sr' }, 'Modifier le QCM'), champ('Titre du QCM', titre), liste, h('div', { class: 'rang' }, h('button', { class: 'btn', type: 'button', onclick: () => { q.questions.push(neuve()); sauver(); rendre(true); } }, icon('plus'), 'Ajouter une question'), h('button', { class: 'btn plein', type: 'button', onclick: fini }, icon('check'), 'C’est prêt')));
  rendre();
  if (!q.titre) titre.focus();
}

// ═══ Jeu ═══
function jouer(q) {
  tete.hidden = true;
  const qs = melanger(jouables(q)).map((x) => ({ ...x, reps: melanger(x.reps) }));
  let i = 0;
  let score = 0;
  const erreurs = [];
  const scene = h('div', { class: 'revision' });
  fill(zone, scene);
  let touche = null;
  const fin = () => { removeEventListener('keydown', ecoute); };
  const ecoute = (e) => { if (!document.querySelector('dialog[open]')) touche?.(e); };
  addEventListener('keydown', ecoute);
  function question() {
    const x = qs[i];
    const multi = x.reps.filter((r) => r.ok).length > 1;
    const choisies = new Set();
    let repondu = false;
    const exp = h('div', { 'aria-live': 'polite', style: 'margin-top:16px' });
    const valider = h('button', { class: 'btn plein lg', type: 'button', disabled: true, onclick: () => corriger() }, 'Valider');
    const bs = x.reps.map((r, j) => h('button', { type: 'button', 'aria-pressed': 'false', onclick: () => prendre(j) }, h('span', { class: 'lettre' }, 'ABCDEF'[j]), h('span', {}, rendreLigne(r.t))));
    function prendre(j) {
      if (repondu) return;
      if (!multi) choisies.clear();
      if (choisies.has(j)) choisies.delete(j); else choisies.add(j);
      bs.forEach((b, n) => b.setAttribute('aria-pressed', choisies.has(n)));
      valider.disabled = !choisies.size;
      if (!multi) corriger();
    }
    function corriger() {
      if (repondu || !choisies.size) return;
      repondu = true;
      const juste = x.reps.every((r, j) => !!r.ok === choisies.has(j));
      if (juste) score += 1; else erreurs.push({ x, choisies });
      bs.forEach((b, j) => { b.disabled = true; if (x.reps[j].ok) { b.classList.add('juste'); b.append(icon('check')); } else if (choisies.has(j)) { b.classList.add('faux'); b.append(icon('x')); } });
      fill(exp, h('div', { class: `alerte ${juste ? 'ok' : 'err'}` }, icon(juste ? 'check' : 'x'), h('div', {}, h('strong', {}, juste ? 'Juste !' : multi ? 'Raté : il fallait toutes les bonnes réponses, et seulement elles.' : 'Raté.'), x.exp ? h('p', {}, rendreLigne(x.exp)) : null)));
      const suite = h('button', { class: 'btn plein lg', type: 'button', onclick: () => { i += 1; if (i < qs.length) question(); else bilan(); } }, i + 1 < qs.length ? 'Question suivante' : 'Voir ma note', icon('right'));
      fill(actions, suite);
      suite.focus();
    }
    const actions = h('div', { class: 'revision-actions' }, multi ? valider : null);
    touche = (e) => { const j = '123456'.indexOf(e.key) >= 0 && e.key !== '' ? Number(e.key) - 1 : 'abcdef'.indexOf(e.key.toLowerCase()); if (e.key.length === 1 && j >= 0 && j < x.reps.length && !e.ctrlKey && !e.metaKey && !e.altKey) prendre(j); };
    fill(scene, h('h1', { class: 'sr' }, q.titre || 'QCM'), h('div', { class: 'rang' }, h('button', { class: 'retour', type: 'button', style: 'margin:0', onclick: () => { fin(); fiche(q); } }, icon('left'), 'Arrêter'), h('span', { class: 'pousse num discret' }, `${i + 1} / ${qs.length}`)), h('div', { class: 'jauge', style: 'margin-top:10px' }, h('i', { style: `width:${(i / qs.length) * 100}%` })), h('h2', { class: 'qcm-q' }, rendreLigne(x.t)), multi ? h('p', { class: 'discret', style: 'margin:-12px 0 14px' }, 'Plusieurs réponses possibles.') : null, h('div', { class: 'qcm-reps' }, bs), exp, actions);
  }
  async function bilan() {
    fin();
    q.dernier = { score, total: qs.length };
    sauver();
    const part = score / qs.length;
    fill(scene, h('h1', { class: 'sr' }, q.titre || 'QCM'), h('div', { class: 'bilan' }, h('p', { class: 'note-copie' }, `${score}/${qs.length}`), h('h2', {}, part === 1 ? 'Sans faute !' : part >= 0.7 ? 'Très bien.' : part >= 0.5 ? 'La moyenne est là.' : 'À retravailler.'), h('div', { class: 'rang' }, h('button', { class: 'btn plein', type: 'button', onclick: () => jouer(q) }, icon('reset'), 'Rejouer'), h('button', { class: 'btn', type: 'button', onclick: () => { accueil(); chargerScores(); } }, 'Tous les QCM'))),
      erreurs.length ? h('section', {}, h('h2', { class: 'carte-titre', style: 'margin-bottom:12px' }, 'À revoir'), h('div', { class: 'pile-v', style: 'gap:10px' }, erreurs.map(({ x, choisies }) => h('div', { class: 'question' }, h('strong', {}, rendreLigne(x.t)), h('p', { style: 'color:var(--rouge)' }, `Ta réponse : ${x.reps.filter((_, j) => choisies.has(j)).map((r) => r.t).join(', ')}`), h('p', { style: 'color:var(--vert)' }, `Bonne réponse : ${x.reps.filter((r) => r.ok).map((r) => r.t).join(', ')}`))))) : null);
    if (user) try { const r = await api.post('/quiz-results', { title: q.titre.trim() || 'Sans titre', score, total: qs.length }); if (r.points) gain(r.points, 'QCM terminé.'); } catch { /* score gardé localement */ }
  }
  question();
}
accueil();
chargerScores();
