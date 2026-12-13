import '../../css/base.css';
import '../../css/app.css';
import '../../css/accueil.css';
import { h, fill, icon, avatar, choix } from '../core/dom.js';
import { api } from '../core/api.js';
import { GRANDS, LABOS } from '../../data/labos.js';
import { OUTILS } from '../../data/outils.js';
import { marque, boutonTheme, pied, tuilesOutils, tuilesLabos, vitrine } from '../core/shell.js';
import { prefs } from '../core/prefs.js';
import { SITES, PAYANTS } from '../../data/sites.js';
import { mur } from '../core/couverture.js';

let user = null;
const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ═══ La conversation ═══
const [LEA, TOM, INES] = [{ prenom: 'Léa', nom: 'M', couleur: 2 }, { prenom: 'Tom', nom: 'B', couleur: 3 }, { prenom: 'Inès', nom: 'K', couleur: 5 }];
const TOURS = [[LEA, 'Quelqu’un a le cours sur les suites pour demain ?'], [TOM, 'Oui je l’ai, je le mets dans la classe'], [null, h('span', { class: 'piece' }, h('span', { class: 'vignette' }, icon('sigma')), h('span', {}, 'Les suites', h('small', {}, 'Cours de maths, 2 fichiers')))], [INES, 'Trop bien, j’avais raté ce cours'], [LEA, 'Merci !! On révise ensemble ce soir ?']];
const filDemo = h('div', { class: 'df', role: 'img', 'aria-label': 'Exemple de discussion de classe : quelqu’un demande un cours, quelqu’un d’autre le partage.' });
const bulle = ([qui, c]) => h('div', { class: `msg${qui ? '' : ' moi-msg'}` }, avatar(qui || TOM), h('div', { class: 'bloc' }, qui ? h('div', { class: 'nom' }, qui.prenom) : null, h('div', { class: 'texte' }, c)));
async function jouer() {
  const dodo = (ms) => new Promise((r) => { setTimeout(r, ms); });
  for (const t of TOURS) {
    if (t[0]) { const b = bulle([t[0], h('span', { class: 'points-ecrit' }, h('i'), h('i'), h('i'))]); filDemo.append(b); await dodo(850); b.remove(); }
    filDemo.append(bulle(t));
    await dodo(1150);
  }
}
if (calme) filDemo.append(...TOURS.map(bulle));
else new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); jouer(); } }, { threshold: 0.4 }).observe(filDemo);

// ═══ L'essai d'une fiche ═══
const ESSAI = [['Quelle est la dérivée de x² ?', '2x'], ['En quelle année Le Cid est-il joué pour la première fois ?', '1637'], ['Que contient le noyau d’une cellule ?', 'L’ADN'], ['Traduis : « to look forward to »', 'Avoir hâte de']];
let n = 0;
const recto = h('span', { class: 'face' });
const verso = h('span', { class: 'face dos' });
const retourner = () => { const t = carte.classList.toggle('tourne'); actions.hidden = false; suiv.hidden = !t; dire.textContent = t ? ESSAI[n][1] : ESSAI[n][0]; };
const carte = h('button', { class: 'carte-essai', type: 'button', 'aria-label': 'Retourner la fiche', onclick: retourner }, h('span', { 'aria-hidden': 'true' }, recto, verso));
const dire = h('span', { class: 'sr', 'aria-live': 'polite' });
const suiv = h('button', { class: 'btn', type: 'button', hidden: true, onclick: () => { n = (n + 1) % ESSAI.length; carte.classList.remove('tourne'); suiv.hidden = true; setTimeout(remplir, calme ? 0 : 260); } }, 'Fiche suivante', icon('right'));
const actions = h('div', { class: 'essai-actions' }, suiv);
function remplir() { fill(recto, ESSAI[n][0], h('small', {}, 'Clique pour retourner')); fill(verso, ESSAI[n][1], h('small', {}, 'Tu le savais ?')); dire.textContent = ESSAI[n][0]; }
remplir();

// ═══ Comprendre n'importe quoi ═══
const IDEES = { college: ['Les fractions', 'La photosynthèse', 'Le théorème de Pythagore', 'La Première Guerre mondiale', 'Le présent en anglais'], lycee: ['Les dérivées', 'Le tableau d’avancement', 'La mitose', 'La guerre froide', 'La conscience'], sup: ['Le droit des contrats', 'La loi normale', 'Le bilan comptable', 'Le système immunitaire', 'Les pointeurs en C'] };
const POUR = { college: ['brevet', 'fractions', 'globe', 'cellule', 'electricite', 'vocab', 'figures', 'dates'], lycee: ['grapheur', 'molecules', 'derivees', 'ph', 'codeur', 'grandoral', 'parcoursup', 'dissert'], sup: ['hypotheses', 'compta', 'arret', 'medical', 'matrices', 'cornell', 'candidatures', 'budget'] };
const sujet = h('input', { name: 'q', type: 'search', maxlength: 120, placeholder: 'N’importe quel sujet : la mitose, Pythagore, la guerre froide…', 'aria-label': 'Ton sujet', autocomplete: 'off' });
const aller = (q) => { location.href = `/labo?o=comprendre&q=${encodeURIComponent(q)}`; };
const puces = h('div', { class: 'idees' });
const tuilesPour = h('div', {});
const niveau = (c) => {
  fill(puces, IDEES[c].map((x) => h('button', { type: 'button', onclick: () => aller(x) }, x)));
  fill(tuilesPour, tuilesLabos(POUR[c].map((id) => LABOS.find((o) => o.id === id)).filter(Boolean)));
};
const comprendre = h('section', { class: 'pan aplat t-rouge comprendre', id: 'comprendre' },
  h('h2', {}, 'Tu bloques sur un sujet ? Tape-le.'),
  h('p', { class: 'chapeau' }, 'La meilleure vidéo en français, un résumé, un quiz, et tes notes minutées pendant que tu regardes. Sans compte.'),
  h('form', { class: 'super-cherche', role: 'search', onsubmit: (e) => { e.preventDefault(); const q = sujet.value.trim(); if (q) aller(q); else sujet.focus(); } }, h('div', { class: 'champ-geant' }, icon('play'), sujet), h('button', { class: 'btn plein lg' }, 'Comprendre')),
  h('div', { class: 'niveaux' }, choix([['college', 'Collège'], ['lycee', 'Lycée'], ['sup', 'Études sup']], 'lycee', niveau, 'Ton niveau')), puces);
const pourToi = h('section', { class: 'pan' }, h('h2', {}, 'Les outils de ton niveau'), h('p', { class: 'chapeau' }, 'Du brevet à la thèse : choisis ton niveau, les bons outils arrivent.'), h('div', { class: 'niveaux', style: 'margin:22px 0' }, choix([['college', 'Collège'], ['lycee', 'Lycée'], ['sup', 'Études sup']], 'lycee', (c) => { fill(tuilesPour, tuilesLabos(POUR[c].map((id) => LABOS.find((o) => o.id === id)).filter(Boolean))); }, 'Niveau des outils')), tuilesPour);
niveau('lycee');

// ═══ La page ═══
const point = (ic, t, d) => h('li', {}, h('span', { class: 'pic' }, icon(ic)), h('div', {}, h('strong', {}, t), h('span', {}, d)));
const etape = (a, teinte, t, d) => h('li', { class: `t-${teinte}` }, h('time', {}, a), h('h3', {}, t), h('p', {}, d));
const navCompte = h('nav', { 'aria-label': 'Compte' }, boutonTheme(), h('a', { class: 'btn nu', href: '/connexion' }, 'Se connecter'));
const boutons = h('div', { class: 'rang' }, h('a', { class: 'btn plein lg', href: '/inscription' }, 'Créer mon compte'), h('a', { class: 'btn lg', href: '#comprendre' }, 'Essayer sans compte'));
const boutonsFin = h('div', { class: 'rang' }, h('a', { class: 'btn plein lg', href: '/inscription' }, 'Créer mon compte'));

// Le globe ne se charge que lorsqu'on approche de lui.
const globe = h('div', { class: 'globe' });
new IntersectionObserver((e, o) => { if (e.some((x) => x.isIntersecting)) { o.disconnect(); import('../studios/apercu-globe.js').then((m) => m.default(globe)).catch(() => globe.append(h('img', { src: '/vitrine/globe.webp', alt: '' }))); } }, { rootMargin: '300px' }).observe(globe);

document.body.append(h('a', { class: 'saut', href: '#contenu' }, 'Aller au contenu'), h('div', { class: 'acc' },
  h('header', { class: 'acc-tete' }, h('div', {}, marque(), navCompte)),
  h('main', { id: 'contenu' },
    h('section', { class: 'pan ouverture aplat t-jaune' }, h('div', { class: 'cote-mur' }, mur(3)), h('div', { class: 'txt' },
      h('h1', {}, h('span', { class: 'question' }, 'T’as le cours de maths\u00a0?'), h('span', { class: 'reponse' }, h('b', {}, 'Oui.'))),
      h('p', { class: 'sous' }, 'Au collège, au lycée ou à la fac : tes cours, ta classe, tes devoirs, des vidéos qui expliquent tout et 140 outils, enfin au même endroit. Gratuitement.'), boutons)),
    comprendre, pourToi,
    h('section', { class: 'pan aplat t-bleu' }, h('div', { class: 'duo-classe' }, h('div', {}, h('h2', {}, 'Un code, et toute la classe est là'),
      h('ul', { class: 'points' }, point('book', 'Les cours', 'Avec les formules, en PDF, en photo ou en lien.'), point('msg', 'La discussion', 'Un salon par classe, en direct.'), point('users', 'L’entraide', 'Une question sous un cours, une réponse dans la minute.'))),
    h('div', { class: 'demo-chat' }, h('div', { class: 'dt' }, 'Première G2', h('span', { class: 'etq jaune' }, 'K7MP3X')), filDemo))),
    h('div', { class: 'paire' },
      h('section', { class: 'pan essai aplat t-rose' }, h('div', {}, h('h2', {}, 'Cinq minutes par jour, et ça reste'), h('p', { class: 'chapeau' }, 'Les fiches reviennent juste avant que tu les oublies.')), h('div', {}, carte, actions, dire)),
      h('section', { class: 'pan jeu aplat t-vert' }, h('div', {}, h('h2', {}, 'Chaque effort compte'), h('p', { class: 'chapeau' }, 'De l’XP quand tu partages et quand tu révises, des niveaux, et une série à ne pas casser.')),
        h('div', { 'aria-hidden': 'true' }, h('div', { class: 'score' }, h('b', {}, '7'), h('p', {}, h('span', { class: 'flamme' }, icon('flame')), 'Niveau 7', h('br'), '12 jours d’affilée')), h('div', { class: 'jauge', style: 'margin-top:26px' }, h('i', { style: 'width:72%' }))))),
    h('section', { class: 'pan aplat t-orange' }, h('h2', {}, 'Une recherche, tous tes sites'), h('p', { class: 'chapeau' }, 'Lumni, Khan Academy, Légifrance, les annales, les dictionnaires, ton Pronote : tu tapes une notion, tu choisis où chercher.'), h('ul', { class: 'sites-demo' }, SITES.filter((x) => !PAYANTS.has(x.id)).slice(0, 30).map((x) => h('li', {}, x.nom)))),
    h('section', { class: 'pan monde' }, globe, h('div', { class: 'txt' }, h('h2', {}, 'Apprendre, en vrai'), h('p', { class: 'chapeau' }, 'Fais tourner la Terre, traverse une cellule, regarde le courant passer. Les grands outils se manipulent au lieu de se lire.'), h('div', { class: 'rang' }, h('a', { class: 'btn plein lg', href: '/labo?o=globe&m=histoire-geo' }, 'Explorer le globe')))),
    h('section', { class: 'pan bloc-outils', id: 'outils' }, h('h2', {}, `${LABOS.length + OUTILS.length} outils, sans créer de compte`), h('p', { class: 'chapeau' }, 'Explore la Terre en 3D, démonte une cellule, compose un morceau, dirige un pays.'), vitrine(['globe', 'cellule', 'molecules', 'grapheur', 'solaire', 'musique', 'squelette', 'electricite', 'codeur'].map((x) => GRANDS.find((g) => g.id === x))), h('div', { class: 'rang', style: 'margin:22px 0 34px' }, h('a', { class: 'btn plein lg', href: '/outils' }, 'Voir tous les outils')), tuilesOutils()),
    h('section', { class: 'pan aplat t-violet' }, h('h2', {}, 'De la sixième au doctorat'), h('p', { class: 'chapeau' }, 'Dis ce que tu étudies : tes matières, tes outils et tes sites arrivent en premier. Le reste peut disparaître d’un clic.'), h('ul', { class: 'sites-demo' }, ['Sixième', 'Cinquième', 'Quatrième', 'Troisième', 'Brevet', 'Seconde', 'Première', 'Terminale', 'BTS', 'BUT', 'Prépa', 'Licence', 'Master', 'Médecine', 'Infirmier', 'Droit', 'École d’ingénieurs', 'École de commerce', 'Informatique', 'Psychologie', 'Lettres', 'STAPS', 'Arts', 'Doctorat'].map((x) => h('li', {}, x)))),
    h('section', { class: 'pan' }, h('h2', {}, 'D’une idée entre potes'), h('ol', { class: 'histoire' },
      etape('2024', 'cyan', 'Les débuts', 'On était en Seconde, et comme tous les lycéens, on accumulait des cours, des fiches, des liens. Un vrai bazar. L’idée : tout centraliser.'),
      etape('2025', 'orange', 'La refonte', 'Un tableau de bord, treize outils de révision. On a ouvert les inscriptions, partagé avec nos profs, et eu nos premiers vrais retours.'),
      etape('2026', 'violet', 'Les classes', 'La discussion en direct, le partage de cours, les niveaux. Puis tout reconstruit de zéro, pour ne dépendre de personne.'))),
    h('section', { class: 'pan fin aplat t-jaune' }, h('h2', {}, 'Arrête de chercher. Tout est là.'), boutonsFin)),
  pied()));

try {
  ({ user } = await api.get('/me'));
  if (user) {
    navCompte.lastChild.replaceWith(h('a', { class: 'btn plein', href: prefs.demarrage }, 'Mon espace'));
    boutons.firstChild.replaceWith(h('a', { class: 'btn plein lg', href: prefs.demarrage }, 'Ouvrir mon espace'));
    boutonsFin.firstChild.replaceWith(h('a', { class: 'btn plein lg', href: '/cours?nouveau' }, 'Ajouter un cours'));
  }
} catch { /* la page d'accueil reste lisible sans serveur */ }
