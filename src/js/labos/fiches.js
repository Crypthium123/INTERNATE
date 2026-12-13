// Les mini-fiches : tout le cours en petites cartes, à chercher, réviser, imprimer, avec la vidéo qui explique.
import { h, fill, icon, saisie, toast, choix, rendreLigne, pris, melanger, btn, carte, quiz, versFiches } from './kit.js';
import { lireGuides } from '../logic/guides.js';
import { recherchesVideo } from '../logic/video.js';
import { videosSur } from './videos.js';
import { sansAccent } from '../core/texte.js';
import { LABOS, lienLabo } from '../../data/labos.js';
import { MATIERES, matiere } from '../../data/referentiel.js';

const TEXTES = import.meta.glob('../../data/guides/*.txt', { query: '?raw', import: 'default' });

/** Le bouton vidéo, avec les chaînes proposées. */
export function boutonVideo(sujet, mat, grand = false) {
  const l = recherchesVideo(sujet, mat);
  const ici = `/labo?o=comprendre${mat && mat !== 'autre' ? `&m=${encodeURIComponent(mat)}` : ''}&q=${encodeURIComponent(sujet)}`;
  return h('div', { class: 'rang mf-video' }, h('a', { class: `btn ${grand ? 'plein lg' : 'sm'}`, href: ici }, icon('play'), grand ? 'Voir les vidéos ici' : 'Vidéos'), grand ? l.map(([n, u], i) => h('a', { class: 'btn lg', href: u, target: '_blank', rel: 'noopener noreferrer' }, icon('search'), i ? n : 'Sur YouTube')) : null);
}

export async function minifiches(zone, ctx) {
  const G = lireGuides((await Promise.all(Object.values(TEXTES).map((f) => f()))).join('\n'));
  const mem = ctx.memoire('minifiches', { fav: {}, mat: '' });
  // Une fiche par outil (et par variante de langue), plus les fiches libres « fiche:matière:titre ».
  const F = [];
  for (const [k, g] of Object.entries(G)) {
    if (!g.notions.length && !g.pieges.length && !g.exemples.length) continue;
    if (k.startsWith('fiche:')) { const [, m, ...t] = k.split(':'); F.push({ cle: k, titre: t.join(':'), mats: [m], g }); continue; }
    const [id, m] = k.split(':');
    const o = LABOS.find((x) => x.id === id);
    if (!o) continue;
    F.push({ cle: k, titre: m ? `${o.nom} (${matiere(m)?.nom || m})` : o.nom, mats: m ? [m] : o.mats.length ? o.mats : ['autre'], g, o, m });
  }
  F.sort((a, b) => a.titre.localeCompare(b.titre, 'fr'));
  const mats = MATIERES.filter((m) => F.some((f) => f.mats.includes(m.id)));
  let mat = mats.some((m) => m.id === mem.v.mat) ? mem.v.mat : '';
  let mode = 'fiches';
  let max = 36;
  const cherche = saisie({ type: 'search', placeholder: 'Chercher une notion : pH, vecteurs, Révolution…', 'aria-label': 'Chercher dans les fiches', oninput: () => { max = 36; rendre(); } });
  const sujet = saisie({ placeholder: 'N’importe quel sujet : la mitose, le subjonctif, les intégrales…', 'aria-label': 'Un sujet pour la vidéo', onkeydown: (e) => { if (e.key === 'Enter') { e.preventDefault(); video(); } } });
  const videos = h('div', {});
  const video = () => { const s = sujet.value.trim(); if (!s) { toast('Écris d’abord un sujet.'); sujet.focus(); return; } const z = h('div', { style: 'margin-top:18px' }); fill(videos, z); videosSur(z, s, { user: ctx.user, mat }); };
  const barre = h('div', { class: 'cats', role: 'group', 'aria-label': 'Matière' });
  const corps = h('div', {});
  const vus = () => {
    const q = sansAccent(cherche.value.trim());
    return F.filter((f) => (!mat || f.mats.includes(mat)) && (mode !== 'favorites' || mem.v.fav[f.cle]) && (!q || sansAccent([f.titre, ...f.g.notions.flat(), ...f.g.methode].join(' ')).includes(q)));
  };
  const etoile = (f) => { const b = h('button', { class: 'ico', type: 'button', 'aria-pressed': String(!!mem.v.fav[f.cle]), 'aria-label': `Garder ${f.titre} dans mes favorites`, onclick: () => { if (mem.v.fav[f.cle]) delete mem.v.fav[f.cle]; else mem.v.fav[f.cle] = 1; mem.ecrire(); b.setAttribute('aria-pressed', String(!!mem.v.fav[f.cle])); if (mode === 'favorites') rendre(); } }, icon('star')); return b; };
  const teinte = (f) => matiere(f.mats[0])?.teinte || 'jaune';
  function fiche(f) {
    const { g } = f;
    const m0 = f.m || (mat && f.mats.includes(mat) ? mat : f.mats[0]);
    return h('article', { class: `mf-carte t-${teinte(f)}` },
      h('header', {}, h('div', {}, h('span', { class: 'mf-mat' }, matiere(m0)?.court || ''), h('h3', {}, f.titre)), etoile(f)),
      g.notions.length ? h('dl', {}, g.notions.slice(0, 6).map(([a, b]) => h('div', {}, a ? h('dt', {}, rendreLigne(a)) : null, h('dd', {}, rendreLigne(b))))) : null,
      g.methode.length ? h('ol', { class: 'mf-pas' }, g.methode.slice(0, 4).map((x) => h('li', {}, rendreLigne(x)))) : null,
      g.exemples[0] ? h('p', { class: 'mf-ex' }, h('strong', {}, 'Exemple : '), rendreLigne(g.exemples[0])) : null,
      g.pieges[0] ? h('p', { class: 'mf-piege' }, icon('warn'), h('span', {}, rendreLigne(g.pieges[0]))) : null,
      h('footer', { class: 'rang' }, boutonVideo(f.titre.replace(/\s*\(.*\)$/, ''), m0), g.questions.length ? btn('Me tester', () => tester([f]), 'dices', 'sm') : null, f.o ? h('a', { class: 'btn sm nu', href: lienLabo(f.o, m0) }, icon('right'), 'L’outil') : null));
  }
  function tester(l) {
    const Q = l.flatMap((f) => f.g.questions.map((q) => ({ ...q, exp: [q.exp, `Fiche : ${f.titre}`].filter(Boolean).join('\n') })));
    if (!Q.length) { toast('Pas encore de questions sur ces fiches.'); return; }
    const z = h('div', {});
    fill(corps, h('div', { class: 'rang', style: 'margin-bottom:14px' }, btn('Retour aux fiches', () => { mode = 'fiches'; sel.set('fiches'); rendre(); }, 'left')), z);
    quiz(z, () => ({ ...pris(Q) }));
    corps.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function reviser() {
    const l = melanger(vus().filter((f) => f.g.notions.length));
    if (!l.length) { fill(corps, h('p', { class: 'discret' }, 'Aucune fiche à réviser ici.')); return; }
    let k = 0;
    let verso = false;
    const c = h('button', { class: 'lab-carte', type: 'button', onclick: () => { verso = !verso; voir(); } });
    const bas = h('div', { class: 'rang lab-carte-bas' });
    function voir() {
      const f = l[k % l.length];
      c.classList.toggle('verso', verso);
      fill(c, h('span', { class: 'etq' }, matiere(f.mats[0])?.court || 'Fiche'), h('strong', {}, f.titre), verso ? h('div', { class: 'mf-dos' }, f.g.notions.slice(0, 5).map(([a, b]) => h('p', {}, a ? h('b', {}, rendreLigne(a), ' : ') : null, rendreLigne(b)))) : h('small', {}, 'Récite tout ce que tu sais, puis touche pour vérifier.'));
      fill(bas, verso ? [btn('Fiche suivante', () => { k += 1; verso = false; voir(); }, 'right', 'plein lg'), boutonVideo(f.titre, f.mats[0])] : btn('Retourner', () => { verso = true; voir(); }, 'eye', 'plein lg'), h('span', { class: 'discret num' }, `${(k % l.length) + 1} / ${l.length}`));
    }
    fill(corps, c, bas);
    voir();
  }
  function rendre() {
    fill(barre, [['', 'Toutes'], ...mats.map((m) => [m.id, m.court])].map(([v, t]) => h('button', { type: 'button', 'aria-pressed': String(mat === v), onclick: () => { mat = v; mem.v.mat = v; mem.ecrire(); max = 36; rendre(); } }, t)));
    if (mode === 'reviser') { reviser(); return; }
    const l = vus();
    if (!l.length) { fill(corps, h('p', { class: 'discret' }, mode === 'favorites' ? 'Touche l’étoile d’une fiche pour la garder ici.' : 'Aucune fiche ne correspond. Essaie le bouton vidéo plus haut avec ton sujet.')); return; }
    fill(corps, h('p', { class: 'discret', style: 'margin-bottom:12px' }, `${l.length} fiche${l.length > 1 ? 's' : ''}`), h('div', { class: 'mf-grille' }, l.slice(0, max).map(fiche)), l.length > max ? h('div', { class: 'rang', style: 'margin-top:18px' }, btn(`Voir les ${l.length - max} autres`, () => { max += 60; rendre(); }, 'plus', 'lg')) : null);
  }
  const sel = choix([['fiches', 'Les fiches', 'layers'], ['favorites', 'Mes favorites', 'star'], ['reviser', 'Réviser', 'refresh']], mode, (v) => { mode = v; rendre(); }, 'Mode');
  fill(zone,
    h('section', { class: 'tuile aplat t-rouge mf-yt' }, h('h2', {}, icon('play'), 'Une vidéo qui explique n’importe quel sujet'), h('p', {}, 'Écris ton sujet : les meilleures vidéos en français s’affichent ici, à regarder sans quitter Internate.'), h('form', { class: 'rang', onsubmit: (e) => { e.preventDefault(); video(); } }, sujet, h('button', { class: 'btn lg' }, icon('search'), 'Chercher'))), videos,
    h('div', { class: 'lab-barre', style: 'margin-top:22px' }, sel, h('div', { class: 'lab-cherche' }, cherche), btn('Tester ces fiches', () => tester(vus()), 'dices'), btn('En faire des fiches', () => versFiches(ctx.user, 'Mini-fiches', mat || 'autre', vus().flatMap((f) => f.g.notions.filter(([a]) => a).map(([a, b]) => [`${f.titre} : ${a}`, b]))), 'layers'), btn('Imprimer', () => print(), 'file')),
    barre, corps);
  rendre();
}
