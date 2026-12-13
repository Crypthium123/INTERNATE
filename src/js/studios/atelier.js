// L'atelier de texte : coller, surligner, noter, et laisser l'outil repérer les procédés.
import { studio, h, fill, icon, btn, puces, bloc, saisie, champ, chiffre, toast, choix, pluriel } from './socle.js';
import { telecharger } from '../core/dom.js';
import { analyser, syllabes, rimes, nomRimes, METRES } from '../logic/texte-analyse.js';

const COUL = [['#ffd43b', 'Idée forte'], ['#ff9b8f', 'Figure de style'], ['#8ee6b0', 'Champ lexical'], ['#a9bcff', 'Grammaire'], ['#ffb3d6', 'Sons et rythme']];
// Des textes du domaine public.
const TEXTES = {
  'Le Dormeur du val': `C’est un trou de verdure où chante une rivière
Accrochant follement aux herbes des haillons
D’argent ; où le soleil, de la montagne fière,
Luit : c’est un petit val qui mousse de rayons.

Un soldat jeune, bouche ouverte, tête nue,
Et la nuque baignant dans le frais cresson bleu,
Dort ; il est étendu dans l’herbe, sous la nue,
Pâle dans son lit vert où la lumière pleut.

Les pieds dans les glaïeuls, il dort. Souriant comme
Sourirait un enfant malade, il fait un somme :
Nature, berce-le chaudement : il a froid.

Les parfums ne font pas frissonner sa narine ;
Il dort dans le soleil, la main sur sa poitrine
Tranquille. Il a deux trous rouges au côté droit.`,
  'Demain, dès l’aube': `Demain, dès l’aube, à l’heure où blanchit la campagne,
Je partirai. Vois-tu, je sais que tu m’attends.
J’irai par la forêt, j’irai par la montagne.
Je ne puis demeurer loin de toi plus longtemps.

Je marcherai les yeux fixés sur mes pensées,
Sans rien voir au dehors, sans entendre aucun bruit,
Seul, inconnu, le dos courbé, les mains croisées,
Triste, et le jour pour moi sera comme la nuit.

Je ne regarderai ni l’or du soir qui tombe,
Ni les voiles au loin descendant vers Harfleur,
Et quand j’arriverai, je mettrai sur ta tombe
Un bouquet de houx vert et de bruyère en fleur.`,
  'Candide, la guerre': `Rien n’était si beau, si leste, si brillant, si bien ordonné que les deux armées. Les trompettes, les fifres, les hautbois, les tambours, les canons, formaient une harmonie telle qu’il n’y en eut jamais en enfer. Les canons renversèrent d’abord à peu près six mille hommes de chaque côté ; ensuite la mousqueterie ôta du meilleur des mondes environ neuf à dix mille coquins qui en infectaient la surface. La baïonnette fut aussi la raison suffisante de la mort de quelques milliers d’hommes. Le tout pouvait bien se monter à une trentaine de mille âmes. Candide, qui tremblait comme un philosophe, se cacha du mieux qu’il put pendant cette boucherie héroïque.`,
};
const AUTEUR = { 'Le Dormeur du val': 'Rimbaud, 1870', 'Demain, dès l’aube': 'Hugo, 1856', 'Candide, la guerre': 'Voltaire, 1759' };

export default function atelier(zone, ctx) {
  const mem = ctx.memoire('atelier', { nom: 'Le Dormeur du val', t: TEXTES['Le Dormeur du val'], s: [] });
  const M = mem.v;
  if (typeof M.t !== 'string') M.t = TEXTES['Le Dormeur du val'];
  if (!Array.isArray(M.s)) M.s = [];
  let coul = 0;
  let mode = 'lire';
  let onglet = 'repere';
  let montre = null;
  const garder = () => { mem.ecrire(); };
  const page = h('div', { class: 'st-page' });
  const corps = h('div', { class: 'pile-v' });
  /** Le texte, découpé selon les surlignages et les mots à montrer. */
  function texte() {
    const bornes = new Set([0, M.t.length]);
    const l = M.s.filter((x) => x.b <= M.t.length);
    for (const x of l) { bornes.add(x.a); bornes.add(x.b); }
    const mots = [];
    if (montre?.length) { const re = new RegExp(`(?<!\\p{L})(${montre.map((m) => m.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})(?!\\p{L})`, 'giu'); for (const m of M.t.matchAll(re)) { mots.push([m.index, m.index + m[0].length]); bornes.add(m.index); bornes.add(m.index + m[0].length); } }
    const B = [...bornes].sort((a, b) => a - b);
    const out = [];
    for (let i = 0; i < B.length - 1; i++) {
      const t = M.t.slice(B[i], B[i + 1]);
      const k = l.findLast((x) => x.a <= B[i] && x.b >= B[i + 1]);
      const v = mots.some(([a, b]) => a <= B[i] && b >= B[i + 1]);
      out.push(k || v ? h('mark', { class: v ? 'vu' : '', style: k ? `background:${COUL[k.c]?.[0] || COUL[0][0]}` : '', 'data-k': k ? M.s.indexOf(k) : null, title: k?.n || null }, t) : t);
    }
    return out;
  }
  function rendre() {
    if (mode === 'ecrire') { const s = saisie({ rows: 18, class: 'saisie st-ecrire', 'aria-label': 'Le texte', maxlength: 12000, placeholder: 'Colle ton texte ici', oninput: (e) => { M.t = e.target.value; M.s = []; garder(); } }); s.value = M.t; fill(page, s); s.focus({ preventScroll: true }); } else if (mode === 'rythme') {
      const a = analyser(M.t);
      fill(page, a.vers ? a.strophes.map((st) => { const r = rimes(st); return h('div', { class: 'st-strophe' }, st.map((v, i) => { const n = syllabes(v); return h('p', {}, h('b', { class: 'st-syll' }, n), h('span', {}, v), h('i', { style: `--q:${COUL[(r[i].charCodeAt(0) - 65) % 5][0]}` }, r[i])); })); }) : h('div', { class: 'st-phrases' }, a.phrases.map((p) => { const n = p.split(/\s+/).length; return h('p', {}, h('i', { style: `width:${Math.min(100, n * 2.2)}%` }), h('b', {}, n), h('span', {}, p)); })));
    } else fill(page, h('div', { class: 'st-texte', tabindex: '0' }, texte()));
  }
  function selection() {
    const el = page.querySelector('.st-texte');
    const s = getSelection();
    if (!el || !s.rangeCount || s.isCollapsed || !el.contains(s.anchorNode) || !el.contains(s.focusNode)) return null;
    const r = s.getRangeAt(0);
    const av = document.createRange();
    av.selectNodeContents(el);
    av.setEnd(r.startContainer, r.startOffset);
    let a = av.toString().length;
    let t = r.toString();
    a += t.length - t.trimStart().length;
    t = t.trim();
    return t ? { a, b: a + t.length } : null;
  }
  function surligner() { const x = selection(); if (!x) { toast('Sélectionne d’abord un passage du texte.'); return; } M.s.push({ ...x, c: coul, n: '' }); M.s = M.s.slice(-80); getSelection().removeAllRanges(); garder(); rendre(); onglet = 'notes'; panneau(); corps.querySelector('.st-note:last-of-type input')?.focus(); }
  page.addEventListener('click', (e) => { const m = e.target.closest('mark[data-k]'); if (m && getSelection().isCollapsed) { onglet = 'notes'; panneau(); corps.querySelectorAll('.st-note input')[Number(m.dataset.k)]?.focus(); } });
  const voir = (l) => h('button', { class: 'btn sm', type: 'button', onclick: () => { montre = montre && montre.join() === l.join() ? null : l; mode = 'lire'; ch.set('lire'); rendre(); } }, icon('eye'), 'Voir');
  function panneau() {
    const a = analyser(M.t);
    const tri = choix([['repere', 'Repérer'], ['notes', `Mes notes (${M.s.length})`], ['textes', 'Textes']], onglet, (v) => { onglet = v; panneau(); }, 'Panneau');
    if (onglet === 'textes') fill(corps, tri, bloc('Des textes pour essayer', h('div', { class: 'st-liste' }, Object.keys(TEXTES).map((n) => h('button', { type: 'button', 'aria-pressed': String(M.t === TEXTES[n]), onclick: () => { M.t = TEXTES[n]; M.nom = n; M.s = []; montre = null; garder(); mode = 'lire'; ch.set('lire'); rendre(); panneau(); } }, n, h('small', { class: 'discret' }, `, ${AUTEUR[n]}`))))), bloc('Ton texte', h('p', { class: 'discret' }, 'Colle n’importe quel texte : il reste sur cet ordinateur.'), btn('Coller un texte', () => { M.t = ''; M.nom = 'Mon texte'; M.s = []; garder(); mode = 'ecrire'; ch.set('ecrire'); rendre(); panneau(); }, 'plus', 'plein')));
    else if (onglet === 'notes') fill(corps, tri, h('p', { class: 'discret' }, 'Choisis une couleur, sélectionne un passage, puis surligne.'), h('div', { class: 'st-liste coul' }, COUL.map(([c, n], i) => h('button', { type: 'button', 'aria-pressed': String(i === coul), onclick: () => { coul = i; panneau(); } }, h('i', { style: `background:${c}` }), n))), btn('Surligner la sélection', surligner, 'hl', 'plein'),
      M.s.map((x, i) => h('div', { class: 'st-note', style: `--q:${COUL[x.c]?.[0]}` }, h('q', {}, M.t.slice(x.a, x.b)), saisie({ value: x.n, maxlength: 240, placeholder: 'Ce que ça montre', 'aria-label': `Note ${i + 1}`, oninput: (e) => { x.n = e.target.value; garder(); } }), h('button', { class: 'ico', type: 'button', 'aria-label': 'Retirer', onclick: () => { M.s.splice(i, 1); garder(); rendre(); panneau(); } }, icon('x')))),
      M.s.length ? btn('Exporter mes notes', () => telecharger('mes-notes.txt', `${M.nom || 'Mon texte'}\n\n${COUL.map(([, n], c) => { const l = M.s.filter((x) => x.c === c); return l.length ? `${n.toUpperCase()}\n${l.map((x) => `« ${M.t.slice(x.a, x.b).replace(/\n/g, ' / ')} »${x.n ? ` : ${x.n}` : ''}`).join('\n')}\n` : ''; }).filter(Boolean).join('\n')}`), 'download') : null);
    else {
      const metres = a.vers ? a.strophes.flat().map(syllabes) : [];
      const domine = metres.length ? [...metres.reduce((m, x) => m.set(x, (m.get(x) || 0) + 1), new Map())].sort((x, y) => y[1] - x[1])[0] : null;
      fill(corps, tri, h('div', { class: 'st-chiffres' }, chiffre(a.mots, 'mots'), a.vers ? chiffre(a.strophes.flat().length, 'vers') : chiffre(a.phrases.length, 'phrases'), a.vers ? chiffre(domine[0], METRES[domine[0]] || 'syllabes') : chiffre(Math.round(a.moyenne), 'mots par phrase')),
        a.vers ? bloc('La forme', h('p', {}, `${pluriel(a.strophes.length, 'strophe')} : ${a.strophes.map((x) => ({ 2: 'distique', 3: 'tercet', 4: 'quatrain', 5: 'quintil', 6: 'sizain', 8: 'huitain', 10: 'dizain' }[x.length] || `${x.length} vers`)).join(', ')}.${a.strophes.map((x) => x.length).join() === '4,4,3,3' ? ' Deux quatrains et deux tercets : c’est un sonnet.' : ''}`), ...[...new Set(a.strophes.map((x) => nomRimes(rimes(x))).filter(Boolean))].map((x) => h('p', {}, `Des rimes ${x}.`))) : null,
        a.champs.length ? bloc('Champs lexicaux', a.champs.slice(0, 5).map(([n, l]) => h('div', { class: 'st-trouve' }, h('div', {}, h('b', {}, `${n[0].toUpperCase()}${n.slice(1)}`), h('p', {}, l.join(', '))), voir(l)))) : null,
        a.anaphores.length ? bloc('Anaphores', a.anaphores.slice(0, 4).map(([t, n]) => h('div', { class: 'st-trouve' }, h('div', {}, h('b', {}, `« ${t} »`), h('p', {}, `${n} fois en début de ${a.vers ? 'vers' : 'phrase'}`)), voir([t])))) : null,
        a.frequents.length ? bloc('Mots répétés', a.frequents.slice(0, 6).map(([t, n]) => h('div', { class: 'st-trouve' }, h('div', {}, h('b', {}, t), h('p', {}, `${n} fois`)), voir([t])))) : null,
        a.comparaisons.length ? bloc('Comparaisons possibles', a.comparaisons.map((t) => h('p', {}, `« ${t} »`))) : null, a.sons.length ? bloc('Sons qui reviennent', a.sons.map(([c, t]) => h('p', {}, h('b', {}, `en ${c} : `), `« ${t} »`))) : null,
        bloc('Qui parle ?', h('p', {}, `${pluriel(a.je, 'marque')} de la première personne, ${a.tu} de la deuxième, ${a.il} de la troisième. ${a.exclam ? `${pluriel(a.exclam, 'exclamation')}. ` : ''}${a.interro ? `${pluriel(a.interro, 'question')}.` : ''}`)), h('p', { class: 'discret petit' }, 'Le comptage est automatique : vérifie toujours avant de l’écrire dans ta copie.'));
    }
  }
  const ch = choix([['lire', 'Lire'], ['rythme', 'Rythme'], ['ecrire', 'Écrire']], mode, (v) => { const av = mode; mode = v; rendre(); if (av === 'ecrire') panneau(); }, 'Vue');
  studio(zone, { scene: page, cls: 'papier large', barre: [ch], panneau: [corps] });
  rendre();
  panneau();
}
