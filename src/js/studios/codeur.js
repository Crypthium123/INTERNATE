// Le studio Python : exécuter pas à pas, voir les variables bouger, dessiner avec la tortue.
import { studio, h, fill, icon, btn, choix, puces, bloc, curseur, boucle, toast } from './socle.js';

const EX = {
  'Le pas à pas': `# Appuie sur Lancer, puis avance avec les flèches.
notes = [12, 15, 9, 17]
total = 0
for n in notes:
    total = total + n
moyenne = total / len(notes)
print("Moyenne :", moyenne)
`,
  Fleur: `from turtle import *
couleurs = ["red", "orange", "gold", "lime", "cyan", "violet"]
speed(0)
for i in range(72):
    color(couleurs[i % 6])
    for cote in range(4):
        forward(130)
        right(90)
    right(5)
`,
  Arbre: `from turtle import *
def branche(longueur):
    if longueur < 9:
        return
    width(longueur / 12)
    color("sienna" if longueur > 30 else "limegreen")
    forward(longueur)
    left(28)
    branche(longueur * 0.74)
    right(56)
    branche(longueur * 0.74)
    left(28)
    penup()
    backward(longueur)
    pendown()

left(90)
penup()
goto(0, -190)
pendown()
branche(105)
`,
  Flocon: `from turtle import *
def koch(longueur, n):
    if n == 0:
        forward(longueur)
        return
    for angle in (60, -120, 60, 0):
        koch(longueur / 3, n - 1)
        left(angle)

penup()
goto(-170, 100)
pendown()
color("deepskyblue")
width(2)
for cote in range(3):
    koch(340, 3)
    right(120)
`,
  Tri: `def tri_selection(t):
    for i in range(len(t)):
        mini = i
        for j in range(i + 1, len(t)):
            if t[j] < t[mini]:
                mini = j
        t[i], t[mini] = t[mini], t[i]
    return t

print(tri_selection([8, 3, 5, 1, 9]))
`,
  Récursivité: `def factorielle(n):
    if n == 0:
        return 1
    return n * factorielle(n - 1)

print(factorielle(5))
`,
  Fibonacci: `a, b = 0, 1
suite = []
while a < 100:
    suite.append(a)
    a, b = b, a + b
print(suite)
`,
};
const AIDE = { NameError: 'Ce nom n’existe pas : faute de frappe, ou variable jamais créée ?', SyntaxError: 'Python ne comprend pas cette ligne : parenthèse, guillemet ou deux-points oublié ?', IndentationError: 'Le décalage en début de ligne n’est pas bon : quatre espaces après un deux-points.', TypeError: 'Tu mélanges des types, par exemple un texte et un nombre.', IndexError: 'Tu demandes une case qui n’existe pas dans la liste.', KeyError: 'Cette clé n’existe pas dans le dictionnaire.', ZeroDivisionError: 'Division par zéro.', ValueError: 'La valeur ne convient pas, par exemple int("abc").', AttributeError: 'Cet objet n’a pas cette méthode.', RecursionError: 'La fonction s’appelle sans fin : il manque un cas d’arrêt.', EOFError: 'Le programme attend une saisie : ce studio n’a pas de clavier, utilise l’outil Python.' };
const MOTS = /(#[^\n]*)|("""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?)|\b(False|None|True|and|as|assert|break|class|continue|def|del|elif|else|except|finally|for|from|global|if|import|in|is|lambda|nonlocal|not|or|pass|raise|return|try|while|with|yield)\b|\b(abs|all|any|bool|dict|enumerate|float|input|int|len|list|map|max|min|open|print|range|reversed|round|set|sorted|str|sum|tuple|type|zip)\b|\b(\d+(?:\.\d+)?)\b|(\w+)(?=\()/g;
/** Le code en couleurs. */
function colorer(src) {
  const out = []; let d = 0;
  for (const m of src.matchAll(MOTS)) { const k = ['com', 'txt', 'mot', 'fn', 'nb', 'app'][m.slice(1).findIndex((x) => x !== undefined)]; if (m.index > d) out.push(src.slice(d, m.index)); out.push(h('span', { class: `py-${k}` }, m[0])); d = m.index + m[0].length; }
  out.push(src.slice(d));
  return out;
}
export default function codeur(zone, ctx) {
  const mem = ctx.memoire('codeur', { code: EX['Le pas à pas'] });
  let w = null;
  let garde = null;
  let R = null;
  let pas = 0;
  let joue = false;
  let vitesse = 4;
  let vue = 'pas';
  const ta = h('textarea', { class: 'py-in', spellcheck: 'false', autocapitalize: 'off', autocomplete: 'off', 'aria-label': 'Le programme Python', wrap: 'off' });
  const fond = h('pre', { class: 'py-fond', 'aria-hidden': 'true' });
  const num = h('div', { class: 'py-num', 'aria-hidden': 'true' });
  const barre = h('i', { class: 'py-ligne', hidden: true });
  const ed = h('div', { class: 'py-ed' }, num, h('div', { class: 'py-zone' }, barre, fond, ta));
  const sortie = h('pre', { class: 'py-sortie', 'aria-live': 'polite' }, 'Le résultat s’affichera ici.');
  const cv = h('canvas', { class: 'py-tortue', hidden: true, role: 'img', 'aria-label': 'Dessin de la tortue' });
  const scene = h('div', { class: 'st-code' }, ed, h('div', { class: 'py-bas' }, sortie, cv));
  const corps = h('div', { class: 'pile-v' });
  const vars = h('div', { class: 'py-vars' });
  ta.value = typeof mem.v.code === 'string' ? mem.v.code : EX['Le pas à pas'];
  function peindre() { fill(fond, colorer(ta.value), '\n'); const n = ta.value.split('\n').length; fill(num, Array.from({ length: n }, (_, i) => h('span', {}, i + 1))); ta.style.height = fond.style.minHeight = `${n * 26 + 60}px`; ta.style.width = '100%'; ta.style.width = `${Math.max(ta.scrollWidth, ta.clientWidth)}px`; }
  ta.addEventListener('input', () => { mem.v.code = ta.value.slice(0, 20000); mem.ecrire(); R = null; barre.hidden = true; peindre(); panneau(); });
  ta.addEventListener('keydown', (e) => {
    const { selectionStart: a, selectionEnd: b } = ta;
    const mettre = (t) => { e.preventDefault(); ta.setRangeText(t, a, b, 'end'); ta.dispatchEvent(new Event('input')); };
    if (e.key === 'Escape') { bLancer.focus(); return; }
    if (e.key === 'Tab' && !e.shiftKey) mettre('    ');
    else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); lancer(); } else if (e.key === 'Enter') { const l = ta.value.slice(0, a).split('\n').at(-1); mettre(`\n${/^\s*/.exec(l)[0]}${/:\s*$/.test(l) ? '    ' : ''}`); }
  });
  const stopper = () => { w?.terminate(); w = null; clearTimeout(garde); occupe(false); };
  const occupe = (o) => { bLancer.disabled = o; fill(bLancer, icon(o ? 'timer' : 'play'), o ? 'Un instant…' : 'Lancer'); };
  function lancer() {
    joue = false;
    occupe(true);
    sortie.classList.remove('rate');
    sortie.textContent = w ? '' : 'Démarrage de Python, quelques secondes la première fois…';
    if (!w) { w = new Worker('/moteurs/python.js', { type: 'module' }); w.onerror = () => { stopper(); sortie.textContent = 'Python n’a pas pu démarrer dans ce navigateur.'; }; }
    w.onmessage = ({ data }) => {
      if (data.t === 'panne') { stopper(); sortie.textContent = 'Python n’a pas pu démarrer. Recharge la page.'; } else if (data.t === 'debut') { sortie.textContent = ''; garde = setTimeout(() => { stopper(); sortie.textContent = 'Arrêté après 10 secondes : ta boucle ne s’arrête jamais ?'; sortie.classList.add('rate'); }, 10000); } else if (data.t === 'trace') { clearTimeout(garde); occupe(false); R = JSON.parse(data.r); finir(); } else if (data.t === 'fin') { clearTimeout(garde); occupe(false); sortie.textContent = data.m || 'Le programme n’a pas pu tourner.'; sortie.classList.add('rate'); }
    };
    w.postMessage({ code: ta.value, trace: true });
  }
  function finir() {
    const tortue = R.tortue.length > 1;
    cv.hidden = !tortue;
    vue = tortue ? 'tortue' : 'pas';
    pas = tortue || R.erreur ? R.pas.length : 0;
    ft = 0;
    if (tortue) { joue = true; requestAnimationFrame(() => dessiner(0)); }
    voir();
    panneau();
  }
  function voir() {
    if (!R) return;
    const p = R.pas[Math.min(pas, R.pas.length - 1)];
    const fin = pas >= R.pas.length;
    sortie.textContent = fin ? R.sortie + (R.erreur ? `${R.sortie ? '\n' : ''}${R.erreur.ligne ? `Ligne ${R.erreur.ligne} : ` : ''}${R.erreur.type} : ${R.erreur.texte}` : '') || (R.tortue.length > 1 ? '' : 'Programme terminé, rien n’a été affiché.') : R.sortie.slice(0, p?.[2] || 0);
    sortie.classList.toggle('rate', fin && !!R.erreur);
    const l = fin ? R.erreur?.ligne : p?.[0];
    barre.hidden = !l;
    barre.classList.toggle('rate', fin && !!R.erreur);
    if (l) { barre.style.top = `${14 + (l - 1) * 26}px`; const y = (l - 1) * 26; if (y < ed.scrollTop + 20 || y > ed.scrollTop + ed.clientHeight - 60) ed.scrollTop = Math.max(0, y - ed.clientHeight / 2); }
    const av = R.pas[Math.max(0, Math.min(pas, R.pas.length) - 1)];
    fill(vars, p ? Object.entries(p[1]).map(([k, v]) => h('div', { class: av && pas && av[1][k] !== v ? 'neuf' : '' }, h('b', {}, k), h('code', {}, v))) : null, p && !Object.keys(p[1]).length ? h('p', { class: 'discret' }, 'Aucune variable pour l’instant.') : null, p?.[3] ? h('p', { class: 'discret' }, `Dans la fonction ${p[3]}`) : null);
    compteur.textContent = fin ? 'Fin du programme' : `Étape ${pas + 1} sur ${R.pas.length}`;
    glisse.max = R.pas.length;
    glisse.value = pas;
  }
  const compteur = h('p', { class: 'discret' });
  const glisse = h('input', { type: 'range', min: 0, 'aria-label': 'Étape', oninput: () => { joue = false; pas = Number(glisse.value); voir(); } });
  let ft = 0;
  function dessiner(n) {
    const W = cv.clientWidth; const H = cv.clientHeight;
    if (!W) return;
    const dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = W * dpr; cv.height = H * dpr;
    const x = cv.getContext('2d');
    const l = R.tortue;
    const X = l.map((q) => q[0]); const Y = l.map((q) => q[1]);
    const k = Math.min(2.5, (W - 50) / Math.max(1, Math.max(...X) - Math.min(...X)), (H - 50) / Math.max(1, Math.max(...Y) - Math.min(...Y)));
    const mx = (Math.max(...X) + Math.min(...X)) / 2; const my = (Math.max(...Y) + Math.min(...Y)) / 2;
    x.scale(dpr, dpr);
    x.lineCap = 'round';
    const px = (q) => W / 2 + (q[0] - mx) * k; const py = (q) => H / 2 - (q[1] - my) * k;
    let f = [];
    for (let i = 1; i <= n && i < l.length; i++) {
      const q = l[i];
      if (q[6] === 1) f = [l[i - 1]];
      if (f.length) f.push(q);
      if (q[6] === 2) { x.fillStyle = q[7] || q[3]; x.beginPath(); for (const z of f) x.lineTo(px(z), py(z)); x.fill(); f = []; }
      if (q[2]) { x.strokeStyle = q[3]; x.lineWidth = Math.max(0.8, q[4] * k); x.beginPath(); x.moveTo(px(l[i - 1]), py(l[i - 1])); x.lineTo(px(q), py(q)); x.stroke(); }
      if (q[6] === 3) { x.fillStyle = q[3]; x.beginPath(); x.arc(px(q), py(q), (q[7] * k) / 2, 0, 7); x.fill(); }
      if (q[6] === 4) { x.fillStyle = q[3]; x.font = '600 14px sans-serif'; x.fillText(q[7], px(q), py(q)); }
    }
    const q = l[Math.min(n, l.length - 1)];
    x.save(); x.translate(px(q), py(q)); x.rotate((-q[5] * Math.PI) / 180); x.fillStyle = '#3ecf7f'; x.beginPath(); x.moveTo(13, 0); x.lineTo(-8, 8); x.lineTo(-4, 0); x.lineTo(-8, -8); x.fill(); x.restore();
  }
  let cpt = 0;
  boucle(scene, (dt) => {
    if (!joue || !R) return;
    if (vue === 'tortue') { ft = Math.min(R.tortue.length, ft + Math.max(1, (R.tortue.length * dt) / 5)); dessiner(Math.floor(ft)); if (ft >= R.tortue.length) { joue = false; panneau(); } return; }
    cpt += dt * vitesse;
    if (cpt >= 1) { cpt = 0; if (pas < R.pas.length) { pas += 1; voir(); } else { joue = false; panneau(); } }
  });
  const bLancer = btn('Lancer', lancer, 'play', 'plein lg');
  const aller = (n) => { joue = false; pas = Math.max(0, Math.min(R.pas.length, pas + n)); voir(); };
  function panneau() {
    const e = R?.erreur;
    fill(corps, h('div', { class: 'rang' }, bLancer, R && vue === 'tortue' ? btn('Redessiner', () => { ft = 0; joue = true; }, 'reset') : null),
      e ? h('div', { class: 'alerte err' }, icon('warn'), h('div', {}, h('strong', {}, e.ligne ? `Erreur ligne ${e.ligne}` : 'Erreur'), h('p', {}, AIDE[e.type] || e.texte))) : null,
      R && vue === 'pas' && R.pas.length ? bloc('Pas à pas', compteur, glisse, h('div', { class: 'rang' }, h('button', { class: 'ico', type: 'button', 'aria-label': 'Étape précédente', onclick: () => aller(-1) }, icon('left')), btn(joue ? 'Pause' : 'Regarder', () => { if (pas >= R.pas.length) pas = 0; joue = !joue; panneau(); voir(); }, joue ? 'pause' : 'play', 'sm'), h('button', { class: 'ico', type: 'button', 'aria-label': 'Étape suivante', onclick: () => aller(1) }, icon('right'))), curseur('Vitesse', { min: 1, max: 20, val: vitesse }, (v) => { vitesse = v; }), h('h2', { style: 'margin-top:8px' }, 'Les variables'), vars, R.coupe ? h('p', { class: 'discret petit' }, 'Programme long : seules les 1 500 premières étapes sont montrées.') : null) : null,
      bloc('Exemples', puces(Object.keys(EX).map((k) => [k, k]), '', (k) => { if (ta.value.trim() && !Object.values(EX).includes(ta.value)) { const av = ta.value; toast('Exemple chargé.', 'info', { label: 'Reprendre mon code', fn: () => { ta.value = av; ta.dispatchEvent(new Event('input')); } }); } ta.value = EX[k]; ta.dispatchEvent(new Event('input')); cv.hidden = true; lancer(); }, 'Exemples')), h('p', { class: 'discret petit' }, 'Ctrl + Entrée lance le programme. Échap sort de l’éditeur.'));
  }
  addEventListener('resize', () => { if (cv.isConnected && !cv.hidden) dessiner(Math.floor(ft)); });
  studio(zone, { scene, panneau: [corps] });
  panneau();
  peindre();
  void choix;
}
