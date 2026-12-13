import { h, fill, icon, erreur, pluriel } from '../core/dom.js';
import { api, on, bus } from '../core/api.js';
import { monter, tuilesOutils, vitrine } from '../core/shell.js';
import { dessin, couverture, teinteDe } from '../core/couverture.js';
import { XP_NIVEAU, matiere, matieresDe, cycleDe } from '../../data/referentiel.js';
import { GRANDS as TOUS_GRANDS, pourMoi } from '../../data/labos.js';
import { prefs } from '../core/prefs.js';
import { aFaire, quand, iso } from '../logic/agenda.js';
import { ouvrirAgenda } from '../core/agenda.js';
import { planifier, dispoDe, enHeures } from '../logic/planning.js';
import { aRevoir } from '../logic/revision.js';
import { memoireCoach } from '../core/coach.js';
import * as CO from '../logic/coach.js';

const { main, user } = await monter('bord');
const GRANDS = pourMoi(TOUS_GRANDS, cycleDe(user?.annee), prefs.niveauSeul);
const date = new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
const heure = new Date().getHours();

main.append(h('div', { class: 'entete accueil-moi' }, h('div', {}, h('p', { class: 'date' }, date[0].toUpperCase() + date.slice(1)), h('h1', {}, `${heure >= 18 || heure < 5 ? 'Bonsoir' : 'Salut'} ${user.prenom}`)),
  h('div', { class: 'rang' }, h('a', { class: 'btn plein lg', href: '/cours?nouveau' }, icon('plus'), 'Ajouter un cours'))));

const une = h('div', { class: 'tuile une squelette' });
const niveau = h('section', { class: 'tuile niveau aplat t-jaune', 'aria-label': 'Progression' });
const serie = h('section', { class: 'tuile semaine-t', 'aria-label': 'Ma semaine' });
const devoirs = h('section', { class: 'tuile devoirs-t', 'aria-label': 'À faire' });
const fiches = h('a', { class: 'tuile fiches-t aplat t-rose', href: '/outils/fiches' });

function rendreProgression() {
  const s = user.stats;
  const dans = s.xp % XP_NIVEAU;
  fill(niveau, h('div', {}, h('h2', {}, 'Niveau'), h('p', { class: 'num' }, `${s.xp.toLocaleString('fr-FR')} XP, encore ${XP_NIVEAU - dans} pour le niveau ${s.niveau + 1}`)), h('b', { class: 'enorme num', 'aria-hidden': 'true' }, s.niveau), h('div', { class: 'jauge', role: 'img', 'aria-label': `Niveau ${s.niveau}` }, h('i', { style: `width:${Math.max(4, (dans / XP_NIVEAU) * 100)}%` })));
  const total = s.week.reduce((a, d) => a + d.xp, 0);
  fill(serie, h('div', { class: `serie${s.actif ? ' actif' : ''}` }, icon('flame'), h('div', {}, h('h2', {}, s.streak ? pluriel(s.streak, 'jour') : 'Ta série'), h('p', {}, s.streak ? (s.actif ? `d’affilée, ${s.week[6].xp >= prefs.objectifXp ? 'objectif du jour atteint' : `${s.week[6].xp}/${prefs.objectifXp} XP aujourd’hui`}` : 'Travaille aujourd’hui pour la garder') : `${s.week[6].xp} / ${prefs.objectifXp} XP aujourd’hui`))),
    h('ul', { class: 'points-semaine', role: 'img', 'aria-label': `${total} XP gagnés ces sept derniers jours` }, s.week.map((d, i) => h('li', { class: `${d.xp ? 'ok' : ''}${i === 6 ? ' auj' : ''}`, title: `${d.xp} XP` }, h('i', {}, d.xp ? icon('check') : null), new Date(`${d.day}T12:00`).toLocaleDateString('fr-FR', { weekday: 'narrow' })))));
}
rendreProgression();
on('moi', rendreProgression);

function rendreFiches(n, total) {
  fill(fiches, icon('layers'), h('div', {}, h('b', { class: 'grand num' }, !total ? '+' : n || icon('check')), h('p', {}, total ? (n ? `${n > 1 ? 'fiches' : 'fiche'} à revoir` : 'Tout est revu') : 'Crée tes fiches')));
}
rendreFiches(0, 0);
api.get('/store/fiches').then(({ data }) => { const l = (data?.paquets || []).flatMap((p) => (p.cartes || []).filter((k) => k.q?.trim() && k.r?.trim())); rendreFiches(aRevoir(l).length, l.length); }).catch(() => {});

function rendreDevoirs(l, dispo) {
  const x = aFaire(l);
  const soir = planifier(l, dispoDe({ dispo }), iso()).jours[0];
  fill(devoirs, h('div', { class: 'section-tete', style: 'margin-bottom:10px' }, h('h2', {}, soir.seances.length ? `Ce soir, ${enHeures(soir.total)}` : 'À faire'), x.length ? h('a', { class: 'btn plein sm', href: '/planning' }, icon('play'), 'Commencer') : h('a', { class: 'lien', href: '/agenda' }, 'Agenda')),
    x.length ? h('ul', { class: 'mini-taches' }, (soir.seances.length ? [...new Set(soir.seances.map((s) => s.d))] : x).slice(0, 4).map((d) => h('li', { class: `t-${matiere(d.matiere).teinte}` }, h('a', { href: '/agenda' }, h('i', {}), h('strong', {}, d.titre), h('span', {}, quand(d.date)))))) : h('p', { class: 'discret' }, 'Rien de prévu. ', h('a', { class: 'lien', href: '/agenda' }, 'Noter un devoir')));
}
rendreDevoirs([]);
const chargerDevoirs = () => { if (prefs.blocs.devoirs) ouvrirAgenda(user).then(({ data }) => rendreDevoirs(data.devoirs, data.dispo)).catch(() => {}); };
chargerDevoirs();
on('partages', chargerDevoirs);
const cherche = h('form', { class: 'super-cherche', role: 'search', action: '/sites', onsubmit: (e) => { e.preventDefault(); const q = e.target.q.value.trim(); if (!q) { e.target.q.focus(); return; } location.href = e.submitter?.value === 'sites' ? `/sites?q=${encodeURIComponent(q)}` : `/labo?o=comprendre&q=${encodeURIComponent(q)}`; } }, h('div', { class: 'champ-geant' }, icon('search'), h('input', { name: 'q', type: 'search', maxlength: 120, placeholder: 'Un sujet à comprendre : vidéos, résumé, quiz', 'aria-label': 'Un sujet à comprendre ou à chercher', autocomplete: 'off' })), h('button', { class: 'btn plein lg', value: 'comprendre' }, icon('play'), 'Comprendre'), h('button', { class: 'btn lg', value: 'sites' }, 'Sur mes sites'));

const suite = h('div', { class: 'etagere' });
const blocSuite = h('section', { class: 'section', hidden: true }, h('div', { class: 'section-tete' }, h('h2', {}, 'À voir ensuite'), h('a', { class: 'lien', href: '/cours' }, 'Tous les cours')), suite);
const classes = h('div', { class: 'etagere' });
const bl = prefs.blocs;
const miennes = matieresDe(user, prefs.matieres).map((m) => m.id);
const mieux = GRANDS.filter((o) => o.mats.some((x) => miennes.includes(x)));
const tour = Math.floor(Date.now() / 864e5) % Math.max(1, mieux.length);
const explorer = [...mieux.slice(tour), ...mieux.slice(0, tour), ...GRANDS.filter((o) => !o.mats.length)].slice(0, 3);
const dire = user.annee ? null : h('a', { class: 'invite-etudes', href: '/parametres#scolarite' }, icon('diplome'), h('span', {}, h('strong', {}, 'Qu’est-ce que tu étudies ?'), h('span', {}, 'Collège, lycée, BTS, licence, médecine… dis-le, et tout s’adapte.')), icon('right'));
const petites = [bl.niveau && niveau, bl.semaine && serie, bl.fiches && fiches, bl.devoirs && devoirs].filter(Boolean);
if (!bl.suite) une.hidden = true;
// Le Coach : la séance de révision du jour, en tête du tableau de bord.
const coachBloc = h('a', { class: 'tuile aplat t-violet co-bord', href: '/labo?o=coach' }, icon('bulb'), h('div', {}, h('h2', {}, 'Le Coach'), h('p', {}, 'Ta séance de révision du jour')), h('span', { class: 'btn plein' }, icon('play'), 'Lancer'));
memoireCoach(user).then((st) => {
  const e = { ...CO.vierge(), ...(st.data || {}) }; const t = Date.now();
  const n = CO.aRevoir(e, t).length; const fait = e.jours?.[CO.cleJour(t)]?.q || 0; const obj = CO.objectifDuJour(e, t); const s = CO.serieJours(e, t);
  fill(coachBloc, icon('bulb'), h('div', {}, h('h2', {}, fait >= obj ? 'Objectif du jour atteint' : n ? `${pluriel(n, 'notion')} à revoir` : Object.keys(e.outils || {}).length ? 'Ta séance du jour' : 'Découvre le Coach'), h('p', {}, Object.keys(e.outils || {}).length ? `${fait} / ${obj} questions aujourd’hui${s ? ` · ${pluriel(s, 'jour')} d’affilée` : ''}` : 'Quelques minutes par jour, il retient ce que tu sais et te fait réviser au bon moment.')), h('span', { class: 'btn plein' }, icon('play'), fait >= obj ? 'Continuer' : 'Lancer'));
}).catch(() => {});
main.append(...[dire, coachBloc, bl.cherche && cherche, h('div', { class: `bento n${petites.length}${bl.suite ? '' : ' sans-une'}` }, une, petites), bl.suite && blocSuite,
  bl.classes && h('section', { class: 'section' }, h('div', { class: 'section-tete' }, h('h2', {}, 'Mes classes'), h('a', { class: 'lien', href: '/classes' }, 'Toutes les classes')), classes),
  bl.outils && h('section', { class: 'section' }, h('div', { class: 'section-tete' }, h('h2', {}, 'À explorer'), h('a', { class: 'lien', href: '/outils' }, 'Tous les outils')), vitrine(explorer)),
  bl.outils && h('section', { class: 'section' }, h('div', { class: 'section-tete' }, h('h2', {}, 'Outils')), tuilesOutils())].filter(Boolean));

const qui = (c) => (c.author.id === user.id ? 'toi' : c.author.prenom);
async function chargerCours() {
  try {
    const { courses } = await api.get('/courses');
    const l = courses.filter((c) => !c.done);
    const c = l[0];
    une.classList.remove('squelette');
    const bloc = c ? h('a', { class: `tuile une aplat t-${matiere(c.matiere).teinte}`, href: `/cours?id=${c.id}` }, dessin(c.matiere, c.id), h('div', { class: 'une-txt' }, h('p', {}, `${matiere(c.matiere).nom}, par ${qui(c)}`), h('h2', {}, c.title), h('span', { class: 'btn plein' }, 'Ouvrir le cours', icon('right'))))
      : h('a', { class: 'tuile une aplat t-bleu', href: courses.length ? '/cours' : '/cours?nouveau' }, dessin('mathematiques', 'vide'), h('div', { class: 'une-txt' }, h('p', {}, courses.length ? 'Tout est vu' : 'Pour commencer'), h('h2', {}, courses.length ? 'Plus rien à rattraper' : 'Le premier cours, c’est toi'), h('span', { class: 'btn plein' }, courses.length ? 'Revoir les cours' : 'Ajouter un cours', icon('right'))));
    bloc.hidden = !prefs.blocs.suite;
    document.querySelector('.bento > .une').replaceWith(bloc);
    blocSuite.hidden = l.length < 2;
    fill(suite, l.slice(1, 5).map((x) => h('a', { class: 'livre', href: `/cours?id=${x.id}` }, couverture(x.matiere, x.id), h('strong', {}, x.title), h('span', {}, `par ${qui(x)}`))));
  } catch (e) { erreur(e); }
}
async function chargerClasses() {
  try {
    const { classes: l } = await api.get('/classes');
    fill(classes, l.length ? l.slice(0, 4).map((c) => h('a', { class: `classe aplat t-${teinteDe(c.id)}`, href: `/classes?id=${c.id}` }, h('h3', {}, c.name), c.unread ? h('span', { class: 'pastille', title: pluriel(c.unread, 'nouveau message', 'nouveaux messages') }, c.unread) : null, h('div', { class: 'infos' }, h('span', {}, icon('users'), pluriel(c.members, 'membre')))))
      : h('a', { class: 'classe ajout', href: '/classes' }, icon('plus'), h('strong', {}, 'Créer ou rejoindre une classe')));
  } catch { fill(classes, h('p', { class: 'discret' }, 'Impossible de charger les classes.')); }
}
chargerCours();
chargerClasses();
on('cours', chargerCours);
on('classes', chargerClasses);
on('message', chargerClasses);
bus.addEventListener('reconnexion', () => { chargerCours(); chargerClasses(); });
