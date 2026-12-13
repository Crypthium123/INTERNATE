// Quiz en direct : l'hôte avance, tout le monde répond en même temps.
import '../../css/outils.css';
import { h, fill, icon, erreur, vide, avatar, nomComplet, pluriel, confirmer, occupe } from '../core/dom.js';
import { monter } from '../core/shell.js';
import { api, on, bus } from '../core/api.js';
import { rendreLigne } from '../core/md.js';

const { main, user } = await monter('classes');
const id = new URLSearchParams(location.search).get('id') || '';
const url = `/quiz/${encodeURIComponent(id)}`;
const zone = h('div', { class: 'quiz' });
main.append(zone);
let v = null;
let recu = 0;
let finie = false;
const chrono = h('i', {});

const fini = (msg) => { finie = true; document.body.classList.remove('quiz-plein'); fill(zone, vide('play', 'Ce quiz est fermé', msg, h('a', { class: 'btn plein', href: '/classes' }, 'Mes classes'))); };
let demande = 0;
async function charger() {
  const n = ++demande;
  try { const r = await api.get(url); if (n === demande) voir(r.quiz); } catch (e) { if (n === demande) { if (e.status === 404) fini('L’hôte a terminé la partie.'); else erreur(e); } }
}
async function agir(p, fn) { try { const { quiz } = await fn(); demande += 1; voir(quiz); } catch (e) { if (e.status === 409) charger(); else erreur(e); } }
const suite = (t) => h('button', { class: 'btn plein lg', type: 'button', onclick: (e) => occupe(e.currentTarget, () => agir(null, () => api.post(`${url}/suite`))) }, t, icon('right'));
const arreter = () => h('button', { class: 'btn', type: 'button', onclick: async () => { if (!(await confirmer('Arrêter le quiz ?', 'La partie se ferme pour tout le monde.', { ok: 'Arrêter', danger: true }))) return; try { await api.del(url); location.href = `/travail?id=${v.classe}`; } catch (e) { erreur(e); } } }, 'Arrêter');
const classement = (l, max) => h('ol', { class: 'podium' }, l.slice(0, max).map((j, i) => h('li', { class: j.id === user.id ? 'moi-j' : '' }, h('b', { class: 'num' }, i + 1), avatar(j), h('strong', {}, j.id === user.id ? 'Toi' : nomComplet(j)), h('span', { class: 'num' }, `${j.score.toLocaleString('fr-FR')} pts`))));

function voir(q) {
  const memeQuestion = v && v.etat === 'question' && q.etat === 'question' && v.n === q.n && v.choix === q.choix;
  v = q;
  recu = Date.now();
  document.title = `${q.titre} · Internate`;
  if (memeQuestion) { const c = zone.querySelector('.repondus'); if (c) c.textContent = `${q.repondu} / ${q.joueurs.length} ont répondu`; return; }
  if (q.etat === 'salle') {
    fill(zone, h('section', { class: 'tuile aplat t-rose salle' }, h('p', {}, `Quiz de ${q.hote ? 'toi' : q.nomHote}, ${pluriel(q.total, 'question')}`), h('h1', {}, q.titre),
      h('div', { class: 'salle-joueurs' }, q.joueurs.length ? q.joueurs.map((j) => h('span', { class: 'joueur' }, avatar(j), j.prenom)) : h('p', {}, 'En attente des joueurs…')),
      h('div', { class: 'rang' }, q.joue ? null : h('button', { class: `btn lg${q.hote ? '' : ' plein'}`, type: 'button', onclick: () => agir(null, () => api.post(`${url}/rejoindre`)) }, icon('play'), q.hote ? 'Jouer aussi' : 'Rejoindre'), q.hote ? [suite('Démarrer'), arreter()] : q.joue ? h('p', { class: 'attente' }, `Tu es dedans. ${q.nomHote} va démarrer.`) : null)));
    return;
  }
  if (q.etat === 'fin') {
    const g = q.joueurs[0];
    fill(zone, h('section', { class: 'tuile aplat t-jaune salle' }, h('p', {}, q.titre), h('h1', {}, g ? g.id === user.id ? 'Tu gagnes !' : `${g.prenom} gagne !` : 'Terminé'), g ? h('p', {}, `${pluriel(g.bons, 'bonne réponse', 'bonnes réponses')} sur ${q.total}`) : null, h('div', { class: 'rang' }, h('a', { class: 'btn plein lg', href: `/travail?id=${q.classe}` }, 'Revenir à la classe'))), h('section', { class: 'section' }, classement(q.joueurs, 50)));
    return;
  }
  const x = q.question;
  const rep = q.etat === 'reponse';
  const peut = q.joue && !rep && q.choix === null;
  fill(zone, h('h1', { class: 'sr' }, q.titre), h('div', { class: 'rang' }, h('strong', {}, `Question ${q.n + 1} sur ${q.total}`), h('span', { class: 'pousse discret repondus' }, `${q.repondu} / ${q.joueurs.length} ont répondu`)), rep ? null : h('div', { class: 'jauge chrono' }, chrono), h('h2', { class: 'qcm-q' }, rendreLigne(x.t)),
    h('div', { class: 'qcm-reps' }, x.reps.map((r, i) => h('button', { type: 'button', disabled: !peut && (rep || q.choix !== i), class: rep ? (x.justes[i] ? 'juste' : q.choix === i ? 'faux' : '') : '', 'aria-pressed': String(q.choix === i), onclick: () => { if (peut) agir(null, () => api.post(`${url}/reponse`, { n: q.n, choix: i })); } }, h('span', { class: 'lettre' }, 'ABCDEF'[i]), h('span', {}, rendreLigne(r)), rep ? h('span', { class: 'votes num' }, x.votes[i]) : null))),
    !rep && q.joue && q.choix !== null ? h('p', { class: 'attente', style: 'margin-top:18px' }, 'C’est noté. On attend les autres.') : null,
    rep ? h('div', { style: 'margin-top:18px' }, q.joue ? h('div', { class: `alerte ${q.juste ? 'ok' : 'err'}` }, icon(q.juste ? 'check' : 'x'), h('div', {}, h('strong', {}, q.juste ? `Juste ! +${q.gain} points` : q.choix === null ? 'Trop tard.' : 'Raté.'), x.exp ? h('p', {}, rendreLigne(x.exp)) : null)) : null, h('div', { style: 'margin-top:22px' }, classement(q.joueurs, 5))) : null,
    h('div', { class: 'revision-actions' }, q.hote ? [rep ? suite(q.n + 1 < q.total ? 'Question suivante' : 'Voir le podium') : suite('Terminer la question'), arreter()] : rep ? h('p', { class: 'attente' }, `${q.nomHote} passe à la suite…`) : !q.joue ? h('button', { class: 'btn plein', type: 'button', onclick: () => agir(null, () => api.post(`${url}/rejoindre`)) }, 'Rejoindre') : null));
}
setInterval(() => { if (v?.etat === 'question') { const r = Math.max(0, v.reste - (Date.now() - recu)); chrono.style.width = `${(r / (v.duree * 1000)) * 100}%`; } }, 100);
on('quiz-etat', (d) => { if (d.id === id && !finie) charger(); });
bus.addEventListener('reconnexion', () => { if (!finie) charger(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden && !finie) charger(); });
await charger();
// au moindre événement perdu, on se recale
setInterval(() => { if (v && v.etat !== 'fin' && !finie && !document.hidden) charger(); }, 5000);
