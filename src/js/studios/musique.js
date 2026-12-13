// Le studio : une boîte à rythmes, un piano, des accords. Tout se joue dans le navigateur.
import { studio, h, fill, icon, btn, puces, bloc, curseur, choix, chiffre, boucle } from './socle.js';

const NOTES = ['Do', 'Do♯', 'Ré', 'Ré♯', 'Mi', 'Fa', 'Fa♯', 'Sol', 'Sol♯', 'La', 'La♯', 'Si'];
const TOUCHES = 'qzsedftgyhujkolpm';
const PISTES = [['Grosse caisse', '#ff6b5e'], ['Caisse claire', '#ff9646'], ['Charleston', '#ffd43b'], ['Claquement', '#3ecf7f'], ['Basse', '#4cc3f7'], ['Mélodie aiguë', '#6d8dff'], ['Mélodie', '#b08cff'], ['Mélodie grave', '#ff84c0']];
const G = (...l) => l.map((x) => [...x].map((c) => (c === 'x' ? 1 : 0)));
const V = '................';
const MOD = {
  'Hip-hop': [88, G('x.....x...x.....', '....x.......x...', 'x.x.x.x.x.x.x.xx', '............x...', 'x.....x...x.....', V, '..x...x.......x.', 'x.......x.......')],
  House: [124, G('x...x...x...x...', V, '..x...x...x...x.', '....x.......x...', '..x...x...x...x.', 'x..x..x.x..x..x.', V, 'x.......x.......')],
  Rock: [112, G('x.......x.x.....', '....x.......x...', 'x.x.x.x.x.x.x.x.', V, 'x.x.x.x.x.x.x.x.', V, 'x...x...x.x.....', V)],
  'Lo-fi': [74, G('x......x..x.....', '....x.......x...', 'x.xxx.x.x.xxx.x.', V, 'x.......x.......', '......x.......x.', 'x...x...x...x...', 'x.......x.......')],
  Vide: [100, G(V, V, V, V, V, V, V, V)],
};
export default function musique(zone, ctx) {
  const mem = ctx.memoire('musique', { g: null, bpm: 88 });
  const bonne = (g) => Array.isArray(g) && g.length === 8 && g.every((l) => Array.isArray(l) && l.length === 16);
  let grille = bonne(mem.v.g) ? mem.v.g : structuredClone(MOD['Hip-hop'][1]);
  let bpm = Number.isFinite(mem.v.bpm) ? mem.v.bpm : 88;
  let son = 'triangle';
  let a = null;
  let bus = null;
  let joue = false;
  let pas = 0;
  let prochain = 0;
  const file = [];
  const garder = () => { mem.v.g = grille; mem.v.bpm = bpm; mem.ecrire(); };
  const demarrer = () => { if (!a) { a = new AudioContext(); bus = a.createDynamicsCompressor(); const v = a.createGain(); v.gain.value = 0.75; bus.connect(v).connect(a.destination); } if (a.state === 'suspended') a.resume(); };
  const freq = (n) => 261.626 * 2 ** (n / 12);
  function note(n, t = 0, d = 0.5, vol = 0.3, type = son) { demarrer(); const q = a.currentTime + t; const o = a.createOscillator(); const g = a.createGain(); o.type = type; o.frequency.value = freq(n); g.gain.setValueAtTime(0.0001, q); g.gain.linearRampToValueAtTime(vol, q + 0.012); g.gain.exponentialRampToValueAtTime(0.0008, q + d); o.connect(g).connect(bus); o.start(q); o.stop(q + d + 0.05); }
  function bruit(t, d, f, vol) { const n = Math.floor(a.sampleRate * d); const b = a.createBuffer(1, n, a.sampleRate); const x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / n); const s = a.createBufferSource(); const fl = a.createBiquadFilter(); const g = a.createGain(); s.buffer = b; fl.type = 'highpass'; fl.frequency.value = f; g.gain.value = vol; s.connect(fl).connect(g).connect(bus); s.start(a.currentTime + t); }
  function frapper(p, t) {
    if (p === 0) { const q = a.currentTime + t; const o = a.createOscillator(); const g = a.createGain(); o.frequency.setValueAtTime(150, q); o.frequency.exponentialRampToValueAtTime(42, q + 0.18); g.gain.setValueAtTime(0.95, q); g.gain.exponentialRampToValueAtTime(0.001, q + 0.34); o.connect(g).connect(bus); o.start(q); o.stop(q + 0.36); } else if (p === 1) { bruit(t, 0.18, 1200, 0.5); note(-7, t, 0.1, 0.25, 'triangle'); } else if (p === 2) bruit(t, 0.05, 7500, 0.35); else if (p === 3) { bruit(t, 0.03, 1500, 0.4); bruit(t + 0.02, 0.1, 1500, 0.45); } else if (p === 4) note([-24, -24, -21, -19][Math.floor(pas / 4)], t, 0.28, 0.45, 'sawtooth'); else note([[12, 15, 19, 17], [0, 3, 7, 5], [-12, -9, -5, -7]][p - 5][Math.floor(pas / 4)] + (pas % 2 ? 3 : 0), t, 0.4, 0.2);
  }
  const cases = PISTES.map(([n, c], p) => Array.from({ length: 16 }, (_, i) => h('button', { type: 'button', class: `st-case${Math.floor(i / 4) % 2 ? ' alt' : ''}`, style: `--q:${c}`, 'aria-label': `${n}, temps ${i + 1}`, 'aria-pressed': String(!!grille[p][i]), onclick: () => basculer(p, i) })));
  function basculer(p, i) { demarrer(); grille[p][i] = grille[p][i] ? 0 : 1; cases[p][i].setAttribute('aria-pressed', String(!!grille[p][i])); if (grille[p][i] && !joue) { const s = pas; pas = i; frapper(p, 0); pas = s; } garder(); }
  const peindre = () => cases.forEach((l, p) => l.forEach((b, i) => b.setAttribute('aria-pressed', String(!!grille[p][i]))));
  const bj = btn('Lancer', () => (joue ? arreter() : lancer()), 'play', 'plein');
  function lancer() { demarrer(); joue = true; pas = 0; prochain = a.currentTime + 0.06; file.length = 0; fill(bj, icon('square'), 'Arrêter'); horloge(); }
  function arreter() { joue = false; fill(bj, icon('play'), 'Lancer'); for (const l of cases) for (const b of l) b.classList.remove('la'); }
  function horloge() { if (!joue) return; if (!bj.isConnected) { arreter(); return; } while (prochain < a.currentTime + 0.2) { for (let p = 0; p < 8; p++) if (grille[p][pas]) frapper(p, Math.max(0, prochain - a.currentTime)); file.push([prochain, pas]); prochain += 60 / bpm / 4; pas = (pas + 1) % 16; } setTimeout(horloge, 40); }
  const ecran = h('div', { class: 'st-musique' });
  boucle(ecran, () => { if (!joue || !file.length) return; let v = null; while (file.length && file[0][0] <= a.currentTime) v = file.shift()[1]; if (v !== null) for (const l of cases) l.forEach((b, i) => b.classList.toggle('la', i === v)); });
  // le piano
  const tenues = new Set();
  const dit = h('p', { class: 'st-accord', 'aria-live': 'polite' }, 'Joue avec la souris, les doigts ou le clavier : q s d f g h j k');
  const ACC = { '0,4,7': 'majeur', '0,3,7': 'mineur', '0,3,6': 'diminué', '0,4,8': 'augmenté', '0,4,7,10': 'septième', '0,4,7,11': 'majeur septième', '0,3,7,10': 'mineur septième', '0,5,7': 'suspendu' };
  function nommer() { const l = [...new Set([...tenues].map((n) => ((n % 12) + 12) % 12))].sort((x, y) => x - y); if (!l.length) return; if (l.length < 3) { dit.textContent = l.map((n) => NOTES[n]).join(', '); return; } for (const r of l) { const k = ACC[l.map((n) => (n - r + 12) % 12).sort((x, y) => x - y).join()]; if (k) { dit.textContent = `${NOTES[r]} ${k}`; return; } } dit.textContent = l.map((n) => NOTES[n]).join(', '); }
  const touches = [];
  const noire = (n) => [1, 3, 6, 8, 10].includes(((n % 12) + 12) % 12);
  const enfoncer = (n) => { if (tenues.has(n)) return; tenues.add(n); note(n, 0, 1.4, 0.32); touches[n]?.classList.add('la'); nommer(); };
  const lacher = (n) => { tenues.delete(n); touches[n]?.classList.remove('la'); };
  for (let n = 0; n < 25; n++) { touches[n] = h('button', { type: 'button', class: noire(n) ? 'noire' : 'blanche', 'aria-label': `${NOTES[n % 12]}${n >= 12 ? ' aigu' : ''}`, onpointerdown: (e) => { e.preventDefault(); enfoncer(n); }, onpointerup: () => lacher(n), onpointerleave: () => lacher(n), onpointerenter: (e) => { if (e.buttons) enfoncer(n); }, onclick: (e) => { if (!e.detail) { enfoncer(n); setTimeout(() => lacher(n), 300); } } }, noire(n) ? '' : h('span', {}, NOTES[n % 12])); touches[n].style.setProperty('--n', [0, 1, 1, 2, 2, 3, 4, 4, 5, 5, 6, 6][n % 12] + 7 * Math.floor(n / 12)); }
  const clav = (e) => { if (!ecran.isConnected || e.target.closest('input,textarea,select,[contenteditable]') || e.ctrlKey || e.altKey || e.metaKey) return; const n = TOUCHES.indexOf(e.key.toLowerCase()); if (n < 0) return; e.preventDefault(); if (e.type === 'keydown') { if (!e.repeat) enfoncer(n); } else lacher(n); };
  addEventListener('keydown', clav);
  addEventListener('keyup', clav);
  let vue = 'rythme';
  const boite = () => h('div', { class: 'st-rythme' }, PISTES.map(([n, c], p) => h('div', { class: 'st-piste', style: `--q:${c}` }, h('span', {}, n), h('div', {}, cases[p]))));
  const piano = () => h('div', { class: 'st-pianob' }, dit, h('div', { class: 'st-piano' }, touches));
  const corps = h('div', { class: 'pile-v' });
  function accord(r, t) { for (const x of tenues) lacher(x); t.forEach((i, k) => { enfoncer(r + i); setTimeout(() => lacher(r + i), 900 + k * 10); }); }
  function rendre() {
    fill(ecran, vue === 'rythme' ? boite() : piano());
    let r = 0;
    fill(corps, vue === 'rythme' ? [h('div', { class: 'rang' }, bj), curseur('Tempo', { min: 50, max: 180, val: bpm, unite: 'à la minute' }, (v) => { bpm = v; garder(); }), bloc('Un style', puces(Object.keys(MOD).map((m) => [m, m]), '', (m) => { grille = structuredClone(MOD[m][1]); [bpm] = MOD[m]; peindre(); garder(); rendre(); }, 'Style')), h('p', { class: 'discret' }, 'Touche les cases pour construire ton rythme : il est gardé tout seul.')]
      : [bloc('Le son', choix([['triangle', 'Doux'], ['sine', 'Flûte'], ['square', 'Jeu vidéo'], ['sawtooth', 'Synthé']], son, (v) => { son = v; }, 'Son')), bloc('Écouter un accord', puces(NOTES.slice(0, 12).map((n, i) => [i, n]), 0, (v) => { r = Number(v); accord(r, [0, 4, 7]); }, 'Note'), h('div', { class: 'rang' }, [['Majeur', [0, 4, 7]], ['Mineur', [0, 3, 7]], ['Septième', [0, 4, 7, 10]], ['Diminué', [0, 3, 6]]].map(([n, t]) => btn(n, () => accord(r, t), null, 'sm')))), bloc('Écouter une gamme', h('div', { class: 'rang' }, [['Majeure', [0, 2, 4, 5, 7, 9, 11, 12]], ['Mineure', [0, 2, 3, 5, 7, 8, 10, 12]], ['Pentatonique', [0, 3, 5, 7, 10, 12]], ['Blues', [0, 3, 5, 6, 7, 10, 12]]].map(([n, t]) => btn(n, () => t.forEach((i, k) => { note(r + i, k * 0.27, 0.5); setTimeout(() => { touches[r + i]?.classList.add('la'); setTimeout(() => touches[r + i]?.classList.remove('la'), 230); }, k * 270); }), null, 'sm'))))]);
  }
  studio(zone, { scene: ecran, cls: 'nuit', barre: [choix([['rythme', 'Boîte à rythmes'], ['piano', 'Piano']], vue, (v) => { vue = v; arreter(); rendre(); }, 'Instrument')], panneau: [corps] });
  rendre();
}
