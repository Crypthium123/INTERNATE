// Le coin travail d'une classe : devoirs communs, fiches et QCM partagés, rattrapage, quiz en direct.
import { h, fill, icon, saisie, liste, champ, fenetre, confirmer, toast, erreur, occupe, vide, pluriel, ilya } from '../core/dom.js';
import { monter } from '../core/shell.js';
import { api, on, bus } from '../core/api.js';
import { ouvrir } from '../core/store.js';
import { teinteDe } from '../core/couverture.js';
import { lancerQuiz } from '../core/quiz.js';
import { prefs } from '../core/prefs.js';
import { matieresTriees, matiere } from '../../data/referentiel.js';
import { iso, ajouter, quand, enDate } from '../logic/agenda.js';

const { main, user } = await monter('classes');
const id = new URLSearchParams(location.search).get('id') || '';
const uid = () => Math.random().toString(36).slice(2, 10);
const opts = () => matieresTriees(user, prefs.matieres).map((m) => [m.id, m.nom]);
const TYPES = { devoir: 'Devoir', controle: 'Contrôle', oral: 'Oral', autre: 'À ne pas oublier' };
let k;
let l = [];

const url = `/classes/${encodeURIComponent(id)}`;
try { k = (await api.get(url)).class; } catch (e) { fill(main, h('a', { class: 'retour', href: '/classes' }, icon('left'), 'Toutes les classes'), vide('users', 'Classe introuvable', e.message)); }
if (k) await page();

async function page() {
  document.title = `${k.name} · Internate`;
  const direct = h('div', {});
  const devoirs = h('div', {});
  const partages = h('div', {});
  const sec = (t, b, corps) => h('section', { class: 'section' }, h('div', { class: 'section-tete' }, h('h2', {}, t), b), corps);
  const suppr = (x) => (x.author.id === user.id || k.creator ? h('button', { class: 'ico danger', type: 'button', 'aria-label': `Supprimer ${x.titre}`, onclick: async () => { if (!(await confirmer('Supprimer pour toute la classe ?', x.titre, { ok: 'Supprimer', danger: true }))) return; try { await api.del(`/partages/${x.id}`); charger(); } catch (e) { erreur(e); } } }, icon('trash')) : null);

  async function charger() {
    try {
      const [p, q] = await Promise.all([api.get(`/partages?classe=${encodeURIComponent(id)}`), api.get(`${url}/quiz`)]);
      l = p.partages;
      fill(direct, q.quiz ? h('a', { class: 'tuile aplat t-rose quiz-ouvert', href: `/quiz?id=${q.quiz.id}` }, icon('play'), h('div', {}, h('p', {}, `${q.quiz.nomHote} a lancé un quiz`), h('h2', {}, q.quiz.titre)), h('span', { class: 'btn plein lg' }, 'Rejoindre')) : null);
      const d = l.filter((x) => x.kind === 'devoir' && x.date >= iso()).sort((a, b) => a.date.localeCompare(b.date));
      fill(devoirs, d.length ? h('ul', { class: 'taches' }, d.map((x) => h('li', { class: `tache t-${matiere(x.matiere).teinte}` }, h('span', { class: 'pic', style: 'width:40px;height:40px;border-radius:12px' }, icon(matiere(x.matiere).icon)), h('div', { class: 'tache-txt' }, h('strong', {}, x.titre), h('span', {}, `${matiere(x.matiere).nom}, ${quand(x.date)}, noté par ${x.author.id === user.id ? 'toi' : x.author.prenom}`)), x.type !== 'devoir' ? h('span', { class: `etq${x.type === 'controle' ? ' rouge' : ''}` }, TYPES[x.type]) : null, suppr(x)))) : vide('agenda', 'Aucun devoir à venir', 'Le premier qui note un devoir le note pour toute la classe.'));
      const f = l.filter((x) => x.kind !== 'devoir');
      fill(partages, f.length ? h('div', { class: 'classes-grille' }, f.map(carte)) : vide('layers', 'Rien de partagé pour l’instant', 'Partage un paquet de fiches ou un QCM : toute la classe peut le récupérer.'));
    } catch (e) { erreur(e); }
  }
  const carte = (x) => h('article', { class: `classe aplat t-${matiere(x.matiere).teinte}` }, h('h3', {}, x.titre), h('p', { style: 'position:relative;z-index:1;font-weight:600' }, `${x.kind === 'fiches' ? pluriel(x.cartes.length, 'fiche') : `QCM de ${pluriel(x.questions.length, 'question')}`}, par ${x.author.id === user.id ? 'toi' : x.author.prenom}`),
    h('div', { class: 'rang', style: 'position:relative;z-index:1' }, h('button', { class: 'btn plein', type: 'button', onclick: (e) => occupe(e.currentTarget, () => prendre(x)) }, icon('download'), 'Prendre'), x.kind === 'qcm' ? h('button', { class: 'btn', type: 'button', onclick: () => lancerQuiz(k, x.titre, x.questions) }, icon('play'), 'Quiz en direct') : null, suppr(x)));
  async function prendre(x) {
    const cle = x.kind;
    const s = await ouvrir(cle, user, {});
    const champL = cle === 'fiches' ? 'paquets' : 'qcm';
    const d = s.data && typeof s.data === 'object' ? s.data : {};
    const t = Array.isArray(d[champL]) ? d[champL] : [];
    if (t.some((y) => y.src === x.id)) { toast('Tu l’as déjà.'); return; }
    t.unshift(cle === 'fiches' ? { id: uid(), src: x.id, nom: x.titre, matiere: x.matiere, cartes: x.cartes.map((c) => ({ id: uid(), q: c.q, r: c.r, boite: 0, due: 0 })) } : { id: uid(), src: x.id, titre: x.titre, questions: x.questions });
    s.save({ ...d, [champL]: t });
    toast(cle === 'fiches' ? 'Ajouté à tes fiches.' : 'Ajouté à tes QCM.', 'ok');
  }
  function noter() {
    const titre = saisie({ required: true, maxlength: 120, placeholder: 'Exercices 12 à 15 page 84' });
    const type = liste(Object.entries(TYPES), 'devoir');
    const mat = liste(opts(), 'mathematiques');
    const date = saisie({ type: 'date', required: true, value: ajouter(iso(), 1) });
    const note = saisie({ rows: 2, maxlength: 1000, placeholder: 'Ce qu’il faut réviser…' });
    const b = h('button', { class: 'btn plein', form: 'f-noter' }, 'Noter pour la classe');
    const f = fenetre('Noter un devoir', h('form', { class: 'form', id: 'f-noter', onsubmit: (e) => { e.preventDefault(); occupe(b, async () => { await api.post(`${url}/partages`, { kind: 'devoir', titre: titre.value, type: type.value, matiere: mat.value, date: date.value, note: note.value }); f.fermer(); toast('Noté dans l’agenda de toute la classe.', 'ok'); charger(); }); } }, champ('Quoi ?', titre), h('div', { class: 'duo' }, champ('Type', type), champ('Matière', mat)), champ('Pour quand ?', date), champ('Notes', note, { optionnel: true })), { pied: [b] });
    titre.focus();
  }
  async function partager() {
    const [sf, sq] = await Promise.all([ouvrir('fiches', user, {}), ouvrir('qcm', user, {})]);
    const choixL = [...(sf.data?.paquets || []).map((p) => ({ kind: 'fiches', titre: p.nom, matiere: p.matiere, cartes: (p.cartes || []).filter((c) => c.q?.trim() && c.r?.trim()).map(({ q, r }) => ({ q, r })).slice(0, 200) })).filter((x) => x.cartes.length),
      ...(sq.data?.qcm || []).map((q) => ({ kind: 'qcm', titre: q.titre || 'Sans titre', questions: (q.questions || []).map((x) => ({ t: x.t, exp: x.exp || '', reps: x.reps.filter((r) => r.t.trim()) })).filter((x) => x.t.trim() && x.reps.length >= 2 && x.reps.some((r) => r.ok)).slice(0, 60) })).filter((x) => x.questions.length)];
    if (!choixL.length) { toast('Tu n’as pas encore de fiches ni de QCM à partager.'); return; }
    const quoi = liste(choixL.map((x, i) => [String(i), `${x.kind === 'fiches' ? 'Fiches' : 'QCM'} : ${x.titre}`]), '0');
    const mat = liste(opts(), choixL[0].matiere || 'mathematiques');
    quoi.onchange = () => { const m = choixL[quoi.value].matiere; if (m) mat.value = m; };
    const b = h('button', { class: 'btn plein', form: 'f-part' }, 'Partager');
    const f = fenetre('Partager avec la classe', h('form', { class: 'form', id: 'f-part', onsubmit: (e) => { e.preventDefault(); occupe(b, async () => { await api.post(`${url}/partages`, { ...choixL[quoi.value], matiere: mat.value }); f.fermer(); toast('Partagé avec la classe.', 'ok'); charger(); }); } }, champ('Quoi ?', quoi), champ('Matière', mat)), { pied: [b] });
  }
  function absent() {
    const de = saisie({ type: 'date', required: true, value: ajouter(iso(), -3), max: iso() });
    const a = saisie({ type: 'date', required: true, value: iso() });
    const out = h('div', { style: 'margin-top:18px' });
    const chercher = async () => {
      if (a.value < de.value) { toast('La date de fin est avant le début.', 'err'); return; }
      try {
        const { courses } = await api.get('/courses');
        const dans = (t) => { const x = iso(new Date(t)); return x >= de.value && x <= a.value; };
        const c = courses.filter((x) => x.class_id === id && dans(x.created) && x.author.id !== user.id);
        const d = l.filter((x) => x.kind === 'devoir' && (dans(x.created) || (x.date >= de.value && x.date <= ajouter(a.value, 1))));
        const f = l.filter((x) => x.kind !== 'devoir' && dans(x.created) && x.author.id !== user.id);
        const bloc = (t, x) => (x.length ? h('div', { style: 'margin-bottom:16px' }, h('h3', { style: 'margin-bottom:8px;font-size:1.1rem' }, t), h('ul', { class: 'taches' }, x)) : null);
        const n = c.length + d.length + f.length;
        const jour = (x) => enDate(x).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });
        const bDem = h('button', { class: 'btn', type: 'button', onclick: () => occupe(bDem, async () => { await api.post(`${url}/messages`, { text: `J’étais absent(e) du ${jour(de.value)} au ${jour(a.value)}. Quelqu’un peut mettre les cours qui manquent ? Merci !` }); toast('Message envoyé à la classe.', 'ok'); bDem.hidden = true; }) }, icon('msg'), 'Demander le reste à la classe');
        fill(out, n ? [bloc('Cours à lire', c.map((x) => h('li', { class: `tache t-${matiere(x.matiere).teinte}` }, h('a', { class: 'tache-txt', href: `/cours?id=${x.id}` }, h('strong', {}, x.title), h('span', {}, `${matiere(x.matiere).nom}, ${ilya(x.created)}`))))), bloc('Devoirs donnés', d.map((x) => h('li', { class: `tache t-${matiere(x.matiere).teinte}` }, h('div', { class: 'tache-txt' }, h('strong', {}, x.titre), h('span', {}, `${matiere(x.matiere).nom}, ${quand(x.date)}`))))), bloc('Fiches et QCM', f.map((x) => h('li', { class: `tache t-${matiere(x.matiere).teinte}` }, h('div', { class: 'tache-txt' }, h('strong', {}, x.titre)), h('button', { class: 'btn sm', type: 'button', onclick: () => prendre(x) }, 'Prendre'))))] : h('p', { style: 'margin-bottom:14px' }, 'Personne n’a rien partagé ces jours-là.'), h('div', { class: 'rang' }, bDem));
      } catch (e) { erreur(e); }
    };
    fenetre('J’étais absent', h('div', {}, h('form', { class: 'form', onsubmit: (e) => { e.preventDefault(); chercher(); } }, h('div', { class: 'duo' }, champ('Du', de), champ('Au', a)), h('div', {}, h('button', { class: 'btn plein' }, icon('search'), 'Qu’est-ce que j’ai raté ?'))), out), { grande: true });
  }
  async function choisirQuiz() {
    const s = await ouvrir('qcm', user, {});
    const miens = (s.data?.qcm || []).map((q) => ({ titre: q.titre || 'Sans titre', questions: (q.questions || []).map((x) => ({ t: x.t, exp: x.exp || '', reps: x.reps.filter((r) => r.t.trim()) })).filter((x) => x.t.trim() && x.reps.length >= 2 && x.reps.some((r) => r.ok)) })).filter((x) => x.questions.length);
    const tout = [...miens, ...l.filter((x) => x.kind === 'qcm').map((x) => ({ titre: x.titre, questions: x.questions }))];
    if (!tout.length) { toast('Crée d’abord un QCM, ou prends un cours en photo.', 'info', { label: 'Créer', fn: () => { location.href = '/outils/qcm'; } }); return; }
    const quoi = liste(tout.map((x, i) => [String(i), `${x.titre} (${pluriel(x.questions.length, 'question')})`]), '0');
    const f = fenetre('Lancer un quiz en direct', h('div', { class: 'form' }, h('p', {}, 'Toute la classe répond en même temps, sur son téléphone ou son ordinateur.'), champ('Quel QCM ?', quoi)), { pied: [h('button', { class: 'btn plein', type: 'button', onclick: () => { const q = tout[quoi.value]; f.fermer(); lancerQuiz(k, q.titre, q.questions); } }, 'Continuer')] });
  }
  main.append(h('a', { class: 'retour', href: `/classes?id=${encodeURIComponent(id)}` }, icon('left'), 'La discussion'),
    h('header', { class: `tete-classe aplat t-${teinteDe(id)}` }, h('h1', {}, k.name), h('div', { class: 'rang' }, h('button', { class: 'btn plein lg', type: 'button', onclick: noter }, icon('plus'), 'Noter un devoir'), h('button', { class: 'btn lg', type: 'button', onclick: choisirQuiz }, icon('play'), 'Quiz en direct'), h('button', { class: 'btn lg', type: 'button', onclick: absent }, icon('help'), 'J’étais absent'))),
    direct, sec('Devoirs de la classe', h('a', { class: 'lien', href: '/agenda' }, 'Mon agenda'), devoirs), sec('Fiches et QCM partagés', h('button', { class: 'lien', type: 'button', onclick: partager }, 'Partager les miens'), partages));
  await charger();
  let t;
  const bientot = () => { clearTimeout(t); t = setTimeout(charger, 150); };
  on('partages', (d) => { if (d.class_id === id) bientot(); });
  on('quiz', bientot);
  bus.addEventListener('reconnexion', bientot);
}
