// Les vidéos pour apprendre : chercher, regarder dans Internate, prendre des notes minutées, se tester.
import { h, fill, icon, saisie, toast, choix, pris, melanger, btn, carte, quiz, versFiches } from './kit.js';
import { api } from '../core/api.js';
import { ouvrir } from '../core/store.js';
import { lienVideo } from '../logic/video.js';
import { matiere } from '../../data/referentiel.js';

const VITESSES = [0.75, 1, 1.25, 1.5, 2];
const temps = (s) => { s = Math.max(0, Math.floor(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const grand = (n) => (n >= 1e6 ? `${(n / 1e6).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} M de vues` : n >= 1e3 ? `${Math.round(n / 1e3)} k vues` : `${n} vues`);

/** Ce qu'on garde des vidéos : notes, historique, à regarder plus tard. */
let MEM = null;
async function memoire(user) {
  if (MEM) return MEM;
  const s = await ouvrir('videos', user, {});
  const d = s.data && typeof s.data === 'object' && !Array.isArray(s.data) ? s.data : {};
  d.notes ||= {}; d.vues ||= []; d.plusTard ||= [];
  MEM = { d, ecrire: () => s.save(d) };
  return MEM;
}
const fiche = (v) => ({ id: v.id, titre: v.titre, chaine: v.chaine, duree: v.duree });

/** Le lecteur : la vidéo, la vitesse, les sauts, les notes minutées. */
export async function lecteur(zone, v, { user, mat } = {}) {
  const M = await memoire(user);
  M.d.vues = [fiche(v), ...M.d.vues.filter((x) => x.id !== v.id)].slice(0, 40);
  M.ecrire();
  let t = 0;
  let pret = false;
  const src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(v.id)}?enablejsapi=1&rel=0&hl=fr&cc_lang_pref=fr&modestbranding=1&origin=${encodeURIComponent(location.origin)}`;
  const f = h('iframe', { class: 'vd-cadre', src, title: v.titre, allow: 'autoplay; encrypted-media; picture-in-picture; fullscreen', allowfullscreen: '', referrerpolicy: 'strict-origin-when-cross-origin' });
  const ordre = (func, args = []) => f.contentWindow?.postMessage(JSON.stringify({ event: 'command', func, args }), 'https://www.youtube-nocookie.com');
  const ecoute = (e) => {
    if (e.source !== f.contentWindow || e.origin !== 'https://www.youtube-nocookie.com') return;
    let d; try { d = JSON.parse(e.data); } catch { return; }
    if (d.event === 'onReady' || d.event === 'initialDelivery') pret = true;
    if (typeof d.info?.currentTime === 'number') { t = d.info.currentTime; horloge.textContent = temps(t); }
  };
  addEventListener('message', ecoute);
  f.addEventListener('load', () => { f.contentWindow?.postMessage(JSON.stringify({ event: 'listening', id: 1, channel: 'widget' }), 'https://www.youtube-nocookie.com'); });
  const fin = new MutationObserver(() => { if (!f.isConnected) { removeEventListener('message', ecoute); fin.disconnect(); } });
  fin.observe(document.body, { childList: true, subtree: true });
  const horloge = h('span', { class: 'etq num' }, '0:00');
  const notes = M.d.notes[v.id] ||= { ...fiche(v), l: [] };
  const liste = h('ol', { class: 'vd-notes' });
  const voirNotes = () => fill(liste, notes.l.length ? notes.l.map(([s, x], i) => h('li', {}, h('button', { class: 'btn sm', type: 'button', onclick: () => { ordre('seekTo', [s, true]); ordre('playVideo'); } }, icon('play'), temps(s)), h('span', {}, x), h('button', { class: 'ico', type: 'button', 'aria-label': 'Effacer cette note', onclick: () => { notes.l.splice(i, 1); M.ecrire(); voirNotes(); } }, icon('x')))) : h('li', { class: 'discret' }, 'Pendant la vidéo, écris ce qui est important : la note garde le moment exact.'));
  const note = saisie({ maxlength: 400, placeholder: pret ? 'Ce qu’il faut retenir à ce moment' : 'Ce qu’il faut retenir à ce moment', 'aria-label': 'Ta note' });
  const ajouter = () => { const x = note.value.trim(); if (!x) { note.focus(); return; } notes.l.push([Math.floor(t), x]); notes.l.sort((a, b) => a[0] - b[0]); M.ecrire(); note.value = ''; voirNotes(); };
  const enAttente = M.d.plusTard.some((x) => x.id === v.id);
  const vit = choix(VITESSES.map((x) => [String(x), `${String(x).replace('.', ',')}×`]), '1', (x) => ordre('setPlaybackRate', [Number(x)]), 'Vitesse');
  fill(zone, h('div', { class: 'vd-lecteur' },
    h('div', { class: 'vd-ecran' }, f),
    h('div', { class: 'vd-cote' },
      h('h2', { class: 'lab-h' }, v.titre), h('p', { class: 'discret' }, [v.chaine, v.duree, v.vues ? grand(v.vues) : ''].filter(Boolean).join(' · ')),
      h('div', { class: 'rang' }, btn('−10 s', () => ordre('seekTo', [Math.max(0, t - 10), true]), 'undo', 'sm'), btn('Pause', () => ordre('pauseVideo'), 'pause', 'sm'), btn('Lecture', () => ordre('playVideo'), 'play', 'sm'), btn('+10 s', () => ordre('seekTo', [t + 10, true]), 'redo', 'sm'), horloge),
      vit,
      h('form', { class: 'rang vd-ajout', onsubmit: (e) => { e.preventDefault(); ajouter(); } }, note, h('button', { class: 'btn plein' }, icon('plus'), 'Noter')),
      liste,
      h('div', { class: 'rang' },
        btn('Mes notes en fiches', () => { if (!notes.l.length) { toast('Prends d’abord des notes.'); return; } versFiches(user, `Vidéo : ${v.titre}`.slice(0, 60), mat || 'autre', notes.l.map(([s, x]) => [`${v.titre.slice(0, 50)}, à ${temps(s)}`, x])); }, 'layers', 'sm'),
        btn(enAttente ? 'Dans « plus tard »' : 'Plus tard', (e) => { if (!M.d.plusTard.some((x) => x.id === v.id)) { M.d.plusTard.unshift(fiche(v)); M.d.plusTard = M.d.plusTard.slice(0, 60); M.ecrire(); fill(e.currentTarget, icon('check'), 'Dans « plus tard »'); } }, 'flag', 'sm'),
        h('a', { class: 'btn sm nu', href: `https://www.youtube.com/watch?v=${encodeURIComponent(v.id)}`, target: '_blank', rel: 'noopener noreferrer' }, icon('right'), 'Sur YouTube')))));
  voirNotes();
  zone.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/** Les vidéos sur un sujet, triées pour un élève, avec le lecteur au-dessus. */
export async function videosSur(zone, q, { user, mat } = {}) {
  const ecran = h('div', {});
  fill(zone, h('p', { class: 'discret' }, 'Je cherche les meilleures vidéos…'), h('span', { class: 'tournis' }));
  let l;
  try { ({ videos: l } = await api.get(`/web/videos?q=${encodeURIComponent(q)}`)); } catch (e) {
    fill(zone, h('div', { class: 'alerte err' }, icon('warn'), h('div', {}, h('strong', {}, 'Les vidéos n’ont pas pu être chargées.'), h('p', {}, e.message))), h('a', { class: 'btn', style: 'margin-top:12px', href: lienVideo(q, mat), target: '_blank', rel: 'noopener noreferrer' }, icon('play'), 'Chercher directement sur YouTube'));
    return [];
  }
  if (!l.length) { fill(zone, h('p', { class: 'discret' }, 'Aucune vidéo trouvée. Essaie avec d’autres mots.')); return []; }
  const grille = h('div', { class: 'vd-grille' });
  let n = 7;
  const carteV = (v, i) => h('button', { class: `vd-carte${i === 0 ? ' vd-top' : ''}`, type: 'button', 'aria-label': `Regarder : ${v.titre}`, onclick: (e) => { for (const b of grille.querySelectorAll('.vd-en-cours')) b.classList.remove('vd-en-cours'); e.currentTarget.classList.add('vd-en-cours'); lecteur(ecran, v, { user, mat }); } },
    h('span', { class: 'vd-mini' }, h('img', { src: `https://i.ytimg.com/vi/${encodeURIComponent(v.id)}/mqdefault.jpg`, alt: '', loading: 'lazy' }), h('span', { class: 'vd-duree' }, v.duree), i === 0 ? h('span', { class: 'vd-badge' }, icon('star'), 'La meilleure') : v.conseillee ? h('span', { class: 'vd-badge' }, icon('check'), 'Chaîne conseillée') : null),
    h('strong', {}, v.titre), h('span', { class: 'discret' }, `${v.chaine} · ${grand(v.vues)}`));
  const plus = h('div', { class: 'rang', style: 'margin-top:14px' });
  const voir = () => { fill(grille, l.slice(0, n).map(carteV)); fill(plus, n < l.length ? btn(`Plus de vidéos (${l.length - n})`, () => { n += 6; voir(); }, 'plus') : null); };
  fill(zone, ecran, grille, plus);
  voir();
  return l;
}

/** Des questions à trous tirées d'un texte (dates, noms propres, mots savants). */
export function trous(texte) {
  const ph = texte.split(/(?<=[.!?])\s+(?=[\p{Lu}«])/u).map((x) => x.trim()).filter((x) => x.length > 40 && x.length < 260);
  const cand = (p) => {
    const l = [...p.matchAll(/\b(\d{3,4})\b/g)].map((m) => [m[1], 'n']);
    for (const m of p.matchAll(/(?<=\s)(\p{Lu}[\p{Ll}’'-]{3,}(?:\s\p{Lu}[\p{Ll}’'-]+)*)/gu)) l.push([m[1], 'p']);
    for (const m of p.matchAll(/\b(\p{Ll}{9,})\b/gu)) l.push([m[1], 'm']);
    return l;
  };
  const tout = ph.flatMap(cand);
  return ph.map((p) => {
    const c = cand(p);
    if (!c.length) return null;
    const [mot, genre] = c[0];
    const faux = [...new Set(tout.filter(([x, g]) => g === genre && x !== mot).map(([x]) => x))];
    if (faux.length < 2) {
      if (genre !== 'n') return null;
      const n = Number(mot);
      faux.push(...melanger([n - 10, n + 10, n - 1, n + 1, n + 100].map(String)));
    }
    return { q: p.replace(mot, '……'), reps: [mot, ...melanger(faux).slice(0, 3)], bon: mot, exp: p };
  }).filter(Boolean);
}

/** L'outil : comprendre n'importe quel sujet. */
export async function comprendre(zone, ctx) {
  const { user } = ctx;
  const M = await memoire(user);
  const p = new URLSearchParams(location.search);
  const mm = p.get('m') || ctx.m?.id || '';
  const mat = matiere(mm) && mm !== 'autre' ? mm : '';
  const sujet = saisie({ type: 'search', value: p.get('q') || '', placeholder: 'La mitose, le théorème de Thalès, la guerre froide, le present perfect…', 'aria-label': 'Ton sujet', maxlength: 120 });
  const res = h('div', {});
  const mes = h('div', {});
  async function lancer() {
    const q = sujet.value.trim();
    if (q.length < 2) { toast('Écris un sujet.'); sujet.focus(); return; }
    const u = new URL(location.href); u.searchParams.set('q', q); history.replaceState(null, '', u);
    const vid = h('div', {});
    const wiki = h('div', {});
    const jeu = h('div', {});
    fill(res, h('h2', { class: 'lab-h', style: 'margin-top:26px' }, 'Les vidéos'), vid, h('div', { class: 'deux', style: 'margin-top:24px' }, wiki, jeu));
    videosSur(vid, q, { user, mat });
    fill(wiki, carte('Le résumé', h('span', { class: 'tournis' })));
    try {
      const { wiki: w } = await api.get(`/web/wiki?q=${encodeURIComponent(q)}`);
      if (!w?.texte) { fill(wiki, carte('Le résumé', h('p', { class: 'discret' }, 'Pas de résumé trouvé pour ce sujet.'))); return; }
      const Q = trous(w.texte);
      fill(wiki, h('section', { class: 'carte vd-wiki' }, h('h2', { class: 'lab-h' }, w.titre), w.image ? h('img', { src: w.image, alt: '', loading: 'lazy' }) : null, h('p', {}, w.texte),
        h('div', { class: 'rang' }, h('a', { class: 'btn sm', href: w.lien, target: '_blank', rel: 'noopener noreferrer' }, icon('book'), 'Lire sur Wikipédia'), btn('En fiches', () => versFiches(user, w.titre, mat || 'autre', [[`Résumé : ${w.titre}`, w.texte.slice(0, 480)], ...Q.slice(0, 20).map((x) => [x.q, x.bon])]), 'layers', 'sm')),
        w.autres?.length ? h('div', { class: 'cats', style: 'margin:14px 0 0' }, w.autres.map((a) => h('button', { type: 'button', onclick: () => { sujet.value = a; lancer(); } }, a))) : null));
      if (Q.length >= 2) { const z = h('div', {}); fill(jeu, h('section', { class: 'carte' }, h('h2', { class: 'lab-h' }, 'Le quiz du résumé'), z)); quiz(z, () => ({ ...pris(Q) })); } else fill(jeu);
    } catch (e) { fill(wiki, carte('Le résumé', h('p', { class: 'discret' }, e.message))); }
  }
  function mesVideos() {
    const L = [['Mes notes', Object.values(M.d.notes).filter((n) => n.l?.length)], ['À regarder plus tard', M.d.plusTard], ['Déjà vues', M.d.vues]];
    fill(mes, L.map(([t, l]) => (l.length ? h('section', { class: 'section' }, h('div', { class: 'section-tete' }, h('h2', {}, t)), h('div', { class: 'vd-grille' }, l.slice(0, 12).map((v) => h('button', { class: 'vd-carte', type: 'button', onclick: () => { const e = h('div', {}); fill(res, e); lecteur(e, v, { user, mat }); } }, h('span', { class: 'vd-mini' }, h('img', { src: `https://i.ytimg.com/vi/${encodeURIComponent(v.id)}/mqdefault.jpg`, alt: '', loading: 'lazy' }), v.duree ? h('span', { class: 'vd-duree' }, v.duree) : null), h('strong', {}, v.titre), h('span', { class: 'discret' }, v.l ? `${v.l.length} note${v.l.length > 1 ? 's' : ''}` : v.chaine))))) : null)));
  }
  const idees = mat ? IDEES[mat] || [] : Object.values(IDEES).map((l) => l[0]);
  fill(zone,
    h('section', { class: 'tuile aplat t-rouge mf-yt' }, h('h2', {}, icon('play'), 'Comprendre n’importe quel sujet'), h('p', {}, 'La meilleure vidéo en français, un résumé, un quiz, et tes notes minutées pendant que tu regardes.'),
      h('form', { class: 'rang', onsubmit: (e) => { e.preventDefault(); lancer(); } }, sujet, h('button', { class: 'btn lg' }, icon('search'), 'Comprendre')),
      idees.length ? h('div', { class: 'cats', style: 'margin:14px 0 0' }, idees.map((x) => h('button', { type: 'button', onclick: () => { sujet.value = x; lancer(); } }, x))) : null),
    res, mes);
  if (sujet.value.trim()) lancer();
  mesVideos();
}
const IDEES = {
  mathematiques: ['Les dérivées', 'Le second degré', 'Les suites géométriques', 'La loi binomiale', 'Les intégrales'],
  'physique-chimie': ['Le tableau d’avancement', 'L’oxydoréduction', 'Le dosage par titrage', 'La loi d’Ohm', 'Les lois de Newton'],
  svt: ['La mitose', 'La photosynthèse', 'L’immunité adaptative', 'La tectonique des plaques', 'La méiose'],
  'histoire-geo': ['La guerre froide', 'La Révolution française', 'La mondialisation', 'La Première Guerre mondiale'],
  philosophie: ['La conscience', 'La liberté', 'Le bonheur', 'La vérité'],
  francais: ['Les figures de style', 'Le commentaire de texte', 'La dissertation', 'Le romantisme'],
  ses: ['La croissance économique', 'Le chômage', 'La socialisation', 'L’offre et la demande'],
  nsi: ['La récursivité', 'Les arbres binaires', 'Le modèle relationnel SQL', 'Les tris'],
  anglais: ['Le present perfect', 'Les modaux en anglais', 'Le passif en anglais'],
  espagnol: ['Ser et estar', 'Le subjonctif espagnol', 'Por et para'],
  allemand: ['Les cas en allemand', 'La place du verbe en allemand'],
};
export { matiere };
