import { h, fill, saisie, champ, choix, pris, btn, carte, quiz, serie, versFiches, apprendre, ordre, chrono, parler, toast, icon, pluriel, melanger } from './kit.js';
import { copier, liste as select } from '../core/dom.js';
import { dictee as comparer } from '../logic/labo.js';
import { FIGURES, MOUVEMENTS, ANALYSE, FAUTES, DICTEES_FR, QUESTIONS_ORAL, PHILO, REPERES, SUJETS } from '../../data/savoirs.js';

// ═══ Oral du bac de français ═══
export function oralfr(zone, ctx) {
  const mem = ctx.memoire('oralfr', { textes: [] });
  const nom = saisie({ maxlength: 120, placeholder: '« Le Dormeur du val », Rimbaud', 'aria-label': 'Un texte de ton descriptif' });
  const l = h('ul', { class: 'lab-puces' });
  const jeu = h('div', {});
  const rendre = () => fill(l, mem.v.textes.map((t, i) => h('li', {}, h('span', {}, t), h('button', { class: 'ico', type: 'button', 'aria-label': `Retirer ${t}`, onclick: () => { mem.v.textes.splice(i, 1); mem.ecrire(); rendre(); } }, icon('x')))));
  const tirer = () => {
    if (!mem.v.textes.length) { toast('Ajoute d’abord les textes de ton descriptif.'); nom.focus(); return; }
    fill(jeu, h('section', { class: 'tuile aplat t-rouge lab-tirage' }, h('p', {}, 'Ton texte'), h('h2', {}, pris(mem.v.textes)), h('p', {}, h('strong', {}, 'Question de grammaire : '), pris(QUESTIONS_ORAL))), chrono([{ nom: 'Préparation', sec: 1800, aide: 'Explication du texte et question de grammaire, au brouillon.' }, { nom: 'Lecture et explication', sec: 720, aide: 'Présente l’œuvre, lis le texte à voix haute, explique-le, puis réponds à la question de grammaire.' }, { nom: 'Entretien', sec: 480, aide: 'Présente l’œuvre que tu as choisie, puis échange avec l’examinateur.' }]), carte('Le barème', h('ul', { class: 'lab-puces' }, [['Lecture à voix haute', '2 points'], ['Explication linéaire', '8 points'], ['Question de grammaire', '2 points'], ['Présentation de l’œuvre et entretien', '8 points']].map(([a, b]) => h('li', {}, h('span', {}, a), h('strong', {}, b))))));
  };
  fill(zone, h('div', { class: 'deux' }, h('div', { class: 'carte form' }, h('h2', { class: 'lab-h' }, 'Mes textes'), h('form', { class: 'rang lab-ligne', onsubmit: (e) => { e.preventDefault(); const t = nom.value.trim(); if (!t) return; if (mem.v.textes.length >= 40) { toast('Quarante textes au maximum.'); return; } mem.v.textes.push(t); mem.ecrire(); nom.value = ''; rendre(); nom.focus(); } }, nom, h('button', { class: 'btn plein' }, icon('plus'), 'Ajouter')), l, btn('Tirer un texte au sort', tirer, 'shuffle', 'lg')), h('div', { class: 'pile-v' }, jeu)));
  rendre();
  fill(jeu, carte('Comment ça marche', h('p', {}, 'Ajoute les textes de ton descriptif, puis tire au sort : tu as la question de grammaire et le minuteur de l’épreuve, 30 minutes de préparation puis 20 minutes d’oral.')));
}
export const figures = (zone, ctx) => apprendre(zone, ctx, { items: FIGURES, nom: 'Figures de style', question: 'Quelle figure de style ?' });
export const mouvements = (zone, ctx) => apprendre(zone, ctx, { items: MOUVEMENTS, nom: 'Mouvements littéraires', question: 'Quel mouvement ?' });
export const analyse = (zone, ctx) => apprendre(zone, ctx, { items: ANALYSE, nom: 'Mots du commentaire', question: 'Quel est ce mot ?' });
export const frisefr = (zone) => ordre(zone, [['Les mouvements littéraires', [['Humanisme', 'XVIe'], ['Baroque', 'fin XVIe, début XVIIe'], ['Classicisme', 'XVIIe'], ['Lumières', 'XVIIIe'], ['Romantisme', 'début XIXe'], ['Réalisme', 'milieu XIXe'], ['Naturalisme', 'fin XIXe'], ['Surréalisme', 'années 1920'], ['Absurde', 'années 1950']], 'Du plus ancien au plus récent.'], ['Les auteurs', [['Rabelais', '1532, Pantagruel'], ['Molière', '1664, Tartuffe'], ['Voltaire', '1759, Candide'], ['Hugo', '1862, Les Misérables'], ['Zola', '1885, Germinal'], ['Proust', '1913, Du côté de chez Swann'], ['Camus', '1942, L’Étranger'], ['Perec', '1965, Les Choses']], 'Par date de leur œuvre.']]);
export function fautes(zone, ctx) {
  const z = h('div', {});
  const une = (f) => ({ q: f.q.replace('___', '……'), reps: [f.bon, ...f.faux], bon: f.bon, exp: `${f.r.charAt(0).toUpperCase()}${f.r.slice(1)}.` });
  const modes = {
    quiz: () => quiz(z, () => une(pris(FAUTES))),
    controle: () => serie(z, melanger(FAUTES).slice(0, 20).map(une), { rejouer: modes.controle, fiches: (p) => versFiches(ctx.user, 'Anti-fautes', ctx.m.id, p) }),
    regles: () => fill(z, h('dl', { class: 'lab-liste' }, FAUTES.map((f) => h('div', { class: 'lab-mot' }, h('dt', {}, f.q.replace('___', f.bon)), h('dd', {}, `${f.r.charAt(0).toUpperCase()}${f.r.slice(1)}.`))))),
  };
  fill(zone, h('div', { class: 'lab-barre' }, choix([['quiz', 'M’interroger'], ['controle', 'Contrôle sur 20'], ['regles', `Les ${FAUTES.length} règles`]], 'quiz', (x) => modes[x](), 'Mode'), btn('Les règles en fiches', () => versFiches(ctx.user, 'Anti-fautes', ctx.m.id, FAUTES.map((f) => [f.q, `${f.bon} : ${f.r}`])), 'layers')), z);
  modes.quiz();
}

// ═══ Orthographe ═══
let DICO = null;
const net = (m) => m.toLowerCase().replace(/’/g, "'").replace(/œ/g, 'oe').replace(/æ/g, 'ae');
export function orthographe(zone) {
  const t = saisie({ rows: 12, lang: 'fr', spellcheck: 'true', maxlength: 30000, placeholder: 'Colle ta rédaction ici', 'aria-label': 'Ton texte' });
  const out = h('div', { 'aria-live': 'polite' });
  const connu = (m) => { const x = net(m); if (DICO.has(x) || /^(aujourd'hui|quelqu'une?|presqu'îles?|prud'hom.*|d'abord|d'accord|parce|puisqu|jusqu|lorsqu)$/.test(x) || /^\d/.test(x) || x.length < 2) return true; const s = x.replace(/^(?:[cdjlmnst]|qu|jusqu|lorsqu|puisqu|quoiqu)'/, ''); if (s !== x) return !s || s.length < 2 || DICO.has(s); return x.split(/-/).every((p) => !p || p.length < 2 || DICO.has(p) || /^(t|je|tu|il|elle|on|nous|vous|ils|elles|ce|moi|toi|lui|leur|y|en|la|le|les|là|ci)$/.test(p)); };
  const L = 'abcdefghijklmnopqrstuvwxyzàâçéèêëîïôùûü';
  const idees = (m) => { const x = net(m); const pre = /^(?:[cdjlmnst]|qu)'/.exec(x)?.[0] || ''; const w = x.slice(pre.length); const s = new Set(); const essai = (v) => { if (DICO.has(v)) s.add(pre + v); };
    for (let i = 0; i <= w.length && s.size < 40; i++) { if (i < w.length) { essai(w.slice(0, i) + w.slice(i + 1)); if (i + 1 < w.length) essai(w.slice(0, i) + w[i + 1] + w[i] + w.slice(i + 2)); } for (const c of L) { essai(w.slice(0, i) + c + w.slice(i)); if (i < w.length) essai(w.slice(0, i) + c + w.slice(i + 1)); } }
    const plat = (v) => v.normalize('NFD').replace(/\p{M}/gu, '').replace(/(.)\1/g, '$1'); return [...s].sort((a, b) => (plat(b) === plat(x)) - (plat(a) === plat(x)) || Math.abs(a.length - x.length) - Math.abs(b.length - x.length)).slice(0, 4); };
  const PIEGES = [[/\bsi\s+(?:j['’]|je|tu|il|elle|on|nous|vous|ils|elles)\s*[\p{L}]+r(?:ais|ait|ions|iez|aient)\b/giu, 'Pas de « -rais » après « si » : si j’avais, si tu pouvais.'], [/\bmalgré que\b/gi, 'Écris plutôt « bien que » ou « malgré » suivi d’un nom.'], [/\b(?:j['’]ai|tu as|il a|elle a|on a|ont|avons|avez)\s+[\p{L}]{2,}er\b/giu, 'Après « avoir », c’est le participe passé : -é, pas -er.'], [/\b(?:je|tu|il|elle) (?:vais|vas|va)\s+[\p{L}]{2,}é\b/giu, 'Après « aller », c’est l’infinitif : -er.'], [/\bau jour d['’]aujourd['’]hui\b/gi, 'Écris « aujourd’hui ».'], [/\b(\p{L}{2,})\s+\1\b/giu, 'Mot répété ?'], [/\bsa (?:fait|va|veut|sera|serait|dépend)\b/gi, '« Ça » si on peut dire « cela ».'], [/\bces? (?:un|une|le|la)\b/gi, '« C’est » ?'], [/\bquelque soit\b/gi, '« Quel que soit » ou « quelle que soit ».'], [/\bcomme même\b/gi, '« Quand même ».'], [/\s+,/g, 'Pas d’espace avant la virgule.']];
  async function verifier() {
    const v = t.value;
    if (!v.trim()) { toast('Colle d’abord ton texte.'); return; }
    if (!DICO) { fill(out, h('p', { class: 'discret' }, 'J’ouvre le dictionnaire…')); try { const r = await fetch('/moteurs/mots-fr.txt'); if (!r.ok) throw new Error(); DICO = new Set((await r.text()).split('\n')); } catch { fill(out, h('p', {}, 'Le dictionnaire n’a pas pu être ouvert.')); return; } }
    const mots = new Map();
    for (const m of v.matchAll(/[\p{L}][\p{L}’'-]*[\p{L}]|[\p{L}]/gu)) { const w = m[0]; if (connu(w)) continue; const av = v.slice(0, m.index).trimEnd(); const propre = /^\p{Lu}/u.test(w) && av && !/[.!?…:»"]$/.test(av); const c = mots.get(w) || { n: 0, propre }; c.n += 1; mots.set(w, c); }
    const pieges = PIEGES.flatMap(([re, msg]) => [...v.matchAll(re)].map((m) => [m[0].trim(), msg])).slice(0, 30);
    const nom = [...mots].filter(([, c]) => c.propre).map(([w]) => w);
    const faux = [...mots].filter(([, c]) => !c.propre).slice(0, 60);
    const remplacer = (a, b) => { t.value = t.value.replace(new RegExp(`(?<![\\p{L}])${a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}])`, 'gu'), /^\p{Lu}/u.test(a) ? b.charAt(0).toUpperCase() + b.slice(1) : b); verifier(); };
    fill(out, h('p', { class: 'lab-rendu ok' }, faux.length || pieges.length ? `${pluriel(faux.length, 'mot à vérifier', 'mots à vérifier')}, ${pluriel(pieges.length, 'piège repéré', 'pièges repérés')}.` : 'Rien trouvé. Relis quand même une fois à voix haute.'), h('ul', { class: 'lab-corrections' }, faux.map(([w, c]) => h('li', {}, h('strong', {}, w), c.n > 1 ? h('span', { class: 'etq' }, `${c.n} fois`) : null, h('div', { class: 'rang' }, idees(w).map((x) => h('button', { class: 'btn sm', type: 'button', onclick: () => remplacer(w, x) }, x)))), ), pieges.map(([a, b]) => h('li', {}, h('strong', {}, a), h('span', {}, b)))), nom.length ? h('p', { class: 'discret petit' }, `Noms propres non vérifiés : ${nom.slice(0, 20).join(', ')}`) : null);
  }
  fill(zone, h('div', { class: 'deux' }, h('div', { class: 'carte form' }, t, h('div', { class: 'rang' }, btn('Vérifier', verifier, 'check', 'plein lg'), btn('Copier', () => copier(t.value), 'copy', 'lg'))), carte('Ce qu’il faut regarder', out)));
  fill(out, h('p', { class: 'discret' }, 'Vérifie l’orthographe des mots avec un dictionnaire de 336 000 formes et repère les pièges courants. Les accords, eux, restent à relire : dans le texte, ton navigateur souligne aussi en rouge.'));
}

// ═══ Dictées ═══
export function dictee(zone, ctx, { phrases = DICTEES_FR, langue = 'fr-FR' } = {}) {
  const niv = [...new Set(phrases.map((p) => p[0]))];
  let n = niv[0];
  let p = null;
  let file = [];
  const t = saisie({ rows: 3, lang: langue.slice(0, 2), spellcheck: 'false', autocorrect: 'off', autocapitalize: 'sentences', placeholder: 'Écris ce que tu entends', 'aria-label': 'Ta dictée' });
  const out = h('div', { 'aria-live': 'polite' });
  const tirer = () => { if (!file.length) file = melanger(phrases.filter((x) => x[0] === n)); p = file.pop(); t.value = ''; fill(out); };
  const corriger = () => {
    if (!t.value.trim()) { toast('Écoute, puis écris.'); return; }
    const r = comparer(p[1], t.value);
    const f = r.filter((x) => !x[1]).length;
    fill(out, h('p', { class: 'lab-dictee', lang: langue.slice(0, 2) }, r.map(([m, ok]) => [h('span', { class: ok ? '' : 'non' }, m), ' '])), h('p', { class: 'lab-rendu ok' }, f ? `${pluriel(f, 'mot à revoir', 'mots à revoir')} sur ${r.length}.` : 'Sans faute, bravo !'), p[2] ? h('p', { class: 'discret' }, p[2]) : null, btn('Phrase suivante', () => { tirer(); parler(p[1], langue, 0.85); t.focus(); }, 'right', 'plein'));
  };
  fill(zone, h('div', { style: 'margin-bottom:16px' }, choix(niv.map((x) => [x, x]), n, (v) => { n = v; file = []; tirer(); }, 'Niveau')), h('div', { class: 'carte form lab-centre' }, h('div', { class: 'rang' }, btn('Écouter', () => parler(p[1], langue, 0.85), 'son', 'plein lg'), btn('Plus lentement', () => parler(p[1], langue, 0.55), 'son', 'lg')), t, h('div', { class: 'rang' }, btn('Corriger', corriger, 'check', 'lg')), out));
  tirer();
}

// ═══ Philosophie ═══
const AUT = PHILO.flatMap(([n, ...l]) => l.map((x) => { const i = x.indexOf(' : '); return [x.slice(0, i), x.slice(i + 3).replace(/^./, (c) => c.toUpperCase()), n]; }));
export const auteurs = (zone, ctx) => apprendre(zone, ctx, { items: AUT, nom: 'Auteurs de philo', question: 'Qui défend cette thèse ?' });
export const reperes = (zone, ctx) => apprendre(zone, ctx, { items: REPERES, nom: 'Repères de philo', question: 'Quel repère ?' });
export function dissert(zone) {
  const notions = Object.keys(SUJETS);
  const n = select(notions.map((x) => [x, x]), notions[0]);
  const s = saisie({ maxlength: 200, 'aria-label': 'Le sujet' });
  const out = h('div', {});
  const tirer = () => { s.value = pris(SUJETS[n.value]); faire(); };
  function faire() {
    const l = AUT.filter((a) => a[2] === n.value);
    const q = s.value.trim() || 'Ton sujet';
    const type = /^(faut-il|doit-on|devons|doit)/i.test(q) ? ['On pourrait croire que oui : c’est nécessaire ou c’est notre devoir.', 'Mais est-ce vraiment une obligation ? Les raisons de s’en passer.', 'Il faut distinguer la contrainte, la nécessité et l’obligation morale.'] : /^(peut-on|peut-il|une? .*possible|a-t-on)/i.test(q) ? ['On en a la capacité : c’est possible en fait.', 'Mais en a-t-on le droit, et y a-t-il des limites ?', 'Distingue ce qui est possible, ce qui est permis et ce qui est souhaitable.'] : /^(qu|à quoi|pourquoi|comment)/i.test(q) ? ['Une première réponse, celle du sens commun.', 'Ce qu’elle oublie, et pourquoi elle ne suffit pas.', 'Une réponse plus précise, appuyée sur une distinction.'] : ['Oui : la thèse qui vient en premier à l’esprit, et ses meilleures raisons.', 'Non : ses limites et la thèse opposée.', 'Dépasser : redéfinir le mot clé du sujet pour sortir de l’opposition.'];
    const tx = [`Sujet : ${q}`, '', 'Introduction', '- Accroche : un exemple concret, une œuvre ou un fait d’actualité.', `- Définir les mots du sujet, surtout « ${n.value.replace(/^(L’|Le |La |Les )/, '').toLowerCase()} ».`, '- Problème : pourquoi la réponse n’est-elle pas évidente ?', '- Annonce du plan.', '', ...type.flatMap((x, i) => [`${['I', 'II', 'III'][i]}. ${x}`, `- Argument et exemple précis`, l[i] ? `- Appui : ${l[i][0]}. ${l[i][1]}` : '', i < 2 ? '- Transition : ce que cette partie ne résout pas.' : '', '']), 'Conclusion', '- Le chemin parcouru, puis une réponse nette à la question.'].filter((x, i, t) => x !== '' || t[i - 1] !== '');
    fill(out, h('div', { class: 'carte' }, h('pre', { class: 'lab-plan' }, tx.join('\n')), h('div', { class: 'rang', style: 'margin-top:14px' }, btn('Copier', () => copier(tx.join('\n')), 'copy', 'plein'), h('a', { class: 'btn', href: '/outils/plan' }, icon('outline'), 'Ouvrir le rédacteur de plan'))));
  }
  n.onchange = tirer;
  fill(zone, h('div', { class: 'carte form', style: 'margin-bottom:16px' }, h('div', { class: 'duo' }, champ('Notion', n), champ('Sujet', s, { aide: 'Écris le tien, ou tires-en un.' })), h('div', { class: 'rang' }, btn('Faire le plan', faire, 'outline', 'plein'), btn('Un sujet au hasard', () => { n.value = pris(notions); tirer(); }, 'shuffle'))), out);
  tirer();
}
