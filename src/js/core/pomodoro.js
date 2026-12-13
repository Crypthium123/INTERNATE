// Un seul minuteur pour tout le site : il continue d'une page à l'autre et d'un onglet à l'autre.
import { api } from './api.js';
import { toast } from './dom.js';
import { prefs } from './prefs.js';

const KEY = 'internate:pomodoro';
export const REGLAGES = { travail: 25, pause: 5, longue: 15, cycle: 4, auto: false };
const neuf = () => ({ phase: 'travail', fin: 0, reste: null, sessions: 0, jour: new Date().toDateString(), minutes: 0, reglages: { ...REGLAGES } });
const ecouteurs = new Set();

export function lire() {
  let s;
  try { s = JSON.parse(localStorage.getItem(KEY)); } catch { /* illisible */ }
  if (!s || !s.reglages) return neuf();
  if (s.jour !== new Date().toDateString()) { s.jour = new Date().toDateString(); s.sessions = 0; s.minutes = 0; }
  return s;
}
function ecrire(s) { localStorage.setItem(KEY, JSON.stringify(s)); ecouteurs.forEach((f) => f()); }
export const abonner = (f) => { ecouteurs.add(f); f(); };

export const duree = (s, phase = s.phase) => s.reglages[phase] * 60;
export const enMarche = (s = lire()) => s.fin > 0;
export const restant = (s = lire()) => (s.fin ? Math.max(0, Math.ceil((s.fin - Date.now()) / 1000)) : s.reste ?? duree(s));
export const actif = (s = lire()) => s.fin > 0 || s.reste !== null;
export const horloge = (sec) => `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;

export function demarrer() { const s = lire(); if (s.fin) return; s.fin = Date.now() + restant(s) * 1000; s.reste = null; ecrire(s); }
export function pauser() { const s = lire(); if (!s.fin) return; s.reste = restant(s); s.fin = 0; ecrire(s); }
export function arreter() { const s = lire(); ecrire({ ...s, phase: 'travail', fin: 0, reste: null }); }
export function phase(p) { ecrire({ ...lire(), phase: p, fin: 0, reste: null }); }
export function regler(r) { const s = lire(); s.reglages = { ...s.reglages, ...r }; if (!s.fin) s.reste = null; ecrire(s); }
export function passer() { const s = lire(); ecrire({ ...s, phase: s.phase === 'travail' ? 'pause' : 'travail', fin: 0, reste: null }); }

export function sonner() {
  if (!prefs.son) return;
  try {
    const ctx = new AudioContext();
    [[660, 0], [880, 0.18], [1100, 0.36]].forEach(([f, t]) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.value = f;
      o.connect(g).connect(ctx.destination);
      g.gain.setValueAtTime(0.0001, ctx.currentTime + t);
      g.gain.exponentialRampToValueAtTime(Math.max(0.005, 0.0037 * prefs.volume), ctx.currentTime + t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + t + 0.4);
      o.start(ctx.currentTime + t);
      o.stop(ctx.currentTime + t + 0.45);
    });
    setTimeout(() => ctx.close(), 1500);
  } catch { /* son bloqué par le navigateur */ }
}

let connecte = false;
function tic() {
  const s = lire();
  if (s.fin && Date.now() >= s.fin) {
    // Plusieurs onglets ouverts : le verrou garantit qu'une session n'est comptée qu'une fois.
    const unique = navigator.locks ? (f) => navigator.locks.request('internate-pomodoro', f) : (f) => f();
    unique(() => {
      const x = lire();
      if (!x.fin || Date.now() < x.fin) return;
      const tard = Date.now() - x.fin > 60e3;
      const etaitTravail = x.phase === 'travail';
      if (etaitTravail) { x.sessions += 1; x.minutes += x.reglages.travail; x.phase = x.sessions % x.reglages.cycle === 0 ? 'longue' : 'pause'; } else x.phase = 'travail';
      x.fin = x.reglages.auto && !tard ? Date.now() + duree(x) * 1000 : 0;
      x.reste = null;
      ecrire(x);
      if (!tard) sonner();
      const msg = etaitTravail ? `Session terminée : ${x.reglages[x.phase]} min de pause.` : 'Pause terminée, on s’y remet ?';
      toast(msg, 'ok');
      if (document.hidden && 'Notification' in window && Notification.permission === 'granted') new Notification('Internate', { body: msg, icon: '/icone-192.png' });
      if (etaitTravail && connecte) api.post('/xp', { action: 'pomodoro' }).catch(() => {});
    });
  }
  ecouteurs.forEach((f) => f());
}
export function lancer(user) {
  connecte = !!user;
  setInterval(tic, 500);
  addEventListener('storage', (e) => { if (e.key === KEY) ecouteurs.forEach((f) => f()); });
  tic();
}
