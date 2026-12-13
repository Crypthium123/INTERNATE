import { h, fill, saisie, champ, choix, alea, pris, melanger, btn, carte, quiz, serie, apprendre, parler, ecoute, versFiches, tableau, icon, toast } from './kit.js';
import { sansAccent } from '../core/texte.js';
import { normer } from '../logic/labo.js';
import { dictee as dict } from './lettres.js';
import { vocabulaire, VOIX, IRR, DICTEES, FAUX_AMIS, GRAMMAIRE, VERBES_ES, PERSONNES_ES, conjuguerEs, enLettres } from '../../data/langues.js';

const L = (ctx) => (VOIX[ctx.m.id] ? ctx.m.id : 'anglais');
const CLAVIER = { espagnol: ['á', 'é', 'í', 'ó', 'ú', 'ñ', 'ü'], allemand: ['ä', 'ö', 'ü', 'ß'] };

export function vocab(zone, ctx) {
  const l = L(ctx);
  const v = VOIX[l];
  const tout = vocabulaire(l);
  const themes = [...new Set(tout.map((x) => x[2]))];
  let th = themes[0];
  let mode = 'liste';
  const corps = h('div', {});
  const barre = h('div', { class: 'cats', role: 'group', 'aria-label': 'Thème' });
  function rendre() {
    const base = tout.filter((x) => x[2] === th);
    fill(barre, themes.map((t) => h('button', { type: 'button', 'aria-pressed': String(t === th), onclick: () => { th = t; rendre(); } }, t)));
    if (mode === 'liste') fill(corps, h('dl', { class: 'lab-liste' }, base.map(([a, b]) => h('div', { class: 'lab-mot lab-son' }, ecoute(a, v, 0.9), h('div', {}, h('dt', { lang: v }, a), h('dd', {}, b))))));
    else if (mode === 'choix') quiz(corps, () => { const x = pris(base); return { q: `Comment dit-on : ${x[1]} ?`, reps: [x[0], ...melanger(base.filter((y) => y[0] !== x[0])).slice(0, 3).map((y) => y[0])], bon: x[0], exp: `${x[0]} : ${x[1]}` }; });
    else if (mode === 'oreille') quiz(corps, () => { const x = pris(base); setTimeout(() => parler(x[0], v, 0.85), 250); return { q: h('div', {}, btn('Réécouter', () => parler(x[0], v, 0.7), 'son', 'lg')), reps: [x[1], ...melanger(base.filter((y) => y[1] !== x[1])).slice(0, 3).map((y) => y[1])], bon: x[1], exp: `${x[0]} : ${x[1]}` }; });
    else quiz(corps, () => { const x = pris(base); const n = (t) => normer(t).replace(/^(the|to) /, ''); return { q: `Écris : ${x[1]}`, ok: (r) => n(r) === n(x[0]), montre: x[0], clavier: CLAVIER[l] }; });
  }
  fill(zone, h('div', { class: 'lab-barre' }, choix([['liste', 'Apprendre'], ['choix', 'Choisir'], ['oreille', 'À l’oreille'], ['ecrire', 'Écrire']], mode, (x) => { mode = x; rendre(); }, 'Mode'), btn('En faire des fiches', () => versFiches(ctx.user, `${ctx.m.nom}, ${th}`, ctx.m.id, tout.filter((x) => x[2] === th).map((x) => [x[1], x[0]])), 'layers')), barre, corps);
  rendre();
}

export function irreguliers(zone, ctx) {
  const l = L(ctx);
  const { tetes, l: lst } = IRR[l];
  const v = VOIX[l];
  let mode = 'liste';
  const corps = h('div', {});
  const q = saisie({ type: 'search', placeholder: 'Chercher un verbe', 'aria-label': 'Chercher un verbe', oninput: () => rendre() });
  function rendre() {
    q.parentElement.hidden = mode !== 'liste';
    if (mode === 'liste') { const t = sansAccent(q.value); const vus = lst.filter((x) => sansAccent(x.join(' ')).includes(t)); fill(corps, vus.length ? tableau([...tetes, 'Français', 'Écouter'], vus.map((x) => [...x, ecoute(x.slice(0, 3).map((w) => w.replace('/', ', ')).join(', '), v, 0.85)])) : h('p', { class: 'discret' }, 'Aucun verbe à ce nom.')); return; }
    quiz(corps, () => { const x = pris(lst); const k = alea(1, 2); const bons = x[k].split('/'); return { q: `${x[0]} (${x[3]})\n${tetes[k]} ?`, ok: (r) => { const n = normer(r); return bons.some((b) => normer(b) === n || normer(b.replace(/^ist /, '')) === n) || n === normer(x[k].replace('/', ' ')); }, montre: x[k], exp: `${x[0]}, ${x[1]}, ${x[2]}`, clavier: CLAVIER[l] }; });
  }
  fill(zone, h('div', { class: 'lab-barre' }, choix([['liste', 'La liste'], ['test', 'Me tester']], mode, (x) => { mode = x; rendre(); }, 'Mode'), h('div', { class: 'lab-cherche' }, q), btn('En faire des fiches', () => versFiches(ctx.user, 'Verbes irréguliers', ctx.m.id, lst.map((x) => [`${x[0]} (${x[3]})`, `${x[1]}, ${x[2]}`])), 'layers')), corps);
  rendre();
}

export function verbes(zone) {
  const i = saisie({ value: 'hablar', autocomplete: 'off', spellcheck: 'false', list: 'verbes-es', oninput: () => maj() });
  const out = h('div', { 'aria-live': 'polite' });
  function maj() {
    const c = conjuguerEs(i.value);
    i.setAttribute('aria-invalid', String(!c && !!i.value.trim()));
    if (!c) { fill(out, h('p', { class: 'discret' }, 'Écris un verbe espagnol à l’infinitif, en -ar, -er ou -ir.')); return; }
    fill(out, !c.irr && !VERBES_ES.includes(c.inf) ? h('div', { class: 'alerte', style: 'margin-bottom:16px' }, icon('info'), 'Conjugué comme un verbe régulier. S’il est irrégulier, certaines formes seront fausses.') : null, h('p', { class: 'lab-rendu ok' }, `Participe : ${c.pp}. Gérondif : ${c.ger}.`), h('div', { class: 'lab-temps' }, Object.entries(c.temps).map(([t, f]) => carte(t, h('dl', { class: 'lab-conj' }, f.map((x, k) => h('div', {}, h('dt', {}, PERSONNES_ES[k]), h('dd', { lang: 'es' }, x)))), btn('Écouter', () => parler(f.join(', '), 'es-ES', 0.85), 'son', 'sm')))));
  }
  fill(zone, h('div', { class: 'carte form', style: 'margin-bottom:20px' }, champ('Le verbe', i), h('div', { class: 'cats', style: 'margin:0' }, VERBES_ES.slice(3, 20).map((x) => h('button', { type: 'button', onclick: () => { i.value = x; maj(); } }, x))), h('datalist', { id: 'verbes-es' }, VERBES_ES.map((x) => h('option', { value: x })))), out);
  maj();
}
export const dicteel = (zone, ctx) => dict(zone, ctx, { phrases: DICTEES[L(ctx)], langue: VOIX[L(ctx)] });
export function nombresl(zone, ctx) {
  const l = L(ctx);
  let max = 99;
  let mode = 'oreille';
  let z;
  const jouer = () => quiz(z, () => {
    const n = alea(0, max);
    const t = enLettres(n, l);
    if (mode === 'ecrire') return { q: `Écris en toutes lettres : ${n}`, ok: (r) => normer(r).replace(/[\s-]/g, '') === normer(t).replace(/[\s-]/g, ''), montre: t, exp: 'Les tirets et les espaces ne comptent pas.', clavier: CLAVIER[l] };
    if (mode === 'lire') return { q: `Combien fait : ${t} ?`, attendu: n, tol: 0, montre: String(n) }; setTimeout(() => parler(t, VOIX[l], 0.9), 250); return { q: h('div', { class: 'rang' }, btn('Réécouter', () => parler(t, VOIX[l], 0.9), 'son', 'lg'), btn('Lentement', () => parler(t, VOIX[l], 0.6), 'son', 'lg')), attendu: n, tol: 0, montre: String(n), exp: `${n} : ${t}` }; });
  z = h('div', {});
  fill(zone, h('div', { class: 'lab-barre' }, choix([['oreille', 'À l’oreille'], ['lire', 'Lire'], ['ecrire', 'Écrire en lettres']], mode, (v) => { mode = v; jouer(); }, 'Mode'), btn('Écouter de 0 à 20', () => parler(Array.from({ length: 21 }, (_, i) => enLettres(i, l)).join(', '), VOIX[l], 0.8), 'son')), choix([['20', 'De 0 à 20'], ['99', 'De 0 à 99'], ['999', 'De 0 à 999']], '99', (v) => { max = Number(v); jouer(); }, 'Difficulté'), z);
  jouer();
}
export function grammaire(zone, ctx) {
  const G = GRAMMAIRE[L(ctx)];
  const v = VOIX[L(ctx)];
  const z = h('div', {});
  const une = (g) => ({ q: g.q.replace('___', '……'), reps: [g.bon, ...g.faux], bon: g.bon, exp: g.r });
  const modes = {
    quiz: () => quiz(z, () => une(pris(G))),
    controle: () => serie(z, melanger(G).slice(0, 20).map(une), { rejouer: modes.controle, fiches: (p) => versFiches(ctx.user, `Grammaire, ${ctx.m.nom.toLowerCase()}`, ctx.m.id, p) }),
    regles: () => fill(z, h('dl', { class: 'lab-liste' }, G.map((g) => { const ph = g.q.replace('___', g.bon); return h('div', { class: 'lab-mot lab-son' }, ecoute(ph, v, 0.9), h('div', {}, h('dt', { lang: v }, ph), h('dd', {}, g.r))); }))),
  };
  fill(zone, h('div', { class: 'lab-barre' }, choix([['quiz', 'M’interroger'], ['controle', 'Contrôle sur 20'], ['regles', 'Toutes les règles']], 'quiz', (x) => modes[x](), 'Mode'), btn('Les règles en fiches', () => versFiches(ctx.user, `Grammaire, ${ctx.m.nom.toLowerCase()}`, ctx.m.id, G.map((g) => [g.q, `${g.bon} : ${g.r}`])), 'layers')), z);
  modes.quiz();
}
export const fauxamis = (zone, ctx) => apprendre(zone, ctx, { items: FAUX_AMIS[L(ctx)].map((x) => [x[0], x[1]]), nom: `Faux amis, ${ctx.m.nom.toLowerCase()}`, question: 'Quel mot veut dire :' });
export function derdiedas(zone, ctx) {
  const noms = vocabulaire('allemand').filter((x) => /^(der|die|das) \p{Lu}/u.test(x[0]) && !/^(les|la|le|l').*s$/.test(x[1]) && !/Großeltern|Haare|Augen|Hausaufgaben|Wahlen|Netzwerke|Schuhe/.test(x[0]));
  const R = [[/(ung|heit|keit|schaft|ion|tät|ei)$/, 'die', 'Les noms en -ung, -heit, -keit, -schaft, -ion sont féminins.'], [/(chen|lein|um|ment)$/, 'das', 'Les noms en -chen, -lein, -um, -ment sont neutres.'], [/(ling|ismus|or)$/, 'der', 'Les noms en -ling, -ismus, -or sont masculins.']];
  const z = h('div', {});
  const C = { der: 't-bleu', die: 't-rouge', das: 't-vert' };
  const jouer = (k) => {
    if (k === 'liste') { apprendre(z, ctx, { items: noms.map((x) => [x[0], x[1], x[0].split(' ')[0]]), nom: 'Der, die, das', question: 'Quel mot, avec son article ?' }); return; }
    quiz(z, () => { const x = pris(noms); const [a, ...m] = x[0].split(' '); const n = m.join(' '); const r = R.find((y) => y[0].test(n) && y[1] === a); return { q: `…… ${n}\n(${x[1]})`, reps: ['der', 'die', 'das'], bon: a, exp: `${x[0]} : ${x[1]}. ${r ? r[2] : ''}` }; });
  };
  fill(zone, h('div', { class: 'duo trio', style: 'margin-bottom:18px' }, [['der', 'Masculin', 'Les jours, les mois, les saisons. Les mots en -er, -ling, -ismus.'], ['die', 'Féminin', 'Les mots en -ung, -heit, -keit, -schaft, -ion, -tät. La plupart des mots en -e.'], ['das', 'Neutre', 'Les mots en -chen et -lein, les verbes pris comme noms (das Essen).']].map(([a, t, d]) => h('section', { class: `tuile aplat ${C[a]}` }, h('h2', {}, `${a} · ${t}`), h('p', {}, d)))), h('div', { style: 'margin-bottom:16px' }, choix([['quiz', 'M’interroger'], ['liste', 'Apprendre les mots']], 'quiz', jouer, 'Mode')), z);
  jouer('quiz');
}
/** Discussion guidée : des questions d'oral, lues à voix haute, avec un minuteur. */
export function oral(zone, ctx) {
  const l = L(ctx);
  const Q = { anglais: ['Can you introduce yourself?', 'What did you do last weekend?', 'What are your plans for the future?', 'Do you think social media are dangerous?', 'Describe your ideal holiday.', 'Should school uniforms be compulsory?', 'What can teenagers do to protect the planet?', 'Tell me about a book or a film you liked.', 'Would you like to live abroad? Why?', 'Is it important to learn languages?'], espagnol: ['¿Puedes presentarte?', '¿Qué hiciste el fin de semana pasado?', '¿Qué quieres hacer en el futuro?', '¿Crees que las redes sociales son peligrosas?', 'Describe tus vacaciones ideales.', '¿Qué pueden hacer los jóvenes para proteger el planeta?', 'Háblame de una película o de un libro que te gustó.', '¿Te gustaría vivir en el extranjero? ¿Por qué?', '¿Es importante aprender idiomas?'], allemand: ['Kannst du dich vorstellen?', 'Was hast du letztes Wochenende gemacht?', 'Was möchtest du später werden?', 'Sind soziale Netzwerke gefährlich?', 'Beschreibe deine Traumferien.', 'Was können Jugendliche für die Umwelt tun?', 'Erzähl mir von einem Film oder einem Buch.', 'Möchtest du im Ausland leben? Warum?', 'Ist es wichtig, Sprachen zu lernen?'] }[l];
  let q;
  const t = h('p', { class: 'qcm-q', lang: VOIX[l] });
  const notes = saisie({ rows: 5, placeholder: 'Tes idées en quelques mots', 'aria-label': 'Tes idées' });
  const tirer = () => { q = pris(Q.filter((x) => x !== q)); t.textContent = q; notes.value = ''; };
  const mots = vocabulaire(l).filter((x) => x[2] === 'Argumenter');
  fill(zone, h('div', { class: 'deux' }, h('div', { class: 'carte form' }, t, h('div', { class: 'rang' }, btn('Écouter', () => parler(q, VOIX[l], 0.9), 'son', 'plein lg'), btn('Autre question', tirer, 'shuffle', 'lg')), notes, btn('Entendre ma réponse', () => (notes.value.trim() ? parler(notes.value, VOIX[l], 0.95) : toast('Écris d’abord ta réponse.')), 'son')), carte('Mots pour répondre', h('dl', { class: 'lab-conj' }, mots.map((x) => h('div', {}, h('dt', { lang: VOIX[l] }, x[0]), h('dd', {}, x[1])))))));
  tirer();
}
