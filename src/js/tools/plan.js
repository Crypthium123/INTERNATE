import '../../css/outils.css';
import { h, fill, icon, saisie, fenetre, confirmer, toast, telecharger, copier, choix, liste } from '../core/dom.js';
import { outil } from '../core/shell.js';
import { ouvrir } from '../core/store.js';

const { main, user } = await outil('plan');
const store = await ouvrir('plans', user, null);
const uid = () => Math.random().toString(36).slice(2, 10);
const L = (s) => s.split('|').map((x) => ({ n: /^ */.exec(x)[0].length, t: x.trim() }));
const MODELES = {
  dialectique: ['Dissertation : thèse, antithèse, synthèse', 'Oui, certes… mais pourtant… en réalité.', L('Introduction| Accroche| Définition des termes| Problématique| Annonce du plan|Thèse| Premier argument|  Exemple| Deuxième argument|  Exemple|Antithèse| Premier argument|  Exemple| Deuxième argument|  Exemple|Synthèse| Dépassement|  Exemple|Conclusion| Réponse à la problématique| Ouverture')],
  thematique: ['Dissertation thématique', 'Trois aspects d’une même notion.', L('Introduction| Accroche| Problématique| Annonce du plan|Premier aspect| Argument|  Exemple| Argument|  Exemple|Deuxième aspect| Argument|  Exemple| Argument|  Exemple|Troisième aspect| Argument|  Exemple|Conclusion| Bilan| Ouverture')],
  commentaire: ['Commentaire de texte', 'Idée, procédé, citation, interprétation.', L('Introduction| Auteur, œuvre et contexte| Résumé du passage| Problématique| Annonce des axes|Premier axe| Idée|  Citation et procédé|  Interprétation| Idée|  Citation et procédé|  Interprétation|Deuxième axe| Idée|  Citation et procédé|  Interprétation| Idée|  Citation et procédé|  Interprétation|Conclusion| Bilan| Ouverture')],
  historique: ['Composition d’histoire-géographie', 'Contexte, enjeux, exemples datés.', L('Introduction| Contexte et cadre spatio-temporel| Définition des termes| Problématique| Annonce du plan|Première partie| Idée|  Exemple daté ou localisé| Idée|  Exemple daté ou localisé|Deuxième partie| Idée|  Exemple daté ou localisé| Idée|  Exemple daté ou localisé|Conclusion| Réponse| Ouverture')],
  expose: ['Exposé', 'Pour l’oral.', L('Introduction| Présentation du sujet| Pourquoi ce sujet|Première partie| Point clé| Point clé|Deuxième partie| Point clé| Point clé|Conclusion| Ce qu’il faut retenir|Questions')],
  oral: ['Grand oral', 'Dix minutes, une question.', L('La question| Pourquoi je l’ai choisie| Le lien avec mes spécialités|Ma réponse| Premier argument|  Exemple| Deuxième argument|  Exemple| Limite ou nuance|Conclusion| Ma réponse en une phrase|Questions probables du jury')],
};
const neuf = () => ({ id: uid(), titre: '', lignes: [{ n: 0, t: '' }] });
const data = Array.isArray(store.data?.plans) && store.data.plans.length ? store.data : { plans: [neuf()] };
let plan = data.plans[0];
let passe = [];
let futur = [];
const etat = () => JSON.stringify(plan.lignes);
let dernier = etat();
function sauver() { store.save(data); }
/** Enregistre un point d'annulation puis applique. */
function changer(fn, focus, sel) { passe.push(dernier); if (passe.length > 80) passe.shift(); futur = []; fn(); dernier = etat(); sauver(); rendre(focus, sel); }
function remonter(de, vers) { if (!de.length) return; vers.push(etat()); plan.lignes = JSON.parse(de.pop()); dernier = etat(); sauver(); rendre(); }

// ── numérotation : I, A, 1, a ──
const ROM = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
function romain(n) { return n <= 10 ? ROM[n] : `${'X'.repeat(Math.floor(n / 10))}${ROM[n % 10]}`; }
function numeros(l) {
  const c = [0, 0, 0, 0];
  return l.map(({ n, t }) => {
    if (n === 0 && /^(introduction|conclusion)\b/i.test(t)) { c.fill(0, 1); return ''; }
    c[n] += 1;
    c.fill(0, n + 1);
    const x = c[n];
    return n === 0 ? `${romain(x)}.` : n === 1 ? `${String.fromCharCode(64 + ((x - 1) % 26) + 1)}.` : n === 2 ? `${x}.` : `${String.fromCharCode(96 + ((x - 1) % 26) + 1)})`;
  });
}
const enTexte = (md) => { const num = numeros(plan.lignes); const tt = plan.titre.trim(); return `${tt ? (md ? `# ${tt}\n\n` : `${tt.toUpperCase()}\n\n`) : ''}${plan.lignes.filter((x) => x.t.trim()).length ? plan.lignes.map((x, i) => (!x.t.trim() ? null : md ? (x.n === 0 ? `\n## ${num[i]} ${x.t}`.replace('##  ', '## ') : `${'  '.repeat(x.n - 1)}- ${x.t}`) : `${x.n === 0 && i ? '\n' : ''}${'    '.repeat(x.n)}${num[i] ? `${num[i]} ` : ''}${x.t}`)).filter((x) => x !== null).join('\n') : ''}\n`; };

// ── interface ──
const sel = liste([], '', { 'aria-label': 'Plan ouvert', style: 'width:auto;max-width:min(320px,100%)', onchange: () => { plan = data.plans.find((p) => p.id === sel.value); data.plans.sort((a, b) => (b === plan) - (a === plan)); passe = []; futur = []; dernier = etat(); sauver(); tout(); } });
const titre = saisie({ maxlength: 150, placeholder: 'Sujet ou titre', 'aria-label': 'Sujet', style: 'font-family:var(--titre);font-size:1.3rem;min-height:56px', oninput: () => { plan.titre = titre.value; sauver(); majSel(); } });
const zone = h('div', { class: 'carte', style: 'margin-top:14px;padding:16px' });
const bU = h('button', { class: 'ico', type: 'button', 'aria-label': 'Annuler', title: 'Annuler', onclick: () => remonter(passe, futur) }, icon('undo'));
const bR = h('button', { class: 'ico', type: 'button', 'aria-label': 'Rétablir', title: 'Rétablir', onclick: () => remonter(futur, passe) }, icon('redo'));
function majSel() { fill(sel, data.plans.map((p) => h('option', { value: p.id }, p.titre.trim() || 'Plan sans titre'))); sel.value = plan.id; }
function tout() { majSel(); titre.value = plan.titre; rendre(); }

const bout = (i) => { let j = i + 1; while (j < plan.lignes.length && plan.lignes[j].n > plan.lignes[i].n) j++; return j; }; // fin du bloc (ligne + ses enfants)
function indenter(i, d) {
  const l = plan.lignes;
  const n = l[i].n + d;
  if (n < 0 || (d > 0 && (i === 0 || n > l[i - 1].n + 1))) return;
  const j = bout(i);
  if (d > 0 && l.slice(i, j).some((x) => x.n + 1 > 3)) return;
  changer(() => { for (let k = i; k < j; k++) l[k].n += d; }, i);
}
function deplacer(i, d) {
  const l = plan.lignes;
  const j = bout(i);
  if (d < 0) { let p = i - 1; while (p >= 0 && l[p].n > l[i].n) p--; if (p < 0 || l[p].n < l[i].n) return; changer(() => l.splice(p, 0, ...l.splice(i, j - i)), p); } else { if (j >= l.length || l[j].n < l[i].n) return; const k = bout(j); const b = k - j; changer(() => { const bloc = l.splice(i, j - i); l.splice(i + b, 0, ...bloc); }, i + b); }
}
function retirer(i) { if (plan.lignes.length === 1) { changer(() => { plan.lignes[0] = { n: 0, t: '' }; }, 0); return; } changer(() => { const [x] = plan.lignes.splice(i, 1); for (let k = i; k < plan.lignes.length && plan.lignes[k].n > x.n; k++) plan.lignes[k].n -= 1; if (plan.lignes[0]) plan.lignes[0].n = 0; }, Math.max(0, i - 1)); }
function rendre(focus, pos) {
  bU.disabled = !passe.length;
  bR.disabled = !futur.length;
  const num = numeros(plan.lignes);
  fill(zone, plan.lignes.map((x, i) => {
    const inp = h('input', { value: x.t, maxlength: 300, 'aria-label': `Niveau ${x.n + 1}, ligne ${i + 1}`, placeholder: ['Grande partie', 'Sous-partie', 'Argument ou exemple', 'Détail'][x.n], oninput: () => { x.t = inp.value; sauver(); const ns = numeros(plan.lignes); [...zone.querySelectorAll('.num-plan')].forEach((s, k) => { s.textContent = ns[k]; }); }, onchange: () => { if (etat() !== dernier) { passe.push(dernier); futur = []; dernier = etat(); bU.disabled = false; bR.disabled = true; } }, onkeydown: (e) => {
      if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); const p = inp.selectionStart; const suite = inp.value.slice(p); changer(() => { x.t = inp.value.slice(0, p); plan.lignes.splice(i + 1, 0, { n: x.n, t: suite }); }, i + 1, 0); } else if (e.key === 'Tab' && (e.shiftKey ? x.n > 0 : i > 0 && x.n <= plan.lignes[i - 1].n && x.n < 3)) { e.preventDefault(); indenter(i, e.shiftKey ? -1 : 1); } else if (e.key === 'Backspace' && inp.value === '' && plan.lignes.length > 1) { e.preventDefault(); retirer(i); } else if (e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) { e.preventDefault(); deplacer(i, e.key === 'ArrowUp' ? -1 : 1); } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { const t = zone.querySelectorAll('input')[i + (e.key === 'ArrowUp' ? -1 : 1)]; if (t) { e.preventDefault(); t.focus(); } }
    } });
    const b = (ic, label, fn, cl = '') => h('button', { class: `ico ${cl}`, type: 'button', 'aria-label': label, title: label, onclick: fn }, icon(ic));
    return h('div', { class: `plan-ligne n${x.n}`, style: `padding-left:${x.n * 26}px` }, h('span', { class: 'num-plan' }, num[i]), inp, h('span', { class: 'outils-ligne' }, b('outdent', 'Diminuer le retrait', () => indenter(i, -1)), b('indent', 'Augmenter le retrait', () => indenter(i, 1)), b('up', 'Monter', () => deplacer(i, -1)), b('down', 'Descendre', () => deplacer(i, 1)), b('trash', 'Supprimer la ligne', () => retirer(i), 'danger')));
  }), h('button', { class: 'btn nu sm', type: 'button', style: 'margin-top:8px', onclick: () => changer(() => plan.lignes.push({ n: 0, t: '' }), plan.lignes.length) }, icon('plus'), 'Ajouter une partie'));
  if (focus !== undefined) { const t = zone.querySelectorAll('input')[Math.min(focus, plan.lignes.length - 1)]; t?.focus(); t?.setSelectionRange(pos ?? t.value.length, pos ?? t.value.length); }
}
function modeles() {
  const f = fenetre('Partir d’un modèle', h('div', { class: 'pile-v', style: 'gap:8px' }, Object.values(MODELES).map(([nom, d, l]) => h('button', { class: 'outil', type: 'button', style: '--t:var(--bleu)', onclick: () => { f.fermer(); const vide = plan.lignes.every((x) => !x.t.trim()); if (!vide) { const t = plan.titre; plan = neuf(); plan.titre = t ? `${t} (2)` : ''; data.plans.unshift(plan); passe = []; futur = []; dernier = etat(); } changer(() => { plan.lignes = l.map((x) => ({ ...x })); }); tout(); toast('Modèle appliqué : remplace chaque ligne par tes idées.', 'ok'); } }, h('div', {}, h('strong', {}, nom), h('span', {}, d))))));
}
function exporter() {
  let format = 'txt';
  const pre = h('pre', { style: 'white-space:pre-wrap;font:inherit;max-height:320px;overflow-y:auto;background:var(--fond);padding:16px;border-radius:12px;margin:14px 0 0' }, enTexte(false));
  fenetre('Exporter', h('div', {}, choix([['txt', 'Texte'], ['md', 'Markdown']], 'txt', (v) => { format = v; pre.textContent = enTexte(v === 'md'); }, 'Format'), pre), { pied: [h('button', { class: 'btn', type: 'button', onclick: () => copier(enTexte(format === 'md'), 'Plan copié') }, icon('copy'), 'Copier'), h('button', { class: 'btn plein', type: 'button', onclick: () => telecharger(`${plan.titre.trim() || 'plan'}.${format}`, enTexte(format === 'md').replace(/\n/g, '\r\n')) }, icon('download'), 'Télécharger')] });
}
main.append(h('div', { class: 'rang', style: 'margin-bottom:16px' }, sel, h('button', { class: 'btn', type: 'button', onclick: () => { plan = neuf(); data.plans.unshift(plan); passe = []; futur = []; dernier = etat(); sauver(); tout(); titre.focus(); } }, icon('plus'), 'Nouveau'), h('button', { class: 'btn', type: 'button', onclick: modeles }, icon('book'), 'Modèles'), h('button', { class: 'btn', type: 'button', onclick: exporter }, icon('download'), 'Exporter'), h('div', { class: 'rang pousse', style: 'flex-wrap:nowrap;gap:4px' }, bU, bR, h('button', { class: 'ico danger', type: 'button', 'aria-label': 'Supprimer ce plan', title: 'Supprimer ce plan', onclick: async () => { if (!(await confirmer('Supprimer ce plan ?', `« ${plan.titre.trim() || 'Plan sans titre'} » sera perdu.`, { ok: 'Supprimer', danger: true }))) return; data.plans.splice(data.plans.indexOf(plan), 1); if (!data.plans.length) data.plans.push(neuf()); [plan] = data.plans; passe = []; futur = []; dernier = etat(); sauver(); tout(); } }, icon('trash')))),
  titre, zone, h('p', { class: 'discret petit', style: 'margin-top:12px' }, 'Entrée ajoute une ligne, Tab la décale, Alt et les flèches la déplacent avec ses sous-parties.'));
tout();
