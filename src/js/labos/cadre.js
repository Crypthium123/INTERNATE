// Le cadre commun à tous les outils : l'outil, le cours, l'entraînement et les notes.
import { h, fill, icon, saisie, toast, choix, rendreLigne, nb, pris, btn, quiz, serie, versFiches } from './kit.js';
import { EXERCICES } from './exercices.js';
import { lireGuides } from '../logic/guides.js';
import { videosSur } from './videos.js';
import { enregistrer, memoireCoach } from '../core/coach.js';
import { maitrise, echeance, JOUR } from '../logic/coach.js';

const TEXTES = import.meta.glob('../../data/guides/*.txt', { query: '?raw', import: 'default' });
let tout = null;
const fusion = (a, b) => (a && b ? Object.fromEntries(Object.keys(a).map((k) => [k, b[k].length ? [...b[k], ...(k === 'questions' ? a[k] : [])] : a[k]])) : a || b || null);
export async function guides() {
  tout ||= lireGuides((await Promise.all(Object.values(TEXTES).map((f) => f()))).join('\n'));
  return tout;
}

/** Ajoute les onglets autour de l'outil. zone : l'outil, déjà dans la page. voisins : les autres outils de la matière. */
export async function encadrer(zone, o, { user, m, memoire, voisins = [] }) {
  const G = await guides();
  const de = (id) => fusion(G[id], G[`${id}:${m.id}`]);
  const g = de(o.id);
  const gens = EXERCICES[o.id] || [];
  const matiere = voisins.flatMap((v) => (v.id === o.id ? [] : (de(v.id)?.questions || []).map((q) => ({ ...q, outil: v.id }))));
  const mem = memoire(`cadre-${o.id}`, { note: 0, series: 0, texte: '' });
  const questions = g?.questions || [];
  const cours = g && (g.notions.length || g.methode.length || g.exemples.length || g.pieges.length);
  const O = [['outil', 'L’outil', o.icon], cours ? ['cours', 'Le cours', 'book'] : null, gens.length || questions.length >= 3 ? ['jeu', 'M’entraîner', 'dices'] : null, ['notes', 'Mes notes', 'pen']].filter(Boolean);
  const P = { outil: zone, cours: h('div', { class: 'lab-cadre' }), jeu: h('div', { class: 'lab-cadre' }), notes: h('div', { class: 'lab-cadre' }) };
  const faits = new Set(['outil']);
  const barre = h('div', { class: 'lab-onglets', role: 'tablist', 'aria-label': o.nom }, O.map(([id, nom, ic]) => h('button', { type: 'button', role: 'tab', id: `onglet-${id}`, 'aria-controls': `panneau-${id}`, onclick: () => ouvrirOnglet(id), onkeydown: (e) => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!d) return;
    e.preventDefault();
    const l = [...barre.children];
    const b = l[(l.indexOf(e.currentTarget) + d + l.length) % l.length];
    b.focus();
    b.click();
  } }, icon(ic), h('span', {}, nom))));
  function ouvrirOnglet(id) {
    O.forEach(([x], i) => { const oui = x === id; P[x].hidden = !oui; barre.children[i].setAttribute('aria-selected', String(oui)); barre.children[i].tabIndex = oui ? 0 : -1; });
    if (!faits.has(id)) { faits.add(id); ({ cours: voirCours, jeu: voirJeu, notes: voirNotes })[id](); }
    if (id === 'outil') dispatchEvent(new Event('resize'));
  }
  const liste = (l, cls) => h('ol', { class: cls }, l.map((x) => h('li', {}, rendreLigne(x))));
  function voirCours() {
    const paires = [...g.notions.filter(([a]) => a), ...questions.map((x) => [x.q, x.bon])];
    const bloc = (cls, titre, l) => (l.length ? h('section', { class: `tuile aplat lab-c-ex ${cls}` }, h('h2', {}, titre), l.map((x) => h('p', {}, rendreLigne(x)))) : null);
    fill(P.cours,
      h('div', { class: 'lab-cours' },
        g.notions.length ? h('section', { class: 'carte lab-c-notions' }, h('h2', { class: 'lab-h' }, 'L’essentiel'), h('dl', {}, g.notions.map(([a, b]) => h('div', {}, a ? h('dt', {}, rendreLigne(a)) : null, h('dd', {}, rendreLigne(b)))))) : null,
        g.methode.length ? h('section', { class: 'carte' }, h('h2', { class: 'lab-h' }, 'La méthode'), liste(g.methode, 'lab-c-pas')) : null,
        bloc('t-jaune', 'Un exemple', g.exemples),
        bloc('t-rouge', g.pieges.length > 1 ? 'Les pièges' : 'Le piège', g.pieges)),
      h('section', { class: 'section', style: 'margin-top:22px' }, h('div', { class: 'section-tete' }, h('h2', {}, 'Les vidéos qui expliquent')), (() => { const z = h('div', {}, btn('Voir les meilleures vidéos', () => videosSur(z, `${o.nom} ${m.id === 'autre' ? '' : m.nom} cours`, { user, mat: m.id }), 'play', 'plein lg')); return z; })()),
      h('div', { class: 'rang', style: 'margin-top:20px' }, O.some(([x]) => x === 'jeu') ? btn('Je m’entraîne', () => ouvrirOnglet('jeu'), 'dices', 'plein lg') : null, paires.length ? btn('Mettre le cours en fiches', () => versFiches(user, o.nom, m.id, paires), 'layers', 'lg') : null));
  }
  function voirJeu() {
    let source = 'outil';
    const brut = () => {
      if (source === 'calcul') return pris(gens)();
      if (source === 'matiere') return pris([...questions, ...matiere]);
      return gens.length && (!questions.length || Math.random() < 0.6) ? pris(gens)() : pris(questions);
    };
    // Chaque réponse nourrit le Coach (la mémoire de ce que tu sais, outil par outil).
    const tirer = () => { const x = brut(); const outil = x.outil || o.id; return o.id === 'coach' ? x : { ...x, juge: (j) => enregistrer(user, outil, m.id, j) }; };
    const faire = (n) => { const l = []; const vus = new Set(); for (let i = 0; i < 400 && l.length < n; i++) { const x = tirer(); if (!vus.has(x.q)) { vus.add(x.q); l.push({ ...x }); } } return l; };
    const corps = h('div', {});
    const fin = ({ note }) => { mem.v.series += 1; const rec = note > mem.v.note; if (rec) mem.v.note = note; mem.ecrire(); return rec; };
    const fiches = (p) => versFiches(user, `${o.nom}, erreurs`, m.id, p);
    const go = (n, controle) => serie(corps, faire(n), { controle, fin, rejouer: menu, fiches });
    const sansFin = () => { const z = h('div', {}); fill(corps, h('div', { class: 'rang', style: 'margin-bottom:14px' }, btn('Retour', menu, 'left')), z); quiz(z, () => ({ ...tirer() })); };
    function menu() {
      const max = faire(20).length;
      const J = [
        ['Série rapide', `${Math.min(10, max)} questions corrigées au fur et à mesure.`, 'check', 't-vert', () => go(10, false)],
        ['Comme au contrôle', `${max} questions, 40 secondes chacune, la note à la fin.`, 'timer', 't-jaune', () => go(20, true)],
        ['Sans fin', 'Une question ratée revient un peu plus tard.', 'refresh', 't-bleu', sansFin],
      ];
      fill(corps, h('div', { class: 'lab-jeux' }, J.map(([t, d, ic, c, fn]) => h('button', { class: `tuile aplat lab-jeu ${c}`, type: 'button', onclick: fn }, icon(ic), h('strong', {}, t), h('span', {}, d)))), mem.v.series ? h('p', { class: 'discret', style: 'margin-top:16px' }, `Meilleure note : ${nb(mem.v.note)} sur 20, en ${mem.v.series} ${mem.v.series > 1 ? 'séries' : 'série'}.`) : null);
      // Ce que le Coach sait de cette notion.
      if (o.id !== 'coach') memoireCoach(user).then((st) => {
        const x = st.data?.outils?.[o.id];
        if (!corps.isConnected || !corps.querySelector('.lab-jeux')) return;
        const t = Date.now();
        const j = x?.n ? Math.ceil((echeance(x) - t) / JOUR) : null;
        corps.append(h('a', { class: 'lab-coach', href: '/labo?o=coach' }, icon('bulb'), h('span', {}, x?.n ? `Le Coach : maîtrise ${maitrise(x, t)} %, ${j <= 0 ? 'à revoir maintenant' : j === 1 ? 'à revoir demain' : `à revoir dans ${j} jours`}.` : 'Tes réponses ici nourrissent le Coach, qui te fera réviser au bon moment.'), h('strong', {}, 'Ma séance du jour')));
      }).catch(() => {});
    }
    const sources = [['outil', 'Cet outil'], gens.length && questions.length ? ['calcul', 'Seulement les calculs'] : null, matiere.length >= 10 ? ['matiere', `Toute la matière (${matiere.length + questions.length})`] : null].filter(Boolean);
    fill(P.jeu, sources.length > 1 ? h('div', { style: 'margin-bottom:18px' }, choix(sources, source, (v) => { source = v; menu(); }, 'Questions')) : null, corps);
    menu();
  }
  function voirNotes() {
    const t = saisie({ rows: 12, maxlength: 8000, placeholder: 'Ce que tu veux retenir, tes astuces, ce qui te bloque…', 'aria-label': `Mes notes sur ${o.nom}` });
    t.value = mem.v.texte;
    const etat = h('span', { class: 'discret', 'aria-live': 'polite' }, mem.v.texte ? 'Enregistré' : '');
    let d;
    t.oninput = () => { etat.textContent = '…'; clearTimeout(d); d = setTimeout(() => { mem.v.texte = t.value; mem.ecrire(); etat.textContent = 'Enregistré'; }, 400); };
    fill(P.notes, h('div', { class: 'carte form' }, t, h('div', { class: 'rang' }, btn('Copier', () => navigator.clipboard.writeText(t.value).then(() => toast('Copié.', 'ok')).catch(() => toast('La copie n’a pas marché.', 'err')), 'copy'), etat)));
  }
  for (const [id] of O) { P[id].id = `panneau-${id}`; P[id].setAttribute('role', 'tabpanel'); P[id].setAttribute('aria-labelledby', `onglet-${id}`); if (id !== 'outil') P[id].hidden = true; }
  zone.before(barre);
  zone.after(...O.filter(([id]) => id !== 'outil').map(([id]) => P[id]));
  ouvrirOnglet('outil');
}
