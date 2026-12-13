// Le défi : soixante secondes, toutes les matières, un score à battre.
import { h, fill, btn, icon, pris, melanger, bip, puces, chiffre, rendreLigne } from './socle.js';
import { DATES, FIGURES, MOTS_SVT, MOTS_NSI, MOTS_SES, MOTS_HG, MOUVEMENTS, TABLEAUX, IONS, FAUTES, REPERES, MOTS_ARTS } from '../../data/savoirs.js';
import { vocabulaire, GRAMMAIRE } from '../../data/langues.js';
import { pays } from '../../data/geo/capitales.js';
import { DROIT, MEDECINE, GESTION } from '../../data/sup.js';
import { calme } from './socle.js';

const faux = (l, bon, n = 3) => melanger([...new Set(l.filter((x) => x && x !== bon))]).slice(0, n);
const mots = (l, q) => () => { const b = pris(l); return { q: `${q}\n${b[1]}`, bon: b[0], l: [b[0], ...faux(l.filter((x) => x[2] === b[2]).map((x) => x[0]), b[0])] }; };
const JEUX = {
  Maths: ['bleu', () => { const t = Math.floor(Math.random() * 4); const a = 2 + Math.floor(Math.random() * 12); const b = 2 + Math.floor(Math.random() * 11); const [q, r] = [[`${a} × ${b}`, a * b], [`${a * b} ÷ ${a}`, b], [`${a * 7 + b} − ${b * 3}`, a * 7 + b - b * 3], [`${a}²`, a * a]][t]; return { q, bon: String(r), l: [String(r), ...faux([r + 1, r - 1, r + 10, r - 2, r + a, Math.max(0, r - 10)].map(String), String(r))] }; }],
  Histoire: ['orange', () => { const b = pris(DATES); const an = (x) => (x < 0 ? `${-x} av. J.-C.` : String(x)); return { q: b[1], bon: an(b[0]), l: [an(b[0]), ...melanger(DATES.filter((x) => x[0] !== b[0])).sort((x, y) => Math.abs(x[0] - b[0]) - Math.abs(y[0] - b[0])).slice(0, 6).sort(() => Math.random() - 0.5).map((x) => an(x[0])).filter((x, i, t) => t.indexOf(x) === i).slice(0, 3)] }; }],
  Géo: ['orange', () => { const b = pris(pays); return { q: `La capitale : ${b[0]}`, bon: b[1], l: [b[1], ...faux(pays.filter((x) => x[2] === b[2]).map((x) => x[1]), b[1])] }; }, mots(MOTS_HG, 'Quel est ce mot ?')],
  Français: ['rouge', mots(FIGURES, 'Quelle figure de style ?'), mots(MOUVEMENTS, 'Quel mouvement ?'), () => { const f = pris(FAUTES); return { q: f.q.replace('___', '……'), bon: f.bon, l: [f.bon, ...f.faux] }; }],
  Chimie: ['vert', mots(IONS, 'Quelle est la formule ?')],
  SVT: ['menthe', mots(MOTS_SVT, 'Quel est ce mot ?')],
  NSI: ['cyan', mots(MOTS_NSI, 'Quel est ce mot ?')],
  SES: ['rose', mots(MOTS_SES, 'Quelle notion ?')],
  Philo: ['violet', mots(REPERES, 'Quel repère ?')],
  Arts: ['rose', () => { const b = pris(TABLEAUX); return { q: `Qui a créé « ${b[0]} » ?`, bon: b[1], l: [b[1], ...faux(TABLEAUX.map((x) => x[1]), b[1])] }; }, mots(MOTS_ARTS, 'Quel est ce mot ?')],
  ...Object.fromEntries([['Anglais', 'anglais', 'bleu'], ['Espagnol', 'espagnol', 'orange'], ['Allemand', 'allemand', 'jaune']].map(([n, l, t]) => [n, [t, () => { const v = vocabulaire(l); const b = pris(v); return { q: b[1], bon: b[0], l: [b[0], ...faux(v.filter((x) => x[2] === b[2]).map((x) => x[0]), b[0])] }; }, () => { const g = pris(GRAMMAIRE[l]); return { q: g.q.replace('___', '……'), bon: g.bon, l: [g.bon, ...g.faux] }; }]])),
  Droit: ['ardoise', mots(DROIT, 'Quel est ce terme ?')],
  Médecine: ['rouge', mots(MEDECINE, 'Quel est ce terme ?')],
  Gestion: ['vert', mots(GESTION, 'Quel est ce terme ?')],
};
export default function defi(zone, ctx) {
  const mem = ctx.memoire('defi', { r: {}, n: 0 });
  let choisi = 'Tout';
  let iv = null;
  const tirer = () => { const k = choisi === 'Tout' ? pris(Object.keys(JEUX).slice(0, 13)) : choisi; const [t, ...g] = JEUX[k]; let q; for (let i = 0; i < 8; i++) { q = pris(g)(); if (new Set(q.l).size >= 2) break; } return { ...q, k, t, l: melanger([...new Set(q.l)]).slice(0, 4).includes(q.bon) ? melanger([...new Set(q.l)]) : melanger([...new Set(q.l)]) }; };
  function accueil() {
    clearInterval(iv);
    fill(zone, h('section', { class: 'st-defi aplat t-jaune' }, h('div', {}, h('b', { class: 'st-geant' }, '60'), h('p', { class: 'st-sous' }, 'secondes. Réponds juste et vite : chaque bonne réponse d’affilée vaut plus.')), h('div', { class: 'st-defi-cote' }, h('div', { class: 'st-chiffres' }, chiffre((mem.v.r[choisi] || 0).toLocaleString('fr-FR'), 'ton record'), chiffre(mem.v.n || 0, 'parties')), h('button', { class: 'btn plein lg', type: 'button', onclick: compte }, icon('play'), 'C’est parti'))), h('h2', { class: 'lab-h', style: 'margin-top:26px' }, 'Choisis ton défi'), puces([['Tout', 'Tout mélangé'], ...Object.keys(JEUX).map((k) => [k, k])], choisi, (v) => { choisi = v; accueil(); }, 'Matière'));
  }
  function compte() { let n = 3; const t = h('b', { class: 'st-geant' }, '3'); fill(zone, h('section', { class: 'st-defi aplat t-jaune centre' }, t)); bip(440, 0.12); iv = setInterval(() => { n -= 1; if (!t.isConnected) { clearInterval(iv); return; } if (n) { t.textContent = n; bip(440, 0.12); } else { clearInterval(iv); bip(880, 0.3); jouer(); } }, 600); }
  function jouer() {
    let score = 0; let serie = 0; let mieux = 0; let bons = 0; let total = 0;
    const rates = [];
    const fin = performance.now() + 60000;
    const jauge = h('i', {});
    const sc = h('b', { class: 'num' }, '0');
    const co = h('span', { class: 'st-combo' });
    const temps = h('b', { class: 'num', role: 'timer' }, '60');
    const boite = h('section', { class: 'st-defi jeu' });
    fill(zone, h('div', { class: 'st-tableau' }, h('div', {}, temps, h('span', {}, 's')), h('div', { class: 'jauge' }, jauge), h('div', {}, co, sc)), boite);
    let mort = false;
    const poser = () => {
      if (mort) return;
      const q = tirer();
      let fait = false;
      boite.className = `st-defi jeu aplat t-${q.t}`;
      const rep = h('div', { class: 'st-reps' }, q.l.map((r, i) => h('button', { type: 'button', 'data-i': i + 1, onclick: (e) => {
        if (fait || mort) return;
        fait = true;
        total += 1;
        const juste = r === q.bon;
        for (const b of rep.children) { b.disabled = true; if (b.dataset.r === q.bon) b.classList.add('juste'); }
        if (juste) { serie += 1; bons += 1; mieux = Math.max(mieux, serie); score += 100 * Math.min(5, 1 + Math.floor(serie / 3)); bip(520 + Math.min(serie, 12) * 60, 0.12); } else { e.currentTarget.classList.add('faux'); serie = 0; bip(160, 0.25); rates.push(q); if (!calme) { boite.classList.remove('secoue'); void boite.offsetWidth; boite.classList.add('secoue'); } }
        sc.textContent = score.toLocaleString('fr-FR');
        co.textContent = serie >= 3 ? `× ${Math.min(5, 1 + Math.floor(serie / 3))}` : '';
        setTimeout(poser, juste ? 280 : 1100);
      }, 'data-r': r }, h('span', { class: 'lettre' }, i + 1), h('span', {}, rendreLigne(r)))));
      fill(boite, h('p', { class: 'st-mat' }, q.k), h('h2', {}, rendreLigne(q.q)), rep);
    };
    const touches = (e) => { if (!boite.isConnected) { removeEventListener('keydown', touches); return; } if (/^[1-4]$/.test(e.key)) boite.querySelector(`[data-i="${e.key}"]`)?.click(); };
    addEventListener('keydown', touches);
    iv = setInterval(() => {
      const r = Math.max(0, fin - performance.now());
      temps.textContent = Math.ceil(r / 1000);
      jauge.style.width = `${r / 600}%`;
      if (!boite.isConnected) { clearInterval(iv); mort = true; return; }
      if (r <= 0) { clearInterval(iv); mort = true; removeEventListener('keydown', touches); bilan(score, bons, total, mieux, rates); }
    }, 100);
    poser();
  }
  function bilan(score, bons, total, mieux, rates) {
    const av = mem.v.r[choisi] || 0;
    const record = score > av;
    if (record) mem.v.r[choisi] = score;
    mem.v.n = (mem.v.n || 0) + 1;
    mem.ecrire();
    if (record && score) [523, 659, 784, 1047].forEach((f, i) => bip(f, 0.25, i * 0.12));
    fill(zone, h('section', { class: `st-defi aplat t-${record && score ? 'vert' : 'jaune'}` }, h('div', {}, h('p', { class: 'st-sous' }, record && score ? 'Nouveau record !' : 'Temps écoulé'), h('b', { class: 'st-geant' }, score.toLocaleString('fr-FR'))), h('div', { class: 'st-defi-cote' }, h('div', { class: 'st-chiffres' }, chiffre(`${bons}/${total}`, 'justes'), chiffre(mieux, 'd’affilée'), chiffre(Math.max(av, score).toLocaleString('fr-FR'), 'record')), h('div', { class: 'rang' }, btn('Rejouer', compte, 'reset', 'plein lg'), btn('Changer', accueil, null, 'lg')))),
      rates.length ? h('section', { class: 'section' }, h('h2', { class: 'lab-h' }, 'À revoir'), h('dl', { class: 'lab-liste' }, rates.slice(0, 12).map((q) => h('div', { class: 'lab-mot' }, h('dt', {}, rendreLigne(q.bon)), h('dd', {}, rendreLigne(q.q)), h('span', { class: 'etq' }, q.k))))) : null);
  }
  accueil();
}
