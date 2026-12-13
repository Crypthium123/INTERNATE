import '../../css/outils.css';
import { h, fill, icon, saisie, champ, toast, pluriel } from '../core/dom.js';
import { outil } from '../core/shell.js';
import * as pomo from '../core/pomodoro.js';
import { lireNombre } from '../logic/revision.js';

const { main, user } = await outil('pomodoro');
const PHASES = [['travail', 'Travail', 'timer'], ['pause', 'Pause', 'coffee'], ['longue', 'Longue pause', 'coffee']];
const TOUR = 2 * Math.PI * 152;

const cercle = (c) => { const el = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); for (const [k, v] of Object.entries({ cx: 170, cy: 170, r: 152 })) el.setAttribute(k, v); if (c) el.style.strokeDasharray = TOUR; return el; };
const arc = cercle(true);
const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
svg.setAttribute('viewBox', '0 0 340 340');
svg.setAttribute('aria-hidden', 'true');
svg.append(cercle(false), arc);
const temps = h('div', { class: 'temps', role: 'timer' });
const phase = h('div', { class: 'phase' });
const jouer = h('button', { class: 'btn plein lg', type: 'button', style: 'min-width:170px', onclick: () => { if (pomo.enMarche()) pomo.pauser(); else pomo.demarrer(); } });
const onglets = h('div', { class: 'choix', role: 'group', 'aria-label': 'Phase' }, PHASES.map(([id, nom]) => h('button', { type: 'button', 'data-v': id, onclick: () => pomo.phase(id) }, nom)));
const batons = h('div', { class: 'batons' });
const bilan = h('p', { class: 'discret' });
const bloc = h('section', { class: 'carte horloge' }, onglets, h('div', { class: 'cadran' }, svg, temps, phase),
  h('div', { class: 'rang' }, jouer, h('button', { class: 'ico', type: 'button', 'aria-label': 'Remettre à zéro', title: 'Remettre à zéro', onclick: () => pomo.phase(pomo.lire().phase) }, icon('reset')), h('button', { class: 'ico', type: 'button', 'aria-label': 'Passer à la phase suivante', title: 'Passer', onclick: () => pomo.passer() }, icon('skip'))), batons, bilan);

// Réglages
const champs = {};
const reg = (k, label, min, max) => {
  const i = saisie({ type: 'number', min, max, step: 1, value: pomo.lire().reglages[k], onchange: () => { const v = Math.round(lireNombre(i.value) ?? NaN); const ok = Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : pomo.REGLAGES[k]; i.value = ok; pomo.regler({ [k]: ok }); if (pomo.enMarche()) toast('Pris en compte à la prochaine session.'); } });
  champs[k] = i;
  return champ(label, i);
};
const auto = h('input', { type: 'checkbox', checked: pomo.lire().reglages.auto, onchange: () => pomo.regler({ auto: auto.checked }) });
const notif = h('button', { class: 'btn sm', type: 'button', onclick: async () => { const p = await Notification.requestPermission(); majNotif(); if (p === 'denied') toast('Le navigateur bloque les notifications. Tu peux les réautoriser dans ses réglages.', 'err'); } }, icon('bell'), 'Me prévenir à la fin');
function majNotif() { notif.hidden = !('Notification' in window) || !window.isSecureContext || Notification.permission !== 'default'; }
majNotif();

main.append(h('div', { class: 'deux g' }, bloc, h('div', { class: 'pile-v' },
  h('section', { class: 'carte form' }, h('h2', {}, 'Réglages'), h('div', { class: 'duo' }, reg('travail', 'Travail (min)', 1, 120), reg('pause', 'Pause (min)', 1, 60), reg('longue', 'Longue pause (min)', 1, 90), reg('cycle', 'Longue pause toutes les', 2, 12)), h('label', { class: 'case' }, auto, h('span', {}, 'Enchaîner automatiquement')), h('div', {}, notif)),
  h('section', { class: 'carte' }, h('h2', { style: 'margin-bottom:8px' }, 'La méthode'), h('p', { style: 'color:var(--encre2)' }, `Choisis une seule chose à faire, lance le minuteur et ne fais que ça jusqu’à la sonnerie. Puis une vraie pause, loin de l’écran. Le minuteur continue si tu changes de page.${user ? ' Chaque session terminée rapporte 10 XP.' : ''}`)))));

let dernier = '';
pomo.abonner(() => {
  const s = pomo.lire();
  const r = pomo.restant(s);
  const t = pomo.horloge(r);
  if (temps.textContent !== t) temps.textContent = t;
  arc.style.strokeDashoffset = TOUR * (1 - Math.min(1, r / pomo.duree(s)));
  const etat = JSON.stringify([s.phase, pomo.enMarche(s), pomo.actif(s), s.sessions, s.minutes]);
  document.title = pomo.enMarche(s) ? `${t} · ${s.phase === 'travail' ? 'Travail' : 'Pause'}` : 'Minuteur Pomodoro · Internate';
  if (etat === dernier) return;
  dernier = etat;
  const marche = pomo.enMarche(s);
  bloc.classList.toggle('pause', s.phase !== 'travail');
  phase.textContent = s.phase === 'travail' ? 'Concentre-toi' : 'Souffle un peu';
  fill(jouer, icon(marche ? 'pause' : 'play'), marche ? 'Pause' : pomo.actif(s) ? 'Reprendre' : 'Démarrer');
  for (const b of onglets.children) b.setAttribute('aria-pressed', b.dataset.v === s.phase);
  fill(batons, Array.from({ length: Math.min(s.sessions, 24) }, () => h('i')));
  bilan.textContent = s.sessions ? `${pluriel(s.sessions, 'session')} aujourd’hui, ${s.minutes >= 60 ? `${Math.floor(s.minutes / 60)} h ${String(s.minutes % 60).padStart(2, '0')}` : `${s.minutes} min`} de travail` : 'Aucune session aujourd’hui.';
});
addEventListener('keydown', (e) => { if (e.key === ' ' && e.target === document.body) { e.preventDefault(); jouer.click(); } });
