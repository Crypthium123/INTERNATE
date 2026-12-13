// Les briques communes aux outils de matière : quiz, listes à apprendre, formules, schémas, courbes, voix.
import { h, fill, icon, saisie, champ, toast, pluriel, choix } from '../core/dom.js';
import { ouvrir } from '../core/store.js';
import { rendreLigne } from '../core/md.js';
import { calculer } from '../logic/calcul.js';
import { sansAccent } from '../core/texte.js';
import { resoudre, nb } from '../logic/labo.js';

export { h, fill, icon, saisie, champ, toast, pluriel, choix, rendreLigne, nb };
export const alea = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
export const pris = (l) => l[Math.floor(Math.random() * l.length)];
export const melanger = (l) => { const t = [...l]; for (let i = t.length - 1; i > 0; i--) { const j = alea(0, i); [t[i], t[j]] = [t[j], t[i]]; } return t; };
export const btn = (texte, fn, ic, cls = '') => h('button', { class: `btn ${cls}`, type: 'button', onclick: fn }, ic ? icon(ic) : null, texte);
export const carte = (titre, ...c) => h('section', { class: 'carte' }, titre ? h('h2', { class: 'lab-h' }, titre) : null, c);
export const lire = (s) => { const t = String(s).trim(); if (!t) return null; try { const v = calculer(t); return Number.isFinite(v) ? v : null; } catch { return null; } };

/** Grand résultat coloré. */
export const resultat = (titre, valeur, detail, cls = '') => h('section', { class: `tuile aplat lab-res ${cls}` }, h('h2', {}, titre), h('p', { class: 'grand-nombre' }, valeur), detail ? h('p', {}, detail) : null);

/** Curseur étiqueté : curseur('Masse', { min, max, pas, val, unite }, fn) → élément avec .val */
export function curseur(nom, { min, max, pas = 1, val, unite = '' }, fn) {
  const out = h('output', { class: 'num' });
  const i = h('input', { type: 'range', min, max, step: pas, 'aria-label': nom });
  i.value = val;
  const maj = () => { out.textContent = `${Number(i.value).toLocaleString('fr-FR', { maximumFractionDigits: 4 })}${unite ? ` ${unite}` : ''}`; };
  i.oninput = () => { maj(); fn?.(Number(i.value)); };
  maj();
  const el = h('div', { class: 'curseur' }, h('div', {}, h('span', {}, nom), out), i);
  Object.defineProperty(el, 'val', { get: () => Number(i.value), set: (v) => { i.value = v; maj(); } });
  return el;
}

/** Canvas net sur tous les écrans, redessiné à chaque changement de taille ou de thème. */
export function toile(dessin, { hauteur = 380, label = 'Schéma' } = {}) {
  const el = h('canvas', { class: 'lab-toile', role: 'img', 'aria-label': label, style: `height:${hauteur}px` });
  const x = el.getContext('2d');
  const redessine = () => {
    const W = el.clientWidth;
    const H = el.clientHeight;
    if (!W) return;
    const d = devicePixelRatio || 1;
    if (el.width !== Math.round(W * d) || el.height !== Math.round(H * d)) { el.width = Math.round(W * d); el.height = Math.round(H * d); }
    x.setTransform(d, 0, 0, d, 0, 0);
    x.clearRect(0, 0, W, H);
    const st = getComputedStyle(el);
    const c = (n) => st.getPropertyValue(`--${n}`).trim();
    x.font = '600 13px "Figtree Variable", sans-serif';
    x.lineCap = 'round';
    x.lineJoin = 'round';
    x.textAlign = 'left';
    x.setLineDash([]);
    dessin(x, W, H, c);
  };
  new ResizeObserver(redessine).observe(el);
  addEventListener('theme', () => requestAnimationFrame(redessine));
  return { el, redessine };
}
/** Trace un trait : trait(x, couleur, épaisseur, [[x,y], …]). */
export const trait = (x, coul, ep, pts, pointille) => { x.strokeStyle = coul; x.lineWidth = ep; x.setLineDash(pointille || []); x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.stroke(); x.setLineDash([]); };
export const point = (x, coul, a, b, r = 6) => { x.fillStyle = coul; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); };
export const ecrit = (x, coul, t, a, b, al = 'left') => { x.fillStyle = coul; x.textAlign = al; x.fillText(t, a, b); };
/** Repère gradué. Renvoie les conversions { X, Y }. */
export function repere(x, W, H, c, { x0, x1, y0, y1, nx = '', ny = '', marge = 44 }) {
  const X = (v) => marge + ((v - x0) / (x1 - x0)) * (W - marge - 16);
  const Y = (v) => H - 30 - ((v - y0) / (y1 - y0)) * (H - 30 - 22);
  const pas = (a) => { const p = 10 ** Math.floor(Math.log10(a)); return [1, 2, 5, 10].map((k) => k * p).find((k) => k >= a) || 1; };
  const px = pas((x1 - x0) / Math.max(3, W / 90));
  const py = pas((y1 - y0) / Math.max(3, H / 60));
  const f = (v) => Number(v.toPrecision(8)).toLocaleString('fr-FR', { maximumFractionDigits: 6 });
  for (let v = Math.ceil(x0 / px) * px; v <= x1 + px / 1e6; v += px) { trait(x, c('trait'), 1, [[X(v), 22], [X(v), H - 30]]); ecrit(x, c('encre3'), f(v), X(v), H - 11, 'center'); }
  for (let v = Math.ceil(y0 / py) * py; v <= y1 + py / 1e6; v += py) { trait(x, c('trait'), 1, [[marge, Y(v)], [W - 16, Y(v)]]); ecrit(x, c('encre3'), f(v), marge - 7, Y(v) + 4, 'right'); }
  if (y0 <= 0 && y1 >= 0) trait(x, c('encre3'), 1.5, [[marge, Y(0)], [W - 16, Y(0)]]);
  if (x0 <= 0 && x1 >= 0) trait(x, c('encre3'), 1.5, [[X(0), 22], [X(0), H - 30]]);
  ecrit(x, c('encre2'), ny, 6, 14);
  ecrit(x, c('encre2'), nx, W - 16, H - 36, 'right');
  return { X, Y };
}

/**
 * Pose une question. g : { q, reps, bon, exp } (choix) ou { q, attendu|ok, montre, exp, unite, tol, clavier } (réponse à taper).
 * Appelle juger(juste, réponse donnée) une seule fois. muet : ne montre pas la bonne réponse (contrôle).
 */
export function poser(g, juger, { muet = false } = {}) {
  const fini = (juste, rep) => { g.juge?.(juste); juger(juste, rep); };
  let corps;
  if (g.reps) {
    const reps = melanger(g.reps);
    corps = h('div', { class: 'qcm-reps' }, reps.map((r, i) => h('button', { type: 'button', onclick: () => {
      [...corps.children].forEach((b, k) => { b.disabled = true; if (muet) { if (k === i) b.style.opacity = 1; return; } if (reps[k] === g.bon) b.classList.add('juste'); else if (k === i) b.classList.add('faux'); });
      fini(r === g.bon, r);
    } }, h('span', { class: 'lettre' }, 'ABCDEF'[i]), h('span', {}, rendreLigne(r)))));
  } else {
    const i = saisie({ class: 'saisie lab-rep', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-label': 'Ta réponse', placeholder: 'Ta réponse' });
    const b = h('button', { class: 'btn plein lg' }, 'Valider');
    corps = h('form', { class: 'lab-form', onsubmit: (e) => {
      e.preventDefault();
      if (!i.value.trim() || b.disabled) return;
      let juste;
      if (g.ok) juste = !!g.ok(i.value.trim());
      else { const v = lire(i.value); if (v === null) { toast('Écris un nombre, par exemple 3,5 ou 1/2.'); return; } juste = Math.abs(v - g.attendu) <= (g.tol ?? 1e-6 * Math.max(1, Math.abs(g.attendu))); }
      b.disabled = true;
      i.readOnly = true;
      fini(juste, i.value.trim());
    } }, i, g.unite ? h('span', { class: 'lab-unite' }, g.unite) : null, g.clavier ? h('div', { class: 'rang' }, g.clavier.map((k) => h('button', { class: 'btn sm', type: 'button', onclick: () => { i.setRangeText(k, i.selectionStart, i.selectionEnd, 'end'); i.focus(); } }, k))) : null, b);
    requestAnimationFrame(() => { if (matchMedia('(hover: hover)').matches) i.focus({ preventScroll: true }); });
  }
  return corps;
}
const titreQ = (g) => h('h2', { class: 'qcm-q' }, g.q instanceof Node ? g.q : rendreLigne(g.q));
export const solution = (g) => (g.reps ? g.bon : g.montre ?? `${nb(g.attendu)}${g.unite ? ` ${g.unite}` : ''}`);

/** Quiz sans fin. Une question ratée revient un peu plus tard. */
export function quiz(zone, gen) {
  let bons = 0;
  let total = 0;
  let serie = 0;
  let max = 0;
  let prec = null;
  const rates = [];
  function suivante() {
    let g;
    const retour = rates.findIndex((r) => r.quand <= total);
    if (retour >= 0) { g = rates.splice(retour, 1)[0].g; g.retour = true; } else {
      g = gen();
      for (let i = 0; i < 6 && prec && String(g.q) === prec; i++) g = gen();
    }
    prec = typeof g.q === 'string' ? g.q : null;
    const suite = h('div', { class: 'lab-suite', 'aria-live': 'polite' });
    const score = h('span', { class: 'etq' }, total ? `${bons} / ${total}` : 'À toi de jouer');
    const corps = poser(g, (juste) => {
      total += 1;
      if (juste) { bons += 1; serie += 1; max = Math.max(max, serie); } else { serie = 0; rates.push({ g, quand: total + 3 }); }
      const b = btn('Suivante', suivante, 'right', 'plein lg');
      fill(suite, h('div', { class: `alerte ${juste ? 'ok' : 'err'}` }, icon(juste ? 'check' : 'x'), h('div', {}, h('strong', {}, juste ? pris(['Juste !', 'Exact !', 'Bravo !', 'Parfait !']) : 'Pas tout à fait.'), g.exp || !juste ? h('p', {}, rendreLigne([!juste && !g.reps ? `Réponse : ${solution(g)}` : '', g.exp || ''].filter(Boolean).join('\n'))) : null)), b);
      score.textContent = `${bons} / ${total}`;
      b.focus({ preventScroll: true });
    });
    fill(zone, h('div', { class: 'lab-quiz' }, h('div', { class: 'rang' }, score, g.retour ? h('span', { class: 'etq rouge' }, 'Deuxième chance') : null, serie >= 3 ? h('span', { class: 'etq jaune' }, `${serie} d’affilée`) : null, max >= 5 && serie < max ? h('span', { class: 'etq' }, `record : ${max}`) : null), titreQ(g), g.visuel || null, corps, suite));
    g.apres?.();
  }
  suivante();
  return { suivante };
}

/**
 * Une série notée sur 20. questions : liste de g. controle : pas de correction avant la fin, 40 s par question.
 * fin({ note, rates }) est appelée à la dernière question.
 */
export function serie(zone, questions, { controle = false, fin, rejouer, fiches } = {}) {
  let k = 0;
  let restant = 0;
  let minuterie = null;
  const bilan = [];
  const stop = () => { clearInterval(minuterie); minuterie = null; };
  function bilanFinal() {
    stop();
    const bons = bilan.filter((x) => x.juste).length;
    const note = Math.round((bons / questions.length) * 40) / 2;
    const rates = bilan.filter((x) => !x.juste);
    const record = fin?.({ note, rates: rates.map((x) => x.g) });
    fill(zone, h('div', { class: 'lab-bilan' }, resultat(note >= 16 ? 'Excellent !' : note >= 12 ? 'Bien joué' : note >= 10 ? 'C’est la moyenne' : 'Encore un effort', `${nb(note)} / 20`, `${bons} sur ${questions.length}${record ? ', nouveau record !' : ''}`, note >= 12 ? 't-vert' : note >= 10 ? 't-jaune' : 't-rouge'),
      h('div', { class: 'rang' }, rates.length ? btn('Refaire mes erreurs', () => serie(zone, melanger(rates.map((x) => x.g)), { fin: null, rejouer, fiches }), 'refresh', 'plein lg') : null, btn('Nouvelle série', rejouer, 'shuffle', rates.length ? 'lg' : 'plein lg'), rates.length && fiches ? btn('Mes erreurs en fiches', () => fiches(rates.map((x) => [typeof x.g.q === 'string' ? x.g.q : 'Question', solution(x.g)])), 'layers', 'lg') : null),
      rates.length ? carte('À revoir', h('ol', { class: 'lab-revoir' }, rates.map((x) => h('li', {}, h('strong', {}, x.g.q instanceof Node ? 'Question à l’oral' : rendreLigne(x.g.q)), h('span', { class: 'non' }, 'Toi : ', x.rep ? rendreLigne(x.rep) : 'pas de réponse'), h('span', { class: 'oui' }, 'Réponse : ', rendreLigne(solution(x.g))), x.g.exp ? h('p', { class: 'discret' }, rendreLigne(x.g.exp)) : null)))) : null));
  }
  function suivante() {
    stop();
    if (k >= questions.length) { bilanFinal(); return; }
    const g = questions[k];
    k += 1;
    const suite = h('div', { class: 'lab-suite', 'aria-live': 'polite' });
    const temps = h('span', { class: 'etq' });
    let fait = false;
    const repondu = (juste, rep) => {
      if (fait) return;
      fait = true;
      stop();
      bilan.push({ g, juste, rep });
      if (controle) { setTimeout(suivante, 250); return; }
      const b = btn(k < questions.length ? 'Suivante' : 'Ma note', suivante, 'right', 'plein lg');
      fill(suite, h('div', { class: `alerte ${juste ? 'ok' : 'err'}` }, icon(juste ? 'check' : 'x'), h('div', {}, h('strong', {}, juste ? 'Juste !' : 'Pas tout à fait.'), h('p', {}, rendreLigne([!juste && !g.reps ? `Réponse : ${solution(g)}` : '', g.exp || ''].filter(Boolean).join('\n'))))), b);
      b.focus({ preventScroll: true });
    };
    const corps = poser(g, repondu, { muet: controle });
    fill(zone, h('div', { class: 'lab-quiz' }, h('div', { class: 'jauge lab-avance' }, h('i', { style: `width:${((k - 1) / questions.length) * 100}%` })), h('div', { class: 'rang' }, h('span', { class: 'etq' }, `Question ${k} sur ${questions.length}`), controle ? temps : null), titreQ(g), g.visuel || null, corps, suite));
    if (controle) {
      restant = 40;
      temps.textContent = `${restant} s`;
      minuterie = setInterval(() => { if (!temps.isConnected) { stop(); return; } restant -= 1; temps.textContent = `${restant} s`; temps.classList.toggle('rouge', restant <= 10); if (restant <= 0) { for (const b of corps.querySelectorAll('button, input')) b.disabled = true; repondu(false, ''); } }, 1000);
    }
  }
  suivante();
}

/** Ajoute un paquet à « Fiches ». */
export async function versFiches(user, nom, matiere, paires) {
  const s = await ouvrir('fiches', user, { paquets: [] });
  const d = Array.isArray(s.data?.paquets) ? s.data : { paquets: [] };
  const uid = () => Math.random().toString(36).slice(2, 10);
  d.paquets.unshift({ id: uid(), nom: nom.slice(0, 60), matiere, cartes: paires.slice(0, 200).map(([q, r]) => ({ id: uid(), q, r, boite: 0, due: 0 })) });
  s.save(d);
  toast(`${pluriel(Math.min(200, paires.length), 'fiche ajoutée', 'fiches ajoutées')}.`, 'ok', { label: 'Réviser', fn: () => { location.href = '/outils/fiches?reviser'; } });
}

const simple = (t) => sansAccent(String(t).toLowerCase()).replace(/\(.*?\)/g, '').trim().replace(/^(l['’]|la |le |les |un |une |the |to |el |los |las |der |die |das )/, '').replace(/[^\p{L}\p{N}+−]/gu, '');

/**
 * Une liste à apprendre : liste, cartes, quiz, associer, écrire, contrôle. Ce qu'on sait est retenu.
 * items : [terme, définition, catégorie?]
 */
export function apprendre(zone, ctx, { items, nom, question = 'Qu’est-ce que c’est ?', filtres = true }) {
  const cats = filtres ? [...new Set(items.map((i) => i[2]).filter(Boolean))] : [];
  const mem = ctx.memoire(`su-${nom}`, { su: {}, record: 0, vite: 0 });
  const niv = (i) => mem.v.su[i[0]] || 0;
  const noter = (i, juste) => { const n = juste ? Math.min(3, niv(i) + 1) : 0; if (n) mem.v.su[i[0]] = n; else delete mem.v.su[i[0]]; mem.ecrire(); avance(); };
  let cat = '';
  let mode = 'liste';
  let sens = 'def';
  const ecrits = items.filter((i) => !i[0].includes('$') && i[0].length <= 30 && simple(i[0]));
  const cherche = saisie({ type: 'search', placeholder: 'Chercher', 'aria-label': 'Chercher dans la liste', oninput: () => rendre() });
  const corps = h('div', {});
  const base = () => (cat ? items.filter((i) => i[2] === cat) : items);
  const vus = () => { const q = sansAccent(cherche.value); return base().filter((i) => !q || sansAccent(i.join(' ')).includes(q)); };
  const barre = h('div', { class: 'cats', role: 'group', 'aria-label': 'Catégorie' });
  const jauge = h('i', {});
  const dit = h('span', {});
  const suivi = h('div', { class: 'lab-suivi' }, dit, h('div', { class: 'jauge' }, jauge));
  const avance = () => { const l = base(); const n = l.filter((i) => niv(i) >= 2).length; dit.textContent = `${n} sur ${l.length} ${n > 1 ? 'sus' : 'su'}`; jauge.style.width = `${(n / l.length) * 100}%`; };
  // Les moins sus sortent plus souvent.
  const tirer = (l) => { const p = l.map((i) => 1 / (1 + niv(i))); let x = Math.random() * p.reduce((a, b) => a + b, 0); return l[p.findIndex((v) => (x -= v) <= 0)] || l[0]; };
  const choisir = (b, dir = sens) => {
    const [cle, montre] = dir === 'terme' ? [1, 0] : [0, 1];
    const pareils = melanger(items.filter((i) => i[0] !== b[0] && i[1] !== b[1])).sort((x, y) => (y[2] === b[2]) - (x[2] === b[2]));
    const faux = [...new Set(pareils.map((i) => i[cle]))].slice(0, 3);
    return { q: dir === 'terme' ? `À quoi correspond :\n${b[montre]}` : `${question}\n${b[montre]}`, reps: [b[cle], ...faux], bon: b[cle], exp: `${b[0]} : ${b[1]}`, juge: (j) => noter(b, j) };
  };
  const ecrire = (b) => ({ q: `${question}\n${b[1]}`, ok: (r) => simple(r) === simple(b[0]), montre: b[0], exp: `${b[0]} : ${b[1]}`, juge: (j) => noter(b, j) });

  function cartes() {
    const file = melanger(base()).sort((x, y) => niv(x) - niv(y));
    let k = 0;
    let verso = false;
    const c = h('button', { class: 'lab-carte', type: 'button', onclick: () => { verso = !verso; voir(); } });
    const bas = h('div', { class: 'rang lab-carte-bas' });
    const suite = (su) => { noter(file[k], su); if (!su) file.splice(Math.min(file.length, k + 4), 0, file[k]); k += 1; verso = false; voir(); };
    function voir() {
      if (k >= file.length) { fill(corps, resultat('Paquet terminé', `${base().filter((i) => niv(i) >= 2).length} / ${base().length}`, 'cartes sues', 't-vert'), h('div', { class: 'rang', style: 'margin-top:16px' }, btn('Recommencer', cartes, 'refresh', 'plein lg'))); return; }
      const i = file[k];
      const [devant, dos] = sens === 'terme' ? [i[0], i[1]] : [i[1], i[0]];
      c.classList.toggle('verso', verso);
      fill(c, h('span', { class: 'etq' }, verso ? 'Réponse' : i[2] || 'Question'), h('strong', {}, rendreLigne(verso ? dos : devant)), h('small', {}, verso ? rendreLigne(devant) : 'Touche pour retourner'));
      fill(bas, verso ? [btn('À revoir', () => suite(false), 'x', 'lg'), btn('Je savais', () => suite(true), 'check', 'plein lg')] : btn('Voir la réponse', () => { verso = true; voir(); }, 'eye', 'plein lg'), h('span', { class: 'discret num' }, `${k + 1} / ${file.length}`));
    }
    fill(corps, c, bas);
    voir();
  }
  function associer() {
    const l = [];
    for (const i of melanger(base()).sort((x, y) => niv(x) - niv(y))) if (l.length < 6 && !l.some((x) => x[0] === i[0] || x[1] === i[1])) l.push(i);
    let choisi = null;
    let faits = 0;
    let fautes = 0;
    const t0 = performance.now();
    const etat = h('p', { class: 'discret', 'aria-live': 'polite' }, mem.v.vite ? `Relie chaque mot à sa définition. Ton record : ${nb(mem.v.vite, 3)} s.` : 'Relie chaque mot à sa définition.');
    const jeton = (i, k) => h('button', { class: 'lab-paire', type: 'button', 'aria-pressed': 'false', onclick: (e) => {
      const b = e.currentTarget;
      if (!choisi || choisi.k === k) { choisi?.b.setAttribute('aria-pressed', 'false'); choisi = { i, k, b }; b.setAttribute('aria-pressed', 'true'); return; }
      choisi.b.setAttribute('aria-pressed', 'false');
      const deux = [b, choisi.b];
      if (choisi.i === i) { for (const x of deux) { x.disabled = true; x.classList.add('ok'); } faits += 1; noter(i, true); } else { fautes += 1; for (const x of deux) { x.classList.remove('non'); void x.offsetWidth; x.classList.add('non'); } }
      choisi = null;
      if (faits === l.length) {
        const t = (performance.now() - t0) / 1000 + fautes * 3;
        const rec = l.length === 6 && (!mem.v.vite || t < mem.v.vite);
        if (rec) { mem.v.vite = Math.round(t * 10) / 10; mem.ecrire(); }
        fill(etat, h('strong', {}, `${nb(t, 3)} secondes${fautes ? `, dont ${fautes * 3} de pénalité` : ''}${rec ? '. Nouveau record !' : '.'}`), ' ', btn('Rejouer', associer, 'refresh', 'plein'));
      }
    } }, rendreLigne(i[k]));
    fill(corps, etat, h('div', { class: 'lab-paires' }, h('div', {}, melanger(l).map((i) => jeton(i, 0))), h('div', {}, melanger(l).map((i) => jeton(i, 1)))));
  }
  function controle() {
    const l = melanger(base()).slice(0, 20);
    const go = (severe) => serie(corps, l.map((b) => (ecrits.includes(b) && Math.random() < 0.25 ? ecrire(b) : choisir(b, pris(['def', 'terme'])))), { controle: severe, rejouer: controle, fin: ({ note }) => { const rec = note > mem.v.record; if (rec) { mem.v.record = note; mem.ecrire(); } return rec; }, fiches: (p) => versFiches(ctx.user, `${nom}, erreurs`, ctx.m.id, p) });
    fill(corps, carte(`${l.length} questions, une note sur 20`, h('p', { class: 'discret', style: 'margin-bottom:16px' }, mem.v.record ? `Ta meilleure note : ${nb(mem.v.record)} sur 20.` : 'Choisis comment tu veux t’entraîner.'), h('div', { class: 'rang' }, btn('Corrigé au fur et à mesure', () => go(false), 'check', 'plein lg'), btn('Comme au contrôle', () => go(true), 'timer', 'lg'))));
  }
  function rendre() {
    fill(barre, cats.length > 1 ? [['', 'Tout'], ...cats.map((c) => [c, c])].map(([v, t]) => h('button', { type: 'button', 'aria-pressed': String(cat === v), onclick: () => { cat = v; rendre(); } }, t)) : null);
    barre.hidden = cats.length < 2;
    cherche.parentElement.hidden = mode !== 'liste';
    bSens.hidden = mode !== 'cartes' && mode !== 'quiz';
    avance();
    if (mode === 'liste') {
      const l = vus();
      fill(corps, l.length ? h('dl', { class: 'lab-liste' }, l.map((i) => h('div', { class: 'lab-mot' }, h('dt', {}, rendreLigne(i[0])), h('dd', {}, rendreLigne(i[1])), h('div', { class: 'rang lab-mot-bas' }, !cat && cats.length > 1 ? h('span', { class: 'etq' }, i[2]) : null, niv(i) ? h('span', { class: `etq ${niv(i) >= 2 ? 'ok' : 'jaune'}` }, niv(i) >= 2 ? 'Su' : 'En cours') : null)))) : h('p', { class: 'discret' }, 'Rien à ce nom.'));
    } else if (mode === 'cartes') cartes();
    else if (mode === 'associer') associer();
    else if (mode === 'controle') controle();
    else if (mode === 'ecrire') { const e = ecrits.filter((i) => !cat || i[2] === cat); if (e.length) quiz(corps, () => ecrire(tirer(e))); else fill(corps, h('p', { class: 'discret' }, 'Ces réponses sont trop longues à écrire. Choisis une autre catégorie.')); } else { const q = base(); quiz(corps, () => choisir(tirer(q))); }
  }
  const bSens = btn('Inverser', () => { sens = sens === 'def' ? 'terme' : 'def'; rendre(); }, 'refresh');
  const modes = [['liste', 'La liste'], ['cartes', 'Cartes'], ['quiz', 'M’interroger'], ['associer', 'Associer'], ecrits.length >= 8 ? ['ecrire', 'Écrire'] : null, ['controle', 'Contrôle']].filter(Boolean);
  fill(zone, h('div', { class: 'lab-barre' }, choix(modes, mode, (v) => { mode = v; cherche.value = ''; rendre(); }, 'Mode'), h('div', { class: 'lab-cherche' }, cherche), bSens, btn('En faire des fiches', () => versFiches(ctx.user, cat ? `${nom}, ${cat}` : nom, ctx.m.id, base().map((i) => [i[0], i[1]])), 'layers')), suivi, barre, corps);
  rendre();
}

/** Formules qui calculent toutes seules. liste : [nom, écriture, sortie, fn, { symbole: 'Nom (unité)' }, catégorie] */
export function formules(zone, liste) {
  const cats = [...new Set(liste.map((f) => f[5]).filter(Boolean))];
  let cat = '';
  const barre = h('div', { class: 'cats', role: 'group', 'aria-label': 'Chapitre' });
  const corps = h('div', { class: 'lab-formules' });
  const une = ([nom, ecr, y, fn, vars]) => {
    const ins = {};
    const out = h('p', { class: 'lab-rendu', 'aria-live': 'polite' }, 'Remplis tout sauf une case.');
    const calc = () => {
      const x = {};
      const vides = [];
      for (const k of Object.keys(vars)) { const t = ins[k].value.trim(); const v = lire(t); ins[k].setAttribute('aria-invalid', String(!!t && v === null)); if (t && v !== null) x[k] = v; else vides.push(k); }
      out.classList.remove('ok');
      if (vides.length !== 1) { out.textContent = vides.length ? 'Remplis tout sauf une case.' : 'Vide une case pour la calculer.'; return; }
      const r = resoudre(fn, y, x, vides[0]);
      if (r === null) { out.textContent = 'Pas de solution avec ces valeurs.'; return; }
      const u = /\((.*)\)$/.exec(vars[vides[0]])?.[1] || '';
      out.classList.add('ok');
      out.textContent = `${vides[0]} = ${nb(r)} ${u}`;
    };
    const blocs = Object.entries(vars).map(([k, v]) => { ins[k] = saisie({ inputmode: 'text', autocomplete: 'off', oninput: calc }); return champ(`${k} : ${v}`, ins[k]); });
    return h('section', { class: 'carte lab-formule' }, h('h2', { class: 'lab-h' }, nom), h('p', { class: 'lab-eq' }, ecr), h('div', { class: 'duo' }, blocs), out);
  };
  const rendre = () => { fill(barre, cats.length > 1 ? [['', 'Tout'], ...cats.map((c) => [c, c])].map(([v, t]) => h('button', { type: 'button', 'aria-pressed': String(cat === v), onclick: () => { cat = v; rendre(); } }, t)) : null); fill(corps, liste.filter((f) => !cat || f[5] === cat).map(une)); };
  fill(zone, barre, corps);
  rendre();
}

/** Remettre dans l'ordre, en touchant les étapes une à une. series : [nom, [[texte, note]…], consigne?] */
export function ordre(zone, series) {
  let n = 0;
  let tout1 = false;
  const corps = h('div', {});
  const sel = h('div', { class: 'cats', role: 'group', 'aria-label': 'Série' });
  const bascule = btn('Voir la réponse', () => { tout1 = !tout1; jouer(); }, 'eye');
  function jouer() {
    fill(bascule, icon(tout1 ? 'shuffle' : 'eye'), tout1 ? 'Jouer' : 'Voir la réponse');
    fill(sel, series.length > 1 ? series.map(([nom], i) => h('button', { type: 'button', 'aria-pressed': String(i === n), onclick: () => { n = i; jouer(); } }, nom)) : null);
    const [nom, tout, consigne] = series[n];
    if (tout1) { fill(corps, h('h2', { class: 'lab-h' }, nom), h('ol', { class: 'lab-ordre-fait' }, tout.map((e) => h('li', {}, h('strong', {}, e[0]), e[1] ? h('span', {}, e[1]) : null)))); return; }
    const t0 = performance.now();
    const garde = new Set(melanger([...tout.keys()]).slice(0, 8));
    const l = tout.filter((_, k) => garde.has(k));
    let i = 0;
    let fautes = 0;
    const fait = h('ol', { class: 'lab-ordre-fait' });
    const etat = h('p', { class: 'discret', 'aria-live': 'polite' }, consigne || 'Touche-les dans l’ordre, en commençant par le premier.');
    const reste = h('div', { class: 'lab-ordre' }, melanger(l).map((e) => h('button', { class: 'lab-jeton', type: 'button', onclick: (ev) => {
      const b = ev.currentTarget;
      if (e !== l[i]) { fautes += 1; b.classList.remove('non'); void b.offsetWidth; b.classList.add('non'); etat.textContent = 'Pas encore celui-là.'; return; }
      i += 1;
      b.remove();
      fait.append(h('li', {}, h('strong', {}, e[0]), e[1] ? h('span', {}, e[1]) : null));
      etat.textContent = i < l.length ? `${i} sur ${l.length}` : fautes ? `Terminé, avec ${pluriel(fautes, 'erreur')}.` : `Sans faute, en ${Math.round((performance.now() - t0) / 1000)} secondes !`;
      if (i === l.length) reste.replaceChildren(btn('Recommencer', jouer, 'shuffle', 'plein lg'));
    } }, e[0])));
    fill(corps, h('h2', { class: 'lab-h' }, nom), etat, reste, fait);
  }
  fill(zone, h('div', { class: 'lab-barre' }, bascule), sel, corps);
  jouer();
}

const NS = 'http://www.w3.org/2000/svg';
export const s = (tag, attrs = {}, ...enfants) => { const el = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v); el.append(...enfants.flat()); return el; };

/** Schéma à légender. dessins : [nom, { vue: 'w h', formes: () => [svg], points: [[x, y, nom, rôle]] }] */
export function legender(zone, ctx, dessins) {
  let n = 0;
  let mode = 'apprendre';
  const corps = h('div', {});
  const sel = h('div', { class: 'cats', role: 'group', 'aria-label': 'Schéma' });
  function rendre() {
    fill(sel, dessins.map(([nom], i) => h('button', { type: 'button', 'aria-pressed': String(i === n), onclick: () => { n = i; rendre(); } }, nom)));
    const [nom, d] = dessins[n];
    const [w, ht] = d.vue;
    let cible = null;
    let restants = [];
    let fautes = 0;
    const consigne = h('p', { class: 'lab-consigne', 'aria-live': 'polite' });
    const bulles = d.points.map(([x, y, t], i) => {
      const g = s('g', { class: 'lab-bulle', tabindex: '0', role: 'button', 'aria-label': mode === 'apprendre' ? t : `Repère ${i + 1}` }, s('circle', { cx: x, cy: y, r: 15 }), s('text', { x, y: y + 5, 'text-anchor': 'middle' }));
      g.lastChild.textContent = i + 1;
      const clic = () => {
        if (mode === 'apprendre') { for (const b of bulles) b.classList.toggle('actif', b === g); fill(consigne, h('strong', {}, t), ` : ${d.points[i][3]}`); return; }
        if (cible === null || g.classList.contains('ok')) return;
        if (i === cible) { g.classList.add('ok'); suivant(); } else { fautes += 1; g.classList.remove('non'); void g.getBoundingClientRect(); g.classList.add('non'); consigne.textContent = `Non, là c’est : ${t.toLowerCase()}. Où est : ${d.points[cible][2].toLowerCase()} ?`; }
      };
      g.addEventListener('click', clic);
      g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); clic(); } });
      return g;
    });
    function suivant() {
      if (!restants.length) { cible = null; fill(consigne, h('strong', {}, fautes ? `Terminé, ${pluriel(fautes, 'erreur')}.` : 'Sans faute !'), ' ', btn('Recommencer', rendre, 'reset', 'sm')); return; }
      cible = restants.pop();
      fill(consigne, 'Où est : ', h('strong', {}, d.points[cible][2].toLowerCase()), ' ?');
    }
    const svg = s('svg', { viewBox: `0 0 ${w} ${ht}`, class: 'lab-schema', role: 'group', 'aria-label': `Schéma : ${nom}` }, d.formes(), bulles);
    fill(corps, h('div', { class: 'lab-barre' }, choix([['apprendre', 'Apprendre'], ['test', 'Me tester']], mode, (v) => { mode = v; rendre(); }, 'Mode'), btn('En faire des fiches', () => versFiches(ctx.user, nom, ctx.m.id, d.points.map((p) => [p[2], p[3]])), 'layers')), h('div', { class: 'deux g' }, h('div', { class: 'lab-planche' }, svg), h('div', { class: 'pile-v' }, h('div', { class: 'carte' }, consigne), mode === 'apprendre' ? h('ol', { class: 'lab-legende' }, d.points.map((p) => h('li', {}, p[2]))) : null)));
    if (mode === 'apprendre') consigne.textContent = 'Touche un numéro pour savoir à quoi il sert.'; else { restants = melanger(d.points.map((_, i) => i)); suivant(); }
  }
  fill(zone, sel, corps);
  rendre();
}

/** Lit un texte à voix haute, avec la voix de l'appareil. */
export function parler(texte, langue = 'fr-FR', vitesse = 1) {
  if (!('speechSynthesis' in window)) { toast('Ton navigateur ne sait pas lire à voix haute.', 'err'); return; }
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(texte);
  u.lang = langue;
  u.rate = vitesse;
  const l = speechSynthesis.getVoices();
  const v = l.find((x) => x.lang.replace('_', '-') === langue) || l.find((x) => x.lang.slice(0, 2) === langue.slice(0, 2));
  if (v) u.voice = v;
  else if (l.length) toast('Cette langue n’est pas installée sur ton appareil : l’accent sera faux.');
  speechSynthesis.speak(u);
}
export const ecoute = (texte, langue, vitesse) => h('button', { class: 'ico', type: 'button', 'aria-label': `Écouter ${texte}`, onclick: () => parler(texte, langue, vitesse) }, icon('son'));

let audio;
/** Un bip. */
export function bip(f = 880, duree = 0.15, quand = 0, vol = 0.25) {
  try {
    audio ||= new AudioContext();
    if (audio.state === 'suspended') audio.resume();
    const o = audio.createOscillator();
    const g = audio.createGain();
    const t = audio.currentTime + quand;
    o.frequency.value = f;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + duree);
    o.connect(g).connect(audio.destination);
    o.start(t);
    o.stop(t + duree);
  } catch { /* pas de son */ }
}
export const horloge = (sec) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;

/** Enchaîne des phases chronométrées : [{ nom, sec, aide }]. */
export function chrono(phases, { fin = 'Terminé !' } = {}) {
  let i = 0;
  let reste = phases[0].sec;
  let t0 = 0;
  let minuterie = null;
  const el = h('section', { class: 'tuile aplat t-jaune lab-chrono' });
  const temps = h('p', { class: 'grand-nombre', role: 'timer' });
  const titre = h('h2', {});
  const aide = h('p', {});
  const jauge = h('i', {});
  const b = btn('Démarrer', () => (minuterie ? pause() : go()), 'play', 'plein lg');
  const suivante = btn('Étape suivante', () => passer(), 'skip', 'lg');
  const voir = () => { const p = phases[i]; titre.textContent = phases.length > 1 ? `${p.nom} (${i + 1}/${phases.length})` : p.nom; aide.textContent = p.aide || ''; temps.textContent = horloge(Math.max(0, Math.ceil(reste))); jauge.style.width = `${(1 - reste / p.sec) * 100}%`; fill(b, icon(minuterie ? 'pause' : 'play'), minuterie ? 'Pause' : 'Démarrer'); suivante.hidden = i >= phases.length - 1; };
  const tic = () => { const n = performance.now(); reste -= (n - t0) / 1000; t0 = n; if (!el.isConnected) { clearInterval(minuterie); return; } if (reste <= 0) { bip(660, 0.4); bip(880, 0.6, 0.45); if (i < phases.length - 1) passer(); else { reste = 0; pause(); titre.textContent = fin; } } else voir(); };
  function go() { if (reste <= 0) { i = 0; reste = phases[0].sec; } t0 = performance.now(); minuterie = setInterval(tic, 200); voir(); }
  function pause() { clearInterval(minuterie); minuterie = null; voir(); }
  function passer() { if (i >= phases.length - 1) return; i += 1; reste = phases[i].sec; t0 = performance.now(); voir(); }
  fill(el, titre, temps, aide, h('div', { class: 'jauge' }, jauge), h('div', { class: 'rang' }, b, suivante, btn('Recommencer', () => { clearInterval(minuterie); minuterie = null; i = 0; reste = phases[0].sec; voir(); }, 'reset', 'lg')));
  voir();
  return el;
}
export const tableau = (tetes, lignes) => h('div', { class: 'lab-defile' }, h('table', { class: 'lab-table' }, h('thead', {}, h('tr', {}, tetes.map((t) => h('th', { scope: 'col' }, t)))), h('tbody', {}, lignes.map((l) => h('tr', {}, l.map((c, i) => (i ? h('td', {}, c) : h('th', { scope: 'row' }, c))))))));
