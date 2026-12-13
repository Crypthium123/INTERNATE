// Ma journée : ce qu'il y a à faire ce soir, calculé tout seul.
import { h, fill, icon, saisie, fenetre, champ, toast, vide, pluriel } from '../core/dom.js';
import { monter, entete } from '../core/shell.js';
import { api, on } from '../core/api.js';
import { ouvrirAgenda } from '../core/agenda.js';
import * as pomo from '../core/pomodoro.js';
import { matiere } from '../../data/referentiel.js';
import { iso, enDate, quand } from '../logic/agenda.js';
import { planifier, dispoDe, enHeures, prevu } from '../logic/planning.js';
import { aRevoir } from '../logic/revision.js';

const { main, user } = await monter('planning');
const { data, sauver } = await ouvrirAgenda(user);
let dues = 0;
try { const r = await api.get('/store/fiches'); dues = aRevoir((r.data?.paquets || []).flatMap((p) => (p.cartes || []).filter((k) => k.q?.trim() && k.r?.trim()))).length; } catch { /* sans les fiches */ }
const zone = h('div', {});
const JOURS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];

function dispos() {
  const l = dispoDe(data);
  const ins = JOURS.map((_, i) => saisie({ type: 'number', min: 0, max: 480, step: 5, value: l[i], inputmode: 'numeric' }));
  const f = fenetre('Mon temps libre', h('form', { class: 'form', id: 'f-dispo', onsubmit: (e) => { e.preventDefault(); data.dispo = ins.map((x) => Math.min(480, Math.max(0, Math.round(Number(x.value)) || 0))); sauver(); f.fermer(); rendre(); } }, h('p', {}, 'Combien de minutes peux-tu travailler chaque soir ? Mets 0 pour un jour sans travail.'), h('div', { class: 'duo' }, JOURS.map((j, i) => champ(j, ins[i])))), { pied: [h('button', { class: 'btn plein', form: 'f-dispo' }, 'Recalculer')] });
}
function lancer(s) {
  pomo.phase('travail');
  pomo.demarrer();
  toast(`${s.d.titre} : c’est parti.`, 'ok');
  s.d.enCours = true;
  rendre();
}
function fait(s) {
  const avant = { minutes: s.d.minutes || 0, fait: s.d.fait };
  s.d.minutes = avant.minutes + s.minutes;
  delete s.d.enCours;
  const j = iso();
  data.jourFait = { date: j, n: (data.jourFait?.date === j ? data.jourFait.n : 0) + 1 };
  if (s.d.type === 'devoir' && s.d.minutes >= prevu(s.d)) s.d.fait = true;
  sauver();
  rendre();
  toast(s.d.fait ? 'Devoir terminé.' : 'Séance faite.', 'ok', { label: 'Annuler', fn: () => { Object.assign(s.d, avant); data.jourFait.n -= 1; sauver(); rendre(); } });
}
function rendre() {
  const auj = iso();
  const { jours, trop } = planifier(data.devoirs, dispoDe(data), auj);
  const ce = jours[0];
  const faits = data.jourFait?.date === auj ? data.jourFait.n : 0;
  const tempsFiches = dues ? Math.max(3, Math.round(dues / 4)) : 0;
  const nb = ce.seances.length + (dues ? 1 : 0);
  const tardifs = trop.filter((t) => !ce.seances.some((s) => s.d === t.d));
  const ligne = (s, premier) => { const m = matiere(s.d.matiere); return h('li', { class: `etape aplat t-${m.teinte}${premier ? ' premiere' : ''}` }, h('div', { class: 'etape-txt' }, h('p', {}, `${m.nom}${s.sur > 1 ? `, séance ${s.n} sur ${s.sur}` : ''}`), h('h3', {}, s.d.titre), h('p', {}, `${s.d.type === 'devoir' ? 'À rendre' : 'Prévu'} ${quand(s.d.date)}${s.d.classe ? `, noté dans ${s.d.classe}` : ''}`)),
    h('div', { class: 'rang' }, h('a', { class: 'btn', href: `/matieres?m=${s.d.matiere}` }, icon('book'), 'Mes cours'), s.d.enCours ? null : h('button', { class: 'btn', type: 'button', onclick: () => lancer(s) }, icon('play'), 'Lancer le minuteur'), h('button', { class: 'btn plein', type: 'button', onclick: () => fait(s) }, icon('check'), 'C’est fait'))); };
  fill(zone, h('section', { class: 'ce-soir' }, h('div', { class: 'gros-chiffre' }, h('b', { class: 'num' }, nb ? enHeures(ce.total + tempsFiches) : faits ? 'Fini' : 'Libre'), h('p', {}, nb ? `${pluriel(nb, 'chose')} à faire aujourd’hui${faits ? `, ${pluriel(faits, 'séance déjà faite', 'séances déjà faites')}` : ''}` : faits ? 'Tu as tout fait pour aujourd’hui. Coupe et profite.' : 'Rien à faire aujourd’hui. Profite.')),
    nb ? h('ol', { class: 'etapes-jour' }, dues ? h('li', { class: 'etape aplat t-jaune' }, h('div', { class: 'etape-txt' }, h('p', {}, 'Pour commencer'), h('h3', {}, `${pluriel(dues, 'fiche')} à revoir`), h('p', {}, `Environ ${tempsFiches} min`)), h('div', { class: 'rang' }, h('a', { class: 'btn plein', href: '/outils/fiches?reviser' }, icon('play'), 'Réviser'))) : null, ce.seances.map((s, i) => ligne(s, !dues && !i))) : null),
  tardifs.length ? h('div', { class: 'alerte err', style: 'margin-top:18px' }, icon('warn'), h('div', {}, h('strong', {}, 'Ça ne tient pas dans ton temps libre'), h('p', {}, `${tardifs.map((t) => `${t.d.titre} (il manque ${enHeures(t.minutes)})`).join(', ')}. Ajoute du temps libre, ou commence plus tôt.`))) : null,
  h('section', { class: 'section' }, h('div', { class: 'section-tete' }, h('h2', {}, 'Les jours suivants'), h('button', { class: 'lien', type: 'button', onclick: dispos }, 'Changer mon temps libre')), h('div', { class: 'bandeau-jours' }, jours.slice(1, 8).map((j) => h('div', { class: 'jour-plan' }, h('h3', {}, quand(j.date) === 'demain' ? 'Demain' : enDate(j.date).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric' })), h('div', { class: 'jauge', role: 'img', 'aria-label': `${j.total} minutes prévues sur ${j.dispo}` }, h('i', { style: `width:${j.dispo ? Math.min(100, (j.total / j.dispo) * 100) : 0}%` })), h('p', { class: 'discret petit' }, j.total ? `${enHeures(j.total)} sur ${enHeures(j.dispo)}` : j.dispo ? 'Rien de prévu' : 'Jour off'),
    h('ul', {}, j.seances.map((s) => h('li', { class: `puce-d t-${matiere(s.d.matiere).teinte}`, title: s.d.titre }, s.d.titre)), data.devoirs.filter((d) => d.date === j.date && !d.fait && d.type !== 'devoir').map((d) => h('li', { class: `puce-d pleine t-${matiere(d.matiere).teinte}`, title: d.titre }, d.titre))))))),
  !data.devoirs.length ? h('div', { style: 'margin-top:24px' }, vide('agenda', 'Dis-moi ce que tu as à rendre', 'Note tes devoirs et tes contrôles : Internate découpe le travail en petites séances et te dit quoi faire chaque soir.', h('a', { class: 'btn plein', href: '/agenda' }, icon('plus'), 'Noter un devoir'))) : null);
}
main.append(entete('Ma journée', 'Internate répartit ton travail tout seul. Si tu sautes un soir, tout se recale.', h('button', { class: 'btn', type: 'button', onclick: dispos }, icon('timer'), 'Mon temps libre'), h('a', { class: 'btn', href: '/agenda' }, icon('agenda'), 'Mes devoirs')), zone);
rendre();
on('partages', async () => { const r = await ouvrirAgenda(user); data.devoirs = r.data.devoirs; rendre(); });
