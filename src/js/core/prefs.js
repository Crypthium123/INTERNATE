// Les réglages : appliqués tout de suite dans le navigateur, puis enregistrés sur le compte.
import { api } from './api.js';

const KEY = 'internate:prefs';
export const DEFAUT = {
  theme: 'nuit', accent: 'jaune', taille: 100, police: 'standard', contraste: false, animations: true, densite: 'aere', lateral: 'complet', couvertures: 'illustrees',
  demarrage: '/tableau-de-bord', blocs: { cherche: true, devoirs: true, niveau: true, semaine: true, fiches: true, suite: true, classes: true, outils: true }, outils: ['scanner', 'fiches', 'qcm', 'pomodoro', 'moyenne', 'calculatrice'],
  matieres: [], objectifMoyenne: 14, objectifXp: 30, vueAgenda: 'liste', samedi: true, rappels: true,
  cartesMax: 50, ordre: 'melange', sens: 'recto', son: true, volume: 60,
  notifs: { cours: true, commentaire: true, classe: true, niveau: true }, messagesXp: true, entree: true, visibilite: 'public', moteur: 'google', nouvelOnglet: true, gratuit: true, niveauSeul: false,
};
const complet = (p) => { const d = p && typeof p === 'object' ? p : {}; return { ...structuredClone(DEFAUT), ...d, blocs: { ...DEFAUT.blocs, ...d.blocs }, notifs: { ...DEFAUT.notifs, ...d.notifs }, outils: Array.isArray(d.outils) ? d.outils : [...DEFAUT.outils], matieres: Array.isArray(d.matieres) ? d.matieres : [] }; };
let brut = null;
try { brut = JSON.parse(localStorage.getItem(KEY)); } catch { /* illisible */ }
let uid = null;
let timer;
let attente = false;
export const prefs = complet(brut?.d || { theme: localStorage.getItem('internate:theme') || 'nuit' });

function remplacer(p) { for (const k of Object.keys(prefs)) delete prefs[k]; Object.assign(prefs, complet(p)); }
function garder(t = Date.now()) { try { localStorage.setItem(KEY, JSON.stringify({ d: prefs, t, u: uid })); } catch { /* stockage plein */ } }
export function appliquer() { window.internateApparence?.(prefs); dispatchEvent(new Event('theme')); dispatchEvent(new Event('resize')); }
function envoyer() {
  clearTimeout(timer);
  if (!attente || !uid) return;
  attente = false;
  fetch('/api/store/prefs', { method: 'PUT', keepalive: true, headers: { 'X-Internate': '1', 'Content-Type': 'application/json' }, body: JSON.stringify({ data: prefs }) }).catch(() => { attente = true; });
}
addEventListener('pagehide', envoyer);

/** Change un ou plusieurs réglages. */
export function regler(patch) {
  Object.assign(prefs, patch);
  garder();
  appliquer();
  attente = true;
  clearTimeout(timer);
  timer = setTimeout(envoyer, 300);
}
export function reinitialiser() { remplacer({}); regler({}); }
export const importer = (p) => { remplacer(p); regler({}); };

/** À la connexion : les réglages du compte l'emportent, sauf si ce navigateur en a de plus récents pour ce même compte. */
export async function synchroniser(user) {
  if (!user) return;
  const avant = brut?.u ?? null;
  uid = user.id;
  if (avant === uid && Date.now() - (Number(sessionStorage.getItem('internate:prefs-lu')) || 0) < 60e3) return;
  try {
    const r = await api.get('/store/prefs');
    if (r.data && (avant !== uid || r.updated > (brut?.t || 0))) { remplacer(r.data); garder(r.updated); appliquer(); } else if (avant !== uid && avant !== null) { remplacer({}); garder(); appliquer(); } else if (!r.data || (brut?.t || 0) > r.updated + 2000) regler({});
    sessionStorage.setItem('internate:prefs-lu', Date.now());
  } catch { /* hors ligne : réglages locaux */ }
}
