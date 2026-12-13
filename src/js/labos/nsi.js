import { h, fill, saisie, champ, choix, nb, alea, btn, carte, curseur, toile, apprendre, tableau, toast, icon, pluriel } from './kit.js';
import { verite, cesar, vigenere, reseau, etapesTri } from '../logic/labo.js';
import { MOTS_NSI } from '../../data/savoirs.js';

export const motnsi = (zone, ctx) => apprendre(zone, ctx, { items: MOTS_NSI, nom: 'Vocabulaire NSI', question: 'Quel est ce mot ?' });
const editeur = (val, label) => {
  const t = saisie({ rows: 12, class: 'saisie lab-code', spellcheck: 'false', autocapitalize: 'off', autocomplete: 'off', wrap: 'off', 'aria-label': label });
  t.value = val;
  let echap = false;
  t.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { echap = true; return; } // Échap puis Tab : sortir au clavier
    if (e.key === 'Tab' && !echap && !e.ctrlKey && !e.altKey) { e.preventDefault(); if (e.shiftKey) { const d = t.value.lastIndexOf('\n', t.selectionStart - 1) + 1; const n = /^ {1,4}/.exec(t.value.slice(d))?.[0].length; if (n) t.setRangeText('', d, d + n, 'end'); } else t.setRangeText('    ', t.selectionStart, t.selectionEnd, 'end'); t.dispatchEvent(new Event('input')); } else if (e.key === 'Enter' && !e.ctrlKey && !e.metaKey) { const av = t.value.slice(0, t.selectionStart).split('\n').at(-1); const ind = /^ */.exec(av)[0] + (/:\s*$/.test(av) ? '    ' : ''); if (ind) { e.preventDefault(); t.setRangeText(`\n${ind}`, t.selectionStart, t.selectionEnd, 'end'); t.dispatchEvent(new Event('input')); } }
    if (e.key !== 'Tab') echap = false;
  });
  return t;
};

// ═══ Python ═══
const EXOS_PY = [
  ['Pair ou impair', 'Écris une fonction est_pair(n) qui renvoie True si n est pair.', 'def est_pair(n):\n    ', ['est_pair(4) == True', 'est_pair(7) == False', 'est_pair(0) == True']],
  ['Maximum de trois', 'Écris maxi(a, b, c) qui renvoie le plus grand, sans utiliser max.', 'def maxi(a, b, c):\n    ', ['maxi(1, 2, 3) == 3', 'maxi(9, 2, 3) == 9', 'maxi(1, 8, 3) == 8', 'maxi(-1, -2, -3) == -1']],
  ['Somme d’une liste', 'Écris somme(liste) qui additionne tous les nombres, sans utiliser sum.', 'def somme(liste):\n    total = 0\n    ', ['somme([1, 2, 3]) == 6', 'somme([]) == 0', 'somme([-5, 5]) == 0']],
  ['Compter les voyelles', 'Écris voyelles(mot) qui compte les voyelles d’un mot en minuscules.', 'def voyelles(mot):\n    ', ["voyelles('bonjour') == 3", "voyelles('xyz') == 1", "voyelles('') == 0"]],
  ['Factorielle', 'Écris factorielle(n) : 1 × 2 × … × n.', 'def factorielle(n):\n    ', ['factorielle(5) == 120', 'factorielle(1) == 1', 'factorielle(0) == 1']],
  ['Palindrome', 'Écris palindrome(mot) qui renvoie True si le mot se lit dans les deux sens.', 'def palindrome(mot):\n    ', ["palindrome('kayak') == True", "palindrome('python') == False", "palindrome('') == True"]],
  ['Moyenne', 'Écris moyenne(notes). Pour une liste vide, renvoie None.', 'def moyenne(notes):\n    ', ['moyenne([10, 20]) == 15', 'moyenne([8]) == 8', 'moyenne([]) is None']],
  ['Occurrences', 'Écris occurrences(texte) qui renvoie un dictionnaire {lettre: nombre}.', 'def occurrences(texte):\n    ', ["occurrences('aab') == {'a': 2, 'b': 1}", "occurrences('') == {}"]],
  ['Fibonacci', 'Écris fibo(n) : fibo(0) = 0, fibo(1) = 1, puis chaque terme est la somme des deux précédents.', 'def fibo(n):\n    ', ['fibo(0) == 0', 'fibo(1) == 1', 'fibo(10) == 55']],
  ['Recherche dichotomique', 'Écris chercher(liste, x) qui renvoie l’indice de x dans une liste triée, ou -1.', 'def chercher(liste, x):\n    ', ['chercher([1, 3, 5, 7], 5) == 2', 'chercher([1, 3, 5, 7], 4) == -1', 'chercher([], 1) == -1', 'chercher([2], 2) == 0']],
  ['Tri par insertion', 'Écris trier(liste) qui renvoie une liste triée, sans sort ni sorted.', 'def trier(liste):\n    ', ['trier([3, 1, 2]) == [1, 2, 3]', 'trier([]) == []', 'trier([5, 5, -1]) == [-1, 5, 5]']],
  ['Classe Pile', 'Écris une classe Pile avec empiler(x), depiler() et est_vide().', 'class Pile:\n    def __init__(self):\n        self.contenu = []\n', ['Pile().est_vide() == True', '(lambda p: (p.empiler(1), p.empiler(2), p.depiler())[2])(Pile()) == 2', '(lambda p: (p.empiler(1), p.depiler(), p.est_vide())[2])(Pile()) == True']],
];
export function python(zone, ctx) {
  const mem = ctx.memoire('python', { codes: {}, faits: [] });
  let exo = -1;
  let ouvrier = null;
  let pret = false;
  let garde = 0;
  const LIBRE = 'prenom = "Camille"\nfor i in range(3):\n    print("Salut", prenom, i)\n';
  const code = editeur('', 'Ton programme Python');
  const entrees = saisie({ rows: 2, 'aria-label': 'Entrées', placeholder: 'Une ligne par input()' });
  const sortie = h('pre', { class: 'lab-sortie', 'aria-live': 'polite', tabindex: '0', 'aria-label': 'Résultat' });
  const bilan = h('div', {});
  const consigne = h('p', {});
  const b = btn('Lancer', () => lancer(), 'play', 'plein');
  const stop = btn('Arrêter', () => { couper(); sortie.append('\nArrêté.'); repos(); }, 'square');
  stop.hidden = true;
  const cle = () => (exo < 0 ? 'libre' : `e${exo}`);
  code.addEventListener('input', () => { mem.v.codes[cle()] = code.value.slice(0, 20000); mem.ecrire(); });
  code.addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); lancer(); } });
  const repos = () => { clearTimeout(garde); b.disabled = false; stop.hidden = true; };
  const couper = () => { ouvrier?.terminate(); ouvrier = null; pret = false; };
  function brancher() {
    ouvrier = new Worker('/moteurs/python.js', { type: 'module' });
    ouvrier.onerror = () => { sortie.textContent = 'Python n’a pas pu démarrer dans ce navigateur.'; couper(); repos(); };
    ouvrier.onmessage = ({ data }) => {
      if (data.t === 'pret') pret = true;
      else if (data.t === 'panne') { sortie.textContent = 'Python n’a pas pu démarrer. Recharge la page.'; couper(); repos(); } else if (data.t === 'debut') { sortie.textContent = ''; garde = setTimeout(() => { couper(); sortie.append('\nArrêté après 10 secondes : boucle infinie ?'); repos(); }, 10000); } else if (data.t === 'sortie') { sortie.append(data.m); sortie.scrollTop = sortie.scrollHeight; } else if (data.t === 'fin') {
        repos();
        if (data.m) sortie.append(data.m);
        if (data.r === false) sortie.classList.add('rate');
        else if (exo < 0 && !sortie.textContent) sortie.textContent = 'Programme terminé, rien n’a été affiché.';
        if (exo >= 0 && Array.isArray(data.r)) { const ok = data.r.every((x) => x[1]); fill(bilan, h('ul', { class: 'lab-tests' }, data.r.map(([t, v]) => h('li', { class: v ? 'ok' : 'non' }, icon(v ? 'check' : 'x'), h('code', {}, t.startsWith('(lambda') ? 'test de la classe' : t))))); if (ok && !mem.v.faits.includes(exo)) { mem.v.faits.push(exo); mem.ecrire(); menu(); } if (ok) toast('Exercice réussi !', 'ok'); }
      }
    };
  }
  function lancer() {
    if (b.disabled) return;
    b.disabled = true;
    stop.hidden = false;
    sortie.classList.remove('rate');
    sortie.textContent = pret ? '' : 'Démarrage de Python, quelques secondes la première fois…';
    fill(bilan);
    if (!ouvrier) brancher();
    ouvrier.postMessage({ code: code.value, tests: exo >= 0 ? EXOS_PY[exo][3] : [], entrees: entrees.value ? entrees.value.split('\n') : [] });
  }
  const barre = h('div', { class: 'cats', role: 'group', 'aria-label': 'Exercice' });
  const menu = () => fill(barre, [[-1, 'Libre'], ...EXOS_PY.map((e, i) => [i, e[0]])].map(([i, t]) => h('button', { type: 'button', 'aria-pressed': String(i === exo), onclick: () => { exo = i; ouvrir(); } }, mem.v.faits.includes(i) ? icon('check') : null, t)));
  function ouvrir() { menu(); code.value = mem.v.codes[cle()] ?? (exo < 0 ? LIBRE : EXOS_PY[exo][2]); consigne.textContent = exo < 0 ? 'Écris ce que tu veux. Ctrl + Entrée pour lancer.' : EXOS_PY[exo][1]; sortie.textContent = ''; sortie.classList.remove('rate'); fill(bilan); entrees.closest('.champ').hidden = exo >= 0; }
  fill(zone, barre, h('div', { class: 'deux' }, h('div', { class: 'carte form' }, consigne, code, champ('Entrées', entrees, { optionnel: true }), h('div', { class: 'rang' }, b, stop, btn('Remettre à zéro', () => { delete mem.v.codes[cle()]; mem.ecrire(); ouvrir(); }, 'reset'))), carte('Résultat', sortie, bilan)));
  ouvrir();
  brancher();
}

// ═══ SQL ═══
const SCHEMA = `CREATE TABLE eleves (id INTEGER PRIMARY KEY, prenom TEXT, classe TEXT, age INTEGER);
CREATE TABLE livres (id INTEGER PRIMARY KEY, titre TEXT, auteur TEXT, annee INTEGER);
CREATE TABLE emprunts (id INTEGER PRIMARY KEY, id_eleve INTEGER REFERENCES eleves(id), id_livre INTEGER REFERENCES livres(id), rendu INTEGER);
INSERT INTO eleves VALUES (1,'Inès','T1',17),(2,'Adam','T1',18),(3,'Lina','T2',17),(4,'Hugo','T2',17),(5,'Sarah','1G3',16),(6,'Yanis','1G3',16),(7,'Jade','T1',17);
INSERT INTO livres VALUES (1,'Germinal','Zola',1885),(2,'L''Assommoir','Zola',1877),(3,'Les Misérables','Hugo',1862),(4,'Candide','Voltaire',1759),(5,'L''Étranger','Camus',1942),(6,'La Peste','Camus',1947),(7,'Bel-Ami','Maupassant',1885);
INSERT INTO emprunts VALUES (1,1,1,1),(2,1,5,0),(3,2,3,1),(4,3,5,1),(5,3,6,0),(6,5,4,1),(7,6,5,0),(8,1,6,1);`;
const EXOS_SQL = [
  ['Tout voir', 'Affiche tous les élèves.', 'SELECT * FROM eleves'],
  ['Choisir des colonnes', 'Affiche le titre et l’année de chaque livre.', 'SELECT titre, annee FROM livres'],
  ['Filtrer', 'Affiche le prénom des élèves de la T1.', "SELECT prenom FROM eleves WHERE classe = 'T1'"],
  ['Deux conditions', 'Affiche le titre des livres de Zola parus après 1880.', "SELECT titre FROM livres WHERE auteur = 'Zola' AND annee > 1880"],
  ['Trier', 'Affiche les titres, du plus ancien au plus récent (puis par titre).', 'SELECT titre FROM livres ORDER BY annee, titre'],
  ['Compter', 'Combien y a-t-il d’élèves ?', 'SELECT COUNT(*) FROM eleves'],
  ['Sans doublon', 'Affiche la liste des auteurs, sans répétition.', 'SELECT DISTINCT auteur FROM livres'],
  ['Grouper', 'Pour chaque classe, affiche la classe et le nombre d’élèves.', 'SELECT classe, COUNT(*) FROM eleves GROUP BY classe'],
  ['Jointure', 'Affiche le prénom de l’élève et le titre du livre pour chaque emprunt.', 'SELECT prenom, titre FROM emprunts JOIN eleves ON eleves.id = id_eleve JOIN livres ON livres.id = id_livre'],
  ['Jointure et filtre', 'Affiche le prénom des élèves qui n’ont pas encore rendu un livre (rendu = 0).', 'SELECT prenom FROM emprunts JOIN eleves ON eleves.id = id_eleve WHERE rendu = 0'],
];
export function sql(zone, ctx) {
  const mem = ctx.memoire('sql', { faits: [] });
  let exo = 0;
  let w = null;
  let suite = Promise.resolve();
  let no = 0;
  const ecrire = editeur('SELECT * FROM eleves', 'Ta requête SQL');
  ecrire.rows = 6;
  const out = h('div', { 'aria-live': 'polite' });
  const consigne = h('p', {});
  const barre = h('div', { class: 'cats', role: 'group', 'aria-label': 'Exercice' });
  const demander = (requetes) => { suite = suite.catch(() => {}).then(() => new Promise((ok, ko) => { if (!w) w = new Worker('/moteurs/sql.js'); const n = ++no; const t = setTimeout(() => { w?.terminate(); w = null; ko(new Error('Trop long : requête arrêtée.')); }, 10000); w.onerror = () => { clearTimeout(t); w = null; ko(new Error('SQL n’a pas pu démarrer dans ce navigateur.')); }; w.onmessage = ({ data }) => { if (data.n !== n) return; clearTimeout(t); if (data.erreur) ko(new Error(data.erreur)); else ok(data.out); }; w.postMessage({ n, schema: SCHEMA, requetes }); })); return suite; };
  const table = (r) => tableau(r.colonnes, r.lignes.map((l) => l.map((x) => (x === null ? 'NULL' : String(x)))));
  async function lancer() {
    const q = ecrire.value.trim();
    if (!q) return;
    try {
      const { r } = await demander({ r: q });
      const vue = r.length ? r.map((x) => (x.lignes.length ? table(x) : h('p', { class: 'discret' }, 'Aucune ligne.'))) : [h('p', { class: 'discret' }, 'Requête exécutée. Les tables se remettent à zéro à chaque fois.')];
      if (exo >= 0) {
        const att = (await demander({ a: EXOS_SQL[exo][2] })).a[0];
        const tri = /ORDER BY/.test(EXOS_SQL[exo][2]);
        const norme = (x) => { const l = x.lignes.map((y) => JSON.stringify(y)); return (tri ? l : l.sort()).join('\n'); };
        const ok = r.length === 1 && norme(r[0]) === norme(att);
        if (ok && !mem.v.faits.includes(exo)) { mem.v.faits.push(exo); mem.ecrire(); menu(); }
        vue.unshift(h('div', { class: `alerte ${ok ? 'ok' : 'err'}`, style: 'margin-bottom:12px' }, icon(ok ? 'check' : 'x'), h('div', {}, h('strong', {}, ok ? 'C’est bon !' : 'Ce n’est pas encore le résultat attendu.'), ok ? null : h('p', {}, `Il faut ${pluriel(att.lignes.length, 'ligne')} et ${pluriel(att.colonnes.length, 'colonne')}.`))));
      }
      fill(out, vue);
    } catch (e) { fill(out, h('div', { class: 'alerte err' }, icon('warn'), h('div', {}, h('strong', {}, 'Erreur SQL'), h('p', {}, e.message)))); }
  }
  ecrire.addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); lancer(); } });
  const menu = () => fill(barre, [[-1, 'Libre'], ...EXOS_SQL.map((e, i) => [i, e[0]])].map(([i, t]) => h('button', { type: 'button', 'aria-pressed': String(i === exo), onclick: () => { exo = i; ecrire.value = ''; ouvrir(); } }, mem.v.faits.includes(i) ? icon('check') : null, t)));
  const ouvrir = () => { menu(); consigne.textContent = exo < 0 ? 'Essaie ce que tu veux sur les trois tables.' : EXOS_SQL[exo][1]; fill(out); };
  fill(zone, barre, h('div', { class: 'deux' }, h('div', { class: 'carte form' }, consigne, ecrire, h('div', { class: 'rang' }, btn('Exécuter', lancer, 'play', 'plein'), btn('Voir la solution', () => { if (exo >= 0) ecrire.value = EXOS_SQL[exo][2]; }, 'eye')), h('div', { class: 'discret petit' }, h('p', {}, h('code', {}, 'eleves(id, prenom, classe, age)')), h('p', {}, h('code', {}, 'livres(id, titre, auteur, annee)')), h('p', {}, h('code', {}, 'emprunts(id, id_eleve, id_livre, rendu)')))), carte('Résultat', out)));
  ouvrir();
}

// ═══ HTML et CSS ═══
export function web(zone, ctx) {
  const mem = ctx.memoire('web', { defis: {}, html: '<h1>Ma première page</h1>\n<p>Voici un <a href="#">lien</a>.</p>\n<ul>\n  <li>Un</li>\n  <li>Deux</li>\n</ul>', css: 'body {\n  font-family: sans-serif;\n  background: #fff7d6;\n}\nh1 {\n  color: #c2410c;\n}' });
  const a = editeur(mem.v.html, 'HTML');
  const c = editeur(mem.v.css, 'CSS');
  a.rows = 9; c.rows = 9;
  const vue = h('iframe', { class: 'lab-page', sandbox: '', title: 'Aperçu de ta page' });
  let t;
  const maj = () => { vue.srcdoc = `<!doctype html><meta charset="utf-8"><style>${c.value.replace(/<\//g, '')}</style>${a.value}`; };
  for (const x of [a, c]) x.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => { mem.v.html = a.value.slice(0, 50000); mem.v.css = c.value.slice(0, 50000); mem.ecrire(); maj(); verifier(); }, 250); });
  const D = [
    ['Un titre et un paragraphe', 'Une balise h1 et une balise p.', (d) => d.querySelector('h1') && d.querySelector('p')],
    ['Un lien', 'Une balise a avec un href.', (d) => d.querySelector('a[href]')],
    ['Une image', 'Une balise img avec un attribut alt.', (d) => d.querySelector('img[alt]')],
    ['Une liste numérotée', 'Une balise ol avec trois li.', (d) => d.querySelectorAll('ol > li').length >= 3],
    ['Un tableau', 'Deux lignes, deux colonnes : table, tr, td.', (d) => d.querySelectorAll('table tr').length >= 2 && d.querySelectorAll('table td, table th').length >= 4],
    ['Une classe', 'Un élément avec class="titre" et une règle .titre en CSS.', (d, css) => d.querySelector('.titre') && /\.titre\s*\{/.test(css)],
    ['Un identifiant', 'Un élément avec un id et une règle #… en CSS.', (d, css) => [...d.querySelectorAll('[id]')].some((e) => new RegExp(`#${e.id}\\s*\\{`).test(css))],
    ['Du gras et de l’italique', 'Les balises strong et em.', (d) => d.querySelector('strong') && d.querySelector('em')],
    ['Un formulaire', 'Un form avec un input et un button.', (d) => d.querySelector('form input') && d.querySelector('form button')],
    ['Une boîte', 'Une règle CSS avec padding, border et border-radius.', (_, css) => /padding/.test(css) && /border\s*:/.test(css) && /border-radius/.test(css)],
    ['Côte à côte', 'display: flex ou display: grid.', (_, css) => /display\s*:\s*(flex|grid)/.test(css)],
    ['Au survol', 'Une règle avec :hover.', (_, css) => /:hover/.test(css)],
  ];
  const fait = mem.v.defis || {};
  const defis = h('ol', { class: 'lab-defis' });
  const verifier = () => {
    const d = new DOMParser().parseFromString(a.value, 'text/html');
    let n = 0;
    fill(defis, D.map(([t, aide, ok], i) => { const oui = !!ok(d, c.value); if (oui) { fait[i] = 1; n += 1; } return h('li', { class: oui ? 'oui' : '' }, icon(oui ? 'check' : 'x'), h('div', {}, h('strong', {}, t), h('span', {}, aide))); }));
    mem.v.defis = fait;
    titre.textContent = `Les défis : ${n} sur ${D.length}`;
  };
  const titre = h('h2', { class: 'lab-h' });
  const MOD = { 'Ma page perso': ['<h1 class="titre">Je m’appelle…</h1>\n<p>J’aime <strong>le code</strong> et <em>la musique</em>.</p>\n<img src="" alt="Ma photo">\n<ol>\n  <li>Python</li>\n  <li>HTML</li>\n  <li>CSS</li>\n</ol>', 'body { font-family: sans-serif; max-width: 600px; margin: auto; }\n.titre { color: #2563eb; }'], 'Un tableau': ['<table>\n  <tr><th>Jour</th><th>Matière</th></tr>\n  <tr><td>Lundi</td><td>Maths</td></tr>\n  <tr><td>Mardi</td><td>NSI</td></tr>\n</table>', 'table { border-collapse: collapse; }\ntd, th { border: 1px solid #999; padding: 8px 14px; }\nth { background: #fde68a; }'], 'Des cartes': ['<div class="cartes">\n  <div class="carte">Un</div>\n  <div class="carte">Deux</div>\n  <div class="carte">Trois</div>\n</div>', '.cartes { display: flex; gap: 12px; }\n.carte { padding: 20px; border: 2px solid #111; border-radius: 14px; }\n.carte:hover { background: #fde68a; }'] };
  fill(zone, h('div', { class: 'cats' }, Object.entries(MOD).map(([k, [x, y]]) => h('button', { type: 'button', onclick: () => { a.value = x; c.value = y; a.dispatchEvent(new Event('input')); } }, k))), h('div', { class: 'deux' }, h('div', { class: 'carte form' }, champ('HTML', a), champ('CSS', c)), carte('Aperçu', vue)), h('section', { class: 'carte', style: 'margin-top:18px' }, titre, defis));
  maj();
  verifier();
}

// ═══ Bases ═══
export function bases(zone) {
  const L = [[2, 'Binaire'], [8, 'Octal'], [10, 'Décimal'], [16, 'Hexadécimal']];
  const ins = {};
  const plus = h('div', {});
  const CH = { 2: /^[01]+$/, 8: /^[0-7]+$/, 10: /^\d+$/, 16: /^[\da-f]+$/i };
  const maj = (base, val) => {
    const t = val.replace(/\s/g, '');
    for (const [k, i] of Object.entries(ins)) i.setAttribute('aria-invalid', String(Number(k) === base && !!t && !CH[base].test(t)));
    if (!t || !CH[base].test(t) || t.length > 64) return;
    const P = { 2: '0b', 8: '0o', 10: '', 16: '0x' };
    const n = BigInt(P[base] + t);
    for (const [b] of L) if (b !== base) ins[b].value = b === 2 ? n.toString(2).replace(/\B(?=(.{4})+$)/g, ' ') : n.toString(b).toUpperCase();
    const petit = n < 65536n ? Number(n) : null;
    const bin = n.toString(2);
    const C = n <= 127n ? 8 : n <= 32767n ? 16 : 32;
    fill(plus, h('div', { class: 'deux' }, carte('Décomposition', h('p', { class: 'lab-seq' }, bin.length > 16 ? `${bin.length} bits` : `${n} = ${[...bin].map((x, i) => (x === '1' ? 2 ** (bin.length - 1 - i) : 0)).filter(Boolean).join(' + ') || 0}`), h('p', { class: 'discret' }, `${bin.length} bits, ${pluriel(Math.ceil(bin.length / 8), 'octet')}`)), carte(`−${n} en complément à deux`, h('p', { class: 'lab-seq' }, n && n <= 2147483648n ? (2n ** BigInt(C) - n).toString(2).padStart(C, '0').replace(/\B(?=(.{4})+$)/g, ' ') : '–'), h('p', { class: 'discret' }, `Sur ${C} bits : on inverse tous les bits et on ajoute 1.`)), petit !== null && petit > 31 && petit < 55296 ? carte('Caractère Unicode', h('p', { class: 'lab-gros' }, String.fromCodePoint(petit))) : null));
  };
  const t = saisie({ value: 'Salut', maxlength: 60, oninput: () => majT() });
  const outT = h('p', { class: 'lab-seq' });
  const majT = () => { outT.textContent = [...new TextEncoder().encode(t.value)].map((b) => b.toString(16).toUpperCase().padStart(2, '0')).join(' '); };
  fill(zone, h('div', { class: 'carte', style: 'margin-bottom:16px' }, h('div', { class: 'duo' }, L.map(([b, n]) => champ(n, ins[b] = saisie({ autocomplete: 'off', spellcheck: 'false', class: 'saisie lab-mono', oninput: (e) => maj(b, e.target.value) }))))), plus, h('div', { class: 'carte form', style: 'margin-top:16px' }, champ('Un texte en octets UTF-8', t), outT));
  ins[10].value = '42';
  maj(10, '42');
  majT();
}
export function logique(zone) {
  const i = saisie({ value: 'a et (b ou non c)', autocomplete: 'off', spellcheck: 'false', oninput: () => maj() });
  const out = h('div', { 'aria-live': 'polite' });
  function maj() { try { const { vars, lignes } = verite(i.value); const v = lignes.map((l) => l.at(-1)); fill(out, h('div', { class: 'lab-defile' }, h('table', { class: 'lab-table' }, h('thead', {}, h('tr', {}, [...vars, 'Résultat'].map((x) => h('th', { scope: 'col' }, x)))), h('tbody', {}, lignes.map((l) => h('tr', {}, l.map((x, k) => h('td', { class: k === l.length - 1 ? (x ? 'vrai' : 'faux') : '' }, x ? '1' : '0'))))))), h('p', { class: 'lab-rendu ok' }, v.every(Boolean) ? 'Toujours vrai : c’est une tautologie.' : v.some(Boolean) ? `Vrai dans ${pluriel(v.filter(Boolean).length, 'cas')} sur ${v.length}.`.replace('cass', 'cas') : 'Toujours faux.')); i.removeAttribute('aria-invalid'); } catch (e) { i.setAttribute('aria-invalid', 'true'); fill(out, h('p', { class: 'lab-rendu' }, e.message)); } }
  fill(zone, h('div', { class: 'carte form', style: 'margin-bottom:16px' }, champ('Expression logique', i, { aide: 'Avec et, ou, non, xor, des parenthèses et les lettres a à z.' }), h('div', { class: 'cats', style: 'margin:0' }, ['a et b', 'a ou b', 'non a', 'a xor b', 'non (a et b)', '(a ou b) et non (a et b)'].map((t) => h('button', { type: 'button', onclick: () => { i.value = t; maj(); } }, t)))), h('div', { class: 'carte' }, out));
  maj();
}
export function tris(zone) {
  let nom = 'bulles';
  let l = [];
  let et = [];
  let k = 0;
  let jeu = null;
  const EXPL = { bulles: 'On compare les voisins et on les échange : les grands remontent comme des bulles. O(n²)', selection: 'On cherche le plus petit, on le met devant, et on recommence. O(n²)', insertion: 'On prend chaque élément et on l’insère à sa place parmi ceux déjà triés. O(n²)', rapide: 'On choisit un pivot, on met les petits à gauche et les grands à droite, et on recommence. O(n log n) en moyenne' };
  const N = curseur('Nombre d’éléments', { min: 5, max: 60, val: 24 }, () => neuf());
  const V = curseur('Vitesse', { min: 1, max: 20, val: 8 }, () => {});
  const info = h('p', { class: 'lab-rendu ok' });
  const expl = h('p', { class: 'discret' });
  const d = toile((x, W, H, c) => { const e = et[k]; if (!e) return; const b = W / e.t.length; e.t.forEach((v, i) => { x.fillStyle = k === et.length - 1 ? '#3ecf7f' : i === e.a || i === e.b ? '#ff6b5e' : '#6d8dff'; x.beginPath(); x.roundRect(i * b + 1.5, H - (v / l.length) * (H - 10), Math.max(1, b - 3), (v / l.length) * (H - 10), Math.min(6, b / 3)); x.fill(); }); }, { hauteur: 340, label: 'Barres en train d’être triées' });
  const bJ = btn('Lancer', () => (jeu ? pause() : jouer()), 'play', 'plein');
  const voir = () => { d.redessine(); info.textContent = `Étape ${k} sur ${et.length - 1}`; };
  const pause = () => { clearTimeout(jeu); jeu = null; fill(bJ, icon('play'), 'Lancer'); };
  const jouer = () => { if (k >= et.length - 1) k = 0; fill(bJ, icon('pause'), 'Pause'); const pas = () => { if (!d.el.isConnected) return; k = Math.min(et.length - 1, k + (V.val > 15 ? V.val - 14 : 1)); voir(); if (k >= et.length - 1) { pause(); return; } jeu = setTimeout(pas, 420 / V.val); }; jeu = setTimeout(pas, 50); };
  const prep = () => { pause(); et = etapesTri(nom, l); k = 0; expl.textContent = EXPL[nom]; voir(); };
  const neuf = () => { l = Array.from({ length: N.val }, (_, i) => i + 1); for (let i = l.length - 1; i > 0; i--) { const j = alea(0, i); [l[i], l[j]] = [l[j], l[i]]; } prep(); };
  fill(zone, h('div', { style: 'margin-bottom:16px' }, choix([['bulles', 'À bulles'], ['selection', 'Sélection'], ['insertion', 'Insertion'], ['rapide', 'Rapide']], nom, (v) => { nom = v; prep(); }, 'Tri')), h('div', { class: 'carte' }, d.el, info, expl, h('div', { class: 'rang', style: 'margin:14px 0' }, bJ, btn('Une étape', () => { pause(); k = Math.min(et.length - 1, k + 1); voir(); }, 'skip'), btn('Mélanger', neuf, 'shuffle')), h('div', { class: 'duo' }, N, V)));
  neuf();
}
export function chiffre(zone) {
  const t = saisie({ rows: 4, 'aria-label': 'Le message' });
  t.value = 'Rendez-vous a midi';
  let m = 'cesar';
  let sens = 1;
  const k = curseur('Décalage', { min: 1, max: 25, val: 3 }, () => maj());
  const cle = saisie({ value: 'LYCEE', maxlength: 30, oninput: () => maj() });
  const cCle = champ('Mot clé', cle);
  const out = h('p', { class: 'lab-seq', 'aria-live': 'polite' });
  const tout = h('div', {});
  const brut = () => t.value.normalize('NFD').replace(/\p{M}/gu, '');
  function maj() { k.hidden = m !== 'cesar'; cCle.hidden = m === 'cesar'; out.textContent = m === 'cesar' ? cesar(brut(), sens * k.val) : vigenere(brut(), cle.value, sens); fill(tout, m === 'cesar' && sens < 0 ? carte('Casser le code : les 25 décalages', h('ol', { class: 'lab-etapes' }, Array.from({ length: 25 }, (_, i) => h('li', {}, cesar(brut().slice(0, 80), -(i + 1)))))) : null); }
  t.oninput = maj;
  fill(zone, h('div', { class: 'rang', style: 'margin-bottom:16px' }, choix([['cesar', 'César'], ['vig', 'Vigenère']], m, (v) => { m = v; maj(); }, 'Méthode'), choix([['1', 'Chiffrer'], ['-1', 'Déchiffrer']], '1', (v) => { sens = Number(v); maj(); }, 'Sens')), h('div', { class: 'deux' }, h('div', { class: 'carte form' }, champ('Le message', t), k, cCle), carte('Résultat', out)), h('div', { style: 'margin-top:16px' }, tout));
  maj();
}
export function ip(zone) {
  const a = saisie({ value: '192.168.1.42', autocomplete: 'off', oninput: () => maj() });
  const m = curseur('Masque /', { min: 8, max: 30, val: 24 }, () => maj());
  const out = h('div', {});
  let maj = () => { const r = reseau(a.value.trim(), m.val); a.setAttribute('aria-invalid', String(!r)); fill(out, r ? tableau(['', 'Valeur'], [['Masque', r.masque], ['Adresse du réseau', r.reseau], ['Première machine', r.premiere], ['Dernière machine', r.derniere], ['Adresse de diffusion', r.diffusion], ['Machines possibles', nb(r.machines, 12)], ['En binaire', h('span', { class: 'lab-mono' }, r.binaire)]]) : h('p', { class: 'lab-rendu' }, 'Une adresse IPv4 : quatre nombres de 0 à 255.')); };
  const k = curseur('Découper en', { min: 2, max: 16, val: 4, unite: 'sous-réseaux' }, () => maj());
  const sous = h('div', {});
  const maj0 = maj;
  maj = () => {
    maj0();
    const r = reseau(a.value.trim(), m.val);
    if (!r) { fill(sous); return; }
    const bits = Math.ceil(Math.log2(k.val));
    if (m.val + bits > 30) { fill(sous, h('p', { class: 'discret' }, 'Ce réseau est trop petit pour être découpé ainsi.')); return; }
    const base = r.reseau.split('.').reduce((s, x) => s * 256 + Number(x), 0);
    const taille = 2 ** (32 - m.val - bits);
    const ip = (v) => [24, 16, 8, 0].map((d) => Math.floor(v / 2 ** d) % 256).join('.');
    fill(sous, h('p', { class: 'discret', style: 'margin-bottom:10px' }, `On emprunte ${bits} bit${bits > 1 ? 's' : ''} : ${2 ** bits} sous-réseaux en /${m.val + bits}, de ${nb(taille - 2, 12)} machines chacun.`), tableau(['', 'Réseau', 'Machines', 'Diffusion'], Array.from({ length: Math.min(2 ** bits, 16) }, (_, i) => [String(i + 1), `${ip(base + i * taille)}/${m.val + bits}`, `${ip(base + i * taille + 1)} à ${ip(base + (i + 1) * taille - 2)}`, ip(base + (i + 1) * taille - 1)])));
  };
  fill(zone, h('div', { class: 'deux' }, h('div', { class: 'carte form' }, champ('Adresse IP', a), m, h('div', { class: 'cats', style: 'margin:0' }, [['192.168.1.42', 24], ['10.0.0.1', 8], ['172.16.5.9', 16], ['192.168.0.130', 26]].map(([x, y]) => h('button', { type: 'button', onclick: () => { a.value = x; m.val = y; maj(); } }, `${x}/${y}`)))), carte('Le réseau', out)), h('section', { class: 'carte', style: 'margin-top:18px' }, h('h2', { class: 'lab-h' }, 'Découper en sous-réseaux'), k, sous));
  maj();
}
